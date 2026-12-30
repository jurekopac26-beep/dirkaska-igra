// Trki med avti (Nastavitve: Trki med avti; Core KV, kCollide, kTake): the knocks between cars in the versions Simulacija, Arkadna, Mehka,
// Kaskaderska and Stara (the old knock), on the flat test plane (tests/lib/handling.js, BURJA R7 'rally', two cars stepped as a race steps them:
// both drive, then the knock) and in races. Checked here:
// - the choice (Core.setTest cv): Simulacija by default, cv 1-5 the versions, the rows over a version (cPm, cE, cMu, cYaw, cGl, cSl, cFx),
//   setTest(null) back to the default; Stara is the old knock (round ends, the classic's 0.1 bounce, every touch a full swing of the nose);
//   cv 6 Realistična (real), the sixth choice: the versions' knock with rules of its own at a touch (its checks: the point Realistična below)
// - the traffic (Traffic._hitVeh): in Realistična the push by the two weights (momentum kept, the turn, a cyclist by its weight); cv 1-5 the old touch
// - Simulacija, classic physics: a car hit moves (equal weights: 100 km/h into a standing car, centred, the hit car leaves faster than the
//   one that hit it, both well under 100 and over 25 km/h; the old heavy knock left it standing); the bounce by the closing speed (a
//   light knock bounces more than a hard one, a car leaning on another not at all); no pop (under 3 cm a step; 5 at 100 km/h head on); a racing bump 0.6 m off
//   the middle turns neither car more than 4 deg and costs no grip; a rival drifting into the player's flank at 3 deg (and back to its lane) nudges it (0.4-2 m/s
//   across, under 5 deg, the slide gone in under 0.8 s) and costs no grip; side by side, leaning for a second, the cars do not lock their
//   speeds (no glue) and do not jitter; a hard tap on a rear quarter (a PIT, 8 m/s across) takes the hit car's grip (it slides and turns
//   15-70 deg, the grip back within 1.5 s), a knock on a front quarter does not (the nose slides, it straightens itself); sparks for a
//   knock (fxCar), none with cFx 0 (fxQ)
// - Arkadna: in a side knock the player moves less than the rival and the player's grip is spared (a PIT on the player: under half the
//   turn Simulacija gives), the rival PIT'ed by the player spins more than in Simulacija; Mehka: less turn than Simulacija; Kaskaderska:
//   a PIT turns the car more than Simulacija
// - the new physics (Nova) with Simulacija: the same knocks nudge, turn and straighten, nothing NaN
// - a friend's car online (net) is not moved by the knock: the local car takes the whole separation and only its own share of the push
// - the walls as they were (the user's): the knock off a barrier is the same in cv 1 to 5 (Realistična has its own: its barrier checks)
// - races (Spa, Bathurst: 12 rivals, the player on the autopilot, 150 s) in every version: nothing NaN, every car moving, no two cars
//   touching side by side for 2 s on end (glued), spins (past 40 deg at speed) at most 4 in Simulacija, Arkadna, Mehka and Realistična
// - Realistična (cv 6; docs/trki-realizem.md, »Zasnova prototipa Realistična«, »Testi«): conservation (in every knock of two cars the pair's
//   momentum is kept to 1e-9 and its kinetic energy with the turning never grows, to 1e-4 J (Core kCollide: a car that takes only a part of
//   its turn takes as much more of it as keeps the pair's energy; the independent check, 12. 11. 2026): the 30 scenes of two BURJA R7, the
//   144 by the roles and the weights (player/rival both ways and rival/rival, BURJA R7 and TITAN, 5300 kg, 120-300 km/h) and 24 with a car
//   rolling over or in the air; at the barrier neither the energy nor the speed
//   along it grows and no corner is left inside; a thing by the road and a loose part never speed the car up), symmetry (the mirror image of a
//   knock, of a barrier and of a thing off the car's line gives the mirror image of the outcome to 1e-9; square into the barrier no yaw and no
//   slide along it), limits (no NaN at 60-200 km/h, never over 9 rad/s with the grip lost, PITs ordered by their impulse, the turns, the
//   leaving angles and the losses to the things in their bands; a loose part in the way takes under 1.6 % of the speed and no random number,
//   a part lying on the road is run over as in Simulacija); the barrier with the car sliding or spinning (300 scenes at both barriers: on its
//   way at 20-90 deg to the barrier, the nose 10-60 deg off its way, 100 and 200 km/h, turning at up to 4 rad/s either way: a knock, its own
//   rule over 1.5 m/s, never adds energy and neither does leaning on the barrier, to 1e-4 J (slower: Simulacija's rule, and where that would
//   add energy the same push as a rigid body takes it); never over 9 rad/s with the grip
//   lost, also when a corner leans on the barrier after the knock; the same by the weights (96 scenes: MRAVLJA 165 kg, BURJA R7, TITAN,
//   KAMEN PUŠČAVA 7000 kg, also without turning at the start) and the yaw rate right after a touch at most 9 rad/s whichever car (460
//   scenes: the new physics, the classic MRAVLJA, a car rolling over); the mirror image to 1e-9 without turning at the start and with it
//   (all 300 scenes: a car on the left half of the road takes its corners in the mirror image's order, wallCollide); the touch without a push, a hit recorded with nothing pushing the car, in under 2 % of the steps with a touch and of the
//   damage: docs/trki-realizem.md, »Testi različice Realistična«); no touch (alone on Spa and Bathurst, 60 s, dry and wet, cones by the barriers: the
//   whole state of the race and of the car after every step is the same in cv 6 as in cv 1, each in a core of its own; the plane with given
//   inputs, both physics; the control: the same comparison finds the first touch; among rivals (a race on a circuit with pits lays rubber on the
//   track by what every car does, Core Race._marbles, so the cars of a race share it: Spa, 12 rivals, the player on pole touching nothing
//   with the same inputs is the same in cv 6 as in cv 1 up to the step at which the rubber sums of the two races first differ, and through
//   the whole 40 s with the cv 1 race's sum put in: nothing else links it to the others' knocks)); the other versions (the reference tests/golden/trki.json: a
//   digest of the whole state after every step of 12 knocks, 5 barriers, 5 things by the road, 2 loose parts and a truck with its semi-trailer
//   at the barrier in each of the six versions; after a wanted change of a version: node tests/trki.test.js --update); the exempt (Core krOn:
//   a truck with its semi-trailer, a car in the run from the police and a car in the pit lane keep Simulacija's rules at the knock, in the
//   slide a knock leaves, at the barrier, at the things by the road and at a loose part; beside each the same scene without the mark, which
//   differs; a real run from the police on Chapman's Peak and Spa's real pit lane); the online race (js/game.js testOf(true) is {}, or only
//   { cv: 6 } when the race itself is Realistična: the host's choice, sent to every phone, c11, NET_KV; every Core.setTest there goes through it, and its two calls hand it whether the race is online: testOf(!!on) at the start, testOf(a friend's
//   car is in the race) at a change of the settings: a friend's car into the local one ends as Simulacija's); the safety car (c.sc: a knock
//   never takes its grip, beside it the same knock without the mark); races (as the other versions, and no launch: no knock gives a car more
//   than 8 m/s in a step, none faster than in the other versions, none turning faster than 9 rad/s)
// - what the marks and the crumple zone need of a knock (js/render.js; nothing in the race reads it): the paint of the strongest knock of a step
//   (fxK) and, beside each dent, the car's share of its knock by the two weights (Core.dentHit(d).s, question 700-trki-vdrtina = A: 1 for two
//   alike, in Simulacija and for the traffic; nothing known in the older versions, in the run from the police and online only for two unlike)
// - Nastavitve (the user's buttons, 10. 11. 2026): the game's default is Realistična (js/game.js DEF, the one-time move tdgp-defaults-v6,
//   the rows of index.html: Trki Realistično / Kot zdaj, the older versions in Preizkus), the core's own stays Simulacija (the references
//   of the drive do not move); Odpadli deli: Izklop is Core TX.deb 0, never with a friend
//   node tests/trki.test.js            (--update: writes the reference tests/golden/trki.json)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { loadCore, ROOT } = require('./lib/core.js');
const { seeded, stateLine, raceState } = require('./lib/sim.js');

const C = loadCore();
const HC = require('./lib/handling.js')(C, 'cs'), HN = require('./lib/handling.js')(C, 'nova');
const { DT } = HC, D = 180 / Math.PI;
const checks = [];
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : String(v);
const test = (tx, fn) => { C.setTest(tx || null); try { return fn(); } finally { C.setTest(null); } };
const SIM = { cv: 1 }, ARC = { cv: 2 }, SOFT = { cv: 3 }, STUNT = { cv: 4 }, OLD = { cv: 5 }, REAL = { cv: 6 };
const car = (H, v, pl) => { const c = H.mkCar('rally', { v }); c.isPlayer = pl; c.noReverse = true; return c; };
const lane = (c, z0) => Math.max(-1, Math.min(1, -(0.35 * (c.z - z0) + 2.0 * c.h + 0.25 * c.vz / Math.max(5, c.speed))));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// two cars on the plane stepped as a race does; S: { P, O, iP(t), iO(t) }. Per car after the first touch: the largest sideways speed (in its
// own heading at the touch), the largest turn of the heading, its speed at the end, the largest grip lost (xgl) and when it came back, the time
// its slide (beta) was gone; the largest position step the knock made (pop), the parting speed in the first 0.4 s, the share of steps touching
function duel(H, tx, S, secs) {
  return test(tx, () => {
    const { P, O } = S; let t1 = null, pop = 0, sep = 0, n = 0, tch = 0, nan = false;
    const R = (c) => ({ c, h0: c.h, vx0: c.vx, vz0: c.vz, x0: c.x, z0: c.z, lat: 0, turn: 0, gl: 0, glBack: null, calm: null });
    const A = R(P), B = R(O);
    for (let i = 1; i <= secs / DT; i++) {
      const t = i * DT; H.step(P, S.iP(t)); H.step(O, S.iO(t));
      const px = P.x, pz = P.z, ox = O.x, oz = O.z, k0 = P.vx + O.vx + P.vz + O.vz + P.w + O.w + (P.csKc || 0) + (O.csKc || 0);
      C.carCollide(P, O);
      const step = Math.max(Math.hypot(P.x - px, P.z - pz), Math.hypot(O.x - ox, O.z - oz)), touch = step > 0 || k0 !== P.vx + O.vx + P.vz + O.vz + P.w + O.w + (P.csKc || 0) + (O.csKc || 0);
      pop = Math.max(pop, step); if (!Number.isFinite(P.x + P.z + P.vx + P.vz + P.w + O.x + O.z + O.vx + O.vz + O.w)) nan = true;
      if (touch && t1 == null) t1 = t;
      if (t1 == null) { for (const X of [A, B]) { X.h0 = X.c.h; X.vx0 = X.c.vx; X.vz0 = X.c.vz; X.x0 = X.c.x; X.z0 = X.c.z; } continue; }
      if (t - t1 < 1.5) { n++; if (touch) tch++; }
      if (t - t1 < 0.4) { const dx = O.x - P.x, dz = O.z - P.z, d = Math.hypot(dx, dz) || 1; sep = Math.max(sep, ((O.vx - P.vx) * dx + (O.vz - P.vz) * dz) / d); }
      for (const X of [A, B]) { const c = X.c, ch = Math.cos(X.h0), sh = Math.sin(X.h0);
        X.lat = Math.max(X.lat, Math.abs(-(c.vx - X.vx0) * sh + (c.vz - X.vz0) * ch)); X.turn = Math.max(X.turn, Math.abs(wrap(c.h - X.h0)) * D);
        if ((c.xgl || 0) > X.gl) X.gl = c.xgl; if (X.gl > 0 && !c.xgl && X.glBack == null) X.glBack = t - t1;
        if (t - t1 > 0.1 && X.calm == null && Math.abs(c.beta || 0) < 0.035 && !(Math.hypot(c.cSx || 0, c.cSz || 0) > 0.1)) X.calm = t - t1; }
    }
    const out = (X) => ({ lat: X.lat, turn: X.turn, v: X.c.speed, gl: X.gl, glBack: X.glBack, calm: X.calm, moved: Math.hypot(X.c.x - X.x0, X.c.z - X.z0), side: Math.abs(-(X.c.x - X.x0) * Math.sin(X.h0) + (X.c.z - X.z0) * Math.cos(X.h0)), wEnd: X.c.w });   // (wEnd: the yaw rate at the end)
    return { hit: t1 != null, pop, sep, touch: n ? tch / n : 0, nan, P: out(A), O: out(B) };
  });
}
// the scenes (the player P, the other car O)
const SC = {
  // 100 km/h into a standing car, centred (O's brakes off: the push it takes, as it is)
  stand: (H) => { const P = car(H, 100, true), O = car(H, 0, false); O.place(0, 0, 0); P.place(-O.m.len - 0.05, 0, 0); P.vx = 27.8; return { P, O, iP: () => ({ st: 0, thr: 0 }), iO: () => ({ st: 0, thr: 0 }) }; },
  // a racing bump: the player at 120 km/h into a car at 100, 0.6 m off its middle, both holding their lines
  bump: (H) => { const P = car(H, 120, true), O = car(H, 100, false); O.place(0, 0, 0); P.place(-O.m.len - 0.3, 0.6, 0); P.vx = 33.3; O.vx = 27.8; return { P, O, iP: () => ({ st: lane(P, 0.6), thr: 'hold' }), iO: () => ({ st: lane(O, 0), thr: 'hold' }) }; },
  // a rival at 100 km/h drifting into the player's flank at 3 deg (1.5 m/s across), back to its lane after 0.4 s (as the AI does); the player's wheel straight
  drift3: (H) => { const P = car(H, 100, true), O = car(H, 100, false), a = -0.052, z0 = O.m.wid + 0.35; P.place(0, 0, 0); P.vx = 27.8; O.place(0.5, z0, a); O.vx = 27.8 * Math.cos(a); O.vz = 27.8 * Math.sin(a); return { P, O, iP: () => ({ st: 0, thr: 'hold' }), iO: (t) => ({ st: t < 0.4 ? 0 : lane(O, z0), thr: 'hold' }) }; },
  // side by side at 110 and 90 km/h, the player leaning on the other car for 1 s
  rub: (H) => { const P = car(H, 110, true), O = car(H, 90, false), w = O.m.wid + 0.15; P.place(-4, 0, 0); O.place(0, w, 0); P.vx = 30.6; O.vx = 25; return { P, O, iP: (t) => ({ st: t < 1 ? 0.25 : lane(P, 0), thr: 'hold' }), iO: () => ({ st: lane(O, w), thr: 'hold' }) }; },
  // a rival at 100 km/h into the player's rear quarter at 17 deg (a PIT: 8 m/s across)
  pit: (H) => { const P = car(H, 100, true), O = car(H, 100, false), a = 0.3; P.place(0, 0, 0); P.vx = 27.8; O.place(-P.m.len * 0.75, -P.m.wid - 0.95, a); O.vx = 27.8 * Math.cos(a); O.vz = 27.8 * Math.sin(a); return { P, O, iP: () => ({ st: 0, thr: 'hold' }), iO: () => ({ st: 0, thr: 'hold' }) }; },
  // the player into a rival's rear quarter at 17 deg
  pitP: (H) => { const O = car(H, 100, false), P = car(H, 100, true), a = 0.3; O.place(0, 0, 0); O.vx = 27.8; P.place(-O.m.len * 0.75, -O.m.wid - 0.95, a); P.vx = 27.8 * Math.cos(a); P.vz = 27.8 * Math.sin(a); P.h = a; return { P, O, iP: () => ({ st: 0, thr: 'hold' }), iO: () => ({ st: 0, thr: 'hold' }) }; },
  // a rival at 100 km/h swerving into the player's front quarter at 15 deg
  front: (H) => { const P = car(H, 100, true), O = car(H, 100, false), a = -0.26; P.place(0, 0, 0); P.vx = 27.8; O.place(P.m.len - 2.4, 2.9, a); O.vx = 27.8 * Math.cos(a); O.vz = 27.8 * Math.sin(a); return { P, O, iP: () => ({ st: 0, thr: 'hold' }), iO: () => ({ st: 0, thr: 'hold' }) }; },
};
const run = (H, tx, k, secs = 2) => duel(H, tx, SC[k](H), secs);

// ---- the choice ----
{
  const kc = () => C.TX.cv;
  C.setTest(null); const d0 = kc();
  C.setTest({ cv: 3, cPm: 1.5, cE: 0.5, cMu: 0.6, cYaw: 0.4, cGl: 0, cSl: 1.6, cFx: 0, aiSpr: 0.3 }); const T1 = Object.assign({}, C.TX);
  C.setTest({ cv: 'x', cE: NaN }); const T2 = Object.assign({}, C.TX); C.setTest(null);
  ok('the choice: nothing set by default (Simulacija), the version and its rows taken as numbers, setTest(null) clears them', d0 === null && T1.cv === 3 && T1.cPm === 1.5 && T1.cE === 0.5 && T1.cMu === 0.6 && T1.cYaw === 0.4 && T1.cGl === 0 && T1.cSl === 1.6 && T1.cFx === 0 && T1.aiSpr === 0.3 && T2.cv === null && T2.cE === null && Object.values(C.TX).every(v => v === null),
    JSON.stringify([T1, T2]));
  ok('the versions: Simulacija, Arkadna, Mehka, Kaskaderska, Stara in that order (cv 1-5), Realistična after them (cv 6: the others keep their numbers)', C.KV_IDS.join() === ',sim,arc,soft,stunt,old,real' && ['sim', 'arc', 'soft', 'stunt', 'real'].every(k => C.KV[k] && C.KV[k].pm > 0), C.KV_IDS.join());
}

// ---- Realistična (cv 6): the sixth choice, a knock of its own (docs/trki-realizem.md, »Zasnova prototipa Realistična«, »Testi«) ----
// Its rules work only at a touch (js/core.js krOn: kTakeR, kSlideR, wallR, propPush) and only for a car that is not exempt. The checks of the
// design: no touch (the drive to the last digit), the other versions (the reference tests/golden/trki.json), conservation, symmetry, limits, the
// exempt cars (a truck with its semi-trailer, the run from the police, the pit lane) and the online race. Each of them fails when the core is
// spoilt (the mutations they were tried with: docs/trki-realizem.md, »Testi različice Realistična«)
{
  const UPDATE = process.argv.includes('--update'), GFILE = path.join(__dirname, 'golden', 'trki.json');
  const VS = [['sim', SIM], ['arc', ARC], ['soft', SOFT], ['stunt', STUNT], ['old', OLD], ['real', REAL]];
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);   // (two lists of state lines, step by step)
  const firstDiff = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i + 1; return 0; };   // (the step, from 1; 0: none)
  const field = (a, b) => { const p = String(a).split(/[;|\n]/), q = String(b).split(/[;|\n]/); for (let i = 0; i < Math.max(p.length, q.length); i++) if (p[i] !== q[i]) return `${p[i]} / ${q[i]}`; return ''; };
  const idle = () => ({ st: 0, thr: 0 }), fin = (c) => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w);

  // the choice
  {
    C.setTest(REAL); const cv = C.TX.cv, id = C.KV_IDS[cv]; C.setTest(null); const back = C.TX.cv, K = C.KV.real;
    const key = (r) => JSON.stringify(r), st = run(HC, REAL, 'stand', 0.25), so = run(HC, OLD, 'stand', 0.25), ss = run(HC, SIM, 'stand', 0.25), sd = run(HC, null, 'stand', 0.25);
    ok('Realistična: cv 6 is the version real with a row of its own (Simulacija\'s numbers and its own: the barrier, the yaw limit 9 rad/s); the versions\' knock (not the old one); setTest(null): the default again (Simulacija)',
      cv === 6 && id === 'real' && back === null && K.wMax === 9 && !!K.wall && K.e0 === C.KV.sim.e0 && K.mu === C.KV.sim.mu && st.hit && !st.nan && key(st) !== key(so) && key(sd) === key(ss),
      `player ${f(st.P.v * 3.6, 3)} km/h, the other ${f(st.O.v * 3.6, 3)} km/h (Simulacija ${f(ss.P.v * 3.6, 3)} / ${f(ss.O.v * 3.6, 3)}, Stara ${f(so.P.v * 3.6, 3)} / ${f(so.O.v * 3.6, 3)})`);
  }

  // -- the plane: two cars, no inputs. m = 1 or -1: the mirror image (z, the headings and vz the other way)
  const mOf = (c) => c.m.mass + (c.fuelKg || 0), IOf = (c) => c.I * mOf(c) / c.m.mass;
  const put = (c, x, z, h, v) => { c.place(x, z, h); c.vx = v * Math.cos(h); c.vz = v * Math.sin(h); const M = c.m; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; } c._vT = v; c._v = v; return c; };
  const SR = {
    // A along +x into the side of the standing B (its nose across the road; idB, idA: their models), at B's front (s > 0) or rear part
    tbone: (H, V, s, m, idB, idA) => { const A = idA ? H.mkCar(idA, { v: 0 }) : car(H, 0, true), B = idB ? H.mkCar(idB, { v: 0 }) : car(H, 0, false); A.isPlayer = true; A.noReverse = true; B.isPlayer = false; B.noReverse = true; put(B, 0, 0, m * Math.PI / 2, 0); put(A, -(B.m.wid / 2 + A.m.len / 2 + 0.3), m * s, 0, V); return { A, B }; },
    // head on, A's line off B's by off
    head: (H, V, off, m) => { const A = car(H, 0, true), B = car(H, 0, false), L = A.m.len; put(B, 0, 0, Math.PI, V); put(A, -(L + 0.3), m * off, 0, V); return { A, B }; },
    // into the back of a standing car, off its middle
    rear: (H, V, off, m) => { const A = car(H, 0, true), B = car(H, 0, false), L = A.m.len; put(B, 0, 0, 0, 0); put(A, -(L + 0.3), m * off, 0, V); return { A, B }; },
    // a PIT: A's front corner into B's flank (rear part, or front part) at vc across (tools/trki/avto-avto.js pit)
    pit: (H, V, vc, m, front) => { const A = car(H, 0, false), B = car(H, 0, true), M = A.m, L = M.len, W = M.wid, al = Math.asin(vc / V), lx = (front ? 0.35 : -0.35) * L, gap = 0.3, tc = gap / vc;
      const cx = lx - V * (Math.cos(al) - 1) * tc, cz = -W / 2 - gap; put(B, 0, 0, 0, V); put(A, cx - (L / 2 * Math.cos(al) - W / 2 * Math.sin(al)), m * (cz - (L / 2 * Math.sin(al) + W / 2 * Math.cos(al))), m * al, V); return { A, B }; },
  };
  // a car's state and its mirror image; the largest difference of two states (the heading as an angle)
  const sv = (c) => [c.x, c.z, c.h, c.vx, c.vz, c.w, c.csKc || 0, c.cSx || 0, c.cSz || 0, c.xgl || 0];
  const mir = (s) => [s[0], -s[1], -s[2], s[3], -s[4], -s[5], -s[6], s[7], -s[8], s[9]];
  const dev = (p, q) => Math.max(...p.map((x, i) => Math.abs(i === 2 ? wrap(x - q[i]) : x - q[i])));
  // the knocks of a pair, stepped as a race does (the cars' own steps, then the knock). Per knock (a step in which carCollide changed a speed):
  // the change of the pair's momentum (kg m/s) and of its kinetic energy with the turning (J). o.pre(A, B): before the first step; o.iA(t), o.iB(t):
  // the drivers (none: no inputs); o.lines: the state of both after every step
  function knock(H, tx, S, secs, o) {
    return test(tx, () => {
      const { A, B } = S, L = [], pE = () => { const ma = mOf(A), mb = mOf(B); return [ma * A.vx + mb * B.vx, ma * A.vz + mb * B.vz, 0.5 * (ma * (A.vx * A.vx + A.vz * A.vz) + mb * (B.vx * B.vx + B.vz * B.vz) + IOf(A) * A.w * A.w + IOf(B) * B.w * B.w)]; };
      const iA = (o && o.iA) || idle, iB = (o && o.iB) || idle; if (o && o.pre) o.pre(A, B);
      let dp = 0, dE = -Infinity, wGl = 0, nan = false, hits = 0, first = null, h0 = B.h, turn = 0;
      for (let i = 1; i <= Math.round(secs / DT); i++) {
        H.step(A, iA(i * DT)); H.step(B, iB(i * DT));
        const b = pE(), k0 = [A.vx, A.vz, A.w, B.vx, B.vz, B.w].join();
        C.carCollide(A, B);
        if (k0 !== [A.vx, A.vz, A.w, B.vx, B.vz, B.w].join()) { const a = pE(); hits++; dp = Math.max(dp, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); dE = Math.max(dE, a[2] - b[2]); if (!first) first = { i, a: sv(A), b: sv(B), la: stateLine(A), lb: stateLine(B) }; }
        for (const c of [A, B]) { if (!fin(c)) nan = true; if (c.xgl > 0) wGl = Math.max(wGl, Math.abs(c.w)); }
        if (!first) h0 = B.h; else if (Math.abs(wrap(B.h - h0)) > Math.abs(turn)) turn = wrap(B.h - h0);
        if (o && o.lines) L.push(stateLine(A) + '|' + stateLine(B));
      }
      return { hits, dp, dE, wGl, nan, turn: turn * D, first, a: sv(A), b: sv(B), L, end: [A.x, A.z, A.h * D, A.speed * 3.6, B.x, B.z, B.h * D, B.speed * 3.6] };
    });
  }
  const KN = [];   // [name, scene(m), axis (the cars along the axes: the mirror image exact to the end)]
  for (const kmh of [60, 120, 200]) { const V = kmh / 3.6;
    KN.push(['tbone-front-' + kmh, (m) => SR.tbone(HC, V, 1.2, m), 1], ['tbone-rear-' + kmh, (m) => SR.tbone(HC, V, -1.2, m), 1], ['head-off-' + kmh, (m) => SR.head(HC, V, 0.6, m), 1], ['rear-off-' + kmh, (m) => SR.rear(HC, V, 0.6, m), 1]);
    for (const vc of [2, 4, 8]) KN.push([`pit-${kmh}-rear-${vc}`, (m) => SR.pit(HC, V, vc, m, 0), 0], [`pit-${kmh}-front-${vc}`, (m) => SR.pit(HC, V, vc, m, 1), 0]); }
  const kn = {}; for (const [name, mk, axis] of KN) kn[name] = { name, axis, r: knock(HC, REAL, mk(1), 1.5), q: knock(HC, REAL, mk(-1), 1.5) };
  const KR = Object.values(kn), worst = (fn) => KR.reduce((a, b) => (fn(b) > fn(a) ? b : a));
  {
    const p = worst(x => x.r.dp), e = worst(x => x.r.dE);
    ok('Realistična, conservation: in every knock of two cars (30 scenes: T-bone at the front and the rear part, head on and from behind off the middle, PITs; 60, 120, 200 km/h) the pair\'s momentum is kept to 1e-9 kg m/s and its kinetic energy with the turning never grows (to 1e-4 J)',
      KR.every(x => x.r.hits > 0 && x.r.dp <= 1e-9 && x.r.dE <= 1e-4), `momentum off by at most ${p.r.dp.toExponential(1)} kg m/s (${p.name}); the largest change of the energy in a knock ${e.r.dE.toExponential(1)} J (${e.name})`);
    const d1 = (x) => (x.r.first && x.q.first && x.r.first.i === x.q.first.i ? Math.max(dev(mir(x.r.first.a), x.q.first.a), dev(mir(x.r.first.b), x.q.first.b)) : Infinity), d2 = (x) => Math.max(dev(mir(x.r.a), x.q.a), dev(mir(x.r.b), x.q.b));
    const a = worst(d1), ax = KR.filter(x => x.axis), b = ax.reduce((u, v) => (d2(v) > d2(u) ? v : u));
    ok('Realistična, symmetry: the mirror image of a knock gives the mirror image of its outcome: right after the first knock in all 30 scenes, and at the end (1.5 s) where the cars stand along the axes (12 scenes), to 1e-9',
      KR.every(x => d1(x) <= 1e-9) && ax.every(x => d2(x) <= 1e-9), `after the first knock off by at most ${a.r.first ? d1(a).toExponential(1) : '?'} (${a.name}); at the end ${d2(b).toExponential(1)} (${b.name})`);
    const w = worst(x => x.r.wGl), t = (n) => kn[n].r.turn, P = [2, 4, 8].map(v => t(`pit-60-rear-${v}`));
    ok('Realistična, limits: no NaN at 60, 120 and 200 km/h; while the grip is lost a car never turns faster than 9 rad/s; a PIT at 60 km/h turns the car the more the harder it is (2, 4, 8 m/s across); a T-bone at the front part turns a standing car a quarter of a turn at 60 km/h and more than a third at 120; from behind off the middle at 60 hardly at all',
      KR.every(x => !x.r.nan && !x.q.nan && x.r.wGl <= 9 + 1e-9) && Math.abs(P[0]) < Math.abs(P[1]) && Math.abs(P[1]) < Math.abs(P[2]) && Math.abs(P[0]) < 10 && Math.abs(P[2]) > 60
        && t('tbone-front-60') < -70 && t('tbone-front-60') > -120 && t('tbone-rear-60') > 70 && t('tbone-rear-60') < 120 && t('tbone-front-120') < -125 && Math.abs(t('rear-off-60')) < 10,
      `the fastest turn with the grip lost ${f(w.r.wGl, 3)} rad/s (${w.name}); PIT 60 km/h: ${P.map(x => f(x, 1)).join(' / ')} deg; T-bone front 60 / 120: ${f(t('tbone-front-60'), 1)} / ${f(t('tbone-front-120'), 1)} deg, rear 60: ${f(t('tbone-rear-60'), 1)} deg; from behind 60: ${f(t('rear-off-60'), 1)} deg`);
  }

  // -- the roles and the weights (the independent check, 12. 11. 2026: the knock's push is a free rigid body's, and a car that took its speed whole
  // and only a part of the turn left with more energy than it came with, up to 17,7 kJ a knock; a rival into a rival, a heavy vehicle and 300 km/h
  // were not looked at): the player's car into a rival, a rival into the player's and two rivals; BURJA R7 and TITAN (5300 kg) either way. s: the
  // part of the standing car's length off its middle; the PIT with the two cars' own sizes
  const SX = {
    tbone: (A, B, V, s) => { put(B, 0, 0, Math.PI / 2, 0); put(A, -(B.m.wid / 2 + A.m.len / 2 + 0.3), s * B.m.len, 0, V); },
    head: (A, B, V, off) => { put(B, 0, 0, Math.PI, V); put(A, -((A.m.len + B.m.len) / 2 + 0.3), off, 0, V); },
    rear: (A, B, V, off) => { put(B, 0, 0, 0, 0); put(A, -((A.m.len + B.m.len) / 2 + 0.3), off, 0, V); },
    pit: (A, B, V, vc, front) => { const al = Math.asin(vc / V), gap = 0.3, cx = (front ? 0.35 : -0.35) * B.m.len - V * (Math.cos(al) - 1) * gap / vc, cz = -B.m.wid / 2 - gap;
      put(B, 0, 0, 0, V); put(A, cx - (A.m.len / 2 * Math.cos(al) - A.m.wid / 2 * Math.sin(al)), cz - (A.m.len / 2 * Math.sin(al) + A.m.wid / 2 * Math.cos(al)), al, V); },
  };
  const pairOf = (ia, ib, role) => { const A = HC.mkCar(ia, { v: 0 }), B = HC.mkCar(ib, { v: 0 }); A.isPlayer = role[0] === 'P'; B.isPlayer = role[1] === 'P'; A.noReverse = B.noReverse = true; return { A, B }; };
  {
    const v = (kmh) => kmh / 3.6, KXS = [['tbone-front-120', (A, B) => SX.tbone(A, B, v(120), 0.28)], ['tbone-rear-120', (A, B) => SX.tbone(A, B, v(120), -0.28)], ['tbone-front-300', (A, B) => SX.tbone(A, B, v(300), 0.28)], ['tbone-rear-300', (A, B) => SX.tbone(A, B, v(300), -0.28)],
      ['head-0.6-200', (A, B) => SX.head(A, B, v(200), 0.6)], ['head-1.5-200', (A, B) => SX.head(A, B, v(200), 1.5)], ['head-0.6-300', (A, B) => SX.head(A, B, v(300), 0.6)], ['head-1.5-300', (A, B) => SX.head(A, B, v(300), 1.5)],
      ['rear-off-300', (A, B) => SX.rear(A, B, v(300), 0.6)], ['pit-200-front-8', (A, B) => SX.pit(A, B, v(200), 8, 1)], ['pit-300-rear-8', (A, B) => SX.pit(A, B, v(300), 8, 0)], ['pit-300-front-8', (A, B) => SX.pit(A, B, v(300), 8, 1)]];
    const KX = [];
    for (const [ia, ib] of [['rally', 'rally'], ['rally', 'titan'], ['titan', 'rally'], ['titan', 'titan']]) for (const role of ['PR', 'RP', 'RR']) for (const [name, mk] of KXS) {
      const S = pairOf(ia, ib, role); mk(S.A, S.B); KX.push({ name: `${name} ${ia}/${ib} ${role}`, role, heavy: ia !== 'rally' || ib !== 'rally', r: knock(HC, REAL, S, 3) }); }
    const worst = (fn, L) => (L || KX).reduce((a, b) => (fn(b) > fn(a) ? b : a)), p = worst(x => x.r.dp), e = worst(x => x.r.dE), w = worst(x => x.r.wGl), n = (fn) => KX.filter(fn).length;
    ok('Realistična, conservation by the roles and the weights (144 scenes: the player\'s car into a rival, a rival into the player\'s, two rivals; BURJA R7 and TITAN, 5300 kg, either way; T-bone at the front and the rear part at 120 and 300 km/h, head on 0.6 and 1.5 m off at 200 and 300, from behind at 300, PITs at 200 and 300): in every knock the pair\'s momentum is kept to 1e-8 kg m/s and its kinetic energy with the turning never grows (to 1e-4 J); nothing NaN, never over 9 rad/s with the grip lost',
      KX.every(x => x.r.hits > 0 && !x.r.nan && x.r.dp <= 1e-8 && x.r.dE <= 1e-4 && x.r.wGl <= 9 + 1e-9) && n(x => x.role === 'RR') === 48 && n(x => x.heavy) === 108,
      `momentum off by at most ${p.r.dp.toExponential(1)} kg m/s (${p.name}); the largest change of the energy in a knock ${e.r.dE.toExponential(1)} J (${e.name}); the fastest turn with the grip lost ${f(w.r.wGl, 3)} rad/s (${w.name}); ${KX.reduce((a, x) => a + x.r.hits, 0)} knocks`);
    // a car rolling over (c.rl) or in the air (c.air): no wheel on the road, it takes a knock's speed whole and of the turn none, so a corner of a
    // spinning one swinging into another car pushed both and kept its spin (the independent check: up to 12,8 kJ a knock). Now of the turn what
    // slows its own spin, as much as the pair's energy asks (kCollide's guard). Beside a car at the same speed (100 km/h), 5 cm between the flanks
    const SP = [];
    for (const st of ['rl', 'air']) for (const [ia, ib] of [['rally', 'rally'], ['rally', 'titan'], ['titan', 'rally']]) for (const w0 of [3, -3, 9, -9]) {
      const S = pairOf(ia, ib, 'RR'), V = v(100); put(S.A, 0, 0, 0, V); put(S.B, 0, S.A.m.wid / 2 + S.B.m.wid / 2 + 0.05, 0, V);
      SP.push({ name: `${st} ${ia}/${ib} ${w0}`, r: knock(HC, REAL, S, 2, { pre: (A, B) => { if (st === 'rl') B.rl = { t: 0, T: 1.58, turns: 2, dir: 1, H: 1.5, k: 0 }; else { B.air = 1; B.vy = 3; B.airT = 0; } B.w = w0; } }) }); }
    const se = SP.reduce((a, b) => (b.r.dE > a.r.dE ? b : a)), sp = SP.reduce((a, b) => (b.r.dp > a.r.dp ? b : a));
    ok('Realistična, a car rolling over or in the air, spinning at 3 and 9 rad/s either way beside another at 100 km/h (24 scenes; BURJA R7 and TITAN): a corner swinging into the other car never leaves the pair with more kinetic energy with the turning than before the knock (to 1e-4 J), the momentum kept to 1e-8 kg m/s, nothing NaN',
      SP.every(x => !x.r.nan && x.r.dp <= 1e-8 && x.r.dE <= 1e-4) && SP.filter(x => x.r.hits > 0).length >= 20,
      `${SP.filter(x => x.r.hits > 0).length} of ${SP.length} scenes with a knock, ${SP.reduce((a, x) => a + x.r.hits, 0)} knocks; the largest change of the energy in a knock ${se.r.dE.toExponential(1)} J (${se.name}); momentum off by at most ${sp.r.dp.toExponential(1)} kg m/s (${sp.name})`);
  }

  // -- the damage by the weights (trki M4): each car takes the share of the blow its own speed changes by, 2 m' / (m + m') (carKnockFx): what wrecks a
  // small car hardly marks a lorry; the two shares together are those of two equal cars. The versions before: the same blow for both, whatever they weigh
  {
    const first = (tx, ia, ib) => test(tx, () => { const { A, B } = pairOf(ia, ib, 'RR'), got = new Map(), log = C.HITS.log, all = (c) => mOf(c) + (c.tl ? c.tl.m.mass : 0);
      SX.head(A, B, 60 / 3.6, 0); C.HITS.log = (c, amt) => got.set(c, (got.get(c) || 0) + amt);
      try { for (let i = 1; i <= Math.round(1 / DT) && !got.size; i++) { HC.step(A, idle()); HC.step(B, idle()); C.carCollide(A, B); } } finally { C.HITS.log = log; }
      return { a: got.get(A) || 0, b: got.get(B) || 0, q: all(B) / all(A) }; });
    const P = [['rally', 'rally'], ['rally', 'titan'], ['titan', 'rally'], ['miska', 'kamen'], ['rally', 'cisterna']].map(([ia, ib]) => ({ n: `${ia}/${ib}`, r: first(REAL, ia, ib), s: first(SIM, ia, ib) }));
    ok('Realistična, the damage by the weights: head on at 2 x 60 km/h (BURJA R7 with itself, TITAN and the tanker with its semi-trailer, MIŠKA with KAMEN) each car takes the share of the blow the other\'s weight gives it (their ratio that of the weights, to 1e-9) and the two together what two equal cars do; in Simulacija both take the same',
      P.every(p => p.s.a > 0 && p.s.a === p.s.b && Math.abs(p.r.a / p.r.b / p.r.q - 1) <= 1e-9 && Math.abs((p.r.a + p.r.b) / (p.s.a + p.s.b) - 1) <= 1e-9) && P[3].r.a > 8 * P[3].r.b,
      P.map(p => `${p.n} ${f(p.r.a, 3)} : ${f(p.r.b, 3)} (Simulacija ${f(p.s.a, 3)} : ${f(p.s.b, 3)})`).join('; '));
  }

  // -- the first touch (trki M4, kFirst): at 200 km/h a car goes 0.46 m a step, so where in the step it meets another is chance; the knock is taken
  // in the pose the two first touched in, so chance does not make a stop, a spin or a brush past of the same crash (before: A 103 to 161 km/h and
  // 0 to 140 deg of turn at a quarter of the width, 200 km/h; 156 to 296 km/h at 300). A into the back of a standing one, 12 places in the step
  {
    const spread = (kmh, off) => { const V = kmh / 3.6, vA = [], vB = [], tA = [];
      for (let k = 0; k < 12; k++) test(REAL, () => { const { A, B } = pairOf('rally', 'rally', 'PR'); put(B, 0, 0, 0, 0); put(A, -(A.m.len + 0.3 + k / 12 * V * DT), off * A.m.wid, 0, V);
        let i1 = 0, turn = 0, h = A.h; for (let i = 1; i <= 140 && (!i1 || i < i1 + 90); i++) { HC.step(A, idle()); HC.step(B, idle()); const u = A.vx; C.carCollide(A, B); if (!i1 && A.vx < u - 1) i1 = i;
          turn += wrap(A.h - h); h = A.h; if (i1 && i === i1 + 12) { vA.push(A.speed * 3.6); vB.push(B.speed * 3.6); } }
        tA.push(Math.abs(turn) * D); });
      const mm = (a) => [Math.min(...a), Math.max(...a)]; return { n: `${kmh} km/h, ${Math.round((1 - off) * 100)} %`, vA: mm(vA), vB: mm(vB), tA: mm(tA), hit: vA.length }; };
    const P = [[120, 0.75], [200, 0.75], [300, 0.75], [200, 0.9], [300, 0.9], [200, 0.5], [200, 0]].map(([v, off]) => spread(v, off)), w = (a) => a[1] - a[0];
    ok('Realistična, the first touch: the same crash (A into a standing car, 10, 25, 50 and 100 % of the width, 120 to 300 km/h) comes out the same wherever in the step the two meet (12 places): A\'s and B\'s speed 0.1 s on within 2 km/h, A\'s turn within 8 deg',
      P.every(p => p.hit === 12 && w(p.vA) <= 2 && w(p.vB) <= 2 && w(p.tA) <= 8),
      P.map(p => `${p.n}: A ${f(p.vA[0], 0)}..${f(p.vA[1], 0)}, B ${f(p.vB[0], 0)}..${f(p.vB[1], 0)} km/h, ${f(p.tA[0], 0)}..${f(p.tA[1], 0)} deg`).join('; '));
  }

  // -- the yaw rate after a knock at most 9 rad/s (516 deg/s) in the Nova physics too (trki M4, kTurnN; before: 607 to 1015 deg/s in these scenes): a T into
  // a standing car at its front and rear part, half the width head-on; the same mirrored; the largest rate right after a carCollide
  {
    // (both contacts of two cars in Nova: the soft one, js/trki/stik.js, and the knock of one step, KV.real.stk 0, which online play keeps)
    const top = (kmh, kind, m, stk) => { const V = kmh / 3.6, wA = [], wB = [], s0 = C.KV.real.stk; C.KV.real.stk = stk; try { test(REAL, () => { const { A, B } = pairOf('rally', 'rally', 'PR'); A.phys = B.phys = 'nova';
      if (kind === 'head') { put(B, 0, 0, Math.PI, V); put(A, -(A.m.len + 0.5), m * 0.5 * A.m.wid, 0, V); }
      else { put(B, kind === 'front' ? -0.3 * B.m.len : 0.3 * B.m.len, 0, 0, 0); put(A, 0, -m * (A.m.len / 2 + B.m.wid / 2 + 0.3), m * Math.PI / 2, V); }
      for (let i = 0; i < 60; i++) { HC.step(A, idle()); HC.step(B, idle()); C.carCollide(A, B); wA.push(Math.abs(A.w)); wB.push(Math.abs(B.w)); } }); } finally { C.KV.real.stk = s0; }
      return { n: `${kind} ${kmh}`, a: Math.max(...wA), b: Math.max(...wB) }; };
    const P = [], O = []; for (const v of [120, 200]) for (const k of ['front', 'rear', 'head']) for (const m of [1, -1]) { P.push(top(v, k, m, 1)); O.push(top(v, k, m, 0)); }
    ok('Realistična, Nova: the yaw rate right after a knock at most 9 rad/s, as in the classic physics (a T at the front and rear part and half the width head-on, 120 and 200 km/h, both sides)',
      P.concat(O).every(p => p.a <= 9.001 && p.b <= 9.001) && O.some(p => Math.max(p.a, p.b) > 8.9) && P.some(p => Math.max(p.a, p.b) > 5), P.map(p => `${p.n}: ${f(p.a * D, 0)}/${f(p.b * D, 0)}`).join('; ') + ' deg/s; the knock of one step ' + f(Math.max(...O.map(p => Math.max(p.a, p.b))) * D, 0));
  }

  // -- the safety car (c.sc) never loses its grip to a knock (kGripR, as kTake: no marshals and no reverse for it, the race would wait behind it):
  // the T-bone at the rear part at 120 km/h, which spins any other car, into a standing car with the mark and, beside it, without
  {
    const sc = (mark) => test(REAL, () => { const { A, B } = SR.tbone(HC, 120 / 3.6, -1.2, 1); if (mark) B.sc = true; let gl = 0, dw1 = null, hits = 0;
      for (let i = 1; i <= Math.round(1 / DT); i++) { HC.step(A, idle()); HC.step(B, idle()); const w0 = B.w, k0 = [B.vx, B.vz].join(); C.carCollide(A, B);
        if (k0 !== [B.vx, B.vz].join()) { hits++; if (dw1 === null) dw1 = B.w - w0; } gl = Math.max(gl, B.xgl || 0); }
      return { hits, gl, dw1, v: B.speed * 3.6 }; });
    const s1 = sc(true), s0 = sc(false);
    ok('Realistična, the safety car: a knock never takes its grip: hit on its rear part at 120 km/h (a T-bone into it standing) it is pushed away with its grip whole for the whole second and no yaw rate from the knock (the turn is a swing of its nose it catches itself); the same car without the mark loses all its grip and is spun',
      s1.hits > 0 && s1.gl === 0 && s1.dw1 === 0 && s1.v > 20 && s0.hits > 0 && s0.gl > 0.9 && Math.abs(s0.dw1) > 2,
      `the safety car: the grip lost ${f(s1.gl, 3)}, the yaw rate from the first knock ${f(s1.dw1, 3)} rad/s, leaving at ${f(s1.v, 1)} km/h; without the mark: ${f(s0.gl, 3)} and ${f(s0.dw1, 3)} rad/s`);
  }

  // -- the barrier and the things by the road: a road of its own (straight and level, a wall 4.5 m from the middle line on both sides)
  const ovalPts = (L, R) => { const p = [], r = Math.PI / 180;
    for (let x = 0; x < L; x += 100) p.push([x, 0]);
    for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
    for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]);
    for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
    return p; };
  const OV = new C.Track({ id: 'trki-oval', name: 'Ravnina, Preizkus', halfWidth: 6, points: ovalPts(1600, 220), startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] });
  let I0 = 0; for (let i = 0; i < OV.N; i++) if (Math.abs(OV.pz[i]) < 1 && Math.abs(OV.px[i] - 600) < Math.abs(OV.px[I0] - 600)) I0 = i;   // (the middle of the first straight)
  const model = (id) => C.MODELS.find(m => m.id === id), RIG = (C.MODELS.find(m => m.trailer && !m.trailer.next) || C.MODELS.find(m => m.trailer) || {}).id;
  const mkRace = (id, ph) => { Math.random = seeded(64); const r = new C.Race(OV, { numAI: 0, playerGrid: 1, laps: 99, playerModel: id ? model(id) : C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: ph || 'cs' }); r.start(); return r; };
  const placeCar = (c, x, z, h, v) => { c.place(x, z, h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v;
    const M = c.m; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
    c.q = OV.query(c.x, c.z, I0, c.q); c.sPrev = c.q.s; c.dist = c.q.s - OV.startS;
    if (c.tl) { const R = c.tl; R.vx = c.vx; R.vz = c.vz; if (R.next) { R.next.vx = c.vx; R.next.vz = c.vz; } } };
  // by the barrier on the side (1 right, -1 left), th off the road toward it, its nearest corner gap m from it
  const spot = (c, side, th, gap) => { const B = side > 0 ? OV.br[I0] : OV.bl[I0], d0 = side * (B - gap - (c.m.len / 2 * Math.sin(th) + c.m.wid / 2 * Math.cos(th))); return { x: OV.px[I0] + OV.nx[I0] * d0, z: OV.pz[I0] + OV.nz[I0] * d0, h: OV.hd[I0] + side * th }; };
  const _cq = {};
  const room = (c, side) => { const ch = Math.cos(c.h), sh = Math.sin(c.h); let r = 1e9;   // (the nearest corner's room to the barrier: < 0 inside it)
    for (const p of c.corners) { const q = OV.query(c.x + p[0] * ch - p[1] * sh, c.z + p[0] * sh + p[1] * ch, c.q.i, _cq); r = Math.min(r, (side > 0 ? q.br : q.bl) - side * q.d); } return r; };
  const stepR = (race, k) => { for (const c of race.cars) { c.hitWall = 0; c.hitCar = 0; c.hitDebris = 0; } Math.random = seeded(1000 + k); race.step(DT); };
  // a lone car into the barrier at th deg and kmh, stepped as a race does (its own step, then the barrier). Per touch: the change of its kinetic
  // energy with the turning and of its speed along the barrier, the room of its corners after it. o.pre(c): before the first step
  function wall(tx, th, kmh, side, secs, o) {
    return test(tx, () => {
      const c = mkRace().player, P = spot(c, side, th / D, 0.3), F = { tx: OV.tx[I0], tz: OV.tz[I0], mx: side * OV.nx[I0], mz: side * OV.nz[I0] };
      placeCar(c, P.x, P.z, P.h, kmh / 3.6); if (o && o.pre) o.pre(c);
      const m = c.m.mass, I = c.I, E = () => 0.5 * (m * (c.vx * c.vx + c.vz * c.vz) + I * c.w * c.w), vt = () => c.vx * F.tx + c.vz * F.tz, vn = () => c.vx * F.mx + c.vz * F.mz, vIn = Math.hypot(c.vx, c.vz);
      let first = 0, n = 0, dE = -Infinity, dT = -Infinity, deep = Infinity, nan = false, wGl = 0, w1 = null, vt1 = null, v1 = null, exit = null; const tr = [], L = [];
      for (let k = 1; k <= Math.round(secs / DT); k++) {
        c.steer += C.clamp(c.inSteer - c.steer, -6 * DT, 6 * DT); c.step(DT, OV);
        const e0 = E(), t0 = Math.abs(vt()); c.wallX = NaN;
        C.wallCollide(c, OV, true); OV.query(c.x, c.z, c.q.i, c.q);
        const hit = !Number.isNaN(c.wallX);
        if (hit) { n++; if (!first) { first = k; w1 = c.w; vt1 = vt(); v1 = Math.hypot(c.vx, c.vz); } dE = Math.max(dE, E() - e0); dT = Math.max(dT, Math.abs(vt()) - t0); deep = Math.min(deep, room(c, side)); }
        if (!fin(c)) nan = true; if (c.xgl > 0) wGl = Math.max(wGl, Math.abs(c.w));
        c.hitWall = 0; c.hitCar = 0; c.fxWall = 0; tr.push([hit, c.vx, c.vz]); L.push(stateLine(c));
      }
      // the leaving: the last touch before 0.25 s without one; the angle of its way to the barrier then (deg)
      for (let k = 0; k < tr.length && exit == null; k++) if (tr[k][0] && !tr.slice(k + 1, k + 31).some(x => x[0])) exit = Math.atan2(-(tr[k][1] * F.mx + tr[k][2] * F.mz), tr[k][1] * F.tx + tr[k][2] * F.tz) * D;
      const q = OV.query(c.x, c.z, c.q.i, _cq);
      return { first, n, dE, dT, deep, nan, wGl, w1, vt1, v1, vIn, exit, L, st: [q.s, side * q.d, side * wrap(c.h - OV.hd[q.i]), vt(), vn(), side * c.w, c.steer, c.xgl || 0, Math.abs(c.csKc || 0)], end: [q.s, q.d, wrap(c.h - OV.hd[q.i]) * D, Math.hypot(c.vx, c.vz) * 3.6] };
    });
  }
  const WL = [[5, 60], [15, 60], [15, 120], [30, 60], [30, 120], [30, 200], [45, 120], [85, 60], [85, 120], [90, 60], [90, 120], [90, 200], [95, 120]];
  const wl = {}; for (const [th, kmh] of WL) wl[th + '/' + kmh] = { name: th + '/' + kmh, th, r: wall(REAL, th, kmh, 1, 2), l: wall(REAL, th, kmh, -1, 2), s: wall(SIM, th, kmh, 1, 2) };
  {
    const W = Object.values(wl), worst = (fn) => W.reduce((a, b) => (fn(b) > fn(a) ? b : a)), e = worst(x => x.r.dE), t = worst(x => x.r.dT), d = worst(x => -x.r.deep), m = worst(x => dev(x.r.st, x.l.st)), w = worst(x => x.r.wGl);
    ok('Realistična, the barrier, conservation: at no touch (13 scenes: 5 to 95 deg, 60 to 200 km/h) does the car\'s kinetic energy with the turning or its speed along the barrier grow, and no corner is left inside the barrier',
      W.every(x => x.r.n > 0 && x.r.dE <= 1e-6 && x.r.dT <= 1e-9 && x.r.deep >= -1e-6), `energy at a touch at most ${f(e.r.dE / 1000, 6)} kJ (${e.name}), speed along the barrier ${t.r.dT.toExponential(1)} m/s (${t.name}; Simulacija at 90/120 +${f(wl['90/120'].s.dT, 1)} m/s), the deepest corner ${d.r.deep.toExponential(1)} m (${d.name})`);
    const sq = ['90/60', '90/120', '90/200'].map(k => wl[k].r);
    ok('Realistična, the barrier, symmetry: the left barrier gives the mirror image of the right one to 1e-9 (all 13 scenes: also 15, 30, 85 and 95 deg); square into it (90 deg) the car neither turns nor slides along it',
      W.every(x => dev(x.r.st, x.l.st) <= 1e-9) && sq.every(x => Math.abs(x.w1) <= 1e-9 && Math.abs(x.vt1) <= 1e-9), `left and right off by at most ${dev(m.r.st, m.l.st).toExponential(1)} (${m.name}); 90 deg at 120 km/h: yaw ${f(sq[1].w1 * D, 3)} deg/s, along the barrier ${f(sq[1].vt1, 3)} m/s (Simulacija ${f(wl['90/120'].s.w1 * D, 1)} deg/s, ${f(wl['90/120'].s.vt1, 2)} m/s)`);
    const ex = ['15/120', '30/120', '30/200'].map(k => wl[k].r.exit), slow = sq.map(x => x.v1 / x.vIn);
    ok('Realistična, the barrier, limits: no NaN, never faster than 9 rad/s with the grip lost; a glancing touch slower than its threshold (5 deg at 60 km/h) is Simulacija\'s to the last digit up to and with the first touch (but for the time of its sliding, ogrT), then it leaves the barrier within 0.6 s (the run after a knock, js/trki/drsenje.js), where Simulacija\'s stays on it, a harder one its own; at 15 to 30 deg and 120 to 200 km/h the car leaves the barrier at 1 to 5 deg (Simulacija: under 1 deg); square into it it keeps under a tenth of its speed',
      W.every(x => !x.r.nan && !x.l.nan && x.r.wGl <= 9 + 1e-9) && wl['5/60'].r.first === wl['5/60'].s.first && same(wl['5/60'].r.L.slice(0, wl['5/60'].r.first).map(l => l.replace(/;ogrT=[^;]*/, '')), wl['5/60'].s.L.slice(0, wl['5/60'].s.first)) && wl['5/60'].r.exit > 0 && wl['5/60'].r.exit < 3 && wl['5/60'].r.n < 72 && wl['5/60'].s.n > 144 && W.filter(x => x.th > 5).every(x => !same(x.r.L, x.s.L)) && ex.every(x => x > 1 && x < 5) && slow.every(x => x < 0.1),
      `5/60: ${wl['5/60'].r.n} steps on the barrier, off it at ${f(wl['5/60'].r.exit, 2)} deg (Simulacija ${wl['5/60'].s.n} steps), after 2 s ${f(wl['5/60'].r.end[3], 1)} km/h (Simulacija ${f(wl['5/60'].s.end[3], 1)}); leaving at ${ex.map(x => f(x, 2)).join(' / ')} deg (Simulacija ${['15/120', '30/120', '30/200'].map(k => f(wl[k].s.exit, 2)).join(' / ')}); square: ${slow.map(x => f(x * 100, 1)).join(' / ')} % of the speed left; the fastest turn with the grip lost ${f(w.r.wGl, 2)} rad/s (${w.name})`);
  }

  // the barrier with the car sliding or spinning: on its way at th deg to the barrier, its nose hb deg off the road (not on its way), turning at
  // w0 rad/s, its nearest corner 0.3 m from the barrier. Per step with a touch, by the hit the barrier records: a knock (faster than
  // Realistična's threshold V0: its own rule, Core wallR) or leaning on it (slower: Simulacija's rule in every version), and the change of the
  // kinetic energy with the turning in each; a touch without a push (a hit recorded, the speeds and the turning as before it); the damage the
  // hits stand for (wallCollide: 2.8 % a m/s over 2.5); the state right after the first touch (st1) and at the end (st), seen from the barrier; the
  // fastest turn right after a touch, whatever the grip (wT). o.id, o.ph: the model and the physics (BURJA R7, the classic); o.pre(c): before the first step
  const V0 = 1.5;
  function skid(tx, th, hb, kmh, w0, side, secs, o) {
    return test(tx, () => {
      const c = mkRace(o && o.id, o && o.ph).player, B = side > 0 ? OV.br[I0] : OV.bl[I0], F = { tx: OV.tx[I0], tz: OV.tz[I0], mx: side * OV.nx[I0], mz: side * OV.nz[I0] }, v = kmh / 3.6, a = OV.hd[I0] + side * th / D;
      const d0 = side * (B - 0.3 - Math.max(...c.corners.map(p => p[0] * Math.sin(hb / D) + side * p[1] * Math.cos(hb / D))));
      placeCar(c, OV.px[I0] + OV.nx[I0] * d0, OV.pz[I0] + OV.nz[I0] * d0, OV.hd[I0] + side * hb / D, v); c.vx = Math.cos(a) * v; c.vz = Math.sin(a) * v; c.w = side * w0; if (o && o.pre) o.pre(c);
      const m = c.m.mass, I = c.I, E = () => 0.5 * (m * (c.vx * c.vx + c.vz * c.vz) + I * c.w * c.w), vt = () => c.vx * F.tx + c.vz * F.tz, vn = () => c.vx * F.mx + c.vz * F.mz;
      let n = 0, nK = 0, nL = 0, dEK = -Infinity, dEL = -Infinity, deep = Infinity, nan = false, wGl = 0, wT = 0, ni = 0, niHit = 0, dmg = 0, dmgNi = 0, st1 = null;
      for (let k = 1; k <= Math.round(secs / DT); k++) {
        c.steer += C.clamp(c.inSteer - c.steer, -6 * DT, 6 * DT); c.step(DT, OV);
        const u = [c.vx, c.vz, c.w], e0 = E(); c.wallX = NaN; c.hitWall = 0;
        C.wallCollide(c, OV, true); OV.query(c.x, c.z, c.q.i, c.q);
        if (!Number.isNaN(c.wallX)) { const h = c.hitWall, dE = E() - e0, d = Math.max(0, h - 2.5) * 0.028; n++; dmg += d; deep = Math.min(deep, room(c, side)); wT = Math.max(wT, Math.abs(c.w));
          if (h > V0) { nK++; dEK = Math.max(dEK, dE); } else if (h > 0) { nL++; dEL = Math.max(dEL, dE); }
          if (h > 0 && c.vx === u[0] && c.vz === u[1] && c.w === u[2]) { ni++; niHit = Math.max(niHit, h); dmgNi += d; }
          if (!st1) st1 = [side * c.w, vt(), vn()]; }
        if (!fin(c)) nan = true; if (c.xgl > 0) wGl = Math.max(wGl, Math.abs(c.w));
        c.hitWall = 0; c.hitCar = 0; c.fxWall = 0;
      }
      const q = OV.query(c.x, c.z, c.q.i, _cq);
      return { n, nK, nL, dEK, dEL, deep, nan, wGl, wT, ni, niHit, dmg, dmgNi, st1, st: [q.s, side * q.d, side * wrap(c.h - OV.hd[q.i]), vt(), vn(), side * c.w, c.steer, c.xgl || 0, Math.abs(c.csKc || 0)] };
    });
  }
  const SK = [];
  for (const th of [20, 30, 45, 60, 90]) for (const off of [-60, -30, -10, 10, 30, 60]) for (const kmh of [100, 200]) for (const w0 of [0, 2, -2, 4, -4]) {
    const g = (tx, side) => skid(tx, th, th + off, kmh, w0, side, 3), d1 = (p, q) => p.st1 && q.st1 ? Math.max(...p.st1.map((y, i) => Math.abs(y - q.st1[i]))) : NaN;
    const x = { name: `${th}/${th + off}/${kmh}/${w0}`, w0, r: g(REAL, 1), l: g(REAL, -1), s: g(SIM, 1), sl: g(SIM, -1) };
    x.m1 = d1(x.r, x.l); x.m = dev(x.r.st, x.l.st); x.sm = dev(x.s.st, x.sl.st); SK.push(x);
  }
  {
    const two = (x, fn) => Math.max(fn(x.r), fn(x.l)), worst = (fn, L) => (L || SK).reduce((a, b) => (fn(b) > fn(a) ? b : a)), sum = (fn) => SK.reduce((a, b) => a + fn(b), 0), both = (fn) => SK.every(x => fn(x.r) && fn(x.l));
    const k = worst(x => two(x, y => y.dEK)), e = worst(x => two(x, y => y.dEL)), es = worst(x => Math.max(x.s.dEK, x.s.dEL)), d = worst(x => two(x, y => -y.deep));
    ok('Realistična, the barrier, sliding and spinning, conservation (300 scenes at both barriers: on its way at 20 to 90 deg to the barrier, the nose 10 to 60 deg off its way, 100 and 200 km/h, turning at 0, 2 and 4 rad/s either way): nothing NaN, no corner left inside, a knock (a touch faster than 1.5 m/s: its own rule) never adds kinetic energy with the turning, and neither does leaning on the barrier (slower: Simulacija\'s rule, and where that would add energy the same push as a rigid body takes it; to 1e-4 J)',
      both(y => y.n > 0 && !y.nan && y.deep >= -1e-6 && y.dEK <= 1e-6 && y.dEL <= 1e-4) && sum(x => x.r.nK) >= 800,   // (863 at one barrier: a knock counts only where the barrier pushed, 27. 11. 2026; with the 376 recorded without a push 1239 before)
      `${sum(x => x.r.nK + x.l.nK)} knocks: at most ${f(two(k, y => y.dEK), 6)} J (${k.name}); ${sum(x => x.r.nL + x.l.nL)} leaning touches: at most ${two(e, y => y.dEL).toExponential(1)} J (${e.name}; Simulacija at a touch ${f(Math.max(es.s.dEK, es.s.dEL) / 1000, 2)} kJ, ${es.name}); the deepest corner ${(-two(d, y => -y.deep)).toExponential(1)} m`);
    const w = worst(x => two(x, y => y.wGl)), cap = SK.filter(x => two(x, y => y.wGl) >= 9 - 1e-9), cap0 = cap.filter(x => !x.w0);
    ok('Realistična, the barrier, sliding and spinning, limits: with the grip lost the car never turns faster than 9 rad/s, also when a corner then leans on the barrier, and the limit is at work (reached in at least 60 of the scenes, 10 of them without turning at the start)',
      both(y => y.wGl <= 9 + 1e-9) && cap.length >= 60 && cap0.length >= 10, `the fastest ${f(two(w, y => y.wGl), 6)} rad/s (${w.name}); at the limit in ${cap.length} scenes, ${cap0.length} of them without turning at the start`);
    const off = (fn, L) => L.filter(x => !(fn(x) <= 1e-9)), S0 = SK.filter(x => !x.w0), ST = SK.filter(x => x.w0), o1 = off(x => x.m1, ST), oE = off(x => x.m, ST), top = (fn, L) => fn(worst(fn, L));
    ok('Realistična, the barrier, sliding and spinning, symmetry: the left barrier gives the mirror image of the right one to 1e-9 right after the first touch and at the end in every scene, without turning at the start (60) and turning (240): two corners at the barrier in one step are handled one after the other, and a car on the left half of the road takes them in the mirror image\'s order (wallCollide)',
      !off(x => x.m1, S0).length && !off(x => x.m, S0).length && !o1.length && !oE.length,
      `without turning off by at most ${top(x => x.m1, S0).toExponential(1)} / ${top(x => x.m, S0).toExponential(1)}; turning: ${o1.length} / ${oE.length} of ${ST.length} off (at most ${f(top(x => x.m1, ST), 3)} / ${f(top(x => x.m, ST), 3)}: ${worst(x => x.m, ST).name}); Simulacija at the end: ${off(x => x.sm, SK).length} of ${SK.length} off (${off(x => x.sm, S0).length} without turning)`);
    const N = sum(x => x.r.n + x.l.n), NI = sum(x => x.r.ni + x.l.ni), DM = sum(x => x.r.dmg + x.l.dmg), DN = sum(x => x.r.dmgNi + x.l.dmgNi), h = worst(x => two(x, y => y.niHit)), NS = sum(x => x.s.ni + x.sl.ni);
    ok('Realistična, the barrier, no push, no blow (a corner swings into the barrier faster than 1.5 m/s while the middle of its patch does not close on it: nothing pushes the car, so no hit is recorded and nothing is damaged; docs/trki-realizem.md, »Robni primer brez sunka«): no step with a hit and the speeds and the turning as they were, in Realistična and in Simulacija',
      NI === 0 && DN === 0 && !NS, `${NI} of ${N} steps with a touch (${f(100 * NI / N)} %), ${f(100 * DN / DM)} % of the damage; the fastest ${f(two(h, y => y.niHit))} m/s (${h.name}); Simulacija ${NS} of ${sum(x => x.s.n + x.sl.n)}`);
  }

  // the barrier by the weights (the independent check, 12. 11. 2026: leaning on the barrier, the whole push into the speed and 0.3 of it into the
  // turn, added up to 53,9 kJ a touch to a heavy vehicle, also with no turning at the start; the checks above have BURJA R7 only): MRAVLJA (165
  // kg), BURJA R7, TITAN (5300 kg) and KAMEN PUŠČAVA (7000 kg), the nose square or nearly so to the barrier, 120 and 200 km/h
  {
    const SH = [];
    for (const id of ['mravlja', 'rally', 'titan', 'kamen']) for (const [th, hb] of [[45, 90], [30, 90], [60, 120], [20, 60]]) for (const kmh of [120, 200]) for (const w0 of [0, 3, -3])
      SH.push({ name: `${id} ${th}/${hb}/${kmh}/${w0}`, id, w0, r: skid(REAL, th, hb, kmh, w0, 1, 3, { id }), s: skid(SIM, th, hb, kmh, w0, 1, 3, { id }) });
    const worst = (fn, L) => (L || SH).reduce((a, b) => (fn(b) > fn(a) ? b : a)), k = worst(x => x.r.dEK), e = worst(x => x.r.dEL), HV = SH.filter(x => x.id === 'titan' || x.id === 'kamen'), S0 = SH.filter(x => !x.w0), nl = (L) => L.reduce((a, x) => a + x.r.nL, 0), e0 = worst(x => x.r.dEL, S0);
    ok('Realistična, the barrier by the weights (96 scenes: MRAVLJA, BURJA R7, TITAN and KAMEN PUŠČAVA, 165 to 7000 kg; on its way at 20 to 60 deg to the barrier with the nose square or nearly so to it, 120 and 200 km/h, turning at 0 and 3 rad/s either way): nothing NaN, no corner left inside, neither a knock nor leaning on the barrier ever adds kinetic energy with the turning (to 1e-4 J); the scenes do lean (the heavy vehicles in at least 2000 touches, the scenes without turning at the start in at least 1000)',
      SH.every(x => x.r.n > 0 && !x.r.nan && x.r.deep >= -1e-6 && x.r.dEK <= 1e-6 && x.r.dEL <= 1e-4) && nl(HV) >= 2000 && nl(S0) >= 1000,
      `${SH.reduce((a, x) => a + x.r.nK, 0)} knocks: at most ${k.r.dEK.toExponential(1)} J (${k.name}); ${nl(SH)} leaning touches (${nl(HV)} of the heavy vehicles, ${nl(S0)} without turning at the start): at most ${e.r.dEL.toExponential(1)} J (${e.name}), without turning at the start ${e0.r.dEL.toExponential(1)} J (${e0.name})`);
    // the yaw rate after a touch of the barrier, whichever car (the independent check: the new physics left the barrier at up to 52 rad/s, a car
    // rolling over at up to 14, the classic with its grip whole over 9 too: the limit was for a classic car with its grip lost only)
    const SW = [], rl = (c) => { c.rl = { t: 0, T: 1.58, turns: 2, dir: 1, H: 1.5, k: 0 }; };
    for (const [id, ph] of [['rally', 'nova'], ['mravlja', 'nova'], ['titan', 'nova'], ['formula', 'nova'], ['mravlja', 'cs']]) for (const th of [20, 45, 90]) for (const off of [-60, 60]) for (const kmh of [100, 200]) for (const w0 of [0, 4, -4, 8, -8])
      SW.push({ name: `${id} ${ph} ${th}/${th + off}/${kmh}/${w0}`, g: ph === 'nova' ? 'nova' : 'cs', r: skid(REAL, th, th + off, kmh, w0, 1, 3, { id, ph }), s: skid(SIM, th, th + off, kmh, w0, 1, 3, { id, ph }) });
    for (const id of ['rally', 'titan']) for (const th of [20, 30, 45, 60, 90]) for (const off of [-30, 30]) for (const kmh of [100, 200]) for (const w0 of [4, -4, 8, -8])
      SW.push({ name: `${id} rolling over ${th}/${th + off}/${kmh}/${w0}`, g: 'rl', r: skid(REAL, th, th + off, kmh, w0, 1, 2, { id, pre: rl }), s: skid(SIM, th, th + off, kmh, w0, 1, 2, { id, pre: rl }) });
    const G = (g) => SW.filter(x => x.g === g), top = (g, v) => G(g).reduce((a, b) => (b[v].wT > a[v].wT ? b : a)), over = (g) => G(g).filter(x => x.s.wT > 9.001).length;
    ok('Realistična, the barrier, the yaw rate after a touch whichever car (460 scenes: the new physics, BURJA R7, MRAVLJA, TITAN and FORMULA ORKAN, and the classic MRAVLJA sliding and spinning at up to 8 rad/s into the barrier at 100 and 200 km/h; BURJA R7 and TITAN rolling over into it): right after a touch no car turns faster than 9 rad/s, nothing NaN; Simulacija leaves the barrier faster than that in at least 30 scenes of the new physics and 5 of a car rolling over',
      SW.every(x => x.r.n > 0 && !x.r.nan && x.r.wT <= 9 + 1e-9) && over('nova') >= 30 && over('rl') >= 5,
      ['nova', 'cs', 'rl'].map(g => `${g}: at most ${f(top(g, 'r').r.wT, 3)} rad/s (${top(g, 'r').name}); Simulacija ${f(top(g, 's').s.wT, 2)} rad/s (${top(g, 's').name}), over 9 in ${over(g)} of ${G(g).length}`).join('; '));
  }

  // a thing by the road (Race.setProps: cone, tyre, bale, bstack, lamp) in the car's way, off m off its line; beside it the same run without the
  // thing (the twin). loss: the speed lost to the twin at the last touch, % of the speed before the first. n: the steps with a touch; vo: the
  // thing's speed after the last one against the car's; rise: how high it goes, m; most: the loss that the knock of the two masses can take at
  // most, (1 + e) m / (M + m), % (a stack: the e of its bales). o.pre(c): before the first step; o.id: the model
  function prop(tx, kind, kmh, off, secs, o) {
    return test(tx, () => {
      const mk = (withProp) => { const race = mkRace(o && o.id), P = race.player; placeCar(P, OV.px[I0], 0, 0, kmh / 3.6); if (o && o.pre) o.pre(P);
        if (withProp) { race.setProps([{ kind, x: P.x, z: P.z, yaw: 0, col: 0, i: I0 }], null); const K = race.props[0].K, ahead = P.circles[P.circles.length - 1] + P.rad + (K.reach || K.rh) + 0.6;
          race.setProps([{ kind, x: P.x + ahead, z: off, yaw: 0, col: 0, i: I0 }], null); }
        return race; };
      const A = mk(true), B = mk(false), P = A.player, Q = B.player, L = [], b = A.props[0], K = b.K, y0 = b.y, most = 100 * (K.kick || 1 + (K.e || 0.12)) * K.m / (P.m.mass + (P.fuelKg || 0) + K.m);
      let first = 0, last = 0, fast = -Infinity, v0 = 0, st1 = null, nan = false, loss = 0, n = 0, vo = 0, rise = 0;
      for (let k = 1; k <= Math.round(secs / DT); k++) {
        const vb = Math.hypot(P.vx, P.vz); stepR(A, k); stepR(B, k); rise = Math.max(rise, b.y - y0);
        if (P.hitDebris > 0) { last = k; n++; vo = Math.hypot(b.vx, b.vz) / Math.hypot(P.vx, P.vz); if (!first) { first = k; v0 = vb; st1 = sv(P); } loss = (Math.hypot(Q.vx, Q.vz) - Math.hypot(P.vx, P.vz)) / v0 * 100; }
        fast = Math.max(fast, Math.hypot(P.vx, P.vz) - Math.hypot(Q.vx, Q.vz)); if (!fin(P)) nan = true;
        L.push(stateLine(P) + '|' + stateLine(A.props[0]) + (P.tl ? '|' + stateLine(P.tl) : ''));
      }
      return { first, last, loss, fast, nan, st1, L, n, vo, rise, most, end: [loss, P.x, P.z, P.h * D, Math.hypot(P.vx, P.vz) * 3.6] };
    });
  }
  // the first touch of a thing by the road, the car's and the thing's energy (fizika-5, 27. 11.): gain: what the car and the thing have more after
  // the step of the first touch than they came with, J (the car against its twin without the thing; with its yaw and its fuel; a stack: the sum
  // of its pieces); side: the pieces' largest speed across the car's way, m/s; dz, dw: the car's speed across its way and its yaw rate got in the
  // touch. mv [vx, vz, z0, gap]: the thing comes moving (its own speed, where it starts beside the car's line, how far ahead of the touch)
  function touch(tx, kind, kmh, mv) {
    return test(tx, () => {
      const mk = (withProp) => { const race = mkRace(), P = race.player; placeCar(P, OV.px[I0], 0, 0, kmh / 3.6);
        if (withProp) { race.setProps([{ kind, x: P.x, z: P.z, yaw: 0, col: 0, i: I0 }], null); const K = race.props[0].K, ahead = P.circles[P.circles.length - 1] + P.rad + (K.reach || K.rh) + (mv ? mv[3] : 0.6);
          race.setProps([{ kind, x: P.x + ahead, z: mv ? mv[2] : 0, yaw: 0, col: 0, i: I0 }], null); if (mv) { const b = race.props[0]; b.vx = mv[0]; b.vz = mv[1]; b.sleep = false; } }
        return race; };
      const A = mk(true), B = mk(false), P = A.player, Q = B.player, b = A.props[0];
      const E = (c) => { const m = c.m.mass + (c.fuelKg || 0); return 0.5 * m * (c.vx * c.vx + c.vz * c.vz) + 0.5 * c.I * m / c.m.mass * c.w * c.w; }, eT = (L) => L.reduce((a, p) => a + 0.5 * p.K.m * (p.vx * p.vx + p.vz * p.vz), 0);
      for (let k = 1; k <= Math.round(2 / DT); k++) {
        const e0 = eT([b]), v0 = Math.hypot(b.vx, b.vz); stepR(A, k); stepR(B, k);
        if (P.hitDebris > 0) { const L = b.dead && b.parts ? b.parts : [b]; return { k, parts: L.length, gain: E(P) - E(Q) + eT(L) - e0, side: Math.max(...L.map(p => Math.abs(p.vz))), dz: P.vz - Q.vz, dw: P.w - Q.w, dx: P.vx - Q.vx, v0, v1: Math.hypot(b.vx, b.vz), nan: !fin(P) }; }
      }
      return null;
    });
  }
  {
    const s5 = touch(REAL, 'isign', 5), s120 = touch(REAL, 'isign', 120), q5 = touch(SIM, 'isign', 5), q120 = touch(SIM, 'isign', 120), mv = touch(REAL, 'bale', 60, [16, 0, 0, 0.05]), mb = touch(REAL, 'bboard', 60, [16, 0, 0, 0.05]);
    ok('Realistična, a stack that a slow car touches (a board on three blocks, isign, at 5 km/h): the car and the pieces together have no more energy than the car came with (1 J) and the pieces fly apart slower than the stack\'s own scatter (under 3 m/s); a hard hit (120 km/h) scatters them as in Simulacija (within 2 %: since M4 the air slows what flies); Simulacija is as it was (its slow touch still flings them, 3 m/s or more)',
      !!(s5 && s120 && q5 && q120) && s5.parts === 4 && !s5.nan && !s120.nan && s5.gain <= 1 && s5.side < 3 && s120.side >= 3 && Math.abs(s120.side - q120.side) <= 0.02 * q120.side && q5.side >= 3,
      s5 && s120 && q5 && q120 ? `5 km/h: the pair ${f(s5.gain, 1)} J, the pieces sideways up to ${f(s5.side)} m/s (Simulacija ${f(q5.gain, 1)} J, ${f(q5.side)} m/s); 120 km/h: ${f(s120.side)} m/s (Simulacija ${f(q120.side)})` : 'no touch');
    ok('Realistična, a thing the car catches up with (sliding ahead at 16 m/s, the car at 60 km/h): a bale goes on faster than it came (since M4 nothing holds its speed), a braking board (its legs in the ground: K.vmax, 8 m/s) is held below the speed it came with, and neither pushes the car on: the car is no faster than its twin without the thing (1e-9) and the car and the thing together have no more energy than before the touch',
      !!mv && !!mb && mv.v1 > mv.v0 && mb.v1 < mb.v0 && [mv, mb].every(q => !q.nan && q.v0 < 60 / 3.6 && q.dx <= 1e-9 && q.gain <= 1e-6),
      mv && mb ? [['the bale', mv], ['the board', mb]].map(([n, q]) => `${n} ${f(q.v0)} to ${f(q.v1)} m/s; the car against its twin ${q.dx.toExponential(1)} m/s; the pair ${f(q.gain, 1)} J`).join('; ') : 'no touch');
  }
  const KINDS = ['cone', 'tyre', 'bale', 'bstack', 'lamp'], pr = {};
  for (const kind of KINDS) for (const kmh of [60, 120, 200]) pr[kind + '-' + kmh] = { name: kind + '-' + kmh, kind, r: prop(REAL, kind, kmh, 0, 1.2), a: kind === 'bstack' ? null : prop(REAL, kind, kmh, 0.6, 1.2), b: kind === 'bstack' ? null : prop(REAL, kind, kmh, -0.6, 1.2) };
  {
    const Pq = Object.values(pr), fa = Pq.reduce((a, b) => (b.r.fast > a.r.fast ? b : a)), off = Pq.filter(x => x.a), dm = (x) => (x.a.st1 && x.b.st1 && x.a.first === x.b.first ? dev(mir(x.a.st1), x.b.st1) : Infinity), m = off.reduce((a, b) => (dm(b) > dm(a) ? b : a));
    const l = (k) => pr[k].r.loss, sim = prop(SIM, 'cone', 120, 0, 1.2);
    ok('Realistična, the things by the road: a cone, a tyre, a bale, a stack of bales and a lamp post never speed the car up (15 scenes: 60, 120, 200 km/h, beside each the same run without the thing); 0.6 m off the car\'s line to the left and to the right gives mirror images at the first touch (1e-9); no NaN',
      Pq.every(x => x.r.first > 0 && !x.r.nan && x.r.fast <= 1e-9) && off.every(x => dm(x) <= 1e-9 && !x.a.nan && !x.b.nan), `the most gained on the twin ${fa.r.fast.toExponential(1)} m/s (${fa.name}); left and right off by at most ${dm(m).toExponential(1)} (${m.name})`);
    ok('Realistična, the things by the road, limits: the car loses the speed the thing\'s mass takes: a cone under 0.5 %, a bale under 3.5 %, the heavier thing more at the same speed (cone, tyre, bale, stack) and none more than the knock of the two masses can take, (1 + e) m / (M + m), at 60, 120 and 200 km/h (up to M4 the thing\'s speed was held at 18 m/s: less at 200 than at 60); Simulacija takes 20 times more at a cone',
      [60, 120, 200].every(v => l('cone-' + v) > 0 && l('cone-' + v) < 0.5 && l('bale-' + v) < 3.5 && l('cone-' + v) < l('tyre-' + v) && l('tyre-' + v) < l('bale-' + v) && l('bale-' + v) < l('bstack-' + v)) && Pq.every(x => x.r.loss <= x.r.most) && sim.loss > 20 * l('cone-120'),
      `60 / 120 / 200 km/h: ${KINDS.map(k => `${k} ${[60, 120, 200].map(v => f(l(k + '-' + v), 2)).join(' / ')} (at most ${f(pr[k + '-60'].r.most, 2)}) %`).join('; ')}; Simulacija, a cone at 120: ${f(sim.loss, 2)} %`);
    // M4 (25. 12.; docs/trki-realizem.md, 20): up to then a cone touched the car in 26 to 30 steps, rose 3.6 m and flew off at 18 m/s at most: a car at 200 km/h drove through it
    const li = off.filter(x => x.kind !== 'lamp'), all = li.flatMap(x => [x.r, x.a, x.b]), lo = (q) => `${f(Math.min(...q))} to ${f(Math.max(...q))}`;
    ok('Realistična, a light thing is knocked away, not pushed along at the bumper (M4): a cone, a tyre and a bale, dead ahead and 0.6 m off the car\'s line to either side, at 60, 120 and 200 km/h, touch the car in one step; dead ahead they leave faster than the car, 1 to 1.4 times its speed (the goals with sources: 1 to 1.8), and none rises over 2.3 m',
      li.length === 9 && all.every(q => q.n === 1 && q.rise < 2.3) && li.every(x => x.r.vo >= 1 && x.r.vo < 1.4),
      `steps ${lo(all.map(q => q.n))}; the speed dead ahead ${lo(li.map(x => x.r.vo))} of the car's; the rise ${lo(all.map(q => q.rise))} m`);
    // M4: the barrier held a thing while its middle was under the fence's top (3.2 m); a lamp post's middle stands 4 m up: it went 5.4 m through the fence and was set back in one step once it lay lower (propStep)
    const pole = (tx, kind, side, kmh) => test(tx, () => {
      const r = mkRace(), P = r.player, h = side * 20 * Math.PI / 180, z0 = side * 1.3, q = {}; placeCar(P, OV.px[I0], z0, h, kmh / 3.6);
      const ahead = P.circles[P.circles.length - 1] + P.rad + 0.8; r.setProps([{ kind, x: P.x + Math.cos(h) * ahead, z: z0 + Math.sin(h) * ahead, yaw: 0, col: 0, i: I0 }], null);
      const b = r.props[0]; let over = -Infinity, jump = 0, hit = 0;
      for (let k = 1; k <= 480; k++) { const x = b.x, z = b.z, v = Math.hypot(b.vx, b.vz); stepR(r, k); if (P.hitDebris > 0) hit++; OV.query(b.x, b.z, I0, q);
        over = Math.max(over, Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) + b.K.rh); if (hit && !(P.hitDebris > 0)) jump = Math.max(jump, Math.hypot(b.x - x, b.z - z) - Math.max(v, Math.hypot(b.vx, b.vz)) * DT); }
      return { over, jump, hit }; });
    const po = ['lamp', 'mlamp'].flatMap(k => [1, -1].flatMap(s => [120, 200].map(v => pole(REAL, k, s, v)))), wo = (w) => Math.max(...po.map(p => p[w]));
    ok('Realistična, a lamp post knocked at the barrier stays inside it (M4): a heavy and a light one, 1.9 m from the barrier, the car 20 deg toward it at 120 and 200 km/h, to the left and to the right, never stand over 2 cm beyond its line and are never set back by over 5 cm in a step',
      po.length === 8 && po.every(p => p.hit > 0 && p.over < 0.02 && p.jump < 0.05), `beyond the line at most ${f(wo('over'), 3)} m, set back at most ${f(wo('jump'), 3)} m a step`);
  }

  // a loose part (Race.spawnDebris: shed by a car 12 m ahead at the same speed) in the car's way; beside it the same run without the part (the
  // twin). n: the steps with a touch; loss: the speed lost to the twin at the last touch, % of the speed before the first. o.pre(c): before the
  // first step; o.id: the model; o.rnd: other random numbers in the steps (the part's flight to the car is the same: its throw has its own)
  function part(tx, name, kmh, secs, o) {
    return test(tx, () => {
      const v = kmh / 3.6, mk = (withPart) => { const race = mkRace(o && o.id), P = race.player; placeCar(P, OV.px[I0], 0, 0, v); if (o && o.pre) o.pre(P);
        if (withPart) { const Dn = new C.Car(C.MODELS[4], { phys: 'cs' }); placeCar(Dn, P.x + 12, 0, 0, v); race.spawnDebris(Dn, name, seeded(7)); }
        return race; };
      const A = mk(true), B = mk(false), P = A.player, Q = B.player, L = [];
      let first = 0, n = 0, fast = -Infinity, v0 = 0, nan = false, loss = 0;
      for (let k = 1; k <= Math.round(secs / DT); k++) {
        const vb = Math.hypot(P.vx, P.vz);
        for (const r of [A, B]) { for (const c of r.cars) { c.hitWall = 0; c.hitCar = 0; c.hitDebris = 0; } Math.random = seeded(((o && o.rnd) || 1000) + k); r.step(DT); }
        if (P.hitDebris > 0) { n++; if (!first) { first = k; v0 = vb; } loss = (Math.hypot(Q.vx, Q.vz) - Math.hypot(P.vx, P.vz)) / v0 * 100; }
        fast = Math.max(fast, Math.hypot(P.vx, P.vz) - Math.hypot(Q.vx, Q.vz)); if (!fin(P)) nan = true;
        L.push(stateLine(P) + (P.tl ? '|' + stateLine(P.tl) : ''));   // (the car and its trailer; the part's own spin after a knock is random in every version)
      }
      return { first, n, loss, fast, nan, L, end: [loss, P.x, P.z, P.h * D, Math.hypot(P.vx, P.vz) * 3.6] };
    });
  }
  const PARTS = [['hood', 120], ['hood', 200], ['bumperF', 120], ['bumperF', 200], ['trunk', 60], ['trunk', 120]], pt = {};
  for (const [name, kmh] of PARTS) pt[name + '-' + kmh] = { name: name + '-' + kmh, r: part(REAL, name, kmh, 2), r2: part(REAL, name, kmh, 2, { rnd: 5000 }), s: part(SIM, name, kmh, 2), s2: part(SIM, name, kmh, 2, { rnd: 5000 }) };
  {
    const Pq = Object.values(pt), lyS = part(SIM, 'hood', 60, 3), lyR = part(REAL, 'hood', 60, 3);
    ok('Realistična, a loose part in the way: a bonnet, a front bumper and a boot lid shed by a car ahead (6 scenes: 60 to 200 km/h, beside each the same run without the part) take the speed their mass takes: under 1.6 % and less than half of what Simulacija takes; the car is never faster than without the part, nothing NaN; the knock takes no random number (other random numbers in the steps: the car\'s state after every step is the same, while Simulacija\'s car twitches by chance from the knock\'s step on); a part lying on the road (a bonnet at 60 km/h) is run over as in Simulacija, to the last digit',
      Pq.every(x => x.r.first > 0 && x.r.first === x.s.first && !x.r.nan && !x.s.nan && x.r.loss > 0.05 && x.r.loss < 1.6 && x.s.loss > 2 * x.r.loss && x.r.fast <= 1e-9 && same(x.r.L, x.r2.L) && firstDiff(x.s.L, x.s2.L) === x.s.first)
        && lyS.n > 0 && lyS.first > 60 && same(lyS.L, lyR.L),
      `the loss, Realistična / Simulacija: ${Pq.map(x => `${x.name} ${f(x.r.loss, 2)} / ${f(x.s.loss, 2)} % (step ${x.r.first}, ${x.r.n} / ${x.s.n} touches)`).join('; ')}; lying (hood-60): run over at step ${lyS.first}, ${f(lyR.loss, 2)} / ${f(lyS.loss, 2)} %`);
  }

  // -- no touch: a car that touches nothing drives the same to the last digit whatever the choice. Two races side by side, the same but for the
  // choice: cv 1 and cv 6, each in a core of its own (the default is cv 1: the choice, above), the whole state after every step (raceState: the
  // race, the cars, the debris). mk(K): the race in that core; o.drive(K, race, k): a driver in place of the autopilot; o.more(race): more state
  const C1 = loadCore(), C6 = loadCore(), KS = [C1, C6]; C1.setTest(SIM); C6.setTest(REAL);
  function twin(mk, secs, o) {
    const R = KS.map(mk), P = R.map(r => r.player);
    let touch = 0, diff = 0, fld = '', vmax = 0, hw = 0, wallAt = 0, pit = 0;
    for (let k = 1; k <= Math.round(secs / DT); k++) {
      const L = R.map((r, j) => { for (const c of r.cars) c.hitCar = c.hitWall = c.hitDebris = 0; Math.random = seeded(1000 + k);
        if (o && o.drive) o.drive(KS[j], r, k); else KS[j].aiControl(P[j], r, DT); r.step(DT); return raceState(r) + (o && o.more ? '\n' + o.more(r) : ''); });
      if (!touch && P.some(c => c.hitCar || c.hitWall || c.hitDebris || c.xgl || c.cSx || c.cSz || c.csKc)) touch = k;
      if (!diff && L[0] !== L[1]) { diff = k; fld = field(L[0], L[1]); }
      if (!wallAt && P[0].hitWall > 0) wallAt = k;
      vmax = Math.max(vmax, P[0].speed); hw = Math.max(hw, P[0].hitWall, P[1].hitWall); if (P[0].inPit && P[1].inPit) pit++;
    }
    return { R, P, touch, diff, fld, vmax, hw, wallAt, pit };
  }
  const raceOn = (K, tid, o) => { Math.random = seeded(64); const r = new K.Race(new K.Track(K.TRACKS.find(d => d.id === tid)), Object.assign({ numAI: 0, playerGrid: 1, laps: 99, playerModel: K.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }, o)); r.start(); return r; };
  // off the road from t0 to t1 s (the wheel hard over, full throttle), the autopilot otherwise
  const into = (t0, t1, dir) => (K, r, k) => { const c = r.player, t = k * DT; if (t >= t0 && t < t1) { c.inSteer = dir || -1; c.inThr = 1; c.inBrk = 0; c.inHand = 0; c.digitalSteer = true; } else { c.digitalSteer = false; K.aiControl(c, r, DT); } };
  // alone on a real track, cones standing by the barriers
  function solo(tid, o) {
    const pl = (r) => r.props.map(b => stateLine(b)).join('\n'); let p0 = null;
    const t = twin((K) => { const r = raceOn(K, tid, { phys: o.phys || 'cs', rain: o.rain || 0 }), T = r.track, list = [];
      for (let i = 0, n = 0; i < T.N; i += 25, n++) { const sd = n % 2 ? 1 : -1, B = sd > 0 ? T.br[i] : T.bl[i], w = T.wa ? T.wa[i] : T.w; if (B - 0.6 > w + 1.2) list.push({ kind: 'cone', x: T.px[i] + T.nx[i] * sd * (B - 0.6), z: T.pz[i] + T.nz[i] * sd * (B - 0.6), yaw: 0, col: 0, i }); }
      r.setProps(list, null); if (p0 == null) p0 = pl(r); return r; }, o.secs, o);
    const pe = t.R.map(pl);
    return { touch: t.touch, diff: t.diff, fld: t.fld, vmax: t.vmax, cones: t.R[0].props.length, moved: pe[0] !== p0, props: pe[0] === pe[1], dist: t.P[0].dist };
  }
  // 100 km/h into the front part of a standing car (idB: its model), in Simulacija and in Realistična
  const tb = (idB) => SR.tbone(HC, 100 / 3.6, 1.2, 1, idB), knS = knock(HC, SIM, tb(), 1, { lines: true }), knR = knock(HC, REAL, tb(), 1, { lines: true });
  {
    const all = [['spa', 0, 'cs'], ['spa', 1, 'cs'], ['bathurst', 0, 'cs'], ['bathurst', 1, 'cs'], ['spa', 0, 'nova']].map(([tid, rain, phys]) => Object.assign(solo(tid, { rain, phys, secs: phys === 'nova' ? 20 : 60 }), { name: `${tid} ${rain ? 'wet' : 'dry'}${phys === 'nova' ? ' (the new physics, 20 s)' : ''}` }));
    const bad = all.find(x => x.diff || x.touch || x.moved || !x.props);
    ok('Realistična, no touch: alone on Spa and Bathurst (60 s on the autopilot, dry and wet; cones standing by the barriers) the whole state of the race and of the car after every step is the same in cv 6 as in cv 1; the car touches nothing there (no knock, barrier or thing, no grip lost, no slide left by a knock) and no cone moves',
      all.every(x => !x.diff && !x.touch && !x.moved && x.props && x.cones >= 20 && x.dist > 300),
      bad ? `${bad.name}: ${bad.touch ? `the scenario touched something at step ${bad.touch}` : bad.diff ? `cv 6 differs from cv 1 at step ${bad.diff}: ${bad.fld}` : 'a cone moved or the cones differ'}`
        : all.map(x => `${x.name}: ${f(x.dist, 0)} m, top ${f(x.vmax * 3.6, 0)} km/h, ${x.cones} cones`).join('; '));
    // the control: the same comparison finds a touch
    const cr = solo('spa', { secs: 12, drive: into(6, 8.5) }), kd = firstDiff(knS.L, knR.L);
    ok('Realistična, no touch, the control: the same comparison finds a touch: turned off the road at Spa after 6 s, cv 6 and cv 1 are the same up to the first touch and differ within a second of it; 100 km/h into the front part of a standing car: the same up to the first knock, different from that step on',
      cr.touch > 0 && cr.diff >= cr.touch && cr.diff <= cr.touch + 120 && !!knS.first && !!knR.first && knS.first.i === knR.first.i && kd === knS.first.i,
      `Spa: the first touch at step ${cr.touch}, the first difference at step ${cr.diff} (${cr.fld}); the plane: the first knock at step ${knS.first ? knS.first.i : '?'}, the first difference at step ${kd}`);
  }
  // the plane with given inputs, both physics: a slalom, braking into a turn, a handbrake turn, grass
  {
    const stepIn = (H, c, I) => { c.inSteer = I.st || 0; c.inThr = I.thr || 0; c.inBrk = I.brk || 0; c.inHand = I.hand || 0; c.steer += C.clamp(c.inSteer - c.steer, -6 * DT, 6 * DT); c.step(DT, H.plane); };
    const DRV = {
      slalom: { v: 100, I: (t) => ({ st: 0.5 * Math.sin(2 * Math.PI * t / 2.4), thr: 0.4 }) },
      braking: { v: 150, I: (t) => (t < 0.5 ? { thr: 1 } : { brk: 0.9, st: t < 2.5 ? 0.3 : 0 }) },
      handbrake: { v: 90, I: (t) => (t < 0.5 ? { thr: 0.5 } : t < 1.6 ? { st: 0.8, hand: 1 } : { st: -0.3, thr: 0.6 }) },
      grass: { v: 80, surf: 2, I: (t) => ({ st: 0.4 * Math.sin(2 * Math.PI * t / 3), thr: 0.7 }) },
    };
    const drive = (H, tx, k) => test(tx, () => { const d = DRV[k], c = H.mkCar('rally', { v: d.v }), L = []; let turn = 0, h = c.h; H.surf(d.surf || 0);
      try { for (let i = 1; i <= Math.round(5 / DT); i++) { stepIn(H, c, d.I(i * DT)); turn += Math.abs(wrap(c.h - h)); h = c.h; L.push(stateLine(c)); } } finally { H.surf(0); }
      return { L, touch: !!(c.xgl || c.cSx || c.cSz || c.csKc), turn: turn * D, v: c.speed * 3.6, nan: !fin(c) }; });
    const res = []; for (const [H, ph] of [[HC, 'classic'], [HN, 'new']]) for (const k in DRV) { const d = drive(H, null, k), s = drive(H, SIM, k), r = drive(H, REAL, k); res.push({ name: `${k} (${ph})`, d, s, r, ok: same(d.L, s.L) && same(s.L, r.L) && !r.touch && !r.nan && r.turn > 20, at: firstDiff(s.L, r.L) || firstDiff(d.L, s.L) }); }
    const bad = res.find(x => !x.ok);
    ok('Realistična, no touch, the plane: with the same inputs (a slalom at 100 km/h, braking from 150 km/h into a turn, a handbrake turn at 90 km/h, grass at 80 km/h; 5 s each, the classic and the new physics) the car\'s whole state after every step is the same in cv 6, in cv 1 and by default',
      res.length === 8 && !bad, bad ? `${bad.name}: ${bad.at ? `differs at step ${bad.at}: ${field(bad.s.L[bad.at - 1], bad.r.L[bad.at - 1])}` : 'the scenario touched something or did not drive'}` : res.map(x => `${x.name}: ${f(x.r.v, 0)} km/h, turned ${f(x.r.turn, 0)} deg`).join('; '));
  }

  // through a race's own step (the car's step, the barrier, a semi-trailer's kingpin and its barrier): a lone car on the straight, th deg off
  // the road toward the barrier on the side. first: the first step with a touch (firstC the car's, firstT its trailer's)
  // Beside the state: the whole rig's kinetic energy with the turning (the tractor, the trailer, a second tank) over each step, its largest
  // rise in a step with a touch (dE) and in one without (dE0), as a share of the energy it came with; the largest yaw rate of the tractor (wC) and of a trailer (wT), the largest
  // angle at the kingpin (fold, rad); the touch's mark for the slide as the race leaves it after every step (tK: Core c.tlK, Race._tlStep; tKr: by
  // Realistična's rule at every step: KV.real.glT x (1 + glX) after a step with a knock of the rig (the trailer's is the tractor's by then), else the
  // one before less the step, not under 0), last: the last step with a touch, lastH: with a knock; nan: any of the bodies. o.pre(c): before the first step; o.each(c, k): after every step
  const KTL = C.KV.real.glT * (1 + C.KV.real.glX);
  function ride(tx, id, th, kmh, side, secs, o) {
    return test(tx, () => {
      const race = mkRace(id), c = race.player, P = spot(c, side, th / D, 0.3), L = [], tl = c.tl, t2 = tl && tl.next, B = [c, tl, t2].filter(Boolean), tK = [];
      placeCar(c, P.x, P.z, P.h, kmh / 3.6); if (o && o.pre) o.pre(c);
      const E = () => B.reduce((s, b) => s + 0.5 * ((b === c ? mOf(c) : b.m.mass) * (b.vx * b.vx + b.vz * b.vz) + (b === c ? IOf(c) : b.I) * b.w * b.w), 0);
      let firstC = 0, firstT = 0, last = 0, nan = false, dE = -Infinity, dE0 = -Infinity, wC = 0, wT = 0, fold = 0, tKr = true, lastH = 0; const E0 = E();
      for (let k = 1; k <= Math.round(secs / DT); k++) {
        c.wallX = NaN; if (tl) tl.wallX = NaN; if (t2) t2.wallX = NaN;
        const e0 = E();
        stepR(race, k);
        if (!firstC && !Number.isNaN(c.wallX)) firstC = k; if (!firstT && ((tl && !Number.isNaN(tl.wallX)) || (t2 && !Number.isNaN(t2.wallX)))) firstT = k;
        const hit = B.some(b => !Number.isNaN(b.wallX)), de = (E() - e0) / E0; if (hit) { last = k; dE = Math.max(dE, de); } else dE0 = Math.max(dE0, de);
        { const kn = c.hitWall > 0 || c.hitCar > 0, prev = tK.length ? tK[tK.length - 1] : 0; if (kn) lastH = k; if ((c.tlK || 0) !== (kn ? KTL : Math.max(0, prev - DT))) tKr = false; }
        wC = Math.max(wC, Math.abs(c.w)); if (tl) { wT = Math.max(wT, Math.abs(tl.w), t2 ? Math.abs(t2.w) : 0); fold = Math.max(fold, Math.abs(wrap(tl.h - c.h))); }
        if (!B.every(fin)) nan = true; tK.push(c.tlK || 0); L.push(stateLine(c) + (tl ? '|' + stateLine(tl) : ''));
        if (o && o.each) o.each(c, k);
      }
      const q = OV.query(c.x, c.z, c.q.i, _cq);
      return { first: firstC && firstT ? Math.min(firstC, firstT) : firstC || firstT, firstC, firstT, last, lastH, nan, L, dE, dE0, wC, wT, fold, tK, tKr, end: [q.s, q.d, wrap(c.h - OV.hd[q.i]) * D, Math.hypot(c.vx, c.vz) * 3.6] };
    });
  }

  // -- the other versions: the same knock, barrier and thing by the road end in the same state as before Realistična got rules of its own. The
  // reference tests/golden/trki.json keeps, for every version, a digest of the whole state after every step (and the end, to read). After a
  // wanted change of a version: node tests/trki.test.js --update
  {
    const digest = (L) => crypto.createHash('sha256').update(L.join('\n')).digest('hex').slice(0, 24);
    const gold = {}, ref = (key, r) => { gold[key] = { digest: digest(r.L), end: r.end.map(x => +x.toFixed(3)) }; };
    const sc = (k) => (H) => { const S = SC[k](H); return [{ A: S.P, B: S.O }, { iA: S.iP, iB: S.iO, lines: true }, 2]; }, sr = (mk) => (H) => [mk(H), { lines: true }, 1.5];
    const GK = [['stand', HC, sc('stand')], ['bump', HC, sc('bump')], ['drift3', HC, sc('drift3')], ['rub', HC, sc('rub')], ['pit', HC, sc('pit')], ['pit-nova', HN, sc('pit')],
      ['tbone-front-120', HC, sr(H => SR.tbone(H, 120 / 3.6, 1.2, 1))], ['tbone-rear-60', HC, sr(H => SR.tbone(H, 60 / 3.6, -1.2, 1))], ['head-off-120', HC, sr(H => SR.head(H, 120 / 3.6, 0.6, 1))],
      ['rear-off-120', HC, sr(H => SR.rear(H, 120 / 3.6, 0.6, 1))], ['pit-60-rear-8', HC, sr(H => SR.pit(H, 60 / 3.6, 8, 1, 0))], ['pit-120-front-4', HC, sr(H => SR.pit(H, 120 / 3.6, 4, 1, 1))]];
    const GW = [[5, 60], [15, 120], [30, 120], [90, 60], [85, 120]], GP = [['cone', 120], ['tyre', 60], ['bale', 120], ['bstack', 60], ['lamp', 60]], GD = [['hood', 120], ['bumperF', 200]];
    const rg = {};
    for (const [id, tx] of VS) {
      for (const [name, H, mk] of GK) { const [S, o, secs] = mk(H); ref(`knock/${name}/${id}`, knock(H, tx, S, secs, o)); }
      for (const [th, kmh] of GW) ref(`wall/${th}-${kmh}/${id}`, wall(tx, th, kmh, 1, 2));
      for (const [kind, kmh] of GP) ref(`prop/${kind}-${kmh}/${id}`, prop(tx, kind, kmh, 0, 1.2));
      for (const [name, kmh] of GD) ref(`part/${name}-${kmh}/${id}`, part(tx, name, kmh, 2));
      ref(`rig/wall-15-90/${id}`, rg[id] = ride(tx, RIG, 15, 90, 1, 2));
    }
    const keys = Object.keys(gold), G0 = !UPDATE && fs.existsSync(GFILE) ? JSON.parse(fs.readFileSync(GFILE, 'utf8')) : {};
    if (UPDATE) { fs.writeFileSync(GFILE, JSON.stringify(gold, null, 1) + '\n'); console.log(`reference written: tests/golden/trki.json (${keys.length} entries)`); }
    const bad = UPDATE ? [] : keys.filter(k => !G0[k] || G0[k].digest !== gold[k].digest), gone = UPDATE ? [] : Object.keys(G0).filter(k => !gold[k]);
    for (const k of bad) console.log(G0[k] ? `CHANGED ${k} (was ${G0[k].digest} [${G0[k].end}], now ${gold[k].digest} [${gold[k].end}])` : `NO REFERENCE ${k}`);
    for (const k of gone) console.log(`NOT RUN ${k}`);
    const dg = (k) => gold[k].digest, five = ['sim', 'arc', 'soft', 'stunt', 'old'], eq = (grp, ids) => keys.filter(k => k.startsWith(grp) && k.endsWith('/' + ids[0])).every(k => ids.every(id => dg(k.replace(/[^/]+$/, id)) === dg(k)));
    const mine = keys.filter(k => k.endsWith('/real') && !k.startsWith('rig/')), own = mine.filter(k => dg(k) !== dg(k.replace(/real$/, 'sim'))), asSim = mine.filter(k => !own.includes(k)).map(k => k.replace(/\/real$/, ''));
    ok('the versions, the reference (tests/golden/trki.json): 12 knocks between cars, 5 barriers, 5 things by the road, 2 loose parts and a truck with its semi-trailer at the barrier end in the recorded state in each of the six versions (the whole state after every step); the barrier, the things and the loose parts are the same in cv 1 to 5 (the walls as they were); Realistična has its own in at least 16 of the 24 scenes; the truck with its trailer: Stara as Simulacija to the last digit, Realistična its own (KR_TL) and only from the step of the first touch: the same touch, every step before it as Simulacija, the touch\'s mark (tlK) left by that step and never in Simulacija or Stara, finite',
      keys.length === 25 * 6 && !bad.length && !gone.length && eq('wall/', five) && eq('prop/', five) && eq('part/', five) && own.length >= 16
        && eq('rig/', ['sim', 'old']) && same(rg.sim.L, rg.old.L) && dg('rig/wall-15-90/real') !== dg('rig/wall-15-90/sim') && rg.sim.first > 1 && rg.real.first === rg.sim.first && firstDiff(rg.sim.L, rg.real.L) === rg.sim.first
        && rg.real.tK[rg.real.first - 1] === KTL && rg.real.tK.slice(0, rg.real.first - 1).every(x => x === 0) && rg.sim.tK.concat(rg.old.tK).every(x => x === 0) && !rg.real.nan && !rg.sim.nan,
      UPDATE ? `${keys.length} entries written` : bad.length || gone.length ? `${bad.length} changed or without a reference, ${gone.length} not run: ${bad.concat(gone).slice(0, 6).join(', ')} (after a wanted change of a version: node tests/trki.test.js --update; npm run golden:update does not write this reference)` : `${keys.length} entries; Realistična differs from Simulacija in ${own.length} of ${mine.length} (as Simulacija: ${asSim.join(', ') || 'none'}); the truck with its trailer: the first touch at step ${rg.sim.first}, Realistična differs from Simulacija from step ${firstDiff(rg.sim.L, rg.real.L)}, Stara from step ${firstDiff(rg.sim.L, rg.old.L) || 'none'}`);
  }

  // -- the exemption (Core krOn): a car in the run from the police (c.ck)
  // keeps Simulacija's rules in Realistična at each of the places that ask: the knock (kTake), the slide a knock leaves (stepCS), the barrier
  // (wallCollide), the things by the road (propCarHit) and a loose part (debrisHit). Beside each scene the same one without the mark, which does differ.
  // A car in the pit lane (c.inPit) is no longer one (Core KR_PIT, trki/c7-boksi: Realistična's rules wherever it is touched, and the pit road's walls
  // damage it; outside Realistična the lane as ever). A truck with its semi-trailer (c.tl) is no longer one of them (Core KR_TL, trki/c5-prikolica): Realistična's rules at all of the places, the slide
  // only after a touch of the rig (Core krSl: without one the tractor's push across is the trailer's pull, scrubbed as ever)
  // the slide a knock leaves, made by hand as kTake leaves it: 8 m/s across at 100 km/h, no inputs
  const slide = (tx, id, pre) => test(tx, () => { const c = HC.mkCar(id || 'rally', { v: 100 }), L = []; c.vz += 8; c.cSx = 0; c.cSz = 8; c.cSr = 8; if (pre) pre(c);
    for (let i = 0; i < Math.round(1.5 / DT); i++) { HC.step(c, idle()); L.push(stateLine(c)); } return L; });
  const two = (fn) => [fn(SIM), fn(REAL)], eqL = (p) => p[0].length > 0 && same(p[0], p[1]), lines = (p) => p.map(x => x.L);
  {
    // without a mark every one of the five differs
    const sl0 = two(tx => slide(tx)), w0 = [wl['30/120'].s, wl['30/120'].r], p0 = [prop(SIM, 'bale', 120, 0, 1.2), pr['bale-120'].r], d0 = [pt['hood-120'].s, pt['hood-120'].r];
    const base = !eqL(sl0) && !eqL(lines(w0)) && w0[0].first > 0 && !eqL(lines(p0)) && p0[0].first > 0 && !eqL(lines(d0)) && d0[0].first > 0 && knS.first.lb !== knR.first.lb;
    const hood = (o) => two(tx => part(tx, 'hood', 120, 2, o));

    // a truck with its semi-trailer takes Realistična's rules as the same tractor without one does
    const TR = 'titan', rw = two(tx => ride(tx, RIG, 15, 90, 1, 2)), tw = two(tx => ride(tx, TR, 15, 90, 1, 2)), rp = two(tx => prop(tx, 'bale', 60, 0, 1.2, { id: RIG })), tp = two(tx => prop(tx, 'bale', 60, 0, 1.2, { id: TR }));
    const rs = two(tx => slide(tx, RIG)), tk0 = rw[1].tK[rw[1].first - 1], rsK = two(tx => slide(tx, RIG, c => { c.tlK = tk0; })), ts = two(tx => slide(tx, TR)), rk = two(tx => knock(HC, tx, tb(RIG), 1, { lines: true })), tk = two(tx => knock(HC, tx, tb(TR), 1, { lines: true }));
    const lb = (p) => (p[0].first && p[1].first && p[0].first.i === p[1].first.i ? p[0].first.lb === p[1].first.lb : null);
    // a loose part; the truck into a standing car and into a standing truck (80 km/h, nose-on: the push is along the one that hits, whose own share is the same
    // in both versions with or without the mark; what tells them apart is the one hit)
    const rd = hood({ id: RIG }), td = hood({ id: TR }), into2 = (idB, idA) => two(tx => knock(HC, tx, SR.tbone(HC, 80 / 3.6, 1.2, 1, idB, idA), 1, { lines: true }));
    const rc = into2(null, RIG), rr = into2(RIG, RIG), tt = into2(TR, TR);
    // the rig at the barrier by its measures, through the race's step (Race._tlStep): the mark of a touch (c.tlK) comes from there and from nowhere else.
    // Without it (wiped after every step) the same ride goes on as before through the first knock and differs once a push across is scrubbed; the road train (two tanks) comes away
    // from the barrier and its mark runs out glT x (1 + glX) after the last knock; the sweep: both rigs at 5 to 60 deg (from 25 deg on the trailer starts
    // across the far barrier: a hard case, the fold up to its stop at 60)
    const RT = (C.MODELS.find(m => m.trailer && m.trailer.next) || {}).id, noTK = (L) => L.map(x => x.replace(/;tlK=[^;]*/, '')), wMax = C.KV.real.wMax, pos = (r) => r.tK.filter(x => x > 0).length;
    const rw0 = ride(REAL, RIG, 15, 90, 1, 2, { each: (c) => { c.tlK = 0; } }), dW = firstDiff(noTK(rw[1].L), noTK(rw0.L)), rt = RT ? ride(REAL, RT, 10, 120, 1, 3) : null;
    const SW = [RIG, RT].filter(Boolean).flatMap(id => [[5, 150], [15, 90], [30, 120], [60, 90]].map(([th, kmh]) => ({ id, th, kmh, r: ride(REAL, id, th, kmh, 1, 3) }))), mx = (fn) => SW.reduce((a, q) => Math.max(a, fn(q.r)), -Infinity);
    const calm = (r) => !r.nan && r.first > 1 && r.dE <= 0 && r.dE0 <= 0 && r.wC <= wMax / 3 && r.wT <= wMax / 3 && r.fold < C.TLK.lim / 2 && r.tKr && r.tK.slice(0, r.lastH ? r.first - 1 : 0).every(x => x === 0);
    ok('Realistična, a truck with its semi-trailer at the barrier by its measures (through the race\'s step): at 15 deg and 90 km/h and for the road train at 10 deg and 120 km/h the rig\'s energy (the tractor, every trailer, with the turning) rises in no step, with a touch or without; the tractor and the trailers turn at no more than a third of wMax and fold to less than half the stop (TLK.lim); the mark of a touch (tlK) is what the race\'s step leaves: nothing before the first knock, glT x (1 + glX) after every step with a knock of the tractor or a trailer, a step less after every other, gone that long after the last knock; never in Simulacija and never for the tractor without a trailer; with the mark wiped after every step the ride is the same through the step of the first knock and differs after it (the mark acts on the scrub of a push across: Core stepCS, kSlideR); in the sweep (both rigs, 5 to 60 deg, 3 s) all finite, the mark by the rule, the turning under wMax, the fold not past its stop and no step with a touch adds more than a thousandth of the energy the rig came with',
      !!RT && tk0 === KTL && KTL > 0 && calm(rw[1]) && rw[1].lastH >= rw[1].first && calm(rt) && rt.firstT > rt.firstC && rt.lastH > 0 && rt.lastH < rt.L.length - KTL / DT - 2 && Math.abs(pos(rt) - (rt.lastH - rt.first + KTL / DT)) <= 1 && rt.tK[rt.tK.length - 1] === 0
        && rw[0].tK.every(x => x === 0) && !rw[0].nan && tw.every(r => r.tK.every(x => x === 0) && !r.nan && r.dE <= 0) && dW > rw[1].first && dW <= rw[1].lastH
        && SW.length === 8 && SW.every(q => !q.r.nan && q.r.tKr && q.r.first > 0 && q.r.wC <= wMax && q.r.wT <= wMax && q.r.fold <= C.TLK.lim + 1e-9 && q.r.dE <= 1e-3),
      `${RIG} 15 deg 90 km/h: energy per step at most ${rw[1].dE.toExponential(2)} with a touch, ${rw[1].dE0.toExponential(2)} without (Simulacija ${rw[0].dE.toExponential(2)}); turning ${f(rw[1].wC, 2)} / ${f(rw[1].wT, 2)} rad/s of ${wMax} (the tractor / the trailer; ${TR} alone ${f(tw[1].wC, 2)}), fold ${f(rw[1].fold * D, 1)} deg of ${f(C.TLK.lim * D, 1)}; the mark ${tk0} s from step ${rw[1].first}, without it the ride differs from step ${dW}; ${RT} 10 deg 120 km/h: energy ${rt ? rt.dE.toExponential(2) : '-'}, the last knock at step ${rt ? rt.lastH : '-'}, the mark above 0 for ${rt ? pos(rt) : '-'} steps; the sweep: energy at most ${mx(r => r.dE).toExponential(2)}, turning ${f(mx(r => r.wC), 2)} / ${f(mx(r => r.wT), 2)} rad/s, fold ${f(mx(r => r.fold) * D, 1)} deg`);
    ok('Realistična, a truck with its semi-trailer (KR_TL, no longer exempt): at the barrier (15 deg, 90 km/h, through the race\'s step: the tractor and the trailer both touch it) its state differs from cv 1 from the step of the first touch and stays finite, at a bale and at a loose part (a bonnet at 120 km/h) it differs too; hit by a car at 100 km/h it takes Realistična\'s share, the car it hits at 80 km/h too, and a truck into a standing truck differs; a push across without any touch (the trailer\'s pull) is scrubbed as in cv 1 to the last digit, with a touch\'s mark (tlK, as the race\'s step left it at the barrier) by Realistična\'s slide; the same tractor without the trailer differs in all of them',
      base && !!RIG && model(RIG).mass === model(TR).mass && !model(TR).trailer && !eqL(lines(rw)) && firstDiff(rw[0].L, rw[1].L) === rw[0].first && rw[0].firstC > 1 && rw[0].firstT > 1 && !rw[1].nan && !eqL(lines(rp)) && rp[0].first > 0 && !eqL(lines(rd)) && rd[0].first > 0 && eqL(rs) && !eqL(rsK) && lb(rk) === false
        && lb(rc) === false && !eqL(lines(rr)) && rr[0].hits > 0
        && !eqL(lines(tw)) && firstDiff(tw[0].L, tw[1].L) === tw[0].first && !eqL(lines(tp)) && !eqL(lines(td)) && td[0].first > 0 && !eqL(ts) && lb(tk) === false && !eqL(lines(tt)),
      `${RIG}: the tractor touches the barrier at step ${rw[0].firstC}, the trailer at step ${rw[0].firstT}, the bale at step ${rp[0].first} (loss ${f(rp[0].loss, 2)} / ${f(rp[1].loss, 2)} %), the bonnet at step ${rd[0].first} (${f(rd[0].loss, 2)} / ${f(rd[1].loss, 2)} %); a truck into a truck: ${rr[0].hits} touches, the one hit turned ${f(rr[0].turn, 1)} / ${f(rr[1].turn, 1)} deg; ${TR}: the barrier at step ${tw[0].first}, cv 6 differs from step ${firstDiff(tw[0].L, tw[1].L)}; the bale ${f(tp[0].loss, 2)} / ${f(tp[1].loss, 2)} %, the bonnet ${f(td[0].loss, 2)} / ${f(td[1].loss, 2)} %, into its like ${f(tt[0].turn, 1)} / ${f(tt[1].turn, 1)} deg; without a mark ${base ? 'all five differ' : 'NOT all five differ'}`);

    // the run from the police (KR_CK, on since trki/c6-beg): the game's own mark on a real run (Chapman's Peak: an open road with traffic and a patrol
    // car), turned into the barrier on the sea side (the other side is the road's hill, a soft limit and no barrier: Core hillSoft, which leaves no
    // hitWall). The run's cars read their tyres' grip from ck.gl alone, so what Realistična writes to xgl is moved there (Core ckGrip, Police.collide)
    const ckOf = (c) => { c.ck = { m: mOf(c) + 90, gl: 0, glT: 1 }; };
    const cgl = [0, 0], cxg = [0, 0], cdr = into(3, 5.5, 1);
    const ch = twin((K) => raceOn(K, 'chapman', { laps: 1, seed: 11, difficulty: 3, police: true }), 9, { drive: (K, r, k) => { const j = K === C6 ? 1 : 0, c = r.player; cgl[j] = Math.max(cgl[j], c.ck ? c.ck.gl : 0); if (c.xgl > 0) cxg[j]++; cdr(K, r, k); }, more: (r) => r.pol.cars.map(c => stateLine(c)).join('\n') });
    const cw = two(tx => wall(tx, 30, 120, 1, 2, { pre: ckOf })), cp = two(tx => prop(tx, 'bale', 120, 0, 1.2, { pre: ckOf })), cs = two(tx => slide(tx, 'rally', ckOf)), cd = hood({ pre: ckOf });
    const ck1 = two(tx => knock(HC, tx, tb(), 1, { lines: true, pre: (A, B) => ckOf(B) })), ck2 = two(tx => knock(HC, tx, tb(), 1, { lines: true, pre: (A, B) => { ckOf(A); ckOf(B); } }));
    ok('Realistična in the run from the police (KR_CK): a real run (Chapman\'s Peak, the player\'s car with the chase\'s mark, turned into the sea side\'s barrier after 3 s) is the same in cv 6 as in cv 1 after every step until the first touch of the barrier and differs from that step on, the grip the barrier takes goes to the run\'s own ck.gl (the player\'s share of it, CRASH.pl 0.35 as of every grip loss of the run: 0.14 of the barrier\'s 0.4 here, at most 0.35; none in cv 1), nothing left in xgl for more than a step; a car with the mark at the barrier (30 deg, 120 km/h), at a bale, at a loose part (a bonnet at 120 km/h), in the slide a knock leaves and hit at 100 km/h now differs from cv 1 as a car without the mark does',
      base && !!ch.P[0].ck && !!ch.P[1].ck && ch.R[0].pol.cars.length > 0 && ch.hw > 3 && ch.wallAt > 0 && ch.diff === ch.wallAt && cgl[0] === 0 && cgl[1] > 0.1 && cgl[1] <= 0.35 && cxg[0] === 0 && cxg[1] <= 3 && ch.P.every(c => Number.isFinite(c.x + c.z + c.vx + c.vz + c.w))
        && !eqL(lines(cw)) && cw[0].first > 0 && firstDiff(cw[0].L, cw[1].L) === cw[0].first && !eqL(lines(cp)) && cp[0].first > 0 && !eqL(lines(cd)) && cd[0].first > 0 && !eqL(cs) && lb(ck1) === false && !eqL(lines(ck2)),
      `the run: ${ch.R[0].pol.cars.length} patrol car(s), the barrier first at step ${ch.wallAt} (the hardest ${f(ch.hw, 1)} m/s), ${ch.diff ? `cv 6 differs from step ${ch.diff}: ${ch.fld}` : 'no difference'}; ck.gl at most ${f(cgl[0], 3)} / ${f(cgl[1], 3)}, steps with xgl left ${cxg[0]} / ${cxg[1]}; the barrier at step ${cw[0].first} (cv 6 differs from step ${firstDiff(cw[0].L, cw[1].L)}), the bale ${f(cp[0].loss, 2)} / ${f(cp[1].loss, 2)} % (without the mark ${f(p0[0].loss, 2)} / ${f(p0[1].loss, 2)} %), the bonnet ${f(cd[0].loss, 2)} / ${f(cd[1].loss, 2)} % (without ${f(d0[0].loss, 2)} / ${f(d0[1].loss, 2)} %)`);

    // the run's own knock (Core crashCollide: the patrol cars and the car that runs): in Realistična the contact is the rounded one (rboxHit; two corners
    // that only brush, the round corners still apart: the knock of the bodies as drawn, without a bounce) and the bounce goes by the closing speed (KC.e0, e1, eV, eT: docs/trki-realizem.md; cv 1: 0.05
    // above 2 m/s); the masses (ck.m), the rub, the turn of a PIT and the grip (crashLoss to ck.gl) stay the run's own
    const ckc = (x, z, h, v) => { const c = HC.mkCar('rally', { v: 0 }); ckOf(c); c.isPlayer = false; c.place(x, z, h); c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; return c; };
    const rear = (dv) => two(tx => test(tx, () => { const b = ckc(0, 0, 0, 20), a = ckc(-(b.m.len - 0.03), 0, 0, 20 + dv), imp = C.crashCollide(a, b); return { imp, e: (b.vx - a.vx) / dv, gl: Math.max(a.ck.gl, b.ck.gl), xgl: (a.xgl || 0) + (b.xgl || 0) }; }));
    const corner = (d) => two(tx => test(tx, () => { const b = ckc(0, 0, 0, 20), a = ckc(-(b.m.len - d), -(b.m.wid - d), 0, 23), x0 = a.x, imp = C.crashCollide(a, b); return { imp, dv: a.vx - 23, moved: x0 - a.x }; }));
    const pit = two(tx => test(tx, () => { const b = ckc(0, 0, 0, 25), a = ckc(-b.m.len * 0.55, -(b.m.wid - 0.05), 0.12, 27), imp = C.crashCollide(a, b); return { imp, w: b.w, gl: b.ck.gl, xgl: (a.xgl || 0) + (b.xgl || 0) }; }));
    const r04 = rear(0.4), r3 = rear(3), r8 = rear(8), r15 = rear(15), c08 = corner(0.08), c30 = corner(0.3);
    ok('Realistična in the run from the police: the run\'s own knock (crashCollide) bounces by the closing speed (from behind, straight: none at 0.4 m/s, more at 3 than at 8 than at 15 m/s, cv 1 keeps 0.05 above 2 m/s), two corners that brush by 8 cm knock without a bounce (the closing speed taken away, none given back; cv 1: a knock), by 30 cm they knock in both; a PIT into the rear quarter takes the grip of the car hit through ck.gl in both (and turns it in Realistična, whose touch point is on the corner), nothing goes to xgl',
      Math.abs(r04[1].e) < 1e-9 && r3[1].e > r8[1].e && r8[1].e > r15[1].e && r15[1].e > 0.03 && r3[1].e < 0.3 && Math.abs(r3[0].e - 0.05) < 1e-9 && Math.abs(r15[0].e - 0.05) < 1e-9 && r8[0].gl > 0 && r8[1].gl > 0 && r8[1].xgl === 0
        && c08[0].imp > 0 && c08[1].imp > 0 && c08[1].dv < 0 && c08[1].dv > -3 && c08[1].moved > 0 && c08[1].moved < 0.05 && c30[0].imp > 0 && c30[1].imp > 0
        && pit[0].imp > 0 && pit[1].imp > 0 && Math.abs(pit[1].w) > 0.05 && pit[0].gl > 0.5 && pit[1].gl > 0.5 && pit[0].xgl === 0 && pit[1].xgl === 0,
      `the bounce at 0.4 / 3 / 8 / 15 m/s: cv 1 ${[r04, r3, r8, r15].map(x => f(x[0].e, 3)).join(' / ')}, cv 6 ${[r04, r3, r8, r15].map(x => f(x[1].e, 3)).join(' / ')}; ck.gl at 8 m/s ${f(r8[0].gl, 3)} / ${f(r8[1].gl, 3)}; corners by 8 cm: the knock ${f(c08[0].imp, 2)} / ${f(c08[1].imp, 2)} m/s (the car behind ${f(c08[0].dv, 2)} / ${f(c08[1].dv, 2)} m/s), pushed ${f(c08[0].moved, 3)} / ${f(c08[1].moved, 3)} m, by 30 cm ${f(c30[0].imp, 2)} / ${f(c30[1].imp, 2)} m/s; the PIT: the knock ${f(pit[0].imp, 2)} / ${f(pit[1].imp, 2)} m/s, the turn ${f(pit[0].w, 2)} / ${f(pit[1].w, 2)} rad/s, ck.gl ${f(pit[0].gl, 2)} / ${f(pit[1].gl, 2)}`);

    // the PIT at the corner, driven (review of #2157: in Realistična a patrol car's corner leaning on the rear quarter only pushed the car aside, never a
    // knock, so Police.collide, which counts a push above 0.3 m/s, counted none and the car was not turned): on the flat plane a patrol car (1750 kg)
    // 1 m/s faster, turned in by 0.04 / 0.08 / 0.12 rad and steering into the rear quarter of the car that runs, from the left and from the right, at
    // 14 / 22 / 32 m/s, 1.5 s. In both the car is turned round (more than 90 deg), the pushes are counted, no knock adds energy or momentum, nothing is
    // NaN, the two sides mirror each other, and Realistična counts no more pushes than Simulacija does (one knock a pair a step)
    const pitAt = (tx, side, v, rot) => test(tx, () => { const b = HC.mkCar('rally', { v: 0 }), a = HC.mkCar('rally', { v: 0 }), L = b.m.len, W = b.m.wid; a.isPlayer = false; a.ck = { m: 1750, gl: 0, glT: 1 }; ckOf(b);
      const put = (c, x, z, h, u) => { c.place(x, z, h); c.vx = Math.cos(h) * u; c.vz = Math.sin(h) * u; c._vT = u; };
      put(b, 0, 0, 0, v); put(a, -(L - 0.32), -side * (W + L / 2 * Math.sin(rot) + 0.05), side * rot, v + 1);
      const E = () => [a, b].reduce((s, c) => s + 0.5 * c.ck.m * (c.vx * c.vx + c.vz * c.vz) + 0.5 * c.I * c.ck.m / c.m.mass * c.w * c.w, 0), P = () => [a.ck.m * a.vx + b.ck.m * b.vx, a.ck.m * a.vz + b.ck.m * b.vz];
      let n = 0, big = 0, gain = -Infinity, dp = 0, nan = false, max = 0;
      for (let k = 0; k < 180; k++) { HC.step(a, { st: 0.6 * side, thr: 0.8 }); HC.step(b, { st: 0, thr: 0.6 });
        const e0 = E(), p0 = P(), imp = C.crashCollide(a, b), p1 = P(); if (imp > 0) { n++; gain = Math.max(gain, (E() - e0) / e0); max = Math.max(max, imp); dp = Math.max(dp, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / Math.hypot(p0[0], p0[1])); } if (imp > 0.3) big++;
        if (![a.x, a.z, a.h, a.vx, a.vz, a.w, b.x, b.z, b.h, b.vx, b.vz, b.w, imp].every(Number.isFinite)) nan = true; }
      return { yaw: side * b.h * 180 / Math.PI, n, big, gain, dp, nan, max, end: [b.x, side * b.z, b.vx, side * b.vz, side * b.w, a.x, side * a.z] }; });
    const PV = [14, 22, 32], PR = [0.04, 0.08, 0.12], pits = [];
    for (const v of PV) for (const rot of PR) pits.push({ v, rot, l: two(tx => pitAt(tx, 1, v, rot)), r: two(tx => pitAt(tx, -1, v, rot)) });
    const pAll = (fn) => pits.every(p => [0, 1].every(j => fn(p.l[j], p, j) && fn(p.r[j], p, j))), pMin = (j, fn) => Math.min(...pits.map(p => Math.min(fn(p.l[j]), fn(p.r[j])))), pMax = (j, fn) => Math.max(...pits.map(p => Math.max(fn(p.l[j]), fn(p.r[j]))));
    const pMir = Math.max(...pits.map(p => Math.max(...[0, 1].map(j => Math.max(Math.abs(p.l[j].yaw - p.r[j].yaw), Math.abs(p.l[j].big - p.r[j].big), ...p.l[j].end.map((x, i) => Math.abs(x - p.r[j].end[i])))))));
    const pOver = Math.max(...pits.map(p => Math.max(p.l[1].big - p.l[0].big, p.r[1].big - p.r[0].big)));
    ok('Realistična in the run from the police: the PIT at the corner (a patrol car\'s corner leaning on the rear quarter, from either side, at 14 / 22 / 32 m/s, turned in by 0.04 / 0.08 / 0.12 rad) turns the car round as in Simulacija (more than 90 deg in 1.5 s), with pushes for Police.collide to count (above 0.3 m/s; no more of them than in Simulacija: no knock counted twice); no knock adds energy or momentum, nothing is NaN, left and right mirror each other',
      pits.length === 9 && pAll(x => Math.abs(x.yaw) > 90 && x.big >= 5 && x.gain <= 1e-9 && x.dp < 1e-9 && !x.nan && x.max < 12) && pMir < 1e-6 && pOver <= 5,
      `the turn: cv 1 ${f(pMin(0, x => Math.abs(x.yaw)), 0)}-${f(pMax(0, x => Math.abs(x.yaw)), 0)} deg, cv 6 ${f(pMin(1, x => Math.abs(x.yaw)), 0)}-${f(pMax(1, x => Math.abs(x.yaw)), 0)} deg; pushes counted: cv 1 ${pMin(0, x => x.big)}-${pMax(0, x => x.big)}, cv 6 ${pMin(1, x => x.big)}-${pMax(1, x => x.big)} (cv 6 at most ${pOver} more), the hardest ${f(pMax(0, x => x.max), 1)} / ${f(pMax(1, x => x.max), 1)} m/s; the energy at a knock at most ${pMax(1, x => x.gain).toExponential(1)} (relative), the momentum ${pMax(1, x => x.dp).toExponential(1)}; left against right ${pMir.toExponential(1)}`);

    // a truck with its semi-trailer in the run (KR_CK and KR_TL together, through the race's step): the rig drives as in cv 1 until its first touch, then
    // takes Realistična's rules with the rig's mark (tlK); a brake so hard in a turn that the kingpin holds no more (the jackknife, tlHoldEnd) without
    // any touch stays cv 1's to the last digit: the grip it writes is not the run's
    const crw = two(tx => ride(tx, RIG, 15, 90, 1, 2, { pre: ckOf })), crt = RT ? two(tx => ride(tx, RT, 10, 120, 1, 3, { pre: ckOf })) : null;
    const rigIn = (p) => !p[0].nan && !p[1].nan && p[0].firstC > 1 && p[0].firstT > 1 && firstDiff(p[0].L, p[1].L) === p[0].first && p[0].tK.every(x => x === 0) && p[1].tK.slice(0, p[1].first - 1).every(x => x === 0) && p[1].tK.some(x => x > 0) && p[1].tKr && p[1].L[0].includes('|');
    const jack = two(tx => test(tx, () => { const race = mkRace(RIG), c = race.player, P = spot(c, 1, 0, 6), L = []; placeCar(c, P.x, P.z, P.h, 90 / 3.6); ckOf(c); let hit = false, fold = 0, gl = 0;
      for (let k = 1; k <= 240; k++) { c.wallX = c.tl.wallX = NaN; c.inSteer = 1; c.inThr = 0; c.inBrk = c.inHand = k < 60 ? 0 : 1; stepR(race, k); if (!Number.isNaN(c.wallX) || !Number.isNaN(c.tl.wallX)) { hit = true; break; } fold = Math.max(fold, c.tl.fold || 0); gl = Math.max(gl, c.ck.gl); L.push((stateLine(c) + '|' + stateLine(c.tl) + '|' + c.ck.gl).replace(/(^|;)xglT?=[^;|]*/g, '')); }   // (without xgl, xglT: in the run nothing reads them)
      return { L, hit, fold, gl }; }));
    ok('Realistična, a truck with its semi-trailer in the run from the police (KR_CK and KR_TL together): at the barrier (15 deg, 90 km/h; the road train with its two tanks 10 deg, 120 km/h) the rig is cv 1\'s to the last digit until the first touch of the tractor or a trailer and differs from that step on, with the mark of a touch (tlK) by its rule and nothing NaN; a hard brake in a turn past what the kingpin holds, without any touch, is the same in both to the last digit (but for the mark xgl, which in the run nothing reads) and costs the run\'s grip (ck.gl) nothing',
      rigIn(crw) && !!crt && rigIn(crt) && jack[0].L.length > 90 && jack[0].fold > 0.02 && eqL(lines(jack)) && jack[1].gl === 0,
      `${RIG}: the tractor at step ${crw[0].firstC}, the trailer at step ${crw[0].firstT}, cv 6 differs from step ${firstDiff(crw[0].L, crw[1].L)}; ${RT}: ${crt ? `the tractor at step ${crt[0].firstC}, the tanks at step ${crt[0].firstT}, cv 6 differs from step ${firstDiff(crt[0].L, crt[1].L)}` : '-'}; the brake in a turn: ${jack[0].L.length} steps without a touch, past the kingpin\'s hold by ${f(jack[0].fold, 2)}, ck.gl ${f(jack[1].gl, 3)}, ${firstDiff(jack[0].L, jack[1].L) ? `cv 6 differs from step ${firstDiff(jack[0].L, jack[1].L)}` : 'no difference'}`);

    // the pit lane: a real one (Spa: the car in the middle of the lane, 30 deg toward its wall at 55 km/h, the race's own step keeps it in the lane)
    const inPit = (c) => { c.inPit = true; };
    const pl = twin((K) => { const r = raceOn(K, 'spa', { laps: 9 }), T = r.track, c = r.player, P = T.def.pit, sM = T.startS + (P[1] + P[2]) / 2, i = Math.round((((sM % T.len) + T.len) % T.len) / T.ds) % T.N, pz = T.pitAt(i * T.ds), d = pz.o * pz.sd, h = T.hd[i] + pz.sd * 30 / D;
      c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true; c.vx = Math.cos(h) * 55 / 3.6; c.vz = Math.sin(h) * 55 / 3.6; c.gear = 2;
      c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.inPit = true; return r; }, 2, { drive: () => {} });
    const pw = two(tx => wall(tx, 30, 120, 1, 2, { pre: inPit })), pp = two(tx => prop(tx, 'bale', 120, 0, 1.2, { pre: inPit })), ps = two(tx => slide(tx, 'rally', inPit)), pd = hood({ pre: inPit });
    const pk = two(tx => knock(HC, tx, tb(), 1, { lines: true, pre: (A, B) => inPit(B) })), po = knock(HC, OLD, tb(), 1, { lines: true, pre: (A, B) => inPit(B) });
    const np = (l) => l.replace(/inPit=\w+;/, '');   // (the state's line without the mark itself)
    ok('Realistična, the pit lane (KR_PIT, no longer exempt; the change is meant, trki/c7-boksi): in a real pit lane (Spa, 30 deg into the lane\'s wall at 55 km/h, in the lane at every step) the whole state is the same in cv 6 as in cv 1 up to the step of the first touch of its wall and differs from that step; the wall damages the car in cv 6 and not in cv 1 (the pit road without damage as ever outside Realistična); a car with the lane\'s mark at the barrier (30 deg, 120 km/h), at a bale, at a loose part (a bonnet at 120 km/h) and in the slide a knock leaves differs from cv 1 as one without the mark; a knock on it is Realistična\'s in cv 6 (its share as without the mark) and the old knock (Stara\'s) in cv 1',
      base && pl.pit === Math.round(2 / DT) && pl.hw > 3 && pl.wallAt > 0 && pl.diff === pl.wallAt && pl.P[0].dmg === 0 && pl.P[1].dmg > 0 && !eqL(lines(pw)) && pw[0].first > 0 && !eqL(lines(pp)) && pp[0].first > 0 && !eqL(lines(pd)) && pd[0].first > 0 && !eqL(ps)
        && pk[0].hits > 0 && same(pk[0].L, po.L) && !same(pk[1].L, po.L) && np(pk[1].first.lb) === np(knR.first.lb) && np(pk[0].first.lb) !== np(knR.first.lb),
      `the lane: in it for ${pl.pit} steps, its wall first at step ${pl.wallAt} (the hardest ${f(pl.hw, 1)} m/s), cv 6 differs from step ${pl.diff}${pl.diff ? ': ' + pl.fld : ''}, damage ${f(pl.P[0].dmg * 100, 1)} / ${f(pl.P[1].dmg * 100, 1)} %; the barrier at step ${pw[0].first}, the bale ${f(pp[0].loss, 2)} / ${f(pp[1].loss, 2)} %, the bonnet ${f(pd[0].loss, 2)} / ${f(pd[1].loss, 2)} %; the knock: ${pk[0].hits} touches, the car hit turned ${f(pk[0].turn, 1)} / ${f(pk[1].turn, 1)} deg (without the mark ${f(knS.turn, 1)} / ${f(knR.turn, 1)})`);
  }

  // -- the online race: with a friend's car in the race the game gives the core nothing of this phone's menu (js/game.js testOf(net): {}), so
  // the knocks are Simulacija's on both sides whatever is chosen there; only the race's own version, the host's Realistična sent to every phone
  // (mp.race.cv 6: c11, #1627, js/trki/splet.js), reaches the core, as { cv: 6 } alone; the one constant NET_KV 0 turns that off
  {
    const src = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), m = /const testOf = \(net\) => \{[^\n]*\n[^\n]*\}; \};/.exec(src);
    let on = null, off = null, onR = null, onK0 = null, onNone = null, err = '';
    try { const S = new Proxy({ crV: 5, debris: 0, crTf: 2 }, { get: (o, k) => (k in o ? o[k] : 0) }), LV = new Proxy({}, { get: () => [null] });
      const of = (kv, mp) => new Function('S', 'TEST_LV', 'NET_KV', 'mp', m[0] + '\nreturn testOf;')(S, LV, kv, mp);
      on = of(1, { race: { cv: 0 } })(true); off = of(1, { race: { cv: 0 } })(false); onR = of(1, { race: { cv: 6 } })(true); onK0 = of(0, { race: { cv: 6 } })(true); onNone = [of(1, null)(true), of(1, {})(true), of(1, { race: {} })(true)]; } catch (e) { err = String(e && e.message || e); }
    C.setTest(on || REAL); const cvOn = C.TX.cv; C.setTest(off); const cvOff = C.TX.cv; C.setTest(null);
    const calls = (src.match(/setTest\(/g) || []).length, via = (src.match(/Core\.setTest\(testOf\(/g) || []).length;
    // what the game hands testOf: at the start of a race the race's own word that it is online (on), and when the settings change during a race
    // whether a friend's car is in it; a call with anything else (testOf(false): the menu's choice online too) is a miss
    const atStart = (src.match(/Core\.setTest\(testOf\(!!on\)\);/g) || []).length, atSet = (src.match(/Core\.setTest\(testOf\(race && race\.player && race\.cars\.some\(c => c\.net\)\)\);/g) || []).length;
    // a friend's car (net) into the front part of the standing local car: the local car takes its share by the version
    const net = (tx) => { const S = tb(); S.A.net = true; return knock(HC, tx, S, 1, { lines: true }); };
    const nOn = net(on || REAL), nS = net(SIM), nR = net(REAL);
    ok('the online race: with a friend\'s car in the race the game gives the core nothing of this phone\'s menu (js/game.js: testOf(true) is {} in a race that is not Realistična, every Core.setTest there goes through testOf, and the two calls there hand it whether the race is online: testOf(!!on) at the start, testOf(a friend\'s car is in the race) when the settings change), so Realistična chosen in this phone\'s menu (testOf(false): cv 6) is Simulacija in such a race: a friend\'s car into the local one ends as Simulacija\'s to the last digit, not as Realistična\'s; a race the host set up as Realistična (mp.race.cv 6) gives { cv: 6 } alone (no Odpadli deli, no Trk s prometom of this phone), and NET_KV 0 or a race without the word gives {}',
      !!m && !err && !!on && JSON.stringify(on) === '{}' && !!off && off.cv === 6 && cvOn === null && cvOff === 6 && calls === 2 && via === 2 && atStart === 1 && atSet === 1 && !!nOn.first && same(nOn.L, nS.L) && !same(nR.L, nS.L)
        && JSON.stringify(onR) === '{"cv":6}' && JSON.stringify(onK0) === '{}' && !!onNone && onNone.every(x => JSON.stringify(x) === '{}') && /\n  const NET_KV = [01];/.test(src),
      err || `testOf(true) ${JSON.stringify(on)}, in a Realistična race ${JSON.stringify(onR)}, with NET_KV 0 ${JSON.stringify(onK0)}, testOf(false).cv ${off && off.cv}; setTest calls in the game ${calls}, through testOf ${via} (at the start with the race's word ${atStart}, at a change of the settings with the friend's car ${atSet}); the local car turned ${f(nOn.turn, 1)} deg (Simulacija ${f(nS.turn, 1)}, Realistična ${f(nR.turn, 1)})`);
  }

  // -- Nastavitve: the game's default is Realistična (js/game.js DEF, the one-time move tdgp-defaults-v6, the rows of index.html), the core's
  // own stays Simulacija (KV_DEF: a Core nobody tells anything, as the Node tests and the online race have it; the choice, above), so no
  // reference of the drive moves; »Odpadli deli: Izklop« is Core TX.deb 0 (tests/odpadli-deli.test.js), »Trk s prometom« Core TX.tf; neither
  // reaches a race with a friend
  {
    const src = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const m = /const testOf = \(net\) => \{[^\n]*\n[^\n]*\}; \};/.exec(src), def = (/\n  const DEF = \{[^\n]*/.exec(src) || [''])[0];
    const v6 = (/if \(!localStorage\.getItem\('tdgp-defaults-v6'\)\) \{ ([^\n]*?) localStorage\.setItem\('tdgp-defaults-v6', '1'\);/.exec(src) || [])[1] || '';
    const has = (t, k, v) => new RegExp('(^|[^A-Za-z.])' + k + '(: | = )' + v + '([,; }]|$)').test(t);
    const of = (o, friend) => { const S = new Proxy(o, { get: (t, k) => (k in t ? t[k] : 0) }), LV = new Proxy({}, { get: () => [null] }); return new Function('S', 'TEST_LV', 'NET_KV', 'mp', m[0] + '\nreturn testOf;')(S, LV, 1, { race: { cv: 0 } })(friend); };   // (a race with a friend that is not Realistična: the online race, above)
    let on = null, off = null, net = null, err = '';
    try { on = of({ crV: 5, debris: 1 }, false); off = of({ crV: 5, debris: 0 }, false); net = of({ crV: 5, debris: 0 }, true); } catch (e) { err = String(e && e.message || e); }
    const txOf = (o) => { C.setTest(o); const r = { cv: C.TX.cv, deb: C.TX.deb }; C.setTest(null); return r; };
    const core = txOf(null), tOn = txOf(on || { deb: 0 }), tOff = txOf(off || {}), tNet = txOf(net || { cv: 6, deb: 0 });
    const row = (key) => { const out = [], re = new RegExp('data-set="' + key + '">(.*?)</div>', 'g'); let x; while ((x = re.exec(html))) out.push((x[1].match(/data-v="[^"]*"/g) || []).map(t => t.replace(/[^0-9]/g, '')).join(',')); return out.join(' | '); };
    const rows = { crV: row('crV'), debris: row('debris'), damage: row('damage') };
    { let t = [], e2 = '';   // Trk s prometom: Po masah (the default: nothing to the core) / Tovornjak izbit od 120 km/h (TX.tf 1) / Stari dotik (TX.tf 2); never to a race with a friend
      try { t = [of({ crV: 5 }, false), of({ crV: 5, crTf: 1 }, false), of({ crV: 5, crTf: 2 }, false), of({ crV: 5, crTf: 2 }, true)]; } catch (e) { e2 = String(e && e.message || e); }
      ok('Nastavitve, Trk s prometom: the default 0 (Po masah) gives the core nothing, 1 and 2 are Core TX.tf, a race with a friend gets none; a stored value out of range is the default; the row has the three choices',
        !e2 && t.length === 4 && t[0].tf === null && t[1].tf === 1 && t[2].tf === 2 && JSON.stringify(t[3]) === '{}' && has(def, 'crTf', '0') && /S\.crTf = \[1, 2\]\.includes\(\+S\.crTf\) \? \+S\.crTf : 0;/.test(src) && row('crTf') === '0,1,2', e2 || JSON.stringify(t.map(x => x && x.tf)) + ' ' + row('crTf')); }
    const valid = /S\.crV = Number\.isInteger\(\+S\.crV\) && \+S\.crV >= 0 && \+S\.crV <= CR_REAL \? \+S\.crV : CR_REAL;/.test(src) && /CR_OLD = 4, CR_REAL = 5;/.test(src);
    ok('Nastavitve: the game\'s default is Realistična (js/game.js DEF: Trki 5, Odpadli deli Vklop, Poškodbe Samo videz; the one-time move tdgp-defaults-v6 sets the first two and leaves Poškodbe; a stored version out of range becomes Realistična; index.html: Trki Realistično / Kot zdaj in Nastavitve and in the pause, the four older versions in Preizkus), the core\'s own stays Simulacija (no choice given: no version, no deb), so the references of the drive do not move; Odpadli deli: Vklop gives the core nothing, Izklop TX.deb 0, a race with a friend neither (and no version)',
      !!m && !err && !!def && has(def, 'crV', '5') && has(def, 'debris', '1') && has(def, 'damage', '1') && has(v6, 'S\\.crV', '5') && has(v6, 'S\\.debris', '1') && !/damage/.test(v6) && valid
        && C.KV_IDS[1] === 'sim' && C.KV_IDS[6] === 'real' && core.cv === null && core.deb === null && !!on && on.cv === 6 && on.deb === null && tOn.cv === 6 && tOn.deb === null && !!off && off.cv === 6 && off.deb === 0 && tOff.cv === 6 && tOff.deb === 0
        && !!net && JSON.stringify(net) === '{}' && tNet.cv === null && tNet.deb === null && rows.crV === '5,0 | 1,2,3,4 | 5,0' && rows.debris === '0,1' && rows.damage === '0,1,2',
      err || `DEF: crV ${has(def, 'crV', '5') ? 5 : '?'}, debris ${has(def, 'debris', '1') ? 1 : '?'}, damage ${has(def, 'damage', '1') ? 1 : '?'}; the move: ${v6.trim()}; the core alone: cv ${core.cv}, deb ${core.deb}; Vklop: cv ${tOn.cv}, deb ${tOn.deb}; Izklop: cv ${tOff.cv}, deb ${tOff.deb}; with a friend ${JSON.stringify(net)}: cv ${tNet.cv}, deb ${tNet.deb}; the rows: crV ${rows.crV}; debris ${rows.debris}; damage ${rows.damage}`);
  }

  // -- C8: a car's knock on a car of the physics Nova (js/core.js kTakeN, NVK.hitT; docs/nova-fizika-meritve.md, 3: a hard knock turns the car 30-40
  // deg and it is straight again in 0.5-0.7 s). The scene "the knock": a PIT into the rear part of the player's car at vc across; after the first
  // touch the car that knocked lifts off, brakes (0.5) and steers back along the road; the struck car's driver holds the speed, the wheel straight.
  // settle: the last moment after the first touch with the yaw rate over 0.15 rad/s or the slide (beta) over 5 deg. o.miss: A starts 3 m further aside;
  // o.H: another physics (HC, Klasična)
  {
    const lim = (x) => Math.max(-1, Math.min(1, x));
    const hitN = (tx, kmh, vc, o) => test(tx, () => { const V = kmh / 3.6, H = o && o.H || HN, { A, B } = SR.pit(H, V, vc, 1, 0), L = []; if (o && o.miss) A.z -= 3;
      let t1 = null, h0 = 0, turn = 0, settle = 0, hits = 0, gl = 0, mark = 0, glT = null, loose = false, nan = false;
      for (let i = 1; i <= Math.round(3 / DT); i++) { const t = i * DT;
        H.step(A, t1 != null ? { st: lim(3 * wrap(-A.h)), thr: 0, brk: 0.5 } : { st: 0, thr: 'hold' }); H.step(B, { st: 0, thr: 'hold' });
        const k0 = [B.vx, B.vz, B.w].join(); C.carCollide(A, B); if (k0 !== [B.vx, B.vz, B.w].join()) { hits++; if (t1 == null) t1 = t; }
        if (!fin(A) || !fin(B)) nan = true; if (B.xgK) mark++; if (B.xgK && !(B.xgl > 0)) loose = true; L.push(stateLine(B));
        if (t1 == null) { h0 = B.h; continue; }
        const a = wrap(B.h - h0) * D; if (Math.abs(a) > Math.abs(turn)) turn = a; gl = Math.max(gl, B.xgl || 0); if (gl > 0 && !B.xgl && glT == null) glT = t - t1;
        if (Math.abs(B.w) > 0.15 || Math.abs(B.beta || 0) > 5 / D) settle = t - t1;
      }
      return { hits, turn: Math.abs(turn), settle, gl, glT, mark, loose, nan, L, v: B.speed * 3.6, xgK: B.xgK }; });
    const h8 = hitN(REAL, 100, 8), s8 = hitN(SIM, 100, 8), h2 = hitN(REAL, 100, 2), h4 = hitN(REAL, 100, 4), s2 = hitN(SIM, 100, 2), s4 = hitN(SIM, 100, 4);
    ok('Realistična, the physics Nova (C8): a hard side knock into the rear part (100 km/h, 8 m/s across) takes grip (Car.xgl, back in under 0.6 s, the mark xgK gone with it), turns the car 30-40 deg (more than 1.5x Simulacija\'s turn) and it is straight again 0.5-0.7 s after the touch; nothing NaN',
      h8.hits > 0 && !h8.nan && h8.gl > 0.3 && h8.glT != null && h8.glT < 0.6 && h8.mark > 0 && !h8.loose && h8.xgK === 0 && h8.turn >= 30 && h8.turn <= 40 && h8.turn > 1.5 * s8.turn && h8.settle >= 0.5 && h8.settle <= 0.7,
      `turned ${f(h8.turn, 1)} deg (Simulacija ${f(s8.turn, 1)}), straight after ${f(h8.settle)} s (Simulacija ${f(s8.settle)}), grip lost ${f(h8.gl)} for ${f(h8.glT)} s, ${f(h8.v, 0)} km/h at the end`);
    ok('Realistična, the physics Nova (C8): a light touch (2 and 4 m/s across at 100 km/h) turns the car under 8 deg, no more than 1.3x Simulacija\'s turn, straight again in under 0.4 s; a harder knock turns it more',
      h2.hits > 0 && h4.hits > 0 && h2.turn < 8 && h4.turn < 8 && h2.turn <= 1.3 * s2.turn && h4.turn <= 1.3 * s4.turn && h2.settle < 0.4 && h4.settle < 0.4 && h2.turn < h4.turn && h4.turn < h8.turn,
      `2 m/s: ${f(h2.turn, 1)} deg, ${f(h2.settle)} s (Simulacija ${f(s2.turn, 1)} deg); 4 m/s: ${f(h4.turn, 1)} deg, ${f(h4.settle)} s (Simulacija ${f(s4.turn, 1)} deg)`);
    // question 699-trki-vogal = C (27. 12. 2026): the same knock at every speed. Before, the push across that breaks the tail away grew with the car's
    // speed without end (js/core.js kGripR, KG_VN): the hit that spins the car at 100 km/h turned it 15-18 deg at 120 and 7-11 at 160 and more. Up to
    // 100 km/h nothing changed (the checks above; tests/potiskanje.test.js at 60 and 100 km/h), Klasična never changes (O-23-4)
    { const V = [120, 160, 200, 250], T = V.map(k => hitN(REAL, k, 8)), l2 = V.map(k => hitN(REAL, k, 2)), l4 = V.map(k => hitN(REAL, k, 4)), all = T.concat(l2, l4), K = V.slice(1).map(k => hitN(REAL, k, 8, { H: HC }));
      ok('Realistična, the physics Nova (question 699-trki-vogal = C): the same hard knock into the rear part (8 m/s across) turns the car at 120, 160, 200 and 250 km/h about as at 100 (0.8-1.2x) and it is straight again in under 1.1 s; a light touch (2 and 4 m/s) at those speeds still turns it under 8 deg, straight in under 0.55 s; nothing NaN; Klasična as it was: under 15 deg at 160, 200 and 250',
        all.concat(K).every(h => h.hits > 0 && !h.nan && !h.loose) && T.every(h => h.turn >= 0.8 * h8.turn && h.turn <= 1.2 * h8.turn && h.settle < 1.1) && l2.concat(l4).every(h => h.turn < 8 && h.settle < 0.55) && K.every(h => h.turn < 15),
        V.map((k, i) => `${k} km/h: 8 m/s ${f(T[i].turn, 1)} deg, ${f(T[i].settle)} s; 4 m/s ${f(l4[i].turn, 1)} deg, ${f(l4[i].settle)} s; 2 m/s ${f(l2[i].turn, 1)} deg` + (i ? `; Klasična 8 m/s ${f(K[i - 1].turn, 1)} deg` : '')).join(' | ') + ` (100 km/h ${f(h8.turn, 1)} deg)`); }
    ok('the physics Nova with Simulacija (cv 1): the knock takes no grip and leaves no mark (kTakeN is Realistična\'s alone)', s8.hits > 0 && s8.gl === 0 && s8.mark === 0 && s2.gl === 0 && s4.gl === 0, `turned ${f(s8.turn, 1)} deg, straight after ${f(s8.settle)} s`);
    const m6 = hitN(REAL, 100, 8, { miss: 1 }), m1 = hitN(SIM, 100, 8, { miss: 1 }), m0 = hitN(null, 100, 8, { miss: 1 });
    ok('Realistična, the physics Nova (C8), no touch: the same scene with the other car 3 m further aside (it passes behind) leaves the car\'s whole state after every step the same in cv 6, in cv 1 and by default; no grip lost, no mark',
      m6.hits === 0 && m1.hits === 0 && m0.hits === 0 && same(m6.L, m1.L) && same(m1.L, m0.L) && m6.gl === 0 && m6.mark === 0 && !m6.nan, m6.hits ? `${m6.hits} touches` : firstDiff(m6.L, m1.L) ? `differs at step ${firstDiff(m6.L, m1.L)}: ${field(m1.L[firstDiff(m6.L, m1.L) - 1], m6.L[firstDiff(m6.L, m1.L) - 1])}` : `${m6.L.length} steps, ${f(m6.v, 0)} km/h at the end`);
  }
}

// ---- Stara: the old knock ----
{
  const rear = (tx) => test(tx, () => { const A = HC.mkCar('rally', { v: 72 }), B = HC.mkCar('rally', { v: 36 }); A.place(0, 0, 0); A.vx = 20; B.place(A.m.len - 0.02, 0, 0); B.vx = 10; C.carCollide(B, A); return (B.vx - A.vx) / 10; });   // (2 cm into each other: the boxes touch, the old circles too)
  const tap = (tx) => test(tx, () => { const A = HC.mkCar('rally', { v: 60 }), B = HC.mkCar('rally', { v: 60 }); A.place(0, 0, 0); A.vx = 16.7; B.place(A.m.len - 3.0, 1.55, -0.06); B.vx = 16.7 * Math.cos(-0.06); B.vz = 16.7 * Math.sin(-0.06); B.h = -0.06; C.carCollide(B, A); return Math.abs(A.csKc); });
  const o = rear(OLD), s = rear(SIM), ko = tap(OLD), ks = tap(SIM);
  ok('Stara: the old knock (the classic\'s bounce 0.1 of the closing speed; a light touch swings the nose by the whole kick, 23 deg); Simulacija: at 10 m/s closing a little more bounce (its bumpers), a light touch swings the nose a little',
    Math.abs(o - 0.1) < 0.03 && Math.abs(ko - C.CSK.tapMax) < 1e-6 && s > 0.11 && s < 0.2 && ks < 0.25 * C.CSK.tapMax, `bounce ${f(o)} / ${f(s)} of the closing speed, swing ${f(ko * D, 1)} / ${f(ks * D, 1)} deg`);
}

// ---- Simulacija (classic physics) ----
{
  const st = run(HC, SIM, 'stand', 0.25);
  ok('Simulacija: 100 km/h into a standing car (centred): the car hit moves (equal weights), it leaves faster than the one that hit it, both between 25 and 75 km/h; no pop (under 5 cm a step at 100 km/h)',
    st.hit && st.O.v > st.P.v && st.P.v * 3.6 > 25 && st.O.v * 3.6 < 75 && st.P.v * 3.6 < 75 && st.pop < 0.05, `player ${f(st.P.v * 3.6, 1)} km/h, the other ${f(st.O.v * 3.6, 1)} km/h, pop ${f(st.pop * 100, 1)} cm`);
  // the bounce by the closing speed: a rear-end knock at 2 m/s and at 8 m/s (cars side by side in a straight line, nothing else)
  const part = (dv) => test(SIM, () => { const A = HC.mkCar('rally', { v: 72 }), B = HC.mkCar('rally', { v: 72 }); A.place(0, 0, 0); A.vx = 20; B.place(A.m.len - 0.02, 0, 0); B.vx = 20 - dv; C.carCollide(B, A); return (B.vx - A.vx) / dv; });
  const lean = test(SIM, () => { const A = HC.mkCar('rally', { v: 72 }), B = HC.mkCar('rally', { v: 72 }); A.place(0, 0, 0); A.vx = 20; B.place(A.m.len - 0.02, 0, 0); B.vx = 19.7; C.carCollide(B, A); return B.vx - A.vx; });
  const p2 = part(2), p8 = part(8);
  ok('Simulacija: the bounce by the closing speed (a light knock 0.2-0.35 of it, a hard one less, 0.1-0.2; a car leaning on another at 0.3 m/s: none)',
    p2 > 0.2 && p2 < 0.35 && p8 > 0.1 && p8 < 0.2 && p8 < p2 && Math.abs(lean) < 0.01, `2 m/s: ${f(p2)}, 8 m/s: ${f(p8)}, leaning: ${f(lean, 3)} m/s apart`);
  const bu = run(HC, SIM, 'bump');
  ok('Simulacija: a racing bump 0.6 m off the middle (120 into 100 km/h): the car ahead is pushed on, neither car turns more than 4 deg or loses grip, no pop',
    bu.hit && bu.O.v * 3.6 > 105 && bu.P.turn < 4 && bu.O.turn < 4 && bu.P.gl === 0 && bu.O.gl === 0 && bu.pop < 0.03, `the car ahead ${f(bu.O.v * 3.6, 0)} km/h, turns ${f(bu.P.turn, 1)} / ${f(bu.O.turn, 1)} deg`);
  const dr = run(HC, SIM, 'drift3');
  ok('Simulacija: a rival drifting into the player\'s flank at 3 deg nudges it (0.4-2 m/s across, under 5 deg, the slide gone in under 0.8 s: the reference video ~1 s), no grip lost',
    dr.hit && dr.P.lat > 0.4 && dr.P.lat < 2 && dr.P.turn < 5 && dr.P.calm != null && dr.P.calm < 0.8 && dr.P.gl === 0, `${f(dr.P.lat)} m/s across, ${f(dr.P.turn, 1)} deg, calm in ${f(dr.P.calm)} s`);
  const rb = run(HC, SIM, 'rub', 2.5);
  ok('Simulacija: side by side at 110 and 90 km/h, the player leaning on the other car for 1 s: they do not lock their speeds (still 12 km/h or more apart), no jitter (under 2 cm a step)',
    rb.hit && rb.P.v - rb.O.v > 12 / 3.6 && rb.pop < 0.02, `${f(rb.P.v * 3.6, 1)} / ${f(rb.O.v * 3.6, 1)} km/h, pop ${f(rb.pop * 100, 1)} cm`);
  const pi = run(HC, SIM, 'pit', 2.5), fr = run(HC, SIM, 'front', 2.5);
  ok('Simulacija: a hard tap on the player\'s rear quarter (a PIT, 8 m/s across) takes its grip: it slides and turns 15-70 deg, the grip back within 1.5 s; a knock on its front quarter does not (under 20 deg, no grip lost)',
    pi.hit && pi.P.gl > 0.3 && pi.P.turn > 15 && pi.P.turn < 70 && pi.P.glBack != null && pi.P.glBack < 1.5 && fr.hit && fr.P.gl === 0 && fr.P.turn < 20 && !pi.nan && !fr.nan,
    `PIT: grip lost ${f(pi.P.gl)}, back in ${f(pi.P.glBack)} s, turned ${f(pi.P.turn, 1)} deg; front: ${f(fr.P.gl)}, ${f(fr.P.turn, 1)} deg`);
  const fx = (tx) => test(tx, () => { const P = HC.mkCar('rally', { v: 100 }), O = HC.mkCar('rally', { v: 0 }); P.isPlayer = true; O.place(0, 0, 0); P.place(-O.m.len + 0.02, 0, 0); P.vx = 27.8; P.fxCar = O.fxCar = 0; P.fxQ = O.fxQ = 0; C.carCollide(P, O); return { fx: Math.max(P.fxCar, O.fxCar), q: P.fxQ || O.fxQ }; });
  const s1 = fx(SIM), s0 = fx({ cv: 1, cFx: 0 });
  ok('Simulacija: a knock throws sparks (fxCar over 3 m/s, not held back); with Iskre izklop none (fxQ), the scrape marks stay (fxCar)', s1.fx > 3 && !s1.q && s0.q && s0.fx > 3, JSON.stringify([s1, s0]));
}

// ---- the other versions ----
{
  const sd = run(HC, ARC, 'drift3'), ss = run(HC, SIM, 'drift3');
  const pa = run(HC, ARC, 'pit', 2.5), ps = run(HC, SIM, 'pit', 2.5), qa = run(HC, ARC, 'pitP', 2.5), qs = run(HC, SIM, 'pitP', 2.5);
  ok('Arkadna: in a side knock the player moves less than the rival (and less than in Simulacija); a PIT on the player turns it under half as much as in Simulacija, the rival PIT\'ed by the player more than in Simulacija',
    sd.P.lat < sd.O.lat && sd.P.lat < ss.P.lat && pa.P.turn < 0.5 * ps.P.turn && qa.O.turn > qs.O.turn,
    `side: player ${f(sd.P.lat)} / rival ${f(sd.O.lat)} m/s (sim ${f(ss.P.lat)}); PIT on the player ${f(pa.P.turn, 1)} deg (sim ${f(ps.P.turn, 1)}), on the rival ${f(qa.O.turn, 1)} deg (sim ${f(qs.O.turn, 1)})`);
  const pm = run(HC, SOFT, 'pit', 2.5), pk = run(HC, STUNT, 'pit', 2.5);
  ok('Mehka turns a PIT\'ed car less than Simulacija, Kaskaderska more', pm.P.turn < ps.P.turn && pk.P.turn > ps.P.turn, `Mehka ${f(pm.P.turn, 1)}, Simulacija ${f(ps.P.turn, 1)}, Kaskaderska ${f(pk.P.turn, 1)} deg`);
  const rows = [run(HC, { cv: 1, cYaw: 0.4 }, 'pit', 2.5), run(HC, { cv: 1, cGl: 0 }, 'pit', 2.5), run(HC, { cv: 1, cE: 0 }, 'bump'), run(HC, { cv: 1, cPm: 2 }, 'drift3')];
  ok('the rows over a version: less turn (cYaw 0.4) and no grip lost (cGl 0) turn a PIT\'ed car less, no bounce (cE 0) parts a bump slower, a heavier player (cPm 2) is moved less',
    rows[0].P.turn < ps.P.turn && rows[1].P.gl === 0 && rows[1].P.turn < ps.P.turn && rows[2].sep < bu0().sep && rows[3].P.lat < ss.P.lat,
    `${f(rows[0].P.turn, 1)} / ${f(rows[1].P.turn, 1)} deg (sim ${f(ps.P.turn, 1)}), apart ${f(rows[2].sep)} m/s, moved ${f(rows[3].P.lat)} m/s (sim ${f(ss.P.lat)})`);
  function bu0() { return run(HC, SIM, 'bump'); }
}

// ---- the new physics ----
{
  const dr = run(HN, SIM, 'drift3'), pi = run(HN, SIM, 'pit', 2.5), bu = run(HN, SIM, 'bump');
  ok('Nova with Simulacija: a rival drifting into the flank nudges the car (under 2 m/s, under 8 deg), a PIT turns it (over 8 deg) and it straightens (under 0.5 rad/s at the end), a bump parts the cars, nothing NaN',
    dr.hit && dr.P.lat < 2 && dr.P.turn < 8 && pi.hit && pi.P.turn > 8 && Math.abs(pi.P.wEnd) < 0.5 && !dr.nan && !pi.nan && !bu.nan && bu.sep > 0.2, `${f(dr.P.lat)} m/s ${f(dr.P.turn, 1)} deg; PIT ${f(pi.P.turn, 1)} deg, at the end ${f(pi.P.wEnd)} rad/s; bump apart ${f(bu.sep)} m/s`);
}

// ---- a friend's car online ----
{
  const r = test(SIM, () => { const P = HC.mkCar('rally', { v: 100 }), O = HC.mkCar('rally', { v: 80 }); P.isPlayer = true; O.net = true; O.place(0, 0, 0); O.vx = 22.2; P.place(-O.m.len + 0.1, 0.3, 0); P.vx = 27.8;
    const o = [O.x, O.z, O.vx, O.vz, O.w], p0 = P.x; C.carCollide(P, O); return { same: o.join() === [O.x, O.z, O.vx, O.vz, O.w].join(), moved: p0 - P.x, dv: 27.8 - P.vx }; });
  ok('online: a friend\'s car is not moved by the knock (its own phone moves it); the local car takes the whole separation and its own share of the push', r.same && r.moved > 0 && r.dv > 0.5 && r.dv < 5, JSON.stringify(r));
}

// ---- the walls as they were ----
{
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
  const hit = (tx) => test(tx, () => { const c = new C.Car(C.MODELS[4], { phys: 'cs' }); const i = 200, br = T.br[i];
    c.place(T.px[i] - T.nx[i] * (br - 0.5), T.pz[i] - T.nz[i] * (br - 0.5), Math.atan2(T.tz[i], T.tx[i]) - 0.35); c.q.i = i; T.query(c.x, c.z, i, c.q);
    const v = 25, h = c.h; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.w = 0.2; c.wq.forEach(q => q.i = -1); for (let k = 0; k < 30; k++) { c.x += c.vx / 120; c.z += c.vz / 120; T.query(c.x, c.z, c.q.i, c.q); C.wallCollide(c, T); }
    return [c.x, c.z, c.vx, c.vz, c.w].map(x => x.toFixed(6)).join(','); });
  const w = [OLD, SIM, ARC, SOFT, STUNT].map(hit), wr = hit({ cv: 6 });
  ok('walls: the knock off the barrier is the same in cv 1 to 5 (the user\'s: the walls stay as they were); Realistična has its own (its barrier checks above)', w.every(x => x === w[0]) && wr !== w[0], w.join(' | ') + ' | Realistična: ' + wr);
}

// ---- races ----
function race(tid, tx) {
  return test(tx, () => {
    Math.random = seeded(64); const T = new C.Track(C.TRACKS.find(d => d.id === tid));
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 5, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }); r.start();
    const sp = new Map(), glue = new Map(), pv = new Map(); let spins = 0, glued = 0, nan = false, hits = 0, gain = 0, gainAt = '', top = 0, wmax = 0;
    for (let k = 1; k <= 150 / DT; k++) {
      Math.random = seeded(1000 + k); if (r.player.stuckT > 3 || r.player.wrongT > 3) r.rescue(r.player); C.aiControl(r.player, r, DT); r.step(DT);   // (the player put back when stuck, as a rival is and as tests/lib/sim.js does: nose-on against a wall the autopilot alone stays there)
      for (const c of r.cars) { if (!Number.isFinite(c.x + c.z + c.vx + c.vz + c.w)) nan = true; if (c.hitCar > 3) hits++; c.hitCar = 0;
        const v = Math.hypot(c.vx, c.vz), p = pv.get(c); if (p != null && v - p > gain) { gain = v - p; gainAt = `${c.m.id} ${f(p * 3.6, 0)} -> ${f(v * 3.6, 0)} km/h at ${f(k * DT, 1)} s`; } pv.set(c, v); top = Math.max(top, v * 3.6); wmax = Math.max(wmax, Math.abs(c.w));   // (the most speed gained in a step: a knock; the fastest; the fastest turn)
        const s = Math.abs(c.beta || 0) > 0.7 && c.speed > 8; if (s && !sp.get(c)) spins++; sp.set(c, s); }
      if (k % 12 === 0) for (let a = 0; a < r.cars.length; a++) for (let b = a + 1; b < r.cars.length; b++) { const A = r.cars[a], B = r.cars[b], dx = B.x - A.x, dz = B.z - A.z; if (dx * dx + dz * dz > 36) { glue.set(a * 100 + b, 0); continue; }
        const ch = Math.cos(A.h), sh = Math.sin(A.h), lx = dx * ch + dz * sh, lz = -dx * sh + dz * ch, touch = Math.abs(lx) < A.m.len * 0.9 && Math.abs(lz) < (A.m.wid + B.m.wid) * 0.5 + 0.08 && A.speed > 5;
        const n = touch ? (glue.get(a * 100 + b) || 0) + 1 : 0; glue.set(a * 100 + b, n); if (n === 20) glued++; }
    }
    return { nan, spins, glued, hits, gain, gainAt, top, wmax, moving: r.cars.filter(c => c.speed > 5).length, n: r.cars.length };
  });
}
for (const tid of ['spa', 'bathurst']) {
  const res = [SIM, ARC, SOFT, REAL, STUNT, OLD].map(tx => race(tid, tx)), nm = ['Simulacija', 'Arkadna', 'Mehka', 'Realistična', 'Kaskaderska', 'Stara'];
  ok(`race ${tid} in every version: nothing NaN, every car moving, no two cars glued side by side for 2 s, spins at most 4 in Simulacija, Arkadna, Mehka and Realistična`,
    res.every(x => !x.nan && x.moving === x.n && x.glued === 0) && res.slice(0, 4).every(x => x.spins <= 4), res.map((x, i) => `${nm[i]}: ${x.hits} knocks, ${x.spins} spins, ${x.glued} glued, ${x.moving}/${x.n} moving`).join('; '));
  // Realistična: no launch (a knock gives a car no speed and no turn out of nothing)
  const R6 = res[3], others = res.filter(x => x !== R6), topO = Math.max(...others.map(x => x.top));
  ok(`race ${tid} in Realistična, no launch: no knock gives a car more than 8 m/s in a step, no car is faster than the fastest of the other versions by more than 5 km/h and none turns faster than 9 rad/s`,
    !R6.nan && R6.gain < 8 && R6.top < topO + 5 && R6.wmax <= 9 + 1e-9,
    `the most gained in a step ${f(R6.gain, 2)} m/s (${R6.gainAt}; the other versions ${f(Math.max(...others.map(x => x.gain)), 2)}), the fastest ${f(R6.top, 0)} km/h (the other versions ${f(topO, 0)}), the fastest turn ${f(R6.wmax, 2)} rad/s`);
}

// ---- no touch among rivals: the rubber on the track (the independent check, 12. 11. 2026) ----
// A race on a circuit with pits (Race opts.tyres; in the game a race, not a time trial, an open road or a test track) lays rubber on the
// track by what every car of the race does: one sum for the race (Core Race._marbles, mb.d), a factor in every car's grip. Rivals that
// knock one another differently in another version lay it a little differently, so in such a race a car that touches nothing is the same
// to the last digit only until they do. The link is the driving's, older than the versions, and left as it is (docs/trki-realizem.md,
// »Popravki po neodvisnem preverjanju«); checked here: it is the only one. Spa, 12 rivals, the player on pole touching nothing, its inputs
// the autopilot's of a cv 1 race played back: its driving state (ST) after every step is the same in cv 6 as in cv 1 up to the step at
// which the rubber sums of the two races first differ, and through the whole run with the cv 1 race's sum put into the cv 6 race.
{
  const tid = 'spa', n = Math.round(40 / DT), IN = ['inSteer', 'inThr', 'inBrk', 'inHand', 'digitalSteer'];
  const ST = 'x y z h vx vy vz w steer delta drift gear rpm axF vl vt beta slipF slipR spin lock dist lap wet dmg xgl cSx cSz'.split(' ');
  const firstDiff = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i + 1; return 0; };   // (the step, from 1; 0: none)
  const which = (a, b) => { const p = a.split(';'), q = b.split(';'), i = p.findIndex((x, j) => x !== q[j]); return i < 0 ? '' : `${p[i]} / ${q[i]}`; };
  // rec: the inputs to play back (none: the autopilot's, recorded); sum: the rubber sum to put in at every step (none: the race's own)
  const run = (tx, rec, sum) => test(tx, () => {
    Math.random = seeded(64); const T = new C.Track(C.TRACKS.find(d => d.id === tid));
    const r = new C.Race(T, { numAI: 12, playerGrid: 1, laps: 5, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs', tyres: true }); r.start();
    const p = r.player, o = { on: !!r.mb, L: [], d: [], v: [], ins: [], touch: 0, knock: 0 };
    // (the given sum in place of what this race lays in the step, then the rubber's share of every car's grip as ever)
    if (sum && r.mb) { const lay = r._marbles; r._marbles = function (dt) { const s = this.state; this.state = ''; this.mb.d = sum[this._k]; lay.call(this, dt); this.state = s; }; }
    for (let k = 1; k <= n; k++) {
      for (const c of r.cars) c.hitCar = c.hitWall = c.hitDebris = 0; Math.random = seeded(1000 + k);
      if (rec) Object.assign(p, rec[k - 1]); else { C.aiControl(p, r, DT); o.ins.push(Object.fromEntries(IN.map(q => [q, p[q]]))); }
      r._k = k - 1; r.step(DT);
      o.L.push(ST.map(q => `${q}=${p[q]}`).join(';')); o.d.push(r.mb ? r.mb.d : 0); o.v.push([p.x, p.z, p.vx, p.vz, p.wet]);
      if (!o.touch && (p.hitCar || p.hitWall || p.hitDebris || p.xgl || p.cSx || p.cSz || p.csKc)) o.touch = k;
      if (!o.knock && r.cars.some(c => c.hitCar > 0 || c.hitWall > 0 || c.hitDebris > 0)) o.knock = k;
    }
    o.dist = p.dist; return o;
  });
  const R0 = run(SIM), A = run(SIM, R0.ins), B = run(REAL, R0.ins), E = run(REAL, R0.ins, A.d);
  const d0 = firstDiff(R0.L, A.L), dB = firstDiff(A.L, B.L), dE = firstDiff(A.L, E.L), dM = firstDiff(A.d, B.d);
  let mp = 0, mv = 0, mw = 0;   // (the largest differences to the end of the run without the sum put in: the place, the speed, the grip)
  for (let k = 0; k < n; k++) { const a = A.v[k], b = B.v[k]; mp = Math.max(mp, Math.hypot(a[0] - b[0], a[1] - b[1])); mv = Math.max(mv, Math.hypot(a[2] - b[2], a[3] - b[3])); mw = Math.max(mw, Math.abs(a[4] - b[4]) / a[4]); }
  ok('Realistična, no touch among rivals (a race with the rubber on the track: Spa, 12 rivals, the player on pole touching nothing for 40 s, its inputs the autopilot\'s of the cv 1 race played back): the driving state of the player after every step is the same in cv 6 as in cv 1 up to the step at which the rubber sums of the two races first differ (not before the rivals\' first knock), and through the whole run with the cv 1 race\'s sum put into the cv 6 race; the control: the sums do differ in the run',
    A.on && [R0, A, B, E].every(x => !x.touch) && A.knock > 0 && B.knock === A.knock && d0 === 0 && dM >= A.knock && (!dB || dB >= dM) && dE === 0 && A.dist > 500,
    !A.on ? 'the race has no rubber on the track' : [R0, A, B, E].some(x => x.touch) ? `the player touched something (steps ${[R0, A, B, E].map(x => x.touch).join(', ')})`
      : d0 ? `the inputs played back do not give the autopilot's drive: step ${d0}, ${which(R0.L[d0 - 1], A.L[d0 - 1])}`
      : dE ? `with the cv 1 race's sum the player differs at step ${dE}: ${which(A.L[dE - 1], E.L[dE - 1])}`
      : `the rivals' first knock at step ${A.knock} (cv 6: ${B.knock}); the rubber sums first differ at step ${dM}${dM ? ` (${A.d[dM - 1]} / ${B.d[dM - 1]})` : ''}; the player first differs at step ${dB}${dB ? ` (${which(A.L[dB - 1], B.L[dB - 1])})` : ''}, to the end of the run by at most ${mp.toExponential(1)} m, ${mv.toExponential(1)} m/s and ${mw.toExponential(1)} of its grip; with the cv 1 race's sum the same over ${n} steps (${f(A.dist, 0)} m)`);
}

// ---- the source of the strongest knock of a step (fxK, Core fxSrc: the marks' paint, js/render.js xSrcCar) ----
// Two cars knock a third in the same step, one from behind (9 m/s closing), one into its flank (2 m/s): the third's fxK is the stronger one's
// paint in either order (its contact point is the last knock's, as before); each of the two has the third's; bookkeeping only: the
// speeds after the knocks are the same to the bit with the paints swapped
{
  const two = (tx, strongFirst, swap) => test(tx, () => { const P = HC.mkCar('rally', { v: 0 }), A = HC.mkCar('rally', { v: 32 }), B = HC.mkCar('rally', { v: 14 });
    P.color = 0x101010; A.color = swap ? 0x2040c0 : 0xc02020; B.color = swap ? 0xc02020 : 0x2040c0;
    P.place(0, 0, 0); A.place(-(P.m.len - 0.02), 0, 0); A.vx = 9; B.place(0, P.m.wid * 0.5 + P.m.len * 0.5 - 0.02, -Math.PI / 2); B.vz = -2;
    for (const c of [P, A, B]) { c.fxCar = 0; C.fxKOf(c, true); }
    if (strongFirst) { C.carCollide(A, P); C.carCollide(B, P); } else { C.carCollide(B, P); C.carCollide(A, P); }
    const last = strongFirst ? B : A;
    return { k: C.fxKOf(P), fx: P.fxCar, a: C.fxKOf(A), b: C.fxKOf(B), plain: [P, A, B].every(c => !('fxK' in c)), A: A.color, B: B.color, pt: P.contactX === last.contactX && P.contactZ === last.contactZ, s: [P, A, B].map(c => [c.x, c.z, c.h, c.vx, c.vz, c.w].join()).join(';') }; });
  for (const [nm, tx] of [['Simulacija', SIM], ['Realistična', REAL], ['Stara', { cv: 5 }]]) {
    const r = [two(tx, true), two(tx, false)], s = [two(tx, true, true), two(tx, false, true)];
    ok(`${nm}: two cars knock a third in one step: its fxK is the stronger one's paint in either order (the contact point the last knock's), theirs the third's; kept beside the car (no new field in a race's recorded state); the speeds the same whatever the paints`,
      r.every(o => o.plain && o.fx > 3 && o.k === o.A && o.a === 0x101010 && o.b === 0x101010 && o.pt) && s.every(o => o.k === o.A) && r[0].s === s[0].s && r[1].s === s[1].s,
      `strong first: fxK ${r[0].k && r[0].k.toString(16)}, fxCar ${r[0].fx.toFixed(1)}; weak first: fxK ${r[1].k && r[1].k.toString(16)}, fxCar ${r[1].fx.toFixed(1)} (the stronger car's paint ${r[0].A.toString(16)})`);
  }
  // an entry holds only for the fxCar it was set at (fxKOf: undefined, nothing known, once fxCar is cleared or raised without fxSrc: a contact
  // set by hand, a trailer's after its tractor took it); null is only ever a paintless strongest knock; a tie keeps the first, a weaker later knock changes nothing
  const knock = (tx) => test(tx, () => { const P = HC.mkCar('rally', { v: 0 }), A = HC.mkCar('rally', { v: 32 }); P.color = 0x808080; A.color = 0xc02020;
    P.place(0, 0, 0); A.place(-(P.m.len - 0.02), 0, 0); A.vx = 9; C.carCollide(A, P); return { P, A }; });
  for (const [nm, tx] of [['Simulacija', SIM], ['Realistična', REAL], ['Stara', { cv: 5 }]]) {
    const { P, A } = knock(tx), k0 = C.fxKOf(P), f0 = P.fxCar; P.fxCar = 0; const z = C.fxKOf(P); P.fxCar = f0 + 4; const up = C.fxKOf(P); P.fxCar = f0; const back = C.fxKOf(P);
    C.fxSrc(P, null, f0); const tie = C.fxKOf(P); C.fxSrc(P, null, f0 + 1); P.fxCar = f0 + 1; const thing = C.fxKOf(P);
    C.fxSrc(P, A, f0 + 0.5); const weak = C.fxKOf(P), tk = C.fxKOf(P, true), gone = C.fxKOf(P);
    ok(`${nm}: fxK holds only for the fxCar it was set at: nothing known (undefined) with fxCar cleared or raised by hand, the car's paint again at its own strength; a paintless thing as strong does not take it over (the first holds), a stronger one does (null), a weaker car after it does not; taken: nothing known`,
      k0 === 0xc02020 && z === undefined && up === undefined && back === 0xc02020 && tie === 0xc02020 && thing === null && weak === null && tk === null && gone === undefined,
      `fxCar ${f0.toFixed(1)}: ${[k0, z, up, back, tie, thing, weak, tk, gone].map(String).join(', ')}`);
    const b = knock(tx); delete b.A.color; b.P.fxCar = 0; C.fxKOf(b.P, true); C.fxSrc(b.P, b.A, 5); b.P.fxCar = 5;
    ok(`${nm}: a car without a colour is a knock without paint (null, not unknown: no search by the contact point)`, C.fxKOf(b.P) === null, String(C.fxKOf(b.P)));
  }
  // a trailer's knock is its tractor's (Race._tlStep, fxKFrom): a car into a tank's flank at 6 m/s: the tractor has that car's paint, the car
  // null (a trailer has no paint), the trailer's fxCar and its entry cleared together (nothing known even with its fxCar put back by hand);
  // a tractor with a stronger knock of its own keeps its own word, the trailer's entry cleared all the same
  let spaT = null;
  for (const [nm, tx] of [['Simulacija', SIM], ['Realistična', REAL], ['Stara', { cv: 5 }]]) {
    const rig = (own) => test(tx, () => { const orig = Math.random; Math.random = seeded(7); try {
      const T = spaT || (spaT = new C.Track(C.TRACKS.find(x => x.id === 'spa')));
      const r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'cisterna'), assist: 0, phys: 'cs', seed: 5, difficulty: 1, damage: 1 }); r.start();
      const c = r.player, O = r.cars.find(x => x !== c), R = c.tl; c.color = 0x2040c0;
      for (const x of [c, R, O]) { x.fxCar = 0; C.fxKOf(x, true); }
      if (own) { C.fxSrc(c, null, 20); c.fxCar = 20; }
      const w = (R.m.wid + O.m.wid) * 0.5 - 0.05, s = 6; O.place(R.x - Math.sin(R.h) * w, R.z + Math.cos(R.h) * w, R.h); O.y = R.y; O.vx = Math.sin(R.h) * s; O.vz = -Math.cos(R.h) * s;
      r._tlStep(DT, false);
      const o = { c: C.fxKOf(c), cf: c.fxCar, O: C.fxKOf(O), of: O.fxCar, col: O.color, R: C.fxKOf(R), rf: R.fxCar, Od: O.dents.map(d => C.dentHit(d)), cn: c.dents.length, mO: O.m.mass + (O.tl ? O.tl.m.mass : 0), mR: R.m.mass }; R.fxCar = o.of; o.Rh = C.fxKOf(R); return o; } finally { Math.random = orig; } });
    const a = rig(false), b = rig(true);
    ok(`${nm}: a car knocks a trailer: the tractor's fxK is that car's paint, the car's null (a trailer has none), the trailer's fxCar and its entry cleared together (nothing known with its fxCar put back by hand); a tractor with a stronger knock of its own keeps its own (null), the trailer's cleared all the same`,
      a.col != null && a.of > 3 && a.cf === a.of && a.c === a.col && a.O === null && a.rf === 0 && a.R === undefined && a.Rh === undefined && b.cf === 20 && b.c === null && b.O === null && b.rf === 0 && b.R === undefined && b.Rh === undefined,
      `fxCar ${a.of.toFixed(1)}: the tractor ${String(a.c)}, the car ${String(a.O)}, the trailer ${String(a.R)} / ${String(a.Rh)}; with its own knock of 20: ${String(b.c)}, ${String(b.R)} / ${String(b.Rh)}`);
    // (the car's dent, by the trailer's weight and the car's, that car's own trailer with it: a tanker as well here; the trailer and its tractor have none of it)
    const kr = nm === 'Realistična', w = kr ? 2 * a.mR / (a.mO + a.mR) : 1, h = a.Od[0];
    ok(`${nm}: that knock's dent on the car: ${kr ? 'its share by the trailer\'s weight and its own with its own trailer' : nm === 'Stara' ? 'nothing known of it, as in every older version' : 'its share 1'}; the tractor has no dent of it`,
      a.Od.length === 1 && a.cn === 0 && b.cn === 0 && (!kr || Math.abs(w - 1) > 0.05) && (nm === 'Stara' ? h === null : !!h && Math.abs(h.s - w) < 1e-9 && Math.abs(h.q - w / 2) < 1e-9),
      `the car and its own trailer ${a.mO} kg, the trailer ${a.mR} kg: ${h ? 'share ' + f(h.s, 3) + ', of the speed ' + f(h.q, 3) : String(h)}; the tractor's dents ${a.cn}`);
  }
  // how hard each of the two was struck (its dent's s: the closing speed times it folds its nose, js/render.js xDent, xCrush; question
  // 700-trki-vdrtina = A, »Po masi«): two alike 1 and 1 to the bit, BURJA R7 into KAMEN PUŠČAVA (7000 kg) 1.72 and 0.28, twice the other's part of
  // the pair's weight, whichever of them drives, whichever is the first of the pair; q, the car's part of the speed, half of it. The run's own knock
  // (crashCollide) and a friend's push (netTake) tell no way of the blow: { v, s } alone, and for two alike nothing, as in the other versions
  const shares = (tx, ia, ib, how) => test(tx, () => { const A = HC.mkCar(ia, { v: 0 }), B = HC.mkCar(ib, { v: 0 }), v = how === 'run' ? 24 : 12; B.place(0, 0, 0); A.place(-((A.m.len + B.m.len) * 0.5 - 0.02), 0, 0); if (how === 'back') B.vx = -v; else A.vx = v;
    if (how === 'run') for (const c of [A, B]) c.ck = { gl: 0, m: c.m.mass };
    const keys = [A, B].map(c => Object.keys(c).join()).join(';');
    for (const c of [A, B]) { c.fxCar = 0; C.fxKOf(c, true); }
    if (how === 'run') C.crashCollide(A, B); else if (how === 'swap') C.carCollide(B, A); else C.carCollide(A, B);
    const M = A.m.mass + B.m.mass, h = (c) => c.dents.length === 1 ? C.dentHit(c.dents[0]) : undefined;
    return { a: h(A), b: h(B), v, wa: 2 * B.m.mass / M, wb: 2 * A.m.mass / M, plain: [A, B].map(c => Object.keys(c).join()).join(';') === keys && Object.keys(A.dents[0] || {}).join() === 'lx,lz,amt' }; });
  const sh = (h) => h === undefined ? 'no dent' : h ? f(h.s) + (h.q ? ' (' + f(h.q) + ')' : '') : 'nothing', is = (h, s, v) => !!h && Math.abs(h.s - s) < 1e-9 && Math.abs(h.v - v) < 0.2;
  for (const [nm, tx] of [['Simulacija', SIM], ['Realistična', REAL], ['Stara', { cv: 5 }]]) {
    const hows = ['', 'swap', 'back'], eq = hows.map(h => shares(tx, 'rally', 'rally', h)), un = hows.map(h => shares(tx, 'rally', 'kamen', h)), kr = nm === 'Realistična', old = nm === 'Stara';
    ok(`${nm}: a car's share of a knock, beside its dent: ${old ? 'nothing known, as before' : `two alike 1 and 1${kr ? ', BURJA R7 into KAMEN PUŠČAVA by the two weights (about 1.72 and 0.28, together 2)' : ', and BURJA R7 into KAMEN PUŠČAVA the same'}, its part of the speed half of it`}, whichever drives, whichever is the first of the pair; no new field on the car or its dent`,
      [...eq, ...un].every(o => o.plain) && (old ? [...eq, ...un].every(o => o.a === null && o.b === null)
        : eq.every(o => [o.a, o.b].every(h => is(h, 1, o.v) && h.s === 1 && h.q === 0.5)) && un.every(o => kr ? is(o.a, o.wa, o.v) && is(o.b, o.wb, o.v) && o.a.s > 1.6 && o.b.s < 0.4 && [o.a, o.b].every(h => Math.abs(h.q - h.s / 2) < 1e-9)
          : [o.a, o.b].every(h => is(h, 1, o.v) && h.q === 0.5))),
      `alike ${eq.map(o => sh(o.a) + ' / ' + sh(o.b)).join(', ')}; unlike ${un.map(o => sh(o.a) + ' / ' + sh(o.b)).join(', ')}`);
    const re = shares(tx, 'rally', 'rally', 'run'), ru = shares(tx, 'rally', 'kamen', 'run');
    ok(`${nm}: the run from the police: ${kr ? 'BURJA R7 into KAMEN PUŠČAVA: the closing speed and the share by the two weights alone (no way of the blow: the dent keeps its shape), two alike nothing' : 'nothing known of its dents, as before'}`,
      re.plain && ru.plain && re.a === null && re.b === null && (kr ? is(ru.a, ru.wa, ru.v) && is(ru.b, ru.wb, ru.v) && [ru.a, ru.b].every(h => Object.keys(h).join() === 'v,s') : ru.a === null && ru.b === null),
      `alike ${sh(re.a)} / ${sh(re.b)}; unlike ${sh(ru.a)} / ${sh(ru.b)}`);
  }
  // a friend's push over the net (netTake): this phone's car alone is dented, by the two weights
  {
    const net = (ia, ib) => test(REAL, () => { const c = HC.mkCar(ia, { v: 0 }), o = HC.mkCar(ib, { v: 0 }); c.grid = 0; o.grid = 1; o.net = true; c.place(0, 0, 0); o.place((c.m.len + o.m.len) * 0.5, 0, 0);
      const done = C.netTake({ cars: [c, o] }, { za: 0, od: 1, Px: -4000, Pz: 0, rx: c.m.len * 0.5, rz: 0.2, vn: 12 }), M = c.m.mass + o.m.mass; return { done, h: c.dents.length === 1 ? C.dentHit(c.dents[0]) : undefined, on: o.dents.length, w: 2 * o.m.mass / M }; });
    const e = net('rally', 'rally'), l = net('rally', 'kamen'), k = net('kamen', 'rally');
    ok('Realistična: a friend\'s push over the net: this car\'s dent with the closing speed and its share by the two weights (within the fuel\'s weight), two alike nothing; the friend\'s car not dented here',
      [e, l, k].every(x => x.done === true && x.on === 0) && e.h === null && [l, k].every(x => !!x.h && Object.keys(x.h).join() === 'v,s' && x.h.v === 12 && Math.abs(x.h.s - x.w) < 0.02) && l.h.s > 1.6 && k.h.s < 0.4,
      `alike ${sh(e.h)}, BURJA R7 pushed by KAMEN PUŠČAVA ${sh(l.h)}, the other way round ${sh(k.h)}`);
  }
}

// Realistična and the traffic (Traffic._hitVeh -> _hitVehR, _runBikeR; docs/trki-realizem.md): one touch of the player's car (BURJA R7) and
// a vehicle of the endless drive's traffic (Bathurst), Traffic._hitVeh called once on the two as placed (no step: neither drives). In cv 6:
// the momentum of the car (with its fuel) and a vehicle knocked loose is kept to 1e-9 both ways, the kinetic energy with both turns never
// grows; a vehicle that stays on its lane (a truck, a bus brushed along its flank) keeps the pair's momentum along the lane (to 1e-6; its
// tyres take what goes across) and never rolls backwards; the bounce by the closing speed (120 km/h: under 0.2; the old touch 0.25); a touch
// 0.6 m off the middle turns the car (the old touch only swings its nose), the mirror image the other way; a cyclist run over: the car loses
// (1 + e) m / (M + m) of its speed (under 10 %; the old rule 15 % + 1 m/s), the bicycle leaves faster than the car, the same event and the
// same count of the traffic's random numbers. cv 1 and cv 5 (and a friend's car online in cv 6): the old touch, by its own numbers
{
  let bT = null;
  const hit = (tx, o) => test(tx, () => { const orig = Math.random; Math.random = seeded(7); try {
    const T = bT || (bT = new C.Track(C.TRACKS.find(x => x.id === 'bathurst')));
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === 'rally'), assist: 2, phys: 'cs', seed: 9, difficulty: 1, damage: 2, endless: true }); r.start();
    const P = r.player, tf = r.tf; tf.win.dens = 0; for (const q of tf.veh) q.off = true;
    const v = tf._veh(1, o.p === 5 ? 2 : o.p, P.q.s + 60, o.p); v.off = true; tf._winPlace(v, P.q.s + 60, 0); v.v = o.vt || 0; tf._pose(v, 0); tf._pose(v, 0);
    const hx = Math.cos(v.h), hz = Math.sin(v.h), h = v.h + (o.bok || o.kot || 0) / D, off = o.off || 0;
    if (o.bok) { const side = -(v.wid / 2 + P.m.wid / 2 - 0.05); P.x = v.x - hx * (v.len / 2 - 3) - hz * side; P.z = v.z - hz * (v.len / 2 - 3) + hx * side; }   // (its nose into the flank, 3 m ahead of the tail)
    else if (o.kot) { const ux = Math.cos(h), uz = Math.sin(h), kr = o.kot / D, dist = P.m.len / 2 + Math.abs(Math.cos(kr)) * v.len / 2 + Math.abs(Math.sin(kr)) * v.wid / 2 - (o.gl || 0.05); P.x = v.x - ux * dist - uz * off; P.z = v.z - uz * dist + ux * off; }   // (its nose into the vehicle at kot degrees to its heading: 90 into the flank, 180 head-on; 5 cm in or gl m, off across the car's heading)
    else { const back = v.len / 2 + P.m.len / 2 - 0.05; P.x = v.x - hx * back - hz * off; P.z = v.z - hz * back + hx * off; }   // (from behind, 5 cm in)
    P.px = P.x; P.pz = P.z; P.h = P.ph = h; P.vx = Math.cos(h) * o.v; P.vz = Math.sin(h) * o.v; P.w = o.w || 0; P.net = !!o.net;
    const ma = P.m.mass + (P.fuelKg || 0), mb = v.mass, Ia = P.I * ma / P.m.mass, Ib = mb * (v.len * v.len + v.wid * v.wid) / 12;
    const vv = () => v.st === 0 ? [T.tx[v.i] * v.v * v.dir, T.tz[v.i] * v.v * v.dir] : [v.vx, v.vz];
    const b0 = vv(), k0x = v.vx || 0, k0z = v.vz || 0, c0x = P.vx, c0z = P.vz, p0x = ma * P.vx + mb * b0[0], p0z = ma * P.vz + mb * b0[1], E0 = 0.5 * ma * o.v * o.v + 0.5 * mb * (b0[0] * b0[0] + b0[1] * b0[1]) + 0.5 * Ia * P.w * P.w;
    tf._hitVeh(P, v); const b1 = vv(), dpx = ma * P.vx + mb * b1[0] - p0x, dpz = ma * P.vz + mb * b1[1] - p0z, p0 = Math.hypot(p0x, p0z);
    const Ew = v.st === 1 ? 0.5 * Ib * v.w * v.w : 0, E1 = 0.5 * ma * (P.vx * P.vx + P.vz * P.vz) + 0.5 * Ia * P.w * P.w + 0.5 * mb * (b1[0] * b1[0] + b1[1] * b1[1]) + Ew;   // (Ew: the fallen bicycle's own spin)
    return { st: v.st, dp: Math.hypot(dpx, dpz) / p0, dpl: (dpx * hx + dpz * hz) / p0, dE: (E1 - E0) / E0, vc: Math.hypot(P.vx, P.vz), vcl: P.vx * hx + P.vz * hz, vb: b1[0] * hx + b1[1] * hz, vbn: Math.hypot(b1[0], b1[1]), vv: v.v, w: P.w, kc: P.csKc || 0,
      dEk: (E1 - Ew - E0 + 0.5 * mb * (b0[0] * b0[0] + b0[1] * b0[1] - k0x * k0x - k0z * k0z)) / E0, dpk: Math.hypot(dpx + mb * (b0[0] - k0x), dpz + mb * (b0[1] - k0z)) / p0, dvc: Math.hypot(P.vx - c0x, P.vz - c0z), dvb: Math.hypot(b1[0] - k0x, b1[1] - k0z),   // (a cyclist, by the velocity the bicycle holds itself, the one _runBikeR reads: k0)
      wb: v.w || 0, dEs: (E1 - E0 + 0.5 * mb * (b0[0] * b0[0] + b0[1] * b0[1] - k0x * k0x - k0z * k0z)) / E0,   // (the fallen bicycle's own spin, and the energy by k0 with that spin counted: fizika-6, 28. 11.)
      R: tf.R(), ev: tf.evK, dmg: P.dmg, hitCar: P.hitCar, wh: tf.win.hit, ma, mb, nan: !Number.isFinite(P.vx + P.vz + P.w + P.x + P.z + v.x + v.z + v.s + v.d + v.v + (v.vx || 0) + (v.vz || 0) + (v.w || 0)) };
  } finally { Math.random = orig; } });
  const V = 120 / 3.6, NAME = ['avto', 'kombi', 'avtobus', 'motor', 'kolo', 'tovornjak'];
  // loose bodies: the momentum both ways, the energy, the bounce
  { const rows = []; let okAll = true;
    for (const p of [0, 1, 2, 3]) for (const v of [60 / 3.6, V, 200 / 3.6]) for (const off of [0, 0.6, -0.6]) { const q = hit(REAL, { p, v, off }), e = (q.vb - q.vcl) / v;
      const good = !q.nan && q.st === 1 && q.dp < 1e-9 && q.dE < 1e-9 && q.dE > -0.97 && e >= (off ? -0.05 : -1e-9) && e < 0.2 && q.wh === 1 && q.hitCar > 3 && q.ev === 'crash'; if (!good) okAll = false;
      if (!good || (off === 0 && v === V)) rows.push(`${NAME[p]} ${f(v * 3.6, 0)} km/h ${off}: dp ${q.dp.toExponential(1)}, dE ${f(q.dE * 100, 1)} %, e ${f(e)}, st ${q.st}`); }
    { const q = hit(REAL, { p: 0, v: V, vt: 60 / 3.6 }); if (q.nan || q.dp > 1e-6 || q.dE > 1e-9 || q.st !== 1) okAll = false; rows.push(`120 into a car at 60 km/h: dp ${q.dp.toExponential(1)}, dE ${f(q.dE * 100, 1)} %`); }   // (its lane's tangent between two samples: 1e-6)
    ok('Realistična, the traffic: a car, a van, a bus and a motorbike rear-ended at 60-200 km/h (centred and 0.6 m off either way) come loose and the pair keeps its momentum (1e-9), never gains energy, the bounce 0-0.2 (between the mass centres; off the middle the pair also turns about the touch, so they part up to 0.05 slower than the touch itself: -0.05 to 0.2); a touch ends the endless drive, a crash event', okAll, rows.join('; ')); }
  // the turn, the mirror image, against the old touch
  { const a = hit(REAL, { p: 0, v: V, off: 0.6 }), b = hit(REAL, { p: 0, v: V, off: -0.6 }), o = hit(SIM, { p: 0, v: V, off: 0.6 }), c = hit(REAL, { p: 0, v: V });
    ok('Realistična, the traffic: 0.6 m off the middle the car turns (1-9 rad/s, away from the vehicle; centred not at all), the mirror image the other way to 1e-9; the old touch leaves its yaw rate alone and swings the nose',
      Math.abs(a.w) > 1 && Math.abs(a.w) <= 9 && Math.abs(a.w + b.w) < 1e-9 && Math.abs(a.vc - b.vc) < 1e-9 && Math.abs(c.w) < 1e-9 && o.w === 0 && Math.abs(o.kc) > 0.3,
      `w ${f(a.w)} / ${f(b.w)} rad/s, centred ${c.w.toExponential(1)}; cv 1: w ${o.w}, the nose ${f(o.kc * D, 1)} deg`); }
  // on its lane: a truck rear-ended, a bus and a truck brushed along the flank
  { const rows = []; let okAll = true;
    for (const o of [{ p: 5, v: V }, { p: 5, v: 60 / 3.6 }, { p: 2, v: V, bok: 5 }, { p: 2, v: 60 / 3.6, bok: 30 }, { p: 5, v: V, bok: 30 }, { p: 5, v: 60 / 3.6, bok: 5 }]) { const q = hit(REAL, o);
      const good = !q.nan && q.st === 0 && Math.abs(q.dpl) < 1e-6 && q.dE < 1e-9 && q.vv >= 0 && q.vc < o.v + 1e-9; if (!good) okAll = false;
      rows.push(`${NAME[o.p]} ${f(o.v * 3.6, 0)} km/h${o.bok ? ' ' + o.bok + ' deg' : ''}: along ${q.dpl.toExponential(1)}, dE ${f(q.dE * 100, 1)} %, the car ${f(q.vc * 3.6, 1)}, it ${f(q.vv * 3.6, 2)} km/h`); }
    ok('Realistična, the traffic: a vehicle that stays on its lane (a truck rear-ended, a bus and a truck brushed at 5 and 30 deg) keeps the pair\'s momentum along the lane (1e-6), no energy gained, it never rolls backwards, the car never faster', okAll, rows.join('; ')); }
  // a cyclist run over
  { const rows = []; let okAll = true;
    for (const v of [60 / 3.6, V, 200 / 3.6]) for (const off of [0, 0.4]) { const q = hit(REAL, { p: 4, v, off }), o = hit(SIM, { p: 4, v, off }), loss = 1 - q.vc / v, want = 1.3 * q.mb / (q.ma + q.mb);
      const good = !q.nan && q.st === 1 && q.dp < 1e-9 && q.dE < 1e-9 && loss > 0.04 && loss < 0.1 && loss < want + 0.02 && q.vb > q.vcl && q.vb < 1.2 * v && q.ev === 'bike' && o.ev === 'bike' && q.R === o.R && q.dmg === o.dmg && q.wh === 1
        && Math.abs(o.vc - (v - Math.min(v, 0.15 * v + 1))) < 1e-9 && Math.abs(o.vb - 0.5 * v) < 1e-9; if (!good) okAll = false;
      rows.push(`${f(v * 3.6, 0)} km/h ${off}: the car -${f(loss * 100, 1)} % (cv 1 -${f((1 - o.vc / v) * 100, 1)} %), the bicycle ${f(q.vb / v)} v (cv 1 ${f(o.vb / v)} v), dp ${q.dp.toExponential(1)} (cv 1 ${f(o.dp)})`); }
    ok('Realistična, the traffic: a cyclist run over: the pair keeps its momentum (1e-9), the car loses 4-10 % of its speed, the bicycle leaves faster than the car (under 1.2 v); the same event, damage and count of the traffic\'s random numbers as cv 1, which keeps its rule (the car -(15 % + 1 m/s), the bicycle 0.5 v)', okAll, rows.join('; ')); }
  // a cyclist run over, the touch not closing (the car slower than the bicycle ahead): nothing to the car, the bicycle keeps its velocity (fizika-6)
  { const rows = []; let okAll = true;
    for (const [v, vt, off] of [[3, 8, 0], [20 / 3.6, 30 / 3.6, 0.4], [40 / 3.6, 45 / 3.6, -0.3]]) { const q = hit(REAL, { p: 4, v, vt, off }), o = hit(SIM, { p: 4, v, vt, off });
      const good = !q.nan && q.st === 1 && q.dvc === 0 && q.w === 0 && q.dvb === 0 && q.wb === 0 && q.ev === 'bike' && o.ev === 'bike' && q.R === o.R && q.dmg === o.dmg && q.wh === 1; if (!good) okAll = false;
      rows.push(`${f(v * 3.6, 0)} km/h behind ${f(vt * 3.6, 0)} km/h, ${off}: the car ${q.dvc.toExponential(1)} m/s, ${q.w.toExponential(1)} rad/s, the bicycle ${q.dvb.toExponential(1)} m/s, its spin ${q.wb} rad/s`); }
    ok('Realistična, the traffic: a cyclist run over, the touch not closing (the car slower than the bicycle ahead): the car keeps its velocity and turn and the bicycle its velocity to the last bit, the fallen bicycle takes no spin of its own, the rider falls; the same event, damage and count of the traffic\'s random numbers as cv 1', okAll, rows.join('; ')); }
  // a cyclist caught up slowly (the throw aside is worth more than the touch loses): the two gain no energy, the momentum kept (fizika-6)
  { const rows = []; let okAll = true;
    for (const [v, vt] of [[35 / 3.6, 30 / 3.6], [28 / 3.6, 25 / 3.6], [60 / 3.6, 30 / 3.6]]) for (const w of [0, 3, -3]) for (const off of [0, 0.4]) { const q = hit(REAL, { p: 4, v, vt, w, off });
      const good = !q.nan && q.st === 1 && q.dpk < 1e-9 && q.dEs < 1e-9 && q.ev === 'bike' && q.wh === 1; if (!good) okAll = false;
      rows.push(`${f(v * 3.6, 0)}/${f(vt * 3.6, 0)} km/h, ${w} rad/s, ${off}: dE ${q.dEs.toExponential(2)}, dp ${q.dpk.toExponential(1)}, the bicycle +${f(q.dvb)} m/s, ${f(q.wb)} rad/s`); }
    ok('Realistična, the traffic: a cyclist caught up slowly, the car straight or turning (3 rad/s either way): the two gain no energy (1e-9 of it; the fallen bicycle\'s own spin counted), the pair keeps its momentum (1e-9)', okAll, rows.join('; ')); }
  // a cyclist run over, the fallen bicycle's own spin (fizika-6, 28. 11.): by where the push takes it, counted in the two's energy, from every side
  { const rows = []; let okAll = true;
    for (const [kot, off] of [[0, 0.4], [90, 0.5], [90, -0.5], [180, 0.4], [45, 0.3], [135, 0.3]]) for (const v of [20 / 3.6, 60 / 3.6, 200 / 3.6]) for (const vt of [0, 20 / 3.6]) {
      const gl = kot % 90 ? 0.3 : 0, a = hit(REAL, { p: 4, v, vt, off, kot, gl }), b = hit(REAL, { p: 4, v, vt, off: -off, kot: -kot, gl }), o = hit(SIM, { p: 4, v, vt, off, kot, gl });   // (b: the mirror image about the bicycle's length; at 45 and 135 deg 0.3 m in: two round corners meet that much later than two sharp ones, the old touch's circles too)
      const good = !a.nan && a.st === 1 && a.dpk < 1e-9 && a.dEs < 1e-9 && Math.abs(a.wb + b.wb) < 1e-9 && Math.abs(a.dEs - b.dEs) < 1e-9 && a.ev === 'bike' && o.ev === 'bike' && a.R === o.R && a.dmg === o.dmg; if (!good) okAll = false;
      rows.push(`${kot} deg ${off} m, ${f(v * 3.6, 0)}/${f(vt * 3.6, 0)} km/h: ${f(a.wb)} / ${f(b.wb)} rad/s, dE ${f(a.dEs * 100, 2)} %, dp ${a.dpk.toExponential(1)}${good ? '' : ' !'}`); }
    ok('Realistična, the traffic: a cyclist run over from behind, into the flank, head-on and at 45 and 135 deg, off the middle, at 20-200 km/h, the bicycle standing or riding: the two gain no energy with the fallen bicycle\'s own spin counted (1e-9 of it), the pair keeps its momentum (1e-9), the mirror image spins the other way (1e-9); the same event, damage and count of the traffic\'s random numbers as cv 1', okAll, rows.join('; ')); }
  { const rows = []; let okAll = true, w0 = 0;
    for (const v of [20 / 3.6, 60 / 3.6, 200 / 3.6]) { const c0 = hit(REAL, { p: 4, v }), c1 = hit(REAL, { p: 4, v, kot: 180 }), a = hit(REAL, { p: 4, v, kot: 90, off: 0.5 }), b = hit(REAL, { p: 4, v, kot: 90, off: -0.5 });
      const good = Math.abs(c0.wb) < 1e-9 && Math.abs(c1.wb) < 1e-9 && a.wb < -0.2 && b.wb > 0.2 && Math.abs(a.wb + b.wb) < 1e-9 && b.wb > 2 * w0; if (!good) okAll = false; w0 = b.wb;   // (off 0.5: the car's nose behind the bicycle's middle, so its tail is pushed away: the heading turns back, the spin negative)
      rows.push(`${f(v * 3.6, 0)} km/h: through the middle ${c0.wb.toExponential(1)} / ${c1.wb.toExponential(1)}, the flank behind / ahead of the middle ${f(a.wb)} / ${f(b.wb)} rad/s`); }
    ok('Realistična, the traffic: a standing cyclist run over: a push through the bicycle\'s middle (from behind, head-on) leaves it no spin of its own, a push into the flank behind the middle turns it one way and ahead of the middle the other, the same size (1e-9), more than twice as fast at 60 as at 20 km/h and at 200 as at 60 km/h', okAll, rows.join('; ')); }
  // cv 1 and cv 5, a friend's car online in cv 6: the old touch
  { const rows = []; let okAll = true; const key = (q) => [q.st, q.vc, q.vcl, q.vb, q.vbn, q.vv, q.w, q.kc, q.R, q.ev, q.dmg, q.hitCar, q.dp, q.dE].join(' ');
    for (const o of [{ p: 0, v: V }, { p: 0, v: V, off: 0.6 }, { p: 1, v: 60 / 3.6 }, { p: 2, v: V, bok: 30 }, { p: 3, v: V }, { p: 4, v: V }]) { const a = hit(SIM, o), b = hit(OLD, o), s3 = hit(SOFT, o), n1 = hit(SIM, Object.assign({ net: 1 }, o)), n6 = hit(REAL, Object.assign({ net: 1 }, o));
      let good = key(a) === key(b) && key(a) === key(s3) && key(n1) === key(n6) && a.w === 0;
      if (o.p < 4 && !o.off && !o.bok) good = good && Math.abs(a.vc - Math.abs(o.v * (1 - 1.25 * a.mb / (a.ma + a.mb)))) < 1e-9 && Math.abs(a.vb - 1.25 * o.v * a.ma / (a.ma + a.mb)) < 1e-9;   // (the old touch centred: e 0.25 by the two weights)
      if (!good) okAll = false; rows.push(`${NAME[o.p]}: ${f(a.vc * 3.6, 1)} / ${f(a.vb * 3.6, 1)} km/h`); }
    ok('the traffic, cv 1, 3 and 5 the same to the digit, by the old touch (centred: the bounce 0.25 by the two weights, no yaw rate); a friend\'s car online in Realistična as in cv 1', okAll, rows.join('; ')); }
  // Nastavitve »Trk s prometom« (Core TX.tf; the user's choice of 20. 11. 2026: by the two weights the default, the other two in Nastavitve):
  // 1 a truck with its semi-trailer closed on at 120 km/h or more comes loose (then a free body by its weight: the pair's momentum kept), under
  // that speed, along its flank (30 deg at 120 km/h: 60 km/h into it) and every other vehicle as the default to the digit; 2 the old touch, as
  // cv 1 to the digit; neither changes cv 1 or cv 5
  { const rows = []; let okAll = true; const key = (q) => [q.st, q.vc, q.vcl, q.vb, q.vbn, q.vv, q.w, q.kc, q.R, q.ev, q.dmg, q.hitCar, q.dp, q.dE].join(' ');
    const T1 = { cv: 6, tf: 1 };
    for (const v of [V, 160 / 3.6, 200 / 3.6]) for (const off of [0, 0.6]) { const d = hit(REAL, { p: 5, v, off }), q = hit(T1, { p: 5, v, off });
      const good = !q.nan && q.st === 1 && q.dp < 1e-9 && q.dE < 1e-9 && q.vb > 0 && (v > V || d.st === 0); if (!good) okAll = false;
      if (!good || !off) rows.push(`truck ${f(v * 3.6, 0)} km/h: st ${d.st} -> ${q.st}, it ${f(q.vb * 3.6, 1)} km/h, dp ${q.dp.toExponential(1)}`); }
    for (const o of [{ p: 5, v: 110 / 3.6 }, { p: 5, v: 60 / 3.6 }, { p: 5, v: V, bok: 30 }, { p: 5, v: 60 / 3.6, bok: 5 }, { p: 2, v: V }, { p: 2, v: V, bok: 5 }, { p: 0, v: V, off: 0.6 }, { p: 1, v: 60 / 3.6 }, { p: 3, v: V }, { p: 4, v: V }]) {
      const good = key(hit(REAL, o)) === key(hit(T1, o)); if (!good) { okAll = false; rows.push(`${NAME[o.p]} ${f(o.v * 3.6, 0)} km/h${o.bok ? ' ' + o.bok + ' deg' : ''}: not the default`); } }
    ok('Realistična, Trk s prometom 1 (Tovornjak izbit od 120 km/h): a truck rear-ended at 120, 160 and 200 km/h comes loose (by the weights alone only from 160 km/h) and the pair keeps its momentum (1e-9), no energy gained; at 110 and 60 km/h, along its flank and every other vehicle (a bus, a car, a van, a motorbike, a cyclist) as the default to the digit', okAll, rows.join('; ')); }
  { const rows = []; let okAll = true; const key = (q) => [q.st, q.vc, q.vcl, q.vb, q.vbn, q.vv, q.w, q.kc, q.R, q.ev, q.dmg, q.hitCar, q.dp, q.dE].join(' ');
    for (const o of [{ p: 0, v: V }, { p: 0, v: V, off: 0.6 }, { p: 1, v: 60 / 3.6 }, { p: 2, v: V, bok: 30 }, { p: 3, v: V }, { p: 4, v: V }, { p: 5, v: V }, { p: 5, v: 60 / 3.6 }, { p: 5, v: V, bok: 30 }]) { const a = hit(SIM, o), b = hit({ cv: 6, tf: 2 }, o), r = hit(REAL, o);
      const same = [hit({ cv: 1, tf: 1 }, o), hit({ cv: 1, tf: 2 }, o)].every(q => key(q) === key(a)) && [hit({ cv: 5, tf: 1 }, o), hit({ cv: 5, tf: 2 }, o)].every(q => key(q) === key(hit(OLD, o)));
      const good = key(a) === key(b) && same; if (!good) okAll = false; rows.push(`${NAME[o.p]}${o.bok ? ' ' + o.bok + ' deg' : ''}: st ${b.st} (by the weights ${r.st}), ${f(b.vc * 3.6, 1)} / ${f(b.vb * 3.6, 1)} km/h${key(b) === key(r) ? ' (as by the weights)' : ''}`); }
    C.setTest(null); const none = C.TX.tf; C.setTest({ cv: 6, tf: 2 }); const set = C.TX.tf; C.setTest(null);
    ok('Realistična, Trk s prometom 2 (Stari dotik): every vehicle as cv 1 to the digit (the truck rear-ended at 120 km/h knocked off its lane); in cv 1 and cv 5 neither choice changes anything; the core\'s own: none (TX.tf null)', okAll && none === null && set === 2, rows.join('; ')); }
}

// Realistična and the people (Traffic._hitPeds -> _hitPedR; docs/trki-realizem.md): the player's car (BURJA R7, Bathurst's endless drive) over
// someone on foot standing in its outline, Traffic._hitPeds called once. In cv 6 the car gives exactly the momentum they take (75 kg x their
// speed, to 1e-9 both ways), so it loses under 3 % of its speed whatever that is (the old rule: 6 % + 0.4 m/s whatever the car weighs, 3-4
// times what they took); someone 0.6 m off its middle line turns its nose a little, the mirror image the other way; the same state (run
// over, on the ground at ~0.35 of its speed), event, penalty rule and count of the traffic's random numbers. cv 1, 3 and 5 and a friend's
// car online in cv 6: the old rule to the digit
{
  let bT = null;
  const hit = (tx, o) => test(tx, () => { const orig = Math.random; Math.random = seeded(7); try {
    const T = bT || (bT = new C.Track(C.TRACKS.find(x => x.id === 'bathurst')));
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === 'rally'), assist: 2, phys: 'cs', seed: 9, difficulty: 1, damage: 2, endless: true }); r.start();
    const P = r.player, tf = r.tf; tf.win.dens = 0; for (const q of tf.veh) q.off = true; for (const q of tf.ped) q.off = true;
    const p = tf._ped(0, P.q.s + 60, 1, 'walk'), i = T.idx(p.s), hx = T.tx[i], hz = T.tz[i], back = P.m.len / 2 - 0.1, off = o.off || 0;
    P.x = p.x - hx * back + hz * off; P.z = p.z - hz * back - hx * off; P.px = P.x; P.pz = P.z; P.h = P.ph = Math.atan2(hz, hx); { const hn = Math.hypot(hx, hz); P.vx = hx / hn * o.v; P.vz = hz / hn * o.v; } P.w = 0; P.csKc = 0; P.net = !!o.net; const vx0 = P.vx, vz0 = P.vz;
    const ma = P.m.mass + (P.fuelKg || 0), n0 = tf.ped.length;
    tf.cl.length = 0; tf.cl.push(P); tf._hitPeds();
    return { st: p.st, ma, dpx: ma * (P.vx - vx0) + 75 * p.vx, dpz: ma * (P.vz - vz0) + 75 * p.vz, vc: Math.hypot(P.vx, P.vz), vp: Math.hypot(p.vx, p.vz), w: P.w, kc: P.csKc || 0, R: tf.R(), ev: tf.evK, pen: P.tfPen || 0, dmg: P.dmg,
      nan: !Number.isFinite(P.vx + P.vz + P.w + P.x + P.z + p.vx + p.vz + p.x + p.z), n: tf.ped.length - n0 };
  } finally { Math.random = orig; } });
  const V = 120 / 3.6;
  { const rows = []; let okAll = true;
    for (const v of [60 / 3.6, V, 200 / 3.6]) for (const off of [0, 0.6, -0.6]) { const q = hit(REAL, { v, off }), o = hit(SIM, { v, off }), loss = 1 - q.vc / v, dp = Math.hypot(q.dpx, q.dpz) / (q.ma * v);
      const good = !q.nan && q.st === 'hit' && dp < 1e-9 && loss > 0.01 && loss < 0.03 && q.vc < v && q.vp > 0.3 * v && q.vp < 0.4 * v && q.ev === 'ped' && o.ev === 'ped' && q.R === o.R && q.pen === o.pen && q.dmg === o.dmg && o.st === 'hit'
        && Math.abs(o.vc - (v - Math.min(v, 0.06 * v + 0.4))) < 1e-9 && o.w === 0; if (!good) okAll = false;
      if (!good || off === 0) rows.push(`${f(v * 3.6, 0)} km/h ${off}: the car -${f(loss * 100, 2)} % (cv 1 -${f((1 - o.vc / v) * 100, 1)} %), they ${f(q.vp / v)} v, dp ${dp.toExponential(1)}`); }
    ok('Realistična, the people: someone run over at 60-200 km/h (centred and 0.6 m off either way): the car gives exactly what they take (1e-9), 1-3 % of its speed; the same state, event, penalty and count of the traffic\'s random numbers as cv 1, which keeps its rule (the car -(6 % + 0.4 m/s))', okAll, rows.join('; ')); }
  { const a = hit(REAL, { v: V, off: 0.6 }), b = hit(REAL, { v: V, off: -0.6 }), c = hit(REAL, { v: V });
    ok('Realistična, the people: someone 0.6 m off the middle line turns the car a little (its turn or its line, under 0.5 rad/s), one in the middle not at all, the other way the other way round (the road bends a little under them: to 3 %) with the same speed left',
      Math.abs(a.w + a.kc) > 1e-5 && Math.abs(a.w) < 0.5 && Math.abs(a.w + b.w) < 1e-9 && a.kc * b.kc < 0 && Math.abs(a.kc + b.kc) < 0.03 * Math.abs(a.kc) && Math.abs(c.w) + Math.abs(c.kc) < 0.02 * Math.abs(a.kc) && Math.abs(a.vc - b.vc) < 1e-9, `w ${f(a.w, 4)} / ${f(b.w, 4)} rad/s, the line ${a.kc.toExponential(2)} / ${b.kc.toExponential(2)}, centred ${f(c.w, 4)} ${c.kc.toExponential(1)}`); }
  { let okAll = true; const rows = [], key = (q) => [q.st, q.vc, q.vp, q.w, q.kc, q.R, q.ev, q.pen, q.dmg, q.dpx, q.dpz].join(' ');
    for (const o of [{ v: V }, { v: 60 / 3.6, off: 0.6 }]) { const a = hit(SIM, o), b = hit(OLD, o), s3 = hit(SOFT, o), n1 = hit(SIM, Object.assign({ net: 1 }, o)), n6 = hit(REAL, Object.assign({ net: 1 }, o));
      if (!(key(a) === key(b) && key(a) === key(s3) && key(n1) === key(n6) && Math.abs(n6.vc - o.v) < 1e-12)) { okAll = false; rows.push([key(a), key(b), key(s3), key(n1), key(n6)].join(' | ')); } }
    ok('the people, cv 1, 3 and 5 the same to the digit by the old rule; a friend\'s car online in Realistična as in cv 1 (its own phone slows it)', okAll, rows.join('; ')); }
}

// a car standing in the road and the rivals (Core AIF, #1932: the one rule for a much slower or a standing car, in every variant; the decision of
// 23. 12. 2026, before it cv 6 had a rule of its own here, aiHazard). Beside the game a Core with AIF off (its one call cut to AIF_POL). A rival alone
// on the road, 9 s into the race another car is stood across its racing line 160 m ahead (or lengthways, or facing back) and held there: without AIF
// it drives into it at 41–44 m/s; with it, in cv 1, 5 and 6 alike, it sees it from over 60 m, is slower 25 m before it and goes round it without a touch
{
  const src = require('./lib/core.js').coreSource(), CALL = 'race.pol ? AIF_POL : AIF;', n1 = src.split(CALL).length - 1;
  const B = n1 === 1 ? new Function('module', 'exports', 'require', src.replace(CALL, 'AIF_POL;') + '\n;return Core;')({ exports: {} }, {}, require) : null;
  ok('a Core with the rule for a standing car (AIF) off: its one call is found once', !!B, `found ${n1}×`);
  const both = (tx, fn) => { const orig = Math.random; C.setTest(tx); B.setTest(tx); try { return fn(); } finally { Math.random = orig; C.setTest(null); B.setTest(null); } };
  const mk = (K, tid, sd, o) => { Math.random = seeded(sd); const r = new K.Race(new K.Track(K.TRACKS.find(x => x.id === tid)), { numAI: 12, playerGrid: 7, laps: 2, playerModel: K.MODELS[4], assist: 2, difficulty: 1, damage: 2, phys: 'cs', ...o }); r.start(); return r; };
  const stand = (T, P, s, yaw) => { const i = T.idx(s), d = T.rl[i], at = { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: T.hd[i] + yaw }; P.place(at.x, at.z, at.h); T.query(at.x, at.z, -1, P.q); return at; };
  const hold = (P, at) => { P.x = at.x; P.z = at.z; P.h = at.h; P.vx = P.vz = P.w = 0; };
  const lone = (K, tid, yawDeg) => {
    const r = mk(K, tid, 64, { numAI: 1, playerGrid: 2, laps: 3, seed: 9 }), P = r.player, c = r.cars.find(x => x !== P);
    let at = null, hit = 0, v25 = null, before = 0, seen = null, pd = 0, d0 = 0, past = false;   // (d0: its damage as the other car is stood there; a touch at the start, on Cusco in cv 5 at 2 s, is not the standing car's)
    for (let k = 1; k <= 60 / DT && !past; k++) {
      Math.random = seeded(1000 + k);
      if (!at && r.time > 9) { pd = c.dist + 160; d0 = c.dmg || 0; at = stand(r.track, P, c.q.s + 160, yawDeg / D); }
      if (at) { if (!(hit > 0)) hold(P, at); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; P.dist = pd; }
      else { K.aiControl(P, r, DT); if (c.aiSlow || P.aiSlow) before++; }
      c.hitCar = 0; r.step(DT);
      if (at) { P.dist = pd; const gap = pd - c.dist; if (c.aiSlow === P && seen == null) seen = gap;
        if (gap > 0) { if (c.hitCar > hit) hit = c.hitCar; if (v25 == null && gap <= 25) v25 = c.speed; } else past = true; }
    }
    return { v25, hit, before, seen, past, dmg: (c.dmg || 0) - d0 }; };
  if (B) for (const [nm, tx] of [['cv 1', SIM], ['cv 5', OLD], ['Realistična', REAL]]) for (const [tid, yaw] of [['spa', 90], ['cusco', 90], ['spa', 180], ['cusco', 0]]) {
    const [a, q] = both(tx, () => [lone(B, tid, yaw), lone(C, tid, yaw)]);
    ok(`${nm}, a car standing ${yaw === 90 ? 'across' : yaw ? 'facing back on' : 'lengthways on'} the racing line 160 m ahead (${tid}): the rival sees it from over 60 m, is under 0.9 of the speed without AIF 25 m before it and passes it without a touch or damage; without AIF at racing speed into it, unseen; nothing seen before it stands there`,
      q.past && q.seen > 60 && q.before === 0 && q.hit === 0 && q.dmg === 0 && q.v25 < 0.9 * a.v25 && q.v25 > 5 && a.seen == null && a.before === 0 && a.hit > 15 && a.v25 > 35,
      `25 m before it ${f(a.v25, 1)} without, ${f(q.v25, 1)} m/s with; the touch ${f(a.hit, 1)} / ${f(q.hit, 1)} m/s; seen from ${q.seen == null ? '-' : f(q.seen, 0)} m`);
  }
  // both Cores side by side: the first step they part, the first step a rival sees a much slower car ahead (aiSlow), and whether each one seen was
  // closed on faster than AIF.dv
  const pair = (tid, sd, o, sec, upToTouch) => { const ra = mk(B, tid, sd, o), rb = mk(C, tid, sd, o); let part = null, slow = null, least = Infinity, k = 0;
    for (; k < sec / DT && !(upToTouch && rb.cars.some(c => c.hitCar > 0 || c.hitWall > 0)); k++) {
      for (const [K, r] of [[B, ra], [C, rb]]) { Math.random = seeded(1000 + k + 1); K.aiControl(r.player, r, DT); r.step(DT); }
      if (slow == null && rb.cars.some(c => c.aiSlow)) slow = k;
      if (part == null && raceState(ra) !== raceState(rb)) part = k; }
    return { part, slow, t: k * DT }; };
  const at = (k) => k == null ? 'never' : f((k + 1) * DT, 2) + ' s';
  // a full field, none of them standing: AIF does nothing until a rival comes on a car much slower than itself (one knocked, or slow in a hairpin):
  // up to there the whole state of every car after every step is the same to the bit as without it
  if (B) { const rows = []; let okAll = true;
    for (const [tid, sec] of [['tianmen', 45], ['jezero', 20], ['cusco', 20], ['toskana', 20]]) { const p = both(REAL, () => pair(tid, 71, { seed: 3 }, sec));
      if (p.part != null && !(p.slow != null && p.part >= p.slow)) okAll = false; if (p.slow != null && !(p.slow * DT > 1)) okAll = false;
      rows.push(`${tid}: parted ${at(p.part)}, the first much slower car ${at(p.slow)}`); }
    ok('Realistična, 13 cars 45 s up Tianmen\'s hairpins and 20 s on Jezero, Cusco and Toskana, none standing: up to the first much slower car ahead of a rival the whole state of every car is the same to the bit as a Core without AIF', okAll, rows.join('; ')); }
  // the start: 13 cars from the grid as the recorded races start them (tests/lib/sim.js raceOpts: the player last), up to the first touch of any car:
  // a car still pulling away is no car standing in the road (5 of 60 tracks had it so with the first form of aiHazard, 25. 11. 2026)
  if (B) { const rows = []; let okAll = true;
    for (const tid of ['rastro', 'vaoala', 'kotor']) { const p = both(REAL, () => pair(tid, 7, { playerGrid: 12, seed: 9 }, 6, true));
      if (p.part != null || p.slow != null || !(p.t > 2)) okAll = false; rows.push(`${tid}: the first touch ${f(p.t, 2)} s, a much slower car ${at(p.slow)}, parted ${at(p.part)}`); }
    ok('Realistična, the start: 13 cars from the grid (Rastro, Vaoala, Kotor) up to the first touch: no rival takes a car still pulling away for a standing one, the whole state of every car the same to the bit as a Core without AIF', okAll, rows.join('; ')); }
  // the whole field behind it: 10 s into the race a car is stood across the road 400 m before the leader and held (tools/trki/pocez.js skoda). With
  // AIF the rivals do not drive into it one after another: under half the damage. They get past it slower than those that knocked it out of the way:
  // on Hiva all of them by 100 s. On Tianmen (the wall on both sides) a rival can stay at the held car: with AIF it stops 4-8 m short, then has no
  // speed left to steer round, and rescue puts it back on the same spot. How many stay there is chance in a single race (11 past with, 12 without at
  // seed 72; over seeds 72-107 fewer with it in 19 races of 36, on the core before M3 in 18), so there the sums of 12 races (seeds 72-83) are compared:
  // the damage under half, and past it at most 12 fewer, one a race (measured 131 with, 129 without; in the six sums of 12 races, seeds 72-107 on both
  // cores, 2 more to 11 fewer). A rule broken on purpose falls: no braking for the car: 0.55 of the damage; waiting behind it: 2 past.
  // Once that is mended (a decision of its own): every one past on Tianmen too
  if (B) { const rows = []; let okAll = true;
    for (const [tid, seeds, all] of [['hiva', [72], true], ['tianmen', [72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83], false]]) {
      const go = (K, sd) => { const r = mk(K, tid, sd, { seed: sd - 68 }), P = r.player, riv = r.cars.filter(c => c !== P); let at0 = null, pd = 0, d0 = null;
        for (let k = 1; k <= 100 / DT; k++) { Math.random = seeded(1000 + k);
          if (!at0 && r.time > 10) { const lead = riv.reduce((a, c) => c.dist > a.dist ? c : a); pd = lead.dist + 400; at0 = stand(r.track, P, lead.q.s + 400, Math.PI / 2); d0 = riv.map(c => c.dmg || 0); }
          if (at0) { if (!(P.dmg > 0.3)) hold(P, at0); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; P.dist = pd; r.step(DT); P.dist = pd; }
          else { K.aiControl(P, r, DT); r.step(DT); } }
        const left = riv.filter(c => !(c.dist > pd + 10));
        return { dmg: riv.reduce((s, c, i) => s + ((c.dmg || 0) - d0[i]) * 100, 0), n: riv.length, past: riv.length - left.length, left: left.map(c => `${f(pd - c.dist, 0)} m, ${f(c.speed, 1)} m/s`).join(', ') }; };
      const sum = (K) => seeds.map(sd => go(K, sd)).reduce((s, q) => ({ dmg: s.dmg + q.dmg, n: s.n + q.n, past: s.past + q.past, left: [s.left, q.left].filter(Boolean).join(', ') }));
      const [a, b] = both(REAL, () => [sum(B), sum(C)]);
      if (!(b.dmg < 0.5 * a.dmg && (all ? b.past === b.n : b.past >= a.past - seeds.length))) okAll = false;
      rows.push(`${tid}${seeds.length > 1 ? ` (${seeds.length} races)` : ''}: the rivals' damage ${f(a.dmg, 0)} % without, ${f(b.dmg, 0)} % with AIF; past it ${a.past} / ${b.past} of ${b.n}${b.left ? ' (' + b.left + ')' : ''}`); }
    ok('Realistična, a car held across the road before a full field, 100 s (Hiva, Tianmen): the rivals take under half the damage they take without AIF; on Hiva every one gets past it, on Tianmen over 12 races at most one a race fewer than without AIF', okAll, rows.join('; ')); }
}

let bad = 0;
console.log('== trki med avti (različice)');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
