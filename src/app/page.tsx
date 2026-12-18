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

const CATEGORIES: ToolCategory[] = ['Edit & Clean', 'Convert', 'Organize', 'Optimize & Repair', 'Data Analysis', 'Developer', 'Security', 'Productivity'];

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
            <h2 id="index-title" className="text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold leading-none text-ink">Every tool, by job</h2>
            <Link href="/tools" className="link text-[15px]">Open the full directory</Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((name) => {
              const categoryTools = TOOLS.filter((tool) => tool.category === name);
              if (!categoryTools.length) return null;
              const shown = categoryTools.length <= 8 ? categoryTools : categoryTools.slice(0, 6);
              return (
                <section key={name} aria-labelledby={`cat-${name.replace(/[^a-z]/gi, '-')}`} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 id={`cat-${name.replace(/[^a-z]/gi, '-')}`} className="font-display text-xl font-bold text-ink">{name}</h3>
                    <span className="tabular text-sm text-muted">{categoryTools.length}</span>
                  </div>
                  <ul className="mt-2 border-t border-line">
                    {shown.map((tool) => (
                      <li key={tool.slug} className="border-b border-line">
                        <Link href={`/tool/${tool.slug}`} className="group flex min-h-[40px] items-center justify-between gap-3 py-1.5 text-[15px] text-ink">
                          <span className="truncate group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{tool.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {categoryTools.length > shown.length && (
                    <Link href={`/tools#category-${name.replace(/[^a-z]/gi, '-')}`} className="mt-2 inline-flex min-h-[40px] items-center text-sm font-semibold text-accent hover:underline">
                      {categoryTools.length - shown.length} more
                    </Link>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy, shown as the mechanism */}
      <section id="how-it-works" aria-labelledby="privacy-title" className="wrap scroll-mt-16 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 id="privacy-title" className="text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold leading-[1.02] text-ink">
            Your file never leaves this tab<span className="text-signal">.</span>
          </h2>
          <p className="mt-4 text-[17px] leading-7 text-muted">
            HappyCSV has no upload server. The tools are code that runs on your device, so there is nothing to store, leak or delete afterwards.
          </p>
        </div>
        <ol className="mt-10 grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-3 sm:gap-10">
          {PRIVACY_STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-signal font-display text-base font-bold text-[#170b06]" aria-hidden="true">{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-1 text-[15px] leading-6 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="wrap"><ProcessingHistory /></div>
    </main>
  );
}
