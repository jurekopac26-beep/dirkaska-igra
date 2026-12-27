// Šola vožnje · svet-okolje (T5): the land round the zones — trees, bushes, fields; placement and solid bodies (node, no browser).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadCore } = require('./lib/core.js'); const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C; global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js')); global.Sola = S;
require(path.join(ROOT, 'js', 'sola', 'vozila.js'));   // (the vehicles: before the worlds)
require(path.join(ROOT, 'js', 'sola', 'svet-parkirisce.js'));
const St = require(path.join(ROOT, 'js', 'sola', 'svet-steza.js'));
const Me = require(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'));
const O = require(path.join(ROOT, 'js', 'sola', 'svet-okolje.js'));
const Pk = { del: S.parts.find(p => p.id === 'svet-parkirisce') };
const T = new C.Track(DEF); S.ctx = S.ctx || {}; S.ctx.track = T;
let fail = 0;
function check(name, ok, detail) { console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); if (!ok) fail++; }

const t0 = Date.now(), P = O.plan(T), ms = Date.now() - t0;
check('part registered', S.parts.includes(O.del) && O.del.id === 'svet-okolje' && typeof O.del.world === 'function');
check('plan quick (< 1.5 s)', ms < 1500, ms + ' ms');
const P2 = O.plan(new C.Track(DEF));
check('plan deterministic', P2 !== P && P2.items.length === P.items.length && JSON.stringify(P2.items.slice(0, 50)) === JSON.stringify(P.items.slice(0, 50)) &&
  JSON.stringify(P2.items[P2.items.length - 1]) === JSON.stringify(P.items[P.items.length - 1]) && P2.flats.length === P.flats.length);
check('every item a known kind', P.items.every(it => O.K[it.k] && isFinite(it.x) && isFinite(it.z)));
const TREES = ['oak', 'lime', 'beech', 'birch', 'spruce', 'poplar', 'fruit', 'street'];
const nTree = P.items.filter(it => TREES.includes(it.k)).length, nBush = P.items.filter(it => it.k === 'bush' || it.k === 'shrub').length;
check('a full land (trees, bushes, fields, a pond)', nTree > 3000 && nBush > 800 && P.flats.length > 40 && !!P.pond, nTree + ' trees, ' + nBush + ' bushes, ' + P.flats.length + ' flats');
check('town street trees in their row', P.n.street >= 40, P.n.street + ' street trees');

// distance to the paved edge: the path's segments minus the zone's half-width
const hwAt = i => { const f = i / (T.N - 1); for (const z of DEF.zones) if (f < z.to) return z.hw; return DEF.zones[DEF.zones.length - 1].hw; };
const HW = []; for (let i = 0; i < T.N; i++) HW.push(hwAt(i));
function edge(x, z) {
  let best = 1e9;
  for (let i = 0; i < T.N - 1; i++) {
    const ax = T.px[i], az = T.pz[i], dx = T.px[i + 1] - ax, dz = T.pz[i + 1] - az;
    const qx = x - ax, qz = z - az; if (Math.abs(qx) > 60 && Math.abs(qz) > 60) continue;
    const L2 = dx * dx + dz * dz, u = L2 > 0 ? Math.max(0, Math.min(1, (qx * dx + qz * dz) / L2)) : 0;
    const d = Math.hypot(qx - dx * u, qz - dz * u) - HW[i]; if (d < best) best = d;
  }
  return best;
}
const rOf = b => b.r != null ? b.r : Math.hypot(b.hx, b.hz);
let worst = 1e9, wb = null, worstS = 1e9, onLot = 0;
const L = Pk.del.LOT;
for (const b of P.bodies) {
  const d = edge(b.x, b.z) - rOf(b), it = P.items.find(i => i.x === b.x && i.z === b.z), st = it && it.k === 'street';
  if (st) worstS = Math.min(worstS, d); else if (d < worst) { worst = d; wb = b; }
  if (L && b.x > L.x0 && b.x < L.x1 && b.z > L.z0 && b.z < L.z1) onLot++;
}
check('solid bodies ≥ 2.5 m from the paved edge', worst >= 2.5, 'nearest ' + worst.toFixed(2) + ' m ' + JSON.stringify(wb));
check('street trees ≥ 1.0 m from the kerb (trunk)', worstS >= 1.0, 'nearest ' + worstS.toFixed(2) + ' m');
check('nothing on the parking lot', onLot === 0, onLot + '');
let near = 0, wn = '';
for (const it of P.items) { if (it.k === 'street') continue; const d = edge(it.x, it.z); if (d < 2.5) { near++; wn = it.k + '@' + it.x + ',' + it.z + ' ' + d.toFixed(2); } }
check('no item on or by the road (≥ 2.5 m)', near === 0, near ? near + ', e.g. ' + wn : '');

// the circuit: nothing on its asphalt, kerbs or gravel; on its grass only far enough out (no tree in the run-off)
let badS = 0, wS = '';
for (const it of P.items) {
  const v = St.del.surf(it.x, it.z); if (v === -1) continue;
  if (v !== 2 || edge(it.x, it.z) < O.K[it.k].eg - 0.01) { badS++; wS = it.k + '@' + it.x + ',' + it.z + ' surf ' + v; }
}
check('circuit run-off kept clear', badS === 0, badS ? badS + ', e.g. ' + wS : '');
// the town's and the parking's ground: only the street trees stand there
let badO = 0, wO = '';
for (const it of P.items) {
  if (it.k === 'street') continue;
  const v = Math.max(Me.surf ? Me.surf(it.x, it.z) : -1, Pk.del.surf ? Pk.del.surf(it.x, it.z) : -1);
  if (v >= 0) { badO++; wO = it.k + '@' + it.x + ',' + it.z + ' surf ' + v; }
}
check('nothing on the town\'s or the parking\'s ground', badO === 0, badO ? badO + ', e.g. ' + wO : '');

// no overlap with the other parts' solid bodies
const others = [];
for (const b of (Pk.del.bodiesOf && Pk.del.layout ? Pk.del.bodiesOf(Pk.del.layout(T)) : [])) others.push(b);
for (const b of St.bodiesFor(St.chain(T))) others.push(b);
for (const b of (Me._layout && Me._layout.bodies) || []) others.push(b);
function gap(a, b) {   // a: circle or box (mine), b: circle or rotated box
  const ra = rOf(a);
  if (b.r != null) return Math.hypot(a.x - b.x, a.z - b.z) - ra - b.r;
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), dx = a.x - b.x, dz = a.z - b.z;
  const u = Math.abs(dx * c + dz * s) - b.hx, v = Math.abs(-dx * s + dz * c) - b.hz;
  return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - ra;
}
let ov = 0, wv = '';
for (const a of P.bodies) for (const b of others) { if (Math.abs(a.x - b.x) > 15 || Math.abs(a.z - b.z) > 15) continue; if (gap(a, b) < 0) { ov++; wv = JSON.stringify(a) + ' × ' + JSON.stringify(b); } }
check('no overlap with the other parts\' bodies', others.length > 50 && ov === 0, others.length + ' others' + (ov ? ', ' + ov + ' overlaps, e.g. ' + wv : ''));
let self = 0;
{ const g = new Map(); for (const b of P.bodies) { const k = Math.floor(b.x / 4) + ',' + Math.floor(b.z / 4); (g.get(k) || g.set(k, []).get(k)).push(b); }
  for (const a of P.bodies) { if (a.r == null) continue; const i = Math.floor(a.x / 4), j = Math.floor(a.z / 4); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const b of g.get((i + di) + ',' + (j + dj)) || []) if (b !== a && b.r != null && Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r) self++; } }
check('own trunks apart', self === 0, self + '');

O.del.made({ track: T }, S.ctx);
check('made() gives the bodies', O.del.bodies.length === P.bodies.length && P.bodies.length > 2000, O.del.bodies.length + ' bodies');
check('no surf of its own (driving physics unchanged)', typeof O.del.surf === 'undefined' && typeof O.del.ground === 'undefined');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);
