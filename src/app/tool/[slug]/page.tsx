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
import { ArrowRight } from 'lucide-react';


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
  const relatedTools = (seoContent?.relatedTools ?? []).map((relatedSlug) => getTool(relatedSlug)).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const relatedGuides = (seoContent?.relatedArticles ?? []).map((articleSlug) => getPostBySlug(articleSlug)).filter((post): post is NonNullable<typeof post> => Boolean(post));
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
      <header className="wrap pb-6 pt-8 sm:pb-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="hover:text-ink hover:underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/tools#category-${tool.category.replace(/[^a-z]/gi, "-")}`} className="hover:text-ink hover:underline">{tool.category}</Link></li>
            <li aria-hidden="true" className="sr-only">/</li>
            <li aria-current="page" className="sr-only">{seoContent?.h1Title || tool.title}</li>
          </ol>
        </nav>
        <h1 className="mt-3 max-w-[24ch] text-[clamp(2.2rem,4.6vw,3.6rem)] font-bold leading-[0.98] text-ink">
          {seoContent?.h1Title || tool.title}
        </h1>
        <p className="mt-3 max-w-[42rem] text-[17px] leading-7 text-muted">
          {seoContent?.metaDescription || tool.description}
        </p>
      </header>

      <ToolShellLoader tool={tool} nextTools={getNextTools(tool)} />

      {/* Reading column under the tool */}
      <div className="wrap mt-16 sm:mt-20">
        <div className="read-col space-y-14">
          {quickSteps.length > 0 && (
            <section aria-labelledby="how-to" className="seo-block">
              <h2 id="how-to" className="seo-heading">{howToName}</h2>
              {(seoContent?.bestFor || guidance?.bestFor) && (
                <p className="text-muted">{seoContent?.bestFor || guidance.bestFor}</p>
              )}
              {seoContent?.workflowContext && (
                <p className="border-l-2 border-signal pl-4 text-ink">{seoContent.workflowContext}</p>
              )}
              <ol className="step-list">
                {quickSteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </section>
          )}

          {seoContent?.whyPoints && (
            <section aria-labelledby="capabilities" className="seo-block">
              <h2 id="capabilities" className="seo-heading">What it handles</h2>
              <ul className="dot-list">
                {seoContent.whyPoints.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </section>
          )}

          {seoContent?.checklistItems && seoContent.checklistItems.length > 0 && (
            <section aria-labelledby="checklist" className="seo-block">
              <h2 id="checklist" className="seo-heading">{seoContent.checklistTitle || 'Before you export or import'}</h2>
              <ul className="dot-list">
                {seoContent.checklistItems.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}

          {seoContent?.commonPitfalls && seoContent.commonPitfalls.length > 0 && (
            <section aria-labelledby="pitfalls" className="seo-block">
              <h2 id="pitfalls" className="seo-heading">Common problems</h2>
              <dl className="space-y-5">
                {seoContent.commonPitfalls.map((pitfall) => (
                  <div key={pitfall.issue}>
                    <dt className="font-semibold text-ink">{pitfall.issue}</dt>
                    <dd className="mt-1 text-muted">{pitfall.fix}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {faqs.length > 0 && (
            <section aria-labelledby="faq" className="seo-block">
              <h2 id="faq" className="seo-heading">Questions people ask</h2>
              <div className="faq-list">
                {faqs.map((faq) => (
                  <details key={faq.question}>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {(relatedTools.length > 0 || relatedGuides.length > 0 || workflowPages.length > 0 || problemPages.length > 0) && (
            <section aria-labelledby="keep-going" className="seo-block">
              <h2 id="keep-going" className="seo-heading">Keep going</h2>
              <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                {relatedTools.length > 0 && (
                  <LinkGroup title="Related tools" links={relatedTools.map((t) => ({ href: `/tool/${t.slug}`, label: t.title }))} />
                )}
                {workflowPages.length > 0 && (
                  <LinkGroup title="Ready-made workflows" links={workflowPages.map((page) => ({ href: `/tool/${page.slug}`, label: page.seo.h1Title }))} />
                )}
                {problemPages.length > 0 && (
                  <LinkGroup title="Fix a specific error" links={problemPages.map((page) => ({ href: `/fix/${page.slug}`, label: page.title }))} />
                )}
                {relatedGuides.length > 0 && (
                  <LinkGroup title="Guides" links={relatedGuides.map((post) => ({ href: `/blog/${post.slug}`, label: post.title }))} />
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Enhanced Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": seoContent?.h1Title || tool.title,
            "url": canonicalUrl,
            "description": seoContent?.metaDescription || tool.description,
            "applicationCategory": "BusinessApplication",
            "applicationSubCategory": tool.category,
            "operatingSystem": "Web Browser",
            "browserRequirements": "Requires JavaScript and Web Workers in a modern browser.",
            "softwareVersion": "2.0",
            "isAccessibleForFree": true,
            "author": { "@id": "https://happycsv.com/authors/chieyine-nelson/#person" },
            "publisher": { "@id": "https://happycsv.com/#organization" },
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

function LinkGroup({ title, links }: { title: string; links: Array<{ href: string; label: string }> }) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href} className="border-t border-line first:border-t-0">
            <Link href={link.href} className="group flex min-h-[44px] items-center justify-between gap-3 py-2 text-[15px] text-ink">
              <span className="group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{link.label}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
