import { ToolConfig } from './registry';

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
    h1Title: 'Merge CSV Files Online - Combine Multiple CSV Files Free',
    metaDescription: 'Merge multiple CSV files into one master file instantly. Free, secure, client-side processing. No upload limits, 100% private. Combine CSVs in seconds.',
    howToSteps: [
      'Upload your CSV or Excel files (drag & drop or click to browse)',
      'Files will be combined automatically, keeping all columns',
      'Click Download to save your merged CSV file'
    ],
    whyPoints: [
      '100% Client-Side Processing - Your data never leaves your browser',
      'No File Size Limits - Merge files up to 100MB each',
      'Instant Results - Process thousands of rows in seconds',
      'Keep All Columns - Automatically combines different column structures',
      'Free Forever - No sign-up, no credit card required'
    ],
    faqs: [
      {
        question: 'Is my data safe?',
        answer: 'Yes! All processing happens in your browser. Your files are never uploaded to any server. Your data stays 100% private on your device.'
      },
      {
        question: 'Can I merge Excel files?',
        answer: 'Yes! You can merge both CSV and Excel (.xlsx) files. The tool automatically detects the format and combines them into one CSV file.'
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
    relatedArticles: ['merge-multiple-csv-files', 'combine-csv-multiple-folders', 'merge-csv-different-headers', 'merge-csv-order-by-date']
  },

  'split-large-file': {
    h1Title: 'Split Large CSV Files - Break CSV into Smaller Files Online',
    metaDescription: 'Split large CSV files into smaller chunks instantly. Free CSV splitter tool. No upload limits. Choose rows per file. 100% private and secure.',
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
        answer: 'Yes! Each split file automatically includes the header row, so every file is ready to use independently.'
      },
      {
        question: 'How are files named?',
        answer: 'Files are named split_part_1.csv, split_part_2.csv, etc., making it easy to keep track of the order.'
      }
    ],
    relatedTools: ['merge-csv', 'split-by-column'],
    relatedArticles: ['split-large-csv-files', 'split-csv-by-date']
  },

  'remove-duplicates': {
    h1Title: 'Remove Duplicate Rows from CSV - Free Deduplication Tool',
    metaDescription: 'Remove duplicate rows from CSV files instantly. Free online deduplicator. Keeps unique rows only. No upload limits. 100% private client-side processing.',
    howToSteps: [
      'Upload your CSV file with duplicate rows',
      'Tool automatically scans and removes exact duplicates',
      'Download your cleaned CSV with only unique rows'
    ],
    whyPoints: [
      'Exact Duplicate Detection - Finds rows that match 100%',
      'Preserves First Occurrence - Keeps the first instance of each unique row',
      'Fast Processing - Handles thousands of rows per second',
      'Memory Efficient - Uses streaming for large files',
      'No Data Upload - Everything processed in your browser'
    ],
    faqs: [
      {
        question: 'How does duplicate detection work?',
        answer: 'The tool compares every row completely. If two rows have identical values in all columns, the duplicate is removed, keeping only the first occurrence.'
      },
      {
        question: 'Can it find similar (fuzzy) duplicates?',
        answer: 'Currently, only exact duplicates are detected. For fuzzy matching (similar but not identical), this feature is planned for future updates.'
      },
      {
        question: 'What if I have headers?',
        answer: 'Headers are automatically preserved and not considered for duplication. Only data rows are deduplicated.'
      }
    ],
    relatedTools: ['merge-csv', 'compare-files', 'trim-whitespace']
  },

  'find-replace': {
    h1Title: 'Find and Replace in CSV Files - Bulk Text Replacement Tool',
    metaDescription: 'Find and replace text across entire CSV files. Free bulk editor. Replace values in all columns simultaneously. No upload limits. 100% private.',
    howToSteps: [
      'Upload your CSV file',
      'Enter the text to find and replacement text',
      'Download your updated CSV with replacements made'
    ],
    whyPoints: [
      'Bulk Replacement - Change text across thousands of rows instantly',
      'All Columns - Searches and replaces in every column',
      'Case-Sensitive - Exact matching for precision',
      'Memory Efficient - Streaming processing for large files',
      'Preview Available - See changes before downloading'
    ],
    faqs: [
      {
        question: 'Is find/replace case-sensitive?',
        answer: 'Yes, the search is case-sensitive. "Hello" and "hello" are treated as different values.'
      },
      {
        question: 'Can I use regex patterns?',
        answer: 'Currently, only literal text replacement is supported. Regex support is a planned feature.'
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
    h1Title: 'Convert Excel to CSV - Free XLSX to CSV Converter with Multi-Sheet Support',
    metaDescription: 'Convert Excel (.xlsx) files to CSV format instantly. Support for multi-sheet workbooks. Convert single sheet, all sheets, or merge sheets. 100% free and private.',
    howToSteps: [
      'Upload your Excel (.xlsx) file',
      'Choose which sheet(s) to convert',
      'Select conversion mode (single, all sheets, or merge)',
      'Download your CSV file(s)'
    ],
    whyPoints: [
      'Multi-Sheet Support - Convert single sheets, all sheets, or merge into one',
      'Instant Conversion - Excel to CSV in seconds',
      'Preserves Data - All values converted accurately',
      'Clean Output - Standard CSV format compatible with all tools',
      'No Excel Needed - Works in any browser',
      'Private & Secure - Files never uploaded to servers'
    ],
    faqs: [
      {
        question: 'Can I convert multiple Excel sheets at once?',
        answer: 'Yes! You can convert all sheets to separate CSV files (packaged in a ZIP), convert a single sheet, or merge all sheets into one CSV with a _SHEET column identifier.'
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
    relatedArticles: ['convert-excel-to-csv', 'convert-multi-sheet-excel-to-csv', 'excel-vs-csv']
  },

  'csv-to-excel': {
    h1Title: 'Convert CSV to Excel - Free CSV to XLSX Converter Online',
    metaDescription: 'Convert CSV files to Excel (.xlsx) format instantly. Free CSV to Excel converter. Preserves data. No software needed. 100% private.',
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
      'Instant Conversion - CSV to Excel in seconds'
    ],
    faqs: [
      {
        question: 'Why convert CSV to Excel?',
        answer: 'Excel files (.xlsx) support formatting, formulas, multiple sheets, and are more user-friendly. Converting CSV to Excel allows you to use advanced features and share files that open seamlessly in Excel or Google Sheets.'
      },
      {
        question: 'Can I add formatting after conversion?',
        answer: 'Yes! The conversion creates a basic Excel file with your data. After downloading, open it in Excel or Google Sheets to add colors, formulas, charts, and other formatting.'
      },
      {
        question: 'Will my data types be preserved?',
        answer: 'The tool preserves numbers as numbers and text as text. Dates in standard formats are recognized. You can adjust formatting in Excel after conversion.'
      },
      {
        question: 'Is this really free?',
        answer: 'Yes! Completely free with no limits. All processing happens in your browser, so there are no server costs.'
      }
    ],
    relatedTools: ['excel-to-csv', 'merge-csv', 'json-to-csv'],
    relatedArticles: ['convert-csv-to-excel-formatting', 'excel-vs-csv']
  },

  'transpose-csv': {
    h1Title: 'Transpose CSV Data - Flip Rows and Columns Online Free',
    metaDescription: 'Transpose CSV files instantly. Convert rows to columns and columns to rows. Free CSV transpose tool. 100% private client-side processing.',
    howToSteps: [
      'Upload your CSV file',
      'Rows are automatically flipped to columns (and vice versa)',
      'Download your transposed CSV file'
    ],
    whyPoints: [
      'Instant Transposition - Flip data structure in seconds',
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
    h1Title: 'Remove Empty Rows from CSV - Clean Blank Lines Online Free',
    metaDescription: 'Remove empty rows from CSV files instantly. Delete blank lines and rows with no data. Free CSV cleaner. 100% private processing.',
    howToSteps: [
      'Upload your CSV file with empty rows',
      'Tool automatically detects and removes rows with no data',
      'Download your cleaned CSV file'
    ],
    whyPoints: [
      'Smart Detection - Finds rows that are completely empty or only whitespace',
      'Fast Processing - Clean thousands of rows in seconds',
      'Preserves Data - Only removes truly empty rows',
      'Memory Efficient - Streaming processing for large files',
      'Client-Side Only - Your data never leaves your browser'
    ],
    faqs: [
      {
        question: 'What counts as an empty row?',
        answer: 'A row is considered empty if all its cells are blank, contain only whitespace (spaces, tabs), or are null/undefined. If even one cell has content, the row is kept.'
      },
      {
        question: 'Why remove empty rows?',
        answer: 'Empty rows can cause import errors in databases, break data analysis, inflate file sizes, and make spreadsheets harder to read. Removing them ensures clean, professional data.'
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
    relatedArticles: ['remove-empty-rows-csv', 'how-to-clean-csv-data']
  },

  'split-by-column': {
    h1Title: 'Split CSV by Column Value - Separate Files by Category Online',
    metaDescription: 'Split CSV file into multiple files based on column values. Free CSV splitter. Group rows by category. 100% private client-side processing.',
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
    relatedTools: ['split-large-file', 'merge-csv', 'smart-split']
  },

  'compare-files': {
    h1Title: 'Compare Two CSV Files - Find Differences Online Free',
    metaDescription: 'Compare two CSV files and find differences. Free CSV comparison tool. Identify missing rows, new entries, and changes. 100% private processing.',
    howToSteps: [
      'Upload two CSV files to compare',
      'Files are compared row by row',
      'Download report showing unique rows in each file'
    ],
    whyPoints: [
      'Side-by-Side Comparison - See differences clearly',
      'Find Missing Data - Identify rows in one file but not the other',
      'Data Validation - Verify file synchronization',
      'Fast Processing - Compare thousands of rows instantly',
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
        answer: 'Currently, it shows unique rows only. Value-level comparison (showing what changed in each cell) is planned for future updates.'
      }
    ],
    relatedTools: ['merge-csv', 'remove-duplicates', 'find-replace']
  },

  'csv-to-json': {
    h1Title: 'Convert CSV to JSON - Free CSV to JSON Converter Online',
    metaDescription: 'Convert CSV files to JSON format instantly. Free CSV to JSON converter. Beautiful formatting. API-ready output. 100% private client-side conversion.',
    howToSteps: [
      'Upload your CSV file',
      'File is automatically converted to JSON array',
      'Download pretty-printed JSON file'
    ],
    whyPoints: [
      'API-Ready Format - Perfect for web development',
      'Pretty Printed - Human-readable JSON with indentation',
      'Preserves Structure - Each row becomes a JSON object',
      'No Installation - Works in any browser',
      'Instant Conversion - Process files in seconds'
    ],
    faqs: [
      {
        question: 'What does the JSON output look like?',
        answer: 'Each CSV row becomes a JSON object with column names as keys. The full file is a JSON array of these objects.'
      },
      {
        question: 'Can I customize the JSON structure?',
        answer: 'Currently, it creates a standard array of objects. Custom nested structures are planned for future updates.'
      },
      {
        question: 'Is the JSON validated?',
        answer: 'Yes, the output is valid JSON that can be directly used in APIs, JavaScript applications, or any JSON-compatible tool.'
      }
    ],
    relatedTools: ['json-to-csv', 'excel-to-csv'],
    relatedArticles: ['csv-to-json', 'convert-csv-to-xml', 'convert-csv-to-yaml']
  },

  'json-to-csv': {
    h1Title: 'Convert JSON to CSV - Free JSON to CSV Converter Online',
    metaDescription: 'Convert JSON files to CSV format instantly. Free JSON to CSV converter. Flatten nested objects. Excel-compatible output. 100% private conversion.',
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
        answer: 'Yes! Nested objects are flattened with dot notation (e.g., user.name, user.email). Arrays are converted to comma-separated values.'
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
    h1Title: 'Convert CSV to SQL INSERT Statements - Free SQL Generator',
    metaDescription: 'Generate SQL INSERT statements from CSV files. Free CSV to SQL converter. MySQL, PostgreSQL, SQLite compatible. Batch insert queries. 100% private.',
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
        answer: 'Yes! You can specify your table name in the configuration step. Default is "my_table".'
      }
    ],
    relatedTools: ['json-to-csv', 'csv-to-json'],
    relatedArticles: ['generate-sql-insert-from-csv', 'import-csv-database']
  },

  'case-converter': {
    h1Title: 'Convert CSV Text Case - Change to Uppercase, Lowercase, Title Case',
    metaDescription: 'Convert text case in CSV files. Change to uppercase, lowercase, or title case. Free CSV case converter. 100% private client-side processing.',
    howToSteps: [
      'Upload your CSV file',
      'Choose case type: UPPERCASE, lowercase, or Title Case',
      'Download transformed CSV file'
    ],
    whyPoints: [
      'Three Case Options - Upper, lower, or title case',
      'All Columns - Converts text in every column',
      'Preserve Numbers - Only affects text, not numbers',
      'Fast Processing - Transform thousands of rows instantly',
      'Memory Efficient - Streaming for large files'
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
    relatedTools: ['trim-whitespace', 'find-replace', 'column-manager']
  },

  'trim-whitespace': {
    h1Title: 'Remove Whitespace from CSV - Trim Extra Spaces Online',
    metaDescription: 'Remove leading and trailing whitespace from CSV files. Free CSV trimmer. Clean extra spaces. Fix formatting issues. 100% private processing.',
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
      'Fast & Efficient - Streaming for large files'
    ],
    faqs: [
      {
        question: 'What spaces are removed?',
        answer: 'Only leading (before) and trailing (after) spaces are removed. Spaces within text are preserved. For example, "  hello world  " becomes "hello world".'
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
    metaDescription: 'Standardize date formats in CSV files. Convert all dates to YYYY-MM-DD format. Free CSV date formatter. Fix inconsistent dates. 100% private.',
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
    relatedTools: ['trim-whitespace', 'find-replace', 'repair-csv']
  },

  'column-manager': {
    h1Title: 'Manage CSV Columns - Select, Reorder, Remove Columns Online',
    metaDescription: 'Select, reorder, or remove columns from CSV files. Free CSV column manager. Choose which columns to keep. 100% private client-side processing.',
    howToSteps: [
      'Upload your CSV file',
      'Check/uncheck columns you want to keep',
      'Download CSV with only selected columns'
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
        answer: 'Column reordering is planned for a future update. Currently, you can select which columns to keep, and they maintain their original order.'
      },
      {
        question: 'Can I rename columns?',
        answer: 'Column renaming is planned for future updates. Currently, use Find & Replace on the header row if needed.'
      }
    ],
    relatedTools: ['find-replace', 'case-converter'],
    relatedArticles: ['how-to-clean-csv-data', 'remove-empty-rows-csv']
  },

  'repair-csv': {
    h1Title: 'Repair Broken CSV Files - Fix Malformed CSV Online',
    metaDescription: 'Repair broken or malformed CSV files. Free CSV repair tool. Fix parsing errors. Handle inconsistent delimiters. 100% private processing.',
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
    h1Title: 'Fix CSV Encoding - Convert to UTF-8 Online',
    metaDescription: 'Fix CSV file encoding issues. Convert to UTF-8. Fix garbled characters. Free encoding fixer. Preview before download. 100% private.',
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
    relatedTools: ['repair-csv', 'trim-whitespace', 'excel-to-csv']
  },

  'minify-json': {
    h1Title: 'Minify JSON - Compress JSON Files Online',
    metaDescription: 'Minify JSON files - remove whitespace and reduce file size. Free JSON minifier. Compress for APIs. 100% private client-side processing.',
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
        answer: 'Yes! Minification only removes whitespace. The JSON structure and data remain completely intact and valid.'
      },
      {
        question: 'Can I reverse it (beautify)?',
        answer: 'Yes, use any JSON beautifier or formatter to add formatting back. The data is unchanged, only the whitespace is removed.'
      }
    ],
    relatedTools: ['csv-to-json', 'json-to-csv', 'repair-csv']
  },

  'anonymize-data': {
    h1Title: 'Anonymize CSV Data - Remove Personal Information Online',
    metaDescription: 'Anonymize sensitive data in CSV files. Replace names, emails, phone numbers with random values. Free data anonymizer. GDPR compliant. 100% private.',
    howToSteps: [
      'Upload your CSV file with sensitive data',
      'Select columns to anonymize',
      'Download anonymized CSV with fake data'
    ],
    whyPoints: [
      'GDPR Compliance - Anonymize personal data',
      'Testing & Development - Use realistic fake data',
      'Privacy Protection - Remove identifying information',
      'Choose Columns - Select what to anonymize',
      'Client-Side Only - Your real data never leaves your browser'
    ],
    faqs: [
      {
        question: 'What data can be anonymized?',
        answer: 'Names are replaced with random names, emails with fake emails, phone numbers with random numbers. The structure remains the same with realistic-looking data.'
      },
      {
        question: 'Is anonymization reversible?',
        answer: 'No! Once anonymized, the original data cannot be recovered. Always keep a backup of your original file.'
      },
      {
        question: 'Why anonymize data?',
        answer: 'For sharing datasets publicly, testing applications, demonstrations, or GDPR compliance when handling EU personal data.'
      }
    ],
    relatedTools: ['hash-data', 'column-manager', 'remove-duplicates']
  },

  'hash-data': {
    h1Title: 'Hash CSV Data - Generate MD5, SHA-256 Hashes Online',
    metaDescription: 'Generate cryptographic hashes for CSV data. Create MD5, SHA-256, SHA-512 hashes. Free CSV hasher. Verify data integrity. 100% private.',
    howToSteps: [
      'Upload your CSV file',
      'Select columns to hash and hash algorithm',
      'Download CSV with hashed values'
    ],
    whyPoints: [
      'Multiple Algorithms - MD5, SHA-1, SHA-256, SHA-512',
      'Data Integrity - Verify files haven\'t changed',
      'One-Way Encryption - Cannot be reversed',
      'GDPR Tool - Hash personal identifiers',
      'Browser-Based - No server upload'
    ],
    faqs: [
      {
        question: 'What is hashing used for?',
        answer: 'Hashing creates unique fingerprints for data. It\'s used for password storage, data integrity verification, and anonymizing identifiers while maintaining uniqueness.'
      },
      {
        question: 'Can hashes be reversed?',
        answer: 'No! Cryptographic hashes are one-way functions. You cannot get the original value back from a hash.'
      },
      {
        question: 'Which algorithm should I use?',
        answer: 'SHA-256 is recommended for most uses. MD5 is faster but less secure. SHA-512 is most secure but slower.'
      }
    ],
    relatedTools: ['anonymize-data', 'column-manager', 'find-replace']
  },

  'smart-split': {
    h1Title: 'Smart Split Names - Separate Full Names into First and Last',
    metaDescription: 'Split full names into first name and last name columns. Free name splitter. Handle middle names, prefixes, suffixes. 100% private processing.',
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
        answer: 'Yes! The original full name column is kept, and new first_name and last_name columns are added.'
      }
    ],
    relatedTools: ['split-by-column', 'column-manager', 'find-replace'],
    relatedArticles: ['how-to-clean-csv-data']
  },

  'csv-to-markdown': {
    h1Title: 'Convert CSV to Markdown Table - Free Online Converter',
    metaDescription: 'Convert CSV files to beautiful Markdown tables instantly. Perfect for GitHub README, docs, and blogs. Free, no upload needed. 100% private.',
    howToSteps: [
      'Upload your CSV file',
      'File is automatically converted to Markdown table format',
      'Copy or download your .md file'
    ],
    whyPoints: [
      'GitHub Ready - Perfect for README files',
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
        answer: 'Yes! The generated Markdown can be copied and pasted directly into any Markdown editor, GitHub issue, or README file.'
      }
    ],
    relatedTools: ['csv-to-html', 'csv-to-json', 'merge-csv']
  },

  'csv-to-html': {
    h1Title: 'Convert CSV to HTML Table - Free Online Table Generator',
    metaDescription: 'Convert CSV files to HTML tables ready to embed in websites. Free HTML table generator from CSV. No coding required. 100% private.',
    howToSteps: [
      'Upload your CSV file',
      'Get clean, semantic HTML table code',
      'Copy the HTML and paste into your website'
    ],
    whyPoints: [
      'Clean HTML - Semantic thead, tbody structure',
      'Website Ready - Copy and paste directly',
      'No JavaScript Needed - Pure HTML output',
      'Properly Escaped - Safe for any content',
      'Free Forever - No sign-up required'
    ],
    faqs: [
      {
        question: 'Is the HTML styled?',
        answer: 'The output is clean, unstyled HTML. You can add your own CSS to match your website\'s design.'
      },
      {
        question: 'Does it work with large files?',
        answer: 'Yes! The tool can handle thousands of rows. For very large tables, consider pagination on your website.'
      }
    ],
    relatedTools: ['csv-to-markdown', 'csv-to-json', 'excel-to-csv']
  },

  'csv-to-yaml': {
    h1Title: 'Convert CSV to YAML - Free CSV to YAML Converter',
    metaDescription: 'Convert CSV files to YAML format for configuration files. Free online converter. Perfect for DevOps and config management. 100% private.',
    howToSteps: [
      'Upload your CSV file',
      'Each row becomes a YAML object',
      'Download your .yaml configuration file'
    ],
    whyPoints: [
      'Config Ready - Perfect for app configuration',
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
        answer: 'Yes! Values with special characters, numbers that look like booleans, or reserved words are properly quoted to ensure valid YAML output.'
      }
    ],
    relatedTools: ['csv-to-json', 'json-to-csv', 'csv-to-sql']
  },

  'tsv-to-csv': {
    h1Title: 'Convert TSV to CSV - Tab to Comma Separator Converter',
    metaDescription: 'Convert TSV (tab-separated) files to CSV (comma-separated) format. Free online converter. Handles special characters. 100% private.',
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
        answer: 'Yes! The converter properly quotes fields that contain commas, ensuring your data remains intact in CSV format.'
      }
    ],
    relatedTools: ['excel-to-csv', 'json-to-csv', 'repair-csv']
  },

  'fuzzy-duplicates': {
    h1Title: 'Find Fuzzy Duplicates - Similar Row Detection Tool',
    metaDescription: 'Find near-duplicate rows using similarity matching. Catches typos and variations. Set your own threshold. Free and 100% private.',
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
    relatedTools: ['remove-duplicates', 'compare-files', 'find-replace']
  }
};

// Helper to get SEO content for a tool
export function getToolSEO(slug: string): ToolSEO | null {
  return SEO_CONTENT[slug] || null;
}
