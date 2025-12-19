import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import _ from 'lodash';
import { parseFullName } from 'parse-full-name';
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

// Error message mapping for better UX
const getErrorMessage = (error: Error, action: string): string => {
  const errorName = error.name;
  const errorMessage = error.message;
  
  // Check for specific error patterns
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
  
  // Default to a more helpful generic message
  return `Processing error: ${errorMessage}. Please check your file format and try again. If the problem persists, try a different file.`;
};

// Helper: Get output file extension based on action
const getOutputExtension = (action: string, originalExt: string): string => {
  const extensionMap: Record<string, string> = {
    'EXCEL_TO_CSV': '.csv',
    'CSV_TO_EXCEL': '.xlsx',
    'JSON_TO_CSV': '.csv',
    'CSV_TO_JSON': '.json',
    'CSV_TO_SQL': '.sql',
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
  let successCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      // Report progress
      const progress = Math.round(((i + 1) / files.length) * 100);
      self.postMessage({
        status: 'PROGRESS',
        progress,
        message: `Processing file ${i + 1} of ${files.length}: ${file.name}`
      });

      // Process individual file
      const result = await processFunction(file, options);
      
      // Add to ZIP
      const fileName = getOutputFileName(file.name, action);
      zip.file(fileName, result.blob);
      successCount++;
      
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

    // --- HELPER: Parse Any File to JSON ---
    const parseFile = async (file: File): Promise<{ data: Row[], headers: string[] }> => {
      if (file.name.endsWith('.xlsx')) {
        const buffer = await readAsBuffer(file);
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const data = XLSX.utils.sheet_to_json<Row>(workbook.Sheets[sheetName]);
        const headers = data.length > 0 ? Object.keys(data[0]) : [];
        
        // Check for empty file
        if (data.length === 0 && headers.length === 0) {
          throw new Error('File appears to be empty. No data found in the Excel file.');
        }
        
        return { data, headers };
      } else {
        const text = await readAsText(file);
        const result = Papa.parse<Row>(text, { header: true, skipEmptyLines: true });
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

    // ==========================================
    // ACTION: MERGE CSVs
    // ==========================================
    if (action === 'MERGE') {
      const chunks: string[] = [];
      let headers: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await new Promise<void>((resolve, reject) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            step: (results, parser) => {
              if (i === 0 && headers.length === 0) {
                headers = results.meta.fields || [];
                // Add header row only once
                chunks.push(Papa.unparse([headers], { header: false }) + '\n'); 
                // Papa.unparse with 1 row array treats it as data, so we might need to be careful. 
                // Actually Papa.unparse([{}], {columns: headers}) writes header. 
                // Let's just write headers manually or use unparse on the first chunk with header: true.
              }
              
              // Normalize row to match headers
              const row = results.data as Row;
              // We need to ensure order matches headers. Papa.unparse does this if we pass columns.
              // But unparse expects an array. 'step' gives one row.
              const csv = Papa.unparse([row], { 
                header: false, 
                columns: headers 
              });
              chunks.push(csv + '\n');
            },
            complete: () => {
              resolve();
            },
            error: (err) => {
              reject(err);
            }
          });
        });
        
        // Report progress
        self.postMessage({ status: 'PROGRESS', progress: Math.round(((i + 1) / files.length) * 100) });
      }

      const blob = new Blob(chunks, { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'happy_merged.csv' });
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
              const csv = Papa.unparse(currentChunk, { columns: headers });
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
              const csv = Papa.unparse(currentChunk, { columns: headers });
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
      const grouped = _.groupBy(data, column);
      const zip = new JSZip();

      for (const [key, group] of Object.entries(grouped)) {
        const safeKey = key.replace(/[^a-z0-9]/gi, '_');
        const csv = Papa.unparse(group, { columns: headers });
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
      const setA = new Set(normalizedA.map(r => JSON.stringify(r)));
      const setB = new Set(normalizedB.map(r => JSON.stringify(r)));

      const onlyInA = normalizedA.filter(r => !setB.has(JSON.stringify(r)));
      const onlyInB = normalizedB.filter(r => !setA.has(JSON.stringify(r)));

      // Create a combined report with normalized headers
      const report = [
        ...onlyInA.map(r => ({ ...r, _SOURCE: files[0].name, _STATUS: 'Unique to File A' })),
        ...onlyInB.map(r => ({ ...r, _SOURCE: files[1].name, _STATUS: 'Unique to File B' }))
      ];

      const output = Papa.unparse(report, { columns: [...normalizedHeaders, '_SOURCE', '_STATUS'] });
      const blob = new Blob([output], { type: 'text/csv' });
      self.postMessage({ status: 'DONE', blob, fileName: 'comparison_report.csv' });
    }

    // ==========================================
    // ACTION: JSON TO CSV
    // ==========================================
    else if (action === 'JSON_TO_CSV') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const text = await readAsText(file);
          let jsonData;
          try {
            jsonData = JSON.parse(text);
          } catch (e) {
            throw new Error("Invalid JSON file.");
          }
          if (!Array.isArray(jsonData)) jsonData = [jsonData];
          const output = Papa.unparse(jsonData);
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'converted.csv' };
        });
      } else {
        const text = await readAsText(files[0]);
        let jsonData;
        try {
          jsonData = JSON.parse(text);
        } catch (e) {
          throw new Error("Invalid JSON file.");
        }
        if (!Array.isArray(jsonData)) jsonData = [jsonData];
        const output = Papa.unparse(jsonData);
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv' });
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
          const tableName = options?.tableName || 'my_table';
          const VALID_TABLE_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
          if (!VALID_TABLE_NAME_REGEX.test(tableName)) {
            throw new Error('Invalid table name.');
          }
          const safeHeaders = headers.map(h => `\"${String(h).replace(/\"/g, '\"\"')}\"`);          const statements = data.map(row => {
            const values = headers.map(h => {
              const val = row[h];
              if (val === null || val === undefined) return 'NULL';
              if (typeof val === 'number') return val;
              return `'${String(val).replace(/'/g, "''")}'`;
            });
            return `INSERT INTO ${tableName} (${safeHeaders.join(', ')}) VALUES (${values.join(', ')});`;
          });
          const output = statements.join('\n');
          const blob = new Blob([output], { type: 'text/sql' });
          return { blob, fileName: 'data.sql' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const tableName = options?.tableName || 'my_table';
        const VALID_TABLE_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
        if (!VALID_TABLE_NAME_REGEX.test(tableName)) {
          throw new Error('Invalid table name. Only letters, numbers, and underscores are allowed. Must start with a letter or underscore.');
        }
        const safeHeaders = headers.map(h => `\"${String(h).replace(/\"/g, '\"\"')}\"`);        
        const statements = data.map(row => {
          const values = headers.map(h => {
            const val = row[h];
            if (val === null || val === undefined) return 'NULL';
            if (typeof val === 'number') return val;
            return `'${String(val).replace(/'/g, "''")}'`;
          });
          return `INSERT INTO ${tableName} (${safeHeaders.join(', ')}) VALUES (${values.join(', ')});`;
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
                
                const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
              const csv = Papa.unparse([newRow], { 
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
                
                const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
              
              const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
                
                const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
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
              
              const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const newRow: Row = {};
                
                for (const key in row) {
                  let val = row[key];
                  if (typeof val === 'string' && val.length > 5 && !isNaN(Date.parse(val))) {
                     try {
                       const d = new Date(val);
                       const iso = d.toISOString().split('T')[0];
                       val = iso;
                     } catch (e) {
                       // ignore
                     }
                  }
                  newRow[key] = val;
                }
                
                const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              const newRow: Row = {};
              
              for (const key in row) {
                let val = row[key];
                if (typeof val === 'string' && val.length > 5 && !isNaN(Date.parse(val))) {
                   try {
                     const d = new Date(val);
                     const iso = d.toISOString().split('T')[0];
                     val = iso;
                   } catch (e) {
                     // ignore
                   }
                }
                newRow[key] = val;
              }
              
              const csv = Papa.unparse([newRow], { header: false, columns: headers });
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
          finalHeaders = finalHeaders.map(h => renameMap[h] || h);
          
          const effectiveOrder = newColumnOrder || columnOrder;
          if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
            finalHeaders = effectiveOrder.filter((col: string) => finalHeaders.includes(col));
          }
          
          const processed = data.map(row => {
            const newRow: Row = {};
            finalHeaders.forEach(header => {
              const originalHeader = Object.keys(renameMap).find(k => renameMap[k] === header) || header;
              newRow[header] = row[originalHeader] || row[header] || '';
            });
            return newRow;
          });

          const output = Papa.unparse(processed, { columns: finalHeaders });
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
        finalHeaders = finalHeaders.map(h => renameMap[h] || h);
        
        // Step 3: Apply custom order if specified
        const effectiveOrder = newColumnOrder || columnOrder;
        if (effectiveOrder && Array.isArray(effectiveOrder) && effectiveOrder.length > 0) {
          // Reorder based on effectiveOrder, keeping only those specified
          finalHeaders = effectiveOrder.filter((col: string) => finalHeaders.includes(col));
        }
        
        // Process data with new column structure
        const processed = data.map(row => {
          const newRow: Row = {};
          finalHeaders.forEach(header => {
            // Find original column name (before rename)
            const originalHeader = Object.keys(renameMap).find(k => renameMap[k] === header) || header;
            newRow[header] = row[originalHeader] || row[header] || '';
          });
          return newRow;
        });

        const output = Papa.unparse(processed, { columns: finalHeaders });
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const rowHash = JSON.stringify(row);
                
                if (!seenHashes.has(rowHash)) {
                  seenHashes.add(rowHash);
                  const csv = Papa.unparse([row], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              totalRows++;
              
              // Create hash of row for deduplication
              const rowHash = JSON.stringify(row);
              
              if (!seenHashes.has(rowHash)) {
                seenHashes.add(rowHash);
                uniqueRows++;
                
                const csv = Papa.unparse([row], {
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
      const selectedSheet = options?.selectedSheet || workbook.SheetNames[0];
      
      if (mode === 'single') {
        if (batchMode && files.length > 1) {
          // Batch mode for single sheet conversion
          await processBatch(action, files, options, async (file) => {
            const buffer = await readAsBuffer(file);
            const workbook = XLSX.read(buffer, { type: 'array' });
            const selectedSheet = options?.selectedSheet || workbook.SheetNames[0];
            const data = XLSX.utils.sheet_to_json(workbook.Sheets[selectedSheet]);
            
            if (data.length === 0) {
              throw new Error('Selected sheet appears to be empty. No data found.');
            }
            
            const output = Papa.unparse(data);
            const blob = new Blob([output], { type: 'text/csv' });
            return { blob, fileName: 'converted.csv' };
          });
        } else {
          // Single file - Original behavior
          const data = XLSX.utils.sheet_to_json(workbook.Sheets[selectedSheet]) as Record<string, unknown>[];
          const headers = data.length > 0 ? Object.keys(data[0]) : [];
          
          if (data.length === 0 && headers.length === 0) {
            throw new Error('Selected sheet appears to be empty. No data found.');
          }
          
          const output = Papa.unparse(data);
          const blob = new Blob([output], { type: 'text/csv' });
          self.postMessage({ status: 'DONE', blob, fileName: 'converted.csv' });
        }
      }
      else if (mode === 'all') {
        // Convert all sheets to separate files in ZIP
        const zip = new JSZip();
        workbook.SheetNames.forEach((sheetName, idx) => {
          const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
          const csv = Papa.unparse(data);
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
        workbook.SheetNames.forEach((sheetName, idx) => {
          const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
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
        
        const output = Papa.unparse(allData);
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
          const ws = XLSX.utils.json_to_sheet(data, { header: headers });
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
        const ws = XLSX.utils.json_to_sheet(data, { header: headers });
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
          
          const output = Papa.unparse(processed);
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
        
        const output = Papa.unparse(processed);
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
          
          const output = Papa.unparse(transposed);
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
        
        const output = Papa.unparse(transposed);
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
                  chunks.push(Papa.unparse([headers], { header: false }) + '\n');
                }
                
                const row = results.data as Row;
                const hasContent = Object.values(row).some(val => {
                  if (val === null || val === undefined) return false;
                  if (typeof val === 'string') return val.trim() !== '';
                  return true;
                });
                
                if (hasContent) {
                  const csv = Papa.unparse([row], { header: false, columns: headers });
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
                chunks.push(Papa.unparse([headers], { header: false }) + '\n');
              }
              
              const row = results.data as Row;
              totalRows++;
              
              const hasContent = Object.values(row).some(val => {
                if (val === null || val === undefined) return false;
                if (typeof val === 'string') return val.trim() !== '';
                return true;
              });
              
              if (hasContent) {
                const csv = Papa.unparse([row], { header: false, columns: headers });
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
          const output = Papa.unparse(data, { columns: headers });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'repaired.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const output = Papa.unparse(data, { columns: headers });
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
          const output = Papa.unparse(processed, { columns: headers });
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

        const output = Papa.unparse(processed, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'anonymized.csv' });
      }
    }

    // ==========================================
    // ACTION: HASH DATA
    // ==========================================
    else if (action === 'HASH_DATA') {
      const hashValue = async (val: string, algo: string) => {
        const msgBuffer = new TextEncoder().encode(val);
        const hashBuffer = await crypto.subtle.digest(algo || 'SHA-256', msgBuffer);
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
                  try {
                    val = await hashValue(val, algo);
                  } catch (e) {
                    console.error("Hash error", e);
                  }
                }
                newRow[key] = val;
              }
              return newRow;
            }));
            processed.push(...batchProcessed);
          }
          
          const output = Papa.unparse(processed, { columns: headers });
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
                try {
                  val = await hashValue(val, algo);
                } catch (e) {
                  console.error("Hash error", e);
                }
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

        const output = Papa.unparse(processed, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'hashed.csv' });
      }
    }


    // ==========================================
    // ACTION: PDF TO CSV
    // ==========================================
    // ==========================================
    // ACTION: PDF TO CSV
    // ==========================================
    else if (action === 'PDF_TO_CSV') { // Renamed from PDF_TABLE_CSV
      // Dynamic import to reduce initial bundle size
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const arrayBuffer = await readAsBuffer(file);
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          
          // Very simple CSV conversion (one column)
          const csv = Papa.unparse([[fullText]], { header: false });
          const blob = new Blob([csv], { type: 'text/csv' });
          return { blob, fileName: 'extracted.csv' };
        });
      } else {
        const arrayBuffer = await readAsBuffer(files[0]);
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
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
        
        const csv = Papa.unparse([[fullText]], { header: false });
        const blob = new Blob([csv], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'extracted.csv' });
      }
    }

    // ==========================================
    // ACTION: IMAGE TO EXCEL
    // ==========================================
    else if (action === 'IMAGE_TO_EXCEL') {
      const Tesseract = await import('tesseract.js');
      const worker: any = await Tesseract.createWorker();
      await worker.loadLanguage('eng');
      await worker.initialize('eng');

      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { data: { text } } = await worker.recognize(file);
          // Simple text to Excel (one cell)
          const wb = XLSX.utils.book_new();
          const ws = XLSX.utils.aoa_to_sheet([[text]]);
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
        const ws = XLSX.utils.aoa_to_sheet([[text]]);
        XLSX.utils.book_append_sheet(wb, ws, "Extracted Text");
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbout], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        self.postMessage({ status: 'DONE', blob, fileName: 'extracted.xlsx' });
      }
      await worker.terminate();
    }

    // ==========================================
    // ACTION: CSV TO MARKDOWN
    // ==========================================
    else if (action === 'CSV_TO_MARKDOWN') {
      const generateMarkdownTable = (headers: string[], data: Row[]): string => {
        const headerRow = '| ' + headers.join(' | ') + ' |';
        const separator = '| ' + headers.map(() => '---').join(' | ') + ' |';
        const dataRows = data.map(row => {
          const cells = headers.map(h => {
            const val = row[h];
            return String(val ?? '').replace(/\|/g, '\\|');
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
      const escapeYaml = (val: unknown): string => {
        const str = String(val ?? '');
        if (/[:\{\}\[\],&*#?|\-<>=!%@\\]/.test(str) || 
            /^(true|false|null|yes|no)$/i.test(str) ||
            /^[0-9]/.test(str) ||
            str.includes('\n')) {
          return `"${str.replace(/"/g, '\\"')}"`;
        }
        return str || '""';
      };
      
      const generateYAML = (data: Row[]): string => {
        const lines = data.map(row => {
          const entries = Object.entries(row)
            .map(([key, val]) => `  ${key}: ${escapeYaml(val)}`)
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
          const csv = Papa.unparse(result.data);
          const blob = new Blob([csv], { type: 'text/csv' });
          return { blob, fileName: 'converted.csv' };
        });
      } else {
        const text = await readAsText(files[0]);
        const result = Papa.parse(text, { delimiter: '\t', header: true, skipEmptyLines: true });
        const csv = Papa.unparse(result.data);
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
          const output = Papa.unparse(result, { columns: [...headers, '_DUPLICATE_GROUP', '_SIMILARITY'] });
          const blob = new Blob([output], { type: 'text/csv' });
          return { blob, fileName: 'fuzzy_duplicates.csv' };
        });
      } else {
        const { data, headers } = await parseFile(files[0]);
        const targetColumn = column || headers[0];
        const result = findFuzzyDuplicates(data, headers, targetColumn, threshold, similarity);
        const output = Papa.unparse(result, { columns: [...headers, '_DUPLICATE_GROUP', '_SIMILARITY'] });
        const blob = new Blob([output], { type: 'text/csv' });
        self.postMessage({ status: 'DONE', blob, fileName: 'fuzzy_duplicates.csv' });
      }
    }
  } catch (error: any) {
    const errorMessage = getErrorMessage(error, action);
    console.error('[Worker Error]', error); // Log for debugging
    self.postMessage({ status: 'ERROR', message: errorMessage });
  }
};