import { readFile, writeFile } from 'node:fs/promises';
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const headers = config.headers.find(rule => rule.source === '/(.*)').headers;

// Path-specific Vercel rules, translated for other static hosts. Add a mapping when adding a rule.
const PATH_RULES = {
  '/_next/static/(.*)': { glob: '/_next/static/*', apache: '^/_next/static/' },
  '/tesseract/(.*)': { glob: '/tesseract/*', apache: '^/tesseract/' },
  '/(.*)opengraph-image(/?)': { glob: '/*opengraph-image*', apache: 'opengraph-image/?$' },
};
const pathRules = config.headers.filter(rule => rule.source !== '/(.*)').map((rule) => {
  const mapping = PATH_RULES[rule.source];
  if (!mapping) throw new Error(`No static-host mapping for vercel.json header source ${rule.source}`);
  return { ...mapping, headers: rule.headers };
});
const quote = (value) => value.replaceAll('"', '\\"');
const redirectSource = (source) => source.replace(/\{\/\}\?$/, '').replace(/\/$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const outputs = {
  'public/_headers': '/*\n' + headers.map(({ key, value }) => `  ${key}: ${value}`).join('\n') + '\n'
    + pathRules.map(({ glob, headers: ruleHeaders }) => `\n${glob}\n` + ruleHeaders.map(({ key, value }) => `  ${key}: ${value}`).join('\n') + '\n').join(''),
  'public/.htaccess': '# Generated from vercel.json by npm run host:sync\nOptions -MultiViews\nDirectoryIndex index.html\nErrorDocument 404 /404.html\n\n<IfModule mod_headers.c>\n'
    + headers.map(({ key, value }) => `  Header always set ${key} "${quote(value)}"`).join('\n') + '\n'
    + pathRules.map(({ apache, headers: ruleHeaders }) => `  <If "%{REQUEST_URI} =~ m#${apache}#">\n` + ruleHeaders.map(({ key, value }) => `    Header always set ${key} "${quote(value)}"`).join('\n') + '\n  </If>\n').join('')
    + '</IfModule>\n\n<IfModule mod_alias.c>\n'
    + config.redirects.map(({ source, destination, permanent }) => `  RedirectMatch ${permanent ? 301 : 302} ^${redirectSource(source)}/?$ ${destination}`).join('\n') + '\n</IfModule>\n',
};
for (const [path, content] of Object.entries(outputs)) {
  if (process.argv.includes('--check')) { if (await readFile(path, 'utf8') !== content) throw new Error(`Host configuration is stale: ${path}`); }
  else await writeFile(path, content);
}
console.log('Static host configuration matches vercel.json.');
