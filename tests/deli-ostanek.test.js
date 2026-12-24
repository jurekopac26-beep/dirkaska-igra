// @run with ^js/deli/|^js/data/deli\.js$|^js/render\.js$|^js/core\.js$|^docs/deli/(formula|lm|truck|ev|rally|muscle)\.md$
/* The parts that were bought and not seen on the old bodies (B775, 24. 12. 2026; docs/deli/<id>.md): each has a mesh of its own, each of its
 * 16 options another one, none without it.
 *   1. BURJA R7, VIHAR V8, STRELA EV: the wheels' parts turn the four wheels out like the kits' (Render.oldWheelFit), within the car's width
 *   2. STRELA EV: the exhaust's place has the drive's cooling outlets (docs/deli/ev.md)
 *   3. SAMUM 4x4, TAIFUN LM, FORMULA ORKAN: the air filter, the chip, the battery, the springs, the dampers and the anti-roll bars in the outer layer
 *   4. the same three: the brakes on every wheel (Render.oldBrakeFit), the discs turning with it, the calipers still; none on the stock car
 *   5. (B799) the same three: the rims, the tyres, the nuts, the calipers, the aero parts, the wing; STRELA EV: the cabin's air filter; VIHAR V8: the
 *      race's bonnet; the tyres are told apart on the garage's rims too
 * That they are seen on the car (pictures): tests/browser/garaza-ostanek-deli.test.mjs
 * node tests/deli-ostanek.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = loadRender(C), R = X.Render, D = X.DELI, THREE = X.THREE;
const model = (id) => C.MODELS.find(m => m.id === id);
// (a geometry's signature: its corners and colours; '' if it has none or a broken number)
const sign = (gs) => { let h = 7, c = 0; for (const g of gs) for (const k of ['position', 'color']) { const a = g.attributes[k]; if (!a) continue; for (let i = 0; i < a.array.length; i++) { if (!isFinite(a.array[i])) return ''; h = (Math.imul(h, 31) + Math.round(a.array[i] * 1e4)) | 0; } c += a.count; } return c ? c + ':' + h : ''; };
const all16 = (name, f, info) => { const seen = {}, none = [], same = []; for (let k = 1; k <= 16; k++) { const s = f(k); if (!s) none.push(k); else if (seen[s]) same.push(seen[s] + '=' + k); else seen[s] = k; } check(name, !none.length && !same.length, none.length ? 'none: ' + none.join(' ') : same.length ? 'the same: ' + same.join(' ') : info && info()); };
const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));

for (const id of ['rally', 'muscle', 'ev']) { const M = model(id);
  for (const el of ['platisca', 'gume', 'matice', 'zavore']) { let out = 0;
    all16(`${id}: ${el}: four wheels, every option its own`, (k) => { const g = R.deliMesh(M, el, k, 0xc0392b, true), gs = []; if (!g || g.children.length !== 4) return ''; g.updateMatrixWorld(true);
      g.traverse(o => { if (o.isMesh) { gs.push(o.geometry); const b = new THREE.Box3().setFromObject(o); out = Math.max(out, b.max.z, -b.min.z); } }); return sign(gs); });
    check(`${id}: ${el}: the wheels within the car's width`, out > M.wid * 0.4 && out <= M.wid * 0.5 + 0.08, `${out.toFixed(3)} of ${(M.wid / 2).toFixed(3)}`); } }
{ const M = model('ev'); all16('ev: the exhaust\'s place: the cooling outlets, every option its own', (k) => { const r = R.oldMountDeli(M, { auspuh: k }, 0xc0392b); return r ? sign([r.geo]) : ''; }); }
for (const [id, el] of [['ev', 'filter_zraka'], ['muscle', 'hauba']]) { const M = model(id); all16(`${id}: ${el}: every option its own`, (k) => { const r = R.oldMountDeli(M, { [el]: k }, 0xc0392b); return r && r.geo ? sign([r.geo]) : ''; }); }
{ const M = model('ev'), all = R.oldMountDeli(M, { filter_zraka: 6, maska: 6 }, 0xc0392b), road = R.oldMountDeli(M, { filter_zraka: 6, maska: 6 }, 0xc0392b, Object.keys(M.def.mounts).filter(id => M.def.mounts[id].hatch));
  check('ev: the air filter behind its hatch: not on the road', !!M.def.mounts.filter_zraka.hatch && !!all.ids.filter_zraka && !road.ids.filter_zraka && !!road.ids.maska); }

for (const id of ['truck', 'lm', 'formula']) { const M = model(id);
  for (const el of ['filter_zraka', 'cip', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'aero', 'krilo']) { let most = 0;   // (their ceilings: tests/deli-stara.test.js)
    all16(`${id}: ${el}: in the outer layer, every option its own`, (k) => { const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, true); if (!r || !r.geo) return ''; most = Math.max(most, r.geo.attributes.position.count / 3); return sign([r.geo]); }, () => `most ${most} triangles`); }
  // (the wheels as built: two in front, the rear ones too or in the body)
  const car = () => { const r = id === 'truck' ? 0.46 : 0.35, wh = (x, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.36, 16).rotateX(Math.PI / 2)); m.position.set(x, r, z); return m; }, body = new THREE.Mesh(wh(0, 0).geometry.toNonIndexed());
    body.geometry.userData.wr = id === 'truck' ? [1, -1].map(sd => ({ sd, x: -1.7, y: r, z: sd * 0.9, r, wd: 0.36, a: 0, b: body.geometry.attributes.position.count })) : null; const v = { body, grp: new THREE.Group(), wf: [wh(1.6, 0.8), wh(1.6, -0.8)], wr: id === 'truck' ? [] : [wh(-1.6, 0.8), wh(-1.6, -0.8)] }; v.grp.add(v.body, ...v.wf, ...v.wr); return v; };
  for (const el of ['platisca', 'gume', 'matice', 'celjusti']) { let four = true, most = 0;   // (B799: on the stock wheels or in their place)
    all16(`${id}: ${el}: on the wheels, every option its own`, (k) => { const v = car(), o = R.oldBrakeFit(v, M, { [el]: k }, 0xc0392b), gs = []; if (!o || !o.length) return ''; if (o.length !== 4) four = false;
      let t = 0; for (const w of o) w.traverse(q => { if (q.isMesh) { gs.push(q.geometry); const p = q.geometry.attributes.position; if (p) t += (q.geometry.index || p).count / 3; } }); most = Math.max(most, t); return sign(gs); }, () => `most ${most} triangles`);
    check(`${id}: ${el}: on all four wheels`, four); }
  { const g = (d) => { const o = R.oldBrakeFit(car(), M, d, 0xc0392b), gs = []; for (const w of o || []) w.traverse(q => { if (q.isMesh) gs.push(q.geometry); }); return sign(gs); }, none = g({ platisca: 6 });   // (3: the stock tyre)
    all16(`${id}: the tyres on the garage's rims, every option its own`, (k) => { const s = g({ platisca: 6, gume: k }); return s === none && k !== 3 ? '' : s; }); }
  let four = true, still = true;
  all16(`${id}: the brakes: every option its own`, (k) => { const v = car(), o = R.oldBrakeFit(v, M, { zavore: k }); if (!o || !o.length) return ''; if (o.length !== 4) four = false; const gs = [];
    for (const w of o) { gs.push(w.geometry); if (!w.children.length) still = false; for (const c of w.children) gs.push(c.geometry); }
    v.wf[0].rotation.z = 1; v.wf[0].updateMatrixWorld(true); const q = new THREE.Quaternion().setFromRotationMatrix(v.wf[0].children[0].children[0].matrixWorld); if (Math.abs(q.z) > 1e-6) still = false; return sign(gs); });
  check(`${id}: the brakes on four wheels, the calipers do not turn`, four && still);
  check(`${id}: stock: no brakes added`, R.oldBrakeFit(car(), M, {}) === null && R.oldBrakeFit(car(), M, null) === null);
}
check('no warning while building', !warns.length, warns.slice(0, 3).join(' | '));
console.warn = warn;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
