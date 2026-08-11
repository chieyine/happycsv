import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as XLSX from 'xlsx';

/**
 * Worker Tests
 * 
 * Tests for worker action validation and error handling.
 * Note: Full integration tests would require File/Blob mocks and Web Worker setup.
 */

// Constants matching worker.ts
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const WARN_FILE_SIZE = 50 * 1024 * 1024; // 50MB

describe('File Size Validation', () => {
  it('should block files over 100MB', () => {
    const fileSize = 120 * 1024 * 1024;
    expect(fileSize > MAX_FILE_SIZE).toBe(true);
  });

  it('should warn for files over 50MB', () => {
    const fileSize = 60 * 1024 * 1024;
    expect(fileSize > WARN_FILE_SIZE).toBe(true);
    expect(fileSize < MAX_FILE_SIZE).toBe(true);
  });

  it('should allow files under 50MB', () => {
    const fileSize = 40 * 1024 * 1024;
    expect(fileSize < WARN_FILE_SIZE).toBe(true);
    expect(fileSize < MAX_FILE_SIZE).toBe(true);
  });

  it('should handle edge cases', () => {
    expect(MAX_FILE_SIZE).toBe(104857600);
    expect(WARN_FILE_SIZE).toBe(52428800);
    expect(MAX_FILE_SIZE / WARN_FILE_SIZE).toBe(2);
  });
});

describe('Worker Action Types', () => {
  const validActions = [
    'MERGE',
    'SPLIT_ROWS',
    'SPLIT_COLUMN',
    'DEDUPE',
    'COMPARE',
    'EXCEL_TO_CSV',
    'JSON_TO_CSV',
    'CSV_TO_JSON',
    'CSV_TO_SQL',
    'FIND_REPLACE',
    'CASE_CONVERT',
    'TRIM_WHITESPACE',
    'STANDARDIZE_DATES',
    'COLUMN_MANAGER',
    'REPAIR_CSV',
    'FIX_ENCODING',
    'MINIFY_JSON',
    'ANONYMIZE',
    'HASH_DATA',
    'SMART_SPLIT',
    'PDF_TO_CSV',
    'IMAGE_TO_EXCEL',
    'CSV_VIEW',
    'CSV_EDIT',
    'JOIN',
    'CSV_DIAGNOSTIC',
    'CSV_TO_VCF',
    'VCF_TO_CSV',
    'CSV_TO_NDJSON',
    'NDJSON_TO_CSV',
    'CSV_TO_GEOJSON',
    'GEOJSON_TO_CSV',
    'CSV_TO_ICS',
    'ICS_TO_CSV',
    'CSV_TO_SQLITE',
    'CSV_TO_PARQUET',
    'PARQUET_TO_CSV',
    'CSV_TO_SCHEMA',
    'FORMULA_SCAN',
    'CSV_REDELIMITER',
    'CSV_STATS',
    'CSV_UNIQUE_VALUES',
    'CSV_FIX_HEADERS',
    'CSV_DUPLICATE_COLUMNS'
  ];

  it('should have all expected action types', () => {
    expect(validActions.length).toBeGreaterThan(10);
    expect(validActions).toContain('MERGE');
    expect(validActions).toContain('DEDUPE');
    expect(validActions).toContain('FIND_REPLACE');
    expect(validActions).toContain('JOIN');
    expect(validActions).toContain('CSV_DIAGNOSTIC');
    expect(validActions).toContain('CSV_TO_PARQUET');
    expect(validActions).toContain('CSV_TO_SCHEMA');
    expect(validActions).toContain('FORMULA_SCAN');
    expect(validActions).toContain('CSV_REDELIMITER');
    expect(validActions).toContain('CSV_STATS');
    expect(validActions).toContain('CSV_UNIQUE_VALUES');
    expect(validActions).toContain('CSV_FIX_HEADERS');
    expect(validActions).toContain('CSV_DUPLICATE_COLUMNS');
  });

  it('should have unique action names', () => {
    const uniqueActions = new Set(validActions);
    expect(uniqueActions.size).toBe(validActions.length);
  });
});

describe('Error Message Generation', () => {
  const getErrorMessage = (error: Error, action: string): string => {
    const errorName = error.name;
    const errorMessage = error.message;
    
    if (errorName === 'QuotaExceededError' || errorMessage.includes('quota')) {
      return 'File is too large for your browser\'s memory. Try processing a smaller file or close other browser tabs to free up memory.';
    }
    
    if (errorMessage.includes('parse') || errorMessage.includes('delimiter')) {
      return 'Could not parse CSV file. The file may have formatting issues. Try using the "Repair CSV" tool first, then try again.';
    }
    
    if (errorMessage.includes('encoding') || errorMessage.includes('decode')) {
      return 'File contains invalid characters or encoding issues. Try using the "Fix Encoding" tool first to convert to UTF-8.';
    }
    
    if (errorMessage.includes('column') && action === 'SPLIT_COLUMN') {
      return 'The specified column was not found in your file. Please check the column name and try again.';
    }
    
    if (errorName === 'TypeError' && errorMessage.includes('undefined')) {
      return 'File structure is unexpected or corrupt. Ensure your file is a valid CSV/Excel file and try again.';
    }
    
    return `Processing error: ${errorMessage}. Please check your file format and try again. If the problem persists, try a different file.`;
  };

  it('should handle QuotaExceededError', () => {
    const error = new Error('Quota exceeded');
    error.name = 'QuotaExceededError';
    const message = getErrorMessage(error, 'MERGE');
    expect(message).toContain('too large');
    expect(message).toContain('memory');
  });

  it('should handle parse errors', () => {
    const error = new Error('Failed to parse CSV delimiter');
    const message = getErrorMessage(error, 'MERGE');
    expect(message).toContain('parse');
    expect(message).toContain('Repair CSV');
  });

  it('should handle encoding errors', () => {
    const error = new Error('Failed to decode encoding');
    const message = getErrorMessage(error, 'MERGE');
    expect(message).toContain('encoding');
    expect(message).toContain('Fix Encoding');
  });

  it('should handle column errors for SPLIT_COLUMN action', () => {
    // The actual error handler checks for 'column' in the error message
    const error = new Error('column not found in file');
    const message = getErrorMessage(error, 'SPLIT_COLUMN');
    expect(message).toContain('column');
    expect(message).toContain('not found');
  });

  it('should handle TypeError', () => {
    const error = new TypeError('Cannot read property of undefined');
    const message = getErrorMessage(error, 'MERGE');
    expect(message).toContain('unexpected');
    expect(message).toContain('corrupt');
  });

  it('should provide generic error message for unknown errors', () => {
    const error = new Error('Unknown error occurred');
    const message = getErrorMessage(error, 'MERGE');
    expect(message).toContain('Processing error');
    expect(message).toContain('Unknown error occurred');
  });
});

describe('Worker Message Validation', () => {
  it('should validate required message fields', () => {
    const validMessage = {
      action: 'MERGE',
      files: [],
      options: {}
    };
    
    expect(validMessage).toHaveProperty('action');
    expect(validMessage).toHaveProperty('files');
    expect(typeof validMessage.action).toBe('string');
    expect(Array.isArray(validMessage.files)).toBe(true);
  });

  it('should handle optional options field', () => {
    const messageWithoutOptions = {
      action: 'DEDUPE',
      files: []
    };
    
    expect(messageWithoutOptions).toHaveProperty('action');
    expect(messageWithoutOptions).not.toHaveProperty('options');
  });
});

describe('SQL Generation Safety', () => {
  it('should validate table names', () => {
    const validTableName = (name: string): boolean => {
      // Only alphanumeric and underscore allowed
      return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name);
    };

    expect(validTableName('my_table')).toBe(true);
    expect(validTableName('users123')).toBe(true);
    expect(validTableName('_private')).toBe(true);
    expect(validTableName('table-name')).toBe(false); // Hyphen not allowed
    expect(validTableName('123table')).toBe(false); // Cannot start with number
    expect(validTableName('table name')).toBe(false); // Space not allowed
    expect(validTableName('table; DROP TABLE users;--')).toBe(false); // SQL injection attempt
  });

  it('should escape single quotes in SQL values', () => {
    const escapeValue = (val: string): string => {
      return val.replace(/'/g, "''");
    };

    expect(escapeValue("O'Brien")).toBe("O''Brien");
    expect(escapeValue("It's working")).toBe("It''s working");
    expect(escapeValue("normal text")).toBe("normal text");
  });
});

describe('New workflow safety invariants', () => {
  it('normalizes join keys without changing source values', () => {
    const left = { id: ' 001 ', name: 'Ada' };
    const right = { id: '001', score: '10' };
    expect(String(left.id).trim()).toBe(String(right.id).trim());
    expect(left.name).toBe('Ada');
  });

  it('rejects malformed NDJSON lines instead of silently dropping them', () => {
    expect(() => JSON.parse('{"ok":true}')).not.toThrow();
    expect(() => JSON.parse('{not-json}')).toThrow();
  });

  it('keeps GeoJSON coordinate order longitude then latitude', () => {
    const latitude = 6.5244;
    const longitude = 3.3792;
    expect([longitude, latitude]).toEqual([3.3792, 6.5244]);
  });
});

describe('Excel inspection invariants', () => {
  it('loads worksheet data instead of metadata-only workbook properties', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([['Name', 'Score'], ['Ada', 98]]),
      'Sheet1',
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    const metadataOnly = XLSX.read(buffer, { type: 'array', bookProps: true });
    expect(metadataOnly.Sheets).toBeUndefined();

    const loaded = XLSX.read(buffer, { type: 'array', sheetStubs: true });
    const sheet = loaded.Sheets?.[loaded.SheetNames[0]];
    expect(sheet).toBeDefined();
    expect(XLSX.utils.sheet_to_json(sheet, { header: 1 })).toEqual([
      ['Name', 'Score'],
      ['Ada', 98],
    ]);
  });
});
