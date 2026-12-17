import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { ogCard } from '@/lib/og-card';
import { ImageResponse } from 'next/og';

export const alt = 'HappyCSV guide';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const title = post?.title ?? 'HappyCSV Guide';

  return new ImageResponse(ogCard({ title: title, kicker: 'Journal', foot: 'Practical data guides' }), size);
}
