"use client";
import { createProcessingRunner, type ProcessingRunner } from '@/lib/processing/runner';

import { cn } from "@/lib/utils";
import { AlertCircle, FileSpreadsheet, Loader2, Search } from "lucide-react";
import Papa from "papaparse";
import { useEffect, useState } from "react";

interface FilePreviewProps {
  file: File;
  maxRows?: number;
  interactive?: boolean;
  className?: string;
}

export default function FilePreview({ file, maxRows = 5, interactive = false, className }: FilePreviewProps) {
  const [data, setData] = useState<string[][]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    let excelWorker: ProcessingRunner | null = null;
    setLoading(true);
    setError(null);
    setData([]);
    setSearch("");

    try {
      if (file.type === "text/csv" || /\.(csv|tsv)$/i.test(file.name)) {
        Papa.parse(file, {
            preview: maxRows + 1, // +1 for header
            worker: true,
            complete: (results) => {
              if (cancelled) return;
              if (results.errors.length > 0) {
                console.warn("CSV Parse warnings:", results.errors);
              }
              // Ensure all rows are arrays of strings
              const rows = (results.data as unknown[]).map(row => {
                if (Array.isArray(row)) return row.map(String);
                if (typeof row === 'object' && row !== null) return Object.values(row).map(String);
                return [String(row)];
              });
              setData(rows);
              setLoading(false);
            },
            error: () => {
              if (cancelled) return;
              setError("Failed to parse CSV file.");
              setLoading(false);
            }
        });
      } else if (
        file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        /\.(xlsx|xls)$/i.test(file.name)
      ) {
          excelWorker = createProcessingRunner();
          excelWorker.onmessage = (event) => {
            if (cancelled) return;
            if (event.data.status === 'INSPECTED') {
              setData((event.data.preview || []).slice(0, maxRows + 1));
              setLoading(false);
              excelWorker?.terminate();
            } else if (event.data.status === 'ERROR') {
              setError(event.data.message || 'Failed to parse Excel file.');
              setLoading(false);
              excelWorker?.terminate();
            }
          };
          excelWorker.onerror = () => {
            if (!cancelled) {
              setError('Failed to parse Excel file.');
              setLoading(false);
            }
            excelWorker?.terminate();
          };
          excelWorker.postMessage({ action: 'INSPECT_FILE', files: [file] });
      } else {
        setLoading(false);
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }

    return () => {
      cancelled = true;
      excelWorker?.terminate();
    };
  }, [file, maxRows]);

  if (!file) return null;
  
  // Don't render anything if not CSV, TSV, or Excel
  const isSupported = /\.(csv|tsv|xlsx|xls)$/i.test(file.name);
  if (!isSupported) return null;

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center rounded-lg border border-line bg-sunk p-8 text-muted", className)}>
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">Loading preview...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex items-center border-l-2 border-red-600 py-1 pl-4 text-red-700 dark:text-red-400", className)}>
        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("flex items-center justify-center rounded-lg border border-line bg-sunk p-8 text-muted", className)}>
        <FileSpreadsheet className="w-5 h-5 mr-2" />
        <span className="text-sm">No data found in file.</span>
      </div>
    );
  }

  const headers = data[0];
  const rows = data.slice(1);
  const visibleRows = interactive && search.trim()
    ? rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(search.trim().toLowerCase())))
    : rows;

  return (
    <div
      className={cn("anim-fade-up w-full overflow-hidden rounded-lg border border-line bg-card", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="font-mono text-[13px] text-ink">{file.name}</span>
        <div className="flex items-center gap-3">
          {interactive && <label className="flex h-9 items-center gap-2 rounded-md border border-field bg-card px-2.5 text-sm text-muted focus-within:border-ink"><Search className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Search preview rows</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search preview rows" className="w-40 bg-transparent text-ink outline-none placeholder:text-muted" /></label>}
        </div>
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Preview of ${file.name}`}>
        <table className="w-full text-sm text-left">
          <thead className="bg-sunk text-ink">
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="whitespace-nowrap border-b border-ink/80 px-4 py-2.5 font-mono text-[12px] font-semibold">
                  {header || `Column ${i + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                {row.map((cell, j) => (
                  <td key={j} className="max-w-[200px] truncate whitespace-nowrap px-4 py-2 text-ink">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {interactive && search && <div className="border-t border-line bg-sunk px-4 py-2 text-center text-[13px] text-ink">Showing {visibleRows.length} matching row(s)</div>}
      {rows.length >= maxRows && (
        <div className="border-t border-line bg-sunk px-4 py-2 text-center">
          <span className="text-[13px] text-muted">Preview limited to the first {maxRows} rows{interactive ? "; search covers these rows only" : ""}</span>
        </div>
      )}
    </div>
  );
}
