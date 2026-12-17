import { serializeJsonLd } from '@/lib/json-ld';
import Link from 'next/link';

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
      <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink hover:underline">Home</Link>
        <span className="mx-2 text-slate-500">/</span>
        <Link href="/blog" className="hover:text-ink hover:underline">Journal</Link>
        <span className="mx-2 text-slate-500">/</span>
        <span className="text-ink">{title}</span>
      </nav>
    </>
  );
}
