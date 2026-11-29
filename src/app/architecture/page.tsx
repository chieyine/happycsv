import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Data Processing Architecture | HappyCSV',
  description: 'How HappyCSV processes spreadsheets locally using browser Web Workers, WebAssembly, and clear memory caps.',
  alternates: { canonical: '/architecture' },
};

export default function ArchitecturePage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">How processing works</p>
        <h1 className="content-title">Built to run inside your own browser</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>When you drop or paste data into a tool, your browser reads the bytes directly and passes the work to a background Web Worker. The worker builds a downloadable Blob locally; nothing is sent to a HappyCSV backend server.</p>
          <p>Excel workbooks, Parquet conversions, OCR, and large multi-file merges run inside dedicated worker threads so the page stays responsive. Because browser RAM still has real limits, CSV inputs cap at 100 MB (20 MB for complex formats like Excel, PDF, and Parquet) with live progress bars and clear error notes.</p>
          <p>Site analytics track aggregate pageviews, Web Vitals, and anonymous tool events only. File names, headers, passwords, and cell values never touch analytics.</p>
        </div>
      </article>
    </main>
  );
}
