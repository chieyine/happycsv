import ProcessingHistory from '@/components/ProcessingHistory';
import ToolFinder from '@/components/ToolFinder';
import { ICON_MAP, TOOLS, ToolCategory } from '@/lib/registry';
import { ArrowRight, Check, FileSpreadsheet, LockKeyhole, WandSparkles, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'HappyCSV',
    title: 'HappyCSV - Private CSV, Excel & Data Tools',
    description: 'Clean, convert, join, and inspect CSV, Excel, and JSON files right inside your browser with zero uploads.',
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HappyCSV - Private CSV, Excel & Data Tools',
    description: 'View, edit, join, validate, clean, and convert data privately in your browser.',
    images: ['/opengraph-image'],
  },
};

const CATEGORIES: Array<{ name: ToolCategory; kicker: string; description: string }> = [
  { name: 'Organize', kicker: 'Shape your files', description: 'Merge, split, compare, and line up rows cleanly.' },
  { name: 'Convert', kicker: 'Switch formats', description: 'Move files into the format your next tool needs.' },
  { name: 'Edit & Clean', kicker: 'Tidy messy tables', description: 'Sort out text, whitespace, columns, and duplicate rows.' },
  { name: 'Optimize & Repair', kicker: 'Fix broken exports', description: 'Fix column shifts, encoding errors, and messy structure.' },
  { name: 'Data Analysis', kicker: 'Inspect your data', description: 'Profile, check quality, and pull quick numbers locally.' },
  { name: 'Developer', kicker: 'Code & API outputs', description: 'Build JSON, SQL, XML, YAML, and dev formats without stress.' },
  { name: 'Security', kicker: 'Protect private fields', description: 'Anonymise, redact, hash, and encrypt right inside your browser.' },
  { name: 'Productivity', kicker: 'Finish faster', description: 'Sort out the everyday conversions that save hours.' },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden pb-24 pt-[7.5rem]">
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-end gap-12 border-b border-line pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3 py-1.5 text-xs font-bold uppercase tracking-[0.17em] text-accent"><span className="h-1.5 w-1.5 rounded-full bg-[#77c65c]" /> Browser-first data work</div>
            <h1 className="max-w-4xl text-[clamp(3.4rem,8vw,7.8rem)] font-semibold leading-[0.91] tracking-[-0.085em] text-ink">Your data,<br /><span className="text-accent">in a better place.</span></h1>
          </div>
          <div className="max-w-lg pb-1 lg:pb-2">
            <p className="text-xl leading-8 tracking-[-0.02em] text-muted">A fast, private workspace for cleaning, converting, and inspecting CSV, Excel, JSON, and everyday data files right inside your browser.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-muted"><span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-accent" /> Nothing leaves your browser</span><span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-accent" /> No sign-up</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> Free to use</span></div>
          </div>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-soft p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[36px] border-[#c2e99a] opacity-70" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">Start here</p><h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.045em] text-ink sm:text-4xl">Drop one file. Leave with a clean result.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted">Pick a focused tool below, test with our sample CSV if you want, and double-check the output preview before downloading.</p></div>
            <Link href="#tool-finder" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10211f] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#24433d]">Find your tool <ArrowRight className="h-4 w-4 text-[#b6ed76]" /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12"><ToolFinder tools={TOOLS.map(({ slug, title, description, category, color, icon }) => { const Icon = ICON_MAP[icon]; return { slug, title, description, category, color, icon: <Icon className="h-5 w-5" aria-hidden="true" /> }; })} /></section>

      <section className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-3 sm:grid-cols-3">
          {[[String(TOOLS.length), 'focused tools'], ['100%', 'browser-local processing'], ['0', 'accounts or logins needed']].map(([value, label]) => <div key={label} className="rounded-2xl border border-line bg-white/70 p-5"><p className="text-3xl font-semibold tracking-[-0.06em] text-ink">{value}</p><p className="mt-1 text-sm text-muted">{label}</p></div>)}
        </div>
      </section>

      <section id="tools" className="mx-auto mt-24 max-w-[1440px] scroll-mt-28 px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">All categories</p><h2 className="mt-2 text-4xl font-semibold tracking-[-0.06em] text-ink">Everything neatly grouped.</h2></div><p className="max-w-sm text-sm leading-6 text-muted">Straightforward tools for spreadsheets, contacts, calendars, maps, and developer formats.</p></div>
        <div className="grid gap-16 lg:grid-cols-2">
          {CATEGORIES.map((category, index) => {
            const categoryTools = TOOLS.filter((tool) => tool.category === category.name);
            if (!categoryTools.length) return null;
            return <section key={category.name} className="border-t border-line pt-5"><div className="mb-5 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">0{index + 1} · {category.kicker}</p><h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-ink">{category.name}</h3><p className="mt-1 text-sm text-muted">{category.description}</p></div><span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-accent">{categoryTools.length}</span></div><div className="grid gap-2 sm:grid-cols-2">{categoryTools.slice(0, 6).map((tool) => { const Icon = ICON_MAP[tool.icon]; return <Link key={tool.slug} href={`/tool/${tool.slug}`} className="group flex items-center gap-3 rounded-xl border border-transparent bg-white/60 p-3 transition hover:-translate-y-0.5 hover:border-line hover:bg-white"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tool.color} text-white`}><Icon className="h-4 w-4" /></span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{tool.title}</span><ArrowRight className="h-4 w-4 shrink-0 text-[#a6b8b1] transition group-hover:translate-x-1 group-hover:text-accent" /></Link>; })}</div>{categoryTools.length > 6 && <Link href={`/tools#category-${category.name.replace(/[^a-z]/gi, "-")}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">Explore all {category.name.toLowerCase()} tools <ArrowRight className="h-4 w-4" /></Link>}</section>;
          })}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-[1440px] px-5 sm:px-8 lg:px-12"><div className="grid gap-0 overflow-hidden rounded-[2rem] bg-[#10211f] text-white lg:grid-cols-[1fr_1fr]"><div className="p-8 sm:p-12"><WandSparkles className="h-8 w-8 text-[#b6ed76]" /><h2 className="mt-8 max-w-lg text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">Good tools stay out of your way.</h2><p className="mt-5 max-w-md text-sm leading-7 text-slate-300">No noisy dashboards to set up. No waiting on server upload queues. Just pick the tool you need, check the result, and move on with your work.</p></div><div className="border-t border-white/10 bg-white/[0.04] p-8 sm:p-12 lg:border-l lg:border-t-0"><div className="mb-8 flex items-center gap-3 text-sm font-semibold text-[#b6ed76]"><FileSpreadsheet className="h-5 w-5" /> Built for practical data work</div><ul className="space-y-5 text-sm text-slate-300">{['Private by default: files stay right inside your browser.', 'Clear size limits and progress bars when files get large.', 'Table and raw previews so you can double-check before downloading.', 'One-click handoff to the next tool when your cleanup takes two steps.'].map((item) => <li key={item} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b6ed76]" />{item}</li>)}</ul></div></div></section>

      <div className="mx-auto mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12"><ProcessingHistory /></div>
    </main>
  );
}
