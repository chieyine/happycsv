import TrackedProblemToolLink from '@/components/TrackedProblemToolLink';
import { getPostBySlug } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import { getProblemPage, PROBLEM_PAGES } from '@/lib/problem-pages';
import { PROBLEM_PAGE_FAQS } from '@/lib/problem-page-faqs';
import { getTool } from '@/lib/registry';
import { ShieldCheck } from 'lucide-react';
import { pageTitle } from '@/lib/seo-title';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return PROBLEM_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getProblemPage((await params).slug);
  if (!page) return {};
  const path = `/fix/${page.slug}/`;
  const title = pageTitle(page.title);
  return {
    title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: { title: page.title, description: page.description, url: path, type: 'article', siteName: 'HappyCSV', images: [{ url: '/opengraph-image/', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }], },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: ['/opengraph-image/'] },
  };
}

export default async function ProblemPageView({ params }: { params: Promise<{ slug: string }> }) {
  const page = getProblemPage((await params).slug);
  if (!page) notFound();
  const tool = getTool(page.toolSlug);
  if (!tool) notFound();
  const canonicalUrl = `https://happycsv.com/fix/${page.slug}/`;
  const faqs = PROBLEM_PAGE_FAQS[page.slug] || [];
  const faqSchema = faqs.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) } : null;
  const howTo = {
    '@context': 'https://schema.org', '@type': 'HowTo', name: page.title, description: page.description,
    step: page.fixSteps.map((text, index) => ({ '@type': 'HowToStep', position: index + 1, name: `Step ${index + 1}`, text })),
  };
  const breadcrumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://happycsv.com/' },
      { '@type': 'ListItem', position: 2, name: 'Error fixes', item: 'https://happycsv.com/fix/' },
      { '@type': 'ListItem', position: 3, name: page.title, item: canonicalUrl },
    ],
  };

  return (
    <main className="min-h-screen pb-8 pt-24 sm:pt-28">
      <article className="wrap max-w-[52rem]">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted"><Link href="/" className="hover:text-ink hover:underline">Home</Link> <span aria-hidden="true">/</span> <Link href="/fix" className="hover:text-ink hover:underline">Error fixes</Link> <span aria-hidden="true">/</span> <span aria-current="page" className="text-ink">{page.eyebrow}</span></nav>
        <header>
          <h1 className="text-[clamp(2.5rem,6vw,4.4rem)] font-bold leading-[0.95] text-ink">{page.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">{page.description}</p>
          <div className="mt-8 flex flex-col gap-3 border-y border-line py-5 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm text-muted">Fix it with</p><p className="mt-1 font-semibold text-ink">{tool.title}</p></div>
            <TrackedProblemToolLink problem={page.slug} toolSlug={tool.slug} toolTitle={tool.title} />
          </div>
        </header>

        <div className="mt-14 space-y-14 text-[17px] leading-8 text-ink/85">
          <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">What the error actually means</h2><p className="mt-4">{page.diagnosis}</p></section>
          <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">Likely causes</h2><ul className="mt-4 list-disc space-y-2 pl-6">{page.causes.map((cause) => <li key={cause}>{cause}</li>)}</ul></section>
          <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">{page.example.label}</h2><div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2"><div><p className="mb-2 text-sm font-semibold text-red-700">Broken</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-ink"><code>{page.example.bad}</code></pre></div><div><p className="mb-2 text-sm font-semibold text-ok">Working</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-line bg-sunk p-4 text-sm leading-6 text-ink"><code>{page.example.good}</code></pre></div></div></section>
          <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">A safe repair workflow</h2><ol className="mt-5 space-y-4">{page.fixSteps.map((step, index) => <li key={step} className="flex gap-4"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink font-display text-lg font-bold text-ink">{index + 1}</span><span>{step}</span></li>)}</ol></section>
          <aside className="border-l-2 border-signal pl-5"><p className="font-semibold text-ink">A mistake to avoid</p><p className="mt-1">{page.caution}</p></aside>
          <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">How to double-check the output</h2><p className="mt-4">A CSV that saves without errors is not automatically ready to import. Check both file shape and real business fields before moving on:</p><ul className="mt-4 space-y-3">{page.verify.map((item) => <li key={item} className="flex gap-3"><ShieldCheck className="mt-1.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" /><span>{item}</span></li>)}</ul></section>
          {page.relatedArticles.some((slug) => getPostBySlug(slug)) && <section className="border-t border-line pt-10"><h2 className="text-[1.8rem] font-bold leading-none text-ink">Read the deeper guides</h2><div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">{page.relatedArticles.map((slug) => { const post = getPostBySlug(slug); return post ? <Link key={slug} href={`/blog/${slug}`} className="group block border-t border-line pt-4"><span className="font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</span><span className="mt-2 block text-sm leading-6 text-muted">{post.description}</span></Link> : null; })}</div></section>}
          {faqs.length > 0 && <section><h2 className="text-[2.1rem] font-bold leading-none text-ink">Questions people ask</h2><div className="mt-5 space-y-6">{faqs.map((faq) => <div key={faq.question} className="border-b border-line pb-6 last:border-0 last:pb-0"><h3 className="text-lg font-semibold text-ink">{faq.question}</h3><p className="mt-2">{faq.answer}</p></div>)}</div></section>}
          {page.sources?.length ? <section className="border-t border-line pt-10"><h2 className="text-[1.8rem] font-bold leading-none text-ink">Official references</h2><p className="mt-3 text-sm leading-6 text-muted">Platform requirements and technical standards can change. These are the primary references used for this page.</p><ul className="mt-4 space-y-2">{page.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="link">{source.title}</a></li>)}</ul></section> : null}
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }} />}
    </main>
  );
}
