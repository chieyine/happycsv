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

        <div className="mt-12 rounded-[1.75rem] bg-[#dff2bd] p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Ready to work on a file?</h2>
          <p className="mt-2 text-lg text-[#51715a]">Open a focused tool and process a browser-sized file locally on your device.</p>
          <Link href="/" className="content-button-primary mt-5 inline-flex">Browse all tools</Link>
        </div>
      </div>
    </main>
  );
}
