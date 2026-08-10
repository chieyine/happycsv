"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { motion } from "framer-motion";
import { 
  Edit3, 
  Save, 
  X, 
  Download,
  Undo,
  CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_EDITABLE_FILE_SIZE } from "@/lib/constants";
import { sanitizeTabularData } from "@/lib/export-safety";

interface EditablePreviewProps {
  file: File;
  onSave?: (blob: Blob, fileName: string) => void;
  className?: string;
}

interface CellEdit {
  row: number;
  col: string;
  oldValue: string;
  newValue: string;
}

export default function EditablePreview({ file, onSave, className }: EditablePreviewProps) {
  const [data, setData] = useState<Record<string, string>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingCell, setEditingCell] = useState<{ row: number; col: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [edits, setEdits] = useState<CellEdit[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setError(null);
    setData([]);
    setHeaders([]);
    setEdits([]);
    setSaved(false);

    if (!/\.csv$/i.test(file.name)) {
      setError("The editor currently supports CSV files only.");
      return;
    }
    if (file.size > MAX_EDITABLE_FILE_SIZE) {
      setError("This file is too large for safe in-browser editing. Use a processing tool instead.");
      return;
    }
    setLoading(true);
    
    Papa.parse(file, {
      worker: true,
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        if (cancelled) return;
        setData(result.data as Record<string, string>[]);
        setHeaders(result.meta.fields || []);
        setLoading(false);
        setEdits([]);
        setSaved(false);
      },
      error: () => {
        if (!cancelled) {
          setError("The CSV file could not be opened for editing.");
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleCellClick = (row: number, col: string) => {
    setEditingCell({ row, col });
    setEditValue(data[row][col] || "");
  };

  const handleCellSave = () => {
    if (!editingCell) return;
    
    const { row, col } = editingCell;
    const oldValue = data[row][col] || "";
    const newValue = editValue;
    
    if (oldValue !== newValue) {
      // Update data
      const newData = [...data];
      newData[row] = { ...newData[row], [col]: newValue };
      setData(newData);
      
      // Track edit
      setEdits((current) => [...current, { row, col, oldValue, newValue }]);
      setSaved(false);
    }
    
    setEditingCell(null);
    setEditValue("");
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const handleUndo = () => {
    if (edits.length === 0) return;
    
    const lastEdit = edits[edits.length - 1];
    const newData = [...data];
    newData[lastEdit.row] = { ...newData[lastEdit.row], [lastEdit.col]: lastEdit.oldValue };
    setData(newData);
    setEdits(edits.slice(0, -1));
    setSaved(false);
  };

  const handleSaveFile = () => {
    const csv = Papa.unparse(sanitizeTabularData(data) as Record<string, string>[], { columns: headers });
    const blob = new Blob([csv], { type: 'text/csv' });
    const outputName = /\.csv$/i.test(file.name)
      ? file.name.replace(/\.csv$/i, '_edited.csv')
      : `${file.name}_edited.csv`;
    
    if (onSave) {
      onSave(blob, outputName);
    } else {
      // Download directly
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = outputName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    }
    
    setSaved(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCellSave();
    if (e.key === 'Escape') handleCellCancel();
  };

  if (loading) {
    return <div className={cn("p-6 text-center text-slate-500", className)}>Loading...</div>;
  }

  if (error) {
    return <div className={cn("p-4 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl", className)}>{error}</div>;
  }

  if (data.length === 0) return null;

  const displayData = data.slice(0, 50); // Limit rows for performance

  return (
    <div className={cn("space-y-4", className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2 text-sm">
          <Edit3 className="w-4 h-4 text-emerald-500" />
          <span className="font-medium text-slate-700">Edit Mode</span>
          {edits.length > 0 && (
            <span className="text-slate-400">• {edits.length} change(s)</span>
          )}
          {saved && (
            <span className="flex items-center gap-1 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
              Saved
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {edits.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Undo className="w-4 h-4" />
              Undo
            </button>
          )}
          
          {edits.length > 0 && (
            <button
              onClick={handleSaveFile}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-emerald-500 rounded-lg hover:bg-emerald-600"
            >
              <Download className="w-4 h-4" />
              Save Changes
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 w-10">#</th>
              {headers.map(h => (
                <th key={h} className="px-3 py-2 text-left text-xs font-bold text-slate-500 truncate max-w-[200px]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-slate-50">
                <td className="px-3 py-2 text-slate-400 text-xs">{rowIndex + 1}</td>
                {headers.map(col => {
                  const isEditing = editingCell?.row === rowIndex && editingCell?.col === col;
                  const wasEdited = edits.some(e => e.row === rowIndex && e.col === col);
                  
                  return (
                    <td 
                      key={col} 
                      className={cn(
                        "px-3 py-2 cursor-pointer transition-colors max-w-[200px]",
                        wasEdited && "bg-amber-50",
                        !isEditing && "hover:bg-emerald-50"
                      )}
                      onClick={() => !isEditing && handleCellClick(rowIndex, col)}
                    >
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            autoFocus
                            className="w-full px-2 py-1 text-sm border border-emerald-300 rounded focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                          <button onClick={handleCellSave} aria-label="Save cell edit" className="p-1 text-emerald-600 hover:bg-emerald-100 rounded">
                            <Save className="w-4 h-4" />
                          </button>
                          <button onClick={handleCellCancel} aria-label="Cancel cell edit" className="p-1 text-slate-400 hover:bg-slate-100 rounded">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="truncate block" title={row[col]}>
                          {row[col] || <span className="text-slate-300 italic">empty</span>}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        
        {data.length > 50 && (
          <div className="p-3 bg-slate-50 text-center text-sm text-slate-500 border-t border-slate-200">
            Showing first 50 of {data.length} rows. Edit and save to apply changes to all rows.
          </div>
        )}
      </div>
    </div>
  );
}
