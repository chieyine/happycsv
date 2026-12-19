import TrackedProblemToolLink from '@/components/TrackedProblemToolLink';
import { getPostBySlug } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import { getProblemPage, PROBLEM_PAGES } from '@/lib/problem-pages';
import { PROBLEM_PAGE_FAQS } from '@/lib/problem-page-faqs';
import { getTool } from '@/lib/registry';
import { ArrowRight, ShieldCheck } from 'lucide-react';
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
  const title = pageTitle(page.seoTitle ?? page.title);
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

  const guides = page.relatedArticles.map((slug) => getPostBySlug(slug)).filter((post): post is NonNullable<typeof post> => Boolean(post));

  return (
    <main className="min-h-screen pb-8 pt-16">
      <article className="wrap pt-8 sm:pt-10">
        <div className="read-col">
          <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/" className="hover:text-ink hover:underline">Home</Link> <span aria-hidden="true">/</span> <Link href="/fix" className="hover:text-ink hover:underline">Error fixes</Link> <span aria-hidden="true">/</span> <span aria-current="page">{page.eyebrow}</span></nav>
          <header className="mt-3">
            <h1 className="text-[clamp(2.2rem,4.6vw,3.6rem)] font-bold leading-[0.98] text-ink">{page.title}</h1>
            <p className="mt-3 text-[17px] leading-7 text-muted">{page.description}</p>
            <div className="mt-6 flex flex-col gap-3 rounded-xl bg-sunk p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-muted">Fix it with <span className="font-semibold text-ink">{tool.title}</span>, right in your browser.</p>
              <TrackedProblemToolLink problem={page.slug} toolSlug={tool.slug} toolTitle={tool.title} />
            </div>
          </header>

          <div className="mt-12 space-y-12">
            <section className="seo-block"><h2 className="seo-heading">What the error actually means</h2><p className="text-ink/85">{page.diagnosis}</p></section>
            <section className="seo-block"><h2 className="seo-heading">Likely causes</h2><ul className="dot-list">{page.causes.map((cause) => <li key={cause}>{cause}</li>)}</ul></section>
            <section className="seo-block"><h2 className="seo-heading">{page.example.label}</h2><div className="grid grid-cols-1 gap-4 md:grid-cols-2"><div><p className="mb-2 text-sm font-semibold text-red-700">Broken</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-ink"><code>{page.example.bad}</code></pre></div><div><p className="mb-2 text-sm font-semibold text-ok">Working</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-line bg-sunk p-4 text-sm leading-6 text-ink"><code>{page.example.good}</code></pre></div></div></section>
            <section className="seo-block">
              <h2 className="seo-heading">A safe repair workflow</h2>
              <ol className="step-list">{page.fixSteps.map((step) => <li key={step}>{step}</li>)}</ol>
              <aside className="border-l-2 border-signal pl-4"><p className="font-semibold text-ink">A mistake to avoid</p><p className="mt-1 text-muted">{page.caution}</p></aside>
            </section>
            <section className="seo-block"><h2 className="seo-heading">How to double-check the output</h2><p className="text-muted">A CSV that saves without errors is not automatically ready to import. Check both file shape and real business fields before moving on:</p><ul className="space-y-2.5 text-ink/85">{page.verify.map((item) => <li key={item} className="flex gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" /><span>{item}</span></li>)}</ul></section>
            {faqs.length > 0 && <section className="seo-block"><h2 className="seo-heading">Questions people ask</h2><div className="faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>}
            {guides.length > 0 && <section className="seo-block"><h2 className="seo-heading">Read the deeper guides</h2><ul>{guides.map((post) => <li key={post.slug} className="border-t border-line first:border-t-0"><Link href={`/blog/${post.slug}`} className="group flex min-h-[44px] items-center justify-between gap-3 py-2 text-[15px] text-ink"><span className="group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" /></Link></li>)}</ul></section>}
            {page.sources?.length ? <section className="seo-block"><h2 className="seo-heading">Official references</h2><p className="text-sm leading-6 text-muted">Platform requirements and technical standards can change. These are the primary references used for this page.</p><ul className="space-y-2 text-[15px]">{page.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="link">{source.title}</a></li>)}</ul></section> : null}
          </div>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }} />}
    </main>
  );
}
