import { streamCsv } from '@/lib/csv';
import { csvHeader, safeUnparse } from '@/lib/export-safety';
import type { Row } from '@/lib/tools/types';
import { generatedColumns } from './columns';
import type { ProcessingContext } from './context';
import { MAX_FUZZY_ROWS, MAX_OUTPUT_BYTES } from './limits';
import { standardizeDateValue } from './values';

export async function processCleaning(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, batchMode, parseFile, readAsBuffer, emit, processBatch } = context;
  if (action === 'CSV_FIX_HEADERS') {
      const { data, headers } = await parseFile(files[0]);
      const used = new Set<string>();
      const normalizedHeaders = headers.map((header, index) => {
        // Fold accents (Prénom → prenom) but keep letters from any script (東京 stays 東京).
        const base = String(header || '').normalize('NFKD').replace(/\p{M}+/gu, '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '') || `column_${index + 1}`;
        let name = base;
        let suffix = 2;
        while (used.has(name)) name = `${base}_${suffix++}`;
        used.add(name);
        return name;
      });
      const rows = data.map((row) => Object.fromEntries(headers.map((header, index) => [normalizedHeaders[index], row[header] ?? ''])));
      emit({ status: 'DONE', blob: new Blob([safeUnparse(rows, { columns: normalizedHeaders })], { type: 'text/csv' }), fileName: 'headers-fixed.csv' });

    return true;
  }

  if (['FIND_REPLACE', 'CASE_CONVERT', 'TRIM_WHITESPACE', 'STANDARDIZE_DATES', 'DEDUPE', 'REMOVE_EMPTY_ROWS'].includes(action)) {
      if (action === 'FIND_REPLACE' && !options?.findText) throw new Error('Find text is required.');
      const names: Record<string, string> = {
        FIND_REPLACE: 'replaced.csv', CASE_CONVERT: 'case_converted.csv',
        TRIM_WHITESPACE: 'trimmed.csv', STANDARDIZE_DATES: 'dates_standardized.csv',
        DEDUPE: 'cleaned_data.csv', REMOVE_EMPTY_ROWS: 'cleaned.csv',
      };
      const processFile = async (file: File) => {
        const chunks: string[] = [];
        let outputSize = 0;
        const append = (chunk: string) => { outputSize += chunk.length; if (outputSize > MAX_OUTPUT_BYTES / 2) throw new Error('The transformed text exceeds the output limit. Split the file first.'); chunks.push(chunk); };
        const seen = new Set<string>();
        await streamCsv(file, (headers) => {
          append(csvHeader(headers) + '\r\n');
        }, (row, headers) => {
          if (action === 'DEDUPE') {
            const key = JSON.stringify(headers.map((header) => String(row[header] ?? '')));
            if (seen.has(key)) return;
            seen.add(key);
          }
          if (action === 'REMOVE_EMPTY_ROWS' && !Object.values(row).some((value) => String(value ?? '').trim())) return;
          const processed = Object.fromEntries(headers.map((header) => {
            let value = row[header];
            if (typeof value === 'string') {
              if (action === 'FIND_REPLACE') value = value.split(options.findText || '').join(options.replaceText || '');
              else if (action === 'TRIM_WHITESPACE') value = value.trim();
              else if (action === 'STANDARDIZE_DATES') value = standardizeDateValue(value);
              else if (action === 'CASE_CONVERT') {
                const mode = options?.caseType || 'title';
                value = mode === 'upper' ? value.toUpperCase() : mode === 'lower' ? value.toLowerCase()
                  : value.toLowerCase().replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
              }
            }
            return [header, value];
          }));
          append(safeUnparse([processed], { header: false, columns: headers }) + '\r\n');
        }, (progress) => emit({ status: 'PROGRESS', progress }));
        return { blob: new Blob(chunks, { type: 'text/csv' }), fileName: names[action] };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, processFile);
      else emit({ status: 'DONE', ...await processFile(files[0]) });
    
    return true;
  }

  if (action === 'REPAIR_CSV') {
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
        emit({ status: 'DONE', blob, fileName: 'repaired.csv' });
      }
    
    return true;
  }

  if (action === 'FIX_ENCODING') {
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
        emit({ status: 'DONE', blob, fileName: 'utf8_fixed.csv' });
      }
    
    return true;
  }

  if (action === 'FUZZY_DEDUPE') {
    const threshold = options.threshold ?? 0.8;
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) throw new Error('Similarity must be between 0 and 1.');
    // Levenshtein similarity that gives up as soon as the threshold is unreachable: pairs whose
    // lengths differ too much are skipped outright, and a row whose best cell exceeds the allowed
    // distance ends the comparison. Inputs are lowercased once by the caller.
    // Banded Levenshtein: only cells within maxDistance of the diagonal can stay under the
    // threshold, so each comparison costs O(length × band) and exits early once out of reach.
    const INF = 1 << 20;
    let previous = new Int32Array(130);
    let current = new Int32Array(130);
    const similarity = (a: string, b: string) => {
      const longest = Math.max(a.length, b.length);
      if (!longest) return 1;
      const maxDistance = Math.floor((1 - threshold) * longest + 1e-9);
      if (Math.abs(a.length - b.length) > maxDistance) return 0;
      if (a === b) return 1;
      previous.fill(INF, 0, a.length + 2);
      for (let x = 0; x <= Math.min(a.length, maxDistance); x++) previous[x] = x;
      for (let y = 1; y <= b.length; y++) {
        const from = Math.max(1, y - maxDistance);
        const to = Math.min(a.length, y + maxDistance);
        current.fill(INF, 0, a.length + 2);
        current[0] = y <= maxDistance ? y : INF;
        let rowMin = current[0];
        const code = b.charCodeAt(y - 1);
        for (let x = from; x <= to; x++) {
          const value = Math.min(current[x - 1] + 1, previous[x] + 1, previous[x - 1] + (a.charCodeAt(x - 1) === code ? 0 : 1));
          current[x] = value;
          if (value < rowMin) rowMin = value;
        }
        if (rowMin > maxDistance) return 0;
        [previous, current] = [current, previous];
      }
      const distance = previous[a.length];
      return distance > maxDistance ? 0 : 1 - distance / longest;
    };
    const convert = async (file: File) => {
      const { data, headers } = await parseFile(file);
      const column = options.column || headers[0];
      if (!headers.includes(column)) throw new Error('Choose a valid comparison column.');
      if (data.length > MAX_FUZZY_ROWS) throw new Error('Fuzzy matching is limited to 2,000 rows. Split the file first.');
      const values = data.map((row) => String(row[column] ?? '').toLowerCase());
      if (values.some((value) => value.length > 128)) throw new Error('Fuzzy comparison values must be 128 characters or shorter.');
      const [groupColumn, scoreColumn] = generatedColumns(headers, ['_DUPLICATE_GROUP','_SIMILARITY']);
      const assigned = new Set<number>(); const result: Row[] = []; let group = 1;
      for (let i = 0; i < data.length; i++) {
        if (assigned.has(i)) continue;
        const matches: Array<[number, number]> = [];
        for (let j = i + 1; j < data.length; j++) {
          if (assigned.has(j)) continue;
          const score = similarity(values[i], values[j]);
          if (score >= threshold) matches.push([j, score]);
        }
        if (matches.length) {
          result.push({ ...data[i], [groupColumn]: group, [scoreColumn]: 1 }); assigned.add(i);
          for (const [index, score] of matches) { assigned.add(index); result.push({ ...data[index], [groupColumn]: group, [scoreColumn]: score }); }
          group++;
        }
        if (i % 50 === 0) emit({ status: 'PROGRESS', progress: Math.round(i / Math.max(data.length, 1) * 95) });
      }
      return {
        blob: new Blob([safeUnparse(result, { columns: [...headers, groupColumn, scoreColumn] })], { type: 'text/csv' }),
        fileName: 'fuzzy_duplicates.csv',
        message: result.length
          ? `Flagged ${result.length} similar row(s) across ${group - 1} group(s).`
          : 'No similar rows found at this threshold.',
      };
    };
    if (batchMode && files.length > 1) await processBatch(action, files, options, convert);
    else emit({ status: 'DONE', ...await convert(files[0]) });
    return true;
  }

  if (action === 'REGEX_REPLACE') {
      const { pattern, replacement, flags } = options || {};
      if (!pattern || pattern.length > 256) throw new Error('Use a regular expression of 1–256 characters.');
      const regex = new RegExp(pattern, flags || 'g');
      const { data, headers } = await parseFile(files[0]);
      const processed = data.map(row => {
        const newRow: Row = Object.create(null);
        headers.forEach(h => {
          const val = String(row[h] ?? '');
          newRow[h] = val.replace(regex, replacement || '');
        });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'regex_replaced.csv' });
    
    return true;
  }

  if (action === 'SLUGIFY') {
      const { column } = options || {};
      const { data, headers } = await parseFile(files[0]);
      const targetCol = column || headers[0];
      if (!headers.includes(targetCol)) throw new Error(`Column "${targetCol}" was not found.`);
      const slugColumn = generatedColumns(headers, [`${targetCol}_slug`])[0];
      // Café Müller → cafe-muller; non-Latin scripts are kept rather than erased.
      const slugify = (s: string) => s.normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
      const processed = data.map(row => {
        const newRow = { ...row };
        newRow[slugColumn] = slugify(String(row[targetCol] ?? ''));
        return newRow;
      });
      const output = safeUnparse(processed, { columns: [...headers, slugColumn] });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'slugified.csv' });
    
    return true;
  }
  return false;
}
