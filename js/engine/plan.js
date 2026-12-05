// Planul VANTOR: macrociclu → mezocicluri → săptămâni → zile. Totul se calculează din profil, din jurnal și din
// check-in, deci planul se adaptează singur (nimic nu e o listă fixă).
import { EX } from '../data/exercises.js';
import { iso, parseIso, addDays, mondayOf, daysBetween, e1rm, loadFor, round, hrMaxFromAge, clamp } from './util.js';

/* ───────── fazele (Bompa & Haff; Magness: de la general la specific) ───────── */
export const PHASES = {
  base: { name: 'Fundație', short: 'FUND', goal: 'Masă musculară și bază aerobă', color: '#7C5CFF' },
  strength: { name: 'Forță & prag', short: 'FORȚĂ', goal: 'Forță maximă și prag de lactat', color: '#A855F7' },
  power: { name: 'Putere & VO2', short: 'PUTERE', goal: 'Putere și VO2max', color: '#D946EF' },
  taper: { name: 'Taper & test', short: 'TAPER', goal: 'Elimini oboseala, păstrezi forma, testezi', color: '#22D3EE' },
};

/** Săptămânile ciclului. Fără concurs: 16 săptămâni (8 fundație, 4 forță, 3 putere, 1 taper) care se repetă.
 *  Cu concurs: fazele se întind proporțional până în săptămâna concursului, care e ultima din taper. */
export function macro(profile) {
  const start = mondayOf(parseIso(profile?.start || iso(new Date())));
  let n = 16;
  if (profile?.event?.date) { const ev = mondayOf(parseIso(profile.event.date)); const w = Math.round((ev - start) / (7 * 864e5)) + 1; if (w >= 8 && w <= 52) n = w; }
  const taper = n >= 20 ? 2 : 1; const rest = n - taper;
  const power = Math.max(2, Math.round(rest * 0.2)); const strength = Math.max(3, Math.round(rest * 0.27)); const base = rest - power - strength;
  const weeks = [];
  const push = (phase, len, deloadEvery) => { for (let i = 0; i < len; i++) { const mw = deloadEvery ? (i % deloadEvery) + 1 : i + 1; const deload = deloadEvery && mw === deloadEvery && i < len - 0; weeks.push({ phase, mw, deload: !!deload && len >= deloadEvery }); } };
  push('base', base, 4); push('strength', strength, 4); push('power', power, 0); push('taper', taper, 0);
  return { start: iso(start), weeks, event: profile?.event?.date && n !== 16 ? profile.event : null };
}

/** Săptămâna în care cade o dată: indexul în ciclu, faza, săptămâna din mezociclu, deload. */
export function weekInfo(profile, date = iso(new Date())) {
  const M = macro(profile); const idx = Math.floor(daysBetween(M.start, iso(mondayOf(parseIso(date)))) / 7);
  const i = idx < 0 ? 0 : M.event ? Math.min(idx, M.weeks.length - 1) : idx % M.weeks.length;
  const w = M.weeks[i]; const cycle = idx < 0 ? 0 : Math.floor(idx / M.weeks.length);
  const loadIdx = w.deload ? null : M.weeks.slice(0, i + 1).filter((x) => x.phase === w.phase && !x.deload).length; // a câta săptămână de încărcare din fază
  return { ...w, idx: i, abs: Math.max(0, idx), cycle, total: M.weeks.length, loadIdx, phaseInfo: PHASES[w.phase], macro: M };
}

/* ───────── săptămâna tip după numărul de zile ───────── */
// lower/upper/full = forță; quality = prag sau VO2; easy = Zona 2; long = Zona 2 lung; rest
const TEMPLATES = {
  4: { 1: { lift: 'fullL', cardio: 'z2after' }, 2: { cardio: 'quality' }, 4: { lift: 'fullU', cardio: 'z2after' }, 6: { cardio: 'long' } },
  5: { 1: { lift: 'lower', cardio: 'z2after' }, 2: { cardio: 'quality', core: true }, 3: { lift: 'upper' }, 4: { cardio: 'easy', core: true }, 5: { lift: 'full' }, 6: { cardio: 'long' } },
  6: { 1: { lift: 'lower', cardio: 'z2after' }, 2: { cardio: 'quality', core: true }, 3: { lift: 'upper' }, 4: { cardio: 'easy', core: true }, 5: { lift: 'full' }, 6: { cardio: 'long' }, 0: { cardio: 'recovery' } },
};
// js getDay(): 0 duminică … 6 sâmbătă
export const slotOf = (profile, date) => (TEMPLATES[clamp(profile?.days || 5, 4, 6)] || TEMPLATES[5])[parseIso(date).getDay()] || null;

/* ───────── blocurile de forță ───────── */
// role: main (greu) · acc (accesoriu) · power (exploziv) · core
const LIFTS = {
  lower: [['hackSquat', 'main'], ['rdl', 'main'], ['legCurl', 'acc'], ['legExt', 'acc', 'kneeOk'], ['calf', 'acc'], ['pallof', 'core']],
  upper: [['bench', 'main'], ['pullup', 'main'], ['inclineDb', 'acc'], ['csRow', 'acc'], ['latRaise', 'acc'], ['triPush', 'acc'], ['curl', 'acc']],
  full: [['legPress', 'main'], ['hipThrust', 'acc'], ['machinePress', 'acc'], ['cableRow', 'acc'], ['ohp', 'acc'], ['facePull', 'acc'], ['hlr', 'core']],
  fullL: [['hackSquat', 'main'], ['rdl', 'main'], ['bench', 'main'], ['csRow', 'acc'], ['legCurl', 'acc'], ['latRaise', 'acc'], ['pallof', 'core']],
  fullU: [['legPress', 'main'], ['hipThrust', 'acc'], ['inclineDb', 'main'], ['pullup', 'main'], ['ohp', 'acc'], ['curl', 'acc'], ['triPush', 'acc']],
};
const LIFT_LABEL = { lower: 'Forță · Picioare', upper: 'Forță · Partea superioară', full: 'Forță · Tot corpul', fullL: 'Tot corpul A', fullU: 'Tot corpul B' };

const SCHEME = {
  base: { main: [6, 10, 3], acc: [10, 15, 3], core: [10, 15, 2] },
  strength: { main: [4, 6, 4], acc: [8, 12, 2], core: [8, 12, 2] },
  power: { main: [3, 5, 3], acc: [8, 12, 2], core: [8, 12, 2], power: [3, 5, 4] },
  taper: { main: [3, 3, 2], acc: [8, 10, 1], core: [8, 10, 1], power: [3, 3, 2] },
};
export const rirFor = (w) => (w.phase === 'taper' ? 3 : w.deload ? 4 : [3, 2, 1][clamp((w.mw || 1) - 1, 0, 2)]);
const STEP = { bb: 2.5, mc: 2.5, db: 2, bw: 1 };

/** Cel mai bun e1RM recent (ultimele 3 sesiuni în care exercițiul a fost bifat), cu RIR-ul notat inclus. */
export function bestE1(st, exId, before = '9999') {
  const ss = st.sessions.filter((s) => s.date < before && s.ex?.[exId]?.sets?.some((x) => x.done && +x.w > 0)).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
  let best = 0; for (const s of ss) for (const x of s.ex[exId].sets) if (x.done) best = Math.max(best, e1rm(+x.w, +x.r, x.rir === '' || x.rir == null ? 1 : +x.rir));
  return best;
}

/** Prescripția unui exercițiu: serii, repetări, RIR, greutate propusă (din e1RM) și de ce. */
export function prescribe(st, exId, role, w, date, ready) {
  const sc = (SCHEME[w.phase] || SCHEME.base)[role] || SCHEME[w.phase].acc;
  let [lo, hi, sets] = sc; let rir = role === 'power' ? 3 : rirFor(w); let factor = 1; const why = [];
  sets = clamp(sets + (st.sets[exId] || 0), 1, 6);
  if (w.deload) { sets = Math.ceil(sets / 2); factor = 0.9; why.push('Deload: jumătate din serii, greutate −10%.'); }
  if (ready?.zone === 'amber') { rir += 1; if (role !== 'main') sets = Math.max(1, sets - 1); why.push('Pregătire medie azi: +1 RIR și o serie mai puțin la accesorii.'); }
  const e1 = bestE1(st, exId, date); const ex = EX[exId];
  const target = Math.round((lo + hi) / 2);
  const load = e1 && ex.kind !== 'bw' ? round(loadFor(e1, target, rir) * factor, STEP[ex.kind] || 2.5) : null;
  if (!e1 && ex.kind !== 'bw') why.push(`Prima dată: alege o greutate cu care faci ${target} repetări rămânând cu ${rir} în rezervă. De aici calculez eu.`);
  if (st.sets[exId] > 0) why.push(`+${st.sets[exId]} ${st.sets[exId] === 1 ? 'serie' : 'serii'}: te-ai recuperat bine.`);
  if (st.sets[exId] < 0) why.push(`${st.sets[exId]} ${st.sets[exId] === -1 ? 'serie' : 'serii'}: recuperarea a fost la limită.`);
  return { exId, role, sets, lo, hi, rir, load, e1, why };
}

/* ───────── cardio ───────── */
export function zones(profile) {
  const max = +profile?.hrMax || hrMaxFromAge(+profile?.age || 30); const rest = +profile?.hrRest || 65; const hrr = (p) => Math.round(rest + p * (max - rest));
  return { max, rest, z1: [hrr(0.5), hrr(0.6)], z2: [hrr(0.6), hrr(0.7)], z3: [hrr(0.7), hrr(0.8)], thr: [hrr(0.8), hrr(0.88)], vo2: [Math.round(max * 0.9), Math.round(max * 0.95)] };
}
export const latestWeight = (st) => { const b = [...st.body].sort((a, c) => (a.date < c.date ? 1 : -1))[0]; return +b?.kg || +st.profile?.weight || 0; };
/** Alergare sau fără impact: regula sportivului (sub 120 kg aleargă), genunchii azi, zilele de forță pentru picioare. */
export function modality(st, ready, afterLower = false) {
  const kg = latestWeight(st);
  if (ready?.pain) return { mode: 'bike', why: 'Dureri articulare azi: bicicletă, fără impact.' };
  if (kg >= 120) return { mode: 'incline', why: 'Peste 120 kg: mers rapid pe bandă înclinată sau bicicletă, ca să protejezi genunchii.' };
  if (afterLower) return { mode: 'bike', why: 'După forța pentru picioare: bicicleta interferează mai puțin decât alergarea.' };
  return { mode: 'run', why: '' };
}
export const MODE_LABEL = { run: 'Alergare', bike: 'Bicicletă', incline: 'Mers pe bandă înclinată' };
export const THR_LADDER = [[3, 6], [4, 6], [3, 8], [4, 8], [3, 10], [4, 10], [2, 15], [3, 12]];
export const VO2_LADDER = [[4, 3], [4, 4], [5, 4], [6, 4], [5, 5]];

export function cardioFor(st, kind, w, ready) {
  const z = zones(st.profile); const L = w.loadIdx || 1;
  let scale = w.deload ? 0.6 : w.phase === 'taper' ? 0.5 : 1;
  if (ready?.zone === 'red') kind = 'recovery';
  else if (ready?.zone === 'amber' && kind === 'quality') { kind = 'easy'; scale *= 0.8; }
  const m = modality(st, ready, kind === 'z2after');
  if (kind === 'z2after') return { kind, title: `Zona 2 · ${MODE_LABEL[m.mode]}`, min: Math.round(clamp(20 + L * 2, 20, 35) * scale), hr: z.z2, rpe: '3–4', mode: m.mode, why: m.why, note: 'După forță, ușor: poți vorbi în propoziții întregi.' };
  if (kind === 'easy') return { kind, title: `Zona 2 · ${MODE_LABEL[m.mode]}`, min: Math.round(clamp(30 + L * 4, 30, 60) * scale), hr: z.z2, rpe: '3–4', mode: m.mode, why: m.why, strides: m.mode === 'run' && w.phase !== 'taper' && !w.deload, note: 'Ritm conversațional. Majoritatea progresului aerob vine de aici.' };
  if (kind === 'long') return { kind, title: `Lung în Zona 2 · ${MODE_LABEL[m.mode]}`, min: Math.round(clamp(45 + L * 6, 45, 100) * scale), hr: z.z2, rpe: '3–4', mode: m.mode, why: m.why, note: 'Durata contează, nu ritmul. Bea apă la fiecare 20 de minute.' };
  if (kind === 'recovery') return { kind, title: 'Recuperare activă', min: 25, hr: z.z1, rpe: '2', mode: m.mode === 'run' ? 'bike' : m.mode, why: ready?.zone === 'red' ? 'Pregătire scăzută azi: doar recuperare.' : '', note: 'Foarte ușor + 10 minute de mobilitate. Scopul e să pleci mai odihnit decât ai venit.' };
  // quality: prag în fundație și forță, VO2 în putere, scurt în taper
  if (w.phase === 'power' || w.phase === 'taper') {
    const [reps, min] = w.phase === 'taper' ? [3, 3] : VO2_LADDER[clamp(st.vo2Level, 0, VO2_LADDER.length - 1)];
    return { kind: 'vo2', title: `VO2max ${reps}×${min}′ · ${MODE_LABEL[m.mode === 'incline' ? 'incline' : m.mode]}`, reps, work: min, rest: 3, min: 20 + reps * (min + 3), hr: z.vo2, rpe: '8–9', mode: m.mode, why: m.why, note: `${reps} repetări de ${min} minute la 90–95% din FCmax, 3 minute ușor între ele. Ultimele 2 minute din fiecare repetare trebuie să fie în zona țintă.` };
  }
  const [reps, min] = THR_LADDER[clamp(st.thrLevel, 0, THR_LADDER.length - 1)];
  const r2 = w.deload ? Math.max(2, reps - 1) : reps;
  return { kind: 'thr', title: `Prag ${r2}×${min}′ · ${MODE_LABEL[m.mode]}`, reps: r2, work: min, rest: 2, min: 22 + r2 * (min + 2), hr: z.thr, rpe: '6–7', mode: m.mode, why: m.why, note: '„Confortabil de greu”: poți spune 3–4 cuvinte. Toate repetările la același efort, ultima la fel de bună ca prima.' };
}

/* ───────── ziua ───────── */
export function dayPlan(st, date, ready) {
  const p = st.profile; const w = weekInfo(p, date); const slot = slotOf(p, date);
  if (!slot) return { date, w, rest: true, title: 'Zi liberă', blocks: [], min: 0 };
  if (ready?.zone === 'red') {
    const c = cardioFor(st, 'recovery', w, ready);
    return { date, w, slot, red: true, title: 'Recuperare', sub: 'Corpul cere odihnă azi', blocks: [{ type: 'cardio', ...c }, { type: 'mobility', min: 10 }], min: c.min + 10 };
  }
  const blocks = []; let title = ''; const sub = [];
  if (slot.lift) {
    const knees = !!p?.knees;
    let list = LIFTS[slot.lift].filter(([id, , flag]) => !(flag === 'kneeOk' && knees));
    if (w.phase === 'power' || (w.phase === 'taper' && slot.lift !== 'upper')) list = [[slot.lift === 'upper' || slot.lift === 'fullU' ? 'mbThrow' : 'kbSwing', 'power'], ...list];
    if (w.phase === 'taper') list = list.filter(([, r]) => r !== 'acc').concat(list.filter(([, r]) => r === 'acc').slice(0, 2));
    const items = list.map(([id, role]) => prescribe(st, id, role, w, date, ready));
    blocks.push({ type: 'lift', title: LIFT_LABEL[slot.lift], items, min: Math.round(items.reduce((a, x) => a + x.sets * (x.role === 'main' ? 3.2 : 2.3), 0)) + 8 });
    title = LIFT_LABEL[slot.lift].replace('Forță · ', '');
  }
  if (slot.cardio) {
    const c = cardioFor(st, slot.cardio, w, ready);
    blocks.push({ type: 'cardio', ...c });
    title = title ? `${title} + ${c.kind === 'z2after' ? 'Z2' : c.title.split(' · ')[0]}` : c.title.split(' · ')[0];
  }
  if (slot.core && !slot.lift) blocks.push({ type: 'lift', title: 'Trunchi', items: [prescribe(st, 'deadBug', 'core', w, date, ready), prescribe(st, 'plank', 'core', w, date, ready)], min: 10 });
  blocks.push({ type: 'mobility', min: 8 });
  sub.push(PHASES[w.phase].name); if (w.deload) sub.push('deload');
  return { date, w, slot, title, sub: sub.join(' · '), blocks, min: blocks.reduce((a, b) => a + (b.min || 0), 0) };
}

/** Planul săptămânii care conține data. */
export function weekPlan(st, date, ready) {
  const mon = mondayOf(parseIso(date));
  return Array.from({ length: 7 }, (_, i) => { const d = iso(addDays(mon, i)); return dayPlan(st, d, d === date ? ready : null); });
}
