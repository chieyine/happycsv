export type Row = Record<string, unknown>;

export type ArrayHandling = 'stringify' | 'explode' | 'first';

export const ARRAY_HANDLING_MODES: readonly ArrayHandling[] = ['stringify', 'explode', 'first'];

export function coerceArrayHandling(value: unknown, fallback: ArrayHandling = 'stringify'): ArrayHandling {
  return ARRAY_HANDLING_MODES.includes(value as ArrayHandling) ? (value as ArrayHandling) : fallback;
}

export function flattenJson(value: unknown, prefix = '', result: Row = {}): Row {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    Object.entries(value).forEach(([key, nested]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (nested && typeof nested === 'object' && !Array.isArray(nested)) flattenJson(nested, path, result);
      else result[path] = Array.isArray(nested) ? JSON.stringify(nested) : nested;
    });
  } else if (prefix) {
    result[prefix] = value;
  }
  return result;
}

export function normalizeJsonRows(value: unknown): Row[] {
  const rows = Array.isArray(value) ? value : [value];
  if (!rows.every((row) => row && typeof row === 'object' && !Array.isArray(row))) {
    throw new Error('JSON must be an object or an array of objects.');
  }
  return rows.map((row) => flattenJson(row));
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
  return expanded;
}
