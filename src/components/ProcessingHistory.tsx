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
    <div className={cn("overflow-hidden rounded-[1.5rem] border border-[#dfe7e2] bg-white/80", className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#dfe7e2] bg-[#f7f9f6] px-5 py-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#263b37]">
          <History className="h-4 w-4 text-[#2f7d57]" />
          Recent work
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="text-xs font-semibold text-slate-400 transition-colors hover:text-red-500"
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
              className="px-5 py-4 transition-colors hover:bg-[#f7f9f6]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f3dc]">
                  <FileText className="h-4 w-4 text-[#2f7d57]" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[#263b37]">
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
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#2f7d57]"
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
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-center gap-1 border-t border-[#dfe7e2] px-4 py-3 text-sm text-slate-500 transition hover:bg-[#f7f9f6] hover:text-[#2f7d57]"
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
