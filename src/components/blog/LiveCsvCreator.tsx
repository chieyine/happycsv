'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { safeUnparseGrid } from '@/lib/export-safety';

const MAX_ROWS = 25;
const MAX_COLS = 8;

const INITIAL_HEADERS = ['Name', 'Email', 'Department', 'City'];
const INITIAL_ROWS = [
  ['Ava Tan', 'ava.tan@example.com', 'Operations', 'Singapore'],
  ['Liam Chen', 'liam.chen@example.com', 'Finance', 'Seattle'],
  ['Priya Nair', 'priya.nair@example.com', 'Marketing', 'London'],
];

type DelimiterChoice = ',' | ';' | '\t';

export default function LiveCsvCreator() {
  const [headers, setHeaders] = useState<string[]>(INITIAL_HEADERS);
  const [rows, setRows] = useState<string[][]>(INITIAL_ROWS);
  const [delimiter, setDelimiter] = useState<DelimiterChoice>(',');
  const [includeBom, setIncludeBom] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const csvPreview = useMemo(() => {
    return safeUnparseGrid([headers, ...rows], { delimiter });
  }, [headers, rows, delimiter]);

  const updateHeader = (colIdx: number, value: string) => {
    setHeaders((prev) => prev.map((h, i) => (i === colIdx ? value : h)));
  };

  const updateCell = (rowIdx: number, colIdx: number, value: string) => {
    setRows((prev) =>
      prev.map((row, r) => (r === rowIdx ? row.map((cell, c) => (c === colIdx ? value : cell)) : row))
    );
  };

  const addRow = () => {
    if (rows.length >= MAX_ROWS) return;
    setRows((prev) => [...prev, headers.map(() => '')]);
  };

  const removeRow = (rowIdx: number) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((_, idx) => idx !== rowIdx));
  };

  const addColumn = () => {
    if (headers.length >= MAX_COLS) return;
    const nextColNumber = headers.length + 1;
    setHeaders((prev) => [...prev, `Column ${nextColNumber}`]);
    setRows((prev) => prev.map((row) => [...row, '']));
  };

  const removeColumn = (colIdx: number) => {
    if (headers.length <= 2) return;
    setHeaders((prev) => prev.filter((_, idx) => idx !== colIdx));
    setRows((prev) => prev.map((row) => row.filter((_, idx) => idx !== colIdx)));
  };

  const resetSample = () => {
    setHeaders(INITIAL_HEADERS);
    setRows(INITIAL_ROWS);
    setDelimiter(',');
    setIncludeBom(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(csvPreview);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleDownload = () => {
    const payload = (includeBom ? '\uFEFF' : '') + csvPreview;
    const blob = new Blob([payload], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'my-data.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section
      aria-label="Interactive CSV File Creator"
      className="my-8 rounded-lg border border-line bg-sunk p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-accent">
            Try it here
          </p>
          <h3 className="mt-0.5 text-lg font-semibold text-ink">
            Create &amp; Download a CSV File in Your Browser
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= MAX_ROWS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-sunk disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add row ({rows.length}/{MAX_ROWS})
          </button>
          <button
            type="button"
            onClick={addColumn}
            disabled={headers.length >= MAX_COLS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-sunk disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add column ({headers.length}/{MAX_COLS})
          </button>
          <button
            type="button"
            onClick={resetSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-sunk"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-sunk">
              {headers.map((header, colIdx) => (
                <th key={`header-${colIdx}`} className="min-w-[8.5rem] p-2">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={header}
                      onChange={(e) => updateHeader(colIdx, e.target.value)}
                      aria-label={`Column ${colIdx + 1} header`}
                      placeholder={`Column ${colIdx + 1}`}
                      className="w-full rounded-md border border-field bg-card px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none"
                    />
                    {headers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeColumn(colIdx)}
                        aria-label={`Remove column ${colIdx + 1}`}
                        className="rounded p-1 text-muted transition hover:bg-sunk hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-10 p-2 text-center text-xs font-semibold text-muted">
                Row
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row, rowIdx) => (
              <tr key={`row-${rowIdx}`} className="hover:bg-sunk">
                {headers.map((_, colIdx) => (
                  <td key={`cell-${rowIdx}-${colIdx}`} className="p-2">
                    <input
                      type="text"
                      value={row[colIdx] ?? ''}
                      onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                      aria-label={`Row ${rowIdx + 1}, ${headers[colIdx] || `Column ${colIdx + 1}`}`}
                      placeholder="Enter value…"
                      className="w-full rounded-md border border-field bg-card px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none"
                    />
                  </td>
                ))}
                <td className="p-2 text-center">
                  <button
                    type="button"
                    onClick={() => removeRow(rowIdx)}
                    disabled={rows.length <= 1}
                    aria-label={`Remove row ${rowIdx + 1}`}
                    className="rounded p-1 text-muted transition hover:bg-sunk hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-ink">
            <span>Delimiter:</span>
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as DelimiterChoice)}
              className="rounded-lg border border-field bg-card px-2.5 py-1.5 text-xs font-semibold text-ink"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
            </select>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={includeBom}
              onChange={(e) => setIncludeBom(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-[rgb(var(--c-accent))]"
            />
            <span>Add UTF-8 BOM (Windows Excel safe)</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-sunk"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                Copied CSV
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy CSV
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="btn btn-signal h-10 px-4 text-sm"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download my-data.csv
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold text-muted">
          Live Raw CSV Output (auto-quotes commas &amp; prevents spreadsheet formula injection)
        </p>
        <pre tabIndex={0} aria-label="CSV output" className="max-h-40 overflow-auto rounded-lg border border-line bg-ink p-3 font-mono text-xs text-paper">
          <code>{csvPreview}</code>
        </pre>
      </div>

      <p className="mt-3 text-xs text-muted">
        Need to convert an existing spreadsheet or edit a file up to 100 MB? Open{' '}
        <Link href="/tool/csv-editor/" className="font-semibold text-accent underline">
          CSV Editor
        </Link>{' '}
        or{' '}
        <Link href="/tool/csv-to-excel/" className="font-semibold text-accent underline">
          CSV to Excel
        </Link>
        .
      </p>
    </section>
  );
}
