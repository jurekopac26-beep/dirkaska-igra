/* Trki M5 (prošnja uporabnika 29. 12. 2026: »avtomobili se nenaravno odbijajo, ko se zaletim v njih«): mehki stik avta z avtom v fiziki Nova.
   Naložena je pred js/core.js (index.html, garaza.html) kot js/trki/potisk.js; stran brez te datoteke ima trk kot prej (jedro: STK, varovalka
   typeof). Velja samo za dva avta fizike Nova v načinu trkov »Realistična« (jedro kSoft); Klasična, drugi načini, splet, promet in policija
   ter vožnja brez dotika ostanejo do zadnje števke enaki.

   Zakaj: prej je trk vso hitrost približevanja vzel v enem koraku (1/120 s) in avta razmaknil, nato je udaril drugi vogal in vrtenje obrnil;
   en dotik je bil 10 do 50 ločenih sunkov (docs/trki-realizem.md, »Trki M5«; meritev tools/trki/posnetek.js).

   Kako: stik para ima tri dele. (0) mečkanje: približevanje v stični točki pada kot v pločevini, ki se vda (pojemek A0 + v/TAU), zato traja
   nekaj stotink sekunde in pusti vtis, ki ni globlji od tega, kar udarec te hitrosti naredi sam (p.D); (1) odboj: N_ODB korakov, delež
   odboj(v) hitrosti dotika, nikoli več, kot dovoli sunek mečkanja; (2) naslon: avta drsita ali se porivata, sunek je samo tolikšen, da ne
   gresta drug v drugega. Zmečkana pločevina ostane zmečkana: kolikor in kje se je stran vdala, si avto zapomni ob svojem seznamu vdrtin
   (jedro kRec; nov seznam ob popravilu = nova pločevina) in tam ne nosi več, zato nos ostane v vdrtem boku, avta pa zagozdena. Razpusti se
   (V_NAZAJ) samo prekrivanje čez zmečkano pločevino. Kjer se stranici ploskoma dotikata, nosita obe krajišči (jedro kBear), zato se
   avto ne kotali z vogala na vogal. Globoko zagozdena avta drži pločevina (trenje). Oprijem, ki ga udarec vzame gumam, je izračunan kot pri
   trku v enem koraku (sa, sb) in odvzet sorazmerno s sunkom; nos avta se med dotikom ne suče hitreje, kot ga suče dotik (jedro kTakeS,
   c.nvKs). Udarec, ki je za V_NOV trši od tega, kar je v stiku še ostalo, je nov udarec (škoda, zvok); med mečkanjem šele, če je trši
   od tega, kar je bilo korak prej: vogal, ki se dotakne korak za prvim, je isti trk.
   Stanje je v PARI (ključ je prvi avto para), na avtu so samo c.stkN, število živih parov (0: korak avta ne kliče ničesar), c.nvKs, hitrost
   zadnjega udarca, ter c.stkX in c.stkZ, vsota sunkov, ki jo bere samo slika (render.js crashLean, nagib). Trup priklopnika je telo svojega
   vlačilca: mehki stik ima, kadar vlačilec pelje v fiziki Nova. Vrednosti so OCENA, izbrane z meritvijo. */
var TRKI_STIK = (function () {
  var S = {
    A0: 50, TAU: 0.035,       // m/s², s: pojemek približevanja pri mečkanju je A0 + v/TAU
    DM0: 0.6, DM: 1.1,        // m: toliko se par vda vedno, najgloblji vtis para (kolikor zmoreta strani, kZc)
    D_TOG: 0.18,              // m: toliko manj se vda toga karoserija dirkalnika (formula, LM), vsaka stran posebej: stisnjene pločevine tam ni
    D_PRI: 0.3,               // m: toliko manj prostora ima avto v priklopniku (cisterna in zabojnik se ne vdata), dokler avta ne drži ograja
    N_VER: 4,                 // kolikokrat na korak gre sunek naprej skozi avte, ki so ze naslonjeni (core.js, kVer)
    W_NAS: 0.25,              // nov udarec v se stisnjen par gre globlje vsaj za ta delez svoje poti (sicer po vsoti kvadratov)
    D_NAS: 0.05,              // m: toliko se vda že zmečkana pločevina, ko se avta naslonita
    // EH (K1589): od 5 do 13 m/s hitrosti dotika izgine EH odboja nad E1: energija gre v pločevino, počasni dotiki ostanejo, kot so bili
    E0: 0.22, E1: 0.03, EV: 10, ET: 0.5, EH: 0.6, N_ODB: 4,   // odboj pri lahkem, pri močnem, upad (m/s), brez odboja pod ET (m/s), koraki odboja
    V_NOV: 1.5,               // m/s nad preostankom (med mečkanjem: nad približevanjem korak prej): nov udarec
    T_RAZMIK: 0.12,           // s brez dotika, po katerih je stika konec
    MU_Z: 0.8, G0: 0.1, G1: 0.35,   // trenje zagozdenih avtov, od globine G0 do G1 (m)
    W_OPR: 0.2,               // rad/s: toliko sme ograja v enem koraku obrniti avto, ki ga drugi tišči vanjo, da to ni udarec
    V_NAZAJ: 0.6, K_NAZAJ: 5, REZA: 0.02,   // m/s, 1/s, m: kako hitro se vtis razpusti (globlji hitreje) in koliko ga ostane
    T_OPR: 0.03,              // s od udarca, preden se oprijem, ki ga je vzel, začne vračati
    N_RES: 10,                // največ prehodov med sunkoma točk in trenjem (skupaj, natančno; ustavi se prej)
    NW: 11, NZ: 0.35, NKR: 0.0019, NKP: 0.0016,   // nagib karoserije (samo slika): nihanje (rad/s), dušenje, rad na m/s² sunka vstran in naprej
    NR: 0.06, NP: 0.045       // rad: največji nagib vstran in naprej (kot v zavoju in pri zaviranju, render.js)
  };
  var PARI = new WeakMap(), DRUGI = new WeakMap();   // prvi avto -> [{ a: prvi, o: drugi avto (DRUGI: isti pari po drugem avtu), t: s od udarca, g: s brez dotika, f: del stika, j: korak odboja, c0: hitrost udarca,
                              //   cl: preostalo približevanje (cp: korak prej), P: sunek mečkanja, R: sunek odboja, E: sprememba energije, J0: sunek enega koraka ob udarcu,
                              //   sa, sb: oprijem, ki ga udarec vzame avtu (G), in v koliko s se vrne (T),
                              //   nx, nz: stran dotika; ha, hb: zapis zmečkane pločevine avtov (core.js, kRec), ua, ub: njun del vtisa, ja, jb: ta v m, dz: doslej najgloblje, M: najgloblje, kolikor strani zmoreta,
                              //   ex: globina, v kateri sta bila že pred udarcem (ni njegova), ow: globina, ki jo je dotik naredil sam in še ni spuščena,
                              //   st: strani obeh avtov, odkar je dotik šel okoli vogala }]
  function st(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
  S.odboj = function (v) { return v < S.ET ? 0 : (S.E1 + (S.E0 - S.E1) * Math.exp(-(v - S.ET) / S.EV) * (1 - S.EH * st((v - 5) / 8))) * st((v - S.ET) / 0.5); };
  // vtis, ki ga udarec c (m/s) naredi sam: pot do mirovanja pri pojemku A0 + v/TAU
  S.pot = function (c) { var q = S.A0 * S.TAU; return S.TAU * (c - q * Math.log(1 + c / q)); };
  // nov udarec c pri vtisu d: pločevina se vda do globine p.D, ne globlje (tudi če gume avta še stiskajo); udarec, ki bi šel globlje od DM, naleti na
  // p.s-krat trši avto. k: koliko je tam že zmečkanega (m; d se šteje od tam): zmečkana pločevina je trša, energije se seštevajo (vsaj pol poti pa ostane);
  // m: koliko se strani še lahko vdata (brez tega DM0)
  S.udarec = function (p, c, d, k, m, o) {
    var g = S.pot(c), w = k > 0 ? Math.max(0.5 * g, Math.sqrt(k * k + g * g) - k) : g, h = (k || 0) + (o || 0), M = m === undefined ? S.DM0 : m, r = Math.max(0.1, M - d);
    if (o > 0) w = Math.min(w, Math.max(S.W_NAS * g, Math.sqrt(h * h + g * g) - h));
    p.f = 0; p.j = 0; p.t = 0; p.c0 = c; p.P = p.R = 0; p.M = (k || 0) + M; p.s = g > 1e-9 ? Math.max(1, g / Math.min(w, r)) : 1; p.D = d + g / p.s;
  };
  // približevanje c (m/s) v točki z vtisom d (m) -> približevanje čez h s (točna rešitev, da izid ni odvisen od tega, kje v koraku je dotik), nikoli
  // toliko, da se do p.D ne bi več ustavilo
  S.cilj = function (p, c, d, h) {
    var T = S.TAU / p.s, q = S.A0 * S.TAU, r = p.D - d, v, F, i; if (!(c > 0) || !(r > 0)) return 0;
    v = (c + q) * Math.exp(-h / T) - q; if (!(v > 0)) return 0;
    for (i = 0; i < 4 && v > 0; i++) { F = v * h + T * (v - q * Math.log(1 + v / q)) - r; if (!(F > 1e-6)) break; v -= F / (h + T * v / (q + v)); }
    return v > 0 ? v : 0;
  };
  S.trenje = function (d) { return S.MU_Z * st((d - S.G0) / (S.G1 - S.G0)); };
  S.najdi = function (a, b) {
    var L = PARI.get(a), i; if (!L) return null; if (!(a.stkN > 0)) { L.length = 0; return null; }
    for (i = 0; i < L.length; i++) if (L[i].o === b) return L[i]; return null;
  };
  S.nov = function (a, b) {
    var L = PARI.get(a), N, i, p; if (!L) PARI.set(a, L = []); if (!(a.stkN > 0)) L.length = 0;
    p = { a: a, o: b, t: 0, g: 0, f: 0, j: 0, c0: 0, cl: 0, cp: 0, P: 0, R: 0, E: 0, D: 0, s: 1, J0: 0, sa: { G: 0, T: 0 }, sb: { G: 0, T: 0 }, nx: 0, nz: 0, ha: null, hb: null, ua: 0, ub: 0, ja: 0, jb: 0, dz: 0, M: 0, ow: 0, ex: 0, st: -1, zd: 0 };
    L.push(p); a.stkN = L.length;
    N = DRUGI.get(b); if (!N) DRUGI.set(b, N = []); for (i = N.length - 1; i >= 0; i--) if (!ziv(N[i])) N.splice(i, 1);
    N.push(p); return p;
  };
  // kup: se eden od para (a, b) hkrati dotika še koga? Samo takrat ju lahko kdo tretji potisne globlje, kot gresta sama
  function ziv(p) { var L = PARI.get(p.a); return p.a.stkN > 0 && !!L && p.g <= S.T_RAZMIK && L.indexOf(p) >= 0; }
  function se(c, d) {
    var L = PARI.get(c), N = DRUGI.get(c), i;
    if (L && c.stkN > 0) for (i = 0; i < L.length; i++) if (L[i].o !== d && L[i].g <= S.T_RAZMIK) return true;
    if (N) for (i = 0; i < N.length; i++) if (N[i].a !== d && ziv(N[i])) return true;
    return false;
  }
  S.kup = function (a, b) { return se(a, b) || se(b, a); };
  // en korak avta (jedro kliče samo pri c.stkN > 0)
  S.korak = function (c, dt) {
    var L = PARI.get(c), n = 0, i, p; if (!L) { c.stkN = 0; return; }
    for (i = 0; i < L.length; i++) { p = L[i]; p.t += dt; p.g += dt; if (p.g <= S.T_RAZMIK) L[n++] = p; }
    L.length = n; c.stkN = n;
  };
  // nagib karoserije od sunkov dotika (samo slika, fizika ga ne bere). Karoserija stoji na vzmeteh in za sunkom zaostane: udarjeni od zadaj dvigne nos,
  // tisti, ki je zadel, ga pobesi, udarjeni v bok nagne streho proti tistemu, ki ga je zadel; potem zaniha nazaj in se umiri. N { r, rw, p, pw }: nagib vstran
  // in naprej s hitrostjo (rad, rad/s; r > 0 streha na stran +, p > 0 nos gor); dL, dS: koliko hitrosti (m/s) je sunek avtu dal od zadnje slike, naprej in
  // na stran +; dt: s; sw: mehkoba vzmeti (M.sway). Točna rešitev dušene vzmeti, da je pri 30 in pri 120 slikah na sekundo enako. N.R, N.P: nagib za
  // sliko, mehko ustavljen pri NR in NP
  S.nagib = function (N, dL, dS, dt, sw) {
    var W = S.NW, z = S.NZ * W, wd = W * Math.sqrt(1 - S.NZ * S.NZ), e = Math.exp(-z * dt), co = Math.cos(wd * dt), si = Math.sin(wd * dt) / wd, r = N.r, p = N.p,
      v = N.rw - W * W * S.NKR * sw * dS, u = N.pw + W * W * S.NKP * sw * dL;
    N.r = e * (r * co + (v + z * r) * si); N.rw = e * (v * co - (z * v + W * W * r) * si);
    N.p = e * (p * co + (u + z * p) * si); N.pw = e * (u * co - (z * u + W * W * p) * si);
    N.R = S.NR * sw * Math.tanh(N.r / (S.NR * sw)); N.P = S.NP * sw * Math.tanh(N.p / (S.NP * sw));
    return N;
  };
  return S;
})();
