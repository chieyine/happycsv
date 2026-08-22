"use client";

import Link from 'next/link';
import { ArrowUpRight, FileSpreadsheet } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav
      className="site-nav fixed left-0 right-0 top-0 z-50 pointer-events-none"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between px-5 pointer-events-auto sm:px-8 lg:px-12">
        <Link href="/" className="group flex items-center gap-3" aria-label="HappyCSV home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10211f] text-[#b6ed76] shadow-sm transition-transform group-hover:-rotate-3">
            <FileSpreadsheet className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="text-[1.1rem] font-bold tracking-[-0.04em] text-[#10211f]">Happy<span className="text-[#2f7d57]">CSV</span></span>
        </Link>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 md:flex">
            <NavLink href="/" active={pathname === '/'}>Workspace</NavLink>
            <NavLink href="/tools" active={pathname?.startsWith('/tools')}>Tools</NavLink>
            <NavLink href="/guides" active={pathname?.startsWith('/guides')}>Guides</NavLink>
            <NavLink href="/fix" active={pathname?.startsWith('/fix')}>Error fixes</NavLink>
            <NavLink href="/blog" active={pathname?.startsWith('/blog')}>Journal</NavLink>
          </div>
          <Link href="/tool/merge-csv" className="ml-2 inline-flex items-center gap-2 rounded-full bg-[#10211f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24433d]">
            Open a tool <ArrowUpRight className="h-4 w-4 text-[#b6ed76]" />
          </Link>
          <div className="ml-1.5 pointer-events-auto">
            <ThemeToggle />
          </div>
        </div>
      </div>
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
