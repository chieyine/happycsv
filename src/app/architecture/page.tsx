import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Data Processing Architecture | HappyCSV',
  description: 'How HappyCSV processes files locally with browser code, workers, and explicit file limits.',
  alternates: { canonical: '/architecture' },
};

export default function ArchitecturePage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">How processing works</p>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Local-first data processing</h1>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-700">
          <p>Your browser reads the selected file and sends work to a dedicated Web Worker where supported. The worker returns a generated Blob for download; the source file is not sent to a HappyCSV server.</p>
          <p>Excel parsing and other heavier operations run inside the worker to keep the interface responsive. Browser memory still matters, so tools enforce a 100MB per-file limit and show progress or errors when available.</p>
          <p>Analytics measure aggregate site usage. They are separate from the file-processing path and do not receive uploaded file contents.</p>
        </div>
      </article>
    </main>
  );
}
