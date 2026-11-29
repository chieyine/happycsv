
"use client";

import { MAX_BATCH_FILES, MAX_BATCH_TOTAL_SIZE, MAX_FILE_SIZE, WARN_FILE_SIZE } from "@/lib/constants";
import { detectContactMapping, findHeaderByAliases, VCARD_FIELDS, type VCardMapping } from "@/lib/contact-mapping";
import { assertActionInput, getActionMaxFileSize } from '@/lib/processing/limits';
import { createProcessingRunner, type ProcessingRunner } from '@/lib/processing/runner';
import { ToolConfig, TOOLS } from "@/lib/registry";
import { getToolSEO } from "@/lib/seo-content";
import { capabilities, defaultOptions, PROCESSING_LIMITS, supportsBatch } from '@/lib/tools/spec';
import type { ToolOptions } from '@/lib/tools/types';
import { consumeWorkspaceHandoff, fileMatchesToolAccepts, setWorkspaceHandoff } from "@/lib/workspace-handoff";
import { cn, formatBytes } from "@/lib/utils";
import { track } from '@vercel/analytics';
import { AlertCircle, ArrowRight, BarChart2, Check, Download, Edit3, Eye, FileText, Settings, ShieldCheck, Sparkles, Upload } from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import DataSummary from "./DataSummary";
import EditablePreview from "./EditablePreview";
import FilePreview from "./FilePreview";
import FileQueue from "./FileQueue";
import { saveToHistory } from "./ProcessingHistory";
import ResultPreview from "./ResultPreview";
import TemplateManager from "./TemplateManager";
import ConversionOptions from './tool/ConversionOptions';
import PrivacyOptions from './tool/PrivacyOptions';
import TableOptions from './tool/TableOptions';
import TransformOptions from './tool/TransformOptions';
import ValidationReport from "./ValidationReport";
import WorkflowStepper from "./WorkflowStepper";

type ToolState = "IDLE" | "CONFIGURE" | "PROCESSING" | "SUCCESS" | "ERROR";
type ToolResult = { blob: Blob; fileName: string } | null;

const PASTEABLE_EXTENSIONS = new Set([
  '.csv', '.tsv', '.txt', '.json', '.ndjson', '.jsonl', '.xml',
  '.yaml', '.yml', '.sql', '.md', '.html', '.htm', '.vcf', '.ics', '.geojson',
]);

function getPasteTargetMeta(accepts: Record<string, string[]>) {
  for (const [mime, exts] of Object.entries(accepts)) {
    const match = exts.find((ext) => PASTEABLE_EXTENSIONS.has(ext.toLowerCase()));
    if (match) return { ext: match.toLowerCase(), mime: mime || 'text/plain' };
  }
  return null;
}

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

export default function ToolShell({ tool }: { tool: ToolConfig }) {
  const [status, setStatus] = useState<ToolState>(() => tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
  const [files, setFiles] = useState<File[]>([]);
  const [batchMode, setBatchMode] = useState<boolean>(false); // NEW: Track if in batch mode
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult>(null);
  const [options, setOptions] = useState<ToolOptions>(() => defaultOptions(tool.action));
  const [headers, setHeaders] = useState<string[]>([]);
  const [secondaryHeaders, setSecondaryHeaders] = useState<string[]>([]);
  const [analysisTab, setAnalysisTab] = useState<'preview' | 'edit' | 'summary' | 'validation'>(tool.action === 'CSV_EDIT' ? 'edit' : 'preview');
  const [hasPendingEdits, setHasPendingEdits] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle');
  const pasteMeta = getPasteTargetMeta(tool.accepts);
  const canPasteText = pasteMeta !== null && tool.maxFiles !== 0;
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [pastedText, setPastedText] = useState('');
  const [pastedFileName, setPastedFileName] = useState(() => `pasted-data${pasteMeta?.ext || '.csv'}`);
  const [isOffline, setIsOffline] = useState(false);
  const workerRef = useRef<ProcessingRunner | null>(null);
  const workerFactoryRef = useRef<(() => ProcessingRunner) | null>(null);
  const filesRef = useRef<File[]>([]);
  const onDropRef = useRef<((files: File[]) => Promise<void>) | null>(null);
  const processingStartedAtRef = useRef<number | null>(null);
  const resultViewedRef = useRef(false);
  const processShortcutRef = useRef<(() => void) | null>(null);
  const downloadShortcutRef = useRef<(() => void) | null>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const previousStatus = useRef(status);
  useEffect(() => { if (previousStatus.current !== status) { flowRef.current?.focus({ preventScroll: true }); previousStatus.current = status; } }, [status]);
  const currentStep = (status === 'SUCCESS' ? 3 : status === 'PROCESSING' ? 3 : status === 'CONFIGURE' ? 2 : 1) as 1 | 2 | 3;

  useEffect(() => {
    track('tool_viewed', { tool: tool.slug, category: tool.category });
  }, [tool.category, tool.slug]);

  // Retired setup links may contain sensitive values. Remove them from the URL.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('options')) {
      url.searchParams.delete('options');
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
    // Older versions automatically cached files and passwords. Retire that cache.
    try { indexedDB.deleteDatabase('happycsv-workspace'); } catch { /* Storage may be unavailable. */ }
  }, []);

  useEffect(() => {
    const syncNetworkStatus = () => setIsOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    syncNetworkStatus();
    window.addEventListener('online', syncNetworkStatus);
    window.addEventListener('offline', syncNetworkStatus);
    return () => {
      window.removeEventListener('online', syncNetworkStatus);
      window.removeEventListener('offline', syncNetworkStatus);
    };
  }, []);

  useEffect(() => {
    if (tool.action !== 'CSV_TO_VCF' || headers.length === 0) return;
    const detected = detectContactMapping(headers);
    setOptions((current: ToolOptions) => {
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


  useEffect(() => {
    const createWorker = () => {
      const worker = createProcessingRunner();
      worker.onmessage = (e) => {
        const event = e.data;

        if (event.status === 'PROGRESS') {
          setProgress(Number.isFinite(event.progress) ? Math.max(0, Math.min(100, event.progress)) : 0);
        } else if (event.status === 'DONE') {
          setResult({ blob: event.blob, fileName: event.fileName });
          setNotice(event.message || null);
          setStatus("SUCCESS");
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
              resultFileName: event.fileName
            });
          }
        } else if (event.status === 'ERROR') {
          setError(event.message);
          setStatus(filesRef.current.length || tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'ERROR');
          const durationMs = processingStartedAtRef.current ? Date.now() - processingStartedAtRef.current : 0;
          processingStartedAtRef.current = null;
          track('tool_error', { tool: tool.slug, duration_ms: durationMs, error_type: 'worker' });
        }
      };
      worker.onerror = () => {
        setError('The processing engine stopped unexpectedly. Please try again with a smaller or valid file.');
        setStatus(filesRef.current.length || tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'ERROR');
        processingStartedAtRef.current = null;
        worker.terminate();
        if (workerRef.current === worker) workerRef.current = null;
      };
      return worker;
    };

    workerFactoryRef.current = createWorker;
    try { workerRef.current = createWorker(); } catch {
      setError('The processing engine could not start. Reload this page to try again.');
      setStatus('ERROR');
    }
    return () => {
      workerFactoryRef.current = null;
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [tool.slug, tool.title, tool.action]);

  useEffect(() => {
    let cancelled = false;
    const inspectors: ProcessingRunner[] = [];
    setHeaders([]);
    setSecondaryHeaders([]);
    files.slice(0, 2).forEach((file, index) => {
      const acceptHeaders = (columns: string[]) => {
        if (cancelled) return;
        if (index === 1) { setSecondaryHeaders(columns); return; }
        setHeaders(columns);
        setOptions((current: ToolOptions) => {
          const next = { ...current };
          for (const key of ['column', 'columnToSplit', 'leftColumn', 'rowField', 'columnField', 'valueField', 'keyColumn'] as const) {
            if (next[key] && !columns.includes(next[key])) delete next[key];
          }
          if (tool.action === 'COLUMN_MANAGER') {
            const order = (current.newColumnOrder || []) as string[];
            next.newColumnOrder = [...order.filter((name) => columns.includes(name)), ...columns.filter((name) => !order.includes(name))];
            if (Array.isArray(current.columnsToKeep)) next.columnsToKeep = current.columnsToKeep.filter((name: string) => columns.includes(name));
          }
          return next;
        });
      };
      if (/\.(csv|tsv)$/i.test(file.name)) {
        Papa.parse(file, { worker: true, header: true, preview: 1, skipEmptyLines: true,
          complete: (result) => acceptHeaders(result.meta.fields || []),
          error: () => { if (!cancelled) setError('Could not read the file headers. Choose the file again.'); },
        });
      } else if (/\.(xlsx|xls)$/i.test(file.name) && index === 0) {
        try {
          const inspector = createProcessingRunner();
          inspectors.push(inspector);
          inspector.onmessage = ({ data }) => {
            if (cancelled) return;
            if (data.status === 'INSPECTED') {
              acceptHeaders(data.headers || []);
              setOptions((current: ToolOptions) => ({ ...current, sheetNames: data.sheetNames, selectedSheet: (data.sheetNames || []).includes(current.selectedSheet || '') ? current.selectedSheet : '', mode: current.mode || 'single' }));
            } else if (data.status === 'ERROR') setError(data.message);
            inspector.terminate();
          };
          inspector.onerror = () => { if (!cancelled) setError('Could not inspect this workbook.'); inspector.terminate(); };
          inspector.postMessage({ action: 'INSPECT_FILE', files: [file] });
        } catch { setError('Could not inspect this workbook. Reload the page and try again.'); }
      }
    });
    return () => { cancelled = true; inspectors.forEach((worker) => worker.terminate()); };
  }, [files, tool.action]);

  const maxFileSize = getActionMaxFileSize(tool.action);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setError(null);
    setNotice(null);
    setResult(null);
    setHeaders([]);
    setSecondaryHeaders([]);
    if (acceptedFiles.length === 0) return;
    try { assertActionInput(tool.action, acceptedFiles); } catch (error) { setError(error instanceof Error ? error.message : 'File exceeds the processing limit.'); setStatus('ERROR'); return; }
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
    const batchSupported = Boolean(tool.supportsBatch && supportsBatch(tool.action));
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

    setHasPendingEdits(false);
    setFiles(acceptedFiles);
    filesRef.current = acceptedFiles;
    setBatchMode(batchSupported && acceptedFiles.length > 1);
    track('file_upload_started', {
      tool: tool.slug,
      file_count: acceptedFiles.length,
    });

    // Reset options with the same defaults used by the worker.
    setOptions(defaultOptions(tool.action));

    setAnalysisTab(tool.action === 'CSV_EDIT' ? 'edit' : 'preview');
    setStatus("CONFIGURE");
  }, [tool.action, tool.maxFiles, tool.supportsBatch, tool.slug]);

  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  useEffect(() => {
    const handoff = consumeWorkspaceHandoff(tool.slug);
    if (!handoff || !onDropRef.current) return;
    void onDropRef.current([handoff.file]).then(() => {
      setNotice(`Brought in ${handoff.file.name} from ${handoff.fromToolTitle}. Check your settings below and run when ready.`);
    });
  }, [tool.slug]);

  const handleLoadPastedText = async () => {
    if (!pasteMeta) return;
    const trimmed = pastedText.trim();
    if (!trimmed) {
      setError('Paste your CSV or text lines first before loading.');
      return;
    }
    const rawName = (pastedFileName || '').trim() || `pasted-data${pasteMeta.ext}`;
    const resolvedName = rawName.toLowerCase().endsWith(pasteMeta.ext) ? rawName : `${rawName}${pasteMeta.ext}`;
    const byteLength = new Blob([trimmed]).size;
    if (byteLength > maxFileSize) {
      setError(`Pasted data exceeds the ${formatBytes(maxFileSize, 0)} browser limit.`);
      setStatus('ERROR');
      return;
    }
    const file = new File([pastedText], resolvedName, { type: pasteMeta.mime });
    track('paste_loaded', { tool: tool.slug, bytes: file.size });
    setPastedText('');
    setInputMode('upload');
    await onDrop([file]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted, rejected) => { if (!rejected.length) void onDrop(accepted); },
    onDropRejected: (rejections) => {
      const firstError = rejections[0]?.errors[0];
      track('file_upload_rejected', { tool: tool.slug, reason: firstError?.code || 'unknown' });
      setError(firstError?.code === 'file-invalid-type'
        ? 'That file type is not supported by this tool.'
        : firstError?.code === 'file-too-large' ? `Files must be ${formatBytes(maxFileSize, 0)} or smaller.`
        : firstError?.message || 'The selected file could not be accepted.');
      setStatus('ERROR');
    },
    accept: tool.accepts,
    multiple: tool.maxFiles > 1 || Boolean(tool.supportsBatch && supportsBatch(tool.action)),
    maxFiles: tool.supportsBatch && supportsBatch(tool.action) ? MAX_BATCH_FILES : tool.maxFiles,
    maxSize: maxFileSize,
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
  const effectiveMaxFiles = tool.supportsBatch && supportsBatch(tool.action) ? MAX_BATCH_FILES : tool.maxFiles;

  // Check if this tool needs file ordering (merge, compare)
  const showFileOrder = tool.action === 'MERGE' || tool.action === 'COMPARE' || tool.action === 'JOIN';

  // Handler for FileQueue changes
  const handleFilesChange = useCallback((newFiles: File[]) => {
    setError(null);
    setNotice(null);
    try {
      assertActionInput(tool.action, newFiles);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'File exceeds the processing limit.');
      return;
    }
    if (newFiles.some(file => file.size > MAX_FILE_SIZE)) {
      setError(`File is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB.`);
      return;
    }
    const totalSize = newFiles.reduce((sum, file) => sum + file.size, 0);
    if (newFiles.length > 1 && totalSize > MAX_BATCH_TOTAL_SIZE) {
      setError(`These files are too large together. Multi-file jobs are limited to ${Math.round(MAX_BATCH_TOTAL_SIZE / 1024 / 1024)}MB total.`);
      return;
    }
    setHasPendingEdits(false);
    setFiles(newFiles);
    filesRef.current = newFiles;
    setBatchMode(Boolean(tool.supportsBatch && supportsBatch(tool.action) && newFiles.length > 1));
    if (newFiles.length === 0) {
      setHeaders([]);
      setSecondaryHeaders([]);
      setStatus(tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
      return;
    }
    setSecondaryHeaders([]);

  }, [tool.action, tool.supportsBatch]);

  const handleProcess = async () => {
    if (processingStartedAtRef.current !== null || hasPendingEdits) return;
    if (files.length === 0 && tool.action !== 'MOCK_DATA') return;
    if ((tool.action === 'JOIN' || tool.action === 'COMPARE') && files.length !== 2) {
      setError('Add exactly two files to continue.');
      return;
    }
    if (tool.action === 'EXCEL_TO_CSV' && batchMode && (options.mode || 'single') !== 'single') {
      setError('For multiple workbooks, choose Selected Sheet Only, or process one workbook at a time.');
      return;
    }
    const processingOptions = tool.action === 'FILTER'
      ? { ...options, column: options.column || headers[0], operator: options.operator || 'contains' }
      : tool.action === 'CSV_UNIQUE_VALUES'
        ? { ...options, column: options.column || headers[0] }
        : tool.action === 'JOIN'
          ? { ...options, leftColumn: options.leftColumn || headers[0], rightColumn: options.rightColumn || secondaryHeaders[0] }
        : tool.action === 'CSV_TO_ICS'
          ? { ...options, startColumn: options.startColumn || findHeaderByAliases(headers, ['start', 'startdate', 'startdatetime', 'date']) }
          : options;
    const requiredOptions: Partial<Record<typeof tool.action, Array<[keyof ToolOptions, string]>>> = {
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
    track('tool_configured', { tool: tool.slug, file_count: files.length, batch_mode: batchMode });
    track('tool_started', { tool: tool.slug, file_count: files.length });
    try {
      if (!workerRef.current) workerRef.current = workerFactoryRef.current?.() || null;
      if (!workerRef.current) throw new Error('The processing engine is unavailable. Reload the page and try again.');
      workerRef.current.postMessage({ action: tool.action, files, options: processingOptions, batchMode });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start processing. Try again.');
      setStatus('CONFIGURE');
      processingStartedAtRef.current = null;
    }
  };

  const handleReset = () => {
    setStatus(tool.action === 'MOCK_DATA' ? 'CONFIGURE' : 'IDLE');
    setFiles([]);
    filesRef.current = [];
    setResult(null);
    setError(null);
    setNotice(null);
    setOptions(defaultOptions(tool.action));
    setHeaders([]);
    setSecondaryHeaders([]);
    setProgress(0);
    setAnalysisTab(tool.action === 'CSV_EDIT' ? 'edit' : 'preview');
    setHasPendingEdits(false);
    resultViewedRef.current = false;
    processingStartedAtRef.current = null;
  };

  const handleCancel = () => {
    workerRef.current?.terminate();
    workerRef.current = null;
    const durationMs = processingStartedAtRef.current ? Date.now() - processingStartedAtRef.current : 0;
    processingStartedAtRef.current = null;
    track('tool_cancelled', { tool: tool.slug, duration_ms: durationMs });
    setStatus('CONFIGURE');
    setProgress(0);
    setNotice('Processing cancelled. Your files and settings are ready to adjust.');
  };

  const handleShareWorkflow = async () => {
    const shareData = { title: `${tool.title} · HappyCSV`, text: `Try ${tool.title} privately in your browser.`, url: `${window.location.origin}${window.location.pathname}` };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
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

  // Keyboard shortcuts: ⌘/Ctrl+Enter to process, ⌘/Ctrl+S to download.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      if (event.key === 'Enter' && status === 'CONFIGURE') {
        event.preventDefault();
        processShortcutRef.current?.();
      } else if (event.key.toLowerCase() === 's' && status === 'SUCCESS') {
        event.preventDefault();
        downloadShortcutRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status]);

  // Keep shortcut targets fresh without re-binding the window listener.
  useEffect(() => {
    processShortcutRef.current = () => {
      if (status === 'CONFIGURE') handleProcess();
    };
    downloadShortcutRef.current = () => {
      if (status === 'SUCCESS' && result) {
        const url = downloadUrl || URL.createObjectURL(result.blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = result.fileName;
        anchor.click();
        if (!downloadUrl) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    };
  });

  const nextToolSlugs = (
    RELATED_TOOL_SLUGS[tool.action]?.length
      ? RELATED_TOOL_SLUGS[tool.action]
      : getToolSEO(tool.slug)?.relatedTools || []
  ).slice(0, 3);

  return (
    <div className="workspace-shell mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
      <WorkflowStepper currentStep={currentStep} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>0 bytes uploaded · Runs right inside your browser</span>
        </div>
        {isOffline && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
            <span>Offline mode active</span>
          </div>
        )}
      </div>
      <div className="mb-5 text-sm text-slate-600">
        {capabilities[tool.action] && <p className="mb-2">{capabilities[tool.action]!.details}</p>}
        <details><summary className="cursor-pointer">File limits and supported output</summary><p className="mt-2">{PROCESSING_LIMITS}</p><p className="mt-2">Spreadsheet exports protect formula-like text with a leading apostrophe. Double-check exports before importing into another system.</p></details>
      </div>

      {/* MAIN CARD */}
      <div
        ref={flowRef} tabIndex={-1} aria-label={`File workflow: ${status.toLowerCase()}`} className="workspace-card relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-[0_20px_70px_-30px_rgba(15,23,42,0.28)]"
      >
        {/* Background Gradients */}
        <div className="absolute left-0 right-0 top-0 h-1 bg-emerald-500"></div>

        {/* STATE: IDLE (Upload or Paste) */}
        {status === 'IDLE' && (
          <div>
          {canPasteText && (
            <div className="mx-3 mt-4 flex justify-center sm:mx-4">
              <div role="tablist" aria-label="Input mode" className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'upload'}
                  onClick={() => { setInputMode('upload'); setError(null); }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                    inputMode === 'upload' ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload file
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'paste'}
                  onClick={() => { setInputMode('paste'); setError(null); }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                    inputMode === 'paste' ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Paste text
                </button>
              </div>
            </div>
          )}

          {inputMode === 'paste' && canPasteText ? (
            <div className="m-3 rounded-[1.35rem] border border-slate-200 bg-paper p-4 sm:m-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="workspace-paste-input" className="text-sm font-semibold text-ink">
                  Paste {pasteMeta?.ext.replace('.', '').toUpperCase()} data directly
                </label>
                <span className="text-xs text-slate-500">
                  {pastedText ? `${pastedText.split(/\r?\n/).length} lines · ${pastedText.length} chars` : 'Ready for copied rows or snippets'}
                </span>
              </div>
              <textarea
                id="workspace-paste-input"
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={`Paste ${pasteMeta?.ext.replace('.', '').toUpperCase()} rows or raw content here…`}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 focus:border-emerald-500 focus:outline-none"
              />
              {error && (
                <p className="mt-2 text-xs font-medium text-red-600" role="alert">
                  {error}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <span>Filename:</span>
                  <input
                    type="text"
                    value={pastedFileName}
                    onChange={(e) => setPastedFileName(e.target.value)}
                    aria-label="Filename for pasted data"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPastedText('')}
                    disabled={!pastedText}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLoadPastedText()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    Load pasted data
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
          <div
            {...getRootProps({
              role: 'button',
              'aria-label': `Upload files for ${tool.title}`,
            })}
            className={cn(
              "workspace-upload m-3 sm:m-4 flex min-h-[13.5rem] sm:min-h-[18rem] flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed p-5 text-center transition-all duration-300 cursor-pointer group sm:p-10",
              isDragActive ? "is-dragging" : "hover:border-[#7fbd8d] hover:bg-paper"
            )}
          >
            <input {...getInputProps()} />

            <div className={cn(
              "flex h-12 w-12 sm:h-16 sm:w-16 rounded-2xl items-center justify-center mb-4 sm:mb-6 transition-all duration-300",
              isDragActive ? "bg-[#10211f] scale-105" : "bg-soft group-hover:scale-105 group-hover:bg-soft"
            )}>
              <Upload className={cn(
                "h-6 w-6 sm:h-8 sm:w-8 transition-colors",
                isDragActive ? "text-[#b6ed76]" : "text-accent"
              )} />
            </div>

            <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.045em] text-ink mb-2 sm:mb-3">
              {isDragActive ? "Drop files now!" : "Upload your files"}
            </h3>
            <p className="max-w-md text-sm sm:text-base leading-6 sm:leading-7 text-slate-500 mb-4 sm:mb-6">
              Drag and drop here, or choose a file from your device. Nothing leaves your browser.
            </p>

            <p className="mb-4 text-xs sm:text-sm text-slate-500">Up to {formatBytes(maxFileSize, 0)} per file · No sign-up needed</p>

            <div className="flex gap-4 text-sm text-slate-400 bg-white/50 px-4 py-2 rounded-full border border-slate-100">
              <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Max {effectiveMaxFiles} file(s)</span>
              <span className="w-px h-4 bg-slate-200"></span>
              <span>{Object.values(tool.accepts).flat().join(', ')}</span>
            </div>
          </div>
            {Object.values(tool.accepts).flat().some((extension) => extension.toLowerCase() === '.csv') && (
              <div className="mb-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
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
          </div>
        )}

        {/* STATE: CONFIGURE */}
        {status === 'CONFIGURE' && (
          <div
            key="configure"
            className="anim-fade-up p-4 sm:p-8 md:p-10"
          >
            {/* File Queue - Drag & Drop Reordering */}
            <FileQueue
              files={files}
              onFilesChange={handleFilesChange}
              accepts={tool.accepts}
              maxFiles={effectiveMaxFiles}
              maxFileSize={maxFileSize}
              onError={setError}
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
                    : tool.action === 'JOIN'
                      ? 'First file is the left table, second file is the right table. Drag to reorder.'
                      : 'First file is the base, second file is compared against it.'}
                </p>
              </div>
            )}

            {/* Analysis Tabs - Only for single file tools */}
            {files.length === 1 && /\.(csv|xlsx|xls)$/i.test(files[0].name) && (
              <div className="mb-6">
                <div role="tablist" aria-label="File inspection views" className="flex gap-2 mb-4 overflow-x-auto bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={analysisTab === 'preview'}
                    disabled={hasPendingEdits} onClick={() => setAnalysisTab('preview')}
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
                  {/\.csv$/i.test(files[0].name) && <button
                    type="button"
                    role="tab"
                    aria-selected={analysisTab === 'edit'}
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
                  </button>}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={analysisTab === 'summary'}
                    disabled={hasPendingEdits} onClick={() => setAnalysisTab('summary')}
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
                  {/\.csv$/i.test(files[0].name) && <button
                    type="button"
                    role="tab"
                    aria-selected={analysisTab === 'validation'}
                    disabled={hasPendingEdits} onClick={() => setAnalysisTab('validation')}
                    className={cn(
                      "flex shrink-0 items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      analysisTab === 'validation'
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Quality
                  </button>}
                </div>

                {/* Tab Content */}
                <div role="tabpanel">
                {analysisTab === 'preview' && <FilePreview file={files[0]} maxRows={tool.action === 'CSV_VIEW' ? 500 : 5} interactive={tool.action === 'CSV_VIEW'} />}
                {analysisTab === 'edit' && /\.csv$/i.test(files[0].name) && <EditablePreview file={files[0]} onDirtyChange={setHasPendingEdits} onSave={(blob) => {
                  handleFilesChange([new File([blob], files[0].name, { type: 'text/csv' })]);
                  setHasPendingEdits(false);
                  setNotice('Edits applied. Process this file to create your download.');
                }} />}
                {analysisTab === 'edit' && !/\.csv$/i.test(files[0].name) && (
                  <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl">
                    Editing is only available for CSV files
                  </div>
                )}
                {analysisTab === 'summary' && <DataSummary file={files[0]} />}
                {analysisTab === 'validation' && <ValidationReport file={files[0]} />}
                </div>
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

            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Configuration</h3>
                  <p className="text-slate-500 text-sm">Customize how your files are processed</p>
                </div>
              </div>
              <details className="text-sm text-slate-500">
                <summary className="cursor-pointer">Saved settings</summary>
                <TemplateManager toolSlug={tool.slug} currentOptions={options} onApplyTemplate={(opts) => setOptions((current: ToolOptions) => ({ ...current, ...opts }))} className="mt-3" />
              </details>
            </div>

            <div className="space-y-8 mb-12">
              <ConversionOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <TableOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <PrivacyOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <TransformOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
            </div>


            {hasPendingEdits && <p role="status" className="mb-3 text-sm text-amber-800">Apply or undo your edits before processing.</p>}
            <div className="sticky bottom-3 z-10 flex gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProcess}
                disabled={
                  hasPendingEdits || ((tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') &&
                  (!options.columns || options.columns.length === 0))
                }
                className="flex-[2] py-4 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Process privately <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STATE: PROCESSING */}
        {status === 'PROCESSING' && (
          <div className="flex flex-col items-center justify-center p-5 sm:p-10 h-full min-h-[400px]" role="status" aria-live="polite">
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
          <div className="flex flex-col items-center justify-center p-5 sm:p-10 h-full min-h-[400px]">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Sparkles className="w-12 h-12" />
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mb-2">All Done!</h3>
            <p className="text-slate-500 mb-8 text-lg">Your result is ready. Save it below—nothing left your browser.</p>
            {notice && <p className="mb-6 max-w-xl rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800">{notice}</p>}
            <ResultPreview blob={result.blob} fileName={result.fileName} />
            <div className="mb-6 grid w-full max-w-md grid-cols-2 gap-3 text-left sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Output</p><p className="mt-1 truncate text-sm font-bold text-slate-800" title={result.fileName}>{result.fileName}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">File size</p><p className="mt-1 text-sm font-bold text-slate-800">{formatBytes(result.blob.size)}</p></div>
              <div className="col-span-2 rounded-xl bg-emerald-50 p-3 sm:col-span-1"><p className="text-xs text-emerald-700">Privacy</p><p className="mt-1 text-sm font-bold text-emerald-800">Processed locally</p></div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <button
                type="button"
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

            {nextToolSlugs.length ? (
              <div className="mt-10 w-full max-w-2xl border-t border-slate-200 pt-8">
                <h4 className="mb-4 text-center text-sm font-bold uppercase tracking-wide text-slate-500">Continue with a related tool</h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {nextToolSlugs.map((slug) => {
                    const relatedTool = TOOLS.find((candidate) => candidate.slug === slug);
                    if (!relatedTool) return null;
                    const canChain = fileMatchesToolAccepts(result.fileName, relatedTool.accepts);
                    return (
                      <Link
                        key={slug}
                        href={`/tool/${slug}`}
                        onClick={() => {
                          if (canChain) {
                            setWorkspaceHandoff({
                              file: new File([result.blob], result.fileName, { type: result.blob.type }),
                              fromToolSlug: tool.slug,
                              fromToolTitle: tool.title,
                              targetSlug: slug,
                            });
                          }
                          track('related_tool_clicked', { from_tool: tool.slug, to_tool: slug, chained: canChain });
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-center transition hover:border-emerald-400 hover:bg-emerald-50"
                      >
                        <span className="block text-sm font-semibold text-slate-700">{relatedTool.title}</span>
                        <span className="mt-1 block text-[11px] font-medium text-emerald-700">
                          {canChain ? 'Continue with this file →' : 'Open tool →'}
                        </span>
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
          <div className="flex flex-col items-center justify-center p-5 sm:p-10 h-full min-h-[400px]" role="alert" aria-live="assertive">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h3>
            <p className="text-red-500 mb-10 max-w-md text-center bg-red-50 p-6 rounded-xl border border-red-100">
              {error || "An unknown error occurred."}
            </p>

            <button
              type="button"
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
