import { assertCsvHeaders, csvParseError, isWhitespaceOnlyRecord, singleColumnDelimiter } from '@/lib/csv';
import type { ProcessingAction, Row, TableData } from '@/lib/tools/types';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { uniqueColumnName } from './columns';
import { assertTableSize, assertWorkbookExpansion, MAX_CELLS, MAX_ROWS } from './limits';

export const readAsText = (file: File) => file.text();
export const readAsBuffer = (file: File) => file.arrayBuffer();
export function readWorkbook(buffer: ArrayBuffer): XLSX.WorkBook {
  assertWorkbookExpansion(buffer);
  // cellNF keeps number formats so date serials can be told apart from plain numbers.
  const workbook = XLSX.read(buffer, { type: 'array', sheetRows: MAX_ROWS + 2, cellNF: true });
  if (!workbook.SheetNames.length) throw new Error('The workbook contains no readable worksheets.');
  let cells = 0;
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    const range = XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref'] || 'A1');
    const rows = range.e.r - range.s.r;
    const columns = range.e.c - range.s.c + 1;
    assertTableSize(rows, columns);
    cells += (rows + 1) * columns;
    if (cells > MAX_CELLS) throw new Error('The workbook exceeds 2 million cells across its sheets. Export smaller sheets first.');
  }
  return workbook;
}
/**
 * Text for one cell from its stored value, not its display format: display text rounds long
 * numbers (1.23457E+13) and abbreviates dates (1/15/99). Dates become ISO 8601.
 */
export function cellText(cell: XLSX.CellObject | undefined): string {
  if (!cell || cell.v === undefined || cell.v === null) return '';
  switch (cell.t) {
    case 'b': return cell.v ? 'TRUE' : 'FALSE';
    case 'e': return cell.w ?? '';
    case 'd': {
      const date = cell.v instanceof Date ? cell.v : new Date(String(cell.v));
      if (!Number.isFinite(date.getTime())) return cell.w ?? '';
      const iso = date.toISOString();
      return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso.replace('.000Z', 'Z');
    }
    case 'n': {
      const value = Number(cell.v);
      if (typeof cell.z === 'string' && XLSX.SSF.is_date(cell.z)) {
        return XLSX.SSF.format(Number.isInteger(value) ? 'yyyy-mm-dd' : 'yyyy-mm-dd hh:mm:ss', value);
      }
      return String(value);
    }
    default: return String(cell.v);
  }
}

function sheetCell(sheet: XLSX.WorkSheet, row: number, column: number): XLSX.CellObject | undefined {
  const dense = (sheet as { '!data'?: XLSX.CellObject[][] })['!data'];
  return dense ? dense[row]?.[column] : sheet[XLSX.utils.encode_cell({ r: row, c: column })] as XLSX.CellObject | undefined;
}

/** First-row headers with the same naming everywhere: blanks become column_N, repeats get _2, _3… */
export function sheetHeaders(sheet: XLSX.WorkSheet): string[] {
  if (!sheet['!ref']) return [];
  const range = XLSX.utils.decode_range(sheet['!ref']);
  const used = new Set<string>();
  const headers: string[] = [];
  for (let column = range.s.c; column <= range.e.c; column++) {
    const text = cellText(sheetCell(sheet, range.s.r, column)).trim();
    headers.push(uniqueColumnName(text || `column_${column - range.s.c + 1}`, used));
  }
  return headers;
}

/** Ordered headers and rows for a worksheet; fully blank rows are skipped. */
export function sheetTable(sheet: XLSX.WorkSheet): TableData {
  const headers = sheetHeaders(sheet);
  if (!headers.length) return { data: [], headers };
  const range = XLSX.utils.decode_range(sheet['!ref']!);
  const data: Row[] = [];
  for (let row = range.s.r + 1; row <= range.e.r; row++) {
    const record: Row = {};
    let blank = true;
    headers.forEach((header, index) => {
      const text = cellText(sheetCell(sheet, row, range.s.c + index));
      if (text !== '') blank = false;
      record[header] = text;
    });
    if (!blank) data.push(record);
  }
  return { data, headers };
}
export function sheetRows(sheet: XLSX.WorkSheet): Row[] {
  return sheetTable(sheet).data;
}
export async function parseFile(file: File, action: ProcessingAction, sourceEncoding?: string): Promise<TableData> {
  if (/\.(xlsx|xls)$/i.test(file.name)) {
    const workbook = readWorkbook(await file.arrayBuffer());
    const { data, headers } = sheetTable(workbook.Sheets[workbook.SheetNames[0]]);
    if (!data.length) throw new Error('The first worksheet contains no data rows.');
    return { data, headers };
  }
  let text: string;
  if (sourceEncoding && sourceEncoding.toLowerCase() !== 'utf-8') {
    let decoder: TextDecoder;
    try {
      decoder = new TextDecoder(sourceEncoding);
    } catch {
      throw new Error(`Unsupported source encoding: ${sourceEncoding}`);
    }
    text = decoder.decode(await file.arrayBuffer());
  } else {
    text = await file.text();
  }
  const data: Row[] = []; let headers: string[] = [];
  Papa.parse<Row>(text, {
    header: true, skipEmptyLines: true, delimiter: singleColumnDelimiter(text),
    step(result) {
      headers = result.meta.fields || headers;
      if (isWhitespaceOnlyRecord(result.errors, result.data)) return;
      assertCsvHeaders(headers);
      const error = csvParseError(result.errors);
      if (error && action !== 'REPAIR_CSV') throw new Error(error);
      if (result.errors.some((entry) => entry.type === 'Quotes')) throw new Error('Broken quoting makes record boundaries ambiguous. Correct the quotes in the source before repairing.');
      const extra = Array.isArray(result.data.__parsed_extra) ? result.data.__parsed_extra.length : 0;
      assertTableSize(data.length + 1, headers.length + extra);
      data.push(result.data);
    },
  });
  if (!data.length) throw new Error('The CSV contains no data rows.');
  if (action === 'REPAIR_CSV') {
    const extraCount = data.reduce((maximum, row) => Math.max(maximum, Array.isArray(row.__parsed_extra) ? row.__parsed_extra.length : 0), 0);
    const used = new Set(headers);
    const extras = Array.from({ length: extraCount }, (_, index) => uniqueColumnName(`extra_column_${index + 1}`, used));
    headers = [...headers, ...extras];
    assertTableSize(data.length, headers.length);
    data.forEach((row) => extras.forEach((header, index) => { row[header] = Array.isArray(row.__parsed_extra) ? row.__parsed_extra[index] ?? '' : ''; }));
  }
  return { data, headers };
}
