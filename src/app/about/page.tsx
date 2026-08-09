import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About HappyCSV',
  description: 'Learn why HappyCSV builds private, browser-based tools for working with CSV and spreadsheet data.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">About HappyCSV</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Practical data tools that respect your privacy</h1>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>HappyCSV is built by <Link href="/authors/chieyine-nelson" className="text-emerald-700 underline">Chieyine Nelson</Link>, a medical doctor, full-stack software engineer, and AI/ML practitioner.</p>
          <p>It is a collection of focused tools for merging, cleaning, converting, analyzing, and exporting tabular data.</p>
          <p>Files are processed locally in your browser whenever a tool supports local processing. That means you can work with sensitive data without creating an upload account or sending the source file to a HappyCSV server.</p>
          <p>We publish clear limits and explain what each tool does so you can choose the right workflow before downloading a result.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Explore tools</Link>
          <Link href="/security" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">Read our security notes</Link>
        </div>
      </article>
    </main>
  );
}
