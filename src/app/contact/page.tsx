import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact HappyCSV',
  description: 'Contact HappyCSV with product feedback, bug reports, and security questions.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Contact</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Help us make HappyCSV better</h1>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>For product feedback, reproducible bugs, and feature ideas, contact Chieyine Nelson on LinkedIn. Include your browser, operating system, tool name, and a small example with all sensitive values removed.</p>
          <p>For security reports, do not post private data or working exploit details publicly. Start with a concise private message so a safe reporting channel can be arranged.</p>
        </div>
        <a href="https://ng.linkedin.com/in/chieyine-nelson" target="_blank" rel="noreferrer" className="mt-8 inline-flex rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Contact Chieyine Nelson</a>
      </article>
    </main>
  );
}
