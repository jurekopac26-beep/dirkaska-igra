/* Šipe, skupna koda za vsa vozila (K202, 24. 12. 2026). Naložena je pred js/core.js (index.html), zato jo jedro vidi v brskalniku in v
   Node testih (tests/lib/core.js); stran brez te datoteke ima šipe kot prej (jedro: SIPE, varovalka typeof). Samo stanje šip
   (c.winOut: 0 vetrobransko, 1 zadnje, 2 leva stran, 3 desna); vožnje, škode in trkov ne spreminja, naključja ne porablja.

   Pravilo (potrdil uporabnik):
   1. ob prvem večjem trku poči vsaj ena šipa: tista na strani udarca;
   2. ob vsakem naslednjem večjem trku še ena: še cela šipa, ki je mestu udarca najbliže;
   3. vse šipe so razbite, preden je vozilo uničeno in ni več vozno: po škodi počijo ena za drugo od D_PRVA do D_VSE. D_VSE je pod
      vsemi pragovi uničenja v jedru (odtrgano kolo od 70 % škode, WRULE.d1; promet 75 %; razbitina 96 %).
   »Večji trk« določi jedro (prag ob klicu: GLASS.amt, ista meja kot steklo na cesti); tu se ne spreminja.
   Odprto (vprašanje uporabniku, docs/sipe-tabela.md): en sam zelo hud udarec, ki vozilo pripelje čez D_VSE in ga hkrati uniči, razbije
   preostale šipe z istim udarcem (nikoli pozneje), ne trk prej.
   Stare meje jedra (stran vozila hudo zadeta, 92 % škode) ostanejo; to pravilo šipe samo dodaja, nikoli jih ne vrača. */
'use strict';
var TRKI_SIPE = (function () {
  var N = 4;            // (šipe jedra: vetrobransko, zadnje, leva stran, desna stran)
  var D_PRVA = 0.42;    // (OCENA) škoda, pri kateri po škodi poči prva šipa (tudi brez večjega trka: veliko drobnih udarcev)
  var D_VSE = 0.66;     // (OCENA) škoda, pri kateri so razbite vse; pod 0,70 (najzgodnejše odtrgano kolo, WRULE.d1)
  // središča šip v merah vozila (x naprej, z v desno; deleži polovice dolžine in širine)
  var MESTO = [[0.35, 0], [-0.45, 0], [0, -1], [0, 1]];
  function razbitih(c) { var w = c.winOut, n = 0, k; if (!w) return 0; for (k = 0; k < N; k++) if (w[k]) n++; return n; }
  function celih(c) { return N - razbitih(c); }
  // -> stran udarca (kot cone škode v jedru): 0 spredaj, 1 zadaj, 2 levo, 3 desno; brez točke (trd pristanek): -1
  function stran(lx, lz, hl, hw) { if (lx == null) return -1; return Math.abs(lx) / hl >= Math.abs(lz) / hw ? (lx >= 0 ? 0 : 1) : (lz < 0 ? 2 : 3); }
  // -> katera še cela šipa poči: na strani udarca, sicer mestu udarca najbližja (brez točke: po vrsti); nobene cele: -1
  function izberi(c, lx, lz) {
    var w = c.winOut, hl = c.m.len * 0.5, hw = c.m.wid * 0.5, s = stran(lx, lz, hl, hw), k, b = -1, bd = Infinity, dx, dz, d;
    if (s >= 0 && !w[s]) return s;
    for (k = 0; k < N; k++) { if (w[k]) continue;
      if (s < 0) return k;
      dx = lx - MESTO[k][0] * hl; dz = lz - MESTO[k][1] * hw; d = dx * dx + dz * dz;
      if (d < bd) { bd = d; b = k; } }
    return b;
  }
  // -> koliko šip mora biti razbitih pri škodi d (0..1)
  function poSkodi(d) { if (!(d >= D_PRVA)) return 0; if (d >= D_VSE) return N; return 1 + Math.floor((d - D_PRVA) / (D_VSE - D_PRVA) * (N - 1)); }
  // en udarec: c.dmg je že škoda po njem; vecji = udarec je večji trk (odloči jedro). -> število šip, ki jih je razbil
  function udarec(c, vecji, lx, lz) {
    var w = c.winOut, n0, n, need, k;
    if (!w) return 0;
    n0 = n = razbitih(c); need = poSkodi(c.dmg);
    if (vecji && need < n0 + 1) need = n0 + 1;
    if (need > N) need = N;
    while (n < need) { k = izberi(c, lx, lz); if (k < 0) break; w[k] = 1; n++; }
    return n - n0;
  }
  return { N: N, D_PRVA: D_PRVA, D_VSE: D_VSE, razbitih: razbitih, celih: celih, stran: stran, izberi: izberi, poSkodi: poSkodi, udarec: udarec };
})();
