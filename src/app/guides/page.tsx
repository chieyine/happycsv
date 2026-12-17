import { getAllPosts } from '@/lib/blog';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Data Guides and Workflows | HappyCSV',
  description: 'Practical guides for cleaning, converting, splitting, merging, and troubleshooting everyday data files.',
  alternates: { canonical: '/guides' },
  openGraph: {
    title: 'Data Guides and Workflows | HappyCSV',
    description: 'Practical guides for cleaning, converting, splitting, merging, and troubleshooting everyday data files.',
    type: 'website',
    url: '/guides',
    siteName: 'HappyCSV',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
};

const groups = [
  {
    title: 'Fix a file that will not open',
    description: 'Spot encoding, delimiter, quote, and Excel import trouble before changing your rows.',
    slugs: ['diagnose-csv-file-errors', 'csv-wont-open-excel', 'fix-csv-encoding-issues', 'fix-csv-parsing-errors', 'repair-broken-csv-files'],
  },
  {
    title: 'Clean and check data',
    description: 'Strip duplicate or blank rows, standardise values, and inspect exports before upload.',
    slugs: ['how-to-clean-csv-data', 'remove-duplicates-csv', 'anonymize-csv-data', 'compare-two-csv-files', 'find-fuzzy-duplicates'],
  },
  {
    title: 'Merge, split, and reshape',
    description: 'Combine monthly exports, divide huge files, join on a matching column, or rotate tables.',
    slugs: ['merge-multiple-csv-files', 'merge-csv-different-headers', 'how-to-join-csv-files-by-column', 'split-large-csv-files', 'transpose-csv-data'],
  },
  {
    title: 'Excel and spreadsheets',
    description: 'Move sheets between CSV and Excel without losing dates, IDs, or leading zeros.',
    slugs: ['excel-changes-numbers', 'convert-excel-to-csv', 'csv-file-size-limits', 'csv-vs-xlsx-vs-txt', 'excel-vs-csv'],
  },
  {
    title: 'Databases and code',
    description: 'Get CSV spreadsheets ready for SQL, SQLite, pandas, JSON, NDJSON, and Parquet workflows.',
    slugs: ['import-csv-database', 'convert-csv-to-sqlite', 'generate-sql-insert-from-csv', 'prepare-csv-for-pandas', 'convert-csv-to-parquet'],
  },
  {
    title: 'Business imports',
    description: 'Tidy up files before importing into online stores, CRMs, accounting apps, and mailing lists.',
    slugs: ['shopify-product-csv', 'import-products-woocommerce', 'import-csv-to-salesforce', 'import-csv-to-hubspot', 'clean-email-lists'],
  },
];

// Profession-based entry points: readers self-identify with a job, not a format.
const personas = [
  {
    title: 'For data analysts',
    description: 'Get exports ready for Excel, pandas, or a database without writing throwaway scripts: check quality, sort out types and headers, and export clean tables.',
    links: [
      { label: 'Prepare CSV for Pandas', href: '/blog/prepare-csv-for-pandas' },
      { label: 'Profile data quality', href: '/tool/data-profiler' },
      { label: 'Detect column types', href: '/tool/type-detector' },
      { label: 'Find outliers in a metric', href: '/tool/outlier-detection' },
      { label: 'Correlation between columns', href: '/tool/correlation-analysis' },
    ],
  },
  {
    title: 'For marketers',
    description: 'Pull platform exports together, clean contact lists, and stop CRM uploads from failing right before a campaign goes out.',
    links: [
      { label: 'Merge Mailchimp exports', href: '/blog/merge-mailchimp-exports' },
      { label: 'Facebook lead reports', href: '/blog/facebook-lead-reports' },
      { label: 'Clean email lists', href: '/blog/clean-email-lists' },
      { label: 'Import to HubSpot', href: '/blog/import-csv-to-hubspot' },
      { label: 'Fix fuzzy duplicates', href: '/blog/find-fuzzy-duplicates' },
    ],
  },
  {
    title: 'For accountants',
    description: 'Turn bank CSV downloads and ledgers into neat QuickBooks, Xero, and Excel sheets without retyping numbers manually.',
    links: [
      { label: 'Import transactions to QuickBooks', href: '/blog/import-transactions-quickbooks' },
      { label: 'Standardise messy dates', href: '/tool/standardize-dates' },
      { label: 'Convert bank CSV to Excel', href: '/tool/csv-to-excel' },
      { label: 'Split a huge export', href: '/blog/split-large-csv-files' },
      { label: 'Excel changing your numbers?', href: '/blog/excel-changes-numbers' },
    ],
  },
];

export default function GuidesPage() {
  const posts = getAllPosts();

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-14 max-w-4xl">
          <p className="content-kicker">Data knowledge base</p>
          <h1 className="content-title">Guides that solve real data problems</h1>
          <p className="mt-5 max-w-3xl text-xl leading-relaxed text-muted">Start with the job in front of you. Each guide explains what can go wrong, how to choose a method, and how to check the result before you trust it.</p>
        </header>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => {
            const matches = group.slugs
              .map((slug) => posts.find((post) => post.slug === slug))
              .filter((post): post is NonNullable<typeof post> => Boolean(post));
            return (
              <section key={group.title} className="rounded-[1.5rem] border border-line bg-white p-7">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-ink">{group.title}</h2>
                <p className="mt-3 leading-7 text-muted">{group.description}</p>
                <ul className="mt-5 space-y-4">
                  {matches.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-accent hover:underline">{post.title}</Link>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{post.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-ink">Start from your job</h2>
          <p className="mt-2 max-w-3xl text-muted">The fastest route is the one that matches what you do all day. Each path chains guides and tools in the order you will actually need them.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {personas.map((persona) => (
              <section key={persona.title} className="rounded-[1.5rem] border border-line bg-white p-7">
                <h3 className="text-lg font-bold text-ink">{persona.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{persona.description}</p>
                <ul className="mt-4 space-y-2">
                  {persona.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-[1.75rem] bg-soft p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-ink">Ready to work on a file?</h2>
          <p className="mt-2 text-lg text-muted">Open a focused tool and process a browser-sized file locally on your device.</p>
          <Link href="/tools" className="content-button-primary mt-5 inline-flex">Browse all tools</Link>
        </div>
      </div>
    </main>
  );
}
