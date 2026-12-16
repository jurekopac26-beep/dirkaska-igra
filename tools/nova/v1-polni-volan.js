// Full steering lock on a flat dry plane, the classic physics beside the new one (report 7.5):
//   node tools/nova/v1-polni-volan.js rally,pico,kaze,tiger,formula,titan > polni-volan.txt
//   GAME_ROOT=<another checkout> node tools/nova/v1-polni-volan.js ...      (the same manoeuvre on older game code)
// each car at 60, 100 and 130 km/h, classic (assist 2 and 0) and new (assist 2, 1, 0): 1 s straight, then full lock for 6 s,
// 'hold' keeps the entry speed on the throttle, 'lift' lifts off; prints the highest 0.5 s mean of the lateral acceleration,
// its value 1 s after the turn-in and over the last second with the speed and the radius there. Only c.m.id is printed.
const { loadCore } = require(require('path').join(__dirname, '..', '..', 'tests', 'lib', 'core.js')); const C = loadCore(); const DT = 1 / 120, G = 9.81;
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
const W = { hasElev: false, def: {}, open: false, query(x, z, h, o) { o = o || {}; o.i = 0; o.a = 0; o.s = x; o.d = z; o.tx = 1; o.tz = 0; o.nx = 0; o.nz = 1; o.x = x; o.z = z; o.bl = 1e9; o.br = 1e9; return o; }, surface() { return 0; } };
function run(id, phys, assist, kmh, mode) {
  const M = C.MODELS.find(m => m.id === id), c = new C.Car(M, { isPlayer: true, phys, assist: C.ASSISTS ? C.ASSISTS[assist] : assist });
  c.place(0, 0, 0); c.locked = false; c.q = { i: 0, s: 0, d: 0, tx: 1, tz: 0, nx: 0, nz: 1 }; const v0 = kmh / 3.6; c.vx = v0; c.vz = 0;
  for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v0 / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  let thrI = 0.3, st = 0; const al = [], vv = []; let t90 = null, wEnd = 0;
  for (let i = 0; i < 7 / DT; i++) { const t = i * DT, v = Math.hypot(c.vx, c.vz), e = v0 - v;
    const want = t < 1 ? 0 : 1; st += cl(want - st, -16 * DT, 16 * DT); c.steer = st; c.inSteer = want; c.inBrk = 0; c.inHand = 0;
    if (mode === 'lift' && t > 1) c.inThr = 0; else { thrI = cl(thrI + e * 0.3 * DT, 0, 1); c.inThr = cl(thrI + 0.3 * e, 0, 1); }
    const pvx = c.vx, pvz = c.vz; c.step(DT, W); const v2 = Math.hypot(c.vx, c.vz), om = (pvx * c.vz - pvz * c.vx) / (v2 * v2) / DT;
    if (t > 1) { al.push(Math.abs(om * v2) / G); vv.push(v2 * 3.6); } }
  const mean = (a, i, j) => { let s = 0; for (let k = i; k < j; k++) s += a[k]; return s / (j - i); };
  let mx = 0; for (let i = 0; i + 60 <= al.length; i += 6) mx = Math.max(mx, mean(al, i, i + 60));
  const n = al.length, gE = mean(al, n - 120, n), vE = mean(vv, n - 120, n), g1 = mean(al, 100, 140);
  return `${mx.toFixed(2)}g (1 s po zasuku ${g1.toFixed(2)}, konec ${gE.toFixed(2)} pri ${vE.toFixed(0)} km/h, R ${(Math.pow(vE / 3.6, 2) / (gE * G)).toFixed(0)} m)`;
}
for (const id of process.argv[2].split(',')) for (const kmh of [60, 100, 130]) { console.log(id, kmh, 'km/h');
  for (const [p, a] of [['cs', 2], ['cs', 0], ['nova', 2], ['nova', 1], ['nova', 0]]) for (const m of ['hold', 'lift']) { let o; try { o = run(id, p, a, kmh, m); } catch (e) { o = 'ni: ' + String(e).slice(0, 80); } console.log('  ', p, a, m, o); } }
