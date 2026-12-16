// Fizika Test V1: the new 'nova' model on its own (Car._nova1 in core.js). Car.stepNova drives it on a dry, sunny road while the car has
// not been in the rain, the snow or on the ice (Car.nv1.lat); the old model, and what both models must do: nova.test.js; the old model held
// to main in the wet: nova1-varovalo.test.js; cs: golden.test.js. Real-world figures set the bands here, not this model's own outputs: a
// value outside a band is a finding about the physics, not a reason to move the band. On the flat test plane (tests/lib/handling.js), the
// assist high (Visoka) and the normal style unless noted; the six cars are the brief's six kinds: a road car (pico), a rear-driven sports
// car (kaze), a four-wheel-drive sports car (vortex), a GT race car (tiger), a formula (formula) and a truck (titan):
// - the gate: a dry car drives the new model; rain on the car (Car.wx), a track in the rain or with snow latch it to the old model for good,
//   back on the dry too (the old model's numbers there are main's); a cs car never runs it
// - the tyres' grip across, the peak side acceleration (the best of the three assist levels, full lock at 60 km/h, the GT and the formula
//   at 90 km/h: below that cs's top turn rate, not the tyre, bounds their corner; downforce taken out), by class: the game's own targets
//   of 16. 12. (the side grip raised towards the old model's cornering, the four-wheel-drive rally car at about 1.6 g; every class's
//   published skidpad band x 1.6 / 1.12, so the classes keep their order and their ratios): road car 1.36-1.5 g, sports car 1.5-1.72 g,
//   GT on slicks 1.86-2.29 g, formula 2.29-2.57 g (mechanical), truck 1.0-1.21 g; the rest of the fleet within 0.05 g of its class's
//   band (semi-slicks 1.71-1.86 g, classic cars on period tyres 1.14-1.36 g, off-roaders on all-terrain tyres 1.0-1.21 g; the grip
//   along, the brakes and the launch, stays at the published figures; the semi-trailer rigs apart: an articulated rig's corner is the trailer's,
//   cisterna.test.js); the high assist keeps 93 % of the peak or more (it holds the front tyres just short of their peak slip angle)
// - the engine: the same top speed as cs (within 1 %); from a standstill no car pulls harder than its driven tyres can (the driven axle's
//   load with the transfer, x its friction along; 6 % for the load sensitivity)
// - the brakes from 100 km/h: the distance in the class's published range (road car 33-42 m, sports car 31-38 m, GT on slicks 24-32 m,
//   formula 17-26 m, truck 40-60 m); the deceleration 0.63-0.88 x the side grip (0.9-1.25 x the published side grip: a tyre's peak along
//   is 5-10 % above its peak across, ABS gets 90-95 % of it, the formula's downforce and drag add a little at 100 km/h; the side grip is
//   the raised one, x 1.6 / 1.12); the ABS keeps the wheels turning on the high and
//   the middle assist (no lock), pulses 3-20 times a second (real systems: about 4-15) and holds the front tyres' slip near their peak
//   (0.7-1.5 x it; the peak 6-20 %); the low assist's looser ABS stops 1-15 % longer
// - the weight on the four wheels: their loads add up to the weight (and the downforce) within 1 %; braking moves m a h / L onto the front
//   axle and a steady corner m a h / track onto the outer wheels (within 10 %: the real deceleration and side acceleration of the path,
//   not a lagged mix of drag and slope), the front axle taking 50-70 % of the side's (roll stiffness to the front: road cars 55-65 %); the
//   centres of gravity: formula 0.25-0.35 m, GT 0.35-0.45 m, sports car 0.42-0.52 m, road car 0.45-0.6 m, truck 0.8-1.3 m
// - full lock on the buttons at 60, 110 and 160 km/h (below 0.9 x the car's top speed): no spin, the body's slide under 8 deg, at least
//   0.9 x the side acceleration of the same lock on the analogue steering
// - a steady corner (0.6 of the lock): the body's slide under 3 deg, the slide per path rate 0-0.2 s (a real car's body slip at the
//   centre of gravity grows to a few degrees nose-in with the side acceleration: about 0.05-0.1 s x the path rate)
// - the turn-in and release on the buttons at 80 and 120 km/h (handling.js turnExit): the path rate rises in 0.15-0.5 s, overshoots at
//   most 1.6 x, the car straightens itself without a swing past the straight (cross 0), the path rate's undershoot under 8.6 deg/s (6 x 1.6 / 1.12: the
//   swing back grows with the side grip)
// - a sine with dwell (0.7 Hz, 5 and 6.5 x the lock for 0.3 g at 80 km/h, at most full lock; the light cars, under 3.5 t): 1 s after the
//   steering ends the yaw rate under 35 % of its peak, 1.75 s after under 20 % (the electronic stability test's limits for road cars)
// - the sliding style (Car.nvSl, Nastavitve → Slog nove fizike: Drseč), full lock on the buttons at 110 km/h, the speed held: the three
//   drift-assist levels clearly apart (rear- and four-wheel-drive cars, the GT, the formula, the truck, the little rear-engined car: low
//   at least 5 deg past the middle, the middle at least 5 deg past the high; a front-driven car, and the off-roader, slide only on the low
//   one: low at least 8 deg past the middle), all under 45 deg, no spin; the normal style, a rear-driven car's tail on the throttle in a
//   full-lock corner at 70 km/h: the low assist at least 4 deg past the middle, the middle at least 4 deg past the high
// - the surfaces (the existing relative grip: cs's shares, CSSURF, the kerb's and the loose ground's own numbers, NVK, scaled to the new
//   grip): full lock at 60 km/h (the GT and the formula 90) on a kerb at least 0.9 x the asphalt's, on the grass and the gravel under 0.75 x, each surface within
//   0.08 of the share those numbers give (the whole fleet: within 0.12, the grass and the gravel under 0.9 x); two wheels on the grass at 100 km/h, coasting: more
//   slowing than on the asphalt (0.02 g or more), the car fidgets, no spin; across a grass strip set at an angle at 80 km/h: no spin, no
//   jump of the side acceleration from one step to the next over 0.1 g (each wheel's grip changes smoothly)
// - the recovery: a knock of 2.5 rad/s of yaw at 100 km/h on the low assist (no stability aid), a calm driver (2 x the slide he sees
//   0.15 s late, off the throttle): no spin, the slide back within 2 deg for good within 4 s, at most 3 swings from side to side
// - the rivals' speed profile (Race._prof): in a nova race on a dry road each rival drives a profile of its own car's grip and brakes,
//   slower than the one the same rival has in a cs race (that one asks for more grip than the new model gives); in the rain they are back
//   on a cs race's profile in the same rain, and a race that starts in the rain never gives them one
'use strict';
const { loadCore } = require('./lib/core.js');

const C = loadCore();
const HN = require('./lib/handling.js')(C, 'nova'), HC = require('./lib/handling.js')(C, 'cs');
// (the old model, Car._nova, for the figures shown beside the new one's: a car latched to it, as the rain or the snow latch it)
const CL = Object.assign({}, C, { Car: class extends C.Car { constructor(M, o) { super(M, o); if (this.nv1) this.nv1.lat = 1; } } });
const HL = require('./lib/handling.js')(CL, 'nova');
const { DT, G } = HN, D = 180 / Math.PI;
const SIX = ['pico', 'kaze', 'vortex', 'tiger', 'formula', 'titan'];
const BAND = { road: [1.36, 1.5], sport: [1.5, 1.72], semi: [1.71, 1.86], gt: [1.86, 2.29], formula: [2.29, 2.57], classic: [1.14, 1.36], offroad: [1.0, 1.21], truck: [1.0, 1.21] };
const VG = (key) => key === 'gt' || key === 'formula' ? 90 : 60;   // (km/h: below it cs's own most turning rate, CSK.wMax, holds these two classes back, not their tyres)
const STOP = { road: [33, 42], sport: [31, 38], gt: [24, 32], formula: [17, 26], truck: [40, 60] };
const CG = { road: [0.45, 0.6], sport: [0.42, 0.52], gt: [0.35, 0.45], formula: [0.25, 0.35], truck: [0.8, 1.3] };

const checks = [];
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : String(v);
const clamp = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
const wrapPi = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const bodySlip = (c) => c._v > 1 ? wrapPi(Math.atan2(c.vz, c.vx) - c.h) : 0;
const finite = (c) => Number.isFinite(c.x + c.z + c.vx + c.vz + c.h + c.w);
const model = (id) => C.MODELS.find(m => m.id === id);
const cls = (c) => c.nv1 && c.nv1.c;   // the car's new-model class (nv1Class), set by its first step

// the speed held, the steer s held for T s: the side acceleration of the path (g) and the body's slide over the last 1.5 s
function hold(H, id, kmh, s, o = {}) {
  const c = H.mkCar(id, { v: kmh, assist: o.assist ?? 2, digital: o.digital }), T = o.T || 5; if (o.slide) c.nvSl = true;
  let ay = 0, sl = 0, n = 0, bMax = 0, spun = false;
  if (o.straight) for (let i = 0; i < o.straight / DT; i++) H.step(c, { st: 0, thr: 'hold' });
  for (let i = 0; i < T / DT; i++) {
    H.step(c, { st: s, thr: 'hold' }); const b = Math.abs(bodySlip(c)) * D; if (b > bMax) bMax = b; if (b > 90) spun = true;
    if (i >= (T - 1.5) / DT) { ay += Math.abs(c._om) * c._v / G; sl += -bodySlip(c) * Math.sign(c._om || 1) * D; n++; }
  }
  return { c, ay: ay / n, slip: sl / n, bMax, spun, ok: finite(c) };
}
const down = (c, kmh) => 1 + (c.aeroK || 0) * (kmh / 3.6) ** 2;

// ---- the gate ----
{
  const c = HN.mkCar('kaze', { v: 80 }); for (let i = 0; i < 60; i++) HN.step(c, { st: 0.2, thr: 'hold' });
  ok('gate: a dry car drives the new model (its class set, not latched)', cls(c) && c.nv1.lat === 0 && c.nv1.on === 1, `class ${cls(c) && cls(c).key}, lat ${c.nv1.lat}, on ${c.nv1.on}`);
  const latch = (how) => {
    const k = HN.mkCar('kaze', { v: 80 }); for (let i = 0; i < 30; i++) HN.step(k, { thr: 'hold' });
    how(true, k); HN.step(k, { thr: 'hold' }); const l1 = k.nv1.lat; how(false, k);
    for (let i = 0; i < 60; i++) HN.step(k, { thr: 'hold' }); return [l1, k.nv1.lat, finite(k)];
  };
  const wet = latch((on, k) => { k.wx.w = on ? 0.4 : 0; }), rain = latch((on) => { if (on) HN.plane.inRain = true; else delete HN.plane.inRain; }),
    snow = latch((on) => { if (on) HN.plane.snowK = 1; else delete HN.plane.snowK; });
  ok('gate: rain on the car, a track in the rain or with snow latch the car to the old model at once, and for good (back on the dry too)', [wet, rain, snow].every(r => r[0] === 1 && r[1] === 1 && r[2]),
    `wet ${wet}, rain ${rain}, snow ${snow} (latched after one step, after 60 steps on the dry, finite)`);
  const k = HC.mkCar('kaze', { v: 80 }); for (let i = 0; i < 120; i++) HC.step(k, { st: 0.3, thr: 'hold' });
  ok('gate: a cs car never runs the new model', k.nv1.on === 0 && !k.nv1.c, `on ${k.nv1.on}, class ${k.nv1.c ? k.nv1.c.key : 'none'}`);
}

// ---- the tyres' grip, by class ----
const LIM = {};
{
  for (const M of C.MODELS) {
    if (M.trailer) continue;
    const c0 = HN.mkCar(M.id, { v: 60 }); HN.step(c0, { thr: 'hold' });
    const vg = VG(cls(c0).key), r = [0, 1, 2].map(a => hold(HN, M.id, vg, 1.0, { assist: a })), dk = down(r[2].c, vg), g = r.map(x => x.ay / dk);
    LIM[M.id] = { key: cls(r[2].c).key, g: Math.max(...g), gV: g[2], spun: r.some(x => x.spun || !x.ok) };
  }
  for (const id of SIX) {
    const L = LIM[id], B = BAND[L.key];
    ok(`grip ${id} (${L.key}): the peak side acceleration ${B[0]}-${B[1]} g (full lock at ${VG(L.key)} km/h, the best level; downforce out)`, L.g >= B[0] && L.g <= B[1] && !L.spun, `${f(L.g, 3)} g`);
  }
  const out = Object.entries(LIM).filter(([, L]) => !(L.g >= BAND[L.key][0] - 0.05 && L.g <= BAND[L.key][1] + 0.05) || L.spun);
  const span = {}; for (const [id, L] of Object.entries(LIM)) { const s = span[L.key] || (span[L.key] = [9, 0, '', '']); if (L.g < s[0]) { s[0] = L.g; s[2] = id; } if (L.g > s[1]) { s[1] = L.g; s[3] = id; } }
  ok('grip, the whole fleet (no semi-trailer rigs): each car within 0.05 g of its class\'s band, no spin', out.length === 0,
    (out.length ? 'outside: ' + out.map(([id, L]) => `${id} ${L.key} ${f(L.g, 3)}`).join(', ') + '; ' : '') + Object.entries(span).map(([k, s]) => `${k} ${f(s[0], 3)} (${s[2]})-${f(s[1], 3)} (${s[3]})`).join(', '));
  const vis = SIX.map(id => [id, LIM[id].gV / LIM[id].g]);
  ok('grip: the high assist keeps 93 % of the peak or more', vis.every(([, q]) => q >= 0.93), vis.map(([id, q]) => `${id} ${f(q * 100, 1)} %`).join(', '));
}

// ---- the engine ----
const TOP = {};
{
  const tops = SIX.map(id => { const n = HN.topOf(id)._v * 3.6, s = HC.topOf(id)._v * 3.6; TOP[id] = n; return [id, n, s]; });
  ok('engine: the top speed as cs\'s (within 1 %)', tops.every(([, n, s]) => Math.abs(n / s - 1) < 0.01), tops.map(([id, n, s]) => `${id} ${f(n, 1)} (cs ${f(s, 1)})`).join(', '));
  const pull = SIX.map(id => {
    const c = HN.mkCar(id, { v: 0 }), v = []; let t = 0;
    while (c._v * 3.6 < 100 && t < 40) { HN.step(c, { thr: 1 }); t += DT; v.push(c._v); }
    const W = Math.round(0.25 / DT); let best = 0; for (let i = W; i < v.length; i++) best = Math.max(best, (v[i] - v[i - W]) / (W * DT));
    const K = cls(c), M = c.m, L = M.a + M.b, mk = K.mu * K.kx, dr = M.drive;
    const lim = dr === 'AWD' ? mk * G : dr === 'FF' ? mk * G * (M.b / L) / (1 + mk * K.h / L) : mk * G * (M.a / L) / Math.max(0.2, 1 - mk * K.h / L);
    return [id, best, lim, t];
  });
  ok('engine: from a standstill no car pulls harder than its driven tyres can (the best 0.25 s, at most 1.06 x)', pull.every(([, a, l]) => a <= 1.06 * l),
    pull.map(([id, a, l, t]) => `${id} ${f(a / G)} g of ${f(l / G)} (0-100 ${f(t, 1)} s)`).join(', '));
}

// ---- the brakes from 100 km/h ----
{
  const stop = (id, assist) => {
    const c = HN.mkCar(id, { v: 100, assist }); let t = 0, lock = 0, rel = 0, dir = 0, pp = null, sl = 0, ns = 0, tA = null, tB = null;
    while (c._v > 0.3 && t < 15) {
      HN.step(c, { thr: 0, brk: 1 }); t += DT; if (c.lock) lock++;
      const F = c.nv1.f, p = F[16], kmh = c._v * 3.6;
      if (kmh < 85 && kmh > 20) {
        if (tA == null) tA = t; tB = t;
        if (pp != null) { const d = p - pp; if (d < -1e-9) { if (dir >= 0) rel++; dir = -1; } else if (d > 1e-9) dir = 1; }
        sl += (Math.abs(F[8]) + Math.abs(F[9])) / 2; ns++;
      }
      pp = p;
    }
    const K = cls(c);
    return { d: c.x, g: (100 / 3.6) ** 2 / (2 * c.x) / G, lock: lock * DT, abs: c.nv1.abs, hz: tB > tA ? rel / (tB - tA) : 0, slip: ns ? sl / ns / K.tF : 0, tF: K.tF, key: K.key };
  };
  const R = SIX.map(id => [id, [2, 1, 0].map(a => stop(id, a))]);
  ok('brakes: 100-0 km/h in the class\'s published range (road 33-42 m, sports 31-38, GT 24-32, formula 17-26, truck 40-60)', R.every(([, s]) => s[0].d >= STOP[s[0].key][0] && s[0].d <= STOP[s[0].key][1]),
    R.map(([id, s]) => `${id} ${f(s[0].d, 1)} m`).join(', '));
  ok('brakes: the deceleration 0.63-0.88 x the side grip', R.every(([id, s]) => s[0].g / LIM[id].g >= 0.63 && s[0].g / LIM[id].g <= 0.88),
    R.map(([id, s]) => `${id} ${f(s[0].g, 3)} g (${f(s[0].g / LIM[id].g)} x)`).join(', '));
  ok('brakes: ABS on the high and the middle assist (no wheel locks; it acts)', R.every(([, s]) => s[0].lock === 0 && s[1].lock === 0 && s[0].abs > 0),
    R.map(([id, s]) => `${id} lock ${f(s[0].lock)}/${f(s[1].lock)} s, ABS steps ${s[0].abs}`).join(', '));
  ok('brakes: the ABS pulses 3-20 times a second (85-20 km/h)', R.every(([, s]) => s[0].hz >= 3 && s[0].hz <= 20 && s[1].hz >= 3 && s[1].hz <= 20),
    R.map(([id, s]) => `${id} ${f(s[0].hz, 1)}/${f(s[1].hz, 1)} Hz`).join(', '));
  ok('brakes: the ABS holds the front tyres\' slip near their peak (0.7-1.5 x it; the peak 6-20 %)', R.every(([, s]) => s[0].slip >= 0.7 && s[0].slip <= 1.5 && s[0].tF >= 0.06 && s[0].tF <= 0.2),
    R.map(([id, s]) => `${id} ${f(s[0].slip)} x of ${f(s[0].tF * 100, 1)} %`).join(', '));
  ok('brakes: the low assist\'s looser ABS stops 1-15 % longer', R.every(([, s]) => s[2].d / s[0].d >= 1.01 && s[2].d / s[0].d <= 1.15),
    R.map(([id, s]) => `${id} +${f((s[2].d / s[0].d - 1) * 100, 1)} %`).join(', '));
}

// ---- the weight on the four wheels ----
{
  const rows = SIX.map(id => {
    const c = HN.mkCar(id, { v: 100 }); for (let i = 0; i < 1 / DT; i++) HN.step(c, { thr: 'hold' });
    const K = cls(c), M = c.m, L = M.a + M.b, m = M.mass + (c.fuelKg || 0), F = c.nv1.f, sum = F[12] + F[13] + F[14] + F[15], want = m * G * down(c, c._v * 3.6);
    // braking: the front axle's load above its static share, against m a h / L with the deceleration measured from the speed
    let t = 0, v0 = null, t0 = 0, v1 = 0, t1 = 0, gain = 0, n = 0;
    while (c._v * 3.6 > 30 && t < 10) {
      HN.step(c, { thr: 0, brk: 1 }); t += DT;
      if (t >= 0.6) { if (v0 == null) { v0 = c._v; t0 = t; } v1 = c._v; t1 = t; const s = F[12] + F[13] + F[14] + F[15]; gain += F[12] + F[13] - s * M.b / L; n++; }
    }
    const ax = (v0 - v1) / (t1 - t0), lon = (gain / n) / (m * ax * K.h / L);
    // a steady corner: the outer wheels' load above the inner's, half of it, against m a h / track; the front axle's share of it
    const k = HN.mkCar(id, { v: 60 }); let side = 0, front = 0, ay = 0, q = 0;
    for (let i = 0; i < 4 / DT; i++) { HN.step(k, { st: 0.6, thr: 'hold' }); if (i >= 2.5 / DT) { const Z = k.nv1.f; side += (Z[12] + Z[14] - Z[13] - Z[15]) / 2; front += (Z[12] - Z[13]) / 2; ay += Math.abs(k._om) * k._v; q++; } }
    const lat = Math.abs(side / q) / (m * (ay / q) * K.hY / (2 * k.tw)), fr = (front / q) / (side / q);
    return { id, key: K.key, h: K.h, sum: sum / want, lon, ax, lat, ay: ay / q, fr };
  });
  ok('loads: the four add up to the weight and the downforce (within 1 %)', rows.every(r => Math.abs(r.sum - 1) < 0.01), rows.map(r => `${r.id} ${f(r.sum, 4)}`).join(', '));
  ok('loads: braking moves m a h / L onto the front axle (within 10 %, the measured deceleration)', rows.every(r => Math.abs(r.lon - 1) < 0.1), rows.map(r => `${r.id} ${f(r.lon, 3)} x at ${f(r.ax / G)} g`).join(', '));
  ok('loads: a steady corner moves m a h / track onto the outer wheels (within 10 %), the front axle taking 50-70 % of it', rows.every(r => Math.abs(r.lat - 1) < 0.1 && r.fr >= 0.5 && r.fr <= 0.7),
    rows.map(r => `${r.id} ${f(r.lat, 3)} x at ${f(r.ay / G)} g, front ${f(r.fr * 100, 0)} %`).join(', '));
  const hs = Object.fromEntries(rows.map(r => [r.id, r.h]));
  ok('loads: the centres of gravity in their class\'s range, the formula lowest, then the GT, the sports and road cars, the truck highest', rows.every(r => r.h >= CG[r.key][0] && r.h <= CG[r.key][1]) &&
    hs.formula < hs.tiger && hs.tiger < Math.min(hs.kaze, hs.vortex, hs.pico) && Math.max(hs.kaze, hs.vortex, hs.pico) < hs.titan, rows.map(r => `${r.id} ${f(r.h)} m`).join(', '));
}

// ---- full lock on the buttons ----
{
  const rows = [];
  for (const id of SIX) for (const kmh of [60, 110, 160]) {
    if (kmh > 0.9 * TOP[id]) continue;
    const k = hold(HN, id, kmh, 1.0, { digital: true, straight: 0.3, T: 3 }), a = hold(HN, id, kmh, 1.0, { T: 3 });
    rows.push({ id, kmh, b: k.bMax, spun: k.spun || !k.ok, q: k.ay / a.ay });
  }
  ok('keys: full lock at 60, 110, 160 km/h: no spin, the slide under 8 deg, 0.9 x the analogue lock\'s side acceleration or more', rows.every(r => !r.spun && r.b < 8 && r.q >= 0.9),
    rows.map(r => `${r.id} ${r.kmh} ${f(r.b, 1)} deg ${f(r.q)} x`).join(', '));
}

// ---- a steady corner, the turn-in and release, the sine with dwell ----
{
  const V = { pico: 80, kaze: 80, vortex: 100, tiger: 120, formula: 140, titan: 70 };
  const st = SIX.map(id => [id, HN.steady(id, V[id], 0.6)]);
  ok('steady corner (0.6 of the lock): the body\'s slide under 3 deg, 0-0.2 s x the path rate', st.every(([, s]) => Math.abs(s.slip) < 3 && s.tau >= 0 && s.tau <= 0.2),
    st.map(([id, s]) => `${id} ${V[id]} km/h ${f(s.ay)} g ${f(s.slip, 2)} deg ${f(s.tau, 3)} s`).join(', '));
  const te = []; for (const id of SIX) for (const kmh of [80, 120]) if (kmh <= 0.9 * TOP[id]) te.push([id, kmh, HN.turnExit(id, kmh)]);
  ok('turn-in and release on the buttons (80, 120 km/h): the path rate rises in 0.15-0.5 s, overshoots at most 1.6 x, no swing past the straight, undershoot under 8.6 deg/s',
    te.every(([, , t]) => t.rRise >= 0.15 && t.rRise <= 0.5 && t.over <= 1.6 && t.cross === 0 && t.rMin > -8.6),
    te.map(([id, kmh, t]) => `${id} ${kmh} ${f(t.rRise, 3)} s ${f(t.over)} x ${f(t.rMin, 1)}`).join(', '));
  const sine = (id, amp) => {
    const c = HN.mkCar(id, { v: 80 }), fq = 0.7, T1 = 0.75 / fq, T2 = T1 + 0.5, T3 = T2 + 0.25 / fq;
    for (let i = 0; i < 1 / DT; i++) HN.step(c, { st: 0, thr: 'hold' });
    let wPk = 0, w1 = null, w175 = null, spun = false;
    for (let i = 0; i < (T3 + 2) / DT; i++) {
      const t = i * DT, s = t < T1 ? amp * Math.sin(2 * Math.PI * fq * t) : t < T2 ? -amp : t < T3 ? -amp * Math.cos(2 * Math.PI * fq * (t - T2)) : 0;
      HN.step(c, { st: s, thr: 0 });
      if (t > T1 * 0.5) wPk = Math.max(wPk, Math.abs(c.w)); if (w1 == null && t >= T3 + 1) w1 = Math.abs(c.w); if (w175 == null && t >= T3 + 1.75) w175 = Math.abs(c.w);
      if (Math.abs(bodySlip(c)) > Math.PI / 2) spun = true;
    }
    return { r1: w1 / wPk, r175: w175 / wPk, spun: spun || !finite(c) };
  };
  const sd = [];
  for (const id of SIX) {
    if (model(id).mass > 3500) continue;
    const a03 = HN.steady(id, 80, 0.1).ay, s03 = 0.1 * 0.3 / a03;
    for (const k of [5, 6.5]) { const amp = Math.min(1, k * s03); sd.push([id, amp, sine(id, amp)]); }
  }
  ok('sine with dwell at 80 km/h (5 and 6.5 x the lock for 0.3 g): the yaw rate under 35 % of its peak 1 s after, under 20 % 1.75 s after, no spin',
    sd.every(([, , r]) => r.r1 < 0.35 && r.r175 < 0.2 && !r.spun), sd.map(([id, a, r]) => `${id} ${f(a)}: ${f(r.r1 * 100, 0)}/${f(r.r175 * 100, 0)} %`).join(', '));
}

// ---- the sliding style and the drift assist's levels ----
{
  const ladder = (id) => [0, 1, 2].map(a => { const kmh = Math.min(110, 0.85 * (TOP[id] || 200)); return hold(HN, id, kmh, 1.0, { assist: a, digital: true, slide: true, straight: 0.3, T: 3 }); });
  const IDS = ['pico', 'kaze', 'vortex', 'tiger', 'formula', 'titan', 'muscle', 'miska', 'truck'];
  const rows = IDS.map(id => { const r = ladder(id), K = cls(r[2].c); return { id, ff: model(id).drive === 'FF' || K.key === 'offroad', b: r.map(x => x.bMax), spun: r.some(x => x.spun || !x.ok) }; });
  ok('sliding style, full lock on the buttons at 110 km/h: the three levels apart (low > middle + 5 > high + 5 deg; front-driven and the off-roader: low > middle + 8), under 45 deg, no spin',
    rows.every(r => !r.spun && r.b.every(b => b < 45) && (r.ff ? r.b[0] >= r.b[1] + 8 && r.b[1] >= r.b[2] - 1 : r.b[0] >= r.b[1] + 5 && r.b[1] >= r.b[2] + 5)),
    rows.map(r => `${r.id}${r.ff ? '*' : ''} ${r.b.map(b => f(b, 1)).join('/')}`).join(', '));
  const plin = (id, a) => {
    const c = HN.mkCar(id, { v: 70, assist: a, digital: true }); for (let i = 0; i < 2.5 / DT; i++) HN.step(c, { st: 1, thr: 'hold' });
    let mx = 0, spun = false; for (let i = 0; i < 4 / DT; i++) { HN.step(c, { st: 1, thr: 1 }); const b = Math.abs(bodySlip(c)) * D; mx = Math.max(mx, b); if (b > 90) spun = true; }
    return [mx, spun || !finite(c)];
  };
  const pk = ['kaze', 'muscle'].map(id => [id, [0, 1, 2].map(a => plin(id, a))]);
  ok('normal style, the throttle in a full-lock corner at 70 km/h, rear-driven cars: low > middle + 4 > high + 4 deg, no spin',
    pk.every(([, r]) => r.every(x => !x[1]) && r[0][0] >= r[1][0] + 4 && r[1][0] >= r[2][0] + 4), pk.map(([id, r]) => `${id} ${r.map(x => f(x[0], 1)).join('/')}`).join(', '));
}

// ---- the surfaces ----
{
  // the share of its asphalt grip a car holds on each surface, full lock at 60 km/h, against the share the surfaces' own numbers give it:
  // the existing relative grip, the same numbers the old model goes by (cs's side share of each surface, CSSURF; the kerb's NVK.kerbLat;
  // slicks and off-road tyres on loose ground, model.loose, with NVK.slick of the difference), scaled to the new model's asphalt. What
  // the measured share takes in besides (the grass's bumps, the tyres' load) is what the margin allows. cs's shares and the old model's
  // are shown, not judged: cs's steady corner at full lock is its own (the truck's does not hold 60 km/h there), and the old model's
  // bumps cost it up to 0.2 of the numbers' share on the grass
  const SF = [1, 2, 3, 5], SN = ['kerb', 'grass', 'gravel', 'makadam'];
  const coef = (M, sf) => sf === 1 ? C.CSSURF[1].lat * C.NVK.kerbLat : C.CSSURF[sf].lat * (M.loose ? 1 - (1 - M.loose) * C.NVK.slick : 1);
  const share = (H, id) => { const v = VG(LIM[id].key); H.surf(0); const a0 = H.steady(id, v, 1.0).ay, s = SF.map(k => { H.surf(k); return H.steady(id, v, 1.0).ay / a0; }); H.surf(0); return s; };
  const fleet = C.MODELS.filter(M => !M.trailer).map(M => { const n = share(HN, M.id), c = SF.map(k => coef(M, k)); return { id: M.id, n, c, e: Math.max(...n.map((x, i) => Math.abs(x - c[i]))) }; });
  const six = SIX.map(id => fleet.find(r => r.id === id)), worst = fleet.reduce((w, r) => r.e > w.e ? r : w);
  ok('surfaces, full lock at 60 km/h (GT and formula 90; kerb/grass/gravel/makadam): a kerb 0.9 x the asphalt or more, the grass and the gravel under 0.75 x, each within 0.08 of the share the surfaces\' numbers give',
    six.every(r => r.n[0] >= 0.9 && r.n[1] < 0.75 && r.n[2] < 0.75 && r.e <= 0.08),
    six.map(r => `${r.id} ${r.n.map(x => f(x)).join('/')} (numbers ${r.c.map(x => f(x)).join('/')}; cs ${share(HC, r.id).map(x => f(x)).join('/')}, old model ${share(HL, r.id).map(x => f(x)).join('/')})`).join(', '));
  ok('surfaces, the whole fleet (no semi-trailer rigs): the grass and the gravel under 0.9 x the asphalt, each surface within 0.12 of the share its numbers give',
    fleet.every(r => r.n[1] < 0.9 && r.n[2] < 0.9 && r.e <= 0.12),
    `${fleet.length} cars, the furthest ${worst.id} ${f(worst.e, 3)} (${worst.n.map(x => f(x)).join('/')} against ${worst.c.map(x => f(x)).join('/')}), the old model's furthest ` +
    (() => { const o = C.MODELS.filter(M => !M.trailer).map(M => { const n = share(HL, M.id); return { id: M.id, e: Math.max(...n.map((x, i) => Math.abs(x - coef(M, SF[i])))) }; }).reduce((w, r) => r.e > w.e ? r : w); return `${o.id} ${f(o.e, 3)}`; })());
  const zone = (fn) => ({ hasElev: false, def: {}, open: false, rings: [], altC: [], query(x, z, h, o) { o = o || {}; Object.assign(o, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }); return o; },
    surface(q) { return fn(q.s, q.d); } });
  const grass = (id, sf) => {
    const T = zone((x, z) => z > 0 ? sf : 0), c = HN.mkCar(id, { v: 100 }), om = []; let pa = 0, v1 = 0, v2 = 0, spun = false;
    for (let i = 0; i < 2.5 / DT; i++) {
      c.inSteer = c.steer = clamp(-0.25 * c.z - 0.15 * c.vz); c.inThr = 0; c.inBrk = 0; c.step(DT, T);
      const a = Math.atan2(c.vz, c.vx); om.push((a - pa) / DT * D); pa = a; if (Math.abs(bodySlip(c)) > Math.PI / 2) spun = true;
      if (i === Math.round(0.5 / DT)) v1 = Math.hypot(c.vx, c.vz); if (i === Math.round(1 / DT)) v2 = Math.hypot(c.vx, c.vz);
    }
    let s2 = 0, n = 0; for (let i = 60; i < om.length - 60; i++) { let m = 0; for (let j = i - 60; j <= i + 60; j++) m += om[j]; m /= 121; s2 += (om[i] - m) ** 2; n++; }
    return { dec: (v1 - v2) / 0.5 / G, rms: Math.sqrt(s2 / n), spun: spun || !finite(c) };
  };
  const gz = SIX.map(id => { const a = grass(id, 0), g = grass(id, 2); return [id, g.dec - a.dec, g.rms, a.rms, g.spun]; });
  ok('surfaces, two wheels on the grass at 100 km/h, coasting: 0.02 g or more slowing than on the asphalt, the car fidgets (rms of its turn > 0.5 deg/s, asphalt < 0.3), no spin',
    gz.every(([, d, rg, ra, sp]) => d >= 0.02 && rg > 0.5 && ra < 0.3 && !sp), gz.map(([id, d, rg, ra]) => `${id} +${f(d)} g rms ${f(rg, 1)}/${f(ra, 1)}`).join(', '));
  const strip = (id) => {
    const T = zone((x, z) => { const u = x - 0.6 * z; return u > 40 && u < 65 ? 2 : 0; }), c = HN.mkCar(id, { v: 80 }); let jump = 0, pa = null, spun = false;
    for (let i = 0; i < 5 / DT; i++) {
      c.inSteer = 0.25; c.steer += clamp(0.25 - c.steer, -16 * DT, 16 * DT); c.inBrk = 0; c.inHand = 0;
      const e = 80 / 3.6 - Math.hypot(c.vx, c.vz); c.inThr = clamp(0.3 + 0.35 * e, 0, 1);
      const pvx = c.vx, pvz = c.vz; c.step(DT, T); const v2 = Math.hypot(c.vx, c.vz), om = v2 > 1 ? (pvx * c.vz - pvz * c.vx) / (v2 * v2) / DT : 0, ay = Math.abs(om) * v2 / G;
      if (i > 30 && pa != null) jump = Math.max(jump, Math.abs(ay - pa)); pa = ay; if (Math.abs(bodySlip(c)) > Math.PI / 2) spun = true;
    }
    return [jump, spun || !finite(c)];
  };
  const sp = SIX.map(id => [id, strip(id)]);
  ok('surfaces, across a grass strip at an angle at 80 km/h: no spin, the side acceleration never jumps over 0.1 g from one step to the next', sp.every(([, r]) => r[0] < 0.1 && !r[1]),
    sp.map(([id, r]) => `${id} ${f(r[0], 3)} g`).join(', '));
}

// ---- the recovery after a knock ----
{
  const knock = (id) => {
    const c = HN.mkCar(id, { v: 100, assist: 0 }), LAG = Math.round(0.15 / DT), seen = [];
    for (let i = 0; i < 1 / DT; i++) HN.step(c, { st: 0, thr: 'hold' });
    c.w += 2.5; let bPk = 0, spun = false, rec = null, calm = 0, cross = 0, prev = 0;
    for (let i = 0; i < 6 / DT; i++) {
      const t = i * DT, b = bodySlip(c), tr = c._v > 1 ? Math.atan2(c.vz, c.vx) : c.h; seen.push(b);
      const bS = seen.length > LAG ? seen[seen.length - 1 - LAG] : 0; HN.step(c, { st: clamp(2 * bS - 1.5 * wrapPi(tr)), thr: 0 });
      const b1 = bodySlip(c) * D, ab = Math.abs(b1); bPk = Math.max(bPk, ab); if (ab > 90) spun = true;
      if (ab < 2) { calm += DT; if (calm >= 0.5 && rec == null) rec = t - 0.5 + DT; } else { calm = 0; if (rec != null && ab > 4) rec = null; }
      const q = b1 > 2 ? 1 : b1 < -2 ? -1 : 0; if (q && prev && q !== prev) cross++; if (q) prev = q;
    }
    return { bPk, spun: spun || !finite(c), rec, cross };
  };
  const rows = SIX.map(id => [id, knock(id)]);
  ok('recovery: a 2.5 rad/s knock at 100 km/h, the low assist, a calm driver: no spin, calm within 4 s, at most 3 swings', rows.every(([, r]) => !r.spun && r.rec != null && r.rec <= 4 && r.cross <= 3),
    rows.map(([id, r]) => `${id} ${f(r.bPk, 1)} deg ${r.rec == null ? '-' : f(r.rec, 2)} s ${r.cross}`).join(', '));
}

// ---- the rivals' speed profile on a dry road (Race._prof) ----
{
  const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, rnd = Math.random;
  const T = new C.Track(C.TRACKS.find(d => d.id === 'jezero'));
  const race = (id, phys, o) => { Math.random = seeded(64); return new C.Race(T, Object.assign({ numAI: 7, playerGrid: 8, laps: 3, playerModel: model(id), assist: 2, seed: 9, difficulty: 1, damage: 2, phys }, o || {})); };
  const rivals = (r) => r.cars.filter(c => !c.isPlayer && !c.net);
  const kmh = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length * 3.6; };
  const same = (a, b) => a === b || (!!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]));
  const dry = [], wet = [];
  for (const id of SIX) {
    const n = race(id, 'nova'), k = race(id, 'cs'), an = rivals(n), ak = rivals(k);
    const own = an.filter((c, i) => n._nv1V && n._nv1V.has(c) && c.vprof instanceof Float32Array && c.vprof !== n.vprof && ak[i].m === c.m);
    const slow = own.filter(c => { const i = an.indexOf(c); return kmh(c.vprof) < kmh(ak[i].vprof || k.vprof); });
    dry.push({ id, n: an.length, own: own.length, slow: slow.length, cs: !k._nv1V, v: own.length ? kmh(own[0].vprof) : NaN, v0: kmh(ak[0].vprof || k.vprof) });
    n.setRain(0.5); k.setRain(0.5);
    const back = an.filter((c, i) => same(c.vprof, ak[i].vprof)).length;
    const n0 = race(id, 'nova', { rain: 0.5 }), k0 = race(id, 'cs', { rain: 0.5 }), a0 = rivals(n0), b0 = rivals(k0);
    wet.push({ id, n: an.length, back, set: n._nv1V, start: a0.filter((c, i) => same(c.vprof, b0[i].vprof)).length, set0: n0._nv1V });
  }
  Math.random = rnd;
  ok('the rivals on a dry road: in a nova race each drives a speed profile of its own car, slower than the profile it has in a cs race (that one asks for more grip than the new model gives); a cs race gives none',
    dry.every(x => x.own === x.n && x.slow === x.n && x.n === 7 && x.cs), dry.map(x => `${x.id} ${x.own}/${x.n} own, ${x.slow} slower (the first ${f(x.v, 1)} km/h, in cs ${f(x.v0, 1)})${x.cs ? '' : ' cs has own'}`).join(', '));
  ok('the rivals in the rain: back on the profile of a cs race in the same rain, and none of their own when the race starts in the rain',
    wet.every(x => x.back === x.n && !x.set && x.start === x.n && !x.set0), wet.map(x => `${x.id} ${x.back}/${x.n} back, ${x.start}/${x.n} from the start`).join(', '));
}

let bad = 0;
console.log('== nova1: the new model on a dry road (Fizika Test V1)');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
