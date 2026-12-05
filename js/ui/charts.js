// Grafice SVG mici, fără biblioteci.
let gid = 0;
const nid = () => `g${++gid}`;

/** Linie cu zonă umplută și puncte strălucitoare. vals: număr sau null (lipsă). */
export function line(vals, { w = 320, h = 140, labels = [], max = null, min = 0, fmt = (v) => v, last = true, band = null, color = '#A78BFA' } = {}) {
  const P = { l: 8, r: 10, t: 14, b: labels.length ? 22 : 8 }; const id = nid();
  const nums = vals.filter((v) => v != null); if (!nums.length) return `<div class="empty-ch">Încă nu sunt date.</div>`;
  const hi = max ?? Math.max(...nums, band ? band[1] : -Infinity) * 1.08; const lo = Math.min(min, ...nums);
  const x = (i) => P.l + (i * (w - P.l - P.r)) / Math.max(1, vals.length - 1); const y = (v) => P.t + (1 - (v - lo) / (hi - lo || 1)) * (h - P.t - P.b);
  const pts = vals.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const area = pts.length > 1 ? `${d}L${pts.at(-1)[0]} ${h - P.b}L${pts[0][0]} ${h - P.b}Z` : '';
  const lp = pts.at(-1); const lv = nums.at(-1);
  return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>
    <filter id="${id}f"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
    ${[0.25, 0.5, 0.75].map((k) => `<line x1="${P.l}" x2="${w - P.r}" y1="${P.t + k * (h - P.t - P.b)}" y2="${P.t + k * (h - P.t - P.b)}" class="gl"/>`).join('')}
    ${band ? `<rect x="${P.l}" width="${w - P.l - P.r}" y="${y(band[1])}" height="${Math.max(1, y(band[0]) - y(band[1]))}" class="band"/>` : ''}
    ${area ? `<path d="${area}" fill="url(#${id})"/>` : ''}
    ${pts.length > 1 ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" opacity=".35" filter="url(#${id}f)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" class="ln"/>` : ''}
    ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#fff" stroke="${color}" stroke-width="2"/>`).join('')}
    ${last && lp ? `<g transform="translate(${Math.min(lp[0], w - 30)} ${Math.max(lp[1] - 16, 10)})"><rect x="-24" y="-12" width="48" height="18" rx="4" class="tip"/><text x="0" y="1" text-anchor="middle" class="tipt">${fmt(lv)}</text></g>` : ''}
    ${labels.map((l, i) => `<text x="${x(i)}" y="${h - 5}" text-anchor="middle" class="ax">${l}</text>`).join('')}
  </svg>`;
}

/** Bare verticale. hi: index evidențiat. */
export function bars(vals, { w = 320, h = 140, labels = [], hi = -1, fmt = (v) => v, color = '#8B5CF6', band = null } = {}) {
  const P = { l: 6, r: 6, t: 16, b: labels.length ? 22 : 6 }; const max = Math.max(1, ...vals, band ? band[1] : 0) * 1.1; const n = vals.length; const bw = (w - P.l - P.r) / n;
  const y = (v) => P.t + (1 - v / max) * (h - P.t - P.b);
  return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img">
    ${band ? `<rect x="${P.l}" width="${w - P.l - P.r}" y="${y(band[1])}" height="${y(band[0]) - y(band[1])}" class="band"/>` : ''}
    ${vals.map((v, i) => `<rect x="${P.l + i * bw + bw * 0.2}" y="${y(v)}" width="${bw * 0.6}" height="${Math.max(0, h - P.b - y(v))}" rx="3" fill="${i === hi ? '#D946EF' : color}" opacity="${i === hi ? 1 : 0.75}" class="bar" style="--i:${i}"/>
      ${v ? `<text x="${P.l + i * bw + bw / 2}" y="${y(v) - 4}" text-anchor="middle" class="bv">${fmt(v)}</text>` : ''}`).join('')}
    ${labels.map((l, i) => `<text x="${P.l + i * bw + bw / 2}" y="${h - 5}" text-anchor="middle" class="ax">${l}</text>`).join('')}
  </svg>`;
}

/** Inel de progres 0–1 cu text în mijloc. */
export function ring(p, { size = 120, stroke = 9, inner = '', color = '#8B5CF6' } = {}) {
  const r = (size - stroke) / 2; const C = 2 * Math.PI * r; const id = nid();
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D946EF"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rt" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="rp" stroke="url(#${id})" stroke-width="${stroke}" stroke-dasharray="${C}" style="--c:${C};--o:${C * (1 - Math.max(0, Math.min(1, p)))}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><div class="ring-in">${inner}</div></div>`;
}

/** Arc de 270° (indicator), ca la „Training readiness”. */
export function gauge(p, { size = 150, stroke = 10 } = {}) {
  const r = (size - stroke) / 2 - 4; const c = size / 2; const a0 = 135, a1 = 405; const ang = (a) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];
  const arc = (from, to) => { const [x0, y0] = ang(from), [x1, y1] = ang(to); return `M${x0} ${y0}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  const end = a0 + (a1 - a0) * Math.max(0.001, Math.min(1, p)); const id = nid();
  return `<svg class="gauge" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#6D28D9"/><stop offset="1" stop-color="#C084FC"/></linearGradient><filter id="${id}f"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <path d="${arc(a0, a1)}" class="gt" stroke-width="${stroke}"/>
    <path d="${arc(a0, end)}" stroke="url(#${id})" stroke-width="${stroke + 4}" fill="none" opacity=".5" filter="url(#${id}f)" stroke-linecap="round"/>
    <path d="${arc(a0, end)}" stroke="url(#${id})" stroke-width="${stroke}" fill="none" stroke-linecap="round" class="gp"/>
    ${Array.from({ length: 28 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 27; const [x0, y0] = [c + (r + 9) * Math.cos((a * Math.PI) / 180), c + (r + 9) * Math.sin((a * Math.PI) / 180)]; const [x1, y1] = [c + (r + 13) * Math.cos((a * Math.PI) / 180), c + (r + 13) * Math.sin((a * Math.PI) / 180)]; return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="tick ${i / 27 <= p ? 'on' : ''}"/>`; }).join('')}
  </svg>`;
}

/** Linie mică fără axe. */
export function spark(vals, { w = 130, h = 34, color = '#A78BFA', fill = true } = {}) {
  const v = vals.filter((x) => x != null); if (v.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}"><path d="M0 ${h / 2}H${w}" stroke="${color}" stroke-opacity=".3" stroke-dasharray="3 4"/></svg>`;
  const hi = Math.max(...v), lo = Math.min(...v); const x = (i) => (i * w) / (v.length - 1); const y = (k) => 3 + (1 - (k - lo) / (hi - lo || 1)) * (h - 6);
  const d = v.map((k, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(k).toFixed(1)}`).join(''); const id = nid();
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".5"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${fill ? `<path d="${d}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/>` : ''}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8"/></svg>`;
}
