export type SqlDialect = 'ansi' | 'mysql' | 'postgres' | 'sqlite';
export const getSqlDialect = (value: unknown, fallback: SqlDialect = 'ansi'): SqlDialect => {
  const dialect = String(value ?? fallback).toLowerCase();
  return dialect === 'mysql' || dialect === 'postgres' || dialect === 'sqlite' ? dialect : fallback;
};
export const quoteSqlIdentifier = (value: unknown, dialect: SqlDialect = 'ansi'): string => {
  const identifier = String(value ?? '').trim();
  if (!identifier || identifier.length > 128 || /[\u0000-\u001F\u007F]/.test(identifier)) {
    throw new Error(`Invalid SQL identifier: ${identifier || '(empty)'}`);
  }
  const quote = dialect === 'mysql' ? '`' : '"';
  return `${quote}${identifier.replaceAll(quote, `${quote}${quote}`)}${quote}`;
};
export const escapeSqlValue = (value: unknown, dialect: SqlDialect = 'ansi'): string => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  const stringValue = String(value);
  const escaped = dialect === 'mysql'
    ? stringValue.replace(/\\/g, '\\\\').replace(/'/g, "''")
    : stringValue.replace(/'/g, "''");
  return `'${escaped}'`;
};
export const escapeCodeString = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/'/g, "\\'");
export const evaluateArithmetic = (expression: string): number => {
  const tokens = expression.match(/\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[()+\-*/]/g) || [];
  if (tokens.join('') !== expression.replace(/\s+/g, '')) throw new Error('Formula contains unsupported characters.');
  let index = 0;
  const parsePrimary = (): number => {
    const token = tokens[index++];
    if (token === '(') { const value = parseExpression(); if (tokens[index++] !== ')') throw new Error('Unbalanced formula.'); return value; }
    if (token === '-') return -parsePrimary();
    const value = Number(token); if (!Number.isFinite(value)) throw new Error('Invalid number in formula.'); return value;
  };
  const parseTerm = (): number => { let value = parsePrimary(); while (tokens[index] === '*' || tokens[index] === '/') { const op = tokens[index++]; const rhs = parsePrimary(); value = op === '*' ? value * rhs : value / rhs; } return value; };
  const parseExpression = (): number => { let value = parseTerm(); while (tokens[index] === '+' || tokens[index] === '-') { const op = tokens[index++]; const rhs = parseTerm(); value = op === '+' ? value + rhs : value - rhs; } return value; };
  const result = parseExpression(); if (index !== tokens.length) throw new Error('Invalid formula.');
  // Division by zero and overflow are per-row outcomes, not formula errors: callers decide.
  return result;
};
export const sanitizeXmlTag = (value: string, used: Set<string>): string => {
  let tag = value.normalize('NFKC').replace(/[^A-Za-z0-9_.-]/g, '_');
  if (!tag) tag = 'column';
  if (!/^[A-Za-z_]/.test(tag)) tag = `_${tag}`;
  const base = tag;
  let index = 2;
  while (used.has(tag)) tag = `${base}_${index++}`;
  used.add(tag);
  return tag;
};
export const quoteYaml = (value: unknown): string => JSON.stringify(String(value ?? ''));

export const escapeVCard = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

export const toIcsDate = (value: unknown): string => {
  const date = new Date(String(value ?? ''));
  if (Number.isNaN(date.getTime())) return String(value ?? '').replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

export const escapeIcs = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');


/**
 * Re-indent or minify JSON text without parsing values into JS numbers, which would round
 * 12345678901234567890 and rewrite 1.10 as 1.1. The text must already be valid JSON.
 */
export function reformatJson(text: string, indent: number): string {
  JSON.parse(text);
  const source = text.replace(/^﻿/, '');
  const out: string[] = [];
  const pad = (level: number) => (indent ? '\n' + ' '.repeat(indent * level) : '');
  let level = 0;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (char === '"') {
      let end = index + 1;
      while (source[end] !== '"') end += source[end] === '\\' ? 2 : 1;
      out.push(source.slice(index, end + 1));
      index = end;
    } else if (char === '{' || char === '[') {
      let next = index + 1;
      while (/\s/.test(source[next] || '')) next++;
      const close = char === '{' ? '}' : ']';
      if (source[next] === close) { out.push(char + close); index = next; continue; }
      level++;
      out.push(char + pad(level));
    } else if (char === '}' || char === ']') {
      level--;
      out.push(pad(level) + char);
    } else if (char === ',') {
      out.push(',' + pad(level));
    } else if (char === ':') {
      out.push(indent ? ': ' : ':');
    } else if (!/\s/.test(char)) {
      out.push(char);
    }
  }
  return out.join('');
}
