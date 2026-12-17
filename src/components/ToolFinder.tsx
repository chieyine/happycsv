'use client';

import type { ToolConfig } from '@/lib/registry';
import { track } from '@vercel/analytics';
import { ArrowRight, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';

/** Only what the finder renders; the server pre-renders icons so the registry stays out of the client bundle. */
export type FinderTool = Pick<ToolConfig, 'slug' | 'title' | 'description' | 'category' | 'color'> & { icon: ReactNode };

type Workflow = { label: string; description: string; categories: ToolConfig['category'][] };

const WORKFLOWS: Workflow[] = [
  { label: 'Clean up', description: 'Fix, dedupe, validate', categories: ['Edit & Clean', 'Optimize & Repair'] },
  { label: 'Convert', description: 'Change file formats', categories: ['Convert'] },
  { label: 'Combine', description: 'Merge, split, compare', categories: ['Organize'] },
  { label: 'Analyse', description: 'Profile and summarise', categories: ['Data Analysis'] },
  { label: 'Protect', description: 'Redact and anonymise', categories: ['Security'] },
];

const POPULAR_SLUGS = ['csv-to-excel', 'merge-csv', 'excel-to-csv', 'remove-duplicates', 'csv-to-json', 'split-large-file'];

export default function ToolFinder({ tools }: { tools: FinderTool[] }) {
  const [query, setQuery] = useState('');
  const [activeWorkflow, setActiveWorkflow] = useState<string | null>(null);
  const workflow = WORKFLOWS.find((item) => item.label === activeWorkflow);
  const popularTools = useMemo(() => POPULAR_SLUGS.map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean) as FinderTool[], [tools]);
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized && !workflow) return popularTools;
    return tools.filter((tool) => {
      const haystack = `${tool.title} ${tool.description} ${tool.category}`.toLowerCase();
      return (!workflow || workflow.categories.includes(tool.category)) && (!normalized || haystack.includes(normalized));
    });
  }, [popularTools, query, tools, workflow]);

  const isSearching = Boolean(query.trim() || workflow);

  return (
    <section id="tool-finder" aria-labelledby="tool-finder-title" className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)] lg:gap-14">
        <div>
          <h2 id="tool-finder-title" className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-bold leading-[0.95] text-ink">What do you need to do?</h2>
          <p className="mt-4 max-w-xs text-[15px] leading-7 text-muted">Search by task, file type or tool name. Every result opens a workspace that runs locally.</p>
        </div>

        <div className="min-w-0">
          <label className="relative block">
            <span className="sr-only">Search HappyCSV tools</span>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “remove duplicates”, “xlsx” or “merge”"
              className="h-16 w-full rounded-xl border-[1.5px] border-ink bg-card pl-14 pr-14 text-lg text-ink outline-none transition placeholder:text-muted focus:shadow-[0_0_0_4px_rgb(var(--c-accent)/0.25)]"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-sunk hover:text-ink">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </label>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by job">
            {WORKFLOWS.map((item) => {
              const selected = activeWorkflow === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={selected}
                  title={item.description}
                  onClick={() => { setActiveWorkflow(selected ? null : item.label); track('workflow_selected', { workflow: item.label }); }}
                  className={`min-h-[40px] rounded-lg border px-4 text-[15px] font-medium transition-colors ${selected ? 'border-ink bg-ink text-paper' : 'border-line bg-card text-ink hover:border-ink/40'}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
            <p className="text-sm font-semibold text-ink" role="status">
              {isSearching ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}${results.length > 6 ? ', showing 6' : ''}` : 'Most used'}
            </p>
            {isSearching
              ? <button type="button" onClick={() => { setQuery(''); setActiveWorkflow(null); }} className="text-sm font-medium text-accent hover:underline">Clear</button>
              : <Link href="/tools" className="text-sm font-medium text-accent hover:underline">All {tools.length} tools</Link>}
          </div>

          {results.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
              {results.slice(0, 6).map((tool) => (
                <li key={tool.slug} className="min-w-0 border-b border-line">
                  <Link
                    href={`/tool/${tool.slug}`}
                    onClick={() => track('tool_finder_clicked', { tool: tool.slug })}
                    className="group flex items-start gap-3.5 py-4"
                  >
                    <span className="mt-0.5 text-ink">{tool.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{tool.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm leading-6 text-muted">{tool.description}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-[15px] text-muted">Nothing matches that yet. Try “merge”, “Excel” or “clean”.</p>
          )}
        </div>
      </div>
    </section>
  );
}
