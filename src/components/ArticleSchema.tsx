import { BlogPost } from '@/lib/blog';
import { serializeJsonLd } from '@/lib/json-ld';

function extractBlogFaqs(content: string): Array<{ question: string; answer: string }> {
  const faqSectionMatch = content.match(/##\s*(?:FAQ|Frequently asked questions)\b[\s\S]*$/i);
  if (!faqSectionMatch) return [];

  const section = faqSectionMatch[0];
  const faqs: Array<{ question: string; answer: string }> = [];
  const qaPattern = /\*\*([^*\n]+\?)\*\*\s*\n+([\s\S]*?)(?=\n+\*\*[^*\n]+\?\*\*|\n+##\s|$)/g;
  let match: RegExpExecArray | null;

  while ((match = qaPattern.exec(section)) !== null) {
    const question = match[1].trim();
    const answer = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
    if (question && answer) {
      faqs.push({ question, answer });
    }
  }
  return faqs;
}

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

  const faqs = extractBlogFaqs(post.content);
  const faqSchema = faqs.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer,
          },
        })),
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      )}
    </>
  );
}
