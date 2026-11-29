import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Changelog | HappyCSV',
  description: 'Recent updates, tool improvements, offline support, and SEO fixes across HappyCSV.',
  alternates: { canonical: '/changelog' },
};

const updates = [
  { date: 'November 2026', title: 'Paste text mode, Excel upgrades, and offline PWA support', body: 'Added direct paste-text input on text tools, in-memory output chaining between related tools, Table and .xlsx previews, Windows-1252/GB18030 source encoding + auto-fit columns in CSV to Excel, UTF-8 BOM toggles, an interactive CSV builder, and offline caching.' },
  { date: 'November 2026', title: 'Expanded all 101 tool guides and 42 platform workflows', body: 'Replaced thin boilerplate tool sections with specific steps, capability boundaries, checklists, common pitfalls, and FAQs tailored to each tool and platform import workflow.' },
  { date: 'August 2026', title: 'Security hardening and stricter export escaping', body: 'Tightened local preview memory bounds, added formula-prefix escaping across spreadsheet exports, cleaned up legacy browser storage caches, and published clear browser limits.' },
];

export default function ChangelogPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Changelog</p>
        <h1 className="content-title">What’s new on HappyCSV</h1>
        <div className="mt-10 space-y-8">
          {updates.map((update) => (
            <section key={update.title} className="border-l-2 border-[#9be15d] pl-5">
              <p className="text-sm font-semibold text-accent">{update.date}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-ink">{update.title}</h2>
              <p className="mt-2 text-lg leading-relaxed text-muted">{update.body}</p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
