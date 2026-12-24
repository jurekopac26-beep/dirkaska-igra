// ---- GARAŽA: vrata in pokrov motorja pri karoserijah brez kita (24. 12. 2026) ----
// Stare karoserije (kaze, rally, lm, muscle, ev, truck) so ena sama lupina brez razponov delov: vrata in pokrov se tu izrežejo iz
// lupine po pravokotniku (kot navidezna vrata v js/garage-odpiranje.js), samo v garaži in šele ob prvem odprtju. Zaprto stanje je
// bitno enako (izrez samo opiše, kateri trikotniki in kosi se zavrtijo). Za vrati je preprosta notranjost (tla, sedeža, armatura,
// volan), pod pokrovom preprost motor: oboje samo kvadri, ena mreža, samo za garažo. Brez DOM in three.js: teče tudi v node.
(function (root, factory) { const m = factory(typeof GarOdp !== 'undefined' ? GarOdp : (typeof require === 'function' ? require('./garage-odpiranje.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = m; else root.GarStare = m; })(typeof self !== 'undefined' ? self : this, function (GarOdp) {
  'use strict';
  const E_C = 0.004;
  // vrata: r = [x zadaj, x spredaj, y spodaj, y pas], zm = najmanjši |z| boka, zin = polovična širina kabine, nz = vrata samo iz
  // ploskev, obrnjenih v bok (kabina prototipa); pokrov: true = izrez iz lupine pred vetrobranom; el = brez motorja (prtljažnik)
  const SPEC = {
    kaze:   { door: { r: [-0.30, 0.98, 0.25, 0.76], zm: 0.62, zin: 0.74 }, hood: {} },
    rally:  { door: { r: [-0.10, 0.75, 0.25, 0.82], zm: 0.62, zin: 0.76 }, hood: {} },
    muscle: { door: { r: [-0.12, 0.86, 0.25, 0.86], zm: 0.62, zin: 0.72 }, hood: {} },
    ev:     { door: { r: [-0.30, 1.05, 0.25, 0.73], zm: 0.60, zin: 0.78 }, hood: null },   // (ev, truck: pokrov odpre loftBonnet v js/garage3d.js, kot zgrajen v v.loft)
    truck:  { door: { r: [-0.80, 1.02, 0.45, 1.20], zm: 0.80, zin: 0.84 }, hood: null },
    lm:     { door: { r: [-0.45, 0.80, 0.70, 1.08], zm: 0.20, zin: 0.40, nz: 0.25, cb: 0.50, hr: 0.05, cz: 0.30, nw: 1 }, hood: null },   // (pokrov motorja ima že: LID_OLD.lm)
    formula: { door: null, hood: null },   // (brez vrat; obloga motorja: LID_OLD.formula v js/garage3d.js)
  };
  const polyOf = (p, t) => { const o = t * 9; return [[p[o], p[o + 1], p[o + 2], 1, 0, 0], [p[o + 3], p[o + 4], p[o + 5], 0, 1, 0], [p[o + 6], p[o + 7], p[o + 8], 0, 0, 1]]; };
  function cutNew(p, o) { return { p, c: o && o.c || null, tubs: o && o.tubs || [], src: [], ix: new Map(), T: [], W: [], own: [], gk: [], mov: {}, on: false }; }
  function cutAdd(X, t, P, own, gk) { if (!P) return; let j = X.ix.get(t); if (j == null) { j = X.src.length; X.ix.set(t, j); X.src.push(t); }
    for (let k = 1; k + 1 < P.length; k++) { X.T.push(j); X.own.push(own || null); X.gk.push(gk || null); for (const v of [P[0], P[k], P[k + 1]]) X.W.push(v[3], v[4], v[5]); } }
  function cutEnd(X) { const n = X.T.length; X.P0 = new Float32Array(X.src.length * 9); X.N0 = new Float32Array(X.src.length * 9);
    X.pos = new Float32Array(n * 9); X.nor = new Float32Array(n * 9); X.col = new Float32Array(n * 9); X.ain = new Uint8Array(n * 3);
    X.gks = Array.from(new Set(X.gk.filter(Boolean))); X.by = X.src.map(() => []); for (let i = 0; i < n; i++) X.by[X.T[i]].push(i); return X; }
  const norOf = (p, o) => { const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
  // (kos lupine znotraj polprostorov G (vsak g(v) >= 0), brez krogov kolesnih korit; pass: kateri trikotniki sploh; whole: celi sem)
  function region(X, name, G, pass, tubs, used, whole) {
    const p = X.p, T = [], K = [], split = GarOdp.split;
    for (let t = 0; t < p.length / 9; t++) { if (used.has(t)) continue; if (whole && whole(t)) { T.push(t); used.add(t); continue; } if (!pass(t)) continue;
      let P = polyOf(p, t); if (G.some(g => P.every(v => g(v) <= E_C))) continue;
      const rest = []; for (const g of G) { if (P.every(v => g(v) >= -E_C)) continue; const h = split(P, g); if (h[1]) rest.push(h[1]); P = h[0]; if (!P) break; }
      let part = P ? [P] : [];
      for (const tb of tubs) { const nd = []; for (let cur of part) { for (let k = 0; k < 16 && cur; k++) { const f = k * Math.PI / 8, cs = Math.cos(f), sn = Math.sin(f), h = split(cur, v => (v[0] - tb[0]) * cs + (v[1] - tb[1]) * sn - tb[2]); if (h[0]) nd.push(h[0]); cur = h[1]; } if (cur) rest.push(cur); } part = nd; }
      if (!part.length) continue; used.add(t); if (!rest.length) { T.push(t); continue; }
      for (const q of part) { cutAdd(X, t, q, name, null); K.push(q); } for (const q of rest) cutAdd(X, t, q, null, null); }
    T.sort((a, b) => a - b); const runs = []; for (const t of T) { const r = runs[runs.length - 1]; if (r && r[1] === t * 3) r[1] = t * 3 + 3; else runs.push([t * 3, t * 3 + 3]); }
    runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    const pts = []; for (const t of T) for (let k = 0; k < 3; k++) pts.push([p[t * 9 + k * 3], p[t * 9 + k * 3 + 1], p[t * 9 + k * 3 + 2]]); for (const q of K) for (const v of q) pts.push(v);
    return { o: runs[0] || [0, 0], x: runs.slice(1), src: null, on: name, n: T.length, nk: K.length, rez: 0, ok: T.length + K.length > 0, cut: X, pts, stara: true };
  }
  const glOf = (c, o) => !!c && GarOdp.isGl(c, o) && GarOdp.isGl(c, o + 3) && GarOdp.isGl(c, o + 6);
  // (steklo vrat stare karoserije: bočno steklo nad pasom v dolžini vrat; kliče winOf v js/garage3d.js namesto pravila 25..72 %)
  function glass(id, cx, cy) { const S = SPEC[id], D = S && S.door; return !!D && cx > D.r[0] - 0.01 && cx < (D.gx || D.r[1]) + 0.13 && cy > D.r[3] - 0.1; }
  // (navidezna vrata in pokrov: U.__vd, U.__cut; o = { c, tubs, tri }: barve, kolesna korita, steklo vrat (trikotnik -> doorL|doorR);
  // o.brezPokrova: pokrov odpre garaža sama (KAZE RS, kzLid): ista pločevina ne sme biti še v izrezu)
  function build(id, U, p, o) {
    const S = SPEC[id]; if (!S || U.__vd || U.kit) return null; const c = o && o.c || null, tri = o && o.tri || new Map(), X = cutNew(p, o), vd = {}, used = new Set();
    let x0 = 1e9, x1 = -1e9, hw = 0, yt = 0; for (let i = 0; i < p.length; i += 3) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; if (Math.abs(p[i + 2]) > hw) hw = Math.abs(p[i + 2]); if (p[i + 1] > yt) yt = p[i + 1]; }
    if (S.door) { const D = S.door, [a, b, ya, yb] = D.r;
      const tubs = X.tubs.map(q => [q.x, q.y, q.r + 0.05]).filter(q => q[0] + q[2] > a && q[0] - q[2] < b && q[1] + q[2] > ya);
      for (const s of [-1, 1]) { const name = s < 0 ? 'doorL' : 'doorR', G = [v => v[0] - a, v => b - v[0], v => v[1] - ya, v => yb - v[1]];
        const R = region(X, name, G, (t) => { const q = t * 9; if (tri.has(t)) return false; for (let k = 0; k < 3; k++) if (p[q + k * 3 + 2] * s < D.zm - E_C) return false; return norOf(p, q)[2] * s > (D.nz || 0.12); }, tubs, used, (t) => tri.get(t) === name);
        if (!R.ok) continue; let zo = 0, y1 = yb; for (const v of R.pts) { if (v[0] > b - 0.12 && v[1] <= yb + E_C && v[2] * s > zo) zo = v[2] * s; if (v[1] > y1) y1 = v[1]; }
        R.hinge = [[b, ya, s * (zo || D.zm)], [b, yb, s * (zo || D.zm)]]; R.sg = s; R.y1 = y1; delete R.pts; vd[name] = R; } }
    if (S.hood && !(o && o.brezPokrova)) { let ws = -1e9; if (c) for (let t = 0; t < p.length / 9; t++) { const q = t * 9; if (!glOf(c, q)) continue; const n = norOf(p, q); if (n[0] < 0.2 || n[1] < 0.2 || Math.abs(n[2]) > 0.45) continue;
          const cy = (p[q + 1] + p[q + 4] + p[q + 7]) / 3; if (cy < 0.45 * yt || Math.max(p[q], p[q + 3], p[q + 6]) > x1 - 0.7) continue; for (let k = 0; k < 3; k++) if (p[q + k * 3] > ws) ws = p[q + k * 3]; }
      const a = ws + 0.05, b = x1 - 0.2, zh = hw - 0.17;
      if (ws > -1e8 && b - a > 0.35) { const G = [v => v[0] - a, v => b - v[0], v => v[2] + zh, v => zh - v[2]];
        const R = region(X, 'hood', G, (t) => { const q = t * 9; return !glOf(c, q) && norOf(p, q)[1] > 0.55 && (p[q + 1] + p[q + 4] + p[q + 7]) / 3 > 0.4 * yt; }, [], used, null);
        if (R.ok) { let hy = -1e9, ylo = 1e9; for (const v of R.pts) { if (v[0] < a + 0.1 && v[1] > hy) hy = v[1]; if (v[1] < ylo) ylo = v[1]; }
          R.hinge = [[a, hy, -1], [a, hy, 1]]; R.sg = 1; R.box = [a, b, ylo, hy, zh]; R.el = !!S.hood.el; delete R.pts; vd.hood = R; } } }
    U.__vd = vd; U.__cut = cutEnd(X); return vd;
  }
  // (kvadri v eno mrežo: [x0, x1, y0, y1, z0, z1, barva 0xrrggbb])
  function boxes(list) {
    const n = list.length * 36, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let i = 0;
    const F = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];   // (os normale d, osi ploskve, smer)
    for (const b of list) { const lo = [b[0], b[2], b[4]], hi = [b[1], b[3], b[5]], r = (b[6] >> 16 & 255) / 255, g = (b[6] >> 8 & 255) / 255, bl = (b[6] & 255) / 255;
      for (const [d, e, f, s] of F) { const V = (u, w) => { const q = [0, 0, 0]; q[d] = s > 0 ? hi[d] : lo[d]; q[e] = u ? hi[e] : lo[e]; q[f] = w ? hi[f] : lo[f]; return q; };
        const Q = s > 0 ? [V(0, 0), V(1, 0), V(1, 1), V(0, 0), V(1, 1), V(0, 1)] : [V(0, 0), V(1, 1), V(1, 0), V(0, 0), V(0, 1), V(1, 1)];
        for (const q of Q) { pos[i] = q[0]; pos[i + 1] = q[1]; pos[i + 2] = q[2]; nor[i] = 0; nor[i + 1] = 0; nor[i + 2] = 0; nor[i + d] = s; col[i] = r; col[i + 1] = g; col[i + 2] = bl; i += 3; } } }
    return { pos, nor, col };
  }
  const C_TLA = 0x3a3c41, C_SED = 0x565a63, C_ARM = 0x44474e, C_VOL = 0x2f3136, C_MOT = 0x70747b, C_POK = 0x8a2a22, C_CEV = 0x9a9da3, C_AKU = 0x30343a;
  // (notranjost za vrati: tla, sedeža, armatura, volan na levi; mere iz pravokotnika vrat)
  function cabin(id) {
    const S = SPEC[id], D = S && S.door; if (!D) return null; const [a, b, ya] = D.r, yb = D.cb || D.r[3], hr = D.hr || 0.36, z = D.cz || D.zin, fl = id === 'lm' ? 0.2 : ya - 0.05, st = Math.max(fl + 0.16, yb - 0.44), nh = Math.min(0.2, hr * 0.6), L = [];
    L.push([a - (D.nw ? 0.15 : 0.75), b + 0.12, fl - 0.04, fl, -z, z, C_TLA]);
    if (!D.nw) L.push([a - 0.8, a - 0.74, fl, yb + 0.05, -z, z, C_ARM]);   // (stena za sedeži)
    for (const s of [-1, 1]) { const zc = s * z * 0.5, w = Math.min(0.26, z * 0.42);
      L.push([a + 0.02, a + 0.56, fl, st, zc - w, zc + w, C_SED]); L.push([a - 0.12, a + 0.04, st - 0.04, yb + nh, zc - w, zc + w, C_SED]); L.push([a - 0.1, a + 0.02, yb + nh, yb + hr, zc - w * 0.6, zc + w * 0.6, C_SED]); }
    L.push([b - 0.2, b + 0.1, st + 0.1, yb - 0.02, -z, z, C_ARM]); L.push([-0.1 + (a + b) / 2, b - 0.2, fl, st - 0.05, -0.09, 0.09, C_ARM]);   // (armatura, sredinska konzola)
    { const wx = b - 0.36, wy = yb - (hr < 0.1 ? 0.1 : 0.02), wz = -z * 0.5, r = 0.15; L.push([wx, b - 0.2, wy - 0.025, wy + 0.025, wz - 0.025, wz + 0.025, C_VOL]);
      for (let k = 0; k < 12; k++) { const f = k * Math.PI / 6, y = wy + r * Math.sin(f), q = wz + r * Math.cos(f); L.push([wx - 0.02, wx + 0.02, y - 0.03, y + 0.03, q - 0.03, q + 0.03, C_VOL]); } }
    return L;
  }
  // (pod pokrovom: korito, motor s pokrovoma, zbiralnik, hladilnik, akumulator; el: samo korito s pokrovom)
  function bay(R) {
    if (!R || !R.box) return null; const [a, b, ylo, hy, zh] = R.box, top = Math.min(ylo, hy) - 0.07, fl = top - 0.36, z = zh - 0.06, L = [], xm = (a + b) / 2, l = b - a;
    L.push([a + 0.03, b - 0.03, fl - 0.03, fl, -z, z, C_TLA]); L.push([a + 0.01, a + 0.04, fl, top + 0.03, -z, z, C_ARM]); L.push([b - 0.04, b - 0.01, fl, top - 0.02, -z, z, C_ARM]);
    for (const s of [-1, 1]) L.push([a + 0.03, b - 0.03, fl, top, s * z - 0.015, s * z + 0.015, C_ARM]);
    if (R.el) { L.push([a + 0.1, b - 0.1, fl, top - 0.06, -z + 0.08, z - 0.08, C_ARM]); L.push([a + 0.14, b - 0.14, top - 0.06, top - 0.04, -z + 0.12, z - 0.12, C_SED]); return L; }
    const ex = Math.min(0.62, l * 0.62), ez = Math.min(0.3, z * 0.5);
    L.push([xm - ex / 2, xm + ex / 2, fl + 0.04, top - 0.1, -ez, ez, C_MOT]);
    for (const s of [-1, 1]) L.push([xm - ex / 2 + 0.03, xm + ex / 2 - 0.03, top - 0.1, top - 0.04, s * ez * 0.55 - ez * 0.32, s * ez * 0.55 + ez * 0.32, C_POK]);
    L.push([xm - ex / 2 + 0.06, xm + ex / 2 - 0.06, top - 0.1, top - 0.02, -0.035, 0.035, C_CEV]);
    L.push([b - 0.12, b - 0.06, fl + 0.06, top - 0.05, -z + 0.1, z - 0.1, C_CEV]);   // (hladilnik)
    L.push([a + 0.08, a + 0.3, fl, fl + 0.2, z - 0.36, z - 0.08, C_AKU]); L.push([a + 0.08, a + 0.24, fl, fl + 0.16, -z + 0.08, -z + 0.3, C_CEV]);   // (akumulator, posoda)
    return L;
  }
  // (popis za tabelo in test: kaj se pri stari karoseriji odpre)
  // (kateri del je na točki lupine: za klik v garaži, kjer trikotnik ni cel v vratih)
  function at(id, U, x, y, z) { const S = SPEC[id], vd = U && U.__vd; if (!S || !vd) return null; const D = S.door, H = vd.hood && vd.hood.box;
    if (H && x >= H[0] - 0.02 && x <= H[1] + 0.02 && Math.abs(z) <= H[4] + 0.02 && y >= H[2] - 0.06) return 'hood';
    if (D && x >= D.r[0] && x <= D.r[1] + 0.13 && y >= D.r[2] && Math.abs(z) >= D.zm - 0.04) { const n = z < 0 ? 'doorL' : 'doorR'; return vd[n] ? n : null; }
    return null; }
  const DRUGJE = { ev: 'loft', truck: 'loft', lm: 'pokrov motorja zadaj', formula: 'pokrov motorja zadaj' };   // (pokrov, ki ga odpre js/garage3d.js: loftBonnet, LID_OLD)
  function popis(id) { const S = SPEC[id]; return S ? { vrata: !!S.door, pokrov: !!S.hood || !!DRUGJE[id], kako: S.hood ? 'izrez' : DRUGJE[id] } : null; }
  return { SPEC, build, glass, boxes, cabin, bay, at, popis };
});
