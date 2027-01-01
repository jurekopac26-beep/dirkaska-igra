// Šola vožnje · the parked cars of the lot, knocked (js/sola/parkirani.js, K1618), no browser, on the hidden track with all the parts that
// index.html loads: a parked car driven into moves, turns and is damaged by the race's own knock, stands still again and is a solid body
// where it stands; never shoved through a lamp post or out of the lot; the bus and the like stay; the same drive again: all back in their
// places; a car that touches none of them drives bit for bit as with the part taken out.
//   node tests/sola-parkirani.test.js
// @run with ^js/sola(\.js$|/(parkirani|telesa|vozila|svet-parkirisce)\.js$)|^js/tracks/sola\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');
const { DT, seeded, makeRace, raceState } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
const f2 = (v) => (+v).toFixed(2);

const C = loadCore();
global.SOLA_DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')(); global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = global.Sola = require(path.join(ROOT, 'js', 'sola.js'));
for (const m of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*\bsrc="(js\/sola\/[^"?]+\.js)/g)) require(path.join(ROOT, m[1]));
S.ctx.parts.vozila.nastavi({ promet: false });
const PA = global.SolaParkirani, B = global.SolaTelesa, LOT = S.ctx.parts['svet-parkirisce'];
for (let i = S.parts.length - 1; i >= 0; i--) { const p = S.parts[i]; if (p !== PA && !(Array.isArray(p.bodies) || ['wall', 'surf', 'ground', 'bank'].some(k => typeof p[k] === 'function'))) S.parts.splice(i, 1); }
S.init({ start() {}, act() {}, msg() {} });
S.go(PROGA);
const OPT = S.opts();
let K = 0;
function drive(model, extra) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === (model || 'lev')), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'nova' }, OPT, extra || {}));
  S.made(race); S.begin(race); race.start(); K = 0; return race;
}
const step = (r, thr, brk, steer) => { const P = r.player; Math.random = seeded(1000 + (K++)); P.inThr = thr; P.inBrk = brk; P.inSteer = steer || 0; P.inHand = 0; r.step(DT); S.step(DT, P); };
const put = (r, x, z, h, v) => { const P = r.player; P.x = P.px = x; P.z = P.pz = z; P.h = P.ph = h; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.locked = false; };
const r0 = drive(), T = r0.track, L = LOT.layout(T), nAll = L.cars.length + L.trucks.length;
step(r0, 0, 0); const cnt = PA.count();
// (the road trains stand there with their trailers, the bus and the school's fire engine have no model in the game: longer than any model of theirs)
const FIXED = ['avtovoz', 'bus', 'cisterna', 'gasilsko', 'hrast', 'zrcalni'], tooLong = L.cars.concat(L.trucks).filter(c => { const m = C.MODELS.find(q => q.id === c.id); return !m || m.len < (c.L || c.len) - 0.4; }).map(c => c.id).sort();
check('all the lot\'s cars can be knocked but the six with no model of their length', tooLong.join() === FIXED.join() && cnt.list === nAll - FIXED.length && cnt.act <= 2 && cnt.hit === 0, JSON.stringify(cnt) + ' of ' + nAll + ', fixed: ' + tooLong.join(', '));

// a car with free ground behind it, driven into from the aisle
const free = (x, z, r) => !B.at(x, z, r) && x > LOT.LOT.x0 + 3 && x < LOT.LOT.x1 - 3 && z > LOT.LOT.z0 + 3 && z < LOT.LOT.z1 - 3;
const way = (c, side) => { const l = (c.L || c.len) / 2, h = side > 0 ? c.a + Math.PI : c.a, ux = Math.cos(c.a) * side, uz = Math.sin(c.a) * side; for (let d = l + 1.4; d < l + 7; d += 0.7) if (!free(c.x + ux * d, c.z + uz * d, 1.2)) return null; return { x: c.x + ux * (l + 5), z: c.z + uz * (l + 5), h }; };
const shots = []; L.cars.forEach((c, i) => { for (const s of [1, -1]) { const w = way(c, s); if (w) shots.push(Object.assign({ i, c }, w)); } });
check('there are cars to be driven into from the aisles', shots.length > 60, shots.length + ' ways');
const FRONT = 53;   // (the lot's south side has no fence: the pavement, then the building's wall at z 53, svet-parkirisce BLD)
const res = [];
for (const v of [3, 8, 16]) for (let k = 0; k < shots.length; k += Math.ceil(shots.length / 24)) {
  const q = shots[k], r = drive(['lev', 'medved', 'vran', 'miska'][k % 4]); put(r, q.x, q.z, q.h, v); let peak = 0, t = 0, br = 0;   // (the brake let go at a standstill: held on it is the reverse gear)
  for (; t < 6 / DT; t++) { if (t * DT * v > (v < 5 ? 4.2 : 5.4)) br = 1; if (br && Math.hypot(r.player.vx, r.player.vz) < 0.5) br = 2; step(r, 0, br === 1 ? 1 : 0); peak = Math.max(peak, r.player.hitCar || 0); if (t * DT > 2.5 && !PA.count().act) break; }
  const H = PA.knocked(), h = H.find(o => o.i === q.i);
  res.push({ v, i: q.i, hit: H.length, peak, far: h ? Math.hypot(h.car.x - h.x0, h.car.z - h.z0) : 0, turn: h ? Math.abs(h.car.h - h.a0) : 0, dmg: h ? h.car.dmg : 0, dents: h ? h.car.dents.length : 0,
    pdmg: r.player.dmg, out: H.some(o => !isFinite(o.car.x) || o.car.x < LOT.LOT.x0 - 1.5 || o.car.x > LOT.LOT.x1 + 1.5 || o.car.z < LOT.LOT.z0 - 1.5 || o.car.z > FRONT),
    moving: H.some(o => Math.hypot(o.car.vx, o.car.vz) > 0.01), H: H.map(o => ({ x: o.car.x, z: o.car.z, on: o.on })), body: H.every(o => o.on || !!B.at(o.car.x, o.car.z, 0.1)) });
}
for (const v of [3, 8, 16]) { const a = res.filter(q => q.v === v), far = a.map(q => q.far).sort((x, y) => x - y), d = a.map(q => q.dmg).sort((x, y) => x - y);
  check(`${v} m/s: every car driven into moves`, a.every(q => q.far > 0.02), `${a.length} shots, moved ${f2(far[0])} to ${f2(far[far.length - 1])} m, median ${f2(far[far.length >> 1])}; damage median ${f2(d[d.length >> 1])}, most ${f2(d[d.length - 1])}; in all ${a.reduce((s, q) => s + q.hit, 0)} cars moved`); 
  if (v >= 8) check(`${v} m/s: dented, the school's own car not (damage: 0, as the game has it)`, a.every(q => q.dents > 0 && q.dmg > 0 && q.pdmg === 0 && q.peak > 0), 'the least damage ' + f2(d[0])); }
check('a harder knock moves it farther, none flies across the lot (16 m/s: under 12 m)', res.filter(q => q.v === 16).reduce((s, q) => s + q.far, 0) > 2 * res.filter(q => q.v === 3).reduce((s, q) => s + q.far, 0) && res.every(q => q.far < 12));
check('none left the lot (to the south: the pavement up to the building), all stand still after 6 s', !res.some(q => q.out || q.moving), res.filter(q => q.out || q.moving).length + '');
check('at rest and with nobody near: a solid body where it stands', res.every(q => q.body), res.filter(q => !q.body).length + '');

// chain: the neighbours moved by a moved one at least somewhere
check('a knocked car pushes others too', res.some(q => q.hit > 1), 'most in one shot ' + Math.max(...res.map(q => q.hit)));

// the lot's traffic (js/sola/vozila.js): a knocked car lying across the aisle is waited for, not driven through
{ const VZ = S.ctx.parts.vozila; VZ.nastavi({ promet: true });
  const q = shots.find(o => Math.abs(o.c.z + 13.7) < 2 && o.c.x > 0 && o.z < -13.7) || shots[0], r = drive('medved'); put(r, q.x, q.z, q.h, 6);
  for (let k = 0; k < 3 / DT; k++) step(r, 0, k * DT > 1 ? 0.4 : 0);
  const h = PA.knocked()[0], o = h && h.car, box = (a) => { const c = Math.cos(a.h), s = Math.sin(a.h); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [a.x + c * u * a.l / 2 - s * v * a.w / 2, a.z + s * u * a.l / 2 + c * v * a.w / 2]); };
  const cross = (a, b) => { const A = box(a), D = box(b); return [a.h, a.h + Math.PI / 2, b.h, b.h + Math.PI / 2].every(k => { const c = Math.cos(k), s = Math.sin(k), p = A.map(w => w[0] * c + w[1] * s), m = D.map(w => w[0] * c + w[1] * s); return Math.max(...p) > Math.min(...m) && Math.max(...m) > Math.min(...p); }); };
  let thru = 0, still = 0; if (o) { put(r, -30, 16.5, 0, 0); o.x = 10; o.z = -17; o.h = 0.6; o.vx = o.vz = o.w = 0; for (let k = 0; k < 70 / DT; k++) { S.ctx.parts.vozila.step(DT, r.player); if (k % 10 === 0 && VZ.parkirisce().some(t => cross({ x: t.x, z: t.z, h: t.h, l: t.len, w: t.wid }, { x: o.x, z: o.z, h: o.h, l: o.m.len, w: o.m.wid }))) thru++; } still = VZ.parkirisce().filter(t => t.vozi === 'krog' && t.v < 0.05).length; }
  VZ.nastavi({ promet: false }); check('the lot\'s traffic stops before a knocked car in its way', !!o && !thru && still === 3, still + ' stand, ' + thru + ' steps through it'); }

// the same drive again and a new one: everything back
{ const q = shots[0], r = drive(); put(r, q.x, q.z, q.h, 8); for (let k = 0; k < 480; k++) step(r, 0, 0); const n1 = PA.count().hit, at = B.list().length; { const s = T.N >> 1; put(r, T.px[s], T.pz[s], 0, 0); }
  S.made(r); S.begin(r); step(r, 0, 0); const n2 = PA.count(), l2 = B.list().length; const r2 = drive(); step(r2, 0, 0); const l3 = B.list().length + PA.count().act;
  check('made again: all back in their places, no body lost or doubled', n1 > 0 && n2.hit === 0 && l2 + n2.act === l3, JSON.stringify({ n1, at, l2, act: n2.act, l3 })); }

// at a round's lamp: a car pushed at it from outside stops at the post
{ let n = 0, thru = 0, at = 0; L.cars.forEach((c, i) => { const l = L.lamps.find(o => !o.two && Math.hypot(o.x - c.x, o.z - c.z) < 14 && Math.abs(Math.sin(Math.atan2(o.z - c.z, o.x - c.x) - c.a)) < 0.05); if (!l || n >= 6) return;
    const h = Math.atan2(l.z - c.z, l.x - c.x); n++; const r = drive('medved'); put(r, c.x - Math.cos(h) * (c.L / 2 + 3), c.z - Math.sin(h) * (c.L / 2 + 3), h, 20);
    for (let t = 0; t < 3 / DT; t++) step(r, 0, t * DT > 0.15 && Math.hypot(r.player.vx, r.player.vz) > 0.5 ? 1 : 0);
    const q = PA.knocked().find(o => o.i === i); if (!q) return; const k = q.car, dx = l.x - k.x, dz = l.z - k.z, u = dx * Math.cos(k.h) + dz * Math.sin(k.h), v = -dx * Math.sin(k.h) + dz * Math.cos(k.h);
    const gap = Math.hypot(Math.max(0, Math.abs(u) - k.m.len / 2), Math.max(0, Math.abs(v) - k.m.wid / 2)); if (gap < 0.25 || (dx * Math.cos(h) + dz * Math.sin(h) < 0 && Math.abs(dx * Math.sin(h) - dz * Math.cos(h)) < k.m.wid / 2)) thru++; if (gap < 0.5) at++; });
  check('a car pushed at a lamp post does not go through it', n >= 3 && thru === 0 && at > 0, `${n} cars, ${at} at the post, ${thru} through`); }

// passing by and turning away: bit for bit as without the part
{ const run = (on) => { const k = S.parts.indexOf(PA); if (!on && k >= 0) S.parts.splice(k, 1); const r = drive('lev', { numAI: 0 }), out = [];
    const j0 = 4; let woke = 0; for (let k2 = 0; k2 < 60 / DT; k2++) { const P = r.player, s = Math.max(0, T.px.findIndex ? P.q.i : 0), j = Math.min(T.N - 1, s + Math.round(7 / T.ds)), e = Math.atan2(T.pz[j] - P.z, T.px[j] - P.x) - P.h; step(r, P.speed < 9 ? 0.6 : 0, 0, Math.max(-1, Math.min(1, 2 * Math.atan2(Math.sin(e), Math.cos(e))))); woke = Math.max(woke, on ? PA.count().act : 0); if (k2 % 60 === 0) out.push(P.x, P.z, P.h, P.vx, P.vz); }
    const c = on ? PA.count() : null; if (!on) S.parts.push(PA); return { out, woke, c, s: r.player.q.s }; };
  const a = run(true), b = run(false); check('the player who touches none drives bit for bit as with the part taken out', a.c.hit === 0 && a.out.every((x, i) => Object.is(x, b.out[i])), `${f2(a.s)} m along, at most ${a.woke} awake at once`); }

// the time of a step
{ const r = drive(); let ns = 0; for (let k = 0; k < 1200; k++) { const t0 = process.hrtime.bigint(); PA.step(DT, r.player); ns += Number(process.hrtime.bigint() - t0); } check('a step with nobody near is cheap (under 0.05 ms)', ns / 1200 < 5e4, (ns / 1200 / 1e6).toFixed(4) + ' ms'); }
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} ok`);
process.exit(bad ? 1 : 0);
