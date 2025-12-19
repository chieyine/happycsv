"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { motion } from "framer-motion";
import { 
  GitCompare, 
  Plus, 
  Minus, 
  Equal
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DiffViewProps {
  originalFile: File;
  modifiedData: Record<string, string>[];
  headers: string[];
  className?: string;
}

interface DiffRow {
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  original?: Record<string, string>;
  modified?: Record<string, string>;
  rowIndex: number;
  changedColumns?: string[];
}

export default function DiffView({ originalFile, modifiedData, headers, className }: DiffViewProps) {
  const [diff, setDiff] = useState<DiffRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ added: 0, removed: 0, modified: 0, unchanged: 0 });

  useEffect(() => {
    if (!originalFile || !modifiedData.length) return;
    setLoading(true);

    Papa.parse(originalFile, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const originalData = result.data as Record<string, string>[];
        const diffResult = computeDiff(originalData, modifiedData, headers);
        setDiff(diffResult.rows);
        setStats(diffResult.stats);
        setLoading(false);
      },
      error: () => setLoading(false)
    });
  }, [originalFile, modifiedData, headers]);

  function computeDiff(
    original: Record<string, string>[],
    modified: Record<string, string>[],
    cols: string[]
  ): { rows: DiffRow[]; stats: typeof stats } {
    const rows: DiffRow[] = [];
    const resultStats = { added: 0, removed: 0, modified: 0, unchanged: 0 };
    
    const maxLen = Math.max(original.length, modified.length);
    
    for (let i = 0; i < maxLen; i++) {
      const origRow = original[i];
      const modRow = modified[i];
      
      if (!origRow && modRow) {
        // Added
        rows.push({ type: 'added', modified: modRow, rowIndex: i });
        resultStats.added++;
      } else if (origRow && !modRow) {
        // Removed
        rows.push({ type: 'removed', original: origRow, rowIndex: i });
        resultStats.removed++;
      } else if (origRow && modRow) {
        // Check for modifications
        const changedCols = cols.filter(c => (origRow[c] || '') !== (modRow[c] || ''));
        
        if (changedCols.length > 0) {
          rows.push({ type: 'modified', original: origRow, modified: modRow, rowIndex: i, changedColumns: changedCols });
          resultStats.modified++;
        } else {
          rows.push({ type: 'unchanged', original: origRow, modified: modRow, rowIndex: i });
          resultStats.unchanged++;
        }
      }
    }
    
    return { rows, stats: resultStats };
  }

  if (loading) {
    return <div className={cn("p-6 text-center text-slate-500", className)}>Computing diff...</div>;
  }

  if (diff.length === 0) return null;

  // Only show changed rows
  const changedRows = diff.filter(r => r.type !== 'unchanged');

  return (
    <div className={cn("space-y-4", className)}>
      {/* Stats Bar */}
      <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-slate-500" />
          <span className="font-medium text-slate-700">Changes</span>
        </div>
        
        <div className="flex items-center gap-4 text-sm">
          {stats.added > 0 && (
            <span className="flex items-center gap-1 text-emerald-600">
              <Plus className="w-4 h-4" />
              {stats.added} added
            </span>
          )}
          {stats.removed > 0 && (
            <span className="flex items-center gap-1 text-red-600">
              <Minus className="w-4 h-4" />
              {stats.removed} removed
            </span>
          )}
          {stats.modified > 0 && (
            <span className="flex items-center gap-1 text-amber-600">
              <Equal className="w-4 h-4" />
              {stats.modified} modified
            </span>
          )}
        </div>
      </div>

      {changedRows.length === 0 ? (
        <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl">
          No changes detected
        </div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {changedRows.slice(0, 50).map((row, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.02 }}
              className={cn(
                "p-3 rounded-lg border text-sm",
                row.type === 'added' && "bg-emerald-50 border-emerald-200",
                row.type === 'removed' && "bg-red-50 border-red-200",
                row.type === 'modified' && "bg-amber-50 border-amber-200"
              )}
            >
              <div className="flex items-center gap-2 mb-2 text-xs font-medium">
                {row.type === 'added' && <Plus className="w-3 h-3 text-emerald-600" />}
                {row.type === 'removed' && <Minus className="w-3 h-3 text-red-600" />}
                {row.type === 'modified' && <Equal className="w-3 h-3 text-amber-600" />}
                <span className="text-slate-500">Row {row.rowIndex + 1}</span>
                {row.changedColumns && (
                  <span className="text-slate-400">
                    ({row.changedColumns.join(', ')})
                  </span>
                )}
              </div>
              
              {row.type === 'modified' && row.original && row.modified && (
                <div className="space-y-1">
                  {row.changedColumns?.map(col => (
                    <div key={col} className="flex items-start gap-2">
                      <span className="font-medium text-slate-600 min-w-[100px]">{col}:</span>
                      <span className="line-through text-red-600">{row.original?.[col] || '(empty)'}</span>
                      <span className="text-slate-400">→</span>
                      <span className="text-emerald-600">{row.modified?.[col] || '(empty)'}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {row.type === 'added' && row.modified && (
                <div className="text-emerald-700 truncate">
                  {headers.map(h => row.modified?.[h]).filter(Boolean).join(' | ')}
                </div>
              )}
              
              {row.type === 'removed' && row.original && (
                <div className="text-red-700 truncate">
                  {headers.map(h => row.original?.[h]).filter(Boolean).join(' | ')}
                </div>
              )}
            </motion.div>
          ))}
          
          {changedRows.length > 50 && (
            <div className="text-center text-sm text-slate-500 py-2">
              + {changedRows.length - 50} more changes
            </div>
          )}
        </div>
      )}
    </div>
  );
}
