const NUMERIC_TEXT = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const SPREADSHEET_FORMULA_PREFIX = /^[\t\r\n ]*[=+@-]/;

/**
 * Prevent a text cell from being interpreted as a spreadsheet formula.
 * Numeric text, including negative numbers, is preserved as data.
 */
export function safeSpreadsheetValue(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!trimmed || NUMERIC_TEXT.test(trimmed)) return value;
  return SPREADSHEET_FORMULA_PREFIX.test(value) ? `'${value}` : value;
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
