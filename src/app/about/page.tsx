import { getAllPosts } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import { PROBLEM_PAGES } from '@/lib/problem-pages';
import { TOOLS } from '@/lib/registry';
import { PROCESSING_LIMITS } from '@/lib/tools/spec';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About HappyCSV: Private Browser Tools for Data Files',
  description: 'Who builds HappyCSV, how its CSV, Excel and JSON tools keep files on your device, what they cannot do, and how the guides are kept accurate.',
  alternates: { canonical: '/about' },
};

const REPO = 'https://github.com/chieyine/happycsv';

export default function AboutPage() {
  const articleCount = getAllPosts().length;
  const facts: Array<[string, string]> = [
    [String(TOOLS.length), 'browser tools'],
    [String(PROBLEM_PAGES.length), 'error fixes'],
    [String(articleCount), 'guides and articles'],
    ['0', 'bytes of your data uploaded'],
  ];
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': 'https://happycsv.com/about/#page',
    url: 'https://happycsv.com/about/',
    name: 'About HappyCSV',
    about: { '@id': 'https://happycsv.com/#organization' },
    author: { '@id': 'https://happycsv.com/authors/chieyine-nelson/#person' },
  };

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutSchema) }} />
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">About HappyCSV</p>
        <h1 className="content-title max-w-3xl">Practical data tools that keep your files on your own machine</h1>
        <p className="content-lede mt-6 max-w-3xl">
          HappyCSV is a free set of tools for cleaning, converting, combining and checking CSV, Excel and JSON files. Every tool runs inside your web browser, so the file you work on never leaves your device.
        </p>

        <dl className="mt-10 grid grid-cols-2 border-t-2 border-ink sm:grid-cols-4">
          {facts.map(([value, label]) => (
            <div key={label} className="border-b border-line py-4 pr-4 sm:border-b-0">
              <dd className="tabular font-display text-[2.4rem] font-bold leading-none text-ink">{value}</dd>
              <dt className="mt-1 text-sm text-muted">{label}</dt>
            </div>
          ))}
        </dl>

        <div className="content-copy mt-4 max-w-3xl space-y-5">
          <h2>Who builds it</h2>
          <p>
            HappyCSV is built and written by <Link href="/authors/chieyine-nelson">Chieyine Nelson</Link>, a medical doctor, full-stack software engineer and AI/ML practitioner. Nearly every guide on the site is written by the same person who wrote the tool it describes, so the explanations match what the tools actually do.
          </p>
          <p>
            It started out of a simple frustration: too many small CSV and Excel jobs, like fixing an encoding, merging two exports or keeping leading zeros, pushed people into uploading confidential client lists or bank statements to unknown web servers.
          </p>

          <h2>How your files stay private</h2>
          <p>
            When you choose a file, your browser reads it straight into the memory of the open tab. Parsing, cleaning and converting run in a background Web Worker on your own machine, using JavaScript and WebAssembly. Scanned-page text recognition and PDF reading use engines that are served by HappyCSV itself and run in the tab too. The result is created in the tab and saved to your device.
          </p>
          <p>
            The site&apos;s security policy only lets pages connect back to HappyCSV itself, plus Vercel&apos;s anonymous visit and performance statistics, which never include file contents. There is no account, no sign-up and no upload queue. The <Link href="/architecture">architecture notes</Link> and <Link href="/security">security page</Link> go into more detail.
          </p>

          <h2>What it can and cannot do</h2>
          <p>
            Because the work happens on your device, there are honest limits: {PROCESSING_LIMITS.charAt(0).toLowerCase() + PROCESSING_LIMITS.slice(1)} Each tool page states what it can repair and what it cannot before you export anything, and every result can be previewed before you download it.
          </p>
          <p>
            HappyCSV is not a replacement for a database or a full spreadsheet app. It is meant for the jobs in between: getting a file into the right shape for Excel, a CRM, an accounting system or a script.
          </p>

          <h2>Open source</h2>
          <p>
            The complete source code is public on <a href={REPO} rel="noreferrer">GitHub</a>, so anyone can check that files are processed locally and see exactly how each tool behaves. Changes are listed in the <Link href="/changelog">changelog</Link>.
          </p>

          <h2>How the guides are kept accurate</h2>
          <p>
            The facts on each tool page, like accepted formats, output files and size limits, come from the same records the tool itself uses, so they cannot drift apart. The {PROBLEM_PAGES.length} error fixes show a broken and a corrected example and link to official format references where they exist. Articles show when they were last reviewed.
          </p>

          <h2>Get in touch</h2>
          <p>
            Found a file a tool gets wrong, or a guide that is out of date? <Link href="/contact">Send a message</Link>. A short, anonymised sample of the problem is the fastest way to get it fixed.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/tools" className="content-button-primary">Browse all tools</Link>
          <a href={REPO} rel="noreferrer" className="content-button-secondary">View the source code</a>
        </div>
      </article>
    </main>
  );
}
