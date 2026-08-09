import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Changelog | HappyCSV',
  description: 'See the latest HappyCSV improvements, fixes, and new data tools.',
  alternates: { canonical: '/changelog' },
};

const updates = [
  { date: 'August 2026', title: 'Trustworthy SEO and security hardening', body: 'Added canonical metadata, structured data without unsupported ratings, stable sitemap timestamps, and clearer privacy and security documentation.' },
  { date: 'August 2026', title: 'More reliable local processing', body: 'Improved browser-only previews, file-size guardrails, export escaping, and cleanup of temporary browser resources.' },
];

export default function ChangelogPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Changelog</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">What’s new in HappyCSV</h1>
        <div className="mt-10 space-y-8">
          {updates.map((update) => (
            <section key={update.title} className="border-l-4 border-emerald-500 pl-5">
              <p className="text-sm font-semibold text-emerald-700">{update.date}</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{update.title}</h2>
              <p className="mt-2 text-lg leading-relaxed text-slate-700">{update.body}</p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
