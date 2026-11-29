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
  const imageUrl = `https://happycsv.com/blog/${slug}/opengraph-image`;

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
    <main className="min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      {/* JSON-LD Schema Markup */}
      <ArticleSchema post={post} slug={slug} />
      
      <div className="mx-auto max-w-[1440px]">
        {/* Breadcrumbs */}
        <Breadcrumbs title={post.title} slug={slug} />
        
        <div className="grid gap-12 lg:grid-cols-[1fr_280px]">
          {/* Main Content */}
          <article className="min-w-0">
            {/* Header */}
            <header className="mb-12 max-w-4xl">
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
              <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.065em] text-ink md:text-6xl">
                {post.title}
              </h1>
              <p className="mt-6 text-xl leading-8 text-muted">
                {post.description}
              </p>
            </header>

            {recommendedTool && (
              <aside className="mb-8 flex flex-col gap-4 rounded-2xl border border-line bg-soft p-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between" aria-label="Recommended HappyCSV tool">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">Try it locally: {recommendedTool.title}</p>
                  <p className="mt-1">{capabilities[recommendedTool.action]?.details || recommendedTool.description}</p>
                  <details className="mt-2"><summary className="cursor-pointer font-medium text-ink">Processing limits</summary><p className="mt-1">{PROCESSING_LIMITS}</p></details>
                </div>
                <Link
                  href={`/tool/${recommendedToolSlug}`}
                  className="content-button-primary inline-flex shrink-0 items-center justify-center whitespace-nowrap text-sm"
                >
                  Open {recommendedTool.title} →
                </Link>
              </aside>
            )}

            {/* Content */}
            <div className="prose prose-lg prose-slate max-w-none 
              prose-headings:font-bold prose-headings:scroll-mt-24
              prose-h1:text-3xl prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-a:text-accent hover:prose-a:text-ink
              prose-a:no-underline hover:prose-a:underline
              prose-code:text-accent prose-code:bg-soft
              prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
              prose-code:before:content-none prose-code:after:content-none
              prose-pre:bg-slate-900 prose-pre:text-slate-50
              prose-strong:text-slate-900 prose-strong:font-bold
              prose-ul:my-6 prose-ol:my-6
              prose-li:my-2
              prose-img:rounded-xl prose-img:shadow-md
              prose-pre:overflow-x-auto">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm, [remarkHeadingIds, headings]]}
                components={{
                  pre: ({ children, node: _node, ...props }) => {
                    const child = Children.toArray(children)[0];
                    if (isValidElement<{ className?: string }>(child) && child.props.className === 'language-happycsv-demo-delimiter') return <LiveDelimiterDemo />;
                    if (isValidElement<{ className?: string }>(child) && child.props.className === 'language-happycsv-demo-creator') return <LiveCsvCreator />;
                    return <pre {...props}>{children}</pre>;
                  },
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            {/* Related Articles */}
            <RelatedArticles currentPost={post} allPosts={allPosts} />

            {/* Footer / CTA */}
            <div className="mt-16 pt-10 border-t border-slate-200">
              <div className="rounded-[1.75rem] bg-soft p-8 text-center md:p-10">
                <h3 className="mb-4 text-2xl font-semibold tracking-[-0.04em] text-ink">
                  {recommendedTool ? `Use the ${recommendedTool.title}` : 'Continue with HappyCSV'}
                </h3>
                <p className="mx-auto mb-8 max-w-2xl text-lg text-muted">
                  {recommendedTool ? `${recommendedTool.description} Your file is processed locally in the browser.` : 'Choose a focused browser-based tool for the next step in your workflow.'}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href={recommendedToolSlug ? `/tool/${recommendedToolSlug}` : '/'}
                    className="content-button-primary inline-flex items-center justify-center px-8 py-4"
                  >
                    {recommendedTool ? `Open ${recommendedTool.title}` : 'Browse HappyCSV tools'}
                  </Link>
                  <Link 
                    href="/blog"
                    className="content-button-secondary inline-flex items-center justify-center px-8 py-4"
                  >
                    Back to Blog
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
