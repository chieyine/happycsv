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
  { title: 'Clean and repair data', terms: ['clean', 'duplicate', 'encoding', 'repair', 'whitespace'] },
  { title: 'Convert and export', terms: ['convert', 'json', 'excel', 'xml', 'yaml', 'markdown'] },
  { title: 'Merge, split, and compare', terms: ['merge', 'split', 'compare', 'combine'] },
];

export default function GuidesPage() {
  const posts = getAllPosts();

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <header className="max-w-3xl mb-14">
          <p className="content-kicker">Data knowledge base</p>
          <h1 className="content-title">Guides that solve real data problems</h1>
          <p className="mt-5 text-xl leading-relaxed text-[#60716d]">Use these practical workflows to clean messy exports, move data between formats, and prepare files for spreadsheets, CRMs, and databases.</p>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          {groups.map((group) => {
            const matches = posts.filter((post) => {
              const haystack = `${post.title} ${post.description} ${post.keywords || ''}`.toLowerCase();
              return group.terms.some((term) => haystack.includes(term));
            }).slice(0, 6);
            return (
              <section key={group.title} className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">{group.title}</h2>
                <ul className="mt-5 space-y-4">
                  {matches.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="font-semibold text-[#2f7d57] hover:underline">{post.title}</Link>
                      <p className="mt-1 text-sm leading-relaxed text-[#60716d]">{post.description}</p>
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
