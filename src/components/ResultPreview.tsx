"use client";

import { useEffect, useState } from "react";

type ResultPreviewProps = {
  blob: Blob;
  fileName: string;
};

const PREVIEWABLE_EXTENSIONS = /\.(csv|tsv|json|ndjson|jsonl|geojson|vcf|ics|sql|txt|md|yaml|yml|xml|html?)$/i;
const PREVIEW_LIMIT = 64 * 1024;

export default function ResultPreview({ blob, fileName }: ResultPreviewProps) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setText(null);
    if (!PREVIEWABLE_EXTENSIONS.test(fileName) || blob.size > 2 * 1024 * 1024) {
      setText(null);
      return;
    }

    blob.slice(0, PREVIEW_LIMIT).text().then((value) => {
      if (!cancelled) setText(value);
    }).catch(() => {
      if (!cancelled) setText(null);
    });

    return () => { cancelled = true; };
  }, [blob, fileName]);

  if (!text) return null;
  const lines = text.split(/\r?\n/).slice(0, 6).join("\n");

  return (
    <details className="mb-6 w-full max-w-2xl rounded-2xl border border-line bg-soft text-left">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-ink">Preview the first rows</summary>
      <pre className="max-h-52 overflow-auto border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600" aria-label="Output preview">{lines}{text.length >= PREVIEW_LIMIT ? "\n…" : ""}</pre>
    </details>
  );
}
