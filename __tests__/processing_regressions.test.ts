import { describe, expect, it } from 'vitest';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { deriveOutputName } from '@/components/ToolShell';
import { streamCsv } from '@/lib/csv';
import { flattenJson } from '@/lib/json-flatten';
import { processAnalysis } from '@/lib/processing/analysis';
import { processBinary } from '@/lib/processing/binary';
import { foldContentLine } from '@/lib/processing/calendar';
import { processCleaning } from '@/lib/processing/cleaning';
import { createContext } from '@/lib/processing/context';
import { processContacts } from '@/lib/processing/contacts';
import { processFormats } from '@/lib/processing/formats';
import { isPiiHeader, processSecurity, redactSensitiveText } from '@/lib/processing/security';
import { evaluateArithmetic, reformatJson } from '@/lib/processing/shared';
import { cellText, parseFile, sheetTable } from '@/lib/processing/table-io';
import { processTables } from '@/lib/processing/tables';
import { standardizeDateValue } from '@/lib/processing/values';
import type { ProcessingAction, ToolOptions, WorkerEvent } from '@/lib/tools/types';

type Handler = typeof processTables;
const csv = (content: string, name = 'data.csv') => new File([content], name, { type: 'text/csv' });

async function run(handler: Handler, action: ProcessingAction, files: File[], options: ToolOptions = {}) {
  const events: WorkerEvent[] = [];
  const handled = await handler(createContext({ action, files, options, batchMode: false }, (event) => events.push(event)));
  expect(handled).toBe(true);
  const done = events.find((event): event is Extract<WorkerEvent, { status: 'DONE' }> => event.status === 'DONE');
  if (!done) throw new Error(`Expected DONE for ${action}`);
  return { done, text: await done.blob.text() };
}
const lines = (text: string) => text.trim().split(/\r?\n/);

function workbookFile(sheet: XLSX.WorkSheet, name = 'book.xlsx'): File {
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Data');
  return new File([XLSX.write(book, { bookType: 'xlsx', type: 'array' })], name);
}

describe('CSV parsing', () => {
  it('keeps multi-byte characters intact across Papa streaming chunk boundaries', async () => {
    const original = Papa.LocalChunkSize;
    (Papa as unknown as { LocalChunkSize: number }).LocalChunkSize = 6;
    try {
      const rows: string[] = [];
      await streamCsv(csv('n\nabcé\nééé\n東京'), () => undefined, (row) => rows.push(String(row.n)));
      expect(rows).toEqual(['abcé', 'ééé', '東京']);
    } finally {
      (Papa as unknown as { LocalChunkSize: number }).LocalChunkSize = original;
    }
  });

  it('skips whitespace-only lines instead of rejecting the file', async () => {
    const { text } = await run(processCleaning, 'REMOVE_EMPTY_ROWS', [csv('a,b\n1,2\n   \n3,4')]);
    expect(lines(text)).toEqual(['a,b', '1,2', '3,4']);
  });

  it('reads one-column files whose values contain commas', async () => {
    const { data, headers } = await parseFile(csv('note\nhi, there\nok'), 'CSV_STATS');
    expect(headers).toEqual(['note']);
    expect(data.map((row) => row.note)).toEqual(['hi, there', 'ok']);
  });

  it('reports duplicate columns for a single-column file without failing', async () => {
    const { done } = await run(processAnalysis, 'CSV_DUPLICATE_COLUMNS', [csv('only\n1\n2')]);
    expect(JSON.parse(await done.blob.text()).columnCount).toBe(1);
  });

  it('reports each malformed row once in validation', async () => {
    const { text } = await run(processAnalysis, 'VALIDATE_CSV', [csv('a,b\n1,2\n3\n4,5')]);
    expect(text.match(/Row 3:/g)).toHaveLength(1);
  });

  it('detects a byte-order mark and non-UTF-8 bytes from raw bytes', async () => {
    const bom = new File([new Uint8Array([0xef, 0xbb, 0xbf]), 'a,b\n1,2'], 'bom.csv');
    expect(JSON.parse(await (await run(processAnalysis, 'CSV_DIAGNOSTIC', [bom])).done.blob.text()).encoding).toBe('UTF-8 with BOM');
    const latin1 = new File([new Uint8Array([0x61, 0x0a, 0x63, 0x61, 0x66, 0xe9])], 'latin.csv');
    expect(JSON.parse(await (await run(processAnalysis, 'CSV_DIAGNOSTIC', [latin1])).done.blob.text()).encoding).toMatch(/Not valid UTF-8/);
  });
});

describe('Excel input and output', () => {
  it('exports stored values rather than rounded display text', async () => {
    const sheet = XLSX.utils.aoa_to_sheet([['id', 'ratio', 'when', 'ok'], [12345678901234, 0.1234567890123, 36175, true]]);
    sheet.C2.z = 'm/d/yy';
    const { text } = await run(processBinary, 'EXCEL_TO_CSV', [workbookFile(sheet)]);
    expect(lines(text)).toEqual(['id,ratio,when,ok', '12345678901234,0.1234567890123,1999-01-15,TRUE']);
  });

  it('names blank and repeated headers the same way in inspection and processing', () => {
    const table = sheetTable(XLSX.utils.aoa_to_sheet([['a', 'a', '', 'c'], [1, 2, 3, 4]]));
    expect(table.headers).toEqual(['a', 'a_2', 'column_3', 'c']);
    expect(table.data[0]).toEqual({ a: '1', a_2: '2', column_3: '3', c: '4' });
  });

  it('keeps header order when a header looks like an integer', () => {
    expect(sheetTable(XLSX.utils.aoa_to_sheet([['name', '2023', '2024'], ['x', 1, 2]])).headers).toEqual(['name', '2023', '2024']);
  });

  it('formats cells by type', () => {
    expect(cellText({ t: 'b', v: false })).toBe('FALSE');
    expect(cellText({ t: 'd', v: new Date('2024-03-05T00:00:00Z') })).toBe('2024-03-05');
    expect(cellText(undefined)).toBe('');
  });

  it('writes CSV values to XLSX without apostrophes and with real numbers', async () => {
    const { done } = await run(processBinary, 'CSV_TO_EXCEL', [csv('handle,amount,zip\n@bob,42,00123\n=1+1,1.5,02134')]);
    const sheet = XLSX.read(await done.blob.arrayBuffer(), { type: 'array' }).Sheets.Sheet1;
    expect(sheet.A2.v).toBe('@bob');
    expect(sheet.A3).toMatchObject({ t: 's', v: '=1+1' });
    expect(sheet.A3.f).toBeUndefined();
    expect(sheet.B2).toMatchObject({ t: 'n', v: 42 });
    expect(sheet.C2).toMatchObject({ t: 's', v: '00123' });
  });
});

describe('value transforms', () => {
  it('standardizes timestamps to the calendar date as written', () => {
    expect(standardizeDateValue('2024-01-01T23:30:00-05:00')).toBe('2024-01-01');
  });

  it('converts temperatures in any common spelling', async () => {
    const { text } = await run(processTables, 'UNIT_CONVERT', [csv('t\n100')], { column: 't', fromUnit: 'Celsius', toUnit: '°F' });
    expect(lines(text)[1]).toBe('100,212.0000');
  });

  it('treats 13-digit Unix timestamps as milliseconds', async () => {
    const { text } = await run(processTables, 'UNIX_TIMESTAMP', [csv('ts\n1700000000000\n1700000000')], { column: 'ts', direction: 'from_unix' });
    expect(lines(text).slice(1)).toEqual(['1700000000000,2023-11-14T22:13:20.000Z', '1700000000,2023-11-14T22:13:20.000Z']);
  });

  it('requires an exchange rate instead of converting at 1', async () => {
    await expect(run(processTables, 'CURRENCY_CONVERT', [csv('p\n10')], { column: 'p', rate: undefined })).rejects.toThrow(/exchange rate/i);
  });

  it('calculates per row, leaving blanks for missing inputs and division by zero', async () => {
    const { text, done } = await run(processTables, 'CALCULATE', [csv('a,b\n0.0000001,1\n1,0\n,2')], { formula: '[a]/[b]', newColumnName: 'r' });
    expect(lines(text).slice(1)).toEqual(['0.0000001,1,1e-7', '1,0,', ',2,']);
    expect(done.message).toMatch(/2 row\(s\) left blank/);
    expect(() => evaluateArithmetic('1e-7*2')).not.toThrow();
  });

  it('sorts pivot columns numerically', async () => {
    const { text } = await run(processTables, 'PIVOT', [csv('r,c,v\nx,10,1\nx,2,1\nx,1,1')], { rowField: 'r', columnField: 'c', valueField: 'v', aggregation: 'sum' });
    expect(lines(text)[0]).toBe('r,1,2,10');
  });

  it('handles accents and non-Latin scripts in slugs, title case and headers', async () => {
    const slug = await run(processCleaning, 'SLUGIFY', [csv('t\nCafé Müller\n東京')], { column: 't' });
    expect(lines(slug.text).slice(1)).toEqual(['Café Müller,cafe-muller', '東京,東京']);
    const title = await run(processCleaning, 'CASE_CONVERT', [csv('t\nélan vital')], { caseType: 'title' });
    expect(lines(title.text)[1]).toBe('Élan Vital');
    const headers = await run(processCleaning, 'CSV_FIX_HEADERS', [csv('Prénom,Last Name\na,b')]);
    expect(lines(headers.text)[0]).toBe('prenom,last_name');
  });

  it('finds fuzzy duplicates quickly at the row limit', async () => {
    const rows = Array.from({ length: 2000 }, (_, index) => `customer-${index}-${'x'.repeat(100)}-${(index * 7919).toString(36)}`);
    rows[1999] = rows[0].replace('customer', 'custumer');
    const started = Date.now();
    const { done } = await run(processCleaning, 'FUZZY_DEDUPE', [csv(`name\n${rows.join('\n')}`)], { column: 'name', threshold: 0.95 });
    expect(Date.now() - started).toBeLessThan(20_000);
    expect(done.message).toMatch(/Flagged/);
  }, 30_000);
});

describe('formats', () => {
  it('minifies and prettifies JSON without changing numbers', () => {
    const source = '{ "id": 12345678901234567890, "v": 1.10, "s": "a \\" b", "e": [], "o": {} }';
    expect(reformatJson(source, 0)).toBe('{"id":12345678901234567890,"v":1.10,"s":"a \\" b","e":[],"o":{}}');
    expect(reformatJson('[1,{"a":2}]', 2)).toBe('[\n  1,\n  {\n    "a": 2\n  }\n]');
  });

  it('parses TSV fields that contain quote characters', async () => {
    const { text } = await run(processFormats, 'TSV_TO_CSV', [new File(['a\tb\n"Hi" she said\t5" screen'], 'x.tsv')]);
    expect(lines(text)[1]).toBe('"""Hi"" she said","5"" screen"');
  });

  it('keeps duplicate Markdown headers, backslashes, and pipe-less tables', async () => {
    const { text } = await run(processFormats, 'MARKDOWN_TO_CSV', [new File(['a | a\n--- | ---\n1 | C:\\Users\\x'], 't.md')]);
    expect(lines(text)).toEqual(['a,a_2', '1,C:\\Users\\x']);
  });

  it('omits a zero-length all-day DTEND', async () => {
    const { text } = await run(processContacts, 'CSV_TO_ICS', [csv('title,start,end\nDay,2024-05-01,2024-05-01')], { startColumn: 'start', endColumn: 'end', summaryColumn: 'title' });
    expect(text).toContain('DTSTART;VALUE=DATE:20240501');
    expect(text).not.toContain('DTEND');
  });

  it('folds long calendar lines at 75 octets quickly', () => {
    const folded = foldContentLine('é'.repeat(100));
    expect(folded.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
    const started = Date.now();
    for (let index = 0; index < 100_000; index++) foldContentLine('SUMMARY:' + 'x'.repeat(80));
    expect(Date.now() - started).toBeLessThan(5_000);
  });

  it('flattens wide JSON objects in linear time', () => {
    const wide = Object.fromEntries(Array.from({ length: 1000 }, (_, index) => [`k${index}`, index]));
    const started = Date.now();
    for (let index = 0; index < 500; index++) flattenJson(wide);
    expect(Date.now() - started).toBeLessThan(5_000);
    expect(() => flattenJson({ ...wide, extra: 1 })).toThrow(/1,000 columns/);
  });
});

describe('privacy tools', () => {
  it('redacts emails, international and formatted phones, and Luhn-valid cards', () => {
    expect(redactSensitiveText('mail ann@example.com now')).toBe('mail [REDACTED] now');
    expect(redactSensitiveText('(555) 123-4567')).toBe('[REDACTED]');
    expect(redactSensitiveText('+44 20 7946 0958')).toBe('[REDACTED]');
    expect(redactSensitiveText('3782 822463 10005')).toBe('[REDACTED]');
    expect(redactSensitiveText('order 1234567890123')).toBe('order 1234567890123');
  });

  it('detects PII headers without catching ordinary words', () => {
    for (const header of ['E-mail', 'Mobile', 'Tel', 'Zip', 'IP', 'billingAddress', 'Date of Birth']) expect(isPiiHeader(header), header).toBe(true);
    for (const header of ['description', 'shipping', 'recipe', 'amount']) expect(isPiiHeader(header), header).toBe(false);
  });

  it('leaves empty cells empty when hashing', async () => {
    const { text } = await run(processSecurity, 'HASH_DATA', [csv('email,id\n,1\na@b.c,2')], { columns: ['email'] });
    expect(lines(text)[1]).toBe(',1');
    expect(lines(text)[2]).not.toContain('a@b.c');
  });
});

describe('download names', () => {
  it('names single-file results after the source file', () => {
    const input = [new File(['x'], 'customers.csv')];
    expect(deriveOutputName(input, 'cleaned_data.csv')).toBe('customers_cleaned_data.csv');
    expect(deriveOutputName(input, 'customers_edited.csv')).toBe('customers_edited.csv');
    expect(deriveOutputName([new File(['x'], 'pasted-data.csv')], 'cleaned.csv')).toBe('cleaned.csv');
    expect(deriveOutputName([...input, ...input], 'merged.csv')).toBe('merged.csv');
  });
});
