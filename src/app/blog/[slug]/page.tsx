import { ArticleSchema } from '@/components/ArticleSchema';
import LiveCsvCreator from '@/components/blog/LiveCsvCreator';
import LiveDelimiterDemo from '@/components/blog/LiveDelimiterDemo';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { RelatedArticles } from '@/components/RelatedArticles';
import { TableOfContents } from '@/components/TableOfContents';
import { getArticleTool } from '@/lib/article-config';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { extractMarkdownHeadings, remarkHeadingIds } from '@/lib/headings';
import { getTool } from '@/lib/registry';
import { capabilities, PROCESSING_LIMITS } from '@/lib/tools/spec';
import { Clock } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Children, isValidElement } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  
  if (!post) return {};

  const url = `https://happycsv.com/blog/${slug}/`;
  const imageUrl = `https://happycsv.com/blog/${slug}/opengraph-image/`;

  const title = /HappyCSV/i.test(post.title) ? post.title : `${post.title} | HappyCSV`;

  return {
    title,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified,
      authors: [post.author],
      url,
      images: [{ 
        url: imageUrl, 
        width: 1200,
        height: 630,
        alt: post.title
      }],
      siteName: 'HappyCSV',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [imageUrl],
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const allPosts = getAllPosts();

  if (!post) notFound();
  const headings = extractMarkdownHeadings(post.content);
  const published = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.datePublished));
  const modified = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.dateModified));
  const recommendedToolSlug = getArticleTool(slug);
  const recommendedTool = recommendedToolSlug ? getTool(recommendedToolSlug) : null;

  return (
    <main className="min-h-screen pb-8 pt-24 sm:pt-28">
      {/* JSON-LD Schema Markup */}
      <ArticleSchema post={post} slug={slug} />
      
      <div className="wrap">
        {/* Breadcrumbs */}
        <Breadcrumbs title={post.title} slug={slug} />
        
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-20">
          {/* Main Content */}
          <article className="min-w-0">
            {/* Header */}
            <header className="mb-12 max-w-[46rem] border-b border-line pb-10">
              <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-muted">

                {post.readTime && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{post.readTime} min read</span>
                    </div>
                    <span className="text-slate-400">•</span>
                  </>
                )}
                <span>By <Link href="/authors/chieyine-nelson" className="text-accent hover:underline">{post.author}</Link></span>
                <span className="text-slate-400">•</span>
                <span>Published {published}</span>
                {post.dateModified !== post.datePublished && <><span className="text-slate-400">•</span><span>Reviewed {modified}</span></>}
              </div>
              <h1 className="text-[clamp(2.6rem,6vw,4.6rem)] font-bold leading-[0.95] text-ink">
                {post.title}
              </h1>
              <p className="mt-6 text-xl leading-8 text-muted">
                {post.description}
              </p>
            </header>

            {recommendedTool && (
              <aside className="mb-10 flex max-w-[46rem] flex-col gap-4 border-l-2 border-signal pl-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between" aria-label="Recommended HappyCSV tool">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">Try it locally: {recommendedTool.title}</p>
                  <p className="mt-1">{capabilities[recommendedTool.action]?.details || recommendedTool.description}</p>
                  <details className="mt-2"><summary className="cursor-pointer font-medium text-ink">Processing limits</summary><p className="mt-1">{PROCESSING_LIMITS}</p></details>
                </div>
                <Link
                  href={`/tool/${recommendedToolSlug}`}
                  className="btn-ink shrink-0 whitespace-nowrap"
                >
                  Open {recommendedTool.title} →
                </Link>
              </aside>
            )}

            {/* Content */}
            <div className="prose-ledger prose prose-lg max-w-[46rem]">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm, [remarkHeadingIds, headings]]}
                components={{
                  pre: ({ children, node: _node, ...props }) => {
                    const child = Children.toArray(children)[0];
                    if (isValidElement<{ className?: string }>(child) && child.props.className === 'language-happycsv-demo-delimiter') return <LiveDelimiterDemo />;
                    if (isValidElement<{ className?: string }>(child) && child.props.className === 'language-happycsv-demo-creator') return <LiveCsvCreator />;
                    return <pre {...props} tabIndex={0}>{children}</pre>;
                  },
                  table: ({ children, node: _node, ...props }) => <table {...props} tabIndex={0}>{children}</table>,
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            {/* Related Articles */}
            <RelatedArticles currentPost={post} allPosts={allPosts} />

            {/* Footer / CTA */}
            <div className="mt-16 max-w-[46rem] border-t-2 border-ink pt-8">
              <div>
                <h3 className="mb-3 font-display text-[2rem] font-bold leading-none text-ink">
                  {recommendedTool ? `Use the ${recommendedTool.title}` : 'Continue with HappyCSV'}
                </h3>
                <p className="mb-6 text-lg leading-8 text-muted">
                  {recommendedTool ? `${recommendedTool.description} Your file is processed locally in the browser.` : 'Choose a focused browser-based tool for the next step in your workflow.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link 
                    href={recommendedToolSlug ? `/tool/${recommendedToolSlug}` : '/'}
                    className="btn-ink"
                  >
                    {recommendedTool ? `Open ${recommendedTool.title}` : 'Browse HappyCSV tools'}
                  </Link>
                  <Link 
                    href="/blog"
                    className="btn-line"
                  >
                    All articles
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* Sidebar - Table of Contents */}
          <aside>
            <TableOfContents headings={headings} />
          </aside>
        </div>
      </div>
    </main>
  );
}
