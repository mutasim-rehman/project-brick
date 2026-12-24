// Unpacks a Claude design export (the single large .html file) into design/.
// Usage: npm run import:design -- "path/to/export.html"
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

export const pageNames = ['home', 'platform', 'hardware', 'how-it-works', 'killick-ai', 'pricing', 'contact', 'legal', 'policy', 'financials'];
const extensions = { 'text/javascript': 'js', 'font/woff2': 'woff2', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' };

function block(html, type) {
  const open = `<script type="__bundler/${type}">`;
  const start = html.indexOf(open);
  if (start < 0) throw new Error(`Not a design export: the "${type}" section is missing.`);
  return html.slice(start + open.length, html.indexOf('</script>', start + open.length)).trim();
}
const unpack = entry => entry.compressed ? gunzipSync(Buffer.from(entry.data, 'base64')) : Buffer.from(entry.data, 'base64');

const source = process.argv[2];
if (!source) throw new Error('Pass the export file: npm run import:design -- "path/to/export.html"');
const exported = await readFile(source, 'utf8');
const files = JSON.parse(block(exported, 'manifest'));
const order = JSON.parse(block(exported, 'page_order'));
if (order.length !== pageNames.length) throw new Error(`The export has ${order.length} pages but ${pageNames.length} are mapped. Update pageNames in this script.`);

await rm('design/pages', { recursive: true, force: true });
await rm('design/assets', { recursive: true, force: true });
await mkdir('design/pages', { recursive: true });
await mkdir('design/assets', { recursive: true });

const written = new Set();
async function save(name, content) {
  if (written.has(name)) return;
  written.add(name);
  await writeFile(`design/assets/${name}`, content);
}

for (const [index, id] of order.entries()) {
  const page = unpack(files[id]).toString('utf8');
  let template = JSON.parse(block(page, 'template'));
  for (const [assetId, entry] of Object.entries(JSON.parse(block(page, 'manifest')))) {
    const content = unpack(entry);
    let name = `${createHash('sha256').update(content).digest('hex').slice(0, 16)}.${extensions[entry.mime] || 'bin'}`;
    if (entry.mime === 'text/javascript') {
      const head = content.toString('utf8', 0, 400);
      name = head.includes('react-dom.production') ? 'react-dom.js' : head.includes('react.production') ? 'react.js' : 'dc-runtime.js';
    }
    await save(name, content);
    template = template.replaceAll(assetId, `/assets/${name}`);
  }
  await writeFile(`design/pages/${pageNames[index]}.html`, template);
}
console.log(`Imported ${order.length} pages and ${written.size} assets into design/.`);
