import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';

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
  },
};

const groups = [
  {
    title: 'Fix a file that will not open',
    description: 'Find encoding, delimiter, quoting, and spreadsheet-import problems before changing the data.',
    slugs: ['diagnose-csv-file-errors', 'csv-wont-open-excel', 'fix-csv-encoding-issues', 'fix-csv-parsing-errors', 'repair-broken-csv-files'],
  },
  {
    title: 'Clean and check data',
    description: 'Remove duplicate or empty records, standardize values, and inspect a file before import.',
    slugs: ['how-to-clean-csv-data', 'remove-duplicates-csv', 'anonymize-csv-data', 'compare-two-csv-files', 'find-fuzzy-duplicates'],
  },
  {
    title: 'Merge, split, and reshape',
    description: 'Combine exports safely, divide large files, join on a key, or change the layout.',
    slugs: ['merge-multiple-csv-files', 'merge-csv-different-headers', 'how-to-join-csv-files-by-column', 'split-large-csv-files', 'transpose-csv-data'],
  },
  {
    title: 'Excel and spreadsheets',
    description: 'Move data between CSV and Excel without losing dates, identifiers, precision, or leading zeros.',
    slugs: ['excel-changes-numbers', 'convert-excel-to-csv', 'csv-file-size-limits', 'csv-vs-xlsx-vs-txt', 'excel-vs-csv'],
  },
  {
    title: 'Databases and code',
    description: 'Prepare CSV data for SQL, SQLite, Pandas, JSON, NDJSON, and Parquet workflows.',
    slugs: ['import-csv-database', 'convert-csv-to-sqlite', 'generate-sql-insert-from-csv', 'prepare-csv-for-pandas', 'convert-csv-to-parquet'],
  },
  {
    title: 'Business imports',
    description: 'Prepare exports for ecommerce stores, CRMs, accounting tools, and email platforms.',
    slugs: ['shopify-product-csv', 'import-products-woocommerce', 'import-csv-to-salesforce', 'import-csv-to-hubspot', 'clean-email-lists'],
  },
];

// Profession-based entry points: readers self-identify with a job, not a format.
const personas = [
  {
    title: 'For data analysts',
    description: 'Get exports ready for Excel, Pandas, or a database without writing scripts — profile quality, fix types and headers, then hand off clean files.',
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
    description: 'Combine platform exports, clean contact lists, and keep CRM imports from breaking — all before the campaign deadline.',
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
    description: 'Turn bank downloads and ledgers into import-ready files for QuickBooks, Xero, and Excel without retyping a single row.',
    links: [
      { label: 'Import transactions to QuickBooks', href: '/blog/import-transactions-quickbooks' },
      { label: 'Standardize messy dates', href: '/tool/standardize-dates' },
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
          <p className="mt-5 max-w-3xl text-xl leading-relaxed text-[#60716d]">Start with the job in front of you. Each guide explains what can go wrong, how to choose a method, and how to check the result before you trust it.</p>
        </header>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => {
            const matches = group.slugs
              .map((slug) => posts.find((post) => post.slug === slug))
              .filter((post): post is NonNullable<typeof post> => Boolean(post));
            return (
              <section key={group.title} className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">{group.title}</h2>
                <p className="mt-3 leading-7 text-[#60716d]">{group.description}</p>
                <ul className="mt-5 space-y-4">
                  {matches.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-[#2f7d57] hover:underline">{post.title}</Link>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#60716d]">{post.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Start from your job</h2>
          <p className="mt-2 max-w-3xl text-[#60716d]">The fastest route is the one that matches what you do all day. Each path chains guides and tools in the order you will actually need them.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {personas.map((persona) => (
              <section key={persona.title} className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7">
                <h3 className="text-lg font-bold text-[#10211f]">{persona.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#60716d]">{persona.description}</p>
                <ul className="mt-4 space-y-2">
                  {persona.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2f7d57] hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-[1.75rem] bg-[#dff2bd] p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Ready to work on a file?</h2>
          <p className="mt-2 text-lg text-[#51715a]">Open a focused tool and process a browser-sized file locally on your device.</p>
          <Link href="/" className="content-button-primary mt-5 inline-flex">Browse all tools</Link>
        </div>
      </div>
    </main>
  );
}
