import type { ToolSeoProfile } from './types';

export const CONVERT_AND_CODE_PROFILES: Record<string, ToolSeoProfile> = {
  'pdf-to-csv': {
    seoTitle: 'PDF Text to CSV Converter - Extract Selectable PDF Text | HappyCSV',
    h1Title: 'PDF Text to CSV Converter',
    metaDescription:
      'Extract selectable text from PDF documents into one CSV row per page inside your browser (up to 500 pages and 20 MB per PDF) with zero server uploads.',
    bestFor:
      'Pulling readable page text out of digital reports and statements so you can search, filter, or tidy text lines further.',
    howToHeading: 'How to extract text from PDF to CSV',
    howToSteps: [
      'Upload a digital PDF file with selectable text (or up to 50 PDFs in batch mode, 20 MB max per PDF).',
      'Click Process privately to read text locally through the PDF.js Web Worker.',
      'Download the CSV containing one row per page.',
    ],
    whyPoints: [
      'Reads text-layer PDFs up to 500 pages right inside your browser without uploading private statements.',
      'Stops clearly if pages are image scans or blank instead of silently giving you empty output.',
      'Supports batch mode to unpack multiple PDFs into a ZIP of CSV files.',
    ],
    faqs: [
      {
        question: 'Does this reconstruct visual table grids from scanned PDFs?',
        answer:
          'No. It extracts selectable digital text layers into one CSV row per page (up to 500 pages). Scanned image pages are not OCR-parsed here.',
      },
      {
        question: 'What is the maximum PDF file size allowed?',
        answer:
          'Complex documents like PDFs are limited to 20 MB per file so browser memory stays smooth.',
      },
    ],
  },
  'image-to-excel': {
    seoTitle: 'Image Text to Excel (OCR) - Extract Image Text Online | HappyCSV',
    h1Title: 'Image Text to Excel (OCR)',
    metaDescription:
      'Recognise English text inside PNG, JPG, or WebP screenshots locally with Tesseract.js OCR and save the extracted text inside an Excel .xlsx file.',
    bestFor:
      'Pulling quick printed text from screenshots or photos straight into an Excel workbook without installing desktop OCR tools.',
    howToHeading: 'How to extract image text to Excel',
    howToSteps: [
      'Drop a clear PNG, JPG, or WebP image (or up to 50 images in batch mode, 20 MB max each).',
      'Click Process privately to run local English OCR inside your browser.',
      'Download the .xlsx workbook and inspect the recognised text.',
    ],
    whyPoints: [
      'Uses local English Tesseract OCR assets hosted directly on HappyCSV with zero remote image uploads.',
      'Outputs genuine .xlsx workbooks in single or batch ZIP mode.',
      'Honest output notes: extracts recognised text cleanly rather than guessing multi-column cell borders.',
    ],
    faqs: [
      {
        question: 'Does Image to Excel recreate exact visual table borders?',
        answer:
          'It runs English OCR on your image and places recognised text into an .xlsx sheet, so you should review row structure rather than expect pixel-exact grid layout reconstruction.',
      },
      {
        question: 'Which image formats work?',
        answer:
          'PNG, JPG/JPEG, and WebP images up to 20 MB per file are supported.',
      },
    ],
  },
  'csv-to-markdown': {
    seoTitle: 'CSV to Markdown Table Converter - Generate MD Tables Free | HappyCSV',
    h1Title: 'CSV to Markdown Table Converter',
    metaDescription:
      'Convert CSV spreadsheets into clean GitHub-flavoured Markdown tables right inside your browser. Ready for README files, docs, pull requests, and Notion.',
    bestFor:
      'Turning release metrics, benchmark rows, or API parameter sheets into neat Markdown tables in seconds.',
    howToHeading: 'How to convert CSV to a Markdown table',
    howToSteps: [
      'Drop or paste your CSV file (or up to 50 CSVs for batch ZIP export).',
      'Check the preview tab to confirm headers look accurate.',
      'Click Process privately to download a .md file containing your Markdown pipe table.',
    ],
    whyPoints: [
      'Generates clean header separators and pipe-delimited rows ready for GitHub, GitLab, and docs.',
      'Handles batch conversions of up to 50 CSV files at once.',
      'Runs completely locally with no document data sent out.',
    ],
    faqs: [
      {
        question: 'Can I paste the generated table directly into GitHub or Notion?',
        answer:
          'Yes. The output follows standard GitHub-flavoured Markdown table syntax with a header row and divider line.',
      },
      {
        question: 'Can I convert a Markdown table back into CSV later?',
        answer:
          'Yes. Use our Markdown to CSV tool whenever you need to pull a Markdown table back into spreadsheet form.',
      },
    ],
  },
  'csv-to-html': {
    seoTitle: 'CSV to HTML Table Converter - Generate Clean Table Markup | HappyCSV',
    h1Title: 'CSV to HTML Table Converter',
    metaDescription:
      'Convert CSV files into properly escaped HTML tables ready for websites, reports, and static docs right inside your browser.',
    bestFor:
      'Publishing clean static HTML data tables without hand-coding <tr> and <td> tags or risking unescaped characters.',
    howToHeading: 'How to convert CSV to an HTML table',
    howToSteps: [
      'Upload or paste your CSV file (up to 50 files in batch mode).',
      'Preview the parsed rows to make sure columns match.',
      'Click Process privately to generate your .html table file.',
    ],
    whyPoints: [
      'Escapes HTML special characters safely so angle brackets inside text never break page markup.',
      'Produces neat <table>, <thead>, and <tbody> elements.',
      'Works offline-ready in your browser with batch ZIP support.',
    ],
    faqs: [
      {
        question: 'Are special symbols like < or & escaped in the HTML output?',
        answer:
          'Yes. Cell values are HTML-escaped so raw data strings cannot inject broken tags into your page.',
      },
      {
        question: 'Can I also convert an HTML table back to CSV?',
        answer:
          'Yes. Our HTML Table to CSV converter extracts clean single HTML tables back into spreadsheet CSV format.',
      },
    ],
  },
  'csv-to-yaml': {
    seoTitle: 'CSV to YAML Converter Online - Export YAML Lists Free | HappyCSV',
    h1Title: 'CSV to YAML Converter',
    metaDescription:
      'Convert CSV rows into tidy YAML documents for DevOps configs, Kubernetes fixtures, Hugo data files, and CI pipelines inside your browser.',
    bestFor:
      'Turning environment matrices or static site lookup spreadsheets into clean YAML lists without indentation bugs.',
    howToHeading: 'How to convert CSV to YAML',
    howToSteps: [
      'Upload or paste your CSV file (or up to 50 CSVs for batch ZIP download).',
      'Verify headers cleanly in the Preview tab.',
      'Click Process privately to save your .yaml output.',
    ],
    whyPoints: [
      'Uses proper YAML serialization so colons, quotes, and multi-line strings stay valid.',
      'Ideal for static site generators, Ansible inventories, and test seed files.',
      'Processes sensitive configuration tables right on your own computer.',
    ],
    faqs: [
      {
        question: 'Does the YAML converter properly quote strings containing colons or hashes?',
        answer:
          'Yes. Output is serialized through the yaml library rather than raw string templates, keeping special characters valid.',
      },
      {
        question: 'Can I reverse YAML back into CSV?',
        answer:
          'Yes. Run YAML to CSV whenever you need to inspect a YAML list in Excel.',
      },
    ],
  },
  'csv-to-xml': {
    seoTitle: 'CSV to XML Converter Online - Structured XML Export Free | HappyCSV',
    h1Title: 'CSV to XML Converter',
    metaDescription:
      'Convert CSV spreadsheet rows into structured XML elements inside your browser with safe tag escaping and zero uploads.',
    bestFor:
      'Preparing product feeds, ERP import batches, and legacy B2B XML payloads directly from a spreadsheet.',
    howToHeading: 'How to convert CSV to XML',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Preview columns and rows to make sure headers are clean.',
      'Click Process privately to download a well-formed .xml document.',
    ],
    whyPoints: [
      'Maps CSV headers safely to XML tags and escapes special XML characters cleanly.',
      'Supports large CSV inputs up to 100 MB (subject to 128 MB output cap).',
      'Keeps private business catalogues strictly in local memory.',
    ],
    faqs: [
      {
        question: 'How does CSV to XML escape characters like &, <, or >?',
        answer:
          'All text values are properly XML-escaped so downstream XML parsers validate cleanly.',
      },
      {
        question: 'What if I receive XML and need it back as a spreadsheet?',
        answer:
          'Use our XML to CSV tool to flatten XML records and @attributes into a CSV file.',
      },
    ],
  },
  'csv-to-tsv': {
    seoTitle: 'CSV to TSV Converter Online - Comma to Tab-Separated Free | HappyCSV',
    h1Title: 'CSV to TSV Converter',
    metaDescription:
      'Convert comma-separated CSV spreadsheets into clean tab-delimited TSV (.tsv) files right inside your browser with zero uploads.',
    bestFor:
      'Preparing bulk uploads for Google Merchant Center, legacy Unix scripts, Postgres COPY tabs, or R/Python pipelines.',
    howToHeading: 'How to convert CSV to TSV',
    howToSteps: [
      'Drop or paste your comma-separated CSV file into the tool.',
      'Click Process privately to unparse rows using tab separators.',
      'Download your .tsv file straight to disk.',
    ],
    whyPoints: [
      'Handles quoted CSV cells containing embedded commas accurately before switching separators to tabs.',
      'Saves output with proper .tsv file extension.',
      'Never uploads your spreadsheet rows anywhere.',
    ],
    faqs: [
      {
        question: 'What happens to commas inside quoted CSV fields when converting to TSV?',
        answer:
          'HappyCSV parses the CSV properly first so embedded commas stay inside their cell instead of breaking columns.',
      },
      {
        question: 'Can I switch to pipe or semicolon instead of tab?',
        answer:
          'Yes. Use Change CSV Delimiter when you want semicolon, pipe (|), comma, or custom separators.',
      },
    ],
  },
  'markdown-to-csv': {
    seoTitle: 'Markdown Table to CSV Converter - Extract MD Tables Free | HappyCSV',
    h1Title: 'Markdown Table to CSV Converter',
    metaDescription:
      'Parse GitHub-flavoured Markdown tables into standard spreadsheet CSV files right inside your browser with zero uploads.',
    bestFor:
      'Moving tables copied out of documentation, GitHub issues, or LLM responses into Excel or CSV workflows.',
    howToHeading: 'How to convert a Markdown table to CSV',
    howToSteps: [
      'Upload your .md/.txt file or switch to Paste text and paste the Markdown table directly.',
      'Click Process privately to extract header and body rows.',
      'Download your .csv file or open it straight in CSV to Excel.',
    ],
    whyPoints: [
      'Strips pipe borders and alignment dashes cleanly while keeping cell text intact.',
      'Pairs with Paste text mode so copied README or chat tables convert in two clicks.',
      'Runs 100% locally in your browser.',
    ],
    faqs: [
      {
        question: 'Do I have to save a Markdown snippet as a file before converting?',
        answer:
          'No. Switch to the Paste text tab, paste your Markdown table, and click Load pasted data.',
      },
      {
        question: 'Can I turn a CSV back into a Markdown table later?',
        answer:
          'Yes. Use CSV to Markdown whenever you are ready to put edited rows back into docs.',
      },
    ],
  },
  'html-to-csv': {
    seoTitle: 'HTML Table to CSV Converter - Extract Web Tables Free | HappyCSV',
    h1Title: 'HTML Table to CSV Converter',
    metaDescription:
      'Extract one clean HTML <table> into a standard CSV spreadsheet inside your browser. Uses first row headers and strips markup safely.',
    bestFor:
      'Saving HTML report tables from internal dashboards or static HTML exports into clean CSV spreadsheets.',
    howToHeading: 'How to convert an HTML table to CSV',
    howToSteps: [
      'Upload a single-table .html/.htm snippet or paste the <table> markup into Paste text.',
      'Ensure the file contains one flat table (no nested tables or merged colspan/rowspan cells).',
      'Click Process privately to download the clean .csv file.',
    ],
    whyPoints: [
      'Decodes HTML text cleanly without evaluating scripts or rendering untrusted markup.',
      'Explicitly validates against nested tables or uneven merged cells so rows do not silently shift.',
      'Instant handoff to CSV to Excel when you want an .xlsx workbook next.',
    ],
    faqs: [
      {
        question: 'Why does HTML to CSV reject files with multiple or nested tables?',
        answer:
          'Ambiguous nested tables or merged colspan/rowspan cells often scramble columns silently. Keeping it strict to one clean table guarantees column alignment stays accurate.',
      },
      {
        question: 'Are HTML tags or scripts executed during conversion?',
        answer:
          'No. The markup is parsed purely as static tokens in memory—no scripts ever run.',
      },
    ],
  },
  'yaml-to-csv': {
    seoTitle: 'YAML to CSV Converter Online - Flatten YAML Records Free | HappyCSV',
    h1Title: 'YAML to CSV Converter',
    metaDescription:
      'Convert YAML record lists into clean CSV spreadsheets right inside your browser. Flattens nested keys while keeping scalar text intact.',
    bestFor:
      'Reviewing CI configs, static site frontmatter/data dumps, and YAML manifests in Excel or CSV tools.',
    howToHeading: 'How to convert YAML to CSV',
    howToSteps: [
      'Upload a .yaml/.yml file (up to 20 MB) or paste your YAML text directly.',
      'Ensure no YAML anchors/aliases or custom tags are used.',
      'Click Process privately to export your flattened .csv spreadsheet.',
    ],
    whyPoints: [
      'Flattens nested objects cleanly while keeping nested arrays as readable JSON text.',
      'Preserves scalar strings accurately and rejects unsafe YAML aliases/duplicate keys.',
      'Runs strictly on your own device with zero config leaks.',
    ],
    faqs: [
      {
        question: 'How are nested YAML maps exported to CSV?',
        answer:
          'Nested objects expand into dotted header columns, while nested arrays stay preserved as compact JSON strings.',
      },
      {
        question: 'Why are YAML anchors, aliases, or duplicate keys rejected?',
        answer:
          'Restricting aliases and duplicate keys avoids cyclic graph blowups and silent key overrides inside the browser.',
      },
    ],
  },
  'csv-to-latex': {
    seoTitle: 'CSV to LaTeX Table Generator - Export .tex Tabular Code | HappyCSV',
    h1Title: 'CSV to LaTeX Table Generator',
    metaDescription:
      'Generate ready-to-compile LaTeX tabular environments from CSV files inside your browser. Escapes special TeX characters cleanly.',
    bestFor:
      'Researchers, university projects, and technical writers putting experiment results into Overleaf or LaTeX papers without hand-typing ampersands.',
    howToHeading: 'How to convert CSV to a LaTeX table',
    howToSteps: [
      'Upload or paste your CSV dataset.',
      'Verify headers and row precision in the preview grid.',
      'Click Process privately to download a ready-to-paste .tex table.',
    ],
    whyPoints: [
      'Generates clean LaTeX tabular rows with escaped special characters so builds compile cleanly.',
      'Works completely offline inside your browser—ideal for unpublished research data.',
      'Saves hours of manual formatting before paper deadlines.',
    ],
    faqs: [
      {
        question: 'Does CSV to LaTeX escape %, $, _, and & inside cells?',
        answer:
          'Yes. Special LaTeX characters are escaped properly so your Overleaf or pdflatex document compiles without errors.',
      },
      {
        question: 'Can I inspect my numbers before generating the .tex file?',
        answer:
          'Yes. Switch between Preview and Summary tabs in the workspace before running the export.',
      },
    ],
  },
  'csv-to-php': {
    seoTitle: 'CSV to PHP Array Converter - Generate PHP Code Free | HappyCSV',
    h1Title: 'CSV to PHP Array Converter',
    metaDescription:
      'Turn CSV tables into properly escaped associative PHP arrays (.php) right inside your browser for Laravel seeders and WordPress fixtures.',
    bestFor:
      'PHP developers building quick Laravel seed arrays, config lookup tables, or unit test fixtures from a spreadsheet.',
    howToHeading: 'How to convert CSV to a PHP array',
    howToSteps: [
      'Upload or paste your CSV table into the workspace.',
      'Inspect headers and cell values in Preview.',
      'Click Process privately to download valid .php array code.',
    ],
    whyPoints: [
      'Escapes quotes and backslashes cleanly so generated PHP parses with zero syntax errors.',
      'Great for Laravel database seeders, WordPress lookups, and PHPUnit fixtures.',
      'Runs locally with zero server uploads.',
    ],
    faqs: [
      {
        question: 'What PHP syntax does this output?',
        answer:
          'It outputs modern short array syntax ([ ... ]) with associative keys matching your CSV headers.',
      },
      {
        question: 'Can I generate SQL INSERT queries from the same CSV?',
        answer:
          'Yes. Use CSV to SQL if you prefer raw MySQL or PostgreSQL INSERT statements over PHP arrays.',
      },
    ],
  },
  'csv-to-ruby': {
    seoTitle: 'CSV to Ruby Hash Array Converter - Export .rb Data Free | HappyCSV',
    h1Title: 'CSV to Ruby Hash Array Converter',
    metaDescription:
      'Convert CSV spreadsheets into Ruby hash arrays (.rb) locally inside your browser for Rails seeds, Rake tasks, and RSpec fixtures.',
    bestFor:
      'Rails and Ruby engineers turning lookup spreadsheets into ready-to-run db/seeds.rb arrays without manual quoting.',
    howToHeading: 'How to convert CSV to a Ruby array of hashes',
    howToSteps: [
      'Drop or paste your CSV file into the tool.',
      'Review column headers in Preview.',
      'Click Process privately to download valid .rb code.',
    ],
    whyPoints: [
      'Formats every CSV row as a clean Ruby hash using your spreadsheet headers as keys.',
      'Safely escapes quotes and newlines inside string values.',
      'Keeps proprietary seed data strictly on your development machine.',
    ],
    faqs: [
      {
        question: 'Where is CSV to Ruby output most useful?',
        answer:
          'Copy the generated array straight into Rails db/seeds.rb, Rake scripts, or RSpec fixture helpers.',
      },
      {
        question: 'Are string quotes and special characters escaped?',
        answer:
          'Yes. String literals are properly escaped so the .rb file stays valid Ruby.',
      },
    ],
  },
  'sql-create-table': {
    seoTitle: 'CSV to SQL CREATE TABLE Generator - Infer DDL Online | HappyCSV',
    h1Title: 'SQL CREATE TABLE Generator',
    metaDescription:
      'Infer SQL CREATE TABLE DDL statements directly from CSV headers and sample values inside your browser. Choose ANSI, PostgreSQL, MySQL, SQLite, or SQL Server.',
    bestFor:
      'Creating matching database table schemas cleanly before running CSV imports or SQL INSERT scripts.',
    howToHeading: 'How to generate a CREATE TABLE statement from CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Set your table name and choose the SQL dialect (ANSI, PostgreSQL, MySQL, SQLite, or SQL Server).',
      'Click Process privately to download the generated .sql DDL file.',
    ],
    whyPoints: [
      'Inspects column values to suggest sensible SQL column types across rows automatically.',
      'Supports 5 major SQL dialects and pairs directly with CSV to SQL INSERT generation.',
      'Sanitises table and column identifiers properly per SQL dialect.',
    ],
    faqs: [
      {
        question: 'Does SQL CREATE TABLE run on sample rows only or inspect full column values?',
        answer:
          'It scans column values across your uploaded dataset so numeric, boolean, date, or text types reflect real data before creating the schema.',
      },
      {
        question: 'Should I generate INSERT statements separately?',
        answer:
          'Run CSV to SQL for INSERT statements, or use CSV to SQLite when you want CREATE TABLE and INSERT together in one SQLite script.',
      },
    ],
  },
  'sql-update': {
    seoTitle: 'CSV to SQL UPDATE Statement Generator - Bulk SQL Updates | HappyCSV',
    h1Title: 'SQL UPDATE Generator',
    metaDescription:
      'Generate safe SQL UPDATE queries with a WHERE key condition from every row of a CSV file inside your browser—zero database uploads.',
    bestFor:
      'Building bulk price, status, or inventory SQL UPDATE scripts from an approved spreadsheet before review.',
    howToHeading: 'How to generate SQL UPDATE statements from CSV',
    howToSteps: [
      'Upload or paste your CSV containing the key column (for example id or sku) and updated fields.',
      'Enter your target table name, choose the SQL dialect, and pick the WHERE key column.',
      'Click Process privately to download your .sql UPDATE script.',
    ],
    whyPoints: [
      'Maps one key column cleanly into each statement’s WHERE clause while updating the remaining columns.',
      'Supports ANSI, PostgreSQL, MySQL, SQLite, and SQL Server quoting conventions.',
      'Lets you review every SQL statement offline before running inside your DB client.',
    ],
    faqs: [
      {
        question: 'How does SQL UPDATE know which column goes in the WHERE clause?',
        answer:
          'You select the matching identifier column (such as id or email) in the configuration panel, and every other column populates the SET clause.',
      },
      {
        question: 'Are production credentials or data sent anywhere?',
        answer:
          'No. The entire SQL script is built inside your browser Web Worker.',
      },
    ],
  },
  'sql-delete': {
    seoTitle: 'CSV to SQL DELETE Statement Generator - Export DELETE Queries | HappyCSV',
    h1Title: 'SQL DELETE Generator',
    metaDescription:
      'Turn a CSV list of IDs or keys into reviewed SQL DELETE statements inside your browser. Choose your table name, key column, and SQL dialect.',
    bestFor:
      'Generating clean, auditable bulk DELETE scripts from a reviewed list of cancelled IDs or test records.',
    howToHeading: 'How to generate SQL DELETE statements from CSV',
    howToSteps: [
      'Upload or paste a CSV containing the IDs or keys to target.',
      'Enter the target table name, choose the SQL dialect, and select the WHERE key column.',
      'Click Process privately to download the .sql script for review.',
    ],
    whyPoints: [
      'Quotes string keys and numeric keys safely according to your chosen SQL dialect.',
      'Produces explicit per-row or key-targeted statements ready to wrap in a database transaction.',
      'Runs 100% locally—never asks for a database connection string.',
    ],
    faqs: [
      {
        question: 'Why generate DELETE statements instead of uploading data somewhere?',
        answer:
          'Generating an offline .sql file lets you wrap the script in BEGIN / ROLLBACK first and run it safely through your internal change review.',
      },
      {
        question: 'Which SQL dialects are supported?',
        answer:
          'ANSI SQL, PostgreSQL, MySQL, SQLite, and SQL Server quoting styles are supported.',
      },
    ],
  },
  'sql-to-csv': {
    seoTitle: 'SQL INSERT to CSV Converter Online - Parse .sql Dumps Free | HappyCSV',
    h1Title: 'SQL INSERT to CSV Converter',
    metaDescription:
      'Convert SQL INSERT INTO statements with explicit columns and literal values back into a tidy CSV spreadsheet inside your browser.',
    bestFor:
      'Extracting seed rows out of .sql scripts or migration files so operations teams can review them in Excel.',
    howToHeading: 'How to convert SQL INSERT statements to CSV',
    howToSteps: [
      'Upload or paste a .sql file (20 MB max) containing INSERT INTO statements for one table.',
      'Choose the matching SQL dialect (ANSI/Postgres vs MySQL backslash escaping).',
      'Click Process privately to download a flat CSV spreadsheet.',
    ],
    whyPoints: [
      'Supports explicit column lists, multi-row VALUES tuples, NULLs, booleans, and numbers accurately.',
      'Handles dialect differences such as MySQL backslash escapes cleanly.',
      'Keeps database backup excerpts strictly inside local memory.',
    ],
    faqs: [
      {
        question: 'Does SQL to CSV parse full database dumps containing CREATE TABLE and triggers?',
        answer:
          'No. It focuses strictly on INSERT statements with explicit columns and literal values for one table per file, rejecting schema DDL or function expressions cleanly.',
      },
      {
        question: 'Why does dialect selection matter when parsing SQL to CSV?',
        answer:
          'MySQL treats backslashes inside string literals differently from ANSI SQL and PostgreSQL, so picking the right dialect prevents shifted quotes.',
      },
    ],
  },
  'csv-to-ndjson': {
    seoTitle: 'CSV to NDJSON Converter Online - Newline-Delimited JSON | HappyCSV',
    h1Title: 'CSV to NDJSON Converter',
    metaDescription:
      'Convert CSV spreadsheets into newline-delimited JSON (.ndjson / JSON Lines) right inside your browser for BigQuery, Elasticsearch, and streaming pipelines.',
    bestFor:
      'Preparing spreadsheet tables for BigQuery loads, Elasticsearch bulk APIs, and log ingestion scripts.',
    howToHeading: 'How to convert CSV to NDJSON',
    howToSteps: [
      'Drop or paste your CSV file into the converter.',
      'Check column headers in Preview.',
      'Click Process privately to export one compact JSON object per line (.ndjson).',
    ],
    whyPoints: [
      'Writes strict JSON Lines format with zero wrapper brackets so streaming tools ingest row by row.',
      'Supports up to 100 MB CSV input locally inside a Web Worker.',
      'Fast handoff to NDJSON to CSV or CSV to Parquet when needed.',
    ],
    faqs: [
      {
        question: 'What is the difference between JSON and NDJSON?',
        answer:
          'Standard JSON puts all records inside one array, whereas NDJSON puts one standalone JSON object on each line so BigQuery and CLI tools can stream it line by line.',
      },
      {
        question: 'Does Google BigQuery accept .ndjson exported from here?',
        answer:
          'Yes. Newline-delimited JSON is BigQuery’s native JSON load format.',
      },
    ],
  },
  'ndjson-to-csv': {
    seoTitle: 'NDJSON to CSV Converter Online - JSON Lines to Spreadsheet | HappyCSV',
    h1Title: 'NDJSON to CSV Converter',
    metaDescription:
      'Flatten newline-delimited JSON (.ndjson or .jsonl) logs and records into a clean CSV spreadsheet right inside your browser with zero uploads.',
    bestFor:
      'Inspecting BigQuery exports, structured log extracts, or webhook NDJSON dumps inside Excel or CSV tools.',
    howToHeading: 'How to convert NDJSON / JSONL to CSV',
    howToSteps: [
      'Upload your .ndjson or .jsonl file (20 MB complex document limit) or paste lines in Paste text.',
      'Choose whether nested arrays should stay stringified or explode across rows.',
      'Click Process privately to download a flat CSV spreadsheet.',
    ],
    whyPoints: [
      'Unions keys seen across lines automatically even when optional fields only appear on some log lines.',
      'Flattens nested objects into dotted header columns safely.',
      'Keeps private API logs strictly on your own device.',
    ],
    faqs: [
      {
        question: 'What if different JSON lines contain slightly different keys?',
        answer:
          'HappyCSV collects the union of keys across records and aligns every row cleanly under its matching column header.',
      },
      {
        question: 'Does this support both .ndjson and .jsonl extensions?',
        answer:
          'Yes. Both .ndjson and .jsonl files (or pasted lines) work identically.',
      },
    ],
  },
  'csv-to-geojson': {
    seoTitle: 'CSV to GeoJSON Converter Online - Coordinates to Map Data | HappyCSV',
    h1Title: 'CSV to GeoJSON Converter',
    metaDescription:
      'Convert CSV files with latitude and longitude columns into valid GeoJSON FeatureCollection files inside your browser for QGIS, Mapbox, and Leaflet.',
    bestFor:
      'Plotting store locations, delivery stops, or survey points on web maps straight from an address spreadsheet.',
    howToHeading: 'How to convert CSV coordinates to GeoJSON',
    howToSteps: [
      'Upload or paste a CSV containing latitude and longitude columns.',
      'Select your latitude and longitude columns (or keep auto-detected columns).',
      'Click Process privately to export your .geojson FeatureCollection.',
    ],
    whyPoints: [
      'Auto-detects common latitude/longitude header variations and puts [lon, lat] in the GeoJSON standard order.',
      'Preserves remaining CSV columns as feature properties.',
      'Runs locally—ideal for sensitive site, route, or customer location coordinates.',
    ],
    faqs: [
      {
        question: 'Does HappyCSV order GeoJSON coordinates as [longitude, latitude]?',
        answer:
          'Yes. Per RFC 7946 GeoJSON specification, Point coordinates are always output in [longitude, latitude] order.',
      },
      {
        question: 'Can I turn a GeoJSON file back into CSV later?',
        answer:
          'Yes. Use GeoJSON to CSV to flatten Point coordinates and feature properties back into spreadsheet columns.',
      },
    ],
  },
  'geojson-to-csv': {
    seoTitle: 'GeoJSON to CSV Converter Online - Flatten Map Features Free | HappyCSV',
    h1Title: 'GeoJSON to CSV Converter',
    metaDescription:
      'Convert GeoJSON FeatureCollections into spreadsheet CSV files right inside your browser. Extracts Point coordinates and prefixes feature properties safely.',
    bestFor:
      'Exporting GIS point layers and map attributes so operations teams can filter or edit them in Excel.',
    howToHeading: 'How to convert GeoJSON to CSV',
    howToSteps: [
      'Upload a .geojson or .json FeatureCollection (20 MB limit) or paste it directly.',
      'Click Process privately to extract geometry coordinates and properties.',
      'Download your clean CSV spreadsheet.',
    ],
    whyPoints: [
      'Adds convenience latitude and longitude columns for Point features while preserving full geometry JSON.',
      'Namespaces feature properties with a property. prefix to avoid column collisions.',
      'Never sends private map polygons or store records off your machine.',
    ],
    faqs: [
      {
        question: 'What happens to LineString or Polygon geometries?',
        answer:
          'Point features get dedicated latitude/longitude convenience columns, while non-point geometries are kept intact as JSON strings alongside the original feature.',
      },
      {
        question: 'Why do exported headers start with property.?',
        answer:
          'Adding a property. prefix guarantees user attributes never overwrite reserved geometry or coordinate columns.',
      },
    ],
  },
  'csv-to-ics': {
    seoTitle: 'CSV to ICS Converter Online - Create Calendar Events Free | HappyCSV',
    h1Title: 'CSV to ICS (iCalendar) Converter',
    metaDescription:
      'Convert event spreadsheets into standard .ics calendar files for Google Calendar, Outlook, and Apple Calendar right inside your browser.',
    bestFor:
      'Publishing team schedules, holiday rosters, school timetables, or conference tracks straight from a spreadsheet.',
    howToHeading: 'How to convert CSV rows into an ICS calendar file',
    howToSteps: [
      'Upload or paste a CSV containing event summary and date columns (YYYY-MM-DD or explicit ISO timestamps with Z/offset).',
      'Map the start date, summary, and optional end date or description columns.',
      'Click Process privately to download a ready-to-import .ics calendar file.',
    ],
    whyPoints: [
      'Requires explicit YYYY-MM-DD dates or timezone-aware ISO timestamps so ambiguous local dates never shift silently.',
      'Exports clean RFC-5545 VEVENT records compatible with Google Calendar, Outlook, and Apple Calendar.',
      'Processes private internal schedules locally in your browser.',
    ],
    faqs: [
      {
        question: 'What date format should my CSV use for CSV to ICS?',
        answer:
          'Use YYYY-MM-DD for all-day events, or full ISO timestamps with Z or a timezone offset (for example 2026-12-01T09:00:00Z). Ambiguous strings like 03/04/2026 are rejected cleanly.',
      },
      {
        question: 'Can I export an .ics calendar back into a spreadsheet later?',
        answer:
          'Yes. Use ICS to CSV to pull events out of an existing calendar export.',
      },
    ],
  },
  'ics-to-csv': {
    seoTitle: 'ICS to CSV Converter Online - Export Calendar Events Free | HappyCSV',
    h1Title: 'ICS to CSV Converter',
    metaDescription:
      'Extract calendar events from .ics iCalendar files into clean CSV spreadsheets inside your browser while retaining dates, recurrence rules, and timezones.',
    bestFor:
      'Auditing busy calendars, billing project hours from calendar backups, or migrating event lists into spreadsheets.',
    howToHeading: 'How to convert an ICS calendar file to CSV',
    howToSteps: [
      'Upload your .ics file (up to 20 MB) or paste raw VCALENDAR text in Paste text.',
      'Click Process privately to parse each VEVENT record.',
      'Download the CSV and open it in Excel or CSV to Excel.',
    ],
    whyPoints: [
      'Produces one clear row per VEVENT without silently discarding recurrence rules or timezone IDs.',
      'Keeps original event dates and summary fields readable for reporting.',
      'Private work calendars stay completely inside your browser.',
    ],
    faqs: [
      {
        question: 'Does ICS to CSV expand recurring meetings into dozens of duplicate rows?',
        answer:
          'No. Each VEVENT becomes one row with its original start/end values and recurrence rule (RRULE) preserved intact.',
      },
      {
        question: 'How do I share the extracted events in Excel?',
        answer:
          'Once conversion finishes, click CSV to Excel right on the completion screen to pack it into an .xlsx workbook.',
      },
    ],
  },
  'csv-to-sqlite': {
    seoTitle: 'CSV to SQLite Script Converter - CREATE & INSERT SQL Free | HappyCSV',
    h1Title: 'CSV to SQLite Script Generator',
    metaDescription:
      'Generate a complete SQLite CREATE TABLE and INSERT .sql import script directly from your CSV spreadsheet inside your browser with zero uploads.',
    bestFor:
      'Creating fast SQLite seed scripts for mobile apps, prototypes, Datasette tables, or local Python experiments.',
    howToHeading: 'How to generate a SQLite import script from CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Set your desired SQLite table name in Configuration.',
      'Click Process privately to download a ready-to-run .sql script.',
    ],
    whyPoints: [
      'Generates CREATE TABLE schema plus wrapped INSERT statements in one clean .sql file.',
      'Honest about output: produces a plain text .sql script (not a binary .db file) so you can inspect it before running sqlite3.',
      'Sanitises SQLite identifiers and quotes values safely.',
    ],
    faqs: [
      {
        question: 'Does this download a binary .db file or a .sql script?',
        answer:
          'It generates a .sql text script containing CREATE TABLE and INSERT INTO statements that you load into SQLite with `sqlite3 app.db < data.sql`.',
      },
      {
        question: 'Is there any risk of SQL injection from dirty CSV cell text?',
        answer:
          'Identifiers and string literals are properly quoted for SQLite so odd punctuation inside cells will not break the script.',
      },
    ],
  },
};
