"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Scissors, 
  Eraser, 
  Search, 
  Copy, 
  Type, 
  Calendar,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

interface QuickActionsProps {
  file: File | null;
  className?: string;
}

interface SuggestedAction {
  slug: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  priority: 'high' | 'medium' | 'low';
}

export default function QuickActions({ file, className }: QuickActionsProps) {
  const [actions, setActions] = useState<SuggestedAction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setActions([]);
      return;
    }
    let cancelled = false;

    const analyze = async () => {
      setLoading(true);
      const suggested: SuggestedAction[] = [];

      try {
        if (/\.csv$/i.test(file.name)) {
          const result = await new Promise<Papa.ParseResult<Record<string, unknown>>>((resolve, reject) => {
            Papa.parse<Record<string, unknown>>(file, {
              header: true,
              skipEmptyLines: true,
              preview: 100,
              worker: true,
              complete: resolve,
              error: reject,
            });
          });
          const data = result.data as Record<string, unknown>[];
          const headers = result.meta.fields || [];

          // Check for duplicates
          const rowStrings = data.map(row => JSON.stringify(row));
          const uniqueRows = new Set(rowStrings);
          if (data.length - uniqueRows.size > 0) {
            suggested.push({
              slug: 'remove-duplicates',
              title: 'Remove Duplicates',
              description: `Found ${data.length - uniqueRows.size} duplicate rows in the sample`,
              icon: <Copy className="w-4 h-4" />,
              priority: 'high'
            });
          }

          // Check for whitespace
          let whitespaceCount = 0;
          for (const row of data) {
            for (const h of headers) {
              const val = String(row[h] ?? '');
              if (val !== val.trim()) whitespaceCount++;
            }
          }
          if (whitespaceCount > 0) {
            suggested.push({
              slug: 'trim-whitespace',
              title: 'Trim Whitespace',
              description: 'Clean up extra spaces from cells',
              icon: <Eraser className="w-4 h-4" />,
              priority: 'medium'
            });
          }

          // Check for case inconsistency  
          let mixedCase = false;
          for (const h of headers.slice(0, 3)) {
            const values = data.map(row => String(row[h] ?? '')).filter(Boolean);
            const hasUpper = values.some(v => v !== v.toLowerCase());
            const hasLower = values.some(v => v !== v.toUpperCase());
            if (hasUpper && hasLower) {
              mixedCase = true;
              break;
            }
          }
          if (mixedCase) {
            suggested.push({
              slug: 'case-converter',
              title: 'Standardize Case',
              description: 'Convert to Title Case, UPPER, or lower',
              icon: <Type className="w-4 h-4" />,
              priority: 'low'
            });
          }

          // Check for date columns
          const datePatterns = [/^\d{4}-\d{2}-\d{2}$/, /^\d{2}\/\d{2}\/\d{4}$/];
          let hasDateColumn = false;
          for (const h of headers) {
            const values = data.map(row => String(row[h] ?? '')).filter(Boolean);
            if (values.some(v => datePatterns.some(p => p.test(v)))) {
              hasDateColumn = true;
              break;
            }
          }
          if (hasDateColumn) {
            suggested.push({
              slug: 'standardize-dates',
              title: 'Standardize Dates',
              description: 'Convert to consistent date format',
              icon: <Calendar className="w-4 h-4" />,
              priority: 'low'
            });
          }

          // Always suggest search
          if (data.length > 10) {
            suggested.push({
              slug: 'find-replace',
              title: 'Find & Replace',
              description: 'Search and replace text in your data',
              icon: <Search className="w-4 h-4" />,
              priority: 'low'
            });
          }

          // Column management for many columns
          if (headers.length > 5) {
            suggested.push({
              slug: 'column-manager',
              title: 'Manage Columns',
              description: 'Remove or reorder columns',
              icon: <Scissors className="w-4 h-4" />,
              priority: 'low'
            });
          }
        }

        // Sort by priority
        suggested.sort((a, b) => {
          const order = { high: 0, medium: 1, low: 2 };
          return order[a.priority] - order[b.priority];
        });

        if (!cancelled) setActions(suggested.slice(0, 4)); // Max 4 actions
      } catch (err) {
        console.error('Quick action analysis error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    analyze();
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (!file || (!loading && actions.length === 0)) return null;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
        <Sparkles className="w-4 h-4 text-amber-500" />
        Quick Actions
      </div>
      
      {loading ? (
        <p className="text-xs text-slate-500">Analyzing a small sample…</p>
      ) : <div className="flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {actions.map((action, index) => (
            <motion.div
              key={action.slug}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={`/tool/${action.slug}`}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md",
                  action.priority === 'high' 
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" 
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
                title={action.description}
              >
                {action.icon}
                {action.title}
                {action.priority === 'high' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>}
    </div>
  );
}
