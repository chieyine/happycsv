import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';
import { Metadata } from 'next';
import { ARTICLE_TOPICS } from '@/lib/article-config';

export const metadata: Metadata = {
  title: 'HappyCSV Blog - CSV Tips, Tutorials & Guides',
  description: 'Learn how to handle CSV files, fix encoding issues, convert formats, and automate your data workflows.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'HappyCSV Blog - CSV Tips, Tutorials & Guides',
    description: 'Learn how to handle CSV files, fix encoding issues, convert formats, and automate your data workflows.',
    type: 'website',
    url: '/blog',
    siteName: 'HappyCSV',
  },
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 max-w-3xl">
          <p className="content-kicker">The HappyCSV journal</p>
          <h1 className="content-title">Useful answers for messy data.</h1>
          <p className="mt-5 max-w-2xl text-xl leading-8 text-[#60716d]">
            Tutorials, guides, and practical workflows to help you move data with confidence.
          </p>
        </div>

        <nav aria-label="Article topics" className="mb-12 flex flex-wrap gap-2">
          {Object.entries(ARTICLE_TOPICS).map(([key, topic]) => <a key={key} href={`#${key}`} className="rounded-full border border-[#cfe5d3] bg-white px-4 py-2 text-sm font-semibold text-[#2f7d57] hover:bg-[#eef8ed]">{topic.label}</a>)}
        </nav>

        <div className="space-y-16">
          {Object.entries(ARTICLE_TOPICS).map(([key, topic]) => {
            const topicPosts = topic.slugs.map((slug) => posts.find((post) => post.slug === slug)).filter((post): post is NonNullable<typeof post> => Boolean(post));
            if (!topicPosts.length) return null;
            return <section key={key} id={key} className="scroll-mt-28"><h2 className="mb-7 border-b border-[#dfe7e2] pb-4 text-3xl font-semibold tracking-[-0.05em] text-[#10211f]">{topic.label}</h2><div className="grid gap-8 md:grid-cols-2">{topicPosts.map((post) => (
            <Link 
              key={post.slug} 
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-[1.5rem] border border-[#dfe7e2] bg-white transition hover:-translate-y-1 hover:border-[#9acfb0] hover:shadow-xl"
            >
              <div className="p-7">

                <h2 className="mb-3 text-2xl font-semibold tracking-[-0.04em] text-[#10211f] transition-colors group-hover:text-[#2f7d57]">
                  {post.title}
                </h2>
                <p className="mb-5 line-clamp-3 leading-7 text-[#60716d]">
                  {post.description}
                </p>
                <div className="flex items-center gap-1 text-sm font-semibold text-[#2f7d57]">
                  Read article
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}</div></section>;
          })}
        </div>
      </div>
    </main>
  );
}
