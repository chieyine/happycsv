import type { ToolConfig } from './registry';
import { getOutputExtension, PROCESSING_LIMITS } from './tools/spec';

export interface Faq { question: string; answer: string }

const EXTENSION_NAMES: Record<string, string> = {
  '.csv': 'CSV', '.tsv': 'TSV', '.json': 'JSON', '.ndjson': 'NDJSON (JSON Lines)', '.xlsx': 'Excel (.xlsx)', '.xls': 'Excel 97–2003 (.xls)',
  '.sql': 'SQL script', '.pdf': 'PDF', '.html': 'HTML', '.md': 'Markdown', '.yaml': 'YAML', '.yml': 'YAML', '.xml': 'XML',
  '.tex': 'LaTeX', '.php': 'PHP array', '.rb': 'Ruby array', '.txt': 'plain-text report', '.vcf': 'vCard (.vcf)',
  '.geojson': 'GeoJSON', '.ics': 'iCalendar (.ics)', '.parquet': 'Apache Parquet', '.png': 'PNG', '.jpg': 'JPEG', '.jpeg': 'JPEG', '.webp': 'WebP',
};

const listFormats = (extensions: string[]) => {
  const names = Array.from(new Set(extensions.map((ext) => EXTENSION_NAMES[ext.toLowerCase()] || ext.replace('.', '').toUpperCase())));
  if (names.length <= 1) return names[0] || '';
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
};

/** Mirrors the formats the workspace lets people paste as text (ToolShell). */
const PASTEABLE = new Set(['.csv', '.tsv', '.txt', '.json', '.ndjson', '.jsonl', '.xml', '.yaml', '.yml', '.sql', '.md', '.html', '.htm', '.vcf', '.ics', '.geojson']);

/** True when one of the existing questions already covers this topic. */
const covered = (faqs: Faq[], pattern: RegExp) => faqs.some((faq) => pattern.test(faq.question));

/**
 * Questions people (and answer engines) ask about any browser tool, answered
 * from the same tool records the workspace uses, so every claim is checkable:
 * accepted formats, output format, batch support and processing limits.
 * Questions already covered by a tool's own FAQs are skipped.
 */
export function standardToolFaqs(tool: ToolConfig, existing: Faq[] = []): Faq[] {
  const name = tool.title;
  const inputs = Object.values(tool.accepts).flat();
  const needsFile = inputs.length > 0 && tool.maxFiles > 0;
  const output = getOutputExtension(tool.action, inputs[0] || '.csv');
  const faqs: Faq[] = [];

  if (!covered(existing, /upload|server|private|privacy|leave (my|your)/i)) {
    faqs.push({
      question: `Is my file uploaded when I use ${name}?`,
      answer: needsFile
        ? 'No. HappyCSV reads and processes the file inside your browser tab with a Web Worker, and the result is saved straight to your device. Your data is not sent to HappyCSV or any other server, and no account is needed.'
        : 'No file is needed. The data is generated inside your browser tab and saved straight to your device; nothing is sent to a server, and no account is needed.',
    });
  }

  if (!covered(existing, /free|cost|price|pay|sign[ -]?up|account/i)) {
    faqs.push({
      question: `Is ${name} free?`,
      answer: `Yes. ${name} is free to use without an account, a sign-up or an email address. Because the work happens on your own device, there is no per-file server cost to pass on.`,
    });
  }

  if (needsFile && !covered(existing, /format|file types?|accept|which files|\.(csv|xlsx|json)/i)) {
    faqs.push({
      question: `Which file types does ${name} accept?`,
      answer: `It accepts ${listFormats(inputs)} files. You can drop a file onto the workspace or choose one from your device${inputs.some((ext) => PASTEABLE.has(ext.toLowerCase())) ? ', or paste the data in as text' : ''}.`,
    });
  }

  if (!covered(existing, /download|output|result|get back|what do i get/i)) {
    const batchNote = tool.supportsBatch ? ' When you process several files at once, the results are downloaded together as a ZIP archive.' : '';
    faqs.push({
      question: `What does ${name} produce?`,
      answer: `You get a ${listFormats([output])} file, previewed in the page before you download it.${batchNote}`,
    });
  }

  if (needsFile && !covered(existing, /large|size|limit|how big|rows/i)) {
    faqs.push({
      question: `How large a file can ${name} handle?`,
      answer: `${PROCESSING_LIMITS} Because processing happens in your browser, very large files depend on your device's memory.`,
    });
  }

  if (needsFile && !covered(existing, /multiple|several|batch|many files|at once/i)) {
    faqs.push({
      question: `Can ${name} process several files at once?`,
      answer: tool.supportsBatch
        ? 'Yes. Batch mode takes up to 50 files (500 MB combined), applies the same settings to each, and downloads the results as a ZIP archive.'
        : tool.maxFiles > 1
          ? `Yes. It takes up to ${tool.maxFiles} files in one run and combines them into a single result.`
          : 'It works on one file at a time. Run it again for each additional file.',
    });
  }

  return faqs;
}

/** A tool page's full FAQ list: its own questions first, then the standard ones it does not already answer. */
export const toolPageFaqs = (tool: ToolConfig, own: Faq[] = []): Faq[] => [...own, ...standardToolFaqs(tool, own)];
