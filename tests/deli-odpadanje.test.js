// @run with ^js/deli/|^js/deli\.js$|^js/data/deli\.js$|^js/render\.js$|^js/cars/|^tests/lib/avto-cel\.js$
/* The seven cars without a kit, damaged (28. 12. 2026, the review of the garage's parts on them): what the garage fits leaves with the piece
 * it sits on, in the race and the menu (Render.garageCar) and in the garage's own car (over: the parts the garage lays itself left out).
 *   1. a lost bonnet, mirror or (formula, lm) rear end takes the bought one with it: the car is then the car without that part
 *   2. one mirror a side: the bought ones are the car's own pieces, and the stock ones are gone from the body
 *   3. a knock lies as deep on the garage's body as on the race's
 *   4. the caches: a body or a wheel a car still shows is not freed, one no car shows is, with its still copy; the lamps of Visoki and Normalni apart
 * node tests/deli-odpadanje.test.js [id,id ...]
 */
'use strict';
const { loadCore } = require('./lib/core.js'), A = require('./lib/avto-cel.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = A.loadCars(C), R = X.Render;
const PET = ['kaze', 'rally', 'muscle', 'ev', 'truck'], arg = process.argv[2] && process.argv[2].split(',');
const cars = C.MODELS.filter(m => PET.concat('lm', 'formula').includes(m.id) && (!arg || arg.includes(m.id)));
const COL = 0xc0392b, own = { color: COL, num: '7', stripe: true };
const car = (M, deli, over) => R.garageCar(M, COL, '7', true, deli, over);
const hurt = (v, M, s) => { R.garageState(v, Object.assign({ dmg: 0.3, lost: [] }, s), Object.assign({ m: M }, own)); return v; };
// the triangles in sight, to a millimetre
const tris = (v, pick) => { const S = new Map(); for (const m of A.meshes(v)) if (!pick || pick(m.o)) for (let i = 0, P = m.P; i < P.length; i += 9) {
  if (P[i] === P[i + 3] && P[i] === P[i + 6] && P[i + 1] === P[i + 4] && P[i + 1] === P[i + 7]) continue;
  S.set(Array.from(P.subarray(i, i + 9)).map(x => (x || 0).toFixed(3)).join(), m.o); } return S; };
const more = (a, b) => [...a.keys()].filter(k => !b.has(k)).length;

// ---- 1, 2
const JOB = (M) => PET.includes(M.id) ? [['hauba', ['hood']], ['ogledala', ['mirrorL', 'mirrorR']]] : [['krilo', ['bumperR']]];
const still = [], none = [], half = [], twice = [];
for (const M of cars) for (const over of [false, true]) for (const [el, lost] of JOB(M)) for (const k of [2, 6, 13, 16]) {
  const at = `${M.id} ${el}${k}${over ? ' garage' : ''}`, d = { [el]: k };
  const w = tris(hurt(car(M, d, over), M)), w0 = tris(hurt(car(M, {}, over), M)), g = tris(hurt(car(M, d, over), M, { lost })), g0 = tris(hurt(car(M, {}, over), M, { lost }));
  if (!more(w, w0)) none.push(at);               // (fitted, it is seen)
  if (more(g, g0)) still.push(`${at}: ${more(g, g0)}`);   // (lost, nothing of it is left)
  if (el !== 'ogledala') continue;
  const v = car(M, d, over), p = v.det ? v.parts : (hurt(v, M), v.parts), L = p.mirrorL, Q = p.mirrorR, one = (m, sd) => m && m.name.startsWith('deli:') && m.position.z * sd > 0;
  if (!one(L, -1) || !one(Q, 1)) twice.push(at + ' the piece is not the bought one');
  // (of the body itself nothing but the shell where the bought ones stand: no stock mirror)
  const b = new X.THREE.Box3().setFromObject(L), B = A.meshes(v).find(m => m.o === v.body), wide = M.wid / 2 * 0.98; let k0 = 0;
  for (let i = 0; i < B.P.length; i += 9) { const P = B.P; let on = !(P[i] === P[i + 3] && P[i] === P[i + 6] && P[i + 1] === P[i + 4]); for (let q = 0; q < 9 && on; q += 3) on = P[i + q] > b.min.x - 0.05 && P[i + q] < b.max.x + 0.05 && P[i + q + 1] > b.min.y - 0.03 && P[i + q + 1] < b.max.y + 0.05 && P[i + q + 2] < -wide; if (on) k0++; }
  if (k0) twice.push(`${at} stock ${k0}`);
  for (const [gone, stay, sd] of [['mirrorL', 'mirrorR', 1], ['mirrorR', 'mirrorL', -1]]) { const u = hurt(car(M, d, over), M, { lost: [gone] }), s = [...tris(u, o => o.name.startsWith('deli:mirror')).values()];
    if (!s.length || s.some(o => o !== u.parts[stay])) half.push(`${at} ${gone}`); }
}
check(`${cars.length} cars: a bought bonnet, mirrors and wing are seen on the damaged car`, !none.length, none.slice(0, 12).join(' | '));
check(`${cars.length} cars: lost with its piece, nothing of the bought part is left`, !still.length, still.slice(0, 12).join(' | '));
check('one mirror a side: the bought one is the car\'s piece, the stock one gone', !twice.length, twice.slice(0, 12).join(' | '));
check('a lost mirror leaves alone, the other stays', !half.length, half.slice(0, 12).join(' | '));

// ---- 3: the same knocks on both bodies, point for point (the wheels' own points left out: in the garage's body they are drawn into the hubs)
const KNOCK = [{ lx: 2, lz: 0, amt: 0.5 }, { lx: 1.2, lz: 0.9, amt: 0.4 }, { lx: -1.9, lz: -0.6, amt: 0.6 }, { lx: 0, lz: -0.95, amt: 0.35 }], deep = [];
let hit = 0;
for (const M of cars.filter(m => PET.includes(m.id))) {
  const V = [false, true].map(over => { const v = over ? car(M, {}, true) : R._raceMesh({ m: M, color: COL, num: '7', stripe: true, isPlayer: true }, { noMarker: true }), P0 = v.body.geometry.attributes.position.array.slice(); hurt(v, M, { dmg: 0.6, udarci: KNOCK }); return { P0, P: v.body.geometry.attributes.position.array }; });
  const [r, g] = V, m = Math.min(r.P.length, g.P.length); let far = 0, moved = 0;
  for (let i = 0; i < m; i += 3) { if (Math.hypot(r.P0[i] - g.P0[i], r.P0[i + 1] - g.P0[i + 1], r.P0[i + 2] - g.P0[i + 2]) > 1e-4) continue;
    moved = Math.max(moved, Math.hypot(r.P[i] - r.P0[i], r.P[i + 1] - r.P0[i + 1], r.P[i + 2] - r.P0[i + 2])); far = Math.max(far, Math.hypot(r.P[i] - g.P[i], r.P[i + 1] - g.P[i + 1], r.P[i + 2] - g.P[i + 2])); }
  if (moved > 0.03) hit++; deep.push([M.id, +(far * 1000).toFixed(2), +(moved * 1000).toFixed(0)]);
}
if (deep.length) check('a knock lies as deep in the garage as in the race (to 1.5 mm)', hit === deep.length && deep.every(q => q[1] <= 1.5), deep.map(q => `${q[0]} ${q[1]} of ${q[2]} mm`).join(', '));

// ---- 4
const watch = (g) => { const w = { gone: 0 }; g.addEventListener('dispose', () => w.gone++); return w; };
{
  const M = cars[0], v = car(M, { platisca: 3, zavore: 6 }, false), body = watch(v.body.geometry), W = v.wf[0], w0 = W.geometry, rim = watch(w0), stl = w0.userData.still && watch(w0.userData.still);
  for (let k = 0; k < 40; k++) car(M, { platisca: 1 + k % 16, gume: 1 + (k >> 2), barva: 1 + k % 6 }, false);
  check('forty other looks later the car on show has its body and its wheels', !body.gone && !rim.gone, `body ${body.gone} rim ${rim.gone}`);
  check('a rim keeps its still copy as long as itself', !stl || stl.gone === rim.gone);
}
{
  // (a car's own geometry aside, the cached ones: a free one goes with its still copy)
  const M = cars[0], v = car(M, { platisca: 5, gume: 5, zavore: 6 }, false), g = v.wf[0].geometry, rim = watch(g), stl = g.userData.still && watch(g.userData.still);
  for (const q of v.wf.concat(v.wr)) { q.geometry = new X.THREE.BufferGeometry(); }   // (nothing shows it any more)
  for (let k = 0; k < 40; k++) car(M, { platisca: 1 + k % 16, gume: 1 + (k >> 2) }, false);
  check('a rim no car shows is freed, its still copy too', rim.gone === 1 && (!stl || stl.gone === 1), `rim ${rim.gone} still ${stl ? stl.gone : '-'}`);
}
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/render.js'), 'utf8'), f = src.slice(src.indexOf('function oldTail(M, D)')).slice(0, 700);
  check('the lamps of Visoki and Normalni are kept apart', /key = [^;]*carHi/.test(f));
}
console.log(`${n - bad}/${n} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(bad ? 1 : 0);
