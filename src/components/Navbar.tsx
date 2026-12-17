"use client";

import { cn } from '@/lib/utils';
import { ArrowUpRight, FileSpreadsheet, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/', label: 'Workspace', match: (pathname: string | null) => pathname === '/' },
  { href: '/tools', label: 'Tools', match: (pathname: string | null) => Boolean(pathname?.startsWith('/tools')) },
  { href: '/guides', label: 'Guides', match: (pathname: string | null) => Boolean(pathname?.startsWith('/guides')) },
  { href: '/fix', label: 'Error fixes', match: (pathname: string | null) => Boolean(pathname?.startsWith('/fix')) },
  { href: '/blog', label: 'Journal', match: (pathname: string | null) => Boolean(pathname?.startsWith('/blog')) },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <nav
      aria-label="Primary navigation"
      className="site-nav fixed left-0 right-0 top-0 z-50 pointer-events-none"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between px-5 pointer-events-auto sm:px-8 lg:px-12">
        <Link href="/" className="group flex items-center gap-3" aria-label="HappyCSV home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10211f] text-[#b6ed76] shadow-sm transition-transform group-hover:-rotate-3">
            <FileSpreadsheet className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="text-[1.1rem] font-bold tracking-[-0.04em] text-ink">Happy<span className="text-accent">CSV</span></span>
        </Link>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} href={item.href} active={item.match(pathname)}>
                {item.label}
              </NavLink>
            ))}
          </div>
          <Link href="/tools" className="ml-2 hidden items-center sm:inline-flex gap-2 rounded-full bg-[#10211f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24433d]">
            All tools <ArrowUpRight className="h-4 w-4 text-[#b6ed76]" aria-hidden="true" />
          </Link>
          <div className="ml-1.5 pointer-events-auto">
            <ThemeToggle />
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((open) => !open)}
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-menu"
          className="pointer-events-auto border-t border-line bg-white px-5 py-4 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                    active ? "bg-soft text-ink" : "text-muted hover:bg-paper hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, children, active, className }: { href: string, children: React.ReactNode, active: boolean; className?: string }) {
  return (
    <Link 
      href={href} 
      aria-current={active ? 'page' : undefined}
      data-active={active}
      className={cn("site-nav-link rounded-full px-3 py-2 text-sm font-medium transition-all duration-200", className)}
    >
      {children}
    </Link>
  );
}
