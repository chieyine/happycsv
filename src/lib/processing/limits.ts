import { MAX_FILE_SIZE } from '@/lib/constants';
import type { ProcessingAction, Row } from '@/lib/tools/types';
export const MAX_ROWS = 250_000;
export const MAX_COLUMNS = 1_000;
export const MAX_CELLS = 2_000_000;
export const MAX_OUTPUT_BYTES = 128 * 1024 * 1024;
export const MAX_EXPANDED_BYTES = 128 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
export const JOB_TIMEOUT_MS = 120_000;
export const MAX_FUZZY_ROWS = 2_000;
export function assertTableSize(rows: number, columns: number): void {
  if (rows > MAX_ROWS || columns > MAX_COLUMNS || rows * columns > MAX_CELLS) {
    throw new Error('This operation exceeds the local processing limit (250,000 rows, 1,000 columns, or 2 million cells). Split the file first.');
  }
}
export function assertOutput(blob: Blob): void {
  if (blob.size > MAX_OUTPUT_BYTES) throw new Error('The result exceeds the 128 MB output limit. Split the input or narrow the operation.');
}
export function assertRows(rows: Row[]): void {
  const headers = new Set<string>();
  for (const row of rows) {
    Object.keys(row).forEach((key) => headers.add(key));
    assertTableSize(rows.length, headers.size);
  }
}
const documentActions = new Set<ProcessingAction>([
  'EXCEL_TO_CSV', 'PDF_TO_CSV', 'IMAGE_TO_EXCEL', 'PARQUET_TO_CSV',
  'JSON_TO_CSV', 'NDJSON_TO_CSV', 'XML_TO_CSV', 'HTML_TO_CSV', 'YAML_TO_CSV',
  'SQL_TO_CSV', 'ICS_TO_CSV', 'VCF_TO_CSV', 'GEOJSON_TO_CSV',
  'MINIFY_JSON', 'PRETTIFY_JSON', 'VALIDATE_JSON', 'CSV_DIAGNOSTIC', 'VALIDATE_CSV',
]);
export function getActionMaxFileSize(action: ProcessingAction): number {
  if (action === 'REGEX_REPLACE') return 2 * 1024 * 1024;
  if (documentActions.has(action)) return MAX_DOCUMENT_BYTES;
  return MAX_FILE_SIZE;
}
export function assertActionInput(action: ProcessingAction, files: File[]): void {
  const actionMax = getActionMaxFileSize(action);
  for (const file of files) {
    const isDocument = /\.(xlsx|xls|pdf|parquet|json|ndjson|jsonl|xml|html?|ya?ml|ics|vcf|geojson|sql)$/i.test(file.name) || documentActions.has(action);
    if (action === 'REGEX_REPLACE' && file.size > actionMax) throw new Error('Regular-expression replacement is limited to 2 MB per file.');
    if (isDocument && file.size > MAX_DOCUMENT_BYTES) {
      throw new Error('Complex document formats are limited to 20 MB per file to limit expanded browser memory.');
    }
    if (file.size > actionMax) {
      throw new Error(`Files must be ${Math.round(actionMax / 1024 / 1024)} MB or smaller.`);
    }
  }
}
/** Inspect ZIP central-directory sizes before SheetJS inflates a workbook. ZIP64 is rejected. */
export function assertWorkbookExpansion(buffer: ArrayBuffer): void {
  const view = new DataView(buffer);
  if (buffer.byteLength < 4 || view.getUint32(0, true) !== 0x04034b50) return; // Legacy XLS is not ZIP.
  let end = -1;
  for (let pos = buffer.byteLength - 22; pos >= Math.max(0, buffer.byteLength - 65_557); pos--) {
    if (view.getUint32(pos, true) === 0x06054b50 && pos + 22 + view.getUint16(pos + 20, true) === buffer.byteLength) { end = pos; break; }
  }
  if (end < 0) throw new Error('The workbook ZIP directory is incomplete.');
  const count = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  if (count > 4096 || count === 0xffff || offset === 0xffffffff) throw new Error('This workbook archive is too large or uses unsupported ZIP64 encoding.');
  let expanded = 0;
  for (let index = 0; index < count; index++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) throw new Error('The workbook ZIP directory is invalid.');
    const bytes = view.getUint32(offset + 24, true);
    expanded += bytes;
    if (bytes === 0xffffffff || expanded > MAX_EXPANDED_BYTES) throw new Error('This workbook expands beyond the 128 MB limit. Export smaller sheets first.');
    offset += 46 + view.getUint16(offset + 28, true) + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
  }
}
