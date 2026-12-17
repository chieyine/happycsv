import type { Faq } from './tool-faqs';

/**
 * Extra questions for error-fix pages whose core content is short. Answers
 * explain the problem itself; they make no claims about tool settings, so they
 * stay true as the tools change.
 */
export const PROBLEM_PAGE_FAQS: Record<string, Faq[]> = {
  'validate-csv-before-import': [
    { question: 'What is the difference between a valid CSV and an importable CSV?', answer: 'A valid CSV parses cleanly: every row has the same number of fields and quotes are balanced. An importable CSV also meets the destination\'s rules, such as required columns, accepted codes, date formats and unique keys. Most failed imports are files that are valid but not importable.' },
    { question: 'How many rows should I test before importing the whole file?', answer: 'Import a small sample first, ideally including the oddest rows: the longest text, empty optional fields, special characters and the earliest and latest dates. If the destination has a dry-run or preview mode, use it on the full file before committing.' },
    { question: 'Why does my import fail on a row number that looks fine?', answer: 'Row numbers in error messages often count lines, not records. A quoted value containing a line break spans two lines, so the reported line can point below the real problem. Look a few rows above it for an unclosed quote.' },
  ],
  'csv-category-frequency-table': [
    { question: 'Should blank values appear in a frequency table?', answer: 'Yes, as their own row. Reporting blanks separately shows how much data is missing and stops percentages from silently being calculated on a smaller base than the full row count.' },
    { question: 'How do I count a cell that holds several selected options?', answer: 'Split the cell into one value per row (or one indicator column per option) before counting. The totals will then add up to more than the number of respondents, so report "share of respondents who chose X" rather than a share of all answers.' },
  ],
  'fix-invalid-csv-header-names': [
    { question: 'What makes a safe column name for databases and code?', answer: 'Lowercase letters, digits and underscores, starting with a letter, with no spaces or punctuation, and unique within the file. For example, "Customer E-mail (primary)" becomes customer_email_primary. Avoid reserved words such as order, group or date.' },
    { question: 'Should I keep the original header labels?', answer: 'Yes. Keep a two-column mapping from the original label to the cleaned name. It lets you trace a field back to its source report and rename it for people when you export results again.' },
  ],
  'generate-schema-from-csv': [
    { question: 'Why was my ID column inferred as a number?', answer: 'Inference only sees text that looks like digits. Identifiers such as account numbers, postcodes and phone numbers should be declared as text, because they can have leading zeros, exceed numeric precision and are never used in arithmetic.' },
    { question: 'How much data should schema inference look at?', answer: 'As much as practical, and at least a sample that includes old and new records from every source. Rare values such as "N/A" in a numeric column or a second date format often appear only far into a file.' },
  ],
  'parquet-to-csv-type-changes': [
    { question: 'Can I convert the CSV back to the same Parquet file?', answer: 'Not exactly. The CSV loses the column types, precision settings, time zones and nested structure, so converting back needs the original schema to be applied again. Keep the Parquet file as the source of truth.' },
    { question: 'How should nulls be written in the CSV?', answer: 'Decide on one rule and document it. A common choice is an empty field for null and a quoted empty string ("") for a genuine empty value, but many readers treat both the same, so check how the destination reads them.' },
  ],
  'csv-exact-duplicates-not-removed': [
    { question: 'How can I see why two rows are not treated as duplicates?', answer: 'Compare the two rows column by column in a text view rather than a spreadsheet. Trailing spaces, non-breaking spaces, different dash characters and hidden columns are invisible in a grid but obvious when the raw values sit side by side.' },
    { question: 'Should I deduplicate on all columns or on a key?', answer: 'Use all columns to remove accidental repeated exports. Use a key column, such as email or order ID, when the same record may appear with small differences and you want to keep one per key; decide first which copy should win.' },
  ],
  'csv-column-mixed-data-types': [
    { question: 'Why does an import treat my numeric column as text?', answer: 'Many importers guess a column\'s type from the first rows. One later value such as "N/A", "1,200.00" or "12 kg" can make the whole column text, or fail the import, depending on the tool.' },
    { question: 'How do I fix a column with mixed types?', answer: 'List the distinct patterns in the column, decide which one is correct, and convert or flag the rest. Move notes and error labels into a separate column instead of leaving them inside numbers.' },
  ],
  'csv-to-excel-leading-zeros': [
    { question: 'Why does Excel remove leading zeros when I open a CSV?', answer: 'A CSV has no cell types, so Excel guesses. Anything that looks like a number, such as 00127, is stored as the number 127. Opening the file through Excel\'s import tools and setting that column to Text keeps the zeros.' },
    { question: 'Why do long numbers turn into 1.23E+15 in Excel?', answer: 'Excel keeps only 15 significant digits for numbers and shows long ones in scientific notation. Card numbers, long IDs and barcodes must be stored as text, or the trailing digits are permanently replaced with zeros.' },
  ],
  'csv-missing-values-report': [
    { question: 'What counts as a missing value in a CSV?', answer: 'An empty field is the obvious case, but files also use markers such as NA, N/A, null, -, 0 or 9999. Agree which markers mean "missing" for each column before measuring, or the report will undercount gaps.' },
    { question: 'Is it safe to delete rows with missing values?', answer: 'Only if the gaps are random and few. When missing values cluster in one group, period or region, deleting those rows biases every result that follows. Report the pattern first.' },
  ],
  'csv-correlation-misleading': [
    { question: 'What correlation value counts as strong?', answer: 'There is no universal cut-off; it depends on the field and the data. A coefficient also says nothing about the size of the effect, and a high value on a few dozen rows can easily be chance. Look at the scatter plot as well as the number.' },
    { question: 'Pearson or Spearman correlation?', answer: 'Pearson measures straight-line relationships and is sensitive to outliers. Spearman uses ranks, so it handles curved but steadily rising or falling relationships and is less affected by extreme values.' },
  ],
  'nested-json-to-csv': [
    { question: 'What does "flattening" JSON mean?', answer: 'Turning nested fields into columns with path-style names. For example, {"address": {"city": "Lagos"}} becomes a column called address.city. Arrays need a separate rule: keep them as text in one cell, or create one row per item.' },
    { question: 'Why do my totals double after converting JSON with arrays?', answer: 'Expanding an array into rows repeats the parent record\'s values on every row. Summing a parent field, such as an order total, across those rows counts it once per item. Sum only at the level the value belongs to.' },
  ],
  'anonymize-personal-data-csv': [
    { question: 'What is the difference between anonymised and pseudonymised data?', answer: 'Pseudonymised data replaces identifiers with codes or hashes but can still be linked back to a person by someone with extra information. Anonymised data cannot reasonably be linked back at all. Most "anonymised" exports are actually pseudonymised.' },
    { question: 'Which columns can identify someone besides name and email?', answer: 'Exact birth dates, full postcodes, job titles in small organisations, rare diagnoses, precise locations and free-text notes. Combinations matter most: a postcode, birth date and gender together are often unique.' },
  ],
  'merge-csv-header-mismatch': [
    { question: 'What happens when merged files have different headers?', answer: 'Columns that do not match end up as separate columns, with blanks in the rows from files that lacked them. The data is not lost, but one field can be split across two half-empty columns.' },
    { question: 'Does column order matter when merging CSV files?', answer: 'Not when headers are matched by name. It matters a lot when files are appended by position, because a different order silently puts values under the wrong header. Match by header name whenever the files have headers.' },
  ],
  'redact-emails-phones-from-csv': [
    { question: 'What should replace a redacted value?', answer: 'A fixed marker such as [REDACTED-EMAIL] keeps the text readable and shows what was removed. If records still need to be matched later, a consistent token per value works better, but treat that as pseudonymised data rather than anonymous.' },
    { question: 'How do I check that redaction did not miss anything?', answer: 'Search the output for the characters that identify the pattern, such as @ for emails and long runs of digits for phone numbers, and read a random sample of free-text cells by hand. Notes fields are where most misses hide.' },
  ],
  'extract-unique-values-csv-column': [
    { question: 'Should unique values be case-sensitive?', answer: 'For categories and labels, usually not: "Active" and "active" mean the same thing. For identifiers, codes and passwords, case can matter. Decide per column before extracting, and trim surrounding spaces in either case.' },
    { question: 'How do I find near-duplicate categories?', answer: 'Sort the unique list alphabetically and read it: variants such as "N. Ireland" and "Northern Ireland" or "Ltd" and "Limited" often sit next to each other. A fuzzy-matching tool can flag similar spellings for review.' },
  ],
  'excel-to-csv-multiple-sheets': [
    { question: 'Can one CSV file hold several Excel sheets?', answer: 'No. A CSV is a single table. You either export one CSV per sheet, or combine sheets that share the same columns into one table, usually with an extra column recording which sheet each row came from.' },
    { question: 'Will formulas survive the conversion to CSV?', answer: 'Only their current calculated values are written, not the formulas. Recalculate the workbook before converting, and check that error values such as #REF! or #N/A are not exported as data.' },
  ],
  'hash-csv-identifiers-for-matching': [
    { question: 'Why do the same emails produce different hashes in two files?', answer: 'Any difference in the input changes the hash completely: capital letters, a trailing space or a different phone format. Both sides must apply the same normalisation, such as lowercasing and trimming, before hashing.' },
    { question: 'Which hashing algorithm should I use?', answer: 'Use SHA-256 or stronger, and the same algorithm on both sides. Avoid MD5 and SHA-1 for anything sensitive. For predictable values such as emails, a keyed hash (HMAC) with a shared secret resists guessing far better than a plain hash.' },
  ],
  'remove-person-records-from-csv': [
    { question: 'How do I find every record that belongs to one person?', answer: 'Search on every identifier you hold for them: names and spelling variants, all email addresses, phone numbers in different formats, and internal account or customer IDs. Then follow those IDs into related exports such as orders or support tickets.' },
    { question: 'Should I delete the records or replace them?', answer: 'It depends on your legal obligations. Some records, such as invoices, may have to be kept for a set period, in which case removing or masking the personal fields can be the right approach. Record what was removed and why.' },
  ],
};
