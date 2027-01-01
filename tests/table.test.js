// The frames over the road: start, checkpoints, finish (js/world-table.js), without a browser. On every track that is worked on they stand, all of them, each in
// its look (a grey portal at the start, a red arch at the finish, a yellow cloth at a checkpoint; on a circuit a lattice bridge), with nothing written on them but
// START, CILJ (FINISH) and CP, and nothing of them is in a car's way: free height over the road, no part between the barriers under it, legs on the ground and not
// in a thing of the world; on the kept and the frozen tracks nothing changes.
//   node tests/table.test.js        PROGE=vse node tests/table.test.js   (every track, about 35 minutes; or PROGE=spa,kotor; TIER=0: on LOW)
// The sample has one track of each builder with its own frames, the hairpins with a drop behind the barrier, a street between walls and the places moved off their line (SPOT); the first three also on LOW.
// @run 530 s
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
const SAMPLE = ['tianmen', 'spa', 'kotor', 'hiva', 'montreal', 'pikes', 'canaries', 'killar', 'savusavu', 'vaoala', 'sosnova', 'luanda', 'zurich', 'trebevic'], ask = process.env.PROGE, ids = ask === 'vse' ? live : ask ? ask.split(',') : SAMPLE.filter(id => live.includes(id));

// Every edge of a frame (post, rope, peg, board) against every part of the road, up to where a car is let go there (the barrier, or the soft limit up a hill), and against the
// buildings and walls: what goes through a thing of the world more than 1.5 m over the ground and the road. Plants, people, flags and fences may touch the ropes;
// what is never drawn (a copy for the shadow alone) does not count.
const DEEP = 0.25, HIGH = 1.5;
const THROUGH = { montreal: '0L 0R', kotor: '2R 3L', ella: '5L', kildare: '0R', zandvoort: '0R', sosnova: '0R', canaries: '1L 1R', trebevic: '1L 1R', vaoala: '3L' };
// (Montreal's own gantry, a rock beside the post, a fence's posts; the circuits' towers as under STANDS; the finish's flags beside the arch; on LOW a plant's leaf at the rope)
// a leg's own room: what reaches more than LOW over the ground there (so not a guard rail or the foot of a wall) stands in the leg
const LOW = 1.05, STANDS = { kildare: '0R', zandvoort: '0R', sosnova: '0R' };   // (the tower on the pit wall, between the panels of its fence; the fence's leaning top beside the tower)
const leg = (f, a, l) => { const d = Math.min(Math.abs(a - f.aL), Math.abs(a - f.aR)); return f.look === 'arch' ? Math.hypot(d, l) < f.r - 0.15 : f.look === 'portal' ? Math.max(d, Math.abs(l)) < 0.2 : f.look === 'bridge' && d < 0.2 && Math.abs(l) < 0.35; };
const around = ({ T, out, scene, THREE }) => {
  const tb = out.table, own = new Set(tb.fr.map(f => f.mesh)), all = [], soft = new Set(), M = new THREE.Matrix4(), I4 = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), s = new THREE.Vector3();
  scene.traverse(m => { if (!m.isMesh || own.has(m) || !m.visible || m.material.visible === false || !m.geometry.attributes.position) return; if (m.material.transparent || m.material.alphaTest || /crowd|flag/.test(m.name + (m.parent ? m.parent.name : ''))) soft.add(m); all.push(m); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); });
  const reach = (j, r) => (r ? T.br[j] : T.bl[j]) + (T.hill && T.hill.on[r][j] ? T.hill.lim[r][j] : 0), next = (j) => T.open ? Math.max(0, Math.min(T.N - 1, j)) : (j + T.N) % T.N;
  let deep = 0; const hit = new Set(), stand = new Set();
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
      const e = W.elements, x0 = F.x - rad, x1 = F.x + rad, z0 = F.z - rad, z1 = F.z + rad, off = (i) => { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), X = e[0] * x + e[4] * y + e[8] * z + e[12], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; return (X < x0 ? 1 : X > x1 ? 2 : 0) | (Z < z0 ? 4 : Z > z1 ? 8 : 0); };
      for (let k = g.drawRange.start; k + 2 < end; k += 3) { const ia = gi ? gi.getX(k) : k, ib = gi ? gi.getX(k + 1) : k + 1, ic = gi ? gi.getX(k + 2) : k + 2; if (off(ia) & off(ib) & off(ic)) continue;   // (a triangle wholly to one side of the frame is left out)
        v[0].fromBufferAttribute(Q, ia).applyMatrix4(W); v[1].fromBufferAttribute(Q, ib).applyMatrix4(W); v[2].fromBufferAttribute(Q, ic).applyMatrix4(W);
        const lo = [0, 1, 2].map(c => Math.min(v[0].getComponent(c), v[1].getComponent(c), v[2].getComponent(c))), hi = [0, 1, 2].map(c => Math.max(v[0].getComponent(c), v[1].getComponent(c), v[2].getComponent(c)));
        if (lo[0] > F.x + rad || hi[0] < F.x - rad || lo[2] > F.z + rad || hi[2] < F.z - rad) continue;
        const q = v.map(p => [(p.x - F.x) * F.nx + (p.z - F.z) * F.nz, p.y - F.y, (p.x - F.x) * F.tx + (p.z - F.z) * F.tz]);
        if (Math.min(q[0][2], q[1][2], q[2][2]) < 1 && Math.max(q[0][2], q[1][2], q[2][2]) > -1 && Math.max(q[0][1], q[1][1], q[2][1]) > LOW) for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3], n = Math.min(400, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 0.15) + 1);
          for (let i = 0; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, h = a[1] + (b[1] - a[1]) * i / n, l = a[2] + (b[2] - a[2]) * i / n; if (h > LOW && h < 4.6 && leg(f, x, l) && h - f.p.gr(tb.O, x, l) > LOW) stand.add(f.k + (x < 0 ? 'L' : 'R')); } }
        if (soft.has(m)) continue;
        const A = v[0], u = [v[1].x - A.x, v[1].y - A.y, v[1].z - A.z], w = [v[2].x - A.x, v[2].y - A.y, v[2].z - A.z], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nn = n[0] * n[0] + n[1] * n[1] + n[2] * n[2]; if (nn < 1e-10) continue;
        for (const [a, b] of E) { if ([0, 1, 2].some(c => Math.min(a[c], b[c]) > hi[c] || Math.max(a[c], b[c]) < lo[c])) continue;
          const d = b.map((c, i) => c - a[i]), dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (Math.abs(dn) < 1e-9) continue; const t = ((A.x - a[0]) * n[0] + (A.y - a[1]) * n[1] + (A.z - a[2]) * n[2]) / dn; if (t < 0 || t > 1) continue;
          const p = a.map((c, i) => c + d[i] * t), r = [p[0] - A.x, p[1] - A.y, p[2] - A.z], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], uu = dot(u, u), uw = dot(u, w), ww = dot(w, w), ru = dot(r, u), rw = dot(r, w), q = uu * ww - uw * uw, i = (ru * ww - rw * uw) / q, o = (rw * uu - ru * uw) / q;
          if (i >= 0 && o >= 0 && i + o <= 1 && Math.min(over(p), p[1] - F.y) > HIGH) hit.add(f.k + ((p[0] - F.x) * F.nx + (p[2] - F.z) * F.nz < 0 ? 'L' : 'R')); } } };
    for (const m of all) if (m.isInstancedMesh) for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, I4); cross(m, M.multiplyMatrices(m.matrixWorld, I4)); } else cross(m, m.matrixWorld); }
  return { deep, hit: [...hit], stand: [...stand] };
};

const measure = ({ T, out }) => out.table.fr.map(f => {
  const F = f.p.F, g = f.mesh.geometry, P = g.attributes.position, I = g.index, ix = (j) => T.open ? Math.max(0, Math.min(T.N - 1, j)) : ((j % T.N) + T.N) % T.N;
  const at = (k) => { const j = I.getX(k), x = P.getX(j) - F.x, z = P.getZ(j) - F.z; return [x * F.nx + z * F.nz, P.getY(j), x * F.tx + z * F.tz]; };
  const road = (l) => { const k = (l + (f.l0 || 0)) / T.ds, a = Math.floor(k), p = T.hy[ix(f.i + a)]; return p + (T.hy[ix(f.i + a + 1)] - p) * (k - a); };
  let free = 1e9, inside = 0, nan = 0, mid = 1e9;
  for (let k = 0; k < I.count; k += 3) { const q = [at(k), at(k + 1), at(k + 2)];
    for (let e = 0; e < 3; e++) for (let m = 0; m < 8; m++) { const a = q[e], b = q[(e + 1) % 3], p = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * m / 8); if (!isFinite(p[0] + p[1] + p[2])) { nan++; continue; }
      const h = p[1] - road(p[2]); if (Math.abs(p[0]) < 1.5) mid = Math.min(mid, h); const deep = f.p.bar(p[0] < 0 ? -1 : 1, p[2]) - Math.abs(p[0]); if (deep < 0.1 || h < 0.02) continue; free = Math.min(free, h); if (h < FREE) inside++; } }   // (0.1 m: half a barrier's thickness; under the road's level: the struts of a shelf in its wall)
  return { k: f.k, look: f.look, free, inside, nan, mid, foot: f.low };
});

// what is written on the frames in the game's two languages (the texture is painted again when the language changes)
const words = ({ out, ctx }, cur) => { const tb = out.table, said = new Map(), none = { add() {} }, g = tb.fr[0].mesh.material.map.image.getContext('2d'); g.fillText = (t) => said.set(String(t), Math.max(said.get(String(t)) || 0, 0.00716 * parseFloat(/([\d.]+)px/.exec(g.font)[1])));   // (each with the height of its capitals in metres)
  ctx.Lang = { cur: 'none' }; tb.glow(none, none, 0, 0, {}); said.clear(); ctx.Lang = { cur, tr: (t) => cur === 'en' && t === 'CILJ' ? 'FINISH' : t }; tb.glow(none, none, 0, 0, {}); return said; };

const one = process.env.TIER;
for (const id of ids) for (const tier of one ? [+one] : ask || SAMPLE.indexOf(id) > 2 ? [2] : [2, 0]) {
  const w = quiet(() => buildWorld(C, id, { tier })), tb = w.out.table;
  if (!tb) { check(`${id}, tier ${tier}: has frames`, false); continue; }
  const r = measure(w), free = Math.min(...r.map(q => q.free)), ks = r.map(q => q.k), foot = Math.min(...r.map(q => q.foot));
  check(`${id}, tier ${tier}: ${r.length} frames, a start among them, none twice`, ks.includes(0) && new Set(ks).size === ks.length, ks.join(' '));
  check(`${id}, tier ${tier}: each in its look, something of it over the middle of the road`, r.every(q => q.look === (tb.O.ring ? 'bridge' : ['portal', 'arch'][q.k] || 'cloth') && q.mid >= FREE && q.mid < 8), r.map(q => q.look + ' ' + q.mid.toFixed(1)).join(', '));
  check(`${id}, tier ${tier}: free height over the road at least ${FREE} m, nothing in a car's way`, free >= FREE && r.every(q => !q.inside && !q.nan), free.toFixed(2) + ' m');
  check(`${id}, tier ${tier}: the posts stand on the ground beside the road`, isFinite(foot) && foot > -3 && foot < 3, foot.toFixed(1) + ' m');
  const text = ['sl', 'en'].map(c => words(w, c)), goal = text.map((t, k) => { const q = [...t.keys()].flatMap(x => x.split(' · ')); return q.includes('START') && q.every(x => x === 'START' || x === ['CILJ', 'FINISH'][k] || /^(CP\d+|\d[\d., ]* m)$/.test(x)); });
  check(`${id}, tier ${tier}: only START, CILJ or FINISH, CP and the height is written on them`, goal[0] && goal[1], text.map(t => [...t.keys()].join(' ')).join(' | '));
  if (!tb.O.ring) { const high = text.map(t => t.get('START') || 0); check(`${id}, tier ${tier}: START on the portal is as large as it was on the cloth, 1.3 m or more`, Math.min(...high) >= 1.3, high.map(h => h.toFixed(2)).join(' | ') + ' m'); }
  const a = around(w), into = a.stand.filter(h => !(STANDS[id] || '').split(' ').includes(h)), fresh = a.hit.filter(h => !(THROUGH[id] || '').split(' ').includes(h));
  check(`${id}, tier ${tier}: nothing of a frame within reach of a car on any part of the road`, a.deep <= DEEP, a.deep.toFixed(2) + ' m');
  check(`${id}, tier ${tier}: no post, rope or board through a building`, !fresh.length, fresh.join(' '));
  check(`${id}, tier ${tier}: nothing of the world stands in a leg`, !into.length, into.join(' '));
  check(`${id}, tier ${tier}: no height on the signs where the track has none`, w.T.altAt(w.T.hy[0]) !== null || !(tb.O.alts || []).some(Boolean), (tb.O.alts || []).join(' | '));
  check(`${id}, tier ${tier}: five start lamps`, w.out.dyn && w.out.dyn.lights && w.out.dyn.lights.length === 5);
}
if (!ask) for (const id of KEPT.filter(i => C.TRACKS.some(t => t.id === i))) check(`${id}: keeps its own frames`, !quiet(() => buildWorld(C, id)).out.table);
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
