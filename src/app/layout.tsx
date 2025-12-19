import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import Analytics from "@/components/Analytics";
import "../styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HappyCSV - Free Online Data Tools",
  description: "Merge, Split, and Convert CSV files in your browser. No server uploads.",
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  other: {
    // Content Security Policy
    // Note: 'unsafe-inline' required for Next.js Script component and JSON-LD schema
    // 'unsafe-eval' required for Next.js development and some libraries
    // In production, consider using nonces for stricter CSP
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://plausible.io; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://plausible.io; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    // Additional Security Headers
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        {children}
        <Analytics />
        <footer className="w-full py-8 text-center text-slate-400 text-sm border-t mt-20 bg-slate-50">
          <p>© {new Date().getFullYear()} HappyCSV. Built for Privacy.</p>
          <div className="mt-2 space-x-4">
            <a href="/privacy" className="hover:text-emerald-600 transition-colors">Privacy Policy</a>
            <a href="/blog" className="hover:text-emerald-600 transition-colors">Blog</a>
          </div>
        </footer>
      </body>
    </html>
  );
}