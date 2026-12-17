# HappyCSV

HappyCSV is a static website for working with CSV, Excel, JSON, and related file formats in the browser. Its 101 tool entries share an upload → configure → process → download flow. There are no accounts or file-processing servers.

The application uses Next.js 16, React 19, TypeScript, Tailwind CSS, and a Web Worker. Selected file contents stay in browser memory. Optional saved settings and recent activity metadata use local storage; aggregate usage analytics use Vercel Analytics.

## Development

Use Node.js 20.9 or newer and npm:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No environment variables are required for the core tools.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with webpack |
| `npm run lint` | Check source lint rules |
| `npm run typecheck` | Check application and worker-only TypeScript types |
| `npm run assets:sync` / `assets:check` | Copy or verify the pinned local OCR resources |
| `npm run host:sync` / `host:check` | Generate or verify static-host configuration from `vercel.json` |
| `npm run build` | Generate the static website in `out/` |
| `npm run audit:seo` | Check content metadata, internal links, and available generated pages |
| `npm test` | Run the existing Vitest suite |
| `npm run verify` | Run static checks, asset checks, build, and SEO audit; does not run tests |
| `npm run indexnow:preview` | Preview the URL list without submitting it |
| `npm run indexnow:submit` | Submit URLs to IndexNow |

## Where things live

- `src/app/`: routes and page metadata.
- `src/components/ToolShell.tsx`: shared upload, configuration, cancellation, and download lifecycle.
- `src/components/tool/`: settings by task family, labeled fields, and previews.
- `src/lib/registry.ts`: tool names, accepted inputs, actions, and categories.
- `src/lib/tools/`: shared types, defaults, batch support, output extensions, and capability descriptions.
- `src/lib/workers/worker.ts`: thin worker dispatcher.
- `src/lib/processing/`: parsing, action families, budgets, and cancellable execution; PDF.js runs through a document-side controller with its own worker.
- `src/lib/csv.ts`, `export-safety.ts`, and `json-flatten.ts`: shared parsing, export, and flattening helpers.
- `src/lib/tool-guidance.ts`, `seo-content.ts`, `landing-pages.ts`, and `problem-pages*.ts`: guidance and search-oriented content.
- `blog/`: article Markdown and metadata.
- `public/`: assets, example files, and locally hosted OCR resources.

Before adding a tool, check whether an existing action can cover the task. Keep its registry entry, visible controls, worker behavior, limitations, and guidance consistent. Reuse the shared CSV export helper so column ordering and spreadsheet formula handling remain consistent.

## Deployment

Run `npm run build` and serve `out/` with directory indexes and a real 404 response. There is no `npm start` script: the production output is static.

`vercel.json` supplies Vercel headers and redirects. `public/_headers` supplies compatible static-host headers. `public/.htaccess` supplies equivalent Apache headers, redirects, directory indexes, and 404 handling when the relevant modules and overrides are enabled. Run `npm run host:sync` after editing `vercel.json`. These files are host-specific, so verify the deployed responses when changing hosting providers.

## Scope and maintenance

CSV inputs are limited to 100 MB; complex documents to 20 MB; regex replacement to 2 MB. Jobs allow at most 50 files, 500 MB combined input, 250,000 rows, 1,000 columns, 2 million cells, and 128 MB output, with a two-minute deadline. Individual actions can impose tighter limits. These limits do not guarantee a file will fit in device memory after parsing. Editing is deliberately limited to smaller files and the first 50 displayed rows, while preserving the remaining rows in the generated file.

Read [the code audit](AUDIT_REPORT.md) for implemented recommendations, declared converter limits, and the file-by-file inventory. Read [the security notes](SECURITY.md) for data handling and reporting. Unit tests import the real helpers and handlers; `__tests__/processing_regressions.test.ts` pins fixes for UTF-8 chunking, Excel value fidelity, Unicode text handling, lossless JSON formatting, and privacy-pattern coverage. Run `npm test` alongside `npm run verify` before deploying. Tests cannot establish runtime correctness of every conversion.

See [OCR asset provenance](ASSETS.md) for the reproducible asset update process.
