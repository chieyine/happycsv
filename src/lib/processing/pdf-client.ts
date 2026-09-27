import { safeUnparse } from '@/lib/export-safety';
import type { FileResult } from '@/lib/tools/types';
import { assertActionInput, assertOutput, MAX_OUTPUT_BYTES } from './limits';

/** PDF.js needs its own worker plus a document-side controller. */
export async function extractPdf(file: File, signal: AbortSignal, progress: (value: number) => void): Promise<FileResult> {
  assertActionInput('PDF_TO_CSV', [file]);
  const pdfjs = await import('pdfjs-dist');
  if (signal.aborted) throw new Error('Processing cancelled.');
  const port = new Worker(new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url), { type: 'module' });
  const worker = pdfjs.PDFWorker.create({ port });
  let task: ReturnType<typeof pdfjs.getDocument> | undefined;
  const abort = () => { void task?.destroy().catch(() => {}); worker.destroy(); port.terminate(); };
  signal.addEventListener('abort', abort, { once: true });
  try {
    const buffer = await file.arrayBuffer();
    if (signal.aborted) throw new Error('Processing cancelled.');
    task = pdfjs.getDocument({ data: buffer, worker, useSystemFonts: false });
    const document = await task.promise;
    if (document.numPages > 500) throw new Error('PDF extraction is limited to 500 pages. Split the document first.');
    const rows: { page: number; text: string }[] = [];
    let textSize = 0;
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
      if (signal.aborted) throw new Error('Processing cancelled.');
      const page = await document.getPage(pageNumber);
      try {
        const content = await page.getTextContent();
        const text = content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim();
        if (!text) throw new Error(`Page ${pageNumber} has no selectable text. Scanned and empty pages are unsupported.`);
        textSize += text.length;
        if (textSize > MAX_OUTPUT_BYTES / 2) throw new Error('Extracted PDF text exceeds the output limit. Split the PDF first.');
        rows.push({ page: pageNumber, text });
        progress(Math.round(pageNumber / document.numPages * 100));
      } finally { page.cleanup(); }
    }
    const blob = new Blob([safeUnparse(rows)], { type: 'text/csv;charset=utf-8' });
    assertOutput(blob);
    return { blob, fileName: file.name.replace(/\.pdf$/i, '') + '_text.csv', message: 'One row per page. Review text order; table structure is not reconstructed.' };
  } finally {
    signal.removeEventListener('abort', abort);
    try {
      if (signal.aborted) void task?.destroy().catch(() => {});
      else await task?.destroy();
    } finally { worker.destroy(); port.terminate(); }
  }
}
