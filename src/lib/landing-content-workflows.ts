import type { ToolSeoProfile } from './seo-profiles/types';

export const LANDING_CONTENT_WORKFLOWS: Record<string, ToolSeoProfile> = {
  'merge-contact-lists-csv': {
    seoTitle: 'Merge Contact Lists CSV Online - Combine Address Books | HappyCSV',
    h1Title: 'Merge Contact Lists & CSV Address Books',
    metaDescription:
      'Combine up to 50 contact CSV or Excel files into one master spreadsheet inside your browser. Aligns mismatched column headers automatically.',
    bestFor:
      'Consolidating event signups, sales rep lists, and regional Google/Outlook contact exports into one clean address book.',
    workflowContext:
      'Contact spreadsheets rarely share identical headers—one export calls it `Mobile`, another calls it `Phone Number`. Merging here aligns columns by header name cleanly before you deduplicate on Email or Phone.',
    howToHeading: 'How to merge multiple contact CSV lists',
    howToSteps: [
      'Drop between 2 and 50 contact CSV or Excel files into the workspace.',
      'Drag files into priority order and tick UTF-8 BOM if opening in Windows Excel.',
      'Click Process privately to save your combined contact CSV, then run Remove Duplicates straight afterwards.',
    ],
    whyPoints: [
      'Maps shared column headers cleanly and leaves empty cells where older exports lacked a column.',
      'Keeps private client emails and telephone numbers inside browser memory.',
      'One-click handoff into Remove Duplicates or CSV to VCF after merging.',
    ],
    checklistTitle: 'Contact merge checklist',
    checklistItems: [
      'Normalise differing header names (like `E-mail` vs `Email`) first in Excel or Fix CSV Headers if you want them stacked into one column.',
      'After merging, run Trim Whitespace and Remove Duplicates on the Email column.',
      'Convert the finished master list into `.vcf` with CSV to VCF for phone imports.',
    ],
    commonPitfalls: [
      {
        issue: 'Merged file has two separate columns called "Email" and "Email Address"',
        fix: 'Rename headers consistently beforehand or combine fields cleanly after inspecting Preview.',
      },
      {
        issue: 'Leading zeros on Nigerian or European mobile numbers disappear later in Excel',
        fix: 'Export the merged CSV into `.xlsx` via CSV to Excel if teammates need to inspect it in Excel.',
      },
    ],
    faqs: [
      {
        question: 'Can I merge an Excel contact workbook together with CSV contact lists?',
        answer:
          'Yes. Merge CSV accepts both CSV and `.xlsx`/`.xls` files in the same queue.',
      },
      {
        question: 'How do I remove duplicate contacts right after merging?',
        answer:
          'Click Remove Duplicates on the completion screen to bring the merged CSV straight in and deduplicate on Email or Phone.',
      },
    ],
  },
  'convert-csv-to-mysql-insert': {
    seoTitle: 'Convert CSV to MySQL INSERT Script Online - Free SQL Export | HappyCSV',
    h1Title: 'Convert CSV to MySQL INSERT Statements',
    metaDescription:
      'Turn any CSV table into backtick-quoted MySQL INSERT INTO statements inside your browser with proper string escaping and zero database uploads.',
    bestFor:
      'Engineers building MySQL seed files, phpMyAdmin import scripts, and quick lookup table migrations straight from CSVs.',
    workflowContext:
      'Importing raw CSV via `LOAD DATA LOCAL INFILE` is often blocked on managed MySQL servers. Generating an offline MySQL `INSERT` script with backtick identifiers and proper backslash escaping lets you paste or pipe rows straight into MySQL Workbench or phpMyAdmin.',
    howToHeading: 'How to generate MySQL INSERT statements from CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet into the workspace.',
      'Enter your target MySQL table name and select MySQL in the SQL dialect dropdown.',
      'Click Process privately to download a ready-to-run .sql script.',
    ],
    whyPoints: [
      'Wraps table and column names cleanly using MySQL backticks and dialect-safe string escaping.',
      'Supports batch ZIP conversion across up to 50 CSV files.',
      'Keeps private table schemas and customer records strictly inside browser memory.',
    ],
    checklistTitle: 'MySQL import script checklist',
    checklistItems: [
      'Run SQL CREATE TABLE first (also set to MySQL dialect) if the target table does not exist yet.',
      'Confirm header column names match your MySQL table schema (use Column Manager to drop extra CSV columns first).',
      'Wrap large `.sql` loads inside `START TRANSACTION; ... COMMIT;` in InnoDB for faster inserts.',
    ],
    commonPitfalls: [
      {
        issue: 'Column names containing spaces or SQL keywords like `order` cause syntax errors',
        fix: 'Select MySQL dialect so identifiers are wrapped in backticks automatically, or clean headers first via Fix CSV Headers.',
      },
      {
        issue: 'Quotes or backslashes inside text notes break INSERT parsing',
        fix: 'Choosing MySQL escapes single quotes and backslashes cleanly per MySQL rules.',
      },
    ],
    faqs: [
      {
        question: 'Does choosing MySQL dialect escape backslashes properly?',
        answer:
          'Yes. Selecting the MySQL dialect adapts identifier quoting and literal escaping to match standard MySQL syntax.',
      },
      {
        question: 'What if I need CREATE TABLE DDL before running the INSERTs?',
        answer:
          'Run SQL CREATE TABLE with the same CSV and table name set to MySQL first.',
      },
    ],
  },
  'convert-csv-to-postgresql-insert': {
    seoTitle: 'Convert CSV to PostgreSQL INSERT Script Online | HappyCSV',
    h1Title: 'Convert CSV to PostgreSQL INSERT Queries',
    metaDescription:
      'Convert CSV files into double-quoted PostgreSQL INSERT INTO SQL scripts right inside your browser with clean literal quoting and zero server uploads.',
    bestFor:
      'Backend engineers preparing Supabase, Neon, RDS Postgres, or local `psql` seed migrations straight from spreadsheets.',
    workflowContext:
      'When teams cannot use Postgres `\copy` directly over restricted gateways or want code-reviewed SQL seed migrations in git, generating PostgreSQL-quoted `INSERT` statements from CSV saves manual script writing.',
    howToHeading: 'How to convert a CSV into PostgreSQL INSERT queries',
    howToSteps: [
      'Upload or paste your CSV spreadsheet into the workspace.',
      'Enter your Postgres table name and choose PostgreSQL from the SQL dialect selector.',
      'Click Process privately to download your .sql migration script.',
    ],
    whyPoints: [
      'Uses ANSI/PostgreSQL double-quoted identifiers and standard single-quote escaping without MySQL backslash quirks.',
      'Compatible cleanly with `psql`, Supabase SQL Editor, pgAdmin, and DBeaver.',
      'Zero database hostnames, passwords, or internal records ever leave your machine.',
    ],
    checklistTitle: 'PostgreSQL seed script checks',
    checklistItems: [
      'Match column header casing cleanly against your Postgres columns (or clean headers first).',
      'Check ISO dates via Standardize Dates beforehand if populating Postgres `DATE` columns.',
      'Run SQL CREATE TABLE with PostgreSQL dialect selected if you also need table DDL.',
    ],
    commonPitfalls: [
      {
        issue: 'Mixed uppercase/lowercase column headers require double-quoting in Postgres',
        fix: 'HappyCSV quotes identifiers cleanly—or convert headers to snake_case first in CSV Editor for idiomatic Postgres columns.',
      },
      {
        issue: 'JSON or timestamp strings fail cast on target Postgres column',
        fix: 'Audit column shapes via Column Type Detector beforehand to confirm values are uniform.',
      },
    ],
    faqs: [
      {
        question: 'Can I paste the generated SQL straight into Supabase or Neon SQL Editor?',
        answer:
          'Yes. Select PostgreSQL dialect, generate the `.sql` file, and run it directly in Supabase, Neon, pgAdmin, or `psql`.',
      },
      {
        question: 'Can I also convert an existing PostgreSQL INSERT `.sql` file back to CSV?',
        answer:
          'Yes. Use SQL INSERT to CSV with ANSI/PostgreSQL dialect selected to turn INSERT scripts back into spreadsheets.',
      },
    ],
  },
  'convert-csv-to-sqlite-insert': {
    seoTitle: 'Convert CSV to SQLite INSERT & Script Online | HappyCSV',
    h1Title: 'Convert CSV to SQLite INSERT Queries',
    metaDescription:
      'Generate SQLite-ready INSERT statements from any CSV spreadsheet right inside your browser—ideal for mobile apps, Electron tools, and local DB testing.',
    bestFor:
      'Mobile and desktop developers populating bundled SQLite `.db` fixtures from Excel or CSV data.',
    workflowContext:
      'Need to insert fresh lookup rows into an existing SQLite table in React Native, Flutter, iOS, or Python without spinning up scripts? Generating SQLite INSERT statements locally gives you clean SQL ready to run in `sqlite3` or DB Browser.',
    howToHeading: 'How to generate SQLite INSERT statements from CSV',
    howToSteps: [
      'Drop or paste your CSV data into the tool.',
      'Enter the table name and choose SQLite in the SQL dialect dropdown.',
      'Click Process privately to download your `.sql` INSERT file (or use CSV to SQLite when you need CREATE TABLE included too).',
    ],
    whyPoints: [
      'Formats SQLite-safe identifiers and escaped text literals cleanly inside browser memory.',
      'Zero server uploads—safe for proprietary app catalogues and seed lookups.',
      'Pairs with CSV to SQLite whenever you want both CREATE TABLE and INSERT together.',
    ],
    checklistTitle: 'SQLite import checklist',
    checklistItems: [
      'Wrap large multi-thousand-row imports in `BEGIN TRANSACTION; ... COMMIT;` so SQLite commits in milliseconds instead of per row.',
      'Use CSV to SQLite if you are starting a fresh table rather than inserting into an existing schema.',
      'Strip blank spacer rows beforehand with Remove Empty Rows.',
    ],
    commonPitfalls: [
      {
        issue: 'SQLite inserts run slowly row by row without a transaction',
        fix: 'Wrap the generated statements in `BEGIN; ... COMMIT;` when executing via `sqlite3`.',
      },
      {
        issue: 'Want a downloadable CREATE TABLE + INSERT bundle instead of INSERTs alone',
        fix: 'Use CSV to SQLite on HappyCSV for a complete combined `.sql` setup script.',
      },
    ],
    faqs: [
      {
        question: 'What is the difference between this page and CSV to SQLite?',
        answer:
          'This workflow generates SQLite-dialect INSERT statements for an existing table, whereas CSV to SQLite generates both CREATE TABLE DDL and INSERT statements in one script.',
      },
      {
        question: 'Does this upload my SQLite app dataset to a server?',
        answer:
          'No. Everything builds locally inside your browser Web Worker.',
      },
    ],
  },
  'convert-json-array-to-csv': {
    seoTitle: 'Convert JSON Array to CSV Online - Flatten API Payloads | HappyCSV',
    h1Title: 'Convert JSON Array to CSV',
    metaDescription:
      'Convert JSON arrays of objects into clean CSV spreadsheets inside your browser. Choose stringified arrays or exploded rows across up to 50 JSON files.',
    bestFor:
      'Engineers turning Postman / REST API JSON arrays into readable Excel-compatible CSV tables for PMs and finance.',
    workflowContext:
      'Public API responses rarely return neat uniform flat objects—nested objects, optional fields, and child arrays often break quick CSV one-liners. HappyCSV flattens deep keys automatically while safely resisting prototype-pollution properties.',
    howToHeading: 'How to flatten a JSON array into CSV',
    howToSteps: [
      'Drop your .json array file (or paste raw JSON directly in Paste text).',
      'Choose whether nested arrays stay compact JSON text or explode into separate rows.',
      'Click Process privately to export your flattened `.csv` file.',
    ],
    whyPoints: [
      'Discovers keys across every object in the array even when early items omit optional fields.',
      'Flattens nested sub-objects cleanly into dotted headers (e.g. `customer.address.city`).',
      'Supports batch ZIP conversion across up to 50 JSON files.',
    ],
    checklistTitle: 'JSON to CSV conversion checklist',
    checklistItems: [
      'Ensure your JSON input contains an array of objects (`[{...}, {...}]`) or valid root wrapper.',
      'Run Validate JSON first if your snippet was hand-edited and fails syntax parsing.',
      'Continue straight into CSV to Excel if stakeholders want an `.xlsx` workbook.',
    ],
    commonPitfalls: [
      {
        issue: 'Single trailing comma in a hand-edited JSON fixture blocks conversion',
        fix: 'JSON requires strict syntax with no trailing commas—validate first in Validate JSON or Prettify JSON.',
      },
      {
        issue: 'Order line-item arrays get crammed into one wide string',
        fix: 'Switch Array Handling from Stringify to Explode so each line item becomes its own CSV row.',
      },
    ],
    faqs: [
      {
        question: 'What if different items inside my JSON array have different keys?',
        answer:
          'HappyCSV builds the union of keys across every record so no fields in later objects get dropped.',
      },
      {
        question: 'How big can my JSON array file be?',
        answer:
          'Structured documents like JSON are accepted up to 20 MB per file (or 50 files in batch ZIP mode).',
      },
    ],
  },
  'minify-geojson': {
    seoTitle: 'Minify GeoJSON Online - Compress Map & Polygon Files Free | HappyCSV',
    h1Title: 'Minify GeoJSON Files Online',
    metaDescription:
      'Shrink oversized pretty-printed `.geojson` and `.json` FeatureCollection files inside your browser by removing formatting whitespace with zero uploads.',
    bestFor:
      'GIS developers trimming bloated GeoJSON boundary files before loading them into Mapbox, Leaflet, or web apps.',
    workflowContext:
      'Pretty-printed GeoJSON files waste huge bandwidth on indentation and newlines around every `[lon, lat]` pair. Minifying locally removes formatting whitespace without changing a single coordinate precision digit.',
    howToHeading: 'How to minify a GeoJSON file in your browser',
    howToSteps: [
      'Drop your `.geojson` or `.json` file (up to 20 MB) or paste GeoJSON into Paste text.',
      'Click Process privately to parse and strip whitespace safely.',
      'Download the minified file cleanly.',
    ],
    whyPoints: [
      'Cuts file transfer weight sharply on indented polygon/boundary files without altering coordinates.',
      'Validates JSON structure cleanly during minification so broken brackets cannot slip through.',
      'Private proprietary site boundaries and asset maps stay completely offline.',
    ],
    checklistTitle: 'Before shipping minified GeoJSON',
    checklistItems: [
      'Verify coordinate winding order or properties first if you edited the file manually.',
      'Use GeoJSON to CSV if you also want a spreadsheet inventory of your map features.',
      'Keep an indented copy in source control if humans edit properties frequently.',
    ],
    commonPitfalls: [
      {
        issue: 'Large GeoJSON exceeds 20 MB because of raw formatting',
        fix: 'If indentation pushed a file slightly under 20 MB, minifying slashes payload size immediately.',
      },
      {
        issue: 'Hand-edited feature leaves a trailing comma before closing bracket',
        fix: 'Strict parsing catches the exact syntax bug instead of writing invalid GeoJSON.',
      },
    ],
    faqs: [
      {
        question: 'Does minifying GeoJSON round off latitude or longitude decimals?',
        answer:
          'No. Numbers and coordinate arrays are preserved exactly; only whitespace outside string values is stripped.',
      },
      {
        question: 'Can I extract coordinates from GeoJSON into a CSV table instead?',
        answer:
          'Yes. Use GeoJSON to CSV to flatten map features and properties into spreadsheet columns.',
      },
    ],
  },
  'format-json-file': {
    seoTitle: 'Format & Pretty Print JSON Online - Clean Indented JSON Free | HappyCSV',
    h1Title: 'Format & Pretty-Print JSON Files',
    metaDescription:
      'Turn compressed single-line `.json` files or webhook dumps into clean, readable indented JSON inside your browser—safe for private configs.',
    bestFor:
      'Debugging compact API responses, CloudFormation/Terraform outputs, and minified `.json` bundles offline.',
    workflowContext:
      'Pasting sensitive production webhooks or config files containing tokens into random web JSON formatters risks leaking secrets. HappyCSV formats JSON locally in browser memory with clean indentation.',
    howToHeading: 'How to format a JSON file cleanly',
    howToSteps: [
      'Upload your `.json` file (up to 20 MB) or switch to Paste text to paste raw JSON.',
      'Click Process privately to parse and indent.',
      'Download the readable formatted `.json` file.',
    ],
    whyPoints: [
      'Formats minified JSON cleanly with consistent spacing for easy code diffs and inspection.',
      'Runs 100% locally inside browser memory—zero payloads sent to remote APIs.',
      'Flags syntax bugs clearly instead of guessing.',
    ],
    checklistTitle: 'JSON formatting checks',
    checklistItems: [
      'Strip any sensitive API secrets if sharing formatted snippets into bug tickets.',
      'Run JSON to CSV next if teammates need to inspect array records inside Excel.',
      'Use Minify JSON later when compressing for production deploys.',
    ],
    commonPitfalls: [
      {
        issue: 'Pasted JavaScript object uses single quotes or unquoted keys',
        fix: 'Strict JSON requires double-quoted keys and strings.',
      },
      {
        issue: 'File contains newline-delimited JSON Lines (.ndjson) rather than one JSON doc',
        fix: 'Use NDJSON to CSV when working with log streams where each line is its own JSON object.',
      },
    ],
    faqs: [
      {
        question: 'What is the largest JSON file I can format here?',
        answer:
          'Up to 20 MB per JSON file locally inside your browser.',
      },
      {
        question: 'Does Format JSON sort object keys alphabetically?',
        answer:
          'Standard JSON pretty-printing formats indentation cleanly while preserving object property structure.',
      },
    ],
  },
  'split-text-file-by-lines': {
    seoTitle: 'Split Large CSV & Text Exports by Row Count Online | HappyCSV',
    h1Title: 'Split Large CSV Files by Row Count',
    metaDescription:
      'Break oversized CSV exports up to 100 MB into smaller fixed-row chunks inside your browser—copies the header row cleanly into every part.',
    bestFor:
      'Splitting giant database extracts or merchant reports into uniform 10k or 50k row parts that Excel and web importers accept.',
    workflowContext:
      'Naive Unix `split -l` commands chop multi-line quoted CSV notes right through the middle and omit the header row on chunks 2 through N. HappyCSV parses true logical CSV rows and repeats line 1 headers on every single split file.',
    howToHeading: 'How to split a large CSV cleanly by rows',
    howToSteps: [
      'Drop your large CSV file (up to 100 MB / 250,000 rows) into the workspace.',
      'Set how many data rows belong in each output file.',
      'Click Process privately to download every part inside one ZIP archive.',
    ],
    whyPoints: [
      'Respects quoted cells spanning multiple lines so splits never tear rows in half.',
      'Repeats exact header columns on every file inside the ZIP.',
      'Streams cleanly in a Web Worker without freezing your browser.',
    ],
    checklistTitle: 'Large file splitting checklist',
    checklistItems: [
      'Pick a row count safely inside your destination importer’s limit (e.g. 5,000 for slow CRMs, 100,000 for Excel).',
      'Check if splitting by category or country makes more sense—if so, use Split by Column Value instead.',
      'Keep the combined ZIP under 128 MB output cap.',
    ],
    commonPitfalls: [
      {
        issue: 'Line-based text splitters break addresses or descriptions containing newlines',
        fix: 'HappyCSV parses CSV boundaries properly before counting logical data rows.',
      },
      {
        issue: 'Chunks after part 1 fail import because column names are missing',
        fix: 'Header rows are copied cleanly to line 1 of every split CSV automatically.',
      },
    ],
    faqs: [
      {
        question: 'Does splitting keep rows containing wrapped line breaks intact?',
        answer:
          'Yes. Because HappyCSV uses a proper CSV parser rather than raw newline slicing, multi-line quoted fields stay whole.',
      },
      {
        question: 'What if I want separate files per Month or Region instead of row count?',
        answer:
          'Use Split CSV by Column Value to group files by any column.',
      },
    ],
  },
  'split-csv-by-date': {
    seoTitle: 'Split CSV by Date Column Value Online - Group Files by Date | HappyCSV',
    h1Title: 'Split CSV by Exact Date Value',
    metaDescription:
      'Split one master CSV export into separate CSV files for every distinct date value in your Date column—downloaded together in one ZIP inside your browser.',
    bestFor:
      'Turning combined daily logs, payout batches, or attendance exports into separate dated CSV files automatically.',
    workflowContext:
      'When finance or ops asks for "one file per invoice date" or "one CSV per trade day", manually filtering and saving dozens of sheets in Excel wastes an hour. Splitting by your Date column packs every group cleanly into a ZIP in seconds.',
    howToHeading: 'How to split a CSV by exact date values',
    howToSteps: [
      'Upload or paste your CSV file (run Standardize Dates first if rows currently mix timestamps like `T09:12:00Z`).',
      'Select your Date column in Configuration.',
      'Click Process privately to download a ZIP containing one CSV per distinct date value.',
    ],
    whyPoints: [
      'Groups matching rows cleanly and copies your original headers into every dated file.',
      'Sanitises `/` or `:` inside date values cleanly when naming output files.',
      'Runs 100% inside browser memory.',
    ],
    checklistTitle: 'Before splitting a CSV by date',
    checklistItems: [
      'If your Date column contains full timestamps (`2026-11-29T10:15:00Z`), run Standardize Dates first so all events on the same day group into one file.',
      'Check cardinality in the Summary tab first so you do not generate thousands of 1-row timestamp files.',
      'All exported files share the exact header row from your original spreadsheet.',
    ],
    commonPitfalls: [
      {
        issue: 'Different timestamps on the same day produce separate 1-row files',
        fix: 'Normalise explicit timestamps down to `YYYY-MM-DD` in Standardize Dates first, then chain straight here.',
      },
      {
        issue: 'Source file uses mixed `DD/MM` vs `MM/DD` strings',
        fix: 'Check Summary / Preview first so identical dates share exact spelling before grouping.',
      },
    ],
    faqs: [
      {
        question: 'What happens if my Date column holds full timestamps with seconds?',
        answer:
          'Because Split by Column groups exact matching text values, run Standardize Dates first to strip explicit timestamps down to uniform `YYYY-MM-DD` dates.',
      },
      {
        question: 'Are slashes inside dates like 2026/11/29 safe in output filenames?',
        answer:
          'Yes. HappyCSV sanitises output filenames cleanly while preserving distinct date groups inside the ZIP.',
      },
    ],
  },
  'split-csv-by-email-domain': {
    seoTitle: 'Split CSV by Email Domain or Company Column Online | HappyCSV',
    h1Title: 'Split CSV by Email Domain or Company Column',
    metaDescription:
      'Group and split any CSV into separate files per domain, client, or segment column right inside your browser—exported cleanly inside one ZIP.',
    bestFor:
      'Account managers splitting multi-tenant customer lists into separate per-client or per-company CSV files.',
    workflowContext:
      'Split by Column groups rows cleanly whenever your spreadsheet already has a `Domain`, `Company`, or `Organisation` column. If your file only has raw `Email` addresses (`ada@acme.com`), use Column / Find & Replace or add a domain column first, then split cleanly by that column here.',
    howToHeading: 'How to split a CSV into files by domain or company column',
    howToSteps: [
      'Upload or paste a CSV containing your `Domain`, `Company`, or `Account` column (if grouping raw emails without a Domain column yet, add/prepare the domain column first).',
      'Pick that Domain or Company column in Configuration.',
      'Click Process privately to download one CSV per group packed inside a ZIP archive.',
    ],
    whyPoints: [
      'Creates cleanly named separate CSV files per account or domain group in seconds.',
      'Repeats exact original headers at line 1 of every split file.',
      'Ideal for client-facing exports where sharing Customer A rows with Customer B is unacceptable—everything stays local.',
    ],
    checklistTitle: 'B2B account splitting checklist',
    checklistItems: [
      'Ensure your target split column contains uniform domain/company spellings (run Case Converter lowercase and Trim Whitespace first if needed).',
      'Remember Split by Column groups exact values in your chosen column—not substring extraction inside raw email addresses.',
      'Check row counts per file before emailing client batches.',
    ],
    commonPitfalls: [
      {
        issue: '"Acme.com" and "acme.com " split into two different files',
        fix: 'Run Trim Whitespace and Case Converter (lowercase) before splitting on a Domain column.',
      },
      {
        issue: 'Selecting raw unique Email column produces one tiny file per person',
        fix: 'Split on a shared Company, Domain, Account, or Territory column rather than unique per-person email values.',
      },
    ],
    faqs: [
      {
        question: 'Does this extract `@domain.com` automatically from an Email column, or split on a Domain column?',
        answer:
          'It splits cleanly by exact values in whichever grouping column you select (such as Domain, Company, or Tenant). If your file currently has only full `user@domain.com` emails, prepare a Domain column first and then split here.',
      },
      {
        question: 'Can I keep a backup copy of all headers on every exported client file?',
        answer:
          'Yes. Every grouped CSV inside the ZIP includes the full header row.',
      },
    ],
  },
  'merge-excel-files-online': {
    seoTitle: 'Merge Multiple Excel Files (.xlsx / .xls) Online Free | HappyCSV',
    h1Title: 'Merge Multiple Excel Files (.xlsx / .xls)',
    metaDescription:
      'Combine up to 50 Excel workbooks (.xlsx or .xls) — or mixed Excel and CSV files — into one master CSV inside your browser with optional UTF-8 BOM.',
    bestFor:
      'Rolling weekly regional `.xlsx` spreadsheets from branches or sales reps into one master table ready for analysis.',
    workflowContext:
      'Manually copying and pasting rows out of twenty `.xlsx` branch spreadsheets invites off-by-one column errors and missed tabs. Dropping them together into HappyCSV stacks the first sheet of each workbook cleanly and aligns mismatched column headers automatically.',
    howToHeading: 'How to merge multiple Excel files together',
    howToSteps: [
      'Drop between 2 and 50 `.xlsx` or `.xls` workbooks (and/or CSVs) into the workspace.',
      'Drag workbooks into order and tick UTF-8 BOM if you plan to reopen the merged CSV in Windows Excel.',
      'Click Process privately to download your combined master CSV (and chain to CSV to Excel if you want `.xlsx` back).',
    ],
    whyPoints: [
      'Accepts `.xlsx`, legacy `.xls`, and `.csv` inside the exact same merge queue.',
      'Matches fields by column header name automatically even when branches arrange columns in different orders.',
      'Note: if a single workbook has multiple tabs you want combined, use Merge Excel Sheets Into One (`Excel to CSV` -> Merge mode) first.',
    ],
    checklistTitle: 'Excel workbook merge checklist',
    checklistItems: [
      'Verify each workbook’s active data sits on its first worksheet (for multi-sheet merging within one file, use Excel to CSV -> Merge All Sheets).',
      'Tick Add UTF-8 BOM if colleagues on Windows Excel will double-click the merged CSV directly.',
      'Convert the merged master CSV straight back into `.xlsx` via the CSV to Excel button on completion if needed.',
    ],
    commonPitfalls: [
      {
        issue: 'One Excel file has data on Sheet 2 instead of Sheet 1',
        fix: 'Merge CSV reads the first sheet of each workbook in a multi-file batch—use Excel to CSV to extract Sheet 2 first when needed.',
      },
      {
        issue: 'Want a single .xlsx output instead of a combined CSV',
        fix: 'After merging here, click CSV to Excel on the completion screen to pack the combined data back into `.xlsx`.',
      },
    ],
    faqs: [
      {
        question: 'Can I merge an .xlsx workbook with a .csv export in the same batch?',
        answer:
          'Yes. HappyCSV reads both Excel and CSV formats inside the same merge queue and aligns columns by header name.',
      },
      {
        question: 'Can I turn the merged CSV back into one Excel workbook afterwards?',
        answer:
          'Yes. Use the CSV to Excel link right on the completion screen to export a clean `.xlsx` file.',
      },
    ],
  },
  'merge-excel-sheets-into-one': {
    seoTitle: 'Merge All Excel Sheets Into One CSV Online - Combine Tabs | HappyCSV',
    h1Title: 'Merge Multiple Excel Sheets Into One',
    metaDescription:
      'Combine every worksheet tab inside an Excel (.xlsx or .xls) workbook into a single CSV file with an automatic _SHEET column tracking source tab names.',
    bestFor:
      'Consolidating monthly tabs (`Jan`, `Feb`, `Mar`) inside one Excel workbook into a single clean master table.',
    workflowContext:
      'Workbook tabs named by month, warehouse, or rep make filtering and pivots painful in Excel. Selecting Merge All Sheets reads every tab inside your `.xlsx`/`.xls` file, unions column headers across tabs, and adds a `_SHEET` source column.',
    howToHeading: 'How to merge all tabs inside an Excel workbook',
    howToSteps: [
      'Drop your multi-sheet `.xlsx` or `.xls` workbook (up to 20 MB) into the tool.',
      'In Configuration, switch Sheet Mode from Selected Sheet Only to Merge All Sheets.',
      'Tick UTF-8 BOM if opening in Windows Excel, then click Process privately to download `merged_sheets.csv`.',
    ],
    whyPoints: [
      'Automatically inserts a collision-safe `_SHEET` column telling you which tab each row came from.',
      'Aligns headers across sheets even when later tabs gained extra columns.',
      'Outputs one clean CSV (which you can immediately convert back into a single-tab `.xlsx` via CSV to Excel).',
    ],
    checklistTitle: 'Multi-sheet Excel consolidation checks',
    checklistItems: [
      'Confirm every tab starts with row-1 headers rather than multi-row title banners.',
      'Tick UTF-8 BOM when colleagues on Windows will open `merged_sheets.csv` directly.',
      'Click CSV to Excel on the completion card if your final report must be `.xlsx`.',
    ],
    commonPitfalls: [
      {
        issue: 'Tab 1 is a formatted Summary Dashboard rather than tabular rows',
        fix: 'Clean or remove non-table cover sheets before merging all tabs, or export individual tabs via All Sheets (ZIP) first.',
      },
      {
        issue: 'Tabs use slightly different column names like "Cost" and "Unit Cost"',
        fix: 'Both columns appear side by side safely so zero figures get overwritten.',
      },
    ],
    faqs: [
      {
        question: 'How do I tell which tab each row originally belonged to?',
        answer:
          'Merge All Sheets adds a `_SHEET` column at the front recording the exact worksheet tab name for every row.',
      },
      {
        question: 'Can I extract each sheet as its own separate CSV instead of merging?',
        answer:
          'Yes. Pick "All Sheets (ZIP)" in Configuration to export one `.csv` per worksheet inside a ZIP.',
      },
    ],
  },
  'combine-csv-files-in-folder': {
    seoTitle: 'Combine CSV Files from a Folder Online - Bulk CSV Merger | HappyCSV',
    h1Title: 'Combine Multiple CSV Files in Bulk',
    metaDescription:
      'Select up to 50 CSV files from a local folder (up to 500 MB combined) and merge them into one clean CSV inside your browser with aligned headers.',
    bestFor:
      'Combining daily POS receipts, affiliate exports, or weekly report folders without writing PowerShell or Python glob scripts.',
    workflowContext:
      'When your downloads folder builds up 30 daily exports over a month, simply select them all in the file picker or drag-and-drop them together into HappyCSV to stack every file into one consistent master CSV.',
    howToHeading: 'How to bulk combine CSV files from a folder',
    howToSteps: [
      'Open your folder, press Ctrl+A / Cmd+A (up to 50 files, 500 MB total), and drop them into the upload zone.',
      'Drag files to adjust ordering if chronological sequence matters and tick UTF-8 BOM if needed for Windows Excel.',
      'Click Process privately to download `happy_merged.csv`.',
    ],
    whyPoints: [
      'Stacks up to 50 files per run cleanly with zero server transfers.',
      'Aligns headers by name automatically even if newer daily files added columns.',
      'Pairs straight with Remove Duplicates if overlapping date windows exist across files.',
    ],
    checklistTitle: 'Bulk folder merge checklist',
    checklistItems: [
      'Check if daily exports overlap by date—if so, run Remove Duplicates right after merging.',
      'Confirm combined size stays under 500 MB input / 250,000 rows output.',
      'Tick UTF-8 BOM if Windows Excel users will double-click the combined file.',
    ],
    commonPitfalls: [
      {
        issue: 'Two daily exports overlap by 24 hours, duplicating Tuesday orders',
        fix: 'Chain the merged CSV straight into Remove Duplicates on completion.',
      },
      {
        issue: 'Some CSVs came from Excel and contain empty trailing rows',
        fix: 'Run Remove Empty Rows after merging to clear out blank spacer lines.',
      },
    ],
    faqs: [
      {
        question: 'What happens if I have more than 50 CSV files in a folder?',
        answer:
          'Combine them in batches of 40–50 files cleanly, then merge those combined files together in one final pass.',
      },
      {
        question: 'Does HappyCSV skip repeated header rows automatically when combining files?',
        answer:
          'Yes! Unlike raw command-line `cat *.csv`, HappyCSV writes one clean header row at line 1 and treats every file’s row 1 properly.',
      },
    ],
  },
  'remove-blank-lines-from-text-file': {
    seoTitle: 'Remove Blank Lines & Empty Rows from CSV Online | HappyCSV',
    h1Title: 'Remove Blank Lines & Empty Rows from CSV',
    metaDescription:
      'Strip completely empty lines and whitespace-only spacer rows from CSV files right inside your browser—supports batch cleanup across 50 files.',
    bestFor:
      'Cleaning human-formatted Excel exports full of visual blank separator rows before running imports or analytics scripts.',
    workflowContext:
      'Accounting and operations spreadsheets frequently include blank rows to separate sections visually. When exported to CSV, those `,,,,` or empty lines fail strict schema checks. Remove Empty Rows clears them cleanly without touching real records.',
    howToHeading: 'How to delete blank lines from a CSV',
    howToSteps: [
      'Drop or paste your CSV (or up to 50 CSVs for batch cleaning).',
      'Check Preview to verify populated rows look aligned.',
      'Click Process privately to remove empty and space-only rows cleanly.',
    ],
    whyPoints: [
      'Removes both zero-length blank lines and comma-only empty CSV rows (`,,,,`).',
      'Runs in batch mode across up to 50 files inside one ZIP.',
      'Keeps every partial record that holds even one populated cell.',
    ],
    checklistTitle: 'Post-cleanup verification tips',
    checklistItems: [
      'Inspect total row count change afterwards via CSV Row & Column Count if reconciling.',
      'Run Remove Empty Columns next if empty trailing columns also tagged along.',
      'Trim extra spaces cleanly with Trim Whitespace when spreadsheets came from manual entry.',
    ],
    commonPitfalls: [
      {
        issue: 'Empty Excel rows export as commas `,,,,` so naive text tools miss them',
        fix: 'Remove Empty Rows parses CSV cells properly and strips comma-only empty rows cleanly.',
      },
      {
        issue: 'Notes with intentional line breaks inside quotes sit inside real records',
        fix: 'HappyCSV parses CSV boundaries safely so multi-line text inside valid records stays untouched.',
      },
    ],
    faqs: [
      {
        question: 'Are `,,,,` comma-only blank rows deleted too, or only blank newlines?',
        answer:
          'Both! Any row where every parsed cell is empty or whitespace is removed cleanly.',
      },
      {
        question: 'Will multi-line text notes inside valid rows be broken?',
        answer:
          'No. Quoted multi-line cells inside populated rows remain intact.',
      },
    ],
  },
  'remove-spaces-from-excel-cells': {
    seoTitle: 'Remove Leading & Trailing Spaces from CSV/Excel Cells | HappyCSV',
    h1Title: 'Remove Extra Spaces from Cells (Trim Whitespace)',
    metaDescription:
      'Strip hidden leading and trailing whitespace spaces from CSV columns right inside your browser—stop lookup mismatches and duplicate records.',
    bestFor:
      'Fixing invisible extra spaces left behind by manual Excel copy-pasting before VLOOKUP, SQL joins, or CRM uploads.',
    workflowContext:
      'A single trailing space inside `"SKU-402 "` breaks `VLOOKUP`, SQL joins, and Mailchimp deduplication while looking completely invisible on screen. Convert `.xlsx` via Excel to CSV if needed or trim your CSV cleanly right here across up to 50 files.',
    howToHeading: 'How to trim extra spaces from spreadsheet cells',
    howToSteps: [
      'Upload or paste your CSV (if your data is currently in `.xlsx`, export to CSV in Excel to CSV first, or drop CSV files directly here).',
      'Inspect cell spacing inside Preview.',
      'Click Process privately to clear leading and trailing spaces across every cell.',
    ],
    whyPoints: [
      'Cleans accidental spaces around emails, codes, names, and headers reliably.',
      'Processes up to 50 files together in batch ZIP mode.',
      'One-click chain straight back to CSV to Excel if teammates need an `.xlsx` sheet afterwards.',
    ],
    checklistTitle: 'Whitespace cleanup checklist',
    checklistItems: [
      'Trim whitespace *before* running Remove Duplicates or Join CSV so matching keys match cleanly.',
      'Re-export back into `.xlsx` via CSV to Excel if you started from Excel and need `.xlsx` back.',
      'Preserve single spaces between words—only outer padding gets cleared.',
    ],
    commonPitfalls: [
      {
        issue: 'Non-breaking or trailing spaces hide inside Email or SKU fields',
        fix: 'Trimming before deduping/joining stops frustrating false mismatches.',
      },
      {
        issue: 'Trying to drop an `.xlsx` directly here without exporting to CSV first',
        fix: 'Convert `.xlsx` to CSV in Excel to CSV first, then trim spaces and convert back to `.xlsx`.',
      },
    ],
    faqs: [
      {
        question: 'My data is currently in an .xlsx Excel file. How do I trim spaces?',
        answer:
          'Convert the `.xlsx` sheet using Excel to CSV first, click Trim Whitespace on completion to strip extra spaces, and optionally click CSV to Excel to turn it back into `.xlsx`.',
      },
      {
        question: 'Does Trim Whitespace collapse intentional double words inside sentences?',
        answer:
          'No. It strips stray whitespace at the start and end of cells so normal word spacing inside descriptions stays intact.',
      },
    ],
  },
  'capitalize-names-in-csv': {
    seoTitle: 'Capitalize Names in CSV Online - Convert to Title Case Free | HappyCSV',
    h1Title: 'Capitalise Names in CSV (Title Case Converter)',
    metaDescription:
      'Fix ALL-CAPS (`JOHN DOE`) or lowercase (`adaeze okonkwo`) customer names and city columns in CSV files inside your browser using Title Case.',
    bestFor:
      'Cleaning CRM contact sheets, invoice lists, and webinar signups before sending personalised email campaigns.',
    workflowContext:
      'Legacy banking exports and hurried form entries frequently leave customer names screaming in `ALL CAPS` or sloppy `all lowercase`. Converting target name columns cleanly to `Title Case` makes emails like `Hello Adaeze,` look thoughtful without breaking email or SKU columns.',
    howToHeading: 'How to capitalise names cleanly inside a CSV',
    howToSteps: [
      'Drop or paste your contact CSV (up to 50 CSVs in batch mode).',
      'Select only the Name / City columns you want updated and set Case Type to Title Case.',
      'Click Process privately to save your neatly capitalised CSV.',
    ],
    whyPoints: [
      'Lets you target Name and City columns cleanly while leaving Email, URL, and SKU columns untouched.',
      'Batch mode handles up to 50 contact CSVs inside one ZIP.',
      'Runs locally—zero subscriber names or customer records uploaded.',
    ],
    checklistTitle: 'Name capitalisation checklist',
    checklistItems: [
      'Pick specific name columns rather than converting Email or Password/Code columns.',
      'Run Trim Whitespace first if names have accidental leading spaces.',
      'Use Smart Column Splitter afterwards if Full Name still needs splitting into First and Last Name.',
    ],
    commonPitfalls: [
      {
        issue: 'Applying Title Case blindly turns `SKU-ABC` or URLs into mixed case',
        fix: 'Always select only human-name or address columns in Configuration.',
      },
      {
        issue: 'Combined "JOHN DOE" needs separate First and Last Name fields for HubSpot/Mailchimp',
        fix: 'Chain straight into Smart Column Splitter after fixing casing.',
      },
    ],
    faqs: [
      {
        question: 'Will capitalising names touch my Email or URL columns?',
        answer:
          'No—when you choose specific columns in Configuration, every unselected column stays completely unchanged.',
      },
      {
        question: 'Can I also lowercase messy Email addresses before deduplicating?',
        answer:
          'Yes! Run Case Converter set to `lowercase` on your Email column so `Ada@Acme.com` matches `ada@acme.com`.',
      },
    ],
  },
  'find-duplicates-in-excel-column': {
    seoTitle: 'Remove Duplicate Rows from Excel/CSV Column Online | HappyCSV',
    h1Title: 'Remove Duplicates by Column (CSV & Excel Workflow)',
    metaDescription:
      'Deduplicate spreadsheet records by any key column (Email, ID, SKU, or Phone) right inside your browser—keeps first occurrences intact with zero uploads.',
    bestFor:
      'Cleaning duplicate customer records, invoices, or product rows out of CRM exports and Excel CSVs cleanly.',
    workflowContext:
      'Want to drop duplicate rows based on one specific column (like Email or Order ID) instead of matching the whole row? Export `.xlsx` via Excel to CSV if starting from Excel, drop your CSV here, pick the column, and get one clean row per key.',
    howToHeading: 'How to deduplicate rows by a specific column',
    howToSteps: [
      'Drop your CSV file (if starting from `.xlsx`, convert quickly in Excel to CSV first and chain here).',
      'Select the column to deduplicate by (for example `email` or `sku`).',
      'Click Process privately to keep the first occurrence per key and download the clean CSV.',
    ],
    whyPoints: [
      'Deduplicates reliably on a chosen key column or across full rows.',
      'Supports up to 250,000 rows locally inside a browser Web Worker.',
      'One-click export straight back into `.xlsx` via CSV to Excel on completion.',
    ],
    checklistTitle: 'Before deduplicating on a key column',
    checklistItems: [
      'Sort rows first in Sort CSV if you want the newest or highest-value row kept first.',
      'Run Trim Whitespace (and lowercase emails) beforehand so formatting differences do not dodge dedupe.',
      'Use Fuzzy Duplicate Finder separately if you suspect slight spelling typos.',
    ],
    commonPitfalls: [
      {
        issue: 'Duplicates survive because one row has `"abc "` trailing whitespace',
        fix: 'Trim whitespace first so `"abc "` and `"abc"` match cleanly.',
      },
      {
        issue: 'Want the most recent transaction row kept instead of the oldest one',
        fix: 'Sort descending by Date in Sort CSV first—Remove Duplicates keeps the first row seen from top to bottom.',
      },
    ],
    faqs: [
      {
        question: 'Can I pick a single column like Email instead of matching all columns?',
        answer:
          'Yes. Pick any header in the key column dropdown and HappyCSV removes later rows that share that key.',
      },
      {
        question: 'How do I convert an Excel workbook before deduplicating here?',
        answer:
          'Open Excel to CSV first, convert your sheet to CSV, then click Remove Duplicates directly on the completion card.',
      },
    ],
  },
  'replace-text-in-multiple-files': {
    seoTitle: 'Bulk Find & Replace Across Multiple CSV Files Online | HappyCSV',
    h1Title: 'Batch Find & Replace Across Multiple CSV Files',
    metaDescription:
      'Upload up to 50 CSV files together and run identical text find-and-replace across every data cell inside your browser—packaged in one ZIP.',
    bestFor:
      'Updating rebranded company URLs, renamed warehouse codes, or outdated status values across dozens of monthly CSVs at once.',
    workflowContext:
      'Opening 35 CSVs one by one in a text editor risks altering column header names accidentally. Dropping up to 50 CSVs here updates matching data cell text cleanly across the entire batch while keeping line-1 headers safe.',
    howToHeading: 'How to batch find and replace text across multiple CSVs',
    howToSteps: [
      'Drop up to 50 CSV files (up to 500 MB total) into the workspace to trigger Batch Mode automatically.',
      'Enter the text to find and the replacement string (leave blank to clear matching substrings).',
      'Click Process privately to download all updated CSVs inside a single ZIP archive.',
    ],
    whyPoints: [
      'Processes up to 50 files cleanly in one batch ZIP download.',
      'Protects CSV headers from accidental swaps while updating every data cell.',
      'Everything stays locally inside your browser tab.',
    ],
    checklistTitle: 'Batch text replacement checks',
    checklistItems: [
      'Verify exact casing and punctuation of your target text on File 1 Preview first.',
      'Make sure your replacement string will not collide unintentionally inside partial words (use Regex Find & Replace for word-boundary `\b` rules on smaller files).',
      'Remember batch mode returns a ZIP archive containing one CSV per uploaded file.',
    ],
    commonPitfalls: [
      {
        issue: 'Need pattern matching like changing date separators or URL paths dynamically',
        fix: 'Use Regex Find & Replace for pattern-based captures on individual CSVs up to 2 MB.',
      },
      {
        issue: 'Trying to rename a column header instead of cell values',
        fix: 'Standard Find & Replace guards headers intentionally—edit headers cleanly in CSV Editor or CSV Creator.',
      },
    ],
    faqs: [
      {
        question: 'How many files can I batch-edit together in one run?',
        answer:
          'Up to 50 CSV files (500 MB total) packaged cleanly into one downloadable ZIP.',
      },
      {
        question: 'Will batch Find & Replace rename my CSV column headers?',
        answer:
          'No. Header row names stay protected so downstream database or spreadsheet imports do not lose field mappings.',
      },
    ],
  },
  'convert-excel-to-pipe-delimited': {
    seoTitle: 'Convert Excel (.xlsx / .xls) to Pipe-Delimited CSV Workflow | HappyCSV',
    h1Title: 'Convert Excel to Pipe-Delimited Text (|)',
    metaDescription:
      'Convert Excel (.xlsx or .xls) files to CSV right here inside your browser, then switch delimiters cleanly to pipe (|) in one click.',
    bestFor:
      'Preparing legacy ERP, EDI, healthcare, or banking uploads that require pipe-delimited (`|`) text exports straight from Excel workbooks.',
    workflowContext:
      'Windows regional settings make exporting pipe-delimited files natively from Excel awkward. HappyCSV handles this cleanly in two fast offline steps: convert your `.xlsx`/`.xls` worksheet to standard CSV right here, then click **Change CSV Delimiter** on completion to switch separators from comma (,) to pipe (`|`).',
    howToHeading: 'How to turn an Excel workbook into a pipe-delimited file',
    howToSteps: [
      'Upload your `.xlsx` or `.xls` workbook right here and select the worksheet to export (optional UTF-8 BOM supported).',
      'Click Process privately to extract a clean standard CSV file locally.',
      'On the completion screen, click Change CSV Delimiter—your CSV loads automatically—and choose Pipe (`|`) as the output separator.',
    ],
    whyPoints: [
      'Two quick client-side steps replace tedious Windows Control Panel locale hacks.',
      'Properly unquotes cells holding commas before switching delimiters to pipes (`|`).',
      'Keeps proprietary banking, payroll, or ERP spreadsheets completely inside your browser.',
    ],
    checklistTitle: 'Pipe-delimited ERP export checks',
    checklistItems: [
      'Check Preview first to see whether any spreadsheet cell already contains a literal `|` character.',
      'Complete Step 1 here (Excel -> CSV), then click Change CSV Delimiter on the result screen for Step 2 (Comma -> Pipe `|`).',
      'Confirm whether your receiving portal expects UTF-8 with or without BOM.',
    ],
    commonPitfalls: [
      {
        issue: 'Changing comma to pipe blindly with text Find & Replace breaks addresses that contain commas',
        fix: 'Passing through Excel to CSV + Change CSV Delimiter respects quoted CSV cells properly so commas inside text stay intact.',
      },
      {
        issue: 'Trying to set pipe delimiter inside Step 1 directly',
        fix: 'Step 1 extracts standard RFC-4180 CSV cleanly, and clicking Change CSV Delimiter hands that exact file straight into the pipe separator step.',
      },
    ],
    faqs: [
      {
        question: 'Does Excel to CSV set pipe (|) directly or in two chained steps?',
        answer:
          'It works in two clear chained steps inside your browser: convert `.xlsx`/`.xls` to clean CSV right here, then click Change CSV Delimiter on completion to switch separators to pipe (`|`) without re-uploading.',
      },
      {
        question: 'Are cells containing commas broken when converting to pipe-delimited format?',
        answer:
          'No. HappyCSV parses quoted cell boundaries accurately before emitting pipe-delimited output.',
      },
    ],
  },
  'convert-large-csv-to-json': {
    seoTitle: 'Convert Large CSV Files to JSON Online (Up to 100 MB) | HappyCSV',
    h1Title: 'Convert Large CSV Files to JSON',
    metaDescription:
      'Convert hefty CSV files up to 100 MB (250,000 rows) into structured JSON locally inside a browser Web Worker—no slow server uploads.',
    bestFor:
      'Developers converting substantial exports or seed tables into JSON locally without uploading multi-megabyte data over slow Wi-Fi.',
    workflowContext:
      'Uploading 80 MB spreadsheets to cloud converters stalls on bandwidth and triggers strict 10 MB paywalls. Because HappyCSV parses and serialises inside a dedicated Web Worker on your machine, conversion runs at local RAM/CPU speed within our 100 MB / 250,000-row / 128 MB output bounds.',
    howToHeading: 'How to convert a large CSV to JSON privately',
    howToSteps: [
      'Drop your large CSV file (up to 100 MB, 250,000 rows, or 2 million cells) above.',
      'Preview the first rows to make sure column headers look right (use Column Manager beforehand to drop unwanted columns if shrinking output size).',
      'Click Process privately to convert inside a non-blocking Web Worker and save `.json` locally.',
    ],
    whyPoints: [
      'Runs in a background Web Worker so browser tabs stay responsive on big files.',
      'Zero upload wait time: converts directly from disk inside memory.',
      'Need line-by-line streaming for files near the 128 MB JSON cap? Use CSV to NDJSON instead.',
    ],
    checklistTitle: 'Large CSV to JSON performance checklist',
    checklistItems: [
      'Remember wide CSVs expand in JSON because every row repeats all header keys—drop unused columns via Column Manager first to keep JSON output under 128 MB.',
      'If hitting output size caps on 200k-row sheets, split into smaller parts in Split Large File or export compact NDJSON with CSV to NDJSON.',
      'Keep only one large conversion running in the tab so browser RAM stays healthy.',
    ],
    commonPitfalls: [
      {
        issue: 'An 80 MB CSV expands past 128 MB when every header name repeats on 200,000 JSON objects',
        fix: 'Drop unused columns via Column Manager first, or split into 50,000-row chunks via Split Large File.',
      },
      {
        issue: 'Destination database wants one object per line rather than one huge array',
        fix: 'Use CSV to NDJSON for compact newline-delimited JSON Lines output.',
      },
    ],
    faqs: [
      {
        question: 'What is the maximum CSV size supported for JSON conversion?',
        answer:
          'HappyCSV accepts CSV files up to 100 MB, 250,000 rows, 1,000 columns, 2 million cells, and 128 MB output per run inside your browser.',
      },
      {
        question: 'Why can a 90 MB CSV exceed 128 MB as formatted JSON?',
        answer:
          'Formatted JSON repeats every key name on every row plus indentation whitespace. Trimming unused columns first or exporting NDJSON avoids the expansion.',
      },
    ],
  },
};
