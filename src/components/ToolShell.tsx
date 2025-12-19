
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ToolConfig, ICON_MAP } from "@/lib/registry";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, Download, RefreshCw, AlertCircle, Settings, ArrowLeft, ArrowRight, Check, Sparkles, BarChart2, ShieldCheck, Eye, History, Edit3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatBytes, cn } from "@/lib/utils";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import Link from "next/link";
import FilePreview from "./FilePreview";
import ColumnReorder from "./ColumnReorder";
import FileQueue from "./FileQueue";
import DataSummary from "./DataSummary";
import ValidationReport from "./ValidationReport";
import QuickActions from "./QuickActions";
import TemplateManager from "./TemplateManager";
import { saveToHistory } from "./ProcessingHistory";
import EditablePreview from "./EditablePreview";

type ToolState = "IDLE" | "CONFIGURE" | "READY" | "PROCESSING" | "SUCCESS" | "ERROR";
type ToolResult = { blob: Blob; fileName: string } | null;

// ... (Keep Preview Components as they are, just styling tweaks if needed)
const EncodingPreview = ({ file, encoding }: { file: File; encoding: string }) => {
  const [preview, setPreview] = useState<string>("");

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const decoder = new TextDecoder(encoding);
        const text = decoder.decode(buffer);
        const lines = text.split('\n').slice(0, 3).join('\n');
        setPreview(lines);
      } catch (err) {
        setPreview("Error decoding preview.");
      }
    };
    const blob = file.slice(0, 500);
    reader.readAsArrayBuffer(blob);
  }, [file, encoding]);

  return <pre>{preview}</pre>;
};

const FindReplacePreview = ({ file, findText, replaceText }: { file: File; findText: string; replaceText: string }) => {
  const [preview, setPreview] = useState<string>("");

  useEffect(() => {
    if (!file) return;
    Papa.parse(file, {
      preview: 3,
      complete: (results) => {
        const rows = results.data as any[];
        const processed = rows.map(row => {
          const line = Object.values(row).join(',');
          if (!findText) return line;
          return line.split(findText).join(replaceText || '');
        });
        setPreview(processed.join('\n'));
      }
    });
  }, [file, findText, replaceText]);

  return <pre>{preview}</pre>;
};

export default function ToolShell({ tool }: { tool: ToolConfig }) {
  const [status, setStatus] = useState<ToolState>('IDLE');
  const [files, setFiles] = useState<File[]>([]);
  const [batchMode, setBatchMode] = useState<boolean>(false); // NEW: Track if in batch mode
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult>(null);
  const [options, setOptions] = useState<any>({});
  const [headers, setHeaders] = useState<string[]>([]);
  const [analysisTab, setAnalysisTab] = useState<'preview' | 'edit' | 'summary' | 'validation'>('preview');
  const workerRef = useRef<Worker | null>(null);
  
  const IconComponent = ICON_MAP[tool.icon];

  useEffect(() => {
    workerRef.current = new Worker(new URL('@/lib/workers/worker.ts', import.meta.url));
    
    workerRef.current.onmessage = (e) => {
      const { status: workerStatus, blob, fileName, message, progress: workerProgress } = e.data;
      
      if (workerStatus === 'PROGRESS') {
        setProgress(workerProgress);
      } else if (workerStatus === 'DONE') {
        setResult({ blob, fileName });
        setStatus("SUCCESS");
        // Save to processing history
        if (files.length > 0) {
          saveToHistory({
            toolSlug: tool.slug,
            toolTitle: tool.title,
            fileName: files[0].name,
            fileSize: files[0].size,
            resultFileName: fileName
          });
        }
      } else if (workerStatus === 'ERROR') {
        setError(message);
        setStatus("ERROR");
      }
    };

    return () => workerRef.current?.terminate();
  }, []);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // Determine max files based on batch support
    const maxAllowed = tool.supportsBatch ? 50 : tool.maxFiles;
    
    if (acceptedFiles.length > maxAllowed) {
      setError(`Too many files. Maximum allowed is ${maxAllowed}.`);
      setStatus("ERROR");
      return;
    }

    setFiles(acceptedFiles);
    setBatchMode(acceptedFiles.length > 1);
    
    // Reset options
    setOptions({});
    
    // For single file or batch, try to parse headers from the first file for column-aware tools
    if (acceptedFiles.length > 0 && acceptedFiles[0].name.endsWith('.csv')) {
      Papa.parse(acceptedFiles[0], {
        header: true,
        preview: 1,
        complete: (results) => {
          if (results.meta.fields) {
            setHeaders(results.meta.fields);
            // Initialize column order with original headers
            if (tool.slug === 'column-manager') {
              setOptions((prev: Record<string, unknown>) => ({ ...prev, newColumnOrder: results.meta.fields }));
            }
          }
        }
      });
    } else if (acceptedFiles.length > 0 && (acceptedFiles[0].name.endsWith('.xlsx') || acceptedFiles[0].name.endsWith('.xls'))) {
       // Try to read Excel headers
       const reader = new FileReader();
       reader.onload = (e) => {
         try {
           const data = e.target?.result;
           const workbook = XLSX.read(data, { type: "array" });
           const firstSheetName = workbook.SheetNames[0];
           const worksheet = workbook.Sheets[firstSheetName];
           const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];
           if (jsonData.length > 0) {
             setHeaders(jsonData[0]);
             if (tool.slug === 'column-manager') {
               setOptions((prev: Record<string, unknown>) => ({ ...prev, newColumnOrder: jsonData[0] }));
             }
           }
         } catch (err) {
           console.warn("Failed to read Excel headers for column manager");
         }
       };
       reader.readAsArrayBuffer(acceptedFiles[0]);
    }
    
    setStatus("CONFIGURE");
  }, [tool.maxFiles, tool.supportsBatch, tool.slug]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: tool.accepts,
    multiple: tool.maxFiles > 1 || tool.supportsBatch
  });

  // Determine max files considering batch support
  const effectiveMaxFiles = tool.supportsBatch ? 50 : tool.maxFiles;
  
  // Check if this tool needs file ordering (merge, compare)
  const showFileOrder = tool.action === 'MERGE' || tool.action === 'COMPARE';
  
  // Handler for FileQueue changes
  const handleFilesChange = useCallback((newFiles: File[]) => {
    setFiles(newFiles);
    setBatchMode(newFiles.length > 1);
    
    // Re-parse headers from first file if changed
    if (newFiles.length > 0 && newFiles[0].name.endsWith('.csv')) {
      Papa.parse(newFiles[0], {
        header: true,
        preview: 1,
        complete: (results) => {
          if (results.meta.fields) {
            setHeaders(results.meta.fields);
          }
        }
      });
    }
  }, []);

  const handleProcess = async () => {
    if (files.length === 0) return;
    setStatus('PROCESSING');
    setProgress(0);
    setError(null);
    if (workerRef.current) {
      workerRef.current.postMessage({ 
        action: tool.action, 
        files, 
        options,
        batchMode // NEW: Pass batch mode flag to worker
      });
    }
  };

  const handleReset = () => {
    setStatus('IDLE');
    setFiles([]);
    setResult(null);
    setError(null);
    setOptions({});
    setHeaders([]);
    setProgress(0);
  };

  return (
    <div className="max-w-4xl mx-auto pt-32 pb-20 px-6">
      {/* HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <Link href="/" className="inline-flex items-center text-slate-500 hover:text-emerald-600 mb-6 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tools
        </Link>
        
        <div className="flex flex-col items-center gap-6">
          <div className={`w-20 h-20 ${tool.color} rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-900/10`}>
            {IconComponent && <IconComponent className="w-10 h-10" />}
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">{tool.title}</h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">{tool.description}</p>
          </div>
        </div>
      </motion.div>

      {/* MAIN CARD */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative"
      >
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-blue-500"></div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl pointer-events-none"></div>

        {/* STATE: IDLE (Upload) */}
        {status === 'IDLE' && (
          <div
            {...getRootProps()}
            className={cn(
              "h-full flex flex-col items-center justify-center p-12 transition-all duration-300 cursor-pointer group",
              isDragActive ? "bg-emerald-50/50" : "hover:bg-slate-50/50"
            )}
          >
            <input {...getInputProps()} />
            
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center mb-8 transition-all duration-300",
              isDragActive ? "bg-emerald-100 scale-110" : "bg-slate-100 group-hover:scale-110 group-hover:bg-emerald-50"
            )}>
              <Upload className={cn(
                "w-10 h-10 transition-colors",
                isDragActive ? "text-emerald-600" : "text-slate-400 group-hover:text-emerald-500"
              )} />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-800 mb-3">
              {isDragActive ? "Drop files now!" : "Upload your files"}
            </h3>
            <p className="text-slate-500 text-lg mb-8">
              Drag & drop or click to browse
            </p>
            
            <div className="flex gap-4 text-sm text-slate-400 bg-white/50 px-4 py-2 rounded-full border border-slate-100">
              <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Max {tool.maxFiles} file(s)</span>
              <span className="w-px h-4 bg-slate-200"></span>
              <span>{Object.values(tool.accepts).flat().join(', ')}</span>
            </div>
          </div>
        )}

        {/* STATE: CONFIGURE */}
        {status === 'CONFIGURE' && (
          <motion.div
            key="configure"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-8 md:p-12"
          >
            {/* File Queue - Drag & Drop Reordering */}
            <FileQueue
              files={files}
              onFilesChange={handleFilesChange}
              accepts={tool.accepts}
              maxFiles={effectiveMaxFiles}
              showOrder={showFileOrder}
              className="mb-6"
            />
            
            {/* Batch Mode Indicator */}
            {batchMode && !showFileOrder && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 text-blue-700 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <span className="font-bold">Batch Mode: {files.length} files</span>
                </div>
                <p className="text-sm text-blue-600">
                  Files will be processed individually and packaged as a ZIP for download.
                </p>
              </div>
            )}
            
            {/* Merge/Compare Order Indicator */}
            {showFileOrder && files.length > 1 && (
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 text-emerald-700 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                  <span className="font-bold">File Order Matters</span>
                </div>
                <p className="text-sm text-emerald-600">
                  {tool.action === 'MERGE' 
                    ? 'Files will be merged in the order shown above. Drag to reorder.'
                    : 'First file is the base, second file is compared against it.'}
                </p>
              </div>
            )}

            {/* Analysis Tabs - Only for single file tools */}
            {files.length === 1 && (
              <div className="mb-6">
                <div className="flex gap-2 mb-4 bg-slate-100 p-1 rounded-xl flex-wrap">
                  <button
                    onClick={() => setAnalysisTab('preview')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      analysisTab === 'preview' 
                        ? "bg-white text-slate-800 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Eye className="w-4 h-4" />
                    Preview
                  </button>
                  <button
                    onClick={() => setAnalysisTab('edit')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      analysisTab === 'edit' 
                        ? "bg-white text-slate-800 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => setAnalysisTab('summary')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      analysisTab === 'summary' 
                        ? "bg-white text-slate-800 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <BarChart2 className="w-4 h-4" />
                    Summary
                  </button>
                  <button
                    onClick={() => setAnalysisTab('validation')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      analysisTab === 'validation' 
                        ? "bg-white text-slate-800 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Quality
                  </button>
                </div>
                
                {/* Tab Content */}
                {analysisTab === 'preview' && <FilePreview file={files[0]} />}
                {analysisTab === 'edit' && files[0].name.endsWith('.csv') && <EditablePreview file={files[0]} />}
                {analysisTab === 'edit' && !files[0].name.endsWith('.csv') && (
                  <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl">
                    Editing is only available for CSV files
                  </div>
                )}
                {analysisTab === 'summary' && <DataSummary file={files[0]} />}
                {analysisTab === 'validation' && <ValidationReport file={files[0]} />}
              </div>
            )}
            
            {/* File Preview for multiple files */}
            {files.length > 1 && (
              <div className="mb-8">
                <FilePreview file={files[0]} />
                <p className="text-xs text-center text-slate-400 mt-2">
                  Previewing first file only. All {files.length} files will be processed.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 mb-8 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Configuration</h3>
                  <p className="text-slate-500 text-sm">Customize how your files are processed</p>
                </div>
              </div>
              <TemplateManager
                toolSlug={tool.slug}
                currentOptions={options}
                onApplyTemplate={(opts) => setOptions(opts)}
              />
            </div>
            
            {/* Quick Actions */}
            {files.length === 1 && (
              <QuickActions file={files[0]} className="mb-6" />
            )}

            <div className="space-y-8 mb-12">
              {/* ... (Keep existing configuration inputs, just ensure styling matches) ... */}
              {/* Copying the exact same logic from previous file but wrapping in cleaner containers */}
              
              {tool.action === 'SPLIT_ROWS' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Rows per file</label>
                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="1000"
                    defaultValue={1000}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      if (isNaN(value) || value < 1 || value > 1000000) {
                        setError('Rows per file must be between 1 and 1,000,000');
                        return;
                      }
                      setError(null);
                      setOptions({ ...options, rowsPerFile: value });
                    }}
                  />
                  <p className="text-xs text-slate-500 mt-2">Enter a number between 1 and 1,000,000</p>
                </div>
              )}

              {tool.action === 'SPLIT_COLUMN' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Split by Column</label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, column: e.target.value })}
                      value={options.column || ''}
                    >
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                </div>
              )}

              {/* ... (Other inputs follow same pattern) ... */}
              {/* For brevity, I'm including the most complex ones to ensure they work */}
              
              {tool.action === 'FIND_REPLACE' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Find Text</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Text to find..."
                      onChange={(e) => setOptions({ ...options, findText: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Replace With</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Replacement text..."
                      onChange={(e) => setOptions({ ...options, replaceText: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Live Preview</h4>
                    <div className="font-mono text-xs text-slate-600 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-200">
                      <FindReplacePreview file={files[0]} findText={options.findText || ''} replaceText={options.replaceText || ''} />
                    </div>
                  </div>
                </div>
              )}

              {/* Excel Multi-Sheet Configuration */}
              {tool.action === 'EXCEL_TO_CSV' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Select Sheet
                    </label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, selectedSheet: e.target.value })}
                        value={options.selectedSheet || ''}
                      >
                        {(options.sheetNames || []).map((name: string) => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {(options.sheetNames || []).length} sheet(s) found in this workbook
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Conversion Mode
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30" 
                        style={{
                          borderColor: options.mode === 'single' ? 'rgb(16 185 129)' : 'rgb(226 232 240)',
                          backgroundColor: options.mode === 'single' ? 'rgba(16, 185, 129, 0.05)' : 'transparent'
                        }}
                      >
                        <input 
                          type="radio" 
                          name="excelMode" 
                          value="single" 
                          checked={options.mode === 'single'}
                          onChange={(e) => setOptions({ ...options, mode: 'single' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Convert Selected Sheet Only</div>
                          <div className="text-sm text-slate-500 mt-1">Export only the sheet selected above as a CSV file</div>
                        </div>
                      </label>
                      
                      <label className="flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30"
                        style={{
                          borderColor: options.mode === 'all' ? 'rgb(16 185 129)' : 'rgb(226 232 240)',
                          backgroundColor: options.mode === 'all' ? 'rgba(16, 185, 129, 0.05)' : 'transparent'
                        }}
                      >
                        <input 
                          type="radio" 
                          name="excelMode" 
                          value="all"
                          checked={options.mode === 'all'}
                          onChange={(e) => setOptions({ ...options, mode: 'all' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Convert All Sheets (ZIP)</div>
                          <div className="text-sm text-slate-500 mt-1">Export each sheet as a separate CSV file, packaged in a ZIP</div>
                        </div>
                      </label>
                      
                      <label className="flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300 hover:bg-emerald-50/30"
                        style={{
                          borderColor: options.mode === 'merge' ? 'rgb(16 185 129)' : 'rgb(226 232 240)',
                          backgroundColor: options.mode === 'merge' ? 'rgba(16, 185, 129, 0.05)' : 'transparent'
                        }}
                      >
                        <input 
                          type="radio" 
                          name="excelMode" 
                          value="merge"
                          checked={options.mode === 'merge'}
                          onChange={(e) => setOptions({ ...options, mode: 'merge' })}
                          className="mt-0.5 mr-3 text-emerald-500 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">Merge All Sheets</div>
                          <div className="text-sm text-slate-500 mt-1">Combine all sheets into a single CSV file (adds _SHEET column)</div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* ... (Include other tools logic here, ensuring styling) ... */}
               {tool.action === 'CSV_TO_SQL' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Table Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="e.g. users"
                    defaultValue="my_table"
                    onChange={(e) => setOptions({ ...options, tableName: e.target.value })}
                  />
                </div>
              )}

              {tool.action === 'CASE_CONVERT' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Convert To</label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, caseType: e.target.value })}
                      defaultValue="title"
                    >
                      <option value="title">Title Case (e.g. John Doe)</option>
                      <option value="upper">UPPERCASE (e.g. JOHN DOE)</option>
                      <option value="lower">lowercase (e.g. john doe)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                </div>
              )}

              {tool.action === 'FIX_ENCODING' && (
                 <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Source Encoding</label>
                  <div className="relative">
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, sourceEncoding: e.target.value })}
                      defaultValue="windows-1252"
                    >
                      <option value="windows-1252">Windows-1252 (Western European)</option>
                      <option value="iso-8859-1">ISO-8859-1 (Latin-1)</option>
                      <option value="utf-16le">UTF-16LE</option>
                      <option value="macintosh">Macintosh</option>
                      <option value="shift-jis">Shift JIS (Japanese)</option>
                      <option value="euc-kr">EUC-KR (Korean)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                  <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Preview</h4>
                    <div className="font-mono text-xs text-slate-600 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-200">
                      <EncodingPreview file={files[0]} encoding={options.sourceEncoding || 'windows-1252'} />
                    </div>
                  </div>
                </div>
              )}

              {(tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Select Columns
                    {(!options.columns || options.columns.length === 0) && (
                      <span className="text-red-500 text-xs ml-2">(At least one column required)</span>
                    )}
                  </label>
                  <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white scrollbar-thin">
                    {headers.map(h => (
                      <label key={h} className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          className="w-5 h-5 mr-3 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
                          onChange={(e) => {
                            const current = options.columns || [];
                            if (e.target.checked) setOptions({ ...options, columns: [...current, h] });
                            else setOptions({ ...options, columns: current.filter((c: string) => c !== h) });
                          }}
                        />
                        <span className="text-slate-700 font-medium">{h}</span>
                      </label>
                    ))}
                  </div>
                  {(!options.columns || options.columns.length === 0) && (
                    <p className="text-sm text-red-500 mt-2">Please select at least one column to proceed.</p>
                  )}
                  {tool.action === 'HASH_DATA' && (
                    <div className="mt-6">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Algorithm</label>
                      <div className="relative">
                        <select
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                          onChange={(e) => setOptions({ ...options, algo: e.target.value })}
                          defaultValue="SHA-256"
                        >
                          <option value="SHA-256">SHA-256 (Recommended)</option>
                          <option value="SHA-1">SHA-1</option>
                          <option value="SHA-384">SHA-384</option>
                          <option value="SHA-512">SHA-512</option>
                        </select>
                         <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tool.action === 'SMART_SPLIT' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select Name Column</label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                      onChange={(e) => setOptions({ ...options, column: e.target.value })}
                      value={options.column || ''}
                    >
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                </div>
              )}

              {tool.action === 'COLUMN_MANAGER' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select Columns to Keep</label>
                  <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white scrollbar-thin">
                    {headers.map(h => (
                      <label key={h} className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          className="w-5 h-5 mr-3 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300"
                          defaultChecked={true}
                          onChange={(e) => {
                            const current = options.columnsToKeep || headers;
                            if (e.target.checked) {
                              if (!current.includes(h)) setOptions({ ...options, columnsToKeep: [...current, h] });
                            } else {
                              setOptions({ ...options, columnsToKeep: current.filter((c: string) => c !== h) });
                            }
                          }}
                        />
                        <span className="text-slate-700 font-medium">{h}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Fuzzy Duplicate Detection Configuration */}
              {tool.action === 'FUZZY_DEDUPE' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Column to Compare</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Values in this column will be compared for similarity
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Similarity Threshold: {Math.round((options.threshold || 0.8) * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="0.99"
                      step="0.01"
                      value={options.threshold || 0.8}
                      onChange={(e) => setOptions({ ...options, threshold: parseFloat(e.target.value) })}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>50% (Loose)</span>
                      <span>80% (Recommended)</span>
                      <span>99% (Strict)</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-3">
                      Higher threshold = more exact matches. Lower = catches more typos but might have false positives.
                    </p>
                  </div>
                </div>
              )}

              {/* SORT CSV */}
              {tool.action === 'SORT' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Sort by Column</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Sort Order</label>
                    <div className="flex gap-4">
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.order !== 'desc' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="sortOrder" checked={options.order !== 'desc'} onChange={() => setOptions({ ...options, order: 'asc' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Ascending (A→Z, 1→9)</span>
                      </label>
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.order === 'desc' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="sortOrder" checked={options.order === 'desc'} onChange={() => setOptions({ ...options, order: 'desc' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Descending (Z→A, 9→1)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* FILTER ROWS */}
              {tool.action === 'FILTER' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Filter Column</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, column: e.target.value })}
                        value={options.column || headers[0] || ''}
                      >
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Condition</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                        onChange={(e) => setOptions({ ...options, operator: e.target.value })}
                        value={options.operator || 'contains'}
                      >
                        <option value="contains">Contains</option>
                        <option value="equals">Equals</option>
                        <option value="starts">Starts with</option>
                        <option value="ends">Ends with</option>
                        <option value="gt">Greater than</option>
                        <option value="lt">Less than</option>
                        <option value="empty">Is empty</option>
                        <option value="notempty">Is not empty</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  {options.operator !== 'empty' && options.operator !== 'notempty' && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Value</label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        placeholder="Filter value..."
                        onChange={(e) => setOptions({ ...options, value: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* SAMPLE RANDOM ROWS */}
              {tool.action === 'SAMPLE' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Number of Rows to Sample</label>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="100"
                    defaultValue={100}
                    onChange={(e) => setOptions({ ...options, sampleSize: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-slate-500 mt-2">Randomly selects this many rows from your data</p>
                </div>
              )}

              {/* HEAD/TAIL */}
              {tool.action === 'HEAD_TAIL' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Mode</label>
                    <div className="flex gap-4">
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.mode !== 'tail' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="headTail" checked={options.mode !== 'tail'} onChange={() => setOptions({ ...options, mode: 'head' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">First N rows (Head)</span>
                      </label>
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.mode === 'tail' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="headTail" checked={options.mode === 'tail'} onChange={() => setOptions({ ...options, mode: 'tail' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Last N rows (Tail)</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Number of Rows</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="10"
                      defaultValue={10}
                      onChange={(e) => setOptions({ ...options, count: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              )}

              {/* PIVOT TABLE */}
              {tool.action === 'PIVOT' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Row Field (Group By)</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, rowField: e.target.value })} value={options.rowField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Column Field (Spread)</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, columnField: e.target.value })} value={options.columnField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Value Field (Aggregate)</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, valueField: e.target.value })} value={options.valueField || ''}>
                        <option value="">Select column...</option>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Aggregation Function</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, aggregation: e.target.value })} value={options.aggregation || 'sum'}>
                        <option value="sum">Sum</option>
                        <option value="avg">Average</option>
                        <option value="count">Count</option>
                        <option value="min">Minimum</option>
                        <option value="max">Maximum</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                </div>
              )}

              {/* SQL GENERATORS - Table Name + Key Column */}
              {(tool.action === 'SQL_CREATE_TABLE' || tool.action === 'SQL_UPDATE' || tool.action === 'SQL_DELETE') && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Table Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="my_table"
                      defaultValue="my_table"
                      onChange={(e) => setOptions({ ...options, tableName: e.target.value })}
                    />
                  </div>
                  {(tool.action === 'SQL_UPDATE' || tool.action === 'SQL_DELETE') && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Key Column (for WHERE clause)</label>
                      <div className="relative">
                        <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, keyColumn: e.target.value })} value={options.keyColumn || headers[0] || ''}>
                          {headers.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ENCRYPT/DECRYPT - Password */}
              {(tool.action === 'ENCRYPT' || tool.action === 'DECRYPT') && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="Enter a strong password..."
                    onChange={(e) => setOptions({ ...options, password: e.target.value })}
                  />
                  <p className="text-xs text-slate-500 mt-2">⚠️ Remember this password! It cannot be recovered.</p>
                </div>
              )}

              {/* REGEX REPLACE */}
              {tool.action === 'REGEX_REPLACE' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Regex Pattern</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-mono"
                      placeholder="e.g. \d{3}-\d{4}"
                      onChange={(e) => setOptions({ ...options, pattern: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Replacement</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="Replacement text..."
                      onChange={(e) => setOptions({ ...options, replacement: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Flags</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, flags: e.target.value })} value={options.flags || 'g'}>
                        <option value="g">Global (g) - Replace all</option>
                        <option value="gi">Global + Case Insensitive (gi)</option>
                        <option value="gm">Global + Multiline (gm)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                </div>
              )}

              {/* UNIX TIMESTAMP */}
              {tool.action === 'UNIX_TIMESTAMP' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Column</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Direction</label>
                    <div className="flex gap-4">
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.direction !== 'to_unix' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="tsDir" checked={options.direction !== 'to_unix'} onChange={() => setOptions({ ...options, direction: 'from_unix' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Unix → Date</span>
                      </label>
                      <label className="flex-1 flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-emerald-300" style={{ borderColor: options.direction === 'to_unix' ? 'rgb(16 185 129)' : 'rgb(226 232 240)' }}>
                        <input type="radio" name="tsDir" checked={options.direction === 'to_unix'} onChange={() => setOptions({ ...options, direction: 'to_unix' })} className="mr-3 text-emerald-500" />
                        <span className="font-medium">Date → Unix</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* COLUMN STATS, FREQUENCY, OUTLIERS - Column Selector */}
              {(tool.action === 'FREQUENCY' || tool.action === 'OUTLIERS' || tool.action === 'SLUGIFY' || tool.action === 'NUMBER_FORMAT') && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Select Column</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                </div>
              )}

              {/* CALCULATE - Formula */}
              {tool.action === 'CALCULATE' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">New Column Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      placeholder="calculated"
                      defaultValue="calculated"
                      onChange={(e) => setOptions({ ...options, newColumnName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Formula</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-mono"
                      placeholder="[Price] * [Quantity]"
                      onChange={(e) => setOptions({ ...options, formula: e.target.value })}
                    />
                    <p className="text-xs text-slate-500 mt-2">Use [ColumnName] to reference columns. Supports: + - * / Math.pow() etc.</p>
                  </div>
                </div>
              )}

              {/* CURRENCY CONVERTER */}
              {tool.action === 'CURRENCY_CONVERT' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Amount Column</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">From Currency</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="USD" defaultValue="USD" onChange={(e) => setOptions({ ...options, fromCurrency: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">To Currency</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="EUR" defaultValue="EUR" onChange={(e) => setOptions({ ...options, toCurrency: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Exchange Rate</label>
                    <input type="number" step="0.0001" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="0.85" defaultValue="0.85" onChange={(e) => setOptions({ ...options, rate: parseFloat(e.target.value) })} />
                    <p className="text-xs text-slate-500 mt-2">Enter the rate (e.g., 0.85 means 1 USD = 0.85 EUR)</p>
                  </div>
                </div>
              )}

              {/* UNIT CONVERTER */}
              {tool.action === 'UNIT_CONVERT' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Value Column</label>
                    <div className="relative">
                      <select className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white appearance-none" onChange={(e) => setOptions({ ...options, column: e.target.value })} value={options.column || headers[0] || ''}>
                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">From Unit</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="km" defaultValue="km" onChange={(e) => setOptions({ ...options, fromUnit: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">To Unit</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="miles" defaultValue="miles" onChange={(e) => setOptions({ ...options, toUnit: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Conversion Factor</label>
                    <input type="number" step="0.000001" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="0.621371" defaultValue="0.621371" onChange={(e) => setOptions({ ...options, factor: parseFloat(e.target.value) })} />
                    <p className="text-xs text-slate-500 mt-2">Multiply by this factor (e.g., 0.621371 for km→miles)</p>
                  </div>
                </div>
              )}

              {/* MOCK DATA GENERATOR - No file needed */}
              {tool.action === 'MOCK_DATA' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-4">
                    <p className="text-blue-700 text-sm">📝 This tool generates data without needing an upload. Configure below and click Process.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Number of Rows</label>
                    <input type="number" min="1" max="10000" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="100" defaultValue={100} onChange={(e) => setOptions({ ...options, rows: parseInt(e.target.value) })} />
                    <p className="text-xs text-slate-500 mt-2">Maximum 10,000 rows</p>
                  </div>
                </div>
              )}

            </div>


            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleProcess}
                disabled={
                  (tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') && 
                  (!options.columns || options.columns.length === 0)
                }
                className="flex-[2] py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Processing <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STATE: READY */}
        {status === 'READY' && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]">
             <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6 animate-pulse">
              <FileText className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {files.length} file(s) ready
            </h3>
            <p className="text-slate-500 mb-10 max-w-md text-center">
              {files.map(f => f.name).join(', ')}
            </p>

            <div className="flex gap-4 w-full max-w-sm">
              <button
                onClick={handleReset}
                className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleProcess}
                className="flex-[2] py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
              >
                Process Now <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STATE: PROCESSING */}
        {status === 'PROCESSING' && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]">
            <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-8"></div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Processing...</h3>
            <p className="text-slate-500 mb-8">Crunching your data locally</p>

            <div className="w-full max-w-md bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-slate-500 mt-3 font-medium">{Math.round(progress)}%</p>
          </div>
        )}

        {/* STATE: SUCCESS */}
        {status === 'SUCCESS' && result && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Sparkles className="w-12 h-12" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mb-2">All Done!</h3>
            <p className="text-slate-500 mb-10 text-lg">Your file has been processed successfully.</p>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <button
                onClick={handleReset}
                className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Start Over
              </button>
              <a
                href={URL.createObjectURL(result.blob)}
                download={result.fileName}
                className="flex-[2] py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download File
              </a>
            </div>
          </div>
        )}

        {/* STATE: ERROR */}
        {status === 'ERROR' && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h3>
            <p className="text-red-500 mb-10 max-w-md text-center bg-red-50 p-6 rounded-xl border border-red-100">
              {error || "An unknown error occurred."}
            </p>

            <button
              onClick={handleReset}
              className="py-4 px-8 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 shadow-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}