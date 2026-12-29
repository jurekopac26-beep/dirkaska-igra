// @run with ^js/deli/|^js/deli\.js$|^js/data/deli\.js$|^js/render\.js$|^js/cars/|^tests/lib/(avto-cel|deli-geo)\.js$
/* Every part fitted in the garage is to be seen on the car (28. 12. 2026: on the seven cars without a kit the garage's wheels, and most of
 * the parts, never reached the car). The whole car is built as the race and the menu draw it (tests/lib/avto-cel.js: Render.garageCar).
 *   1. on every vehicle on offer each mounted element changes the car (options 6 and 16; on the seven all the 16), and the wheels' own
 *      (rims, tyres, brakes, nuts) are mounted on each
 *   2. the seven: the wheels change in the garage's car too (the body without the overlay, which the garage lays itself)
 *   3. the seven: nothing a part draws floats (its pieces reach the car, or lie as a skin over it), sits deep in the body, in a tyre's room
 *      or in the ground, or sticks far out of the stock car's outline (deli-pregled.test.js does it for the kits)
 * Not on the list: the parts under the skin and the tyres' smoke, seen only while they smoke (HIDDEN; the smoke's own check below), the glass's tint and some finishes of the paint: the shader's numbers alone, no
 * triangle and no colour of the car (tools/deli-vidni.mjs looks at the picture itself).
 * This file: the seven; deli-vidni-2.test.js and -3 the vehicles with a kit, half each (~1 min a file).
 * node tests/deli-vidni.test.js [id,id ... | 2 | 3]
 */
'use strict';
const { loadCore } = require('./lib/core.js'), L = require('./lib/deli-geo.js'), A = require('./lib/avto-cel.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = A.loadCars(C), R = X.Render, D = X.DELI;
const HIDDEN = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum'], SHADER = { zatemnitev: 1, barva: [3, 7, 8, 10, 11] };
const SEDEM = ['kaze', 'rally', 'muscle', 'ev', 'truck', 'lm', 'formula'], KOLESA = ['platisca', 'gume', 'zavore', 'matice'];
// (no brakes and nuts: the stock chrome covers hide the whole wheel, docs/deli/predsednik.md)
const POKROV = { predsednik: ['zavore', 'matice'] };
const arg = process.argv[2] || '1', all = C.MODELS.filter(m => !m.retired), kit = all.filter(m => !SEDEM.includes(m.id)), half = Math.ceil(kit.length / 2);
const cars = arg === '1' ? all.filter(m => SEDEM.includes(m.id)) : arg === '2' ? kit.slice(0, half) : arg === '3' ? kit.slice(half) : all.filter(m => arg.split(',').includes(m.id));
check('vehicles to look at' + (arg === '1' ? ': all the seven' : ''), arg === '1' ? cars.length === 7 : cars.length > 0, cars.map(m => m.id).join());
const car = (M, deli, over) => R.garageCar(M, 0xc0392b, '7', true, deli, over);

// ---- 1, 2: what is fitted changes the car
const nic = [], enake = [], kolesa = [], garaza = [];
for (const M of cars) {
  const mo = (M.def && M.def.mounts) || {}, own = SEDEM.includes(M.id), s0 = A.sign(car(M, {}, false)), g0 = own && A.sign(car(M, {}, true));
  for (const el of KOLESA) if (!mo[el] && !(POKROV[M.id] || []).includes(el)) kolesa.push(M.id + ' ' + el);
  for (const el of Object.keys(mo).filter(k => D.has(k) && !HIDDEN.includes(k) && SHADER[k] !== 1)) {
    const miss = [], looks = new Set();
    for (let k = 1; k <= 16; k++) if ((own || k === 6 || k === 16) && !(SHADER[el] || []).includes(k)) { const s = A.sign(car(M, { [el]: k }, false)); looks.add(s); if (s === s0) miss.push(k); }
    if (looks.size === 1) enake.push(`${M.id} ${el}`);   // (the car changed, but the same whatever is fitted: the part itself not drawn, only what comes with it, as the wheels' other rims)
    // (a stock look among the options: one of the seven's 16 may be what the car has)
    if (miss.length > (own ? 1 : 0)) nic.push(`${M.id} ${el} ${miss.join()}`);
    if (own && KOLESA.includes(el) && A.sign(car(M, { [el]: 16 }, true)) === g0) garaza.push(M.id + ' ' + el);
  }
}
check(`${cars.length} vehicles: every part fitted on a mount changes the car`, !nic.length, nic.slice(0, 20).join(' | '));
check(`${cars.length} vehicles: a part's options differ on the car`, !enake.length, enake.slice(0, 20).join(' | '));
check('the wheels\' parts are mounted on every vehicle', !kolesa.length, kolesa.slice(0, 20).join(' | '));
if (arg !== '2' && arg !== '3') check('the seven without a kit: the wheels change in the garage\'s car too', !garaza.length, garaza.join(' | '));

// (the tyres' smoke: nothing on a car that stands; its colour as the race asks for it, each option its own)
const dim = [], dimV = cars.filter(M => SEDEM.includes(M.id) && M.def && M.def.mounts && M.def.mounts.dim_gum);
for (const M of dimV) { const seen = new Set(); for (let k = 1; k <= 16; k++) { const v = car(M, { dim_gum: k }, false), q = v.dl && v.dl.smoke && v.dl.smoke(0, 0); if (!q) dim.push(M.id + ' ' + k); else seen.add(JSON.stringify(q)); } if (seen.size < 12) dim.push(`${M.id}: ${seen.size} different`); }
if (dimV.length) check(`${dimV.map(M => M.id).join()}: the fitted tyre smoke reaches the race`, !dim.length, dim.slice(0, 20).join(' | '));

// ---- 3: the seven, each option's own geometry against the car it is on
const EPS = 0.006, LAYER = 0.016, DEEP = 0.1, LO = true;   // (LAYER: a bonnet's skin over a painted stripe, 16 mm at most)
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// (a straight pipe in its hollow tip: held at the tip, which touches the car: 6 ravni, 16 titanov)
const V_KONCU = { auspuh: [6, 16] };
// (the wheels' rooms: |z| and radius, front and rear, half width; else from the model)
const SOBA = { formula: [0.83, 0.78, 0.35, 0.36, 0.28, 0.38], lm: [0.83, 0.82, 0.355, 0.36, 0.28, 0.32] };
const flat = (ms) => { const P = new Float32Array(ms.reduce((s, m) => s + m.P.length, 0)); let o = 0; for (const m of ms) { P.set(m.P, o); o += m.P.length; } return P; };
const area = (P, o) => { const a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]];
  return Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); };
const key = (P, o) => { let s = ''; for (let k = 0; k < 9; k++) s += Math.round(P[o + k] * 2000) + ','; return s; };
const tris = (P, skip) => { const T = []; for (let o = 0; o < P.length; o += 9) if (area(P, o) > 1e-9 && !(skip && skip.has(key(P, o)))) T.push(o / 9); return T; };
const mm = (v) => (v * 1000).toFixed(0) + ' mm', at = (p) => '@' + p.map(v => v.toFixed(2)).join();
for (const M of cars.filter(m => SEDEM.includes(m.id))) {
  if (!M.def || !M.def.mounts) { check(`${M.id}: it has mounts for parts`, false); continue; }
  const S = flat(A.meshes(car(M, {}, false))), TS = tris(S), sN = new Set(TS.map(t => key(S, t * 9))), G0 = L.Grid(S, TS), B0 = L.boxOf(L.corners(S, TS)), out = [];
  const h = SOBA[M.id] || [M.wid / 2 - 0.13, M.wid / 2 - 0.13, M.rw, M.rw, 0.18, 0.18];
  const W = [[M.a, 1, 0], [M.a, -1, 0], [-M.b, 1, 1], [-M.b, -1, 1]].map(([x, s, r]) => ({ x, z: s * h[r], r: h[2 + r], w: h[4 + r] }));
  for (const el of Object.keys(M.def.mounts).filter(k => D.has(k) && !HIDDEN.includes(k))) { let same = null;
    for (let k = 1; k <= 16; k++) {
      const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, LO); if (!r || !r.geo || !r.geo.attributes.position.count) continue;
      const P = flat([r.geo, r.tail].filter(Boolean).map(g => ({ P: (g.index ? g.toNonIndexed() : g).attributes.position.array }))), T = tris(P), pk = new Set(T.map(t => key(P, t * 9)));
      // (the car under the part: the stock one, or without the pieces the part takes the place of)
      let G = G0; if (same !== true) { const F = flat(A.meshes(car(M, { [el]: k }, false))), fk = new Set(tris(F).map(t => key(F, t * 9)));
        if (k === 1) { let q = 0; for (const p of pk) if (fk.has(p)) q++; if (q < pk.size * 0.9) out.push(`${el} ${k} not on the car (${q} of ${pk.size} triangles)`); }
        same = [...sN].every(q => fk.has(q)); if (!same) G = L.Grid(F, tris(F, pk)); }
      // pieces that touch each other are one; one of them reaches the car, or lies over it as a skin
      const isl = L.islands(P, T), g = isl.map(a => L.Grid(P, a)), bx = isl.map(a => L.boxOf(L.corners(P, a))), par = isl.map((_, i) => i), find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
      const near = (a, b) => [0, 1, 2].every(j => a[0][j] <= b[1][j] + EPS && b[0][j] <= a[1][j] + EPS);
      for (let i = 0; i < isl.length; i++) for (let j = i + 1; j < isl.length; j++) if (find(i) !== find(j) && near(bx[i], bx[j]) && (L.touches(P, isl[i], g[j], EPS) || L.touches(P, isl[j], g[i], EPS))) par[find(i)] = find(j);
      const held = new Set(); isl.forEach((a, i) => { if (!held.has(find(i)) && (L.touches(P, a, G, EPS) || Math.max(...L.corners(P, a).map(p => G.dist(p, 0.05).d)) <= LAYER)) held.add(find(i)); });
      if (el === 'celjusti') continue;   // (inside the rims, on the discs)
      if (!(V_KONCU[el] || []).includes(k)) for (let i = 0; i < isl.length; i++) if (find(i) === i && !held.has(i)) out.push(`${el} ${k} floats ${mm(L.gap(P, isl[i], G, 0.4))} ${at(bx[i][0].map((v, j) => (v + bx[i][1][j]) / 2))}`);
      let deep = 0, dp, tyre = 0, tp; const seen = new Set();
      for (const p of L.corners(P, T)) { const q = p.map(v => Math.round(v * 2000)).join(); if (seen.has(q)) continue; seen.add(q);
        if (DIRS.every(d => G.ray(p, d, 4) < Infinity)) { const d = G.dist(p, 0.5).d; if (d > deep) { deep = d; dp = p; } }
        for (const w of W) { const d = Math.hypot(p[0] - w.x, p[1] - w.r); if (Math.abs(p[2] - w.z) <= w.w / 2 && w.r - d > tyre) { tyre = w.r - d; tp = p; } } }
      if (deep > DEEP) out.push(`${el} ${k} ${mm(deep)} deep in the body ${at(dp)}`); if (tyre > 0.002) out.push(`${el} ${k} ${mm(tyre)} in a tyre ${at(tp)}`);
      const b = L.boxOf(L.corners(P, T)), ex = [b[1][0] - B0[1][0], B0[0][0] - b[0][0], b[1][2] - B0[1][2], B0[0][2] - b[0][2], -b[0][1]];
      ex.forEach((v, i) => { if (v > (i < 2 ? 0.3 : i < 4 ? 0.16 : 0)) out.push(`${el} ${k} ${mm(v)} out of the car's outline (${['front', 'rear', 'right', 'left', 'ground'][i]})`); });
    } }
  check(`${M.id}: no part floats, is buried, in a tyre or sticks out`, !out.length, out.slice(0, 12).join(' | '));
}
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
