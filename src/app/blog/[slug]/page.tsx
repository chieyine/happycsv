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
import { Children, isValidElement, ReactNode } from 'react';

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
  const imageUrl = 'https://happycsv.com/icon.png';

  return {
    title: `${post.title} | HappyCSV Blog`,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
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

  return (
    <main className="min-h-screen bg-white pt-32 pb-24 px-6">
      {/* JSON-LD Schema Markup */}
      <ArticleSchema post={post} slug={slug} />
      
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumbs */}
        <Breadcrumbs title={post.title} slug={slug} />
        
        <div className="grid lg:grid-cols-[1fr_280px] gap-12">
          {/* Main Content */}
          <article className="min-w-0">
            {/* Header */}
            <header className="mb-12">
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 mb-5">

                {post.readTime && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{post.readTime} min read</span>
                    </div>
                    <span className="text-slate-400">•</span>
                  </>
                )}
                <span>By <Link href="/authors/chieyine-nelson" className="text-emerald-700 hover:underline">{post.author}</Link></span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                {post.title}
              </h1>
              <p className="text-xl text-slate-600 leading-relaxed">
                {post.description}
              </p>
            </header>

            {/* Content */}
            <div className="prose prose-lg prose-slate max-w-none 
              prose-headings:font-bold prose-headings:scroll-mt-24
              prose-h1:text-3xl prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-a:text-emerald-600 hover:prose-a:text-emerald-500
              prose-a:no-underline hover:prose-a:underline
              prose-code:text-emerald-600 prose-code:bg-emerald-50 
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
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            {/* Related Articles */}
            <RelatedArticles currentPost={post} allPosts={allPosts} />

            {/* Footer / CTA */}
            <div className="mt-16 pt-10 border-t border-slate-200">
              <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-2xl p-8 md:p-10 text-center border border-emerald-100">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">
                  Need to handle CSV files?
                </h3>
                <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
                  HappyCSV is the free, secure way to merge, split, and clean your data — all in your browser.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href="/"
                    className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Try HappyCSV Tools
                  </Link>
                  <Link 
                    href="/blog"
                    className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-700 bg-white border-2 border-slate-300 hover:border-emerald-500 hover:text-emerald-600 rounded-xl transition-all"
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
