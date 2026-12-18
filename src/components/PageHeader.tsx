import Link from 'next/link';
import type { ReactNode } from 'react';

type Crumb = { href?: string; label: string };

/** The opening of every index and editorial page: crumbs, a large condensed title, one lede. */
export default function PageHeader({ crumbs = [], title, lede, children }: { crumbs?: Crumb[]; title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-line">
      <div className="wrap pb-10 pt-8 sm:pb-12 sm:pt-10">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {crumb.href ? <Link href={crumb.href} className="hover:text-ink hover:underline">{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="mt-3 max-w-[22ch] text-[clamp(2.2rem,4.6vw,3.6rem)] font-bold leading-[0.98] text-ink">{title}</h1>
        {lede && <p className="mt-3 max-w-[42rem] text-[17px] leading-7 text-muted">{lede}</p>}
        {children}
      </div>
    </header>
  );
}
