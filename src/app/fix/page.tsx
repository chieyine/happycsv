import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { ArrowUpRight, SearchCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'CSV and JSON Error Fixes | HappyCSV',
  description: 'Diagnose common CSV, spreadsheet, and JSON errors with concrete examples, safe repair steps, and browser-based tools.',
  alternates: { canonical: '/fix' },
};

export default function FixIndexPage() {
  return (
    <main className="min-h-screen pb-24 pt-32">
      <section className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent">Troubleshooting library</p>
          <h1 className="content-title">Sort out the file, not just the error popup.</h1>
          <p className="content-lede mt-6">Start with the symptom showing on your screen. Each walkthrough explains what actually went wrong, shows the broken pattern beside the working one, and gives you quick checks before you import the file anywhere else.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PROBLEM_PAGES.map((page) => (
            <Link key={page.slug} href={`/fix/${page.slug}`} className="group rounded-[1.5rem] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#9acfb0] hover:shadow-md">
              <SearchCheck className="h-6 w-6 text-accent" />
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#769087]">{page.eyebrow}</p>
              <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em] text-ink">{page.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{page.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">See the diagnosis <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
