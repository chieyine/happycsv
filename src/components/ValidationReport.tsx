"use client";

import { VALIDATION_SAMPLE_ROWS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
AlertTriangle,
ArrowRight,
CheckCircle,
Lightbulb,
XCircle
} from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { useEffect, useState } from "react";

interface ValidationReportProps {
  file: File;
  className?: string;
}

interface Issue {
  type: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  column?: string;
  count?: number;
  suggestedTool?: {
    slug: string;
    title: string;
  };
}

interface ValidationResult {
  issues: Issue[];
  score: number; // 0-100
}

export default function ValidationReport({ file, className }: ValidationReportProps) {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) return;
    let cancelled = false;

    const validate = async () => {
      setLoading(true);
      const issues: Issue[] = [];
      let score = 100;

      try {
        const parsed = await new Promise<Papa.ParseResult<Record<string, unknown>>>((resolve, reject) => {
          Papa.parse<Record<string, unknown>>(file, {
            header: true,
            skipEmptyLines: true,
            worker: true,
            preview: VALIDATION_SAMPLE_ROWS,
            complete: resolve,
            error: reject,
          });
        });
        const data = parsed.data as Record<string, unknown>[];
        const headers = parsed.meta.fields || [];

        // Check for parsing errors (ignore single-column delimiter auto-detection note)
        const realErrors = parsed.errors.filter(error => error.code !== 'UndetectableDelimiter');
        if (realErrors.length > 0) {
          issues.push({
            type: 'error',
            title: 'Parsing Errors Detected',
            description: `Found ${realErrors.length} parsing error(s). The file may have formatting issues.`,
            count: realErrors.length,
            suggestedTool: { slug: 'repair-csv', title: 'Repair CSV' }
          });
          score -= 20;
        }

        // Check for empty columns
        const emptyColumns: string[] = [];
        for (const header of headers) {
          const values = data.map(row => String(row[header] ?? '').trim());
          const allEmpty = values.every(v => v === '');
          if (allEmpty) {
            emptyColumns.push(header);
          }
        }
        if (emptyColumns.length > 0) {
          issues.push({
            type: 'warning',
            title: 'Empty Columns Found',
            description: `${emptyColumns.length} column(s) have no data: ${emptyColumns.slice(0, 3).join(', ')}${emptyColumns.length > 3 ? '...' : ''}`,
            count: emptyColumns.length,
            suggestedTool: { slug: 'column-manager', title: 'Column Manager' }
          });
          score -= 5;
        }

        // Check for high empty cell rate
        const columnsWithGaps: { name: string; percent: number }[] = [];
        for (const header of headers) {
          const values = data.map(row => String(row[header] ?? '').trim());
          const emptyCount = values.filter(v => v === '').length;
          const emptyPercent = values.length === 0 ? 0 : (emptyCount / values.length) * 100;
          if (emptyPercent > 20 && emptyPercent < 100) {
            columnsWithGaps.push({ name: header, percent: Math.round(emptyPercent) });
          }
        }
        if (columnsWithGaps.length > 0) {
          const worst = columnsWithGaps.sort((a, b) => b.percent - a.percent)[0];
          issues.push({
            type: 'warning',
            title: 'Missing Data Detected',
            description: `${columnsWithGaps.length} column(s) have >20% empty cells. Worst: "${worst.name}" at ${worst.percent}%`,
            count: columnsWithGaps.length,
            suggestedTool: { slug: 'remove-empty-rows', title: 'Remove Empty Rows' }
          });
          score -= 5;
        }

        // Check for duplicates
        const rowStrings = data.map(row => JSON.stringify(row));
        const uniqueRows = new Set(rowStrings);
        const duplicateCount = data.length - uniqueRows.size;
        if (duplicateCount > 0) {
          issues.push({
            type: 'info',
            title: 'Duplicate Rows Detected',
            description: `Found ${duplicateCount} duplicate row(s) that could be removed.`,
            count: duplicateCount,
            suggestedTool: { slug: 'remove-duplicates', title: 'Remove Duplicates' }
          });
          score -= 3;
        }

        // Check for whitespace issues
        let whitespaceIssues = 0;
        for (const row of data.slice(0, 100)) { // Check first 100 rows
          for (const header of headers) {
            const val = String(row[header] ?? '');
            if (val !== val.trim()) {
              whitespaceIssues++;
            }
          }
        }
        if (whitespaceIssues > 0) {
          issues.push({
            type: 'info',
            title: 'Extra Whitespace Found',
            description: 'Some cells have leading or trailing spaces that could cause issues.',
            count: whitespaceIssues,
            suggestedTool: { slug: 'trim-whitespace', title: 'Trim Whitespace' }
          });
          score -= 2;
        }

        // Check for potential encoding issues
        const suspiciousChars = /[�□■▪▫]/;
        let encodingIssues = 0;
        for (const row of data.slice(0, 50)) {
          for (const header of headers) {
            const val = String(row[header] ?? '');
            if (suspiciousChars.test(val)) {
              encodingIssues++;
            }
          }
        }
        if (encodingIssues > 0) {
          issues.push({
            type: 'error',
            title: 'Encoding Issues Detected',
            description: 'Found garbled characters that may indicate encoding problems.',
            count: encodingIssues,
            suggestedTool: { slug: 'fix-encoding', title: 'Fix Encoding' }
          });
          score -= 10;
        }

        // Check for inconsistent date formats
        const datePatterns = [
          /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
          /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
          /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
        ];
        
        for (const header of headers) {
          const values = data.map(row => String(row[header] ?? '').trim()).filter(Boolean);
          const matchingPatterns = datePatterns.filter(pattern => 
            values.some(v => pattern.test(v))
          );
          if (matchingPatterns.length >= 2) {
            issues.push({
              type: 'warning',
              title: 'Mixed Date Formats',
              description: `Column "${header}" has inconsistent date formats.`,
              column: header,
              suggestedTool: { slug: 'standardize-dates', title: 'Standardize Dates' }
            });
            score -= 5;
            break; // Only report once
          }
        }

        // Ensure score doesn't go below 0
        score = Math.max(0, score);

        // If no issues, add a success message
        if (issues.length === 0) {
          issues.push({
            type: 'info',
            title: 'Looking Good!',
            description: 'No obvious issues detected in your file. Ready to process!'
          });
        }

        if (!cancelled) setResult({ issues, score });
      } catch (err) {
        console.error('Validation error:', err);
        issues.push({
          type: 'error',
          title: 'Validation Failed',
          description: 'Could not analyze the file. It may be corrupt or in an unsupported format.',
          suggestedTool: { slug: 'repair-csv', title: 'Repair CSV' }
        });
        if (!cancelled) setResult({ issues, score: 0 });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    validate();
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (!file || !/\.csv$/i.test(file.name)) return null;

  if (loading) {
    return (
      <div className={cn("border-t-2 border-ink pt-4", className)}>
        <div className="animate-pulse text-muted" role="status">Checking data quality…</div>
      </div>
    );
  }

  if (!result) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-ok';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Needs Work';
    return 'Poor';
  };

  return (
    <div
      className={cn("anim-fade-up space-y-4", className)}
    >
      {/* Score */}
      <div className="border-t-2 border-ink pt-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Data quality score</p>
            <p className="mt-1 text-lg font-semibold text-ink">{getScoreLabel(result.score)}</p>
          </div>
          <p className="tabular font-display text-[3.4rem] font-bold leading-none text-ink">{result.score}<span className="text-2xl text-muted">/100</span></p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-sunk" aria-hidden="true">
          <div className={cn("h-full rounded-full", getScoreColor(result.score))} style={{ width: `${result.score}%` }} />
        </div>
      </div>
      <p className="text-[13px] text-muted">
        This score is a quick diagnostic based on the first {VALIDATION_SAMPLE_ROWS.toLocaleString()} rows at most.
      </p>

      {/* Issues List */}
      <div className="border-t border-line">
        {result.issues.map((issue, index) => (
          <div
            key={index}
            className={cn(
              "anim-fade-up flex items-start gap-3 border-b border-line py-4 pl-4 shadow-[inset_3px_0_0_var(--issue)]",
              issue.type === 'error' && "[--issue:#dc2626]",
              issue.type === 'warning' && "[--issue:#f59e0b]",
              issue.type === 'info' && "[--issue:rgb(var(--c-line))]"
            )}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            {/* Icon */}
            {issue.type === 'error' && <XCircle className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5 dark:text-red-400" aria-hidden="true" />}
            {issue.type === 'warning' && <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />}
            {issue.type === 'info' && <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-ink" aria-hidden="true" />}
            
            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-ink">
                {issue.title}
                {issue.count && <span className="tabular ml-2 text-sm font-normal text-muted">({issue.count})</span>}
              </div>
              <p className="mt-0.5 text-sm text-muted">{issue.description}</p>
              
              {/* Suggested Tool Link */}
              {issue.suggestedTool && (
                <Link 
                  href={`/tool/${issue.suggestedTool.slug}`}
                  className="link mt-2 inline-flex items-center gap-1 text-sm font-medium"
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  Try {issue.suggestedTool.title}
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
