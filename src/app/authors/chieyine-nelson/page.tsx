import type { Metadata } from 'next';
import Link from 'next/link';
import { serializeJsonLd } from '@/lib/json-ld';

export const metadata: Metadata = {
  title: 'Chieyine Nelson | HappyCSV Author',
  description: 'Learn about Chieyine Nelson, the physician, full-stack software engineer, and AI/ML practitioner behind HappyCSV.',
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
        <p className="mt-5 text-xl font-medium text-[#425752]">Physician · Full-stack software engineer · AI and machine learning practitioner</p>
        <div className="content-copy mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>Chieyine Nelson is a medical doctor and full-stack software engineer who builds practical, privacy-conscious technology for working with real-world data.</p>
          <p>Chieyine’s work sits at the intersection of clinical practice, public health, software engineering, artificial intelligence, and machine learning. That perspective informs HappyCSV’s focus on clear workflows, reliable data transformations, and local-first processing for sensitive files.</p>
          <p>Chieyine writes and reviews HappyCSV guides with attention to implementation details: supported formats, browser limits, import behavior, data quality, and the risks of moving personal information between tools.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="https://ng.linkedin.com/in/chieyine-nelson" rel="me noreferrer" className="content-button-primary">LinkedIn profile</a>
          <Link href="/guides" className="content-button-secondary">Read the guides</Link>
        </div>
      </article>
    </main>
  );
}
