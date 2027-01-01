// The trams of Zürich in the race with traffic (js/tramvaj.js; docs/proge/zurich.md, »Tramvaji«), no browser: the routes on OSM's rails (one line,
// no jump, no sharp corner, a tram's width clear of every house of the city), the tram's true dimensions, and the trams on their way for a few minutes
// from three seeds: every bogie on its rails, the bodies joined, through the race's walls only at an open gate, no two trams and no car of
// the traffic in one another, nobody standing for good, the same again from the same seed; a race car against a tram: the tram stays on its rails, the car is
// thrown back and damaged; no tram in a race without traffic and on no other track.
//   node tests/tramvaj.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const Tramvaj = require('../js/tramvaj.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const T = new C.Track(C.TRACKS.find(t => t.id === 'zurich'));
const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 3, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 7, difficulty: 1, damage: 2, traffic: true }, o);
const race = (o) => { Math.random = seeded(3); return new C.Race(T, opts(o)); };

// ---- the routes ----
const R = Tramvaj.lay(T, Tramvaj.NET.zurich).routes;
{ let step = 0, turn = 0, at = '';
  R.forEach((r, ri) => { for (let u = 1; u < r.len; u++) step = Math.max(step, Math.hypot(r.X[u] - r.X[u - 1], r.Z[u] - r.Z[u - 1]));
    for (let u = 6; u < r.len - 6; u++) { const a = Math.atan2(r.Z[u] - r.Z[u - 6], r.X[u] - r.X[u - 6]), b = Math.atan2(r.Z[u + 6] - r.Z[u], r.X[u + 6] - r.X[u]), q = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) / 6; if (q > turn) { turn = q; at = ri + '@' + u; } } });
  check('the routes: whole lines, no bend tighter than a tram can take', R.length === 9 && step < 1.1 && turn < 1 / 11, `${R.length} routes, step ${step.toFixed(2)} m, tightest R ${(1 / turn).toFixed(1)} m (${at})`); }
// the houses of the city (OSM's outlines in js/data/zurich.js): a tram's half width and 0.3 m clear of them
{ const ZD = require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js/data/zurich.js'), 'utf8') + ';ZH_DATA', { atob: b => Buffer.from(b, 'base64').toString('binary') }), out = new Map(ZD.out.map(([k, f]) => [k, Array.from({ length: f.length / 2 }, (_, q) => [f[2 * q], f[2 * q + 1]])])), cell = new Map(), CELL = 20;
  const foot = ZD.bld.map((b, k) => out.get(k) || [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => [b[0] + Math.cos(b[4]) * u * b[2] / 2 - Math.sin(b[4]) * v * b[3] / 2, b[1] + Math.sin(b[4]) * u * b[2] / 2 + Math.cos(b[4]) * v * b[3] / 2]));
  const off = (P, x, z) => { let q = 1e9, ins = false;
    for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, za] = P[a], [xb, zb] = P[b], dx = xb - xa, dz = zb - za; if ((za > z) !== (zb > z) && x < xa + (z - za) / dz * dx) ins = !ins;
      const t = Math.max(0, Math.min(1, ((x - xa) * dx + (z - za) * dz) / (dx * dx + dz * dz || 1))); q = Math.min(q, Math.hypot(x - xa - dx * t, z - za - dz * t)); }
    return ins ? -q : q; };
  // (the main station is one 165 × 145 m box without an outline in the data: the game draws it by its measured roofs, set back from the square)
  // (the houses without an outline are only OSM's bounding box in the data, a corner of it can reach further than the wall: 0.6 m is enough for those, the walls the
  // game really draws are measured on the built world by tools/zurich/tram-prosto.js: nothing drawn within 1.2 m of the middle of a track)
  foot.forEach((P, k) => { if (ZD.bld[k][2] > 150 && ZD.bld[k][3] > 140) return; const xs = P.map(p => p[0]), zs = P.map(p => p[1]); for (let a = Math.floor((Math.min(...xs) - 3) / CELL); a <= (Math.max(...xs) + 3) / CELL; a++) for (let b = Math.floor((Math.min(...zs) - 3) / CELL); b <= (Math.max(...zs) + 3) / CELL; b++) (cell.get(a + ',' + b) || cell.set(a + ',' + b, []).get(a + ',' + b)).push(k); });
  let near = 1e9, at = '';
  R.forEach((r, ri) => { for (let u = 0; u < r.len; u++) for (const k of cell.get(Math.floor(r.X[u] / CELL) + ',' + Math.floor(r.Z[u] / CELL)) || []) { const q = off(foot[k], r.X[u], r.Z[u]) + (out.has(k) ? 0 : 0.9); if (q < near) { near = q; at = `${ri}@${u}, house ${k}`; } } });
  check('the routes: clear of every house', near > Tramvaj.WID / 2 + 0.3, `the nearest ${near.toFixed(2)} m from the middle of the track (${at}; a box counts 0.9 m more), ${foot.length} houses`); }

// ---- the tram itself (the body's width without the mirrors at the two ends) ----
{ let L = 0, w = 0, h = 0, v = 0;
  for (let k = 0; k < 7; k++) { Tramvaj.shape(k, 2, (...p) => { for (const c of p.slice(0, 4)) if (c) { v++; if (k > 0 && k < 6) w = Math.max(w, Math.abs(c[2])); h = Math.max(h, c[1]); } }); L += Tramvaj.lenOf(k); }
  check('the tram: 42.86 m, 2.40 m, 3.60 m, seven sections', Math.abs(L - 42.86) < 0.05 && Math.abs(w * 2 - 2.4) < 0.12 && Math.abs(h - 3.6) < 0.1, `${L.toFixed(2)} × ${(w * 2).toFixed(2)} × ${h.toFixed(2)} m, ${v} vertices`);
  const src = ['js/tramvaj.js', 'js/world-zurich.js', 'js/tracks/zurich.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  check('the tram: no maker, type or operator named in the game', !/flexity|bombardier|alstom|cobra|\bVBZ\b|verkehrsbetriebe/i.test(src)); }

// ---- on their way ----
const over = (a, al, aw, b, bl, bw) => {   // (two boxes on the ground, how deep one is in the other)
  let m = 1e9; const X = b.x - a.x, Z = b.z - a.z;
  for (const h of [a.h, a.h + Math.PI / 2, b.h, b.h + Math.PI / 2]) { const c = Math.cos(h), s = Math.sin(h), e = (o, l, w) => Math.abs(Math.cos(o.h) * c + Math.sin(o.h) * s) * l / 2 + Math.abs(-Math.sin(o.h) * c + Math.cos(o.h) * s) * w / 2; m = Math.min(m, e(a, al, aw) + e(b, bl, bw) - Math.abs(X * c + Z * s)); if (m <= 0) return 0; }
  return m; };
function run(seed, secs) {
  const r = race({ seed }), N = r.tf.trams, S = { rail: 0, join: 0, wall: 0, tt: 0, tc: 0, stuck: 0, runs: 0, on: 0, h: 0, at: '' }, q = {}, was = N.trams.map(t => t.on), t0 = Date.now(); r.player.locked = true;
  for (let k = 0; k * DT < secs; k++) { r.tf.step(DT); if (k % 30) continue;
    const on = N.trams.filter(t => t.on); S.on = Math.max(S.on, on.length);
    N.trams.forEach((t, i) => { if (t.on && !was[i]) S.runs++; was[i] = t.on; S.stuck = Math.max(S.stuck, t.on ? t.stuck : 0); });
    for (const t of on) {
      for (const [b, u] of Tramvaj.BOG.map((g, i) => [t.S[i * 2], g[0]])) { let m = 1e9; for (let e = -3; e <= 3; e += 0.25) { N.at(t.r, t.u - u + e, q); m = Math.min(m, Math.hypot(q.x - b.x - Math.cos(b.h) * 0, q.z - b.z)); } if (m > S.rail) { S.rail = m; S.at = `${t.ri}@${t.u | 0}`; } }
      for (let e = 0; e < 6; e++) { const a = t.S[e], b = t.S[e + 1]; S.join = Math.max(S.join, Math.hypot(a.x - Math.cos(a.h) * a.L / 2 - b.x - Math.cos(b.h) * b.L / 2, a.z - Math.sin(a.h) * a.L / 2 - b.z - Math.sin(b.h) * b.L / 2)); }
      for (const b of t.S) { const i = T.query(b.x, b.z, -1, {}).i, d = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i], ex = Math.abs(Math.cos(b.h) * T.nx[i] + Math.sin(b.h) * T.nz[i]) * b.len / 2 + Math.abs(-Math.sin(b.h) * T.nx[i] + Math.cos(b.h) * T.nz[i]) * 1.2;
        for (const [sd, w] of [[-1, -T.bl[i]], [1, T.br[i]]]) if (d - ex < w && d + ex > w && Math.abs(d) < 60) { const g = N.gates.find(g => g.sd === sd && i >= g.i0 - 5 && i <= g.i1 + 5); if (!g || g.o < 0.5) { S.wall++; S.w = `${t.ri}@${t.u | 0} s ${i * 2} ${sd} d ${d.toFixed(1)} w ${w.toFixed(1)}`; } } }
    }
    for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) for (const p of on[a].S) for (const z of on[b].S) if (Math.hypot(p.x - z.x, p.z - z.z) < 9) { const m = over(p, p.len, 2.4, z, z.len, 2.4); if (m > S.tt) { S.tt = m; S.ta = `${on[a].ri}@${on[a].u | 0} ${on[b].ri}@${on[b].u | 0}`; } }
    for (const v of r.tf.veh) if (!v.off && !v.tram) for (const t of on) for (const p of t.S) if (Math.hypot(p.x - v.x, p.z - v.z) < 12) { const m = over(p, p.len, 2.4, v, v.len, v.wid); if (m > S.tc) { S.tc = m; S.ca = `${t.ri}@${t.u | 0} s ${v.s | 0}`; } }
    for (const t of on) S.h = (Math.imul(S.h, 31) + Math.round(t.u * 1000) + t.ri) | 0; }
  S.ms = Date.now() - t0; return S;
}
const A = [7, 11, 23].map(s => run(s, 240)), mx = (k) => Math.max(...A.map(a => a[k])), txt = (k) => A.map(a => a[k]).filter(Boolean).join(' | ');
check('on the way: every bogie on its rails', mx('rail') < 0.15, `at most ${mx('rail').toFixed(3)} m off (${txt('at')})`);
check('on the way: the seven sections joined', mx('join') < 0.05, `${mx('join').toFixed(3)} m`);
check('on the way: through the walls of the race only at an open gate', mx('wall') === 0, txt('w'));
check('on the way: no two trams in one another', mx('tt') < 0.02, `${mx('tt').toFixed(2)} m ${txt('ta')}`);
check('on the way: no car of the traffic in a tram', mx('tc') < 0.25, `${mx('tc').toFixed(2)} m ${txt('ca')}`);
check('on the way: they run, nobody stands for good', A.every(a => a.on >= 3 && a.runs >= 3) && mx('stuck') < 60, `up to ${mx('on')} at once, ${A.map(a => a.runs).join('/')} new, the longest wait ${mx('stuck').toFixed(0)} s; ${A.map(a => a.ms).join('/')} ms`);
check('the same seed: the same trams', run(7, 60).h === run(7, 60).h && run(7, 60).h !== run(11, 60).h);

// ---- a race car against a tram ----
for (const [name, side, v0] of [['into its side', 1, 18], ['into its nose', 0, 22]]) {
  const r = race({ seed: 7 }), N = r.tf.trams, P = r.player; r.start(); for (const v of r.tf.veh) if (!v.tram) v.off = true;
  let t = null; for (let k = 0; k < 120 / DT && !t; k++) { r.tf.step(DT); t = N.trams.find(t => t.on && t.v > 4 && t.u > 50 && t.S.every(s => { const i = T.query(s.x, s.z, -1, {}).i; return Math.abs((s.x - T.px[i]) * T.nx[i] + (s.z - T.pz[i]) * T.nz[i]) < 9; })) || null; }
  const S = t.S[side ? 3 : 0], i = T.query(S.x, S.z, -1, {}).i, lat = (S.x - T.px[i]) * T.nx[i] + (S.z - T.pz[i]) * T.nz[i], sg = lat > 0 ? -1 : 1, D = side ? 4.2 : 14;
  const dx = side ? T.nx[i] * sg : Math.cos(S.h), dz = side ? T.nz[i] * sg : Math.sin(S.h); P.place(S.x + dx * D, S.z + dz * D, Math.atan2(-dz, -dx)); P.y = P.py = P.roadY = T.hy[i]; P.vx = -dx * v0; P.vz = -dz * v0; P.vl = v0; P.locked = false; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
  const d0 = P.dmg || 0, tv = t.v; let off = 0, q = {}, minV = 1e9, deep = 0, hit = 0;
  for (let k = 0; k < 3 / DT; k++) { P.inThr = 0; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.dmg > d0) hit = 1; minV = Math.min(minV, t.v); if (k > 0.8 / DT) for (const s of t.S) deep = Math.max(deep, over(s, s.len, 2.4, P, 4.3, 1.8));
    for (const [b, u] of Tramvaj.BOG.map((g, e) => [t.S[e * 2], g[0]])) { let m = 1e9; for (let e = -3; e <= 3; e += 0.25) { N.at(t.r, t.u - u + e, q); m = Math.min(m, Math.hypot(q.x - b.x, q.z - b.z)); } off = Math.max(off, m); } }
  check(`a race car ${name}: the tram on its rails, the car out of it and damaged`, off < 0.15 && hit && deep < 0.4 && Number.isFinite(P.x + P.z), `tram ${off.toFixed(3)} m off, ${tv.toFixed(1)} → ${minV.toFixed(1)} m/s; car damage ${(P.dmg - d0).toFixed(2)}, still in it ${deep.toFixed(2)} m`);
}

// ---- past the barrier's line, on the rails in a side street (the way is free there): the tram is there to run into all the same, and brakes for a car ----
{ const r = race({ seed: 7 }), N = r.tf.trams, P = r.player; r.start(); for (const v of r.tf.veh) if (!v.tram) v.off = true;
  const lat = (x, z) => { const i = T.query(x, z, -1, {}).i; return [i, (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]]; }, past = (x, z) => { const [i, o] = lat(x, z); return Math.abs(o) - (o > 0 ? T.br[i] : T.bl[i]); };
  const put = (x, z, h, v) => { P.place(x, z, h); P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.vl = v; P.locked = false; P.q = T.query(x, z, -1, {}); };
  const home = [P.x, P.z, P.h], beside = t => t.on && t.S.every(s => past(s.x, s.z) > 8), hits = [], held = []; let idle = 0, seen = 0;
  for (let k = 0; k < 240 / DT && (hits.length < 4 || held.length < 3); k++) { r.tf.step(DT);
    for (const t of N.trams) if (beside(t)) { seen++; if (t.B.some(v => !v.off)) idle++; }
    if (k % 240) continue;
    for (const t of N.trams) { const S = t.S[3], p = past(S.x, S.z); if (!beside(t) || t.v < 4) continue;
      if (hits.length < 4) { if (p > 20) continue; const sx = -Math.sin(S.h), sz = Math.cos(S.h), d0 = P.dmg || 0; put(S.x + sx * 3.2, S.z + sz * 3.2, Math.atan2(-sz, -sx), 12);   // straight into its side
        const w0 = Math.hypot(P.vx, P.vz); r.tf.step(DT); hits.push([p, w0, -(P.vx * sx + P.vz * sz), (P.dmg || 0) - d0]); }
      else if (held.length < 3 && t.u + 45 < t.r.L) { const q = {}; N.at(t.r, t.u + 30, q); if (past(q.x, q.z) < 2) continue; put(q.x, q.z, t.S[0].h + 1.5, 0);   // standing on its rails
        const H = [P.x, P.z]; let m = 1e9; for (let j = 0; j < 12 / DT; j++) { r.tf.step(DT); m = Math.min(m, over(t.S[0], t.S[0].len, 2.4, P, 4.3, 1.8) ? 0 : 1); } held.push([t.v, m, Math.hypot(P.x - H[0], P.z - H[1])]); }
      put(home[0], home[1], home[2], 0); break; } }
  check('past the barrier line: a race car runs into a tram in the side street', hits.length === 4 && hits.every(h => h[2] < 2), hits.map(h => `${h[0].toFixed(1)} m out: ${h[1].toFixed(0)} → ${h[2].toFixed(1)} m/s`).join(', '));
  check('past the barrier line: the tram stops for a car on its rails', held.length === 3 && held.every(h => h[0] < 0.3 && h[1] === 1 && h[2] < 0.1), held.map(h => `${h[0].toFixed(1)} m/s, car moved ${h[2].toFixed(2)} m`).join(', '));
  check('nobody past the line: a tram beside the road is in nobody\'s way', seen > 1000 && idle === 0, `${idle} of ${seen}`); }

// ---- the other races ----
{ const r = race({}); check('the race with traffic: one rival, not the track\'s own field', r.cars.length === 2, r.cars.length + ' cars'); }
{ const r = race({ traffic: false, numAI: 11 }); check('a race without traffic: no trams on their way', !r.tf);
  const d = C.TRACKS.find(t => t.traffic && !t.ringTf && !t.test && !t.pending), U = new C.Track(d); Math.random = seeded(3); const o = new C.Race(U, opts({})); check(`another track (${d.id}): no trams in its traffic`, !!o.tf && !o.tf.trams && !o.tf.veh.some(v => v.tram)); }

console.log(bad ? `\n${bad} of ${n} failed` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
