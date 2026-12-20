import Analytics from "@/components/Analytics";
import { Wordmark } from "@/components/Logo";
import Navbar from "@/components/Navbar";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { serializeJsonLd } from "@/lib/json-ld";
import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Sofia_Sans_Condensed } from "next/font/google";
import Link from "next/link";
import "../styles/globals.css";

// Self-hosted at build time, which the CSP (font-src 'self') requires.
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Sofia_Sans_Condensed({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#120d0b" },
  ],
};

const FOOTER_GROUPS: Array<{ title: string; links: Array<[string, string]> }> = [
  { title: "Tools", links: [["/tools", "All tools"], ["/tool/csv-to-excel", "CSV to Excel"], ["/tool/merge-csv", "Merge CSV files"], ["/tool/remove-duplicates", "Remove duplicates"], ["/tool/csv-to-json", "CSV to JSON"]] },
  { title: "Learn", links: [["/guides", "Guides"], ["/fix", "Error fixes"], ["/blog", "Journal"], ["/changelog", "Changelog"]] },
  { title: "HappyCSV", links: [["/about", "About"], ["/architecture", "How it works"], ["/security", "Security"], ["/privacy", "Privacy"], ["/supported-browsers", "Browser support"], ["/authors/chieyine-nelson", "Author"], ["/contact", "Contact"]] },
];

export const metadata: Metadata = {
  metadataBase: new URL('https://happycsv.com'),
  title: "Free CSV, Excel & JSON Tools in Your Browser | HappyCSV",
  description: "View, edit, join, validate, clean, and convert CSV, Excel, JSON, Parquet, contact, calendar, and map files right inside your browser.",
  // Canonical, og:url and og:title are page-specific: Next merges these objects shallowly, so
  // setting them here would leak the home page's values into every page that omits them.
  alternates: {
    types: {
      'application/rss+xml': 'https://happycsv.com/rss.xml',
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'HappyCSV',
    locale: 'en_US',
    images: [{ url: '/opengraph-image/', width: 1200, height: 630, alt: 'HappyCSV private browser-based data tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image/'],
  },
  verification: {
    google: 'Qro5AiPKLYDZHaI7wxigwGUBuSE31MeZGV9A1Vwf-GY',
    other: {
      'msvalidate.01': 'A66E267F16ADDFF3D3ABE2BEC722E4D0',
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/apple-touch-icon.png',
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
        url: 'https://happycsv.com/',
        description: 'Private, browser-first CSV, Excel, JSON, SQL, and Parquet data workspace running locally via Web Workers and WebAssembly.',
        logo: 'https://happycsv.com/icon.png',
        sameAs: ['https://github.com/chieyine', 'https://ng.linkedin.com/in/chieyine-nelson'],
        founder: { '@id': 'https://happycsv.com/authors/chieyine-nelson/#person' },
        knowsAbout: [
          'CSV data processing',
          'Excel to CSV conversion',
          'CSV to Excel conversion',
          'UTF-8 encoding and BOM repair',
          'Client-side Web Worker and WebAssembly data tools',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://happycsv.com/#website',
        name: 'HappyCSV',
        url: 'https://happycsv.com/',
        description: '101 private browser-based data tools for cleaning, converting, joining, and inspecting CSV, Excel, JSON, and Parquet files.',
        publisher: { '@id': 'https://happycsv.com/#organization' },
        inLanguage: 'en-US',
      },
    ],
  };

  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content','dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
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
        <footer className="mt-24 border-t border-white/10 bg-[#141311] text-[#e9e4de]">
          <div className="wrap grid grid-cols-1 gap-12 py-14 md:grid-cols-[1.3fr_repeat(3,minmax(0,1fr))]">
            <div>
              <Link href="/" aria-label="HappyCSV home" className="text-white"><Wordmark /></Link>
              <p className="mt-4 max-w-xs text-[15px] leading-6 text-[#a8a29a]">Spreadsheet tools that run inside your browser tab. Your files are never uploaded.</p>
            </div>
            {FOOTER_GROUPS.map((group) => (
              <nav key={group.title} aria-label={`${group.title} links`}>
                <h2 className="font-sans text-sm font-semibold text-white">{group.title}</h2>
                <ul className="mt-4 space-y-2.5 text-[15px]">
                  {group.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="text-[#a8a29a] transition-colors hover:text-white">{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="border-t border-white/10">
            <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-[#8a847c]">
              <p>© {new Date().getFullYear()} HappyCSV</p>
              <p>Made for people who live in spreadsheets.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
