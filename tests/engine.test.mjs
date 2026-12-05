import test from 'node:test';
import assert from 'node:assert/strict';
import { blank } from '../js/engine/store.js';
import { macro, weekInfo, dayPlan, prescribe, zones, modality, cardioFor } from '../js/engine/plan.js';
import { readiness, afterSession, nutritionTargets, levelOf, insights, roadmap } from '../js/engine/coach.js';
import { e1rm, loadFor } from '../js/engine/util.js';

const prof = { name: 'A', age: 23, sex: 'm', height: 200, weight: 125, hrRest: 62, days: 5, knees: true, start: '2026-12-07', targetWeight: 105 };
const st0 = () => ({ ...blank(), profile: { ...prof } });

test('16-week cycle: 8 base (2 deloads), 4 strength (1 deload), 3 power, 1 taper', () => {
  const M = macro(prof); assert.equal(M.weeks.length, 16);
  assert.equal(M.weeks.map((w) => w.phase[0] + (w.deload ? 'D' : '')).join(''), 'bbbbDbbbbDssssDpppt');
});
test('event stretches the cycle and ends with taper', () => {
  const M = macro({ ...prof, event: { name: 'X', date: '2027-04-24' } }); assert.equal(M.weeks.at(-1).phase, 'taper'); assert.ok(M.weeks.length > 16);
});
test('weekInfo repeats after the cycle', () => {
  assert.equal(weekInfo(prof, '2026-12-07').phase, 'base'); assert.equal(weekInfo(prof, '2027-03-29').phase, 'base'); assert.equal(weekInfo(prof, '2027-03-29').cycle, 1);
});
test('5-day template: Monday lower + Z2 bike, Sunday rest, knee-heavy exercises removed', () => {
  const st = st0(); const mon = dayPlan(st, '2026-12-07'); assert.equal(mon.blocks[0].type, 'lift');
  assert.ok(!mon.blocks[0].items.some((i) => i.exId === 'legExt')); assert.equal(mon.blocks[1].kind, 'z2after');
  assert.ok(dayPlan(st, '2026-12-13').rest);
});
test('over 120 kg the cardio is incline walking', () => {
  const st = st0(); assert.equal(modality(st, null).mode, 'incline'); st.profile.weight = 110; assert.equal(modality(st, null).mode, 'run');
});
test('load comes from e1RM with reps + RIR', () => {
  const st = st0(); st.sessions.push({ date: '2026-12-01', done: true, ex: { bench: { sets: [{ w: 100, r: 8, rir: 2, done: true }] } } });
  const p = prescribe(st, 'bench', 'main', weekInfo(prof, '2026-12-07'), '2026-12-07', null);
  assert.equal(p.load, Math.round(loadFor(e1rm(100, 8, 2), 8, 3) / 2.5) * 2.5);
});
test('amber readiness turns intervals into Z2 and adds RIR', () => {
  const st = st0(); st.profile.weight = 100; const w = weekInfo(prof, '2026-12-08');
  assert.equal(cardioFor(st, 'quality', w, { zone: 'amber' }).kind, 'easy');
  assert.equal(prescribe(st, 'bench', 'main', w, '2026-12-08', { zone: 'amber' }).rir, 4);
});
test('readiness score and red zone with illness', () => {
  const st = st0(); st.checkins.push({ date: '2026-12-07', sleep: 5, energy: 5, mood: 5, sore: 1, stress: 1 });
  assert.equal(readiness(st, '2026-12-07').zone, 'green');
  st.checkins[0].ill = 'below'; assert.equal(readiness(st, '2026-12-07').zone, 'red');
});
test('set progression: good recovery adds a set, big drop removes one', () => {
  const st = st0(); st.sessions.push({ date: '2026-12-01', done: true, ex: { bench: { sets: [{ w: 100, r: 8, rir: 2, done: true }] } } });
  afterSession(st, { date: '2026-12-08', sore: 0, ex: { bench: { sets: [{ w: 102.5, r: 8, rir: 2, done: true }] } } }); assert.equal(st.sets.bench, 1);
  afterSession(st, { date: '2026-12-15', sore: 2, ex: { bench: { sets: [{ w: 80, r: 6, rir: 0, done: true }] } } }); assert.equal(st.sets.bench, 0);
});
test('nutrition, levels, insights, roadmap run', () => {
  const st = st0(); const n = nutritionTargets(st); assert.ok(n.cut && n.protein >= 200 && n.kcal > 1800);
  assert.equal(levelOf(0).level, 1); assert.equal(levelOf(400).level, 2);
  assert.ok(insights(st).length > 0); assert.ok(roadmap(st).some((x) => x.goal));
  assert.equal(zones(prof).max, 192);
});
