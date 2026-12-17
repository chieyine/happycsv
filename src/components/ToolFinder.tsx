'use client';

import type { ToolConfig } from '@/lib/registry';
import { track } from '@vercel/analytics';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';

/** Only what the finder renders; the server pre-renders icons so the registry stays out of the client bundle. */
export type FinderTool = Pick<ToolConfig, 'slug' | 'title' | 'description' | 'category' | 'color'> & { icon: ReactNode };

type Workflow = { label: string; description: string; categories: ToolConfig['category'][] };

const WORKFLOWS: Workflow[] = [
  { label: 'Clean', description: 'Fix, dedupe, validate', categories: ['Edit & Clean', 'Optimize & Repair'] },
  { label: 'Convert', description: 'Change file formats', categories: ['Convert'] },
  { label: 'Combine', description: 'Merge, split, compare', categories: ['Organize'] },
  { label: 'Understand', description: 'Profile and analyze', categories: ['Data Analysis'] },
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
    <section id="tool-finder" aria-labelledby="tool-finder-title" className="overflow-hidden rounded-[2rem] bg-[#10211f] text-white shadow-[0_30px_80px_-38px_rgba(16,33,31,0.8)]">
      <div className="grid gap-0 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="border-b border-white/10 p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-10">
          <div className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#b6ed76]"><Sparkles className="h-4 w-4" aria-hidden="true" /> Find your workflow</div>
          <h2 id="tool-finder-title" className="max-w-md text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl">Start with the job, not the file type.</h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">Pick a workflow or search the full toolkit. Every operation runs locally, from upload to download.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {WORKFLOWS.map((item) => {
              const selected = activeWorkflow === item.label;
              return <button key={item.label} type="button" aria-pressed={selected} onClick={() => { setActiveWorkflow(selected ? null : item.label); track('workflow_selected', { workflow: item.label }); }} className={`rounded-full border px-3.5 py-2 text-left transition ${selected ? 'border-[#b6ed76] bg-[#b6ed76] text-[#10211f]' : 'border-white/15 text-slate-300 hover:border-white/40 hover:text-white'}`}><span className="block text-sm font-semibold">{item.label}</span><span className={`block text-[11px] ${selected ? 'text-[#31533d]' : 'text-slate-400'}`}>{item.description}</span></button>;
            })}
          </div>
        </div>
        <div className="bg-white p-6 text-ink sm:p-8 lg:p-10">
          <label className="relative block">
            <span className="sr-only">Search HappyCSV tools</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search for a task, format, or tool…" className="h-14 w-full rounded-2xl border border-slate-200 bg-paper pl-12 pr-4 text-base outline-none transition placeholder:text-slate-400 focus:border-accent focus:bg-white focus:ring-4 focus:ring-emerald-100" />
          </label>
          <div className="mt-8 flex items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{isSearching ? 'Matches' : 'Popular starting points'}</p><p className="mt-1 text-sm text-slate-500">{isSearching ? 'Choose the closest workflow.' : 'The fastest way in.'}</p></div>
            {isSearching && <button type="button" onClick={() => { setQuery(''); setActiveWorkflow(null); }} className="text-xs font-semibold text-accent hover:underline">Clear</button>}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {results.slice(0, 6).map((tool) => {
              return <Link key={tool.slug} href={`/tool/${tool.slug}`} onClick={() => track('tool_finder_clicked', { tool: tool.slug })} className="group flex items-center gap-3 rounded-2xl border border-slate-200 p-3.5 transition hover:-translate-y-0.5 hover:border-[#9acfb0] hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f7d57]">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tool.color} text-white`}>{tool.icon}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{tool.title}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{tool.description}</span></span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-accent" />
              </Link>;
            })}
          </div>
          {results.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No match yet. Try “merge”, “Excel”, or “clean”.</p>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-slate-500" role="status">{isSearching ? `Showing ${Math.min(results.length, 6)} of ${results.length} matches` : 'More tools in the directory'}</span>
            <Link href="/tools" className="font-semibold text-accent hover:underline">Browse all tools →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
