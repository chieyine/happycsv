import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - HappyCSV',
  description: 'Our commitment to your privacy. HappyCSV processes all data locally in your browser. No files are ever uploaded to our servers.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-32 pb-24 px-6">
      <article className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-slate-100">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">
          Privacy Policy
        </h1>
        
        <div className="prose prose-slate max-w-none">
          <p className="lead text-xl text-slate-600 mb-8">
            At HappyCSV, we take a radical approach to privacy: <strong>We don&apos;t want your data.</strong>
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">1. No Server Uploads</h2>
          <p>
            Unlike other online tools, HappyCSV processes your files <strong>100% Client-Side</strong>. 
            This means your CSV and Excel files never leave your computer. They are processed locally in your browser using Web Assembly and JavaScript workers.
          </p>
          <p>
            We do not have a database of your files. We cannot see, read, or sell your data because we never receive it.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">2. Data Collection</h2>
          <p>
            We collect anonymous usage statistics to help us improve the site. This includes:
          </p>
          <ul className="list-disc pl-6 space-y-2 mb-6">
            <li>Pages visited</li>
            <li>Tools used (e.g., &quot;Merge Tool&quot; vs &quot;Split Tool&quot;)</li>
            <li>Browser type and device type</li>
            <li>Referrer (where you came from)</li>
          </ul>
          <p>
            We use Vercel Analytics for aggregate product metrics. It is configured without access to uploaded file contents; files are processed locally in your browser.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">3. Local Storage</h2>
          <p>
            We use your browser&apos;s Local Storage only for features you use, such as saved tool templates and recent processing history.
            This data stays on your device and is not sent to us.
          </p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">4. Contact Us</h2>
          <p>
            If you have any questions about this policy, please use the <a href="/contact" className="text-emerald-700 underline">contact page</a>.
          </p>

          <div className="mt-12 pt-8 border-t border-slate-200 text-sm text-slate-500">
            Last updated: August 10, 2026
          </div>
        </div>
      </article>
    </main>
  );
}
