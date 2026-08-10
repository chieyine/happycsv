import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HappyCSV - Free Online Data Tools',
    short_name: 'HappyCSV',
    description: 'Private browser-based tools for merging, cleaning, converting, and analyzing CSV files.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#059669',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
