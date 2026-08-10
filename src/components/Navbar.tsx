"use client";

import Link from 'next/link';
import { FileSpreadsheet, Sparkles } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <motion.nav 
      initial={false}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-4 pointer-events-none"
    >
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <div className="bg-white/80 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl px-6 h-16 flex items-center justify-between">
          
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500 blur opacity-20 group-hover:opacity-40 transition-opacity rounded-lg"></div>
              <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 p-2 rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-300">
                <FileSpreadsheet className="text-white w-5 h-5" />
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800 group-hover:text-slate-900 transition-colors">
              Happy<span className="text-emerald-600">CSV</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 md:gap-2">
            <NavLink href="/" active={pathname === '/'}>Tools</NavLink>
            <NavLink href="/blog" active={pathname?.startsWith('/blog')}>Blog</NavLink>
            <NavLink href="/guides" active={pathname?.startsWith('/guides')} className="hidden sm:inline-flex">Guides</NavLink>
            
            <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>
            
            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium shadow-md">
              <Sparkles className="w-3 h-3 text-yellow-300" />
              <span>Free Forever</span>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}

function NavLink({ href, children, active, className }: { href: string, children: React.ReactNode, active: boolean; className?: string }) {
  return (
    <Link 
      href={href} 
      aria-current={active ? 'page' : undefined}
      className={cn(
        "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
        active 
          ? "bg-emerald-50 text-emerald-700" 
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50",
        className
      )}
    >
      {children}
    </Link>
  );
}
