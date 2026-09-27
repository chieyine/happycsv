import { getLandingPage, LANDING_PAGES } from '@/lib/landing-pages';
import { getTool, TOOLS } from '@/lib/registry';
import { getToolSEO } from '@/lib/seo-content';
import { ImageResponse } from 'next/og';

export const alt = 'HappyCSV browser tool';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return Array.from(new Set([...TOOLS.map((tool) => tool.slug), ...LANDING_PAGES.map((page) => page.slug)])).map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const landing = getLandingPage(slug);
  const tool = getTool(slug) ?? (landing ? getTool(landing.toolSlug) : null);
  const seo = landing?.seo ?? getToolSEO(slug);
  const title = seo?.h1Title ?? tool?.title ?? 'HappyCSV Tool';

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#e9f5d9', color: '#10211f', padding: '72px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 34, fontWeight: 700 }}><span>Happy<span style={{ color: '#2f7d57' }}>CSV</span></span><span style={{ fontSize: 21, color: '#51715a' }}>Browser workspace</span></div>
      <div style={{ display: 'flex', maxWidth: 1030, fontSize: title.length > 70 ? 52 : 64, lineHeight: 1.04, letterSpacing: '-2.5px', fontWeight: 700 }}>{title}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #cfe5d3', paddingTop: 28, fontSize: 23, color: '#51715a' }}><span>Local processing</span><span>No account required</span></div>
    </div>, size,
  );
}
