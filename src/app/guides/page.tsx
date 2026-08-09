import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'CSV Guides and Workflows | HappyCSV',
  description: 'Practical guides for cleaning, converting, splitting, merging, and troubleshooting CSV data.',
  alternates: { canonical: '/guides' },
  openGraph: {
    title: 'CSV Guides and Workflows | HappyCSV',
    description: 'Practical guides for cleaning, converting, splitting, merging, and troubleshooting CSV data.',
    type: 'website',
    url: '/guides',
    siteName: 'HappyCSV',
  },
};

const groups = [
  { title: 'Clean and repair data', terms: ['clean', 'duplicate', 'encoding', 'repair', 'whitespace'] },
  { title: 'Convert and export', terms: ['convert', 'json', 'excel', 'xml', 'yaml', 'markdown'] },
  { title: 'Merge, split, and compare', terms: ['merge', 'split', 'compare', 'combine'] },
];

export default function GuidesPage() {
  const posts = getAllPosts();

  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <div className="max-w-5xl mx-auto">
        <header className="max-w-3xl mb-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">CSV knowledge base</p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold text-slate-900">Guides that solve real data problems</h1>
          <p className="mt-5 text-xl leading-relaxed text-slate-600">Use these practical workflows to clean messy exports, move data between formats, and prepare files for spreadsheets, CRMs, and databases.</p>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          {groups.map((group) => {
            const matches = posts.filter((post) => {
              const haystack = `${post.title} ${post.description} ${post.keywords || ''}`.toLowerCase();
              return group.terms.some((term) => haystack.includes(term));
            }).slice(0, 6);
            return (
              <section key={group.title} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-2xl font-bold text-slate-900">{group.title}</h2>
                <ul className="mt-5 space-y-4">
                  {matches.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-emerald-700 hover:text-emerald-900 hover:underline">{post.title}</Link>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{post.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="mt-12 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-blue-50 p-8">
          <h2 className="text-2xl font-bold text-slate-900">Ready to work on a file?</h2>
          <p className="mt-2 text-lg text-slate-700">Open a focused tool and process a browser-sized CSV locally on your device.</p>
          <Link href="/" className="mt-5 inline-flex rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Browse all tools</Link>
        </div>
      </div>
    </main>
  );
}
