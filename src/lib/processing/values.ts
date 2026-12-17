const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
/** Invalid, blank, non-decimal, and identifier-like values never become numbers. */
export function strictNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value !== 'string') return NaN;
  const text = value.trim();
  if (!DECIMAL.test(text) || /^[+-]?0\d/.test(text)) return NaN;
  const number = Number(text);
  if (!Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number))) return NaN;
  return number;
}
export function isoDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const date = new Date(`${text}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text ? text : null;
}
export function isoTimestamp(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(text) || !isoDate(text.slice(0, 10))) return null;
  const date = new Date(text);
  return Number.isFinite(date.getTime()) ? date : null;
}
export function standardizeDateValue(value: unknown): unknown {
  // Keep the calendar date as written; converting to UTC would shift late-evening times to the next day.
  return isoDate(value) || (isoTimestamp(value) ? String(value).trim().slice(0, 10) : null) || value;
}
export function inferColumnType(values: unknown[]): 'string' | 'number' | 'boolean' {
  const nonEmpty = values.filter((value) => value !== null && value !== undefined && String(value).trim() !== '');
  if (!nonEmpty.length) return 'string';
  if (nonEmpty.every((value) => Number.isFinite(strictNumber(value)))) return 'number';
  if (nonEmpty.every((value) => typeof value === 'boolean' || value === 'true' || value === 'false')) return 'boolean';
  return 'string';
}
