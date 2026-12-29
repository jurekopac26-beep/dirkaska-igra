// The garage's parts that hung in the air or stood one through the other (29. 12. 2026, K1269), on the cars where they did, every case and
// not only the first few a car (tests/deli-pregled.test.js: one car a run, KOLIBRI by default):
//  - the twin turbos (turbo 13, 14, 16): the outer snail on the inner one's pipe; the air filters (filter_zraka): the panels' box (1-4) on the inner
//    wing, 8's heat shield on its bracket, 10's cone further ahead on its pipe.
//    Every group of a part's islands touches the car (within 6 mm) or lies on it (13 mm); wholly under the shell (a ray from every corner)
//  - the lid's own ducktail (prtljaznik 2, 6, 8, 10, 14, 16) with the slim lip or the ducktail (krilo 1, 2); the louvres (zaluzije) with the
//    prototype wing (krilo 16) and its fin: neither crosses the other by more than 2 cm over the stock shell, and both are still there
//   node tests/deli-lebdeci.test.js
'use strict';
const { loadCore } = require('./lib/core.js'), L = require('./lib/deli-geo.js');
const C = loadCore(), R = L.loadRender(C).Render, EPS = 0.006, LAYER = 0.013, CROSS = 0.02, DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
let bad = 0; const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const mounts = (vid) => C.MODELS.find(m => m.id === vid).def.mounts, seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), mm = (v) => (v * 1000).toFixed(0) + ' mm';

// the groups of an option's islands that touch neither the car nor lie on it; the corners outside the shell
function loose(vid, id, k) {
  const O = L.optionGeo(R, vid, { [id]: k }, id, true); if (O.status !== 'ok' || !O.part.length) return 'not built (' + O.status + ')';
  const G = L.Grid(O.P, O.rest.concat(O.inner)), isl = L.islands(O.P, O.part), IG = isl.map(a => L.Grid(O.P, a)), par = isl.map((_, i) => i), find = (a) => { while (par[a] !== a) a = par[a]; return a; };
  for (let i = 0; i < isl.length; i++) for (let j = i + 1; j < isl.length; j++) if (find(i) !== find(j) && (L.touches(O.P, isl[i], IG[j], EPS) || L.touches(O.P, isl[j], IG[i], EPS))) par[find(i)] = find(j);
  const held = new Set(); isl.forEach((a, i) => { if (L.touches(O.P, a, G, EPS) || L.corners(O.P, a).every(p => G.dist(p, 0.05).d <= LAYER)) held.add(find(i)); });
  const fl = new Set(isl.map((_, i) => find(i)).filter(g => !held.has(g))).size, out = mounts(vid)[id].out ? 0 : L.corners(O.P, O.part).filter(p => !DIRS.every(d => G.ray(p, d, 4) < Infinity)).length;
  return fl || out ? `${fl} loose, ${out} corners outside` : '';
}
for (const [id, opts, cars] of [['turbo', [13, 14, 16], ['pkompaktni', 'pmalix', 'postri', 'pkupex', 'kolibri']], ['filter_zraka', seq(1, 16), ['pkompaktni', 'postri', 'hudournik', 'srsen', 'jastreb', 'kuna', 'skobec', 'mamut', 'pescenjak']]])
  for (const vid of cars) { const f = opts.map(k => [id + k, loose(vid, id, k)]).filter(a => a[1]); check(`${vid}: ${id} ${opts.join(', ')} on the car, under the shell`, !f.length, f.map(a => a.join(': ')).join('; ')); }

// how far over the stock shell two parts fitted together cross
const box2 = (a, b) => [0, 1, 2].every(j => a[0][j] <= b[1][j] && b[0][j] <= a[1][j]);
const part = (P, rg) => { const t = []; for (const [a, b] of rg || []) for (let v = a; v < b; v += 3) t.push(v / 3); return { P, t, box: t.length ? L.boxOf(L.corners(P, t)) : null }; };
function cross(GB, A, B) {
  const G = L.Grid(B.P, B.t); let h = 0;
  for (const t of A.t) { const o = t * 9, V = [0, 1, 2].map(v => [A.P[o + v * 3], A.P[o + v * 3 + 1], A.P[o + v * 3 + 2]]);
    for (let e = 0; e < 3; e++) { const p = V[e], q = V[(e + 1) % 3], [lo, hi] = L.boxOf([p, q]); if (!box2([lo, hi], B.box)) continue;
      for (const u of G.near(lo, hi)) { const T = G.tri(u), s = L.segTri(p, q, T[0], T[1], T[2]); if (s > 1e-4 && s < 1 - 1e-4) { h = Math.max(h, GB.dist([0, 1, 2].map(j => p[j] + (q[j] - p[j]) * s), 0.25).d); break; } } } }
  return h;
}
const LIDS = [2, 6, 8, 10, 14, 16], PAIRS = [['krilo', 1, 'prtljaznik', LIDS], ['krilo', 2, 'prtljaznik', LIDS], ['krilo', 16, 'zaluzije', seq(1, 16)]];
for (const vid of ['postri', 'pkupex']) {
  const ST = L.optionGeo(R, vid, {}, '__', true), GB = L.Grid(ST.P, ST.rest);
  for (const [a, ka, b, kbs] of PAIRS) { const f = []; let worst = 0;
    for (const kb of kbs) { const T = R.kitTry(vid, null, { [a]: ka, [b]: kb }, true); if (!T || T.status !== 'ok') { f.push(b + kb + ' not built'); continue; }
      const U = T.geo.userData, P = T.geo.attributes.position.array.slice(), A = part(P, U.deli[a]), B = part(P, U.deli[b]); T.geo.dispose();
      if (!A.box || !B.box) { f.push(b + kb + ': one of them gone'); continue; }
      const h = box2(A.box, B.box) ? Math.max(cross(GB, A, B), cross(GB, B, A)) : 0; worst = Math.max(worst, h); if (h > CROSS) f.push(b + kb + ' ' + mm(h)); }
    check(`${vid}: ${a}${ka} with ${b} ${kbs.length > 6 ? '1-16' : kbs.join(', ')} not through each other`, !f.length, f.join('; ') || 'at most ' + mm(worst)); }
}
console.log(bad ? `\n${bad} failed` : '\nAll good'); process.exit(bad ? 1 : 0);
