import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Supported Browsers | HappyCSV',
  description: 'Browser support and device requirements for HappyCSV local data tools.',
  alternates: { canonical: '/supported-browsers' },
};

export default function SupportedBrowsersPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Compatibility</p>
        <h1 className="content-title">Supported browsers</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>HappyCSV works best in current versions of Chrome, Edge, Firefox, and Safari on desktop and modern mobile devices.</p>
          <p>JavaScript, Web Workers, Blob downloads, and sufficient device memory are required. PDF and image tools may require additional browser capabilities.</p>
          <p>For reliable processing, use an up-to-date browser and keep individual files below the displayed 100MB limit. Older browsers may not support every conversion.</p>
        </div>
      </article>
    </main>
  );
}
