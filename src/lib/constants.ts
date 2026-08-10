/**
 * Application Constants
 * 
 * Centralized constants to avoid magic numbers throughout the codebase
 */

// File Size Limits (in bytes)
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
export const WARN_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_BATCH_FILES = 50;
// Keep multi-file jobs within a predictable browser-memory budget. Individual
// files are capped separately; this protects merge/batch workflows from
// allocating several gigabytes at once.
export const MAX_BATCH_TOTAL_SIZE = 500 * 1024 * 1024; // 500MB
export const MAX_EDITABLE_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const VALIDATION_SAMPLE_ROWS = 10_000;

// Default Values
export const DEFAULT_ROWS_PER_FILE = 1000;
export const DEFAULT_TABLE_NAME = 'my_table';

// Progress Reporting
export const PROGRESS_REPORT_INTERVAL = 1000; // Report progress every N rows

// SQL Validation
export const VALID_TABLE_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

export const isSafeFileSize = (size: number): boolean =>
  Number.isFinite(size) && size >= 0 && size <= MAX_FILE_SIZE;

// Error Messages
export const ERROR_MESSAGES = {
  QUOTA_EXCEEDED: 'File is too large for your browser\'s memory. Try processing a smaller file or close other browser tabs to free up memory.',
  PARSE_ERROR: 'Could not parse CSV file. The file may have formatting issues. Try using the "Repair CSV" tool first, then try again.',
  ENCODING_ERROR: 'File contains invalid characters or encoding issues. Try using the "Fix Encoding" tool first to convert to UTF-8.',
  COLUMN_NOT_FOUND: 'The specified column was not found in your file. Please check the column name and try again.',
  INVALID_TABLE_NAME: 'Invalid table name. Only letters, numbers, and underscores are allowed. Must start with a letter or underscore.',
  FILE_TOO_LARGE: (size: string, max: string) => `File is too large (${size}). Maximum size is ${max}.`,
  GENERIC_ERROR: (message: string) => `Processing error: ${message}. Please check your file format and try again. If the problem persists, try a different file.`,
} as const;
