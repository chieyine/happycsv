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

/** Stream rows once, rejecting malformed records before publishing a result. */
export function streamCsv(file: File, onHeader: (headers: string[]) => void, onRow: (row: Record<string, unknown>, headers: string[]) => void, onProgress?: (progress: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    let headers: string[] = [];
    let failed = false;
    let count = 0;
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      step: (result, parser) => {
        try {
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
            onProgress?.(Math.min(95, Math.round(result.meta.cursor / Math.max(file.size, 1) * 100)));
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
