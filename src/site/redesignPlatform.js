import { bindTabs, inlineLink, kicker, nextStep, primaryLink, sectionTitle, tabButton } from './redesignShell.js';
import { modules } from './content.js';
import { examples } from './demo.js';
import { escapeHtml as e } from './utils.js';

const chapters = [
  { id: 'command', label: 'Command centre', title: 'Everything that needs you, on one screen.', copy: 'Home opens with today’s numbers and a short Needs You list. Search, notifications and chats are one tap away, from anywhere in the app.', tabs: [
    ['Home', 'Today’s site activity, crew counts, open hazards and owner follow-ups in one view.', 'command-home'],
    ['Search', 'Find projects, people, jobs and reports across the workspace.', 'command-search'],
    ['Notifications', 'See open hazards, overdue approvals and crew updates together.', 'command-notifications'],
    ['Chats', 'Keep crew messages, photos and read receipts with the conversation.', 'command-chats'],
  ] },
  { id: 'time', label: 'Time & crew', title: 'Know who’s on site without a phone call.', copy: 'A live map with geofences shows who has clocked in, who’s late and who’s away. Timesheets build from badge punches, and time off is planned around the schedule.', tabs: [
    ['Live map', 'Live map with geofences and missing clock-in alerts.', 'time-livemap'],
    ['Timesheets', 'Weekly timesheets, overtime and open punches to fix before the lock.', 'time-timesheets'],
    ['Schedule', 'Schedule by person or job with gaps and double bookings flagged.', 'time-schedule'],
    ['Time off', 'Requests and balances update the schedule together.', 'time-timeoff'],
  ] },
  { id: 'projects', label: 'Projects, tasks & materials', title: 'Projects, tasks and materials that stay in step.', copy: 'Every project shows progress by building and floor, the budget used and what needs attention. Tasks, purchase orders, materials and equipment all link back to the job.', tabs: [
    ['Project', 'Progress by building and floor, budget used and late tasks.', 'projects-project'],
    ['Buildings & floors', 'View progress and open work at each location.', 'projects-buildings'],
    ['Tasks', 'Tasks open, in review and done, with duplicate detection.', 'projects-tasks'],
    ['Purchase orders', 'Track deliveries and low-stock alerts on materials.', 'projects-purchase'],
    ['Materials', 'Check what is on hand, on order or allocated to the work.', 'projects-materials'],
    ['Equipment', 'See where it is, who has it and what’s due for service.', 'projects-equipment'],
  ] },
  { id: 'people', label: 'People & onboarding', title: 'From invite to badge in one flow.', copy: 'One directory for field and office. Certificates, badges and onboarding all hang off the same person record.', tabs: [
    ['Directory', 'Directory with today’s status and certificate health for each person.', 'people-directory'],
    ['Badges', 'Issue, print and see the last badge scan at the site.', 'people-badges'],
    ['Onboarding', 'Collect HR forms, safety orientation and certificates in one workflow.', 'people-onboarding'],
  ] },
  { id: 'safety', label: 'Safety Center', title: 'Safety that runs every day and steps up in an emergency.', copy: 'Start an emergency and see who is accounted for. For every day, readiness scores and trends show which site needs attention.', tabs: [
    ['Overview', 'See open hazards, incidents and overdue corrective actions.', 'safety-overview'],
    ['Emergency', 'Track a live headcount and evacuation status.', 'safety-emergency'],
    ['Site readiness', 'Check what is holding each site back.', 'safety-readiness'],
    ['Trends', 'Find repeat hazards across sites.', 'safety-trends'],
  ] },
  { id: 'records', label: 'Field records & training', title: 'Inspections, actions and training, all with evidence.', copy: 'Daily checks, hazard and incident reports, and corrective actions live in one place. Toolbox talks, orientation and certificates keep every worker qualified for the work in front of them.', tabs: [
    ['Inspections', 'Pass/fail checks, photos and due times.', 'records-inspections'],
    ['Corrective actions', 'Owners, due dates and late flags.', 'records-actions'],
    ['Toolbox talks', 'Talks suggested from real reports with digital sign-off.', 'records-toolbox'],
    ['Certificates', 'Expiry reminders for qualifications.', 'records-certificates'],
    ['Orientation', 'Keep induction records with the worker and site.', 'records-orientation'],
  ] },
  { id: 'payroll', label: 'Payroll, expenses & bills', title: 'Pay people and suppliers, checked before you approve.', copy: 'Payroll starts from locked timesheets. Expense claims and supplier bills arrive with the supporting records for review.', tabs: [
    ['Payroll run', 'Lock timesheets, draft slips, review, approve and pay.', 'payroll-run'],
    ['Pay schedule', 'Review pay types, deductions and contributions.', 'payroll-schedule'],
    ['Expense review', 'Flag over-limit, duplicate or missing receipts.', 'payroll-expenses'],
    ['Bills & suppliers', 'Match supplier bills to purchase orders and jobs.', 'payroll-bills'],
  ] },
  { id: 'sales', label: 'Sales & get paid', title: 'Quote, invoice and get paid in one flow.', copy: 'Estimates turn into sales orders, then invoices and payments, with overdue follow-up tied to the project.', tabs: [
    ['Overview', 'See invoiced, collected, waiting and overdue amounts in one view.', 'sales-overview'],
    ['Estimates', 'Convert approved estimates or sales orders to invoices.', 'sales-estimates'],
    ['Invoices', 'Review progress claims, due dates and late flags.', 'sales-invoices'],
    ['Payments', 'Keep payments attached to the original invoice.', 'sales-payments'],
  ] },
  { id: 'reports', label: 'Reports', title: 'Know every job’s real cost, any day.', copy: 'Use ready-made or custom reports to compare what you’ve spent with the work actually done.', tabs: [
    ['Job cost', 'Project budget, spent, committed and forecast costs.', 'reports-jobcost'],
    ['Library', 'Find ready reports with scheduling and sharing.', 'reports-library'],
    ['Builder', 'Choose a custom view for the questions your team asks.', 'reports-builder'],
  ] },
  { id: 'ai', label: 'Killick AI', title: 'Ask, and the app does the legwork.', copy: 'Chase an overdue invoice, summarise the morning’s site reports, find upcoming certifications or prepare a weekly report.', tabs: [
    ['Conversations', 'Draft reports and follow-ups from the records your role can access.', 'ai-conversations'],
    ['Chat history', 'Return to previous conversations and their linked records.', 'ai-history'],
  ] },
];

const inventory = [
  ['App & navigation', 'Home dashboard', 'Menu and search', 'Notifications', 'Chats and threads', 'Project switcher', 'Account and settings'],
  ['Killick AI', 'New chat', 'Chat history', 'Conversations linked to records'],
  ['Time & crew', 'Live map and geofences', 'Crew schedule', 'Time and attendance', 'Time off'],
  ['Projects & work', 'Projects', 'Buildings and floors', 'Tasks and review', 'Work and progress'],
  ['People', 'Directory', 'Badges', 'Onboarding', 'Add a person'],
  ['Equipment & materials', 'Equipment', 'Materials and stock', 'Purchase orders', 'Deliveries and movements'],
  ['Safety Center', 'Overview', 'Emergency', 'Site readiness', 'Trends and hazards'],
  ['Field records & training', 'Inspections', 'Field reports', 'Corrective actions', 'Toolbox talks', 'Orientation and certificates'],
  ['Payroll', 'Payroll run', 'Deductions and contributions', 'Pay schedule and types'],
  ['Expenses & payables', 'Claims', 'Claims for review', 'Bills and suppliers'],
  ['Sales & get paid', 'Sales overview', 'Estimates and sales orders', 'Invoices and payments'],
  ['Reports', 'Library', 'Job cost by project', 'Report builder'],
];

function screenSrc(image, theme) {
  return `/redesign/screens/${image}-${theme}.webp`;
}

function productImage(image, alt, { eager = false, className = '' } = {}) {
  return `<div class="product-image ${className}" data-screen="${e(image)}"><img class="product-dark" src="${screenSrc(image, 'dark')}" alt="${e(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><img class="product-light" src="${screenSrc(image, 'light')}" alt="${e(alt)}" loading="lazy" decoding="async"></div>`;
}

function setProductImage(imageEl, image, alt) {
  if (!imageEl) return;
  imageEl.dataset.screen = image;
  for (const theme of ['dark', 'light']) {
    const img = imageEl.querySelector(`.product-${theme}`);
    if (!img) continue;
    img.src = screenSrc(image, theme);
    img.alt = alt;
  }
}

function chapterPage(chapter, index) {
  const group = 'product-' + chapter.id;
  const [label, , image] = chapter.tabs[0];
  return `<section class="wrap product-chapter ${index % 2 ? 'reverse' : ''}" id="${chapter.id}">
    <div class="product-copy">${sectionTitle(String(index + 1).padStart(2, '0') + ' / ' + chapter.label, chapter.title, chapter.copy)}
      <ul>${chapter.tabs.map(([, detail]) => `<li>${detail}</li>`).join('')}</ul>${chapter.id === 'ai' ? inlineLink('/killick-ai', 'Explore Killick AI →') : ''}
    </div>
    <div class="product-visual"><div class="pill-tabs product-tabs" role="tablist" aria-label="${chapter.label}" data-product="${chapter.id}">${chapter.tabs.map(([tabLabel], i) => tabButton(group, i, tabLabel, i === 0)).join('')}</div>
      <div class="product-view" id="${group}-panel" role="tabpanel" tabindex="0" aria-labelledby="${group}-tab-0">
        ${productImage(image, label + ' in the Site Killick product preview')}
      </div>
    </div></section>`;
}

function sampleRecord(module) {
  const example = examples[module.id];
  return `<div class="heading-row">${kicker(example.label)}<span class="preview-badge">Sample data</span></div><h3>${example.heading}</h3><p>${example.detail}</p>
    <dl class="summary-list">${example.rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <div class="actions"><button type="button" class="button primary" data-review-example>${example.action}</button><button type="button" class="button secondary" data-reset-example hidden>Reset example</button></div>
    <p data-example-result role="status"></p><details><summary>Workflow context and availability</summary><p>${e(module.problem)}</p><p>${e(module.roles)}</p><p>Proposed workflow · availability is confirmed during your pilot.</p></details>`;
}

export function platformPage() {
  return `<div class="platform-redesign">
  <section class="blueprint-band platform-hero center"><div class="wrap">
    ${kicker('Sheet 02 / The platform')}<h1>One app for the whole site.<br><em>Office, field and everything between.</em></h1><p class="hero-lede">Crew and time, projects and tasks, people, safety, payroll, expenses, invoicing and reports, plus Killick AI on every screen. On the web, on tablets and on every phone.</p>
    <div class="actions">${primaryLink()}${inlineLink('#modules', 'Tour the modules ↓')}</div>
    <div class="product-hero-frame">${productImage('hero-home', 'Site Killick command centre preview on desktop', { eager: true, className: 'product-hero-desktop' })}${productImage('command-home', 'Site Killick home dashboard preview', { eager: true, className: 'product-hero-small' })}</div>
  </div></section>
  <nav class="wrap module-jump" id="modules" aria-label="Platform modules"><div class="module-links">${chapters.map(({ id, label }) => inlineLink('#' + id, label)).join('')}</div><div class="product-theme" role="group" aria-label="Product screenshot theme"><span>Screens</span><button type="button" data-product-theme="dark" aria-pressed="false">Dark</button><button type="button" data-product-theme="light" aria-pressed="false">Light</button></div></nav>
  ${chapters.map(chapterPage).join('')}
  <section class="wrap section">${sectionTitle('Everything in Site Killick', 'Every screen. One record underneath.', 'See how field and office workflows connect on the web, tablet and phone.')}
  <div class="cards inventory-grid">${inventory.map(([name, ...screens]) => `<article class="panel"><h3>${name}</h3><ul>${screens.map(screen => `<li>${screen}</li>`).join('')}</ul></article>`).join('')}</div>
  <details class="panel workflow-samples" id="workflow-samples"><summary>Try reviewing a sample record</summary>
    <div id="workflow-tabs" class="pill-tabs" role="tablist" aria-label="Sample records">${modules.map((module, i) => tabButton('workflow', module.id, e(module.title), i === 0)).join('')}</div>
    <div id="workflow-panel" class="panel example-record" role="tabpanel" aria-labelledby="workflow-tab-people" tabindex="0">${sampleRecord(modules[0])}</div>
  </details></section>
  <section class="blueprint-band section"><div class="wrap pocket-layout"><div>${sectionTitle('11 / In the field', 'The same app in every pocket.', 'Crews clock in, report hazards and update tasks from the field, while the office works from the same records.')}</div>
    <div class="pocket-phones">${productImage('phone-time', 'Time and attendance on mobile')}${productImage('phone-safety', 'Report a hazard on mobile')}${productImage('phone-work', 'Task detail on mobile')}</div>
  </div></section>
  ${nextStep('See your own sites in Site Killick.', 'Walk through the workflows with your crews, projects and sites in mind.', { nextHref: '/how-it-works', nextLabel: 'Next: see it role by role →' })}
  </div>`;
}

function bindWorkflowSamples() {
  const samples = document.querySelector('#workflow-samples');
  const panel = document.querySelector('#workflow-panel');
  let module = modules[0];
  const select = bindTabs(document.querySelector('#workflow-tabs'), tab => {
    module = modules.find(item => item.id === tab.dataset.value);
    panel.innerHTML = sampleRecord(module);
    panel.setAttribute('aria-labelledby', tab.id);
  });
  panel.addEventListener('click', event => {
    if (!event.target.matches('[data-review-example], [data-reset-example]')) return;
    const review = panel.querySelector('[data-review-example]');
    const reset = panel.querySelector('[data-reset-example]');
    const reviewed = event.target === review;
    review.disabled = reviewed;
    reset.hidden = !reviewed;
    panel.querySelector('[data-example-result]').textContent = reviewed ? examples[module.id].resultDetail : 'Example reset.';
    (reviewed ? reset : review).focus();
  });
  const requested = new URLSearchParams(location.search).get('module');
  if (modules.some(item => item.id === requested)) {
    samples.open = true;
    select(document.getElementById('workflow-tab-' + requested));
    if (!location.hash) samples.scrollIntoView();
  }
}

export function bindPlatformPage() {
  const platform = document.querySelector('.platform-redesign');
  const root = document.documentElement;
  const themeButtons = [...platform.querySelectorAll('[data-product-theme]')];
  function syncTheme() {
    const active = platform.dataset.screens || root.dataset.theme || 'dark';
    themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.productTheme === active)));
  }
  themeButtons.forEach(button => button.addEventListener('click', () => { platform.dataset.screens = button.dataset.productTheme; syncTheme(); }));
  document.querySelector('.theme-toggle').addEventListener('click', syncTheme);
  syncTheme();

  platform.querySelectorAll('[data-product]').forEach(list => {
    const chapter = chapters.find(item => item.id === list.dataset.product);
    const panel = document.getElementById('product-' + chapter.id + '-panel');
    const screenshot = panel.querySelector('.product-image');
    bindTabs(list, tab => {
      const index = Number(tab.dataset.value);
      const [label, , image] = chapter.tabs[index];
      setProductImage(screenshot, image, label + ' in the Site Killick product preview');
      panel.setAttribute('aria-labelledby', tab.id);
    });
  });

  bindWorkflowSamples();
}
