import { safeUnparse } from '@/lib/export-safety';
import type { Row } from '@/lib/tools/types';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import { generatedColumns, uniqueColumnName } from './columns';
import type { ProcessingContext } from './context';
import { assertTableSize, MAX_OUTPUT_BYTES } from './limits';
import { readWorkbook, sheetTable } from './table-io';
import { strictNumber } from './values';
import { createTextPdf } from './text-pdf';

export async function processBinary(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, batchMode, parseFile, emit, processBatch } = context;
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
      emit({ status: 'DONE', blob: new Blob([parquetBuffer], { type: 'application/vnd.apache.parquet' }), fileName: 'data.parquet' });

    return true;
  }

  if (action === 'PARQUET_TO_CSV') {
      const [{ tableFromIPC }, parquet] = await Promise.all([
        import('apache-arrow'),
        import('parquet-wasm/bundler'),
      ]);
      const parquetBytes = new Uint8Array(await files[0].arrayBuffer());
      const wasmTable = parquet.readParquet(parquetBytes);
      const arrowTable = tableFromIPC(wasmTable.intoIPCStream());
      assertTableSize(arrowTable.numRows, arrowTable.numCols);
      const rows = arrowTable.toArray().map((row) => ({ ...row } as Row));
      const headers = arrowTable.schema.fields.map((field) => field.name);
      emit({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: headers })], { type: 'text/csv' }), fileName: 'data.csv' });

    return true;
  }

  if (action === 'EXCEL_TO_CSV') {
    const mode = options.mode || 'single';
    if (!['single','all','merge'].includes(mode)) throw new Error('Choose a supported sheet mode.');
    if (batchMode && mode !== 'single') throw new Error('Choose one sheet per workbook for a batch, or process one workbook at a time.');
    const bom = options.includeBom ? '\uFEFF' : '';
    const convert = async (file: File) => {
      const workbook = readWorkbook(await file.arrayBuffer());
      const selected = options.selectedSheet || workbook.SheetNames[0];
      if (!workbook.Sheets[selected]) throw new Error('The selected sheet is missing from ' + file.name + '. Choose the first-sheet option to process different workbook layouts.');
      const { data, headers } = sheetTable(workbook.Sheets[selected]);
      if (!data.length) throw new Error('The selected worksheet contains no data rows.');
      return { blob: new Blob([bom + safeUnparse(data, { columns: headers })], { type: 'text/csv;charset=utf-8' }), fileName: 'converted.csv' };
    };
    if (mode === 'single') {
      if (batchMode && files.length > 1) await processBatch(action, files, options, convert);
      else emit({ status: 'DONE', ...await convert(files[0]) });
    } else {
      const workbook = readWorkbook(await files[0].arrayBuffer());
      const sheets = workbook.SheetNames.map((name) => ({ name, ...sheetTable(workbook.Sheets[name]) }));
      if (mode === 'all') {
        const zip = new JSZip(); const used = new Set<string>(); let totalBytes = 0;
        for (const sheet of sheets) {
          if (!sheet.data.length) continue;
          const blob = new Blob([bom + safeUnparse(sheet.data, { columns: sheet.headers })], { type: 'text/csv;charset=utf-8' });
          totalBytes += blob.size;
          if (totalBytes > MAX_OUTPUT_BYTES) throw new Error('The combined sheet exports exceed 128 MB.');
          zip.file(uniqueColumnName(sheet.name.replace(/[^a-z0-9]/gi, '_') || 'sheet', used) + '.csv', blob);
        }
        emit({ status: 'DONE', blob: await zip.generateAsync({ type: 'blob' }), fileName: 'all_sheets.zip' });
      } else {
        const headers = [...new Set(sheets.flatMap((sheet) => sheet.headers))];
        const name = generatedColumns(headers, ['_SHEET'])[0];
        assertTableSize(sheets.reduce((sum, sheet) => sum + sheet.data.length, 0), headers.length + 1);
        const data = sheets.flatMap((sheet) => sheet.data.map((row) => ({ ...row, [name]: sheet.name })));
        if (!data.length) throw new Error('The workbook contains no data rows.');
        emit({ status: 'DONE', blob: new Blob([bom + safeUnparse(data, { columns: [name, ...headers] })], { type: 'text/csv;charset=utf-8' }), fileName: 'merged_sheets.csv' });
      }
    }
    return true;
  }

  if (action === 'CSV_TO_EXCEL') {
      const sanitizeSheetName = (raw?: string) => {
        const cleaned = String(raw || '').replace(/[\[\]:*?/\\]/g, '').trim().slice(0, 31);
        return cleaned || 'Sheet1';
      };
      const sheetName = sanitizeSheetName(options.sheetName);
      const autoFit = options.autoFitColumns !== false;
      const sourceEncoding = options.sourceEncoding || 'utf-8';
      const convertCsvToExcel = async (file: File) => {
        const { data, headers } = await parseFile(file, sourceEncoding);
        const wb = XLSX.utils.book_new();
        // XLSX string cells are never evaluated as formulas, so values are written as-is (no
        // apostrophe prefix, which Excel would display as literal text). Plain decimals become real
        // numbers; identifiers such as 00123 stay text because strictNumber rejects them.
        const safeHeaders = headers.map((header, index) => header || `column_${index + 1}`);
        const safeRows = data.map((row) => headers.map((header) => {
          const value = row[header];
          const number = strictNumber(value);
          return Number.isFinite(number) && String(value).trim() === String(value) ? number : (value ?? '');
        }));
        const ws = XLSX.utils.aoa_to_sheet([safeHeaders, ...safeRows]);
        if (autoFit) {
          const sampleRows = safeRows.slice(0, 500);
          ws['!cols'] = safeHeaders.map((header, colIndex) => {
            let maxLen = header.length;
            for (const row of sampleRows) {
              const len = String(row[colIndex] ?? '').length;
              if (len > maxLen) maxLen = len;
            }
            return { wch: Math.min(50, Math.max(10, maxLen + 2)) };
          });
        }
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbout], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        return { blob, fileName: 'converted.xlsx' };
      };
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, convertCsvToExcel);
      } else {
        emit({ status: 'DONE', ...(await convertCsvToExcel(files[0])) });
      }

    return true;
  }

  if (action === 'PDF_TO_CSV') {
    throw new Error('PDF extraction must run through the PDF processing client. Reload the page and try again.');
  }

  if (action === 'IMAGE_TO_EXCEL') {
      const Tesseract = await import('tesseract.js');
      // Inside a Web Worker, tesseract.js leaves relative paths unresolved and its blob-wrapped
      // sub-worker cannot resolve them, so pass absolute same-origin URLs and load the worker directly.
      const asset = (path: string) => new URL(path, self.location.origin).href;
      const worker = await Tesseract.createWorker('eng', 1, {
        workerPath: asset('/tesseract/worker.min.js'),
        corePath: asset('/tesseract'),
        langPath: asset('/tesseract/lang-data'),
        workerBlobURL: false,
        gzip: true,
      });
      try {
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
          emit({ status: 'DONE', blob, fileName: 'extracted.xlsx' });
        }
      } finally {
        await worker.terminate();
      }
    
    return true;
  }

  if (action === 'CSV_TO_PDF') {
    const { data, headers } = await parseFile(files[0]);
    emit({ status: 'DONE', blob: createTextPdf(data, headers), fileName: 'data_export.pdf' });
    return true;
  }
  return false;
}
