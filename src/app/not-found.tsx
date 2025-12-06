import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="text-center max-w-lg">
        <div className="text-9xl font-bold text-emerald-100 mb-4">404</div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          Page Not Found
        </h1>
        <p className="text-xl text-slate-600 mb-8">
          Oops! The page you&apos;re looking for doesn&apos;t exist. It might have been moved or deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            Go Home
          </Link>
          <Link 
            href="/blog"
            className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Read Blog
          </Link>
        </div>
      </div>
    </main>
  );
}
