#!/usr/bin/env node
// Prerender the public /topics catalogue to static HTML and generate
// dist/sitemap.xml. Runs after `vite build` + `vite build --ssr src/entry-ssg.tsx`
// (see the postbuild:seo script). Each page is the client index.html shell with
// the SEO head block (between the SEO:START/END markers) swapped for per-page
// meta and the page body injected into #root — CloudFront then serves real HTML
// to crawlers while the SPA takes over on load.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const FRONTEND_ROOT = process.cwd();
const DIST = resolve(FRONTEND_ROOT, 'dist');
const SSG_ENTRY = resolve(FRONTEND_ROOT, 'dist-ssg/entry-ssg.js');
const BASE_URL = 'https://www.archeticto.com';

const { render, CATEGORY_INFO, TOPIC_CATEGORY, blogPosts } = await import(
  pathToFileURL(SSG_ENTRY).href
);

// ── Template with marker-delimited head block ────────────────────────────
const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const MARKER_RE = /<!-- SEO:START[\s\S]*?<!-- SEO:END -->/;
if (!MARKER_RE.test(template)) {
  throw new Error('SEO:START/SEO:END markers missing from dist/index.html');
}
if (!template.includes('<div id="root"></div>')) {
  throw new Error('empty #root not found in dist/index.html');
}

function writePage(urlPath, { headHtml, bodyHtml }) {
  const html = template
    .replace(MARKER_RE, headHtml)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  const outFile = join(DIST, urlPath.replace(/^\//, ''), 'index.html');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
}

// ── Prerender all topic routes ───────────────────────────────────────────
const routes = [
  '/topics',
  ...CATEGORY_INFO.map((c) => `/topics/category/${c.param}`),
  ...Object.keys(TOPIC_CATEGORY).map((slug) => `/topics/${slug}`),
];

const started = Date.now();
for (const route of routes) {
  writePage(route, await render(route));
}
console.log(
  `[prerender] wrote ${routes.length} static pages in ${((Date.now() - started) / 1000).toFixed(1)}s`,
);

// ── Sitemap ──────────────────────────────────────────────────────────────
// /login and /register are deliberately excluded: they are thin auth forms
// that Search Console reports as Soft 404 / low-value pages.
const staticRoutes = [
  '/',
  '/features',
  '/gallery',
  '/templates',
  '/pricing',
  '/blog',
  '/contact',
  '/about',
  '/terms',
  '/privacy',
];

const urls = [
  ...staticRoutes,
  ...blogPosts.map((p) => `/blog/${p.slug}`),
  ...routes,
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${BASE_URL}${u}</loc></url>`).join('\n')}
</urlset>
`;

writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
console.log(`[sitemap] wrote ${urls.length} URLs to dist/sitemap.xml`);
