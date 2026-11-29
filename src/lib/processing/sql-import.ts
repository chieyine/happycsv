import type { Row } from '@/lib/tools/types';
import { assertTableSize } from './limits';

type Token = { kind: 'word' | 'identifier' | 'value' | 'punctuation'; text: string };
/** Deliberately bounded SQL: one table, explicit columns, literal single/multiple VALUES tuples. */
export function parseSqlRows(source: string, dialect = 'ansi'): Row[] {
  const tokens: Token[] = [];
  const triviaRe = /(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)/y;
  const wordOrNumberRe = /(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z0-9_$]*)/y;
  let position = 0;
  while (position < source.length) {
    triviaRe.lastIndex = position;
    const trivia = triviaRe.exec(source);
    if (trivia) { position += trivia[0].length; continue; }
    const character = source[position++];
    if ("'\"`[".includes(character)) {
      const close = character === '[' ? ']' : character;
      let text = ''; let closed = false;
      while (position < source.length) {
        const next = source[position++];
        if (next === close) {
          if (source[position] === close) { text += close; position++; continue; }
          closed = true; break;
        }
        if (next === '\\' && character === "'" && dialect === 'mysql') {
          const escaped = source[position++];
          if (escaped === undefined) throw new Error('Unfinished SQL escape.');
          const escapes: Record<string, string> = { n: '\n', r: '\r', t: '\t', '0': '\0', b: '\b', Z: '\x1a' };
          text += escapes[escaped] ?? escaped;
        } else text += next;
      }
      if (!closed) throw new Error('Unclosed SQL string or identifier.');
      tokens.push({ kind: character === "'" ? 'value' : 'identifier', text });
    } else if (('(),;'.includes(character) || (character === '.' && !/[0-9]/.test(source[position] || '')))) tokens.push({ kind: 'punctuation', text: character });
    else {
      position--;
      wordOrNumberRe.lastIndex = position;
      const match = wordOrNumberRe.exec(source);
      if (!match) throw new Error(`Unsupported SQL near character ${position + 1}. Use INSERT statements with literal values.`);
      position += match[0].length;
      tokens.push({ kind: /^[+\-.\d]/.test(match[0]) ? 'value' : 'word', text: match[0] });
    }
    if (tokens.length > 2_000_000) throw new Error('The SQL document exceeds the token limit. Split it first.');
  }
  let index = 0;
  const peek = (text: string) => tokens[index]?.kind === (/^[A-Z]/.test(text) ? 'word' : 'punctuation') && tokens[index]?.text.toUpperCase() === text;
  const take = (text: string) => { if (!peek(text)) throw new Error(`Expected ${text} in SQL. Only explicit INSERT INTO … (columns) VALUES (…) statements are supported.`); index++; };
  const identifier = () => {
    const token = tokens[index++];
    if (!token || !['identifier', 'word'].includes(token.kind)) throw new Error('Expected a SQL column or table identifier.');
    return token.text;
  };
  const rows: Row[] = []; const allColumns = new Set<string>(); let table: string | undefined;
  while (index < tokens.length) {
    take('INSERT'); take('INTO');
    const parts = [identifier()];
    while (peek('.')) { take('.'); parts.push(identifier()); }
    const name = JSON.stringify(parts);
    if (table && table !== name) throw new Error('Convert one SQL table at a time.');
    table = name;
    take('(');
    const columns = [identifier()];
    while (peek(',')) { take(','); columns.push(identifier()); }
    take(')'); take('VALUES');
    if (new Set(columns).size !== columns.length) throw new Error('SQL column names must be unique.');
    columns.forEach((column) => allColumns.add(column));
    do {
      take('(');
      const values: unknown[] = [];
      while (!peek(')')) {
        if (values.length) take(',');
        const token = tokens[index++];
        if (!token || (token.kind !== 'value' && !(token.kind === 'word' && /^(NULL|TRUE|FALSE)$/i.test(token.text)))) throw new Error('SQL functions and expressions are unsupported; use literal values.');
        values.push(token.kind === 'word' && /^NULL$/i.test(token.text) ? '' : token.text);
        if (values.length > columns.length) throw new Error('SQL row has more values than columns.');
      }
      take(')');
      if (values.length !== columns.length) throw new Error('SQL row has fewer values than columns.');
      assertTableSize(rows.length + 1, allColumns.size);
      rows.push(Object.fromEntries(columns.map((column, offset) => [column, values[offset]])));
      if (!peek(',')) break;
      take(',');
      if (index >= tokens.length) throw new Error('SQL ends after a row separator.');
    } while (index < tokens.length);
    if (peek(';')) take(';');
    else if (index < tokens.length) throw new Error('Separate SQL statements with semicolons.');
  }
  if (!rows.length) throw new Error('No INSERT rows found.');
  return rows;
}
