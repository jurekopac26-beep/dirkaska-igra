/* Predmeti ob progi (P11, 1. 1. 2027): kar je v resnici lahko, se razbije; kar je težko, ustavi avto. Ena skupna tabela za vse proge.
   Naložena je pred js/core.js (index.html, garaza.html), zato jo jedro vidi v brskalniku in v Node testih (tests/lib/core.js prebere
   vse skripte strani do vključno js/core.js); stran brez te datoteke ostane pri starih predmetih (jedro in izris: varovalka typeof).

   LOČNICA (po resnični masi in pritrditvi, funkcija razred()):
     popusti   prosto stoječe do 300 kg; zabito, privijačeno ali v majhnem temelju, če je nosilni del tanek: les do 10 × 10 cm, jeklena
               cev do 60 mm, deblo do 10 cm. Predmet se prevrne, odleti ali razpade, avtu vzame malo hitrosti.
     pogojno   srednje: les 10–20 cm, cev 60–115 mm v betonu, do 300 kg na vijakih. Pod hitrostjo trdV je trdno (avto se zaleti in
               poškoduje kot ob stebru), nad njo se odlomi ali izruje; avto za to plača energijo lomE in dobi udrtino (dmg).
     trdno     hiše, skale, betonski in kamniti zidovi, debela drevesa (deblo nad 10 cm), jekleni stebri nad 115 mm v betonu, vse nad
               300 kg: ostane na mestu, avto se zaleti in poškoduje.
   Meje: deblo 10 cm in les 10 × 10 cm sta meji, do katerih cestna pravila štejejo drevo oziroma lesen steber za lomljiv (priročniki
   za varno obcestje; številki navedeni iz spomina: OCENA). 300 kg: OCENA (avto z 1200 kg pri 50 km/h tak predmet še odrine).
   Mase: gostota lesa 500 kg/m3, jekla 7850 kg/m3, izračun iz narisanih mer; kjer je masa izdelka, je OCENA iz razpona podobnih izdelkov.
   trdV in lomE so OCENE (virov za posamezni predmet ni): izhajajo iz preseka nosilnega dela.

   Stolpci tabele: id, ime, masa (kg), pritrditev (prosto, zabito, vijaki, beton, temelj, korenine), razred, izid, vrsta (ime vrste
   predmeta v jedru, PROPK; null: še ni v igri ali ga dela druga naloga).

   Kaj dela druga koda: parkirani avti P12, gledalci P16, vožnja s ceste P22. Tu so samo predmeti. */
var TRKI_PREDMETI = (function () {
  var TABELA = [
    // popusti
    { id: 'stozec', ime: 'prometni stožec', masa: 3, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'cone' },
    { id: 'kolicek', ime: 'plastičen količek, smernik', masa: 2, pritrditev: 'zabito', razred: 'popusti', izid: 'odleti', vrsta: 'post' },
    { id: 'zapora', ime: 'plastična zapora', masa: 12, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne', vrsta: 'zapora' },
    { id: 'guma', ime: 'kup gum', masa: 27, pritrditev: 'prosto', razred: 'popusti', izid: 'razpade', vrsta: 'tstack' },
    { id: 'bala', ime: 'kup slamnatih bal', masa: 78, pritrditev: 'prosto', razred: 'popusti', izid: 'razpade', vrsta: 'bstack' },
    { id: 'kos', ime: 'koš za smeti', masa: 28, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne', vrsta: 'bin' },
    { id: 'klop', ime: 'lahka klop', masa: 6, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'bench' },
    { id: 'miza', ime: 'lesena piknik miza s klopema', masa: 80, pritrditev: 'prosto', razred: 'popusti', izid: 'pod 25 km/h jo odrine, nad tem razpade na ploščo, klopi in noge', vrsta: 'miza' },
    { id: 'znak', ime: 'prometni znak na cevi 60 mm', masa: 14, pritrditev: 'zabito', razred: 'popusti', izid: 'podre', vrsta: 'sign' },
    { id: 'tabla', ime: 'tabla ali plakat na lesenih stebrih do 10 cm (1–4 m široka: 15–90 kg)', masa: 35, pritrditev: 'zabito', razred: 'popusti', izid: 'stebri se zlomijo, tabla pade', vrsta: 'tabla_2' },
    { id: 'drevesce', ime: 'majhno drevo, deblo do 10 cm (2–4 m visoko: 8–45 kg)', masa: 20, pritrditev: 'korenine', razred: 'popusti', izid: 'podre', vrsta: 'drevesce_3' },
    { id: 'grm', ime: 'grm do 3 m (nima debla, ki bi ga merili: veje do tal)', masa: 15, pritrditev: 'korenine', razred: 'popusti', izid: 'poleže', vrsta: 'drevesce_2' },
    { id: 'drog', ime: 'tanek drog do 10 cm (zastavni drog, drog zastavic, steber ponjave; debelejši stoji trdno)', masa: 20, pritrditev: 'zabito', razred: 'popusti', izid: 'se zlomi in pade', vrsta: 'drevesce_3' },
    { id: 'miza_kul', ime: 'narisana lesena piknik miza s klopema (v enem kosu)', masa: 110, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine, prevrne', vrsta: 'miza_kul' },
    { id: 'kos_beton', ime: 'betonski koš za smeti', masa: 180, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine, prevrne; avto dobi udrtino', vrsta: 'kos_beton' },
    { id: 'kos_stebricek', ime: 'narisan koš za smeti na stebričku', masa: 12, pritrditev: 'zabito', razred: 'popusti', izid: 'odleti', vrsta: 'kos_stebricek' },
    // predmeti dneva dirke (narisani v pokrajini, World.p11; mase: OCENA iz razpona podobnih izdelkov)
    { id: 'stozec_kul', ime: 'narisan prometni stožec', masa: 3, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'stozec_kul' },
    { id: 'kol', ime: 'količek za trak (les ali plastika do 5 cm)', masa: 2, pritrditev: 'zabito', razred: 'popusti', izid: 'odleti', vrsta: 'kol_kul' },
    { id: 'trak', ime: 'količek s poljem traku ali letve do njega', masa: 3, pritrditev: 'zabito', razred: 'popusti', izid: 'odleti, trak gre z njim', vrsta: 'trak_kul' },
    { id: 'zapora_jeklo', ime: 'prenosna jeklena ograja za gledalce, policijska zapora (2,3–2,5 m)', masa: 18, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne, odleti', vrsta: 'zapora_kul' },
    { id: 'trak_dolg', ime: 'količek z dolgim poljem traku (4,4–7,5 m)', masa: 4, pritrditev: 'zabito', razred: 'popusti', izid: 'odleti, trak gre z njim', vrsta: 'trak_d' },
    { id: 'zapora_dolga', ime: 'dolga zapora ali zapornica na dveh kozah (3,4–7 m)', masa: 30, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne, odleti', vrsta: 'zapora_d' },
    { id: 'zapora_voda', ime: 'plastična zapora, delno napolnjena z vodo (2 m)', masa: 300, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine; avto izgubi veliko hitrosti in dobi udrtino', vrsta: 'zapora_voda' },
    { id: 'gume_kul', ime: 'narisan kup gum, povezan', masa: 27, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine, prevrne', vrsta: 'gume_kul' },
    { id: 'gume_stena', ime: 'kratka stena gum, povezana (do 2,6 m)', masa: 80, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine; avto izgubi nekaj hitrosti', vrsta: 'gume_v' },
    { id: 'bala_velika', ime: 'velika stisnjena bala (2,2 x 1,2 x 0,9 m)', masa: 330, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine; avto izgubi veliko hitrosti in dobi udrtino', vrsta: 'bala_v' },
    { id: 'bala_kul', ime: 'narisana slamnata bala', masa: 20, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'bala_kul' },
    { id: 'vreca', ime: 'vreča s peskom', masa: 25, pritrditev: 'prosto', razred: 'popusti', izid: 'odrine', vrsta: 'vreca_kul' },
    { id: 'sotor', ime: 'zložljiv šotor 3 × 3 m z mizo', masa: 45, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne, odnese', vrsta: 'sotor_kul' },
    { id: 'sotor_velik', ime: 'večji šotor ali stojnica (do 6 m)', masa: 120, pritrditev: 'prosto', razred: 'popusti', izid: 'podre, odrine', vrsta: 'sotor_v' },
    { id: 'wc', ime: 'prenosno stranišče', masa: 90, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne; avto dobi udrtino', vrsta: 'wc_kul' },
    { id: 'gasilnik', ime: 'gasilni aparat', masa: 9, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'gasilnik_kul' },
    { id: 'miza_zl', ime: 'zložljiva miza', masa: 12, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'miza_zl' },
    { id: 'stol', ime: 'zložljiv stol', masa: 3, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'stol_kul' },
    { id: 'soncnik', ime: 'sončnik s podstavkom', masa: 15, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne', vrsta: 'soncnik_kul' },
    { id: 'zastava', ime: 'zastava na upogljivem drogu s podstavkom', masa: 8, pritrditev: 'prosto', razred: 'popusti', izid: 'prevrne', vrsta: 'zastava_kul' },
    { id: 'sod', ime: 'prazen sod', masa: 18, pritrditev: 'prosto', razred: 'popusti', izid: 'odleti', vrsta: 'sod_kul' },
    // pogojno
    { id: 'zar', ime: 'žar na jekleni cevi', masa: 40, pritrditev: 'beton', razred: 'pogojno', izid: 'pod 15 km/h trdno, nad tem ga izruje', vrsta: 'zar' },
    { id: 'kos_medved', ime: 'jeklen koš, varen pred medvedi', masa: 150, pritrditev: 'vijaki', razred: 'pogojno', izid: 'pod 20 km/h trdno, nad tem ga odtrga s plošče', vrsta: 'kos_medved' },
    { id: 'steber_les', ime: 'lesen steber nadstreška 20 × 20 cm', masa: 49, pritrditev: 'vijaki', razred: 'pogojno', izid: 'pod 30 km/h trdno, nad tem se odlomi ob jeklenem čevlju; streha ostane', vrsta: 'steber_les' },
    { id: 'klop_tla', ime: 'lesena klop na jeklenih nogah v tleh', masa: 40, pritrditev: 'beton', razred: 'pogojno', izid: 'pod 10 km/h trdno, nad tem jo izruje', vrsta: 'klop_kul' },
    { id: 'tabla_jeklo', ime: 'tabla na jeklenem stebru 100 mm', masa: 60, pritrditev: 'beton', razred: 'pogojno', izid: 'pod 15 km/h trdno, nad tem se steber upogne in tabla pade', vrsta: 'tabla_s' },
    { id: 'ograja', ime: 'lahka jeklena ograja (stebriček 80 mm, tri letve; polje 2 m)', masa: 25, pritrditev: 'beton', razred: 'pogojno', izid: 'pod 10 km/h trdno, nad tem polje pade', vrsta: 'ograja_kul' },
    { id: 'svetilka_kul', ime: 'narisana ulična svetilka na jeklenem drogu do 8 m', masa: 110, pritrditev: 'temelj', razred: 'pogojno', izid: 'pod 20 km/h trdno, nad tem se drog odlomi pri temelju in pade; avto dobi udrtino', vrsta: 'svetilka_kul' },
    { id: 'svetilka', ime: 'ulična svetilka', masa: 110, pritrditev: 'temelj', razred: 'popusti', izid: 'podre', vrsta: 'lamp' },
    // trdno
    { id: 'drevo', ime: 'drevo, deblo nad 10 cm', masa: 400, pritrditev: 'korenine', razred: 'trdno', izid: 'avto se zaleti', vrsta: 'trdno' },
    { id: 'skala', ime: 'skala', masa: 2000, pritrditev: 'prosto', razred: 'trdno', izid: 'avto se zaleti', vrsta: null },
    { id: 'zid', ime: 'betonski ali kamnit zid', masa: 5000, pritrditev: 'temelj', razred: 'trdno', izid: 'avto se zaleti', vrsta: null },
    { id: 'hisa', ime: 'hiša, koča, nadstrešek kot celota', masa: 50000, pritrditev: 'temelj', razred: 'trdno', izid: 'ostane na mestu, avto se zaleti', vrsta: null },
    { id: 'blok', ime: 'betonski blok (2 m: ~2 t)', masa: 2000, pritrditev: 'prosto', razred: 'trdno', izid: 'avto se zaleti', vrsta: 'trdno' },
    { id: 'oder', ime: 'oder za kamero, zaslon, tribuna', masa: 500, pritrditev: 'prosto', razred: 'trdno', izid: 'avto se zaleti', vrsta: 'trdno' },
    { id: 'steber_jeklo', ime: 'jeklen steber nad 115 mm v betonu', masa: 300, pritrditev: 'beton', razred: 'trdno', izid: 'avto se zaleti', vrsta: 'trdno' },
    { id: 'avto', ime: 'parkiran avto', masa: 1200, pritrditev: 'prosto', razred: 'P12', izid: 'naloga P12', vrsta: null }
  ];

  /* razred(masa kg, pritrditev, presek nosilnega dela v m, snov 'les' | 'jeklo' | 'deblo') -> 'popusti' | 'pogojno' | 'trdno' */
  function razred(masa, pritrditev, presek, snov) {
    if (pritrditev === 'prosto') return masa <= 300 ? 'popusti' : 'trdno';
    if (pritrditev === 'temelj' && !(presek > 0)) return 'trdno';   // (zid, hiša)
    var tanek = snov === 'jeklo' ? 0.06 : 0.10, debel = snov === 'jeklo' ? 0.115 : snov === 'deblo' ? 0.10 : 0.20;
    if (presek > 0 && presek <= tanek) return 'popusti';
    if (presek > debel || masa > 300) return 'trdno';
    return 'pogojno';
  }

  /* Vrste za jedro (PROPK). Polja kot v js/core.js (m masa, rh vodoravni polmer, rb polmer krogle okoli predmeta, h0 višina sredine nad
     tlemi, e odboj, mu trenje, lift dvig ob udarcu, I vztrajnost, pts točke dotika s tlemi, dmg udrtina v avtu, vmax največja hitrost po
     udarcu), nova:
       lomV   predmet, ki razpade (breaks): pod to hitrostjo udarca (m/s) ostane cel in se odrine kot tog predmet
       trdV   dokler stoji, je trden okrogel steber s polmerom rh (jedro: wallCollide); udarec s hitrostjo nad trdV (m/s) ga sprosti
       lomE   energija (J), ki jo avto izgubi, ko ga sprosti */
  function vrste(cylPts, boxPts) {
    return {
      miza: { m: 80, rh: 0.85, rb: 1.3, h0: 0.385, e: 0.12, mu: 0.8, lift: 0.2, I: 44, vmax: 6, pts: boxPts(1.0, 0.385, 0.81), lomV: 7,
        breaks: ['miza_p', 'miza_k', 'miza_k', 'miza_n', 'miza_n'], parts: [[0, 0.35, 0], [0, 0.06, -0.66], [0, 0.06, 0.66], [-0.72, -0.025, 0], [0.72, -0.025, 0]],
        pf: [[0.85, 2.4], [1.1, 1.3], [0.95, 1.7], [1.2, 0.9], [1.1, 1.2]], vK: 0.6, vMax: 10 },
      miza_p: { m: 28, rh: 0.6, rb: 1.05, h0: 0.035, e: 0.15, mu: 0.75, lift: 0.3, I: 10, pts: boxPts(1.0, 0.035, 0.39) },
      miza_k: { m: 9, rh: 0.5, rb: 1.0, h0: 0.025, e: 0.15, mu: 0.75, lift: 0.35, I: 3, pts: boxPts(1.0, 0.025, 0.15) },
      miza_n: { m: 14, rh: 0.5, rb: 0.9, h0: 0.36, e: 0.12, mu: 0.8, lift: 0.3, I: 3.2, pts: boxPts(0.045, 0.36, 0.81) },
      zar: { m: 40, rh: 0.25, rb: 0.75, h0: 0.48, e: 0.1, mu: 0.8, lift: 0.25, I: 4, dmg: 0.8, vmax: 6, trdV: 4.2, lomE: 3000, pts: boxPts(0.31, 0.48, 0.22) },
      kos_medved: { m: 150, rh: 0.5, rb: 0.8, h0: 0.525, e: 0.08, mu: 0.8, lift: 0.1, I: 30, dmg: 1.2, vmax: 4, trdV: 5.6, lomE: 6000, pts: boxPts(0.425, 0.525, 0.35) },
      steber_les: { m: 49, rh: 0.14, rb: 1.25, h0: 1.225, e: 0.1, mu: 0.8, lift: 0.1, I: 25, dmg: 1.5, vmax: 6, trdV: 8.3, lomE: 12000, pts: boxPts(0.1, 1.225, 0.1) },
      /* Kulise (kul): kos narisane kulise proge, ki ga avto lahko podre. Svoje oblike nima: izris premakne njegova oglišča v mreži sveta
         (World.kulisa, World.kos; js/render.js, kosPose), zato je videti natanko tak, kot je stal. Vrste so razredi velikosti.
         Drevesca: deblo do 10 cm (višina do ~4,2 m po razmerju premer = 0,024 x višina, tools/trki/ovire.js). Masa svežega iglavca z
         vejami ~8 kg pri 2 m, ~20 kg pri 3 m, ~45 kg pri 4 m; energija zloma debla 0,2 / 0,8 / 2,5 kJ (OCENA: raste s tretjo potenco
         premera; pri 10 cm ~3 kJ, mehki les, upogibna trdnost ~40 MPa). Table: lesene na stebrih 10-14 cm (OCENA: steber 14 cm ~4 kJ,
         po tretji potenci premera od stebra 20 cm zgoraj); legs: točke vzdolž table (krajevni z), kjer se avto zaleti vanjo. */
      drevesce_2: { kul: 1, m: 8, rh: 0.05, rb: 1.3, h0: 1.0, e: 0.1, mu: 0.8, lift: 0.15, I: 3, dmg: 0, vmax: 12, trdV: 0.6, lomE: 200, pts: drevoPts(2) },
      drevesce_3: { kul: 1, m: 20, rh: 0.06, rb: 1.8, h0: 1.5, e: 0.1, mu: 0.8, lift: 0.12, I: 15, dmg: 0.2, vmax: 10, trdV: 1.15, lomE: 800, pts: drevoPts(3) },
      drevesce_4: { kul: 1, m: 45, rh: 0.07, rb: 2.3, h0: 2.0, e: 0.1, mu: 0.8, lift: 0.1, I: 60, dmg: 0.5, vmax: 8, trdV: 2.0, lomE: 2500, pts: drevoPts(4) },
      tabla_1: { kul: 1, m: 15, rh: 0.08, rb: 1.2, h0: 0.9, e: 0.1, mu: 0.8, lift: 0.2, I: 5, dmg: 0.3, vmax: 10, trdV: 1.8, lomE: 2000, pts: boxPts(0.05, 0.9, 0.5) },
      tabla_2: { kul: 1, m: 35, rh: 0.1, rb: 1.7, h0: 1.0, e: 0.1, mu: 0.8, lift: 0.15, I: 18, dmg: 0.6, vmax: 8, trdV: 2.9, lomE: 5000, legs: [[0, -1], [0, 0], [0, 1]], reach: 1.2, pts: boxPts(0.06, 1.0, 1.1) },
      tabla_4: { kul: 1, m: 90, rh: 0.1, rb: 2.5, h0: 1.0, e: 0.1, mu: 0.8, lift: 0.1, I: 150, dmg: 1.0, vmax: 6, trdV: 3.65, lomE: 8000, legs: [[0, -2], [0, -1], [0, 0], [0, 1], [0, 2]], reach: 2.2, pts: boxPts(0.08, 1.0, 2.2) },
      /* Table drugih izvedb: tabla_1d 1,3 m na dveh lesenih stebrih 10 cm; tabla_7 6,6 m na dveh lesenih stebrih 14 cm; tabla_s 3,2 m
         na enem jeklenem stebru 100 mm (tabla je nad 1,7 m, avto zadene samo steber). */
      tabla_1d: { kul: 1, m: 22, rh: 0.08, rb: 1.3, h0: 0.9, e: 0.1, mu: 0.8, lift: 0.2, I: 8, dmg: 0.3, vmax: 9, trdV: 2.2, lomE: 3000, legs: [[0, -0.6], [0, 0], [0, 0.6]], reach: 0.75, pts: boxPts(0.05, 0.9, 0.65) },
      tabla_7: { kul: 1, m: 150, rh: 0.1, rb: 3.6, h0: 1.0, e: 0.1, mu: 0.8, lift: 0.08, I: 560, dmg: 1.0, vmax: 5, trdV: 3.65, lomE: 8000, legs: [[0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3]], reach: 3.3, pts: boxPts(0.08, 1.0, 3.3) },
      tabla_s: { kul: 1, m: 60, rh: 0.08, rb: 2.0, h0: 1.3, e: 0.1, mu: 0.8, lift: 0.1, I: 50, dmg: 1.0, vmax: 6, trdV: 4.2, lomE: 6000, pts: boxPts(0.05, 1.3, 1.6) },
      /* Pohištvo, narisano v pokrajini (kulise; +x vzdolž predmeta). miza_kul: miza in klopi so en kos (stoji prosto; legs: kjer se je
         avto dotakne). Koša: plastičen/pločevinast 28 kg, betonski 180 kg (OCENA: votel valj 0,6 x 0,85 m s steno 6 cm). Klop: lesen sedež
         na dveh jeklenih nogah v tleh. Ograja: polje 2 m, stebriček 80 mm in tri letve. */
      miza_kul: { kul: 1, m: 110, rh: 0.45, rb: 1.4, h0: 0.38, e: 0.12, mu: 0.8, lift: 0.15, I: 63, dmg: 0.4, vmax: 5, legs: [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, 0]], reach: 1.25, pts: boxPts(0.95, 0.38, 0.9) },
      kos_kul: { kul: 1, m: 28, rh: 0.3, rb: 0.6, h0: 0.425, e: 0.2, mu: 0.65, lift: 0.4, I: 2, dmg: 0, vmax: 10, pts: cylPts(0.3, -0.425, 0.425, 8) },
      kos_beton: { kul: 1, m: 180, rh: 0.3, rb: 0.6, h0: 0.425, e: 0.05, mu: 0.9, lift: 0.05, I: 14, dmg: 1.5, vmax: 8, pts: cylPts(0.3, -0.425, 0.425, 8) },
      klop_kul: { kul: 1, m: 40, rh: 0.12, rb: 1.0, h0: 0.25, e: 0.12, mu: 0.8, lift: 0.25, I: 11, dmg: 0.4, vmax: 7, trdV: 2.8, lomE: 2000, legs: [[-0.7, 0], [0, 0], [0.7, 0]], reach: 0.95, pts: boxPts(0.9, 0.25, 0.22) },
      ograja_kul: { kul: 1, m: 25, rh: 0.06, rb: 1.3, h0: 0.75, e: 0.1, mu: 0.8, lift: 0.15, I: 9, dmg: 0.4, vmax: 8, trdV: 2.8, lomE: 2500, legs: [[-1, 0], [-0.5, 0], [0, 0], [0.5, 0], [1, 0]], reach: 1.15, pts: boxPts(1.0, 0.75, 0.04) },
      /* Drobni predmeti ob cesti v naselju (narisani v pokrajini). Koš na stebričku: pločevinast koš na cevi 40 mm, 12 kg (OCENA). Ulična
         svetilka: pocinkan drog do 8 m na temelju, 110 kg kot 'lamp'; pod 20 km/h drži, nad tem se odlomi pri temelju (OCENA: 15 kJ). */
      kos_stebricek: { kul: 1, m: 12, rh: 0.2, rb: 0.6, h0: 0.5, e: 0.2, mu: 0.65, lift: 0.5, I: 1, dmg: 0.1, vmax: 10, pts: boxPts(0.2, 0.5, 0.2) },
      svetilka_kul: { kul: 1, m: 110, rh: 0.17, rb: 3.9, h0: 3.8, e: 0.12, mu: 0.6, lift: 0.08, I: 560, dmg: 1.5, vmax: 6, trdV: 5.6, lomE: 15000, pts: boxPts(0.1, 3.8, 0.1) },
      /* Predmeti dneva dirke, narisani v pokrajini (World.p11: en klic risanja = en kos; +x vzdolž daljše stranice). Stojijo prosto ali so
         zabiti kot tanek količek: vsi popustijo. legs: točke vzdolž predmeta, kjer se ga avto dotakne (polmer rh). Mase: OCENA
         (stožec 3 kg, ograja za gledalce 2,5 m 15-20 kg, zložljiv šotor 3 x 3 m z utežmi in mizo 45 kg, prenosno stranišče 90 kg, gasilni
         aparat 6 kg polnila 9 kg, slamnata bala 15-25 kg, vreča peska 25 kg, plastična zapora 2 m prazna 15 kg, polna 400 kg: delno
         polna 300 kg). */
      stozec_kul: { kul: 1, m: 3, rh: 0.24, rb: 0.42, h0: 0.17, e: 0.3, mu: 0.75, lift: 0.6, I: 0.22, pts: stozecPts(cylPts) },
      kol_kul: { kul: 1, m: 2, rh: 0.1, rb: 0.65, h0: 0.6, e: 0.3, mu: 0.6, lift: 0.8, I: 0.35, pts: boxPts(0.03, 0.6, 0.03) },
      trak_kul: { kul: 1, m: 3, rh: 0.12, rb: 1.7, h0: 0.6, e: 0.1, mu: 0.8, lift: 0.35, I: 3, legs: [[-1.2, 0], [-0.6, 0], [0, 0], [0.6, 0], [1.2, 0]], reach: 1.4, pts: boxPts(1.5, 0.6, 0.03) },
      trak_d: { kul: 1, m: 4, rh: 0.12, rb: 2.9, h0: 0.6, e: 0.1, mu: 0.8, lift: 0.3, I: 12, legs: [[-2.4, 0], [-1.8, 0], [-1.2, 0], [-0.6, 0], [0, 0], [0.6, 0], [1.2, 0], [1.8, 0], [2.4, 0]], reach: 2.7, pts: boxPts(2.7, 0.6, 0.03) },   // a long span of tape with its stake (4.4–7.5 m)
      zapora_kul: { kul: 1, m: 18, rh: 0.28, rb: 1.35, h0: 0.55, e: 0.15, mu: 0.7, lift: 0.3, I: 13, dmg: 0.3, vmax: 10, legs: [[-1, 0], [-0.5, 0], [0, 0], [0.5, 0], [1, 0]], reach: 1.3, pts: boxPts(1.2, 0.55, 0.3) },
      zapora_d: { kul: 1, m: 30, rh: 0.28, rb: 2.6, h0: 0.55, e: 0.15, mu: 0.7, lift: 0.25, I: 80, dmg: 0.3, vmax: 9, legs: [[-2.2, 0], [-1.5, 0], [-0.75, 0], [0, 0], [0.75, 0], [1.5, 0], [2.2, 0]], reach: 2.5, pts: boxPts(2.4, 0.55, 0.3) },   // a long barricade or boom on two trestles (3.4–7 m)
      zapora_voda: { kul: 1, m: 300, rh: 0.3, rb: 1.1, h0: 0.42, e: 0.05, mu: 0.9, lift: 0.03, I: 145, dmg: 1.5, vmax: 4, legs: [[-0.7, 0], [0, 0], [0.7, 0]], reach: 1.05, pts: boxPts(0.98, 0.42, 0.25) },
      gume_kul: { kul: 1, m: 27, rh: 0.36, rb: 0.55, h0: 0.36, e: 0.35, mu: 0.75, lift: 0.3, I: 3.3, vmax: 10, pts: cylPts(0.34, -0.36, 0.36, 8) },
      bala_kul: { kul: 1, m: 20, rh: 0.5, rb: 0.75, h0: 0.3, e: 0.12, mu: 0.9, lift: 0.3, I: 4.5, pts: boxPts(0.6, 0.3, 0.36) },
      bala_v: { kul: 1, m: 330, rh: 0.6, rb: 1.25, h0: 0.46, e: 0.05, mu: 0.9, lift: 0.03, I: 210, dmg: 1.2, vmax: 4, legs: [[-0.8, 0], [0, 0], [0.8, 0]], reach: 1.15, pts: boxPts(1.1, 0.46, 0.58) },   // a big pressed bale (2.2 x 1.2 x 0.9 m, some 140 kg/m3: OCENA)
      gume_v: { kul: 1, m: 80, rh: 0.36, rb: 1.1, h0: 0.36, e: 0.35, mu: 0.75, lift: 0.15, I: 40, dmg: 0.4, vmax: 8, legs: [[-0.66, 0], [0, 0], [0.66, 0]], reach: 1.0, pts: boxPts(1.0, 0.36, 0.33) },   // a short wall of old tyres, bound (three columns of three: 9 x ~9 kg)
      vreca_kul: { kul: 1, m: 25, rh: 0.3, rb: 0.45, h0: 0.16, e: 0.02, mu: 0.95, lift: 0.1, I: 2, vmax: 6, pts: boxPts(0.36, 0.16, 0.21) },
      sotor_kul: { kul: 1, m: 45, rh: 0.3, rb: 2.4, h0: 1.2, e: 0.1, mu: 0.8, lift: 0.25, I: 100, dmg: 0.3, vmax: 8, legs: [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4], [0, 0], [-0.7, 0], [0.7, 0]], reach: 2.2, pts: boxPts(1.5, 1.2, 1.5) },
      sotor_v: { kul: 1, m: 120, rh: 0.4, rb: 3.6, h0: 1.25, e: 0.08, mu: 0.8, lift: 0.12, I: 620, dmg: 0.6, vmax: 6, legs: [[-2.6, -1.3], [0, -1.3], [2.6, -1.3], [-2.6, 1.3], [0, 1.3], [2.6, 1.3], [-2.6, 0], [-1.3, 0], [1.3, 0], [2.6, 0]], reach: 3.3, pts: boxPts(2.9, 1.25, 1.5) },
      wc_kul: { kul: 1, m: 90, rh: 0.6, rb: 1.3, h0: 1.15, e: 0.1, mu: 0.75, lift: 0.1, I: 60, dmg: 1.0, vmax: 6, pts: boxPts(0.57, 1.15, 0.57) },
      gasilnik_kul: { kul: 1, m: 9, rh: 0.12, rb: 0.32, h0: 0.28, e: 0.25, mu: 0.6, lift: 0.5, I: 0.35, dmg: 0.2, pts: cylPts(0.09, -0.28, 0.28, 6) },
      miza_zl: { kul: 1, m: 12, rh: 0.4, rb: 0.95, h0: 0.37, e: 0.15, mu: 0.7, lift: 0.4, I: 4.3, dmg: 0.1, legs: [[-0.5, 0], [0, 0], [0.5, 0]], reach: 0.95, pts: boxPts(0.8, 0.37, 0.38) },
      stol_kul: { kul: 1, m: 3, rh: 0.25, rb: 0.5, h0: 0.42, e: 0.2, mu: 0.7, lift: 0.6, I: 0.3, pts: boxPts(0.22, 0.42, 0.22) },
      soncnik_kul: { kul: 1, m: 15, rh: 0.2, rb: 1.3, h0: 1.1, e: 0.1, mu: 0.8, lift: 0.3, I: 10, dmg: 0.1, vmax: 8, pts: boxPts(0.2, 1.1, 0.2).concat([[1.1, 0.9, 0], [-1.1, 0.9, 0], [0, 0.9, 1.1], [0, 0.9, -1.1]]) },
      zastava_kul: { kul: 1, m: 8, rh: 0.2, rb: 2.1, h0: 1.9, e: 0.1, mu: 0.8, lift: 0.25, I: 14, vmax: 8, pts: boxPts(0.25, 1.9, 0.25) },
      sod_kul: { kul: 1, m: 18, rh: 0.3, rb: 0.55, h0: 0.44, e: 0.3, mu: 0.6, lift: 0.4, I: 2.2, dmg: 0.4, vmax: 10, pts: cylPts(0.29, -0.44, 0.44, 8) }
    };
  }
  function stozecPts(cylPts) { var p = cylPts(0.2, -0.17, -0.17, 6).slice(0, 6); p.push([0, 0.52, 0]); return p; }
  function drevoPts(h) { var r = 0.22 * h, y = -0.2 * h, k = 0.7 * r; return [[0, -h / 2, 0], [0, h / 2, 0], [r, y, 0], [-r, y, 0], [0, y, r], [0, y, -r], [k, y, k], [-k, y, k], [k, y, -k], [-k, y, -k]]; }
  /* Vrsta kulise za drevo z višino h (m) in premerom debla d (m); nič: deblo je debelejše od 10 cm, drevo je trdno (World.trdno). */
  function drevesce(h, d) { return (d > 0 ? d : 0.024 * h) > 0.10 ? null : h < 2.5 ? 'drevesce_2' : h < 3.5 ? 'drevesce_3' : 'drevesce_4'; }

  /* Oblike za izris (js/render.js, propGeometry): kvadri [cx, spodnji y, cz, sx, sy, sz, zasuk, barva, barva vrha] v legi predmeta
     (izhodišče v njegovi sredini, h0 nad tlemi; +x vzdolž predmeta). senca: ali meče senco. Barvo posameznega kosa množi barva
     predmeta (props: tint), zato so barve tukaj srednje. */
  var LES = [0.47, 0.32, 0.19], LES_S = [0.54, 0.37, 0.21], LES_T = [0.31, 0.21, 0.13];
  function mizaNoge(x) { return [[x, -0.36 + 0.34, 0, 0.08, 0.07, 1.62, 0, LES_T], [x, -0.36, -0.36, 0.08, 0.72, 0.09, 0, LES_T], [x, -0.36, 0.36, 0.08, 0.72, 0.09, 0, LES_T]]; }
  var OBLIKE = {
    miza: { senca: true, kosi: [[0, 0.315, 0, 2.0, 0.07, 0.78, 0, LES, LES_S], [0, 0.035, -0.66, 2.0, 0.05, 0.3, 0, LES], [0, 0.035, 0.66, 2.0, 0.05, 0.3, 0, LES]]
      .concat(mizaNoge(-0.72).map(function (k) { return [k[0], k[1] - 0.025, k[2], k[3], k[4], k[5], k[6], k[7]]; }), mizaNoge(0.72).map(function (k) { return [k[0], k[1] - 0.025, k[2], k[3], k[4], k[5], k[6], k[7]]; })) },
    miza_p: { senca: true, kosi: [[0, -0.035, 0, 2.0, 0.07, 0.78, 0, LES, LES_S]] },
    miza_k: { senca: false, kosi: [[0, -0.025, 0, 2.0, 0.05, 0.3, 0, LES]] },
    miza_n: { senca: false, kosi: mizaNoge(0) },
    zar: { senca: false, kosi: [[0, -0.58, 0, 0.1, 0.92, 0.1, 0, [0.2, 0.2, 0.21]], [0, 0.32, 0, 0.62, 0.16, 0.44, 0.4, [0.12, 0.12, 0.13]]] },
    kos_medved: { senca: true, kosi: [[0, -0.625, 0, 0.85, 1.15, 0.7, 0, [0.24, 0.31, 0.25], [0.3, 0.37, 0.31]]] },
    steber_les: { senca: true, kosi: [[0, -1.225, 0, 0.2, 2.45, 0.2, 0, LES]] }
  };

  /* Trden predmet ob stiku z avtom (jedro, wallCollide): R je vpis v mreži trdnih (R.b predmet ali nič za drevo, skalo), (nx, nz) smer
     od predmeta k avtu. true: drži, avto se zaleti. false: popustil je (R.off), avto izgubi lomE in ga v istem koraku zbije kot lahek predmet. */
  function drzi(c, R, nx, nz) {
    var b = R.b; if (!b) return true;
    var K = b.K, vn = -(c.vx * nx + c.vz * nz); if (!(vn >= K.trdV)) return true;
    R.off = true; if (b.trd) b.trd.off = true;
    var m = c.m && c.m.mass || 1200, v2 = c.vx * c.vx + c.vz * c.vz, f = Math.sqrt(Math.max(0.25, 1 - 2 * (K.lomE || 0) / (m * v2)));
    c.vx *= f; c.vz *= f;
    return false;
  }

  /* Mreža trdnih okroglih predmetov dirke (celice 8 m, ključ kot Track.ovr): vsak vpis v vseh celicah, ki jih doseže avto ob njem. */
  function vpisi(G, R) {
    var d = R.mid + 4.5, x0 = Math.floor((R.x - d) / 8), x1 = Math.floor((R.x + d) / 8), z0 = Math.floor((R.z - d) / 8), z1 = Math.floor((R.z + d) / 8);
    for (var x = x0; x <= x1; x++) for (var z = z0; z <= z1; z++) { var k = x * 65536 + z, L = G.get(k); if (!L) G.set(k, L = []); L.push(R); }
    return R;
  }

  return { TABELA: TABELA, razred: razred, vrste: vrste, OBLIKE: OBLIKE, drzi: drzi, vpisi: vpisi, drevesce: drevesce };
})();
