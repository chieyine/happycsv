import { safeUnparse } from '@/lib/export-safety';
import type { Row } from '@/lib/tools/types';
import type { ProcessingContext } from './context';

export async function processSecurity(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, batchMode, parseFile, readAsBuffer, emit, processBatch } = context;
  if (action === 'ANONYMIZE') {
      const { columns } = options || {};
      if (!columns || !columns.length) throw new Error("No columns selected for anonymization.");
      const anonymizeFile = async (file: File) => {
        const { data, headers } = await parseFile(file);
        const processed = data.map(row => {
          const newRow: Row = Object.create(null);
          for (const key in row) {
            let val = row[key];
            if (columns.includes(key) && typeof val === 'string' && val.length > 0) {
              val = val.length <= 2 ? '***' : `${val[0]}***${val[val.length - 1]}`;
            }
            newRow[key] = val;
          }
          return newRow;
        });
        const output = safeUnparse(processed, { columns: headers });
        return { blob: new Blob([output], { type: 'text/csv' }), fileName: 'anonymized.csv' };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, anonymizeFile);
      else emit({ status: 'DONE', ...await anonymizeFile(files[0]) });
    
    return true;
  }

  if (action === 'HASH_DATA') {
      const { columns, algo } = options || {};
      if (!columns || !columns.length) throw new Error("No columns selected for hashing.");
      const supportedAlgorithms = new Set(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
      const hashValue = async (val: string, selectedAlgo = 'SHA-256') => {
        const algorithm = selectedAlgo || 'SHA-256';
        if (!supportedAlgorithms.has(algorithm)) throw new Error('Unsupported hash algorithm.');
        const msgBuffer = new TextEncoder().encode(val);
        const hashBuffer = await crypto.subtle.digest(algorithm, msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      };
      const hashFile = async (file: File, reportProgress: boolean) => {
        const { data, headers } = await parseFile(file);
        const BATCH_SIZE = 1000;
        const processed: Row[] = [];
        for (let i = 0; i < data.length; i += BATCH_SIZE) {
          const batch = data.slice(i, i + BATCH_SIZE);
          const batchProcessed = await Promise.all(batch.map(async (row) => {
            const newRow: Row = Object.create(null);
            for (const key in row) {
              let val = row[key];
              // Hashing an empty cell would invent a value (the hash of ""), so blanks stay blank.
              if (columns.includes(key) && typeof val === 'string' && val !== '') {
                val = await hashValue(val, algo);
              }
              newRow[key] = val;
            }
            return newRow;
          }));
          processed.push(...batchProcessed);
          if (reportProgress) {
            const progress = Math.min(95, Math.round((processed.length / Math.max(data.length, 1)) * 100));
            emit({ status: 'PROGRESS', progress });
          }
        }
        const output = safeUnparse(processed, { columns: headers });
        return { blob: new Blob([output], { type: 'text/csv' }), fileName: 'hashed.csv' };
      };
      if (batchMode && files.length > 1) await processBatch(action, files, options, (file) => hashFile(file, false));
      else emit({ status: 'DONE', ...await hashFile(files[0], true) });
    
    return true;
  }

  if (action === 'REDACT') {
      const { data, headers } = await parseFile(files[0]);
      const processed = data.map(row => {
        const newRow: Row = Object.create(null);
        headers.forEach(h => { newRow[h] = redactSensitiveText(String(row[h] ?? '')); });
        return newRow;
      });
      const changed = processed.reduce((count, row, index) => count + headers.filter((h) => row[h] !== String(data[index][h] ?? '')).length, 0);
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'redacted.csv', message: `${changed.toLocaleString()} cell(s) redacted (emails, SSNs, card numbers, phone numbers). Review the output: pattern matching cannot catch every format.` });
    
    return true;
  }

  if (action === 'GDPR_REMOVE') {
      const { data, headers } = await parseFile(files[0]);
      const safeHeaders = headers.filter((header) => !isPiiHeader(header));
      if (safeHeaders.length === 0) throw new Error('All columns matched PII header patterns; no non-PII columns remain.');
      const output = safeUnparse(data, { columns: safeHeaders });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'pii_columns_removed.csv' });
    
    return true;
  }

  if (action === 'ENCRYPT') {
      const buffer = await readAsBuffer(files[0]);
      const password = options?.password;
      if (!password) throw new Error('Password is required for encryption');
      if (String(password).length < 8) throw new Error('Use a password with at least 8 characters.');
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, buffer);
      const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      combined.set(salt, 0);
      combined.set(iv, salt.length);
      combined.set(new Uint8Array(encrypted), salt.length + iv.length);
      const blob = new Blob([combined], { type: 'application/octet-stream' });
      emit({ status: 'DONE', blob, fileName: 'encrypted.enc' });
    
    return true;
  }

  if (action === 'DECRYPT') {
      const buffer = await readAsBuffer(files[0]);
      const password = options?.password;
      if (!password) throw new Error('Password is required for decryption');
      const data = new Uint8Array(buffer);
      if (data.length < 44) throw new Error('Encrypted file is incomplete or invalid.');
      const salt = data.slice(0, 16);
      const iv = data.slice(16, 28);
      const encrypted = data.slice(28);
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      let decrypted: ArrayBuffer;
      try {
        decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted);
      } catch {
        throw new Error('Decryption failed. Check the password and make sure this is a valid encrypted file.');
      }
      const blob = new Blob([decrypted], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'decrypted.csv' });
    
    return true;
  }
  return false;
}

/** Luhn checksum, so order numbers and other long digit runs are not mistaken for cards. */
function passesLuhn(digits: string): boolean {
  let sum = 0;
  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index]);
    if (index % 2 === 1) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function redactSensitiveText(text: string): string {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED]')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED]')
    .replace(/\b(?:\d[ -]?){12,18}\d\b/g, (match) => {
      const digits = match.replace(/\D/g, '');
      return digits.length >= 13 && digits.length <= 19 && passesLuhn(digits) ? '[REDACTED]' : match;
    })
    .replace(/\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?\d{1,4}(?:[\s.-]?\d{2,4}){1,4}\b/g, '[REDACTED]')
    .replace(/(?:\(\d{3}\)\s?|\b\d{3}[\s.-]?)\d{3}[\s.-]?\d{4}\b/g, '[REDACTED]');
}

const PII_SUBSTRINGS = ['name', 'email', 'mail', 'phone', 'mobile', 'address', 'street', 'postcode', 'postal', 'zipcode', 'ssn', 'birth', 'passport', 'license', 'licence', 'nationalid', 'taxid', 'iban', 'ipaddress'];
const PII_TOKENS = new Set(['dob', 'tel', 'cell', 'zip', 'ip', 'fax', 'nin', 'sin']);
/** Header-based PII detection: "E-mail", "Mobile #", "Zip", "IP" all match; "description" and "shipping" do not. */
export function isPiiHeader(header: string): boolean {
  const compact = header.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (PII_SUBSTRINGS.some((pattern) => compact.includes(pattern))) return true;
  const tokens = header.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((token) => PII_TOKENS.has(token));
}
