import { getArticleTopic } from '@/lib/article-config';
import { BlogPost } from '@/lib/blog';
import Link from 'next/link';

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
    <div className="mt-16 max-w-[46rem]">
      <h3 className="border-b-2 border-ink pb-2 text-sm font-semibold text-ink">Read next</h3>
      <ul>
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-line">
            <Link href={`/blog/${post.slug}`} className="group block py-4">
              <span className="block font-display text-[1.45rem] font-bold leading-[1.1] text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</span>
              <span className="mt-1 line-clamp-2 block text-[15px] leading-6 text-muted">{post.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
