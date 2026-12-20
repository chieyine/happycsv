
"use client";

import dynamic from "next/dynamic";
import { MAX_BATCH_FILES, MAX_BATCH_TOTAL_SIZE, MAX_FILE_SIZE, WARN_FILE_SIZE } from "@/lib/constants";
import { detectContactMapping, findHeaderByAliases, VCARD_FIELDS, type VCardMapping } from "@/lib/contact-mapping";
import { assertActionInput, getActionMaxFileSize } from '@/lib/processing/limits';
import { createProcessingRunner, type ProcessingRunner } from '@/lib/processing/runner';
import type { ToolConfig } from "@/lib/registry";
import type { NextTool } from "@/lib/related-tools";
import { capabilities, defaultOptions, PROCESSING_LIMITS, supportsBatch } from '@/lib/tools/spec';
import type { ToolOptions } from '@/lib/tools/types';
import { consumeWorkspaceHandoff, fileMatchesToolAccepts, setWorkspaceHandoff } from "@/lib/workspace-handoff";
import { cn, formatBytes } from "@/lib/utils";
import { track } from '@vercel/analytics';
import { AlertCircle, ArrowRight, BarChart2, Check, CheckCircle2, Download, Edit3, Eye, FileText, Link2, Settings, ShieldCheck, Upload } from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import DataSummary from "./DataSummary";
import EditablePreview from "./EditablePreview";
import FilePreview from "./FilePreview";
import { saveToHistory } from "./ProcessingHistory";
import ResultPreview from "./ResultPreview";
import TemplateManager from "./TemplateManager";
import ConversionOptions from './tool/ConversionOptions';
import PrivacyOptions from './tool/PrivacyOptions';
import TableOptions from './tool/TableOptions';
import TransformOptions from './tool/TransformOptions';
import ValidationReport from "./ValidationReport";
import WorkflowStepper from "./WorkflowStepper";

// The drag-and-drop file list only appears once a file is chosen, so its
// library loads on demand (and is warmed up when the page goes idle).
const loadFileQueue = () => import("./FileQueue");
const FileQueue = dynamic(loadFileQueue, {
  loading: () => <div className="mx-3 mt-4 h-24 animate-pulse rounded-lg bg-sunk sm:mx-4" aria-hidden="true" />,
});

type ToolState = "IDLE" | "CONFIGURE" | "PROCESSING" | "SUCCESS" | "ERROR";
type AnalysisTab = 'preview' | 'edit' | 'summary' | 'validation';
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


/** Name single-file results after their source (customers.csv → customers_cleaned_data.csv) so downloads stay identifiable. */
export function deriveOutputName(inputs: File[], outputName: string): string {
  if (inputs.length !== 1 || !outputName) return outputName;
  const stem = inputs[0].name.replace(/\.[^.]+$/, '').trim();
  if (!stem || /^(pasted-data|happycsv-sample)$/i.test(stem)) return outputName;
  if (outputName.replace(/\.[^.]+$/, '').toLowerCase().includes(stem.toLowerCase())) return outputName;
  return `${stem}_${outputName}`;
}

export default function ToolShell({ tool, nextTools = [] }: { tool: ToolConfig; nextTools?: NextTool[] }) {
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
  const [analysisTab, setAnalysisTab] = useState<AnalysisTab>(tool.action === 'CSV_EDIT' ? 'edit' : 'preview');
  const [hasPendingEdits, setHasPendingEdits] = useState(false);
  const hasPendingEditsRef = useRef(false);
  useEffect(() => { hasPendingEditsRef.current = hasPendingEdits; }, [hasPendingEdits]);
  useEffect(() => {
    const warm = () => { void loadFileQueue(); };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(warm, 2000);
    return () => clearTimeout(timer);
  }, []);
  const errorRef = useRef<HTMLDivElement>(null);
  const [visitedTabs, setVisitedTabs] = useState<Set<AnalysisTab>>(() => new Set());
  // A different file invalidates cached inspection panels.
  useEffect(() => { setVisitedTabs(new Set()); }, [files]);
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
  useEffect(() => {
    if (error && status === 'CONFIGURE') errorRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [error, status]);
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
          setResult({ blob: event.blob, fileName: deriveOutputName(filesRef.current, event.fileName) });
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
              resultFileName: deriveOutputName(filesRef.current, event.fileName)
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
        if (index === 1) {
          setSecondaryHeaders(columns);
          setOptions((current: ToolOptions) => current.rightColumn && !columns.includes(current.rightColumn) ? { ...current, rightColumn: undefined } : current);
          return;
        }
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
  const effectiveMaxFiles = tool.supportsBatch && supportsBatch(tool.action) ? MAX_BATCH_FILES : tool.maxFiles;

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setError(null);
    setNotice(null);
    setResult(null);
    setHeaders([]);
    setSecondaryHeaders([]);
    if (acceptedFiles.length === 0) return;
    try { assertActionInput(tool.action, acceptedFiles); } catch (error) { setError(error instanceof Error ? error.message : 'File exceeds the processing limit.'); return; }
    const oversized = acceptedFiles.find(file => file.size > MAX_FILE_SIZE);
    if (oversized) {
      setError(`${oversized.name} is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)} MB.`);
      return;
    }
    if (acceptedFiles.some(file => file.size > WARN_FILE_SIZE)) {
      setNotice(`Large files may use significant browser memory (limit ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB).`);
    }
    // Determine max files based on batch support
    const batchSupported = Boolean(tool.supportsBatch && supportsBatch(tool.action));
    const maxAllowed = batchSupported ? MAX_BATCH_FILES : tool.maxFiles;

    if (acceptedFiles.length > maxAllowed) {
      setError(`Too many files. Choose up to ${maxAllowed}.`);
      return;
    }
    const totalSize = acceptedFiles.reduce((sum, file) => sum + file.size, 0);
    if (acceptedFiles.length > 1 && totalSize > MAX_BATCH_TOTAL_SIZE) {
      setError(`These files are too large together. Multi-file jobs are limited to ${Math.round(MAX_BATCH_TOTAL_SIZE / 1024 / 1024)} MB total.`);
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
        : firstError?.code === 'too-many-files' ? `Too many files. Choose up to ${effectiveMaxFiles}.`
        : firstError?.message || 'The selected file could not be accepted.');
    },
    accept: tool.accepts,
    multiple: tool.maxFiles > 1 || Boolean(tool.supportsBatch && supportsBatch(tool.action)),
    maxFiles: effectiveMaxFiles,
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
    } finally {
      setSampleLoading(false);
    }
  }, [onDrop, sampleLoading, tool.slug]);


  // Check if this tool needs file ordering (merge, compare)
  const showFileOrder = tool.action === 'MERGE' || tool.action === 'COMPARE' || tool.action === 'JOIN';

  // Handler for FileQueue changes
  const handleFilesChange = useCallback((newFiles: File[]) => {
    if (hasPendingEditsRef.current && !window.confirm('Changing files discards your unapplied edits. Continue?')) return;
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
      CURRENCY_CONVERT: [['rate', 'Enter the exchange rate.']],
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

  const confirmDiscardEdits = () => !hasPendingEdits || window.confirm('Discard your unapplied edits?');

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
      const target = event.target instanceof HTMLElement ? event.target : null;
      const inField = Boolean(target?.closest('input, textarea, select, [contenteditable]'));
      if (event.key === 'Enter' && status === 'CONFIGURE' && !target?.closest('[contenteditable], [data-cell-editor]')) {
        event.preventDefault();
        processShortcutRef.current?.();
      } else if (!inField && event.key.toLowerCase() === 's' && status === 'SUCCESS') {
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


  const isCsvInput = files.length === 1 && /\.csv$/i.test(files[0].name);
  const inspectionTabs = ([
    { id: 'preview', label: 'Preview', Icon: Eye },
    ...(isCsvInput ? [{ id: 'edit', label: 'Edit', Icon: Edit3 }] : []),
    { id: 'summary', label: 'Summary', Icon: BarChart2 },
    ...(isCsvInput ? [{ id: 'validation', label: 'Quality', Icon: ShieldCheck }] : []),
  ] as Array<{ id: AnalysisTab; label: string; Icon: typeof Eye }>);
  const selectAnalysisTab = (id: AnalysisTab) => {
    setVisitedTabs((current) => current.has(analysisTab) ? current : new Set(current).add(analysisTab));
    setAnalysisTab(id);
  };

  return (
    <div className="workspace-shell wrap pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <WorkflowStepper currentStep={currentStep} />
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted sm:w-auto">
          {isOffline && <span className="font-medium text-ink">Offline mode</span>}
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
            <span><span className="font-semibold text-ink">0 bytes uploaded</span><span className="hidden sm:inline">, runs in this tab</span></span>
          </span>
          <details className="open:basis-full sm:relative sm:open:basis-auto">
            <summary className="inline cursor-pointer list-none font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-signal [&::-webkit-details-marker]:hidden">Limits</summary>
            <div className="mt-2 rounded-xl sm:absolute sm:right-0 sm:z-20 sm:w-[22rem] border border-line bg-card p-4 text-sm leading-6 text-muted shadow-lg">
              {capabilities[tool.action] && <p className="mb-2 text-ink">{capabilities[tool.action]!.details}</p>}
              <p>{PROCESSING_LIMITS}</p>
              <p className="mt-2">Spreadsheet exports protect formula-like text with a leading apostrophe. Double-check exports before importing into another system.</p>
            </div>
          </details>
        </div>
      </div>

      {/* MAIN CARD */}
      <div
        ref={flowRef} tabIndex={-1} aria-label={`File workflow: ${status.toLowerCase()}`} className="workspace-card relative overflow-clip rounded-xl border border-line bg-card"
      >

        {/* STATE: IDLE (Upload or Paste) */}
        {status === 'IDLE' && (
          <div>
          {canPasteText && (
            <div className="mx-3 mt-4 flex justify-center sm:mx-4">
              <div role="tablist" aria-label="Input mode" className="inline-flex rounded-lg border border-line bg-sunk p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'upload'}
                  onClick={() => { setInputMode('upload'); setError(null); }}
                  className={cn(
                    "inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 text-sm font-semibold transition",
                    inputMode === 'upload' ? "bg-card text-ink shadow" : "text-muted hover:text-ink"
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
                    "inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 text-sm font-semibold transition",
                    inputMode === 'paste' ? "bg-card text-ink shadow" : "text-muted hover:text-ink"
                  )}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Paste text
                </button>
              </div>
            </div>
          )}

          {inputMode === 'paste' && canPasteText ? (
            <div className="p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="workspace-paste-input" className="text-sm font-semibold text-ink">
                  Paste {pasteMeta?.ext.replace('.', '').toUpperCase()} data directly
                </label>
                <span className="text-[13px] text-muted">
                  {pastedText ? `${pastedText.split(/\r?\n/).length} lines · ${pastedText.length} chars` : 'Ready for copied rows or snippets'}
                </span>
              </div>
              <textarea
                id="workspace-paste-input"
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={`Paste ${pasteMeta?.ext.replace('.', '').toUpperCase()} rows or raw content here…`}
                className="w-full rounded-lg border border-line bg-card p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-muted focus:border-ink"
              />
              {error && (
                <p className="mt-2 text-sm font-medium text-red-700 dark:text-red-400" role="alert">
                  {error}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 text-sm text-muted">
                  <span>Filename:</span>
                  <input
                    type="text"
                    value={pastedFileName}
                    onChange={(e) => setPastedFileName(e.target.value)}
                    aria-label="Filename for pasted data"
                    className="h-10 rounded-lg border border-line bg-card px-3 font-mono text-[13px] text-ink focus:border-ink"
                  />
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPastedText('')}
                    disabled={!pastedText}
                    className="btn btn-line h-11 px-4 text-sm disabled:opacity-50"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLoadPastedText()}
                    className="btn btn-ink h-11 px-4 text-sm"
                  >
                    Load pasted data
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
          <input {...getInputProps({ 'aria-label': `Choose files for ${tool.title}` })} />
          <div
            {...getRootProps({
              role: 'button',
              'aria-label': `Upload files for ${tool.title}`,
            })}
            className={cn(
              "workspace-upload m-3 sm:m-4 flex min-h-[13.5rem] sm:min-h-[19rem] flex-col items-center justify-center rounded-lg border-[1.5px] border-dashed p-5 text-center transition-colors cursor-pointer group sm:p-10",
              isDragActive && "is-dragging"
            )}
          >

            <Upload className={cn("mb-4 h-7 w-7 transition-colors sm:mb-5", isDragActive ? "text-accent" : "text-ink")} aria-hidden="true" />

            <h3 className="font-display text-3xl font-bold leading-none text-ink sm:text-[2.6rem]">
              {isDragActive ? "Let go to load it" : "Drop your file here"}
            </h3>
            <p className="mt-3 max-w-md text-[15px] leading-6 text-muted">
              or <span className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">choose one from your device</span>. It is read in this tab and never uploaded.
            </p>

            <p className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[13px] text-muted">
              <span>{Object.values(tool.accepts).flat().join(' ')}</span>
              <span aria-hidden="true">·</span>
              <span>Up to {formatBytes(maxFileSize, 0)} each</span>
              <span aria-hidden="true">·</span>
              <span>{effectiveMaxFiles === 1 ? 'One file' : `Up to ${effectiveMaxFiles} files`}</span>
            </p>
          </div>
            {error && (
              <div className="mx-3 mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 sm:mx-4" role="alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            {Object.values(tool.accepts).flat().some((extension) => extension.toLowerCase() === '.csv') && (
              <div className="mb-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
                <button type="button" onClick={handleSampleFile} disabled={sampleLoading} className="btn-line disabled:cursor-wait disabled:opacity-60">
                  {sampleLoading ? 'Loading sample…' : 'Try with sample data'}
                </button>
                <a href="/samples/sample.csv" download="happycsv-sample.csv" onClick={() => track('sample_downloaded', { tool: tool.slug })} className="px-2 text-sm font-medium text-muted underline decoration-line underline-offset-4 hover:text-ink">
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
              <p className="mb-6 border-l-2 border-ink pl-4 text-[15px] leading-6 text-muted">
                <strong className="font-semibold text-ink">Batch mode, {files.length} files.</strong> Each file is processed on its own and the results come back as one ZIP.
              </p>
            )}

            {/* Merge/Compare Order Indicator */}
            {showFileOrder && files.length > 1 && (
              <p className="mb-6 border-l-2 border-signal pl-4 text-[15px] leading-6 text-muted">
                <strong className="font-semibold text-ink">Order matters.</strong>{' '}
                {tool.action === 'MERGE'
                  ? 'Files are merged top to bottom in the order shown. Drag to reorder.'
                  : tool.action === 'JOIN'
                    ? 'The first file is the left table, the second the right. Drag to reorder.'
                    : 'The first file is the base; the second is compared against it.'}
              </p>
            )}

            {/* Analysis Tabs - Only for single file tools */}
            {files.length === 1 && /\.(csv|xlsx|xls)$/i.test(files[0].name) && (
              <div className="mb-6">
                <div
                  role="tablist"
                  aria-label="File inspection views"
                  className="mb-4 flex gap-1 overflow-x-auto border-b border-line"
                  onKeyDown={(event) => {
                    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
                    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
                    if (index < 0) return;
                    event.preventDefault();
                    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
                    tabs[next].focus();
                    tabs[next].click();
                  }}
                >
                  {inspectionTabs.map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      id={`inspect-tab-${id}`}
                      aria-controls={`inspect-panel-${id}`}
                      aria-selected={analysisTab === id}
                      tabIndex={analysisTab === id ? 0 : -1}
                      disabled={hasPendingEdits && id !== 'edit'}
                      onClick={() => selectAnalysisTab(id)}
                      className={cn(
                        "-mb-px flex min-h-[44px] shrink-0 items-center gap-2 border-b-2 px-3 text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        analysisTab === id
                          ? "border-signal text-ink"
                          : "border-transparent text-muted hover:text-ink"
                      )}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Panels stay mounted once opened so switching tabs does not re-analyze the file. */}
                {inspectionTabs.map(({ id }) => (visitedTabs.has(id) || analysisTab === id) && (
                  <div key={id} role="tabpanel" id={`inspect-panel-${id}`} aria-labelledby={`inspect-tab-${id}`} hidden={analysisTab !== id}>
                    {id === 'preview' && <FilePreview file={files[0]} maxRows={tool.action === 'CSV_VIEW' ? 500 : 5} interactive={tool.action === 'CSV_VIEW'} />}
                    {id === 'edit' && <EditablePreview file={files[0]} onDirtyChange={setHasPendingEdits} onSave={(blob) => {
                      hasPendingEditsRef.current = false;
                      handleFilesChange([new File([blob], files[0].name, { type: 'text/csv' })]);
                      setHasPendingEdits(false);
                      setNotice('Edits applied. Process this file to create your download.');
                    }} />}
                    {id === 'summary' && <DataSummary file={files[0]} />}
                    {id === 'validation' && <ValidationReport file={files[0]} />}
                  </div>
                ))}
              </div>
            )}

            {notice && (
              <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800" role="status">
                {notice}
              </div>
            )}
            {/* File Preview for multiple files */}
            {files.length > 1 && (
              <div className="mb-8">
                <FilePreview file={files[0]} />
                <p className="text-xs text-center text-slate-500 mt-2">
                  Previewing first file only. All {files.length} files will be processed.
                </p>
              </div>
            )}

            <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
              <div>
                <h3 className="font-display text-[1.9rem] font-bold leading-none text-ink">Settings</h3>
                <p className="mt-1.5 text-sm text-muted">Check these before you process the file. The defaults suit most files.</p>
              </div>
              <details className="text-sm text-muted">
                <summary className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 font-medium text-ink hover:underline"><Settings className="h-4 w-4" aria-hidden="true" /> Saved settings</summary>
                <TemplateManager toolSlug={tool.slug} currentOptions={options} onApplyTemplate={(opts) => setOptions((current: ToolOptions) => ({ ...current, ...opts }))} className="mt-3" />
              </details>
            </div>

            <div className="space-y-8 mb-12">
              <ConversionOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <TableOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <PrivacyOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
              <TransformOptions tool={tool} options={options} setOptions={setOptions} headers={headers} secondaryHeaders={secondaryHeaders} files={files} batchMode={batchMode} setError={setError} />
            </div>


            {error && (
              <div ref={errorRef} className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            {hasPendingEdits && <p role="status" className="mb-3 text-sm text-amber-800">Apply or undo your edits before processing.</p>}
            <div className="sticky bottom-3 z-10 flex gap-3 rounded-xl border border-line bg-card/95 p-2 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              <button
                type="button"
                onClick={() => { if (confirmDiscardEdits()) handleReset(); }}
                className="btn-line min-h-[52px] flex-1"
              >
                Start over
              </button>
              <button
                type="button"
                onClick={handleProcess}
                disabled={
                  hasPendingEdits || ((tool.action === 'ANONYMIZE' || tool.action === 'HASH_DATA') &&
                  (!options.columns || options.columns.length === 0))
                }
                className="btn-ink min-h-[52px] flex-[2] text-base disabled:cursor-not-allowed disabled:opacity-40"
              >
                Process privately <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STATE: PROCESSING */}
        {status === 'PROCESSING' && (
          <div className="flex min-h-[400px] flex-col justify-center p-6 sm:p-12">
            <p className="sr-only" role="status">Processing locally. This may take a moment.</p>
            <p className="text-sm font-medium text-muted">Working in this tab</p>
            <div className="mt-2 flex items-end justify-between gap-6">
              <h3 className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none text-ink">{tool.title}…</h3>
              <span className="tabular font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none text-ink" aria-hidden="true">{Math.round(progress)}%</span>
            </div>
            <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-sunk">
              <div
                className="h-full rounded-full bg-signal transition-[width] duration-300"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                aria-label="File processing progress"
              />
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[15px] text-muted">Nothing is being sent anywhere. Large files can take a little while.</p>
              <button type="button" onClick={handleCancel} className="btn-line">Cancel</button>
            </div>
          </div>
        )}

        {/* STATE: SUCCESS */}
        {status === 'SUCCESS' && result && (
          <div className="p-5 sm:p-10">
            <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-ok" role="status"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Done. Your file is ready.</p>
                <h3 className="mt-3 break-all font-display text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-none text-ink">{result.fileName}</h3>
                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-muted">
                  <div className="flex gap-1.5"><dt>Size</dt><dd className="font-semibold text-ink">{formatBytes(result.blob.size)}</dd></div>
                  <div className="flex gap-1.5"><dt>Uploaded</dt><dd className="font-semibold text-ink">0 bytes</dd></div>
                </dl>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    track('process_another_clicked', { tool: tool.slug });
                    handleReset();
                  }}
                  className="btn-line min-h-[52px]"
                >
                  Process another file
                </button>
                <a
                  href={downloadUrl || undefined}
                  aria-disabled={!downloadUrl}
                  download={result.fileName}
                  onClick={() => track('file_downloaded', { tool: tool.slug })}
                  className={cn("btn-signal min-h-[52px] px-7 text-base", !downloadUrl && "pointer-events-none opacity-60")}
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>

            {notice && <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{notice}</p>}
            <div className="mt-6"><ResultPreview blob={result.blob} fileName={result.fileName} /></div>

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={handleShareWorkflow} className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-signal">
                <Link2 className="h-4 w-4" aria-hidden="true" />
                {shareState === 'copied' ? 'Link copied' : shareState === 'error' ? 'Copy link unavailable' : 'Copy a link to these settings'}
              </button>
            </div>

            {nextTools.length ? (
              <div className="mt-10 border-t border-line pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-semibold text-ink">Next step: keep going with this file</h4>
                  <p className="text-xs text-muted">1-click handoff in your browser, no re-upload needed</p>
                </div>
                <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-3">
                  {nextTools.map((relatedTool) => {
                    const slug = relatedTool.slug;
                    const canChain = fileMatchesToolAccepts(result.fileName, relatedTool.accepts);
                    return (
                      <li key={slug} className="border-b border-line">
                        <Link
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
                          className="group flex min-h-[56px] items-center justify-between gap-3 py-2"
                        >
                          <span>
                            <span className="block font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{relatedTool.title}</span>
                            <span className="block text-[13px] text-muted">{canChain ? 'Opens with this result loaded' : 'Open tool'}</span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        )}

        {/* STATE: ERROR */}
        {status === 'ERROR' && (
          <div className="flex min-h-[400px] flex-col justify-center p-6 sm:p-12" role="alert" aria-live="assertive">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"><AlertCircle className="h-4 w-4" aria-hidden="true" /> That didn’t work</p>
            <h3 className="mt-3 max-w-[24ch] font-display text-[clamp(2rem,4.5vw,3rem)] font-bold leading-none text-ink">The file couldn’t be processed.</h3>
            <p className="mt-5 max-w-2xl border-l-2 border-red-700 pl-4 text-[15px] leading-7 text-ink">
              {error || "An unknown error occurred."}
            </p>
            <div className="mt-8"><button type="button" onClick={handleReset} className="btn-ink">Try again</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
