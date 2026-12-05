# VANTOR — Engineer your limits

Aplicație personală (PWA) de antrenament pentru un sportiv hibrid: forță + anduranță.

- **Prioritate:** 1) hipertrofie, 2) forță, 3) cardio.
- **Plan periodizat:** Fundație (3+1) → Hipertrofie (2 blocuri de 5+1, RIR 4 → 1, volumul pornește de la minim) → Forță (3–6 rep) → Test (21 de săptămâni sau aliniat la un concurs). Săptămâna de descărcare e și săptămâna de teste (test de prag 30′, e1RM, cântărire).
- **Forță:** fiecare mușchi de 2× pe săptămână (zi grea A + zi de volum B), exerciții fixe pe bloc, plafon ~10 serii/grupă și ~25/sesiune, dublă progresie, pauze pe rol, încălzire și serii de apropiere, protocol izometric pentru tendoane, mod protejat la dureri.
- **Cardio:** ~80% ușor, fără impact peste 125 kg, zone din pragul testat (Friel) sau Karvonen, sprinturi scurte → prag → VO2 pe faze.
- **Recuperare:** alarmă de supraîncărcare (dispoziție + puls de repaus + performanță) cu descărcare la cerere, revenire automată după ≥ 10 zile de pauză, raportul blocului.
- **Antrenorul:**
  - greutățile vin din e1RM-ul tău (repetări + RIR);
  - seriile cresc doar când te recuperezi;
  - check-in-ul de dimineață (indice Hooper, HRV, puls) ajustează ziua;
  - cardio-ul e în zone de puls, iar interferența forță–alergare e gestionată.
- **Baza de cunoștințe:** `js/data/knowledge.js`, cu principii rezumate și referințe (meta-analize din Sports Medicine, JSCR, J Sports Sci, MSSE, BJSM, IJSPP etc. și cărțile NSCA, Bompa & Haff, Renaissance Periodization, Magness).

Datele stau doar în browser (localStorage). Nu e un dispozitiv medical.

Teste: `npm test`
