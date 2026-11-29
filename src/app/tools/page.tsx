import { serializeJsonLd } from "@/lib/json-ld";
import { isLandingPageIndexable, LANDING_PAGES } from "@/lib/landing-pages";
import { ICON_MAP, TOOLS, type ToolCategory } from "@/lib/registry";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

const CATEGORY_DESCRIPTIONS: Record<ToolCategory, string> = {
  Organize: "Merge, split, compare, and line up files cleanly.",
  Convert: "Move files into the format your next tool needs.",
  "Edit & Clean": "Sort out text values, whitespace, columns, and duplicate rows.",
  "Optimize & Repair": "Fix broken column counts, encoding errors, and messy structure.",
  "Data Analysis": "Profile, validate, and summarise your dataset locally.",
  Developer: "Generate JSON, SQL, XML, YAML, and developer formats.",
  Security: "Anonymise, redact, hash, and encrypt right inside your browser.",
  Productivity: "Handle everyday numeric, currency, unit, and date jobs fast.",
};

const CATEGORY_ORDER: ToolCategory[] = [
  "Organize",
  "Convert",
  "Edit & Clean",
  "Optimize & Repair",
  "Data Analysis",
  "Developer",
  "Security",
  "Productivity",
];

export const metadata: Metadata = {
  title: "All Tools - Private CSV, Excel & Data Tools | HappyCSV",
  description:
    "Browse every HappyCSV tool by category. Merge, split, clean, convert, analyse, and protect CSV, Excel, JSON, SQL, and more right inside your browser.",
  alternates: { canonical: "/tools" },
};

export default function ToolsIndexPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "HappyCSV tools",
    numberOfItems: TOOLS.length,
    itemListElement: TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://happycsv.com/tool/${tool.slug}/`,
      name: tool.title,
    })),
  };
  const workflowShortcuts = LANDING_PAGES.filter(isLandingPageIndexable);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />
      <nav className="mb-6 text-sm text-slate-600" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-emerald-600 transition-colors">Home</Link>
        <span className="mx-2 text-slate-400">/</span>
        <span className="font-medium text-slate-900">All tools</span>
      </nav>

      <header className="mb-12 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Tool directory</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
          Every HappyCSV tool in one place
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-500">
          All {TOOLS.length} tools run right inside your browser so files never leave your computer. Pick a category below, or jump straight to the tool you need.
        </p>
      </header>

      <div className="space-y-14">
        {CATEGORY_ORDER.map((category) => {
          const categoryTools = TOOLS.filter((tool) => tool.category === category);
          if (categoryTools.length === 0) return null;
          return (
            <section key={category} className="scroll-mt-24" aria-labelledby={`category-${category.replace(/[^a-z]/gi, "-")}`}>
              <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-3">
                <div>
                  <h2
                    id={`category-${category.replace(/[^a-z]/gi, "-")}`}
                    className="text-2xl font-semibold tracking-tight text-slate-900"
                  >
                    {category}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{CATEGORY_DESCRIPTIONS[category]}</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {categoryTools.length} tools
                </span>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryTools.map((tool) => {
                  const Icon = ICON_MAP[tool.icon];
                  return (
                    <li key={tool.slug}>
                      <Link
                        href={`/tool/${tool.slug}`}
                        className="group flex h-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tool.color} text-white`}
                        >
                          {Icon && <Icon className="h-4 w-4" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-slate-800">
                            {tool.title}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                            {tool.description}
                          </span>
                        </span>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {workflowShortcuts.length > 0 && (
        <section className="mt-16 scroll-mt-24" aria-labelledby="platform-workflow-shortcuts">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <h2 id="platform-workflow-shortcuts" className="text-2xl font-semibold tracking-tight text-slate-900">
                Platform &amp; Workflow Shortcuts
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Focused entry pages with platform checklists and common pitfalls for Shopify, Salesforce, HubSpot, QuickBooks, SQL, and bulk CSV cleanup.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {workflowShortcuts.length} workflows
            </span>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {workflowShortcuts.map((page) => (
              <li key={page.slug}>
                <Link
                  href={`/tool/${page.slug}`}
                  className="group flex h-full items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-800">{page.seo.h1Title}</span>
                    <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                      {page.seo.metaDescription}
                    </span>
                  </span>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">Not sure where to start?</p>
        <p className="mt-1">
          Try the{" "}
          <Link href="/tool/csv-diagnostic" className="font-semibold text-emerald-700 hover:underline">
            CSV Diagnostic
          </Link>{" "}
          to scan a file for structural issues, or read{" "}
          <Link href="/fix" className="font-semibold text-emerald-700 hover:underline">
            the error-fix guides
          </Link>
          .
        </p>
      </footer>
    </main>
  );
}
