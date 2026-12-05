import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { macro, weekInfo, dayPlan, prescribe, zones, modality, cardioFor, rirFor, reentry, capSession, effWeek } from '../js/engine/plan.js';
import { readiness, afterSession, levelOf, insights, roadmap, otAlarm, intensityDist, blockReport, relStrength } from '../js/engine/coach.js';
import { e1rm, loadFor } from '../js/engine/util.js';

const prof = { name: 'A', age: 23, sex: 'm', height: 200, weight: 134, hrRest: 62, days: 5, knees: true, start: '2026-12-07', targetWeight: 105 };
const st0 = () => ({ ...blank(), profile: { ...prof } });
const code = (M) => M.weeks.map((w) => w.phase[0] + (w.deload ? 'D' : '')).join('');

test('21-week cycle: Fundație 3+1, Hipertrofie 2×(5+1), Forță 4, Test 1', () => {
  const M = macro(prof); assert.equal(M.weeks.length, 21);
  assert.equal(code(M), 'aaaaDhhhhhhDhhhhhhDssssp');
  assert.deepEqual(M.weeks.filter((w) => w.phase === 'hyp').map((w) => w.hm), [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]);
});
test('hypertrophy is the longest phase, also with an event', () => {
  const M = macro({ ...prof, event: { name: 'X', date: '2027-06-26' } });
  const n = (p) => M.weeks.filter((w) => w.phase === p).length;
  assert.equal(M.weeks.at(-1).phase, 'peak'); assert.ok(n('hyp') > n('str') && n('hyp') > n('aa'));
});
test('RIR: hypertrophy 4 → 1, beginners keep 2 on compounds, deload 4', () => {
  const hyp = macro(prof).weeks.filter((w) => w.phase === 'hyp' && w.hm === 0);
  assert.deepEqual(hyp.map((w) => rirFor(w, 'acc')), [4, 3, 3, 2, 1, 4]);
  assert.equal(rirFor(hyp[4], 'main', true), 2); assert.equal(rirFor(hyp[4], 'main', false), 1); assert.equal(rirFor(hyp[5], 'main'), 4);
});
test('5-day template: Monday Picioare A + warm-up + Z2 on bike, knee isometrics, Sunday rest', () => {
  const st = st0(); const mon = dayPlan(st, '2026-12-07');
  assert.equal(mon.blocks[0].type, 'warm'); const lift = mon.blocks[1];
  assert.ok(!lift.items.some((i) => i.exId === 'legExt')); assert.ok(lift.items.some((i) => i.exId === 'isoKnee'));
  assert.equal(mon.blocks[2].kind, 'z2after'); assert.equal(mon.blocks[2].mode, 'bike');
  assert.ok(dayPlan(st, '2026-12-13').rest);
});
test('over 125 kg cardio is the elliptical, after legs the bike, under 125 running', () => {
  const st = st0(); assert.equal(modality(st, null).mode, 'ell'); assert.equal(modality(st, null, true).mode, 'bike');
  st.profile.weight = 110; assert.equal(modality(st, null).mode, 'run');
});
test('load from e1RM, rest by role, warm-up sets on compounds', () => {
  const st = st0(); st.sessions.push({ date: '2026-12-01', done: true, ex: { bench: { sets: [{ w: 100, r: 8, rir: 2, done: true }] } } });
  const w = weekInfo(prof, '2026-12-08'); const p = prescribe(st, 'bench', 'main', w, '2026-12-08', null, 'A');
  assert.equal(p.load, Math.round(loadFor(e1rm(100, 8, 2), 13, 3) / 2.5) * 2.5);
  assert.equal(p.rest, 90); assert.equal(p.warm.length, 3);
  const ws = weekInfo(prof, '2027-04-05'); assert.equal(ws.phase, 'str'); assert.equal(prescribe(st, 'bench', 'main', ws, '2027-04-06', null, 'A').rest, 180);
});
test('session cap: at most ~10 direct sets per muscle and 25 in total', () => {
  const st = st0(); st.sets = { latRaise: 3, cableLat: 3, triPush: 3, curl: 3, inclineDb: 3, csRow: 3 };
  const w = weekInfo(prof, '2027-01-05'); const items = capSession(['bench', 'pullup', 'inclineDb', 'csRow', 'latRaise', 'triPush', 'curl'].map((id) => prescribe(st, id, id === 'bench' || id === 'pullup' ? 'main' : 'acc', w, '2027-01-05', null)));
  assert.ok(items.reduce((a, x) => a + x.sets, 0) <= 25);
});
test('amber readiness turns intervals into Z2 and adds RIR; pain caps the load at 70%', () => {
  const st = st0(); st.profile.weight = 100; const w = weekInfo(prof, '2027-01-12');
  assert.equal(cardioFor(st, 'quality', w, { zone: 'amber' }).kind, 'easy');
  assert.equal(prescribe(st, 'bench', 'main', w, '2027-01-12', { zone: 'amber' }).rir, rirFor(w, 'main') + 1);
  st.sessions.push({ date: '2027-01-05', done: true, ex: { bench: { sets: [{ w: 100, r: 5, rir: 1, done: true }] } } });
  assert.ok(prescribe(st, 'bench', 'main', w, '2027-01-12', { pain: true }).load <= e1rm(100, 5, 1) * 0.7);
});
test('deload week = LTHR test; logging the test sets the threshold and Friel zones', () => {
  const st = st0(); const w = weekInfo(prof, '2026-12-28'); assert.ok(w.deload && w.test);
  const c = cardioFor(st, 'quality', w, null); assert.equal(c.kind, 'test');
  afterSession(st, { date: '2026-12-29', ex: {}, cardio: { done: true, kind: 'test', hr: 160 } });
  assert.equal(st.profile.lthr, 160); assert.equal(zones(st.profile).src, 'lthr'); assert.deepEqual(zones(st.profile).thr, [152, 160]);
});
test('readiness score and red zone with illness; motivation counts', () => {
  const st = st0(); st.checkins.push({ date: '2026-12-07', sleep: 5, energy: 5, mood: 5, will: 5, sore: 1, stress: 1 });
  assert.equal(readiness(st, '2026-12-07').zone, 'green');
  st.checkins[0].ill = 'below'; assert.equal(readiness(st, '2026-12-07').zone, 'red');
});
test('set progression: +1 when recovered, resets at a new mesocycle, frozen in deload', () => {
  const st = st0(); st.sessions.push({ date: '2027-01-12', done: true, ex: { bench: { sets: [{ w: 100, r: 8, rir: 2, done: true }] } } });
  afterSession(st, { date: '2027-01-19', sore: 0, ex: { bench: { sets: [{ w: 102.5, r: 8, rir: 2, done: true }] } } }); assert.equal(st.sets.bench, 1);
  afterSession(st, { date: '2027-02-16', sore: 0, ex: {} }); assert.equal(st.sets.bench, undefined);
  const st2 = st0(); st2.mesoId = weekInfo(prof, '2027-02-08').mesoId; st2.sets = { bench: 2 };
  afterSession(st2, { date: '2027-02-09', sore: 0, ex: { bench: { sets: [{ w: 200, r: 8, done: true }] } } }); assert.equal(st2.sets.bench, 2);
});
test('re-entry after ≥10 days off; forced deload', () => {
  const st = st0(); st.sessions.push({ date: '2027-01-01', done: true });
  assert.ok(reentry(st, '2027-01-20')); assert.ok(!reentry(st, '2027-01-05'));
  st.deloadWeek = '2027-01-11'; assert.ok(effWeek(st, '2027-01-13').deload);
  assert.equal(dayPlan(st, '2027-01-19').reentry, true);
});
test('overtraining alarm: low mood 3/5 + resting HR up', () => {
  const st = st0();
  for (let d = 8; d <= 30; d++) st.checkins.push({ date: `2027-01-${String(d).padStart(2, '0')}`, mood: 4, energy: 4, rhr: 60 });
  for (let d = 1; d <= 5; d++) st.checkins.push({ date: `2027-02-0${d}`, mood: 2, energy: 2, rhr: 67 });
  assert.equal(otAlarm(st, '2027-02-05').on, true);
});
test('intensity distribution, relative strength, block report, insights, roadmap', () => {
  const st = st0();
  st.sessions.push({ date: '2026-12-08', done: true, cardio: { done: true, kind: 'easy', min: 80 } }, { date: '2026-12-09', done: true, cardio: { done: true, kind: 'thr', min: 20 } });
  assert.equal(intensityDist(st, 4, '2026-12-10').pct, 80);
  assert.equal(relStrength(150, 134), Math.round(150 * Math.pow(134, -0.67) * 100) / 100);
  assert.ok(blockReport(st, '2026-12-10')); assert.equal(levelOf(400).level, 2);
  assert.ok(insights(st).length > 0); assert.ok(roadmap(st).some((x) => x.goal)); assert.equal(zones(prof).max, 192);
});
