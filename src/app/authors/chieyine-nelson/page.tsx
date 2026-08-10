import type { Metadata } from 'next';
import Link from 'next/link';
import { serializeJsonLd } from '@/lib/json-ld';

export const metadata: Metadata = {
  title: 'Chieyine Nelson | HappyCSV Author',
  description: 'Learn about Chieyine Nelson, the physician, full-stack software engineer, and AI/ML practitioner behind HappyCSV.',
  alternates: { canonical: '/authors/chieyine-nelson' },
};

export default function ChieyineNelsonPage() {
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://happycsv.com/authors/chieyine-nelson/#person',
    name: 'Chieyine Nelson',
    url: 'https://happycsv.com/authors/chieyine-nelson/',
    jobTitle: 'Physician, Full-Stack Software Engineer, and AI/ML Practitioner',
    sameAs: [
      'https://ng.linkedin.com/in/chieyine-nelson',
      'https://privitest.com',
      'https://ifela.org',
    ],
    knowsAbout: [
      'Full-stack software engineering',
      'Artificial intelligence',
      'Machine learning',
      'Public health',
      'Data processing and privacy',
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }} />
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Author profile</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Chieyine Nelson</h1>
        <p className="mt-4 text-xl font-medium text-slate-700">Physician · Full-stack software engineer · AI and machine learning practitioner</p>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>Chieyine Nelson is a medical doctor and full-stack software engineer who builds practical, privacy-conscious technology for working with real-world data.</p>
          <p>Chieyine’s work sits at the intersection of clinical practice, public health, software engineering, artificial intelligence, and machine learning. That perspective informs HappyCSV’s focus on clear workflows, reliable data transformations, and local-first processing for sensitive files.</p>
          <p>Chieyine writes and reviews HappyCSV guides with attention to implementation details: supported formats, browser limits, import behavior, data quality, and the risks of moving personal information between tools.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="https://ng.linkedin.com/in/chieyine-nelson" rel="me noreferrer" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">LinkedIn profile</a>
          <Link href="/guides" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">Read the guides</Link>
        </div>
      </article>
    </main>
  );
}
