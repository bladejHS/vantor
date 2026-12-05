// VANTOR — aplicația. Vanilla ES modules, fără build; datele stau doar pe telefon (localStorage).
import { load, save, blank, migrate } from './engine/store.js';
import { iso, today, parseIso, addDays, mondayOf, esc, fmtDate, fmtMin, clamp, mean, MONTHS, DAYS_RO, e1rm, daysBetween } from './engine/util.js';
import { macro, weekInfo, effWeek, dayPlan, weekPlan, zones, latestWeight, PHASES, MODE_LABEL, bestE1, rirFor, isBeginner } from './engine/plan.js';
import { readiness, readinessTrend, weekLoad, weekVolume, afterSession, bodyTrend, levelOf, sessionXp, insights, weekReport, roadmap, intensityDist, tonnage, relStrength, blockReport } from './engine/coach.js';
import { EX, MUSCLES, LANDMARKS } from './data/exercises.js';
import { PRINCIPLES, REFS } from './data/knowledge.js';
import { line, bars, ring, gauge, spark } from './ui/charts.js';
import { startRest, stopRest, restAdd, runPhases, timer, unlockAudio, beep } from './ui/timer.js';

let st = load();
const ui = { tab: 'home', day: null, more: null, open: new Set(), lift: 'hackSquat', skipCheck: {} };
const main = document.getElementById('main');
const persist = () => save(st);

/* ───────── iconițe ───────── */
const sv = (d, f = 'none') => `<svg viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'), bell: sv('<path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20a2 2 0 004 0"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>', chev: sv('<path d="m9 6 6 6-6 6"/>'), left: sv('<path d="m15 6-6 6 6 6"/>'), down: sv('<path d="m6 9 6 6 6-6"/>'),
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4.5 6 6 6 12a6 6 0 01-12 0c0-3 1.6-5 3-6.5.2 2 1 3.2 2.2 3.8C10.6 8 11 5 12 2z"/></svg>',
  dumb: sv('<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>'), steps: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="8" cy="7" rx="2.6" ry="4"/><ellipse cx="16" cy="11" rx="2.6" ry="4"/><rect x="5.6" y="12.4" width="4.6" height="3" rx="1.5"/><rect x="13.6" y="16.4" width="4.6" height="3" rx="1.5"/></svg>',
  drop: sv('<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>'), chart: sv('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'), body: sv('<circle cx="12" cy="4.5" r="2"/><path d="M8 8h8l-1 6h-6zM9 14l-1 7M15 14l1 7"/>'),
  fork: sv('<path d="M7 3v8a2 2 0 002 2v8M11 3v8M3 3v8a2 2 0 002 2M17 3c-2 2-2 6 0 8v10"/>'), heart: sv('<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/><path d="M6 12h3l1.5-2.5 2 5 1.5-2.5H18"/>'),
  target: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'), home: sv('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'),
  apple: sv('<path d="M12 7c-1-3 1-4 3-4 0 2-1 3.5-3 4zM12 8c-3-2-8-1-8 5 0 4 3 8 5 8 1.4 0 2-.6 3-.6s1.6.6 3 .6c2 0 5-4 5-8 0-6-5-7-8-5z"/>'),
  bars: sv('<path d="M6 20v-6M12 20V8M18 20v-10"/>'), gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), plus: sv('<path d="M12 5v14M5 12h14"/>'), x: sv('<path d="M6 6l12 12M18 6 6 18"/>'), info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  brain: sv('<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 0V4a3 3 0 00-3 0zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 0"/>'),
  book: sv('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7"/>'), map: sv('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>'), user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
  save: sv('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'), timer: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'), moon: sv('<path d="M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z"/>'),
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>', swap: sv('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
};
const LOGO = `<svg class="logo-v" viewBox="0 0 120 64" aria-hidden="true"><defs><linearGradient id="lv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5F3FF"/><stop offset=".55" stop-color="#C4B5FD"/><stop offset="1" stop-color="#6D28D9"/></linearGradient></defs>
  <path d="M2 4 L48 14 L60 60 Z" fill="url(#lv)" opacity=".95"/><path d="M118 4 L72 14 L60 60 Z" fill="url(#lv)" opacity=".95"/><path d="M22 8 L50 18 L60 50 Z" fill="#0A0614" opacity=".55"/><path d="M98 8 L70 18 L60 50 Z" fill="#0A0614" opacity=".55"/></svg>`;

const pn = (cls, inner, attrs = '') => `<section class="pn ${cls}" ${attrs}>${inner}</section>`;
const delta = (v, unit = '', good = 'down', digits = 1) => { if (v == null || !isFinite(v) || Math.abs(v) < 0.05) return '<span class="dl flat">—</span>'; const up = v > 0; const ok = good === 'down' ? !up : up; return `<span class="dl ${ok ? 'ok' : 'bad'}">${up ? '▲' : '▼'} ${up ? '+' : '−'}${Math.abs(v).toFixed(digits)}${unit}</span>`; };

/* ───────── navigare ───────── */
const TABS = [['home', 'home', 'Acasă'], ['train', 'dumb', 'Antrenament'], ['plan', 'map', 'Plan'], ['stats', 'bars', 'Analiză'], ['more', 'gear', 'Mai mult']];
function nav() {
  const n = document.getElementById('nav'); n.hidden = !st.profile;
  n.innerHTML = `<div class="nav-in">${TABS.map(([k, ic, l]) => `<button data-a="tab" data-v="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${I[ic]}<span>${l}</span></button>`).join('')}</div>`;
}
function render(keep = false) {
  nav(); const y = scrollY;
  if (!st.profile) { main.innerHTML = onboarding(); return; }
  main.innerHTML = { home: viewHome, train: viewTrain, plan: () => viewPlanMacro(true), stats: viewStats, more: viewMore }[ui.tab]();
  if (keep) scrollTo(0, y); else { main.classList.remove('in'); void main.offsetWidth; main.classList.add('in'); }
  countUps();
}
function countUps() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  main.querySelectorAll('[data-n]').forEach((el) => { const to = +el.dataset.n, dec = +(el.dataset.d || 0); const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = (to * (1 - (1 - k) ** 3)).toLocaleString('ro-RO', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}
const num = (v, d = 0) => `<b data-n="${v}" data-d="${d}">${(+v).toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d })}</b>`;
const head = (title, sub = '') => `<header class="phead"><div class="ph-logo">${LOGO}</div><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></header>`;

/* ═════════════ ACASĂ ═════════════ */
function viewHome() {
  const p = st.profile; const lv = levelOf(st.xp); const bt = bodyTrend(st); const r = readiness(st);
  const dly = st.daily[today()] || {}; const mon = mondayOf(new Date()); const wl = weekLoad(st, mon); const plan = dayPlan(st, today(), r); const w = weekInfo(p);
  const kg = latestWeight(st); const bf = +(bt?.last?.bf || p.bf || 0);
  const trend = readinessTrend(st, 7); const hrvs = st.checkins.slice(-10).map((c) => +c.hrv || null);
  const lastC = [...st.checkins].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const hrvPrev = mean(st.checkins.slice(-8, -1).map((c) => +c.hrv).filter(Boolean));
  const wkVals = Array.from({ length: 7 }, (_, i) => { const d = iso(addDays(mon, i)); if (d > today()) return null; const dp = dayPlan(st, d); if (dp.rest) return st.sessions.some((s) => s.date === d && s.done) ? 100 : null; const s = st.sessions.find((x) => x.date === d); return s?.done ? 100 : s ? 50 : 0; });
  const plannedW = weekPlan(st, today()).filter((d) => !d.rest).length; const doneW = st.sessions.filter((s) => s.done && s.date >= iso(mon)).length;
  const goal = roadmap(st).find((x) => x.goal); const ins = insights(st)[0];
  const sess = st.sessions.find((s) => s.date === today());
  return `
  <header class="top">
    <button class="hexbtn" data-a="tab" data-v="more" aria-label="Meniu">${I.menu}</button>
    <div class="brand">${LOGO}<b>VANTOR</b><small>Engineer your limits</small></div>
    <button class="hexbtn" data-a="openCoach" aria-label="Antrenorul">${I.bell}${insights(st).some((x) => x.tone === 'warn' || x.tone === 'bad') ? '<i class="dot"></i>' : ''}</button>
  </header>
  <section class="prof">
    <button class="avatar" data-a="more" data-v="profile"><img src="assets/avatar.webp" alt=""><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="av-t"/><circle cx="50" cy="50" r="46" class="av-p" style="stroke-dasharray:289;stroke-dashoffset:${289 * (1 - lv.into / lv.need)}" transform="rotate(-90 50 50)"/></svg><span class="lv">LV.${lv.level}</span></button>
    <div class="pr-t"><b>${esc(p.name || 'Atlet')} <i class="verif">${I.check}</i></b><small>Hybrid Athlete</small><div class="xpb"><i style="width:${(lv.into / lv.need) * 100}%"></i></div><small class="xpt">${st.xp.toLocaleString('ro-RO')} / ${lv.next.toLocaleString('ro-RO')} XP</small></div>
    ${pn('bodyc', `<div><small>Grăsime</small><p>${bf ? `${num(bf, 1)}<em>%</em>` : '<b>—</b>'}</p>${delta(bt?.bfDelta, '%')}</div><div><small>Greutate</small><p>${kg ? `${num(kg, 1)}<em>kg</em>` : '<b>—</b>'}</p>${delta(bt?.kgDelta, ' kg')}</div>`, 'data-a="tab" data-v="stats" role="button"')}
  </section>
  <section class="hero">
    <img class="hero-img" src="assets/hero.webp" alt="">
    <div class="hero-txt"><h2>NO<br>LIMITS.</h2><p>ONLY PROGRESS.</p><i class="hatch"></i></div>
    <button class="ready" data-a="${r ? 'tab' : 'goCheck'}" data-v="train">
      <div class="rg">${gauge((r?.score ?? 0) / 100)}<div class="rg-in">${I.dumb}<small>Pregătire<br>antrenament</small><b>${r ? `<span data-n="${r.score}">${r.score}</span><em>%</em>` : '—'}</b>${r ? delta(r.score - (trend.at(-2)?.r ?? r.score), '%', 'up', 0) : '<span class="dl flat">fă check-in</span>'}</div></div>
    </button>
    <div class="hrv">${spark(hrvs, { w: 120, h: 30 })}<small>HRV</small><p>${lastC?.hrv ? `${num(+lastC.hrv)}<em>ms</em>` : '<b>—</b>'}</p>${lastC?.hrv && hrvPrev ? delta(((+lastC.hrv - hrvPrev) / hrvPrev) * 100, '%', 'up', 0) : ''}</div>
  </section>
  <button class="start" data-a="tab" data-v="train"><span class="st-ic">${I.play}</span><span><b>${sess?.done ? 'SESIUNE GATA' : plan.rest ? 'ZI DE RECUPERARE' : sess ? 'CONTINUĂ ANTRENAMENTUL' : 'START TRAINING'}</b><small>${esc(plan.title)}${plan.min ? ` · ~${plan.min} min` : ''}</small></span><i class="st-ch">»</i></button>
  <div class="tiles">
    ${tile('dumb', 'Timp antrenament', `<b>${fmtMin(wl.minutes)}</b>`, 'săptămâna asta', 'stats')}
    ${tile('check', 'Sesiuni', `<b>${doneW}<em>/${plannedW}</em></b>`, 'făcute / planificate', 'plan')}
    ${tile('steps', 'Pași', dly.steps ? num(dly.steps) : '<b>0</b>', `țintă ${(+p.steps || 10000).toLocaleString('ro-RO')}`, 'stats')}
    ${tile('bolt', 'Încărcare', `<b>${Math.round(wl.load)}</b>`, 'RPE × minute', 'stats')}
  </div>
  ${ins ? `<button class="coachline ${ins.tone}" data-a="openCoach"><span class="cl-ic">${I.brain}</span><span><small>Antrenorul</small><b>${esc(ins.t)}</b><em>${esc(ins.s)}</em></span>${I.chev}</button>` : ''}
  ${pn('wkprog', `<div class="pn-h">${I.bars}<b>Progres săptămânal</b><span>Săptămâna asta</span></div>${line(wkVals.map((v) => v ?? null), { w: 320, h: 120, labels: ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'], max: 110, fmt: (v) => `${v}%` })}`)}
  <div class="duo">
    ${pn('bcomp', `<div class="pn-h">${I.body}<b>Compoziție</b></div><img src="assets/body.webp" alt=""><dl><dt>Masă slabă</dt><dd>${kg && bf ? `${(kg * (1 - bf / 100)).toFixed(1)}<em>kg</em>` : '—'}</dd><dt>Grăsime</dt><dd>${bf ? `${bf.toFixed(1)}<em>%</em>` : '—'}</dd><dt>Țintă</dt><dd>${p.targetWeight ? `${p.targetWeight}<em>kg</em>` : '—'}</dd></dl>`, 'data-a="tab" data-v="stats" role="button"')}
    ${pn('recov', `<div class="pn-h">${I.heart}<b>Recuperare</b></div><div class="rc">${ring((r?.score ?? 0) / 100, { size: 88, stroke: 8, inner: `<b>${r ? r.score : '—'}<em>%</em></b><small>${r ? { green: 'OPTIM', amber: 'MEDIU', red: 'SCĂZUT' }[r.zone] : 'CHECK-IN'}</small>` })}
      <dl><dt>Somn</dt><dd>${lastC?.sleepH ? `${Math.floor(lastC.sleepH)}h ${String(Math.round((lastC.sleepH % 1) * 60)).padStart(2, '0')}m` : '—'}</dd><dt>Puls repaus</dt><dd>${lastC?.rhr ? `${lastC.rhr}<em>bpm</em>` : '—'}</dd></dl></div>${spark(trend.map((x) => x.r), { w: 300, h: 34 })}`, 'data-a="goCheck" role="button"')}
  </div>
  ${goal ? `<button class="goal" data-a="tab" data-v="plan"><span class="g-ic">${I.target}</span><span><small>Următorul obiectiv</small><b>${esc(goal.name)}${goal.weeks ? ` în ${goal.weeks} săptămâni` : ''}</b></span><span class="g-btn">VEZI PLANUL ${I.chev}</span><i class="g-bar" style="width:${clamp(((w.idx + 1) / w.total) * 100, 4, 100)}%"></i></button>` : ''}`;
}
const tile = (ic, label, val, sub, go) => `<button class="tile" data-a="tab" data-v="${go}"><span class="t-ic">${I[ic]}</span><small>${label}</small><p>${val}</p><em>${sub}</em></button>`;

/* ═════════════ ANTRENAMENT ═════════════ */
const MOB = ['Respirație 90/90 · 1 min', 'Cat-cow · 10', 'Fandare cu rotație toracică · 5/parte', 'Hip flexor stretch · 45 s/parte', 'Gambe la perete · 45 s/parte', 'Dead hang · 30 s'];
function viewTrain() {
  const day = ui.day || today(); const isToday = day === today(); const r = isToday ? readiness(st) : null;
  const plan = dayPlan(st, day, r); const w = plan.w; const sess = st.sessions.find((s) => s.date === day);
  const days = weekPlan(st, day);
  const needCheck = isToday && !r && !ui.skipCheck[day] && !sess?.done;
  return `${head('Antrenament', `${PHASES[w.phase].name} · săptămâna ${w.idx + 1}/${w.total}${w.deload ? (w.forced ? ' · descărcare' : ' · descărcare + teste') : ''}`)}
  <div class="wkstrip">${days.map((d) => { const s = st.sessions.find((x) => x.date === d.date); const dd = parseIso(d.date); return `<button data-a="day" data-v="${d.date}" class="${d.date === day ? 'on' : ''} ${d.date === today() ? 'today' : ''} ${s?.done ? 'done' : ''} ${d.rest ? 'off' : ''}"><small>${DAYS_RO[dd.getDay()].slice(0, 2)}</small><b>${dd.getDate()}</b><i></i></button>`; }).join('')}</div>
  ${pn('dayhero', `<small class="eyebrow">${esc(DAYS_RO[parseIso(day).getDay()])} ${fmtDate(day)}${plan.sub ? ` · ${esc(plan.sub)}` : ''}</small><h2>${esc(plan.title)}</h2><div class="dh-m"><span>${I.timer} ~${plan.min} min</span><span>${I.dumb} ${plan.blocks.filter((b) => b.type === 'lift').reduce((a, b) => a + b.items.reduce((x, i) => x + i.sets, 0), 0)} serii</span>${r ? `<span class="rz ${r.zone}">${I.heart} ${r.score}%</span>` : ''}</div>${plan.focus ? `<p class="dh-f">${esc(plan.focus)}</p>` : ''}${r && r.zone !== 'green' ? `<p class="dh-n">${esc(r.verdict)}</p>` : ''}`)}
  ${needCheck ? checkinCard() : ''}
  ${plan.rest ? pn('restday', `<h3>Zi liberă</h3><p class="mut">Recuperarea face parte din antrenament. Plimbare ușoară, mobilitate, somn bun. Dacă vrei totuși ceva: 20–30 min foarte ușor + mobilitatea de mai jos.</p>`) + mobBlock(sess, day) : plan.blocks.map((b, i) => (b.type === 'lift' ? liftBlock(b, sess, i) : b.type === 'cardio' ? cardioBlock(b, sess) : b.type === 'warm' ? warmBlock(b) : mobBlock(sess, day))).join('')}
  ${!plan.rest || sess ? `<div class="finish">${sess?.done ? `<div class="donebox">${I.check}<b>Sesiune finalizată</b><small>RPE ${sess.rpe} · ${sess.min} min · +${sess.xp || 0} XP</small><button class="btn ghost" data-a="reopen">Redeschide</button></div>` : `<button class="btn pri wide" data-a="finish">${I.check} Finalizează sesiunea</button>`}</div>` : ''}`;
}
function checkinCard() {
  const q = ui.cq ||= { sleep: 3, energy: 3, mood: 3, will: 3, sore: 2, stress: 2, ill: 'no', pain: false };
  const row = (k, l, lo, hi) => `<div class="cq"><div class="cq-l"><b>${l}</b><small>${lo} → ${hi}</small></div><div class="seg5">${[1, 2, 3, 4, 5].map((v) => `<button data-a="cq" data-k="${k}" data-v="${v}" aria-pressed="${q[k] === v}">${v}</button>`).join('')}</div></div>`;
  return pn('checkin', `<div class="pn-h">${I.heart}<b>Check-in de dimineață</b><span>20 de secunde</span></div>
    ${row('sleep', 'Calitatea somnului', 'prost', 'excelent')}${row('energy', 'Energie', 'zero', 'maximă')}${row('mood', 'Dispoziție', 'proastă', 'excelentă')}${row('will', 'Chef de antrenament', 'deloc', 'abia aștept')}${row('sore', 'Febră musculară', 'deloc', 'severă')}${row('stress', 'Stres', 'calm', 'maxim')}
    <div class="cq"><div class="cq-l"><b>Simptome de boală</b></div><div class="seg3">${[['no', 'Nu'], ['above', 'Nas/gât'], ['below', 'Febră/corp']].map(([k, l]) => `<button data-a="cqIll" data-v="${k}" aria-pressed="${q.ill === k}">${l}</button>`).join('')}</div></div>
    <label class="tgl"><span>Dureri articulare azi (genunchi, tendoane)</span><input type="checkbox" data-c="pain" ${q.pain ? 'checked' : ''}><i></i></label>
    <div class="g3">${fld('data-c="sleepH"', q.sleepH, 'Somn', 'h')}${fld('data-c="rhr"', q.rhr, 'Puls', 'bpm')}${fld('data-c="hrv"', q.hrv, 'HRV', 'ms')}</div>
    <p class="hint">Puls și HRV: opționale, măsurate dimineața în pat (ceas, inel sau aplicație). După 3 zile îți învăț valorile normale.</p>
    <div class="row"><button class="btn pri" data-a="saveCheck">Calculează pregătirea</button><button class="btn ghost" data-a="skipCheck">Sari peste</button></div>`);
}
const fld = (attr, val, ph, unit = '', mode = 'decimal') => `<label class="fld"><input ${attr} value="${esc(val ?? '')}" placeholder="${ph}" inputmode="${mode}" autocomplete="off">${unit ? `<small>${unit}</small>` : ''}</label>`;
const ROLE = { main: 'principal', acc: 'accesoriu', power: 'exploziv', core: 'trunchi', tendon: 'tendon' };
const fmtRest = (s) => (s >= 120 ? `${Math.round(s / 60 * 2) / 2} min` : `${s} s`);
function liftBlock(b, sess, bi) {
  const key = 'b' + bi; const open = !ui.open.has('c' + key);
  const done = b.items.reduce((a, it) => a + (sess?.ex?.[it.exId]?.sets?.filter((x) => x.done).length || 0), 0); const total = b.items.reduce((a, it) => a + it.sets, 0);
  return pn(`blk lift ${done >= total && total ? 'isdone' : ''}`, `<button class="blk-h" data-a="fold" data-v="c${key}"><span class="bt-ic">${I.dumb}</span><span><b>${esc(b.title)}</b><small>${b.items.length} exerciții · ${done}/${total} serii · ~${b.min} min</small></span><span class="pr" style="--p:${total ? done / total : 0}"></span>${I.down}</button>
    ${open && b.notes?.length ? `<p class="why bn">${b.notes.map(esc).join(' ')}</p>` : ''}${open ? b.items.map((it) => exCard(it, sess)).join('') : ''}`);
}
function exCard(it, sess) {
  const ex = EX[it.exId]; const log = sess?.ex?.[it.exId]?.sets || []; const n = Math.max(it.sets, log.length);
  const unit = ex.timed ? 's' : ex.kind === 'db' ? 'kg/m' : 'kg';
  const rows = Array.from({ length: n }, (_, i) => { const s = log[i] || {}; return `<div class="set ${s.done ? 'done' : ''}"><span class="si">${i + 1}</span>
    ${ex.kind === 'bw' && !ex.timed ? '<span class="bwt">corp</span>' : fld(`data-s="${it.exId}:${i}:w"`, s.w, it.load ?? (ex.timed ? '' : '—'), unit)}
    ${fld(`data-s="${it.exId}:${i}:r"`, s.r, ex.timed ? '40' : String(Math.round((it.lo + it.hi) / 2)), ex.timed ? 's' : 'rep', 'numeric')}
    ${fld(`data-s="${it.exId}:${i}:rir"`, s.rir, String(it.rir), 'RIR', 'numeric')}
    <button class="chk ${s.done ? 'on' : ''}" data-a="setDone" data-ex="${it.exId}" data-i="${i}" aria-label="Serie ${i + 1}">${I.check}</button></div>`; }).join('');
  return `<div class="ex ${it.role}" data-rest="${it.rest || 90}"><div class="ex-h"><div><b>${esc(ex.name)}</b><small><em class="role ${it.role}">${ROLE[it.role]}</em> ${it.sets} × ${it.role === 'tendon' ? '4 × 3 s' : ex.timed ? '30–45 s' : `${it.lo}–${it.hi}`} · RIR ${it.rir}${it.load ? ` · <strong>${it.load} ${unit}</strong>` : ''}${it.e1 ? ` <span class="e1">e1RM ${Math.round(it.e1)}</span>` : ''} · pauză ${fmtRest(it.rest || 90)}</small>${it.warm ? `<small class="wset">Încălzire: ${it.warm.join(' · ')} ${unit}</small>` : ''}</div></div>
    ${it.why.length ? `<p class="why">${it.why.map(esc).join(' ')}</p>` : ''}<div class="sets">${rows}</div>
    <div class="ex-f"><button data-a="cue" data-v="${it.exId}">Execuție</button>${ex.alt.length ? `<button data-a="alt" data-v="${it.exId}">Alternative</button>` : ''}<button data-a="addSet" data-v="${it.exId}">+ serie</button></div>
    ${ui.open.has('cue' + it.exId) ? `<p class="cue">${esc(ex.cue)}${ex.alt.length ? `<br><span class="mut">Alternative pe același tipar: ${ex.alt.map((a) => esc(EX[a].name)).join(', ')}.</span>` : ''}</p>` : ''}</div>`;
}
function cardioBlock(b, sess) {
  const c = sess?.cardio || {}; const key = 'cardio'; const open = !ui.open.has('c' + key);
  const intervals = b.kind === 'thr' || b.kind === 'vo2';
  return pn(`blk cardio ${b.kind} ${c.done ? 'isdone' : ''}`, `<button class="blk-h" data-a="fold" data-v="c${key}"><span class="bt-ic">${b.kind === 'vo2' || b.kind === 'thr' ? I.bolt : I.heart}</span><span><b>${esc(b.title)}</b><small>${b.min} min · puls ${b.hr[0]}–${b.hr[1]} · RPE ${b.rpe}</small></span><span class="pr" style="--p:${c.done ? 1 : 0}"></span>${I.down}</button>
    ${open ? `<div class="cb">
      <div class="zone"><div><small>Durată</small><b>${b.min}<em>min</em></b></div><div><small>Puls țintă</small><b>${b.hr[0]}–${b.hr[1]}<em>bpm</em></b></div><div><small>Efort</small><b>RPE ${b.rpe}</b></div></div>
      ${intervals ? `<div class="ivs">${Array.from({ length: b.reps }, (_, i) => `<i style="flex:${b.work}"><span>${b.work}′</span></i><u style="flex:${b.rest}"></u>`).join('')}</div><p class="mut sm">10 min încălzire progresivă · ${b.reps} × ${b.work} min · ${b.rest} min ușor între · 8 min revenire</p>` : ''}
      ${!intervals && b.phases && b.phases.length > 1 ? `<ol class="phl">${b.phases.filter((x, i, a) => !(x.kind === 'easy' && a[i - 1]?.name === x.name)).slice(0, 8).map((x) => `<li>${esc(x.name)} · ${x.sec >= 60 ? `${Math.round(x.sec / 60)} min` : `${x.sec} s`}</li>`).join('')}${b.phases.length > 8 ? '<li>…</li>' : ''}</ol>` : ''}
      <p class="why">${esc(b.note)}${b.strides ? ' La final: 6 × 20 s accelerări relaxate, 60 s mers între.' : ''}${b.why ? ` ${esc(b.why)}` : ''}</p>
      <div class="g3">${fld('data-k="min"', c.min, String(b.min), 'min', 'numeric')}${fld('data-k="km"', c.km, 'Distanță', 'km')}${fld('data-k="hr"', c.hr, b.kind === 'test' ? 'Media ult. 20 min' : 'Puls mediu', 'bpm', 'numeric')}</div>
      ${intervals ? `<div class="cq"><div class="cq-l"><b>Toate repetările în zonă?</b></div><div class="seg3 two">${[['yes', 'Da'], ['no', 'Nu']].map(([k, l]) => `<button data-a="cAll" data-v="${k}" aria-pressed="${(c.all === false ? 'no' : c.all ? 'yes' : '') === k}">${l}</button>`).join('')}</div></div>` : ''}
      <div class="row"><button class="btn" data-a="cTimer">${I.timer} Cronometru</button><button class="btn ${c.done ? '' : 'pri'}" data-a="cDone">${c.done ? `${I.check} Bifat` : 'Bifează cardio'}</button></div></div>` : ''}`);
}
function warmBlock(b) {
  return pn('blk warm', `<div class="blk-h static"><span class="bt-ic">${I.flame}</span><span><b>Încălzire</b><small>~${b.min} min · dinamic, fără stretching static</small></span></div><ul class="wu">${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`);
}
function mobBlock(sess, day) {
  const m = sess?.mob || {};
  return pn('blk mob', `<div class="blk-h static"><span class="bt-ic">${I.body}</span><span><b>Mobilitate</b><small>8–10 min · revenire: aici își are locul stretchingul static</small></span></div>
    <ul class="mob">${MOB.map((x, i) => `<li><button data-a="mob" data-v="${i}" class="${m[i] ? 'on' : ''}"><i>${I.check}</i>${esc(x)}</button></li>`).join('')}</ul>`);
}

/* ═════════════ CORP (cântărire + pași, în Analiză) ═════════════ */
function bodyPanel() {
  const d = st.daily[today()] || {}; const bt = bodyTrend(st); const kg = latestWeight(st);
  return pn('weigh', `<div class="pn-h">${I.body}<b>Corp & activitate</b><span>cântărire dimineața</span></div><div class="g3">${fld('data-bw="kg"', '', kg ? String(kg) : 'kg', 'kg')}${fld('data-bw="bf"', '', 'Grăsime', '%')}<button class="btn pri" data-a="saveBody">Salvează</button></div>
    ${st.body.length > 1 ? line([...st.body].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-20).map((x) => +x.kg), { w: 320, h: 120, fmt: (v) => v.toFixed(1), min: Math.min(...st.body.map((x) => +x.kg)) - 2 }) : ''}
    ${bt ? `<p class="mut sm">Ritm: <b>${bt.perWeek > 0 ? '+' : ''}${bt.perWeek.toFixed(2)} kg/săpt.</b> (${bt.pctWeek.toFixed(2)}%). Ritmul care păstrează forța: −0,5…−1% pe săptămână.</p>` : ''}
    <div class="g2">${fld('data-steps="1"', '', d.steps ? `${d.steps} pași azi` : 'Pași azi', '', 'numeric')}<span class="mut sm" style="align-self:center">țintă ${(+st.profile.steps || 10000).toLocaleString('ro-RO')}</span></div>`);
}

/* ═════════════ ANALIZĂ ═════════════ */
function viewStats() {
  const mon = mondayOf(new Date()); const weeks = Array.from({ length: 8 }, (_, i) => addDays(mon, -7 * (7 - i)));
  const loads = weeks.map((m) => Math.round(weekLoad(st, m).load)); const cmins = weeks.map((m) => st.sessions.filter((s) => s.done && s.cardio?.done && s.date >= iso(m) && s.date < iso(addDays(m, 7))).reduce((a, s) => a + (+s.cardio.min || 0), 0));
  const rt = readinessTrend(st, 14); const lifts = ['hackSquat', 'bench', 'rdl', 'pullup', 'legPress', 'inclineDb'];
  const L = ui.lift; const hist = st.sessions.filter((s) => s.ex?.[L]?.sets?.some((x) => x.done)).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-12);
  const e1s = hist.map((s) => Math.round(Math.max(...s.ex[L].sets.filter((x) => x.done).map((x) => e1rm(+x.w, +x.r, x.rir === '' ? 1 : +x.rir || 0)))));
  const vol = weekVolume(st, addDays(mon, -7)); const volNow = weekVolume(st, mon); const wl = weekLoad(st, mon);
  const tons = weeks.map((m) => tonnage(st, m)); const dist = intensityDist(st); const rel = relStrength(e1s.at(-1), latestWeight(st));
  return `${head('Analiză', 'Datele tale, citite de antrenor')}
  ${bodyPanel()}
  ${pn('an', `<div class="pn-h">${I.heart}<b>Pregătire · 14 zile</b></div>${line(rt.map((x) => x.r), { w: 320, h: 140, max: 100, labels: rt.map((x, i) => (i % 3 === 0 ? parseIso(x.d).getDate() : '')), band: [70, 100] })}<p class="mut sm">Banda = zona verde (≥ 70). Sub 50, antrenorul transformă ziua în recuperare.</p>`)}
  ${pn('an', `<div class="pn-h">${I.bolt}<b>Încărcare săptămânală</b><span>RPE × minute</span></div>${bars(loads, { labels: weeks.map((m) => `${m.getDate()} ${MONTHS[m.getMonth()]}`), hi: 7 })}<div class="kv"><div><small>Monotonie</small><b>${wl.monotony || '—'}</b></div><div><small>Strain</small><b>${wl.strain || '—'}</b></div><div><small>Minute</small><b>${wl.minutes}</b></div></div><p class="mut sm">Monotonia peste 2 înseamnă zile prea asemănătoare: alternează greu și ușor.</p>`)}
  ${pn('an', `<div class="pn-h">${I.dumb}<b>Forță · e1RM</b></div><div class="chips">${lifts.map((id) => `<button data-a="lift" data-v="${id}" aria-pressed="${id === L}">${esc(EX[id].name.split(' (')[0])}</button>`).join('')}</div>${line(e1s, { w: 320, h: 140, labels: hist.map((s) => parseIso(s.date).getDate()), fmt: (v) => `${v}` })}<p class="mut sm">e1RM = greutatea pe care ai putea-o ridica o dată, estimată din serii, repetări și RIR (Epley).</p>`)}
  ${pn('an', `<div class="pn-h">${I.body}<b>Volum pe grupă</b><span>serii/săptămână</span></div><div class="vol">${Object.keys(MUSCLES).map((m) => { const v = Math.round(volNow[m] * 10) / 10, pv = Math.round(vol[m] * 10) / 10; const L2 = LANDMARKS[m]; const max = L2.mrv * 1.15; return `<div class="vr"><span>${MUSCLES[m]}</span><div class="vt"><i class="vb" style="left:${(L2.mev / max) * 100}%;width:${((L2.mrv - L2.mev) / max) * 100}%"></i><u style="width:${Math.min(100, (v / max) * 100)}%"></u><s style="left:${Math.min(100, (pv / max) * 100)}%"></s></div><b>${v}</b></div>`; }).join('')}</div><p class="mut sm">Banda mov = între volumul minim eficient și maximul recuperabil. Bara = săptămâna asta, linia = săptămâna trecută.</p>`)}
  ${pn('an', `<div class="pn-h">${I.dumb}<b>Tonaj săptămânal</b><span>kg × repetări</span></div>${bars(tons, { labels: weeks.map((m) => `${m.getDate()} ${MONTHS[m.getMonth()]}`), hi: 7 })}<div class="kv"><div><small>Săpt. asta</small><b>${tons[7].toLocaleString('ro-RO')}</b></div><div><small>Forță relativă</small><b>${rel || '—'}</b></div><div><small>e1RM ${esc(EX[L].name.split(' (')[0])}</small><b>${e1s.at(-1) || '—'}</b></div></div><p class="mut sm">Forța relativă = e1RM × greutate<sup>−0,67</sup> (alometric): arată dacă devii mai puternic raportat la corp, chiar dacă slăbești.</p>`)}
  ${pn('an', `<div class="pn-h">${I.heart}<b>Minute de cardio</b></div>${bars(cmins, { labels: weeks.map((m) => `${m.getDate()}`), hi: 7, color: '#6366F1' })}<div class="dist"><i style="width:${dist.pct ?? 0}%"></i></div><div class="kv"><div><small>Ușor (4 săpt.)</small><b>${dist.pct == null ? '—' : dist.pct + '%'}</b></div><div><small>Ușor</small><b>${dist.easy} min</b></div><div><small>Greu</small><b>${dist.hard} min</b></div></div><p class="mut sm">Ținta: ~80% ușor. Zilele ușoare chiar ușoare lasă energie pentru forță și hipertrofie.</p>`)}`;
}

/* ═════════════ MAI MULT ═════════════ */
function viewMore() {
  const sub = ui.more;
  if (sub === 'coach') return viewCoach(); if (sub === 'plan') return viewPlanMacro(); if (sub === 'lib') return viewLib(); if (sub === 'profile') return `${head('Profil')}${profileForm(false)}`; if (sub === 'data') return viewData();
  const item = (v, ic, t, s) => `<button class="mi" data-a="more" data-v="${v}"><span class="mi-ic">${I[ic]}</span><span><b>${t}</b><small>${s}</small></span>${I.chev}</button>`;
  return `${head('Mai mult')}
  <div class="menu">${item('coach', 'brain', 'Antrenorul', 'Sfaturi, raportul săptămânii, drumul tău')}${item('lib', 'book', 'Biblioteca', 'Principiile și sursele din care învață antrenorul')}${item('profile', 'user', 'Profil', 'Date, obiective, zile de antrenament')}${item('data', 'save', 'Date', 'Backup, import, resetare')}</div>
  <p class="disc">VANTOR e un instrument de antrenament, nu un dispozitiv medical. La dureri în piept, amețeală, dureri articulare care cresc sau boală, oprește efortul și consultă un medic.</p>`;
}
const back = (t, s = '') => `<header class="phead sub"><button class="hexbtn" data-a="more" data-v="" aria-label="Înapoi">${I.left}</button><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div></header>`;
function viewCoach() {
  const ins = insights(st); const mon = mondayOf(new Date()); const R = weekReport(st, addDays(mon, -7)); const Rn = weekReport(st, mon); const road = roadmap(st);
  const refs = (r) => r.map((k) => (REFS[k]?.u ? `<a href="${REFS[k].u}" target="_blank" rel="noopener">${esc(REFS[k].t.split('.')[0])}</a>` : `<span>${esc(REFS[k]?.t.split(' — ')[0] || k)}</span>`)).join(' · ');
  return `${back('Antrenorul', 'Citește fiecare serie, puls și check-in')}
  <h3 class="sec">Ce văd acum</h3>${ins.map((x) => pn(`ins ${x.tone}`, `<b>${esc(x.t)}</b><p>${esc(x.s)}</p><small class="refs">${refs(x.r)}</small>${x.act === 'checkin' ? '<button class="btn sm" data-a="goCheck">Fă check-in-ul</button>' : x.act === 'deload' ? '<button class="btn sm" data-a="deloadNow">Descarcă săptămâna asta</button>' : ''}`)).join('')}
  <h3 class="sec">Raportul blocului</h3>${[blockReport(st), blockReport(st, today(), true)].filter((B, k) => B && (k === 0 || B.done)).map((B, k) => pn('rep', `<small class="eyebrow">${k ? 'Blocul anterior' : 'Blocul curent'} · ${esc(PHASES[B.phase].name)} · ${fmtDate(B.from)} – ${fmtDate(B.to)}</small><div class="kv"><div><small>Sesiuni</small><b>${B.done}/${B.planned}</b></div><div><small>Serii</small><b>${B.sets}</b></div><div><small>Cardio ușor</small><b>${B.easyPct == null ? '—' : B.easyPct + '%'}</b></div></div>${Object.keys(B.lifts).length ? `<ul class="bl">${Object.entries(B.lifts).map(([id, v]) => `<li><span>${esc(EX[id].name.split(' (')[0])}</span><b>${v.a} → ${v.b}</b><em class="${v.pct >= 0 ? 'ok' : 'bad'}">${v.pct >= 0 ? '+' : ''}${v.pct}%</em></li>`).join('')}</ul>` : ''}${B.kg != null ? `<p class="mut sm">Greutate: ${B.kg > 0 ? '+' : ''}${B.kg} kg în bloc.</p>` : ''}<p>${esc(B.verdict)}</p>`)).join('')}
  <h3 class="sec">Raportul săptămânii</h3>${pn('rep', `<div class="kv"><div><small>Săpt. trecută</small><b>${R.done}/${R.planned}</b></div><div><small>Încărcare</small><b>${Math.round(R.load)}</b></div><div><small>Cardio</small><b>${R.cardioMin} min</b></div></div><div class="kv"><div><small>Săpt. asta</small><b>${Rn.done}/${Rn.planned}</b></div><div><small>Încărcare</small><b>${Math.round(Rn.load)}</b></div><div><small>Recorduri</small><b>${Rn.prs.length}</b></div></div>${R.prs.length ? `<p class="mut sm">Recorduri săptămâna trecută: ${R.prs.map((id) => esc(EX[id].name)).join(', ')}.</p>` : ''}`)}
  <h3 class="sec">Drumul tău</h3><ol class="road">${road.map((x) => `<li class="${x.now ? 'now' : ''} ${x.goal ? 'rgoal' : ''}"><i></i><div><b>${esc(x.name)}</b><small>${x.goal ? esc(x.s) : `${x.weeks} săptămâni · de la ${fmtDate(x.from)} · ${esc(x.aim || '')}`}</small></div></li>`).join('')}</ol>`;
}
function viewPlanMacro(tab = false) {
  const w = weekInfo(st.profile); const M = w.macro; const wp = weekPlan(st, today());
  const h = (x) => (x.phase === 'peak' ? 0.45 : x.deload ? 0.42 : x.phase === 'aa' ? 0.5 + x.mw * 0.06 : x.phase === 'hyp' ? 0.6 + x.mw * 0.07 : 0.8 + x.mw * 0.05);
  return `${(tab ? head : back)('Planul', `Ciclul ${w.cycle + 1} · săptămâna ${w.idx + 1} din ${w.total}`)}
  ${pn('macro', `<div class="pn-h">${I.map}<b>Macrociclu · încărcare planificată</b></div><div class="mc">${M.weeks.map((x, i) => `<i class="${i === w.idx ? 'now' : ''} ${x.deload ? 'dl' : ''}" style="--h:${h(x)};--c:${PHASES[x.phase].color}" title="Săpt. ${i + 1}"></i>`).join('')}</div>
    <div class="phs">${Object.entries(PHASES).map(([k, p]) => { const n = M.weeks.filter((x) => x.phase === k).length; return `<div class="${w.phase === k ? 'on' : ''}" style="--c:${p.color};flex:${n}"><b>${p.short}</b><small>${n} săpt.</small></div>`; }).join('')}</div>`)}
  ${pn('phnow', `<small class="eyebrow">Faza curentă</small><h2>${PHASES[w.phase].name}</h2><p class="mut">${PHASES[w.phase].goal}.${w.deload ? ' Săptămână de descărcare și teste: jumătate din serii, testul de prag, cântărire.' : ` Săptămâna ${w.mw} din ${w.mlen} a blocului · compuși la RIR ${rirFor(w, 'main', isBeginner(st.profile))}, accesorii la RIR ${rirFor(w, 'acc')}.`}</p>`)}
  <h3 class="sec">Săptămâna asta</h3><div class="wl">${wp.map((d) => `<button data-a="day" data-v="${d.date}" class="${d.date === today() ? 'today' : ''} ${d.rest ? 'off' : ''}"><small>${DAYS_RO[parseIso(d.date).getDay()].slice(0, 3)} ${parseIso(d.date).getDate()}</small><b>${esc(d.title)}</b><em>${d.min ? `${d.min} min` : ''}</em>${I.chev}</button>`).join('')}</div>
  ${pn('how', `<b>Cum e construit</b><p class="mut sm">Prioritatea ta: 1) hipertrofie, 2) forță, 3) cardio. Forța ocupă cele mai multe zile: fiecare mușchi de 2 ori pe săptămână, zi grea (A) la începutul săptămânii și zi de volum (B) după. În hipertrofie seriile pornesc de la minimul eficient la fiecare bloc și urcă doar când te recuperezi, RIR coboară de la 4 la 1, apoi descărcare cu teste. Exercițiile rămân aceleași tot blocul, ca să vezi progresul. Cardio-ul e doza minimă eficientă: ~80% ușor, fără impact peste 125 kg, cu bicicleta după picioare. Detaliile și sursele sunt în Bibliotecă.</p>`)}`;
}
function viewLib() {
  return `${back('Biblioteca', 'Din ce învață antrenorul')}
  ${PRINCIPLES.map((p) => pn('lib', `<b>${esc(p.t)}</b><p>${esc(p.s)}</p><p class="apply"><span>În aplicație:</span> ${esc(p.a)}</p><small class="refs">${p.r.map((k) => (REFS[k].u ? `<a href="${REFS[k].u}" target="_blank" rel="noopener">${esc(REFS[k].t)}</a>` : esc(REFS[k].t))).join('<br>')}</small>`)).join('')}
  <h3 class="sec">Surse</h3>${pn('lib', `<p class="mut sm">Meta-analize și studii din PubMed / Google Scholar (Sports Medicine, BJSM, IJSPP, JSCR, SCJ, MSSE, J Sports Sci) și cărțile: <i>Essentials of Strength Training and Conditioning</i> (NSCA), <i>Periodization</i> (Bompa & Haff), <i>Scientific Principles of Hypertrophy Training</i> (Renaissance Periodization), <i>The Science of Running</i> (Magness). Rezumatele sunt scrise de mine, nu sunt citate din surse.</p>`)}`;
}
function viewData() {
  return `${back('Date', 'Totul stă doar pe acest telefon')}
  ${pn('dat', `<button class="btn wide" data-a="export">${I.save} Exportă backup (.json)</button><label class="btn wide mt">Importă backup<input type="file" accept=".json,application/json" data-a="import" hidden></label><button class="btn danger wide mt" data-a="reset">Șterge toate datele</button>`)}`;
}

/* ═════════════ PROFIL / ONBOARDING ═════════════ */
function profileForm(first) {
  const p = ui.pf || (st.profile ? { ...st.profile, eventName: st.profile.event?.name || '', eventDate: st.profile.event?.date || '' } : { days: 5, sex: 'm', start: iso(mondayOf(addDays(new Date(), 6))) });
  const f = (k, l, t = 'text', ph = '', mode = 'decimal') => `<label class="pf"><span>${l}</span><input data-p="${k}" type="${t}" value="${esc(p[k] ?? '')}" placeholder="${ph}" inputmode="${t === 'date' ? '' : mode}"></label>`;
  return pn('pform', `<div class="g2">${f('name', 'Nume', 'text', 'Atlet', 'text')}${f('age', 'Vârstă', 'text', '23', 'numeric')}</div>
    <div class="cq"><div class="cq-l"><b>Sex</b></div><div class="seg3 two">${[['m', 'Masculin'], ['f', 'Feminin']].map(([k, l]) => `<button data-a="pSex" data-v="${k}" aria-pressed="${p.sex === k}">${l}</button>`).join('')}</div></div>
    <div class="g3">${f('height', 'Înălțime (cm)', 'text', '185', 'numeric')}${f('weight', 'Greutate (kg)')}${f('bf', 'Grăsime %', 'text', 'opțional')}</div>
    <div class="g3">${f('targetWeight', 'Greutate țintă', 'text', 'kg')}${f('hrRest', 'Puls repaus', 'text', '60', 'numeric')}${f('hrMax', 'Puls maxim', 'text', 'din test', 'numeric')}</div>
    <div class="g2">${f('trainingYears', 'Ani de sală', 'text', '0', 'decimal')}${f('lthr', 'Puls la prag (LTHR)', 'text', 'din test', 'numeric')}</div>
    <div class="cq"><div class="cq-l"><b>Zile de antrenament pe săptămână</b></div><div class="seg3">${[4, 5, 6].map((d) => `<button data-a="pDays" data-v="${d}" aria-pressed="${+p.days === d}">${d}</button>`).join('')}</div></div>
    <label class="tgl"><span>Genunchi sensibili (evit exercițiile care îi încarcă mult)</span><input type="checkbox" data-pk="knees" ${p.knees ? 'checked' : ''}><i></i></label>
    <div class="g2">${f('start', 'Începutul ciclului', 'date')}${f('steps', 'Țintă pași/zi', 'text', '10000', 'numeric')}</div>
    <div class="g2">${f('eventName', 'Concurs (opțional)', 'text', 'ex. HYROX', 'text')}${f('eventDate', 'Data concursului', 'date')}</div>
    <button class="btn pri wide" data-a="saveProfile">${first ? 'Construiește-mi planul' : 'Salvează'}</button>`);
}
function onboarding() {
  return `<section class="onb"><img class="onb-img" src="assets/hero.webp" alt=""><div class="onb-in"><div class="brand big">${LOGO}<b>VANTOR</b><small>Engineer your limits</small></div>
    <h2>Antrenorul tău pentru forță + anduranță</h2><p class="mut">Periodizare pe faze, volum reglat după recuperare, cardio în zone de puls și un antrenor care învață din fiecare serie, check-in și cântărire.</p></div></section>
    ${profileForm(true)}<p class="disc">Datele stau doar pe acest telefon. VANTOR nu e un dispozitiv medical.</p>`;
}

/* ═════════════ acțiuni ═════════════ */
function getSess(date = ui.day || today()) { let s = st.sessions.find((x) => x.date === date); if (!s) { s = { id: Math.random().toString(36).slice(2, 9), date, ex: {}, cardio: {}, mob: {}, started: Date.now(), done: false }; st.sessions.push(s); } return s; }
function sheet(html) { const o = document.getElementById('overlay'); o.innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog"><button class="sheet-x" data-a="closeSheet" aria-label="Închide">${I.x}</button>${html}</div>`; requestAnimationFrame(() => o.classList.add('open')); }
function closeSheet() { const o = document.getElementById('overlay'); o.classList.remove('open'); setTimeout(() => { if (!o.classList.contains('open')) o.innerHTML = ''; }, 250); }
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2400); }
const readField = (el) => { const v = el.value.trim().replace(',', '.'); return v === '' ? '' : isNaN(+v) ? v : +v; };

const A = {
  tab: (el) => { ui.tab = el.dataset.v; if (ui.tab !== 'more') ui.more = null; if (ui.tab === 'train') ui.day = ui.day || today(); render(); scrollTo(0, 0); },
  more: (el) => { ui.tab = 'more'; ui.more = el.dataset.v || null; render(); scrollTo(0, 0); },
  openCoach: () => { ui.tab = 'more'; ui.more = 'coach'; render(); scrollTo(0, 0); },
  goCheck: () => { ui.tab = 'train'; ui.day = today(); ui.skipCheck[today()] = false; render(); scrollTo(0, 0); },
  day: (el) => { ui.day = el.dataset.v; ui.tab = 'train'; ui.more = null; render(); scrollTo(0, 0); },
  fold: (el) => { const k = el.dataset.v; ui.open.has(k) ? ui.open.delete(k) : ui.open.add(k); render(true); },
  cue: (el) => { const k = 'cue' + el.dataset.v; ui.open.has(k) ? ui.open.delete(k) : ui.open.add(k); render(true); },
  alt: (el) => { const k = 'cue' + el.dataset.v; ui.open.add(k); render(true); },
  cq: (el) => { ui.cq[el.dataset.k] = +el.dataset.v; render(true); },
  cqIll: (el) => { ui.cq.ill = el.dataset.v; render(true); },
  skipCheck: () => { ui.skipCheck[today()] = true; render(true); },
  saveCheck: () => {
    const q = ui.cq; document.querySelectorAll('[data-c]').forEach((i) => { q[i.dataset.c] = i.type === 'checkbox' ? i.checked : readField(i); });
    st.checkins = st.checkins.filter((c) => c.date !== today()); st.checkins.push({ date: today(), sleep: q.sleep, energy: q.energy, mood: q.mood, will: q.will, sore: q.sore, stress: q.stress, ill: q.ill, pain: !!q.pain, sleepH: +q.sleepH || null, rhr: +q.rhr || null, hrv: +q.hrv || null });
    st.xp += 15; persist(); const r = readiness(st); ui.cq = null; render(true);
    sheet(`<div class="res ${r.zone}">${ring(r.score / 100, { size: 140, inner: `<b>${r.score}%</b><small>${{ green: 'OPTIM', amber: 'MEDIU', red: 'SCĂZUT' }[r.zone]}</small>` })}<h2>Pregătire ${r.score}/100</h2><p>${esc(r.verdict)}</p>${r.notes.length ? `<ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}<button class="btn pri wide" data-a="closeSheet">Am înțeles</button></div>`);
  },
  setDone: (el) => {
    unlockAudio(); const s = getSess(); const id = el.dataset.ex, i = +el.dataset.i; const e = (s.ex[id] ||= { sets: [] });
    const row = el.closest('.set'); const vals = {}; row.querySelectorAll('input[data-s]').forEach((inp) => { const k = inp.dataset.s.split(':')[2]; vals[k] = inp.value.trim() === '' ? inp.placeholder : inp.value.trim(); });
    const pick = (v) => { const m = String(v).replace(',', '.').match(/[\d.]+/g); return m ? +m[m.length - 1] : ''; };
    const set = (e.sets[i] ||= {}); const was = set.done;
    set.w = row.querySelector('[data-s$=":w"]') ? pick(vals.w) : 0; set.r = pick(vals.r); set.rir = pick(vals.rir); set.done = !was; persist(); render(true);
    if (!was) startRest(+el.closest('.ex').dataset.rest || 90, 'Pauză');
  },
  addSet: (el) => { const s = getSess(); const e = (s.ex[el.dataset.v] ||= { sets: [] }); const plan = dayPlan(st, s.date, s.date === today() ? readiness(st) : null); const it = plan.blocks.flatMap((b) => b.items || []).find((x) => x.exId === el.dataset.v); while (e.sets.length < (it?.sets || 0)) e.sets.push({}); e.sets.push({}); persist(); render(true); },
  cAll: (el) => { const s = getSess(); s.cardio.all = el.dataset.v === 'yes'; persist(); render(true); },
  cDone: () => {
    const s = getSess(); document.querySelectorAll('[data-k]').forEach((i) => { s.cardio[i.dataset.k] = readField(i); });
    const plan = dayPlan(st, s.date, s.date === today() ? readiness(st) : null); const b = plan.blocks.find((x) => x.type === 'cardio');
    s.cardio.min = +s.cardio.min || b?.min; s.cardio.kind = b?.kind; s.cardio.done = !s.cardio.done; persist(); render(true);
  },
  cTimer: () => {
    const s = getSess(); const plan = dayPlan(st, s.date, s.date === today() ? readiness(st) : null); const b = plan.blocks.find((x) => x.type === 'cardio'); if (!b) return;
    const ph = b.phases || (b.reps ? [{ name: 'Încălzire', sec: 600, kind: 'warm' }, ...Array.from({ length: b.reps }, (_, i) => [{ name: `Repetarea ${i + 1} · ${b.hr[0]}–${b.hr[1]} bpm`, sec: b.work * 60, kind: 'work' }, ...(i < b.reps - 1 ? [{ name: 'Ușor', sec: b.rest * 60, kind: 'easy' }] : [])]).flat(), { name: 'Revenire', sec: 480, kind: 'cool' }] : [{ name: `Zona ${b.kind === 'recovery' ? '1' : '2'} · ${b.hr[0]}–${b.hr[1]} bpm`, sec: b.min * 60, kind: 'work' }]);
    runPhases(ph, b.title, () => { s.cardio.min = b.min; s.cardio.kind = b.kind; s.cardio.done = true; persist(); render(true); toast('Cardio bifat'); });
  },
  mob: (el) => { const s = getSess(); s.mob[el.dataset.v] = !s.mob[el.dataset.v]; persist(); render(true); },
  finish: () => {
    const s = getSess(); const el = s.started ? Math.round((Date.now() - s.started) / 60000) : 0; const plan = dayPlan(st, s.date);
    ui.fin = { rpe: 7, sore: 1, min: el > 15 && el < 240 ? el : plan.min };
    const draw = () => sheet(`<h2>Finalizează sesiunea</h2><p class="mut">Cât de grea a fost toată sesiunea? (RPE 1–10)</p><div class="seg10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button data-a="finRpe" data-v="${v}" aria-pressed="${ui.fin.rpe === v}">${v}</button>`).join('')}</div>
      <p class="mut">Febra musculară de la antrenamentul anterior pentru aceleași grupe</p><div class="seg4">${[['0', 'Deloc'], ['1', 'Ușoară'], ['2', 'Fix la timp'], ['3', 'Încă doare']].map(([v, l]) => `<button data-a="finSore" data-v="${v}" aria-pressed="${ui.fin.sore === +v}">${l}</button>`).join('')}</div>
      <label class="pf"><span>Durată (minute)</span><input data-fin="min" value="${ui.fin.min}" inputmode="numeric"></label><label class="pf"><span>Notițe (opțional)</span><input data-fin="notes" value="" inputmode="text"></label>
      <button class="btn pri wide" data-a="finSave">Salvează sesiunea</button>`);
    ui.finDraw = draw; draw();
  },
  finRpe: (el) => { ui.fin.rpe = +el.dataset.v; ui.fin.min = +document.querySelector('[data-fin=min]')?.value || ui.fin.min; ui.finDraw(); },
  finSore: (el) => { ui.fin.sore = +el.dataset.v; ui.fin.min = +document.querySelector('[data-fin=min]')?.value || ui.fin.min; ui.finDraw(); },
  finSave: () => {
    const s = getSess(); s.rpe = ui.fin.rpe; s.sore = ui.fin.sore; s.min = +document.querySelector('[data-fin=min]').value || ui.fin.min; s.notes = document.querySelector('[data-fin=notes]').value;
    const lvBefore = levelOf(st.xp).level; const adj = afterSession(st, s); s.done = true; s.xp = sessionXp(s); st.xp += s.xp; persist(); stopRest();
    const lv = levelOf(st.xp); render(true); beep(880, 0.18, 2);
    sheet(`<div class="res green"><div class="xpburst">+${s.xp} XP</div>${lv.level > lvBefore ? `<h2>Nivelul ${lv.level}!</h2>` : '<h2>Sesiune salvată</h2>'}<p>Încărcare: ${s.rpe} × ${s.min} min = <b>${s.rpe * s.min}</b> unități.</p>
      ${adj.length ? `<h3 class="sec">Antrenorul ajustează</h3><ul>${adj.map((a) => a.lthr ? `<li><b>Prag nou: ${a.lthr} bpm</b>: zonele de puls sunt recalculate din testul tău.</li>` : `<li><b>${esc(EX[a.id].name)}</b>: ${a.delta > 0 ? '+1 serie data viitoare (te recuperezi bine)' : '−1 serie (performanța a scăzut, recuperare la limită)'}</li>`).join('')}</ul>` : '<p class="mut">Seriile rămân la fel. Greutățile de data viitoare se recalculează din ce ai ridicat azi.</p>'}
      <button class="btn pri wide" data-a="closeSheet">Gata</button></div>`);
  },
  reopen: () => { const s = getSess(); s.done = false; st.xp = Math.max(0, st.xp - (s.xp || 0)); s.xp = 0; persist(); render(true); },
  saveBody: () => { const kg = +readField(document.querySelector('[data-bw=kg]')); const bf = +readField(document.querySelector('[data-bw=bf]')); if (!kg) { toast('Scrie greutatea'); return; } st.body = st.body.filter((b) => b.date !== today()); st.body.push({ date: today(), kg, bf: bf || null }); st.xp += 5; persist(); render(true); toast('Greutate salvată'); },
  lift: (el) => { ui.lift = el.dataset.v; render(true); },
  pSex: (el) => { keepProfile(); ui.pf.sex = el.dataset.v; render(true); },
  pDays: (el) => { keepProfile(); ui.pf.days = +el.dataset.v; render(true); },
  saveProfile: () => {
    keepProfile(); const p = ui.pf; if (!p.age || !p.weight || !p.height) { toast('Completează vârsta, înălțimea și greutatea'); return; }
    const first = !st.profile; st.profile = { ...p, event: p.eventDate ? { name: p.eventName || 'Concurs', date: p.eventDate } : null };
    if (first) { st.body.push({ date: today(), kg: +p.weight, bf: +p.bf || null }); st.xp = 50; }
    ui.pf = null; persist(); ui.tab = 'home'; ui.more = null; render(); scrollTo(0, 0); toast(first ? 'Planul tău e gata' : 'Profil salvat');
  },
  deloadNow: () => { st.deloadWeek = iso(mondayOf(new Date())); persist(); render(true); toast('Săptămâna asta e de descărcare'); },
  closeSheet: () => closeSheet(),
  restAdd: () => restAdd(30), restStop: () => stopRest(),
  tmClose: () => timer.cur?.close(false), tmPause: () => timer.cur?.pause(), tmSkip: () => timer.cur?.skip(),
  export: () => { const b = new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `vantor-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); },
  reset: () => sheet(`<h2>Ștergi tot?</h2><p class="mut">Profilul, sesiunile, check-in-urile și cântăririle se șterg definitiv de pe telefon. Fă un backup înainte.</p><button class="btn danger wide" data-a="resetYes">Da, șterge tot</button>`),
  resetYes: () => { st = blank(); persist(); closeSheet(); ui.tab = 'home'; ui.more = null; render(); },
};
function keepProfile() {
  ui.pf ||= { ...(st.profile || { days: 5, sex: 'm', start: iso(mondayOf(addDays(new Date(), 6))) }), eventName: st.profile?.event?.name || '', eventDate: st.profile?.event?.date || '' };
  document.querySelectorAll('[data-p]').forEach((i) => { ui.pf[i.dataset.p] = i.type === 'date' ? i.value : readField(i); });
  document.querySelectorAll('[data-pk]').forEach((i) => { ui.pf[i.dataset.pk] = i.checked; });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el || el.tagName === 'INPUT') return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.a === 'import' && el.files?.[0]) { el.files[0].text().then((t) => { try { const d = JSON.parse(t); if (!d.v) throw 0; st = migrate(d); persist(); render(); toast('Backup importat'); } catch { toast('Fișier invalid'); } }); return; }
  if (el.dataset.k) { const s = getSess(); s.cardio[el.dataset.k] = readField(el); persist(); }
  if (el.dataset.s) { const [id, i, k] = el.dataset.s.split(':'); const s = getSess(); const e2 = (s.ex[id] ||= { sets: [] }); (e2.sets[+i] ||= {})[k] = readField(el); persist(); }
  if (el.dataset.steps) { const d = (st.daily[today()] ||= {}); d.steps = +readField(el) || 0; persist(); render(true); }
});

window.__vantor = { get st() { return st; } };
if (st.profile && !st.seen.v1) { st.seen.v1 = Date.now(); persist(); }
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
void weekPlan; void macro; void effWeek; void zones; void MODE_LABEL; void bestE1; void daysBetween;
