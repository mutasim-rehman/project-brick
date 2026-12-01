import { devices } from './hardware.js';
import { policies } from './content.js';
import { bindTabs, inlineLink, kicker, primaryLink, sectionTitle, tabButton } from './redesignShell.js';
import { escapeHtml as e } from './utils.js';

const deviceDetails = [
  { record: 'Source verification', heading: 'One tap. Attendance, payroll and safety.', note: 'Everyone on site, accounted for.', system: 'People on site', outcome: 'Every tap → a shift record', rows: [['Badge / read', 'Valid'], ['Worker / matched', 'Profile on file'], ['Shift / opened', '07:02'], ['Check-in', 'Gate A'], ['Feeds', 'Payroll queue'], ['Exceptions', 'None'], ['Headcount', 'Updated'], ['Muster list', 'Current']] },
  { record: 'Exception online', heading: 'Protect it quietly. Recover it decisively.', note: 'Recover it with a record.', system: 'Protected assets', outcome: 'Movement → an exception', rows: [['Tag / paired', 'Compact loader'], ['Home zone', 'Yard 2'], ['Motion', 'After hours'], ['Exception', 'Raised'], ['Last known area', 'North gate'], ['Seen', '22:41'], ['Recovery record', 'Opened'], ['Owner', 'Notified']] },
  { record: 'Inventory / custody', heading: 'Thousands of tools. One inventory picture.', note: 'Find and manage what you own.', system: 'Tools in custody', outcome: 'Handoff → a custody trail', rows: [['Tag / scanned', 'Laser level 014'], ['Identity', 'Confirmed'], ['Custodian', 'Lead hand'], ['Site', 'Tower B'], ['Handoff', 'To foreman'], ['Trail', 'Updated'], ['Last seen', 'Stores cage'], ['Status', 'In custody']] },
  { record: 'Fleet / trip record', heading: 'The vehicle becomes a moving site gateway.', note: 'Service is due before it’s overdue.', system: 'Vehicles & equipment', outcome: 'Arrival → a reconciled record', rows: [['Gateway', 'Truck 07 · online'], ['Engine data', 'Compatible'], ['Trip', 'Started'], ['Route', 'Yard → Site 3'], ['Arrival', 'Site 3 gate'], ['Tools on board', 'Reconciled'], ['Engine hours', 'Service due'], ['Work order', 'Prepared']] },
];

function deviceRecord(label, rows) {
  return `<div class="card-strip">${kicker(label)}<span>Example</span></div><dl>${rows.map(([key, value]) => `<div><dt>${e(key)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl><p class="record-ready">↳ Ready for review</p>`;
}

export function hardwarePage() {
  return `<div class="hardware-redesign">
  <section class="blueprint-band page-hero"><div class="wrap"><div class="hardware-heading">
    <div>${kicker('Sheet 03 / The signal starts here')}<h1>An entire operation in view.</h1><p class="hero-lede">Secure attendance. Quiet asset recovery. Automatic tool inventory. Connected vehicles and heavy equipment. Explore the four devices that feed the Site Killick record.</p></div>
    ${primaryLink('#device-nav', 'Explore the hardware ↓')}
  </div></div></section>
  <nav class="device-nav" id="device-nav" aria-label="Hardware devices">${devices.map((device, i) => inlineLink('#' + device.id, '0' + (i + 1) + ' ' + device.rail)).join('')}</nav>
  ${devices.map((device, i) => {
    const detail = deviceDetails[i];
    return `<section class="device-section blueprint-band" id="${device.id}"><div class="wrap">
      <div class="device-heading"><div>${kicker(device.kicker)}<h2>${detail.heading}</h2></div><div><p>${device.copy}</p><span class="review-badge">Human review</span></div></div>
      <div class="device-layout"><figure class="device-figure">${device.figure}<figcaption>Fig. 0${i + 1} · ${device.kicker.split(' / ')[1]}</figcaption></figure>
        <div id="${device.id}-panel" class="panel device-record" role="tabpanel" tabindex="0" aria-labelledby="${device.id}-tab-overview">${deviceRecord(detail.record, detail.rows)}</div>
      </div>
      <div class="device-steps" role="tablist" aria-label="${device.rail} record stages" data-device="${device.id}">${device.beats.map((beat, j) => tabButton(device.id, j === 3 ? 'overview' : j, `<span class="kicker">0${j + 1} / ${beat.label}</span><span>${beat.rows[0][1]}</span>`, j === 3)).join('')}</div>
      <div class="heading-row device-followup"><strong data-device-caption>${detail.note}</strong>${inlineLink('/book-a-demo?interest=hardware', 'Ask about this device →')}</div>
    </div></section>`;
  }).join('')}
  <section class="blueprint-band section hardware-summary"><div class="wrap">
    ${sectionTitle('05 / The connected system', 'Four signals.<br>One operating picture.', 'Every tap, protected asset, tool sighting and vehicle event becomes shared context — ready for the person who needs to act.')}
    <div class="cards four-cards">${devices.map((device, i) => `<a class="panel system-card" href="#${device.id}"><div>${kicker(device.kicker)}<h3>${deviceDetails[i].system}</h3><p>${device.steps.join(' · ')}</p></div><strong>${deviceDetails[i].outcome}</strong></a>`).join('')}</div>
    <div class="actions">${primaryLink('/book-a-demo?interest=hardware', 'Get a hardware quote')}${inlineLink('/pricing', 'Next: see pricing →')}${inlineLink('/legal/hardware', 'Hardware terms & warranty →')}</div>
  </div></section></div>`;
}

export function bindHardwarePage() {
  document.querySelectorAll('[data-device]').forEach(list => {
    const index = devices.findIndex(item => item.id === list.dataset.device);
    const device = devices[index];
    const detail = deviceDetails[index];
    const section = list.closest('.device-section');
    const panel = section.querySelector('.device-record');
    const caption = section.querySelector('[data-device-caption]');
    bindTabs(list, tab => {
      const beat = device.beats[tab.dataset.value === 'overview' ? 3 : Number(tab.dataset.value)];
      panel.innerHTML = tab.dataset.value === 'overview' ? deviceRecord(detail.record, detail.rows) : deviceRecord(beat.label, beat.rows);
      panel.setAttribute('aria-labelledby', tab.id);
      caption.textContent = beat.caption;
    });
  });
}

const policyTopics = [
  ['General', 'The rules for using the Site Killick website and service.'],
  ['Data', 'What personal data we collect, why, and your rights.'],
  ['Data', 'The cookies this site uses and how to control them.'],
  ['General', 'What you and your team may and may not do with the service.'],
  ['General', 'Accessibility commitments and how to report a barrier.'],
  ['Commercial', 'Billing, renewal and cancellation for your plan.'],
  ['Commercial', 'Terms, warranty and returns for badges, tags and gateways.'],
  ['Commercial', 'Availability and support commitments.'],
  ['Data', 'How we process data on your behalf as a customer.'],
  ['Data', 'Where automated preparation is used and how people stay in control.'],
  ['Security', 'How to report a security issue to us.'],
];
const shortPolicies = { 'acceptable-use': 'Acceptable Use', accessibility: 'Accessibility', 'data-processing': 'Data Processing', security: 'Security Disclosure' };
const policyNumber = i => String(i + 1).padStart(2, '0');

export function legalPage(slug) {
  const index = policies.findIndex(policy => policy.slug === slug);
  if (slug && index < 0) return notFoundPage();
  if (index < 0) return `<section class="blueprint-band page-hero legal-index"><div class="wrap">
    ${kicker('Sheet 07 / Trust · Legal & policies')}<h1>Legal &amp; policies</h1><p class="hero-lede">The terms that govern Site Killick, your data and your hardware. Each policy shows its publication status.</p>
    <div class="policy-grid">${policies.map((policy, i) => `<a class="policy-card" href="/legal/${policy.slug}"><div class="card-strip">${kicker(policyNumber(i) + ' · ' + policyTopics[i][0])}<span>In legal review</span></div><h2>${e(policy.title)}</h2><p>${policyTopics[i][1]}</p></a>`).join('')}</div>
    <p class="legal-contact">Found an issue? ${inlineLink('/legal/security', 'See security and vulnerability disclosure →')}</p>
  </div></section>`;
  const policy = policies[index];
  return `<section class="wrap section policy-layout"><nav class="policy-nav" aria-label="Policies">${inlineLink('/legal', '← All policies')}${policies.map(item => `<a href="/legal/${item.slug}" ${policy === item ? 'aria-current="page"' : ''}>${e(shortPolicies[item.slug] || item.title)}</a>`).join('')}</nav>
  <article class="policy-content">${kicker('Trust / Policy ' + policyNumber(index))}<h1>${e(policy.title)}</h1><div class="policy-status"><span>Status <strong>In legal review</strong></span><span>Last updated · pending</span><span>Version · pending</span></div>
    <p class="policy-notice">This policy is being finalised. Approved wording will appear here after legal review.</p>
    <h2>1. Scope</h2><p>${policyTopics[index][1]}</p>
    <h2>2. Publication status</h2><p>Final policy text is pending approval.</p>
    <h2>3. Contact</h2><p>Questions about this policy? ${inlineLink('/contact', 'Contact Site Killick')}.</p>
  </article></section>`;
}

export function notFoundPage() {
  return `<section class="blueprint-band page-hero"><div class="wrap">${kicker('404 / Page not found')}<h1>Let’s get you back on track.</h1><p class="hero-lede">This page could not be found.</p><div class="actions">${primaryLink('/', 'Back to the site')}</div></div></section>`;
}
