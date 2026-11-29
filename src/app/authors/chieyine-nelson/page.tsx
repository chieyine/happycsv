import { serializeJsonLd } from '@/lib/json-ld';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Chieyine Nelson | HappyCSV Author',
  description: 'About Chieyine Nelson, the medical doctor, full-stack software engineer, and AI/ML practitioner who built HappyCSV.',
  alternates: { canonical: '/authors/chieyine-nelson' },
};

export default function ChieyineNelsonPage() {
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://happycsv.com/authors/chieyine-nelson/#person',
    name: 'Chieyine Nelson',
    url: 'https://happycsv.com/authors/chieyine-nelson/',
    jobTitle: 'Physician, Full-Stack Software Engineer, and AI/ML Practitioner',
    sameAs: [
      'https://ng.linkedin.com/in/chieyine-nelson',
      'https://privitest.com',
      'https://ifela.org',
    ],
    knowsAbout: [
      'Full-stack software engineering',
      'Artificial intelligence',
      'Machine learning',
      'Public health',
      'Data processing and privacy',
    ],
  };

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }} />
      <article className="content-article mx-auto max-w-4xl">
        <p className="content-kicker">Author profile</p>
        <h1 className="content-title">Chieyine Nelson</h1>
        <p className="mt-5 text-xl font-medium text-muted">Physician · Full-stack software engineer · AI and machine learning practitioner</p>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>Chieyine Nelson is a medical doctor and full-stack software engineer building down-to-earth, privacy-respecting tools for real everyday datasets.</p>
          <p>Working across clinical medicine, public health, software engineering, and machine learning makes one lesson clear early on: moving sensitive files onto third-party servers just to clean headers, sort dates, or split exports is an unnecessary risk.</p>
          <p>Every guide and tool workflow on HappyCSV is written and verified directly against real browser limits, Excel quirks, delimiter edge cases, and practical data hygiene.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="https://ng.linkedin.com/in/chieyine-nelson" rel="me noreferrer" className="content-button-primary">LinkedIn profile</a>
          <Link href="/guides" className="content-button-secondary">Read the guides</Link>
        </div>
      </article>
    </main>
  );
}
