import { describe, expect, it } from 'vitest';
import { createContext } from '@/lib/processing/context';
import { processCleaning } from '@/lib/processing/cleaning';
import { processTables } from '@/lib/processing/tables';
import type { ProcessingAction, ToolOptions, WorkerEvent } from '@/lib/tools/types';

function makeCsvFile(name: string, content: string): File {
  return new File([content], name, { type: 'text/csv' });
}

async function runAction(
  handler: typeof processTables,
  action: ProcessingAction,
  files: File[],
  options: ToolOptions = {},
  batchMode = false
): Promise<{ events: WorkerEvent[]; done: Extract<WorkerEvent, { status: 'DONE' }>; text: string }> {
  const events: WorkerEvent[] = [];
  const context = createContext(
    { action, files, options, batchMode },
    (event) => events.push(event)
  );
  const handled = await handler(context);
  expect(handled).toBe(true);
  const done = events.find((e): e is Extract<WorkerEvent, { status: 'DONE' }> => e.status === 'DONE');
  if (!done) throw new Error(`Expected DONE event for ${action}`);
  const text = await done.blob.text();
  return { events, done, text };
}

describe('processTables', () => {
  it('merges CSV files with union of headers in order', async () => {
    const f1 = makeCsvFile('a.csv', 'id,name\n1,Ada');
    const f2 = makeCsvFile('b.csv', 'id,role\n2,Engineer');
    const { text, done } = await runAction(processTables, 'MERGE', [f1, f2]);
    expect(done.fileName).toBe('happy_merged.csv');
    expect(text.trim().split(/\r?\n/)).toEqual(['id,name,role', '1,Ada,', '2,,Engineer']);

    const bomMerge = await runAction(processTables, 'MERGE', [f1, f2], { includeBom: true });
    const bomBytes = Array.from(new Uint8Array(await bomMerge.done.blob.arrayBuffer()).slice(0, 3));
    expect(bomBytes).toEqual([0xef, 0xbb, 0xbf]);
  });

  it('performs left, inner, right, full, and anti joins without leaking right key into leftColumn', async () => {
    const left = makeCsvFile('left.csv', 'user_id,name\n1,Ada\n2,Bob');
    const right = makeCsvFile('right.csv', 'account_id,plan\n2,Pro\n3,Team');

    const leftRes = await runAction(processTables, 'JOIN', [left, right], {
      leftColumn: 'user_id',
      rightColumn: 'account_id',
      joinType: 'left',
    });
    expect(leftRes.text.trim().split(/\r?\n/)).toEqual([
      'user_id,name,account_id,plan',
      '1,Ada,,',
      '2,Bob,2,Pro',
    ]);

    const innerRes = await runAction(processTables, 'JOIN', [left, right], {
      leftColumn: 'user_id',
      rightColumn: 'account_id',
      joinType: 'inner',
    });
    expect(innerRes.text.trim().split(/\r?\n/)).toEqual([
      'user_id,name,account_id,plan',
      '2,Bob,2,Pro',
    ]);

    const rightRes = await runAction(processTables, 'JOIN', [left, right], {
      leftColumn: 'user_id',
      rightColumn: 'account_id',
      joinType: 'right',
    });
    expect(rightRes.text.trim().split(/\r?\n/)).toEqual([
      'user_id,name,account_id,plan',
      '2,Bob,2,Pro',
      ',,3,Team',
    ]);

    const fullRes = await runAction(processTables, 'JOIN', [left, right], {
      leftColumn: 'user_id',
      rightColumn: 'account_id',
      joinType: 'full',
    });
    expect(fullRes.text.trim().split(/\r?\n/)).toEqual([
      'user_id,name,account_id,plan',
      '1,Ada,,',
      '2,Bob,2,Pro',
      ',,3,Team',
    ]);

    const antiRes = await runAction(processTables, 'JOIN', [left, right], {
      leftColumn: 'user_id',
      rightColumn: 'account_id',
      joinType: 'anti',
    });
    expect(antiRes.text.trim().split(/\r?\n/)).toEqual([
      'user_id,name,account_id,plan',
      '1,Ada,,',
    ]);
  });

  it('compares two CSVs and avoids overwriting existing _SOURCE/_STATUS columns', async () => {
    const f1 = makeCsvFile('a.csv', 'id,_SOURCE,_STATUS\n1,crm,ok\n2,crm,ok');
    const f2 = makeCsvFile('b.csv', 'id,_SOURCE,_STATUS\n2,crm,ok\n3,erp,new');
    const { text } = await runAction(processTables, 'COMPARE', [f1, f2]);
    const lines = text.trim().split(/\r?\n/);
    expect(lines[0]).toBe('_SOURCE,_STATUS,id,_SOURCE_2,_STATUS_2');
    expect(lines[1]).toBe('crm,ok,1,a.csv,Unique to File A');
    expect(lines[2]).toBe('erp,new,3,b.csv,Unique to File B');
  });

  it('transposes rows and enforces column limit on single-file transpose', async () => {
    const okFile = makeCsvFile('small.csv', 'a,b\n1,2\n3,4');
    const { text } = await runAction(processTables, 'TRANSPOSE', [okFile]);
    expect(text.trim().split(/\r?\n/)).toEqual([
      'Column_Name,Row_1,Row_2',
      'a,1,3',
      'b,2,4',
    ]);

    const manyRows = ['val', ...Array.from({ length: 1005 }, (_, i) => String(i))].join('\n');
    const tooWideWhenTransposed = makeCsvFile('tall.csv', manyRows);
    await expect(runAction(processTables, 'TRANSPOSE', [tooWideWhenTransposed])).rejects.toThrow(
      /exceeds the local processing limit/i
    );
  });

  it('sorts numerically and lexicographically while placing blanks last', async () => {
    const file = makeCsvFile('nums.csv', 'id,n\na,10\nb,2\nc,\nd,1');
    const asc = await runAction(processTables, 'SORT', [file], { column: 'n', order: 'asc' });
    expect(asc.text.trim().split(/\r?\n/)).toEqual(['id,n', 'd,1', 'b,2', 'a,10', 'c,']);

    const textFile = makeCsvFile('names.csv', 'name\nb\na\nc');
    const desc = await runAction(processTables, 'SORT', [textFile], { column: 'name', order: 'desc' });
    expect(desc.text.trim().split(/\r?\n/)).toEqual(['name', 'c', 'b', 'a']);
  });

  it('filters rows with numeric and string operators', async () => {
    const file = makeCsvFile('items.csv', 'name,price\nApple,10\nBanana,25\nCherry,');
    const gt = await runAction(processTables, 'FILTER', [file], { column: 'price', operator: 'gt', value: '12' });
    expect(gt.text.trim().split(/\r?\n/)).toEqual(['name,price', 'Banana,25']);

    const empty = await runAction(processTables, 'FILTER', [file], { column: 'price', operator: 'empty' });
    expect(empty.text.trim().split(/\r?\n/)).toEqual(['name,price', 'Cherry,']);
  });

  it('pivots data and omits exclusion notice when all values are valid numbers', async () => {
    const clean = makeCsvFile('sales.csv', 'region,quarter,amount\nEast,Q1,10\nEast,Q1,20\nWest,Q2,5');
    const resClean = await runAction(processTables, 'PIVOT', [clean], {
      rowField: 'region',
      columnField: 'quarter',
      valueField: 'amount',
      aggregation: 'sum',
    });
    expect(resClean.done.message).toBeUndefined();
    expect(resClean.text.trim().split(/\r?\n/)).toEqual(['region,Q1,Q2', 'East,30,', 'West,,5']);

    const dirty = makeCsvFile('sales_dirty.csv', 'region,quarter,amount\nEast,Q1,10\nEast,Q1,N/A');
    const resDirty = await runAction(processTables, 'PIVOT', [dirty], {
      rowField: 'region',
      columnField: 'quarter',
      valueField: 'amount',
      aggregation: 'sum',
    });
    expect(resDirty.done.message).toContain('1 blank, non-numeric, or identifier values excluded');
  });

  it('unpivots data and rejects when no value columns remain', async () => {
    const wide = makeCsvFile('wide.csv', 'id,jan,feb\n1,10,20');
    const res = await runAction(processTables, 'UNPIVOT', [wide], { idColumns: ['id'] });
    expect(res.text.trim().split(/\r?\n/)).toEqual([
      'id,variable,value',
      '1,jan,10',
      '1,feb,20',
    ]);

    const onlyId = makeCsvFile('id_only.csv', 'id\n1');
    await expect(runAction(processTables, 'UNPIVOT', [onlyId], { idColumns: ['id'] })).rejects.toThrow(
      /Leave at least one column unselected/i
    );
  });

  it('evaluates CALCULATE formulas and preserves numeric-looking headers', async () => {
    const file = makeCsvFile('calc.csv', '2024,qty\n12.5,2');
    const res = await runAction(processTables, 'CALCULATE', [file], {
      newColumnName: '   ',
      formula: '[2024] * [qty]',
    });
    expect(res.text.trim().split(/\r?\n/)).toEqual(['2024,qty,calculated', '12.5,2,25']);
  });

  it('rejects REMOVE_EMPTY_COLS when all columns are empty', async () => {
    const allEmpty = makeCsvFile('empty.csv', 'a,b\n,\n , ');
    await expect(runAction(processTables, 'REMOVE_EMPTY_COLS', [allEmpty])).rejects.toThrow(
      /All columns in this file are empty/i
    );

    const mixed = makeCsvFile('mixed.csv', 'a,b\n1,\n2,');
    const res = await runAction(processTables, 'REMOVE_EMPTY_COLS', [mixed]);
    expect(res.text.trim().split(/\r?\n/)).toEqual(['a', '1', '2']);
  });

  it('adds row numbers, manages columns with renames, and converts currency/units/timestamps/numbers', async () => {
    const numbered = await runAction(processTables, 'ADD_ROW_NUMBERS', [makeCsvFile('n.csv', 'name\nAda')], { columnName: 'seq' });
    expect(numbered.text.trim().split(/\r?\n/)).toEqual(['seq,name', '1,Ada']);

    const managed = await runAction(processTables, 'COLUMN_MANAGER', [makeCsvFile('cm.csv', 'a,b,c\n1,2,3')], {
      columnsToKeep: ['a', 'c'],
      newColumnOrder: ['c', 'a'],
      columnRenames: { c: 'third' },
    });
    expect(managed.text.trim().split(/\r?\n/)).toEqual(['third,a', '3,1']);

    const currency = await runAction(processTables, 'CURRENCY_CONVERT', [makeCsvFile('cur.csv', 'price\n10')], {
      column: 'price',
      rate: 1.5,
      toCurrency: 'EUR',
    });
    expect(currency.text.trim().split(/\r?\n/)).toEqual(['price,price_EUR', '10,15.00']);

    const unit = await runAction(processTables, 'UNIT_CONVERT', [makeCsvFile('u.csv', 'temp\n0')], {
      column: 'temp',
      fromUnit: 'c',
      toUnit: 'f',
      factor: 1,
    });
    expect(unit.text.trim().split(/\r?\n/)).toEqual(['temp,temp_f', '0,32.0000']);

    const ts = await runAction(processTables, 'UNIX_TIMESTAMP', [makeCsvFile('ts.csv', 'd\n2026-01-01')], {
      column: 'd',
      direction: 'to_unix',
    });
    expect(ts.text.trim().split(/\r?\n/)).toEqual(['d,d_unix', '2026-01-01,1767225600']);

    const nf = await runAction(processTables, 'NUMBER_FORMAT', [makeCsvFile('nf.csv', 'val\n1234.5')], {
      column: 'val',
      decimals: 2,
      locale: 'en-US',
    });
    expect(nf.text.trim().split(/\r?\n/)).toEqual(['val', '"1,234.50"']);
  });
});

describe('processCleaning', () => {
  it('deduplicates, finds/replaces, trims, converts case, standardizes dates, and removes empty rows', async () => {
    const deduped = await runAction(processCleaning, 'DEDUPE', [makeCsvFile('d.csv', 'a,b\n1,x\n1,x\n2,y')]);
    expect(deduped.text.trim().split(/\r?\n/)).toEqual(['a,b', '1,x', '2,y']);

    const replaced = await runAction(processCleaning, 'FIND_REPLACE', [makeCsvFile('f.csv', 'a\nhello world')], {
      findText: 'world',
      replaceText: 'CSV',
    });
    expect(replaced.text.trim().split(/\r?\n/)).toEqual(['a', 'hello CSV']);

    const trimmed = await runAction(processCleaning, 'TRIM_WHITESPACE', [makeCsvFile('t.csv', 'a\n  hi  ')]);
    expect(trimmed.text.trim().split(/\r?\n/)).toEqual(['a', 'hi']);

    const cased = await runAction(processCleaning, 'CASE_CONVERT', [makeCsvFile('c.csv', 'a\njohn DOE')], { caseType: 'title' });
    expect(cased.text.trim().split(/\r?\n/)).toEqual(['a', 'John Doe']);

    const dated = await runAction(processCleaning, 'STANDARDIZE_DATES', [makeCsvFile('dt.csv', 'd\n2026-05-01T10:00:00Z\n05/01/2026')]);
    expect(dated.text.trim().split(/\r?\n/)).toEqual(['d', '2026-05-01', '05/01/2026']);

    const nonEmpty = await runAction(processCleaning, 'REMOVE_EMPTY_ROWS', [makeCsvFile('e.csv', 'a,b\n,\n1,2')]);
    expect(nonEmpty.text.trim().split(/\r?\n/)).toEqual(['a,b', '1,2']);
  });

  it('reports clear messages for FUZZY_DEDUPE and generates collision-safe SLUGIFY columns', async () => {
    const noMatch = await runAction(processCleaning, 'FUZZY_DEDUPE', [makeCsvFile('fz1.csv', 'name\nAlpha\nOmega')], {
      column: 'name',
      threshold: 0.9,
    });
    expect(noMatch.done.message).toBe('No similar rows found at this threshold.');

    const matched = await runAction(processCleaning, 'FUZZY_DEDUPE', [makeCsvFile('fz2.csv', 'name\nAcme Corp\nAcme Corp.')], {
      column: 'name',
      threshold: 0.8,
    });
    expect(matched.done.message).toContain('Flagged 2 similar row(s)');

    const slugged = await runAction(processCleaning, 'SLUGIFY', [makeCsvFile('sl.csv', 'title,title_slug\nHello World!,existing')], {
      column: 'title',
    });
    expect(slugged.text.trim().split(/\r?\n/)).toEqual([
      'title,title_slug,title_slug_2',
      'Hello World!,existing,hello-world',
    ]);
  });
});
