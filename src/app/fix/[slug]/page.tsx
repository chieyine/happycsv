import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getProblemPage, PROBLEM_PAGES } from '@/lib/problem-pages';
import { getTool } from '@/lib/registry';
import { getPostBySlug } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import TrackedProblemToolLink from '@/components/TrackedProblemToolLink';

export function generateStaticParams() {
  return PROBLEM_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getProblemPage((await params).slug);
  if (!page) return {};
  const path = `/fix/${page.slug}/`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: { title: page.title, description: page.description, url: path, type: 'article', siteName: 'HappyCSV' },
    twitter: { card: 'summary', title: page.title, description: page.description },
  };
}

export default async function ProblemPageView({ params }: { params: Promise<{ slug: string }> }) {
  const page = getProblemPage((await params).slug);
  if (!page) notFound();
  const tool = getTool(page.toolSlug);
  if (!tool) notFound();
  const canonicalUrl = `https://happycsv.com/fix/${page.slug}/`;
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
    <main className="min-h-screen pb-24 pt-28">
      <article className="mx-auto max-w-4xl px-5 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-10 text-sm text-[#60716d]"><Link href="/" className="hover:text-[#2f7d57]">Workspace</Link> <span aria-hidden="true">/</span> <Link href="/fix" className="hover:text-[#2f7d57]">Error fixes</Link> <span aria-hidden="true">/</span> <span aria-current="page">{page.title}</span></nav>
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2f7d57]">{page.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.04] tracking-[-0.06em] text-[#10211f] sm:text-6xl">{page.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#60716d]">{page.description}</p>
          <div className="mt-8 flex flex-col gap-3 rounded-[1.5rem] border border-[#cfe5d3] bg-[#e9f5d9] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f7d57]">Use the matching tool</p><p className="mt-1 font-semibold text-[#10211f]">{tool.title}</p></div>
            <TrackedProblemToolLink problem={page.slug} toolSlug={tool.slug} toolTitle={tool.title} />
          </div>
        </header>

        <div className="mt-14 space-y-12 text-base leading-8 text-[#425752]">
          <section><h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#10211f]">What the error actually means</h2><p className="mt-4">{page.diagnosis}</p></section>
          <section><h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#10211f]">Likely causes</h2><ul className="mt-4 list-disc space-y-2 pl-6">{page.causes.map((cause) => <li key={cause}>{cause}</li>)}</ul></section>
          <section className="rounded-[1.5rem] border border-[#dfe7e2] bg-[#f8fbf9] p-6 md:p-8"><h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">{page.example.label}</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-rose-700">Problem</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-[#2b1919] p-4 text-sm leading-6 text-rose-100"><code>{page.example.bad}</code></pre></div><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2f7d57]">Correct pattern</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-[#10211f] p-4 text-sm leading-6 text-[#dfffb9]"><code>{page.example.good}</code></pre></div></div></section>
          <section><h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#10211f]">A safe repair workflow</h2><ol className="mt-5 space-y-4">{page.fixSteps.map((step, index) => <li key={step} className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10211f] text-sm font-bold text-[#b6ed76]">{index + 1}</span><span>{step}</span></li>)}</ol></section>
          <aside className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-6"><p className="font-semibold text-amber-950">A mistake to avoid</p><p className="mt-2 text-amber-900">{page.caution}</p></aside>
          <section><h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#10211f]">How to verify the result</h2><p className="mt-4">A file that downloads successfully is not automatically a correct file. Check the result at both the structural and business-data levels:</p><ul className="mt-4 space-y-3">{page.verify.map((item) => <li key={item} className="flex gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#2f7d57]" /><span>{item}</span></li>)}</ul></section>
          {page.relatedArticles.some((slug) => getPostBySlug(slug)) && <section className="border-t border-[#dfe7e2] pt-10"><h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Read the deeper guides</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{page.relatedArticles.map((slug) => { const post = getPostBySlug(slug); return post ? <Link key={slug} href={`/blog/${slug}`} className="rounded-xl border border-[#dfe7e2] p-5 transition hover:border-[#9acfb0]"><span className="font-semibold text-[#263b37]">{post.title}</span><span className="mt-2 block text-sm leading-6 text-[#60716d]">{post.description}</span></Link> : null; })}</div></section>}
          {page.sources?.length ? <section className="border-t border-[#dfe7e2] pt-10"><h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Official references</h2><p className="mt-3 text-sm leading-6 text-[#60716d]">Platform requirements and technical standards can change. These are the primary references used for this page.</p><ul className="mt-4 space-y-2">{page.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="font-semibold text-[#2f7d57] underline decoration-[#9acfb0] underline-offset-4 hover:text-[#10211f]">{source.title}</a></li>)}</ul></section> : null}
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
    </main>
  );
}
