import { csvParseError, streamCsv } from '@/lib/csv';
import { safeUnparse, safeUnparseGrid } from '@/lib/export-safety';
import type { Row } from '@/lib/tools/types';
import JSZip from 'jszip';
import groupBy from 'lodash/groupBy';
import Papa from 'papaparse';
import { parseFullName } from 'parse-full-name';
import { generatedColumns } from './columns';
import type { ProcessingContext } from './context';
import { assertTableSize } from './limits';
import { evaluateArithmetic } from './shared';
import { isoDate, isoTimestamp, strictNumber } from './values';

export async function processTables(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, batchMode, parseFile, readAsText, emit, processBatch } = context;
  if (action === 'CSV_VIEW' || action === 'CSV_EDIT') {
      const { data, headers } = await parseFile(files[0]);
      const output = safeUnparse(data, { columns: headers });
      const suffix = action === 'CSV_EDIT' ? '_edited' : '_view';
      emit({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: `${files[0].name.replace(/\.csv$/i, '')}${suffix}.csv` });

    return true;
  }

  if (action === 'JOIN') {
      if (files.length !== 2) throw new Error('Choose exactly two CSV files to join.');
      const left = await parseFile(files[0]);
      const right = await parseFile(files[1]);
      const leftColumn = String(options?.leftColumn || left.headers[0] || '');
      const rightColumn = String(options?.rightColumn || right.headers[0] || '');
      if (!left.headers.includes(leftColumn) || !right.headers.includes(rightColumn)) throw new Error('Choose a matching column that exists in both files.');
      const joinType = String(options?.joinType || 'left');
      if (!['left', 'inner', 'right', 'full', 'anti'].includes(joinType)) throw new Error('Choose a supported join type.');
      const usedHeaders = new Set(left.headers);
      const rightHeaders = right.headers.map((header) => {
        if (header === rightColumn && header === leftColumn) return header;
        let outputHeader = header;
        let suffix = 2;
        if (usedHeaders.has(outputHeader)) outputHeader = `${header}_right`;
        while (usedHeaders.has(outputHeader)) outputHeader = `${header}_right_${suffix++}`;
        usedHeaders.add(outputHeader);
        return outputHeader;
      });
      const rightIndex = new Map<string, Row[]>();
      right.data.forEach((row) => {
        const key = String(row[rightColumn] ?? '').trim();
        if (!key) return;
        if (!rightIndex.has(key)) rightIndex.set(key, []);
        rightIndex.get(key)!.push(row);
      });
      const rows: Row[] = [];
      const joinedWidth = new Set([...left.headers, ...rightHeaders]).size;
      const appendRow = (row: Row) => { assertTableSize(rows.length + 1, joinedWidth); rows.push(row); };
      const matchedRight = new Set<Row>();
      const emptyRight = Object.fromEntries(rightHeaders.map((header) => [header, '']));
      for (const leftRow of left.data) {
        const key = String(leftRow[leftColumn] ?? '').trim();
        const matches = key ? rightIndex.get(key) || [] : [];
        if (matches.length === 0) {
          if (joinType === 'left' || joinType === 'full' || joinType === 'anti') appendRow({ ...emptyRight, ...leftRow });
          continue;
        }
        if (joinType === 'anti') continue;
        matches.forEach((rightRow) => {
          matchedRight.add(rightRow);
          const merged: Row = { ...leftRow };
          right.headers.forEach((header, index) => {
            if (header === rightColumn && header === leftColumn) return;
            merged[rightHeaders[index]] = rightRow[header] ?? '';
          });
          appendRow(merged);
        });
      }
      if (joinType === 'right' || joinType === 'full') {
        right.data.forEach((rightRow) => {
          if (matchedRight.has(rightRow)) return;
          const row: Row = { ...Object.fromEntries(left.headers.map((header) => [header, ''])) };
          if (leftColumn === rightColumn) row[leftColumn] = rightRow[rightColumn] ?? '';
          right.headers.forEach((header, index) => {
            if (header === rightColumn && header === leftColumn) return;
            row[rightHeaders[index]] = rightRow[header] ?? '';
          });
          appendRow(row);
        });
      }
      const headers = Array.from(new Set([...left.headers, ...rightHeaders]));
      emit({ status: 'PROGRESS', progress: 75, message: `${rows.length} joined rows created.` });
      const output = safeUnparse(rows, { columns: headers });
      emit({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'joined.csv', message: `${rows.length} joined rows created.` });

    return true;
  }

  if (action === 'CSV_REDELIMITER') {
      const text = await readAsText(files[0]);
      const inputDelimiter = String(options?.inputDelimiter || 'auto');
      const outputDelimiter = String(options?.outputDelimiter || ',');
      const candidates = [',', '\t', ';', '|'];
      const delimiter = inputDelimiter === 'auto' ? '' : inputDelimiter;
      if (!candidates.includes(outputDelimiter)) throw new Error('Choose a supported output delimiter.');
      const parsed = Papa.parse(text.replace(/^\uFEFF/, ''), { delimiter, skipEmptyLines: true });
      const parseError = csvParseError(parsed.errors);
      if (parseError) throw new Error(parseError);
      const output = safeUnparseGrid(parsed.data as unknown[][], { delimiter: outputDelimiter });
      emit({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'converted-delimiter.csv' });

    return true;
  }

  if (action === 'MERGE') {
      const parsed = [] as Array<{ data: Row[]; headers: string[] }>;
      for (let i = 0; i < files.length; i++) {
        parsed.push(await parseFile(files[i]));
        emit({ status: 'PROGRESS', progress: Math.round(((i + 1) / files.length) * 80) });
      }
      const headers = Array.from(new Set(parsed.flatMap(item => item.headers)));
      assertTableSize(parsed.reduce((sum, table) => sum + table.data.length, 0), headers.length);
      const rows = parsed.flatMap(item => item.data.map(row => {
        const normalized: Row = {};
        headers.forEach(header => { normalized[header] = row[header] ?? ''; });
        return normalized;
      }));
      emit({ status: 'PROGRESS', progress: 90, message: 'Writing merged output…' });
      const bom = options?.includeBom ? '\uFEFF' : '';
      const output = safeUnparse(rows, { columns: headers });
      const blob = new Blob([bom + output], { type: 'text/csv;charset=utf-8' });
      emit({ status: 'DONE', blob, fileName: 'happy_merged.csv', message: `${rows.length} merged rows.` });
    
    return true;
  }

  if (action === 'SPLIT_ROWS') {
      const rowsPerFile = Number(options?.rowsPerFile ?? 1000);
      if (!Number.isInteger(rowsPerFile) || rowsPerFile < 1 || rowsPerFile > 1000000) {
        throw new Error('Rows per file must be a whole number between 1 and 1,000,000.');
      }
      const zip = new JSZip();
      let chunk: Row[] = [];
      let columns: string[] = [];
      let part = 1;
      const flush = () => {
        zip.file(`split_part_${part++}.csv`, safeUnparse(chunk, { columns }));
        chunk = [];
      };
      await streamCsv(files[0], (headers) => { columns = headers; }, (row) => {
        chunk.push(row);
        if (chunk.length >= rowsPerFile) flush();
      }, (progress) => emit({ status: 'PROGRESS', progress }));
      if (chunk.length) flush();
      emit({ status: 'DONE', blob: await zip.generateAsync({ type: 'blob' }), fileName: 'split_files.zip' });
    
    return true;
  }

  if (action === 'SPLIT_COLUMN') {
      const column = options?.column;
      if (!column) throw new Error("Column name is required for splitting.");

      const { data, headers } = await parseFile(files[0]);
      if (!headers.includes(column)) throw new Error(`Column "${column}" was not found in the file.`);
      const grouped = groupBy(data, column);
      const zip = new JSZip();
      const usedNames = new Set<string>();

      for (const [key, group] of Object.entries(grouped)) {
        const baseKey = key.trim() ? key.replace(/[^a-z0-9_-]/gi, '_') : 'empty';
        let safeKey = baseKey;
        let suffix = 2;
        while (usedNames.has(safeKey)) safeKey = `${baseKey}_${suffix++}`;
        usedNames.add(safeKey);
        const csv = safeUnparse(group, { columns: headers });
        zip.file(`${safeKey}.csv`, csv);
      }

      const content = await zip.generateAsync({ type: "blob" });
      emit({ status: 'DONE', blob: content, fileName: 'split_by_column.zip' });
    
    return true;
  }

  if (action === 'COMPARE') {
      if (files.length < 2) throw new Error("Two files are required for comparison.");
      
      const fileA = await parseFile(files[0]);
      const fileB = await parseFile(files[1]);

      // Normalize column order for both files to ensure accurate comparison
      // Sort headers alphabetically to match
      const normalizedHeaders = Array.from(new Set([...fileA.headers, ...fileB.headers])).sort();

      // Normalize rows: reorder columns to match normalized header order
      const normalizeRow = (row: Row) => {
        const normalized: Row = {};
        normalizedHeaders.forEach(header => {
          normalized[header] = row[header] ?? '';
        });
        return normalized;
      };

      const normalizedA = fileA.data.map(normalizeRow);
      const normalizedB = fileB.data.map(normalizeRow);
      const keysA = normalizedA.map(r => JSON.stringify(r));
      const keysB = normalizedB.map(r => JSON.stringify(r));

      // Simple comparison: Find rows in A not in B, and B not in A
      const countsB = new Map<string, number>();
      keysB.forEach(key => countsB.set(key, (countsB.get(key) || 0) + 1));
      const onlyInA = normalizedA.filter((_, index) => {
        const key = keysA[index];
        const remaining = countsB.get(key) || 0;
        if (remaining > 0) { countsB.set(key, remaining - 1); return false; }
        return true;
      });
      const remainingA = new Map<string, number>();
      keysA.forEach(key => remainingA.set(key, (remainingA.get(key) || 0) + 1));
      const onlyInB = normalizedB.filter((_, index) => {
        const key = keysB[index];
        const remaining = remainingA.get(key) || 0;
        if (remaining > 0) { remainingA.set(key, remaining - 1); return false; }
        return true;
      });

      const [sourceColumn, statusColumn] = generatedColumns(normalizedHeaders, ['_SOURCE', '_STATUS']);
      const report = [
        ...onlyInA.map(r => ({ ...r, [sourceColumn]: files[0].name, [statusColumn]: 'Unique to File A' })),
        ...onlyInB.map(r => ({ ...r, [sourceColumn]: files[1].name, [statusColumn]: 'Unique to File B' }))
      ];

      const output = safeUnparse(report, { columns: [...normalizedHeaders, sourceColumn, statusColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'comparison_report.csv' });
    
    return true;
  }

  if (action === 'COLUMN_MANAGER') {
      const processFile = async (file: File) => {
        const { data, headers } = await parseFile(file);
        const keep: string[] = Array.isArray(options?.columnsToKeep) ? options.columnsToKeep : headers;
        if (!keep.length) throw new Error('Keep at least one column.');
        if (keep.some((header) => !headers.includes(header))) throw new Error('A selected column is missing from this file.');
        const requested: string[] = options?.newColumnOrder || options?.columnOrder || [];
        const order = [...new Set([...requested.filter((header) => keep.includes(header)), ...keep])];
        const renamed = order.map((header) => String(options?.columnRenames?.[header] || header));
        if (new Set(renamed).size !== renamed.length) throw new Error('Each output column must have a unique name.');
        const rows = data.map((row) => Object.fromEntries(order.map((header, index) => [renamed[index], row[header] ?? ''])));
        return { blob: new Blob([safeUnparse(rows, { columns: renamed })], { type: 'text/csv' }), fileName: 'columns_managed.csv' };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, processFile);
      else emit({ status: 'DONE', ...await processFile(files[0]) });
    
    return true;
  }

  if (action === 'SMART_SPLIT') {
      const splitFile = async (file: File) => {
        const { data, headers } = await parseFile(file);
        const { columnToSplit } = options || {};
        if (!columnToSplit || !headers.includes(columnToSplit)) {
          throw new Error(`Column "${columnToSplit}" not found in file.`);
        }
        const splitColumns = generatedColumns(headers, ['Title', 'First', 'Middle', 'Last', 'Suffix'].map((suffix) => columnToSplit + '_' + suffix));
        const processed = data.map(row => {
          const fullName = String(row[columnToSplit] || '');
          const parsed = parseFullName(fullName);
          return {
            ...row,
            [splitColumns[0]]: parsed.title || '',
            [splitColumns[1]]: parsed.first || '',
            [splitColumns[2]]: parsed.middle || '',
            [splitColumns[3]]: parsed.last || '',
            [splitColumns[4]]: parsed.suffix || ''
          };
        });
        const output = safeUnparse(processed, { columns: [...headers, ...splitColumns] });
        return { blob: new Blob([output], { type: 'text/csv' }), fileName: 'smart_split.csv' };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, splitFile);
      else emit({ status: 'DONE', ...await splitFile(files[0]) });

    return true;
  }

  if (action === 'TRANSPOSE') {
      const transposeFile = async (file: File, reportProgress: boolean) => {
        const { data, headers } = await parseFile(file);
        if (data.length === 0) throw new Error('File has no data to transpose');
        assertTableSize(headers.length, data.length + 1);
        const transposed: Row[] = [];
        headers.forEach((header, headerIdx) => {
          const row: Row = { 'Column_Name': header };
          data.forEach((dataRow, dataIdx) => {
            row[`Row_${dataIdx + 1}`] = dataRow[header];
          });
          transposed.push(row);
          if (reportProgress && headerIdx % 10 === 0) {
            const progress = Math.min(95, Math.round(((headerIdx + 1) / headers.length) * 100));
            emit({ status: 'PROGRESS', progress });
          }
        });
        const output = safeUnparse(transposed);
        return { blob: new Blob([output], { type: 'text/csv' }), fileName: 'transposed.csv' };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, (file) => transposeFile(file, false));
      else emit({ status: 'DONE', ...await transposeFile(files[0], true) });

    return true;
  }

  if (action === 'ADD_ROW_NUMBERS') {
      const { data, headers } = await parseFile(files[0]);
      const requestedName = String(options?.columnName || 'row_number').trim() || 'row_number';
      let colName = requestedName;
      let suffix = 2;
      while (headers.includes(colName)) colName = `${requestedName}_${suffix++}`;
      const processed = data.map((row, i) => ({ [colName]: i + 1, ...row }));
      const output = safeUnparse(processed, { columns: [colName, ...headers] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'numbered.csv' });
    
    return true;
  }

  if (action === 'REVERSE_ROWS') {
      const { data, headers } = await parseFile(files[0]);
      const reversed = [...data].reverse();
      const output = safeUnparse(reversed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'reversed.csv' });
    
    return true;
  }

  if (action === 'SAMPLE') {
      const { data, headers } = await parseFile(files[0]);
      const requestedSize = Number(options?.sampleSize ?? 100);
      if (!Number.isInteger(requestedSize) || requestedSize < 1) throw new Error('Sample size must be a positive whole number.');
      const sampleSize = Math.min(requestedSize, data.length);
      const shuffled = [...data];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const sampled = shuffled.slice(0, sampleSize);
      const output = safeUnparse(sampled, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'sample.csv' });
    
    return true;
  }

  if (action === 'HEAD_TAIL') {
      const { data, headers } = await parseFile(files[0]);
      const n = Number(options?.count ?? 10);
      if (!Number.isInteger(n) || n < 1) throw new Error('Row count must be a positive whole number.');
      const mode = options?.mode || 'head';
      if (!['head', 'tail'].includes(mode)) throw new Error('Choose either first rows or last rows.');
      const result = mode === 'tail' ? data.slice(-n) : data.slice(0, n);
      const output = safeUnparse(result, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: `${mode}_${n}.csv` });
    
    return true;
  }

  if (action === 'SORT') {
      const { data, headers } = await parseFile(files[0]);
      const sortColumn = options?.column || headers[0];
      const order = options?.order || 'asc';
      if (!headers.includes(sortColumn)) throw new Error(`Column "${sortColumn}" was not found.`);
      if (!['asc', 'desc'].includes(order)) throw new Error('Choose ascending or descending sort order.');
      const numeric = data.every((row) => String(row[sortColumn] ?? '').trim() === '' || Number.isFinite(strictNumber(row[sortColumn])));
      const sorted = [...data].sort((a, b) => {
        const aVal = String(a[sortColumn] ?? '');
        const bVal = String(b[sortColumn] ?? '');
        const numA = strictNumber(aVal), numB = strictNumber(bVal);
        if (numeric && (!aVal.trim() || !bVal.trim())) return !aVal.trim() ? (!bVal.trim() ? 0 : 1) : -1;
        if (numeric) {
          return order === 'asc' ? numA - numB : numB - numA;
        }
        return order === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });
      emit({ status: 'PROGRESS', progress: 70, message: `Sorted ${sorted.length} rows.` });
      const output = safeUnparse(sorted, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'sorted.csv' });
    
    return true;
  }

  if (action === 'FILTER') {
      const { data, headers } = await parseFile(files[0]);
      const { column, operator = 'contains', value = '' } = options;
      if (!column) throw new Error('Filter column is required');
      if (!headers.includes(column)) throw new Error(`Column "${column}" was not found.`);
      if (!['equals', 'contains', 'starts', 'ends', 'gt', 'lt', 'empty', 'notempty'].includes(operator || 'contains')) throw new Error('Choose a supported filter condition.');
      if ((operator === 'gt' || operator === 'lt') && !Number.isFinite(strictNumber(value))) throw new Error('Enter a complete decimal number for the comparison.');
      const filtered = data.filter(row => {
        const cellVal = String(row[column] ?? '');
        switch (operator) {
          case 'equals': return cellVal === value;
          case 'contains': return cellVal.includes(value);
          case 'starts': return cellVal.startsWith(value);
          case 'ends': return cellVal.endsWith(value);
          case 'gt': return strictNumber(cellVal) > strictNumber(value);
          case 'lt': return strictNumber(cellVal) < strictNumber(value);
          case 'empty': return cellVal.trim() === '';
          case 'notempty': return cellVal.trim() !== '';
          default: return cellVal.includes(value);
        }
      });
      emit({ status: 'PROGRESS', progress: 70, message: `Matched ${filtered.length} of ${data.length} rows.` });
      const output = safeUnparse(filtered, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'filtered.csv', message: `${filtered.length} row(s) matched the filter.` });
    
    return true;
  }

  if (action === 'REMOVE_EMPTY_COLS') {
      const { data, headers } = await parseFile(files[0]);
      const nonEmpty = headers.filter(h => data.some(row => {
        const val = row[h];
        return val !== null && val !== undefined && String(val).trim() !== '';
      }));
      if (nonEmpty.length === 0) throw new Error('All columns in this file are empty.');
      const output = safeUnparse(data, { columns: nonEmpty });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'cleaned.csv' });
    
    return true;
  }

  if (action === 'EXTRACT_EMAILS') {
      const text = await readAsText(files[0]);
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const emails = Array.from(new Set(text.match(emailRegex) || []));
      const output = safeUnparse(emails.map((email) => ({ email })), { columns: ['email'] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'emails.csv' });
    
    return true;
  }

  if (action === 'EXTRACT_PHONES') {
      const text = await readAsText(files[0]);
      const phoneRegex = /(\+?[0-9]{1,4}[\s.-]?)?(\(?[0-9]{2,4}\)?[\s.-]?)?[0-9]{3,4}[\s.-]?[0-9]{3,4}/g;
      const phones = Array.from(new Set((text.match(phoneRegex) || []).map(p => p.trim()).filter(p => p.length >= 7)));
      const output = safeUnparse(phones.map((phone) => ({ phone })), { columns: ['phone'] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'phones.csv' });
    
    return true;
  }

  if (action === 'EXTRACT_URLS') {
      const text = await readAsText(files[0]);
      const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
      const urls = Array.from(new Set(text.match(urlRegex) || []));
      const output = safeUnparse(urls.map((url) => ({ url })), { columns: ['url'] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'urls.csv' });
    
    return true;
  }

  if (action === 'UNIX_TIMESTAMP') {
      const { column, direction } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const outputColumn = generatedColumns(headers, [direction === 'to_unix' ? `${targetCol}_unix` : `${targetCol}_date`])[0];
      const processed = data.map(row => {
        const val = row[targetCol];
        const newRow = { ...row };
        if (direction === 'to_unix') {
          const d = isoTimestamp(val) || (isoDate(val) ? new Date(String(val) + 'T00:00:00Z') : null);
          newRow[outputColumn] = !d ? '' : Math.floor(d.getTime() / 1000);
        } else {
          const ts = strictNumber(val);
          // 13-digit values are milliseconds; 10-digit values are seconds.
          const date = new Date(Math.abs(ts) >= 1e11 ? ts : ts * 1000);
          const year = date.getUTCFullYear();
          newRow[outputColumn] = Number.isFinite(ts) && !isNaN(date.getTime()) && year >= 0 && year <= 9999 ? date.toISOString() : '';
        }
        return newRow;
      });
      const output = safeUnparse(processed, { columns: [...headers, outputColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'timestamps.csv' });
    
    return true;
  }

  if (action === 'NUMBER_FORMAT') {
      const { column, decimals = 2, locale = 'en-US' } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const safeDecimals = Number.isInteger(Number(decimals)) && Number(decimals) >= 0 && Number(decimals) <= 20 ? Number(decimals) : 2;
      try { new Intl.NumberFormat(locale); } catch { throw new Error('Invalid locale.'); }
      const processed = data.map(row => {
        const val = strictNumber(String(row[targetCol] ?? ''));
        const newRow = { ...row };
        newRow[targetCol] = isNaN(val) ? row[targetCol] : val.toLocaleString(locale, { minimumFractionDigits: safeDecimals, maximumFractionDigits: safeDecimals });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'formatted.csv' });
    
    return true;
  }

  if (action === 'MOCK_DATA') {
      const { rows = 100 } = options;
      const rowCount = Number(rows);
      if (!Number.isInteger(rowCount) || rowCount < 1 || rowCount > 10000) {
        throw new Error('Row count must be a whole number between 1 and 10,000.');
      }
      const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'Tom', 'Lisa', 'David', 'Emma', 'Chris', 'Amy'];
      const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson'];
      const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'example.org'];
      const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego'];
      const countries = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Japan', 'Brazil'];
      
      const generators: Record<string, () => string | number> = {
        'id': () => Math.floor(Math.random() * 1000000),
        'first_name': () => firstNames[Math.floor(Math.random() * firstNames.length)],
        'last_name': () => lastNames[Math.floor(Math.random() * lastNames.length)],
        'full_name': () => `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        'email': () => `${firstNames[Math.floor(Math.random() * firstNames.length)].toLowerCase()}${Math.floor(Math.random() * 100)}@${domains[Math.floor(Math.random() * domains.length)]}`,
        'phone': () => `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        'city': () => cities[Math.floor(Math.random() * cities.length)],
        'country': () => countries[Math.floor(Math.random() * countries.length)],
        'number': () => Math.floor(Math.random() * 10000),
        'decimal': () => (Math.random() * 1000).toFixed(2),
        'date': () => new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        'boolean': () => Math.random() > 0.5 ? 'true' : 'false',
        'uuid': () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); })
      };
      
      const defaultCols = [
        { name: 'id', type: 'id' }, { name: 'first_name', type: 'first_name' },
        { name: 'last_name', type: 'last_name' }, { name: 'email', type: 'email' },
        { name: 'phone', type: 'phone' }, { name: 'city', type: 'city' }
      ];
      
      const data: Row[] = [];
      for (let i = 0; i < rowCount; i++) {
        const row: Row = {};
        defaultCols.forEach((col: {name: string, type: string}) => {
          const gen = generators[col.type] || generators['number'];
          row[col.name] = gen();
        });
        data.push(row);
      }
      const output = safeUnparse(data);
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'mock_data.csv' });
    
    return true;
  }

  if (action === 'PIVOT') {
    const { rowField, columnField, valueField, aggregation = 'sum' } = options;
    const { data, headers } = await parseFile(files[0]);
    if (!rowField || !columnField || !valueField || ![rowField, columnField, valueField].every((field) => headers.includes(field))) throw new Error('Choose valid row, column, and value fields.');
    if (!['sum','avg','count','min','max'].includes(aggregation)) throw new Error('Choose a supported aggregation.');
    const groups = new Map<string, Map<string, number[]>>(); const columns = new Set<string>();
    let excluded = 0;
    for (const row of data) {
      const rowKey = String(row[rowField] ?? ''); const columnKey = String(row[columnField] ?? '');
      columns.add(columnKey);
      if (!groups.has(rowKey)) groups.set(rowKey, new Map());
      const group = groups.get(rowKey)!;
      if (!group.has(columnKey)) group.set(columnKey, []);
      const value = aggregation === 'count' ? 1 : strictNumber(row[valueField]);
      if (Number.isFinite(value)) group.get(columnKey)!.push(value); else excluded++;
      assertTableSize(groups.size, columns.size + 1);
    }
    const keys = [...columns].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })); const names = generatedColumns([rowField], keys);
    const output = [...groups].map(([key, group]) => {
      const row: Row = { [rowField]: key };
      keys.forEach((column, index) => {
        const values = group.get(column) || [];
        if (!values.length) { row[names[index]] = aggregation === 'count' ? 0 : ''; return; }
        const sum = values.reduce((total, value) => total + value, 0);
        const value = aggregation === 'count' ? values.length : aggregation === 'avg' ? sum / values.length : aggregation === 'min' ? values.reduce((a,b) => Math.min(a,b), Infinity) : aggregation === 'max' ? values.reduce((a,b) => Math.max(a,b), -Infinity) : sum;
        if (!Number.isFinite(value)) throw new Error('The pivot result exceeds numeric precision.');
        row[names[index]] = value;
      });
      return row;
    });
    emit({
      status: 'DONE',
      blob: new Blob([safeUnparse(output, { columns: [rowField, ...names] })], { type: 'text/csv' }),
      fileName: 'pivot.csv',
      ...(excluded > 0 ? { message: `${excluded} blank, non-numeric, or identifier values excluded from numeric aggregation.` } : {}),
    });
    return true;
  }

  if (action === 'UNPIVOT') {
      const { idColumns = [] } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const ids = idColumns.length > 0 ? idColumns : [headers[0]];
      const missingId = ids.find((id: string) => !headers.includes(id));
      if (missingId) throw new Error(`Column "${missingId}" was not found.`);
      const valueCols = headers.filter((h: string) => !ids.includes(h));
      if (valueCols.length === 0) throw new Error('Leave at least one column unselected so there are value columns to unpivot.');
      const [variableColumn, valueColumn] = generatedColumns(ids, ['variable', 'value']);
      assertTableSize(data.length * valueCols.length, ids.length + 2);
      
      const melted: Row[] = [];
      data.forEach(row => {
        valueCols.forEach((col: string) => {
          const newRow: Row = Object.create(null);
          ids.forEach((id: string) => { newRow[id] = row[id]; });
          newRow[variableColumn] = col;
          newRow[valueColumn] = row[col];
          melted.push(newRow);
        });
      });
      
      const output = safeUnparse(melted, { columns: [...ids, variableColumn, valueColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'unpivoted.csv' });
    
    return true;
  }

  if (action === 'CALCULATE') {
    const { newColumnName = 'calculated', formula } = options;
    if (!formula || formula.length > 1000) throw new Error('Enter a formula of up to 1,000 characters.');
    const { data, headers } = await parseFile(files[0]);
    const requestedName = String(newColumnName ?? '').trim() || 'calculated';
    const outputColumn = generatedColumns(headers, [requestedName])[0];
    // Validate the formula once so syntax errors are reported up front, not per row.
    for (const [, name] of formula.matchAll(/\[([^\]]+)\]/g)) if (!headers.includes(name)) throw new Error('Unknown formula column: ' + name);
    evaluateArithmetic(formula.replace(/\[([^\]]+)\]/g, '(1)'));
    let blankRows = 0;
    const processed = data.map((row) => {
      let missing = false;
      const expression = formula.replace(/\[([^\]]+)\]/g, (_, name: string) => {
        const value = strictNumber(row[name]);
        if (!Number.isFinite(value)) { missing = true; return '(0)'; }
        return '(' + String(value) + ')';
      });
      const result = missing ? NaN : evaluateArithmetic(expression);
      if (!Number.isFinite(result)) blankRows++;
      return { ...row, [outputColumn]: Number.isFinite(result) ? result : '' };
    });
    const note = blankRows ? ` ${blankRows.toLocaleString()} row(s) left blank (blank or non-numeric inputs, or division by zero).` : '';
    emit({ status: 'DONE', blob: new Blob([safeUnparse(processed, { columns: [...headers, outputColumn] })], { type: 'text/csv' }), fileName: 'calculated.csv', message: 'Result column: ' + outputColumn + '.' + note });
    return true;
  }

  if (action === 'CURRENCY_CONVERT') {
      const { column, rate, fromCurrency = 'USD', toCurrency = 'EUR' } = options || {};
      // A cleared rate must not silently convert at 1 (or at a default the user never saw).
      if (rate === undefined || rate === null || String(rate).trim() === '') throw new Error(`Enter the exchange rate from ${fromCurrency} to ${toCurrency}.`);
      if (!Number.isFinite(Number(rate)) || Number(rate) <= 0) throw new Error('Exchange rate must be a positive number.');
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      
      const outputColumn = generatedColumns(headers, [`${targetCol}_${toCurrency}`])[0];
      const processed = data.map(row => {
        const val = strictNumber(row[targetCol]);
        const converted = Number.isFinite(val * Number(rate)) ? (val * Number(rate)).toFixed(2) : '';
        return { ...row, [outputColumn]: converted };
      });
      
      const output = safeUnparse(processed, { columns: [...headers, outputColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'currency_converted.csv' });
    
    return true;
  }

  if (action === 'UNIT_CONVERT') {
      const { column, fromUnit = 'km', toUnit = 'miles', factor = 0.621371 } = options || {};
      const effectiveFactor = Number(factor);
      // Temperatures are offsets, not ratios: recognise them in any common spelling.
      const temperature = (unit: unknown) => {
        const text = String(unit ?? '').trim().toLowerCase().replace(/[°º\s]/g, '');
        return ({ c: 'c', celsius: 'c', centigrade: 'c', f: 'f', fahrenheit: 'f', k: 'k', kelvin: 'k' } as Record<string, string>)[text] || text;
      };
      const from = temperature(fromUnit);
      const to = temperature(toUnit);
      const isTemperature = ['c', 'f', 'k'].includes(from) && ['c', 'f', 'k'].includes(to);
      if (isTemperature && ((from === 'f' && to === 'k') || (from === 'k' && to === 'f'))) throw new Error('Convert Fahrenheit and Kelvin through Celsius.');
      if (!isTemperature && !Number.isFinite(effectiveFactor)) throw new Error('Conversion factor must be numeric.');
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      
      const outputColumn = generatedColumns(headers, [`${targetCol}_${toUnit}`])[0];
      const processed = data.map(row => {
        const val = strictNumber(String(row[targetCol] ?? ''));
        let convertedValue = val * effectiveFactor;
        if (from === 'c' && to === 'f') convertedValue = (val * 9 / 5) + 32;
        if (from === 'f' && to === 'c') convertedValue = (val - 32) * 5 / 9;
        if (from === 'c' && to === 'k') convertedValue = val + 273.15;
        if (from === 'k' && to === 'c') convertedValue = val - 273.15;
        const converted = Number.isFinite(convertedValue) ? convertedValue.toFixed(4) : '';
        return { ...row, [outputColumn]: converted };
      });
      
      const output = safeUnparse(processed, { columns: [...headers, outputColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'unit_converted.csv' });
    
    return true;
  }
  return false;
}
