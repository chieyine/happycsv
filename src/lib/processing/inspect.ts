import type { Row } from '@/lib/tools/types';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { ProcessingContext } from './context';
import { cellText, readWorkbook, sheetHeaders } from './table-io';
import { inferColumnType, strictNumber } from './values';

export async function processInspect(context: ProcessingContext): Promise<boolean> {
  const { action, files, parseFile, readAsText, readAsBuffer, emit } = context;
  if (action === 'INSPECT_FILE') {
      const file = files?.[0];
      if (!file) throw new Error('No file supplied.');
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        // Do not use `bookProps: true` here: that option intentionally skips
        // loading worksheet data, which made every valid XLSX upload fail
        // while we tried to inspect its first row.
        const workbook = readWorkbook(await readAsBuffer(file));
        const sheetNames = Array.isArray(workbook.SheetNames) ? workbook.SheetNames : [];
        const sheetName = sheetNames[0];
        const sheet = sheetName ? workbook.Sheets?.[sheetName] : undefined;
        if (!sheetName || !sheet) throw new Error('The Excel workbook contains no readable worksheets.');
        const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
        range.e.r = Math.min(range.e.r, range.s.r + 20);
        // Headers must match the names the processing step uses (see sheetHeaders).
        const headers = sheetHeaders(sheet);
        const preview: string[][] = [headers];
        for (let row = range.s.r + 1; row <= range.e.r; row++) {
          const values = headers.map((_, index) => cellText(sheet[XLSX.utils.encode_cell({ r: row, c: range.s.c + index })] as XLSX.CellObject | undefined));
          if (values.some(Boolean)) preview.push(values);
        }
        emit({ status: 'INSPECTED', headers, preview, sheetNames });
      } else {
        const headSize = 256 * 1024;
        const head = await file.slice(0, headSize).text();
        const text = file.size > headSize && !/[\r\n]/.test(head) ? await readAsText(file) : head;
        const result = Papa.parse<Row>(text, { header: true, preview: 1 });
        emit({ status: 'INSPECTED', headers: result.meta.fields || [] });
      }

    return true;
  }

  if (action === 'ANALYZE_FILE') {
      const { data, headers } = await parseFile(files[0]);
      const columns = headers.map(name => {
        const values = data.map(row => String(row[name] ?? ''));
        const nonEmpty = values.filter(value => value.trim() !== '');
        const numbers = nonEmpty.map(strictNumber).filter(Number.isFinite);
        const frequency = new Map<string, number>();
        nonEmpty.forEach(value => frequency.set(value, (frequency.get(value) || 0) + 1));
        const topValues = Array.from(frequency.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value, count]) => ({ value, count }));
        const inferred = inferColumnType(nonEmpty);
        const type = inferred === 'string' ? 'text' as const : inferred;
        const numericStats = numbers.reduce((stats, value) => ({ min: Math.min(stats.min, value), max: Math.max(stats.max, value), sum: stats.sum + value }), { min: Infinity, max: -Infinity, sum: 0 });
        if (!Number.isFinite(numericStats.sum)) throw new Error('Numeric summary exceeds the supported range. Rescale values first.');
        return { name, type, totalCount: values.length, uniqueCount: frequency.size, emptyCount: values.length - nonEmpty.length, emptyPercent: Math.round(((values.length - nonEmpty.length) / Math.max(values.length, 1)) * 100), topValues, ...(numbers.length ? { min: numericStats.min, max: numericStats.max, avg: numericStats.sum / numbers.length } : {}) };
      });
      emit({ status: 'DONE_ANALYSIS', summary: { rowCount: data.length, columnCount: headers.length, fileSize: files[0].size, columns } });

    return true;
  }
  return false;
}
