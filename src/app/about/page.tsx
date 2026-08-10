import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About HappyCSV',
  description: 'Learn why HappyCSV builds private, browser-based tools for working with CSV and spreadsheet data.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">About HappyCSV</p>
        <h1 className="content-title max-w-3xl">Practical data tools that respect your privacy</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>HappyCSV is built by <Link href="/authors/chieyine-nelson" className="text-emerald-700 underline">Chieyine Nelson</Link>, a medical doctor, full-stack software engineer, and AI/ML practitioner.</p>
          <p>It is a collection of focused tools for merging, cleaning, converting, analyzing, and exporting tabular data.</p>
          <p>Files are processed locally in your browser whenever a tool supports local processing. That means you can work with sensitive data without creating an upload account or sending the source file to a HappyCSV server.</p>
          <p>We publish clear limits and explain what each tool does so you can choose the right workflow before downloading a result.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="content-button-primary">Explore tools</Link>
          <Link href="/security" className="content-button-secondary">Read our security notes</Link>
        </div>
      </article>
    </main>
  );
}
