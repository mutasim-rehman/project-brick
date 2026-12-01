import { escapeHtml as e, download, readStorage, writeStorage } from './utils.js';
import { demoUrl, inlineLink, kicker, sectionTitle } from './redesignShell.js';
import { modules } from './content.js';
import { approvedPriceLists } from './commercialData.js';

export const currencies = ['CAD', 'USD', 'GBP', 'EUR', 'AUD', 'NZD'];
export const hardwareNames = ['NFC site badges', 'Guard Tags', 'Tool Tags', 'Vehicle gateways'];
const addOns = [
  ['native-ai', 'Native AI support', 'AI', 'Summaries, exception spotting and prepared reports, with human review.'],
  ['tools-tracking', 'Tools tracking', 'Tools', 'Tool tags with custody, handoffs and a live inventory picture across sites.'],
  ['vehicle-obd', 'Vehicle OBD sensor', 'Fleet', 'Vehicle tracking, maintenance alerts and compatible operating data.'],
  ['heavy-equipment', 'Heavy equipment tracker', 'Equipment', 'Tracking and maintenance data for excavators, loaders and other heavy equipment.'],
];
const initialConfig = { addOns: ['tools-tracking'] };
const presets = [['Small crew', 10], ['Growing', 25], ['Mid-size', 50], ['Large', 100], ['Multi-site', 200]];
const quantity = (n, fallback = 0) => Number.isFinite(Number(n)) ? Math.min(10000, Math.max(0, Math.round(Number(n)))) : fallback;
export function normalizeConfig(value = {}) {
  const v = value && typeof value === 'object' ? value : {};
  return { currency: currencies.includes(v.currency) ? v.currency : 'CAD', employees: Math.max(1, quantity(v.employees, 25)), sites: Math.max(1, quantity(v.sites, 1)), annual: v.annual === true, modules: [...new Set(Array.isArray(v.modules) ? v.modules.filter(id => modules.some(m => m.id === id)) : ['people', 'work'])], hardware: hardwareNames.map((_, i) => quantity(v.hardware?.[i])), onboarding: v.onboarding === true, addOns: [...new Set(Array.isArray(v.addOns) ? v.addOns.filter(id => addOns.some(item => item[0] === id)) : [])] };
}
// Commercial data remains absent until an approved regional list is supplied.
export function calculate(value, list = approvedPriceLists[normalizeConfig(value).currency] || null) {
  const config = normalizeConfig(value);
  if (!list || list.currency !== config.currency || !list.version || ![list.base, list.seat, list.module, list.setup, list.annualDiscount, ...Array.from({ length: 4 }, (_, i) => list.hardware?.[i])].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) || list.annualDiscount > 1) return { available: false, recurring: null, billed: null, oneTime: null, version: null };
  const round = n => Math.round(n * 100) / 100;
  const recurring = round((list.base + config.employees * list.seat + config.modules.length * list.module) * (config.annual ? 1 - list.annualDiscount : 1));
  return { available: true, recurring, billed: round(recurring * (config.annual ? 12 : 1)), oneTime: round(config.hardware.reduce((sum, n, i) => sum + n * list.hardware[i], 0) + (config.onboarding ? list.setup : 0)), version: list.version };
}
export function snapshot(value = {}) {
  return { schemaVersion: 1, status: 'draft-not-submitted', timestampUTC: new Date().toISOString(), configuration: normalizeConfig(value), pricing: calculate(value) };
}
export function pricingPage() {
  return `<div class="blueprint-band pricing-band">
  <section class="wrap pricing-hero center">${kicker('Sheet 05 / Pricing')}<h1>Simple pricing that <em>grows with your crew.</em></h1><p class="hero-lede">Start with the core platform. Add only what your sites need.</p></section>
  <section class="wrap pricing-layout" aria-label="Configure pricing"><form id="pricing-form" class="planner-form">
    <fieldset class="panel pricing-block"><legend class="sr-only">How big is your team?</legend><h2><span class="number-badge">01</span> How big is your team?</h2>
      <div class="team-control"><button type="button" data-team-step="-1" aria-label="Remove one employee">−</button><input name="employees" type="number" min="1" max="10000" value="25" required aria-label="Number of employees"><button type="button" data-team-step="1" aria-label="Add one employee">+</button><span>employees</span></div>
      <input id="employee-range" type="range" min="1" max="300" value="25" aria-label="Adjust number of employees"><div class="range-ticks" aria-hidden="true"><span>1</span><span>50</span><span>100</span><span>150</span><span>200</span><span>250</span><span>300+</span></div>
      <div class="pill-tabs team-presets">${presets.map(([label, count]) => `<button type="button" data-team-size="${count}" aria-pressed="${count === 25}">${label} · ${count}</button>`).join('')}</div>
    </fieldset>
    <fieldset class="panel pricing-block"><legend class="sr-only">Choose your add-ons</legend><div class="heading-row"><h2><span class="number-badge">02</span> Choose your add-ons</h2><span class="kicker">Optional</span></div>
      <div class="addon-grid">${addOns.map(([id, title, tag, copy]) => `<label class="addon-card"><input type="checkbox" name="add-ons" value="${id}" ${id === 'tools-tracking' ? 'checked' : ''}><span><strong>${title}</strong><small>${copy}</small><span class="kicker">Quoted</span></span><span class="kicker">${tag}</span></label>`).join('')}</div>
    </fieldset>
    <div class="panel included"><p class="kicker">Every plan includes</p><ul><li>People & workforce</li><li>Work & communication</li><li>Safety & compliance</li><li>Vehicle & equipment records</li><li>Office reports & exceptions</li><li>Human review on every record</li></ul></div>
    <details class="panel pricing-block pricing-details" id="pricing-hardware"><summary>Currency, billing and hardware quantities</summary><div class="form-grid"><label>Currency<select name="currency">${currencies.map(c => `<option>${c}</option>`).join('')}</select></label><label>Active sites<input name="sites" type="number" min="1" max="10000" value="1" required></label><label>Billing period<select name="billing"><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label></div>
      <fieldset class="optional-workflows"><legend>Workflows to discuss</legend>${modules.map(module => `<label><input name="modules" type="checkbox" value="${module.id}" ${['people', 'work'].includes(module.id) ? 'checked' : ''}> ${e(module.title)}</label>`).join('')}</fieldset>
      <div class="form-grid">${hardwareNames.map((name, i) => `<label>${name}<input name="hardware-${i}" type="number" value="0" min="0" max="10000" required></label>`).join('')}</div>
      <label class="selection-row"><input type="checkbox" name="onboarding"> Discuss implementation and onboarding</label>
    </details>
  </form><aside class="panel pricing-summary" aria-label="Your pricing estimate">
    <p class="kicker">Your estimate</p><div class="summary-price" aria-live="polite"><strong>Pricing pending</strong><p>Approved regional prices are not available yet.</p></div>
    <div id="configuration-summary" aria-live="polite" aria-atomic="true"></div>
    <a class="button primary" id="request-quote" href="/book-a-demo?interest=pricing">Request a quote</a><a class="button secondary" href="${demoUrl}">Start free 30-day demo</a>
    <div class="pricing-draft"><button type="button" id="save-config">Save on this device</button><button type="button" id="download-config">Download configuration</button><a id="discuss-config" class="inline-link" href="/contact">Discuss this configuration</a><button type="button" id="reset-config">Reset configuration</button></div><p id="pricing-status" role="status">Your saved configuration stays on this device.</p>
  </aside></section></div>
  <section class="wrap section pricing-questions" id="pricing-questions">${sectionTitle('Questions', 'Pricing, answered.')}${[
    ['How is the employee price worked out?', 'The estimate depends on active employees, region and billing period. Approved rates will appear when available.'],
    ['Do I need any add-ons?', 'Add-ons are optional. Choose them if your sites need AI support, tool tracking or connected equipment.'],
    ['Is the sensor and tracker hardware included?', 'Hardware is quoted separately from recurring software.'],
    ['What counts as an employee?', 'Start with the people you expect to manage in Site Killick. Confirm eligibility and billing details when you request a quote.'],
  ].map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</section>
  <section class="wrap pricing-cta"><div class="panel next-step"><div>${kicker('Still deciding?')}<h2>Questions before you lock in?</h2><p>Talk through your setup with us and see how it would work on your sites.</p></div><div class="next-actions"><a class="button secondary" href="/book-a-demo">Book a demo</a>${inlineLink('#main', 'Back to your estimate ↑')}</div></div></section>`;
}
export function bindPricing() {
  const form = document.querySelector('#pricing-form'); if (!form) return;
  const status = document.querySelector('#pricing-status');
  const range = document.querySelector('#employee-range');
  const teamButtons = [...form.querySelectorAll('[data-team-size]')];
  let initial = readStorage('sk-configuration', initialConfig);
  try { const shared = new URLSearchParams(location.search).get('config'); if (shared) initial = JSON.parse(shared); } catch { status.textContent = 'That shared configuration could not be read. Start a new one below.'; }
  const apply = value => {
    const c = normalizeConfig(value); form.elements.currency.value = c.currency; form.elements.employees.value = c.employees; form.elements.sites.value = c.sites; form.elements.billing.value = c.annual ? 'annual' : 'monthly';
    form.querySelectorAll('[name="modules"]').forEach(el => el.checked = c.modules.includes(el.value));
    form.querySelectorAll('[name="add-ons"]').forEach(el => el.checked = c.addOns.includes(el.value));
    c.hardware.forEach((n, i) => form.elements[`hardware-${i}`].value = n); form.elements.onboarding.checked = c.onboarding; range.value = Math.min(c.employees, Number(range.max));
  };
  const read = () => normalizeConfig({ currency: form.elements.currency.value, employees: form.elements.employees.value, sites: form.elements.sites.value, annual: form.elements.billing.value === 'annual', modules: [...form.querySelectorAll('[name="modules"]:checked')].map(el => el.value), hardware: hardwareNames.map((_, i) => form.elements[`hardware-${i}`].value), onboarding: form.elements.onboarding.checked, addOns: [...form.querySelectorAll('[name="add-ons"]:checked')].map(el => el.value) });
  function update() {
    const c = read();
    teamButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.teamSize) === c.employees)));
    range.style.setProperty('--range-position', (Number(range.value) - 1) / (Number(range.max) - 1) * 100 + '%');
    document.querySelector('#configuration-summary').innerHTML = `<dl class="summary-list"><div><dt>Team</dt><dd>${c.employees.toLocaleString()} people / ${c.sites.toLocaleString()} ${c.sites === 1 ? 'site' : 'sites'}</dd></div><div><dt>Billing</dt><dd>${c.annual ? 'Annual' : 'Monthly'} · ${c.currency}</dd></div><div><dt>Workflows</dt><dd>${c.modules.length} selected</dd></div><div><dt>Hardware</dt><dd>${c.hardware.reduce((s, n) => s + n, 0).toLocaleString()} devices</dd></div><div><dt>Onboarding</dt><dd>${c.onboarding ? 'Requested' : 'Not selected'}</dd></div></dl>${c.addOns.length ? `<ul class="quoted-addons">${addOns.filter(([id]) => c.addOns.includes(id)).map(([, title]) => `<li><span>${title}</span><span>Quoted</span></li>`).join('')}</ul>` : ''}`;
    const total = calculate(c);
    if (total.available) {
      const money = n => new Intl.NumberFormat(undefined, { style:'currency', currency:c.currency }).format(n);
      document.querySelector('.summary-price').innerHTML = `<span>Software · ${c.annual ? 'annual billing' : 'monthly billing'}</span><strong>${money(total.billed)}</strong><p>${money(total.recurring)} per month equivalent</p><p>Hardware and onboarding: ${money(total.oneTime)} one-time</p><p>Tax excluded. Price-list ${e(total.version)}. A planning estimate only; no price hold.</p>`;
    } else document.querySelector('.summary-price').innerHTML = '<strong>Pricing pending</strong><p>Approved regional prices are not available yet.</p>';
    const encoded = encodeURIComponent(JSON.stringify(c));
    document.querySelector('#discuss-config').href = '/contact?config=' + encoded;
    document.querySelector('#request-quote').href = '/book-a-demo?interest=pricing&config=' + encoded;
  }
  if (location.hash === '#pricing-hardware') document.querySelector('#pricing-hardware').open = true;
  apply(initial); update();
  form.addEventListener('submit', event => event.preventDefault());
  function setTeam(value) {
    form.elements.employees.value = Math.max(1, quantity(value, 25));
    range.value = Math.min(Number(form.elements.employees.value), Number(range.max));
    update();
  }
  form.addEventListener('input', event => {
    if (event.target === range) form.elements.employees.value = range.value;
    else if (event.target.name === 'employees') range.value = Math.max(1, Math.min(Number(event.target.value), Number(range.max)));
    update();
  });
  teamButtons.forEach(button => button.addEventListener('click', () => setTeam(Number(button.dataset.teamSize))));
  form.querySelectorAll('[data-team-step]').forEach(button => button.addEventListener('click', () => setTeam(read().employees + Number(button.dataset.teamStep))));
  document.querySelector('#save-config').onclick = () => { if (validate()) status.textContent = writeStorage('sk-configuration', read()) ? 'Configuration saved on this device. Nothing has been submitted.' : 'Browser storage is unavailable. Download your configuration instead.'; };
  document.querySelector('#download-config').onclick = () => { if (validate()) { download('site-killick-configuration.json', JSON.stringify(snapshot(read()), null, 2)); status.textContent = 'Configuration downloaded as a planning draft.'; } };
  document.querySelector('#reset-config').onclick = () => { apply(initialConfig); update(); const cleared = writeStorage('sk-configuration', null); history.replaceState(null, '', '/pricing'); status.textContent = cleared ? 'Configuration reset and saved draft cleared.' : 'Configuration reset. Browser storage could not be updated.'; };
  function validate() {
    const invalid = form.querySelector(':invalid');
    if (!invalid) return true;
    const details = invalid.closest('details');
    if (details) details.open = true;
    return form.reportValidity();
  }
  for (const id of ['discuss-config', 'request-quote']) document.getElementById(id).onclick = event => { if (!validate()) event.preventDefault(); };
}
