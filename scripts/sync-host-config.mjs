import { readFile, writeFile } from 'node:fs/promises';
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const headers = config.headers.find(rule => rule.source === '/(.*)').headers;
const outputs = {
  'public/_headers': '/*\n' + headers.map(({ key, value }) => `  ${key}: ${value}`).join('\n') + '\n',
  'public/.htaccess': '# Generated from vercel.json by npm run host:sync\nOptions -MultiViews\nDirectoryIndex index.html\nErrorDocument 404 /404.html\n\n<IfModule mod_headers.c>\n' + headers.map(({ key, value }) => `  Header always set ${key} "${value.replaceAll('"', '\\"')}"`).join('\n') + '\n</IfModule>\n\n<IfModule mod_alias.c>\n' + config.redirects.map(({ source, destination, permanent }) => `  RedirectMatch ${permanent ? 301 : 302} ^${source.replace(/\/$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?$ ${destination}`).join('\n') + '\n</IfModule>\n',
};
for (const [path, content] of Object.entries(outputs)) {
  if (process.argv.includes('--check')) { if (await readFile(path, 'utf8') !== content) throw new Error(`Host configuration is stale: ${path}`); }
  else await writeFile(path, content);
}
console.log('Static host configuration matches vercel.json.');
