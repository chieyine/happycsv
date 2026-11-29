import type { ToolSeoProfile } from './types';

export const CLEAN_AND_TRANSFORM_PROFILES: Record<string, ToolSeoProfile> = {
  'fuzzy-duplicates': {
    seoTitle: 'Fuzzy Duplicate Finder for CSV - Spot Near-Matches Free | HappyCSV',
    h1Title: 'Fuzzy Duplicate Finder',
    metaDescription:
      'Flag near-duplicate company names, addresses, or contacts in CSV files inside your browser. Reviews similarity cleanly without silently deleting rows.',
    bestFor:
      'Spotting messy duplicates like "Acme Corp" vs "Acme Corp." or slight typos before running final deduplication.',
    howToHeading: 'How to find fuzzy duplicates in a CSV',
    howToSteps: [
      'Upload or paste a CSV file (up to 2,000 rows compared per run).',
      'Pick the text column to compare and adjust the similarity threshold (default 0.80).',
      'Click Process privately to download a flagged review CSV with zero rows deleted.',
    ],
    whyPoints: [
      'Compares up to 2,000 rows and 128 characters per cell using local similarity matching inside your browser.',
      'Adds a clear flag column for human review instead of guessing and wiping records automatically.',
      'Supports batch ZIP checking for up to 50 files.',
    ],
    faqs: [
      {
        question: 'Does Fuzzy Duplicate Finder delete rows automatically?',
        answer:
          'No. Because fuzzy matches can include legitimate neighbours or parent/subsidiary firms, it flags similar candidates so you inspect and decide first.',
      },
      {
        question: 'What are the size limits for fuzzy matching?',
        answer:
          'Comparisons cover up to 2,000 rows and 128 characters per checked cell so quadratic string matching never freezes your browser tab.',
      },
    ],
  },
  'case-converter': {
    seoTitle: 'CSV Case Converter Online - Fix UPPERCASE & Title Case | HappyCSV',
    h1Title: 'CSV Case Converter',
    metaDescription:
      'Convert CSV columns to Title Case, lowercase, or UPPERCASE right inside your browser. Clean messy ALL-CAPS CRM exports across up to 50 files.',
    bestFor:
      'Tidying up loud ALL-CAPS customer names, city fields, or SKU codes before sending marketing emails.',
    howToHeading: 'How to convert text case in CSV columns',
    howToSteps: [
      'Drop or paste your CSV file (or up to 50 CSVs in batch mode).',
      'Select the column to convert (or apply to text columns) and choose Title Case, lowercase, or UPPERCASE.',
      'Click Process privately to save your neatly formatted CSV.',
    ],
    whyPoints: [
      'Fixes inconsistent customer names cleanly before mail merges in HubSpot, Mailchimp, or Klaviyo.',
      'Supports batch ZIP cleaning across up to 50 files at once.',
      'Pairs straight into Trim Whitespace so stray padding spaces disappear too.',
    ],
    faqs: [
      {
        question: 'Can I convert just one column without changing IDs or email domains?',
        answer:
          'Yes. Select the exact target column in Configuration so other codes or URLs remain untouched.',
      },
      {
        question: 'Does batch mode support multiple CSV files?',
        answer:
          'Yes. Upload up to 50 CSV files together and download every updated CSV inside one ZIP.',
      },
    ],
  },
  'transpose-csv': {
    seoTitle: 'Transpose CSV Online - Flip Rows and Columns Free | HappyCSV',
    h1Title: 'Transpose CSV (Rows to Columns)',
    metaDescription:
      'Flip rows into columns and columns into rows in any CSV right inside your browser. Reorient wide financial or survey spreadsheets in one click.',
    bestFor:
      'Turning wide monthly metrics tables (months across columns) into tall relational rows ready for databases or pivots.',
    howToHeading: 'How to transpose rows and columns in CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet (or up to 50 CSVs in batch mode).',
      'Inspect the table orientation in Preview.',
      'Click Process privately to rotate axes and download your transposed CSV.',
    ],
    whyPoints: [
      'Swaps horizontal headers and vertical row labels cleanly across full matrices.',
      'Preserves empty cells in position so columns stay aligned.',
      'Runs strictly in browser memory with zero spreadsheet uploads.',
    ],
    faqs: [
      {
        question: 'What is the difference between Transpose and Unpivot?',
        answer:
          'Transpose rotates the whole grid 90 degrees (rows become columns and vice versa). Unpivot / Melt turns repeating attribute columns (like Jan, Feb, Mar) into key-value rows while keeping fixed ID columns intact.',
      },
      {
        question: 'Can I transpose multiple CSV files together?',
        answer:
          'Yes. Batch mode processes up to 50 CSVs into one ZIP archive.',
      },
    ],
  },
  'remove-empty-rows': {
    seoTitle: 'Remove Empty Rows from CSV Online - Clear Blank Lines | HappyCSV',
    h1Title: 'Remove Empty Rows from CSV',
    metaDescription:
      'Delete completely blank lines and whitespace-only rows from CSV files right inside your browser. Clean messy exports across up to 50 files.',
    bestFor:
      'Cleaning spacer lines from manual Excel exports that cause database or CRM importers to fail on blank rows.',
    howToHeading: 'How to delete empty rows from a CSV',
    howToSteps: [
      'Drop or paste your CSV file (or up to 50 CSVs for batch cleaning).',
      'Preview your sheet to check where blank separator rows appear.',
      'Click Process privately to strip empty lines while keeping populated rows untouched.',
    ],
    whyPoints: [
      'Strips rows where every cell is empty or contains only spaces.',
      'Supports batch cleaning up to 50 CSV files per run.',
      'Natural companion to Remove Empty Columns when cleaning messy client workbooks.',
    ],
    faqs: [
      {
        question: 'Will rows that still have a value in just one column be kept?',
        answer:
          'Yes. Only rows where every cell is empty or whitespace-only are removed, so partial records stay safe.',
      },
      {
        question: 'How do I remove completely empty columns too?',
        answer:
          'Use Remove Empty Columns next—you can chain the cleaned CSV directly from the completion screen.',
      },
    ],
  },
  'standardize-dates': {
    seoTitle: 'Standardize CSV Dates Online - Normalise ISO Dates Free | HappyCSV',
    h1Title: 'Standardize CSV Dates (ISO 8601)',
    metaDescription:
      'Normalise unambiguous YYYY-MM-DD dates and timezone-aware ISO timestamps across CSV columns into uniform YYYY-MM-DD dates inside your browser.',
    bestFor:
      'Normalising mixed ISO timestamp strings (like 2026-11-29T10:15:00Z alongside 2026-11-29) without corrupting ambiguous month/day strings.',
    howToHeading: 'How to standardise dates in a CSV',
    howToSteps: [
      'Upload or paste your CSV file (up to 50 CSVs in batch mode).',
      'Confirm the date columns containing unambiguous ISO dates or timestamps.',
      'Click Process privately to normalise clean YYYY-MM-DD dates without guessing ambiguous DD/MM vs MM/DD values.',
    ],
    whyPoints: [
      'Strips timestamps down cleanly to uniform YYYY-MM-DD dates whenever the input date is unambiguous.',
      'Never guesses or flips US vs UK slash dates (04/05/2026 stays untouched instead of getting swapped silently).',
      'Supports batch ZIP execution up to 50 CSV files.',
    ],
    faqs: [
      {
        question: 'Why does Standardize Dates leave ambiguous slash dates like 05/06/2026 unchanged?',
        answer:
          'Without knowing whether the source file is US (MM/DD) or UK/Nigerian (DD/MM), guessing would silently flip May 6 into June 5. Only explicit ISO dates and timezone-aware timestamps are normalised.',
      },
      {
        question: 'Can I also convert Unix epoch numbers into dates?',
        answer:
          'Yes. Use our Unix Timestamp Converter whenever a column stores numeric seconds or milliseconds since 1970.',
      },
    ],
  },
  'column-manager': {
    seoTitle: 'CSV Column Manager Online - Reorder, Rename & Drop Columns | HappyCSV',
    h1Title: 'CSV Column Manager',
    metaDescription:
      'Pick which CSV columns to keep, drag headers into your exact import order, and remove unwanted fields right inside your browser across up to 50 files.',
    bestFor:
      'Preparing messy warehouse exports for HubSpot, Xero, or Shopify by dropping noisy columns and ordering required headers first.',
    howToHeading: 'How to reorder and filter CSV columns',
    howToSteps: [
      'Drop or paste your CSV file (or up to 50 CSVs sharing the layout).',
      'Untick columns you want to drop and drag kept column headers into order.',
      'Click Process privately to export your slimmed-down CSV.',
    ],
    whyPoints: [
      'Interactive column picker and drag-to-reorder queue loaded straight from your uploaded headers.',
      'Reduces file bloat dramatically before sending sensitive exports to external teams or tools.',
      'Works in batch mode across up to 50 matching CSV files.',
    ],
    faqs: [
      {
        question: 'Can I keep only 4 columns out of a 60-column export?',
        answer:
          'Yes. Uncheck the columns you do not need and drag the remaining 4 headers into your desired output sequence.',
      },
      {
        question: 'What happens if I want to fix blank or duplicate header names first?',
        answer:
          'Run Fix CSV Headers first so every column has a unique non-empty name before managing columns.',
      },
    ],
  },
  'minify-json': {
    seoTitle: 'Minify JSON Online - Compress & Strip Whitespace Free | HappyCSV',
    h1Title: 'JSON Minifier',
    metaDescription:
      'Compress bloated formatted JSON files by stripping whitespace and indentation right inside your browser—shrink API payloads with zero uploads.',
    bestFor:
      'Shrinking GeoJSON maps, config files, and static JSON bundles before committing to git or deploying to edge storage.',
    howToHeading: 'How to minify a JSON file online',
    howToSteps: [
      'Upload your .json or .geojson file (20 MB limit) or switch to Paste text.',
      'Click Process privately to validate and strip unnecessary whitespace.',
      'Download the minified single-line .json file.',
    ],
    whyPoints: [
      'Parses and re-serialises JSON strictly so syntax bugs fail safely rather than writing broken output.',
      'Cuts file transfer weight on pretty-printed JSON and GeoJSON payloads.',
      'Pairs with JSON Prettify whenever you need human-readable indentation again.',
    ],
    faqs: [
      {
        question: 'Does minifying JSON alter values, numbers, or keys?',
        answer:
          'No. Only formatting whitespace and line breaks outside strings are stripped.',
      },
      {
        question: 'Can I validate a JSON file without modifying formatting?',
        answer:
          'Yes. Use Validate JSON to check syntax errors and inspect structure.',
      },
    ],
  },
  'smart-split': {
    seoTitle: 'Split Full Name Column in CSV Online - First & Last Name | HappyCSV',
    h1Title: 'Smart Full Name Splitter',
    metaDescription:
      'Split a combined Full Name column in CSV spreadsheets into separate Title, First, Middle, Last, and Suffix columns right inside your browser.',
    bestFor:
      'Preparing CRM and mailing list spreadsheets that require separate First Name and Last Name columns for email personalisation.',
    howToHeading: 'How to split full names into separate CSV columns',
    howToSteps: [
      'Upload or paste a CSV containing a full name column.',
      'Pick the name column in Configuration.',
      'Click Process privately to append clean Title, First, Middle, Last, and Suffix columns.',
    ],
    whyPoints: [
      'Recognises prefixes (Dr, Mr, Ms), multi-part last names, and suffixes (Jr, PhD) more cleanly than naive space splitting.',
      'Preserves your original columns while adding structured name fields.',
      'Supports batch processing of up to 50 CSV files.',
    ],
    faqs: [
      {
        question: 'Does Smart Column Splitter overwrite my original Full Name column?',
        answer:
          'No. It adds parsed Title, First, Middle, Last, and Suffix columns while preserving your original data for double-checking.',
      },
      {
        question: 'Can I tidy up capitalisation afterwards?',
        answer:
          'Yes. Continue straight into Case Converter on the completion screen to apply Title Case cleanly.',
      },
    ],
  },
  'remove-empty-columns': {
    seoTitle: 'Remove Empty Columns from CSV Online - Strip Blank Fields | HappyCSV',
    h1Title: 'Remove Empty Columns from CSV',
    metaDescription:
      'Automatically drop CSV columns that have no populated values across any row inside your browser. Slim down wide exports with zero server uploads.',
    bestFor:
      'Trimming 80-column CRM or survey exports where half the fields are completely blank across every record.',
    howToHeading: 'How to remove empty columns from a CSV',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Inspect the Summary tab if you want to see missing counts per column first.',
      'Click Process privately to drop every completely empty column.',
    ],
    whyPoints: [
      'Scans all rows first so no column with even a single real value gets removed accidentally.',
      'Reduces file size and makes remaining columns much easier to read in Excel.',
      'Chains cleanly with Remove Empty Rows and Trim Whitespace.',
    ],
    faqs: [
      {
        question: 'What if a column contains spaces only in some cells?',
        answer:
          'Whitespace-only values count as empty when checking whether a column carries real data.',
      },
      {
        question: 'What if I want to drop specific populated columns too?',
        answer:
          'Use Column Manager to untick any columns you want removed manually.',
      },
    ],
  },
  'add-row-numbers': {
    seoTitle: 'Add Row Numbers to CSV Online - Index Rows Automatically | HappyCSV',
    h1Title: 'Add Row Numbers to CSV',
    metaDescription:
      'Insert a clean sequential row number column at the start of every CSV row inside your browser so sort order stays traceable.',
    bestFor:
      'Giving raw exports a unique line index before sorting, splitting, or sending rows to someone to review by row ID.',
    howToHeading: 'How to add a row number column to a CSV',
    howToSteps: [
      'Upload or paste your CSV file.',
      'Click Process privately to prepend sequential row numbers (1, 2, 3...) without colliding with existing headers.',
      'Download the numbered CSV.',
    ],
    whyPoints: [
      'Uses collision-safe generated column naming so an existing row or id header is never overwritten.',
      'Makes team reviews easy when referring to exact record numbers.',
      'Fast local Web Worker execution for large files up to 100 MB.',
    ],
    faqs: [
      {
        question: 'What happens if my CSV already has a column named row_number?',
        answer:
          'HappyCSV picks a non-colliding column header automatically so existing data columns remain intact.',
      },
      {
        question: 'Can I sort or filter right after adding row numbers?',
        answer:
          'Yes. Numbering rows first lets you sort or filter rows cleanly while always keeping their original import position.',
      },
    ],
  },
  'reverse-rows': {
    seoTitle: 'Reverse CSV Row Order Online - Flip Bottom to Top Free | HappyCSV',
    h1Title: 'Reverse CSV Row Order',
    metaDescription:
      'Reverse the order of data rows in a CSV file right inside your browser while keeping the header row anchored at line 1.',
    bestFor:
      'Flipping chronological bank logs or oldest-first exports into newest-first order without opening Excel and building a helper column.',
    howToHeading: 'How to reverse rows in a CSV file',
    howToSteps: [
      'Upload or paste your CSV spreadsheet.',
      'Click Process privately to invert data rows from bottom to top while keeping headers on line 1.',
      'Download the reordered CSV.',
    ],
    whyPoints: [
      'Keeps row 1 headers pinned at the top while flipping all remaining records cleanly.',
      'Handles up to 250,000 rows inside local memory with zero formulas needed.',
      'Pairs with Head / Tail or Sort CSV.',
    ],
    faqs: [
      {
        question: 'Will my header row get moved to the bottom?',
        answer:
          'No. The header row stays at the very top while data rows are reversed underneath.',
      },
      {
        question: 'What if I need alphabetical or numeric sorting instead?',
        answer:
          'Use Sort CSV whenever you want ascending or descending ordering by a specific column.',
      },
    ],
  },
  'sort-csv': {
    seoTitle: 'Sort CSV Online by Column - Ascending or Descending Free | HappyCSV',
    h1Title: 'Sort CSV Rows by Column',
    metaDescription:
      'Sort any CSV spreadsheet ascending or descending by a chosen column right inside your browser—handles text and numbers without server uploads.',
    bestFor:
      'Sorting large exports by price, score, email, or ISO date without Excel crashing or mixing up headers.',
    howToHeading: 'How to sort CSV rows by a column',
    howToSteps: [
      'Upload or paste your CSV file (up to 100 MB / 250,000 rows).',
      'Pick the column to sort by and choose Ascending or Descending order.',
      'Click Process privately to download your sorted CSV.',
    ],
    whyPoints: [
      'Keeps header rows locked on line 1 while sorting records by your chosen column.',
      'Smartly compares numeric values numerically so "10" comes after "2", not before it.',
      'All sorting stays locally inside your browser tab.',
    ],
    faqs: [
      {
        question: 'Does Sort CSV sort numbers numerically or alphabetically?',
        answer:
          'Numeric columns sort by numeric value (2 before 10) rather than naive ASCII text sorting.',
      },
      {
        question: 'Can I extract just the top 10 rows after sorting?',
        answer:
          'Yes. Chain the sorted output straight into Head / Tail to keep only the top or bottom N records.',
      },
    ],
  },
  'filter-rows': {
    seoTitle: 'Filter CSV Rows Online - Match Text, Numbers & Empty Cells | HappyCSV',
    h1Title: 'Filter CSV Rows by Condition',
    metaDescription:
      'Filter CSV rows matching contains, equals, greater/less than, or empty/non-empty conditions right inside your browser and export matching rows.',
    bestFor:
      'Pulling out active customers, rows missing emails, or orders above a threshold before sharing with another team.',
    howToHeading: 'How to filter rows inside a CSV',
    howToSteps: [
      'Upload or paste your CSV file into the workspace.',
      'Select the column to test, pick your operator (contains, equals, greater than, less than, empty, or not empty), and enter a value if needed.',
      'Click Process privately to download a CSV holding only matching rows.',
    ],
    whyPoints: [
      'Supports text comparisons, numeric thresholds, and empty/non-empty checks in one clear interface.',
      'Always retains your original header row even when filtering down large 250k-row sheets.',
      'Pairs straight into CSV to Excel so filtered slices download ready to present.',
    ],
    faqs: [
      {
        question: 'Can I filter out rows where an Email column is blank?',
        answer:
          'Yes. Select the Email column and set the operator to "Is not empty" to export only populated records.',
      },
      {
        question: 'Does filtering alter the original CSV file?',
        answer:
          'No. Your original file on disk stays untouched and HappyCSV outputs a fresh filtered copy.',
      },
    ],
  },
  'sample-rows': {
    seoTitle: 'Random CSV Row Sampler Online - Extract Sample Rows Free | HappyCSV',
    h1Title: 'Random CSV Row Sampler',
    metaDescription:
      'Draw a random sample of N rows from any large CSV inside your browser for QA checks, staging imports, and ML validation sets.',
    bestFor:
      'Pulling 100 realistic sample rows out of a massive production export to test a staging importer or build QA fixtures.',
    howToHeading: 'How to extract a random sample from a CSV',
    howToSteps: [
      'Upload or paste your source CSV file.',
      'Enter the sample row count (for example 100 or 500 rows).',
      'Click Process privately to download your sampled CSV with headers preserved.',
    ],
    whyPoints: [
      'Draws an unbiased random subset across the whole file rather than only taking the first rows.',
      'Preserves original column structure cleanly for realistic import testing.',
      'Avoids uploading confidential production tables just to extract a test sample.',
    ],
    faqs: [
      {
        question: 'If my CSV has fewer rows than the requested sample size, what happens?',
        answer:
          'All available rows are returned cleanly without duplicating records.',
      },
      {
        question: 'What if I specifically want the first N or last N rows instead of random?',
        answer:
          'Use Head / Tail whenever you want exact top or bottom slices of a CSV.',
      },
    ],
  },
  'head-tail': {
    seoTitle: 'CSV Head / Tail Viewer Online - Extract First or Last Rows | HappyCSV',
    h1Title: 'CSV Head / Tail Extractor',
    metaDescription:
      'Extract the first N rows (Head) or last N rows (Tail) of any CSV spreadsheet inside your browser—ideal for inspecting huge exports without Excel.',
    bestFor:
      'Snatching the top 20 or most recent 50 rows out of a 90 MB log export cleanly inside your browser.',
    howToHeading: 'How to extract the first or last N rows from CSV',
    howToSteps: [
      'Upload or paste your CSV file (up to 100 MB).',
      'Choose Head (first N rows) or Tail (last N rows) and set the row count.',
      'Click Process privately to download a lightweight slice with headers preserved.',
    ],
    whyPoints: [
      'Gives Unix `head` and `tail` power right in the browser with headers automatically kept intact.',
      'Opens and trims huge exports fast without waiting for Excel.',
      'Great paired right after Sort CSV to capture top performers or latest events.',
    ],
    faqs: [
      {
        question: 'Does Tail mode still keep the header row on line 1?',
        answer:
          'Yes. Whether you pick Head or Tail, the header row stays at the top of the output CSV.',
      },
      {
        question: 'When should I use Split Large File instead?',
        answer:
          'Use Head / Tail when you only need the top or bottom rows; use Split Large File when you need every row divided across multiple files.',
      },
    ],
  },
  'pivot-table': {
    seoTitle: 'CSV Pivot Table Generator Online - Summarise Columns Free | HappyCSV',
    h1Title: 'CSV Pivot Table Generator',
    metaDescription:
      'Group CSV data by row and column categories with Sum, Count, or Average aggregations inside your browser and export a pivot summary CSV.',
    bestFor:
      'Turning raw transaction logs into crisp Revenue-by-Region-by-Month summary tables without building formulas in Excel.',
    howToHeading: 'How to create a pivot table from CSV',
    howToSteps: [
      'Upload or paste your CSV table into the workspace.',
      'Choose your Row Field, Column Field, Value Field, and aggregation method (Sum, Count, or Average).',
      'Click Process privately to download your aggregated pivot CSV.',
    ],
    whyPoints: [
      'Computes multi-dimensional Sum, Count, and Average cross-tabulations inside a Web Worker.',
      'Exports flat summary tables ready for CSV to Excel or charts.',
      'Handles internal revenue and budget numbers privately on your device.',
    ],
    faqs: [
      {
        question: 'Which aggregations are supported in Pivot Table?',
        answer:
          'You can summarise numeric value fields by Sum, Average, or Count across any row and column header pair.',
      },
      {
        question: 'Can I convert a wide cross-tab table back into flat rows?',
        answer:
          'Yes. Use Unpivot / Melt to turn wide columns back into vertical records.',
      },
    ],
  },
  'unpivot': {
    seoTitle: 'Unpivot / Melt CSV Online - Wide Columns to Long Rows Free | HappyCSV',
    h1Title: 'Unpivot (Melt) CSV Columns',
    metaDescription:
      'Transform wide CSV tables (such as Jan, Feb, Mar metric columns) into tidy long-format attribute/value rows inside your browser for BI tools and pandas.',
    bestFor:
      'Normalising wide spreadsheet reports so Power BI, Looker Studio, Tableau, SQL, and pandas can chart them properly.',
    howToHeading: 'How to unpivot wide CSV columns into rows',
    howToSteps: [
      'Upload or paste your wide CSV spreadsheet.',
      'Confirm the columns to unpivot versus identifier columns to repeat per row.',
      'Click Process privately to export your melted long-format CSV.',
    ],
    whyPoints: [
      'Repeats identifier fields cleanly for every unpivoted attribute/value pair.',
      'Avoids error-prone copy-pasting or Power Query setup for quick cleanups.',
      'Works completely locally inside your browser.',
    ],
    faqs: [
      {
        question: 'Why do BI dashboards and SQL tables prefer unpivoted long CSVs?',
        answer:
          'Database queries and BI filters work smoothly on one Date column and one Amount column rather than twelve separate Jan-Dec columns.',
      },
      {
        question: 'Can I go the other way from long rows to a summary grid?',
        answer:
          'Yes. Use Pivot Table whenever you want to aggregate tall records into a wide summary matrix.',
      },
    ],
  },
  'column-calculator': {
    seoTitle: 'CSV Column Calculator Online - Apply Math Formulas Free | HappyCSV',
    h1Title: 'CSV Column Calculator',
    metaDescription:
      'Compute a new calculated column across every row of a CSV using arithmetic formulas referencing existing columns right inside your browser.',
    bestFor:
      'Calculating row totals, margins, tax amounts, or price adjustments (e.g. price * qty) across huge CSVs without loading Excel.',
    howToHeading: 'How to calculate a new column in a CSV',
    howToSteps: [
      'Upload or paste your CSV file into the workspace.',
      'Name your new column and enter an arithmetic formula referencing existing headers.',
      'Click Process privately to download the CSV with the computed column appended.',
    ],
    whyPoints: [
      'Evaluates safe arithmetic expressions across every row inside a Web Worker.',
      'Appends the result cleanly without modifying source columns.',
      'Avoids Excel dragging-formula mistakes across tens of thousands of rows.',
    ],
    faqs: [
      {
        question: 'What kind of expressions work in Column Calculator?',
        answer:
          'Standard numeric arithmetic formulas referencing your column headers (addition, subtraction, multiplication, division, and parentheses) run safely per row without eval of arbitrary code.',
      },
      {
        question: 'How should I adjust amounts using an exchange rate?',
        answer:
          'For simple single-column rate conversion, you can also use Currency Converter directly.',
      },
    ],
  },
  'change-csv-delimiter': {
    seoTitle: 'Change CSV Delimiter Online - Comma, Semicolon, Pipe & Tab | HappyCSV',
    h1Title: 'Change CSV Delimiter',
    metaDescription:
      'Auto-detect or switch CSV separators cleanly between comma, semicolon, tab, or pipe (|) inside your browser without breaking quoted cells.',
    bestFor:
      'Fixing European semicolon CSV exports for US software—or converting standard comma CSVs into pipe-delimited or tab files.',
    howToHeading: 'How to change the separator inside a CSV file',
    howToSteps: [
      'Upload or paste your delimited file (comma, semicolon, pipe, or tab).',
      'Keep auto-detect on input delimiter (or pick the exact input separator) and choose your desired output delimiter.',
      'Click Process privately to download a properly re-quoted CSV with the new separator.',
    ],
    whyPoints: [
      'Correctly unquotes and re-quotes embedded characters so changing comma to semicolon never splits addresses or currency notes.',
      'Supports comma (,), semicolon (;), tab (\\t), and pipe (|) cleanly.',
      'Great companion right after Excel to CSV when a downstream portal insists on pipes or semicolons.',
    ],
    faqs: [
      {
        question: 'Why does regional Excel sometimes export semicolons instead of commas?',
        answer:
          'Regions that use commas as decimal separators (such as parts of Europe) configure Excel to write semicolon-delimited CSVs. Change CSV Delimiter converts those cleanly back to standard commas.',
      },
      {
        question: 'Can I turn an Excel sheet into a pipe-delimited text file?',
        answer:
          'Yes: convert your .xlsx/.xls to CSV first in Excel to CSV, then chain that output straight here and select pipe (|) as the output delimiter.',
      },
    ],
  },
  'csv-fix-headers': {
    seoTitle: 'Fix CSV Headers Online - Normalise & Deduplicate Column Names | HappyCSV',
    h1Title: 'Fix CSV Headers',
    metaDescription:
      'Trim whitespace, replace blank column headers, and deduplicate repeated CSV header names safely inside your browser before database or BI imports.',
    bestFor:
      'Cleaning ugly spreadsheet exports containing blank Unnamed headers, trailing spaces, or repeated "Notes" columns that crash Postgres or pandas.',
    howToHeading: 'How to clean and deduplicate CSV column headers',
    howToSteps: [
      'Upload or paste the CSV whose header row has blank, padded, or duplicate names.',
      'Preview the first rows to confirm what line 1 looks like.',
      'Click Process privately to normalise and deduplicate headers without touching data rows.',
    ],
    whyPoints: [
      'Fixes blank headers and suffix-numbers repeated column names deterministically.',
      'Trims accidental spaces around header text so APIs and SQL scripts map columns cleanly.',
      'Leaves all data rows underneath intact.',
    ],
    faqs: [
      {
        question: 'How does Fix CSV Headers handle two columns with the exact same name?',
        answer:
          'The second occurrence is renamed cleanly with a numeric suffix (for example Notes, Notes_2) so neither column silently overwrites the other during parsing.',
      },
      {
        question: 'Want to only inspect header errors without rewriting the file first?',
        answer:
          'Run Find Duplicate CSV Columns to generate a diagnostic JSON report of repeated or empty headers first.',
      },
    ],
  },
  'csv-duplicate-columns': {
    seoTitle: 'Find Duplicate CSV Columns Online - Audit Header Collisions | HappyCSV',
    h1Title: 'Find Duplicate CSV Columns',
    metaDescription:
      'Scan any CSV header row for repeated or empty column names inside your browser and download a JSON audit report before running an import.',
    bestFor:
      'Catching silent column-overwrite bugs in vendor CSV feeds before automated ETL jobs ingest duplicate fields.',
    howToHeading: 'How to audit a CSV for duplicate column names',
    howToSteps: [
      'Upload or paste your CSV file (up to 100 MB).',
      'Click Process privately to inspect line 1 without changing your source file.',
      'Download the JSON findings report showing duplicate and blank header positions.',
    ],
    whyPoints: [
      'Catches case-sensitive and padded duplicate column headers before parsers overwrite fields silently.',
      'Flags empty column headers with exact 1-based column indices.',
      'Hands directly over to Fix CSV Headers when you are ready to rename them safely.',
    ],
    faqs: [
      {
        question: 'Why are duplicate column headers dangerous in CSV files?',
        answer:
          'Most dictionary-based CSV readers key each row by header name, so a second "email" or "id" column quietly overwrites the first column’s value.',
      },
      {
        question: 'Does this tool modify my file or just report issues?',
        answer:
          'It generates a clean JSON report read-only. To fix the headers automatically, continue into Fix CSV Headers.',
      },
    ],
  },
};
