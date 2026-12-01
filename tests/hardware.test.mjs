import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from '../src/site/redesignRoutes.js';

const render = async path => (await loadRoute(path)).render();

test('hardware retains four devices and links to the hardware terms', async () => {
  const html = await render('/hardware');
  for (const id of ['nfc-badge', 'guard-tag', 'tool-tag', 'vehicle-gateway']) assert(html.includes(`id="${id}"`), id);
  assert.equal((html.match(/data-device="/g) || []).length, 4);
  assert(html.includes('href="/legal/hardware"'));
});

test('active page renderers expose the complete frontend flows', async () => {
  const [pricing, contact, learning, platform, about] = await Promise.all(['/pricing', '/contact', '/how-it-works', '/platform', '/about'].map(render));
  assert(pricing.includes('id="pricing-form"'));
  assert(pricing.includes('id="pricing-hardware"'));
  assert(pricing.includes('Pricing pending'));
  assert(contact.includes('data-request-step="2"'));
  assert(contact.includes('name="timezone"'));
  assert(contact.includes('Download my brief'));
  assert.equal((learning.match(/data-role-link=/g) || []).length, 15);
  assert(learning.includes('Training videos are being prepared'));
  assert(platform.includes('Workflow context and availability'));
  assert(about.includes('Atlantic Canadian'));
});
