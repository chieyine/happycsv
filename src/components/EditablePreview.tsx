"use client";

import { MAX_EDITABLE_FILE_SIZE } from "@/lib/constants";
import { csvParseError } from "@/lib/csv";
import { safeUnparse } from "@/lib/export-safety";
import { cn } from "@/lib/utils";
import {
CheckCircle,
Download,
Edit3,
Save,
Undo,
X
} from "lucide-react";
import Papa from "papaparse";
import { useEffect, useRef, useState } from "react";

interface EditablePreviewProps {
  file: File;
  onSave?: (blob: Blob, fileName: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
  className?: string;
}

interface CellEdit {
  row: number;
  col: string;
  oldValue: string;
  newValue: string;
}

export default function EditablePreview({ file, onSave, onDirtyChange, className }: EditablePreviewProps) {
  const [data, setData] = useState<Record<string, string>[]>([]);
  const cellRefs = useRef(new Map<string, HTMLTableCellElement>());
  const [headers, setHeaders] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingCell, setEditingCell] = useState<{ row: number; col: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [edits, setEdits] = useState<CellEdit[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onDirtyChange?.(edits.length > 0 || editingCell !== null);
  }, [edits.length, editingCell, onDirtyChange]);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setError(null);
    setData([]);
    setHeaders([]);
    setEdits([]);
    setSaved(false);
    setEditingCell(null);
    setLoading(false);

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
        const parseError = csvParseError(result.errors);
        if (parseError) {
          setError(`${parseError} Fix the CSV before editing so no fields are lost.`);
          setLoading(false);
          return;
        }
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

  // Commit whatever is open so clicking another cell or tabbing away never discards typing.
  const commitOpenEdit = () => {
    if (!editingCell) return;
    const { row, col } = editingCell;
    const oldValue = data[row][col] || "";
    const newValue = editValue;
    if (oldValue !== newValue) {
      setData((current) => {
        const next = [...current];
        next[row] = { ...next[row], [col]: newValue };
        return next;
      });
      setEdits((current) => [...current, { row, col, oldValue, newValue }]);
      setSaved(false);
    }
    setEditingCell(null);
    setEditValue("");
  };

  const handleCellClick = (row: number, col: string) => {
    commitOpenEdit();
    setEditingCell({ row, col });
    setEditValue(data[row][col] || "");
  };

  const focusCell = (cell: { row: number; col: string } | null) => {
    if (!cell) return;
    window.requestAnimationFrame(() => cellRefs.current.get(`${cell.row}\u0000${cell.col}`)?.focus());
  };

  const handleCellSave = () => {
    const cell = editingCell;
    commitOpenEdit();
    focusCell(cell);
  };

  const handleCellCancel = () => {
    const cell = editingCell;
    setEditingCell(null);
    setEditValue("");
    focusCell(cell);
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
    try {
      // Include a cell that is still open, so Apply never silently drops the last edit.
      let rows = data;
      if (editingCell && (data[editingCell.row][editingCell.col] || '') !== editValue) {
        rows = [...data];
        rows[editingCell.row] = { ...rows[editingCell.row], [editingCell.col]: editValue };
      }
      commitOpenEdit();
      const csv = safeUnparse(rows, { columns: headers });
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
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not export the edited CSV.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      handleCellSave();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCellCancel();
    }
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
            <span className="text-slate-500">• {edits.length} {edits.length === 1 ? 'change' : 'changes'}</span>
          )}
          {saved && (
            <span className="flex items-center gap-1 text-emerald-700" role="status">
              <CheckCircle className="w-4 h-4" />
              {onSave ? 'Applied' : 'Downloaded'}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {edits.length > 0 && (
            <button
              type="button"
              onClick={handleUndo}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Undo className="w-4 h-4" />
              Undo
            </button>
          )}
          
          {(edits.length > 0 || editingCell !== null) && (
            <button
              type="button"
              onClick={handleSaveFile}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {onSave ? 'Apply changes' : 'Download edited CSV'}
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
                <td className="px-3 py-2 text-slate-500 text-xs">{rowIndex + 1}</td>
                {headers.map(col => {
                  const isEditing = editingCell?.row === rowIndex && editingCell?.col === col;
                  const wasEdited = edits.some(e => e.row === rowIndex && e.col === col);
                  
                  return (
                    <td
                      key={col}
                      ref={(node) => { const key = `${rowIndex}\u0000${col}`; if (node) cellRefs.current.set(key, node); else cellRefs.current.delete(key); }}
                      tabIndex={isEditing ? -1 : 0}
                      aria-label={`Row ${rowIndex + 1}, ${col}: ${row[col] || 'empty'}. Press Enter to edit.`}
                      onKeyDown={(event) => {
                        if (!isEditing && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault();
                          handleCellClick(rowIndex, col);
                        }
                      }}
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
                            aria-label={`Edit row ${rowIndex + 1}, ${col}`}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onBlur={(event) => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) commitOpenEdit(); }}
                            data-cell-editor
                            autoFocus
                            className="w-full px-2 py-1 text-sm border border-emerald-300 rounded focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                          <button type="button" onClick={handleCellSave} aria-label="Save cell edit" className="p-1 text-emerald-700 hover:bg-emerald-100 rounded">
                            <Save className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button type="button" onClick={handleCellCancel} aria-label="Cancel cell edit" className="p-1 text-slate-500 hover:bg-slate-100 rounded">
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <span className="truncate block" title={row[col]}>
                          {row[col] || <span className="text-slate-500 italic">empty</span>}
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
            Editing the first 50 of {data.length} rows. Remaining rows are preserved in the download.
          </div>
        )}
      </div>
    </div>
  );
}
