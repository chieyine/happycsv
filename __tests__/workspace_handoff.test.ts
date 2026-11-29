import { describe, expect, it } from 'vitest';
import {
  consumeWorkspaceHandoff,
  fileMatchesToolAccepts,
  setWorkspaceHandoff,
} from '@/lib/workspace-handoff';

describe('workspace handoff and acceptance matching', () => {
  it('stores and consumes a handoff file only for the matching target tool', () => {
    const file = new File(['id,name\n1,Ada'], 'cleaned.csv', { type: 'text/csv' });
    setWorkspaceHandoff({
      file,
      fromToolSlug: 'trim-whitespace',
      fromToolTitle: 'Trim Whitespace',
      targetSlug: 'csv-to-excel',
    });

    // Non-matching tool leaves the handoff queued for the intended target.
    expect(consumeWorkspaceHandoff('merge-csv')).toBeNull();

    const consumed = consumeWorkspaceHandoff('csv-to-excel');
    expect(consumed).not.toBeNull();
    expect(consumed?.file.name).toBe('cleaned.csv');
    expect(consumed?.fromToolSlug).toBe('trim-whitespace');

    // Second consume returns null after single use.
    expect(consumeWorkspaceHandoff('csv-to-excel')).toBeNull();
  });

  it('matches generated filenames case-insensitively against accepted tool extensions', () => {
    expect(fileMatchesToolAccepts('EXPORT.CSV', { 'text/csv': ['.csv'] })).toBe(true);
    expect(
      fileMatchesToolAccepts('orders.xlsx', {
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx', '.xls'],
      })
    ).toBe(true);
    expect(fileMatchesToolAccepts('archive.zip', { 'text/csv': ['.csv'] })).toBe(false);
    expect(fileMatchesToolAccepts('noextension', { 'text/csv': ['.csv'] })).toBe(false);
  });
});
