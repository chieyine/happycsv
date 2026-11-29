import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | HappyCSV',
  description: 'HappyCSV processes all spreadsheets locally inside your browser. Zero files, columns, or passwords are uploaded to any server.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article prose-slate mx-auto max-w-4xl">
        <p className="content-kicker">Your files stay with you</p>
        <h1 className="content-title mb-8">
          Privacy Policy
        </h1>

        <div className="content-copy prose prose-slate max-w-none">
          <p className="lead mb-8 text-xl text-slate-600">
            At HappyCSV, our rule on privacy is simple: <strong>we do not want your data on our servers.</strong>
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold text-slate-800">1. Zero Server Uploads</h2>
          <p>
            Unlike typical online converters, HappyCSV runs <strong>100% locally inside your browser</strong>.
            Supported CSV, Excel, JSON, contact, calendar, and Parquet files never leave your computer. Processing executes on your own machine via JavaScript Web Workers and WebAssembly.
          </p>
          <p>
            We keep no database of your files. We cannot read, store, or share your spreadsheets because we never receive them in the first place.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold text-slate-800">2. What Basic Metrics We Track</h2>
          <p>
            We collect strictly aggregate usage counts so we can spot broken pages or failing tools. This includes:
          </p>
          <ul className="mb-6 list-disc space-y-2 pl-6">
            <li>Pages visited and Web Vitals loading speed</li>
            <li>Tool slug triggered (for example &quot;Merge CSV&quot; vs &quot;Split Large File&quot;)</li>
            <li>General browser and device category</li>
            <li>Referring search engine or site</li>
            <li>Whether a run succeeded or hit an error, plus run duration and file count</li>
          </ul>
          <p>
            We use Vercel Analytics and Speed Insights for these summary counts. File names, column headers, cell contents, passwords, input sizes, and outputs are never sent to analytics.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold text-slate-800">3. Browser Memory and Local Storage</h2>
          <p>
            File bytes and encryption passwords sit in temporary memory only while you work. Refreshing or closing the tab clears active files straight away. Earlier builds briefly used IndexedDB for resume support; opening any tool in this release asks your browser to remove that retired cache.
          </p>
          <p>
            Your light/dark theme choice, any workflow templates you save intentionally, and recent job history stay strictly in your own browser Local Storage. History records file names, sizes, tool names, and timestamps, and you can wipe it anytime from the workspace home page.
          </p>

          <h2 className="mt-8 mb-4 text-2xl font-bold text-slate-800">4. Questions</h2>
          <p>
            If anything in this policy needs clarification, send a message via the <Link href="/contact" className="text-emerald-700 underline">contact page</Link>.
          </p>

          <div className="mt-12 border-t border-slate-200 pt-8 text-sm text-slate-500">
            Last updated: November 29, 2026
          </div>
        </div>
      </article>
    </main>
  );
}
