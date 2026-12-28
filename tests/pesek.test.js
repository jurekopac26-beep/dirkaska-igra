// Loose sand in the new physics (Nastavitve → Fizika vožnje: Nova; Track.sandAt, NVK.sand, NVK.sandK, sandStep and aiControl in core.js), without the
// browser. The user, 27. 12.: on sand a car also drives slower and digs itself in as in reality. Three strengths (NVK.sand 1 mild, 2 middle, 3 strong; 0 off).
// @run 45 s
// @run with ^js/core\.js$
// Checked here:
// - where it is: the gravel traps, the sand of def.sand and the desert beside the circuits are sand (Spa, Bathurst, Sakhir); the firm gravel verge of an open
//   road is not, though it has the same surface code (3), and neither is a makadam road (5)
// - what is not sand drives as before to the bit: the firm gravel, the makadam, the grass and the asphalt with the sand off and at its strongest; the classic
//   physics on the sand itself, too
// - the slowing (an endless flat plane): a light car, an off-roader and a heavy truck speed up slower and top out lower than on the firm gravel, more so at
//   every strength; coasting from 100 km/h on the sand slows by 0.3-0.6 g (0.3 g and more measured in gravel arrester beds, docs/nova-fizika-meritve.md section 13); the
//   brakes stop the car in about the same way as before (their length on loose ground is a question of its own)
// - the digging: full throttle from a standstill digs the wheels in by several cm (deeper at every strength, the heavy truck deepest, the off-roader least) and the
//   body goes down with them; gently the car sinks less and gets away sooner; put elsewhere it stands on top again
// - out again: every vehicle of the game gets out of the hole it dug, held at full throttle, gently and in reverse, at the middle and the strong one, also on Spa's
//   steepest sand (uphill; the tanker with its trailer not in reverse, as before)
// - a car broken to the last (damage 100 %, a boiling engine) gets out as well; with both driven tyres burst in the rain, too, back down Spa's steepest sand
// - two wheels on the sand at 120 km/h: the driver holds the car straight, no slide
// - the computer drivers put on Spa's sand in a race: all of them back on the road by themselves within 25 s, none rescued
//   node tests/pesek.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded, stateLine } = require('./lib/sim.js');

const C = loadCore(), DT = 1 / 120, D = 180 / Math.PI, WAS = C.NVK.sand;
const checks = [];
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const f = (v, d = 1) => Number.isFinite(v) ? v.toFixed(d) : '-';
const NAME = ['off', 'mild', 'middle', 'strong'];
const model = id => C.MODELS.find(m => m.id === id), track = id => new C.Track(C.TRACKS.find(d => d.id === id));
const at = (l, fn) => { const was = C.NVK.sand; C.NVK.sand = l; try { return fn(); } finally { C.NVK.sand = was; } };

// ---- an endless flat plane along x; surf: a code or a function of the point's z; sand: is its code 3 loose ----
const flat = (surf, sand = true) => ({ hasElev: false, def: {}, open: false, surface: q => typeof surf === 'function' ? surf(q.d) : surf, sandAt: () => sand,
  query(x, z, h, o) { return Object.assign(o || {}, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }); } });
const SAND = flat(3), FIRM = flat(3, false);
function car(id, kmh = 0, phys = 'nova') {
  const M = model(id), c = new C.Car(M, { isPlayer: true, phys, assist: 2 }), v = kmh / 3.6;
  c.place(0, 0, 0); c.locked = false; c.q = { i: 0, s: 0, d: 0, tx: 1, tz: 0, nx: 0, nz: 1 }; c.vx = v; c.vz = 0;
  for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  return c;
}
const drive = (c, T, thr, brk = 0, steer = 0) => { c.inSteer = steer; c.inHand = 0; c.inThr = thr; c.inBrk = brk; c.step(DT, T); };
const depth = c => Math.max(...c.nv.sz);
function dig(id, T, thr, secs) { const c = car(id); let d = 0; for (let t = 0; t < secs; t += DT) { drive(c, T, thr); d = Math.max(d, depth(c)); } return { c, d }; }
function reach(id, T, thr, m, max = 40) { const c = car(id); let t = 0; while (c.x < m && t < max) { drive(c, T, thr); t += DT; } return t; }
const top = (id, T) => { const c = car(id, 100); for (let t = 0; t < 60; t += DT) drive(c, T, 1); return c.speed * 3.6; };
function stop(id, T, brk) { const c = car(id, 100); let t = 0; while (c.speed > 0.3 && t < 60) { drive(c, T, 0, brk); t += DT; } return { x: c.x, t }; }

// ---- where the sand is ----
// (spots beside the road where a whole car stands on code 3, loose or not; from the lowest to the steepest rise along the road)
function spots(T, loose, every = 8) {
  const L = [], q = {}, e = {}, is = (x, z, i) => { T.query(x, z, i, q); return T.surface(q, true) === 3 && T.sandAt(q) === loose; };
  for (let i = 0; i < T.N; i += Math.max(1, Math.round(every / T.ds))) for (const sg of [-1, 1]) for (let o = 3; o < 30; o += 3) {
    const nx = T.nx[i], nz = T.nz[i], d = sg * (T.w + o), x = T.px[i] + nx * d, z = T.pz[i] + nz * d;
    if (![[0, 0], [3, 0], [-3, 0], [0, 1.5], [0, -1.5], [6, 0], [-6, 0]].every(([a, b]) => is(x + nz * a + nx * b, z - nx * a + nz * b, i))) continue;
    T.query(x, z, i, q); L.push({ x, z, i, h: Math.atan2(q.tz, q.tx), g: T.hasElev ? T.elevAt(q.s, e).grade : 0 }); break;
  }
  return L.sort((a, b) => a.g - b.g);
}
const SPA = track('spa'), spaSand = spots(SPA, true);
{
  const n = { spa: spaSand.length, bathurst: spots(track('bathurst'), true).length, sakhir: spots(track('sakhir'), true, 40).length };
  ok('sand: Spa\'s gravel traps, Bathurst\'s sand, Sakhir\'s desert', n.spa > 100 && n.bathurst > 30 && n.sakhir > 100, JSON.stringify(n));
  const m = {}; for (const id of ['santoantao', 'izoard']) { const T = track(id); m[id] = [spots(T, false, 60).length, spots(T, true, 60).length]; }
  ok('not sand: the firm gravel verges of open roads (the same code)', Object.values(m).every(([firm, loose]) => firm > 20 && loose === 0), JSON.stringify(m));
}

// ---- what is not sand: to the bit as without it; the classic physics as well ----
{
  const run = (T, phys) => { const out = []; for (const id of ['kaze', 'truck', 'cisterna']) { const c = car(id, 0, phys);
    for (let k = 0; k < 9 * 120; k++) { const t = k * DT; drive(c, T, t < 5 ? 1 : 0.2, t > 7.5 ? 1 : 0, t > 5 && t < 7.5 ? 0.6 : 0); if (k % 60 === 0) out.push(stateLine(c)); } out.push(stateLine(c)); } return out.join('|'); };
  for (const [nm, T, phys] of [['the firm gravel', FIRM, 'nova'], ['the makadam', flat(5), 'nova'], ['the grass', flat(2), 'nova'], ['the asphalt', flat(0), 'nova'], ['the classic physics on the sand', SAND, 'cs']])
    ok(`${nm}: the same to the bit with the sand off and at its strongest`, at(0, () => run(T, phys)) === at(3, () => run(T, phys)));
  ok('(and on the sand it is not the same)', at(0, () => run(SAND, 'nova')) !== at(3, () => run(SAND, 'nova')));
}

// ---- slower, deeper; three strengths ----
{
  const rows = {}, IDS = ['kaze', 'truck', 'titan'];
  for (const id of IDS) rows[id] = [0, 1, 2, 3].map(l => at(l, () => ({ t: reach(id, SAND, 1, 10), top: top(id, SAND), d: dig(id, SAND, 1, 3).d * 100 })));
  for (const id of IDS) { const R = rows[id], s = (k, d) => R.map(r => f(r[k], d)).join(' > ').replace(/ > /g, ' / ');
    ok(`${id}: slower away, a lower top speed and a deeper hole at every strength (off / mild / middle / strong)`, [1, 2, 3].every(l => R[l].t > R[l - 1].t && R[l].top < R[l - 1].top && R[l].d > R[l - 1].d),
      `10 m in ${s('t')} s, top ${s('top', 0)} km/h, ${s('d')} cm`); }
  const m = l => IDS.map(id => rows[id][l]);
  const [k, o, h] = m(2);
  ok('the middle one: a light car tops out at 0.5-0.75 of its speed on the firm gravel, a heavy truck under half, an off-roader over 0.8', k.top / rows.kaze[0].top > 0.5 && k.top / rows.kaze[0].top < 0.75 && h.top / rows.titan[0].top < 0.5 && o.top / rows.truck[0].top > 0.8,
    [k.top / rows.kaze[0].top, h.top / rows.titan[0].top, o.top / rows.truck[0].top].map(v => f(v, 2)).join(' '));
  for (const l of [1, 2, 3]) { const [a, b, c] = m(l); ok(`${NAME[l]}: the heavy truck digs in deepest, the off-roader least`, c.d > a.d * 1.15 && b.d < a.d * 0.6, `${f(c.d)} > ${f(a.d)} > ${f(b.d)} cm`); }
  ok('the middle one: a light car digs in 6-12 cm in 3 s of full throttle', k.d > 6 && k.d < 12, f(k.d) + ' cm');
  const c = at(2, () => dig('kaze', SAND, 1, 3).c), a = at(0, () => dig('kaze', SAND, 1, 3).c), low = (a.nvY - c.nvY) * 100;
  ok('the body goes down with its wheels', low > 4 && low < depth(c) * 100 + 1, `${f(low)} cm lower, the deepest wheel ${f(depth(c) * 100)} cm`);
  c.place(0, 0, 0); ok('put elsewhere it stands on top again', depth(c) === 0);
  at(2, () => { const fast = car('kaze', 90); for (let t = 0; t < 2; t += DT) drive(fast, SAND, 0.6); const d = depth(fast) * 100; ok('driving on, the wheels sink in less than when digging', d > 1 && d < k.d * 0.6, f(d) + ' cm at ' + f(fast.speed * 3.6, 0) + ' km/h'); });
  const gentle = at(2, () => ({ t: reach('kaze', SAND, 0.3, 10), d: dig('kaze', SAND, 0.3, 3).d * 100 }));
  ok('gently the car sinks in less and gets away sooner than at full throttle', gentle.d < k.d * 0.6 && gentle.t < k.t * 0.8, `${f(gentle.d)} / ${f(k.d)} cm, 10 m in ${f(gentle.t)} / ${f(k.t)} s`);
  // (the mean over the way, v² / 2s, as the length of an arrester bed is worked out)
  const roll = [0, 1, 2, 3].map(l => at(l, () => stop('kaze', SAND, 0))), g = roll.map(r => (100 / 3.6) ** 2 / 2 / r.x / 9.81);
  ok('coasting from 100 km/h on the sand slows by 0.3-0.6 g, more at every strength', g[1] > 0.27 && g[3] < 0.6 && g[2] > 0.3 && g[1] < g[2] && g[2] < g[3] && g[0] < g[1], g.map(v => f(v, 2)).join(' / ') + ' g; ' + roll.map(r => f(r.x, 0)).join(' / ') + ' m');
  const brk = [0, 1, 2, 3].map(l => at(l, () => stop('kaze', SAND, 1).x));
  ok('the brakes: 100-0 km/h on the sand within 8 % of the way without it', brk.every(v => Math.abs(v / brk[0] - 1) < 0.08), brk.map(v => f(v)).join(' / ') + ' m');
}

// ---- out of the hole: every vehicle, from the hole it dug in 2.5 s ----
// (T, p: a real spot, the nose uphill; else the plane; hurt: what is broken on it, set before every step)
function out(id, go, back, T, p, hurt) {
  let c; if (T) { const M = model(id), h = p.h + (p.g < 0 ? Math.PI : 0); c = new C.Car(M, { isPlayer: true, phys: 'nova', assist: 2 }); c.place(p.x, p.z, h); c.q = T.query(p.x, p.z, p.i, c.q); c.locked = false; c.y = c.py = T.hasElev ? T.yAt(c.q) : 0; } else c = car(id);
  const G = T || SAND, h = c.h, st = (thr, brk) => { if (hurt) hurt(c); drive(c, G, thr, brk); }; for (let t = 0; t < 2.5; t += DT) st(1);
  const x = c.x, z = c.z; let t = 0; while (t < 30) { const u = go(t); st(u[0], u[1]); t += DT; if (((c.x - x) * Math.cos(h) + (c.z - z) * Math.sin(h)) * (back ? -1 : 1) > 4) return t; }
  return Infinity;
}
const WAYS = [['full throttle', () => [1, 0]], ['gently', () => [0.3, 0]], ['in reverse', () => [0, 1], true]];
for (const l of [1, 2, 3]) at(l, () => {
  for (const [nm, go, back] of WAYS) { let worst = 0, who = '', bad = []; for (const M of C.MODELS) { const t = out(M.id, go, back); if (t > worst) { worst = t; who = M.id; } if (!(t < 20)) bad.push(M.id); }
    ok(`${NAME[l]}: all ${C.MODELS.length} vehicles out of their hole ${nm} (4 m within 20 s)`, !bad.length, bad.length ? bad.join(' ') : `the slowest ${who} ${f(worst)} s`); }
});
{
  const lo = spaSand[0], hi = spaSand[spaSand.length - 1], p = hi.g > -lo.g ? hi : lo, IDS = ['kaze', 'perun', 'kolibri', 'miska', 'mravlja', 'formula', 'truck', 'kamen', 'titan', 'predsednik', 'cisterna'];
  for (const l of [1, 2, 3]) at(l, () => { const R = [], bad = [];
    for (const [nm, go, back] of WAYS) for (const id of IDS) { if (back && id === 'cisterna') continue; const t = out(id, go, back, SPA, p); R.push(t); if (!(t < 25)) bad.push(id + ' ' + nm); }
    // (reversing, the nose down the slope: the car has to back up it)
    for (const id of IDS) { if (id === 'cisterna') continue; const t = out(id, WAYS[2][1], true, SPA, { x: p.x, z: p.z, i: p.i, h: p.h + Math.PI, g: p.g }); R.push(t); if (!(t < 25)) bad.push(id + ' back up the slope'); }
    ok(`${NAME[l]}: out of the hole on Spa's steepest sand (${f(Math.abs(p.g) * 100, 0)} %), uphill too`, !bad.length, bad.length ? bad.join(', ') : `${R.length} ways, the slowest ${f(Math.max(...R))} s`); });
}
{
  // (broken as badly as it goes: damage 100 %, the engine without its water and boiling, ~0.4 of its power left)
  const hurt = c => { c.dmgMode = 2; c.dmg = 1; c.flt = { pw: -1, pk: 0, brT: 20, enT: 140, brH: false, enH: true, ev: '' }; c.eng = { h: 1, t: 0, dead: false, hot: true, ev: '', f0: 0 }; };
  const all = (ways, T, p, how) => { let worst = 0, who = ''; const bad = [];
    for (const l of [1, 2, 3]) at(l, () => { for (const [nm, go, back] of ways) for (const M of C.MODELS) { const t = out(M.id, go, back, T, p, how); if (t > worst) { worst = t; who = `${M.id}, ${NAME[l]}`; } if (!(t < 20)) bad.push(`${M.id} ${NAME[l]} ${nm}`); } });
    return [!bad.length, bad.length ? bad.slice(0, 12).join(', ') : `the slowest ${who} ${f(worst)} s`]; };
  ok(`broken (damage 100 %, a boiling engine): all ${C.MODELS.length} vehicles out of their hole at every strength`, ...all(WAYS, null, null, hurt));
  // (on top of it the rain and both driven tyres of an axle burst: up Spa's steepest sand not all of them have the pull, down it in reverse all do. The brake let go and
  // pressed again: a car rolling back in a forward gear stops on the brake first, revNo)
  const lo = spaSand[0], hi = spaSand[spaSand.length - 1], p = hi.g > -lo.g ? hi : lo;
  ok(`and with both driven tyres burst in the rain, back down Spa's steepest sand`, ...all([['in reverse', t => [0, t > 1 && t < 1.1 ? 0 : 1], true]], SPA, p, c => { hurt(c); c.wet = 0.6; c.flat = c.m.drive === 'FF' ? 3 : 12; }));
}

// ---- two wheels on the sand at 120 km/h, the driver holding the line ----
{
  const half = flat(d => d > 0 ? 3 : 0), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const run = (id, thr, brk) => { const c = car(id, 120), r = { h: 0, sl: 0, z: 0 };
    for (let t = 0; t < 4 && c.speed > 5; t += DT) { const h = wrap(c.h), e = 0.12 * c.z + 1.6 * h + 0.25 * c.vz / Math.max(5, c.speed); drive(c, half, thr, brk, t < 0.4 ? 0 : Math.max(-1, Math.min(1, -2.2 * e)));
      r.h = Math.max(r.h, Math.abs(wrap(c.h)) * D); r.sl = Math.max(r.sl, Math.abs(wrap(Math.atan2(c.vz, c.vx) - c.h)) * D); r.z = Math.max(r.z, Math.abs(c.z)); } return r; };
  const bad = []; let h = 0, z = 0;
  for (const id of ['kaze', 'perun', 'kolibri', 'formula', 'truck', 'titan', 'mravlja', 'cisterna']) for (const [thr, brk] of [[0.6, 0], [0, 0], [0, 1]]) { const a = at(0, () => run(id, thr, brk)), b = at(3, () => run(id, thr, brk)); h = Math.max(h, b.h); z = Math.max(z, b.z);
    if (b.h > 6 || b.sl > 5 || b.z > 1.8 * a.z + 1) bad.push(`${id} ${thr}/${brk}: ${f(b.h)}° ${f(b.sl)}° ${f(b.z)} m`); }
  ok('the strong one: two wheels on the sand at 120 km/h, throttle, coasting and brakes: held straight, no slide', !bad.length, bad.length ? bad.join(', ') : `at most ${f(h)}° and ${f(z)} m off the line`);
}

// ---- the computer drivers, put on Spa's sand in a race: standing and at 12 m/s, across and along ----
for (const l of [1, 2, 3]) at(l, () => {
  const V = l === 2 ? 0 : 12, orig = Math.random; Math.random = seeded(100); const rnd = seeded(7 + V);
  const r = new C.Race(SPA, { numAI: 11, playerGrid: 12, playerModel: model('kaze'), rain: 0, assist: 2, seed: 5, difficulty: 1, damage: 0, laps: 2, phys: 'nova' }); r.start();
  let nr = 0, t = 0; const rs = r.rescue.bind(r), left = new Map(), T1 = []; r.rescue = (c, ...a) => { if (left.has(c)) nr++; return rs(c, ...a); };
  while (r.player.locked || t < 1) { C.aiControl(r.player, r, DT); r.step(DT); t += DT; if (t > 30) break; }
  const used = []; for (const c of r.cars) { if (c.isPlayer) continue; let p; do p = spaSand[Math.floor(rnd() * spaSand.length)]; while (used.some(u => Math.hypot(u.x - p.x, u.z - p.z) < 14)); used.push(p);
    const h = p.h + (rnd() - 0.5) * 1.6; c.place(p.x, p.z, h); c.q = SPA.query(p.x, p.z, p.i, c.q); c.locked = false; c.y = c.py = SPA.yAt(c.q); c.vx = Math.cos(h) * V; c.vz = Math.sin(h) * V; left.set(c, 1); }
  const n = left.size; for (t = 0; left.size && t < 25; t += DT) { C.aiControl(r.player, r, DT); r.step(DT); for (const c of [...left.keys()]) if (Math.abs(c.q.d) < SPA.w - 0.5 && c.speed > 5) { left.delete(c); T1.push(t); } }
  Math.random = orig;
  ok(`${NAME[l]}: ${n} computer drivers put on Spa's sand (${V ? V + ' m/s' : 'standing'}) all back on the road by themselves within 25 s`, n === 11 && !left.size && !nr, `the slowest ${f(Math.max(0, ...T1))} s, ${left.size} still off, ${nr} rescued`);
});

let bad = 0;
console.log(`== pesek (Nova), default ${NAME[WAS]}`);
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
