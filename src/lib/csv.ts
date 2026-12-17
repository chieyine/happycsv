import Papa from 'papaparse';
import { assertTableSize } from './processing/limits';

export function csvParseError(errors: Papa.ParseError[]): string | null {
  // PapaParse cannot infer a delimiter in a valid one-column file.
  const error = errors.find((item) => item.code !== 'UndetectableDelimiter');
  return error ? `CSV row ${typeof error.row === 'number' ? error.row + 2 : '?'}: ${error.message}` : null;
}

export function assertCsvHeaders(headers: string[]): void {
  const reserved = headers.find(header => header === '__proto__' || header === '__parsed_extra');
  if (reserved) throw new Error(`Rename the reserved CSV column "${reserved}" before processing.`);
}

/**
 * A line holding only whitespace parses as a one-field record and trips "Too few fields".
 * It carries no data, so treat it like the blank lines Papa already skips.
 */
export function isWhitespaceOnlyRecord(errors: Papa.ParseError[], data: unknown): boolean {
  if (!errors.length || !errors.every((error) => error.code === 'TooFewFields' || error.code === 'UndetectableDelimiter')) return false;
  const values = Array.isArray(data) ? data : Object.values((data || {}) as Record<string, unknown>);
  return values.every((value) => value === undefined || value === null || String(value).trim() === '');
}

const SINGLE_COLUMN_DELIMITERS = ['\u001f', '\u001e', '\u001d', '\u001c'];
/**
 * Papa guesses "," for a one-column file whose values contain commas, then rejects every row.
 * When the header line has no candidate delimiter, parse with a separator absent from the text.
 */
export function singleColumnDelimiter(text: string): string | undefined {
  const firstLine = text.slice(0, Math.min(text.length, 64 * 1024)).split(/\r?\n/, 1)[0].replace(/^\uFEFF/, '');
  if (!firstLine.trim() || /[,;\t|]/.test(firstLine)) return undefined;
  return SINGLE_COLUMN_DELIMITERS.find((candidate) => !text.includes(candidate));
}

/** Stream rows once, rejecting malformed records before publishing a result. */
export async function streamCsv(file: File, onHeader: (headers: string[]) => void, onRow: (row: Record<string, unknown>, headers: string[]) => void, onProgress?: (progress: number) => void): Promise<void> {
  // Decode the whole file first: Papa's File streamer decodes 10 MiB byte slices separately,
  // which corrupts any multi-byte UTF-8 character that straddles a slice boundary.
  const text = await file.text();
  return new Promise((resolve, reject) => {
    let headers: string[] = [];
    let failed = false;
    let count = 0;
    Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
      delimiter: singleColumnDelimiter(text),
      step: (result, parser) => {
        try {
          if (isWhitespaceOnlyRecord(result.errors, result.data)) return;
          const error = csvParseError(result.errors);
          if (error) throw new Error(error);
          if (!headers.length) {
            headers = result.meta.fields || [];
            assertCsvHeaders(headers);
            onHeader(headers);
          }
          assertTableSize(count + 1, headers.length);
          onRow(result.data, headers);
          if (++count % 1000 === 0) {
            onProgress?.(Math.min(95, Math.round(result.meta.cursor / Math.max(text.length, 1) * 100)));
          }
        } catch (error) {
          failed = true;
          reject(error);
          parser.abort();
        }
      },
      complete: () => {
        if (failed) return;
        if (!count) reject(new Error('The CSV contains no data rows.'));
        else resolve();
      },
      error: reject,
    });
  });
}
