"use client";
import { createProcessingRunner } from '@/lib/processing/runner';

import { cn, formatBytes } from "@/lib/utils";
import {
AlertCircle,
Calendar,
ChevronDown,
ChevronUp,
Hash,
Mail,
Type
} from "lucide-react";
import { useEffect, useState } from "react";

interface DataSummaryProps {
  file: File;
  className?: string;
}

interface ColumnStats {
  name: string;
  type: 'text' | 'number' | 'date' | 'email' | 'phone' | 'boolean' | 'mixed';
  totalCount: number;
  uniqueCount: number;
  emptyCount: number;
  emptyPercent: number;
  topValues: { value: string; count: number }[];
  // Numeric stats
  min?: number;
  max?: number;
  avg?: number;
  // Text stats
  minLength?: number;
  maxLength?: number;
}

interface SummaryData {
  rowCount: number;
  columnCount: number;
  fileSize: number;
  columns: ColumnStats[];
}

const typeIcons: Record<string, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  number: <Hash className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  phone: <Type className="w-4 h-4" />,
  boolean: <Type className="w-4 h-4" />,
  mixed: <AlertCircle className="w-4 h-4" />,
};

function Figure({ label, value, warn = false }: { label: string; value: React.ReactNode; warn?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className={cn("tabular mt-0.5 truncate font-display text-2xl font-bold leading-none", warn ? "text-red-600 dark:text-red-400" : "text-ink")}>{value}</dd>
    </div>
  );
}

function ColumnCard({ column }: { column: ColumnStats }) {
  const [expanded, setExpanded] = useState(false);
  const filled = column.totalCount - column.emptyCount;

  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-line bg-card p-4">
      <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-3">
        <h4 className="min-w-0 truncate font-mono text-[15px] font-semibold text-ink" title={column.name}>
          {column.name}
        </h4>
        <span className="flex shrink-0 items-center gap-1.5 text-[13px] text-muted">
          <span aria-hidden="true">{typeIcons[column.type]}</span>
          {column.type}
        </span>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        <Figure label="Unique" value={column.uniqueCount.toLocaleString()} />
        <Figure label="Filled" value={filled.toLocaleString()} />
        <Figure label="Empty" value={`${column.emptyPercent}%`} warn={column.emptyPercent > 20} />
      </dl>

      {column.type === 'number' && column.min !== undefined && (
        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3 font-mono text-sm">
          {([['Min', column.min.toLocaleString()], ['Average', column.avg?.toFixed(2)], ['Max', column.max?.toLocaleString()]] as const).map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="font-sans text-[13px] text-muted">{label}</dt>
              <dd className="mt-0.5 truncate text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {column.topValues.length > 0 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-4 flex min-h-[36px] items-center gap-1 self-start text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          {expanded ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
          {expanded ? 'Hide common values' : 'Most common values'}
        </button>
      )}

      {expanded && column.topValues.length > 0 && (
        <ol className="mt-1 border-t border-line">
          {column.topValues.map((tv, i) => (
            <li key={i} className="flex items-center justify-between gap-3 border-b border-line py-1.5 text-sm last:border-b-0">
              <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink" title={tv.value}>
                {tv.value || <em className="font-sans text-muted">(empty)</em>}
              </span>
              <span className="tabular text-[13px] text-muted">{tv.count.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function DataSummary({ file, className }: DataSummaryProps) {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSummary(null);

    const worker = createProcessingRunner();
    worker.onmessage = (event) => {
        if (cancelled) return;
        if (event.data.status === 'DONE_ANALYSIS') setSummary(event.data.summary);
        if (event.data.status === 'ERROR') setError(event.data.message || 'Failed to analyze file');
        setLoading(false); worker.terminate();
    };
    worker.onerror = () => {
      if (!cancelled) {
        setError('Failed to analyze file');
        setLoading(false);
      }
      worker.terminate();
    };
    worker.postMessage({ action: 'ANALYZE_FILE', files: [file] });

    return () => {
      cancelled = true;
      worker.terminate();
    };
  }, [file]);

  if (!file) return null;

  if (loading) {
    return (
      <div className={cn("p-8 text-center", className)}>
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-line border-t-signal" aria-hidden="true"></div>
        <p className="text-muted" role="status">Reading your columns…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("border-l-2 border-red-600 py-1 pl-4", className)}>
        <p className="flex items-center gap-2 text-red-700 dark:text-red-400">
          <AlertCircle className="w-5 h-5" />
          {error}
        </p>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Overview figures */}
      <dl className="grid grid-cols-2 border-t-2 border-ink md:grid-cols-4">
        {[
          [summary.rowCount.toLocaleString(), 'Rows'],
          [String(summary.columnCount), 'Columns'],
          [formatBytes(summary.fileSize), 'File size'],
          [String(summary.columns.filter(c => c.emptyPercent > 0).length), 'Columns with gaps'],
        ].map(([value, label]) => (
          <div key={label} className="border-b border-line py-4 pr-4 md:border-b-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="tabular mt-1 font-display text-[2.4rem] font-bold leading-none text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Column Analysis */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-ink">
          Columns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {summary.columns.map((column, index) => (
            <ColumnCard key={`${column.name}-${index}`} column={column} />
          ))}
        </div>
      </div>
    </div>
  );
}
