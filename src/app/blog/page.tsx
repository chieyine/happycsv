import { ARTICLE_TOPICS } from '@/lib/article-config';
import { getAllPosts } from '@/lib/blog';
import { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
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
    images: [{ url: '/opengraph-image/', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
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
    <main className="pb-8 pt-16">
      <PageHeader
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Journal' }]}
        title="Straight answers for messy data."
        lede="Walkthroughs, debugging notes and step-by-step guides for real spreadsheet problems."
      >
        <nav aria-label="Article topics" className="mt-8 flex flex-wrap gap-2">
          {Object.entries(topics).map(([key, topic]) => <a key={key} href={`#${key}`} className="inline-flex min-h-[40px] items-center rounded-lg border border-line px-3.5 text-[15px] font-medium text-ink transition-colors hover:border-ink/40">{topic.label}</a>)}
        </nav>
      </PageHeader>

      <div className="wrap mt-14 space-y-16">
        {Object.entries(topics).map(([key, topic]) => {
          const topicPosts = topic.slugs.map((slug) => posts.find((post) => post.slug === slug)).filter((post): post is NonNullable<typeof post> => Boolean(post));
          if (!topicPosts.length) return null;
          return (
            <section key={key} id={key} aria-labelledby={`topic-${key}`} className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2.3fr)] lg:gap-12">
              <div className="border-t-2 border-ink pt-4">
                <h2 id={`topic-${key}`} className="text-[2rem] font-bold leading-none text-ink">{topic.label}</h2>
                <p className="mt-2 text-sm text-muted">{topicPosts.length} {topicPosts.length === 1 ? 'article' : 'articles'}</p>
              </div>
              <ul className="border-t border-line">
                {topicPosts.map((post) => (
                  <li key={post.slug} className="border-b border-line">
                    <Link href={`/blog/${post.slug}`} className="group grid grid-cols-1 gap-1 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
                      <span className="min-w-0">
                        <span className="block font-display text-[1.6rem] font-bold leading-[1.05] text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</span>
                        <span className="mt-2 line-clamp-2 block max-w-[46rem] text-[15px] leading-6 text-muted">{post.description}</span>
                      </span>
                      {post.readTime && <span className="text-sm text-muted sm:pt-1.5">{post.readTime} min read</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
