import Analytics from "@/components/Analytics";
import Navbar from "@/components/Navbar";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { serializeJsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://happycsv.com'),
  title: "HappyCSV - Private CSV, Excel & Data Tools",
  description: "View, edit, join, validate, clean, and convert CSV, Excel, JSON, Parquet, contact, calendar, and map files right inside your browser.",
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': 'https://happycsv.com/rss.xml',
    },
  },
  openGraph: {
    type: 'website',
    url: 'https://happycsv.com',
    siteName: 'HappyCSV',
    title: 'HappyCSV - Private CSV, Excel & Data Tools',
    description: 'Clean, convert, join, and inspect CSV, Excel, and JSON files right inside your browser with zero uploads.',
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HappyCSV - Private CSV, Excel & Data Tools',
    description: 'View, edit, join, validate, clean, and convert data privately in your browser.',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'Qro5AiPKLYDZHaI7wxigwGUBuSE31MeZGV9A1Vwf-GY',
    other: {
      'msvalidate.01': 'A66E267F16ADDFF3D3ABE2BEC722E4D0',
    },
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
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
        sameAs: ['https://github.com/chieyine', 'https://ng.linkedin.com/in/chieyine-nelson'],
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content','dark');}}catch(e){}})();`,
          }}
        />
      </head>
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
        <ServiceWorkerRegister />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteSchema) }}
        />
        <footer className="mt-20 border-t border-line bg-[#10211f] text-slate-300">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-10 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
            <div><p className="text-lg font-semibold tracking-[-0.04em] text-white">Happy<span className="text-[#b6ed76]">CSV</span></p><p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">A private, browser-first workspace for better data work.</p><p className="mt-6 text-xs text-slate-500">© {new Date().getFullYear()} HappyCSV</p></div>
            <div className="flex max-w-xl flex-wrap gap-x-5 gap-y-3 text-sm">
              <Link href="/privacy" className="transition hover:text-[#b6ed76]">Privacy</Link>
              <Link href="/about" className="transition hover:text-[#b6ed76]">About</Link>
              <Link href="/authors/chieyine-nelson" className="transition hover:text-[#b6ed76]">Author</Link>
              <Link href="/security" className="transition hover:text-[#b6ed76]">Security</Link>
              <Link href="/architecture" className="transition hover:text-[#b6ed76]">How it works</Link>
              <Link href="/supported-browsers" className="transition hover:text-[#b6ed76]">Browser support</Link>
              <Link href="/contact" className="transition hover:text-[#b6ed76]">Contact</Link>
              <Link href="/changelog" className="transition hover:text-[#b6ed76]">Changelog</Link>
              <Link href="/guides" className="transition hover:text-[#b6ed76]">Guides</Link>
              <Link href="/fix" className="transition hover:text-[#b6ed76]">Error fixes</Link>
              <Link href="/blog" className="transition hover:text-[#b6ed76]">Journal</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
