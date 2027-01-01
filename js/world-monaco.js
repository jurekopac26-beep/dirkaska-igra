/* Monte Carlo, Monako: mesto ob progi po OpenStreetMap (© OpenStreetMap contributors, ODbL) in relief po Copernicus DEM GLO-30.
   Podatki: js/data/monaco.js (MC_DATA, zgradi tools/monaco/build.py; os igre teče po kartirani cesti, mesto se zato pokrije skoraj brez upogibanja).
   World.monaco.H(x, z): višina tal (ob progi višina ceste, dlje relief); World.monaco.lc(x, z): raba tal (1 trata, 2 gozd, 3 plaža, 4 skala);
   World.monaco.build(ctx): stavbe, ulice, stopnice, zidovi, drevje, obala, pomoli, čolni, bazeni, predor, svetilke, daljni relief.
   Os, širina in višina ceste ter fizika se tu ne spreminjajo. Brez napisov in imen; dan dirke (redarji, zapore ulic) je v js/world-monaco-dan.js. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const MC_ZLIJ = new WeakMap(), MC_MEGLA = { configurable: true, enumerable: true, get() { return undefined; }, set(L) { const z = MC_ZLIJ.get(this); Object.defineProperty(this, 'fogOut', { configurable: true, enumerable: true, writable: true, value: z(L) }); } };   // (an accessor that holds nothing of the world: docs/nestabilni-testi.md, 51)
  const API = World.api;
  const { GB, Chunks, TAU, box, cone, cyl, ico, clamp, lerp, sstep, nearest, rng, vary, inPoly } = API;
  let T, P = null;
  API.sync.push(() => { ({ T } = API); P = null; });

  function prep() {
    const D = MC_DATA, d = D.dem, bin = atob(d.b64), dem = new Float32Array(bin.length);
    for (let i = 0; i < bin.length; i++) dem[i] = bin.charCodeAt(i) * d.step;
    const l = D.lc, lc = new Uint8Array(l.nx * l.nz); for (let i = 0, k = 0; i < l.rle.length; i += 2) { lc.fill(l.rle[i], k, k + l.rle[i + 1]); k += l.rle[i + 1]; }
    const sea = []; let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
    for (let i = 0; i < D.sea.length; i += 2) { const x = D.sea[i] / 10, z = D.sea[i + 1] / 10; sea.push([x, z]); bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); }
    // morje v mrežo 2 m (vrstično polnjenje mnogokotnika)
    const sc = 2, snx = Math.ceil(d.nx * d.cell / sc), snz = Math.ceil(d.nz * d.cell / sc), sm = new Uint8Array(snx * snz);
    for (let j = 0; j < snz; j++) { const z = d.z0 + (j + 0.5) * sc, xs = [];
      for (let a = 0, b = sea.length - 1; a < sea.length; b = a++) { const x1 = sea[a][0], z1 = sea[a][1], x2 = sea[b][0], z2 = sea[b][1]; if ((z1 > z) !== (z2 > z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1)); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - d.x0) / sc - 0.5)), i1 = Math.min(snx - 1, Math.floor((xs[k + 1] - d.x0) / sc - 0.5)); for (let i = i0; i <= i1; i++) sm[j * snx + i] = 1; } }
    const tu = T.def.tunnel || [0.54, 0.69];
    P = { D, d, dem, l, lc, sea, sb: [bx0, bz0, bx1, bz1], sc, snx, snz, sm, ts0: tu[0] * T.len, ts1: tu[1] * T.len };
  }
  function demAt(x, z) {
    const d = P.d, fx = clamp((x - d.x0) / d.cell, 0, d.nx - 1.001), fz = clamp((z - d.z0) / d.cell, 0, d.nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = j * d.nx + i, e = P.dem;
    return (e[a] * (1 - u) + e[a + 1] * u) * (1 - v) + (e[a + d.nx] * (1 - u) + e[a + d.nx + 1] * u) * v;
  }
  function inSea(x, z) {
    const d = P.d, i = Math.floor((x - d.x0) / P.sc), j = Math.floor((z - d.z0) / P.sc);
    if (i < 0 || j < 0 || i >= P.snx || j >= P.snz) return demAt(x, z) < 0.5;
    return P.sm[j * P.snx + i] === 1;
  }
  function lcAt(x, z) {
    if (!P) prep();
    const l = P.l, i = Math.floor((x - l.x0) / l.cell), j = Math.floor((z - l.z0) / l.cell);
    return i < 0 || j < 0 || i >= l.nx || j >= l.nz ? 0 : P.lc[j * l.nx + i];
  }
  const tunK = (s) => sstep(P.ts0 - 30, P.ts0, s) * sstep(P.ts1 + 30, P.ts1, s);   // 1 v predoru, 0 zunaj
  // brežina med zgornjo in pristaniško cesto pri 2200–2350 m: tla ob spodnji cesti (v 8-metrski mreži bi sicer obveljala zgornja cesta), nad njimi stojijo stavbe (DOD)
  const POD = [[274, 37.2], [300, 39.2], [331, 38], [331, 42], [322, 46], [300, 46], [274, 42]];
  // nabrežna cesta (OSM 699218006) med spodnjo in zgornjo cesto: v resnici je v višini obale, višinski model ima tu strmino do zgornje ceste
  const AVK = [[58, 22.2], [152, 22.5], [153, 30.5], [215.5, 30.5], [215.5, 36], [147, 36], [90, 31], [66, 31.5], [58, 30]];
  // ulica ob progi za predorom teče v višini proge pod opornim zidom in stavbo (BLV); pod strehama stavb nad njo so tla v višini spodnje etaže (STR), da breg ne gleda skozi streho
  const BLV = [[429, 29], [533, 29], [533, 20], [560, 20], [560, 36.4], [549, 39.2], [534, 42.6], [511, 47.9], [496, 51], [480, 53], [424, 54], [424, 37], [429, 37]],
    STR = [[346, 34], [346, 30.5], [372, 22.5], [456, 22.5], [456, 26], [428, 26], [428, 34]];
  // Portier: javni model višin ima v krožišču pod viaduktom (OSM 92627405) in ploščadjo (OSM 1470365896) lažen, zglajen hrib do 18 m; krožišče je v resnici v ravnini proge.
  // Obris je zunanji rob pločnika krožišča; proti severu in severovzhodu se teren dvigne v pravi breg.
  const KRZ = [[776, -262], [776, -278], [779, -290], [782.5, -304], [785.5, -318], [790, -329], [797, -337], [806, -342.5], [816, -344.5], [826, -344.5], [835, -342.5], [843, -336.5], [848.5, -328], [851.5, -316], [852.5, -303], [851, -292], [846, -281], [840, -272], [832, -262], [820, -255], [800, -255]];
  // Viadukt čez krožišče (OSM 92627405): [zahodni rob, vzhodni rob, višina voznice], južno in severno od proge; ploščad ob njem (OSM 1470365896), južni in severni del.
  const VIJ = [[[776.9, -216.8], [787.5, -216.8], 12.8], [[786.7, -248], [796.3, -245.2], 14.4], [[788.6, -254.5], [799.3, -255.75], 14.8]];
  const VIS = [[[794.1, -274.35], [804.4, -274.85], 14.9], [[795.6, -281], [805.8, -281], 15], [[800, -301.7], [809.8, -299.7], 15.1], [[803.9, -324.1], [813.7, -322.5], 15.9], [[804.6, -329.2], [814.6, -329], 16.2], [[806.4, -342.5], [816.5, -342.3], 17], [[806.9, -346.8], [816.9, -345.4], 17.2], [[809.7, -368.3], [819.7, -367.1], 18.7]];
  const PLJ = [[799.2, -255.8], [803.9, -256], [809.3, -255.9], [813.6, -255.3], [816.1, -254.4], [817.3, -252.9], [817.4, -251.5], [815.3, -243.1], [803, -204.3], [798.8, -205.9], [795.1, -207.6], [791.5, -209.4], [785.9, -211]];
  const PLS = [[804.4, -274.85], [810.4, -274.7], [817.9, -273.6], [823.3, -271.9], [824.7, -278.2], [828.3, -277.6], [834.7, -301], [831, -301.9], [834.7, -318.5], [831.7, -320.8], [832.9, -322.6], [828, -326.3], [826.6, -324.9], [822.5, -327.6], [822.3, -325.8], [814.2, -326.3]];
  const PTL = [VIJ, VIS].map((V) => V.map((q) => q[0]).concat(V.map((q) => q[1]).reverse())).concat([PLJ, PLS, [[752, -234], [754.3, -244.2], [758, -252.3], [780.5, -253], [788, -217], [787, -206], [760, -214]]]);
  // true: tam stoji viadukt, ploščad, klančina s portaloma ali stavba ob njej (rob 1,5 m)
  const port = (x, z) => x > 748 && x < 840 && z > -372 && z < -202 && PTL.some((p) => inPoly(p, x, z) || inPoly(p, x + 1.5, z) || inPoly(p, x - 1.5, z) || inPoly(p, x, z + 1.5) || inPoly(p, x, z - 1.5));
  const krz = (x, z, d) => {
    let q = 0;
    if (!inPoly(KRZ, x, z)) { q = 1e9; for (let i = 0, j = KRZ.length - 1; i < KRZ.length; j = i++) { const a = KRZ[j], b = KRZ[i], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); q = Math.min(q, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } }
    const k = 9.6 - 1.6 * Math.max(0, Math.min(1, (x - 785) / 60)) + 0.5 * Math.max(0, Math.min(1, (-272 - z) / 66)), w = 3 + 21 * Math.max(sstep(786, 800, x), sstep(-320, -344, z));
    return lerp(Math.min(d, k), d, sstep(0, w, q));
  };
  // Nabrežje pod Skalo ob predzadnjem ovinku: cesta nad njim (OSM 169297863 in 712182870) teče po opornem zidu, pod njo stoji dolga stavba (OSM 161885377);
  // javni model višin je tam zglajen v klanec od morja do skale. Višina ceste je ocena. ANT: sredina ceste, NBZ: oporni zid ob izletni coni (oboje x, z).
  const ANT = [[-5, 545.2], [52.3, 551.3], [57.2, 553.4], [72.7, 556.4], [94, 563.7], [118.4, 564.5], [140.8, 563.9], [258.5, 558.6], [375.7, 552.7]], NBZ = [[-5.5, 541.6], [5, 543.1], [14, 543.6], [44, 543.3], [49, 542.7], [55.5, 541.1], [62.9, 537.2], [68.3, 531.7]];
  const naX = (L, x) => { let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return lerp(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])))); }, antY = (x) => 5.8 + 0.028 * (x + 5);
  const nabP = (x, z) => x > -5.5 && x < 80 && z > 531 && z < 565 && z < naX(ANT, x) + 5 && z > (x < 68.3 ? naX(NBZ, x) : 547.5);   // plošča ceste nad opornim zidom
  const nab = (x, z) => x > -5 && x < 330 && z > 522 && z < 570 && (Math.abs(z - naX(ANT, x)) < 3.2 || x > 67.5 && x < 305 && z > 529.5 - 0.027 * (x - 68) && z < 557);   // cesta in stavba: tam ni rastlin
  // KRIŽIŠČE POD SKALO OB ZADNJIH OVINKIH (x −175…−4, z 486…560): ulici 166558481 in 8056043 se po OSM končata na cesti proge (vozlišče pri −36, 522), 30-metrski model višin pa je
  // tu zaradi bližine Skale do 13 m previsok. Tla se zato od vozlišča dvigajo s 12,5 % (proti nabrežju s 5,5 %), naprej strmeje do višine modela (nagibi so ocena); ulica 4227242
  // leži pred ustjem predora (80378485) v useku USK.
  const USK = [-57, 531, -48, 524, -43, 518], usk = (x, z) => { let d = 1e9; for (let i = 0; i < 4; i += 2) { const ax = USK[i], az = USK[i + 1], bx = USK[i + 2] - ax, bz = USK[i + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))); d = Math.min(d, Math.hypot(x - ax - t * bx, z - az - t * bz)); } return d; };
  const rskY = (x, z) => { const r = Math.hypot(x + 36, z - 522); return 4.95 + lerp(0.125, 0.055, sstep(-42, -16, x)) * Math.min(r, 36) + 0.14 * Math.max(0, Math.min(r, 64) - 36) + 0.2 * Math.max(0, Math.min(r, 96) - 64) + 0.22 * Math.max(0, r - 96); };
  const rsk = (x, z, h0) => { const zn = 511 + 0.5 * Math.min(0, x + 100), zj = 546.5 + 0.47 * Math.min(0, x + 95), w = sstep(-172, -118, x) * (1 - sstep(-12, -4, x)) * sstep(zn, zn + 10, z) * (1 - sstep(zj, zj + 13, z));
    if (w <= 0) return h0; const y = lerp(h0, rskY(x, z), w); return x > -66 && x < -36 && z > 510 && z < 541 ? Math.min(y, lerp(lerp(3.9, 4.5, Math.max(0, Math.min(1, (x + 54) / 9))), y, sstep(3.2, 8, usk(x, z)))) : y; };
  // RIBNIK V VRTOVIH (relacija OSM 18306231, levo pri 966 m): tla so okrog njega izravnana na 42 m; model višin s celico 30 m tam pada za 4 m in voda bi stala v betonski kadi
  const rbn = (x, z, h) => { if (x < 529 || x > 584 || z < -251 || z > -197) return h; const q = MC_DATA.basins[9]; let m = 1e9, i = false;
    for (let k = 0, j = q.length - 2; k < q.length; j = k, k += 2) { const ax = q[j] / 10, az = q[j + 1] / 10, bx = q[k] / 10 - ax, bz = q[k + 1] / 10 - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1), 0, 1);
      m = Math.min(m, Math.hypot(x - ax - bx * t, z - az - bz * t)); if ((az > z) !== (az + bz > z) && x < bx * (z - az) / bz + ax) i = !i; }
    return i ? 42 : lerp(42, h, sstep(5, 18, m)); };
  function H(x, z) {
    if (x > 761 && x < 789 && z > -253 && z < -212) return 10 + 2 * Math.max(0, Math.min(1, (z + 252) / 36));   // klančina v predor (OSM 176334446) in odsek viadukta pred portalom
    if (!P) prep();
    if (inSea(x, z)) return -12;
    if (x > 274 && x < 332 && z > 36 && z < 47 && inPoly(POD, x, z)) return 2.4;
    if (x > 58 && x < 216 && z > 22 && z < 36.5 && inPoly(AVK, x, z)) return 2.4;
    if (x > 424 && x < 560 && z > 20 && z < 54 && inPoly(BLV, x, z)) return 6.2 + 1.1 * Math.max(0, Math.min(1, (x - 424) / 42));
    if (x > 346 && x < 456 && z > 22 && z < 34 && inPoly(STR, x, z)) return 24;
    let d0 = Math.max(1.4, demAt(x, z));
    if (x > 748 && x < 880 && z > -372 && z < -228) d0 = krz(x, z, d0);
    if (x > -4 && x < 330 && z > 496 && z < 578) { const a = naX(ANT, x), k = sstep(300, 330, x);
      if (z > (x < 72 ? 551.6 : 547) && z < a + 12) return lerp(antY(x) - (x < 72 ? 0.3 : 0), d0, k);
      if (x > 62 && z <= 547) d0 = lerp(2.3, d0, k); }
    const n = nearest(x, z), RS = x < -4 && x > -172 && z > 474 && z < 560;
    if (n.i < 0) return RS ? rsk(x, z, d0) : rbn(x, z, d0);
    const dist = Math.max(0, Math.abs(n.lat) - n.bar), hy = T.hy[n.i], tk = tunK(n.i * T.ds), y = Math.max(1.4, lerp(hy, d0, lerp(sstep(6, 60, dist), sstep(4, 34, dist), tk)));
    return RS ? rsk(x, z, y) : rbn(x, z, y);
  }

  /* ---- čolni in jahte: pet vrst po dolžini, tri stopnje podrobnosti po razdalji do proge ----
     Lega, dolžina in smer so iz podatkov (boats), širina je 0,3 dolžine; vrsta, barve in oprema so izmišljene (vira zanje ni). Vsak čoln ima svoj
     generator (seme po zaporedni številki), zato naključja okolice (R) ostanejo ista in čoln je iste vrste v vseh stopnjah. Krajevne mere so
     [u proti premcu, y nad vodo, v vstran]. Vse gre v zlito mrežo far: brez novih klicev risanja in brez senc (temine so v barvah oglišč).
     Meji (near, mid): do 48 m podrobni, do 84 m brez drobne opreme, dlje poenostavljeni, nad 80 m (čolni nad 11 m: 130 m) samo obris, velike jahte (nad 20 m) nikoli obris; pri nizki podrobnosti
     je prva meja 34 m, srednjih ni. Kar je novo od kroga 8, jemlje naključja iz rx, zato ostanejo vrsta, barve in oprema prejšnjih čolnov iste.
     Vrne višino luči nad vodo za vsak čoln (po mestu v boats). */
  function boats(BT, far, dg) {
    const low = API.LOD && API.LOD.tier === 0, near = low ? 34 : 48, mid = low ? near : 84, lamp = [], UP = [0, 1, 0], AFT = [-1, 0, 0], FWD = [1, 0, 0];
    const WHITE = [0.97, 0.97, 0.98], PALE = [0.86, 0.87, 0.89], GREY = [0.66, 0.68, 0.7], DARK = [0.2, 0.21, 0.23], GLASS = [0.1, 0.14, 0.2], SHINE = [0.4, 0.5, 0.6], STEEL = [0.86, 0.88, 0.9], RAIL = [0.6, 0.66, 0.74], DECK = [0.89, 0.89, 0.88], TEAK = [0.74, 0.55, 0.35];
    const PAINT = [[0.3, 0.46, 0.74], [0.6, 0.71, 0.8], [0.95, 0.9, 0.8], [0.72, 0.75, 0.78], [0.72, 0.29, 0.25], [0.36, 0.62, 0.6]], LINE = [[0.15, 0.27, 0.52], [0.15, 0.27, 0.52], [0.68, 0.15, 0.13], [0.28, 0.54, 0.78], [0.18, 0.42, 0.38]],
      CUSH = [[0.92, 0.86, 0.73], [0.92, 0.86, 0.73], [0.74, 0.77, 0.8], [0.4, 0.51, 0.65], [0.72, 0.54, 0.4]], TARP = [[0.2, 0.36, 0.62], [0.8, 0.73, 0.6], [0.58, 0.61, 0.65], [0.24, 0.42, 0.36], [0.17, 0.28, 0.5]],
      TUBE = [[0.6, 0.62, 0.66], [0.93, 0.93, 0.94], [0.2, 0.36, 0.62], [0.84, 0.34, 0.16]], MOTOR = [[0.3, 0.32, 0.35], [0.92, 0.92, 0.94], [0.48, 0.51, 0.55]], FEND = [[0.96, 0.96, 0.94], [0.96, 0.96, 0.94], [0.3, 0.45, 0.74], [0.22, 0.34, 0.6]];
    let g, X, Z, cr, sr, lev, rx;   // lev: stopnja podrobnosti trenutnega čolna (2 blizu, 1 srednje, 0 daleč); rx: generator drobne opreme (r vrste in barv ostane isti)
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const pick = (r, a) => a[Math.floor(r() * a.length)], paint = (r) => { const w = r() < 0.7, c = pick(r, PAINT); return w ? WHITE : c; };
    const wp = (p) => [X + cr * p[0] - sr * p[2], p[1], Z + sr * p[0] + cr * p[2]], wn = (u, y, v) => { const l = Math.hypot(u, y, v) || 1; return [(cr * u - sr * v) / l, y / l, (sr * u + cr * v) / l]; };
    // ploskev a-b-c(-d), obrnjena proti o; a in b v barvi lo, c in d v hi; normala je malo privzdignjena (up), da beli boki v senci niso temno sivi
    const face = (a, b, c, d, o, lo, hi = lo, up = 0.42) => {
      const p = d ? c : b, q = d || c, e = d ? b : a, x1 = p[0] - a[0], y1 = p[1] - a[1], z1 = p[2] - a[2], x2 = q[0] - e[0], y2 = q[1] - e[1], z2 = q[2] - e[2];
      let nu = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nv = x1 * y2 - y1 * x2; const l = Math.hypot(nu, ny, nv) || 1, s = nu * o[0] + ny * o[1] + nv * o[2] < 0 ? -1 : 1;
      const n = wn(s * nu / l, s * ny / l + up, s * nv / l), A = wp(a), B = wp(b), C = wp(c), E = d && wp(d);
      if (s > 0) { g.triN(A, B, C, n, n, n, lo, lo, hi); if (E) g.triN(A, C, E, n, n, n, lo, hi, hi); } else { g.triN(A, C, B, n, n, n, lo, hi, lo); if (E) g.triN(A, E, C, n, n, n, lo, hi, hi); } };
    const film = (a, b, c, d, lo, hi) => { face(a, b, c, d, UP, lo, hi); face(a, b, c, d, [0, -1, 0], lo, hi, 0.9); };   // steklo, platno: vidno z obeh strani
    const post = (u, v, y0, y1, c = RAIL, w = 0.02, tip = lev < 2) => { for (const s of [1, -1]) face([u - w, y0, v - w], [u + w, y0, v + w], tip ? [u, y1, v] : [u + w, y1, v + w], tip ? null : [u - w, y1, v - w], [s, 0, -s], c, c, 1.2); };
    // tristranična palica a–b (jambor, bum, vrv, noga loka)
    const bar = (a, b, r0, c, r1 = r0) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; d[0] /= l; d[1] /= l; d[2] /= l;
      const h = Math.hypot(d[0], d[2]), p = h > 0.1 ? [-d[2] / h, 0, d[0] / h] : [1, 0, 0], q = [d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]], o = [0, 1, 2].map((k) => { const t = k * TAU / 3 + 0.5, x = Math.cos(t), y = Math.sin(t); return [p[0] * x + q[0] * y, p[1] * x + q[1] * y, p[2] * x + q[2] * y]; });
      const at = (e, k, r) => [e[0] + o[k][0] * r, e[1] + o[k][1] * r, e[2] + o[k][2] * r];
      for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; face(at(a, k, r0), at(a, j, r0), at(b, j, r1), r1 && at(b, k, r1), [o[k][0] + o[j][0], o[k][1] + o[j][1], o[k][2] + o[j][2]], c); } };
    // blazina ali zaboj: zadaj u0 (polovična širina w0, dno y0), spredaj u1 (w1, y1), višina h, zgornji rob umaknjen za e
    const pad = (u0, u1, w0, w1, y0, y1, h, cs, ct, v = 0, e = 0.05, k0 = 0) => {
      const b = [[u0, y0, v - w0], [u0, y0, v + w0], [u1, y1, v + w1], [u1, y1, v - w1]], t = [[u0 + e, y0 + h, v - w0 + e], [u0 + e, y0 + h, v + w0 - e], [u1 - e, y1 + h, v + w1 - e], [u1 - e, y1 + h, v - w1 + e]], o = [AFT, [0, 0, 1], FWD, [0, 0, -1]], lo = sh(cs, 0.78);
      for (let k = k0; k < 4; k++) face(b[k], b[(k + 1) % 4], t[(k + 1) % 4], t[k], o[k], lo, cs); face(t[0], t[1], t[2], t[3], UP, ct); };
    // obris s prirezanim sprednjim delom (zadaj ua, od ub naprej ožje do uf) in pas med dvema obrisoma; y: število ali [zadaj, sredina, spredaj]; robovi 0 in 4 bok, 1–3 spredaj, 5 zadaj
    const outl = (ua, ub, uf, wa, wb, wf) => [[ua, wa], [ub, wb], [uf, wf], [uf, -wf], [ub, -wb], [ua, -wa]], yo = (y, i) => y.length ? y[[0, 1, 2, 2, 1, 0][i]] : y, ALL = [0, 1, 2, 3, 4, 5], OPEN = [0, 1, 2, 3, 4], FRONT = [1, 2, 3];
    const ring = (A, ya, B, yb, lo, hi, es = ALL, two = 0) => { for (const i of es) { const j = (i + 1) % 6, a = [A[i][0], yo(ya, i), A[i][1]], b = [A[j][0], yo(ya, j), A[j][1]], c = [B[j][0], yo(yb, j), B[j][1]], d = [B[i][0], yo(yb, i), B[i][1]], o = [A[i][1] - A[j][1], 0, A[j][0] - A[i][0]];
      face(a, b, c, d, o, lo, hi); if (two) face(a, b, c, d, [-o[0], 0, -o[2]], sh(lo, two), sh(hi, two)); } };
    const cap = (A, y, c) => { const p = (i) => [A[i][0], yo(y, i), A[i][1]]; face(p(0), p(1), p(4), p(5), UP, c); face(p(1), p(2), p(3), p(4), UP, c); };
    const grow = (A, k) => A.map((p) => [p[0] + Math.sign(p[0] - (A[0][0] + A[2][0]) / 2) * k, p[1] + Math.sign(p[1]) * k]);
    // trup: postaje t od krme (0) do premca (1); rob palube P (dvignjen proti premcu), vodna črta Q (ožja, premec poševen za rake), barvni pas do M
    const plan = (t, st, tm, e, q) => t < tm ? st + (1 - st) * Math.sin(Math.PI / 2 * t / tm) : Math.pow(Math.max(0, 1 - Math.pow((t - tm) / (1 - tm), e)), q);
    const hull = (ts, u0, u1, w, pd, pw, h0, h1, rake, ch, cl) => {
      const n = ts.length - 1, P = ts.map((t) => [lerp(u0, u1, t), h0 + h1 * t * t, w * plan(t, ...pd)]), Q = ts.map((t) => [lerp(u0, u1, t) - rake * t * t * t * t, -0.15, w * 0.86 * plan(t, ...pw)]), M = P.map((p, i) => mix(Q[i], p, 0.33 / (p[1] + 0.15)));
      const N = (i, s, up) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], du = b[0] - a[0], dv = b[2] - a[2]; return wn(-dv, up * Math.hypot(du, dv), s * du); }, lo = sh(ch, 0.84), far1 = n < 4, bands = far1 ? [[Q, P, mix(lo, cl, 0.5), ch, 0.12, 0.45]] : [[Q, M, cl, cl, 0.1, 0.12], [M, P, lo, ch, 0.12, 0.5]];
      for (const s of [1, -1]) { const m = (p) => wp([p[0], p[1], s * p[2]]);
        for (let i = 0; i < n; i++) for (const [A, B, c0, c1, n0, n1] of bands) { const a = m(A[i]), b = m(A[i + 1]), c = m(B[i + 1]), d = m(B[i]), na = N(i, s, n0), nb = N(i + 1, s, n0), nc = N(i + 1, s, n1), nd = N(i, s, n1);
          if (s > 0) { g.triN(a, b, c, na, nb, nc, c0, c0, c1); g.triN(a, c, d, na, nc, nd, c0, c1, c1); } else { g.triN(a, c, b, na, nc, nb, c0, c1, c0); g.triN(a, d, c, na, nd, nc, c0, c1, c1); } } }
      const w2 = (p, s) => [p[0], p[1], s * p[2]]; for (const [A, B, c0, c1] of bands) face(w2(A[0], 1), w2(A[0], -1), w2(B[0], -1), w2(B[0], 1), AFT, c0, c1);
      const seg = (A, t) => { let i = 0; while (i < n - 1 && t > ts[i + 1]) i++; return mix(A[i], A[i + 1], (t - ts[i]) / (ts[i + 1] - ts[i])); };
      return { P, Q, n, at: (t) => seg(P, t), skin: (t, f, s, k = 0) => { const m = mix(seg(Q, t), seg(P, t), f); return [m[0], m[1], s * (m[2] + k)]; } }; };
    // paluba: kokpit (postaje 0..kc) je vdolbina z dnom yf in robom rim, naprej rahlo izbočena (crown)
    const deck = (h, kc, rim, yf, cd, cf, crown = 0.05) => { const P = h.P, n = h.n, I = P.map((p, i) => [p[0] + (i ? 0 : 0.16), p[1], Math.max(0, p[2] - rim)]), lo = sh(cd, 0.42), hi = sh(cd, 0.76), cn = (i) => [P[i][0], P[i][1] + (i === kc && kc ? 0 : crown * P[i][2]), 0];
      for (const s of [1, -1]) for (let i = 0; i < n; i++) { const q = (p, y = p[1]) => [p[0], y, s * p[2]];
        if (i < kc) { face(q(P[i]), q(P[i + 1]), q(I[i + 1]), q(I[i]), UP, cd); face(q(I[i], yf), q(I[i + 1], yf), q(I[i + 1]), q(I[i]), [0, 0, -s], lo, hi); }
        else if (i < n - 1) face(q(P[i]), q(P[i + 1]), cn(i + 1), cn(i), UP, sh(cd, 0.95), cd); else face(q(P[i]), q(P[n]), cn(i), null, UP, sh(cd, 0.95), cd); }
      const x = (i, y, s) => [I[i][0], y, s * I[i][2]];
      for (let i = 0; i < kc; i++) face(x(i, yf, -1), x(i, yf, 1), x(i + 1, yf, 1), x(i + 1, yf, -1), UP, cf, sh(cf, 0.86));
      if (kc) { face(x(kc, yf, -1), x(kc, yf, 1), x(kc, I[kc][1], 1), x(kc, I[kc][1], -1), AFT, lo, hi); face(x(0, yf, -1), x(0, yf, 1), x(0, I[0][1], 1), x(0, I[0][1], -1), FWD, lo, hi); face([P[0][0], P[0][1], -P[0][2]], [P[0][0], P[0][1], P[0][2]], x(0, I[0][1], 1), x(0, I[0][1], -1), UP, cd); } };
    // ponjava čez postaje ka..kb: viseč rob ob boku in greben po sredini
    const cover = (h, ka, kb, c, top) => { const n = h.n, lo = sh(c, 0.62), e = (i, s) => { const p = h.P[i]; return [p[0] + (i === n ? 0.03 : i ? 0 : -0.03), p[1] + 0.03, s * (p[2] + (i === n ? 0 : 0.03))]; }, b = (i, s) => { const p = mix(h.P[i], h.Q[i], 0.3); return [p[0] + (i === n ? 0.04 : 0), p[1], s * (p[2] + 0.05)]; }, m = (i) => [h.P[i][0], h.P[i][1] + 0.03 + (i === n ? 0 : top * (i ? 1 : 0.6) * Math.min(1, h.P[i][2] + 0.1)), 0];
      for (const s of [1, -1]) for (let i = ka; i < kb; i++) { face(b(i, s), b(i + 1, s), e(i + 1, s), e(i, s), [0, 0, s], lo, c); if (i + 1 === n) face(e(i, s), e(n, s), m(i), null, UP, c, sh(c, 1.18), 0.1); else face(e(i, s), e(i + 1, s), m(i + 1), m(i), UP, c, sh(c, 1.18), 0.1); }
      if (!ka) { face(e(0, 1), e(0, -1), m(0), null, AFT, c, sh(c, 1.1)); face(b(0, 1), b(0, -1), e(0, -1), e(0, 1), AFT, lo, c); } };
    // ograja po robu palube od postaje ka do premca
    const rail = (h, ka, hr, w = 0.07) => { const P = h.P, n = h.n; for (const s of [1, -1]) for (let i = ka; i < n; i++) { const p = (j, k) => j === n ? [P[n][0] - 0.06 - k, P[n][1] + hr, 0] : [P[j][0], P[j][1] + (j === ka ? 0.06 : hr), s * Math.max(0, P[j][2] - 0.07 - k)];
        face(p(i, 0), p(i + 1, 0), p(i + 1, w), p(i, w), UP, RAIL); if (lev > 1 && i > ka) { const e = (q) => [q[0], q[1] - hr * 0.5, q[2]]; face(e(p(i, 0)), e(p(i + 1, 0)), e(p(i + 1, w * 0.5)), e(p(i, w * 0.5)), UP, RAIL); } if (i > ka && lev > 1) post(P[i][0], s * (P[i][2] - 0.1), P[i][1], P[i][1] + hr, RAIL, 0.026, 1); } post(P[n][0] - 0.1, 0, P[n][1], P[n][1] + hr, RAIL, 0.026, 1); };
    const fend = (h, ts, c, r = 0.12) => { for (const t of ts.slice(0, lev + 1)) for (const s of [1, -1]) { const a = h.skin(t, 0.86, s), b = h.skin(t, 0.45, s), y0 = b[1], y1 = a[1], v0 = b[2], v1 = a[2], k = s * r * 1.7, u = a[0], lo = sh(c, 0.92);
        if (lev < 2) { face([u - r, y0, v0 + k * 0.6], [u + r, y0, v0 + k * 0.6], [u + r, y1, v1 + k * 0.6], [u - r, y1, v1 + k * 0.6], [0, 0, s], lo, c, 1.4); continue; }
        face([u - r, y0, v0], [u, y0, v0 + k], [u, y1, v1 + k], [u - r, y1, v1], [-1, 0, s], lo, c, 1.4); face([u, y0, v0 + k], [u + r, y0, v0], [u + r, y1, v1], [u, y1, v1 + k], [1, 0, s], lo, c, 1.4); } };
    const port = (h, t0, t1, f0, f1, k = lev > 1 ? 0.02 : 0.07) => { for (const s of [1, -1]) face(h.skin(t0, f0, s, k), h.skin(t1, f0, s, k), h.skin(t1, f1, s, k), h.skin(t0, f1, s, k), [0, 0, s], GLASS, sh(GLASS, 1.5)); };
    const flat = (u0, u1, w0, w1, y0, y1, c, v = 0, c1 = c) => face([u0, y0, v - w0], [u0, y0, v + w0], [u1, y1, v + w1], [u1, y1, v - w1], UP, c, c1);   // vodoravna ploskev
    const step = (h, pl, c) => { const u = h.P[0][0], w = h.P[0][2]; if (lev < 2) flat(u - pl, u, w * 0.84, w * 0.94, 0.32, 0.32, c); if (lev === 1) face([u - pl, 0.05, -w * 0.84], [u - pl, 0.05, w * 0.84], [u - pl, 0.32, w * 0.84], [u - pl, 0.32, -w * 0.84], AFT, sh(WHITE, 0.78), WHITE); if (lev > 1) pad(u - pl, u + 0.02, w * 0.84, w * 0.94, 0.12, 0.12, 0.2, WHITE, c, 0, 0.03); };   // krmna ploščad
    // platnena streha na štirih nogah
    const roof = (h, t0, t1, w, y, c) => { const a = h.at(t0), b = h.at(t1); pad(a[0], b[0], w, w * 0.94, y - 0.06, y, 0.12, sh(c, 0.9), c, 0, 0.12); for (const s of [1, -1]) { post(a[0] + 0.15, s * w * 0.92, a[1], y); post(b[0] - 0.15, s * w * 0.88, b[1], y); } };
    // lok z radarjem čez kokpit
    const arch = (h, t, w, y0, y1, c) => { const u = h.at(t)[0]; if (lev < 2) { film([u - 0.42, y1 - 0.12, -w * 0.84], [u - 0.42, y1 - 0.12, w * 0.84], [u - 0.16, y1 + 0.12, w * 0.84], [u - 0.16, y1 + 0.12, -w * 0.84], c, c); for (const s of [1, -1]) film([u + 0.1, y0, s * w], [u + 0.42, y0, s * w], [u - 0.25, y1, s * w * 0.84], null, c, c); return; }
      for (const s of [1, -1]) bar([u + 0.25, y0, s * w], [u - 0.3, y1, s * w * 0.8], 0.13, c, 0.1); bar([u - 0.3, y1, -w * 0.84], [u - 0.3, y1, w * 0.84], 0.13, c); pad(u - 0.52, u - 0.08, 0.22, 0.22, y1 + 0.08, y1 + 0.08, 0.22, WHITE, WHITE, 0, 0.1); };
    /* ---- drobna oprema (krog 8), samo stopnja 2 ----
       stripe: barvni pas po boku; drsna: protizdrsna polja palube v temnejšem tonu z belim robom; deske: lesen pod v dveh tonih; blaz: blazine s šivi; kupola: radar ali satelitska
       antena; zast: krmna zastava (barve držav, izbor je ocena); obroc: rešilni obroč; sidro: valjček s sidrom na premcu; okvir: beli stebrički med stekli */
    const stripe = (h, ts, f0, f1, c, k = 0.03, hi = c) => { for (const s of [1, -1]) for (let i = 0; i + 1 < ts.length; i++) face(h.skin(ts[i], f0, s, k), h.skin(ts[i + 1], f0, s, k), h.skin(ts[i + 1], f1, s, k), h.skin(ts[i], f1, s, k), [0, 0, s], c, hi); };
    const drsna = (h, kc, crown, c, m = 0.13) => { const P = h.P; for (let i = kc; i < h.n - 1; i++) { const a = P[i], b = P[i + 1], za = a[2] - m, zb = b[2] - m; if (zb < 0.14) break; const y = (p, z, k) => p[1] + (k === kc && kc ? 0 : crown * p[2]) * (1 - z / p[2]) + 0.024;
      for (const s of [1, -1]) face([a[0] + 0.05, y(a, za, i), s * za], [b[0] - 0.05, y(b, zb, i + 1), s * zb], [b[0] - 0.05, y(b, 0.05, i + 1), s * 0.05], [a[0] + 0.05, y(a, 0.05, i), s * 0.05], UP, c); } };
    const deske = (u0, u1, w, y, c, n = 5) => { const d = 2 * w / (2 * n + 1); for (let i = 0; i < n; i++) flat(u0, u1, d / 2, d / 2, y + 0.018, y + 0.018, c, -w + d * (2 * i + 1.5)); };
    const blaz = (u0, u1, w0, w1, y0, y1, h, c, v, n) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, g2 = 0.025; pad(lerp(u0, u1, a) + g2, lerp(u0, u1, b) - g2, lerp(w0, w1, a), lerp(w0, w1, b), lerp(y0, y1, a), lerp(y0, y1, b), h, sh(c, 0.82), i & 1 ? sh(c, 0.94) : c, v, 0.04); } };
    const kupola = (u, y, v, r, c = WHITE) => { const q = (k, R, h) => [u + Math.cos(k * TAU / 6) * R, y + h, v + Math.sin(k * TAU / 6) * R]; for (let k = 0; k < 6; k++) { const o = [Math.cos((k + 0.5) * TAU / 6), 0.1, Math.sin((k + 0.5) * TAU / 6)]; face(q(k, r * 0.86, 0), q(k + 1, r * 0.86, 0), q(k + 1, r, r * 0.7), q(k, r, r * 0.7), o, sh(c, 0.8), c); face(q(k, r, r * 0.7), q(k + 1, r, r * 0.7), q(k + 1, r * 0.55, r * 1.3), q(k, r * 0.55, r * 1.3), o, c); }
      face(q(0, r * 0.55, r * 1.3), q(1, r * 0.55, r * 1.3), q(2, r * 0.55, r * 1.3), q(3, r * 0.55, r * 1.3), UP, c); face(q(0, r * 0.55, r * 1.3), q(3, r * 0.55, r * 1.3), q(4, r * 0.55, r * 1.3), q(5, r * 0.55, r * 1.3), UP, c); };
    const RD = [0.8, 0.14, 0.16], WT = [0.96, 0.96, 0.96], ZAST = [[1, RD, WT], [1, RD, WT], [0, [0.13, 0.22, 0.52], WT, RD], [0, [0.1, 0.46, 0.27], WT, RD]];
    const zast = (u, y, v, k = 1) => { const z = pick(rx, ZAST), a = 0.55 + rx() * 0.35, H = 1.5 * k, l = 0.95 * k, b = 0.62 * k, T = [u - 0.36 * k, y + H, v], n = z.length - 1; bar([u, y, v], T, 0.022, TEAK, 0.016);
      const q = (s, t) => [T[0] - 0.02 + t * 0.1 * k - s * l * 0.92, T[1] - 0.04 - t * b - s * s * 0.2 * k, v + s * l * 0.42 * a * Math.sin(1.2 + s * 3.1)];
      for (let e = 0; e < 3; e++) for (let i = z[0] ? 0 : e; i < (z[0] ? n : e + 1); i++) { const t0 = z[0] ? i / n : 0, t1 = z[0] ? (i + 1) / n : 1, c = z[1 + i]; film(q(e / 3, t0), q((e + 1) / 3, t0), q((e + 1) / 3, t1), q(e / 3, t1), c, sh(c, 0.9)); } };
    const obroc = (u, y, v, R = 0.3) => { const q = (k, r) => [u, y + Math.sin(k * TAU / 8) * r, v + Math.cos(k * TAU / 8) * r]; for (let k = 0; k < 8; k++) film(q(k, R), q(k + 1, R), q(k + 1, R * 0.55), q(k, R * 0.55), k % 2 ? WT : [0.93, 0.4, 0.14], k % 2 ? WT : [0.93, 0.4, 0.14]); };
    const sidro = (h, k = 1) => { const p = h.P[h.n], y = p[1]; pad(p[0] - 0.5 * k, p[0] + 0.16 * k, 0.09 * k, 0.07 * k, y, y, 0.09, STEEL, STEEL, 0, 0.01); bar([p[0] - 0.2 * k, y + 0.12, 0], [p[0] + 0.2 * k, y - 0.1, 0], 0.035 * k, GREY); for (const s of [1, -1]) film([p[0] + 0.2 * k, y - 0.06, 0], [p[0] + 0.02 * k, y - 0.42 * k, s * 0.2 * k], [p[0] + 0.12 * k, y - 0.5 * k, 0], null, GREY, sh(GREY, 0.8)); };
    const okvir = (A, ya, B, yb, ts, c, hw = 0.05) => { for (const s of [1, -1]) for (const t of ts) { const a = mix([A[0][0], ya, A[0][1]], [A[1][0], ya, A[1][1]], t), b = mix([B[0][0], yb, B[0][1]], [B[1][0], yb, B[1][1]], t); face([a[0] - hw, a[1], s * (a[2] + 0.025)], [a[0] + hw, a[1], s * (a[2] + 0.025)], [b[0] + hw, b[1], s * (b[2] + 0.025)], [b[0] - hw, b[1], s * (b[2] + 0.025)], [0, 0, s], c); } };
    const luk = (h, ts, f, r) => { for (const s of [1, -1]) for (const t of ts) { const l = r / Math.abs(h.P[h.n][0] - h.P[0][0]); face(h.skin(t - l, f, s, 0.03), h.skin(t + l, f, s, 0.03), h.skin(t + l * 0.8, f + 0.13, s, 0.03), h.skin(t - l * 0.8, f + 0.13, s, 0.03), [0, 0, s], GLASS, SHINE); } };   // linice
    const miza = (u, v, y, a, b) => { pad(u - a, u + a, b, b, y + 0.58, y + 0.58, 0.06, TEAK, mix(TEAK, WHITE, 0.15), v, 0.02); post(u, v, y, y + 0.58, STEEL, 0.05, 0); };
    const VSE = [0, 0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96, 1], NS = [0.73, 0.75, 0.77], DK = sh(TEAK, 0.78), ODB = [0.3, 0.32, 0.36];
    const seat = (u, v, w, y, h, c) => { if (lev < 2) { pad(u - 0.14, u + 0.4, w, w, y, y, h + 0.12, PALE, c, v, 0.06); return; } pad(u, u + 0.45, w, w, y, y, h, PALE, c, v, 0.04, 1); pad(u - 0.14, u + 0.05, w, w * 0.94, y, y, h + 0.26, mix(c, WHITE, 0.35), c, v, 0.05); };

    const mat = (u0, u1, w0, w1, y0, y1, h, cs, ct, v = 0, e = 0.05) => lev > 1 ? pad(u0, u1, w0, w1, y0, y1, h, cs, ct, v, e) : flat(u0, u1, w0, w1, y0 + h, y1 + h, ct, v);   // nizka blazina: srednje samo zgornja ploskev

    // odprt čoln (konzola, izvenkrmni motor) ali gumenjak
    const small = (L, r) => {
      const tarp = r() < 0.16, rib = r() < 0.4 && !tarp, ch = rib ? PALE : paint(r), cl = pick(r, LINE), ct = pick(r, TUBE), cu = pick(r, CUSH), cp = pick(r, TARP), en = pick(r, MOTOR), bim = r() < 0.28, fl = r() < 0.4 ? TEAK : sh(PALE, 0.86), two = r() < 0.25;
      const w = L * (rib ? 0.128 : 0.15), u0 = -L / 2 + 0.38, u1 = L / 2 - (rib ? 0.14 : 0), U = (t) => lerp(u0, u1, t), yf = 0.26;
      const h = hull([[0, 0.5, 0.84, 1], [0, 0.5, 0.83, 0.95, 1], [0, 0.42, 0.66, 0.83, 0.92, 0.975, 1]][lev], u0, u1, w, rib ? [0.96, 0.4, 3.4, 0.6] : [0.9, 0.42, 2.5, 0.72], [0.92, 0.35, 1.8, 1.1], 0.6, 0.28, L * 0.06, ch, cl);
      for (const v of two ? [-0.27, 0.27] : [0]) { pad(-L / 2, -L / 2 + 0.48, 0.16, 0.2, 0.7, 0.72, 0.52, sh(en, 0.9), en, v, 0.07); if (lev > 1) bar([-L / 2 + 0.28, 0.72, v], [-L / 2 + 0.2, -0.1, v], 0.1, sh(en, 0.7)); }
      if (rib && lev) { const P = h.P, n = h.n, S = [[0, -0.16, 1, -0.3], [0.17, 0.02, 1, 0.3], [0.02, 0.24, 0.1, 1], [-0.2, 0.05, -0.8, 0.6]];
        for (const s of [1, -1]) { const N = (i) => { if (i === n) return [1, 0]; if (!i) return [0, s]; const du = P[i + 1][0] - P[i - 1][0], dv = P[i + 1][2] - P[i - 1][2], l = Math.hypot(du, dv); return [-dv / l, s * du / l]; }, q = (i, k) => { const m = N(i), e = S[k]; return [P[i][0] + m[0] * e[0], P[i][1] + e[1], s * P[i][2] + m[1] * e[0]]; }, nn = (i, k) => { const m = N(i), e = S[k]; return wn(m[0] * e[2], e[3], m[1] * e[2]); };
          for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = wp(q(i, k)), b = wp(q(i + 1, k)), c = wp(q(i + 1, k + 1)), d = wp(q(i, k + 1)), c0 = k ? ct : sh(ct, 0.8); const na = nn(i, k), nb = nn(i + 1, k), nc = nn(i + 1, k + 1), nd = nn(i, k + 1);
            if (s > 0) { g.triN(a, b, c, na, nb, nc, c0, c0, ct); g.triN(a, c, d, na, nc, nd, c0, ct, ct); } else { g.triN(a, c, b, na, nc, nb, c0, ct, c0); g.triN(a, d, c, na, nd, nc, c0, ct, ct); } } } }
      if (tarp) { cover(h, 0, h.n, cp, 0.5); return 1.5; }
      if (!lev) { deck(h, 0, 0, 0, rib ? ct : DECK, DECK, 0); const a = h.at(0.08), b = h.at(0.72); face([a[0], a[1] + 0.03, -w * 0.7], [a[0], a[1] + 0.03, w * 0.7], [b[0], b[1] + 0.03, w * 0.62], [b[0], b[1] + 0.03, -w * 0.62], UP, sh(fl, 0.8)); pad(U(0.42), U(0.42) + 0.6, 0.32, 0.28, 0.6, 0.6, 0.6, WHITE, GLASS, 0, 0.08); flat(U(0.08), U(0.2), w * 0.62, w * 0.66, 0.8, 0.8, cu); return 1.7; }
      deck(h, lev + 1, rib ? 0.06 : 0.15, yf, DECK, fl);
      const c = U(0.44), y = yf + 0.86; pad(c, c + 0.55, 0.32, 0.28, yf, yf, 0.86, WHITE, PALE, 0, 0.05); film([c + 0.52, y, -0.27], [c + 0.52, y, 0.27], [c + 0.28, y + 0.36, 0.22], [c + 0.28, y + 0.36, -0.22], GLASS, SHINE); seat(U(0.3), 0, 0.3, yf, 0.5, cu);
      mat(u0 + 0.2, u0 + 0.66, w * 0.68, w * 0.74, yf, yf, 0.4, PALE, cu); mat(U(0.68), U(0.88), w * 0.62, w * 0.24, yf, yf, 0.4, PALE, cu);
      if (bim) roof(h, 0.26, 0.62, w * 0.72, 2.05, cp); else if (!rib) rail(h, lev + 1, 0.3); if (!rib) fend(h, [0.2, 0.55], pick(r, FEND), 0.1);
      if (lev > 1) { if (!rib) { stripe(h, VSE, 0.9, 0.98, ODB, 0.045); drsna(h, 3, 0.05, NS, 0.1); sidro(h, 0.7); if (rx() < 0.5) stripe(h, VSE.slice(0, 8), 0.62, 0.76, cl); } else { film([u0 + 0.02, 1.0, -w * 0.8], [u0 + 0.02, 1.0, w * 0.8], [u0 - 0.1, 1.75, w * 0.62], [u0 - 0.1, 1.75, -w * 0.62], STEEL, WHITE); }
        if (fl !== TEAK) deske(U(0.05), U(0.64), w * 0.7, yf, sh(fl, 0.9), 3); else deske(U(0.05), U(0.64), w * 0.7, yf, DK, 4); bar([c + 0.05, y - 0.05, -0.16], [c + 0.05, y - 0.05, 0.16], 0.05, ODB); pad(U(0.55), U(0.55) + 0.42, 0.24, 0.22, yf, yf, 0.38, WHITE, cu, 0, 0.04); if (rx() < 0.4) zast(u0 + 0.1, 0.8, w * 0.7, 0.7); }
      return bim ? 2.4 : 1.7; };

    // motorni čoln s poševnim vetrobranom
    const sport = (L, r) => {
      const ch = paint(r), cl = pick(r, LINE), cu = pick(r, CUSH), cp = pick(r, TARP), fl = r() < 0.7 ? TEAK : sh(PALE, 0.84), ex = r(), cov = r() < 0.15, fc = pick(r, FEND);
      const pl = L * 0.07, w = L * 0.15, u0 = -L / 2 + pl, u1 = L / 2, U = (t) => lerp(u0, u1, t), h0 = 0.5 + L * 0.04, yf = 0.38;
      const h = hull([[0, 0.47, 0.8, 1], [0, 0.47, 0.72, 0.9, 1], [0, 0.26, 0.47, 0.64, 0.78, 0.89, 0.965, 1]][lev], u0, u1, w, [0.9, 0.4, 2.4, 0.75], [0.92, 0.35, 1.8, 1.1], h0, 0.25 + L * 0.03, L * 0.07, ch, cl), y = (t) => h.at(t)[1];
      step(h, pl, TEAK);
      const A = outl(U(0.33), U(0.5), U(0.62), w * 0.86, w * 0.8, w * 0.34), B = outl(U(0.33) - 0.05, U(0.5) - 0.5, U(0.62) - 0.8, w * 0.84, w * 0.7, w * 0.3), ya = [y(0.33), y(0.5), y(0.62)], yb = [ya[0] + 0.1, ya[1] + 0.54, ya[2] + 0.56];
      if (!lev) { deck(h, 0, 0, 0, DECK, DECK, 0); const a = y(0.05) + 0.04; flat(U(0.05), U(0.46), w * 0.72, w * 0.74, a, y(0.46) + 0.04, cov ? cp : sh(fl, 0.8)); ring(A, ya, B, yb, GLASS, SHINE, FRONT, 0.8); flat(U(0.03), U(0.15), w * 0.7, w * 0.72, a + 0.12, a + 0.15, cu); flat(U(0.65), U(0.83), w * 0.42, w * 0.3, y(0.65) + 0.14, y(0.83) + 0.1, cu); return h0 + 1.1; }
      deck(h, lev, 0.18, yf, DECK, fl);
      ring(A, ya, B, yb, GLASS, SHINE, lev > 1 ? OPEN : FRONT, 0.8); if (lev > 1) ring(B, yb, grow(B, -0.07), yb.map((q) => q + 0.03), STEEL, STEEL, OPEN);
      if (cov) pad(U(0.02), U(0.46), w * 0.86, w * 0.9, y(0.05), y(0.4), 0.42, cp, sh(cp, 1.12), 0, 0.42);
      else { pad(u0 + 0.18, U(0.17), w * 0.74, w * 0.78, yf, yf, h0 - yf + 0.12, PALE, cu, 0, 0.07); mat(U(0.2), U(0.36), w * 0.2, w * 0.2, yf, yf, 0.42, PALE, cu, -w * 0.58); seat(U(0.37), w * 0.36, w * 0.24, yf, 0.55, cu); if (lev > 1) seat(U(0.37), -w * 0.3, w * 0.24, yf, 0.55, cu);
        if (ex < 0.35) arch(h, 0.24, w * 0.9, h0, h0 + 1.35, WHITE); else if (ex < 0.6) roof(h, 0.1, 0.4, w * 0.74, h0 + 1.45, cp); }
      for (const s of [1, -1]) mat(U(0.65), U(0.83), w * 0.2, w * 0.15, y(0.65) + 0.05, y(0.83) + 0.03, 0.1, cu, cu, s * w * 0.22, 0.04);
      const q = h.at(0.885); if (lev > 1) face([q[0] - 0.22, q[1] + 0.09, -0.2], [q[0] - 0.22, q[1] + 0.09, 0.2], [q[0] + 0.2, q[1] + 0.12, 0.16], [q[0] + 0.2, q[1] + 0.12, -0.16], UP, GLASS);
      rail(h, lev, 0.5); fend(h, [0.1, 0.56], fc);
      if (lev > 1) { stripe(h, VSE, 0.9, 0.98, WHITE, 0.05); if (ch === WHITE && rx() < 0.6) stripe(h, VSE.slice(0, 9), 0.55, 0.72, cl); luk(h, [0.56, 0.68], 0.6, 0.28); drsna(h, 2, 0.05, NS); deske(-L / 2 + 0.05, u0 - 0.04, w * 0.84, 0.32, DK, 5); sidro(h);
        if (!cov) { deske(U(0.17), U(0.46), w * 0.6, yf, fl === TEAK ? DK : sh(fl, 0.9), 5); miza(U(0.26), w * 0.1, yf, 0.34, 0.24); pad(U(0.46), U(0.46) + 0.3, w * 0.7, w * 0.68, yf, yf, 0.72, WHITE, ODB, 0, 0.05); }
        const q2 = h.at(0.83); pad(U(0.83), U(0.83) + 0.22, w * 0.36, w * 0.32, q2[1] + 0.05, q2[1] + 0.05, 0.17, cu, mix(cu, WHITE, 0.4), 0, 0.05); if (ex < 0.35) { kupola(U(0.24) - 0.3, h0 + 1.6, 0, 0.26); bar([U(0.24) - 0.3, h0 + 1.4, w * 0.6], [U(0.24) - 0.7, h0 + 3, w * 0.62], 0.02, WHITE, 0.008); } if (rx() < 0.6) zast(u0 + 0.06, h0, w * 0.5, 0.9); }
      return h0 + 1.1; };

    // čoln s kabino in trdo streho
    const cabin = (L, r) => {
      const ch = paint(r), cl = pick(r, LINE), cu = pick(r, CUSH), cp = pick(r, TARP), fl = r() < 0.6 ? TEAK : sh(PALE, 0.84), rf = r() < 0.75 ? PALE : pick(r, PAINT), cov = r() < 0.2, fc = pick(r, FEND);
      const pl = L * 0.055, w = L * 0.15, u0 = -L / 2 + pl, u1 = L / 2, U = (t) => lerp(u0, u1, t), h0 = 0.55 + L * 0.04, yf = 0.4;
      const h = hull([[0, 0.45, 0.8, 1], [0, 0.3, 0.6, 0.85, 1], [0, 0.3, 0.5, 0.65, 0.78, 0.89, 0.965, 1]][lev], u0, u1, w, [0.88, 0.4, 2.3, 0.75], [0.9, 0.35, 1.8, 1.1], h0, 0.3 + L * 0.035, L * 0.06, ch, cl), y = (t) => h.at(t)[1];
      step(h, pl, TEAK);
      const yb = y(0.34) - 0.02, y1 = yb + 0.42, y2 = y1 + 0.62, A = outl(U(0.31), U(0.52), U(0.64), w * 0.74, w * 0.72, w * 0.42), B = outl(U(0.31), U(0.52) - 0.08, U(0.64) - 0.15, w * 0.72, w * 0.68, w * 0.4), C = outl(U(0.31), U(0.52) - 0.22, U(0.64) - 0.5, w * 0.66, w * 0.61, w * 0.36), E = outl(U(0.2), U(0.52) - 0.1, U(0.64) - 0.3, w * 0.74, w * 0.7, w * 0.42);
      if (!lev) { deck(h, 0, 0, 0, DECK, DECK, 0); flat(U(0.04), U(0.3), w * 0.7, w * 0.74, y(0.04) + 0.04, y(0.3) + 0.04, cov ? cp : sh(fl, 0.8)); ring(A, yb, B, y1, sh(WHITE, 0.85), WHITE, OPEN); ring(B, y1, C, y2, GLASS, sh(GLASS, 1.6)); ring(E, y2 - 0.04, E, y2 + 0.08, sh(rf, 0.6), sh(rf, 0.75), OPEN); cap(E, y2 + 0.08, rf); return y2 + 0.7; }
      deck(h, 1, 0.2, yf, DECK, fl);
      ring(A, yb, B, y1, sh(WHITE, 0.8), WHITE); ring(B, y1, C, y2, GLASS, SHINE); ring(E, y2, grow(E, -0.03), y2 + 0.1, sh(rf, 0.8), rf); cap(grow(E, -0.03), y2 + 0.1, rf);
      if (lev > 1) for (const s of [1, -1]) for (const t of [0.4, 0.5]) { const u = U(t); face([u - 0.05, y1, s * (w * 0.705 + 0.02)], [u + 0.05, y1, s * (w * 0.705 + 0.02)], [u + 0.0, y2, s * (w * 0.635 + 0.02)], [u - 0.1, y2, s * (w * 0.635 + 0.02)], [0, 0, s], WHITE); }
      pad(U(0.36), U(0.36) + 0.5, 0.25, 0.25, y2 + 0.1, y2 + 0.1, 0.2, WHITE, WHITE, 0, 0.15); if (lev > 1) bar([U(0.3), y2 + 0.1, w * 0.4], [U(0.3) - 0.2, y2 + 1.6, w * 0.4], 0.022, WHITE, 0);
      const T0 = outl(U(0.6), U(0.72), U(0.82), w * 0.5, w * 0.42, w * 0.2), yt = [y(0.6), y(0.72) + 0.02, y(0.82)], T1 = grow(T0, -0.08); if (lev < 2) pad(U(0.6), U(0.82), w * 0.5, w * 0.2, y(0.6), y(0.82), 0.2, WHITE, PALE, 0, 0.08, 1); else { ring(T0, yt, T1, yt.map((q) => q + 0.2), sh(WHITE, 0.82), WHITE, OPEN); cap(T1, yt.map((q) => q + 0.2), PALE); }
      const q = h.at(0.72); if (lev > 1) face([q[0] - 0.25, q[1] + 0.27, -0.24], [q[0] - 0.25, q[1] + 0.27, 0.24], [q[0] + 0.2, q[1] + 0.28, 0.22], [q[0] + 0.2, q[1] + 0.28, -0.22], UP, GLASS);
      if (cov) pad(U(0.01), U(0.31), w * 0.8, w * 0.8, h0, h0, 0.3, cp, sh(cp, 1.12), 0, 0.3); else { seat(U(0.05) + 0.14, 0, w * 0.62, yf, 0.42, cu); mat(U(0.17), U(0.27), w * 0.16, w * 0.16, yf, yf, 0.42, PALE, cu, w * 0.55); }
      rail(h, 1, 0.55); fend(h, [0.1, 0.6], fc);
      if (lev > 1) { stripe(h, VSE, 0.89, 0.98, rx() < 0.5 ? WHITE : ODB, 0.05); if (ch === WHITE && rx() < 0.6) stripe(h, VSE, 0.7, 0.8, cl); luk(h, [0.42, 0.55, 0.68], 0.52, 0.17); drsna(h, 1, 0.05, NS); deske(-L / 2 + 0.05, u0 - 0.04, w * 0.84, 0.32, DK, 5); sidro(h);
        if (!cov) { deske(U(0.04), U(0.29), w * 0.62, yf, fl === TEAK ? DK : sh(fl, 0.9), 5); miza(U(0.19), -w * 0.1, yf, 0.3, 0.26); } obroc(U(0.3) - 0.04, y1 - 0.02, -w * 0.5, 0.26); if (rx() < 0.7) zast(u0 + 0.06, h0, -w * 0.5, 0.95);
        for (const s of [1, -1]) face([U(0.24), y2 + 0.125, s * w * 0.3 - 0.05], [U(0.24), y2 + 0.125, s * w * 0.3 + 0.05], [U(0.5), y2 + 0.125, s * w * 0.3 + 0.05], [U(0.5), y2 + 0.125, s * w * 0.3 - 0.05], UP, STEEL); kupola(U(0.45), y2 + 0.1, 0, 0.24); bar([U(0.27), y2 + 0.1, -w * 0.4], [U(0.27) - 0.3, y2 + 2.1, -w * 0.4], 0.02, WHITE, 0.008); }
      return y2 + 0.7; };

    // jadrnica: jambor, bum z zloženim jadrom, pripone, zvito prednje jadro
    const sail = (L, r) => {
      const ch = paint(r), cl = pick(r, LINE), cc = pick(r, [[0.17, 0.28, 0.5], [0.2, 0.36, 0.62], [0.82, 0.77, 0.66], [0.92, 0.92, 0.92], [0.5, 0.53, 0.58]]), cd = r() < 0.3 ? mix(TEAK, WHITE, 0.25) : DECK, hood = r() < 0.75, cov = r() < 0.15, fc = pick(r, FEND), ms = r() < 0.75 ? [0.9, 0.91, 0.92] : [0.78, 0.64, 0.46], hm = L * (1.1 + r() * 0.15) + 1.6;
      const w = L * 0.148, u0 = -L / 2, u1 = L / 2, U = (t) => lerp(u0, u1, t), h0 = 0.62 + L * 0.03, yf = 0.42;
      const h = hull([[0, 0.5, 0.82, 1], [0, 0.28, 0.6, 0.85, 1], [0, 0.28, 0.5, 0.67, 0.8, 0.9, 0.965, 1]][lev], u0, u1, w, [0.72, 0.45, 2, 0.85], [0.6, 0.45, 1.8, 1.05], h0, 0.12 + L * 0.02, L * 0.08, ch, cl), y = (t) => h.at(t)[1];
      const um = U(0.6), yc = y(0.55), ym = yc + hm, yk = yc + 1.35, A = outl(U(0.29), U(0.6), U(0.76), w * 0.56, w * 0.5, w * 0.16), yA = [y(0.29), y(0.6), y(0.76)], B = grow(A, -0.09), yB = [yA[0] + 0.42, yA[1] + 0.4, yA[2] + 0.12];
      bar([um, yc, 0], [um, ym, 0], 0.08 + L * 0.003, ms, 0.06); bar([um - 0.1, yk + 0.06, 0], [U(0.2), yk - 0.06, 0], 0.2, cc, 0.13);
      ring(A, yA, B, yB, sh(WHITE, 0.82), WHITE, lev ? ALL : OPEN); cap(B, yB, PALE);
      if (!lev) { deck(h, 0, 0, 0, cd, cd, 0); flat(U(0.05), U(0.28), w * 0.52, w * 0.6, y(0.05) + 0.04, y(0.28) + 0.04, sh(TEAK, 0.72)); ring(grow(A, 0), yA.map((q) => q + 0.13), grow(B, 0.05), yB.map((q) => q - 0.1), GLASS, GLASS, [0, 4]); for (const s of [1, -1]) face([u1 - 0.12, y(1), 0], [u1 - 0.32, y(1), 0], [um, ym - 0.4, 0], null, [0, 0, s], WHITE); return yk + 0.45; }
      deck(h, 1, 0.22, yf, cd, sh(TEAK, 0.9));
      for (const s of [1, -1]) { mat(u0 + 0.3, U(0.27), w * 0.13, w * 0.17, yf, yf, h0 - yf - 0.12, sh(PALE, 0.85), TEAK, s * w * 0.42, 0.02); ring(grow(A, 0.0), yA.map((q) => q + 0.13), grow(B, 0.05), yB.map((q) => q - 0.12), GLASS, GLASS, s > 0 ? [0] : [4]); }
      if (!cov && lev > 1) { pad(U(0.12), U(0.12) + 0.22, 0.13, 0.13, yf, yf, 0.85, WHITE, PALE, 0, 0.03); const u = U(0.12) - 0.08, a = [u, yf + 0.42, 0], b = [u - 0.06, yf + 0.86, 0.42], c = [u - 0.12, yf + 1.3, 0], d = [u - 0.06, yf + 0.86, -0.42], e = (p) => mix(p, [u - 0.06, yf + 0.86, 0], 0.24); for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) face(p, q, e(q), e(p), UP, GREY, GREY, 0.8); }
      if (cov) pad(U(0.02), U(0.28), w * 0.62, w * 0.72, h0, h0, 0.35, cc, sh(cc, 1.1), 0, 0.35);
      else if (hood) { const H = outl(U(0.24), U(0.32), U(0.37), w * 0.55, w * 0.54, w * 0.36), J = outl(U(0.24), U(0.3), U(0.33), w * 0.45, w * 0.42, w * 0.3), yj = [yB[0] + 0.42, yB[0] + 0.44, yB[0] + 0.38]; ring(H, [yA[0], yB[0], yB[0]], J, yj, sh(cc, 0.8), cc, OPEN, lev > 1 ? 0.6 : 0); cap(J, yj, cc); }
      const q = h.at(0.66); if (lev > 1) face([q[0] - 0.25, yB[1] + q[1] - yA[1] - 0.02, -0.22], [q[0] - 0.25, yB[1] + q[1] - yA[1] - 0.02, 0.22], [q[0] + 0.18, yB[1] - 0.05, 0.2], [q[0] + 0.18, yB[1] - 0.05, -0.2], UP, GLASS);
      bar([u1 - 0.12, y(1) + 0.1, 0], [um, ym - 0.4, 0], 0.09, r() < 0.5 ? WHITE : mix(WHITE, cc, 0.6), 0);
      if (lev > 1) { bar([u0 + 0.05, h0 + 0.1, 0], [um, ym - 0.05, 0], 0.03, GREY, 0); for (const s of [1, -1]) { const p = h.at(0.57), a = [p[0], p[1], s * (p[2] - 0.06)], b = [um, yc + hm * 0.93, 0]; bar(a, b, 0.03, GREY, 0); bar([um, yc + hm * 0.52, 0], mix(a, b, 0.56), 0.05, ms, 0); } }
      rail(h, 1, 0.55, 0.05); fend(h, [0.22, 0.62, 0.42], fc);
      if (lev > 1) { stripe(h, VSE, 0.92, 0.99, TEAK, 0.045); stripe(h, VSE, 0.76, 0.82, ch === WHITE ? cl : WHITE); luk(h, [0.4, 0.5, 0.6], 0.5, 0.2); if (cd === DECK) drsna(h, 1, 0.05, NS, 0.1); else { const p = h.at(0.28), q = h.at(0.62); for (const s of [1, -1]) for (const e of [0.14, 0.34]) face([p[0], p[1] + 0.02, s * (p[2] - e)], [q[0], q[1] + 0.02, s * (q[2] - e)], [q[0], q[1] + 0.02, s * (q[2] - e - 0.08)], [p[0], p[1] + 0.02, s * (p[2] - e - 0.08)], UP, sh(cd, 0.8)); } sidro(h, 0.9);
        const a = h.P[0], yr = h0 + 0.62; for (const s of [1, -1]) { const v = s * (a[2] - 0.06), e = h.at(0.26); bar([u0 + 0.06, yr, v * 0.3], [u0 + 0.06, yr, v], 0.024, RAIL); bar([u0 + 0.06, yr, v], [U(0.13), yr, s * (h.at(0.13)[2] - 0.06)], 0.024, RAIL); post(u0 + 0.08, v, h0, yr, RAIL, 0.022, 0); post(u0 + 0.08, v * 0.3, h0, yr, RAIL, 0.022, 0); post(U(0.13), s * (h.at(0.13)[2] - 0.06), h0, yr, RAIL, 0.022, 0); pad(U(0.2), U(0.2) + 0.2, 0.1, 0.1, e[1], e[1], 0.17, STEEL, GREY, s * (h.at(0.2)[2] - 0.13), 0.03); }
        obroc(u0 + 0.02, h0 + 0.36, w * 0.42, 0.26); if (!cov) { deske(U(0.03), U(0.27), w * 0.22, yf, DK, 3); if (L > 9) miza(U(0.2), 0, yf, 0.36, 0.2); } if (rx() < 0.75) zast(u0 + 0.08, h0 + 0.05, -w * 0.4, 0.95); for (const s of [1, -1]) bar([um, yc + hm * 0.74, 0], [um - 0.12, yc + hm * 0.75, s * w * 0.42], 0.045, ms, 0);
        for (const t of [0.25, 0.5, 0.75]) { const b = [lerp(um - 0.1, U(0.2), t), lerp(yk + 0.06, yk - 0.06, t), 0], k = lerp(0.2, 0.13, t) + 0.02; pad(b[0] - 0.05, b[0] + 0.05, k, k, b[1] - k * 0.6, b[1] - k * 0.6, k * 1.65, WHITE, WHITE, 0, 0.02); } }
      return yk + 0.45; };

    // jahta: spodnja kabina s temnimi okni, zgornja krmilna paluba, radarski lok
    const yacht = (L, r) => {
      const ch = paint(r), cl = pick(r, LINE), cu = pick(r, CUSH), cp = pick(r, TARP), ex = r(), tend = L > 13 && r() < 0.5, ct = pick(r, TUBE), fc = pick(r, FEND);
      const pl = L * 0.08, w = L * 0.15, u0 = -L / 2 + pl, u1 = L / 2, U = (t) => lerp(u0, u1, t), h0 = 0.62 + L * 0.04, yf = 0.62;
      const h = hull([[0, 0.45, 0.8, 1], [0, 0.2, 0.55, 0.85, 1], [0, 0.2, 0.42, 0.58, 0.72, 0.84, 0.92, 0.975, 1]][lev], u0, u1, w, [0.92, 0.42, 2.5, 0.72], [0.92, 0.35, 1.8, 1.1], h0, 0.25 + L * 0.035, L * 0.075, ch, cl), y = (t) => h.at(t)[1];
      step(h, pl, TEAK);
      const yb = y(0.2) - 0.02, y1 = y(0.45) + 0.4, y2 = y1 + 0.68, y3 = y2 + 0.14, A = outl(U(0.19), U(0.52), U(0.68), w * 0.8, w * 0.78, w * 0.4), B = outl(U(0.19), U(0.52) - 0.1, U(0.68) - 0.3, w * 0.78, w * 0.74, w * 0.38), C = outl(U(0.19), U(0.52) - 0.35, U(0.68) - 1.0, w * 0.72, w * 0.68, w * 0.36), E = outl(U(0.03), U(0.52) - 0.3, U(0.68) - 0.85, w * 0.84, w * 0.8, w * 0.44);
      if (!lev) { deck(h, 0, 0, 0, DECK, DECK, 0); flat(U(0.03), U(0.19), w * 0.7, w * 0.76, y(0.03) + 0.04, y(0.19) + 0.04, sh(TEAK, 0.8)); ring(A, yb, B, y1, sh(WHITE, 0.85), WHITE, OPEN); ring(B, y1, C, y2, GLASS, sh(GLASS, 1.6)); ring(E, y2, E, y3, sh(WHITE, 0.8), WHITE); cap(E, y3, PALE); const F = outl(U(0.08), U(0.36), U(0.44), w * 0.6, w * 0.56, w * 0.3); ring(F, y3, F, y3 + 0.42, sh(WHITE, 0.8), WHITE, OPEN); cap(F, y3 + 0.3, mix(TEAK, PALE, 0.35)); arch(h, 0.14, w * 0.66, y3, y3 + 1.1, WHITE); return y3 + 1; }
      deck(h, 1, 0.22, yf, DECK, TEAK);
      ring(A, yb, B, y1, sh(WHITE, 0.8), WHITE); ring(B, y1, C, y2, GLASS, SHINE); ring(E, y2, grow(E, 0.03), y3, sh(WHITE, 0.78), WHITE); cap(grow(E, 0.03), y3, PALE);
      for (const s of [1, -1]) { if (lev > 1) for (const t of [0.29, 0.4, 0.5]) { const u = U(t), k = (t - 0.19) / 0.33; face([u - 0.05, y1, s * (w * lerp(0.78, 0.74, k) + 0.02)], [u + 0.06, y1, s * (w * lerp(0.78, 0.74, k) + 0.02)], [u - 0.02 - 0.2 * k, y2, s * (w * lerp(0.72, 0.68, k) + 0.02)], [u - 0.13 - 0.2 * k, y2, s * (w * lerp(0.72, 0.68, k) + 0.02)], [0, 0, s], WHITE); } post(U(0.06), s * w * 0.74, h0, y2, WHITE, 0.07); }
      port(h, 0.31, 0.46, 0.52, 0.74); port(h, 0.53, 0.63, 0.55, 0.74, 0.065);
      seat(U(0.03) + 0.2, 0, w * 0.6, yf, 0.42, cu);
      // zgornja paluba
      const F = outl(U(0.07), U(0.36), U(0.46), w * 0.7, w * 0.66, w * 0.36), G = outl(U(0.07), U(0.36) + 0.05, U(0.46) + 0.12, w * 0.74, w * 0.7, w * 0.38), V = outl(U(0.24), U(0.36) - 0.12, U(0.46) - 0.2, w * 0.72, w * 0.66, w * 0.34); ring(F, y3, G, y3 + 0.5, sh(WHITE, 0.8), WHITE, OPEN, lev > 1 ? 0.7 : 0); face([U(0.05), y3 + 0.03, -w * 0.68], [U(0.05), y3 + 0.03, w * 0.68], [U(0.36), y3 + 0.03, w * 0.64], [U(0.36), y3 + 0.03, -w * 0.64], UP, TEAK, sh(TEAK, 0.85));
      ring(G, y3 + 0.5, V, y3 + 0.8, GLASS, SHINE, FRONT, 0.8); if (lev > 1) pad(U(0.36), U(0.36) + 0.45, w * 0.26, w * 0.24, y3, y3, 0.62, WHITE, DARK, w * 0.28, 0.06); seat(U(0.29), w * 0.28, w * 0.24, y3, 0.48, cu); mat(U(0.12), U(0.32), w * 0.15, w * 0.15, y3, y3, 0.4, PALE, cu, -w * 0.48); mat(U(0.08), U(0.08) + 0.55, w * 0.6, w * 0.6, y3, y3, 0.4, PALE, cu);
      arch(h, 0.15, w * 0.72, y3 + 0.4, y3 + 1.5, WHITE); if (ex < 0.35) { pad(U(0.16), U(0.38), w * 0.62, w * 0.58, y3 + 1.62, y3 + 1.66, 0.12, sh(cp, 0.9), cp, 0, 0.12); for (const s of [1, -1]) post(U(0.36), s * w * 0.56, y3 + 0.4, y3 + 1.66); }
      // premec: blazine, loputa, vitlo
      for (const s of [1, -1]) mat(U(0.71), U(0.84), w * 0.21, w * 0.17, y(0.71) + 0.04, y(0.84) + 0.03, 0.12, cu, cu, s * w * 0.23, 0.04);
      const q = h.at(0.89); if (lev > 1) face([q[0] - 0.25, q[1] + 0.08, -0.22], [q[0] - 0.25, q[1] + 0.08, 0.22], [q[0] + 0.2, q[1] + 0.1, 0.16], [q[0] + 0.2, q[1] + 0.1, -0.16], UP, GREY);
      if (tend && lev < 2) { const m = pl / 2 - L / 2; pad(m - pl * 0.42, m + pl * 0.42, w * 0.6, w * 0.56, 0.32, 0.32, 0.36, ct, sh(GREY, 0.75), 0, 0.12); }
      if (tend && lev > 1) { const u = -L / 2, v = w * 0.6, m = pl / 2; for (const s of [1, -1]) pad(u + m + s * m * 0.72 - 0.17, u + m + s * m * 0.72 + 0.17, v, v * 0.94, 0.32, 0.32, 0.38, ct, sh(ct, 1.08), 0, 0.09); for (const s of [1, -1]) pad(u + m * 0.4, u + m * 1.6, 0.17, 0.17, 0.32, 0.32, 0.38, ct, sh(ct, 1.08), s * v * 0.88, 0.07); flat(u + m * 0.4, u + m * 1.6, v * 0.9, v * 0.9, 0.42, 0.42, sh(GREY, 0.75)); pad(u + m * 0.45, u + m * 1.55, 0.13, 0.13, 0.42, 0.42, 0.2, PALE, PALE, v * 0.1, 0.02); }
      rail(h, 2, 0.6); fend(h, [0.08, 0.52, 0.3], fc, 0.15);
      if (lev > 1) { stripe(h, VSE, 0.92, 0.99, ch === WHITE ? PALE : WHITE, 0.05); stripe(h, VSE.slice(1, 9), 0.3, 0.35, cl); luk(h, [0.7, 0.77], 0.6, 0.22); drsna(h, 1, 0.05, NS); sidro(h, 1.1); if (!tend) deske(-L / 2 + 0.05, u0 - 0.04, w * 0.84, 0.32, DK, 6); deske(U(0.03), U(0.18), w * 0.66, yf, DK, 5); miza(U(0.12), 0, yf, 0.36, w * 0.36);
        for (const s of [1, -1]) for (const e of [0, 1, 2]) { const t = 0.12 + e * 0.022; face(h.skin(t, 0.6, s, 0.03), h.skin(t + 0.012, 0.6, s, 0.03), h.skin(t + 0.018, 0.78, s, 0.03), h.skin(t + 0.006, 0.78, s, 0.03), [0, 0, s], ODB); }
        for (let i = 0; i < 6; i++) { const a = i / 6; pad(lerp(U(0.17), U(0.09), 1 - a) - 0.13, lerp(U(0.17), U(0.09), 1 - a) + 0.13, 0.24, 0.24, lerp(yf + 0.15, y3 - 0.1, a), lerp(yf + 0.15, y3 - 0.1, a), 0.05, WHITE, TEAK, -w * 0.52, 0.01); }
        deske(U(0.07), U(0.35), w * 0.6, y3 + 0.03, DK, 5); miza(U(0.2), -w * 0.12, y3, 0.32, 0.26); kupola(U(0.15) - 0.32, y3 + 1.62, 0, 0.3); kupola(U(0.15) - 0.32, y3 + 1.6, w * 0.45, 0.2); for (const s of [1, -1]) bar([U(0.15) - 0.3, y3 + 1.5, s * w * 0.68], [U(0.15) - 0.75, y3 + 3.4, s * w * 0.7], 0.022, WHITE, 0.008);
        const q3 = h.at(0.845); pad(q3[0], q3[0] + 0.24, w * 0.38, w * 0.34, q3[1] + 0.05, q3[1] + 0.05, 0.2, cu, mix(cu, WHITE, 0.4), 0, 0.05); obroc(U(0.055), y3 + 0.3, w * 0.45, 0.28); zast(u0 + 0.04, h0, 0, 1.1); }
      return y3 + 1; };

    // velika jahta (22–32 m): tri palube, krma na privezu; ob prazni obali (lege: velike spodaj)
    const big = (L, r) => {
      const ch = r() < 0.75 ? WHITE : pick(r, [[0.24, 0.32, 0.5], [0.72, 0.75, 0.78], [0.93, 0.9, 0.82]]), cl = pick(r, LINE), cu = pick(r, CUSH), ex = r(), fc = [0.94, 0.94, 0.93], hi = lev > 1, TEAK = [0.73, 0.66, 0.56], DK = sh(TEAK, 0.82);   // (les velikih jaht je svetlejši in bolj siv kot pri čolnih)
      const pl = 1.7, w = L * 0.112, u0 = -L / 2 + pl, u1 = L / 2, U = (t) => lerp(u0, u1, t), h0 = 1.55 + L * 0.02, yf = h0 - 0.5;
      const h = hull([[0, 0.2, 0.55, 0.85, 1], [0, 0.2, 0.5, 0.72, 0.88, 1], [0, 0.2, 0.42, 0.58, 0.7, 0.8, 0.88, 0.94, 0.98, 1]][lev], u0, u1, w, [0.93, 0.4, 2.6, 0.72], [0.93, 0.33, 1.7, 1.1], h0, 0.7 + L * 0.03, L * 0.07, ch, cl), y = (t) => h.at(t)[1];
      // krmna ploščad, stopnice ob straneh in lopa
      pad(u0 - pl, u0 + 0.02, w * 0.86, w * 0.92, 0.12, 0.12, 0.36, WHITE, TEAK, 0, 0.04); if (hi) deske(u0 - pl + 0.06, u0 - 0.05, w * 0.82, 0.48, DK, 7);
      face([u0 - 0.03, 0.62, -w * 0.5], [u0 - 0.03, 0.62, w * 0.5], [u0 - 0.03, h0 - 0.16, w * 0.5], [u0 - 0.03, h0 - 0.16, -w * 0.5], AFT, sh(ch, 0.72), sh(ch, 0.86)); for (const s of [1, -1]) for (let i = 0; i < (hi ? 4 : 2); i++) { const n = hi ? 4 : 2, e = (n - i) * 1.1 / n; pad(u0 - e, u0 + 0.02, 0.36, 0.36, 0.48 + (h0 - 0.5) * i / n, 0.48 + (h0 - 0.5) * i / n, (h0 - 0.5) / n, WHITE, TEAK, s * w * 0.7, 0.01); }
      deck(h, 1, 0.24, yf, DECK, TEAK);
      const yb = y(0.2) - 0.08, y1 = y(0.55) + 0.42, y2 = y1 + 1.15, y3 = y2 + 0.24, y4 = y3 + 0.62, y5 = y4 + 1.15, y6 = y5 + 0.2, A = outl(U(0.2), U(0.56), U(0.71), w * 0.78, w * 0.75, w * 0.36), B = outl(U(0.2), U(0.56) - 0.1, U(0.71) - 0.35, w * 0.77, w * 0.73, w * 0.35), C = outl(U(0.2), U(0.56) - 0.5, U(0.71) - 1.5, w * 0.72, w * 0.68, w * 0.33), E = outl(U(0.02), U(0.56) - 0.4, U(0.71) - 1.2, w * 0.9, w * 0.82, w * 0.42);
      ring(A, yb, B, y1, sh(WHITE, 0.8), WHITE); ring(B, y1, C, y2, GLASS, SHINE); ring(E, y2, grow(E, 0.05), y3, sh(WHITE, 0.76), WHITE); cap(grow(E, 0.05), y3, PALE);
      const F = outl(U(0.24), U(0.46), U(0.58), w * 0.66, w * 0.62, w * 0.3), G = outl(U(0.24), U(0.46) - 0.1, U(0.58) - 0.3, w * 0.65, w * 0.61, w * 0.29), H = outl(U(0.24), U(0.46) - 0.5, U(0.58) - 1.4, w * 0.6, w * 0.56, w * 0.27), J = outl(U(0.1), U(0.46) - 0.4, U(0.58) - 1.1, w * 0.74, w * 0.68, w * 0.36);
      ring(F, y3, G, y4, sh(WHITE, 0.8), WHITE); ring(G, y4, H, y5, GLASS, SHINE); ring(J, y5, grow(J, 0.04), y6, sh(WHITE, 0.76), WHITE); cap(grow(J, 0.04), y6, PALE);
      port(h, 0.27, 0.4, 0.5, 0.68, hi ? 0.03 : 0.08); port(h, 0.44, 0.54, 0.5, 0.68, hi ? 0.03 : 0.08);
      for (const s of [1, -1]) { film([U(0.2), yb, s * w * 0.79], [U(0.2), y2, s * w * 0.79], [U(0.06), y2, s * w * 0.86], null, WHITE, sh(WHITE, 0.92)); post(U(0.05), s * w * 0.8, h0, y2, WHITE, 0.07, 0); post(U(0.12), s * w * 0.68, y3, y5, WHITE, 0.06, 0); }
      // jambor z radarjem, senčnik na zgornji palubi
      const um = U(0.3); pad(um - 0.5, um + 0.5, w * 0.2, w * 0.12, y6, y6, 1.5, WHITE, WHITE, 0, 0.24); pad(um - 0.2, um + 0.1, w * 0.62, w * 0.62, y6 + 1.4, y6 + 1.4, 0.12, WHITE, WHITE, 0, 0.03); if (ex < 0.5) { pad(U(0.12), U(0.27), w * 0.62, w * 0.62, y6 + 1.75, y6 + 1.75, 0.12, cu, mix(cu, WHITE, 0.5), 0, 0.1); for (const s of [1, -1]) for (const t of [0.13, 0.26]) post(U(t), s * w * 0.56, y6, y6 + 1.75, STEEL, 0.04, 0); }
      if (!hi) { for (const s of [1, -1]) pad(um - 0.35, um + 0.35, 0.35, 0.35, y6 + 1.52, y6 + 1.52, 0.55, WHITE, WHITE, s * w * 0.46, 0.16); if (lev) { rail(h, 2, 0.8); fend(h, [0.1, 0.5], fc, 0.24); } return y6 + 2; }
      stripe(h, VSE, 0.93, 0.99, ch === WHITE ? PALE : WHITE, 0.06); stripe(h, VSE.slice(1, 9), 0.24, 0.28, ch === WHITE ? cl : WHITE, 0.04); luk(h, [0.6, 0.66, 0.72, 0.78], 0.54, 0.26); drsna(h, 1, 0.05, NS, 0.24); sidro(h, 1.8);
      okvir(B, y1, C, y2, [0.16, 0.34, 0.52, 0.7, 0.88], WHITE); okvir(G, y4, H, y5, [0.25, 0.5, 0.75], WHITE); face([U(0.2) - 0.03, yf + 0.1, -w * 0.42], [U(0.2) - 0.03, yf + 0.1, w * 0.42], [U(0.2) - 0.03, y2 - 0.12, w * 0.42], [U(0.2) - 0.03, y2 - 0.12, -w * 0.42], AFT, GLASS, SHINE); face([U(0.24) - 0.03, y3 + 0.1, -w * 0.4], [U(0.24) - 0.03, y3 + 0.1, w * 0.4], [U(0.24) - 0.03, y5 - 0.12, w * 0.4], [U(0.24) - 0.03, y5 - 0.12, -w * 0.4], AFT, GLASS, SHINE);
      deske(U(0.02), U(0.19), w * 0.76, yf, DK, 7); pad(U(0.015), U(0.015) + 0.7, w * 0.5, w * 0.5, yf, yf, 0.44, PALE, cu, 0, 0.05); pad(U(0.015) - 0.02, U(0.015) + 0.16, w * 0.5, w * 0.5, yf, yf, 0.8, cu, mix(cu, WHITE, 0.4), 0, 0.04); miza(U(0.1), 0, yf, 0.5, w * 0.36); for (const s of [1, -1]) seat(U(0.145), s * w * 0.2, 0.26, yf, 0.44, cu);
      flat(U(0.03), U(0.235), w * 0.82, w * 0.82, y3 + 0.02, y3 + 0.02, TEAK); deske(U(0.03), U(0.235), w * 0.78, y3 + 0.03, DK, 7); miza(U(0.17), 0, y3, 0.7, w * 0.3); for (const s of [1, -1]) { blaz(U(0.05), U(0.2), 0.3, 0.3, y3, y3, 0.4, cu, s * w * 0.62, 3); bar([U(0.025), y3 + 0.9, s * w * 0.86], [U(0.3), y3 + 0.9, s * w * 0.85], 0.03, RAIL); film([U(0.025), y3 + 0.05, s * w * 0.86], [U(0.24), y3 + 0.05, s * w * 0.86], [U(0.24), y3 + 0.8, s * w * 0.86], [U(0.025), y3 + 0.8, s * w * 0.86], SHINE, mix(SHINE, WHITE, 0.4)); }
      bar([U(0.025), y3 + 0.9, -w * 0.86], [U(0.025), y3 + 0.9, w * 0.86], 0.03, RAIL); for (const v of [-0.5, 0, 0.5]) post(U(0.025), v * w, y3, y3 + 0.9, RAIL, 0.025, 0);
      flat(U(0.11), U(0.27), w * 0.62, w * 0.62, y6 + 0.02, y6 + 0.02, TEAK); deske(U(0.11), U(0.27), w * 0.6, y6 + 0.03, DK, 6); blaz(U(0.13), U(0.22), w * 0.4, w * 0.4, y6, y6, 0.36, cu, 0, 3); for (const s of [1, -1]) bar([U(0.105), y6 + 0.85, s * w * 0.7], [U(0.4), y6 + 0.85, s * w * 0.66], 0.03, RAIL); for (const s of [1, -1]) for (const t of [0.105, 0.2, 0.3, 0.4]) post(U(t), s * w * 0.68, y6, y6 + 0.85, RAIL, 0.025, 0); bar([U(0.105), y6 + 0.85, -w * 0.7], [U(0.105), y6 + 0.85, w * 0.7], 0.03, RAIL);
      const K2 = outl(U(0.34), U(0.4), U(0.45), w * 0.56, w * 0.5, w * 0.24); ring(K2, y6, grow(K2, -0.04), y6 + 0.55, sh(WHITE, 0.8), WHITE, FRONT, 0.8); seat(U(0.36), 0, 0.5, y6, 0.5, cu);
      for (const s of [1, -1]) { kupola(um - 0.05, y6 + 1.52, s * w * 0.46, 0.42); bar([um - 0.2, y6 + 1.5, s * w * 0.6], [um - 0.7, y6 + 4, s * w * 0.6], 0.025, WHITE, 0.01); } pad(um + 0.02, um + 0.16, 0.95, 0.95, y6 + 1.72, y6 + 1.72, 0.14, WHITE, WHITE, 0, 0.02); post(um, 0, y6 + 1.4, y6 + 3, WHITE, 0.05, 1);
      // premec: blazine, vitlo, loputi ali čoln
      if (ex > 0.62) { const c = U(0.78), yt = y(0.78) + 0.12, T = pick(rx, TUBE); for (const s of [1, -1]) pad(c - 1.4, c + 1.1, 0.2, 0.2, yt, yt + 0.06, 0.42, T, sh(T, 1.08), s * 0.62, 0.09); pad(c + 0.9, c + 1.5, 0.8, 0.4, yt, yt + 0.1, 0.42, T, sh(T, 1.08), 0, 0.12); flat(c - 1.3, c + 1, 0.6, 0.6, yt + 0.12, yt + 0.15, GREY); pad(c - 0.4, c, 0.24, 0.24, yt + 0.12, yt + 0.12, 0.6, WHITE, PALE, 0, 0.05); }
      else for (const s of [1, -1]) blaz(U(0.72), U(0.83), w * 0.2, w * 0.16, y(0.72) + 0.06, y(0.83) + 0.05, 0.24, cu, s * w * 0.22, 3);
      const q = h.at(0.9); pad(q[0] - 0.3, q[0] + 0.3, 0.3, 0.24, q[1], q[1], 0.32, STEEL, GREY, 0, 0.06); for (const s of [1, -1]) pad(U(0.3), U(0.3) + 0.9, 0.24, 0.24, y3, y3, 0.42, WHITE, WHITE, s * w * 0.78, 0.12);
      rail(h, 2, 0.85, 0.08); fend(h, [0.1, 0.5, 0.3], fc, 0.24); obroc(U(0.2) - 0.06, y3 + 0.45, w * 0.86, 0.32); zast(u0 + 0.05, h0, 0, 1.7);
      return y6 + 2; };

    // najdlje: trup iz štirih bokov, paluba, kabina s temnim steklom in jambor (na zaslonu nekaj pik; višina luči ostane)
    const speck = (L, top, mast, big, k) => { const w = L * 0.15, h = big ? 1.5 : 0.8, A = [[-L / 2, w], [L * 0.2, w], [L / 2, 0]], c = k % 5 ? WHITE : PAINT[k % 6], lo = sh(c, 0.8);
      for (const s of [1, -1]) { const q = (p, y, e = 0) => [p[0] - e, y, s * p[1] * (e ? 0.86 : 1)];
        face(q(A[0], -0.15), q(A[1], -0.15), q(A[1], h), q(A[0], h), [0, 0, s], lo, c); face(q(A[1], -0.15), q(A[2], -0.15, 0.4), q(A[2], h + 0.2), q(A[1], h), [0.4, 0, s], lo, c); }
      face([-L / 2, -0.15, -w], [-L / 2, -0.15, w], [-L / 2, h, w], [-L / 2, h, -w], AFT, lo, c); face([-L / 2, h, -w], [-L / 2, h, w], [L * 0.2, h, w], [L * 0.2, h, -w], UP, DECK); face([L * 0.2, h, -w], [L * 0.2, h, w], [L / 2, h + 0.2, 0], null, UP, DECK);
      if (L > 5) { const y2 = Math.max(h + 0.5, mast ? h + 0.5 : top - 0.8); pad(-L * 0.22, L * 0.2, w * 0.75, w * 0.6, h, h, y2 - h, GLASS, WHITE, 0, 0.12); }
      if (mast) bar([L * 0.05, h, 0], [L * 0.05, h + L * 1.15, 0], 0.09, STEEL); };
    for (let k = 0; k + 3 < BT.length; k += 4) { const x = BT[k] / 10, z = BT[k + 1] / 10, L = BT[k + 2] / 10, rot = BT[k + 3] * Math.PI / 180, d = dg(x, z); if (d > 620 || !inSea(x, z)) continue;
      const r = rng(5150 + k * 7), a = r(); r(); rx = rng(9001 + k * 13); lev = d < near ? 2 : d < mid ? 1 : 0; const tiny = L < 20 && d > (L > 11 ? 130 : 80); g = tiny ? new GB() : far.get(x, z); X = x; Z = z; cr = Math.cos(rot); sr = Math.sin(rot);
      lamp[k] = (L > 20 ? big : L < 7.5 ? small : L <= 11 ? a < 0.27 ? sail : a < 0.55 ? cabin : sport : a < 0.28 ? sail : yacht)(L, r);
      if (tiny) { g = far.get(x, z); speck(L, lamp[k], L > 7.5 && a < (L <= 11 ? 0.27 : 0.28), L > 11, k); } }
    return lamp;
  }

  function build(ctx) {
    if (!P) prep();
    const { root, out, tex, scen, gH, gmAt, HYi, B, MC_ISLAND, excl, excluded, GM } = ctx, D = P.D, d = P.d, R = rng(74311);
    // Big: vse v enem kosu (Chunks se deli tudi pri 0,0). FA (meče senco) in FB (ne): vse stavbe v enem materialu; slika se izbere po v (32 + 64 × mesto: 0–2 in 7 pročelja, 3 pritličje, 4 prod, 5 korci, 6 pločevina, 8 velike sodobne stavbe, 9 stavba boksov)
    const Big = () => { const c = new Chunks(4000, true), q = c.get.bind(c); c.get = (x, z) => q(x + 2000, z + 2000); return c; }, FA = new Chunks(240, true), FB = new Chunks(160, true);
    const slot = (ch, s) => { const w = (uv) => { if (!uv) return uv; const k = 32 + 64 * s - (s > 3 && s < 7 ? Math.floor(Math.min(...uv.map((q) => q[1]))) : 0); return uv.map((q) => [q[0], q[1] + k]); }; return { get: (x, z) => { const g = ch.get(x, z); return { quadO: (a, b, c, d, col, o, uv, cs) => g.quadO(a, b, c, d, col, o, w(uv), cs), triO: (a, b, c, col, o, c1, c2, ...uv) => g.triO(a, b, c, col, o, c1, c2, ...w(uv)), triUp: (a, b, c, cs, uv) => g.triUp(a, b, c, cs, w(uv)) }; } }; };
    const far = new Chunks(130), facN = new Chunks(220, true), facF = new Chunks(330, true), tun = new GB(), tunF = new GB(true), grs = new Chunks(900, true), poolW = new GB(), dive = [];
    // pročelja: tri vrste + pritličje; ravne strehe (prod in trakovi) in opeka; DE = skupen izrez za podrobnosti (ograje balkonov, venci, plošče, markize, listje): en material, malo klicev risanja
    const RB = rng(5113), fsN = [0, 1, 2, 7].map((q) => slot(FA, q)), fsF = [0, 1, 2, 7].map((q) => slot(FB, q)), gfl = slot(FB, 3), rfC = slot(FB, 4), tlC = slot(FA, 5), roofC = slot(FB, 6), modF = slot(FA, 8), modN = slot(FB, 8), pitF = slot(FA, 9), DE = new Chunks(160, true), DL = new Chunks(160, true);   // DE meče senco, DL ne (krošnje: senco meče jedro; ograje balkonov)
    const DV = { rail: [0.004, 0.121], sol: [0.14, 0.235], awn: [0.262, 0.363], hed: [0.385, 0.492] }, mul = (c, m) => [c[0] * m, c[1] * m, c[2] * m];
    const WH = [1, 1, 1], VRV = [0.7, 0.66, 0.58], K = (i, e = 2.5) => { const u = (i % 8) * 128, r = (i >> 3) * 128, a = (u + e) / 1024, b = (u + 128 - e) / 1024, c = 3 - (r + 128 - e) / 1024, t = 3 - (r + e) / 1024; return [[a, c], [b, c], [b, t], [a, t]]; };
    const kf = (g, x, y, z, a, hx, hz, i, col) => { const c = Math.cos(a), s = Math.sin(a), q = (p, r) => [x + c * p - s * r, y, z + s * p + c * r]; g.quadUp(q(-hx, -hz), q(hx, -hz), q(hx, hz), q(-hx, hz), [col, col, col, col], K(i)); };
    const kq = (g, x, y, z, a, hw, h, i, col) => { const c = Math.cos(a), s = Math.sin(a), n = [-s * 0.6, 0.8, c * 0.6]; g.quadON([x - c * hw, y, z - s * hw], [x + c * hw, y, z + s * hw], [x + c * hw, y + h, z + s * hw], [x - c * hw, y + h, z - s * hw], n, n, n, n, [x + s * 4, y + h / 2, z - c * 4], col, col, col, col, K(i)); };
    const kb = (g, x, y, z, a, sx, sy, sz, top, side, col) => { const c = Math.cos(a), s = Math.sin(a), hx = sx / 2, hz = sz / 2, q = (p, h, r) => [x + c * p - s * r, y + h, z + s * p + c * r], inn = [x, y + sy / 2, z], U = K(side); for (const [p0, r0, p1, r1] of [[-hx, -hz, hx, -hz], [hx, -hz, hx, hz], [hx, hz, -hx, hz], [-hx, hz, -hx, -hz]]) g.quadO(q(p0, 0, r0), q(p1, 0, r1), q(p1, sy, r1), q(p0, sy, r0), col, inn, U); kf(g, x, y + sy, z, a, hx, hz, top, col); };
    const planter = (x, y, z, a, t) => { const g = DE.get(x, z), i = t < 0.6 ? 8 : 9; kb(g, x, y, z, a, 1.5, 0.55, 0.62, 7, 25, WH); kq(g, x, y + 0.5, z, a, 0.72, 0.55, i, WH); kq(g, x, y + 0.5, z, a + 1.57, 0.32, 0.55, i, WH); };
    const trata = (x, z) => { const c = lcAt(x, z); return c === 1 || c === 2; }, greda = (x, y, z, a) => { const g = DE.get(x, z), c = Math.cos(a), s = Math.sin(a), l = 1.1 + hsh(x, z); kb(g, x, y, z, a, l * 2, 0.24, 1.3, 7, 31, WH); for (const [p, i] of [[-0.62, 8], [0.05, 9], [0.6, 8]]) kq(g, x + c * l * p, y + 0.2, z + s * l * p, a + p, 0.42, 0.5, i, WH); };   // na trati namesto vozil in šotorov: cvetlična greda (ocena)
    const bench = (x, y, z, a) => { const g = DE.get(x, z), c = Math.cos(a), s = Math.sin(a); kf(g, x, y + 0.45, z, a, 0.85, 0.22, 6, WH); kq(g, x + s * 0.24, y + 0.45, z - c * 0.24, a, 0.85, 0.42, 6, WH); box(scen.get(x, z), x, y, z, 1.3, 0.43, 0.06, a, [0.3, 0.31, 0.33], null, true); };
    // pas ob zidu: od a v smeri (ux, uz), navzven (ox, oz); spredaj, zgoraj, spodaj
    const ledge = (g, a, ux, uz, ox, oz, s0, s1, off, y0, y1, c, und) => { const X = (s, o) => a[0] + ux * s + ox * o, Z = (s, o) => a[1] + uz * s + oz * o, m = (s0 + s1) / 2, [v0, v1] = DV.sol, u = (s1 - s0) / 4;
      g.quadO([X(s0, off), y0, Z(s0, off)], [X(s1, off), y0, Z(s1, off)], [X(s1, off), y1, Z(s1, off)], [X(s0, off), y1, Z(s0, off)], c, [X(m, 0), (y0 + y1) / 2, Z(m, 0)], [[0, v0], [u, v0], [u, v1], [0, v1]]);
      g.quadO([X(s0, 0), y1, Z(s0, 0)], [X(s1, 0), y1, Z(s1, 0)], [X(s1, off), y1, Z(s1, off)], [X(s0, off), y1, Z(s0, off)], c, [X(m, 0), y1 - 1, Z(m, 0)], [[0, v0], [u, v0], [u, v1], [0, v1]]);
      if (und) g.quadO([X(s0, 0), y0, Z(s0, 0)], [X(s1, 0), y0, Z(s1, 0)], [X(s1, off), y0, Z(s1, off)], [X(s0, off), y0, Z(s0, off)], mul(c, 0.62), [X(m, 0), y0 + 1, Z(m, 0)], [[0, v0], [u, v0], [u, v1], [0, v1]]); };
    const rail = (g, a, ux, uz, ox, oz, s0, s1, off, y, h, c, bd) => { const [v0, v1] = bd, X = (s, o) => a[0] + ux * s + ox * o, Z = (s, o) => a[1] + uz * s + oz * o, q = (p0, o0, p1, o1, l) => g.quadO([X(p0, o0), y, Z(p0, o0)], [X(p1, o1), y, Z(p1, o1)], [X(p1, o1), y + h, Z(p1, o1)], [X(p0, o0), y + h, Z(p0, o0)], c, [X((s0 + s1) / 2, 0), y + h / 2, Z((s0 + s1) / 2, 0)], [[0, v0], [l / 4, v0], [l / 4, v1], [0, v1]]);
      q(s0, off, s1, off, s1 - s0); q(s0, 0, s0, off, off); q(s1, off, s1, 0, off); };
    const inB = (x, z, m) => x > B.minX + m && x < B.maxX - m && z > B.minZ + m && z < B.maxZ - m;
    // razdalja do osi proge (mreža 16 m; nearest seže samo ~64 m)
    const dg = (() => { const c = 16, nx = Math.ceil(d.nx * d.cell / c) + 1, nz = Math.ceil(d.nz * d.cell / c) + 1, a = new Float32Array(nx * nz), st = Math.max(1, Math.round(8 / T.ds));
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = d.x0 + i * c, z = d.z0 + j * c; let m = 1e18; for (let k = 0; k < T.N; k += st) { const dx = x - T.px[k], dz = z - T.pz[k], q = dx * dx + dz * dz; if (q < m) m = q; } a[j * nx + i] = Math.sqrt(m); }
      return (x, z) => a[clamp(Math.round((z - d.z0) / c), 0, nz - 1) * nx + clamp(Math.round((x - d.x0) / c), 0, nx - 1)]; })();
    // odmik od ograje (nearest), 999 daleč; v pasu predora tudi pobočje nad cevjo
    const clr = (x, z) => { const n = nearest(x, z); return n.i < 0 ? 999 : Math.abs(n.lat) - n.bar; };
    const overTun = (x, z, m) => { const n = nearest(x, z); if (n.i < 0) return false; const s = n.i * T.ds; return s > P.ts0 - 8 && s < P.ts1 + 8 && Math.abs(n.lat) - n.bar < m; };

    /* ---- ograja ob progi: lastna podoba namesto skupne (js/world.js, »armco«). Lice stoji natanko na starem mestu (bar + 0,25 m); trki, barKind in odboj ostanejo.
       Trije jekleni pasovi drug nad drugim in žična mreža z zapognjenim vrhom; en kos do 8 m, podrobnosti v sliki (prej 58 oglišč na 2 m, zdaj 24 na 8 m) ---- */
    const NET = new Chunks(160, true), RH = 1.045;
    const gone = (i, side) => { if (!MC_ISLAND || side !== MC_ISLAND.sg) return false; const q = Math.abs(i * T.ds - MC_ISLAND.s); return Math.min(q, T.len - q) < 28; };   // otok v lasnici: tam ograje ni (SKIPBAR)
    // črta ob progi v danem odmiku. Na notranji strani ovinka z manjšim polmerom se odmaknjena črta prepogne v zanko čez vozišče: tisti vzorci (bad) niso meja proge, združijo se v en vogal
    const crta = (side, off) => { const N = T.N, X = new Float64Array(N), Z = new Float64Array(N), bad = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const o = off(i), x = X[i] = T.px[i] + T.nx[i] * side * o, z = Z[i] = T.pz[i] + T.nz[i] * side * o, m = (o - 0.05) ** 2; if (gone(i, side)) bad[i] = 1;
        for (let q = -40; q <= 40 && !bad[i]; q++) { const j = (i + q + N) % N; if ((x - T.px[j]) ** 2 + (z - T.pz[j]) ** 2 < m) bad[i] = 1; } }
      for (let i = 0; i < N; i++) { const a = (i + N - 1) % N; if (!bad[i] || bad[a]) continue; let e = i; while (bad[e % N]) e++; const b = e % N, x = (X[a] + X[b]) / 2, z = (Z[a] + Z[b]) / 2; for (let k = i; k < e; k++) { X[k % N] = x; Z[k % N] = z; } }
      return { X, Z, bad }; };
    // zaporne gume pred ograjo na obeh zavojih šikane pri pristanišču: [stran, od, do] v metrih po štartni črti; lice gum stoji na meji proge, ograja se umakne za njih
    const GUME = [[1, 2085, 2123], [-1, 2073, 2104]], UM = 1.1, umik = (i, side) => { let u = 0; for (const [sd, a, b] of GUME) if (sd === side) { const m = i * T.ds - T.startS; u = Math.max(u, UM * (1 - sstep(0, 5, Math.max(a - m, m - b)))); } return u; };
    // skupni pločnik pred ograjo je v ostrih notranjih vogalih omejen s polmerom zavoja, zato se je na konici otočka prepognil (temna stopnica): rob gre na isto čisto črto kot ograja
    { const MV = [];   // [stari x, z, novi x, z, razlika višine, začetek kosa]
      for (const side of [-1, 1]) { const N = T.N, bar = side > 0 ? T.br : T.bl, L = crta(side, (i) => bar[i] + 0.45), E = [], sp = (i) => L.bad[i] || E[i] < bar[i] + 0.44;
        for (let i = 0; i < N; i++) { let km = 0; for (let q = -4; q <= 4; q++) km = Math.max(km, T.k[(i + q + N) % N] * side); E[i] = Math.max(T.w + 0.05, km > 0 ? Math.min(bar[i] + 0.45, 0.93 / km) : bar[i] + 0.45); }
        for (let i = 1; i < N; i++) { if (!sp(i)) continue; const i0 = i - 1; let ok = true, b0 = 0, b1 = 0; for (; i < N && sp(i); i++) { if (gone(i, side)) ok = false; if (L.bad[i]) { b0 = b0 || i; b1 = i; } } if (!ok || !b0) continue;
          for (let k = i0 + 1; k < i; k++) { const o = side * E[k]; MV.push([T.px[k] + T.nx[k] * o, T.pz[k] + T.nz[k] * o, L.X[k], L.Z[k], L.bad[k] ? (HYi(b0 - 1) + HYi(b1 + 1)) / 2 - HYi(k) : 0, i0, side]); } } }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const m of MV) { x0 = Math.min(x0, m[0]); x1 = Math.max(x1, m[0]); z0 = Math.min(z0, m[1]); z1 = Math.max(z1, m[1]); }
      for (const o of root.children) { const Q = o.isMesh && o.material.map === tex.paving && o.geometry.attributes; if (!Q || !Q.uv || !Q.normal) continue;
        const p = Q.position.array, uv = Q.uv.array; for (let t = 0; t < p.length; t += 9) { let m = null;
          for (let q = t; q < t + 9; q += 3) { if (p[q] < x0 - 0.01 || p[q] > x1 + 0.01 || p[q + 2] < z0 - 0.01 || p[q + 2] > z1 + 0.01) continue;
            const f = MV.find((e) => Math.abs(e[0] - p[q]) < 0.004 && Math.abs(e[1] - p[q + 2]) < 0.004); if (f) { p[q] = f[2]; p[q + 1] += f[4]; p[q + 2] = f[3]; m = f; } }
          if (m && Q.normal.array[t + 1] > 0.5) for (let q = 0; q < 3; q++) { const i = m[5], dx = p[t + q * 3] - T.px[i], dz = p[t + q * 3 + 2] - T.pz[i], u = t / 9 * 6 + q * 2; uv[u] = (dx * T.nx[i] + dz * T.nz[i] + T.w) / 7; uv[u + 1] = (i * T.ds + dx * T.nz[i] - dz * T.nx[i]) / 7; } } } }
    { const OLD = new Set(['0.8,0.82,0.85', '0.55,0.57,0.6', '0.9,0.9,0.92', '0.7,0.72,0.75', '0.42,0.43,0.46', '0.35,0.36,0.38']);
      for (const g of scen.map.values()) { const p = g.P, n = g.N, c = g.C; let w = 0;
        for (let o = 0; o < p.length; o += 9) { if (OLD.has(c[o] + ',' + c[o + 1] + ',' + c[o + 2])) continue; if (w !== o) for (let q = 0; q < 9; q++) { p[w + q] = p[o + q]; n[w + q] = n[o + q]; c[w + q] = c[o + q]; } w += 9; }
        p.length = n.length = c.length = w; }
      const nU = Math.round(T.len / 8) / T.len, rB = rng(3308);   // u: 1 = 8 m slike, cel krog brez šiva
      const inT = (i) => { const q = (i % T.N) * T.ds; return q > P.ts0 && q < P.ts1; };
      for (const side of [-1, 1]) { const bar = side > 0 ? T.br : T.bl, LC = crta(side, (i) => bar[i] + 0.25 + umik(i, side)), pos = []; let UK = false;
        const at = (k, ex, y) => { const i = k % T.N, o = side * (bar[i] + 0.25 + ex + (UK ? umik(i, side) : 0)); return [T.px[i] + T.nx[i] * o, y + HYi(i), T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < T.N;) { if (gone(i, side)) { const q = pos[pos.length - 1]; if (q && q[1] === i) q[1]++; i++; continue; }
          const a = at(i, 0, 0); let e = i + 1;
          for (; e < T.N && e - i < 4 && !gone(e, side) && inT(e) === inT(i); e++) { const b = at(e + 1, 0, 0), L = Math.hypot(b[0] - a[0], b[2] - a[2]); let ok = true;
            for (let k = i + 1; k <= e && ok; k++) { const c = at(k, 0, 0), t = ((c[0] - a[0]) * (b[0] - a[0]) + (c[2] - a[2]) * (b[2] - a[2])) / (L * L), dv = Math.abs((c[0] - a[0]) * (b[2] - a[2]) - (c[2] - a[2]) * (b[0] - a[0])) / L; ok = dv < 0.03 && Math.abs(a[1] + (b[1] - a[1]) * t - c[1]) < 0.03; }
            if (!ok) break; }
          const sh = 0.93 + rB() * 0.12; let sam = false; for (let k = i; k <= e; k++) if (LC.bad[k % T.N] || umik(k % T.N, side) > 0) sam = true;
          if (sam) { const q = pos[pos.length - 1]; if (q && q[1] === i) q[1] = e; else pos.push([i, e]); } else kos(i, e, sh);
          i = e; }
        // (kosi zase: brez prepognjenih vzorcev, čez vogal en raven kos prave dolžine)
        UK = true; const rC = rng(3309);
        for (const [i0, e0] of pos) { const L = []; for (let k = i0; k <= e0; k++) if (!LC.bad[k % T.N]) L.push(k);
          for (let n = 0; n + 1 < L.length;) { const i = L[n]; let m = n + 1; if (L[m] === i + 1) while (m + 1 < L.length && L[m + 1] === L[m] + 1 && m - n < 2) m++;
            const e = L[m]; kos(i, e, 0.93 + rC() * 0.12, e - i > m - n); n = m; } }
        function kos(i, e, k, vogal) { const m = at(i, 3, 0.5), m2 = at(e, 3, 0.5), beh = [(m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2, (m[2] + m2[2]) / 2], low = [beh[0], beh[1] - 9, beh[2]], uf = Math.floor(i * T.ds * nU), u0 = i * T.ds * nU - uf, c = [k, k, k]; let u1 = e * T.ds * nU - uf;
          if (vogal) { const a = at(i, 0, 0), b = at(e, 0, 0), j = ((i + e) >> 1) % T.N, x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, l = Math.hypot(x - T.px[j], z - T.pz[j]); u1 = u0 + Math.hypot(b[0] - a[0], b[2] - a[2]) * nU; beh[0] = low[0] = x + (x - T.px[j]) / l * 3; beh[2] = low[2] = z + (z - T.pz[j]) / l * 3; }
          const st = (g, e0, y0, e1, y1, v0, v1, ins) => g.quadO(at(i, e0, y0), at(e, e0, y0), at(e, e1, y1), at(i, e1, y1), c, ins, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
          const g = DE.get(beh[0], beh[2]); st(g, 0, -0.08, 0, RH, 2, 2 + 144 / 1024, beh); st(g, 0, RH, 0.13, RH, 2 + 150 / 1024, 2 + 166 / 1024, low);
          if (!inT(i)) { const h = NET.get(beh[0], beh[2]); st(h, 0.1, RH - 0.06, 0.1, 3.5, 0, 0.83, beh); st(h, 0.1, 3.5, -0.32, 3.86, 0.83, 1, beh); } } }
      // gume: dve vrsti skladovnic po štiri, sprednja izmenično po tri rdeče in tri bele; oglat valj brez hrbta (gleda v ograjo)
      const kup = (x, y, z, ux, uz, cell, col, cel, vrh) => { const g = DE.get(x, z), r = 0.31, h = 1.02, U = K(cell), p = (q) => { const c = Math.cos(q * 0.8), s = Math.sin(q * 0.8); return [ux * c - uz * s, 0, ux * s + uz * c]; }, o = (n, v) => [x + n[0] * r, v, z + n[2] * r];
        for (let q = cel ? -4.5 : -2.5; q < (cel ? 3 : 2); q++) { const a = p(q), b = p(q + 1); g.quadON(o(a, y), o(b, y), o(b, y + h), o(a, y + h), a, b, b, a, [x, y + h / 2, z], col, col, col, col, U); }
        kf(g, x, y + h, z, 0, r, r, 34, vrh); };
      for (const [side, m0, m1] of GUME) for (let v = 0; v < 2; v++) { const bar = side > 0 ? T.br : T.bl, L = crta(side, (i) => bar[i] + 0.53 + v * 0.53), P2 = []; let t = 0.3 + v * 0.31, n = 0;
        for (let i = Math.round((m0 + T.startS) / T.ds); i <= (m1 + T.startS) / T.ds; i++) if (!L.bad[i]) P2.push([L.X[i], HYi(i) - 0.04, L.Z[i], -side * T.nx[i], -side * T.nz[i]]);
        for (let k = 1; k < P2.length; k++) { const a = P2[k - 1], b = P2[k], l = Math.hypot(b[0] - a[0], b[2] - a[2]); for (; t <= l; t += 0.62, n++) { const q = a.map((w, j) => w + (b[j] - w) * t / l), f = Math.hypot(q[3], q[4]) || 1;
          const c = Math.floor(n / 3) % 2 ? [0.93, 0.92, 0.9] : [0.8, 0.12, 0.1];
          kup(q[0], q[1], q[2], q[3] / f, q[4] / f, v ? 28 : 33, v ? WH : c, !n || (k === P2.length - 1 && t + 0.62 > l), v ? [0.2, 0.2, 0.21] : c); } t -= l; } } }

    /* ---- daljni relief (zunaj pasu tal ob progi): mreža višinskega modela, celica 28 m ---- */
    const FS = 2, fnx = Math.floor((d.nx - 1) / FS) + 1, fnz = Math.floor((d.nz - 1) / FS) + 1, fy = new Float32Array(fnx * fnz), fsea = new Uint8Array(fnx * fnz), fcell = d.cell * FS;
    for (let j = 0; j < fnz; j++) for (let i = 0; i < fnx; i++) { const x = d.x0 + i * fcell, z = d.z0 + j * fcell, s = inSea(x, z); fsea[j * fnx + i] = s ? 1 : 0; fy[j * fnx + i] = s ? -3 : Math.max(1.4, P.dem[j * FS * d.nx + i * FS]); }
    const farY = (x, z) => { const fx = clamp((x - d.x0) / fcell, 0, fnx - 1.001), fz = clamp((z - d.z0) / fcell, 0, fnz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = j * fnx + i;
      return (fy[a] * (1 - u) + fy[a + 1] * u) * (1 - v) + (fy[a + fnx] * (1 - u) + fy[a + fnx + 1] * u) * v; };
    // terasa zgornje ceste (250-414 m desno) nad nabrežno cesto kot funkcija x: [x, notranji rob, zunanji rob, višina]; zunanji rob je črta pročelij po OSM (1000930353), zahodno od nje vrh stavb ob nabrežju
    const TE = []; for (let m = 250; m <= 414; m += 2) { const i = T.idx(m + T.startS), zo = (o) => T.pz[i] + T.nz[i] * (T.br[i] + o); TE.push([T.px[i] + T.nx[i] * 9.7, zo(0.2), zo(1.55), HYi(i) + 0.1, zo(2.7)]); }
    const terP = (x) => { if (x < TE[0][0] || x >= TE[TE.length - 1][0]) return null; let k = 0; while (TE[k + 1][0] <= x) k++; const p = TE[k], q = TE[k + 1], t = (x - p[0]) / (q[0] - p[0]), l = (e) => lerp(p[e], q[e], t);
      return [x, l(1), x < 88 ? l(4) : x < 145.2 ? l(2) : x < 211.5 ? 31.3 + (x - 145.2) * 0.10764 : 27.2, l(3)]; };
    const vU = (x, z) => x > 424 && x < 551 && z > 20.5 && z < 55 && (x < 499 || clr(x, z) > 6) || port(x, z) || nab(x, z),   // ulica, zid in stavba za predorom: brez palm, svetilk, grmov in šotorov
      avK = (x, z) => x > 55 && x < 223 && z > 19 && z < 41, terY = (x, z) => { const p = avK(x, z) && terP(x); return p && z >= p[1] && z <= p[2] ? p[3] : -1; };
    const gy = (x, z) => { if (nabP(x, z)) return antY(x) + 0.06; const t = terY(x, z); return t > 0 ? t : inB(x, z, 0) ? gmAt(x, z).y : farY(x, z); };   // tla pod predmetom
    { const pos = new Float32Array(fnx * fnz * 3), col = new Float32Array(fnx * fnz * 3), idx = [], ins = new Uint8Array(fnx * fnz), Rf = rng(99);
      for (let j = 0; j < fnz; j++) for (let i = 0; i < fnx; i++) { const k = j * fnx + i, x = d.x0 + i * fcell, z = d.z0 + j * fcell, q = lcAt(x, z), h = fy[k];
        ins[k] = inB(x, z, 6) ? 1 : 0; pos[k * 3] = x; pos[k * 3 + 1] = h - (ins[k] ? 4 : 0); pos[k * 3 + 2] = z;
        let c = q === 1 ? [0.4, 0.53, 0.3] : q === 2 ? [0.27, 0.42, 0.22] : q === 3 ? [0.86, 0.8, 0.64] : q === 4 ? [0.62, 0.59, 0.54] : h > 150 ? [0.5, 0.52, 0.42] : [0.68, 0.65, 0.6];
        if (fsea[k]) c = [0.2, 0.4, 0.5]; const m = 0.92 + Rf() * 0.16; col[k * 3] = c[0] * m; col[k * 3 + 1] = c[1] * m; col[k * 3 + 2] = c[2] * m; }
      for (let j = 0; j < fnz - 1; j++) for (let i = 0; i < fnx - 1; i++) { const a = j * fnx + i, b = a + 1, c = a + fnx, e = c + 1;
        if (ins[a] && ins[b] && ins[c] && ins[e]) continue; if (fsea[a] && fsea[b] && fsea[c] && fsea[e]) continue; idx.push(a, c, b, b, c, e); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    if (API.rsFar && D.far) out.dyn.far = API.rsFar(root, D.far, 'summer', 6, (h, dd) => { const c = h < 140 ? [0.7, 0.67, 0.6] : h < 620 ? [0.42, 0.48, 0.34] : [0.62, 0.6, 0.55], f = (1 - Math.exp(-dd / 30000)) * 0.85; return c.map((v, k) => lerp(v, [0.74, 0.8, 0.88][k], f)); });

    /* ---- zelenice: prekrivna mreža čez trikotnike tal, ki so v celoti trata ali gozd ---- */
    if (GM) { const W = GM.nx + 1, p = GM.pos, V = (k) => [p[k * 3], p[k * 3 + 1] + 0.09, p[k * 3 + 2]], q = new Uint8Array(W * (GM.nz + 1));
      for (let k = 0; k < q.length; k++) { const x = p[k * 3], z = p[k * 3 + 2], c = lcAt(x, z); q[k] = (c === 1 || c === 2) && p[k * 3 + 1] > 0.5 && clr(x, z) > 1.2 && !overTun(x, z, 38) ? c : 0; }
      const C = (k) => { const m = 0.9 + ((k * 7919) % 13) / 13 * 0.2; return q[k] === 2 ? [0.62 * m, 0.78 * m, 0.56 * m] : [0.95 * m, 1.02 * m, 0.82 * m]; }, U = (k) => [p[k * 3] / 6, -p[k * 3 + 2] / 6];
      const tri = (a, b, c) => { if (q[a] && q[b] && q[c]) grs.get(p[a * 3], p[a * 3 + 2]).triUp(V(a), V(b), V(c), [C(a), C(b), C(c)], [U(a), U(b), U(c)]); };
      for (let j = 0; j < GM.nz; j++) for (let i = 0; i < GM.nx; i++) { const a = j * W + i, b = a + 1, c = a + W, e = c + 1; tri(a, c, b); tri(b, c, e); } }

    /* ---- stavbe: obrisi po OSM, višine po oznakah (ali ocena po vrsti) ---- */
    const polys = [], bGrid = new Map(), BC = 48, bKey = (i, j) => i * 4096 + j;
    // stavbe, ki jih podatki izpuščajo, ker po OpenStreetMap segajo v pas ceste ali so narisane v kosih (© sodelavci OSM, ODbL): tu odrezane 1,5 m za ograjo. Zadnje število je višina strehe v dm:
    // tri na brežini med zgornjo in pristaniško cesto imajo streho v ravnini zgornje ceste (po OSM čez njo teče pešpot; natančna višina je ocena, prav tako višine brez oznake nadstropij), stavba pri 720 m ima po OSM tri nadstropja nad cesto
    const DOD = [[2584, 280, 250, 0, [0, 0, 181, 53, 269, 74, 256, 161, -11, 142], 274], [2879, 359, 280, 0, [0, 0, 131, 19, 220, 19, 307, 10, 343, 29, 330, 144, -13, 92], 308], [3224, 387, 300, 0, [0, 0, -10, -21, 91, -47, 216, 4, 256, 15, 245, 31, 216, 31, 154, 46, 104, 71, 61, 111, 27, 109, 31, -2], 329], [-471, 1403, 130, 0, [0, 0, -20, 117, -39, 147, -62, 152, -157, 127, -142, 37, -113, 43, -100, -16, -16, -2], 0], [3815, -355, 105, 0, [0, 0, 27, 42, 53, 60, 53, 75, 43, 85, -17, 87, -3, 287, -17, 300, -140, 325, -213, 237, -225, 187, -215, 177, -117, 160], 455], [375, 5091, 65, 0, [0, 0, 45, 0, 88, 38, 88, 70, 73, 83, -174, 90, -184, 80, -187, 15, -177, 5], 0],
      // stavbi med nabrežno in zgornjo cesto (OSM 507048725 in 508221117, višin v OSM ni: streha je v višini zgornje ceste); 1 na koncu: pročelje gleda na spodnjo cesto
      [1300, 299, 150, 0, [0, 0, 92, 8, 152, 14, 156, -22, 93, -22, 0, -25], 136, 1], [1132, 284, 150, 0, [0, 0, 168, 15, 168, -10, 55, -15, 0, -19], 124, 1],
      [990, 264, 150, 0, [0, 0, 142, 20, 142, 1, 96, -3, 0, -13], 112, 1], [880, 249, 150, 0, [0, 0, 110, 15, 110, 3, 0, -9], 103, 1],
      // stavba med Mirabeaujem in Portierjem (OSM 161733281, 8 nadstropij), ob progi obrezana na 10,4 m od osi in ob klančini za 1,3 m
      [7747, -2523, 270, 0, [0, 0, -141, 7, -159, 5, -174, 86, -204, 81, -223, 183, -144, 370, -70, 382, -67, 375], 370],
      // dolga stavba pod Skalo (OSM 161885377) v dveh delih, zahodni del ob izletni coni nadomešča oporni zid z loki; višina je ocena
      [683, 5294, 117, 2, [20, 0, 797, -21, 1317, -35, 1317, 234, 1289, 235, 1290, 255, 837, 267, 837, 258, 615, 264, 293, 262, 160, 221, 159, 187, 47, 190, 0, 181, 0, 28], 140],
      [2000, 5259, 117, 2, [0, 0, 1006, -27, 1029, -28, 1041, 237, 0, 269], 140]];
    for (const b of D.bld.concat(DOD)) { const pts = []; let cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let k = 0; k < b[4].length; k += 2) { const x = (b[0] + b[4][k]) / 10, z = (b[1] + b[4][k + 1]) / 10; pts.push([x, z]); cx += x; cz += z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const p = { pts, cx: cx / pts.length, cz: cz / pts.length, h: b[2] / 10, kind: b[3], x0, x1, z0, z1, nov: b.length > 5, vrh: (b[5] || 0) / 10, q: b[6] }; polys.push(p);
      for (let i = Math.floor(x0 / BC); i <= Math.floor(x1 / BC); i++) for (let j = Math.floor(z0 / BC); j <= Math.floor(z1 / BC); j++) { const k = bKey(i, j); let a = bGrid.get(k); if (!a) bGrid.set(k, a = []); a.push(p); } }
    polys[734].vrh = 25.6;   // javna stavba pod zgornjo cesto (OSM 176722820): streha je v višini dovoza za njo (ocena po javnem modelu višin), ne 25 m nad vrhom brega
    const inBld = (x, z, m) => { const a = bGrid.get(bKey(Math.floor(x / BC), Math.floor(z / BC))); if (!a) return false; for (const p of a) if (x > p.x0 - m && x < p.x1 + m && z > p.z0 - m && z < p.z1 + m && (inPoly(p.pts, x, z) || (m > 0 && (inPoly(p.pts, x + m, z) || inPoly(p.pts, x - m, z) || inPoly(p.pts, x, z + m) || inPoly(p.pts, x, z - m))))) return true; return false; };
    // strehe treh stavb nad predorom: vrt s potmi in klopmi, travni pasovi in bazen po OpenStreetMap (© sodelavci OSM, ODbL; decimetri); lega gredic, grmov in dreves je ocena.
    // Vse gre v skupino pokrova (tun), da v predoru izgine skupaj z njim.
    const OT = { vrt: [5585, -97, 5698, 160, 5759, 498, 5846, 522, 5907, 468, 6215, 585, 6301, 515, 6301, 484, 6500, 314, 6512, 121, 6924, -164, 7155, -83, 7593, -440, 7574, -623, 7527, -769, 7173, -890, 7020, -1030, 6756, -860, 6718, -678, 6595, -602, 6400, -507, 6205, -295, 6047, -137, 5902, -318, 5827, -328, 5700, -225], pas: [[7275, -283, 7271, -317, 7495, -496, 7470, -665, 7464, -664, 7446, -652, 7446, -636, 7410, -609, 7405, -643, 7445, -673, 7402, -690, 7381, -671, 7406, -495, 7189, -315, 7247, -302, 7252, -265], [7156, -286, 7170, -202, 7115, -156, 7074, -171, 7065, -235, 6952, -277, 6907, -237, 6823, -270, 6794, -468, 6850, -514, 6848, -537, 6828, -546, 6868, -595, 6945, -674, 6980, -646, 6930, -592, 6886, -578, 6894, -508, 6879, -490, 6900, -349, 6882, -336, 6824, -355, 6831, -318, 6894, -292, 6904, -304, 6903, -333, 6915, -341, 7117, -264], [7451, -713, 7372, -744, 7362, -810, 7116, -906, 7136, -950, 7147, -1005, 7138, -1070, 7113, -1125, 7097, -1188, 7105, -1231, 7174, -1349, 7245, -1399, 7274, -1369, 7328, -1409, 7424, -1374, 7343, -1300, 7247, -1327, 7205, -1302, 7194, -1255, 7130, -1201, 7200, -1003, 7176, -983, 7192, -918, 7526, -792, 7528, -767, 7512, -753, 7476, -767, 7447, -748], [7370, -679, 7145, -767, 7148, -793, 7190, -828, 7223, -817, 7232, -753, 7389, -694]], grm: [6659, 150, 6653, 112, 6855, -54, 7209, 82, 7245, 331, 6960, 565, 6897, 541, 6891, 491, 6795, 452, 6752, 485, 6728, 476, 6715, 381, 6930, 463, 7118, 313, 7077, 65, 6863, -18, 6853, -9, 6823, 16, 6794, 39, 6671, 139], baz: [7788, -1494, 7796, -1438, 7814, -1456, 7845, -1440, 7972, -1536, 7959, -1624, 7941, -1634, 7811, -1545, 7813, -1518],
      pot: [[6490, 138, 6511, 336, 6215, 604, 5914, 479, 5893, 432, 5804, 398, 5748, 60, 5681, -7], [6912, -201, 6826, -133, 6679, -14, 6490, 138]], klop: [600, 50, 613, 54, 635, 44, 647, 34, 659, 3] };
    { const pr = (a) => { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i] / 10, a[i + 1] / 10]); return P; }; for (const k in OT) if (k !== 'klop') OT[k] = Array.isArray(OT[k][0]) ? OT[k].map(pr) : pr(OT[k]); }
    const strehaT = (p, top) => { const n = p.pts.length, Q = rng(7411 + n), G = [0.3, 0.37, 0.2], rob = [0.95, 0.94, 0.9];
      const plo = (P, c, h) => { for (const f of THREE.ShapeUtils.triangulateShape(P.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const a = f.map((i) => [P[i][0], top + h, P[i][1]]); tun.triUp(a[0], a[1], a[2], [c, c, c]); } };
      const grm = (x, z, r) => ico(tun, x, top + r * 0.45, z, r, 0.85, vary([0.2, 0.35, 0.13], Q, 0.25), Q, 0.3);
      const posej = (P, m, r0) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } for (let k = 0, t = 0; k < m && t < m * 14; t++) { const x = x0 + (x1 - x0) * Q(), z = z0 + (z1 - z0) * Q(); if (inPoly(P, x, z)) { grm(x, z, r0 * (0.7 + 0.6 * Q())); k++; } } };
      if (n === 10) { plo(OT.grm, G, 0.07); posej(OT.grm, 46, 0.8); return; }
      if (n === 27) { for (const P of OT.pas) { plo(P, G, 0.07); posej(P, 10, 0.6); }
        plo(OT.baz, [0.16, 0.5, 0.66], 0.1); OT.baz.forEach((a, e) => { const b = OT.baz[(e + 1) % OT.baz.length]; box(tun, (a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.6, 0.6, 0.18, Math.atan2(b[1] - a[1], b[0] - a[0]), rob, rob, true); }); return; }
      if (n !== 14) return;
      let L = 0, ax = 1, az = 0; for (let i = 0; i < n; i++) { const a = p.pts[i], b = p.pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; ax = (b[0] - a[0]) / l; az = (b[1] - a[1]) / l; } }
      const C = 2.4, H = Math.ceil(Math.hypot(p.x1 - p.x0, p.z1 - p.z0) / 2 / C), at = (i, j) => [p.cx + (ax * i - az * j) * C, p.cz + (az * i + ax * j) * C], ang = Math.atan2(az, ax);
      const pot = (x, z) => { let d = 1e9; for (const P of OT.pot) for (let k = 0; k + 1 < P.length; k++) { const a = P[k], vx = P[k + 1][0] - a[0], vz = P[k + 1][1] - a[1], t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t)); } return d; };
      const ok = (i, j) => { if (((i % 11) + 11) % 11 === 5 || ((j % 7) + 7) % 7 === 3) return false; const c = at(i + 0.5, j + 0.5); if (!inPoly(OT.vrt, c[0], c[1]) || pot(c[0], c[1]) < 2.3) return false; for (const u of [-1.7, 1.7]) for (const w of [-1.7, 1.7]) if (!inPoly(p.pts, c[0] + ax * u - az * w, c[1] + az * u + ax * w)) return false; return true; };
      const Y = (q, h) => [q[0], top + h, q[1]], T1 = [];
      for (let j = -H; j < H; j++) for (let i = -H; i < H; i++) { if (!ok(i, j)) continue; let e = i; while (e < H && ok(e, j)) e++;
        const g = vary(G, Q, 0.08); tun.quadUp(Y(at(i, j), 0.07), Y(at(e, j), 0.07), Y(at(e, j + 1), 0.07), Y(at(i, j + 1), 0.07), [g, g, g, g]);
        for (const [r, k] of [[j - 1, 0.18], [j + 1, 0.82]]) if (e - i > 1 && !ok(i + (e - i >> 1), r) && Q() < 0.62) { const c = at((i + e) / 2, j + k); box(tun, c[0], top, c[1], (e - i) * C - 0.5, 0.8, 0.95, ang, [0.17, 0.31, 0.11], [0.22, 0.38, 0.15], true); }
        for (let k = i; k < e; k++) { const u = Q(), c = at(k + 0.25 + 0.5 * Q(), j + 0.25 + 0.5 * Q()); if (u < 0.1 && T1.every((q) => Math.hypot(q[0] - c[0], q[1] - c[1]) > 6)) { T1.push(c); const h = 3.2 + 1.8 * Q(), l = vary([0.21, 0.36, 0.14], Q, 0.2); cyl(tun, c[0], top, c[1], 0.15, h * 0.55, 5, [0.5, 0.36, 0.22], [0.5, 0.36, 0.22]);
          for (const [dx, dy, r] of [[0, 0.62, 0.3], [0.16, 0.74, 0.22], [-0.14, 0.8, 0.2]]) ico(tun, c[0] + dx * h * (Q() < 0.5 ? 1 : -1), top + h * dy, c[1] + dx * h * (Q() - 0.5), h * r, 0.8, l, Q, 0.35); } else if (u < 0.3) grm(c[0], c[1], 0.5 + 0.7 * Q()); } i = e; }
      for (let k = 0; k < OT.klop.length; k += 2) if (inPoly(p.pts, OT.klop[k], OT.klop[k + 1])) box(tun, OT.klop[k], top, OT.klop[k + 1], 1.8, 0.5, 0.45, ang, [0.6, 0.4, 0.22], [0.66, 0.46, 0.27], true);
      // korita z grmi ob robu ploščadi zunaj vrta (ocena)
      for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, s = inPoly(p.pts, (a[0] + b[0]) / 2 - uz * 0.5, (a[1] + b[1]) / 2 + ux * 0.5) ? 1.5 : -1.5;
        for (let t = 3; t < l - 2; t += 6) { const x = a[0] + ux * t - uz * s, z = a[1] + uz * t + ux * s; if (inPoly(OT.vrt, x, z) || !inPoly(p.pts, x, z)) continue; box(tun, x, top, z, 2.8, 0.95, 0.5, Math.atan2(uz, ux), [0.88, 0.86, 0.8], [0.3, 0.25, 0.17], true); for (const o of [-0.7, 0.65]) ico(tun, x + ux * o, top + 0.72, z + uz * o, 0.52 + 0.14 * Q(), 0.8, vary([0.2, 0.35, 0.13], Q, 0.25), Q, 0.3); } } };
    const WALLC = [[0.95, 0.9, 0.78], [0.93, 0.8, 0.58], [0.93, 0.77, 0.69], [0.96, 0.95, 0.92], [0.89, 0.83, 0.71], [0.96, 0.88, 0.68], [0.9, 0.86, 0.8]];
    const convex = (pts) => { let sg = 0; const n = pts.length; for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n], c = pts[(k + 2) % n], cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cr) < 1e-6) continue; if (sg && Math.sign(cr) !== sg) return false; sg = Math.sign(cr); } return true; };
    // ali zunanja stran stene gleda na katero od točk proge (rezerva 25 m za kamero ob cesti); druge se ne rišejo in ne mečejo sence
    const TS = []; for (let s = 0; s < T.len; s += 20) { const i = T.idx(s); TS.push(T.px[i], T.pz[i]); }
    const seen = (x, z, ox, oz) => { for (let k = 0; k < TS.length; k += 2) if ((TS[k] - x) * ox + (TS[k + 1] - z) * oz > -25) return true; return false; };
    const nearQ = (x, z) => { let b = 1e9, j = 0; for (let m = 2180; m < 2386; m += 2) { const i = T.idx(m + T.startS), q = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (q < b) { b = q; j = i; } } return { i: j, lat: Math.sqrt(b), bar: T.br[j] }; };   // najbližja točka spodnje ceste ob nabrežju
    const R1 = R, RB1 = RB, RN = rng(8123);   // dodane stavbe imajo svoje zaporedje naključnih števil, da druge ostanejo enake
    for (const p of polys) { if (p === polys[735]) for (let i = 0; i < 7; i++) RB1();   // stavba 734 je zdaj nižja in porabi 7 naključnih števil manj: pročelja vseh naslednjih stavb ostanejo enaka
      const R = p.nov ? RN : R1, RB = p.nov ? RN : RB1, n = p.pts.length, dd = dg(p.cx, p.cz); if (dd > 640 || n < 3 || p.cx < d.x0 + 30 || p.cz < d.z0 + 30 || p.cx > d.x0 + (d.nx - 1) * d.cell - 30 || p.cz > d.z0 + (d.nz - 1) * d.cell - 30) continue;   // zunaj višinskega modela ni tal
      const k = p.kind & 7, inT = !!(p.kind & 8), near = dd < 120 && inB(p.cx, p.cz, 0);
      if (p === polys[886]) { for (let i = 0; i < 33; i++) RB1(); for (let i = 0; i < 3; i++) R1(); p.h = 15; continue; }   // nariše se posebej (spodaj); zaporedji naključnih števil ostaneta
      if (p === polys[884]) { for (let i = 0; i < 30; i++) RB1(); for (let i = 0; i < 3; i++) R1(); p.h = 11; continue; }   // prav tako
      if (k === 4) { dive.push(p); continue; }   // skakalni stolp ob bazenu (man_made=tower, tower:type=diving): riše se pri bazenih
      let g0 = 1e9, g1 = -1e9; for (const [x, z] of p.pts) { const y = gy(x, z); g0 = Math.min(g0, y); g1 = Math.max(g1, y); }
      let bot = g0 - (near ? 0.8 : 4), top = Math.max(gy(p.cx, p.cz), (g0 + g1) / 2, g1 - 1) + p.h;
      if (p.vrh) { top = p.vrh; g1 = top - 3.1; }
      if (inT) { const nn = nearest(p.cx, p.cz); bot = (nn.i >= 0 ? HYi(nn.i) : g0) + 7.0; top = bot + p.h; }
      let col = k === 2 ? vary([0.93, 0.92, 0.89], R, 0.06) : k === 1 ? [0.92, 0.87, 0.76] : k === 3 ? [0.74, 0.74, 0.74] : vary(WALLC[Math.floor(R() * WALLC.length)], R, 0.05);
      const st = k === 0 && !inT ? RB() : 0, si = k !== 0 || inT ? -1 : (p.x1 - p.x0) * (p.z1 - p.z0) > 2600 ? (st < 0.6 ? 1 : 2) : p.h >= 30 ? (st < 0.72 ? 2 : 3) : p.h >= 20 ? (st < 0.32 ? 0 : st < 0.58 ? 1 : st < 0.82 ? 2 : 3) : st < 0.42 ? 0 : st < 0.84 ? 1 : 3,   // vrsta pročelja po višini (OSM): stolpnice z ložami, nižje hiše z okni in polkni (ocena)
        bid = Math.floor(Math.abs(p.cx * 7.3 + p.cz * 3.1)) % 16, gw = inT ? tun : k === 2 ? (near ? modF : modN).get(p.cx, p.cz) : k === 1 || k === 3 ? (near ? scen : far).get(p.cx, p.cz) : si >= 0 ? (near ? fsN : fsF)[si].get(p.cx, p.cz) : (near ? facN : facF).get(p.cx, p.cz);
      if (si === 1 || si === 2 || (si === 3 && p.h >= 20)) col = [lerp(col[0], 0.93, 0.55), lerp(col[1], 0.9, 0.55), lerp(col[2], 0.84, 0.55)];   // večstanovanjske stolpnice so svetlejše in manj nasičene od starih hiš (ocena)
      const floors = Math.max(1, Math.round((top - bot) / 3.1));
      // okna: mreža nadstropij teče od vrha navzdol z enim korakom za vso stavbo (na vogalih se ujema); spodnja vrsta stoji nad najvišjimi tlemi ob steni, pod njo je gladek podstavek do tal (teren ne reže oken)
      const txd = !inT && (k === 0 || k === 2) && top - g1 > 1.6, nf = Math.max(1, Math.round((top - g1) / 3.1)), fp = (top - g1) / nf, BL = Array(4).fill(si === 2 ? [0.5, 0.2] : si === 3 ? [0.105, 0.92] : [0.06, 0.92]), lowc = [col[0] * 0.86, col[1] * 0.86, col[2] * 0.86];
      const gr = inT ? tun : (near ? scen : far).get(p.cx, p.cz), low = p.h < 15 && k !== 2 && k !== 3, top1 = mul(col, 1.03), hip = (low || k === 1) && n <= 8 && convex(p.pts), par = si >= 0 && !hip && dd < 200, gcol = [col[0] * 0.5 + 0.45, col[1] * 0.5 + 0.44, col[2] * 0.5 + 0.42];
      for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez); if (len < 0.25) continue;
        if (k === 3 && !inT) { const wb = top - 0.45; gw.quadO([a[0], wb, a[1]], [b[0], wb, b[1]], [b[0], top + 0.02, b[1]], [a[0], top + 0.02, a[1]], [0.4, 0.42, 0.45], [(a[0] + b[0]) / 2 + (p.cx - (a[0] + b[0]) / 2) * 0.5, top, (a[1] + b[1]) / 2 + (p.cz - (a[1] + b[1]) / 2) * 0.5]);   // nadstrešek (building=roof): venec in stebri, spodaj odprt
          const qx = a[0] + (p.cx - a[0]) * 0.04, qz = a[1] + (p.cz - a[1]) * 0.04; box(gw, qx, bot, qz, 0.34, wb - bot, 0.34, Math.atan2(ez, ex), [0.5, 0.51, 0.53], null, true); continue; }
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = -ez / len * 0.4, nz = ex / len * 0.4, sI = inPoly(p.pts, mx + nx, mz + nz) ? 1 : -1, bays = Math.max(1, Math.round(len / 3.3)), U0 = 32 * bid + (e * 5 + 1) % 8;
        if (!near && !inT && dd > 60 && !seen(mx, mz, -nx * sI / 0.4, -nz * sI / 0.4)) continue;   // stena, ki je ne vidi nobena točka proge
        if (txd) { let wm = -1e9; const ns = Math.max(1, Math.ceil(len / 5)); for (let q = 0; q <= ns; q++) wm = Math.max(wm, gy(a[0] + ex * q / ns, a[1] + ez * q / ns));
          const jw = Math.max(1, nf + Math.floor((g1 - wm) / fp + 0.02)), wy = top - jw * fp, ins = [mx + nx * sI * 5, (top + bot) / 2, mz + nz * sI * 5], win = len >= 1.7, cl = dd < 260;
          const Q = (g, y0, y1, c, uv, cs) => g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, ins, uv, cs);
          // na strmini vrste oken stopničasto sledijo tlom (po oknih), da spodaj ne ostane visok prazen podstavek; vsak odsek = [prvo okno, zadnje, dodatna nadstropja]
          const RU = []; if ((si >= 0 || k === 2) && cl && win && len >= 2.4) for (let q = 0; q < bays; q++) { let w = -1e9; for (let h = 0; h < 3; h++) { const t = (q + h / 2) / bays; w = Math.max(w, gy(a[0] + ex * t - nx * sI, a[1] + ez * t - nz * sI)); } const j = Math.max(0, Math.min(9, Math.floor((wy - w - 0.25) / fp))), r = RU[RU.length - 1]; if (r && r[2] === j) r[1] = q + 1; else RU.push([q, q + 1, j]); } else RU.push([0, bays, 0]);
          const yb = si >= 0 && cl && win && jw >= 2 && len >= 2.4 ? wy + fp : cl ? wy : bot, cy = (y) => mul(col, Math.max(0.68, 0.86 + 0.17 * (y - yb) / (top - yb)));
          for (const [q0, q1, j] of RU) { const A = [a[0] + ex * q0 / bays, a[1] + ez * q0 / bays], B = [a[0] + ex * q1 / bays, a[1] + ez * q1 / bays], w0 = wy - j * fp, S = (g, y0, y1, c, uv, cs) => g.quadO([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], c, ins, uv, cs);
            if (cl) S(gw, bot, w0, lowc, BL, [mul(lowc, 0.62), mul(lowc, 0.62), lowc, lowc]);   // ob tleh temneje: senca stika
            let y0 = cl ? w0 : bot, v0 = (y0 - wy) / fp;
            if (si >= 0 && cl && win && jw + j >= 2 && len >= 2.4) { const gb = Math.max(1, Math.round(len * (q1 - q0) / bays / 4.2)); S(gfl.get(p.cx, p.cz), w0, w0 + fp, gcol, [[U0 + q0, 0], [U0 + q0 + gb, 0], [U0 + q0 + gb, 1], [U0 + q0, 1]], [mul(gcol, 0.7), mul(gcol, 0.7), gcol, gcol]); y0 = w0 + fp; v0 = 1 - j; }   // pritličje z izložbami
            S(gw, y0, top, col, win ? [[U0 + q0, v0], [U0 + q1, v0], [U0 + q1, jw], [U0 + q0, jw]] : BL, [cy(y0), cy(y0), top1, top1]); }
          if (k === 0 && cl && win && len >= 3.4 && jw >= 2) { const nr = p.q ? nearQ(mx, mz) : nearest(mx, mz), ux = ex / len, uz = ez / len, ox = -nx * sI / 0.4, oz = -nz * sI / 0.4;   // prava globina na zidovih, ki gledajo na progo: strešni venec, pas nad pritličjem, balkoni, markize
            if (nr.i >= 0 && Math.abs(nr.lat) < 58 && Math.abs(nr.lat) - nr.bar > 0.9 && (T.px[nr.i] - mx) * ox + (T.pz[nr.i] - mz) * oz > 0) { const g = DE.get(p.cx, p.cz), wc = [Math.min(1, col[0] * 0.45 + 0.52), Math.min(1, col[1] * 0.45 + 0.51), Math.min(1, col[2] * 0.45 + 0.49)], yg = wy + fp;
              ledge(g, a, ux, uz, ox, oz, -0.4, len + 0.4, 0.5, top - 0.4, top + 0.02, wc, true);
              ledge(g, a, ux, uz, ox, oz, -0.15, len + 0.15, 0.2, yg - 0.16, yg + 0.16, wc, false);
              const near2 = Math.abs(nr.lat) < 42, of = Math.min(1.25, Math.abs(nr.lat) - nr.bar - 0.3);
              if (near2 && len >= 5) for (let f = 1; f < jw; f++) { const y = wy + f * fp;
                const bw = len / bays, IR = [0.42, 0.43, 0.45], bal = (s0, s1, o, c, bd) => { ledge(g, a, ux, uz, ox, oz, s0, s1, o, y - 0.12, y + 0.06, wc, s1 - s0 > 3); rail(DL.get(p.cx, p.cz), a, ux, uz, ox, oz, s0, s1, o - 0.05, y + 0.06, 0.97, c, bd); }, par2 = (st, o0, o, c, bd) => { for (let q = o0; q + 2 <= bays; q += st) bal(q * bw + 0.15, (q + 2) * bw - 0.15, o, c, bd); };
                if (si === 2) { const c = bid % 2 ? wc : [0.5, 0.52, 0.55], bd = bid % 2 ? DV.sol : DV.rail; if (bid % 3 === 2 || bays < 4) bal(0.3, len - 0.3, of, c, bd); else if (bid % 3 === 1) par2(3, (bid >> 2) % 2, of, c, bd); }   // po stavbi: čez vse, po dva okna skupaj ali samo lože iz slike
                else if (si === 1) { if (bays < 3 || (f === 1 || f === jw - 2) && bid % 4 !== 3) bal(0.4, len - 0.4, of * 0.8, IR, DV.rail); else for (let q = bays > 14 ? f % 2 : 0; q < bays; q += bays > 14 ? 2 : 1) bal((q + 0.16) * bw, (q + 0.84) * bw, Math.min(0.75, of * 0.7), IR, DV.rail); }   // dolgi balkoni v prvem in predzadnjem nadstropju, vmes posamezni (ocena)
                else if (si === 3 && bays >= 5) par2(4, (bid >> 1) % 2, of * 0.9, bid % 2 ? wc : IR, bid % 2 ? DV.sol : DV.rail);
                else if (f === 1) { if (bays > 5) par2(4, 1, of * 0.8, IR, DV.rail); else bal(len * 0.28, len * 0.72, of * 0.8, IR, DV.rail); } }
              if (near2 && len >= 6 && RB() < 0.55 && Math.abs(nr.lat) - nr.bar > 2.4) { const w = Math.min(len * 0.6, 9), s0 = (len - w) * RB(), y = wy - Math.min(...RU.filter((r) => r[1] > s0 / len * bays && r[0] < (s0 + w) / len * bays).map((r) => r[2])) * fp + fp * 0.8, c = [[0.62, 0.2, 0.18], [0.24, 0.4, 0.33], [0.9, 0.86, 0.76], [0.28, 0.36, 0.5], [0.85, 0.62, 0.3]][Math.floor(RB() * 5)], [v0, v1] = DV.awn, X = (s, o) => a[0] + ux * s + ox * o, Z = (s, o) => a[1] + uz * s + oz * o, u = w / 4;   // markiza (brez napisov)
                g.quadO([X(s0, 0.05), y, Z(s0, 0.05)], [X(s0 + w, 0.05), y, Z(s0 + w, 0.05)], [X(s0 + w, 1.5), y - 0.55, Z(s0 + w, 1.5)], [X(s0, 1.5), y - 0.55, Z(s0, 1.5)], c, [X(s0, 0), y - 3, Z(s0, 0)], [[0, v1], [u, v1], [u, v0], [0, v0]]);
                g.quadO([X(s0, 1.5), y - 0.55, Z(s0, 1.5)], [X(s0 + w, 1.5), y - 0.55, Z(s0 + w, 1.5)], [X(s0 + w, 1.5), y - 0.85, Z(s0 + w, 1.5)], [X(s0, 1.5), y - 0.85, Z(s0, 1.5)], mul(c, 0.9), [X(s0, 0), y, Z(s0, 0)], [[0, v1], [u, v1], [u, v0], [0, v0]]); } } }
          if (par) { Q(gw, top, top + 0.55, [col[0] * 0.97, col[1] * 0.97, col[2] * 0.97], BL);   // rob ravne strehe (zunaj v barvi stene, znotraj siv)
            gr.quadO([a[0], top, a[1]], [b[0], top, b[1]], [b[0], top + 0.55, b[1]], [a[0], top + 0.55, a[1]], [0.7, 0.69, 0.66], [mx - nx * sI * 5, top, mz - nz * sI * 5]); } }
        else if (inT) { const v0 = 64 * (n === 10 ? 8 : 1) + 32, cT = n === 14 ? [0.9, 0.86, 0.78] : n === 10 ? [0.94, 0.855, 0.765] : [0.93, 0.92, 0.89];   // barva druge po OSM (#F0DAC3), drugi dve in vrsta pročelja sta oceni
          tunF.quadO([a[0], bot, a[1]], [b[0], bot, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], cT, [mx + nx * sI * 5, (top + bot) / 2, mz + nz * sI * 5], [[U0, v0], [U0 + bays, v0], [U0 + bays, v0 + floors], [U0, v0 + floors]]); }
        else gw.quadO([a[0], bot, a[1]], [b[0], bot, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], col, [mx + nx * sI * 5, (top + bot) / 2, mz + nz * sI * 5], [[0, 0], [bays, 0], [bays, floors], [0, floors]]); }
      // streha: ravna, pri nizkih izbočenih hišah štirikapna opečna
      const tile = vary([0.74, 0.42, 0.28], R, 0.12); let rc = k === 2 ? [0.95, 0.95, 0.93] : low || R() < 0.35 ? tile : vary([0.8, 0.77, 0.7], R, 0.08);
      if (k !== 3 && !(k === 2)) { rc = hip ? vary([0.98, 0.86, 0.78], RB, 0.12) : vary(RB() < 0.35 ? [1.08, 1.05, 1] : [0.86, 0.85, 0.83], RB, 0.1);
      if (inT && n === 14) rc = [0.56, 0.51, 0.44];   // ravne strehe sive (prod, trakovi), opečne samo štirikapne; na strehah izhod stopnišča in naprave
        const AR = (p.x1 - p.x0) * (p.z1 - p.z0), an = Math.atan2(p.pts[1][1] - p.pts[0][1], p.pts[1][0] - p.pts[0][0]);
        if (par && AR > 220 && inPoly(p.pts, p.cx, p.cz)) { if (dg(p.cx, p.cz) < 90) kb(DE.get(p.cx, p.cz), p.cx, top, p.cz, an, 3.4, 2.4, 2.8, 5, 26, [1, 0.98, 0.94]); else box(gr, p.cx, top, p.cz, 3.4, 2.4, 2.8, an, [0.84, 0.82, 0.78], [0.6, 0.6, 0.58], true); }
        if (par && AR > 120) for (let q = Math.min(5, Math.floor(AR / 130) + 1); q > 0; q--) { const x = p.x0 + (p.x1 - p.x0) * (0.18 + RB() * 0.64), z = p.z0 + (p.z1 - p.z0) * (0.18 + RB() * 0.64), t = RB(), w = 0.9 + RB() * 1.3; if (inPoly(p.pts, x, z) && inPoly(p.pts, x + 1.4, z) && inPoly(p.pts, x - 1.4, z) && Math.hypot(x - p.cx, z - p.cz) > 3.4) { if (dg(x, z) < 90) kb(DE.get(x, z), x, top, z, an, w * (t < 0.7 ? 1 : 1.5), t < 0.3 ? 1.5 : t < 0.7 ? 0.8 : 0.25, t < 0.3 ? 0.8 : t < 0.7 ? 1 : 1.5, t < 0.5 ? 1 : t < 0.7 ? 5 : t < 0.86 ? 4 : 3, t < 0.7 ? 2 : 5, WH); else box(gr, x, top, z, w, t < 0.3 ? 1.5 : 0.8, t < 0.3 ? 0.8 : 1, an, t < 0.5 ? [0.72, 0.73, 0.73] : [0.86, 0.85, 0.82], t < 0.5 ? [0.55, 0.56, 0.57] : [0.7, 0.7, 0.68], true); } } }
      if ((si < 0 || inT) && !hip && k !== 3 && dd < 160 && (p.x1 - p.x0) * (p.z1 - p.z0) > 400) { const RT = rng(7001 + Math.round(Math.abs(p.cx * 13 + p.cz * 7))), an = Math.atan2(p.pts[1][1] - p.pts[0][1], p.pts[1][0] - p.pts[0][0]), W = p.x1 - p.x0, D = p.z1 - p.z0;   // velike sodobne strehe: nizek rob, prezračevalne naprave, izhod (lastno zaporedje naključnih števil)
        for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1.5) continue; box(gr, (a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2, l, 0.5, 0.3, Math.atan2(b[1] - a[1], b[0] - a[0]), [0.9, 0.89, 0.86], [0.78, 0.77, 0.74], true); }
        for (let q = Math.min(8, Math.floor(W * D / 200)); q > 0; q--) { const x = p.x0 + W * (0.1 + RT() * 0.8), z = p.z0 + D * (0.1 + RT() * 0.8), t = RT(), w = 1.4 + RT() * 2.2, c = 2.2; if (inT && n === 14 && inPoly(OT.vrt, x, z)) continue; if (inPoly(p.pts, x + c, z + c) && inPoly(p.pts, x - c, z - c) && inPoly(p.pts, x + c, z - c) && inPoly(p.pts, x - c, z + c)) box(gr, x, top, z, w, t < 0.15 ? 2.5 : 1 + t * 0.5, t < 0.15 ? 2.8 : 1.3, an, t < 0.5 ? [0.72, 0.73, 0.73] : [0.86, 0.85, 0.82], t < 0.5 ? [0.55, 0.56, 0.57] : [0.7, 0.7, 0.68], true); } }
      if (!inT && !hip && k !== 3 && dd < 110 && (p.x1 - p.x0) * (p.z1 - p.z0) > 700) {   // velike ravne strehe ob progi: vrste naprav, svetlobnikov, sončnih plošč in cevi ob najdaljši stranici, lastno zaporedje naključnih števil (razpored je ocena)
        let bl = 0, an = 0; for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; an = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
        const RQ = rng(8101 + Math.round(Math.abs(p.cx * 7 + p.cz * 11))), ca = Math.cos(an), sa = Math.sin(an), W = Math.hypot(p.x1 - p.x0, p.z1 - p.z0) / 2, WT = [1.04, 1.03, 1], ok = (x, z, r) => { for (let q = 0; q < 8; q++) if (!inPoly(p.pts, x + r * Math.cos(q * TAU / 8), z + r * Math.sin(q * TAU / 8))) return false; return dg(x, z) < 100; };
        const kand = [];   // vsa prosta mesta na mreži, nato jih zasede toliko, kolikor jih je najbližje cesti
        for (let v = 3.5 - W, row = 0; v < W; v += 7.2, row++) { const t = (row + RQ()) % 3, o = RQ() * 5, brk = RQ() * 2 * W - W;
          for (let u = 3 - W + o, c = 0; u < W; u += 5.6, c++) { const q = RQ(), x = p.cx + u * ca - v * sa, z = p.cz + u * sa + v * ca; if (Math.abs(u - brk) < 5 || Math.hypot(x - p.cx, z - p.cz) < 4.6 || !ok(x, z, 3.1)) continue; kand.push([x, z, t, q, row * 100 + c, dg(x, z)]); } }
        kand.sort((a, b) => a[5] - b[5]); kand.length = Math.min(kand.length, 40, Math.floor((p.x1 - p.x0) * (p.z1 - p.z0) / 90)); const ks = new Set(kand.map((c) => c[4]));
        for (const [x, z, t, q, id] of kand) { const g = DE.get(x, z);
          if (t < 1) { kb(g, x, top, z, an, 2.5, q < 0.5 ? 1.25 : 1.6, 1.5, 1, 2, WT); if (ks.has(id - 1)) kb(g, x - 2.8 * ca, top + 0.18, z - 2.8 * sa, an, 3.2, 0.5, 0.6, 2, 2, WT); }   // prezračevalne naprave, povezane s cevjo
          else if (t < 2) { for (const w of [-1.15, 1.15]) kb(g, x - w * sa, top + 0.12, z + w * ca, an, 4.8, 0.16, 1.7, 3, 5, WT); }   // sončne plošče
          else kb(g, x, top, z, an, 2.3, 0.42, 2.3, 4, 5, WT); } }   // svetlobniki
      const rq = p.pts[1], ra = Math.atan2(rq[1] - p.pts[0][1], rq[0] - p.pts[0][0]), rcs = Math.cos(ra), rsn = Math.sin(ra), ruv = (q) => [((q[0] - p.cx) * rcs + (q[1] - p.cz) * rsn) / 8, ((q[1] - p.cz) * rcs - (q[0] - p.cx) * rsn) / 8];
      if (hip) { const ap = [p.cx, top + (k === 1 ? 4.5 : Math.min(2.4, Math.sqrt((p.x1 - p.x0) * (p.z1 - p.z0)) * 0.16)), p.cz];
        for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.hypot((a[0] + b[0]) / 2 - p.cx, (a[1] + b[1]) / 2 - p.cz);
          if (inT) gr.triO([a[0], top, a[1]], [b[0], top, b[1]], ap, mul(rc, 0.72), [p.cx, top - 3, p.cz]); else tlC.get(p.cx, p.cz).triO([a[0], top, a[1]], [b[0], top, b[1]], ap, mul(rc, 0.9), [p.cx, top - 3, p.cz], mul(rc, 0.9), mul(rc, 1.08), [0, 0], [l / 2.4, 0], [l / 4.8, h / 2.4]); } }
      else { const sh = p.pts.map((q) => new THREE.Vector2(q[0], q[1])), fs = THREE.ShapeUtils.triangulateShape(sh, []);
        if (k === 3 && !inT) { let bl = 0, ca = 1, sa = 0; for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; ca = (b[0] - a[0]) / l; sa = (b[1] - a[1]) / l; } }   // pločevina s stojnimi šivi, šivi prečno na najdaljši rob
          const gt = roofC.get(p.cx, p.cz), zc = vary([0.83, 0.85, 0.87], R, 0.05), uv = (q) => [(q[0] * ca + q[1] * sa) / 1.6, (q[1] * ca - q[0] * sa) / 1.6];
          for (const f of fs) gt.triUp([p.pts[f[0]][0], top, p.pts[f[0]][1]], [p.pts[f[1]][0], top, p.pts[f[1]][1]], [p.pts[f[2]][0], top, p.pts[f[2]][1]], [zc, zc, zc], [uv(p.pts[f[0]]), uv(p.pts[f[1]]), uv(p.pts[f[2]])]); }
        else for (const f of fs) (inT ? gr : rfC.get(p.cx, p.cz)).triUp([p.pts[f[0]][0], top, p.pts[f[0]][1]], [p.pts[f[1]][0], top, p.pts[f[1]][1]], [p.pts[f[2]][0], top, p.pts[f[2]][1]], [rc, rc, rc], [ruv(p.pts[f[0]]), ruv(p.pts[f[1]]), ruv(p.pts[f[2]])]);
          if (inT) strehaT(p, top);
          if (k === 3 && !inT) for (const f of fs) gr.triO([p.pts[f[0]][0], top - 0.45, p.pts[f[0]][1]], [p.pts[f[1]][0], top - 0.45, p.pts[f[1]][1]], [p.pts[f[2]][0], top - 0.45, p.pts[f[2]][1]], [0.52, 0.52, 0.52], [p.cx, top + 6, p.cz]); }
    }

    /* ---- velika javna stavba ob trgu (OSM 161769674, desno od 740 do 850 m): podatki poznajo samo »2 etaži« (7,4 m), izmerjena točka n670636185 pa vrh jugozahodnega stolpa na 79,5 m.
       Zato dve visoki etaži, venec z balustrado, zelene bakrene strehe s svetlobniki in stolpa ob morski strani. Obris je iz OSM; višine etaž, razpored oken, oblika streh in drugi stolp so ocena. ---- */
    { const p = polys[886], P = p.pts, niz = !!API.LOD && API.LOD.tier === 0, RR = 56.3, KR = 49.1, st = [0.76, 0.732, 0.672], sv = [0.92, 0.895, 0.835], cu = [0.5, 0.68, 0.59], st2 = [0.6, 0.72, 0.78], ux = 0.766, uz = -0.6428, an = Math.atan2(uz, ux), BL = Array(4).fill([0.06, 0.92]), C0 = 160;
      let W = (u, v, y) => [624 + u * ux - v * uz, y, -45.1 + u * uz + v * ux]; const X = (u, v) => { const q = W(u, v, 0); return [q[0], q[2]]; };   // osi stavbe: u proti severovzhodu, v proti morju
      const venec = (a, r, d, y0, y1, und) => ledge(DE.get(r.mx, r.mz), a, r.ex, r.ez, r.ox, r.oz, -d, r.L + d, d, y0, y1, sv, und);
      const stena = (a, b, bot, et, top, lep, sm) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, s = sm || (inPoly(P, mx + ez * 0.4, mz - ex * 0.4) ? -1 : 1), ox = ez * s, oz = -ex * s, g = fsN[1].get(mx, mz), ins = [mx - ox * 4, (bot + top) / 2, mz - oz * 4];
        const T = (q, o, y) => [a[0] + ex * q + ox * o, y, a[1] + ez * q + oz * o], q = (s0, s1, y0, y1, c, uv, o = 0, k0 = 1, k1 = 1) => { const A = mul(c, k0), B = mul(c, k1); g.quadO(T(s0, o, y0), T(s1, o, y0), T(s1, o, y1), T(s0, o, y1), c, ins, uv || BL, [A, A, B, B]); };
        const stolpic = (x, h, o, y0, y1, c) => { q(x - h, x + h, y0, y1, c, null, o); for (const d of [-h, h]) g.quadO(T(x + d, 0, y0), T(x + d, o, y0), T(x + d, o, y1), T(x + d, 0, y1), mul(c, 0.94), T(x, o / 2, (y0 + y1) / 2), BL); };
        const m = L < 2.6 ? 0 : Math.max(1, Math.round(L / 4.3)), w = L / Math.max(1, m), hw = Math.min(1.3, w * 0.31); let y = bot;
        et.forEach(([y0, y1], f) => { if (f) q(0, L, y, y0, st); else { q(0, L, y, y0, st, null, 0, 0.72, 0.9); if (lep) { q(0, L, y, y0 - 1, mul(st, 0.95), null, 0.14, 0.72, 1); venec(a, { mx, mz, ex, ez, ox, oz, L }, 0.14, y0 - 1.02, y0 - 1, false); } } if (!m) q(0, L, y0, y1, st);
          for (let k = 0; k <= m && m; k++) { const x = (k + 0.5) * w, s0 = k ? x - w + hw : 0, s1 = k < m ? x - hw : L, c = C0 + (k * 5 + f * 11 + Math.round(L)) % 30;
            if (lep && f < Math.max(1, et.length - 1) && !niz) { q(s0, s1, y0, y1, mul(st, 0.66)); for (let j = 0; j < 7; j++) q(s0, s1, lerp(y0, y1, j / 7) + 0.05, lerp(y0, y1, (j + 1) / 7) - 0.05, mul(st, 1.04), null, 0.04); } else q(s0, s1, y0, y1, st);   // pritličje v kamnitih vrstah
            if (lep && f && f === et.length - 1) { const x = k ? k < m ? k * w : L - 0.5 : 0.5; stolpic(x, 0.4, 0.2, y0 - 0.75, top - 0.3, sv); stolpic(x, 0.5, 0.3, y1 - 0.1, y1 + 0.45, sv); stolpic(x, 0.5, 0.28, y0 - 0.9, y0 - 0.4, sv); }
            if (k < m) q(x - hw, x + hw, y0, y1, st, [[c + 0.227, f], [c + 0.773, f], [c + 0.773, f + 0.934], [c + 0.227, f + 0.934]]); }
          y = y1; });
        q(0, L, y, top, st); return { T, q, stolpic, L, ex, ez, ox, oz, mx, mz, m, w }; };
      const ravna = (q, y, o = p) => { const sh = q.map((v) => new THREE.Vector2(v[0], v[1])); for (const f of THREE.ShapeUtils.triangulateShape(sh, [])) rfC.get(o.cx, o.cz).triUp(...f.map((i) => [q[i][0], y, q[i][1]]), [[0.8, 0.79, 0.75], [0.8, 0.79, 0.75], [0.8, 0.79, 0.75]], f.map((i) => [q[i][0] / 8, q[i][1] / 8])); };
      // glavni del
      for (let e = 22; e < 41; e++) { const a = P[e], b = P[e + 1], lep = e >= 25 && e < 35, r = stena(a, b, Math.min(gy(...a), gy(...b)) - 1, [[43.2, 47.5], [49.5, 54.7]], RR, lep), D1 = [a, r.ex, r.ez, r.ox, r.oz];
        venec(a, r, 0.26, 48.1, 48.55, false); venec(a, r, 0.28, 55.2, 55.65, false); venec(a, r, 0.62, 55.65, RR, true);
        if (!lep || niz) { rail(DL.get(r.mx, r.mz), ...D1, 0, r.L, 0.3, RR, 1.05, sv, DV.sol); continue; }
        venec(a, r, 0.34, RR, RR + 0.18, false); ledge(DE.get(r.mx, r.mz), ...D1, -0.2, r.L + 0.2, 0.42, RR + 0.82, RR + 1.05, sv, true);   // balustrada
        for (let s = 0.3; s < r.L; s += 0.58) r.q(s - 0.14, s + 0.14, RR + 0.18, RR + 0.82, sv, null, 0.3);
        for (let k = 0; k <= r.m; k++) { const s = r.m ? clamp(k * r.w, 0.35, r.L - 0.35) : r.L / 2, c = r.T(s, 0.2, 0); box(scen.get(c[0], c[2]), c[0], RR, c[2], 0.7, 1.22, 0.62, Math.atan2(r.ez, r.ex), sv, null, true); if (k % 2) cyl(scen.get(c[0], c[2]), c[0], RR + 1.22, c[2], 0.16, 0.85, 6, sv, mul(sv, 0.8), 0.36); } }
      stena(P[41], P[22], KR, [[50, 54.2]], RR, false, 1); ravna(P.slice(22, 42), RR);
      // nižje krilo do previsa nad lasnico
      for (let e = 41; e < 66; e++) { const i = e % 44, j = (e + 1) % 44, a = P[i], b = P[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]), bo = Math.min(gy(...a), gy(...b)) - 1, n = Math.ceil((KR - 1.2 - bo) / 4.1), r = stena(a, b, KR - 1.2, [], KR, false);
        const m = Math.max(1, Math.round(L / 4.3)); r.q(0, L, KR - 1.2 - n * 4.1, KR - 1.2, st, L < 2.6 ? BL : [[C0, 0], [C0 + m, 0], [C0 + m, n], [C0, n]]);
        venec(a, r, 0.45, KR - 0.5, KR, true); rail(DL.get(r.mx, r.mz), a, r.ex, r.ez, r.ox, r.oz, 0, r.L, 0.25, KR, 0.95, sv, DV.sol); }
      ravna([...P.slice(41), ...P.slice(0, 23)], KR);
      // bakrene strehe: spodaj strm pas, zgoraj položen; nekatere s steklenim vrhom
      const streha = (u0, u1, v0, v1, y0, y1, y2, n, k, ste) => { const c = W((u0 + u1) / 2, (v0 + v1) / 2, y0 - 6), g = roofC.get(c[0], c[2]), o = (d, y) => [W(u0 + d, v0 + d, y), W(u1 - d, v0 + d, y), W(u1 - d, v1 - d, y), W(u0 + d, v1 - d, y)], n2 = n + (Math.min(u1 - u0, v1 - v0) / 2 - n) * k, R3 = [o(0, y0), o(n, y1), o(n2, y2)];
        for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, A = R3[r], B2 = R3[r + 1], l = (i % 2 ? v1 - v0 : u1 - u0) / 1.6, d0 = (r ? n : 0) / 1.6, d1 = (r ? n2 : n) / 1.6, h = (r ? n2 - n : y1 - y0) / 1.6, cc = ste && r ? st2 : mul(cu, r ? 1.06 : 0.94); g.quadO(A[i], A[j], B2[j], B2[i], cc, c, [[d0, 0], [l - d0, 0], [l - d1, h], [d1, h]]); }
        if (k < 1) g.quadO(...R3[2], ste ? st2 : mul(cu, 1.1), c, [[0, 0], [(u1 - u0 - 2 * n2) / 1.6, 0], [(u1 - u0 - 2 * n2) / 1.6, (v1 - v0 - 2 * n2) / 1.6], [0, (v1 - v0 - 2 * n2) / 1.6]]); };
      streha(1.5, 30.8, -27, -9.8, RR, 60.6, 62.4, 1.9, 0.75); streha(5.5, 25, -56, -31, RR, 59.4, 61.6, 1.4, 1, true); streha(-10, 1.2, -50, -8, RR, 58.6, 59.8, 1.3, 0.7); streha(-13.6, -10.4, -34, -30.5, RR, 57.4, 57.8, 0.6, 0.6); streha(27, 36, -52, -30, RR, 58.6, 59.8, 1.2, 0.7); streha(46, 134, -46, -19, KR, 50.6, 52, 1.6, 0.55);
      for (const [u, v, y] of [[-4.4, -44, 59.8], [-4.4, -37, 59.8], [-4.4, -30, 59.8], [-4.4, -23, 59.8], [-4.4, -16, 59.8], [31.5, -46, 59.8], [31.5, -41, 59.8], [31.5, -36, 59.8], ...[56, 68, 80, 92, 104, 116].map((u) => [u, -32.5, 52])]) { const c = W(u, v, y); kb(DE.get(c[0], c[2]), ...c, an, 2.6, 0.5, 3.4, 4, 5, WH); }
      // stolpa ob morski strani: jaška, odprta etaža, kupola in svetilnica
      for (const u of [4.8, 27.5]) { const v = -4.8, c = W(u, v, 0), kv = (h, y0, y1, et, d) => { const q = [X(u - h, v - h), X(u + h, v - h), X(u + h, v + h), X(u - h, v + h)]; for (let i = 0; i < 4; i++) { const r = stena(q[i], q[(i + 1) % 4], y0, et, y1, !niz, 1); venec(q[i], r, d, y1 - 0.6, y1, true); } rfC.get(c[0], c[2]).triUp([q[0][0], y1, q[0][1]], [q[1][0], y1, q[1][1]], [q[2][0], y1, q[2][1]], [sv, sv, sv], [[0, 0], [1, 0], [1, 1]]); rfC.get(c[0], c[2]).triUp([q[0][0], y1, q[0][1]], [q[2][0], y1, q[2][1]], [q[3][0], y1, q[3][1]], [sv, sv, sv], [[0, 0], [1, 1], [0, 1]]); };
        kv(4.3, RR, 65, [[57.4, 57.4], [58.4, 63.2]], 0.5); kv(3.7, 65, 71.2, [[65.6, 65.6], [66, 69.8]], 0.55);
        const g = roofC.get(c[0], c[2]), rg = [[3.9, 71.2], [3.9, 72.3], [3.3, 74], [2.1, 75.4], [0.95, 76.1]], t = (r, i) => { const a = (i + 0.5) * TAU / 8 + an; return [c[0] + Math.cos(a) * r[0], r[1], c[2] + Math.sin(a) * r[0]]; };
        for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) g.quadO(t(rg[r], i), t(rg[r], i + 1), t(rg[r + 1], i + 1), t(rg[r + 1], i), cu, [c[0], 70, c[2]], [[i, r], [i + 1, r], [i + 1, r + 1], [i, r + 1]], [mul(cu, 0.9 + r * 0.04), mul(cu, 0.9 + r * 0.04), mul(cu, 0.94 + r * 0.04), mul(cu, 0.94 + r * 0.04)]);
        const s = scen.get(c[0], c[2]); cyl(s, c[0], 76, c[2], 0.85, 1.7, 8, sv, cu); cyl(s, c[0], 77.7, c[2], 1.0, 1.8, 8, cu, null, 0.04); }
      // NIZKA JAVNA STAVBA OB TRGU (OSM 157719654, dve etaži): cesta ob njej pada za 5 m, zato je tam pod pritličjem še ena vrsta oken; višine etaž, okna, markize in strehe so ocena
      { const p4 = polys[884], Q = p4.pts, N = Q.length, R4 = 51.6, a4 = Math.atan2(-0.6235, 0.782); Object.assign(st, [0.8, 0.775, 0.71]); Object.assign(cu, [0.62, 0.64, 0.63]);
        W = (u, v, y) => [616 + u * 0.782 + v * 0.6235, y, -166.8 - u * 0.6235 + v * 0.782];   // osi: u ob cesti, v stran od nje
        const markiza = (q, s0, w, y, c) => { const g = DE.get(q.mx, q.mz), [v0, v1] = DV.awn, uv = [[0, v1], [w / 4, v1], [w / 4, v0], [0, v0]], s1 = s0 + w; g.quadO(q.T(s0, 0.05, y), q.T(s1, 0.05, y), q.T(s1, 1.7, y - 0.6), q.T(s0, 1.7, y - 0.6), c, q.T(s0, 0, y - 3), uv); g.quadO(q.T(s0, 1.7, y - 0.9), q.T(s1, 1.7, y - 0.9), q.T(s1, 1.7, y - 0.6), q.T(s0, 1.7, y - 0.6), mul(c, 0.9), q.T(s0, 0, y), [uv[3], uv[2], uv[1], uv[0]]); };
        for (let e = 0; e < N; e++) { const a = Q[e], b = Q[(e + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 12)), A = (k) => [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, r = { L, ex, ez, ox: ez, oz: -ex, mx: (a[0] + b[0]) / 2, mz: (a[1] + b[1]) / 2 };
          for (let k = 0; k < n; k++) { const c = A(k), f = A(k + 1), g0 = gy(...c), g1 = gy(...f), gm = Math.max(g0, g1), et = [[Math.max(gm + 0.3, 41.8), 45.2], [46.9, 50.1]]; if (gm < 39) et.unshift([gm + 0.35, 40.9]);
            const q = stena(c, f, Math.min(g0, g1) - 1, et, R4, e >= 16, 1); if (e === 16) for (let i = 0; i < q.m; i++) markiza(q, (i + 0.5) * q.w - 1.75, 3.5, 45.6, [0.92, 0.87, 0.75]); }
          venec(a, r, 0.2, 45.95, 46.35, false); venec(a, r, 0.5, R4 - 0.6, R4, true); rail(DL.get(r.mx, r.mz), a, ex, ez, ez, -ex, 0, L, 0.28, R4, 0.95, sv, DV.sol); }
        ravna(Q, R4, p4); streha(-9, 24, -21, -12, R4, 53.1, 54.6, 1.1, 1, true); streha(-23, 13, 6, 14, R4, 53, 54.3, 1, 1, true);
        for (const u of [-10, -3, 4, 11, 18]) { const c = W(u, -3, R4); kb(DE.get(c[0], c[2]), ...c, a4, 3.2, 0.5, 2.2, 4, 5, WH); }
        for (const [u, v] of [[21, 24], [-22, 25]]) { const q = [X(u - 3, v - 2), X(u + 3, v - 2), X(u + 3, v + 2), X(u - 3, v + 2)]; for (let i = 0; i < 4; i++) { const r = stena(q[i], q[(i + 1) % 4], R4 - 0.1, [], 54.4, false, 1); venec(q[i], r, 0.2, 54.15, 54.4, true); } ravna(q, 54.4, p4); } } }

    /* ---- ulice in stopnice: trakovi po tleh (ne mečejo sence). Ulice: asfalt z robnima črtama, pri širših (od 6 m) še prekinjena sredinska;
       stopnice: kamen s črtami stopnic. Čez strmo brežino (višinski model s celico 30 m ne pozna opornih zidov) se ulica ne riše. Robniki ulic: spodaj. ---- */
    const quay = new Chunks(170, true), QU = (p) => [p[0] / 4, p[2] / 4];   // obala in pomoli: kamnite plošče, ploščica 4 m
    // višina narisane obale (trak leži ponekod nad nižjimi tlemi mreže); gv = vidna višina tal za postavljanje predmetov
    const QQ = [], QC = new Map(); let qn = 0;   // QC: ploščadi po celicah 16 m (hO kličejo tisočkrat)
    const hO = (x, z) => { let h = -1e9; for (; qn < QQ.length; qn++) { const a = QQ[qn][0], k = Math.floor(a[0] / 16) * 4096 + Math.floor(a[2] / 16); if (!QC.has(k)) QC.set(k, []); QC.get(k).push(QQ[qn]); }
      const k0 = Math.floor(x / 16) * 4096 + Math.floor(z / 16); for (let e = 0; e < 9; e++) for (const q of QC.get(k0 + ((e / 3 | 0) - 1) * 4096 + e % 3 - 1) || []) { const a = q[0]; if (a[0] - x > 16 || a[0] - x < -16 || a[2] - z > 16 || a[2] - z < -16) continue; for (let k = 1; k < 3; k++) { const b = q[k], c = q[k + 1], bx = b[0] - a[0], bz = b[2] - a[2], cx = c[0] - a[0], cz = c[2] - a[2], d = bx * cz - cx * bz; if (Math.abs(d) < 1e-6) continue; const u = ((x - a[0]) * cz - cx * (z - a[2])) / d, v = (bx * (z - a[2]) - (x - a[0]) * bz) / d; if (u >= 0 && v >= 0 && u + v <= 1) h = Math.max(h, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])); } } return h; }, gv = (x, z) => Math.max(gy(x, z), hO(x, z));
    // PO: narisane celice polnila obale in brežine (raster morja, 2 m). Ponekod leži polnilo do 10 m nad mrežo tal: gp = vidna višina, na kateri stojijo palme, svetilke in grmičevje (na strmini malo ugreznjeni)
    const PO = new Map(), gp = (x, z) => { const y = gy(x, z), fx = (x - P.d.x0) / 2, fz = (z - P.d.z0) / 2, i = Math.floor(fx), j = Math.floor(fz), Q = PO.get(j * (P.snx + 1) + i); if (!Q) return y;
      const u = fx - i, v = fz - j, il = (n) => (Q[0][n] * (1 - u) + Q[1][n] * u) * (1 - v) + (Q[3][n] * (1 - u) + Q[2][n] * u) * v; if (il(3) <= 0) return y;
      return Math.max(y, il(1) - Math.min(0.4, 0.15 * (Math.max(Q[0][1], Q[1][1], Q[2][1], Q[3][1]) - Math.min(Q[0][1], Q[1][1], Q[2][1], Q[3][1])))); };
    // ULICE: trakovi po tleh. Najprej se vse izračunajo (ribbon), nato se uskladijo konci in višine, nazadnje se narišejo (risU). Ulica se zato ne konča
    // sredi ničesar: ob ograji proge se bližnji rob odmakne (RZ), daljni se do 4 m umakne (1 m na 6 m poti); kjer se ulica zlije s progo, se zoži v klin.
    // Na pobočju (30-metrski višinski model ne pozna opornih zidov) se nižji rob dvigne in dobi oporni zid (rWall).
    const strC = new Chunks(170, true), rGrid = new Map(), rEdge = [], rWall = [], UL = [], RG = 12, RZ = 2.9, RD = 6; let rId = 0;
    const TL = new Set([173, 184, 190, 195, 199, 200, 348, 370, 372, 374, 375, 376, 377, 382, 385, 451]);   // tlakovane ulice ob progi (OSM: surface=paving_stones ali highway=pedestrian): kamen brez črt
    // Ob morju se mreža tal (8 m) spusti že na kopnem in vrzel zapolni tlak obale (spodaj, do 34 m od morja): ulica leži na njem, ne pod njim.
    const obY = (x, z, y) => { if (y > 3 || !inB(x, z, 9)) return -9; for (const r of [10, 22, 33]) for (let a = 0; a < 8; a++) if (inSea(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)) return Math.max(1.4, H(x, z)) + 0.05; return -9; };
    const ribbon = (flat, w, col, lift, st) => { const pts = [], id = ++rId, L = [0], hw = w / 2;
      for (let k = 0; k + 3 < flat.length; k += 2) { const ax = flat[k] / 10, az = flat[k + 1] / 10, bx = flat[k + 2] / 10, bz = flat[k + 3] / 10, m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let q = k ? 1 : 0; q <= m; q++) pts.push([lerp(ax, bx, q / m), lerp(az, bz, q / m)]); }
      for (let k = 1; k < pts.length; k++) L[k] = L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      const D2 = pts.map((_, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
      const vis = (x, z, tx, tz) => { if (nabP(x, z)) return antY(x) + 0.06 + lift; let y = -1e9; for (const f of [-1.5, 0, 1.5]) y = Math.max(y, gmAt(x + tx * f, z + tz * f).y); if (x < -50 && x > -100 && z > 505 && z < 546 && usk(x, z) > 3) y = lerp(y, Math.max(y, rskY(x, z) + 0.06), sstep(-50, -54, x)); return Math.max(y, obY(x, z, y)) + lift; };
      const E = pts.map(() => [-hw, hw]);   // odmik levega in desnega roba od srednjice
      if (st) { const um = [pts.map(() => 0), pts.map(() => 0)], zl = [0, pts.length - 1].filter((k) => clr(pts[k][0], pts[k][1]) < 1.5).map((k) => L[k]);   // zl: konca, kjer se ulica zlije s progo (tam brez umika)
        pts.forEach(([x, z], k) => { if (dg(x, z) > 40) return; const [tx, tz] = D2[k], c = (u) => clr(x - tz * u, z + tx * u); if (c(-hw) >= RZ && c(0) >= RZ && c(hw) >= RZ) return;
          const g = c(hw) > c(-hw) ? 1 : -1, q = nearest(x, z); let a = -hw, most = q.i >= 0 && Math.abs(tx * T.nz[q.i] - tz * T.nx[q.i]) > 0.8 ? 4 : 0;
          for (const l of zl) most = Math.min(most, Math.abs(L[k] - l) / 6);
          while (a < hw + 4 && c(g * a) < RZ) a += 0.2;
          let b = Math.min(hw + most, Math.max(hw, a + w * 0.72)); while (b > hw && inBld(x - tz * g * (b + 0.3), z + tx * g * (b + 0.3), 0)) b -= 0.2; while (b > a && c(g * b) < RZ) b -= 0.2;
          if (b - a < 0.6) { E[k] = null; return; }
          E[k] = g > 0 ? [a, b] : [-b, -a]; um[g > 0 ? 1 : 0][k] = Math.max(0, b - hw); });
        um.forEach((u, j) => { const g = j ? 1 : -1; for (let k = 1; k < u.length; k++) u[k] = Math.max(u[k], u[k - 1] - (L[k] - L[k - 1]) / 6); for (let k = u.length - 2; k >= 0; k--) u[k] = Math.max(u[k], u[k + 1] - (L[k + 1] - L[k]) / 6);
          u.forEach((m, k) => { const e = E[k], [x, z] = pts[k], [tx, tz] = D2[k]; if (!e) return; while (m > 0 && inBld(x - tz * g * (hw + m + 0.3), z + tx * g * (hw + m + 0.3), 0)) m -= 0.2; if (m < 0.02) return;
            if (j) { e[1] = Math.max(e[1], hw + m); e[0] = Math.max(e[0], e[1] - w); } else { e[0] = Math.min(e[0], -hw - m); e[1] = Math.min(e[1], e[0] + w); } }); }); }
      const S = pts.map(([x, z], k) => { const e = E[k], [tx, tz] = D2[k];
        if (!e || !inB(x, z, 6) || dg(x, z) > 200 || (overTun(x, z, 38) && id !== 342)) return null;
        const u = [e[0], (e[0] + e[1]) / 2, e[1]], o = u.map((v) => [x - tz * v, vis(x - tz * v, z + tx * v, tx, tz), z + tx * v]); o.k = k; o.L = L[k]; o.u = u; o.t = D2[k]; o.v = [L[k], L[k], L[k]];
        if (o[1][1] < 0.6) return null;
        o.far = st && dg(x, z) > 100; if (o.far) { o[0][1] = Math.max(o[0][1], o[1][1]); o[2][1] = Math.max(o[2][1], o[1][1]); }   // (daleč: en kvadrat čez širino, brez črt; robova ne pod sredino)
        if (!st) return clr(x, z) < hw + 1.3 ? null : o; o.y = o.map((q) => q[1]);
        const hi = Math.max(o[0][1], o[2][1]), df = Math.abs(o[0][1] - o[2][1]), lim = Math.max(1.2, w * 0.3); if (df <= lim) return o; if (df > (dg(x, z) < 45 && (clr(o[0][0], o[0][2]) < clr(o[2][0], o[2][2])) === (o[0][1] > o[2][1]) ? 12 : RD)) return null;   // prečni naklon: nižji rob se zvezno dvigne do vodoravnega
        const lo = hi - lim * Math.max(0, 1 - (df - lim) / 1.5); for (const q of [o[0], o[2]]) q[1] = Math.max(q[1], lo); o[1][1] = Math.max(o[1][1], (o[0][1] + o[2][1]) / 2); return o; });
      // osamel konček ulice (ostanek, ki ga ob pobočju predora ali ograji odreže pogoj zgoraj) ni ulica: krajši od 14 m odpade, če je cela ulica daljša
      if (st && L[L.length - 1] > 20) for (let k = 0; k < S.length;) { if (!S[k]) { k++; continue; } let e = k; while (e + 1 < S.length && S[e + 1]) e++; if (L[e] - L[k] < 14 && (k > 0 || e < S.length - 1)) for (let q = k; q <= e; q++) S[q] = null; k = e + 1; }
      if (st) for (let k = 0; k < S.length;) { if (!S[k]) { k++; continue; } let e = k; while (e + 1 < S.length && S[e + 1]) e++; if (L[e] - L[k] < 2) for (let q = k; q <= e; q++) S[q] = null; k = e + 1; }
      UL.push({ id, w, col, st, pts, L, D2, vis, E, S }); };
    // Route de la Piscine (OSM 766768153): js/data/monaco.js jo odreže 3 m pred ograjo proge; po OSM se na obeh koncih zlije s progo
    // dovoz nad ulico za predorom (OSM 156772047) je do x = 550 del ploščadi za opornim zidom
    const podalj = (f) => f[0] === 52 && f[1] === 3684 ? [45, 3579, ...f, 339, 4669] : f[0] === 4595 && f[1] === 234 ? f.slice(14) : f;
    for (const r of D.roads) ribbon(podalj(r[1]), Math.max(3.2, r[0] / 10), vary([0.95, 0.95, 0.97], R, 0.05), 0.13, true);
    for (const r of D.steps) ribbon(r[1], Math.max(2, r[0] / 10), vary([0.95, 0.91, 0.84], R, 0.05), 0.16, false);
    // povezave, ki jih v js/data/monaco.js ni (tools/monaco/build.py opušča kose, krajše od 40 m, in prehode pod stavbami): Avenue de La Quarantaine ob izteku ovinka (OSM 8056043)
    // (tretja: nabrežna cesta do križišča pod zgornjo cesto, OSM 699218006)
    // in Boulevard du Larvotto za predorom: prehod pod stavbo (OSM 92627418 pod 160004394; stavba je narisana spodaj, za teraso in arkado)
    { const RU = rng(5519); for (const r of [[50, [-159, 5440, -225, 5406, -262, 5372, -285, 5339, -308, 5302, -358, 5224]], [80, [4983, 462, 4828, 484, 4688, 496, 4547, 500, 4407, 497, 4278, 485]],
      [75, [1516, 358, 1412, 347, 973, 298, 711, 269]]]) ribbon(r[1], r[0] / 10, vary([0.95, 0.95, 0.97], RU, 0.05), 0.13, true); }
    // stik ulic: konec, ki leži na višji (dvignjeni) ulici, se dvigne do nje s klančino; strm prelom tal dobi položnejši nasip
    { const UG = new Map(), key = (x, z) => Math.floor(x / RG) * 4096 + Math.floor(z / RG); for (const u of UL) if (u.st) for (const s of u.S) if (s && !s.far) { const q = key(s[1][0], s[1][2]); if (!UG.has(q)) UG.set(q, []); UG.get(q).push([u.id, s]); }
      const yU = (x, z, id) => { let y = -1e9; for (let e = 0; e < 9; e++) for (const [i, s] of UG.get(key(x, z) + ((e / 3 | 0) - 1) * 4096 + e % 3 - 1) || []) { if (i === id) continue; const dx = x - s[1][0], dz = z - s[1][2], v = s.u[1] - dx * s.t[1] + dz * s.t[0]; if (Math.abs(dx * s.t[0] + dz * s.t[1]) > 1.7 || v < s.u[0] - 0.3 || v > s.u[2] + 0.3) continue;
        const f = clamp((v - s.u[0]) / (s.u[2] - s.u[0]) * 2, 0, 2); y = Math.max(y, f < 1 ? lerp(s[0][1], s[1][1], f) : lerp(s[1][1], s[2][1], f - 1)); } return y; };
      for (let r = 0; r < 4; r++) for (const u of UL) { const S = u.S, n = S.length, kl = (a, b, m) => { if (!a || !b) return; const y = b.map((q, j) => Math.max(q[1], a[j][1] - m * Math.abs(a.L - b.L))); if (!b.y || y.every((v, j) => v - b.y[j] < RD)) b.forEach((q, j) => { q[1] = y[j]; }); };
        for (const k of [0, n - 1]) { const s = S[k]; if (!s || s.far) continue; const y = yU(s[1][0], s[1][2], u.id), m = u.st ? 0.16 : 0.6, d = k ? -1 : 1; if (y - s[1][1] < 0.06 || y - s[1][1] > RD) continue;
          for (const q of s) q[1] = Math.max(q[1], y); for (let i = k + d; S[i]; i += d) kl(S[i - d], S[i], m); }
        if (u.st) { for (let k = 1; k < n; k++) kl(S[k - 1], S[k], 0.42); for (let k = n - 2; k >= 0; k--) kl(S[k + 1], S[k], 0.42); } } }
    const risU = ({ id, w, col, st, pts, L, D2, vis, E, S }) => { const o0 = [0, 0, 0];
      // odrezan konec: pri ograji proge se trak podaljša do pločnika (vsak rob do svoje točke, poševen konec), drugod v zadnjih 3 m potone v tla; tako ni ravno odrezanih plošč
      const konec = (k, n) => { const a = S[k], [x, z] = pts[n], [tx, tz] = D2[n], og = !E[n];
        const o = a.u.map((u, i) => { const qx = x - tz * u, qz = z + tx * u; let t = 1; if (og && clr(qx, qz) < 2.66) { let lo = 0, hi = 1; for (let m = 0; m < 6; m++) { t = (lo + hi) / 2; if (clr(lerp(a[i][0], qx, t), lerp(a[i][2], qz, t)) < 2.66) hi = t; else lo = t; } t = lo; }
          const X = lerp(a[i][0], qx, t), Z = lerp(a[i][2], qz, t); o0[i] = lerp(L[k], L[n], t); return [X, og ? Math.max(vis(X, Z, tx, tz), a[i][1] - 0.35 * t * 3) : gmAt(X, Z).y - 0.12, Z]; }); o.k = n; o.v = o0.slice(); o.L = o0[1]; o.u = a.u; o.pot = !og; o.far = a.far; return o; };
      const vs = st ? 8 : 3.2, u0 = st ? (w >= 7 ? 0 : 0.05) : 0.7, u1 = st ? (w >= 6 ? 0.375 : 0.3) : 0.8, u2 = st ? u0 : 0.9; let run = [[], []];
      const flush = (j) => { if (run[j].length > 1) rEdge.push({ id, run: run[j], sd: j ? 1 : -1 }); run[j] = []; };
      const edge = (q, c) => { const l = Math.hypot(q[0] - c[0], q[2] - c[2]) || 1; return [q[0] + (q[0] - c[0]) / l * 0.14, q[2] + (q[2] - c[2]) / l * 0.14]; };
      for (let k0 = 0; k0 < S.length;) { if (!S[k0]) { k0++; continue; } let e = k0; while (e + 1 < S.length && S[e + 1]) e++;
        const Q = S.slice(k0, e + 1); if (st && k0 > 0) Q.unshift(konec(k0, k0 - 1)); if (st && e < S.length - 1) Q.push(konec(e, e + 1)); k0 = e + 1;
        const nad = Q.map((q) => st && !q.pot ? [q[0], q[2]].map((p) => { const y = gmAt(p[0], p[2]).y; return p[1] - Math.max(y, obY(p[0], p[2], y)); }) : [0, 0]);   // višina robov nad tlemi (ob morju nad tlakom obale)
        for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1], k = a.k; if (st && !a.pot && !b.pot && Math.abs(b[1][1] - a[1][1]) > Math.abs(b.L - a.L) * 0.45 + 0.05) { flush(0); flush(1); continue; }
          const g = strC.get(a[1][0], a[1][2]), va = a.v.map((q) => q / vs), vb = b.v.map((q) => q / vs);
          if (TL.has(id)) { const c = [0.86, 0.84, 0.8], t = (q) => [q[0] / 5, q[2] / 5], P = pav.get(a[1][0], a[1][2]); for (const m of [0, 1]) P.quadUp(a[m], b[m], b[m + 1], a[m + 1], [c, c, c, c], [t(a[m]), t(b[m]), t(b[m + 1]), t(a[m + 1])]); }
          else if (a.far && b.far) g.quadUp(a[0], b[0], b[2], a[2], [col, col, col, col], [[0.12, va[0]], [0.12, vb[0]], [0.26, vb[2]], [0.26, va[2]]]);
          else { g.quadUp(a[0], b[0], b[1], a[1], [col, col, col, col], [[u0, va[0]], [u0, vb[0]], [u1, vb[1]], [u1, va[1]]]); g.quadUp(a[1], b[1], b[2], a[2], [col, col, col, col], [[u1, va[1]], [u1, vb[1]], [u2, vb[2]], [u2, va[2]]]); }
          if (!st || a.pot || b.pot) { flush(0); flush(1); continue; }
          let dv = false; for (const j of [0, 1]) { if (Math.max(nad[i][j], nad[i + 1][j]) > 0.55) { dv = true; flush(j); rWall.push([id, j ? 1 : -1, a[j * 2], b[j * 2], nad[i][j], nad[i + 1][j]]); continue; }
            if (!run[j].length) run[j].push(edge(a[j * 2], a[1])); run[j].push(edge(b[j * 2], b[1])); }
          if (dv) QQ.push([a[0], b[0], b[2], a[2]]);   // predmeti stojijo na dvignjeni ulici
          if (k > 0 && k + 2 < S.length) { const key = Math.floor(a[1][0] / RG) * 4096 + Math.floor(a[1][2] / RG); let c = rGrid.get(key); if (!c) rGrid.set(key, c = []); c.push([a[1][0], a[1][2], (a.u[2] - a.u[0]) / 2 + 1, id]); } }
        flush(0); flush(1); } };

    /* ---- tla ob cesti: površine po OSM (peš površine in trgi v kamnitem tlaku, parkirišča in dvorišča v asfaltu, igrišča), položene na trikotnike mreže tal; robnik po obodu; pločnik za ograjo ---- */
    const pav = new Chunks(170, true), asf = Big();
    for (const u of UL) risU(u);
    if (GM) { const W = GM.nx + 1, gp = GM.pos, gc = GM.cell, Y = (k) => gp[k * 3 + 1];
      // osnovna tla (ulice, dvorišča): droben siv beton brez fug namesto tlaka povsod
      { const c = document.createElement('canvas'); c.width = c.height = 128; const g2 = c.getContext('2d'), im = g2.createImageData(128, 128), Rt = rng(5131);
        for (let k = 0; k < 16384; k++) { const i = k & 127, j = k >> 7, v = 205 + (Rt() - 0.5) * 30 + Math.sin(i * TAU / 128 + 1) * Math.sin(j * TAU / 128 + 2) * 4; im.data[k * 4] = v; im.data[k * 4 + 1] = v; im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
        g2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
        if (out.ground) { out.ground.material.map = t; out.ground.material.userData.wet = true; out.ground.material.needsUpdate = true; } }
      const clip = (poly, ax, az, bx, bz) => { const o = [], ex = bx - ax, ez = bz - az;   // ostane del levo od a→b
        for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = ex * (p[1] - az) - ez * (p[0] - ax), dq = ex * (q[1] - az) - ez * (q[0] - ax);
          if (dp >= 0) o.push(p); if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
      // trikotnik (a, b, c) v tlorisu položi na mrežo tal: obrezan na polovice celic, višina iz ravnine trikotnika tal + dvig
      const drapeTri = (a, b, c, lift, col, us, ch, ok) => { const uz = us ? Math.max(us[0], 1 / 4.5) : 0; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { const t = b; b = c; c = t; }
        const i0 = clamp(Math.floor((Math.min(a[0], b[0], c[0]) - GM.x0) / gc), 0, GM.nx - 1), i1 = clamp(Math.floor((Math.max(a[0], b[0], c[0]) - GM.x0) / gc), 0, GM.nx - 1), j0 = clamp(Math.floor((Math.min(a[1], b[1], c[1]) - GM.z0) / gc), 0, GM.nz - 1), j1 = clamp(Math.floor((Math.max(a[1], b[1], c[1]) - GM.z0) / gc), 0, GM.nz - 1);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x0 = GM.x0 + i * gc, z0 = GM.z0 + j * gc, A = j * W + i, yA = Y(A), yB = Y(A + 1), yC = Y(A + W), yD = Y(A + W + 1);
          for (let h = 0; h < 2; h++) { let q = h ? [[x0 + gc, z0], [x0 + gc, z0 + gc], [x0, z0 + gc]] : [[x0, z0], [x0 + gc, z0], [x0, z0 + gc]];
            q = clip(q, a[0], a[1], b[0], b[1]); if (q.length < 3) continue; q = clip(q, b[0], b[1], c[0], c[1]); if (q.length < 3) continue; q = clip(q, c[0], c[1], a[0], a[1]); if (q.length < 3) continue;
            let cx = 0, cz = 0, lo = 1e9; const v = q.map(([x, z]) => { const u = (x - x0) / gc, w = (z - z0) / gc, y = h ? yB * (1 - w) + yC * (1 - u) + yD * (u + w - 1) : yA * (1 - u - w) + yB * u + yC * w; cx += x; cz += z; lo = Math.min(lo, y); return [x, y + lift, z]; });
            cx /= q.length; cz /= q.length; if (lo < 0.5 || (ok && !ok(cx, cz))) continue;
            const gx = h ? yD - yC : yB - yA, gz = h ? yD - yB : yC - yA, gl = Math.hypot(gx, gz) || 1, st = gl / gc > 0.7;   // (strmina: zložen kamen po plastnici v drobnem merilu, ne raztegnjene plošče)
            const g = ch.get(cx, cz), uv = us ? v.map((p) => st ? [(p[2] * gx - p[0] * gz) / gl * uz, p[1] * 1.2 * uz] : 0) : null; if (us && !st) uv.splice(0, uv.length, ...v.map((p) => [(p[0] * us[0] + p[2] * us[1]), (p[2] * us[0] - p[0] * us[1])]));
            for (let k = 1; k + 1 < v.length; k++) g.triUp(v[0], v[k], v[k + 1], [col, col, col], uv ? [uv[0], uv[k], uv[k + 1]] : undefined); } } };
      const drape = (pts, lift, col, us, ch, ok, holes = []) => { const V2 = (o) => o.map((q) => new THREE.Vector2(q[0], q[1])), all = pts.concat(...holes); for (const f of THREE.ShapeUtils.triangulateShape(V2(pts), holes.map(V2))) drapeTri(all[f[0]], all[f[1]], all[f[2]], lift, col, us, ch, ok); };
      // robnik: nizek kamnit trak po lomljenki (vzorčen na ~3 m, po tleh)
      const KC = [0.8, 0.79, 0.76], KS = [0.6, 0.59, 0.57];
      const strm = (x, z) => Math.hypot(gmAt(x + 1, z).y - gmAt(x - 1, z).y, gmAt(x, z + 1).y - gmAt(x, z - 1).y) / 2;   // naklon tal (1 = 45 stopinj)
      const kerb = (line, w, h, ok, sd) => { let prev = null;   // sd: 0 obe stranici, -1 samo leva, 1 samo desna, 2 samo tista stran od osi proge (druga je skrita ob dvignjeni površini)
        for (let e = 0; e + 1 < line.length; e++) { const a = line[e], b = line[e + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const m = Math.max(1, Math.ceil(L / (dg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) > 30 + L / 2 ? 7 : 3))), nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2;
          for (let s = 0; s <= m; s++) { const x = lerp(a[0], b[0], s / m), z = lerp(a[1], b[1], s / m), y = inB(x, z, 1) ? Math.max(gmAt(x - nx, z - nz).y, gmAt(x + nx, z + nz).y) : -9;
            const cur = y < 0.6 || !ok(x, z) || strm(x, z) > 0.5 ? null : { l: [x - nx, y + h, z - nz], r: [x + nx, y + h, z + nz], y };
            if (s && prev && cur) { const g = far.get(x, z), mid = [(prev.l[0] + cur.r[0]) / 2, y, (prev.l[2] + cur.r[2]) / 2];
              g.quadUp(prev.l, cur.l, cur.r, prev.r, [KC, KC, KC, KC]);
              const one = sd === 2 ? (dg(cur.l[0], cur.l[2]) > dg(cur.r[0], cur.r[2]) ? -1 : 1) : sd || 0;
              if (one <= 0) g.quadO([prev.l[0], prev.y - 0.2, prev.l[2]], [cur.l[0], cur.y - 0.2, cur.l[2]], cur.l, prev.l, KS, mid); if (one >= 0) g.quadO([prev.r[0], prev.y - 0.2, prev.r[2]], [cur.r[0], cur.y - 0.2, cur.r[2]], cur.r, prev.r, KS, mid); }
            prev = cur; } } };
      const PV = (D.paved || []).map((pv) => { const pts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < pv[1].length; k += 2) { const x = pv[1][k] / 10, z = pv[1][k + 1] / 10; pts.push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { k: pv[0], pts, x0, x1, z0, z1, holes: pv.slice(2).map((h) => { const o = []; for (let k = 0; k < h.length; k += 2) o.push([h[k] / 10, h[k + 1] / 10]); return o; }).filter((h) => h.length > 2) }; });
      const inPav = (x, z) => { for (const p of PV) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && inPoly(p.pts, x, z) && !p.holes.some((h) => inPoly(h, x, z))) return p.k; return 0; };
      const free = (x, z) => !overTun(x, z, 38);
      // tlak in asfalt ne ležita na brežini (naklon nad 42 stopinj: teras višinski model ne pozna); ploskve, ki so večinoma na njej, ni
      const naRavnem = (x, z) => free(x, z) && strm(x, z) < 0.9, strmi = (p) => { let n = 0, m = 0; for (let x = p.x0 + 1; x < p.x1; x += 3) for (let z = p.z0 + 1; z < p.z1; z += 3) if (inB(x, z, 6) && clr(x, z) > 0 && inPoly(p.pts, x, z)) { n++; if (strm(x, z) >= 0.9) m++; } return m * 2 > n; };
      for (const p of PV) { if (p.pts.length < 3) continue;
        if (p.k === 4) { drape(p.pts, 0.04, [0.74, 0.66, 0.52], [1 / 5, 0], asf, free, p.holes); continue; }   // (gradbišče po OSM: gola zemlja in gramoz, brez robnika)
        const bt = p.k === 2 ? vary([1.0, 0.98, 0.93], R, 0.04) : p.k === 1 ? vary([0.42, 0.42, 0.44], R, 0.05) : 0; // pred preskokom: tok R ostane enak
        if (strmi(p)) continue;
        if (p.k === 2) drape(p.pts, 0.05, bt, [1 / 6, 0], pav, naRavnem, p.holes);
        else if (p.k === 1) drape(p.pts, 0.06, bt, [1 / 9, 0], asf, naRavnem, p.holes);
        else drape(p.pts, 0.06, [0.3, 0.5, 0.42], null, far, naRavnem, p.holes);
        kerb(p.pts.concat([p.pts[0]]), 0.3, 0.12, (x, z) => clr(x, z) > 2.9 && free(x, z) && !inBld(x, z, 0) && dg(x, z) < 220); }
      // parkirna mesta (obris parkirišča po OSM, razdelitev na mesta po običajni meri: tools/monaco/build.py): bele črte 12 cm, samo zunaj ograje
      { const bs = D.bays || [], okB = (x, z) => clr(x, z) > 0.6 && !inBld(x, z, 0) && free(x, z); for (let k = 0; k + 3 < bs.length; k += 4) { const ax = bs[k] / 10, az = bs[k + 1] / 10, bx = bs[k + 2] / 10, bz = bs[k + 3] / 10, l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l * 0.06, nz = (bx - ax) / l * 0.06, q = [[ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz], [ax + nx, az + nz]];
        if (dg((ax + bx) / 2, (az + bz) / 2) < 110 && strm((ax + bx) / 2, (az + bz) / 2) < 0.3) { drapeTri(q[0], q[1], q[2], 0.1, [0.9, 0.9, 0.88], null, far, okB); drapeTri(q[0], q[2], q[3], 0.1, [0.9, 0.9, 0.88], null, far, okB); } } }
      // pas boksov: beli robni črti na asfaltni ploščadi (os po OSM; širina 5 m je približek), samo zunaj ograje proge
      if (D.pit && !/[?&]monacodan=0\b/.test(typeof location !== 'undefined' ? location.search || '' : '')) for (const l of D.pit.l) for (const sd of [-1, 1]) { let pv = null; const m = l.length / 2;
        for (let k = 0; k < m; k++) { const x = l[k * 2] / 10, z = l[k * 2 + 1] / 10, a = Math.max(0, k - 1), b = Math.min(m - 1, k + 1), ex = l[b * 2] - l[a * 2], ez = l[b * 2 + 1] - l[a * 2 + 1], el = Math.hypot(ex, ez) || 1, nx = -ez / el * sd, nz = ex / el * sd, cu = [[x + nx * 2.42, z + nz * 2.42], [x + nx * 2.58, z + nz * 2.58]];
          if (pv) { const okL = (qx, qz) => clr(qx, qz) > 0.6; drapeTri(pv[0], cu[0], cu[1], 0.1, [0.92, 0.92, 0.9], null, far, okL); drapeTri(pv[0], cu[1], pv[1], 0.1, [0.92, 0.92, 0.9], null, far, okL); } pv = cu; } }
      // robniki ulic (do 90 m od osi proge; samo zunanja stranica): prekinjeni na križiščih (kjer rob seže v drugo ulico) in pod stavbami
      const inRoad = (x, z, id, m = 0) => { const i = Math.floor(x / RG), j = Math.floor(z / RG); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const c = rGrid.get(a * 4096 + b); if (c) for (const q of c) if (q[3] !== id && Math.hypot(q[0] - x, q[1] - z) < q[2] + m) return true; } return false; };
      for (const e of rEdge) kerb(e.run, 0.24, 0.2, (x, z) => dg(x, z) < 90 && clr(x, z) > 3.1 && free(x, z) && !inRoad(x, z, e.id) && !inBld(x, z, 0), e.sd);
      // oporni zid dvignjenega roba ulice (rWall): zunanje lice od tal, 0,9 m zidu nad cesto; na križiščih, ob stavbah in tik ob ograji proge ga ni
      // (odsek se preverja po metrih, da zid seže natanko do roba druge ulice)
      // (kosi se najprej zberejo in povežejo po stikih: sklop, krajši od 5 m, je ostanek med križišči, ne zid, in se ne nariše)
      const zK = [], zS = new Map(), zO = (i) => { while (zK[i].o !== i) i = zK[i].o; return i; };
      for (const [id, sd, A, E] of rWall) { const L = Math.hypot(E[0] - A[0], E[2] - A[2]) || 1, nx = -(E[2] - A[2]) / L * sd, nz = (E[0] - A[0]) / L * sd, n = Math.max(1, Math.round(L)), at = (k) => [0, 1, 2].map((q) => A[q] + (E[q] - A[q]) * k / n);
        for (let k = 0, f = -1; k <= n; k++) { const q = at(k + 0.5), x = q[0], z = q[2], ok = k < n && dg(x, z) < 130 && clr(x + nx * 0.3, z + nz * 0.3) >= 2.6 && !inRoad(x + nx * 0.2, z + nz * 0.2, id, -0.8) && !inBld(x + nx * 0.5, z + nz * 0.5, 0) && !nabP(x, z);
          if (ok) { if (f < 0) f = k; continue; } if (f < 0) continue; const a = at(f), b = at(k), i = zK.length; f = -1; zK.push({ o: i, a, b, nx, nz, L: Math.hypot(b[0] - a[0], b[2] - a[2]) });
          for (const e of [a, b]) { const X = Math.round(e[0]), Z = Math.round(e[2]); for (let u = X - 1; u <= X + 1; u++) for (let v = Z - 1; v <= Z + 1; v++) for (const j of zS.get(u * 8192 + v) || []) if (Math.hypot(zK[j].a[0] - e[0], zK[j].a[2] - e[2]) < 0.9 || Math.hypot(zK[j].b[0] - e[0], zK[j].b[2] - e[2]) < 0.9) { const p = zO(i), q = zO(j); if (p !== q) { zK[p].L += zK[q].L; zK[q].o = p; } }
            const c = X * 8192 + Z; if (!zS.has(c)) zS.set(c, []); zS.get(c).push(i); } } }
      for (let i = 0; i < zK.length; i++) { const { a, b, nx, nz } = zK[i], mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2; if (zK[zO(i)].L < 5) continue;
          const p = (q, u, y) => [q[0] + nx * u, y, q[2] + nz * u], t = (q, u) => gmAt(q[0] + nx * u, q[2] + nz * u).y - 0.3, B = scen.get(mx, mz), c = [0.8, 0.75, 0.66], o = [mx, a[1], mz], o2 = [mx + nx * 2, a[1], mz + nz * 2], od = [mx, a[1] - 9, mz];
          B.quadO(p(a, 0.28, t(a, 0.28)), p(b, 0.28, t(b, 0.28)), p(b, 0.28, b[1] + 0.9), p(a, 0.28, a[1] + 0.9), c, o); B.quadO(p(a, 0, a[1] - 0.1), p(b, 0, b[1] - 0.1), p(b, 0, b[1] + 0.9), p(a, 0, a[1] + 0.9), c, o2); B.quadO(p(a, 0, a[1] + 0.9), p(b, 0, b[1] + 0.9), p(b, 0.28, b[1] + 0.9), p(a, 0.28, a[1] + 0.9), c, od); }
      // pločnik tik za ograjo na obeh straneh (OSM: sidewalk/footway=sidewalk ob ulicah proge), svetle drobne plošče, robnik na zunanjem robu; ne v predoru
      const SW = 2.6, sc = [0.93, 0.92, 0.9], st = Math.max(1, Math.round(3 / T.ds));
      for (const sd of [-1, 1]) { let prev = null; const edge = [];
        const BR = sd > 0 ? T.br : T.bl, L0 = crta(sd, (i) => BR[i] + 0.2), L1 = crta(sd, (i) => BR[i] + SW);
        for (let i = 0, nxt = 0; i <= T.N; i += st) { if (i < nxt) continue; const k = i % T.N, s = k * T.ds;
          { const k1 = (i + st) % T.N, k2 = (i + 2 * st) % T.N; nxt = i + 2 * st <= T.N && T.nx[k] * T.nx[k2] + T.nz[k] * T.nz[k2] > 0.9988 && Math.abs((BR[k] + BR[k2]) / 2 - BR[k1]) < 0.08 && !(k2 * T.ds > P.ts0 - 16 && s < P.ts1 + 16) ? i + 2 * st : i + st; }   // (raven del: korak 6 m)
          const cur = s > P.ts0 - 10 && s < P.ts1 + 10 || sd > 0 && s > T.startS + 253 && s < T.startS + 412 || strm(L1.X[k], L1.Z[k]) >= 0.9 && strm((L0.X[k] + L1.X[k]) / 2, (L0.Z[k] + L1.Z[k]) / 2) >= 0.9 ? null : [[L0.X[k], L0.Z[k]], [L1.X[k], L1.Z[k]]];   // (na brežini pločnika ni)
          if (prev && cur && prev[0][0] === cur[0][0] && prev[1][0] === cur[1][0]) continue;   // (isti vogal)
          if (prev && cur) { drapeTri(prev[0], cur[0], cur[1], 0.11, sc, [1 / 5, 0], pav); drapeTri(prev[0], cur[1], prev[1], 0.11, sc, [1 / 5, 0], pav); }
          if (cur) edge.push(cur[1]); else if (edge.length) { edge.push(null); } prev = cur; }
        let run = []; const flush = () => { if (run.length > 1) kerb(run, 0.26, 0.2, (x, z) => inPav(x, z) !== 2 && !inBld(x, z, 0.3) && clr(x, z) > SW - 0.6, 2); run = []; };
        for (const q of edge) { if (q) run.push(q); else flush(); } flush(); }
    }

    /* ---- terasa zgornje ceste in oporni zid z arkado nad nabrežno cesto: črta po OSM (1000930353, ob njej pokrit pločnik 161881744); višina sledi cesti, delitev zidu je ocena ---- */
    { const cq = [0.93, 0.9, 0.83], c = [0.8, 0.75, 0.66], xs = [87.99, 88.01, 145.19, 145.21, 211.49, 211.51, 222]; for (let x = TE[0][0] + 0.01; x < 222; x += 5) xs.push(x); xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i++) { if (xs[i + 1] - xs[i] < 0.1) continue; const A = terP(xs[i]), E = terP(xs[i + 1]), p = (q, z, y) => [q[0], y, z], Q = [p(A, A[1], A[3]), p(E, E[1], E[3]), p(E, E[2], E[3]), p(A, A[2], A[3])];
        quay.get(A[0], A[1]).quadUp(...Q, [cq, cq, cq, cq], Q.map(QU)); if (xs[i] > 145.2) continue;
        // zid na robu terase: ob cesti 0,9 m, proti nabrežju do tal oziroma do strehe stavbe
        const B = scen.get(A[0], A[2]), b = (q) => q[0] < 88 ? Math.min(gmAt(q[0], q[2] + 0.3).y, q[3]) - 0.4 : q[3] - 2.2, t = 0.9, m = [(A[0] + E[0]) / 2, A[3], (A[2] + E[2]) / 2];
        B.quadO(p(A, A[2], b(A)), p(E, E[2], b(E)), p(E, E[2], E[3] + t), p(A, A[2], A[3] + t), c, [m[0], m[1], m[2] - 3]);
        B.quadO(p(A, A[2] - 0.28, A[3] - 0.1), p(E, E[2] - 0.28, E[3] - 0.1), p(E, E[2] - 0.28, E[3] + t), p(A, A[2] - 0.28, A[3] + t), c, [m[0], m[1], m[2] + 3]);
        B.quadO(p(A, A[2] - 0.28, A[3] + t), p(E, E[2] - 0.28, E[3] + t), p(E, E[2], E[3] + t), p(A, A[2], A[3] + t), c, [m[0], m[1] - 9, m[2]]); }
      const X0 = 145.2, Z0 = 31.3, L = Math.hypot(64.1, 6.9), ux = 64.1 / L, uz = 6.9 / L, n = 10, w = L / n, RZ2 = rng(4243), p = (s, o, y) => [X0 + ux * s - uz * o, y, Z0 + uz * s + ux * o], yT = (s) => terP(Math.min(211, X0 + ux * s))[3] + 0.9, tint = (v) => mul(c, v), q4 = (s0, s1, o0, o1, y0, y1, k, ins, lo) => scen.get(...p0(s0)).quadO(p(s0, o0, y0), p(s1, o1, y0), p(s1, o1, Array.isArray(y1) ? y1[1] : y1), p(s0, o0, Array.isArray(y1) ? y1[0] : y1), k, ins, null, lo ? [lo, lo, k, k] : undefined), p0 = (s) => { const q = p(s, 0, 0); return [q[0], q[2]]; };
      // bočna stena terase nad streho sosednje stavbe
      { const y = terP(X0 + 0.01), B = scen.get(X0, Z0), h = y[3] + 0.9, v = (x, z, yy) => [x, yy, z]; B.quadO(v(X0, y[2], h - 3), v(X0, Z0, h - 3), v(X0, Z0, h), v(X0, y[2], h), c, [X0 + 3, h, Z0 - 2]); B.quadO(v(X0 + 0.28, y[2], h - 1), v(X0 + 0.28, Z0, h - 1), v(X0 + 0.28, Z0, h), v(X0 + 0.28, y[2], h), c, [X0 - 3, h, Z0 - 2]); B.quadO(v(X0, y[2], h), v(X0, Z0, h), v(X0 + 0.28, Z0, h), v(X0 + 0.28, y[2], h), c, [X0, h - 9, Z0 - 2]); }
      const yb = 2.2, ys = 5.1, yk = 7.5, r = 1.8, dp = 0.8;
      for (let k = 0; k < n; k++) { const s0 = k * w, s1 = s0 + w, sc = s0 + w / 2, ins = p(sc, -6, 8), a = k > 0, hi = [yT(s0), yT(s1)], t0 = tint(0.97 + RZ2() * 0.06);
        if (!a) q4(s0, s1, 0, 0, yb, yk, t0, ins, tint(0.7));
        else { q4(s0, sc - r, 0, 0, yb, yk, t0, ins, tint(0.7)); q4(sc + r, s1, 0, 0, yb, yk, t0, ins, tint(0.7)); const B = scen.get(...p0(sc)), g = tint(0.58), dk = [0.2, 0.19, 0.18];
          for (let e = 0; e < 8; e++) { const f0 = Math.PI * (1 - e / 8), f1 = Math.PI * (1 - (e + 1) / 8), a0 = sc + r * Math.cos(f0), a1 = sc + r * Math.cos(f1), y0 = ys + r * Math.sin(f0), y1 = ys + r * Math.sin(f1);
            B.quadO(p(a0, 0, y0), p(a1, 0, y1), p(a1, 0, yk), p(a0, 0, yk), t0, ins); B.quadO(p(a0, 0, y0), p(a1, 0, y1), p(a1, -dp, y1), p(a0, -dp, y0), g, p(sc + 3 * Math.cos(f0), -dp, ys + 3 * Math.sin(f0) + 0.01)); }
          for (const d of [-1, 1]) B.quadO(p(sc + d * r, 0, yb), p(sc + d * r, -dp, yb), p(sc + d * r, -dp, ys), p(sc + d * r, 0, ys), g, p(sc + d * (r + 3), -dp / 2, 4));
          B.quadO(p(sc - r, -dp, yb), p(sc + r, -dp, yb), p(sc + r, -dp, ys + r), p(sc - r, -dp, ys + r), dk, p(sc, -dp - 3, 4)); }
        // zidovje nad arkado v vrstah po približno 1,7 m (rahlo različni toni), na vrhu parapet
        const m = Math.max(2, Math.round((Math.min(...hi) - yk) / 1.7)), yA = (i, e) => lerp(yk, hi[e], i / m);
        for (let i = 0; i < m; i++) { const kt = tint(0.93 + RZ2() * 0.12); scen.get(...p0(sc)).quadO(p(s0, 0, yA(i, 0)), p(s1, 0, yA(i, 1)), p(s1, 0, yA(i + 1, 1)), p(s0, 0, yA(i + 1, 0)), kt, ins); }
        const B = scen.get(...p0(sc)); B.quadO(p(s0, -0.28, hi[0]), p(s1, -0.28, hi[1]), p(s1, 0, hi[1]), p(s0, 0, hi[0]), c, p(sc, 0, 0)); B.quadO(p(s0, -0.28, hi[0] - 1), p(s1, -0.28, hi[1] - 1), p(s1, -0.28, hi[1]), p(s0, -0.28, hi[0]), c, p(sc, 3, hi[0]));
        // venec nad arkado in lizene med polji
        const o = 0.15, cv = tint(1.08); B.quadO(p(s0, o, yk), p(s1, o, yk), p(s1, o, yk + 0.3), p(s0, o, yk + 0.3), cv, ins); B.quadO(p(s0, 0, yk + 0.3), p(s1, 0, yk + 0.3), p(s1, o, yk + 0.3), p(s0, o, yk + 0.3), cv, p(sc, 0, 0)); B.quadO(p(s0, 0, yk), p(s1, 0, yk), p(s1, o, yk), p(s0, o, yk), tint(0.6), p(sc, 0, 30));
        if (k) { const h = hi[0], e = 0.35, l = 0.45, cl = tint(1.04), pi = p(s0, -4, 8); B.quadO(p(s0 - l, e, yb), p(s0 + l, e, yb), p(s0 + l, e, h), p(s0 - l, e, h), cl, pi, null, [tint(0.72), tint(0.72), cl, cl]); for (const d of [-1, 1]) B.quadO(p(s0 + d * l, 0, yb), p(s0 + d * l, e, yb), p(s0 + d * l, e, h), p(s0 + d * l, 0, h), tint(0.8), p(s0 - d * 3, 0, 8)); B.quadO(p(s0 - l, 0, h), p(s0 + l, 0, h), p(s0 + l, e, h), p(s0 - l, e, h), cl, p(s0, 0, 0)); } } }

    // Boulevard du Larvotto za predorom (OSM 92627427 in 157719653): ulica pride iz svojega predora tik ob izhodu proge, nad njo je oporni zid z dovozom in parkiriščem (OSM 156772047, 879995945),
    // od 1926 do 2002 m pa teče pod stavbo (OSM 160004394, prehod 92627418). V OSM so samo tlorisi: višine so ocena po javnem modelu višin, stebri in pročelje so ocena.
    { const RV = rng(2711), c = [0.8, 0.75, 0.66], bt = [0.9, 0.89, 0.86], BL = Array(4).fill([0.06, 0.92]), YP = 26, YU = 12.3, YR = 28.6, ti = (v, k = c) => mul(k, v), v3 = (q, y) => [q[0], y, q[1]], G = (q) => scen.get(q[0], q[1]);
      const W = [[581, 19.9], [571.8, 22.6], [560.5, 25.1], [554.5, 26.4], [547.6, 27.9]]; for (let k = 0; k <= 7; k++) W.push([lerp(541.2, 494.4, k / 7), lerp(29.3, 39.2, k / 7)]);
      for (let k = 0; k + 1 < W.length; k++) { const a = W[k], b = W[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux, ins = [m[0] - nx * 4, 15, m[1] - nz * 4], g = k < 2 ? scen.get(557, 30) : G(m), o = (q, d, y) => [q[0] + nx * d, y, q[1] + nz * d], N = 11, Y1 = k > 2 ? YP : 24.4, y = (i) => lerp(6.6, Y1, i / N);
        for (let i = 0; i < N; i++) { const t = ti(0.93 + RV() * 0.12); g.quadO(o(a, 0, y(i)), o(b, 0, y(i)), o(b, 0, y(i + 1)), o(a, 0, y(i + 1)), t, ins, null, i ? undefined : [ti(0.66), ti(0.66), t, t]); }
        if (k < 3) continue;
        g.quadO(o(a, 0.14, YP), o(b, 0.14, YP), o(b, 0.14, YP + 0.95), o(a, 0.14, YP + 0.95), ti(1.06), ins); g.quadO(o(a, -0.2, YP + 0.95), o(b, -0.2, YP + 0.95), o(b, 0.14, YP + 0.95), o(a, 0.14, YP + 0.95), ti(1.1), [m[0], YP - 9, m[1]]);
        g.quadO(o(a, -0.2, YP), o(b, -0.2, YP), o(b, -0.2, YP + 0.95), o(a, -0.2, YP + 0.95), ti(1), [m[0] + nx * 4, YP, m[1] + nz * 4]); g.quadO(o(a, 0, YP), o(b, 0, YP), o(b, 0.14, YP), o(a, 0.14, YP), ti(0.6), [m[0], YP + 9, m[1]]);
        const l = 0.45, e = 0.35, A = (s, d, yy) => [a[0] + ux * s + nx * d, yy, a[1] + uz * s + nz * d], cl = ti(1.04);
        if (k > 4) { g.quadO(A(-l, e, 6.6), A(l, e, 6.6), A(l, e, YP), A(-l, e, YP), cl, ins, null, [ti(0.7), ti(0.7), cl, cl]); for (const s of [-1, 1]) g.quadO(A(s * l, 0, 6.6), A(s * l, e, 6.6), A(s * l, e, YP), A(s * l, 0, YP), ti(0.8), A(-s * 3, 0, 15)); } }
      // ploščad dovoza in parkirišča: [x, sprednji rob z, zadnji rob z v bregu]
      const PL = [[554.5, 26.4, 16.5], [547.6, 27.9, 17], [541.2, 29.3, 17], [536, 30.4, 17], [531, 31.5, 24.5], [517.8, 34.3, 24.5], [506, 36.8, 24.5], [494.4, 39.2, 24.5], [484, 39, 24.5], [473, 39, 24.5], [456, 39, 24.5]], as = [0.46, 0.46, 0.47];
      for (let k = 0; k + 1 < PL.length; k++) { const a = PL[k], b = PL[k + 1]; scen.get((a[0] + b[0]) / 2, 30).quadO([a[0], YP, a[1]], [b[0], YP, b[1]], [b[0], YP, b[2]], [a[0], YP, a[2]], as, [a[0], YP - 9, 30]); }
      for (const [a, b, za, zb] of [[W[2], W[3], 16.5, 16.5], [W[1], W[2], 16.9, 21.5], [W[0], W[1], 13.1, 16.9]]) scen.get(557, 30).quadO([a[0], 24.4, a[1]], [b[0], 24.4, b[1]], [b[0], 24.4, zb], [a[0], 24.4, za], as, [b[0], 15, 24]); scen.get(557, 30).quadO([554.5, 24.4, 26.4], [554.5, 24.4, 16.5], [554.5, YP, 16.5], [554.5, YP, 26.4], ti(0.8), [550, 25, 21]); scen.get(557, 30).quadO([560.5, 7.44, 34.4], [548.9, 7.44, 37.4], [547, 7.44, 28.3], [560.5, 7.44, 25.3], as, [555, 0, 32]);
      // dvignjen pločnik med voziščem in zidom: [x, rob ob vozišču z, rob ob zidu z]
      const PK = [[548.3, 30.7, 27.9], [540.4, 32.4, 29.5], [532.4, 34.2, 31.2], [524.6, 36, 32.8], [517, 37.7, 34.4], [509.4, 39.4, 36], [501.5, 41, 37.7], [495.9, 42.2, 39], [487, 43.6, 42.4], [479.6, 44.4, 43.2], [472.1, 45, 43.8], [464.6, 45.4, 44.2], [456.8, 45.7, 44.5], [449, 45.9, 44.7], [441.3, 46, 44.8], [433.5, 46, 44.8], [428.2, 45.9, 44.7]];
      for (let k = 0; k + 1 < PK.length; k++) { const a = PK[k], b = PK[k + 1], ya = H(a[0], a[1]) + 0.26, yb = H(b[0], b[1]) + 0.26, d = k > 6 ? 0.66 : 1, cq = [0.95 * d, 0.93 * d, 0.89 * d], za = k === 7 ? 41 : a[2], Q = [[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb, b[2]], [a[0], ya, za]];
        quay.get((a[0] + b[0]) / 2, a[1]).quadUp(...Q, [cq, cq, cq, cq], Q.map(QU)); G(a).quadO([a[0], ya - 0.3, a[1]], [b[0], yb - 0.3, b[1]], Q[1], Q[0], ti(0.95 * d), [a[0], ya, a[1] - 4]); }
      // stavba nad ulico: pročelje ob progi, zadnja stena prehoda, tloris
      const BF = [[497.8, 49.9], [488, 51.5], [480.5, 52.4], [472.8, 53], [465, 53.4], [457.1, 53.7], [449.2, 53.9], [441.4, 54], [433.5, 54], [426.5, 53.9]], BW = [[496, 41], [487, 42.4], [479.6, 43.2], [472.1, 43.8], [464.6, 44.2], [456.8, 44.5], [449, 44.7], [441.3, 44.8], [433.5, 44.8], [428.2, 44.7]];
      const BP = BF.concat([[428.2, 44.7], [429.2, 39.2], [431.3, 37.3], [433.6, 31.9], [436.5, 26.5], [441.9, 21.5], [452, 21.9], [457.3, 23.8], [460.4, 29.8], [464.1, 37.4], [474.4, 36], [473.9, 32.6], [488.3, 30.9], [489.3, 35.2], [495.5, 35.1], [496, 41], [496.6, 47.6]]);
      for (let e = 0; e < BP.length; e++) { const a = BP[e], b = BP[(e + 1) % BP.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, s = inPoly(BP, mx - uz * 0.3, mz + ux * 0.3) ? 1 : -1, nx = uz * s, nz = -ux * s, ins = [mx - nx * 4, 20, mz - nz * 4];
        const y0 = e < 10 || e > 24 ? YU : e < 13 || e === 24 ? 6 : 24, g = modF.get(mx, mz), kos = (ya, yb, uv, k0 = 1) => g.quadO(v3(a, ya), v3(b, ya), v3(b, yb), v3(a, yb), bt, ins, uv, [ti(k0, bt), ti(k0, bt), bt, bt]);
        if (y0 > 20 || L < 2.7) kos(y0, YR + 0.9, BL); else { const w0 = YU + 1.2, w1 = YR - 1.1, n = 4, m = Math.max(1, Math.round(L / 3.3)); kos(y0, w0, BL, 0.8); kos(w0, w1, [[0, 0], [m, 0], [m, n], [0, n]]); kos(w1, YR + 0.9, BL); }
        const i = (q, d) => [q[0] - nx * d, q[1] - nz * d], S = scen.get(mx, mz);
        S.quadO(v3(i(a, 0.3), YR), v3(i(b, 0.3), YR), v3(i(b, 0.3), YR + 0.9), v3(i(a, 0.3), YR + 0.9), bt, [mx + nx * 4, YR, mz + nz * 4]); S.quadO(v3(i(a, 0.3), YR + 0.9), v3(i(b, 0.3), YR + 0.9), v3(b, YR + 0.9), v3(a, YR + 0.9), ti(1.05, bt), [mx, YR - 9, mz]); }
      const gl = (x, z, w, d, y0, y1, k) => { const g = modF.get(x, z), q = (i, j, y) => [x + i * w / 2, y, z + j * d / 2], C = [[-1, 1], [1, 1], [1, -1], [-1, -1]], t = ti(k, bt); for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; g.quadO(q(...a, y0), q(...b, y0), q(...b, y1), q(...a, y1), t, [x, (y0 + y1) / 2, z], BL); } g.quadO(...C.map((c) => q(...c, y1)), t, [x, y0, z], BL); };
      // strop prehoda, zadnja stena, stebri in navpična rebra pročelja
      for (let k = 0; k < 9; k++) { const a = BF[k], b = BF[k + 1], p = BW[k], q = BW[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + p[1]) / 2], g = G(m);
        g.quadO(v3(a, YU), v3(b, YU), v3(q, YU), v3(p, YU), ti(0.62, bt), [m[0], YU + 9, m[1]]); g.quadO(v3(p, 6.2), v3(q, 6.2), v3(q, YU), v3(p, YU), ti(0.78, bt), [m[0], 9, p[1] - 5], null, [ti(0.5, bt), ti(0.5, bt), ti(0.7, bt), ti(0.7, bt)]);
        if (k) { cyl(g, a[0], 6.4, a[1] - 0.85, 0.42, YU - 6.4, 10, ti(0.86, bt)); gl(a[0], a[1] + 0.05, 0.5, 0.6, YU, YR + 0.95, 1.04); } }
      gl(497.7, 49, 1, 1.9, 6.4, YR + 1, 1);
      // streha je v OSM terasa za pešce (78149828): kamnite plošče s temnejšim robom
      { const n = BP.length, E = BP.map((a, e) => { const b = BP[(e + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, k = inPoly(BP, (a[0] + b[0]) / 2 - uz * 0.3, (a[1] + b[1]) / 2 + ux * 0.3) ? 1 : -1; return [-uz * k, ux * k]; });
        const BN = BP.map((q, i) => { const u = E[(i + n - 1) % n], w = E[i], k = 1.5 / (1 + u[0] * w[0] + u[1] * w[1]); return [q[0] + (u[0] + w[0]) * k, q[1] + (u[1] + w[1]) * k]; }), te = [0.95, 0.91, 0.84], tr = [0.66, 0.6, 0.53];
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, Q = [BP[i], BP[j], BN[j], BN[i]].map((q) => v3(q, YR)); quay.get(BP[i][0], BP[i][1]).quadUp(...Q, [tr, tr, tr, tr], Q.map(QU)); }
        for (const f of THREE.ShapeUtils.triangulateShape(BN.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const P = f.map((i) => v3(BN[i], YR)); quay.get(P[0][0], P[0][2]).triUp(...P, [te, te, te], P.map(QU)); } }
      // portal predora ulice v ravnini izhoda proge
      { const A = [550.1, 38.7], B = [547.6, 27.6], g = scen.get(548, 33), at = (t, y, d = 0) => [lerp(A[0], B[0], t) + d, y, lerp(A[1], B[1], t)], I = [556, 10, 32], tm = [0.09, 0.09, 0.1];
        for (const [t0, t1, y0, y1] of [[0, 0.13, 6.4, 14.6], [0.93, 1, 6.4, 14.6], [0.13, 0.93, 12.1, 14.6]]) g.quadO(at(t0, y0), at(t1, y0), at(t1, y1), at(t0, y1), ti(0.95), I);
        g.quadO(at(0.13, 6.4, 0.8), at(0.93, 6.4, 0.8), at(0.93, 12.1, 0.8), at(0.13, 12.1, 0.8), tm, I); g.quadO(at(0.13, 12.1), at(0.93, 12.1), at(0.93, 12.1, 0.8), at(0.13, 12.1, 0.8), tm, [550, 20, 32]);
        tun.quadO(at(0, 14.6), [557.2, 14.6, 39.4], [554.4, 14.6, 23.6], at(1, 14.6), ti(0.9), [552, 5, 32]); } }   // (raven pokrov do pročelja nad predorom; v `tun`, da med vožnjo skozi predor izgine z njim)

    // Portier (1394–1430 m): viadukt (OSM 92627405) in ploščad ob njem (OSM 1470365896) na obeh straneh proge, klančina in viadukt v predora (OSM 176334446 in 92627415, 254596487).
    // Nad cesto je v igri odprto, ker kamera za avtom gleda z višine. V OSM so tlorisi in prosti profil klančine: višina voznice je ocena po bregu severno od krožišča, zidovje in stene so ocena.
    { const RP = rng(1402), c = [0.8, 0.75, 0.66], bt = [0.9, 0.89, 0.86], BL = Array(4).fill([0.06, 0.92]), AS = [0.95, 0.95, 0.97], ti = (v, k = c) => mul(k, v), v3 = (q, y) => [q[0], y, q[1]], sr = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], tla = (p, q) => Math.min(gy(p[0], p[1]), gy(q[0], q[1])) - 0.8;
      // zid od a do b v vrstah kamna, spodaj y0, zgoraj ya in yb; t je točka v telesu, k0 senca ob tleh
      const zid = (a, b, y0, ya, yb, t, k0 = 0.62) => { const m = sr(a, b), g = scen.get(m[0], m[1]), N = Math.max(1, Math.round(((ya + yb) / 2 - y0) / 1.6)), y = (i, v) => y0 + (v - y0) * i / N;
        for (let i = 0; i < N; i++) { const k = ti(0.93 + RP() * 0.12), d = i ? k : ti(k0); g.quadO(v3(a, y(i, ya)), v3(b, y(i, yb)), v3(b, y(i + 1, yb)), v3(a, y(i + 1, ya)), k, [t[0], y0, t[1]], null, [d, d, k, k]); } };
      // kamnita ograja na robu a–b, visoka h in debela 0,35 m proti t
      const par = (a, b, ya, yb, h, t) => { const m = sr(a, b), g = scen.get(m[0], m[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = (b[1] - a[1]) / L, u = (a[0] - b[0]) / L, w = (t[0] - m[0]) * s + (t[1] - m[1]) * u > 0 ? 0.35 : -0.35, i = (q, y) => [q[0] + s * w, y, q[1] + u * w];
        g.quadO(v3(a, ya), v3(b, yb), v3(b, yb + h), v3(a, ya + h), ti(1.04), [t[0], ya, t[1]]); g.quadO(i(a, ya), i(b, yb), i(b, yb + h), i(a, ya + h), ti(0.98), [m[0] - s * w * 9, ya, m[1] - u * w * 9]); g.quadO(i(a, ya + h), i(b, yb + h), v3(b, yb + h), v3(a, ya + h), ti(1.12), [m[0], ya - 9, m[1]]); };
      // viadukt: voznica, strani z ograjo, pri prostih poljih plošča 1,2 m s spodnjo ploskvijo; od odseka `v` naprej je visoka ograja tudi na vzhodu (prej ga tam zapira ploščad)
      const via = (V, prosto, v) => { let l = 0; for (let k = 0; k + 1 < V.length; k++) { const a = V[k], b = V[k + 1], ma = sr(a[0], a[1]), mb = sr(b[0], b[1]), m = sr(ma, mb), o = prosto.includes(k), l1 = l + Math.hypot(mb[0] - ma[0], mb[1] - ma[1]) / 8;
        for (const s of [0, 1]) { const t = sr(a[1 - s], b[1 - s]); zid(a[s], b[s], o ? Math.min(a[2], b[2]) - 1.2 : tla(a[s], b[s]), a[2], b[2], t, o ? 0.9 : 0.62); par(a[s], b[s], a[2], b[2], !s || k >= v ? 1 : 0.3, t);
          strC.get(m[0], m[1]).quadUp(v3(a[s], a[2]), v3(b[s], b[2]), v3(mb, b[2]), v3(ma, a[2]), [AS, AS, AS, AS], [[0, l], [0, l1], [0.375, l1], [0.375, l]]); }
        if (o) scen.get(m[0], m[1]).quadO(v3(a[0], a[2] - 1.2), v3(a[1], a[2] - 1.2), v3(b[1], b[2] - 1.2), v3(b[0], b[2] - 1.2), ti(0.55), [m[0], a[2] + 9, m[1]]);
        l = l1; } };
      const celo = (q, y0, y1, r, k0) => zid(q[0], q[1], y0, y1, y1, sr(r[0], r[1]), k0);
      via(VIJ, [], 9); via(VIS, [0, 4], 3);
      celo(VIJ[2], tla(...VIJ[2]), 14.8, VIJ[1]); par(VIJ[2][0], VIJ[2][1], 14.8, 14.8, 1, sr(VIJ[1][0], VIJ[1][1])); celo(VIS[0], 13.7, 14.9, VIS[1], 0.9); par(VIS[0][0], VIS[0][1], 14.9, 14.9, 1, sr(VIS[1][0], VIS[1][1]));
      celo(VIS[1], tla(...VIS[1]), 13.8, VIS[2]); celo(VIS[4], tla(...VIS[4]), 15, VIS[3]); celo(VIS[5], tla(...VIS[5]), 15.8, VIS[6]);
      for (const [x, z] of [[795.6, -275.4], [803, -275.6]]) box(scen.get(x, z), x, gy(x, z) - 0.8, z, 0.9, 13.75 - gy(x, z) + 0.8, 0.9, 0.05, ti(0.95), null, true);
      // ploščad: gladke stene s slopi in vencem, ograja, kamnit tlak s temnejšim robom
      const plo = (F, Y) => { const n = F.length, E = F.map((a, e) => { const b = F[(e + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, k = inPoly(F, (a[0] + b[0]) / 2 - uz * 0.3, (a[1] + b[1]) / 2 + ux * 0.3) ? 1 : -1; return [-uz * k, ux * k]; });
        const od = (d) => F.map((q, i) => { const u = E[(i + n - 1) % n], w = E[i], k = d / (1 + u[0] * w[0] + u[1] * w[1]); return [q[0] + (u[0] + w[0]) * k, q[1] + (u[1] + w[1]) * k]; }), ZU = od(-0.14), NO = od(0.25), BN = od(1.6), te = [0.95, 0.91, 0.84], tr = [0.66, 0.6, 0.53];
        for (let e = 0; e < n; e++) { const f = (e + 1) % n, a = F[e], b = F[f], m = sr(a, b), g = modF.get(m[0], m[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = E[e][0], nz = E[e][1], ins = [m[0] + nx * 4, 10, m[1] + nz * 4], y0 = tla(a, b), q4 = (p, q, r, s, k0, k1, t) => g.quadO(p, q, r, s, ti(k1, bt), t, BL, [ti(k0, bt), ti(k0, bt), ti(k1, bt), ti(k1, bt)]);
          q4(v3(a, y0), v3(b, y0), v3(b, y0 + 2.6), v3(a, y0 + 2.6), 0.6, 0.9, ins); q4(v3(a, y0 + 2.6), v3(b, y0 + 2.6), v3(b, Y - 0.5), v3(a, Y - 0.5), 0.9, 0.94, ins); q4(v3(a, Y - 0.5), v3(b, Y - 0.5), v3(ZU[f], Y - 0.5), v3(ZU[e], Y - 0.5), 0.6, 0.6, [m[0], Y + 9, m[1]]);
          q4(v3(ZU[e], Y - 0.5), v3(ZU[f], Y - 0.5), v3(ZU[f], Y + 0.95), v3(ZU[e], Y + 0.95), 1, 1.03, ins); q4(v3(NO[e], Y), v3(NO[f], Y), v3(NO[f], Y + 0.95), v3(NO[e], Y + 0.95), 0.86, 0.95, [m[0] - nx * 4, Y, m[1] - nz * 4]); q4(v3(NO[e], Y + 0.95), v3(NO[f], Y + 0.95), v3(ZU[f], Y + 0.95), v3(ZU[e], Y + 0.95), 1.06, 1.06, [m[0], Y - 9, m[1]]);
          const N = L > 7 ? Math.round(L / 4.9) : 0; for (let i = 0; i <= N && N; i++) { const s = 0.5 + (L - 1) * i / N, P = (d, o, y) => [a[0] + (b[0] - a[0]) * (s + d) / L - nx * o, y, a[1] + (b[1] - a[1]) * (s + d) / L - nz * o], y1 = Y - 0.5;
            q4(P(-0.4, 0.24, y0), P(0.4, 0.24, y0), P(0.4, 0.24, y1), P(-0.4, 0.24, y1), 0.8, 1, ins); for (const d of [-0.4, 0.4]) q4(P(d, 0, y0), P(d, 0.24, y0), P(d, 0.24, y1), P(d, 0, y1), 0.7, 0.84, P(-d * 9, 0.1, 10)); }
          const Q = [NO[e], NO[f], BN[f], BN[e]].map((q) => v3(q, Y)); quay.get(m[0], m[1]).quadUp(...Q, [tr, tr, tr, tr], Q.map(QU)); }
        for (const f of THREE.ShapeUtils.triangulateShape(BN.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const P = f.map((i) => v3(BN[i], Y)); quay.get(P[0][0], P[0][2]).triUp(...P, [te, te, te], P.map(QU)); } };
      plo(PLJ, 14.8); plo(PLS, 14.8);
      // portala predorov klančine in viadukta, nad njima pešpot (OSM 849750543) s kamnito ograjo
      { const Z = -216.8, Y = 18.35, g = scen.get(778, -215), I = [778, 12, -200], tm = [0.09, 0.09, 0.1], q = (x, y, z = Z) => [x, y, z], pl = [0.86, 0.82, 0.74], Q = [q(768, Y), q(787.5, Y), q(786.6, Y, -207), q(768, Y, -207)];
        for (const [x0, x1, y0, y1] of [[768, 769.2, 10, Y], [769.2, 774.2, 16.8, Y], [774.2, 777.5, 10, Y], [777.5, 786.9, 17.5, Y], [786.9, 787.5, 8, Y]]) g.quadO(q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1), ti(0.97), I);
        for (const [x0, x1, y] of [[769.2, 774.2, 16.8], [777.5, 786.9, 17.5]]) { const r = Z + 0.9; g.quadO(q(x0, 10, r), q(x1, 10, r), q(x1, y, r), q(x0, y, r), tm, I); g.quadO(q(x0, y), q(x1, y), q(x1, y, r), q(x0, y, r), tm, [x0, 30, r]); for (const [x, s] of [[x0, -9], [x1, 9]]) g.quadO(q(x, 10), q(x, 10, r), q(x, y, r), q(x, y), ti(0.3), [x + s, 12, r]); }
        quay.get(778, -212).quadUp(...Q, [pl, pl, pl, pl], Q.map(QU)); par([768, Z], [787.5, Z], Y, Y, 1, [778, -205]); zid([787.5, Z], [786.6, -207], 7.6, Y, Y, [775, -212]); par([787.5, Z], [786.6, -207], Y, Y, 1, [775, -212]); zid([768, -207], [786.6, -207], 15.6, Y, Y, [778, -214]); zid([768, Z], [768, -207], 15.4, Y, Y, [778, -212]); }
      // ustje predora pod križiščem ob 2985 m levo (OSM 80378485) v opornem zidu ulice 176774211; s je razdalja ob zidu, o odmik pred zid; višina in okvir sta oceni
      { const P = (s, o, y) => [-59.25 + 0.545 * s + 0.838 * o, y, 524.7 + 0.838 * s - 0.545 * o], g = modF.get(-56, 529), q = (a, b, c, d, k0, k1, t) => g.quadO(a, b, c, d, ti(k1, bt), t, BL, [ti(k0, bt), ti(k0, bt), ti(k1, bt), ti(k1, bt)]), I = P(5, -9, 6), F = 1.9, N = 0.95, s0 = 3.2, s1 = 8.4, y0 = 3.5, yo = 7.1, Y = 8.05;
        for (const [a, b, c, d] of [[1, s0, y0, Y], [s1, 9.2, y0, Y], [s0, s1, yo, Y]]) q(P(a, F, c), P(b, F, c), P(b, F, d), P(a, F, d), c === yo ? 0.84 : 0.6, 0.88, I);
        q(P(1, F, Y), P(9.2, F, Y), P(9.2, 0, Y), P(1, 0, Y), 1, 0.95, P(5, 0.5, 0)); q(P(s0, N, y0), P(s1, N, y0), P(s1, N, yo), P(s0, N, yo), 0.1, 0.04, I); q(P(s0, F, yo), P(s1, F, yo), P(s1, N, yo), P(s0, N, yo), 0.3, 0.1, P(5, 0.5, 20));
        for (const [a, t] of [[s0, -9], [s1, 20]]) q(P(a, F, y0), P(a, N, y0), P(a, N, yo), P(a, F, yo), 0.25, 0.3, P(t, 0.5, 5));
        const u = UL.find((v) => v.id === 48), e = u && u.S.find((v) => v); if (e) { const k = [0.3, 0.3, 0.32], y = (p) => [p[0], gy(p[0], p[2]) + 0.16, p[2]]; strC.get(-54, 528).quadUp(e[0], e[2], y(P(s1, N, 0)), y(P(s0, N, 0)), [AS, AS, k, k], [[0, 0], [0.5, 0], [0.5, 0.35], [0, 0.35]]); } } }

    /* ---- nabrežje pod Skalo ob predzadnjem ovinku: oporni zid z loki ob izletni coni, nad njim cesta (OSM 169297863); višina, loki in delitev zidu so ocena ---- */
    { const RQ = rng(1605), c = [0.8, 0.75, 0.66], cq = [0.93, 0.9, 0.83], ti = (v) => mul(c, v), yT = (x) => antY(x) + 0.06, r = 1.45, dp = 0.8, L0 = [], D0 = [0], W = [];
      for (let i = T.idx(2912 + T.startS); i <= T.idx(2986 + T.startS); i++) { const o = T.bl[i] + 0.9; L0.push([T.px[i] - T.nx[i] * o, T.pz[i] - T.nz[i] * o]); }
      while (L0[1][0] > 68.3) L0.shift();
      { const a = L0[0], b = L0[1]; if (a[0] > 68.3) L0[0] = [68.3, lerp(a[1], b[1], (a[0] - 68.3) / (a[0] - b[0]))]; }
      while (L0[L0.length - 2][0] < -5) L0.pop();
      for (let k = 1; k < L0.length; k++) D0.push(D0[k - 1] + Math.hypot(L0[k][0] - L0[k - 1][0], L0[k][1] - L0[k - 1][1]));
      const LL = D0[D0.length - 1], n = Math.round(LL / 5.4);
      for (let k = 0, j = 0; k <= n; k++) { const d = LL * k / n; while (j < D0.length - 2 && D0[j + 1] < d) j++; const t = (d - D0[j]) / (D0[j + 1] - D0[j]); W.push([lerp(L0[j][0], L0[j + 1][0], t), lerp(L0[j][1], L0[j + 1][1], t)]); }
      for (let k = 0; k < n; k++) { const a = W[k], b = W[k + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w, p = (s, o, y) => [a[0] + ux * s - uz * o, y, a[1] + uz * s + ux * o], sc = w / 2, m = p(sc, 0, 0), B = scen.get(m[0], m[2]), ins = p(sc, -6, 5);   // o > 0: proti progi
        const y0 = gmAt(a[0], a[1]).y, y1 = gmAt(b[0], b[1]).y, yb = Math.min(y0, y1) - 0.5, g = Math.max(y0, y1), h0 = yT(a[0]), h1 = yT(b[0]), hm = Math.min(h0, h1), lok = k > 0 && hm - g > 3.4;
        const ys = Math.min(g + 2.4, hm - r - 0.45), yk = lok ? ys + r + 0.3 : yb, t0 = ti(0.95 + RQ() * 0.08), lo = ti(0.66), gs = ti(0.58), dk = [[0.2, 0.19, 0.18], [0.3, 0.36, 0.38], [0.36, 0.27, 0.2]][Math.floor(RQ() * 3)];
        if (lok) { for (const [s0, s1] of [[0, sc - r], [sc + r, w]]) B.quadO(p(s0, 0, yb), p(s1, 0, yb), p(s1, 0, yk), p(s0, 0, yk), t0, ins, null, [lo, lo, t0, t0]);
          for (let e = 0; e < 8; e++) { const f0 = Math.PI * (1 - e / 8), f1 = Math.PI * (1 - (e + 1) / 8), a0 = sc + r * Math.cos(f0), a1 = sc + r * Math.cos(f1), q0 = ys + r * Math.sin(f0), q1 = ys + r * Math.sin(f1);
            B.quadO(p(a0, 0, q0), p(a1, 0, q1), p(a1, 0, yk), p(a0, 0, yk), t0, ins); B.quadO(p(a0, 0, q0), p(a1, 0, q1), p(a1, -dp, q1), p(a0, -dp, q0), gs, p(sc + 3 * Math.cos((f0 + f1) / 2), -dp / 2, ys + 3 * Math.sin((f0 + f1) / 2))); }
          for (const d of [-1, 1]) B.quadO(p(sc + d * r, 0, yb), p(sc + d * r, -dp, yb), p(sc + d * r, -dp, ys), p(sc + d * r, 0, ys), gs, p(sc + d * (r + 3), -dp / 2, 4));
          B.quadO(p(sc - r, -dp, yb), p(sc + r, -dp, yb), p(sc + r, -dp, ys + r), p(sc - r, -dp, ys + r), dk, p(sc, -dp - 3, 4)); }
        const m1 = Math.max(1, Math.round((hm - yk) / 1.2)), Y = (h, i) => lerp(yk, h, i / m1);
        for (let i = 0; i < m1; i++) { const kt = ti(0.93 + RQ() * 0.12); B.quadO(p(0, 0, Y(h0, i)), p(w, 0, Y(h1, i)), p(w, 0, Y(h1, i + 1)), p(0, 0, Y(h0, i + 1)), kt, ins, null, i || lok ? undefined : [lo, lo, kt, kt]); }
        // venec in ograja iz kamna
        B.quadO(p(0, 0.14, h0 - 0.1), p(w, 0.14, h1 - 0.1), p(w, 0.14, h1 + 0.95), p(0, 0.14, h0 + 0.95), ti(1.06), ins); B.quadO(p(0, -0.2, h0 + 0.95), p(w, -0.2, h1 + 0.95), p(w, 0.14, h1 + 0.95), p(0, 0.14, h0 + 0.95), ti(1.1), p(sc, 0, h0 - 9));
        B.quadO(p(0, -0.2, h0), p(w, -0.2, h1), p(w, -0.2, h1 + 0.95), p(0, -0.2, h0 + 0.95), ti(1), p(sc, 4, h0)); B.quadO(p(0, 0, h0 - 0.1), p(w, 0, h1 - 0.1), p(w, 0.14, h1 - 0.1), p(0, 0.14, h0 - 0.1), ti(0.6), p(sc, 0, h0 + 9));
        if (lok) { const l = 0.4, e = 0.3, cl = ti(1.04); B.quadO(p(-l, e, yb), p(l, e, yb), p(l, e, h0), p(-l, e, h0), cl, ins, null, [ti(0.7), ti(0.7), cl, cl]); for (const d of [-1, 1]) B.quadO(p(d * l, 0, yb), p(d * l, e, yb), p(d * l, e, h0), p(d * l, 0, h0), ti(0.8), p(-d * 3, 0, 5)); } }
      // plošča: tlak od zidu do vznožja skale, vozišče leži na njej
      for (const S of [W.slice().reverse(), [[68.3, 547.5], [74, 547.6], [80, 547.6]]]) for (let k = 0; k + 1 < S.length; k++) { const a = S[k], b = S[k + 1], f = (e, z) => [e[0], yT(e[0]), z], Q = [f(a, a[1]), f(b, b[1]), f(b, naX(ANT, b[0]) + 4.5), f(a, naX(ANT, a[0]) + 4.5)]; quay.get(a[0], a[1]).quadUp(...Q, [cq, cq, cq, cq], Q.map(QU)); } }

    /* ---- zidovi, oporni zidovi, žive meje, ograje, obzidje ---- */
    const WK = { 0: [1.6, 0.4, [0.84, 0.8, 0.72]], 1: [2.4, 0.5, [0.8, 0.75, 0.66]], 2: [1.5, 0.9, [0.22, 0.42, 0.2]], 3: [1.2, 0.12, [0.3, 0.32, 0.32]], 4: [7, 1.6, [0.78, 0.72, 0.62]] };
    // (kos, krajši od 14 m, ki ostane tik ob ograji od zidu, odrezanega ob progi, bi stal sam sredi ploščadi: izpuščen)
    for (const w of D.walls) { const k = WK[w[0]]; if (!k) continue; const f = w[1], kosi = []; let kos = null;
      for (let q = 0; q + 3 < f.length; q += 2) { const ax = f[q] / 10, az = f[q + 1] / 10, bx = f[q + 2] / 10, bz = f[q + 3] / 10, L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 8)), rot = Math.atan2(bz - az, bx - ax);
        for (let s = 0; s < m; s++) { const x = lerp(ax, bx, (s + 0.5) / m), z = lerp(az, bz, (s + 0.5) / m); if (dg(x, z) > 240 || clr(x, z) < 0.9 || overTun(x, z, 38) || gy(x, z) < 0.6) { kos = null; continue; } if (!kos) kosi.push(kos = []); kos.push([x, z, L / m, rot]); } }
      for (const q of kosi) { let l = 0, c = 99; for (const e of q) { l += e[2]; c = Math.min(c, clr(e[0], e[1])); } if (l < 14 && c < 6) continue;
        for (const [x, z, d, rot] of q) box((dg(x, z) < 70 && inB(x, z, 0) ? scen : far).get(x, z), x, gy(x, z) - 1.2, z, d + 0.05, k[0] + 1.2, k[1], rot, k[2], null, true); } }

    /* ---- obala: betonski rob obale s steno do vode (pokrije stopničasti rob mreže tal); ob vodi dvignjen rob, pod skalo brez njega ---- */
    { const S = P.sea, n = S.length, [bx0, bz0, bx1, bz1] = P.sb, onB = (q) => Math.abs(q[0] - bx0) < 3 || Math.abs(q[0] - bx1) < 3 || Math.abs(q[1] - bz0) < 3 || Math.abs(q[1] - bz1) < 3;
      // normala v vsakem oglišču obroča (povprečje sosednjih robov, proti kopnemu): trak je sklenjen tudi v vogalih
      const en = []; for (let e = 0; e < n; e++) { const a = S[e], b = S[(e + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1; let nx = -ez / L, nz = ex / L; if (inSea(a[0] + ex / 2 + nx * 2.5, a[1] + ez / 2 + nz * 2.5)) { nx = -nx; nz = -nz; } en.push([nx, nz]); }
      const vn = []; for (let e = 0; e < n; e++) { const p = en[(e + n - 1) % n], q = en[e]; let nx = p[0] + q[0], nz = p[1] + q[1]; const L = Math.hypot(nx, nz); if (L < 0.3) { nx = q[0]; nz = q[1]; } else { nx /= L; nz /= L; } vn.push([nx, nz]); }
      // mreža tal (8 m) se ob obali potopi pod gladino že na kopnem: vrzeli med trakom obale in tlemi zapolni ploskev v rastru morja (2 m, v pasovih vzdolž x)
      { const c = 2, x0 = P.d.x0, z0 = P.d.z0, cq = [0.93, 0.9, 0.83], nx1 = P.snx + 1, VC = new Map(), SD = new Float32Array(P.snx * P.snz);
        for (let k = 0; k < SD.length; k++) SD[k] = P.sm[k] ? 0 : 99;   // razdalja do morja (m), v dveh prehodih
        { const W = P.snx, fr = Math.fround, rel = (k, s) => { let v = SD[k], d = SD[k + s] + 2; if (d < v) v = fr(d); d = SD[k + s * W] + 2; if (d < v) v = fr(d); d = SD[k + s * W + s] + 2.8; if (d < v) v = fr(d); d = SD[k + s * W - s] + 2.8; if (d < v) v = fr(d); SD[k] = v; }; for (let k = W; k < SD.length; k++) rel(k, -1); for (let k = SD.length - W - 1; k >= 0; k--) rel(k, 1); }
        // vogal celice: višina ploskve in koliko je tla pod njo; ploskev se odreže po plastnici tal in pod robom bankine (rob je gladek, ne nazobčan)
        // ob steni predora (tla nad 6 m) ploskev sledi mreži tal do 20 m od morja: med trakom obale in steno ni temnih trikotnikov
        const sdAt = (i, j) => SD[Math.min(P.snz - 1, j) * P.snx + Math.min(P.snx - 1, i)], byTun = (i, j, x, z) => { if (sdAt(i, j) > 26) return false; const n = nearest(x, z), st = n.i * T.ds; return n.i >= 0 && st > P.ts0 - 4 && st < P.ts1; };
        // desno od proge (nad 26 m od morja) je ploskev ravna v višini ceste, brežina se dvigne iz nje: višinski model bi jo nagnil po pobočju
        // tik ob bankini (pod 2,2 m) meja razdalje do morja šteje desetkrat bolj: sicer bi odrezala kos ob ograji in skozi vrzel bi se videlo morje
        // rob ob cesti (do 0,45 m za črto ograje, kamor še sega asfalt) gre pod asfalt: pred ograjo ni peščenega pasu, za njo ostane ploskev ravna, obris je isti
        const podAsf = (p) => { const n = nearest(p[0], p[2]); if (n.i >= 0) p[1] = Math.min(p[1], HYi(n.i) - 0.6); };
        const vc = (i, j) => { const key = j * nx1 + i; let v = VC.get(key); if (v) return v; const x = x0 + i * c, z = z0 + j * c, hr = H(x, z), yg = inB(x, z, 9) ? gmAt(x, z).y : -9, sd = sdAt(i, j), cx = clr(x, z), pad = sd > 26 && cx < 16 && (sd > 34 || hr - yg > 1.5), y = Math.min(Math.max(1.4, hr) + 0.02, pad ? HYi(nearest(x, z).i) + 0.12 : 1e9), lm = 0.06 + 0.34 * clamp((26 - sdAt(i, j)) / 8, 0, 1); if (yg > 3 && byTun(i, j, x, z)) { VC.set(key, v = [x, Math.max(y, yg + 0.15), z, Math.min(cx - 0.1, (20 - sdAt(i, j)) * 0.05 + 0.01), cx - 0.45]); return v; } VC.set(key, v = [x, yg < y + lm ? Math.max(y, yg + 0.04) : y, z, yg > -9 ? Math.min(y - yg + lm, cx - 0.1, ((pad && cx < 9 && hr - yg > 1.5 ? 52 : 34) - sd) * (cx < 2.2 ? 0.5 : 0.05)) : -1, cx - 0.45]); return v; };
        const flat = (p, q, r, t) => Math.abs(p[1] + (r[1] - p[1]) * t - q[1]) < 0.06;
        // stopnja med zgornjo in spodnjo cesto je brežina (zemlja, skala in rastje), ne postavljena plošča
        const brez = (L) => { let a = 1e9, b = -1e9; for (const q of L) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } return b - a > 1; };
        for (let j = 0; j < P.snz; j++) { let st = null; const flush = (i) => { if (st === null) return; const A = vc(st, j), B2 = vc(i, j), C2 = vc(i, j + 1), D2 = vc(st, j + 1); quay.get(A[0], A[2]).quadUp(A.slice(0, 3), B2.slice(0, 3), C2.slice(0, 3), D2.slice(0, 3), [cq, cq, cq, cq], [QU(A), QU(B2), QU(C2), QU(D2)]); st = null; };
          for (let i = 0; i < P.snx; i++) { const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c;
            if (P.sm[j * P.snx + i] || !inB(x, z, 9) || dg(x, z) > 150 || avK(x, z) && (terY(x, z) > 0 || inBld(x, z, 0)) || (gmAt(x, z).y > 6 && !byTun(i, j, x, z))) { flush(i); continue; }
            const Q = [vc(i, j), vc(i + 1, j), vc(i + 1, j + 1), vc(i, j + 1)]; let k = 0; for (const q of Q) if (q[3] > 0) k++; if (k) PO.set(j * nx1 + i, Q);
            if (k === 4 && !brez(Q) && Q.every((q) => q[4] >= 0)) { if (st !== null && (i - st > 23 || !flat(vc(st, j), Q[0], Q[1], (i - st) / (i + 1 - st)) || !flat(vc(st, j + 1), Q[3], Q[2], (i - st) / (i + 1 - st)))) flush(i); if (st === null) st = i; continue; }
            flush(i); if (!k) continue; const o = [];
            for (let q = 0; q < 4; q++) { const A = Q[q], B2 = Q[(q + 1) % 4]; if (A[3] > 0) o.push([A[0], A[1], A[2], A[4]]); if (A[3] > 0 !== B2[3] > 0) { const t = A[3] / (A[3] - B2[3]); o.push([lerp(A[0], B2[0], t), lerp(A[1], B2[1], t), lerp(A[2], B2[2], t), lerp(A[4], B2[4], t)]); } }
            const br = brez(o), g = (br ? grs : quay).get(x, z), cb = br ? [0.95, 1.02, 0.82] : cq, UV = br ? (p) => [p[0] / 6, -p[2] / 6] : QU, za = [], pod = [];
            for (let q = 0; q < o.length; q++) { const A = o[q], B2 = o[(q + 1) % o.length]; (A[3] >= 0 ? za : pod).push(A); if (A[3] >= 0 !== B2[3] >= 0) { const t = A[3] / (A[3] - B2[3]), p = [lerp(A[0], B2[0], t), lerp(A[1], B2[1], t), lerp(A[2], B2[2], t)]; za.push(p); pod.push(p); } }
            for (const p of pod) if (p[3] < 0) podAsf(p);
            for (const L of [za, pod]) for (let q = 1; q + 1 < L.length; q += 2) { const d = L[q + 2] || L[q + 1]; g.quadUp(L[0], L[q], L[q + 1], d, [cb, cb, cb, cb], [UV(L[0]), UV(L[q]), UV(L[q + 1]), UV(d)]); } }
          flush(P.snx); } }
      let prev = null;
      for (let e = 0; e < n; e++) { const a = S[e], b = S[(e + 1) % n]; if (onB(a) && onB(b)) { prev = null; continue; }
        const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (L < 0.2) continue;
        const m = Math.max(1, Math.ceil(L / 3));
        for (let s = e && prev ? 1 : 0; s <= m; s++) { const t = s / m, x = a[0] + ex * t, z = a[1] + ez * t; let nx = lerp(vn[e][0], vn[(e + 1) % n][0], t), nz = lerp(vn[e][1], vn[(e + 1) % n][1], t); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
          let w = 11; while (w > 1 && (clr(x + nx * w, z + nz * w) < -0.3 || inSea(x + nx * w, z + nz * w))) w -= 0.6;   // (do pod rob bankine: med obalo in cesto ni vrzeli)
          const ni = nearest(x + nx * w, z + nz * w), top = ni.i >= 0 && Math.abs(ni.lat) < ni.bar + 1 ? HYi(ni.i) - 0.04 : 1e9;
          let yc = Math.max(1.4, H(x + nx * 1.2, z + nz * 1.2)) + 0.05, yi = Math.min(Math.max(1.4, H(x + nx * w, z + nz * w)) + 0.05, top), up = 0;
          // mreža tal med robom in notranjo stranjo ne sme gledati skozi trak (temne konice): trak se dvigne za primanjkljaj, največ 0,4 m (ob predoru do 1,2 m)
          const tun = ni.i >= 0 && ni.i * T.ds > P.ts0 - 4 && ni.i * T.ds < P.ts1;   // (ob predoru po narisani ploskvi, ta se začne 1,05 m pred robom, tudi korak naprej in nazaj; drugje ne, sicer trak prekrije stransko cesto)
          for (const u of tun ? [-3, 0, 3] : [0]) for (let f = tun ? 0 : 0.1; f < (tun ? 1 : 0.95); f += tun ? 0.11 : 0.16) { const d = tun ? lerp(-1.05, w, f) : w * f, px = x + nx * d + ex / L * u, pz = z + nz * d + ez / L * u; if (inB(px, pz, 9)) up = Math.max(up, gmAt(px, pz).y + (tun ? 0.06 : 0.04) - lerp(yc, yi, f)); }
          // tudi med prerezoma tla ne molijo iz obale (krpa pri 2500 m); dvig zaradi sosedov je največ 8 cm, da trak ne prekrije ulice (ta je 13 cm nad tlemi)
          if (!tun) { let us = 0; for (const u of [-1.5, 1.5]) for (let f = 0.1; f < 0.95; f += 0.16) { const px = x + nx * w * f + ex / L * u, pz = z + nz * w * f + ez / L * u; if (inB(px, pz, 9)) us = Math.max(us, gmAt(px, pz).y + 0.04 - lerp(yc, yi, f)); } if (us > up && us < 1.2) up = Math.min(us, up + 0.08); }
          if (tun && up >= 1.2 && prev) yc = prev.l0[1];   // (v zajedi obale vzorec višine pade na gladino: rob ostane v višini prejšnjega prereza, brez zareze)
          else if (up > 0 && up < 1.2) { if (!tun) up = Math.min(up, 0.4); yc += up; yi = Math.min(yi + up, top); }   // (na pobočju ob predoru je primanjkljaj do 1,1 m)
          const rock = yc > 9 || lcAt(x + nx * 4, z + nz * 4) === 4;
          const lip = rock ? 0 : 0.32, cur = { o: [x - nx * 1.6, yc + lip, z - nz * 1.6], l: [x - nx * 1.05, yc + lip, z - nz * 1.05], l0: [x - nx * 1.05, yc, z - nz * 1.05], i: [x + nx * w, yi, z + nz * w], b: [x - nx * 1.6, -1.6, z - nz * 1.6], rock, ok: dg(x, z) < 520, v: 0 };   // (dlje v podatkih ni prave obale, samo sklenitev poligona)
          if (prev) cur.v = prev.v + Math.hypot(cur.o[0] - prev.o[0], cur.o[2] - prev.o[2]) / 4;
          if (prev && prev.ok && cur.ok) { const g = quay.get(x, z), ct = rock ? [0.8, 0.75, 0.68] : [0.93, 0.9, 0.83], cl = [1, 0.98, 0.93], cw = rock ? [0.7, 0.65, 0.58] : [0.78, 0.76, 0.71], ins = [x + nx * 6, 0, z + nz * 6];
            g.quadUp(prev.l0, cur.l0, cur.i, prev.i, [ct, ct, ct, ct], [QU(prev.l0), QU(cur.l0), QU(cur.i), QU(prev.i)]); QQ.push([prev.l0, cur.l0, cur.i, prev.i]);
            if (!rock && !prev.rock) { g.quadUp(prev.o, cur.o, cur.l, prev.l, [cl, cl, cl, cl], [[0.03, prev.v], [0.03, cur.v], [0.16, cur.v], [0.16, prev.v]]); g.quadO(prev.l, cur.l, cur.l0, prev.l0, cl, [x - nx * 6, 0, z - nz * 6], [[0.03, prev.v], [0.03, cur.v], [0.11, cur.v], [0.11, prev.v]]); }
            else g.quadUp(prev.o, cur.o, cur.l0, prev.l0, [ct, ct, ct, ct], [QU(prev.o), QU(cur.o), QU(cur.l0), QU(prev.l0)]);
            g.quadO(prev.o, cur.o, cur.b, prev.b, cw, ins, [[prev.v, prev.o[1] / 4], [cur.v, cur.o[1] / 4], [cur.v, -0.4], [prev.v, -0.4]]); }
          prev = cur; } } }

    /* ---- pomoli in valobrani, bazeni ---- */
    const tops = [], nizke = [];   // (svetila za nočni sij: svetilke ob ograji in po OSM, pomoli, jahte)
    const slab = (flat, yTop, yBot, colT, colS) => { const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / 10, flat[k + 1] / 10]); if (pts.length < 3) return;
      let cx = 0, cz = 0; for (const q of pts) { cx += q[0]; cz += q[1]; } cx /= pts.length; cz /= pts.length; if (dg(cx, cz) > 700) return; const g = quay.get(cx, cz), y = typeof yTop === 'function' ? yTop(cx, cz) : yTop;
      for (const f of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[1])), [])) g.triUp([pts[f[0]][0], y, pts[f[0]][1]], [pts[f[1]][0], y, pts[f[1]][1]], [pts[f[2]][0], y, pts[f[2]][1]], [colT, colT, colT], [[pts[f[0]][0] / 4, pts[f[0]][1] / 4], [pts[f[1]][0] / 4, pts[f[1]][1] / 4], [pts[f[2]][0] / 4, pts[f[2]][1] / 4]]);
      if (colS) for (let e = 0; e < pts.length; e++) { const a = pts[e], b = pts[(e + 1) % pts.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, sI = inPoly(pts, mx + nx * 0.3, mz + nz * 0.3) ? 1 : -1;
        g.quadO([a[0], yBot, a[1]], [b[0], yBot, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], colS, [mx + nx * sI * 4, y - 0.5, mz + nz * sI * 4], [[0, yBot / 4], [l / 4, yBot / 4], [l / 4, y / 4], [0, y / 4]]); } };
    for (const pr of D.piers) slab(pr[1], pr[0] === 1 ? 2.6 : 1.3, -1.6, [0.96, 0.94, 0.88], [0.76, 0.75, 0.71]);
    // bazeni: raven rob iz svetlega kamna nad najvišjimi tlemi, voda malo pod robom v svojem materialu (barva po uri in vremenu); skakalni stolp po OSM
    let ribY = null; const RIB = [[[554.9, -220.4], [555.9, -221.1], [557.5, -221.8], [557.9, -221.7], [558.1, -220.8], [558, -219.5], [557.8, -218.9], [557.2, -218.9], [556.7, -219.7], [555.7, -219.5], [554.9, -219.7]], [[557.1, -225.7], [556.2, -224.8], [556.1, -222.9], [558, -224], [559.7, -223], [560.6, -223.1], [561.3, -224.3], [562.4, -225.6], [562.4, -226.7], [561.7, -227.5], [560.4, -228.3], [558.9, -228.2], [557.9, -227.1], [557.7, -225.8]]];
    const poolC = [], inPool = (x, z, m) => { for (const c of poolC) if (Math.hypot(c[0] - x, c[1] - z) < c[4] + m) for (let a = 0; a < 9; a++) if (inPoly(c[3], x + (a && Math.cos(a * TAU / 8) * m), z + (a && Math.sin(a * TAU / 8) * m))) return true; return false; };
    for (const pl of D.pools.concat(D.basins || [])) { const pts = []; for (let k = 0; k < pl.length; k += 2) pts.push([pl[k] / 10, pl[k + 1] / 10]); if (pts.length < 3) continue;
      let cx = 0, cz = 0, g0 = 1e9, g1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ar = 0;
      for (let e = 0; e < pts.length; e++) { const q = pts[e], q2 = pts[(e + 1) % pts.length], y = gy(q[0], q[1]); cx += q[0]; cz += q[1]; g0 = Math.min(g0, y); g1 = Math.max(g1, y); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); ar += q[0] * q2[1] - q2[0] * q[1]; }
      cx /= pts.length; cz /= pts.length; if (dg(cx, cz) > 700 || poolC.some((c) => Math.hypot(c[0] - cx, c[1] - cz) < 3)) continue;
      for (let x = x0; x <= x1; x += 4) for (let z = z0; z <= z1; z += 4) if (inPoly(pts, x, z)) g1 = Math.max(g1, gy(x, z));
      const rb = pl === D.basins[9], yR = g1 + (rb ? 0.3 : 0.42), yW = yR - (rb ? 0.16 : 0.24), g = far.get(cx, cz), RC = rb ? [0.5, 0.47, 0.4] : [0.9, 0.88, 0.83], RS = rb ? [0.44, 0.41, 0.35] : [0.68, 0.67, 0.63], TC = rb ? [0.34, 0.35, 0.29] : [0.7, 0.84, 0.88], WH = rb ? [0.62, 0.56, 0.34] : [1, 1, 1], sg = ar > 0 ? 1 : -1, RW = 0.8;
      poolC.push([cx, cz, yR, pts, Math.hypot(x1 - x0, z1 - z0)]);
      for (const f of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[1])), [])) poolW.triUp([pts[f[0]][0], yW, pts[f[0]][1]], [pts[f[1]][0], yW, pts[f[1]][1]], [pts[f[2]][0], yW, pts[f[2]][1]], [WH, WH, WH]);
      const nrm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * sg * RW, -(b[0] - a[0]) / l * sg * RW]; };   // navzven
      for (let e = 0; e < pts.length; e++) { const a = pts[e], b = pts[(e + 1) % pts.length], c = pts[(e + 2) % pts.length], n1 = nrm(a, b), n2 = nrm(b, c), ao = [a[0] + n1[0], a[1] + n1[1]], bo = [b[0] + n1[0], b[1] + n1[1]], b2 = [b[0] + n2[0], b[1] + n2[1]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        g.quadUp([a[0], yR, a[1]], [b[0], yR, b[1]], [bo[0], yR, bo[1]], [ao[0], yR, ao[1]], [RC, RC, RC, RC]);
        g.triUp([b[0], yR, b[1]], [bo[0], yR, bo[1]], [b2[0], yR, b2[1]], [RC, RC, RC]);
        g.quadO([a[0], yW - 0.05, a[1]], [b[0], yW - 0.05, b[1]], [b[0], yR, b[1]], [a[0], yR, a[1]], TC, [mx + n1[0] * 4, yR, mz + n1[1] * 4]);
        g.quadO([ao[0], g0 - 0.5, ao[1]], [bo[0], g0 - 0.5, bo[1]], [bo[0], yR, bo[1]], [ao[0], yR, ao[1]], RS, [cx, yR, cz]);
        g.quadO([bo[0], g0 - 0.5, bo[1]], [b2[0], g0 - 0.5, b2[1]], [b2[0], yR, b2[1]], [bo[0], yR, bo[1]], RS, [cx, yR, cz]); }
      if (!rb) continue;
      // ribnik v vrtovih: zelena voda, rob iz naloženih skal, zasajena otočka (poti OSM 1335815266 in 1335815267) in potok (pot OSM 156248736); skale, rastje in širina potoka so ocena
      const Q = rng(4409), SK = [0.5, 0.47, 0.41], niz = !!API.LOD && API.LOD.tier === 0, skala = (x, y, z, r) => ico(scen.get(cx, cz), x, y, z, r, 0.75, vary(SK, Q, 0.22), Q, 0.3); ribY = yW;
      for (let e = 0; e < pts.length; e++) { const a = pts[e], b = pts[(e + 1) % pts.length], n1 = nrm(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = Q() * 0.8; d < l; d += (niz ? 2.9 : 1.35) * (0.8 + Q() * 0.5)) { const o = 0.15 + Q() * 0.75, r = 0.32 + Q() * Q() * 0.5; skala(lerp(a[0], b[0], d / l) + n1[0] * o, yR - 0.1, lerp(a[1], b[1], d / l) + n1[1] * o, r); } }
      for (const o of RIB) { const mx = o.reduce((q, v) => q + v[0], 0) / o.length, mz = o.reduce((q, v) => q + v[1], 0) / o.length, GR = [0.3, 0.42, 0.18];
        o.forEach((a, i) => { const b = o[(i + 1) % o.length]; g.quadO([a[0], yW - 0.05, a[1]], [b[0], yW - 0.05, b[1]], [b[0], yW + 0.3, b[1]], [a[0], yW + 0.3, a[1]], SK, [mx, yW, mz]); g.triUp([a[0], yW + 0.3, a[1]], [b[0], yW + 0.3, b[1]], [mx, yW + 0.65, mz], [GR, GR, mul(GR, 1.15)]); if (!niz || i % 2) skala(a[0], yW + 0.08, a[1], 0.25 + Q() * 0.25); }); }
      const p0 = [538.8, -243.9], p1 = [552.6, -230.2], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / l, uz = (p1[1] - p0[1]) / l, tk = (k, h) => { const d = l * k / 16, w = Math.sin(k * 0.9) * 0.35, x = p0[0] + ux * d - uz * (w + h), z = p0[1] + uz * d + ux * (w + h); return [x, Math.max(gy(x, z), gy(x - uz * 0.5, z + ux * 0.5), gy(x + uz * 0.5, z - ux * 0.5), gy(x + ux * 0.5, z + uz * 0.5), gy(x - ux * 0.5, z - uz * 0.5), k > 14 ? yW - 0.1 : -99) + 0.1, z]; };
      for (let k = 0; k < 16; k++) { const a = tk(k, -0.45), b = tk(k + 1, -0.45), c = tk(k + 1, 0.45), d = tk(k, 0.45); poolW.triUp(a, b, c, [WH, WH, WH]); poolW.triUp(a, c, d, [WH, WH, WH]); for (const h of niz ? [k % 2 ? 0.75 : -0.75] : [-0.75, 0.75]) { const q = tk(k + Q(), h * (0.9 + Q() * 0.5)); skala(q[0], q[1], q[2], 0.22 + Q() * 0.3); } } }
    for (const p of dive) { let best = null, bd = 60; for (const c of poolC) { const l = Math.hypot(c[0] - p.cx, c[1] - p.cz); if (l < bd) { bd = l; best = c; } }
      const yb = best ? best[2] : gy(p.cx, p.cz), dx = best ? (best[0] - p.cx) / (bd || 1) : 1, dz = best ? (best[1] - p.cz) / (bd || 1) : 0, rot = Math.atan2(dz, dx), g = scen.get(p.cx, p.cz), CC = [0.92, 0.92, 0.9], CS = [0.76, 0.77, 0.78];
      box(g, p.cx - dx * 1.4, yb, p.cz - dz * 1.4, 1.0, p.h + 1.1, 4.4, rot, CS, CC);   // nosilna stena
      for (const [hh, len, off] of [[p.h, 4.6, 0], [p.h * 0.75, 3.8, 1.35], [p.h * 0.5, 3.8, -1.35], [p.h * 0.3, 3.2, 1.35]]) box(g, p.cx - dx * 0.9 + dx * len / 2 - dz * off, yb + hh - 0.25, p.cz - dz * 0.9 + dz * len / 2 + dx * off, len, 0.25, 1.6, rot, CS, CC); }

    /* ---- čolni in jahte v pristaniščih (lege po pomolih, velikost po prostoru; ne mečejo sence); boatY = višina luči ---- */
    // Prazna obala ob spodnji cesti: večje jahte, s krmo na privezu (krog 8). Vira za lege ni (ocena): vsaka sede pravokotno na rob obale, kjer je pred njo dovolj vode in ni čolna ali pomola.
    const BT = D.boats.slice(); let velikih = 0;
    { const S = P.sea, RV = rng(8207), PT = D.piers.map((p) => { const a = []; for (let k = 0; k < p[1].length; k += 2) a.push([p[1][k] / 10, p[1][k + 1] / 10]); return a; });
      for (let e = 0; e < S.length; e++) { const a = S[e], b = S[(e + 1) % S.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 40 || Math.max(a[1], b[1]) > 112) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -uz, nz = ux; if (!inSea(mx + nx * 2, mz + nz * 2)) { nx = -nx; nz = -nz; }
        for (let t = 4, L = 0; t < l - 3; ) { L = 23 + Math.floor(RV() * 9); const w = L * 0.112, x = a[0] + ux * t, z = a[1] + uz * t, cx = x + nx * (2.2 + L / 2), cz = z + nz * (2.2 + L / 2); let ok = dg(x, z) < 34 && dg(cx, cz) > L / 2;
          for (let q = 1; ok && q < L + 9; q += 2) for (const v of [-w - 1, 0, w + 1]) { const X = x + nx * q + ux * v, Z = z + nz * q + uz * v; if (!inSea(X, Z) || PT.some((p) => inPoly(p, X, Z))) { ok = false; break; } }
          for (let k = 0; ok && k < BT.length; k += 4) { const dx = BT[k] / 10 - cx, dz = BT[k + 1] / 10 - cz, q = BT[k + 2] / 20, o = q * (BT[k + 2] > 200 ? 0.224 : 0.34), h = BT[k + 3] * Math.PI / 180, c = Math.cos(h), s = Math.sin(h);   // (dva pravokotnika: loči ju os enega ali drugega)
            const gap = (ax, az) => Math.abs(dx * ax + dz * az) - (L / 2 + 1.5) * Math.abs(nx * ax + nz * az) - (w + 0.7) * Math.abs(ux * ax + uz * az) - q * Math.abs(c * ax + s * az) - o * Math.abs(c * az - s * ax);
            if (Math.max(gap(nx, nz), gap(ux, uz), gap(c, s), gap(-s, c)) < 0) ok = false; }
          if (ok && velikih < 12) { BT.push(Math.round(cx * 10), Math.round(cz * 10), L * 10, Math.round(Math.atan2(nz, nx) * 180 / Math.PI)); velikih++; t += w * 2 + (velikih % 3 ? 2 : 11); } else t += 1.5; } } }
    const boatY = boats(BT, far, dg);

    /* ---- noč v pristanišču: svetilke po robu pomolov in valobranov (razpored ni iz OSM: vsakih ~30 m), luči na večjih jahtah; ponoči sij
       (out.floodMasts); barva morja po vremenu in uri (out.dyn.ext: jasno modro, v dežju sivo, v mraku in ponoči temnejše) ---- */
    { let nP = 0, nB = 0;
      for (const pr of D.piers) { const pts = []; for (let k = 0; k < pr[1].length; k += 2) pts.push([pr[1][k] / 10, pr[1][k + 1] / 10]); if (pts.length < 3) continue; const y = pr[0] === 1 ? 2.6 : 1.3; let acc = 15;
        for (let e = 0; e < pts.length; e++) { const a = pts[e], b2 = pts[(e + 1) % pts.length], l = Math.hypot(b2[0] - a[0], b2[1] - a[1]); if (l < 0.01) continue; const ux = (b2[0] - a[0]) / l, uz = (b2[1] - a[1]) / l;
          for (acc += l; acc >= 30; acc -= 30) { const f = l - (acc - 30), mx = a[0] + ux * f, mz = a[1] + uz * f, sI = inPoly(pts, mx - uz * 0.8, mz + ux * 0.8) ? 1 : -1, x = mx - uz * 0.8 * sI, z = mz + ux * 0.8 * sI;
            if (!inPoly(pts, x, z) || !inPoly(pts, mx - uz * 1.6 * sI, mz + ux * 1.6 * sI) || dg(x, z) > 520 || clr(x, z) < 2.5 || inBld(x, z, 1)) continue;
            const g = far.get(x, z); cyl(g, x, y, z, 0.08, 3.6, 5, [0.2, 0.22, 0.22]); box(g, x, y + 3.6, z, 0.36, 0.42, 0.36, 0, [0.95, 0.92, 0.75], [0.22, 0.24, 0.22]); tops.push([x, y + 3.9, z]); nP++; } } }
      for (let k = 0, q = 0; k + 3 < BT.length; k += 4) { const x = BT[k] / 10, z = BT[k + 1] / 10, L = BT[k + 2] / 10; if (L <= 11 || dg(x, z) > 420 || !inSea(x, z) || q++ % 2) continue; tops.push([x, boatY[k], z]); nB++; }
      out.mcNight = { piers: nP, boats: nB };
      const prev = out.dyn.ext, SEA = { day: 0x3f8fc4, rain: 0x7f8c8c, dusk: 0x4578a3, night: 0x466f92 }, POOL = { day: 0x55b6da, rain: 0x6f9aa8, dusk: 0x4a8db0, night: 0x1b3d58 }; let was = '';
      out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race);
        const m = out.dyn.mcSea, Rn = typeof Render !== 'undefined' ? Render : null, A = Rn && Rn.atmos, tod = A && A.tod, k = tod === 'night' ? 'night' : Rn && Rn.raining ? 'rain' : tod === 'dusk' || tod === 'dawn' ? 'dusk' : 'day';
        if (m && k !== was) { was = k; m.color.setHex(SEA[k]); if (out.dyn.mcShore) out.dyn.mcShore.color.setHex(SEA[k]); if (out.dyn.mcPool) out.dyn.mcPool.color.setHex(POOL[k]); } }; }

    /* ---- drevje: kartirana drevesa in nasadi v parkih po OSM; palme, listavci, bori ---- */
    // list: ukrivljen trak iz skupnega izreza (nq odsekov), krošnja: temno jedro + krpe listja z normalami od sredine (mehko senčenje)
    const LOW = !!API.LOD && API.LOD.tier === 0, NQ = LOW ? 2 : 3;
    const frond = (g, x, y, z, a, L, up, dr, w, col) => { const c = Math.cos(a), s = Math.sin(a); let p = null; for (let q = 0; q <= NQ; q++) { const t = q / NQ, o = L * t * (1 - 0.12 * t * t), X = x + c * o, Z = z + s * o, Y = y + up * Math.sin(t * 1.9) - dr * t * t, m = 0.62 + 0.46 * t, cc = mul(col, m), n = [c * 0.25 + (t - 0.3) * c * 0.5, 0.9, s * 0.25 + (t - 0.3) * s * 0.5], e = { l: [X - s * w, Y, Z + c * w], r: [X + s * w, Y, Z - c * w], n, cc, t: t * 0.5 };
      if (p) g.quadON(p.l, p.r, e.r, e.l, p.n, p.n, e.n, e.n, [(p.l[0] + e.r[0]) / 2, Math.min(p.l[1], e.l[1]) - 6, (p.l[2] + e.r[2]) / 2], p.cc, p.cc, e.cc, e.cc, [[p.t, 0.98], [p.t, 0.52], [e.t, 0.52], [e.t, 0.98]]); p = e; } };
    const hsh = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };   // stalno naključje po mestu
    // palma: v skupini iste vrste (po 90 m): datljevec (debelo deblo z obročki, polna kupola listov v treh vencih) ali vašingtonija (visoko vitko deblo, kratke pahljače, suh ovratnik); vrsta je ocena, lega po OSM
    const palm = (g, x, y, z, h) => { const de = DE.get(x, z), fan = hsh(Math.floor(x / 90), Math.floor(z / 90)) < 0.42, H = fan ? h * 1.25 + 1.5 : h * 0.86, lx = (hsh(x, z) - 0.5) * 0.5, lz = (hsh(z, x) - 0.5) * 0.5, a0 = hsh(z + 3, x) * TAU, r0 = fan ? 0.24 : 0.42, nS = LOW ? 3 : fan ? 5 : 6;
      for (let q = 0; q < nS; q++) { const t = q / nS, r = r0 * (1 - 0.28 * t), b = fan ? [0.64, 0.56, 0.47] : [0.56, 0.46, 0.35]; cyl(g, x + lx * t * t, y + H * t, z + lz * t * t, r * 1.1, H / nS, fan ? 5 : 7, mul(b, q % 2 ? 0.9 : 1.06), mul(b, 0.6), r * 0.94); }
      const X = x + lx, Z = z + lz, Y = y + H; cyl(g, X, Y - 0.85, Z, r0 * 0.7, 0.95, 6, fan ? [0.5, 0.4, 0.27] : [0.46, 0.35, 0.2], null, r0 * 1.35);
      const ring = (n, L, up, dr, w, col, o, dy) => { for (let q = 0; q < n; q++) { const s = hsh(q + x, z + o); frond(de, X, Y + dy, Z, a0 + o + (q + (s - 0.5) * 0.4) / n * TAU, L * (0.9 + s * 0.2), up * (0.85 + s * 0.3), dr * (0.85 + s * 0.35), w, mul(col, 0.92 + s * 0.16)); } };
      if (fan) { ring(LOW ? 6 : 9, 1.9, 1.05, 1.0, 0.92, [0.8, 0.94, 0.62], 0, 0); if (!LOW) { ring(5, 1.35, 1.7, 0.3, 0.8, [0.94, 1.04, 0.72], 0.5, 0.1); ring(6, 0.95, -0.25, 1.9, 0.62, [0.86, 0.66, 0.44], 0.3, -0.35); } }
      else { ring(LOW ? 7 : 9, 3.35, 0.85, 1.75, 0.72, [0.66, 0.8, 0.5], 0, 0); if (!LOW) { ring(8, 2.7, 1.75, 0.75, 0.62, [0.82, 0.97, 0.6], 0.35, 0.1); ring(7, 2.8, 0.05, 2.7, 0.66, [0.56, 0.64, 0.4], 0.2, -0.3); } } };
    const leafU = [[0.51, 0.51], [0.99, 0.51], [0.99, 0.99], [0.51, 0.99]];
    // krošnja iz grmad: vsaka grmada ima svoj vrh in stranske krpe listja (svetel vrh, temna špranja med grmadami), jedro spodaj meče neenakomerno senco
    const clump = (cx, cy, cz, R0, x, y, z, r, fl, n, col, a0, one) => { const g = DL.get(cx, cz), ox = x - cx, oz = z - cz, od = Math.hypot(ox, oz), oa = Math.atan2(oz, ox);
      for (let q = 0; q < n; q++) { const v = q ? 0.36 + 0.16 * Math.sin(q * 2.4 + a0) : 0.95, a = q === 0 ? a0 : od > 0.1 && !one ? oa + (n > 2 ? ((q - 1) / (n - 2) - 0.5) * 2.7 : 0) : a0 + q / (n - 1) * TAU, s = Math.sqrt(1 - v * v), nx = Math.cos(a) * s, nz = Math.sin(a) * s, px = x + nx * r * 0.62, py = y + v * r * fl * 0.7, pz = z + nz * r * 0.62, w = r * (q ? 0.74 : 0.92) * (0.9 + 0.2 * hsh(px, pz));
        let tx = -nz, tz = nx; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl; const bx = v * tz, by = nz * tx - nx * tz, bz = -v * tx, ro = a0 + q * 1.7, cr = Math.cos(ro) * w, sr = Math.sin(ro) * w, Ux = tx * cr + bx * sr, Uy = by * sr, Uz = tz * cr + bz * sr, Vx = -tx * sr + bx * cr, Vy = by * cr, Vz = -tz * sr + bz * cr;
        const P4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [px + Ux * i + Vx * j, py + (Uy * i + Vy * j) * (q ? 1 : 0.5) - (q ? 0 : (0.12 + 0.1 * Math.sin(i * 2 + j * 3 + a0)) * w), pz + Uz * i + Vz * j]);
        const N4 = P4.map((p) => { const dx = (p[0] - x) * 0.8 + (p[0] - cx) * 0.35, dy = (p[1] - y) / fl + r * 0.75, dz = (p[2] - z) * 0.8 + (p[2] - cz) * 0.35, l = Math.hypot(dx, dy, dz) || 1; return [dx / l, dy / l, dz / l]; });
        const C4 = P4.map((p) => mul(col, clamp((q ? 0.66 : 0.98) + (p[1] - y) / (r * fl) * 0.34 + (Math.hypot(p[0] - cx, p[2] - cz) / R0 - 0.6) * 0.3, 0.36, 1.22)));
        g.quadON(P4[0], P4[1], P4[2], P4[3], N4[0], N4[1], N4[2], N4[3], [x, y - r * 0.4, z], C4[0], C4[1], C4[2], C4[3], leafU); } };
    // listavec: s 0 široka krošnja, 1 pokončna, 2 majhna sivozelena; bor: ploščati oblaki iglic na različnih višinah in vidne veje
    const tN = new Map(); { const T3 = D.trees; for (let a = 0; a + 2 < T3.length; a += 3) { let m = 1e9; for (let b = 0; b + 2 < T3.length; b += 3) if (b !== a) { const u = T3[b] - T3[a], v = T3[b + 1] - T3[a + 1], d2 = u * u + v * v; if (d2 > 1 && d2 < m) m = d2; } tN.set(T3[a] + ',' + T3[a + 1], Math.sqrt(m) / 10); } }   // razdalja do sosednjega drevesa: krošnja ne raste skozi palmo
    const tree = (g, x, y, z, kind, dd) => { const h1 = hsh(x, z), h2 = hsh(z, x), a0 = h1 * TAU, lev = LOW ? 0 : dd < 38 ? 2 : dd < 80 ? 1 : 0, s = kind === 2 ? 3 : h2 < 0.5 ? 0 : h2 < 0.8 ? 1 : 2;
      const r = Math.min(s === 3 ? 3 + h1 * 1.7 : s === 0 ? 2.7 + h1 * 1.4 : s === 1 ? 1.9 + h1 * 0.8 : 1.5 + h1 * 0.6, Math.max(1.3, (tN.get(Math.round(x * 10) + ',' + Math.round(z * 10)) || 9) * 0.68)), H = s === 3 ? 7.5 + h2 * 4 : s === 0 ? 3.3 + h2 * 0.9 : s === 1 ? 3.1 + h1 : 1.9, bark = s === 3 ? [0.42, 0.29, 0.21] : s === 0 ? [0.5, 0.45, 0.37] : [0.38, 0.3, 0.22];
      const base = s === 3 ? [0.6, 0.78, 0.52] : s === 0 ? [0.82, 0.96, 0.66] : s === 1 ? [0.7, 0.88, 0.62] : [0.9, 0.95, 0.82], tone = 0.86 + h2 * 0.26, warm = (h1 - 0.5) * 0.14, col = [base[0] * tone + warm, base[1] * tone, base[2] * tone - warm * 0.6];
      cyl(g, x, y, z, s === 3 ? 0.27 : 0.2 + r * 0.03, H * (s === 3 ? 0.86 : 0.9), lev ? 6 : 4, bark, null, 0.13);
      const L = s === 3 ? [[0, 0.02, 0.62], [0.58, -0.09, 0.5], [0.62, -0.2, 0.46], [0.5, -0.13, 0.52], [0.66, -0.3, 0.4]] : s === 1 ? [[0.05, 1.5, 0.66], [0.42, 0.75, 0.7], [0.42, 0.55, 0.68], [0.4, 0.95, 0.62], [0.45, 0.1, 0.62]] : [[0.08, 0.62, 0.64], [0.56, 0.18, 0.56], [0.6, 0.02, 0.52], [0.52, 0.3, 0.5], [0.62, 0.1, 0.48], [0.5, -0.06, 0.5]];
      const n = lev === 2 ? L.length : lev === 1 || dd < 80 ? Math.min(4, L.length) : 3, k = lev === 2 ? 4 : 3, fl = s === 3 ? 0.42 : 0.86, cy = y + H;
      for (let q = 0; q < n; q++) { const a = a0 + (q - 1) / (n - 1) * TAU + (hsh(q + x, z) - 0.5) * 0.7, d = L[q][0] * r * (lev ? 1 : 0.85), lx = x + Math.cos(a) * d, lz = z + Math.sin(a) * d, ly = cy + L[q][1] * (s === 3 ? H * 0.8 : r), lr = L[q][2] * r * (0.88 + 0.26 * hsh(z + q, x)), c = mul(col, 0.9 + 0.22 * hsh(x + q * 3, z + q));
        clump(x, cy, z, r, lx, ly, lz, lr, fl, k, c, a0 + q * 2.3, !q);
        if (lev && (q < 4 || lev === 2)) cone(g, lx, ly - lr * fl * (s === 3 ? 0.5 : 0.62), lz, lr * 0.74, lr * fl * 1.15, 5, [c[0] * 0.13, c[1] * 0.19, c[2] * 0.1], [c[0] * 0.17, c[1] * 0.25, c[2] * 0.13], a);
        if (lev && q && s === 3) { const b = [x, y + H * 0.52, z]; g.tri([b[0] - 0.09, b[1], b[2]], [b[0] + 0.09, b[1], b[2]], [lx, ly, lz], bark); g.tri([b[0], b[1], b[2] - 0.09], [b[0], b[1], b[2] + 0.09], [lx, ly, lz], bark); } }
      if (!lev) ico(g, x, cy + (s === 1 ? r * 0.7 : s === 3 ? -0.3 : r * 0.1), z, r * 0.46, s === 3 ? 0.4 : s === 1 ? 1.4 : 0.8, [col[0] * 0.13, col[1] * 0.21, col[2] * 0.09], () => 0.5, 0); };
    // palica med točkama (tri ploskve) za roke svetilk, vrvi in držaje
    const bar = (g, a, b, w, c) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, hl = Math.hypot(dx, dz), sx = hl > 0.01 ? -dz / hl : 1, sz = hl > 0.01 ? dx / hl : 0, ux = dy * sz / l, uy = (dz * sx - dx * sz) / l, uz = -dy * sx / l, o = [[sx, 0, sz], [-0.5 * sx + 0.87 * ux, 0.87 * uy, -0.5 * sz + 0.87 * uz], [-0.5 * sx - 0.87 * ux, -0.87 * uy, -0.5 * sz - 0.87 * uz]].map((p) => p.map((v) => v * w)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (let q = 0; q < 3; q++) { const p = o[q], r = o[(q + 1) % 3]; g.quadO([a[0] + p[0], a[1] + p[1], a[2] + p[2]], [a[0] + r[0], a[1] + r[1], a[2] + r[2]], [b[0] + r[0], b[1] + r[1], b[2] + r[2]], [b[0] + p[0], b[1] + p[1], b[2] + p[2]], c, m); } };
    // svetilka: podstavek, drog z obročkom, ukrivljena roka proti cesti in ploska glava (upognjen drog je v OSM: lamp_mount=bent_mast); na sprehajališčih kandelaber s tremi kroglami (ocena)
    const lamp = (x, z) => { const g = scen.get(x, z), y = gp(x, z), n = nearest(x, z), dc = [0.13, 0.17, 0.16]; let ux = 1, uz = 0; if (n.i >= 0) { ux = T.px[n.i] - x; uz = T.pz[n.i] - z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; } excl.push({ x, z, r: 1.5 });
      cyl(g, x, y, z, 0.24, 0.28, 8, mul(dc, 1.3), mul(dc, 1.5), 0.2); cyl(g, x, y + 0.28, z, 0.14, 0.85, 6, dc, null, 0.11); cyl(g, x, y + 1.13, z, 0.16, 0.08, 6, mul(dc, 1.6), mul(dc, 1.6));
      if (hsh(Math.floor(x / 170), Math.floor(z / 170)) < 0.4) { cyl(g, x, y + 1.2, z, 0.075, 2.9, 6, dc, null, 0.055); for (let q = 0; q < 3; q++) { const a = Math.atan2(uz, ux) + q * TAU / 3, px = x + Math.cos(a) * 0.52, pz = z + Math.sin(a) * 0.52; bar(g, [x, y + 3.6, z], [px, y + 3.95, pz], 0.035, dc); cyl(g, px, y + 3.92, pz, 0.1, 0.07, 5, dc, dc); ico(g, px, y + 4.16, pz, 0.21, 1, [1, 0.97, 0.86], () => 0.5, 0); } tops.push([x, y + 4.2, z]); return; }
      cyl(g, x, y + 1.2, z, 0.09, 4.5, 6, dc, null, 0.06); const e = [x + ux * 0.55, y + 6.25, z + uz * 0.55], f = [x + ux * 1.5, y + 6.45, z + uz * 1.5]; bar(g, [x, y + 5.6, z], e, 0.06, dc); bar(g, e, f, 0.05, dc); box(g, x + ux * 1.85, y + 6.38, z + uz * 1.85, 0.95, 0.13, 0.34, -Math.atan2(uz, ux), [0.3, 0.33, 0.33], [0.42, 0.45, 0.45]); box(g, x + ux * 1.9, y + 6.3, z + uz * 1.9, 0.7, 0.08, 0.26, -Math.atan2(uz, ux), [1, 0.94, 0.74], [1, 0.94, 0.74]); tops.push([x + ux * 1.8, y + 6.3, z + uz * 1.8]); };
    for (let k = 0; k + 2 < D.trees.length; k += 3) { const x = D.trees[k] / 10, z = D.trees[k + 1] / 10, kind = D.trees[k + 2], dd = dg(x, z); if (dd > 430 || clr(x, z) < 1.6 || overTun(x, z, 38) || excluded(x, z) || inBld(x, z, 0)) continue;
      const y = gy(x, z); if (y < 0.7) continue; const near = dd < 75 && inB(x, z, 0);
      if (near) { const g = scen.get(x, z); if (kind === 1) palm(g, x, y, z, 6.5 + R() * 3.5); else tree(g, x, y, z, kind, dd); excl.push({ x, z, r: 2 }); }
      else { const g = far.get(x, z), h1 = hsh(x, z);
        if (kind === 1) { const c = vary([0.3, 0.52, 0.24], R, 0.15); cyl(g, x, y, z, 0.26, 6, 4, [0.5, 0.42, 0.31], null, 0.2); if (dd < 190) for (let q = 0; q < 7; q++) frond(DL.get(x, z), x, y + 6, z, q / 7 * TAU + h1 * TAU, 2.8, 0.9, 1.8, 0.85, [0.74, 0.88, 0.56]); else cone(g, x, y + 5.2, z, 2.2, 1.4, 5, c, null, h1 * TAU); }
        else if (dd < 190) tree(g, x, y, z, kind, 999);
        else ico(g, x, y + (kind === 2 ? 6 : 3), z, (2.6 + h1 * 1.4) * 0.9, kind === 2 ? 0.55 : 1, vary(kind === 2 ? [0.17, 0.33, 0.19] : [0.23, 0.42, 0.2], R, 0.18), () => h1, 0.3); } }
    for (let k = 0; k + 1 < D.lamps.length; k += 2) { const x = D.lamps[k] / 10, z = D.lamps[k + 1] / 10; if (dg(x, z) < 160 && inB(x, z, 0) && clr(x, z) > 0.8 && !inBld(x, z, 0) && gy(x, z) > 0.7) lamp(x, z); }
    // drobni inventar ulice, samo kartirane točke OSM: 0 stebriček, 1 klop, 2 postajališče, 3 drog zastave, 4 vodnjak, 5 kip na podstavku, 6 koš, 7 cvetlično korito
    if (D.furn) for (let k = 0; k + 2 < D.furn.length; k += 3) { const x = D.furn[k] / 10, z = D.furn[k + 1] / 10, kind = D.furn[k + 2];
      if (dg(x, z) > 150 || !inB(x, z, 0) || clr(x, z) < 0.8 || overTun(x, z, 38) || inBld(x, z, 0) || gy(x, z) < 0.7) continue;
      const g = scen.get(x, z), y = gy(x, z), n = nearest(x, z), rot = n.i >= 0 ? Math.atan2(T.nz[n.i], T.nx[n.i]) : 0;
      if (kind !== 2 && kind !== 4) excl.push({ x, z, r: 0.9 });
      if (kind === 0) cyl(g, x, y, z, 0.11, 0.9, 5, [0.3, 0.31, 0.33]);
      else if (kind === 1) bench(x, y, z, rot + (n.lat < 0 ? -1 : 1) * Math.PI / 2);
      else if (kind === 2) { const a = rot + Math.PI / 2; box(g, x, y + 2.45, z, 4.2, 0.1, 1.6, a, [0.62, 0.66, 0.7]); box(g, x, y + 0.08, z, 4.0, 2.35, 0.06, a, [0.6, 0.72, 0.78]); excl.push({ x, z, r: 2.4 }); }
      else if (kind === 3) { cyl(g, x, y, z, 0.07, 8, 5, [0.86, 0.86, 0.88]); const c = Math.cos(rot) * 0.86, s = Math.sin(rot) * 0.86; box(g, x + c, y + 7.35, z + s, 1.6, 0.5, 0.04, rot, [0.82, 0.16, 0.15]); box(g, x + c, y + 6.85, z + s, 1.6, 0.5, 0.04, rot, [0.95, 0.95, 0.93]); }
      else if (kind === 4) { cyl(g, x, y, z, 2.2, 0.5, 10, [0.78, 0.75, 0.68], [0.35, 0.62, 0.78]); cyl(g, x, y, z, 0.35, 1.3, 6, [0.78, 0.75, 0.68]); excl.push({ x, z, r: 2.6 }); }
      else if (kind === 6) cyl(g, x, y, z, 0.26, 0.95, 7, [0.24, 0.3, 0.27], [0.12, 0.13, 0.13]);
      else if (kind === 7) { planter(x, y, z, rot + Math.PI / 2, 0); ico(g, x, y + 0.5, z, 0.3, 0.4, [0.24, 0.46, 0.2], R, 0.3); }
      else { box(g, x, y, z, 0.9, 1.2, 0.9, rot, [0.74, 0.72, 0.68]); cyl(g, x, y + 1.2, z, 0.28, 1.6, 5, [0.36, 0.42, 0.38], null, 0.16); } }
    // boksi in njihov pas (tloris in os po OSM; višina, okna in vrata so približek): stavba stoji med startno ravnino in pasom, vrata gledajo na pas; brez napisov. Postavijo jo samo za nekaj tednov na leto, zato je del dneva dirke (?monacodan=0 jo skrije)
    if (D.pit && !(typeof location !== 'undefined' && /[?&]monacodan=0\b/.test(location.search || ''))) for (const h of D.pit.h) { const o = [], HP = 7.4, WL = [0.86, 0.87, 0.88], DK = [0.13, 0.14, 0.16], GL = [0.24, 0.31, 0.37], RF = [0.66, 0.67, 0.69];
      const out1 = (x, z) => { for (let q = 0; q < 12; q++) { const n = nearest(x, z); if (n.i < 0) break; const c = Math.abs(n.lat) - n.bar; if (c >= 1.6) break; const sg = Math.sign(n.lat) || 1; x += T.nx[n.i] * sg * (1.65 - c); z += T.nz[n.i] * sg * (1.65 - c); } return [x, z]; };
      for (let k = 0, m = h.length; k < m; k += 2) { const a = [h[k] / 10, h[k + 1] / 10], b = [h[(k + 2) % m] / 10, h[(k + 3) % m] / 10], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(L / 5)); for (let q = 0; q < c; q++) o.push(out1(lerp(a[0], b[0], q / c), lerp(a[1], b[1], q / c))); }
      let y0 = -9, yl = 1e9; for (const q of o) { const y = gy(q[0], q[1]); y0 = Math.max(y0, y); yl = Math.min(yl, y); }
      const pd = (x, z) => { let d = 1e9; for (const l of D.pit.l) for (let k = 0; k + 3 < l.length; k += 2) { const ax = l[k] / 10, az = l[k + 1] / 10, ex = l[k + 2] / 10 - ax, ez = l[k + 3] / 10 - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); d = Math.min(d, Math.hypot(ax + ex * t - x, az + ez * t - z)); } return d; };
      for (const f of THREE.ShapeUtils.triangulateShape(o.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const a = o[f[0]], uv = (q) => [q[0] / 8, q[1] / 8]; rfC.get(a[0], a[1]).triUp([a[0], y0 + HP, a[1]], [o[f[1]][0], y0 + HP, o[f[1]][1]], [o[f[2]][0], y0 + HP, o[f[2]][1]], [RF, RF, RF], [uv(a), uv(o[f[1]]), uv(o[f[2]])]); }
      { const RP = rng(9107), xs = o.map((q) => q[0]), zs = o.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), l = o.reduce((m, q, i) => { const w = o[(i + 1) % o.length], d = Math.hypot(w[0] - q[0], w[1] - q[1]); return d > m[0] ? [d, Math.atan2(w[1] - q[1], w[0] - q[0])] : m; }, [0, 0])[1], put = [];   // naprave na ravni strehi (ocena)
        for (let q = 0; q < 260 && put.length < 16; q++) { const x = lerp(x0, x1, RP()), z = lerp(z0, z1, RP()), t = RP(), w = 1.6 + RP() * 2.4; if (![[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]].every((v) => inPoly(o, x + v[0], z + v[1])) || put.some((v) => Math.hypot(v[0] - x, v[1] - z) < 7)) continue; put.push([x, z]); kb(DE.get(x, z), x, y0 + HP, z, l, w, t < 0.2 ? 2.4 : 0.9 + t * 0.5, t < 0.2 ? 2.6 : 1.2, t < 0.2 ? 5 : t < 0.75 ? 1 : 4, t < 0.2 ? 26 : 2, WH); }
        const lc = Math.cos(l), ls = Math.sin(l), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; for (let i = -60; i < 60; i++) for (let j = -20; j < 20; j++) { const u = i * 1.75 + Math.floor(i / 6) * 1.6, v = j * 2.3 + 1, x = mx + lc * u - ls * v, z = mz + ls * u + lc * v; if (hsh(Math.floor(i / 6) * 3.7, Math.floor(j / 2) * 5.1) > 0.62 || ![[1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]].every((w) => inPoly(o, x + w[0], z + w[1])) || put.some((w) => Math.hypot(w[0] - x, w[1] - z) < 3.4)) continue; const g = DE.get(x, z), Q = (p, r, h) => [x + lc * p - ls * r, y0 + HP + h, z + ls * p + lc * r]; g.quadUp(Q(-0.82, -0.95, 0.62), Q(0.82, -0.95, 0.62), Q(0.82, 0.95, 0.2), Q(-0.82, 0.95, 0.2), [WH, WH, WH, WH], K(3)); } }
      for (let e = 0; e < o.length; e++) { const a = o[e], b = o[(e + 1) % o.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, g = scen.get(mx, mz); let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if (inPoly(o, mx + nx * 0.4, mz + nz * 0.4)) { nx = -nx; nz = -nz; }
        const inn = [mx - nx * 4, y0 + 2, mz - nz * 4], W = (t0, t1, ya, yb, off, c) => { const P0 = [lerp(a[0], b[0], t0) + nx * off, 0, lerp(a[1], b[1], t0) + nz * off], P1 = [lerp(a[0], b[0], t1) + nx * off, 0, lerp(a[1], b[1], t1) + nz * off]; g.quadO([P0[0], ya, P0[2]], [P1[0], ya, P1[2]], [P1[0], yb, P1[2]], [P0[0], yb, P0[2]], c, inn); };
        // stena iz slike: pritličje z garažami na strani boksov, zgoraj stekleni pas; rob strehe z ograjo in nadstrešek nad garažami
        const pg = pitF.get(mx, mz), pq = (ya, yb, uv) => pg.quadO([a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], WL, inn, uv), pl = Array(4).fill([e + 0.5, 1.96]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, my = y0 + HP / 2, lane = L > 2.5 && pd(mx + nx * 3, mz + nz * 3) < pd(mx - nx * 3, mz - nz * 3);
        pq(yl - 0.4, y0, pl); if (L <= 2.5) pq(y0, y0 + HP, pl); else if (lane) pq(y0, y0 + HP, [[e, 0], [e + 1, 0], [e + 1, 2], [e, 2]]); else { pq(y0, my, pl); pq(my, y0 + HP, [[e, 1], [e + 1, 1], [e + 1, 2], [e, 2]]); }
        W(0, 1, y0 + HP - 0.12, y0 + HP + 0.42, 0.14, [0.8, 0.81, 0.83]); g.quadO([a[0], y0 + HP + 0.42, a[1]], [b[0], y0 + HP + 0.42, b[1]], [b[0] + nx * 0.14, y0 + HP + 0.42, b[1] + nz * 0.14], [a[0] + nx * 0.14, y0 + HP + 0.42, a[1] + nz * 0.14], [0.62, 0.63, 0.65], [mx, y0, mz]);
        W(1, 0, y0 + HP, y0 + HP + 0.42, 0.001, [0.55, 0.56, 0.58]); rail(DL.get(mx, mz), a, ux, uz, nx, nz, 0, L, 0.05, y0 + HP + 0.42, 0.95, [0.6, 0.62, 0.65], DV.rail);
        // stena proti startni ravnini: podstavek, stiki plošč, odtočne cevi, dvokrilna vrata z zračniki in omarice (ocena)
        if (L > 2.5 && !lane) { const yg = gy(mx, mz), aw = Math.atan2(-nx, nz), h = DL.get(mx, mz), at = (t, y, hw, hh, c) => kq(h, mx + ux * t + nx * 0.07, y, mz + uz * t + nz * 0.07, aw, hw, hh, 26, c), ln = [0.52, 0.53, 0.54]; W(0, 1, yg - 0.3, yg + 0.42, 0.03, [0.5, 0.5, 0.49]); W(0, 1, yg + 2.5, yg + 2.55, 0.03, ln); for (const t of [0, 0.5]) W(t, t + 0.05 / L, yg, my, 0.03, ln);
          if (e % 3 === 0) W(0.01, 0.01 + 0.12 / L, yg, y0 + HP - 0.1, 0.12, [0.84, 0.85, 0.87]); if (e % 4 === 1) at(-0.2, yg + 0.02, 0.95, 2.3, [0.92, 0.95, 0.98]); else if (e % 4 === 3) at(0.9, yg + 0.5, 0.45, 0.95, [0.85, 0.87, 0.85]); }
        if (lane) ledge(DE.get(mx, mz), a, ux, uz, nx, nz, 0, L, 1.3, my - 0.12, my + 0.1, [0.74, 0.75, 0.78], true);
        if (lane) { const A2 = Math.atan2(uz, ux), q = (d, t) => [mx + nx * d + ux * t, mz + nz * d + uz * t], bx = q(4.6, 0), m = q(2.3, 0), t1 = q(1.3, 1.6), t2 = q(1.2, -1.7), c = [[0.85, 0.25, 0.2], [0.3, 0.45, 0.65], [0.9, 0.9, 0.88], [0.9, 0.72, 0.3]][e % 4]; if (clr(bx[0], bx[1]) > 1.6) { const h = DL.get(mx, mz), k = DE.get(mx, mz); kf(h, bx[0], gy(bx[0], bx[1]) + 0.12, bx[1], A2, 2.2, 1.2, 21, WH); kf(h, m[0], gy(m[0], m[1]) + 0.12, m[1], A2, 1.5, 0.7, 22, WH); kb(k, t1[0], gy(t1[0], t1[1]) + 0.05, t1[1], A2, 0.95, 1.0, 0.5, 22, 23, c); kb(k, t2[0], gy(t2[0], t2[1]) + 0.05, t2[1], A2, 0.68, 1.05, 0.68, 22, 28, WH); } }
        excl.push({ x: mx, z: mz, r: 4.5 }); } }
    // svetilke tik za ograjo po vsem krogu na 30 m izmenično levo in desno (nad lisami nočne razsvetljave; razpored ni iz OSM), vmes palme; ?mcp=1 = možnost B: samo kartirana drevesa in svetilke; ne v stavbah in ne v predoru
    if (!(typeof location !== 'undefined' && /[?&]mcp=1/.test(location.search))) { const nearLamp = (x, z) => tops.some((q) => Math.hypot(q[0] - x, q[2] - z) < 11);
      for (let k = 0, n = Math.floor(T.len / 30); k < n; k++) { const s = k * 30 + 10; if (s > P.ts0 - 12 && s < P.ts1 + 12) continue;
        const i = T.idx(s), sd = k % 2 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 1.9), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        if (excluded(x, z) || clr(x, z) < 1.5 || gH(x, z) < 0.8 || inBld(x, z, 0.7) || nearLamp(x, z) || vU(x, z)) continue; lamp(x, z); }
      const naUl = (x, z, m) => { const i = Math.floor(x / RG), j = Math.floor(z / RG); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const q of rGrid.get(a * 4096 + b) || []) if (Math.hypot(q[0] - x, q[1] - z) < q[2] - 1 + m) return true; return false; };
      for (const side of [-1, 1]) for (let s0 = side > 0 ? 25 : 40, k = 0; s0 < T.len; s0 += 30 + (R() < 0.3 ? 30 : 0), k++) {
        if (s0 > P.ts0 - 20 && s0 < P.ts1 + 20) continue;
        const i = T.idx(s0), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 2.4 + R() * 1.3), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        if (excluded(x, z) || clr(x, z) < 1.5 || gH(x, z) < 0.8 || inBld(x, z, 0.7)) { if (avK(x, z) || side > 0 && port(x, z) || nab(x, z)) R(); continue; }   // ob nabrežni cesti in pri Portierju je tu prej stala palma: zaporedje R ostane
        if (vU(x, z)) { if (side > 0 || !port(x, z)) R(); continue; }   // (levo na ploščadi pri Portierju je tu stalo drevo iz OSM)
        // palma na robu stranske ulice stopi na tlakovani pas ob ograji (ulica se začne RZ = 2,9 m za njo)
        let a = x, b = z; if (naUl(x, z, 0.5)) { const p = side * (bar + 2.2), c = T.px[i] + T.nx[i] * p, d = T.pz[i] + T.nz[i] * p; if (!naUl(c, d, 0.3) && !excluded(c, d) && !inBld(c, d, 0.7)) { a = c; b = d; } }
        palm(scen.get(a, b), a, gp(a, b), b, 7.5 + R() * 3); excl.push({ x, z, r: 3 }); } }

    /* ---- otok lasnice in oporni zid ob cesti vanjo (kot prej) ---- */
    if (MC_ISLAND) { const { cx, cz, rI } = MC_ISLAND, g = scen.get(cx, cz), y = gH(cx, cz), yr = HYi(MC_ISLAND.i);
      for (let q = 0; q < 24; q++) { const a0 = q / 24 * TAU, a1 = (q + 1) / 24 * TAU; { const am = (a0 + a1) / 2, n = nearest(cx + Math.cos(am) * (rI + 0.9), cz + Math.sin(am) * (rI + 0.9)); if (n.i >= 0 && Math.abs(n.lat) < T.w + 0.9) continue; }   // (kjer teče že robnik proge, drugega ni)
        const Q = (a, r, yy) => [cx + Math.cos(a) * r, yy, cz + Math.sin(a) * r], c2 = q % 2 ? [0.96, 0.96, 0.96] : [0.86, 0.12, 0.14];
        g.quadO(Q(a0, rI + 0.9, yr + 0.05), Q(a1, rI + 0.9, yr + 0.05), Q(a1, rI, yr + 0.16), Q(a0, rI, yr + 0.16), c2, [cx, yr - 3, cz]); }
      cyl(g, cx, Math.min(y, yr) - 0.5, cz, rI, yr - Math.min(y, yr) + 1.1, 24, [0.8, 0.76, 0.68], [0.32, 0.5, 0.24]);
      for (let q = 0; q < 14; q++) { const a = R() * TAU, r = Math.sqrt(R()) * rI * 0.82; ico(g, cx + Math.cos(a) * r, yr + 1.1, cz + Math.sin(a) * r, 0.7 + R() * 0.7, 0.85, vary([0.2, 0.44, 0.18], R, 0.15), R, 0.3); }
      palm(g, cx + rI * 0.3, yr + 1.1, cz - rI * 0.2, 5.5); palm(g, cx - rI * 0.35, yr + 1.1, cz + rI * 0.3, 4.8);
      const sA = MC_ISLAND.s, sg = MC_ISLAND.sg;
      for (let s1 = sA - 74; s1 < sA - 26; s1 += 2) { const i = T.idx(s1), j = T.idx(s1 + 2), yi = HYi(i), yj = HYi(j), Q = (kk, oo, yy) => [T.px[kk] + T.nx[kk] * oo, yy, T.pz[kk] + T.nz[kk] * oo], col = vary([0.8, 0.74, 0.64], R, 0.05);
        const ob = sg < 0 ? -(T.bl[i] + 0.55) : (T.br[i] + 0.55), obj = sg < 0 ? -(T.bl[j] + 0.55) : (T.br[j] + 0.55), sgn = Math.sign(ob);
        g.quadO(Q(i, ob, yi + 1.0), Q(j, obj, yj + 1.0), Q(j, obj, yi - 9), Q(i, ob, yi - 9), col, Q(i, ob - sgn * 3, yi));
        g.quadO(Q(i, ob, yi + 1.0), Q(j, obj, yj + 1.0), Q(j, obj + sgn * 0.6, yj + 1.0), Q(i, ob + sgn * 0.6, yi + 1.0), [0.86, 0.82, 0.74], Q(i, ob, yi - 3)); } }

    /* ---- dan dirke ob progi (js/world-monaco-dan.js): zapore stranskih ulic, redarji, nadstreški; za ograjo, brez trkov ---- */
    out.noSnow = true;   // (winter without snow, as js/world-chapman.js: js/render.js, snowy(); it rains instead, the ground and the plants stay green; the winter's grip as it was. The user's decision of 1. 1. 2027)
    if (World.monaco.dan) out.monacoDan = World.monaco.dan({ scen, CR: ctx.CR, D, excl, excluded, inBld, gy, clr, nearest, ts0: P.ts0, ts1: P.ts1, island: MC_ISLAND });
    // oprema ploščadi: prehodi, vrtovi pred lokali, parkirišča za motorje in kolesa, ekološki otoki in zapornice stojijo, kjer so v OpenStreetMap (© avtorji OpenStreetMap, ODbL; dm);
    // videz predmetov in vrste klopi, korit, živih mej in motorjev med njimi so ocena
    { const OP = { zeb: [202, 4425, 114, 209, 5841, 10, 23, 5822, 13, -721, 5405, -3, -100, 5030, -221, -403, 5423, 11, -735, 5340, -47, 57, 3720, 148, -1186, 2658, 14, -305, 352, 256, 1717, 384, 10, -1148, 2712, -144, -540, 1623, 17, -697, 2680, -301, -1054, 1552, -25, 611, 258, 11, 1412, 347, 11, 2095, 416, 9, -695, 2742, 14, -1189, 2043, 7, 4437, 1007, -150, 2292, 34, 21, 1954, -491, 310, 1595, -485, -190, 2416, -621, 273, 1535, -536, -282, 4375, 804, 25, 1469, -164, 30, 5087, -2280, -225, 6661, -3619, -70, 5618, -2723, 79, 5839, -2505, 79, 5696, -2826, -67, 6424, -3421, -69, 5974, -2268, 128, 7276, -3502, -279, 4571, -716, -47, 5498, -1461, -119, 7888, -3340, -304, 8470, -2855, -48, 7926, -3392, 170, 8236, -3487, -200, 8440, -3406, 274, 8589, -3261, -116, 7241, -3109, 45, 7321, -3308, -283, 8459, -3363, 309], cafe: [910, 5322, 348, 5135, 207, 4839, 159, 4737, -120, 3571, -665, 3304, -153, -6, -693, 2458, -1205, 2705, -99, 3916, 79, 2265, -697, 571, 336, 414, -29, 457, 523, 381, 1230, 278, 1030, 261, -831, 3619, -790, 3615, -1008, 3820, -825, 3812, -591, 1855, -589, 1805, 4456, 1234, 2987, 610, 3095, 632, 2191, 343, 7024, -1630, 6207, -2413, 7311, -1475, 5930, -1491, 5387, -1080, 5418, -412, 6254, -2494, 5206, -1366, 6145, -2360, 3723, -81, 7780, -947, 4603, 879, 6205, 891, 4861, 212, 5096, -636, 5495, -600, 5508, -529, 5883, -1701, 6179, -2421, 6537, -1816, 7714, -1437, 7720, -1370, 7862, -3113, 8817, -2478, 8750, -2531, 8563, -2469], seat: [4407, -1595, 5847, -1420], moto: [-788, 2700, -802, 2762], bike: [-1198, 3589, 4432, 752, 4252, 377, 8438, -2566], rec: [-305, 393, 8007, -3434], post: [-41, 54, -671, 3615, 5773, 558, 6074, -3109], gate: [3562, 258, 4287, 279, 6526, 589, 7668, -1616, 7736, -2287, 6914, -31, 7257, -3103] }, H2 = Math.PI / 2, GY = [0.3, 0.31, 0.33], PT = [[0.86, 0.22, 0.18], [0.94, 0.94, 0.92], [0.3, 0.47, 0.66], [0.66, 0.7, 0.72], [0.9, 0.76, 0.34]], SC = [[0.93, 0.91, 0.85], [0.78, 0.3, 0.25], [0.86, 0.8, 0.66], [0.42, 0.55, 0.47]], pc = (x, z) => PT[Math.floor(hsh(x, z) * 5) % 5];
      const rAt = (x, z, m) => { let b = null, bd = 1e9; const kx = Math.floor(x / RG), kz = Math.floor(z / RG); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of rGrid.get((kx + i) * 4096 + kz + j) || []) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < q[2] + m && d < bd) { bd = d; b = q; } } return b; };
      const okP = (x, z, r, st) => { if (vU(x, z) || dg(x, z) > 100 || !inB(x, z, 0) || clr(x, z) < r + 0.5 || overTun(x, z, 38) || inBld(x, z, r * 0.8) || inPool(x, z, r + 1) || excluded(x, z) || (!st && rAt(x, z, r * 0.7))) return false; const y = gv(x, z); if (y < 0.7) return false; for (const e of excl) { const dx = e.x - x; if (dx > 9 || dx < -9) continue; if (e.r && Math.hypot(dx, e.z - z) < e.r * 0.6 + r) return false; } for (const v of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) if (Math.abs(gv(x + v[0], z + v[1]) - y) > 0.5) return false; return true; };
      const put = (x, z, r, f) => { if (!okP(x, z, r)) return false; f(x, gv(x, z), z); excl.push({ x, z, r }); return true; };
      const scooter = (x, y, z, a, c) => { kq(DE.get(x, z), x, y, z, a, 0.92, 1.2, 11, c); kf(DL.get(x, z), x, y + 0.74, z, a, 0.9, 0.34, 12, c); }, table = (x, y, z, a, c) => { const g = scen.get(x, z); kf(DE.get(x, z), x, y + 0.74, z, a, 1, 1, 13, WH); cyl(g, x, y, z, 0.035, 2.2, 4, [0.85, 0.85, 0.83]); cone(g, x, y + 2.1, z, 1.45, 0.5, 8, c, mul(c, 1.08), 0); };
      const fences = (x, y, z, a) => { for (let k = 0; k < 4; k++) kq(DE.get(x, z), x - Math.sin(a) * (k - 1.5) * 0.17, y, z + Math.cos(a) * (k - 1.5) * 0.17, a, 1.1, 1.1, 30, WH); };
      const each = (l, f) => { for (let k = 0; k + 1 < l.length; k += 2) { const x = l[k] / 10, z = l[k + 1] / 10, n = nearest(x, z); f(x, z, n.i >= 0 ? Math.atan2(T.nz[n.i], T.nx[n.i]) + H2 : 0); } };
      each(OP.moto, (x, z, a) => { for (let j = -3; j < 4; j++) put(x + Math.cos(a) * j, z + Math.sin(a) * j, 0.45, (x, y, z) => scooter(x, y, z, a + H2 + 0.25, pc(x, z))); });
      each(OP.bike, (x, z, a) => { for (let j = -2; j < 3; j++) put(x + Math.cos(a) * j * 0.8, z + Math.sin(a) * j * 0.8, 0.36, (x, y, z) => kq(DE.get(x, z), x, y, z, a + H2, 0.9, 1.02, 24, pc(x, z))); });
      each(OP.rec, (x, z, a) => { for (let j = -1; j < 2; j++) put(x + Math.cos(a) * j * 1.6, z + Math.sin(a) * j * 1.6, 0.75, (x, y, z) => kb(DE.get(x, z), x, y, z, a, 1.3, 1.5, 1.15, 5, 32, [[0.45, 0.62, 0.42], [0.85, 0.76, 0.4], [0.5, 0.6, 0.72]][j + 1])); });
      each(OP.post, (x, z, a) => put(x, z, 0.5, (x, y, z) => kb(DE.get(x, z), x, y, z, a, 0.5, 1.15, 0.42, 5, 26, [1, 0.86, 0.4])));
      each(OP.gate, (x, z, a) => put(x, z, 0.6, (x, y, z) => { const g = scen.get(x, z), c = Math.cos(a), s = Math.sin(a); box(g, x, y, z, 0.34, 1.05, 0.34, a, [0.9, 0.9, 0.88]); for (let j = 0; j < 4; j++) bar(g, [x + c * (0.2 + j * 0.8), y + 0.95, z + s * (0.2 + j * 0.8)], [x + c * (1 + j * 0.8), y + 0.95, z + s * (1 + j * 0.8)], 0.045, j % 2 ? [0.93, 0.93, 0.9] : [0.85, 0.2, 0.16]); }));
      each(OP.cafe.concat(OP.seat), (cx, cz) => { const col = SC[Math.floor(hsh(cx, cz) * 4) % 4], n = 2 + Math.floor(hsh(cz, cx) * 3); let m = 0; for (let r = 2; r < 14 && m < n; r += 1.5) for (let j = 0; j < 12 && m < n; j++) { const a = j * TAU / 12 + r; if (put(cx + Math.cos(a) * r, cz + Math.sin(a) * r, 1.25, (x, y, z) => table(x, y, z, a, col))) m++; } });
      const sy = (x, z, c, s) => Math.max(gmAt(x, z).y, gmAt(x + c * 1.5, z + s * 1.5).y, gmAt(x - c * 1.5, z - s * 1.5).y) + 0.17;
      for (let k = 0; k + 2 < OP.zeb.length; k += 3) { const x = OP.zeb[k] / 10, z = OP.zeb[k + 1] / 10, a = OP.zeb[k + 2] / 100, c = Math.cos(a), s = Math.sin(a), r = rAt(x, z, 0); if (!r || clr(x, z) < 1.5 || overTun(x, z, 38) || !inB(x, z, 2)) continue; const w = (r[2] - 1) * 2, m = Math.max(1, Math.round(w / 4)); for (let j = 0; j < m; j++) { const o = (j + 0.5 - m / 2) * w / m, h = w / m / 2, q = (p, t) => { const px = x - s * (o + p) + c * t, pz = z + c * (o + p) + s * t; return [px, sy(px, pz, c, s), pz]; }; DL.get(x, z).quadUp(q(-h, -1.5), q(h, -1.5), q(h, 1.5), q(-h, 1.5), [WH, WH, WH, WH], K(19, 0)); } }
      // pasovi po ~44 m ob progi, v vsakem ena vrsta večjih predmetov: žive meje s klopmi, avtomobili, šotori za pregrado, dostava (ocena, kaj stoji na ploščadi med dirko)
      // barve avtov ostanejo zunaj odtenkov, ki jih letni časi berejo kot rastje (zelen kombi je bil zato lisast)
      const CR = [[0.94, 0.94, 0.92], [0.7, 0.72, 0.75], [0.76, 0.2, 0.17], [0.94, 0.94, 0.92], [0.24, 0.42, 0.7], [0.55, 0.58, 0.63], [0.84, 0.79, 0.7]], car = (x, y, z, a) => World.api.parkedCar(scen.get(x, z), x, y, z, a, CR[Math.floor(hsh(z, x) * 7) % 7], Math.floor(hsh(x, z + 3) * 5) % 5, clr(x, z) > 9);
      // šotori treh vrst (ocena): paviljon s konico (odprt ali z dvema zaprtima stranicama), dolg šotor z dvokapno streho in progasta tenda; barva zavese je ista v vsem pasu
      const VS = [[0.86, 0.87, 0.88], [0.5, 0.62, 0.76], [0.84, 0.72, 0.52], [0.76, 0.4, 0.36]], TW = [0.95, 0.95, 0.93], TS = [0.87, 0.88, 0.88], TP = [0.78, 0.79, 0.8];
      const tq = (x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return (p, h, r) => [x + c * p - s * r, y + h, z + s * p + c * r]; }, wall = (g, q, p0, r0, p1, r1, h, c) => { const m = q((p0 + p1) / 2, h / 2, (r0 + r1) / 2), n = [r1 - r0, p0 - p1], l = Math.hypot(n[0], n[1]); for (const w of [-1, 1]) { const o = q((p0 + p1) / 2 + n[0] / l * w, h / 2, (r0 + r1) / 2 + n[1] / l * w); g.quadO(q(p0, 0.05, r0), q(p1, 0.05, r1), q(p1, h, r1), q(p0, h, r0), w < 0 ? c : mul(c, 0.8), o); } return m; };
      const drog = (x, y, z, a, h) => kq(DE.get(x, z), x, y, z, a + 0.8, 0.12, h, 5, TP);   // drog šotora: ena ploskev poševno na cesto (varčno z oglišči)
      const tent = (x, y, z, a, V, zap) => { nizke.push([x, y + 2, z, 1]); const g = scen.get(x, z), q = tq(x, y, z, a), inn = [x, y + 1.5, z], C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let j = 0; j < 4; j++) { const [p0, r0] = C4[j], [p1, r1] = C4[(j + 1) % 4], e = 2.2, m = 0.95, W = j % 2 ? TS : TW; g.quadO(q(p0 * e, 2.15, r0 * e), q(p1 * e, 2.15, r1 * e), q(p1 * e, 2.5, r1 * e), q(p0 * e, 2.5, r0 * e), V, inn); g.quadO(q(p0 * e, 2.5, r0 * e), q(p1 * e, 2.5, r1 * e), q(p1 * m, 3.25, r1 * m), q(p0 * m, 3.25, r0 * m), W, inn); g.triO(q(p0 * m, 3.25, r0 * m), q(p1 * m, 3.25, r1 * m), q(0, 4.7, 0), W, inn); drog(...q(p0 * 2.1, 0, r0 * 2.1), a, 2.2);
          if (zap && (j === 1 || j === 0)) wall(g, q, p0 * 2.1, r0 * 2.1, p1 * 2.1, r1 * 2.1, 2.2, TW); } };
      const dolg = (x, y, z, a, V) => { const g = scen.get(x, z), q = tq(x, y, z, a), hl = 4.9, hw = 2.3, inn = [x, y + 1.5, z]; for (const w of [-1, 1]) { nizke.push([...q(w * 2.4, 2, 0), 1]);
          for (let k = 0; k < 3; k++) { const p0 = lerp(-hl, hl, k / 3), p1 = lerp(-hl, hl, (k + 1) / 3), W = mul(w < 0 ? TS : TW, k === 1 ? 0.96 : 1); g.quadO(q(p0, 2.45, w * hw), q(p1, 2.45, w * hw), q(p1, 3.75, 0), q(p0, 3.75, 0), W, inn); }
          g.quadO(q(-hl, 2.15, w * hw), q(hl, 2.15, w * hw), q(hl, 2.45, w * hw), q(-hl, 2.45, w * hw), V, inn); g.triO(q(w * hl, 2.45, -hw), q(w * hl, 2.45, hw), q(w * hl, 3.75, 0), mul(V, 0.96), inn); g.quadO(q(w * hl, 2.15, -hw), q(w * hl, 2.15, hw), q(w * hl, 2.45, hw), q(w * hl, 2.45, -hw), V, inn);
          for (let k = 0; k < 4; k++) drog(...q(lerp(-hl + 0.1, hl - 0.1, k / 3), 0, w * (hw - 0.1)), a, 2.2); }
        wall(g, q, -hl + 0.1, hw - 0.12, hl - 0.1, hw - 0.12, 2.2, TW); wall(g, q, -hl + 0.1, -hw + 0.1, -hl + 0.1, hw - 0.1, 2.2, TW); for (const w of [-3, 3]) excl.push({ x: q(w, 0, 0)[0], z: q(w, 0, 0)[2], r: 3.01 }); };
      const tenda = (x, y, z, a, V) => { nizke.push([x, y + 2, z, 1]); const g = scen.get(x, z), q = tq(x, y, z, a), inn = [x, y + 1, z]; for (let k = 0; k < 8; k++) { const p0 = lerp(-2.4, 2.4, k / 8), p1 = lerp(-2.4, 2.4, (k + 1) / 8), c = k % 2 ? V : TW; g.quadO(q(p0, 2.35, -1.9), q(p1, 2.35, -1.9), q(p1, 2.95, 1.9), q(p0, 2.95, 1.9), c, inn); g.quadO(q(p0, 2.05, -1.9), q(p1, 2.05, -1.9), q(p1, 2.35, -1.9), q(p0, 2.35, -1.9), c, inn); }
        for (const p of [-2.3, 2.3]) for (const r of [-1.8, 1.8]) drog(...q(p, 0, r), a, r < 0 ? 2.3 : 2.85); };
      // podlaga ploščadi po OSM (1 asfalt, 2 tlak) in obala: na asfaltu stoji oprema v vrstah in brez korit, ob morju palme s klopmi
      const PT1 = (D.paved || []).filter((v) => v[0] === 1).map((v) => { const o = v.slice(1).map((l) => { const m = []; for (let k = 0; k < l.length; k += 2) m.push([l[k] / 10, l[k + 1] / 10]); return m; }), xs = o[0].map((q) => q[0]), zs = o[0].map((q) => q[1]); return { o, b: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }; });
      const asT = (x, z) => PT1.some(({ o, b }) => x > b[0] && x < b[1] && z > b[2] && z < b[3] && o[0].length > 2 && inPoly(o[0], x, z) && !o.slice(1).some((h) => h.length > 2 && inPoly(h, x, z)));
      // palma v tlaku s kovinsko rešetko; najmanj 13 m od druge (tudi od palm in dreves ob ulici: polmer izključitve 2 ali 3)
      const PLM = [], drevo = (x, y, z, a) => { if (PLM.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13) || excl.some((q) => (q.r === 2 || q.r === 3) && Math.hypot(q.x - x, q.z - z) < 8)) return false; PLM.push([x, z]); kf(DL.get(x, z), x, y + 0.06, z, a, 0.8, 0.8, 0, WH); palm(scen.get(x, z), x, y, z, 6.5 + 2 * hsh(x, z)); return true; };
      // avtomobili na parkirnih mestih iz OpenStreetMap (črte mest D.bays): zasedenih ~70 % (ocena)
      { const L = []; for (let k = 0; k + 3 < D.bays.length; k += 4) L.push([D.bays[k] / 10, D.bays[k + 1] / 10, D.bays[k + 2] / 10, D.bays[k + 3] / 10]); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], x = (a[0] + a[2] + b[0] + b[2]) / 4, z = (a[1] + a[3] + b[1] + b[3]) / 4, d = Math.hypot(a[0] + a[2] - b[0] - b[2], a[1] + a[3] - b[1] - b[3]) / 2; if (d < 1.9 || d > 3.4) continue; const A = Math.atan2(a[3] - a[1], a[2] - a[0]), e = Math.abs(A - Math.atan2(b[3] - b[1], b[2] - b[0])) % Math.PI; if (Math.min(e, Math.PI - e) > 0.15 || hsh(x * 3, z) > 0.7) continue;
        const u = rAt(x, z, 0); if (okP(x, z, 1.35, 1)) { car(x, u ? sy(x, z, Math.cos(A), Math.sin(A)) - 0.05 : gy(x, z), z, A + (hsh(z, x) < 0.5 ? Math.PI : 0)); excl.push({ x, z, r: 1.5 }); } } }
      // skladišče na ploščadi (ocena): velik zabojnik, majhen z zaboji ob njem, odprt nadstrešek z zaboji ali zložene ograje in palete; barva po legi
      const sklad = (x, y, z, a) => { const g = DE.get(x, z), t = hsh(x, z), v = hsh(z * 1.3, x), c = Math.cos(a), s = Math.sin(a), q = (p, r) => [x + c * p - s * r, z + s * p + c * r], C = [[0.92, 0.93, 0.93], [0.62, 0.72, 0.82], [0.86, 0.5, 0.4], [0.86, 0.8, 0.66], [0.56, 0.68, 0.6]][Math.floor(v * 5) % 5];
        const zab = (p, r, n) => { const [X, Z] = q(p, r); for (let k = 0; k < n; k++) kb(g, X, y + k * 0.72, Z, a + (hsh(X, k + 1) - 0.5) * 0.08, 1.15 - k * 0.1, 0.72, 0.9 - k * 0.06, 18, 18, [1 - k * 0.05, 0.95 - k * 0.05, 0.86]); };
        if (t < 0.3) kb(g, x, y, z, a, 6, 2.5, 2.4, 5, 2, C);
        else if (t < 0.55) { const [X, Z] = q(-1.4, 0); kb(g, X, y, Z, a, 3, 2.3, 2.3, 5, 2, C); zab(1.1, 0.4, 2); zab(2.3, 0.2, 1); zab(1.3, -0.7, 1); }
        else if (t < 0.8) { const h = scen.get(x, z), W = [0.95, 0.95, 0.93]; for (const p of [-2.6, 2.6]) for (const r of [-1.1, 1.1]) { const [X, Z] = q(p, r); box(h, X, y, Z, 0.09, 2.45, 0.09, a, [0.78, 0.79, 0.8], null, true); } box(h, x, y + 2.45, z, 5.5, 0.14, 2.6, a, W); box(h, x, y + 2.2, z, 5.56, 0.25, 2.66, a, mul(C, 0.95), null, true); zab(-1.8, 0, 2); zab(-0.5, 0.3, 1); zab(0.8, -0.1, 2); zab(2, 0.2, 1); }
        else { fences(...((p) => [p[0], y, p[1]])(q(-1.6, 0)), a); zab(0.6, 0.1, 1); zab(1.8, -0.1, 3); } };
      for (const sd of [-1, 1]) for (let zn = 0; zn * 44 < T.len - 20; zn++) { let th = hsh(zn * 7.3 + sd * 31, 5.7); const sh = (s) => s > P.ts0 - 20 && s < P.ts1 + 20,
        bp = zn > 68 && zn < 73;   // ob predzadnjem ovinku (2888–3059 m) parkirišča ni: v OSM je tam trg za pešce, parkirišči sta samo pod zemljo
        const row = (o, st, r, hl, f, trd) => { for (let s = zn * 44 + 2, k = 0; s < zn * 44 + 41; s += st, k++) { if (sh(s)) continue; const i = T.idx(s), e = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + o), x = T.px[i] + T.nx[i] * e, z = T.pz[i] + T.nz[i] * e, a = Math.atan2(T.nz[i], T.nx[i]) + H2, c = Math.cos(a) * hl, n = Math.sin(a) * hl; if (trd && trata(x, z)) { if (k % 3 === 1) put(x, z, 1.5, (x, y, z) => greda(x, y, z, a)); continue; } if (hl && !(okP(x + c, z + n, 0.5) && okP(x - c, z - n, 0.5))) continue; put(x, z, r, (x, y, z) => f(x, y, z, a, k)); } };
        const hedge = (l) => (x, y, z, a, k) => k % 4 === 2 ? bench(x, y, z, sd > 0 ? a : a + Math.PI) : kb(DE.get(x, z), x, y, z, a, l, 0.95, 1.1, 31, 31, WH);
        const at = (s, o) => { const i = T.idx(s), e = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + o); return [T.px[i] + T.nx[i] * e, T.pz[i] + T.nz[i] * e]; }, V = VS[Math.floor(hsh(zn * 3.7, sd * 5 + 9) * 4) % 4], tv = Math.floor(hsh(zn * 1.9 + 3, sd * 17) * 3) % 3, F = sd > 0 ? 0 : Math.PI;
        // na asfaltu ni živih mej: tam so parkirana vozila
        if (th < 0.3 && [8, 15, 22, 29, 36].filter((q) => asT(...at(zn * 44 + q, 8.2))).length > 2) th = 0.4;
        const pav1 = (x, y, z, a, k) => tent(x, y, z, a + F, V, k % 3 === 1), dol1 = (x, y, z, a) => dolg(x, y, z, a + F, V), ten1 = (x, y, z, a) => tenda(x, y, z, a + F, V);
        if (th < 0.3) { row(5.2, 4.4, 1.7, 1.4, hedge(3.7)); row(11.5, 11, 1.3, 0, (x, y, z) => palm(scen.get(x, z), x, y, z, 6.5 + 2.5 * hsh(x, z))); row(14, 5.5, 1.7, 1.4, hedge(3.7)); }
        else if (th < 0.52) { const park = (o2) => (x, y, z, a, k) => { const as = asT(x, z), S = Math.sin(a), C = Math.cos(a); if (o2 && !as) return; if (k % 6 === 3 && !as && drevo(x, y, z, a)) return; if (bp || !(okP(x - S * 1.9, z + C * 1.9, 0.4) && okP(x + S * 1.9, z - C * 1.9, 0.4))) return;
            if (as) for (const w of [-1.375, 1.375]) { const p = (u, v) => { const X = x + C * u - S * v, Z = z + S * u + C * v; return [X, gv(X, Z) + 0.11, Z]; }; far.get(x, z).quadUp(p(w - 0.06, -2.4), p(w + 0.06, -2.4), p(w + 0.06, 2.4), p(w - 0.06, 2.4), Array(4).fill([0.9, 0.9, 0.88])); }
            if (hsh(x, z * 2) > (o2 ? 0.55 : 0.35)) car(x, y, z, a + H2); }; row(8.2, 2.75, 1.6, 0, park(0), 1); row(18.6, 2.75, 1.6, 0, park(1), 1); }
        else if (th < 0.76) { row(4.4, 2.25, 0.45, 0, (x, y, z, a) => kq(DE.get(x, z), x, y, z, a, 1.12, 1.1, 30, WH), 1); if (tv === 1) row(8.6, 10.4, 2.3, 4.6, dol1, 1); row(8.6, 5.1, 2.3, 1.7, tv === 2 ? ten1 : pav1, 1); if (tv !== 1) row(14.5, 10.4, 2.3, 4.6, dol1, 1); row(14.5, 5.1, 2.3, 1.7, tv === 1 ? ten1 : pav1, 1); }
        else { row(7.4, 7.4, 2.2, 2.4, (x, y, z, a, k) => { if (k % 3 === 1) bp || World.api.parkedCar(scen.get(x, z), x, y, z, a, CR[0], 4); else sklad(x, y, z, a); }, 1); row(5, 5.5, 1.2, 0, (x, y, z, a, k) => k % 4 === 1 ? fences(x, y, z, a) : asT(x, z) || planter(x, y, z, a, hsh(x, z))); }
        row(4.3, 7.3, 1, 0, (x, y, z, a, k) => asT(x, z) ? k % 4 === 1 && fences(x, y, z, a) : k % 3 === 2 ? bench(x, y, z, a + F) : planter(x, y, z, a, hsh(x, z)));
        // ožji kosi tam, kjer šotor, vozilo ali zabojnik ne gre, v ravnih vrstah: ob morju palme, klopi proti vodi in stojala za kolesa (zvite vrvi samo ob robu obale), na asfaltu vrste skuterjev, na tlaku korita (ocena)
        for (const [o, st] of [[7.6, 5.5], [11.8, 5.5], [16.2, 5.5]]) row(o, st, 1.1, 0, (x, y, z, a, k) => { const g = DE.get(x, z), C = Math.cos(a), S = Math.sin(a), mo = (d) => inSea(x + S * sd * d, z - C * sd * d);
          if (mo(15)) { if (mo(4) && k % 4 === 1) { kf(DL.get(x, z), x, y + 0.06, z, a, 0.55, 0.55, 14, VRV); return; } if (o > 12 && !mo(6)) return; if (k % 2 === 0 && drevo(x, y, z, a)) return; if (k % 8 === 5) for (const q of [-0.8, 0, 0.8]) kq(g, x + C * q, y, z + S * q, a + H2, 0.9, 1.1, 24, WH); else if (k % 2) bench(x, y, z, a + F + Math.PI); }
          else if (asT(x, z)) { if (o < 12 && k % 4 === 2 && !bp && hsh(zn, o) < 0.6) for (let q = -2; q < 3; q++) { const X = x + C * q * 0.95, Z = z + S * q * 0.95; if (okP(X, Z, 0.4)) scooter(X, gv(X, Z), Z, a + H2, pc(X, Z)); } }
          else if (k % 2 === 0) planter(x, y, z, a, hsh(x, z)); }, 1); }
      // grmičevje na strmih travnatih pobočjih ob progi (ocena; svoje zaporedje naključnih števil)
      { const RG = rng(6151); let m = 0; for (let i = 0; i < T.N && m < 170; i += 3) for (const sd of [-1, 1]) for (const o of [3.4, 7, 11, 16, 22, 29, 37]) { const u = RG(), w = RG(), v = RG(), e = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + o + u * 3.5), x = T.px[i] + T.nx[i] * e + (w - 0.5) * 4, z = T.pz[i] + T.nz[i] * e + (v - 0.5) * 4;
        if (u + w > 1.1 || avK(x, z) || vU(x, z) || !trata(x, z) || clr(x, z) < 2.4 || overTun(x, z, 12) || !inB(x, z, 0) || inBld(x, z, 1) || excluded(x, z) || rAt(x, z, 1)) continue; const y = gy(x, z); let d = 0; for (const [a, b] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) d = Math.max(d, Math.abs(gy(x + a, z + b) - y)); if (d < 0.35 || d > 2.6) continue;
        const r = 0.55 + 0.75 * v, c = vary([0.66, 0.8, 0.5], RG, 0.2); m++; ico(scen.get(x, z), x, y + r * 0.25, z, r * 0.7, 0.8, mul(c, 0.24), () => 0.5, 0); clump(x, y, z, r * 1.6, x, y + r * 0.5, z, r * 1.25, 0.75, 5, c, w * TAU, true); } }
      // rastje na otočkih ribnika v vrtovih (ocena)
      if (ribY !== null) { const RG = rng(4410); for (const [x, z, r] of [[556, -220.3, 0.75], [557.4, -220.6, 0.9], [557.3, -225, 0.8], [558.7, -226.2, 1.15], [561.1, -226.2, 1], [559.7, -224.5, 0.85]]) { const y = ribY + 0.5, c = vary([0.62, 0.84, 0.46], RG, 0.2); ico(scen.get(x, z), x, y + r * 0.25, z, r * 0.7, 0.8, mul(c, 0.24), () => 0.5, 0); clump(x, y, z, r * 1.6, x, y + r * 0.5, z, r * 1.25, 0.75, 5, c, RG() * TAU, true); } }
      // nizko grmičevje v razpokah strmih skalnih brežin ob progi (ocena po naklonu tal)
      { const RG = rng(9137); let m = 0; for (let i = 0; i < T.N && m < 240; i += 2) for (const sd of [-1, 1]) for (const o of [2.5, 5, 8, 11.5, 15.5, 20]) { const u = RG(), w = RG(), v = RG(), e = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + o + u * 3), x = T.px[i] + T.nx[i] * e + (w - 0.5) * 3, z = T.pz[i] + T.nz[i] * e + (v - 0.5) * 3;
        if (u + w > 0.95 || avK(x, z) || vU(x, z) || clr(x, z) < 2.3 || overTun(x, z, 12) || !inB(x, z, 0) || inBld(x, z, 1) || excluded(x, z) || rAt(x, z, 1)) continue; const t = Math.hypot(gp(x + 1, z) - gp(x - 1, z), gp(x, z + 1) - gp(x, z - 1)) / 2; if (t < 0.8 || t > 7 || [[9, 0], [-9, 0], [0, 9], [0, -9]].some(([a, b]) => inSea(x + a, z + b))) continue;
        const y = gp(x, z), r = 0.4 + 0.5 * v, c = vary([0.62, 0.74, 0.48], RG, 0.22); m++; clump(x, y - r * 0.3, z, r * 1.6, x, y + r * 0.25, z, r * 1.3, 0.7, 4, c, w * TAU, true); } }
      // rob obale: priveznice, lestve, priključki, obroči, vrvi (ocena); potek obale in lega čolnov iz podatkov proge
      const SE = P.sea, sb = P.sb, eB = (q) => q[0] < sb[0] + 0.5 || q[0] > sb[2] - 0.5 || q[1] < sb[1] + 0.5 || q[1] > sb[3] - 0.5, QE = []; let run = 0;
      for (let e = 0; e < SE.length; e++) { const a = SE[e], b = SE[(e + 1) % SE.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.2 || (eB(a) && eB(b))) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let nx = -uz, nz = ux; if (inSea((a[0] + b[0]) / 2 + nx * 2.5, (a[1] + b[1]) / 2 + nz * 2.5)) { nx = -nx; nz = -nz; }
        const yq = (t) => Math.max(1.4, gv(a[0] + ux * t + nx * 1.2, a[1] + uz * t + nz * 1.2) - 0.05) + 0.05; QE.push([a[0] - nx * 1.6, a[1] - nz * 1.6, b[0] - nx * 1.6, b[1] - nz * 1.6, (yq(0) + yq(L)) / 2 + 0.34]);
        for (let t = Math.ceil(run / 4) * 4 - run; t < L; t += 4) { const k = Math.round((run + t) / 4), p = (d) => [a[0] + ux * t + nx * d, a[1] + uz * t + nz * d], q = p(-0.7), y = yq(t), w = Math.atan2(uz, ux); if (dg(q[0], q[1]) > 130 || clr(q[0], q[1]) < 0.9 || y > 4) continue; const g = scen.get(q[0], q[1]), h = DE.get(q[0], q[1]);
          if (k % 2 === 0) { cyl(g, q[0], y, q[1], 0.15, 0.42, 6, [0.26, 0.28, 0.31], null, 0.12); cyl(g, q[0], y + 0.4, q[1], 0.22, 0.12, 6, [0.32, 0.34, 0.37]); if (k % 6 === 0) { const r = p(0.3); kf(DL.get(r[0], r[1]), r[0], y + 0.07, r[1], w, 0.45, 0.45, 14, VRV); } }
          else if (k % 6 === 1) { const r = p(-1.64); kq(h, r[0], 0.1, r[1], w, 0.3, y + 0.5, 27, WH); }
          else if (k % 6 === 3) { const r = p(0.9); kb(h, r[0], y, r[1], w, 0.3, 1.05, 0.26, 5, 16, WH); nizke.push([r[0], y + 1, r[1]]); }
          else if (k % 12 === 5) { const r = p(0.9); cyl(g, r[0], y, r[1], 0.04, 1.5, 4, [0.85, 0.86, 0.86]); kq(h, r[0] - nx * 0.06, y + 0.8, r[1] - nz * 0.06, w, 0.38, 0.76, 15, WH); } } run += L; }
      for (const pr of D.piers) { const f = pr[1], y = (pr[0] === 1 ? 2.6 : 1.3) + 0.05; for (let k = 0; k < f.length; k += 2) QE.push([f[k] / 10, f[k + 1] / 10, f[(k + 2) % f.length] / 10, f[(k + 3) % f.length] / 10, y]); }
      const RO = [0.86, 0.84, 0.77]; for (let k = 0; k + 3 < BT.length; k += 4) { const x = BT[k] / 10, z = BT[k + 1] / 10, L = BT[k + 2] / 10, r = BT[k + 3] * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); if (L < 5 || dg(x, z) > 130 || !inSea(x, z)) continue; let b = null;
        for (const w of [-1, 1]) { const ex = x + c * w * L / 2, ez = z + s * w * L / 2; for (const q of QE) { const dx = q[2] - q[0], dz = q[3] - q[1], l = dx * dx + dz * dz; if (l < 1) continue; const t = clamp(((ex - q[0]) * dx + (ez - q[1]) * dz) / l, 0, 1), px = q[0] + dx * t, pz = q[1] + dz * t, d = Math.hypot(px - ex, pz - ez); if (d < 7 && (!b || d < b.d)) b = { d, w, ex, ez, x: px, z: pz, ux: dx / Math.sqrt(l), uz: dz / Math.sqrt(l), y: q[4] }; } }
        if (!b || b.d < 0.3) continue; const g = scen.get(x, z), by = 0.55 + L * 0.045, sg = b.uz * c - b.ux * s < 0 ? -1 : 1; for (const v of [-1, 1]) { const p = [b.ex - s * v * L * 0.1, by, b.ez + c * v * L * 0.1], e = [b.x + b.ux * sg * v * (0.6 + L * 0.07), b.y, b.z + b.uz * sg * v * (0.6 + L * 0.07)], m = [(p[0] + e[0]) / 2, Math.min(p[1], e[1]) - 0.1, (p[2] + e[2]) / 2]; bar(g, p, m, 0.022, RO); bar(g, m, e, 0.022, RO); }
        if (L > 13 && b.w < 0 && b.d > 0.8) { const dx = b.x - b.ex, dz = b.z - b.ez, l = Math.hypot(dx, dz), px = -dz / l * 0.35, pz = dx / l * 0.35; DL.get(x, z).quadUp([b.ex - px, by, b.ez - pz], [b.ex + px, by, b.ez + pz], [b.x + px, b.y + 0.03, b.z + pz], [b.x - px, b.y + 0.03, b.z - pz], [WH, WH, WH, WH], K(18)); } } }

    /* ---- predor: polne stene z vencem in lučmi (ne zbledijo); strop, pobočje čez cev, portala in stavbe nad cevjo zbledijo, ko je avto v predoru
            (Render: dyn.tunnel); neviden pokrov pod pobočjem meče senco, da cesta v cevi ni osončena ---- */
    let tema = null; const tunM = [];
    { const s0 = P.ts0, s1 = P.ts1, Lw = (k, o, yy) => [T.px[k] + T.nx[k] * o, yy, T.pz[k] + T.nz[k] * o], gc = [0.6, 0.62, 0.52], sc = [0.8, 0.76, 0.68];
      const wal = new GB(true), lit = new GB(), glo = new GB(true), shd = new GB(), dn = (q) => [q[0], q[1] - 0.5, q[2]];
      // stena predora: 60 × 6,4 m slike, luči pri vsakih 15 m, vse drugo med njimi (obloga v ploščah, dilatacije, kabelska polica, vrata zasilnega izhoda, omarice, prezračevalne rešetke; razpored in videz sta ocena, brez napisov)
      const sL0 = Math.ceil((s0 - 6) / 15) * 15 + 10, uv = (k, sg, h) => [(k * T.ds - sL0) / 60 + (sg > 0 ? 0.5 : 0), h / 6.4];
      const walT = (() => { const K = LOW ? 0.5 : 1, c = document.createElement('canvas'); c.width = 2048 * K; c.height = 256 * K; const g = c.getContext('2d'), Q = rng(6151), X = 2048 / 60, Y = 40; g.scale(K, K);
        const r = (x, h, w, d, f) => { g.fillStyle = f; g.fillRect(x * X, 256 - (h + d) * Y, w * X, d * Y); }, gy = (v, a) => 'rgba(' + v + ',' + v + ',' + (v - 5) + ',' + (a ?? 1) + ')';   // x, h: levi spodnji vogal v metrih
        r(0, 0, 60, 6.4, gy(140)); r(0, 0, 60, 1.1, gy(112)); r(0, 1.1, 60, 3.9, gy(204));
        for (let x = 0; x < 40; x++) for (let y = 0; y < 3; y++) { const v = Math.round(196 + Q() * 18 - (Q() < 0.07 ? 26 : 0)); r(x * 1.5, 1.1 + y * 1.3, 1.5, 1.3, gy(v)); r(x * 1.5, 1.1 + y * 1.3, 0.06, 1.3, gy(74)); r(x * 1.5 + 0.06, 1.1 + y * 1.3, 0.04, 1.3, gy(232, 0.6)); r(x * 1.5, 1.1 + y * 1.3, 1.5, 0.05, gy(84)); }
        for (let q = 0; q < 240; q++) { const x = Q() * 60, h = 1.1 + Q() * 3.9, l = 0.4 + Q() * 1.8; r(x, Math.max(1.1, h - l), 0.05 + Q() * 0.16, Math.min(l, h - 1.1), 'rgba(58,52,44,' + (0.05 + Q() * 0.13) + ')'); }   // curki
        { const k = g.createLinearGradient(0, 256 - 2.6 * Y, 0, 256 - 1.1 * Y); k.addColorStop(0, 'rgba(48,44,38,0)'); k.addColorStop(1, 'rgba(48,44,38,0.42)'); g.fillStyle = k; g.fillRect(0, 256 - 2.6 * Y, 2048, 1.5 * Y); }   // saje proti tlom
        r(0, 0.94, 60, 0.13, gy(214)); for (let q = 0; q < 90; q++) r(Q() * 60, 0.15 + Q() * 0.7, 0.3 + Q() * 2.2, 0.04, Q() < 0.5 ? gy(60, 0.5) : gy(168, 0.4));   // odbojni pas in praske
        r(0, 5.0, 60, 0.07, gy(60)); r(0, 5.78, 60, 0.2, gy(66)); r(0, 5.96, 60, 0.05, gy(196)); for (let x = 0; x < 60; x += 1.5) r(x + 0.7, 5.62, 0.09, 0.42, gy(88)); r(0, 6.2, 60, 0.2, gy(128));   // kabelska polica z nosilci, venec
        for (let l = 0; l < 4; l++) { const x = l * 15; r(x + 3.7, 1.1, 0.16, 5.1, gy(46)); r(x + 3.86, 1.1, 0.05, 5.1, gy(226, 0.7)); r(x + 3.5, 1.1, 0.55, 2.2 + Q() * 1.4, 'rgba(70,62,50,0.22)'); r(x - 0.2, 5.0, 0.4, 0.8, gy(76)); if (!l) r(59.8, 5.0, 0.2, 0.8, gy(76)); }   // dilatacije, omarice pri lučeh
        const rs = (x, h, w, d) => { r(x - 0.08, h - 0.08, w + 0.16, d + 0.16, gy(96)); r(x, h, w, d, gy(38)); for (let y = 0; y < d - 0.05; y += 0.14) r(x, h + y, w, 0.05, gy(128)); };   // rešetka
        rs(6.3, 3.5, 2.5, 1.05); rs(36.3, 3.5, 2.5, 1.05); rs(51.2, 1.5, 1.2, 0.8);
        r(21.3, 1.1, 2.4, 2.75, 'rgb(38,92,66)'); r(21.45, 1.1, 2.1, 2.6, 'rgb(52,116,84)'); r(21.85, 1.1, 1.3, 2.2, gy(54)); r(21.92, 1.1, 1.16, 2.13, 'rgb(152,158,156)'); r(22.02, 2.45, 0.96, 0.5, 'rgb(74,92,98)'); r(22.0, 2.0, 1.0, 0.08, gy(48)); r(21.92, 1.1, 1.16, 0.28, gy(116));   // vrata zasilnega izhoda
        r(43.0, 1.35, 1.05, 1.5, gy(66)); r(43.07, 1.42, 0.91, 1.36, 'rgb(212,122,42)'); r(43.2, 2.2, 0.65, 0.42, 'rgb(232,228,216)'); r(43.2, 1.6, 0.65, 0.4, 'rgb(150,84,30)');   // omarica za klic v sili
        r(53.4, 1.35, 1.0, 1.05, gy(60)); r(53.47, 1.42, 0.86, 0.91, 'rgb(168,42,34)'); r(53.58, 1.54, 0.64, 0.66, 'rgb(132,30,26)'); r(53.8, 0.4, 0.14, 1.0, 'rgb(140,36,30)');   // hidrant
        const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = tex.facade.anisotropy; t.colorSpace = tex.facade.colorSpace; out.ownTex.push(t); return t; })();
      // pobočje nad cevjo: teren po javnem višinskem modelu na 6 m, nad cevjo vsaj 7,2 m nad cesto; na vsaki strani sega največ 34 m in se konča pred ograjo drugega dela proge
      const NT = 6, reach = (k, sg, o) => { let e = 34; for (let d = 6; d <= 36; d += 2) { const q = Lw(k, o + sg * d, 0), n = nearest(q[0], q[2]); if (n.i < 0) continue; const u = n.i * T.ds; if ((u < s0 - 25 || u > s1 + 25) && Math.abs(n.lat) < n.bar + 11) { e = d - 5; break; } } return Math.max(2, e); };
      const RL = new Map(), rch = (k, sg, o) => { const key = k * 2 + (sg > 0 ? 1 : 0); let v = RL.get(key); if (v === undefined) RL.set(key, v = reach(k, sg, o)); return v; };
      const sm = (k, sg, o) => { let m = 99; for (let q = -8; q <= 8; q += 2) { const i = T.idx(k * T.ds + q), oo = sg * ((sg < 0 ? T.bl[i] : T.br[i]) + 1.6); m = Math.min(m, rch(i, sg, oo)); } return m; };
      // rob pobočja zglajen vzdolž proge (povprečje najmanjših dosegov okoli mesta, nikoli čez doseg): senca pokrova ni nazobčana
      const SL = new Map(), sm1 = (k, sg, o) => { const key = k * 2 + (sg > 0 ? 1 : 0); let v = SL.get(key); if (v === undefined) SL.set(key, v = sm(k, sg, o)); return v; };
      const sme = (k, sg, o) => { let a = 0; for (let q = -8; q <= 8; q += 2) a += sm1(T.idx(k * T.ds + q), sg, o); return a / 9; };
      const prof = (k) => { const y = HYi(k), oL = -(T.bl[k] + 1.6), oR = T.br[k] + 1.6, eL = sme(k, -1, oL), eR = sme(k, 1, oR), top = [];
        const pt = (o, d, e) => { const q = Lw(k, o, 0), g = inSea(q[0], q[2]) ? 1.4 : Math.max(gH(q[0], q[2]), gmAt(q[0], q[2]).y); q[1] = Math.max(g + 0.1, lerp(y + 7.2, g + 0.1, sstep(3, Math.max(4, e), d))); return q; };
        for (let q = NT; q >= 0; q--) top.push(pt(oL - eL * q / NT, eL * q / NT, eL)); for (let q = 0; q <= NT; q++) top.push(pt(oR + eR * q / NT, eR * q / NT, eR));
        return { y, oL, oR, top }; };
      const gc1 = (x, z) => { const c = lcAt(x, z); return c === 1 || c === 2 ? [0.3, 0.35, 0.22] : c === 4 ? [0.6, 0.56, 0.5] : [0.5, 0.49, 0.465]; };
      const gcAt = (q) => { const m = [0, 0, 0]; for (const [u, v] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const c = gc1(q[0] + u, q[2] + v); for (let e = 0; e < 3; e++) m[e] += c[e] / 5; } return m; };   // mehek prehod med travo in tlakom
      let pv = null;
      for (let s = s0; s < s1 + 0.01; s += 2) { const i = T.idx(s), j = T.idx(s + 2), y = HYi(i), yj = HYi(j), last = s + 2 > s1;
        const cu = prof(i); cu.col = cu.top.map(gcAt);
        if (!last) { const oL = -(T.bl[i] + 0.6), oR = T.br[i] + 0.6, oLj = -(T.bl[j] + 0.6), oRj = T.br[j] + 0.6, nj = prof(j);
          for (const [o, oj, sg, q] of [[oL, oLj, -1, NT], [oR, oRj, 1, NT + 1]]) { const ins = Lw(i, o + sg * 3, y + 3), cp = [1, 1, 1];
            wal.quadO(Lw(i, o, y), Lw(j, oj, yj), Lw(j, oj, yj + 6.4), Lw(i, o, y + 6.4), [1, 1, 1], ins, [uv(i, sg, 0), uv(j, sg, 0), uv(j, sg, 6.4), uv(i, sg, 6.4)]);   // stena s sliko
            wal.quadUp(Lw(i, o, y + 6.4), Lw(j, oj, yj + 6.4), Lw(j, oj + sg, yj + 6.4), Lw(i, o + sg, y + 6.4), [cp, cp, cp, cp], [uv(i, sg, 6.3), uv(j, sg, 6.3), uv(j, sg, 6.33), uv(i, sg, 6.33)]);   // prerez stene (viden, ko pokrov zbledi)
            shd.quadO(Lw(i, o, y + 6.4), Lw(j, oj, yj + 6.4), dn(nj.top[q]), dn(cu.top[q]), gc, ins); }
          tun.quadO(Lw(i, oL, y + 6.4), Lw(j, oLj, yj + 6.4), Lw(j, oRj, yj + 6.4), Lw(i, oR, y + 6.4), [0.55, 0.55, 0.53], Lw(i, 0, y + 9)); }   // strop gleda navzdol
        if (pv) for (let q = 0; q <= 2 * NT; q++) { { const mc = [0.5, 0.5, 0.48], cs = q === NT ? [mc, mc, mc, mc] : [pv.col[q], cu.col[q], cu.col[q + 1], pv.col[q + 1]]; tun.quadO(pv.top[q], cu.top[q], cu.top[q + 1], pv.top[q + 1], mc, [T.px[i], y - 30, T.pz[i]], undefined, cs); }
          shd.quadO(dn(pv.top[q]), dn(cu.top[q]), dn(cu.top[q + 1]), dn(pv.top[q + 1]), gc, [T.px[i], y - 30, T.pz[i]]); }
        if (!pv || last) { const dir = pv ? 1 : -1, ins = Lw(i, 0, y + 3); ins[0] -= Math.cos(T.hd[i]) * dir * 6; ins[2] -= Math.sin(T.hd[i]) * dir * 6;   // portal: čelna stena med pobočjem in odprtino
          for (let q = 0; q <= 2 * NT; q++) { const a = cu.top[q], b = cu.top[q + 1], ya = q === NT ? y + 6.4 : Math.min(a[1], gH(a[0], a[2]) - 0.5), yb = q === NT ? y + 6.4 : Math.min(b[1], gH(b[0], b[2]) - 0.5);
            tun.quadO(a, b, [b[0], q === NT - 1 ? Math.min(yb, y - 0.5) : yb, b[2]], [a[0], q === NT + 1 ? Math.min(ya, y - 0.5) : ya, a[2]], sc, ins); } }
        pv = cu; }
      // luči: svetilna telesa na obeh stenah na 15 m (vsaka druga nad liso nočne razsvetljave, Render: floodlights na 30 m), sij po steni pod njimi
      for (let s = sL0; s < s1 - 4; s += 15) { const L = [-3, -1, 1, 3].map((u) => T.idx(s + u)), W = [-7, -4, -1, 1, 4, 7].map((u) => T.idx(s + u)), wk = [0, 0.55, 1, 1, 0.55, 0];
        for (const sg of [-1, 1]) { const O = (k, e) => sg * ((sg < 0 ? T.bl[k] : T.br[k]) + 0.6 - e), ins = Lw(L[1], O(L[1], -3), HYi(L[1]) + 3), lc = [1, 0.93, 0.72];
          for (let q = 0; q < 3; q++) { const a = L[q], b = L[q + 1];
            lit.quadO(Lw(a, O(a, 0.14), HYi(a) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.6), Lw(a, O(a, 0.14), HYi(a) + 5.6), lc, ins);
            lit.quadO(Lw(a, O(a, 0.14), HYi(a) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.25), Lw(b, O(b, 0), HYi(b) + 5.25), Lw(a, O(a, 0), HYi(a) + 5.25), lc, Lw(a, O(a, 0.07), HYi(a) + 6)); }
          for (let q = 0; q < 5; q++) { const a = W[q], b = W[q + 1], ca = [0.5 * wk[q], 0.42 * wk[q], 0.24 * wk[q]], cb = [0.5 * wk[q + 1], 0.42 * wk[q + 1], 0.24 * wk[q + 1]], z0 = [0, 0, 0];
            glo.quadO(Lw(a, O(a, 0.05), HYi(a) + 0.6), Lw(b, O(b, 0.05), HYi(b) + 0.6), Lw(b, O(b, 0.05), HYi(b) + 5.2), Lw(a, O(a, 0.05), HYi(a) + 5.2), z0, ins, [uv(a, sg, 0.6), uv(b, sg, 0.6), uv(b, sg, 5.2), uv(a, sg, 5.2)], [z0, z0, cb, ca]);
            glo.quadO(Lw(a, O(a, 0.05), HYi(a) + 5.2), Lw(b, O(b, 0.05), HYi(b) + 5.2), Lw(b, O(b, 0.05), HYi(b) + 6.4), Lw(a, O(a, 0.05), HYi(a) + 6.4), z0, ins, [uv(a, sg, 5.2), uv(b, sg, 5.2), uv(b, sg, 6.4), uv(a, sg, 6.4)], [ca, cb, z0, z0]); }
 } }
      // svetleči zeleni znak nad vrati zasilnega izhoda (na 60 m, izmenično levo in desno), brez napisa
      for (const [sg, e] of [[-1, 22.5], [1, 52.5]]) for (let s = sL0 + e - 60; s < s1 - 3; s += 60) if (s > s0 + 3) { const O = (k, w) => sg * ((sg < 0 ? T.bl[k] : T.br[k]) + 0.6 - w), k = T.idx(s), hx = Math.cos(T.hd[k]), hz = Math.sin(T.hd[k]), ins = Lw(k, 0, HYi(k) + 3.2);
        const q = (u0, u1, h0, h1, w, c) => { const c0 = Lw(k, O(k, w), HYi(k)), f = (u, h) => [c0[0] + hx * u, c0[1] + h, c0[2] + hz * u]; lit.quadO(f(u0, h0), f(u1, h0), f(u1, h1), f(u0, h1), c, ins); };
        q(-0.7, 0.7, 4.0, 4.6, 0.16, [0.12, 0.72, 0.4]); q(-0.45, 0.05, 4.1, 4.5, 0.18, [0.9, 1, 0.94]); q(0.2, 0.5, 4.22, 4.38, 0.18, [0.9, 1, 0.94]); }
      const add = (g, mat, cast, recv) => { const m = new THREE.Mesh(g.geometry(), mat); m.castShadow = cast; m.receiveShadow = recv; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return m; };
      const tm = add(tun, new THREE.MeshLambertMaterial({ vertexColors: true }), false, true), tw = add(wal, new THREE.MeshLambertMaterial({ vertexColors: true, map: walT }), true, true); tunM.push(tm.material, tw.material);
      add(lit, new THREE.MeshBasicMaterial({ vertexColors: true }), false, false);
      add(glo, new THREE.MeshBasicMaterial({ vertexColors: true, map: walT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), false, false);
      // senco pokrova meče ta plast (tudi, ko pokrov zbledi), zato je pokrov sam ne; v barvnem prehodu je nevidna, zato se tam ne riše
      const sh = add(shd, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), true, false); sh.onBeforeRender = () => sh.geometry.setDrawRange(0, 0); sh.onAfterRender = () => sh.geometry.setDrawRange(0, Infinity);
      // pobočje sega ~10 m čez ustje, kamera je za avtom: pokrov ostane zbledel do 26 m za ustjem (Render), odmev (Sfx: test z rezervo m) neha ob ustju
      out.dyn.tunnel = { mat: tm.material, s0, s1, min: 0, mesh: tm, test: (c, m) => !!c.q && c.q.s > s0 - (m ?? 30) && c.q.s < s1 + (m ?? 26) };
      // v predoru je zunaj cevi tema: ploskev v višini vrha sten pokrije obalo, morje in pobočje, ki bi se sicer videli skozi zbledeli pokrov; ob ustjih se mehko
      // konča. Leži tik pred kamero (globina), zato pokrije tudi vse višje, in se nikjer ne nariše dvakrat; vidna je toliko, kolikor je pokrov zbledel
      { const P = [], A = [], I = [], X = [s0, s0 + 4, s0 + 8]; for (let s = s0 + 14; s < s1 - 14; s += 6) X.push(s); X.push(s1 - 12, s1 - 6, s1);
        X.forEach((s, n) => { const k = T.idx(s), y = HYi(k) + 6.4, a = Math.min(1, (s - s0) / 8, (s1 - s) / 12);
          for (const sg of [-1, 1]) for (const w of [1, 130]) { const q = Lw(k, sg * ((sg < 0 ? T.bl[k] : T.br[k]) + 0.6 + w), y); P.push(q[0], q[1], q[2]); A.push(1, 1, 1, a); }
          if (n) for (const e of [0, 2]) { const u = n * 4 + e, v = u - 4; I.push(v, v + 1, u + 1, v, u + 1, u); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
        const m = new THREE.MeshBasicMaterial({ color: 0x07090c, vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, fog: false, depthFunc: THREE.LessDepth }), tm0 = new THREE.Mesh(g, m), prev = out.dyn.ext;
        m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z = -0.9999 * gl_Position.w;'); }; m.customProgramCacheKey = () => 'mc-tema';
        tm0.name = 'tema'; tm0.renderOrder = 20; tm0.visible = false; tm0.matrixAutoUpdate = false; tema = tm0;
        out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race); const a = 1 - tm.material.opacity; tm0.visible = a > 0.02; m.opacity = 0.9 * a; }; } }
    // nočna razsvetljava (Render: floodlights): sij na glavah teh svetilk namesto drogov igre; v predoru svetijo svetila na stenah
    out.floodMasts = tops; out.floodLook = { col: 0xffb469, glow: [1, 0.8, 0.52, 0.42], size: 4.2, w: 3.7, k: 0.85 };

    out.fogDecals = true;   // sence ob vznožju, obraba in sledi gum za koncem megle (tam so povsem v njeni barvi) se ne rišejo: world.js finish

    /* ---- površine: šum, karta stikov in senčilo tal (brez novih oglišč in klicev risanja) ---- */
    // NT: R veliki madeži, G srednji, B drobno zrno; VT: R, G naklon valov, B višina (oboje ponovljivo)
    const mkT = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g2 = c.getContext('2d'), im = g2.createImageData(n, n); f(im.data, n); g2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; out.ownTex.push(t); return t; };
    const NT = mkT(256, (d, n) => { const Rt = rng(8821), lat = (k) => { const a = new Float32Array(k * k); for (let q = 0; q < a.length; q++) a[q] = Rt(); return (i, j) => { const x = i / n * k, y = j / n * k, x0 = Math.floor(x), y0 = Math.floor(y); let u = x - x0, v = y - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X = x0 % k, Y = y0 % k, X1 = (X + 1) % k, Y1 = (Y + 1) % k; return lerp(lerp(a[Y * k + X], a[Y * k + X1], u), lerp(a[Y1 * k + X], a[Y1 * k + X1], u), v); }; };
      const a = [lat(5), lat(11), lat(23), lat(47)], b = [lat(16), lat(37), lat(73), lat(128)]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; d[o] = 255 * clamp((a[0](i, j) * 0.5 + a[1](i, j) * 0.27 + a[2](i, j) * 0.15 + a[3](i, j) * 0.08 - 0.5) * 1.7 + 0.5, 0, 1); d[o + 1] = 255 * clamp((b[0](i, j) * 0.42 + b[1](i, j) * 0.3 + b[2](i, j) * 0.18 + b[3](i, j) * 0.1 - 0.5) * 1.7 + 0.5, 0, 1); d[o + 2] = 255 * Rt(); d[o + 3] = 255; } });
    const VT = mkT(256, (d, n) => { const Rt = rng(6607), w = []; for (let q = 0; q < 34; q++) { const l = 3 + Rt() * 21, a = Rt() * TAU; const e = [Math.round(l * Math.cos(a)), Math.round(l * Math.sin(a)), Rt() * TAU, 1 / l, new Float64Array(n), new Float64Array(n)]; for (let k = 0; k < n; k++) { e[4][k] = Math.cos(k / n * TAU + e[2]); e[5][k] = Math.sin(k / n * TAU + e[2]); } w.push(e); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let gx = 0, gz = 0, h = 0; for (const q of w) { const k = (q[0] * i + q[1] * j) & n - 1, c = q[4][k] * q[3]; gx += q[0] * c; gz += q[1] * c; h += q[3] * q[5][k]; } const o = (j * n + i) * 4; d[o] = clamp(128 + gx * 14, 0, 255); d[o + 1] = clamp(128 + gz * 14, 0, 255); d[o + 2] = clamp(128 + h * 95, 0, 255); d[o + 3] = 255; } });
    // karta stikov čez območje proge: R mehka senca ob vznožju stavb in pod krošnjami, G svetloba uličnih svetilk
    const ST = (() => { const n = LOW ? 1024 : 1536, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), sx = n / (B.maxX - B.minX), sz = n / (B.maxZ - B.minZ), X = (x) => (x - B.minX) * sx, Z = (z) => (z - B.minZ) * sz, on = (x, z, m) => x > B.minX - m && x < B.maxX + m && z > B.minZ - m && z < B.maxZ + m;
      g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      const path = (pt) => { g.beginPath(); for (let k = 0; k < pt.length; k++) g[k ? 'lineTo' : 'moveTo'](X(pt[k][0]), Z(pt[k][1])); g.closePath(); };
      for (const q of polys) { if (!on(q.cx, q.cz, 60)) continue; const f = clamp(q.h / 14, 0.35, 1); path(q.pts); for (const [w, a] of [[11, 0.07], [7, 0.1], [4, 0.14], [2, 0.18]]) { g.lineWidth = w * sx; g.strokeStyle = 'rgba(255,0,0,' + (a * f).toFixed(3) + ')'; g.stroke(); }
        if (q.h > 6) for (const [w, a] of [[12, 0.07], [5, 0.1]]) { g.lineWidth = w * sx; g.strokeStyle = 'rgba(0,255,0,' + a + ')'; g.stroke(); } }   // (svetloba iz pritličij na pločnik; ocena)
      for (const [w, col] of [[13, '255,0,0,0.3'], [9, '0,255,0,0.2'], [5, '0,255,0,0.14']]) { g.beginPath(); for (const [x, z] of [[493, 46], [480, 48], [465, 49], [450, 49.5], [431, 49.5]]) g.lineTo(X(x), Z(z)); g.lineWidth = w * sx; g.strokeStyle = 'rgba(' + col + ')'; g.stroke(); }   // (prehod ulice pod stavbo za predorom: senca in luči pod stropom; ocena)
      const spot = (x, z, r, col, a) => { if (!on(x, z, r)) return; const k = g.createRadialGradient(0, 0, 0, 0, 0, 1); k.addColorStop(0, 'rgba(' + col + ',' + a + ')'); k.addColorStop(0.35, 'rgba(' + col + ',' + a * 0.55 + ')'); k.addColorStop(1, 'rgba(' + col + ',0)'); g.save(); g.translate(X(x), Z(z)); g.scale(r * sx, r * sz); g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); };
      for (let k = 0; k + 2 < D.trees.length; k += 3) spot(D.trees[k] / 10, D.trees[k + 1] / 10, D.trees[k + 2] === 1 ? 3.2 : 4.6, '255,0,0', D.trees[k + 2] === 1 ? 0.3 : 0.42);
      for (const q of tops) spot(q[0], q[2], 21, '0,255,0', 0.52);
      for (const q of nizke) spot(q[0], q[2], q[3] ? 8 : 11, '0,255,0', q[3] ? 0.5 : 0.36);   // (lučke v priključnih stebričkih na robu pomola in v šotorih; ocena)
      for (let e = 10, k = 0; e < T.len; e += 30, k++) { if (e > P.ts0 - 8 && e < P.ts1 + 8) continue; const i = T.idx(e), o = (k % 2 ? 1 : -1) * T.w * 0.35; spot(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 19, '0,255,0', 0.2); }   // (iste lise kot skupni reflektorji na cesti, zunaj predora)
      // predor: luči na stenah svetijo ves čas, zato je cesta v cevi ponoči enakomerno osvetljena po vsej dolžini (pas med stenama, ob ustjih mehak)
      for (const [w, a, e] of [[17.4, 0.16, 2], [16.4, 0.16, 5], [14, 0.14, 9]]) { g.beginPath(); for (let s = P.ts0 + e; s < P.ts1 - e; s += 4) { const i = T.idx(s), o = (T.br[i] - T.bl[i]) / 2; g[s > P.ts0 + e ? 'lineTo' : 'moveTo'](X(T.px[i] + T.nx[i] * o), Z(T.pz[i] + T.nz[i] * o)); } g.lineWidth = w * sx; g.strokeStyle = 'rgba(0,255,0,' + a + ')'; g.stroke(); }
      { const m = 256, c2 = document.createElement('canvas'); c2.width = c2.height = m; const g2 = c2.getContext('2d'), im = g2.createImageData(m, m);   // (B: višina tal / 170 m, da svetloba z višino ugaša)
        for (let j = 0, q = 0; j < m; j++) for (let i = 0; i < m; i++, q += 4) { im.data[q + 2] = Math.round(clamp(gy(B.minX + (i + 0.5) / m * (B.maxX - B.minX), B.minZ + (j + 0.5) / m * (B.maxZ - B.minZ)) / 170, 0, 1) * 255); im.data[q + 3] = 255; }
        g2.putImageData(im, 0, 0); g.drawImage(c2, 0, 0, n, n); }
      const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = tex.paving.anisotropy; out.ownTex.push(t); return t; })();
    const mcU = { mcN: { value: NT }, mcV: { value: VT }, mcS: { value: ST }, mcB: { value: new THREE.Vector4(B.minX, B.minZ, 1 / (B.maxX - B.minX), 1 / (B.maxZ - B.minZ)) }, mcRn: { value: 0 }, mcNi: { value: 0 }, mcT: { value: 0 }, mcTop: API.WSKY.top, mcHor: API.WSKY.hor };
    // položaj kamere iz viewMatrix: three.js uniforme cameraPosition materialu Lambert brez odsevne slike ne pošlje (razdalje bi bile merjene od izhodišča sveta)
    // svetloba svetilk na pokončnih ploskvah: soj 3 m pred ploskvijo, ploskev, obrnjena k svetilki, je svetlejša, z višino nad tlemi ugaša
    const LU = 'float mcLu( vec3 w, vec3 n ) { vec2 k = ( w.xz - mcB.xy ) * mcB.zw, o = n.xz * 3.0 * mcB.zw; vec4 a = texture2D( mcS, k + o ); float h = w.y - a.b * 170.0; return clamp( a.g + 1.5 * ( a.g - texture2D( mcS, k - o ).g ), 0.0, 1.4 ) * step( 0.0, min( min( k.x, k.y ), min( 1.0 - k.x, 1.0 - k.y ) ) ) * exp( - max( h, 0.0 ) / 7.0 ) * smoothstep( -9.0, -4.0, h ); }\n';
    // skala z žepi rastja za strma pobočja (ocena po naklonu): vzorec v navpični ravnini po prevladujoči smeri ploskve, da se ne raztegne; plasti, razpoke, senca pod rastjem; gr = delež rastja;
    // mcGn = pravi naklon ploskve (normale mreže tal so zglajene, pri travnikih navpične); mcZk = pasovi ob progi, kjer je namesto zloženega kamna gola skala
    const SKZ = [[548, 12, 42], [497, 22, 42]], RK = 'vec3 mcGn( vec3 w ) { vec3 n = cross( dFdx( w ), dFdy( w ) ); return normalize( n.y < 0.0 ? - n : n ); }\n' +
      'vec3 mcRk( vec3 w, vec3 n, float t, float gr ) { vec2 q = vec2( abs( n.x ) > abs( n.z ) ? w.z : w.x, w.y ), k = vec2( 0.042, 0.055 ); vec4 a = texture2D( mcN, q * k + 0.31 ), b = texture2D( mcN, ( q + vec2( 0.12, 0.45 ) ) * k + 0.31 ), c = texture2D( mcN, q * 0.13 ); ' +
      'float u = 1.0 - smoothstep( 60.0, 190.0, t ), h = 0.76 - 0.5 * gr, e = 0.24 * ( c.r - 0.5 ), m = smoothstep( h, h + 0.07, a.r + e ), o = smoothstep( h, h + 0.07, b.r + e ), s = fract( w.y * 0.62 + 1.1 * a.r + 0.25 * c.r ); ' +
      'vec3 r = mix( vec3( 0.48, 0.44, 0.37 ), vec3( 0.70, 0.66, 0.58 ), a.g * 0.6 + c.r * 0.4 ); r *= 0.72 + 0.28 * smoothstep( 0.0, 0.25, s ); r *= 1.0 + u * ( 1.1 * ( a.g - b.g ) + 0.9 * ( a.r - b.r ) ); r *= 1.0 - 0.34 * u * smoothstep( 0.45, 0.7, b.g ) * ( 1.0 - smoothstep( 0.0, 0.03, abs( c.r - 0.52 ) ) ); r *= 1.0 - 0.45 * o * ( 1.0 - m ); ' +
      'return mix( r, mix( vec3( 0.14, 0.19, 0.08 ), vec3( 0.35, 0.38, 0.19 ), c.g ) * ( 0.75 + 0.5 * a.g ), m ); }\n' +
      'float mcZk( vec2 p ) { float a = 0.0; ' + SKZ.map(([x, z, r]) => 'a = max( a, 1.0 - smoothstep( ' + (r * 0.8).toFixed(1) + ', ' + r.toFixed(1) + ', distance( p, vec2( ' + x.toFixed(1) + ', ' + z.toFixed(1) + ' ) ) ) ); ').join('') + 'return a; }\n';
    const MC = 'mcC = ( vec4( -viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz; ', FJ = 'vec3 mcC;\nfloat mcJ( vec2 p, float w ) { vec2 q = abs( fract( p ) - 0.5 ); return smoothstep( 0.5 - w, 0.5 - w * 0.3, max( q.x, q.y ) ); }\nfloat mcH( vec2 p ) { return fract( sin( dot( floor( p ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }\n' + RK +
      'float mcCr( vec4 a, vec4 b, float g, float t ) { return ( 1.0 - smoothstep( 0.003, 0.009 + t * 0.0005, abs( b.r + 0.09 * ( a.g - 0.5 ) - 0.5 ) ) ) * smoothstep( 0.56, 0.68, g ); }\n' +
      'vec3 mcL( vec3 d, vec2 p, float c, float n, float t ) { float h = mcH( p / c + 0.5 ), w = 0.012 + t * 0.0016 + t * t * 0.00008; if ( h < n ) { vec2 q = p - ( floor( p / c + 0.5 ) - 0.25 + 0.5 * vec2( fract( h * 71.0 ), fract( h * 29.0 ) ) ) * c; float r = fract( h * 57.0 ) < 0.5 ? max( abs( q.x ), abs( q.y ) ) : length( q ), f = 1.0 - smoothstep( 25.0, 70.0, t );' +
      ' d *= 1.0 - 0.14 * ( 1.0 - smoothstep( 0.5, 0.5 + w, r ) ); d = mix( d, vec3( 0.25, 0.24, 0.225 ) * ( 0.85 + 0.45 * ( 1.0 - mcJ( q / 0.09, 0.12 ) ) * f ), 0.85 * ( 1.0 - smoothstep( 0.32, 0.32 + w, r ) ) ); d *= 1.0 - 0.55 * f * ( 1.0 - smoothstep( 0.02, 0.02 + w, abs( r - 0.34 ) ) ); } return d; }\n'
      + 'vec3 mcW( vec3 w, vec3 n, float t ) { vec2 a = abs( n.xz ); float h = a.x > a.y * 2.414 ? w.z : a.y > a.x * 2.414 ? w.x : n.x * n.z > 0.0 ? ( w.x - w.z ) * 0.7071 : ( w.x + w.z ) * 0.7071, u = 1.0 - smoothstep( 60.0, 190.0, t ); vec2 q = vec2( h / 0.95, w.y / 0.45 ); q.x += 0.5 * mod( floor( q.y ), 2.0 ) + 0.23 * mcH( vec2( 3.0, q.y ) ); float s = texture2D( mcN, vec2( h * 0.045, w.y * 0.011 ) ).g, k = texture2D( mcN, vec2( h * 0.021, w.y * 0.06 ) + 0.4 ).g; vec3 c = vec3( 0.6, 0.56, 0.49 ) * ( 0.85 + 0.25 * texture2D( mcN, vec2( h, w.y ) * 0.09 ).r ); c *= 1.0 + 0.2 * u * ( mcH( q ) - 0.5 ); c *= 1.0 - 0.3 * u * mcJ( q, 0.05 + t * 0.0012 ); c *= 1.0 - 0.25 * smoothstep( 0.5, 0.8, s ); return mix( c, vec3( 0.2, 0.27, 0.12 ) * ( 0.7 + 0.6 * texture2D( mcN, vec2( h, w.y ) * 0.4 ).g ), 0.8 * smoothstep( 0.6, 0.72, k ) ); }\n';
    // strmine med cestami: suha trava in nizko grmovje namesto plošč (delež po naklonu; brez oglišč)
    const GRM = ' { vec2 gq = p + vMw.y * vec2( 0.9, -0.7 ); vec4 g0 = texture2D( mcN, gq * 0.31 ); float gs = 1.0 - smoothstep( 0.86, 0.955, vMn.y ), gt = smoothstep( 0.3, 0.62, b1.g * 0.5 + g0.r * 0.3 + b2.r * 0.2 ), gd = smoothstep( 60.0, 200.0, dst ); vec3 gv = mix( vec3( 0.46, 0.4, 0.27 ), mix( vec3( 0.2, 0.27, 0.12 ), vec3( 0.33, 0.37, 0.18 ), g0.g ), gt ); gv *= 0.62 + 0.7 * mix( g0.g * 0.55 + texture2D( mcN, gq * 0.87 ).g * 0.45, 0.5, gd ); vec3 gN = mcGn( vMw ); if ( gN.y < 0.92 ) gv = mix( gv, mcRk( vMw, gN, dst, 0.6 + 0.4 * smoothstep( 0.5, 0.85, gN.y ) ), 1.0 - smoothstep( 0.82, 0.92, gN.y ) ); d = mix( d, gv, GW ); }';
    const ZID = ' { float zk = mcZk( p ), zn = vMn.y + 0.34 * ( b1.g * 0.55 + b0.g * 0.45 - 0.5 ) * smoothstep( 0.16, 0.4, vMn.y ); d = mix( d, mcW( vMw, vMn, dst ), ( 1.0 - smoothstep( 0.44, 0.49, zn ) ) * ( 1.0 - zk ) ); if ( zk > 0.0 ) { vec3 gN = mcGn( vMw ); if ( gN.y < 0.88 ) d = mix( d, mcRk( vMw, gN, dst, 0.15 + 0.75 * smoothstep( 0.45, 0.8, gN.y ) ), zk * ( 1.0 - smoothstep( 0.8, 0.88, gN.y ) ) ); } }';
    const SOIL = {
      // tla med stavbami: betonske plošče različnih tonov, madeži, zaplate, razpoke
      tla: 'vec2 q = mat2( 0.82, 0.572, -0.572, 0.82 ) * p; float u = 1.0 - smoothstep( 60.0, 190.0, dst ), l = dot( d, vec3( 0.3, 0.59, 0.11 ) ), ty = mcH( q / vec2( 46.0, 34.0 ) + 7.0 ), aA = step( ty, 0.42 ) * smoothstep( 0.93, 0.97, vMn.y ), aS = step( 0.74, ty ), sz = mix( 3.2, 1.15, aS );' +
        ' d = mix( mix( d, vec3( l ) * vec3( 1.05, 1.0, 0.93 ), 0.82 ) * 1.2, vec3( l ) * vec3( 0.8, 0.81, 0.82 ), aA ); d *= mix( vec3( 1.0 ), vec3( 1.0, 0.95, 0.9 ), aS ); d *= 0.86 + 0.3 * mix( b1.r, b2.g, 0.3 ); d *= mix( vec3( 1.1, 1.02, 0.91 ), vec3( 1.0, 0.99, 0.99 ), smoothstep( 0.35, 0.65, b3.r ) );' +
        ' d *= 1.0 - u * ( 1.0 - aA ) * 0.2 * ( mcH( q / sz ) - 0.5 ); d *= 1.0 - u * ( 1.0 - aA ) * ( 0.3 - 0.18 * aS ) * mcJ( q / sz, ( 0.038 + dst * 0.0022 ) / sz ); { float uf = ( 1.0 - aA ) * ( 1.0 - aS ) * ( 1.0 - smoothstep( 22.0, 65.0, dst ) ); d *= 1.0 - uf * ( 0.16 * mcJ( q / 0.8, 0.03 + dst * 0.0024 ) + 0.1 * ( mcH( q / 0.8 ) - 0.5 ) ); } { vec2 z = floor( q / 3.2 ); float bd = ( 1.0 - aA ) * ( 1.0 - aS ) * max( step( 3.5, mod( z.y, 5.0 ) ), step( 6.5, mod( z.x, 8.0 ) ) ); d *= 1.0 - bd * ( 0.17 + 0.16 * u * ( mcH( q / 0.4 ) - 0.5 ) + 0.12 * u * ( 1.0 - smoothstep( 14.0, 45.0, dst ) ) * mcJ( q / 0.4, 0.09 + dst * 0.004 ) ); } { vec2 z = q / vec2( 7.0, 4.5 ) + 31.0; float h = step( 0.86, mcH( z ) ); d *= 1.0 - h * u * ( 0.16 + 0.24 * mcJ( z, 0.012 ) ); }' +
        ' d *= 1.0 - 0.3 * u * mcCr( b0, b2, b1.g, dst ); d *= 1.0 - 0.3 * u * mcJ( q / vec2( 46.0, 34.0 ), 0.005 ); d *= 1.0 - 0.2 * smoothstep( 0.45, 0.95, b2.g ) * b1.r; d *= 0.9 + 0.2 * mix( 0.5, b0.b, u ); d = mcL( d, p, 17.0, 0.6, dst );' + GRM.replace('GW', 'max( gs * 0.92, 1.0 - smoothstep( 0.62, 0.8, gN.y ) )') + ZID,
      // (gradbišče na pobočju: na strmini zemlja s suho travo, brez asfaltnih zaplat in razpok)
      asf: 'float u = 1.0 - smoothstep( 60.0, 190.0, dst ); d *= 0.78 + 0.36 * mix( b1.r, b2.g, 0.4 ); vec2 z = p / vec2( 9.0, 5.5 ); float h = mcH( z ), ra = smoothstep( 0.93, 0.985, vMn.y ); d *= 1.0 - ra * ( 0.22 * step( 0.8, h ) - 0.1 * step( h, 0.1 ) ); d *= 1.0 - 0.3 * u * ra * step( 0.8, h ) * mcJ( z, 0.02 ); d *= 1.0 - 0.3 * u * ra * mcCr( b0, b2, b1.g, dst ); d = mcL( d, p, 19.0, 0.6, dst ); d *= 0.88 + 0.24 * mix( 0.5, b0.b, u );' + GRM.replace('0.86, 0.955', '0.6, 0.8').replace('GW', 'gs * 0.85'),
      str: 'float u = 1.0 - smoothstep( 60.0, 190.0, dst ); d *= 0.8 + 0.34 * mix( b1.r, b2.g, 0.45 ); d *= 1.0 - 0.28 * u * mcCr( b0, b2, b1.g, dst ); { vec2 z = p / vec2( 6.5, 11.0 ); float h = mcH( z ); d *= 1.0 - 0.13 * step( 0.78, h ) + 0.07 * step( h, 0.12 ); d *= 1.0 - 0.26 * u * step( 0.78, h ) * mcJ( z, 0.014 + dst * 0.0005 ); } d = mcL( d, p, 14.0, 0.7, dst ); d *= 0.8 + 0.18 * mix( 0.5, b0.b, u );',
      // cesta (uv = metri vzdolž in prek): pasova položena posebej, stiki, zaplate, zaprti jarki, jaški, rešetke ob robu, zalite razpoke (lega: ocena)
      cesta: 'float hw = ' + T.w.toFixed(3) + ', s = vUv.y * ' + (T.len / Math.round(T.len / 8)).toFixed(4) + ', o = vUv.x * 8.0 - hw, po = 0.01 + dst * 0.0013, ps = 0.01 + dst * dst * 0.0002, fd = 1.0 - smoothstep( 40.0, 95.0, dst ), ln = step( 0.0, o ), sk = s / 137.0 + ln * 0.37;' +
        ' d *= 1.02 + 0.07 * mcH( vec2( sk, ln + 5.0 ) ); d *= 0.93 + 0.14 * mix( b1.r, b2.g, 0.4 ); d *= mix( vec3( 1.03, 1.0, 0.96 ), vec3( 0.98, 1.0, 1.02 ), smoothstep( 0.4, 0.6, b3.r ) );' +
        ' float cj = b2.r + 0.09 * ( b0.g - 0.5 ), cr = ( 1.0 - smoothstep( 0.003, 0.009 + dst * 0.0005, abs( cj - 0.5 ) ) ) * smoothstep( 0.6, 0.7, b1.g ) * fd; d *= 1.0 - 0.3 * cr;' +
        ' { vec2 g = vec2( s / 17.0, ( o + hw ) / hw * 2.0 ), f = fract( g ); float h = mcH( g + 3.0 ); if ( h < 0.24 && abs( o ) < hw ) { vec2 z0 = vec2( 0.06 + 0.3 * fract( h * 91.0 ), 0.05 + 0.25 * fract( h * 57.0 ) ), z1 = 1.0 - vec2( 0.05 + 0.5 * fract( h * 33.0 ), 0.05 + 0.25 * fract( h * 77.0 ) ), q = min( f - z0, z1 - f ) * vec2( 17.0, hw * 0.5 );' +
        ' float e = min( q.x / ps, q.y / po ), n = mix( 0.8, 1.08, fract( h * 19.0 ) ); d *= mix( 1.0, n, smoothstep( 0.0, 1.0, e ) ); d *= 1.0 - 0.4 * fd * ( 1.0 - smoothstep( 1.0, 2.2, abs( e ) ) ); } }' +
        ' { float t = mcH( vec2( s / 96.0, 17.0 ) ), f = fract( s / 96.0 ), q = 0.36 - abs( o - ( fract( t * 37.0 ) - 0.5 ) * 1.5 * hw - 0.1 * ( b1.g - 0.5 ) ); if ( t < 0.45 ) { q = min( q, min( f - 0.05, 0.95 - fract( t * 13.0 ) * 0.4 - f ) * 96.0 ); d *= 1.0 - ( 0.02 + 0.14 * fract( t * 71.0 ) ) * smoothstep( 0.0, po, q ); d *= 1.0 - 0.34 * fd * ( 1.0 - smoothstep( 0.012, 0.012 + po, abs( q ) ) ); } }' +
        ' { float t = mcH( vec2( s / 41.0, 29.0 ) ), q = 0.3 - abs( s - ( floor( s / 41.0 ) + 0.2 + 0.6 * fract( t * 51.0 ) ) * 41.0 - o * ( fract( t * 23.0 ) - 0.5 ) * 0.5 ); if ( t < 0.36 ) { d *= 1.0 - 0.13 * smoothstep( 0.0, ps, q ); d *= 1.0 - 0.3 * fd * ( 1.0 - smoothstep( 0.012, 0.012 + ps, abs( q ) ) ); } }' +
        ' { float q = abs( fract( sk + 0.5 ) - 0.5 ) * 137.0; d *= 1.0 - 0.26 * fd * ( 1.0 - smoothstep( 0.012, 0.012 + ps, q ) ); d *= 1.0 - 0.3 * fd * ( 1.0 - smoothstep( 0.01, 0.01 + po, abs( o + 0.14 * ( b1.r - 0.5 ) ) ) ); }' +
        ' { vec2 c = vec2( floor( s / 23.0 ), ln ); float h = mcH( c + vec2( 0.0, 41.0 ) ), sd = ln * 2.0 - 1.0; vec2 q = vec2( s - ( c.x + 0.15 + 0.7 * fract( h * 71.0 ) ) * 23.0, o - sd * hw * ( 0.16 + 0.5 * fract( h * 29.0 ) ) ); float r = length( q ), w = po + ps * 0.4; if ( h < 0.62 ) { d *= mix( 1.0, h < 0.3 ? 0.78 : 1.1, 1.0 - smoothstep( 0.56, 0.56 + w, h < 0.3 ? max( abs( q.x ), abs( q.y ) ) : r ) );' +
        ' float m = 1.0 - smoothstep( 0.36, 0.36 + w, r ), k = 1.0 - smoothstep( 0.022, 0.022 + w, abs( r - 0.37 ) ); vec3 ir = vec3( 0.25, 0.235, 0.22 ) * ( 0.85 + 0.45 * ( 1.0 - mcJ( q / 0.09, 0.12 ) ) * fd ); d = mix( d, ir, 0.85 * m ); d *= 1.0 - 0.6 * k * fd; }' +
        ' float h2 = mcH( vec2( s / 27.0, ln + 51.0 ) ); vec2 g = vec2( s - ( floor( s / 27.0 ) + 0.2 + 0.6 * h2 ) * 27.0, abs( o ) - hw + 0.34 ); float e = min( 0.36 - abs( g.x ), 0.2 - abs( g.y ) ); if ( h2 < 0.7 ) d = mix( d, vec3( 0.2, 0.195, 0.19 ) * ( 1.0 - 0.75 * step( 0.45, fract( g.x / 0.09 ) ) * fd ), smoothstep( 0.0, w, e ) * 0.9 ); }' +
        ' d *= 0.9 + 0.2 * mix( 0.5, texture2D( mcN, p * 1.7 ).b * 0.6 + b0.b * 0.4, fd );',
      // robniki: zbledela barva, guma po temenu, umazanija
      plast: '', rob: 'float u = 1.0 - smoothstep( 60.0, 190.0, dst ), l = dot( d, vec3( 0.3, 0.59, 0.11 ) ); d = mix( d, vec3( l ) * vec3( 1.06, 1.0, 0.94 ), 0.2 + 0.2 * b1.r ); d *= 0.72 + 0.28 * mix( b2.g, b1.r, 0.4 ); d *= 1.0 - 0.4 * smoothstep( 0.45, 0.8, b0.g ) * ( 0.4 + 0.6 * b2.r ) * ( 0.5 + 0.5 * u ); d *= 0.9 + 0.2 * mix( 0.5, b0.b, u );',
      tlak: 'float u = 1.0 - smoothstep( 50.0, 170.0, dst ); d *= 0.78 + 0.34 * mix( b1.r, b2.g, 0.4 ); d *= mix( vec3( 1.05, 0.99, 0.92 ), vec3( 0.95, 0.98, 1.0 ), smoothstep( 0.35, 0.65, b3.r ) ); d *= 1.0 - 0.13 * u * ( mcH( p / 1.2 ) - 0.4 ); d *= 1.0 - 0.17 * smoothstep( 0.45, 0.95, b2.g ); d = mcL( d, p, 9.0, 0.5, dst );' + GRM.replace('GW', 'gs * 0.8') + ZID,
      obala: 'float u = 1.0 - smoothstep( 60.0, 200.0, dst ); d *= 0.76 + 0.38 * mix( b1.r, b2.g, 0.45 ); d *= mix( vec3( 1.04, 1.0, 0.92 ), vec3( 0.95, 0.98, 1.0 ), smoothstep( 0.38, 0.62, b3.r ) ); d *= 1.0 - u * 0.09 * ( mcH( p / 4.0 ) - 0.35 ); d = mcL( d, p, 16.0, 0.55, dst ); { vec2 z = p / vec2( 5.0, 3.5 ) + 11.0; float h = step( 0.84, mcH( z ) ); d *= 1.0 - h * u * ( 0.13 + 0.2 * mcJ( z, 0.012 ) ); } d *= 1.0 - 0.2 * smoothstep( 0.45, 0.95, b2.g ) * smoothstep( 0.2, 0.8, b1.r ); d *= 0.92 + 0.16 * mix( 0.5, b0.b, u );',
      trava: 'float u = 1.0 - smoothstep( 40.0, 150.0, dst ), l = dot( d, vec3( 0.3, 0.59, 0.11 ) ); d = mix( d, vec3( l ) * vec3( 1.0, 1.06, 0.6 ), 0.72 ); d *= mix( vec3( 0.74, 0.86, 0.72 ), vec3( 1.16, 1.06, 0.84 ), smoothstep( 0.3, 0.72, b1.r * 0.6 + b2.g * 0.4 ) ); d *= 0.8 + 0.4 * mix( 0.5, b0.g, u ); d *= 0.86 + 0.28 * mix( 0.5, b0.b, u * 0.8 ); d = mix( d, vec3( 0.46, 0.39, 0.29 ) * ( 0.7 + 0.5 * b0.g ), 0.45 * smoothstep( 0.6, 0.95, b2.g ) ); vec3 gN = mcGn( vMw ); if ( gN.y < 0.9 ) d = mix( d, mcRk( vMw, gN, dst, 0.25 + 0.7 * smoothstep( 0.35, 0.72, gN.y ) ), 1.0 - smoothstep( 0.8, 0.9, gN.y ) );',
      // navpično in pobočja (brez slike): lise, curki po zidovih, drobno zrno
      kamen: 'float u = 1.0 - smoothstep( 30.0, 130.0, dst ); vec3 w = vMw; vec4 c1 = texture2D( mcN, vec2( ( w.x + w.z ) * 0.045, w.y * 0.011 ) ), c2 = texture2D( mcN, vec2( w.x + w.z * 0.7, w.y + w.z * 0.35 ) * 0.09 ); d *= 0.8 + 0.22 * b1.r + 0.18 * c2.g; d *= 1.0 - 0.26 * u * smoothstep( 0.5, 0.8, c1.g );' +
        ' float lu = dot( d, vec3( 0.3, 0.59, 0.11 ) ), st = step( abs( vMn.y ), 0.35 ) * u * smoothstep( 0.16, 0.26, lu ) * ( 1.0 - smoothstep( 0.72, 0.82, lu ) ) * ( 1.0 - smoothstep( 0.18, 0.3, max( d.r, max( d.g, d.b ) ) - min( d.r, min( d.g, d.b ) ) ) ); float al = abs( vMn.x ) > abs( vMn.z ) ? w.z : w.x; vec2 q = vec2( al / 0.95, w.y / 0.42 ); q.x += 0.5 * mod( floor( q.y ), 2.0 ) + 0.23 * mcH( vec2( 3.0, q.y ) );' +
        ' d *= 1.0 + st * 0.26 * ( mcH( q ) - 0.5 ); d *= 1.0 - st * 0.34 * mcJ( q, 0.05 + dst * 0.0012 ); d *= 0.93 + 0.14 * mix( 0.5, c2.b, u );',
      // pobočje nad predorom: zeleno po rabi tal = grmovje, drugo tlak; portala ostaneta kamnita
      hrib: 'vec2 q0 = mat2( 0.82, 0.572, -0.572, 0.82 ) * p; float u = 1.0 - smoothstep( 60.0, 190.0, dst ), gr = smoothstep( 0.0, 0.05, d.g - max( d.r, d.b ) ), wb = smoothstep( 0.1, 0.2, d.b - d.r ), gz = max( smoothstep( 0.08, 0.12, d.g - d.r ), smoothstep( 0.18, 0.24, d.r - d.b ) ), up = smoothstep( 0.3, 0.5, vMn.y ); d *= 0.8 + 0.22 * b1.r + 0.18 * b2.g; float rf = smoothstep( 0.96, 0.99, vMn.y ) * smoothstep( 0.55, 0.66, dot( d, vec3( 0.34 ) ) ); d = mix( d, vec3( 0.56, 0.54, 0.5 ) * ( 0.84 + 0.1 * b1.g + 0.2 * b0.b * u ) * ( 0.95 + 0.1 * mcH( q0 / vec2( 2.0, 9.0 ) ) ) * ( 1.0 - 0.3 * u * mcJ( q0 / vec2( 2.0, 9.0 ), 0.014 + dst * 0.0006 ) ), rf ); d *= 1.0 - u * 0.24 * ( 1.0 - gr ) * ( 1.0 - rf ) * ( 1.0 - wb ) * up * mcJ( mat2( 0.82, 0.572, -0.572, 0.82 ) * p / 3.2, 0.012 + dst * 0.0007 );' + GRM.replace('GW', 'up * max( gr, gs * 0.92 * ( 1.0 - gz ) )') + ZID.replace('1.0 - smoothstep( 0.44, 0.49, zn )', '( 1.0 - gz ) * ( 1.0 - smoothstep( 0.44, 0.49, zn ) )'),
      zid: 'float u = 1.0 - smoothstep( 50.0, 260.0, dst ); vec3 w = vMw; vec4 c1 = texture2D( mcN, vec2( ( w.x + w.z ) * 0.045, w.y * 0.011 ) ), c2 = texture2D( mcN, vec2( w.x + w.z * 0.7, w.y + w.z * 0.35 ) * 0.09 ); d *= 0.8 + 0.22 * b1.r + 0.18 * c2.g; d *= 1.0 - 0.2 * u * smoothstep( 0.5, 0.8, c1.g ); d *= 0.93 + 0.14 * mix( 0.5, c2.b, u );'
    };
    // (kind) po barvi oglišč: madeži in plošče; stik s stavbami; v dežju luže z odsevom neba; ponoči krogi svetlobe pod svetilkami
    const soil = (m, kind) => { if (!m || m.userData.mcSoil) return m; m.userData.mcSoil = kind; m.extensions = Object.assign(m.extensions || {}, { derivatives: true }); if (kind === 'trava') m.userData.grassLook = true; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey, fl = kind !== 'zid' && kind !== 'kamen' && kind !== 'hrib', key = '|mc-' + kind;
      m.onBeforeCompile = function (sh, r) { prev.call(m, sh, r); Object.assign(sh.uniforms, mcU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw; varying vec3 vMn;').replace('#include <project_vertex>', '#include <project_vertex>\nvMw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vMn = normal;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw; varying vec3 vMn; uniform sampler2D mcN; uniform sampler2D mcS; uniform vec4 mcB; uniform float mcRn; uniform float mcNi; uniform vec3 mcTop; uniform vec3 mcHor; float mcPd = 0.0; vec4 mcK = vec4( 0.0 );\n' + LU + FJ)
          .replace('#include <color_fragment>', '#include <color_fragment>\n{ ' + MC + 'vec2 p = vMw.xz; float dst = length( vMw - mcC ); vec3 d = diffuseColor.rgb; vec4 b0 = texture2D( mcN, p * 0.31 ), b1 = texture2D( mcN, p * 0.0137 + 0.37 ), b2 = clamp( ( texture2D( mcN, p.yx * 0.043 ) + texture2D( mcN, mat2( 0.8, 0.6, -0.6, 0.8 ) * p * 0.0291 + 0.19 ) - 1.0 ) * 0.78 + 0.5, 0.0, 1.0 ), b3 = texture2D( mcN, p * 0.0051 );\n' + SOIL[kind] +
            (fl ? '\nvec2 mk = ( p - mcB.xy ) * mcB.zw; mcK = texture2D( mcS, mk ) * step( 0.0, min( min( mk.x, mk.y ), min( 1.0 - mk.x, 1.0 - mk.y ) ) ); mcK.g *= smoothstep( -9.0, -4.0, vMw.y - mcK.b * 170.0 ); d *= 1.0 - 0.62 * mcK.r;' + (kind === 'trava' || kind === 'rob' || kind === 'plast' ? '' : ' mcPd = mcRn * smoothstep( 0.56, 0.7, b2.g * 0.5 + b1.g * 0.5 )' + (kind === 'cesta' ? ' * smoothstep( 0.62, 0.92, abs( vUv.x * 8.0 / ' + T.w.toFixed(3) + ' - 1.0 ) )' : '') + '; d *= 1.0 - 0.35 * mcPd;') : '\nif ( mcNi > 0.0 ) { mcK.g = mcLu( vMw, vMn )' + (kind === 'hrib' ? ' * ( 1.0 - smoothstep( 3.0, 5.5, vMw.y - texture2D( mcS, ( p - mcB.xy ) * mcB.zw ).b * 170.0 ) )' : '') + '; }') + '\ndiffuseColor.rgb = d; }');
        if (fl) sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '#include <envmap_fragment>\n{ vec3 v = normalize( mcC - vMw ); float f = pow( 1.0 - clamp( v.y, 0.0, 1.0 ), 3.0 ); outgoingLight += diffuseColor.rgb * vec3( 1.0, 0.74, 0.45 ) * mcNi * ( mcK.g * 1.25 + 0.05 );' +
          (kind === 'trava' ? '' : ' vec3 sk = mix( mcTop, mcHor, 0.35 + 0.65 * f ) * 0.62 + vec3( 1.0, 0.72, 0.42 ) * mcNi * mcK.g * 0.95; outgoingLight = mix( outgoingLight, sk, mcRn * ( mcPd * ( 0.1 + 0.55 * f ) + 0.14 * f ) );') + ' }');
        else sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '#include <envmap_fragment>\noutgoingLight += diffuseColor.rgb * vec3( 1.0, 0.74, 0.45 ) * mcNi * ( mcK.g * 1.1 + 0.05 );'); };
      m.customProgramCacheKey = () => pk.call(m) + key; m.needsUpdate = true; return m; };
    // morje: mirna podlaga, dvoje drobnih valov iz VT čez velike, brez belih zrcalnih lis; bazen: ploščice, svetlobna mreža, odsev neba
    const seaT = mkT(64, (d, n) => { const Rt = rng(12), c = [44, 112, 142]; for (let k = 0; k < n * n; k++) { const v = (Rt() - 0.5) * 5; for (let q = 0; q < 3; q++) d[k * 4 + q] = c[q] + v; d[k * 4 + 3] = 255; } });
    const sea = (m) => { if (!m || m.userData.mcSoil) return; m.userData.mcSoil = 'morje'; m.map = seaT; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { prev.call(m, sh, r); Object.assign(sh.uniforms, mcU); let f = sh.fragmentShader;
        f = f.replace('#include <common>', '#include <common>\nuniform sampler2D mcN; uniform sampler2D mcV; uniform sampler2D mcS; uniform vec4 mcB; uniform float mcNi;')
          .replace('  outgoingLight = mix( outgoingLight, wSk, clamp( 0.02 + 0.9 * wF, 0.0, ', '  if ( mcNi > 0.0 ) { vec2 md = vWw.xz - cameraPosition.xz; float ml = max( length( md ), 0.1 ); vec2 mp = vWw.xz + md / ml * min( 5.0 * ml / max( cameraPosition.y - vWw.y, 1.0 ), 30.0 ) + wG * 24.0; float mg = texture2D( mcS, ( mp - mcB.xy ) * mcB.zw ).g; wSk += vec3( 1.0, 0.68, 0.36 ) * mg * 1.4 * mcNi; outgoingLight += vec3( 1.0, 0.7, 0.4 ) * mg * 0.05 * mcNi; vec2 mq = vec2( atan( wRw.x, - wRw.z ), wRw.y ) * 9.0; float mw = 1.0 - smoothstep( 0.2, 0.7, wRw.y ); outgoingLight += mix( vec3( 1.0, 0.66, 0.34 ), vec3( 0.8, 0.88, 1.0 ), step( 0.6, texture2D( mcN, mq * 0.37 ).r ) ) * smoothstep( 0.57, 0.71, texture2D( mcN, mq ).r ) * mw * mw * 0.75 * mcNi + vec3( 0.012, 0.018, 0.03 ) * mcNi; }\n  outgoingLight = mix( outgoingLight, wSk, clamp( 0.02 + 0.9 * wF, 0.0, ')
          .replace('#include <color_fragment>', '#include <color_fragment>\n{ float a = texture2D( mcN, vWw.xz * 0.0047 ).r, b = texture2D( mcN, vWw.zx * 0.0131 ).r; diffuseColor.rgb *= mix( vec3( 0.7, 0.84, 0.92 ), vec3( 1.02, 1.1, 1.06 ), smoothstep( 0.25, 0.75, a * 0.6 + b * 0.4 ) ); }')
          .replace(/wG \*= \( 1\.0 - smoothstep\( 50\.0, 220\.0/, 'vec2 mcG = ( texture2D( mcV, vWw.xz / 31.0 + vec2( vWt * 2.0, vWt ) ).rg + texture2D( mcV, vWw.zx / 13.0 - vec2( vWt * 4.0, vWt * 3.0 ) ).gr + texture2D( mcV, vWw.xz / 5.3 + vec2( -vWt * 7.0, vWt * 9.0 ) ).rg * ( 1.0 - smoothstep( 20.0, 90.0, length( vWw - cameraPosition ) ) ) + 0.5 * smoothstep( 20.0, 90.0, length( vWw - cameraPosition ) ) - 1.5 );\nwG = wG * 0.4 + mcG * 0.11;\nwG *= ( 1.0 - 0.75 * smoothstep( 90.0, 700.0')
          .replace('0.07 * pow( wSd, 8.0 ) + 1.1 * pow( wSd, 160.0 )', '0.025 * pow( wSd, 8.0 ) + 0.35 * pow( wSd, 260.0 )');
        sh.fragmentShader = f; };
      m.customProgramCacheKey = () => pk.call(m) + '|mc'; m.needsUpdate = true; };
    const pool = (m) => { m.userData.mcSoil = 'bazen'; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, mcU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw;').replace('#include <project_vertex>', '#include <project_vertex>\nvMw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw; uniform sampler2D mcV; uniform sampler2D mcN; uniform float mcT; uniform float mcNi; uniform vec3 mcTop; uniform vec3 mcHor; vec2 mcG;\n' + FJ)
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat bz = smoothstep( 0.8, 0.95, vColor.r );\n{ ' + MC + 'vec2 p = vMw.xz; float dst = length( vMw - mcC ), u = 1.0 - smoothstep( 40.0, 140.0, dst ); vec4 a = texture2D( mcV, p / 11.0 + vec2( mcT * 5.0, mcT * 3.0 ) ), b = texture2D( mcV, p.yx / 7.0 - vec2( mcT * 4.0, mcT * 7.0 ) ); mcG = a.rg + b.gr - 1.0;\n' +
            'float c = 1.0 - smoothstep( 0.0, 0.16, abs( a.b + b.b - 1.0 ) ); vec2 q = p + mcG * 0.5; diffuseColor.rgb *= 0.86 + 0.2 * texture2D( mcN, p * 0.02 ).r; diffuseColor.rgb *= 1.0 - 0.14 * bz * u * mcJ( q / 0.9, 0.05 + dst * 0.002 ); diffuseColor.rgb += vec3( 0.1, 0.14, 0.12 ) * c * ( 0.25 + 0.75 * u ) * ( 0.15 + 0.85 * bz ); }')
          .replace('#include <envmap_fragment>', '#include <envmap_fragment>\n{ vec3 v = normalize( mcC - vMw ), n = normalize( vec3( -mcG.x * 0.35, 1.0, -mcG.y * 0.35 ) ); float f = pow( 1.0 - clamp( dot( v, n ), 0.0, 1.0 ), 4.0 ); outgoingLight += diffuseColor.rgb * mcNi * bz * vec3( 0.25, 0.55, 0.6 ); outgoingLight = mix( outgoingLight, mix( mcTop, mcHor, 0.5 ), 0.04 + 0.6 * f ); }'); };
      m.customProgramCacheKey = () => 'mc-bazen'; return m; };
    // odsevi svetilk v morju: ponoči po en trak na svetilko do 14 m od vode, na gladini med kamero in svetilko (razteg po naklonu valov; vse en klic)
    let trak = null;
    { const Lv = tops.concat(nizke).filter((q) => { for (const r of [2, 6, 10, 14]) for (let a = 0; a < 8; a++) if (inSea(q[0] + Math.cos(a * Math.PI / 4) * r, q[2] + Math.sin(a * Math.PI / 4) * r)) return true; return false; }), n = Lv.length;
      if (n) { const g = new THREE.BufferGeometry(), ps = new Float32Array(n * 12), uv = new Float32Array(n * 8), ix = new Uint16Array(n * 6);
        for (let k = 0; k < n; k++) { for (let j = 0; j < 4; j++) { ps.set(Lv[k].slice(0, 3), (k * 4 + j) * 3); uv.set([j & 1 ? 1 : -1, j >> 1], (k * 4 + j) * 2); } ix.set([0, 1, 2, 2, 1, 3].map((e) => k * 4 + e), k * 6); }
        g.setAttribute('position', new THREE.BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
        const m = new THREE.MeshBasicMaterial({ color: 0xffb066, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
        m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, mcU);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT; varying vec2 vW;').replace('#include <begin_vertex>', 'vec3 cp = ( vec4( -viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz; vec2 dv = position.xz - cp.xz; float D = max( length( dv ), 0.5 ), H = max( cp.y, 0.5 ), h = max( position.y, 0.5 ); dv /= D; float q = D * mix( H / ( H + 2.6 * h ), H / ( H + 0.35 * h ), uv.y ), w = 0.45 + 0.016 * q; vec3 transformed = vec3( cp.x + dv.x * q - dv.y * uv.x * w, 0.06, cp.z + dv.y * q + dv.x * uv.x * w ); vT = vec3( uv, D ); vW = transformed.xz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT; varying vec2 vW; uniform sampler2D mcV; uniform float mcT; uniform float mcNi;').replace('#include <color_fragment>', '{ vec4 a = texture2D( mcV, vW / 6.0 + vec2( mcT * 6.0, - mcT * 5.0 ) ), b = texture2D( mcV, vW.yx / 2.3 - vec2( mcT * 11.0, mcT * 8.0 ) ); float x = vT.x * 1.7 + ( a.r - 0.5 ) * 2.4 + ( b.g - 0.5 ) * 1.4; diffuseColor.a *= mcNi * 0.8 * exp( - 3.0 * x * x ) * smoothstep( 0.0, 0.35, vT.y ) * ( 1.0 - smoothstep( 0.5, 1.0, vT.y ) ) * ( 0.35 + 1.2 * smoothstep( 0.42, 0.62, ( a.b + b.b ) * 0.5 ) ) * ( 1.0 - smoothstep( 110.0, 240.0, vT.z ) ); }'); };
        m.customProgramCacheKey = () => 'mc-trak'; trak = new THREE.Mesh(g, m); trak.frustumCulled = false; trak.visible = false; root.add(trak); } }
    // ravne plasti na cesti (črte, oznake, obraba) iz skupne kode dobijo isto svetlobo svetilk kot asfalt pod njimi
    const ravna = (o) => { const n = !o.isInstancedMesh && o.geometry && o.geometry.attributes.normal; if (!n) return false; let c = 0, u = 0; for (let k = 0; k < n.count; k += 1 + (n.count >> 5)) { c++; if (n.getY(k) > 0.8) u++; } return u > c * 0.9; };
    { const prev = out.dyn.ext; let first = true; out.dyn.ext = (t, car, cam, race) => { if (first) { first = false; if (out.dyn.mcSea) { sea(out.dyn.mcSea); sea(out.dyn.mcShore); out.dyn.water = seaT; } root.traverse((o) => { const m = o.material; if (!m || !m.isMeshLambertMaterial || m.userData.mcSoil) return; if (m.map === tex.curb || m.map === tex.paving) soil(m, m.map === tex.curb ? 'rob' : 'tlak'); else if (o.name === 'roadwear' || !m.map && ravna(o)) soil(m, 'plast'); }); for (const o of root.children) if (o.material && o.material.map === tex.fence) o.visible = false; }
        if (prev) prev(t, car, cam, race); const Rn = typeof Render !== 'undefined' ? Render : null, A = Rn && Rn.atmos; mcU.mcT.value = (t * 0.012) % 1; mcU.mcRn.value = Rn && Rn.raining ? 1 : 0; mcU.mcNi.value = A ? A.tod === 'night' ? 1 : A.tod === 'dusk' || A.tod === 'dawn' ? 0.35 : 0 : 0; if (trak) trak.visible = mcU.mcNi.value > 0; }; }
    if (out.ground) soil(out.ground.material, 'tla'); soil(out.asphaltMat, 'cesta'); soil(out.matV, 'kamen'); soil(tunM[0], 'hrib'); soil(tunM[1], 'zid');

    /* ---- mreže ---- */
    const mF = new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), mV = new THREE.MeshLambertMaterial({ vertexColors: true });
    const grp = new THREE.Group(); root.add(grp); if (tema) grp.add(tema);
    /* kosi: trikotniki enega materiala v malo kosih namesto v mreži enakih celic (enaka slika, precej manj klicev risanja). Kam rezati, odloči cena kosa = število mest na progi, s katerih je v sliki
       kamere za avtom (OKO: os na 24 m, ~110 m naprej), krat (KLIC + oglišča; VISOKA ima oglišč več v zalogi, zato klic dražji); rez ostane, samo če je cena obeh polovic manjša. Ob trgu (480–960 m) je v sliki največ kosov, zato tam vsako mesto šteje dvojno; mreža, ki meče senco, se riše dvakrat, zato je njen klic dražji (× 1,5). at: { ime: [polje, velikost] } brez kazala */
    const OKO = [], KLIC = LOW ? 7000 : 8500; for (let k = 0, st = Math.max(1, Math.round(24 / T.ds)); k < T.N; k += st) { const j = (k + 2) % T.N, dx = T.px[j] - T.px[k], dz = T.pz[j] - T.pz[k], q = Math.hypot(dx, dz) || 1; const m = (k * T.ds - T.startS + T.len) % T.len; OKO.push(T.px[k], T.pz[k], dx / q, dz / q, m > 480 && m < 960 ? 2 : 1); }
    const vid = (x0, x1, z0, z1, hy) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(x1 - x0, z1 - z0, hy) / 2 + 2; let n = 0.02; for (let k = 0; k < OKO.length; k += 5) { const dx = cx - OKO[k], dz = cz - OKO[k + 1], u = dx * OKO[k + 2] + dz * OKO[k + 3] + 8; if (u > -r && u < 110 + r && Math.abs(dz * OKO[k + 2] - dx * OKO[k + 3]) < Math.max(0, u) * 1.1 + 4 + r * 1.45) n += OKO[k + 4]; } return n; };
    const kosi = (at, mk, KL = KLIC) => { const p = at.position[0], n = p.length / 9, X = new Float32Array(n), Z = new Float32Array(n), all = new Uint32Array(n); let y0 = 1e9, y1 = -1e9;
      const O = [1e9, -1e9, 1e9, -1e9], BI = new Uint8Array(n); for (let t = 0, k = 0; t < n; t++, k += 9) { X[t] = (p[k] + p[k + 3] + p[k + 6]) / 3; Z[t] = (p[k + 2] + p[k + 5] + p[k + 8]) / 3; all[t] = t; const x = X[t], z = Z[t]; if (x < O[0]) O[0] = x; if (x > O[1]) O[1] = x; if (z < O[2]) O[2] = z; if (z > O[3]) O[3] = z; if (p[k + 1] < y0) y0 = p[k + 1]; if (p[k + 1] > y1) y1 = p[k + 1]; }
      const SH = at.shore && at.shore[0], cel = (l) => { let a = 9, b = 0; for (let i = 0; i < l.length; i++) for (let j = l[i] * 3, e = j + 3; j < e; j++) { if (SH[j] < a) a = SH[j]; if (SH[j] > b) b = SH[j]; } return a < -1.99 && b > 9.99; };   // (obrežni pas morja: vsak kos čez vso širino pasu, −2 do 10 m)
      const hy = Math.min(24, y1 - y0), Q = 12, cn = new Int32Array(Q), bb = new Float32Array(Q * 4), up = (o, i, j) => { o[0] = Math.min(o[0], i[j]); o[1] = Math.max(o[1], i[j + 1]); o[2] = Math.min(o[2], i[j + 2]); o[3] = Math.max(o[3], i[j + 3]); };
      const rec = (l, x0, x1, z0, z1) => { const v = vid(x0, x1, z0, z1, hy), own = v * (KL + l.length * 3), ax = x1 - x0 > z1 - z0, a0 = ax ? x0 : z0, w = ax ? x1 - x0 : z1 - z0; if (l.length < 40 || w < 24 || v < 1) return [own, [l]];   // (kosa, ki ga ni videti od nikoder, se ne splača rezati)
        cn.fill(0); for (let j = 0; j < Q; j++) bb.set([1e9, -1e9, 1e9, -1e9], j * 4); const f = (Q - 1e-3) / w; for (let i = 0; i < l.length; i++) { const x = X[l[i]], z = Z[l[i]], j = (((ax ? x : z) - a0) * f) | 0, o = j * 4; BI[i] = j; cn[j]++; if (x < bb[o]) bb[o] = x; if (x > bb[o + 1]) bb[o + 1] = x; if (z < bb[o + 2]) bb[o + 2] = z; if (z > bb[o + 3]) bb[o + 3] = z; }
        let best = 1e18, bj = 0, B2 = null; for (let j = 1; j < Q; j++) { const L = [1e9, -1e9, 1e9, -1e9], M = [1e9, -1e9, 1e9, -1e9]; let nl = 0, nm = 0; for (let i = 0; i < Q; i++) if (cn[i]) { if (i < j) { up(L, bb, i * 4); nl += cn[i]; } else { up(M, bb, i * 4); nm += cn[i]; } } if (!nl || !nm) continue; const c = vid(...L, hy) * (KL + nl * 3) + vid(...M, hy) * (KL + nm * 3); if (c < best) { best = c; bj = j; B2 = [L, M, nl, nm]; } }
        if (!bj) return [own, [l]]; const la = new Uint32Array(B2[2]), lb = new Uint32Array(B2[3]); for (let i = 0, p = 0, q = 0; i < l.length; i++) if (BI[i] < bj) la[p++] = l[i]; else lb[q++] = l[i];
        const a = rec(la, ...B2[0]), b = rec(lb, ...B2[1]), c = a[0] + b[0]; return c < own && (!SH || a[1].concat(b[1]).every(cel)) ? [c, a[1].concat(b[1])] : [own, [l]]; };
      if (n) for (const l of rec(all, ...O)[1]) { const q = new THREE.BufferGeometry(); for (const k in at) { const [f, w] = at[k], w3 = w * 3, a = new Float32Array(l.length * w3); for (let i = 0; i < l.length; i++) { const o = l[i] * w3; for (let j = 0; j < w3; j++) a[i * w3 + j] = f[o + j]; } q.setAttribute(k, new THREE.BufferAttribute(a, w)); } q.computeBoundingSphere(); mk(q); } };
    const add = (ch, mat, cast, recv) => { const gs = [...ch.map.values()].filter((g) => !g.empty), at = {}; if (!gs.length) return; for (const [k, f, w] of [['position', 'P', 3], ['normal', 'N', 3], ['color', 'C', 3]].concat(ch.uv ? [['uv', 'U', 2]] : [])) { const a = new Float32Array(gs.reduce((q, g) => q + g[f].length, 0)); let o = 0; for (const g of gs) { a.set(g[f], o); o += g[f].length; g[f] = []; } at[k] = [a, w]; }
      kosi(at, (q) => { const m = new THREE.Mesh(q, mat); m.castShadow = cast; m.receiveShadow = recv; m.matrixAutoUpdate = false; grp.add(m); }, cast ? KLIC * 1.5 : KLIC); };
    /* trakovi igre (cesta, robniki, črte, pločnik) in njene drobne celice: ob koncu gradnje (World zapiše out.fogOut, seznam mirujočih mrež) enak postopek po materialih; mreže, ki jih drugi držijo posebej, ostanejo */
    const zlij = (L) => { const K = new Map(), skip = new Set(grp.children), out2 = []; for (const c of out.cull || []) skip.add(c.m || c); for (const c of out.shadowLo || []) for (const q of Array.isArray(c) ? c : [c]) skip.add(q); if (out.dyn.tunnel) skip.add(out.dyn.tunnel.mesh);
      for (const m of L) { const g = m.geometry; if (m.material.map === tex.fence && !skip.has(m)) { m.layers.mask = 0; continue; }   // (mreža igre: tu jo zamenja NET)
        if (skip.has(m) || Array.isArray(m.material) || g.groups.length || g.morphAttributes.position || m.isSkinnedMesh || m.customDepthMaterial || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || Object.values(g.attributes).some((a) => a.isInterleavedBufferAttribute || !(a.array instanceof Float32Array))) { out2.push(m); continue; }
        const k = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder, m.name, Object.keys(g.attributes).sort()].join('|'); if (!K.has(k)) K.set(k, []); K.get(k).push(m); }
      for (const l of K.values()) { const set = new Set(l); if (l.length < 2 || l.some((m) => m.children.some((c) => !set.has(c)))) { out2.push(...l); continue; }
        const cnt = (m) => (m.geometry.index || m.geometry.attributes.position).count, n = l.reduce((q, m) => q + cnt(m), 0), at = {}, neu = [];
        for (const k in l[0].geometry.attributes) { const w = l[0].geometry.attributes[k].itemSize, a = new Float32Array(n * w); let o = 0; for (const m of l) { const f = m.geometry.attributes[k].array, ix = m.geometry.index, c = cnt(m); for (let i = 0; i < c; i++) { const v = (ix ? ix.array[i] : i) * w; for (let j = 0; j < w; j++) a[o++] = f[v + j]; } } at[k] = [a, w]; }
        kosi(at, (q) => { const m = new THREE.Mesh(q, l[0].material); m.name = l[0].name; m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; m.renderOrder = l[0].renderOrder; m.matrixAutoUpdate = false; neu.push(m); });
        const cena = (L) => L.reduce((q, m) => { const b = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere), c = b.center, r = b.radius * 0.7; return q + vid(c.x - r, c.x + r, c.z - r, c.z + r, 0) * (KLIC + cnt(m)); }, 0); if (cena(neu) >= cena(l)) { out2.push(...l); continue; } for (const m of l) if (m.parent && !set.has(m.parent)) m.parent.remove(m); for (const m of l) if (m !== out.ground) m.geometry.dispose(); for (const m of neu) { root.add(m); out2.push(m); } }
      return out2; };
    MC_ZLIJ.set(out, zlij); Object.defineProperty(out, 'fogOut', MC_MEGLA);
    add(facN, mF, true, true); add(facF, mF, false, false); soil(mV, 'zid'); add(far, mV, false, true);
    add(grs, soil(new THREE.MeshLambertMaterial({ map: tex.grass, vertexColors: true }), 'trava'), false, true);
    const nG = grp.children.length;
    add(asf, soil(out.ground ? new THREE.MeshLambertMaterial({ map: out.ground.material.map, vertexColors: true }) : new THREE.MeshLambertMaterial({ vertexColors: true }), 'asf'), false, true);
    add(pav, soil(new THREE.MeshLambertMaterial({ map: tex.paving, vertexColors: true }), 'tlak'), false, true);
    // položene površine: normale iz zglajenih tal (±5 m), sicer se vsak trikotnik mreže sveti drugače in ravna ploščad je videti zmečkana
    if (GM) for (const m of grp.children.slice(nG)) { const p = m.geometry.attributes.position.array, n = m.geometry.attributes.normal.array; for (let k = 0; k < p.length; k += 3) { const x = p[k], z = p[k + 2]; if (n[k + 1] < 0.75 || !inB(x, z, 6)) continue; const a = (gmAt(x + 5, z).y - gmAt(x - 5, z).y) / 10, b = (gmAt(x, z + 5).y - gmAt(x, z - 5).y) / 10; if (Math.abs(a) + Math.abs(b) > 0.7) continue; const l = Math.hypot(a, 1, b); n[k] = -a / l; n[k + 1] = 1 / l; n[k + 2] = -b / l; } }
    let shT; { const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), Rt = rng(907);   // pločevina s stojnimi šivi (nadstreški)
      g2.fillStyle = '#d9dbdd'; g2.fillRect(0, 0, 64, 64); for (let k = 0; k < 500; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'; g2.fillRect(Rt() * 64, Rt() * 64, 2 + Rt() * 6, 1); }
      g2.fillStyle = '#9a9da1'; g2.fillRect(0, 0, 3, 64); g2.fillStyle = '#f2f3f4'; g2.fillRect(3, 0, 2, 64); g2.fillStyle = '#9a9da1'; g2.fillRect(32, 0, 3, 64); g2.fillStyle = '#f2f3f4'; g2.fillRect(35, 0, 2, 64);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      shT = t; }
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g2 = c.getContext('2d'), Rt = rng(4409);   // ulice (levo: asfalt, robna črta, sredinska prekinjena) in stopnice (desno)
      g2.fillStyle = '#939393'; g2.fillRect(0, 0, 128, 256); g2.fillStyle = '#e4dfd2'; g2.fillRect(128, 0, 128, 256);
      for (let k = 0; k < 5000; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'; g2.fillRect(Rt() * 256, Rt() * 256, 1 + Rt() * 3, 1 + Rt() * 2); }
      g2.fillStyle = '#e9e9e6'; g2.fillRect(6, 0, 6, 256); g2.fillRect(93, 0, 3, 96);
      for (let r = 0; r < 8; r++) { g2.fillStyle = '#9d978a'; g2.fillRect(128, r * 32, 128, 5); g2.fillStyle = '#f4efe4'; g2.fillRect(128, r * 32 + 5, 128, 2); }
      const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); m.userData.wet = true; soil(m, 'str'); add(strC, m, false, true); }
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g2 = c.getContext('2d'), Rt = rng(7717);   // obala: kamnite plošče (OSM: surface=paving_stones na pešpoteh ob pristanišču) 1 × 0,5 m v zamiku, na 4 m pas drobnih kock (vzorec: ocena); ploščica 4 m
      g2.fillStyle = '#a39d92'; g2.fillRect(0, 0, 256, 256);
      const st = (x, y, w, h, l) => { const q = Math.round(l + 12 * (Rt() - 0.5)); g2.fillStyle = `rgb(${q + 3},${q},${q - 7})`; for (const X of [x, x - 256]) g2.fillRect(X + 0.8, y + 0.8, w - 1.4, h - 1.4); };
      for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) st(i * 64 + (j % 2) * 32, 32 + j * 32, 64, 32, 205);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 32; i++) st(i * 8, j * 8, 8, 8, 176);
      for (let k = 0; k < 5200; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; g2.fillRect(Rt() * 256, Rt() * 256, 1 + Rt() * 4, 1 + Rt() * 2); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); m.userData.wet = true; soil(m, 'obala'); add(quay, m, false, true); }
    { // pročelja: en izrez z osmimi vrsticami po 256 px; ploščica = eno okno × eno nadstropje, vrstica = vrsta stavbe, stolpec = različica okna (polkna, zavese, cvetje, klima), ki jo senčilnik izbere po oknu.
      // Maska: R polkna (barva po stavbi), G steklo, B brez barve zidu. Odprtine so v senčilniku res vdolbene (mcQ: rob odprtine in globina v m): obokna, polica in senca sonca brez oglišč
      const cv = (w, h, sm, base, draw, lit) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), Rt = rng(sm); if (base) { g.fillStyle = base; g.fillRect(0, 0, w, h); } draw(g, Rt, w, h);
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.facade.anisotropy; t.colorSpace = tex.facade.colorSpace; out.ownTex.push(t); if (lit) (out.winMaps = out.winMaps || []).push(t); return t; };
      const grain = (g, Rt, w, h, n, a) => { for (let q = 0; q < n; q++) { g.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(40,34,26,' + a * 0.7 + ')'; g.fillRect(Rt() * w, Rt() * h, 1 + Rt() * 5, 1 + Rt() * 2); } };
      const G2 = (g, x, y, w, h, c0, c1) => { const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, c0); k.addColorStop(1, c1); g.fillStyle = k; g.fillRect(x, y, w, h); };
      const KA = LOW ? 0.5 : 1; let mk = null;   // mk = platno maske, riše se hkrati s sliko v istih merah
      const MK = { w: '#000', s: '#f00', t: '#00f', v: '#0ff' }, mr = (x, y, w, h, k) => { if (k) { mk.fillStyle = MK[k]; mk.fillRect(x, y, w, h); } };
      const mask = document.createElement('canvas'); mask.width = mask.height = 1024 * KA;
      const mcQ = [], mcE = [], op = (id, x0, y0, x1, y1, W, e) => { mcQ[id] = new THREE.Vector4(x0 / W, 1 - y1 / 256, x1 / W, 1 - y0 / 256); mcE[id] = e; };   // odprtina: rob v delih ploščice (y navzgor), globina
      const pro = cv(2048 * KA, 2048 * KA, 3301, null, (g, Rt) => { g.scale(KA, KA); mk = mask.getContext('2d'); mk.scale(KA / 2, KA / 2); mk.fillStyle = '#000'; mk.fillRect(0, 0, 2048, 2048);
        const r = (x, y, w, h, c, k) => { g.fillStyle = c; g.fillRect(x, y, w, h); mr(x, y, w, h, k); }, gr = (x, y, w, h, c0, c1, k) => { G2(g, x, y, w, h, c0, c1); mr(x, y, w, h, k); };
        const cell = (x, y, w, base, f) => { g.save(); mk.save(); for (const c of [g, mk]) { c.translate(x, y); c.beginPath(); c.rect(0, 0, w, 256); c.clip(); } r(0, 0, w, 256, base); grain(g, Rt, w, 256, w * 5, 0.06); for (let q = 0; q < w / 36; q++) { const sx = Rt() * w; G2(g, sx, 0, 3 + Rt() * 8, 256 * (0.3 + Rt() * 0.6), 'rgba(96,84,64,0.06)', 'rgba(96,84,64,0)'); } f(); g.restore(); mk.restore(); };
        // steklo z okvirjem (bel ali temen), zavese: 1 ob straneh, 2 tenka čez vse, 3 rolo do 45 %, 4 temna soba z odprtim krilom
        const gl = (x, y, w, h, nx, ny, cur, fc) => { fc = fc || '#f0ede4'; gr(x, y, w, h, '#34445c', '#5a7190', 'v'); g.fillStyle = 'rgba(176,200,228,0.28)'; g.beginPath(); g.moveTo(x, y + h * 0.42); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.78, y); g.lineTo(x, y + h * 0.66); g.fill();
          const fold = (fx, fw, a) => { g.fillStyle = 'rgba(212,218,232,' + a + ')'; g.fillRect(fx, y, fw, h); for (let q = fx + 3; q < fx + fw - 2; q += 6) { g.fillStyle = 'rgba(92,104,128,0.3)'; g.fillRect(q, y, 2, h); } };
          if (cur === 1) { fold(x, w * 0.24, 0.8); fold(x + w * 0.76, w * 0.24, 0.8); } else if (cur === 2) fold(x, w, 0.55);
          else if (cur === 3) { r(x, y, w, h * 0.45, '#ece6d6', 't'); for (let q = y + 5; q < y + h * 0.45; q += 6) r(x, q, w, 1.5, 'rgba(90,80,60,0.25)'); r(x, y + h * 0.45 - 4, w, 4, '#c9c1ae', 't'); }
          else if (cur === 4) { gr(x, y, w, h, '#1d2430', '#39424f', 't'); r(x + w * 0.08, y + 4, w * 0.12, h - 8, '#e9e5da', 't'); r(x + w * 0.8, y + 4, w * 0.12, h - 8, '#e9e5da', 't'); }
          for (let q = 0; q <= nx; q++) r(x + (w - 5) * q / nx, y, 5, h, fc, 't'); for (let q = 0; q <= ny; q++) r(x, y + (h - 4) * q / ny, w, 4, fc, 't'); };
        const sh = (x, y, w, h, flat) => { if (!flat) r(x + 4, y + 5, w, h, 'rgba(30,26,20,0.28)'); r(x, y, w, h, '#e4e4e0', 's'); for (let q = y + 7; q < y + h - 6; q += 7) { r(x + 5, q, w - 10, 3, 'rgba(18,20,20,0.42)'); r(x + 5, q + 3, w - 10, 1.5, 'rgba(255,255,255,0.35)'); } r(x, y + h / 2 - 4, w, 8, '#d4d4d0', 's'); r(x, y, 1.5, h, 'rgba(255,255,255,0.4)'); r(x + w - 2, y, 2, h, 'rgba(20,20,20,0.35)'); };
        const box_ = (x, y, w) => { gr(x, y, w, 15, '#a87350', '#8a5a3e', 't'); for (let q = 0; q < w * 1.1; q++) { const s = 3 + Rt() * 6; r(x + Rt() * (w - s), y - 13 + Rt() * 15, s, s * 0.8, ['#4d6b39', '#5f7f45', '#3f5a31', '#6e8d50'][Math.floor(Rt() * 4)], 't'); } for (let q = 0; q < w * 0.32; q++) r(x + Rt() * (w - 4), y - 13 + Rt() * 13, 4, 4, ['#c8374a', '#e0708c', '#d9482e', '#f0e6ea'][Math.floor(Rt() * 4)], 't'); };
        const ac = (x, y, w, h) => { r(x + 4, y + 5, w, h + 3, 'rgba(30,26,20,0.34)'); gr(x, y, w, h, '#eceae4', '#cfccc4', 't'); g.fillStyle = '#7d7f80'; g.beginPath(); g.arc(x + w * 0.36, y + h / 2, h * 0.38, 0, 7); g.fill(); g.strokeStyle = '#d6d4cd'; g.lineWidth = 1.5; for (let q = 1; q < 4; q++) { g.beginPath(); g.arc(x + w * 0.36, y + h / 2, h * 0.095 * q, 0, 7); g.stroke(); } for (let q = 0; q < 5; q++) r(x + w * 0.72, y + 5 + q * (h - 8) / 5, w * 0.2, 2, 'rgba(60,60,60,0.4)'); };
        const under = (x, y, w) => gr(x, y, w, 14, 'rgba(40,34,26,0.34)', 'rgba(40,34,26,0)');
        for (let q = 0; q < 8; q++) {
          cell(q * 256, 0, 256, '#f3f0e8', () => {   // A: visoko okno v kamnitem okvirju, polkna z letvicami
            r(78, 42, 112, 180, 'rgba(40,34,26,0.2)'); r(74, 34, 108, 182, '#ece6d8', 't'); r(66, 24, 124, 11, '#fbf7ee', 't'); r(66, 35, 124, 4, 'rgba(40,34,26,0.4)'); r(74, 40, 2, 170, 'rgba(255,255,255,0.7)');
            gl(88, 46, 80, 162, 2, 3, [1, 0, 0, 2, 1, 3, 0, 4][q]); if (q === 2) { sh(88, 46, 40, 162, true); sh(128, 46, 40, 162, true); } else { if (q === 3) sh(88, 46, 40, 162, true); else sh(42, 44, 42, 168); sh(172, 44, 42, 168); }
            r(68, 208, 120, 11, '#f8f3e7', 't'); under(68, 219, 120); if (q === 4) box_(84, 194, 88); if (q === 6) ac(98, 224, 60, 30); });
          cell(q * 256, 256, 256, '#f4f1ea', () => {   // B: balkonska vrata z naličniki, med nadstropji zidec
            r(0, 0, 256, 7, '#f7f3ea', 't'); r(0, 7, 256, 4, 'rgba(40,34,26,0.28)'); r(62, 30, 136, 226, 'rgba(40,34,26,0.18)'); r(58, 28, 24, 228, '#efe9dc', 't'); r(174, 28, 24, 228, '#efe9dc', 't'); r(58, 26, 140, 16, '#efe9dc', 't'); r(50, 17, 156, 10, '#fbf8f0', 't'); r(50, 27, 156, 4, 'rgba(40,34,26,0.42)'); r(116, 10, 24, 20, '#fbf8f0', 't');
            gl(76, 40, 104, 210, 2, 3, [0, 1, 0, 2, 4, 3, 1, 0][q]); if (q === 2) { sh(76, 40, 52, 210, true); sh(128, 40, 52, 210, true); } else if (q !== 7) { sh(18, 38, 40, 212); sh(198, 38, 40, 212); }
            if (q === 3 || q === 6) { box_(84, 236, 88); } if (q === 5) ac(206, 206, 42, 34); });
          cell(q * 256, 512, 256, '#f3f2ee', () => {   // C: loža: rob plošče, globoko zadaj drsna vrata, spredaj polni parapet
            r(0, 0, 256, 20, '#f1efe8', 't'); r(0, 18, 256, 4, 'rgba(30,28,24,0.45)'); r(6, 22, 244, 146, '#cfcac0'); gl(26, 34, 204, 134, [3, 2, 3, 4, 3, 2, 3, 4][q], 1, [1, 2, 0, 1, 0, 2, 1, 0][q], ['#e9e6de', '#4b4f55', '#e9e6de'][q % 3]);
            if (q === 1 || q === 4 || q === 6) { const c = [['#e3d4b0', '#f3ecda'], ['#b7663f', '#f0e2c8'], ['#d9b765', '#f5eed9']][q % 3]; for (let x = 6; x < 250; x += 16) r(x, 22, 16, q === 4 ? 82 : 46, c[(x - 6) / 16 % 2], 't'); r(6, q === 4 ? 100 : 64, 244, 5, 'rgba(60,40,20,0.35)'); }   // platnena senčila
            if (q === 2 || q === 6) box_(30, 158, 70); if (q === 5) { ac(192, 120, 46, 34); } if (q === 3) { r(60, 120, 40, 48, 'rgba(60,50,40,0.55)', 't'); r(150, 112, 26, 56, '#51703f', 't'); }
            r(0, 168, 256, 88, '#f0eee8'); r(0, 166, 256, 9, '#fbfaf6', 't'); r(0, 175, 256, 4, 'rgba(30,28,24,0.3)'); gr(0, 236, 256, 20, 'rgba(30,28,24,0)', 'rgba(30,28,24,0.2)'); r(0, 22, 6, 234, '#e6e3da'); r(250, 22, 6, 234, '#dedbd2'); });
          cell(q * 256, 768, 256, '#efece4', () => {   // D: petdeseta do sedemdeseta: široko okno z roleto, pod njim barvna plošča, navpični pasovi
            r(0, 0, 18, 256, '#f8f5ee', 't'); r(18, 0, 4, 256, 'rgba(40,34,26,0.22)'); r(34, 60, 188, 192, '#dcd7cb', 't'); gl(40, 66, 176, 118, 3, 1, [1, 0, 2, 0, 1, 2, 0, 0][q]);
            const k = [0.12, 0.3, 0.12, 1, 0.45, 0.12, 0.62, 0.12][q]; r(40, 66, 176, 118 * k, '#e2dfd6', 's'); for (let y = 70; y < 66 + 118 * k; y += 6) r(40, y, 176, 1.5, 'rgba(30,30,30,0.28)'); r(34, 54, 188, 9, '#e9e5da', 't'); r(34, 63, 188, 3, 'rgba(30,28,24,0.4)');
            r(30, 184, 196, 8, '#faf7ef', 't'); under(30, 192, 196); r(40, 198, 176, 50, '#dadad6', 's'); r(127, 198, 2, 50, 'rgba(20,20,20,0.3)'); if (q === 5) box_(60, 172, 120); if (q === 7) ac(150, 204, 58, 40); });
        }
        op(0, 88, 46, 168, 208, 256, 0.3); op(1, 76, 40, 180, 250, 256, 0.32); op(2, 6, 22, 250, 167, 256, 1.2); op(3, 40, 66, 216, 184, 256, 0.2);
        // pritličja 4,2 m, osem različic: izložbi, vhod, garaža, steklena stena, spuščena rolojska vrata, okna z rešetko, gladek zid (brez napisov)
        const good = (x, y, w, h) => { gr(x, y + h * 0.5, w, h * 0.5, 'rgba(244,214,160,0.05)', 'rgba(244,214,160,0.3)'); for (let q = x + 8; q < x + w - 14; q += 15 + Rt() * 12) { const hh = 14 + Rt() * h * 0.34; r(q, y + h - hh, 8 + Rt() * 8, hh, ['rgba(150,96,70,0.55)', 'rgba(224,206,170,0.6)', 'rgba(92,112,96,0.55)', 'rgba(190,190,196,0.5)'][Math.floor(Rt() * 4)]); } };
        const door = (x, y, w, h, c) => { r(x - 12, y - 12, w + 24, h + 12, '#ddd5c4', 't'); r(x, y, w, h, c, 't'); gl(x, y, w, 34, 2, 1, 0); r(x + w / 2 - 2, y + 34, 4, h - 34, 'rgba(20,14,8,0.5)'); for (const q of [x + 8, x + w / 2 + 6]) for (const [y0, y1] of [[y + 46, y + 100], [y + 112, y + h - 10]]) { g.strokeStyle = 'rgba(20,14,8,0.5)'; g.lineWidth = 3; g.strokeRect(q, y0, w / 2 - 14, y1 - y0); } r(x + w / 2 + 6, y + 104, 4, 12, '#d8c27a', 't'); };
        const lam = (x, y) => { r(x - 3, y - 6, 6, 8, '#3a3c40', 't'); r(x - 6, y + 2, 12, 18, '#ffe9bd', 't'); r(x - 7, y, 14, 3, '#3a3c40', 't'); r(x - 7, y + 20, 14, 3, '#3a3c40', 't'); };
        const roll = (x, y, w, h) => { gr(x, y, w, h, '#a9adb0', '#c3c6c8', 't'); for (let q = y + 4; q < y + h; q += 8) { r(x, q, w, 2, 'rgba(30,32,36,0.35)'); r(x, q + 2, w, 1.5, 'rgba(255,255,255,0.35)'); } r(x, y + h - 8, w, 8, '#85898d', 't'); };
        for (let q = 0; q < 8; q++) cell((q % 4) * 512, 1024 + (q >> 2) * 256, 512, '#ece7db', () => {
          for (let y = 26, k = 0; y < 226; y += 30, k++) { r(0, y, 512, 3, 'rgba(60,50,36,0.22)'); r(0, y + 3, 512, 1.5, 'rgba(255,255,255,0.3)'); if (q !== 4 && q !== 7) for (let x = (k % 2) * 34; x < 512; x += 68) r(x, y + 3, 2.5, 27, 'rgba(60,50,36,0.18)'); }
          r(0, 226, 512, 30, '#b5ab98', 't'); r(0, 224, 512, 3, 'rgba(255,255,255,0.4)');   // kamnit podstavek
          if (q === 0 || q === 5) { r(40, 32, 286, 224, '#d8d0be', 't'); if (q === 0) { gl(52, 44, 262, 164, 3, 1, 0, '#3f4a44'); good(52, 44, 262, 164); } else roll(52, 44, 262, 164); r(52, 208, 262, 48, '#a89f8c', 't'); r(40, 206, 286, 6, '#e9e2d2', 't'); door(376, 54, 84, 202, q ? '#4c5a52' : '#6d5238'); }
          else if (q === 1) { for (const x of [36, 276]) { r(x - 10, 34, 220, 222, '#d5cdbb', 't'); gl(x, 46, 200, 164, 2, 1, 0, '#5b4634'); good(x, 46, 200, 164); r(x, 210, 200, 46, '#5b4634', 't'); } }
          else if (q === 2) { r(150, 20, 212, 236, '#ded6c6', 't'); r(140, 12, 232, 12, '#f4eee0', 't'); r(140, 24, 232, 4, 'rgba(40,34,26,0.4)'); door(186, 44, 140, 212, '#4a3626'); lam(122, 90); lam(390, 90); for (const x of [70, 410]) { r(x, 214, 36, 42, '#c9b89a', 't'); for (let n = 0; n < 40; n++) r(x - 4 + Rt() * 38, 158 + Rt() * 58, 7, 6, ['#456136', '#587844', '#37502c'][n % 3], 't'); } }
          else if (q === 3) { r(50, 38, 412, 218, '#cfc8b8', 't'); roll(62, 50, 388, 206); }
          else if (q === 4) { r(16, 34, 480, 206, '#e3dccd', 't'); gl(24, 44, 464, 190, 5, 1, 1, '#33383c'); gr(24, 150, 464, 84, 'rgba(250,214,150,0)', 'rgba(250,214,150,0.3)'); for (let x = 40; x < 470; x += 58) { r(x, 196, 30, 5, '#8a6a4a', 't'); r(x + 13, 200, 4, 34, '#5c4632', 't'); r(x - 6, 184, 6, 50, 'rgba(50,40,30,0.7)', 't'); } }
          else if (q === 6) { for (const x of [48, 192]) { r(x - 8, 70, 96, 122, '#ded6c6', 't'); gl(x, 78, 80, 106, 2, 2, 2); for (let y = 84; y < 184; y += 12) r(x, y, 80, 2, '#3b3e40', 't'); for (let k = x + 8; k < x + 80; k += 12) r(k, 78, 2.5, 106, '#3b3e40', 't'); r(x - 10, 188, 100, 8, '#f3ede0', 't'); } door(352, 54, 96, 202, '#39506a'); }
          else { r(196, 60, 120, 150, '#ded6c6', 't'); gl(208, 72, 96, 126, 2, 2, 1); r(192, 198, 128, 9, '#f3ede0', 't'); for (let n = 0; n < 420; n++) { const x = Rt() * 150, y = 256 - Rt() * Rt() * 230; r(n % 2 ? x : 512 - x, y, 8, 7, ['#456136', '#587844', '#37502c', '#6a8a4e'][n % 4], 't'); } }
          gr(0, 0, 512, 24, 'rgba(30,26,20,0.32)', 'rgba(30,26,20,0)'); });
        [[52, 44, 314, 208], [36, 46, 476, 210, 0.05], [186, 44, 326, 256, 0.5], [62, 50, 450, 256, 0.45], [24, 44, 488, 234], [52, 44, 314, 208, 0.15], [48, 78, 128, 184, 0.2], [208, 72, 304, 198, 0.25]].forEach((o, q) => op(4 + q, o[0], o[1], o[2], o[3], 512, o[4] || 0.35));
        for (let q = 0; q < 8; q++) {
          cell(q * 256, 1536, 256, '#eef0f1', () => {   // stavba ob boksih (q 0–3 garaža, 4–7 zgornje nadstropje)
            if (q < 4) { r(0, 0, 256, 34, '#e3e6e8', 't'); r(0, 34, 256, 4, 'rgba(20,24,28,0.4)'); r(10, 38, 236, 218, '#c4c8cb', 't'); gr(20, 46, 216, 210, '#20242a', '#3a4048', 't'); for (let y = 0; y < 4 + q * 2; y++) { r(20, 46 + y * 12, 216, 10, '#d5d8da', 't'); r(20, 56 + y * 12, 216, 2, '#8d9296', 't'); }
              r(34, 60, 60, 4, '#eaf2ff', 't'); r(160, 60, 60, 4, '#eaf2ff', 't'); if (q % 2) { r(150, 176, 74, 74, '#7a2f2c', 't'); for (let y = 0; y < 4; y++) r(154, 182 + y * 17, 66, 2, 'rgba(255,255,255,0.4)', 't'); } else { r(36, 190, 50, 60, '#5b6470', 't'); r(100, 170, 8, 80, '#aeb4ba', 't'); } r(0, 38, 10, 218, '#f6f7f8', 't'); r(246, 38, 10, 218, '#dfe2e4', 't'); }
            else { r(0, 0, 256, 20, '#e6e9ea', 't'); r(0, 20, 256, 4, 'rgba(20,24,28,0.35)'); gl(8, 40, 240, 168, 4, 1, [0, 1, 2, 3][q - 4], '#6b7278'); r(0, 208, 256, 8, '#fbfcfc', 't'); r(0, 216, 256, 40, '#dfe3e5', 't'); for (let x = 32; x < 256; x += 64) r(x, 216, 2, 40, 'rgba(20,24,28,0.25)'); } });
          cell(q * 256, 1792, 256, '#eeeeea', () => {   // velike sodobne stavbe: pas stekla, plošča nadstropja, navpične lamele
            r(0, 0, 256, 34, '#f4f3ef', 't'); r(0, 34, 256, 5, 'rgba(24,28,34,0.45)'); gl(0, 39, 256, 176, 3, q % 3 ? 1 : 2, [0, 2, 0, 1, 0, 3, 0, 2][q], q % 2 ? '#5a6168' : '#e8e8e4'); r(0, 215, 256, 41, '#e6e5e0', 't'); r(0, 213, 256, 4, '#ffffff', 't'); gr(0, 236, 256, 20, 'rgba(24,28,34,0)', 'rgba(24,28,34,0.22)');
            if (q === 3 || q === 6) for (let x = 6; x < 256; x += 21) { r(x + 5, 39, 4, 176, 'rgba(20,24,28,0.35)'); r(x, 39, 6, 176, '#dcd8cc', 't'); } });
        }
        op(12, 20, 46, 236, 256, 256, 1.6); op(13, 8, 40, 248, 208, 256, 0.3); op(14, 0, 39, 256, 215, 256, 0.35);
      }, true); pro.wrapS = pro.wrapT = THREE.ClampToEdgeWrapping;
      const mcM = new THREE.CanvasTexture(mask); mcM.anisotropy = 2; out.ownTex.push(mcM);
      const ms = [
      // ravna streha 8 × 8 m: trakovi bitumna, prod v krpah, zaplate, zlivi vode
      cv(256, 256, 3305, '#a9a7a2', (g, Rt, w, h) => { for (let q = 0; q < 26; q++) { g.fillStyle = Rt() < 0.5 ? 'rgba(210,204,192,0.07)' : 'rgba(70,70,72,0.05)'; g.beginPath(); g.ellipse(Rt() * w, Rt() * h, 14 + Rt() * 40, 10 + Rt() * 26, Rt() * 3, 0, 7); g.fill(); } grain(g, Rt, w, h, 6000, 0.12);
        for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(52,52,54,0.34)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 2, 0, 1.5, h); } for (let q = 0; q < 6; q++) { g.fillStyle = ['rgba(120,118,112,0.6)', 'rgba(196,192,182,0.5)'][q % 2]; g.fillRect(Rt() * 220, Rt() * 220, 14 + Rt() * 40, 12 + Rt() * 26); } }),
      // korci: vrste s senco, posamezni opečnati toni
      cv(256, 256, 3306, '#b3704e', (g, Rt, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 21.33) { const t = Rt(); g.fillStyle = t < 0.2 ? '#9c5f42' : t < 0.42 ? '#c98a63' : t < 0.55 ? '#d2a07c' : '#b87552'; g.fillRect(x, y, 21.33, 32); g.fillStyle = 'rgba(48,24,14,0.5)'; g.fillRect(x, y, 4, 32); g.fillStyle = 'rgba(255,236,214,0.24)'; g.fillRect(x + 9, y, 5, 32); g.fillStyle = 'rgba(48,24,14,0.42)'; g.fillRect(x, y + 27, 21.33, 5); } grain(g, Rt, w, h, 1500, 0.08); }), shT];
      // en material za vse: vrsta po mestu (floor(v / 64)); ista izbira velja tudi za luči v oknih (Render: litWindows bere texture2D( map, vUv ))
      const mA = new THREE.MeshLambertMaterial({ map: pro, vertexColors: true }), N = mcQ.length;
      mA.onBeforeCompile = (sh) => { ms.forEach((t, q) => { sh.uniforms['mcF' + (q + 4)] = { value: t }; }); sh.uniforms.mcM = { value: mcM }; sh.uniforms.mcQ = { value: mcQ }; sh.uniforms.mcE = { value: mcE }; for (const k of ['mcRn', 'mcNi', 'mcS', 'mcB', 'mcTop', 'mcHor']) sh.uniforms[k] = mcU[k];
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 mcP; varying vec2 mcXZ;').replace('#include <project_vertex>', '#include <project_vertex>\nmcP = mvPosition.xyz; mcXZ = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', `#include <shadowmask_pars_fragment>
uniform float mcRn; uniform float mcNi; uniform sampler2D mcM; uniform sampler2D mcF4; uniform sampler2D mcF5; uniform sampler2D mcF6; uniform sampler2D mcS; uniform vec4 mcB; uniform vec3 mcTop; uniform vec3 mcHor; uniform vec4 mcQ[ ${N} ]; uniform float mcE[ ${N} ]; varying vec3 mcP; varying vec2 mcXZ;
#if __VERSION__ >= 300
#define mcTx(s, q) textureGrad( s, q, dx, dy )
#define mcI(a, r) r = a[ int( id + 0.5 ) ];
#else
#ifdef TEXTURE_LOD_EXT
#define mcTx(s, q) texture2DGradEXT( s, q, dx, dy )
#else
#define mcTx(s, q) texture2D( s, q )
#endif
#define mcI(a, r) for ( int i = 0; i < ${N}; i ++ ) if ( abs( float( i ) - id ) < 0.5 ) r = a[ i ];
#endif
float mcGl = 0.0, mcUt = 0.0, mcFl = 99.0; vec3 mcVn = vec3( 0.0, 0.0, 1.0 );
float mcH( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
vec3 mcPal( float b ) { return b < 1.0 ? vec3( 0.56, 0.66, 0.58 ) : b < 2.0 ? vec3( 0.97, 0.96, 0.92 ) : b < 3.0 ? vec3( 0.5, 0.58, 0.66 ) : b < 4.0 ? vec3( 0.52, 0.4, 0.32 ) : b < 5.0 ? vec3( 0.36, 0.5, 0.43 ) : vec3( 0.78, 0.75, 0.68 ); }
vec4 mcPick( vec2 u ) { float t = floor( u.y / 64.0 ); vec2 dx = dFdx( u ), dy = dFdy( u );
  if ( t > 3.5 && t < 6.5 ) { if ( t < 4.5 ) { vec4 c = mcTx( mcF4, u ); c.rgb *= 1.0 - 0.3 * mcRn; return c; } if ( t < 5.5 ) return mcTx( mcF5, u ); return mcTx( mcF6, u ); }
  vec2 ce = floor( u ), f = fract( u ); float h = mcH( ce ), va = floor( h * 8.0 ), id = t, dp = 0.0, sd = 1.0, st = floor( ce.x / 32.0 ); vec2 gd = vec2( 8.0 ), o;
  mcFl = u.y - 64.0 * t - 32.0;
  if ( t < 2.5 ) { if ( va > 5.5 && va < 6.5 && fract( h * 57.0 ) > 0.4 ) va = 0.0; o = vec2( va, t ); }
  else if ( t < 3.5 ) { gd.x = 4.0; id = 4.0 + va; o = vec2( mod( va, 4.0 ), 4.0 + floor( va / 4.0 ) ); mcFl = f.y; }
  else if ( t < 7.5 ) { id = 3.0; o = vec2( va, 3.0 ); }
  else if ( t < 8.5 ) { id = 14.0; o = vec2( va, 7.0 ); }
  else { bool g0 = mcFl < 1.0; id = g0 ? 12.0 : 13.0; o = vec2( floor( h * 4.0 ) + ( g0 ? 0.0 : 4.0 ), 6.0 ); }
  vec3 a1 = dFdx( mcP ), a2 = dFdy( mcP ), n = normalize( cross( a1, a2 ) ), v = normalize( mcP ); if ( dot( n, v ) > 0.0 ) n = - n;
  mcVn = n; float de = dx.x * dy.y - dx.y * dy.x, rv = 0.0; vec4 r = vec4( 0.0 ); mcI( mcQ, r ) mcI( mcE, dp )
  dp *= 1.0 - smoothstep( 0.03, 0.09, length( dx ) + length( dy ) );   // daleč brez globine (sicer bi robovi migetali)
  if ( dp > 0.001 && abs( de ) > 1e-12 && f.x > r.x && f.y > r.y && f.x < r.z && f.y < r.w ) {
    vec3 T = ( a1 * dy.y - a2 * dx.y ) / de, B = ( a2 * dx.x - a1 * dy.x ) / de; T /= dot( T, T ); B /= dot( B, B );
    vec3 s = v * ( dp / max( - dot( v, n ), 0.06 ) ); vec2 e = vec2( dot( s, T ), dot( s, B ) ), k2 = ( mix( r.xy, r.zw, step( 0.0, e ) ) - f ) / ( e + vec2( 1e-6 ) ); float k = min( min( k2.x, k2.y ), 1.0 );
    if ( k < 1.0 ) rv = k2.x < k2.y ? 0.72 : e.y > 0.0 ? 0.46 : 0.97;
    f += e * k;
#if NUM_DIR_LIGHTS > 0
    vec3 L = directionalLights[ 0 ].direction; float ln = dot( L, n );
    if ( ln > 0.03 ) { L *= dp * k / ln; vec2 g = f + vec2( dot( L, T ), dot( L, B ) ), m = min( g - r.xy, r.zw - g ); sd = mix( 0.5, 1.0, smoothstep( -0.012, 0.012, min( m.x, m.y ) ) ); }
#endif
  }
  f = clamp( f, vec2( 0.003 ), vec2( 0.997 ) ); vec2 q = vec2( ( o.x + f.x ) / gd.x, 1.0 - ( o.y + 1.0 - f.y ) / 8.0 ); dx /= gd; dy /= gd;
  if ( rv > 0.0 ) { mcGl = 0.0; mcUt = 0.35; return vec4( vec3( 0.93, 0.91, 0.87 ) * rv * ( 0.55 + 0.45 * sd ), 1.0 ); }
  vec4 c = mcTx( map, q ), m = mcTx( mcM, q ); c.rgb *= mix( vec3( 1.0 ), mcPal( mod( st * 5.0 + floor( st / 6.0 ), 6.0 ) ), m.r ) * sd; mcGl = m.g; mcUt = max( m.b, m.r );
  if ( t < 8.5 ) { float pp = mod( u.x + 0.02, 7.0 ), fw = max( length( vec2( dx.x, dy.x ) * gd.x ), 0.004 ), pa = min( 1.0, 0.05 / fw );   // odtočna cev s senco ob vsakem sedmem oknu
    c.rgb *= 1.0 - 0.3 * pa * ( 1.0 - smoothstep( 0.05, 0.075 + fw, pp ) ); float pm = pa * ( 1.0 - smoothstep( 0.038 - fw * 0.5, 0.038 + fw * 0.5, pp ) );
    if ( pm > 0.003 ) { c.rgb = mix( c.rgb, ( mod( st, 3.0 ) < 1.0 ? vec3( 0.4, 0.31, 0.24 ) : vec3( 0.55, 0.55, 0.53 ) ) * ( 0.62 + 0.55 * sin( clamp( pp / 0.038, 0.0, 1.0 ) * 3.14 ) ), pm ); mcGl *= 1.0 - pm; mcUt = max( mcUt, pm ); } }
  return c; }`)
          .replace('#include <map_fragment>', 'diffuseColor *= mapTexelToLinear( mcPick( vUv ) );')
          .replace('#include <color_fragment>', '#include <color_fragment>\n{ float mx = max( vColor.r, max( vColor.g, vColor.b ) ); diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( mx ) / max( vColor.rgb, vec3( 0.05 ) ), mcUt ); }')
          .replace('#include <envmap_fragment>', `#include <envmap_fragment>
if ( mcFl < 90.0 ) { vec3 v = normalize( mcP ); float up = dot( v, ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), fr = 0.1 + 0.8 * pow( 1.0 - clamp( - dot( v, mcVn ), 0.0, 1.0 ), 3.0 );
  vec3 sk = mix( mcHor * 0.42, mix( mcHor, mcTop, clamp( up * 2.0, 0.0, 1.0 ) ) * 0.85, smoothstep( -0.25, 0.08, up ) );
  outgoingLight = mix( outgoingLight, sk, mcGl * fr );
  if ( mcNi > 0.0 ) { vec3 wn = ( vec4( mcVn, 0.0 ) * viewMatrix ).xyz; float lg = texture2D( mcS, ( mcXZ + wn.xz * 3.0 - mcB.xy ) * mcB.zw ).g;
    outgoingLight += diffuseColor.rgb * vec3( 1.0, 0.68, 0.37 ) * ( mcNi * ( lg * 1.25 * exp( - max( mcFl, 0.0 ) * 0.42 ) + 0.05 ) );
    float wh = mcH( floor( vUv ) + floor( dot( vColor.rgb, vec3( 7.1, 3.7, 5.3 ) ) * 4.0 + 0.5 ) * 3.0 + 0.5 ), wb = dot( diffuseColor.rgb, vec3( 0.33 ) );   // (prižgana okna: približno polovica celic, v pritličju več; ocena)
    outgoingLight += mix( vec3( 1.0, 0.55, 0.22 ), vec3( 1.0, 0.8, 0.5 ), fract( wh * 7.3 ) ) * ( mcNi * mcGl * step( mcFl < 1.0 ? 0.3 : 0.5, wh ) * ( 0.3 + 0.4 * fract( wh * 13.7 ) ) * ( 0.7 + 1.4 * wb ) ); } }`)
          .replace('#include <emissivemap_fragment>', '\n#undef texture2D\n#define texture2D(s, u) mcPick( u )\n#include <emissivemap_fragment>\n').replace('#include <lightmap_fragment>', '\n#undef texture2D\n#if __VERSION__ >= 300\n#define texture2D texture\n#endif\n#include <lightmap_fragment>'); };
      mA.customProgramCacheKey = () => 'mc-stavbe'; mA.extensions = { derivatives: true, shaderTextureLOD: true }; add(FA, mA, true, true); add(FB, mA, false, true);
      if (out.dyn.tunnel && !tunF.empty) { const mB = new THREE.MeshLambertMaterial({ map: pro, vertexColors: true }); mB.onBeforeCompile = mA.onBeforeCompile; mB.customProgramCacheKey = mA.customProgramCacheKey; mB.extensions = mA.extensions;   // zidovi nad predorom: v predoru zbledijo s pokrovom
        const w = new THREE.Mesh(tunF.geometry(), mB); w.receiveShadow = true; w.matrixAutoUpdate = false; out.dyn.tunnel.mesh.add(w); out.dyn.tunnel.mats = [mB]; }
      // skupen izrez DE: spodaj ograje, gladek omet, markiza, cvetlična korita (ponovljivo po u), zgoraj palmov list in listnata krpa
      // enaka slika kot surovi podatki: letni časi igre imajo sliko, ki je v povprečju zelenkasta, za travo (jeseni oranžna ograja in balkoni, pozimi sneg namesto izrezov), podatke pa pustijo pri miru
      const raw = (t) => { const c = t.image, q = new THREE.DataTexture().copy(t); q.image = { data: new Uint8Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer), width: c.width, height: c.height }; q.needsUpdate = true; out.ownTex.push(q); return q; };
      const dt = raw(cv(512, 512, 3307, '', (g, Rt, w) => { const Y = (v) => 512 - v * 512;
        g.fillStyle = '#ffffff'; g.fillRect(0, Y(0.125), w, 5); g.fillRect(0, Y(0.125) + 9, w, 3); g.fillRect(0, 505, w, 7); for (let x = 0; x < w; x += 16) { g.fillRect(x, Y(0.125), 6, 64); g.fillRect(x + 6, Y(0.07), 10, 4); }
        g.fillStyle = '#f6f3ec'; g.fillRect(0, Y(0.25), w, 64); for (let q = 0; q < 900; q++) { g.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.3)' : 'rgba(70,60,46,0.08)'; g.fillRect(Rt() * w, Y(0.25) + Rt() * 62, 2 + Rt() * 8, 1.5); } G2(g, 0, Y(0.16), w, 18, 'rgba(70,60,46,0)', 'rgba(70,60,46,0.18)');
        for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f7f2e6' : '#ffffff'; g.fillRect(x, Y(0.375), 32, 64); if (!((x / 32) % 2)) { g.fillStyle = 'rgba(120,110,100,0.28)'; g.fillRect(x, Y(0.375), 32, 64); } }
        for (let q = 0; q < 1500; q++) { const t = Rt(); g.fillStyle = t < 0.09 ? '#c8486a' : t < 0.14 ? '#e6dfd2' : t < 0.5 ? '#55743c' : t < 0.8 ? '#6f8f4c' : '#3f5a30'; const x = Rt() * w, y = Y(0.385) - Math.pow(Rt(), 1.5) * 44; g.beginPath(); g.ellipse(x, y, 3 + Rt() * 5, 2 + Rt() * 3, Rt() * 3, 0, 7); g.fill(); }
        // palmov list (0–256): rebro in lističi, ki se proti konici krajšajo; pecelj levo
        g.lineCap = 'round'; for (let x = 14; x < 250; x += 6.6) { const f = x / 256, l = 112 * Math.min(1, f * 3.4 + 0.25) * Math.pow(1 - f, 0.55); for (const sg of [-1, 1]) { g.strokeStyle = ['#7f9a4e', '#93ab5c', '#6a863f', '#a3b56c'][Math.floor(Rt() * 4)]; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + l * 0.35, 128 + sg * l * 0.55, Math.min(253, x + l * 0.62), 128 + sg * l * (0.92 + Rt() * 0.12)); g.stroke(); } }
        g.strokeStyle = '#b7b27a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 128); g.lineTo(60, 128); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(60, 128); g.lineTo(240, 128); g.stroke();
        // listnata krpa (256–512): šopi listov z luknjami in temnimi špranjami, rob razcefran (gladek obris je dal krošnje kot iz gline)
        { const leaf = (x, y, a, l, wd, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a - 0.75) * l * 0.62, y + Math.sin(a - 0.75) * l * 0.62 * wd, x + Math.cos(a) * l, y + Math.sin(a) * l); g.quadraticCurveTo(x + Math.cos(a + 0.75) * l * 0.62, y + Math.sin(a + 0.75) * l * 0.62 * wd, x, y); g.fill(); };
          for (let q = 0; q < 150; q++) { const a = Rt() * 6.283, d2 = Math.sqrt(Rt()) * 74; leaf(384 + Math.cos(a) * d2, 128 + Math.sin(a) * d2, Rt() * 6.283, 14 + Rt() * 12, 1, Rt() < 0.5 ? '#2a3c22' : '#35492a'); }
          const S = []; for (let q = 0; q < 58; q++) { const a = q * 2.39996 + Rt() * 0.5, d2 = Math.sqrt((q + 0.5) / 58) * (92 + Rt() * 12); S.push([384 + Math.cos(a) * d2, 128 + Math.sin(a) * d2, 15 + Rt() * 9, 0.8 + Rt() * 0.4]); } S.sort((u, v) => u[3] - v[3]);
          for (const [x, y, r0, k] of S) { const a0 = Rt() * 6.283, C = k < 0.92 ? ['#33482a', '#4c6636', '#617e44'] : k < 1.08 ? ['#3b5230', '#5f7d43', '#7d9c57'] : ['#435c35', '#789653', '#a3bf74'];
            for (let ring = 0; ring < 3; ring++) { const m = ring ? 9 - ring * 2 : 11; for (let q = 0; q < m; q++) leaf(x + (Rt() - 0.5) * 5, y + (Rt() - 0.5) * 5, a0 + ring * 0.5 + q / m * 6.283 + (Rt() - 0.5) * 0.35, r0 * (1.12 - ring * 0.3) * (0.8 + Rt() * 0.4), 1, C[ring]); } } } }));
      // izrezi s polno barvo tudi pod prozornim (žice in listi brez temnih robov); K: nižja ločljivost pri nizkih podrobnostih
      const cut = (w, h, sm, draw, rgb) => { const K = LOW ? 0.5 : 1, c = document.createElement('canvas'); c.width = w * K; c.height = h * K; const g = c.getContext('2d'); g.scale(K, K); draw(g, rng(sm), w, h);
        const a = g.getImageData(0, 0, c.width, c.height).data; for (let q = 0; q < a.length; q += 4) if (!a[q + 3]) { a[q] = rgb[0]; a[q + 1] = rgb[1]; a[q + 2] = rgb[2]; }
        const t = new THREE.DataTexture(new Uint8Array(a.buffer), c.width, c.height, THREE.RGBAFormat); t.flipY = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.facade.anisotropy; t.encoding = tex.facade.encoding; t.needsUpdate = true; out.ownTex.push(t); return t; };
      // druga slika izrezov (v od 2 do 3), 1024 × 1024, 128 px na meter: spodaj trije pasovi jeklene ograje (valovit profil, spoji na 4 m, vijaki, odrgnine), nad njimi zgornji rob
      const dk = cut(1024, 1024, 3308, (g, Rt, w) => { g.fillStyle = '#2b2e31'; g.fillRect(0, 878, w, 146); for (let x = 0; x < w; x += 256) { g.fillStyle = '#6d747a'; g.fillRect(x + 121, 880, 14, 144); }
        for (let r = 0; r < 3; r++) { const y = 880 + r * 43; for (let q = 0; q < 2; q++) { const x = ((r * 256 + 128) % 512) + q * 512; for (const ox of [0, -w]) { const k = g.createLinearGradient(0, y, 0, y + 40), t = Rt();
              [[0, '#e6e9eb'], [0.06, '#bcc2c7'], [0.2, '#dadee1'], [0.36, '#a6adb3'], [0.5, '#737b82'], [0.62, '#b7bdc3'], [0.74, '#d4d9dc'], [0.9, '#8f979d'], [1, '#5b6269']].forEach((c) => k.addColorStop(c[0], c[1])); g.fillStyle = k; g.fillRect(x + ox, y, 512, 40);
              if (!ox) g.fillStyle = t < 0.4 ? 'rgba(60,70,80,' + (0.05 + t * 0.2) + ')' : 'rgba(255,250,240,' + (t - 0.4) * 0.3 + ')'; g.fillRect(x + ox, y, 512, 40);
              g.fillStyle = 'rgba(24,28,32,0.55)'; g.fillRect(x + ox - 1, y, 2, 40); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x + ox + 1, y, 2, 40);
              for (const bx of [-14, -6, 8, 16]) for (const by of [9, 29]) { g.fillStyle = 'rgba(30,34,38,0.5)'; g.fillRect(x + ox + bx, y + by + 1, 3, 3); g.fillStyle = '#eef1f3'; g.fillRect(x + ox + bx, y + by, 3, 2); } } }
          for (let x = 128; x < w; x += 256) { g.fillStyle = '#3c4247'; g.fillRect(x - 3, y + 17, 6, 5); g.fillStyle = '#e4e7e9'; g.fillRect(x - 2, y + 17, 4, 2); g.fillStyle = 'rgba(92,70,48,0.2)'; g.fillRect(x - 1, y + 22, 2, 17); }
          for (let q = 0; q < 9; q++) { g.fillStyle = 'rgba(24,24,26,' + (0.08 + Rt() * 0.2) + ')'; g.fillRect(Rt() * w, y + 4 + Rt() * 30, 30 + Rt() * 190, 1 + Rt() * 3); } for (let q = 0; q < 26; q++) { g.fillStyle = Rt() < 0.3 ? 'rgba(140,88,50,0.26)' : 'rgba(70,62,52,0.13)'; g.fillRect(Rt() * w, y + Rt() * 26, 1 + Rt() * 3, 5 + Rt() * 13); } }
        G2(g, 0, 990, w, 34, 'rgba(20,20,20,0)', 'rgba(20,20,20,0.6)');
        g.fillStyle = '#c6cbcf'; g.fillRect(0, 854, w, 24); g.fillStyle = '#8b9298'; g.fillRect(0, 864, w, 3); for (let x = 128; x < w; x += 256) { g.fillStyle = '#7a8187'; g.fillRect(x - 7, 854, 14, 14); }
        const C = (i, f) => { g.save(); g.translate(i % 8 * 128, (i >> 3) * 128); g.beginPath(); g.rect(0, 0, 128, 128); g.clip(); f(); g.restore(); }, F = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, O = (c, x, y, r, q) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q === undefined ? r : q, 0, 0, TAU); g.fill(); }, A = (c, l, x, y, r) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }, Y = (c, l, ...q) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) g.lineTo(q[k], q[k + 1]); g.stroke(); }, V = (c, ...q) => { g.fillStyle = c; g.beginPath(); g.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) g.lineTo(q[k], q[k + 1]); g.fill(); },
          B = (n, cs, x0, y0, x1, y1, r0, r1) => { for (let k = 0; k < n; k++) O(cs[Math.floor(Rt() * cs.length)], x0 + Rt() * (x1 - x0), y0 + Rt() * (y1 - y0), r0 + Rt() * (r1 - r0)); }, GZ = ['#2f4a22', '#3f6130', '#547a3a', '#6d9148'], CV = ['#d8413c', '#e7697f', '#f3eee6', '#e9b23a'];
        C(0, () => { F('#6a6c6c', 0, 0, 128, 128); F('#3d3f40', 3, 3, 122, 122); for (let r = 57; r > 20; r -= 9) A('#85888a', 4, 64, 64, r); O('#3b2e20', 64, 64, 17); });   // rešetka drevesa
        C(1, () => { F('#d5d8da', 0, 0, 128, 128); O('#34383c', 64, 64, 53); for (let a = 0; a < 5; a++) O('#6c7378', 64 + Math.cos(a * TAU / 5) * 27, 64 + Math.sin(a * TAU / 5) * 27, 15); O('#8d9498', 64, 64, 11); for (const r of [22, 37, 52]) A('#c9cdd0', 2, 64, 64, r); });   // ventilator
        C(2, () => { F('#c4c8cb', 0, 0, 128, 128); for (let y = 8; y < 120; y += 12) { F('#5a6065', 8, y, 112, 5); F('#e4e7e9', 8, y + 5, 112, 3); } F('#a5aaae', 62, 4, 4, 120); });   // lamele
        C(3, () => { F('#c8ccd0', 0, 0, 128, 128); F('#1d2c49', 5, 5, 118, 118); for (let x = 5; x < 124; x += 19.6) { F('#5e76a0', x, 5, 1.4, 118); F('#5e76a0', 5, x, 118, 1.4); } });   // sončne celice
        C(4, () => { F('#d8d8d4', 0, 0, 128, 128); G2(g, 8, 8, 112, 112, '#c3d3de', '#5f7c92'); for (const q of [43, 81]) { F('#e8e8e4', q, 8, 4, 112); F('#e8e8e4', 8, q, 112, 4); } });   // svetlobnik
        C(5, () => { F('#a4a6a6', 0, 0, 128, 128); F('#bfc2c3', 14, 14, 100, 96); F('#6c7072', 14, 110, 100, 5); F('#565b5e', 56, 88, 16, 8); });   // loputa
        C(6, () => { ['#8f6a43', '#7d5a38', '#9a744b', '#86623d', '#93704a'].forEach((c, k) => { F(c, 0, 5 + k * 25, 128, 18); F('rgba(255,240,215,0.25)', 0, 5 + k * 25, 128, 2); }); F('#4a4d50', 18, 0, 6, 128); F('#4a4d50', 104, 0, 6, 128); });   // letve klopi
        C(7, () => { F('#3a2d20', 0, 0, 128, 128); B(150, GZ, 0, 0, 128, 128, 5, 12); B(70, CV, 6, 6, 122, 122, 3, 5.5); });   // cvetje od zgoraj
        C(8, () => { B(70, GZ, 8, 72, 120, 124, 7, 13); B(34, GZ, 16, 50, 112, 90, 5, 9); B(46, CV, 10, 42, 118, 100, 3.5, 6); });   // cvetje ob strani
        C(9, () => { B(60, GZ.slice(0, 2), 24, 42, 104, 118, 10, 17); B(90, GZ, 16, 18, 112, 118, 5, 10); });   // grm
        C(11, () => { for (const x of [23, 104]) { O('#1d1e20', x, 107, 19); O('#9aa0a4', x, 107, 8); } Y('#8b9196', 5, 28, 36, 23, 104); V('#f2f2f2', 25, 34, 37, 34, 50, 90, 66, 92, 62, 72, 118, 62, 125, 78, 108, 92, 86, 104, 44, 104); V('#232427', 60, 71, 66, 58, 114, 54, 121, 63); Y('#2a2c2f', 5, 21, 29, 40, 26); Y('#c9ced2', 3, 30, 26, 25, 7); F('#b03a2e', 119, 66, 7, 7); });   // skuter ob strani
        C(12, () => { F('#1d1e20', 2, 57, 26, 14); F('#1d1e20', 102, 57, 24, 14); O('#f2f2f2', 34, 64, 15, 32); O('#ededed', 88, 64, 32, 28); O('#232427', 84, 64, 28, 18); Y('#2a2c2f', 7, 28, 14, 28, 114); });   // skuter od zgoraj
        C(13, () => { for (const [x, y] of [[64, 17], [64, 111], [17, 64], [111, 64]]) { O('#7b5b3c', x, y, 15); O('#9b774f', x, y, 11); } O('#b9b4a8', 64, 64, 32); O('#e9e6df', 64, 64, 30); });   // mizica s stoli
        C(14, () => { for (let r = 56; r > 8; r -= 8) { A('#8a7a5c', 8.5, 64, 64, r); A('#cdbd98', 4.5, 64, 64, r); } });   // zvita vrv
        C(15, () => { A('#f2efe9', 22, 64, 64, 46); for (let a = 0; a < 4; a++) { g.strokeStyle = '#d8402c'; g.lineWidth = 22; g.beginPath(); g.arc(64, 64, 46, a * TAU / 4 + 0.4, a * TAU / 4 + 1.17); g.stroke(); } });   // rešilni obroč
        C(16, () => { F('#e6e9ea', 0, 0, 128, 128); F('#3d6f9e', 0, 0, 128, 18); F('#fff6d8', 16, 22, 96, 10); for (const y of [46, 74]) for (const x of [22, 72]) { F('#8f979c', x, y, 34, 22); F('#2c4c70', x + 4, y + 4, 26, 14); } });   // priključek na pomolu
        C(18, () => { for (let k = 0; k < 8; k++) { F(['#a58a66', '#b59a74', '#967b58'][k % 3], 0, k * 16, 128, 16); F('#5d4a33', 0, k * 16 + 14, 128, 2); } F('#c9ced2', 0, 0, 7, 128); F('#c9ced2', 121, 0, 7, 128); });   // deske
        C(19, () => { for (let x = 8; x < 128; x += 32) F('#ecebe4', x, 0, 16, 128); g.globalCompositeOperation = 'destination-out'; B(46, ['#000'], 0, 0, 128, 128, 1, 3.4); });   // obrabljen prehod (4 proge = 4 m)
        C(21, () => { F('#efeee9', 0, 0, 128, 5); F('#efeee9', 0, 123, 128, 5); F('#efeee9', 0, 0, 4, 128); F('#efeee9', 124, 0, 4, 128); F('#e3c23c', 50, 10, 5, 40); F('#e3c23c', 73, 10, 5, 40); });   // obris mesta v boksih
        C(22, () => { F('#565a5f', 0, 0, 128, 128); F('#44484c', 5, 5, 118, 118); for (let k = 0; k < 26; k++) F('rgba(20,20,22,0.25)', 6 + Rt() * 90, 6 + Rt() * 112, 8 + Rt() * 24, 2); });   // preproga
        C(23, () => { F('#e8e8e8', 0, 0, 128, 128); F('#3a3d40', 0, 0, 128, 10); F('#3a3d40', 0, 118, 128, 10); for (let y = 16; y < 112; y += 16) { F('#c2c4c6', 8, y, 112, 12); F('#6d7276', 34, y + 4, 60, 3); } });   // voziček z orodjem
        C(24, () => { for (const x of [28, 100]) { A('#26282a', 5, x, 94, 25); O('#9aa0a4', x, 94, 4); } Y('#e8e8e8', 5, 28, 94, 52, 94, 84, 52, 42, 52, 28, 94); Y('#e8e8e8', 5, 54, 94, 40, 40); Y('#e8e8e8', 5, 100, 94, 80, 36); Y('#222426', 7, 32, 38, 48, 38); Y('#222426', 5, 72, 34, 90, 32); });   // kolo
        C(25, () => { F('#d9d4c8', 0, 0, 128, 128); F('#efebe1', 0, 0, 128, 14); F('#aaa496', 0, 14, 128, 3); for (let x = 12; x < 128; x += 26) F('#bdb7a9', x, 22, 4, 96); F('#9f998b', 0, 120, 128, 8); });   // korito
        C(26, () => { F('#a9b0a8', 0, 0, 128, 128); F('#c3c9c2', 0, 0, 128, 6); F('#7f867f', 63, 6, 3, 122); for (let y = 16; y < 40; y += 6) { F('#6d746d', 14, y, 36, 3); F('#6d746d', 78, y, 36, 3); } F('#3f4540', 55, 62, 5, 14); });   // omarica
        C(27, () => { F('#c9ced2', 20, 0, 13, 128); F('#c9ced2', 95, 0, 13, 128); for (let y = 8; y < 128; y += 20) F('#9aa1a6', 20, y, 88, 8); });   // lestev
        C(28, () => { for (let y = 0; y < 128; y += 32) { G2(g, 0, y, 128, 32, '#55585b', '#1c1d1f'); F('#0f1011', 0, y + 29, 128, 3); } });   // gume
        C(30, () => { F('#c5cace', 2, 8, 124, 8); F('#c5cace', 2, 100, 124, 7); F('#c5cace', 2, 8, 7, 114); F('#c5cace', 119, 8, 7, 114); for (let x = 15; x < 116; x += 10) F('#a9afb4', x, 12, 4, 92); F('#8a9196', 0, 120, 24, 7); F('#8a9196', 104, 120, 24, 7); });   // zaporna ograja
        C(31, () => { F('#355227', 0, 0, 128, 128); B(190, GZ, 0, 0, 128, 128, 4, 9); });   // živa meja
        C(32, () => { F('#e4e6e4', 0, 0, 128, 128); F('#5a605c', 0, 0, 128, 10); O('#2c302e', 40, 40, 13); O('#2c302e', 88, 40, 13); F('#8d938f', 0, 118, 128, 10); });   // zabojnik
        C(33, () => { for (let y = 0; y < 128; y += 32) { G2(g, 0, y, 128, 32, '#f6f4ee', '#9d9a92'); F('#17181a', 0, y + 28, 128, 4); for (let x = 5; x < 128; x += 16) F('rgba(50,48,44,0.3)', x, y + 7, 2, 15); } });   // pobarvane gume (barvo dajo oglišča)
        C(34, () => { O('#b4b1a9', 64, 64, 61); A('#eceae3', 15, 64, 64, 46); O('#0e0f10', 64, 64, 30); });   // skladovnica gum od zgoraj
      }, [150, 156, 162]);
      // mreža nad ograjo: 8 × 3 m, prosojna (daleč se zlije v tanko meglico), jeklene vrvi, stebri na 4 m, tanjši vmes
      const nt = cut(1024, 512, 3309, (g, Rt, w, h) => { g.strokeStyle = 'rgba(176,182,188,0.62)'; g.lineWidth = 1.3; for (let x = 6.4; x < w; x += 12.8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 8; y < h; y += 17) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (const y of [3, 44, 87, 172, 262, 352, 442]) { g.fillStyle = '#c8cdd1'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(60,66,72,0.8)'; g.fillRect(0, y + 3, w, 1.4); }
        for (let x = 128; x < w; x += 512) { g.fillStyle = '#848b91'; g.fillRect(x - 7, 0, 14, h); g.fillStyle = '#c0c6ca'; g.fillRect(x - 5, 0, 5, h); g.fillStyle = '#5d646a'; g.fillRect(x + 4, 0, 3, h); g.fillStyle = '#7b8288'; g.fillRect(x + 253, 87, 5, h); } }, [176, 182, 188]);
      const pick = (m, key, nl) => { m.onBeforeCompile = (sh) => { sh.uniforms.mcD1 = { value: dk };
      if (nl) { Object.assign(sh.uniforms, mcU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw; varying vec3 vMn;').replace('#include <project_vertex>', '#include <project_vertex>\nvMw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vMn = normal;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw; varying vec3 vMn; uniform sampler2D mcS; uniform vec4 mcB; uniform float mcNi;\n' + LU).replace('#include <envmap_fragment>', '#include <envmap_fragment>\nif ( mcNi > 0.0 ) outgoingLight += diffuseColor.rgb * vec3( 1.0, 0.74, 0.45 ) * mcNi * ( mcLu( vMw, vMn ) * 1.15 + 0.05 );'); }
      sh.fragmentShader = sh.fragmentShader.replace(/\( gl_FrontFacing \)/g, '( gl_FrontFacing || vUv.y > 2.2 )'); sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D mcD1;\n#if __VERSION__ >= 300\n#define mcTx(s) textureGrad( s, u, dx, dy )\n#else\n#define mcTx(s) texture2D( s, u )\n#endif\nvec4 mcPick( vec2 u ) { vec2 dx = dFdx( u ), dy = dFdy( u ); if ( u.y > 1.5 ) return mcTx( mcD1 ); return mcTx( map ); }').replace('#include <map_fragment>', 'diffuseColor *= mapTexelToLinear( mcPick( vUv ) );'); }; m.customProgramCacheKey = () => key; m.extensions = { derivatives: true }; return m; };
      const mD = pick(new THREE.MeshLambertMaterial({ map: dt, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 }), 'mc-izrez', true); add(DE, mD, true, true); add(DL, mD, false, true);
      add(NET, new THREE.MeshLambertMaterial({ map: nt, vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false }), false, true);
      // (senca po izrezu listov: brez tega so sence palm okrogle pege)
      const dD = pick(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: dt, alphaTest: 0.42 }), 'mc-izrez-senca'); for (const m of grp.children) if (m.material === mD) m.customDepthMaterial = dD; }
    if (!poolW.empty) { const m = new THREE.Mesh(poolW.geometry(), out.dyn.mcPool = pool(new THREE.MeshLambertMaterial({ color: 0x55b6da, vertexColors: true }))); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
  }

  // razdalja od črte vode (m, + na vodi) za obrežni pas s peno (js/world.js, shoreBand): stena obale stoji 1,6 m pred črto obale po OSM; samo do 260 m
  // od ceste (dlje je s ceste ni videti) in brez robov izreza podatkov
  function shore() {
    if (!P) prep();
    const S = P.sea, n = S.length, [bx0, bz0, bx1, bz1] = P.sb, C = 32, hash = new Map(), key = (a, b) => (a + 4096) * 8192 + b + 4096, far = 40;
    const onB = (q) => Math.abs(q[0] - bx0) < 3 || Math.abs(q[0] - bx1) < 3 || Math.abs(q[1] - bz0) < 3 || Math.abs(q[1] - bz1) < 3;
    const near = new Map(), ok = (x, z) => { const k = key(Math.floor(x / 40), Math.floor(z / 40)); let v = near.get(k); if (v === undefined) { v = false; for (let i = 0; i < T.N && !v; i += 8) v = Math.hypot(T.px[i] - x, T.pz[i] - z) < 260; near.set(k, v); } return v; };
    for (let e = 0; e < n; e++) { const a = S[e], b = S[(e + 1) % n]; if (onB(a) && onB(b)) continue;
      const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16));
      for (let s = 0; s < m; s++) { const ax = lerp(a[0], b[0], s / m), az = lerp(a[1], b[1], s / m), ex = lerp(a[0], b[0], (s + 1) / m), ez = lerp(a[1], b[1], (s + 1) / m); if (!ok(ax, az)) continue;
        const k = key(Math.floor((ax + ex) / 2 / C), Math.floor((az + ez) / 2 / C)); let L = hash.get(k); if (!L) hash.set(k, L = []); L.push(ax, az, ex - ax, ez - az); } }
    return (x, z) => { let best = far * far; const a0 = Math.floor(x / C), b0 = Math.floor(z / C);
      for (let b = b0 - 2; b <= b0 + 2; b++) for (let a = a0 - 2; a <= a0 + 2; a++) { const L = hash.get(key(a, b)); if (!L) continue;
        for (let q = 0; q < L.length; q += 4) { const vx = L[q + 2], vz = L[q + 3], t = clamp(((x - L[q]) * vx + (z - L[q + 1]) * vz) / (vx * vx + vz * vz || 1e-9), 0, 1), dx = x - L[q] - vx * t, dz = z - L[q + 1] - vz * t, dd = dx * dx + dz * dz; if (dd < best) best = dd; } }
      let w = false; for (let a = 0, b = n - 1; a < n; b = a++) { const p = S[a], q = S[b]; if ((p[1] > z) !== (q[1] > z) && x < p[0] + (z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])) w = !w; }
      return Math.sqrt(best) * (w ? 1 : -1) - 1.6; };
  }
  World.monaco = { H, lc: lcAt, shore, build };
})();
