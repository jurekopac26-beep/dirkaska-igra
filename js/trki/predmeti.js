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
    { id: 'tabla', ime: 'tabla ali plakat na lesenih stebrih do 10 cm', masa: 45, pritrditev: 'zabito', razred: 'popusti', izid: 'razpade na tablo in stebra', vrsta: null },
    { id: 'drevesce', ime: 'majhno drevo, deblo do 10 cm', masa: 60, pritrditev: 'korenine', razred: 'popusti', izid: 'podre', vrsta: null },
    // pogojno
    { id: 'zar', ime: 'žar na jekleni cevi', masa: 40, pritrditev: 'beton', razred: 'pogojno', izid: 'pod 15 km/h trdno, nad tem ga izruje', vrsta: 'zar' },
    { id: 'kos_medved', ime: 'jeklen koš, varen pred medvedi', masa: 150, pritrditev: 'vijaki', razred: 'pogojno', izid: 'pod 20 km/h trdno, nad tem ga odtrga s plošče', vrsta: 'kos_medved' },
    { id: 'steber_les', ime: 'lesen steber nadstreška 20 × 20 cm', masa: 49, pritrditev: 'vijaki', razred: 'pogojno', izid: 'pod 30 km/h trdno, nad tem se odlomi ob jeklenem čevlju; streha ostane', vrsta: 'steber_les' },
    { id: 'svetilka', ime: 'ulična svetilka', masa: 110, pritrditev: 'temelj', razred: 'popusti', izid: 'podre', vrsta: 'lamp' },
    // trdno
    { id: 'drevo', ime: 'drevo, deblo nad 10 cm', masa: 400, pritrditev: 'korenine', razred: 'trdno', izid: 'avto se zaleti', vrsta: 'trdno' },
    { id: 'skala', ime: 'skala', masa: 2000, pritrditev: 'prosto', razred: 'trdno', izid: 'avto se zaleti', vrsta: null },
    { id: 'zid', ime: 'betonski ali kamnit zid', masa: 5000, pritrditev: 'temelj', razred: 'trdno', izid: 'avto se zaleti', vrsta: null },
    { id: 'hisa', ime: 'hiša, koča, nadstrešek kot celota', masa: 50000, pritrditev: 'temelj', razred: 'trdno', izid: 'ostane na mestu, avto se zaleti', vrsta: null },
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
      steber_les: { m: 49, rh: 0.14, rb: 1.25, h0: 1.225, e: 0.1, mu: 0.8, lift: 0.1, I: 25, dmg: 1.5, vmax: 6, trdV: 8.3, lomE: 12000, pts: boxPts(0.1, 1.225, 0.1) }
    };
  }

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
    R.off = true;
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

  return { TABELA: TABELA, razred: razred, vrste: vrste, OBLIKE: OBLIKE, drzi: drzi, vpisi: vpisi };
})();
