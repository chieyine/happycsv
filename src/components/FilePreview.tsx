"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Loader2, FileSpreadsheet, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FilePreviewProps {
  file: File;
  maxRows?: number;
  className?: string;
}

export default function FilePreview({ file, maxRows = 5, className }: FilePreviewProps) {
  const [data, setData] = useState<string[][]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;

    const loadPreview = async () => {
      setLoading(true);
      setError(null);
      setData([]);

      try {
        if (file.type === "text/csv" || file.name.endsWith(".csv")) {
          Papa.parse(file, {
            preview: maxRows + 1, // +1 for header
            complete: (results) => {
              if (results.errors.length > 0) {
                console.warn("CSV Parse warnings:", results.errors);
              }
              // Ensure all rows are arrays of strings
              const rows = (results.data as any[]).map(row => {
                if (Array.isArray(row)) return row.map(String);
                if (typeof row === 'object' && row !== null) return Object.values(row).map(String);
                return [String(row)];
              });
              setData(rows);
              setLoading(false);
            },
            error: (err) => {
              setError("Failed to parse CSV file.");
              setLoading(false);
            }
          });
        } else if (
          file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || 
          file.name.endsWith(".xlsx") ||
          file.name.endsWith(".xls")
        ) {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const data = e.target?.result;
              const workbook = XLSX.read(data, { type: "array" });
              const firstSheetName = workbook.SheetNames[0];
              const worksheet = workbook.Sheets[firstSheetName];
              const jsonData = (XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][]).slice(0, maxRows + 1);
              setData(jsonData);
              setLoading(false);
            } catch (err) {
              setError("Failed to parse Excel file.");
              setLoading(false);
            }
          };
          reader.onerror = () => {
            setError("Failed to read file.");
            setLoading(false);
          };
          reader.readAsArrayBuffer(file);
        } else {
          // Not a supported preview type
          setLoading(false);
        }
      } catch (err) {
        setError("An unexpected error occurred.");
        setLoading(false);
      }
    };

    loadPreview();
  }, [file, maxRows]);

  if (!file) return null;
  
  // Don't render anything if not CSV or Excel (unless we want a generic file icon)
  const isSupported = file.name.endsWith(".csv") || file.name.endsWith(".xlsx") || file.name.endsWith(".xls");
  if (!isSupported) return null;

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center p-8 text-slate-400 bg-slate-50 rounded-lg border border-slate-200", className)}>
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">Loading preview...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex items-center p-4 text-red-600 bg-red-50 rounded-lg border border-red-200", className)}>
        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("flex items-center justify-center p-8 text-slate-400 bg-slate-50 rounded-lg border border-slate-200", className)}>
        <FileSpreadsheet className="w-5 h-5 mr-2" />
        <span className="text-sm">No data found in file.</span>
      </div>
    );
  }

  const headers = data[0];
  const rows = data.slice(1);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm", className)}
    >
      <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">File Preview</span>
        <span className="text-xs text-slate-400">{file.name}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="px-4 py-3 font-medium border-b border-slate-100 whitespace-nowrap">
                  {header || `Column ${i + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-2.5 text-slate-600 whitespace-nowrap max-w-[200px] truncate">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length >= maxRows && (
        <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 text-center">
          <span className="text-xs text-slate-400 italic">Showing first {maxRows} rows</span>
        </div>
      )}
    </motion.div>
  );
}
