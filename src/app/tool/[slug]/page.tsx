import { getTool, TOOLS } from '@/lib/registry';
import { getLandingPage, isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getToolSEO } from '@/lib/seo-content';
import Link from 'next/link';
import { getPostBySlug } from '@/lib/blog';
import ToolShellLoader from '@/components/ToolShellLoader';
import { serializeJsonLd } from '@/lib/json-ld';
import { getToolGuidance } from '@/lib/tool-guidance';
import { getProblemPagesForTool } from '@/lib/problem-pages';

function RelatedArticleCard({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post) return null;
  
  return (
    <Link 
      href={`/blog/${slug}`}
      className="group block rounded-xl border border-[#dfe7e2] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#9acfb0] hover:shadow-md"
    >
      <h3 className="mb-2 font-semibold text-[#263b37] transition-colors group-hover:text-[#2f7d57]">
        {post.title}
      </h3>
      <p className="line-clamp-2 text-sm leading-6 text-[#60716d]">
        {post.description}
      </p>
      <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#2f7d57]">
        Read Guide <span className="group-hover:translate-x-1 transition-transform">→</span>
      </div>
    </Link>
  );
}

export async function generateStaticParams() {
  return Array.from(new Set([...TOOLS.map((tool) => tool.slug), ...LANDING_PAGES.map((page) => page.slug)]))
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  // Check if it's a regular tool
  let tool = getTool(slug);
  let seoContent = getToolSEO(slug);

  // If not, check if it's a landing page
  if (!tool) {
    const landingPage = getLandingPage(slug);
    if (landingPage) {
      tool = getTool(landingPage.toolSlug);
      seoContent = landingPage.seo;
      if (!tool) return {};
      const title = seoContent?.h1Title || tool.seoTitle;
      const description = seoContent?.metaDescription || tool.description;
      const canonicalPath = `/tool/${slug}/`;
      return {
        title,
        description,
        alternates: { canonical: canonicalPath },
        robots: { index: isLandingPageIndexable(landingPage), follow: true },
        openGraph: {
          title,
          description,
          type: 'website',
          url: canonicalPath,
          siteName: 'HappyCSV',
          locale: 'en_US',
          images: [{ url: `/tool/${slug}/opengraph-image`, width: 1200, height: 630, alt: title }],
        },
        twitter: { card: 'summary_large_image', title, description, images: [`/tool/${slug}/opengraph-image`] },
      };
    }
  }
  
  if (!tool) return {};
  
  const title = seoContent?.h1Title || tool.seoTitle;
  const description = seoContent?.metaDescription || tool.description;
  const canonicalPath = `/tool/${slug}/`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalPath,
      siteName: 'HappyCSV',
      locale: 'en_US',
      images: [{ url: `/tool/${slug}/opengraph-image`, width: 1200, height: 630, alt: tool.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/tool/${slug}/opengraph-image`],
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Check if it's a regular tool
  let tool = getTool(slug);
  let seoContent = getToolSEO(slug);

  // If not, check if it's a landing page
  if (!tool) {
    const landingPage = getLandingPage(slug);
    if (landingPage) {
      tool = getTool(landingPage.toolSlug);
      seoContent = landingPage.seo;
    }
  }
  
  if (!tool) notFound();

  const canonicalUrl = `https://happycsv.com/tool/${slug}/`;
  const guidance = getToolGuidance(slug, tool.description);
  const problemPages = getProblemPagesForTool(tool.slug);
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://happycsv.com/' },
      { '@type': 'ListItem', position: 2, name: tool.title, item: canonicalUrl },
    ],
  };

  const howToSchema = seoContent?.howToSteps?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: `How to ${tool.title}`,
        description: seoContent.metaDescription,
        step: seoContent.howToSteps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: `Step ${index + 1}`,
          text: step,
        })),
      }
    : null;

  return (
    <main className="min-h-screen pb-24 pt-28">
      <nav aria-label="Breadcrumb" className="mx-auto mb-8 max-w-[1440px] px-5 text-sm text-slate-500 sm:px-8 lg:px-12">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="font-medium transition hover:text-[#2f7d57]">Workspace</Link></li>
          <li aria-hidden="true">/</li>
          <li>{tool.category}</li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-[#263b37]">{tool.title}</li>
        </ol>
      </nav>
      {/* H1 Title - SEO Optimized */}
      <div className="mx-auto mb-10 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#2f7d57]">{tool.category} · browser workspace</p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-[1.02] tracking-[-0.065em] text-[#10211f] sm:text-6xl">
          {seoContent?.h1Title || tool.title}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-[#60716d]">
          {seoContent?.metaDescription || tool.description}
        </p>
      </div>

      {guidance && (
        <section aria-labelledby="quick-start-heading" className="mx-auto mb-10 max-w-[1440px] rounded-[2rem] border border-[#cfe5d3] bg-[#e9f5d9] p-6 text-left md:p-10 lg:mx-12">
          <div className="grid gap-8 md:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#2f7d57]">Quick start</p>
              <h2 id="quick-start-heading" className="text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Built for {guidance.bestFor.toLowerCase().replace(/\.$/, '')}.</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#51715a]">Everything runs in your browser, so you can test the workflow with sample data when available before using production files.</p>
              <p className="mt-4 text-sm font-semibold text-[#2f7d57]">Output: <span className="font-normal text-[#51715a]">{guidance.output}</span></p>
            </div>
            <ol className="space-y-3" aria-label="Quick start steps">
              {guidance.workflow.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm text-slate-700">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#10211f] text-xs font-bold text-[#b6ed76]">{index + 1}</span>
                  <span className="pt-1 text-[#263b37]">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* THE TOOL - Above the Fold */}
      <ToolShellLoader tool={tool} />

      {/* SEO CONTENT SECTIONS */}
      <div className="mx-auto mt-24 max-w-4xl space-y-10 px-5 sm:px-8 lg:px-0">
        
        {/* HOW TO SECTION - For Featured Snippets */}
        {seoContent?.howToSteps && (
          <article className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7 md:p-10">
            <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#10211f] md:text-3xl">
              How to {tool.title}
            </h2>
            <ol className="space-y-4 text-base leading-7 text-[#425752]">
              {seoContent.howToSteps.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f3dc] font-bold text-[#2f7d57]">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </article>
        )}

        {/* WHY USE THIS TOOL */}
        {seoContent?.whyPoints && (
          <article className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7 md:p-10">
            <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#10211f] md:text-3xl">
              Why Use This Tool?
            </h2>
            <ul className="space-y-3 text-base leading-7 text-[#425752]">
              {seoContent.whyPoints.map((point, index) => (
                <li key={index} className="flex gap-3">
                  <span className="shrink-0 text-[#2f7d57]">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* FAQ SECTION - Schema-ready */}
        {seoContent?.faqs && (
          <article className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7 md:p-10">
            <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#10211f] md:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {seoContent.faqs.map((faq, index) => (
              <div key={index} className="border-b border-[#dfe7e2] pb-6 last:border-0 last:pb-0">
                  <h3 className="mb-3 text-lg font-semibold text-[#263b37]">
                    {faq.question}
                  </h3>
                  <p className="leading-7 text-[#60716d]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </article>
        )}

        {/* RELATED TOOLS - Internal Linking */}
        {seoContent?.relatedTools && seoContent.relatedTools.length > 0 && (
          <article className="rounded-[1.5rem] border border-[#cfe5d3] bg-[#e9f5d9] p-7 md:p-10">
            <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">
              Related Tools
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {seoContent.relatedTools.map((relatedSlug) => {
                const relatedTool = getTool(relatedSlug);
                if (!relatedTool) return null;
                return (
                  <Link
                    key={relatedSlug}
                    href={`/tool/${relatedSlug}`}
                    className="rounded-xl border border-white/80 bg-white/80 p-4 transition hover:-translate-y-0.5 hover:border-[#9acfb0] hover:bg-white"
                  >
                    <h3 className="mb-1 font-semibold text-[#263b37]">
                      {relatedTool.title}
                    </h3>
                    <p className="text-sm leading-6 text-[#60716d]">
                      {relatedTool.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </article>
        )}

        {/* RELATED ARTICLES - Cross Linking */}
        {seoContent?.relatedArticles && seoContent.relatedArticles.some(articleSlug => Boolean(getPostBySlug(articleSlug))) && (
          <article className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7 md:p-10">
            <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {seoContent.relatedArticles.filter(articleSlug => Boolean(getPostBySlug(articleSlug))).map((articleSlug) => {
                return <RelatedArticleCard key={articleSlug} slug={articleSlug} />;
              })}
            </div>
          </article>
        )}

        {problemPages.length > 0 && (
          <article className="rounded-[1.5rem] border border-[#dfe7e2] bg-white p-7 md:p-10">
            <h2 className="mb-2 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">Problems this tool can help diagnose</h2>
            <p className="mb-6 leading-7 text-[#60716d]">Use the symptom-specific walkthrough before changing a production file.</p>
            <div className="grid gap-4 md:grid-cols-2">
              {problemPages.map((page) => (
                <Link key={page.slug} href={`/fix/${page.slug}`} className="rounded-xl border border-[#dfe7e2] p-5 transition hover:-translate-y-0.5 hover:border-[#9acfb0]">
                  <h3 className="font-semibold text-[#263b37]">{page.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#60716d]">{page.description}</p>
                </Link>
              ))}
            </div>
          </article>
        )}
      </div>

      {/* Enhanced Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": tool.title,
            "url": canonicalUrl,
            "description": seoContent?.metaDescription || tool.description,
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "Web Browser",
            "isAccessibleForFree": true,
            "featureList": seoContent?.whyPoints || [],
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          })
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      {howToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(howToSchema) }}
        />
      )}
      
      {/* FAQ Schema for Rich Snippets */}
      {seoContent?.faqs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": seoContent.faqs.map(faq => ({
                "@type": "Question",
                "name": faq.question,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": faq.answer
                }
              }))
            })
          }}
        />
      )}
    </main>
  );
}
