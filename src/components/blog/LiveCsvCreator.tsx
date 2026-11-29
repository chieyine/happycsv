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
      className="my-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Interactive CSV Builder
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
            Create &amp; Download a CSV File in Your Browser
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= MAX_ROWS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add row ({rows.length}/{MAX_ROWS})
          </button>
          <button
            type="button"
            onClick={addColumn}
            disabled={headers.length >= MAX_COLS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add column ({headers.length}/{MAX_COLS})
          </button>
          <button
            type="button"
            onClick={resetSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900">
              {headers.map((header, colIdx) => (
                <th key={`header-${colIdx}`} className="min-w-[8.5rem] p-2">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={header}
                      onChange={(e) => updateHeader(colIdx, e.target.value)}
                      aria-label={`Column ${colIdx + 1} header`}
                      placeholder={`Column ${colIdx + 1}`}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {headers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeColumn(colIdx)}
                        aria-label={`Remove column ${colIdx + 1}`}
                        className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-10 p-2 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                Row
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row, rowIdx) => (
              <tr key={`row-${rowIdx}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                {headers.map((_, colIdx) => (
                  <td key={`cell-${rowIdx}-${colIdx}`} className="p-2">
                    <input
                      type="text"
                      value={row[colIdx] ?? ''}
                      onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                      aria-label={`Row ${rowIdx + 1}, ${headers[colIdx] || `Column ${colIdx + 1}`}`}
                      placeholder="Enter value…"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                ))}
                <td className="p-2 text-center">
                  <button
                    type="button"
                    onClick={() => removeRow(rowIdx)}
                    disabled={rows.length <= 1}
                    aria-label={`Remove row ${rowIdx + 1}`}
                    className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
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
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Delimiter:</span>
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as DelimiterChoice)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
            </select>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={includeBom}
              onChange={(e) => setIncludeBom(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-amber-500"
            />
            <span>Add UTF-8 BOM (Windows Excel safe)</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download my-data.csv
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          Live Raw CSV Output (auto-quotes commas &amp; prevents spreadsheet formula injection)
        </p>
        <pre className="max-h-40 overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-slate-100 dark:border-slate-800">
          <code>{csvPreview}</code>
        </pre>
      </div>

      <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
        Need to convert an existing spreadsheet or edit a file up to 100 MB? Open{' '}
        <Link href="/tool/csv-editor/" className="font-semibold text-amber-700 underline dark:text-amber-400">
          CSV Editor
        </Link>{' '}
        or{' '}
        <Link href="/tool/csv-to-excel/" className="font-semibold text-amber-700 underline dark:text-amber-400">
          CSV to Excel
        </Link>
        .
      </p>
    </section>
  );
}
