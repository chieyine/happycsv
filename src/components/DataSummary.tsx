"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { motion } from "framer-motion";
import { 
  BarChart2, 
  Hash, 
  Calendar, 
  Mail, 
  Type, 
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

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

// Type detection helpers
function detectType(values: string[]): 'text' | 'number' | 'date' | 'email' | 'phone' | 'boolean' | 'mixed' {
  const nonEmpty = values.filter(v => v && v.trim());
  if (nonEmpty.length === 0) return 'text';
  
  let numberCount = 0;
  let dateCount = 0;
  let emailCount = 0;
  let phoneCount = 0;
  let boolCount = 0;
  
  const emailRegex = /^[\w.-]+@[\w.-]+\.\w+$/;
  const phoneRegex = /^[\d\s\-+().]{7,20}$/;
  const dateRegex = /^(\d{4}[-/]\d{2}[-/]\d{2}|\d{2}[-/]\d{2}[-/]\d{4}|\w+\s+\d+,?\s+\d{4})$/;
  
  for (const v of nonEmpty) {
    const trimmed = v.trim();
    if (!isNaN(Number(trimmed)) && trimmed !== '') {
      numberCount++;
    } else if (dateRegex.test(trimmed) || !isNaN(Date.parse(trimmed))) {
      dateCount++;
    } else if (emailRegex.test(trimmed)) {
      emailCount++;
    } else if (phoneRegex.test(trimmed)) {
      phoneCount++;
    } else if (/^(true|false|yes|no|0|1)$/i.test(trimmed)) {
      boolCount++;
    }
  }
  
  const total = nonEmpty.length;
  const threshold = 0.7; // 70% of values should match a type
  
  if (numberCount / total > threshold) return 'number';
  if (dateCount / total > threshold) return 'date';
  if (emailCount / total > threshold) return 'email';
  if (phoneCount / total > threshold) return 'phone';
  if (boolCount / total > threshold) return 'boolean';
  
  // If we have a good mix of detected types, call it mixed
  if ((numberCount + dateCount) / total > 0.5) return 'mixed';
  
  return 'text';
}

function calculateColumnStats(name: string, values: string[]): ColumnStats {
  const type = detectType(values);
  const nonEmpty = values.filter(v => v && v.trim());
  const uniqueSet = new Set(nonEmpty);
  const emptyCount = values.length - nonEmpty.length;
  
  // Count frequency
  const frequency: Record<string, number> = {};
  for (const v of nonEmpty) {
    frequency[v] = (frequency[v] || 0) + 1;
  }
  
  const topValues = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([value, count]) => ({ value, count }));
  
  const stats: ColumnStats = {
    name,
    type,
    totalCount: values.length,
    uniqueCount: uniqueSet.size,
    emptyCount,
    emptyPercent: Math.round((emptyCount / values.length) * 100),
    topValues,
  };
  
  // Calculate numeric stats
  if (type === 'number') {
    const numbers = nonEmpty.map(v => parseFloat(v)).filter(n => !isNaN(n));
    if (numbers.length > 0) {
      stats.min = Math.min(...numbers);
      stats.max = Math.max(...numbers);
      stats.avg = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    }
  }
  
  // Calculate text stats
  if (type === 'text' || type === 'email' || type === 'phone') {
    const lengths = nonEmpty.map(v => v.length);
    if (lengths.length > 0) {
      stats.minLength = Math.min(...lengths);
      stats.maxLength = Math.max(...lengths);
    }
  }
  
  return stats;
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
  text: 'bg-slate-100 text-slate-600',
  number: 'bg-blue-100 text-blue-600',
  date: 'bg-purple-100 text-purple-600',
  email: 'bg-emerald-100 text-emerald-600',
  phone: 'bg-orange-100 text-orange-600',
  boolean: 'bg-pink-100 text-pink-600',
  mixed: 'bg-amber-100 text-amber-600',
};

function ColumnCard({ column, index }: { column: ColumnStats; index: number }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow"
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
                {tv.value || <em className="text-slate-400">(empty)</em>}
              </span>
              <span className="text-slate-400 text-xs">{tv.count}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function DataSummary({ file, className }: DataSummaryProps) {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;

    const analyze = async () => {
      setLoading(true);
      setError(null);

      try {
        let data: Record<string, unknown>[] = [];
        let headers: string[] = [];

        if (file.name.endsWith('.csv')) {
          const text = await file.text();
          const result = Papa.parse(text, { header: true, skipEmptyLines: true });
          data = result.data as Record<string, unknown>[];
          headers = result.meta.fields || [];
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          const buffer = await file.arrayBuffer();
          const workbook = XLSX.read(buffer, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          data = XLSX.utils.sheet_to_json(firstSheet) as Record<string, unknown>[];
          if (data.length > 0) {
            headers = Object.keys(data[0]);
          }
        }

        // Calculate stats for each column
        const columns = headers.map(header => {
          const values = data.map(row => String(row[header] ?? ''));
          return calculateColumnStats(header, values);
        });

        setSummary({
          rowCount: data.length,
          columnCount: headers.length,
          fileSize: file.size,
          columns,
        });
      } catch (err) {
        setError('Failed to analyze file');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    analyze();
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
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{summary.rowCount.toLocaleString()}</div>
          <div className="text-emerald-100 text-sm">Total Rows</div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{summary.columnCount}</div>
          <div className="text-blue-100 text-sm">Columns</div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500 to-pink-600 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">{formatBytes(summary.fileSize)}</div>
          <div className="text-purple-100 text-sm">File Size</div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="text-3xl font-bold">
            {summary.columns.filter(c => c.emptyPercent > 0).length}
          </div>
          <div className="text-amber-100 text-sm">Columns w/ Gaps</div>
        </motion.div>
      </div>

      {/* Column Analysis */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-emerald-500" />
          Column Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {summary.columns.map((column, index) => (
            <ColumnCard key={column.name} column={column} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
