#!/usr/bin/env node

const SITE_ORIGIN = 'https://happycsv.com';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const INDEXNOW_KEY = '2b99c1ffce4d6c537b56bed52873a8a7';
const KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const requestedUrls = args.filter((arg) => !arg.startsWith('--'));

function normalizeUrl(value) {
  const url = new URL(value, SITE_ORIGIN);
  if (url.origin !== SITE_ORIGIN) {
    throw new Error(`IndexNow URL must belong to ${SITE_ORIGIN}: ${value}`);
  }
  return url.href;
}

async function urlsFromSitemap() {
  const response = await fetch(`${SITE_ORIGIN}/sitemap.xml`, {
    headers: { 'user-agent': 'HappyCSV IndexNow submission script' },
  });

  if (!response.ok) {
    throw new Error(`Could not fetch the production sitemap (${response.status}). Deploy the site before submitting.`);
  }

  const xml = await response.text();
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => normalizeUrl(match[1]));
}

const urlList = [...new Set(
  requestedUrls.length > 0
    ? requestedUrls.map(normalizeUrl)
    : await urlsFromSitemap(),
)];

if (urlList.length === 0) {
  throw new Error('No URLs were supplied or found in the production sitemap.');
}

if (urlList.length > 10_000) {
  throw new Error('IndexNow accepts at most 10,000 URLs in one request.');
}

const payload = {
  host: new URL(SITE_ORIGIN).hostname,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

if (dryRun) {
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  process.exit(0);
}

const keyResponse = await fetch(KEY_LOCATION);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== INDEXNOW_KEY) {
  throw new Error(`IndexNow key is not live at ${KEY_LOCATION}. Deploy the site before submitting.`);
}

const response = await fetch(INDEXNOW_ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

if (!response.ok) {
  const detail = (await response.text()).trim();
  throw new Error(`IndexNow rejected the submission (${response.status})${detail ? `: ${detail}` : ''}`);
}

process.stdout.write(`IndexNow accepted ${urlList.length} HappyCSV URL${urlList.length === 1 ? '' : 's'} (${response.status}).\n`);
