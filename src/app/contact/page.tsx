import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact HappyCSV',
  description: 'Contact HappyCSV with product feedback, bug reports, and security questions.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Contact</p>
        <h1 className="content-title">Help us make HappyCSV better</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>For product feedback, reproducible bugs, and feature ideas, contact Chieyine Nelson on LinkedIn. Include your browser, operating system, tool name, and a small example with all sensitive values removed.</p>
          <p>For security reports, do not post private data or working exploit details publicly. Start with a concise private message so a safe reporting channel can be arranged.</p>
        </div>
        <a href="https://ng.linkedin.com/in/chieyine-nelson" target="_blank" rel="noreferrer" className="content-button-primary mt-8 inline-flex">Contact Chieyine Nelson</a>
      </article>
    </main>
  );
}
