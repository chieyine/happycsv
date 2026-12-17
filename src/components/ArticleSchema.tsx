import { BlogPost } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';

export function ArticleSchema({ post, slug }: { post: BlogPost; slug: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.description,
    "datePublished": post.datePublished,
    "dateModified": post.dateModified,
    "author": {
      "@type": "Person",
      "name": post.author,
      "@id": "https://happycsv.com/authors/chieyine-nelson/#person",
      "url": "https://happycsv.com/authors/chieyine-nelson/"
    },
    "image": [`https://happycsv.com/blog/${slug}/opengraph-image/`],
    "publisher": {
      "@type": "Organization",
      "@id": "https://happycsv.com/#organization",
      "name": "HappyCSV",
      "logo": {
        "@type": "ImageObject",
        "url": "https://happycsv.com/icon.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://happycsv.com/blog/${slug}/`
    },
    "keywords": post.keywords || "",
    "articleSection": "Data Processing",
    "inLanguage": "en-US"
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}
