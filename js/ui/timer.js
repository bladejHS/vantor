// Cronometre: pauza dintre serii (bară jos) și intervalele de cardio (ecran întreg), cu semnal sonor și vibrație.
let ctx = null;
export function unlockAudio() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* */ } }
export function beep(freq = 880, dur = 0.16, n = 1) {
  try {
    unlockAudio(); if (!ctx) return;
    for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq; o.type = 'sine'; const t = ctx.currentTime + i * 0.22;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02); }
  } catch { /* */ }
  try { navigator.vibrate?.(n > 1 ? [120, 80, 120] : 120); } catch { /* */ }
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.round(s % 60))).padStart(2, '0')}`;

let rest = null;
export function startRest(sec, label = 'Pauză') {
  stopRest(); const el = document.createElement('div'); el.className = 'rest'; document.body.appendChild(el);
  const end = Date.now() + sec * 1000; const total = sec;
  const tick = () => { const left = (end - Date.now()) / 1000; if (left <= 0) { beep(988, 0.2, 2); stopRest(); return; }
    el.innerHTML = `<div class="rest-bar" style="--p:${1 - left / total}"></div><span>${label}</span><b>${fmt(left)}</b><button data-a="restAdd">+30 s</button><button data-a="restStop">Gata</button>`; };
  rest = { el, iv: setInterval(tick, 250), add: (s) => { stopRest(); startRest(Math.max(5, (end - Date.now()) / 1000 + s), label); } }; tick();
}
export function stopRest() { if (!rest) return; clearInterval(rest.iv); rest.el.remove(); rest = null; }
export const restAdd = (s) => rest?.add(s);

/** Faze: [{ name, sec, kind: 'warm'|'work'|'rest'|'cool' }] */
export function runPhases(phases, title, onDone) {
  unlockAudio(); const ov = document.createElement('div'); ov.className = 'timer'; document.body.appendChild(ov);
  let i = 0, t0 = Date.now(), paused = 0, pAt = null; const total = phases.reduce((a, p) => a + p.sec, 0);
  const done = () => phases.slice(0, i).reduce((a, p) => a + p.sec, 0);
  const draw = () => {
    if (pAt) return; const p = phases[i]; const el = (Date.now() - t0 - paused) / 1000; const left = p.sec - el;
    if (left <= 0) { i++; t0 = Date.now(); paused = 0; if (i >= phases.length) { beep(660, 0.3, 3); close(true); return; } beep(phases[i].kind === 'work' ? 1046 : 660, 0.2, phases[i].kind === 'work' ? 2 : 1); return; }
    const prog = (done() + el) / total;
    ov.innerHTML = `<div class="tm-top"><span>${title}</span><button data-a="tmClose" aria-label="Închide">✕</button></div>
      <div class="tm-k ${p.kind}">${p.name}</div><div class="tm-t">${fmt(left)}</div><div class="tm-n">${i + 1} / ${phases.length}${phases[i + 1] ? ` · urmează: ${phases[i + 1].name}` : ''}</div>
      <div class="tm-bar"><i style="width:${prog * 100}%"></i></div>
      <div class="tm-btns"><button data-a="tmPause">${pAt ? 'Continuă' : 'Pauză'}</button><button data-a="tmSkip">Sari faza</button></div>`;
  };
  const iv = setInterval(draw, 250); draw();
  const close = (fin) => { clearInterval(iv); ov.remove(); timer.cur = null; if (fin) onDone?.(); };
  timer.cur = { close, pause: () => { if (pAt) { paused += Date.now() - pAt; pAt = null; } else { pAt = Date.now(); ov.querySelector('[data-a=tmPause]').textContent = 'Continuă'; } }, skip: () => { i++; t0 = Date.now(); paused = 0; if (i >= phases.length) close(true); } };
}
export const timer = { cur: null };
