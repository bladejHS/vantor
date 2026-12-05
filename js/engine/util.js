// Utilitare fără DOM (folosite și în teste).
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const mondayOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export const daysBetween = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 864e5);
export const today = () => iso(new Date());
export const uid = () => Math.random().toString(36).slice(2, 10);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export const round = (v, step) => Math.round(v / step) * step;
export const MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const DAYS_RO = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
export const fmtDate = (s) => { const d = parseIso(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const fmtMin = (m) => { m = Math.round(m); const h = Math.floor(m / 60); return h ? `${h}h ${pad(m % 60)}m` : `${m} min`; };
// e1RM (Epley), cu repetările în rezervă adăugate: o serie de 8 cu 2 RIR ≈ 10 repetări posibile
export const e1rm = (w, r, rir = 0) => (w > 0 && r > 0 ? w * (1 + (r + (rir || 0)) / 30) : 0);
export const loadFor = (e1, reps, rir) => e1 / (1 + (reps + rir) / 30);
export const hrMaxFromAge = (age) => Math.round(208 - 0.7 * age);
