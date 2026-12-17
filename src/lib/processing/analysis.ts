import { isFormulaLikeValue, safeUnparse } from '@/lib/export-safety';
import { csvParseError, singleColumnDelimiter } from '@/lib/csv';
import type { Row } from '@/lib/tools/types';
import Papa from 'papaparse';
import { generatedColumns } from './columns';
import type { ProcessingContext } from './context';
import { assertTableSize } from './limits';
import { inferColumnType, isoDate, isoTimestamp, strictNumber } from './values';

export async function processAnalysis(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, parseFile, readAsText, emit } = context;
  if (action === 'CSV_DIAGNOSTIC') {
      const file = files[0];
      // File.text() silently strips a BOM and replaces invalid bytes, so inspect the raw bytes.
      const bytes = new Uint8Array(await file.arrayBuffer());
      const hasBom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
      let validUtf8 = true;
      try { new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { validUtf8 = false; }
      const text = await readAsText(file);
      const withoutBom = text.replace(/^\uFEFF/, '');
      const parsed = Papa.parse<string[]>(withoutBom, { skipEmptyLines: 'greedy', delimiter: singleColumnDelimiter(withoutBom) });
      const delimiter = parsed.meta.delimiter;
      const rows = parsed.data as string[][];
      const header = rows[0] || [];
      const widths = rows.slice(1).map((row) => row.length);
      const mismatchedRows = widths.reduce((count, width) => count + (width !== header.length ? 1 : 0), 0);
      const normalizedHeaders = header.map((value) => String(value ?? '').trim());
      const duplicateHeaders = normalizedHeaders.filter((name, index) => name && normalizedHeaders.indexOf(name) !== index);
      const emptyHeaders = normalizedHeaders.filter((name) => !name).length;
      const dataRows = rows.slice(1).filter((row) => row.some((value) => String(value ?? '').trim() !== ''));
      const columns = header.map((name, index) => {
        const values = dataRows.map((row) => String(row[index] ?? '').trim()).filter(Boolean);
        const numbers = values.filter((value) => value !== '' && Number.isFinite(strictNumber(value)));
        const dates = values.filter((value) => Boolean(isoDate(value) || isoTimestamp(value)));
        const type = values.length === 0 ? 'empty' : numbers.length / values.length > 0.9 ? 'number' : dates.length / values.length > 0.9 ? 'date' : 'text';
        return { name: String(name ?? ''), type, emptyCount: dataRows.length - values.length, uniqueCount: new Set(values).size };
      });
      const report = {
        fileName: file.name,
        fileSize: file.size,
        encoding: !validUtf8 ? 'Not valid UTF-8 (likely Windows-1252 or Latin-1)' : hasBom ? 'UTF-8 with BOM' : 'UTF-8',
        delimiter: delimiter === '\t' ? 'tab' : header.length <= 1 ? 'none (single column)' : delimiter,
        lineEnding: text.includes('\r\n') ? 'CRLF' : text.includes('\r') ? 'CR' : 'LF',
        rowCount: dataRows.length,
        columnCount: header.length,
        duplicateHeaders: Array.from(new Set(duplicateHeaders)),
        emptyHeaders,
        mismatchedRows,
        parserErrors: parsed.errors,
        columns,
        recommendations: [
          ...(mismatchedRows ? ['Repair rows with inconsistent column counts.'] : []),
          ...(duplicateHeaders.length ? ['Rename duplicate headers before importing.'] : []),
          ...(emptyHeaders ? ['Add names to empty header cells.'] : []),
          ...(!validUtf8 ? ['Convert the file to UTF-8 (Fix Encoding) so accented characters survive.'] : []),
          ...(hasBom ? ['Remove the UTF-8 BOM only if your target system cannot read it.'] : []),
        ],
      };
      emit({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'csv-diagnostic.json', message: `${report.rowCount} rows, ${report.columnCount} columns, ${report.mismatchedRows} malformed row(s).` });

    return true;
  }

  if (action === 'CSV_TO_SCHEMA') {
      const { data, headers } = await parseFile(files[0]);
      const properties = Object.fromEntries(headers.map((header) => [header, {
        type: 'string',
        'x-suggested-type': inferColumnType(data.map((row) => row[header])),
        description: `Values from the ${header} CSV column`,
      }]));
      const required = headers.filter((header) => data.length > 0 && data.every((row) => String(row[header] ?? '').trim() !== ''));
      const schema = {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        title: files[0].name.replace(/\.[^/.]+$/, ''),
        type: 'array',
        items: { type: 'object', properties, required, additionalProperties: false },
      };
      emit({ status: 'DONE', blob: new Blob([JSON.stringify(schema, null, 2)], { type: 'application/schema+json' }), fileName: 'csv-schema.json' });

    return true;
  }

  if (action === 'FORMULA_SCAN') {
      const { data, headers } = await parseFile(files[0]);
      const findings: Row[] = [];
      data.forEach((row, rowIndex) => headers.forEach((header) => {
        const value = String(row[header] ?? '');
        if (isFormulaLikeValue(value)) {
          findings.push({ row: rowIndex + 2, column: header, value, reason: 'Formula-like input may execute when opened in a spreadsheet.' });
        }
      }));
      const output = safeUnparse(findings, { columns: ['row', 'column', 'value', 'reason'] });
      emit({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'formula-scan.csv', message: `${findings.length} formula-like value(s) found.` });

    return true;
  }

  if (action === 'CSV_STATS') {
      const file = files[0];
      const { data, headers } = await parseFile(file);
      const report = { fileName: file.name, fileSize: file.size, rowCount: data.length, columnCount: headers.length, headers };
      emit({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'csv-stats.json' });

    return true;
  }

  if (action === 'CSV_UNIQUE_VALUES') {
      const { data, headers } = await parseFile(files[0]);
      const column = String(options?.column || headers[0] || '');
      if (!headers.includes(column)) throw new Error('Choose a column that exists in the CSV.');
      const values = Array.from(new Set(data.map((row) => String(row[column] ?? '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
      const output = safeUnparse(values.map((value) => ({ value })), { columns: ['value'] });
      emit({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'unique-values.csv', message: `${values.length} unique value(s) extracted.` });

    return true;
  }

  if (action === 'CSV_DUPLICATE_COLUMNS') {
      const text = (await readAsText(files[0])).replace(/^\uFEFF/, '');
      const firstRow = Papa.parse<string[]>(text, { preview: 1, skipEmptyLines: false, delimiter: singleColumnDelimiter(text) });
      const headerError = csvParseError(firstRow.errors);
      if (headerError) throw new Error(`Could not read the CSV header: ${headerError}`);
      const headers = (firstRow.data[0] || []).map((header) => String(header ?? ''));
      const normalized = headers.map((header) => String(header ?? '').trim().toLowerCase());
      const duplicateHeaders = Array.from(new Set(normalized.filter((header, index) => header && normalized.indexOf(header) !== index)));
      const report = { duplicateHeaders, emptyHeaderCount: normalized.filter(Boolean).length === normalized.length ? 0 : normalized.filter((header) => !header).length, columnCount: headers.length, headers };
      emit({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'duplicate-columns.json', message: `${duplicateHeaders.length} duplicate header name(s) found.` });

    return true;
  }

  if (action === 'VALIDATE_CSV') {
      const text = await readAsText(files[0]);
      const result = Papa.parse<Row>(text, { header: true, skipEmptyLines: 'greedy', delimiter: singleColumnDelimiter(text) });
      const issues: string[] = [];
      // Field-count problems are reported once, by the column check below.
      result.errors
        .filter((e) => e.code !== 'UndetectableDelimiter' && e.code !== 'TooFewFields' && e.code !== 'TooManyFields')
        .forEach((e) => issues.push(`Row ${typeof e.row === 'number' ? e.row + 2 : '?'}: ${e.message}`));
      const headers = result.meta.fields || [];
      const data = result.data;
      assertTableSize(data.length, headers.length);
      data.forEach((row, i) => {
        const extra = Array.isArray(row.__parsed_extra) ? row.__parsed_extra.length : 0;
        const baseCount = Object.keys(row).filter((key) => key !== '__parsed_extra').length;
        const colCount = baseCount + extra;
        if (colCount !== headers.length) issues.push(`Row ${i + 2}: Expected ${headers.length} columns, got ${colCount}`);
      });
      const status = issues.length === 0 ? '✅ Valid CSV!' : '❌ Issues Found!';
      const report = `CSV Validation Report\n=====================\n\n${status}\n\nRows: ${data.length}\nColumns: ${headers.length}\n\n${issues.length > 0 ? 'Issues:\n' + issues.join('\n') : 'No issues found.'}`;
      const blob = new Blob([report], { type: 'text/plain' });
      emit({ status: 'DONE', blob, fileName: 'validation_report.txt' });
    
    return true;
  }

  if (action === 'COLUMN_STATS') {
      const { data, headers } = await parseFile(files[0]);
      const stats: Row[] = [];
      headers.forEach(h => {
        const vals = data.map(r => strictNumber(String(r[h] ?? ''))).filter(v => !isNaN(v));
        if (vals.length > 0) {
          const sum = vals.reduce((a, b) => a + b, 0);
          const avg = sum / vals.length;
          const { min, max } = vals.reduce((range, value) => ({ min: Math.min(range.min, value), max: Math.max(range.max, value) }), { min: Infinity, max: -Infinity });
          const variance = vals.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / vals.length;
          const stdDev = Math.sqrt(variance);
          if (![sum, avg, variance, stdDev].every(Number.isFinite)) throw new Error('Statistics exceed the supported numeric range. Rescale the values first.');
          stats.push({ column: h, count: vals.length, sum: sum.toFixed(2), average: avg.toFixed(2), min, max, std_dev: stdDev.toFixed(2) });
        }
      });
      const output = safeUnparse(stats, { columns: ['column', 'count', 'sum', 'average', 'min', 'max', 'std_dev'] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({
        status: 'DONE',
        blob,
        fileName: 'statistics.csv',
        ...(stats.length === 0 ? { message: 'No numeric columns found.' } : {}),
      });
    
    return true;
  }

  if (action === 'DATA_PROFILE') {
      const { data, headers } = await parseFile(files[0]);
      const profile: Row[] = headers.map(h => {
        const vals = data.map(r => r[h]);
        const nonEmpty = vals.filter(v => v !== null && v !== undefined && String(v).trim() !== '');
        const unique = new Set(vals.map(v => String(v ?? '')));
        const numVals = vals.map(v => strictNumber(String(v ?? ''))).filter(v => !isNaN(v));
        return {
          column: h, total: vals.length, non_empty: nonEmpty.length, empty: vals.length - nonEmpty.length,
          unique_values: unique.size, fill_rate: ((nonEmpty.length / vals.length) * 100).toFixed(1) + '%',
          type: numVals.length === nonEmpty.length && numVals.length > 0 ? 'numeric' : 'text'
        };
      });
      const output = safeUnparse(profile);
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'data_profile.csv' });
    
    return true;
  }

  if (action === 'FREQUENCY') {
      const { column } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const counts: Record<string, number> = Object.create(null);
      data.forEach(row => {
        const val = String(row[targetCol] ?? '');
        counts[val] = (counts[val] || 0) + 1;
      });
      const freq = Object.entries(counts).map(([value, count]) => ({ value, count, percentage: ((count / data.length) * 100).toFixed(2) + '%' })).sort((a, b) => b.count - a.count);
      const output = safeUnparse(freq);
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'frequency.csv' });
    
    return true;
  }

  if (action === 'MISSING_VALUES') {
      const { data, headers } = await parseFile(files[0]);
      const report = headers.map(h => {
        const missing = data.filter(r => r[h] === null || r[h] === undefined || String(r[h]).trim() === '').length;
        return { column: h, missing_count: missing, missing_percent: ((missing / data.length) * 100).toFixed(2) + '%', total: data.length };
      });
      const output = safeUnparse(report);
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'missing_values.csv' });
    
    return true;
  }

  if (action === 'TYPE_DETECT') {
      const { data, headers } = await parseFile(files[0]);
      const detectType = (vals: unknown[]) => {
        const sample = vals.filter(v => v !== null && v !== undefined && String(v).trim() !== '');
        if (sample.length === 0) return 'empty';
        if (sample.every(v => Number.isFinite(strictNumber(v)) && Number.isInteger(strictNumber(v)))) return 'integer';
        if (sample.every(v => Number.isFinite(strictNumber(v)))) return 'decimal';
        if (sample.every(v => /^(true|false|yes|no|1|0)$/i.test(String(v)))) return 'boolean';
        if (sample.every(v => Boolean(isoDate(v) || isoTimestamp(v)))) return 'date';
        if (sample.every(v => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(v)))) return 'email';
        return 'string';
      };
      const report = headers.map(h => ({ column: h, detected_type: detectType(data.map(r => r[h])) }));
      const output = safeUnparse(report);
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'types.csv' });
    
    return true;
  }

  if (action === 'QUALITY_SCORE') {
      const { data, headers } = await parseFile(files[0]);
      const totalCells = data.length * headers.length;
      let filledCells = 0;
      headers.forEach(h => { data.forEach(r => { if (r[h] !== null && r[h] !== undefined && String(r[h]).trim() !== '') filledCells++; }); });
      const completeness = totalCells > 0 ? (filledCells / totalCells) * 100 : 0;
      const report = `CSV Completeness Report\n====================\n\nTotal Rows: ${data.length}\nTotal Columns: ${headers.length}\nTotal Cells: ${totalCells}\nFilled Cells: ${filledCells}\n\nCompleteness: ${completeness.toFixed(1)}%`;
      const blob = new Blob([report], { type: 'text/plain' });
      emit({ status: 'DONE', blob, fileName: 'quality_report.txt' });
    
    return true;
  }

  if (action === 'CORRELATION') {
      const { data, headers } = await parseFile(files[0]);
      const numericCols = headers.filter((h: string) => {
        const vals = data.map(r => strictNumber(String(r[h] ?? ''))).filter(v => !isNaN(v));
        return vals.length > data.length * 0.5;
      });
      
      if (numericCols.length > 50 || data.length * numericCols.length * numericCols.length > 10_000_000) throw new Error('Correlation is limited to 50 numeric columns and 10 million pairwise row operations. Narrow the data first.');
      const correlations: Row[] = [];
      for (let i = 0; i < numericCols.length; i++) {
        for (let j = i + 1; j < numericCols.length; j++) {
          const col1 = numericCols[i], col2 = numericCols[j];
          const pairs = data.map(r => [strictNumber(String(r[col1])), strictNumber(String(r[col2]))]).filter(([a, b]) => !isNaN(a) && !isNaN(b));
          if (pairs.length < 3) continue;
          const n = pairs.length;
          const mean1 = pairs.reduce((a, p) => a + p[0], 0) / n;
          const mean2 = pairs.reduce((a, p) => a + p[1], 0) / n;
          let num = 0, ss1 = 0, ss2 = 0;
          for (const [x, y] of pairs) {
            const dx = x - mean1;
            const dy = y - mean2;
            num += dx * dy;
            ss1 += dx * dx;
            ss2 += dy * dy;
          }
          const den = Math.sqrt(ss1 * ss2);
          const r = den === 0 ? NaN : num / den;
          correlations.push({ column_1: col1, column_2: col2, paired_rows: pairs.length, correlation: Number.isFinite(r) ? Math.max(-1, Math.min(1, r)).toFixed(4) : 'undefined (constant column or numeric overflow)' });
        }
      }
      
      const output = safeUnparse(correlations, { columns: ['column_1', 'column_2', 'paired_rows', 'correlation'] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({
        status: 'DONE',
        blob,
        fileName: 'correlations.csv',
        ...(correlations.length === 0 ? { message: 'Need at least two numeric columns with 3+ paired rows.' } : {}),
      });
    
    return true;
  }

  if (action === 'OUTLIERS') {
      const { column, method = 'iqr' } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      const vals = data.map((r, i) => ({ idx: i, val: strictNumber(String(r[targetCol] ?? '')) })).filter(v => !isNaN(v.val));
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      if (vals.length < 4) throw new Error(`Column "${targetCol}" needs at least four numeric values for outlier analysis.`);
      vals.sort((a, b) => a.val - b.val);
      
      const q1 = vals[Math.floor(vals.length * 0.25)]?.val ?? 0;
      const q3 = vals[Math.floor(vals.length * 0.75)]?.val ?? 0;
      const iqr = q3 - q1;
      const lower = q1 - 1.5 * iqr;
      const upper = q3 + 1.5 * iqr;
      
      let outlierIndices: Set<number>;
      let lowerBound = lower; let upperBound = upper;
      if (method === 'zscore') {
        const mean = vals.reduce((sum, item) => sum + item.val, 0) / Math.max(vals.length, 1);
        const std = Math.sqrt(vals.reduce((sum, item) => sum + ((item.val - mean) ** 2), 0) / Math.max(vals.length, 1));
        if (![mean, std].every(Number.isFinite)) throw new Error('Outlier calculations exceed the supported numeric range.');
        outlierIndices = new Set(vals.filter(v => std > 0 && Math.abs((v.val - mean) / std) > 3).map(v => v.idx));
        lowerBound = mean - 3 * std; upperBound = mean + 3 * std;
      } else {
        outlierIndices = new Set(vals.filter(v => v.val < lowerBound || v.val > upperBound).map(v => v.idx));
      }
      const reasonColumn = generatedColumns(headers, ['_outlier_reason'])[0];
      const outliers = data.filter((_, i) => outlierIndices.has(i)).map(row => ({ ...row, [reasonColumn]: strictNumber(String(row[targetCol])) < lowerBound ? 'below_lower' : 'above_upper' }));
      
      const output = safeUnparse(outliers, { columns: [...headers, reasonColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({
        status: 'DONE',
        blob,
        fileName: 'outliers.csv',
        message: `${outliers.length} outlier row(s) detected using ${method === 'zscore' ? 'Z-score' : 'IQR'}.`,
      });
    
    return true;
  }
  return false;
}
