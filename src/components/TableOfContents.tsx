'use client';

import type { ArticleHeading } from '@/lib/headings';
import { useEffect, useState } from 'react';

export function TableOfContents({ headings }: { headings: ArticleHeading[] }) {
  const [activeId, setActiveId] = useState<string>('');


  useEffect(() => {
    if (headings.length === 0) return;

    // Intersection Observer for active heading detection
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { 
        rootMargin: '0% 0% -80% 0%',
        threshold: 0
      }
    );

    // Observe all h2 and h3 elements
    const elements = document.querySelectorAll('h2[id], h3[id]');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null; // Don't show TOC for short articles

  return (
    <nav className="sticky top-24 hidden lg:block" aria-label="Table of contents">
      <div className="border-t-2 border-ink pt-4">
        <h4 className="mb-3 text-sm font-semibold text-ink">
          On this page
        </h4>
        <ul className="text-sm">
          {headings.map((heading) => (
            <li
              key={heading.id}
              style={{ paddingLeft: `${(heading.level - 2) * 12}px` }}
            >
              <a
                href={`#${heading.id}`}
                className={`-ml-px block border-l-2 py-1.5 pl-3 leading-5 transition-colors ${
                  activeId === heading.id
                    ? 'border-signal font-semibold text-ink'
                    : 'border-line text-muted hover:border-ink/40 hover:text-ink'
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  const element = document.getElementById(heading.id);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    // Update URL without triggering navigation
                    window.history.pushState(null, '', `#${encodeURIComponent(heading.id)}`);
                  }
                }}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
