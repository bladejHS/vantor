// Exercițiile VANTOR. Fiecare are: mușchii lucrați (pentru volumul pe grupă), tiparul de mișcare, tipul de încărcare,
// cât de mult încarcă genunchiul (knee: 0 mic … 2 mare) și alternative pe același tipar.
// kind: 'bb' bară (pas 2.5 kg) · 'db' gantere (pas 2 kg, kg/mână) · 'mc' aparat/cablu (pas 2.5 kg) · 'bw' greutatea corpului
export const EX = {
  // picioare
  hackSquat: { name: 'Hack Squat', kind: 'mc', pattern: 'squat', muscles: { quads: 1, glutes: 0.5 }, knee: 1, alt: ['legPress', 'beltSquat'], cue: 'Spatele lipit de spătar, coboară controlat 2–3 s până unde genunchii rămân fără durere, împinge prin tot talpa.' },
  legPress: { name: 'Leg Press', kind: 'mc', pattern: 'squat', muscles: { quads: 1, glutes: 0.5 }, knee: 1, alt: ['hackSquat', 'beltSquat'], cue: 'Picioarele la lățimea umerilor, mijlocul platformei. Coborâre controlată, fără să ridici bazinul de pe scaun.' },
  beltSquat: { name: 'Belt Squat', kind: 'mc', pattern: 'squat', muscles: { quads: 1, glutes: 0.5 }, knee: 1, alt: ['legPress'], cue: 'Trunchi vertical, coborâre adâncă controlată; coloana nu e încărcată.' },
  rdl: { name: 'Romanian Deadlift', kind: 'bb', pattern: 'hinge', muscles: { hams: 1, glutes: 0.75, back: 0.25 }, knee: 0, alt: ['dbRdl', 'hipThrust'], cue: 'Genunchii ușor îndoiți și ficși, bara alunecă pe coapse, șoldurile merg în spate până simți ischiogambierii întinși. Spate neutru.' },
  dbRdl: { name: 'Dumbbell RDL', kind: 'db', pattern: 'hinge', muscles: { hams: 1, glutes: 0.75 }, knee: 0, alt: ['rdl'], cue: 'Ganterele aproape de picioare, șoldurile în spate, spate neutru.' },
  hipThrust: { name: 'Hip Thrust', kind: 'bb', pattern: 'hinge', muscles: { glutes: 1, hams: 0.25 }, knee: 0, alt: ['gluteBridge'], cue: 'Omoplații pe bancă, bărbia în piept, împinge prin călcâie și strânge fesierii sus 1 s.' },
  gluteBridge: { name: 'Glute Bridge', kind: 'bb', pattern: 'hinge', muscles: { glutes: 1 }, knee: 0, alt: ['hipThrust'], cue: 'Din culcat, împinge bazinul sus prin călcâie.' },
  legCurl: { name: 'Leg Curl', kind: 'mc', pattern: 'iso', muscles: { hams: 1 }, knee: 0, alt: ['dbRdl'], cue: 'Controlează coborârea 2–3 s, nu ridica bazinul.' },
  legExt: { name: 'Leg Extension', kind: 'mc', pattern: 'iso', muscles: { quads: 1 }, knee: 1, alt: ['legPress'], cue: 'Amplitudine fără durere, pauză 1 s sus, coborâre lentă.' },
  splitSquat: { name: 'Split Squat (sprijinit)', kind: 'db', pattern: 'lunge', muscles: { quads: 0.75, glutes: 0.75 }, knee: 2, alt: ['legPress'], cue: 'Ține-te de un suport, coboară vertical, genunchiul din spate spre sol.' },
  hipAbd: { name: 'Hip Abduction (aparat)', kind: 'mc', pattern: 'iso', muscles: { glutes: 0.75 }, knee: 0, alt: ['cableAbd'], cue: 'Trunchiul ușor aplecat în față, împinge genunchii în afară, pauză 1 s. Fesierul mijlociu ține genunchiul pe linie la mers și alergare.' },
  cableAbd: { name: 'Cable Hip Abduction', kind: 'mc', pattern: 'iso', muscles: { glutes: 0.75 }, knee: 0, alt: ['hipAbd'], cue: 'Piciorul de sprijin ușor îndoit, ridică lateral fără să rotești bazinul.' },
  isoKnee: { name: 'Izometrie cvadriceps (wall sit / Spanish squat)', kind: 'bw', pattern: 'iso', muscles: { quads: 0.25 }, knee: 0, alt: ['legExt'], cue: 'Protocol pentru tendonul rotulian: 5 serii × 4 contracții de 3 s, aproape maximal (~90% din efort), 2 min pauză. Unghi fără durere (de obicei 60–70° la genunchi). Durerea în timpul exercițiului trebuie să rămână ≤ 3/10.', timed: true },
  calf: { name: 'Calf Raise', kind: 'mc', pattern: 'iso', muscles: { calves: 1 }, knee: 0, alt: [], cue: 'Întindere completă jos 1 s, sus pe vârfuri 1 s. Tendonul lui Ahile se întărește pentru alergare.' },
  // împins
  bench: { name: 'Bench Press', kind: 'bb', pattern: 'hpush', muscles: { chest: 1, triceps: 0.5, delts: 0.25 }, knee: 0, alt: ['dbBench', 'machinePress'], cue: 'Omoplații strânși și coborâți, bara atinge pieptul jos, picioarele împing în sol.' },
  dbBench: { name: 'Dumbbell Bench Press', kind: 'db', pattern: 'hpush', muscles: { chest: 1, triceps: 0.5 }, knee: 0, alt: ['bench'], cue: 'Coatele la ~45°, întindere bună jos.' },
  inclineDb: { name: 'Incline Dumbbell Press', kind: 'db', pattern: 'hpush', muscles: { chest: 1, delts: 0.5, triceps: 0.5 }, knee: 0, alt: ['machinePress'], cue: 'Bancă la 30°, coborâre controlată până la nivelul pieptului.' },
  machinePress: { name: 'Chest Press (aparat)', kind: 'mc', pattern: 'hpush', muscles: { chest: 1, triceps: 0.5 }, knee: 0, alt: ['dbBench'], cue: 'Mânerele la nivelul pieptului, împinge fără să desprinzi omoplații.' },
  ohp: { name: 'Seated DB Shoulder Press', kind: 'db', pattern: 'vpush', muscles: { delts: 1, triceps: 0.5 }, knee: 0, alt: ['machineOhp'], cue: 'Spate sprijinit, ganterele coboară la nivelul urechilor.' },
  machineOhp: { name: 'Shoulder Press (aparat)', kind: 'mc', pattern: 'vpush', muscles: { delts: 1, triceps: 0.5 }, knee: 0, alt: ['ohp'], cue: 'Împinge vertical, fără să arcuiești spatele.' },
  latRaise: { name: 'Lateral Raise', kind: 'db', pattern: 'iso', muscles: { delts: 1 }, knee: 0, alt: ['cableLat'], cue: 'Ridică din cot, ușor în fața corpului, până la umăr.' },
  cableLat: { name: 'Cable Lateral Raise', kind: 'mc', pattern: 'iso', muscles: { delts: 1 }, knee: 0, alt: ['latRaise'], cue: 'Cablul din spatele corpului, tensiune constantă.' },
  triPush: { name: 'Triceps Pushdown', kind: 'mc', pattern: 'iso', muscles: { triceps: 1 }, knee: 0, alt: ['ohTri'], cue: 'Coatele lipite de corp, extensie completă.' },
  ohTri: { name: 'Overhead Triceps Extension', kind: 'mc', pattern: 'iso', muscles: { triceps: 1 }, knee: 0, alt: ['triPush'], cue: 'Întindere mare deasupra capului, coatele fixe.' },
  // tras
  pullup: { name: 'Pull-up / Assisted Pull-up', kind: 'mc', pattern: 'vpull', muscles: { back: 1, biceps: 0.5 }, knee: 0, alt: ['latPull'], cue: 'Pornește din umeri, pieptul spre bară. Cu asistență (aparat sau bandă) până faci seriile complete.' },
  latPull: { name: 'Lat Pulldown', kind: 'mc', pattern: 'vpull', muscles: { back: 1, biceps: 0.5 }, knee: 0, alt: ['pullup'], cue: 'Trage coatele în jos spre șolduri, pieptul sus.' },
  csRow: { name: 'Chest Supported Row', kind: 'db', pattern: 'hpull', muscles: { back: 1, biceps: 0.5, delts: 0.25 }, knee: 0, alt: ['cableRow'], cue: 'Pieptul pe bancă, trage coatele spre șolduri, strânge omoplații.' },
  cableRow: { name: 'Seated Cable Row', kind: 'mc', pattern: 'hpull', muscles: { back: 1, biceps: 0.5 }, knee: 0, alt: ['csRow'], cue: 'Trunchiul stabil, trage spre buric, pauză 1 s.' },
  facePull: { name: 'Face Pull', kind: 'mc', pattern: 'iso', muscles: { delts: 0.75, back: 0.25 }, knee: 0, alt: [], cue: 'Trage spre frunte cu rotație externă; sănătatea umerilor.' },
  curl: { name: 'Dumbbell Curl', kind: 'db', pattern: 'iso', muscles: { biceps: 1 }, knee: 0, alt: ['cableCurl'], cue: 'Coatele fixe, fără balans.' },
  cableCurl: { name: 'Cable Curl', kind: 'mc', pattern: 'iso', muscles: { biceps: 1 }, knee: 0, alt: ['curl'], cue: 'Tensiune constantă, coborâre lentă.' },
  // putere fără sărituri (genunchi)
  kbSwing: { name: 'Kettlebell Swing', kind: 'db', pattern: 'power', muscles: { glutes: 0.5, hams: 0.5 }, knee: 0, alt: ['mbThrow'], cue: 'Balans din șolduri, nu din genunchi. Exploziv sus, spate neutru.' },
  mbThrow: { name: 'Med Ball Chest Throw', kind: 'bw', pattern: 'power', muscles: { chest: 0.25 }, knee: 0, alt: ['mbSlam'], cue: 'Aruncare cât de explozivă poți, odihnă completă între serii.' },
  mbSlam: { name: 'Med Ball Slam', kind: 'bw', pattern: 'power', muscles: {}, knee: 0, alt: ['mbThrow'], cue: 'Ridică mingea deasupra capului și trântește-o cu tot corpul.' },
  // trunchi
  pallof: { name: 'Pallof Press', kind: 'mc', pattern: 'core', muscles: { core: 1 }, knee: 0, alt: ['deadBug'], cue: 'Rezistă rotației, brațele drepte 2 s.' },
  deadBug: { name: 'Dead Bug', kind: 'bw', pattern: 'core', muscles: { core: 1 }, knee: 0, alt: ['pallof'], cue: 'Lombarul lipit de sol, expiră lung.' },
  hlr: { name: 'Hanging Knee/Leg Raise', kind: 'bw', pattern: 'core', muscles: { core: 1 }, knee: 0, alt: ['deadBug'], cue: 'Rulează bazinul sus, fără balans.' },
  plank: { name: 'Plank', kind: 'bw', pattern: 'core', muscles: { core: 1 }, knee: 0, alt: ['deadBug'], cue: 'Fesieri strânși, coaste jos; secunde în loc de repetări.', timed: true },
  carry: { name: 'Farmer Carry', kind: 'db', pattern: 'carry', muscles: { core: 0.5, back: 0.25 }, knee: 0, alt: [], cue: 'Mers controlat, umerii jos, trunchi drept. Notează metri sau secunde.', timed: true },
};

export const MUSCLES = {
  quads: 'Cvadricepși', hams: 'Ischiogambieri', glutes: 'Fesieri', calves: 'Gambe', chest: 'Piept', back: 'Spate', delts: 'Umeri',
  triceps: 'Triceps', biceps: 'Biceps', core: 'Trunchi',
};

// Volumul săptămânal orientativ (serii directe/săptămână) pentru un sportiv hibrid. Valorile de bază din
// literatura de hipertrofie, coborâte pentru că alergarea consumă din capacitatea de recuperare
// (Israetel et al., Scientific Principles of Hypertrophy Training — reperele MV/MEV/MRV; reducere pentru sport).
export const LANDMARKS = {
  quads: { mev: 6, mrv: 16 }, hams: { mev: 4, mrv: 12 }, glutes: { mev: 2, mrv: 12 }, calves: { mev: 6, mrv: 14 },
  chest: { mev: 8, mrv: 18 }, back: { mev: 8, mrv: 20 }, delts: { mev: 6, mrv: 20 }, triceps: { mev: 4, mrv: 14 }, biceps: { mev: 6, mrv: 16 }, core: { mev: 4, mrv: 14 },
};
