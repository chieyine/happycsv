import Link from 'next/link';
import { serializeJsonLd } from '@/lib/json-ld';

export function Breadcrumbs({ title, slug }: { title: string; slug: string }) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://happycsv.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://happycsv.com/blog/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": title,
        "item": `https://happycsv.com/blog/${slug}/`
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <nav className="text-sm text-slate-600 mb-6" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-emerald-600 transition-colors">Home</Link>
        <span className="mx-2 text-slate-400">/</span>
        <Link href="/blog" className="hover:text-emerald-600 transition-colors">Blog</Link>
        <span className="mx-2 text-slate-400">/</span>
        <span className="text-slate-900 font-medium">{title}</span>
      </nav>
    </>
  );
}
