import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Security and Privacy | HappyCSV',
  description: 'Understand how HappyCSV handles files, browser processing, limits, and security disclosures.',
  alternates: { canonical: '/security' },
};

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Security and privacy</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Your files stay in your browser</h1>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>HappyCSV tools are designed for local, client-side processing. The selected file is read by your browser and the result is generated on your device; the source file is not uploaded to HappyCSV.</p>
          <p>Browser memory and device capacity still matter. Individual files are limited to 100MB, and a warning is shown for larger jobs that may be demanding for a device.</p>
          <p>Third-party services are limited to site analytics and do not receive the file contents processed by the tools. Do not use a tool for regulated data unless your own privacy and compliance review approves the workflow.</p>
          <p>We welcome responsible reports about security issues. Please include the affected page, a minimal reproduction, and the impact, but do not send real sensitive files. Contact the author privately through the contact page before sharing exploit details.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/contact" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Contact the author</Link>
          <Link href="/privacy" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">Privacy policy</Link>
          <Link href="/architecture" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">How processing works</Link>
        </div>
      </article>
    </main>
  );
}
