import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Analytics from "@/components/Analytics";
import WebVitals from "@/components/WebVitals";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://happycsv.com'),
  title: "HappyCSV - Free Online Data Tools",
  description: "Merge, Split, and Convert CSV files in your browser. No server uploads.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: 'https://happycsv.com',
    siteName: 'HappyCSV',
    title: 'HappyCSV - Free Online Data Tools',
    description: 'Merge, split, clean, convert, and analyze CSV files privately in your browser.',
    locale: 'en_US',
    images: [{ url: '/icon.png', width: 512, height: 512, alt: 'HappyCSV' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HappyCSV - Free Online Data Tools',
    description: 'Merge, split, clean, convert, and analyze CSV files privately in your browser.',
    images: ['/icon.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'google746c0df948a91617',
    other: {
      'msvalidate.01': 'A66E267F16ADDFF3D3ABE2BEC722E4D0',
    },
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  other: {
    // Content Security Policy
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://vitals.vercel-insights.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    // Additional Security Headers
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const siteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://happycsv.com/#organization',
        name: 'HappyCSV',
        url: 'https://happycsv.com',
        logo: 'https://happycsv.com/icon.png',
        sameAs: ['https://github.com/chieyine/happycsv'],
        founder: { '@id': 'https://happycsv.com/authors/chieyine-nelson/#person' },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://happycsv.com/#website',
        name: 'HappyCSV',
        url: 'https://happycsv.com',
        publisher: { '@id': 'https://happycsv.com/#organization' },
        inLanguage: 'en-US',
      },
    ],
  };

  return (
    <html lang="en">
      <body className="font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to main content
        </a>
        <Navbar />
        <div id="main-content" tabIndex={-1}>{children}</div>
        <Analytics />
        <WebVitals />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
        />
        <footer className="w-full py-8 text-center text-slate-400 text-sm border-t mt-20 bg-slate-50">
          <p>© {new Date().getFullYear()} HappyCSV. Built for Privacy.</p>
          <div className="mt-2 space-x-4">
            <a href="/privacy" className="hover:text-emerald-600 transition-colors">Privacy Policy</a>
            <a href="/about" className="hover:text-emerald-600 transition-colors">About</a>
            <a href="/authors/chieyine-nelson" className="hover:text-emerald-600 transition-colors">Author</a>
            <a href="/security" className="hover:text-emerald-600 transition-colors">Security</a>
            <a href="/architecture" className="hover:text-emerald-600 transition-colors">How it works</a>
            <a href="/supported-browsers" className="hover:text-emerald-600 transition-colors">Browser support</a>
            <a href="/contact" className="hover:text-emerald-600 transition-colors">Contact</a>
            <a href="/changelog" className="hover:text-emerald-600 transition-colors">Changelog</a>
            <a href="/guides" className="hover:text-emerald-600 transition-colors">Guides</a>
            <a href="/blog" className="hover:text-emerald-600 transition-colors">Blog</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
