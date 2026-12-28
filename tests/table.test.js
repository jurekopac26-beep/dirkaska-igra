// The frames over the road: start, checkpoints, finish (js/world-table.js), without a browser. On every track that is worked on they stand, all of them, and
// nothing of them is in a car's way: free height over the road, no part between the barriers under it, posts on the ground; on the kept and the frozen tracks nothing changes.
//   node tests/table.test.js        PROGE=vse node tests/table.test.js   (every track, about 5 minutes; or PROGE=spa,kotor)
// The sample has one track of each builder with its own frames and the hairpins with a drop behind the barrier.
// @run 150 s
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
const SAMPLE = ['tianmen', 'harju', 'spa', 'hiva', 'giza', 'kotor', 'montreal', 'pikes', 'canaries', 'killar', 'savusavu', 'vaoala', 'sosnova'], ask = process.env.PROGE, ids = ask === 'vse' ? live : ask ? ask.split(',') : SAMPLE.filter(id => live.includes(id));

// Every edge of a frame (post, rope, peg, board) against every part of the road, up to where a car is let go there (the barrier, or the soft limit up a hill), and against the
// buildings and walls: what goes through a thing of the world more than 1.5 m over the ground and the road. Plants, people, flags and fences may touch the ropes.
const DEEP = 0.25, HIGH = 1.5;
const THROUGH = { bathurst: '0R', montreal: '0L 0R', zurich: '0L 0R', ella: '5L', katu: '1L', kotor: '2R 3L' };   // (a pit wall and a gantry that were there before, a fence's posts, a rock beside the post, the finish's red board right by the post at Katu)
const around = ({ T, out, scene, THREE }) => {
  const tb = out.table, own = new Set(tb.fr.map(f => f.mesh)), all = [], M = new THREE.Matrix4(), I4 = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), s = new THREE.Vector3();
  scene.traverse(m => { if (!m.isMesh || own.has(m) || !m.visible || !m.geometry.attributes.position || m.material.transparent || m.material.alphaTest || /crowd|flag/.test(m.name + (m.parent ? m.parent.name : ''))) return; all.push(m); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); });
  const reach = (j, r) => (r ? T.br[j] : T.bl[j]) + (T.hill && T.hill.on[r][j] ? T.hill.lim[r][j] : 0), next = (j) => T.open ? Math.max(0, Math.min(T.N - 1, j)) : (j + T.N) % T.N;
  let deep = 0; const hit = new Set();
  for (const f of tb.fr) { const F = f.p.F, P = f.mesh.geometry.attributes.position, ix = f.mesh.geometry.index, seen = new Set(), E = [], rad = Math.max(-f.aL, f.aR) + 5;
    const at = (k) => { const j = ix.getX(k); return [P.getX(j), P.getY(j), P.getZ(j)]; };
    const over = (p) => p[1] - F.y - f.p.gr(tb.O, (p[0] - F.x) * F.nx + (p[2] - F.z) * F.nz, (p[0] - F.x) * F.tx + (p[2] - F.z) * F.tz);
    for (let k = 0; k < ix.count; k += 3) { const q = [at(k), at(k + 1), at(k + 2)]; for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3], key = [a, b].map(p => p.map(c => c.toFixed(2)).join()).sort().join('/'); if (seen.has(key)) continue; seen.add(key); if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.15) E.push([a, b]); } }
    const near = []; for (let j = 0; j < T.N; j++) if (Math.hypot(T.px[j] - F.x, T.pz[j] - F.z) < rad + 30) near.push(j);
    for (const [a, b] of E) for (let m = 0; m <= 4; m++) { const p = a.map((c, i) => c + (b[i] - c) * m / 4);
      for (const j of near) { const dx = p[0] - T.px[j], dz = p[2] - T.pz[j], u = dx * T.tx[j] + dz * T.tz[j]; if (Math.abs(u) > T.ds) continue;
        const n = dx * T.nx[j] + dz * T.nz[j], r = n > 0 ? 1 : 0, o = reach(j, r), lim = o + (reach(next(j + Math.sign(u)), r) - o) * Math.abs(u) / T.ds, h = p[1] - T.hy[j]; if (h > -0.4 && h < 3.6) deep = Math.max(deep, lim - Math.abs(n)); } }
    const cross = (m, W) => { const g = m.geometry, Q = g.attributes.position, gi = g.index, end = Math.min(gi ? gi.count : Q.count, g.drawRange.start + g.drawRange.count);
      if (s.copy(g.boundingSphere.center).applyMatrix4(W).distanceTo(F) > g.boundingSphere.radius * W.getMaxScaleOnAxis() + rad * 1.5) return;
      for (let k = g.drawRange.start; k + 2 < end; k += 3) { for (let e = 0; e < 3; e++) v[e].fromBufferAttribute(Q, gi ? gi.getX(k + e) : k + e).applyMatrix4(W);
        const lo = [0, 1, 2].map(c => Math.min(v[0].getComponent(c), v[1].getComponent(c), v[2].getComponent(c))), hi = [0, 1, 2].map(c => Math.max(v[0].getComponent(c), v[1].getComponent(c), v[2].getComponent(c)));
        if (lo[0] > F.x + rad || hi[0] < F.x - rad || lo[2] > F.z + rad || hi[2] < F.z - rad) continue;
        const A = v[0], u = [v[1].x - A.x, v[1].y - A.y, v[1].z - A.z], w = [v[2].x - A.x, v[2].y - A.y, v[2].z - A.z], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nn = n[0] * n[0] + n[1] * n[1] + n[2] * n[2]; if (nn < 1e-10) continue;
        for (const [a, b] of E) { if ([0, 1, 2].some(c => Math.min(a[c], b[c]) > hi[c] || Math.max(a[c], b[c]) < lo[c])) continue;
          const d = b.map((c, i) => c - a[i]), dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (Math.abs(dn) < 1e-9) continue; const t = ((A.x - a[0]) * n[0] + (A.y - a[1]) * n[1] + (A.z - a[2]) * n[2]) / dn; if (t < 0 || t > 1) continue;
          const p = a.map((c, i) => c + d[i] * t), r = [p[0] - A.x, p[1] - A.y, p[2] - A.z], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], uu = dot(u, u), uw = dot(u, w), ww = dot(w, w), ru = dot(r, u), rw = dot(r, w), q = uu * ww - uw * uw, i = (ru * ww - rw * uw) / q, o = (rw * uu - ru * uw) / q;
          if (i >= 0 && o >= 0 && i + o <= 1 && Math.min(over(p), p[1] - F.y) > HIGH) hit.add(f.k + ((p[0] - F.x) * F.nx + (p[2] - F.z) * F.nz < 0 ? 'L' : 'R')); } } };
    for (const m of all) if (m.isInstancedMesh) for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, I4); cross(m, M.multiplyMatrices(m.matrixWorld, I4)); } else cross(m, m.matrixWorld); }
  return { deep, hit: [...hit] };
};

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

for (const id of ids) for (const tier of ask || SAMPLE.indexOf(id) > 6 ? [2] : [2, 0]) {
  const w = quiet(() => buildWorld(C, id, { tier })), tb = w.out.table;
  if (!tb) { check(`${id}, tier ${tier}: has frames`, false); continue; }
  const r = measure(w), free = Math.min(...r.map(q => q.free)), ks = r.map(q => q.k), foot = Math.min(...r.map(q => q.foot));
  check(`${id}, tier ${tier}: ${r.length} frames, a start among them, none twice`, ks.includes(0) && new Set(ks).size === ks.length, ks.join(' '));
  check(`${id}, tier ${tier}: free height over the road at least ${FREE} m, nothing in a car's way`, free >= FREE && r.every(q => !q.inside && !q.nan), free.toFixed(2) + ' m');
  check(`${id}, tier ${tier}: the posts stand on the ground beside the road`, isFinite(foot) && foot > -3 && foot < 3, foot.toFixed(1) + ' m');
  const a = around(w), fresh = a.hit.filter(h => !(THROUGH[id] || '').split(' ').includes(h));
  check(`${id}, tier ${tier}: nothing of a frame within reach of a car on any part of the road`, a.deep <= DEEP, a.deep.toFixed(2) + ' m');
  check(`${id}, tier ${tier}: no post, rope or board through a building`, !fresh.length, fresh.join(' '));
  check(`${id}, tier ${tier}: no height on the signs where the track has none`, w.T.altAt(w.T.hy[0]) !== null || !(tb.O.alts || []).some(Boolean), (tb.O.alts || []).join(' | '));
  check(`${id}, tier ${tier}: five start lamps`, w.out.dyn && w.out.dyn.lights && w.out.dyn.lights.length === 5);
}
if (!ask) for (const id of KEPT.filter(i => C.TRACKS.some(t => t.id === i))) check(`${id}: keeps its own frames`, !quiet(() => buildWorld(C, id)).out.table);
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
