"use client";

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Check, FileSpreadsheet, LockKeyhole, WandSparkles, Zap } from 'lucide-react';
import { track } from '@vercel/analytics';
import { TOOLS, ToolCategory, ICON_MAP } from '@/lib/registry';
import ToolFinder from '@/components/ToolFinder';

const ProcessingHistory = dynamic(() => import('@/components/ProcessingHistory'), { ssr: false });

const CATEGORIES: Array<{ name: ToolCategory; kicker: string; description: string }> = [
  { name: 'Organize', kicker: 'Shape the work', description: 'Merge, split, compare, and arrange files.' },
  { name: 'Convert', kicker: 'Move formats', description: 'Turn data into the format your next tool needs.' },
  { name: 'Edit & Clean', kicker: 'Make it usable', description: 'Fix values, whitespace, columns, and duplicates.' },
  { name: 'Optimize & Repair', kicker: 'Make it reliable', description: 'Repair structure, encoding, and import issues.' },
  { name: 'Data Analysis', kicker: 'See the signal', description: 'Profile, validate, and understand your data.' },
  { name: 'Developer', kicker: 'Ship the output', description: 'Generate JSON, SQL, XML, YAML, and code.' },
  { name: 'Security', kicker: 'Reduce exposure', description: 'Anonymize, redact, hash, and encrypt locally.' },
  { name: 'Productivity', kicker: 'Finish faster', description: 'Handle the small transformations that add up.' },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden pb-24 pt-[7.5rem]">
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-end gap-12 border-b border-[#dfe7e2] pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#cfe5d3] bg-[#eef8ed] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.17em] text-[#2f7d57]"><span className="h-1.5 w-1.5 rounded-full bg-[#77c65c]" /> Browser-first data work</div>
            <h1 className="max-w-4xl text-[clamp(3.4rem,8vw,7.8rem)] font-semibold leading-[0.91] tracking-[-0.085em] text-[#10211f]">Your data,<br /><span className="text-[#2f7d57]">in a better place.</span></h1>
          </div>
          <div className="max-w-lg pb-1 lg:pb-2">
            <p className="text-xl leading-8 tracking-[-0.02em] text-[#425752]">A calm, private workspace for cleaning, converting, and understanding CSV, Excel, JSON, and other everyday data files.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-[#60716d]"><span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-[#2f7d57]" /> Files stay local</span><span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-[#2f7d57]" /> No account</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#2f7d57]" /> Free to use</span></div>
          </div>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-[#dff2bd] p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[36px] border-[#c2e99a] opacity-70" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#2f7d57]">A better first step</p><h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.045em] text-[#10211f] sm:text-4xl">Start with one file. Leave with a clearer next step.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#42604b]">Open a focused tool, try the sample data, and see the result before you commit to a bigger workflow.</p></div>
            <Link href="/tool/merge-csv" onClick={() => track('home_cta_clicked', { tool: 'merge-csv' })} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10211f] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24433d]">Open the workspace <ArrowRight className="h-4 w-4 text-[#b6ed76]" /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12"><ToolFinder tools={TOOLS} /></section>

      <section className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-3 sm:grid-cols-3">
          {[[String(TOOLS.length), 'focused workflows'], ['100%', 'local processing'], ['0', 'accounts required']].map(([value, label]) => <div key={label} className="rounded-2xl border border-[#dfe7e2] bg-white/70 p-5"><p className="text-3xl font-semibold tracking-[-0.06em] text-[#10211f]">{value}</p><p className="mt-1 text-sm text-[#60716d]">{label}</p></div>)}
        </div>
      </section>

      <section id="tools" className="mx-auto mt-24 max-w-[1440px] scroll-mt-28 px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#dfe7e2] pb-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2f7d57]">The toolkit</p><h2 className="mt-2 text-4xl font-semibold tracking-[-0.06em] text-[#10211f]">Everything in its place.</h2></div><p className="max-w-sm text-sm leading-6 text-[#60716d]">A considered set of workflows for files, contacts, calendars, maps, and developer data.</p></div>
        <div className="grid gap-16 lg:grid-cols-2">
          {CATEGORIES.map((category, index) => {
            const categoryTools = TOOLS.filter((tool) => tool.category === category.name);
            if (!categoryTools.length) return null;
            return <section key={category.name} className="border-t border-[#dfe7e2] pt-5"><div className="mb-5 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f7d57]">0{index + 1} · {category.kicker}</p><h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">{category.name}</h3><p className="mt-1 text-sm text-[#60716d]">{category.description}</p></div><span className="rounded-full bg-[#edf4eb] px-2.5 py-1 text-xs font-semibold text-[#2f7d57]">{categoryTools.length}</span></div><div className="grid gap-2 sm:grid-cols-2">{categoryTools.slice(0, 6).map((tool) => { const Icon = ICON_MAP[tool.icon]; return <Link key={tool.slug} href={`/tool/${tool.slug}`} className="group flex items-center gap-3 rounded-xl border border-transparent bg-white/60 p-3 transition hover:-translate-y-0.5 hover:border-[#c9e0cf] hover:bg-white"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tool.color} text-white`}><Icon className="h-4 w-4" /></span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#263b37]">{tool.title}</span><ArrowRight className="h-4 w-4 shrink-0 text-[#a6b8b1] transition group-hover:translate-x-1 group-hover:text-[#2f7d57]" /></Link>; })}</div>{categoryTools.length > 6 && <Link href="#tool-finder" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#2f7d57] hover:underline">Explore all {category.name.toLowerCase()} tools <ArrowRight className="h-4 w-4" /></Link>}</section>;
          })}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-[1440px] px-5 sm:px-8 lg:px-12"><div className="grid gap-0 overflow-hidden rounded-[2rem] bg-[#10211f] text-white lg:grid-cols-[1fr_1fr]"><div className="p-8 sm:p-12"><WandSparkles className="h-8 w-8 text-[#b6ed76]" /><h2 className="mt-8 max-w-lg text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">Good tools get out of your way.</h2><p className="mt-5 max-w-md text-sm leading-7 text-slate-300">No dashboards to configure. No files waiting in a queue. Just the right workflow, a clear result, and control over what happens next.</p></div><div className="border-t border-white/10 bg-white/[0.04] p-8 sm:p-12 lg:border-l lg:border-t-0"><div className="mb-8 flex items-center gap-3 text-sm font-semibold text-[#b6ed76]"><FileSpreadsheet className="h-5 w-5" /> Built for careful work</div><ul className="space-y-5 text-sm text-slate-300">{['Private by default: files stay in your browser.', 'Clear limits and progress when a job is large.', 'A useful preview before you download the result.', 'Simple links to the next tool when the job continues.'].map((item) => <li key={item} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b6ed76]" />{item}</li>)}</ul></div></div></section>

      <div className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12"><ProcessingHistory /></div>
    </main>
  );
}
