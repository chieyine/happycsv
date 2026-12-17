import ToolShellLoader from '@/components/ToolShellLoader';
import { getPostBySlug } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';
import { getLandingPage, getLandingPagesForTool, isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { getProblemPagesForTool } from '@/lib/problem-pages';
import { getTool, TOOLS } from '@/lib/registry';
import { getToolSEO } from '@/lib/seo-content';
import { getToolGuidance } from '@/lib/tool-guidance';
import { toolPageFaqs } from '@/lib/tool-faqs';
import { pageTitle } from '@/lib/seo-title';
import { getNextTools } from '@/lib/related-tools';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

function RelatedArticleCard({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post) return null;
  
  return (
    <Link 
      href={`/blog/${slug}`}
      className="group block border-t border-line pt-4"
    >
      <h3 className="mb-2 font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">
        {post.title}
      </h3>
      <p className="line-clamp-2 text-sm leading-6 text-muted">
        {post.description}
      </p>
      <p className="mt-2 text-sm font-medium text-accent">Read the guide</p>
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
      const title = pageTitle(seoContent?.seoTitle || seoContent?.h1Title || tool.seoTitle);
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
          images: [{ url: `/tool/${slug}/opengraph-image/`, width: 1200, height: 630, alt: title }],
        },
        twitter: { card: 'summary_large_image', title, description, images: [`/tool/${slug}/opengraph-image/`] },
      };
    }
  }
  
  if (!tool) return {};
  
  const title = pageTitle(seoContent?.seoTitle || tool.seoTitle);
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
      images: [{ url: `/tool/${slug}/opengraph-image/`, width: 1200, height: 630, alt: tool.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/tool/${slug}/opengraph-image/`],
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
  const guidance = getToolGuidance(tool.slug, tool.description);
  const faqs = toolPageFaqs(tool, seoContent?.faqs);
  const quickSteps = seoContent?.howToSteps?.length ? seoContent.howToSteps : guidance.workflow;
  const problemPages = getProblemPagesForTool(tool.slug);
  const workflowPages = getLandingPagesForTool(tool.slug).filter((page) => page.slug !== slug);
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://happycsv.com/' },
      { '@type': 'ListItem', position: 2, name: seoContent?.h1Title || tool.title, item: canonicalUrl },
    ],
  };

  const howToName = seoContent?.howToHeading || `How to use ${tool.title}`;
  const howToSchema = seoContent?.howToSteps?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: howToName,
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
    <main className="min-h-screen pb-8 pt-16">
      <header className="wrap pb-8 pt-8 sm:pb-10 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="hover:text-ink hover:underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/tools#category-${tool.category.replace(/[^a-z]/gi, "-")}`} className="hover:text-ink hover:underline">{tool.category}</Link></li>
            <li aria-hidden="true" className="sr-only">/</li>
            <li aria-current="page" className="sr-only">{seoContent?.h1Title || tool.title}</li>
          </ol>
        </nav>
        <h1 className="mt-4 max-w-[22ch] text-[clamp(2.4rem,5.5vw,4.4rem)] font-bold leading-[0.95] text-ink">
          {seoContent?.h1Title || tool.title}
        </h1>
        <p className="mt-4 max-w-[46rem] text-lg leading-8 text-muted">
          {seoContent?.metaDescription || tool.description}
        </p>
        {quickSteps.length > 0 && (
          <section aria-labelledby="quick-answer" className="mt-6 max-w-[46rem] border-l-2 border-ink pl-4">
            <h2 id="quick-answer" className="font-sans text-[15px] font-semibold text-ink">Quick answer</h2>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[15px] leading-6 text-muted marker:text-ink">
              {quickSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </section>
        )}
      </header>

      <ToolShellLoader tool={tool} nextTools={getNextTools(tool)} />

      {/* SEO CONTENT SECTIONS */}
      <div className="wrap mt-20 space-y-16 sm:mt-24">
        
        {/* HOW TO SECTION - For Featured Snippets */}
        {seoContent?.howToSteps && (
          <article className="seo-block">
            <h2 className="seo-heading">
              {howToName}
            </h2>
            {(seoContent?.bestFor || guidance?.bestFor) && (
              <p className="mb-4 text-base leading-7 text-muted">
                {seoContent?.bestFor || guidance.bestFor}
              </p>
            )}
            {seoContent?.workflowContext && (
              <p className="mb-6 border-l-2 border-signal pl-4 text-[15px] leading-7 text-ink">
                {seoContent.workflowContext}
              </p>
            )}
            <ol className="space-y-4 text-base leading-7 text-muted">
              {seoContent.howToSteps.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink font-display text-lg font-bold text-ink">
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
          <article className="seo-block">
            <h2 className="seo-heading">
              Key Capabilities
            </h2>
            <ul className="space-y-3 text-base leading-7 text-muted">
              {seoContent.whyPoints.map((point, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* CHECKLIST SECTION - Specific to workflow landing pages */}
        {seoContent?.checklistItems && seoContent.checklistItems.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">
              {seoContent.checklistTitle || 'Before you export or import'}
            </h2>
            <ul className="space-y-3 text-base leading-7 text-muted">
              {seoContent.checklistItems.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* COMMON PITFALLS & FIXES */}
        {seoContent?.commonPitfalls && seoContent.commonPitfalls.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">
              Common Issues and How to Avoid Them
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {seoContent.commonPitfalls.map((pitfall, index) => (
                <div key={index} className="border-t border-line pt-4">
                  <h3 className="font-semibold text-ink">{pitfall.issue}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{pitfall.fix}</p>
                </div>
              ))}
            </div>
          </article>
        )}

        {/* FAQ SECTION - Only rendered when tool has specific FAQs */}
        {faqs.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">
              Questions people ask
            </h2>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
              <div key={index} className="border-b border-line pb-6 last:border-0 last:pb-0">
                  <h3 className="mb-3 text-lg font-semibold text-ink">
                    {faq.question}
                  </h3>
                  <p className="leading-7 text-muted">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </article>
        )}

        {/* RELATED TOOLS - Internal Linking */}
        {seoContent?.relatedTools && seoContent.relatedTools.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">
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
                    className="group block border-t-2 border-ink pt-4"
                  >
                    <h3 className="mb-1 font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">
                      {relatedTool.title}
                    </h3>
                    <p className="text-sm leading-6 text-muted">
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
          <article className="seo-block">
            <h2 className="seo-heading">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {seoContent.relatedArticles.filter(articleSlug => Boolean(getPostBySlug(articleSlug))).map((articleSlug) => {
                return <RelatedArticleCard key={articleSlug} slug={articleSlug} />;
              })}
            </div>
          </article>
        )}

        {workflowPages.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">Popular platform &amp; workflow shortcuts</h2>
            <p className="mb-6 leading-7 text-muted">Jump into a tailored checklist and pitfall guide built around this tool.</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {workflowPages.map((page) => (
                <Link key={page.slug} href={`/tool/${page.slug}`} className="group block border-t border-line pt-4">
                  <h3 className="font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{page.seo.h1Title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{page.seo.metaDescription}</p>
                </Link>
              ))}
            </div>
          </article>
        )}

        {problemPages.length > 0 && (
          <article className="seo-block">
            <h2 className="seo-heading">Problems this tool can help diagnose</h2>
            <p className="mb-6 leading-7 text-muted">Use the symptom-specific walkthrough before changing a production file.</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {problemPages.map((page) => (
                <Link key={page.slug} href={`/fix/${page.slug}`} className="group block border-t border-line pt-4">
                  <h3 className="font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{page.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{page.description}</p>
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
      
      {/* FAQ Schema only when tool has unique FAQs */}
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": faqs.map(faq => ({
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
