// The seven old vehicles (FORMULA ORKAN, TAIFUN LM, SAMUM 4x4, KAZE RS, BURJA R7, VIHAR V8, STRELA EV) for tests/deli-pregled.test.js. They
// have the garage's parts but no kit (js/deli/stara.js), so Render.kitTry and kitInfo have nothing for them: here the same answers from
// what they are drawn with (render.js oldDeliEntry, oldRims, makeCarMesh; loadCars of avto-cel.js lets them out). The car is the whole one,
// as the race draws it, in Visoki: the rest of it is every mesh in sight but the wheels and the start numbers; a part's triangles are
// looked for on it and the mesh that has each one is the piece that breaks off with it ('hood', 'mirrorL', 'mirrorR', 'bumperF',
// 'bumperR'), 'tail' the tail lamps' lit faces, 'body' the body that stays, '(missing)' none: fitted but not drawn.
// A hidden part ('(inner)') is not to be drawn on these cars at all: '(drawn)' if the car with it isn't the stock one, triangle for triangle.
'use strict';
const A = require('./avto-cel.js'), L = require('./deli-geo.js');

const isGlass = (C, o) => (Math.abs(C[o] - 0.1) < 1e-4 && Math.abs(C[o + 1] - 0.13) < 1e-4 && Math.abs(C[o + 2] - 0.19) < 1e-4) || (Math.abs(C[o] - 0.04) < 1e-4 && Math.abs(C[o + 1] - 0.05) < 1e-4 && Math.abs(C[o + 2] - 0.08) < 1e-4);
const area = (P, o) => { const a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]];
  return Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); };
const nonIx = (g) => (g.index ? g.toNonIndexed() : g).attributes.position.array;
const SAME = 2e-4, CELL = 2e-3;   // (the same triangle twice, once through a piece's own frame: its corners within 0.2 mm)

module.exports = function stari(X, M) {
  const R = X.Render, O = R._old, D = X.DELI;
  const key = (i, j, k) => i + ',' + j + ',' + k, mid = (P, o) => [0, 1, 2].map(c => (P[o + c] + P[o + 3 + c] + P[o + 6 + c]) / 3);
  // the car's triangles without its wheels: { P, C, at: [the piece's name] }; folded ones (a piece taken out) aren't there
  function car(deli, hi) {
    O.hi(hi !== false); const v = R.garageCar(M, 0xc0392b, '7', true, deli, false), names = new Map(), skip = new Set([v.dec, ...(v.dec.sideNums || [])]);
    for (const w of [...v.wf, ...v.wr]) w.traverse(o => skip.add(o));
    names.set(v.tail, 'tail'); for (const q of [v.oPiece, v.fp && v.fp.parts]) for (const n in q || {}) if (q[n]) q[n].traverse(o => names.set(o, n));
    const ms = A.meshes(v).filter(m => !skip.has(m.o)), P = [], C = [], at = [];
    for (const m of ms) for (let o = 0; o < m.P.length; o += 9) if (area(m.P, o) > 1e-9) { for (let k = 0; k < 9; k++) { P.push(m.P[o + k]); C.push(m.C[o + k]); } at.push(names.get(m.o) || 'body'); }
    return { P: Float32Array.from(P), C: Float32Array.from(C), at, v }; }
  // where each triangle of Q is on car K: [K's triangle or -1]; each of K's once
  function find(K, Q) {
    const H = new Map(), used = new Uint8Array(K.at.length);
    for (let t = 0; t < K.at.length; t++) { const k = key(...mid(K.P, t * 9).map(c => Math.floor(c / CELL))); let l = H.get(k); if (!l) H.set(k, l = []); l.push(t); }
    const out = []; for (let o = 0; o < Q.length; o += 9) { const m = mid(Q, o), lo = m.map(c => Math.floor((c - SAME) / CELL)), hi = m.map(c => Math.floor((c + SAME) / CELL)); let hit = -1;
      for (let i = lo[0]; i <= hi[0] && hit < 0; i++) for (let j = lo[1]; j <= hi[1] && hit < 0; j++) for (let k = lo[2]; k <= hi[2] && hit < 0; k++) for (const t of H.get(key(i, j, k)) || []) {
        if (used[t]) continue; let ok = true; for (let q = 0; q < 9 && ok; q++) ok = Math.abs(K.P[t * 9 + q] - Q[o + q]) <= SAME; if (ok) { hit = t; used[t] = 1; break; } }
      out.push(hit); }
    return out; }
  // a part's own triangles (without the ones it sets round it, id+'+'): { P, inner: is it a hidden part's }; null: the build fell back
  const clean = (deli) => D.clean(deli, M), full = (P) => { const o = []; for (let i = 0; i < P.length; i += 9) if (area(P, i) > 1e-9) for (let k = 0; k < 9; k++) o.push(P[i + k]); return Float32Array.from(o); };
  const join = (a, b) => { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
  function drawn(deli, id, plus, hi) {
    if ((M.def.mounts[id] || {}).own) { const g = O.geo(M.body, M, 0xc0392b, true, null, deli[id]), h = g.userData.hood; return h ? { P: full(g.attributes.position.array.slice(h[0] * 3, h[1] * 3)), inner: false } : null; }   // (the old body draws it)
    const E = O.entry(M, deli, hi === false, null); if (!E) return null;
    // (a flap with the start number: of its digits' bars only those lit in the car's 7; the others no car draws, one with a kit neither)
    const B = (E.geo.userData.nums ? O.recolour(E.geo.clone(), 0xc0392b, true, 7) : E.geo).attributes.position.array, rs = (E.deli[id] || []).concat(plus ? E.deli[id + '+'] || [] : []); let P = new Float32Array(0), inner = false;
    for (const [a, b] of rs) { P = join(P, B.subarray(a * 3, b * 3)); if (a >= E.outerN) inner = true; }
    if (id === 'zadnje_luci' && E.tailN) P = join(P, nonIx(E.tail));
    return { P: full(P), inner }; }

  let n0 = 0; const stock = () => n0 || (n0 = car({}).at.length);
  // (as optionGeo of deli-geo.js; pieces: the part's triangles by the piece they are on; ahead: how many are ahead of its mount's loose x)
  function optionGeo(deli, id, hi) {
    const cl = clean(deli), Q = cl[id] ? drawn(cl, id, false, hi) : { P: new Float32Array(0), inner: false }; if (!Q) return { status: 'fallback' };
    const K = car(cl, hi), at = Q.inner ? [] : find(K, Q.P), pieces = {}, mine = new Set(at), n = Q.P.length / 9, N = K.at.length;
    // (the ones the part sets round it, id+'+', are the car's: rest and around, as a kit's)
    if (Q.inner) { pieces['(inner)'] = n; if (N !== stock() || find(K, Q.P).some(t => t >= 0)) pieces['(drawn)'] = 1; } else for (const t of at) { const nm = t < 0 ? '(missing)' : K.at[t]; pieces[nm] = (pieces[nm] || 0) + 1; }
    const lx = ((M.def.mounts[id] || {}).loose || [])[1]; let ahead = 0; if (lx != null) for (let o = 0; o < Q.P.length; o += 9) if (Math.min(Q.P[o], Q.P[o + 3], Q.P[o + 6]) >= lx) ahead++;   // (oldPick's rule)
    const rest = [], glass = []; for (let t = 0; t < N; t++) if (!mine.has(t)) { rest.push(t); if (isGlass(K.C, t * 9)) glass.push(t); }
    return { status: 'ok', P: join(K.P, Q.P), C: join(K.C, new Float32Array(Q.P.length)), part: Array.from({ length: n }, (_, i) => N + i), rest, inner: [], glass, around: [], pieces, ahead }; }
  // two parts on one car: each one's triangles, and the car without either: { status, sub(id), shell() }
  function pair(deli) {
    const cl = clean(deli), ids = Object.keys(cl), Q = {}; for (const id of ids) { Q[id] = drawn(cl, id, false); if (!Q[id]) return { status: 'fallback' }; }
    return { status: 'ok', sub: (id) => Q[id].P, shell() { const K = car(cl), off = new Set(); for (const id of ids) for (const t of find(K, drawn(cl, id, true).P)) off.add(t);
      const P = []; for (let t = 0; t < K.at.length; t++) if (!off.has(t)) for (let k = 0; k < 9; k++) P.push(K.P[t * 9 + k]); return Float32Array.from(P); } }; }
  // the triangles the whole car draws without its wheels, and how many of its parts are fitted
  const tris = (deli, hi) => car(clean(deli), hi).at.length;
  const fitted = (deli) => { const c = clean(deli); return O.entry(M, c, false, null) && O.entry(M, c, true, null) ? D.key(c, M).split('.').length : 0; };
  const rims = (deli) => { const c = clean(deli); O.rims(M, c, false); O.rims(M, c, true); };
  return { optionGeo, pair, tris, fitted, rims, hub: O.hub(M) };
};
