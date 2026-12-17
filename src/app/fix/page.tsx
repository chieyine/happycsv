import { PROBLEM_PAGES } from '@/lib/problem-pages';
import PageHeader from '@/components/PageHeader';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'CSV and JSON Error Fixes | HappyCSV',
  description: 'Diagnose common CSV, spreadsheet, and JSON errors with concrete examples, safe repair steps, and browser-based tools.',
  alternates: { canonical: '/fix' },
};

export default function FixIndexPage() {
  return (
    <main className="pb-8 pt-16">
      <PageHeader
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Error fixes' }]}
        title="Fix the file, not just the error message."
        lede="Start with the symptom on your screen. Each walkthrough explains what went wrong, shows the broken pattern beside the working one, and gives you checks to run before importing the file anywhere else."
      />
      <div className="wrap mt-14">
        <ul className="grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-10">
          {PROBLEM_PAGES.map((page) => (
            <li key={page.slug} className="min-w-0 border-b border-line">
              <Link href={`/fix/${page.slug}`} className="group flex h-full items-start gap-4 py-5">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted">{page.eyebrow}</span>
                  <span className="mt-1 block font-display text-[1.5rem] font-bold leading-[1.08] text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{page.title}</span>
                  <span className="mt-2 line-clamp-2 block text-[15px] leading-6 text-muted">{page.description}</span>
                </span>
                <ArrowUpRight className="mt-6 h-5 w-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
