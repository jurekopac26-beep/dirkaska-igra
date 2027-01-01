// The new physics, 'nova' (Nastavitve → Fizika vožnje: Nova; Car.stepNova, NVK in core.js), next to the classic 'cs' (which stays as it was:
// golden.test.js). Checked here:
// - the choice: a Car / Race with phys 'nova' drives the new physics, anything else the classic one
// - on the flat test plane (tests/lib/handling.js, BURJA R7 'rally' and KAZE RS 'kaze', the drift assist high unless noted): full lock at 60 and
//   100 km/h corners at 1.9 g or more, within 6 % of cs's measured here beside it (24. 12.: the new physics turns as the classic one; the fixed
//   top of 2.4 g before was 5 % over cs's own 2.29 g at 60 km/h), and does not spin; braking hard in a corner rotates the car a little, no spin; straight braking from
//   150 km/h does not rotate it; the same engine and brakes as cs (0-100 km/h and 100-0 km/h within 2 %); with the low assist the
//   throttle in a corner turns the rear-wheel-drive car more than with the high one (the tail steps out)
// - full lock on the buttons (the phone's steering) from 60, 110 and 160 km/h with the throttle holding the speed, the drift assist high,
//   in a front-, a rear- and a four-wheel-drive car, the formula, the truck and the little rear-engined car: the car slides into the corner
//   as far as in cs (its peak within 1.5 deg of cs's, measured here beside it, and at most 32 deg; the user, 24. 12.: the new physics
//   turns as the classic one, so its own floor of 15 deg went: cs's formula peaks at 11-12), no spin; with the low assist at 110 km/h
//   under 35 deg
// - the body's slide in a steady corner (Car.nvAt, cs's own law): x s the path rate, within 0.05 s of cs's (0.2-0.5 s; its own 0.2-0.4 s
//   went with its own law, 24. 12.), in phase with it (at 0.3 s into a turn-in at least half of the steady slide)
// - the sliding style (Car.nvSl, Nastavitve → Slog nove fizike: Drseč): full lock at 60 km/h 35-60 deg, no spin; it leads the turn (at
//   0.25 s into the turn-in more slide than the normal style)
// - the grass, two wheels on it at 100 km/h, coasting: 0.08-0.18 g more slowing than on the asphalt (the video: 0.1-0.15 g), the car
//   fidgets (the path's turn jitters, rms > 1.5 deg/s; on the asphalt < 0.3); slicks on the makadam corner about as hard as in
//   cs (0.95-1.15 x: their stages as quick as in cs)
// - the brakes on loose ground (NVK.brkLs): the tyres' share of them follows the side grip there, so 100-0 km/h on the grass, the tall
//   grass and the sand is longer than on the asphalt (before 25. 12. as short, the drag on top of brakes almost as good as there), in a
//   puddle about as long as on the makadam beside it. On the makadam (the user's choice 27. 12.: a little longer; before it as short as on
//   the asphalt, as in cs) about a tenth longer than in cs and longer than on the asphalt; on the asphalt and the cobbles as in cs
// - moving off uphill (NVK.hillA): a truck gets away at full throttle in the rain on Spa's steepest climb (before 25. 12. it rolled back, as it
//   does in cs); a car, with the grip for it, moves off there as in cs
// - crests and dips (NVK.gz, the user's choice 27. 12.: the whole effect; before it the grip did not mind them): on a road that bends away under
//   the car so that at 100 km/h it weighs 0.5 g less, it corners at about half the grip of a flat one and brakes over a longer way; on one that
//   bends up (0.4 g more) harder and shorter; the same in the rain, and with a trailer behind, which swings no further out of line over a crest than on
//   a flat road when braking in a swerve; a flat hilly road is the plane to the bit, and cs minds neither. The computer drivers reckon with
//   it (NVK.aiGz): their speeds over a crest are lower than the same drivers' without it, in a dip higher, and in a race on Santo Antao's crests nobody hits a wall hard
//   (without it they do, twice)
// - the Kolibri's own tyres (Car.kt): worn ones, or a burning one, corner less hard (as in cs)
// - the rivals' pace (NVK.aiSpr): their skills spread 0.6 as far as in cs, the fastest the same
// - the low assist: full throttle in a corner steps a rear-driven car's tail out (the V8: at least as far as in
//   cs, measured here beside it, and at most 45 deg; 10-45 before 24. 12.: the body's slide is cs's own law now) and does not spin it (the formula
//   neither); braking hard in a corner does not spin a front-driven car or the little rear-engined one
// - the kerbs: the wheels on one lift the car a little (up to 2-8 cm, the body rolled away from them) and it settles again past it; a cs
//   car is never lifted
// - car contacts with the old knock (Trki med avti: Stara; the versions' knocks are in trki.test.js): a rear-end knock bounces the cars apart
//   (they part at 0.3 of the closing speed or more; cs about 0.1), a knock on a rear corner turns the car hit (cs: no yaw from it); the walls
//   as in cs (the user's: the same impulse for both physics)
// - a race (Spa, Bathurst: 12 rivals, 150 s): nothing NaN, every car moving, no more knocks between the cars than 1.5x cs's + 20, at
//   most 6 slides past 40 deg in the field; the rivals over the kerbs at the apex and the exit as in the reference video (a wheel on a
//   kerb 6 % of the time or more; cs's under 3 %); the autopilot's lap alone on Bathurst within 4 % of cs's
// - Preizkus: tekmeci in trki (Nastavitve; Core.setTest, TX), for either physics and nothing by default: the spread of the rivals' paces (aiSpr),
//   the rivals over the kerbs (aiKerb: in the classic physics too, and off in the new one) and a close train with a wheel-to-wheel field (aiSpr,
//   aiPush, aiSide, aiFol: more of the time a car is right behind another). The knocks between cars (cv and the rows over it): trki.test.js
//   node tests/nova.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
const HC = require('./lib/handling.js')(C, 'cs'), HN = require('./lib/handling.js')(C, 'nova');
const { DT } = HN, D = 180 / Math.PI;
const checks = [];
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : String(v);

// ---- the choice ----
{
  const a = new C.Car(C.MODELS[0], { phys: 'nova' }), b = new C.Car(C.MODELS[0], { phys: 'rally' }), c = new C.Car(C.MODELS[0], {});
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
  const r1 = new C.Race(T, { numAI: 3, playerGrid: 4, laps: 1, phys: 'nova', seed: 1 }), r2 = new C.Race(T, { numAI: 3, playerGrid: 4, laps: 1, phys: 'arcade', seed: 1 });
  ok('the choice: phys nova drives the new physics, anything else the classic one (Car, Race and all its cars)',
    a.phys === 'nova' && b.phys === 'cs' && c.phys === 'cs' && r1.cars.every(x => x.phys === 'nova') && r2.cars.every(x => x.phys === 'cs') && r1.opts.phys === 'nova' && r2.opts.phys === 'cs',
    `${a.phys} ${b.phys} ${c.phys} / ${r1.cars.map(x => x.phys).join(',')} / ${r2.cars.map(x => x.phys).join(',')}`);
}

// ---- the flat test plane ----
for (const kmh of [60, 100]) {
  const s = HN.steady('rally', kmh, 1.0), q = HC.steady('rally', kmh, 1.0);
  ok(`plane: full lock at ${kmh} km/h corners at 1.9 g or more, within 6 % of cs's`, s.ay >= 1.9 && Math.abs(s.ay / q.ay - 1) <= 0.06, `${f(s.ay)} g (cs ${f(q.ay)}), slide ${f(s.slip, 1)} deg (cs ${f(q.slip, 1)})`);
}
{ // full lock held 2 s at 100 km/h (keys): no spin
  const c = HN.mkCar('rally', { v: 100, digital: true }); let mx = 0;
  for (let i = 0; i < 2 / DT; i++) { HN.step(c, { st: 1, thr: 'hold' }); mx = Math.max(mx, Math.abs(c.beta) * D); }
  ok('plane: full lock held 2 s at 100 km/h does not spin the car (slide < 40 deg)', mx < 40, f(mx, 1) + ' deg');
}
for (const id of ['rally', 'kaze']) {
  const p = HN.pedal(id, 'brake');
  ok(`plane: braking hard in a 100 km/h corner rotates the ${id} a little, no spin (0-30 deg more)`, !p.spun && p.pk >= 0 && p.pk < 30, f(p.pk, 1) + ' deg');
}
{
  const N = HN.longi('rally'), S = HC.longi('rally');
  ok('plane: straight braking from 150 km/h does not rotate the car (< 1 deg)', N.bmax < 1, f(N.bmax, 2) + ' deg');
  ok('plane: the same engine and brakes as cs (0-100 km/h, 100-0 km/h within 2 %)', Math.abs(N.t100 / S.t100 - 1) < 0.02 && Math.abs(N.d100 / S.d100 - 1) < 0.02,
    `0-100 ${f(N.t100)} s (cs ${f(S.t100)}), 100-0 ${f(N.d100, 1)} m (cs ${f(S.d100, 1)})`);
}
{ // the throttle in a corner, kaze (FR): the low assist lets the tail out more than the high one
  const thrRot = (assist) => { const c = HN.mkCar('kaze', { v: 80, assist }); for (let i = 0; i < 3 / DT; i++) HN.step(c, { st: 0.8, thr: 'hold' }); const b0 = Math.abs(c.beta); let mx = 0;
    for (let i = 0; i < 1.2 / DT; i++) { HN.step(c, { st: 0.8, thr: 1 }); mx = Math.max(mx, Math.abs(c.beta) - b0); } return mx * D; };
  const lo = thrRot(0), hi = thrRot(2);
  ok('plane: full throttle in a corner turns the KAZE RS (FR) more with the low drift assist than with the high one', lo > hi + 2, `low +${f(lo, 1)} deg, high +${f(hi, 1)} deg`);
}

// ---- full lock on the buttons; the low assist's throttle and brakes ----
{
  const lock = (id, kmh, assist, H = HN) => { const c = H.mkCar(id, { v: kmh, assist, digital: true }); for (let i = 0; i < 0.3 / DT; i++) H.step(c, { st: 0, thr: 'hold' });
    let mx = 0; for (let i = 0; i < 3 / DT; i++) { H.step(c, { st: 1, thr: 'hold' }); mx = Math.max(mx, Math.abs(c.beta)); } return mx * D; };
  const ids = ['pico', 'kaze', 'rally', 'formula', 'truck', 'miska'], hi = [], lo = [];
  for (const id of ids) { for (const v of [60, 110, 160]) hi.push([id + '@' + v, lock(id, v, 2), lock(id, v, 2, HC)]); lo.push([id, lock(id, 110, 0)]); }
  const wH = hi.reduce((a, b) => b[1] > a[1] ? b : a), wL = lo.reduce((a, b) => b[1] > a[1] ? b : a);
  const wN = hi.reduce((a, b) => b[1] < a[1] ? b : a), wC = hi.reduce((a, b) => Math.abs(b[1] - b[2]) > Math.abs(a[1] - a[2]) ? b : a);
  ok('plane: full lock on the buttons, assist high: every car slides into the corner as far as in cs (the peak within 1.5 deg, at most 32), low assist at 110 km/h < 35 deg', Math.abs(wC[1] - wC[2]) <= 1.5 && wH[1] <= 32 && wL[1] < 35,
    `high: ${f(wN[1], 1)} (${wN[0]}) to ${f(wH[1], 1)} deg (${wH[0]}), the furthest from cs ${f(wC[1], 1)} against ${f(wC[2], 1)} (${wC[0]}); low: most ${f(wL[1], 1)} deg (${wL[0]})`);
  const ped = (id, what, H = HN) => { const c = H.mkCar(id, { v: what === 'thr' ? 70 : 100, assist: 0 }); for (let i = 0; i < 3 / DT; i++) H.step(c, { st: 0.7, thr: 'hold' }); const b0 = Math.abs(c.beta); let mx = 0, sp = 0;
    for (let i = 0; i < 1.5 / DT; i++) { H.step(c, { st: 0.7, thr: what === 'thr' ? 1 : 0, brk: what === 'brk' ? 1 : 0 }); mx = Math.max(mx, Math.abs(c.beta) - b0); sp = Math.max(sp, Math.abs(c.beta)); } return { d: mx * D, sp: sp > 1.2 }; };
  const mu = ped('muscle', 'thr'), mc = ped('muscle', 'thr', HC), fo = ped('formula', 'thr'), pb = ped('pico', 'brk'), mb = ped('miska', 'brk');
  ok('plane, low assist: full throttle in a corner steps the V8\'s tail out (at least as far as in cs, up to 45 deg), no spin (nor the formula\'s)', mu.d >= mc.d && mu.d <= 45 && !mu.sp && !fo.sp, `V8 +${f(mu.d, 1)} deg (cs +${f(mc.d, 1)}), formula +${f(fo.d, 1)} deg`);
  ok('plane, low assist: braking hard in a corner spins neither the front-driven PICO nor the rear-engined MIŠKA', !pb.sp && !mb.sp, `PICO +${f(pb.d, 1)} deg, MIŠKA +${f(mb.d, 1)} deg`);
}

// ---- the body's slide in a corner; the sliding style ----
{
  const taus = [['kaze', 80], ['rally', 110], ['formula', 140], ['truck', 70]].map(([id, v]) => { const r = HN.steady(id, v, 0.6); return [id, r.tau, HC.steady(id, v, 0.6).tau]; });
  const lo = taus.reduce((a, b) => b[1] < a[1] ? b : a), hi = taus.reduce((a, b) => b[1] > a[1] ? b : a);
  ok('plane: the body slides in a steady corner as in cs: 0.2-0.5 s x the path rate (the video: ~0.3 deg per deg/s), within 0.05 s of cs\'s', lo[1] >= 0.2 && hi[1] <= 0.5 && taus.every(([, t, tc]) => Math.abs(t - tc) <= 0.05), taus.map(([id, t, tc]) => `${id} ${f(t)} s (cs ${f(tc)})`).join(', '));
  const turn = (id, sl) => { const c = HN.mkCar(id, { v: 80, digital: true }); if (sl) c.nvSl = true; for (let i = 0; i < 0.3 / DT; i++) HN.step(c, { st: 0, thr: 'hold' });
    let b03 = 0, b025 = 0, mx = 0; for (let i = 0; i < 3 / DT; i++) { HN.step(c, { st: 0.6, thr: 'hold' }); const b = Math.abs(c.beta) * D; if (i === Math.round(0.3 / DT)) b03 = b; if (i === Math.round(0.25 / DT)) b025 = b; mx = Math.max(mx, b); }
    return { b03, b025, end: Math.abs(c.beta) * D, mx }; };
  const k = turn('kaze', false);
  ok('plane: the slide in phase with the turn (0.3 s into a turn-in at least half of the steady slide)', k.b03 >= 0.5 * k.end, `${f(k.b03, 1)} of ${f(k.end, 1)} deg`);
  const lockS = (id) => { const c = HN.mkCar(id, { v: 60, digital: true }); c.nvSl = true; for (let i = 0; i < 0.3 / DT; i++) HN.step(c, { st: 0, thr: 'hold' });
    let mx = 0; for (let i = 0; i < 3 / DT; i++) { HN.step(c, { st: 1, thr: 'hold' }); mx = Math.max(mx, Math.abs(c.beta) * D); } return mx; };
  const sl = ['kaze', 'formula', 'truck'].map(id => [id, lockS(id)]), sk = turn('kaze', true);
  ok('the sliding style: full lock at 60 km/h 35-60 deg, no spin; ahead of the turn (more slide 0.25 s into it than the normal style)', sl.every(([, b]) => b >= 35 && b <= 60) && sk.b025 > k.b025 + 3,
    sl.map(([id, b]) => `${id} ${f(b, 1)} deg`).join(', ') + `; 0.25 s in: ${f(sk.b025, 1)} deg (normal ${f(k.b025, 1)})`);
}

// ---- the grass: two wheels on it (z > 0), coasting from 100 km/h, the steer holding the line; slicks on the makadam ----
{
  const plane = (sf) => ({ hasElev: false, def: {}, open: false, rings: [], altC: [], query(x, z, h, o) { o = o || {}; Object.assign(o, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }); return o; },
    surface(q) { return q.d > 0 ? sf : 0; } });
  const run = (sf) => { const T = plane(sf), c = new C.Car(C.MODELS.find(m => m.id === 'rally'), { isPlayer: true, phys: 'nova', assist: 2 }); c.place(0, 0, 0); c.locked = false; c.vx = 100 / 3.6; c.gear = 4;
    const om = []; let pa = 0, v1 = 0, v2 = 0;
    for (let i = 0; i < 2.5 / DT; i++) { c.inSteer = c.steer = Math.max(-1, Math.min(1, -0.25 * c.z - 0.15 * c.vz)); c.inThr = 0; c.inBrk = 0; c.step(DT, T); const a = Math.atan2(c.vz, c.vx); om.push((a - pa) / DT * D); pa = a;
      if (i === Math.round(0.5 / DT)) v1 = Math.hypot(c.vx, c.vz); if (i === Math.round(1 / DT)) v2 = Math.hypot(c.vx, c.vz); }
    let s2 = 0, n = 0; for (let i = 60; i < om.length - 60; i++) { let m = 0; for (let j = i - 60; j <= i + 60; j++) m += om[j]; m /= 121; s2 += (om[i] - m) ** 2; n++; }
    return { dec: (v1 - v2) / 0.5 / 9.81, rms: Math.sqrt(s2 / n) }; };
  const a = run(0), g = run(2);
  ok('grass, two wheels on it at 100 km/h: 0.08-0.18 g more slowing than on the asphalt, the car fidgets (rms of its turn > 1.5 deg/s; asphalt < 0.3)', g.dec - a.dec >= 0.08 && g.dec - a.dec <= 0.18 && g.rms > 1.5 && a.rms < 0.3,
    `+${f(g.dec - a.dec)} g, rms ${f(g.rms, 1)} deg/s (asphalt ${f(a.rms, 1)})`);
  const ay = (H, id) => { H.surf(5); const r = H.steady(id, 70, 1.0).ay; H.surf(0); return r; };
  const fN = ay(HN, 'formula'), fS = ay(HC, 'formula'), lN = ay(HN, 'lm'), lS = ay(HC, 'lm');
  ok('slicks on the makadam: the formula and the prototype corner about as hard as in cs (0.95-1.15 x; 70 km/h, full lock)', [fN / fS, lN / lS].every(r => r >= 0.95 && r <= 1.15),
    `formula ${f(fN)} g (cs ${f(fS)}), prototype ${f(lN)} g (cs ${f(lS)})`);
  const d100 = (H, id, sf) => { H.surf(sf); const r = H.longi(id).d100; H.surf(0); return r; };
  const br = ['kaze', 'rally', 'titan'].map(id => { const as = d100(HN, id, 0); return { id, gr: d100(HN, id, 2) / as, tall: d100(HN, id, 9) / as, sand: d100(HN, id, 3) / as, pud: d100(HN, id, 6) / d100(HN, id, 5), mak: d100(HN, id, 5) / as, makC: d100(HN, id, 5) / d100(HC, id, 5), hard: [0, 7, 8].map(sf => Math.abs(d100(HN, id, sf) - d100(HC, id, sf))) }; });
  ok('the brakes on loose ground (100-0 km/h): longer than on the asphalt on the grass (1.1-1.5 x) and on the sand (1.2-1.7 x), in a puddle no shorter than on the makadam beside it (0.9 x or more)',
    br.every(r => r.gr >= 1.1 && r.gr <= 1.5 && r.tall >= 1 && r.tall <= 1.5 && r.sand >= 1.2 && r.sand <= 1.7 && r.pud >= 0.9),
    br.map(r => `${r.id} grass ${f(r.gr)} x, tall ${f(r.tall)} x, sand ${f(r.sand)} x, puddle ${f(r.pud)} x`).join('; '));
  ok('the brakes on the makadam (100-0 km/h): a little longer than on the asphalt (1.02-1.15 x) and about a tenth longer than in cs (1.05-1.15 x); on the hard ground as in cs (within 5 cm)',
    br.every(r => r.mak >= 1.02 && r.mak <= 1.15 && r.makC >= 1.05 && r.makC <= 1.15 && r.hard.every(v => v < 0.05)),
    br.map(r => `${r.id} ${f(r.mak)} x the asphalt, ${f(r.makC)} x cs; hard ground ${r.hard.map(v => v.toFixed(2)).join('/')} m off cs`).join('; '));
}

// ---- the Kolibri's own tyres (Car.kt, as cs): worn tyres corner less hard, a burning one less still ----
{
  const ay = (w, hot) => { const c = HN.mkCar('kaze', { v: 80 }); c.kt = { w: [w, w, w, w], d: [0, 0, 0, 0], hot, cold: 0, d0: 0, g: [1, 1, 1, 1, 1] };
    for (let i = 0; i < 4 / DT; i++) HN.step(c, { st: 1, thr: 'hold' }); return Math.abs(c.wPath) * Math.hypot(c.vx, c.vz) / 9.81; };
  const a0 = ay(0, -1), a1 = ay(1, -1), a2 = ay(0, 0);
  ok('the Kolibri\'s tyres with the new physics: worn ones corner less hard, a burning one less than new ones', a1 < a0 - 0.05 && a2 < a0 - 0.05, `new ${f(a0)} g, worn ${f(a1)} g, one burning ${f(a2)} g`);
}

// ---- Preizkus: tekmeci in trki (Core.setTest): the settings over either physics, nothing by default ----
{
  const all = () => Object.keys(C.TX).every(k => C.TX[k] === null);
  C.setTest({ cE: 0.3, aiSpr: 'x', aiPush: NaN, cMu: null }); const part = C.TX.cE === 0.3 && C.TX.aiSpr === null && C.TX.aiPush === null && C.TX.cMu === null; C.setTest(null);
  ok('Preizkus: nothing set by default, only numbers taken, setTest(null) clears them all', all() && part, JSON.stringify(C.TX));
  const test = (tx, fn) => { C.setTest(tx || null); try { return fn(); } finally { C.setTest(null); } };
  // the field: the paces' spread and the fastest one the same
  const sp = (phys, tx) => test(tx, () => { Math.random = seeded(5); const T = new C.Track(C.TRACKS.find(d => d.id === 'spa')), r = new C.Race(T, { numAI: 12, playerGrid: 13, laps: 1, phys, seed: 4, difficulty: 1 }), k = r.cars.filter(c => !c.isPlayer).map(c => c.skill); return [Math.min(...k), Math.max(...k)]; });
  const s0 = sp('cs'), s1 = sp('cs', { aiSpr: 0.3 }), s2 = sp('nova', { aiSpr: 1 }), s3 = sp('nova');
  ok('Preizkus: the rivals\' pace spread (aiSpr): 0.3 of the classic\'s with 0.3, the new physics\' own 0.6 by default and the classic\'s with 1, the fastest always the same',
    Math.abs((s1[1] - s1[0]) / (s0[1] - s0[0]) - 0.3) < 0.05 && Math.abs((s2[1] - s2[0]) - (s0[1] - s0[0])) < 1e-9 && Math.abs((s3[1] - s3[0]) / (s0[1] - s0[0]) - C.NVK.aiSpr) < 0.05 && [s1, s2, s3].every(x => Math.abs(x[1] - s0[1]) < 0.01),
    `classic ${f(s0[0], 3)}-${f(s0[1], 3)}, 0.3: ${f(s1[0], 3)}-${f(s1[1], 3)}, new 1: ${f(s2[0], 3)}-${f(s2[1], 3)}, new: ${f(s3[0], 3)}-${f(s3[1], 3)}`);
  // races on Spa (12 rivals, 150 s): the rivals' wheel on a kerb, and how much of the time a car is within half a second behind another
  const spa = (phys, tx) => test(tx, () => { Math.random = seeded(64); const T = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
    const race = new C.Race(T, { numAI: 12, playerGrid: 13, laps: 5, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys, chars: true, slip: true }); race.start();
    let kerb = 0, tot = 0, near = 0, nearN = 0;
    for (let k = 1; k <= 150 / DT; k++) { Math.random = seeded(1000 + k); C.aiControl(race.player, race, DT); race.step(DT);
      for (const c of race.cars) if (!c.isPlayer && k * DT > 8) { tot++; if (c.onCurb) kerb++; }
      if (k * DT > 10 && k % 12 === 0) for (const c of race.cars) { if (c.speed < 8 || c.isPlayer) continue; let nd = 1e9; for (const o of race.cars) { const d = o.dist - c.dist; if (o !== c && d > 0 && d < nd) nd = d; } nearN++; if (nd / c.speed < 0.5) near++; } }
    return { kerb: kerb / tot, near: near / nearN }; });
  const rcs = spa('cs'), rck = spa('cs', { aiKerb: 1.2 }), rnv = spa('nova'), rnk = spa('nova', { aiKerb: 0 }), rtight = spa('cs', { aiSpr: 0.3, aiPush: 0.04, aiSide: 0.15, aiFol: 1.5 });
  ok('Preizkus: the rivals over the kerbs (aiKerb): the classic physics 6 % of the time or more with 1.2, under 3 % by default; the new physics under 3 % with 0, 6 % or more by default',
    rck.kerb >= 0.06 && rcs.kerb < 0.03 && rnv.kerb >= 0.06 && rnk.kerb < 0.03, `classic ${f(rcs.kerb * 100, 1)} % -> ${f(rck.kerb * 100, 1)} %, new ${f(rnv.kerb * 100, 1)} % -> ${f(rnk.kerb * 100, 1)} %`);
  ok('Preizkus: a close train (aiSpr 0.3, aiPush 0.04, aiSide 0.15, aiFol 1.5) on the classic physics: a car within half a second behind another 8 points of the time more than by default',
    rtight.near >= rcs.near + 0.08, `${f(rcs.near * 100, 1)} % -> ${f(rtight.near * 100, 1)} %`);
}

// ---- the rivals' pace ----
{
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa')), sk = (phys) => { const r = new C.Race(T, { numAI: 12, playerGrid: 13, laps: 1, phys, seed: 4, difficulty: 1 }); const s = r.cars.filter(c => !c.isPlayer).map(c => c.skill); return [Math.min(...s), Math.max(...s)]; };
  const n = sk('nova'), s = sk('cs');
  ok(`the rivals' pace (NVK.aiSpr): spread ${C.NVK.aiSpr} as far as in cs, the fastest the same`, Math.abs((n[1] - n[0]) / (s[1] - s[0]) - C.NVK.aiSpr) < 0.12 && Math.abs(n[1] - s[1]) < 0.01,
    `nova ${f(n[0], 3)}-${f(n[1], 3)}, cs ${f(s[0], 3)}-${f(s[1], 3)}`);
}

// ---- the kerbs: a plane with a kerb on the right (+z side) from x 20 m to 40 m, the car runs along x with its right wheels on it ----
{
  const kerb = { hasElev: false, def: {}, open: false, rings: [], altC: [],
    query(x, z, h, o) { o = o || {}; Object.assign(o, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }); return o; },
    surface(q) { return q.s > 20 && q.s < 40 && q.d > 0.3 ? 1 : 0; } };
  const run = (phys) => { const H = phys === 'nova' ? HN : HC, c = H.mkCar('rally', { v: 60 }); c.place(0, 0, 0); c.locked = false; c.vx = 60 / 3.6; let yMax = 0, rAt = 0, y60 = 0;
    for (let i = 0; i < 3 / DT; i++) { c.inSteer = 0; c.inThr = 0.3; c.inBrk = 0; c.step(DT, kerb); const y = c.nvY || 0; if (y > yMax) { yMax = y; rAt = c.nvR || 0; } if (c.x > 60) y60 = Math.max(y60, Math.abs(y)); }
    return { yMax, rAt, y60, onCurb: c.onCurb }; };
  const n = run('nova'), s = run('cs');
  ok('kerbs: the wheels on one lift the nova car a little (2-8 cm), the body rolled away from them, and it settles past it (< 5 mm)', n.yMax > 0.02 && n.yMax < 0.08 && n.rAt < 0 && n.y60 < 0.005,
    `lift ${f(n.yMax * 100, 1)} cm, roll ${f(n.rAt * D, 2)} deg, past it ${f(n.y60 * 1000, 1)} mm`);
  ok('kerbs: a cs car is never lifted', s.yMax === 0, 'lift ' + s.yMax);
}

// ---- car contacts ----
{
  const rear = (phys) => { const H = phys === 'nova' ? HN : HC, A = H.mkCar('rally', { v: 72 }), B = H.mkCar('rally', { v: 36 }); A.place(0, 0, 0); A.vx = 20; B.place(A.m.len + 0.05, 0, 0); B.vx = 10;
    C.setTest({ cv: 5 }); try { const imp = C.carCollide(B, A); return { imp, part: (B.vx - A.vx) / 10 }; } finally { C.setTest(null); } };   // (Trki med avti: Stara, the old knock with each physics' own numbers)
  const n = rear('nova'), s = rear('cs');
  ok('car contacts, the old knock (Stara): a rear-end knock bounces the cars apart (nova: they part at 0.3 of the closing speed or more, more than cs)', n.part >= 0.3 && n.part > s.part + 0.15, `nova ${f(n.part)}, cs ${f(s.part)} of the closing speed`);
  const corner = (phys) => { const H = phys === 'nova' ? HN : HC, A = H.mkCar('rally', { v: 0 }), B = H.mkCar('rally', { v: 0 }); A.place(0, 0, 0); A.vx = 15; B.place(A.m.len * 0.85, A.m.wid * 0.7, 0); B.vx = 10;
    C.setTest({ cv: 5 }); try { C.carCollide(B, A); return B.w; } finally { C.setTest(null); } };
  const wn = corner('nova'), ws = corner('cs');
  ok('car contacts, the old knock (Stara): a knock on a rear corner turns the car hit (nova > 0.2 rad/s; cs no yaw from it)', Math.abs(wn) > 0.2 && Math.abs(ws) < 1e-9, `nova ${f(wn)} rad/s, cs ${f(ws, 3)} rad/s`);
}
{ // the walls: the same impulse for both physics (a car at 25 m/s, 20 deg into a wall)
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
  const hit = (phys) => { const c = new C.Car(C.MODELS[4], { phys }); const i = 200, s = i * T.ds, br = T.br[i];
    c.place(T.px[i] - T.nx[i] * (br - 0.5), T.pz[i] - T.nz[i] * (br - 0.5), Math.atan2(T.tz[i], T.tx[i]) - 0.35); c.q.i = i; T.query(c.x, c.z, i, c.q);
    const v = 25, h = c.h; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.w = 0.2; c.wq.forEach(q => q.i = -1); for (let k = 0; k < 30; k++) { c.x += c.vx / 120; c.z += c.vz / 120; T.query(c.x, c.z, c.q.i, c.q); C.wallCollide(c, T); }
    return [c.x, c.z, c.vx, c.vz, c.w].map(x => x.toFixed(6)).join(','); };
  const a = hit('nova'), b = hit('cs');
  ok('walls: the same knock off the barrier for both physics (the user\'s: keep it so)', a === b, a === b ? 'identical' : `nova ${a} / cs ${b}`);
}

// ---- moving off uphill (NVK.hillA): full throttle from a standstill at the track's steepest place, 25 m or 20 s ----
{
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa')); let at = 0, top = -1;
  for (let k = 20; k < T.N - 20; k++) if (T.grade[k] > top) { top = T.grade[k]; at = k; }
  const off = (id, phys, wx) => { Math.random = seeded(3);
    const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === id), assist: 2, seed: 5, phys, ...wx }), P = race.player; race.start();
    for (let k = 0; k < 4 / DT; k++) race.step(DT);
    P.x = P.px = T.px[at]; P.z = P.pz = T.pz[at]; P.h = P.ph = Math.atan2(T.tz[at], T.tx[at]); P.vx = P.vz = P.w = P.vl = P.vt = 0; P.gear = 1; P.lch = null; P.q.i = at; for (const w of P.wq) w.i = at;   // (no late press of the race's start: LAUNCH)
    const x = P.x, z = P.z, way = () => (P.x - x) * T.tx[at] + (P.z - z) * T.tz[at]; let t = 0;
    for (; t < 20 && way() < 25; t += DT) { P.inThr = 1; P.inBrk = P.inSteer = P.steer = 0; race.step(DT); }
    return { d: way(), t }; };
  const n = off('titan', 'nova', { rain: 1 }), s = off('titan', 'cs', { rain: 1 }), kn = off('kaze', 'nova', { rain: 1 }), ks = off('kaze', 'cs', { rain: 1 });
  ok(`hill: a truck moves off in the rain on Spa's steepest climb (${f(top * 100, 0)} %: 25 m within 10 s; cs rolls back)`, n.d >= 25 && n.t < 10 && s.d < 0, `nova ${f(n.d, 1)} m in ${f(n.t, 1)} s, cs ${f(s.d, 1)} m in ${f(s.t, 1)} s`);
  ok('hill: a car, with the grip for it, moves off there as in cs (25 m within 2 %)', kn.d >= 25 && ks.d >= 25 && Math.abs(kn.t / ks.t - 1) < 0.02, `nova ${f(kn.t, 2)} s, cs ${f(ks.t, 2)} s`);
}

// ---- crests and dips (NVK.gz, NVK.aiGz) ----
{
  const G = 9.81, V = 100 / 3.6, bend = (g) => g * G / (V * V);   // the road's bend at which the load at 100 km/h changes by g
  const road = (curv, hilly = true) => ({ hasElev: hilly, def: {}, open: false, rings: [], altC: [], surface: () => 0,
    query: (x, z, h, o = {}) => Object.assign(o, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }),
    elevAt: (s, o = {}) => Object.assign(o, { y: 0, grade: 0, curv }) });
  const start = (H, id) => { const c = H.mkCar(id, { v: 100 }); c.place(0, 0, 0); c.locked = false; c.vx = V; return c; };
  const turn = (H, id, T) => { const c = start(H, id); let om = 0, n = 0, vm = 0;   // full lock, the speed held: the path's turn over the last 0.5 s of 1.5
    for (let i = 0; i < 1.5 / DT; i++) { const v = Math.hypot(c.vx, c.vz), a = Math.atan2(c.vz, c.vx); c.inSteer = c.steer = Math.min(1, i * DT * 6); c.inThr = Math.max(0, Math.min(1, 0.3 + V - v)); c.inBrk = 0; c.step(DT, T);
      if (i > 1 / DT) { const d = Math.atan2(c.vz, c.vx) - a; om += Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / DT; vm += v; n++; } }
    return { g: om / n * vm / n / G, x: c.x, z: c.z }; };
  const stop = (H, id, T) => { const c = start(H, id); for (let t = 0; t < 15 && Math.hypot(c.vx, c.vz) > 0.3; t += DT) { c.inBrk = 1; c.inThr = c.inSteer = 0; c.step(DT, T); } return c.x; };
  for (const id of ['kaze', 'titan']) {
    const all = (H, q) => [0, bend(-0.5), bend(0.4)].map(cv => q(H, id, road(cv))), [n0, nU, nD] = all(HN, turn), [s0, sU, sD] = all(HC, turn), p = turn(HN, id, road(0, false));
    const [b0, bU, bD] = all(HN, stop), [q0, qU, qD] = all(HC, stop);
    ok(`crest ${id}: 0.5 g lighter it corners at 0.45-0.6x the grip of a flat road, 0.4 g heavier in a dip at 1.25-1.45x`, nU.g / n0.g > 0.45 && nU.g / n0.g < 0.6 && nD.g / n0.g > 1.25 && nD.g / n0.g < 1.45, `flat ${f(n0.g)} g, crest ${f(nU.g)}, dip ${f(nD.g)}`);
    ok(`crest ${id}: 100-0 km/h over it 1.2-1.4x as far as on a flat road, in a dip 0.8-0.92x`, bU / b0 > 1.2 && bU / b0 < 1.4 && bD / b0 > 0.8 && bD / b0 < 0.92, `${f(b0, 1)} m, crest ${f(bU, 1)}, dip ${f(bD, 1)}`);
    ok(`crest ${id}: a flat road among hills is the plane to the bit; cs minds neither a crest nor a dip`, n0.x === p.x && n0.z === p.z && s0.x === sU.x && s0.z === sU.z && s0.x === sD.x && s0.z === sD.z && q0 === qU && q0 === qD, `cs ${f(s0.g)} g, ${f(q0, 1)} m`);
  }
  // the same in the rain, and with a trailer behind (the review of 27. 12.: the two cases the checks above leave out)
  {
    Math.random = seeded(9); const P = new C.Race(new C.Track(C.TRACKS.find(d => d.id === 'spa')), { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[0], assist: 2, seed: 5, phys: 'nova', rain: 1 }).player;
    const roads = [0, bend(-0.5), bend(0.4)], all = (H, id, q) => roads.map(cv => q(H, id, road(cv))), rain = (on) => { for (const H of [HN, HC]) H.wear(on ? (c) => { c.wet = P.wet; c.wx = { ...P.wx }; } : null); };
    // a swerve to full lock there and back, hard on the brakes: how far the trailer swings out of line, and how far it still is when they stand
    const swerve = (H, id, T) => { const c = start(H, id), out = () => { const a = c.tl.h - c.h; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * D; }; let top = 0;
      for (let t = 0; t < 15 && Math.hypot(c.vx, c.vz) > 0.3; t += DT) { c.inBrk = 1; c.inThr = 0; c.inSteer = t < 0.6 ? 1 : t < 1.2 ? -1 : 0; c.steer += Math.max(-6 * DT, Math.min(6 * DT, c.inSteer - c.steer)); c.step(DT, T); top = Math.max(top, out()); }
      return { top, end: out() }; };
    const [d0] = all(HN, 'kaze', stop), [t0, tU, tD] = all(HN, 'cisterna', stop), [u0, uU, uD] = all(HC, 'cisterna', stop), dry = all(HN, 'cisterna', swerve);
    rain(1); const [b0, bU, bD] = all(HN, 'kaze', stop), [q0, qU, qD] = all(HC, 'kaze', stop), wet = all(HN, 'cisterna', swerve); rain(0);
    ok('crest kaze in the rain: 100-0 km/h over it 1.2-1.4x as far as on a wet flat road, in a dip 0.8-0.92x; cs minds neither', b0 > d0 * 1.2 && bU / b0 > 1.2 && bU / b0 < 1.4 && bD / b0 > 0.8 && bD / b0 < 0.92 && q0 === qU && q0 === qD, `${f(b0, 1)} m (dry ${f(d0, 1)}), crest ${f(bU, 1)}, dip ${f(bD, 1)}`);
    ok('crest cisterna, a trailer behind: 100-0 km/h over it 1.1-1.4x as far as on a flat road, in a dip 0.9-0.99x; cs minds neither', tU / t0 > 1.1 && tU / t0 < 1.4 && tD / t0 > 0.9 && tD / t0 < 0.99 && u0 === uU && u0 === uD, `${f(t0, 1)} m, crest ${f(tU, 1)}, dip ${f(tD, 1)}`);
    ok('crest cisterna: a swerve there and back hard on the brakes, dry or wet: over a crest the trailer swings out less than on a flat road, in a dip at most 40 deg, and it is back in line (10 deg) when it stands', [dry, wet].every(([a, b, c]) => b.top < a.top && c.top < 40 && [a, b, c].every(o => o.top > 5 && o.end < 10)),
      [dry, wet].map((o, i) => `${i ? 'wet' : 'dry'} ${o.map(x => f(x.top, 0)).join('/')} deg, at the end ${o.map(x => f(x.end, 0)).join('/')}`).join('; '));
  }
  Math.random = seeded(4);
  const T = new C.Track(C.TRACKS.find(d => d.id === 'santoantao')), kg = C.NVK.aiGz;
  const mk = () => new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 12, difficulty: 1, phys: 'nova' });
  C.NVK.aiGz = null; const v0 = Float32Array.from(mk().vprof); C.NVK.aiGz = kg;
  const race = mk(); let up = 1, dn = 1, k0 = 0; for (let i = 0; i < T.N; i++) if (v0[i] > 1) { const q = race.vprof[i] / v0[i]; if (q < up) up = q, k0 = i; dn = Math.max(dn, q); }
  ok('crest santoantao: the drivers go slower at its sharpest one than without reckoning with it (0.5-0.8x), and faster in its deepest dip (1.1-1.4x)', up > 0.5 && up < 0.8 && dn > 1.1 && dn < 1.4, `${f(up)}x at ${f(k0 * T.len / T.N, 0)} m, up to ${f(dn)}x`);
  race.start(); let hard = 0, brush = 0, nan = false;
  for (let k = 1; k <= 400 / DT && race.cars.some(c => !c.finished); k++) { Math.random = seeded(5000 + k); C.aiControl(race.player, race, DT); race.step(DT);
    for (const c of race.cars) { if (!Number.isFinite(c.x + c.z + c.vx + c.vz)) nan = true; if (c.finished) continue; if (c.hitWall > 3) hard++; else if (c.hitWall > 0) brush++; c.hitWall = 0; } }
  ok('crest santoantao: a race of two laps, 13 cars: all finish, nobody hits a wall hard', !nan && race.cars.every(c => c.finished) && !hard, `${hard} hard, ${brush} light contact steps`);
}

// ---- races ----
function pack(tid, phys, tx) {
  C.setTest(tx || null); Math.random = seeded(64);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid));
  const race = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 5, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys });
  race.start();
  const pc = new Map(), ps = new Map(); let hits = 0, slides = 0, nan = false, kerb = 0, tot = 0;
  for (let k = 1; k <= 150 / DT; k++) {
    Math.random = seeded(1000 + k);
    C.aiControl(race.player, race, DT); race.step(DT);
    for (const c of race.cars) { if (!Number.isFinite(c.x + c.z + c.vx + c.vz + c.w)) nan = true;
      const h = c.hitCar > 3; if (h && !pc.get(c)) hits++; pc.set(c, h); c.hitCar = 0;
      const sl = Math.abs(c.beta || 0) > 0.7 && c.speed > 8; if (sl && !ps.get(c)) slides++; ps.set(c, sl);
      if (!c.isPlayer) { tot++; if (c.onCurb) kerb++; } }
  }
  C.setTest(null);
  return { hits, slides, nan, moving: race.cars.filter(c => c.speed > 5).length, n: race.cars.length, kerb: kerb / tot };
}
for (const tid of ['spa', 'bathurst']) {
  const n = pack(tid, 'nova'), s = pack(tid, 'cs');
  ok(`race ${tid}: nothing NaN, every car moving, knocks between cars <= 1.5x cs's + 20, slides past 40 deg <= 6`, !n.nan && n.moving === n.n && n.hits <= 1.5 * s.hits + 20 && n.slides <= 6,
    `nova ${n.hits} knocks, ${n.slides} slides, ${n.moving}/${n.n} moving; cs ${s.hits} knocks, ${s.slides} slides`);
  ok(`race ${tid}: the rivals over the kerbs (a wheel on one 6 % of the time or more; cs under 3 %)`, n.kerb >= 0.06 && s.kerb < 0.03, `nova ${f(n.kerb * 100, 1)} %, cs ${f(s.kerb * 100, 1)} %`);
}
{
  const lap = (phys) => { Math.random = seeded(5); const T = new C.Track(C.TRACKS.find(d => d.id === 'bathurst'));
    const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 3, difficulty: 1, damage: 2, phys }); race.start(); const P = race.player;
    for (let k = 1; k <= 400 / DT && P.lapTimes.length < 2; k++) { Math.random = seeded(1000 + k); C.aiControl(P, race, DT); race.step(DT); } return P.lapTimes[1]; };
  const n = lap('nova'), s = lap('cs');
  ok('race bathurst: the autopilot\'s flying lap alone within 4 % of cs\'s', n > 0 && Math.abs(n / s - 1) < 0.04, `nova ${f(n, 1)} s, cs ${f(s, 1)} s`);
}

let bad = 0;
console.log('== nova fizika (Fizika vožnje: Nova)');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
