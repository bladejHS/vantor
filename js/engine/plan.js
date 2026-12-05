// Planul VANTOR: macrociclu → mezocicluri → săptămâni → zile. Totul se calculează din profil, din jurnal și din
// check-in, deci planul se adaptează singur. Prioritatea aleasă de sportiv: 1) hipertrofie, 2) forță, 3) cardio.
// Reguli din: RP (Scientific Principles of Hypertrophy Training), Bompa & Haff (Periodization), NSCA Essentials,
// Magness (The Science of Running). Toate rezumate cu cuvintele mele în data/knowledge.js.
import { EX } from '../data/exercises.js';
import { iso, parseIso, addDays, mondayOf, daysBetween, e1rm, loadFor, round, hrMaxFromAge, clamp } from './util.js';

/* ───────── fazele ───────── */
export const PHASES = {
  aa: { name: 'Fundație', short: 'FUND', goal: 'Adaptare anatomică: tendoane, tehnică și bază aerobă, cu repetări multe și multe repetări în rezervă', color: '#7C5CFF' },
  hyp: { name: 'Hipertrofie', short: 'HIPER', goal: 'Masă musculară: volumul pornește de la minimul eficient și crește cât te recuperezi, RIR 4 → 1', color: '#A855F7' },
  str: { name: 'Forță', short: 'FORȚĂ', goal: 'Forță maximă pe exercițiile mari (3–6 repetări), cu volumul de hipertrofie păstrat la accesorii', color: '#D946EF' },
  peak: { name: 'Test', short: 'TEST', goal: 'Volum la jumătate, intensitate păstrată: oboseala dispare și testezi ce ai câștigat', color: '#22D3EE' },
};

/** Ciclul. Fără concurs: 21 de săptămâni = Fundație 4 (3+1) · Hipertrofie 12 (două mezocicluri 5+1) · Forță 4 · Test 1.
 *  Cu concurs: fazele se întind proporțional, hipertrofia rămâne cea mai lungă. Săptămâna de descărcare = săptămâna de teste. */
export function macro(profile) {
  const start = mondayOf(parseIso(profile?.start || iso(new Date())));
  let n = 21; let ev = null;
  if (profile?.event?.date) { const e = mondayOf(parseIso(profile.event.date)); const w = Math.round((e - start) / (7 * 864e5)) + 1; if (w >= 10 && w <= 52) { n = w; ev = profile.event; } }
  const peak = n >= 24 ? 2 : 1; const rest = n - peak;
  const aa = ev ? clamp(Math.round(rest * 0.18), 3, 6) : 4; const str = ev ? clamp(Math.round(rest * 0.2), 3, 6) : 4; const hyp = rest - aa - str;
  const weeks = []; let meso = 0;
  const block = (phase, len, withDeload) => { for (let i = 0; i < len; i++) weeks.push({ phase, mw: i + 1, mlen: len, deload: withDeload && i === len - 1, meso }); meso++; };
  block('aa', aa, aa >= 3);
  const nh = Math.max(1, Math.round(hyp / 6)); const base = Math.floor(hyp / nh); let extra = hyp - base * nh;
  for (let k = 0; k < nh; k++) { const len = base + (extra-- > 0 ? 1 : 0); block('hyp', len, len >= 3); weeks.filter((x) => x.meso === meso - 1).forEach((x) => { x.hm = k; }); }
  block('str', str, false); block('peak', peak, false);
  weeks.forEach((x) => { x.test = x.deload || x.phase === 'peak'; });
  return { start: iso(start), weeks, event: ev };
}

/** Săptămâna în care cade o dată: faza, săptămâna din mezociclu, descărcare/test. */
export function weekInfo(profile, date = iso(new Date())) {
  const M = macro(profile); const idx = Math.floor(daysBetween(M.start, iso(mondayOf(parseIso(date)))) / 7);
  const i = idx < 0 ? 0 : M.event ? Math.min(idx, M.weeks.length - 1) : idx % M.weeks.length;
  const w = M.weeks[i]; const cycle = idx < 0 ? 0 : Math.floor(idx / M.weeks.length);
  const loadIdx = w.deload ? null : M.weeks.slice(0, i + 1).filter((x) => x.phase === w.phase && !x.deload).length;
  return { ...w, idx: i, abs: Math.max(0, idx), cycle, total: M.weeks.length, loadIdx, mesoId: `${cycle}-${w.meso}`, phaseInfo: PHASES[w.phase], macro: M };
}

/** Săptămâna efectivă: ținând cont de descărcarea forțată de antrenor (supraîncărcare) și de revenirea după pauză. */
export function effWeek(st, date) {
  const w = weekInfo(st.profile, date); const mon = iso(mondayOf(parseIso(date)));
  if (st.deloadWeek === mon && !w.deload) return { ...w, deload: true, forced: true, test: false };
  return w;
}
export const isBeginner = (p) => !(+p?.trainingYears >= 1);

/** Revenire după pauză (≥ 10 zile fără antrenament): prima săptămână e mai ușoară (NSCA: reantrenarea nu e mai rapidă). */
export function reentry(st, date) {
  const done = st.sessions.filter((s) => s.done && s.date < date).map((s) => s.date).sort();
  if (!done.length) return false;
  const win = done.filter((d) => daysBetween(d, date) <= 7);
  if (!win.length) return daysBetween(done.at(-1), date) >= 10;
  const first = win[0]; const prev = done.filter((d) => d < first).at(-1);
  return !!prev && daysBetween(prev, first) >= 10;
}

/* ───────── săptămâna tip: forța ocupă cele mai multe zile, cardio-ul se lipește de ele ───────── */
// A = zi grea (repetări puține), B = zi moderată (repetări mai multe): greul la începutul săptămânii.
const TEMPLATES = {
  4: { 1: { lift: 'lowerA', cardio: 'z2after' }, 2: { lift: 'upperA', cardio: 'quality' }, 4: { lift: 'lowerB' }, 5: { lift: 'upperB', cardio: 'z2after' } },
  5: { 1: { lift: 'lowerA', cardio: 'z2after' }, 2: { lift: 'upperA', cardio: 'quality' }, 4: { lift: 'lowerB' }, 5: { lift: 'upperB', cardio: 'z2after' }, 6: { cardio: 'long', core: true } },
  6: { 1: { lift: 'lowerA', cardio: 'z2after' }, 2: { lift: 'upperA', cardio: 'quality' }, 3: { cardio: 'easy', core: true }, 4: { lift: 'lowerB' }, 5: { lift: 'upperB', cardio: 'z2after' }, 6: { lift: 'pump', cardio: 'long' } },
};
export const slotOf = (profile, date) => (TEMPLATES[clamp(profile?.days || 5, 4, 6)] || TEMPLATES[5])[parseIso(date).getDay()] || null;

/* ───────── sesiunile de forță (exerciții fixe pe tot mezociclul) ───────── */
// role: main (compus greu) · acc (accesoriu/izolare) · power (exploziv) · core · tendon
const LIFTS = {
  lowerA: [['hackSquat', 'main'], ['rdl', 'main'], ['legCurl', 'acc'], ['legExt', 'acc', 'kneeOk'], ['hipAbd', 'acc'], ['calf', 'acc'], ['isoKnee', 'tendon', 'knees']],
  upperA: [['bench', 'main'], ['pullup', 'main'], ['inclineDb', 'acc'], ['csRow', 'acc'], ['latRaise', 'acc'], ['triPush', 'acc'], ['curl', 'acc']],
  lowerB: [['legPress', 'main'], ['hipThrust', 'main'], ['legCurl', 'acc'], ['hipAbd', 'acc'], ['calf', 'acc'], ['pallof', 'core'], ['isoKnee', 'tendon', 'knees']],
  upperB: [['machinePress', 'main'], ['latPull', 'main'], ['cableRow', 'acc'], ['ohp', 'acc'], ['cableLat', 'acc'], ['ohTri', 'acc'], ['cableCurl', 'acc'], ['facePull', 'acc']],
  pump: [['cableLat', 'acc'], ['curl', 'acc'], ['ohTri', 'acc'], ['calf', 'acc'], ['facePull', 'acc'], ['hlr', 'core']],
};
const LIFT_LABEL = { lowerA: 'Picioare A · greu', upperA: 'Partea superioară A · greu', lowerB: 'Picioare B · volum', upperB: 'Partea superioară B · volum', pump: 'Umeri, brațe, gambe' };
const FOCUS = {
  aa: 'Învață mișcările, întărește tendoanele, nicio serie grea. Lasă 3 repetări în rezervă.',
  hyp: 'Masă musculară: fiecare serie aproape de efortul țintă, coborâre controlată, amplitudine completă.',
  str: 'Forță: seriile grele la început, pauze lungi, fiecare repetare explozivă cu tehnică perfectă.',
  peak: 'Puține serii, greutăți păstrate: oboseala scade și forma iese la suprafață.',
};

// [repetări min, max, serii de bază]; A = zi grea, B = zi de volum. Mezociclul 2 de hipertrofie mută intervalele în sus (RP).
function scheme(w, variant, role) {
  const A = variant !== 'B'; const hm = (w.hm || 0) % 2;
  if (role === 'core') return [10, 15, 2];
  if (role === 'tendon') return [4, 4, 5];
  if (role === 'power') return [3, 5, 3];
  if (w.phase === 'aa') return role === 'main' ? [10, 15, w.mw === 1 ? 2 : 3] : [12, 20, 2];
  if (w.phase === 'hyp') return role === 'main' ? (A ? (hm ? [8, 12, 3] : [6, 10, 3]) : (hm ? [12, 20, 3] : [10, 15, 3])) : (hm ? [12, 20, 2] : [10, 15, 2]);
  if (w.phase === 'str') return role === 'main' ? (A ? [3, 6, 4] : [6, 8, 3]) : [8, 12, 2];
  return role === 'main' ? [3, 5, 2] : [8, 10, 1];
}

/** RIR-ul săptămânii. Hipertrofie: 4 → 1 de-a lungul mezociclului. Forță: 3 → 1. Compușii nu merg la eșec (începătorii păstrează ≥ 2). */
export function rirFor(w, role = 'main', beginner = true) {
  if (role === 'tendon' || role === 'power') return 3;
  if (w.deload) return 4;
  if (w.phase === 'aa' || w.phase === 'peak') return 3;
  const L = Math.max(1, (w.mlen || 5) - (w.phase === 'hyp' ? 1 : 0)); const t = L > 1 ? (w.mw - 1) / (L - 1) : 1;
  let r = w.phase === 'hyp' ? Math.round(4 - 3 * t) : Math.round(3 - 2 * t);
  const floor = role === 'main' ? (beginner ? 2 : 1) : 1;
  return clamp(r, floor, 4);
}
const STEP = { bb: 2.5, mc: 2.5, db: 2, bw: 1 };
/** Pauza între serii în secunde (NSCA: 2–5 min la forță; 2 vs 5 min nu diferă la volum egal, deci 2–3 min ajung la hipertrofie). */
export function restFor(w, role, exId) {
  if (role === 'tendon') return 120; if (role === 'core') return 60; if (role === 'power') return 120;
  if (role === 'main') return w.phase === 'str' || w.phase === 'peak' ? 180 : w.phase === 'aa' ? 90 : 150;
  return EX[exId]?.pattern === 'iso' ? 60 : 90;
}

/** Cel mai bun e1RM recent (ultimele 3 sesiuni cu exercițiul). */
export function bestE1(st, exId, before = '9999') {
  const ss = st.sessions.filter((s) => s.date < before && s.ex?.[exId]?.sets?.some((x) => x.done && +x.w > 0)).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
  let best = 0; for (const s of ss) for (const x of s.ex[exId].sets) if (x.done) best = Math.max(best, e1rm(+x.w, +x.r, x.rir === '' || x.rir == null ? 1 : +x.rir));
  return best;
}
/** Ultima sesiune a exercițiului: dacă toate seriile au atins capătul de sus, urcă greutatea (dubla progresie). */
function hitTop(st, exId, hi, before) {
  const s = st.sessions.filter((x) => x.date < before && x.ex?.[exId]?.sets?.some((y) => y.done)).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const ds = s?.ex[exId].sets.filter((x) => x.done) || []; return ds.length >= 2 && ds.every((x) => +x.r >= hi);
}

/** Prescripția unui exercițiu: serii, repetări, RIR, greutate (din e1RM), pauză, încălzire și de ce. */
export function prescribe(st, exId, role, w, date, ready, variant = 'A', opts = {}) {
  let [lo, hi, sets] = scheme(w, variant, role); const beg = isBeginner(st.profile);
  let rir = rirFor(w, role, beg); let factor = 1; const why = []; const gen = []; const ex = EX[exId];
  if (role !== 'tendon' && role !== 'core' && role !== 'power' && w.phase !== 'peak' && !w.deload) sets = clamp(sets + (st.sets[exId] || 0), 1, 6);
  if (w.deload) { sets = Math.max(1, Math.ceil(sets / 2)); factor = 0.9; gen.push(w.forced ? 'Descărcare cerută de antrenor: jumătate din serii, greutate −10%.' : 'Săptămâna de descărcare și teste: jumătate din serii, greutate −10%.'); }
  if (opts.reentry && !w.deload) { sets = Math.max(1, sets - 1); rir += 1; factor *= 0.9; gen.push('Revii după o pauză: o serie mai puțin și greutate −10% săptămâna asta.'); }
  if (ready?.zone === 'amber') { rir += 1; if (role !== 'main') sets = Math.max(1, sets - 1); gen.push('Pregătire medie azi: +1 RIR și o serie mai puțin la accesorii.'); }
  if (ready?.pain && role !== 'tendon') { rir = Math.max(rir, 3); factor *= 0.85; gen.push('Dureri articulare: mod protejat, greutate mai mică, amplitudine fără durere, adaugi repetări, nu kilograme.'); }
  const e1 = bestE1(st, exId, date); const target = Math.round((lo + hi) / 2);
  let load = e1 && ex.kind !== 'bw' ? round(loadFor(e1, target, rir) * factor, STEP[ex.kind] || 2.5) : null;
  if (load && ready?.pain) load = Math.min(load, round(e1 * 0.7, STEP[ex.kind] || 2.5));
  if (role === 'acc' && e1 && hitTop(st, exId, hi, date)) why.push(`Data trecută ai atins ${hi} repetări la toate seriile: greutatea urcă (dubla progresie).`);
  if (!e1 && ex.kind !== 'bw') why.push(`Prima dată: alege o greutate cu care faci ${target} repetări rămânând cu ${rir} în rezervă. De aici calculez eu.`);
  if (st.sets[exId] > 0 && w.phase !== 'peak' && !w.deload) why.push(`+${st.sets[exId]} ${st.sets[exId] === 1 ? 'serie' : 'serii'} față de start: te recuperezi bine.`);
  if (st.sets[exId] < 0 && !w.deload) why.push(`${st.sets[exId]} ${st.sets[exId] === -1 ? 'serie' : 'serii'}: recuperarea a fost la limită.`);
  const warm = role === 'main' && load ? [[0.4, 8], [0.6, 5], [0.8, 3]].map(([f, r]) => `${round(load * f, STEP[ex.kind] || 2.5)}×${r}`) : null;
  rir = Math.min(rir, 5);
  return { exId, role, sets, lo, hi, rir, load, e1, why, gen, rest: restFor(w, role, exId), warm };
}

/** Plafoanele sesiunii (RP): cel mult ~10 serii directe pe grupă și ~25 de serii în total. Taie din accesorii, de la coadă. */
export function capSession(items) {
  const primary = (id) => Object.entries(EX[id].muscles).filter(([, f]) => f >= 1).map(([m]) => m);
  const per = () => { const v = {}; for (const it of items) for (const m of primary(it.exId)) v[m] = (v[m] || 0) + it.sets; return v; };
  const total = () => items.reduce((a, it) => a + it.sets, 0);
  for (let guard = 0; guard < 40; guard++) {
    const v = per(); const over = Object.keys(v).find((m) => v[m] > 10);
    if (!over && total() <= 25) break;
    const cand = [...items].reverse().find((it) => it.role === 'acc' && it.sets > 1 && (!over || primary(it.exId).includes(over))) || [...items].reverse().find((it) => it.role !== 'tendon' && it.sets > 1);
    if (!cand) break; cand.sets -= 1; cand.capped = true;
  }
  items.filter((x) => x.capped).forEach((x) => x.why.push('Serii tăiate de plafonul sesiunii (max ~10 pe grupă, ~25 total): peste atât, seriile în plus produc mai multă oboseală decât creștere.'));
  return items;
}

/* ───────── cardio (al treilea în prioritate: doză minimă eficientă, interferență mică) ───────── */
export function zones(profile) {
  const max = +profile?.hrMax || hrMaxFromAge(+profile?.age || 30); const rest = +profile?.hrRest || 65; const lthr = +profile?.lthr || 0;
  if (lthr) { const f = (p) => Math.round(lthr * p); return { src: 'lthr', lthr, max, rest, z1: [f(0.7), f(0.81)], z2: [f(0.81), f(0.89)], z3: [f(0.9), f(0.94)], thr: [f(0.95), f(1)], vo2: [f(1), Math.min(max, f(1.06))] }; }
  const hrr = (p) => Math.round(rest + p * (max - rest));
  return { src: 'karvonen', max, rest, z1: [hrr(0.5), hrr(0.6)], z2: [hrr(0.6), hrr(0.7)], z3: [hrr(0.7), hrr(0.8)], thr: [hrr(0.8), hrr(0.88)], vo2: [Math.round(max * 0.9), Math.round(max * 0.95)] };
}
export const latestWeight = (st) => { const b = [...st.body].sort((a, c) => (a.date < c.date ? 1 : -1))[0]; return +b?.kg || +st.profile?.weight || 0; };
/** Mijlocul: peste 125 kg fără impact (eliptică > bicicletă > mers înclinat); după picioare bicicletă; cu dureri bicicletă. */
export function modality(st, ready, afterLower = false) {
  const kg = latestWeight(st);
  if (ready?.pain) return { mode: 'bike', why: 'Dureri articulare azi: bicicletă, fără impact.' };
  if (afterLower) return { mode: 'bike', why: 'După forța pentru picioare: bicicleta interferează cel mai puțin.' };
  if (kg > 125) return { mode: 'ell', why: 'Peste 125 kg: eliptică (sau bicicletă/mers înclinat), ca să protejezi genunchii. Alergarea vine treptat, sub 125 kg.' };
  return { mode: 'run', why: '' };
}
export const MODE_LABEL = { run: 'Alergare', bike: 'Bicicletă', incline: 'Mers pe bandă înclinată', ell: 'Eliptică' };
export const THR_LADDER = [[3, 5], [3, 6], [4, 6], [3, 8], [4, 8], [3, 10], [4, 10], [2, 15], [3, 12]];
export const VO2_LADDER = [[3, 3], [4, 3], [4, 4], [5, 4], [6, 4]];
const SCALE = { aa: 1, hyp: 0.9, str: 0.8, peak: 0.5 };
const P = (name, sec, kind) => ({ name, sec, kind });

export function cardioFor(st, kind, w, ready, opts = {}) {
  const z = zones(st.profile); const L = w.loadIdx || 1;
  let scale = (w.deload ? 0.6 : SCALE[w.phase] || 1) * (opts.reentry ? 0.7 : 1);
  if (ready?.zone === 'red') kind = 'recovery';
  else if (ready?.zone === 'amber' && kind === 'quality') { kind = 'easy'; scale *= 0.8; }
  const m = modality(st, ready, kind === 'z2after' && opts.afterLower);
  const ML = MODE_LABEL[m.mode];
  const easy = (k, title, min, note, extra = {}) => ({ kind: k, title, min, hr: z.z2, rpe: '3–4', mode: m.mode, why: m.why, note, phases: [P(`Zona 2 · ${z.z2[0]}–${z.z2[1]} bpm`, min * 60, 'work')], ...extra });
  if (kind === 'z2after') return easy(kind, `Zona 2 · ${ML}`, Math.round(clamp(20 + L * 2, 20, 30) * scale), 'Ideal separat de forță cu 4–6 ore. Dacă nu se poate, imediat după, ușor: poți vorbi în propoziții întregi.');
  if (kind === 'easy') return easy(kind, `Zona 2 · ${ML}`, Math.round(clamp(30 + L * 3, 30, 50) * scale), 'Ritm conversațional, nimic „mediu”. Baza aerobă vine de aici.', { strides: m.mode === 'run' && w.phase !== 'peak' && !w.deload });
  if (kind === 'long') return easy(kind, `Lung în Zona 2 · ${ML}`, Math.round(clamp(40 + L * 4, 40, 75) * scale), 'Durata contează, nu ritmul. După ~30 de minute pulsul urcă singur (deriva cardiovasculară): încetinește ca să rămâi în zonă și bea apă.');
  if (kind === 'recovery') return { kind, title: 'Recuperare activă', min: 25, hr: z.z1, rpe: '2', mode: m.mode === 'run' ? 'bike' : m.mode, why: ready?.zone === 'red' ? 'Pregătire scăzută azi: doar recuperare.' : '', note: 'Foarte ușor + 10 minute de mobilitate. Scopul e să pleci mai odihnit decât ai venit.', phases: [P(`Zona 1 · ${z.z1[0]}–${z.z1[1]} bpm`, 1500, 'work')] };
  const qm = m.mode === 'run' ? 'run' : m.mode; const QL = MODE_LABEL[qm];
  // testul de prag în săptămâna de descărcare (Friel: media pulsului din ultimele 20 de minute = LTHR)
  if (w.test && w.phase !== 'peak' && !w.forced) return { kind: 'test', title: `Test de prag 30′ · ${QL}`, min: 55, hr: z.thr, rpe: '8', mode: qm, why: m.why, note: '15 min încălzire, apoi 30 de minute cel mai bun efort constant pe care îl poți ține (ca într-o cursă). Notează pulsul mediu din ULTIMELE 20 de minute: acela e pragul tău (LTHR) și din el îți recalculez zonele. 10 min revenire.', phases: [P('Încălzire', 900, 'warm'), P('Test · primele 10 min', 600, 'work'), P('Test · ultimele 20 min — reține media', 1200, 'work'), P('Revenire', 600, 'cool')] };
  if (w.phase === 'aa') {
    const reps = clamp(4 + L, 5, 10);
    return { kind: 'sprint', title: `Sprinturi scurte ${reps}×10″ · ${MODE_LABEL[qm === 'run' ? 'bike' : qm]}`, reps, min: 20 + Math.round(reps * 2.7), hr: z.z2, rpe: '9 pe sprint', mode: qm === 'run' ? 'bike' : qm, why: '', note: `${reps} sprinturi de 10 secunde cu rezistență mare (bicicletă sau pantă), 2–3 minute foarte ușor între ele. Sunt prea scurte ca să obosească: antrenează forța explozivă și sistemul nervos, nu plămânii.`, phases: [P('Încălzire', 600, 'warm'), ...Array.from({ length: reps }, (_, i) => [P(`Sprint ${i + 1}`, 10, 'work'), P('Foarte ușor', 150, 'easy')]).flat(), P('Revenire', 300, 'cool')] };
  }
  if (w.phase === 'str' || w.phase === 'peak') {
    const [reps, min] = w.phase === 'peak' ? [3, 3] : VO2_LADDER[clamp(st.vo2Level || 0, 0, VO2_LADDER.length - 1)];
    return { kind: 'vo2', title: `VO2max ${reps}×${min}′ · ${QL}`, reps, work: min, rest: 3, min: 20 + reps * (min + 3), hr: z.vo2, rpe: '8–9', mode: qm, why: m.why, note: `${reps} repetări de ${min} minute la 90–95% din FCmax, 3 minute ușor între ele. Ultimele 2 minute din fiecare repetare trebuie să fie în zona țintă.`, phases: ivPhases(reps, min, 3, z.vo2) };
  }
  const [reps, min] = THR_LADDER[clamp(st.thrLevel || 0, 0, THR_LADDER.length - 1)]; const r2 = w.deload ? Math.max(2, reps - 1) : reps;
  return { kind: 'thr', title: `Prag ${r2}×${min}′ · ${QL}`, reps: r2, work: min, rest: 2, min: 22 + r2 * (min + 2), hr: z.thr, rpe: '6–7', mode: qm, why: m.why, note: '„Confortabil de greu”: poți spune 3–4 cuvinte. Toate repetările la același efort, ultima la fel de bună ca prima. Pragul crește prin mai mult timp la prag, nu prin ritm mai rapid.', phases: ivPhases(r2, min, 2, z.thr) };
}
const ivPhases = (reps, work, rest, hr) => [P('Încălzire', 600, 'warm'), ...Array.from({ length: reps }, (_, i) => [P(`Repetarea ${i + 1} · ${hr[0]}–${hr[1]} bpm`, work * 60, 'work'), ...(i < reps - 1 ? [P('Ușor', rest * 60, 'easy')] : [])]).flat(), P('Revenire', 480, 'cool')];

/* ───────── încălzirea (Bompa: dinamic, de la general la specific) ───────── */
function warmup(slot, w) {
  const lower = /lower/.test(slot.lift || '');
  return { type: 'warm', min: 8, items: [
    '5 min cardio ușor (bicicletă/eliptică), pulsul urcă treptat',
    lower ? 'Balansări de picior față-spate și lateral · 10/parte' : 'Rotații de umeri și brațe, band pull-apart · 15',
    lower ? 'Glute bridge + monster walk cu bandă · 10 + 10 pași' : 'Flotări pe genunchi sau la bancă · 8',
    w.phase === 'str' || w.phase === 'peak' ? 'Serii de apropiere la primul exercițiu: 40%×8 · 60%×5 · 80%×3, apoi seriile de lucru' : 'Primul exercițiu: 2 serii ușoare de apropiere (40% și 70%)',
  ] };
}

/* ───────── ziua ───────── */
export function dayPlan(st, date, ready) {
  const p = st.profile; const w = effWeek(st, date); const slot = slotOf(p, date); const re = reentry(st, date);
  if (!slot) return { date, w, rest: true, title: 'Zi liberă', blocks: [], min: 0 };
  if (ready?.zone === 'red') {
    const c = cardioFor(st, 'recovery', w, ready);
    return { date, w, slot, red: true, title: 'Recuperare', sub: 'Corpul cere odihnă azi', focus: 'Azi câștigi refăcându-te: foarte ușor, mobilitate, somn.', blocks: [{ type: 'cardio', ...c }, { type: 'mobility', min: 10 }], min: c.min + 10 };
  }
  const blocks = []; let title = ''; const sub = [];
  if (slot.lift) {
    const knees = !!p?.knees; const variant = /B$/.test(slot.lift) ? 'B' : 'A';
    let list = LIFTS[slot.lift].filter(([, , flag]) => !(flag === 'kneeOk' && knees) && !(flag === 'knees' && !knees));
    if (ready?.pain) list = list.map(([id, r, f]) => (EX[id].knee >= 2 ? [EX[id].alt.find((a) => EX[a].knee < 2) || id, r, f] : [id, r, f]));
    if (w.phase === 'str' && variant === 'A' && slot.lift !== 'pump') list = [[/upper/.test(slot.lift) ? 'mbThrow' : 'kbSwing', 'power'], ...list];
    if (w.phase === 'peak') list = list.filter(([, r]) => r !== 'acc').concat(list.filter(([, r]) => r === 'acc').slice(0, 2));
    const items = capSession(list.map(([id, role]) => prescribe(st, id, role, w, date, ready, variant, { reentry: re })));
    blocks.push({ type: 'warm', ...warmup(slot, w) });
    blocks.push({ type: 'lift', title: LIFT_LABEL[slot.lift], items, notes: [...new Set(items.flatMap((x) => x.gen))], min: Math.round(items.reduce((a, x) => a + x.sets * (x.rest / 60 + 0.8), 0)) });
    title = LIFT_LABEL[slot.lift].split(' · ')[0];
  }
  if (slot.cardio) {
    const c = cardioFor(st, slot.cardio, w, ready, { reentry: re, afterLower: /lower/.test(slot.lift || '') });
    blocks.push({ type: 'cardio', ...c });
    title = title ? `${title} + ${c.kind === 'z2after' ? 'Z2' : c.title.split(' · ')[0]}` : c.title.split(' · ')[0];
  }
  if (slot.core && !slot.lift) blocks.push({ type: 'lift', title: 'Trunchi', notes: [], items: [prescribe(st, 'deadBug', 'core', w, date, ready), prescribe(st, 'plank', 'core', w, date, ready)], min: 10 });
  blocks.push({ type: 'mobility', min: 8 });
  sub.push(PHASES[w.phase].name); if (w.deload) sub.push(w.forced ? 'descărcare' : 'descărcare + teste'); if (re && !w.deload) sub.push('revenire');
  const focus = slot.lift ? FOCUS[w.phase] : 'Cardio-ul susține hipertrofia și forța: ușor, în zona de puls, fără să obosească picioarele pentru ziua de forță.';
  return { date, w, slot, title, sub: sub.join(' · '), focus, reentry: re, blocks, min: blocks.reduce((a, b) => a + (b.min || 0), 0) };
}

/** Planul săptămânii care conține data. */
export function weekPlan(st, date, ready) {
  const mon = mondayOf(parseIso(date));
  return Array.from({ length: 7 }, (_, i) => { const d = iso(addDays(mon, i)); return dayPlan(st, d, d === date ? ready : null); });
}
