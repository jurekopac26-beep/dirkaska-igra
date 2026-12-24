/* GARAŽA: VSA VRATA IN VSE ŠIPE (24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«). Samo garaža: dirka te datoteke ne naloži.
   Skupna pravila za vsa vozila, podatki na vozilo samo tam, kjer je treba (VOZ). Brez DOM in brez three.js: ista koda teče v
   tests/garage-odpiranje.test.js nad karoserijo iz Render.kitTry.

   VRATA: vsak razpon karoserije door* (doorL, doorR, door2L, door2R), trunk in tailgate se odpre na svojem tečaju (garage3d.js hinged);
   kar vozilo v resnici ima, pa ni svoj del modela, je v VOZ z razlogom (ne).
   ŠIPE (imena kot v popisu šip za trke, polje `sipe`: W, R, DL, DR, SL, SR):
     DL, DR (in D2L, D2R)   steklo v vratih: spust v vrata (garage3d.js winSet, ključ je ime razpona vrat)
     SL, SR, SL2 ...        bočno steklo zunaj vrat (zadnje bočno, steklo kabine): odklop, zadnji rob ~10 stopinj navzven
     TL, TR                 trikotna šipa pred vrati: odklop
     R                      zadnje steklo: v razponu trunk / tailgate gre z vrati; v lupini je vlepljeno in ostane zaprto
     W                      vetrobransko steklo: vlepljeno, ostane zaprto */
(function (root) {
  'use strict';
  // (steklo po barvi oglišča, kot render.js findGlass in garage3d.js isGl)
  const isGl = (c, i) => (Math.abs(c[i] - 0.1) < 0.02 && Math.abs(c[i + 1] - 0.13) < 0.02 && Math.abs(c[i + 2] - 0.19) < 0.02) || (Math.abs(c[i] - 0.04) < 0.02 && Math.abs(c[i + 1] - 0.05) < 0.02 && Math.abs(c[i + 2] - 0.08) < 0.02);
  const GLASS_IN = /^(body|door|quarter|fender|trunk|tailgate|screen|roof|cab)/;   // (razponi, ki nosijo šipe; ogledala, luči in brisalci ne)
  const LID = /^(trunk|tailgate)$/, POP = 10 * Math.PI / 180;
  const RAZLOG = {
    W: 'vetrobransko steklo je vlepljeno, v resnici se ne odpre',
    R: 'zadnje steklo je vlepljeno v karoserijo, v resnici se ne odpre',
    RV: 'zadnje steklo se odpre skupaj s prtljažnimi vrati',
    S: 'steklena streha je fiksna',
    T: 'ozek stekleni trak ob vetrobranskem stebričku je del okvirja, v resnici se ne odpre',
    D: 'odprto vozilo brez stranskih šip: steklo ob strani je bok vetrobrana, fiksno',
    razbita: 'razbita šipa se ne premika',
    lupina: 'zadnja stranska vrata so na modelu samo šiv na lupini, ne svoj del; rob se ne da čisto izrezati, za odpiranje jih je treba izrezati v modelu vozila (spremeni tudi dirko in golden)',
    skupaj: 'sprednja in zadnja stranska vrata so na modelu en del: odprejo se skupaj s sprednjimi (rob med njimi se ne da čisto izrezati)',
    drsna: 'drsna stranska vrata so na modelu samo šiv na lupini, ne svoj del',
    stara: 'stara karoserija iz enega kosa (brez delov): vrata in pokrovi niso svoj del',
    odprt: 'odprto vozilo brez vrat',
    brezSip: 'odprto vozilo brez stranskih šip',
    krilo: 'steklo vrat se odpre skupaj z vratnim krilom',
  };
  /* Podatki na vozilo (samo kjer skupno pravilo ne zadošča; metri, x naprej):
       zadnja: [x0, x1]   zadnja stranska vrata, ki so na modelu šiv na lupini (četrt ali lupina): steklo v tem območju se spusti kot v
                          vratih; vrata se odprejo kot navidezna (virt): kjer rob seka trikotnike lupine, se ti v garaži razrežejo (izrez, cut*)
       drsna: true        ta vrata so v resnici drsna: 11 cm ven in nazaj vzdolž vozila
       siv: x             sprednja in zadnja vrata sta en razpon door*: šiv med njimi; vsaka se odprejo posebej (virt)
       plosce: [...]      deli lupine, izrezani samo v garaži (plosce spodaj): vratna krila in šipe avtobusa, rolete nadgradnje
       ne: { kaj: razlog } kar vozilo ima, a se ne odpre */
  const VOZ = {
    kozorog: { zadnja: [-0.885, -0.25] }, mrmot: { zadnja: [-0.82, -0.2] }, zlatica: { zadnja: [-0.97, -0.22] }, merjasec: { zadnja: [-1.185, -0.16] },
    superkombi: { zadnja: [-0.99, -0.06], drsna: true }, mrozdirka: { zadnja: [-0.74, 0.0] }, tur: { zadnja: [-0.68, 0.08] },
    nosorogmt: { zadnja: [-1.0, 0.2], drsna: true },
    los4x4: { siv: -0.16 }, medved: { siv: 0.01 }, vran: { siv: -0.12 },
    kamen: { ne: { 'vrata zaboja': 'vrata zaboja so na modelu samo narisana' } },
    // (vozila iz prometa: v garaži jih ni, popis in test jih pokrijeta)
    pmestni: { zadnja: [-1.153, -0.333] }, pobli: { zadnja: [-1.211, -0.311] }, pkompaktnix: { zadnja: [-1.174, -0.274] }, pdruzinski: { zadnja: [-1.061, -0.161], drsna: true },
    pkompaktni: { zadnja: [-1.146, -0.246] }, pmalix: { zadnja: [-1.161, -0.261] }, pkupex: { zadnja: [-1.179, -0.279] }, pterenec: { zadnja: [-1.179, -0.279] },
    pokrogli: { zadnja: [-1.165, -0.325] }, pelektricni: { zadnja: [-1.039, -0.139] }, plimuzina: { zadnja: [-1.046, -0.146] },
  };
  /* PLOŠČE (VOZ.plosce): deli karoserije brez svojega razpona, izrezani iz nje po pravokotniku. { k: ključ, s: stran (-1 leva, 1 desna,
     0 zadek), m: najmanjši |z| (bok) ali največji x (zadek), a: [x0, x1] (zadek: [z0, z1]), y: [y0, y1], vrsta }
       'vrata'  krilo na pokončnem tečaju (tx: x tečaja, sg: smer), steklo gre z njim    'odklop'  šipa na zgornjem robu, spodnji rob ven
       'dol'    šipa se spusti (zloži pod spodnji rob okna)                             'gor'     roleta: dvigne se v zvitek nad odprtino
       'loputa' pokrov na zgornjem robu, odprt malo nad vodoravno                       'stopnica' pokrov na spodnjem robu, odprt vodoravno
     (zt: |z| ali |x| tečaja, ploskev pokrova; PREDAL: kar odpre pogled v prostor za seboj (NOTR), ne okno) */
  const TH_AV = 13 * Math.PI / 180, TH_PL = { odklop: TH_AV, loputa: 105 * Math.PI / 180, stopnica: -91 * Math.PI / 180 }, PREDAL = /^(gor|loputa|stopnica)$/;
  const BOKS = [[0.62, 2.08], [-0.88, 0.58], [-2.38, -0.92]], OMSP = [[-0.3, 0.7], [-1.3, -0.4]];   // (x: prtljažni prostori lastovke, spodnje omare gasilca)
  { const P = VOZ.lastovka = { plosce: [], neprosojno: true }, x0 = -5.8, w = (4.22 - x0) / 7, y = [1.63, 3.3];   // (potovalni avtobus: dve krili spredaj desno, po sedem šip na bok, voznikova)
    P.plosce.push({ k: 'doorR', s: 1, m: 1.1, a: [4.75, 5.235], y: [0.4, 2.885], vrsta: 'vrata', tx: 5.23, sg: 1 }, { k: 'door2R', s: 1, m: 1.1, a: [4.265, 4.75], y: [0.4, 2.885], vrsta: 'vrata', tx: 4.27, sg: -1 });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) P.plosce.push({ k: 'S' + (i + 1) + (s < 0 ? 'L' : 'R'), s, m: 1.14, a: [x0 + (6 - i) * w + 0.03, x0 + (7 - i) * w - 0.03], y, vrsta: 'odklop', zt: 1.185 });
    P.plosce.push({ k: 'VL', s: -1, m: 1.14, a: [4.32, 5.26], y: [1.63, 2.75], vrsta: 'dol' });
    for (const s of [-1, 1]) BOKS.forEach((a, i) => P.plosce.push({ k: 'PR' + (i + 1) + (s < 0 ? 'L' : 'R'), s, m: 1.24, a, y: [0.55, 1.35], vrsta: 'loputa', zt: 1.245 }));   // (prtljažni prostor med šivi na boku; pokrov motorja zadaj)
    P.plosce.push({ k: 'MOT', s: 0, m: -5.97, a: [-0.82, 0.82], y: [0.66, 1.36], vrsta: 'loputa', zt: 6 });
    const Q = VOZ.gasilec = { plosce: [] };   // (gasilsko vozilo: po tri rolete na bok, ena zadaj; med vodiloma, do ohišja zvitka; spodaj po dve omari, pokrov odprt je stopnica)
    for (const s of [-1, 1]) [[-0.25, 0.65], [-1.35, -0.45], [-2.8, -1.7]].forEach((a, i) => Q.plosce.push({ k: 'RO' + (i + 1) + (s < 0 ? 'L' : 'R'), s, m: 1.21, a, y: [1.55, 2.29], vrsta: 'gor' }));
    for (const s of [-1, 1]) OMSP.forEach((a, i) => Q.plosce.push({ k: 'OM' + (i + 1) + (s < 0 ? 'L' : 'R'), s, m: 1.21, a, y: [0.83, 1.25], vrsta: 'stopnica', zt: 1.22 }));
    Q.plosce.push({ k: 'ROZ', s: 0, m: -2.94, a: [-0.8, 0.8], y: [1.55, 2.29], vrsta: 'gor' }); }
  // (premik oglišča plošče pri odprtosti a: (polje, odmik, jeNormala), kot v hinged)
  function ploscaMv(D) { return (a) => {
    if (TH_PL[D.vrsta]) { const th = a * TH_PL[D.vrsta], c = Math.cos(th), n = Math.sin(th), yt = D.y[D.vrsta === 'stopnica' ? 0 : 1], e = D.s ? 2 : 0, s = D.s || -1, zt = s * D.zt;   // (zadek: isto po x)
      return (P, o, nor) => { const y = P[o + 1] - (nor ? 0 : yt), z = P[o + e] - (nor ? 0 : zt); P[o + 1] = (nor ? 0 : yt) + y * c + s * z * n; P[o + e] = (nor ? 0 : zt) + z * c - s * y * n; }; }
    const h = (D.y[1] - D.y[0]) * (D.vrsta === 'gor' ? 0.96 : 0.98) * a;
    return (P, o, nor) => { if (!nor) P[o + 1] = D.vrsta === 'gor' ? Math.min(P[o + 1] + h, Math.max(D.y[1], P[o + 1])) : Math.max(P[o + 1] - h, Math.min(D.y[0], P[o + 1])); }; }; }
  // (plošče v merilu k: vozilo, daljše od 6,4 m, je v garaži pomanjšan model (Render.garageK))
  const vMerilu = (L, k) => k === 1 ? L : L.map(D => Object.assign({}, D, { m: D.m * k, a: D.a.map(v => v * k), y: D.y.map(v => v * k), tx: D.tx * k, zt: D.zt * k }));
  // (izrez plošč iz lupine (R.body) v X; vratna krila v out kot navidezna vrata; kar je v isti ravnini kot izrezani
  //  trikotnik (pasovi, črte, senčenje), gre celo v isti mesh in v istem vrstnem redu, sicer bi se ploskvi na zaslonu prebijali)
  function plosceCut(L, p, R, X, out) {
    const G = L.map(D => { const i = D.s ? 0 : 2; return [v => v[i] - D.a[0], v => D.a[1] - v[i], v => v[1] - D.y[0], v => D.y[1] - v[1]]; }), nk = {}, kosi = new Map(), rav = [];
    const ravnina = ([a, b, c]) => { const u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]); return l > 1e-7 ? [n[0] / l, n[1] / l, n[2] / l, (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) / l] : null; };
    // (najprej poceni: trikotnik na strani plošče in čez njen pravokotnik, samo iz števil; razdalja vseh treh oglišč do ravnine)
    const sega = (D, o) => { const e = D.s ? 0 : 2; let a0 = 1e9, a1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = o; q < o + 9; q += 3) { if (D.s ? p[q + 2] * D.s < D.m : p[q] > D.m) return false; const a = p[q + e], y = p[q + 1]; if (a < a0) a0 = a; if (a > a1) a1 = a; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return a1 - D.a[0] > EPS && D.a[1] - a0 > EPS && y1 - D.y[0] > EPS && D.y[1] - y0 > EPS; };
    const vRavnini = (o, tol) => { for (const m of rav) { let q = o; while (q < o + 9 && Math.abs(m[0] * p[q] + m[1] * p[q + 1] + m[2] * p[q + 2] - m[3]) < tol) q += 3; if (q === o + 9) return true; } return false; };
    const razponi = [R.body && R.body.o, R.body && R.body.i].filter(Boolean);
    for (const r of razponi) for (let t = r[0] / 3; t < r[1] / 3; t++) { let P = null, rest = null; const cut = [];
      for (let q = 0; q < L.length; q++) { const D = L[q]; if (!sega(D, t * 9)) continue; if (!P) rest = [P = polyOf(p, t)];
        const nr = []; for (let c of rest) { for (const g of G[q]) { const h = split(c, g); if (h[1]) nr.push(h[1]); c = h[0]; if (!c) break; } if (c) cut.push([D, c]); } rest = nr; }
      if (cut.length) { kosi.set(t, [cut, rest]); if (!vRavnini(t * 9, 0.0005)) { const n = ravnina(P); if (n) rav.push(n); } } }
    if (kosi.size) for (const r of razponi) for (let t = r[0] / 3; t < r[1] / 3; t++) { const K = kosi.get(t); if (!K) { if (vRavnini(t * 9, 0.004)) cutAdd(X, t, polyOf(p, t), null, null); continue; } const [cut, rest] = K;
      for (const [D, c] of cut) { const vr = D.vrsta === 'vrata'; cutAdd(X, t, c, vr ? D.k : null, vr ? null : D.k); nk[D.k] = (nk[D.k] || 0) + 1; }
      for (const c of rest) cutAdd(X, t, c, null, null); }
    for (const D of L) if (D.vrsta === 'vrata' && nk[D.k]) { let z = 0; for (let i = 0; i < X.T.length; i++) if (X.own[i] === D.k) { const o = X.src[X.T[i]] * 9; for (let q = 0; q < 3; q++) z = Math.max(z, D.s * (X.W[i * 9 + q * 3] * p[o + 2] + X.W[i * 9 + q * 3 + 1] * p[o + 5] + X.W[i * 9 + q * 3 + 2] * p[o + 8])); }
      out[D.k] = { o: [0, 0], x: [], hinge: [[D.tx, D.y[0], D.s * z], [D.tx, D.y[1], D.s * z]], src: 'body', on: D.k, n: 0, nk: nk[D.k], rez: 0, ok: true, cut: X, sg: D.sg, slide: 0 }; }
  }
  const E_VR = 0.045, POP_CM = 0.06;   // (rob navideznih vrat sme čez šiv toliko; zadnji rob odklopljene šipe gre toliko navzven)
  const sideOf = (k) => /L\d*$/.test(k) ? -1 : 1;
  const glassIx = (k) => LID.test(k) ? 1 : sideOf(k) < 0 ? 2 : 3;   // (v.glassTris in car.winOut: 0 vetrobransko, 1 zadnje, 2 leva stran, 3 desna)
  const sipaId = (k) => LID.test(k) ? 'R' : k === 'doorL' ? 'DL' : k === 'doorR' ? 'DR' : /^door2/.test(k) ? 'D2' + k.slice(-1) : k;
  function rangeList(R) { const L = []; if (R) for (const n in R) { const r = R[n]; if (r.o && r.o[1] > r.o[0]) L.push([r.o[0], r.o[1], n]); if (r.i && r.i[1] > r.i[0]) L.push([r.i[0], r.i[1], n]); } return L; }
  const rangeAt = (L, i) => { for (const r of L) if (i >= r[0] && i < r[1]) return r[2]; return L.length ? null : 'body'; };
  const inX = (p, o, x0, x1) => { for (let q = 0; q < 9; q += 3) if (p[o + q] < x0 || p[o + q] > x1) return false; return true; };
  // (šipa: W.s[key] iz trikotnikov T; pop: stran (-1 leva, 1 desna) za odklop)
  function mk(W, key, T, p, pop) {
    const S = W.s[key] = { v: [], x: [], y: [], z: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], a: 0 };
    for (const t of T) { W.tri.set(t, key); for (let q = 0; q < 3; q++) { const i = t * 3 + q, B = S.box; S.v.push(i); S.x.push(p[i * 3]); S.y.push(p[i * 3 + 1]); S.z.push(p[i * 3 + 2]);
      for (let d = 0; d < 3; d++) { B[d * 2] = Math.min(B[d * 2], p[i * 3 + d]); B[d * 2 + 1] = Math.max(B[d * 2 + 1], p[i * 3 + d]); } } }
    if (pop) { S.pop = pop; S.th = Math.min(POP, POP_CM / Math.max(0.05, S.box[1] - S.box[0])); }
    return S;
  }
  /* Šipe zunaj vrat v W (garage3d.js winOf: tri, s, gl): bočne v gruče po x, vsaka svoja šipa z odklopom (S.pop: tečaj na sprednjem
     robu) ali, v območju zadnjih vrat (VOZ.zadnja, VOZ.siv), s spustom; W.fix: šipe, ki ostanejo zaprte, s številom trikotnikov.
     p, c: položaji in barve neindeksirane mreže; R: razponi kita (null: stara karoserija); id: vozilo */
  function panes(W, p, c, R, id, U) {
    const L = rangeList(R), V = VOZ[id] || {}, vd = U && U.__vd || {}, X = U && U.__cut || null, fix = { W: 0, R: 0, RV: 0, S: 0, T: 0, D: 0, P: 0, V: 0 }, side = { '-1': [], '1': [] }, rear = { '-1': [], '1': [] };
    let xa = 1e9, xb = -1e9, da = 1e9, db = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (const r of L) if (/^door[LR]$/.test(r[2])) for (let i = r[0]; i < r[1]; i++) { const x = p[i * 3]; if (x < da) da = x; if (x > db) db = x; }
    if (!(db > da)) { da = xa + 0.25 * (xb - xa); db = xa + 0.72 * (xb - xa); }
    const mid = (da + db) / 2, dg = !!(W.s.doorL || W.s.doorR);
    if (V.siv != null && R) for (const ch of ['L', 'R']) { const a = [], b = [], k1 = 'door' + ch, k2 = 'door2' + ch; if (!vd[k2] || !W.s[k1]) continue;   // (steklo sprednjih in zadnjih vrat: po šivu, kot vrata)
      const nk = (k) => { let n = 0; if (X) for (const g of X.gk) if (g === k) n++; return n; }; if (!nk(k2) && ![...W.tri].some(([t, k]) => k === k1 && Math.max(p[t * 9], p[t * 9 + 3], p[t * 9 + 6]) <= V.siv + E_C)) continue;
      for (const [t, k] of W.tri) if (k === k1) { if (X && X.ix.has(t)) { W.tri.delete(t); continue; } (Math.min(p[t * 9], p[t * 9 + 3], p[t * 9 + 6]) - V.siv >= -E_C ? a : b).push(t); }
      cutBox(mk(W, k1, a, p), X, k1, p); cutBox(mk(W, k2, b, p), X, k2, p); }
    if (X && X.plosce) for (const D of X.plosce) if (D.vrsta !== 'vrata' && X.gks.includes(D.k)) { const S = cutBox(mk(W, D.k, [], p), X, D.k, p); S.pl = D.vrsta; S.mv = ploscaMv(D); S.rol = PREDAL.test(D.vrsta); }   // (plošče: samo kosi izreza)
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (W.tri.has(t) || !isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      if (V.plosce && X && X.ix.has(t)) { if (X.by[X.ix.get(t)].some(i => X.own[i])) fix.V++; else fix.P++; continue; }
      const rn = rangeAt(L, t * 3); if (!rn || !GLASS_IN.test(rn)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, ny, nz) || 1;
      const cx = (p[o] + p[o + 3] + p[o + 6]) / 3, cz = (p[o + 2] + p[o + 5] + p[o + 8]) / 3;
      if (LID.test(rn)) { fix.RV++; continue; }   // (zadnje steklo gre z vrati, tudi pri bočno obešenih: na modelih je vdelano vanje)
      if (Math.abs(ny / l) > 0.93 && cx > da && cx < db) { fix.S++; continue; }
      if (Math.abs(nz / l) < 0.45 || /^door/.test(rn)) { if (cx > mid) fix.W++; else fix.R++; continue; }
      const s = cz < 0 ? -1 : 1;
      if (V.zadnja && !W.s['door2' + (s < 0 ? 'L' : 'R')] && inX(p, o, V.zadnja[0] - E_VR, V.zadnja[1] + E_VR)) { rear[s].push(t); continue; }
      side[s].push([Math.min(p[o], p[o + 3], p[o + 6]), Math.max(p[o], p[o + 3], p[o + 6]), t]); }
    for (const s of [-1, 1]) { const T = side[s].sort((a, b) => b[1] - a[1]), ch = s < 0 ? 'L' : 'R', D = W.s['door' + ch]; let g = null, nS = 0; const G = [];
      if (rear[s].length) mk(W, 'door2' + ch, rear[s], p);
      for (const q of T) { if (g && q[1] >= g.x0 - 0.012) { g.t.push(q[2]); if (q[0] < g.x0) g.x0 = q[0]; } else G.push(g = { x0: q[0], x1: q[1], t: [q[2]] }); }
      for (const g2 of G) { let key;
        if (!dg && R) { fix[V.plosce ? 'W' : 'D'] += g2.t.length; continue; }
        if (g2.x0 >= (D ? D.box[1] : db) - 0.02) { if (g2.x1 - g2.x0 < 0.12 || W.s['T' + ch]) { fix.T += g2.t.length; continue; } key = 'T' + ch; }
        else { nS++; key = 'S' + ch + (nS > 1 ? nS : ''); }
        mk(W, key, g2.t, p, s); } }
    W.fix = fix; return W;
  }
  // (kosi šipe iz izreza: v okvir šipe; S.cut: šipo ob spustu riše tudi prekrivna mreža, S.nc: število kosov)
  function cutBox(S, X, key, p) { let n = 0; if (X) for (let i = 0; i < X.T.length; i++) if (X.gk[i] === key) { n++; const o = X.src[X.T[i]] * 9, B = S.box;
      for (let q = 0; q < 3; q++) { const a = X.W[i * 9 + q * 3], b = X.W[i * 9 + q * 3 + 1], c = X.W[i * 9 + q * 3 + 2]; for (let d = 0; d < 3; d++) { const v = a * p[o + d] + b * p[o + 3 + d] + c * p[o + 6 + d]; B[d * 2] = Math.min(B[d * 2], v); B[d * 2 + 1] = Math.max(B[d * 2 + 1], v); } } }
    if (n) { S.cut = X; S.nc = n; } return S; }
  // (odklopljena šipa pri a (0 zaprta .. 1 odprta): okrog pokončnega tečaja na sprednjem robu, zadnji rob ~6 cm navzven)
  function pop(S, p, a) { const th = a * (S.th || POP), cs = Math.cos(th), sn = Math.sin(th), hx = S.box[1];
    for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, dx = S.x[j] - hx; p[i] = hx + dx * cs; p[i + 2] = S.z[j] - S.pop * dx * sn; } }
  /* IZREZ (samo garaža): vrata, ki jih rob seka čez trikotnike lupine. Izvorni trikotniki ostanejo v mreži avta (zaprto: nič se ne
     spremeni); ko je kaj od tega odprto, se sesedejo v točko, njihove kose (vrata posebej, ostanek posebej) pa riše prekrivna mreža
     (garage3d.js odpMesh). Oglišče kosa = [x, y, z, w0, w1, w2] (uteži oglišč izvornega trikotnika). */
  const EPS = 1e-4, E_C = 0.004;
  function split(P, g) { const d = P.map(g); let pos = false, neg = false; for (const q of d) { if (q > EPS) pos = true; else if (q < -EPS) neg = true; }
    if (!neg) return [P, null]; if (!pos) return [null, P]; const A = [], B = [];
    for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, u = P[i], v = P[j], du = d[i], dv = d[j];
      if (du >= -EPS) A.push(u); if (du <= EPS) B.push(u);
      if ((du > EPS && dv < -EPS) || (du < -EPS && dv > EPS)) { const t = du / (du - dv), m = u.map((x, k) => x + (v[k] - x) * t); A.push(m); B.push(m); } }
    return [A.length > 2 ? A : null, B.length > 2 ? B : null]; }
  const polyOf = (p, t) => { const o = t * 9; return [[p[o], p[o + 1], p[o + 2], 1, 0, 0], [p[o + 3], p[o + 4], p[o + 5], 0, 1, 0], [p[o + 6], p[o + 7], p[o + 8], 0, 0, 1]]; };
  function cutNew(p, o) { return { p, c: o && o.c || null, tubs: o && o.tubs || [], src: [], ix: new Map(), T: [], W: [], own: [], gk: [], mov: {}, on: false }; }
  function cutAdd(X, t, P, own, gk) { if (!P) return; let j = X.ix.get(t); if (j == null) { j = X.src.length; X.ix.set(t, j); X.src.push(t); }
    for (let k = 1; k + 1 < P.length; k++) { X.T.push(j); X.own.push(own || null); X.gk.push(gk || null); for (const v of [P[0], P[k], P[k + 1]]) X.W.push(v[3], v[4], v[5]); } }
  function cutEnd(X) { const n = X.T.length; X.P0 = new Float32Array(X.src.length * 9); X.N0 = new Float32Array(X.src.length * 9);
    X.pos = new Float32Array(n * 9); X.nor = new Float32Array(n * 9); X.col = new Float32Array(n * 9); X.ain = new Uint8Array(n * 3);
    X.gks = Array.from(new Set(X.gk.filter(Boolean))); X.by = X.src.map(() => []); for (let i = 0; i < n; i++) X.by[X.T[i]].push(i); return X; }
  /* Kosi po stanju: X.mov[ime vrat] = (polje, odmik, jeNormala) premakne oglišče odprtih vrat (garage3d.js hinged), W.s[ključ].a spust
     šipe. pa, na, ca, ia: položaji, normale, barve, aIn mreže avta. Vrne true, ko je izrez dejaven (prekrivna mreža se riše). */
  function cutApply(X, pa, na, ca, ia, W, lim) {
    let on = false; for (const k in X.mov) if (X.mov[k]) on = true; const gs = {}, gm = {};
    for (const k of X.gks) { const S = W && W.s[k]; if (S && S.a > 0) { on = true; if (S.mv) gm[k] = S.mv(S.a); else gs[k] = S.a * 0.97 * (S.box[3] - S.box[2]); } }
    if (on !== X.on) { X.on = on;
      for (let j = 0; j < X.src.length; j++) { const o = X.src[j] * 9;
        if (on) { for (let q = 0; q < 9; q++) { X.P0[j * 9 + q] = pa[o + q]; X.N0[j * 9 + q] = na[o + q]; } for (let q = 3; q < 9; q++) pa[o + q] = pa[o + q % 3]; }
        else for (let q = 0; q < 9; q++) { pa[o + q] = X.P0[j * 9 + q]; na[o + q] = X.N0[j * 9 + q]; } } }
    if (!on) return false;
    for (let i = 0, w = 0; i < X.T.length; i++) { const j = X.T[i] * 9, s = X.src[X.T[i]], mv = X.own[i] ? X.mov[X.own[i]] : X.gk[i] && gm[X.gk[i]], dy = X.gk[i] && gs[X.gk[i]] || 0;
      if (lim != null && s * 3 >= lim) { for (let q = 0; q < 9; q++) X.pos[i * 9 + q] = 0; w += 9; continue; }   // (notranja stran: samo, ko jo riše tudi karoserija)
      for (let q = 0; q < 3; q++, w += 3) { const o = i * 9 + q * 3, a = X.W[w], b = X.W[w + 1], c = X.W[w + 2];
        for (let d = 0; d < 3; d++) { X.pos[o + d] = a * X.P0[j + d] + b * X.P0[j + 3 + d] + c * X.P0[j + 6 + d]; X.nor[o + d] = a * X.N0[j + d] + b * X.N0[j + 3 + d] + c * X.N0[j + 6 + d];
          if (ca) X.col[o + d] = a * ca[s * 9 + d] + b * ca[s * 9 + 3 + d] + c * ca[s * 9 + 6 + d]; }
        if (ia) X.ain[i * 3 + q] = Math.round(a * ia[s * 3] + b * ia[s * 3 + 1] + c * ia[s * 3 + 2]);
        X.pos[o + 1] -= dy; if (mv) { mv(X.pos, o, false); mv(X.nor, o, true); } } }
    return true;
  }
  // (kos izvornega trikotnika t, v katerem je točka (zaprto stanje): -1, če t ni rezan)
  function cutAt(X, t, x, y, z) { const j = X.ix.get(t); if (j == null) return -1; const p = X.p, o = t * 9; let best = -1, bd = 1e9;
    for (const i of X.by[j]) { const V = []; let gx = 0, gy = 0, gz = 0;
      for (let q = 0; q < 3; q++) { const a = X.W[i * 9 + q * 3], b = X.W[i * 9 + q * 3 + 1], c = X.W[i * 9 + q * 3 + 2], v = [0, 1, 2].map(d => a * p[o + d] + b * p[o + 3 + d] + c * p[o + 6 + d]); V.push(v); gx += v[0] / 3; gy += v[1] / 3; gz += v[2] / 3; }
      const e1 = [0, 1, 2].map(d => V[1][d] - V[0][d]), e2 = [0, 1, 2].map(d => V[2][d] - V[0][d]), r = [x - V[0][0], y - V[0][1], z - V[0][2]];
      const d11 = e1[0] * e1[0] + e1[1] * e1[1] + e1[2] * e1[2], d12 = e1[0] * e2[0] + e1[1] * e2[1] + e1[2] * e2[2], d22 = e2[0] * e2[0] + e2[1] * e2[1] + e2[2] * e2[2], r1 = r[0] * e1[0] + r[1] * e1[1] + r[2] * e1[2], r2 = r[0] * e2[0] + r[1] * e2[1] + r[2] * e2[2], den = d11 * d22 - d12 * d12 || 1e-12;
      const u = (d22 * r1 - d12 * r2) / den, w = (d11 * r2 - d12 * r1) / den; if (u >= -0.02 && w >= -0.02 && u + w <= 1.02) return i;
      const dd = (gx - x) * (gx - x) + (gy - y) * (gy - y) + (gz - z) * (gz - z); if (dd < bd) { bd = dd; best = i; } }
    return best; }
  /* NAVIDEZNA VRATA: vrata, ki na modelu niso svoj razpon (zadnja stranska kot šiv na četrti ali lupini; sprednja in zadnja v enem
     razponu), izbrana po trikotnikih, kot render.js xRearDoor za trke. Vrne razpon za garage3d.js hinged: { o (največji niz oglišč),
     x (ostali nizi), hinge (pokončen sprednji rob), src (del, ki jih nosi), keep (kateri pritrjeni deli gredo zraven), n, rez } ali
     null (takih vrat ni ali se rob ne da čisto izrezati: rez > 0). p: položaji; R: razponi kita */
  function virt(id, name, p, R, X) {
    const V = VOZ[id], m = /^door(2?)([LR])$/.exec(name || ''); if (!V || !m || !R) return null;
    const ch = m[2], s = ch === 'L' ? -1 : 1, D = R['door' + ch]; if (!D || !(D.o[1] > D.o[0])) return null;
    const B = [1e9, -1e9, 1e9, -1e9, 1e9]; for (let i = D.o[0]; i < D.o[1]; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = Math.abs(p[i * 3 + 2]); if (x < B[0]) B[0] = x; if (x > B[1]) B[1] = x; if (y < B[2]) B[2] = y; if (y > B[3]) B[3] = y; if (z < B[4]) B[4] = z; }
    X = X || cutNew(p); const T = [], K = [], n0 = X.T.length, gl = (o) => !!X.c && isGl(X.c, o) && isGl(X.c, o + 3) && isGl(X.c, o + 6); let src, x1, keep = null;
    if (V.siv != null) { src = 'door' + ch; x1 = m[1] ? V.siv : B[1]; keep = (Q) => (p[Q.o[0] * 3] < V.siv) === !!m[1];   // (sprednja in zadnja v enem razponu: šiv jih loči, trikotnike čez šiv razreže)
      for (const r of [D.o, D.i]) if (r && r[1] > r[0]) for (let t = r[0] / 3; t < r[1] / 3; t++) { const o = t * 9, lo = Math.min(p[o], p[o + 3], p[o + 6]) - V.siv, hi = Math.max(p[o], p[o + 3], p[o + 6]) - V.siv;
        const whole = lo >= -E_C ? 0 : hi <= E_C ? 1 : -1; if (whole >= 0) { if (whole === (m[1] ? 1 : 0)) T.push(t); continue; }
        const P = split(polyOf(p, t), v => (m[1] ? -1 : 1) * (v[0] - V.siv))[0]; if (P) { cutAdd(X, t, P, name, gl(o) ? name : null); K.push(P); } } }
    else if (V.zadnja && m[1] && !R[name]) { const [a, b] = V.zadnja, zm = B[4] - 0.08, ya = B[2] - 0.02, yb = B[3] + 0.03, C = []; let rez = 0; x1 = b; src = 'quarter' + ch;
      const onSide = (o) => { for (let q = 0; q < 9; q += 3) if (p[o + q + 2] * s < zm || p[o + q + 1] < ya || p[o + q + 1] > yb) return false; return true; };
      for (const n of ['body', 'quarter' + ch]) { const Q = R[n]; if (Q) for (const r of [Q.o, Q.i]) if (r && r[1] > r[0]) for (let t = r[0] / 3; t < r[1] / 3; t++) { const o = t * 9, on = onSide(o), all = on && inX(p, o, a - E_VR, b + E_VR);
        C.push([t, r === Q.i, n, all]); if (!all && on && r === Q.o) { const cx = (p[o] + p[o + 3] + p[o + 6]) / 3; if (cx > a && cx < b) rez++; } } }
      if (!rez) { for (const q of C) if (q[3]) { T.push(q[0]); if (q[2] === 'body') src = 'body'; } }   // (rob gre po robovih trikotnikov: brez izreza)
      else { const G = [v => v[0] - a, v => b - v[0], v => v[1] - ya, v => yb - v[1]];   // (rob seka trikotnike: pravokotnik vrat, brez kroga kolesnega korita)
        const tubs = X.tubs.map(q => [q.x, q.y, q.r + 0.05]).filter(q => q[0] + q[2] > a && q[0] - q[2] < b && q[1] + q[2] > ya);
        for (const [t, inner, n, all] of C) { const o = t * 9; if (gl(o)) { if (all) T.push(t); continue; }   // (steklo: celo z vrati ali ostane)
          let P = polyOf(p, t); if (G.some(g => P.every(v => g(v) <= E_C)) || !P.every(v => v[2] * s >= zm - E_C)) continue;   // (samo bok: tla in streha ostanejo)
          const rest = []; for (const g of G) { if (P.every(v => g(v) >= -E_C)) continue; const h = split(P, g); if (h[1]) rest.push(h[1]); P = h[0]; if (!P) break; }
          let door = P ? [P] : [];
          for (const tb of tubs) { const nd = []; for (let cur of door) { for (let k = 0; k < 16 && cur; k++) { const f = k * Math.PI / 8, cs = Math.cos(f), sn = Math.sin(f), h = split(cur, v => (v[0] - tb[0]) * cs + (v[1] - tb[1]) * sn - tb[2]); if (h[0]) nd.push(h[0]); cur = h[1]; }
            if (cur) rest.push(cur); } door = nd; }
          if (!door.length) continue; if (n === 'body') src = 'body';
          if (!rest.length) { T.push(t); continue; }
          for (const q of door) { cutAdd(X, t, q, name, null); K.push(q); } for (const q of rest) cutAdd(X, t, q, null, null); } } }
    else return null;
    if (!T.length && !K.length) return { n: 0, rez: 1, ok: false };
    T.sort((u, w) => u - w); const runs = []; let zo = 0, y0 = 1e9, y1 = -1e9; const see = (x, y, z) => { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x > x1 - 0.1 && z > zo) zo = z; };
    for (const t of T) { const q = runs[runs.length - 1]; if (q && q[1] === t * 3) q[1] += 3; else runs.push([t * 3, t * 3 + 3]);
      for (let k = 0; k < 9; k += 3) see(p[t * 9 + k], p[t * 9 + k + 1], p[t * 9 + k + 2] * s); }
    for (const P of K) for (const v of P) see(v[0], v[1], v[2] * s);
    runs.sort((u, w) => (w[1] - w[0]) - (u[1] - u[0]));
    const real = V.siv != null && !m[1] && D.hinge, hinge = real ? D.hinge : [[x1, y0, s * zo], [x1, y1, s * zo]], cut = X.T.length > n0 ? X : null, slide = V.drsna && m[1] ? 0.85 * (x1 - (V.zadnja ? V.zadnja[0] : B[0])) : 0;
    return { o: runs[0] || [0, 0], x: runs.slice(1), hinge, src, keep, on: V.siv != null ? 'door' + ch : name, n: T.length, nk: K.length, rez: 0, ok: true, cut, sg: !real && (cut || slide) ? s : 0, slide };
  }
  /* navidezna vrata vozila, enkrat na geometrijo (U: userData): { ime: razpon }; izrez (U.__cut), če rob seka trikotnike.
     o: { c: barve (steklo se ne reže), tubs: kolesna korita [{ x, y, r }] (metri; rob vrat gre okrog loka), k: merilo mreže (1: v naravni velikosti) } */
  function virtAll(id, U, p, o) {
    if (U.__vd) return U.__vd; const out = U.__vd = {}, V = VOZ[id]; if (!V || !U.ranges) return out; const X = cutNew(p, o);
    for (const n of V.siv != null ? ['doorL', 'doorR', 'door2L', 'door2R'] : ['door2L', 'door2R']) { const r = virt(id, n, p, U.ranges, X); if (r && r.ok) out[n] = r; }
    if (V.plosce) plosceCut(X.plosce = vMerilu(V.plosce, o && o.k || 1), p, U.ranges, X, out);
    if (X.src.length) U.__cut = cutEnd(X);
    return out;
  }
  function virtAt(id, U, p, vi) { const A = virtAll(id, U, p);
    for (const n in A) { const r = A[n]; if (vi >= r.o[0] && vi < r.o[1]) return n; for (const q of r.x) if (vi >= q[0] && vi < q[1]) return n; } return null; }
  // (šipe mreže brez garaže: kot garage3d.js winOf, za test in tabelo)
  function sipeOf(p, c, R, id, tubs, k) {
    const W = { tri: new Map(), s: {}, gl: [] }, L = rangeList(R); let xa = 1e9, xb = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (!isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, az * bx - ax * bz, nz) || 1; if (Math.abs(nz / l) < 0.45) continue;
      let sd = null; if (R) { const n = rangeAt(L, t * 3); if (n && /^door/.test(n)) sd = n; }
      else { const fx = ((p[o] + p[o + 3] + p[o + 6]) / 3 - xa) / Math.max(0.5, xb - xa); if (fx > 0.25 && fx < 0.72) sd = (p[o + 2] + p[o + 5] + p[o + 8]) / 3 < 0 ? 'doorL' : 'doorR'; }
      if (!sd) continue; W.tri.set(t, sd);
      const S = W.s[sd] || (W.s[sd] = { v: [], y: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], a: 0 });
      for (let q = 0; q < 3; q++) { const i = t * 3 + q, B = S.box; S.v.push(i); S.y.push(p[i * 3 + 1]); for (let d = 0; d < 3; d++) { B[d * 2] = Math.min(B[d * 2], p[i * 3 + d]); B[d * 2 + 1] = Math.max(B[d * 2 + 1], p[i * 3 + d]); } } }
    const U = { ranges: R }; if (R) virtAll(id, U, p, { c, tubs, k }); panes(W, p, c, R, id, U); W.vd = U.__vd || {}; W.cut = U.__cut || null; return W;
  }
  /* Popis vozila: { vrata: [{ ime, odpre, virt?, razlog? }], sipe: [{ id, kljuc?, nacin: 'spust' | 'odklop' | 'z vrati' | null, razlog?, n }] }.
     p, c, R kot zgoraj (p null: stara karoserija brez mreže v testu); M: model (id) */
  function popis(p, c, R, M, tubs, k) {
    const id = M && M.id, V = VOZ[id] || {}, out = { vrata: [], sipe: [] }, has = (n) => !!R && !!R[n] && R[n].o && R[n].o[1] > R[n].o[0], W = p ? sipeOf(p, c, R, id, tubs, k) : null, vd = W ? W.vd : {};
    for (const n of ['doorL', 'doorR', 'door2L', 'door2R', 'trunk', 'tailgate']) { const r = vd[n];
      if (r && (V.siv == null || /^door2/.test(n))) out.vrata.push({ ime: n, odpre: true, virt: true, izrez: !!r.cut, drsna: !!r.slide });
      else if (has(n)) out.vrata.push({ ime: n, odpre: true });
      else if (/^door2/.test(n) && R && p && (V.zadnja || V.siv != null)) out.vrata.push({ ime: n, odpre: false, razlog: V.siv != null ? RAZLOG.skupaj : RAZLOG.lupina, skupaj: V.siv != null }); }
    if (W) for (const k in W.s) if (W.s[k].rol) out.vrata.push({ ime: k, odpre: true, [W.s[k].pl === 'gor' ? 'roleta' : 'pokrov']: true });
    if (!R) out.vrata.push({ ime: 'vsa', odpre: false, razlog: RAZLOG.stara });
    for (const k in V.ne || {}) out.vrata.push({ ime: k, odpre: false, razlog: V.ne[k] });
    if (R && !out.vrata.some(q => /^door/.test(q.ime))) out.vrata.push({ ime: 'stranska', odpre: false, razlog: RAZLOG.odprt });
    if (p) { const F = W.fix;
      for (const k in W.s) if (!W.s[k].rol) out.sipe.push({ id: sipaId(k), kljuc: k, nacin: W.s[k].pop || W.s[k].pl === 'odklop' ? 'odklop' : 'spust', n: W.s[k].v.length / 3 + (W.s[k].nc || 0) });
      // (steklo ni v barvi stekla (temen neprosojen pas): vetrobransko in zadnje se vpišeta brez štetja, steklo vratnih kril gre z njimi)
      if (V.neprosojno) out.sipe.push({ id: 'W', nacin: null, razlog: RAZLOG.W, n: 0 }, { id: 'R', nacin: null, razlog: RAZLOG.R, n: 0 }, { id: 'vratna krila', nacin: 'z vrati', razlog: RAZLOG.krilo, n: 0 });
      if (F.W) out.sipe.push({ id: 'W', nacin: null, razlog: RAZLOG.W, n: F.W });
      if (F.V) out.sipe.push({ id: 'vratna krila', nacin: 'z vrati', razlog: RAZLOG.krilo, n: F.V });
      if (F.RV) out.sipe.push({ id: 'R', nacin: 'z vrati', razlog: RAZLOG.RV, n: F.RV });
      if (F.R) out.sipe.push({ id: F.RV ? 'R2' : 'R', nacin: null, razlog: RAZLOG.R, n: F.R });
      if (F.S) out.sipe.push({ id: 'streha', nacin: null, razlog: RAZLOG.S, n: F.S });
      if (F.T) out.sipe.push({ id: 'T', nacin: null, razlog: RAZLOG.T, n: F.T });
      if (F.D) out.sipe.push({ id: 'bok', nacin: null, razlog: RAZLOG.D, n: F.D });
      if (!Object.keys(W.s).length && !F.D) out.sipe.push({ id: 'bočne', nacin: null, razlog: RAZLOG.brezSip, n: 0 }); }
    return out;
  }
  /* (24. 12., the cabin for the garage only: five cars (the three monster trucks, the Los 4x4, the Mrož dirka) have a bare shell behind their
     doors in the race model, which stays as it is. notr(id) builds what an opened door shows, as flat arrays for one more mesh: the floor and
     its mats, the dashboard's binnacle, switches and vents, the steering wheel on its column, the seats' bolsters, head restraints and stands,
     the doors' trim (own: the door that carries a vertex, the garage turns it with that door). Shapes likely for the kind of car: no marks,
     no logos. Lengths in metres, x forward, y up, the left side at -z; a seat as K.seat has it (x, y, z, w, l, back, tilt))
     tla: the floor's panels [x0, x1, half width]; pred: the mats [x0, x1, z0, z1] (mirrored); arm: the dashboard [x0, x1, y0, y1, half width]
     (nova: the car has none, built whole); vol: the wheel [x, y, z, rake in degrees]; sed: the seats (dirk: a race seat, wings by the helmet);
     vr: the doors' panels below the glass [x0, x1, y0, y1] of the left side (the right mirrored), zi: the inner skin's |z|) */
  const NOTR = {
    nosorogmt: { fl: 1.335, tla: [[-0.86, 0.9, 1.08], [0.9, 1.5, 0.62], [-2.44, -0.86, 0.62]], pred: [[0.72, 1.2, -0.3, 0.3]], arm: [1.26, 1.54, 2.0, 2.29, 0.95], sred: true,
      vol: [0.97, 2.36, 0, 20], sed: [[0.45, 2.14, 0, 0.56, 0.48, 0.8, 0.16]], dirk: true, zi: 1.12, d: 0.05,
      vr: { doorL: [[0.26, 1.0, 1.42, 2.26], [1.0, 1.56, 1.75, 2.26]], door2L: [[-0.94, 0.14, 1.42, 2.26]] } },
    slonmt: { fl: 1.335, tla: [[-0.72, 0.78, 1.075], [0.78, 1.04, 0.62]], pred: [[0.16, 0.7, -0.3, 0.3]], arm: [0.76, 1.04, 1.9, 2.16, 0.95], sred: true,
      vol: [0.4, 2.22, 0, 20], sed: [[-0.12, 2.0, 0, 0.56, 0.48, 0.8, 0.16]], dirk: true, zi: 1.12, d: 0.05, vr: { doorL: [[-0.64, 0.99, 1.42, 2.16]] } },
    mamut: { fl: 1.33, tla: [], pred: [[0.27, 0.63, -0.3, 0.3]], arm: [0.66, 0.94, 1.95, 2.24, 0.95], sred: true,
      vol: [0.52, 2.36, 0, 35], sed: [[0.0, 2.14, 0, 0.56, 0.48, 0.8, 0.16]], dirk: true, zi: 1.12, d: 0.05, vr: { doorL: [[-0.24, 0.9, 1.42, 2.26]] } },
    los4x4: { fl: 0.63, tla: [], pred: [[0.28, 0.54, 0.2, 0.66], [-0.7, -0.3, 0.2, 0.66]], arm: [0.56, 0.84, 0.86, 1.17, 0.84], nova: true, kon: [-0.3, 0.56, 0.88, 0.1],
      vol: [0.36, 1.13, -0.42, 25], sed: [[0.0, 0.98, 0.42, 0.5, 0.5, 0.74, 0.2], [-1.0, 0.98, 0, 1.3, 0.5, 0.7, 0.2]], st: true, zi: 0.89, d: 0.04,
      vr: { doorL: [[-0.12, 0.76, 0.76, 1.15]], door2L: [[-1.06, -0.2, 0.76, 1.15]] } },
    mrozdirka: { fl: 0.63, tla: [], pred: [[0.6, 1.2, 0.2, 0.72]], arm: [1.25, 1.55, 1.0, 1.22, 0.9], kon: [0.05, 1.25, 0.86, 0.12], zaslon: true,
      vol: [0.9, 1.1, -0.45, 14], sed: [[0.3, 0.76, 0.45, 0.55, 0.5, 0.72, 0.22], [-0.4, 0.76, 0, 1.6, 0.5, 0.66, 0.22]], st: true, zi: 1.0, d: 0.045,
      vr: { doorL: [[0.06, 1.44, 0.74, 1.19]], door2L: [[-0.68, -0.06, 0.74, 1.19]] } },
    // (gasilsko vozilo: predali za roletami: om [x0, x1, |z| zadnje stene], y [dno, strop], zunaj |z| stene; zad: črpalka zadaj; odp: kaj odpre pogled)
    gasilec: { odp: /^(RO|OM)/, om: [[-0.27, 0.67, 0.66], [-1.37, -0.43, 0.66], [-2.82, -1.68, 0.86]], y: [1.535, 2.32], pol: [1.79, 2.05], z: 1.216, zad: [-2.946, -2.6, 0.82],
      sp: OMSP, spy: [0.83, 1.25], spz: 0.66 },   // (spodnje omare)
    // (potovalni avtobus: prtljažni prostori pod potniki, y in |z| zadnje stene; prag: pod to višino gre bok noter, |z| na dnu; zadaj prostor motorja [x zadnje ploskve, x stene, polovica širine, y])
    lastovka: { odp: /^(PR|MOT)/, boks: BOKS, y: [0.55, 1.35], zi: 0.3, z: 1.245, prag: [0.64, 1.206], mot: [-5.998, -4.55, 0.82, 0.56, 1.36] },
  };
  const NB = { tla: [0.34, 0.34, 0.35], pred: [0.25, 0.25, 0.26], obl: [0.31, 0.31, 0.33], vlo: [0.42, 0.42, 0.44], nasl: [0.36, 0.35, 0.35], kov: [0.58, 0.59, 0.61], ura: [0.76, 0.77, 0.74], sed: [0.28, 0.28, 0.3], vol: [0.24, 0.24, 0.25], zasl: [0.26, 0.36, 0.48] };   // (dark greys, none of them black)
  /* (predali gasilskega vozila: stene, polici in preprosta oprema brez napisov; oglišča gledajo proti odprtini) */
  const OB = { zel: [0.3, 0.46, 0.34], pes: [0.7, 0.6, 0.44], mod2: [0.34, 0.36, 0.52], stena: [0.6, 0.61, 0.62], dno: [0.46, 0.47, 0.48], polica: [0.72, 0.73, 0.74], cev: [0.78, 0.74, 0.62], cev2: [0.74, 0.3, 0.2], spoj: [0.66, 0.67, 0.69], rum: [0.86, 0.68, 0.2], rdec: [0.72, 0.18, 0.14], mod: [0.26, 0.42, 0.62], ura: [0.9, 0.9, 0.87], rocka: [0.36, 0.36, 0.38] };
  // (notranja stran pokrova: krilo z obrobo in ročajem; own: pokrov, s katerim gre; zadaj isto po x)
  // (prag [višina, |z| na dnu]: spodnji del krila gre z bokom noter)
  function pokrov(quad, box, k, s, a, y, f, col, c2, prag) {
    const B = (a0, a1, y0, y1, d0, d1, c) => { const g0 = Math.min(s * (f - d0), s * (f - d1)), g1 = Math.max(s * (f - d0), s * (f - d1)); if (k[0] === 'M') box(g0, g1, y0, y1, a0, a1, c, k, 'x'); else box(a0, a1, y0, y1, g0, g1, c, k, s < 0 ? 'z' : 'Z'); };
    const n = prag ? 0.032 : 0.028;   // (globlje od notranje plasti lupine)
    if (prag) { const x0 = a[0] + 0.004, x1 = a[1] - 0.004, p = (x, g, d) => [x, g ? prag[0] : y[0] + 0.004, s * ((g ? f : prag[1]) - d)], q = (A, B, C, D) => s > 0 ? quad(A, B, C, D, col, k) : quad(D, C, B, A, col, k), o = 0.003;
      q(p(x0, 0, n), p(x0, 1, n), p(x1, 1, n), p(x1, 0, n)); q(p(x0, 0, n), p(x1, 0, n), p(x1, 0, o), p(x0, 0, o)); q(p(x0, 0, n), p(x0, 0, o), p(x0, 1, o), p(x0, 1, n)); q(p(x1, 0, o), p(x1, 0, n), p(x1, 1, n), p(x1, 1, o)); }
    B(a[0] + 0.004, a[1] - 0.004, prag ? prag[0] : y[0] + 0.004, y[1] - 0.004, 0.003, n, col); B(a[0] + 0.09, a[1] - 0.09, y[0] + 0.07, y[1] - 0.07, n, n + 0.008, c2);
  }
  // (škatla prostora z eno odprto stranjo (open); stranice gledajo noter; zd: |z| odprtega roba na dnu)
  function celica(quad, x0, x1, y0, y1, z0, z1, open, zd) {
    const c = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, zd && !y && open === (z ? 'Z' : 'z') ? (z ? zd : -zd) : z ? z1 : z0];
    if (open !== 'x') quad(c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1), OB.stena); if (open !== 'X') quad(c(1, 0, 0), c(1, 0, 1), c(1, 1, 1), c(1, 1, 0), OB.stena);
    if (open !== 'z') quad(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0), OB.stena); if (open !== 'Z') quad(c(0, 0, 1), c(0, 1, 1), c(1, 1, 1), c(1, 0, 1), OB.stena);
    quad(c(0, 0, 0), c(0, 0, 1), c(1, 0, 1), c(1, 0, 0), OB.dno); quad(c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1), OB.stena);
  }
  /* (prtljaga lastovke: kovčki [x od začetka prostora, širina, višina, barva, ležeč], vsak prostor malo drugače; brez napisov) */
  const PRTL = [[[0.06, 0.42, 0.62, 'mod'], [0.52, 0.26, 0.5, 'rdec'], [0.83, 0.55, 0.3, 'zel']], [[0.05, 0.6, 0.32, 'pes'], [0.72, 0.3, 0.56, 'mod2'], [1.06, 0.33, 0.44, 'rum']], [[0.08, 0.3, 0.52, 'zel'], [0.44, 0.44, 0.64, 'rdec'], [0.95, 0.42, 0.36, 'mod']]];
  function prtljaga(D, quad, box) {
    const [y0, y1] = D.y;
    for (const s of [-1, 1]) D.boks.forEach((a, i) => { const [x0, x1] = a, z = (u, v) => s < 0 ? [-v, -u] : [u, v], far = s < 0 ? 'Z' : 'z', ne = s < 0 ? 'z' : 'Z';
      celica(quad, x0, x1, y0, y1, ...z(D.zi, D.z), ne, D.prag[1]); pokrov(quad, box, 'PR' + (i + 1) + (s < 0 ? 'L' : 'R'), s, a, D.y, D.z, OB.polica, OB.stena, D.prag);
      PRTL[s < 0 ? (i + 1) % 3 : i].forEach(([dx, w, h, col], q) => { const zf = D.z - 0.12 - 0.05 * q, xa = x0 + dx, xb = xa + w, yt = y0 + 0.02 + h; box(xa, xb, y0 + 0.02, yt, ...z(zf - 0.5, zf), OB[col], null, 'y' + far);
        const xm = (xa + xb) / 2; box(xm - 0.07, xm + 0.07, yt - 0.1, yt - 0.075, ...z(zf, zf + 0.018), OB.rocka, null, far); box(xa + 0.03, xb - 0.03, y0 + 0.02 + h * 0.42, y0 + 0.02 + h * 0.46, ...z(zf, zf + 0.008), OB.rocka, null, far + 'xX'); }); });
    const [x0, x1, w, ya, yb] = D.mot; celica(quad, x0, x1, ya, yb, -w, w, 'x'); pokrov(quad, box, 'MOT', -1, [-w, w], [0.66, yb], -x0, OB.polica, OB.rocka);
    box(x0 + 0.1, x0 + 0.34, ya, ya + 0.34, 0.5, 0.76, OB.rocka, null, 'yX'); box(x0 + 0.14, x0 + 0.3, ya + 0.34, ya + 0.37, 0.54, 0.72, OB.rdec, null, 'y');   // (akumulator, posoda hladilne tekočine)
    box(x0 + 0.12, x0 + 0.34, ya + 0.2, ya + 0.5, -0.76, -0.54, OB.cev, null, 'X'); box(x0 + 0.19, x0 + 0.27, ya + 0.5, ya + 0.54, -0.69, -0.61, OB.mod, null, 'y');
  }
  function omare(D, tri, quad, box) {
    const [y0, y1] = D.y, [ya, yb] = D.pol;
    const cell = (x0, x1, z0, z1, open) => celica(quad, x0, x1, y0, y1, z0, z1, open);
    // (valj: os ax ('x', 'y', 'z'), sredina, polmer, polovica dolžine; čelo na strani e (0: obe), v čelu jedro r2 v barvi c2; pol: plašč samo na vidni strani: odprtina, pri zvitkih (z, x) zgoraj)
    const valj = (ax, cx, cy, cz, r, h, col, e, r2, c2, pol) => { const n = ax === 'y' ? 6 : 8, at = (f, q, d) => { const a = Math.cos(f) * q, b = Math.sin(f) * q; return ax === 'z' ? [cx + a, cy + b, cz + d] : ax === 'x' ? [cx + d, cy + a, cz + b] : [cx + b, cy + d, cz + a]; };
      for (let k = 0; k < n; k++) { const f0 = k / n * 2 * Math.PI, f1 = (k + 1) / n * 2 * Math.PI; if (!pol || (ax === 'z' ? Math.sin((f0 + f1) / 2) : Math.cos((f0 + f1) / 2)) * pol > 0) quad(at(f0, r, -h), at(f1, r, -h), at(f1, r, h), at(f0, r, h), col);
        for (const d of e ? [e] : [-1, 1]) { const q = r2 || 0, A = at(f0, r, d * h), B = at(f1, r, d * h), C = at(f0, q, d * h), E = at(f1, q, d * h), O = at(0, 0, d * h);
          if (!q) { if (d > 0) tri(O, A, B, col); else tri(O, B, A, col); continue; }
          if (d > 0) { quad(C, A, B, E, col); tri(O, C, E, c2); } else { quad(C, E, B, A, col); tri(O, E, C, c2); } } } };
    for (const s of [-1, 1]) { const zz = (a, b) => s < 0 ? [-b, -a] : [a, b], far = s < 0 ? 'Z' : 'z';
      const bx = (x0, x1, a, h, col, z0, z1) => { const [p, q] = zz(z0, z1); box(x0, x1, a, a + h, p, q, col, null, 'y' + far); }, rola = (x, a, col, z) => valj('z', x, a + 0.1, s * z, 0.1, 0.045, col, s, 0.035, OB.spoj, 1), stoj = (x, a, r, h, col, z) => valj('y', x, a + h / 2, s * z, r, h / 2, col, 1, 0, null, s);
      D.om.forEach(([x0, x1, zi], i) => { const [p, q] = zz(zi, D.z); cell(x0, x1, p, q, s < 0 ? 'z' : 'Z');
        for (const y of D.pol) { box(x0, x1, y - 0.022, y, ...zz(zi, D.z - 0.03), OB.polica, null, 'xX' + far); }
        const z = D.z - 0.1, w = x1 - x0;
        if (i === 0) { for (let k = 0; k < 3; k++) rola(x0 + w * (0.17 + 0.32 * k), y0, k % 2 ? OB.cev2 : OB.cev, z); bx(x0 + 0.08, x0 + 0.44, ya, 0.18, OB.rdec, zi + 0.12, z + 0.04); bx(x0 + 0.52, x1 - 0.08, ya, 0.14, OB.mod, zi + 0.12, z + 0.04); for (let k = 0; k < 2; k++) rola(x0 + w * (0.25 + 0.4 * k), yb, OB.cev, z); }
        else if (i === 1) { bx(x0 + 0.08, x0 + 0.56, y0, 0.2, OB.rum, zi + 0.1, z + 0.03); bx(x0 + 0.14, x0 + 0.5, y0 + 0.05, 0.1, OB.rocka, z + 0.03, z + 0.045); stoj(x0 + 0.68, y0, 0.055, 0.21, OB.rdec, z); stoj(x0 + 0.82, y0, 0.055, 0.21, OB.rdec, z);
          for (let k = 0; k < 3; k++) stoj(x0 + w * (0.18 + 0.32 * k), ya, 0.1, 0.12, k === 1 ? OB.rum : OB.spoj, z); bx(x0 + 0.08, x0 + 0.42, yb, 0.16, OB.mod, zi + 0.12, z + 0.04); bx(x0 + 0.5, x1 - 0.08, yb, 0.16, OB.rdec, zi + 0.12, z + 0.04); }
        else { for (let k = 0; k < 5; k++) stoj(x0 + w * (0.12 + 0.19 * k), y0, 0.075, 0.22, k % 2 ? OB.spoj : OB.rum, z); bx(x0 + 0.08, x0 + 0.5, ya, 0.17, OB.rdec, zi + 0.06, z + 0.04); bx(x0 + 0.58, x1 - 0.08, ya, 0.17, OB.mod, zi + 0.06, z + 0.04); for (let k = 0; k < 3; k++) rola(x0 + w * (0.2 + 0.3 * k), yb, k % 2 ? OB.cev : OB.cev2, z); } }); }
    // (spodnje omare: pokrov je stopnica; zagozde in podložni les, orodni zaboj, vrv v torbi)
    for (const s of [-1, 1]) D.sp.forEach((a, i) => { const [x0, x1] = a, [sa, sb] = D.spy, far = s < 0 ? 'Z' : 'z', B = (xa, xb, ya, yb, z0, z1, col) => box(xa, xb, ya, yb, ...(s < 0 ? [-z1, -z0] : [z0, z1]), col, null, 'y' + far), z = D.z - 0.1;
      celica(quad, x0, x1, sa, sb, ...(s < 0 ? [-D.z, -D.spz] : [D.spz, D.z]), s < 0 ? 'z' : 'Z'); pokrov(quad, box, 'OM' + (i + 1) + (s < 0 ? 'L' : 'R'), s, a, D.spy, D.z, OB.polica, OB.dno);
      if (i === 0) { B(x0 + 0.08, x0 + 0.42, sa, sa + 0.12, z - 0.3, z, OB.pes); B(x0 + 0.12, x0 + 0.38, sa + 0.12, sa + 0.22, z - 0.26, z - 0.04, OB.pes); B(x0 + 0.52, x1 - 0.07, sa, sa + 0.26, z - 0.3, z, OB.rdec); }
      else { B(x0 + 0.08, x0 + 0.46, sa, sa + 0.24, z - 0.3, z, OB.mod); B(x0 + 0.54, x1 - 0.07, sa, sa + 0.18, z - 0.26, z - 0.02, OB.rum); } });
    // (zadaj: plošča črpalke z urami, priključki in ročicami; nad njo cevi)
    const [x0, x1, w] = D.zad, xp = x1 - 0.12; cell(x0, x1, -w, w, 'x'); box(xp, x1, y0, yb - 0.022, -w, w, OB.polica, null, 'yXzZY'); box(x0 + 0.03, x1, yb - 0.022, yb, -w, w, OB.polica, null, 'XzZ');
    for (const z of [-0.5, 0, 0.5]) valj('x', xp - 0.012, yb - 0.13, z, 0.075, 0.012, OB.rocka, -1, 0.062, OB.ura);
    for (const z of [-0.62, -0.25, 0.25, 0.62]) { valj('x', xp - 0.05, y0 + 0.13, z, 0.065, 0.05, OB.spoj, -1, 0.045, OB.rdec); box(xp - 0.07, xp, y0 + 0.235, y0 + 0.255, z - 0.012, z + 0.012, OB.rocka, null, 'X'); box(xp - 0.085, xp - 0.06, y0 + 0.215, y0 + 0.275, z - 0.02, z + 0.02, OB.rum); }
    for (const z of [-0.55, -0.18, 0.18, 0.55]) valj('x', x0 + 0.13, yb + 0.1, z, 0.1, 0.05, z < 0 ? OB.cev : OB.cev2, -1, 0.035, OB.spoj, 1);
  }
  // (k: merilo vozila v garaži (Render.garageK))
  function notr(id, k) {
    const D = NOTR[id]; if (!D) return null;
    const P = [], N = [], C = [], O = [];
    const tri = (a, b, c, col, own) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      for (const p of [a, b, c]) { P.push(p[0], p[1], p[2]); N.push(nx, ny, nz); C.push(col[0], col[1], col[2]); O.push(own || null); } };
    const quad = (a, b, c, d, col, own) => { tri(a, b, c, col, own); tri(a, c, d, col, own); };
    // (a box in its own frame: the middle o, the half axes e1, e2, e3; skip: the faces left out ('x' the -e1 one, 'X' the +e1 one, y, Y, z, Z))
    const fbox = (o, e1, e2, e3, col, own, skip) => { skip = skip || '';
      const det = e1[0] * (e2[1] * e3[2] - e2[2] * e3[1]) - e1[1] * (e2[0] * e3[2] - e2[2] * e3[0]) + e1[2] * (e2[0] * e3[1] - e2[1] * e3[0]); if (det < 0) { e3 = [-e3[0], -e3[1], -e3[2]]; skip = skip.replace(/[zZ]/g, m => m === 'z' ? 'Z' : 'z'); }
      const p = (a, b, c) => [o[0] + a * e1[0] + b * e2[0] + c * e3[0], o[1] + a * e1[1] + b * e2[1] + c * e3[1], o[2] + a * e1[2] + b * e2[2] + c * e3[2]];
      if (!skip.includes('X')) quad(p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), p(1, -1, 1), col, own); if (!skip.includes('x')) quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), col, own);
      if (!skip.includes('Y')) quad(p(-1, 1, -1), p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), col, own); if (!skip.includes('y')) quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), col, own);
      if (!skip.includes('Z')) quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), col, own); if (!skip.includes('z')) quad(p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), p(1, -1, -1), col, own); };
    const box = (x0, x1, y0, y1, z0, z1, col, own, skip) => fbox([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0) / 2, 0, 0], [0, Math.abs(y1 - y0) / 2, 0], [0, 0, Math.abs(z1 - z0) / 2], col, own, skip);
    // (a box leaning in the car's long plane: l along the lean t (0: forward), h across it, w across the car)
    const obox = (cx, cy, cz, l, h, w, t, col, own, skip) => { const c = Math.cos(t), s = Math.sin(t); fbox([cx, cy, cz], [c * l / 2, s * l / 2, 0], [-s * h / 2, c * h / 2, 0], [0, 0, w / 2], col, own, skip); };
    if (D.om || D.boks) { if (D.om) omare(D, tri, quad, box); else prtljaga(D, quad, box); const n = P.length / 3; if (k && k !== 1) for (let i = 0; i < P.length; i++) P[i] *= k; return { n, tri: n / 3, pos: new Float32Array(P), nor: new Float32Array(N), col: new Float32Array(C), own: O }; }
    const fl = D.fl, A = D.arm, [ax0, ax1, ay0, ay1, aw] = A;
    // the floor (its top only: under it the shell's own) and the mats
    for (const [x0, x1, w] of D.tla) quad([x0, fl, -w], [x0, fl, w], [x1, fl, w], [x1, fl, -w], NB.tla);
    for (const [x0, x1, z0, z1] of D.pred) for (const sd of z0 < 0 ? [1] : [-1, 1]) { const a = Math.min(sd * z0, sd * z1), b = Math.max(sd * z0, sd * z1), y = fl + 0.008;
      quad([x0, y, a], [x0, y, b], [x1, y, b], [x1, y, a], NB.pred); for (let k = 1; k < 4; k++) { const x = x0 + (x1 - x0) * k / 4; quad([x - 0.015, y + 0.004, a + 0.04], [x - 0.015, y + 0.004, b - 0.04], [x + 0.015, y + 0.004, b - 0.04], [x + 0.015, y + 0.004, a + 0.04], NB.obl); } }
    // the dashboard: the binnacle with its two dials before the wheel, the switches, the vents, the glovebox; the car without one: the whole of it
    const vz = D.vol[2];
    if (D.nova) { box(ax0, ax1, ay0, ay1, -aw, aw, NB.obl, null, 'X'); box(ax0 + 0.06, ax1, fl, ay0, -aw, aw, NB.pred, null, 'XyY'); }
    box(ax0 - 0.05, ax0 + 0.15, ay1 - 0.01, ay1 + 0.085, vz - 0.2, vz + 0.2, NB.obl, null, 'y');
    for (const s of [-1, 1]) box(ax0 - 0.056, ax0 - 0.05, ay1 + 0.002, ay1 + 0.074, vz + s * 0.1 - 0.075, vz + s * 0.1 + 0.075, NB.ura, null, 'X');
    for (const zc of D.sred ? [-0.56, 0.56] : [0]) { box(ax0 - 0.035, ax0, ay0 + 0.03, ay1 - 0.03, zc - 0.15, zc + 0.15, NB.pred, null, 'X');
      for (let k = -1; k <= 1; k++) box(ax0 - 0.047, ax0 - 0.035, ay0 + 0.06, ay0 + 0.1, zc + k * 0.09 - 0.03, zc + k * 0.09 + 0.03, NB.kov, null, 'X');
      box(ax0 - 0.041, ax0 - 0.035, ay0 + 0.13, ay1 - 0.05, zc - 0.11, zc + 0.11, NB.vlo, null, 'X'); }
    for (const s of [-1, 1]) box(ax0 - 0.012, ax0, ay1 - 0.1, ay1 - 0.035, s * (aw - 0.2) - 0.07, s * (aw - 0.2) + 0.07, NB.vlo, null, 'X');
    if (!D.sred) { const s = vz < 0 ? 1 : -1; box(ax0 - 0.012, ax0, ay0 + 0.03, ay1 - 0.13, s * 0.48 - 0.2, s * 0.48 + 0.2, NB.vlo, null, 'X'); box(ax0 - 0.022, ax0 - 0.012, ay1 - 0.17, ay1 - 0.15, s * 0.48 - 0.05, s * 0.48 + 0.05, NB.kov, null, 'X'); }
    if (D.zaslon) { box(ax0 - 0.05, ax0 - 0.02, ay1 - 0.03, ay1 + 0.15, -0.17, 0.17, NB.pred); box(ax0 - 0.054, ax0 - 0.05, ay1 - 0.015, ay1 + 0.135, -0.155, 0.155, NB.zasl, null, 'X'); }
    // the console between the seats and its lever
    if (D.kon) { const [x0, x1, y1, w] = D.kon; box(x0, x1, fl, y1, -w, w, NB.obl, null, 'y'); box(x0 + 0.06, x0 + 0.36, y1, y1 + 0.03, -w + 0.02, w - 0.02, NB.nasl, null, 'y');
      const lx = x1 - 0.3; obox(lx, y1 + 0.08, 0, 0.022, 0.16, 0.022, -0.2, NB.kov, null, 'y'); box(lx - 0.012, lx + 0.048, y1 + 0.15, y1 + 0.2, -0.03, 0.03, NB.vol); }
    // the steering wheel (a ring of 14, three spokes, the hub) on its column into the dashboard
    { const [cx, cy, cz, rk] = D.vol, e = rk * Math.PI / 180, a = [-Math.cos(e), Math.sin(e), 0], u = [0, 0, 1], v = [Math.sin(e), Math.cos(e), 0], R = 0.2, t = 0.02, n = 14;
      const at = (f, r, d) => [cx + (Math.cos(f) * u[0] + Math.sin(f) * v[0]) * r + a[0] * d, cy + (Math.cos(f) * u[1] + Math.sin(f) * v[1]) * r + a[1] * d, cz + (Math.cos(f) * u[2] + Math.sin(f) * v[2]) * r + a[2] * d];
      for (let k = 0; k < n; k++) { const f0 = k / n * 2 * Math.PI, f1 = (k + 1) / n * 2 * Math.PI, o0 = R + t, i0 = R - t;
        quad(at(f0, o0, t), at(f1, o0, t), at(f1, o0, -t), at(f0, o0, -t), NB.vol); quad(at(f0, i0, t), at(f0, i0, -t), at(f1, i0, -t), at(f1, i0, t), NB.vol);
        quad(at(f0, i0, t), at(f1, i0, t), at(f1, o0, t), at(f0, o0, t), NB.vol); quad(at(f0, i0, -t), at(f0, o0, -t), at(f1, o0, -t), at(f1, i0, -t), NB.vol); }
      for (const f of [0, Math.PI, -Math.PI / 2]) { const d = [Math.cos(f) * u[0] + Math.sin(f) * v[0], Math.cos(f) * u[1] + Math.sin(f) * v[1], Math.cos(f) * u[2] + Math.sin(f) * v[2]], q = [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]], m = (R - t) / 2;
        fbox([cx + d[0] * m, cy + d[1] * m, cz + d[2] * m], [d[0] * m, d[1] * m, d[2] * m], [q[0] * 0.022, q[1] * 0.022, q[2] * 0.022], [a[0] * 0.012, a[1] * 0.012, a[2] * 0.012], NB.obl); }
      fbox([cx, cy, cz], [u[0] * 0.055, u[1] * 0.055, u[2] * 0.055], [v[0] * 0.045, v[1] * 0.045, v[2] * 0.045], [a[0] * 0.026, a[1] * 0.026, a[2] * 0.026], NB.vlo);
      const L = (ax0 + 0.08 - cx) / Math.cos(e) / 2; fbox([cx - a[0] * L, cy - a[1] * L, cz], [a[0] * L, a[1] * L, 0], [0, 0, 0.035], [v[0] * 0.035, v[1] * 0.035, 0], NB.pred); }
    // the seats: the bolsters by the cushion and the back, the head restraints (a race seat: the wings by the helmet), the stand under the cushion
    for (const [x, y, z, w, l, bh, tl] of D.sed) for (const sd of z ? [-1, 1] : [1]) { const zc = sd * z, bx = x - l / 2 + 0.05, by = y - 0.02, sn = Math.sin(tl), cs = Math.cos(tl), kl = Math.PI / 2 + tl;
      for (const s of [-1, 1]) { const zb = zc + s * (w / 2 + 0.03);
        box(x - l / 2 + 0.02, x + l / 2, y - 0.1, y + 0.04, zb - 0.03, zb + 0.03, NB.sed, null, s < 0 ? 'Z' : 'z');
        obox(bx - sn * bh * 0.45 + cs * 0.03, by + cs * bh * 0.45 + sn * 0.03, zb, bh * 0.74, 0.17, 0.06, kl, NB.sed, null, s < 0 ? 'Z' : 'z');
        if (D.dirk) obox(bx - sn * (bh - 0.14) + cs * 0.12, by + cs * (bh - 0.14) + sn * 0.12, zc + s * (w / 2 - 0.07), 0.24, 0.2, 0.05, kl, NB.sed); }
      if (!D.dirk) for (const hz of w > 1 ? [-w / 4 - 0.04, w / 4 + 0.04] : [0]) { obox(bx - sn * (bh + 0.13), by + cs * (bh + 0.13), zc + hz, 0.2, 0.09, 0.26, kl, NB.sed);
        for (const s of [-1, 1]) obox(bx - sn * (bh + 0.01), by + cs * (bh + 0.01), zc + hz + s * 0.07, 0.08, 0.02, 0.02, kl, NB.kov, null, 'xX'); }
      if (D.st) box(x - 0.2, x + 0.2, fl, y - 0.12, zc - w / 2 + 0.05, zc + w / 2 - 0.05, NB.pred, null, 'yY'); }
    // the doors' trim below the glass: the panel, its cloth, the armrest, the pocket, the pull; each vertex its door's
    for (const nm in D.vr) for (const sd of [-1, 1]) { const own = sd < 0 ? nm : nm.replace(/L$/, 'R'), zi = sd * D.zi, zd = sd * (D.zi - D.d), far = sd < 0 ? 'z' : 'Z', Q = D.vr[nm], z = (k) => sd * (D.zi - D.d - k);
      for (const [x0, x1, y0, y1] of Q) box(x0, x1, y0, y1, zi, zd, NB.obl, own, far);
      const [x0, x1, y0, y1] = Q[0], w = x1 - x0, h = y1 - y0, ya = y0 + h * 0.58;
      box(x0 + 0.07, x1 - 0.07, ya + 0.09, y1 - 0.04, zd, z(0.006), NB.vlo, own, far);
      box(x0 + w * 0.12, x0 + w * 0.8, ya, ya + 0.055, zd, z(0.055), NB.nasl, own, far);
      box(x0 + w * 0.1, x0 + w * 0.78, y0 + 0.04, y0 + 0.04 + h * 0.24, zd, z(0.03), NB.pred, own, far);
      box(x1 - 0.2, x1 - 0.09, ya + 0.13, ya + 0.16, zd, z(0.022), NB.kov, own, far); }
    const n = P.length / 3; return { n, tri: n / 3, pos: new Float32Array(P), nor: new Float32Array(N), col: new Float32Array(C), own: O };
  }
  const api = { VOZ, RAZLOG, POP, isGl, panes, pop, virt, virtAll, virtAt, split, cutApply, cutAt, sipeOf, popis, sideOf, glassIx, sipaId, NOTR, notr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GarOdp = api;
})(typeof window !== 'undefined' ? window : globalThis);
