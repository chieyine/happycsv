// @vitest-environment node
import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';
import { extractMarkdownHeadings } from '@/lib/headings';
import { processAnalysis } from '@/lib/processing/analysis';
import { processBinary } from '@/lib/processing/binary';
import { processContacts } from '@/lib/processing/contacts';
import { createContext } from '@/lib/processing/context';
import { processFormats } from '@/lib/processing/formats';
import { processSecurity } from '@/lib/processing/security';
import { parseSqlRows } from '@/lib/processing/sql-import';
import { createTextPdf } from '@/lib/processing/text-pdf';
import { getToolSEO } from '@/lib/seo-content';
import { reusableOptions } from '@/lib/tool-options';
import type { ProcessingAction, ToolOptions, WorkerEvent } from '@/lib/tools/types';

function makeFile(name: string, content: string | Uint8Array, type = 'text/csv'): File {
  const part = typeof content === 'string' ? content : Uint8Array.from(content);
  return new File([part], name, { type });
}

async function runHandler(
  handler: typeof processFormats,
  action: ProcessingAction,
  files: File[],
  options: ToolOptions = {}
): Promise<{ done: Extract<WorkerEvent, { status: 'DONE' }>; text: string; buffer: ArrayBuffer }> {
  const events: WorkerEvent[] = [];
  const context = createContext({ action, files, options, batchMode: false }, (event) => events.push(event));
  const handled = await handler(context);
  expect(handled).toBe(true);
  const done = events.find((e): e is Extract<WorkerEvent, { status: 'DONE' }> => e.status === 'DONE');
  if (!done) throw new Error(`Expected DONE event for ${action}`);
  const buffer = await done.blob.arrayBuffer();
  const text = new TextDecoder().decode(buffer);
  return { done, text, buffer };
}

describe('processFormats & document parsers', () => {
  it('converts CSV <-> JSON and CSV <-> NDJSON', async () => {
    const csv = makeFile('data.csv', 'id,name\n1,Ada');
    const jsonRes = await runHandler(processFormats, 'CSV_TO_JSON', [csv]);
    expect(JSON.parse(jsonRes.text)).toEqual([{ id: '1', name: 'Ada' }]);

    const backCsv = await runHandler(processFormats, 'JSON_TO_CSV', [
      makeFile('data.json', '[{"id":1,"tags":["x","y"]}]', 'application/json'),
    ], { arrayHandling: 'explode' });
    expect(backCsv.text.trim().split(/\r?\n/)).toEqual(['id,tags,tags_index', '1,x,1', '1,y,2']);

    const ndjson = await runHandler(processFormats, 'CSV_TO_NDJSON', [csv]);
    expect(ndjson.text.trim()).toBe('{"id":"1","name":"Ada"}');

    const fromNdjson = await runHandler(processFormats, 'NDJSON_TO_CSV', [
      makeFile('data.ndjson', '{"id":1,"user":{"name":"Ada"}}\n{"id":2,"user":{"name":"Bob"}}'),
    ]);
    expect(fromNdjson.text.trim().split(/\r?\n/)).toEqual(['id,user.name', '1,Ada', '2,Bob']);
  });

  it('converts CSV <-> SQL and tokenizes ANSI & MySQL INSERT statements cleanly', async () => {
    const csv = makeFile('users.csv', 'id,name\n1,O\'Reilly');
    const sqlRes = await runHandler(processFormats, 'CSV_TO_SQL', [csv], { tableName: 'users', dialect: 'ansi' });
    expect(sqlRes.text.trim()).toBe(`INSERT INTO "users" ("id", "name") VALUES ('1', 'O''Reilly');`);

    const parsedAnsi = parseSqlRows(`INSERT INTO "users" ("id", "name") VALUES (1, 'Ada'), (2, NULL);`, 'ansi');
    expect(parsedAnsi).toEqual([
      { id: '1', name: 'Ada' },
      { id: '2', name: '' },
    ]);

    const parsedMysql = parseSqlRows(`INSERT INTO \`users\` (\`id\`, \`note\`) VALUES (1, 'line1\\nline2');`, 'mysql');
    expect(parsedMysql).toEqual([{ id: '1', note: 'line1\nline2' }]);

    expect(() => parseSqlRows('CREATE TABLE users (id INT);')).toThrow(/Expected INSERT/i);
  });

  it('converts CSV <-> YAML, XML, HTML, Markdown, and TSV', async () => {
    const csv = makeFile('items.csv', '2024,note\n10,a & b');

    const yamlRes = await runHandler(processFormats, 'CSV_TO_YAML', [csv]);
    expect(yamlRes.text).toContain('-\n  "2024": "10"\n  "note": "a & b"');
    const fromYaml = await runHandler(processFormats, 'YAML_TO_CSV', [makeFile('items.yaml', yamlRes.text)]);
    expect(fromYaml.text.trim().split(/\r?\n/)).toEqual(['2024,note', '10,a & b']);

    const xmlRes = await runHandler(processFormats, 'CSV_TO_XML', [csv]);
    expect(xmlRes.text).toContain('<_2024>10</_2024>');
    expect(xmlRes.text).toContain('<note>a &amp; b</note>');
    const fromXml = await runHandler(processFormats, 'XML_TO_CSV', [makeFile('items.xml', xmlRes.text)]);
    expect(fromXml.text.trim().split(/\r?\n/)).toEqual(['_2024,note', '10,a & b']);

    await expect(
      runHandler(processFormats, 'CSV_TO_XML', [makeFile('bad.csv', 'a\n\x00')])
    ).rejects.toThrow(/control characters/i);

    const htmlRes = await runHandler(processFormats, 'CSV_TO_HTML', [makeFile('h.csv', 'name\nAda\'s')]);
    expect(htmlRes.text).toContain('<td>Ada&#39;s</td>');
    const fromHtml = await runHandler(processFormats, 'HTML_TO_CSV', [
      makeFile('h.html', '<table><tr><th>a<th>b<tr><td>1<td>2</table>'),
    ]);
    expect(fromHtml.text.trim().split(/\r?\n/)).toEqual(['a,b', '1,2']);

    await expect(
      runHandler(processFormats, 'HTML_TO_CSV', [makeFile('bad.html', '<table><tr><th colspan="2">a</th></tr><tr><td>1</td><td>2</td></tr></table>')])
    ).rejects.toThrow(/Merged HTML cells/i);

    const mdRes = await runHandler(processFormats, 'CSV_TO_MARKDOWN', [csv]);
    expect(mdRes.text).toContain('| 2024 | note |');
    const fromMd = await runHandler(processFormats, 'MARKDOWN_TO_CSV', [
      makeFile('m.md', '# Intro\n\n| a | b |\n| --- | --- |\n| 1 | x<br/>y |\n\n| c | d |\n| --- | --- |\n| 9 | 8 |'),
    ]);
    expect(fromMd.text.trim().replace(/\r\n/g, '\n')).toBe('a,b\n1,"x\ny"');

    const fromTsv = await runHandler(processFormats, 'TSV_TO_CSV', [makeFile('t.tsv', 'a\tb\n1\t2')]);
    expect(fromTsv.text.trim().split(/\r?\n/)).toEqual(['a,b', '1,2']);
  });
});

describe('processAnalysis', () => {
  it('scans formulas consistently without flagging negative scientific notation', async () => {
    const file = makeFile('scan.csv', 'num,formula\n-1.5e-3,=CMD()');
    const res = await runHandler(processAnalysis, 'FORMULA_SCAN', [file]);
    const lines = res.text.trim().split(/\r?\n/);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain("2,formula,'=CMD()");
  });

  it('computes numerically stable correlation for large shifted values', async () => {
    const rows = Array.from({ length: 5 }, (_, i) => `${100_000_000 + i},${200_000_000 + i * 2}`).join('\n');
    const file = makeFile('corr.csv', `x,y\n${rows}`);
    const res = await runHandler(processAnalysis, 'CORRELATION', [file]);
    expect(res.text.trim().split(/\r?\n/)).toEqual([
      'column_1,column_2,paired_rows,correlation',
      'x,y,5,1.0000',
    ]);
  });

  it('validates single-column CSVs without UndetectableDelimiter false positives and formats QUALITY_SCORE cleanly', async () => {
    const oneCol = makeFile('one.csv', 'email\na@example.com\nb@example.com');
    const val = await runHandler(processAnalysis, 'VALIDATE_CSV', [oneCol]);
    expect(val.text).toContain('Valid CSV!');

    const qs = await runHandler(processAnalysis, 'QUALITY_SCORE', [oneCol]);
    expect(qs.text.match(/Completeness:/gi)).toHaveLength(1);
  });

  it('detects outliers with IQR and Z-score and reports count when none found', async () => {
    const normal = makeFile('o.csv', 'v\n10\n11\n12\n13');
    const none = await runHandler(processAnalysis, 'OUTLIERS', [normal], { column: 'v', method: 'iqr' });
    expect(none.done.message).toBe('0 outlier row(s) detected using IQR.');

    const skewed = makeFile('o2.csv', 'v\n10\n10\n10\n10\n10\n10\n10\n10\n10\n10\n10\n10\n1000');
    const zscore = await runHandler(processAnalysis, 'OUTLIERS', [skewed], { column: 'v', method: 'zscore' });
    expect(zscore.done.message).toBe('1 outlier row(s) detected using Z-score.');
    expect(zscore.text).toContain('1000,above_upper');
  });

  it('produces COLUMN_STATS and CSV_DIAGNOSTIC reports', async () => {
    const file = makeFile('stats.csv', 'name\nAda\nBob');
    const stats = await runHandler(processAnalysis, 'COLUMN_STATS', [file]);
    expect(stats.done.message).toBe('No numeric columns found.');
    expect(stats.text.trim()).toBe('column,count,sum,average,min,max,std_dev');

    const diag = await runHandler(processAnalysis, 'CSV_DIAGNOSTIC', [makeFile('diag.csv', 'a,a\n1,2')]);
    const parsed = JSON.parse(diag.text);
    expect(parsed.duplicateHeaders).toEqual(['a']);
    expect(parsed.rowCount).toBe(1);
  });
});

describe('processContacts & processSecurity & helpers', () => {
  it('round-trips contacts, geojson, and calendar events', async () => {
    const contacts = makeFile('c.csv', 'Full Name,Email,Phone\nAda Lovelace,ada@example.com,+15550100');
    const vcf = await runHandler(processContacts, 'CSV_TO_VCF', [contacts]);
    expect(vcf.text).toContain('FN:Ada Lovelace');
    const backContacts = await runHandler(processContacts, 'VCF_TO_CSV', [makeFile('c.vcf', vcf.text, 'text/vcard')]);
    expect(backContacts.text).toContain('Ada Lovelace');

    const geo = await runHandler(processContacts, 'CSV_TO_GEOJSON', [makeFile('g.csv', 'name,lat,lon\nHQ,51.5,-0.1')]);
    expect(JSON.parse(geo.text).features[0].geometry.coordinates).toEqual([-0.1, 51.5]);
    const backGeo = await runHandler(processContacts, 'GEOJSON_TO_CSV', [makeFile('g.geojson', geo.text)]);
    expect(backGeo.text).toContain('property.name');

    const ics = await runHandler(processContacts, 'CSV_TO_ICS', [makeFile('e.csv', 'title,start\nStandup,2026-09-01')]);
    expect(ics.text).toContain('SUMMARY:Standup');
    const backIcs = await runHandler(processContacts, 'ICS_TO_CSV', [makeFile('e.ics', ics.text)]);
    expect(backIcs.text).toContain('Standup');
  });

  it('encrypts/decrypts round-trip, handles wrong password cleanly, anonymizes, hashes, redacts, and removes PII', async () => {
    const source = makeFile('secret.csv', 'email,ssn\nada@example.com,123-45-6789');
    const enc = await runHandler(processSecurity, 'ENCRYPT', [source], { password: 'correct-horse-battery' });
    const dec = await runHandler(processSecurity, 'DECRYPT', [makeFile('secret.enc', new Uint8Array(enc.buffer))], {
      password: 'correct-horse-battery',
    });
    expect(dec.text).toBe('email,ssn\nada@example.com,123-45-6789');

    await expect(
      runHandler(processSecurity, 'DECRYPT', [makeFile('secret.enc', new Uint8Array(enc.buffer))], { password: 'wrong-password' })
    ).rejects.toThrow(/Decryption failed/i);

    const anon = await runHandler(processSecurity, 'ANONYMIZE', [source], { columns: ['email'] });
    expect(anon.text.trim().split(/\r?\n/)).toEqual(['email,ssn', 'a***m,123-45-6789']);

    const hashed = await runHandler(processSecurity, 'HASH_DATA', [source], { columns: ['email'], algo: 'SHA-256' });
    expect(hashed.text).not.toContain('ada@example.com');

    const redacted = await runHandler(processSecurity, 'REDACT', [source]);
    expect(redacted.text.trim().split(/\r?\n/)).toEqual(['email,ssn', 'ada@example.com,[REDACTED]']);

    await expect(runHandler(processSecurity, 'GDPR_REMOVE', [makeFile('pii.csv', 'email,phone\na,1')])).rejects.toThrow(
      /no non-PII columns remain/i
    );
  });

  it('validates createTextPdf, reusableOptions, and extractMarkdownHeadings', () => {
    const pdf = createTextPdf([{ col: 'hello' }], ['col']);
    expect(pdf.type).toBe('application/pdf');
    expect(() => createTextPdf([{ col: 'héllo' }], ['col'])).toThrow(/ASCII characters only/i);

    const saved = reusableOptions({
      rowField: 'region',
      password: 'secret',
      sheetNames: ['S1'],
      sheetName: 'Orders',
      autoFitColumns: true,
      includeBom: true,
    });
    expect(saved).toEqual({
      rowField: 'region',
      sheetName: 'Orders',
      autoFitColumns: true,
      includeBom: true,
    });

    const headings = extractMarkdownHeadings('## Setup\n\n### Details\n\n## Setup\n');
    expect(headings.map((h) => h.id)).toEqual(['setup', 'details', 'setup-2']);
  });

  it('upgrades CSV_TO_EXCEL (encoding, sanitized sheetName, autoFitColumns), EXCEL_TO_CSV BOM, and unique SEO profiles', async () => {
    const win1252Bytes = new Uint8Array([
      0x6e, 0x61, 0x6d, 0x65, 0x2c, 0x7a, 0x69, 0x70, 0x0a, // name,zip\n
      0x63, 0x61, 0x66, 0xe9, 0x2c, 0x30, 0x30, 0x31, 0x32, 0x33, // café,00123
    ]);
    const xlsxRes = await runHandler(
      processBinary,
      'CSV_TO_EXCEL',
      [makeFile('win.csv', win1252Bytes)],
      {
        sourceEncoding: 'windows-1252',
        sheetName: 'Q4:Report/2026*[Sales]',
        autoFitColumns: true,
      }
    );
    const wb = XLSX.read(new Uint8Array(xlsxRes.buffer), { type: 'array', cellStyles: true });
    expect(wb.SheetNames).toEqual(['Q4Report2026Sales']);
    const ws = wb.Sheets['Q4Report2026Sales'];
    expect(ws['!cols']).toBeDefined();
    expect(ws['!cols']!.length).toBe(2);
    expect(XLSX.utils.sheet_to_json(ws)).toEqual([{ name: 'café', zip: '00123' }]);

    const bomCsvRes = await runHandler(
      processBinary,
      'EXCEL_TO_CSV',
      [makeFile('workbook.xlsx', new Uint8Array(xlsxRes.buffer), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')],
      { includeBom: true }
    );
    const bomBytes = Array.from(new Uint8Array(bomCsvRes.buffer).slice(0, 3));
    expect(bomBytes).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder('utf-8', { ignoreBOM: true }).decode(bomCsvRes.buffer).startsWith('\uFEFF')).toBe(true);

    const excelSeo = getToolSEO('csv-to-excel');
    expect(excelSeo?.hasUniqueFaqs).toBe(true);
    expect(excelSeo?.seoTitle).toMatch(/\| HappyCSV$/);
    expect(JSON.stringify(excelSeo)).not.toContain('A new file or report produced locally in your browser.');

    const caseConverterSeo = getToolSEO('case-converter');
    expect(caseConverterSeo?.hasUniqueFaqs).toBe(true);
    expect(caseConverterSeo?.faqs.length).toBeGreaterThanOrEqual(2);
    expect(caseConverterSeo?.seoTitle).toMatch(/\| HappyCSV$/);
    expect(JSON.stringify(caseConverterSeo)).not.toContain('A new file or report produced locally in your browser.');
  });
});
