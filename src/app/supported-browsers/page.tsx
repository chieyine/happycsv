import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Supported Browsers | HappyCSV',
  description: 'Browser support and device requirements for HappyCSV local data tools.',
  alternates: { canonical: '/supported-browsers' },
};

export default function SupportedBrowsersPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Compatibility</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Supported browsers</h1>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>HappyCSV works best in current versions of Chrome, Edge, Firefox, and Safari on desktop and modern mobile devices.</p>
          <p>JavaScript, Web Workers, Blob downloads, and sufficient device memory are required. PDF and image tools may require additional browser capabilities.</p>
          <p>For reliable processing, use an up-to-date browser and keep individual files below the displayed 100MB limit. Older browsers may not support every conversion.</p>
        </div>
      </article>
    </main>
  );
}
