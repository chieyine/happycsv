import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';
import { Metadata } from 'next';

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
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            The HappyCSV Blog
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Tutorials, guides, and tips to help you master your data.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <Link 
              key={post.slug} 
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all hover:border-emerald-400"
            >
              <div className="p-8">

                <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-emerald-600 transition-colors">
                  {post.title}
                </h2>
                <p className="text-slate-600 mb-4 line-clamp-3">
                  {post.description}
                </p>
                <div className="text-sm font-medium text-slate-500 group-hover:text-emerald-600 flex items-center gap-1">
                  Read Article 
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
