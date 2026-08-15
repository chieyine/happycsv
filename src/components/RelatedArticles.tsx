'use client';

import { BlogPost } from '@/lib/blog';
import Link from 'next/link';
import { getArticleTopic } from '@/lib/article-config';

export function RelatedArticles({ 
  currentPost, 
  allPosts 
}: { 
  currentPost: BlogPost; 
  allPosts: BlogPost[]; 
}) {
  const topic = getArticleTopic(currentPost.slug);
  if (topic) {
    const topicPosts = allPosts.filter((post) => post.slug !== currentPost.slug && getArticleTopic(post.slug) === topic).slice(0, 3);
    if (topicPosts.length) return <RelatedArticlesList posts={topicPosts} />;
  }

  // Fall back to shared keywords for uncategorized articles.
  const currentKeywords = (currentPost.keywords || '').toLowerCase().split(',').map(k => k.trim()).filter(k => k);
  
  if (currentKeywords.length === 0) {
    // If no keywords, show 3 most recent posts
    const recentPosts = allPosts
      .filter(post => post.slug !== currentPost.slug)
      .slice(0, 3);
    
    if (recentPosts.length === 0) return null;
    
    return <RelatedArticlesList posts={recentPosts} />;
  }
  
  const relatedPosts = allPosts
    .filter(post => post.slug !== currentPost.slug)
    .map(post => {
      const postKeywords = (post.keywords || '').toLowerCase().split(',').map(k => k.trim());
      const sharedKeywords = currentKeywords.filter(k => postKeywords.includes(k));
      return { post, relevance: sharedKeywords.length };
    })
    .filter(item => item.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 3)
    .map(item => item.post);

  if (relatedPosts.length === 0) {
    // Fallback to recent posts if no keyword matches
    const recentPosts = allPosts
      .filter(post => post.slug !== currentPost.slug)
      .slice(0, 3);
    
    return recentPosts.length > 0 ? <RelatedArticlesList posts={recentPosts} /> : null;
  }

  return <RelatedArticlesList posts={relatedPosts} />;
}

function RelatedArticlesList({ posts }: { posts: BlogPost[] }) {
  return (
    <div className="mt-16 pt-10 border-t border-slate-200">
      <h3 className="text-2xl font-bold text-slate-900 mb-6">Related Articles</h3>
      <div className="grid md:grid-cols-3 gap-6">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block p-6 bg-white border border-slate-200 rounded-xl hover:border-emerald-300 hover:shadow-md transition-all"
          >
            <h4 className="font-bold text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors line-clamp-2">
              {post.title}
            </h4>
            <p className="text-sm text-slate-600 line-clamp-2 mb-4">
              {post.description}
            </p>
            {post.readTime && (
              <div className="text-xs text-slate-500">
                {post.readTime} min read
              </div>
            )}
            <div className="mt-3 text-sm text-emerald-600 font-medium">
              Read More →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
