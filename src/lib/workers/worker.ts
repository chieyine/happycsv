import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import groupBy from 'lodash/groupBy';
import { parseFullName } from 'parse-full-name';
import { safeSpreadsheetValue, sanitizeTabularData } from '@/lib/export-safety';
import { applyArrayHandling, coerceArrayHandling, normalizeJsonRows } from '@/lib/json-flatten';
import { VCARD_ALIASES, normalizeContactHeader } from '@/lib/contact-mapping';
// Heavy libraries loaded dynamically when needed to reduce initial bundle size
// PDF.js and Tesseract.js are only imported when their respective actions are called

// Define message types
type WorkerMessage = {
  action: string;
  files: File[];
  options?: any;
  batchMode?: boolean; // NEW: Flag for batch processing
};

type Row = Record<string, unknown>;

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const MAX_BATCH_TOTAL_SIZE = 500 * 1024 * 1024;
type SqlDialect = 'ansi' | 'mysql' | 'postgres' | 'sqlite';
const getSqlDialect = (value: unknown, fallback: SqlDialect = 'ansi'): SqlDialect => {
  const dialect = String(value ?? fallback).toLowerCase();
  return dialect === 'mysql' || dialect === 'postgres' || dialect === 'sqlite' ? dialect : fallback;
};
const quoteSqlIdentifier = (value: unknown, dialect: SqlDialect = 'ansi'): string => {
  const identifier = String(value ?? '').trim();
  if (!identifier || identifier.length > 128 || /[\u0000-\u001F\u007F]/.test(identifier)) {
    throw new Error(`Invalid SQL identifier: ${identifier || '(empty)'}`);
  }
  const quote = dialect === 'mysql' ? '`' : '"';
  return `${quote}${identifier.replaceAll(quote, `${quote}${quote}`)}${quote}`;
};
const escapeSqlValue = (value: unknown, dialect: SqlDialect = 'ansi'): string => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  const stringValue = String(value);
  const escaped = dialect === 'mysql'
    ? stringValue.replace(/\\/g, '\\\\').replace(/'/g, "''")
    : stringValue.replace(/'/g, "''");
  return `'${escaped}'`;
};
const escapeCodeString = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const safeUnparse = (data: unknown, config?: Papa.UnparseConfig): string => {
  if (Array.isArray(data) && (data.length === 0 || data.every((row) => row && typeof row === 'object' && !Array.isArray(row)))) {
    const rows = data as Row[];
    const sourceColumns = config?.columns?.map(String) || Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
    const used = new Set<string>();
    const safeColumns = sourceColumns.map((column, index) => {
      const sanitized = String(safeSpreadsheetValue(column) ?? '') || `column_${index + 1}`;
      let unique = sanitized;
      let suffix = 2;
      while (used.has(unique)) unique = `${sanitized}_${suffix++}`;
      used.add(unique);
      return unique;
    });
    const safeRows = rows.map((row) => Object.fromEntries(sourceColumns.map((column, index) => [safeColumns[index], safeSpreadsheetValue(row[column])]))) as Row[];
    return Papa.unparse(safeRows, { ...config, columns: safeColumns });
  }
  return Papa.unparse(sanitizeTabularData(data) as Papa.UnparseObject<unknown> | unknown[][], config);
};

const standardizeDateValue = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  const candidate = value.trim();
  const looksLikeDate = /^(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})(?:[ T].*)?$/.test(candidate)
    || /^(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,)?\s+\d{4}(?:[ T].*)?$/i.test(candidate);
  if (!looksLikeDate) return value;
  const timestamp = Date.parse(candidate);
  return Number.isNaN(timestamp) ? value : new Date(timestamp).toISOString().slice(0, 10);
};
const evaluateArithmetic = (expression: string): number => {
  const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/]/g) || [];
  if (tokens.join('') !== expression.replace(/\s+/g, '')) throw new Error('Formula contains unsupported characters.');
  let index = 0;
  const parsePrimary = (): number => {
    const token = tokens[index++];
    if (token === '(') { const value = parseExpression(); if (tokens[index++] !== ')') throw new Error('Unbalanced formula.'); return value; }
    if (token === '-') return -parsePrimary();
    const value = Number(token); if (!Number.isFinite(value)) throw new Error('Invalid number in formula.'); return value;
  };
  const parseTerm = (): number => { let value = parsePrimary(); while (tokens[index] === '*' || tokens[index] === '/') { const op = tokens[index++]; const rhs = parsePrimary(); value = op === '*' ? value * rhs : value / rhs; } return value; };
  const parseExpression = (): number => { let value = parseTerm(); while (tokens[index] === '+' || tokens[index] === '-') { const op = tokens[index++]; const rhs = parseTerm(); value = op === '+' ? value + rhs : value - rhs; } return value; };
  const result = parseExpression(); if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid formula.'); return result;
};
const sanitizeXmlTag = (value: string, used: Set<string>): string => {
  let tag = value.normalize('NFKC').replace(/[^A-Za-z0-9_.-]/g, '_');
  if (!/^[A-Za-z_]/.test(tag)) tag = `_${tag}`;
  if (!tag) tag = 'column';
  const base = tag;
  let index = 2;
  while (used.has(tag)) tag = `${base}_${index++}`;
  used.add(tag);
  return tag;
};
const quoteYaml = (value: unknown): string => JSON.stringify(String(value ?? ''));

const flattenObject = (value: unknown, prefix = '', output: Row = {}): Row => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    Object.entries(value as Record<string, unknown>).forEach(([key, child]) => {
      flattenObject(child, prefix ? `${prefix}.${key}` : key, output);
    });
  } else {
    output[prefix] = Array.isArray(value) ? JSON.stringify(value) : value ?? '';
  }
  return output;
};

const escapeVCard = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

const unescapeVCard = (value: string): string => value
  .replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');

const splitEscapedVCard = (value: string): string[] => {
  const parts: string[] = [];
  let current = '';
  let escaped = false;
  for (const character of value) {
    if (escaped) { current += `\\${character}`; escaped = false; continue; }
    if (character === '\\') { escaped = true; continue; }
    if (character === ';') { parts.push(unescapeVCard(current)); current = ''; continue; }
    current += character;
  }
  if (escaped) current += '\\';
  parts.push(unescapeVCard(current));
  return parts;
};

const parseVCard = (text: string): Row[] => {
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  return unfolded.split(/BEGIN:VCARD/i).slice(1).map((block) => {
    const row: Row = {};
    block.split(/\r?\n/).forEach((line) => {
      if (!line || /^END:VCARD/i.test(line) || !line.includes(':')) return;
      const [rawKey, ...valueParts] = line.split(':');
      const key = rawKey.split(';')[0].toUpperCase();
      const rawValue = valueParts.join(':');
      const value = unescapeVCard(rawValue);
      if (key === 'FN') row.name = value;
      else if (key === 'N') {
        const [family = '', given = '', additional = '', prefix = '', suffix = ''] = splitEscapedVCard(rawValue);
        row.first_name = given; row.last_name = family;
        if (additional) row.middle_name = additional;
        if (prefix) row.prefix = prefix;
        if (suffix) row.suffix = suffix;
      } else if (key === 'TEL') row.phone = value;
      else if (key === 'EMAIL') row.email = value;
      else if (key === 'ORG') row.organization = value;
      else if (key === 'TITLE') row.title = value;
      else if (key === 'ADR') row.address = splitEscapedVCard(rawValue).filter(Boolean).join(', ');
      else if (!['VERSION', 'PRODID', 'REV', 'UID'].includes(key)) row[key.toLowerCase()] = value;
    });
    if (!row.name && (row.first_name || row.last_name)) row.name = `${row.first_name || ''} ${row.last_name || ''}`.trim();
    return row;
  }).filter((row) => Object.keys(row).length > 0);
};

const toIcsDate = (value: unknown): string => {
  const date = new Date(String(value ?? ''));
  if (Number.isNaN(date.getTime())) return String(value ?? '').replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

const escapeIcs = (value: unknown): string => String(value ?? '')
  .replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

const parseIcs = (text: string): Row[] => {
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  return unfolded.split(/BEGIN:VEVENT/i).slice(1).map((block) => {
    const row: Row = {};
    block.split(/\r?\n/).forEach((line) => {
      if (!line || /^END:VEVENT/i.test(line) || !line.includes(':')) return;
      const [rawKey, ...valueParts] = line.split(':');
      const key = rawKey.split(';')[0].toUpperCase();
      const value = valueParts.join(':').replace(/\\n/g, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';');
      if (key === 'SUMMARY') row.summary = value;
      else if (key === 'DESCRIPTION') row.description = value;
      else if (key === 'LOCATION') row.location = value;
      else if (key === 'DTSTART') row.start = value;
      else if (key === 'DTEND') row.end = value;
      else if (key === 'UID') row.uid = value;
    });
    return row;
  }).filter((row) => Object.keys(row).length > 0);
};

// Error message mapping for better UX
const getErrorMessage = (error: unknown, action: string): string => {
  const normalized = error instanceof Error ? error : new Error(String(error));
  const errorName = normalized.name;
  const errorMessage = normalized.message;
  const lowerMessage = errorMessage.toLowerCase();
  
  // Check for specific error patterns
  if (errorName === 'QuotaExceededError' || lowerMessage.includes('quota')) {
    return 'File is too large for your browser\'s memory. Try processing a smaller file or close other browser tabs to free up memory.';
  }
  
  if (lowerMessage.includes('parse') || lowerMessage.includes('delimiter')) {
    return 'Could not parse CSV file. The file may have formatting issues. Try using the "Repair CSV" tool first, then try again.';
  }
  
  if (lowerMessage.includes('encoding') || lowerMessage.includes('decode')) {
    return 'File contains invalid characters or encoding issues. Try using the "Fix Encoding" tool first to convert to UTF-8.';
  }
  
  if (lowerMessage.includes('column') && action === 'SPLIT_COLUMN') {
    return 'The specified column was not found in your file. Please check the column name and try again.';
  }
  
  if (errorName === 'TypeError' && lowerMessage.includes('undefined')) {
    return 'File structure is unexpected or corrupt. Ensure your file is a valid CSV/Excel file and try again.';
  }
  
  // Default to a more helpful generic message
  return `Processing error: ${errorMessage}. Please check your file format and try again. If the problem persists, try a different file.`;
};

// Helper: Get output file extension based on action
const getOutputExtension = (action: string, originalExt: string): string => {
  const extensionMap: Record<string, string> = {
    'EXCEL_TO_CSV': '.csv',
    'JSON_TO_CSV': '.csv',
    'CSV_TO_JSON': '.json',
    'CSV_TO_SQL': '.sql',
    'CSV_TO_PDF': '.pdf',
    'CSV_TO_HTML': '.html',
    'CSV_TO_MARKDOWN': '.md',
    'CSV_TO_YAML': '.yaml',
    'CSV_TO_XML': '.xml',
    'CSV_TO_TSV': '.tsv',
    'CSV_TO_LATEX': '.tex',
    'CSV_TO_PHP': '.php',
    'CSV_TO_RUBY': '.rb',
    'CSV_TO_EXCEL': '.xlsx',
    'XML_TO_CSV': '.csv',
    'MARKDOWN_TO_CSV': '.csv',
    'HTML_TO_CSV': '.csv',
    'YAML_TO_CSV': '.csv',
    'SQL_TO_CSV': '.csv',
    'SQL_CREATE_TABLE': '.sql',
    'SQL_UPDATE': '.sql',
    'SQL_DELETE': '.sql',
    'PRETTIFY_JSON': '.json',
    'MINIFY_JSON': '.json',
    'VALIDATE_JSON': '.txt',
    'QUALITY_SCORE': '.txt',
    'IMAGE_TO_EXCEL': '.xlsx',
    'PDF_TO_CSV': '.csv',
    'VCF_TO_CSV': '.csv',
    'NDJSON_TO_CSV': '.csv',
    'GEOJSON_TO_CSV': '.csv',
    'ICS_TO_CSV': '.csv',
    'CSV_TO_VCF': '.vcf',
    'CSV_TO_NDJSON': '.ndjson',
    'CSV_TO_GEOJSON': '.geojson',
    'CSV_TO_ICS': '.ics',
    'CSV_TO_SQLITE': '.sql',
    'CSV_TO_PARQUET': '.parquet',
    'PARQUET_TO_CSV': '.csv',
    'CSV_DIAGNOSTIC': '.json',
    'CSV_VIEW': '.csv',
    'CSV_EDIT': '.csv',
    'CSV_TO_SCHEMA': '.json',
    'FORMULA_SCAN': '.csv',
    'CSV_REDELIMITER': '.csv',
    'CSV_STATS': '.json',
    'CSV_UNIQUE_VALUES': '.csv',
    'CSV_FIX_HEADERS': '.csv',
    'CSV_DUPLICATE_COLUMNS': '.json',
  };
  return extensionMap[action] || originalExt;
};

// Helper: Get output filename for batch processing
const getOutputFileName = (inputName: string, action: string): string => {
  const baseName = inputName.replace(/\.[^/.]+$/, ''); // Remove extension
  const ext = getOutputExtension(action, '.csv');
  return `${baseName}_processed${ext}`;
};

// NEW: Batch Processing Wrapper
async function processBatch(
  action: string,
  files: File[],
  options: any,
  processFunction: (file: File, opts: any) => Promise<{ blob: Blob; fileName: string }>
): Promise<void> {
  const zip = new JSZip();
  const errors: string[] = [];
  const outputNames = new Set<string>();
  let successCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      // Report progress
      const progress = Math.round((i / files.length) * 100);
      self.postMessage({
        status: 'PROGRESS',
        progress,
        message: `Processing file ${i + 1} of ${files.length}: ${file.name}`
      });

      // Process individual file
      const result = await processFunction(file, options);
      
      // Add to ZIP
      const baseFileName = getOutputFileName(file.name, action);
      let fileName = baseFileName; let suffix = 2;
      while (outputNames.has(fileName)) fileName = baseFileName.replace(/(\.[^.]+)$/, `_${suffix++}$1`);
      outputNames.add(fileName);
      zip.file(fileName, result.blob);
      successCount++;
      self.postMessage({
        status: 'PROGRESS',
        progress: Math.round(((i + 1) / files.length) * 100),
        message: `Finished file ${i + 1} of ${files.length}: ${file.name}`
      });
      
    } catch (error) {
      console.error(`Error processing ${file.name}:`, error);
      errors.push(`${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Continue processing remaining files (Option B: continue on failure)
    }
  }

  // Generate ZIP
  if (successCount > 0) {
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    
    let fileName = 'batch_results.zip';
    if (errors.length > 0) {
      fileName = `batch_results_${successCount}_of_${files.length}.zip`;
    }
    
    self.postMessage({
      status: 'DONE',
      blob: zipBlob,
      fileName,
      message: errors.length > 0 ? `Completed ${successCount}/${files.length} files. Errors: ${errors.join('; ')}` : undefined
    });
  } else {
    throw new Error(`All files failed to process. Errors: ${errors.join('; ')}`);
  }
}

self.onmessage = async (e: MessageEvent<WorkerMessage>) => {
  const { action, files, options, batchMode } = e.data;

  try {
    // --- HELPER: Read File as Text ---
    const readAsText = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsText(file);
      });
    };

    // --- HELPER: Read File as ArrayBuffer (For Excel) ---
    const readAsBuffer = (file: File): Promise<ArrayBuffer> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
      });
    };

    for (const file of files || []) {
      if (file.size > MAX_FILE_SIZE) throw new Error(`File exceeds the ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB limit.`);
    }
    if ((files?.length || 0) > 1) {
      const totalSize = (files || []).reduce((sum, file) => sum + file.size, 0);
      if (totalSize > MAX_BATCH_TOTAL_SIZE) {
        throw new Error(`Combined files exceed the ${Math.round(MAX_BATCH_TOTAL_SIZE / 1024 / 1024)}MB multi-file limit.`);
      }
    }
    if (action !== 'MOCK_DATA' && (!files || files.length === 0)) {
      throw new Error('No file supplied.');
    }

    if (action === 'INSPECT_FILE') {
      const file = files?.[0];
      if (!file) throw new Error('No file supplied.');
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        // Do not use `bookProps: true` here: that option intentionally skips
        // loading worksheet data, which made every valid XLSX upload fail
        // while we tried to inspect its first row.
        const workbook = XLSX.read(await readAsBuffer(file), { type: 'array', sheetStubs: true });
        const sheetNames = Array.isArray(workbook.SheetNames) ? workbook.SheetNames : [];
        const sheetName = sheetNames[0];
        const sheet = sheetName ? workbook.Sheets?.[sheetName] : undefined;
        if (!sheetName || !sheet) throw new Error('The Excel workbook contains no readable worksheets.');
        const firstRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, range: 0, blankrows: false });
        self.postMessage({ status: 'INSPECTED', headers: Array.isArray(firstRows[0]) ? firstRows[0].map(String) : [], preview: firstRows.slice(0, 21).map(row => Array.isArray(row) ? row.map(value => String(value ?? '')) : []), sheetNames });
      } else {
        const result = Papa.parse<Row>(await readAsText(file), { header: true, preview: 1 });
        self.postMessage({ status: 'INSPECTED', headers: result.meta.fields || [] });
      }
      return;
    }

    // --- HELPER: Parse Any File to JSON ---
    const parseFile = async (file: File): Promise<{ data: Row[], headers: string[] }> => {
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        const buffer = await readAsBuffer(file);
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetNames = Array.isArray(workbook.SheetNames) ? workbook.SheetNames : [];
        const sheetName = sheetNames[0];
        const sheet = sheetName ? workbook.Sheets?.[sheetName] : undefined;
        if (!sheetName || !sheet) throw new Error('The Excel workbook contains no readable worksheets.');
        const data = XLSX.utils.sheet_to_json<Row>(sheet);
        const headers = data.length > 0 ? Object.keys(data[0]) : [];
        
        // Check for empty file
        if (data.length === 0 && headers.length === 0) {
          throw new Error('File appears to be empty. No data found in the Excel file.');
        }
        
        return { data, headers };
      } else {
        const text = await readAsText(file);
        const result = Papa.parse<Row>(text, { header: true, skipEmptyLines: true });
        if (result.errors.length > 0 && action !== 'REPAIR_CSV') {
          const fatal = result.errors.find((error) => error.code !== 'TooFewFields' && error.code !== 'TooManyFields') || result.errors[0];
          throw new Error(`CSV parse error${typeof fatal.row === 'number' ? ` on row ${fatal.row + 1}` : ''}: ${fatal.message}`);
        }
        const data = result.data;
        const headers = result.meta.fields || [];
        
        // Check for empty file
        if (data.length === 0 && headers.length === 0) {
          throw new Error('File appears to be empty. No data rows found. Please check that your CSV file contains data.');
        }
        
        // Check for file with only headers
        if (data.length === 0 && headers.length > 0) {
          throw new Error('File contains headers but no data rows. Please ensure your CSV file has data.');
        }
        
        return { data, headers };
      }
    };

    if (action === 'ANALYZE_FILE') {
      const { data, headers } = await parseFile(files[0]);
      const columns = headers.map(name => {
        const values = data.map(row => String(row[name] ?? ''));
        const nonEmpty = values.filter(value => value.trim() !== '');
        const numbers = nonEmpty.map(Number).filter(Number.isFinite);
        const frequency = new Map<string, number>();
        nonEmpty.forEach(value => frequency.set(value, (frequency.get(value) || 0) + 1));
        const topValues = Array.from(frequency.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value, count]) => ({ value, count }));
        const type = numbers.length / Math.max(nonEmpty.length, 1) > 0.7 ? 'number' : 'text';
        const numericStats = numbers.reduce((stats, value) => ({ min: Math.min(stats.min, value), max: Math.max(stats.max, value), sum: stats.sum + value }), { min: Infinity, max: -Infinity, sum: 0 });
        return { name, type, totalCount: values.length, uniqueCount: frequency.size, emptyCount: values.length - nonEmpty.length, emptyPercent: Math.round(((values.length - nonEmpty.length) / Math.max(values.length, 1)) * 100), topValues, ...(numbers.length ? { min: numericStats.min, max: numericStats.max, avg: numericStats.sum / numbers.length } : {}) };
      });
      self.postMessage({ status: 'DONE_ANALYSIS', summary: { rowCount: data.length, columnCount: headers.length, fileSize: files[0].size, columns } });
      return;
    }

    // ==========================================
    // ACTION: CSV VIEW / EDIT
    // ==========================================
    if (action === 'CSV_VIEW' || action === 'CSV_EDIT') {
      const { data, headers } = await parseFile(files[0]);
      const output = safeUnparse(data, { columns: headers });
      const suffix = action === 'CSV_EDIT' ? '_edited' : '_view';
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: `${files[0].name.replace(/\.csv$/i, '')}${suffix}.csv` });
      return;
    }

    // ==========================================
    // ACTION: JOIN CSV FILES BY COLUMN
    // ==========================================
    if (action === 'JOIN') {
      if (files.length !== 2) throw new Error('Choose exactly two CSV files to join.');
      const left = await parseFile(files[0]);
      const right = await parseFile(files[1]);
      const leftColumn = String(options?.leftColumn || left.headers[0] || '');
      const rightColumn = String(options?.rightColumn || right.headers[0] || '');
      if (!left.headers.includes(leftColumn) || !right.headers.includes(rightColumn)) throw new Error('Choose a matching column that exists in both files.');
      const joinType = String(options?.joinType || 'left');
      if (!['left', 'inner', 'right', 'full', 'anti'].includes(joinType)) throw new Error('Choose a supported join type.');
      const usedHeaders = new Set(left.headers);
      const rightHeaders = right.headers.map((header) => {
        if (header === rightColumn && header === leftColumn) return header;
        let outputHeader = header;
        let suffix = 2;
        if (usedHeaders.has(outputHeader)) outputHeader = `${header}_right`;
        while (usedHeaders.has(outputHeader)) outputHeader = `${header}_right_${suffix++}`;
        usedHeaders.add(outputHeader);
        return outputHeader;
      });
      const rightIndex = new Map<string, Row[]>();
      right.data.forEach((row) => {
        const key = String(row[rightColumn] ?? '').trim();
        if (!key) return;
        if (!rightIndex.has(key)) rightIndex.set(key, []);
        rightIndex.get(key)!.push(row);
      });
      const rows: Row[] = [];
      const matchedRight = new Set<Row>();
      const emptyRight = Object.fromEntries(rightHeaders.map((header) => [header, '']));
      for (const leftRow of left.data) {
        const key = String(leftRow[leftColumn] ?? '').trim();
        const matches = key ? rightIndex.get(key) || [] : [];
        if (matches.length === 0) {
          if (joinType === 'left' || joinType === 'full' || joinType === 'anti') rows.push({ ...leftRow, ...emptyRight });
          continue;
        }
        if (joinType === 'anti') continue;
        matches.forEach((rightRow) => {
          matchedRight.add(rightRow);
          const merged: Row = { ...leftRow };
          right.headers.forEach((header, index) => {
            if (header === rightColumn && header === leftColumn) return;
            merged[rightHeaders[index]] = rightRow[header] ?? '';
          });
          rows.push(merged);
        });
      }
      if (joinType === 'right' || joinType === 'full') {
        right.data.forEach((rightRow) => {
          if (matchedRight.has(rightRow)) return;
          const row: Row = { ...Object.fromEntries(left.headers.map((header) => [header, ''])) };
          row[leftColumn] = rightRow[rightColumn] ?? '';
          right.headers.forEach((header, index) => {
            if (header === rightColumn && header === leftColumn) return;
            row[rightHeaders[index]] = rightRow[header] ?? '';
          });
          rows.push(row);
        });
      }
      const headers = Array.from(new Set([...left.headers, ...rightHeaders]));
      self.postMessage({ status: 'PROGRESS', progress: 75, message: `${rows.length} joined rows created.` });
      const output = safeUnparse(rows, { columns: headers });
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'joined.csv', message: `${rows.length} joined rows created.` });
      return;
    }

    // ==========================================
    // ACTION: CSV DIAGNOSTIC / VALIDATOR
    // ==========================================
    if (action === 'CSV_DIAGNOSTIC') {
      const file = files[0];
      const text = await readAsText(file);
      const withoutBom = text.replace(/^\uFEFF/, '');
      const sampleLines = withoutBom.split(/\r?\n/).filter((line) => line.length > 0).slice(0, 20);
      const candidates = [',', '\t', ';', '|'];
      const delimiterScores = candidates.map((delimiter) => ({ delimiter, score: sampleLines.reduce((sum, line) => sum + (line.split(delimiter).length - 1), 0) }));
      const delimiter = delimiterScores.sort((a, b) => b.score - a.score)[0]?.delimiter || ',';
      const parsed = Papa.parse<string[]>(withoutBom, { delimiter, skipEmptyLines: false });
      const rows = parsed.data as string[][];
      const header = rows[0] || [];
      const widths = rows.slice(1).map((row) => row.length);
      const mismatchedRows = widths.reduce((count, width) => count + (width !== header.length ? 1 : 0), 0);
      const normalizedHeaders = header.map((value) => String(value ?? '').trim());
      const duplicateHeaders = normalizedHeaders.filter((name, index) => name && normalizedHeaders.indexOf(name) !== index);
      const emptyHeaders = normalizedHeaders.filter((name) => !name).length;
      const dataRows = rows.slice(1).filter((row) => row.some((value) => String(value ?? '').trim() !== ''));
      const columns = header.map((name, index) => {
        const values = dataRows.map((row) => String(row[index] ?? '').trim()).filter(Boolean);
        const numbers = values.filter((value) => value !== '' && Number.isFinite(Number(value)));
        const dates = values.filter((value) => !Number.isNaN(Date.parse(value)));
        const type = values.length === 0 ? 'empty' : numbers.length / values.length > 0.9 ? 'number' : dates.length / values.length > 0.9 ? 'date' : 'text';
        return { name: String(name ?? ''), type, emptyCount: dataRows.length - values.length, uniqueCount: new Set(values).size };
      });
      const report = {
        fileName: file.name,
        fileSize: file.size,
        encoding: text.startsWith('\uFEFF') ? 'UTF-8 with BOM' : 'UTF-8 or compatible text',
        delimiter: delimiter === '\t' ? 'tab' : delimiter,
        lineEnding: text.includes('\r\n') ? 'CRLF' : text.includes('\r') ? 'CR' : 'LF',
        rowCount: dataRows.length,
        columnCount: header.length,
        duplicateHeaders: Array.from(new Set(duplicateHeaders)),
        emptyHeaders,
        mismatchedRows,
        parserErrors: parsed.errors,
        columns,
        recommendations: [
          ...(mismatchedRows ? ['Repair rows with inconsistent column counts.'] : []),
          ...(duplicateHeaders.length ? ['Rename duplicate headers before importing.'] : []),
          ...(emptyHeaders ? ['Add names to empty header cells.'] : []),
          ...(!text.startsWith('\uFEFF') ? [] : ['Remove the UTF-8 BOM only if your target system cannot read it.']),
        ],
      };
      self.postMessage({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'csv-diagnostic.json', message: `${report.rowCount} rows, ${report.columnCount} columns, ${report.mismatchedRows} malformed row(s).` });
      return;
    }

    // ==========================================
    // ACTION: CSV SCHEMA / FORMULA / DELIMITER UTILITIES
    // ==========================================
    if (action === 'CSV_TO_SCHEMA') {
      const { data, headers } = await parseFile(files[0]);
      const inferType = (values: unknown[]): string => {
        const present = values.map((value) => String(value ?? '').trim()).filter(Boolean);
        if (!present.length) return 'string';
        if (present.every((value) => /^(true|false)$/i.test(value))) return 'boolean';
        if (present.every((value) => Number.isFinite(Number(value)))) return 'number';
        if (present.every((value) => !Number.isNaN(Date.parse(value)) && /[-/:]/.test(value))) return 'string';
        return 'string';
      };
      const properties = Object.fromEntries(headers.map((header) => [header, {
        type: inferType(data.map((row) => row[header])),
        description: `Values from the ${header} CSV column`,
      }]));
      const required = headers.filter((header) => data.length > 0 && data.every((row) => String(row[header] ?? '').trim() !== ''));
      const schema = {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        title: files[0].name.replace(/\.[^/.]+$/, ''),
        type: 'array',
        items: { type: 'object', properties, required, additionalProperties: false },
      };
      self.postMessage({ status: 'DONE', blob: new Blob([JSON.stringify(schema, null, 2)], { type: 'application/schema+json' }), fileName: 'csv-schema.json' });
      return;
    }
    if (action === 'FORMULA_SCAN') {
      const { data, headers } = await parseFile(files[0]);
      const findings: Row[] = [];
      data.forEach((row, rowIndex) => headers.forEach((header) => {
        const value = String(row[header] ?? '');
        if (/^[\t\r\n ]*[=+@-]/.test(value) && !/^[+-]?\d+(?:\.\d+)?$/.test(value.trim())) {
          findings.push({ row: rowIndex + 2, column: header, value, reason: 'Formula-like input may execute when opened in a spreadsheet.' });
        }
      }));
      const output = safeUnparse(findings, { columns: ['row', 'column', 'value', 'reason'] });
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'formula-scan.csv', message: `${findings.length} formula-like value(s) found.` });
      return;
    }
    if (action === 'CSV_REDELIMITER') {
      const text = await readAsText(files[0]);
      const inputDelimiter = String(options?.inputDelimiter || 'auto');
      const outputDelimiter = String(options?.outputDelimiter || ',');
      const candidates = [',', '\t', ';', '|'];
      const sample = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).slice(0, 20);
      const detected = candidates.map((delimiter) => ({ delimiter, score: sample.reduce((sum, line) => sum + (line.split(delimiter).length - 1), 0) })).sort((a, b) => b.score - a.score)[0]?.delimiter || ',';
      const delimiter = inputDelimiter === 'auto' ? detected : inputDelimiter;
      if (!candidates.includes(outputDelimiter)) throw new Error('Choose a supported output delimiter.');
      const parsed = Papa.parse(text.replace(/^\uFEFF/, ''), { delimiter, skipEmptyLines: true });
      if (parsed.errors.length) throw new Error(`Could not parse CSV with the selected delimiter: ${parsed.errors[0].message}`);
      const output = safeUnparse(parsed.data as unknown[][], { delimiter: outputDelimiter });
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'converted-delimiter.csv' });
      return;
    }
    if (action === 'CSV_STATS') {
      const file = files[0];
      const { data, headers } = await parseFile(file);
      const report = { fileName: file.name, fileSize: file.size, rowCount: data.length, columnCount: headers.length, headers };
      self.postMessage({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'csv-stats.json' });
      return;
    }
    if (action === 'CSV_UNIQUE_VALUES') {
      const { data, headers } = await parseFile(files[0]);
      const column = String(options?.column || headers[0] || '');
      if (!headers.includes(column)) throw new Error('Choose a column that exists in the CSV.');
      const values = Array.from(new Set(data.map((row) => String(row[column] ?? '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
      const output = safeUnparse(values.map((value) => ({ value })), { columns: ['value'] });
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'text/csv' }), fileName: 'unique-values.csv', message: `${values.length} unique value(s) extracted.` });
      return;
    }
    if (action === 'CSV_FIX_HEADERS') {
      const { data, headers } = await parseFile(files[0]);
      const used = new Map<string, number>();
      const normalizedHeaders = headers.map((header, index) => {
        const base = String(header || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `column_${index + 1}`;
        const count = (used.get(base) || 0) + 1;
        used.set(base, count);
        return count === 1 ? base : `${base}_${count}`;
      });
      const rows = data.map((row) => Object.fromEntries(headers.map((header, index) => [normalizedHeaders[index], row[header] ?? ''])));
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: normalizedHeaders })], { type: 'text/csv' }), fileName: 'headers-fixed.csv' });
      return;
    }
    if (action === 'CSV_DUPLICATE_COLUMNS') {
      const text = (await readAsText(files[0])).replace(/^\uFEFF/, '');
      const firstRow = Papa.parse<string[]>(text, { preview: 1, skipEmptyLines: false });
      if (firstRow.errors.length) throw new Error(`Could not read the CSV header: ${firstRow.errors[0].message}`);
      const headers = (firstRow.data[0] || []).map((header) => String(header ?? ''));
      const normalized = headers.map((header) => String(header ?? '').trim().toLowerCase());
      const duplicateHeaders = Array.from(new Set(normalized.filter((header, index) => header && normalized.indexOf(header) !== index)));
      const report = { duplicateHeaders, emptyHeaderCount: normalized.filter(Boolean).length === normalized.length ? 0 : normalized.filter((header) => !header).length, columnCount: headers.length, headers };
      self.postMessage({ status: 'DONE', blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), fileName: 'duplicate-columns.json', message: `${duplicateHeaders.length} duplicate header name(s) found.` });
      return;
    }

    // ==========================================
    // ACTION: CSV / VCARD
    // ==========================================
    if (action === 'CSV_TO_VCF') {
      const { data, headers } = await parseFile(files[0]);
      const contactMapping = (options?.contactMapping || {}) as Record<string, unknown>;
      const findColumn = (field: string): string | undefined => {
        if (Object.prototype.hasOwnProperty.call(contactMapping, field)) {
          const explicit = String(contactMapping[field] || '');
          return explicit && headers.includes(explicit) ? explicit : undefined;
        }
        const wanted = VCARD_ALIASES[field as keyof typeof VCARD_ALIASES] || [];
        return headers.find((header) => wanted.includes(normalizeContactHeader(header)));
      };
      const read = (row: Row, field: string): string => {
        const column = findColumn(field);
        return column ? String(row[column] ?? '').trim() : '';
      };
      const splitValues = (value: string) => value.split(/[;,|]/).map((part) => part.trim()).filter(Boolean);
      const version = options?.vcardVersion === '4.0' ? '4.0' : '3.0';
      const phoneType = ['CELL', 'WORK', 'HOME', 'VOICE'].includes(String(options?.phoneType || '').toUpperCase()) ? String(options.phoneType).toUpperCase() : 'CELL';
      const cards = data.map((row, index) => {
        const first = read(row, 'firstName');
        const last = read(row, 'lastName');
        const name = read(row, 'fullName') || `${first} ${last}`.trim() || `Contact ${index + 1}`;
        const address = [read(row, 'street'), read(row, 'city'), read(row, 'region'), read(row, 'postalCode'), read(row, 'country')];
        const lines = ['BEGIN:VCARD', `VERSION:${version}`, `FN:${escapeVCard(name)}`, `N:${escapeVCard(last)};${escapeVCard(first)};;;`];
        splitValues(read(row, 'email')).forEach((email) => lines.push(`EMAIL:${escapeVCard(email)}`));
        splitValues(read(row, 'phone')).forEach((phone) => lines.push(`TEL;TYPE=${version === '4.0' ? phoneType.toLowerCase() : phoneType}:${escapeVCard(phone)}`));
        const organization = read(row, 'organization'); if (organization) lines.push(`ORG:${escapeVCard(organization)}`);
        const title = read(row, 'title'); if (title) lines.push(`TITLE:${escapeVCard(title)}`);
        if (address.some(Boolean)) lines.push(`ADR;TYPE=HOME:;;${address.map(escapeVCard).join(';')}`);
        const note = read(row, 'note'); if (note) lines.push(`NOTE:${escapeVCard(note)}`);
        lines.push('END:VCARD');
        return lines.join('\r\n');
      }).join('\r\n');
      self.postMessage({ status: 'DONE', blob: new Blob([`${cards}\r\n`], { type: 'text/vcard' }), fileName: 'contacts.vcf', message: `${data.length} contact(s) exported using vCard ${version}.` });
      return;
    }
    if (action === 'VCF_TO_CSV') {
      const rows = parseVCard(await readAsText(files[0]));
      if (rows.length === 0) throw new Error('The vCard file contains no readable contacts.');
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'contacts.csv' });
      return;
    }

    // ==========================================
    // ACTION: CSV / NDJSON
    // ==========================================
    if (action === 'CSV_TO_NDJSON') {
      const { data } = await parseFile(files[0]);
      const output = data.map((row) => JSON.stringify(row)).join('\n');
      self.postMessage({ status: 'DONE', blob: new Blob([`${output}\n`], { type: 'application/x-ndjson' }), fileName: 'data.ndjson' });
      return;
    }
    if (action === 'NDJSON_TO_CSV') {
      const lines = (await readAsText(files[0])).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      if (lines.length === 0) throw new Error('The NDJSON file contains no records.');
      const rows = lines.map((line, index) => {
        try { return flattenObject(JSON.parse(line)); } catch { throw new Error(`Invalid JSON on line ${index + 1}.`); }
      });
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'data.csv' });
      return;
    }

    // ==========================================
    // ACTION: CSV / GEOJSON
    // ==========================================
    if (action === 'CSV_TO_GEOJSON') {
      const { data } = await parseFile(files[0]);
      const keys = Object.keys(data[0] || {});
      const normalize = (key: string) => key.toLowerCase().replace(/[^a-z]/g, '');
      const latColumn = String(options?.latitudeColumn || keys.find((key) => ['lat', 'latitude', 'y'].includes(normalize(key))) || '');
      const lonColumn = String(options?.longitudeColumn || keys.find((key) => ['lon', 'lng', 'longitude', 'x'].includes(normalize(key))) || '');
      if (!latColumn || !lonColumn) throw new Error('Could not detect latitude and longitude columns.');
      const features = data.map((row) => {
        const latitude = Number(row[latColumn]); const longitude = Number(row[lonColumn]);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
        return { type: 'Feature', geometry: { type: 'Point', coordinates: [longitude, latitude] }, properties: Object.fromEntries(Object.entries(row).filter(([key]) => key !== latColumn && key !== lonColumn)) };
      }).filter(Boolean);
      if (features.length === 0) throw new Error('No rows contained valid latitude and longitude coordinates.');
      self.postMessage({ status: 'DONE', blob: new Blob([JSON.stringify({ type: 'FeatureCollection', features }, null, 2)], { type: 'application/geo+json' }), fileName: 'data.geojson', message: `${features.length} point features created.` });
      return;
    }
    if (action === 'GEOJSON_TO_CSV') {
      const parsed = JSON.parse(await readAsText(files[0]));
      const features = parsed.type === 'FeatureCollection' ? parsed.features : parsed.type === 'Feature' ? [parsed] : [];
      if (!features.length) throw new Error('The GeoJSON file contains no features.');
      const rows: Row[] = features.map((feature: any) => {
        const coordinates = feature.geometry?.coordinates;
        const point = feature.geometry?.type === 'Point' && Array.isArray(coordinates) ? { longitude: coordinates[0], latitude: coordinates[1] } : {};
        return { ...flattenObject(feature.properties || {}), ...point };
      });
      const headers: string[] = Array.from(new Set(rows.flatMap((row: Row) => Object.keys(row))));
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'data.csv' });
      return;
    }

    // ==========================================
    // ACTION: CSV / ICS
    // ==========================================
    if (action === 'CSV_TO_ICS') {
      const { data } = await parseFile(files[0]);
      const keys = Object.keys(data[0] || []);
      const findColumn = (names: string[]) => keys.find((key) => names.includes(key.toLowerCase().replace(/[^a-z]/g, '')));
      const summaryColumn = String(options?.summaryColumn || findColumn(['summary', 'subject', 'title', 'event']) || keys[0] || '');
      const startColumn = String(options?.startColumn || findColumn(['start', 'startdate', 'startdatetime', 'date']) || '');
      const endColumn = String(options?.endColumn || findColumn(['end', 'enddate', 'enddatetime']) || '');
      if (!startColumn) throw new Error('Choose or provide a start/date column for calendar events.');
      const invalidStart = data.findIndex((row) => Number.isNaN(Date.parse(String(row[startColumn] ?? ''))));
      if (invalidStart >= 0) throw new Error(`Invalid or empty event start date on CSV row ${invalidStart + 2}.`);
      const invalidEnd = endColumn ? data.findIndex((row) => String(row[endColumn] ?? '').trim() !== '' && Number.isNaN(Date.parse(String(row[endColumn])))) : -1;
      if (invalidEnd >= 0) throw new Error(`Invalid event end date on CSV row ${invalidEnd + 2}.`);
      const reversedRange = endColumn ? data.findIndex((row) => String(row[endColumn] ?? '').trim() !== '' && Date.parse(String(row[endColumn])) < Date.parse(String(row[startColumn]))) : -1;
      if (reversedRange >= 0) throw new Error(`Event end date is before its start date on CSV row ${reversedRange + 2}.`);
      const events = data.map((row, index) => ['BEGIN:VEVENT', `UID:${index + 1}-${Date.now()}@happycsv.com`, `DTSTAMP:${toIcsDate(new Date().toISOString())}`, `DTSTART:${toIcsDate(row[startColumn])}`, endColumn && row[endColumn] ? `DTEND:${toIcsDate(row[endColumn])}` : '', `SUMMARY:${escapeIcs(row[summaryColumn] || `Event ${index + 1}`)}`, options?.descriptionColumn && row[options.descriptionColumn] ? `DESCRIPTION:${escapeIcs(row[options.descriptionColumn])}` : '', options?.locationColumn && row[options.locationColumn] ? `LOCATION:${escapeIcs(row[options.locationColumn])}` : '', 'END:VEVENT'].filter(Boolean).join('\r\n')).join('\r\n');
      self.postMessage({ status: 'DONE', blob: new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//HappyCSV//Calendar Export//EN\r\n${events}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), fileName: 'events.ics' });
      return;
    }
    if (action === 'ICS_TO_CSV') {
      const rows = parseIcs(await readAsText(files[0]));
      if (rows.length === 0) throw new Error('The calendar file contains no readable events.');
      const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'events.csv' });
      return;
    }

    // ==========================================
    // ACTION: CSV TO SQLITE IMPORT SCRIPT
    // ==========================================
    if (action === 'CSV_TO_PARQUET') {
      const [{ tableFromJSON, tableToIPC }, parquet] = await Promise.all([
        import('apache-arrow'),
        import('parquet-wasm/bundler'),
      ]);
      const { data } = await parseFile(files[0]);
      const arrowTable = tableFromJSON(data as Record<string, unknown>[]);
      const wasmTable = parquet.Table.fromIPCStream(tableToIPC(arrowTable, 'stream'));
      const parquetBytes = parquet.writeParquet(wasmTable);
      const parquetBuffer = new Uint8Array(parquetBytes).slice().buffer as ArrayBuffer;
      self.postMessage({ status: 'DONE', blob: new Blob([parquetBuffer], { type: 'application/vnd.apache.parquet' }), fileName: 'data.parquet' });
      return;
    }
    if (action === 'PARQUET_TO_CSV') {
      const [{ tableFromIPC }, parquet] = await Promise.all([
        import('apache-arrow'),
        import('parquet-wasm/bundler'),
      ]);
      const parquetBytes = new Uint8Array(await files[0].arrayBuffer());
      const wasmTable = parquet.readParquet(parquetBytes);
      const arrowTable = tableFromIPC(wasmTable.intoIPCStream());
      const rows = arrowTable.toArray().map((row) => ({ ...row } as Row));
      const headers = arrowTable.schema.fields.map((field) => field.name);
      self.postMessage({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'data.csv' });
      return;
    }

    if (action === 'CSV_TO_SQLITE') {
      const { data, headers } = await parseFile(files[0]);
      const tableName = String(options?.tableName || 'data');
      const dialect: SqlDialect = 'sqlite';
      const safeTable = quoteSqlIdentifier(tableName, dialect);
      const columnDefinitions = headers.map((header) => `${quoteSqlIdentifier(header, dialect)} ${data.every((row) => row[header] === '' || Number.isFinite(Number(row[header]))) ? 'REAL' : 'TEXT'}`).join(', ');
      const statements = data.map((row) => `INSERT INTO ${safeTable} (${headers.map((header) => quoteSqlIdentifier(header, dialect)).join(', ')}) VALUES (${headers.map((header) => escapeSqlValue(row[header], dialect)).join(', ')});`).join('\n');
      const output = `-- Generated by HappyCSV\nCREATE TABLE IF NOT EXISTS ${safeTable} (${columnDefinitions});\n\n${statements}\n`;
      self.postMessage({ status: 'DONE', blob: new Blob([output], { type: 'application/sql' }), fileName: `${tableName.replace(/[^A-Za-z0-9_-]/g, '_')}.sql` });
      return;
    }

    // ==========================================
    // ACTION: MERGE CSVs
    // ==========================================
    if (action === 'MERGE') {
      const parsed = [] as Array<{ data: Row[]; headers: string[] }>;
      for (let i = 0; i < files.length; i++) {
        parsed.push(await parseFile(files[i]));
        self.postMessage({ status: 'PROGRESS', progress: Math.round(((i + 1) / files.length) * 80) });
      }
      const headers = Array.from(new Set(parsed.flatMap(item => item.headers)));
      const rows = parsed.flatMap(item => item.data.map(row => {
        const normalized: Row = {};
        headers.forEach(header => { normalized[header] = row[header] ?? ''; });
        return normalized;
      }));
      self.postMessage({ status: 'PROGRESS', progress: 90, message: 'Writing merged output…' });
      const output = safeUnparse(rows, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'happy_merged.csv', message: `${rows.length} merged rows.` });
    }

    // ==========================================
    // ACTION: SPLIT ROWS
    // ==========================================
    else if (action === 'SPLIT_ROWS') {
      const rowsPerFile = options?.rowsPerFile || 1000;
      
      // Validate rowsPerFile
      if (!rowsPerFile || rowsPerFile < 1 || rowsPerFile > 1000000) {
        throw new Error('Rows per file must be between 1 and 1,000,000');
      }
      
      const file = files[0];
      const zip = new JSZip();
      
      let headers: string[] = [];
      let currentChunk: Row[] = [];
      let fileCounter = 1;
      let totalRows = 0;
      
      // First pass: count total rows for accurate progress
      let totalRowCount = 0;
      await new Promise<void>((resolve) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          step: () => {
            totalRowCount++;
          },
          complete: () => resolve()
        });
      });
      
      // Second pass: process and split
      await new Promise<void>((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          step: (results, parser) => {
            if (headers.length === 0) {
              headers = results.meta.fields || [];
            }
            
            const row = results.data as Row;
            currentChunk.push(row);
            totalRows++;
            
            // When chunk is full, add to ZIP
            if (currentChunk.length >= rowsPerFile) {
              const csv = safeUnparse(currentChunk, { columns: headers });
              zip.file(`split_part_${fileCounter}.csv`, csv);
              fileCounter++;
              currentChunk = []; // Reset chunk
            }
            
            // Report progress based on actual row count
            if (totalRows % 100 === 0 && totalRowCount > 0) {
              const progress = Math.min(95, Math.round((totalRows / totalRowCount) * 100));
              self.postMessage({ status: 'PROGRESS', progress });
            }
          },
          complete: () => {
            // Add remaining rows as final file
            if (currentChunk.length > 0) {
              const csv = safeUnparse(currentChunk, { columns: headers });
              zip.file(`split_part_${fileCounter}.csv`, csv);
            }
            resolve();
          },
          error: (err) => {
            reject(err);
          }
        });
      });

      const content = await zip.generateAsync({ type: "blob" });
      self.postMessage({ status: 'DONE', blob: content, fileName: 'split_files.zip' });
    }

    // ==========================================
    // ACTION: SPLIT BY COLUMN
    // ==========================================
    else if (action === 'SPLIT_COLUMN') {
      const column = options?.column;
      if (!column) throw new Error("Column name is required for splitting.");

      const { data, headers } = await parseFile(files[0]);
      if (!headers.includes(column)) throw new Error(`Column "${column}" was not found in the file.`);
      const grouped = groupBy(data, column);
      const zip = new JSZip();
      const usedNames = new Set<string>();

      for (const [key, group] of Object.entries(grouped)) {
        const baseKey = key.trim() ? key.replace(/[^a-z0-9_-]/gi, '_') : 'empty';
        let safeKey = baseKey;
        let suffix = 2;
        while (usedNames.has(safeKey)) safeKey = `${baseKey}_${suffix++}`;
        usedNames.add(safeKey);
        const csv = safeUnparse(group, { columns: headers });
        zip.file(`${safeKey}.csv`, csv);
      }

      const content = await zip.generateAsync({ type: "blob" });
      self.postMessage({ status: 'DONE', blob: content, fileName: 'split_by_column.zip' });
    }

    // ==========================================
    // ACTION: COMPARE FILES
    // ==========================================
    else if (action === 'COMPARE') {
      if (files.length < 2) throw new Error("Two files are required for comparison.");
      
      const fileA = await parseFile(files[0]);
      const fileB = await parseFile(files[1]);

      // Normalize column order for both files to ensure accurate comparison
      // Sort headers alphabetically to match
      const normalizedHeaders = Array.from(new Set([...fileA.headers, ...fileB.headers])).sort();
      
      // Normalize rows: reorder columns to match normalized header order
      const normalizeRow = (row: Row, originalHeaders: string[]) => {
        const normalized: Row = {};
        normalizedHeaders.forEach(header => {
          normalized[header] = row[header] ?? '';
        });
        return normalized;
      };

      const normalizedA = fileA.data.map(r => normalizeRow(r, fileA.headers));
      const normalizedB = fileB.data.map(r => normalizeRow(r, fileB.headers));

      // Simple comparison: Find rows in A not in B, and B not in A
      // Use normalized rows for comparison
      const countsA = new Map<string, number>();
      const countsB = new Map<string, number>();
      normalizedA.forEach(r => countsA.set(JSON.stringify(r), (countsA.get(JSON.stringify(r)) || 0) + 1));
      normalizedB.forEach(r => countsB.set(JSON.stringify(r), (countsB.get(JSON.stringify(r)) || 0) + 1));
      const onlyInA = normalizedA.filter(r => {
        const key = JSON.stringify(r); const remaining = countsB.get(key) || 0;
        if (remaining > 0) { countsB.set(key, remaining - 1); return false; }
        return true;
      });
      const remainingA = new Map<string, number>();
      normalizedA.forEach(r => remainingA.set(JSON.stringify(r), (remainingA.get(JSON.stringify(r)) || 0) + 1));
      const onlyInB = normalizedB.filter(r => {
        const key = JSON.stringify(r); const remaining = remainingA.get(key) || 0;
        if (remaining > 0) { remainingA.set(key, remaining - 1); return false; }
        return true;
      });

      // Create a combined report with normalized headers
      const report = [
        ...onlyInA.map(r => ({ ...r, _SOURCE: files[0].name, _STATUS: 'Unique to File A' })),
        ...onlyInB.map(r => ({ ...r, _SOURCE: files[1].name, _STATUS: 'Unique to File B' }))
      ];

      const output = safeUnparse(report, { columns: [...normalizedHeaders, '_SOURCE', '_STATUS'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'comparison_report.csv' });
    }

    // ==========================================
    // ACTION: JSON TO CSV
    // ==========================================
    else if (action === 'JSON_TO_CSV') {
      const arrayHandling = coerceArrayHandling(options?.arrayHandling);
      const transformRows = (value: unknown): Row[] => applyArrayHandling(normalizeJsonRows(value), arrayHandling);
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const text = await readAsText(file);
          let jsonData;
          try {
            jsonData = JSON.parse(text);
          } catch (e) {
            throw new Error("Invalid JSON file.");
          }
          const output = safeUnparse(transformRows(jsonData));
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'converted.csv' };
        });
      } else {
        self.postMessage({ status: 'PROGRESS', progress: 30, message: 'Parsing JSON…' });
        const text = await readAsText(files[0]);
        let jsonData;
        try {
          jsonData = JSON.parse(text);
        } catch (e) {
          throw new Error("Invalid JSON file.");
        }
        const rows = transformRows(jsonData);
        self.postMessage({ status: 'PROGRESS', progress: 70, message: `Building CSV from ${rows.length} row(s)…` });
        const output = safeUnparse(rows);
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv', message: `${rows.length} row(s) converted.` });
      }
    }

    // ==========================================
    // ACTION: CSV TO JSON
    // ==========================================
    else if (action === 'CSV_TO_JSON') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data } = await parseFile(file);
          const jsonStr = JSON.stringify(data, null, 2);
          const blob = new Blob([jsonStr], { type: 'application/json' });
          return { blob, fileName: 'converted.json' };
        });
      } else {
        const { data } = await parseFile(files[0]);
        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        self.postMessage({ status: 'DONE', blob, fileName: 'converted.json' });
      }
    }

    // ==========================================
    // ACTION: CSV TO SQL
    // ==========================================
    else if (action === 'CSV_TO_SQL') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const dialect = getSqlDialect(options?.dialect);
          const tableName = options?.tableName || 'my_table';
          const safeTableName = quoteSqlIdentifier(tableName, dialect);
          const safeHeaders = headers.map((header) => quoteSqlIdentifier(header, dialect)); const statements = data.map(row => {
            const values = headers.map(h => escapeSqlValue(row[h], dialect));
            return `INSERT INTO ${safeTableName} (${safeHeaders.join(', ')}) VALUES (${values.join(', ')});`;
          });
          const output = statements.join('\n');
          const blob = new Blob([output], { type: 'text/sql' });
          return { blob, fileName: 'data.sql' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const dialect = getSqlDialect(options?.dialect);
        const tableName = options?.tableName || 'my_table';
        const safeTableName = quoteSqlIdentifier(tableName, dialect);
        const safeHeaders = headers.map((header) => quoteSqlIdentifier(header, dialect));
        const statements = data.map(row => {
          const values = headers.map(h => escapeSqlValue(row[h], dialect));
          return `INSERT INTO ${safeTableName} (${safeHeaders.join(', ')}) VALUES (${values.join(', ')});`;
        });

        const output = statements.join('\n');
        const blob = new Blob([output], { type: 'text/sql' });
        self.postMessage({ status: 'DONE', blob, fileName: 'data.sql' });
      }
    }

    // ==========================================
    // ACTION: FIND & REPLACE
    // ==========================================
    else if (action === 'FIND_REPLACE') {
      const { findText, replaceText } = options || {};
      if (!findText) throw new Error("Find text is required.");

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const newRow: Row = {};
                
                for (const key in row) {
                  let val = row[key];
                  if (typeof val === 'string') {
                    val = val.split(findText).join(replaceText || '');
                  }
                  newRow[key] = val;
                }
                
                const csv = safeUnparse([newRow], { header: false, columns: headers });
                chunks.push(csv + '\n');
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'replaced.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        let processedRows = 0;
        let totalRowCount = 0;
        
        // First pass: count total rows for accurate progress
        await new Promise<void>((resolve) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: () => {
              totalRowCount++;
            },
            complete: () => resolve()
          });
        });
        
        // Second pass: stream process
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                // Add header row
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              // Process row
              const row = results.data as Row;
              const newRow: Row = {};
              
              for (const key in row) {
                let val = row[key];
                if (typeof val === 'string') {
                  val = val.split(findText).join(replaceText || '');
                }
                newRow[key] = val;
              }
              
              // Convert row to CSV and add to chunks
              const csv = safeUnparse([newRow], {
                header: false, 
                columns: headers 
              });
              chunks.push(csv + '\n');
              
              // Report progress based on actual row count
              processedRows++;
              if (processedRows % 100 === 0 && totalRowCount > 0) {
                const progress = Math.min(95, Math.round((processedRows / totalRowCount) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => {
              resolve();
            },
            error: (err) => {
              reject(err);
            }
          });
        });

        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'replaced.csv' });
      }
    }

    // ==========================================
    // ACTION: CASE CONVERTER
    // ==========================================
    else if (action === 'CASE_CONVERT') {
      const { caseType } = options || {};
      const toTitleCase = (str: string) => {
        return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
      };

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const newRow: Row = {};
                
                for (const key in row) {
                  let val = row[key];
                  if (typeof val === 'string') {
                    if (caseType === 'upper') val = val.toUpperCase();
                    else if (caseType === 'lower') val = val.toLowerCase();
                    else if (caseType === 'title') val = toTitleCase(val);
                  }
                  newRow[key] = val;
                }
                
                const csv = safeUnparse([newRow], { header: false, columns: headers });
                chunks.push(csv + '\n');
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'case_converted.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        let totalRows = 0;

        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              const newRow: Row = {};
              
              for (const key in row) {
                let val = row[key];
                if (typeof val === 'string') {
                  if (caseType === 'upper') val = val.toUpperCase();
                  else if (caseType === 'lower') val = val.toLowerCase();
                  else if (caseType === 'title') val = toTitleCase(val);
                }
                newRow[key] = val;
              }
              
              const csv = safeUnparse([newRow], { header: false, columns: headers });
              chunks.push(csv + '\n');
              
              totalRows++;
              if (totalRows % 1000 === 0) {
                const progress = Math.min(90, Math.round((totalRows / Math.floor(file.size / 100)) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => resolve(),
            error: (err) => reject(err)
          });
        });

        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'case_converted.csv' });
      }
    }
    // ==========================================
    // ACTION: TRIM WHITESPACE
    // ==========================================
    else if (action === 'TRIM_WHITESPACE') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const newRow: Row = {};
                
                for (const key in row) {
                  let val = row[key];
                  if (typeof val === 'string') {
                    val = val.trim();
                  }
                  newRow[key] = val;
                }
                
                const csv = safeUnparse([newRow], { header: false, columns: headers });
                chunks.push(csv + '\n');
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'trimmed.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        let totalRows = 0;
        
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              const newRow: Row = {};
              
              for (const key in row) {
                let val = row[key];
                if (typeof val === 'string') {
                  val = val.trim();
                }
                newRow[key] = val;
              }
              
              const csv = safeUnparse([newRow], { header: false, columns: headers });
              chunks.push(csv + '\n');
              
              totalRows++;
              if (totalRows % 1000 === 0) {
                const progress = Math.min(90, Math.round((totalRows / Math.floor(file.size / 100)) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => resolve(),
            error: (err) => reject(err)
          });
        });
        
        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'trimmed.csv' });
      }
    }

    // ==========================================
    // ACTION: STANDARDIZE DATES
    // ==========================================
    else if (action === 'STANDARDIZE_DATES') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const newRow: Row = {};
                
                for (const key in row) {
                  let val = row[key];
                  val = standardizeDateValue(val);
                  newRow[key] = val;
                }
                
                const csv = safeUnparse([newRow], { header: false, columns: headers });
                chunks.push(csv + '\n');
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'dates_standardized.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        let totalRows = 0;
        
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              const newRow: Row = {};
              
              for (const key in row) {
                let val = row[key];
                val = standardizeDateValue(val);
                newRow[key] = val;
              }
              
              const csv = safeUnparse([newRow], { header: false, columns: headers });
              chunks.push(csv + '\n');
              
              totalRows++;
              if (totalRows % 1000 === 0) {
                const progress = Math.min(90, Math.round((totalRows / Math.floor(file.size / 100)) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => resolve(),
            error: (err) => reject(err)
          });
        });
  
        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'dates_standardized.csv' });
      }
    }

    // ==========================================
    // ACTION: COLUMN MANAGER
    // ==========================================
    else if (action === 'COLUMN_MANAGER') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const { columnsToKeep, columnRenames, columnOrder, newColumnOrder } = options || {};
          
          let finalHeaders = headers;
          
          if (columnsToKeep && Array.isArray(columnsToKeep) && columnsToKeep.length > 0) {
            finalHeaders = columnsToKeep;
          }
          
          const renameMap: Record<string, string> = columnRenames || {};
          const renamedHeaders = new Map(finalHeaders.map(h => [h, renameMap[h] || h]));
          finalHeaders = finalHeaders.map(h => renamedHeaders.get(h)!);
          
          const effectiveOrder = newColumnOrder || columnOrder;
          if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
            const requested = effectiveOrder.map((col: string) => renamedHeaders.get(col) || col);
            finalHeaders = requested.filter((col: string) => finalHeaders.includes(col));
          }
          
          const processed = data.map(row => {
            const newRow: Row = {};
            finalHeaders.forEach(header => {
              const originalHeader = Array.from(renamedHeaders.entries()).find(([, renamed]) => renamed === header)?.[0] || header;
              newRow[header] = row[originalHeader] ?? row[header] ?? '';
            });
            return newRow;
          });

          const output = safeUnparse(processed, { columns: finalHeaders });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'columns_managed.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const { columnsToKeep, columnRenames, columnOrder, newColumnOrder } = options || {};
        
        let finalHeaders = headers;
        
        // Step 1: Filter columns if columnsToKeep is specified
        if (columnsToKeep && Array.isArray(columnsToKeep) && columnsToKeep.length > 0) {
          finalHeaders = columnsToKeep;
        }
        
        // Step 2: Apply renames if specified
        const renameMap: Record<string, string> = columnRenames || {};
        const renamedHeaders = new Map(finalHeaders.map(h => [h, renameMap[h] || h]));
        finalHeaders = finalHeaders.map(h => renamedHeaders.get(h)!);
        
        // Step 3: Apply custom order if specified
        const effectiveOrder = newColumnOrder || columnOrder;
        if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
          // Reorder based on effectiveOrder, keeping only those specified
          finalHeaders = effectiveOrder.map((col: string) => renamedHeaders.get(col) || col).filter((col: string) => finalHeaders.includes(col));
        }
        
        // Process data with new column structure
        const processed = data.map(row => {
          const newRow: Row = {};
          finalHeaders.forEach(header => {
            // Find original column name (before rename)
            const originalHeader = Array.from(renamedHeaders.entries()).find(([, renamed]) => renamed === header)?.[0] || header;
            newRow[header] = row[originalHeader] ?? row[header] ?? '';
          });
          return newRow;
        });

        const output = safeUnparse(processed, { columns: finalHeaders });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'columns_managed.csv' });
      }
    }

    // ==========================================
    // ACTION: DEDUPLICATE
    // ==========================================
    else if (action === 'DEDUPE') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          const seenHashes = new Set<string>();
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const rowHash = JSON.stringify(row);
                
                if (!seenHashes.has(rowHash)) {
                  seenHashes.add(rowHash);
                  const csv = safeUnparse([row], { header: false, columns: headers });
                  chunks.push(csv + '\n');
                }
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'cleaned_data.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        const seenHashes = new Set<string>();
        let totalRows = 0;
        let uniqueRows = 0;
        
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              totalRows++;
              
              // Create hash of row for deduplication
              const rowHash = JSON.stringify(row);
              
              if (!seenHashes.has(rowHash)) {
                seenHashes.add(rowHash);
                uniqueRows++;
                
                const csv = safeUnparse([row], {
                  header: false,
                  columns: headers
                });
                chunks.push(csv + '\n');
              }
              
              // Report progress
              if (totalRows % 1000 === 0) {
                const estimatedTotal = Math.floor(file.size / 100);
                const progress = Math.min(90, Math.round((totalRows / estimatedTotal) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => {
              resolve();
            },
            error: (err) => {
              reject(err);
            }
          });
        });
        
        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'cleaned_data.csv' });
      }
    }

    // ==========================================
    // ACTION: EXCEL TO CSV (Multi-Sheet Support)
    // ==========================================
    else if (action === 'EXCEL_TO_CSV') {
      const buffer = await readAsBuffer(files[0]);
      const workbook = XLSX.read(buffer, { type: 'array' });
      const mode = options?.mode || 'single';
      const sheetNames = Array.isArray(workbook.SheetNames) ? workbook.SheetNames : [];
      if (sheetNames.length === 0) throw new Error('The Excel workbook contains no readable worksheets.');
      const selectedSheet = options?.selectedSheet && sheetNames.includes(options.selectedSheet) ? options.selectedSheet : sheetNames[0];
      const selectedWorksheet = workbook.Sheets?.[selectedSheet];
      if (!selectedWorksheet) throw new Error('The selected Excel sheet could not be read.');
      
      if (mode === 'single') {
        if (batchMode && files.length > 1) {
          // Batch mode for single sheet conversion
          await processBatch(action, files, options, async (file) => {
            const buffer = await readAsBuffer(file);
            const workbook = XLSX.read(buffer, { type: 'array' });
            const sheetNames = Array.isArray(workbook.SheetNames) ? workbook.SheetNames : [];
            const selectedSheet = options?.selectedSheet && sheetNames.includes(options.selectedSheet) ? options.selectedSheet : sheetNames[0];
            const sheet = selectedSheet ? workbook.Sheets?.[selectedSheet] : undefined;
            if (!selectedSheet || !sheet) throw new Error('The selected Excel sheet could not be read.');
            const data = XLSX.utils.sheet_to_json(sheet);
            
            if (data.length === 0) {
              throw new Error('Selected sheet appears to be empty. No data found.');
            }
            
            const output = safeUnparse(data);
            const blob = new Blob([output], { type: 'text/csv' });
            return { blob, fileName: 'converted.csv' };
          });
        } else {
          // Single file - Original behavior
          const data = XLSX.utils.sheet_to_json(selectedWorksheet) as Record<string, unknown>[];
          const headers = data.length > 0 ? Object.keys(data[0]) : [];
          
          if (data.length === 0 && headers.length === 0) {
            throw new Error('Selected sheet appears to be empty. No data found.');
          }
          
          const output = safeUnparse(data);
          const blob = new Blob([output], { type: 'text/csv' });
          self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv' });
        }
      }
      else if (mode === 'all') {
        // Convert all sheets to separate files in ZIP
        const zip = new JSZip();
        sheetNames.forEach((sheetName, idx) => {
          const sheet = workbook.Sheets?.[sheetName];
          if (!sheet) throw new Error(`The Excel sheet "${sheetName}" could not be read.`);
          const data = XLSX.utils.sheet_to_json(sheet);
          const csv = safeUnparse(data);
          const safeSheetName = sheetName.replace(/[^a-z0-9]/gi, '_');
          zip.file(`${safeSheetName}.csv`, csv);
          
          // Report progress
          const progress = Math.round(((idx + 1) / workbook.SheetNames.length) * 100);
          self.postMessage({ status: 'PROGRESS', progress });
        });
        const content = await zip.generateAsync({ type: "blob" });
        self.postMessage({ status: 'DONE', blob: content, fileName: 'all_sheets.zip' });
      }
      else if (mode === 'merge') {
        // Merge all sheets into one CSV with _SHEET column
        const allData: Row[] = [];
        sheetNames.forEach((sheetName, idx) => {
          const sheet = workbook.Sheets?.[sheetName];
          if (!sheet) throw new Error(`The Excel sheet "${sheetName}" could not be read.`);
          const data = XLSX.utils.sheet_to_json(sheet);
          // Add sheet name column at the beginning
          const withSheetName = data.map((row: any) => ({
            _SHEET: sheetName,
            ...row
          }));
          allData.push(...withSheetName);
          
          // Report progress
          const progress = Math.round(((idx + 1) / workbook.SheetNames.length) * 95);
          self.postMessage({ status: 'PROGRESS', progress });
        });
        
        if (allData.length === 0) {
          throw new Error('All sheets are empty. No data found in the workbook.');
        }
        
        const output = safeUnparse(allData);
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'merged_sheets.csv' });
      }
    }

    // ==========================================
    // ACTION: CSV TO EXCEL
    // ==========================================
    else if (action === 'CSV_TO_EXCEL') {
      if (batchMode && files.length > 1) {
        // Batch processing
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const wb = XLSX.utils.book_new();
          const safeHeaders = headers.map((header) => safeSpreadsheetValue(header));
          const safeRows = data.map((row) => headers.map((header) => safeSpreadsheetValue(row[header])));
          const ws = XLSX.utils.aoa_to_sheet([safeHeaders, ...safeRows]);
          XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
          const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
          const blob = new Blob([wbout], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
          });
          return { blob, fileName: 'converted.xlsx' };
        });
      } else {
        // Single file
        const { data, headers } = await parseFile(files[0]);
        const wb = XLSX.utils.book_new();
        const safeHeaders = headers.map((header) => safeSpreadsheetValue(header));
        const safeRows = data.map((row) => headers.map((header) => safeSpreadsheetValue(row[header])));
        const ws = XLSX.utils.aoa_to_sheet([safeHeaders, ...safeRows]);
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbout], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        self.postMessage({ status: 'DONE', blob, fileName: 'converted.xlsx' });
      }
    }

    // ==========================================
    // ACTION: SMART SPLIT
    // ==========================================
    else if (action === 'SMART_SPLIT') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const { columnToSplit } = options || {};
          
          if (!columnToSplit || !headers.includes(columnToSplit)) {
            throw new Error(`Column "${columnToSplit}" not found in file.`);
          }
          
          const processed = data.map(row => {
            const fullName = String(row[columnToSplit] || '');
            const parsed = parseFullName(fullName);
            
            return {
              ...row,
              [`${columnToSplit}_Title`]: parsed.title || '',
              [`${columnToSplit}_First`]: parsed.first || '',
              [`${columnToSplit}_Middle`]: parsed.middle || '',
              [`${columnToSplit}_Last`]: parsed.last || '',
              [`${columnToSplit}_Suffix`]: parsed.suffix || ''
            };
          });
          
          const output = safeUnparse(processed);
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'smart_split.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const { columnToSplit } = options || {};
        
        if (!columnToSplit || !headers.includes(columnToSplit)) {
          throw new Error(`Column "${columnToSplit}" not found in file.`);
        }
        
        const processed = data.map(row => {
          const fullName = String(row[columnToSplit] || '');
          const parsed = parseFullName(fullName);
          
          return {
            ...row,
            [`${columnToSplit}_Title`]: parsed.title || '',
            [`${columnToSplit}_First`]: parsed.first || '',
            [`${columnToSplit}_Middle`]: parsed.middle || '',
            [`${columnToSplit}_Last`]: parsed.last || '',
            [`${columnToSplit}_Suffix`]: parsed.suffix || ''
          };
        });
        
        const output = safeUnparse(processed);
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'smart_split.csv' });
      }
    }
    // ==========================================
    // ACTION: TRANSPOSE CSV
    // ==========================================
    else if (action === 'TRANSPOSE') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          if (data.length === 0) throw new Error('File has no data to transpose');
          
          const transposed: Row[] = [];
          headers.forEach((header) => {
            const row: Row = { 'Column_Name': header };
            data.forEach((dataRow, dataIdx) => {
              row[`Row_${dataIdx + 1}`] = dataRow[header];
            });
            transposed.push(row);
          });
          
          const output = safeUnparse(transposed);
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'transposed.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        
        if (data.length === 0) throw new Error('File has no data to transpose');
        
        const transposed: Row[] = [];
        
        headers.forEach((header, headerIdx) => {
          const row: Row = { 'Column_Name': header };
          data.forEach((dataRow, dataIdx) => {
            row[`Row_${dataIdx + 1}`] = dataRow[header];
          });
          transposed.push(row);
          
          // Report progress
          if (headerIdx % 10 === 0) {
            const progress = Math.min(95, Math.round(((headerIdx + 1) / headers.length) * 100));
            self.postMessage({ status: 'PROGRESS', progress });
          }
        });
        
        const output = safeUnparse(transposed);
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'transposed.csv' });
      }
    }

    // ==========================================
    // ACTION: REMOVE EMPTY ROWS
    // ==========================================
    else if (action === 'REMOVE_EMPTY_ROWS') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const chunks: string[] = [];
          let headers: string[] = [];
          
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              step: (results) => {
                if (headers.length === 0) {
                  headers = results.meta.fields || [];
                  chunks.push(safeUnparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const hasContent = Object.values(row).some(val => {
                  if (val === null || val === undefined) return false;
                  if (typeof val === 'string') return val.trim() !== '';
                  return true;
                });
                
                if (hasContent) {
                  const csv = safeUnparse([row], { header: false, columns: headers });
                  chunks.push(csv + '\n');
                }
              },
              complete: () => resolve(),
              error: (err) => reject(err)
            });
          });
          
          const blob = new Blob(chunks, { type: 'text/csv' });
          return { blob, fileName: 'cleaned.csv' };
        });
      } else {
        const file = files[0];
        const chunks: string[] = [];
        let headers: string[] = [];
        let totalRows = 0;
        let keptRows = 0;
        
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (headers.length === 0) {
                headers = results.meta.fields || [];
                chunks.push(safeUnparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              totalRows++;
              
              const hasContent = Object.values(row).some(val => {
                if (val === null || val === undefined) return false;
                if (typeof val === 'string') return val.trim() !== '';
                return true;
              });
              
              if (hasContent) {
                const csv = safeUnparse([row], { header: false, columns: headers });
                chunks.push(csv + '\n');
                keptRows++;
              }
              
              if (totalRows % 1000 === 0) {
                const progress = Math.min(90, Math.round((totalRows / Math.floor(file.size / 100)) * 100));
                self.postMessage({ status: 'PROGRESS', progress });
              }
            },
            complete: () => resolve(),
            error: (err) => reject(err)
          });
        });
        
        const blob = new Blob(chunks, { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'cleaned.csv' });
      }
    }

    // ==========================================
    // ACTION: REPAIR CSV
    // ==========================================
    else if (action === 'REPAIR_CSV') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          // Simple repair: Parse with permissive options and re-unparse
          const { data, headers } = await parseFile(file);
          const output = safeUnparse(data, { columns: headers });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'repaired.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const output = safeUnparse(data, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'repaired.csv' });
      }
    }

    // ==========================================
    // ACTION: FIX ENCODING
    // ==========================================
    else if (action === 'FIX_ENCODING') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const buffer = await readAsBuffer(file);
          const sourceEncoding = options?.sourceEncoding || 'windows-1252';
          const textDecoder = new TextDecoder(sourceEncoding);
          const text = textDecoder.decode(buffer);
          const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
          return { blob, fileName: 'utf8_fixed.csv' };
        });
      } else {
        const file = files[0];
        const buffer = await readAsBuffer(file);
        const sourceEncoding = options?.sourceEncoding || 'windows-1252';
        const textDecoder = new TextDecoder(sourceEncoding);
        const text = textDecoder.decode(buffer);
        const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
        self.postMessage({ status: 'DONE', blob, fileName: 'utf8_fixed.csv' });
      }
    }

    // ==========================================
    // ACTION: MINIFY JSON
    // ==========================================
    else if (action === 'MINIFY_JSON') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const text = await readAsText(file);
          const json = JSON.parse(text);
          const minified = JSON.stringify(json);
          const blob = new Blob([minified], { type: 'application/json' });
          return { blob, fileName: 'minified.json' };
        });
      } else {
        const text = await readAsText(files[0]);
        const json = JSON.parse(text);
        const minified = JSON.stringify(json);
        const blob = new Blob([minified], { type: 'application/json' });
        self.postMessage({ status: 'DONE', blob, fileName: 'minified.json' });
      }
    }
    // ==========================================
    // ACTION: ANONYMIZE DATA
    // ==========================================
    else if (action === 'ANONYMIZE') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { columns } = options || {};
          if (!columns || !columns.length) throw new Error("No columns selected for anonymization.");
          const { data, headers } = await parseFile(file);
          const processed = data.map(row => {
            const newRow: Row = {};
            for (const key in row) {
              let val = row[key];
              if (columns.includes(key) && typeof val === 'string' && val.length > 0) {
                if (val.length <= 2) {
                  val = '***';
                } else {
                  val = `${val[0]}***${val[val.length - 1]}`;
                }
              }
              newRow[key] = val;
            }
            return newRow;
          });
          const output = safeUnparse(processed, { columns: headers });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'anonymized.csv' };
        });
      } else {
        const { columns } = options || {};
        if (!columns || !columns.length) throw new Error("No columns selected for anonymization.");
        
        const { data, headers } = await parseFile(files[0]);
        
        const processed = data.map(row => {
          const newRow: Row = {};
          for (const key in row) {
            let val = row[key];
            if (columns.includes(key) && typeof val === 'string' && val.length > 0) {
              // Masking strategy: First char + *** + Last char (if length > 2)
              if (val.length <= 2) {
                val = '***';
              } else {
                val = `${val[0]}***${val[val.length - 1]}`;
              }
            }
            newRow[key] = val;
          }
          return newRow;
        });

        const output = safeUnparse(processed, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'anonymized.csv' });
      }
    }

    // ==========================================
    // ACTION: HASH DATA
    // ==========================================
    else if (action === 'HASH_DATA') {
      const supportedAlgorithms = new Set(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
      const hashValue = async (val: string, algo: string) => {
        const algorithm = algo || 'SHA-256';
        if (!supportedAlgorithms.has(algorithm)) throw new Error('Unsupported hash algorithm.');
        const msgBuffer = new TextEncoder().encode(val);
        const hashBuffer = await crypto.subtle.digest(algorithm, msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      };

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { columns, algo } = options || {};
          if (!columns || !columns.length) throw new Error("No columns selected for hashing.");
          const { data, headers } = await parseFile(file);
          
          const BATCH_SIZE = 1000;
          const processed: Row[] = [];
          
          for (let i = 0; i < data.length; i += BATCH_SIZE) {
            const batch = data.slice(i, i + BATCH_SIZE);
            const batchProcessed = await Promise.all(batch.map(async (row) => {
              const newRow: Row = {};
              for (const key in row) {
                let val = row[key];
                if (columns.includes(key) && typeof val === 'string') {
                  val = await hashValue(val, algo);
                }
                newRow[key] = val;
              }
              return newRow;
            }));
            processed.push(...batchProcessed);
          }
          
          const output = safeUnparse(processed, { columns: headers });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'hashed.csv' };
        });
      } else {
        const { columns, algo } = options || {};
        if (!columns || !columns.length) throw new Error("No columns selected for hashing.");
        
        const { data, headers } = await parseFile(files[0]);
        
        const BATCH_SIZE = 1000;
        const processed: Row[] = [];
        
        for (let i = 0; i < data.length; i += BATCH_SIZE) {
          const batch = data.slice(i, i + BATCH_SIZE);
          const batchProcessed = await Promise.all(batch.map(async (row) => {
            const newRow: Row = {};
            for (const key in row) {
              let val = row[key];
              if (columns.includes(key) && typeof val === 'string') {
                val = await hashValue(val, algo);
              }
              newRow[key] = val;
            }
            return newRow;
          }));
          
          processed.push(...batchProcessed);
          
          // Report progress
          const progress = Math.min(95, Math.round((processed.length / data.length) * 100));
          self.postMessage({ status: 'PROGRESS', progress });
        }

        const output = safeUnparse(processed, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'hashed.csv' });
      }
    }


    // ==========================================
    // ACTION: PDF TO CSV
    // ==========================================
    else if (action === 'PDF_TO_CSV') { // Renamed from PDF_TABLE_CSV
      // Dynamic import to reduce initial bundle size
      const pdfjsLib = await import('pdfjs-dist');

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const arrayBuffer = await readAsBuffer(file);
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, disableWorker: true } as any).promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          
          // Very simple CSV conversion (one column)
          const csv = safeUnparse([[fullText]], { header: false });
          const blob = new Blob([csv], { type: 'text/csv' });
          return { blob, fileName: 'extracted.csv' };
        });
      } else {
        const arrayBuffer = await readAsBuffer(files[0]);
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, disableWorker: true } as any).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
          
          // Report progress
          const progress = Math.round((i / pdf.numPages) * 100);
          self.postMessage({ status: 'PROGRESS', progress });
        }
        
        const csv = safeUnparse([[fullText]], { header: false });
        const blob = new Blob([csv], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'extracted.csv' });
      }
    }

    // ==========================================
    // ACTION: IMAGE TO EXCEL
    // ==========================================
    else if (action === 'IMAGE_TO_EXCEL') {
      const Tesseract = await import('tesseract.js');
      const worker: any = await Tesseract.createWorker('eng', 1, {
        workerPath: '/tesseract/worker.min.js',
        corePath: '/tesseract',
        langPath: '/tesseract/lang-data',
        gzip: true,
      });
      try {
        if (batchMode && files.length > 1) {
          await processBatch(action, files, options, async (file) => {
            const { data: { text } } = await worker.recognize(file);
            // Simple text to Excel (one cell)
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.aoa_to_sheet(sanitizeTabularData([[text]]) as unknown[][]);
            XLSX.utils.book_append_sheet(wb, ws, "Extracted Text");
            const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([wbout], {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            });
            return { blob, fileName: 'extracted.xlsx' };
          });
        } else {
          const { data: { text } } = await worker.recognize(files[0]);

          const wb = XLSX.utils.book_new();
          const ws = XLSX.utils.aoa_to_sheet(sanitizeTabularData([[text]]) as unknown[][]);
          XLSX.utils.book_append_sheet(wb, ws, "Extracted Text");
          const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
          const blob = new Blob([wbout], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          });
          self.postMessage({ status: 'DONE', blob, fileName: 'extracted.xlsx' });
        }
      } finally {
        await worker.terminate();
      }
    }

    // ==========================================
    // ACTION: CSV TO MARKDOWN
    // ==========================================
    else if (action === 'CSV_TO_MARKDOWN') {
      const generateMarkdownTable = (headers: string[], data: Row[]): string => {
        const escapeCell = (value: unknown) => String(value ?? '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
        const headerRow = '| ' + headers.map(escapeCell).join(' | ') + ' |';
        const separator = '| ' + headers.map(() => '---').join(' | ') + ' |';
        const dataRows = data.map(row => {
          const cells = headers.map(h => {
            const val = row[h];
            return escapeCell(val);
          });
          return '| ' + cells.join(' | ') + ' |';
        });
        return [headerRow, separator, ...dataRows].join('\n');
      };

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const markdown = generateMarkdownTable(headers, data);
          const blob = new Blob([markdown], { type: 'text/markdown' });
          return { blob, fileName: 'table.md' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const markdown = generateMarkdownTable(headers, data);
        const blob = new Blob([markdown], { type: 'text/markdown' });
        self.postMessage({ status: 'DONE', blob, fileName: 'table.md' });
      }
    }

    // ==========================================
    // ACTION: CSV TO HTML
    // ==========================================
    else if (action === 'CSV_TO_HTML') {
      const escapeHtml = (str: string) => {
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      };
      
      const generateHTMLTable = (headers: string[], data: Row[]): string => {
        const headerCells = headers.map(h => `    <th>${escapeHtml(h)}</th>`).join('\n');
        const rows = data.map(row => {
          const cells = headers.map(h => `    <td>${escapeHtml(String(row[h] ?? ''))}</td>`).join('\n');
          return `  <tr>\n${cells}\n  </tr>`;
        }).join('\n');
        
        return `<table>\n  <thead>\n  <tr>\n${headerCells}\n  </tr>\n  </thead>\n  <tbody>\n${rows}\n  </tbody>\n</table>`;
      };

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const html = generateHTMLTable(headers, data);
          const blob = new Blob([html], { type: 'text/html' });
          return { blob, fileName: 'table.html' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const html = generateHTMLTable(headers, data);
        const blob = new Blob([html], { type: 'text/html' });
        self.postMessage({ status: 'DONE', blob, fileName: 'table.html' });
      }
    }

    // ==========================================
    // ACTION: CSV TO YAML
    // ==========================================
    else if (action === 'CSV_TO_YAML') {
      const generateYAML = (data: Row[]): string => {
        const lines = data.map(row => {
          const entries = Object.entries(row)
            .map(([key, val]) => `  ${quoteYaml(key)}: ${quoteYaml(val)}`)
            .join('\n');
          return `- \n${entries}`;
        });
        return lines.join('\n');
      };

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data } = await parseFile(file);
          const yaml = generateYAML(data);
          const blob = new Blob([yaml], { type: 'text/yaml' });
          return { blob, fileName: 'data.yaml' };
        });
      } else {
        const { data } = await parseFile(files[0]);
        const yaml = generateYAML(data);
        const blob = new Blob([yaml], { type: 'text/yaml' });
        self.postMessage({ status: 'DONE', blob, fileName: 'data.yaml' });
      }
    }

    // ==========================================
    // ACTION: TSV TO CSV
    // ==========================================
    else if (action === 'TSV_TO_CSV') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const text = await readAsText(file);
          // Parse as TSV (tab-delimited)
          const result = Papa.parse(text, { delimiter: '\t', header: true, skipEmptyLines: true });
          // Re-output as CSV
          const csv = safeUnparse(result.data);
          const blob = new Blob([csv], { type: 'text/csv' });
          return { blob, fileName: 'converted.csv' };
        });
      } else {
        const text = await readAsText(files[0]);
        const result = Papa.parse(text, { delimiter: '\t', header: true, skipEmptyLines: true });
        const csv = safeUnparse(result.data);
        const blob = new Blob([csv], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv' });
      }
    }

    // ==========================================
    // ACTION: FUZZY DEDUPE (Similarity Matching)
    // ==========================================
    else if (action === 'FUZZY_DEDUPE') {
      const { threshold = 0.8, column } = options || {};
      
      // Levenshtein distance for similarity calculation
      const levenshtein = (a: string, b: string): number => {
        const matrix: number[][] = [];
        const aLen = a.length;
        const bLen = b.length;
        
        if (aLen === 0) return bLen;
        if (bLen === 0) return aLen;
        
        for (let i = 0; i <= bLen; i++) {
          matrix[i] = [i];
        }
        for (let j = 0; j <= aLen; j++) {
          matrix[0][j] = j;
        }
        
        for (let i = 1; i <= bLen; i++) {
          for (let j = 1; j <= aLen; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
              matrix[i][j] = matrix[i - 1][j - 1];
            } else {
              matrix[i][j] = Math.min(
                matrix[i - 1][j - 1] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j] + 1
              );
            }
          }
        }
        
        return matrix[bLen][aLen];
      };
      
      const similarity = (a: string, b: string): number => {
        const maxLen = Math.max(a.length, b.length);
        if (maxLen === 0) return 1;
        return 1 - levenshtein(a.toLowerCase(), b.toLowerCase()) / maxLen;
      };
      
      const findFuzzyDuplicates = (
        data: Row[], 
        headers: string[], 
        targetColumn: string, 
        thresh: number,
        similarityFn: (a: string, b: string) => number
      ): Row[] => {
        const groups: Map<number, Row[]> = new Map();
        const assigned = new Set<number>();
        let groupId = 1;
        
        for (let i = 0; i < data.length; i++) {
          if (assigned.has(i)) continue;
          
          const rowA = data[i];
          const valA = String(rowA[targetColumn] ?? '');
          const group: Row[] = [{ ...rowA, _DUPLICATE_GROUP: groupId, _SIMILARITY: 1 }];
          assigned.add(i);
          
          for (let j = i + 1; j < data.length; j++) {
            if (assigned.has(j)) continue;
            
            const rowB = data[j];
            const valB = String(rowB[targetColumn] ?? '');
            const sim = similarityFn(valA, valB);
            
            if (sim >= thresh) {
              group.push({ ...rowB, _DUPLICATE_GROUP: groupId, _SIMILARITY: Math.round(sim * 100) / 100 });
              assigned.add(j);
            }
          }
          
          if (group.length > 1) {
            groups.set(groupId, group);
            groupId++;
          }
          
          if (i % 100 === 0) {
            const progress = Math.min(95, Math.round((i / data.length) * 100));
            self.postMessage({ status: 'PROGRESS', progress });
          }
        }
        
        const result: Row[] = [];
        groups.forEach(group => result.push(...group));
        return result;
      };
      
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data, headers } = await parseFile(file);
          const targetColumn = column || headers[0];
          const result = findFuzzyDuplicates(data, headers, targetColumn, threshold, similarity);
          const output = safeUnparse(result, { columns: [...headers, '_DUPLICATE_GROUP', '_SIMILARITY'] });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'fuzzy_duplicates.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const targetColumn = column || headers[0];
        const result = findFuzzyDuplicates(data, headers, targetColumn, threshold, similarity);
        const output = safeUnparse(result, { columns: [...headers, '_DUPLICATE_GROUP', '_SIMILARITY'] });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'fuzzy_duplicates.csv' });
      }
    }

    // ==========================================
    // ACTION: CSV TO XML
    // ==========================================
    else if (action === 'CSV_TO_XML') {
      const { data, headers } = await parseFile(files[0]);
      const escapeXml = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const tagNames = new Map<string, string>();
      const usedTags = new Set<string>();
      headers.forEach(h => tagNames.set(h, sanitizeXmlTag(h, usedTags)));
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<data>\n';
      data.forEach((row, i) => {
        xml += '  <row>\n';
        headers.forEach(h => {
          const val = escapeXml(String(row[h] ?? ''));
          const tag = tagNames.get(h)!;
          xml += `    <${tag}>${val}</${tag}>\n`;
        });
        xml += '  </row>\n';
      });
      xml += '</data>';
      const blob = new Blob([xml], { type: 'text/xml' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data.xml' });
    }

    // ==========================================
    // ACTION: XML TO CSV
    // ==========================================
    else if (action === 'XML_TO_CSV') {
      const text = await readAsText(files[0]);
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/xml');
      if (doc.querySelector('parsererror')) throw new Error('Invalid XML document.');
      const rows = doc.querySelectorAll('row');
      const allData: Row[] = [];
      const headerSet = new Set<string>();
      rows.forEach(row => {
        const obj: Row = {};
        Array.from(row.children).forEach(child => {
          headerSet.add(child.tagName);
          obj[child.tagName] = child.textContent || '';
        });
        allData.push(obj);
      });
      const headers = Array.from(headerSet);
      const output = safeUnparse(allData, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv' });
    }

    // ==========================================
    // ACTION: CSV TO TSV
    // ==========================================
    else if (action === 'CSV_TO_TSV') {
      const { data, headers } = await parseFile(files[0]);
      const output = safeUnparse(data, { columns: headers, delimiter: '\t' });
      const blob = new Blob([output], { type: 'text/tab-separated-values' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data.tsv' });
    }

    // ==========================================
    // ACTION: CSV TO LATEX
    // ==========================================
    else if (action === 'CSV_TO_LATEX') {
      const { data, headers } = await parseFile(files[0]);
      const latexEscapes: Record<string, string> = { '\\': '\\textbackslash{}', '&': '\\&', '%': '\\%', '$': '\\$', '#': '\\#', '_': '\\_', '{': '\\{', '}': '\\}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}' };
      const escape = (s: string) => s.replace(/[&%$#_{}~^\\]/g, (character) => latexEscapes[character]);
      let latex = '\\begin{tabular}{' + headers.map(() => 'l').join(' ') + '}\n\\hline\n';
      latex += headers.map(h => escape(h)).join(' & ') + ' \\\\\n\\hline\n';
      data.forEach(row => {
        latex += headers.map(h => escape(String(row[h] ?? ''))).join(' & ') + ' \\\\\n';
      });
      latex += '\\hline\n\\end{tabular}';
      const blob = new Blob([latex], { type: 'text/plain' });
      self.postMessage({ status: 'DONE', blob, fileName: 'table.tex' });
    }

    // ==========================================
    // ACTION: CSV TO PHP
    // ==========================================
    else if (action === 'CSV_TO_PHP') {
      const { data } = await parseFile(files[0]);
      let php = "<?php\n$data = [\n";
      data.forEach(row => {
        php += "  [\n";
        Object.entries(row).forEach(([k, v]) => {
          php += `    '${escapeCodeString(k)}' => '${escapeCodeString(v)}',\n`;
        });
        php += "  ],\n";
      });
      php += "];\n";
      const blob = new Blob([php], { type: 'text/plain' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data.php' });
    }

    // ==========================================
    // ACTION: CSV TO RUBY
    // ==========================================
    else if (action === 'CSV_TO_RUBY') {
      const { data } = await parseFile(files[0]);
      let ruby = "data = [\n";
      data.forEach(row => {
        ruby += "  {\n";
        Object.entries(row).forEach(([k, v]) => {
          ruby += `    '${escapeCodeString(k)}' => '${escapeCodeString(v)}',\n`;
        });
        ruby += "  },\n";
      });
      ruby += "]\n";
      const blob = new Blob([ruby], { type: 'text/plain' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data.rb' });
    }

    // ==========================================
    // ACTION: SQL CREATE TABLE
    // ==========================================
    else if (action === 'SQL_CREATE_TABLE') {
      const { data, headers } = await parseFile(files[0]);
      const dialect = getSqlDialect(options?.dialect);
      const tableName = options?.tableName || 'my_table';
      const safeTableName = quoteSqlIdentifier(tableName, dialect);
      const detectType = (vals: unknown[]) => {
        const sample = vals.filter(v => v !== null && v !== '').slice(0, 100);
        if (sample.length === 0) return 'VARCHAR(255)';
        if (sample.every(v => !isNaN(Number(v)) && Number.isInteger(Number(v)))) return 'INTEGER';
        if (sample.every(v => !isNaN(Number(v)))) return 'DECIMAL(10,2)';
        if (sample.every(v => !isNaN(Date.parse(String(v))))) return 'DATE';
        return 'VARCHAR(255)';
      };
      const cols = headers.map(h => {
        const vals = data.map(r => r[h]);
        return `  ${quoteSqlIdentifier(h, dialect)} ${detectType(vals)}`;
      });
      const sql = `CREATE TABLE ${safeTableName} (\n${cols.join(',\n')}\n);`;
      const blob = new Blob([sql], { type: 'text/sql' });
      self.postMessage({ status: 'DONE', blob, fileName: 'schema.sql' });
    }

    // ==========================================
    // ACTION: SQL UPDATE
    // ==========================================
    else if (action === 'SQL_UPDATE') {
      const { data, headers } = await parseFile(files[0]);
      const dialect = getSqlDialect(options?.dialect);
      const tableName = options?.tableName || 'my_table';
      const keyColumn = options?.keyColumn || headers[0];
      const safeTableName = quoteSqlIdentifier(tableName, dialect);
      const safeKeyColumn = quoteSqlIdentifier(keyColumn, dialect);
      if (!headers.includes(keyColumn)) throw new Error(`Key column "${keyColumn}" was not found.`);
      const statements = data.map(row => {
        const sets = headers.filter(h => h !== keyColumn).map(h => `${quoteSqlIdentifier(h, dialect)} = ${escapeSqlValue(row[h], dialect)}`);
        if (sets.length === 0) throw new Error('An UPDATE export needs at least one non-key column.');
        return `UPDATE ${safeTableName} SET ${sets.join(', ')} WHERE ${safeKeyColumn} = ${escapeSqlValue(row[keyColumn], dialect)};`;
      });
      const blob = new Blob([statements.join('\n')], { type: 'text/sql' });
      self.postMessage({ status: 'DONE', blob, fileName: 'update.sql' });
    }

    // ==========================================
    // ACTION: SQL DELETE
    // ==========================================
    else if (action === 'SQL_DELETE') {
      const { data, headers } = await parseFile(files[0]);
      const dialect = getSqlDialect(options?.dialect);
      const tableName = options?.tableName || 'my_table';
      const keyColumn = options?.keyColumn || headers[0];
      const safeTableName = quoteSqlIdentifier(tableName, dialect);
      const safeKeyColumn = quoteSqlIdentifier(keyColumn, dialect);
      if (!headers.includes(keyColumn)) throw new Error(`Key column "${keyColumn}" was not found.`);
      const statements = data.map(row => {
        return `DELETE FROM ${safeTableName} WHERE ${safeKeyColumn} = ${escapeSqlValue(row[keyColumn], dialect)};`;
      });
      const blob = new Blob([statements.join('\n')], { type: 'text/sql' });
      self.postMessage({ status: 'DONE', blob, fileName: 'delete.sql' });
    }

    // ==========================================
    // ACTION: ADD ROW NUMBERS
    // ==========================================
    else if (action === 'ADD_ROW_NUMBERS') {
      const { data, headers } = await parseFile(files[0]);
      const requestedName = String(options?.columnName || 'row_number').trim() || 'row_number';
      let colName = requestedName;
      let suffix = 2;
      while (headers.includes(colName)) colName = `${requestedName}_${suffix++}`;
      const processed = data.map((row, i) => ({ [colName]: i + 1, ...row }));
      const output = safeUnparse(processed, { columns: [colName, ...headers] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'numbered.csv' });
    }

    // ==========================================
    // ACTION: REVERSE ROWS
    // ==========================================
    else if (action === 'REVERSE_ROWS') {
      const { data, headers } = await parseFile(files[0]);
      const reversed = [...data].reverse();
      const output = safeUnparse(reversed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'reversed.csv' });
    }

    // ==========================================
    // ACTION: SAMPLE RANDOM ROWS
    // ==========================================
    else if (action === 'SAMPLE') {
      const { data, headers } = await parseFile(files[0]);
      const requestedSize = Number(options?.sampleSize ?? 100);
      if (!Number.isInteger(requestedSize) || requestedSize < 1) throw new Error('Sample size must be a positive whole number.');
      const sampleSize = Math.min(requestedSize, data.length);
      const shuffled = [...data];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const sampled = shuffled.slice(0, sampleSize);
      const output = safeUnparse(sampled, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'sample.csv' });
    }

    // ==========================================
    // ACTION: HEAD/TAIL
    // ==========================================
    else if (action === 'HEAD_TAIL') {
      const { data, headers } = await parseFile(files[0]);
      const n = Number(options?.count ?? 10);
      if (!Number.isInteger(n) || n < 1) throw new Error('Row count must be a positive whole number.');
      const mode = options?.mode || 'head';
      if (!['head', 'tail'].includes(mode)) throw new Error('Choose either first rows or last rows.');
      const result = mode === 'tail' ? data.slice(-n) : data.slice(0, n);
      const output = safeUnparse(result, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: `${mode}_${n}.csv` });
    }

    // ==========================================
    // ACTION: SORT CSV
    // ==========================================
    else if (action === 'SORT') {
      const { data, headers } = await parseFile(files[0]);
      const sortColumn = options?.column || headers[0];
      const order = options?.order || 'asc';
      if (!headers.includes(sortColumn)) throw new Error(`Column "${sortColumn}" was not found.`);
      if (!['asc', 'desc'].includes(order)) throw new Error('Choose ascending or descending sort order.');
      const sorted = [...data].sort((a, b) => {
        const aVal = String(a[sortColumn] ?? '');
        const bVal = String(b[sortColumn] ?? '');
        const numA = parseFloat(aVal), numB = parseFloat(bVal);
        if (!isNaN(numA) && !isNaN(numB)) {
          return order === 'asc' ? numA - numB : numB - numA;
        }
        return order === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });
      self.postMessage({ status: 'PROGRESS', progress: 70, message: `Sorted ${sorted.length} rows.` });
      const output = safeUnparse(sorted, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'sorted.csv' });
    }

    // ==========================================
    // ACTION: FILTER ROWS
    // ==========================================
    else if (action === 'FILTER') {
      const { data, headers } = await parseFile(files[0]);
      const { column, operator, value } = options || {};
      if (!column) throw new Error('Filter column is required');
      if (!headers.includes(column)) throw new Error(`Column "${column}" was not found.`);
      if (!['equals', 'contains', 'starts', 'ends', 'gt', 'lt', 'empty', 'notempty'].includes(operator || 'contains')) throw new Error('Choose a supported filter condition.');
      const filtered = data.filter(row => {
        const cellVal = String(row[column] ?? '');
        switch (operator) {
          case 'equals': return cellVal === value;
          case 'contains': return cellVal.includes(value);
          case 'starts': return cellVal.startsWith(value);
          case 'ends': return cellVal.endsWith(value);
          case 'gt': return parseFloat(cellVal) > parseFloat(value);
          case 'lt': return parseFloat(cellVal) < parseFloat(value);
          case 'empty': return cellVal.trim() === '';
          case 'notempty': return cellVal.trim() !== '';
          default: return cellVal.includes(value);
        }
      });
      self.postMessage({ status: 'PROGRESS', progress: 70, message: `Matched ${filtered.length} of ${data.length} rows.` });
      const output = safeUnparse(filtered, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'filtered.csv', message: `${filtered.length} row(s) matched the filter.` });
    }

    // ==========================================
    // ACTION: REMOVE EMPTY COLUMNS
    // ==========================================
    else if (action === 'REMOVE_EMPTY_COLS') {
      const { data, headers } = await parseFile(files[0]);
      const nonEmpty = headers.filter(h => data.some(row => {
        const val = row[h];
        return val !== null && val !== undefined && String(val).trim() !== '';
      }));
      const output = safeUnparse(data, { columns: nonEmpty });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'cleaned.csv' });
    }

    // ==========================================
    // ACTION: PRETTIFY JSON
    // ==========================================
    else if (action === 'PRETTIFY_JSON') {
      const text = await readAsText(files[0]);
      const json = JSON.parse(text);
      const pretty = JSON.stringify(json, null, 2);
      const blob = new Blob([pretty], { type: 'application/json' });
      self.postMessage({ status: 'DONE', blob, fileName: 'formatted.json' });
    }

    // ==========================================
    // ACTION: VALIDATE JSON
    // ==========================================
    else if (action === 'VALIDATE_JSON') {
      const text = await readAsText(files[0]);
      try {
        JSON.parse(text);
        const report = 'JSON Validation Report\n======================\n\n✅ Valid JSON!\n\nNo syntax errors found.';
        const blob = new Blob([report], { type: 'text/plain' });
        self.postMessage({ status: 'DONE', blob, fileName: 'validation_report.txt' });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        const report = `JSON Validation Report\n======================\n\n❌ Invalid JSON!\n\nError: ${message}`;
        const blob = new Blob([report], { type: 'text/plain' });
        self.postMessage({ status: 'DONE', blob, fileName: 'validation_report.txt' });
      }
    }

    // ==========================================
    // ACTION: VALIDATE CSV
    // ==========================================
    else if (action === 'VALIDATE_CSV') {
      const text = await readAsText(files[0]);
      const result = Papa.parse(text, { header: true, skipEmptyLines: true });
      const issues: string[] = [];
      if (result.errors.length > 0) {
        result.errors.forEach(e => issues.push(`Row ${e.row}: ${e.message}`));
      }
      const headers = result.meta.fields || [];
      const data = result.data as Row[];
      data.forEach((row, i) => {
        const colCount = Object.keys(row).length;
        if (colCount !== headers.length) issues.push(`Row ${i + 2}: Expected ${headers.length} columns, got ${colCount}`);
      });
      const status = issues.length === 0 ? '✅ Valid CSV!' : '❌ Issues Found!';
      const report = `CSV Validation Report\n=====================\n\n${status}\n\nRows: ${data.length}\nColumns: ${headers.length}\n\n${issues.length > 0 ? 'Issues:\n' + issues.join('\n') : 'No issues found.'}`;
      const blob = new Blob([report], { type: 'text/plain' });
      self.postMessage({ status: 'DONE', blob, fileName: 'validation_report.txt' });
    }

    // ==========================================
    // ACTION: EXTRACT EMAILS
    // ==========================================
    else if (action === 'EXTRACT_EMAILS') {
      const text = await readAsText(files[0]);
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const emails = Array.from(new Set(text.match(emailRegex) || []));
      const output = safeUnparse(emails.map((email) => ({ email })), { columns: ['email'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'emails.csv' });
    }

    // ==========================================
    // ACTION: EXTRACT PHONES
    // ==========================================
    else if (action === 'EXTRACT_PHONES') {
      const text = await readAsText(files[0]);
      const phoneRegex = /(\+?[0-9]{1,4}[\s.-]?)?(\(?[0-9]{2,4}\)?[\s.-]?)?[0-9]{3,4}[\s.-]?[0-9]{3,4}/g;
      const phones = Array.from(new Set((text.match(phoneRegex) || []).map(p => p.trim()).filter(p => p.length >= 7)));
      const output = safeUnparse(phones.map((phone) => ({ phone })), { columns: ['phone'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'phones.csv' });
    }

    // ==========================================
    // ACTION: EXTRACT URLS
    // ==========================================
    else if (action === 'EXTRACT_URLS') {
      const text = await readAsText(files[0]);
      const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
      const urls = Array.from(new Set(text.match(urlRegex) || []));
      const output = safeUnparse(urls.map((url) => ({ url })), { columns: ['url'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'urls.csv' });
    }

    // ==========================================
    // ACTION: REGEX REPLACE
    // ==========================================
    else if (action === 'REGEX_REPLACE') {
      const { pattern, replacement, flags } = options || {};
      if (!pattern) throw new Error('Regex pattern is required');
      const regex = new RegExp(pattern, flags || 'g');
      const { data, headers } = await parseFile(files[0]);
      const processed = data.map(row => {
        const newRow: Row = {};
        headers.forEach(h => {
          const val = String(row[h] ?? '');
          newRow[h] = val.replace(regex, replacement || '');
        });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'regex_replaced.csv' });
    }

    // ==========================================
    // ACTION: SLUGIFY
    // ==========================================
    else if (action === 'SLUGIFY') {
      const { column } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const slugify = (s: string) => s.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
      const processed = data.map(row => {
        const newRow = { ...row };
        newRow[`${targetCol}_slug`] = slugify(String(row[targetCol] ?? ''));
        return newRow;
      });
      const output = safeUnparse(processed);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'slugified.csv' });
    }

    // ==========================================
    // ACTION: UNIX TIMESTAMP
    // ==========================================
    else if (action === 'UNIX_TIMESTAMP') {
      const { column, direction } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const processed = data.map(row => {
        const val = row[targetCol];
        const newRow = { ...row };
        if (direction === 'to_unix') {
          const d = new Date(String(val));
          newRow[`${targetCol}_unix`] = isNaN(d.getTime()) ? '' : Math.floor(d.getTime() / 1000);
        } else {
          const ts = parseInt(String(val), 10);
          newRow[`${targetCol}_date`] = isNaN(ts) ? '' : new Date(ts * 1000).toISOString();
        }
        return newRow;
      });
      const output = safeUnparse(processed);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'timestamps.csv' });
    }

    // ==========================================
    // ACTION: NUMBER FORMAT
    // ==========================================
    else if (action === 'NUMBER_FORMAT') {
      const { column, decimals = 2, locale = 'en-US' } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const safeDecimals = Number.isInteger(Number(decimals)) && Number(decimals) >= 0 && Number(decimals) <= 20 ? Number(decimals) : 2;
      try { new Intl.NumberFormat(locale); } catch { throw new Error('Invalid locale.'); }
      const processed = data.map(row => {
        const val = parseFloat(String(row[targetCol] ?? ''));
        const newRow = { ...row };
        newRow[targetCol] = isNaN(val) ? row[targetCol] : val.toLocaleString(locale, { minimumFractionDigits: safeDecimals, maximumFractionDigits: safeDecimals });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'formatted.csv' });
    }

    // ==========================================
    // ACTION: REDACT PATTERNS
    // ==========================================
    else if (action === 'REDACT') {
      const { data, headers } = await parseFile(files[0]);
      const patterns = [
        { name: 'SSN', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
        { name: 'Credit Card', regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g },
        { name: 'Phone', regex: /\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b/g }
      ];
      const processed = data.map(row => {
        const newRow: Row = {};
        headers.forEach(h => {
          let val = String(row[h] ?? '');
          patterns.forEach(p => { val = val.replace(p.regex, '[REDACTED]'); });
          newRow[h] = val;
        });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'redacted.csv' });
    }

    // ==========================================
    // ACTION: GDPR REMOVE
    // ==========================================
    else if (action === 'GDPR_REMOVE') {
      const { data, headers } = await parseFile(files[0]);
      const piiPatterns = ['name', 'email', 'phone', 'address', 'ssn', 'dob', 'birth', 'passport', 'license'];
      const safeHeaders = headers.filter(h => !piiPatterns.some(p => h.toLowerCase().includes(p)));
      const output = safeUnparse(data, { columns: safeHeaders });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'pii_columns_removed.csv' });
    }

    // ==========================================
    // ACTION: COLUMN STATISTICS
    // ==========================================
    else if (action === 'COLUMN_STATS') {
      const { data, headers } = await parseFile(files[0]);
      const stats: Row[] = [];
      headers.forEach(h => {
        const vals = data.map(r => parseFloat(String(r[h] ?? ''))).filter(v => !isNaN(v));
        if (vals.length > 0) {
          const sum = vals.reduce((a, b) => a + b, 0);
          const avg = sum / vals.length;
          const { min, max } = vals.reduce((range, value) => ({ min: Math.min(range.min, value), max: Math.max(range.max, value) }), { min: Infinity, max: -Infinity });
          const variance = vals.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / vals.length;
          const stdDev = Math.sqrt(variance);
          stats.push({ column: h, count: vals.length, sum: sum.toFixed(2), average: avg.toFixed(2), min, max, std_dev: stdDev.toFixed(2) });
        }
      });
      const output = safeUnparse(stats);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'statistics.csv' });
    }

    // ==========================================
    // ACTION: DATA PROFILE
    // ==========================================
    else if (action === 'DATA_PROFILE') {
      const { data, headers } = await parseFile(files[0]);
      const profile: Row[] = headers.map(h => {
        const vals = data.map(r => r[h]);
        const nonEmpty = vals.filter(v => v !== null && v !== undefined && String(v).trim() !== '');
        const unique = new Set(vals.map(v => String(v)));
        const numVals = vals.map(v => parseFloat(String(v ?? ''))).filter(v => !isNaN(v));
        return {
          column: h, total: vals.length, non_empty: nonEmpty.length, empty: vals.length - nonEmpty.length,
          unique_values: unique.size, fill_rate: ((nonEmpty.length / vals.length) * 100).toFixed(1) + '%',
          type: numVals.length === nonEmpty.length && numVals.length > 0 ? 'numeric' : 'text'
        };
      });
      const output = safeUnparse(profile);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data_profile.csv' });
    }

    // ==========================================
    // ACTION: FREQUENCY ANALYSIS
    // ==========================================
    else if (action === 'FREQUENCY') {
      const { column } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const counts: Record<string, number> = {};
      data.forEach(row => {
        const val = String(row[targetCol] ?? '');
        counts[val] = (counts[val] || 0) + 1;
      });
      const freq = Object.entries(counts).map(([value, count]) => ({ value, count, percentage: ((count / data.length) * 100).toFixed(2) + '%' })).sort((a, b) => b.count - a.count);
      const output = safeUnparse(freq);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'frequency.csv' });
    }

    // ==========================================
    // ACTION: MISSING VALUES REPORT
    // ==========================================
    else if (action === 'MISSING_VALUES') {
      const { data, headers } = await parseFile(files[0]);
      const report = headers.map(h => {
        const missing = data.filter(r => r[h] === null || r[h] === undefined || String(r[h]).trim() === '').length;
        return { column: h, missing_count: missing, missing_percent: ((missing / data.length) * 100).toFixed(2) + '%', total: data.length };
      });
      const output = safeUnparse(report);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'missing_values.csv' });
    }

    // ==========================================
    // ACTION: TYPE DETECT
    // ==========================================
    else if (action === 'TYPE_DETECT') {
      const { data, headers } = await parseFile(files[0]);
      const detectType = (vals: unknown[]) => {
        const sample = vals.filter(v => v !== null && v !== undefined && String(v).trim() !== '').slice(0, 100);
        if (sample.length === 0) return 'empty';
        if (sample.every(v => !isNaN(Number(v)) && Number.isInteger(Number(v)))) return 'integer';
        if (sample.every(v => !isNaN(Number(v)))) return 'decimal';
        if (sample.every(v => /^(true|false|yes|no|1|0)$/i.test(String(v)))) return 'boolean';
        if (sample.every(v => !isNaN(Date.parse(String(v))))) return 'date';
        if (sample.every(v => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(v)))) return 'email';
        return 'string';
      };
      const report = headers.map(h => ({ column: h, detected_type: detectType(data.map(r => r[h])) }));
      const output = safeUnparse(report);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'types.csv' });
    }

    // ==========================================
    // ACTION: QUALITY SCORE
    // ==========================================
    else if (action === 'QUALITY_SCORE') {
      const { data, headers } = await parseFile(files[0]);
      const totalCells = data.length * headers.length;
      let filledCells = 0;
      headers.forEach(h => { data.forEach(r => { if (r[h] !== null && r[h] !== undefined && String(r[h]).trim() !== '') filledCells++; }); });
      const completeness = totalCells > 0 ? (filledCells / totalCells) * 100 : 0;
      const report = `Data Quality Report\n====================\n\nTotal Rows: ${data.length}\nTotal Columns: ${headers.length}\nTotal Cells: ${totalCells}\nFilled Cells: ${filledCells}\n\n📊 QUALITY SCORE: ${completeness.toFixed(1)}%\n\nCompleteness: ${completeness.toFixed(1)}%`;
      const blob = new Blob([report], { type: 'text/plain' });
      self.postMessage({ status: 'DONE', blob, fileName: 'quality_report.txt' });
    }

    // ==========================================
    // ACTION: ENCRYPT CSV
    // ==========================================
    else if (action === 'ENCRYPT') {
      const text = await readAsText(files[0]);
      const password = options?.password;
      if (!password) throw new Error('Password is required for encryption');
      if (String(password).length < 8) throw new Error('Use a password with at least 8 characters.');
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
      const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      combined.set(salt, 0);
      combined.set(iv, salt.length);
      combined.set(new Uint8Array(encrypted), salt.length + iv.length);
      const blob = new Blob([combined], { type: 'application/octet-stream' });
      self.postMessage({ status: 'DONE', blob, fileName: 'encrypted.enc' });
    }

    // ==========================================
    // ACTION: DECRYPT CSV
    // ==========================================
    else if (action === 'DECRYPT') {
      const buffer = await readAsBuffer(files[0]);
      const password = options?.password;
      if (!password) throw new Error('Password is required for decryption');
      const data = new Uint8Array(buffer);
      if (data.length < 29) throw new Error('Encrypted file is incomplete or invalid.');
      const salt = data.slice(0, 16);
      const iv = data.slice(16, 28);
      const encrypted = data.slice(28);
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted);
      const text = new TextDecoder().decode(decrypted);
      const blob = new Blob([text], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'decrypted.csv' });
    }

    // ==========================================
    // ACTION: MOCK DATA GENERATOR
    // ==========================================
    else if (action === 'MOCK_DATA') {
      const { rows = 100, columns = [] } = options || {};
      const rowCount = Number(rows);
      if (!Number.isInteger(rowCount) || rowCount < 1 || rowCount > 10000) {
        throw new Error('Row count must be a whole number between 1 and 10,000.');
      }
      const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'Tom', 'Lisa', 'David', 'Emma', 'Chris', 'Amy'];
      const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson'];
      const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'example.org'];
      const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego'];
      const countries = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Japan', 'Brazil'];
      
      const generators: Record<string, () => string | number> = {
        'id': () => Math.floor(Math.random() * 1000000),
        'first_name': () => firstNames[Math.floor(Math.random() * firstNames.length)],
        'last_name': () => lastNames[Math.floor(Math.random() * lastNames.length)],
        'full_name': () => `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        'email': () => `${firstNames[Math.floor(Math.random() * firstNames.length)].toLowerCase()}${Math.floor(Math.random() * 100)}@${domains[Math.floor(Math.random() * domains.length)]}`,
        'phone': () => `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        'city': () => cities[Math.floor(Math.random() * cities.length)],
        'country': () => countries[Math.floor(Math.random() * countries.length)],
        'number': () => Math.floor(Math.random() * 10000),
        'decimal': () => (Math.random() * 1000).toFixed(2),
        'date': () => new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        'boolean': () => Math.random() > 0.5 ? 'true' : 'false',
        'uuid': () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); })
      };
      
      const defaultCols = columns.length > 0 ? columns : [
        { name: 'id', type: 'id' }, { name: 'first_name', type: 'first_name' },
        { name: 'last_name', type: 'last_name' }, { name: 'email', type: 'email' },
        { name: 'phone', type: 'phone' }, { name: 'city', type: 'city' }
      ];
      
      const data: Row[] = [];
      for (let i = 0; i < rowCount; i++) {
        const row: Row = {};
        defaultCols.forEach((col: {name: string, type: string}) => {
          const gen = generators[col.type] || generators['number'];
          row[col.name] = gen();
        });
        data.push(row);
      }
      const output = safeUnparse(data);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'mock_data.csv' });
    }

    // ==========================================
    // ACTION: PIVOT TABLE
    // ==========================================
    else if (action === 'PIVOT') {
      const { rowField, columnField, valueField, aggregation = 'sum' } = options || {};
      const { data, headers } = await parseFile(files[0]);
      if (!rowField || !columnField || !valueField) throw new Error('Row, column, and value fields are required');
      for (const field of [rowField, columnField, valueField]) {
        if (!headers.includes(field)) throw new Error(`Column "${field}" was not found.`);
      }
      
      const pivotMap: Record<string, Record<string, number[]>> = {};
      const columnValues = new Set<string>();
      
      data.forEach(row => {
        const rowKey = String(row[rowField] ?? '');
        const colKey = String(row[columnField] ?? '');
        const val = parseFloat(String(row[valueField] ?? '0')) || 0;
        columnValues.add(colKey);
        if (!pivotMap[rowKey]) pivotMap[rowKey] = {};
        if (!pivotMap[rowKey][colKey]) pivotMap[rowKey][colKey] = [];
        pivotMap[rowKey][colKey].push(val);
      });
      
      const cols = Array.from(columnValues).sort();
      const aggregate = (vals: number[]) => {
        if (vals.length === 0) return 0;
        switch (aggregation) {
          case 'sum': return vals.reduce((a, b) => a + b, 0);
          case 'avg': return vals.reduce((a, b) => a + b, 0) / vals.length;
          case 'count': return vals.length;
          case 'min': return vals.reduce((minimum, value) => Math.min(minimum, value), Infinity);
          case 'max': return vals.reduce((maximum, value) => Math.max(maximum, value), -Infinity);
          default: return vals.reduce((a, b) => a + b, 0);
        }
      };
      
      const pivotData = Object.entries(pivotMap).map(([rowKey, colData]) => {
        const row: Row = { [rowField]: rowKey };
        cols.forEach(col => { row[col] = aggregate(colData[col] || []).toFixed(2); });
        return row;
      });
      
      const output = safeUnparse(pivotData, { columns: [rowField, ...cols] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'pivot.csv' });
    }

    // ==========================================
    // ACTION: UNPIVOT / MELT
    // ==========================================
    else if (action === 'UNPIVOT') {
      const { idColumns = [] } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const ids = idColumns.length > 0 ? idColumns : [headers[0]];
      const missingId = ids.find((id: string) => !headers.includes(id));
      if (missingId) throw new Error(`Column "${missingId}" was not found.`);
      const valueCols = headers.filter((h: string) => !ids.includes(h));
      
      const melted: Row[] = [];
      data.forEach(row => {
        valueCols.forEach((col: string) => {
          const newRow: Row = {};
          ids.forEach((id: string) => { newRow[id] = row[id]; });
          newRow['variable'] = col;
          newRow['value'] = row[col];
          melted.push(newRow);
        });
      });
      
      const output = safeUnparse(melted, { columns: [...ids, 'variable', 'value'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'unpivoted.csv' });
    }

    // ==========================================
    // ACTION: COLUMN CALCULATOR
    // ==========================================
    else if (action === 'CALCULATE') {
      const { newColumnName = 'calculated', formula } = options || {};
      if (!formula) throw new Error('Formula is required');
      const { data, headers } = await parseFile(files[0]);
      
      const processed = data.map(row => {
        let expr = formula;
        headers.forEach((h: string) => {
          const val = parseFloat(String(row[h] ?? '0')) || 0;
          const escapedHeader = h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          expr = expr.replace(new RegExp(`\\[${escapedHeader}\\]`, 'g'), String(val));
        });
        let result: string | number;
        try { result = evaluateArithmetic(expr); } catch { result = 'ERROR'; }
        return { ...row, [newColumnName]: result };
      });
      
      const output = safeUnparse(processed);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'calculated.csv' });
    }

    // ==========================================
    // ACTION: MARKDOWN TO CSV
    // ==========================================
    else if (action === 'MARKDOWN_TO_CSV') {
      const text = await readAsText(files[0]);
      const lines = text.split('\n').filter(l => l.trim().startsWith('|'));
      if (lines.length < 2) throw new Error('No markdown table found');
      
      const parseRow = (line: string) => {
        const cells: string[] = []; let current = ''; let escaped = false;
        for (const char of line.trim().replace(/^\|/,'').replace(/\|$/,'')) {
          if (escaped) { current += char; escaped = false; continue; }
          if (char === '\\') { escaped = true; continue; }
          if (char === '|') { cells.push(current.trim()); current = ''; } else current += char;
        }
        cells.push(current.trim());
        return cells.map(c => c.replace(/<br>/g, '\n'));
      };
      const headers = parseRow(lines[0]);
      const dataLines = lines.slice(2).filter(l => !l.match(/^\|[\s-:|]+\|$/));
      const data = dataLines.map(l => {
        const cells = parseRow(l);
        const row: Row = {};
        headers.forEach((h, i) => { row[h] = cells[i] || ''; });
        return row;
      });
      
      const output = safeUnparse(data, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'from_markdown.csv' });
    }

    // ==========================================
    // ACTION: HTML TO CSV
    // ==========================================
    else if (action === 'HTML_TO_CSV') {
      const text = await readAsText(files[0]);
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      const table = doc.querySelector('table');
      if (!table) throw new Error('No table found in HTML');
      
      const rows = table.querySelectorAll('tr');
      const allData: Row[] = [];
      let headers: string[] = [];
      
      rows.forEach((tr, i) => {
        const cells = tr.querySelectorAll('th, td');
        const values = Array.from(cells).map(c => c.textContent?.trim() || '');
        if (i === 0) { headers = values; }
        else {
          const row: Row = {};
          headers.forEach((h, j) => { row[h] = values[j] || ''; });
          allData.push(row);
        }
      });
      
      const output = safeUnparse(allData, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'from_html.csv' });
    }

    // ==========================================
    // ACTION: YAML TO CSV
    // ==========================================
    else if (action === 'YAML_TO_CSV') {
      const text = await readAsText(files[0]);
      const items: Row[] = [];
      let current: Row = {};
      const lines = text.split('\n');
      const decodeYamlScalar = (value: string): string => {
        const trimmed = value.trim();
        if (trimmed.startsWith('"')) {
          try { return String(JSON.parse(trimmed)); } catch { throw new Error('Invalid quoted YAML value.'); }
        }
        if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1).replace(/''/g, "'");
        return trimmed;
      };
      
      lines.forEach(line => {
        if (/^\s*-\s*$/.test(line) || line.startsWith('- ')) {
          if (Object.keys(current).length > 0) items.push(current);
          current = {};
          if (/^\s*-\s*$/.test(line)) return;
        }
        const match = line.match(/^\s*("(?:\\.|[^"\\])*"|'(?:''|[^'])*'|[^:#][^:]*?):\s*(.*)$/);
        if (match) {
          const [, rawKey, rawValue] = match;
          current[decodeYamlScalar(rawKey)] = decodeYamlScalar(rawValue);
        }
      });
      if (Object.keys(current).length > 0) items.push(current);
      
      if (items.length === 0) throw new Error('No YAML data found');
      const output = safeUnparse(items);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'from_yaml.csv' });
    }

    // ==========================================
    // ACTION: SQL INSERT TO CSV
    // ==========================================
    else if (action === 'SQL_TO_CSV') {
      const text = await readAsText(files[0]);
      const insertRegex = /INSERT\s+INTO\s+[A-Za-z_][A-Za-z0-9_]*\s*\(([^)]+)\)\s*VALUES\s*\(([^;]+)\)\s*;?/gi;
      const parseSqlList = (input: string): string[] => {
        const values: string[] = []; let current = ''; let quoted = false;
        for (let i = 0; i < input.length; i++) {
          const char = input[i];
          if (char === "'" && input[i + 1] === "'") { current += "'"; i++; continue; }
          if (char === "'") { quoted = !quoted; current += char; continue; }
          if (char === ',' && !quoted) { values.push(current.trim()); current = ''; } else current += char;
        }
        values.push(current.trim()); return values;
      };
      const rows: Row[] = [];
      let headers: string[] = [];
      
      let match;
      while ((match = insertRegex.exec(text)) !== null) {
        const cols = parseSqlList(match[1]).map(c => c.replace(/["`]/g, ''));
        const vals = parseSqlList(match[2]).map(v => /^NULL$/i.test(v) ? '' : v.replace(/^'|'$/g, '').replace(/''/g, "'"));
        if (headers.length === 0) headers = cols;
        const row: Row = {};
        cols.forEach((c, i) => { row[c] = vals[i] || ''; });
        rows.push(row);
      }
      
      if (rows.length === 0) throw new Error('No INSERT statements found');
      const output = safeUnparse(rows, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'from_sql.csv' });
    }

    // ==========================================
    // ACTION: CORRELATION ANALYSIS
    // ==========================================
    else if (action === 'CORRELATION') {
      const { data, headers } = await parseFile(files[0]);
      const numericCols = headers.filter((h: string) => {
        const vals = data.map(r => parseFloat(String(r[h] ?? ''))).filter(v => !isNaN(v));
        return vals.length > data.length * 0.5;
      });
      
      const correlations: Row[] = [];
      for (let i = 0; i < numericCols.length; i++) {
        for (let j = i + 1; j < numericCols.length; j++) {
          const col1 = numericCols[i], col2 = numericCols[j];
          const pairs = data.map(r => [parseFloat(String(r[col1])), parseFloat(String(r[col2]))]).filter(([a, b]) => !isNaN(a) && !isNaN(b));
          if (pairs.length < 3) continue;
          const n = pairs.length;
          const sum1 = pairs.reduce((a, p) => a + p[0], 0), sum2 = pairs.reduce((a, p) => a + p[1], 0);
          const sum1Sq = pairs.reduce((a, p) => a + p[0] * p[0], 0), sum2Sq = pairs.reduce((a, p) => a + p[1] * p[1], 0);
          const pSum = pairs.reduce((a, p) => a + p[0] * p[1], 0);
          const num = pSum - (sum1 * sum2 / n);
          const den = Math.sqrt((sum1Sq - sum1 * sum1 / n) * (sum2Sq - sum2 * sum2 / n));
          const r = den === 0 ? 0 : num / den;
          correlations.push({ column_1: col1, column_2: col2, correlation: r.toFixed(4) });
        }
      }
      
      const output = safeUnparse(correlations);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'correlations.csv' });
    }

    // ==========================================
    // ACTION: OUTLIER DETECTION
    // ==========================================
    else if (action === 'OUTLIERS') {
      const { column, method = 'iqr' } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      const vals = data.map((r, i) => ({ idx: i, val: parseFloat(String(r[targetCol] ?? '')) })).filter(v => !isNaN(v.val));
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      if (vals.length < 4) throw new Error(`Column "${targetCol}" needs at least four numeric values for outlier analysis.`);
      vals.sort((a, b) => a.val - b.val);
      
      const q1 = vals[Math.floor(vals.length * 0.25)]?.val ?? 0;
      const q3 = vals[Math.floor(vals.length * 0.75)]?.val ?? 0;
      const iqr = q3 - q1;
      const lower = q1 - 1.5 * iqr;
      const upper = q3 + 1.5 * iqr;
      
      let outlierIndices: Set<number>;
      let lowerBound = lower; let upperBound = upper;
      if (method === 'zscore') {
        const mean = vals.reduce((sum, item) => sum + item.val, 0) / Math.max(vals.length, 1);
        const std = Math.sqrt(vals.reduce((sum, item) => sum + ((item.val - mean) ** 2), 0) / Math.max(vals.length, 1));
        outlierIndices = new Set(vals.filter(v => std > 0 && Math.abs((v.val - mean) / std) > 3).map(v => v.idx));
        lowerBound = mean - 3 * std; upperBound = mean + 3 * std;
      } else {
        outlierIndices = new Set(vals.filter(v => v.val < lowerBound || v.val > upperBound).map(v => v.idx));
      }
      const outliers = data.filter((_, i) => outlierIndices.has(i)).map(row => ({ ...row, _outlier_reason: parseFloat(String(row[targetCol])) < lowerBound ? 'below_lower' : 'above_upper' }));
      
      const output = safeUnparse(outliers);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'outliers.csv' });
    }

    // ==========================================
    // ACTION: CURRENCY CONVERTER
    // ==========================================
    else if (action === 'CURRENCY_CONVERT') {
      const { column, rate = 1, fromCurrency = 'USD', toCurrency = 'EUR' } = options || {};
      if (!Number.isFinite(Number(rate)) || Number(rate) <= 0) throw new Error('Exchange rate must be a positive number.');
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      
      const processed = data.map(row => {
        const val = parseFloat(String(row[targetCol] ?? '').replace(/[^0-9.-]/g, ''));
        const converted = isNaN(val) ? '' : (val * Number(rate)).toFixed(2);
        return { ...row, [`${targetCol}_${toCurrency}`]: converted };
      });
      
      const output = safeUnparse(processed);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'currency_converted.csv' });
    }

    // ==========================================
    // ACTION: UNIT CONVERTER
    // ==========================================
    else if (action === 'UNIT_CONVERT') {
      const { column, fromUnit = 'km', toUnit = 'miles', factor = 0.621371 } = options || {};
      const knownFactors: Record<string, number> = {
        'km:miles': 0.621371, 'miles:km': 1.609344, 'm:miles': 0.000621371,
        'c:f': 1, 'f:c': 1, 'kg:lb': 2.2046226218, 'lb:kg': 0.45359237
      };
      const effectiveFactor = knownFactors[`${fromUnit}:${toUnit}`] ?? Number(factor);
      if (!Number.isFinite(effectiveFactor)) throw new Error('Conversion factor must be numeric.');
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      
      const processed = data.map(row => {
        const val = parseFloat(String(row[targetCol] ?? ''));
        let convertedValue = val * effectiveFactor;
        if (fromUnit === 'c' && toUnit === 'f') convertedValue = (val * 9 / 5) + 32;
        if (fromUnit === 'f' && toUnit === 'c') convertedValue = (val - 32) * 5 / 9;
        const converted = isNaN(val) ? '' : convertedValue.toFixed(4);
        return { ...row, [`${targetCol}_${toUnit}`]: converted };
      });
      
      const output = safeUnparse(processed);
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'unit_converted.csv' });
    }

    // ==========================================
    // ACTION: CSV TO PDF (Simple text output)
    // ==========================================
    else if (action === 'CSV_TO_PDF') {
      const { data, headers } = await parseFile(files[0]);
      const lines = [headers.join(' | '), '-'.repeat(Math.min(110, Math.max(20, headers.join(' | ').length))), ...data.map(row => headers.map(h => String(row[h] ?? '').replace(/[\r\n]+/g, ' ').slice(0, 40)).join(' | '))];
      const pdfEscape = (s: string) => s
        .replace(/[^\x20-\x7E]/g, '?')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');
      const linesPerPage = 55;
      const pages = Array.from({ length: Math.max(1, Math.ceil(lines.length / linesPerPage)) }, (_, pageIndex) => lines.slice(pageIndex * linesPerPage, (pageIndex + 1) * linesPerPage));
      const pageIds = pages.map((_, index) => 3 + index);
      const contentIds = pages.map((_, index) => 3 + pages.length + index);
      const fontId = 3 + pages.length * 2;
      const pageObjects = pages.map((_, index) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentIds[index]} 0 R >>`);
      const contentObjects = pages.map(pageLines => {
        const stream = `BT\n/F1 8 Tf\n40 800 Td\n${pageLines.map((line, i) => `${i ? '0 -14 Td\n' : ''}(${pdfEscape(line)}) Tj`).join('\n')}\nET`;
        return `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
      });
      const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`,
        ...pageObjects,
        ...contentObjects,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'
      ];
      let pdf = '%PDF-1.4\n'; const offsets = [0];
      objects.forEach((obj, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
      const xref = pdf.length; pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
      const blob = new Blob([pdf], { type: 'application/pdf' });
      self.postMessage({ status: 'DONE', blob, fileName: 'data_export.pdf' });
    }

  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error, action);
    console.error('[Worker Error]', error); // Log for debugging
    self.postMessage({ status: 'ERROR', message: errorMessage });
  }
};
