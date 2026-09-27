import { safeUnparse } from '@/lib/export-safety';
import type { Row } from '@/lib/tools/types';
import type { ProcessingContext } from './context';

export async function processSecurity(context: ProcessingContext): Promise<boolean> {
  const { action, files, options, batchMode, parseFile, readAsText, readAsBuffer, emit, processBatch } = context;
  if (action === 'ANONYMIZE') {
      if (batchMode && files.length > 1) {
        await processBatch(action, files, options, async (file) => {
          const { columns } = options || {};
          if (!columns || !columns.length) throw new Error("No columns selected for anonymization.");
          const { data, headers } = await parseFile(file);
          const processed = data.map(row => {
            const newRow: Row = Object.create(null);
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
          const newRow: Row = Object.create(null);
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
        emit({ status: 'DONE', blob, fileName: 'anonymized.csv' });
      }
    
    return true;
  }

  if (action === 'HASH_DATA') {
      const supportedAlgorithms = new Set(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
      const hashValue = async (val: string, algo = 'SHA-256') => {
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
              const newRow: Row = Object.create(null);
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
            const newRow: Row = Object.create(null);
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
          emit({ status: 'PROGRESS', progress });
        }

        const output = safeUnparse(processed, { columns: headers });
        const blob = new Blob([output], { type: 'text/csv' });
        emit({ status: 'DONE', blob, fileName: 'hashed.csv' });
      }
    
    return true;
  }

  if (action === 'REDACT') {
      const { data, headers } = await parseFile(files[0]);
      const patterns = [
        { name: 'SSN', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
        { name: 'Credit Card', regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g },
        { name: 'Phone', regex: /\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b/g }
      ];
      const processed = data.map(row => {
        const newRow: Row = Object.create(null);
        headers.forEach(h => {
          let val = String(row[h] ?? '');
          patterns.forEach(p => { val = val.replace(p.regex, '[REDACTED]'); });
          newRow[h] = val;
        });
        return newRow;
      });
      const output = safeUnparse(processed, { columns: headers });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'redacted.csv' });
    
    return true;
  }

  if (action === 'GDPR_REMOVE') {
      const { data, headers } = await parseFile(files[0]);
      const piiPatterns = ['name', 'email', 'phone', 'address', 'ssn', 'dob', 'birth', 'passport', 'license'];
      const safeHeaders = headers.filter(h => !piiPatterns.some(p => h.toLowerCase().includes(p)));
      const output = safeUnparse(data, { columns: safeHeaders });
      const blob = new Blob([output], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'pii_columns_removed.csv' });
    
    return true;
  }

  if (action === 'ENCRYPT') {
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
      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted);
      const text = new TextDecoder().decode(decrypted);
      const blob = new Blob([text], { type: 'text/csv' });
      emit({ status: 'DONE', blob, fileName: 'decrypted.csv' });
    
    return true;
  }
  return false;
}
