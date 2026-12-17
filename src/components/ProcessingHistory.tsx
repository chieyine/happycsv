"use client";

import { cn, formatBytes } from "@/lib/utils";
import {
ChevronDown,
ChevronUp,
Clock,
ExternalLink,
FileText,
History
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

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
    <div className={cn("", className)}>
      {/* Header */}
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <History className="h-4 w-4" aria-hidden="true" />
          Recent work
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="text-sm font-medium text-muted transition-colors hover:text-ink hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* List */}
      <div className="divide-y divide-line border-b border-line">
        {displayedHistory.map((entry) => (
          <div
            key={entry.id}
            className="anim-fade-in py-3"
          >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center">
                  <FileText className="h-4 w-4 text-ink" aria-hidden="true" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-ink">
                      {entry.fileName}
                    </span>
                    <span className="text-xs text-slate-500">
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunk hover:text-ink"
                  title="Open tool"
                  aria-label={`Open ${entry.toolTitle}`}
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
          </div>
        ))}
      </div>

      {/* Show More */}
      {history.length > safeMaxItems && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex min-h-[44px] w-full items-center justify-center gap-1 text-sm font-medium text-muted transition hover:text-ink"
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
