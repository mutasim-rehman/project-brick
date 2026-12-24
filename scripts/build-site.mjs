// Turns the imported design (design/) into a static website (dist/).
import { readFile, writeFile, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'VITE_');
const origin = /^https:\/\//.test(env.VITE_SITE_URL || '') ? new URL(env.VITE_SITE_URL).origin : '';
const escapeHtml = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const pages = {
  home: ['/', 'Site Killick connects your people, work, safety, tools and fleet. Leave the site at the site.'],
  platform: ['/platform', 'One app for the whole site: crew, projects, safety, payroll, invoicing and reports.'],
  hardware: ['/hardware', 'The site badge, Guard Tag, Tool Tag and vehicle gateway.'],
  'how-it-works': ['/how-it-works', 'Workflows for each construction role.'],
  'killick-ai': ['/killick-ai', 'The assistant built into Site Killick. A person always approves.'],
  pricing: ['/pricing', 'Calculate your Site Killick price.'],
  contact: ['/contact', 'Book a walkthrough, start a free trial or request a written quote.'],
  legal: ['/legal', 'Site Killick policies.'],
  policy: ['/legal/policy', 'Site Killick policy details.'],
  financials: ['/financials', 'Payroll, expenses, invoicing and job cost in Site Killick.'],
};
const links = { Main: '/', Platform: '/platform', Hardware: '/hardware', HowItWorks: '/how-it-works', KillickAI: '/killick-ai', Pricing: '/pricing', Contact: '/contact', Legal: '/legal', LegalPolicy: '/legal/policy', Financials: '/financials' };

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
await cp('design/assets', 'dist/assets', { recursive: true });
await cp('public/redesign/screens', 'dist/assets/screens', { recursive: true });
await cp('public/favicon.svg', 'dist/favicon.svg');
await cp('design/site.js', 'dist/assets/site.js');
await writeFile('dist/assets/screen-pending.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 980"><rect width="1600" height="980" fill="#0b0b0b"/><text x="800" y="500" fill="#8a8a8a" font-family="sans-serif" font-size="48" text-anchor="middle">Screenshot pending</text></svg>');

// Match the design's screenshot IDs to the screenshots held in this project.
const available = new Set(await readdir('public/redesign/screens'));
const map = Object.entries(JSON.parse(await readFile('design/screens.json', 'utf8')));
const sources = {};
for (const name of Object.keys(pages)) sources[name] = await readFile(`design/pages/${name}.html`, 'utf8');
const ids = new Set(Object.values(sources).flatMap(s => [...s.matchAll(/["']([0-9a-f]{32})["']/g)].map(m => m[1])));
const shots = {};
const pending = [];
for (const id of ids) {
  const match = map.find(([prefixes]) => prefixes.split(' ').some(prefix => id.startsWith(prefix)));
  const file = match && `${match[1]}-${match[0].split(' ').findIndex(p => id.startsWith(p)) === 0 ? 'dark' : 'light'}.webp`;
  if (file && available.has(file)) shots[id] = `/assets/screens/${file}`;
  else pending.push(id);
}
const config = { shots, apiBase: (env.VITE_API_BASE || '').replace(/\/$/, ''), contactEmail: env.VITE_CONTACT_EMAIL || 'connect@sitekillick.com' };
await writeFile('dist/assets/config.js', `window.SK_CONFIG=${JSON.stringify(config)};`);

// Fails loudly if a new export changes the code this build hooks into.
function replace(source, from, to, label) {
  if (!source.includes(from)) throw new Error(`The design changed: could not find the ${label}.`);
  return source.replaceAll(from, to);
}

for (const [name, [route, description]] of Object.entries(pages)) {
  let html = sources[name];
  html = html.replace(/\b(Main|Platform|Hardware|HowItWorks|KillickAI|Pricing|Contact|LegalPolicy|Legal|Financials)\.dc\.html/g, (_, page) => links[page]);
  html = html.replaceAll("indexOf('LegalPolicy')", "indexOf('/legal/policy')");
  html = html.replaceAll("'/_blob/' + id", 'window.skShot(id)');
  if (name === 'contact') html = replace(html, 'this.setState({ sent: true }); }', 'window.skSubmit(e.target).then(ok => { if (ok) this.setState({ sent: true }); }); }', 'contact form');
  // Stops the browser requesting the literal "{{...}}" text before the page has started.
  html = html.replace(/(<img\b[^>]*?) src="\{\{/g, '$1 sc-camel-src="{{');
  if (/\.dc\.html|_blob/.test(html)) throw new Error(`${name}: a design link or screenshot reference was not converted.`);

  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const url = origin ? `${origin}${route === '/' ? '/' : route}` : '';
  const head = `<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="${origin && !route.startsWith('/legal') ? 'index, follow' : 'noindex, follow'}">
${url ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : ''}
<meta property="og:title" content="${title}"><meta property="og:description" content="${escapeHtml(description)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>html{background:#0A2342}html[data-theme=light]{background:#F3F6FA}</style>
<script>try{if(localStorage.getItem('sk-theme')==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}</script>
<script src="/assets/config.js"></script><script src="/assets/site.js"></script>
<script src="/assets/react.js"></script><script src="/assets/react-dom.js"></script>
`;
  html = replace(html, '<script src="/assets/dc-runtime.js"></script>', `${head}<script src="/assets/dc-runtime.js"></script>`, 'page runtime');
  const directory = `dist${route === '/' ? '' : route}`;
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html);
}

// Addresses from the previous site keep working.
const redirect = to => `<!doctype html><meta charset="utf-8"><title>Site Killick</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Continue</a>`;
for (const [from, to] of [['book-a-demo', '/contact?intent=walkthrough'], ['about', '/'], ['sign-in', '/']]) {
  await mkdir(`dist/${from}`, { recursive: true });
  await writeFile(`dist/${from}/index.html`, redirect(to));
}
for (const slug of ['terms', 'privacy', 'cookies', 'acceptable-use', 'accessibility', 'subscription', 'hardware', 'service', 'data-processing', 'ai', 'security']) {
  await mkdir(`dist/legal/${slug}`, { recursive: true });
  await writeFile(`dist/legal/${slug}/index.html`, redirect(`/legal/policy#${slug}`));
}
await writeFile('dist/404.html', redirect('/'));
const indexable = Object.values(pages).map(([route]) => route).filter(route => !route.startsWith('/legal'));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${origin ? indexable.map(route => `<url><loc>${origin}${route}</loc></url>`).join('') : ''}</urlset>`);
await writeFile('dist/robots.txt', origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
console.log(`Built ${Object.keys(pages).length} pages. Screenshots: ${Object.keys(shots).length} matched, ${pending.length} pending.`);
