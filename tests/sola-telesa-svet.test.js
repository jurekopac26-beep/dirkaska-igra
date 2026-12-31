// Šola vožnje · trdna telesa proti PRAVEMU svetu (T7b, js/sola/telesa.js), no browser, in the simulation (Core.Race on the hidden track
// 'sola'). Every part of the school that index.html loads (js/sola/*.js) is loaded here in the same order; the parts of the world (those
// that list bodies, or answer wall / surf / ground / bank) stay in the drive, so a later part (the circuit, ...) and every body it lists is
// covered with no change here. Checked:
//   · the bodies of all parts are in the grid of js/sola/telesa.js and nobody else answers for them (no double handling); a body wholly
//     more than OUT (5 m) outside the map (track.free) is left out of the grid (the scenery beyond the map: the rim turns the car back
//     4 m inside the map, no car gets there) and counted;
//   · the path and the starting grid are free of bodies (the zone's half width 5 / 10 / 8.8 m; the town's kerb-side parked cars are the
//     one kind allowed inside it, none nearer than 6 m to the path);
//   · the player's car shot at the bodies (every kind from eight sides at 10 to 100 m/s, sideways and backwards; every body beside the
//     path from eight sides; through the gap between every post or tree's trunk and the parked car next to it and past the post on both
//     sides; every other body from two): never through a body, never left in one, in ONE body after a step no deeper than the slip of
//     that step, never held by ONE body. Between two bodies (a post and a house wall, a parked car and the fence, a body and the map's
//     rim) the car may sink in for a moment (at most WEDGE) and may be jammed: both counted, at most 0.5 % of the shots each.
//     Every shot starts as a new drive (the road is an open one: the way run would add up to the finish);
//   · every car jammed in those shots is put back onto the middle of its lane within 3 s on the throttle (Sola.step, the game's step);
//   · a car that touches nothing drives bit for bit as with no bodies (the whole path alone; 12 cars until the first touch), Sola.step
//     called after every step as in the game: nobody is put back;
//   · the step's time and one question's time with all the real bodies (12 cars).
//   node tests/sola-telesa-svet.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const { DT, seeded, makeRace, raceState } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
const f2 = (v) => (+v).toFixed(2), f3 = (v) => (+v).toFixed(3);

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
global.Sola = S;
const random0 = Math.random;

// ---- the parts, as the game loads them ----------------------------------------------------------------------------------------------
const FILES = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*\bsrc="(js\/sola\/[^"?]+\.js)/g)].map(m => m[1]);
const NOT_LOADED = ['naloge-parkirisce.js', 'tekmeci-steza.js', 'ulicna.js'];   // (the 8 tasks' parts, replaced by do-cilja.js)
const onDisk = fs.readdirSync(path.join(ROOT, 'js', 'sola')).filter(f => f.endsWith('.js')).filter(f => !NOT_LOADED.includes(f)).map(f => 'js/sola/' + f);
for (const f of FILES) require(path.join(ROOT, f));
// the town's traffic (js/sola/vozila.js) moves: its own test is tests/sola-vozila.test.js
S.ctx.parts.vozila.nastavi({ promet: false });
// the street race (js/sola/ulicna.js) brings its own rivals and oncoming traffic; this test is about the standing bodies only
if (S.ctx.parts.ulicna && S.ctx.parts.ulicna.nastavi) S.ctx.parts.ulicna.nastavi({ tekmeci: false, promet: false });
const B = global.SolaTelesa;
check('every file of js/sola/ in use is loaded by index.html, js/sola/telesa.js among them', FILES.length >= 3 && onDisk.every(f => FILES.includes(f)) && FILES.includes('js/sola/telesa.js') && !!B && S.ctx.parts.telesa === B, FILES.length + ' files; not loaded: ' + (onDisk.filter(f => !FILES.includes(f)).join(', ') || 'none'));
// the drive of this test: the world only (the tasks, the guidance, the HUD and the result card have their own tests; the shots below
// put the car all over the map, which is no drive of theirs)
const isWorld = (p) => Array.isArray(p.bodies) || ['wall', 'surf', 'ground', 'bank'].some(k => typeof p[k] === 'function');
const KROGI = S.parts.find(p => p.id === 'do-cilja').krogi;   // (the rings: checked at the end)
for (let i = S.parts.length - 1; i >= 0; i--) if (!isWorld(S.parts[i])) S.parts.splice(i, 1);
const WORLD = S.parts.filter(p => p !== B);
S.init({ start() {}, act() {}, msg() {} });
S.go(PROGA);

function drive(model, numAI, extra) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI, playerGrid: numAI + 1, laps: 1, playerModel: C.MODELS.find(m => m.id === model), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts(), extra || {}));
  S.made(race); S.begin(race);
  return race;
}
let K = 0;
const step = (race, thr, brk, steer) => { const P = race.player; Math.random = seeded(1000 + (K++)); P.inThr = thr; P.inBrk = brk; P.inSteer = steer || 0; P.inHand = 0; race.step(DT); };

// ---- independent measures (none of them asks js/sola/telesa.js) ------------------------------------------------------------------
// a point's distance to a body's surface (below zero inside it)
function dPt(b, x, z) {
  const dx = x - b.x, dz = z - b.z; if (b.r != null) return Math.hypot(dx, dz) - b.r;
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), u = Math.abs(dx * c + dz * s) - b.hx, v = Math.abs(-dx * s + dz * c) - b.hz;
  return u > 0 || v > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : Math.max(u, v);
}
// how deep the car's box is in a body (a round one: its centre against the box; a box: the separating axes); below zero: the gap along
// the best separating axis (never more than the true gap)
function carGap(c, b) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2, dx = b.x - c.x, dz = b.z - c.z;
  if (b.r != null) {
    const qu = Math.abs(dx * ch + dz * sh) - hl, qv = Math.abs(-dx * sh + dz * ch) - hw;
    return qu <= 0 && qv <= 0 ? b.r + Math.min(-qu, -qv) : b.r - Math.hypot(Math.max(qu, 0), Math.max(qv, 0));
  }
  const ca = Math.cos(b.a || 0), sa = Math.sin(b.a || 0); let m = Infinity;
  for (const [ax, az] of [[ch, sh], [-sh, ch], [ca, sa], [-sa, ca]]) {
    const ra = hl * Math.abs(ch * ax + sh * az) + hw * Math.abs(-sh * ax + ch * az), rb = b.hx * Math.abs(ca * ax + sa * az) + b.hz * Math.abs(-sa * ax + ca * az);
    const o = ra + rb - Math.abs(dx * ax + dz * az); if (o < m) m = o;
  }
  return m;
}
// does the way of a point (x0, z0) → (x1, z1) cross a body
function segHit(b, x0, z0, x1, z1) {
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0);
  const u0 = (x0 - b.x) * c + (z0 - b.z) * s, v0 = -(x0 - b.x) * s + (z0 - b.z) * c, du = (x1 - x0) * c + (z1 - z0) * s, dv = -(x1 - x0) * s + (z1 - z0) * c;
  if (b.r != null) { const L = du * du + dv * dv, t = L > 0 ? Math.max(0, Math.min(1, -(u0 * du + v0 * dv) / L)) : 0; return Math.hypot(u0 + du * t, v0 + dv * t) < b.r; }
  let t0 = 0, t1 = 1;
  for (const [p, d, h] of [[u0, du, b.hx], [v0, dv, b.hz]]) {
    if (Math.abs(d) < 1e-12) { if (Math.abs(p) >= h) return false; continue; }
    const a = (-h - p) / d, e = (h - p) / d; t0 = Math.max(t0, Math.min(a, e)); t1 = Math.min(t1, Math.max(a, e)); if (t0 >= t1) return false;
  }
  return true;
}
const finite = (c) => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w);
// a point's distance to a box's surface (below 0 inside it)
function boxGap(q, x, z) {
  const c = Math.cos(q.a || 0), s = Math.sin(q.a || 0), u = Math.abs((x - q.x) * c + (z - q.z) * s) - q.hx, v = Math.abs(-(x - q.x) * s + (z - q.z) * c) - q.hz;
  return u <= 0 && v <= 0 ? Math.max(u, v) : Math.hypot(Math.max(u, 0), Math.max(v, 0));
}
// a body wholly inside another body's box
function covered(b) {
  const pts = b.r != null ? [[b.x, b.z]] : aims(b).slice(1, 5), m = b.r != null ? b.r : 0;
  for (const q of near(b.x, b.z)) if (q !== b && q.r == null && pts.every(p => boxGap(q, p[0], p[1]) <= -m)) return true;
  return false;
}
// the test's own cells over the map: the bodies within reach of a car whose centre is in the cell
const CW = 20, REACH = 8;
let near = null;
function cellsOf(F, list) {
  const nx = Math.ceil((F[1] - F[0]) / CW) + 1, nz = Math.ceil((F[3] - F[2]) / CW) + 1, cells = Array.from({ length: nx * nz }, () => []);
  const ci = (v, o, m) => Math.max(0, Math.min(m - 1, Math.floor((v - o) / CW)));
  for (const b of list) {
    const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), ex = (b.r != null ? b.r : Math.abs(b.hx * c) + Math.abs(b.hz * s)) + REACH, ez = (b.r != null ? b.r : Math.abs(b.hx * s) + Math.abs(b.hz * c)) + REACH;
    for (let j = ci(b.z - ez, F[2], nz); j <= ci(b.z + ez, F[2], nz); j++) for (let i = ci(b.x - ex, F[0], nx); i <= ci(b.x + ex, F[0], nx); i++) cells[j * nx + i].push(b);
  }
  return (x, z) => cells[ci(z, F[2], nz) * nx + ci(x, F[0], nx)];
}

// ---- the drive, the bodies ----------------------------------------------------------------------------------------------------------
const race = drive('kaze', 0), T = race.track, P = race.player, F = T.free, out = [0, 0, 0];
const ALL = B.list(), owner = new Map(), LISTED = [];
for (const p of WORLD) if (Array.isArray(p.bodies)) for (const b of p.bodies) LISTED.push(b);
for (const p of WORLD) if (Array.isArray(p.bodies)) for (const b of p.bodies) owner.set(b, p.id);
near = cellsOf(F, ALL);
// a body's kind: its own (b.kind) or by its shape — a post by its radius, a box by its size
const kindOf = (b) => {
  if (b.kind) return String(b.kind);
  if (b.r != null) return b.r <= 0.6 ? 'post' : 'round';
  const lo = Math.min(b.hx, b.hz), hi = Math.max(b.hx, b.hz);
  return lo <= 0.2 ? 'fence' : hi <= 1 ? 'small box' : hi <= 2.6 && lo <= 1.1 ? 'parked car' : hi <= 5.5 && lo <= 1.4 ? 'lorry' : 'building';
};
const kinds = {};   // 'part kind' → its bodies
for (const b of ALL) { const k = (owner.get(b) || '?') + ' ' + kindOf(b); (kinds[k] || (kinds[k] = [])).push(b); }
const stats = { bodies: {}, kinds: {} };
for (const p of WORLD) if (Array.isArray(p.bodies)) stats.bodies[p.id] = p.bodies.length;
for (const k of Object.keys(kinds)) stats.kinds[k] = kinds[k].length;

// 1. the bodies of the parts: well formed; all within a car's reach in the grid, the ones beyond it left out
// (beyond reach: the body's box wholly more than B.OUT m outside track.free — the far land's trees. core holds a car's centre inside
// track.free and the rim its corners 4 m inside it, so no car ever gets there)
const beyondReach = (b) => {
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), ex = b.r != null ? b.r : Math.abs(b.hx * c) + Math.abs(b.hz * s), ez = b.r != null ? b.r : Math.abs(b.hx * s) + Math.abs(b.hz * c);
  return b.x + ex < F[0] - B.OUT || b.x - ex > F[1] + B.OUT || b.z + ez < F[2] - B.OUT || b.z - ez > F[3] + B.OUT;
};
{
  const sum = LISTED.length, inGrid = new Set(ALL), far = LISTED.filter(beyondReach);
  const formed = LISTED.filter(b => Number.isFinite(b.x + b.z) && (b.r != null ? b.r > 0 : b.hx > 0 && b.hz > 0 && Number.isFinite(+b.a || 0))).length;
  const rim = B.rim(), inMap = ALL.filter(b => b.x > F[0] && b.x < F[1] && b.z > F[2] && b.z < F[3]).length;
  const inRim = ALL.filter(b => b.x > F[0] + rim && b.x < F[1] - rim && b.z > F[2] + rim && b.z < F[3] - rim).length;
  stats.rim = { m: rim, beyond: ALL.length - inRim, outside: ALL.length - inMap };
  stats.out = { m: B.OUT, listed: sum, grid: ALL.length, left: far.length, by: {} };
  for (const b of far) stats.out.by[owner.get(b)] = (stats.out.by[owner.get(b)] || 0) + 1;
  check('the world\'s parts list bodies, well formed; every one within a car\'s reach is in the grid (the same objects), every one wholly more than ' + B.OUT + ' m outside the map is left out',
    WORLD.length >= 2 && sum >= 600 && ALL.length >= 600 && ALL.length + far.length === sum && B.beyond() === far.length && ALL.every(b => owner.has(b) && !beyondReach(b)) && far.every(b => !inGrid.has(b) && !B.at(b.x, b.z)) && formed === sum && typeof T.wall2 === 'function',
    `${WORLD.map(p => p.id + ' ' + (p.bodies ? p.bodies.length : 0)).join(', ')}; listed ${sum}, in the grid ${ALL.length}, left out ${far.length} (${Object.entries(stats.out.by).map(e => e.join(' ')).join(', ') || 'none'}; the grid says ${B.beyond()})`);
  // (a body of the grid beyond the rim — the map's last `rim` metres and the ${B.OUT} m outside it, where the rim itself turns the car back —
  // is solid too. The car never gets to it; the shots below count the bodies it does get to)
  check('the bodies of the grid within the car\'s reach (inside the map\'s rim): nine in ten', inRim >= ALL.length * 0.9, `${inRim} of ${ALL.length} inside the rim; ${ALL.length - inRim} beyond it (the map's last ${rim} m and ${B.OUT} m outside), ${ALL.length - inMap} of them outside the map ${JSON.stringify(F)}`);
  let miss = 0, wrong = 0;
  for (const b of ALL) { if (!T.wall2(b.x, b.z, 0, out)) miss++; else if (!(out[2] > 0) || Math.abs(Math.hypot(out[0], out[1]) - 1) > 1e-9) wrong++; if (!B.at(b.x, b.z)) miss++; }
  check('track.wall2 answers at every body\'s centre: a unit normal, a depth above zero', miss === 0 && wrong === 0, `${miss} missed, ${wrong} wrong`);
}

// 2. no double handling: after the start only js/sola/telesa.js answers for the bodies
{
  const others = S.parts.filter(p => p !== B && typeof p.wall === 'function');
  let twice = 0; for (const p of others) for (const b of ALL) if (p.wall(b.x, b.z, 0, [0, 0, 0])) twice++;
  check('Sola\'s own list is empty after the start (its linear pass has nothing left), no other part answers at a body', S.bodies().length === 0 && twice === 0, `Sola.bodies ${S.bodies().length}; parts with their own wall: ${others.map(p => p.id).join(', ') || 'none'}; their answers at the ${ALL.length} bodies: ${twice}`);
  // before the start too: the first question takes the list over
  const r2 = makeRace(C, 'sola', () => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'kaze'), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts()));
  S.made(r2);
  const listed = S.bodies().length, hit = r2.track.wall2(r2.player.x, r2.player.z, 0, out);   // (a question where no body stands: Sola's own pass finds nothing and asks the parts)
  check('made, not yet begun: Sola holds the parts\' lists; the first question hands them to the grid', listed === LISTED.length && hit === false && S.bodies().length === 0 && B.list().length === ALL.length, `listed ${listed}, after the question ${S.bodies().length} with Sola and ${B.list().length} in the grid`);
  // the same drive made again (a part may list new objects every time): no body twice
  S.made(r2); S.begin(r2);
  const L2 = B.list(), seen = new Set(); let dup = 0;
  for (const b of L2) { const k = [b.x, b.z, b.r, b.hx, b.hz, b.a].join(' '); if (seen.has(k)) dup++; seen.add(k); }
  check('the same drive made twice: every body once', L2.length === ALL.length && dup === 0, `${L2.length} bodies, ${dup} twice`);
  S.made(race); S.begin(race);   // (back to the drive of this test)
  const L3 = B.list(); ALL.length = 0; for (const b of L3) ALL.push(b); owner.clear(); LISTED.length = 0; for (const p of WORLD) if (Array.isArray(p.bodies)) for (const b of p.bodies) { owner.set(b, p.id); LISTED.push(b); }
  for (const k of Object.keys(kinds)) delete kinds[k];
  for (const b of ALL) { const k = (owner.get(b) || '?') + ' ' + kindOf(b); (kinds[k] || (kinds[k] = [])).push(b); }
  near = cellsOf(F, ALL);
}

// 3. the path and the starting grid are free
const zoneAt = (i) => { const f = i / (T.N - 1); for (const z of DEF.zones) if (f < z.to) return z; return DEF.zones[DEF.zones.length - 1]; };
const way = [];   // the path every 0.5 m: x, z, its zone
for (let i = 0; i < T.N - 1; i++) for (let k = 0; k < 4; k++) way.push([T.px[i] + (T.px[i + 1] - T.px[i]) * k / 4, T.pz[i] + (T.pz[i + 1] - T.pz[i]) * k / 4, zoneAt(i)]);
const toPath = new Map();   // body → its surface's least distance to the path
{
  const least = {}, inside = {}; let strict = 0, gate = 0, kerb = 0, kerbMin = Infinity;
  for (const z of DEF.zones) { least[z.id] = Infinity; inside[z.id] = 0; }
  for (const b of ALL) {
    let m = Infinity, within = null;
    for (const w of way) {
      if (Math.abs(w[0] - b.x) > 60 + (b.hx || 0) + (b.hz || 0) || Math.abs(w[1] - b.z) > 60 + (b.hx || 0) + (b.hz || 0)) continue;
      const d = dPt(b, w[0], w[1]); if (d < m) m = d; if (d < least[w[2].id]) least[w[2].id] = d;
      if (d < w[2].hw && (!within || d < within.d)) within = { d, z: w[2].id };
    }
    toPath.set(b, m);
    if (!within) continue;
    if (within.z === 'steza' && within.d >= 6.5 && Math.abs(b.z + 42.8) < 1) { gate++; continue; }   // (the gate from the lot onto the 20 m wide circuit: two posts and the fence on either side, 14.6 m apart)
    inside[within.z]++;
    // the one kind allowed inside the half width: a car parked at the town's kerb (the street's half width holds its parking lane)
    if (within.z === 'mesto' && kindOf(b) === 'parked car' && within.d >= 6) { kerb++; kerbMin = Math.min(kerbMin, within.d); } else strict++;
  }
  stats.path = { least, inside, kerb, kerbMin: kerb ? kerbMin : null };
  check('the path ± the zone\'s half width (5 / 10 / 8.8 m) has no body but the gate\'s two posts and fence ends, 6.5 m or more from the path; the town\'s kerb-side parked cars alone stand inside it, none nearer than 6 m', strict === 0 && gate <= 4 && DEF.zones.every(z => z.id === 'mesto' ? least[z.id] >= 6 : z.id === 'steza' ? least[z.id] >= 6.5 : least[z.id] >= z.hw), DEF.zones.map(z => `${z.id} (${z.hw} m): nearest body ${f2(least[z.id])} m, inside ${inside[z.id]}`).join('; ') + `; parked at the kerb inside ${kerb}` + (kerb ? `, nearest ${f2(kerbMin)} m` : ''));
  // the starting grid: the school's own start (alone) and a field of 12 and of 20
  let worst = Infinity, cars = 0, inBody = 0;
  for (const nAI of [0, 11, 19]) {
    const r = nAI ? drive('kaze', nAI) : race;
    for (const c of r.cars) { cars++; for (const b of near(c.x, c.z)) { const g = -carGap(c, b); if (g < worst) worst = g; if (g <= 0) inBody++; } }
  }
  S.made(race); S.begin(race);
  stats.grid = { cars, gap: worst };
  check('the starting grid (alone, 12 and 20 cars): no car in a body, the nearest body more than 1 m from a car\'s box', inBody === 0 && worst > 1, `${cars} places, the nearest body ${f2(worst)} m from a car`);
}

// 4. the shots
// the car put clear of every body, aimed at a point of a body, `sec` on full throttle, then 3 s on the brake (reverse once it stands)
// and 2 s on the throttle. After every step: the depth in every body near, the way of the car's centre against every body near.
const hl = P.m.len / 2, hw = P.m.wid / 2;
const RAD_OF = new Map(ALL.map(b => [b, b.r != null ? b.r : Math.hypot(b.hx, b.hz)])), DIAG = Math.hypot(hl, hw) + 1;   // (a step is 0.84 m at most)
const clearAt = (x, z, h) => {
  const rim = B.rim() + 3; if (x < F[0] + rim || x > F[1] - rim || z < F[2] + rim || z > F[3] - rim) return false;
  const c = { x, z, h, m: P.m }; for (const b of near(x, z)) if (carGap(c, b) > -0.1) return false; return true;
};
const touched = new Set(), RIM = B.rim();
function shot(o) {
  // (the school's road is an open one: the way run adds up from shot to shot, and with all its checkpoints passed a shot across the town's
  //  end would finish the drive, core _progressOpen; every shot starts as a new drive)
  P.dist = -3; P.lap = 0; P.cp = 0; P.splits.length = 0;
  P.place(o.x, o.z, o.h); P.vx = Math.cos(o.dir) * o.v; P.vz = Math.sin(o.dir) * o.v; P.w = 0; P.steer = 0; P.hitWall = 0;
  const R = { pen: 0, pen2: 0, thru: 0, fin: true, hit: 0, way: 0, rest: 0, touch: 0, gone: false, into: null };
  let px = P.x, pz = P.z, leans = null;
  const look = () => {
    const L = near(P.x, P.z); let on = 0, deep = 0, into = null;
    for (let i = 0; i < L.length; i++) {
      const b = L[i], dx = b.x - P.x, dz = b.z - P.z, rr = RAD_OF.get(b) + DIAG;
      if (dx * dx + dz * dz > rr * rr) continue;   // (out of the car's reach: neither in its box nor on its centre's last step)
      const g = carGap(P, b);
      if (g > -0.03) { touched.add(b); on++; if (leans) leans.add(b); if (g > deep) { deep = g; into = b; } }
      if (segHit(b, px, pz, P.x, P.z)) { R.thru++; R.into = b; }
    }
    { const F = T.free, ch = Math.cos(P.h), sh = Math.sin(P.h), m = RIM + 0.03; let rim = 0;   // (the map's rim holds a car as a wall does)
      for (const q of P.corners) { const x = P.x + q[0] * ch - q[1] * sh, z = P.z + q[0] * sh + q[1] * ch; if (x < F[0] + m || x > F[1] - m || z < F[2] + m || z > F[3] - m) rim = 1; }
      if (rim) { on++; if (leans) leans.add('rim'); } }
    // (`pen`: the depth in a body with the car on that body alone; `pen2`: with the car between two or more, the rim one of them)
    if (on > 1) { if (deep > R.pen2) { R.pen2 = deep; if (deep > R.pen) R.into = into; } } else if (deep > R.pen) { R.pen = deep; R.into = into; }
    if (Math.abs(P.x - px) > 2 || Math.abs(P.z - pz) > 2) R.thru++;   // (a jump: no step is longer than 0.84 m at 100 m/s)
    px = P.x; pz = P.z;
    if (!finite(P)) R.fin = false; if (P.hitWall > R.hit) R.hit = P.hitWall;
  };
  // (on the throttle until the hit and half a second into it: a car pressed on by its engine)
  const n1 = Math.round((o.sec || 1.2) / DT);
  for (let k = 0, m = n1; k < m && R.fin; k++) { step(race, 1, 0, 0); look(); if (m === n1 && (R.hit > 0 || R.pen > 0 || R.pen2 > 0)) m = Math.min(n1, k + 60); }
  // after a hit: 2 s of the brake (it backs away) and 1 s of throttle; a car that has not moved 1 m by then tries the wheel too (back and
  // forth, left and right, 2 s each). `way`: the path it made on the move; `rest`: how deep it lies in a body at the end; `touch`: how many
  // bodies (the map's rim is one) it leant on meanwhile (one alone can never hold a car; two can, a car longer than the room between them)
  const go = (n, thr, brk, st) => { for (let k = 0; k < n && R.fin; k++) { const x = P.x, z = P.z; step(race, thr, brk, st); look(); if (P.speed > 0.3) R.way += Math.hypot(P.x - x, P.z - z); } };
  if (R.hit > 0 || R.pen > 0 || R.pen2 > 0) {
    leans = new Set(); go(240, 0, 1, 0); go(120, 1, 0, 0);
    if (R.way < 1) { go(240, 0, 1, 1); go(240, 1, 0, -1); go(240, 0, 1, -1); go(240, 1, 0, 1); }
    const lies = () => { R.rest = 0; const L = near(P.x, P.z); for (let i = 0; i < L.length; i++) { const g = carGap(P, L[i]); if (g > R.rest) R.rest = g; } };
    // (a car still under way at the end, its throttle pressing it on into the next body, does not lie there yet: off the pedals, 2 s)
    lies(); if (R.rest > 0.08 && P.speed > 0.5) { for (let k = 0; k < 240; k++) { step(race, 0, 0, 0); look(); } lies(); }
    R.touch = leans.size;
  } else R.way = Infinity;
  R.gone = !!(P.finished || P.locked);
  return R;
}
// the aims at a body: its middle, and for a box its corners and (a long one) points along its sides
function aims(b, few) {
  if (b.r != null) return [[b.x, b.z]];
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), at = (u, v) => [b.x + u * c - v * s, b.z + u * s + v * c], A = [at(0, 0)];
  if (few) return A.concat([at(b.hx, b.hz)]);
  A.push(at(b.hx, b.hz), at(-b.hx, b.hz), at(b.hx, -b.hz), at(-b.hx, -b.hz));
  if (b.hx > 6) A.push(at(b.hx - 3, b.hz), at(3 - b.hx, -b.hz), at(b.hx / 2, b.hz), at(-b.hx / 2, -b.hz));
  if (b.hz > 6) A.push(at(b.hx, b.hz - 3), at(-b.hx, 3 - b.hz), at(b.hx, b.hz / 2), at(-b.hx, -b.hz / 2));
  return A;
}
// one shot at the aim from the side `dir` (the car's way), the car's heading turned by `turn` from its way, `off` m beside the line
function at(b, aim, dir, v, turn, off) {
  const cx = Math.cos(dir), cz = Math.sin(dir), ax = aim[0] - cz * off, az = aim[1] + cx * off, h = dir + (turn || 0);
  for (let d = 2; d <= 40; d += 0.5) { const x = ax - cx * d, z = az - cz * d; if (clearAt(x, z, h)) return { x, z, h, dir, v, sec: Math.min(3, (d + 8) / v + 0.4) }; }
  return null;
}
const SPEEDS = [10, 30, 60, 100], RAD = Math.PI / 180;
// The marks. Never through a body, never a jump. In a body after a step: at most `tol` + SLIP of that shot's step (v / 120): core asks the
// car's four corners one after another and moves the car at once, so the push out of one body can leave another corner in the next body
// for a step (the rows of parked cars stand 0.5 m apart); at the end of the shot at most `tol`. Held: a car that makes less than 1 m of way
// with brake, throttle and wheel; on one body that fails, between two or more it is counted (`jam`, at most JAM of the shots).
// Between two or more bodies (a parked car and a tree's trunk 2 m apart, a post in the corner of two parked cars, a planter at the rim)
// the pushes of the car's corners work against each other and the car, driven in at speed, sinks in while it loses its speed (0.3 s at
// most), then it is pushed out: at most WEDGE deep (never through, the end as everywhere), counted (`wedged`, at most JAM of the shots)
const SLIP = 0.4, JAM = 0.005, WEDGE = 0.8;
// A jammed car, where the shot left it (the shots above drive with race.step alone; the game calls Sola.step after every physics step,
// which is where js/sola/telesa.js watches the player's car): on the throttle, Sola.step after every step — within 3 s it is put onto
// the middle of its lane (the town: 1.65 m right of the street's middle), along the path, standing, clear of every body, and drives on
const saves = { n: 0, t: 0, far: 0, town: 0 };
function unjam() {
  const n0 = B.saved(), x0 = P.x, z0 = P.z; let t = -1;
  for (let k = 1; k <= 360 && t < 0; k++) { step(race, 1, 0, 0); S.step(DT, P); if (B.saved() > n0) t = k * DT; }
  if (t < 0) return 'still held after 3 s on the throttle';
  const i = T.idx(P.q.s), d = S.zone(P.q.s, T).id === 'mesto' ? 1.65 : 0; let off = Infinity, at = i;
  for (let j = Math.max(0, i - 3); j <= Math.min(T.N - 1, i + 3); j++) { const e = Math.hypot(P.x - T.px[j] - T.nx[j] * d, P.z - T.pz[j] - T.nz[j] * d); if (e < off) { off = e; at = j; } }
  const turn = Math.abs(Math.atan2(Math.sin(P.h - T.hd[at]), Math.cos(P.h - T.hd[at]))), far = Math.hypot(P.x - x0, P.z - z0);
  if (off > 1e-6 || turn > 1e-6) return `put ${f3(off)} m off the lane's middle, turned ${f3(turn)} rad from the path`;
  if (P.vx !== 0 || P.vz !== 0 || P.finished || P.locked) return 'not standing, or the drive ended';
  for (const b of near(P.x, P.z)) if (carGap(P, b) > -0.25) return 'put within 0.25 m of a body';
  const x1 = P.x, z1 = P.z; for (let k = 0; k < 240; k++) { step(race, 1, 0, 0); S.step(DT, P); }
  if (B.saved() !== n0 + 1 || Math.hypot(P.x - x1, P.z - z1) < 5) return 'does not drive on from the lane';
  saves.n++; if (t > saves.t) saves.t = t; if (far > saves.far) saves.far = far; if (d) saves.town++;
  return '';
}
function volley(name, plan, tol) {
  let shotsN = 0, none = 0, pen = 0, pen2 = 0, wedged = 0, rest = 0, jam = 0, hits = 0, least = Infinity; const fails = [], jams = [];
  const t0 = Date.now(), before = touched.size;
  for (const [tag, b, o] of plan) {
    if (!o) { none++; continue; }
    const R = shot(o); shotsN++; if (R.hit > 0) hits++;
    pen = Math.max(pen, R.pen); pen2 = Math.max(pen2, R.pen2); if (R.way < least) least = R.way;
    const lim = tol + SLIP * o.v * DT; if (R.pen2 > lim) wedged++;
    const where = () => { const q = R.into || b; return ` (${owner.get(q)} ${kindOf(q)} at ${f2(q.x)}, ${f2(q.z)}; from ${f2(o.x)}, ${f2(o.z)} heading ${f2(o.h)} way ${f2(o.dir)} at ${o.v})`; };
    rest = Math.max(rest, R.rest);
    if (R.thru) fails.push(tag + ': through' + where()); if (R.pen > lim) fails.push(tag + ': in by ' + f3(R.pen) + where()); if (R.pen2 > WEDGE) fails.push(tag + ': between two in by ' + f3(R.pen2) + where()); if (R.rest > tol) fails.push(tag + ': left in by ' + f3(R.rest) + where());
    if (!R.fin) fails.push(tag + ': not finite' + where()); if (R.gone) fails.push(tag + ': the drive ended' + where());
    if (R.way < 1) { if (R.touch < 2) fails.push(tag + ': held by one body, moved ' + f2(R.way) + where()); else { jam++; jams.push(tag + where()); const e = unjam(); if (e) fails.push(tag + ': jammed and not put back, ' + e + where()); } }
  }
  if (wedged > JAM * shotsN) fails.push(`${wedged} sank in between two bodies (more than ${JAM * 100} % of the shots)`);
  if (jam > JAM * shotsN) fails.push(`${jam} jammed between bodies (more than ${JAM * 100} % of the shots): ` + jams.slice(0, 3).join(', '));
  if (process.env.SOLA_TELESA_ALL) { for (const f of fails) console.log('  fail: ' + f); for (const j of jams) console.log('  jam: ' + j); }
  check(name, !fails.length && shotsN > 0 && hits > shotsN / 2, `${shotsN} shots (${none} with no clear place to start), ${hits} hit; deepest after a step ${f3(pen)} m on one body, ${f3(pen2)} m between two (${wedged} over the slip), at the end ${f3(rest)} m; jammed between two bodies ${jam}, least way after a hit ${least === Infinity ? '-' : f2(least)} m; ${Date.now() - t0} ms` + (fails.length ? `; ${fails.length} fail: ` + fails.slice(0, 6).join(', ') : ''));
  return { shots: shotsN, hits, pen, pen2, wedged, rest, jam, way: least === Infinity ? null : least, fails: fails.length };
}
const TOL = 0.08;
{
  // (a) every kind of body of every part: up to three of it (the nearest to the path, the farthest, one between), every aim, from eight
  //     sides at the speeds 10 / 30 / 60 / 100 m/s in turn (the middle at two of them); the middle also beside the line, sideways and
  //     backwards
  const plan = [], sample = new Set(); let turn = 0;
  for (const k of Object.keys(kinds).sort()) {
    const L = kinds[k].slice().sort((p, q) => toPath.get(p) - toPath.get(q)), pick = L.length <= 3 ? L : [L[0], L[Math.floor(L.length / 2)], L[L.length - 1]];
    for (const b of pick) {
      sample.add(b);
      aims(b).forEach((aim, ai) => {
        for (let d = 0; d < 8; d++) {
          const dir = (b.a || 0) + d * 45 * RAD;
          for (let s = 0; s < (ai ? 1 : 2); s++) plan.push([k, b, at(b, aim, dir, SPEEDS[(d + ai + 2 * s + turn) % 4], 0, 0)]);
          if (ai === 0) { plan.push([k + ' beside', b, at(b, aim, dir, SPEEDS[(d + turn + 1) % 4], 0, d % 2 ? 0.7 : -0.7)]); plan.push([k + ' sideways', b, at(b, aim, dir, SPEEDS[(d + turn) % 3], 90 * RAD, 0)]); plan.push([k + ' backwards', b, at(b, aim, dir, SPEEDS[(d + turn + 2) % 3], 180 * RAD, 0)]); }
        }
      });
      turn++;
    }
  }
  stats.kindsShot = volley(`every kind of body (${Object.keys(kinds).length} kinds, up to 3 of each): every aim from eight sides at 10 to 100 m/s, beside the line, sideways, backwards`, plan, TOL);
  let missing = Object.keys(kinds).filter(k => !kinds[k].some(b => touched.has(b)));
  check('every kind of body was hit', missing.length === 0, Object.keys(kinds).sort().map(k => `${k} ${kinds[k].length}`).join(', ') + (missing.length ? '; never hit: ' + missing.join(', ') : ''));

  // (b) every body beside the path (its surface within 14 m of the path's middle: the parked cars of the lot and of the streets, the
  //     posts, the planters, the house fronts): the middle from eight sides, a corner from four
  const beside = ALL.filter(b => toPath.get(b) <= 14), plan2 = [];
  beside.forEach((b, bi) => { aims(b, true).forEach((aim, ai) => { for (let d = ai ? bi % 2 : 0; d < 8; d += ai ? 2 : 1) plan2.push(['beside the path', b, at(b, aim, (b.a || 0) + d * 45 * RAD, SPEEDS[(d + bi + ai) % 4], 0, ai ? 0 : (d % 3 - 1) * 0.6)]); }); });
  const t1 = touched.size; stats.beside = volley(`every body beside the path (${beside.length} within 14 m, ${beside.filter(b => kindOf(b) === 'parked car').length} of them parked cars): the middle from eight sides, a corner from four, at 10 to 100 m/s`, plan2, TOL);
  // (a body wholly inside another one — a stand's pillar inside the stand's box — cannot be touched)
  const inside = beside.filter(b => covered(b)), walled = beside.filter(b => b.r != null && !touched.has(b) && ALL.filter(q => kindOf(q) === 'parked car' && Math.hypot(q.x - b.x, q.z - b.z) < 4.5).length >= 4), notHit = beside.filter(b => !touched.has(b) && !covered(b) && !walled.includes(b));   // (walled: a lamp post between two rows of parked cars, no room for a car's nose)
  check('every body beside the path was hit (but for at most 3 lamp posts walled in by parked cars)', notHit.length === 0 && walled.length <= 3, `${beside.length - notHit.length - inside.filter(b => !touched.has(b)).length} of ${beside.length - inside.length} (${inside.length} wholly inside another body)` + (notHit.length ? '; never hit: ' + notHit.slice(0, 5).map(b => `${owner.get(b)} ${kindOf(b)} at ${f2(b.x)}, ${f2(b.z)}`).join('; ') : '') + `; ${touched.size - t1} more bodies touched`);

  // (b2) the gaps: a post or a tree's trunk with a parked car within 4 m of it (the street's trees stand on the pavement 1.06 m behind the
  //      kerb, the cars are parked at the kerb: 1.7 to 2.6 m between a trunk and the nearest car, the player's car is 1.78 m wide). Through
  //      the gap both ways at 10 and 30 m/s, and past the post on both its sides from four ways, the car's side clipping it by 0.3 m
  const plan4 = []; let slots = 0, narrow = Infinity, tight = 0;
  ALL.forEach((b, bi) => {
    if (kindOf(b) !== 'post') return;
    let car = null, gap = 4;
    for (const q of near(b.x, b.z)) { if (kindOf(q) !== 'parked car') continue; const g = boxGap(q, b.x, b.z) - b.r; if (g < gap) { gap = g; car = q; } }
    if (!car || gap <= 0.05) return;
    slots++; if (gap < narrow) narrow = gap; if (gap < hw * 2) tight++;
    // (the car's point nearest to the post, the gap's middle, the way through it)
    const c = Math.cos(car.a || 0), s = Math.sin(car.a || 0), dx = b.x - car.x, dz = b.z - car.z;
    const u = Math.max(-car.hx, Math.min(car.hx, dx * c + dz * s)), v = Math.max(-car.hz, Math.min(car.hz, -dx * s + dz * c));
    const nx = car.x + u * c - v * s, nz = car.z + u * s + v * c, d = Math.hypot(b.x - nx, b.z - nz), gx = (b.x - nx) / d, gz = (b.z - nz) / d;
    const aim = [nx + gx * gap / 2, nz + gz * gap / 2], thru = Math.atan2(gx, -gz);
    for (let k = 0; k < 4; k++) plan4.push(['the gap', b, at(b, aim, thru + (k % 2) * 180 * RAD, k < 2 ? 10 : 30, 0, 0)]);
    for (let k = 0; k < 8; k++) plan4.push(['past the post', b, at(b, [b.x, b.z], (car.a || 0) + (k >> 1) * 90 * RAD, [10, 30][(bi + k) % 2], 0, (k % 2 ? 1 : -1) * (b.r + hw - 0.3))]);
  });
  stats.slots = volley(`the gaps between a post or a trunk and a parked car (${slots} posts with a car within 4 m, the narrowest gap ${f2(narrow)} m, ${tight} narrower than the car's ${f2(hw * 2)} m): through the gap both ways and past the post on both sides at 10 and 30 m/s`, plan4, TOL);
  stats.slots.n = slots; stats.slots.narrow = narrow; stats.slots.tight = tight;

  // (c) every other body: the middle from two sides, a corner from one, the sides in turn
  const plan3 = [];
  ALL.forEach((b, bi) => { if (toPath.get(b) <= 14) return; aims(b, true).forEach((aim, ai) => { for (let d = 0; d < (ai ? 1 : 2); d++) plan3.push(['the rest', b, at(b, aim, (b.a || 0) + ((bi + ai) % 2 * 45 + (d * 2 + bi % 2) * 90) * RAD, SPEEDS[(bi + d + ai) % 4], 0, 0)]); }); });
  stats.rest = volley(`every other body (${ALL.length - beside.length}): the middle from two sides, a corner from one, at 10 to 100 m/s`, plan3, TOL);
  const never = ALL.filter(b => !touched.has(b));
  stats.touched = { bodies: touched.size, of: ALL.length };
  const jammed = stats.kindsShot.jam + stats.beside.jam + stats.slots.jam + stats.rest.jam;
  stats.saved = { jammed, saved: saves.n, t: saves.t, far: saves.far, town: saves.town };
  check('every car jammed between bodies in the shots above is put back onto its lane within 3 s of throttle (Sola.step: the game\'s step), standing along the path, clear of every body, and drives on', jammed > 0 && saves.n === jammed && saves.t <= 3 && B.saved() === jammed,
    `${saves.n} of ${jammed} jammed cars put back (${saves.town} onto the town's right-hand lane), the slowest after ${f2(saves.t)} s, the farthest ${f2(saves.far)} m from where it was held`);
  // (a body the car cannot get to — walled in by others — is no fault; most must have been reached)
  check('the car reached nearly every body of the world (walled-in ones apart)', touched.size >= ALL.length * 0.9, `${touched.size} of ${ALL.length} touched` + (never.length ? '; never: ' + Object.entries(never.reduce((m, b) => { const k = owner.get(b) + ' ' + kindOf(b); m[k] = (m[k] || 0) + 1; return m; }, {})).map(e => e.join(' ')).join(', ') : ''));
}

// 5. bit for bit: a car that touches nothing drives as with no bodies at all
function run(numAI, bodies, steps, each) {
  const r = drive('kaze', numAI, { playerGrid: numAI + 1 });
  const q = r.track.wall2; let calls = 0, hits = 0, first = -1, k = 0, ms = 0;
  r.track.wall2 = bodies ? (x, z, y, o) => { calls++; const h = q(x, z, y, o); if (h) { hits++; if (first < 0) first = k; } return h; } : () => false;
  for (k = 1; k <= steps; k++) {
    Math.random = seeded(1000 + k); C.aiControl(r.player, r, DT);
    const t0 = process.hrtime.bigint(); r.step(DT); if (bodies) S.step(DT, r.player); ms += Number(process.hrtime.bigint() - t0) / 1e6;   // (Sola.step: as the game, js/sola/telesa.js watches the player's car)
    if (each(r, k) === false) { k++; break; }
  }
  return { ms: ms / (k - 1), steps: k - 1, calls, hits, first, race: r };
}
{
  // (a) alone, the whole path (the school's drive: one car), the autopilot of the tests at the wheel
  const ref = [], sums = []; const STEPS = 120 * 240, END = T.len - 12, on = (c) => !c.finished && !(c.dist > END);   // (the autopilot stops before the path's last metres)
  const A = run(0, false, STEPS, (r, k) => { const c = r.player; ref.push(c.x, c.z, c.h, c.vx, c.vz, c.w); if (k % 120 === 0) sums.push(raceState(r)); return on(c); });
  let i = 0, diff = 0, first = -1, s = 0, sdiff = 0, least = Infinity;
  const Bn = run(0, true, STEPS, (r, k) => {
    const c = r.player; for (const v of [c.x, c.z, c.h, c.vx, c.vz, c.w]) if (!Object.is(v, ref[i++])) { diff++; if (first < 0) first = k; }
    if (k % 120 === 0 && raceState(r) !== sums[s++]) sdiff++;
    if (k % 6 === 0) for (const b of near(c.x, c.z)) { const g = -carGap(c, b); if (g < least) least = g; }
    return on(c);
  });
  const P1 = Bn.race.player;
  stats.alone = { steps: Bn.steps, sec: Bn.steps * DT, questions: Bn.calls, hits: Bn.hits, gap: least, ms: { none: A.ms, bodies: Bn.ms } };
  check('alone along the whole path, all the real bodies standing: no touch, bit for bit as with no bodies (x, z, h, vx, vz, w every step, the whole state every second), to the town\'s end', diff === 0 && sdiff === 0 && i === ref.length && A.steps === Bn.steps && Bn.hits === 0 && Bn.calls >= Bn.steps * 4 && (P1.finished || P1.dist > END) && least > 0.3 && B.saved() === 0,
    `${B.saved()} put back; ${Bn.steps} steps (${f2(Bn.steps * DT)} s), ${i} values, ${diff} differ${first >= 0 ? ' (first at step ' + first + ')' : ''}; ${Bn.calls} wall questions, ${Bn.hits} hits; the car at ${Math.round(P1.dist)} of ${Math.round(T.len)} m; the nearest body ${f2(least)} m from the car`);

  // (b) 12 cars for 20 s (the rivals do not know the bodies: they may touch one): bit for bit until the first touch of any of them
  const N = 2400, ref2 = [];
  const A2 = run(11, false, N, (r) => { for (const c of r.cars) ref2.push(c.x, c.z, c.h, c.vx, c.vz, c.w); });
  let j = 0, firstDiff = -1;
  const B2 = run(11, true, N, (r, k) => { for (const c of r.cars) for (const v of [c.x, c.z, c.h, c.vx, c.vz, c.w]) if (!Object.is(v, ref2[j++]) && firstDiff < 0) firstDiff = k; });
  const far = Math.max(...B2.race.cars.map(c => c.dist || 0));
  stats.field = { questions: B2.calls, hits: B2.hits, firstHit: B2.first, firstDiff };
  check('12 cars for 20 s among the real bodies: bit for bit as with no bodies until the first touch of any car (none before it)', (B2.first < 0 ? firstDiff < 0 : firstDiff < 0 || firstDiff >= B2.first) && B.saved() === 0 && j === ref2.length && B2.calls >= N * 12 * 4 && far > 150,
    `${B2.calls} wall questions, ${B2.hits} answered; the first touch at ${B2.first < 0 ? 'none' : 'step ' + B2.first + ' (' + f2(B2.first * DT) + ' s)'}, the first difference at ${firstDiff < 0 ? 'none' : 'step ' + firstDiff}; the leader ${Math.round(far)} m`);

  // 6. the step's time with all the real bodies, 12 cars (a second, timed pass each: the first warms the code up)
  const A3 = run(11, false, N, () => {}), B3 = run(11, true, N, () => {});
  stats.step = { none: Math.min(A2.ms, A3.ms), bodies: Math.min(B2.ms, B3.ms), cars: 12, bodiesN: ALL.length };
  check(`the step\'s time with the ${ALL.length} real bodies: as with none (12 cars; at most +25 % and 0.05 ms)`, stats.step.bodies <= stats.step.none * 1.25 + 0.05, `${f3(stats.step.none)} ms a step with no wall, ${f3(stats.step.bodies)} ms with the real bodies`);
  // one question: the corners of the 12 cars where they are, and beside a parked car
  const r = B3.race, w2 = B.wall; let hc = 0, t0 = process.hrtime.bigint(); const M = 200000, cs = r.cars;
  for (let k = 0; k < M; k++) { const c = cs[k % cs.length], q = c.corners[k & 3], ch = Math.cos(c.h), sh = Math.sin(c.h); if (w2(c.x + (q[0] * ch - q[1] * sh), c.z + (q[0] * sh + q[1] * ch), 0, out)) hc++; }
  const nsCar = Number(process.hrtime.bigint() - t0) / M;
  const pc = (kinds[Object.keys(kinds).find(k => / parked car$/.test(k))] || ALL)[0]; let hp = 0; t0 = process.hrtime.bigint();
  for (let k = 0; k < M; k++) { const a = k * 0.001; if (w2(pc.x + Math.cos(a) * 3.2, pc.z + Math.sin(a) * 3.2, 0, out)) hp++; }
  const nsBody = Number(process.hrtime.bigint() - t0) / M;
  stats.ns = { car: nsCar, beside: nsBody };
  check('one question to the grid among the real bodies: under 2 µs (a car\'s corner where the field drives, a point 3.2 m round a parked car)', nsCar < 2000 && nsBody < 2000, `${Math.round(nsCar)} ns a corner of the field, ${Math.round(nsBody)} ns beside a parked car`);
}

// 7. stop: empty again
{
  S.stop();
  check('stop: no bodies, no wall', B.list().length === 0 && B.wall(ALL[0].x, ALL[0].z, 0, out) === false);
  S.drop();
}

{ // the rings (js/sola/do-cilja.js; large ones, the user's wish of 31. 12.): none reaches a parked car, a post or a house, nor another ring
  const K = KROGI.map(r => { const i = Math.round(r.s / T.ds); return r.x == null ? { s: r.s, r: r.r, x: T.px[i], z: T.pz[i] } : r; }), into = []; let least = Infinity;
  const off = (b, x, z) => { if (b.r != null) return Math.hypot(b.x - x, b.z - z) - b.r; const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), dx = x - b.x, dz = z - b.z;
    return Math.hypot(Math.max(Math.abs(dx * c + dz * s) - b.hx, 0), Math.max(Math.abs(-dx * s + dz * c) - b.hz, 0)); };
  for (const r of K) for (const p of S.parts) if (Array.isArray(p.bodies) && p.id !== 'stebricki') for (const b of p.bodies) { const d = off(b, r.x, r.z) - r.r; least = Math.min(least, d); if (d < 0.2) into.push('s ' + r.s + ' ' + p.id); }
  const apart = K.slice(1).every((r, i) => r.s - K[i].s > r.r + K[i].r + 12);
  check('the 19 rings: at least 5 m in radius, none reaches a solid body, room for arrows between them', K.length === 19 && K.every(r => r.r >= 5) && !into.length && apart, 'nearest body ' + f2(least) + ' m outside; ' + into.slice(0, 5).join(', '));
}

Math.random = random0;
console.log('numbers: ' + JSON.stringify(stats, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v));
console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
