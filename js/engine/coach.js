// Antrenorul VANTOR: citește jurnalul (check-in, sesiuni, greutate) și aplică principiile din data/knowledge.js.
// Fiecare sfat are o referință (r), ca să poți vedea de unde vine.
import { EX, MUSCLES, LANDMARKS } from '../data/exercises.js';
import { iso, parseIso, addDays, mondayOf, mean, sd, clamp, e1rm, today, daysBetween } from './util.js';
import { weekInfo, dayPlan, bestE1, latestWeight, THR_LADDER, VO2_LADDER, PHASES } from './plan.js';

/* ───────── pregătirea (readiness) ───────── */
// Hooper (somn, energie, febră, stres) + dispoziție, plus HRV și pulsul de dimineață față de media ta de 7 zile (Plews).
export function readiness(st, date = today()) {
  const c = st.checkins.find((x) => x.date === date); if (!c) return null;
  const items = ['sleep', 'energy', 'mood'].map((k) => (+c[k] || 3)); const inv = ['sore', 'stress'].map((k) => 6 - (+c[k] || 3));
  let score = mean([...items, ...inv]) * 20; const notes = []; let hrvZ = null, rhrD = null;
  const prev = st.checkins.filter((x) => x.date < date && daysBetween(x.date, date) <= 7);
  const hrvs = prev.map((x) => +x.hrv).filter((v) => v > 0).map(Math.log);
  if (+c.hrv > 0 && hrvs.length >= 3) { const m = mean(hrvs), s = sd(hrvs) || 0.05; hrvZ = (Math.log(+c.hrv) - m) / s; score += clamp(hrvZ, -2, 1) * 8; if (hrvZ < -1) notes.push('HRV mult sub media ta de 7 zile.'); else if (hrvZ < -0.5) notes.push('HRV ușor sub media ta.'); }
  const rhrs = prev.map((x) => +x.rhr).filter((v) => v > 0);
  if (+c.rhr > 0 && rhrs.length >= 3) { rhrD = +c.rhr - mean(rhrs); if (rhrD >= 5) { score -= 8; notes.push(`Pulsul de dimineață e cu ${Math.round(rhrD)} bpm peste media ta.`); } }
  if (+c.sleepH && +c.sleepH < 6) { score -= 6; notes.push('Ai dormit sub 6 ore.'); }
  score = Math.round(clamp(score, 0, 100));
  const zone = c.ill === 'below' ? 'red' : score >= 70 ? 'green' : score >= 50 ? 'amber' : 'red';
  if (c.ill === 'below') notes.push('Simptome sub gât (febră, dureri de corp): fără efort azi.');
  const verdict = zone === 'green' ? 'Pregătit. Antrenamentul rămâne cum e planificat.' : zone === 'amber' ? 'Ușor obosit: intervalele devin Zona 2, la forță păstrezi o repetare în plus în rezervă.' : 'Recuperare azi: efort foarte ușor și mobilitate.';
  return { score, zone, verdict, notes, hrvZ, rhrD, pain: !!c.pain, hrv: +c.hrv || null, rhr: +c.rhr || null, sleepH: +c.sleepH || null };
}
export function readinessTrend(st, days = 14) {
  return Array.from({ length: days }, (_, i) => { const d = iso(addDays(new Date(), i - days + 1)); return { d, r: readiness(st, d)?.score ?? null }; });
}

/* ───────── încărcarea (Foster: RPE × minute) ───────── */
export function weekLoad(st, monday) {
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(monday, i)));
  const daily = days.map((d) => st.sessions.filter((s) => s.date === d && s.done).reduce((a, s) => a + (+s.rpe || 0) * (+s.min || 0), 0));
  const load = daily.reduce((a, v) => a + v, 0); const m = mean(daily), s = sd(daily);
  const monotony = s ? m / s : daily.some((v) => v) ? 3 : 0;
  return { days, daily, load, monotony: Math.round(monotony * 100) / 100, strain: Math.round(load * monotony), minutes: st.sessions.filter((x) => days.includes(x.date) && x.done).reduce((a, x) => a + (+x.min || 0), 0) };
}

/** Serii directe pe grupă musculară într-o săptămână (cu contribuțiile parțiale ale exercițiilor). */
export function weekVolume(st, monday) {
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(monday, i))); const vol = Object.fromEntries(Object.keys(MUSCLES).map((k) => [k, 0]));
  for (const s of st.sessions.filter((x) => days.includes(x.date))) for (const [id, e] of Object.entries(s.ex || {})) {
    const n = (e.sets || []).filter((x) => x.done).length; for (const [m, f] of Object.entries(EX[id]?.muscles || {})) vol[m] += n * f;
  }
  return vol;
}

/* ───────── după sesiune: progresia seriilor (RP) și a cardio-ului ───────── */
// performance: comparăm e1RM-ul de azi cu cel din sesiunea anterioară a aceluiași exercițiu
export function afterSession(st, sess) {
  const out = [];
  for (const [id, e] of Object.entries(sess.ex || {})) {
    const done = (e.sets || []).filter((x) => x.done && +x.r > 0); if (!done.length) continue;
    const today1 = Math.max(...done.map((x) => e1rm(+x.w || 1, +x.r, x.rir === '' || x.rir == null ? 1 : +x.rir)));
    const before = bestE1(st, id, sess.date); const perf = !before ? 1 : today1 >= before * 1.01 ? 0 : today1 >= before * 0.97 ? 1 : today1 >= before * 0.93 ? 2 : 3;
    const sore = +sess.sore || 0; const cur = st.sets[id] || 0; let delta = 0;
    if (perf >= 3) delta = -1; else if (perf <= 1 && sore <= 1) delta = 1; else delta = 0;
    st.sets[id] = clamp(cur + delta, -2, 2);
    if (delta) out.push({ id, delta, perf });
  }
  const c = sess.cardio;
  if (c?.done && c.kind === 'thr') { if (c.all !== false && (+c.rpe || 7) <= 7) st.thrLevel = Math.min(THR_LADDER.length - 1, (st.thrLevel || 0) + 1); else if (c.all === false || +c.rpe >= 9) st.thrLevel = Math.max(0, (st.thrLevel || 0) - 1); }
  if (c?.done && c.kind === 'vo2') { if (c.all !== false && (+c.rpe || 8) <= 8) st.vo2Level = Math.min(VO2_LADDER.length - 1, (st.vo2Level || 0) + 1); else if (c.all === false) st.vo2Level = Math.max(0, (st.vo2Level || 0) - 1); }
  return out;
}

/* ───────── nutriție (ținte simple) ───────── */
// Mifflin-St Jeor × activitate, deficit pentru 0,5–1% din greutate/săptămână (Garthe), proteine 2 g/kg din greutatea-țintă (Morton).
export function nutritionTargets(st) {
  const p = st.profile || {}; const kg = latestWeight(st) || 80; const h = +p.height || 180; const age = +p.age || 30;
  const bmr = 10 * kg + 6.25 * h - 5 * age + (p.sex === 'f' ? -161 : 5);
  const tdee = bmr * 1.55; const target = +p.targetWeight || kg;
  const cut = target < kg - 1; const kcal = Math.round((cut ? tdee - Math.min(750, kg * 0.0075 * 7700 / 7) : tdee) / 10) * 10;
  const protein = Math.round(2 * Math.min(kg, Math.max(target, kg * 0.8)));
  const fat = Math.round((kcal * 0.27) / 9); const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal: +p.kcal || kcal, protein, fat, carbs, water: Math.round(kg * 0.035 * 10) / 10, cut };
}

/* ───────── corp ───────── */
export function bodyTrend(st) {
  const b = [...st.body].sort((a, c) => (a.date < c.date ? -1 : 1)); if (!b.length) return null;
  const last = b[b.length - 1]; const ago = b.filter((x) => daysBetween(x.date, last.date) >= 14).pop() || b[0];
  const weeks = Math.max(1, daysBetween(ago.date, last.date) / 7); const perWeek = (+last.kg - +ago.kg) / weeks;
  const prevBf = [...b].reverse().find((x) => x.date < last.date && +x.bf);
  return { last, perWeek, pctWeek: (perWeek / +last.kg) * 100, kgDelta: b.length > 1 ? +last.kg - +b[b.length - 2].kg : 0, bfDelta: prevBf && +last.bf ? +last.bf - +prevBf.bf : 0 };
}

/* ───────── XP și niveluri ───────── */
export const levelOf = (xp) => { let l = 1; while (xp >= 400 * l * (l + 1) / 2) l++; const lo = 400 * (l - 1) * l / 2, hi = 400 * l * (l + 1) / 2; return { level: l, into: xp - lo, need: hi - lo, next: hi }; };
export const sessionXp = (s) => 60 + Object.values(s.ex || {}).reduce((a, e) => a + (e.sets || []).filter((x) => x.done).length * 6, 0) + (s.cardio?.done ? 40 : 0);

/* ───────── sfaturile antrenorului ───────── */
export function insights(st) {
  const out = []; const p = st.profile; if (!p) return out;
  const mon = mondayOf(new Date()); const w = weekInfo(p);
  const L = weekLoad(st, mon); const prev = [1, 2, 3, 4].map((k) => weekLoad(st, addDays(mon, -7 * k)).load).filter((v) => v > 0);
  const t = readiness(st);
  if (!t) out.push({ tone: 'info', t: 'Fă check-in-ul de dimineață', s: '20 de secunde: somn, energie, febră musculară, stres. Cu HRV și puls de dimineață, ajustez și mai precis.', r: ['hooper95', 'plews13'], act: 'checkin' });
  else if (t.zone !== 'green') out.push({ tone: t.zone === 'red' ? 'bad' : 'warn', t: `Pregătire ${t.score}/100`, s: `${t.verdict}${t.notes.length ? ' ' + t.notes.join(' ') : ''}`, r: ['plews13', 'hooper95'] });
  if (w.deload) out.push({ tone: 'info', t: 'Săptămână de deload', s: 'Jumătate din serii și greutăți puțin mai mici. Oboseala scade, forma rămâne. Nu adăuga nimic în plus.', r: ['rp', 'bompa'] });
  if (w.phase === 'taper') out.push({ tone: 'info', t: 'Taper', s: 'Volum la jumătate, intensitate păstrată. La finalul săptămânii testezi ce ai câștigat.', r: ['bosquet07'] });
  if (prev.length >= 2 && L.load > mean(prev) * 1.3) out.push({ tone: 'warn', t: 'Salt mare de încărcare', s: `Săptămâna asta ai ${Math.round(L.load)} unități, față de media de ${Math.round(mean(prev))}. Ține restul zilelor ușoare.`, r: ['foster01', 'impellizzeri20'] });
  if (L.monotony >= 2) out.push({ tone: 'warn', t: 'Zilele seamănă prea mult', s: 'Monotonia e mare: alternează zilele grele cu zile clar ușoare sau libere.', r: ['foster01'] });
  // volum pe grupă
  const vol = weekVolume(st, addDays(mon, -7)); const low = Object.entries(vol).filter(([m, v]) => v > 0 && v < LANDMARKS[m].mev).map(([m]) => MUSCLES[m]);
  if (low.length && st.sessions.some((s) => s.date >= iso(addDays(mon, -7)) && s.date < iso(mon))) out.push({ tone: 'info', t: 'Volum sub minim săptămâna trecută', s: `${low.slice(0, 4).join(', ')}: sub numărul de serii care produce progres. Termină toate seriile planificate.`, r: ['schoenfeld17', 'rp'] });
  // stagnare: e1RM nu a crescut în ultimele 3 sesiuni
  for (const id of ['hackSquat', 'bench', 'rdl', 'pullup', 'legPress']) {
    const ss = st.sessions.filter((s) => s.ex?.[id]?.sets?.some((x) => x.done)).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-4);
    if (ss.length < 4) continue;
    const vals = ss.map((s) => Math.max(...s.ex[id].sets.filter((x) => x.done).map((x) => e1rm(+x.w, +x.r, +x.rir || 1))));
    if (vals[3] <= vals[0] * 1.005) out.push({ tone: 'warn', t: `${EX[id].name}: stagnare`, s: 'Patru sesiuni fără progres. Verifică somnul și proteinele. Dacă și pregătirea e bună, schimbă intervalul de repetări sau varianta exercițiului în mezociclul următor.', r: ['rp', 'helms16'] });
  }
  // corp
  const bt = bodyTrend(st);
  if (bt && st.body.length >= 3) {
    if (bt.pctWeek < -1.1) out.push({ tone: 'warn', t: 'Slăbești prea repede', s: `${bt.perWeek.toFixed(1)} kg/săptămână (${bt.pctWeek.toFixed(1)}%). Peste 1% pe săptămână riști să pierzi forță: mai adaugă ~200 kcal.`, r: ['garthe11'] });
    else if (+p.targetWeight && +p.targetWeight < +bt.last.kg && bt.perWeek > -0.15) out.push({ tone: 'info', t: 'Greutatea stă pe loc', s: 'De două săptămâni greutatea nu scade. Scade ~150–200 kcal din carbohidrați sau grăsimi, păstrează proteinele.', r: ['garthe11', 'morton18'] });
  }
  // somn
  const sl = st.checkins.filter((c) => daysBetween(c.date, today()) < 7 && +c.sleepH).map((c) => +c.sleepH);
  if (sl.length >= 4 && mean(sl) < 7) out.push({ tone: 'warn', t: 'Somn puțin', s: `Media ultimelor zile: ${mean(sl).toFixed(1)} h. Somnul e cel mai ieftin instrument de recuperare: țintește 7–9 h.`, r: ['hooper95'] });
  // HRV în scădere
  const tr = st.checkins.filter((c) => daysBetween(c.date, today()) < 7 && +c.hrv).map((c) => Math.log(+c.hrv));
  const tr2 = st.checkins.filter((c) => { const d = daysBetween(c.date, today()); return d >= 7 && d < 28 && +c.hrv; }).map((c) => Math.log(+c.hrv));
  if (tr.length >= 4 && tr2.length >= 7 && mean(tr) < mean(tr2) - 0.5 * (sd(tr2) || 0.05)) out.push({ tone: 'warn', t: 'HRV în scădere de o săptămână', s: 'Media pe 7 zile e sub nivelul tău obișnuit. Păstrează intensitatea mică 2–3 zile și verifică somnul și stresul.', r: ['plews13'] });
  if (!out.length) out.push({ tone: 'good', t: 'Totul merge după plan', s: `${PHASES[w.phase].name}, săptămâna ${w.mw}. Respectă zonele de puls și repetările în rezervă și progresul vine singur.`, r: ['rp'] });
  return out;
}

/* ───────── raportul săptămânii ───────── */
export function weekReport(st, monday) {
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(monday, i)));
  const planned = days.filter((d) => !dayPlan(st, d).rest).length; const done = days.filter((d) => st.sessions.some((s) => s.date === d && s.done)).length;
  const L = weekLoad(st, monday); const vol = weekVolume(st, monday);
  const cardioMin = st.sessions.filter((s) => days.includes(s.date) && s.cardio?.done).reduce((a, s) => a + (+s.cardio.min || 0), 0);
  const prs = st.sessions.filter((s) => days.includes(s.date)).flatMap((s) => Object.keys(s.ex || {}).filter((id) => { const b = bestE1(st, id, s.date); const t = Math.max(0, ...(s.ex[id].sets || []).filter((x) => x.done).map((x) => e1rm(+x.w, +x.r, +x.rir || 1))); return b && t > b * 1.01; }));
  return { planned, done, pct: planned ? Math.round((done / planned) * 100) : 0, load: L.load, monotony: L.monotony, minutes: L.minutes, cardioMin, vol, prs: [...new Set(prs)] };
}

/* ───────── drumul tău (roadmap) ───────── */
export function roadmap(st) {
  const p = st.profile; if (!p) return [];
  const w = weekInfo(p); const M = w.macro; const steps = [];
  let acc = 0; const start = new Date(M.start + 'T00:00');
  const seen = new Set();
  M.weeks.forEach((x, i) => { if (seen.has(x.phase)) return; seen.add(x.phase); const len = M.weeks.filter((y) => y.phase === x.phase).length; steps.push({ phase: x.phase, name: PHASES[x.phase].name, aim: PHASES[x.phase].goal, from: iso(addDays(start, i * 7 + w.cycle * M.weeks.length * 7)), weeks: len, now: w.phase === x.phase }); acc += len; });
  const kg = latestWeight(st); const tgt = +p.targetWeight; const bt = bodyTrend(st);
  if (tgt && kg && tgt < kg) { const rate = bt && bt.perWeek < -0.1 ? -bt.perWeek : kg * 0.0075; steps.push({ goal: true, name: `${tgt} kg`, s: `≈ ${Math.ceil((kg - tgt) / rate)} săptămâni la ritmul ${bt && bt.perWeek < -0.1 ? 'tău actual' : 'recomandat (0,75%/săpt.)'}`, weeks: Math.ceil((kg - tgt) / rate) }); }
  if (p.event?.date) steps.push({ goal: true, name: p.event.name || 'Concurs', s: `${daysBetween(today(), p.event.date)} zile`, date: p.event.date });
  return steps;
}
