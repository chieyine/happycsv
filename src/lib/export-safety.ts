import Papa from 'papaparse';
import { uniqueColumnName } from './processing/columns';
import { assertTableSize, MAX_OUTPUT_BYTES } from './processing/limits';

const NUMERIC_TEXT = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const SPREADSHEET_FORMULA_PREFIX = /^[\t\r\n ]*[=+@-]/;

/**
 * Return true when text starts with a spreadsheet formula prefix and is not a plain number.
 */
export function isFormulaLikeValue(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || NUMERIC_TEXT.test(trimmed)) return false;
  return SPREADSHEET_FORMULA_PREFIX.test(value);
}

/**
 * Prevent a text cell from being interpreted as a spreadsheet formula.
 * Numeric text, including negative numbers, is preserved as data.
 */
export function safeSpreadsheetValue(value: unknown): unknown {
  return isFormulaLikeValue(value) ? `'${value as string}` : value;
}

export function sanitizeTabularData(data: unknown): unknown {
  if (!Array.isArray(data)) return data;

  return data.map((row) => {
    if (Array.isArray(row)) return row.map(safeSpreadsheetValue);
    if (row && typeof row === "object") {
      return Object.fromEntries(
        Object.entries(row).map(([key, value]) => [key, safeSpreadsheetValue(value)])
      );
    }
    return safeSpreadsheetValue(row);
  });
}

/** Use the same escaping for every CSV download, including editor exports. */
export function safeUnparse(data: unknown, config?: Papa.UnparseConfig): string {
  let estimatedSize = 0;
  if (Array.isArray(data)) {
    for (const row of data) {
      const values = row && typeof row === 'object' ? Object.values(row) : [row];
      assertTableSize(data.length, values.length);
      for (const value of values) {
        estimatedSize += String(value ?? '').length + 3;
        if (estimatedSize > MAX_OUTPUT_BYTES / 2) throw new Error('The result is too large to serialize safely. Split the file first.');
      }
    }
  }
  if (Array.isArray(data) && (data.length === 0 || data.every((row) => row && typeof row === 'object' && !Array.isArray(row)))) {
    const rows = data as Record<string, unknown>[];
    const columns = config?.columns?.map(String) || Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
    assertTableSize(rows.length, columns.length);
    const headers = spreadsheetHeaders(columns);
    // Arrays preserve column order, including numeric-looking header names.
    return Papa.unparse({ fields: headers, data: rows.map((row) => columns.map((column) => safeSpreadsheetValue(row[column]))) }, { ...config, columns: headers });
  }
  return Papa.unparse(sanitizeTabularData(data) as unknown[][], config);
}

/** Serialize streaming headers through the same escaping and collision policy as object rows. */
export const csvHeader = (headers: string[]) => safeUnparse([], { columns: headers }).replace(/\r?\n$/, '');

export function spreadsheetHeaders(columns: unknown[]): string[] {
  const used = new Set<string>();
  return columns.map((column, index) => uniqueColumnName(String(safeSpreadsheetValue(String(column ?? ''))) || `column_${index + 1}`, used));
}
/** For formats whose first array row supplies the header. */
export function safeUnparseGrid(rows: unknown[][], config?: Papa.UnparseConfig): string {
  if (!rows.length) return '';
  return safeUnparse([spreadsheetHeaders(rows[0]), ...rows.slice(1)], config);
}
