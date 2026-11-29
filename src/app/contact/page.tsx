import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact HappyCSV',
  description: 'Reach out to Chieyine Nelson with product suggestions, reproducible bug reports, and security notes for HappyCSV.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Contact</p>
        <h1 className="content-title">Help us sharpen HappyCSV</h1>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>For feature requests, bug reports, or workflow questions, message Chieyine Nelson directly on LinkedIn. Tell us your browser, operating system, the tool name, and share a tiny scrubbed example with sensitive values removed.</p>
          <p>If you are flagging a security concern, never post exploit scripts or real customer files in public threads—send a short private note first so we can sort it out quietly.</p>
        </div>
        <a href="https://ng.linkedin.com/in/chieyine-nelson" target="_blank" rel="noreferrer" className="content-button-primary mt-8 inline-flex">Message Chieyine Nelson</a>
      </article>
    </main>
  );
}
