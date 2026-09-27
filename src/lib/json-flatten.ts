import { assertRows, assertTableSize, MAX_COLUMNS } from './processing/limits';
export type Row = Record<string, unknown>;

export type ArrayHandling = 'stringify' | 'explode' | 'first';

export const ARRAY_HANDLING_MODES: readonly ArrayHandling[] = ['stringify', 'explode', 'first'];

export function coerceArrayHandling(value: unknown, fallback: ArrayHandling = 'stringify'): ArrayHandling {
  return ARRAY_HANDLING_MODES.includes(value as ArrayHandling) ? (value as ArrayHandling) : fallback;
}

export function flattenJson(value: unknown, prefix = '', result: Row = {}, depth = 0): Row {
  if (depth > 40) throw new Error('JSON nesting exceeds 40 levels.');
  if (Object.keys(result).length > MAX_COLUMNS) throw new Error('JSON expands to more than 1,000 columns.');
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    Object.entries(value).forEach(([key, nested]) => {
      if (Object.keys(result).length >= MAX_COLUMNS) throw new Error('JSON expands to more than 1,000 columns.');
      const path = prefix ? `${prefix}.${key}` : key;
      if (nested && typeof nested === 'object' && !Array.isArray(nested) && Object.keys(nested).length) flattenJson(nested, path, result, depth + 1);
      else {
        if (Object.prototype.hasOwnProperty.call(result, path)) throw new Error(`Flattened JSON paths collide at "${path}".`);
        Object.defineProperty(result, path, { value: nested !== null && typeof nested === 'object' ? JSON.stringify(nested) : nested, enumerable: true, writable: true, configurable: true });
      }
    });
  } else if (prefix) {
    Object.defineProperty(result, prefix, { value, enumerable: true, writable: true, configurable: true });
  }
  return result;
}

export function normalizeJsonRows(value: unknown): Row[] {
  const rows = Array.isArray(value) ? value : [value];
  if (!rows.every((row) => row && typeof row === 'object' && !Array.isArray(row))) {
    throw new Error('JSON must be an object or an array of objects.');
  }
  assertTableSize(rows.length, 1);
  const normalized = rows.map((row) => flattenJson(row));
  assertRows(normalized);
  return normalized;
}

const isSerializedArray = (cell: unknown): cell is string =>
  typeof cell === 'string' && /^\[[\s\S]*\]$/.test(cell) && (() => {
    try { return Array.isArray(JSON.parse(cell)); } catch { return false; }
  })();

const parseSerializedArray = (cell: string): unknown[] => {
  try {
    const parsed = JSON.parse(cell);
    return Array.isArray(parsed) ? parsed : [cell];
  } catch {
    return [cell];
  }
};

/**
 * Apply array handling to flattened rows.
 * - 'stringify': keep arrays as JSON text in a single cell (default).
 * - 'explode': duplicate each row once per element of its first array column,
 *   adding a `<column>_index` counter; deeper arrays stay stringified so rows
 *   remain rectangular.
 * - 'first': collapse every array column to its first element.
 */
export function applyArrayHandling(rows: Row[], mode: ArrayHandling): Row[] {
  if (mode === 'stringify') return rows;
  if (mode === 'first') {
    return rows.map((row) => {
      const next: Row = { ...row };
      for (const key of Object.keys(next)) {
        if (isSerializedArray(next[key])) {
          const elements = parseSerializedArray(next[key]);
          const first = elements[0];
          next[key] = first !== null && typeof first === 'object' ? JSON.stringify(first) : String(first ?? '');
        }
      }
      return next;
    });
  }
  const expanded: Row[] = [];
  for (const row of rows) {
    const arrayPath = Object.keys(row).find((key) => isSerializedArray(row[key]));
    if (!arrayPath) {
      expanded.push(row);
      continue;
    }
    const elements = parseSerializedArray(String(row[arrayPath]));
    assertTableSize(expanded.length + Math.max(1, elements.length), Object.keys(row).length + 1);
    if (Object.prototype.hasOwnProperty.call(row, `${arrayPath}_index`)) {
      throw new Error(`The array index would overwrite the existing "${arrayPath}_index" column.`);
    }
    if (elements.length === 0) {
      expanded.push({ ...row, [arrayPath]: '', [`${arrayPath}_index`]: '' });
      continue;
    }
    elements.forEach((element, index) => {
      expanded.push({
        ...row,
        [arrayPath]: element !== null && typeof element === 'object' ? JSON.stringify(element) : String(element ?? ''),
        [`${arrayPath}_index`]: index + 1,
      });
    });
  }
  assertRows(expanded);
  return expanded;
}
