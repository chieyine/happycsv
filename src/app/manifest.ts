import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HappyCSV - Private Online Data Tools',
    short_name: 'HappyCSV',
    description: 'Private browser-based tools for cleaning, converting, inspecting, and sorting out everyday CSV, Excel, and JSON files.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#141311',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
