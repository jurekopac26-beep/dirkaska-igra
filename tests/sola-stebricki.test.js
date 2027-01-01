// Šola vožnje · stebrički in števec (T8, js/sola/stebricki.js), no browser, in the simulation (Core.Race on the hidden track 'sola'):
// the 53 posts, barrels and blocks stand on the paved ground, clear of the solid bodies and of the path's middle; each of them, hit
// from eight sides at 3 to 100 m/s (the car moved by hand) and by a driven car (the real physics), falls and is counted exactly once,
// a near miss leaves it standing; another car's hit is not the player's; a drive with the part is bit for bit the drive without it
// (touching nothing, and through a row of posts: nothing stops or slows the car); a new drive (Ponovi) and stop stand them up again;
// the counter in ctx.state.stebricki; the flight ends lying ahead of the car; no dark colour; Jezero and Toskana.
//   node tests/sola-stebricki.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const { DT, seeded, makeRace, raceState } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const f2 = (v) => (+v).toFixed(2);

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C; global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
global.Sola = S;
for (const f of ['vozila', 'svet-parkirisce', 'svet-steza', 'svet-mesto', 'svet-okolje', 'telesa', 'vodenje']) require(path.join(ROOT, 'js', 'sola', f + '.js'));
const St = require(path.join(ROOT, 'js', 'sola', 'stebricki.js'));
const B = global.SolaTelesa;
const random0 = Math.random;
const VSEH = 53;

S.init({ start() {}, act() {}, msg() {} });
check('the part: registered with Sola as stebricki, the global SolaStebricki', S.ctx.parts.stebricki === St && global.SolaStebricki === St && typeof St.step === 'function' && typeof St.world === 'function');
check('no world without three.js (node): world() gives nothing and does not throw', St.world({}, null, { T: null }, S.ctx) === null);
S.go(PROGA);

let O = [], T = null;
function drive(numAI) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI: numAI || 0, playerGrid: (numAI || 0) + 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'kaze'), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts()));
  S.made(race); S.begin(race); S.ctx.parts.vozila.nastavi({ promet: false }); O = St.list(); T = race.track;   // (a new race has its own track: the part lays them out again)
  return race;
}
const state = () => S.ctx.state.stebricki;
const standing = () => St.list().filter(o => o.t0 == null).length;
// the car put somewhere by hand (no physics): the part sees it as the game's car after a step
const put = (P, x, z, h, v, dir) => { P.x = x; P.z = z; P.h = h; P.vx = Math.cos(dir == null ? h : dir) * v; P.vz = Math.sin(dir == null ? h : dir) * v; };
const part = (P) => S.step(DT, P);

// ---- 1. the places ----
let race = drive(0), P = race.player;
const HL = Math.abs(P.corners[0][0]), HW = Math.abs(P.corners[1][1]);
check('53 of them, the state for the HUD and the tasks: { zbiti: 0, vseh: 53 }', O.length === VSEH && St.VSEH === VSEH && state() && state().zbiti === 0 && state().vseh === VSEH, JSON.stringify(state()));
{ const k = [0, 0, 0, 0]; for (const o of O) k[o.k]++;
  check('moderate: mostly posts, a few barrels, three blocks; 17 on the parking lot, 20 on the circuit, 16 in the town', k[0] === 41 && k[1] === 9 && k[2] + k[3] === 3 &&
    O.filter(o => S.zone(o.s, T).id === 'parkirisce').length === 17 && O.filter(o => S.zone(o.s, T).id === 'steza').length === 20 && O.filter(o => S.zone(o.s, T).id === 'mesto').length === 16,
    k.join('/') + ' zones ' + ['parkirisce', 'steza', 'mesto'].map(z => O.filter(o => S.zone(o.s, T).id === z).length).join('/')); }
{ let unpaved = [], inBody = [], close = Infinity, mid = Infinity, fin = true;
  for (const o of O) {
    if (!Number.isFinite(o.x + o.y + o.z + o.h)) fin = false;
    if (!S.paved(o.x, o.z)) unpaved.push(o.i);
    if (B.at(o.x, o.z, o.r + 0.25)) inBody.push(o.i);
    for (const q of O) if (q.i > o.i) close = Math.min(close, Math.hypot(q.x - o.x, q.z - o.z));
    for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N, ax = T.px[i], az = T.pz[i], bx = T.px[j] - ax, bz = T.pz[j] - az;
      const t = Math.max(0, Math.min(1, ((o.x - ax) * bx + (o.z - az) * bz) / (bx * bx + bz * bz))); mid = Math.min(mid, Math.hypot(o.x - ax - bx * t, o.z - az - bz * t) - o.r); }
  }
  check('every one on the paved ground, finite, none in a solid body (SolaTelesa) or within 0.25 m of one', fin && !unpaved.length && !inBody.length, 'unpaved ' + unpaved.join(',') + ' in a body ' + inBody.join(','));
  { const off = O.filter(o => T.surf2(o.x, o.z, 0) !== 0).map(o => o.i + '@' + o.s + ':' + T.surf2(o.x, o.z, 0));   // (the worlds' own surface: the lot, the circuit, the town)
    check('all 53 on asphalt by the surface the car feels (surf 0; none on a kerb, grass or gravel)', typeof T.surf2 === 'function' && O.length === VSEH && !off.length, 'off the asphalt ' + off.join(',')); }
  { // the rivals of the circuit race along T.rl: every object of the circuit stands at least 1.5 m (centre) from that line
    const near = [];
    if (T.rl) for (const o of O) { if (S.zone(o.s, T).id !== 'steza') continue;
      let d = 1e9;
      for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N, ax = T.px[i] + T.nx[i] * T.rl[i], az = T.pz[i] + T.nz[i] * T.rl[i],
        bx = T.px[j] + T.nx[j] * T.rl[j] - ax, bz = T.pz[j] + T.nz[j] * T.rl[j] - az,
        u = Math.max(0, Math.min(1, ((o.x - ax) * bx + (o.z - az) * bz) / (bx * bx + bz * bz || 1)));
        d = Math.min(d, Math.hypot(o.x - ax - bx * u, o.z - az - bz * u)); }
      near.push({ s: o.s, d }); }
    const bad = near.filter(n => n.d < 1.5), min = near.reduce((m, n) => n.d < m.d ? n : m, { s: -1, d: 1e9 });
    check('every object on the circuit stands at least 1.5 m from the rivals\' line (T.rl)', !!T.rl && near.length === 20 && !bad.length,
      bad.length ? 'too near ' + bad.map(n => 's ' + n.s + ' ' + f2(n.d) + ' m').join(', ') : 'nearest s ' + min.s + ' ' + f2(min.d) + ' m'); }
  check('apart from each other (≥ 0.9 m) and off the middle of the path (edge ≥ 1.2 m: a car on the middle has 0.3 m to spare)', close >= 0.9 && mid >= 1.2 && mid - HW >= 0.3, 'closest pair ' + f2(close) + ' m, nearest edge to the path ' + f2(mid) + ' m, the car ' + f2(HW) + ' m to a side');
  const rings = [[12.8, 19, 5.2], [47.2, 12.2, 5.2], [81.1, 14.9, 5.2], [103.2, 33.3, 5.2], [110, 8.1, 5.2], [84.5, -42.8, 6.2]]; let ring = Infinity;   // the parking lot's rings (js/sola/do-cilja.js) and their radii
  for (const o of O) for (const r of rings) ring = Math.min(ring, Math.hypot(o.x - r[0], o.z - r[1]) - r[2]);
  check('none inside a ring on the parking lot (≥ 0.4 m outside it)', ring > 0.4, 'nearest ' + f2(ring) + ' m outside'); }
{ // the car moved along the middle of the whole path
  for (let s = 0; s < T.len; s += 0.4) { const i = Math.floor(s / T.ds) % T.N, j = (i + 1) % T.N, k = s / T.ds - Math.floor(s / T.ds);
    put(P, T.px[i] + (T.px[j] - T.px[i]) * k, T.pz[i] + (T.pz[j] - T.pz[i]) * k, Math.atan2(T.pz[j] - T.pz[i], T.px[j] - T.px[i]), 20); part(P); }
  check('a car on the middle of the path, the whole way round: none touched', standing() === VSEH && state().zbiti === 0 && St.zbiti() === 0, standing() + ' standing'); }

// ---- 2. every one of the 53 hit by hand from eight sides at four speeds: falls, counted exactly once; a near miss: stands ----
// (each shot on its own: all stood up first — St.made — since a pass at one may take a neighbour 1.4 m away with it; "exactly once":
//  the counter is at every moment the number of the fallen, and a fallen one driven over again is not knocked again)
{ const speeds = [3, 15, 40, 100], fails = []; let shots = 0, miss = 0, missBad = 0, far = 0, near = Infinity, alone = 0;
  const fallen = () => O.filter(q => q.t0 != null).length;
  race = drive(0); P = race.player;
  for (const v of speeds) for (let a = 0; a < 8; a++) for (const o of O) {
    const dir = o.h + a * Math.PI / 4 + 0.07, cx = Math.cos(dir), cz = Math.sin(dir), tag = '#' + o.i + ' v' + v + ' a' + a;
    St.made(race, S.ctx);
    if (state().zbiti !== 0 || fallen() !== 0) fails.push('not reset: ' + tag);
    // a near miss first: passing beside it, 5 cm clear of its edge (a block: clear of its length) — it must stand
    const clear = HW + (o.k >= 2 ? 0.27 + o.r : o.r) + 0.05, side = (a + o.i) % 2 ? 1 : -1;
    put(P, o.x - cx * 40, o.z - cz * 40, dir, 0); part(P);   // (40 m away: a jump, not a drive)
    for (let d = -6; d <= 6; d += v * DT) { put(P, o.x + cx * d - cz * clear * side, o.z + cz * d + cx * clear * side, dir, v); part(P); }
    miss++; if (o.t0 != null) missBad++;
    if (St.zbiti() !== fallen()) fails.push('count after the miss: ' + tag);
    // the hit: straight at it (a little off the car's middle), from 6 m before to 6 m after
    St.made(race, S.ctx); put(P, o.x - cx * 40, o.z - cz * 40, dir, 0); part(P);
    const off = ((o.i * 7 + a * 3) % 9 - 4) / 4 * (HW - 0.05);
    for (let d = -6 - HL; d <= 6 + HL; d += v * DT) { put(P, o.x + cx * d - cz * off, o.z + cz * d + cx * off, dir, v); part(P); }
    shots++;
    if (o.t0 == null || o.by !== 'igralec') { fails.push('stands: ' + tag); continue; }
    const t0 = o.t0, p = St.pose(o.i, o.t0 + o.dur + 0.01), land = Math.hypot(p.x - o.x, p.z - o.z), ahead = (p.x - o.x) * cx + (p.z - o.z) * cz;
    if (!(land >= 0.3 && land <= 7 && ahead > 0 && p.rest && Number.isFinite(p.x + p.y + p.z + p.tilt + p.yaw))) fails.push('flight: ' + tag + ' land ' + f2(land) + ' ahead ' + f2(ahead));
    far = Math.max(far, land); near = Math.min(near, land);
    const once = fallen(); if (St.zbiti() !== once || state().zbiti !== once || state().vseh !== VSEH) fails.push('count: ' + tag + ' ' + St.zbiti() + ' of ' + once + ' fallen');
    if (once === 1) alone++;
    // over the same line again, back: nothing new falls, nothing is counted again
    for (let d = 6 + HL; d >= -6 - HL; d -= v * DT) { put(P, o.x + cx * d - cz * off, o.z + cz * d + cx * off, dir + Math.PI, v); part(P); }
    if (St.zbiti() !== once || fallen() !== once || o.t0 !== t0) fails.push('twice: ' + tag + ' ' + St.zbiti() + ' after ' + once);
  }
  check('each of the 53 hit from 8 sides at 3, 15, 40 and 100 m/s (' + shots + ' hits): falls, is the player\'s, counted exactly once, lands ahead of the car', !fails.length && shots === VSEH * 8 * 4 && alone > shots / 2,
    fails.slice(0, 6).join('; ') + ' landing ' + f2(near) + '–' + f2(far) + ' m; ' + alone + ' hits took it alone');
  check('a near miss (5 cm clear of its edge, ' + miss + ' passes): it stands', missBad === 0 && miss === shots, missBad + ' fell'); }

// ---- 3. the flight ----
{ race = drive(0); P = race.player;
  const hit = (o, v) => { const d0 = o.h; for (let d = -6; d <= 1; d += v * DT) { put(P, o.x + Math.cos(d0) * d, o.z + Math.sin(d0) * d, d0, v); part(P); if (o.t0 != null) break; } };
  const post = O.find(o => o.k === 0), post2 = O.filter(o => o.k === 0)[20], barrel = O.find(o => o.k === 1), block = O.find(o => o.k === 2);
  hit(post, 6); const t0 = post.t0, a = St.pose(post.i, t0), m = St.pose(post.i, t0 + post.dur * 0.5), e = St.pose(post.i, t0 + post.dur + 5);
  check('a post: starts where it stood, hops, ends lying on its side (tipped ≈ 96°, lifted by its radius) and stays there', Math.hypot(a.x - post.x, a.z - post.z) < 1e-9 && a.tilt === 0 && m.y > e.y && m.tilt > 0.5 &&
    Math.abs(e.tilt - 95.7 * Math.PI / 180) < 1e-6 && Math.abs(e.y - post.y - 0.19) < 1e-6 && e.rest && !m.rest, 'mid y ' + f2(m.y) + ' end y ' + f2(e.y) + ' tilt ' + f2(e.tilt));
  hit(post2, 60); const e2 = St.pose(post2.i, post2.t0 + 9);
  check('the faster the car, the farther it lands (6 m/s → 60 m/s), never more than 7 m', Math.hypot(e2.x - post2.x, e2.z - post2.z) > Math.hypot(e.x - post.x, e.z - post.z) + 1 && Math.hypot(e2.x - post2.x, e2.z - post2.z) <= 7,
    f2(Math.hypot(e.x - post.x, e.z - post.z)) + ' → ' + f2(Math.hypot(e2.x - post2.x, e2.z - post2.z)) + ' m');
  hit(barrel, 20); hit(block, 20); const eb = St.pose(barrel.i, barrel.t0 + 9), ek = St.pose(block.i, block.t0 + 9), mk = St.pose(block.i, block.t0 + block.dur / 2);
  check('a barrel lies on its side; a block slides and turns, it does not tip or fly', Math.abs(eb.tilt - 92.4 * Math.PI / 180) < 1e-6 && Math.abs(eb.y - barrel.y - 0.34) < 1e-6 && ek.tilt === 0 && Math.abs(ek.y - block.y) < 1e-9 && mk.y - block.y <= 0.12 + 1e-9 &&
    Math.hypot(ek.x - block.x, ek.z - block.z) > 0.3, 'block slid ' + f2(Math.hypot(ek.x - block.x, ek.z - block.z)) + ' m');
  check('the counter after four hits: 4 of 53, a number that only grows', state().zbiti === 4 && state().vseh === VSEH && standing() === VSEH - 4, JSON.stringify(state())); }

// ---- 4. another car's hit: it falls, but it is not the player's ----
{ race = drive(1); P = race.player; const ai = race.cars.find(c => c !== P), o = O[5], dir = o.h + 1;
  for (let d = -5; d <= 5; d += 0.1) { put(ai, o.x + Math.cos(dir) * d, o.z + Math.sin(dir) * d, dir, 12); part(P); }
  check('a rival knocks a post over: it falls, the player\'s counter stays at 0', !!ai && o.t0 != null && o.by === 'drugi' && state().zbiti === 0 && St.zbiti() === 0 && standing() === VSEH - O.filter(q => q.by === 'drugi').length && standing() < VSEH, JSON.stringify(state())); }

// ---- 5. the real physics: a driven car through each of the 53 — it falls, counted once; the car is not stopped ----
let K = 0;
const step = (r, thr, brk, steer, withPart) => { const p = r.player; Math.random = seeded(1000 + (K++)); p.inThr = thr; p.inBrk = brk; p.inSteer = steer || 0; p.inHand = 0; r.step(DT); if (withPart !== false) S.step(DT, p); };
const at = (s, lat) => { const f = s / T.ds, i = ((Math.floor(f) % T.N) + T.N) % T.N, j = (i + 1) % T.N, k = f - Math.floor(f);
  return [T.px[i] + (T.px[j] - T.px[i]) * k + (T.nx[i] + (T.nx[j] - T.nx[i]) * k) * lat, T.pz[i] + (T.pz[j] - T.pz[i]) * k + (T.nz[i] + (T.nz[j] - T.nz[i]) * k) * lat]; };
{ const fails = []; let slowest = Infinity;
  race = drive(0); P = race.player;
  for (const o of O) {
    const lat = St.PLAN[o.i][2], from = at(o.s - 7, Math.abs(lat) > 4 ? lat * 0.5 : lat * 0.8), dir = Math.atan2(o.z - from[1], o.x - from[0]), v = 8 + (o.i % 4) * 6, before = St.zbiti();
    P.place(from[0], from[1], dir); P.vx = Math.cos(dir) * v; P.vz = Math.sin(dir) * v; P.w = 0; P.steer = 0; S.step(DT, P);
    if (St.zbiti() !== before) fails.push('#' + o.i + ' hit at the start');
    let k = 0; for (; k < 240 && o.t0 == null; k++) step(race, 0.6, 0, 0);
    const vHit = Math.hypot(P.vx, P.vz);
    for (let q = 0; q < 60; q++) step(race, 0.6, 0, 0);
    if (o.t0 == null) fails.push('#' + o.i + ' stands (s ' + o.s + ', ' + f2(Math.hypot(P.x - o.x, P.z - o.z)) + ' m away)');
    else if (o.by !== 'igralec') fails.push('#' + o.i + ' not the player\'s');
    slowest = Math.min(slowest, vHit / v);
  }
  check('a driven car at each of the 53 (8 to 26 m/s, the real physics): it falls and is the player\'s', !fails.length, fails.slice(0, 6).join('; '));
  check('…the counter is the number fallen to the player; nothing fell twice', state().zbiti === St.zbiti() && St.zbiti() === O.filter(o => o.by === 'igralec').length && St.zbiti() >= VSEH && St.zbiti() <= VSEH, JSON.stringify(state()));
  check('…and the car keeps its speed through the hit (no stop)', slowest > 0.8, 'slowest ' + f2(slowest) + ' of the speed it came with'); }

// ---- 5b. the start is fair: the player (3.4 m beside the path on the grid) reaches the first ring without touching one ----
{ let r = drive(0), p = r.player; const gx = p.x, gz = p.z;
  for (let t = 0; t < 6; t += DT) { p.inThr = 1; p.inBrk = 0; p.inSteer = 0; r.step(DT); part(p); }
  const gas = St.zbiti(), far = Math.hypot(p.x - gx, p.z - gz);
  check('gas only from the grid, no steering, 6 s (' + f2(far) + ' m): none knocked over', gas === 0 && standing() === VSEH && far > 40, gas + ' knocked');
  r = drive(0); p = r.player; const sx = p.x, sz = p.z, L = Math.hypot(12.8 - sx, 19 - sz); let least = Infinity;
  for (let d = 0; d < L; d += 0.4) { put(p, sx + (12.8 - sx) * d / L, sz + (19 - sz) * d / L, Math.atan2(19 - sz, 12.8 - sx), 15); part(p);
    for (let k = 0; k < 4; k++) least = Math.min(least, Math.hypot(O[k].x - p.x, O[k].z - p.z) - O[k].r - HW); }
  check('straight from the grid to the first ring (the first task): none touched, a metre to spare on either side', St.zbiti() === 0 && standing() === VSEH && least >= 1, 'nearest ' + f2(least) + ' m from the car\'s side'); }

// ---- 6. bit for bit: the drive with the part is the drive without it ----
function run(withPart, script) {
  K = 0; const r = drive(0), p = r.player; let digest = '';
  const made = St.made, stp = St.step;
  if (!withPart) { St.step = () => {}; }
  try { script(r, p, (s) => { digest += s; }); } finally { St.made = made; St.step = stp; }
  return { digest, zbiti: withPart ? St.zbiti() : 0, state: raceState(r) };
}
{ // (a) from the start, touching nothing: 12 s of throttle, a lift and steering both ways
  const free = (r, p, add) => { for (let k = 0; k < 12 * 120; k++) { step(r, k < 500 ? 0.5 : 0.25, k > 1300 ? 0.6 : 0, Math.sin(k / 170) * 0.25); if (k % 60 === 0) add(raceState(r)); } };
  const A = run(true, free), down = VSEH - standing(), Bn = run(false, free);
  check('a car that touches none drives bit for bit as without the part (12 s from the start, the state every 0.5 s)', A.digest === Bn.digest && A.state === Bn.state && A.digest.length > 2000 && down === 0 && A.zbiti === 0, 'knocked ' + down + ', digest ' + A.digest.length);
  // (b) through two of the row of four on the circuit (s 366 and 375): put on their line 10 m before the first, driven on
  const row = (r, p, add) => { const o = O.find(q => q.s === 366), o2 = O.find(q => q.s === 375), dir = Math.atan2(o2.z - o.z, o2.x - o.x);
    p.place(o.x - Math.cos(dir) * 10, o.z - Math.sin(dir) * 10, dir); p.vx = Math.cos(dir) * 22; p.vz = Math.sin(dir) * 22; p.w = 0; p.steer = 0;
    for (let k = 0; k < 360; k++) { step(r, 0.7, 0, 0); if (k % 20 === 0) add(raceState(r)); } };
  const A2 = run(true, row), down2 = VSEH - standing(), B2 = run(false, row);
  check('…and a car that knocks posts over as well: nothing stops, slows or turns it (through the circuit\'s row, 3 s)', A2.digest === B2.digest && A2.state === B2.state && down2 >= 2 && A2.zbiti === down2, 'knocked ' + down2); }

// ---- 7. Ponovi (a new race on the same world), stop ----
{ race = drive(0); P = race.player;
  for (const o of O.slice(0, 9)) { put(P, o.x - Math.cos(o.h) * 30, o.z - Math.sin(o.h) * 30, o.h, 0); part(P); for (let d = -5; d <= 5; d += 0.1) { put(P, o.x + Math.cos(o.h) * d, o.z + Math.sin(o.h) * d, o.h, 12); part(P); } }
  const was = state().zbiti, lay = O.filter(o => o.t0 != null).length;
  race = drive(0); P = race.player;   // game.js on Ponovi: a new Core.Race, Sola.made(race) again; the world is not built again
  check('Ponovi: 9 knocked, then a new drive — all 53 stand where they stood, the counter is 0', was === 9 && lay === 9 && standing() === VSEH && state().zbiti === 0 && state().vseh === VSEH && St.zbiti() === 0 &&
    O.every(o => { const p = St.pose(o.i); return p.x === o.x && p.z === o.z && p.tilt === 0 && p.rest; }), 'before ' + was + '/' + lay + ', after ' + JSON.stringify(state()));
  { const o = O[0]; for (let d = -5; d <= 5; d += 0.1) { put(P, o.x + Math.cos(o.h) * d, o.z + Math.sin(o.h) * d, o.h, 12); part(P); } }
  check('…and they can be knocked over again in the new drive', state().zbiti === 1 && O[0].t0 != null);
  S.stop();
  check('stop: all stand, the counter is 0', standing() === VSEH && St.zbiti() === 0);
  S.drop(); }

// ---- 8. the colours: nothing black or very dark; no texts ----
{ const src = fs.readFileSync(path.join(ROOT, 'js', 'sola', 'stebricki.js'), 'utf8'), cols = [...src.matchAll(/0x([0-9a-fA-F]{6})\b/g)].map(m => parseInt(m[1], 16));
  const luma = (c) => (0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255, dark = cols.filter(c => luma(c) < 0.3);
  check('colours: ' + cols.length + ' in the file, none black or very dark; no canvas text', cols.length >= 4 && !dark.length && !/fillText|CanvasTexture/.test(src), dark.map(c => c.toString(16)).join(',')); }

// ---- 9. Jezero and Toskana ----
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds, no free map`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

Math.random = random0;
console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
