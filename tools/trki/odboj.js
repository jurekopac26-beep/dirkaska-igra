// Trki: odboj od ograje in od avta (K1589). Meri samo to, kar jedro naredi; fizike tu ni.
//   node tools/trki/odboj.js [--phys cs|nova] [--avto rally] [--json]
//   GAME_ROOT=<druga kopija igre> node tools/trki/odboj.js        ista meritev na drugi različici
// Ograja (jeklo, beton): 10, 20, 30, 40 m/s pod 10, 30, 60°, brez volana in plina, način Realistična. Stolpci: stran = največja hitrost
// težišča stran od ograje v 1,5 s po dotiku (m/s); % = delež hitrosti v ograjo; ostane = hitrost 0,5 s po dotiku (m/s); vrt = največje
// vrtenje (°/s); nos = največji zasuk smeri nosu stran od začetne v 1,5 s (°); odmik = najbližji vogal od ograje po 1,5 s (m)
// Avto v avto (dva enaka, raven): od zadaj v stoječega in v počasnejšega, s strani v stoječega (sredina, zadnja os). stran = hitrost
// narazen vzdolž smeri trka 0,15 s po dotiku; najv = največja v 0,5 s; vrt = največje vrtenje A / B
'use strict';
const path = require('path');
const { coreSource } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const SIM = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'sim.js')), handling = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'handling.js'));
const C = new Function('module', 'exports', 'require', coreSource() + '\n;return Core;')({ exports: {} }, {}, require);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, DT = 1 / 120, D = 180 / Math.PI, AVTO = arg('--avto', 'rally');
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), proge = {};
function cesta(sn) {
  if (proge[sn]) return proge[sn]; const p = [], r = Math.PI / 180, L = 1600, R = 220;
  for (let x = 0; x < L; x += 100) p.push([x, 0]); for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]); for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  const T = new C.Track({ id: 'odboj', name: 'Ravnina, Preizkus', halfWidth: 10, points: p, startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] });
  T.ogl = new Int8Array(T.N).fill(sn); T.ogr = new Int8Array(T.N).fill(sn); return proge[sn] = T;
}
const prestava = (c, v) => { const M = c.m; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; } };
function ograja(phys, sn, v, kot, o = {}) {
  const T = cesta(sn), a = kot / D; Math.random = SIM.seeded(7); C.setTest({ cv: 6 });
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === AVTO), assist: 2, seed: 9, difficulty: 1, damage: 2, phys });
  race.start(); const c = race.player, M = c.m, i = Math.round(600 / T.ds), d0 = T.br[i] - 0.3 - (M.len / 2 * Math.sin(a) + M.wid / 2 * Math.cos(a)), h = T.hd[i] + a;
  c.place(T.px[i] + T.nx[i] * d0, T.pz[i] + T.nz[i] * d0, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; prestava(c, v); T.query(c.x, c.z, -1, c.q);
  const ax = -T.nx[i], az = -T.nz[i], R = { stran: 0, vrt: 0, nos: 0, ostane: 0, sled: [] }; let k0 = -1;
  for (let k = 0; k < 420; k++) {
    if (k0 >= 0) c.inThr = o.plin || 0; c.step(DT, T); c.wallX = NaN; C.wallCollide(c, T, true, null, DT); T.query(c.x, c.z, c.q.i, c.q);
    if (k0 < 0 && !Number.isNaN(c.wallX)) k0 = k; c.hitWall = c.hitCar = c.fxWall = 0; if (k0 < 0) continue;
    const t = (k - k0) * DT, vn = c.vx * ax + c.vz * az, n = -wrap(c.h - T.hd[i]) * D; R.stran = Math.max(R.stran, vn); R.vrt = Math.max(R.vrt, Math.abs(c.w) * D); R.nos = Math.max(R.nos, n + kot);
    if (Math.abs(t - 0.5) < DT / 2) R.ostane = Math.hypot(c.vx, c.vz); R.sled.push([t, vn, Math.hypot(c.vx, c.vz), n, c.w * D]);
    if (t >= 1.5) { const ch = Math.cos(c.h), sh = Math.sin(c.h), q = {}; let m = 1e9; for (const p of c.corners) { const Q = T.query(c.x + p[0] * ch - p[1] * sh, c.z + p[0] * sh + p[1] * ch, c.q.i, q); m = Math.min(m, Q.br - Q.d); } R.odmik = m; break; }
  }
  R.del = 100 * R.stran / (v * Math.sin(a)); return R;
}
function avta(phys, tip, vA, vB, s) {
  C.setTest({ cv: 6 }); Math.random = SIM.seeded(7); const H = handling(C, phys), mk = (x, z, h, v, p) => { const c = H.mkCar(AVTO, { v: 0 }); c.isPlayer = p; c.noReverse = true; c.place(x, z, h); c.vx = v * Math.cos(h); c.vz = v * Math.sin(h); prestava(c, v); return c; };
  const M = H.mkCar(AVTO, { v: 0 }).m, B = tip === 'bok' ? mk(0, 0, Math.PI / 2, 0, false) : mk(0, 0, 0, vB, false), A = mk(-((tip === 'bok' ? M.wid : M.len) / 2 + M.len / 2 + 0.3), (tip === 'bok' ? s * M.len : s * M.wid), 0, vA, true);
  let k0 = -1; const R = { stran: 0, najv: 0, vA: 0, vB: 0, wA: 0, wB: 0 };
  for (let k = 0; k < 300; k++) {
    for (const c of [A, B]) { c.inThr = c.inBrk = c.inSteer = 0; c.step(DT, H.plane); } const p = [A.vx, B.vx, A.w, B.w]; C.carCollide(A, B);
    if (k0 < 0 && (p[0] !== A.vx || p[1] !== B.vx)) k0 = k; A.hitCar = B.hitCar = 0; if (k0 < 0) continue; const t = (k - k0) * DT, r = B.vx - A.vx; if (t <= 0.5) R.najv = Math.max(R.najv, r);
    R.wA = Math.max(R.wA, Math.abs(A.w) * D); R.wB = Math.max(R.wB, Math.abs(B.w) * D); if (Math.abs(t - 0.15) < DT / 2) { R.stran = r; R.vA = A.vx; R.vB = B.vx; }
  }
  return R;
}
module.exports = { ograja, avta };
if (require.main === module) {
  const f = (x, n = 1) => (x == null ? '-' : x.toFixed(n)).padStart(6), ph = arg('--phys', null), out = {};
  for (const phys of ph ? [ph] : ['cs', 'nova']) {
    for (const [sn, ime] of [[0, 'jeklo'], [1, 'beton']]) for (const v of [10, 20, 30, 40]) for (const kot of [10, 30, 60]) { const r = ograja(phys, sn, v, kot); delete r.sled; out[`${phys} ${ime} ${v} m/s ${kot}°`] = r; if (!process.argv.includes('--json')) console.log(`${phys.padEnd(5)}${ime} ${v} m/s ${kot}° | stran ${f(r.stran)} (${f(r.del, 0)} %) | ostane ${f(r.ostane)} | vrt ${f(r.vrt, 0)} | nos ${f(r.nos, 0)} | odmik ${f(r.odmik)}`); }
    for (const [ime, tip, a, b, s] of [['zadek stoji', 'zad', 10, 0, 0], ['zadek stoji', 'zad', 20, 0, 0], ['zadek stoji', 'zad', 30, 0, 0], ['zadek 30 v 20', 'zad', 30, 20, 0], ['zadek 40 v 30, zamik', 'zad', 40, 30, 0.4], ['zadek 40 v 20, zamik', 'zad', 40, 20, 0.4], ['bok sredina', 'bok', 10, 0, 0], ['bok sredina', 'bok', 20, 0, 0], ['bok sredina', 'bok', 30, 0, 0], ['bok zadnja os', 'bok', 20, 0, -0.3], ['bok sprednja os', 'bok', 30, 0, 0.3]]) { const r = avta(phys, tip, a, b, s); out[`${phys} ${ime} ${a}`] = r; if (!process.argv.includes('--json')) console.log(`${phys.padEnd(5)}${ime} ${a} m/s | narazen ${f(r.stran, 2)} najv ${f(r.najv, 2)} | A ${f(r.vA)} B ${f(r.vB)} | vrt ${f(r.wA, 0)} / ${f(r.wB, 0)}`); }
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(out));
}
