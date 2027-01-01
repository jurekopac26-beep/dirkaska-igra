// Nobody on foot is ever run over (Traffic._dodge in js/core.js; the user, 1. 1. 2027: they always get out of the car's way): the player's car, a
// rival's, a vehicle of the traffic and one knocked loose, at 60-300 km/h, straight at them, across the lane, sliding sideways, by a barrier,
// at a child, a group, someone crossing; then 20 s of races among 160 people. Nobody in an outline at the end of a step, nobody 'hit' or
// 'dead', no blood, no 'ped' event, no penalty, not a digit of the car's speed; and they run, they do not jump
//   node tests/promet-pesci.test.js
// @run 60 s
// @run with ^js\/(core|promet-voznja)\.js$
'use strict';
const C = require('./lib/core.js').loadCore(), DT = 1 / 120;
let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${info ? ': ' + info : ''}`); };
const seeded = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const orig = Math.random, tracks = {}, track = (id) => tracks[id] || (tracks[id] = new C.Track(C.TRACKS.find(d => d.id === id)));
const inside = (p, o, len, wid) => { const rx = p.x - o.x, rz = p.z - o.z, ch = Math.cos(o.h), sh = Math.sin(o.h); return Math.abs(rx * ch + rz * sh) < len / 2 && Math.abs(-rx * sh + rz * ch) < wid / 2; };
const FREE = (p) => p.off || p.kind === 3;   // (kind 3: a cyclist or a motorcyclist off the machine, not someone on foot)
// everyone on foot after a step: [in the outline of something that moves, hit or bleeding]
function look(r, out) {
  const tf = r.tf;
  for (const p of tf.ped) { if (FREE(p)) continue;
    if (p.st === 'hit' || p.st === 'dead' || p.bl) out.hit++;
    for (const c of tf.cl) if (inside(p, c, c.m.len, c.m.wid)) { out.in++; out.who = `car ${(c.speed * 3.6).toFixed(0)} km/h, ${p.st}`; }
    for (const v of tf.veh) if (!v.off && !v.hid && Math.hypot(v.vx, v.vz) > 2 && inside(p, v, v.len, v.wid)) { out.in++; out.who = `vehicle ${v.kind} st ${v.st} ${(Math.hypot(v.vx, v.vz) * 3.6).toFixed(0)} km/h, ${p.st}`; } }
  for (const e of tf.log) if (e.k === 'ped') out.ev++;
}
const duel = (id, seed, o) => { Math.random = seeded(seed); const r = new C.Race(track(id), Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed, difficulty: 1, damage: 2, traffic: true }, o)); r.start(); return r; };

// 1. one at a time, aimed
for (const id of ['vrsic', 'balea']) for (const by of ['player', 'rival', 'loose', 'traffic']) {
  const T = track(id), r = duel(id, 11), tf = r.tf, P = r.player, AI = r.cars.find(c => c !== P), van = tf.veh.find(v => v.kind === 1) || tf.veh.find(v => v.kind === 0), out = { in: 0, hit: 0, ev: 0, who: '' }; let cases = 0, near = 0, maxStep = 0, slow = 0;
  for (const kmh of by === 'traffic' ? [30, 60, 90] : [60, 150, 300]) for (const st of ['walk', 'stand', 'cross', 'child', 'group', 'rail']) for (const aim of [-0.7, 0.1]) for (const slip of by === 'traffic' ? [0] : [0, 0.9]) {
    for (const v of tf.veh) v.off = true; tf.ped.length = 0; tf.grp.length = 0; P.tfPen = AI.tfPen = 0; P.dmg = AI.dmg = 0;   // (one race, put up anew for each)
    const c = by === 'player' ? P : by === 'rival' ? AI : van, s0 = T.startS + 500 + cases % 7 * 40, w = T.w;
    const mk = (d, k) => { const q = tf._ped(k || 0, s0 + (k === 9 ? 1 : 0), 1, 'walk'); q.kind = k === 2 ? 2 : 0; q.d = d; q.st = st === 'cross' ? 'cross' : st === 'stand' || st === 'rail' ? 'stand' : 'walk'; if (q.st === 'cross') q.dT = -w - 1; q.re = 5; q.a0 = s0 - 20; q.a1 = s0 + 20; tf._pedPose(q); return q; };
    const P0 = [mk(st === 'cross' || st === 'stand' ? 0.6 : st === 'rail' ? w + 1 : w + 0.6, st === 'child' ? 2 : 0)]; if (st === 'group') for (const d of [-0.9, 0.9, 1.7]) P0.push(mk(w + 0.6 + d));
    const p = P0[0], v = kmh / 3.6, far = Math.max(6, v * 0.3), i = T.idx(s0);
    for (const o of r.cars) { const j = T.idx(s0 - 90); if (o !== c) { o.place(T.px[j], T.pz[j], T.hd[j]); o.vx = o.vz = 0; o.q = T.query(o.x, o.z, j, o.q); o.locked = true; } }
    const h = T.hd[i] + (by === 'traffic' ? 0 : 0.3 * Math.sign(p.d)), x0 = p.x - Math.cos(h) * far, z0 = p.z - Math.sin(h) * far, x = x0 - Math.sin(h) * aim, z = z0 + Math.cos(h) * aim;
    if (by === 'player' || by === 'rival') { c.place(x, z, h + slip); c.px = x; c.pz = z; c.ph = c.h; c.q = T.query(x, z, i, c.q); c.locked = false; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.sPrev = c.q.s; c.y = c.py = c.roadY = T.hy[i]; }
    else { Object.assign(c, { off: false, x, z, h: h + slip, vx: Math.cos(h) * v, vz: Math.sin(h) * v, v, s: s0 - far, w: 0, st: by === 'loose' ? 1 : 0, t: 0 }); if (by === 'loose') c.q = T.query(x, z, i, c.q); else { c.s = s0 - far; c.dir = 1; c.d = c.dT = p.d + aim; tf._pose(c, 0); c.v = v; } }
    cases++; let close = 1e9;
    for (let k = 0; k < (far + 8) / v / DT; k++) {
      const was = P0.map(q => [q.x, q.z]); if (by === 'traffic') c.v = v;
      r.step(DT); look(r, out);
      P0.forEach((q, j) => { if (!slip) maxStep = Math.max(maxStep, Math.hypot(q.x - was[j][0], q.z - was[j][1])); close = Math.min(close, Math.hypot(q.x - c.x, q.z - c.z)); });
    }
    if (close < 6) near++; if (P.tfPen || AI.tfPen) slow++;
  }
  check(`${id}: someone on foot and ${{ player: "the player's car", rival: "a rival's car", loose: 'a vehicle knocked loose', traffic: 'a vehicle of the traffic' }[by]}: never in its outline, never hit, no blood, no event, no penalty`,
    out.in + out.hit + out.ev + slow === 0 && near > cases / 2, `${cases} cases, ${near} passed within 6 m; in the outline ${out.in} ${out.who}, hit ${out.hit}, events ${out.ev}, penalties ${slow}; the largest step ${maxStep.toFixed(2)} m`);
  check(`${id}, ${by}: the car straight, they run, they do not jump (under 0.25 m in a step of 1/120 s)`, maxStep < 0.25, `${maxStep.toFixed(2)} m`);
}

// 2. the car feels nothing: the same run with and without someone in front of it, to the digit, in every contact variant
{
  const T = track('vrsic'), rows = []; let same = true;
  for (const tx of [1, 3, 5, 6]) { const run = (who) => { const r = duel('vrsic', 5), tf = r.tf, P = r.player; for (const v of tf.veh) v.off = true; for (const q of tf.ped) q.off = true; const s0 = T.startS + 500, i = T.idx(s0 - 15);
      const q = tf._ped(0, s0, 1, 'stand'); q.d = 0.3; q.re = 5; tf._pedPose(q); q.off = !who;
      P.place(T.px[i], T.pz[i], T.hd[i]); P.q = T.query(P.x, P.z, i, P.q); P.locked = false; P.vx = Math.cos(P.h) * 40; P.vz = Math.sin(P.h) * 40; P.px = P.x; P.pz = P.z; P.ph = P.h; P.sPrev = P.q.s;
      for (let k = 0; k < 90; k++) { P.inThr = 0.5; P.inBrk = 0; P.inSteer = 0; r.step(DT); } return [P.x, P.z, P.vx, P.vz, P.w, P.h, P.dmg, P.tfPen || 0].join(' '); };
    C.setTest({ cv: tx }); const a = run(true), b = run(false); C.setTest(null); if (a !== b) { same = false; rows.push(`${tx}: ${a} | ${b}`); } }
  check('the car driven straight at someone: its place, speed, turn and damage the same to the digit as with nobody there', same, rows.join('; '));
}

// 3. races driven by the computer, with people all along the road (the step: of those within 100 m of a race car; further than 420 m behind and
// ahead of the race they are put back to where they walk; a vehicle that spins into someone pushes them on at its own speed, 0.45 m at 114 km/h)
for (const [id, seed] of [['vrsic', 3], ['zurich', 7], ['balea', 5], ['luanda', 9]]) {
  const r = duel(id, seed, { numAI: 1 }), T = r.track || track(id), tf = r.tf, P = r.player, out = { in: 0, hit: 0, ev: 0, who: '' }, seen = new Set(); let fled = 0, maxStep = 0;
  for (let k = 0; k < 160; k++) { const q = tf._ped(k % 9 === 0 ? 2 : 0, T.startS + 60 + k * 12, k % 2 ? 1 : -1, 'walk'); q.d = (k % 2 ? 1 : -1) * (k % 4 === 0 ? 1.5 : T.w - 0.5); q.a0 = q.s - 30; q.a1 = q.s + 30; tf._pedPose(q); }
  P.auto = true; const was = new Map();
  for (let k = 0; k < 120 * 20; k++) { for (const q of tf.ped) if (q.st === 'flee') { was.set(q, [q.x, q.z]); if (!seen.has(q)) { seen.add(q); fled++; } } else was.delete(q); if (!P.auto || k % 120 < 60) { P.inThr = 1; P.inBrk = 0; } r.step(DT); look(r, out); for (const [q, w] of was) if (r.cars.some(c => Math.hypot(w[0] - c.x, w[1] - c.z) < 100)) maxStep = Math.max(maxStep, Math.hypot(q.x - w[0], q.z - w[1])); }
  check(`${id}: 20 s of a duel among people on the road and beside it: nobody in an outline, nobody hit, they run and do not jump`, out.in + out.hit + out.ev === 0 && fled > 5 && maxStep < 0.6, `${fled} ran out of the way; in an outline ${out.in} ${out.who}, hit ${out.hit}, events ${out.ev}; the largest step ${maxStep.toFixed(2)} m`);
}
Math.random = orig;
console.log(bad ? `\nFAIL ${bad}/${n}` : `\nOK: all ${n} checks`);
process.exit(bad ? 1 : 0);
