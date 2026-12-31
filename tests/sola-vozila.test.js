// Šola vožnje · vozila (js/sola/vozila.js), no browser: the sizes of the game's own cars, every one of them parked or driving at least
// once, and the town's traffic: in the oncoming lane, clear of the parked cars, the walls, each other and the rings' way, it stands
// still for the player, comes back at the far end, is solid by its size, and the player's car is not touched on the right-hand lane.
//   node tests/sola-vozila.test.js
// @run with ^js/sola(\.js$|/(vozila|svet-parkirisce|svet-mesto|telesa)\.js$)|^js/tracks/sola\.js$|^js/core\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
const D = require(path.join(ROOT, 'js', 'sola', 'vozila.js')), V = global.SolaVozila;
require(path.join(ROOT, 'js', 'sola', 'svet-parkirisce.js')); const PA = S.ctx.parts['svet-parkirisce'], ME = require(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'));
const T = new C.Track(DEF);

// 1. the models: all the game's cars that are not retired, and the two of the school's own (a bus, a fire engine)
const live = C.MODELS.filter(m => !m.retired).map(m => m.id), ids = Object.keys(V.MERE);
check('a size for every car of the game that is not retired, and for nothing else but the bus and the fire engine',
  live.every(id => V.MERE[id]) && ids.every(id => live.includes(id) || id === 'bus' || id === 'gasilsko'), `${live.length} cars; missing ${live.filter(id => !V.MERE[id]).join(' ') || 'none'}; extra ${ids.filter(id => !live.includes(id)).join(' ')}`);
check('the sizes are sane', ids.every(id => { const [l, w] = V.MERE[id]; return l > 1.8 && l < 20 && w > 0.9 && w <= 3.2 && l > w; }));
const lot = PA.layout(T), onLot = new Set(lot.cars.concat(lot.trucks).map(c => c.id)), inTown = new Set(ME._layout.cars.map(c => c.id));
D.made({ track: T, cars: [], player: null });
const drives = new Set(D.promet().map(t => t.id)), used = new Set([...onLot, ...inTown, ...drives]);
check('every vehicle stands or drives on the map at least once', ids.every(id => used.has(id)), `${used.size} of ${ids.length}; the lot ${onLot.size}, the town ${inTown.size}, the traffic ${drives.size}; missing ${ids.filter(id => !used.has(id)).join(' ') || 'none'}`);
check('a bus, a fire engine and a truck, parked and among the traffic', ['bus', 'gasilsko'].every(id => drives.has(id) && onLot.has(id)) && [...drives].some(id => id !== 'bus' && id !== 'gasilsko' && V.VELIKA.includes(id)), [...drives].join(' '));
{ // on the lot nothing overlaps (the boxes by the separating axes)
  const all = lot.cars.map(c => ({ x: c.x, z: c.z, a: c.a, l: c.L, w: c.W, id: c.id })).concat(lot.trucks.map(t => ({ x: t.x, z: t.z, a: t.a, l: t.len, w: t.w, id: t.id }))), hits = [];
  all.forEach((p, i) => { for (let j = i + 1; j < all.length; j++) if (cross(p, all[j])) hits.push(p.id + '+' + all[j].id); });
  check('no two vehicles on the lot stand in each other', hits.length === 0, `${all.length} vehicles; ${hits.slice(0, 4).join(', ') || 'none'}`); }
function cross(p, q) {
  if (Math.hypot(p.x - q.x, p.z - q.z) > (p.l + q.l) / 2 + 3) return false;
  const cs = (b) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => { const c = Math.cos(b.a), s = Math.sin(b.a), U = u * b.l / 2, W = v * b.w / 2; return [b.x + c * U - s * W, b.z + s * U + c * W]; }), P = cs(p), Q = cs(q);
  for (const a of [p.a, p.a + Math.PI / 2, q.a, q.a + Math.PI / 2]) { const c = Math.cos(a), s = Math.sin(a), f = (k) => k[0] * c + k[1] * s, x = P.map(f), y = Q.map(f); if (Math.max(...x) <= Math.min(...y) || Math.max(...y) <= Math.min(...x)) return false; }
  return true;
}

// 2. the traffic with a player driving the path on the right-hand lane (d = 1.65) at 9 m/s; the whole town
const DT = 1 / 60, box = (t) => ({ x: t.x, z: t.z, a: t.h, l: t.len, w: t.wid });
const zone = DEF.sola && DEF.sola.zones && DEF.sola.zones.find(z => z.id === 'mesto'), IN = (zone ? zone.from : 0.6309) * T.len;
function player(s, d) { const i = T.idx(s); return { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: T.hd[i], q: { s, d } }; }
function ride(v, d, stopAt) {
  const P = player(358, d), race = { track: T, cars: [P], player: P }, R = { hit: [], solid: [], pair: [], lane: 0, still0: true, back: 0, most: 0, least: 99, met: new Set(), stops: 0, vmax: 0, gap: 99 };
  D.made(race); const s0 = D.promet().map(t => t.s), was = new Map(D.promet().map(t => [t.id, t.s])); let s = 358, held = 0;
  for (let k = 0; s < T.len - 3 && k < 40000; k++) {
    if (stopAt && s >= stopAt && held < 40) held += DT; else s += v * DT;
    Object.assign(P, player(s, d)); D.step(DT, P);
    const L = D.promet(); if (s < 488 && L.some((t, i) => t.s !== s0[i])) R.still0 = false;
    if (s > IN) { R.most = Math.max(R.most, L.length); R.least = Math.min(R.least, L.length); }
    const me = { x: P.x, z: P.z, a: P.h, l: 4.4, w: 1.8 };
    for (const t of L) {
      const b = box(t); if (was.has(t.id) && t.s > was.get(t.id) + 50) R.back++; was.set(t.id, t.s); R.vmax = Math.max(R.vmax, t.v);
      if (cross(b, me)) R.hit.push(`${t.id} at s ${t.s.toFixed(0)}`); if (Math.hypot(t.x - P.x, t.z - P.z) < 12) R.met.add(t.id);
      if (held && held < 40 && t.v < 0.05) R.stops++;
      if (k % 6) continue;
      const e = T.query(t.x, t.z, T.idx(t.s)); R.lane = Math.max(R.lane, Math.abs(e.d + 3.2));
      for (const u of L) if (u !== t && u.id > t.id && cross(b, box(u))) R.pair.push(t.id + '+' + u.id);
      for (const q of ME._layout.bodies) if (q.hx > 0 ? cross(b, { x: q.x, z: q.z, a: q.a, l: 2 * q.hx, w: 2 * q.hz }) : inside(b, q)) R.solid.push(`${t.id} at ${t.x.toFixed(1)}, ${t.z.toFixed(1)}`);
    }
  }
  return R;
}
function inside(b, q) { const c = Math.cos(b.a), s = Math.sin(b.a), dx = q.x - b.x, dz = q.z - b.z, u = Math.abs(dx * c + dz * s) - b.l / 2, v = Math.abs(-dx * s + dz * c) - b.w / 2; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) < q.r; }
{
  const R = ride(9, 1.65);
  check('the traffic stands until the player is near the town', R.still0);
  check('a player on the right-hand lane is not touched the whole way', R.hit.length === 0, R.hit.slice(0, 3).join(', ') || `${R.met.size} vehicles met: ${[...R.met].join(' ')}`);
  check('the player meets most of the vehicles, the bus and the fire engine among them', R.met.size >= 6 && R.met.has('bus') && R.met.has('gasilsko'), [...R.met].join(' '));
  check('no vehicle drives into a parked car, a post, a house', R.solid.length === 0, `${R.solid.length}: ${[...new Set(R.solid)].slice(0, 4).join('; ')}`);
  check('in the oncoming lane: a vehicle\'s middle within a metre of 3.2 m left of the path, in the corners too', R.lane > 0 && R.lane < 1, R.lane.toFixed(2) + ' m off at most');
  check('no vehicle drives into another', R.pair.length === 0, [...new Set(R.pair)].slice(0, 4).join(', '));
  check('never more than eight, never none in the town; no faster than a town allows', R.most <= 8 && R.least >= 1 && R.vmax < 14, `${R.least} to ${R.most}, ${(R.vmax * 3.6).toFixed(0)} km/h`);
  const M = ride(9, 0);
  check('…and one on the middle of the street, through the rings, is not touched either', M.hit.length === 0, M.hit.slice(0, 3).join(', '));
  const H = ride(9, -3.2, 778);
  check('a player standing in their lane: they stop before the car', H.stops > 0, 'standing ' + (H.stops * DT).toFixed(0) + ' s together');
  check('…and meanwhile none is driven into another, a parked car or a post', !H.pair.length && !H.solid.length, [...new Set(H.pair.concat(H.solid))].slice(0, 4).join('; '));
  // nose to nose, all along the town: a vehicle that meets a player who cannot go on backs off, and drives on when the lane is free
  const far = [], bump = [], on = [];
  for (let at = 658; at <= 938; at += 20) {
    const P = player(at, -2), race = { track: T, cars: [P], player: P }; D.made(race); P.speed = 0;
    if (D.promet().some(v => Math.abs(v.s - at) < v.len / 2 + 6)) continue;   // (one starts right there)
    let t = 0, met = 0, most = 0;
    for (; t < 90 && !(met && t - met > 14); t += DT) {
      Object.assign(P, player(at, -2)); D.step(DT, P); const L = D.promet(), u = L.filter(v => v.s > at).sort((x, y) => x.s - y.s)[0]; if (!u) continue;
      const gap = u.s - u.len / 2 - at - 2.3; if (!met && gap < 4) met = t; if (met) most = Math.max(most, gap);
      if (Math.round(t / DT) % 6 === 0) for (const v of L) { for (const w of L) if (w.id > v.id && cross(box(v), box(w))) bump.push(`${v.id}+${w.id} at ${at}`); if (cross(box(v), { x: P.x, z: P.z, a: P.h, l: 4.4, w: 1.8 })) bump.push(`${v.id}+player at ${at}`); }
    }
    if (met && most < 7) far.push(`${at}: ${most.toFixed(1)} m`);
    const near = () => D.promet().filter(v => v.s > at - 10).sort((x, y) => x.s - y.s)[0], u = near(), was = u ? u.s : 0;
    for (let k = 0; k < 600; k++) { Object.assign(P, player(at + 40, 3)); D.step(DT, P); } const now = u && D.promet().find(v => v.id === u.id); if (met && now && now.s < was + 50 && was - now.s < 10) on.push(at);
  }
  check('nose to nose anywhere in the town: it backs off at least 7 m, so the player can go on', !far.length, far.slice(0, 5).join('; '));
  check('…into nobody, and drives on when the lane is free', !bump.length && !on.length, [...new Set(bump)].slice(0, 5).join('; ') + ' ' + on.join(' '));
  const Q = ride(3, 1.65);
  check('a slow player: vehicles come back at the far end, none touches the car or another', Q.back > 0 && !Q.hit.length && !Q.pair.length, `${Q.back} came back`);
}
{
  const P = player(758, 1.65); D.made({ track: T, cars: [P], player: P }); const t = D.promet()[1], o = [0, 0, 0], c = Math.cos(t.h), s = Math.sin(t.h);
  const at = (u, v) => D.wall(t.x + c * u - s * v, t.z + s * u + c * v, 0, o);
  check('solid by its size: pushed out at the side it is nearest to, nothing beyond it', at(0, t.wid / 2 - 0.1) && Math.abs(o[2] - 0.1) < 1e-6 && Math.abs(o[0] + s) < 1e-6 && at(t.len / 2 - 0.1, 0) && Math.abs(o[0] - c) < 1e-6 && !at(t.len / 2 + 0.1, 0) && !at(0, t.wid / 2 + 0.1), t.id);
  D.stop(); check('stop: no traffic left', D.promet().length === 0 && !D.wall(t.x, t.z, 0, o));
}
{ // the parking lot's own traffic (the user's wish, 31. 12.): a few slow cars off the path, clear of the parked ones; they wait for the player
  const L = S.parts.find(p => p.id === 'svet-parkirisce').layout(T), away = () => Object.assign(player(5, 0), { x: -200, z: -200 }), kot = (t) => ({ x: t.x, z: t.z, a: t.h, l: t.len, w: t.wid });
  let P = away(); D.made({ track: T, cars: [P], player: P });
  const start = D.parkirisce(), hit = [], jump = [], legs = new Set(); let near = Infinity, fast = 0, was = start;
  for (let k = 0; k < 7200; k++) {
    D.step(1 / 60, P); const now = D.parkirisce();
    now.forEach((t, i) => { fast = Math.max(fast, t.v); if (Math.hypot(t.x - was[i].x, t.z - was[i].z) > 0.15) jump.push(t.id); if (t.vozi === 'parkira') legs.add(t.leg); }); was = now;
    if (k % 6) continue;
    now.forEach((t, i) => { near = Math.min(near, L.gap(t.x, t.z)); for (const c of L.cars) if (Math.hypot(c.x - t.x, c.z - t.z) < 14 && cross(kot(t), { x: c.x, z: c.z, a: c.a, l: c.L, w: c.W })) hit.push(t.id + '+' + c.id); for (const u of now.slice(i + 1)) if (cross(kot(t), kot(u))) hit.push(t.id + '+' + u.id); });
  }
  check('parking lot: 3 or 4 cars, slow, at least 6 m from the middle of the path', start.length >= 3 && start.length <= 4 && fast > 2 && fast < 4 && near >= 6, `${start.length} cars, up to ${(fast * 3.6).toFixed(0)} km/h, nearest ${near.toFixed(1)} m`);
  check('…into no parked car and not into each other; no jumps; one parks: into a bay and out again', !hit.length && !jump.length && legs.size === 4, [...new Set(hit.concat(jump))].slice(0, 4).join('; '));
  let touch = 0; D.made({ track: T, cars: [P], player: P });
  P.x = -20; P.z = 1.4; P.h = 0; for (let k = 0; k < 5400; k++) { D.step(1 / 60, P); if (D.parkirisce().some(t => cross(kot(t), { x: P.x, z: P.z, a: 0, l: 4.4, w: 1.8 }))) touch++; }
  const stand = D.parkirisce().filter(t => t.vozi === 'krog' && t.v < 0.05).length, o = [0, 0, 0], q = D.parkirisce()[0];
  check('a player standing in the aisle: they queue behind the car and touch nobody', !touch && stand === 3, `${stand} stand`);
  check('solid like the rest of the traffic', !!D.wall(q.x, q.z, 0, o));
  P = player(500, 0); D.made({ track: T, cars: [P], player: P }); D.step(1 / 60, P); check('off when the player is far along the path', D.parkirisce().length === 0); D.stop();
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
