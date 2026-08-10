'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowRight, Sparkles } from 'lucide-react';
import { track } from '@vercel/analytics';
import { ICON_MAP } from '@/lib/registry';
import type { ToolConfig } from '@/lib/registry';

type Workflow = {
  label: string;
  description: string;
  categories: ToolConfig['category'][];
};

const WORKFLOWS: Workflow[] = [
  { label: 'Clean data', description: 'Remove duplicates, fix values, and improve quality.', categories: ['Edit & Clean', 'Optimize & Repair'] },
  { label: 'Convert files', description: 'Move between CSV, Excel, JSON, SQL, PDF, and more.', categories: ['Convert'] },
  { label: 'Combine files', description: 'Merge, compare, split, and reorganize files.', categories: ['Organize'] },
  { label: 'Analyze data', description: 'Profile columns, find patterns, and inspect quality.', categories: ['Data Analysis'] },
];

const POPULAR_SLUGS = ['merge-csv', 'excel-to-csv', 'remove-duplicates', 'csv-to-json', 'find-replace', 'split-large-file'];

export default function ToolFinder({ tools }: { tools: ToolConfig[] }) {
  const [query, setQuery] = useState('');
  const [activeWorkflow, setActiveWorkflow] = useState<string | null>(null);

  const popularTools = useMemo(
    () => POPULAR_SLUGS.map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean) as ToolConfig[],
    [tools]
  );
  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const workflow = WORKFLOWS.find((item) => item.label === activeWorkflow);
    return tools.filter((tool) => {
      const matchesWorkflow = !workflow || workflow.categories.includes(tool.category);
      const haystack = `${tool.title} ${tool.description} ${tool.category}`.toLowerCase();
      return matchesWorkflow && (!normalized || haystack.includes(normalized));
    }).slice(0, 8);
  }, [activeWorkflow, query, tools]);

  const showingResults = Boolean(query.trim() || activeWorkflow);
  const results = showingResults ? filteredTools : popularTools;

  return (
    <section aria-labelledby="tool-finder-title" className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur sm:p-7">
      <div className="text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
          Start with your goal
        </div>
        <h2 id="tool-finder-title" className="text-2xl font-bold text-slate-900 sm:text-3xl">What do you want to do with your data?</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">Choose a workflow or search for a specific tool. Your files stay in your browser from upload to download.</p>
      </div>

      <label className="relative mx-auto mt-6 block max-w-2xl">
        <span className="sr-only">Search data tools</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tools, file types, or tasks…"
          className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-base text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
        />
      </label>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="list" aria-label="Data workflows">
        {WORKFLOWS.map((workflow) => {
          const selected = activeWorkflow === workflow.label;
          return (
            <button
              key={workflow.label}
              type="button"
              onClick={() => {
                setActiveWorkflow(selected ? null : workflow.label);
                track('workflow_selected', { workflow: workflow.label });
              }}
              aria-pressed={selected}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${selected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700'}`}
            >
              {workflow.label}
            </button>
          );
        })}
      </div>

      <div className="mt-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">{showingResults ? `${filteredTools.length} matching tools` : 'Popular tools'}</h3>
            <p className="text-xs text-slate-500">{showingResults ? 'Pick the closest match to your task.' : 'Fast starting points for common data jobs.'}</p>
          </div>
          {showingResults && (query || activeWorkflow) && (
            <button type="button" onClick={() => { setQuery(''); setActiveWorkflow(null); }} className="text-xs font-semibold text-emerald-700 hover:underline">Clear search</button>
          )}
        </div>
        {results.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((tool) => {
              const Icon = ICON_MAP[tool.icon];
              return (
                <Link
                  key={tool.slug}
                  href={`/tool/${tool.slug}`}
                  onClick={() => track('tool_finder_clicked', { tool: tool.slug })}
                  className="group flex min-h-24 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tool.color} text-white shadow-sm`}>
                    {Icon && <Icon className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-slate-800 group-hover:text-emerald-700">{tool.title}</span>
                    <span className="mt-0.5 block line-clamp-2 text-xs leading-relaxed text-slate-500">{tool.description}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No tool matches that search yet. Try “merge”, “Excel”, or “clean”.</p>
        )}
      </div>
    </section>
  );
}
