'use client';
import type { VCardField, VCardMapping } from '@/lib/contact-mapping';
import { safeUnparse } from '@/lib/export-safety';
import Papa from 'papaparse';
import { useEffect, useState } from 'react';
export const ContactPreview = ({ file, mapping, version, phoneType }: { file: File; mapping: VCardMapping; version: string; phoneType: string }) => {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  useEffect(() => {
    let cancelled = false;
    Papa.parse<Record<string, string>>(file, {
      worker: true,
      header: true,
      preview: 3,
      skipEmptyLines: true,
      complete: (result) => { if (!cancelled) setRows(result.data); },
      error: () => { if (!cancelled) setRows([]); },
    });
    return () => { cancelled = true; };
  }, [file]);
  const value = (row: Record<string, string>, field: VCardField) => String(mapping[field] ? row[mapping[field]] || '' : '').trim();
  return (
    <div className="mt-5 opt-panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-sm font-semibold text-ink">Contact preview</p><p className="text-[13px] text-muted">Showing the first {Math.min(rows.length, 3)} mapped contact(s).</p></div>
        <span className="font-mono text-[13px] text-muted">vCard {version} · {phoneType}</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {rows.map((row, index) => {
          const name = value(row, 'fullName') || `${value(row, 'firstName')} ${value(row, 'lastName')}`.trim() || `Contact ${index + 1}`;
          return <div key={index} className="min-w-0 rounded-md border border-line bg-card p-3 text-sm text-ink"><p className="font-semibold text-ink">{name}</p>{value(row, 'organization') && <p className="mt-0.5 text-[13px] text-muted">{value(row, 'organization')}</p>}{value(row, 'email') && <p className="mt-2 truncate font-mono text-[12px]">{value(row, 'email')}</p>}{value(row, 'phone') && <p className="truncate font-mono text-[12px]">{value(row, 'phone')}</p>}</div>;
        })}
      </div>
    </div>
  );
};

export const MappingPreview = ({ file, fields }: { file: File; fields: Array<{ label: string; column: string }> }) => {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  useEffect(() => {
    let cancelled = false;
    Papa.parse<Record<string, string>>(file, { worker: true, header: true, preview: 2, skipEmptyLines: true, complete: (result) => { if (!cancelled) setRows(result.data); }, error: () => { if (!cancelled) setRows([]); } });
    return () => { cancelled = true; };
  }, [file]);
  return <div className="mt-5 opt-panel"><p className="text-sm font-semibold text-ink">Output preview</p><p className="mt-0.5 text-[13px] text-muted">Confirm the selected fields before downloading.</p><div className="mt-3 overflow-x-auto rounded-md border border-line bg-card" tabIndex={0} role="region" aria-label="Output preview table"><table className="min-w-full text-left font-mono text-[12px]"><thead className="border-b border-line"><tr>{fields.map((field) => <th key={field.label} className="whitespace-nowrap px-3 py-2 font-sans text-[13px] font-semibold text-ink">{field.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b border-line last:border-0">{fields.map((field) => <td key={field.label} className="max-w-[220px] truncate px-3 py-2 text-ink">{field.column ? row[field.column] || '—' : 'Auto-detect'}</td>)}</tr>)}</tbody></table></div></div>;
};

export const EncodingPreview = ({ file, encoding }: { file: File; encoding: string }) => {
  const [preview, setPreview] = useState<string>("");

  useEffect(() => {
    if (!file) return;
    setPreview('');
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const decoder = new TextDecoder(encoding);
        const text = decoder.decode(buffer);
        const lines = text.split('\n').slice(0, 3).join('\n');
        setPreview(lines);
      } catch (err) {
        setPreview("Error decoding preview.");
      }
    };
    const blob = file.slice(0, 500);
    reader.readAsArrayBuffer(blob);
    return () => { reader.onload = null; reader.abort(); };
  }, [file, encoding]);

  return <pre className="whitespace-pre-wrap break-words font-mono">{preview}</pre>;
};

export const FindReplacePreview = ({ file, findText, replaceText }: { file: File; findText: string; replaceText: string }) => {
  const [preview, setPreview] = useState<string>("");

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setPreview('');
    Papa.parse<Record<string, string>>(file, {
      header: true, skipEmptyLines: true, preview: 3, worker: true,
      complete: (results) => {
        if (cancelled) return;
        if (results.errors.some(error => error.type === 'Quotes' || error.type === 'FieldMismatch')) { setPreview('Fix the CSV structure before replacing text.'); return; }
        const rows = results.data.map(row => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, findText ? value.split(findText).join(replaceText) : value])));
        setPreview(safeUnparse(rows, { columns: results.meta.fields }));
      },
      error: () => { if (!cancelled) setPreview('Could not read the preview.'); },
    });
    return () => {
      cancelled = true;
    };
  }, [file, findText, replaceText]);

  return <pre className="whitespace-pre-wrap break-words font-mono">{preview}</pre>;
};

