import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { policies } from '../src/site/content.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.env.SITE_URL || 'http://127.0.0.1:5173';
const output = 'artifacts/client-redesign';
const routes = ['/', '/platform', '/hardware', '/how-it-works', '/killick-ai', '/pricing', '/book-a-demo', '/legal', '/legal/terms'];
const widths = [390, 834, 1440];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });

try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && response.request().resourceType() === 'image') problems.push(response.url()); });
  const open = async (route) => {
    await page.goto(root + route, { waitUntil: 'domcontentloaded' });
    await page.locator('.theme-toggle svg:visible').waitFor();
    assert.equal(await page.locator('main h1').count(), 1, route);
  };

  for (const theme of ['dark', 'light']) {
    await open('/');
    if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('.theme-toggle').click();
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      for (const route of routes) {
        await open(route);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme} overflow on ${route} at ${width}`);
        if (route === '/platform') {
          const images = await page.locator('.platform-hero .product-image img:visible').all();
          assert.equal(images.length, 1);
          await images[0].evaluate(img => img.decode());
        }
        if (process.env.CAPTURE_REDESIGN) {
          const name = route.slice(1).replaceAll('/', '-') || 'home';
          await page.screenshot({ path: `${output}/${name}-${width}-${theme}.png` });
        }
      }
    }
  }

  for (const policy of policies) {
    const path = '/legal/' + policy.slug;
    await open(path);
    assert.equal(await page.locator('main h1').innerText(), policy.title);
    assert.equal(await page.locator('.policy-nav [aria-current="page"]').getAttribute('href'), path);
  }
  for (const route of ['/about', '/contact', '/not-found', '/legal/terms/extra']) await open(route);

  await open('/');
  await page.getByRole('tab', { name: /tool storage/i }).click();
  assert.match(await page.locator('#area-panel').innerText(), /laser level/i);
  await page.locator('[data-area-map="office"]').click();
  assert.match(await page.locator('#area-panel').innerText(), /invoice/i);
  await page.getByRole('tab', { name: /site office/i }).focus();
  await page.keyboard.press('Home');
  assert.match(await page.locator('#area-panel').innerText(), /clock out/i);

  await open('/platform');
  await page.getByRole('tab', { name: 'Search', exact: true }).click();
  assert.match(await page.locator('#product-command-panel').innerText(), /find projects/i);
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  assert.equal(await page.locator('.platform-redesign').getAttribute('data-screens'), 'dark');
  await page.locator('#reports .product-image img:visible').scrollIntoViewIfNeeded();
  await page.locator('#reports .product-image img:visible').evaluate(img => img.decode());
  await open('/platform?module=tools');
  await page.locator('[data-review-example]').click();
  assert.match(await page.locator('[data-example-result]').innerText(), /custody handoff/i);
  await page.locator('[data-reset-example]').click();
  assert.equal(await page.locator('[data-example-result]').innerText(), 'Example reset.');

  await open('/hardware');
  const device = page.locator('#nfc-badge');
  await device.getByRole('tab', { name: /Attendance/ }).click();
  assert.match(await device.locator('.device-record').innerText(), /Clock-in/i);

  await open('/how-it-works?role=foreman');
  assert.equal(await page.getByRole('tab', { name: 'Foreman', exact: true }).getAttribute('aria-selected'), 'true');
  assert.equal(await page.getByRole('tab').count(), 15);
  await page.locator('[data-role-link="equipment-operator"]').click();
  assert.match(await page.locator('#role-panel').innerText(), /pre-start checklist/i);
  await page.goBack();
  await page.getByRole('tab', { name: 'Foreman', exact: true, selected: true }).waitFor();
  await page.getByText('Read the onboarding and training guide', { exact: true }).click();
  assert.equal(await page.locator('.learning-checklist li:visible').count(), 7);

  await open('/killick-ai');
  await page.getByRole('tab', { name: /multiple languages/i }).click();
  assert.match(await page.locator('#ai-panel').innerText(), /almacén/i);

  await open('/pricing');
  await page.getByRole('button', { name: 'Mid-size · 50' }).click();
  await page.getByRole('button', { name: 'Add one employee' }).click();
  assert.equal(await page.locator('[name="employees"]').inputValue(), '51');
  await page.getByRole('checkbox', { name: /Native AI support/ }).check();
  await page.getByText('Currency, billing and hardware quantities', { exact: true }).click();
  await page.locator('[name="currency"]').selectOption('USD');
  await page.locator('[name="billing"]').selectOption('annual');
  await page.locator('#save-config').click();
  await page.reload();
  await page.locator('.theme-toggle svg:visible').waitFor();
  assert.equal(await page.locator('[name="employees"]').inputValue(), '51');
  assert.equal(await page.locator('[name="currency"]').inputValue(), 'USD');
  assert(await page.getByRole('checkbox', { name: /Native AI support/ }).isChecked());
  await page.locator('#request-quote').click();
  await page.locator('#demo-form').waitFor();
  assert.match(await page.locator('#demo-config').innerText(), /51 people · USD/);
  assert.equal(await page.locator('[name="interest"]').inputValue(), 'pricing');
  assert.equal(await page.locator('[name="workers"]').inputValue(), '51');
  for (const [name, value] of Object.entries({ name: 'QA Visitor', email: 'qa@example.com', company: 'Example Construction', message: 'Review our attendance.' })) {
    await page.locator(`[name="${name}"]`).fill(value);
  }
  if (await page.getByRole('button', { name: 'Download demo request' }).count()) {
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download demo request' }).click();
    const download = await event;
    const payload = JSON.parse(await readFile(await download.path(), 'utf8'));
    assert.equal(payload.qualification.company, 'Example Construction');
    assert.equal(payload.configuration.employees, 51);
    assert(payload.configuration.addOns.includes('native-ai'));
    assert.equal(payload.status, 'draft-not-submitted');
  }
  await open('/pricing');
  await page.locator('#discuss-config').click();
  await page.locator('#carried-config').getByText(/51 people/).waitFor();
  for (const [name, value] of Object.entries({ name: 'QA Visitor', email: 'qa@example.com', company: 'Example Construction', region: 'Canada', message: 'Review attendance records.' })) {
    await page.locator(`[name="${name}"]`).fill(value);
  }
  await page.locator('#request-next').click();
  await page.locator('#request-next').click();
  assert.match(await page.locator('#request-review').innerText(), /Example Construction/);

  await page.setViewportSize({ width: 390, height: 844 });
  await open('/');
  await page.locator('.menu-toggle').click();
  assert(await page.locator('#mobile-nav').isVisible());
  await page.keyboard.press('Escape');
  assert(!(await page.locator('#mobile-nav').isVisible()));
  await page.locator('.menu-toggle').click();
  await page.locator('#mobile-nav').getByRole('link', { name: 'Killick AI' }).click();
  await page.locator('#ai-panel').waitFor();
  assert(!(await page.locator('#mobile-nav').isVisible()));
  assert.deepEqual(problems, []);
  console.log(`Passed Chrome checks for ${routes.length} page designs in dark and light modes at ${widths.join(', ')} px, all ${policies.length} policies, and the core interactive flows.`);
} finally {
  await browser.close();
}
