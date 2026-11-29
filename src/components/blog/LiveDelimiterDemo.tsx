"use client";

import { safeUnparseGrid } from "@/lib/export-safety";
import { Download } from "lucide-react";
import Papa from "papaparse";
import { useMemo, useState } from "react";

const DELIMITERS: Array<{ label: string; value: string }> = [
  { label: "Comma ( , )", value: "," },
  { label: "Semicolon ( ; )", value: ";" },
  { label: "Tab", value: "\t" },
  { label: "Pipe ( | )", value: "|" },
];

const SAMPLE = `product,price,units
Coffee beans,12.50,3
Green tea,6.20,5
Hot chocolate,8.75,2`;

/**
 * Interactive demo embedded in blog posts via a fenced code block:
 *
 * ```happycsv-demo-delimiter
 * ```
 *
 * Everything runs locally in the reader's browser — nothing is uploaded.
 */
export default function LiveDelimiterDemo() {
  const [text, setText] = useState(SAMPLE);
  const [delimiter, setDelimiter] = useState(",");

  const { rows, headers } = useMemo(() => {
    const result = Papa.parse<string[]>(text.trim(), { delimiter, skipEmptyLines: true });
    const data = result.data;
    if (data.length === 0) return { rows: [], headers: [] };
    return { headers: data[0], rows: data.slice(1) };
  }, [text, delimiter]);

  const download = () => {
    const output = safeUnparseGrid(rows.length > 0 ? [headers, ...rows] : [], { delimiter: "," });
    const url = URL.createObjectURL(new Blob([output], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "converted.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-sm font-bold text-slate-800">Try it live — delimiter converter</p>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          Runs in your browser
        </span>
      </div>
      <div className="grid gap-4 p-4 md:grid-cols-2">
        <div>
          <label htmlFor="demo-input" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Your data
          </label>
          <textarea
            id="demo-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            className="h-40 w-full resize-y rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
        <div>
          <label htmlFor="demo-delimiter" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Current delimiter
          </label>
          <select
            id="demo-delimiter"
            value={delimiter}
            onChange={(event) => setDelimiter(event.target.value)}
            className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          >
            {DELIMITERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="max-h-28 overflow-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {headers.map((header, index) => (
                    <th key={index} className="whitespace-nowrap px-2 py-1.5 font-semibold">{header || `(col ${index + 1})`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-slate-100">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="max-w-[140px] truncate whitespace-nowrap px-2 py-1.5 text-slate-600">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">{rows.length} row(s), {headers.length} column(s) detected.</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-xs text-slate-500">Need full files? The real tools handle up to 100MB.</p>
        <button
          type="button"
          onClick={download}
          disabled={rows.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#10211f] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#24433d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download CSV
        </button>
      </div>
    </div>
  );
}
