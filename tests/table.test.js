// The frames over the road: start, checkpoints, finish (js/world-table.js), without a browser. On every track that is worked on they stand, all of them, and
// nothing of them is in a car's way: free height over the road, no part between the barriers under it, posts on the ground; on the kept and the frozen tracks nothing changes.
//   node tests/table.test.js        PROGE=vse node tests/table.test.js   (every track, about 5 minutes; or PROGE=spa,kotor)
// The sample has one track of each builder with its own frames and the hairpins with a drop behind the barrier.
// @run 90 s
// @run with ^js/world-table\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');
const L = loadCore(), C = L.Core || L;

let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (detail === undefined ? '' : ': ' + detail)); };
const FREE = 4.2, KEPT = ['koli', 'london'];   // (the tallest vehicle is 3.2 m high)
const quiet = (f) => { const log = console.log, warn = console.warn; console.log = console.warn = () => {}; try { return f(); } finally { console.log = log; console.warn = warn; } };

const live = C.TRACKS.filter(t => !t.test && !t.pending && !KEPT.includes(t.id)).map(t => t.id);
const SAMPLE = ['tianmen', 'harju', 'spa', 'hiva', 'giza', 'kotor', 'montreal'], ask = process.env.PROGE, ids = ask === 'vse' ? live : ask ? ask.split(',') : SAMPLE.filter(id => live.includes(id));

const measure = ({ T, out }) => out.table.fr.map(f => {
  const F = f.p.F, g = f.mesh.geometry, P = g.attributes.position, I = g.index, ix = (j) => T.open ? Math.max(0, Math.min(T.N - 1, j)) : ((j % T.N) + T.N) % T.N;
  const at = (k) => { const j = I.getX(k), x = P.getX(j) - F.x, z = P.getZ(j) - F.z; return [x * F.nx + z * F.nz, P.getY(j), x * F.tx + z * F.tz]; };
  const road = (l) => { const k = l / T.ds, a = Math.floor(k), p = T.hy[ix(f.i + a)]; return p + (T.hy[ix(f.i + a + 1)] - p) * (k - a); };
  let free = 1e9, inside = 0, nan = 0;
  for (let k = 0; k < I.count; k += 3) { const q = [at(k), at(k + 1), at(k + 2)];
    for (let e = 0; e < 3; e++) for (let m = 0; m < 8; m++) { const a = q[e], b = q[(e + 1) % 3], p = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * m / 8); if (!isFinite(p[0] + p[1] + p[2])) { nan++; continue; }
      const h = p[1] - road(p[2]), deep = f.p.bar(p[0] < 0 ? -1 : 1, p[2]) - Math.abs(p[0]); if (deep < 0.1 || h < 0.02) continue; free = Math.min(free, h); if (h < FREE) inside++; } }   // (0.1 m: half a barrier's thickness; under the road's level: the struts of a shelf in its wall)
  return { k: f.k, free, inside, nan, foot: f.low };
});

for (const id of ids) for (const tier of ask ? [2] : [2, 0]) {
  const w = quiet(() => buildWorld(C, id, { tier })), tb = w.out.table;
  if (!tb) { check(`${id}, tier ${tier}: has frames`, false); continue; }
  const r = measure(w), free = Math.min(...r.map(q => q.free)), ks = r.map(q => q.k), foot = Math.min(...r.map(q => q.foot));
  check(`${id}, tier ${tier}: ${r.length} frames, a start among them, none twice`, ks.includes(0) && new Set(ks).size === ks.length, ks.join(' '));
  check(`${id}, tier ${tier}: free height over the road at least ${FREE} m, nothing in a car's way`, free >= FREE && r.every(q => !q.inside && !q.nan), free.toFixed(2) + ' m');
  check(`${id}, tier ${tier}: the posts stand on the ground beside the road`, isFinite(foot) && foot > -3 && foot < 3, foot.toFixed(1) + ' m');
  check(`${id}, tier ${tier}: five start lamps`, w.out.dyn && w.out.dyn.lights && w.out.dyn.lights.length === 5);
}
if (!ask) for (const id of KEPT.filter(i => C.TRACKS.some(t => t.id === i))) check(`${id}: keeps its own frames`, !quiet(() => buildWorld(C, id)).out.table);
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
