import { 
  Merge, FileJson, Eraser, Split, FileSpreadsheet, 
  FileDiff, Database, FileCode, Type, Scissors, 
  Settings, Shield, Lock, Search, RefreshCw, FileImage, FileText, LucideIcon,
  Calculator, BarChart3, Filter, ArrowUpDown, Shuffle, Hash, 
  Mail, Phone, Link, Braces, CheckCircle, AlertTriangle, Clock,
  DollarSign, Ruler, Binary, Table, FileX, PlusCircle, ArrowDownUp,
  Percent, Eye, EyeOff, Zap, Sparkles, Code, FileOutput, Globe, Edit3, Contact, Calendar
} from 'lucide-react';

export const ICON_MAP: Record<string, LucideIcon> = {
  'Merge': Merge,
  'FileJson': FileJson,
  'Eraser': Eraser,
  'Split': Split,
  'FileSpreadsheet': FileSpreadsheet,
  'FileDiff': FileDiff,
  'Database': Database,
  'FileCode': FileCode,
  'Type': Type,
  'Scissors': Scissors,
  'Settings': Settings,
  'Shield': Shield,
  'Lock': Lock,
  'Search': Search,
  'RefreshCw': RefreshCw,
  'FileImage': FileImage,
  'FileText': FileText,
  'Calculator': Calculator,
  'BarChart3': BarChart3,
  'Filter': Filter,
  'ArrowUpDown': ArrowUpDown,
  'Shuffle': Shuffle,
  'Hash': Hash,
  'Mail': Mail,
  'Phone': Phone,
  'Link': Link,
  'Braces': Braces,
  'CheckCircle': CheckCircle,
  'AlertTriangle': AlertTriangle,
  'Clock': Clock,
  'DollarSign': DollarSign,
  'Ruler': Ruler,
  'Binary': Binary,
  'Table': Table,
  'FileX': FileX,
  'PlusCircle': PlusCircle,
  'ArrowDownUp': ArrowDownUp,
  'Percent': Percent,
  'Eye': Eye,
  'EyeOff': EyeOff,
  'Zap': Zap,
  'Sparkles': Sparkles,
  'Code': Code,
  'FileOutput': FileOutput,
  'Globe': Globe,
  'Edit3': Edit3,
  'Contact': Contact,
  'Calendar': Calendar
};

export type ToolAction = 
  // Existing actions
  | "MERGE" | "SPLIT_ROWS" | "SPLIT_COLUMN" | "DEDUPE" | "COMPARE" 
  | "EXCEL_TO_CSV" | "CSV_TO_EXCEL" | "JSON_TO_CSV" | "CSV_TO_JSON" | "CSV_TO_SQL" 
  | "FIND_REPLACE" | "CASE_CONVERT" | "TRIM_WHITESPACE" | "STANDARDIZE_DATES" | "COLUMN_MANAGER"
  | "REPAIR_CSV" | "FIX_ENCODING" | "MINIFY_JSON"
  | "ANONYMIZE" | "HASH_DATA"
  | "SMART_SPLIT" | "PDF_TO_CSV" | "IMAGE_TO_EXCEL"
  | "TRANSPOSE" | "REMOVE_EMPTY_ROWS"
  | "CSV_TO_MARKDOWN" | "CSV_TO_HTML" | "CSV_TO_YAML" | "TSV_TO_CSV" | "FUZZY_DEDUPE"
  // New conversion actions
  | "CSV_TO_XML" | "XML_TO_CSV" | "CSV_TO_PDF" | "CSV_TO_TSV"
  | "MARKDOWN_TO_CSV" | "HTML_TO_CSV" | "YAML_TO_CSV"
  | "CSV_TO_LATEX" | "CSV_TO_PHP" | "CSV_TO_RUBY"
  // New SQL/Database actions
  | "SQL_CREATE_TABLE" | "SQL_UPDATE" | "SQL_DELETE" | "SQL_TO_CSV"
  // New Data Analysis actions
  | "COLUMN_STATS" | "DATA_PROFILE" | "FREQUENCY" | "CORRELATION"
  | "OUTLIERS" | "QUALITY_SCORE" | "TYPE_DETECT" | "MISSING_VALUES"
  // New Advanced Operations actions
  | "REMOVE_EMPTY_COLS" | "ADD_ROW_NUMBERS" | "REVERSE_ROWS" | "SORT"
  | "FILTER" | "SAMPLE" | "HEAD_TAIL" | "PIVOT" | "UNPIVOT" | "CALCULATE"
  // New Developer Tools actions
  | "MOCK_DATA" | "PRETTIFY_JSON" | "REGEX_REPLACE" | "EXTRACT_EMAILS"
  | "EXTRACT_PHONES" | "EXTRACT_URLS" | "VALIDATE_JSON" | "VALIDATE_CSV"
  // New Security actions
  | "ENCRYPT" | "DECRYPT" | "REDACT" | "GDPR_REMOVE"
  // New Productivity actions
  | "UNIX_TIMESTAMP" | "NUMBER_FORMAT" | "CURRENCY_CONVERT" | "UNIT_CONVERT" | "SLUGIFY"
  // Workspace, diagnostics, joins, and adjacent format workflows
  | "CSV_VIEW" | "CSV_EDIT" | "JOIN" | "CSV_DIAGNOSTIC"
  | "CSV_TO_VCF" | "VCF_TO_CSV" | "CSV_TO_NDJSON" | "NDJSON_TO_CSV"
  | "CSV_TO_GEOJSON" | "GEOJSON_TO_CSV" | "CSV_TO_ICS" | "ICS_TO_CSV"
  | "CSV_TO_SQLITE" | "CSV_TO_PARQUET" | "PARQUET_TO_CSV"
  | "CSV_TO_SCHEMA" | "FORMULA_SCAN" | "CSV_REDELIMITER"
  | "CSV_STATS" | "CSV_UNIQUE_VALUES" | "CSV_FIX_HEADERS" | "CSV_DUPLICATE_COLUMNS";

export type ToolCategory = "Organize" | "Convert" | "Edit & Clean" | "Optimize & Repair" | "Security" | "Data Analysis" | "Developer" | "Productivity";


export interface ToolConfig {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  icon: string; // Changed from `any` to `string` (icon name)
  accepts: Record<string, string[]>;
  action: ToolAction;
  maxFiles: number;
  supportsBatch?: boolean; // NEW: Enable batch processing (up to 50 files)
  color: string;
  category: ToolCategory;
}

export const TOOLS: ToolConfig[] = [
  // 1. Organize Data
  {
    slug: "merge-csv",
    title: "Merge Files",
    seoTitle: "Merge CSV & Excel Files | HappyCSV",
    description: "Upload multiple files and stack them into one large master file.",
    icon: 'Merge',
    accepts: { 'text/csv': ['.csv'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'] },
    action: "MERGE",
    maxFiles: 50,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "split-large-file",
    title: "Split Large File",
    seoTitle: "Split Large CSV Files | HappyCSV",
    description: "Break a large file into smaller files of N rows each.",
    icon: 'Split',
    accepts: { 'text/csv': ['.csv'] },
    action: "SPLIT_ROWS",
    maxFiles: 1,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "split-by-column",
    title: "Split by Column",
    seoTitle: "Split CSV by Column Value | HappyCSV",
    description: "Automatically split one file into many based on a specific column.",
    icon: 'Scissors',
    accepts: { 'text/csv': ['.csv'] },
    action: "SPLIT_COLUMN",
    maxFiles: 1,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "remove-duplicates",
    title: "Remove Duplicates",
    seoTitle: "Remove Duplicate Rows | HappyCSV",
    description: "Upload a list and in your browser delete duplicate rows.",
    icon: 'Eraser',
    accepts: { 'text/csv': ['.csv'] },
    action: "DEDUPE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "compare-files",
    title: "Compare Files",
    seoTitle: "Compare Two CSV Files | HappyCSV",
    description: "Find rows that are different (or matching) between two files.",
    icon: 'FileDiff',
    accepts: { 'text/csv': ['.csv'] },
    action: "COMPARE",
    maxFiles: 2,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "fuzzy-duplicates",
    title: "Fuzzy Duplicate Finder",
    seoTitle: "Find Similar Duplicates | HappyCSV",
    description: "Find near-duplicate rows using similarity matching. Suitable for names with typos.",
    icon: 'Search',
    accepts: { 'text/csv': ['.csv'] },
    action: "FUZZY_DEDUPE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-blue-500",
    category: "Organize"
  },

  // 2. Convert Data
  {
    slug: "excel-to-csv",
    title: "Excel to CSV",
    seoTitle: "Convert Excel to CSV | HappyCSV",
    description: "Convert messy .xlsx files into clean, machine-readable CSVs.",
    icon: 'FileSpreadsheet',
    accepts: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'] },
    action: "EXCEL_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-excel",
    title: "CSV to Excel",
    seoTitle: "Convert CSV to Excel | HappyCSV",
    description: "Convert CSV files to Excel (.xlsx) format with proper formatting.",
    icon: 'FileSpreadsheet',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_EXCEL",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "json-to-csv",
    title: "JSON to CSV",
    seoTitle: "Convert JSON to CSV | HappyCSV",
    description: "Turn complex JSON data arrays into readable CSV spreadsheets.",
    icon: 'FileJson',
    accepts: { 'application/json': ['.json'] },
    action: "JSON_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-json",
    title: "CSV to JSON",
    seoTitle: "Convert CSV to JSON | HappyCSV",
    description: "Convert CSV spreadsheets into JSON format for developers.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_JSON",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-sql",
    title: "CSV to SQL",
    seoTitle: "Convert CSV to SQL | HappyCSV",
    description: "Turn a spreadsheet into 'INSERT INTO' database code.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_SQL",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "pdf-to-csv",
    title: "PDF to CSV",
    seoTitle: "Extract PDF to CSV | HappyCSV",
    description: "Extract text from PDF files and convert to CSV format.",
    icon: 'FileText',
    accepts: { 'application/pdf': ['.pdf'] },
    action: "PDF_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "image-to-excel",
    title: "Image to Excel",
    seoTitle: "OCR Image to Excel | HappyCSV",
    description: "Extract text from images using OCR and convert to Excel format.",
    icon: 'FileImage',
    accepts: { 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/webp': ['.webp'] },
    action: "IMAGE_TO_EXCEL",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-markdown",
    title: "CSV to Markdown",
    seoTitle: "Convert CSV to Markdown Table | HappyCSV",
    description: "Convert CSV files to beautiful Markdown tables for docs and GitHub.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_MARKDOWN",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-html",
    title: "CSV to HTML Table",
    seoTitle: "Convert CSV to HTML Table | HappyCSV",
    description: "Convert CSV files to HTML tables ready to embed in websites.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_HTML",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-yaml",
    title: "CSV to YAML",
    seoTitle: "Convert CSV to YAML | HappyCSV",
    description: "Convert CSV data to YAML format for configuration files.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_YAML",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "tsv-to-csv",
    title: "TSV to CSV",
    seoTitle: "Convert TSV to CSV | HappyCSV",
    description: "Convert tab-separated values to comma-separated CSV format.",
    icon: 'FileSpreadsheet',
    accepts: { 'text/tab-separated-values': ['.tsv'], 'text/plain': ['.txt'] },
    action: "TSV_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },

  // 3. Edit & Clean
  {
    slug: "find-replace",
    title: "Find & Replace",
    seoTitle: "Find and Replace in CSV | HappyCSV",
    description: "Bulk replace text across the entire file.",
    icon: 'Search',
    accepts: { 'text/csv': ['.csv'] },
    action: "FIND_REPLACE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "case-converter",
    title: "Case Converter",
    seoTitle: "CSV Case Converter | HappyCSV",
    description: "Fix capitalization (e.g., convert to Title Case).",
    icon: 'Type',
    accepts: { 'text/csv': ['.csv'] },
    action: "CASE_CONVERT",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "trim-whitespace",
    title: "Trim Whitespace",
    seoTitle: "Trim Whitespace in CSV | HappyCSV",
    description: "Remove invisible accidental spaces from cells.",
    icon: 'Scissors',
    accepts: { 'text/csv': ['.csv'] },
    action: "TRIM_WHITESPACE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "transpose-csv",
    title: "Transpose CSV",
    seoTitle: "Transpose CSV Data | HappyCSV",
    description: "Flip rows into columns and columns into rows.",
    icon: 'RefreshCw',
    accepts: { 'text/csv': ['.csv'] },
    action: "TRANSPOSE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "remove-empty-rows",
    title: "Remove Empty Rows",
    seoTitle: "Remove Empty Rows from CSV | HappyCSV",
    description: "Delete rows with no data or all blank cells.",
    icon: 'Eraser',
    accepts: { 'text/csv': ['.csv'] },
    action: "REMOVE_EMPTY_ROWS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "standardize-dates",
    title: "Standardize Dates",
    seoTitle: "Standardize Dates in CSV | HappyCSV",
    description: "Convert mixed dates into one standard format (YYYY-MM-DD).",
    icon: 'RefreshCw',
    accepts: { 'text/csv': ['.csv'] },
    action: "STANDARDIZE_DATES",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "column-manager",
    title: "Column Manager",
    seoTitle: "Manage CSV Columns | HappyCSV",
    description: "Select which columns to keep in your CSV file.",
    icon: 'Settings',
    accepts: { 'text/csv': ['.csv'] },
    action: "COLUMN_MANAGER",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },

  // 4. Optimize & Repair
  {
    slug: "repair-csv",
    title: "Repair Broken CSV",
    seoTitle: "Repair Broken CSV Files | HappyCSV",
    description: "Fix files with bad delimiters or unclosed quotes.",
    icon: 'RefreshCw',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt'] },
    action: "REPAIR_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-green-500",
    category: "Optimize & Repair"
  },
  {
    slug: "fix-encoding",
    title: "Fix Encoding",
    seoTitle: "Fix CSV Encoding | HappyCSV",
    description: "Fix weird symbols (e.g., Ã© -> é).",
    icon: 'Type',
    accepts: { 'text/csv': ['.csv'] },
    action: "FIX_ENCODING",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-green-500",
    category: "Optimize & Repair"
  },
  {
    slug: "minify-json",
    title: "Minify JSON",
    seoTitle: "Minify JSON | HappyCSV",
    description: "Compress a JSON file by removing all whitespace.",
    icon: 'FileJson',
    accepts: { 'application/json': ['.json'] },
    action: "MINIFY_JSON",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-green-500",
    category: "Optimize & Repair"
  },

  // 5. Security & Privacy
  {
    slug: "anonymize-data",
    title: "Anonymize Data",
    seoTitle: "Anonymize CSV Data | HappyCSV",
    description: "Mask specific columns (e.g., email -> j***@gmail.com).",
    icon: 'Shield',
    accepts: { 'text/csv': ['.csv'] },
    action: "ANONYMIZE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-slate-600",
    category: "Security"
  },
  {
    slug: "hash-data",
    title: "Hash Data",
    seoTitle: "Hash CSV Data | HappyCSV",
    description: "SHA-256 hash specific columns permanently.",
    icon: 'Lock',
    accepts: { 'text/csv': ['.csv'] },
    action: "HASH_DATA",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-slate-600",
    category: "Security"
  },
  
  // Killer Feature
  {
    slug: "smart-split",
    title: "Smart Column Splitter",
    seoTitle: "Smart Split Name Column | HappyCSV",
    description: "Split full names into Title, First, Middle, Last, Suffix.",
    icon: 'Scissors',
    accepts: { 'text/csv': ['.csv'] },
    action: "SMART_SPLIT",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-pink-600",
    category: "Edit & Clean"
  },

  // =====================================================
  // NEW CONVERSION TOOLS (12)
  // =====================================================
  {
    slug: "csv-to-xml",
    title: "CSV to XML",
    seoTitle: "Convert CSV to XML | HappyCSV",
    description: "Convert CSV data to structured XML format.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_XML",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "xml-to-csv",
    title: "XML to CSV",
    seoTitle: "Convert XML to CSV | HappyCSV",
    description: "Parse XML files and convert to CSV format.",
    icon: 'FileSpreadsheet',
    accepts: { 'text/xml': ['.xml'], 'application/xml': ['.xml'] },
    action: "XML_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-pdf",
    title: "CSV to PDF",
    seoTitle: "Convert CSV to PDF Table | HappyCSV",
    description: "Export CSV as a beautifully formatted PDF table.",
    icon: 'FileText',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_PDF",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-tsv",
    title: "CSV to TSV",
    seoTitle: "Convert CSV to TSV | HappyCSV",
    description: "Convert comma-separated to tab-separated values.",
    icon: 'FileSpreadsheet',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_TSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "markdown-to-csv",
    title: "Markdown to CSV",
    seoTitle: "Convert Markdown Table to CSV | HappyCSV",
    description: "Parse Markdown tables and convert to CSV format.",
    icon: 'FileCode',
    accepts: { 'text/markdown': ['.md'], 'text/plain': ['.txt'] },
    action: "MARKDOWN_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "html-to-csv",
    title: "HTML Table to CSV",
    seoTitle: "Extract HTML Table to CSV | HappyCSV",
    description: "Extract tables from HTML files and convert to CSV.",
    icon: 'Table',
    accepts: { 'text/html': ['.html', '.htm'] },
    action: "HTML_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "yaml-to-csv",
    title: "YAML to CSV",
    seoTitle: "Convert YAML to CSV | HappyCSV",
    description: "Convert YAML arrays to CSV spreadsheet format.",
    icon: 'FileCode',
    accepts: { 'text/yaml': ['.yaml', '.yml'] },
    action: "YAML_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-latex",
    title: "CSV to LaTeX Table",
    seoTitle: "Convert CSV to LaTeX | HappyCSV",
    description: "Generate LaTeX table code from CSV data.",
    icon: 'FileCode',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_LATEX",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-php",
    title: "CSV to PHP Array",
    seoTitle: "Convert CSV to PHP | HappyCSV",
    description: "Generate PHP array code from CSV data.",
    icon: 'Code',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_PHP",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },
  {
    slug: "csv-to-ruby",
    title: "CSV to Ruby Hash",
    seoTitle: "Convert CSV to Ruby | HappyCSV",
    description: "Generate Ruby hash array code from CSV data.",
    icon: 'Code',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_RUBY",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-orange-500",
    category: "Convert"
  },

  // =====================================================
  // NEW SQL & DATABASE TOOLS (4)
  // =====================================================
  {
    slug: "sql-create-table",
    title: "SQL CREATE TABLE",
    seoTitle: "Generate SQL CREATE TABLE | HappyCSV",
    description: "Generate SQL CREATE TABLE schema from CSV structure.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "SQL_CREATE_TABLE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-cyan-600",
    category: "Convert"
  },
  {
    slug: "sql-update",
    title: "SQL UPDATE Generator",
    seoTitle: "Generate SQL UPDATE Statements | HappyCSV",
    description: "Generate SQL UPDATE statements from CSV data.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "SQL_UPDATE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-cyan-600",
    category: "Convert"
  },
  {
    slug: "sql-delete",
    title: "SQL DELETE Generator",
    seoTitle: "Generate SQL DELETE Statements | HappyCSV",
    description: "Generate SQL DELETE statements from CSV data.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "SQL_DELETE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-cyan-600",
    category: "Convert"
  },
  {
    slug: "sql-to-csv",
    title: "SQL INSERT to CSV",
    seoTitle: "Parse SQL INSERT to CSV | HappyCSV",
    description: "Parse SQL INSERT statements and convert to CSV.",
    icon: 'FileSpreadsheet',
    accepts: { 'text/sql': ['.sql'], 'text/plain': ['.txt'] },
    action: "SQL_TO_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-cyan-600",
    category: "Convert"
  },

  // =====================================================
  // NEW DATA ANALYSIS TOOLS (8)
  // =====================================================
  {
    slug: "column-statistics",
    title: "Column Statistics",
    seoTitle: "CSV Column Statistics | HappyCSV",
    description: "Calculate Sum, Average, Min, Max, Count, and StdDev for numeric columns.",
    icon: 'Calculator',
    accepts: { 'text/csv': ['.csv'] },
    action: "COLUMN_STATS",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "data-profiler",
    title: "Data Profiler",
    seoTitle: "CSV Data Profiler | HappyCSV",
    description: "Get a complete overview of your data: types, distributions, and patterns.",
    icon: 'BarChart3',
    accepts: { 'text/csv': ['.csv'] },
    action: "DATA_PROFILE",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "frequency-analysis",
    title: "Frequency Analysis",
    seoTitle: "CSV Value Frequency | HappyCSV",
    description: "Count how often each value appears in a column.",
    icon: 'BarChart3',
    accepts: { 'text/csv': ['.csv'] },
    action: "FREQUENCY",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "correlation-analysis",
    title: "Correlation Analysis",
    seoTitle: "CSV Correlation Analysis | HappyCSV",
    description: "Find relationships between numeric columns.",
    icon: 'BarChart3',
    accepts: { 'text/csv': ['.csv'] },
    action: "CORRELATION",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "outlier-detection",
    title: "Outlier Detection",
    seoTitle: "Find Outliers in CSV | HappyCSV",
    description: "Identify statistical outliers in numeric columns.",
    icon: 'AlertTriangle',
    accepts: { 'text/csv': ['.csv'] },
    action: "OUTLIERS",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "quality-score",
    title: "Data Quality Score",
    seoTitle: "CSV Data Quality Score | HappyCSV",
    description: "Calculate completeness, validity, and overall quality percentage.",
    icon: 'CheckCircle',
    accepts: { 'text/csv': ['.csv'] },
    action: "QUALITY_SCORE",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "type-detector",
    title: "Column Type Detector",
    seoTitle: "Auto-detect CSV Column Types | HappyCSV",
    description: "Automatically detect data types for each column.",
    icon: 'Zap',
    accepts: { 'text/csv': ['.csv'] },
    action: "TYPE_DETECT",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },
  {
    slug: "missing-values",
    title: "Missing Value Report",
    seoTitle: "Find Missing Values in CSV | HappyCSV",
    description: "Identify empty cells and missing data patterns.",
    icon: 'FileX',
    accepts: { 'text/csv': ['.csv'] },
    action: "MISSING_VALUES",
    maxFiles: 1,
    color: "bg-indigo-500",
    category: "Data Analysis"
  },

  // =====================================================
  // NEW ADVANCED OPERATIONS (10)
  // =====================================================
  {
    slug: "remove-empty-columns",
    title: "Remove Empty Columns",
    seoTitle: "Remove Empty Columns from CSV | HappyCSV",
    description: "Delete columns that have no data or all empty cells.",
    icon: 'FileX',
    accepts: { 'text/csv': ['.csv'] },
    action: "REMOVE_EMPTY_COLS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "add-row-numbers",
    title: "Add Row Numbers",
    seoTitle: "Add Row Numbers to CSV | HappyCSV",
    description: "Add an auto-incrementing ID/index column.",
    icon: 'PlusCircle',
    accepts: { 'text/csv': ['.csv'] },
    action: "ADD_ROW_NUMBERS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "reverse-rows",
    title: "Reverse Row Order",
    seoTitle: "Reverse CSV Row Order | HappyCSV",
    description: "Flip the order of all rows in your file.",
    icon: 'ArrowDownUp',
    accepts: { 'text/csv': ['.csv'] },
    action: "REVERSE_ROWS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "sort-csv",
    title: "Sort CSV",
    seoTitle: "Sort CSV by Column | HappyCSV",
    description: "Sort rows by one or more columns (ascending or descending).",
    icon: 'ArrowUpDown',
    accepts: { 'text/csv': ['.csv'] },
    action: "SORT",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "filter-rows",
    title: "Filter Rows",
    seoTitle: "Filter CSV Rows | HappyCSV",
    description: "Keep only rows that match your conditions.",
    icon: 'Filter',
    accepts: { 'text/csv': ['.csv'] },
    action: "FILTER",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "sample-rows",
    title: "Random Sample",
    seoTitle: "Random Sample CSV Rows | HappyCSV",
    description: "Extract a random subset of rows from your data.",
    icon: 'Shuffle',
    accepts: { 'text/csv': ['.csv'] },
    action: "SAMPLE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "head-tail",
    title: "Head / Tail",
    seoTitle: "Get First or Last N Rows | HappyCSV",
    description: "Extract the first or last N rows from your CSV.",
    icon: 'Scissors',
    accepts: { 'text/csv': ['.csv'] },
    action: "HEAD_TAIL",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "pivot-table",
    title: "Pivot Table",
    seoTitle: "Create Pivot Table from CSV | HappyCSV",
    description: "Summarize data by grouping and aggregating values.",
    icon: 'Table',
    accepts: { 'text/csv': ['.csv'] },
    action: "PIVOT",
    maxFiles: 1,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "unpivot",
    title: "Unpivot / Melt",
    seoTitle: "Unpivot CSV Wide to Long | HappyCSV",
    description: "Transform wide format to long format (unpivot columns to rows).",
    icon: 'Table',
    accepts: { 'text/csv': ['.csv'] },
    action: "UNPIVOT",
    maxFiles: 1,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },
  {
    slug: "column-calculator",
    title: "Column Calculator",
    seoTitle: "CSV Column Calculator | HappyCSV",
    description: "Add a new column with calculated values using math formulas.",
    icon: 'Calculator',
    accepts: { 'text/csv': ['.csv'] },
    action: "CALCULATE",
    maxFiles: 1,
    color: "bg-purple-500",
    category: "Edit & Clean"
  },

  // =====================================================
  // NEW DEVELOPER TOOLS (8)
  // =====================================================
  {
    slug: "mock-data-generator",
    title: "Mock Data Generator",
    seoTitle: "Generate Mock CSV Data | HappyCSV",
    description: "Generate realistic fake data for testing: names, emails, addresses, etc.",
    icon: 'Sparkles',
    accepts: {},
    action: "MOCK_DATA",
    maxFiles: 0,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "prettify-json",
    title: "JSON Prettify",
    seoTitle: "Format JSON Pretty Print | HappyCSV",
    description: "Format JSON with proper indentation and line breaks.",
    icon: 'Braces',
    accepts: { 'application/json': ['.json'] },
    action: "PRETTIFY_JSON",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "regex-replace",
    title: "Regex Find & Replace",
    seoTitle: "Regex Replace in CSV | HappyCSV",
    description: "Use regular expressions for powerful pattern matching and replacement.",
    icon: 'Code',
    accepts: { 'text/csv': ['.csv'] },
    action: "REGEX_REPLACE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "extract-emails",
    title: "Extract Emails",
    seoTitle: "Extract Email Addresses from CSV | HappyCSV",
    description: "Find and extract all email addresses from your data.",
    icon: 'Mail',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt'] },
    action: "EXTRACT_EMAILS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "extract-phones",
    title: "Extract Phone Numbers",
    seoTitle: "Extract Phone Numbers from CSV | HappyCSV",
    description: "Find and extract all phone numbers from your data.",
    icon: 'Phone',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt'] },
    action: "EXTRACT_PHONES",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "extract-urls",
    title: "Extract URLs",
    seoTitle: "Extract URLs from CSV | HappyCSV",
    description: "Find and extract all URLs and links from your data.",
    icon: 'Link',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt'] },
    action: "EXTRACT_URLS",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "validate-json",
    title: "Validate JSON",
    seoTitle: "Validate JSON File | HappyCSV",
    description: "Check if your JSON file is valid and find any errors.",
    icon: 'CheckCircle',
    accepts: { 'application/json': ['.json'] },
    action: "VALIDATE_JSON",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "validate-csv",
    title: "CSV Validator",
    seoTitle: "Validate CSV Structure | HappyCSV",
    description: "Check CSV for formatting issues, inconsistent columns, and errors.",
    icon: 'CheckCircle',
    accepts: { 'text/csv': ['.csv'] },
    action: "VALIDATE_CSV",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-emerald-600",
    category: "Developer"
  },

  // =====================================================
  // NEW SECURITY TOOLS (4)
  // =====================================================
  {
    slug: "encrypt-csv",
    title: "Encrypt CSV",
    seoTitle: "Encrypt CSV File | HappyCSV",
    description: "Encrypt your CSV data with AES-256 encryption.",
    icon: 'Lock',
    accepts: { 'text/csv': ['.csv'] },
    action: "ENCRYPT",
    maxFiles: 1,
    color: "bg-slate-600",
    category: "Security"
  },
  {
    slug: "decrypt-csv",
    title: "Decrypt CSV",
    seoTitle: "Decrypt CSV File | HappyCSV",
    description: "Decrypt previously encrypted CSV files.",
    icon: 'Lock',
    accepts: { 'text/plain': ['.enc', '.txt'] },
    action: "DECRYPT",
    maxFiles: 1,
    color: "bg-slate-600",
    category: "Security"
  },
  {
    slug: "redact-patterns",
    title: "Redact Sensitive Data",
    seoTitle: "Redact SSN Credit Cards | HappyCSV",
    description: "Automatically redact SSNs, credit card numbers, and other patterns.",
    icon: 'EyeOff',
    accepts: { 'text/csv': ['.csv'] },
    action: "REDACT",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-slate-600",
    category: "Security"
  },
  {
    slug: "gdpr-remove",
    title: "GDPR Data Removal",
    seoTitle: "GDPR PII Removal | HappyCSV",
    description: "Remove columns whose headers match common PII terms. Review the result before sharing or reuse.",
    icon: 'Shield',
    accepts: { 'text/csv': ['.csv'] },
    action: "GDPR_REMOVE",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-slate-600",
    category: "Security"
  },

  // =====================================================
  // NEW PRODUCTIVITY TOOLS (5)
  // =====================================================
  {
    slug: "unix-timestamp",
    title: "Unix Timestamp Converter",
    seoTitle: "Convert Unix Timestamps | HappyCSV",
    description: "Convert Unix timestamps to readable dates or vice versa.",
    icon: 'Clock',
    accepts: { 'text/csv': ['.csv'] },
    action: "UNIX_TIMESTAMP",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-amber-500",
    category: "Productivity"
  },
  {
    slug: "number-formatter",
    title: "Number Formatter",
    seoTitle: "Format Numbers in CSV | HappyCSV",
    description: "Add thousand separators, decimal places, and currency symbols.",
    icon: 'Hash',
    accepts: { 'text/csv': ['.csv'] },
    action: "NUMBER_FORMAT",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-amber-500",
    category: "Productivity"
  },
  {
    slug: "currency-converter",
    title: "Currency Converter",
    seoTitle: "Convert Currency in CSV | HappyCSV",
    description: "Convert currency values between different currencies.",
    icon: 'DollarSign',
    accepts: { 'text/csv': ['.csv'] },
    action: "CURRENCY_CONVERT",
    maxFiles: 1,
    color: "bg-amber-500",
    category: "Productivity"
  },
  {
    slug: "unit-converter",
    title: "Unit Converter",
    seoTitle: "Convert Units in CSV | HappyCSV",
    description: "Convert measurement units (length, weight, temperature, etc.).",
    icon: 'Ruler',
    accepts: { 'text/csv': ['.csv'] },
    action: "UNIT_CONVERT",
    maxFiles: 1,
    color: "bg-amber-500",
    category: "Productivity"
  },
  {
    slug: "slugify",
    title: "Slugify Text",
    seoTitle: "Convert Text to URL Slugs | HappyCSV",
    description: "Convert text to URL-friendly slugs (lowercase, dashes, no special chars).",
    icon: 'Link',
    accepts: { 'text/csv': ['.csv'] },
    action: "SLUGIFY",
    maxFiles: 1,
    supportsBatch: true,
    color: "bg-amber-500",
    category: "Productivity"
  },

  // =====================================================
  // WORKSPACE & ADJACENT FORMAT TOOLS
  // =====================================================
  {
    slug: "csv-viewer",
    title: "CSV Viewer",
    seoTitle: "Open and View CSV Files Online | HappyCSV",
    description: "Open CSV files in a fast, private spreadsheet-style viewer with search, sorting, and column inspection.",
    icon: 'Eye',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_VIEW",
    maxFiles: 1,
    color: "bg-teal-600",
    category: "Data Analysis"
  },
  {
    slug: "csv-editor",
    title: "CSV Editor",
    seoTitle: "Edit CSV Files Online | HappyCSV",
    description: "Edit CSV cells locally in your browser, review changes, and download a clean copy without uploading your data.",
    icon: 'Edit3',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_EDIT",
    maxFiles: 1,
    color: "bg-teal-600",
    category: "Edit & Clean"
  },
  {
    slug: "join-csv",
    title: "Join CSV Files",
    seoTitle: "Join Two CSV Files by Column | HappyCSV",
    description: "Join two CSV files by email, ID, SKU, or another matching column with inner, left, right, and unmatched modes.",
    icon: 'ArrowDownUp',
    accepts: { 'text/csv': ['.csv'] },
    action: "JOIN",
    maxFiles: 2,
    color: "bg-blue-600",
    category: "Organize"
  },
  {
    slug: "csv-diagnostic",
    title: "CSV Diagnostic",
    seoTitle: "Diagnose and Validate CSV Files | HappyCSV",
    description: "Find delimiter, encoding, header, row-shape, type, and data-quality problems before importing a CSV.",
    icon: 'AlertTriangle',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt', '.tsv'] },
    action: "CSV_DIAGNOSTIC",
    maxFiles: 1,
    color: "bg-rose-600",
    category: "Optimize & Repair"
  },
  {
    slug: "csv-to-vcf",
    title: "CSV to VCF",
    seoTitle: "Convert CSV to VCF vCard Contacts | HappyCSV",
    description: "Detect and manually map contact columns, preview the result, choose vCard 3.0 or 4.0, and export contacts for iPhone, iCloud, Google Contacts, and Outlook.",
    icon: 'Contact',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_VCF",
    maxFiles: 1,
    color: "bg-indigo-600",
    category: "Convert"
  },
  {
    slug: "vcf-to-csv",
    title: "VCF to CSV",
    seoTitle: "Convert VCF vCard Contacts to CSV | HappyCSV",
    description: "Convert vCard contact files into a spreadsheet-ready CSV for cleanup, analysis, or migration.",
    icon: 'Contact',
    accepts: { 'text/vcard': ['.vcf'], 'text/x-vcard': ['.vcf'], 'text/plain': ['.vcf'] },
    action: "VCF_TO_CSV",
    maxFiles: 1,
    color: "bg-indigo-600",
    category: "Convert"
  },
  {
    slug: "csv-to-ndjson",
    title: "CSV to NDJSON",
    seoTitle: "Convert CSV to NDJSON JSON Lines | HappyCSV",
    description: "Convert each CSV row into newline-delimited JSON for APIs, logs, BigQuery, and data pipelines.",
    icon: 'Braces',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_NDJSON",
    maxFiles: 1,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "ndjson-to-csv",
    title: "NDJSON to CSV",
    seoTitle: "Convert NDJSON JSON Lines to CSV | HappyCSV",
    description: "Flatten newline-delimited JSON records into a spreadsheet-ready CSV file.",
    icon: 'Braces',
    accepts: { 'application/x-ndjson': ['.ndjson', '.jsonl'], 'application/json': ['.ndjson', '.jsonl'], 'text/plain': ['.ndjson', '.jsonl'] },
    action: "NDJSON_TO_CSV",
    maxFiles: 1,
    color: "bg-emerald-600",
    category: "Developer"
  },
  {
    slug: "csv-to-geojson",
    title: "CSV to GeoJSON",
    seoTitle: "Convert CSV Latitude Longitude to GeoJSON | HappyCSV",
    description: "Convert latitude and longitude columns into GeoJSON features for maps and GIS workflows.",
    icon: 'Globe',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_GEOJSON",
    maxFiles: 1,
    color: "bg-cyan-600",
    category: "Convert"
  },
  {
    slug: "geojson-to-csv",
    title: "GeoJSON to CSV",
    seoTitle: "Convert GeoJSON to CSV | HappyCSV",
    description: "Flatten GeoJSON features and coordinates into a spreadsheet-ready CSV file.",
    icon: 'Globe',
    accepts: { 'application/geo+json': ['.geojson', '.json'], 'application/json': ['.geojson', '.json'] },
    action: "GEOJSON_TO_CSV",
    maxFiles: 1,
    color: "bg-cyan-600",
    category: "Convert"
  },
  {
    slug: "csv-to-ics",
    title: "CSV to ICS",
    seoTitle: "Convert CSV to ICS Calendar Events | HappyCSV",
    description: "Convert event rows into an ICS calendar file for Google Calendar, Outlook, Apple Calendar, and iPhone.",
    icon: 'Calendar',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_ICS",
    maxFiles: 1,
    color: "bg-violet-600",
    category: "Convert"
  },
  {
    slug: "ics-to-csv",
    title: "ICS to CSV",
    seoTitle: "Convert ICS Calendar to CSV | HappyCSV",
    description: "Convert calendar events from ICS into CSV for reporting, cleanup, or migration.",
    icon: 'Calendar',
    accepts: { 'text/calendar': ['.ics'], 'text/plain': ['.ics'] },
    action: "ICS_TO_CSV",
    maxFiles: 1,
    color: "bg-violet-600",
    category: "Convert"
  },
  {
    slug: "csv-to-sqlite",
    title: "CSV to SQLite",
    seoTitle: "Convert CSV to SQLite SQL | HappyCSV",
    description: "Generate a safe SQLite schema and import script from CSV data for local databases and prototypes.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_SQLITE",
    maxFiles: 1,
    color: "bg-cyan-700",
    category: "Developer"
  },
  {
    slug: "csv-to-parquet",
    title: "CSV to Parquet",
    seoTitle: "Convert CSV to Parquet | HappyCSV",
    description: "Convert tabular CSV data into compressed Apache Parquet for analytics, DuckDB, Python, and data pipelines.",
    icon: 'Database',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_PARQUET",
    maxFiles: 1,
    color: "bg-cyan-700",
    category: "Developer"
  },
  {
    slug: "parquet-to-csv",
    title: "Parquet to CSV",
    seoTitle: "Convert Parquet to CSV | HappyCSV",
    description: "Open Apache Parquet files and export their rows to CSV for spreadsheets, sharing, and inspection.",
    icon: 'Database',
    accepts: { 'application/vnd.apache.parquet': ['.parquet'], 'application/octet-stream': ['.parquet'] },
    action: "PARQUET_TO_CSV",
    maxFiles: 1,
    color: "bg-cyan-700",
    category: "Developer"
  },
  {
    slug: "csv-schema",
    title: "CSV Schema Generator",
    seoTitle: "Generate JSON Schema from CSV | HappyCSV",
    description: "Infer a practical JSON Schema from CSV headers and values for APIs, validation, and database imports.",
    icon: 'Braces',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_TO_SCHEMA",
    maxFiles: 1,
    color: "bg-emerald-700",
    category: "Developer"
  },
  {
    slug: "csv-formula-scanner",
    title: "CSV Formula Scanner",
    seoTitle: "Scan CSV for Excel Formula Injection | HappyCSV",
    description: "Find cells that could be interpreted as spreadsheet formulas before sharing or opening a CSV in Excel.",
    icon: 'Shield',
    accepts: { 'text/csv': ['.csv'] },
    action: "FORMULA_SCAN",
    maxFiles: 1,
    color: "bg-rose-700",
    category: "Security"
  },
  {
    slug: "change-csv-delimiter",
    title: "Change CSV Delimiter",
    seoTitle: "Convert CSV Delimiter to Comma Tab Semicolon or Pipe | HappyCSV",
    description: "Detect and change CSV separators such as comma, tab, semicolon, or pipe without opening the file in Excel.",
    icon: 'RefreshCw',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt', '.tsv'] },
    action: "CSV_REDELIMITER",
    maxFiles: 1,
    color: "bg-rose-600",
    category: "Optimize & Repair"
  },
  {
    slug: "csv-stats",
    title: "CSV Row and Column Count",
    seoTitle: "Count CSV Rows and Columns Online | HappyCSV",
    description: "Get an instant row count, column count, file size, and header summary without uploading your CSV.",
    icon: 'BarChart3',
    accepts: { 'text/csv': ['.csv'], 'text/plain': ['.txt', '.tsv'] },
    action: "CSV_STATS",
    maxFiles: 1,
    color: "bg-sky-600",
    category: "Data Analysis"
  },
  {
    slug: "csv-unique-values",
    title: "Extract Unique CSV Values",
    seoTitle: "Extract Unique Values from a CSV Column | HappyCSV",
    description: "Choose a CSV column and create a sorted list of unique, non-empty values for filters and validation.",
    icon: 'Hash',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_UNIQUE_VALUES",
    maxFiles: 1,
    color: "bg-sky-600",
    category: "Data Analysis"
  },
  {
    slug: "csv-fix-headers",
    title: "Fix CSV Headers",
    seoTitle: "Fix and Normalize CSV Headers Online | HappyCSV",
    description: "Trim, normalize, and safely deduplicate CSV headers before importing data into another system.",
    icon: 'Settings',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_FIX_HEADERS",
    maxFiles: 1,
    color: "bg-rose-600",
    category: "Optimize & Repair"
  },
  {
    slug: "csv-duplicate-columns",
    title: "Find Duplicate CSV Columns",
    seoTitle: "Find Duplicate CSV Column Headers | HappyCSV",
    description: "Detect repeated or empty CSV headers and download a reviewable report before importing the file.",
    icon: 'FileX',
    accepts: { 'text/csv': ['.csv'] },
    action: "CSV_DUPLICATE_COLUMNS",
    maxFiles: 1,
    color: "bg-rose-600",
    category: "Optimize & Repair"
  }
];

// Batch processing is opt-in at runtime. Keep the registry honest for actions
// that intentionally operate on one input or on a multi-file comparison.
const WORKER_BATCH_ACTIONS = new Set<ToolAction>([
  'DEDUPE','FUZZY_DEDUPE','EXCEL_TO_CSV','CSV_TO_EXCEL','JSON_TO_CSV','CSV_TO_JSON','CSV_TO_SQL',
  'PDF_TO_CSV','IMAGE_TO_EXCEL','CSV_TO_MARKDOWN','CSV_TO_HTML','CSV_TO_YAML','TSV_TO_CSV',
  'FIND_REPLACE','CASE_CONVERT','TRIM_WHITESPACE','TRANSPOSE','REMOVE_EMPTY_ROWS','STANDARDIZE_DATES',
  'COLUMN_MANAGER','ANONYMIZE','HASH_DATA','SMART_SPLIT'
]);
TOOLS.forEach(tool => {
  if (tool.supportsBatch && !WORKER_BATCH_ACTIONS.has(tool.action)) delete tool.supportsBatch;
});

export const getTool = (slug: string) => TOOLS.find(t => t.slug === slug);
