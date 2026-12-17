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
    return <div className={cn("p-6 text-center text-muted", className)}>Loading...</div>;
  }

  if (error) {
    return <div className={cn("border-l-2 border-amber-500 py-1 pl-4 text-sm text-ink", className)}>{error}</div>;
  }

  if (data.length === 0) return null;

  const displayData = data.slice(0, 50); // Limit rows for performance

  return (
    <div className={cn("space-y-4", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Edit3 className="h-4 w-4 text-ink" aria-hidden="true" />
          <span className="font-semibold text-ink">Click any cell to edit it</span>
          {edits.length > 0 && (
            <span className="text-muted">· {edits.length} {edits.length === 1 ? 'change' : 'changes'}</span>
          )}
          {saved && (
            <span className="flex items-center gap-1 text-ok" role="status">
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
              className="btn btn-line h-10 px-3.5 text-sm"
            >
              <Undo className="w-4 h-4" />
              Undo
            </button>
          )}
          
          {(edits.length > 0 || editingCell !== null) && (
            <button
              type="button"
              onClick={handleSaveFile}
              className="btn btn-ink h-10 px-3.5 text-sm disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {onSave ? 'Apply changes' : 'Download edited CSV'}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/80 bg-sunk">
            <tr>
              <th className="w-10 px-3 py-2 text-left font-mono text-[12px] font-normal text-muted">#</th>
              {headers.map(h => (
                <th key={h} className="max-w-[200px] truncate px-3 py-2 text-left font-mono text-[13px] font-semibold text-ink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {displayData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="px-3 py-2 font-mono text-[12px] text-muted">{rowIndex + 1}</td>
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
                        wasEdited && "bg-vermilion-50 shadow-[inset_2px_0_0_rgb(var(--c-accent))] dark:bg-vermilion-500/10",
                        !isEditing && "hover:bg-sunk"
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
                            className="w-full min-w-[8rem] rounded border border-ink bg-card px-2 py-1 text-sm text-ink"
                          />
                          <button type="button" onClick={handleCellSave} aria-label="Save cell edit" className="rounded p-1.5 text-ink hover:bg-sunk">
                            <Save className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button type="button" onClick={handleCellCancel} aria-label="Cancel cell edit" className="rounded p-1.5 text-muted hover:bg-sunk hover:text-ink">
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <span className="truncate block" title={row[col]}>
                          {row[col] || <span className="italic text-muted">empty</span>}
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
          <div className="border-t border-line bg-sunk p-3 text-center text-sm text-muted">
            Editing the first 50 of {data.length} rows. Remaining rows are preserved in the download.
          </div>
        )}
      </div>
    </div>
  );
}
