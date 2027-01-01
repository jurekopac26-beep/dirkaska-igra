// Parkirani avti ob progi so avti iz dirke (P12, js/trki/parkirani.js), no browser: the places a track's world writes down become the
// game's own models; none computes until a race car is about to touch it; one driven into moves, turns and is damaged by the race's own
// knock (Core.carCollide, not a wall), stops on its locked tyres, sleeps where it stopped and is hit there again; a drive that touches
// none is bit for bit the drive without them; the ones no race car can reach never compute; a barrier holds the one inside it.
//   node tests/parkirani.test.js
// @run with ^js/trki/parkirani\.js$|^index\.html$
// @run 60 s
'use strict';
const { coreSource } = require('./lib/core.js');
const { DT, seeded, raceState } = require('./lib/sim.js');
let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
const f2 = (v) => (+v).toFixed(2);

const { Core: C, PA } = new Function('module', 'exports', 'require', coreSource() + '\n;return { Core, PA: typeof TRKI_PARKIRANI !== "undefined" ? TRKI_PARKIRANI : null };')({ exports: {} }, {}, require);
check('index.html loads js/trki/parkirani.js before the core', !!PA && typeof PA.nova === 'function');
if (!PA) { console.log('\n1 FAILED'); process.exit(1); }

const trackOf = (id) => new C.Track(C.TRACKS.find(d => d.id === id));
const atOf = (T) => (s, d) => { const i = T.idx(s); return { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: Math.atan2(T.tz[i], T.tx[i]), i }; };
const place = (T, s, d, kind, turn, col) => { const p = atOf(T)(s, d); return { x: p.x, y: T.yAt(T.query(p.x, p.z, -1, { i: -1 })), z: p.z, rot: p.h + (turn == null ? Math.PI / 2 : turn), col: col || [0.8, 0.2, 0.1], kind: kind || 0 }; };
const raceOf = (T, o) => { const r = new C.Race(T, Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'lev'), assist: 0, seed: 9, difficulty: 1, damage: 2, phys: 'nova' }, o)); r.start(); return r; };
let K = 0;
const step = (race, thr, steer) => { const P = race.player; Math.random = seeded(1000 + (K++)); P.inThr = thr || 0; P.inBrk = 0; P.inSteer = steer || 0; P.inHand = 0; race.step(DT); };
const put = (P, x, z, h, v) => { P.x = P.px = x; P.z = P.pz = z; P.h = P.ph = h; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.locked = false; };
const aim = (race, q, from, v) => { const P = race.player, h = Math.atan2(q.z - from.z, q.x - from.x); put(P, from.x, from.z, h, v); return h; };

// ---- the tracks and the models
check('Pikes and Chapman have the race\'s cars beside the road', PA.velja('pikes') && PA.velja('chapman'));
check('a frozen or unknown track keeps its simple ones', !PA.velja('giza') && !PA.velja('') && !PA.velja('jezero') && !PA.velja('suzuka') && !PA.velja('dades'));
check('every model of every kind is one of the game\'s', PA.VRSTE.every(a => a.every(id => C.MODELS.some(m => m.id === id))), PA.VRSTE.map(a => a.length).join(','));
check('ids clear of the race, the school and the traffic', PA.ID0 >= 1000);

// ---- the places → cars
const T = trackOf('pikes'), at = atOf(T);
{
  const pl = []; for (let k = 0; k < 12; k++) pl.push(place(T, 800 + k * 2.4, 9.5 + (k % 2) * 0.1, k % 6));   // (a tight row: the old simple cars were narrower apart than the game's are long)
  pl.push(Object.assign({}, pl[3])); pl.push(Object.assign({}, pl[7], { x: pl[7].x + 0.2 }));   // (one place written down twice)
  const race = raceOf(T), L = PA.nova(race, pl).list;
  check('a place written down twice is one car', L.length === 12, String(L.length));
  let over = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (PA.boxes(L[i].x, L[i].z, L[i].a, L[i].m.len, L[i].m.wid, L[j].x, L[j].z, L[j].a, L[j].m.len, L[j].m.wid, 0)) over++;
  check('no two of them stand in each other', over === 0, over + ' pairs');
  check('a tight row: the kind\'s own model or a short one of the game', L.every(q => PA.VRSTE[q.kind].includes(q.m.id) || ['pmalix', 'pobli', 'pokrogli', 'pmestni'].includes(q.m.id)), L.map(q => q.m.id).join(' '));
  const wide = []; for (let k = 0; k < 12; k++) wide.push(place(T, 800 + k * 7, 9.5, k % 6));
  const W = PA.nova(race, wide).list;
  check('with room: every kind its own (the van a van, the pick-up a pick-up)', W.every(q => PA.VRSTE[q.kind].includes(q.m.id)) && W.filter(q => q.kind === 4).every(q => q.m.id === 'superkombi') && W.filter(q => q.kind === 5).every(q => q.m.id === 'gozdar'), W.map(q => q.m.id).join(' '));
  check('the same places: the same cars (no chance in it)', PA.nova(race, wide).list.map(q => q.m.id).join() === W.map(q => q.m.id).join());
  check('the place\'s own colour', L.every(q => q.col === PA.hex([0.8, 0.2, 0.1])), L[0].col.toString(16));
  check('none made as a car yet', L.every(q => !q.car && !q.on));
  check('no places: nothing', PA.nova(race, []) === null && PA.nova(race, null) === null);
}

// ---- a drive that touches none: bit for bit the drive without them
{
  const run = (withThem) => {
    K = 0; const race = raceOf(T, { numAI: T.def.timeTrial ? 0 : 5, playerGrid: T.def.timeTrial ? 1 : 6, assist: 2 });
    if (withThem) { const pl = []; for (let s = 40; s < 1400; s += 9) pl.push(place(T, s, (s % 18 ? 1 : -1) * (T.w + 3.2), (s / 9) % 6 | 0, 0)); race.parked = PA.nova(race, pl); }
    let woke = 0; for (let i = 0; i < 2400; i++) { Math.random = seeded(1000 + i); C.aiControl(race.player, race, DT); race.step(DT); if (race.parked && race.parked.act.length) woke++; }
    return { st: raceState(race), race, woke };
  };
  const a = run(false), b = run(true);
  check('40 s of racing past 150 parked cars: the race\'s state bit for bit', a.st === b.st, 's ' + f2(b.race.player.q.s) + ' m, steps with one awake ' + b.woke);
  check('none of them moved or damaged', b.race.parked.hit.length === 0 && b.race.parked.list.every(q => q.x === q.x0 && q.z === q.z0));
  const far = []; for (let s = 40; s < 1400; s += 9) far.push(place(T, s, T.w + 7, 1, 0));
  K = 0; const r2 = raceOf(T, { assist: 2 }); r2.parked = PA.nova(r2, far); let w2 = 0;
  for (let i = 0; i < 2400; i++) { Math.random = seeded(1000 + i); C.aiControl(r2.player, r2, DT); r2.step(DT); w2 += r2.parked.act.length; }
  check('the ones 7 m off the asphalt: never woken, no Car made', w2 === 0 && r2.parked.list.every(q => !q.car), String(w2));
}

// ---- driven into: the race's own knock
let first = null;
{
  K = 0; const pl = []; for (let k = 0; k < 6; k++) pl.push(place(T, 800 + k * 6, 9.5, k));
  const race = raceOf(T), PK = race.parked = PA.nova(race, pl), P = race.player;
  for (let i = 0; i < 400; i++) step(race, 0);
  check('before the touch nobody computes', PK.act.length === 0 && PK.list.every(q => !q.car));
  const q = PK.list[0]; aim(race, q, at(790, 6), 18);
  const m1 = P.m.mass, v0 = Math.hypot(P.vx, P.vz); let wokeAt = -1, touchAt = -1, gap = 0;
  for (let i = 0; i < 60; i++) { step(race, 0); if (wokeAt < 0 && q.on) { wokeAt = i; gap = Math.hypot(P.x - q.x, P.z - q.z); } if (touchAt < 0 && q.car && (q.car.vx || q.car.vz)) touchAt = i; }
  const c = q.car;
  check('woken just before the touch, not after', wokeAt >= 0 && touchAt > wokeAt && gap < 9, 'woken at step ' + wokeAt + ' ' + f2(gap) + ' m away, touched at ' + touchAt);
  check('it is a car of the race: the game\'s model, locked wheels', !!c && c instanceof C.Car && c.m === q.m && c.locked && c.id === PA.ID0 + q.i);
  const vp = Math.hypot(P.vx, P.vz), vc = c ? Math.hypot(c.vx, c.vz) : 0;
  check('the knock moves it and slows the player (not a wall)', !!c && vc > 3 && vp < v0 - 3 && vp > 1, 'player ' + f2(v0) + ' → ' + f2(vp) + ' m/s, parked → ' + f2(vc) + ' m/s');
  check('both damaged by the same knock', !!c && c.dmg > 0 && c.dents.length > 0 && P.dmg > 0 && P.dents.length > 0, 'parked ' + f2(c.dmg) + ' / ' + c.dents.length + ' dents, player ' + f2(P.dmg) + ' / ' + P.dents.length);
  check('it is on the list of the hit ones', PK.hit.includes(q) && q.moved);
  put(P, at(600, 0).x, at(600, 0).z, at(600, 0).h, 0);   // (the player away: they come to rest)
  let stopAt = -1; for (let i = 0; i < 600; i++) { step(race, 0); if (stopAt < 0 && !PK.act.length) stopAt = i; }
  const mv = Math.hypot(q.x - q.x0, q.z - q.z0);
  check('it slides, turns, stops and sleeps', stopAt > 0 && !q.on && mv > 1 && mv < 30 && Math.abs(q.a - q.a0) > 0.02, 'moved ' + f2(mv) + ' m, turned ' + f2(q.a - q.a0) + ' rad, all asleep after ' + f2(stopAt * DT) + ' s');
  check('asleep: nobody computes again', PK.act.length === 0);
  const x1 = q.x, z1 = q.z, d1 = c.dents.length, g1 = c.dmg;
  for (let i = 0; i < 300; i++) step(race, 0);
  check('it stays where it stopped', q.x === x1 && q.z === z1);
  const from = { x: q.x - Math.cos(at(800, 0).h) * 9, z: q.z - Math.sin(at(800, 0).h) * 9 }; aim(race, q, from, 14);
  for (let i = 0; i < 90; i++) step(race, 0);
  check('hit again where it stands now: moved on, more damage', Math.hypot(q.x - x1, q.z - z1) > 0.5 && (q.car.dents.length > d1 || q.car.dmg > g1), 'moved ' + f2(Math.hypot(q.x - x1, q.z - z1)) + ' m more, dents ' + d1 + ' → ' + q.car.dents.length);
  for (let i = 0; i < 200; i++) step(race, 0);
  const others = PK.list.filter(o => o !== q && Math.hypot(o.x - q.x0, o.z - q.z0) < 7).length;
  if (!others && Math.hypot(q.x - q.x0, q.z - q.z0) > 6) { const x2 = q.x, z2 = q.z; put(P, q.x0, q.z0, at(800, 0).h, 0.5); step(race, 0); check('its old place is empty: a car standing there wakes nobody', !q.on && q.x === x2 && q.z === z2); }
  first = { mv, vc, vp };
}

// ---- pushed into its neighbours: they answer too
{
  K = 0; const pl = []; for (let k = 0; k < 5; k++) pl.push(place(T, 800 + k * 2.6, 9.5, 1));
  const race = raceOf(T), PK = race.parked = PA.nova(race, pl), P = race.player;
  for (let i = 0; i < 400; i++) step(race, 0);
  const a = at(786, 9.5); put(P, a.x, a.z, a.h, 22);
  for (let i = 0; i < 240; i++) step(race, 0);
  const mv = PK.list.map(q => Math.hypot(q.x - q.x0, q.z - q.z0));
  check('a row hit from its end: the second and the third move too', mv[0] > 1 && mv[1] > 0.3 && mv[2] > 0.05, mv.map(f2).join(' '));
  check('the neighbours are damaged by each other', PK.list[1].car && PK.list[1].car.dents.length > 0);
  let over = 0; const L = PK.list; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) < 0.8) over++;
  check('none ends inside another', over === 0);
}

// ---- damage off for the player: the parked car is still dented; a hard knock sheds parts as a rival does
{
  K = 0; const race = raceOf(T, { damage: 0 }), PK = race.parked = PA.nova(race, [place(T, 800, 9.5, 0)]), P = race.player;
  for (let i = 0; i < 400; i++) step(race, 0);
  aim(race, PK.list[0], at(790, 6), 18); for (let i = 0; i < 90; i++) step(race, 0);
  const c = PK.list[0].car;
  check('damage off: the player\'s car whole, the parked one dented', !!c && c.dents.length > 0 && P.dmg === 0, c ? c.dents.length + ' dents' : 'not hit');
  K = 0; const r2 = raceOf(T), P2 = r2.parked = PA.nova(r2, [place(T, 800, 9.5, 0), place(T, 812, 9.5, 2)]);
  for (let i = 0; i < 400; i++) step(r2, 0);
  aim(r2, P2.list[0], at(780, 4), 50); let err = null;
  try { for (let i = 0; i < 300; i++) step(r2, 0); } catch (e) { err = e; }
  const c2 = P2.list[0].car, own = (r2.debris || []).filter(d => d.car >= PA.ID0).length;
  check('a knock at 180 km/h: no error, heavy damage', !err && !!c2 && c2.dmg > 0.15, err ? String(err.stack || err).slice(0, 300) : 'dmg ' + f2(c2.dmg) + ', lost ' + Object.keys(c2.lost).join(',') + ', its parts on the road ' + own);
}

// ---- where no race car comes: never computed
{
  const P0 = T.open ? { x: T.px[0] - T.tx[0] * 14 + T.nx[0] * 2, z: T.pz[0] - T.tz[0] * 14 + T.nz[0] * 2 } : null;
  const pl = [place(T, 800, T.w + T.unf[0] + 12, 0), Object.assign(place(T, 820, 9.5, 0), { y: 9999 })];
  if (P0) pl.push({ x: P0.x, y: T.yAt(T.query(P0.x, P0.z, -1, { i: -1 })), z: P0.z, rot: 0, col: [1, 1, 1], kind: 0 });
  K = 0; const race = raceOf(T), PK = race.parked = PA.nova(race, pl), P = race.player;
  check('too far from a road without barriers, on another level, behind the start of an open road: never', PK.list.every(q => q.never), PK.list.map(q => q.never).join(','));
  for (let i = 0; i < 400; i++) step(race, 0);
  const q = PK.list[1]; aim(race, q, at(810, 6), 18); for (let i = 0; i < 90; i++) step(race, 0);
  check('a car driven through such a place wakes nobody', PK.act.length === 0 && PK.list.every(o => !o.car));
}

// ---- inside a barrier: it holds the parked car as it holds a race car
{
  const def = C.TRACKS.find(d => !d.unfenced && !d.open && !d.test && !d.hidden && d.id === 'jezero') || C.TRACKS.find(d => !d.unfenced && !d.open && !d.test && !d.hidden);
  const T2 = new C.Track(def), at2 = atOf(T2); let s0 = 0;
  for (let s = 100; s < T2.len - 100; s += 5) { const g = T2.query(at2(s, 0).x, at2(s, 0).z, -1, { i: -1 }), c = Math.abs(T2.curv ? T2.curv[T2.idx(s)] : 0); if (g.br > T2.w + 1 && g.br < T2.w + 8 && g.bl > T2.w && c < 0.002 && !(T2.pit && s > T2.pit.s0 - 60 && s < T2.pit.s1 + 60)) { s0 = s; break; } }
  const g0 = T2.query(at2(s0, 0).x, at2(s0, 0).z, -1, { i: -1 });
  K = 0; const race = raceOf(T2, { playerModel: C.MODELS.find(m => m.id === 'lev') }), PK = race.parked = PA.nova(race, [place(T2, s0, g0.br - 2.6, 1, 0)]), P = race.player, q = PK.list[0];
  check('a car inside the barrier (' + def.id + ', s ' + s0 + ')', !!q && !q.never && q.wall, q ? 'd ' + f2(q.d) + ', barrier ' + f2(g0.br) : '');
  for (let i = 0; i < 400; i++) step(race, 0);
  const a = at2(s0 - 8, g0.br - 9); aim(race, q, a, 20); let out = 0;
  for (let i = 0; i < 300; i++) { step(race, 0); if (q.car) { const g = T2.query(q.car.x, q.car.z, q.car.q.i, { i: -1 }); out = Math.max(out, Math.abs(g.d) - (g.d > 0 ? g.br : g.bl)); } }
  check('knocked towards the barrier: moved, and never through it', q.moved && Math.hypot(q.x - q.x0, q.z - q.z0) > 0.5 && out < 0.6, 'moved ' + f2(Math.hypot(q.x - q.x0, q.z - q.z0)) + ' m, its centre past the barrier line by at most ' + f2(out) + ' m');
}

console.log('\n' + (bad ? bad + ' FAILED of ' + n : 'all ' + n + ' passed'));
process.exit(bad ? 1 : 0);
