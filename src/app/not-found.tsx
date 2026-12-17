import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found | HappyCSV',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="wrap flex min-h-[80vh] items-center pt-16">
      <div className="max-w-2xl">
        <p className="mb-2 font-display text-[clamp(5rem,16vw,10rem)] font-bold leading-none text-signal" aria-hidden="true">404</p>
        <h1 className="mb-4 text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none text-ink">
          Page Not Found
        </h1>
        <p className="mb-8 text-xl text-muted">
          Oops! The page you&apos;re looking for doesn&apos;t exist. It might have been moved or deleted.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link 
            href="/"
            className="content-button-primary inline-flex items-center justify-center"
          >
            Go Home
          </Link>
          <Link 
            href="/blog"
            className="content-button-secondary inline-flex items-center justify-center"
          >
            Read Blog
          </Link>
        </div>
      </div>
    </main>
  );
}
