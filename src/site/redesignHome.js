import { anchorArt, bindTabs, demoUrl, inlineLink, kicker, primaryLink, sectionTitle, tabButton } from './redesignShell.js';
import { animateScenario, bindHomeMotion, motionWords } from './redesignHomeMotion.js';

const records = [
  ['Attendance', 'Who’s still on site?', 'Missing clock-out', 'Shift attendance', 'Supervisor'],
  ['Tool handoff', 'Who has the tool?', 'Tag not returned', 'Custody trail', 'Stores manager'],
  ['Work record', 'Check this tomorrow.', 'Invoice uploaded', 'Linked to job', 'Project manager'],
];

const areas = [
  { id: 'crew', name: 'Crew check-in', short: 'A worker forgets to clock out.', source: 'Their badge tapped in at the gate this morning but never tapped out.', recorded: 'The shift is flagged as an open attendance record.', owner: 'Supervisor', action: 'Confirms the finish time before payroll runs.', result: 'Hours are right, and nobody calls you at home to ask.', link: '/hardware#nfc-badge' },
  { id: 'tools', name: 'Tool storage', short: 'A laser level isn’t returned.', source: 'The tool is still signed out when the stores cage closes.', recorded: 'The tool tag shows its last custodian and the recent handoff.', owner: 'Stores / Tool Crib Manager', action: 'Checks the last recorded location and follows up.', result: 'The next crew knows where to look.', link: '/hardware#tool-tag' },
  { id: 'plant', name: 'Plant & equipment', short: 'The excavator is due for service.', source: 'Operating hours cross the maintenance threshold.', recorded: 'The gateway update is added to the equipment record.', owner: 'Fleet / Equipment Manager', action: 'Reviews the hours and schedules service.', result: 'The crew can plan around the service window.', link: '/hardware#vehicle-gateway' },
  { id: 'foundation', name: 'Foundation works', short: 'Rain delays the pour.', source: 'The foreman records the delay in the site log.', recorded: 'The update stays with the task, site and planned delivery.', owner: 'Project Manager', action: 'Reviews the impact and adjusts the schedule.', result: 'The plan reflects the change before the next shift.', link: '/platform#projects' },
  { id: 'office', name: 'Site office', short: 'An invoice needs approval.', source: 'A supplier invoice lands after the shift.', recorded: 'The office links the invoice to the purchase order and job.', owner: 'Accounts / Bookkeeper', action: 'Checks the record and routes it for approval.', result: 'The approver has the supporting records in one place.', link: '/platform#payroll' },
];

const capabilities = [
  ['People', 'Profiles, certifications, attendance, hours', 'people'],
  ['Work', 'Tasks, progress, evidence, messages', 'projects'],
  ['Safety', 'Toolbox talks, incidents, headcounts', 'safety'],
  ['Tools', 'Asset tags, custody, transfers', 'projects'],
  ['Fleet', 'Location, trips, maintenance, fuel', 'time'],
  ['Office', 'Reports and exceptions for review', 'reports'],
];

const areaCoordinates = { crew: 'C1', tools: 'E2', plant: 'B2', foundation: 'D4', office: 'A1' };
const areaSources = { crew: 'via Killick Pass', tools: 'via Killick Tether', plant: 'via Killick Helm', foundation: 'via Site Killick', office: 'via Site Killick' };

const anchorLineFilter = `<svg class="anchor-filter" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <filter id="home-anchor-lines" color-interpolation-filters="sRGB">
    <feFlood flood-color="black" result="matte"/>
    <feComposite in="SourceGraphic" in2="matte" operator="over" result="artwork"/>
    <feGaussianBlur in="artwork" stdDeviation="0.85" result="softened"/>
    <feBlend in="artwork" in2="softened" mode="difference" result="edges"/>
    <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.15 3.75 .6 0 0" result="lines"/>
    <feFlood class="anchor-line-ink"/>
    <feComposite in2="lines" operator="in"/>
  </filter>
</defs></svg>`;

function scenario(area) {
  const stage = (number, label) => kicker(`<span class="scenario-stage-number" aria-hidden="true">${number}</span>${label}`);
  return `${kicker('Example · ' + area.name)}<h3>${area.short}</h3><div class="scenario-grid">
    <div class="panel">${stage(1, 'On site')}<p>${area.source}</p><a class="inline-link scenario-source" href="${area.link}">${areaSources[area.id]}</a></div>
    <div class="panel">${stage(2, 'Site Killick records')}<p>${area.recorded}</p></div>
    <div class="panel scenario-decision">${stage(3, 'Who takes care of it')}<strong>${area.owner}</strong><p>${area.action}</p></div>
  </div><p class="scenario-result"><span aria-hidden="true">✓</span> <strong>The result</strong> ${area.result}</p>`;
}

export function homePage() {
  return `<div class="redesign-home"><section class="home-hero" aria-labelledby="home-hero-title"><div class="blueprint-band home-hero-stage">
    ${anchorLineFilter}<div class="wrap home-hero-layout">
    <p class="hero-sheet kicker" aria-hidden="true" hidden>Sheet 01 — From blueprint to building</p>
    <button class="hero-build-cue" type="button" hidden>Scroll to build <span aria-hidden="true">↓</span></button>
    <div class="home-hero-copy"><h1 id="home-hero-title" tabindex="-1">${motionWords('A whole site.')}<br><em>${motionWords('A lighter mind.')}</em></h1><p class="hero-lede">Site Killick connects your people, work, safety, tools and equipment into one record — so the day’s questions reach the right person on site, not you at home.</p><div class="actions">${primaryLink()}<a class="button secondary" href="/book-a-demo">Book a demo</a></div>${inlineLink('/platform', 'Explore the platform →')}</div>
    <div class="hero-anchor"><div class="hero-anchor-frame">${anchorArt('hero-anchor-filled')}${anchorArt('hero-anchor-drawing')}<span class="hero-anchor-scan" aria-hidden="true"></span></div><div class="anchor-markers" aria-hidden="true"><span>01 People</span><span>02 Work</span><span>03 Safety</span><span>04 Tools</span><span>05 Fleet</span></div></div>
    </div><div class="hero-build-meter" aria-hidden="true"></div></div></section>
  <section class="wrap section owner-story">${kicker('02 / The owner who can never leave')}<h2>${motionWords('The shift ends. The questions don’t. A')} <em>${motionWords('missing clock-out.')}</em> ${motionWords('A')} <em>${motionWords('tool with no handoff.')}</em> ${motionWords('An')} <em>${motionWords('invoice waiting for review.')}</em> ${motionWords('When the day’s information is scattered, every loose end finds its way back to the owner.')}</h2></section>
  <section class="section handoffs"><div class="wrap handoffs-layout">
    <div>${sectionTitle('03 / From interruption to handoff', 'Give the day a place to land.', 'Every signal becomes a record, every record has an owner, and a person makes the call.')}${inlineLink('/how-it-works', 'See how each role uses it →')}</div>
    <div class="record-stack">${records.map(([category, title, signal, record, role], i) => `<article class="panel record-card"><div class="card-strip">${kicker('0' + (i + 1) + ' · ' + category)}<span>Example record</span></div><h3>${title}</h3><dl>${[['Signal', signal], ['Record', record], ['Routed to', role], ['Status', 'Human review']].map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl></article>`).join('')}</div>
  </div></section>
  <section class="blueprint-band section" id="site-explorer"><div class="wrap">
    ${sectionTitle('04 / One site, five areas', 'What happens where — and who hears about it.', 'Every area of a site produces something worth knowing. Pick an area to follow one real-world example: what happens there, what Site Killick records, and who takes care of it.')}
    <div class="explorer-layout home-explorer"><div>${kicker('Choose an area')}<div id="area-tabs" class="stacked-tabs" role="tablist" aria-orientation="vertical" aria-label="Site areas">${areas.map((area, i) => tabButton('area', area.id, `<span class="tab-number">${areaCoordinates[area.id]}</span><span><strong>${area.name}</strong><small>${area.short}</small></span><span class="tab-arrow" aria-hidden="true">›</span>`, i === 0)).join('')}</div><div class="site-map" aria-label="Example site layout">${areas.map((area, i) => `<button type="button" data-area-map="${area.id}" aria-label="${area.name}" aria-pressed="${i === 0}">${areaCoordinates[area.id]}</button>`).join('')}</div></div>
    <div id="area-panel" class="panel explorer-panel" role="tabpanel" tabindex="0" aria-labelledby="area-tab-crew">${scenario(areas[0])}</div></div>
  </div></section>
  <section class="capability-band"><div class="wrap section"><div class="heading-row"><div>${sectionTitle('05 / Platform overview', 'Construction operations.<br>Asset intelligence.')}</div>${inlineLink('/platform', 'See all six workflows →')}</div>
    <div class="capability-grid">${capabilities.map(([title, copy, target], i) => `<a class="panel capability" href="/platform#${target}"><span class="kicker">0${i + 1}</span><span class="capability-arrow" aria-hidden="true">→</span><h3>${title}</h3><p>${copy}</p></a>`).join('')}</div></div></section>
  <section class="wrap section home-links"><div class="cards three-cards">
    ${[['Hardware', 'The signal starts here.', 'Killick Pass badges, Tether and Lookout tags and Helm gateways feed the shared record.', '/hardware', 'See the four devices →'], ['15 roles', 'The same record. A different owner.', 'From owner to labourer to subcontractor, each role sees what it needs to act.', '/how-it-works', 'Find your role →'], ['Pricing', 'Build a price for your crew.', 'Start with the core platform and add the tools your sites need.', '/pricing', 'Configure your plan →']].map(([label, title, copy, href, link]) => `<a href="${href}" class="panel home-destination">${kicker(label)}<h3>${title}</h3><p>${copy}</p><span class="inline-link">${link}</span></a>`).join('')}
  </div></section>
  <section class="blueprint-band section center closing-redesign"><div class="wrap">${anchorArt()}<h2>${motionWords('Leave the site at the site.')}</h2><p>The site can have your day. Keep your evening.</p><div class="actions">${primaryLink(demoUrl)}<a class="button secondary" href="/book-a-demo">Book a demo</a></div>${inlineLink('/platform', 'Not ready yet? See the platform first →')}</div></section></div>`;
}

export function bindHomePage() {
  const list = document.querySelector('#area-tabs');
  const panel = document.querySelector('#area-panel');
  const mapButtons = [...document.querySelectorAll('[data-area-map]')];
  const select = bindTabs(list, tab => {
    if (panel.getAttribute('aria-labelledby') === tab.id) return;
    const area = areas.find(item => item.id === tab.dataset.value);
    panel.innerHTML = scenario(area);
    panel.setAttribute('aria-labelledby', tab.id);
    mapButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.areaMap === area.id)));
    animateScenario(panel);
  });
  mapButtons.forEach(button => button.addEventListener('click', () => select(document.getElementById('area-tab-' + button.dataset.areaMap))));
  bindHomeMotion(document.querySelector('.redesign-home'));
}
