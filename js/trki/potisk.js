/* Trki C (#1627, izbor uporabnika na kartici trki-potiskanje-2312: »Naj se zavrti manj. Potiskanje omilimo in znova izmerimo.«): dolgo
   potiskanje avta z avtom. Naložena je pred js/core.js (index.html, garaza.html) kot js/trki/drsenje.js; stran brez te datoteke ima trk kot
   prej (jedro: POT, varovalka typeof). Velja samo v načinu trkov »Realistična« (Core krOn); drugi načini in vožnja brez dotika ostanejo
   do zadnje števke enaki.

   Zakaj: kdor po udarcu naprej rine v zadnji bok, sunke ponavlja (v stiku vsak korak, po trdem začetku pa vsakih 0,1–0,3 s, ko se avta
   za hip razmakneta), in avto, ki mu je prvi udarec že vzel oprijem, je vsak od njih zavrtel še naprej (60 km/h, bočno 6 m/s: sam
   udarec 19°, s potiskanjem 65°; odstopanje 10 v docs/trki-realizem.md).

   Kako: za vsak par se šteje čas od prvega sunka; razmik do T_RAZMIK s je še isto potiskanje. Do T_UDAR s je vse kot prej (udarec: 0,01–0,11 s).
   Od tam do T_POLNO delež zasuka, ki ga avto dobi od sunka, zvezno pade na NAJ: toliko manj gre v vrtenje, v odklon nosu in v izgubo
   oprijema. Hitrost (odriv) dobi avto celo, zato ga potiskanje odrine vstran, namesto da bi ga zavrtelo. Zasuk, ki vrtenje zavira,
   ostane cel (tudi zaradi varovala energije, Core kTurnR). Sunek, trši od najtršega v tem potiskanju (od 1- do K_NOV-krat, vsaj V_NAJ
   m/s), je nov udarec: cel zasuk in štetje znova. Drug avto: svoje štetje, njegov prvi sunek je cel.
   Splet (Core kNet): tam je na dotik en sam sunek, zato se nič ne spremeni. Stanje je v PARI (ključ je avto), na avtu je samo c.potN,
   število živih parov (0: korak avta ne kliče ničesar). VSE vrednosti so OCENA, izbrane z meritvijo (tools/trki/potiskanje.js). */
var TRKI_POTISK = (function () {
  var T_UDAR = 0.12;    // s od prvega sunka, do katerih je to udarec
  var T_POLNO = 0.20;   // s od prvega sunka, od katerih je potiskanje polno omiljeno
  var T_RAZMIK = 0.35;  // s brez sunka, po katerih je potiskanja konec
  var NAJ = 0.4;        // delež zasuka pri polnem potiskanju (0,25: PIT 60 km/h, 8 m/s brez plina zavrti samo 50°, tests/trki.test.js zahteva nad 60°)
  var K_NOV = 1.3, V_NAJ = 2;   // sunek nad K_NOV-kratnikom najtršega doslej (šteto vsaj V_NAJ m/s) je nov udarec
  var PARI = new WeakMap();     // avto -> [{ o: drugi avto, t: s od prvega sunka, g: s od zadnjega, v: najtrši sunek }]
  function st(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
  // sunek avta o v avto c pri zapiranju vn (m/s) -> delež zasuka: 1 pri udarcu, do NAJ pri dolgem potiskanju
  function sunek(c, o, vn) {
    var L = PARI.get(c), p = null, i, v, f;
    if (!L) PARI.set(c, L = []); if (!(c.potN > 0)) L.length = 0;
    for (i = 0; i < L.length; i++) if (L[i].o === o) p = L[i];
    if (!p) { L.push({ o: o, t: 0, g: 0, v: vn }); c.potN = L.length; return 1; }
    p.g = 0; v = Math.max(p.v, V_NAJ);
    if (vn >= v * K_NOV) { p.t = 0; p.v = vn; return 1; }
    f = p.t > T_UDAR ? 1 - (1 - NAJ) * st((p.t - T_UDAR) / (T_POLNO - T_UDAR)) * (1 - st((vn / v - 1) / (K_NOV - 1))) : 1;
    if (vn > p.v) p.v = vn; return f;
  }
  // -> zasuk dw, omiljen z deležem f: del, ki vrtenje w ustavlja, ostane cel
  function zasuk(w, dw, f) { return dw * w >= 0 ? dw * f : Math.abs(dw) <= Math.abs(w) ? dw : -w + (dw + w) * f; }
  // en korak avta (jedro kliče samo pri c.potN > 0)
  function korak(c, dt) {
    var L = PARI.get(c), n = 0, i, p; if (!L) { c.potN = 0; return; }
    for (i = 0; i < L.length; i++) { p = L[i]; p.t += dt; p.g += dt; if (p.g <= T_RAZMIK) L[n++] = p; }
    L.length = n; c.potN = n;
  }
  return { T_UDAR: T_UDAR, T_POLNO: T_POLNO, T_RAZMIK: T_RAZMIK, NAJ: NAJ, K_NOV: K_NOV, V_NAJ: V_NAJ, sunek: sunek, zasuk: zasuk, korak: korak };
})();
