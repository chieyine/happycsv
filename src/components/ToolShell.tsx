
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ToolConfig, ICON_MAP, TOOLS } from "@/lib/registry";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, Download, RefreshCw, AlertCircle, Settings, ArrowLeft, ArrowRight, Check, Sparkles, BarChart2, ShieldCheck, Eye, History, Edit3 } from "lucide-react";
import { formatBytes, cn } from "@/lib/utils";
import Papa from "papaparse";
import { MAX_BATCH_FILES, MAX_BATCH_TOTAL_SIZE, MAX_FILE_SIZE, WARN_FILE_SIZE } from "@/lib/constants";
import Link from "next/link";
import { track } from '@vercel/analytics';
import FilePreview from "./FilePreview";
import ColumnReorder from "./ColumnReorder";
import FileQueue from "./FileQueue";
import DataSummary from "./DataSummary";
import ValidationReport from "./ValidationReport";
import QuickActions from "./QuickActions";
import TemplateManager from "./TemplateManager";
import { saveToHistory } from "./ProcessingHistory";
import EditablePreview from "./EditablePreview";
import WorkflowStepper from "./WorkflowStepper";
import PrivacyTrustPanel from "./PrivacyTrustPanel";
import ResultPreview from "./ResultPreview";
import { detectContactMapping, findHeaderByAliases, VCARD_FIELDS, type VCardField, type VCardMapping } from "@/lib/contact-mapping";
import { useResumeSession } from "@/lib/use-resume-session";

type ToolState = "IDLE" | "CONFIGURE" | "READY" | "PROCESSING" | "SUCCESS" | "ERROR";
type ToolResult = { blob: Blob; fileName: string } | null;
const BATCH_SAFE_ACTIONS = new Set([
  'JSON_TO_CSV','CSV_TO_JSON','CSV_TO_SQL','FIND_REPLACE','CASE_CONVERT','TRIM_WHITESPACE',
  'STANDARDIZE_DATES','COLUMN_MANAGER','DEDUPE','EXCEL_TO_CSV','CSV_TO_EXCEL','SMART_SPLIT',
  'PDF_TO_CSV','IMAGE_TO_EXCEL','CSV_TO_MARKDOWN','CSV_TO_HTML','CSV_TO_YAML','TSV_TO_CSV',
  'FUZZY_DEDUPE','ANONYMIZE','HASH_DATA'
]);
const RELATED_TOOL_SLUGS: Record<string, string[]> = {
  MERGE: ['excel-to-csv', 'split-large-file', 'remove-duplicates'],
  EXCEL_TO_CSV: ['merge-csv', 'csv-to-json', 'split-large-file'],
  CSV_TO_EXCEL: ['merge-csv', 'excel-to-csv', 'csv-to-json'],
  CSV_TO_JSON: ['json-to-csv', 'csv-to-excel', 'csv-to-sql'],
  CSV_TO_SQL: ['sql-create-table', 'sql-update', 'sql-delete'],
  DEDUPE: ['remove-empty-rows', 'validate-csv', 'data-profiler'],
  REMOVE_EMPTY_ROWS: ['remove-empty-columns', 'validate-csv', 'data-profiler'],
  VALIDATE_CSV: ['repair-csv', 'fix-encoding', 'quality-score'],
  DATA_PROFILE: ['column-statistics', 'quality-score', 'missing-values'],
  PDF_TO_CSV: ['excel-to-csv', 'csv-to-json', 'validate-csv'],
  JOIN: ['merge-csv', 'compare-files', 'data-profiler'],
  CSV_DIAGNOSTIC: ['repair-csv', 'fix-encoding', 'validate-csv'],
  CSV_TO_VCF: ['vcf-to-csv', 'remove-duplicates', 'anonymize-data'],
  VCF_TO_CSV: ['csv-to-vcf', 'validate-csv', 'remove-duplicates'],
  CSV_TO_NDJSON: ['ndjson-to-csv', 'csv-to-json', 'csv-to-sql'],
  NDJSON_TO_CSV: ['csv-to-ndjson', 'json-to-csv', 'validate-csv'],
  CSV_TO_GEOJSON: ['geojson-to-csv', 'csv-viewer', 'csv-diagnostic'],
  GEOJSON_TO_CSV: ['csv-to-geojson', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_ICS: ['ics-to-csv', 'csv-viewer', 'csv-diagnostic'],
  ICS_TO_CSV: ['csv-to-ics', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_SQLITE: ['csv-to-sql', 'csv-to-json', 'csv-diagnostic'],
  CSV_TO_PARQUET: ['parquet-to-csv', 'csv-to-ndjson', 'csv-to-sqlite'],
  PARQUET_TO_CSV: ['csv-to-parquet', 'csv-viewer', 'csv-diagnostic'],
  CSV_TO_SCHEMA: ['csv-diagnostic', 'csv-to-json', 'validate-csv'],
  FORMULA_SCAN: ['csv-to-excel', 'csv-diagnostic', 'csv-viewer'],
  CSV_REDELIMITER: ['csv-diagnostic', 'repair-csv', 'change-csv-delimiter'],
  CSV_STATS: ['csv-diagnostic', 'csv-viewer', 'data-profiler'],
  CSV_UNIQUE_VALUES: ['csv-stats', 'csv-diagnostic', 'csv-editor'],
  CSV_FIX_HEADERS: ['csv-diagnostic', 'csv-duplicate-columns', 'csv-viewer'],
  CSV_DUPLICATE_COLUMNS: ['csv-fix-headers', 'csv-diagnostic', 'csv-viewer'],
};

const ContactPreview = ({ file, mapping, version, phoneType }: { file: File; mapping: VCardMapping; version: string; phoneType: string }) => {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  useEffect(() => {
    let cancelled = false;
    Papa.parse<Record<string, string>>(file, {
      worker: true,
      header: true,
      preview: 3,
      skipEmptyLines: true,
      complete: (result) => { if (!cancelled) setRows(result.data); },
      error: () => { if (!cancelled) setRows([]); },
    });
    return () => { cancelled = true; };
  }, [file]);
  const value = (row: Record<string, string>, field: VCardField) => String(mapping[field] ? row[mapping[field]] || '' : '').trim();
  return (
    <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-sm font-bold text-indigo-900">Contact preview</p><p className="text-xs text-indigo-700">Showing the first {Math.min(rows.length, 3)} mapped contact(s).</p></div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700">vCard {version} · {phoneType}</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {rows.map((row, index) => {
          const name = value(row, 'fullName') || `${value(row, 'firstName')} ${value(row, 'lastName')}`.trim() || `Contact ${index + 1}`;
          return <div key={index} className="rounded-xl border border-indigo-100 bg-white p-3 text-sm text-slate-700"><p className="font-semibold text-slate-900">{name}</p>{value(row, 'organization') && <p className="mt-1 text-xs text-slate-500">{value(row, 'organization')}</p>}{value(row, 'email') && <p className="mt-2 truncate text-xs">{value(row, 'email')}</p>}{value(row, 'phone') && <p className="text-xs">{value(row, 'phone')}</p>}</div>;
        })}
      </div>
    </div>
  );
};

const MappingPreview = ({ file, fields }: { file: File; fields: Array<{ label: string; column: string }> }) => {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  useEffect(() => {
    let cancelled = false;
    Papa.parse<Record<string, string>>(file, { worker: true, header: true, preview: 2, skipEmptyLines: true, complete: (result) => { if (!cancelled) setRows(result.data); }, error: () => { if (!cancelled) setRows([]); } });
    return () => { cancelled = true; };
  }, [file]);
  return <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-bold text-slate-800">Output preview</p><p className="mt-1 text-xs text-slate-500">Confirm the selected fields before downloading.</p><div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="min-w-full text-left text-xs"><thead className="border-b border-slate-200 bg-slate-50"><tr>{fields.map((field) => <th key={field.label} className="whitespace-nowrap px-3 py-2 font-semibold text-slate-600">{field.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b border-slate-100 last:border-0">{fields.map((field) => <td key={field.label} className="max-w-[220px] truncate px-3 py-2 text-slate-700">{field.column ? row[field.column] || '—' : 'Auto-detect'}</td>)}</tr>)}</tbody></table></div></div>;
};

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
    let cancelled = false;
    Papa.parse(file, {
      preview: 3,
      worker: true,
      complete: (results) => {
        if (cancelled) return;
        const rows = results.data as any[];
        const processed = rows.map(row => {
          const line = Object.values(row).join(',');
          if (!findText) return line;
          return line.split(findText).join(replaceText || '');
        });
        setPreview(processed.join('\n'));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [file, findText, replaceText]);

  return <pre>{preview}</pre>;
};

export default function ToolShell({ tool }: { tool: ToolConfig }) {
  const [status, setStatus] = useState<ToolState>(() => tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
  const [files, setFiles] = useState<File[]>([]);
  const [batchMode, setBatchMode] = useState<boolean>(false); // NEW: Track if in batch mode
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult>(null);
  const [options, setOptions] = useState<any>({});
  const [headers, setHeaders] = useState<string[]>([]);
  const [secondaryHeaders, setSecondaryHeaders] = useState<string[]>([]);
  const [analysisTab, setAnalysisTab] = useState<'preview' | 'edit' | 'summary' | 'validation'>('preview');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle');
  const workerRef = useRef<Worker | null>(null);
  const workerFactoryRef = useRef<(() => Worker) | null>(null);
  const filesRef = useRef<File[]>([]);
  const processingStartedAtRef = useRef<number | null>(null);
  const resultViewedRef = useRef(false);
  const { savedSession, saveSession, clearSession } = useResumeSession(tool.slug);
  const processShortcutRef = useRef<(() => void) | null>(null);
  const downloadShortcutRef = useRef<(() => void) | null>(null);
  const currentStep = (status === 'SUCCESS' ? 3 : status === 'PROCESSING' ? 3 : status === 'CONFIGURE' || status === 'READY' ? 2 : 1) as 1 | 2 | 3;

  useEffect(() => {
    track('tool_viewed', { tool: tool.slug, category: tool.category });
  }, [tool.category, tool.slug]);

  // Restore a shareable setup link (?options=<base64url JSON>) once on mount.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('options');
    if (!encoded) return;
    try {
      const decoded = JSON.parse(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')));
      if (decoded && typeof decoded === 'object' && !Array.isArray(decoded)) {
        const safeOptions: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(decoded)) {
          if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) continue;
          if (value !== null && typeof value !== 'object') safeOptions[key] = value;
        }
        setOptions((current: Record<string, unknown>) => ({ ...current, ...safeOptions }));
      }
    } catch {
      // Malformed payload — ignore silently.
    }
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  useEffect(() => {
    if (tool.action !== 'CSV_TO_VCF' || headers.length === 0) return;
    const detected = detectContactMapping(headers);
    setOptions((current: any) => {
      const currentMapping = (current.contactMapping || {}) as VCardMapping;
      const contactMapping = Object.fromEntries(VCARD_FIELDS.map(([field]) => [
        field,
        currentMapping[field] && headers.includes(currentMapping[field] as string) ? currentMapping[field] : detected[field] || '',
      ]));
      return { ...current, contactMapping, vcardVersion: current.vcardVersion || '3.0', phoneType: current.phoneType || 'CELL' };
    });
  }, [headers, tool.action]);

  useEffect(() => {
    if (!result?.blob) {
      setDownloadUrl(null);
      return;
    }
    const url = URL.createObjectURL(result.blob);
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);

  useEffect(() => {
    if (status === 'SUCCESS' && result && !resultViewedRef.current) {
      resultViewedRef.current = true;
      track('result_viewed', { tool: tool.slug });
    }
    if (status !== 'SUCCESS') resultViewedRef.current = false;
  }, [result, status, tool.slug]);
  
  const IconComponent = ICON_MAP[tool.icon];

  useEffect(() => {
    const createWorker = () => {
      const worker = new Worker(new URL('@/lib/workers/worker.ts', import.meta.url));
      worker.onmessage = (e) => {
        const { status: workerStatus, blob, fileName, message, progress: workerProgress, headers: inspectedHeaders, sheetNames } = e.data;
      
        if (workerStatus === 'PROGRESS') {
          setProgress(workerProgress);
        } else if (workerStatus === 'DONE') {
          setResult({ blob, fileName });
          setNotice(message || null);
          setStatus("SUCCESS");
          void clearSession();
          const durationMs = processingStartedAtRef.current ? Date.now() - processingStartedAtRef.current : 0;
          processingStartedAtRef.current = null;
          track('tool_completed', {
            tool: tool.slug,
            duration_ms: durationMs,
            file_count: filesRef.current.length,
          });
          if (filesRef.current.length > 0) {
            saveToHistory({
              toolSlug: tool.slug,
              toolTitle: tool.title,
              fileName: filesRef.current[0].name,
              fileSize: filesRef.current[0].size,
              resultFileName: fileName
            });
          }
        } else if (workerStatus === 'INSPECTED') {
          if (inspectedHeaders) {
            setHeaders(inspectedHeaders);
            if (tool.slug === 'column-manager') {
              setOptions((prev: Record<string, unknown>) => ({ ...prev, newColumnOrder: inspectedHeaders }));
            }
          }
          if (sheetNames) {
            setOptions((prev: Record<string, unknown>) => ({
              ...prev,
              sheetNames,
              selectedSheet: prev.selectedSheet || sheetNames[0],
              mode: prev.mode || 'single'
            }));
          }
        } else if (workerStatus === 'ERROR') {
          setError(message);
          setStatus("ERROR");
          const durationMs = processingStartedAtRef.current ? Date.now() - processingStartedAtRef.current : 0;
          processingStartedAtRef.current = null;
          track('tool_error', { tool: tool.slug, duration_ms: durationMs, error_type: 'worker' });
        }
      };
      worker.onerror = () => {
        setError('The processing engine stopped unexpectedly. Please try again with a smaller or valid file.');
        setStatus('ERROR');
        processingStartedAtRef.current = null;
        worker.terminate();
      };
      return worker;
    };

    workerFactoryRef.current = createWorker;
    workerRef.current = createWorker();
    return () => {
      workerFactoryRef.current = null;
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [tool.slug, tool.title, clearSession]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setError(null);
    setNotice(null);
    setResult(null);
    setHeaders([]);
    setSecondaryHeaders([]);
    if (acceptedFiles.length === 0) return;
    const oversized = acceptedFiles.find(file => file.size > MAX_FILE_SIZE);
    if (oversized) {
      setError(`File is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB.`);
      setStatus("ERROR");
      return;
    }
    if (acceptedFiles.some(file => file.size > WARN_FILE_SIZE)) {
      setNotice(`Large files may use significant browser memory (limit ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB).`);
    }
    // Determine max files based on batch support
    const batchSupported = Boolean(tool.supportsBatch && BATCH_SAFE_ACTIONS.has(tool.action));
    const maxAllowed = batchSupported ? MAX_BATCH_FILES : tool.maxFiles;
    
    if (acceptedFiles.length > maxAllowed) {
      setError(`Too many files. Maximum allowed is ${maxAllowed}.`);
      setStatus("ERROR");
      return;
    }
    const totalSize = acceptedFiles.reduce((sum, file) => sum + file.size, 0);
    if (acceptedFiles.length > 1 && totalSize > MAX_BATCH_TOTAL_SIZE) {
      setError(`These files are too large together. Multi-file jobs are limited to ${Math.round(MAX_BATCH_TOTAL_SIZE / 1024 / 1024)}MB total.`);
      setStatus("ERROR");
      return;
    }

    setFiles(acceptedFiles);
    filesRef.current = acceptedFiles;
    setBatchMode(batchSupported && acceptedFiles.length > 1);
    track('file_upload_started', {
      tool: tool.slug,
      file_count: acceptedFiles.length,
    });
    
    // Reset options with the same defaults used by the worker.
    setOptions(tool.action === 'CASE_CONVERT' ? { caseType: 'title' } : tool.action === 'CURRENCY_CONVERT' ? { rate: 0.85, fromCurrency: 'USD', toCurrency: 'EUR' } : {});
    
    // For single file or batch, try to parse headers from the first file for column-aware tools
    if (acceptedFiles.length > 0 && /\.csv$/i.test(acceptedFiles[0].name)) {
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
      if (acceptedFiles.length > 1 && /\.csv$/i.test(acceptedFiles[1].name)) {
        Papa.parse(acceptedFiles[1], { header: true, preview: 1, complete: (results) => setSecondaryHeaders(results.meta.fields || []) });
      }
    } else if (acceptedFiles.length > 0 && /\.(xlsx|xls)$/i.test(acceptedFiles[0].name)) {
      workerRef.current?.postMessage({ action: 'INSPECT_FILE', files: [acceptedFiles[0]] });
    }
    
    setStatus("CONFIGURE");
  }, [tool.action, tool.maxFiles, tool.supportsBatch, tool.slug]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => {
      const firstError = rejections[0]?.errors[0];
      track('file_upload_rejected', { tool: tool.slug, reason: firstError?.code || 'unknown' });
      setError(firstError?.code === 'file-invalid-type'
        ? 'That file type is not supported by this tool.'
        : firstError?.message || 'The selected file could not be accepted.');
      setStatus('ERROR');
    },
    accept: tool.accepts,
    multiple: tool.maxFiles > 1 || Boolean(tool.supportsBatch && BATCH_SAFE_ACTIONS.has(tool.action)),
    maxFiles: tool.supportsBatch && BATCH_SAFE_ACTIONS.has(tool.action) ? MAX_BATCH_FILES : tool.maxFiles,
    maxSize: MAX_FILE_SIZE,
  });

  const handleSampleFile = useCallback(async () => {
    if (sampleLoading) return;
    setSampleLoading(true);
    setError(null);
    track('sample_started', { tool: tool.slug });
    try {
      const response = await fetch('/samples/sample.csv', { cache: 'force-cache' });
      if (!response.ok) throw new Error('Sample unavailable');
      const blob = await response.blob();
      const sample = new File([blob], 'happycsv-sample.csv', { type: 'text/csv' });
      track('sample_loaded', { tool: tool.slug, bytes: sample.size });
      await onDrop([sample]);
    } catch {
      track('sample_load_error', { tool: tool.slug });
      setError('The sample file could not be loaded. You can still upload your own file.');
      setStatus('ERROR');
    } finally {
      setSampleLoading(false);
    }
  }, [onDrop, sampleLoading, tool.slug]);

  // Determine max files considering batch support
  const effectiveMaxFiles = tool.supportsBatch && BATCH_SAFE_ACTIONS.has(tool.action) ? MAX_BATCH_FILES : tool.maxFiles;
  
  // Check if this tool needs file ordering (merge, compare)
  const showFileOrder = tool.action === 'MERGE' || tool.action === 'COMPARE' || tool.action === 'JOIN';
  
  // Handler for FileQueue changes
  const handleFilesChange = useCallback((newFiles: File[]) => {
    setError(null);
    setNotice(null);
    if (newFiles.some(file => file.size > MAX_FILE_SIZE)) {
      setError(`File is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB.`);
      return;
    }
    const totalSize = newFiles.reduce((sum, file) => sum + file.size, 0);
    if (newFiles.length > 1 && totalSize > MAX_BATCH_TOTAL_SIZE) {
      setError(`These files are too large together. Multi-file jobs are limited to ${Math.round(MAX_BATCH_TOTAL_SIZE / 1024 / 1024)}MB total.`);
      return;
    }
    setFiles(newFiles);
    filesRef.current = newFiles;
    setBatchMode(Boolean(tool.supportsBatch && BATCH_SAFE_ACTIONS.has(tool.action) && newFiles.length > 1));
    if (newFiles.length === 0) {
      setHeaders([]);
      setSecondaryHeaders([]);
      setStatus(tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
      return;
    }
    setSecondaryHeaders([]);
    
    // Re-parse headers from first file if changed
    if (newFiles.length > 0 && /\.csv$/i.test(newFiles[0].name)) {
      Papa.parse(newFiles[0], {
        header: true,
        preview: 1,
        complete: (results) => {
      if (results.meta.fields) {
        setHeaders(results.meta.fields);
      }
        }
      });
      if (newFiles.length > 1 && /\.csv$/i.test(newFiles[1].name)) {
        Papa.parse(newFiles[1], { header: true, preview: 1, complete: (results) => setSecondaryHeaders(results.meta.fields || []) });
      }
    } else if (newFiles.length > 0 && /\.(xlsx|xls)$/i.test(newFiles[0].name)) {
      workerRef.current?.postMessage({ action: 'INSPECT_FILE', files: [newFiles[0]] });
    }
  }, [tool.action, tool.supportsBatch]);

  const handleProcess = async () => {
    if (files.length === 0 && tool.action !== 'MOCK_DATA') return;
    const processingOptions = tool.action === 'FILTER'
      ? { ...options, column: options.column || headers[0], operator: options.operator || 'contains' }
      : tool.action === 'CSV_UNIQUE_VALUES'
        ? { ...options, column: options.column || headers[0] }
        : tool.action === 'JOIN'
          ? { ...options, leftColumn: options.leftColumn || headers[0], rightColumn: options.rightColumn || secondaryHeaders[0] }
        : tool.action === 'CSV_TO_ICS'
          ? { ...options, startColumn: options.startColumn || headers[0] }
          : options;
    const requiredOptions: Partial<Record<typeof tool.action, Array<[string, string]>>> = {
      SPLIT_COLUMN: [['column', 'Choose the column to split.']],
      SMART_SPLIT: [['columnToSplit', 'Choose the name column to split.']],
      PIVOT: [['rowField', 'Choose a row field.'], ['columnField', 'Choose a column field.'], ['valueField', 'Choose a value field.']],
      CALCULATE: [['formula', 'Enter a formula.']],
      FIND_REPLACE: [['findText', 'Enter the text to find.']],
      REGEX_REPLACE: [['pattern', 'Enter a regular-expression pattern.']],
      ENCRYPT: [['password', 'Enter a password with at least 8 characters.']],
      DECRYPT: [['password', 'Enter the password used to encrypt this file.']],
      FILTER: [['column', 'Choose the column to filter.']],
      JOIN: [['leftColumn', 'Choose the matching column from the first file.'], ['rightColumn', 'Choose the matching column from the second file.']],
      CSV_TO_ICS: [['startColumn', 'Choose the event start/date column.']],
      CSV_UNIQUE_VALUES: [['column', 'Choose a column.']],
    };
    const missing = requiredOptions[tool.action]?.find(([key]) => !processingOptions[key]);
    if (missing) {
      setError(missing[1]);
      return;
    }
    if (tool.action === 'ENCRYPT' && String(options.password || '').length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (
      tool.action === 'FILTER' &&
      !['empty', 'notempty'].includes(String(processingOptions.operator)) &&
      !String(processingOptions.value ?? '').trim()
    ) {
      setError('Enter a filter value, or choose “Is empty” or “Is not empty”.');
      return;
    }
    setStatus('PROCESSING');
    setProgress(0);
    setError(null);
    processingStartedAtRef.current = Date.now();
    void saveSession(files, processingOptions as Record<string, unknown>);
    track('tool_configured', { tool: tool.slug, file_count: files.length, batch_mode: batchMode });
    track('tool_started', { tool: tool.slug, file_count: files.length });
    if (!workerRef.current) {
      setError('The processing engine is unavailable. Reload the page and try again.');
      setStatus('ERROR');
      processingStartedAtRef.current = null;
      return;
    }
    workerRef.current.postMessage({
        action: tool.action, 
        files, 
        options: processingOptions,
        batchMode
    });
  };

  const handleReset = () => {
    setStatus(tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
    setFiles([]);
    filesRef.current = [];
    setResult(null);
    setError(null);
    setNotice(null);
    setOptions({});
    setHeaders([]);
    setSecondaryHeaders([]);
    setProgress(0);
    setAnalysisTab('preview');
    resultViewedRef.current = false;
    processingStartedAtRef.current = null;
    void clearSession();
  };

  const handleCancel = () => {
    workerRef.current?.terminate();
    workerRef.current = workerFactoryRef.current?.() || null;
    const durationMs = processingStartedAtRef.current ? Date.now() - processingStartedAtRef.current : 0;
    processingStartedAtRef.current = null;
    track('tool_cancelled', { tool: tool.slug, duration_ms: durationMs });
    handleReset();
  };

  const handleShareWorkflow = async () => {
    const shareData = { title: `${tool.title} · HappyCSV`, text: `Try ${tool.title} privately in your browser.`, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        throw new Error('Sharing is unavailable');
      }
      setShareState('copied');
      track('workflow_shared', { tool: tool.slug });
      window.setTimeout(() => setShareState('idle'), 2200);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareState('error');
      window.setTimeout(() => setShareState('idle'), 2200);
    }
  };

  const handleCopySetupLink = async () => {
    try {
      const entries = Object.entries(options).filter(([, value]) => value !== null && value !== undefined && typeof value !== 'object' && String(value) !== '');
      const base = `${window.location.origin}${window.location.pathname}`;
      const url = entries.length > 0 ? `${base}?options=${btoa(JSON.stringify(Object.fromEntries(entries))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}` : base;
      await navigator.clipboard.writeText(url);
      track('setup_link_copied', { tool: tool.slug, option_count: entries.length });
      window.setTimeout(() => setShareState('idle'), 2200);
      setShareState('copied');
    } catch {
      setShareState('error');
      window.setTimeout(() => setShareState('idle'), 2200);
    }
  };

  // Keyboard shortcuts: ⌘/Ctrl+Enter to process, ⌘/Ctrl+S to download.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        processShortcutRef.current?.();
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        downloadShortcutRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Keep shortcut targets fresh without re-binding the window listener.
  useEffect(() => {
    processShortcutRef.current = () => {
      if (status === 'CONFIGURE' || status === 'READY') handleProcess();
    };
    downloadShortcutRef.current = () => {
      if (status === 'SUCCESS' && result) {
        const url = URL.createObjectURL(result.blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = result.fileName;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
      }
    };
  });

  return (
    <div className="workspace-shell mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      {/* HEADER */}
      <div className="anim-fade-up mb-10 text-left">
        <Link href="/" className="mb-6 inline-flex items-center text-sm font-semibold text-[#60716d] transition-colors hover:text-[#2f7d57]">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tools
        </Link>
        
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <div className={`workspace-tool-icon ${tool.color}`}>
              {IconComponent && <IconComponent className="h-7 w-7" />}
            </div>
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Private workspace</p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{tool.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">Your file stays in this browser while you work. No account or upload required.</p>
            </div>
          </div>
          <div className="workspace-privacy-badge"><ShieldCheck className="h-4 w-4" /> Processed on your device</div>
        </div>
      </div>

      <WorkflowStepper currentStep={currentStep} />

      {/* MAIN CARD */}
      <div
        className="workspace-card relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-[0_20px_70px_-30px_rgba(15,23,42,0.28)]"
      >
        {/* Background Gradients */}
        <div className="absolute left-0 right-0 top-0 h-1 bg-emerald-500"></div>

        {/* STATE: IDLE (Upload) */}
        {status === 'IDLE' && savedSession && (
          <div className="anim-fade-in mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4" role="status">
            <div className="text-sm text-emerald-900">
              <p className="font-semibold">Resume your last {tool.title} session?</p>
              <p className="mt-0.5 text-xs text-emerald-700">
                {savedSession.files.length} file(s) from {new Date(savedSession.savedAt).toLocaleString()} are still stored in this browser.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-lg bg-[#10211f] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#24433d]"
                onClick={async () => {
                  const restored = savedSession;
                  await clearSession();
                  await onDrop(restored.files);
                  setOptions((current: Record<string, unknown>) => ({ ...current, ...restored.options }));
                }}
              >
                Resume
              </button>
              <button
                type="button"
                className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                onClick={() => void clearSession()}
              >
                Discard
              </button>
            </div>
          </div>
        )}
        {status === 'IDLE' && (
          <div
            {...getRootProps({
              role: 'button',
              'aria-label': `Upload files for ${tool.title}`,
            })}
            className={cn(
              "workspace-upload m-4 flex min-h-[31rem] flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed p-8 text-center transition-all duration-300 cursor-pointer group sm:p-12",
              isDragActive ? "is-dragging" : "hover:border-[#7fbd8d] hover:bg-[#fbfdf9]"
            )}
          >
            <input {...getInputProps()} />
            
            <div className={cn(
              "flex h-16 w-16 rounded-2xl items-center justify-center mb-7 transition-all duration-300",
              isDragActive ? "bg-[#10211f] scale-105" : "bg-[#e6f3dc] group-hover:scale-105 group-hover:bg-[#dff2bd]"
            )}>
              <Upload className={cn(
                "h-8 w-8 transition-colors",
                isDragActive ? "text-[#b6ed76]" : "text-[#2f7d57]"
              )} />
            </div>
            
            <h3 className="text-3xl font-semibold tracking-[-0.05em] text-[#10211f] mb-3">
              {isDragActive ? "Drop files now!" : "Upload your files"}
            </h3>
            <p className="max-w-md text-base leading-7 text-slate-500 mb-8">
              Drag and drop here, or choose a file from your device. Your data never leaves this browser.
            </p>

            <PrivacyTrustPanel />
            
            <div className="flex gap-4 text-sm text-slate-400 bg-white/50 px-4 py-2 rounded-full border border-slate-100">
              <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Max {effectiveMaxFiles} file(s)</span>
              <span className="w-px h-4 bg-slate-200"></span>
              <span>{Object.values(tool.accepts).flat().join(', ')}</span>
            </div>
            {Object.values(tool.accepts).flat().some((extension) => extension.toLowerCase() === '.csv') && (
              <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
                <button type="button" onClick={handleSampleFile} disabled={sampleLoading} className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-100 disabled:cursor-wait disabled:opacity-60">
                  {sampleLoading ? 'Loading sample…' : 'Try with sample data'}
                </button>
                <a href="/samples/sample.csv" download="happycsv-sample.csv" onClick={() => track('sample_downloaded', { tool: tool.slug })} className="text-sm font-semibold text-slate-500 hover:text-emerald-700 hover:underline">
                  Download sample CSV
                </a>
              </div>
            )}
          </div>
        )}

        {/* STATE: CONFIGURE */}
        {status === 'CONFIGURE' && (
          <div
            key="configure"
            className="anim-fade-up p-8 md:p-12"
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
                <div className="flex gap-2 mb-4 overflow-x-auto bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setAnalysisTab('preview')}
                    className={cn(
                      "flex shrink-0 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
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
                      "flex shrink-0 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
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
                      "flex shrink-0 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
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
                      "flex shrink-0 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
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
                {analysisTab === 'preview' && <FilePreview file={files[0]} maxRows={tool.action === 'CSV_VIEW' ? 500 : 5} interactive={tool.action === 'CSV_VIEW'} />}
                {analysisTab === 'edit' && /\.csv$/i.test(files[0].name) && <EditablePreview file={files[0]} />}
                {analysisTab === 'edit' && !/\.csv$/i.test(files[0].name) && (
                  <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl">
                    Editing is only available for CSV files
                  </div>
                )}
                {analysisTab === 'summary' && <DataSummary file={files[0]} />}
                {analysisTab === 'validation' && <ValidationReport file={files[0]} />}
              </div>
            )}

            {notice && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800" role="status">
                {notice}
              </div>
            )}
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
                {error}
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
              <div className="flex items-center gap-2">
                <TemplateManager
                  toolSlug={tool.slug}
                  currentOptions={options}
                  onApplyTemplate={(opts) => setOptions(opts)}
                />
                <button
                  type="button"
                  onClick={handleCopySetupLink}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700"
                  title="Copy a link that restores these settings on any device"
                >
                  {shareState === 'copied' ? 'Link copied' : 'Copy setup link'}
                </button>
              </div>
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
                      <option value="" disabled>Select a column</option>
                      {headers.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                  </div>
                </div>
              )}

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
              {tool.action === 'JSON_TO_CSV' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Arrays inside JSON</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white appearance-none"
                    value={options.arrayHandling || 'stringify'}
                    onChange={(e) => setOptions({ ...options, arrayHandling: e.target.value })}
                  >
                    <option value="stringify">Keep as JSON text in one cell</option>
                    <option value="explode">Explode into one row per item</option>
                    <option value="first">Keep only the first item</option>
                  </select>
                  <p className="text-xs text-slate-500 mt-2">
                    Explode duplicates the parent row for each array element and adds an “_index” column.
                  </p>
                </div>
              )}

               {tool.action === 'CSV_TO_SQL' && (
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Table Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    placeholder="e.g. users"
                    defaultValue="my_table"
                    onChange={(e) => setOptions({ ...options, tableName: e.target.value })}
                  />
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">SQL dialect</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.dialect || 'ansi'} onChange={(e) => setOptions({ ...options, dialect: e.target.value })}>
                      <option value="ansi">ANSI / PostgreSQL-style</option>
                      <option value="postgres">PostgreSQL</option>
                      <option value="mysql">MySQL</option>
                      <option value="sqlite">SQLite</option>
                    </select>
                  </div>
                </div>
              )}

              {tool.action === 'JOIN' && (
                <div className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">First file column</label>
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.leftColumn || headers[0] || ''} onChange={(e) => setOptions({ ...options, leftColumn: e.target.value })}>
                        {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Second file column</label>
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.rightColumn || secondaryHeaders[0] || ''} onChange={(e) => setOptions({ ...options, rightColumn: e.target.value })}>
                        {(secondaryHeaders.length ? secondaryHeaders : headers).map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                      <p className="mt-2 text-xs text-slate-500">The second file&apos;s headers are loaded when both files are selected.</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Join type</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.joinType || 'left'} onChange={(e) => setOptions({ ...options, joinType: e.target.value })}>
                      <option value="left">Left join: keep every row from file 1</option>
                      <option value="inner">Inner join: only matching rows</option>
                      <option value="right">Right join: keep every row from file 2</option>
                      <option value="full">Full join: keep all rows</option>
                      <option value="anti">Unmatched from file 1</option>
                    </select>
                  </div>
                </div>
              )}

              {tool.action === 'CSV_TO_GEOJSON' && (
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Latitude column</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.latitudeColumn || ''} onChange={(e) => setOptions({ ...options, latitudeColumn: e.target.value })}>
                      <option value="">Auto-detect</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Longitude column</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options.longitudeColumn || ''} onChange={(e) => setOptions({ ...options, longitudeColumn: e.target.value })}>
                      <option value="">Auto-detect</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                    </select>
                  </div>
                {files[0] && <MappingPreview file={files[0]} fields={[{ label: 'Latitude', column: options.latitudeColumn || findHeaderByAliases(headers, ['lat', 'latitude', 'y']) }, { label: 'Longitude', column: options.longitudeColumn || findHeaderByAliases(headers, ['lon', 'lng', 'longitude', 'x']) }]} />}
                </div>
              )}

              {tool.action === 'CSV_TO_VCF' && (
                <div className="space-y-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">vCard version</label>
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.vcardVersion || '3.0'} onChange={(e) => setOptions({ ...options, vcardVersion: e.target.value })}>
                        <option value="3.0">vCard 3.0: widest device support</option>
                        <option value="4.0">vCard 4.0: modern standard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Phone type</label>
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.phoneType || 'CELL'} onChange={(e) => setOptions({ ...options, phoneType: e.target.value })}>
                        <option value="CELL">Mobile / cell</option>
                        <option value="WORK">Work</option>
                        <option value="HOME">Home</option>
                        <option value="VOICE">Voice / other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div><label className="block text-sm font-bold text-slate-700">Map your CSV columns</label><p className="mt-1 text-xs text-slate-500">We detected likely fields. Confirm or change them before exporting contacts.</p></div>
                      <button type="button" className="text-xs font-semibold text-indigo-700 hover:underline" onClick={() => setOptions({ ...options, contactMapping: detectContactMapping(headers) })}>Reset automatic mapping</button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {VCARD_FIELDS.map(([field, label]) => (
                        <div key={field}>
                          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</label>
                          <select className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-indigo-500" value={options.contactMapping?.[field] ?? detectContactMapping(headers)[field] ?? ''} onChange={(e) => setOptions({ ...options, contactMapping: { ...(options.contactMapping || detectContactMapping(headers)), [field]: e.target.value } })}>
                            <option value="">Not mapped</option>
                            {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  {files[0] && <ContactPreview file={files[0]} mapping={(options.contactMapping || detectContactMapping(headers)) as VCardMapping} version={options.vcardVersion || '3.0'} phoneType={options.phoneType || 'CELL'} />}
                </div>
              )}

              {tool.action === 'CSV_TO_ICS' && (
                <div className="grid gap-5 md:grid-cols-2">
                  {([
                    ['summaryColumn', 'Event title', 'summary'],
                    ['startColumn', 'Start/date column', 'start'],
                    ['endColumn', 'End column (optional)', 'end'],
                    ['descriptionColumn', 'Description (optional)', 'description'],
                    ['locationColumn', 'Location (optional)', 'location'],
                  ] as const).map(([key, label, placeholder]) => (
                    <div key={key}>
                      <label className="block text-sm font-bold text-slate-700 mb-2">{label}</label>
                      <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" value={options[key] || ''} onChange={(e) => setOptions({ ...options, [key]: e.target.value })}>
                        <option value="">Auto-detect {placeholder}</option>{headers.map((header) => <option key={header} value={header}>{header}</option>)}
                      </select>
                    </div>
                  ))}
                  {files[0] && <MappingPreview file={files[0]} fields={[{ label: 'Title', column: options.summaryColumn || findHeaderByAliases(headers, ['summary', 'subject', 'title', 'event']) || headers[0] || '' }, { label: 'Start', column: options.startColumn || findHeaderByAliases(headers, ['start', 'startdate', 'startdatetime', 'date']) || headers[0] || '' }, { label: 'End', column: options.endColumn || findHeaderByAliases(headers, ['end', 'enddate', 'enddatetime']) }, { label: 'Location', column: options.locationColumn || findHeaderByAliases(headers, ['location', 'venue', 'place']) }]} />}
                </div>
              )}

              {tool.action === 'CSV_TO_SQLITE' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">SQLite table name</label>
                  <input type="text" defaultValue="data" className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500" onChange={(e) => setOptions({ ...options, tableName: e.target.value })} />
                  <p className="mt-2 text-xs text-slate-500">The download is a safe SQLite schema and INSERT script that you can run with sqlite3 or import into a local database.</p>
                </div>
              )}

              {tool.action === 'CSV_REDELIMITER' && (
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Input delimiter</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.inputDelimiter || 'auto'} onChange={(e) => setOptions({ ...options, inputDelimiter: e.target.value })}>
                      <option value="auto">Auto-detect</option>
                      <option value=",">Comma (,)</option>
                      <option value="\t">Tab</option>
                      <option value=";">Semicolon (;)</option>
                      <option value="|">Pipe (|)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Output delimiter</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.outputDelimiter || ','} onChange={(e) => setOptions({ ...options, outputDelimiter: e.target.value })}>
                      <option value=",">Comma (,)</option>
                      <option value="\t">Tab</option>
                      <option value=";">Semicolon (;)</option>
                      <option value="|">Pipe (|)</option>
                    </select>
                  </div>
                </div>
              )}

              {tool.action === 'CSV_UNIQUE_VALUES' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Column</label>
                  <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.column || headers[0] || ''} onChange={(e) => setOptions({ ...options, column: e.target.value })}>
                    {headers.map((header) => <option key={header} value={header}>{header}</option>)}
                  </select>
                  <p className="mt-2 text-xs text-slate-500">Empty values are skipped and the remaining values are sorted for easy reuse.</p>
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
                      onChange={(e) => setOptions({ ...options, columnToSplit: e.target.value })}
                      value={options.columnToSplit || ''}
                    >
                      <option value="" disabled>Select a column</option>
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
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">SQL dialect</label>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-emerald-500" value={options.dialect || 'ansi'} onChange={(e) => setOptions({ ...options, dialect: e.target.value })}>
                      <option value="ansi">ANSI / PostgreSQL-style</option>
                      <option value="postgres">PostgreSQL</option>
                      <option value="mysql">MySQL</option>
                      <option value="sqlite">SQLite</option>
                    </select>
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
                    <p className="text-xs text-slate-500 mt-2">Use [ColumnName] to reference columns. Supports +, −, ×, ÷, and parentheses.</p>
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
                    <input type="number" step="0.0001" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" placeholder="0.85" defaultValue="0.85" onChange={(e) => setOptions({ ...options, rate: Number.isFinite(parseFloat(e.target.value)) ? parseFloat(e.target.value) : 0.85 })} />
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


            <div className="sticky bottom-3 z-10 flex gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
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
                Process privately <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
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
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]" role="status" aria-live="polite">
            <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-8"></div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Working locally…</h3>
            <p className="text-slate-500 mb-8">Your file is being processed in this browser. You can safely wait here or cancel.</p>

            <div className="w-full max-w-md bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                aria-label="File processing progress"
              ></div>
            </div>
            <p className="text-sm text-slate-500 mt-3 font-medium">{Math.round(progress)}%</p>
            <button
              type="button"
              onClick={handleCancel}
              className="mt-8 rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:border-red-400 hover:text-red-700"
            >
              Cancel processing
            </button>
          </div>
        )}

        {/* STATE: SUCCESS */}
        {status === 'SUCCESS' && result && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Sparkles className="w-12 h-12" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mb-2">All Done!</h3>
            <p className="text-slate-500 mb-8 text-lg">Your result is ready to download. Nothing was uploaded to a server.</p>
            {notice && <p className="mb-6 max-w-xl rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800">{notice}</p>}
            <ResultPreview blob={result.blob} fileName={result.fileName} />
            <div className="mb-6 grid w-full max-w-md grid-cols-2 gap-3 text-left sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Output</p><p className="mt-1 truncate text-sm font-bold text-slate-800" title={result.fileName}>{result.fileName}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">File size</p><p className="mt-1 text-sm font-bold text-slate-800">{formatBytes(result.blob.size)}</p></div>
              <div className="col-span-2 rounded-xl bg-emerald-50 p-3 sm:col-span-1"><p className="text-xs text-emerald-700">Privacy</p><p className="mt-1 text-sm font-bold text-emerald-800">Processed locally</p></div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <button
                onClick={() => {
                  track('process_another_clicked', { tool: tool.slug });
                  handleReset();
                }}
                className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Process another file
              </button>
              <a
                href={downloadUrl || undefined}
                aria-disabled={!downloadUrl}
                download={result.fileName}
                onClick={() => track('file_downloaded', { tool: tool.slug })}
                className={cn("flex-[2] py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2", !downloadUrl && "pointer-events-none opacity-60")}
              >
                <Download className="w-5 h-5" />
                Download result
              </a>
            </div>
            <button type="button" onClick={handleShareWorkflow} className="mt-4 inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700">
              {shareState === 'copied' ? 'Workflow link copied' : shareState === 'error' ? 'Copy link unavailable' : 'Share this workflow'}
            </button>

            {RELATED_TOOL_SLUGS[tool.action]?.length ? (
              <div className="mt-10 w-full max-w-2xl border-t border-slate-200 pt-8">
                <h4 className="mb-4 text-center text-sm font-bold uppercase tracking-wide text-slate-500">Continue with a related tool</h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {RELATED_TOOL_SLUGS[tool.action].map((slug) => {
                    const relatedTool = TOOLS.find((candidate) => candidate.slug === slug);
                    if (!relatedTool) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/tool/${slug}`}
                        onClick={() => track('related_tool_clicked', { from_tool: tool.slug, to_tool: slug })}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        {relatedTool.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* STATE: ERROR */}
        {status === 'ERROR' && (
          <div className="flex flex-col items-center justify-center p-12 h-full min-h-[500px]" role="alert" aria-live="assertive">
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
      </div>
    </div>
  );
}
