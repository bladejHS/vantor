// Starea aplicației: un singur obiect JSON în localStorage. Nimic nu pleacă de pe telefon.
export const KEY = 'vantor:v1';

export const blank = () => ({
  v: 1,
  profile: null, // vezi onboarding: { name, age, sex, height, weight, bf, trainingYears, hrMax, hrRest, days, sessionMin, knees, run5k, start, event: { name, date }, targetWeight, steps, kcal }
  sessions: [],  // { id, date, slot, done, ex: { [exId]: { sets: [{ w, r, rir, done }] } }, cardio: { min, km, hr, rpe, done }, rpe, min, sore, notes }
  checkins: [],  // { date, sleepH, sleep, energy, sore, stress, mood, will, pain, rhr, hrv }
  body: [],      // { date, kg, bf }
  daily: {},     // date → { steps }
  sets: {},      // exId → serii/sesiune ajustate de antrenor (progresia seriilor)
  thrLevel: 0,   // treapta de prag
  mesoId: null,  // mezociclul în care s-au adunat seriile din `sets` (la mezociclu nou, volumul repornește de la minim)
  deloadWeek: null, // luni (ISO) a săptămânii de descărcare forțate de antrenor
  vo2Level: 0,
  xp: 0,
  seen: {},
});

export function migrate(s) {
  const b = blank(); const o = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null); const a = (v) => (Array.isArray(v) ? v : []);
  return { ...b, ...s, profile: o(s.profile), sessions: a(s.sessions), checkins: a(s.checkins), body: a(s.body), daily: o(s.daily) || {}, sets: o(s.sets) || {}, seen: o(s.seen) || {}, xp: +s.xp || 0, thrLevel: +s.thrLevel || 0, vo2Level: +s.vo2Level || 0, mesoId: s.mesoId ?? null, deloadWeek: s.deloadWeek ?? null };
}
export function load(storage = globalThis.localStorage) {
  try { const raw = storage?.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : blank(); } catch { return blank(); }
}
export function save(st, storage = globalThis.localStorage) { try { storage?.setItem(KEY, JSON.stringify(st)); return true; } catch { return false; } }
