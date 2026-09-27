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
      if (file.type === "text/csv" || /\.csv$/i.test(file.name)) {
        Papa.parse(file, {
            preview: maxRows + 1, // +1 for header
            worker: true,
            complete: (results) => {
              if (cancelled) return;
              if (results.errors.length > 0) {
                console.warn("CSV Parse warnings:", results.errors);
              }
              // Ensure all rows are arrays of strings
              const rows = (results.data as any[]).map(row => {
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
  
  // Don't render anything if not CSV or Excel (unless we want a generic file icon)
  const isSupported = /\.(csv|xlsx|xls)$/i.test(file.name);
  if (!isSupported) return null;

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center p-8 text-slate-400 bg-slate-50 rounded-lg border border-slate-200", className)}>
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">Loading preview...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex items-center p-4 text-red-600 bg-red-50 rounded-lg border border-red-200", className)}>
        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("flex items-center justify-center p-8 text-slate-400 bg-slate-50 rounded-lg border border-slate-200", className)}>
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
      className={cn("anim-fade-up w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">File Preview</span>
        <div className="flex items-center gap-3">
          {interactive && <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-500"><Search className="h-3.5 w-3.5" /><span className="sr-only">Search preview rows</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search preview rows" className="w-28 bg-transparent outline-none placeholder:text-slate-400" /></label>}
          <span className="text-xs text-slate-400">{file.name}</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="px-4 py-3 font-medium border-b border-slate-100 whitespace-nowrap">
                  {header || `Column ${i + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, i) => (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-2.5 text-slate-600 whitespace-nowrap max-w-[200px] truncate">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {interactive && search && <div className="border-t border-slate-200 bg-emerald-50 px-4 py-2 text-center text-xs text-emerald-700">Showing {visibleRows.length} matching row(s)</div>}
      {rows.length >= maxRows && (
        <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 text-center">
          <span className="text-xs text-slate-400 italic">Preview limited to the first {maxRows} rows{interactive ? "; search covers these rows only" : ""}</span>
        </div>
      )}
    </div>
  );
}
