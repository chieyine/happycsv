import { getLandingPage, LANDING_PAGES } from '@/lib/landing-pages';
import { getTool, TOOLS } from '@/lib/registry';
import { getToolSEO } from '@/lib/seo-content';
import { ogCard } from '@/lib/og-card';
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

  return new ImageResponse(ogCard({ title: title, kicker: 'Browser tool', foot: 'Runs in your browser. Nothing is uploaded.' }), size);
}
