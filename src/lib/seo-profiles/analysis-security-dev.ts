import type { ToolSeoProfile } from './types';

export const ANALYSIS_SECURITY_DEV_PROFILES: Record<string, ToolSeoProfile> = {
  'column-statistics': {
    seoTitle: 'CSV Column Statistics Online - Min, Max, Mean & Median Free | HappyCSV',
    h1Title: 'CSV Column Statistics',
    metaDescription:
      'Compute min, max, mean, median, and standard deviation for numeric columns inside your CSV without uploading data anywhere.',
    bestFor:
      'Checking summary numbers across invoices, test scores, order totals, or sensor logs straight in your browser.',
    howToHeading: 'How to calculate summary statistics for CSV columns',
    howToSteps: [
      'Upload or paste your CSV dataset (up to 100 MB).',
      'Review automatic counts in the Summary tab or click Process privately for a full downloadable statistics CSV.',
      'Download the min, max, mean, median, and count summary.',
    ],
    whyPoints: [
      'Uses numerically stable variance calculations inside a browser Web Worker.',
      'Reports numeric coverage clearly without choking on blank cells or currency text.',
      'Keeps financial and internal metrics strictly offline-ready.',
    ],
    faqs: [
      {
        question: 'Which numeric metrics are reported per column?',
        answer:
          'Numeric fields report non-empty count, minimum, maximum, mean average, median, and spread metrics.',
      },
      {
        question: 'What if some columns contain text or mixed strings?',
        answer:
          'Non-numeric values are ignored cleanly during math summaries, or you can run Data Profiler for full column profiling across text and numbers.',
      },
    ],
  },
  'data-profiler': {
    seoTitle: 'CSV Data Profiler Online - Audit Columns, Nulls & Types | HappyCSV',
    h1Title: 'CSV Data Profiler',
    metaDescription:
      'Profile every column of your CSV right inside your browser—inspect inferred data types, missing counts, distinct cardinality, and top values.',
    bestFor:
      'Getting a quick bird’s-eye audit of an unfamiliar vendor CSV before writing ETL pipelines or SQL tables.',
    howToHeading: 'How to profile a CSV file locally',
    howToSteps: [
      'Drop or paste any CSV spreadsheet (up to 100 MB).',
      'Click Process privately to compute type coverage, null rates, and distinct value counts.',
      'Download your column profile report.',
    ],
    whyPoints: [
      'Summarises null counts, unique cardinality, and detected types per column in one scan.',
      'Spots surprise ID collisions or 99%-empty columns before imports run.',
      'Zero data ever leaves your device.',
    ],
    faqs: [
      {
        question: 'How does Data Profiler differ from Column Statistics?',
        answer:
          'Column Statistics focuses on numeric math summaries (mean, median, min, max), while Data Profiler audits completeness, uniqueness, and detected types across all columns.',
      },
      {
        question: 'Can I preview quick column stats without downloading a report?',
        answer:
          'Yes. Check the Summary tab directly in the workspace right after dropping your CSV.',
      },
    ],
  },
  'frequency-analysis': {
    seoTitle: 'CSV Frequency Analysis Online - Count Top Column Values | HappyCSV',
    h1Title: 'CSV Frequency & Value Distribution',
    metaDescription:
      'Count how often each value appears in a CSV column right inside your browser—spot dominant categories, typos, and unexpected labels fast.',
    bestFor:
      'Checking country counts, order statuses, UTM sources, or survey answers without writing Excel COUNTIF formulas.',
    howToHeading: 'How to run value frequency analysis on a CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Select the column you want to tally in Configuration.',
      'Click Process privately to download value counts sorted by frequency.',
    ],
    whyPoints: [
      'Replaces manual Pivot Tables and COUNTIF formulas for quick distribution checks.',
      'Reveals sneaky typos like "lagos" vs "Lagos " immediately.',
      'Runs privately on up to 250,000 rows in your browser.',
    ],
    faqs: [
      {
        question: 'Should I trim whitespace before counting frequencies?',
        answer:
          'If your file has messy spacing, running Trim Whitespace first ensures "Paid " and "Paid" combine cleanly into one bucket.',
      },
      {
        question: 'What if I just want the deduplicated list without counts?',
        answer:
          'Use Extract Unique CSV Values whenever you only need a sorted unique list of non-empty entries.',
      },
    ],
  },
  'correlation-analysis': {
    seoTitle: 'CSV Correlation Matrix Online - Pearson Correlation Free | HappyCSV',
    h1Title: 'CSV Pearson Correlation Matrix',
    metaDescription:
      'Calculate a numerically stable Pearson correlation matrix across numeric CSV columns right inside your browser—zero cloud uploads.',
    bestFor:
      'Checking linear relationships between ad spend, conversions, temperature, or financial series quickly without opening Python or R.',
    howToHeading: 'How to compute correlations between CSV columns',
    howToSteps: [
      'Upload or paste a CSV containing at least two numeric columns.',
      'Inspect numeric columns cleanly in Summary.',
      'Click Process privately to generate the pairwise Pearson r correlation matrix CSV.',
    ],
    whyPoints: [
      'Uses centred running Welford/covariance arithmetic so large shifted values (such as timestamps or invoice IDs) stay numerically stable.',
      'Handles up to 250,000 rows locally in a Web Worker.',
      'Never exposes confidential sales or research data.',
    ],
    faqs: [
      {
        question: 'Which correlation method is computed?',
        answer:
          'HappyCSV computes pairwise Pearson correlation coefficients (from -1.0 to +1.0) across numeric columns using a numerically stable single-pass centred formula.',
      },
      {
        question: 'Why might a column show N/A or empty in the matrix?',
        answer:
          'Columns with zero variance (every number identical) or fewer than two paired numeric rows have an undefined Pearson denominator.',
      },
    ],
  },
  'outlier-detection': {
    seoTitle: 'CSV Outlier Detection Online - IQR & Z-Score Anomaly Finder | HappyCSV',
    h1Title: 'CSV Outlier Detection (IQR & Z-Score)',
    metaDescription:
      'Flag numeric outliers in a CSV column using IQR or Z-Score thresholds inside your browser. Download flagged rows without modifying original values.',
    bestFor:
      'Catching accidental extra-zero invoice typos ($100000 instead of $1000) or noisy telemetry readings before monthly close.',
    howToHeading: 'How to detect outliers in a CSV column',
    howToSteps: [
      'Upload or paste your CSV file into the tool.',
      'Select the numeric column to inspect and choose IQR or Z-Score detection.',
      'Click Process privately to download matching outlier rows (or confirm zero outliers found).',
    ],
    whyPoints: [
      'Supports both median-based IQR (resistant to skewed extremes) and standard-deviation Z-Score filtering.',
      'Reports an honest count cleanly when zero rows breach the outlier threshold.',
      'Keeps financial anomalies on your local computer.',
    ],
    faqs: [
      {
        question: 'Should I use IQR or Z-Score?',
        answer:
          'IQR works better for skewed datasets like order prices or salaries, whereas Z-Score suits roughly bell-shaped measurements.',
      },
      {
        question: 'Are flagged rows automatically deleted from my CSV?',
        answer:
          'No. Outliers are surfaced for inspection so you never drop real high-value orders by accident.',
      },
    ],
  },
  'quality-score': {
    seoTitle: 'CSV Quality Score Online - Check Completeness & Null Rate | HappyCSV',
    h1Title: 'CSV Completeness Score',
    metaDescription:
      'Measure the percentage of populated cells across your CSV inside your browser and spot blank spots quickly with zero uploads.',
    bestFor:
      'Scoring vendor lists or CRM dumps quickly for missing values before sending campaigns.',
    howToHeading: 'How to check your CSV completeness score',
    howToSteps: [
      'Drop or paste your CSV file into the workspace.',
      'Check the Quality tab for per-column completeness or run Process privately for a plain-text report.',
      'Download your `.txt` completeness report.',
    ],
    whyPoints: [
      'Measures exact populated-cell share cleanly across rows and columns.',
      'Explicitly clear scope: reports missing/empty cell ratios rather than claiming semantic domain correctness.',
      'Follow up straight into Missing Value Report or Remove Empty Rows.',
    ],
    faqs: [
      {
        question: 'What does CSV Completeness Score measure?',
        answer:
          'It calculates the ratio of populated cells versus empty cells across your file. It does not validate business rules or format syntax on its own—use CSV Validator or CSV Diagnostic for format checks.',
      },
      {
        question: 'How can I fill or remove missing values afterwards?',
        answer:
          'Run Missing Value Report to pinpoint which columns have gaps, or Filter Rows ("Is not empty") to isolate complete records.',
      },
    ],
  },
  'type-detector': {
    seoTitle: 'CSV Column Type Detector Online - Infer Strings, Dates & Numbers | HappyCSV',
    h1Title: 'CSV Column Type Detector',
    metaDescription:
      'Inspect every column in a CSV to detect integers, decimals, booleans, dates, emails, and mixed types right inside your browser.',
    bestFor:
      'Auditing mixed column types before generating database DDL scripts or running Python/SQL ingestion.',
    howToHeading: 'How to detect CSV column data types',
    howToSteps: [
      'Upload or paste your CSV file (up to 100 MB).',
      'Click Process privately to scan non-empty values per column.',
      'Download the inferred type summary CSV.',
    ],
    whyPoints: [
      'Identifies integer, float, boolean, date, email, URL, and text patterns accurately.',
      'Helps spot mixed-type dirty columns early (like "N/A" inside an integer Amount column).',
      'Pairs naturally with SQL CREATE TABLE and CSV Schema Generator.',
    ],
    faqs: [
      {
        question: 'Why does a numeric column show up as String/Mixed?',
        answer:
          'Even a few placeholder entries like "N/A", "-", or "TBD" force databases to treat the whole column as text until cleaned with Find & Replace.',
      },
      {
        question: 'Can I turn inferred types straight into JSON Schema?',
        answer:
          'Yes. Run CSV Schema Generator for an instant JSON Schema file.',
      },
    ],
  },
  'missing-values': {
    seoTitle: 'CSV Missing Value Report Online - Find Blank Cells per Column | HappyCSV',
    h1Title: 'CSV Missing Value Report',
    metaDescription:
      'Count blank cells and calculate missingness percentages for every column in your CSV right inside your browser with zero uploads.',
    bestFor:
      'Spotting broken fields across CRM syncs, survey exports, or scraped product tables before analytics runs.',
    howToHeading: 'How to generate a missing value report from CSV',
    howToSteps: [
      'Drop or paste your CSV file into the workspace.',
      'Click Process privately to tally empty counts and percentages column by column.',
      'Download the missing-values breakdown CSV.',
    ],
    whyPoints: [
      'Pinpoints exactly which columns are mostly empty so you can clean or drop them.',
      'Works fast across files up to 250,000 rows in a Web Worker.',
      'Pairs straight with Remove Empty Columns and Remove Empty Rows.',
    ],
    faqs: [
      {
        question: 'Do whitespace-only cells count as missing?',
        answer:
          'Yes. Cells containing only spaces or tabs count as empty so sneaky whitespace gaps do not hide as populated fields.',
      },
      {
        question: 'How do I isolate rows missing an Email or Phone value?',
        answer:
          'Switch to Filter Rows and pick the column with the "Is empty" operator.',
      },
    ],
  },
  'csv-stats': {
    seoTitle: 'CSV Row and Column Counter Online - Instant File Summary | HappyCSV',
    h1Title: 'CSV Row & Column Count',
    metaDescription:
      'Get exact CSV data row counts, column counts, byte size, and header names cleanly in JSON right inside your browser—even for 100 MB exports.',
    bestFor:
      'Confirming exact row totals before or after an import/migration without freezing Excel.',
    howToHeading: 'How to count rows and columns in a CSV privately',
    howToSteps: [
      'Drop or paste your CSV file (up to 100 MB).',
      'Click Process privately to count records accurately with quoted multi-line cells respected.',
      'Download the structured .json summary.',
    ],
    whyPoints: [
      'Unlike naive line-count (`wc -l`), counts logical CSV records properly even when cells contain wrapped newlines.',
      'Lists exact header names, row count, column count, and file size.',
      'Works completely offline inside your browser.',
    ],
    faqs: [
      {
        question: 'Does this exclude the header row from the row count?',
        answer:
          'Yes. Data rows and header columns are reported clearly so multi-line text cells never skew your record tally.',
      },
      {
        question: 'What is the largest CSV I can count here?',
        answer:
          'HappyCSV accepts CSV files up to 100 MB inside your browser.',
      },
    ],
  },
  'csv-unique-values': {
    seoTitle: 'Extract Unique CSV Values Online - Distinct List per Column | HappyCSV',
    h1Title: 'Extract Unique CSV Values',
    metaDescription:
      'Pull a sorted, deduplicated list of non-empty values from any single CSV column inside your browser for dropdowns, allowlists, and checks.',
    bestFor:
      'Extracting all unique countries, SKUs, categories, or tags from a messy spreadsheet cleanly in seconds.',
    howToHeading: 'How to extract unique values from a CSV column',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Select the column whose unique values you want to extract.',
      'Click Process privately to download a single-column sorted CSV of distinct non-empty entries.',
    ],
    whyPoints: [
      'Outputs a clean sorted list with blank cells omitted automatically.',
      'Faster and simpler than copying columns into Excel and running Remove Duplicates manually.',
      'Runs 100% inside browser memory.',
    ],
    faqs: [
      {
        question: 'Are empty cells included in the unique list?',
        answer:
          'No. Blank values are skipped so you only get actual populated distinct items.',
      },
      {
        question: 'What if I want the count for each distinct value as well?',
        answer:
          'Run Frequency Analysis on the same column to include counts beside every distinct item.',
      },
    ],
  },
  'mock-data-generator': {
    seoTitle: 'Mock CSV Data Generator Online - Generate Realistic Sample CSV | HappyCSV',
    h1Title: 'Mock CSV Data Generator',
    metaDescription:
      'Generate realistic synthetic CSV test datasets (names, emails, IDs, dates) right inside your browser with configurable row count and zero uploads.',
    bestFor:
      'Seeding QA tests, demo dashboards, tutorials, and benchmark benchmarks without exposing real customer records.',
    howToHeading: 'How to generate a mock CSV dataset',
    howToSteps: [
      'Set the number of rows you want generated in Configuration (default 100 rows).',
      'Click Process privately—no input file upload is required.',
      'Download your generated CSV or open it straight in CSV Viewer or CSV to Excel.',
    ],
    whyPoints: [
      'Starts straight in configuration mode—no file upload needed.',
      'Generates realistic structured test columns cleanly inside your browser.',
      'Zero risk of accidentally leaking real PII in screenshots or staging databases.',
    ],
    faqs: [
      {
        question: 'Do I need to upload a file to use Mock Data Generator?',
        answer:
          'No. Just specify how many mock rows you need and click Process privately.',
      },
      {
        question: 'Can I convert the generated mock CSV straight to JSON or SQL?',
        answer:
          'Yes. Use the next-step buttons on completion to pass the mock CSV into CSV to SQL or CSV to JSON.',
      },
    ],
  },
  'prettify-json': {
    seoTitle: 'JSON Prettifier & Formatter Online - Readable 2-Space JSON | HappyCSV',
    h1Title: 'JSON Prettifier & Formatter',
    metaDescription:
      'Format minified single-line JSON files into clean, indented readable JSON inside your browser—supports files up to 20 MB with zero uploads.',
    bestFor:
      'Reading compact API payloads, GeoJSON dumps, or config blobs clearly without leaking tokens into external web paste sites.',
    howToHeading: 'How to format and prettify JSON privately',
    howToSteps: [
      'Drop your .json file (up to 20 MB) or switch to Paste text and paste raw JSON.',
      'Click Process privately to parse and pretty-print with neat indentation.',
      'Download the formatted .json file.',
    ],
    whyPoints: [
      'Validates JSON structure cleanly while formatting—rejects trailing garbage with clear error notes.',
      'Never sends API responses or auth tokens over the internet like random web formatters do.',
      'Hands cleanly over to JSON to CSV if you want a spreadsheet next.',
    ],
    faqs: [
      {
        question: 'Is it safe to paste confidential API JSON responses here?',
        answer:
          'Yes. Parsing and formatting execute locally inside your browser—nothing goes to any remote server.',
      },
      {
        question: 'Can I compress formatted JSON back into one line later?',
        answer:
          'Yes. Use Minify JSON whenever you want compact output.',
      },
    ],
  },
  'regex-replace': {
    seoTitle: 'CSV Regex Find & Replace Online - Pattern Clean Cells Free | HappyCSV',
    h1Title: 'CSV Regex Find & Replace',
    metaDescription:
      'Apply regular-expression search and replacement safely across CSV cells inside your browser (up to 2 MB, 256-char regex limit with timeout guard).',
    bestFor:
      'Stripping tracking query strings from URLs, normalising phone punctuation, or cleaning prefixes across columns.',
    howToHeading: 'How to run regex replacement on CSV cells',
    howToSteps: [
      'Upload or paste your CSV (up to 2 MB for regex mode).',
      'Enter your regex pattern, flags (for example `g` or `gi`), and replacement text.',
      'Click Process privately to update matching cell values while keeping headers untouched.',
    ],
    whyPoints: [
      'Updates data cells only so header names cannot break accidentally.',
      'Built with ReDoS safety bounds (2 MB file limit, 256-character pattern cap, and strict execution guard).',
      'Runs strictly inside your browser Web Worker.',
    ],
    faqs: [
      {
        question: 'Why does Regex Find & Replace enforce a 2 MB file size limit?',
        answer:
          'Complex regular expressions can backtrack heavily on huge text files; capping files at 2 MB and patterns at 256 characters protects browser tabs from locking up.',
      },
      {
        question: 'Do I have to upload a regex file for plain text swaps?',
        answer:
          'No. For plain literal text substitutions on CSVs up to 100 MB, use Find & Replace instead.',
      },
    ],
  },
  'extract-emails': {
    seoTitle: 'Extract Emails from CSV Online - Pull Email Addresses Free | HappyCSV',
    h1Title: 'Extract Email Addresses from CSV',
    metaDescription:
      'Scan CSV cells and extract valid email addresses cleanly into a tidy list inside your browser—ideal for cleaning messy notes and CRM dumps.',
    bestFor:
      'Pulling contact emails buried inside free-text notes, signature blocks, or mixed CRM fields.',
    howToHeading: 'How to extract email addresses from a CSV',
    howToSteps: [
      'Drop or paste your CSV file into the workspace.',
      'Click Process privately to scan cells for email patterns.',
      'Download your extracted emails CSV cleanly.',
    ],
    whyPoints: [
      'Finds email addresses embedded inside longer text notes rather than requiring isolated Email columns.',
      'Runs 100% locally so lead lists stay completely private.',
      'Chains cleanly into Remove Duplicates or Case Converter (lowercase) afterwards.',
    ],
    faqs: [
      {
        question: 'Can Extract Emails find addresses inside multi-word comment cells?',
        answer:
          'Yes. It scans across text cells so email addresses inside messy notes or signatures still come out clean.',
      },
      {
        question: 'How do I remove duplicate emails from the extracted file?',
        answer:
          'Click Remove Duplicates on the completion screen to keep one clean row per address.',
      },
    ],
  },
  'extract-phones': {
    seoTitle: 'Extract Phone Numbers from CSV Online - Pull Contact Numbers | HappyCSV',
    h1Title: 'Extract Phone Numbers from CSV',
    metaDescription:
      'Pull formatted phone numbers out of messy CSV text and notes columns locally inside your browser—keep customer numbers off external servers.',
    bestFor:
      'Harvesting phone numbers hidden inside lead-form comments, shipping notes, or mixed directory dumps.',
    howToHeading: 'How to extract phone numbers from a CSV',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Click Process privately to scan cells for phone number formats.',
      'Download the extracted list cleanly as CSV.',
    ],
    whyPoints: [
      'Extracts local and international phone formats from messy unstructured notes.',
      'Preserves numbers cleanly as CSV text so Excel does not eat leading zeros when converted with CSV to Excel.',
      'Runs locally with zero uploads.',
    ],
    faqs: [
      {
        question: 'How do I keep leading zeros on Nigerian or UK phone numbers in Excel?',
        answer:
          'After extracting, convert the CSV using CSV to Excel—it stores values as text inside .xlsx so leading zeros (080..., 07...) stay intact.',
      },
      {
        question: 'Can I remove repeated numbers right away?',
        answer:
          'Yes. Use Remove Duplicates from the completion screen to deduplicate extracted numbers.',
      },
    ],
  },
  'extract-urls': {
    seoTitle: 'Extract URLs from CSV Online - Pull Web Links from Cells | HappyCSV',
    h1Title: 'Extract URLs from CSV',
    metaDescription:
      'Extract http/https links from messy CSV descriptions, scraped HTML, or CRM notes inside your browser cleanly and privately.',
    bestFor:
      'Pulling website links, social profiles, or asset URLs out of scraped datasets and customer notes.',
    howToHeading: 'How to extract URLs from a CSV file',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Click Process privately to scan every cell for http/https URLs.',
      'Download your clean URLs CSV.',
    ],
    whyPoints: [
      'Finds full URLs inside multi-word text cells automatically.',
      'Great paired with Frequency Analysis to count top domains or Remove Duplicates to build clean link lists.',
      'Runs locally inside browser memory.',
    ],
    faqs: [
      {
        question: 'Does Extract URLs check or crawl live websites?',
        answer:
          'No. Everything runs strictly offline on your text file—no external HTTP requests are ever sent.',
      },
      {
        question: 'Can I extract multiple links if one note mentions two URLs?',
        answer:
          'Matching URL patterns are captured across cells cleanly into the exported output.',
      },
    ],
  },
  'validate-json': {
    seoTitle: 'JSON Validator Online - Check JSON Syntax Privately Free | HappyCSV',
    h1Title: 'JSON Syntax Validator',
    metaDescription:
      'Validate JSON files (up to 20 MB) locally inside your browser without uploading sensitive payloads, webhooks, or service configs to public sites.',
    bestFor:
      'Checking hand-edited API configs, package files, or webhook fixtures for trailing commas and syntax bugs.',
    howToHeading: 'How to validate JSON in your browser',
    howToSteps: [
      'Drop your .json file (or paste text inside Paste text).',
      'Click Process privately to parse strictly in memory.',
      'Download the `.txt` validation report showing pass/fail details.',
    ],
    whyPoints: [
      'Catches strict JSON violations (trailing commas, unquoted keys, truncated brackets) clearly.',
      'Zero risk of exposing private secrets or API samples on external JSON validators.',
      'Hands straight into JSON Prettify or JSON to CSV once valid.',
    ],
    faqs: [
      {
        question: 'Are uploaded files or pasted JSON saved anywhere?',
        answer:
          'No. Validation runs locally inside your browser Web Worker with zero network calls.',
      },
      {
        question: 'What size JSON file can I check?',
        answer:
          'Up to 20 MB for JSON inputs.',
      },
    ],
  },
  'validate-csv': {
    seoTitle: 'CSV Validator Online - Check Delimiters, Columns & Quotes | HappyCSV',
    h1Title: 'CSV Structure Validator',
    metaDescription:
      'Validate CSV structure, column consistency, blank headers, and row shapes inside your browser before running production database imports.',
    bestFor:
      'Catching broken quotes, inconsistent column counts, or header bugs before scheduled CRM or ERP uploads.',
    howToHeading: 'How to validate a CSV file structure',
    howToSteps: [
      'Drop or paste your CSV file (up to 100 MB).',
      'Check the Quality tab for instant inline warnings or click Process privately for the validation report.',
      'Fix flagged issues using Repair Broken CSV or Fix CSV Headers.',
    ],
    whyPoints: [
      'Checks row-length consistency against headers without truncating extra columns silently.',
      'Highlights parser warnings clearly with line references.',
      'Keeps private spreadsheets strictly on your own machine.',
    ],
    faqs: [
      {
        question: 'What is the difference between CSV Validator and CSV Diagnostic?',
        answer:
          'CSV Validator checks structural row consistency cleanly, while CSV Diagnostic exports a deeper JSON breakdown covering encoding, BOM bytes, duplicate columns, and value types.',
      },
      {
        question: 'Does validation repair the file automatically?',
        answer:
          'No. It inspects safely read-only so you decide whether to fix headers or normalise ragged rows in Repair Broken CSV.',
      },
    ],
  },
  'csv-schema': {
    seoTitle: 'CSV Schema Generator Online - Infer JSON Schema from CSV | HappyCSV',
    h1Title: 'CSV to JSON Schema Generator',
    metaDescription:
      'Infer a practical JSON Schema directly from CSV headers and row types right inside your browser for APIs, Ajv validation, and data contracts.',
    bestFor:
      'Drafting validation contracts quickly from real export samples before building API endpoints or ingestion workers.',
    howToHeading: 'How to generate a JSON Schema from CSV',
    howToSteps: [
      'Upload or paste a representative CSV file.',
      'Click Process privately to inspect headers and column value types.',
      'Download the generated `.json` schema file.',
    ],
    whyPoints: [
      'Infers practical JSON Schema property types and required fields directly from data.',
      'Saves manual boilerplate writing when documenting CSV upload templates for partners.',
      'Runs 100% locally in your browser.',
    ],
    faqs: [
      {
        question: 'Can I review the inferred column types in human-readable CSV too?',
        answer:
          'Yes. Run Column Type Detector whenever you want a simple spreadsheet summary of detected column types.',
      },
      {
        question: 'Are sample values sent over the internet?',
        answer:
          'No. Schema inference stays completely inside browser memory.',
      },
    ],
  },
  'anonymize-data': {
    seoTitle: 'Anonymize CSV Data Online - Mask PII Columns Privately | HappyCSV',
    h1Title: 'Anonymize CSV Data',
    metaDescription:
      'Mask selected CSV columns (like email, phone, or customer names) locally inside your browser before sharing exports with analysts or vendors.',
    bestFor:
      'Sharing realistic spreadsheets with external consultants, QA testers, or support tickets without exposing raw PII.',
    howToHeading: 'How to mask sensitive columns in a CSV',
    howToSteps: [
      'Drop or paste your CSV spreadsheet (or up to 50 CSVs in batch mode).',
      'Tick the specific columns you want masked in Configuration.',
      'Click Process privately to download the anonymised CSV.',
    ],
    whyPoints: [
      'Masks selected values cleanly (for example `a***@example.com`) locally before the file ever leaves your laptop.',
      'Requires explicit column selection so you control exactly what gets masked.',
      'Pairs with SHA-256 Hash Data when you still need consistent join keys across masked tables.',
    ],
    faqs: [
      {
        question: 'Should I use Anonymize Data or Hash Data when I still need to join files?',
        answer:
          'Use Hash Data (SHA-256) when two exports still need matching anonymous IDs for joins; use Anonymize Data when visual masking like `j***@gmail.com` is preferred.',
      },
      {
        question: 'Why are zero bytes ever uploaded during masking?',
        answer:
          'If PII needs masking before leaving your laptop, uploading raw PII to an online server defeats the purpose—HappyCSV masks everything inside your browser.',
      },
    ],
  },
  'hash-data': {
    seoTitle: 'SHA-256 Hash CSV Columns Online - Pseudonymise IDs Free | HappyCSV',
    h1Title: 'Hash CSV Columns (SHA-256)',
    metaDescription:
      'One-way SHA-256 / WebCrypto hash sensitive CSV columns inside your browser so teams can join records without seeing raw emails or phone numbers.',
    bestFor:
      'Creating privacy-safe join keys for analytics, ad-audience matching, or partner overlap checks without leaking plain emails.',
    howToHeading: 'How to hash CSV columns inside your browser',
    howToSteps: [
      'Upload or paste your CSV file (up to 50 files in batch mode).',
      'Select the column(s) to hash and pick your hash algorithm (SHA-256 default).',
      'Click Process privately to compute cryptographic hashes via browser WebCrypto.',
    ],
    whyPoints: [
      'Uses native browser `crypto.subtle` WebCrypto hashing with zero network transmission.',
      'Produces repeatable one-way hashes so matching identifiers remain joinable across exports.',
      'Supports batch ZIP processing up to 50 CSVs.',
    ],
    faqs: [
      {
        question: 'Are SHA-256 hashes reversible back into raw emails?',
        answer:
          'No. Cryptographic SHA-256 hashing is one-way—make sure you keep your untouched original file safely if you need plain values later.',
      },
      {
        question: 'Will uppercase vs lowercase emails hash differently?',
        answer:
          'Yes! Run Case Converter (lowercase) and Trim Whitespace first if emails across files might have inconsistent casing.',
      },
    ],
  },
  'encrypt-csv': {
    seoTitle: 'Encrypt CSV with Password Online - AES-256 Browser Encryption | HappyCSV',
    h1Title: 'Encrypt CSV (AES-256)',
    metaDescription:
      'Lock any CSV file with an AES-256 password locally via WebCrypto before emailing or archiving—zero keys or files leave your machine.',
    bestFor:
      'Sending sensitive payroll, KYC, or vendor spreadsheets over email or cloud drive with strong password protection.',
    howToHeading: 'How to password-encrypt a CSV locally',
    howToSteps: [
      'Drop or paste the CSV file you want encrypted.',
      'Enter a strong passphrase (at least 8 characters—do not lose it).',
      'Click Process privately to download your encrypted payload file.',
    ],
    whyPoints: [
      'Encrypts locally in browser WebCrypto—your passphrase is never sent, saved, or placed in URLs.',
      'Decrypts cleanly offline on the recipient’s side using our Decrypt CSV tool.',
      'Clears sensitive state cleanly on reset.',
    ],
    faqs: [
      {
        question: 'Can HappyCSV recover my CSV if I forget the password?',
        answer:
          'No. Because encryption runs 100% locally with zero password storage or server escrow, lost passphrases cannot be recovered.',
      },
      {
        question: 'How does the recipient open the encrypted file?',
        answer:
          'They open HappyCSV’s Decrypt CSV tool locally and enter the exact passphrase.',
      },
    ],
  },
  'decrypt-csv': {
    seoTitle: 'Decrypt CSV File Online - Open AES-256 HappyCSV Files | HappyCSV',
    h1Title: 'Decrypt CSV (AES-256)',
    metaDescription:
      'Decrypt `.enc` files created by HappyCSV AES-256 encryption locally inside your browser using your passphrase—zero server involvement.',
    bestFor:
      'Opening password-protected CSV files shared internally without installing PGP or desktop CLI tools.',
    howToHeading: 'How to decrypt a HappyCSV encrypted file',
    howToSteps: [
      'Drop your encrypted file into the workspace.',
      'Enter the exact passphrase used when encrypting.',
      'Click Process privately to recover the clean CSV locally.',
    ],
    whyPoints: [
      'Validates passphrase cleanly via WebCrypto authentication tags—wrong passwords fail fast with a clear message.',
      'Never sends either the encrypted file or password anywhere.',
      'Decrypted CSV can immediately chain into CSV Viewer or CSV to Excel.',
    ],
    faqs: [
      {
        question: 'What happens if I enter the wrong password?',
        answer:
          'Authenticated AES-GCM decryption rejects wrong passphrases immediately instead of outputting garbled data.',
      },
      {
        question: 'Does this open password-protected Excel .xlsx workbooks?',
        answer:
          'No. Decrypt CSV only unlocks files encrypted with HappyCSV Encrypt CSV.',
      },
    ],
  },
  'redact-patterns': {
    seoTitle: 'Redact Sensitive Patterns in CSV Online - Hide Card & SSNs | HappyCSV',
    h1Title: 'Redact Sensitive Patterns in CSV',
    metaDescription:
      'Automatically scan and replace sensitive patterns like credit card digits and SSNs with [REDACTED] across CSV cells locally in your browser.',
    bestFor:
      'Scrubbing support tickets, chat transcripts, or payment logs before passing exports to QA or third-party analysts.',
    howToHeading: 'How to automatically redact sensitive patterns in CSV',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Click Process privately to scan cells for matching sensitive numeric patterns.',
      'Download the scrubbed CSV and inspect in Preview to confirm sensitive fields are masked.',
    ],
    whyPoints: [
      'Replaces recognised sensitive sequences cleanly with `[REDACTED]` locally in your browser.',
      'Works nicely before sending logs or support tickets to external engineers.',
      'Zero uploads—scanning finishes completely on your laptop.',
    ],
    faqs: [
      {
        question: 'Does Redact Patterns remove entire columns or just matched values?',
        answer:
          'It replaces matched sensitive strings inside cells with `[REDACTED]` while keeping your table structure intact. To drop full PII columns by header name, use GDPR Data Removal.',
      },
      {
        question: 'Should I still review exports after automated redaction?',
        answer:
          'Yes. Pattern matching catches common structures, so always glance through Preview before sharing outside your team.',
      },
    ],
  },
  'gdpr-remove': {
    seoTitle: 'GDPR PII Column Remover for CSV Online - Strip Personal Fields | HappyCSV',
    h1Title: 'GDPR PII Column Removal',
    metaDescription:
      'Strip common personally identifiable columns (names, emails, phones, addresses) from CSV exports right inside your browser before analytics reuse.',
    bestFor:
      'Stripping personal fields fast before sharing company tables with BI analysts or archiving historical exports.',
    howToHeading: 'How to remove PII columns from a CSV',
    howToSteps: [
      'Upload or paste your CSV dataset.',
      'Click Process privately to detect and remove headers matching common PII terms.',
      'Inspect the exported CSV (and use Column Manager if domain-specific IDs also need dropping).',
    ],
    whyPoints: [
      'Fails cleanly with an explicit warning if all columns match PII headers rather than saving a blank file.',
      'Pairs naturally with Column Manager for custom column rules and Anonymize Data when columns must remain masked instead of deleted.',
      'All inspection happens strictly inside your browser.',
    ],
    faqs: [
      {
        question: 'What if my CSV uses unusual header codes for personal fields?',
        answer:
          'Always double-check the output columns—if custom header codes stay in place, untick them manually inside Column Manager.',
      },
      {
        question: 'Can I keep email domains or masked identifiers instead of deleting columns?',
        answer:
          'Yes. Use Anonymize Data or Hash Data whenever you need masked or hashed columns preserved.',
      },
    ],
  },
  'csv-formula-scanner': {
    seoTitle: 'CSV Formula Injection Scanner - Spot Excel Formula Risk | HappyCSV',
    h1Title: 'CSV Formula Injection Scanner',
    metaDescription:
      'Scan CSV cells for dangerous leading `=`, `+`, `-`, or `@` prefixes that Excel could execute as formulas before opening untrusted user exports.',
    bestFor:
      'Auditing user-submitted contact forms, merchant payouts, or vendor CSVs before finance opens them in Excel.',
    howToHeading: 'How to scan a CSV for formula injection risks',
    howToSteps: [
      'Upload or paste the untrusted CSV file.',
      'Click Process privately to inspect every cell without letting Excel execute anything.',
      'Download the flagged scan report showing exact cells to review.',
    ],
    whyPoints: [
      'Distinguishes risky Excel formulas cleanly from legitimate negative scientific numbers.',
      'Never triggers desktop Excel formula evaluation during scanning.',
      'Note: CSV to Excel also protects formula-like strings with a leading apostrophe automatically.',
    ],
    faqs: [
      {
        question: 'Will normal negative numbers trigger false formula warnings?',
        answer:
          'Clean negative numbers and standard numeric values are distinguished safely from text payloads like `=CMD|` or `=HYPERLINK(...)`.',
      },
      {
        question: 'How does HappyCSV prevent formula execution when exporting spreadsheets?',
        answer:
          'Tools like CSV to Excel prefix formula-like strings defensively when building `.xlsx` workbooks or CSV exports.',
      },
    ],
  },
  'unix-timestamp': {
    seoTitle: 'CSV Unix Timestamp Converter Online - Epoch to ISO Dates Free | HappyCSV',
    h1Title: 'Unix Timestamp Converter (CSV)',
    metaDescription:
      'Convert CSV columns between Unix epoch timestamps (seconds or milliseconds) and readable ISO dates right inside your browser.',
    bestFor:
      'Turning raw database/Stripe `created` integer timestamps (like `1764412800`) into readable dates before opening in Excel.',
    howToHeading: 'How to convert Unix timestamps in CSV columns',
    howToSteps: [
      'Upload or paste your CSV containing epoch numbers or ISO dates.',
      'Choose the target column and conversion direction (From Unix -> ISO or To Unix).',
      'Click Process privately to download your converted CSV.',
    ],
    whyPoints: [
      'Converts seconds or millisecond timestamps cleanly without tedious Excel `=(A2/86400)+DATE(1970,1,1)` formulas.',
      'Supports round-trip conversion back to Unix timestamps when loading API fixtures.',
      'Runs completely locally in browser memory.',
    ],
    faqs: [
      {
        question: 'Does Unix Timestamp Converter handle millisecond epochs from JavaScript or Stripe?',
        answer:
          'Yes. Standard 10-digit seconds and 13-digit milliseconds are converted accurately into readable UTC timestamps.',
      },
      {
        question: 'Can I simplify full timestamps down to YYYY-MM-DD afterwards?',
        answer:
          'Yes. Chain the result into Standardize Dates whenever you only want clean YYYY-MM-DD dates.',
      },
    ],
  },
  'number-formatter': {
    seoTitle: 'CSV Number Formatter Online - Format Decimals & Thousands | HappyCSV',
    h1Title: 'CSV Number Formatter',
    metaDescription:
      'Format a numeric CSV column with consistent decimal places and locale thousands separators inside your browser with zero uploads.',
    bestFor:
      'Cleaning mixed decimal precision (`12.5` vs `12.500001`) before exporting tables to reports or PDF handouts.',
    howToHeading: 'How to format numbers cleanly in a CSV column',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Select the numeric column, locale style, and decimal count (default 2 decimals).',
      'Click Process privately to download your cleanly formatted CSV.',
    ],
    whyPoints: [
      'Formats numeric cells uniformly without rewriting non-numeric text notes.',
      'Lets you choose decimal precision cleanly per report.',
      'Zero server uploads—ideal for financial figures.',
    ],
    faqs: [
      {
        question: 'Should I keep raw decimals unformatted when importing into SQL or accounting apps?',
        answer:
          'Yes! Commas inside thousands separators (`1,250.00`) are great for human presentation, whereas raw plain numbers import more cleanly into SQL or analytics tools.',
      },
      {
        question: 'Can I multiply amounts by a currency rate first?',
        answer:
          'Yes. Run Currency Converter first, then format decimals afterwards if needed.',
      },
    ],
  },
  'currency-converter': {
    seoTitle: 'CSV Currency Column Converter Online - Apply Exchange Rate | HappyCSV',
    h1Title: 'CSV Currency Converter (Fixed Rate)',
    metaDescription:
      'Multiply numeric amounts in a CSV column by an exact exchange rate you supply inside your browser—keeps IDs with leading zeros untouched.',
    bestFor:
      'Converting USD invoices to NGN, EUR, GBP, or SGD in a spreadsheet using your exact finance team settlement rate.',
    howToHeading: 'How to convert a currency column with your rate',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Pick the numeric amount column, set your currency labels, and enter your exact exchange rate.',
      'Click Process privately to export converted amounts without touching IDs or text strings.',
    ],
    whyPoints: [
      'Uses your exact supplied exchange rate cleanly—no mystery third-party rate changes behind your back.',
      'Guards against converting leading-zero identifiers or ambiguous strings by operating only on plain decimal values.',
      'Sensitive invoice amounts stay 100% inside your browser.',
    ],
    faqs: [
      {
        question: 'Does Currency Converter fetch live daily exchange rates automatically?',
        answer:
          'No. Because browser tools run privately offline and accounting teams rely on fixed contract/CBN/custom rates, you supply the exact multiplier directly.',
      },
      {
        question: 'What happens if a row in the column has blank or N/A text?',
        answer:
          'Non-numeric or ambiguous values remain untouched cleanly instead of producing NaN.',
      },
    ],
  },
  'unit-converter': {
    seoTitle: 'CSV Unit Converter Online - Scale Measurement Columns Free | HappyCSV',
    h1Title: 'CSV Unit Converter',
    metaDescription:
      'Scale any measurement column in a CSV (km to miles, kg to lbs, custom conversion factors) right inside your browser with zero uploads.',
    bestFor:
      'Normalising shipping weights, warehouse dimensions, or scientific sensor units before merging regional sheets.',
    howToHeading: 'How to convert measurement units across a CSV column',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Select the column to convert and specify your unit labels and conversion multiplier.',
      'Click Process privately to save your scaled CSV.',
    ],
    whyPoints: [
      'Applies precise conversion factors across thousands of rows cleanly without Excel drag mistakes.',
      'Preserves all other columns untouched.',
      'Fast local execution inside your browser Web Worker.',
    ],
    faqs: [
      {
        question: 'Can I enter any custom multiplier (for example cm to inches or lb to kg)?',
        answer:
          'Yes. Enter the unit labels and exact multiplier factor in Configuration for any linear unit scaling.',
      },
      {
        question: 'Need a formula combining two columns (like length * width)?',
        answer:
          'Use Column Calculator when calculations reference more than one column.',
      },
    ],
  },
  'slugify': {
    seoTitle: 'CSV Slug Generator Online - Create URL-Safe Slugs Free | HappyCSV',
    h1Title: 'CSV Slugify Text',
    metaDescription:
      'Generate lowercase, hyphenated URL-friendly slugs from any title or product name column in your CSV right inside your browser.',
    bestFor:
      'Preparing WooCommerce, Shopify, WordPress, or Next.js URL handles straight from a product catalogue CSV.',
    howToHeading: 'How to generate URL slugs inside a CSV',
    howToSteps: [
      'Upload or paste your CSV containing titles, blog headlines, or product names.',
      'Select the source text column in Configuration.',
      'Click Process privately to append a collision-safe slug column.',
    ],
    whyPoints: [
      'Converts spaces, accents, and punctuation into tidy lowercase `my-product-name` URL handles.',
      'Generates a collision-safe new column name so existing columns never get overwritten accidentally.',
      'Handles thousands of product SKUs locally in seconds.',
    ],
    faqs: [
      {
        question: 'Does Slugify overwrite my original Product Title column?',
        answer:
          'No. It adds a dedicated `<column>_slug` column (avoiding collisions automatically if one already exists).',
      },
      {
        question: 'Should I deduplicate slugs before importing into an e-commerce store?',
        answer:
          'Yes—chain the output into Find Duplicate CSV or Remove Duplicates on the slug column if unique URL handles are required.',
      },
    ],
  },
};
