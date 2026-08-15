import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, SearchCheck } from 'lucide-react';
import { PROBLEM_PAGES } from '@/lib/problem-pages';

export const metadata: Metadata = {
  title: 'CSV and JSON Error Fixes | HappyCSV',
  description: 'Diagnose common CSV, spreadsheet, and JSON errors with concrete examples, safe repair steps, and browser-based tools.',
  alternates: { canonical: '/fix/' },
};

export default function FixIndexPage() {
  return (
    <main className="min-h-screen pb-24 pt-32">
      <section className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#2f7d57]">Troubleshooting library</p>
          <h1 className="content-title">Fix the file, not just the error message.</h1>
          <p className="content-lede mt-6">Start with the symptom you can see. Each walkthrough explains the likely cause, shows the malformed pattern, and gives you a way to verify the repair before the file reaches another system.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PROBLEM_PAGES.map((page) => (
            <Link key={page.slug} href={`/fix/${page.slug}`} className="group rounded-[1.5rem] border border-[#dfe7e2] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#9acfb0] hover:shadow-md">
              <SearchCheck className="h-6 w-6 text-[#2f7d57]" />
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#769087]">{page.eyebrow}</p>
              <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em] text-[#10211f]">{page.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[#60716d]">{page.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2f7d57]">See the diagnosis <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
