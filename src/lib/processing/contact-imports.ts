import type { Row } from '@/lib/tools/types';
import { uniqueColumnName } from './columns';
import { assertRows, MAX_ROWS } from './limits';

type Property = { name: string; group: string; parameters: string; value: string };
const decode = (value: string) => value.replace(/\\([nN,;\\])/g, (_, escaped: string) => /n/i.test(escaped) ? '\n' : escaped);
function property(line: string): Property {
  let quoted = false; let colon = -1;
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"' && line[index - 1] !== '\\') quoted = !quoted;
    if (line[index] === ':' && !quoted) { colon = index; break; }
  }
  if (colon < 1) throw new Error('A contact/calendar property is incomplete or uses unsupported line encoding.');
  const label = line.slice(0, colon); const semicolon = label.indexOf(';');
  const qualified = semicolon < 0 ? label : label.slice(0, semicolon);
  const dot = qualified.lastIndexOf('.');
  return { name: qualified.slice(dot + 1).toUpperCase(), group: dot < 0 ? '' : qualified.slice(0, dot), parameters: semicolon < 0 ? '' : label.slice(semicolon + 1), value: line.slice(colon + 1) };
}
function records(text: string, kind: string): string[][] {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const result: string[][] = []; let active: string[] | null = null; const stack: string[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    if (line.toUpperCase() === `BEGIN:${kind}`) {
      if (active) throw new Error(`Nested ${kind} records are unsupported.`);
      active = []; stack.length = 0;
    }
    if (!active) continue;
    active.push(line);
    if (/^BEGIN:/i.test(line)) stack.push(line.slice(6).toUpperCase());
    if (/^END:/i.test(line)) {
      const end = line.slice(4).toUpperCase();
      if (stack.pop() !== end) throw new Error(`Mismatched ${kind} record boundaries.`);
      if (!stack.length) { result.push(active); active = null; if (result.length > MAX_ROWS) throw new Error('Too many contact/calendar records. Split the file first.'); }
    }
  }
  if (active) throw new Error(`The last ${kind} record is incomplete.`);
  if (!result.length) throw new Error(`No ${kind} records found.`);
  return result;
}
function topLevelProperties(lines: string[]): Property[] {
  const properties: Property[] = []; let depth = 0;
  for (const line of lines) {
    if (/^BEGIN:/i.test(line)) { depth++; continue; }
    if (/^END:/i.test(line)) { depth--; continue; }
    if (depth === 1) properties.push(property(line));
  }
  return properties;
}
export function parseVCard(text: string): Row[] {
  const rows = records(text, 'VCARD').map((lines) => {
    const properties = topLevelProperties(lines);
    const row: Row = { source_vcard: lines.join('\r\n'), properties_json: JSON.stringify(properties) };
    const used = new Set(Object.keys(row));
    const names: Record<string, string> = { FN: 'name', N: 'name_parts', TEL: 'phone', EMAIL: 'email', ORG: 'organization', TITLE: 'title', ADR: 'address', NOTE: 'note', VERSION: 'version' };
    for (const entry of properties) {
      if (/\bENCODING\s*=\s*"?(?:QUOTED-PRINTABLE|BASE64|B)\b/i.test(entry.parameters)) throw new Error('Encoded vCard properties are unsupported. Export contacts as UTF-8 vCard 3.0/4.0.');
      const name = uniqueColumnName(names[entry.name] || entry.name.toLowerCase(), used);
      row[name] = decode(entry.value);
      if (entry.group) row[uniqueColumnName(`${name}_group`, used)] = entry.group;
      if (entry.parameters) row[uniqueColumnName(`${name}_parameters`, used)] = entry.parameters;
    }
    return row;
  });
  assertRows(rows); return rows;
}
export function parseIcs(text: string): Row[] {
  const timezoneBlocks = text.match(/BEGIN:VTIMEZONE[\s\S]*?END:VTIMEZONE/gi) || [];
  const rows = records(text, 'VEVENT').map((lines) => {
    const properties = topLevelProperties(lines);
    const row: Row = { source_event: lines.join('\r\n'), properties_json: JSON.stringify(properties), timezone_definitions: timezoneBlocks.join('\r\n') };
    const used = new Set(Object.keys(row));
    const names: Record<string, string> = { SUMMARY: 'summary', DESCRIPTION: 'description', LOCATION: 'location', DTSTART: 'start', DTEND: 'end', UID: 'uid', RRULE: 'recurrence_rule', 'RECURRENCE-ID': 'recurrence_id' };
    for (const entry of properties) {
      const name = uniqueColumnName(names[entry.name] || entry.name.toLowerCase(), used);
      row[name] = decode(entry.value);
      if (entry.parameters) row[uniqueColumnName(`${name}_parameters`, used)] = entry.parameters;
      const tzid = entry.parameters.match(/(?:^|;)TZID=("[^"]*"|[^;]*)/i)?.[1];
      if (tzid) row[uniqueColumnName(`${name}_timezone`, used)] = tzid.replace(/^"|"$/g, '');
    }
    return row;
  });
  assertRows(rows); return rows;
}
