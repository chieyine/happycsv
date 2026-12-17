"use client";

import Papa from "papaparse";
import { useEffect, useState } from "react";

type ResultPreviewProps = {
  blob: Blob;
  fileName: string;
};

const TEXT_PREVIEWABLE_EXTENSIONS = /\.(csv|tsv|json|ndjson|jsonl|geojson|vcf|ics|sql|txt|md|yaml|yml|xml|html?|tex|php|rb)$/i;
const TABULAR_CSV_EXTENSIONS = /\.(csv|tsv)$/i;
const XLSX_EXTENSION = /\.xlsx$/i;
const PREVIEW_LIMIT = 64 * 1024;
const MAX_XLSX_PREVIEW_BYTES = 1024 * 1024; // parsed on the main thread, so keep it small

type PreviewData =
  | { kind: "empty" }
  | { kind: "text"; text: string; truncated: boolean }
  | { kind: "table"; rows: string[][]; rawText: string; truncated: boolean; hasBom: boolean; sheets?: string[]; delimiterLabel?: string };

export default function ResultPreview({ blob, fileName }: ResultPreviewProps) {
  const [preview, setPreview] = useState<PreviewData>({ kind: "empty" });
  const [viewMode, setViewMode] = useState<"table" | "raw">("table");

  useEffect(() => {
    let cancelled = false;
    setViewMode("table");

    if (XLSX_EXTENSION.test(fileName)) {
      if (blob.size > MAX_XLSX_PREVIEW_BYTES) {
        setPreview({ kind: "empty" });
        return;
      }
      Promise.all([import("xlsx"), blob.arrayBuffer()])
        .then(([XLSX, buffer]) => {
          if (cancelled) return;
          const wb = XLSX.read(new Uint8Array(buffer), { type: "array" });
          const firstSheet = wb.SheetNames[0];
          const ws = firstSheet ? wb.Sheets[firstSheet] : undefined;
          const matrix = ws
            ? (XLSX.utils.sheet_to_json(ws, { header: 1, raw: false }) as unknown[][])
                .slice(0, 7)
                .map((row) => row.map((cell) => String(cell ?? "")))
            : [];
          if (!matrix.length) {
            setPreview({ kind: "empty" });
            return;
          }
          setPreview({
            kind: "table",
            rows: matrix,
            rawText: "",
            truncated: false,
            hasBom: false,
            sheets: wb.SheetNames,
          });
        })
        .catch(() => {
          if (!cancelled) setPreview({ kind: "empty" });
        });
      return () => {
        cancelled = true;
      };
    }

    if (!TEXT_PREVIEWABLE_EXTENSIONS.test(fileName)) {
      setPreview({ kind: "empty" });
      return;
    }

    const slice = blob.slice(0, PREVIEW_LIMIT);
    slice
      .arrayBuffer()
      .then((buffer) => {
        if (cancelled) return;
        const bytes = new Uint8Array(buffer);
        const hasBom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
        const text = new TextDecoder("utf-8").decode(bytes);
        if (!text.trim()) {
          setPreview({ kind: "empty" });
          return;
        }
        const truncated = blob.size > PREVIEW_LIMIT;

        if (TABULAR_CSV_EXTENSIONS.test(fileName)) {
          const isTsv = /\.tsv$/i.test(fileName);
          const parsed = Papa.parse<string[]>(text, {
            delimiter: isTsv ? "\t" : undefined,
            preview: 7,
            skipEmptyLines: true,
          });
          const rows = (parsed.data || []).filter((row) => Array.isArray(row) && row.length > 0);
          if (rows.length > 0) {
            setPreview({
              kind: "table",
              rows,
              rawText: text.split(/\r?\n/).slice(0, 7).join("\n"),
              truncated,
              hasBom,
              delimiterLabel: isTsv ? "TSV" : "CSV",
            });
            return;
          }
        }

        setPreview({
          kind: "text",
          text: text.split(/\r?\n/).slice(0, 6).join("\n"),
          truncated,
        });
      })
      .catch(() => {
        if (!cancelled) setPreview({ kind: "empty" });
      });

    return () => {
      cancelled = true;
    };
  }, [blob, fileName]);

  if (preview.kind === "empty") return null;

  if (preview.kind === "text") {
    return (
      <details className="mb-6 w-full max-w-2xl rounded-2xl border border-line bg-soft text-left">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-ink">
          Preview the first lines
        </summary>
        <pre
          className="max-h-52 overflow-auto border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600"
          aria-label="Output preview"
        >
          {preview.text}
          {preview.truncated ? "\n…" : ""}
        </pre>
      </details>
    );
  }

  const headerRow = preview.rows[0] || [];
  const dataRows = preview.rows.slice(1, 7);

  return (
    <details open className="mb-6 w-full max-w-2xl rounded-2xl border border-line bg-soft text-left">
      <summary className="cursor-pointer list-item px-4 py-3 text-sm font-semibold text-ink">
        <span className="inline-flex w-[calc(100%-1.25rem)] flex-wrap items-center justify-between gap-2 align-middle">
        <span>Preview output ({headerRow.length} columns)</span>
        <span className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
          {preview.sheets && preview.sheets.length > 0 && (
            <span className="rounded-md bg-white px-2 py-0.5 border border-slate-200">
              {preview.sheets.length} sheet{preview.sheets.length === 1 ? "" : "s"}: {preview.sheets[0]}
            </span>
          )}
          {preview.hasBom && (
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 border border-emerald-200 text-emerald-700">
              UTF-8 BOM included
            </span>
          )}
        </span>
        </span>
      </summary>

      <div className="border-t border-slate-200 bg-white px-4 py-3 rounded-b-2xl">
        {preview.rawText && (
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === "table"
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("raw")}
              aria-pressed={viewMode === "raw"}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === "raw"
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Raw
            </button>
          </div>
        )}

        {viewMode === "raw" && preview.rawText ? (
          <pre
            className="max-h-48 overflow-auto rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600"
            aria-label="Raw output preview"
          >
            {preview.rawText}
            {preview.truncated ? "\n…" : ""}
          </pre>
        ) : (
          <div className="max-h-56 overflow-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {headerRow.map((cell, idx) => (
                    <th key={`h-${idx}`} className="border-b border-slate-200 px-2.5 py-2 font-semibold whitespace-nowrap">
                      {cell || `Col ${idx + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {dataRows.map((row, rIdx) => (
                  <tr key={`r-${rIdx}`}>
                    {headerRow.map((_, cIdx) => (
                      <td key={`c-${rIdx}-${cIdx}`} className="max-w-[14rem] truncate px-2.5 py-1.5 whitespace-nowrap">
                        {row[cIdx] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </details>
  );
}
