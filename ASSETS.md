# Local processing assets

The ten runtime files under `public/tesseract/` come from the pinned npm installation. They are served from the same origin; selected images and recognized text are not sent to an OCR service.

| Package | Copied files | Upstream |
| --- | --- | --- |
| `tesseract.js` | `dist/worker.min.js` | [Tesseract.js](https://github.com/naptha/tesseract.js) |
| `tesseract.js-core` | Four WASM variants and their `.wasm.js` loaders | [Tesseract.js Core](https://github.com/naptha/tesseract.js-core) |
| `@tesseract.js-data/eng` | `4.0.0/eng.traineddata.gz` | [Language data](https://github.com/naptha/tessdata) |

`public/tesseract/manifest.json` records the installed version, exact source file, repository, declared license, byte length, and SHA-256 checksum for each copy. The full English dataset matches the previous checked-in asset. The four core variants are retained for the runtime's SIMD and engine selection; none was removed without browser loading evidence.

After changing dependencies:

```sh
npm ci
npm run assets:sync
npm run assets:check
```

Review the manifest and asset diff together. `assets:check` is an integrity check; it does not exercise OCR recognition. PDF.js's worker is bundled from `pdfjs-dist` by webpack and does not have a manually copied public asset.

`vercel.json` is the source for static-host headers and redirects. Run `npm run host:sync` after changing it, and `npm run host:check` to detect drift. Apache requires `mod_headers`, `mod_alias`, and permission to apply the `.htaccess` directives. Actual deployed responses were not checked during this source audit.
