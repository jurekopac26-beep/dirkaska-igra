// Physics Test V1 (the branch physics-test-v1): the measurements of the 'nova' physics in dry summer weather, the same tests for the
// original (main) and for the new model, so the two can be compared number by number.
//
//   node tools/nova/v1-meritve.js <out.json> [--oznaka prej|potem] [--del ravnina,krogi,ai,flota] [--vozila pico,kaze,...] [--vzporedno 4]
//   GAME_ROOT=<a checkout of main> node tools/nova/v1-meritve.js prej.json --oznaka prej     (the original: the same tool, main's game code)
//
// Everything is measured from the cars' positions and speeds (the path's turn rate, the speed's change), not from the model's own
// numbers, so the same definitions hold for both models. Nothing here is estimated: a test that could not be run says so (ni: the reason).
//   ravnina: a flat, endless plane of one surface (or of zones): the largest side acceleration (a slow steering ramp at a held speed),
//            100-0 km/h, 0-100 km/h, the balance at the limit (understeer / oversteer), pedals in a corner, a sine with dwell, a step,
//            the handbrake (the steer held; and a driver who catches the slide), a knock on a straight and the catch, kerbs / grass /
//            gravel, a split surface and a run wide onto the grass and back
//   krogi:   Jezero and Toskana alone on the track, the game's own autopilot (aiControl) at the wheel: a standing lap and five flying laps
//            in a row; first with the game's speed profile as it is (profil 1.00), then with the profile's corner and brake limits scaled
//            (the race's own options aiLatA, aiBrakeA) and searched for the fastest clean five laps: the same search for both models
//   ai:      races with rivals (unchanged AI and profile): their laps, rescues, wall and car knocks, spins, time off the road
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const HERE = path.resolve(__dirname, '..', '..');
const { loadCore, ROOT } = require(path.join(HERE, 'tests', 'lib', 'core.js'));   // (GAME_ROOT: the game code under test)
const C = loadCore();
const DT = 1 / 120, G = 9.81, D = 180 / Math.PI;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const PARTS = arg('--del', 'ravnina,krogi,ai').split(',');
// the six vehicles: one of each kind the game has (its own cars; the kind is the tester's label)
const SIX = [['pico', 'cestni avto (FF)'], ['kaze', 'sportni RWD'], ['vortex', 'sportni AWD'], ['tiger', 'GT dirkalnik'], ['formula', 'formula'], ['titan', 'tovornjak']];
const IDS = arg('--vozila', '') ? arg('--vozila', '').split(',') : SIX.map(x => x[0]);
const KIND = (id) => (SIX.find(x => x[0] === id) || [id, ''])[1];
const MODEL = (id) => C.MODELS.find(m => m.id === id);
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrapPi = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const r = (x, d = 3) => x == null || !Number.isFinite(x) ? null : +x.toFixed(d);
const mean = (a, i0 = 0, i1 = a.length) => { let s = 0, n = 0; for (let i = Math.max(0, i0); i < Math.min(a.length, i1); i++) { s += a[i]; n++; } return n ? s / n : NaN; };
const sd = (a) => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)) : 0; };
// the largest mean over a window of w samples (and where)
function maxWin(a, w, ok) { let best = -1e9, at = -1, s = 0, n = 0; const q = [];
  for (let i = 0; i < a.length; i++) { if (ok && !ok(i)) { s = 0; n = 0; q.length = 0; continue; } q.push(a[i]); s += a[i]; n++; if (n > w) { s -= q.shift(); n--; } if (n === w && s / w > best) { best = s / w; at = i; } }
  return { v: best === -1e9 ? NaN : best, at }; }

// ---------------------------------------------------------------- the flat plane
// surfaces: Core's CSSURF index (0 asphalt, 1 kerb, 2 grass, 3 gravel); zone(x, z) gives each wheel's own
function world(zone) {
  return { hasElev: false, def: {}, open: false,
    query(x, z, h, o) { o = o || {}; o.i = 0; o.a = 0; o.s = x; o.d = z; o.tx = 1; o.tz = 0; o.nx = 0; o.nz = 1; o.x = x; o.z = z; o.bl = 1e9; o.br = 1e9; return o; },
    surface(q) { return zone(q.x, q.z); } };
}
const ALL = (k) => world(() => k);
function mkCar(id, o) {
  const M = MODEL(id), c = new C.Car(M, { isPlayer: true, phys: 'nova', assist: o.assist == null ? 1 : o.assist });
  c.place(o.x || 0, o.z || 0, 0); c.locked = false; c.q = { i: 0, s: 0, d: 0, tx: 1, tz: 0, nx: 0, nz: 1 };
  c.digitalSteer = false;
  const v = (o.v || 0) / 3.6; c.vx = v; c.vz = 0;
  for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  c._a1 = (C.PWR_MULT || 1.75) * M.kw * 1000 * 0.88 / M.mass;   // a full pedal's power per kg at the wheels (W/kg; the game's own engine formula): at speed v it gives _a1 / v m/s^2
  c._thrI = 0.4; c._vT = v; c._t = 0; c._v = v; c._om = 0; c._al = 0; c._ax = 0;
  // a car that starts at speed first runs straight for 3 s on its start surface (o.settle: the surface's number, asphalt if not given)
  // with a firm keeper, and is then put back at its start: its pedal already balances the air and the road at that speed, its gear,
  // wheels and loads are those of steady driving (without it the keeper is still finding the pedal during the first seconds of a test,
  // the car slows down and its weight moves between the axles while the test measures)
  if (v > 0 && o.settle !== false) { const Ws = ALL(o.settle || 0), x0 = c.x, z0 = c.z, a1 = c._a1 / Math.max(v, 5);
    for (let i = 0; i < 3 / DT; i++) { const e = v - Math.hypot(c.vx, c.vz); c._thrI = clamp(c._thrI + e * 6 * DT, 0, a1); step(c, Ws, { st: 0, thr: clamp((c._thrI + 4 * e) / a1, 0, 1) }); }
    c.x = x0; c.z = z0; c.vx = v; c.vz = 0; c._v = v; c._t = 0; }
  return c;
}
// one step: the steering moves at the game's own rate for an analogue wheel (16/s); thr 'hold' keeps the speed c._vT (the start speed).
// The speed's keeper asks for an acceleration (1.2 m/s^2 for each m/s too slow, plus 0.6 m/s^2 for each second of it) and gives the
// share of the pedal that makes it with this car's power at this speed: a gentle right foot for every car, so that a strong car's
// test of its tyres is not a test of its engine (a keeper that gave a share of the pedal for each m/s floored the strong cars)
function step(c, W, I) {
  c.inSteer = I.st || 0; c.inBrk = I.brk || 0; c.inHand = I.hand || 0;
  const v = Math.hypot(c.vx, c.vz);
  if (I.thr === 'hold') { const e = c._vT - v, a1 = c._a1 / Math.max(v, 5); c._thrI = clamp(c._thrI + e * 0.6 * DT, 0, a1); c.inThr = clamp((c._thrI + 1.2 * e) / a1, 0, 1); }
  else c.inThr = I.thr || 0;
  c.steer += clamp(c.inSteer - c.steer, -16 * DT, 16 * DT);
  const pvx = c.vx, pvz = c.vz;
  c.step(DT, W);
  const v2 = Math.hypot(c.vx, c.vz);
  c._om = v2 > 1 ? (pvx * c.vz - pvz * c.vx) / (v2 * v2) / DT : 0;   // the path's turn rate (rad/s)
  c._al = c._om * v2; c._ax = (v2 - v) / DT; c._v = v2; c._t += DT;   // side and forward acceleration (m/s^2)
}
const bodySlip = (c) => c._v > 1 ? wrapPi(Math.atan2(c.vz, c.vx) - c.h) : 0;   // the body's slide: the travel against the nose (rad)
// the axles' slip angles from the car's own motion (the tyres' frame: c.vl, c.vt) and its front wheels' angle
const slipF = (c) => c.vl > 2 ? Math.atan2(c.vt + c.m.a * c.w, c.vl) - c.delta : 0, slipR = (c) => c.vl > 2 ? Math.atan2(c.vt - c.m.b * c.w, c.vl) : 0;
const finite = (c) => Number.isFinite(c.x + c.z + c.vx + c.vz + c.h + c.w);

// a slow steering ramp at a held speed: the largest side acceleration, the balance there and at full lock, the understeer gradient,
// the tyres' curve as the car shows it (the side acceleration at the front axle's slip angles on the way up)
function ramp(id, kmh, assist, surf) {
  const W = ALL(surf || 0), c = mkCar(id, { v: kmh, assist, settle: surf || 0 }), M = c.m, L = M.a + M.b, v0 = kmh / 3.6;
  const al = [], st = [], vv = [], aF = [], aR = [], be = [], us = [], zl = [[], [], [], []], N1 = c.nv1 && c.nv1.f ? c.nv1 : null;
  for (let i = 0; i < 1 / DT; i++) step(c, W, { st: 0, thr: 'hold' });
  const z0 = N1 && N1.on ? [0, 1, 2, 3].map(k => N1.f[12 + k]) : null;   // (driving straight at the test's speed: the loads before the turn)
  const N = Math.round(15 / DT);
  for (let i = 0; i < N; i++) { const t = i * DT, s = Math.min(1, t / 11); step(c, W, { st: s, thr: 'hold' });
    al.push(Math.abs(c._al)); st.push(s); vv.push(c._v); aF.push(slipF(c) * D); aR.push(slipR(c) * D); be.push(bodySlip(c) * D);
    if (z0) for (let k = 0; k < 4; k++) zl[k].push(N1.f[12 + k]);
    us.push((c.delta - L * c._om / Math.max(1, c._v)) * D * (c._om < 0 ? -1 : 1)); }   // (the front wheels' angle beyond the geometric one, L/R: + understeer)
  if (!finite(c)) return { ni: 'NaN' };
  const w = Math.round(0.5 / DT), held = (i) => Math.abs(vv[i] - v0) < 0.12 * v0, mx = maxWin(al, w, held);
  if (!(mx.at >= 0)) return { ni: 'hitrosti ' + kmh + ' km/h ne drzi' };
  const i1 = mx.at + 1, i0 = i1 - w, n = al.length;
  // the understeer gradient: that angle against the side acceleration, a straight line through 15-60 % of the peak (deg/g)
  let sx = 0, sy = 0, sxx = 0, sxy = 0, k = 0;
  for (let i = w; i < mx.at; i++) { const a = mean(al, i - w / 4, i + w / 4) / G; if (a < 0.15 * mx.v / G || a > 0.6 * mx.v / G) continue; const y = us[i]; sx += a; sy += y; sxx += a * a; sxy += a * y; k++; }
  const grad = k > 20 ? (k * sxy - sx * sy) / (k * sxx - sx * sx) : NaN;
  const curve = []; { let j = 0; for (const A0 of [1, 2, 3, 4, 5, 6, 8, 10, 12]) { while (j < mx.at && Math.abs(aF[j]) < A0) j++; if (j >= mx.at) break; curve.push([A0, r(mean(al, j - 15, j + 15) / G, 3)]); } }
  const fullOk = Math.abs(mean(vv, n - w, n) - v0) < 0.2 * v0;
  // the steer at which the side acceleration (0.25 s mean) first reaches 92 % of the peak: where the corner tests start, safely under the limit
  let i92 = mx.at; for (let i = w; i < mx.at; i++) if (mean(al, i - w / 4, i + w / 4) >= 0.92 * mx.v) { i92 = i; break; }
  // the peak over 2 s (a rough surface shakes the car: the 0.5 s peak catches the bumps' best moments) and the mean over the 4 s at full steer
  const mx2 = maxWin(al, 4 * w, held), i20 = Math.round(2.2 / DT);   // (steer 0.2: the linear part)
  return { kmh, najG: r(mx.v / G), najG2s: r(mx2.v / G), volanPriNaj: r(st[mx.at], 2), volan92: r(st[i92], 3), prirastNaVolan: r(mean(al, i20 - w / 2, i20 + w / 2) / 0.2, 2),   // (m/s^2 of side acceleration per unit of steer, at steer 0.2)
    polnVolanG4s: fullOk ? r(mean(al, n - 8 * w, n) / G) : null, drsSpredaj: r(Math.abs(mean(aF, i0, i1)), 2), drsZadaj: r(Math.abs(mean(aR, i0, i1)), 2), bocniKot: r(Math.abs(mean(be, i0, i1)), 2),
    ravnotezje: r(Math.abs(mean(aF, i0, i1)) - Math.abs(mean(aR, i0, i1)), 2),   // (front minus rear slip at the limit, deg: + understeer, - oversteer)
    podkrmGrad: r(grad, 2), krivulja: curve,
    polnVolanG: fullOk ? r(mean(al, n - w, n) / G) : null, polnVolanDelez: fullOk ? r(mean(al, n - w, n) / mx.v, 3) : null, polnVolanDrsSpredaj: r(Math.abs(mean(aF, n - w, n)), 2), polnVolanDrsZadaj: r(Math.abs(mean(aR, n - w, n)), 2), polnVolanBocniKot: r(Math.abs(mean(be, n - w, n)), 2), polnVolanKmh: r(mean(vv, n - w, n) * 3.6, 1),
    hitrostKm: r(mean(vv, i0, i1) * 3.6, 1),
    // the wheels' loads (N; front left, front right, rear left, rear right; the turn is to the right, the left wheels are the outer ones):
    // driving straight and at the peak. Only the new model has a load on each wheel (null: the model keeps none)
    obremenitevRavno: z0 ? z0.map(x => r(x, 0)) : null, obremenitevNaVrhu: z0 ? zl.map(a => r(mean(a, i0, i1), 0)) : null };
}
// full braking from v0 to a stop (a zone: a split surface); the steering held straight
function brake(id, v0kmh, assist, W, brk = 1, surf = 0) {
  const c = mkCar(id, { v: v0kmh, assist, settle: surf }), v0 = v0kmh / 3.6; W = W || ALL(0);
  const dec = []; let t = 0, bmax = 0, lockT = 0, kMax = 0, kSum = 0, kN = 0, absN = 0, pAbs = false, pP = 1, fSum = 0, pMin = 1;
  while (c._v > 0.3 && t < 30) { step(c, W, { thr: 0, brk }); t += DT; dec.push(-c._ax); if (c._v > 5) bmax = Math.max(bmax, Math.abs(bodySlip(c))); if (c.lock) lockT += DT;
    const N1 = c.nv1; if (N1 && N1.on && N1.f && c._v > 5) { const f = N1.f, km = Math.max(-f[8], -f[9], -f[10], -f[11]); kMax = Math.max(kMax, km); kSum += (-f[8] - f[9]) * 0.5; kN++;
      const dn = f[16] < pP - 1e-9; if (dn && !pAbs) absN++; pAbs = dn; pP = f[16]; pMin = Math.min(pMin, f[16], f[17], f[18], f[19]);   // (a cycle: the front left wheel's pressure starts to fall)
      fSum += (f[12] + f[13]) / Math.max(1, f[12] + f[13] + f[14] + f[15]); } }
  if (!finite(c)) return { ni: 'NaN' };
  if (t >= 30) return { ni: 'se ne ustavi v 30 s' };
  const pk = maxWin(dec, Math.round(0.2 / DT));
  return { v0: v0kmh, pot: r(c.x, 2), cas: r(t, 2), srednjiG: r(v0 * v0 / (2 * c.x) / G), najG: r(pk.v / G), bocniKot: r(bmax * D, 2), odmikM: r(Math.abs(c.z), 2), zasukDeg: r(Math.abs(wrapPi(c.h)) * D, 2), blokadaRocna: r(lockT, 2),
    // (the new model only; null: the original keeps no wheel speeds) the largest slip of a wheel (1 = locked), the front wheels' mean slip,
    // the ABS's releases on the front left wheel and their rate, the lowest share of the pressure the ABS left, the front axle's mean share of the load
    zdrsKolesNaj: kN ? r(kMax, 3) : null, zdrsSpredajSrednji: kN ? r(kSum / kN, 3) : null, absCikli: kN ? absN : null, absHz: kN && absN > 1 ? r(absN / (kN * DT), 1) : null, absNajmanjTlaka: kN ? r(pMin, 2) : null, delezSpredaj: kN ? r(fSum / kN, 3) : null };
}
// from a standstill at full throttle (the automatic gearbox)
function accel(id, assist, surf, toKmh = 100) {
  const W = ALL(surf || 0), c = mkCar(id, { v: 0, assist }), acc = []; let t = 0, t100 = null, t200 = null, x100 = null, spin = 0, kMax = null;
  while (t < 60) { step(c, W, { thr: 1 }); t += DT; acc.push(c._ax); spin = Math.max(spin, c.spin || 0);
    { const N1 = c.nv1; if (N1 && N1.on && N1.f && c._v > 2) kMax = Math.max(kMax || 0, N1.f[8], N1.f[9], N1.f[10], N1.f[11]); }
    if (t100 == null && c._v * 3.6 >= toKmh) { t100 = t; x100 = c.x; if (toKmh !== 100) break; } if (t200 == null && c._v * 3.6 >= 200) { t200 = t; break; } if (t100 != null && t > t100 + 25) break; }
  if (!finite(c)) return { ni: 'NaN' };
  return { do: toKmh, cas: r(t100, 2), pot: r(x100, 1), cas200: r(t200, 2), najG: r(maxWin(acc, Math.round(0.3 / DT)).v / G), zdrsPogona: r(spin, 2), zdrsKolesNaj: r(kMax, 3), odmikM: r(Math.abs(c.z), 2) };
}
// a steady corner (the steer s, the speed held), then a pedal for 2.5 s: lift, brake (60 %), power; or the handbrake for 0.8 s and 5 s
// after it, the speed kept at what the handbrake left: 'rocna' with the steer held (does the car calm down by itself), 'lovljenje'
// with a driver who catches it: he takes off steer (and goes on to opposite lock) by 4 x the body's extra slide (full opposite lock
// from a slide of about 20 degrees on), seeing the slide 0.15 s late. Read while the car still does more than 30 km/h.
//   najRepVen: the largest extra slide of the body with the tail out (deg, oversteer); najNosVen: the largest the other way (understeer)
//   umiritevS: from the handbrake's release until the slide stays within 3 degrees of the steady one for 0.5 s (null: it never does in
//   the 5 s, or the car spun); nihaji: how many times the slide changed sides (by more than 2 degrees)
function corner(id, kmh, s, kind, assist) {
  const W = ALL(0), c = mkCar(id, { v: kmh, assist }), be = [], om = [], vv = [], tot = [];
  for (let i = 0; i < 4 / DT; i++) { step(c, W, { st: s, thr: 'hold' }); be.push(bodySlip(c) * D); om.push(c._om); vv.push(c._v); }
  const i0 = be.length, b0 = mean(be, i0 - 60, i0), o0 = mean(om, i0 - 60, i0), v0 = c._v, sg = Math.sign(o0) || 1, a0 = Math.abs(o0) * v0 / G;
  const hbk = kind === 'rocna' || kind === 'lovljenje', HB = 0.8, T = hbk ? HB + 5 : 2.5, LAG = Math.round(0.15 / DT), seen = [];
  let spun = false, out = 0, tOut = 0, nose = 0, rec = null, calm = 0, cross = 0, prev = 0, wPk = 0, sMin = s, held = false;
  for (let i = 0; i < T / DT; i++) { const t = i * DT;
    if (hbk && t >= HB && !held) { held = true; c._vT = c._v; c._thrI = 0.4; }   // (after the handbrake: the speed it left is the speed kept)
    let st = s; if (kind === 'lovljenje' && t >= HB) { const dS = seen.length > LAG ? seen[seen.length - 1 - LAG] : 0; st = clamp(s - sg * 4 * dS / D, -1, 1); if (st * sg < sMin * sg) sMin = st; }
    const I = kind === 'spust' ? { st: s, thr: 0 } : kind === 'zavora' ? { st: s, thr: 0, brk: 0.6 } : kind === 'plin' ? { st: s, thr: 1 } : { st, thr: t < HB ? 0 : 'hold', hand: t < HB ? 1 : 0 };
    step(c, W, I); const b = bodySlip(c) * D; be.push(b); om.push(c._om); vv.push(c._v); tot.push(Math.hypot(c._al, c._ax));
    const d = (b - b0) * -sg; seen.push(d);   // (+: the tail out, the nose into the turn)
    if (c._v < 8.33) continue;
    if (d > out) { out = d; tOut = t; } if (d < nose) nose = d; if (Math.abs(b) > 90) spun = true; wPk = Math.max(wPk, Math.abs(c.w));
    if (hbk && t >= HB) { if (Math.abs(b - b0) < 3) { calm += DT; if (calm >= 0.5 && rec == null) rec = t - HB - 0.5 + DT; } else { calm = 0; if (rec != null && Math.abs(b - b0) > 6) rec = null; }
      const q = b - b0 > 2 ? 1 : b - b0 < -2 ? -1 : 0; if (q && prev && q !== prev) cross++; if (q) prev = q; } }
  if (!finite(c)) return { ni: 'NaN' };
  const i1 = i0 + Math.round(1 / DT), k0 = Math.abs(o0) / v0, v1 = mean(vv, i1 - 30, i1 + 30), k1 = Math.abs(mean(om, i1 - 30, i1 + 30)) / Math.max(1, v1);
  const o = { kmh, volan: r(s, 2), zacetniG: r(a0, 2), zacetniKot: r(Math.abs(b0), 2), najRepVen: r(out, 2), casRepVen: r(tOut, 2), najNosVen: r(-nose, 2), zavrtel: spun,
    krivinaPo1s: r(k1 / k0, 3), bocniGPo1s: r(k1 * v1 * v1 / G, 2), kmhPo1s: r(v1 * 3.6, 1), najSkupniG: r(maxWin(tot, Math.round(0.3 / DT)).v / G, 2), najZasuk: r(wPk * D, 1), hitrostKonec: r(c._v * 3.6, 1) };
  if (hbk) { o.umiritevS = spun ? null : r(rec, 2); o.nihaji = cross; o.kmhPoRocni = r(c._vT * 3.6, 1); }
  if (kind === 'lovljenje') o.najProtiVolan = r((s - sMin) * sg, 2);   // (how much steer the driver took off at the most; more than volan: opposite lock)
  return o;
}
// a knock on a straight at 100 km/h and the catch: the car is given a yaw rate w0 (rad/s) at once, as from a tap on its corner (the same
// for both models: both keep the yaw rate in Car.w); the same driver as in 'lovljenje' turns the wheels toward the travel (4 x the
// body's slide, seen 0.15 s late) and back toward the straight's direction (1.5 x the travel's turn away from it); the speed is kept.
//   najBocniKot: the largest slide (deg); umiritevS: from the knock until the slide stays within 2 degrees for 0.5 s; nihaji: the slide's
//   changes of side (beyond 2 degrees); odmikM: how far to the side the car ended after 6 s; smerKonec: its travel's direction then
// gain, hold: the driver's own numbers. The first driver (4 x the slide, the speed kept: a foot that stays on the throttle) is a rough
// one: after a hard knock he holds full opposite lock until the slide he sees 0.15 s late has changed its side, and his throttle feeds
// the slide; a calmer one (2 x the slide, off the throttle: mocanMiren) is measured next to him, so that a car that is hard to catch
// and a driver who cannot catch are told apart
function kick(id, assist, w0, gain = 4, hold = true) {
  const W = ALL(0), c = mkCar(id, { v: 100, assist }), LAG = Math.round(0.15 / DT), seen = [];
  for (let i = 0; i < 1 / DT; i++) step(c, W, { st: 0, thr: 'hold' });
  const z0 = c.z; c.w += w0;
  let bPk = 0, spun = false, rec = null, calm = 0, cross = 0, prev = 0, zPk = 0, vMin = 1e9, sPk = 0;
  for (let i = 0; i < 6 / DT; i++) { const t = i * DT, b = bodySlip(c), tr = c._v > 1 ? Math.atan2(c.vz, c.vx) : c.h; seen.push(b);
    const bS = seen.length > LAG ? seen[seen.length - 1 - LAG] : 0, st = clamp(gain * bS - 1.5 * wrapPi(tr), -1, 1); sPk = Math.max(sPk, Math.abs(st));
    step(c, W, { st, thr: hold ? 'hold' : 0 }); const b1 = bodySlip(c) * D, ab = Math.abs(b1);
    if (ab > bPk) bPk = ab; if (ab > 90) spun = true; zPk = Math.max(zPk, Math.abs(c.z - z0)); vMin = Math.min(vMin, c._v);
    if (ab < 2) { calm += DT; if (calm >= 0.5 && rec == null) rec = t - 0.5 + DT; } else { calm = 0; if (rec != null && ab > 4) rec = null; }
    const q = b1 > 2 ? 1 : b1 < -2 ? -1 : 0; if (q && prev && q !== prev) cross++; if (q) prev = q; }
  if (!finite(c)) return { ni: 'NaN' };
  return { sunek: w0, voznik: gain + ' x zdrs, ' + (hold ? 'hitrost drzana' : 'brez plina'), najBocniKot: r(bPk, 2), zavrtel: spun, umiritevS: spun ? null : r(rec, 2), nihaji: cross, najVolan: r(sPk, 2), najOdmikM: r(zPk, 2), odmikM: r(Math.abs(c.z - z0), 2), smerKonec: r(Math.abs(wrapPi(Math.atan2(c.vz, c.vx))) * D, 1), najmanjKmh: r(vMin * 3.6, 1) };
}
// a sine with dwell (0.7 Hz, 0.5 s held at the second peak; coasting), the open-loop test of a car's stability
function sineDwell(id, kmh, amp, assist) {
  const W = ALL(0), c = mkCar(id, { v: kmh, assist }), f = 0.7, T1 = 0.75 / f, T2 = T1 + 0.5, T3 = T2 + 0.25 / f;
  for (let i = 0; i < 1 / DT; i++) step(c, W, { st: 0, thr: 'hold' });
  const z0 = c.z, h0 = c.h; let wPk = 0, bPk = 0, y107 = null, w1 = null, w175 = null, spun = false;
  for (let i = 0; i < (T3 + 4) / DT; i++) { const t = i * DT;
    const s = t < T1 ? amp * Math.sin(2 * Math.PI * f * t) : t < T2 ? -amp : t < T3 ? -amp * Math.cos(2 * Math.PI * f * (t - T2)) : 0;
    step(c, W, { st: s, thr: 0 });
    if (y107 == null && t >= 1.07) y107 = Math.abs(c.z - z0);
    if (t > T1 * 0.5) wPk = Math.max(wPk, Math.abs(c.w)); bPk = Math.max(bPk, Math.abs(bodySlip(c)));
    if (w1 == null && t >= T3 + 1) w1 = Math.abs(c.w); if (w175 == null && t >= T3 + 1.75) w175 = Math.abs(c.w);
    if (Math.abs(bodySlip(c)) > Math.PI / 2) spun = true; }
  if (!finite(c)) return { ni: 'NaN' };
  return { kmh, volan: amp, najZasuk: r(wPk * D, 1), zasukPo1s: r(w1 / wPk * 100, 1), zasukPo175s: r(w175 / wPk * 100, 1), najBocniKot: r(bPk * D, 2), premik107: r(y107, 2), zavrtel: spun, koncnaSmer: r(Math.abs(wrapPi(c.h - h0)) * D, 1) };
}
// a step of the steer: the yaw rate's rise and overshoot, the steady side acceleration
function stepSteer(id, kmh, s, assist) {
  const W = ALL(0), c = mkCar(id, { v: kmh, assist }), w = [], al = [];
  for (let i = 0; i < 0.5 / DT; i++) step(c, W, { st: 0, thr: 'hold' });
  for (let i = 0; i < 3.5 / DT; i++) { step(c, W, { st: s, thr: 'hold' }); w.push(Math.abs(c.w)); al.push(Math.abs(c._al)); }
  if (!finite(c)) return { ni: 'NaN' };
  const ss = mean(w, w.length - 90), pk = Math.max(...w), t10 = w.findIndex(x => x >= 0.1 * ss) * DT, t90 = w.findIndex(x => x >= 0.9 * ss) * DT;
  return { kmh, volan: s, dvig: r(t90 - t10, 3), prenihaj: r((pk / ss - 1) * 100, 1), ustaljenG: r(mean(al, al.length - 90) / G), ustaljenKot: r(Math.abs(bodySlip(c)) * D, 2) };
}
// a split surface (one side's wheels on the grass) on the brakes from 100 km/h; the steering held straight
const splitBrake = (id, assist) => brake(id, 100, assist, world((x, z) => z > 0 ? 2 : 0));
// across a strip: a gentle corner at 80 km/h over 25 m of grass set at an angle, each wheel onto it and off it in turn
function strip(id, assist) {
  const W = world((x, z) => { const u = x - 0.6 * z; return u > 40 && u < 65 ? 2 : 0; }), c = mkCar(id, { v: 80, assist }); let bPk = 0, dMax = 0, pa = 0, spun = false; const al = [];
  for (let i = 0; i < 5 / DT; i++) { step(c, W, { st: 0.25, thr: 'hold' }); const b = Math.abs(bodySlip(c)); bPk = Math.max(bPk, b); if (b > Math.PI / 2) spun = true; if (i > 30) dMax = Math.max(dMax, Math.abs(c._al - pa)); pa = c._al; al.push(Math.abs(c._al)); }
  if (!finite(c)) return { ni: 'NaN' };
  return { najBocniKot: r(bPk * D, 2), najSkokBocnegaPospeska: r(dMax, 3), zavrtel: spun, hitrostKonec: r(c._v * 3.6, 1) };
}
// wide onto the grass and back at 100 km/h: a road of asphalt 5 m each side, a kerb of 1 m, the grass beyond. A simple driver steers to a
// side offset until all four wheels have been on the grass for 1.5 s, then back to the middle of the road; the speed is kept. He knows
// the car's steering: he turns toward the direction he wants at 2 rad/s per rad of error, by the car's own measured gain (aLin: m/s^2 of
// side acceleration per unit of steer at this speed and level, ramp's prirastNaVolan), so the same driver suits both models.
//   casNaTravi: any wheel on the grass (s); kotNaTravi / kotObVrnitvi: the largest slide on the grass / after it (deg); umiritevS: from
//   the turn back until the car stays within 0.5 m of the middle, sliding under 2 degrees, for 0.5 s; prekoSredine: how far past the middle
function runWide(id, assist, aLin) {
  const W = world((x, z) => { const u = Math.abs(z); return u < 5 ? 0 : u < 6 ? 1 : 2; }), c = mkCar(id, { v: 100, assist }), kS = 2 * (100 / 3.6) / Math.max(1, aLin || 10);
  let bOff = 0, bBack = 0, tOff = 0, t4 = 0, vMin = 1e9, spun = false, settle = null, calm = 0, far = 0, tB = null; const T0 = 1, TE = 10;
  for (let i = 0; i < 30 / DT; i++) { const t = i * DT, zT = t < T0 || tB != null ? 0 : 9;
    if (tB != null && t > tB + TE) break; if (tB == null && t > 14) break;
    const hT = clamp(0.03 * (zT - c.z), -0.15, 0.15), s = clamp(kS * wrapPi(hT - c.h), -1, 1);
    step(c, W, { st: s, thr: 'hold' }); const b = Math.abs(bodySlip(c)), g = c.ws ? (c.ws[0] === 2) + (c.ws[1] === 2) + (c.ws[2] === 2) + (c.ws[3] === 2) : 0;
    if (g) { tOff += DT; bOff = Math.max(bOff, b); } else if (tB != null) bBack = Math.max(bBack, b);
    if (g === 4 && tB == null) { t4 += DT; if (t4 >= 1.5) tB = t; }
    vMin = Math.min(vMin, c._v); if (b > Math.PI / 2) spun = true; if (tB != null) far = Math.min(far, c.z);
    if (tB != null) { if (Math.abs(c.z) < 0.5 && b < 2 / D) { calm += DT; if (calm >= 0.5 && settle == null) settle = t - tB - 0.5 + DT; } else { calm = 0; if (settle != null && (Math.abs(c.z) > 1 || b > 4 / D)) settle = null; } } }
  if (!finite(c)) return { ni: 'NaN' };
  if (tB == null) return { ni: 'vsa stiri kolesa niso prisla na travo', casNaTravi: r(tOff, 2), zavrtel: spun };
  return { casNaTravi: r(tOff, 2), vsaStiriS: r(t4, 2), kotNaTravi: r(bOff * D, 2), kotObVrnitvi: r(bBack * D, 2), najmanjKmh: r(vMin * 3.6, 1), zavrtel: spun, umiritevS: r(settle, 2), prekoSredine: r(-far, 2) };
}

function flat(id) {
  const o = { id, vrsta: KIND(id) }, A = [0, 1, 2], AN = ['nizka', 'srednja', 'visoka'];
  o.bocni = {}; for (const kmh of [60, 100, 160]) o.bocni[kmh] = ramp(id, kmh, 1);
  o.bocniPomoc = {}; for (const a of A) o.bocniPomoc[AN[a]] = ramp(id, 100, a);
  o.zavora = {}; for (const a of A) o.zavora[AN[a]] = brake(id, 100, a);
  o.zavora200 = brake(id, 200, 1); o.zavoraPol = brake(id, 100, 1, null, 0.5);
  o.pospesek = {}; for (const a of A) o.pospesek[AN[a]] = accel(id, a);
  // (each level of the aid turns the wheels by its own rule: the corner tests start from the steer of 92 % of that level's own peak, volan92)
  o.bocniPomoc60 = {}; for (const a of A) o.bocniPomoc60[AN[a]] = ramp(id, 60, a);
  o.vOvinku = {}; o.sunek = {};
  for (const a of A) { const s92 = o.bocniPomoc[AN[a]].volan92 || 0.8, s96 = o.bocniPomoc60[AN[a]].volan92 || 0.8;
    o.vOvinku[AN[a]] = { spust: corner(id, 100, s92, 'spust', a), zavora: corner(id, 100, s92, 'zavora', a), plin: corner(id, 60, 0.85 * s96, 'plin', a), rocna: corner(id, 80, 0.75 * s92, 'rocna', a), lovljenje: corner(id, 80, 0.75 * s92, 'lovljenje', a) };
    o.sunek[AN[a]] = { zmeren: kick(id, a, 1), mocan: kick(id, a, 2.5), mocanMiren: kick(id, a, 2.5, 2, false) }; }
  o.sinus = {}; for (const a of A) o.sinus[AN[a]] = { poln: sineDwell(id, 100, 1, a), pol: sineDwell(id, 100, 0.6, a) };
  o.stopnica = {}; for (const a of A) o.stopnica[AN[a]] = stepSteer(id, 100, 0.5, a);
  o.zavora150 = brake(id, 150, 1);
  o.podlage = {};
  for (const [nm, k] of [['asfalt', 0], ['robnik', 1], ['trava', 2], ['pesek', 3]]) o.podlage[nm] = { bocni: ramp(id, 60, 1, k), zavora: brake(id, 100, 1, ALL(k), 1, k), pospesek60: accel(id, 1, k, 60) };
  o.prehodi = { deljenaZavora: {}, pas: strip(id, 1), sirokoNaTravo: {} };
  for (const a of A) { o.prehodi.deljenaZavora[AN[a]] = splitBrake(id, a); o.prehodi.sirokoNaTravo[AN[a]] = runWide(id, a, o.bocniPomoc[AN[a]].prirastNaVolan); }
  return o;
}

// ---------------------------------------------------------------- the laps
const OFF = (s) => s === 2 || s === 3 || s === 9;   // grass, gravel / sand (the tall grass)
function watch(c) { return { c, wall: 0, wallOn: false, car: 0, carOn: false, spin: 0, spinOn: false, off4: 0, off4T: 0, off4On: false, off2T: 0, resc: 0, bMax: 0, vMax: 0 }; }
function look(S, dt) {
  const c = S.c, h = (c.hitWall || 0) > 1; if (h && !S.wallOn) S.wall++; S.wallOn = h; c.hitWall = 0;
  const hc = (c.hitCar || 0) > 3; if (hc && !S.carOn) S.car++; S.carOn = hc; c.hitCar = 0;
  const v = Math.hypot(c.vx, c.vz), b = v > 8 ? Math.abs(wrapPi(Math.atan2(c.vz, c.vx) - c.h)) : 0, sp = b > 60 / D; if (sp && !S.spinOn) S.spin++; S.spinOn = sp; if (b > S.bMax) S.bMax = b;
  let n = 0; for (let k = 0; k < 4; k++) if (OFF(c.ws[k])) n++;
  const o4 = n === 4; if (o4 && !S.off4On) S.off4++; S.off4On = o4; if (o4) S.off4T += dt; if (n >= 2) S.off2T += dt; if (v > S.vMax) S.vMax = v;
}
// alone on the track: a standing lap and nFly flying laps in a row; o.kL, o.kB scale the autopilot's profile (1, 1: the game's own);
// o.motnja: a slow random error added to the autopilot's steering (its largest size, of the full steer; o.seme its seed), a driver
// who is not exact: the laps then differ, and by how much is the car's doing
function laps(id, tid, o) {
  o = o || {}; const nFly = o.nFly || 5, kL = o.kL || 1, kB = o.kB || 1, nz = o.motnja || 0, rnd = seeded(7919 + (o.seme || 0) * 104729);
  Math.random = seeded(5);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), opts = { numAI: 0, playerGrid: 1, laps: nFly + 1, playerModel: MODEL(id), assist: o.assist == null ? 1 : o.assist, seed: 3, difficulty: 1, damage: 0, phys: 'nova' };
  if (kL !== 1) opts.aiLatA = C.CSK.aiLatA * kL; if (kB !== 1) opts.aiBrakeA = C.CSK.aiBrakeA * kB;
  const race = new C.Race(T, opts); race.start(); const P = race.player, S = watch(P);
  const r0 = race.rescue; race.rescue = function (c) { if (c === P) S.resc++; return r0.call(this, c); };   // (the harness counts the rescues; the game's code runs as it is)
  const al = [], dc = []; let pvx = P.vx, pvz = P.vz, k = 0, aMax = 0, dMax = 0, e = 0; const lim = (nFly + 1) * 400 / DT, w = Math.round(0.5 / DT);
  for (k = 1; k <= lim && P.lapTimes.length < nFly + 1; k++) {
    Math.random = seeded(1000 + k);
    if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P);
    C.aiControl(P, race, DT);
    if (nz) { e += (-e / 0.35) * DT + (rnd() * 2 - 1) * Math.sqrt(DT / 0.35) * 2.4; P.inSteer = clamp(P.inSteer + clamp(e, -1, 1) * nz, -1, 1); }   // (a slow wander, 0.35 s; about +-nz at its largest)
    race.step(DT); look(S, DT);
    const v2 = Math.hypot(P.vx, P.vz), v1 = Math.hypot(pvx, pvz);
    al.push(v2 > 3 ? Math.abs((pvx * P.vz - pvz * P.vx) / (v2 * v2) / DT) * v2 : 0); dc.push((v1 - v2) / DT); pvx = P.vx; pvz = P.vz;
    if (al.length >= w * 2) { aMax = Math.max(aMax, maxWin(al, w).v); dMax = Math.max(dMax, maxWin(dc, w).v); al.length = 0; dc.length = 0; }   // (0.5 s means, in blocks of a second)
    if (o.stopBad && (S.resc || S.wall || S.spin || S.off4)) break;
    if (!Number.isFinite(P.x + P.z)) break;
  }
  const lt = P.lapTimes.slice(0, nFly + 1), done = lt.length === nFly + 1, fly = lt.slice(1);
  const R = { vozilo: id, proga: tid, profilBocno: kL, profilZavore: kB, pomoc: opts.assist, motnja: nz, seme: o.seme || 0, koncal: done, krogi: lt.map(x => r(x, 3)), stojeci: r(lt[0], 3),
    resitve: S.resc, zid: S.wall, zavrtel: S.spin, izvenS4: S.off4, izvenS4s: r(S.off4T, 2), izvenS2s: r(S.off2T, 2), najBocniKot: r(S.bMax * D, 1), najKmh: r(S.vMax * 3.6, 1), najBocniG: r(aMax / G, 2), najZavoraG: r(dMax / G, 2), casSim: r(k * DT, 1) };
  R.cist = done && !S.resc && !S.wall && !S.spin && !S.off4;
  if (done) { R.povprecje = r(mean(fly), 3); R.najhitrejsi = r(Math.min(...fly), 3); R.najpocasnejsi = r(Math.max(...fly), 3); R.razpon = r(Math.max(...fly) - Math.min(...fly), 3); R.odklon = r(sd(fly), 3); R.odklonPct = r(sd(fly) / mean(fly) * 100, 3); }
  return R;
}
// the fastest clean five flying laps the same autopilot can do: every pair of the profile's corner limit (kL) and brake limit (kB) on a
// grid is driven, the fastest clean run (no rescue, no wall, no spin, never all four wheels off the road) is the result. The same grid
// for both models. Kept: every pair tried (a run with a fault stops at the fault).
const GRID_L = [], GRID_B = [0.4, 0.55, 0.7, 0.85, 1, 1.15, 1.3]; for (let i = 0; i <= 27; i++) GRID_L.push(Math.round((0.25 + i * 0.05) * 100) / 100);
function search(id, tid) {
  const tried = []; let best = null;
  for (const kB of GRID_B) for (const kL of GRID_L) { const x = laps(id, tid, { kL, kB, stopBad: true }); tried.push({ kL, kB, cist: x.cist, povprecje: x.cist ? x.povprecje : null, resitve: x.resitve, zid: x.zid, zavrtel: x.zavrtel, izven4: x.izvenS4 });
    if (x.cist && (!best || x.povprecje < best.povprecje)) best = x; }
  return { najboljsi: best, poskusi: tried };
}

// ---------------------------------------------------------------- races with rivals (the AI and its profile as they are)
function aiRace(id, tid, nAI = 7, nLaps = 5) {
  Math.random = seeded(64);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid));
  const race = new C.Race(T, { numAI: nAI, playerGrid: nAI + 1, laps: nLaps, playerModel: MODEL(id), assist: 1, seed: 9, difficulty: 1, damage: 2, phys: 'nova' }); race.start();
  const W = race.cars.map(watch), by = new Map(W.map(s => [s.c, s]));
  const r0 = race.rescue; race.rescue = function (c) { const s = by.get(c); if (s) s.resc++; return r0.call(this, c); };
  const P = race.player, lim = nLaps * 300 / DT; let k = 0, nan = false;
  for (k = 1; k <= lim; k++) {
    Math.random = seeded(1000 + k);
    if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P);
    C.aiControl(P, race, DT); race.step(DT);
    for (const s of W) { look(s, DT); if (!Number.isFinite(s.c.x + s.c.z + s.c.vx + s.c.vz + s.c.w)) nan = true; }
    if (race.cars.every(c => c.finished)) break;
  }
  const cars = W.map(s => { const c = s.c, lt = c.lapTimes.slice(0, nLaps); return { model: c.m.id, igralec: !!c.isPlayer, koncal: !!c.finished, krogov: lt.length, krogi: lt.map(x => r(x, 2)), najKrog: lt.length ? r(Math.min(...lt), 2) : null,
    resitve: s.resc, zid: s.wall, trkiAvti: s.car, zavrtel: s.spin, izvenS4: s.off4, izvenS4s: r(s.off4T, 1), skoda: r(c.dmg, 2), odstop: !!(c.wreck && c.wreck.dnf) }; });
  const ai = cars.filter(c => !c.igralec), sum = (f) => ai.reduce((a, c) => a + f(c), 0), best = ai.map(c => c.najKrog).filter(x => x != null);
  return { vozilo: id, proga: tid, tekmecev: nAI, krogov: nLaps, casSim: r(k * DT, 1), nan,
    ai: { koncalo: sum(c => c.koncal ? 1 : 0), resitve: sum(c => c.resitve), zid: sum(c => c.zid), trkiAvti: sum(c => c.trkiAvti), zavrtel: sum(c => c.zavrtel), izven4: sum(c => c.izvenS4), izven4s: r(sum(c => c.izvenS4s), 1), odstopi: sum(c => c.odstop ? 1 : 0), najKrogPovp: best.length ? r(mean(best), 2) : null, najKrogMin: best.length ? r(Math.min(...best), 2) : null },
    avti: cars };
}

// ---------------------------------------------------------------- run
function head() {
  let commit = ''; try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim() + (cp.execSync('git status --porcelain js', { cwd: ROOT }).toString().trim() ? '+spremembe' : ''); } catch (e) { commit = '?'; }
  return { oznaka: arg('--oznaka', ''), commit, datum: new Date().toISOString(), node: process.version,
    pogoji: { fizika: 'nova', vreme: 'suho, poleti (brez dezja, snega, ledu)', korak: '1/120 s', pomoc: '0 nizka, 1 srednja (privzeta), 2 visoka; kjer ni napisano, srednja', gume: 'privzete (brez obrabe)', gorivo: 'privzeto', skoda: 'krogi: izklopljena; dirke s tekmeci: polna',
      voznik: 'avtopilot igre (aiControl), enak za obe razlicici', krogi: 'stojeci krog + 5 letecih krogov zapored, sam na progi', mrezaProfila: { kL: GRID_L, kB: GRID_B }, motnja: 'nakljucna pocasna napaka volana do +-0.08 polnega zasuka, semena 1-3',
      ai: 'dirka 5 krogov, 7 tekmecev (AI in njihov profil hitrosti nespremenjena), igralec z zadnjega mesta z avtopilotom' },
    vozila: IDS.map(id => { const M = MODEL(id); return { id, vrsta: KIND(id), cat: M.cat, pogon: M.drive, masa: M.mass, kW: M.kw }; }) };
}
function work() {
  const out = head(), t0 = Date.now(), say = (s) => process.stderr.write(`[${((Date.now() - t0) / 1000).toFixed(0)} s] ${s}\n`);
  if (PARTS.includes('ravnina')) { out.ravnina = {}; for (const id of IDS) { out.ravnina[id] = flat(id); say('ravnina ' + id); } }
  if (PARTS.includes('flota')) { out.flota = C.MODELS.filter(m => !m.hidden && !m.retired).map(m => { let o; try { o = { id: m.id, cat: m.cat, pogon: m.drive, masa: m.mass, bocni60: ramp(m.id, 60, 1).najG, bocni100: ramp(m.id, 100, 1).najG, zavora100: brake(m.id, 100, 1).pot, pospesek100: accel(m.id, 1).cas }; } catch (e) { o = { id: m.id, ni: String(e).slice(0, 80) }; } return o; }); say('flota'); }
  if (PARTS.includes('krogi')) { out.krogi = [];
    for (const id of IDS) for (const tid of ['jezero', 'toskana']) { const a = laps(id, tid, {}), s = PARTS.includes('brezIskanja') ? null : search(id, tid), b = s && s.najboljsi;
      const E = { vozilo: id, vrsta: KIND(id), proga: tid, profilIgre: a, profilIgreMotnja: [1, 2, 3].map(seme => laps(id, tid, { motnja: 0.08, seme })), najboljsiCist: b || null,
        najboljsiCistMotnja: b ? [1, 2, 3].map(seme => laps(id, tid, { kL: b.profilBocno, kB: b.profilZavore, motnja: 0.08, seme })) : null, iskanje: s ? s.poskusi : null };
      out.krogi.push(E);
      say(`krogi ${id} ${tid}: profil igre ${a.koncal ? a.povprecje : 'ni koncal'}${a.cist ? '' : ' (ni cist)'}; najboljsi cist ${b ? b.povprecje + ' @' + b.profilBocno + '/' + b.profilZavore : '-'}`); } }
  if (PARTS.includes('ai')) { out.ai = []; for (const id of IDS) for (const tid of ['jezero', 'toskana']) { const a = aiRace(id, tid); out.ai.push(a); say(`ai ${id} ${tid}: koncalo ${a.ai.koncalo}/${a.tekmecev}, resitve ${a.ai.resitve}, zid ${a.ai.zid}, zavrtel ${a.ai.zavrtel}`); } }
  out.trajanjeS = r((Date.now() - t0) / 1000, 1);
  return out;
}
// --vzporedno N: a process per vehicle (N at a time), the parts joined in the vehicles' order
async function fanOut(n) {
  const jobs = IDS.map(id => ({ id, f: `${OUT}.${id}.del.json` })); let i = 0;
  const next = () => new Promise((res, rej) => { const j = jobs[i++]; if (!j) return res();
    const ch = cp.spawn(process.execPath, [__filename, j.f, '--del', PARTS.join(','), '--vozila', j.id, '--oznaka', arg('--oznaka', '-')], { stdio: ['ignore', 'inherit', 'inherit'] });
    ch.on('exit', (code) => code ? rej(new Error(j.id + ': izhod ' + code)) : next().then(res, rej)); });
  const t0 = Date.now(); await Promise.all(Array.from({ length: n }, next));
  const out = head();
  for (const j of jobs) { const p = JSON.parse(fs.readFileSync(j.f, 'utf8')); fs.unlinkSync(j.f);
    if (p.ravnina) out.ravnina = Object.assign(out.ravnina || {}, p.ravnina); if (p.krogi) out.krogi = (out.krogi || []).concat(p.krogi); if (p.ai) out.ai = (out.ai || []).concat(p.ai); if (p.flota) out.flota = p.flota; }
  out.trajanjeS = r((Date.now() - t0) / 1000, 1);
  return out;
}
async function main() {
  const n = +arg('--vzporedno', 0), out = n > 1 && OUT && IDS.length > 1 ? await fanOut(n) : work();
  if (OUT) { fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); process.stderr.write('zapisano ' + OUT + '\n'); } else console.log(JSON.stringify(out, null, 1));
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { ramp, brake, accel, corner, kick, sineDwell, stepSteer, splitBrake, strip, runWide, flat, laps, search, aiRace, mkCar, step, world, ALL, bodySlip, slipF, slipR, C, DT, G, D, SIX };
