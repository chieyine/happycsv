import { isoDate, isoTimestamp } from './values';
export function calendarDate(name: string, value: unknown): string {
  const date = isoDate(value);
  if (date) return `${name};VALUE=DATE:${date.replaceAll('-', '')}`;
  const timestamp = isoTimestamp(value);
  if (!timestamp) throw new Error('Calendar dates must be YYYY-MM-DD or ISO timestamps with Z or an explicit UTC offset.');
  return `${name}:${timestamp.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`;
}
/** Fold content at 75 UTF-8 octets without splitting a Unicode character. */
export function foldContentLine(value: string): string {
  const encoder = new TextEncoder(); let line = ''; let bytes = 0; const lines: string[] = [];
  for (const character of value) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) { lines.push(line); line = ' '; bytes = 1; }
    line += character; bytes += size;
  }
  lines.push(line); return lines.join('\r\n');
}
