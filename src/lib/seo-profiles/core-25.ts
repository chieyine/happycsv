import type { ToolSeoProfile } from './types';

export const CORE_25_PROFILES: Record<string, ToolSeoProfile> = {
  'csv-to-excel': {
    seoTitle: 'CSV to Excel Converter - Free Online .xlsx (No Upload) | HappyCSV',
    h1Title: 'CSV to Excel Converter',
    metaDescription:
      'Convert CSV to Excel (.xlsx) right inside your browser with zero uploads. Supports UTF-8, GB18030, and Windows-1252 encoding, custom sheet names, auto-fit columns, and intact leading zeros.',
    bestFor:
      'Turning raw CSV exports into proper .xlsx workbooks without letting Excel strip leading zeros from phone numbers, ZIP codes, or stock SKUs.',
    howToHeading: 'How to convert CSV to Excel (.xlsx)',
    howToSteps: [
      'Drop one CSV file (or up to 50 CSVs for batch ZIP download) into the workspace above.',
      'Pick the matching source encoding (UTF-8, GB18030/GBK, Windows-1252, Shift-JIS, EUC-KR, or UTF-16LE), set your sheet name, and leave auto-fit column widths ticked.',
      'Click Process privately and save your .xlsx workbook straight to your device.',
    ],
    whyPoints: [
      'Stores CSV cells as text inside the .xlsx file so leading zeros in phone numbers, postal codes, and account IDs do not vanish.',
      'Handles international character sets cleanly, including UTF-8, GB18030/GBK, Windows-1252, and Shift-JIS.',
      'Sizes columns automatically and prefixes formula-like cell values to block unwanted spreadsheet execution.',
      'Runs locally inside a browser Web Worker for up to 100 MB per CSV or 50 files together in batch mode.',
    ],
    faqs: [
      {
        question: 'How do I convert a CSV to Excel without losing leading zeros?',
        answer:
          'When you double-click a CSV directly in Excel, a value like "00123" gets turned into 123. HappyCSV writes values as text inside an .xlsx workbook so leading zeros, SKUs, and long reference numbers stay intact.',
      },
      {
        question: 'Does this converter handle Chinese, accents, or Windows-1252 CSV files?',
        answer:
          'Yes. Choose the source encoding (UTF-8, GB18030/GBK, Windows-1252, ISO-8859-1, Shift-JIS, EUC-KR, or UTF-16LE) before converting so non-English characters decode properly.',
      },
      {
        question: 'Can I convert several CSV files to Excel in one go?',
        answer:
          'Yes. Drop up to 50 CSV files (500 MB combined) and HappyCSV converts each file to its own .xlsx workbook packed inside one ZIP download.',
      },
      {
        question: 'Are my CSV files uploaded to any server?',
        answer:
          'No. SheetJS runs inside a Web Worker on your own machine, so client records and finance sheets never leave your browser.',
      },
    ],
  },
  'excel-to-csv': {
    seoTitle: 'Convert Excel to CSV (.xlsx & .xls) Online Free | HappyCSV',
    h1Title: 'Excel to CSV Converter (.xlsx & .xls)',
    metaDescription:
      'Convert .xlsx and legacy .xls Excel files to clean CSV inside your browser. Pick one sheet, split all tabs to a ZIP, or merge sheets with an optional UTF-8 BOM.',
    bestFor:
      'Pulling clean, import-ready CSV data out of modern .xlsx or older .xls Excel workbooks without needing Microsoft Office installed.',
    howToHeading: 'How to convert Excel (.xlsx or .xls) to CSV',
    howToSteps: [
      'Upload an .xlsx or legacy .xls workbook (or up to 50 workbooks in batch mode using the selected or first sheet).',
      'Choose whether to export the selected sheet only, save every sheet into a ZIP, or merge all sheets with a _SHEET column.',
      'Tick the UTF-8 BOM option if anyone will double-click the CSV in Windows Excel, then download the result.',
    ],
    whyPoints: [
      'Works with both modern .xlsx and older .xls (Excel 97-2003) workbooks up to 20 MB per file.',
      'Gives you three clean modes: Selected Sheet Only, All Sheets (ZIP), or Merge All Sheets with a _SHEET source column.',
      'Optional UTF-8 Byte Order Mark keeps accented letters, currency signs, and CJK text readable in Windows Excel.',
      'Checks ZIP structure limits before reading anything and completes everything locally on your device.',
    ],
    faqs: [
      {
        question: 'How do I convert an older .xls Excel file to CSV?',
        answer:
          'Drop your legacy .xls file directly into the converter above. HappyCSV reads both .xls (Excel 97-2003) and modern .xlsx files locally in your browser and exports clean standard CSV.',
      },
      {
        question: 'How do I convert an Excel file that has multiple sheets?',
        answer:
          'Choose "All Sheets (ZIP)" to get one CSV file per tab, or choose "Merge All Sheets" to pack every tab into a single CSV with a _SHEET column.',
      },
      {
        question: 'Why does Windows Excel scatter weird symbols when I open a CSV?',
        answer:
          'Windows Excel assumes legacy ANSI encoding when a CSV has no UTF-8 BOM. Tick "Add UTF-8 BOM for Windows Excel" before converting so accents and special characters display properly.',
      },
    ],
  },
  'merge-csv': {
    seoTitle: 'Merge CSV Files Online - Combine Multiple CSVs Free | HappyCSV',
    h1Title: 'Merge CSV Files',
    metaDescription:
      'Combine up to 50 CSV or Excel files into one master CSV in your browser. Drag to reorder files, align mismatched headers automatically, and optionally include a UTF-8 BOM.',
    bestFor:
      'Stacking weekly reports, CRM exports, or regional sales files into one clean master sheet even when column order differs.',
    howToHeading: 'How to merge CSV files together',
    howToSteps: [
      'Drop between 2 and 50 CSV or Excel (.xlsx/.xls) files (up to 500 MB combined) into the workspace.',
      'Drag the queued files into the exact order you want rows combined, and tick UTF-8 BOM if the output will open in Windows Excel.',
      'Click Process privately to download your combined happy_merged.csv file.',
    ],
    whyPoints: [
      'Lines up columns by header name across files even when columns appear in different positions or some files omit a column.',
      'Accepts both CSV and Excel spreadsheets in one mixed queue of up to 50 files.',
      'Optional UTF-8 BOM keeps Excel imports smooth on Windows machines.',
      'Runs inside your browser so customer lists and sales exports stay on your own computer.',
    ],
    faqs: [
      {
        question: 'What happens if my CSV files do not have identical columns?',
        answer:
          'HappyCSV matches values by header name rather than column index and creates a combined header row containing every column seen across your files, leaving blanks where a file had no value.',
      },
      {
        question: 'How many files can I combine at one time?',
        answer:
          'You can merge up to 50 CSV or Excel files per run, up to 500 MB combined size and the 250,000-row / 128 MB output cap.',
      },
      {
        question: 'Does the order of uploaded files matter?',
        answer:
          'Yes. Rows are stacked in the queue order shown before processing, and you can drag files up or down before clicking Process privately.',
      },
    ],
  },
  'compare-files': {
    seoTitle: 'Compare Two CSV Files Online - Find Row Differences Free | HappyCSV',
    h1Title: 'Compare Two CSV Files',
    metaDescription:
      'Compare two CSV or Excel files right inside your browser. Spot added, removed, or unchanged rows even when columns are reordered, and export a clear _DIFF report.',
    bestFor:
      'Checking what changed between yesterday’s stock export and today’s update before uploading changes into a database or store.',
    howToHeading: 'How to compare two CSV files',
    howToSteps: [
      'Drop two files (CSV or Excel .xlsx/.xls) into the workspace. File 1 is the baseline and File 2 is compared against it.',
      'Reorder the queue if needed so your older reference file sits first.',
      'Click Process privately to download a comparison CSV with a _DIFF column marking rows unique to File 1 or File 2.',
    ],
    whyPoints: [
      'Compares rows by header name rather than raw line text, so shuffled columns do not trigger false mismatches.',
      'Handles up to 250,000 rows across both files without sending company exports to an external server.',
      'Creates a reviewable _DIFF report ready to filter in Excel, Google Sheets, or LibreOffice Calc.',
    ],
    faqs: [
      {
        question: 'Will reordered columns break the CSV comparison?',
        answer:
          'No. HappyCSV matches fields by header name across both files, so moving Column B to Column D will not mark identical records as different.',
      },
      {
        question: 'Can I compare an Excel file directly against a CSV file?',
        answer:
          'Yes. Both CSV and Excel (.xlsx/.xls) files are accepted in the comparison queue.',
      },
      {
        question: 'What does the downloaded _DIFF column show?',
        answer:
          'Rows that only exist in File 1 or File 2 are clearly tagged in _DIFF along with the union of headers from both files.',
      },
    ],
  },
  'csv-to-json': {
    seoTitle: 'CSV to JSON Converter Online - Free Local Export | HappyCSV',
    h1Title: 'CSV to JSON Converter',
    metaDescription:
      'Convert CSV spreadsheets to structured JSON arrays inside your browser. Preview parsed records and convert up to 50 CSV files in batch mode with zero uploads.',
    bestFor:
      'Preparing spreadsheet tables for web APIs, seed scripts, Postman collections, and frontend test fixtures.',
    howToHeading: 'How to convert CSV to JSON',
    howToSteps: [
      'Drop one CSV file (or up to 50 CSVs for batch ZIP download) into the tool.',
      'Inspect the table preview to verify headers and row values look clean.',
      'Click Process privately to download formatted .json output.',
    ],
    whyPoints: [
      'Maps CSV header names straight into JSON object keys on every row.',
      'Batch mode converts up to 50 CSV files into individual .json files inside one ZIP archive.',
      'Processes everything locally in a Web Worker so API credentials or user records stay on your computer.',
    ],
    faqs: [
      {
        question: 'What JSON structure does HappyCSV generate?',
        answer:
          'Each CSV row becomes a JSON object keyed by your header row, packaged inside a top-level JSON array.',
      },
      {
        question: 'What if I want one JSON object per line for logs or BigQuery?',
        answer:
          'Use our CSV to NDJSON tool if your pipeline expects newline-delimited JSON instead of a single JSON array.',
      },
    ],
  },
  'json-to-csv': {
    seoTitle: 'JSON to CSV Converter Online - Flatten Arrays & Objects | HappyCSV',
    h1Title: 'JSON to CSV Converter',
    metaDescription:
      'Convert nested JSON objects and arrays to clean CSV inside your browser. Choose whether to stringify nested arrays or explode array items into separate rows.',
    bestFor:
      'Turning REST API responses, webhook payloads, and NoSQL exports into flat spreadsheets for non-technical teammates.',
    howToHeading: 'How to convert JSON to CSV',
    howToSteps: [
      'Upload or paste a JSON file containing an array of objects (or up to 50 JSON files in batch mode).',
      'Pick whether nested arrays should be kept as compact JSON text or exploded into separate CSV rows.',
      'Click Process privately and download your flattened CSV file.',
    ],
    whyPoints: [
      'Flattens nested object properties cleanly into dotted header columns automatically.',
      'Lets you choose between compact stringified arrays and row explosion with array index tracking.',
      'Protects against prototype-pollution keys and handles batch ZIP conversion locally.',
    ],
    faqs: [
      {
        question: 'How does HappyCSV handle nested JSON objects?',
        answer:
          'Nested keys are flattened using dot notation (for example user.address.city) so deep JSON objects fit cleanly in flat CSV columns.',
      },
      {
        question: 'When should I explode arrays instead of stringifying them?',
        answer:
          'Choose explode when each item in an array (like order line items or tags) should become its own spreadsheet row with an index column.',
      },
    ],
  },
  'csv-to-pdf': {
    seoTitle: 'CSV to PDF Converter Online - Printable ASCII Text Report | HappyCSV',
    h1Title: 'CSV to PDF Converter',
    metaDescription:
      'Export CSV rows to a clean, printable plain-text PDF report right inside your browser (up to 200 ASCII pages) with zero server uploads.',
    bestFor:
      'Quickly sharing simple ASCII CSV summaries as read-only PDF handouts when the reader only needs plain text.',
    howToHeading: 'How to export CSV to a text PDF',
    howToSteps: [
      'Upload or paste a CSV containing standard ASCII text.',
      'Preview the first rows to confirm column headers and values look right.',
      'Click Process privately to generate and download your multi-page .pdf report.',
    ],
    whyPoints: [
      'Builds a valid multi-page PDF locally in your browser with automatic pagination up to 200 pages.',
      'Rejects non-ASCII characters explicitly instead of silently mangling names or symbols.',
      'For styled tables, CJK characters, or accents, pair straight into CSV to Excel instead.',
    ],
    faqs: [
      {
        question: 'Why does CSV to PDF stop on accented or non-ASCII text?',
        answer:
          'The built-in PDF generator writes standard ASCII text streams cleanly up to 200 pages so no characters turn into hidden garbage. For international text or styled grids, convert to .xlsx with CSV to Excel.',
      },
      {
        question: 'Is there a page limit on generated PDFs?',
        answer:
          'Yes, exports stop cleanly at 200 pages so massive CSV dumps do not lock up browser memory.',
      },
    ],
  },
  'tsv-to-csv': {
    seoTitle: 'TSV to CSV Converter Online - Tab-Delimited to Comma CSV | HappyCSV',
    h1Title: 'TSV to CSV Converter',
    metaDescription:
      'Convert tab-separated values (.tsv or .txt) into standard comma-separated CSV right inside your browser. Properly quotes commas and supports batch ZIP conversion.',
    bestFor:
      'Turning database CLI dumps, bioinformatics files, or copy-pasted spreadsheet blocks into proper RFC-4180 CSV files.',
    howToHeading: 'How to convert TSV to CSV',
    howToSteps: [
      'Drop or paste your .tsv or tab-separated .txt data (or up to 50 files for batch mode).',
      'Click Process privately to convert tab delimiters to properly quoted commas.',
      'Download your standard .csv file ready for Excel, Google Sheets, or database import.',
    ],
    whyPoints: [
      'Automatically wraps cells containing commas, quotes, or line breaks in standard CSV quotes.',
      'Supports up to 50 TSV files per run in batch ZIP mode.',
      'Runs completely offline-ready inside your browser Web Worker.',
    ],
    faqs: [
      {
        question: 'What happens if a TSV cell already contains a comma?',
        answer:
          'HappyCSV wraps that cell in double quotes in the output CSV so Excel and parsers do not split it into an extra column.',
      },
      {
        question: 'Can I paste tab-separated rows copied from Excel or Google Sheets?',
        answer:
          'Yes. Switch to the Paste text tab above the dropzone, paste your copied spreadsheet rows, and convert them straight to .csv.',
      },
    ],
  },
  'xml-to-csv': {
    seoTitle: 'XML to CSV Converter - Keep Attributes & Nested Fields | HappyCSV',
    h1Title: 'XML to CSV Converter',
    metaDescription:
      'Parse structured XML records into clean CSV spreadsheets inside your browser. Preserves attributes as @ columns while blocking unsafe DTD entities.',
    bestFor:
      'Pulling RSS feeds, product XML catalogues, and legacy SOAP exports into spreadsheets for audit and filtering.',
    howToHeading: 'How to convert XML to CSV',
    howToSteps: [
      'Upload or paste an XML file (up to 20 MB) with a single root element containing repeating record tags.',
      'Click Process privately to flatten child tags and XML attributes into columns.',
      'Download the structured .csv file.',
    ],
    whyPoints: [
      'Preserves XML element attributes as clean @attribute columns rather than dropping metadata.',
      'Rejects external DTDs and entity declarations automatically to keep local parsing safe.',
      'Runs 100% client-side with zero uploads.',
    ],
    faqs: [
      {
        question: 'How are XML attributes represented in the CSV?',
        answer:
          'Attributes on record elements are exported as columns prefixed with @ (for example @id or @currency).',
      },
      {
        question: 'Why are XML files with DTD or <!ENTITY> declarations rejected?',
        answer:
          'Blocking DTD and entity expansion prevents XML entity-expansion attacks inside your browser.',
      },
    ],
  },
  'vcf-to-csv': {
    seoTitle: 'VCF to CSV Converter Online - Export vCard Contacts to CSV | HappyCSV',
    h1Title: 'VCF to CSV Converter',
    metaDescription:
      'Convert UTF-8 vCard (.vcf) contact exports from iPhone, iCloud, Android, or Outlook into a tidy CSV spreadsheet right inside your browser.',
    bestFor:
      'Cleaning up phone backups, auditing duplicate contacts in Excel, or moving address books into HubSpot or Mailchimp.',
    howToHeading: 'How to convert VCF vCards to CSV',
    howToSteps: [
      'Upload or paste your .vcf address book export (up to 20 MB).',
      'Click Process privately to extract names, phones, emails, organisations, and repeated properties.',
      'Download the CSV and clean duplicates or format columns straight away.',
    ],
    whyPoints: [
      'Keeps repeated phone numbers, emails, and vCard parameters in separate numbered columns so nothing gets overwritten.',
      'Preserves original vCard detail alongside convenient spreadsheet columns.',
      'Keeps private phone numbers and personal contacts strictly on your own device.',
    ],
    faqs: [
      {
        question: 'Will multiple phone numbers or emails on one contact be kept?',
        answer:
          'Yes. Repeated vCard properties are expanded into distinct numbered columns instead of throwing away secondary numbers.',
      },
      {
        question: 'Can I turn a cleaned CSV back into a .vcf file afterwards?',
        answer:
          'Yes. After cleaning duplicates or editing rows, continue straight into CSV to VCF to export a fresh vCard file.',
      },
    ],
  },
  'csv-to-vcf': {
    seoTitle: 'CSV to VCF Converter Online - Spreadsheet Contacts to vCard | HappyCSV',
    h1Title: 'CSV to VCF Converter',
    metaDescription:
      'Convert CSV contact lists into standard vCard 3.0 or 4.0 (.vcf) files for iPhone, iCloud, Android, and Outlook. Auto-detects contact columns in your browser.',
    bestFor:
      'Importing company directories, event attendees, or CRM exports into Apple Contacts, Google Contacts, or phone handsets.',
    howToHeading: 'How to convert CSV contacts to VCF (vCard)',
    howToSteps: [
      'Upload or paste your CSV contact list (up to 100 MB).',
      'Verify or adjust the auto-detected mapping (Name, Phone, Email, Organisation) and choose vCard 3.0 or 4.0.',
      'Click Process privately to download your .vcf file ready to import.',
    ],
    whyPoints: [
      'Auto-detects common contact headers while letting you remap any column manually before exporting.',
      'Supports both vCard 3.0 (widest compatibility with iOS/Outlook) and vCard 4.0.',
      'Processes sensitive employee and client phone numbers strictly inside your browser.',
    ],
    faqs: [
      {
        question: 'Should I choose vCard 3.0 or 4.0?',
        answer:
          'Pick vCard 3.0 if you are importing into iPhone, iCloud, or Outlook for maximum compatibility. Use vCard 4.0 only when a modern target system asks for it.',
      },
      {
        question: 'What if my CSV headers are named differently (e.g. GSM or Mobile)?',
        answer:
          'HappyCSV matches common aliases automatically and lets you change every field mapping manually before generating the .vcf file.',
      },
    ],
  },
  'csv-to-sql': {
    seoTitle: 'CSV to SQL Converter - Generate INSERT Statements Free | HappyCSV',
    h1Title: 'CSV to SQL Converter',
    metaDescription:
      'Turn any CSV spreadsheet into properly escaped SQL INSERT statements inside your browser. Choose ANSI SQL, PostgreSQL, MySQL, SQLite, or SQL Server.',
    bestFor:
      'Seeding local dev databases, building migration scripts, and generating safe INSERT batches without writing one-off Python scripts.',
    howToHeading: 'How to generate SQL INSERT queries from CSV',
    howToSteps: [
      'Upload or paste a CSV file (or up to 50 CSVs for batch ZIP export).',
      'Enter the target SQL table name and choose your dialect (ANSI, PostgreSQL, MySQL, SQLite, or SQL Server).',
      'Click Process privately to download your .sql script.',
    ],
    whyPoints: [
      'Escapes quotes and identifiers properly per SQL dialect.',
      'Lets you generate DDL schemas separately with SQL CREATE TABLE or SQLite scripts with CSV to SQLite.',
      'Keeps proprietary production tables completely off third-party servers.',
    ],
    faqs: [
      {
        question: 'Which SQL dialects are supported?',
        answer:
          'You can generate INSERT statements formatted for ANSI SQL, PostgreSQL, MySQL, SQLite, and SQL Server.',
      },
      {
        question: 'Can I generate the CREATE TABLE definition as well?',
        answer:
          'Yes. Use CSV to SQLite for a combined SQLite script or SQL CREATE TABLE to infer column types and DDL first.',
      },
    ],
  },
  'split-large-file': {
    seoTitle: 'Split Large CSV Files Online - Divide by Row Count Free | HappyCSV',
    h1Title: 'Split Large CSV Files',
    metaDescription:
      'Break oversized CSV files (up to 100 MB) into smaller Excel-safe chunks by row count right inside your browser. Repeats the header row in every split file.',
    bestFor:
      'Breaking huge warehouse or CRM dumps into smaller files that CRM importers and Excel can open without crashing.',
    howToHeading: 'How to split a large CSV by row count',
    howToSteps: [
      'Drop your large CSV file (up to 100 MB or 250,000 rows) into the workspace.',
      'Set the number of data rows per chunk (for example 1,000 or 50,000 rows).',
      'Click Process privately to download all parts inside one clean ZIP archive.',
    ],
    whyPoints: [
      'Copies your header row cleanly into every single output chunk automatically.',
      'Streams parsing inside a Web Worker so large files stay responsive without locking up your tab.',
      'Ideal when HubSpot, Salesforce, Shopify, or Excel hits an upload size limit.',
    ],
    faqs: [
      {
        question: 'Will each split CSV keep the original column headers?',
        answer:
          'Yes. Every chunk starts with the exact header row from your source file so each piece can be imported independently.',
      },
      {
        question: 'What is the largest CSV I can split here?',
        answer:
          'HappyCSV handles CSV files up to 100 MB and 250,000 rows inside browser memory, packed into a ZIP up to 128 MB.',
      },
    ],
  },
  'remove-duplicates': {
    seoTitle: 'Remove Duplicate Rows from CSV Online - Free Deduplicator | HappyCSV',
    h1Title: 'Remove Duplicate Rows from CSV',
    metaDescription:
      'Delete exact duplicate rows across a whole CSV or by a specific key column inside your browser. Clean mailing lists and exports in one go with zero uploads.',
    bestFor:
      'Cleaning repeated leads, orders, or customer records before importing into HubSpot, Mailchimp, or accounting software.',
    howToHeading: 'How to remove duplicate rows from a CSV',
    howToSteps: [
      'Upload or paste a CSV file (or up to 50 CSVs in batch mode).',
      'Leave key column blank to deduplicate exact full rows, or select a specific column (like Email or ID) to keep the first occurrence per key.',
      'Click Process privately to download your clean deduplicated CSV.',
    ],
    whyPoints: [
      'Supports full-row deduplication as well as single-column deduplication (e.g. unique by Email or SKU).',
      'Works across batches of up to 50 CSV files packaged in one ZIP.',
      'Runs offline-ready inside your browser so contact lists stay private.',
    ],
    faqs: [
      {
        question: 'When a key column has duplicates, which row is kept?',
        answer:
          'The first matching row encountered from top to bottom is kept and later duplicates are removed.',
      },
      {
        question: 'What if names have slight typos rather than exact matches?',
        answer:
          'Run Fuzzy Duplicate Finder afterwards to flag near-matching names or addresses for manual review.',
      },
    ],
  },
  'csv-viewer': {
    seoTitle: 'Online CSV Viewer - Open, Inspect & Search CSV Privately | HappyCSV',
    h1Title: 'Online CSV Viewer',
    metaDescription:
      'Open and search the first 500 rows of any CSV file right inside your browser with zero uploads. Check column alignment, quotes, and values before opening Excel.',
    bestFor:
      'Inspecting raw CSV exports safely before trusting them—without Excel reformatting your dates, phone numbers, or IDs.',
    howToHeading: 'How to inspect a CSV file online',
    howToSteps: [
      'Drop or paste any CSV file (up to 100 MB) into the viewer.',
      'Browse the interactive table preview, search across the first 500 rows, or switch tabs to Summary and Quality checks.',
      'Save a clean copy or send the file straight into another HappyCSV tool if it needs edits.',
    ],
    whyPoints: [
      'Shows raw values clearly without stripping leading zeros or guessing date formats like desktop spreadsheets do.',
      'Includes Summary statistics and Quality checks alongside the 500-row searchable preview.',
      'Loads locally inside your browser so confidential data never travels over the network.',
    ],
    faqs: [
      {
        question: 'Does CSV Viewer alter my numbers or leading zeros?',
        answer:
          'No. Values are displayed straight from the parsed CSV text without Excel-style type coercion.',
      },
      {
        question: 'Can I edit cells directly after viewing them?',
        answer:
          'Yes. Click the Edit tab inside the workspace or jump into CSV Editor to modify cells and save an updated file.',
      },
    ],
  },
  'csv-editor': {
    seoTitle: 'Online CSV Editor - Edit Cells & Download CSV Free | HappyCSV',
    h1Title: 'Online CSV Editor',
    metaDescription:
      'Edit CSV headers and cells cleanly in a spreadsheet grid right inside your browser. Review changes, prevent formula injection, and download an updated CSV.',
    bestFor:
      'Making quick manual fixes to small or medium exports before uploading to Shopify, WooCommerce, or your CRM.',
    howToHeading: 'How to edit a CSV file in your browser',
    howToSteps: [
      'Upload or paste your CSV file to open the editable table view.',
      'Update cell values directly in the grid and apply your pending edits.',
      'Click Process privately to download the updated CSV (with optional further transforms).',
    ],
    whyPoints: [
      'Edits cells cleanly in memory without auto-converting phone numbers, SKUs, or dates.',
      'Lets you run quality checks or column profiling in adjacent tabs before downloading.',
      'Writes standard quoted CSV output on your local device.',
    ],
    faqs: [
      {
        question: 'Do I have to apply edits before clicking Process?',
        answer:
          'Yes. Click Apply edits inside the editor tab first so your changes are committed into the active workspace file before exporting.',
      },
      {
        question: 'Can I build a brand-new small CSV from scratch without uploading anything?',
        answer:
          'Yes. Switch to the Paste text tab to enter raw lines directly, or use the interactive table builder in our How to Create a CSV File guide.',
      },
    ],
  },
  'find-replace': {
    seoTitle: 'CSV Find and Replace Online - Bulk Update Cells Free | HappyCSV',
    h1Title: 'CSV Find & Replace',
    metaDescription:
      'Search and replace text across CSV data cells inside your browser while leaving header names untouched. Supports batch processing up to 50 files.',
    bestFor:
      'Replacing old domain names, outdated status labels, or stray prefixes across exports before importing.',
    howToHeading: 'How to bulk find and replace text in a CSV',
    howToSteps: [
      'Upload or paste your CSV file (or up to 50 CSVs for batch replacement).',
      'Type the text to find and the replacement string (header names remain safe by default).',
      'Click Process privately to download your updated CSV.',
    ],
    whyPoints: [
      'Protects header names from accidental edits while updating matching cell text.',
      'Supports batch processing of up to 50 CSV files packed in one ZIP.',
      'Pairs cleanly with Regex Find & Replace when you need pattern-based matching.',
    ],
    faqs: [
      {
        question: 'Does Find & Replace modify my column headers?',
        answer:
          'No. Standard Find & Replace updates data rows only so column mappings in downstream imports stay intact.',
      },
      {
        question: 'Can I use regular expressions instead of plain text?',
        answer:
          'Yes. Use our Regex Find & Replace tool whenever you need pattern matching on files up to 2 MB.',
      },
    ],
  },
  'fix-encoding': {
    seoTitle: 'Fix CSV Encoding Online - Repair Garbled Text to UTF-8 | HappyCSV',
    h1Title: 'Fix CSV Encoding (To UTF-8)',
    metaDescription:
      'Fix mojibake and broken accents (such as Ã© instead of é) by converting Windows-1252, Latin-1, GB18030, Shift-JIS, or EUC-KR CSVs to clean UTF-8.',
    bestFor:
      'Rescuing CSVs exported from legacy Windows accounting apps or regional software that look mangled in modern tools.',
    howToHeading: 'How to fix broken CSV character encoding',
    howToSteps: [
      'Upload the CSV showing garbled accents or characters (up to 100 MB).',
      'Select the original source encoding used when the file was created (such as Windows-1252, ISO-8859-1, GB18030, or Shift-JIS).',
      'Click Process privately to download a properly encoded UTF-8 CSV.',
    ],
    whyPoints: [
      'Re-decodes raw file bytes from legacy regional encodings directly into clean UTF-8.',
      'Fixes broken currency symbols, accented names, and Asian scripts without manual editing.',
      'Runs completely inside your browser so sensitive records never leave your machine.',
    ],
    faqs: [
      {
        question: 'Why does my CSV show symbols like Ã© or Â£ instead of é or £?',
        answer:
          'That happens when a file saved in Windows-1252 or ISO-8859-1 (or double-decoded UTF-8) is read with the wrong encoding. Selecting the matching source encoding converts it cleanly to UTF-8.',
      },
      {
        question: 'Will Excel on Windows read the repaired UTF-8 file properly?',
        answer:
          'For best results when double-clicking on Windows Excel, convert the repaired UTF-8 CSV straight into an .xlsx file via CSV to Excel or add a UTF-8 BOM.',
      },
    ],
  },
  'repair-csv': {
    seoTitle: 'Repair Broken CSV Files Online - Fix Uneven Columns | HappyCSV',
    h1Title: 'Repair Broken CSV Files',
    metaDescription:
      'Normalise malformed CSV structure and ragged rows in your browser without dropping extra fields. Broken unclosed quotes still require manual inspection.',
    bestFor:
      'Cleaning messy exports with inconsistent trailing columns so database loaders and Excel stop throwing row-length errors.',
    howToHeading: 'How to repair a broken CSV file',
    howToSteps: [
      'Drop or paste the malformed CSV into the workspace.',
      'Check the Quality tab first if you want a full diagnostic report on delimiter and row-shape issues.',
      'Click Process privately to download a structurally normalised CSV that keeps extra fields intact.',
    ],
    whyPoints: [
      'Normalises ragged row lengths so downstream CSV importers accept the file.',
      'Preserves extra unaligned fields in overflow columns instead of silently throwing away data.',
      'Clear about its limits: badly broken unclosed quotes are flagged clearly so you know where manual edits are needed.',
    ],
    faqs: [
      {
        question: 'Does Repair CSV drop values on rows that have extra columns?',
        answer:
          'No. Extra values are preserved rather than silently discarded, while missing trailing cells are padded cleanly.',
      },
      {
        question: 'How should I diagnose delimiter vs. quote errors first?',
        answer:
          'Run CSV Diagnostic first to see exact line numbers, delimiter consistency, and encoding details before rewriting the file.',
      },
    ],
  },
  'join-csv': {
    seoTitle: 'Join Two CSV Files Online - Left, Inner, Right & Full Join | HappyCSV',
    h1Title: 'Join Two CSV Files by Column',
    metaDescription:
      'Join two CSV files on an ID, email, SKU, or key column inside your browser. Choose Inner, Left, Right, Full, or Anti join with zero uploads.',
    bestFor:
      'Enriching a customer CSV with order totals, product categories, or lookup attributes without writing Excel VLOOKUP formulas or SQL.',
    howToHeading: 'How to join two CSV files by column',
    howToSteps: [
      'Upload File 1 (left table) and File 2 (right table) and drag them into order if needed.',
      'Pick the matching key column from each file and select Inner, Left, Right, Full, or Anti join.',
      'Click Process privately to download your joined spreadsheet.',
    ],
    whyPoints: [
      'Supports SQL-style Inner, Left, Right, Full Outer, and Anti joins in plain dropdowns.',
      'Matches rows even when the key columns have different header names in File 1 and File 2.',
      'Handles joins up to 250,000 rows cleanly inside a browser Web Worker.',
    ],
    faqs: [
      {
        question: 'Do the key columns in both CSVs need the same header name?',
        answer:
          'No. You select the left key column and right key column separately (for example customer_id on the left and account_id on the right).',
      },
      {
        question: 'What is the difference between Join CSV and Merge CSV?',
        answer:
          'Merge CSV stacks rows from multiple files vertically, while Join CSV combines columns side by side where rows share a matching ID or email.',
      },
    ],
  },
  'csv-to-parquet': {
    seoTitle: 'CSV to Parquet Converter Online - Local Browser WASM | HappyCSV',
    h1Title: 'CSV to Parquet Converter',
    metaDescription:
      'Convert CSV spreadsheets into compressed Apache Parquet (.parquet) inside your browser using Arrow and Parquet WebAssembly with zero server uploads.',
    bestFor:
      'Shrinking tabular datasets before querying in DuckDB, pandas, Polars, or cloud analytics buckets.',
    howToHeading: 'How to convert CSV to Apache Parquet',
    howToSteps: [
      'Upload or paste your CSV file (up to 100 MB CSV limit / 250,000 rows).',
      'Preview the first rows to confirm column headers are clean.',
      'Click Process privately to build and download a compact .parquet file locally via WASM.',
    ],
    whyPoints: [
      'Runs real Apache Arrow and parquet-wasm compiled to WebAssembly inside your browser.',
      'Produces portable columnar .parquet files ready for DuckDB, Spark, pandas, and Polars.',
      'No cloud storage upload or CLI environment setup required.',
    ],
    faqs: [
      {
        question: 'Why convert a CSV to Parquet in the browser?',
        answer:
          'Parquet cuts file sizes noticeably and reads far faster in analytical engines like DuckDB, Polars, and Spark without needing Python installed locally to convert a one-off export.',
      },
      {
        question: 'Can I convert a .parquet file back to CSV here?',
        answer:
          'Yes. Use our Parquet to CSV tool right after or whenever you receive a .parquet dataset you want to open in Excel.',
      },
    ],
  },
  'parquet-to-csv': {
    seoTitle: 'Parquet to CSV Converter Online - Open .parquet Files Free | HappyCSV',
    h1Title: 'Parquet to CSV Converter',
    metaDescription:
      'Open Apache Parquet (.parquet) files and export rows to standard CSV inside your browser via WebAssembly. Inspect columns without Python or CLI tools.',
    bestFor:
      'Quickly opening .parquet extracts sent by data engineering teammates so you can view them in Excel or CSV tools.',
    howToHeading: 'How to convert Parquet to CSV',
    howToSteps: [
      'Drop your .parquet file (up to 20 MB complex document limit) into the workspace.',
      'Click Process privately to decode the columnar file via local WebAssembly.',
      'Download your standard CSV or continue straight into CSV to Excel.',
    ],
    whyPoints: [
      'Decodes Apache Parquet locally with parquet-wasm and Arrow—no Python, DuckDB, or Spark needed.',
      'Checks row and column caps safely so giant analytics dumps do not crash your browser tab.',
      'Chain output straight into CSV to Excel if a stakeholder wants an .xlsx workbook.',
    ],
    faqs: [
      {
        question: 'What is the maximum .parquet size supported in the browser?',
        answer:
          'Complex binary files like Parquet are capped at 20 MB per input and 250,000 rows / 128 MB CSV output to keep browser memory stable.',
      },
      {
        question: 'Are my .parquet files uploaded anywhere to decode them?',
        answer:
          'No. Parquet decoding runs 100% locally inside WebAssembly in your browser.',
      },
    ],
  },
  'csv-diagnostic': {
    seoTitle: 'CSV Diagnostic Tool - Inspect Delimiters, Encoding & Errors | HappyCSV',
    h1Title: 'CSV Diagnostic & File Inspector',
    metaDescription:
      'Scan any CSV for delimiter issues, uneven row lengths, BOM bytes, duplicate columns, and quote warnings before importing—100% locally in your browser.',
    bestFor:
      'Diagnosing mysterious import failures in minutes before running blind fixes on production CSVs.',
    howToHeading: 'How to run a CSV diagnostic report',
    howToSteps: [
      'Upload or paste any CSV file (up to 100 MB).',
      'Switch across Preview, Summary, and Quality tabs or run Process privately for the full JSON diagnostic report.',
      'Follow the report to jump straight into Repair CSV, Fix Encoding, or Change Delimiter.',
    ],
    whyPoints: [
      'Inspects file encoding/BOM, inferred delimiter, header duplicates, ragged row indices, and type consistency.',
      'Highlights exact problem rows without modifying your original CSV.',
      'Gives you a machine-readable JSON audit report ready to attach to bug tickets.',
    ],
    faqs: [
      {
        question: 'Does CSV Diagnostic change my uploaded file?',
        answer:
          'No. It inspects your file strictly read-only and outputs a JSON summary of structural and formatting findings.',
      },
      {
        question: 'Which tool should I use after spotting a delimiter or header issue?',
        answer:
          'Use Change CSV Delimiter for separator switches, Fix CSV Headers for duplicate/blank headers, or Fix Encoding for garbled accents.',
      },
    ],
  },
  'split-by-column': {
    seoTitle: 'Split CSV by Column Value Online - Group & Export ZIP | HappyCSV',
    h1Title: 'Split CSV by Column Value',
    metaDescription:
      'Split one CSV into separate files grouped by any column (Country, Status, Sales Rep, or Category) inside your browser and download them in one ZIP.',
    bestFor:
      'Breaking one master company report into individual regional, department, or client CSV files ready to email.',
    howToHeading: 'How to split a CSV by column value',
    howToSteps: [
      'Upload or paste your master CSV file.',
      'Pick the column whose values should create separate output files (for example Region or Category).',
      'Click Process privately to download a ZIP containing one CSV per distinct value.',
    ],
    whyPoints: [
      'Copies the original headers into every grouped output file automatically.',
      'Sanitises output filenames safely from group values while keeping distinct values separated.',
      'Replaces slow Excel filter-and-copy repetition cleanly inside your browser.',
    ],
    faqs: [
      {
        question: 'How many distinct column groups can be created?',
        answer:
          'Output ZIP archives support up to 128 MB combined, though keeping group counts reasonable (for example countries, reps, or months rather than unique user IDs) produces the cleanest archives.',
      },
      {
        question: 'Does every grouped file keep the header row?',
        answer:
          'Yes. Every exported CSV inside the ZIP starts with the exact headers from your source spreadsheet.',
      },
    ],
  },
  'trim-whitespace': {
    seoTitle: 'Trim Whitespace in CSV Online - Strip Extra Spaces Free | HappyCSV',
    h1Title: 'Trim Whitespace in CSV',
    metaDescription:
      'Remove accidental leading and trailing spaces from CSV headers and cells inside your browser. Prevent failed VLOOKUPs and duplicate import errors across up to 50 files.',
    bestFor:
      'Tidying up messy copy-pasted exports where invisible trailing spaces break joins, lookups, or CRM validation.',
    howToHeading: 'How to trim extra spaces from a CSV',
    howToSteps: [
      'Upload or paste your CSV (or up to 50 CSVs for batch cleaning).',
      'Preview the first rows to confirm which fields have padding.',
      'Click Process privately to download a clean, trimmed CSV.',
    ],
    whyPoints: [
      'Strips leading and trailing whitespace across every cell so lookup keys match reliably.',
      'Runs in batch mode for up to 50 files at a time.',
      'Natural first step right before Remove Duplicates or Join Two CSV Files.',
    ],
    faqs: [
      {
        question: 'Why do invisible trailing spaces break CSV imports and VLOOKUP?',
        answer:
          'Systems treat "alice@acme.com " and "alice@acme.com" as completely different values, causing failed joins and duplicate contacts.',
      },
      {
        question: 'Can I also clean blank rows at the same time?',
        answer:
          'After trimming whitespace, click Remove Empty Rows in the next-step suggestions to clear out lines that contained only spaces.',
      },
    ],
  },
};
