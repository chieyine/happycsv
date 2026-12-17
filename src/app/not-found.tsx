import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found | HappyCSV',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <div className="mb-4 text-9xl font-semibold tracking-[-0.1em] text-[#dff2bd]">404</div>
        <h1 className="mb-4 text-3xl font-semibold tracking-[-0.05em] text-ink md:text-4xl">
          Page Not Found
        </h1>
        <p className="mb-8 text-xl text-muted">
          Oops! The page you&apos;re looking for doesn&apos;t exist. It might have been moved or deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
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
