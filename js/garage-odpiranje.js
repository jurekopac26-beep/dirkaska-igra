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
  const LID = /^(trunk|tailgate)$/, POP = 10 * Math.PI / 180, LIFT = 72 * Math.PI / 180;
  const RAZLOG = {
    W: 'vetrobransko steklo je vlepljeno, v resnici se ne odpre',
    R: 'zadnje steklo je vlepljeno v karoserijo, v resnici se ne odpre',
    RV: 'zadnje steklo se odpre skupaj s prtljažnimi vrati',
    dvig: 'terenec z bočno obešenimi zadnjimi vrati in prostim steklom nad njimi: steklo se dvigne posebej (tečaj zgoraj)',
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
  };
  /* Podatki na vozilo (samo kjer skupno pravilo ne zadošča; metri, x naprej):
       zadnja: [x0, x1]   zadnja stranska vrata, ki so na modelu šiv na lupini (četrt ali lupina): steklo v tem območju se spusti kot v
                          vratih; vrata se odprejo kot navidezna (virt): kjer rob seka trikotnike lupine, se ti v garaži razrežejo (izrez, cut*)
       drsna: true        ta vrata so v resnici drsna: 11 cm ven in nazaj vzdolž vozila
       siv: x             sprednja in zadnja vrata sta en razpon door*: šiv med njimi; vsaka se odprejo posebej (virt)
       dvig: true         terenec z bočno obešenimi zadnjimi vrati (pokončen tečaj): steklo nad njimi se dvigne posebej (ključ = ime vrat,
                          tečaj na zgornjem robu stekla); pri vseh drugih gre zadnje steklo z vrati
       ne: { kaj: razlog } kar vozilo ima, a se ne odpre */
  const VOZ = {
    kozorog: { zadnja: [-0.885, -0.25] }, mrmot: { zadnja: [-0.82, -0.2] }, zlatica: { zadnja: [-0.97, -0.22] }, merjasec: { zadnja: [-1.185, -0.16] },
    superkombi: { zadnja: [-0.99, -0.06], drsna: true }, mrozdirka: { zadnja: [-0.74, 0.0] }, tur: { zadnja: [-0.68, 0.08] },
    nosorogmt: { zadnja: [-1.0, 0.2], drsna: true },
    los4x4: { siv: -0.16 }, medved: { siv: 0.01 }, vran: { siv: -0.12, dvig: true },   // (medved, los4x4: lestev čez zadnje steklo, zato gre steklo z vrati)
    kamen: { ne: { 'vrata zaboja': 'vrata zaboja so na modelu samo narisana' } },
    // (vozila iz prometa: v garaži jih ni, popis in test jih pokrijeta)
    pmestni: { zadnja: [-1.153, -0.333] }, pobli: { zadnja: [-1.211, -0.311] }, pkompaktnix: { zadnja: [-1.174, -0.274] }, pdruzinski: { zadnja: [-1.061, -0.161], drsna: true },
    pkompaktni: { zadnja: [-1.146, -0.246] }, pmalix: { zadnja: [-1.161, -0.261] }, pkupex: { zadnja: [-1.179, -0.279] }, pterenec: { zadnja: [-1.179, -0.279] },
    pokrogli: { zadnja: [-1.165, -0.325] }, pelektricni: { zadnja: [-1.039, -0.139] }, plimuzina: { zadnja: [-1.046, -0.146] },
  };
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
    const L = rangeList(R), V = VOZ[id] || {}, vd = U && U.__vd || {}, X = U && U.__cut || null, fix = { W: 0, R: 0, RV: 0, S: 0, T: 0, D: 0 }, side = { '-1': [], '1': [] }, rear = { '-1': [], '1': [] }, lid = {};
    let xa = 1e9, xb = -1e9, da = 1e9, db = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (const r of L) if (/^door[LR]$/.test(r[2])) for (let i = r[0]; i < r[1]; i++) { const x = p[i * 3]; if (x < da) da = x; if (x > db) db = x; }
    if (!(db > da)) { da = xa + 0.25 * (xb - xa); db = xa + 0.72 * (xb - xa); }
    const mid = (da + db) / 2, dg = !!(W.s.doorL || W.s.doorR);
    if (V.siv != null && R) for (const ch of ['L', 'R']) { const a = [], b = [], k1 = 'door' + ch, k2 = 'door2' + ch; if (!vd[k2] || !W.s[k1]) continue;   // (steklo sprednjih in zadnjih vrat: po šivu, kot vrata)
      const nk = (k) => { let n = 0; if (X) for (const g of X.gk) if (g === k) n++; return n; }; if (!nk(k2) && ![...W.tri].some(([t, k]) => k === k1 && Math.max(p[t * 9], p[t * 9 + 3], p[t * 9 + 6]) <= V.siv + E_C)) continue;
      for (const [t, k] of W.tri) if (k === k1) { if (X && X.ix.has(t)) { W.tri.delete(t); continue; } (Math.min(p[t * 9], p[t * 9 + 3], p[t * 9 + 6]) - V.siv >= -E_C ? a : b).push(t); }
      cutBox(mk(W, k1, a, p), X, k1, p); cutBox(mk(W, k2, b, p), X, k2, p); }
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (W.tri.has(t) || !isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      const rn = rangeAt(L, t * 3); if (!rn || !GLASS_IN.test(rn)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, ny, nz) || 1;
      const cx = (p[o] + p[o + 3] + p[o + 6]) / 3, cz = (p[o + 2] + p[o + 5] + p[o + 8]) / 3;
      if (LID.test(rn)) { if (V.dvig) (lid[rn] || (lid[rn] = [])).push(t); else fix.RV++; continue; }
      if (Math.abs(ny / l) > 0.93 && cx > da && cx < db) { fix.S++; continue; }
      if (Math.abs(nz / l) < 0.45 || /^door/.test(rn)) { if (cx > mid) fix.W++; else fix.R++; continue; }
      const s = cz < 0 ? -1 : 1;
      if (V.zadnja && !W.s['door2' + (s < 0 ? 'L' : 'R')] && inX(p, o, V.zadnja[0] - E_VR, V.zadnja[1] + E_VR)) { rear[s].push(t); continue; }
      side[s].push([Math.min(p[o], p[o + 3], p[o + 6]), Math.max(p[o], p[o + 3], p[o + 6]), t]); }
    for (const s of [-1, 1]) { const T = side[s].sort((a, b) => b[1] - a[1]), ch = s < 0 ? 'L' : 'R', D = W.s['door' + ch]; let g = null, nS = 0; const G = [];
      if (rear[s].length) mk(W, 'door2' + ch, rear[s], p);
      for (const q of T) { if (g && q[1] >= g.x0 - 0.012) { g.t.push(q[2]); if (q[0] < g.x0) g.x0 = q[0]; } else G.push(g = { x0: q[0], x1: q[1], t: [q[2]] }); }
      for (const g2 of G) { let key;
        if (!dg && R) { fix.D += g2.t.length; continue; }
        if (g2.x0 >= (D ? D.box[1] : db) - 0.02) { if (g2.x1 - g2.x0 < 0.12 || W.s['T' + ch]) { fix.T += g2.t.length; continue; } key = 'T' + ch; }
        else { nS++; key = 'S' + ch + (nS > 1 ? nS : ''); }
        mk(W, key, g2.t, p, s); } }
    /* (zadnje steklo, ki se dvigne posebej: ključ = ime vrat, da se z odprtimi vrati zasuče z njimi (garage3d.js winIn); S.lift = [x, y]
       zgornjega roba (tečaj). Z njim gre, kar je pritrjeno nanj: trikotniki vrat ali drobnih delov (brisalec, lamele), ki so v celoti v
       okviru stekla in tik pred njim; ti niso v W.tri (klik nanje odpre vrata)) */
    for (const rn in lid) { const S = mk(W, rn, lid[rn], p), B = S.box; let hx = 0, n = 0; for (let j = 0; j < S.v.length; j++) if (S.y[j] > B[3] - 0.01) { hx += S.x[j]; n++; }
      S.lift = [hx / n, B[3]]; S.ng = S.v.length;
      for (let t = 0; t < p.length / 9; t++) { if (W.tri.has(t)) continue; const o = t * 9, r = rangeAt(L, t * 3); if (!r || (r !== rn && GLASS_IN.test(r))) continue; let ok = true;
        for (let q = 0; q < 9 && ok; q += 3) ok = p[o + q] >= B[0] - 0.09 && p[o + q] <= B[1] + 0.03 && p[o + q + 1] >= B[2] - 0.03 && p[o + q + 1] <= B[3] + 0.03 && p[o + q + 2] >= B[4] - 0.03 && p[o + q + 2] <= B[5] + 0.03;
        if (ok) for (let q = 0; q < 3; q++) { const i = t * 3 + q; S.v.push(i); S.x.push(p[i * 3]); S.y.push(p[i * 3 + 1]); S.z.push(p[i * 3 + 2]); } } }
    W.fix = fix; return W;
  }
  // (kosi šipe iz izreza: v okvir šipe; S.cut: šipo ob spustu riše tudi prekrivna mreža, S.nc: število kosov)
  function cutBox(S, X, key, p) { let n = 0; if (X) for (let i = 0; i < X.T.length; i++) if (X.gk[i] === key) { n++; const o = X.src[X.T[i]] * 9, B = S.box;
      for (let q = 0; q < 3; q++) { const a = X.W[i * 9 + q * 3], b = X.W[i * 9 + q * 3 + 1], c = X.W[i * 9 + q * 3 + 2]; for (let d = 0; d < 3; d++) { const v = a * p[o + d] + b * p[o + 3 + d] + c * p[o + 6 + d]; B[d * 2] = Math.min(B[d * 2], v); B[d * 2 + 1] = Math.max(B[d * 2 + 1], v); } } }
    if (n) { S.cut = X; S.nc = n; } return S; }
  // (odklopljena šipa pri a (0 zaprta .. 1 odprta): okrog pokončnega tečaja na sprednjem robu, zadnji rob ~6 cm navzven)
  function pop(S, p, a) { const th = a * (S.th || POP), cs = Math.cos(th), sn = Math.sin(th), hx = S.box[1];
    for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, dx = S.x[j] - hx; p[i] = hx + dx * cs; p[i + 2] = S.z[j] - S.pop * dx * sn; } }
  // (dvignjeno zadnje steklo pri a (0 zaprto .. 1 odprto): okrog vodoravnega tečaja na zgornjem robu, spodnji rob ven in gor; n: normale
  //  mreže (kot zgrajene ob prvem klicu, S.n0), zasukane s steklom)
  function lift(S, p, a, n) { const th = a * LIFT * (S.lift[0] < 0 ? 1 : -1), cs = Math.cos(th), sn = Math.sin(th), hx = S.lift[0], hy = S.lift[1];
    if (n && !S.n0) { S.n0 = new Float32Array(S.v.length * 2); for (let j = 0; j < S.v.length; j++) { S.n0[j * 2] = n[S.v[j] * 3]; S.n0[j * 2 + 1] = n[S.v[j] * 3 + 1]; } }
    for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, dx = S.x[j] - hx, dy = S.y[j] - hy; p[i] = hx + dx * cs + dy * sn; p[i + 1] = hy - dx * sn + dy * cs;
      if (n) { const nx = S.n0[j * 2], ny = S.n0[j * 2 + 1]; n[i] = nx * cs + ny * sn; n[i + 1] = ny * cs - nx * sn; } } }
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
    let on = false; for (const k in X.mov) if (X.mov[k]) on = true; const gs = {};
    for (const k of X.gks) { const S = W && W.s[k]; if (S && S.a > 0) { on = true; gs[k] = S.a * 0.97 * (S.box[3] - S.box[2]); } }
    if (on !== X.on) { X.on = on;
      for (let j = 0; j < X.src.length; j++) { const o = X.src[j] * 9;
        if (on) { for (let q = 0; q < 9; q++) { X.P0[j * 9 + q] = pa[o + q]; X.N0[j * 9 + q] = na[o + q]; } for (let q = 3; q < 9; q++) pa[o + q] = pa[o + q % 3]; }
        else for (let q = 0; q < 9; q++) { pa[o + q] = X.P0[j * 9 + q]; na[o + q] = X.N0[j * 9 + q]; } } }
    if (!on) return false;
    for (let i = 0, w = 0; i < X.T.length; i++) { const j = X.T[i] * 9, s = X.src[X.T[i]], mv = X.own[i] && X.mov[X.own[i]], dy = X.gk[i] && gs[X.gk[i]] || 0;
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
     o: { c: barve (steklo se ne reže), tubs: kolesna korita [{ x, y, r }] (metri; rob vrat gre okrog loka) } */
  function virtAll(id, U, p, o) {
    if (U.__vd) return U.__vd; const out = U.__vd = {}, V = VOZ[id]; if (!V || !U.ranges) return out; const X = cutNew(p, o);
    for (const n of V.siv != null ? ['doorL', 'doorR', 'door2L', 'door2R'] : ['door2L', 'door2R']) { const r = virt(id, n, p, U.ranges, X); if (r && r.ok) out[n] = r; }
    if (X.src.length) U.__cut = cutEnd(X);
    return out;
  }
  function virtAt(id, U, p, vi) { const A = virtAll(id, U, p);
    for (const n in A) { const r = A[n]; if (vi >= r.o[0] && vi < r.o[1]) return n; for (const q of r.x) if (vi >= q[0] && vi < q[1]) return n; } return null; }
  // (šipe mreže brez garaže: kot garage3d.js winOf, za test in tabelo)
  function sipeOf(p, c, R, id, tubs) {
    const W = { tri: new Map(), s: {}, gl: [] }, L = rangeList(R); let xa = 1e9, xb = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (!isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, az * bx - ax * bz, nz) || 1; if (Math.abs(nz / l) < 0.45) continue;
      let sd = null; if (R) { const n = rangeAt(L, t * 3); if (n && /^door/.test(n)) sd = n; }
      else { const fx = ((p[o] + p[o + 3] + p[o + 6]) / 3 - xa) / Math.max(0.5, xb - xa); if (fx > 0.25 && fx < 0.72) sd = (p[o + 2] + p[o + 5] + p[o + 8]) / 3 < 0 ? 'doorL' : 'doorR'; }
      if (!sd) continue; W.tri.set(t, sd);
      const S = W.s[sd] || (W.s[sd] = { v: [], y: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], a: 0 });
      for (let q = 0; q < 3; q++) { const i = t * 3 + q, B = S.box; S.v.push(i); S.y.push(p[i * 3 + 1]); for (let d = 0; d < 3; d++) { B[d * 2] = Math.min(B[d * 2], p[i * 3 + d]); B[d * 2 + 1] = Math.max(B[d * 2 + 1], p[i * 3 + d]); } } }
    const U = { ranges: R }; if (R) virtAll(id, U, p, { c, tubs }); panes(W, p, c, R, id, U); W.vd = U.__vd || {}; W.cut = U.__cut || null; return W;
  }
  /* Popis vozila: { vrata: [{ ime, odpre, virt?, razlog? }], sipe: [{ id, kljuc?, nacin: 'spust' | 'odklop' | 'dvig' | 'z vrati' | null, razlog?, n }] }.
     p, c, R kot zgoraj (p null: stara karoserija brez mreže v testu); M: model (id) */
  function popis(p, c, R, M, tubs) {
    const id = M && M.id, V = VOZ[id] || {}, out = { vrata: [], sipe: [] }, has = (n) => !!R && !!R[n] && R[n].o && R[n].o[1] > R[n].o[0], W = p ? sipeOf(p, c, R, id, tubs) : null, vd = W ? W.vd : {};
    for (const n of ['doorL', 'doorR', 'door2L', 'door2R', 'trunk', 'tailgate']) { const r = vd[n];
      if (r && (V.siv == null || /^door2/.test(n))) out.vrata.push({ ime: n, odpre: true, virt: true, izrez: !!r.cut, drsna: !!r.slide });
      else if (has(n)) out.vrata.push({ ime: n, odpre: true });
      else if (/^door2/.test(n) && R && p && (V.zadnja || V.siv != null)) out.vrata.push({ ime: n, odpre: false, razlog: V.siv != null ? RAZLOG.skupaj : RAZLOG.lupina, skupaj: V.siv != null }); }
    if (!R) out.vrata.push({ ime: 'vsa', odpre: false, razlog: RAZLOG.stara });
    for (const k in V.ne || {}) out.vrata.push({ ime: k, odpre: false, razlog: V.ne[k] });
    if (R && !out.vrata.some(q => /^door/.test(q.ime))) out.vrata.push({ ime: 'stranska', odpre: false, razlog: RAZLOG.odprt });
    if (p) { const F = W.fix;
      for (const k in W.s) out.sipe.push({ id: sipaId(k), kljuc: k, nacin: W.s[k].lift ? 'dvig' : W.s[k].pop ? 'odklop' : 'spust', razlog: W.s[k].lift ? RAZLOG.dvig : undefined, n: (W.s[k].ng || W.s[k].v.length) / 3 + (W.s[k].nc || 0) });
      if (F.W) out.sipe.push({ id: 'W', nacin: null, razlog: RAZLOG.W, n: F.W });
      if (F.RV) out.sipe.push({ id: 'R', nacin: 'z vrati', razlog: RAZLOG.RV, n: F.RV });
      if (F.R) out.sipe.push({ id: F.RV || LID.test(Object.keys(W.s).find(k => W.s[k].lift) || '') ? 'R2' : 'R', nacin: null, razlog: RAZLOG.R, n: F.R });
      if (F.S) out.sipe.push({ id: 'streha', nacin: null, razlog: RAZLOG.S, n: F.S });
      if (F.T) out.sipe.push({ id: 'T', nacin: null, razlog: RAZLOG.T, n: F.T });
      if (F.D) out.sipe.push({ id: 'bok', nacin: null, razlog: RAZLOG.D, n: F.D });
      if (!Object.keys(W.s).length && !F.D) out.sipe.push({ id: 'bočne', nacin: null, razlog: RAZLOG.brezSip, n: 0 }); }
    return out;
  }
  const api = { VOZ, RAZLOG, POP, LIFT, isGl, panes, pop, lift, virt, virtAll, virtAt, split, cutApply, cutAt, sipeOf, popis, sideOf, glassIx, sipaId };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GarOdp = api;
})(typeof window !== 'undefined' ? window : globalThis);
