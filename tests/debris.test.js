// Pieces on the road (Race.debris, Core debrisHit): driven over, not knocked away (the user's). A piece lying on the road stays where it
// lies; the car over it loses a little speed (at most 2.5 %), the phone thumps (hitDebris) and over a panel the car hops once a pass
// (hopN, drawn by the renderer over ~2 m: hopT, hopH), no twist; a mirror's bit: the thump, no hop; driven over again later: again. A piece
// still in the air is knocked away as before. Broken glass on the road (always laid in a local race, P5): with damage Vklop a car on it
// grips 5 % less, less as it is scattered by each car driven over it; Samo videz: its grip as before.
//   node tests/debris.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const { DT, withRandom, raceState } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const SOKOL = C.MODELS.find(m => m.id === 'sokol'), T = new C.Track(C.TRACKS.find(d => d.id === PROGA));

// the player at v m/s along its heading, the rival parked far off; a piece (part, lying or in the air) `ahead` m in front of it on its line
function run(part, v, ahead, air, passes) {
  const r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 3, playerModel: SOKOL, assist: 2, seed: 3, difficulty: 1, damage: 2 }); r.start();
  const P = r.player, A = r.cars.find(c => !c.isPlayer); A.place(P.x - Math.cos(P.h) * 200, P.z - Math.sin(P.h) * 200, P.h); A.locked = true; A.vx = A.vz = 0;
  P.vx = Math.cos(P.h) * v; P.vz = Math.sin(P.h) * v;
  const Pt = C.PARTS[part], d = part ? { id: 1, car: A.id, part, x: P.x + Math.cos(P.h) * ahead, z: P.z + Math.sin(P.h) * ahead, y: (P.y || 0) + (air ? 0.6 : Pt.h * 0.5 + 0.02), vx: 0, vz: 0, vy: 0,
    yaw: 0, rx: 0, rz: 0, wx: 0, wy: 0, wz: 0, r: Pt.r, m: Pt.m, h: Pt.h, rest: !air, ground: !air, q: null, dead: false } : null;
  if (d) r.debris.push(d);
  const x0 = d && d.x, z0 = d && d.z; let hop = 0, thump = 0, w = 0, t = 0;
  for (; t < 1.5; t += DT) { P.inThr = 0; P.inBrk = 0; P.inSteer = 0; P.hitDebris = 0; r.step(DT); thump = Math.max(thump, P.hitDebris || 0); w = Math.max(w, Math.abs(P.w)); }
  hop = P.hopN || 0;
  // driven over again: the car put back behind it, the same pass again
  let again = null; if (d && passes) { P.place(d.x - Math.cos(P.h) * ahead, d.z - Math.sin(P.h) * ahead, P.h); P.vx = Math.cos(P.h) * v; P.vz = Math.sin(P.h) * v; for (let t2 = 0; t2 < 1.5; t2 += DT) { P.inThr = 0; P.inBrk = 0; P.inSteer = 0; r.step(DT); } again = P.hopN || 0; }
  return { v: P.speed, moved: d ? Math.hypot(d.x - x0, d.z - z0) : 0, hop, thump, w, again, T: P.hopT, H: P.hopH };
}
const base = run(null, 20, 10), hood = run('hood', 20, 10, false, true), mir = run('mirrorL', 20, 10), fly = run('hood', 20, 10, true);
const loss = (q) => 1 - q.v / base.v;
check('a bonnet lying on the road, driven over at 72 km/h: it stays where it lies (under 2 cm)', hood.moved < 0.02, `moved ${hood.moved.toFixed(3)} m`);
check('the car over it loses a little speed (0.5 to 2.5 %), no twist', loss(hood) > 0.005 && loss(hood) <= 0.0255 && hood.w < 0.05, `${(loss(hood) * 100).toFixed(2)} % slower, yaw rate ${hood.w.toFixed(3)}`);
check('it hops once in the pass (hopN 1), over ~2 m (0.1 s at 72 km/h: hopT clamped to 0.12 s), a few cm up; the phone thumps (hitDebris >= 6)', hood.hop === 1 && hood.T >= 0.12 && hood.T <= 0.35 && hood.H >= 0.05 && hood.H <= 0.14 && hood.thump >= 6, JSON.stringify({ hop: hood.hop, T: hood.T, H: hood.H, thump: hood.thump }));
check('driven over again later: it hops again (once a pass)', hood.again === 2, `hopN after the second pass ${hood.again}`);
check('a mirror\'s bit: a light thump, no hop, hardly slower', mir.hop === 0 && mir.thump > 0 && mir.thump < 6 && loss(mir) < 0.005 + 1e-9 && mir.moved < 0.02, JSON.stringify({ hop: mir.hop, thump: mir.thump, loss: +(loss(mir) * 100).toFixed(2), moved: +mir.moved.toFixed(3) }));
check('a piece still in the air: knocked away as before (moved over half a metre), no hop', fly.moved > 0.5 && fly.hop === 0, `moved ${fly.moved.toFixed(2)} m`);

// F4: a piece lying by the car's side (in its reach, between its circles as it goes by) is paid once a pass, not again at each circle
// (before: a bonnet 1.45 m beside a SOKOL's axis 5 times in one pass). The bonnet and a mirror's bit, 0 to 1.6 m beside the line
{ const side = (part, l) => { const r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 3, playerModel: SOKOL, assist: 2, seed: 3, difficulty: 1, damage: 2 }); r.start();
    const P = r.player, A = r.cars.find(c => !c.isPlayer); A.place(P.x - Math.cos(P.h) * 200, P.z - Math.sin(P.h) * 200, P.h); A.locked = true; A.vx = A.vz = 0;
    P.vx = Math.cos(P.h) * 20; P.vz = Math.sin(P.h) * 20; const Pt = C.PARTS[part], nx = -Math.sin(P.h), nz = Math.cos(P.h);
    r.debris.push({ id: 1, car: A.id, part, x: P.x + Math.cos(P.h) * 10 + nx * l, z: P.z + Math.sin(P.h) * 10 + nz * l, y: (P.y || 0) + Pt.h * 0.5 + 0.02, vx: 0, vz: 0, vy: 0,
      yaw: 0, rx: 0, rz: 0, wx: 0, wy: 0, wz: 0, r: Pt.r, m: Pt.m, h: Pt.h, rest: true, ground: true, q: null, dead: false });
    let n = 0; for (let t = 0; t < 1.5; t += DT) { P.inThr = 0; P.inBrk = 0; P.inSteer = 0; P.hitDebris = 0; r.step(DT); if (P.hitDebris > 0) n++; } return n; };
  // a 5 cm sweep, then 5 mm steps 10 cm either side of the edge of touch, where the old repeats sat (a band 3 to 5 cm wide)
  const rows = [], gap = []; for (const part of ['hood', 'mirrorL']) { const q = []; for (let i = 0; i <= 32; i++) q.push({ part, l: i * 0.05, n: side(part, i * 0.05) });
    const e = q.filter(x => x.n > 0).reduce((m, x) => Math.max(m, x.l), 0); for (let i = -20; i <= 20; i++) { const l = e + i * 0.005; if (l > 0 && i % 10) q.push({ part, l, n: side(part, l) }); }
    q.sort((x, y) => x.l - y.l); const z = q.findIndex(x => x.n === 0); if (z < 1 || q.slice(z).some(x => x.n > 0)) gap.push(part); rows.push(...q); }
  const many = rows.filter(q => q.n > 1), paid = rows.filter(q => q.n === 1);
  check('a lying piece by the car\'s side: paid at most once a pass (F4), as near the side as it is touched at all, and once at every offset nearer', !many.length && !gap.length && paid.length >= 40,
    `${rows.length} passes, ${paid.length} paid once, more than once ${many.length}${many.length ? ' (' + many.slice(0, 4).map(q => q.part + ' ' + q.l.toFixed(3) + ' m x' + q.n).join(', ') + ')' : ''}${gap.length ? ', not paid nearer the side: ' + gap.join(', ') : ''}`); }

// broken glass on the road (Core.setCrash({ glass }), on in every local race: xPhys): a knock lays a patch where it broke a pane; with
// damage Vklop a car on it grips 5 % less (glassK 0.95), less as it is scattered: each car driven over it and off it takes a quarter;
// Samo videz: the patch lies there, the grip is the road's (glassK 1); off (online): none
function glassRun(on, damage = 2) {
  C.setCrash(on ? { glass: 1 } : {});
  try {
    const r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 3, playerModel: SOKOL, assist: 2, seed: 3, difficulty: 1, damage }); r.start();
    const P = r.player, A = r.cars.find(c => !c.isPlayer); A.place(P.x - Math.cos(P.h) * 200, P.z - Math.sin(P.h) * 200, P.h); A.locked = true;
    C.applyDamage(P, 0.1, P.m.len * 0.5, 0); r.step(DT);
    const G = r.glass || [], p = G[0], first = { n: G.length, k: p && p.k, gk: P.glassK, near: p ? Math.hypot(p.x - (P.x + Math.cos(P.h) * P.m.len * 0.5), p.z - (P.z + Math.sin(P.h) * P.m.len * 0.5)) : null };
    // the braking on it: from 20 m/s, full brake for 0.5 s (on the glass: less grip, less slowed)
    const brake = (onIt) => { P.place(onIt ? p.x : p.x + 30 * Math.cos(P.h + 1.57), onIt ? p.z : p.z + 30 * Math.sin(P.h + 1.57), P.h); P.vx = Math.cos(P.h) * 20; P.vz = Math.sin(P.h) * 20; P.glassK = 1;
      const k0 = p.k; let t = 0; for (; t < 0.5; t += DT) { P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); if (onIt) { p.x = P.x; p.z = P.z; p.k = k0; gMin = Math.min(gMin, P.glassK == null ? 1 : P.glassK); } } return P.speed; };   // (the patch kept under the car)
    let gMin = 1; const vOn = p ? brake(true) : null, vOff = p ? brake(false) : null;
    // three passes over it at 15 m/s
    const ks = []; if (p) { p.k = 1; p.on.length = 0; for (let pass = 0; pass < 3; pass++) { P.place(p.x - Math.cos(P.h) * 6, p.z - Math.sin(P.h) * 6, P.h); P.vx = Math.cos(P.h) * 15; P.vz = Math.sin(P.h) * 15; for (let t = 0; t < 1; t += DT) { P.inThr = 0.5; P.inBrk = 0; P.inSteer = 0; r.step(DT); } ks.push(+(G.includes(p) ? p.k : 0).toFixed(3)); } }
    return { first, vOn, vOff, ks, gMin };
  } finally { C.setCrash({}); }
}
const gOff = glassRun(false), gOn = glassRun(true), gLook = glassRun(true, 1);
check('glass off (online): a knock lays no glass', gOff.first.n === 0, JSON.stringify(gOff.first));
check('glass on, damage Vklop: a knock lays a patch where it hit (within 1 m), the car on it grips 5 % less (glassK 0.95)', gOn.first.n === 1 && gOn.first.near < 1 && Math.abs(gOn.first.gk - 0.95) < 1e-9, JSON.stringify(gOn.first));
check('glass on, damage Samo videz: the patch lies there, the car on it grips as on the road (glassK 1 all the way)', gLook.first.n === 1 && (gLook.first.gk == null || gLook.first.gk === 1) && gLook.gMin === 1, JSON.stringify(gLook.first) + ' min ' + gLook.gMin);
check('braking on the glass (Vklop): less grip, the car slowed less in 0.5 s than off it', gOn.vOn > gOn.vOff + 0.1, `after 0.5 s ${gOn.vOn.toFixed(2)} m/s on it, ${gOn.vOff.toFixed(2)} m/s off it`);
check('driven over three times: a quarter scattered each pass (0.75, 0.56, 0.42)', gOn.ks.join() === '0.75,0.563,0.422', gOn.ks.join(', '));
// Samo videz, a whole start with the glass on (xPhys in a local race) and off: a rival in the field knocked hard enough to break a pane, the
// field behind it drives over the patch. The drive is the same bit for bit: the whole state (raceState) but the glass's own three fields
function glassField(on) {
  C.setCrash(on ? { glass: 1 } : {});
  try { return withRandom(11, () => {
    const r = new C.Race(T, { numAI: 7, playerGrid: 8, laps: 3, playerModel: SOKOL, assist: 2, seed: 3, difficulty: 1, damage: 1 }); r.start();
    const P = r.player; let laid = 0, over = 0, t = 0;
    for (; t < 25; t += DT) {
      P.inThr = 1; P.inBrk = 0; P.inSteer = 0; r.step(DT);
      if (Math.abs(t - 4) < DT / 2) { const L = r.cars.filter(c => !c.isPlayer).sort((a, b) => b.dist - a.dist)[0]; C.applyDamage(L, 0.1, L.m.len * 0.5, 0); }   // (the leader's front, at 4 s: its glass in the others' way)
      const G = r.glass || []; laid = Math.max(laid, G.length); for (const p of G) if (p.on.length || p.k < 1) over = 1;
    }
    return { laid, over, state: raceState(r).replace(/(^|;)glass(K|N|Req)=[^;|\n]*/g, '') };
  }); } finally { C.setCrash({}); }
}
{ const a = glassField(true), b = glassField(false);
  check('Samo videz, a field over the glass: the patch laid and driven over, every car drives bit for bit as with the glass off', a.laid >= 1 && a.over === 1 && b.laid === 0 && a.state === b.state,
    `laid ${a.laid}, driven over ${a.over}, without ${b.laid}, state ${a.state === b.state ? 'equal' : 'differs at ' + [...a.state].findIndex((ch, i) => ch !== b.state[i])} (${a.state.length} characters)`); }
console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
