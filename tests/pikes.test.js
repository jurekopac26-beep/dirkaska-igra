// Pikes Peak: the hill climb is a time trial first (def.timeTrial: its records, ghosts, boards, medals and lines are the time trial's, as before)
// with a second way to drive it (def.modes: the time trial and the race against twelve rivals). Without opts.tt (the tests, the golden
// references) and with opts.tt it is the time trial, with opts.tt false (the game's race) the race: thirteen cars on the grid, closer together
// below the start line (only ~40 m of road there). A whole race up on autopilot, on asphalt and on the historic gravel road (pikesg): every
// car reaches the summit and pulls up in a slot of its own past the line, the slots closer together on the short road past the finish.
// The hills beside the road (def.hills) and the road's edge with no invisible fence (def.unfenced, def.rock).
//   node tests/pikes.test.js
'use strict';
const path = require('path'), { spawnSync } = require('child_process');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { hillTests } = require('./lib/ograja-hrib.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const def = C.TRACKS.find(d => d.id === 'pikes'), gravel = C.TRACKS.find(d => d.id === 'pikesg');

// 1. the track: an open road, the time trial first and the race (the gravel road too), not in the big championship
check('track: an open road, a time trial (def.timeTrial) with three ways to drive it (def.modes: time trial, race, traffic), the gravel road the same',
  def.open && def.timeTrial && (def.modes || []).join(',') === 'tt,race,traffic' && gravel.variantOf === 'pikes' && gravel.timeTrial && (gravel.modes || []).join(',') === 'tt,race,traffic' &&
  !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('pikes'), `modes ${(def.modes || []).join(',')}, gravel ${(gravel.modes || []).join(',')}`);

// 2. the ways to drive it: the time trial unless the race is asked for (opts.tt false); online (opts.remote) the time trial as ever
{
  const T = new C.Track(def), orig = Math.random; Math.random = seeded(3);
  const dflt = new C.Race(T, opts({})), tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({ tt: false }));
  const net = new C.Race(T, opts({ numAI: 0, playerGrid: 1, remote: { model: C.MODELS[0], color: 0, num: 2, name: 'B', grid: 2 } }));
  Math.random = orig;
  race.start();
  const backs = race.cars.map(c => -c.dist).sort((a, b) => a - b), lat = Math.max(...race.cars.map(c => Math.abs(c.q.d)));
  check('mode: without opts.tt and with it the time trial (the player alone on the line), online too', dflt.timeTrial && dflt.cars.length === 1 && tt.timeTrial && tt.cars.length === 1 && net.timeTrial);
  check('mode: opts.tt false the race, 13 cars on the grid behind the line (closer together: ~40 m of road below it), every one on the road',
    !race.timeTrial && race.cars.length === 13 && backs[0] > 0 && backs[12] < T.startS - 4 && lat + 1 < T.w, 'grid ' + backs.map(b => b.toFixed(0)).join(' ') + `, start line ${T.startS.toFixed(0)} m up the road`);
}

// 3. a whole race up on autopilot (asphalt and gravel): every car at the summit, then each in a slot of its own past the line, stopped
for (const d of [def, gravel]) {
  const T = new C.Track(d), orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: false })), P = r.player; r.start();
  let t = 0, k = 0, done = null, nan = false;
  while (t < 420 && !(done != null && t > done + 30)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    for (const c of r.cars) if (!Number.isFinite(c.x) || !Number.isFinite(c.speed)) nan = true;
    if (done == null && r.cars.every(c => c.finished)) done = t;
  }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
  let near = 99; for (let i = 0; i < r.cars.length; i++) for (let j = i + 1; j < r.cars.length; j++) near = Math.min(near, Math.hypot(r.cars[i].x - r.cars[j].x, r.cars[i].z - r.cars[j].z));
  const past = r.cars.map(c => c.q.s - T.finishS), still = Math.max(...r.cars.map(c => Math.abs(c.speed)));
  check(`${d.id}: a whole race on autopilot, all 13 cars at the summit`, fin.length === 13 && !nan, `winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, last ${fin.length ? fin[fin.length - 1].finishTime.toFixed(1) : '-'} s`);
  check(`${d.id}: past the line (~${Math.round(T.len - T.finishS)} m of road) every car stopped in a slot of its own at the side of the road`,
    past.every(p => p > 20 && p < T.len - T.finishS) && near > 4 && still < 0.5 && r.cars.every(c => Math.abs(c.q.d) > 3 && Math.abs(c.q.d) < T.w),
    `nearest two ${near.toFixed(1)} m apart, ${Math.round(Math.min(...past))}-${Math.round(Math.max(...past))} m past the line`);
}

// 4. the hills without a rail (def.hillAt, the user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib«): driven into
// each of the 31, on the asphalt and on the gravel road
for (const d of [def, gravel]) { console.log(d.id + ':'); hillTests({ C, T: new C.Track(d), def: d, opts, check, seeded, DT }, [1930, 2596]); }

// 5. no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar); what is drawn still holds a car: the guard rails, the foam walls, the catch fences (def.rock, tools/pikes-ovire.mjs). The whole road,
// every 40 m on either side, on the asphalt and on the gravel road
for (const d of [def, gravel]) {
  const T = new C.Track(d), orig = Math.random, one = opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 }), M = { x: 0, z: 0 };
  const race = (s, lat, turn, v) => {   // the player alone, its middle lat metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, one), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * lat, T.pz[i] + T.nz[i] * lat, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  // is something drawn that holds a car within 4 m of a corner of it (def.rock; the barrier's side the corner is on), or a drawn vehicle
  // or building (def.pillars)?
  const drawn = (P) => { if (T._pillars.some(p => Math.hypot(p.x - P.x, p.z - P.z) < p.mid + 4)) return true; for (const f of [-1, 1]) for (const l of [-1, 1]) {
    M.x = P.x + Math.cos(P.h) * f * 2.4 - Math.sin(P.h) * l; M.z = P.z + Math.sin(P.h) * f * 2.4 + Math.cos(P.h) * l;
    const q = T.query(M.x, M.z, P.q.i, {}), A = T.rock[q.d > 0 ? 1 : 0]; for (let j = -2; j <= 3; j++) if (A[q.i + j] > 0) return true; } return false; };
  const go = (m, side, turn, v) => {   // off the road for up to 4 s
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, v), o = { at: `${m}${side > 0 ? 'R' : 'L'}`, wall: 0, ghost: 0, jump: 0, leap: 0, hill: 0 };
    for (let k = 0; k < 480 && !P.offN; k++) {
      Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; const y = P.y, a = P.q.s; r.step(DT); if (P.offN) break;
      if (P.hitWall) { if (!drawn(P)) o.ghost = Math.max(o.ghost, P.hitWall); o.wall = Math.max(o.wall, P.hitWall); }
      o.jump = Math.max(o.jump, Math.abs(P.y - y)); if (Math.abs(P.q.d) > T.w) o.leap = Math.max(o.leap, Math.abs(P.q.s - a)); if (T.hill.on[P.q.d > 0 ? 1 : 0][P.q.a]) o.hill = 1; }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    o.put = P.offN || 0; o.on = Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99; o.dmg = P.dmg; o.far = q.s - s; return o;
  };
  const all = []; for (const [turn, v] of [[0.7, 30], [0.25, 22], [1.2, 15]]) for (const side of [-1, 1]) for (let m = 10; m < T.finishS - T.startS - 60; m += 40) all.push(go(m, side, turn, v));
  const back = all.filter(o => o.put), clean = back.filter(o => !o.wall), bad5 = (f) => all.filter(f).slice(0, 8).map(o => o.at).join(' ');
  check(`${d.id}: no invisible fence: off the road all along it (${all.length} runs) a car hits only what is drawn (def.rock, def.pillars)`, !all.some(o => o.ghost), bad5(o => o.ghost));
  check(`${d.id}: too far off, it is put back on the road, along it, undamaged where it hit nothing (${back.length} times)`, back.length > 150 && back.every(o => o.on) && clean.length > 120 && clean.every(o => !o.dmg), bad5(o => o.put && (!o.on || (!o.wall && o.dmg))));
  check(`${d.id}: no short cut between a hairpin's legs (never a leap of 20 m along the road) and no leap up or down`, all.every(o => o.leap < 20 && o.jump < 0.5), `at most ${Math.max(...all.map(o => o.leap)).toFixed(1)} m along, ${Math.max(...all.map(o => o.jump)).toFixed(2)} m up`);
  const stand = (m, lat) => { const { r, P } = race(T.startS + m, lat, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const reach = [[60, -1], [520, -1], [1260, -1], [3980, 1], [4540, 1], [5240, -1]].map(([m, sd]) => [stand(m, sd * (T.w + 10.5)), stand(m, sd * (T.w + 12.5))]);
  check(`${d.id}: put back only past 11.5 m from the road's edge: standing 10.5 m from it a car stays, 12.5 m from it it is put back`, reach.every(([a, b]) => a === 0 && b >= 1), reach.join(' '));
  const held = [[1100, 1], [1780, -1], [1820, -1], [2000, 1], [3000, -1], [3220, 1], [4120, 1], [5060, 1], [5600, -1]].map(([m, sd]) => go(m, sd, 0.35, 18));
  check(`${d.id}: what is drawn holds a car (the guard rails, the foam walls, the catch fences)`, held.every(o => o.wall > 0 && !o.ghost), held.map(o => `${o.at} ${o.wall.toFixed(1)}`).join(', '));
  // the vehicles and the buildings beside the road (the review of 31. 12. 2026: a car drove through them): straight at them from the road at two
  // speeds and from two places, it stops at them and never gets its middle into a post; every one within 17.5 m of the road has its posts
  const at = (m, sd) => { let b = null, bd = 1e9; for (const p of T._pillars) { const q = T.query(p.x, p.z, -1, {}), e = Math.abs(q.s - T.startS - m); if (q.d * sd > 0 && e < bd) { bd = e; b = p; } } return [b, bd]; };
  const spots = d === def ? [[828, -1], [2320, -1], [2682, -1], [2842, 1], [2866, 1], [3088, -1], [3104, -1], [6130, 1]] : [[128, -1], [962, -1], [1660, 1], [1814, -1], [3052, -1], [4030, 1], [4586, 1], [954, -1]];
  const solid = spots.flatMap(([m, sd]) => { const [b, bd] = at(m, sd); return [[10, 14], [22, 14], [10, 24]].map(([before, v]) => {
    const q = T.query(b.x, b.z, -1, {}), s = q.s - before, i = T.idx(s), lat = sd * (T.w - 1.5), x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat, { r, P } = race(s, lat, Math.atan2(b.z - z, b.x - x) - T.hd[i], v), o = { at: `${m}${sd > 0 ? 'R' : 'L'}`, bd, hit: 0, in: 0 };
    for (let k = 0; k < 360 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; r.step(DT); if (P.offN) break; if (P.hitWall) o.hit = 1; if (T._pillars.some(p => Math.hypot(p.x - P.x, p.z - P.z) < p.mid)) o.in = 1; }
    Math.random = orig; return o; }); });
  check(`${d.id}: the drawn vehicles and buildings are solid (def.pillars, ${T._pillars.length} posts): driven straight at ${spots.length} of them, a car never gets into one`, solid.every(o => o.bd < 12 && !o.in) && spots.every(([m, sd]) => solid.some(o => o.at === `${m}${sd > 0 ? 'R' : 'L'}` && o.hit)), solid.filter(o => o.bd >= 12 || o.in || !o.hit).map(o => `${o.at} ${o.bd.toFixed(0)} ${o.hit}${o.in}`).join(', '));
}
{
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/pikes-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock and def.pillars follow what is drawn, on both roads (tools/pikes-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
