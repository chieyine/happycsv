import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About HappyCSV',
  description: 'Why HappyCSV builds fast, private browser tools for sorting out everyday CSV, Excel, and JSON files without uploads.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">About HappyCSV</p>
        <h1 className="content-title max-w-3xl">Practical data tools that keep your files on your own machine</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>HappyCSV is built by <Link href="/authors/chieyine-nelson" className="text-emerald-700 underline">Chieyine Nelson</Link>, a medical doctor, full-stack software engineer, and AI/ML practitioner.</p>
          <p>The platform started out of simple frustration: too many simple CSV and Excel jobs forced people to upload confidential client sheets or bank statements onto random web servers just to fix encoding, merge exports, or keep leading zeros intact.</p>
          <p>Everything in HappyCSV runs right inside your browser using JavaScript Web Workers and WebAssembly. That means your source spreadsheets stay on your device, with no sign-up walls or hidden upload queues.</p>
          <p>We also state clear file limits up front and explain exactly what each tool can and cannot repair before you export anything.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/tools" className="content-button-primary">Browse all tools</Link>
          <Link href="/security" className="content-button-secondary">Read our security notes</Link>
        </div>
      </article>
    </main>
  );
}
