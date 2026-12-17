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
      <details className="mb-6 w-full rounded-xl border border-line bg-sunk text-left">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-ink">
          Preview the first lines
        </summary>
        <pre
          tabIndex={0}
          className="max-h-52 overflow-auto border-t border-line bg-card px-4 py-3 font-mono text-[12px] leading-relaxed text-ink"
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
    <details open className="mb-6 w-full rounded-xl border border-line bg-sunk text-left">
      <summary className="cursor-pointer list-item px-4 py-3 text-sm font-semibold text-ink">
        <span className="inline-flex w-[calc(100%-1.25rem)] flex-wrap items-center justify-between gap-2 align-middle">
        <span>Preview output ({headerRow.length} columns)</span>
        <span className="flex flex-wrap items-center gap-3 text-[13px] font-normal text-muted">
          {preview.sheets && preview.sheets.length > 0 && (
            <span>
              {preview.sheets.length} sheet{preview.sheets.length === 1 ? "" : "s"}: {preview.sheets[0]}
            </span>
          )}
          {preview.hasBom && (
            <span className="text-ok">
              UTF-8 BOM included
            </span>
          )}
        </span>
        </span>
      </summary>

      <div className="rounded-b-xl border-t border-line bg-card px-4 py-3">
        {preview.rawText && (
          <div className="mb-3 inline-flex overflow-hidden rounded-md border border-line">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={`h-8 px-3 text-[13px] font-medium transition-colors ${
                viewMode === "table"
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("raw")}
              aria-pressed={viewMode === "raw"}
              className={`h-8 px-3 text-[13px] font-medium transition-colors ${
                viewMode === "raw"
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              Raw
            </button>
          </div>
        )}

        {viewMode === "raw" && preview.rawText ? (
          <pre
            tabIndex={0}
            className="max-h-48 overflow-auto rounded-md border border-line bg-sunk p-3 font-mono text-[12px] leading-relaxed text-ink"
            aria-label="Raw output preview"
          >
            {preview.rawText}
            {preview.truncated ? "\n…" : ""}
          </pre>
        ) : (
          <div className="max-h-72 overflow-auto rounded-md border border-line" tabIndex={0} role="region" aria-label="Output table preview">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 bg-sunk text-ink">
                <tr>
                  {headerRow.map((cell, idx) => (
                    <th key={`h-${idx}`} className="whitespace-nowrap border-b border-ink/80 px-2.5 py-2 font-mono text-[12px] font-semibold">
                      {cell || `Col ${idx + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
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
