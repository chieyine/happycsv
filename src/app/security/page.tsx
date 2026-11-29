import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Security and Privacy | HappyCSV',
  description: 'How HappyCSV handles files inside your browser, enforces memory guardrails, escapes formula exports, and receives security reports.',
  alternates: { canonical: '/security' },
};

export default function SecurityPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Security and privacy</p>
        <h1 className="content-title">Your files stay inside your browser</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>Every tool on HappyCSV is built for local browser execution. Your browser reads the file on your machine and builds the output right there; nothing gets sent to a HappyCSV server.</p>
          <p>Because client memory has real bounds, CSV inputs cap at 100 MB (20 MB for complex formats like Excel, PDF, and Parquet), with explicit warnings on heavy jobs so tabs stay stable.</p>
          <p>Analytics services only see anonymous pageviews, performance timings, and aggregate tool completion counts—never your file contents. Still, if your organisation governs regulated records, run any local workflow past your internal compliance rules first.</p>
          <p>If you spot a bug or security concern, report it responsibly: share the affected tool route, a small synthetic reproduction, and the impact, without attaching live personal data.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/contact" className="content-button-primary">Contact the author</Link>
          <Link href="/privacy" className="content-button-secondary">Privacy policy</Link>
          <Link href="/architecture" className="content-button-secondary">How processing works</Link>
        </div>
      </article>
    </main>
  );
}
