import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Security and Privacy | HappyCSV',
  description: 'Understand how HappyCSV handles files, browser processing, limits, and security disclosures.',
  alternates: { canonical: '/security' },
};

export default function SecurityPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Security and privacy</p>
        <h1 className="content-title">Your files stay in your browser</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>HappyCSV tools are designed for local, client-side processing. The selected file is read by your browser and the result is generated on your device; the source file is not uploaded to HappyCSV.</p>
          <p>Browser memory and device capacity still matter. Individual files are limited to 100MB, and a warning is shown for larger jobs that may be demanding for a device.</p>
          <p>Third-party services are limited to site analytics and do not receive the file contents processed by the tools. Do not use a tool for regulated data unless your own privacy and compliance review approves the workflow.</p>
          <p>We welcome responsible reports about security issues. Please include the affected page, a minimal reproduction, and the impact, but do not send real sensitive files. Contact the author privately through the contact page before sharing exploit details.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/contact" className="content-button-primary">Contact the author</Link>
          <Link href="/privacy" className="content-button-secondary">Privacy policy</Link>
          <Link href="/architecture" className="content-button-secondary">How processing works</Link>
        </div>
      </article>
    </main>
  );
}
