import { 
  Merge, FileJson, Eraser, Split, FileSpreadsheet, 
  FileDiff, Database, FileCode, Type, Scissors, 
  Settings, Shield, Lock, Search, RefreshCw, FileImage, FileText, LucideIcon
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
  'FileText': FileText
};

export type ToolAction = 
  | "MERGE" | "SPLIT_ROWS" | "SPLIT_COLUMN" | "DEDUPE" | "COMPARE" 
  | "EXCEL_TO_CSV" | "CSV_TO_EXCEL" | "JSON_TO_CSV" | "CSV_TO_JSON" | "CSV_TO_SQL" 
  | "FIND_REPLACE" | "CASE_CONVERT" | "TRIM_WHITESPACE" | "STANDARDIZE_DATES" | "COLUMN_MANAGER"
  | "REPAIR_CSV" | "FIX_ENCODING" | "MINIFY_JSON"
  | "ANONYMIZE" | "HASH_DATA"
  | "SMART_SPLIT" | "PDF_TO_CSV" | "IMAGE_TO_EXCEL"
  | "TRANSPOSE" | "REMOVE_EMPTY_ROWS"
  | "CSV_TO_MARKDOWN" | "CSV_TO_HTML" | "CSV_TO_YAML" | "TSV_TO_CSV" | "FUZZY_DEDUPE";

export type ToolCategory = "Organize" | "Convert" | "Edit & Clean" | "Optimize & Repair" | "Security";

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
    description: "Upload multiple files and stack them into one massive master file.",
    icon: 'Merge',
    accepts: { 'text/csv': ['.csv'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
    action: "MERGE",
    maxFiles: 50,
    color: "bg-blue-500",
    category: "Organize"
  },
  {
    slug: "split-large-file",
    title: "Split Large File",
    seoTitle: "Split Large CSV Files | HappyCSV",
    description: "Break a massive file into smaller files of N rows each.",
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
    description: "Upload a list and instantly delete duplicate rows.",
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
    description: "Find near-duplicate rows using similarity matching. Perfect for names with typos.",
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
    accepts: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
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
    category: "Edit & Clean" // Or maybe its own category? Putting in Edit for now.
  }
];

export const getTool = (slug: string) => TOOLS.find(t => t.slug === slug);