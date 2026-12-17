"use client";

import { cn } from '@/lib/utils';
import { Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Wordmark } from './Logo';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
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
    <nav aria-label="Primary navigation" className="site-nav fixed inset-x-0 top-0 z-50">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" className="text-ink" aria-label="HappyCSV home">
          <Wordmark />
        </Link>

        <div className="flex items-center gap-1">
          <div className="mr-3 hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} href={item.href} active={item.match(pathname)}>
                {item.label}
              </NavLink>
            ))}
          </div>
          <Link href="/#tool-finder" className="hidden h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm text-muted transition-colors hover:border-ink/40 hover:text-ink sm:inline-flex">
            <Search className="h-4 w-4" aria-hidden="true" /> Find a tool
          </Link>
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sunk md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation-menu" className="border-t border-line bg-paper md:hidden">
          <div className="wrap flex flex-col py-2">
            {[{ href: '/', label: 'Home', match: (p: string | null) => p === '/' }, ...NAV_ITEMS].map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-[48px] items-center border-b border-line font-display text-2xl font-bold last:border-0",
                    active ? "text-accent" : "text-ink"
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
      className={cn("site-nav-link px-3 py-2 text-[15px] font-medium transition-colors", className)}
    >
      {children}
    </Link>
  );
}
