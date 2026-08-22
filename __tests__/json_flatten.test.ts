import { describe, it, expect } from 'vitest';
import { applyArrayHandling, coerceArrayHandling, flattenJson, normalizeJsonRows, ARRAY_HANDLING_MODES } from '@/lib/json-flatten';

describe('flattenJson', () => {
  it('flattens nested objects with dot paths', () => {
    expect(flattenJson({ a: { b: { c: 1 } }, d: 2 })).toEqual({ 'a.b.c': 1, d: 2 });
  });

  it('stringifies arrays during flattening', () => {
    expect(flattenJson({ tags: ['x', 'y'] })).toEqual({ tags: '["x","y"]' });
  });
});

describe('normalizeJsonRows', () => {
  it('wraps a single object into one row', () => {
    expect(normalizeJsonRows({ a: 1 })).toEqual([{ a: 1 }]);
  });

  it('rejects arrays of primitives', () => {
    expect(() => normalizeJsonRows([1, 2])).toThrow('JSON must be an object or an array of objects.');
  });
});

describe('coerceArrayHandling', () => {
  it('accepts valid modes and falls back for anything else', () => {
    expect(coerceArrayHandling('explode')).toBe('explode');
    expect(coerceArrayHandling('nonsense')).toBe('stringify');
    expect(coerceArrayHandling(undefined)).toBe('stringify');
    expect(ARRAY_HANDLING_MODES).toEqual(['stringify', 'explode', 'first']);
  });
});

describe('applyArrayHandling', () => {
  const rows = [{ id: 1, tags: '["a","b"]' }];

  it('stringify mode returns rows untouched', () => {
    expect(applyArrayHandling(rows, 'stringify')).toEqual(rows);
  });

  it('explode duplicates rows per element and adds an index column', () => {
    expect(applyArrayHandling(rows, 'explode')).toEqual([
      { id: 1, tags: 'a', tags_index: 1 },
      { id: 1, tags: 'b', tags_index: 2 },
    ]);
  });

  it('explode keeps deeper arrays stringified so rows stay rectangular', () => {
    const input = [{ id: 1, items: '[{"nested":[1,2]}]' }];
    expect(applyArrayHandling(input, 'explode')).toEqual([
      { id: 1, items: '{"nested":[1,2]}', items_index: 1 },
    ]);
  });

  it('explode emits an empty row when the array is empty', () => {
    expect(applyArrayHandling([{ id: 1, tags: '[]' }], 'explode')).toEqual([
      { id: 1, tags: '', tags_index: '' },
    ]);
  });

  it('first collapses array columns to their first element', () => {
    expect(applyArrayHandling([{ id: 1, tags: '["a","b"]', nums: '[3,4]' }], 'first')).toEqual([
      { id: 1, tags: 'a', nums: '3' },
    ]);
  });

  it('leaves rows without arrays alone in explode mode', () => {
    const plain = [{ id: 1, name: 'Ada' }];
    expect(applyArrayHandling(plain, 'explode')).toEqual(plain);
  });
});
