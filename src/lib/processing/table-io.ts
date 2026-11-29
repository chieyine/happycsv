import { assertCsvHeaders, csvParseError } from '@/lib/csv';
import type { ProcessingAction, Row, TableData } from '@/lib/tools/types';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { uniqueColumnName } from './columns';
import { assertTableSize, assertWorkbookExpansion, MAX_CELLS, MAX_ROWS } from './limits';

export const readAsText = (file: File) => file.text();
export const readAsBuffer = (file: File) => file.arrayBuffer();
export function readWorkbook(buffer: ArrayBuffer): XLSX.WorkBook {
  assertWorkbookExpansion(buffer);
  const workbook = XLSX.read(buffer, { type: 'array', sheetRows: MAX_ROWS + 2 });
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
export function sheetRows(sheet: XLSX.WorkSheet): Row[] {
  return XLSX.utils.sheet_to_json<Row>(sheet, { defval: '', raw: false });
}
export async function parseFile(file: File, action: ProcessingAction, sourceEncoding?: string): Promise<TableData> {
  if (/\.(xlsx|xls)$/i.test(file.name)) {
    const workbook = readWorkbook(await file.arrayBuffer());
    const data = sheetRows(workbook.Sheets[workbook.SheetNames[0]]);
    if (!data.length) throw new Error('The first worksheet contains no data rows.');
    const headers = Array.from(new Set(data.flatMap((row) => Object.keys(row))));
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
    header: true, skipEmptyLines: true,
    step(result) {
      headers = result.meta.fields || headers;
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
