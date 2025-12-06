'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Heading {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents({ content }: { content: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    // Extract h2 and h3 headings from markdown
    const headingRegex = /^(#{2,3})\s+(.+)$/gm;
    const matches = Array.from(content.matchAll(headingRegex));
    
    const extractedHeadings = matches.map((match) => {
      const text = match[2].trim();
      // Create ID from heading text (lowercase, replace spaces/special chars with hyphens)
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      
      return {
        level: match[1].length,
        text,
        id,
      };
    });
    
    setHeadings(extractedHeadings);
  }, [content]);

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
        threshold: 1.0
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
      <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
        <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wide">
          On This Page
        </h4>
        <ul className="space-y-2 text-sm">
          {headings.map((heading) => (
            <li
              key={heading.id}
              style={{ paddingLeft: `${(heading.level - 2) * 12}px` }}
            >
              <a
                href={`#${heading.id}`}
                className={`block py-1.5 border-l-2 pl-3 transition-all duration-200 ${
                  activeId === heading.id
                    ? 'border-emerald-500 text-emerald-600 font-semibold'
                    : 'border-slate-300 text-slate-600 hover:text-emerald-600 hover:border-emerald-400'
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  const element = document.getElementById(heading.id);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    // Update URL without triggering navigation
                    window.history.pushState(null, '', `#${heading.id}`);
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
