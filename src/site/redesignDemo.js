import { api, apiBase, download, escapeHtml as e } from './utils.js';
import { contactEmail } from './shared.js';
import { normalizeConfig } from './pricing.js';
import { inlineLink, kicker } from './redesignShell.js';

const interests = { demo: 'Book a demo', trial: 'Start a free 30-day demo', hardware: 'Get a hardware quote', pricing: 'Request a pricing quote' };
const workerRanges = [[1, '1–5'], [6, '6–10'], [11, '11–25'], [26, '26–50'], [51, '51–100'], [101, '101–200'], [201, '201+']];

function requestContext() {
  const params = new URLSearchParams(location.search);
  const interest = params.get('interest');
  let configuration = null;
  let invalidConfig = false;
  try {
    if (params.has('config')) configuration = normalizeConfig(JSON.parse(params.get('config')));
  } catch {
    invalidConfig = true;
  }
  return { interest: Object.hasOwn(interests, interest) ? interest : 'demo', role: (params.get('role') || '').slice(0, 100), configuration, invalidConfig };
}

export function bookDemoPage() {
  const context = requestContext();
  return `<section class="blueprint-band book-band"><div class="wrap book-layout">
    <div class="book-copy">${kicker('Sheet 06 / Book a demo')}<h1>Start with the problem you want to solve.</h1><p class="hero-lede">Tell us a little about your operation. We’ll walk through the workflows for your roles and scope a pilot that fits your sites.</p>
    <ol class="demo-agenda">${[['We review your details', 'Team size, sites and the pain point you named.'], ['A walkthrough for your roles', 'Owner, office and field — the workflows that matter to you.'], ['A pilot plan and quote', 'Subscription options and any hardware your sites need.']].map(([title, copy], i) => `<li><span>0${i + 1}</span><div><strong>${title}</strong><p>${copy}</p></div></li>`).join('')}</ol>
    <p class="book-contact">${contactEmail ? `Prefer email? <a href="mailto:${e(contactEmail)}">${e(contactEmail)}</a>` : inlineLink('/contact', 'Need to include a preferred meeting time? →')}</p>
    <div id="demo-config">${context.configuration ? `<div class="panel"><p class="kicker">Configuration attached</p><p>${context.configuration.employees} people · ${context.configuration.currency}</p>${inlineLink('/pricing?config=' + encodeURIComponent(JSON.stringify(context.configuration)), 'Edit configuration →')}</div>` : ''}</div></div>
    <form class="panel demo-form" id="demo-form" method="post"><div class="card-strip">${kicker('Demo request')}<span>Form 06-A</span></div><div class="demo-fields">
      <div class="form-grid"><label>Full name *<input name="name" required maxlength="100" autocomplete="name"></label><label>Work email *<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Company *<input name="company" required maxlength="160" autocomplete="organization"></label><label>Phone<input name="phone" type="tel" maxlength="50" autocomplete="tel"></label></div>
      <label>I’d like to *<select name="interest" required>${Object.entries(interests).map(([key, label]) => `<option value="${key}" ${key === context.interest ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      <label>Number of workers *<select name="workers" required><option value="">Select...</option>${workerRanges.map(([floor, label], index) => `<option value="${floor}" ${context.configuration && context.configuration.employees >= floor && context.configuration.employees < (workerRanges[index + 1]?.[0] || Infinity) ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      <label>Main pain point<textarea name="message" rows="4" maxlength="2000" placeholder="e.g. Chasing missing clock-outs before payroll">${context.role ? e('I would like to explore the ' + context.role + ' workflow.') : ''}</textarea></label>
      <div class="heading-row demo-submit"><p>* Required. See our ${inlineLink('/legal/privacy', 'Privacy Policy')}.</p><button type="submit" class="button primary">${apiBase ? 'Request my demo' : contactEmail ? 'Open email draft' : 'Download demo request'}</button></div>
      <p id="demo-status" role="status">${context.invalidConfig ? 'The shared configuration could not be read. You can still prepare a request.' : !apiBase && !contactEmail ? 'This preview prepares a local copy of your request.' : ''}</p>
    </div></form></div></section>`;
}

export function bindBookDemo() {
  const form = document.querySelector('#demo-form');
  const status = document.querySelector('#demo-status');
  const submit = form.querySelector('[type="submit"]');
  const { configuration } = requestContext();
  let busy = false;
  let previousBody = '';
  let key = '';
  let timestampUTC = '';
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(form));
    const workerRange = workerRanges.find(([floor]) => String(floor) === values.workers)?.[1];
    if (!workerRange || !Object.hasOwn(interests, values.interest)) return;
    const selectedRange = form.elements.workers.options[form.elements.workers.selectedIndex];
    const nextFloor = Number(selectedRange.nextElementSibling?.value || Infinity);
    const employees = configuration && configuration.employees >= Number(values.workers) && configuration.employees < nextFloor ? String(configuration.employees) : values.workers;
    const payload = {
      schemaVersion: 1,
      status: 'draft-not-submitted',
      qualification: { name: values.name.trim(), email: values.email.trim(), company: values.company.trim(), phone: values.phone.trim(), employees, workerRange, interest: interests[values.interest], message: values.message.trim() },
      configuration,
      meetingPreference: null,
      consent: true,
    };
    if (!payload.qualification.name || !payload.qualification.company) {
      status.textContent = 'Enter your name and company.';
      return;
    }
    const body = JSON.stringify(payload);
    if (body !== previousBody) {
      previousBody = body;
      key = globalThis.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join('');
      timestampUTC = new Date().toISOString();
    }
    payload.timestampUTC = timestampUTC;
    busy = true;
    submit.disabled = true;
    try {
      if (apiBase) {
        status.textContent = 'Sending your request…';
        const result = await api('inquiries/submit', { method: 'POST', headers: { 'Idempotency-Key': key }, body: JSON.stringify(payload) });
        if (!result.inquiryRef) throw new Error('The service did not confirm receipt. Try again.');
        status.textContent = 'Request received. Reference: ' + result.inquiryRef + '. The team will confirm the next step.';
      } else if (contactEmail) {
        location.href = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent('Site Killick demo request') + '&body=' + encodeURIComponent(JSON.stringify(payload, null, 2));
        status.textContent = 'Review and send the draft in your email app.';
      } else {
        download('site-killick-demo-request.json', JSON.stringify(payload, null, 2));
        status.textContent = 'Your request has been downloaded to this device.';
      }
    } catch (error) {
      status.textContent = error.message || 'Your request could not be completed. Try again.';
    } finally {
      busy = false;
      submit.disabled = false;
    }
  });
}
