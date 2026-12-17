import { getAllPosts } from '@/lib/blog';
import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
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
    images: [{ url: '/opengraph-image/', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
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
    <main className="pb-8 pt-16">
      <PageHeader
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Guides' }]}
        title="Guides that solve real data problems."
        lede="Start with the job in front of you. Each guide explains what can go wrong, how to choose a method and how to check the result before you trust it."
      />

      <div className="wrap mt-14 space-y-16">
        <div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => {
            const matches = group.slugs
              .map((slug) => posts.find((post) => post.slug === slug))
              .filter((post): post is NonNullable<typeof post> => Boolean(post));
            return (
              <section key={group.title} className="min-w-0 border-t-2 border-ink pt-4">
                <h2 className="text-[1.9rem] font-bold leading-none text-ink">{group.title}</h2>
                <p className="mt-2 text-[15px] leading-6 text-muted">{group.description}</p>
                <ul className="mt-4">
                  {matches.map((post) => (
                    <li key={post.slug} className="border-t border-line py-3">
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-ink hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">{post.title}</Link>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{post.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section aria-labelledby="by-job" className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2.3fr)] lg:gap-12">
          <div className="border-t-2 border-ink pt-4">
            <h2 id="by-job" className="text-[2rem] font-bold leading-none text-ink">Start from your job</h2>
            <p className="mt-2 text-[15px] leading-6 text-muted">Each path chains guides and tools in the order you will actually need them.</p>
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-8 border-t border-line pt-5 md:grid-cols-3">
            {personas.map((persona) => (
              <section key={persona.title} className="min-w-0">
                <h3 className="text-lg font-semibold text-ink">{persona.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{persona.description}</p>
                <ul className="mt-3 space-y-1.5">
                  {persona.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-[15px] font-medium text-accent hover:underline">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-lg text-ink">Ready to work on a file? Every tool runs locally on your device.</p>
          <Link href="/tools" className="btn-ink">Browse all tools</Link>
        </div>
      </div>
    </main>
  );
}
