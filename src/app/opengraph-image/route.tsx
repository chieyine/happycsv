import { OG_SIZE, ogCard } from '@/lib/og-card';
import { ImageResponse } from 'next/og';

// A route handler rather than the opengraph-image file convention: the convention
// makes Next inject `/opengraph-image?<hash>` into every page without its own image,
// and that slashless URL costs a 308 redirect under trailingSlash. The layout's
// explicit `/opengraph-image/` is used instead.

export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(ogCard({ title: 'Fix, convert and check spreadsheets in your browser.', kicker: 'CSV · Excel · JSON', foot: 'Your files never leave your device.' }), OG_SIZE);
}
