import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - HappyCSV',
  description: 'Our commitment to your privacy. HappyCSV processes all data locally in your browser. No files are ever uploaded to our servers.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <main className="content-page min-h-screen px-5 pb-24 pt-28 sm:px-8 lg:px-12">
      <article className="content-article prose-slate mx-auto max-w-4xl">
        <p className="content-kicker">Your data, your device</p>
        <h1 className="content-title mb-8">
          Privacy Policy
        </h1>
        
        <div className="content-copy prose prose-slate max-w-none">
          <p className="lead text-xl text-slate-600 mb-8">
            At HappyCSV, we take a radical approach to privacy: <strong>We don&apos;t want your data.</strong>
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">1. No Server Uploads</h2>
          <p>
            Unlike other online tools, HappyCSV processes your files <strong>100% Client-Side</strong>. 
            Supported CSV, Excel, JSON, contact, calendar, and other files never leave your computer. They are processed locally in your browser using WebAssembly and JavaScript workers.
          </p>
          <p>
            We do not have a database of your files. We cannot see, read, or sell your data because we never receive it.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">2. Data Collection</h2>
          <p>
            We collect aggregate usage statistics to understand whether the tools work and where people encounter errors. This includes:
          </p>
          <ul className="list-disc pl-6 space-y-2 mb-6">
            <li>Pages visited</li>
            <li>Tools used (e.g., &quot;Merge Tool&quot; vs &quot;Split Tool&quot;)</li>
            <li>Browser type and device type</li>
            <li>Referrer (where you came from)</li>
            <li>Whether a workflow completed or produced an error</li>
            <li>Processing duration and the number of files selected</li>
          </ul>
          <p>
            We use Vercel Analytics for these product metrics. We do not send file names, file contents, column names, cell values, input size, or output size to analytics. Files remain processed locally in your browser.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">3. Local Storage</h2>
          <p>
            File contents and encryption passwords are kept in memory during processing and are not saved for later sessions.
            Refreshing or leaving the page discards your working files. Earlier versions saved resumable files locally;
            opening a tool in this version requests removal of that old browser cache.
          </p>
          <p>
            Your theme preference, templates you choose to save, and recent processing history use browser Local Storage.
            History records file names, sizes, tool names, and processing times, and can be cleared from the home page.
            Templates exclude passwords but can contain column names or other settings you enter. This data stays on your device.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">4. Contact Us</h2>
          <p>
            If you have any questions about this policy, please use the <a href="/contact" className="text-emerald-700 underline">contact page</a>.
          </p>

          <div className="mt-12 pt-8 border-t border-slate-200 text-sm text-slate-500">
            Last updated: September 27, 2026
          </div>
        </div>
      </article>
    </main>
  );
}
