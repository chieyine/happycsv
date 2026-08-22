import { getTool, TOOLS, ToolConfig } from './registry';

// SEO content generator for each tool
export interface ToolSEO {
  h1Title: string;
  metaDescription: string;
  howToSteps: string[];
  whyPoints: string[];
  faqs: { question: string; answer: string }[];
  relatedTools: string[]; // slugs
  relatedArticles?: string[]; // blog slugs
}

export const SEO_CONTENT: Record<string, ToolSEO> = {
  'merge-csv': {
    h1Title: 'Merge CSV Files - Combine Multiple CSV Files',
    metaDescription: 'Merge multiple CSV files into one master file in your browser. Processing stays in your browser. Files up to 100MB each. Combine CSVs without installing software.',
    howToSteps: [
      'Upload your CSV or Excel files (drag & drop or click to browse)',
      'Files will be combined automatically, keeping all columns',
      'Click Download to save your merged CSV file'
    ],
    whyPoints: [
      '100% Client-Side Processing - Your data never leaves your browser',
      '100MB Per-File Limit - Clear limits for reliable browser processing',
      'Worker-backed processing - Keeps the interface responsive for larger jobs',
      'Keep All Columns - Automatically combines different column structures',
      'No account - No sign-up, no credit card required'
    ],
    faqs: [
      {
        question: 'Is my data safe?',
        answer: 'Yes. All processing happens in your browser. Your files are never uploaded to any server. Your data stays on your device.'
      },
      {
        question: 'Can I merge Excel files?',
        answer: 'Yes. You can merge both CSV and Excel (.xlsx) files. The tool automatically detects the format and combines them into one CSV file.'
      },
      {
        question: 'Is there a file size limit?',
        answer: 'You can merge files up to 100MB each. For files between 50-100MB, you\'ll see a warning dialog to ensure your browser can handle it.'
      },
      {
        question: 'What if my files have different columns?',
        answer: 'No problem! The tool automatically combines all unique columns. Missing values in some files will appear as empty cells.'
      }
    ],
    relatedTools: ['split-large-file', 'smart-split'],
    relatedArticles: ['merge-multiple-csv-files', 'merge-csv-different-headers', 'merge-csv-order-by-date']
  },

  'split-large-file': {
    h1Title: 'Split Large CSV Files - Break CSV into Smaller Files',
    metaDescription: 'Split large CSV files into smaller chunks in your browser. Choose rows per file. processed locally in your browser and secure.',
    howToSteps: [
      'Upload your large CSV file',
      'Choose how many rows per file (default: 1000)',
      'Download the ZIP containing all split files'
    ],
    whyPoints: [
      'Handle Large Files - Process CSV files that are too big for Excel',
      'Custom Split Size - Choose exactly how many rows per file',
      'Maintains Headers - Every split file includes the header row',
      'ZIP Download - All files packaged conveniently',
      'Client-Side Processing - Your data never leaves your browser'
    ],
    faqs: [
      {
        question: 'Why split a CSV file?',
        answer: 'Large CSV files can crash Excel or Google Sheets. Splitting allows you to process data in manageable chunks, share smaller files, or meet upload size limits.'
      },
      {
        question: 'Will headers be included in each file?',
        answer: 'Yes. Each split file automatically includes the header row, so every file is ready to use independently.'
      },
      {
        question: 'How are files named?',
        answer: 'Files are named split_part_1.csv, split_part_2.csv, etc., making it easy to keep track of the order.'
      }
    ],
    relatedTools: ['merge-csv', 'split-by-column'],
    relatedArticles: ['split-large-csv-files']
  },

  'remove-duplicates': {
    h1Title: 'Remove Duplicate Rows from CSV - Deduplication Tool',
    metaDescription: 'Remove duplicate rows from CSV files in your browser. Keeps unique rows only. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with duplicate rows',
      'Tool automatically scans and removes exact duplicates',
      'Download your cleaned CSV with only unique rows'
    ],
    whyPoints: [
      'Exact Duplicate Detection - Finds rows that match 100%',
      'Preserves First Occurrence - Keeps the first instance of each unique row',
      'Worker Processing - Keeps the interface responsive during larger jobs',
      'No Data Upload - Everything processed in your browser'
    ],
    faqs: [
      {
        question: 'How does duplicate detection work?',
        answer: 'The tool compares every row completely. If two rows have identical values in all columns, the duplicate is removed, keeping only the first occurrence.'
      },
      {
        question: 'Can it find similar (fuzzy) duplicates?',
        answer: 'This tool detects exact duplicates. For similar-but-not-identical records, use the separate Fuzzy Duplicates tool.'
      },
      {
        question: 'What if I have headers?',
        answer: 'Headers are automatically preserved and not considered for duplication. Only data rows are deduplicated.'
      }
    ],
    relatedArticles: ['remove-duplicates-csv'],
    relatedTools: ['merge-csv', 'compare-files', 'trim-whitespace']
  },

  'find-replace': {
    h1Title: 'Find and Replace in CSV Files - Bulk Text Replacement Tool',
    metaDescription: 'Find and replace text across entire CSV files. Replace values in all columns simultaneously. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Enter the text to find and replacement text',
      'Download your updated CSV with replacements made'
    ],
    whyPoints: [
      'Bulk Replacement - Change matching text across the full file',
      'All Columns - Searches and replaces in every column',
      'Case-Sensitive - Exact matching for precision',
      'Worker Processing - Keeps the page responsive during larger jobs',
      'Preview Available - See changes before downloading'
    ],
    faqs: [
      {
        question: 'Is find/replace case-sensitive?',
        answer: 'Yes, the search is case-sensitive. "Hello" and "hello" are treated as different values.'
      },
      {
        question: 'Can I use regex patterns?',
        answer: 'This tool performs literal text replacement. For pattern-based replacements, use the Regex Replace tool.'
      },
      {
        question: 'What if the find text appears in headers?',
        answer: 'Headers are included in the search. If you want to exclude headers, consider using the Column Manager tool first.'
      }
    ],
    relatedTools: ['case-converter', 'trim-whitespace'],
    relatedArticles: ['find-and-replace-in-csv', 'how-to-clean-csv-data']
  },

  'excel-to-csv': {
    h1Title: 'Convert Excel to CSV - XLSX to CSV Converter with Multi-Sheet Support',
    metaDescription: 'Convert Excel (.xlsx) files to CSV format in your browser. Support for multi-sheet workbooks. Convert single sheet, all sheets, or merge sheets. 100% free and private.',
    howToSteps: [
      'Upload your Excel (.xlsx) file',
      'Choose which sheet(s) to convert',
      'Select conversion mode (single, all sheets, or merge)',
      'Download your CSV file(s)'
    ],
    whyPoints: [
      'Multi-Sheet Support - Convert single sheets, all sheets, or merge into one',
      'Instant Conversion - Excel to CSV without installing software',
      'Preserves Data - All values converted accurately',
      'Clean Output - Standard CSV format compatible with all tools',
      'No Excel Needed - Works in any browser',
      'Private & Secure - Files never uploaded to servers'
    ],
    faqs: [
      {
        question: 'Can I convert multiple Excel sheets at once?',
        answer: 'Yes. You can convert all sheets to separate CSV files (packaged in a ZIP), convert a single sheet, or merge all sheets into one CSV with a _SHEET column identifier.'
      },
      {
        question: 'How do I choose which sheet to convert?',
        answer: 'After uploading your Excel file, you\'ll see a dropdown with all available sheets. Select the one you want to convert, or choose "All Sheets" or "Merge" mode.'
      },
      {
        question: 'Are formulas preserved?',
        answer: 'No, formulas are converted to their calculated values. CSV format doesn\'t support formulas. Only the final values are exported.'
      },
      {
        question: 'What about formatting?',
        answer: 'CSV files don\'t support formatting (colors, fonts, borders, etc.). Only the text/number values are preserved.'
      },
      {
        question: 'What happens when I merge all sheets?',
        answer: 'All sheets are combined into a single CSV file with an additional _SHEET column at the beginning, identifying which sheet each row came from.'
      }
    ],
    relatedTools: ['csv-to-excel', 'json-to-csv', 'merge-csv'],
    relatedArticles: ['convert-excel-to-csv', 'excel-vs-csv']
  },

  'csv-to-excel': {
    h1Title: 'Convert CSV to Excel - CSV to XLSX Converter',
    metaDescription: 'Convert CSV files to Excel (.xlsx) format in your browser. Preserves data. No software needed. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'File is automatically converted to Excel format',
      'Download your .xlsx file ready for Excel'
    ],
    whyPoints: [
      'Excel Format - Create .xlsx files that open in Excel and Google Sheets',
      'Preserves Data - All values converted accurately with proper types',
      'No Excel Needed - Works in any browser',
      'Private & Secure - Files never uploaded to servers',
      'Instant Conversion - CSV to Excel without installing software'
    ],
    faqs: [
      {
        question: 'Why convert CSV to Excel?',
        answer: 'Excel files (.xlsx) support formatting, formulas, multiple sheets, and are more user-friendly. Converting CSV to Excel allows you to use advanced features and share files that open correctly in Excel or Google Sheets.'
      },
      {
        question: 'Can I add formatting after conversion?',
        answer: 'Yes. The conversion creates a basic Excel file with your data. After downloading, open it in Excel or Google Sheets to add colors, formulas, charts, and other formatting.'
      },
      {
        question: 'Will my data types be preserved?',
        answer: 'The tool preserves numbers as numbers and text as text. Dates in standard formats are recognized. You can adjust formatting in Excel after conversion.'
      },
      {
        question: 'Is this really free?',
        answer: 'Yes. All processing happens in your browser, so there are no server costs.'
      }
    ],
    relatedTools: ['excel-to-csv', 'merge-csv', 'json-to-csv'],
    relatedArticles: ['convert-excel-to-csv', 'excel-vs-csv']
  },

  'transpose-csv': {
    h1Title: 'Transpose CSV Data - Flip Rows and Columns',
    metaDescription: 'Transpose CSV files in your browser. Convert rows to columns and columns to rows. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Rows are automatically flipped to columns (and vice versa)',
      'Download your transposed CSV file'
    ],
    whyPoints: [
      'Instant Transposition - Flip data structure without installing software',
      'Preserves All Data - No data loss during transformation',
      'Large File Support - Handle thousands of rows and columns',
      'Client-Side Processing - Your data stays private',
      'Excel Compatible - Output works in Excel and Google Sheets'
    ],
    faqs: [
      {
        question: 'What does transpose mean?',
        answer: 'Transposing means swapping rows and columns. What was a row becomes a column, and what was a column becomes a row. For example, if you have months as columns and metrics as rows, transposing will make months rows and metrics columns.'
      },
      {
        question: 'When would I need to transpose data?',
        answer: 'Transpose is useful when you need to change data orientation for analysis, pivot tables, charting, or when a tool expects data in a specific layout. It\'s common when reformatting data for different applications.'
      },
      {
        question: 'What happens to headers?',
        answer: 'The original column headers become values in the "Column_Name" column. The original first column values become the new column headers.'
      }
    ],
    relatedTools: ['merge-csv', 'split-by-column', 'column-manager'],
    relatedArticles: ['transpose-csv-data']
  },

  'remove-empty-rows': {
    h1Title: 'Remove Empty Rows from CSV - Clean Blank Lines',
    metaDescription: 'Remove empty rows from CSV files in your browser. Delete blank lines and rows with no data. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with empty rows',
      'Tool automatically detects and removes rows with no data',
      'Download your cleaned CSV file'
    ],
    whyPoints: [
      'Smart Detection - Finds rows that are completely empty or only whitespace',
      'Worker Processing - Keeps the interface responsive during larger jobs',
      'Preserves Data - Only removes truly empty rows',
      'Instant Download - Get your cleaned CSV file immediately',
      'Client-Side Only - Your data never leaves your browser'
    ],
    faqs: [
      {
        question: 'What counts as an empty row?',
        answer: 'A row is considered empty if all its cells are blank, contain only whitespace (spaces, tabs), or are null/undefined. If even one cell has content, the row is kept.'
      },
      {
        question: 'Why remove empty rows?',
        answer: 'Empty rows can cause import errors in databases, break data analysis, inflate file sizes, and make spreadsheets harder to read. Removing them ensures consistent data.'
      },
      {
        question: 'Will this remove rows with partial data?',
        answer: 'No! Only completely empty rows are removed. If a row has even one cell with content, it\'s preserved.'
      },
      {
        question: 'Can I undo if needed?',
        answer: 'The tool doesn\'t modify your original file. Always keep a backup. After processing, compare the row counts to see how many empty rows were removed.'
      }
    ],
    relatedTools: ['trim-whitespace', 'remove-duplicates', 'repair-csv'],
    relatedArticles: ['how-to-clean-csv-data', 'remove-duplicates-csv']
  },

  'split-by-column': {
    h1Title: 'Split CSV by Column Value - Separate Files by Category',
    metaDescription: 'Split CSV file into multiple files based on column values. Group rows by category. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Select the column to split by',
      'Download ZIP file containing separate CSVs for each unique value'
    ],
    whyPoints: [
      'Smart Grouping - Automatically creates one file per unique value',
      'Preserves Headers - Each file includes the full header row',
      'Batch Output - All files packaged in convenient ZIP',
      'No Manual Work - Automates tedious copy-paste tasks',
      'Client-Side Processing - Your data never uploaded'
    ],
    faqs: [
      {
        question: 'How are files named?',
        answer: 'Files are named based on the column value. For example,if splitting by "Country", you\'ll get USA.csv, Canada.csv, etc.'
      },
      {
        question: 'What if I have thousands of unique values?',
        answer: 'The tool creates one file per unique value. Be aware this could create many files if your column has high cardinality.'
      },
      {
        question: 'Can I split by multiple columns?',
        answer: 'Currently, you can split by one column at a time. For complex splitting needs, try the Smart Split tool.'
      }
    ],
    relatedArticles: ['split-large-csv-files'],
    relatedTools: ['split-large-file', 'merge-csv', 'smart-split']
  },

  'compare-files': {
    h1Title: 'Compare Two CSV Files - Find Differences',
    metaDescription: 'Compare two CSV files and find differences. Identify missing rows, new entries, and changes. processed locally in your browser.',
    howToSteps: [
      'Upload two CSV files to compare',
      'Files are compared row by row',
      'Download report showing unique rows in each file'
    ],
    whyPoints: [
      'Side-by-Side Comparison - See differences clearly',
      'Find Missing Data - Identify rows in one file but not the other',
      'Data Validation - Verify file synchronization',
      'Clear Results - See which rows are unique to each file',
      'Privacy First - All processing in your browser'
    ],
    faqs: [
      {
        question: 'How does the comparison work?',
        answer: 'The tool compares entire rows. If a row exists in File A but not File B, it\'s flagged as unique to File A.'
      },
      {
        question: 'What if column order is different?',
        answer: 'Files should have matching column structures. Reorder columns first using the Column Manager if needed.'
      },
      {
        question: 'Can it show changed values?',
        answer: 'The comparison identifies rows that are unique to each file. It does not provide a cell-by-cell change report.'
      }
    ],
    relatedArticles: ['compare-two-csv-files'],
    relatedTools: ['merge-csv', 'remove-duplicates', 'find-replace']
  },

  'csv-to-json': {
    h1Title: 'Convert CSV to JSON - CSV to JSON Converter',
    metaDescription: 'Convert CSV files to JSON format in your browser. Readable output. API-ready output. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'File is automatically converted to JSON array',
      'Download pretty-printed JSON file'
    ],
    whyPoints: [
      'API-Ready Format - Suitable for web development',
      'Pretty Printed - Human-readable JSON with indentation',
      'Preserves Structure - Each row becomes a JSON object',
      'No Installation - Works in any browser',
      'Instant Conversion - Process files without installing software'
    ],
    faqs: [
      {
        question: 'What does the JSON output look like?',
        answer: 'Each CSV row becomes a JSON object with column names as keys. The full file is a JSON array of these objects.'
      },
      {
        question: 'Can I customize the JSON structure?',
        answer: 'The tool creates a standard array of objects using the header row as object keys. Nested JSON structures are not generated.'
      },
      {
        question: 'Is the JSON validated?',
        answer: 'Yes, the output is valid JSON that can be directly used in APIs, JavaScript applications, or any JSON-compatible tool.'
      }
    ],
    relatedTools: ['json-to-csv', 'excel-to-csv'],
    relatedArticles: ['csv-to-json', 'convert-json-to-csv', 'convert-csv-to-ndjson']
  },

  'json-to-csv': {
    h1Title: 'Convert JSON to CSV - JSON to CSV Converter',
    metaDescription: 'Convert JSON files to CSV format in your browser. Flatten nested objects. Excel-compatible output. processed locally in your browser.',
    howToSteps: [
      'Upload your JSON file (array of objects)',
      'Nested objects are automatically flattened',
      'Download clean CSV file'
    ],
    whyPoints: [
      'Flatten Nested Data - Handles complex JSON structures',
      'Excel Compatible - Open directly in Excel or Google Sheets',
      'Automatic Headers - Column names from JSON keys',
      'Handle Arrays - Processes JSON arrays properly',
      'No Upload Required - Client-side processing'
    ],
    faqs: [
      {
        question: 'Does it handle nested JSON?',
        answer: 'Yes. Nested objects are flattened with dot notation (e.g., user.name, user.email). Arrays are converted to comma-separated values.'
      },
      {
        question: 'What if my JSON is not an array?',
        answer: 'The JSON should be an array of objects. If you have a single object, wrap it in brackets: [{...}]'
      },
      {
        question: 'Are special characters escaped?',
        answer: 'Yes, CSV special characters (commas, quotes, newlines) are properly escaped for Excel compatibility.'
      }
    ],
    relatedTools: ['csv-to-json', 'excel-to-csv'],
    relatedArticles: ['convert-json-to-csv']
  },

  'csv-to-sql': {
    h1Title: 'Convert CSV to SQL INSERT Statements - SQL Generator',
    metaDescription: 'Generate SQL INSERT statements from CSV files. MySQL, PostgreSQL, SQLite compatible. Batch insert queries. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Specify the table name (or use default "my_table")',
      'Download SQL file with INSERT statements'
    ],
    whyPoints: [
      'Database Ready - SQL statements ready to execute',
      'Multiple Database Support - Works with MySQL, PostgreSQL, SQLite',
      'Batch Inserts - Generates efficient multi-row inserts',
      'Type Detection - Automatically quotes strings',
      'Time Saver - Avoid manual SQL writing'
    ],
    faqs: [
      {
        question: 'Which databases are supported?',
        answer: 'The generated SQL is compatible with MySQL, PostgreSQL, SQLite, and most SQL databases. Standard INSERT syntax is used.'
      },
      {
        question: 'How are data types handled?',
        answer: 'String values are automatically quoted. Numbers are left unquoted. NULL values are handled appropriately.'
      },
      {
        question: 'Can I customize the table name?',
        answer: 'Yes. You can specify your table name in the configuration step. Default is "my_table".'
      }
    ],
    relatedTools: ['json-to-csv', 'csv-to-json'],
    relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
  },

  'case-converter': {
    h1Title: 'Convert CSV Text Case - Change to Uppercase, Lowercase, Title Case',
    metaDescription: 'Convert text case in CSV files. Change to uppercase, lowercase, or title case. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Choose case type: UPPERCASE, lowercase, or Title Case',
      'Download transformed CSV file'
    ],
    whyPoints: [
      'Three Case Options - Upper, lower, or title case',
      'All Columns - Converts text in every column',
      'Preserve Numbers - Only affects text, not numbers',
      'Consistent Output - Applies your chosen case to every cell',
      'Private Processing - Your file stays in this browser'
    ],
    faqs: [
      {
        question: 'What is title case?',
        answer: 'Title case capitalizes the first letter of each word. For example, "john doe" becomes "John Doe".'
      },
      {
        question: 'Are numbers affected?',
        answer: 'No, only text values are converted. Numbers, dates, and special characters remain unchanged.'
      },
      {
        question: 'Can I convert specific columns only?',
        answer: 'Currently, all columns are converted. Use Column Manager first to isolate specific columns if needed.'
      }
    ],
    relatedArticles: ['how-to-clean-csv-data'],
    relatedTools: ['trim-whitespace', 'find-replace', 'column-manager']
  },

  'trim-whitespace': {
    h1Title: 'Remove Whitespace from CSV - Trim Extra Spaces',
    metaDescription: 'Remove leading and trailing whitespace from CSV files. Clean extra spaces. Fix formatting issues. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with extra spaces',
      'Tool automatically trims leading and trailing whitespace from all cells',
      'Download cleaned CSV file'
    ],
    whyPoints: [
      'Clean Data - Remove accidental spaces',
      'Fix Import Errors - Prevent database/Excel issues',
      'All Columns - Trims every cell automatically',
      'Preserve Internal Spaces - Only removes edges',
      'Fast & Efficient - Runs in a background worker'
    ],
    faqs: [
      {
        question: 'What spaces are removed?',
        answer: 'Only leading (before) and trailing (after) spaces are removed. Spaces within text are preserved. For example, " hello world " becomes "hello world".'
      },
      {
        question: 'Why does whitespace matter?',
        answer: 'Extra spaces can cause database lookups to fail, create duplicate-looking entries, and break data imports. Trimming prevents these issues.'
      },
      {
        question: 'Are tabs and newlines removed?',
        answer: 'Yes, all whitespace characters (spaces, tabs, newlines) at the start and end of cells are removed.'
      }
    ],
    relatedTools: ['case-converter', 'find-replace'],
    relatedArticles: ['how-to-clean-csv-data']
  },

  'standardize-dates': {
    h1Title: 'Standardize Date Formats in CSV - Convert to YYYY-MM-DD',
    metaDescription: 'Standardize date formats in CSV files. Convert all dates to YYYY-MM-DD format. Fix inconsistent dates. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with mixed date formats',
      'Tool detects and converts dates to YYYY-MM-DD format',
      'Download standardized CSV file'
    ],
    whyPoints: [
      'Universal Format - ISO 8601 standard (YYYY-MM-DD)',
      'Auto-Detection - Recognizes common date formats',
      'Database-Ready - Compatible with SQL databases',
      'Fix Inconsistencies - Unify mixed formats',
      'Preserve Non-Dates - Only affects date-like values'
    ],
    faqs: [
      {
        question: 'What date formats are recognized?',
        answer: 'The tool recognizes common formats like MM/DD/YYYY, DD-MM-YYYY, and text dates like "Jan 15, 2024". All are converted to YYYY-MM-DD.'
      },
      {
        question: 'What if a date cannot be parsed?',
        answer: 'Values that cannot be reliably parsed as dates are left unchanged. This prevents accidental corruption of non-date data.'
      },
      {
        question: 'Why YYYY-MM-DD format?',
        answer: 'It\'s the ISO 8601 international standard, sorts correctly alphabetically, and is universally accepted by databases and programming languages.'
      }
    ],
    relatedArticles: ['import-transactions-quickbooks'],
    relatedTools: ['trim-whitespace', 'find-replace', 'repair-csv']
  },

  'column-manager': {
    h1Title: 'Manage CSV Columns - Select, Reorder, Remove Columns',
    metaDescription: 'Select, reorder, or remove columns from CSV files. Choose which columns to keep. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Select, rename, and reorder the columns you want to keep',
      'Download the CSV with your chosen column structure'
    ],
    whyPoints: [
      'Visual Selection - Interactive checkboxes',
      'Remove Unwanted Data - Delete columns you don\'t need',
      'Reduce File Size - Keep only essential columns',
      'Privacy Tool - Remove sensitive columns before sharing',
      'Fast Processing - Handle large files efficiently'
    ],
    faqs: [
      {
        question: 'Can I reorder columns?',
        answer: 'Yes. Use the column manager to select columns and set their output order before downloading.'
      },
      {
        question: 'Can I rename columns?',
        answer: 'Yes. Rename a column directly in the column manager before exporting the file.'
      }
    ],
    relatedTools: ['find-replace', 'case-converter'],
    relatedArticles: ['how-to-clean-csv-data', 'remove-duplicates-csv']
  },

  'repair-csv': {
    h1Title: 'Repair Broken CSV Files - Fix Malformed CSV',
    metaDescription: 'Repair broken or malformed CSV files. Fix parsing errors. Handle inconsistent delimiters. processed locally in your browser.',
    howToSteps: [
      'Upload your broken or malformed CSV file',
      'Tool attempts to parse and repair structure',
      'Download repaired CSV file'
    ],
    whyPoints: [
      'Auto-Repair - Fixes common CSV formatting issues',
      'Handle Quotes - Properly escapes problematic characters',
      'Inconsistent Rows - Normalizes row lengths',
      'Lenient Parsing - Works with messy data',
      'Last Resort - When Excel cannot open your file'
    ],
    faqs: [
      {
        question: 'What problems can it fix?',
        answer: 'It can fix inconsistent delimiters, missing quotes, unescaped characters, and irregular row lengths. Very corrupted files may not be fully recoverable.'
      },
      {
        question: 'Will it change my data?',
        answer: 'The tool tries to preserve all data while fixing structure. However, severely corrupted files may have some data loss during repair.'
      },
      {
        question: 'What if repair does not work?',
        answer: 'Try the Fix Encoding tool first if characters look wrong. For very broken files, manual editing in a text editor may be necessary.'
      }
    ],
    relatedTools: ['find-replace', 'trim-whitespace'],
    relatedArticles: ['how-to-clean-csv-data']
  },

  'fix-encoding': {
    h1Title: 'Fix CSV Encoding - Convert to UTF-8',
    metaDescription: 'Fix CSV file encoding issues. Convert to UTF-8. Fix garbled characters. Preview before download. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with encoding issues',
      'Tool detects encoding and converts to UTF-8',
      'Preview and download fixed file'
    ],
    whyPoints: [
      'Auto-Detection - Recognizes common encodings',
      'Preview Available - See before/after comparison',
      'Universal UTF-8 - Works everywhere',
      'Fix Garbled Text - Correct special characters',
      'International Support - Handles all languages'
    ],
    faqs: [
      {
        question: 'Why do I see garbled characters?',
        answer: 'This happens when a file is opened with the wrong encoding. Characters like é, ñ, 中 may appear as ??? or gibberish.'
      },
      {
        question: 'What is UTF-8?',
        answer: 'UTF-8 is the universal character encoding standard. It supports all languages and special characters, and is recommended for all modern files.'
      },
      {
        question: 'Will this fix my data?',
        answer: 'If the original encoding is detected correctly, yes! If characters are already corrupted in the source file, they cannot be recovered.'
      }
    ],
    relatedArticles: ['fix-csv-encoding-issues'],
    relatedTools: ['repair-csv', 'trim-whitespace', 'excel-to-csv']
  },

  'minify-json': {
    h1Title: 'Minify JSON - Compress JSON Files',
    metaDescription: 'Minify JSON files - remove whitespace and reduce file size. Compress for APIs. processed locally in your browser.',
    howToSteps: [
      'Upload or paste your JSON file',
      'Tool removes all whitespace and formatting',
      'Download minified JSON (smaller file size)'
    ],
    whyPoints: [
      'Reduce File Size - Remove unnecessary whitespace',
      'API Optimization - Faster transmission',
      'Bandwidth Savings - Smaller payload',
      'Valid JSON - Output is fully valid',
      'Instant Processing - Minify large files quickly'
    ],
    faqs: [
      {
        question: 'How much can minification reduce file size?',
        answer: 'Typically 10-30% reduction depending on original formatting. Pretty-printed JSON with lots of indentation sees the most savings.'
      },
      {
        question: 'Is the minified JSON still valid?',
        answer: 'Yes. Minification only removes whitespace. The JSON structure and data remain completely intact and valid.'
      },
      {
        question: 'Can I reverse it (beautify)?',
        answer: 'Yes, use any JSON beautifier or formatter to add formatting back. The data is unchanged, only the whitespace is removed.'
      }
    ],
    relatedArticles: ['csv-to-json'],
    relatedTools: ['csv-to-json', 'json-to-csv', 'repair-csv']
  },

  'anonymize-data': {
    h1Title: 'Anonymize CSV Data - Remove Personal Information',
    metaDescription: 'Mask selected CSV values locally in your browser. Keep the first and last character where possible and review the result before sharing.',
    howToSteps: [
      'Upload your CSV file with sensitive data',
      'Select columns to anonymize',
      'Download the CSV with selected values masked'
    ],
    whyPoints: [
      'Privacy Support - Mask selected personal-data fields',
      'Testing & Development - Reduce exposure of selected values',
      'Visible Masking - Review exactly what remains',
      'Choose Columns - Select what to anonymize',
      'Client-Side Only - Your real data never leaves your browser'
    ],
    faqs: [
      {
        question: 'What data can be anonymized?',
        answer: 'Any selected text column can be masked. Values keep the first and last character when possible, with the middle replaced by asterisks.'
      },
      {
        question: 'Is anonymization reversible?',
        answer: 'The output does not contain the complete original value, but short masks can still reveal information. Treat this as masking and review re-identification risk.'
      },
      {
        question: 'Why anonymize data?',
        answer: 'For lower-risk test data and demonstrations after you review whether the masking is sufficient for your use case. It does not by itself establish legal compliance.'
      }
    ],
    relatedArticles: ['anonymize-csv-data'],
    relatedTools: ['hash-data', 'column-manager', 'remove-duplicates']
  },

  'hash-data': {
    h1Title: 'Hash CSV Columns - SHA-256 and SHA-512',
    metaDescription: 'Replace selected CSV cell values with SHA-1, SHA-256, SHA-384, or SHA-512 hashes locally in your browser. Review pseudonymization risks.',
    howToSteps: [
      'Upload your CSV file',
      'Select columns to hash and hash algorithm',
      'Download CSV with hashed values'
    ],
    whyPoints: [
      'Multiple Algorithms - SHA-1, SHA-256, SHA-384, SHA-512',
      'Deterministic Values - Matching inputs produce matching hashes',
      'One-Way Hashing - Original text is not stored in the output',
      'Pseudonymization Support - Hash personal identifiers',
      'Browser-Based - No server upload'
    ],
    faqs: [
      {
        question: 'What is hashing used for?',
        answer: 'This tool hashes selected cell values so matching inputs can be compared without retaining the original text in the output. Unsalted hashes may still be guessed with a dictionary.'
      },
      {
        question: 'Can hashes be reversed?',
        answer: 'Hashes are one-way, but predictable inputs such as common emails may be guessed by hashing candidate values. Hashing is pseudonymization, not guaranteed anonymization.'
      },
      {
        question: 'Which algorithm should I use?',
        answer: 'SHA-256 is a practical default. SHA-1 is retained for compatibility and should not be used where collision resistance matters.'
      }
    ],
    relatedArticles: ['anonymize-csv-data'],
    relatedTools: ['anonymize-data', 'column-manager', 'find-replace']
  },

  'smart-split': {
    h1Title: 'Smart Split Names - Separate Full Names into First and Last',
    metaDescription: 'Split full names into first name and last name columns. Handle middle names, prefixes, suffixes. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file with a full name column',
      'Select the column containing names',
      'Download CSV with separate first/last name columns'
    ],
    whyPoints: [
      'Intelligent Parsing - Handles complex name formats',
      'Multiple Formats - "John Doe", "Doe, John", "John Q. Doe"',
      'Prefixes & Suffixes - Recognizes Dr., Jr., III, etc.',
      'Middle Names - Properly identifies middle names',
      'Clean Output - Adds first_name, last_name columns'
    ],
    faqs: [
      {
        question: 'What name formats are supported?',
        answer: 'The tool handles "First Last", "Last, First", "First Middle Last", and names with prefixes (Dr., Mr.) or suffixes (Jr., III, PhD).'
      },
      {
        question: 'What about single names?',
        answer: 'Single names (like "Madonna") are placed in the first name column, with last name left empty.'
      },
      {
        question: 'Are original columns preserved?',
        answer: 'Yes. The original full name column is kept, and new first_name and last_name columns are added.'
      }
    ],
    relatedTools: ['split-by-column', 'column-manager', 'find-replace'],
    relatedArticles: ['how-to-clean-csv-data']
  },

  'csv-to-markdown': {
    h1Title: 'Convert CSV to Markdown Table - Converter',
    metaDescription: 'Convert CSV files to readable Markdown tables in your browser. Suitable for GitHub README, docs, and blogs. No upload required. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'File is automatically converted to Markdown table format',
      'Copy or download your .md file'
    ],
    whyPoints: [
      'GitHub Ready - Suitable for README files',
      'Documentation - Great for wikis and docs',
      'Blog Posts - Easy to paste in Markdown editors',
      'Pipes Escaped - Handles special characters',
      'Client-Side Only - Your data stays private'
    ],
    faqs: [
      {
        question: 'What is Markdown table format?',
        answer: 'Markdown tables use pipes (|) and dashes (-) to create formatted tables in plain text. They\'re widely used on GitHub, GitLab, and in documentation systems.'
      },
      {
        question: 'Can I copy the output directly?',
        answer: 'Yes. The generated Markdown can be copied and pasted directly into any Markdown editor, GitHub issue, or README file.'
      }
    ],
    relatedArticles: ['what-is-csv-file'],
    relatedTools: ['csv-to-html', 'csv-to-json', 'merge-csv']
  },

  'csv-to-html': {
    h1Title: 'Convert CSV to HTML Table - Table Generator',
    metaDescription: 'Convert CSV files to HTML tables ready to embed in websites. No coding required. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Get clean, semantic HTML table code',
      'Copy the HTML and paste into your website'
    ],
    whyPoints: [
      'Clean HTML - Semantic thead, tbody structure',
      'Website Ready - Copy and paste directly',
      'No JavaScript Needed - Pure HTML output',
      'Cell Text Escaped - Prevents HTML markup injection',
      'No account - No sign-up required'
    ],
    faqs: [
      {
        question: 'Is the HTML styled?',
        answer: 'The output is clean, unstyled HTML. You can add your own CSS to match your website\'s design.'
      },
      {
        question: 'Does it work with large files?',
        answer: 'Yes. The tool can handle thousands of rows. For very large tables, consider pagination on your website.'
      }
    ],
    relatedArticles: ['what-is-csv-file'],
    relatedTools: ['csv-to-markdown', 'csv-to-json', 'excel-to-csv']
  },

  'csv-to-yaml': {
    h1Title: 'Convert CSV to YAML - CSV to YAML Converter',
    metaDescription: 'Convert CSV files to YAML format for configuration files. Suitable for DevOps and config management. processed locally in your browser.',
    howToSteps: [
      'Upload your CSV file',
      'Each row becomes a YAML object',
      'Download your .yaml configuration file'
    ],
    whyPoints: [
      'Config Ready - Suitable for app configuration',
      'DevOps Friendly - Use in Kubernetes, Docker, CI/CD',
      'Proper Escaping - Handles special characters safely',
      'Array Format - Each row is an array item',
      'Human Readable - Clean, indented output'
    ],
    faqs: [
      {
        question: 'What is YAML used for?',
        answer: 'YAML is commonly used for configuration files in DevOps tools like Docker, Kubernetes, Ansible, and CI/CD pipelines. It\'s also used in many programming frameworks.'
      },
      {
        question: 'Are special characters handled?',
        answer: 'Yes. Values with special characters, numbers that look like booleans, or reserved words are properly quoted to ensure valid YAML output.'
      }
    ],
    relatedArticles: ['csv-to-json'],
    relatedTools: ['csv-to-json', 'json-to-csv', 'csv-to-sql']
  },

  'tsv-to-csv': {
    h1Title: 'Convert TSV to CSV - Tab to Comma Separator Converter',
    metaDescription: 'Convert TSV (tab-separated) files to CSV (comma-separated) format. Handles special characters. processed locally in your browser.',
    howToSteps: [
      'Upload your TSV or TXT file',
      'Tabs are converted to commas automatically',
      'Download your standard CSV file'
    ],
    whyPoints: [
      'Excel Compatible - Output works everywhere',
      'Proper Escaping - Handles commas in data',
      'Header Detection - Preserves column names',
      'Fast Processing - Convert large files quickly',
      'Client-Side Only - Your data never leaves your browser'
    ],
    faqs: [
      {
        question: 'What is a TSV file?',
        answer: 'TSV (Tab-Separated Values) is similar to CSV but uses tabs instead of commas as delimiters. It\'s common when exporting from databases or spreadsheets.'
      },
      {
        question: 'Will it handle data with commas?',
        answer: 'Yes. The converter properly quotes fields that contain commas, ensuring your data remains intact in CSV format.'
      }
    ],
    relatedArticles: ['csv-delimiters-explained'],
    relatedTools: ['excel-to-csv', 'json-to-csv', 'repair-csv']
  },

  'fuzzy-duplicates': {
    h1Title: 'Find Fuzzy Duplicates - Similar Row Detection Tool',
    metaDescription: 'Find near-duplicate rows using similarity matching. Catches typos and variations. Set your own threshold. ',
    howToSteps: [
      'Upload your CSV file',
      'Select the column to compare for duplicates',
      'Set similarity threshold (default 80%)',
      'Download results with duplicate groups marked'
    ],
    whyPoints: [
      'Catches Typos - "Jon Smith" matches "John Smith"',
      'Adjustable Threshold - Control how strict matching is',
      'Group Detection - See which rows are similar',
      'Similarity Score - Shows how close each match is',
      'Privacy First - All processing in your browser'
    ],
    faqs: [
      {
        question: 'How does fuzzy matching work?',
        answer: 'The tool uses Levenshtein distance to calculate how similar two strings are. A threshold of 80% means strings that are at least 80% identical will be grouped as duplicates.'
      },
      {
        question: 'What threshold should I use?',
        answer: '80% is recommended for names with typos. Use 90%+ for stricter matching. Use 60-70% if you expect significant variations.'
      },
      {
        question: 'What columns are added to the output?',
        answer: 'Two columns are added: _DUPLICATE_GROUP (numbers matching rows) and _SIMILARITY (score from 0-1). Only rows with matches are included.'
      }
    ],
    relatedArticles: ['find-fuzzy-duplicates'],
    relatedTools: ['remove-duplicates', 'compare-files', 'find-replace']
  },

  // =====================================================
  // NEW CONVERSION TOOLS SEO
  // =====================================================
  'csv-to-xml': {
    h1Title: 'Convert CSV to XML - Converter',
    metaDescription: 'Convert CSV files to structured XML format in your browser. Well-formed XML output. processed locally in your browser.',
    howToSteps: ['Upload your CSV file', 'Tool converts to XML format', 'Download your XML file'],
    whyPoints: ['Well-Formed XML - Valid structure', 'Auto-Escaping - Special characters handled', 'Fast Conversion - Process in your browser', 'API Ready - Use with XML APIs', 'Client-Side Only - Data stays private'],
    faqs: [{ question: 'What XML structure is created?', answer: 'Each row becomes a <row> element with child elements for each column. Column names become tag names.' }],
    relatedArticles: ['what-is-csv-file'],
    relatedTools: ['xml-to-csv', 'csv-to-json', 'csv-to-html']
  },
  'xml-to-csv': {
    h1Title: 'Convert XML to CSV - Extract XML Data to Spreadsheet',
    metaDescription: 'Convert XML documents containing repeated row elements and direct child fields to CSV. ',
    howToSteps: ['Upload your XML file', 'XML is parsed and converted', 'Download CSV file'],
    whyPoints: ['Row Elements - Reads repeated <row> records', 'Direct Fields - Uses child element names as columns', 'Excel Compatible - Open in spreadsheets', 'Private - No file upload'],
    faqs: [{ question: 'What XML structures work?', answer: 'Works best with repeated <row> elements. Each child element becomes a column.' }],
    relatedArticles: ['csv-delimiters-explained'],
    relatedTools: ['csv-to-xml', 'json-to-csv', 'html-to-csv']
  },
  'csv-to-pdf': {
    h1Title: 'Export CSV to PDF - Create Printable Tables',
    metaDescription: 'Export CSV data as a formatted document for printing or sharing. ',
    howToSteps: ['Upload your CSV file', 'Data is formatted for printing', 'Download and print as PDF'],
    whyPoints: ['Printable PDF - Easy to share', 'Simple Monospace Layout - Predictable columns', 'Multi-Page Output - Continues long tables', 'Free - No watermarks'],
    faqs: [{ question: 'How is the PDF formatted?', answer: 'It uses a compact monospace text table. Long values are shortened and unsupported font characters may appear as question marks.' }],
    relatedArticles: ['how-to-open-csv-files'],
    relatedTools: ['csv-to-markdown', 'csv-to-html', 'csv-to-excel']
  },
  'csv-to-tsv': {
    h1Title: 'Convert CSV to TSV - Comma to Tab Separated',
    metaDescription: 'Convert comma-separated to tab-separated values. Local processing. processed locally in your browser.',
    howToSteps: ['Upload your CSV file', 'Commas are replaced with tabs', 'Download TSV file'],
    whyPoints: ['Simple Conversion - CSV to TSV', 'Preserve Data - All values intact', 'Database Friendly - Many systems prefer TSV'],
    faqs: [{ question: 'Why use TSV?', answer: 'TSV is useful when your data contains commas, making it easier to parse.' }],
    relatedArticles: ['csv-delimiters-explained'],
    relatedTools: ['tsv-to-csv', 'csv-to-excel', 'csv-to-json']
  },
  'markdown-to-csv': {
    h1Title: 'Convert Markdown Table to CSV - Extract MD Tables',
    metaDescription: 'Parse Markdown tables and convert to CSV spreadsheet format. Suitable for docs.',
    howToSteps: ['Upload Markdown file with table', 'Table is parsed from markdown', 'Download as CSV'],
    whyPoints: ['Parse MD Tables - Extract data', 'Documentation Ready - From wikis and READMEs', 'Fast and free with a 100MB per-file limit'],
    faqs: [{ question: 'What format is supported?', answer: 'Standard GitHub-style markdown tables with | pipe separators.' }],
    relatedArticles: ['what-is-csv-file'],
    relatedTools: ['csv-to-markdown', 'html-to-csv', 'json-to-csv']
  },
  'html-to-csv': {
    h1Title: 'Extract HTML Table to CSV - Scrape Web Tables',
    metaDescription: 'Extract data from HTML tables and convert to CSV. Web scraping tool. processed locally in your browser.',
    howToSteps: ['Upload HTML file with table', 'Tables are extracted', 'Download as CSV'],
    whyPoints: ['First Table - Extracts the first standard HTML table', 'Local File Input - Save table data from an HTML file', 'Header Row - Uses the first row as columns', 'Private - Processing in browser'],
    faqs: [{ question: 'What if HTML has multiple tables?', answer: 'The first table found is converted. For multiple tables, split your HTML.' }],
    relatedArticles: ['how-to-open-csv-files'],
    relatedTools: ['csv-to-html', 'xml-to-csv', 'json-to-csv']
  },
  'yaml-to-csv': {
    h1Title: 'Convert YAML to CSV - YAML Array to Spreadsheet',
    metaDescription: 'Convert YAML arrays to CSV spreadsheet format. Suitable for config files. processed locally in your browser.',
    howToSteps: ['Upload YAML file', 'YAML is parsed to CSV', 'Download spreadsheet'],
    whyPoints: ['Parse YAML - Handle config files', 'Array Support - List of objects', 'Developer Tool - Work with configs'],
    faqs: [{ question: 'What YAML format works?', answer: 'Works best with YAML arrays of objects (list of key-value pairs).' }],
    relatedArticles: ['csv-to-json'],
    relatedTools: ['csv-to-yaml', 'json-to-csv', 'xml-to-csv']
  },
  'csv-to-latex': {
    h1Title: 'Convert CSV to LaTeX Table - Academic Tables',
    metaDescription: 'Generate LaTeX table code from CSV data. Suitable for academic papers.',
    howToSteps: ['Upload your CSV file', 'LaTeX table code is generated', 'Copy to your document'],
    whyPoints: ['Academic Ready - For papers', 'Proper Escaping - Special chars handled', 'Copy & Paste - Ready for TeX'],
    faqs: [{ question: 'Can I customize the table style?', answer: 'The output is basic tabular environment. You can modify the LaTeX code for styling.' }],
    relatedArticles: ['what-is-csv-file'],
    relatedTools: ['csv-to-markdown', 'csv-to-html', 'csv-to-pdf']
  },
  'csv-to-php': {
    h1Title: 'Convert CSV to PHP Array - Generate PHP Code',
    metaDescription: 'Generate PHP array code from CSV data. Ready to paste in your project.',
    howToSteps: ['Upload your CSV file', 'PHP array is generated', 'Download .php file'],
    whyPoints: ['Ready to Use - Paste in PHP', 'Proper Escaping - Strings quoted', 'Developer Tool - Save time coding'],
    faqs: [{ question: 'What PHP structure?', answer: 'Creates an array of associative arrays, each row as key-value pairs.' }],
    relatedArticles: ['csv-to-json'],
    relatedTools: ['csv-to-ruby', 'csv-to-json', 'mock-data-generator']
  },
  'csv-to-ruby': {
    h1Title: 'Convert CSV to Ruby Hash - Generate Ruby Code',
    metaDescription: 'Generate Ruby hash array code from CSV data. Suitable for Rails developers.',
    howToSteps: ['Upload your CSV file', 'Ruby hash array is generated', 'Download .rb file'],
    whyPoints: ['Rails Ready - Use in Ruby apps', 'Hash Array - Proper Ruby syntax', 'Developer Tool - Save coding time'],
    faqs: [{ question: 'What Ruby structure?', answer: 'Creates an array of hashes with string keys and values.' }],
    relatedArticles: ['csv-to-json'],
    relatedTools: ['csv-to-php', 'csv-to-json', 'mock-data-generator']
  },

  // =====================================================
  // SQL TOOLS SEO
  // =====================================================
  'sql-create-table': {
    h1Title: 'Generate SQL CREATE TABLE - Schema from CSV',
    metaDescription: 'Generate SQL CREATE TABLE schema from CSV structure. Auto-detect column types. ',
    howToSteps: ['Upload your CSV file', 'Enter table name', 'Download CREATE TABLE SQL'],
    whyPoints: ['Auto-Type Detection - INTEGER, DECIMAL, DATE, VARCHAR', 'Quoted Identifiers - Standard SQL-style names', 'Review Required - Adjust types and syntax for your database'],
    faqs: [{ question: 'How are types detected?', answer: 'The tool samples values and detects integer, decimal, date, or string types.' }],
    relatedArticles: ['generate-sql-insert-from-csv'],
    relatedTools: ['csv-to-sql', 'sql-update', 'sql-delete']
  },
  'sql-update': {
    h1Title: 'Generate SQL UPDATE Statements - Bulk Updates',
    metaDescription: 'Generate SQL UPDATE statements from CSV data. Bulk database updates.',
    howToSteps: ['Upload your CSV file', 'Select key column for WHERE', 'Download UPDATE statements'],
    whyPoints: ['Bulk Updates - Generate one statement per row', 'Key Column - Builds a WHERE clause', 'Review Required - Test the dialect and statements before execution'],
    faqs: [{ question: 'How does it know what to update?', answer: 'Select a key column (like ID). Non-key columns become SET clauses.' }],
    relatedArticles: ['import-csv-database'],
    relatedTools: ['sql-create-table', 'sql-delete', 'csv-to-sql']
  },
  'sql-delete': {
    h1Title: 'Generate SQL DELETE Statements - Bulk Deletes',
    metaDescription: 'Generate SQL DELETE statements from CSV data. Bulk record removal.',
    howToSteps: ['Upload your CSV file', 'Select key column', 'Download DELETE statements'],
    whyPoints: ['Bulk Deletes - Generate one statement per row', 'Key Column - Builds a WHERE clause', 'Review Required - Back up and test before execution'],
    faqs: [{ question: 'Is this safe?', answer: 'Always backup before running DELETE statements. Test in dev first.' }],
    relatedArticles: ['import-csv-database'],
    relatedTools: ['sql-update', 'sql-create-table', 'csv-to-sql']
  },
  'sql-to-csv': {
    h1Title: 'Parse SQL INSERT to CSV - Extract Data from SQL',
    metaDescription: 'Parse SQL INSERT statements and convert to CSV. Extract embedded data from SQL files. ',
    howToSteps: ['Upload SQL file with INSERT statements', 'Data is parsed from VALUES', 'Download as CSV'],
    whyPoints: ['Parse INSERT - Extract embedded data', 'Recover Data - From SQL backups', 'No Database - Parse files directly'],
    faqs: [{ question: 'What SQL format?', answer: 'Standard INSERT INTO table (cols) VALUES (vals) format.' }],
    relatedArticles: ['import-csv-database'],
    relatedTools: ['csv-to-sql', 'sql-create-table', 'json-to-csv']
  },

  // =====================================================
  // DATA ANALYSIS TOOLS SEO
  // =====================================================
  'column-statistics': {
    h1Title: 'CSV Column Statistics - Sum, Average, Min, Max',
    metaDescription: 'Calculate statistics for numeric columns: sum, average, min, max, count, standard deviation. ',
    howToSteps: ['Upload your CSV file', 'Statistics are calculated', 'Download stats report'],
    whyPoints: ['Full Stats - Sum, Avg, Min, Max, Count, StdDev', 'Numeric Columns - Auto-detected', 'Quick Analysis - No Excel needed'],
    faqs: [{ question: 'Which columns?', answer: 'Only columns with numeric values are included in statistics.' }],
    relatedArticles: ['prepare-csv-for-pandas'],
    relatedTools: ['data-profiler', 'frequency-analysis', 'outlier-detection']
  },
  'data-profiler': {
    h1Title: 'CSV Data Profiler - Complete Data Overview',
    metaDescription: 'Get a complete overview of your CSV data: types, distributions, fill rates, unique values. ',
    howToSteps: ['Upload your CSV file', 'Data is analyzed', 'Download profile report'],
    whyPoints: ['Full Profile - Every column analyzed', 'Fill Rates - See completeness', 'Type Detection - Numeric vs text'],
    faqs: [{ question: 'What is profiling?', answer: 'Data profiling examines your data to understand its structure, quality, and patterns.' }],
    relatedArticles: ['how-to-clean-csv-data'],
    relatedTools: ['column-statistics', 'missing-values', 'quality-score']
  },
  'frequency-analysis': {
    h1Title: 'CSV Frequency Analysis - Value Counts',
    metaDescription: 'Count how often each value appears in a column. Find most common values.',
    howToSteps: ['Upload your CSV file', 'Select column to analyze', 'Download frequency report'],
    whyPoints: ['Value Counts - See all occurrences', 'Percentages - Distribution shown', 'Sorted - Most common first'],
    faqs: [{ question: 'When is this useful?', answer: 'Great for understanding categorical data distribution or finding unexpected values.' }],
    relatedArticles: ['clean-email-lists'],
    relatedTools: ['column-statistics', 'data-profiler', 'remove-duplicates']
  },
  'correlation-analysis': {
    h1Title: 'CSV Correlation Analysis - Find Relationships',
    metaDescription: 'Find relationships between numeric columns using Pearson correlation. ',
    howToSteps: ['Upload your CSV file', 'Numeric columns are analyzed', 'Download correlation matrix'],
    whyPoints: ['Pearson Correlation - Industry standard', 'All Pairs - Every numeric column', 'Insights - Find hidden patterns'],
    faqs: [{ question: 'What does correlation mean?', answer: 'Values near 1 or -1 indicate strong relationship. Near 0 means no correlation.' }],
    relatedArticles: ['prepare-csv-for-pandas'],
    relatedTools: ['column-statistics', 'data-profiler', 'outlier-detection']
  },
  'outlier-detection': {
    h1Title: 'Find Outliers in CSV - Statistical Outlier Detection',
    metaDescription: 'Identify statistical outliers in numeric columns using IQR method. ',
    howToSteps: ['Upload your CSV file', 'Select column to analyze', 'Download rows with outliers'],
    whyPoints: ['IQR Method - Statistical approach', 'Auto-Detection - Find anomalies', 'Clean Data - Identify errors'],
    faqs: [{ question: 'How are outliers found?', answer: 'Using IQR method: values below Q1-1.5*IQR or above Q3+1.5*IQR are outliers.' }],
    relatedArticles: ['prepare-csv-for-pandas'],
    relatedTools: ['column-statistics', 'quality-score', 'remove-duplicates']
  },
  'quality-score': {
    h1Title: 'CSV Data Quality Score - Completeness Check',
    metaDescription: 'Calculate data completeness and quality percentage. Find empty cells.',
    howToSteps: ['Upload your CSV file', 'Quality metrics calculated', 'View quality report'],
    whyPoints: ['Quality Score - Overall percentage', 'Completeness - Empty cell count', 'Quick Check - Instant results'],
    faqs: [{ question: 'How is score calculated?', answer: 'Score = filled cells / total cells × 100. Higher is better.' }],
    relatedTools: ['missing-values', 'data-profiler', 'remove-empty-rows']
  },
  'type-detector': {
    h1Title: 'Auto-detect CSV Column Types - Type Detection',
    metaDescription: 'Automatically detect data types for each column: integer, decimal, date, email, boolean. ',
    howToSteps: ['Upload your CSV file', 'Types are auto-detected', 'Download type report'],
    whyPoints: ['Auto Detection - Integer, decimal, date, email', 'Schema Help - Understand your data', 'Database Ready - Know types for import'],
    faqs: [{ question: 'What types are detected?', answer: 'Integer, decimal, boolean, date, email, and string (default).' }],
    relatedArticles: ['diagnose-csv-file-errors'],
    relatedTools: ['data-profiler', 'sql-create-table', 'column-statistics']
  },
  'missing-values': {
    h1Title: 'Find Missing Values in CSV - Empty Cell Report',
    metaDescription: 'Identify empty cells and missing data patterns. Find incomplete data.',
    howToSteps: ['Upload your CSV file', 'Missing values identified', 'Download missing value report'],
    whyPoints: ['Count Missing - Per column', 'Percentage - Fill rate shown', 'Find Problems - Data quality issues'],
    faqs: [{ question: 'What counts as missing?', answer: 'Empty, null/undefined, or whitespace-only cells are counted as missing.' }],
    relatedArticles: ['how-to-clean-csv-data'],
    relatedTools: ['quality-score', 'data-profiler', 'remove-empty-rows']
  },

  // =====================================================
  // ADVANCED OPERATIONS SEO
  // =====================================================
  'remove-empty-columns': {
    h1Title: 'Remove Empty Columns from CSV - Clean Data',
    metaDescription: 'Delete columns that have no data or all empty cells. Reduce file size.',
    howToSteps: ['Upload your CSV file', 'Empty columns detected', 'Download cleaned file'],
    whyPoints: ['Auto Detection - Finds empty columns', 'Reduce Size - Smaller files', 'Clean Data - Remove clutter'],
    faqs: [{ question: 'What is empty?', answer: 'Columns where ALL rows are empty, null, or whitespace.' }],
    relatedTools: ['remove-empty-rows', 'column-manager', 'trim-whitespace']
  },
  'add-row-numbers': {
    h1Title: 'Add Row Numbers to CSV - Auto Index Column',
    metaDescription: 'Add an auto-incrementing ID/index column to your CSV. processed locally in your browser.',
    howToSteps: ['Upload your CSV file', 'Row numbers added', 'Download with index column'],
    whyPoints: ['Auto Increment - 1, 2, 3...', 'Custom Name - Name the column', 'First Column - Added at start'],
    faqs: [{ question: 'Where is the column added?', answer: 'The row number column is added as the first column.' }],
    relatedArticles: ['how-to-clean-csv-data'],
    relatedTools: ['column-manager', 'sort-csv', 'merge-csv']
  },
  'reverse-rows': {
    h1Title: 'Reverse CSV Row Order - Flip Data Order',
    metaDescription: 'Flip the order of all rows in your CSV file. Last becomes first. processed locally in your browser.',
    howToSteps: ['Upload your CSV file', 'Rows are reversed', 'Download reversed file'],
    whyPoints: ['Instant Flip - Reverse order', 'Keep Headers - Header stays first', 'Simple Tool - One click'],
    faqs: [{ question: 'Are headers affected?', answer: 'No, the header row stays at the top. Only data rows are reversed.' }],
    relatedTools: ['sort-csv', 'head-tail', 'sample-rows']
  },
  'sort-csv': {
    h1Title: 'Sort CSV by Column - Order Data Ascending/Descending',
    metaDescription: 'Sort CSV rows by one or more columns, ascending or descending. Numbers and text.',
    howToSteps: ['Upload your CSV file', 'Select column and order', 'Download sorted file'],
    whyPoints: ['Asc/Desc - Both directions', 'Smart Sort - Numbers vs text', 'Clear column selection before processing'],
    faqs: [{ question: 'How are numbers sorted?', answer: 'Numbers are sorted numerically. Text is sorted alphabetically.' }],
    relatedTools: ['filter-rows', 'reverse-rows', 'remove-duplicates']
  },
  'filter-rows': {
    h1Title: 'Filter CSV Rows - Keep Matching Data',
    metaDescription: 'Filter CSV rows based on conditions. Keep only rows that match criteria. ',
    howToSteps: ['Upload your CSV file', 'Set filter conditions', 'Download filtered results'],
    whyPoints: ['Multiple Conditions - Equals, contains, etc.', 'Numeric Filters - Greater/less than', 'Empty Check - Find blank cells'],
    faqs: [{ question: 'What conditions are available?', answer: 'Equals, contains, starts with, ends with, greater than, less than, empty, not empty.' }],
    relatedTools: ['sort-csv', 'remove-duplicates', 'find-replace']
  },
  'sample-rows': {
    h1Title: 'Random Sample CSV Rows - Extract Subset',
    metaDescription: 'Extract a random subset of rows from your CSV. Test data generation.',
    howToSteps: ['Upload your CSV file', 'Set sample size', 'Download random sample'],
    whyPoints: ['Random Selection - Browser pseudo-random sample', 'Custom Size - Choose how many', 'Testing - Create test datasets'],
    faqs: [{ question: 'Is it cryptographically random?', answer: 'No. It uses a browser pseudo-random Fisher-Yates sample intended for ordinary analysis and test subsets.' }],
    relatedArticles: ['csv-file-size-limits'],
    relatedTools: ['head-tail', 'filter-rows', 'split-large-file']
  },
  'head-tail': {
    h1Title: 'Get First or Last N Rows - Head/Tail CSV',
    metaDescription: 'Extract the first or last N rows from your CSV. Preview large files.',
    howToSteps: ['Upload your CSV file', 'Choose head or tail, set N', 'Download extracted rows'],
    whyPoints: ['Head - First N rows', 'Tail - Last N rows', 'Preview - Quick look at large files'],
    faqs: [{ question: 'What is head vs tail?', answer: 'Head returns the first N rows. Tail returns the last N rows.' }],
    relatedTools: ['sample-rows', 'split-large-file', 'filter-rows']
  },
  'pivot-table': {
    h1Title: 'Create Pivot Table from CSV - Summarize Data',
    metaDescription: 'Summarize CSV data by grouping and aggregating values. Sum, average, count.',
    howToSteps: ['Upload your CSV file', 'Select row, column, value fields', 'Download pivot table'],
    whyPoints: ['Group Data - By categories', 'Aggregate - Sum, avg, count, min, max', 'Excel Alternative - No Excel needed'],
    faqs: [{ question: 'What is a pivot table?', answer: 'A summary table that groups data by one field and spreads values across columns.' }],
    relatedArticles: ['transpose-csv-data'],
    relatedTools: ['column-statistics', 'frequency-analysis', 'unpivot']
  },
  'unpivot': {
    h1Title: 'Unpivot CSV - Wide to Long Format',
    metaDescription: 'Transform wide format to long format. Unpivot columns to rows. ',
    howToSteps: ['Upload your CSV file', 'Select ID columns', 'Download long format'],
    whyPoints: ['Melt Data - Wide to long', 'Database Ready - For analysis', 'Undo Pivot - Reverse pivoting'],
    faqs: [{ question: 'What is unpivot?', answer: 'Converts columns into rows, creating variable/value pairs from multiple columns.' }],
    relatedArticles: ['transpose-csv-data'],
    relatedTools: ['pivot-table', 'transpose-csv', 'column-manager']
  },
  'column-calculator': {
    h1Title: 'CSV Column Calculator - Add Calculated Column',
    metaDescription: 'Add a new column with calculated values using math formulas. Column math.',
    howToSteps: ['Upload your CSV file', 'Enter formula', 'Download with new column'],
    whyPoints: ['Math Formulas - +, -, *, /', 'Reference Columns - [ColumnName] syntax', 'New Column - Keep original data'],
    faqs: [{ question: 'How do I reference columns?', answer: 'Use [ColumnName] in your formula, e.g., [Price] * [Quantity].' }],
    relatedArticles: ['excel-changes-numbers'],
    relatedTools: ['column-statistics', 'column-manager', 'find-replace']
  },

  // =====================================================
  // DEVELOPER TOOLS SEO
  // =====================================================
  'mock-data-generator': {
    h1Title: 'Generate Mock CSV Data - Fake Data Generator',
    metaDescription: 'Generate realistic fake data for testing: names, emails, phones, addresses. ',
    howToSteps: ['Configure columns and row count', 'Click Generate', 'Download mock CSV'],
    whyPoints: ['Realistic Data - Names, emails, phones', 'Customizable - Choose data types', 'Testing Ready - For development'],
    faqs: [{ question: 'What data types?', answer: 'Names, emails, phones, cities, countries, dates, numbers, booleans, UUIDs.' }],
    relatedTools: ['anonymize-data', 'csv-to-php', 'csv-to-ruby']
  },
  'prettify-json': {
    h1Title: 'Format JSON - Pretty Print with Indentation',
    metaDescription: 'Format JSON with proper indentation and line breaks. Easy to read output.',
    howToSteps: ['Upload JSON file', 'JSON is formatted', 'Download pretty JSON'],
    whyPoints: ['Pretty Print - Readable format', '2-Space Indent - Clean output', 'Valid JSON - Structure preserved'],
    faqs: [{ question: 'What about minified JSON?', answer: 'Use our Minify JSON tool to compress, this tool expands for readability.' }],
    relatedTools: ['validate-json', 'minify-json', 'csv-to-json']
  },
  'regex-replace': {
    h1Title: 'Regex Find & Replace - Pattern Matching in CSV',
    metaDescription: 'Use regular expressions for powerful pattern matching and replacement in CSV. ',
    howToSteps: ['Upload your CSV file', 'Enter regex pattern and replacement', 'Download modified file'],
    whyPoints: ['Regex Power - Complex patterns', 'Global Replace - All matches', 'Flags Support - Case insensitive option'],
    faqs: [{ question: 'Is this advanced?', answer: 'Yes, requires regex knowledge. For simple replacements, use Find & Replace.' }],
    relatedArticles: ['find-and-replace-in-csv'],
    relatedTools: ['find-replace', 'extract-emails', 'extract-urls']
  },
  'extract-emails': {
    h1Title: 'Extract Email Addresses from CSV - Email Extractor',
    metaDescription: 'Find and extract all email addresses from your data. Unique emails only.',
    howToSteps: ['Upload file with emails', 'Emails are extracted', 'Download email list'],
    whyPoints: ['Find All Emails - In any column', 'Unique Only - Duplicates removed', 'Valid Format - Email regex matching'],
    faqs: [{ question: 'What format?', answer: 'Standard email regex: user@domain.tld format.' }],
    relatedTools: ['extract-phones', 'extract-urls', 'regex-replace']
  },
  'extract-phones': {
    h1Title: 'Extract Phone Numbers from CSV - Phone Extractor',
    metaDescription: 'Find and extract all phone numbers from your data. Multiple formats.',
    howToSteps: ['Upload file with phones', 'Phone numbers extracted', 'Download phone list'],
    whyPoints: ['Multiple Formats - Various phone formats', 'International - Country codes supported', 'Unique Only - Duplicates removed'],
    faqs: [{ question: 'What formats?', answer: 'Handles various formats: (555) 123-4567, 555-1234, +1-555-123-4567, etc.' }],
    relatedArticles: ['clean-email-lists'],
    relatedTools: ['extract-emails', 'extract-urls', 'regex-replace']
  },
  'extract-urls': {
    h1Title: 'Extract URLs from CSV - Link Extractor',
    metaDescription: 'Find and extract all URLs and links from your data. HTTP and HTTPS.',
    howToSteps: ['Upload file with URLs', 'Links are extracted', 'Download URL list'],
    whyPoints: ['HTTP & HTTPS - Both protocols', 'Unique Only - No duplicates', 'Full URLs - Complete links'],
    faqs: [{ question: 'What URLs are found?', answer: 'URLs starting with http:// or https:// including paths and parameters.' }],
    relatedTools: ['extract-emails', 'extract-phones', 'regex-replace']
  },
  'validate-json': {
    h1Title: 'Validate JSON File - Check JSON Syntax',
    metaDescription: 'Check if your JSON file is valid and find syntax errors. Detailed error messages.',
    howToSteps: ['Upload JSON file', 'JSON is validated', 'View validation report'],
    whyPoints: ['Syntax Check - Find errors', 'Error Messages - Know what is wrong', 'Valid Confirmation - Peace of mind'],
    faqs: [{ question: 'What errors are found?', answer: 'Missing brackets, commas, invalid strings, and other JSON syntax errors.' }],
    relatedTools: ['prettify-json', 'minify-json', 'validate-csv']
  },
  'validate-csv': {
    h1Title: 'Validate CSV Structure - CSV Syntax Checker',
    metaDescription: 'Check CSV for formatting issues, inconsistent columns, and parsing errors. ',
    howToSteps: ['Upload CSV file', 'Structure is checked', 'View validation report'],
    whyPoints: ['Column Check - Consistent count', 'Parse Errors - Find problems', 'Quality Report - Overall status'],
    faqs: [{ question: 'What issues are found?', answer: 'Inconsistent column counts, unclosed quotes, encoding issues, etc.' }],
    relatedTools: ['repair-csv', 'validate-json', 'quality-score']
  },

  // =====================================================
  // SECURITY TOOLS SEO
  // =====================================================
  'encrypt-csv': {
    h1Title: 'Encrypt CSV File - AES-256 Encryption',
    metaDescription: 'Encrypt your CSV data with AES-256 encryption. Password protected. processed locally in your browser.',
    howToSteps: ['Upload CSV file', 'Enter strong password', 'Download encrypted file'],
    whyPoints: ['AES-256 - Military grade', 'Password Protected - You control access', 'Private - Encrypted locally'],
    faqs: [{ question: 'Is it secure?', answer: 'Uses AES-256-GCM, the same standard used by banks and governments.' }],
    relatedTools: ['decrypt-csv', 'anonymize-data', 'hash-data']
  },
  'decrypt-csv': {
    h1Title: 'Decrypt CSV File - Unlock Encrypted CSVs',
    metaDescription: 'Decrypt previously encrypted CSV files with your password. AES-256 support.',
    howToSteps: ['Upload encrypted file', 'Enter password', 'Download decrypted CSV'],
    whyPoints: ['Password Required - Same password used', 'AES-256 - Compatible decryption', 'Private - Done locally'],
    faqs: [{ question: 'I forgot my password?', answer: 'Passwords cannot be recovered. Without the password, data cannot be decrypted.' }],
    relatedTools: ['encrypt-csv', 'anonymize-data', 'hash-data']
  },
  'redact-patterns': {
    h1Title: 'Redact Sensitive Data - Mask SSN, Credit Cards',
    metaDescription: 'Automatically redact SSNs, credit card numbers, and phone numbers. Privacy tool.',
    howToSteps: ['Upload CSV file', 'Sensitive patterns detected', 'Download redacted file'],
    whyPoints: ['Pattern Matching - Common SSN, card, and US phone formats', 'Replace with [REDACTED]', 'Review Required - Other formats and indirect identifiers can remain'],
    faqs: [{ question: 'What patterns are detected?', answer: 'SSN (123-45-6789), credit cards (16 digits), US phone numbers.' }],
    relatedArticles: ['anonymize-csv-data'],
    relatedTools: ['anonymize-data', 'gdpr-remove', 'hash-data']
  },
  'gdpr-remove': {
    h1Title: 'Remove Common PII Columns from CSV',
    metaDescription: 'Remove columns whose headers contain common personal-data terms such as name, email, phone, address, or date of birth. Review required.',
    howToSteps: ['Upload a CSV file', 'Common PII header names are removed', 'Review every remaining column before using the output'],
    whyPoints: ['Header Matching - Finds common PII terms', 'Local Processing - File contents stay in the browser', 'Review Required - Custom or indirect identifiers may remain'],
    faqs: [{ question: 'What columns are removed?', answer: 'Columns with "name", "email", "phone", "address", "ssn", "birth" in the header.' }],
    relatedArticles: ['anonymize-csv-data'],
    relatedTools: ['anonymize-data', 'redact-patterns', 'column-manager']
  },

  // =====================================================
  // PRODUCTIVITY TOOLS SEO
  // =====================================================
  'unix-timestamp': {
    h1Title: 'Unix Timestamp Converter - Date to Epoch',
    metaDescription: 'Convert Unix timestamps to readable dates or dates to Unix time. ',
    howToSteps: ['Upload CSV with timestamps', 'Select direction', 'Download converted file'],
    whyPoints: ['Both Directions - Unix to date, date to Unix', 'Column Aware - Select target column', 'ISO Format - Standard date output'],
    faqs: [{ question: 'What is Unix timestamp?', answer: 'Seconds since Jan 1, 1970. Used by databases and APIs.' }],
    relatedTools: ['standardize-dates', 'number-formatter', 'column-calculator']
  },
  'number-formatter': {
    h1Title: 'Format Numbers in CSV - Add Separators',
    metaDescription: 'Add thousand separators, decimal places, and format numbers. Locale aware.',
    howToSteps: ['Upload CSV file', 'Select column and format', 'Download formatted file'],
    whyPoints: ['Thousand Separators - 1,000,000', 'Decimal Places - Control precision', 'Locale Support - 1.000.000 or 1,000,000'],
    faqs: [{ question: 'What locales?', answer: 'US (1,234.56), EU (1.234,56), and other standard locales.' }],
    relatedArticles: ['excel-changes-numbers'],
    relatedTools: ['currency-converter', 'column-calculator', 'case-converter']
  },
  'currency-converter': {
    h1Title: 'Convert Currency in CSV - Exchange Rate Calculator',
    metaDescription: 'Convert currency values in CSV using custom exchange rates. ',
    howToSteps: ['Upload CSV file', 'Enter rate and currencies', 'Download converted file'],
    whyPoints: ['Custom Rate - You provide the rate', 'Bulk Convert - All rows at once', 'New Column - Original preserved'],
    faqs: [{ question: 'Where do I get rates?', answer: 'Use current rates from Google Finance, XE, or your bank.' }],
    relatedArticles: ['import-transactions-quickbooks'],
    relatedTools: ['unit-converter', 'number-formatter', 'column-calculator']
  },
  'unit-converter': {
    h1Title: 'Convert Units in CSV - Measurement Converter',
    metaDescription: 'Convert measurement units in CSV: length, weight, temperature, etc. ',
    howToSteps: ['Upload CSV file', 'Enter conversion factor', 'Download converted file'],
    whyPoints: ['Any Unit - You provide factor', 'Bulk Convert - All rows', 'New Column - Shows converted values'],
    faqs: [{ question: 'What factor for km to miles?', answer: '0.621371. For miles to km, use 1.60934.' }],
    relatedTools: ['currency-converter', 'number-formatter', 'column-calculator']
  },
  'slugify': {
    h1Title: 'Slugify Text - URL-Friendly Slugs',
    metaDescription: 'Convert text to URL-friendly slugs: lowercase, dashes, no special chars. ',
    howToSteps: ['Upload CSV file', 'Select column', 'Download with slug column'],
    whyPoints: ['URL Safe - No special characters', 'Lowercase - Consistent format', 'Dashes - Spaces become dashes'],
    faqs: [{ question: 'What is a slug?', answer: '"Hello World!" becomes "hello-world". Used in URLs.' }],
    relatedTools: ['case-converter', 'trim-whitespace', 'find-replace']
  },
  'pdf-to-csv': {
    h1Title: 'Convert PDF to CSV - Extract Tables in Your Browser',
    metaDescription: 'Extract selectable text from a PDF and save it as CSV. ',
    howToSteps: ['Upload a text-based PDF file', 'Review the extracted rows and columns', 'Download the CSV and check the result before importing it'],
    whyPoints: ['Local Processing - The PDF stays in your browser', 'CSV Output - Continue cleaning in a spreadsheet', 'Clear Limitation - Scanned images may need OCR first', 'Review First - Extraction quality depends on PDF layout'],
    faqs: [
      { question: 'Can it read scanned PDFs?', answer: 'This tool works best with selectable text. Scanned image-only PDFs may need the Image to Excel OCR tool or another OCR workflow first.' },
      { question: 'Will every table be perfectly aligned?', answer: 'PDF layouts vary. Always review the extracted CSV because columns may need manual cleanup when the source uses complex layouts.' },
      { question: 'Is my PDF uploaded?', answer: 'No. Extraction runs in your browser and the file is not sent to a HappyCSV server.' },
    ],
    relatedArticles: ['how-to-open-csv-files'],
    relatedTools: ['image-to-excel', 'repair-csv', 'validate-csv']
  },
  'image-to-excel': {
    h1Title: 'Convert Image to Excel - OCR Table Extraction',
    metaDescription: 'Extract text and table data from PNG, JPEG, and WebP images into an Excel workbook. ',
    howToSteps: ['Upload a clear PNG, JPEG, or WebP image', 'Wait for local OCR to recognize the visible text', 'Review the workbook and download it for cleanup'],
    whyPoints: ['Browser OCR - Image processing happens on your device', 'Excel Output - Continue editing in a spreadsheet', 'Supported Images - PNG, JPEG, and WebP inputs', 'Review Required - OCR accuracy depends on image quality and layout'],
    faqs: [
      { question: 'What image formats are supported?', answer: 'PNG, JPEG/JPG, and WebP images are supported.' },
      { question: 'Is OCR always accurate?', answer: 'No OCR system is perfect. Clear, high-resolution images with good contrast produce the best results; review the workbook before relying on it.' },
      { question: 'Is my image uploaded?', answer: 'No. OCR runs in your browser and your image is not sent to a HappyCSV server.' },
    ],
    relatedArticles: ['convert-excel-to-csv'],
    relatedTools: ['pdf-to-csv', 'csv-to-excel', 'validate-csv']
  },
  'csv-viewer': {
    h1Title: 'Open and View CSV Files',
    metaDescription: 'Open a CSV file in a private browser-based viewer with searchable columns and a readable table preview. No upload or sign-up required.',
    howToSteps: ['Choose a CSV file from your device', 'Search and inspect the rows and columns locally', 'Download a copy when you are finished'],
    whyPoints: ['Spreadsheet-style preview', 'Private browser processing', 'Works without Excel', 'Clear large-file limits'],
    faqs: [{ question: 'Is my CSV uploaded?', answer: 'No. The file is read and displayed in your browser.' }, { question: 'Can I edit the file?', answer: 'Use the CSV Editor tool when you need to change cells.' }],
    relatedTools: ['csv-editor', 'csv-diagnostic', 'csv-to-excel'],
    relatedArticles: ['how-to-open-csv-files', 'csv-file-size-limits']
  },
  'csv-editor': {
    h1Title: 'Edit CSV Files',
    metaDescription: 'Edit CSV cells in a private browser workspace, undo changes, and download a clean CSV without sending data to a server.',
    howToSteps: ['Upload a CSV file', 'Click a cell to edit and review your changes', 'Download the edited CSV'],
    whyPoints: ['Inline cell editing', 'Undo support', 'No upload required', 'Safe CSV export'],
    faqs: [{ question: 'How many rows can I edit?', answer: 'Editing is limited by your browser memory and the editor safety limit shown after upload.' }, { question: 'Can I undo changes?', answer: 'Yes. The editor keeps a local undo history during the session.' }],
    relatedTools: ['csv-viewer', 'find-replace', 'column-manager'],
    relatedArticles: ['how-to-clean-csv-data', 'how-to-open-csv-files']
  },
  'join-csv': {
    h1Title: 'Join Two CSV Files by Column',
    metaDescription: 'Join two CSV files by ID, email, SKU, or another matching column. Choose left, inner, right, full, or unmatched results locally.',
    howToSteps: ['Upload the two CSV files', 'Choose the matching column in each file', 'Select a join type and download the result'],
    whyPoints: ['VLOOKUP-style joins', 'Left, inner, right, full, and anti joins', 'Column collisions are preserved safely', 'Private worker processing'],
    faqs: [{ question: 'Is joining the same as merging?', answer: 'No. Merging stacks rows vertically; joining matches rows using a key column.' }, { question: 'Can I join by email?', answer: 'Yes. Choose the email column in each file.' }],
    relatedTools: ['merge-csv', 'compare-files', 'csv-diagnostic'],
    relatedArticles: ['merge-csv-different-headers', 'merge-multiple-csv-files', 'how-to-join-csv-files-by-column']
  },
  'csv-diagnostic': {
    h1Title: 'Diagnose and Validate CSV Files',
    metaDescription: 'Find delimiter, encoding, header, row-shape, type, and data-quality problems before importing a CSV file.',
    howToSteps: ['Upload the CSV that is failing or looks suspicious', 'Review the diagnostic report and recommendations', 'Repair the file or download the report'],
    whyPoints: ['Detects inconsistent rows', 'Finds duplicate and empty headers', 'Reports delimiter and line endings', 'Shows type and missing-value signals'],
    faqs: [{ question: 'Does the diagnostic change my file?', answer: 'No. It reports problems without changing the original file.' }, { question: 'Can it fix issues?', answer: 'Use the recommended repair or cleaning tool after reviewing the report.' }],
    relatedTools: ['repair-csv', 'fix-encoding', 'validate-csv'],
    relatedArticles: ['fix-csv-parsing-errors', 'fix-csv-encoding-issues', 'csv-delimiters-explained', 'diagnose-csv-file-errors']
  },
  'csv-to-vcf': {
    h1Title: 'Convert CSV to VCF vCard Contacts',
    metaDescription: 'Convert CSV contact lists into VCF vCards for iPhone, iCloud, Google Contacts, and Outlook without uploading your data.',
    howToSteps: ['Upload a CSV with names, email addresses, phone numbers, or company details', 'Confirm automatic detection or manually map each contact field', 'Preview the contacts, choose vCard 3.0 or 4.0, and download the VCF'],
    whyPoints: ['Field mapping instead of blind guessing', 'Preview before import', 'Supports names, email, phone, company, address, title, and notes', 'vCard 3.0 and 4.0 output', 'Local processing'],
    faqs: [{ question: 'Which columns are detected?', answer: 'HappyCSV detects common name, first name, last name, email, phone or mobile, company, title, address, city, region, postal code, country, and notes headers.' }, { question: 'Can I map columns manually?', answer: 'Yes. Every supported vCard field has a selector, including phone type and address fields.' }, { question: 'Which vCard version should I choose for iPhone?', answer: 'vCard 3.0 is the safest default for broad device compatibility. Choose 4.0 when your destination explicitly supports the modern standard.' }],
    relatedTools: ['vcf-to-csv', 'remove-duplicates', 'anonymize-data'],
    relatedArticles: ['convert-csv-to-vcf']
  },
  'vcf-to-csv': {
    h1Title: 'Convert VCF vCard Contacts to CSV',
    metaDescription: 'Convert VCF and vCard contact exports into a clean CSV for editing, deduplication, and migration.',
    howToSteps: ['Upload a VCF file', 'Review the extracted contact columns', 'Download the CSV contact list'],
    whyPoints: ['Extracts common contact fields', 'CSV-ready output', 'Private local processing', 'Useful for contact cleanup'],
    faqs: [{ question: 'Does it support multiple contacts?', answer: 'Yes. Multiple vCards in a single VCF are converted into multiple CSV rows.' }, { question: 'Are custom fields preserved?', answer: 'Recognized standard fields are normalized; other fields are retained using their property names when possible.' }],
    relatedTools: ['csv-to-vcf', 'csv-editor', 'remove-duplicates'],
    relatedArticles: ['convert-csv-to-vcf']
  },
  'csv-to-ndjson': {
    h1Title: 'Convert CSV to NDJSON JSON Lines',
    metaDescription: 'Convert every CSV row into newline-delimited JSON for APIs, logs, BigQuery, and developer data pipelines.',
    howToSteps: ['Upload a CSV file', 'Review the JSON Lines output', 'Download the NDJSON file'],
    whyPoints: ['One JSON object per row', 'Pipeline-friendly output', 'Private browser processing', 'No developer setup required'],
    faqs: [{ question: 'What is NDJSON?', answer: 'NDJSON, also called JSON Lines, stores one valid JSON object on each line.' }, { question: 'Are nested columns created?', answer: 'CSV values remain row properties; use JSON tools when you need custom nesting.' }],
    relatedTools: ['ndjson-to-csv', 'csv-to-json', 'json-to-csv'],
    relatedArticles: ['csv-to-json', 'convert-csv-to-ndjson']
  },
  'ndjson-to-csv': {
    h1Title: 'Convert NDJSON JSON Lines to CSV',
    metaDescription: 'Flatten newline-delimited JSON records into a spreadsheet-ready CSV file in your browser.',
    howToSteps: ['Upload an NDJSON or JSONL file', 'Review flattened fields', 'Download the CSV'],
    whyPoints: ['Supports JSONL and NDJSON', 'Flattens nested objects', 'Private processing', 'Useful for logs and APIs'],
    faqs: [{ question: 'What happens if one line is invalid?', answer: 'Processing stops and reports the line number so you can fix the source file.' }, { question: 'Are nested fields preserved?', answer: 'Nested object paths are represented as dotted column names.' }],
    relatedTools: ['csv-to-ndjson', 'json-to-csv', 'csv-diagnostic'],
    relatedArticles: ['convert-json-to-csv']
  },
  'csv-to-geojson': {
    h1Title: 'Convert CSV Latitude and Longitude to GeoJSON',
    metaDescription: 'Convert CSV latitude and longitude columns into GeoJSON point features for maps and GIS workflows.',
    howToSteps: ['Upload a CSV with latitude and longitude', 'Choose the coordinate columns', 'Download a GeoJSON FeatureCollection'],
    whyPoints: ['Map-ready GeoJSON', 'Auto-detects common coordinate headers', 'Preserves other columns as properties', 'Local processing'],
    faqs: [{ question: 'Which coordinate system is used?', answer: 'The output uses WGS84 longitude/latitude GeoJSON point coordinates.' }, { question: 'What happens to invalid coordinates?', answer: 'Rows with non-numeric coordinates are skipped and the result reports how many features were created.' }],
    relatedTools: ['geojson-to-csv', 'csv-diagnostic'],
    relatedArticles: ['convert-csv-to-geojson']
  },
  'geojson-to-csv': {
    h1Title: 'Convert GeoJSON to CSV',
    metaDescription: 'Flatten GeoJSON features and coordinates into a clean CSV for spreadsheets, reporting, and GIS data cleanup.',
    howToSteps: ['Upload a GeoJSON file', 'Review feature properties and coordinates', 'Download the CSV'],
    whyPoints: ['Feature properties become columns', 'Point coordinates become latitude and longitude', 'Private browser processing', 'Spreadsheet-ready output'],
    faqs: [{ question: 'Does it support FeatureCollections?', answer: 'Yes. FeatureCollections and individual Features are supported.' }, { question: 'Are polygons flattened?', answer: 'Properties are preserved; point coordinates are exposed directly, while complex geometry remains limited.' }],
    relatedTools: ['csv-to-geojson', 'csv-viewer'],
    relatedArticles: ['convert-csv-to-geojson']
  },
  'csv-to-ics': {
    h1Title: 'Convert CSV to ICS Calendar Events',
    metaDescription: 'Convert CSV event rows into an ICS calendar file for Google Calendar, Outlook, Apple Calendar, and iPhone.',
    howToSteps: ['Upload an event CSV', 'Choose the title and start/date columns', 'Download the ICS calendar file'],
    whyPoints: ['Calendar-import ready', 'Supports start, end, description, and location', 'Private local conversion', 'Works without calendar credentials'],
    faqs: [{ question: 'Which date formats work?', answer: 'ISO-style dates and values that your browser can parse are recommended. Review the result before importing.' }, { question: 'Does this connect to my calendar?', answer: 'No. It creates a local ICS file for you to import manually.' }],
    relatedTools: ['ics-to-csv', 'csv-diagnostic'],
    relatedArticles: ['convert-csv-to-ics-calendar']
  },
  'ics-to-csv': {
    h1Title: 'Convert ICS Calendar Events to CSV',
    metaDescription: 'Convert ICS calendar events into CSV for reporting, cleanup, analysis, or migration.',
    howToSteps: ['Upload an ICS calendar file', 'Review event fields', 'Download the CSV'],
    whyPoints: ['Extracts event dates and titles', 'Useful for calendar analysis', 'Private browser processing', 'No calendar login required'],
    faqs: [{ question: 'Does it upload my calendar?', answer: 'No. The file is processed locally in your browser.' }, { question: 'Are recurring events expanded?', answer: 'The source event definitions are extracted; recurrence expansion is not performed automatically.' }],
    relatedTools: ['csv-to-ics', 'csv-viewer'],
    relatedArticles: ['convert-csv-to-ics-calendar']
  },
  'csv-to-sqlite': {
    h1Title: 'Convert CSV to SQLite SQL',
    metaDescription: 'Generate a SQLite table schema and safe INSERT script from CSV data for local databases and prototypes.',
    howToSteps: ['Upload a CSV file', 'Choose a SQLite table name', 'Download and run the generated SQL script'],
    whyPoints: ['SQLite-compatible identifiers', 'Basic type inference', 'Escaped values', 'Useful for local prototypes'],
    faqs: [{ question: 'Does this create a binary database file?', answer: 'It creates a portable SQL schema and INSERT script that you can run with SQLite.' }, { question: 'Are values escaped?', answer: 'Values and identifiers are escaped for SQLite-compatible SQL output.' }],
    relatedTools: ['csv-to-sql', 'sql-create-table', 'csv-diagnostic'],
    relatedArticles: ['convert-csv-to-sqlite']
  },
  'csv-to-parquet': {
    h1Title: 'Convert CSV to Parquet',
    metaDescription: 'Convert CSV data to Apache Parquet in your browser for DuckDB, Python, analytics, and data pipelines without uploading your file.',
    howToSteps: ['Upload a CSV file', 'Review the inferred columns', 'Download a Parquet file'],
    whyPoints: ['Analytics-ready columnar output', 'Runs locally in a worker', 'Works with DuckDB and Python', 'No account required'],
    faqs: [{ question: 'What is Parquet?', answer: 'Apache Parquet is a columnar file format designed for efficient analytics and data pipelines.' }, { question: 'Is my data uploaded?', answer: 'No. Conversion runs locally in your browser worker.' }],
    relatedTools: ['parquet-to-csv', 'csv-to-sqlite', 'csv-to-ndjson'],
    relatedArticles: ['convert-csv-to-parquet']
  },
  'parquet-to-csv': {
    h1Title: 'Convert Parquet to CSV',
    metaDescription: 'Open a Parquet file locally and export its rows to CSV for inspection, spreadsheets, and data sharing.',
    howToSteps: ['Choose a Parquet file', 'Review the decoded table', 'Download the CSV'],
    whyPoints: ['Reads Apache Parquet', 'Exports spreadsheet-ready CSV', 'Private browser processing', 'Useful for quick inspection'],
    faqs: [{ question: 'Does it upload the Parquet file?', answer: 'No. The file is decoded locally in a browser worker.' }, { question: 'Can I use large Parquet files?', answer: 'The practical limit depends on your device memory; use the diagnostic preview and split large datasets when necessary.' }],
    relatedTools: ['csv-to-parquet', 'csv-viewer', 'csv-diagnostic'],
    relatedArticles: ['convert-csv-to-parquet', 'prepare-csv-for-pandas']
  },
  'csv-schema': {
    h1Title: 'Generate a JSON Schema from CSV',
    metaDescription: 'Infer a practical JSON Schema from CSV headers and values in your browser for APIs, validation, and data contracts.',
    howToSteps: ['Upload a representative CSV file', 'Review the inferred field types and required columns', 'Download the JSON Schema'],
    whyPoints: ['Useful for API contracts', 'Infers common primitive types', 'Runs privately in your browser', 'Strict additional-property defaults'],
    faqs: [{ question: 'Does the schema change my CSV?', answer: 'No. It creates a separate JSON Schema file and leaves your source untouched.' }, { question: 'Can I customize the schema?', answer: 'Use the generated schema as a starting point, then refine descriptions, formats, and constraints for your application.' }],
    relatedTools: ['csv-to-json', 'validate-json', 'csv-diagnostic'],
    relatedArticles: ['diagnose-csv-file-errors']
  },
  'csv-formula-scanner': {
    h1Title: 'Scan CSV Files for Spreadsheet Formulas',
    metaDescription: 'Find formula-like values in CSV files before opening them in Excel or Google Sheets and review a safe findings report locally.',
    howToSteps: ['Upload the CSV you plan to open in a spreadsheet', 'Review formula-like cells and their row numbers', 'Remove or verify findings before sharing the file'],
    whyPoints: ['Catches common formula prefixes', 'Preserves the source file', 'Creates a reviewable CSV report', 'Helpful for safer data exchange'],
    faqs: [{ question: 'Does scanning execute formulas?', answer: 'No. The scanner only checks text patterns and never evaluates spreadsheet formulas.' }, { question: 'Why are negative numbers excluded?', answer: 'Normal numeric values such as -12.5 are not formula injections, so the scanner avoids reporting them as suspicious.' }],
    relatedTools: ['csv-to-excel', 'csv-diagnostic', 'csv-viewer'],
    relatedArticles: ['diagnose-csv-file-errors']
  },
  'change-csv-delimiter': {
    h1Title: 'Change a CSV Delimiter',
    metaDescription: 'Convert comma, tab, semicolon, or pipe-delimited files into the delimiter your spreadsheet or import system expects.',
    howToSteps: ['Choose the input delimiter or use auto-detect', 'Select the delimiter your destination expects', 'Download the converted CSV and verify a few rows'],
    whyPoints: ['Supports comma, tab, semicolon, and pipe', 'Quotes fields correctly', 'Useful for regional spreadsheet settings', 'Private browser processing'],
    faqs: [{ question: 'Which delimiters are supported?', answer: 'Comma, tab, semicolon, and pipe delimiters are supported.' }, { question: 'Will quoted commas remain safe?', answer: 'Yes. The CSV parser understands quoted fields and re-serializes them for the new delimiter.' }],
    relatedTools: ['csv-diagnostic', 'repair-csv', 'csv-viewer'],
    relatedArticles: ['csv-delimiters-explained']
  },
  'csv-stats': {
    h1Title: 'Count CSV Rows and Columns',
    metaDescription: 'Count rows and columns, inspect headers, and check CSV file size privately in your browser.',
    howToSteps: ['Choose a CSV file', 'Review its row count, column count, and headers', 'Download the small JSON report if needed'],
    whyPoints: ['Instant file profile', 'Useful before imports', 'No upload required', 'Simple JSON report'],
    faqs: [{ question: 'Does the count include the header row?', answer: 'The row count reports data rows and treats the first row as headers.' }],
    relatedArticles: ['how-to-clean-csv-data'],
    relatedTools: ['csv-diagnostic', 'csv-viewer', 'data-profiler']
  },
  'csv-unique-values': {
    h1Title: 'Extract Unique Values from a CSV Column',
    metaDescription: 'Create a sorted, deduplicated list from any CSV column for filters, validation lists, and data cleanup.',
    howToSteps: ['Upload a CSV', 'Choose the column to inspect', 'Download the unique-value list'],
    whyPoints: ['Removes duplicates', 'Skips blank values', 'Sorts for easy review', 'Runs locally'],
    faqs: [{ question: 'Are values case-sensitive?', answer: 'Distinct values are retained as written, then sorted case-insensitively for readability.' }],
    relatedArticles: ['remove-duplicates-csv'],
    relatedTools: ['csv-stats', 'csv-editor', 'csv-diagnostic']
  },
  'csv-fix-headers': {
    h1Title: 'Fix and Normalize CSV Headers',
    metaDescription: 'Trim, normalize, and deduplicate CSV headers into safe machine-friendly names before importing your data.',
    howToSteps: ['Upload the CSV', 'Review normalized lowercase headers', 'Download the repaired file'],
    whyPoints: ['Removes awkward punctuation', 'Creates names for blank headers', 'Adds stable suffixes to duplicates', 'Preserves row values'],
    faqs: [{ question: 'Will data rows be changed?', answer: 'Only the header names are changed; cell values and row order are preserved.' }],
    relatedArticles: ['fix-csv-parsing-errors'],
    relatedTools: ['csv-duplicate-columns', 'csv-diagnostic', 'csv-viewer']
  },
  'csv-duplicate-columns': {
    h1Title: 'Find Duplicate CSV Column Headers',
    metaDescription: 'Detect duplicate and empty CSV headers before an import creates ambiguous columns or overwrites data.',
    howToSteps: ['Upload the CSV', 'Review duplicate and empty header findings', 'Fix headers or download the JSON report'],
    whyPoints: ['Finds repeated names', 'Counts empty headers', 'Leaves source untouched', 'Useful before database imports'],
    faqs: [{ question: 'Does this change my CSV?', answer: 'No. It produces a report only. Use Fix CSV Headers when you want a repaired copy.' }],
    relatedArticles: ['remove-duplicates-csv'],
    relatedTools: ['csv-fix-headers', 'csv-diagnostic', 'csv-stats']
  },
};

// Enriched rewrites for previously thin entries. Checked before SEO_CONTENT.
export const SEO_ENRICHED: Record<string, ToolSEO> = {

  'slugify': {
    h1Title: 'CSV Slugify Tool - Turn Any Column into URL Slugs',
    metaDescription: 'Generate clean URL slugs from any CSV column in your browser. Lowercase, strip symbols, collapse spaces, and add a slug column without touching the original data.',
    howToSteps: [
      'Upload the CSV that contains titles, names, or phrases.',
      'Choose the column to convert, or leave the default first column.',
      'Run the tool to add a new <column>_slug column alongside your data.',
      'Preview the slugs and download the finished CSV.',
    ],
    whyPoints: [
      'Non-Destructive - The original column stays untouched',
      'Consistent Rules - Lowercase, trimmed, hyphenated output every time',
      'CMS Ready - Slugs work for WordPress, Shopify, and static sites',
      'Private - Files are processed locally in your browser',
    ],
    faqs: [
      {
        question: 'What happens to accented characters?',
        answer: 'Accents are normalized first (é becomes e), then remaining symbols are stripped so slugs stay ASCII-safe for URLs.'
      },
      {
        question: 'Will two rows ever get the same slug?',
        answer: 'Yes, if the source text matches after normalization. Deduplicate the source column or handle collisions in your CMS before publishing.'
      },
      {
        question: 'Does it change my original column?',
        answer: 'No. The slug is written to a new column ending in _slug, so you can always verify against the original values.'
      },
    ],
    relatedTools: ['find-replace', 'case-converter', 'trim-whitespace'],
    relatedArticles: ['how-to-clean-csv-data', 'what-is-csv-file']
  },
  'head-tail': {
    h1Title: 'CSV Head and Tail - Preview First or Last Rows',
    metaDescription: 'Show the first or last N rows of a CSV in your browser. Sample big files instantly and download exactly the rows you inspected.',
    howToSteps: [
      'Upload a CSV of any size up to 100MB.',
      'Pick head (first rows) or tail (last rows) and set the row count.',
      'Review the sampled output in the result preview.',
      'Download the sample as a new CSV file.',
    ],
    whyPoints: [
      'Instant Sampling - Check structure before committing to a full import',
      'Exact Counts - You choose precisely how many rows to keep',
      'Header Safe - The header row is always preserved',
      'No Uploads - Parsing happens locally on your device',
    ],
    faqs: [
      {
        question: 'Does the header row count toward N?',
        answer: 'No. N counts data rows only; the header is always included in the output so samples stay usable.'
      },
      {
        question: 'Can I use this to split off test data?',
        answer: 'Yes. Head is a common way to carve a small test file from a production export before running riskier transformations.'
      },
      {
        question: 'How is tail different from Excel?',
        answer: 'Excel slows down dramatically past 100k rows, while this tool parses the file in the browser and slices the end directly.'
      },
    ],
    relatedTools: ['sample-rows', 'sort-csv', 'split-large-file'],
    relatedArticles: ['csv-file-size-limits', 'how-to-open-csv-files']
  },
  'sort-csv': {
    h1Title: 'Sort CSV Rows by Any Column - Online CSV Sorter',
    metaDescription: 'Sort CSV files by any column ascending or descending. Numeric-aware ordering keeps 2 before 10, and nothing leaves your browser.',
    howToSteps: [
      'Upload the CSV you want to reorder.',
      'Choose the sort column from the detected headers.',
      'Select ascending or descending order.',
      'Download the sorted CSV with all original columns intact.',
    ],
    whyPoints: [
      'Numeric Aware - 9 sorts before 10 instead of text order',
      'Stable Layout - Only row order changes, never columns',
      'Any Size - Handles files far beyond spreadsheet limits',
      'Private Processing - Your data never touches a server',
    ],
    faqs: [
      {
        question: 'How are numbers versus text handled?',
        answer: 'If both cells parse as numbers they compare numerically; otherwise the sort falls back to locale-aware text comparison, so mixed columns stay sensible.'
      },
      {
        question: 'Where do empty cells go?',
        answer: 'Empty cells are treated as empty strings and sort to the top in ascending order. Filter them out first if you need them excluded.'
      },
      {
        question: 'Can I sort by date?',
        answer: 'ISO dates (2026-01-31) sort correctly as text. Ambiguous formats like 31/01/2026 should be standardized first with the Standardize Dates tool.'
      },
    ],
    relatedTools: ['filter-rows', 'reverse-rows', 'remove-duplicates'],
    relatedArticles: ['how-to-clean-csv-data', 'remove-duplicates-csv']
  },
  'extract-emails': {
    h1Title: 'Extract Email Addresses from Any File',
    metaDescription: 'Pull every unique email address out of CSV exports, text dumps, or mixed files directly in your browser. Download a clean one-column list.',
    howToSteps: [
      'Upload or paste any text-based file containing emails.',
      'The tool scans the entire content with an email pattern.',
      'Duplicates are removed automatically and results are sorted.',
      'Download the deduplicated list as a CSV.',
    ],
    whyPoints: [
      'Deduplicated - One row per unique address',
      'Format Agnostic - Finds emails anywhere in messy content',
      'CRM Ready - Output drops straight into mailing tools',
      'Local Only - Contact data never leaves your device',
    ],
    faqs: [
      {
        question: 'Does it validate that emails are real?',
        answer: 'It extracts addresses matching proper email syntax. Deliverability checks require sending infrastructure — use our cleaning guides next.'
      },
      {
        question: 'Are similar addresses like a@mail.com and A@mail.com merged?',
        answer: 'Extraction is case-sensitive, so capitalized duplicates may both appear. Run Remove Duplicates on the result if you need case-insensitive merging.'
      },
      {
        question: 'Can it process a 100MB log file?',
        answer: 'Yes, within the browser memory limit. For very large logs, split the file first and extract per part.'
      },
    ],
    relatedTools: ['extract-phones', 'extract-urls', 'remove-duplicates'],
    relatedArticles: ['clean-email-lists', 'anonymize-csv-data']
  },
  'extract-urls': {
    h1Title: 'Extract URLs from Text and CSV Files',
    metaDescription: 'Collect every unique http(s) link from any file in your browser. Perfect for backlink audits, migration checklists, and content inventories.',
    howToSteps: [
      'Upload a CSV export, crawl dump, or any text file.',
      'The tool scans for http and https links across all content.',
      'Unique URLs are collected and returned in one column.',
      'Download the list as CSV for spreadsheets or scripts.',
    ],
    whyPoints: [
      'Unique Output - No duplicate links in your list',
      'Migration Ready - Build redirect checklists in seconds',
      'Works on Messy Data - Finds links inside prose and cells',
      'Browser Only - Nothing is uploaded anywhere',
    ],
    faqs: [
      {
        question: 'Does it capture tracking parameters?',
        answer: 'Yes, URLs are extracted exactly as written including UTM parameters. Clean them afterwards with Find and Replace if needed.'
      },
      {
        question: 'Are non-http protocols included?',
        answer: 'Only http and https links match. FTP, mailto, and javascript links are ignored intentionally.'
      },
      {
        question: 'Can I count how often each domain appears?',
        answer: 'Extract once, then use Frequency Analysis on the downloaded column to rank domains by appearances.'
      },
    ],
    relatedTools: ['extract-emails', 'frequency-analysis', 'find-replace'],
    relatedArticles: ['compare-two-csv-files', 'how-to-clean-csv-data']
  },
  'prettify-json': {
    h1Title: 'Pretty Print JSON - Format JSON Files Online',
    metaDescription: 'Turn minified JSON into readable, consistently indented formatting in your browser. Syntax errors surface immediately with clear messages.',
    howToSteps: [
      'Upload a .json file or minified API response.',
      'The tool parses and re-serializes with 2-space indentation.',
      'Invalid JSON stops immediately with the parser error shown.',
      'Download the formatted file or copy it into your editor.',
    ],
    whyPoints: [
      'Readable Diffing - Formatted JSON works with git and code review',
      'Validation Included - Broken JSON is reported, not silently mangled',
      'Key Order Preserved - Object keys keep their original sequence',
      'Private - Sensitive payloads stay on your machine',
    ],
    faqs: [
      {
        question: 'Will formatting change my data?',
        answer: 'No. Whitespace is the only change — values, keys, and ordering are byte-identical apart from indentation.'
      },
      {
        question: 'How large can the file be?',
        answer: 'Up to roughly 100MB within browser memory. Minified API dumps of a few MB format instantly.'
      },
      {
        question: 'Is this different from Minify JSON?',
        answer: 'Yes — prettifying adds whitespace for readability, minifying strips every avoidable byte for transport.'
      },
    ],
    relatedTools: ['minify-json', 'validate-json', 'json-to-csv'],
    relatedArticles: ['convert-json-to-csv', 'csv-to-json']
  },
  'validate-json': {
    h1Title: 'JSON Validator - Check JSON Syntax Online',
    metaDescription: 'Validate JSON files in your browser and get the exact parser error position when syntax breaks. No upload, no account, instant verdict.',
    howToSteps: [
      'Upload your .json file.',
      'The tool runs a full strict JSON parse.',
      'Valid files return a clean pass report.',
      'Broken files show the exact error message so you can fix the line.',
    ],
    whyPoints: [
      'Precise Errors - Parser messages pinpoint what broke',
      'Strict Spec - Catches trailing commas and unquoted keys',
      'Instant Feedback - Results appear as fast as the parse runs',
      'Confidential - Validate sensitive configs locally',
    ],
    faqs: [
      {
        question: 'Does it validate against a schema?',
        answer: 'It checks syntax only. Generate a schema for your CSV-derived data with the CSV Schema tool, then validate elsewhere against it.'
      },
      {
        question: 'Why does valid-looking JSON fail?',
        answer: 'Common culprits are trailing commas, single quotes, comments, or hidden BOM characters copied from word processors.'
      },
      {
        question: 'Is my API key exposed?',
        answer: 'Never. The file is read by your browser only — nothing is transmitted, logged, or cached on any server.'
      },
    ],
    relatedTools: ['prettify-json', 'minify-json', 'json-to-csv'],
    relatedArticles: ['csv-to-json', 'diagnose-csv-file-errors']
  },
  'encrypt-csv': {
    h1Title: 'Encrypt CSV Files with AES-GCM Password Protection',
    metaDescription: 'Password-protect CSV files using AES-GCM encryption entirely in your browser. PBKDF2 key derivation, random salt and IV, zero uploads.',
    howToSteps: [
      'Upload the CSV you want to protect.',
      'Enter a password of at least eight characters.',
      'The file is encrypted with AES-GCM using a fresh random salt and IV.',
      'Store the .enc file and share the password through a separate channel.',
    ],
    whyPoints: [
      'Strong Crypto - AES-GCM 256 with PBKDF2-SHA256 at 100k iterations',
      'Random Per File - New salt and IV for every encryption',
      'Tamper Evident - GCM authentication rejects modified ciphertext',
      'Zero Trust - Encryption happens on your device, not a server',
    ],
    faqs: [
      {
        question: 'What if I lose the password?',
        answer: 'The file cannot be recovered — there is no backdoor or server-side copy. Keep passwords in a manager.'
      },
      {
        question: 'Who can decrypt the file?',
        answer: 'Anyone with our Decrypt tool and the password. Recipients open it in their own browser; the plaintext never exists on any server.'
      },
      {
        question: 'Why at least eight characters?',
        answer: 'PBKDF2 raises the cost of guessing, but short passwords still fall to brute force. Use long passphrases for valuable data.'
      },
    ],
    relatedTools: ['decrypt-csv', 'hash-data', 'anonymize-data'],
    relatedArticles: ['anonymize-csv-data']
  },
  'decrypt-csv': {
    h1Title: 'Decrypt Encrypted CSV Files in Your Browser',
    metaDescription: 'Open HappyCSV .enc files with the correct password. AES-GCM decryption runs locally — wrong passwords fail safely without corrupting anything.',
    howToSteps: [
      'Upload the .enc file you received or created earlier.',
      'Enter the password used during encryption.',
      'Decryption verifies the GCM authentication tag automatically.',
      'Download the restored plaintext CSV.',
    ],
    whyPoints: [
      'Authenticated - Tampered files refuse to decrypt',
      'Fast Failure - Wrong passwords error immediately and safely',
      'No Server Round-Trip - Plaintext exists only in your tab',
      'Same Engine - Fully compatible with files from Encrypt CSV',
    ],
    faqs: [
      {
        question: 'What does an authentication error mean?',
        answer: 'Almost always a wrong password. It can also mean the file was truncated or modified in transit.'
      },
      {
        question: 'Can you recover files if I forgot the password?',
        answer: 'No. By design there is no recovery path, which is exactly what makes the encryption trustworthy.'
      },
      {
        question: 'Does decryption reveal the password strength?',
        answer: 'No. Decryption either succeeds with the exact password or fails; it never leaks information about near-misses.'
      },
    ],
    relatedTools: ['encrypt-csv', 'validate-csv', 'csv-viewer'],
    relatedArticles: ['anonymize-csv-data']
  },
  'quality-score': {
    h1Title: 'Data Quality Score - Grade Your CSV Completeness',
    metaDescription: 'Score any CSV for completeness in seconds. See filled versus empty cells across thousands of rows and download a shareable quality report.',
    howToSteps: [
      'Upload the dataset you want graded.',
      'The tool samples up to 10,000 rows and counts filled cells.',
      'Your completeness percentage is calculated cell by cell.',
      'Download the plain-text report for tickets or reviews.',
    ],
    whyPoints: [
      'One Number - A single score stakeholders understand',
      'Cell Level Precision - Not just empty rows but empty fields',
      'Fast Sampling - Large files scored without full loads',
      'Shareable Output - Plain-text report attaches anywhere',
    ],
    faqs: [
      {
        question: 'What is a good score?',
        answer: 'Above 95% is excellent for imports. Scores under 80% usually mean optional columns or broken exports worth investigating.'
      },
      {
        question: 'Does a high score mean the data is correct?',
        answer: 'No — completeness measures presence, not validity. Pair it with Type Detection and Missing Values for deeper checks.'
      },
      {
        question: 'Which rows are sampled?',
        answer: 'The first 10,000 rows. For representative scoring of very large files, run Sample Rows first and score the random sample.'
      },
    ],
    relatedTools: ['data-profiler', 'missing-values', 'type-detector'],
    relatedArticles: ['how-to-clean-csv-data', 'diagnose-csv-file-errors']
  },
  'mock-data-generator': {
    h1Title: 'Mock Data Generator - Create Sample CSV Data',
    metaDescription: 'Generate realistic fake CSV data — names, emails, phones, UUIDs, dates — for testing imports, demos, and schemas. No input file needed.',
    howToSteps: [
      'Open the generator; no file upload required.',
      'Pick columns and types such as name, email, phone, city, UUID.',
      'Set the number of rows up to 10,000.',
      'Download the generated CSV and feed it to your tests.',
    ],
    whyPoints: [
      'Instant Fixtures - Test data without copying production records',
      'Realistic Shapes - Names, domains, and cities look plausible',
      'Safe by Design - No real personal data involved',
      'Schema Friendly - Great for testing SQL and CRM imports',
    ],
    faqs: [
      {
        question: 'Can I control which columns are generated?',
        answer: 'Yes — choose names plus types per column, or accept the default identity-style set of six columns.'
      },
      {
        question: 'Are generated emails safe to send to?',
        answer: 'They follow valid syntax but mix real domains with example ones. Never email generated addresses.'
      },
      {
        question: 'Is the randomness cryptographically secure?',
        answer: 'No — it uses standard Math.random, which is ideal for fixtures but not for secrets or lottery-style draws.'
      },
    ],
    relatedTools: ['validate-csv', 'data-profiler', 'csv-diagnostic'],
    relatedArticles: ['what-is-csv-file', 'import-csv-database']
  },
  'unix-timestamp': {
    h1Title: 'Unix Timestamp Converter for CSV Columns',
    metaDescription: 'Convert CSV dates to Unix timestamps or timestamps back to ISO dates in your browser. Handles whole columns with invalid-value reporting.',
    howToSteps: [
      'Upload a CSV containing the date or timestamp column.',
      'Choose the column and direction (to Unix or from Unix).',
      'Run the conversion to add a converted column.',
      'Download the enriched CSV with originals intact.',
    ],
    whyPoints: [
      'Both Directions - Dates to epoch seconds and back',
      'Originals Kept - Converted values land in a new column',
      'Invalid Safe - Unparseable values stay blank, not wrong',
      'UTC Consistent - ISO output uses unambiguous UTC',
    ],
    faqs: [
      {
        question: 'Seconds or milliseconds?',
        answer: 'The converter expects epoch seconds, the most common database format. Divide millisecond columns by 1000 first, or use Find and Replace.'
      },
      {
        question: 'What timezone is used?',
        answer: 'Parsing follows ISO 8601 rules; strings without timezone info are treated as local time per JavaScript semantics, so prefer ISO inputs.'
      },
      {
        question: 'Why is my converted column empty?',
        answer: 'The source value was not parseable as a date or integer. Blank beats incorrect — fix the source with Standardize Dates first.'
      },
    ],
    relatedTools: ['standardize-dates', 'number-formatter', 'column-calculator'],
    relatedArticles: ['import-transactions-quickbooks', 'prepare-csv-for-pandas']
  },
};


function createFallbackSEO(tool: ToolConfig): ToolSEO {
  const relatedTools = TOOLS
  .filter((candidate) => candidate.category === tool.category && candidate.slug !== tool.slug)
  .slice(0, 3)
  .map((candidate) => candidate.slug);
  const acceptedFormats = Object.values(tool.accepts).flat().join(', ');

  return {
    h1Title: `${tool.title} - ${tool.category} Tool | HappyCSV`,
    metaDescription: `${tool.description} Process your data privately in your browser with HappyCSV. `,
    howToSteps: [
      `Upload a supported file for ${tool.title.toLowerCase()}.`,
      `Review the available ${tool.category.toLowerCase()} options and configure the tool.`,
      'Process the file locally and review the result before downloading.',
      'Download the finished file in the format provided by the tool.',
    ],
    whyPoints: [
      'Private browser processing: your selected files are not uploaded to HappyCSV servers.',
      'Clear file limits and progress feedback help keep large jobs predictable.',
      'Works in modern browsers without installing desktop software.',
      'Free to use with no account or credit card required.',
    ],
    faqs: [
      {
        question: 'Is my data uploaded?',
        answer: 'No. HappyCSV processes files locally in your browser. Your files are not sent to a HappyCSV server.',
      },
      {
        question: 'Which files can I use?',
        answer: acceptedFormats
          ? `This tool accepts ${acceptedFormats} files. The exact accepted formats are shown in the uploader.`
          : `${tool.title} does not require an input file — configure the options and generate the result directly.`,
      },
      {
        question: 'Is there a file size limit?',
        answer: 'Yes. Individual files are limited to 100MB so processing remains reliable in a browser. Very large files may also depend on your device memory.',
      },
    ],
    relatedTools,
  };
}

// Helper to get SEO content for every registered tool, including newly added tools.
export function getToolSEO(slug: string): ToolSEO | null {
  if (SEO_ENRICHED[slug]) return SEO_ENRICHED[slug];
  if (SEO_CONTENT[slug]) return SEO_CONTENT[slug];
  const tool = getTool(slug);
  return tool ? createFallbackSEO(tool) : null;
}
