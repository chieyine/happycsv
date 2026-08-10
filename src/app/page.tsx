"use client";

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { TOOLS, ToolCategory, ICON_MAP } from '@/lib/registry';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Zap, ShieldCheck } from 'lucide-react';
import { track } from '@vercel/analytics';
const ProcessingHistory = dynamic(() => import('@/components/ProcessingHistory'), { ssr: false });
import ToolFinder from '@/components/ToolFinder';

export default function Home() {
  const categories: ToolCategory[] = ["Organize", "Convert", "Edit & Clean", "Optimize & Repair", "Data Analysis", "Developer", "Security", "Productivity"];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <main className="min-h-screen pt-32 pb-20 px-6 overflow-hidden">
      
      {/* BACKGROUND BLOBS */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-200/20 rounded-full blur-3xl mix-blend-multiply animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-teal-200/20 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-4000"></div>
      </div>

      {/* HERO */}
      <section className="max-w-5xl mx-auto text-center mb-24 relative">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-medium mb-8 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Private data workspace · No sign-up required
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1]">
            Work with your data <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-500">
              privately and faster
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Clean, convert, combine, and understand CSV and Excel files without uploading them.
            <span className="font-semibold text-slate-800"> Free, private, and browser-based.</span>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-2 bg-white/50 px-4 py-2 rounded-lg border border-slate-200/50 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              No Server Uploads
            </div>
            <div className="flex items-center gap-2 bg-white/50 px-4 py-2 rounded-lg border border-slate-200/50 backdrop-blur-sm">
              <Zap className="w-4 h-4 text-amber-500" />
              Instant Processing
            </div>
            <div className="flex items-center gap-2 bg-white/50 px-4 py-2 rounded-lg border border-slate-200/50 backdrop-blur-sm">
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
              No Sign-up Required
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/tool/merge-csv"
              onClick={() => track('home_cta_clicked', { tool: 'merge-csv' })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              aria-label="Start merging CSV and Excel files"
            >
              Start by merging files <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="#tools"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white/80 px-7 py-4 text-base font-bold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              Browse all tools
            </Link>
          </div>
        </motion.div>
      </section>

      <div className="mx-auto mb-16 max-w-5xl">
        <ToolFinder tools={TOOLS} />
      </div>

      <div className="mx-auto mb-20 max-w-5xl">
        <ProcessingHistory />
      </div>

      {/* TOOLS GRID */}
      <div id="tools" className="max-w-7xl mx-auto space-y-24 scroll-mt-28">
        {categories.map((category, catIndex) => {
          const categoryTools = TOOLS.filter(t => t.category === category);
          if (categoryTools.length === 0) return null;

          return (
            <motion.section 
              key={category}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: catIndex * 0.1 }}
              className="content-auto"
            >
              <div className="flex items-center gap-4 mb-10">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
                <h2 className="text-2xl font-bold text-slate-800 px-4 py-1 bg-white/50 backdrop-blur rounded-full border border-slate-100 shadow-sm">
                  {category} tools
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
              </div>

              <motion.div 
                variants={container}
                initial={false}
                whileInView="show"
                viewport={{ once: true }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {categoryTools.map((tool) => {
                  const IconComponent = ICON_MAP[tool.icon];
                  return (
                    <motion.div variants={item} key={tool.slug} className="h-full">
                      <Link 
                        href={`/tool/${tool.slug}`}
                        className="group relative block h-full bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:border-emerald-500/30 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ArrowRight className="w-5 h-5 text-emerald-500 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                        </div>

                        <div className="mb-6 relative">
                          <div className={`w-14 h-14 ${tool.color} rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-900/5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                            {IconComponent && <IconComponent className="w-7 h-7" />}
                          </div>
                        </div>
                        
                        <h3 className="text-lg font-bold text-slate-900 mb-3 group-hover:text-emerald-600 transition-colors">
                          {tool.title}
                        </h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                          {tool.description}
                        </p>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.section>
          );
        })}
      </div>

    </main>
  );
}
