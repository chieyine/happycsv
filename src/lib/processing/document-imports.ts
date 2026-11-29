import { flattenJson, normalizeJsonRows } from '@/lib/json-flatten';
import type { Row } from '@/lib/tools/types';
import { uniqueColumnName } from './columns';
import { assertRows, assertTableSize } from './limits';

export async function parseYamlRows(text: string): Promise<Row[]> {
  const { parseDocument } = await import('yaml');
  // String scalars preserve identifiers, dates and precision; no executable/custom tags or aliases.
  const document = parseDocument(text, { schema: 'failsafe', uniqueKeys: true, strict: true });
  const problem = document.errors[0] || document.warnings[0];
  if (problem) throw new Error(`YAML: ${problem.message}`);
  const rows = normalizeJsonRows(document.toJS({ maxAliasCount: 0 }));
  assertRows(rows);
  return rows;
}

export async function parseXmlRows(text: string): Promise<Row[]> {
  if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(text)) throw new Error('XML document types and custom entities are not supported. Export plain data XML.');
  const { XMLParser, XMLValidator } = await import('fast-xml-parser');
  const valid = XMLValidator.validate(text);
  if (valid !== true) throw new Error(`XML line ${valid.err.line}: ${valid.err.msg}`);
  const parsed: Record<string, unknown> = new XMLParser({
    ignoreAttributes: false, attributeNamePrefix: '@', parseTagValue: false,
    parseAttributeValue: false, trimValues: false, ignoreDeclaration: true, ignorePiTags: true,
  }).parse(text);
  const roots = Object.keys(parsed);
  if (roots.length !== 1) throw new Error('XML needs one root element.');
  const root = parsed[roots[0]];
  const checkContent = (value: unknown, depth = 0): void => {
    if (depth > 40) throw new Error('XML nesting exceeds 40 levels.');
    if (Array.isArray(value)) { value.forEach((entry) => checkContent(entry, depth + 1)); return; }
    if (!value || typeof value !== 'object') return;
    const obj = value as Record<string, unknown>;
    const children = Object.keys(obj).filter((key) => !key.startsWith('@') && key !== '#text');
    if (children.length && String(obj['#text'] ?? '').trim()) throw new Error('Mixed XML text and child elements are not supported. Export records with separate fields.');
    if (children.length && Object.prototype.hasOwnProperty.call(obj, '#text')) delete obj['#text'];
    children.forEach((key) => checkContent(obj[key], depth + 1));
  };
  checkContent(root);
  if (!root || typeof root !== 'object' || Array.isArray(root)) throw new Error('XML must contain records with named fields.');
  const object = root as Record<string, unknown>;
  const children = Object.keys(object).filter((key) => !key.startsWith('@') && key !== '#text');
  let records: unknown[] = [object];
  let metadata: Row = {};
  if (children.length === 1 && object[children[0]] && typeof object[children[0]] === 'object') {
    const child = object[children[0]];
    records = Array.isArray(child) ? child : [child];
    metadata = Object.fromEntries(Object.entries(object).filter(([key]) => key.startsWith('@')).map(([key, value]) => [`root.${key}`, value]));
  }
  const rows = records.map((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('Every XML record must contain named fields.');
    const row = flattenJson(record);
    for (const key of Object.keys(metadata)) if (Object.hasOwn(row, key)) throw new Error(`XML fields collide with root metadata at ${key}.`);
    return { ...metadata, ...row };
  });
  assertRows(rows);
  if (!rows.length) throw new Error('No XML records found.');
  return rows;
}

export async function parseHtmlRows(text: string): Promise<Row[]> {
  const { Parser } = await import('htmlparser2');
  const rows: string[][] = [];
  let tables = 0; let inTable = false; let inCell = false; let ignored = 0;
  let row: string[] | null = null; let cell = '';
  const parser = new Parser({
    onopentag(name, attrs) {
      if (name === 'table') {
        if (++tables > 1) throw new Error('Use an HTML file containing exactly one table. Nested or multiple tables need to be separated first.');
        inTable = true;
      }
      if (!inTable) return;
      if (name === 'script' || name === 'style') ignored++;
      if (name === 'tr') {
        if (inCell) { row?.push(cell.trim()); inCell = false; }
        if (row) { assertTableSize(rows.length + 1, row.length); rows.push(row); }
        row = [];
      }
      if (name === 'th' || name === 'td') {
        if (!row) throw new Error('Each HTML cell must belong to a table row.');
        if (inCell) { row.push(cell.trim()); inCell = false; }
        if ([attrs.rowspan, attrs.colspan].some((span) => span !== undefined && span.trim() !== '1')) throw new Error('Merged HTML cells are not supported. Expand rowspans and colspans before converting.');
        inCell = true; cell = '';
      }
      if (name === 'br' && inCell) cell += '\n';
    },
    ontext(value) { if (inCell && !ignored) cell += value; },
    onclosetag(name) {
      if ((name === 'script' || name === 'style') && ignored) ignored--;
      if ((name === 'td' || name === 'th') && inCell) { row?.push(cell.trim()); inCell = false; }
      if (name === 'tr' && row) { assertTableSize(rows.length + 1, row.length); rows.push(row); row = null; }
      if (name === 'table') inTable = false;
    },
  }, { decodeEntities: true });
  parser.end(text);
  if (!tables || rows.length < 2) throw new Error('HTML needs one table with a header row and at least one data row.');
  const used = new Set<string>();
  const headers = rows[0].map((name, index) => uniqueColumnName(name || `column_${index + 1}`, used));
  return rows.slice(1).map((values, index) => {
    if (values.length !== headers.length) throw new Error(`HTML row ${index + 2} has a different number of cells from the header.`);
    return Object.fromEntries(headers.map((name, column) => [name, values[column]]));
  });
}
