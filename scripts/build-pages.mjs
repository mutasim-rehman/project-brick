import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { loadEnv } from 'vite';

// Each public URL receives crawlable HTML as well as the interactive client app.
globalThis.__SITE_BUILD_ENV__ = loadEnv('production', process.cwd(), 'VITE_');
globalThis.location = new URL('http://localhost/');
const { loadRoute, publicPaths } = await import('../src/site/redesignRoutes.js');
const { renderShell } = await import('../src/site/redesignShell.js');
const { metadata, siteOrigin } = await import('../src/site/metadata.js');
const { escapeHtml } = await import('../src/site/utils.js');
const shell = await readFile('dist/index.html','utf8');
for (const path of publicPaths) {
  globalThis.location = new URL(path, 'http://localhost');
  const page = await loadRoute(path);
  const file=`dist${path==='/'?'':path}/index.html`;
  await mkdir(dirname(file),{recursive:true});
  const markup = renderShell(path, page.render());
  const data=metadata(path);
  const tags=`<meta name="robots" content="${data.noindex ? 'noindex, follow' : 'index, follow'}">${data.canonical ? `<link rel="canonical" href="${escapeHtml(data.canonical)}">` : ''}<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(data.title)}"><meta property="og:description" content="${escapeHtml(data.description)}"><meta property="og:url" content="${escapeHtml(data.canonical)}"><meta property="og:image" content="${escapeHtml(data.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(data.title)}"><meta name="twitter:description" content="${escapeHtml(data.description)}"><meta name="twitter:image" content="${escapeHtml(data.image)}">`;
  const html=shell.replace(/<title>.*?<\/title>/,`<title>${escapeHtml(data.title)}</title>`).replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${escapeHtml(data.description)}">`).replace('</head>',`${tags}</head>`).replace('<div id="app"></div>',`<div id="app">${markup}</div>`);
  await writeFile(file,html);
}
const missing = await loadRoute('/404');
await writeFile('dist/404.html',shell.replace(/<title>.*?<\/title>/,'<title>Page not found — Site Killick</title>').replace('</head>','<meta name="robots" content="noindex, follow"></head>').replace('<div id="app"></div>',`<div id="app">${renderShell('/404', missing.render())}</div>`));
const origin=siteOrigin();
const indexable=publicPaths.filter(path => !metadata(path).noindex);
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexable.map(path=>`<url><loc>${escapeHtml(origin + (path === '/' ? '/' : path))}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt',origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
console.log(`Generated ${publicPaths.length} directly accessible, pre-rendered pages and 404.html.`);
