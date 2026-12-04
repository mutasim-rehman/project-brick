import { bindTrainingMedia, roleGuides, rolePanel } from './learning.js';
import { bindTabs, inlineLink, kicker, nextStep, primaryLink, sectionTitle, tabButton } from './redesignShell.js';
import { escapeHtml as e } from './utils.js';
import { animatePanelContent } from './referenceEffects.js';

const groups = {
  Office: [
    ['business-owner', 'Business Owner', 'The day should not follow you home.', 'A one-page summary of yesterday across every site.', 'Owner summary', 'Approve the two items that genuinely need an owner.'],
    ['project-manager', 'Project Manager', 'Progress stays with the work.', 'Today’s progress, available resources and delayed tasks.', 'Project progress', 'Check the evidence and update the responsible foreman.'],
    ['safety-administrator', 'Safety Administrator', 'Evidence stays with the response.', 'Hazards, readiness and overdue corrective actions.', 'Safety Center', 'Review the evidence and assign the follow-up.'],
    ['payroll-office-admin', 'Payroll / Office Admin', 'Hours arrive ready to check.', 'Shift records and missed punches for the pay period.', 'Weekly timesheets', 'Ask the supervisor to confirm unusual hours before approving.'],
    ['hr-onboarding', 'HR & Onboarding', 'Day one starts with the right paperwork.', 'New starters, missing forms and certificates.', 'Onboarding checklist', 'Check the completed paperwork before issuing the badge.'],
    ['accounts-bookkeeper', 'Accounts / Bookkeeper', 'Every invoice arrives with evidence.', 'Invoices, supplier bills and the purchase orders behind them.', 'Bills for review', 'Match the payment details to the approved job record.'],
  ],
  Field: [
    ['site-superintendent', 'Site Superintendent', 'Every site in one view.', 'Crew readiness, upcoming work and open site issues.', 'Site readiness', 'Confirm the priorities with the foremen.'],
    ['foreman', 'Foreman', 'The field stays a few taps away.', 'Crew assignments, site messages and current work.', 'Daily assignments', 'Check changes before handing work to the next shift.'],
    ['supervisor', 'Supervisor', 'Follow-up has a name on it.', 'Attendance exceptions, site work and safety follow-up.', 'Shift exceptions', 'Verify the record before approving a correction.'],
    ['lead-hand', 'Lead Hand', 'The handoff stays with the tool.', 'The work assignment and equipment tied to the crew.', 'Assigned tools', 'Check the handoff before signing a tool over.'],
    ['worker-labourer', 'Worker / Labourer', 'Clock in. See the shift. Keep the record.', 'Today’s site, task assignments and reported hours.', 'My shift', 'Flag anything that needs correcting for the supervisor.'],
    ['subcontractor', 'Subcontractor', 'Only what they need to see.', 'The assigned job, induction and site instructions.', 'Assigned work', 'Confirm the work is ready for a site review.'],
  ],
  'Fleet & assets': [
    ['fleet-or-equipment-manager', 'Fleet / Equipment Manager', 'Service is due before it’s overdue.', 'Trips, service records and equipment exceptions.', 'Fleet service schedule', 'Review operating hours and book maintenance.'],
    ['stores-tool-crib-manager', 'Stores / Tool Crib Manager', 'Every tool, accounted for.', 'Tools due back and their last recorded custodians.', 'Custody record', 'Confirm the return before releasing the tool again.'],
    ['equipment-operator', 'Equipment Operator', 'Pre-start checks in under a minute.', 'An assigned machine and its latest checklist.', 'Pre-start checklist', 'Report a defect for review before starting the machine.'],
  ],
};
const roles = Object.entries(groups).flatMap(([group, items]) => items.map(([id, title, tag, need, record, decision]) => ({ group, id, title, tag, need, record, decision })));

function rolePreview(role) {
  const owner = role.id === 'business-owner';
  return `<div class="role-preview"><div class="preview-chrome"><span aria-hidden="true">● ● ●</span> Site Killick — ${e(role.record)}</div><div class="role-app">
    <div class="role-app-nav" aria-hidden="true"><strong>SK</strong><span>Dashboard</span><span>People</span><span>Work</span><span>Safety</span><span>Tools</span><span>Fleet</span><span>Reports</span></div>
    <div class="role-app-content"><div class="heading-row" data-role-target="2"><h4>${e(role.record)}</h4><span class="preview-badge">${owner ? 'Approve 2 items' : 'For review'}</span></div>
      <div class="role-stats" data-role-target="0">${(owner ? [['Sites live', '3'], ['Open exceptions', '4'], ['Need you', '2']] : [['Assigned', '4'], ['In review', '2'], ['Complete', '3']]).map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>
      <div class="role-app-list" data-role-target="1">${(owner ? [['Overtime trend — Site 3', 'Review'], ['Invoice — Concrete', 'Approve'], ['New hire — Scaffold B', 'Closed']] : [[role.record, 'Review'], ['Supporting record', 'Ready'], ['Previous follow-up', 'Closed']]).map(([label, status]) => `<div class="role-app-row"><span>${e(label)}</span><span>${status}</span></div>`).join('')}</div>
    </div></div></div><p class="example-caption">Example interface · sample data</p>`;
}

function roleDetails(role) {
  const guideId = role.id === 'payroll-office-admin' ? 'payroll-or-office-administrator' : role.id;
  const guide = roleGuides.find(item => item.id === guideId);
  const owner = role.id === 'business-owner';
  const steps = [owner ? 'Reads a one-page summary of yesterday across every site.' : role.need, owner ? 'Approves the two items that genuinely need an owner.' : `Works from ${role.record.toLowerCase()}.`, owner ? 'Logs off knowing who owns every open item.' : role.decision];
  return `<div class="heading-row role-heading"><div>${kicker(owner ? 'Intelligence & admin' : role.group)}<h3>${e(role.title)}</h3><p>${e(role.tag)}</p></div><span class="preview-badge">${role.group === 'Office' ? 'Desktop &amp; tablet' : 'Tablet &amp; phone'}</span></div>
    <div class="role-panel-layout"><div class="role-records">${['Morning · Top numbers', 'Midday · The list', 'End of day · Main button'].map((label, i) => `<button type="button" class="panel" data-role-stage="${i}" aria-pressed="false"><span class="kicker">${label}</span><span>${e(steps[i])}</span></button>`).join('')}<p class="role-spotlight" role="status">Select a step to highlight the screen.</p></div><div class="role-screen">${rolePreview(role)}${inlineLink('/book-a-demo?role=' + encodeURIComponent(role.title), 'Try it as this role, free for 30 days →')}</div></div>
    ${guide ? `<details class="role-guide" id="role-guide"><summary>Read the onboarding and training guide</summary>${rolePanel(guide)}</details>` : ''}`;
}

export function rolesPage() {
  return `<section class="blueprint-band page-hero"><div class="wrap">${kicker('Sheet 04 / How it works · By role')}<h1>Workflows for <em>each role.</em></h1><p class="hero-lede">Fifteen roles, one shared record. Every role follows three steps: what they need, the record they work from, and the review they own.</p><ul class="process-pills"><li>01 Need</li><li>02 Record</li><li>03 Review — a person decides</li></ul></div></section>
  <section class="wrap section" id="roles">
    ${sectionTitle('Role explorer · 15 roles', 'A day in Site Killick, by role.', 'Pick a role to see how it uses Site Killick through the day and the screen they work in.')}
    <div class="explorer-layout role-explorer"><div id="role-tabs" class="role-tabs" role="tablist" aria-orientation="vertical" aria-label="Construction roles">${Object.keys(groups).map((group, i) => `<div class="role-group ${i === 2 ? 'fleet-group' : ''}" role="group" aria-label="${e(group)}">${kicker(e(group))}<div class="pill-tabs">${roles.filter(role => role.group === group).map(role => tabButton('role', role.id, e(role.title), role === roles[0])).join('')}</div></div>`).join('')}</div>
      <div id="role-panel" class="panel explorer-panel" role="tabpanel" tabindex="0" aria-labelledby="role-tab-business-owner">${roleDetails(roles[0])}</div>
    </div>
  </section>
  <section class="wrap section role-directory">${sectionTitle('All roles', 'The same record. A different responsible person.')}<div class="cards four-cards">${roles.map((role, i) => `<a class="panel" data-role-link="${role.id}" href="?role=${role.id}#roles">${kicker(String(i + 1).padStart(2, '0') + ' / ' + e(role.group))}<h3>${e(role.title)}</h3><p>${e(role.tag)}</p></a>`).join('')}</div></section>
  <section class="blueprint-band section center"><div class="wrap">${sectionTitle('Approval', 'A person still makes the decision.', 'Site Killick prepares the record. Your people approve it. Onboarding guides and training videos support each role as they become available.')}<div class="actions">${primaryLink()}${inlineLink('/pricing', 'Next: see pricing for your team →')}</div></div></section>`;
}

export function bindRolesPage(refreshIcons) {
  const list = document.querySelector('#role-tabs');
  const panel = document.querySelector('#role-panel');
  let syncing = false;
  const select = bindTabs(list, tab => {
    const role = roles.find(item => item.id === tab.dataset.value);
    if (panel.getAttribute('aria-labelledby') !== tab.id) {
      panel.innerHTML = roleDetails(role);
      panel.setAttribute('aria-labelledby', tab.id);
      bindTrainingMedia(panel);
      refreshIcons();
      animatePanelContent(panel.querySelector('.role-panel-layout'));
    }
    if (!syncing) {
      const url = new URL(location.href);
      url.searchParams.set('role', role.id);
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  });
  function restore() {
    syncing = true;
    let id = new URLSearchParams(location.search).get('role');
    if (id === 'payroll-or-office-administrator') id = 'payroll-office-admin';
    select(document.getElementById('role-tab-' + id) || list.querySelector('[role="tab"]'));
    syncing = false;
  }
  bindTrainingMedia(panel);
  restore();
  panel.addEventListener('click', event => {
    const stage = event.target.closest('[data-role-stage]');
    if (!stage) return;
    const selected = stage.getAttribute('aria-pressed') !== 'true';
    const index = Number(stage.dataset.roleStage);
    panel.querySelectorAll('[data-role-stage]').forEach(button => button.setAttribute('aria-pressed', String(selected && button === stage)));
    panel.querySelectorAll('[data-role-target]').forEach(target => target.classList.toggle('is-spotlight', selected && Number(target.dataset.roleTarget) === index));
    panel.querySelector('.role-preview').classList.toggle('has-spotlight', selected);
    panel.querySelector('.role-spotlight').textContent = selected ? ['Morning step · top numbers', 'Midday step · the list on this screen', 'End-of-day step · the main action'][index] : 'Select a step to highlight the screen.';
  });
  window.addEventListener('popstate', restore);
  document.querySelectorAll('[data-role-link]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(document.getElementById('role-tab-' + link.dataset.roleLink));
    document.querySelector('#roles').scrollIntoView();
    panel.focus({ preventScroll: true });
  }));
}

const aiSteps = [
  ['Ask', 'Speak, type or snap', 'Ask in plain words or your own language, by voice, by text, or by sending a photo of a document.'],
  ['Understand', 'It reads your records', 'Killick AI looks across people, work, safety, tools and fleet, only within what your role can see.'],
  ['Prepare', 'It does the legwork', 'It answers with the source attached, or prepares a record, message or report.'],
  ['Approve', 'You make the call', 'A person reviews and approves the draft before it is sent, filed or changed.'],
];
const features = [
  ['plans', 'Answers from your plans', 'Specs off the drawings, with the page', 'Ask about a drawing or specification and get an answer with the source page attached.', 'What fire rating is shown for the stairwell door?', 'The sample door schedule lists a 90-minute rating for that door. Check the current revision on the source sheet before ordering.', 'Example drawing · Door schedule A-602'],
  ['speech', 'Speech to command', 'Talk to it, hands-free', 'Hold the mic and say what you need. Killick AI turns it into the right record or action for review.', 'Log two hours overtime for Crew 4 today and let the PM know.', 'I drafted two overtime hours for Crew 4, marked them for supervisor review and prepared a note to the project manager.', 'Timesheets · Crew 4'],
  ['languages', 'Multiple languages', 'Ask in your own language', 'Teams can ask questions about site records in the language they work in.', '¿Dónde está el nivel láser 14?', 'El último registro indica que el nivel láser 14 está en el almacén del sitio.', 'Tool custody · Laser level 014'],
  ['anywhere', 'Ask anywhere, on the spot', 'Context-aware on every screen', 'Ask about the screen you’re on, with the record already in context.', 'Who’s still on site at Tower B?', 'Three crew members are recorded on site. One shift has an open clock-out for the supervisor to check.', 'Attendance · Tower B'],
  ['messages', 'Agentic emails & messages', 'Draft follow-ups with context', 'Prepare a message using the records behind it so the reviewer has the full picture.', 'Draft a reply to the supplier about the late delivery.', 'I prepared a message asking for an updated arrival time and included the purchase order reference.', 'Purchase order · Expected delivery'],
  ['ocr', 'OCR: read any paperwork', 'Dockets, invoices, certificates', 'Extract fields from a photo for someone to check against the original.', 'Read this delivery docket and attach it to the job.', 'I found the docket number, supplier and delivery date. Please check the fields and job before filing.', 'Uploaded docket · Draft fields'],
  ['summaries', 'Daily summaries', 'What needs you, in one answer', 'Get a short list of the items that still need a decision.', 'What needs me today?', 'One clock-out needs review, a corrective action is due, and a delivery still needs a confirmed time.', 'Shift, safety and delivery records'],
  ['reports', 'Reports & paperwork', 'Draft reports from the record', 'Start with a draft built from the records your role can read.', 'Draft the weekly report for Tower B.', 'I drafted the week’s progress, open issues and next actions with links to the source records.', 'Weekly site records · Tower B'],
];
const comparisons = [
  ['Finding who has a tool', 'Calls and group chats until someone answers.', 'One question, with the custodian, site and time from the record.'],
  ['Filing a delivery docket', 'Paper in a truck cab, retyped at the office.', 'Photo on site, fields read and matched to the job.'],
  ['Chasing a late supplier', 'Look up the order and rewrite the email.', 'Ask for a reply. Review the draft with the facts filled in.'],
  ['Start-of-day check-in', 'Open every app and spreadsheet to see what’s waiting.', 'Ask what needs you today and get a short, linked list.'],
  ['Weekly client report', 'An evening of copying photos and notes.', 'A draft from the week’s records, ready to review.'],
  ['Crew in different languages', 'Rely on whoever can translate.', 'Each person asks and hears back in their own language.'],
];

function conversation(feature) {
  const [, name, , description, question, response, source] = feature;
  return `<h3>${name}</h3><p>${description}</p><div class="ai-conversation">
    <div class="ai-chat-heading"><span class="mini-orb"></span><strong>Killick AI</strong><span>Sample conversation</span></div>
    <div class="ai-chat-body"><div class="ai-question">${question}</div><div class="ai-answer"><p>${response}</p><span class="preview-badge">Human review</span><small>Source · ${source}</small></div></div>
  </div><p class="example-caption">Example conversation · sample data</p>`;
}

export function aiPage() {
  return `<section class="blueprint-band page-hero"><div class="wrap ai-hero">
    <div>${kicker('Sheet 08 / Killick AI')}<h1>Ask your site.<br><em>Get the answer.</em></h1><p class="hero-lede">Killick AI is the assistant built into Site Killick. Speak or type in your own language, and it finds the answer in your records, reads your paperwork and drafts the follow-up. A person always approves.</p><div class="actions">${primaryLink()}<a href="#ai-features" class="button secondary">See it in action</a></div><p class="ai-addon">Native AI support add-on · ${inlineLink('/pricing', 'See pricing')}</p></div>
    <div class="orb-art" aria-hidden="true"><div class="orb"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><span class="orb-quote">“Who’s still on site at Tower B?”</span><span class="orb-quote">“¿Dónde está el nivel láser 14?”</span><span class="orb-quote">“Draft a reply to the supplier about the late delivery.”</span></div>
  </div></section>
  <section class="wrap section">${sectionTitle('How it works · Step by step', 'From a question to a finished task.')}<div class="cards four-cards ai-steps">${aiSteps.map(([label, title, copy], i) => `<article class="panel"><div class="heading-row"><span class="tab-number">${i + 1}</span>${kicker(label)}</div><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></section>
  <section class="blueprint-band section" id="ai-features"><div class="wrap">${sectionTitle('Features · Try each one', 'Everything Killick AI can do.', 'Pick a feature to see an example conversation.')}
    <div class="explorer-layout"><div id="ai-tabs" class="stacked-tabs" role="tablist" aria-orientation="vertical" aria-label="Killick AI features">${features.map(([id, title, short], i) => tabButton('ai', id, `<span class="tab-number">0${i + 1}</span><span><strong>${title}</strong><small>${short}</small></span><span class="tab-arrow" aria-hidden="true">›</span>`, i === 0)).join('')}</div><div class="panel explorer-panel" id="ai-panel" role="tabpanel" aria-labelledby="ai-tab-plans" tabindex="0">${conversation(features[0])}</div></div>
  </div></section>
  <section class="wrap section ai-comparison">${sectionTitle('Where the time goes back', 'Less chasing. Fewer evenings on admin.')}
    <div class="panel comparison-table"><div class="comparison-head" aria-hidden="true"><span>Task</span><span>Today</span><span>With Killick AI</span></div>${comparisons.map(([task, before, after]) => `<article><h3>${task}</h3><p><span>Today</span>${before}</p><p><span>With Killick AI</span>${after}</p></article>`).join('')}</div>
    <div class="guardrails">${kicker('Built with guardrails')}<div class="cards three-cards">${[['A person always approves', 'Killick AI prepares drafts. A person approves the record before any change.'], ['Every answer shows its source', 'Answers link back to the record, photo or document they came from.'], ['Sees only what you can see', 'Killick AI works within the permissions assigned to each person’s role.']].map(([title, copy]) => `<article class="panel"><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></div>
  </section>
  ${nextStep('Put Killick AI to work on your sites.', 'Explore the Native AI support add-on for your team.', { nextHref: '/pricing', nextLabel: 'Next: add AI to your plan →' })}`;
}

export function bindAiPage() {
  const panel = document.querySelector('#ai-panel');
  bindTabs(document.querySelector('#ai-tabs'), tab => {
    if (panel.getAttribute('aria-labelledby') === tab.id) return;
    panel.innerHTML = conversation(features.find(feature => feature[0] === tab.dataset.value));
    panel.setAttribute('aria-labelledby', tab.id);
    animatePanelContent(panel.querySelector('.ai-conversation'));
  });
}
