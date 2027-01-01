// Šola vožnje · trki (P28), no browser, on the hidden track 'sola' with the parts that index.html loads:
//   · a car driven nose to nose, exactly in line, into a standing box of its own width (the town's parked cars are as wide as 'kaze':
//     its front corners come along the planes of the box's sides) stops at the box's face at every speed up to 100 m/s, in the first
//     step no deeper than the slip of that step (0.08 m + 0.4 of the step's way), as tests/sola-telesa-svet.test.js has it for every shot.
//   node tests/sola-trki.test.js
// @run with ^js/sola(\.js$|/(parkirani|telesa|vozila|svet-parkirisce|mesto|skoda)\.js$)|^js/tracks/sola\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');
const { DT, seeded, makeRace } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
const f2 = (v) => (+v).toFixed(2), f3 = (v) => (+v).toFixed(3);

const C = loadCore();
global.SOLA_DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')(); global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = global.Sola = require(path.join(ROOT, 'js', 'sola.js'));
for (const m of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*\bsrc="(js\/sola\/[^"?]+\.js)/g)) require(path.join(ROOT, m[1]));
S.ctx.parts.vozila.nastavi({ promet: false });
const B = global.SolaTelesa;
const isWorld = (p) => Array.isArray(p.bodies) || ['wall', 'surf', 'ground', 'bank'].some(k => typeof p[k] === 'function');
const ALLPARTS = S.parts.slice();
function parts(keep) { S.parts.length = 0; for (const p of ALLPARTS) if (isWorld(p) || keep.includes(p)) S.parts.push(p); }
parts([]);
S.init({ start() {}, act() {}, msg() {} });
S.go(PROGA);
let K = 0;
function drive(model, extra) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === model), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts(), extra || {}));
  S.made(race); S.begin(race); K = 0; return race;
}
const step = (r, thr, brk, steer) => { const P = r.player; Math.random = seeded(1000 + (K++)); P.inThr = thr; P.inBrk = brk; P.inSteer = steer || 0; P.inHand = 0; r.step(DT); };
// how deep the car's box is in a body (a round one: its centre against the box; a box: the separating axes; below zero: the gap)
function carGap(c, b) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2, dx = b.x - c.x, dz = b.z - c.z, ca = Math.cos(b.a || 0), sa = Math.sin(b.a || 0); let m = Infinity;
  if (b.r != null) { const qu = Math.abs(dx * ch + dz * sh) - hl, qv = Math.abs(-dx * sh + dz * ch) - hw; return qu <= 0 && qv <= 0 ? b.r + Math.min(-qu, -qv) : b.r - Math.hypot(Math.max(qu, 0), Math.max(qv, 0)); }
  for (const [ax, az] of [[ch, sh], [-sh, ch], [ca, sa], [-sa, ca]]) {
    const ra = hl * Math.abs(ch * ax + sh * az) + hw * Math.abs(-sh * ax + ch * az), rb = b.hx * Math.abs(ca * ax + sa * az) + b.hz * Math.abs(-sa * ax + ca * az);
    const o = ra + rb - Math.abs(dx * ax + dz * az); if (o < m) m = o;
  }
  return m;
}

// ---- 1. nose to nose, in line, into a box of the car's own width ----------------------------------------------------------------------
{ const r = drive('kaze'), P = r.player, hw = P.m.wid / 2, hl = P.m.len / 2;
  const same = S.ctx.parts.mesto.bodies.filter(b => b.r == null && Math.abs(b.hz - hw) < 1e-9 && b.hx > 1.5 && b.hx < 3 && B.at(b.x, b.z, 0) === b);   // (those in the grid: the ones beyond the map's rim are no bodies)
  const old = same.find(b => Math.hypot(b.x - 520.57, b.z - 182.90) < 0.02);
  check('the town has parked cars exactly as wide as the car, the one at (520.57, 182.90) among them', same.length >= 10 && !!old, same.length + ' boxes, half width ' + f3(hw));
  let worst = 0, at = '', through = 0, shots = 0, missed = 0;
  const shoot = (b, end, v, ph) => {   // (`ph`: how far before the face the car starts, in steps' ways: the step that reaches the box ends anywhere in it)
    const dir = b.a + (end > 0 ? Math.PI : 0), back = b.hx + hl + 0.11 + v * DT * (1 + ph), x = b.x - Math.cos(dir) * back, z = b.z - Math.sin(dir) * back;
    const F = r.track.free, rim = B.rim() + 3; if (x < F[0] + rim || x > F[1] - rim || z < F[2] + rim || z > F[3] - rim) return null;
    for (const q of B.near(x, z, 12)) if (q !== b && carGap({ x, z, h: dir, m: P.m }, q) > -0.1) return null;
    P.dist = -3; P.lap = 0; P.cp = 0; P.splits.length = 0; P.place(x, z, dir); P.vx = Math.cos(dir) * v; P.vz = Math.sin(dir) * v; P.w = 0; P.steer = 0; P.hitWall = 0;
    let deep = -9, hit = 0; for (let i = 0; i < 6; i++) { step(r, 0, 0, 0); deep = Math.max(deep, carGap(P, b)); hit = Math.max(hit, P.hitWall); }
    const past = (P.x - b.x) * Math.cos(dir) + (P.z - b.z) * Math.sin(dir) > 0;
    return { deep, hit, past };
  };
  for (const b of same) for (const end of [1, -1]) for (const v of [10, 30, 60, 100]) for (let k = 0; k < 8; k++) {
    const q = shoot(b, end, v, k / 8); if (!q) { missed++; continue; } shots++;
    const over = q.deep - (0.08 + 0.4 * v * DT); if (over > worst) { worst = over; at = `${f2(b.x)}, ${f2(b.z)} at ${v} m/s: ${f3(q.deep)} m deep`; }
    if (q.past || !(q.hit > 0)) through++;
  }
  check('in line at 10 to 100 m/s: stopped at the face, never deeper than the slip of one step', shots >= 300 && worst <= 0 && through === 0, `${shots} shots (${missed} with no room to start), ${through} through or not felt` + (at ? '; ' + at : ''));
  // (the shot of tests/sola-telesa-svet.test.js: from 4.5 m before the box's middle)
  const q = shoot(old, 1, 100, (4.5 - old.hx - hl - 0.11) / (100 * DT) - 1);
  check('the old shot (100 m/s at the car at 520.57, 182.90, from 4.5 m): under 0.41 m', !!q && q.deep < 0.08 + 0.4 * 100 * DT && q.hit > 50, q ? `${f3(q.deep)} m deep, the knock ${f2(q.hit)} m/s` : 'no room');
}

console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} ok`);
process.exit(bad ? 1 : 0);
