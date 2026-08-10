import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Data Processing Architecture | HappyCSV',
  description: 'How HappyCSV processes files locally with browser code, workers, and explicit file limits.',
  alternates: { canonical: '/architecture' },
};

export default function ArchitecturePage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">How processing works</p>
        <h1 className="content-title">Local-first data processing</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>Your browser reads the selected file and sends work to a dedicated Web Worker where supported. The worker returns a generated Blob for download; the source file is not sent to a HappyCSV server.</p>
          <p>Excel parsing and other heavier operations run inside the worker to keep the interface responsive. Browser memory still matters, so tools enforce a 100MB per-file limit and show progress or errors when available.</p>
          <p>Analytics measure aggregate site usage. They are separate from the file-processing path and do not receive uploaded file contents.</p>
        </div>
      </article>
    </main>
  );
}
