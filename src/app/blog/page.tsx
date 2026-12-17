import { ARTICLE_TOPICS } from '@/lib/article-config';
import { getAllPosts } from '@/lib/blog';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'HappyCSV Blog - CSV Tips, Tutorials & Guides',
  description: 'Practical guides on sorting out broken CSV files, fixing Excel encoding errors, converting formats, and cleaning exports locally.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'HappyCSV Blog - CSV Tips, Tutorials & Guides',
    description: 'Practical guides on sorting out broken CSV files, fixing Excel encoding errors, converting formats, and cleaning exports locally.',
    type: 'website',
    url: '/blog',
    siteName: 'HappyCSV',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  const groupedSlugs = new Set<string>(Object.values(ARTICLE_TOPICS).flatMap((topic) => topic.slugs));
  const otherPosts = posts.filter((post) => !groupedSlugs.has(post.slug));
  const topics = {
    ...ARTICLE_TOPICS,
    ...(otherPosts.length ? { more: { label: 'More guides and references', slugs: otherPosts.map((post) => post.slug) } } : {}),
  };

  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 max-w-3xl">
          <p className="content-kicker">The HappyCSV journal</p>
          <h1 className="content-title">Straight answers for messy data.</h1>
          <p className="mt-5 max-w-2xl text-xl leading-8 text-muted">
            Practical walkthroughs, debugging notes, and step-by-step guides written for real spreadsheet problems.
          </p>
        </div>

        <nav aria-label="Article topics" className="mb-12 flex flex-wrap gap-2">
          {Object.entries(topics).map(([key, topic]) => <a key={key} href={`#${key}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-accent hover:bg-soft">{topic.label}</a>)}
        </nav>

        <div className="space-y-16">
          {Object.entries(topics).map(([key, topic]) => {
            const topicPosts = topic.slugs.map((slug) => posts.find((post) => post.slug === slug)).filter((post): post is NonNullable<typeof post> => Boolean(post));
            if (!topicPosts.length) return null;
            return <section key={key} id={key} className="scroll-mt-28"><h2 className="mb-7 border-b border-line pb-4 text-3xl font-semibold tracking-[-0.05em] text-ink">{topic.label}</h2><div className="grid gap-8 md:grid-cols-2">{topicPosts.map((post) => (
            <Link 
              key={post.slug} 
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-[1.5rem] border border-line bg-white transition hover:-translate-y-1 hover:border-[#9acfb0] hover:shadow-xl"
            >
              <div className="p-7">

                <h3 className="mb-3 text-2xl font-semibold tracking-[-0.04em] text-ink transition-colors group-hover:text-accent">
                  {post.title}
                </h3>
                <p className="mb-5 line-clamp-3 leading-7 text-muted">
                  {post.description}
                </p>
                <div className="flex items-center gap-1 text-sm font-semibold text-accent">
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
