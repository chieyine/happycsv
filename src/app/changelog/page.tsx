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
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Changelog</p>
        <h1 className="content-title">What’s new in HappyCSV</h1>
        <div className="mt-10 space-y-8">
          {updates.map((update) => (
            <section key={update.title} className="border-l-2 border-[#9be15d] pl-5">
              <p className="text-sm font-semibold text-[#2f7d57]">{update.date}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">{update.title}</h2>
              <p className="mt-2 text-lg leading-relaxed text-[#425752]">{update.body}</p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
