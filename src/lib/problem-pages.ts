import { BATCH_FIVE_PROBLEM_PAGES } from './problem-pages-batch-five';
import { BATCH_FOUR_PROBLEM_PAGES } from './problem-pages-batch-four';
import { BATCH_THREE_PROBLEM_PAGES } from './problem-pages-batch-three';
import { BATCH_TWO_PROBLEM_PAGES } from './problem-pages-batch-two';
import { getTool } from './registry';
import { capabilities } from './tools/spec';

export interface ProblemPage {
  slug: string;
  title: string;
  /** Shorter title for search results when the headline is too long to show in full. */
  seoTitle?: string;
  description: string;
  eyebrow: string;
  toolSlug: string;
  diagnosis: string;
  causes: string[];
  example: { label: string; bad: string; good: string };
  fixSteps: string[];
  verify: string[];
  caution: string;
  relatedArticles: string[];
  sources?: { title: string; url: string }[];
}

const definitions: ProblemPage[] = [
  {
    slug: 'csv-opens-in-one-column',
    title: 'CSV Opens in One Column? Fix the Delimiter',
    description: 'Fix a CSV that opens in one Excel column by identifying its real delimiter and exporting a clean comma- or semicolon-delimited file.',
    eyebrow: 'Spreadsheet import problem',
    toolSlug: 'change-csv-delimiter',
    diagnosis: 'If every row appears in column A, the data is usually intact. Excel or another spreadsheet app has interpreted the whole line as one value because the file delimiter does not match the delimiter expected by your regional settings or import dialog.',
    causes: ['The file uses semicolons while the spreadsheet expects commas.', 'The file is tab-delimited but has a .csv extension.', 'Excel opened the file directly instead of using its text-import workflow.', 'The delimiter also appears inside values and those values were not quoted correctly.'],
    example: { label: 'Delimiter mismatch', bad: 'name;email;city\nAda;ada@example.com;Lagos', good: 'name,email,city\nAda,ada@example.com,Lagos' },
    fixSteps: ['Open the file in the delimiter changer and inspect the detected separator.', 'Choose the delimiter required by the destination application. A comma is common; some European Excel installations expect a semicolon.', 'Convert the file, download the result, and import it through the spreadsheet application’s data-import command.', 'Confirm the preview shows separate fields before completing the import.'],
    verify: ['The header occupies multiple columns.', 'Quoted values containing commas remain in one cell.', 'The row count matches the source file.', 'Accented characters still display correctly.'],
    caution: 'Do not repair this by running a global find-and-replace on commas or semicolons. That can alter punctuation inside legitimate values.',
    relatedArticles: ['csv-delimiters-explained', 'csv-wont-open-excel'],
  },
  {
    slug: 'csv-unexpected-quote-error',
    title: 'Fix an “Unexpected Quote” CSV Error',
    description: 'Diagnose unexpected quote errors in CSV files and repair malformed quoted fields without changing valid text.',
    eyebrow: 'CSV parsing error',
    toolSlug: 'repair-csv',
    diagnosis: 'An unexpected quote error means the parser encountered a quote where the current CSV dialect did not allow one. The usual culprit is an unescaped quote inside a quoted field, although a wrong delimiter can produce the same symptom.',
    causes: ['A value contains a double quote that was not escaped as two double quotes.', 'A quoted field was closed too early.', 'A line break appears inside an improperly quoted value.', 'The parser is using a delimiter different from the file’s actual delimiter.'],
    example: { label: 'Escaping a quote inside a field', bad: '7,"24" monitor",129.00', good: '7,"24"" monitor",129.00' },
    fixSteps: ['Keep an untouched copy of the source file.', 'Correct ambiguous quotes in the original export first; the repair tool rejects broken quoting.', 'Download the repaired copy and compare the affected rows with the source.', 'If the destination still rejects it, run the CSV diagnostic to identify rows whose field count differs from the header.'],
    verify: ['The file parses from first row to last.', 'Descriptions retain their intended quotation marks.', 'Rows with multiline text remain single records.', 'Column counts are consistent after repair.'],
    caution: 'A repair can make a file syntactically valid while assigning a value to the wrong column. Always inspect the repaired rows around the original error.',
    relatedArticles: ['fix-csv-parsing-errors', 'repair-broken-csv-files'],
  },
  {
    slug: 'csv-inconsistent-column-count',
    title: 'Fix Inconsistent Column Counts in a CSV',
    description: 'Find CSV rows with too many or too few fields, identify the structural cause, and verify the corrected file before importing it.',
    eyebrow: 'CSV structure problem',
    toolSlug: 'csv-diagnostic',
    diagnosis: 'A well-formed table normally has the same number of fields on every row. When one row has more or fewer, an importer may shift data into the wrong columns, reject the entire file, or silently discard values.',
    causes: ['An unquoted comma split one address or description into two fields.', 'A closing quote is missing, causing the parser to consume the next line.', 'A trailing delimiter created an unintended empty field.', 'Rows were assembled from systems with different schemas.'],
    example: { label: 'Comma inside an address', bad: '42,Ada,12 Broad St, Lagos,active', good: '42,Ada,"12 Broad St, Lagos",active' },
    fixSteps: ['Run the diagnostic and note the expected column count.', 'Filter the report to mismatched rows and inspect the first failure.', 'Correct the source-system export when possible; otherwise repair quoting or remove unintended separators.', 'Run the diagnostic again on the corrected copy before importing it.'],
    verify: ['Every data row matches the header width.', 'Empty values remain explicit rather than shifting later fields.', 'The first and last records are present.', 'A spot check confirms values are under the correct headers.'],
    caution: 'Padding every short row with blank fields can hide upstream data loss. Find out why the value is absent before normalising the row shape.',
    relatedArticles: ['diagnose-csv-file-errors', 'fix-csv-parsing-errors'],
  },
  {
    slug: 'csv-garbled-characters',
    title: 'Fix Garbled Characters in a CSV File',
    description: 'Repair mojibake, black diamonds, and broken accented characters by converting the CSV to a known text encoding.',
    eyebrow: 'Text encoding problem',
    toolSlug: 'fix-encoding',
    diagnosis: 'Text such as JosÃ©, â€™, or � usually means the bytes were decoded with the wrong character encoding. This is not a font problem, and changing the spreadsheet font will not restore the original characters.',
    causes: ['UTF-8 text was opened as Windows-1252 or Latin-1.', 'A legacy Windows export was treated as UTF-8.', 'The file lacks a byte-order mark and the application guessed incorrectly.', 'The text was decoded and re-encoded more than once.'],
    example: { label: 'Typical UTF-8 misread as Windows text', bad: 'JosÃ©,MÃ¼nchen,â‚¬19', good: 'José,München,€19' },
    fixSteps: ['Keep the original bytes; repeated saves can make recovery harder.', 'Open the file in the encoding fixer and preview likely source encodings.', 'Choose the preview in which names, symbols, and punctuation are readable.', 'Export as UTF-8 and reopen that copy in the destination application.'],
    verify: ['Accented names and non-Latin scripts display correctly.', 'Currency symbols and curly punctuation are intact.', 'No replacement characters remain.', 'The destination import produces the same visible text as the preview.'],
    caution: 'If the original characters have already been replaced by � and the damaged file was saved, the lost bytes may not be recoverable from that copy.',
    relatedArticles: ['fix-csv-encoding-issues', 'csv-wont-open-excel'],
  },
  {
    slug: 'csv-leading-zeros-disappear',
    title: 'Stop Leading Zeros Disappearing from CSV Values',
    description: 'Preserve ZIP codes, account numbers, SKUs, and phone fields that begin with zero when opening or importing CSV data.',
    eyebrow: 'Spreadsheet type-conversion problem',
    toolSlug: 'csv-viewer',
    diagnosis: 'CSV stores text, not spreadsheet cell types. When Excel sees 00127, it often guesses that the value is a number and displays 127. The source CSV may still contain the zeros; the damage often occurs during opening or saving.',
    causes: ['The spreadsheet automatically inferred an identifier column as numeric.', 'The CSV was opened by double-clicking instead of imported with explicit column types.', 'A previous spreadsheet save already removed the zeros.', 'A formula or numeric conversion transformed the identifier.'],
    example: { label: 'Identifier treated as a number', bad: 'ZIP displayed as 127', good: 'ZIP imported as text: 00127' },
    fixSteps: ['Inspect the original in the CSV viewer to confirm whether the zeros still exist.', 'In Excel, use Data → From Text/CSV instead of opening the file directly.', 'Set ZIP, SKU, phone, and account columns to Text in the import controls.', 'Save a new copy and confirm the identifier length before uploading it elsewhere.'],
    verify: ['Known fixed-width identifiers retain their full length.', 'Long account numbers do not switch to scientific notation.', 'The exported CSV text still contains the leading zeros.', 'A sample re-import matches the original values character for character.'],
    caution: 'Adding an apostrophe can help inside a workbook, but that apostrophe may become literal data in downstream CSV imports. Explicit text typing is safer.',
    relatedArticles: ['excel-changes-numbers', 'csv-wont-open-excel'],
  },
  {
    slug: 'csv-too-large-for-excel',
    title: 'CSV Too Large for Excel? Split It Safely',
    description: 'Split a large CSV into manageable files with headers preserved, then verify that no rows were skipped or duplicated.',
    eyebrow: 'Large-file workflow',
    toolSlug: 'split-large-file',
    diagnosis: 'Modern Excel worksheets stop at 1,048,576 rows, and practical memory limits may appear much earlier. Opening an oversized CSV can truncate the data, freeze the application, or encourage an accidental save of only the visible subset.',
    causes: ['The export contains more rows than a worksheet supports.', 'The computer lacks enough memory to parse and render the whole file.', 'Complex quoting makes naive line-based splitting unsafe.', 'The file contains many wide text columns even when the row count is moderate.'],
    example: { label: 'Safe chunking', bad: 'One 1.8-million-row CSV opened directly in Excel', good: 'Four chunks with the header repeated and all data rows accounted for' },
    fixSteps: ['Check the file size and estimate its row count without saving it from Excel.', 'Choose a chunk size comfortably below the destination limit.', 'Split the file with a CSV-aware tool so line breaks inside quoted fields are not mistaken for row boundaries.', 'Process the numbered chunks and retain the original as the source of truth.'],
    verify: ['The sum of data rows across chunks equals the source row count.', 'Each chunk begins with the same header exactly once.', 'No record is duplicated at a chunk boundary.', 'A quoted multiline value remains in one row.'],
    caution: 'Do not split a CSV with a plain text line counter when fields may contain embedded line breaks. Physical lines and CSV records are not always the same thing.',
    relatedArticles: ['split-large-csv-files', 'csv-file-size-limits'],
  },
  {
    slug: 'csv-duplicate-column-names',
    title: 'Fix Duplicate Column Names in a CSV',
    description: 'Find repeated CSV headers and rename them deterministically so databases, pandas, and import tools do not overwrite fields.',
    eyebrow: 'CSV header problem',
    toolSlug: 'csv-duplicate-columns',
    diagnosis: 'Duplicate headers are legal text but ambiguous table structure. A program selecting “status” cannot know which status column you mean, and some importers silently rename, overwrite, or ignore later occurrences.',
    causes: ['Two source tables were joined without namespacing their fields.', 'Blank headers were filled with the same placeholder.', 'A case-insensitive system treats ID and id as duplicates.', 'A spreadsheet copy-and-paste introduced a second column with the same label.'],
    example: { label: 'Deterministic header names', bad: 'id,status,status', good: 'id,order_status,payment_status' },
    fixSteps: ['Scan the header for exact and case-insensitive duplicates.', 'Decide names from the meaning of each column, not only its position.', 'Apply unique, stable names and document the mapping when another system consumes the file.', 'Run the duplicate-column check again before import.'],
    verify: ['Every header is non-empty and unique.', 'Names remain stable between recurring exports.', 'The downstream schema maps each field explicitly.', 'No data column was removed while renaming headers.'],
    caution: 'Automatic suffixes such as status_2 are structurally valid but may be too vague for a recurring pipeline. Prefer semantic names when the distinction is known.',
    relatedArticles: ['prepare-csv-for-pandas', 'diagnose-csv-file-errors'],
  },
  {
    slug: 'remove-blank-lines-from-csv',
    title: 'Remove Blank Lines from a CSV Without Losing Rows',
    description: 'Remove genuinely empty CSV records while preserving valid rows that contain blank fields or multiline quoted text.',
    eyebrow: 'CSV cleanup problem',
    toolSlug: 'remove-empty-rows',
    diagnosis: 'Blank records can cause imports to stop early or create empty database rows. But a row of delimiters may represent a valid record with empty fields, and a physical blank line can appear inside a quoted multiline value.',
    causes: ['Spreadsheet formatting extended beyond the real dataset before export.', 'Files were concatenated with extra separators between them.', 'A source system emitted empty records.', 'A naive cleanup script confused physical lines with parsed CSV rows.'],
    example: { label: 'Empty record versus empty fields', bad: 'Ada,active\n\nLin,active', good: 'Ada,active\nLin,active' },
    fixSteps: ['Parse the file as CSV before deciding which records are empty.', 'Choose whether “empty” means every field is blank or only a physically empty line.', 'Remove qualifying records and export a new copy.', 'Compare counts and inspect rows around each removal if the data is business-critical.'],
    verify: ['The removed-row count matches expectations.', 'Rows containing zero, false, or a valid empty optional field remain.', 'Multiline descriptions are unchanged.', 'The cleaned file imports to the final row.'],
    caution: 'Whitespace-only and delimiter-only rows may carry meaning in unusual exports. Define the rule before applying it to production data.',
    relatedArticles: ['how-to-clean-csv-data', 'diagnose-csv-file-errors'],
  },
  {
    slug: 'csv-formula-injection',
    title: 'Detect Formula Injection in CSV Files',
    description: 'Scan untrusted CSV values for spreadsheet formulas before opening the file in Excel or sharing it with colleagues.',
    eyebrow: 'Spreadsheet security check',
    toolSlug: 'csv-formula-scanner',
    diagnosis: 'A CSV cell beginning with =, +, -, or @ may be interpreted as a formula by spreadsheet software. In an untrusted export, that can turn ordinary-looking text into an active spreadsheet expression when someone opens the file.',
    causes: ['User-supplied text was exported without neutralising formula prefixes.', 'A data pipeline trusted values because CSV is a text format.', 'A legitimate formula was mixed into a file intended to contain values only.', 'A leading tab or whitespace concealed a formula marker from a simple check.'],
    example: { label: 'Potentially active value', bad: '=HYPERLINK("https://example.invalid","Open")', good: 'A reviewed, neutralised text value appropriate for the destination' },
    fixSteps: ['Do not open an untrusted file in a desktop spreadsheet first.', 'Scan it and review every flagged cell with its row and column context.', 'Determine whether each formula is expected, malicious, or simply a false positive such as a negative number.', 'Neutralise unsafe values according to the receiving application’s import rules, then scan the output again.'],
    verify: ['All flagged values have an explicit disposition.', 'Expected negative numbers and identifiers were not corrupted.', 'The destination displays risky-looking strings as text.', 'A second scan finds no unexplained formula cells.'],
    caution: 'No prefix rule is universally safe for every spreadsheet and importer. Treat scanning as triage, and test the neutralisation method in the exact destination application.',
    relatedArticles: ['diagnose-csv-file-errors', 'anonymize-csv-data'],
  },
  {
    slug: 'json-unexpected-token-error',
    title: 'Find an “Unexpected Token” JSON Error',
    description: 'Locate malformed JSON syntax, understand the reported position, and validate the corrected document before conversion.',
    eyebrow: 'JSON syntax problem',
    toolSlug: 'validate-json',
    diagnosis: 'Unexpected token is a general parser message: the parser found a character that cannot appear at the current position. The character named in the error is often where parsing finally failed, not where the original mistake began.',
    causes: ['A property name or string uses single quotes instead of double quotes.', 'A trailing comma appears before a closing bracket or brace.', 'A quote or closing brace is missing earlier in the document.', 'The input is JavaScript, NDJSON, or a server error page rather than one JSON value.'],
    example: { label: 'Strict JSON syntax', bad: "{'name': 'Ada',}", good: '{"name": "Ada"}' },
    fixSteps: ['Paste or load the exact response body into the JSON validator.', 'Go to the reported line and column, then inspect the preceding structure as well.', 'Correct one syntax error at a time and validate again.', 'Only convert or minify the document after it validates as one complete JSON value.'],
    verify: ['Validation completes without a syntax error.', 'Strings and property names use double quotes.', 'Array and object delimiters are balanced.', 'The root type is what the consuming tool expects.'],
    caution: 'Do not blindly replace every single quote with a double quote. Apostrophes inside text and escaped characters require context-aware parsing.',
    relatedArticles: ['convert-json-to-csv', 'csv-to-json'],
  },
  {
    slug: 'ndjson-vs-json-array',
    title: 'Convert NDJSON to a JSON Array or CSV',
    description: 'Recognise newline-delimited JSON, avoid the extra-data parse error, and convert one-object-per-line data properly.',
    eyebrow: 'JSON format mismatch',
    toolSlug: 'ndjson-to-csv',
    diagnosis: 'NDJSON puts one complete JSON value on each line. A standard JSON parser reads the first object cleanly, then stops with an extra-data error when it hits the next object. The file is usually valid; it just uses line-by-line JSON framing.',
    causes: ['A logging or streaming system exported JSON Lines.', 'A .json extension was used for an NDJSON file.', 'Multiple API responses were appended without surrounding array brackets.', 'A converter expects an array of objects but received independent records.'],
    example: { label: 'Record framing', bad: '{"id":1}\n{"id":2}', good: '[{"id":1},{"id":2}]' },
    fixSteps: ['Confirm that each non-empty line is valid JSON on its own.', 'Use the NDJSON converter rather than wrapping raw text with brackets manually.', 'Choose CSV when the records have a reasonably consistent object shape.', 'Review how nested objects and arrays were represented in the output.'],
    verify: ['The output record count equals the number of valid input lines.', 'No first or final record is missing.', 'Nested values use an intentional flattening strategy.', 'Invalid lines are reported rather than silently skipped.'],
    caution: 'Replacing every newline with a comma fails when JSON strings contain escaped content or when blank and malformed lines are present. Parse records individually.',
    relatedArticles: ['convert-csv-to-ndjson', 'convert-json-to-csv'],
  },
  {
    slug: 'csv-date-import-error',
    title: 'Fix CSV Date Format Import Errors',
    description: 'Standardise unambiguous dates and spot mixed date conventions before importing a CSV into a database, CRM, or spreadsheet.',
    eyebrow: 'Data type problem',
    toolSlug: 'standardize-dates',
    diagnosis: 'A value such as 03/04/2026 can mean March 4 or 3 April. Mixed date styles, invalid calendar dates, and timestamps without clear time zones make automated imports fail even when the CSV structure itself is fine.',
    causes: ['US and day-first date formats appear in the same column.', 'Spreadsheet serial numbers were exported alongside text dates.', 'Timestamps mix local time, UTC, and explicit offsets.', 'A destination requires ISO-style dates but the source uses display formatting.'],
    example: { label: 'Unambiguous date', bad: '03/04/26', good: '2026-04-03' },
    fixSteps: ['Profile each date column and identify the source convention before converting.', 'Separate values that cannot be interpreted confidently.', 'Convert valid dates to the exact format required by the destination; ISO 8601 works cleanly when supported.', 'Import a small sample before processing the complete dataset.'],
    verify: ['Known day/month examples resolve accurately.', 'Ambiguous or invalid dates stay untouched and need manual inspection.', 'Keep the original timestamp column if time matters; date standardisation outputs the UTC date only.', 'The destination shows the same dates after import.'],
    caution: 'Never infer an ambiguous column from a single value. Use known examples, locale, documentation, or source-system settings to establish the intended order.',
    relatedArticles: ['how-to-clean-csv-data', 'import-transactions-quickbooks'],
  },
  ...BATCH_TWO_PROBLEM_PAGES,
  ...BATCH_THREE_PROBLEM_PAGES,
  ...BATCH_FOUR_PROBLEM_PAGES,
  ...BATCH_FIVE_PROBLEM_PAGES,
];

export const PROBLEM_PAGES: ProblemPage[] = definitions.map(page => {
  const tool = getTool(page.toolSlug);
  const capability = tool && capabilities[tool.action];
  if (!capability) return page;
  return { ...page, fixSteps: [capability.details, ...page.fixSteps], caution: page.caution + ' HappyCSV: ' + capability.details };
});

export const getProblemPage = (slug: string) => PROBLEM_PAGES.find((page) => page.slug === slug);

export const getProblemPagesForTool = (toolSlug: string) => PROBLEM_PAGES.filter((page) => page.toolSlug === toolSlug);
