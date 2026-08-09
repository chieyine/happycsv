import { getTool, TOOLS } from '@/lib/registry';
import { getLandingPage, isLandingPageIndexable, LANDING_PAGES } from '@/lib/landing-pages';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Metadata } from 'next';
import { getToolSEO } from '@/lib/seo-content';
import Link from 'next/link';
import { getPostBySlug } from '@/lib/blog';

const ToolShell = dynamic(() => import('@/components/ToolShell'), {
  ssr: false,
  loading: () => (
    <div className="mx-auto flex min-h-[520px] max-w-4xl items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-xl" role="status" aria-live="polite">
      <span className="text-sm font-medium text-slate-500">Preparing your private workspace…</span>
    </div>
  ),
});

function RelatedArticleCard({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post) return null;
  
  return (
    <Link 
      href={`/blog/${slug}`}
      className="group block p-5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-slate-50 hover:bg-white"
    >
      <h3 className="font-bold text-slate-800 mb-2 group-hover:text-emerald-600 transition-colors">
        {post.title}
      </h3>
      <p className="text-sm text-slate-600 line-clamp-2">
        {post.description}
      </p>
      <div className="mt-3 text-xs font-medium text-emerald-600 flex items-center gap-1">
        Read Guide <span className="group-hover:translate-x-1 transition-transform">→</span>
      </div>
    </Link>
  );
}

export async function generateStaticParams() {
  const toolSlugs = TOOLS.map((tool) => ({ slug: tool.slug }));
  const landingSlugs = LANDING_PAGES.map((page) => ({ slug: page.slug }));
  return [...toolSlugs, ...landingSlugs];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  // Check if it's a regular tool
  let tool = getTool(params.slug);
  let seoContent = getToolSEO(params.slug);

  // If not, check if it's a landing page
  if (!tool) {
    const landingPage = getLandingPage(params.slug);
    if (landingPage) {
      tool = getTool(landingPage.toolSlug);
      seoContent = landingPage.seo;
      if (!tool) return {};
      const title = seoContent?.h1Title || tool.seoTitle;
      const description = seoContent?.metaDescription || tool.description;
      const canonicalPath = `/tool/${params.slug}/`;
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
          images: [{ url: '/icon.png', width: 512, height: 512, alt: title }],
        },
        twitter: { card: 'summary_large_image', title, description, images: ['/icon.png'] },
      };
    }
  }
  
  if (!tool) return {};
  
  const title = seoContent?.h1Title || tool.seoTitle;
  const description = seoContent?.metaDescription || tool.description;
  const canonicalPath = `/tool/${params.slug}/`;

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
      images: [{ url: '/icon.png', width: 512, height: 512, alt: tool.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/icon.png'],
    },
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  // Check if it's a regular tool
  let tool = getTool(params.slug);
  let seoContent = getToolSEO(params.slug);

  // If not, check if it's a landing page
  if (!tool) {
    const landingPage = getLandingPage(params.slug);
    if (landingPage) {
      tool = getTool(landingPage.toolSlug);
      seoContent = landingPage.seo;
    }
  }
  
  if (!tool) notFound();

  const canonicalUrl = `https://happycsv.com/tool/${params.slug}/`;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://happycsv.com/' },
      { '@type': 'ListItem', position: 2, name: tool.category },
      { '@type': 'ListItem', position: 3, name: tool.title, item: canonicalUrl },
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
  const supportsCsv = Object.values(tool.accepts).some((extensions) => extensions.includes('.csv'));

  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <nav aria-label="Breadcrumb" className="max-w-4xl mx-auto mb-8 text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-emerald-600">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li>{tool.category}</li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-slate-700">{tool.title}</li>
        </ol>
      </nav>
      {/* H1 Title - SEO Optimized */}
      <div className="max-w-4xl mx-auto text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4 leading-tight">
          {seoContent?.h1Title || tool.title}
        </h1>
        <p className="text-slate-600 text-lg md:text-xl max-w-3xl mx-auto">
          {seoContent?.metaDescription || tool.description}
        </p>
        {supportsCsv && (
          <a
            href="/samples/sample.csv"
            download="happycsv-sample.csv"
            className="mt-5 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
          >
            Download a sample CSV to try this tool
          </a>
        )}
      </div>

      {/* THE TOOL - Above the Fold */}
      <ToolShell tool={tool} />

      {/* SEO CONTENT SECTIONS */}
      <div className="max-w-4xl mx-auto mt-20 space-y-12">
        
        {/* HOW TO SECTION - For Featured Snippets */}
        {seoContent?.howToSteps && (
          <article className="bg-white p-8 md:p-10 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
              How to {tool.title}
            </h2>
            <ol className="space-y-4 text-lg text-slate-700">
              {seoContent.howToSteps.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold">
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
          <article className="bg-white p-8 md:p-10 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
              Why Use This Tool?
            </h2>
            <ul className="space-y-3 text-lg text-slate-700">
              {seoContent.whyPoints.map((point, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-emerald-500 flex-shrink-0">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* FAQ SECTION - Schema-ready */}
        {seoContent?.faqs && (
          <article className="bg-white p-8 md:p-10 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {seoContent.faqs.map((faq, index) => (
                <div key={index} className="border-b border-slate-200 last:border-0 pb-6 last:pb-0">
                  <h3 className="text-xl font-bold text-slate-800 mb-3">
                    {faq.question}
                  </h3>
                  <p className="text-slate-700 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </article>
        )}

        {/* RELATED TOOLS - Internal Linking */}
        {seoContent?.relatedTools && seoContent.relatedTools.length > 0 && (
          <article className="bg-gradient-to-br from-emerald-50 to-blue-50 p-8 md:p-10 rounded-xl border border-emerald-100">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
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
                    className="bg-white p-4 rounded-lg border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all"
                  >
                    <h3 className="font-bold text-slate-800 mb-1">
                      {relatedTool.title}
                    </h3>
                    <p className="text-sm text-slate-600">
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
          <article className="bg-white p-8 md:p-10 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {seoContent.relatedArticles.filter(articleSlug => Boolean(getPostBySlug(articleSlug))).map((articleSlug) => {
                // We need to get the article title. Since this is a server component, we can import from lib/blog
                // But we need to make sure we can import it.
                // Let's assume we can import getPostBySlug.
                // If not, we might need to store titles in seo-content.ts as well.
                // For now, let's try to import.
                return <RelatedArticleCard key={articleSlug} slug={articleSlug} />;
              })}
            </div>
          </article>
        )}
      </div>

      {/* Enhanced Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {howToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
        />
      )}
      
      {/* FAQ Schema for Rich Snippets */}
      {seoContent?.faqs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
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
