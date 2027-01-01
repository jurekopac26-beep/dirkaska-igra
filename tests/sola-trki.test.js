// Šola vožnje · trki (P28), no browser, on the hidden track 'sola' with the parts that index.html loads:
//   · a car driven nose to nose, exactly in line, into a standing box of its own width (the town's parked cars are as wide as 'kaze':
//     its front corners come along the planes of the box's sides) stops at the box's face at every speed up to 100 m/s, in the first
//     step no deeper than the slip of that step (0.08 m + 0.4 of the step's way), as tests/sola-telesa-svet.test.js has it for every shot.
//   · the school's own car is damaged as a race's (P28): dented by the damage set, a drive with no knock the same bit for bit, a wheel off
//     under the wheel rule or Odstopi ends the drive not passed, the next drive's car is whole.
//   node tests/sola-trki.test.js
// @run with ^js/sola(\.js$|/(parkirani|telesa|vozila|svet-parkirisce|mesto|skoda|izid|do-cilja|vodenje)\.js$)|^js/tracks/sola\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');
const { DT, seeded, makeRace } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
const f2 = (v) => (+v).toFixed(2), f3 = (v) => (+v).toFixed(3);

const C = loadCore();
global.SOLA_DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')(); global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = global.Sola = require(path.join(ROOT, 'js', 'sola.js'));
for (const m of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*\bsrc="(js\/sola\/[^"?]+\.js)/g)) require(path.join(ROOT, m[1]));
S.ctx.parts.vozila.nastavi({ promet: false });
const B = global.SolaTelesa, PA = global.SolaParkirani, LOT = S.ctx.parts['svet-parkirisce'], BIG = ['bus', 'gasilsko', 'cisterna', 'zrcalni'], OWN = ['bus', 'gasilsko'];
const isWorld = (p) => Array.isArray(p.bodies) || ['wall', 'surf', 'ground', 'bank'].some(k => typeof p[k] === 'function');
const ALLPARTS = S.parts.slice();
function parts(keep) { S.parts.length = 0; for (const p of ALLPARTS) if (isWorld(p) || keep.includes(p)) S.parts.push(p); }
parts([]);
S.init({ start() {}, act() {}, msg() {} });
S.go(PROGA);
let K = 0;
function drive(model, extra) {
  const race = makeRace(C, 'sola', () => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === model), assist: 0, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }, S.opts(), extra || {}));
  S.made(race); S.begin(race); K = 0; return race;
}
const stepS = (r, thr, brk, steer) => { step(r, thr, brk, steer); S.step(DT, r.player); };   // (with the school's own step: the lot's knocked cars)
const step = (r, thr, brk, steer) => { const P = r.player; Math.random = seeded(1000 + (K++)); P.inThr = thr; P.inBrk = brk; P.inSteer = steer || 0; P.inHand = 0; r.step(DT); };
// how deep the car's box is in a body (a round one: its centre against the box; a box: the separating axes; below zero: the gap)
function carGap(c, b) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2, dx = b.x - c.x, dz = b.z - c.z, ca = Math.cos(b.a || 0), sa = Math.sin(b.a || 0); let m = Infinity;
  if (b.r != null) { const qu = Math.abs(dx * ch + dz * sh) - hl, qv = Math.abs(-dx * sh + dz * ch) - hw; return qu <= 0 && qv <= 0 ? b.r + Math.min(-qu, -qv) : b.r - Math.hypot(Math.max(qu, 0), Math.max(qv, 0)); }
  for (const [ax, az] of [[ch, sh], [-sh, ch], [ca, sa], [-sa, ca]]) {
    const ra = hl * Math.abs(ch * ax + sh * az) + hw * Math.abs(-sh * ax + ch * az), rb = b.hx * Math.abs(ca * ax + sa * az) + b.hz * Math.abs(-sa * ax + ca * az);
    const o = ra + rb - Math.abs(dx * ax + dz * az); if (o < m) m = o;
  }
  return m;
}

// ---- 1. nose to nose, in line, into a box of the car's own width ----------------------------------------------------------------------
{ const r = drive('kaze'), P = r.player, hw = P.m.wid / 2, hl = P.m.len / 2;
  const same = S.ctx.parts.mesto.bodies.filter(b => b.r == null && Math.abs(b.hz - hw) < 1e-9 && b.hx > 1.5 && b.hx < 3 && B.at(b.x, b.z, 0) === b);   // (those in the grid: the ones beyond the map's rim are no bodies)
  const old = same.find(b => Math.hypot(b.x - 520.57, b.z - 182.90) < 0.02);
  check('the town has parked cars exactly as wide as the car, the one at (520.57, 182.90) among them', same.length >= 10 && !!old, same.length + ' boxes, half width ' + f3(hw));
  let worst = 0, at = '', through = 0, shots = 0, missed = 0;
  const shoot = (b, end, v, ph) => {   // (`ph`: how far before the face the car starts, in steps' ways: the step that reaches the box ends anywhere in it)
    const dir = b.a + (end > 0 ? Math.PI : 0), back = b.hx + hl + 0.11 + v * DT * (1 + ph), x = b.x - Math.cos(dir) * back, z = b.z - Math.sin(dir) * back;
    const F = r.track.free, rim = B.rim() + 3; if (x < F[0] + rim || x > F[1] - rim || z < F[2] + rim || z > F[3] - rim) return null;
    for (const q of B.near(x, z, 12)) if (q !== b && carGap({ x, z, h: dir, m: P.m }, q) > -0.1) return null;
    P.dist = -3; P.lap = 0; P.cp = 0; P.splits.length = 0; P.place(x, z, dir); P.vx = Math.cos(dir) * v; P.vz = Math.sin(dir) * v; P.w = 0; P.steer = 0; P.hitWall = 0;
    let deep = -9, hit = 0; for (let i = 0; i < 6; i++) { step(r, 0, 0, 0); deep = Math.max(deep, carGap(P, b)); hit = Math.max(hit, P.hitWall); }
    const past = (P.x - b.x) * Math.cos(dir) + (P.z - b.z) * Math.sin(dir) > 0;
    return { deep, hit, past };
  };
  for (const b of same) for (const end of [1, -1]) for (const v of [10, 30, 60, 100]) for (let k = 0; k < 8; k++) {
    const q = shoot(b, end, v, k / 8); if (!q) { missed++; continue; } shots++;
    const over = q.deep - (0.08 + 0.4 * v * DT); if (over > worst) { worst = over; at = `${f2(b.x)}, ${f2(b.z)} at ${v} m/s: ${f3(q.deep)} m deep`; }
    if (q.past || !(q.hit > 0)) through++;
  }
  check('in line at 10 to 100 m/s: stopped at the face, never deeper than the slip of one step', shots >= 300 && worst <= 0 && through === 0, `${shots} shots (${missed} with no room to start), ${through} through or not felt` + (at ? '; ' + at : ''));
  // (the shot of tests/sola-telesa-svet.test.js: from 4.5 m before the box's middle)
  const q = shoot(old, 1, 100, (4.5 - old.hx - hl - 0.11) / (100 * DT) - 1);
  check('the old shot (100 m/s at the car at 520.57, 182.90, from 4.5 m): under 0.41 m', !!q && q.deep < 0.08 + 0.4 * 100 * DT && q.hit > 50, q ? `${f3(q.deep)} m deep, the knock ${f2(q.hit)} m/s` : 'no room');
}

// ---- 2. the lot's bus, fire engine and the two with a semi-trailer: moved by the knock, a little, as heavy as they are ----------------
{ parts([PA]);
  const r0 = drive('kaze'), L = LOT.layout(r0.track), nAll = L.cars.length + L.trucks.length, veh = new Set(LOT.bodies.slice(0, nAll));
  stepS(r0, 0, 0); const cnt = PA.count();
  check('every vehicle of the lot can be knocked, the four long ones too', cnt.list === nAll && cnt.hit === 0 && BIG.every(id => L.trucks.some(t => t.id === id)), JSON.stringify(cnt) + ' of ' + nAll);
  const statics = B.list().filter(b => !veh.has(b) && Math.hypot(b.x - 140, b.z) < 90), fence = LOT.LOT.x1 + 1;
  const kg = {}, calls = { n: 0, hit: 0 }, cc = C.carCollide;
  C.carCollide = function (a, b) { const big = b.id >= 300 && b.m.mass >= 12000, v0 = big ? Math.hypot(b.vx, b.vz) : 0, k = cc.call(this, a, b); if (big) { calls.n++; if (Math.hypot(b.vx, b.vz) > v0 + 0.05) calls.hit++; } return k; };
  // `model` at v into the vehicle's nose (they stand with the nose to the west): straight on, or across its front corner (`turn`, rad)
  function ram(model, id, v, turn) {
    const r = drive(model), P = r.player, t = L.trucks.find(q => q.id === id), hl = P.m.len / 2, h = turn || 0, ax = t.x - t.len / 2, az = t.z + (turn ? -Math.sign(turn) * (t.w / 2 - 0.5) : 0);
    const d = hl + 0.6 + v * DT * 3, x = ax - Math.cos(h) * d, z = az - Math.sin(h) * d;
    P.dist = -3; P.lap = 0; P.cp = 0; P.splits.length = 0; P.place(x, z, h); P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.steer = 0; P.hitWall = P.hitCar = 0;
    const o = { id, v, far: 0, turn: 0, peak: 0, lift: 0, deep: -9, east: -9, t: 0, hit: 0, others: 0, body: false, still: false, pen: -9 };
    let br = 0;
    for (; o.t < 10 / DT; o.t++) {
      if (o.peak > 0 && !br) br = 1; if (br === 1 && Math.hypot(P.vx, P.vz) < 0.5) br = 2;   // (the brake let go at a standstill: held on it is the reverse gear)
      stepS(r, 0, br === 1 ? 1 : 0); o.peak = Math.max(o.peak, P.hitCar || 0);
      for (const q of PA.knocked()) {
        const c = q.car; if (q.id === id) kg[id] = c.m.mass;
        o.lift = Math.max(o.lift, Math.abs(c.y - (P.roadY || 0)), Math.abs(c.vy || 0), Math.abs(c.airT || 0));
        if (!q.big) continue;
        const ch = Math.abs(Math.cos(c.h)), sh = Math.abs(Math.sin(c.h)); o.east = Math.max(o.east, c.x + ch * c.m.len / 2 + sh * c.m.wid / 2 - fence);
        for (const b of statics) { if (Math.abs(b.x - c.x) + Math.abs(b.z - c.z) > 40) continue; const g = carGap(c, b); if (g > o.deep) o.deep = g; }
      }
      if (o.t * DT > 1.5 && o.peak > 0 && br === 2 && !PA.knocked().some(k => k.car.vx || k.car.vz || k.car.w)) break;
    }
    P.place(x - 60, z, 0); P.vx = P.vz = P.w = 0; for (let i = 0; i < 1.5 / DT; i++) stepS(r, 0, 0);   // (the car gone from beside them: they are the lot's bodies again)
    const H = PA.knocked(), q = H.find(k => k.id === id);
    if (q) { const c = q.car; o.hit = 1; o.far = Math.hypot(c.x - q.x0, c.z - q.z0); o.turn = Math.abs(c.h - q.a0); o.dents = c.dents.length; o.dmg = c.dmg;
      const b = B.at(c.x, c.z, 0); o.body = !q.on && !!b && Math.abs(b.hx - t.len / 2) < 1e-9 && Math.abs(b.hz - t.w / 2) < 1e-9; o.still = !c.vx && !c.vz && !c.w;
      for (const k of H) if (k !== q && !k.on) o.pen = Math.max(o.pen, carGap(c, { x: k.car.x, z: k.car.z, hx: k.car.m.len / 2, hz: k.car.m.wid / 2, a: k.car.h })); }
    // (what is drawn of it: the lot's own mesh with the damage on; the bus's and the fire engine's are built without the renderer)
    if (q && OWN.includes(id)) { const s = PA.shape(q.i), c = q.car; o.look = { n0: s.n0, n: s.P.length / 3, tris: s.I.length / 3, bent: s.bent, dark: s.dark, deep: s.deep, out: c.lightOut.join('') + ' ' + c.winOut.join(''), some: c.lightOut.some(Boolean) || c.winOut.some(Boolean),
      fin: s.P.every(Number.isFinite) && s.N.every(Number.isFinite) && s.C.every(v => v >= 0 && v <= 1) && s.I.every(i => i < s.P.length / 3) }; }
    o.others = H.length - o.hit; o.pdmg = P.dmg; return o;
  }
  const row = (a) => a.map(o => `${o.id} ${f3(o.far)} m`).join(', ');
  // a car at 54 km/h and at 144 km/h into the nose: each moves, by its weight, less than a lorry of the lot (titan, 5.3 t)
  for (const v of [15, 40]) {
    const a = BIG.concat('titan').map(id => ram('kaze', id, v, 0)), order = a.slice().sort((x, y) => kg[y.id] - kg[x.id]);
    check(`a car at ${v} m/s into the nose: all four move and are dented, the heavier the less`, a.every(o => o.hit && o.far > 0.01 && o.dents > 0 && o.peak > 0) && order.every((o, i) => !i || o.far > order[i - 1].far) && a.slice(0, 4).every(o => o.far < (v > 20 ? 1.5 : 0.25)),
      row(order) + '; ' + order.map(o => (kg[o.id] / 1000) + ' t').join(', '));
    check(`a car at ${v} m/s: none lifted off the ground, none turned round, at rest a solid body again where it stands`, a.every(o => o.lift === 0 && o.turn < 0.2 && o.body && o.still), a.map(o => `${o.id} ${f2(o.turn * 180 / Math.PI)}°`).join(', '));
  }
  // the damage is seen, not the move alone (the user, 1. 1.): the knock's dents pressed into the sheet cut finer there, its broken panes and lamps dark
  { const a = []; for (const id of OWN) for (const v of [15, 40]) a.push(ram('kaze', id, v, 0));
    const whole = OWN.map(id => global.SolaVozila.geo(id));
    check('the bus and the fire engine knocked: the race\'s damage on the mesh (dents pressed in 3 to 55 cm, the sheet cut finer there, panes or lamps out)', a.every(o => o.look && o.look.fin && o.look.n > o.look.n0 + 40 && o.look.bent > 40 && o.look.deep > 0.03 && o.look.deep < 0.55 && o.look.tris < 60000 && (!o.look.some || o.look.dark > 0)) && a.some(o => o.look.dark > 0),
      a.map(o => `${o.id} ${o.v} m/s: ${o.look.bent} points bent to ${f3(o.look.deep)} m, ${o.look.dark} dark (${o.look.out}), ${o.look.n0} -> ${o.look.n} points`).join('; '));
    const r = drive('kaze'); stepS(r, 0, 0);
    check('a new drive: every vehicle of the lot whole again, the whole mesh as it was', PA.knocked().length === 0 && PA.count().hit === 0 && PA.shape(0) === null && OWN.every((id, k) => global.SolaVozila.geo(id) === whole[k] && whole[k].n === a[k * 2].look.n0), JSON.stringify(PA.count()));
  }
  // a 7 t lorry at 144 km/h, straight on and across a front corner: pushed to the fence behind it and no farther, in no house, lamp or fence
  const hard = []; for (const id of BIG) for (const turn of [0, 0.5, -0.5]) hard.push(ram('kamen', id, 40, turn));
  const slip = 0.08 + 0.4 * 16 * DT;   // (as a car's own first step into a body: none of them is faster than 16 m/s after the knock)
  check('a lorry at 40 m/s: all four move, farther than by the car, none flies (under 8 m)', hard.every(o => o.hit && o.far > 0.3 && o.far < 8), row(hard));
  check('a lorry at 40 m/s: none through the fence behind it, none into a house, a lamp or the fence deeper than a step\'s slip', hard.every(o => o.east <= slip && o.deep <= slip), 'past the fence at most ' + f3(Math.max(...hard.map(o => o.east))) + ' m, in a body at most ' + f3(Math.max(...hard.map(o => o.deep))) + ' m');
  check('a lorry at 40 m/s: on the ground all the way, at rest a solid body again, in no other vehicle', hard.every(o => o.lift === 0 && o.body && o.still && o.pen < 0.12), 'in another vehicle at most ' + f3(Math.max(...hard.map(o => o.pen))) + ' m; others moved ' + hard.map(o => o.others).join(' '));
  C.carCollide = cc;
  check('the knock is the race\'s own (Core.carCollide) for them too', calls.hit >= 20, calls.hit + ' knocks in ' + calls.n + ' calls');
}

// ---- 3. the school's own car is damaged as a race's, for this drive alone -------------------------------------------------------------
// (the game's own part, what is kept and what the garage shows: tests/browser/sola-skoda.test.mjs)
{ const IZ = S.ctx.parts.izid, DC = S.ctx.parts['do-cilja'], VO = S.ctx.parts.vodenje;
  parts([IZ, DC, VO].filter(Boolean));
  const box = (r) => S.ctx.parts.mesto.bodies.find(b => b.r == null && Math.hypot(b.x - 520.57, b.z - 182.90) < 0.02);
  const shot = (r, v) => { const P = r.player, b = box(r), dir = b.a + Math.PI, back = b.hx + P.m.len / 2 + 0.5;   // (nose on into the parked car's end, from half a metre)
    P.place(b.x - Math.cos(dir) * back, b.z - Math.sin(dir) * back, dir); P.vx = Math.cos(dir) * v; P.vz = Math.sin(dir) * v; P.w = 0; P.steer = 0;
    for (let i = 0; i < 0.5 / DT; i++) stepS(r, 0, 0, 0); };
  // (a) one knock at 15 m/s: nothing with the damage off (as the school was), dented with Samo videz and Vklop, the driving touched by Vklop alone
  const one = {}; for (const d of [0, 1, 2]) { const r = drive('levs', { damage: d }), P = r.player; shot(r, 15); one[d] = { dmg: P.dmg, dents: P.dents.length, dz: Math.max(...P.dz), pw: P.wreck ? 1 : 0 }; }
  check('a knock at 15 m/s: the school\'s car is whole with the damage off, dented with Samo videz and with Vklop', one[0].dmg === 0 && one[0].dents === 0 && one[1].dents > 0 && one[2].dents > 0 && one[2].dmg > 0.02,
    'damage ' + [0, 1, 2].map(d => d + ': ' + f3(one[d].dmg) + ', ' + one[d].dents + ' dents').join('; '));
  // (b) a drive with no knock is the same drive, bit for bit, whatever the damage says (the grade and the school's rules by the driving alone)
  const clean = (d, wr) => { const r = drive('levs', Object.assign({ damage: d }, wr ? { wheelRule: ['levs'] } : {})), P = r.player, out = []; let hit = 0;
    for (let i = 0; i < 12 / DT; i++) { const t = i * DT; stepS(r, t < 1.5 ? 0.5 : 0, t > 3 && P.speed > 1 ? 0.4 : 0, Math.sin(t * 1.3) * 0.06); hit = Math.max(hit, P.hitWall || 0, P.hitCar || 0); if (i % 40 === 0) out.push(P.x, P.z, P.h, P.speed); }
    return { key: out.join(','), hit, dmg: P.dmg, way: Math.hypot(P.x - out[0], P.z - out[1]) }; };
  const c0 = clean(0), c1 = clean(1), c2 = clean(2, true);
  check('12 s driven with no knock: the same drive bit for bit with the damage off, Samo videz and Vklop with the wheel rule', c0.hit === 0 && c0.way > 20 && c0.key === c1.key && c0.key === c2.key && c1.dmg === 0 && c2.dmg === 0, f2(c0.way) + ' m, knocks ' + c0.hit);
  // (c) Vklop and the wheel rule, as a race has them: knocked till a wheel is off, the car stops and is out; the school's drive is over at
  //     once and not passed, though the plain school (do-cilja) passes every drive that ends
  { const r = drive('levs', { damage: 2, wheelRule: ['levs'] }), P = r.player; let k = 0, over0 = S.over();
    const res0 = IZ.result(S.ctx);
    while (k < 40 && !(P.wreck && P.wreck.rule && P.wreck.rule.over)) { shot(r, 28); k++; for (let i = 0; i < 4 / DT && P.wreck && P.wreck.nL && !P.wreck.rule.over; i++) stepS(r, 0, 0, 0); }
    const out = !!(P.wreck && P.wreck.rule && P.wreck.rule.over), res = IZ.result(S.ctx), why = IZ.over(S.ctx), end = S.over();
    check('a whole car: the drive goes on, the result as ever', over0 === false && res0.out === false && res0.grade === (S.preprosto ? 2 : res0.grade), 'grade ' + res0.grade);
    check('a wheel knocked off (Vklop, the wheel rule): the car is out, the drive over and the school not passed', out && r.isOut(P) && why === true && end === true && res.out === true && res.grade === 1,
      k + ' knocks, damage ' + f2(P.dmg) + ', wheels off ' + (P.wreck ? P.wreck.nL : 0) + ', grade ' + res.grade);
    // (d) the next drive: a new car, whole, and the drive on again
    const r2 = drive('levs', { damage: 2, wheelRule: ['levs'] }), P2 = r2.player;
    check('the next drive: the car whole again', P2 !== P && P2.dmg === 0 && P2.dents.length === 0 && !(P2.wreck && (P2.wreck.nL || P2.wreck.dnf)) && IZ.result(S.ctx).out === false && S.over() === false);
    // (e) retired (Odstopi): the same end
    r2.retire(P2); const res2 = IZ.result(S.ctx);
    check('retired (Odstopi): the drive over, not passed', S.over() === true && res2.out === true && res2.grade === 1); }
  // (f) Samo videz: dented as much as it may be, the car never out and the wheel rule not on (as a race without the tyre rule)
  { const r = drive('levs', { damage: 1, wheelRule: ['levs'] }), P = r.player; for (let k = 0; k < 12; k++) shot(r, 28);
    check('Samo videz: dented, never out', P.dents.length > 0 && !r.isOut(P) && IZ.over(S.ctx) === false && !(P.wreck && P.wreck.rule), P.dents.length + ' dents, damage ' + f2(P.dmg)); }
  parts([]);
}

console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} ok`);
process.exit(bad ? 1 : 0);
