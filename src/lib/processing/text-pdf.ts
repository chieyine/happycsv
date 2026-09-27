import type { Row } from '@/lib/tools/types';

/** A complete, wrapped ASCII text report. Never replace or truncate unsupported text. */
export function createTextPdf(rows: Row[], headers: string[]): Blob {
  const lines: string[] = [];
  const append = (value: string) => {
    if (/[^\x20-\x7e\t\r\n]/.test(value)) throw new Error('PDF text reports support ASCII characters only. Use Excel or CSV to preserve Unicode text.');
    for (const line of value.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')) {
      if (!line) lines.push('');
      else for (let index = 0; index < line.length; index += 88) lines.push(line.slice(index, index + 88));
    }
    if (lines.length > 11_000) throw new Error('The PDF report exceeds 200 pages. Split the data or use CSV/Excel.');
  };
  rows.forEach((row, index) => {
    append(`Record ${index + 1}`);
    headers.forEach((header) => append(`${header}: ${String(row[header] ?? '')}`));
    append('');
  });
  if (!lines.length) append('No data rows.');
  const escape = (text: string) => text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const pages = Array.from({ length: Math.ceil(lines.length / 55) }, (_, index) => lines.slice(index * 55, (index + 1) * 55));
  const pageIds = pages.map((_, index) => 3 + index);
  const contentIds = pages.map((_, index) => 3 + pages.length + index);
  const fontId = 3 + pages.length * 2;
  const pageObjects = pages.map((_, index) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentIds[index]} 0 R >>`);
  const contentObjects = pages.map((page) => {
    const stream = `BT\n/F1 10 Tf\n40 800 Td\n${page.map((line, index) => `${index ? '0 -14 Td\n' : ''}(${escape(line)}) Tj`).join('\n')}\nET`;
    return `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`, ...pageObjects, ...contentObjects, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'];
  let pdf = '%PDF-1.4\n'; const offsets: number[] = [];
  objects.forEach((object, index) => { offsets.push(pdf.length); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}
