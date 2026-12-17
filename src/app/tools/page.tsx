import { serializeJsonLd } from "@/lib/json-ld";
import { isLandingPageIndexable, LANDING_PAGES } from "@/lib/landing-pages";
import { ICON_MAP, TOOLS, type ToolCategory } from "@/lib/registry";
import PageHeader from "@/components/PageHeader";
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
    <main className="pb-8 pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "All tools" }]}
        title="Every tool, in one place."
        lede={`All ${TOOLS.length} tools run inside your browser, so your files never leave your computer. Jump to a category or scan the list.`}
      >
        <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((category) => (
            <a key={category} href={`#category-${category.replace(/[^a-z]/gi, "-")}`} className="inline-flex min-h-[40px] items-center rounded-lg border border-line px-3.5 text-[15px] font-medium text-ink transition-colors hover:border-ink/40">
              {category}
            </a>
          ))}
        </nav>
      </PageHeader>

      <div className="wrap mt-14 space-y-16">
        {CATEGORY_ORDER.map((category) => {
          const categoryTools = TOOLS.filter((tool) => tool.category === category);
          if (categoryTools.length === 0) return null;
          return (
            <section key={category} id={`category-${category.replace(/[^a-z]/gi, "-")}`} className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2.3fr)] lg:gap-12" aria-labelledby={`heading-${category.replace(/[^a-z]/gi, "-")}`}>
              <div className="border-t-2 border-ink pt-4">
                <h2 id={`heading-${category.replace(/[^a-z]/gi, "-")}`} className="text-[2rem] font-bold leading-none text-ink">{category}</h2>
                <p className="mt-2 text-[15px] leading-6 text-muted">{CATEGORY_DESCRIPTIONS[category]}</p>
                <p className="mt-3 text-sm text-muted">{categoryTools.length} tools</p>
              </div>
              <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2 sm:gap-x-8">
                {categoryTools.map((tool) => {
                  const Icon = ICON_MAP[tool.icon];
                  return (
                    <li key={tool.slug} className="min-w-0 border-b border-line">
                      <Link href={`/tool/${tool.slug}`} className="group flex h-full items-start gap-3.5 py-4">
                        {Icon && <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />}
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{tool.title}</span>
                          <span className="mt-0.5 line-clamp-2 block text-sm leading-6 text-muted">{tool.description}</span>
                        </span>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        {workflowShortcuts.length > 0 && (
          <section className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,2.3fr)] lg:gap-12" aria-labelledby="platform-workflow-shortcuts">
            <div className="border-t-2 border-ink pt-4">
              <h2 id="platform-workflow-shortcuts" className="text-[2rem] font-bold leading-none text-ink">Platform workflows</h2>
              <p className="mt-2 text-[15px] leading-6 text-muted">Checklists and pitfalls for Shopify, Salesforce, HubSpot, QuickBooks, SQL and bulk cleanup.</p>
              <p className="mt-3 text-sm text-muted">{workflowShortcuts.length} workflows</p>
            </div>
            <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2 sm:gap-x-8">
              {workflowShortcuts.map((page) => (
                <li key={page.slug} className="min-w-0 border-b border-line">
                  <Link href={`/tool/${page.slug}`} className="group flex h-full items-start justify-between gap-3 py-4">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{page.seo.h1Title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm leading-6 text-muted">{page.seo.metaDescription}</span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="border-t border-line pt-6 text-[15px] text-muted">
          Not sure where to start? Run the <Link href="/tool/csv-diagnostic" className="link">CSV Diagnostic</Link> to scan a file for structural problems, or browse <Link href="/fix" className="link">the error fixes</Link>.
        </p>
      </div>
    </main>
  );
}
