// Driving off a road with no barrier at its sides (def.unfenced; js/core.js Track.setGround, offGround, offWall, Race._offRoad; tasks P22 and P13):
// where the ground the world draws is known (in the game always), a car off the road stands on that ground, drives up a bank as far as it can,
// is stopped by a face too steep and slides back down, and is not put back on the road for driving beside it. Where the track has its own hill
// beside the road (def.hills) and the drawn ground there is too steep to drive, that hill holds as with no ground (Track.offH). Past 15 m from the asphalt a
// count of 3 s runs (the game: »Vrni se na progo: 3, 2, 1«) and stops when the car comes back inside; it is put back when the count ends, at once
// past 20 m, or on a true fall. A rail, wall or parapet that is drawn still stops it; an unseen line in front of a bank or wood does not. With
// no ground known (the track tests with no world) all stays as it was. Against the ground the world draws (tests/lib/svet.js).
// The tall things the world draws farther out than the tracks' own lines were measured (houses, walls: js/data/s-ceste.js, made by
// tools/s-ceste-ovire.js) stop the car too, where the ground is known: Savusavu's house on the left at 1300 m.
// The tracks' own lines open outwards past the end of a rail or a house (so that a car behind them slides along); where such a line runs over
// level ground and nothing is drawn beside it, it is gone with the ground known (the same file, p): Koror on the left at 1540 m.
// A steep face of the drawn ground is a wall only as far out as the tracks' own lines were measured (11 m from the asphalt, OFF_OUT): farther out
// it is a hillside with nothing standing on it, the car drives up it and the count runs: Koror on the right at 1260 m.
// Not checked yet (1. 1. 2027): a track's own line kept by tools/s-ceste-ovire.js wherever anything 0.3 to 3 m tall is drawn within 3 m behind it
// (a wire fence at Koror 2719 m right, but also low bushes: Koror 705 m left, 1348 m and 1381 m both sides, 3799 m right; Hakone has many), and
// a steep bank nearer than 11 m, still a wall (Mapileng 1415, 1515, 2307, 2387 m right side and left).
//   node tests/s-ceste.test.js [chapman|pikes|mapileng|savusavu|koror]
// @run 240 s
// @run with ^js/core\.js$
// @run with ^js/world-(chapman|pikes|mapileng|savusavu|koror)
// @run with ^js/data/s-ceste\.js$
// @run with ^tools/s-ceste-ovire\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(), orig = Math.random;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const only = process.argv[2], want = (id) => !only || only === id;
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

// a ride off the road: from m metres past the start line, lat m from the road's middle on the side (1 right), turned by turn from the road's
// direction, at v m/s, throttle thr, no steering (steer(P, t): its own), for sec seconds or until it is put back (stop false: to the end).
// Returns: put (times put back), tPut (when first), pPut (how far past the asphalt the moment before), max (farthest past the asphalt), up (highest
// over the road while past the barrier line), gap (farthest from the drawn ground while 2 m or more past the barrier line), cnt (the longest count),
// cntEnd (the count at the end), wall (first wall hit past the asphalt: t, past, v before), dmg, on (on the asphalt at the end), minV (slowest after 1 s),
// back (farthest it came back down from its highest point, m of height), rows (t, past, v, y over the road: every 0.25 s)
const ride = (T, G, o) => {
  Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
  const side = o.side, si = side > 0 ? 1 : 0, i = T.idx(T.startS + o.m), h = T.hd[i] + side * (o.turn || 0), d = side * (o.lat === undefined ? T.w - 1.5 : o.lat), v = o.v || 0;
  P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
  const e = { put: 0, tPut: 0, pPut: 0, max: 0, up: -9, gap: 0, cnt: 0, cntEnd: 0, wall: null, dmg: 0, on: false, minV: 99, back: 0, rows: [], fall: false };
  let past = Math.abs(P.q.d) - T.w, w0 = P.hitWall || 0, top = -9;
  for (let k = 0, K = Math.round((o.sec || 6) / DT); k < K; k++) {
    const t = k * DT, v0 = Math.hypot(P.vx, P.vz);
    Math.random = seeded(100 + k); P.inThr = o.thr === undefined ? 0.6 : o.thr; P.inBrk = o.brk || 0; P.inSteer = o.steer ? o.steer(P, t, T) : 0; r.step(DT);
    if ((P.offN || 0) > e.put) { e.put = P.offN; if (e.put === 1) { e.tPut = t; e.pPut = past; } if (o.stop !== false) break; }
    if (P.fall) { e.fall = true; break; }
    const q = P.q; past = Math.abs(q.d) - T.w; if (past > e.max) e.max = past;
    const out = Math.abs(q.d) - (q.d > 0 ? q.br : q.bl), y = P.y - T.hy[q.i], sp = Math.hypot(P.vx, P.vz);
    if (out > 0) { if (y > e.up) e.up = y; if (y > top) top = y; else if (top - y > e.back) e.back = top - y; }
    if (G && out > 2) { const g = Math.abs(P.y - G(P.x, P.z)); if (g > e.gap) e.gap = g; }
    if ((P.offC || 0) > e.cnt) e.cnt = P.offC;
    if ((P.hitWall || 0) !== w0) { w0 = P.hitWall || 0; if (!e.wall && past > 0) e.wall = { t, past, v: v0 }; }
    if (t > 1 && sp < e.minV) e.minV = sp;
    if (k % 30 === 0) e.rows.push([t, past, sp, y]);
  }
  Math.random = orig; e.cntEnd = P.offC || 0; e.dmg = P.dmg || 0; e.on = Math.abs(T.query(P.x, P.z, P.q.i, {}).d) < T.w; return e;
};
const world = (id) => { Math.random = seeded(1); const G = buildWorld(C, id).out.groundH; Math.random = orig; return G; };
const track = (id, G) => { const T = new C.Track(C.TRACKS.find(d => d.id === id)); if (G) T.setGround(G); return T; };
const txt = (e) => `put back ${e.put}${e.put ? ` at ${f2(e.tPut)} s, ${f1(e.pPut)} m out` : ''}, farthest ${f1(e.max)} m, highest ${f1(e.up)} m, count ${f2(e.cnt)} s, damage ${f2(e.dmg)}${e.wall ? `, wall at ${f2(e.wall.t)} s ${f1(e.wall.past)} m out` : ''}`;

// ---- Chapman's Peak Drive: the track's own hill (left of the start, the cliff on the left at 1250 m), the wall at 1162 m and the low wall by the
// lay-by at 1000 m on the right, the open edge at 856 m on the right ----
if (want('chapman')) {
  const G = world('chapman'), T = track('chapman', G), T0 = track('chapman');
  check('chapman: the drawn ground is known to the track, and only a drawn thing is left of the stopping lines', T.offG === G && !!T.rock0 && !T0.offG && !T0.rock0);
  // the track's own hill (11. 11.: the car drives up it as far as its soft limit) holds with the ground known too where the drawn ground is steep
  const H = T.hill, hs = [0, 1].map(si => { let on = 0, f = 0; for (let j = 0; j < T.N; j++) { on += H.on[si][j]; f += T.offH[si][j]; } return [on, f]; });
  check('chapman: where the drawn ground is too steep to drive, the track\'s own hill holds with the ground known too', !T0.offH && [-118, -26, 1250].every(m => T.offH[0][T.idx(T.startS + m)] === 1) && hs[0][1] > 0.9 * hs[0][0] && hs[1][1] > 0.9 * hs[1][0], `left ${hs[0][1]} of ${hs[0][0]} samples, right ${hs[1][1]} of ${hs[1][0]}`);
  // left of the start at 30 m/s under 30° (reported on ffad63ae: the drawn bank stopped the car as a wall, 18 m/s at -118 m, 32 m/s at -26 m)
  for (const [m, sec] of [[-118, 2.5], [-26, 3]]) {
    const o = { m, side: -1, turn: 0.52, v: 30, sec }, s = ride(T, G, o), s0 = ride(T0, null, o);
    check(`chapman ${m} m left at 30 m/s: the car drives onto the bank, no wall, no damage, not put back; as with no ground known`, s.put === 0 && !s.wall && s.dmg < 0.005 && s.minV > 10 && s.max > 4 && s.max === s0.max && s.minV === s0.minV && s.up === s0.up, `${txt(s)}, slowest ${f1(s.minV)} m/s`);
  }
  // the cliff on the left at 1250 m: up the hill as far as its soft limit, slowed softly, no wall, not put back
  const c = ride(T, G, { m: 1250, side: -1, turn: 0.5, v: 15, thr: 1, sec: 3 });
  check('chapman 1250 m left: the car drives up the hill as far as its soft limit, no wall, no damage, not put back', c.put === 0 && !c.wall && c.dmg < 0.005 && c.up > 0.4 && c.max > 11 && c.max < 16, txt(c));
  // 1162 m on the right (the user's recording): a low wall is drawn there now (P14), and it stops the car, with the ground known and without
  const a = ride(T, G, { m: 1162, side: 1, turn: 0.35, v: 18 }), a0 = ride(T0, null, { m: 1162, side: 1, turn: 0.35, v: 18 });
  check('chapman 1162 m right: the drawn wall stops the car and it is not put back, with the ground known and without', a.put === 0 && !!a.wall && a.wall.past < 4 && a.cnt === 0 && a0.put === 0 && !!a0.wall && a0.wall.past < 4, txt(a));
  // P13, 1000 m on the right at 40 m/s: along the low wall of the lay-by, 10 m from the asphalt, no putting back
  const b = ride(T, G, { m: 1000, side: 1, turn: 0.6, v: 40, sec: 3 }), b0 = ride(T0, null, { m: 1000, side: 1, turn: 0.6, v: 40, sec: 3 });
  check('chapman 1000 m right at 40 m/s: the low wall stops the car, and it is not put back while it slides along it', b.put === 0 && !!b.wall && b.dmg > 0.02 && b.max < 12, txt(b));
  check('chapman 1000 m right at 40 m/s: with no ground known it is not put back either', b0.put === 0 && !!b0.wall && b0.max < 12, txt(b0));
  // the open edge at 856 m on the right: over the drawn ground, the count past 15 m, put back at 20 m; with no ground known at the reach as before
  const e = ride(T, G, { m: 856, side: 1, turn: 0.9, v: 18 }), e0 = ride(T0, null, { m: 856, side: 1, turn: 0.9, v: 18 });
  check('chapman 856 m right: the car drives out over the drawn ground, nothing stops it', e.gap < 0.6 && (!e.wall || e.wall.t >= e.tPut) && e.dmg < 0.01, `${txt(e)}, at most ${f2(e.gap)} m from the ground`);
  check('chapman 856 m right: the count starts past 15 m and the car is put back only at 20 m', e.put === 1 && e.cnt > 0 && e.pPut > 19.5 && e.pPut < 21, txt(e));
  check('chapman 856 m right: with no ground known it is put back at the reach as before', e0.put === 1 && e0.pPut > T0.unf[0] - 0.5 && e0.pPut < T0.unf[0] + 1.5 && e0.cnt === 0, txt(e0));
  // the rails and walls on the barrier line stay (drawn things); the unseen lines go where the track's own hill does not hold
  let kept = 0, lines = 0, gone = 0, g1 = -1, gs = 0; for (let si = 0; si < 2; si++) for (let j = 0; j < T.N; j++) { const r0 = T0.rock[si][j]; if (!(r0 > 0)) continue; const onLine = r0 - (si ? T0.br[j] : T0.bl[j]) < 0.45; if (onLine) { lines++; if (T.rock[si][j] === r0) kept++; } else if (!T.rock[si][j]) { gone++; if (g1 < 0) { g1 = j; gs = si; } } }
  check('chapman: every rail and wall on the barrier line stays, unseen lines in front of gentle banks go', lines > 50 && kept === lines && gone > 50, `${kept} of ${lines} kept, ${gone} bank lines gone`);
  // the last sample of a drawn wall or rail holds where the line opens outwards (702, 1092, 1512, 1600, 2302 m right, 1600 m left)
  let ends = 0, drawn = 0; for (let si = 0; si < 2; si++) { const og = si ? T.ogr : T.ogl; if (og) for (let j = 0; j < T.N; j++) { const r0 = T0.rock[si][j]; if (og[j] >= 0 && r0 > 0 && r0 - (si ? T0.br[j] : T0.bl[j]) < 2.5) { drawn++; if (T.rock[si][j] !== r0) ends++; } } }
  check('chapman: every sample of a drawn wall or rail keeps its stopping line, the ends too', drawn > 500 && ends === 0, `${drawn} samples, ${ends} without`);
  // the parked coach on the lay-by at 4268 to 4280 m on the right (a measured wall, js/data/s-ceste.js): def.behindWall goes by the track's own lines
  const ib = T.idx(T.startS + 4274), eb = ride(T, G, { m: 4264, side: 1, turn: 1.25, v: 14, sec: 1.6 }), ec = ride(T, G, { m: 4270, side: 1, turn: 1.3, v: 12, sec: 2.5 });
  check('chapman: the coach on the lay-by at 4274 m has a line; a car driven past its end is not put back for being behind it', T.rock[1][ib] - T.w > 10 && T.rock[1][ib] - T.w < 12.5 && !!T.rockB && !(T.rockB[1][ib] > 0) && eb.max > 13 && !(eb.put && eb.pPut < 14.5), `line ${f1(T.rock[1][ib] - T.w)} m; ` + txt(eb));
  check('chapman: a car driven at the coach is stopped by it', !!ec.wall && ec.wall.past > 8 && ec.max < 12 && !ec.put, txt(ec));
  // round the end of the low wall at 2200 m and through the gap of the lay-by at 2440 m on the right: the car's middle comes behind a wall's line,
  // on drawn ground it can stand on. With the ground known it is not put back for that (def.behindWall, the parapet beside a drop), only by the
  // 15 and 20 m rule; with no ground known as before
  const w1 = ride(T, G, { m: 2200, side: 1, turn: 0.5, v: 18, sec: 5 }), w2 = ride(T, G, { m: 2440, side: 1, turn: 0.5, v: 18, sec: 5 }), w20 = ride(T0, null, { m: 2440, side: 1, turn: 0.5, v: 18, sec: 5 });
  check('chapman 2200 m right: a car that came round the wall\'s end onto the drawn slope is not put back, and stands on the drawn ground (over the crest of the knoll its middle is lower than the crest)', w1.put === 0 && w1.max > 8 && w1.gap < 0.9, `${txt(w1)}, at most ${f2(w1.gap)} m from the ground`);
  check('chapman 2440 m right: through the lay-by\'s gap it is put back only at 20 m, standing on the drawn ground till then', w2.put === 1 && w2.pPut > 19.5 && w2.pPut < 21 && w2.gap < 0.6, `${txt(w2)}, at most ${f2(w2.gap)} m from the ground`);
  check('chapman 2440 m right: with no ground known it is put back behind the wall as before', w20.put === 1 && w20.pPut < 19, txt(w20));
  // setGround(null): all as before
  T.setGround(null);
  check('chapman: with the ground taken away the stopping lines are the track\'s own again', !T.offG && !T.rock0 && !T.offH && g1 >= 0 && T.rock[gs][g1] === T0.rock[gs][g1] && T.rock[gs][g1] > 0);
  const e1 = ride(T, null, { m: 856, side: 1, turn: 0.9, v: 18 });
  check('chapman: and the ride is the same as on a track that never had it', e1.put === e0.put && e1.tPut === e0.tPut && e1.max === e0.max && e1.dmg === e0.dmg, txt(e1));
}

// ---- Pikes Peak: the meadow with pines at 360 m on the right; the reservoir at 181 to 247 m on the right keeps the old rule ----
if (want('pikes')) {
  const G = world('pikes'), T = track('pikes', G), T0 = track('pikes');
  // the track's own hill at 338 to 748 m on the right is a flat meadow on the drawn ground: there the drawn ground holds, no unseen limit
  const hp = [0, 1].map(si => { let f = 0; for (let j = 0; j < T.N; j++) f += T.offH[si][j]; return f; }), i36 = T.idx(T.startS + 360);
  check('pikes: the track\'s own hill holds with the ground known only where the drawn ground is steep, not on the meadow at 360 m', T.hill.on[1][i36] === 1 && T.offH[1][i36] === 0 && hp[0] + hp[1] < 100, `left ${hp[0]} samples, right ${hp[1]}`);
  const a = ride(T, G, { m: 360, side: 1, turn: 0.35, v: 18, sec: 10 }), a0 = ride(T0, null, { m: 360, side: 1, turn: 0.35, v: 18, sec: 10 });
  check('pikes 360 m right: the car drives over the meadow on the drawn ground, nothing holds it back before 20 m', a.put === 1 && a.pPut > 19.5 && a.pPut < 21 && a.gap < 0.6 && a.cnt > 0 && a.dmg < 0.01, `${txt(a)}, at most ${f2(a.gap)} m from the ground`);
  check('pikes 360 m right: with no ground known the unseen limit holds it under 14 m for the first 3 s (so the ride reaches the place)', !(a0.tPut < 3) && a0.rows.filter(r => r[0] <= 3).every(r => r[1] < 14), txt(a0));
  // back by itself: steering back towards the road from 12 m out, no putting back, no count
  const back = (P, t, T) => { const q = P.q, hd = T.hd[q.i]; let dh = hd - 0.25 - P.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; return Math.abs(q.d) - T.w > 12 || t > 1.2 ? Math.max(-1, Math.min(1, dh * 2)) : 0; };
  const b = ride(T, G, { m: 360, side: 1, turn: 0.3, v: 14, sec: 9, steer: back, thr: 0.5 });
  check('pikes 360 m right: a car that turns back drives onto the road by itself', b.put === 0 && b.max > 10 && b.on, txt(b));
  // the reservoir: water no car stands on, the old reach of 11.5 m
  const K = T.offK, i0 = T.idx(T.startS + 210), i1 = T.idx(T.startS + 360);
  check('pikes: the stretch by the reservoir is marked on the right only', !!K && (K[i0] & 2) === 2 && !(K[i0] & 1) && !K[i1] && !T0.offK);
  const c = ride(T, G, { m: 210, side: 1, turn: 0.6, v: 18, sec: 1.4 }), c0 = ride(T0, null, { m: 210, side: 1, turn: 0.6, v: 18, sec: 1.4 }), same = JSON.stringify(c.rows) === JSON.stringify(c0.rows);
  check('pikes 210 m right (the reservoir): the ride is the same as with no ground known, bit for bit', same && c.put === c0.put && c.max === c0.max && c.up === c0.up && c.dmg === c0.dmg && c.cnt === 0, `${txt(c)}; before ${txt(c0)}`);
  check('pikes 210 m right (the reservoir): the car keeps the road\'s height over the water, as before', Math.abs(c.up) < 0.3 && c.max > 5 && c.max < 14, `highest ${f2(c.up)} m, farthest ${f1(c.max)} m`);
  // the variant on gravel takes the same stretch
  const Tg = track('pikesg', G); check('pikesg: the same stretch is marked', !!Tg.offK && (Tg.offK[Tg.idx(Tg.startS + 210)] & 2) === 2);
}

// ---- open water within 20 m of an unfenced edge that a car would reach: the old rule stays, as by the reservoir (OFF_OLD) ----
for (const [id, m, far] of [['savusavu', 3465, 3420], ['killar', 4150, 4100]]) if (want(id)) {
  const G = world(id), T = track(id, G), T0 = track(id), K = T.offK;
  check(`${id}: the stretch by the water is marked on the left only`, !!K && (K[T.idx(T.startS + m)] & 1) === 1 && !(K[T.idx(T.startS + m)] & 2) && !K[T.idx(T.startS + far)] && !T0.offK);
  const c = ride(T, G, { m, side: -1, turn: 1, v: 12, sec: 2 }), c0 = ride(T0, null, { m, side: -1, turn: 1, v: 12, sec: 2 });
  check(`${id} ${m} m left (the water): the ride is the same as with no ground known, bit for bit: put back by the old reach, no count`, JSON.stringify(c.rows) === JSON.stringify(c0.rows) && c.put === c0.put && c.max === c0.max && c.dmg === c0.dmg && c.cnt === 0 && c.put === 1 && c.max < 17, `${txt(c)}; before ${txt(c0)}`);
}

// ---- Mã Pí Lèng: 1740 m on the right (the user's recording), and the count on its own ----
if (want('mapileng')) {
  const G = world('mapileng'), T = track('mapileng', G), T0 = track('mapileng');
  // (1. 1. 2027, task 91: 19 m out the car knocked against the drawn hillside, with sparks, 35 to 30 m/s, and so came back by itself; no wall
  // stands there: it drives on and is put back at the 20 m limit. A car that comes back inside 15 m by itself: »the count« below)
  const a = ride(T, G, { m: 1740, side: 1, turn: 0.35, v: 18, sec: 8 }), a0 = ride(T0, null, { m: 1740, side: 1, turn: 0.35, v: 18, sec: 8 });
  check('mapileng 1740 m right: the car goes over 15 m out, the count runs, no knock against the hillside; it drives on and is put back at the 20 m limit', a.put === 1 && !a.wall && a.dmg === 0 && a.pPut > 19 && a.tPut > 3 && a.cnt > 0.5 && a.cnt < 3 && a.gap < 0.6, `${txt(a)}, at most ${f2(a.gap)} m from the ground`);
  check('mapileng 1740 m right: with no ground known it is put back past 10 m, as before', a0.put === 1 && a0.pPut > 10 && a0.pPut < 12.5, txt(a0));
}

// ---- the count on level ground: a made-up flat field beside a real road (Mã Pí Lèng's, its ground the road's own height) ----
{
  const T = track('mapileng'), flat = (x, z) => { const q = T.query(x, z, -1, {}); return T.hy[q.i]; };
  // a stretch with nothing at the right side: no rail, wall, parapet, fall or side road for 40 m
  let m0 = -1; for (let m = 300; m < 2600 && m0 < 0; m += 10) { let ok = true; for (let mm = m - 30; mm <= m + 30 && ok; mm += 2) { const i = T.idx(T.startS + mm); if (T.rock && T.rock[1][i] || T.fallAt[1][i] || T.ledge && T.ledge[1][i] || Math.abs(T.hd[i] - T.hd[T.idx(T.startS + mm + 2)]) > 0.02) ok = false; } if (ok) m0 = m; }
  T.setGround(flat);
  const stand = (lat, sec) => ride(T, flat, { m: m0, side: 1, lat: T.w + lat, v: 0, thr: 0, brk: 1, sec });
  const s14 = stand(14, 5), s16 = stand(16, 5), s21 = stand(21, 1);
  check('the count: standing 14 m from the asphalt nothing happens', m0 > 0 && s14.put === 0 && s14.cnt === 0, `at ${m0} m; ${txt(s14)}`);
  check('the count: standing 16 m out the car is put back after 3 s', s16.put === 1 && s16.tPut > 2.9 && s16.tPut < 3.2, txt(s16));
  check('the count: 21 m out it is put back at once', s21.put === 1 && s21.tPut < 0.1, txt(s21));
  // out to 17 m and back in: the count stops and starts again from nothing the next time
  const e = ride(T, flat, { m: m0, side: 1, lat: T.w + 17, turn: -0.5, v: 6, thr: 0.3, sec: 2.5, stop: false });
  check('the count: a car that drives back inside 15 m stops it', e.put === 0 && e.cnt > 0.1 && e.cnt < 3 && e.cntEnd === 0, txt(e));
  T.setGround(null);
  const o9 = ride(T, null, { m: m0, side: 1, lat: T.w + 9, v: 0, thr: 0, brk: 1, sec: 2 }), o11 = ride(T, null, { m: m0, side: 1, lat: T.w + 11, v: 0, thr: 0, brk: 1, sec: 2 });
  check('with no ground known: 9 m out stays, 11 m out is put back after 0.3 s, no count', o9.put === 0 && o11.put === 1 && o11.tPut > 0.25 && o11.tPut < 0.45 && o9.cnt === 0 && o11.cnt === 0, `${txt(o9)}; ${txt(o11)}`);
}

// ---- on the road the ground changes nothing: eight cars for 20 s, with and without it, the same to the bit ----
{
  const T = track('mapileng'), flat = (x, z) => { const q = T.query(x, z, -1, {}); return T.hy[q.i] + 3; };
  const run = (withG) => {
    T.setGround(withG ? flat : null); Math.random = seeded(5);
    const r = new C.Race(T, { numAI: 7, playerGrid: 4, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 7, difficulty: 1, damage: 2 }); r.start(); r.player.ai = true;
    let s = 0, off = 0; for (let k = 0; k < 2400; k++) { Math.random = seeded(100 + k); r.step(DT); for (const c of r.cars) { s = (s * 31 + Math.fround(c.x) * 1000 + Math.fround(c.z) * 7 + Math.hypot(c.vx, c.vz) * 13 + c.h) % 1e9; if (Math.abs(c.q.d) > T.w) off++; } }
    Math.random = orig; return { s, off };
  };
  const A = run(false), B = run(true);
  check('on the road: eight cars for 20 s drive the same with the ground known as without, to the bit', A.s === B.s && A.off === B.off, `sum ${A.s}, ${A.off} car steps past the asphalt`);
}

// ---- the tall drawn things past the tracks' own lines (js/data/s-ceste.js): the file fits the tracks; Savusavu's house on the left at 1300 m,
// its wall 17.7 m and more from the asphalt (the track's own line ends 11.5 m out): the car drove through it to the 20 m limit ----
if (want('savusavu')) {
  const D = require('../tools/s-ceste-ovire.js').beri(), ids = Object.keys(D), wrong = [];
  for (const id of ids) { const d = C.TRACKS.find(x => x.id === id), T = d && !d.test && !d.pending && d.unfenced && d.unfenced[0] >= 10 ? new C.Track(d) : null;
    if (!T || T.N !== D[id].n || !T.rock || D[id].c.some(([sd, i, v]) => (sd !== 1 && sd !== -1) || i < 0 || i + v.length > T.N || v.some((x, u) => !(x / 10 > (sd > 0 ? T.br : T.bl)[i + u])))
      || (D[id].p || []).some(([sd, i, k]) => (sd !== 1 && sd !== -1) || i < 0 || !(k >= 3) || i + k > T.N || !T.rock[sd > 0 ? 1 : 0].subarray(i, i + k).every(x => x > 0))) wrong.push(id); }
  check('the measured walls and empty stretches fit their tracks: an unfenced track that is not frozen, the same count of samples, each line past the barrier line, each empty stretch on a line of the track', ids.length > 0 && !wrong.length, `${ids.length} tracks${wrong.length ? ', wrong: ' + wrong.join(' ') : ''}`);
  const G = world('savusavu'), T = track('savusavu', G), T1 = track('savusavu'), R1 = T1.rock; T1.setGround(G, true);
  const i = T.idx(T.startS + 1310), a = T.rock[0][i] - T.w, b = T1.rock[0][i];
  check('savusavu: the house on the left at 1310 m has a line 17 to 21 m from the asphalt with the ground known; the track alone has none there', a > 17 && a < 21 && !(b > 0), `${f1(a)} m, the track's own ${f1(b)}`);
  const o = { m: 1300, side: -1, turn: 1.3, v: 12, thr: 0.5, sec: 8 }, e = ride(T, G, o), e1 = ride(T1, G, o);
  check('savusavu: a car driven at that house is stopped by its wall and stands there; put back when the count of 3 s ends', !!e.wall && e.wall.past > 13 && e.max < 17.5 && e.put === 1 && e.tPut > 3.5 && e.cnt >= 2.9, txt(e));
  check('savusavu: with the track\'s own lines only it drove through the wall to the 20 m limit (as before)', !e1.wall && e1.max > 19.5 && e1.put === 1 && e1.tPut < 2, txt(e1));
  T1.setGround(null);
  check('savusavu: with no ground known the track\'s own lines are back, untouched', T1.rock === R1 && !T1.rock0 && !T1.offG);
}

if (want('koror')) {
  const G = world('koror'), T = track('koror', G), T1 = track('koror'); T1.setGround(G, true);
  const i = T.idx(T.startS + 1540), a = T.rock[0][i], b = T1.rock[0][i] - T1.w;
  check('koror: the line on the left at 1540 m (past the end of a drawn thing, nothing drawn beside it) is gone with the ground known', !(a > 0) && b > 2 && b < 11.5, `${f1(a)} m, the track's own ${f1(b)} m from the asphalt`);
  const o = { m: 1520, side: -1, turn: 0.5, v: 18, thr: 0.6, sec: 3 }, e = ride(T, G, o), e1 = ride(T1, G, o);
  check('koror: a car that leaves the road there drives on over the level ground, no knock against nothing', !e.wall && e.max > 12 && e.dmg === 0, txt(e));
  check('koror: with the track\'s own lines only it knocked against the unseen line (as before)', !!e1.wall && e1.wall.past < 9, txt(e1));
  const h = { m: 2700, side: -1, turn: 0.5, v: 18, thr: 0.6, sec: 3 }, r = ride(T, G, h), r1 = ride(T1, G, h);
  check('koror: a drawn house beside the road (left, 2700 m) stops the car as before', !!r.wall && !!r1.wall && Math.abs(r.wall.past - r1.wall.past) < 0.3 && r.max < 12, `${txt(r)}; the track's own lines: ${txt(r1)}`);
  // 1. 1. 2027 (task 91): the drawn hillside 13 to 20 m from the asphalt (right at 1260 and 1300 m, left at 2380 and 3180 m; nothing stands on it) stopped the
  // car as a wall, with sparks: 1260 m right at 18 m/s under 57°, a knock 15.9 m out, 2.3 m up. Farther out than the tracks' own lines were measured
  // (OFF_OUT, 11 m) a steep face of the ground is no wall: the car drives up it and is put back at the 20 m limit, or when the count ends
  for (const [m, side] of [[1260, 1], [1300, 1], [2380, -1], [3180, -1]]) {
    const e = ride(T, G, { m, side, turn: 1, v: 18, thr: 0.6, sec: 4 });
    check(`koror ${m} m ${side > 0 ? 'right' : 'left'}: the car drives on up the drawn hillside, no knock against nothing, put back at the 20 m limit`, !e.wall && e.dmg === 0 && e.put === 1 && e.pPut > 19 && e.up > 2 && e.gap < 1, `${txt(e)}, from the ground ${f2(e.gap)} m`);
  }
  // slowly onto the same hillside: the car stands on the steep ground past 11 m, the count of 3 s runs there (under 15 m too) and it is put back
  const sl = ride(T, G, { m: 1260, side: 1, turn: 1, v: 6, thr: 0.25, sec: 12 });
  check('koror 1260 m right, slowly: no knock on the hillside; the count runs on the steep ground and the car is put back', !sl.wall && sl.dmg === 0 && sl.put === 1 && sl.max > 11, txt(sl));
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
