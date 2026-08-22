import { getPostBySlug, getAllPosts } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock } from 'lucide-react';
import { ArticleSchema } from '@/components/ArticleSchema';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { TableOfContents } from '@/components/TableOfContents';
import { RelatedArticles } from '@/components/RelatedArticles';
import { createHeadingIdGenerator } from '@/lib/headings';
import LiveDelimiterDemo from '@/components/blog/LiveDelimiterDemo';
import { Children, isValidElement, ReactNode } from 'react';
import { getArticleTool } from '@/lib/article-config';
import { getTool } from '@/lib/registry';

function nodeText(node: ReactNode): string {
  return Children.toArray(node).map((child) => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    return isValidElement<{ children?: ReactNode }>(child) ? nodeText(child.props.children) : '';
  }).join('');
}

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

  return {
    title: post.title,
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
  const nextHeadingId = createHeadingIdGenerator();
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
              <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-[#60716d]">

                {post.readTime && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{post.readTime} min read</span>
                    </div>
                    <span className="text-slate-400">•</span>
                  </>
                )}
                <span>By <Link href="/authors/chieyine-nelson" className="text-[#2f7d57] hover:underline">{post.author}</Link></span>
                <span className="text-slate-400">•</span>
                <span>Published {published}</span>
                {post.dateModified !== post.datePublished && <><span className="text-slate-400">•</span><span>Reviewed {modified}</span></>}
              </div>
              <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.065em] text-[#10211f] md:text-6xl">
                {post.title}
              </h1>
              <p className="mt-6 text-xl leading-8 text-[#60716d]">
                {post.description}
              </p>
            </header>

            {/* Content */}
            <div className="prose prose-lg prose-slate max-w-none 
              prose-headings:font-bold prose-headings:scroll-mt-24
              prose-h1:text-3xl prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-a:text-[#2f7d57] hover:prose-a:text-[#24433d]
              prose-a:no-underline hover:prose-a:underline
              prose-code:text-[#2f7d57] prose-code:bg-[#e6f3dc]
              prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
              prose-code:before:content-none prose-code:after:content-none
              prose-pre:bg-slate-900 prose-pre:text-slate-50
              prose-strong:text-slate-900 prose-strong:font-bold
              prose-ul:my-6 prose-ol:my-6
              prose-li:my-2
              prose-img:rounded-xl prose-img:shadow-md
              prose-pre:overflow-x-auto">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  h2: ({ children, ...props }) => {
                    const id = nextHeadingId(nodeText(children));
                    return <h2 id={id} {...props}>{children}</h2>;
                  },
                  h3: ({ children, ...props }) => {
                    const id = nextHeadingId(nodeText(children));
                    return <h3 id={id} {...props}>{children}</h3>;
                  },
                  // Fenced blocks tagged `happycsv-demo-delimiter` render as
                  // interactive widgets instead of code samples.
                  code: ({ className, children, ...props }) => {
                    if (className === 'language-happycsv-demo-delimiter') return <LiveDelimiterDemo />;
                    return <code className={className} {...props}>{children}</code>;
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
              <div className="rounded-[1.75rem] bg-[#dff2bd] p-8 text-center md:p-10">
                <h3 className="mb-4 text-2xl font-semibold tracking-[-0.04em] text-[#10211f]">
                  {recommendedTool ? `Use the ${recommendedTool.title}` : 'Continue with HappyCSV'}
                </h3>
                <p className="mx-auto mb-8 max-w-2xl text-lg text-[#51715a]">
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
            <TableOfContents content={post.content} />
          </aside>
        </div>
      </div>
    </main>
  );
}
