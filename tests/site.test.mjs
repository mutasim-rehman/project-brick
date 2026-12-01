import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, calculate, snapshot } from '../src/site/pricing.js';
import { preferredInstant, formatSlot, calendarFile } from '../src/site/contact.js';
import { roleGuides } from '../src/site/learning.js';
import { modules, roles, policies } from '../src/site/content.js';
import { siteOrigin, metadata, routeMetadata } from '../src/site/metadata.js';

test('unapproved pricing is unavailable and never appears as zero', () => {
  assert.deepEqual(calculate({}), { available: false, recurring: null, billed: null, oneTime: null, version: null });
  const list = { currency:'CAD', version:'test-only', base:10, seat:2, module:3, hardware:[1,2,3,4], setup:20, annualDiscount:0.1 };
  const result = calculate({currency:'CAD',employees:10,modules:['people','work'],hardware:[1,2,0,0],annual:true,onboarding:true}, list);
  assert.equal(result.recurring,32.4);assert.equal(result.billed,388.8);assert.equal(result.oneTime,25);
  assert.equal(calculate({currency:'USD'},list).available,false);
  for(const invalid of [{...list,seat:-1},{...list,hardware:[]},{...list,base:NaN},{...list,annualDiscount:2}]) assert.equal(calculate({},invalid).available,false);
});

test('shared configurations reject unknown values and bound quantities', () => {
  const c=normalizeConfig({currency:'__proto__',employees:Infinity,modules:['people','people','unknown'],hardware:[-1,'bad',1e8,2.8]});
  assert.equal(c.currency,'CAD');assert.equal(c.employees,25);assert.deepEqual(c.modules,['people']);assert.deepEqual(c.hardware,[0,0,10000,3]);
  assert.deepEqual(normalizeConfig(null),normalizeConfig({}));
  assert.equal(normalizeConfig({annual:'true'}).annual,false);
});

test('snapshots remain independent drafts without a fabricated price hold',()=>{
  const config={modules:['people']};const value=snapshot(config);config.modules.push('tools');
  assert.equal(value.status,'draft-not-submitted');assert.equal(value.pricing.available,false);
  assert(!Object.hasOwn(value,'requestedHoldUntil'));assert.deepEqual(value.configuration.modules,['people']);
});

test('meeting wall times round-trip across DST and reject nonexistent times',()=>{
  assert.equal(preferredInstant('2026-03-08','01:30','America/New_York'),'2026-03-08T06:30:00.000Z');
  assert.equal(preferredInstant('2026-03-08','03:30','America/New_York'),'2026-03-08T07:30:00.000Z');
  assert.throws(()=>preferredInstant('2026-03-08','02:30','America/New_York'),/clocks change/);
  assert.equal(preferredInstant('2026-10-27','10:00','Asia/Karachi'),'2026-10-27T05:00:00.000Z');
  assert.match(formatSlot('2026-11-01T05:30:00Z','America/New_York'),/1:30/);
  assert.match(formatSlot('2026-11-01T06:30:00Z','America/New_York'),/1:30/);
});

test('calendar exports are tentative personal reminders without recipients',()=>{
  const value=calendarFile('2026-10-27T05:00:00Z');
  assert.match(value,/STATUS:TENTATIVE/);assert.match(value,/DTSTART:20261027T050000Z/);assert.match(value,/DTEND:20261027T053000Z/);
  assert(!/ATTENDEE|ORGANIZER|STATUS:CONFIRMED/.test(value));assert(value.includes('not booked'));
});

test('all nine roles have a complete written learning path',()=>{
  assert.equal(modules.length,6);assert.equal(roles.length,9);assert.equal(policies.length,11);
  assert.equal(new Set(roleGuides.map(r=>r.id)).size,9);
  assert(roleGuides.every(r=>r.steps.length===7&&r.daily.length===3&&r.exception));
  assert(modules.every(m=>['problem','capability','inputs','output','decision','roles'].every(key=>m[key])));
});

test('metadata is unique and preview origins cannot become production canonicals',()=>{
  assert.equal(siteOrigin('http://localhost:5173'),'');assert.equal(siteOrigin('https://user:secret@example.com'),'');
  assert.equal(siteOrigin('https://example.com/path'),'https://example.com');
  assert.equal(new Set(Object.values(routeMetadata).map(v=>v[1])).size,Object.keys(routeMetadata).length);
  assert.equal(metadata('/missing').noindex,true);assert.equal(metadata('/legal/privacy').noindex,true);
});
