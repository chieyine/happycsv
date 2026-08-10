"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  History, 
  Clock, 
  FileText, 
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

interface HistoryEntry {
  id: string;
  timestamp: number;
  toolSlug: string;
  toolTitle: string;
  fileName: string;
  fileSize: number;
  resultFileName?: string;
}

interface ProcessingHistoryProps {
  className?: string;
  maxItems?: number;
}

const STORAGE_KEY = 'happycsv_history';
const HISTORY_UPDATED_EVENT = 'happycsv:history-updated';

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<HistoryEntry>;
  return typeof entry.id === 'string' &&
    Number.isFinite(entry.timestamp) &&
    typeof entry.toolSlug === 'string' &&
    typeof entry.toolTitle === 'string' &&
    typeof entry.fileName === 'string' &&
    Number.isFinite(entry.fileSize) &&
    entry.fileSize! >= 0;
}

function createLocalId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// Utility to save result to history
export function saveToHistory(entry: Omit<HistoryEntry, 'id' | 'timestamp'>) {
  try {
    const existing = getHistory();
    const newEntry: HistoryEntry = {
      ...entry,
      id: createLocalId(),
      timestamp: Date.now()
    };
    
    const historyToSave = [newEntry, ...existing].slice(0, 20);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historyToSave));
    window.dispatchEvent(new Event(HISTORY_UPDATED_EVENT));
  } catch (err) {
    console.warn('Failed to save history:', err);
  }
}

export function getHistory(): HistoryEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed: unknown = JSON.parse(data);
    return Array.isArray(parsed) ? parsed.filter(isHistoryEntry).slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(HISTORY_UPDATED_EVENT));
  } catch (err) {
    console.warn('Failed to clear history:', err);
  }
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  
  return new Date(timestamp).toLocaleDateString();
}

export default function ProcessingHistory({ className, maxItems = 5 }: ProcessingHistoryProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
    
    // Listen for storage changes
    const handleStorage = () => setHistory(getHistory());
    window.addEventListener('storage', handleStorage);
    window.addEventListener(HISTORY_UPDATED_EVENT, handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(HISTORY_UPDATED_EVENT, handleStorage);
    };
  }, []);

  const handleClear = () => {
    clearHistory();
    setHistory([]);
  };

  const safeMaxItems = Math.max(1, Math.min(maxItems, 20));
  const displayedHistory = expanded ? history : history.slice(0, safeMaxItems);

  if (history.length === 0) return null;

  return (
    <div className={cn("bg-white rounded-xl border border-slate-200 overflow-hidden", className)}>
      {/* Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-slate-700">
          <History className="w-4 h-4" />
          Recent workflows
        </div>
        <button
          onClick={handleClear}
          className="text-xs text-slate-400 hover:text-red-500 transition-colors"
        >
          Clear All
        </button>
      </div>

      {/* List */}
      <div className="divide-y divide-slate-100">
        <AnimatePresence mode="popLayout">
          {displayedHistory.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 py-3 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-emerald-600" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800 truncate">
                      {entry.fileName}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatBytes(entry.fileSize)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{entry.toolTitle}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTimeAgo(entry.timestamp)}
                    </span>
                  </div>
                </div>
                
                <Link
                  href={`/tool/${entry.toolSlug}`}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                  title="Open tool"
                  aria-label={`Open ${entry.toolTitle}`}
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Show More */}
      {history.length > safeMaxItems && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-4 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1 border-t border-slate-100"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Show Less
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Show {history.length - safeMaxItems} More
            </>
          )}
        </button>
      )}
    </div>
  );
}
