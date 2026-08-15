import { ImageResponse } from 'next/og';
import { getAllPosts, getPostBySlug } from '@/lib/blog';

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

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#f7faf6', color: '#10211f', padding: '72px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 700 }}>
        <div style={{ width: 58, height: 42, borderRadius: 12, background: '#2f7d57', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dff2bd', fontSize: 17 }}>CSV</div>
        <span>Happy<span style={{ color: '#2f7d57' }}>CSV</span></span>
      </div>
      <div style={{ display: 'flex', maxWidth: 1030, fontSize: title.length > 70 ? 54 : 66, lineHeight: 1.05, letterSpacing: '-2.5px', fontWeight: 700 }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '2px solid #dfe7e2', paddingTop: 28, fontSize: 24, color: '#51715a' }}>
        <span>Practical data guides</span><span>happycsv.com</span>
      </div>
    </div>,
    size,
  );
}
