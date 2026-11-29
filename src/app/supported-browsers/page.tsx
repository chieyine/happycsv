import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Supported Browsers | HappyCSV',
  description: 'Browser support and local memory requirements for running HappyCSV data tools cleanly.',
  alternates: { canonical: '/supported-browsers' },
};

export default function SupportedBrowsersPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Compatibility</p>
        <h1 className="content-title">Supported browsers</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>HappyCSV works cleanly in modern Chrome, Edge, Firefox, and Safari on Windows, macOS, Linux, Android, and iOS.</p>
          <p>JavaScript, Web Workers, and local Blob downloads need to be enabled. Heavier conversions such as Parquet WebAssembly, PDF text extraction, and image OCR also need WebAssembly support and enough free device RAM.</p>
          <p>Keep your browser up to date and stay within the 100 MB CSV / 20 MB complex document limits for smooth processing without crashes.</p>
        </div>
      </article>
    </main>
  );
}
