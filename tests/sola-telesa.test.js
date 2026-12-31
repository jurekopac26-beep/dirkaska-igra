// Šola vožnje · trdna telesa (T7, js/sola/telesa.js), no browser, in the simulation (Core.Race on the hidden track 'sola', Sola's
// track.wall2): stand-in bodies (the world's themes are not merged yet) — a wall, a thin wall, a post, a building's corner, an inside
// corner, a row of parked cars, a narrow street, a fence in an arc, the world's rim — hit head on, at 45° and glancing at 10 to 100 m/s:
// no car passes through a body or stays in one, none is wedged (it backs out); a car that touches nothing drives bit for bit as with no
// bodies at all (2000 bodies around the path); a rival (aiControl) against a wall gets going again; the grid keeps the step's time.
// The player's car held between two bodies on the pedals is put back onto its lane within 3 s; off the pedals or on one wall never.
//   node tests/sola-telesa.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const { DT, seeded, makeRace, raceState } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const f2 = (v) => (+v).toFixed(2), f3 = (v) => (+v).toFixed(3);

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C; global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
global.Sola = S;
const B = require(path.join(ROOT, 'js', 'sola', 'telesa.js'));
const random0 = Math.random;

S.init({ start() {}, act() {}, msg() {} });
check('the part: registered with Sola as telesa, the global SolaTelesa', S.ctx.parts.telesa === B && global.SolaTelesa === B && typeof B.wall === 'function');
check('the helpers before any drive: a post, a box, a parked car, a fence', B.post(1, 2, 0.3).r === 0.3 && B.box(0, 0, 2, 1, 0.5).a === 0.5 && B.car(0, 0, 0).hx === 2.15 && B.car(0, 0, 0, 5, 2).hz === 1 && B.fence([[0, 0], [10, 0], [20, 5]]).length === 2 && B.at(0, 0) === null && B.list().length === 0);
// a part of the world with its own bodies (del.bodies), registered like the themes do
const own = [{ x: 0, z: 0, r: 0.4, kind: 'tree' }, { x: 20, z: 0, hx: 3, hz: 1, a: 0.3 }];
S.add({ id: 'x-svet', bodies: own });
S.go(PROGA);

function drive(model, numAI, extra) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI, playerGrid: numAI + 1, laps: 1, playerModel: C.MODELS.find(m => m.id === model), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts(), extra || {}));
  S.made(race); S.begin(race);
  return race;
}
let K = 0;
const step = (race, thr, brk, steer) => { const P = race.player; Math.random = seeded(1000 + (K++)); if (P) { P.inThr = thr; P.inBrk = brk; P.inSteer = steer || 0; P.inHand = 0; } race.step(DT); };

// ---- an independent measure: how deep the car's box is in a body (a round one: its centre against the box; a box: the separating axes) ----
function carPen(c, b) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2, dx = b.x - c.x, dz = b.z - c.z;
  if (b.r != null) {
    const qu = Math.abs(dx * ch + dz * sh) - hl, qv = Math.abs(-dx * sh + dz * ch) - hw;
    return qu <= 0 && qv <= 0 ? b.r + Math.min(-qu, -qv) : Math.max(0, b.r - Math.hypot(Math.max(qu, 0), Math.max(qv, 0)));
  }
  const ca = Math.cos(b.a || 0), sa = Math.sin(b.a || 0); let m = Infinity;
  for (const [ax, az] of [[ch, sh], [-sh, ch], [ca, sa], [-sa, ca]]) {
    const ra = hl * Math.abs(ch * ax + sh * az) + hw * Math.abs(-sh * ax + ch * az), rb = b.hx * Math.abs(ca * ax + sa * az) + b.hz * Math.abs(-sa * ax + ca * az);
    const o = ra + rb - Math.abs(dx * ax + dz * az); if (o <= 0) return 0; if (o < m) m = o;
  }
  return m;
}
const finite = (c) => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w);

// one shot: the bodies in, the car put at (x, z) heading h with the speed v along dir (h when not given), `sec` seconds on full throttle,
// then `back` seconds on the brake (reverse once it stands). After every step: the depth in every body, and keep(c) (the side it may be on).
function shot(race, bodies, o) {
  const P = race.player; for (const b of bodies) B.add(b);
  const dir = o.dir != null ? o.dir : o.h;
  P.place(o.x, o.z, o.h); P.vx = Math.cos(dir) * o.v; P.vz = Math.sin(dir) * o.v; P.w = 0; P.steer = 0;
  const R = { pen: 0, kept: true, fin: true, hit: 0, moved: 0, v1: 0, start: 0 };
  for (const b of bodies) R.start = Math.max(R.start, carPen(P, b));   // (a shot must start clear of every body: else the test is wrong)
  const look = () => { for (const b of bodies) { const d = carPen(P, b); if (d > R.pen) R.pen = d; } if (o.keep && !o.keep(P)) R.kept = false; if (!finite(P)) R.fin = false; if (P.hitWall > R.hit) R.hit = P.hitWall; };
  const n1 = Math.round((o.sec || 1.5) / DT);
  for (let k = 0; k < n1; k++) { step(race, o.thr != null ? o.thr : 1, 0, o.steer || 0); look(); }
  R.v1 = P.speed;
  // free again: 3 s on the brake (reverse once it stands), 2 s on the throttle — the way it makes (steps slower than 0.3 m/s not counted)
  let way = 0;
  for (let k = 0; k < 600; k++) { const x = P.x, z = P.z; step(race, k < 360 ? 0 : 1, k < 360 ? 1 : 0, 0); look(); if (P.speed > 0.3) way += Math.hypot(P.x - x, P.z - z); }
  R.moved = way; R.gone = P.finished || P.locked;
  for (const b of bodies) B.remove(b);
  return R;
}
// a set of shots → one check: none through (kept), none left in a body deeper than tol, all finite, all free again (3 m of way in 5 s of brake, reverse and throttle)
function shots(name, list, tol) {
  let pen = 0, moved = Infinity, hit = 0, fails = [];
  for (const [tag, R] of list) {
    pen = Math.max(pen, R.pen); moved = Math.min(moved, R.moved); hit = Math.max(hit, R.hit);
    if (!R.kept) fails.push(tag + ': through'); if (R.pen > tol) fails.push(tag + ': in by ' + f3(R.pen)); if (!R.fin) fails.push(tag + ': not finite'); if (R.moved < 3) fails.push(tag + ': wedged, moved ' + f2(R.moved)); if (R.start > 0) fails.push(tag + ': the shot starts in a body'); if (R.gone) fails.push(tag + ': the drive ended');
  }
  check(name, !fails.length, `${list.length} shots; deepest after a step ${f3(pen)} m, least way after it ${f2(moved)} m` + (fails.length ? '; ' + fails.slice(0, 6).join(', ') : ''));
  return { pen, moved, hit };
}

const SPEEDS = [10, 30, 60, 100], RAD = Math.PI / 180;
const ANG = [['head on', 0], ['45°', 45], ['glancing', 80]];   // (from the wall's normal)

const race = drive('kaze', 0), T = race.track, P = race.player, out = [0, 0, 0];
const F = T.free, X0 = 150, Z0 = -30;   // (inside the circuit's long bend, far from the end of the path, where a drive would be over: the scenes stand here; nobody else drives in this race)
check('the drive: a free map, Sola\'s wall, the car of the test racing', Array.isArray(F) && typeof T.wall2 === 'function' && race.state === 'racing' && race.cars.length === 1, JSON.stringify(F));

// 1. the bodies of the parts are taken over; the questions
{
  const L = B.list();
  check('del.bodies → the grid: the same objects, Sola\'s own list emptied', L.length === 2 && L.includes(own[0]) && L.includes(own[1]) && S.bodies().length === 0, 'list ' + L.length + ', Sola.bodies ' + S.bodies().length);
  const c = Math.cos(0.3), s = Math.sin(0.3);
  check('at(x, z): the body there (the given object), null beside it; with a radius', B.at(0.2, 0.1) === own[0] && B.at(20 + 2.5 * c, 2.5 * s) === own[1] && B.at(5, 5) === null && B.at(1, 0, 0.7) === own[0] && B.at(1, 0, 0.5) === null && B.at(20 + 3.5 * c, 3.5 * s, 0.6) === own[1] && B.at(20 + 3.5 * c, 3.5 * s, 0.4) === null);
  const N1 = B.near(0, 0, 1), N2 = B.near(10, 0, 30);
  check('near(x, z, r): all within', N1.length === 1 && N1[0] === own[0] && N2.length === 2 && N2.includes(own[1]) && B.near(100, 100, 50).length === 0 && B.near(5, 0, 4.5, N1) === N1 && N1.length === 1 && B.near(5, 0, 4.7, N1).length === 2);
  check('a point of no car in a round body: the normal out of it, the depth', T.wall2(0.2, 0, 0, out) === true && Math.abs(out[0] - 1) < 1e-9 && Math.abs(out[1]) < 1e-9 && Math.abs(out[2] - 0.2) < 1e-9, out.map(f3).join(' '));
  check('a point of no car in a turned box: its nearest face', T.wall2(20 + 1 * c - 0.8 * s, 1 * s + 0.8 * c, 0, out) === true && Math.abs(out[0] + s) < 1e-9 && Math.abs(out[1] - c) < 1e-9 && Math.abs(out[2] - 0.2) < 1e-9 && T.wall2(20 + 1 * c - 1.1 * s, 1 * s + 1.1 * c, 0, out) === false, out.map(f3).join(' '));
  const p = B.add(B.post(X0, Z0, 0.5));
  check('add: solid at once; remove: gone (true once)', B.at(X0, Z0) === p && T.wall2(X0 + 0.1, Z0, 0, out) === true && B.remove(p) === true && B.remove(p) === false && B.at(X0, Z0) === null && T.wall2(X0 + 0.1, Z0, 0, out) === false && B.list().length === 2);
  B.remove(own[0]); B.remove(own[1]);
  check('the rim: 4 m inside the map\'s edge, the normal back in, both at a corner', B.rim() === 4 && T.wall2(F[0] + 1, Z0, 0, out) === true && out[0] === 1 && out[1] === 0 && Math.abs(out[2] - 3) < 1e-9 && T.wall2(F[0] + 5, Z0, 0, out) === false
    && T.wall2(F[1] - 1, F[3] - 1, 0, out) === true && Math.abs(out[0] + Math.SQRT1_2) < 1e-9 && Math.abs(out[1] + Math.SQRT1_2) < 1e-9 && Math.abs(out[2] - 3 * Math.SQRT2) < 1e-9);
}

// 2. a fence: one box per span, no gap at the joints (the outer side of every bend filled), a joint's end face never answers
{
  const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push([X0 + 30 * Math.cos(a), Z0 + 30 * Math.sin(a)]); }
  const fence = B.fence(pts, 0.3); for (const b of fence) B.add(b);
  let gaps = 0, ends = 0, probes = 0;
  for (let i = 1; i < 24; i++) {
    const a = Math.PI * i / 24, half = Math.PI / 48;
    for (const rr of [30 + 0.149 / Math.cos(half), 30 - 0.149, 30, 30.1]) { probes++; if (!B.at(X0 + rr * Math.cos(a), Z0 + rr * Math.sin(a))) gaps++; }
    for (const rr of [29.86, 29.95, 30.05, 30.14]) for (const da of [-0.002, 0.002]) {   // (points of no car right at a joint: the answer pushes across the fence, not along it)
      if (!T.wall2(X0 + rr * Math.cos(a + da), Z0 + rr * Math.sin(a + da), 0, out)) { gaps++; continue; }
      if (Math.abs(out[0] * Math.cos(a) + out[1] * Math.sin(a)) < 0.99) ends++;
    }
  }
  check('fence(pts): 24 spans, joined ends, no gap at a joint (inner, outer, mitre\'s corner), no end face answers at a joint', fence.length === 24 && fence[0].join === 2 && fence[5].join === 3 && fence[23].join === 1 && gaps === 0 && ends === 0, `${probes} probes, gaps ${gaps}, end faces ${ends}`);
  const ring = B.fence([[0, 0], [10, 0], [10, 10], [0, 10]], 0.4, true);
  check('fence(pts, w, closed): a ring, every end joined, the square\'s outer corner filled', ring.length === 4 && ring.every(b => b.join === 3) && ring.some(b => Math.abs(Math.abs((10.19 - b.x) * Math.cos(b.a) + (-0.19 - b.z) * Math.sin(b.a)) - b.hx) < 0.02 || Math.abs((10.19 - b.x) * Math.cos(b.a) + (-0.19 - b.z) * Math.sin(b.a)) < b.hx));
  for (const b of fence) B.remove(b);
}

// 3. the hits. A wall 1 m thick and 240 m long, its face toward the car at x = X0 + 20
const stats = {};
function wallShots(race, name, mk, thick) {
  const P = race.player, list = [], face = X0 + 20;
  for (const v of SPEEDS) for (const [tag, deg] of ANG) {
    const a = deg * RAD, hitZ = Z0 - (deg > 60 ? 80 : 0);
    list.push([`${tag} ${v} m/s`, shot(race, mk(face), { x: face - P.m.len / 2 - 6 * Math.cos(a) - 0.3, z: hitZ - 6 * Math.sin(a), h: a, v, keep: (c) => c.x < face })]);
  }
  return shots(`${name}: head on, 45°, glancing at 10, 30, 60, 100 m/s — not through, not left in it, backs out`, list, 0.05);
}
stats.wall = wallShots(race, 'a wall (1 m)', (face) => [B.box(face + 0.5, Z0, 0.5, 120, 0)]);
stats.thin = wallShots(race, 'a thin wall (0.2 m, one box)', (face) => [B.box(face + 0.1, Z0, 0.1, 120, 0)]);
stats.fence = wallShots(race, 'a thin fence (0.2 m, 60 spans of 4 m)', (face) => B.fence(Array.from({ length: 61 }, (_, i) => [face + 0.1, Z0 - 120 + i * 4]), 0.2));

// the same wall hit by a spinning and by a sideways car (its rear corners and its side come first)
{
  const face = X0 + 20, list = [];
  for (const v of [10, 30, 60, 100]) {
    list.push([`sideways ${v}`, shot(race, [B.box(face + 0.1, Z0, 0.1, 120, 0)], { x: face - 3.5, z: Z0, h: Math.PI / 2, dir: 0, v, keep: (c) => c.x < face })]);
    list.push([`backwards ${v}`, shot(race, [B.box(face + 0.1, Z0, 0.1, 120, 0)], { x: face - 6, z: Z0, h: Math.PI, dir: 0, v, keep: (c) => c.x < face })]);
    list.push([`askew ${v}`, shot(race, [B.box(face + 0.1, Z0, 0.1, 120, 0)], { x: face - 6, z: Z0, h: 2.2, dir: 0.4, v, keep: (c) => c.x < face })]);
  }
  stats.side = shots('the thin wall, the car sideways, backwards and askew at 10 to 100 m/s', list, 0.05);
}

// a post (r 0.15 m) and a tree (r 0.4 m): in the middle of the nose, between the middle and the corner, at the corner, in the side
{
  const list = [];
  for (const r of [0.15, 0.4]) for (const v of SPEEDS) {
    for (const off of [0, 0.5, P.m.wid / 2 - 0.02, P.m.wid / 2 + r * 0.6]) list.push([`r ${r} nose ${f2(off)} at ${v}`, shot(race, [B.post(X0 + 12, Z0 + off, r)], { x: X0, z: Z0, h: 0, v })]);
    for (const off of [0, 1.2, -1.6]) list.push([`r ${r} side ${off} at ${v}`, shot(race, [B.post(X0 + 6, Z0 + off, r)], { x: X0, z: Z0, h: Math.PI / 2, dir: 0, v })]);
  }
  stats.post = shots('a post (r 0.15) and a trunk (r 0.4): the nose\'s middle, off the middle, the corner, the side at 10 to 100 m/s', list, 0.05);
}

// a building (12 × 12 m): its corner into the nose's middle and into the side, its wall at 45°
{
  const list = [], Bx = X0 + 30, D = 6 * Math.SQRT2;   // (turned by 45°: its corner points at the car, at x = Bx − D)
  for (const v of SPEEDS) {
    list.push([`corner in the nose ${v}`, shot(race, [B.box(Bx, Z0, 6, 6, Math.PI / 4)], { x: Bx - D - 10, z: Z0, h: 0, v, keep: (c) => Math.abs(c.x - Bx) + Math.abs(c.z - Z0) > D })]);
    list.push([`corner off the middle ${v}`, shot(race, [B.box(Bx, Z0, 6, 6, Math.PI / 4)], { x: Bx - D - 10, z: Z0 + 0.6, h: 0, v, keep: (c) => Math.abs(c.x - Bx) + Math.abs(c.z - Z0) > D })]);
    list.push([`corner in the side ${v}`, shot(race, [B.box(Bx, Z0, 6, 6, Math.PI / 4)], { x: Bx - D - 8, z: Z0 + 0.8, h: Math.PI / 2, dir: 0, v, keep: (c) => Math.abs(c.x - Bx) + Math.abs(c.z - Z0) > D })]);
    list.push([`the wall at 45° ${v}`, shot(race, [B.box(Bx, Z0, 6, 6, Math.PI / 4)], { x: Bx - D - 7, z: Z0 + 4, h: 0, v, keep: (c) => Math.abs(c.x - Bx) + Math.abs(c.z - Z0) > D })]);
  }
  stats.corner = shots('a building\'s corner: into the nose, off the middle, into the side, its wall at 45°, at 10 to 100 m/s', list, 0.05);
}

// an inside corner (two walls meeting): along the bisector, along one wall into the other; thick and thin walls
{
  const list = [];
  for (const th of [0.5, 0.1]) for (const v of SPEEDS) {
    const mk = () => [B.box(X0 + 20 + th, Z0, th, 40, 0), B.box(X0, Z0 + 20 + th, 40, th, 0)];   // (the faces x = X0 + 20 and z = Z0 + 20)
    const keep = (c) => c.x < X0 + 20 && c.z < Z0 + 20;
    list.push([`bisector ${th} ${v}`, shot(race, mk(), { x: X0 + 10, z: Z0 + 10, h: Math.PI / 4, v, keep })]);
    list.push([`along a wall ${th} ${v}`, shot(race, mk(), { x: X0 + 2, z: Z0 + 20 - P.m.wid / 2 - 0.15, h: 0.03, v, keep })]);
    list.push([`askew ${th} ${v}`, shot(race, mk(), { x: X0 + 9, z: Z0 + 12, h: 0.6, v, keep })]);
  }
  stats.inside = shots('an inside corner of two walls (1 m and 0.2 m): the bisector, along a wall, askew at 10 to 100 m/s — not wedged', list, 0.08);
}

// a row of parked cars (nose to the lane, 0.7 m between them): into a gap, into a car, at 45°, along the row
{
  const list = [], row = () => Array.from({ length: 10 }, (_, i) => B.car(X0 + 20, Z0 - 11.25 + i * 2.5, 0));   // (their tails at x = X0 + 17.85)
  for (const v of SPEEDS) {
    const keep = (c) => c.x < X0 + 20;
    list.push([`a gap ${v}`, shot(race, row(), { x: X0 + 8, z: Z0, h: 0, v, keep })]);
    list.push([`a car ${v}`, shot(race, row(), { x: X0 + 8, z: Z0 + 1.25, h: 0, v, keep })]);
    list.push([`45° ${v}`, shot(race, row(), { x: X0 + 10, z: Z0 - 6, h: Math.PI / 4, v, keep })]);
    list.push([`along ${v}`, shot(race, row(), { x: X0 + 17.85 - P.m.wid / 2 - 0.5, z: Z0 - 22, h: Math.PI / 2 - 0.12, v, keep })]);
  }
  stats.parked = shots('a row of 10 parked cars (boxes, 0.7 m apart): a gap, a car, 45°, along the row at 10 to 100 m/s', list, 0.08);
}

// a narrow street (2.4 m between two walls, the car 1.78 m): in at a slant
{
  const list = [], mk = () => [B.box(X0 + 40, Z0 - 1.7, 30, 0.5, 0), B.box(X0 + 40, Z0 + 1.7, 30, 0.5, 0)];   // (from X0 + 10 to X0 + 70)
  for (const v of [10, 30, 60, 100]) for (const h of [0, 0.06, 0.2]) list.push([`slant ${h} at ${v}`, shot(race, mk(), { x: X0 + 9.2 - P.m.len / 2 * Math.cos(h), z: Z0 - P.m.len / 2 * Math.sin(h), h, v, sec: 1, keep: (c) => Math.abs(c.z - Z0) < 1.2 || c.x < X0 + 10 || c.x > X0 + 70 })]);
  for (const v of [10, 30, 60]) list.push([`a wall's end ${v}`, shot(race, mk(), { x: X0, z: Z0 + 1.5, h: 0, v, keep: (c) => !(c.x > X0 + 10 && c.x < X0 + 70 && Math.abs(Math.abs(c.z - Z0) - 1.7) < 0.5) })]);
  stats.street = shots('a narrow street (2.4 m, the car 1.78 m): straight in, at a slant, into a wall\'s end at 10 to 100 m/s', list, 0.08);
}

// a fence in an arc (r 30 m, 24 spans over 180°, 0.3 m): from inside, from outside; along the inside (no joint catches the car)
{
  const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push([X0 + 30 * Math.cos(a), Z0 + 30 * Math.sin(a)]); }
  const mk = () => B.fence(pts, 0.3), list = [], rOf = (c) => Math.hypot(c.x - X0, c.z - Z0);
  for (const v of SPEEDS) for (const [tag, deg] of ANG) {
    const a = Math.PI / 2 + (deg > 60 ? -1.1 : 0), d = a + deg * RAD;   // (the point of the fence aimed at, the car's heading)
    let ix = 29.85 * Math.cos(a) - (P.m.len / 2 + 5) * Math.cos(d), iz = 29.85 * Math.sin(a) - (P.m.len / 2 + 5) * Math.sin(d);
    while (Math.hypot(ix, iz) + Math.hypot(P.m.len, P.m.wid) / 2 > 29.6) { ix -= 0.1 * Math.cos(a); iz -= 0.1 * Math.sin(a); }   // (all of the car inside the arc at the start)
    list.push([`inside ${tag} ${v}`, shot(race, mk(), { x: X0 + ix, z: Z0 + iz, h: d, v, keep: (c) => c.z < Z0 - 1 || rOf(c) < 29.85 })]);
    list.push([`outside ${tag} ${v}`, shot(race, mk(), { x: X0 + 30.15 * Math.cos(a) + (P.m.len / 2 + 5) * Math.cos(d), z: Z0 + 30.15 * Math.sin(a) + (P.m.len / 2 + 5) * Math.sin(d), h: d + Math.PI, v, keep: (c) => c.z < Z0 - 1 || rOf(c) > 30.15 })]);
  }
  stats.arc = shots('a fence in an arc (r 30 m, 24 spans): from inside and outside, head on, 45°, glancing at 10 to 100 m/s', list, 0.08);
  // along the inside at 30 m/s off the throttle: the way round the arc against the same along a straight wall
  const along = (bodies, o) => { for (const b of bodies) B.add(b); P.place(o.x, o.z, o.h); P.vx = Math.cos(o.h) * 30; P.vz = Math.sin(o.h) * 30; P.w = 0; let vmin = 99, snag = 0, last = 30;
    for (let k = 0; k < 180; k++) { step(race, 0, 0, 0); if (last - P.speed > 3) snag++; last = P.speed; vmin = Math.min(vmin, P.speed); } for (const b of bodies) B.remove(b); return { v: P.speed, vmin, snag }; };
  const A = along(mk(), { x: X0 + 28.4, z: Z0 + 1, h: Math.PI / 2 - 0.05 });
  const W = along([B.box(X0 + 30, Z0, 0.15, 200, 0)], { x: X0 + 28.4, z: Z0 + 1, h: Math.PI / 2 - 0.12 });
  stats.along = { arc: A.v, wall: W.v };
  check('along the inside of the arc at 30 m/s: no joint stops the car (no step takes 3 m/s; it keeps going as along a straight wall)', A.snag === 0 && A.v > 8 && A.v > W.v * 0.5, `after 1.5 s: ${f2(A.v)} m/s round the arc (least ${f2(A.vmin)}), ${f2(W.v)} m/s along a straight wall`);
}

// the rim of the world
{
  const list = [];
  for (const v of SPEEDS) {
    list.push([`head on ${v}`, shot(race, [], { x: F[1] - 20, z: Z0, h: 0, v, keep: (c) => c.x + P.m.len / 2 * Math.abs(Math.cos(c.h)) + P.m.wid / 2 * Math.abs(Math.sin(c.h)) < F[1] - 4 + 0.05 })]);
    list.push([`the corner ${v}`, shot(race, [], { x: F[1] - 16, z: F[3] - 16, h: Math.PI / 4, v, keep: (c) => c.x < F[1] - 4.5 && c.z < F[3] - 4.5 })]);
    list.push([`glancing ${v}`, shot(race, [], { x: F[0] + 12, z: Z0, h: Math.PI - 0.17, v, keep: (c) => c.x > F[0] + 4.5 })]);
  }
  stats.rim = shots('the rim of the world: head on, into its corner, glancing at 10 to 100 m/s — no corner of the car beyond it', list, 0.05);
}

// 4. the other cars and versions of the knock: the longest and the widest car, the formula; Realistična (its own wall knock, wallR)
function others(model, cv) {
  if (cv) C.setTest({ cv });
  const r2 = drive(model, 0), P2 = r2.player, list = [], face = X0 + 20;
  for (const v of [30, 100]) {
    for (const [tag, deg] of ANG) { const a = deg * RAD; list.push([`thin wall ${tag} ${v}`, shot(r2, [B.box(face + 0.1, Z0, 0.1, 120, 0)], { x: face - P2.m.len / 2 - 6 * Math.cos(a) - 0.3, z: Z0 - (deg > 60 ? 80 : 0) - 6 * Math.sin(a), h: a, v, keep: (c) => c.x < face })]); }
    list.push([`post in the nose ${v}`, shot(r2, [B.post(X0 + 12, Z0 + 0.3, 0.15)], { x: X0, z: Z0, h: 0, v })]);
    list.push([`post in the side ${v}`, shot(r2, [B.post(X0 + 6, Z0 + 0.7, 0.15)], { x: X0, z: Z0, h: Math.PI / 2, dir: 0, v })]);
    list.push([`inside corner ${v}`, shot(r2, [B.box(X0 + 20.1, Z0, 0.1, 40, 0), B.box(X0, Z0 + 20.1, 40, 0.1, 0)], { x: X0 + 10, z: Z0 + 10, h: Math.PI / 4, v, keep: (c) => c.x < X0 + 20 && c.z < Z0 + 20 })]);
    list.push([`parked cars ${v}`, shot(r2, Array.from({ length: 10 }, (_, i) => B.car(X0 + 20, Z0 - 11.25 + i * 2.5, 0)), { x: X0 + 8, z: Z0 - 4, h: 0.5, v, keep: (c) => c.x < X0 + 20 })]);
  }
  const R = shots(`${model} (${P2.m.len} × ${P2.m.wid} m)${cv ? ', the knock Realistična' : ''}: thin wall, post, inside corner, parked cars at 30 and 100 m/s`, list, 0.08);
  if (cv) C.setTest({});
  return R;
}
stats.kamen = others('kamen'); stats.goljat = others('goljat'); stats.formula = others('formula'); stats.mravlja = others('mravlja');
stats.real = others('kaze', 6); stats.realBig = others('kamen', 6);
// Realistična: one straight wall is no inside corner (core.js noseIn) however thin it is: a fast car's step ends past its middle, where its far
// face answers. So the knock is the same on a wall 0.2 m, 1 m and 6 m thick (its turn and its speed 1.5 s after it, the pedals off)
{
  C.setTest({ cv: 6 });
  const r2 = drive('kaze', 0), P2 = r2.player, diff = []; let n = 0;
  const after = (hx, v, a) => {
    const b = B.add(B.box(X0 + 20 + hx, Z0, hx, 120, 0)); K = 0;
    P2.place(X0 + 20 - 6 * Math.cos(a) - P2.m.len / 2 - 0.3, Z0 - 6 * Math.sin(a), a); P2.vx = Math.cos(a) * v; P2.vz = Math.sin(a) * v; P2.w = 0; P2.steer = 0;
    for (let k = 0; k < 180; k++) step(r2, 0, 0, 0);
    B.remove(b); return `${f2((P2.h - a) / RAD)}° ${f2(P2.speed)} m/s`;
  };
  for (const v of [30, 60, 70, 80, 90, 100]) for (const deg of [0, 10, 20, 30, 45]) {
    const thick = after(3, v, deg * RAD);
    for (const hx of [0.1, 0.5]) { n++; const R = after(hx, v, deg * RAD); if (R !== thick) diff.push(`${v} m/s ${deg}° ${2 * hx} m: ${R}, 6 m: ${thick}`); }
  }
  check('Realistična: a straight wall 0.2 m and 1 m thick gives the same knock as one 6 m thick (it is no inside corner)', !diff.length, `${n} knocks` + (diff.length ? '; ' + diff.slice(0, 4).join(', ') : ''));
  C.setTest({});
}

// 4b. a body added where a car is (T8, T11 during the drive): the car passes through it until it is clear of it, then the body is solid
// for it too; another car hits it at once
{
  const cases = [['fence across the middle', c => B.box(c.x, c.z, 6, 0.15, c.h + Math.PI / 2)], ['fence along it', c => B.box(c.x, c.z, 3, 0.15, c.h)],
    ['fence across the nose', c => B.box(c.x + Math.cos(c.h) * 1.2, c.z + Math.sin(c.h) * 1.2, 6, 0.15, c.h + Math.PI / 2)], ['fence askew', c => B.box(c.x + 0.3, c.z + 0.2, 6, 0.15, c.h + 0.7)],
    ['post in the middle', c => B.post(c.x, c.z, 0.3)], ['post under the nose', c => B.post(c.x + Math.cos(c.h) * 1.5, c.z + Math.sin(c.h) * 1.5, 0.3)],
    ['building', c => B.box(c.x + 1, c.z, 3, 3, 0.4)], ['parked car', c => B.car(c.x + 0.8, c.z + 0.5, c.h + 0.3)]];
  const fails = []; let count = 0, worst = 0, slowest = 0;
  for (const v of [0, 20]) for (const [name, mk] of cases) {
    const race = drive('kaze', 0), P = race.player; for (const b of B.list().slice()) B.remove(b);
    P.place(X0, Z0, 0.4); P.vx = Math.cos(0.4) * v; P.vz = Math.sin(0.4) * v; P.px = P.x; P.pz = P.z; P.ph = P.h;
    for (let k = 0; k < 10; k++) step(race, v ? 1 : 0, 0, 0);
    const b = B.add(mk(P)), in0 = carPen(P, b); let clear = -1, pen = 0, way = 0, fin = true;
    // 2.5 s of throttle, then 4 s on the brake and in reverse: back against the body it left
    for (let k = 0; k < 780; k++) { const x = P.x, z = P.z; step(race, k < 300 ? 1 : 0, k < 300 ? 0 : 1, 0); const d = carPen(P, b); if (clear < 0 && d === 0) clear = k; if (clear >= 0) pen = Math.max(pen, d); way += Math.hypot(P.x - x, P.z - z); fin = fin && finite(P); }
    const tag = `${name} at ${v}`; count++; worst = Math.max(worst, pen); slowest = Math.max(slowest, clear);
    if (!(in0 > 0)) fails.push(tag + ': the test\'s body is not under the car'); if (clear < 0) fails.push(tag + ': never clear'); if (pen > 0.02) fails.push(tag + ': in again by ' + f3(pen));
    if (!fin) fails.push(tag + ': not finite'); if (way < 8) fails.push(tag + ': way ' + f2(way));
  }
  stats.under = { pen: worst, clear: slowest * DT };
  check('a body added under a car: the car drives out of it (no push, no jump), then it is solid for it', fails.length === 0, `${count} cases, the slowest clear after ${f2(slowest * DT)} s, deepest in afterwards ${f3(worst)} m${fails.length ? '; ' + fails.slice(0, 6).join('; ') : ''}`);
  // the other car: a wall added under the player stops a rival at once
  const race = drive('kaze', 1, { playerGrid: 2 }), P = race.player, A = race.cars.find(c => c !== P); for (const b of B.list().slice()) B.remove(b);
  P.place(X0, Z0, 0); A.place(X0 - 30, Z0 + 10, 0); for (const c of [P, A]) { c.vx = c.vz = 0; c.px = c.x; c.pz = c.z; c.ph = c.h; }
  A.vx = 30; const w = B.add(B.box(X0, Z0, 0.15, 30, 0)); let pen = 0, maxX = -1e9;
  for (let k = 0; k < 120; k++) { A.inThr = 1; A.inBrk = 0; A.inSteer = 0; Math.random = seeded(5000 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; race.step(DT); A.x < X0 && (pen = Math.max(pen, carPen(A, w))); maxX = Math.max(maxX, A.x + A.m.len / 2); }
  check('…and only for that car: another car hits the same body at once', maxX < X0 - 0.15 + 0.02 && maxX > X0 - 0.15 - 0.5 && pen <= 0.02 && carPen(P, w) > 0, `the other car's nose came to ${f2(maxX - (X0 - 0.15))} m from the face, the car under it still in by ${f2(carPen(P, w))} m`);
}

// 5. bit for bit: 12 cars drive the path for 20 s, once with no wall at all (track.wall2 answers false), once with 2000 bodies around
// where they drove (none nearer than 5 m to any car's way: the rivals leave the road by up to ~20 m on the parking lot) — every car's
// place, heading and speeds equal at every step, the whole state every second
const hwAt = (i) => { const u = i / (T.N - 1); for (const z of DEF.zones) if (u >= z.from && u <= z.to) return z.hw; return 9; };
function scatter(count, seed, way) {
  const rnd = seeded(seed), list = [];
  while (list.length < count) {
    const x = F[0] + 6 + rnd() * (F[1] - F[0] - 12), z = F[2] + 6 + rnd() * (F[3] - F[2] - 12); let ok = true, near = false;
    for (let i = 0; i < way.length && ok; i += 2) { const d = Math.hypot(x - way[i], z - way[i + 1]); if (d < 12.5) ok = false; else if (d < 45) near = true; }   // (12.5 m: 5 m, the car's and the body's own size)
    if (!ok || (!near && rnd() < 0.8)) continue;
    const kind = rnd();
    list.push(kind < 0.4 ? B.post(x, z, 0.15 + rnd() * 0.5) : kind < 0.7 ? B.car(x, z, rnd() * 6.28) : B.box(x, z, 0.5 + rnd() * 4, 0.1 + rnd() * 2, rnd() * 6.28));
  }
  return list;
}
function run(bodies, steps, each) {
  const r = drive('kaze', 11, { playerGrid: 12 });
  for (const b of B.list().slice()) B.remove(b);   // (the stand-in part's own two)
  if (bodies) for (const b of bodies) B.add(b); else r.track.wall2 = () => false;
  const t = [], q = (bodies ? r.track.wall2 : null); let calls = 0, hits = 0;
  if (bodies) r.track.wall2 = (x, z, y, o) => { calls++; const h = q(x, z, y, o); if (h) hits++; return h; };
  let ms = 0;
  for (let k = 1; k <= steps; k++) {
    Math.random = seeded(1000 + k); C.aiControl(r.player, r, DT);
    const t0 = process.hrtime.bigint(); r.step(DT); ms += Number(process.hrtime.bigint() - t0) / 1e6;
    each(r, k);
  }
  return { ms: ms / steps, calls, hits, race: r };
}
{
  const STEPS = 2400, ref = [], sums = [], way = [];
  const A = run(null, STEPS, (r, k) => { for (const c of r.cars) { ref.push(c.x, c.z, c.h, c.vx, c.vz, c.w); if (k % 12 === 0) way.push(c.x, c.z); } if (k % 120 === 0) sums.push(raceState(r)); });
  const bodies = scatter(2000, 77, way);
  let i = 0, diff = 0, first = -1, s = 0, sdiff = 0;
  const Bn = run(bodies, STEPS, (r, k) => { for (const c of r.cars) for (const v of [c.x, c.z, c.h, c.vx, c.vz, c.w]) { if (!Object.is(v, ref[i++])) { diff++; if (first < 0) first = k; } } if (k % 120 === 0 && raceState(r) !== sums[s++]) sdiff++; });
  const far = Math.max(...Bn.race.cars.map(c => c.dist || 0));
  check('bit for bit: 12 cars for 20 s with 2000 bodies around their ways = with no bodies (x, z, h, vx, vz, w every step, the whole state every second)', diff === 0 && sdiff === 0 && i === ref.length && Bn.hits === 0 && Bn.calls >= STEPS * 12 * 4 && far > 150, `${i} values, ${diff} differ${first >= 0 ? ' (first at step ' + first + ')' : ''}; ${Bn.calls} wall questions, ${Bn.hits} hits; the leader ${Math.round(far)} m`);
  // the step's time (a second, timed pass each: the first warms the code up)
  const A2 = run(null, STEPS, () => {}), B2 = run(bodies, STEPS, () => {});
  stats.step = { none: Math.min(A.ms, A2.ms), bodies: Math.min(Bn.ms, B2.ms) };
  check('the step\'s time with 2000 bodies in the grid: as with none (12 cars; at most +25 % and 0.05 ms)', stats.step.bodies <= stats.step.none * 1.25 + 0.05, `${f3(stats.step.none)} ms a step with no wall, ${f3(stats.step.bodies)} ms with 2000 bodies`);
  // one question: at random points of the world, and the four corners of a car standing 5 cm from a wall among the 2000 bodies
  const r = B2.race, w2 = B.wall, rnd = seeded(5), N = 400000, xs = new Float64Array(N), zs = new Float64Array(N);
  for (let k = 0; k < N; k++) { xs[k] = F[0] + rnd() * (F[1] - F[0]); zs[k] = F[2] + rnd() * (F[3] - F[2]); }
  let h = 0, t0 = process.hrtime.bigint(); for (let k = 0; k < N; k++) if (w2(xs[k], zs[k], 0, out)) h++; const nsPt = Number(process.hrtime.bigint() - t0) / N;
  const all = B.list(); let lin = 0; t0 = process.hrtime.bigint();
  for (let k = 0; k < 4000; k++) { const x = xs[k], z = zs[k]; for (const b of all) { const dx = x - b.x, dz = z - b.z; if (b.r != null ? dx * dx + dz * dz < b.r * b.r : Math.abs(dx * Math.cos(b.a) + dz * Math.sin(b.a)) < b.hx && Math.abs(-dx * Math.sin(b.a) + dz * Math.cos(b.a)) < b.hz) { lin++; break; } } }
  const nsLin = Number(process.hrtime.bigint() - t0) / 4000;
  const c = r.cars[3], wall = B.add(B.box(c.x + Math.cos(c.h) * (c.m.len / 2 + 1.05), c.z + Math.sin(c.h) * (c.m.len / 2 + 1.05), 1, 6, c.h));
  for (let m = 0; m < 6; m++) B.add(B.post(c.x - Math.sin(c.h) * (c.m.wid / 2 + 0.5 + m * 0.2) + Math.cos(c.h) * (m - 3), c.z + Math.cos(c.h) * (c.m.wid / 2 + 0.5 + m * 0.2) + Math.sin(c.h) * (m - 3), 0.2));
  const cs = c.corners, ch = Math.cos(c.h), sh = Math.sin(c.h); let hc = 0; t0 = process.hrtime.bigint();
  for (let k = 0; k < 200000; k++) { const q = cs[k & 3]; if (w2(c.x + (q[0] * ch - q[1] * sh), c.z + (q[0] * sh + q[1] * ch), 0, out)) hc++; }
  const nsCar = Number(process.hrtime.bigint() - t0) / 200000;
  stats.ns = { point: nsPt, linear: nsLin, car: nsCar };
  check('one question to the grid: far below a pass over all 2000 bodies; a car\'s corner beside 7 bodies under 2 µs', nsPt < nsLin / 10 && nsCar < 2000 && hc === 0, `${Math.round(nsPt)} ns a point (${h} of ${N} in a body), ${Math.round(nsLin)} ns for a pass over the list, ${Math.round(nsCar)} ns a corner of a car beside a wall and 6 posts`);
}

// 6. a rival (aiControl) against a wall beside the road: it does not stay there
{
  const r = drive('kaze', 3, { playerGrid: 4 }), T2 = r.track; for (const b of B.list().slice()) B.remove(b); let rescues = 0; const resc = r.rescue.bind(r); r.rescue = (c) => { rescues++; return resc(c); };
  for (let k = 0; k < 600; k++) { Math.random = seeded(1000 + k); C.aiControl(r.player, r, DT); r.step(DT); }
  const c = r.cars.find(x => !x.isPlayer), i0 = T2.idx(700), hw = hwAt(i0), pts = [];
  for (let i = i0 - 20; i <= i0 + 40; i += 2) pts.push([T2.px[i] + T2.nx[i] * (hw + 0.4), T2.pz[i] + T2.nz[i] * (hw + 0.4)]);
  const fence = B.fence(pts, 0.3); for (const b of fence) B.add(b);
  // nose to the fence at 60°, touching it, standing
  const h = T2.hd[i0] + Math.atan2(T2.nz[i0] * Math.cos(T2.hd[i0]) - T2.nx[i0] * Math.sin(T2.hd[i0]), 1e-9) * (60 / 90), d = hw + 0.25 - c.m.len / 2 * Math.sin(60 * RAD) - c.m.wid / 2 * Math.cos(60 * RAD) - 0.02;
  c.place(T2.px[i0] + T2.nx[i0] * d, T2.pz[i0] + T2.nz[i0] * d, h); c.vx = c.vz = c.w = 0;
  const x0 = c.x, z0 = c.z; let pen = 0, tFree = -1;
  for (let k = 0; k < 1800; k++) { Math.random = seeded(3000 + k); C.aiControl(r.player, r, DT); r.step(DT); for (const b of fence) pen = Math.max(pen, carPen(c, b)); if (tFree < 0 && Math.hypot(c.x - x0, c.z - z0) > 25) tFree = (k + 1) * DT; }
  stats.ai = { t: tFree, rescues, pen };
  check('a rival nose to a fence beside the road (60°, standing): on its way again within 15 s, not through the fence', tFree > 0 && pen < 0.08 && finite(c), `25 m away after ${tFree > 0 ? f2(tFree) + ' s' : 'never'}, ${rescues} put back by the race (Race.rescue), deepest ${f3(pen)} m`);
  for (const b of fence) B.remove(b);
  // the road fenced on both sides, 1 m inside its edge, over 500 m of the circuit: the rivals drive through it
  const fl = [], fr = [], a0 = T2.idx(420), a1 = T2.idx(920);
  for (let i = a0; i <= a1; i += 2) { const w = hwAt(i) - 1; fl.push([T2.px[i] + T2.nx[i] * w, T2.pz[i] + T2.nz[i] * w]); fr.push([T2.px[i] - T2.nx[i] * w, T2.pz[i] - T2.nz[i] * w]); }
  const both = B.fence(fl, 0.3).concat(B.fence(fr, 0.3)); for (const b of both) B.add(b);
  const ai = r.cars.filter(x => !x.isPlayer); rescues = 0; pen = 0;
  ai.forEach((x, k) => { const i = T2.idx(440 + k * 12); x.place(T2.px[i], T2.pz[i], T2.hd[i]); x.vx = Math.cos(T2.hd[i]) * 10; x.vz = Math.sin(T2.hd[i]) * 10; x.w = 0; });
  const s0 = ai.map((x, k) => 440 + k * 12); let touched = 0;
  for (let k = 0; k < 2400; k++) { Math.random = seeded(6000 + k); C.aiControl(r.player, r, DT); r.step(DT); for (const x of ai) { if (x.hitWall > 0) touched++; for (const b of B.near(x.x, x.z, 6)) pen = Math.max(pen, carPen(x, b)); } }
  const way = ai.map((x, k) => x.q.s - s0[k]);
  stats.lane = { way: Math.min(...way), rescues, pen };
  check('rivals in a fenced road (1 m inside its edge, 500 m, 232 spans a side): 20 s on, none stays, none through', Math.min(...way) > 200 && pen < 0.08 && ai.every(finite), `their way ${way.map(Math.round).join(', ')} m, ${rescues} put back, deepest ${f3(pen)} m`);
  for (const b of both) B.remove(b);
}

// 6b. the player's car held between bodies (T.step: Sola's step hook, the game calls Sola.step after every physics step). The car
//     that stands on the pedals with no room ahead and behind is put onto the middle of the path's lane within 3 s; a car off the
//     pedals, or leaning on one wall, is left where it is
{
  const r = drive('kaze', 0), P = r.player, K = r.track; for (const b of B.list().slice()) B.remove(b);
  const hl = P.m.len / 2, hw = P.m.wid / 2, val = (f, t) => typeof f === 'function' ? f(t) : f;
  // `sec` seconds on the pedals, Sola.step after every step; it ends when the car is put back: → the time of that (-1: never)
  const go = (sec, thr, brk, st) => {
    const n0 = B.saved();
    for (let k = 1; k <= Math.round(sec / DT); k++) {
      step(r, val(thr, k * DT), val(brk, k * DT), st || 0); const d0 = P.dist, s0 = P.q.s, x0 = P.x, z0 = P.z;
      S.step(DT, P); if (B.saved() > n0) return { t: k * DT, d0, s0, x0, z0 };
    }
    return { t: -1 };
  };
  const put = (x, z, h) => { P.place(x, z, h); P.steer = 0; go(1, 0, 0); P.place(x, z, h); P.steer = 0; };   // (a second off the pedals: a new count)
  const lane = () => { let off = Infinity, at = -1; for (let i = 0; i < K.N; i++) for (const d of [0, 1.65]) { const e = Math.hypot(P.x - K.px[i] - K.nx[i] * d, P.z - K.pz[i] - K.nz[i] * d); if (e < off) { off = e; at = i; } } return { off, at, turn: Math.abs(Math.atan2(Math.sin(P.h - K.hd[at]), Math.cos(P.h - K.hd[at]))) }; };
  const clear = (list) => list.every(b => carPen(P, b) === 0);
  const front = B.box(X0 + hl + 0.2 + 0.5, Z0, 0.5, 6, 0), rear = B.box(X0 - hl - 0.2 - 0.5, Z0, 0.5, 6, 0);   // (two walls across, 0.2 m of room ahead of the car and behind it)
  B.add(front); B.add(rear);

  // (a) held, on the throttle
  put(X0, Z0, 0); const cp0 = P.cp, lap0 = P.lap, dmg0 = JSON.stringify(P.dmg || null);
  const A = go(4, 1, 0), L = lane(), st = S.ctx.state.telesa;
  check('held between two walls (0.2 m of room ahead and behind), on the throttle: put onto the middle of the path\'s lane within 3 s, along the path, standing, clear of every body', A.t >= 2 && A.t <= 3 && B.saved() === 1 && L.off < 1e-9 && L.turn < 1e-9 && P.vx === 0 && P.vz === 0 && P.w === 0 && clear([front, rear]) && finite(P),
    `after ${f2(A.t)} s; ${f2(Math.hypot(P.x - A.x0, P.z - A.z0))} m from where it was held, ${L.off.toExponential(1)} m off the lane, turned ${L.turn.toExponential(1)} rad from the path`);
  check('no penalty: the drive goes on, no checkpoint, lap or damage changed, the way run follows the car\'s place; the count for a notice in ctx.state.telesa', !P.finished && !P.locked && r.state === 'racing' && P.cp === cp0 && P.lap === lap0 && JSON.stringify(P.dmg || null) === dmg0 && Math.abs((P.dist - A.d0) - (P.q.s - A.s0)) < 1e-6 && !!st && st.reseni === 1 && st.t === r.time,
    `way run ${f2(A.d0)} → ${f2(P.dist)} m (the path ${f2(A.s0)} → ${f2(P.q.s)} m)`);
  const x1 = P.x, z1 = P.z, h1 = P.h, D = go(2, 1, 0), way1 = Math.hypot(P.x - x1, P.z - z1);
  check('and drives on from there (2 s of throttle), not put back again', D.t < 0 && way1 > 5 && B.saved() === 1, `${f2(way1)} m`);

  // (b) held, the throttle and the reverse in turn (0.7 s each)
  put(X0, Z0, 0);
  const A2 = go(5, (t) => Math.floor(t / 0.7) % 2 ? 0 : 1, (t) => Math.floor(t / 0.7) % 2 ? 1 : 0), L2 = lane();
  check('the same, the throttle and the reverse in turn: put back within 3 s', A2.t >= 2 && A2.t <= 3 && B.saved() === 2 && L2.off < 1e-9 && L2.turn < 1e-9, `after ${f2(A2.t)} s`);

  // (c) never off the pedals: the same place for 6 s, and at a wall
  put(X0, Z0, 0); let x0 = P.x, z0 = P.z;
  const N1 = go(6, 0, 0), still1 = Math.hypot(P.x - x0, P.z - z0);
  check('between the same two walls off the pedals for 6 s (parked, waiting): left where it is', N1.t < 0 && B.saved() === 2 && still1 < 0.01, `moved ${f3(still1)} m`);
  B.remove(rear);
  put(X0 + 0.18, Z0, 0); x0 = P.x; z0 = P.z;   // (the nose 0.02 m from the wall)
  const N2 = go(6, 0, 0), still2 = Math.hypot(P.x - x0, P.z - z0);
  check('standing with the nose at a wall, off the pedals for 6 s: not moved', N2.t < 0 && B.saved() === 2 && still2 < 0.01, `moved ${f3(still2)} m`);

  // (d) an ordinary lean on one wall: on the throttle for 6 s, at 45° too; then it backs away by itself
  const N3 = go(6, 1, 0), lean = Math.hypot(P.x - x0, P.z - z0);
  put(X0 - 1, Z0, 45 * RAD); const N4 = go(6, 1, 0, 0), in4 = carPen(P, front);
  const xb = P.x, zb = P.z, N5 = go(3, 0, 1), back = Math.hypot(P.x - xb, P.z - zb);
  check('leaning on one wall, on the throttle for 6 s (head on, at 45°): never put back; the reverse gets it away', N3.t < 0 && N4.t < 0 && N5.t < 0 && B.saved() === 2 && lean < 0.5 && in4 < 0.05 && back > 3, `head on it stays within ${f2(lean)} m; 45°: ${f3(in4)} m in the wall; ${f2(back)} m back in 3 s`);

  // (e) a parking place: a wall ahead, a parked car 0.25 m from each side — room behind
  const side = [B.car(X0, Z0 + hw + 0.25 + 0.9, 0), B.car(X0, Z0 - hw - 0.25 - 0.9, 0)]; for (const b of side) B.add(b);
  put(X0 + 0.1, Z0, 0); x0 = P.x; z0 = P.z;
  const N6 = go(4, 0, 0), still6 = Math.hypot(P.x - x0, P.z - z0), N7 = go(6, 1, 0), lean7 = Math.hypot(P.x - x0, P.z - z0);
  check('in a parking place (a wall 0.1 m ahead, parked cars 0.25 m from both sides): standing 4 s, then on the throttle 6 s — never put back', N6.t < 0 && N7.t < 0 && B.saved() === 2 && still6 < 0.01 && lean7 < 0.5, `standing: moved ${f3(still6)} m; on the throttle: within ${f2(lean7)} m`);
  for (const b of side) B.remove(b);

  // (f) held, but the car is locked (the countdown on the grid): not put back
  B.add(rear); put(X0, Z0, 0); P.locked = true;
  const N8 = go(4, 1, 0); P.locked = false;
  check('held, the car locked (the countdown): not put back', N8.t < 0 && B.saved() === 2);

  // (g) the place on the lane is taken by another car: the next clear one
  put(X0, Z0, 0); const A3 = go(4, 1, 0);
  const ghost = { x: P.x, z: P.z, h: P.h, len: 4.3, wid: 1.8 }, had = S.ctx.parts.ulicna;   // (a car of the street race's traffic, T11 del.promet(), where the player's would be put)
  S.ctx.parts.ulicna = { promet: () => [ghost] };
  put(X0, Z0, 0); const A4 = go(4, 1, 0), L4 = lane(), apart = Math.hypot(P.x - ghost.x, P.z - ghost.z);
  if (had) S.ctx.parts.ulicna = had; else delete S.ctx.parts.ulicna;
  check('a car of the traffic stands on that place of the lane: put onto the next clear one (6 m apart at least)', A3.t > 0 && A4.t > 0 && A4.t <= 3 && B.saved() === 4 && apart >= 6 && apart < 12 && L4.off < 1e-9 && L4.turn < 1e-9, `${f2(apart)} m from it`);
  stats.held = { t: A.t, turns: A2.t, way: Math.hypot(A.x0 - x1, A.z0 - z1) };
  B.remove(front); B.remove(rear);

  // (h) in the town (two-way streets): onto the middle of the right-hand lane, 1.65 m right of the path's middle
  const zt = S.DEF.zones.find(z => z.id === 'mesto'), it = K.idx((zt.from + zt.to) / 2 * K.len), ht = K.hd[it], cx = Math.cos(ht), cz = Math.sin(ht);
  const town = [1, -1].map(e => B.box(K.px[it] + e * cx * (hl + 0.7), K.pz[it] + e * cz * (hl + 0.7), 0.5, 6, ht)); for (const b of town) B.add(b);
  put(K.px[it], K.pz[it], ht); const A5 = go(4, 1, 0), j = K.idx(P.q.s);
  const right = (P.x - K.px[j]) * K.nx[j] + (P.z - K.pz[j]) * K.nz[j], along = Math.abs(Math.atan2(Math.sin(P.h - K.hd[j]), Math.cos(P.h - K.hd[j])));
  check('held in the town: put onto the middle of the right-hand lane (1.65 m right of the path\'s middle), along the street, clear of both walls', A5.t >= 2 && A5.t <= 3 && B.saved() === 5 && S.zone(P.q.s, K).id === 'mesto' && Math.abs(right - 1.65) < 1e-6 && along < 1e-6 && clear(town),
    `after ${f2(A5.t)} s; ${f3(right)} m right of the middle, ${f2(Math.hypot(P.x - K.px[it], P.z - K.pz[it]))} m from where it was held`);
  for (const b of town) B.remove(b);
}

// 7. a new drive starts empty; stop empties
{
  const r = drive('kaze', 0);
  check('a new drive: only the parts\' own bodies again; stop: none', B.list().length === 2 && B.at(0.2, 0.1) === own[0]);
  S.stop();
  check('stop: no bodies, no wall', B.list().length === 0 && B.at(0.2, 0.1) === null && B.wall(0.2, 0.1, 0, out) === false && !!r);
  S.drop();
}

// 8. Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds, no free map`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

Math.random = random0;
console.log('numbers: ' + JSON.stringify(stats, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v));
console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
