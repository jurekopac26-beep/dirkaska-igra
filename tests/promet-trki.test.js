// Trki vozil v prometu (#1627, jedro): every vehicle of the traffic takes its damage (Traffic._dent), not only a few traffic-only cars.
// The law: the knock's energy by the two weights and the speed the two close at (PM.amt), so a head-on knock (the two speeds added)
// breaks more than one from behind (their difference), a bus or a truck takes little of a car and gives a lot, a motorbike and a bicycle
// are broken at once. Where hit, there damaged (v.dz: front, rear, left, right). Both touches: the old one and Realistična's.
//   node tests/promet-trki.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }, o);
const race = (id, o) => { Math.random = seeded(3); const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === id)), opts(o)); r.start(); return r; };
const TRACK = ['cusco', 'caracoles', 'rastro', 'riohondo'].find(id => C.TRACKS.some(d => d.id === id));
const KMH = 1 / 3.6, f2 = (x) => (+x || 0).toFixed(2), zmax = (v) => v.dz ? v.dz.indexOf(Math.max(...v.dz)) : -1;

// the law itself
{
  const A = C.PM.amt, u = 50 * KMH;
  check('the law: nothing under a touch, more with speed', A(3, 1300, 1300) === 0 && A(u, 1300, 1300) > 0 && A(2 * u, 1300, 1300) > 3 * A(u, 1300, 1300), `${f2(A(u, 1300, 1300))} at 50, ${f2(A(2 * u, 1300, 1300))} at 100 km/h`);
  check('the law: by the two weights (a bus takes little of a car, a car a lot of a bus; a bicycle the most)',
    A(u, 12500, 1300) < A(u, 2400, 1300) && A(u, 2400, 1300) < A(u, 1300, 1300) && A(u, 1300, 1300) < A(u, 1300, 12500) && A(u, 1300, 1300) < A(u, 290, 1300) && A(u, 290, 1300) < A(u, 90, 1300),
    `bus ${f2(A(u, 12500, 1300))}, van ${f2(A(u, 2400, 1300))}, car ${f2(A(u, 1300, 1300))}, motorbike ${f2(A(u, 290, 1300))}, bicycle ${f2(A(u, 90, 1300))}; a car hit by a bus ${f2(A(u, 1300, 12500))}`);
}

// one knock of the player's car into a vehicle of the traffic, through the game's own touch (Traffic._hitVeh): where 'front' (head-on,
// the car coming the other way), 'rear' (the car from behind), 'side' (into its left side); u: the car's speed, vv: the vehicle's (m/s)
function knock(pick, where, u, vv, real) {
  C.setTest(real ? { cv: 6 } : null);
  const r = race(TRACK), tf = r.tf, P = r.player, v = tf.veh.find(pick);
  if (!v) { C.setTest(null); return null; }
  for (const o of tf.veh) if (o !== v) o.nc = 9;   // (the others out of the touch)
  v.v = vv; tf._pose(v, 0);
  const ch = Math.cos(v.h), sh = Math.sin(v.h), gap = 0.12;
  let x, z, h;
  if (where === 'front') { const d = (v.len + P.m.len) / 2 - gap; x = v.x + ch * d; z = v.z + sh * d; h = v.h + Math.PI; }
  else if (where === 'rear') { const d = (v.len + P.m.len) / 2 - gap; x = v.x - ch * d; z = v.z - sh * d; h = v.h; }
  else { const d = (v.wid + P.m.len) / 2 - gap; x = v.x - sh * d; z = v.z + ch * d; h = v.h - Math.PI / 2; }
  P.place(x, z, h); P.vx = Math.cos(h) * u; P.vz = Math.sin(h) * u; P.w = 0;
  const d0 = P.dmg || 0;
  tf._hitVeh(P, v);
  C.setTest(null);
  return { v, tf, r, P, dmg: v.dmg || 0, zone: zmax(v), car: !!v.car, own: (P.dmg || 0) - d0 };
}
const isCar = (v) => v.kind === 0 && v.st === 0 && !v.off, kind = (k, p) => (v) => v.kind === k && (p == null || v.p === p) && v.st === 0 && !v.off;

for (const real of [0, 1]) {
  const tag = real ? 'Realistična' : 'the old touch', u = 50 * KMH, vv = 30 * KMH;
  const F = knock(isCar, 'front', u, vv, real), R = knock(isCar, 'rear', u, vv, real), S = knock(isCar, 'side', u, 0, real), F0 = knock(isCar, 'front', u, 0, real);
  check(`${tag}: head-on, the face broken`, F && F.dmg > 0 && F.zone === 0, F && `dmg ${f2(F.dmg)}, zones ${F.v.dz.map(f2).join(' ')}`);
  check(`${tag}: from behind, the tail broken`, R && R.dmg > 0 && R.zone === 1, R && `dmg ${f2(R.dmg)}, zones ${R.v.dz.map(f2).join(' ')}`);
  check(`${tag}: into its side, the side broken`, S && S.dmg > 0 && S.zone >= 2, S && `dmg ${f2(S.dmg)}, zones ${S.v.dz.map(f2).join(' ')}`);
  check(`${tag}: head-on by the speed the two close at (50 + 30 against 50 - 30 km/h from behind, 50 + 0 standing)`, F && R && F0 && F.dmg > F0.dmg && F0.dmg > R.dmg && F.dmg > 2 * R.dmg, F && R && F0 && `head-on ${f2(F.dmg)}, standing ${f2(F0.dmg)}, from behind ${f2(R.dmg)}`);
  const H = knock(isCar, 'front', 60 * KMH, 60 * KMH, real);
  check(`${tag}: head-on at 60 + 60 km/h a wreck`, H && H.dmg >= C.PM.WRECK && H.v.wreck === 1 && H.v.st !== 0, H && `dmg ${f2(H.dmg)}, wreck ${H.v.wreck}, st ${H.v.st}`);
  // by the weights: the same knock into a bus, a van, a motorbike
  const B = knock(kind(2), 'front', u, 0, real), V = knock(kind(1), 'front', u, 0, real), M = knock(kind(3), 'front', u, 0, real);
  const L = [['bus/truck', B], ['van', V], ['car', F0], ['motorbike', M]].filter(e => e[1]);
  check(`${tag}: the same knock by the weights (the heavier, the less broken)`, L.length >= 3 && L.every((e, i) => i === 0 || e[1].dmg > L[i - 1][1].dmg) && L.every(e => e[1].dmg > 0 || e[0] === 'bus/truck'), L.map(e => `${e[0]} ${f2(e[1].dmg)}`).join(', '));
  const Bk = knock(kind(4), 'front', u, 0, real);
  if (Bk) check(`${tag}: a bicycle run over: broken and off its lane`, Bk.dmg > 0.5 && Bk.v.st !== 0, `dmg ${f2(Bk.dmg)}`);
}

// vehicle against vehicle (a loose one into another, Traffic._bump): both broken, by the other's weight
{
  const r = race(TRACK), tf = r.tf, L = tf.veh.filter(isCar), a = L[0], b = L[1];
  if (a && b) {
    for (const o of tf.veh) if (o !== a && o !== b) o.nc = 9;
    b.v = 0; tf._pose(b, 0); tf._knock(a);
    const ch = Math.cos(b.h), sh = Math.sin(b.h), d = (a.len + b.len) / 2 - 0.15;
    a.x = b.x + ch * d; a.z = b.z + sh * d; a.h = b.h + Math.PI; a.vx = -ch * 16; a.vz = -sh * 16; a.w = 0;
    tf._bump(a, b);
    check('a loose vehicle into another head-on: both broken at the face', a.dmg > 0 && b.dmg > 0 && zmax(a) === 0 && zmax(b) === 0, `${f2(a.dmg)} and ${f2(b.dmg)}`);
  } else check('a loose vehicle into another', false, 'no two cars');
}

// a loose vehicle into a motorbike and a bicycle, slow and fast: the rider always comes off, also when the knock alone makes a wreck of it
// (Traffic._dent knocks it loose itself then); a car knocked that hard gets its spin too
{
  const moto = (tf, a) => { if (!a) return null; const v = tf._veh(1, 3, a.s + 200, 3); tf.veh.push(v); return v; };   // (no race has motorbikes in its traffic any more (P24): one put there)
  const into = (k, u) => {
    for (const id of [TRACK, 'cusco', 'caracoles', 'rastro', 'riohondo']) {
      if (!C.TRACKS.some(d => d.id === id)) continue;
      const tf = race(id).tf, a = tf.veh.find(isCar), b = k === 3 ? moto(tf, a) : tf.veh.find(o => o !== a && kind(k)(o)); if (!a || !b) continue;
      b.v = 0; tf._pose(b, 0); b.w = 0; tf._knock(a);
      const ch = Math.cos(b.h), sh = Math.sin(b.h), d = (a.len + b.len) / 2 - 0.15;
      a.x = b.x + ch * d; a.z = b.z + sh * d; a.h = b.h + Math.PI; a.vx = -ch * u; a.vz = -sh * u; a.w = 0;
      tf._bump(a, b);
      return { b, v: -(b.vx * ch + b.vz * sh) };
    }
    return null;
  };
  for (const [k, name] of [[3, 'a motorbike'], [4, 'a bicycle']]) {
    const L = [8, 12, 16, 20, 25].map(u => [u, into(k, u)]);
    check(`a loose car into ${name} at 8 to 25 m/s: knocked on, its rider thrown off`, L.every(([u, e]) => e && e.b.st === 1 && e.v > 0.5 * u && e.b.rider && e.b.rider.bike === e.b), L.map(([u, e]) => e ? `${u}: ${e.b.rider ? 'off' : 'STILL ON'}${e.b.wreck ? ', wreck' : ''}` : `${u}: none`).join('; '));
    check(`at 25 m/s ${name} is a wreck by that one knock`, !!L[4][1] && L[4][1].b.wreck === 1);
  }
  const W = into(0, 30);
  check('a loose car into a car at 30 m/s: a wreck, spun', W && W.b.wreck === 1 && W.b.st === 1 && W.b.w !== 0, W && `w ${f2(W.b.w)}`);
}

// many at once: every vehicle of the traffic hit keeps its damage (more than the full Cars' count); given back to the traffic, whole again
{
  const r = race(TRACK), tf = r.tf, L = tf.veh.filter(v => !v.off && v.st === 0);
  for (const v of L) tf._dent(v, 14, v.x + Math.cos(v.h) * v.len / 2, v.z + Math.sin(v.h) * v.len / 2, 1300);
  const hit = L.filter(v => v.dmg > 0), kinds = new Set(hit.map(v => v.kind));
  check('many at once: all of them broken, of every kind, the full Cars at most PM.FULL', hit.length > C.PM.FULL && hit.length >= L.filter(v => v.mass < 5000).length && kinds.size >= 3 && tf.pmCars.length <= C.PM.FULL, `${hit.length} of ${L.length} broken, kinds ${[...kinds].sort().join(',')}, full Cars ${tf.pmCars.length}`);
  const v = hit.find(o => !o.car) || hit[0]; v.off = 1; tf._recycle(v);
  check('given back to the traffic: whole again', !v.dmg && (!v.dz || v.dz.every(x => x === 0)) && !v.wreck);
  // the race's own cars untouched by all of it
  check('the race cars\' own damage untouched', r.cars.every(c => !(c.dmg > 0)));
}

// every traffic-only model (js/promet/<id>.js: its parts' table, Core partsOf): head-on at 70 km/h closing its bumper and both head lamps
// off and the windscreen broken; one very hard hit at a front wheel takes that wheel off, on a long van as on a small car
{
  const r = race(TRACK), tf = r.tf, v = tf.veh.find(o => o.pm), A = C.PROMET;
  const hit = (M, imp, lx, lz) => {   // (one vehicle of the traffic as each model in turn, whole again; lx ahead, lz to its right, m)
    v.car = null; tf.pmCars.length = 0; v.dmg = 0; v.dz = null; v.wreck = 0; v.st = 0; v.pm = M; v.len = M.len; v.wid = M.wid; v.mass = M.mass;
    const ch = Math.cos(v.h), sh = Math.sin(v.h);
    tf._dent(v, imp, v.x + ch * lx - sh * lz, v.z + sh * lx + ch * lz, 1300); return v.car; };
  if (v && A && A.length) {
    const face = A.filter(M => { const c = hit(M, 70 * KMH, M.len / 2, 0); return !(c && c.lost.bumperF && c.lost.headL && c.lost.headR && c.winOut[0]); });
    check(`all ${A.length} models head-on at 70 km/h: the front bumper and both head lamps off, the windscreen broken`, !face.length, face.slice(0, 8).map(M => M.id).join(', '));
    const whl = A.filter(M => ['wheelFL', 'wheelFR'].some(w => { const P = C.partsOf(M)[w], c = hit(M, 30, P.lx * M.len / 2, P.lz * M.wid / 2); return !(c && c.lost[w] && v.wreck === 1); }));
    check(`all ${A.length} models hit very hard at a front wheel: that wheel off, a wreck`, !whl.length, whl.slice(0, 8).map(M => M.id).join(', '));
  } else check('the traffic-only models', false, 'none loaded');
}

// the vans, the buses and the trucks (no models of their own: the core's PM.GEN): head-on at 100 km/h closing each loses its lamps and what
// its shell's face has (the bumper, the bonnet or the grille), the pieces on the road; the heavier it is, the harder that takes; from
// behind its tail's; none of the race's or the traffic's numbers drawn; back on the road whole again
{
  const r = race(TRACK), tf = r.tf, v = tf.veh.find(o => o.kind === 2 && !o.off) || tf.veh.find(o => o.kind === 1), G = C.PM.GEN;
  const twin = race(TRACK), D0 = r.debris.length;
  const hit = (p, imp, end) => {
    const M = G[p]; tf._whole(v); v.st = 0; v.pm = null; v.p = p; v.len = M.len; v.wid = M.wid; v.mass = M.mass; r.debris.length = 0;
    const l = end * M.len / 2; tf._dent(v, imp, v.x + Math.cos(v.h) * l, v.z + Math.sin(v.h) * l, 1300); tf._pmSync(v); return v.car; };
  const N = { 1: 'van', 2: 'bus', 5: 'semi', 6: 'box truck' }, out = [], tail = [], first = [];
  let ok = true, okT = true;
  for (const p of [1, 2, 5, 6]) {
    let c = hit(p, 100 * KMH, 1); const L = c ? Object.keys(c.lost).filter(k => c.lost[k]) : [];
    if (!c || !['headL', 'headR', 'bumperF'].every(k => c.lost[k]) || (G[p].parts.grille && !c.lost.grille) || (G[p].parts.hood && !c.lost.hood) || L.some(k => /^tail|^bumperR|^wheelR/.test(k)) || r.debris.length !== L.length) ok = false;
    out.push(`${N[p]} ${L.length} off, ${r.debris.length} pieces`);
    c = hit(p, 100 * KMH, -1); if (!c || !c.lost.tailL || !c.lost.tailR || c.lost.headL || c.lost.bumperF || (G[p].parts.bumperR && !c.lost.bumperR)) { okT = false; tail.push(N[p]); }
    let k = 20; for (; k < 300; k++) { c = hit(p, k * KMH, 1); if (c && c.lost.bumperF) break; } first.push([G[p].mass, k, N[p]]);
  }
  check('van, bus, semi, box truck head-on at 100 km/h closing: the lamps and the face\'s parts off, their pieces on the road', ok, out.join('; '));
  check('the same from behind: the tail\'s parts off, the face whole', okT, tail.join(', '));
  first.sort((a, b) => a[0] - b[0]);
  check('the heavier, the faster it takes for the front bumper', first.every((e, i) => !i || e[1] > first[i - 1][1]), first.map(e => `${e[2]} ${e[1]} km/h`).join(', '));
  check('none of the traffic\'s numbers drawn', tf.R() === twin.tf.R() && D0 === 0);
  hit(1, 100 * KMH, 1); const had = !!v.car && tf.pmCars.includes(v); tf._whole(v);
  check('placed on the road again: whole, its Car given up', had && !v.car && !tf.pmCars.includes(v) && !v.dmg && !v.wreck);
}

// one too heavy to be knocked off its lane (the semi, 32 t) that lost a part: its driver brakes to a stop, stands a while and drives on; one
// only brushed drives on at once
{
  const r = race(TRACK), tf = r.tf, G = C.PM.GEN[5], v = tf.veh.find(o => o.kind === 2 && !o.off) || tf.veh.find(o => o.kind === 1);
  const run = (kmh) => {
    tf._whole(v); v.st = 0; v.pm = null; v.kind = 2; v.p = 5; v.len = G.len; v.wid = G.wid; v.mass = G.mass; v.v = 10; v.stopT = 0; v.stopS = -1;
    for (const o of tf.veh) if (o !== v) o.off = true;
    const l = G.len / 2; tf._dent(v, kmh * KMH, v.x + Math.cos(v.h) * l, v.z + Math.sin(v.h) * l, 1300);
    let t = 0, s0 = v.s, stop = -1, go = -1, far = 0, st = v.st;
    for (; t < 14; t += 1 / 60) { tf._drive(v, 1 / 60); st = Math.max(st, v.st); if (stop < 0 && v.v < 0.1) { stop = t; far = Math.abs(v.s - s0); } else if (stop >= 0 && go < 0 && v.v > 0.5) go = t; }
    return { stop, go, far, st };
  };
  const a = run(110), b = run(60);
  check('a semi that lost its bumper brakes to a stop, stands and drives on; only brushed it drives on', a.st === 0 && a.stop > 1 && a.stop < 4 && a.go - a.stop > 5 && a.go - a.stop < 9 && b.stop < 0, `stopped in ${f2(a.stop)} s and ${f2(a.far)} m, stood ${f2(a.go - a.stop)} s; brushed: ${b.stop < 0 ? 'no stop' : 'stopped'}`);
}

// where in a step of the game (1/120 s: 0.46 m at 200 km/h) the two first meet must not decide the crash (Trki M4: Realistična knocks them
// where they first touched, kFirst, as it does two cars): the car from behind into a standing vehicle, over a quarter and a tenth of its
// width, from PL places along one step; its speed 0.1 s later. Found as deep as chance had it, the car stopped or flew past untouched
{
  const DT = 1 / 120, PL = 12, u = 200 * KMH, L = [];
  C.setTest({ cv: 6 });
  const r = race(TRACK), tf = r.tf, P = r.player;
  for (const [name, pick] of [['car', isCar], ['bus', (v) => v.p === 2 && v.kind === 2]]) {
    const v = tf.veh.find(pick); if (!v) continue;
    for (const o of tf.veh) o.nc = o === v ? 0 : 1e9;
    const s0 = v.s, d0 = v.d, m = v.mass;
    for (const part of [0.25, 0.1]) {
      let lo = 1e9, hi = 0, past = 0, mom = 0;
      for (let k = 0; k < PL; k++) {
        tf._whole(v); v.st = 0; v.s = s0; v.d = d0; v.v = 0; v.w = 0; v.nc = 0; tf._pose(v, 0);
        const ch = Math.cos(v.h), sh = Math.sin(v.h), gap = 0.05 + u * DT * (1 + k / PL), d = (v.len + P.m.len) / 2 + gap, off = (v.wid + P.m.wid) / 2 - part * P.m.wid;
        P.place(v.x - ch * d - sh * off, v.z - sh * d + ch * off, v.h); P.vx = ch * u; P.vz = sh * u; P.dmg = 0; P.hitCar = 0;
        for (let i = 0, t = 0; i < 60 && t <= 12; i++) {
          P.x += P.vx * DT; P.z += P.vz * DT; P.h += P.w * DT; if (v.st) tf._loose(v, DT);
          tf._hitVeh(P, v);
          if (P.hitCar && !t++) mom = Math.max(mom, Math.abs((P.m.mass + (P.fuelKg || 0)) * (P.vx * ch + P.vz * sh) + m * (v.vx * ch + v.vz * sh) - (P.m.mass + (P.fuelKg || 0)) * u) / ((P.m.mass + (P.fuelKg || 0)) * u)); else if (t) t++;
        }
        const w = Math.hypot(P.vx, P.vz); lo = Math.min(lo, w); hi = Math.max(hi, w); if (w > 0.9 * u) past++;
      }
      L.push({ name, part, lo: lo / KMH, hi: hi / KMH, past, mom });
    }
  }
  C.setTest(null);
  check('Realistična: a narrow knock is the same wherever in the step the two meet (within 8 km/h), never past untouched, the momentum kept (2 %)',
    L.length >= 2 && L.every(o => o.hi - o.lo < 8 && !o.past && o.mom < 0.02), L.map(o => `${o.name} ${o.part * 100} %: ${o.lo.toFixed(0)}..${o.hi.toFixed(0)} km/h, past ${o.past}/${PL}, mom ${(o.mom * 100).toFixed(1)} %`).join('; '));
}

// the same seed, the same damage
{
  const one = () => { const k = knock(isCar, 'front', 50 * KMH, 30 * KMH, 0); return JSON.stringify([k.dmg, k.v.dz, k.own]); };
  check('the same knock, the same damage', one() === one());
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
