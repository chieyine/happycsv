import ProcessingHistory from '@/components/ProcessingHistory';
import ToolFinder from '@/components/ToolFinder';
import { ICON_MAP, TOOLS, ToolCategory } from '@/lib/registry';
import { ArrowRight } from 'lucide-react';
import SheetFigure from '@/components/home/SheetFigure';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free CSV, Excel & JSON Tools in Your Browser | HappyCSV',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'HappyCSV',
    title: 'Free CSV, Excel & JSON Tools in Your Browser | HappyCSV',
    description: 'Clean, convert, join, and inspect CSV, Excel, and JSON files right inside your browser with zero uploads.',
    locale: 'en_US',
    images: [{ url: '/opengraph-image/', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free CSV, Excel & JSON Tools in Your Browser | HappyCSV',
    description: 'View, edit, join, validate, clean, and convert data privately in your browser.',
    images: ['/opengraph-image/'],
  },
};

const CATEGORIES: Array<{ name: ToolCategory; description: string }> = [
  { name: 'Edit & Clean', description: 'Duplicates, whitespace, casing, dates, columns.' },
  { name: 'Convert', description: 'Between CSV, Excel, JSON, XML, SQL and more.' },
  { name: 'Organize', description: 'Merge, split, compare and join files.' },
  { name: 'Optimize & Repair', description: 'Broken exports, encodings and shifted columns.' },
  { name: 'Data Analysis', description: 'Profiles, statistics, pivots and quality checks.' },
  { name: 'Developer', description: 'JSON, YAML, SQL inserts, schemas and test data.' },
  { name: 'Security', description: 'Redact, anonymise, hash and encrypt fields.' },
  { name: 'Productivity', description: 'Contacts, calendars, maps and everyday formats.' },
];

const PRIVACY_STEPS = [
  { title: 'You pick a file', body: 'It is read straight from your disk into this tab’s memory.' },
  { title: 'Your browser does the work', body: 'Parsing, cleaning and converting run on your own machine, in a background worker.' },
  { title: 'You save the result', body: 'The download is created locally. Close the tab and it is gone.' },
];

export default function Home() {
  const finderTools = TOOLS.map(({ slug, title, description, category, color, icon }) => {
    const Icon = ICON_MAP[icon];
    return { slug, title, description, category, color, icon: <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" /> };
  });

  return (
    <main className="pt-16">
      {/* Hero: what it is, and the thing itself */}
      <section className="border-b border-line">
        <div className="wrap grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-24">
          <div>
            <h1 className="max-w-[15ch] text-[clamp(2.9rem,7vw,5.4rem)] font-bold leading-[0.95] text-ink">
              Fix, convert and check spreadsheets in your browser.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-muted sm:text-xl">
              {TOOLS.length} focused tools for CSV, Excel and JSON files. Nothing is uploaded: your data stays on your computer from the moment you open it to the moment you save it.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="#tool-finder" className="btn-ink">Find a tool <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="#how-it-works" className="link text-[15px]">How it stays private</Link>
            </div>
          </div>
          <SheetFigure />
        </div>
      </section>

      {/* Finder */}
      <section className="wrap py-16 sm:py-20">
        <ToolFinder tools={finderTools} />
      </section>

      {/* Full index */}
      <section id="tools" aria-labelledby="index-title" className="scroll-mt-24 border-t border-line bg-sunk">
        <div className="wrap py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="index-title" className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-bold leading-none text-ink">Every tool, by job</h2>
            <Link href="/tools" className="link text-[15px]">Open the full directory</Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const categoryTools = TOOLS.filter((tool) => tool.category === category.name);
              if (!categoryTools.length) return null;
              const shown = categoryTools.slice(0, 8);
              return (
                <section key={category.name} aria-labelledby={`cat-${category.name.replace(/[^a-z]/gi, '-')}`} className="min-w-0 border-t-2 border-ink pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 id={`cat-${category.name.replace(/[^a-z]/gi, '-')}`} className="font-display text-2xl font-bold text-ink">{category.name}</h3>
                    <span className="tabular text-sm text-muted">{categoryTools.length}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-muted">{category.description}</p>
                  <ul className="mt-4">
                    {shown.map((tool) => (
                      <li key={tool.slug} className="border-t border-line first:border-t-0">
                        <Link href={`/tool/${tool.slug}`} className="group flex min-h-[40px] items-center justify-between gap-3 py-1.5 text-[15px] text-ink">
                          <span className="truncate group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{tool.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {categoryTools.length > shown.length && (
                    <Link href={`/tools#category-${category.name.replace(/[^a-z]/gi, '-')}`} className="mt-2 inline-flex min-h-[40px] items-center text-sm font-semibold text-accent hover:underline">
                      {categoryTools.length - shown.length} more {category.name.toLowerCase()} tools
                    </Link>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy, shown as the mechanism */}
      <section id="how-it-works" aria-labelledby="privacy-title" className="scroll-mt-16 bg-signal text-[#170b06]">
        <div className="wrap grid grid-cols-1 gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 id="privacy-title" className="max-w-[12ch] text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[0.95]">Your file never leaves this tab.</h2>
            <p className="mt-5 max-w-md text-lg leading-8 text-[#170b06]/80">
              HappyCSV has no upload server. The tools are code that runs on your device, so there is nothing to store, leak or delete afterwards.
            </p>
            <dl className="mt-10 grid max-w-md grid-cols-3 border-t-2 border-[#170b06]">
              {[['0', 'bytes uploaded'], [String(TOOLS.length), 'tools'], ['0', 'accounts']].map(([value, label]) => (
                <div key={label} className="pt-3">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-5xl font-bold leading-none">{value}</dd>
                  <dd className="mt-1 text-sm">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ol className="grid content-start gap-3">
            {PRIVACY_STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-4 rounded-xl bg-[#fff6f1] p-5 text-[#170b06] sm:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#170b06] font-display text-xl font-bold" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-[15px] leading-6 text-[#170b06]/75">{step.body}</p>
                </div>
              </li>
            ))}
            <li className="flex items-center gap-3 px-1 pt-2 text-[15px] font-semibold">
              <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#170b06]" aria-hidden="true"><span className="absolute h-[2px] w-6 rotate-45 bg-[#170b06]" /></span>
              Servers involved in handling your data: none.
            </li>
          </ol>
        </div>
      </section>

      <div className="wrap mt-16"><ProcessingHistory /></div>
    </main>
  );
}
