// The TITAN CISTERNA in a race (no browser; docs/titan-cisterna.md, sklop 5): a field of six rigs (the player on the autopilot, 5 rivals in
// rigs of their own) for 120 s on real tracks, in both driving physics (classic cs and nova): Bathurst (a circuit, the grid), Vršič and
// Caracoles (open roads, the flying start), Killar (Indija) once it is in the game. Every step: every number of a tractor and of its
// trailer finite; every trailer on its kingpin (the tractor's fifth wheel and the trailer's kingpin within 5 cm) unless it was torn off; its
// fold within its stop (TLK.lim, 83 deg). After 120 s: every rig has gone on (the player and the field's slowest), few rescues of the player
// (the game's autopilot: stuck 3 s), few contacts between the rigs. Then the rig on its own (the flat test plane): braking hard in a bend
// folds it more, never past its stop; straight on it comes back in line. And its tractor is the TITAN (its look K.lookOf('titan')): its
// breaking parts and the garage's mounts are the TITAN's (js/cars/cisterna.js keeps a copy). Last its crash into the barrier: what the
// trailer behind pushes its tractor into it again and again is one crash, not up to fifteen (tlOne in js/core.js).
//   node tests/cisterna.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const S = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const CI = C.MODELS.find(m => m.id === 'cisterna'), LIM = C.TLK.lim;
const SEC = 120;
const TRACKS = ['bathurst', 'vrsic', 'caracoles', 'killar'].map(id => C.TRACKS.find(d => d.id === id)).filter(Boolean);

// the trailer's kingpin against the tractor's fifth wheel (m)
const pinGap = (c) => { const T = c.tl, k = T.D.kp[0]; return Math.hypot(c.x + Math.cos(c.h) * k - (T.x - Math.cos(T.h) * T.cx), c.z + Math.sin(c.h) * k - (T.z - Math.sin(T.h) * T.cx)); };
const finite = (o, keys) => keys.every(k => Number.isFinite(o[k]));
const CK = ['x', 'z', 'y', 'h', 'vx', 'vz', 'w'], TK = ['x', 'z', 'y', 'h', 'vx', 'vz', 'w', 'rel', 'yA'];
{ const TI = C.MODELS.find(m => m.id === 'titan'), K3 = ['partNames', 'parts', 'mounts'], tl = (o) => JSON.stringify(o, (k, v) => /^tlSpare\d$/.test(k) ? undefined : v);   // (the trailer's spare tyres: its own, tl)
  const diff = K3.filter(k => tl(CI.def[k]) !== tl(TI.def[k]));
  check('the tractor\'s breaking parts and the garage\'s mounts are the TITAN\'s (partNames, parts, mounts)', !diff.length, diff.join(', ') || Object.keys(CI.def.mounts).length + ' mounts'); }
{ const PT = C.partsOf(CI), sp = Object.keys(PT).filter(k => PT[k].spare);
  check('the trailer\'s four spare tyres are parts on it (spare, tl: docs/deli.md »Rezervno kolo«)', sp.length === 4 && sp.every(k => PT[k].tl && /^tlSpare\d$/.test(k) && PT[k].lx < -0.9), sp.join(' ')); }

for (const d of TRACKS) for (const phys of ['cs', 'nova']) {
  const T = new C.Track(d), o = { numAI: 5, playerGrid: 99, playerModel: CI, laps: 99, assist: 2, phys, seed: 3, difficulty: 1, damage: 1 };
  if (d.open) o.flying = 15;
  const orig = Math.random; Math.random = S.seeded(7);
  try {
    const r = new C.Race(T, o); r.start();
    const P = r.player, d0 = new Map(r.cars.map(c => [c, c.dist || 0])), last = new Map();
    let nan = '', gap = 0, gapAt = '', over = 0, rescues = 0, hits = 0, maxRel = 0;
    for (let k = 1; k <= SEC / S.DT; k++) {
      S.stepRace(C, r, k);
      if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); rescues++; }
      const t = k * S.DT;
      for (const c of r.cars) {
        const L = c.tl; if (!L) continue;
        if (!nan && (!finite(c, CK) || !finite(L, TK))) nan = `${c.name} at ${t.toFixed(2)} s`;
        if (!L.fall && !L.torn) { const g = pinGap(c); if (g > gap) { gap = g; gapAt = `${c.name} ${t.toFixed(1)} s`; } }
        if (Math.abs(L.rel) > LIM + 0.01) over++;
        maxRel = Math.max(maxRel, Math.abs(L.rel));
        if (c.hitCar > 2 && t - (last.get(c) || -9) > 0.5) { hits++; last.set(c, t); } else if (c.hitCar > 2) last.set(c, t);
      }
    }
    const gone = r.cars.map(c => (c.dist || 0) - d0.get(c)), slow = Math.min(...gone), mine = gone[r.cars.indexOf(P)];
    const rigs = r.cars.filter(c => c.tl).length, tag = `${d.id} ${phys}`;
    console.log(`     ${tag}: ${r.cars.length} cars (${rigs} rigs), the player ${mine.toFixed(0)} m, the slowest ${slow.toFixed(0)} m, kingpin gap ${(gap * 100).toFixed(1)} cm (${gapAt}), fold ${(maxRel * 180 / Math.PI).toFixed(0)} deg, ${rescues} rescues, ${hits} contacts`);
    check(`${tag}: six rigs (the player and 5 rivals), every number finite, every trailer on its kingpin (within 5 cm), its fold within its stop`, rigs === 6 && !nan && gap < 0.05 && !over,
      nan ? 'not finite: ' + nan : `${rigs} rigs, gap ${(gap * 100).toFixed(2)} cm, ${over} steps past the stop`);
    check(`${tag}: in ${SEC} s the player drove at least 1.6 km (the autopilot; 30 t behind it, a mountain road uphill: O-7-22), the field's slowest at least 1 km, at most 2 rescues, at most 40 contacts`, mine > 1600 && slow > 1000 && rescues <= 2 && hits <= 40,
      `${mine.toFixed(0)} m, ${slow.toFixed(0)} m, ${rescues} rescues, ${hits} contacts`);
  } finally { Math.random = orig; }
}

// the rig alone on a flat test plane (tests/lib/handling.js, both physics): 90 km/h straight, into a bend (the wheel at 0.6, the speed held), then
// full brakes with the wheel still turned (a bend braked hard: the trailer pushes the tractor's tail out, the fold grows), never past its stop;
// then straight on, a little power: it comes back in line
for (const phys of ['cs', 'nova']) {
  const H = require('./lib/handling.js')(C, phys), c = H.mkCar(CI, { v: 90, assist: 0 }), L = c.tl, deg = (a) => (a * 180 / Math.PI).toFixed(0);
  for (let i = 0; i < 1 / H.DT; i++) H.step(c, { thr: 'hold' });
  for (let i = 0; i < 2 / H.DT; i++) H.step(c, { thr: 'hold', st: 0.6 });
  const v0 = c._v * 3.6, relT = Math.abs(L.rel); let relB = 0, ok = true;
  for (let i = 0; i < 1.5 / H.DT; i++) { H.step(c, { brk: 1, st: 0.6 }); relB = Math.max(relB, Math.abs(L.rel)); ok = ok && finite(c, CK) && finite(L, TK); }
  for (let i = 0; i < 6 / H.DT; i++) { H.step(c, { thr: 0.25 }); ok = ok && finite(c, CK) && finite(L, TK); }
  const relS = Math.abs(L.rel);
  check(`${phys}: the rig braked hard in a bend from ${v0.toFixed(0)} km/h — the fold grows (${deg(relT)} -> ${deg(relB)} deg), never past its stop (${deg(LIM)} deg); straight on it comes back in line (${deg(relS)} deg)`,
    ok && v0 > 80 && relB > relT + 0.05 && relB <= LIM + 0.01 && relS < 0.05, ok ? '' : 'not finite');
}

// a crash into the barrier (Realistična; docs/trki-realizem.md, »Trki M4«, 6): the 30 t behind it push the tractor into it again and again (at 120 km/h
// fifteen times in 0.13 s), and that is ONE crash: its knocks add up by their energy (js/core.js, tlOne), and so do the tank's blows on the
// cab when it folds. A flat wide road with a barrier on its right, 2 s of Race.step, no pedals, the wheel straight; beside it the TITAN with no
// trailer. In Simulacija (an older crash version) every push still counts whole
{ const pts = [], g = Math.PI / 180;
  for (let x = 0; x < 1600; x += 100) pts.push([x, 0]);
  for (let a = -90; a < 90; a += 15) pts.push([1600 + 260 * Math.cos(a * g), 260 + 260 * Math.sin(a * g)]);
  for (let x = 1600; x > 0; x -= 100) pts.push([x, 520]);
  for (let a = 90; a < 270; a += 15) pts.push([260 * Math.cos(a * g), 260 + 260 * Math.sin(a * g)]);
  const T = new C.Track({ id: 'ravnina', name: 'Ravnina, Preizkus', halfWidth: 22, points: pts, startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20]] });
  const crash = (m, cv, phys, th, kmh) => {
    C.setTest({ cv });
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: m, assist: 2, seed: 9, difficulty: 1, damage: 2, phys }), c = r.player, v = kmh / 3.6, i = T.nearestIdx(750, 0); r.start();
    const h = T.hd[i] + th * g, d = T.br[i] - 0.3 - m.len / 2 * Math.sin(th * g) - m.wid / 2 * Math.cos(th * g), kn = [];
    c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0;
    for (const o of [c, c.tl]) if (o) { o.vx = Math.cos(h) * v; o.vz = Math.sin(h) * v; }
    T.query(c.x, c.z, -1, c.q);
    C.HITS.log = (o, amt, k) => { if (o === c) kn.push(amt * k); };
    for (let k = 0; k < 240; k++) { c.inSteer = c.inThr = c.inBrk = 0; r.step(1 / 120); }
    C.HITS.log = null; C.setTest({ cv: null });
    return { n: kn.length, one: kn[0] || 0, all: kn.reduce((a, b) => a + b, 0), dmg: c.dmg };
  };
  const TI = C.MODELS.find(m => m.id === 'titan'), pc = (x) => (100 * x).toFixed(0) + ' %';
  for (const phys of ['cs', 'nova']) {
    const a = crash(CI, 6, phys, 90, 60), b = crash(CI, 6, phys, 90, 120), t = crash(TI, 6, phys, 90, 120), f = crash(CI, 6, phys, 60, 200), old = crash(CI, 1, phys, 90, 120);
    check(`${phys}: square into a barrier the rig is pushed into it many times, but it is one crash: all its knocks together 1.4 to 2.2 of the first one`, [a, b].every(o => o.n >= 8 && o.all > 1.4 * o.one && o.all < 2.2 * o.one),
      `60 km/h ${a.n} knocks ${pc(a.one)} -> ${pc(a.all)}, 120 km/h ${b.n} knocks ${pc(b.one)} -> ${pc(b.all)}`);
    const lim = phys === 'nova' ? 0.55 : 0.45;   // (Nova by its own table, HITS.rawN: the same blow costs the rig 1.48 times what it does in the classic physics, 47 % for 32 %)
    check(`${phys}: at 120 km/h it stands it, and it is hurt 2 to 4 times as much as its tractor alone (6.7 times the energy); at 60 deg and 200 km/h, folding, it is not a wreck yet`, b.dmg < lim && b.dmg > 2 * t.dmg && b.dmg < 4 * t.dmg && f.dmg < 0.75,
      `${pc(b.dmg)}, the tractor alone ${pc(t.dmg)}; 60 deg ${pc(f.dmg)}`);
    check(`${phys}: in Simulacija every push counts whole, as before`, old.n >= 5 && old.all > 3 * old.one, `${old.n} knocks ${pc(old.one)} -> ${pc(old.all)}`);
  }
}

// along the barrier on the inside of a hairpin (K1862, Realistična): there its place along the road jumps, and with it the road's height under the
// trailer's axles; that step counted as speed, and the trailer flew off the road (on the game's tracks up to 33 m high). While the rig touches
// something only the road's slope throws it up (js/core.js, tlStep, TLK.vyT). A road of the test's own: two straights and a hairpin 20 m in radius,
// all uphill at 10 %, barriers 8 m from its middle; the rig 30 and 15 m before the hairpin turned into the inside one, 4 s, no pedals, the wheel
// straight. Without the rule (vyT and P17's up out of reach) the same rides do fly: the scene is the one. Since P17 the trailer stays on the
// road in Simulacija too (no version lets it fly)
{ const pts = [], R = 20, g = Math.PI / 180, W = new Array(500).fill(80), e = {}, K = C.TLK, v0 = K.vyT, u0 = K.up;
  for (let x = 0; x <= 300; x += 10) pts.push([x, 0]);
  for (let a = 1; a < 13; a++) pts.push([300 + Math.sin(a * Math.PI / 13) * R, R - Math.cos(a * Math.PI / 13) * R]);
  for (let x = 300; x >= 0; x -= 10) pts.push([x, 2 * R]);
  const T = new C.Track({ id: 'cisterna-lasnica', name: 'Ravnina, Preizkus', halfWidth: 5, points: pts, open: true, start: [30, 0], finish: [40, 2 * R], barrier: { d0: -60, step: 2, L: W, R: W }, elev: [[0, 0], [1, 66]] });
  const ride = (phys, cv, at, th, kmh, vyT) => {
    C.setTest({ cv }); K.vyT = vyT; K.up = vyT === v0 ? u0 : 1e9;
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: CI, assist: 2, seed: 9, difficulty: 1, damage: 2, phys }), c = r.player, L = c.tl, v = kmh / 3.6, i = T.nearestIdx(at, 0), h = T.hd[i] + th * g, d = T.br[i] - 0.3 - CI.len / 2 * Math.sin(th * g) - CI.wid / 2 * Math.cos(th * g); r.start();
    c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0;
    for (const o of [c, L]) { o.vx = Math.cos(h) * v; o.vz = Math.sin(h) * v; }
    T.query(c.x, c.z, -1, c.q);
    let up = 0, hit = false, sum = 0;
    for (let k = 0; k < 480; k++) { c.inSteer = c.inThr = c.inBrk = 0; r.step(1 / 120); hit = hit || c.hitWall > 0 || L.hitWall > 0; if (hit) up = Math.max(up, L.yA - T.elevAt(L.qa.s, e).y); sum += L.yA + L.x * 3 + c.x * 7 + c.z * 11; }
    return { up, hit, sum };
  };
  try { for (const phys of ['cs', 'nova']) {
    let a = 0, b = 0, hits = 0, all = 0, sim = 0;
    for (const at of [270, 285]) for (const th of [15, 40]) for (const kmh of [60, 100]) {
      const p = ride(phys, 6, at, th, kmh, v0), q = ride(phys, 6, at, th, kmh, 1e9); all++; if (p.hit && q.hit) hits++; a = Math.max(a, p.up); b = Math.max(b, q.up);
      if (th === 15) sim = Math.max(sim, ride(phys, 1, at, th, kmh, v0).up);
    }
    check(`${phys}: along the barrier inside a hairpin on a slope the trailer stays on the road: its axles never over 0.25 m above it; without the rule over 1 m; in Simulacija never over 0.25 m either (P17)`, hits === all && a < 0.25 && b > 1 && sim < 0.25,
      `${hits} of ${all} rides touched it, at most ${a.toFixed(2)} m, without the rule ${b.toFixed(2)} m; Simulacija ${sim.toFixed(2)} m`);
  } } finally { K.vyT = v0; K.up = u0; C.setTest({ cv: null }); }
}

// and with no touch at all (P17): in the hairpins of Trebević the trailer folds, its axles cut the inside of the bend and their place along the
// road jumps as it does along a barrier: the step of the road's height counted as speed there too, and the trailer flew up to 31 m high with
// nothing near it. Now the road's slope alone throws it up in every version, and its axles are never more than TLK.up (0.5 m) over the road
// (js/core.js, tlStep). Six rigs 120 s on Trebević, both physics, the game's own crashes and Realistična: every trailer's axles every step.
// Without the rule (up out of reach: the code as it was) the same races fly: the scene is the one. The limit is the single trailer's only: a
// race with no trailer (the tractor alone among cars) and the road train's (its tanks ride the road as cars, tlRide) are the same bit by bit
// with the rule and without
{ const d = C.TRACKS.find(t => t.id === 'trebevic'), K = C.TLK, u0 = K.up, e = {};
  const race = (phys, cv, model, up, sec, f) => {
    const T = new C.Track(d), o = { numAI: 5, playerGrid: 99, playerModel: model, laps: 99, assist: 2, phys, seed: 3, difficulty: 1, damage: 1 };
    if (d.open) o.flying = 15;
    C.setTest({ cv }); K.up = up;
    const orig = Math.random; Math.random = S.seeded(7);
    try { const r = new C.Race(T, o); r.start();
      for (let k = 1; k <= sec / S.DT; k++) { S.stepRace(C, r, k); if (r.player.stuckT > 3 || r.player.wrongT > 3) r.rescue(r.player); f(r, T, k); }
      return r;
    } finally { Math.random = orig; K.up = u0; C.setTest({ cv: null }); }
  };
  // the highest a trailer's axles get over the road under them (m), all and those of a rig that touched nothing in the 3 s before
  const high = (phys, cv, up) => { const o = { up: 0, free: 0, rigs: 0, mine: 0 }, last = new Map();
    const r = race(phys, cv, CI, up, SEC, (r, T, k) => { for (const c of r.cars) { const L = c.tl; if (!L || L.fall || !(L.qa.i >= 0)) continue;
      if (c.hitWall > 0 || c.hitCar > 0 || L.hitWall > 0 || L.hitCar > 0 || c.tlK > 0) last.set(c, k);
      let yR = T.hasElev ? T.elevAt(L.qa.s, e).y : 0; if (L.qa.k >= 0 && L.qa.fb > 0) yR = L.qa.y;
      if (T.ground2) yR += T.ground2(L.x + Math.cos(L.h) * L.xa, L.z + Math.sin(L.h) * L.xa, L.yA);
      const u = L.yA - yR; o.up = Math.max(o.up, u); if (!(k - (last.has(c) ? last.get(c) : -1e9) < 3 / S.DT)) o.free = Math.max(o.free, u); } });
    o.rigs = r.cars.filter(c => c.tl).length; o.mine = r.player.dist || 0; return o; };
  // every car's whole state, every half second (tests/lib/sim.js, stateLine), and the trailers' bodies with them
  const state = (phys, model, up) => { let s = '';
    const r = race(phys, 6, model, up, 40, (r, T, k) => { if (k % 60 === 0) for (const c of r.cars) { s += S.stateLine(c) + '\n'; for (let L = c.tl; L; L = L.next) s += [L.x, L.z, L.y, L.h, L.vx, L.vz, L.w, L.yA, L.vyA].join(' ') + '\n'; } });
    return { s, rigs: r.cars.filter(c => c.tl).length, n: r.cars.length }; };
  if (d) { const TI = C.MODELS.find(m => m.id === 'titan'), ZV = C.MODELS.find(m => m.id === 'zrcalni');
    for (const phys of ['cs', 'nova']) {
      const a = high(phys, null, u0), b = high(phys, 6, u0), w = high(phys, null, 1e9);
      check(`trebevic ${phys}: with no touch either the trailer does not fly: six rigs ${SEC} s, every trailer's axles at most ${u0} m over the road (the game's crashes and Realistična); without the rule over 2 m with nothing touched for 3 s`,
        a.rigs === 6 && b.rigs === 6 && a.up <= u0 + 1e-6 && b.up <= u0 + 1e-6 && w.free > 2 && a.mine > 1000 && b.mine > 1000,
        `at most ${a.up.toFixed(2)} m and ${b.up.toFixed(2)} m (the player ${a.mine.toFixed(0)} m and ${b.mine.toFixed(0)} m); without the rule ${w.up.toFixed(2)} m, ${w.free.toFixed(2)} m with no touch`);
      const t1 = state(phys, TI, u0), t0 = state(phys, TI, 1e9), z1 = ZV && state(phys, ZV, u0), z0 = ZV && state(phys, ZV, 1e9);
      check(`trebevic ${phys}: the limit is the single trailer's only: a race with no trailer and the road train's are the same bit by bit with it and without`,
        t1.rigs === 0 && t1.s.length > 1000 && t1.s === t0.s && (!ZV || z1.rigs > 0 && z1.s === z0.s),
        `${t1.n} cars with no trailer ${t1.s === t0.s ? 'the same' : 'CHANGED'}${ZV ? `, ${z1.rigs} road trains ${z1.s === z0.s ? 'the same' : 'CHANGED'}` : ''}`);
    }
  }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
