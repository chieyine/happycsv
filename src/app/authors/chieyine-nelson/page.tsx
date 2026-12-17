import { getAllPosts } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS } from '@/lib/registry';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Chieyine Nelson, Author and Builder of HappyCSV',
  description: 'Chieyine Nelson is the medical doctor, full-stack software engineer and AI/ML practitioner who builds HappyCSV and writes its data guides.',
  alternates: { canonical: '/authors/chieyine-nelson' },
};

const AUTHOR = 'Chieyine Nelson';
const PROFILES: Array<[string, string]> = [
  ['LinkedIn', 'https://ng.linkedin.com/in/chieyine-nelson'],
  ['GitHub', 'https://github.com/chieyine'],
  ['HappyCSV source code', 'https://github.com/chieyine/happycsv'],
];

export default function ChieyineNelsonPage() {
  const posts = getAllPosts()
    .filter((post) => post.author === AUTHOR)
    .sort((a, b) => b.dateModified.localeCompare(a.dateModified));
  const recent = posts.slice(0, 8);
  const formatDate = (value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': 'https://happycsv.com/authors/chieyine-nelson/',
    url: 'https://happycsv.com/authors/chieyine-nelson/',
    mainEntity: {
      '@type': 'Person',
      '@id': 'https://happycsv.com/authors/chieyine-nelson/#person',
      name: AUTHOR,
      url: 'https://happycsv.com/authors/chieyine-nelson/',
      jobTitle: 'Physician, Full-Stack Software Engineer, and AI/ML Practitioner',
      worksFor: { '@id': 'https://happycsv.com/#organization' },
      sameAs: [
        'https://ng.linkedin.com/in/chieyine-nelson',
        'https://github.com/chieyine',
        'https://privitest.com',
        'https://ifela.org',
      ],
      knowsAbout: [
        'Full-stack software engineering',
        'Artificial intelligence',
        'Machine learning',
        'Public health',
        'Data processing and privacy',
        'CSV and spreadsheet file formats',
      ],
    },
  };

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }} />
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Author profile</p>
        <h1 className="content-title">Chieyine Nelson</h1>
        <p className="mt-5 text-xl font-medium text-muted">Physician · Full-stack software engineer · AI and machine learning practitioner</p>

        <div className="content-copy mt-8 max-w-3xl space-y-5">
          <p>
            Chieyine Nelson is a medical doctor and full-stack software engineer who builds practical, privacy-respecting tools for everyday data files. Chieyine designed and built HappyCSV, including all {TOOLS.length} of its browser tools, and writes its guides and {PROBLEM_PAGES.length} error fixes.
          </p>
          <p>
            Working across clinical medicine, public health, software engineering and machine learning made one thing clear early on: sending sensitive files to third-party servers just to fix a header, sort dates or split an export is a risk nobody needs to take. HappyCSV is built so that it never has to happen.
          </p>

          <h2>How the writing is checked</h2>
          <p>
            Every guide and tool workflow on HappyCSV is written and verified directly against real browser limits, Excel quirks, delimiter edge cases and practical data hygiene. The facts on each tool page, like formats, outputs and limits, are generated from the same records the tool itself runs on. Each article shows when it was last reviewed, and the full source code is public so any claim about how a tool works can be checked.
          </p>

          {recent.length > 0 && (
            <>
              <h2>Recently updated articles</h2>
              <p>{posts.length} articles on HappyCSV are written by Chieyine. The most recently reviewed:</p>
            </>
          )}
        </div>

        {recent.length > 0 && (
          <ul className="mt-6 max-w-3xl border-t border-line">
            {recent.map((post) => (
              <li key={post.slug} className="border-b border-line">
                <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <span className="font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</span>
                  <span className="shrink-0 text-sm text-muted">Reviewed {formatDate(post.dateModified)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="content-copy mt-10 max-w-3xl">
          <h2>Elsewhere</h2>
        </div>
        <ul className="mt-4 flex flex-wrap gap-3">
          {PROFILES.map(([label, href]) => (
            <li key={href}><a href={href} rel="me noreferrer" className="content-button-secondary">{label}</a></li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/blog" className="content-button-primary">Read the journal</Link>
          <Link href="/about" className="content-button-secondary">About HappyCSV</Link>
        </div>
      </article>
    </main>
  );
}
