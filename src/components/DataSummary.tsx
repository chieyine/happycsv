"use client";
import { createProcessingRunner } from '@/lib/processing/runner';

import { cn, formatBytes } from "@/lib/utils";
import {
AlertCircle,
BarChart2,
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

const typeColors: Record<string, string> = {
  text: 'bg-slate-100 text-slate-800 type-pill',
  number: 'bg-blue-100 text-blue-800 type-pill',
  date: 'bg-purple-100 text-purple-800 type-pill',
  email: 'bg-emerald-100 text-emerald-800 type-pill',
  phone: 'bg-orange-100 text-orange-800 type-pill',
  boolean: 'bg-pink-100 text-pink-800 type-pill',
  mixed: 'bg-amber-100 text-amber-800 type-pill',
};

function ColumnCard({ column }: { column: ColumnStats }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div
      className="anim-fade-up bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold text-slate-800 truncate" title={column.name}>
          {column.name}
        </h4>
        <span className={cn("px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1", typeColors[column.type])}>
          {typeIcons[column.type]}
          {column.type}
        </span>
      </div>
      
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-lg font-bold text-slate-800">{column.uniqueCount}</div>
          <div className="text-xs text-slate-500">Unique</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-lg font-bold text-slate-800">{column.totalCount - column.emptyCount}</div>
          <div className="text-xs text-slate-500">Filled</div>
        </div>
        <div className={cn("rounded-lg p-2", column.emptyPercent > 20 ? "bg-red-50" : "bg-slate-50")}>
          <div className={cn("text-lg font-bold", column.emptyPercent > 20 ? "text-red-600" : "text-slate-800")}>
            {column.emptyPercent}%
          </div>
          <div className="text-xs text-slate-500">Empty</div>
        </div>
      </div>
      
      {/* Numeric Stats */}
      {column.type === 'number' && column.min !== undefined && (
        <div className="bg-blue-50 rounded-lg p-3 mb-3">
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div>
              <div className="font-bold text-blue-700">{column.min.toLocaleString()}</div>
              <div className="text-xs text-blue-500">Min</div>
            </div>
            <div>
              <div className="font-bold text-blue-700">{column.avg?.toFixed(2)}</div>
              <div className="text-xs text-blue-500">Avg</div>
            </div>
            <div>
              <div className="font-bold text-blue-700">{column.max?.toLocaleString()}</div>
              <div className="text-xs text-blue-500">Max</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Expand Toggle */}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-700 py-1"
      >
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {expanded ? 'Less' : 'Top Values'}
      </button>
      
      {/* Top Values */}
      {expanded && column.topValues.length > 0 && (
        <div className="mt-2 space-y-1">
          {column.topValues.map((tv, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-slate-600 truncate flex-1 mr-2" title={tv.value}>
                {tv.value || <em className="text-slate-500">(empty)</em>}
              </span>
              <span className="text-slate-500 text-xs">{tv.count}</span>
            </div>
          ))}
        </div>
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
        <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3"></div>
        <p className="text-slate-500">Analyzing data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("p-6 bg-red-50 rounded-xl border border-red-200", className)}>
        <p className="text-red-600 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </p>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{summary.rowCount.toLocaleString()}</div>
          <div className="text-white/90 text-sm">Total Rows</div>
        </div>
        
        <div
          className="bg-gradient-to-br from-blue-700 to-indigo-800 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{summary.columnCount}</div>
          <div className="text-white/90 text-sm">Columns</div>
        </div>
        
        <div
          className="bg-gradient-to-br from-purple-700 to-pink-800 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{formatBytes(summary.fileSize)}</div>
          <div className="text-white/90 text-sm">File Size</div>
        </div>
        
        <div
          className="bg-gradient-to-br from-amber-700 to-orange-800 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">
            {summary.columns.filter(c => c.emptyPercent > 0).length}
          </div>
          <div className="text-white/90 text-sm">Columns w/ Gaps</div>
        </div>
      </div>

      {/* Column Analysis */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-emerald-500" />
          Column Analysis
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
