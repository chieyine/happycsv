import { describe, expect, it } from 'vitest';
import { safeSpreadsheetValue } from '@/lib/export-safety';

describe('spreadsheet export safety', () => {
  it('prefixes formula-like text so Excel cannot execute it', () => {
    expect(safeSpreadsheetValue('=HYPERLINK("https://example.com")')).toBe("'=HYPERLINK(\"https://example.com\")");
    expect(safeSpreadsheetValue('@cmd')).toBe("'@cmd");
  });

  it('preserves legitimate negative numeric text', () => {
    expect(safeSpreadsheetValue('-42.5')).toBe('-42.5');
  });

  it('leaves ordinary text unchanged', () => {
    expect(safeSpreadsheetValue('Ada Lovelace')).toBe('Ada Lovelace');
  });
});
