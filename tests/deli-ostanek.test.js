// @run with ^js/deli/|^js/data/deli\.js$|^js/render\.js$|^js/core\.js$|^docs/deli/(formula|lm|truck|ev|rally|muscle)\.md$
/* The parts that were bought and not seen on the old bodies (B775, 24. 12. 2026; docs/deli/<id>.md): each has a mesh of its own, each of its
 * 16 options another one, none without it.
 *   1. BURJA R7, VIHAR V8, STRELA EV: the wheels' parts turn the four wheels out like the kits' (Render.oldWheelFit), within the car's width (the flares and a centre nut's ears: 10 cm past half of M.wid)
 *   2. STRELA EV: the exhaust's place has the drive's cooling outlets (docs/deli/ev.md)
 *   3. SAMUM 4x4, TAIFUN LM, FORMULA ORKAN: the air filter, the chip, the battery, the springs, the dampers and the anti-roll bars in the outer layer
 *   4. the same three: the brakes on every wheel (Render.oldBrakeFit), the discs turning with it, the calipers still; none on the stock car
 *   5. (B799) the same three: the rims, the tyres, the nuts, the calipers, the aero parts, the wing; STRELA EV: the cabin's air filter; VIHAR V8: the
 *      race's bonnet; the tyres are told apart on the garage's rims too
 *   6. BURJA R7, VIHAR V8, STRELA EV: seen from the side no point of the body in front of a fitted wheel, the wheels of the garage and of a race
 *      (Render.oldWheelFit), every option; the stock wheels stay in their place
 *   7. the parts of 3 at their height on the car (their mounts' feet and tops), each against the body: none in the air
 * That they are seen on the car (pictures): tests/browser/garaza-ostanek-deli.test.mjs, garaza-ostanek-dirka.test.mjs
 * node tests/deli-ostanek.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender, Grid, touches } = require('./lib/deli-geo.js');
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
    check(`${id}: ${el}: the wheels within the car's width`, out > M.wid * 0.4 && out <= M.wid * 0.5 + 0.1, `${out.toFixed(3)} of ${(M.wid / 2).toFixed(3)}`); } }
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

// ---- 6. the body and the fitted wheels from the side: the outermost z of each over a wheel's disc, N x N points
const N = 48, zMap = (meshes, c, r, sd) => { const Z = new Float64Array(N * N).fill(-1), v = new THREE.Vector3();
  for (const o of meshes) { const A = o.geometry.attributes.position, P = []; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld); P.push([(v.x - c.x) / r, (v.y - c.y) / r, v.z * sd]); }
    for (let t = 0; t + 2 < P.length; t += 3) { const [a, b, d] = [P[t], P[t + 1], P[t + 2]], at = (q) => Math.max(0, Math.ceil((q + 1) * N / 2 - 0.5)), to = (q) => Math.min(N - 1, Math.floor((q + 1) * N / 2 - 0.5)); if (a[2] < 0 && b[2] < 0 && d[2] < 0) continue;
      const D = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (Math.abs(D) < 1e-12) continue;
      const i1 = to(Math.max(a[0], b[0], d[0])), j1 = to(Math.max(a[1], b[1], d[1]));
      for (let j = at(Math.min(a[1], b[1], d[1])); j <= j1; j++) for (let i = at(Math.min(a[0], b[0], d[0])); i <= i1; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1;
        const e = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / D, f = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / D; if (e < 0 || f < 0 || e + f > 1) continue;
        const z = e * a[2] + f * b[2] + (1 - e - f) * d[2]; if (z > Z[j * N + i]) Z[j * N + i] = z; } } }
  return Z; };
const all = (w) => { const m = []; w.traverse(o => { if (o.isMesh) m.push(o); }); return m; };
for (const id of ['rally', 'muscle', 'ev']) { const M = model(id), mt = new THREE.MeshBasicMaterial(), sc = M.len / 4.4, G = R.carGeometry(M.body, M, 0xc0392b, true, null, 0), Z0 = Math.abs(G.userData.wr[0].z);
  const car = (deli, o) => { const v = { grp: new THREE.Group(), body: new THREE.Mesh(G.clone(), mt), wf: [], wr: [] }; v.body.geometry.userData = Object.assign({}, G.userData); v.grp.add(v.body);
    for (const sd of [1, -1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(M.rw, M.rw, 0.27, 16).rotateX(Math.PI / 2).toNonIndexed(), mt); w.position.set(M.a * sc * 0.98 + 0.05, M.rw, sd * Z0); v.grp.add(w); v.wf.push(w); }
    v.ok = R.oldWheelFit(v, M, deli, o); v.grp.updateMatrixWorld(true); return v; };
  for (const [name, o] of [['the garage', { show: true, hi: true }], ['a race', { own: true, hi: true }], ['a race, afar', { own: true, hi: false }]]) { const hid = []; let most = 0;
    for (const el of ['platisca', 'gume', 'matice', 'zavore']) for (let k = 1; k <= 16; k++) { const v = car({ [el]: k }, o); if (!v.ok || v.wf.length !== 2 || v.wr.length !== 2) { hid.push(el + k + ' no wheels'); continue; }
      for (const w of [v.wf[0], v.wr[0]]) { const c = w.position, sd = Math.sign(c.z), W = zMap(all(w), c, M.rw, sd), B = zMap([v.body], c, M.rw, sd); let h = 0;
        for (let q = 0; q < N * N; q++) if (W[q] > 0 && B[q] > W[q]) { h++; most = Math.max(most, B[q] - W[q]); }
        if (h) hid.push(`${el}${k} ${w === v.wf[0] ? 'front' : 'rear'} ${h}`); } }
    check(`${id}: ${name}: no point of the body in front of a fitted wheel`, !hid.length, hid.length ? `${hid.length}: ${hid.slice(0, 4).join(', ')}; most ${(most * 1000).toFixed(0)} mm` : ''); }
  const s = car(null, { show: true, hi: true }); check(`${id}: the stock wheels in their place`, s.ok && s.wf.concat(s.wr).every(w => Math.abs(Math.abs(w.position.z) - Z0) < 1e-9)); }

// ---- 7. the parts' heights: [the lowest, the highest point] of any option, m over the road (measured 24. 12. 2026 with the pictures seen; 3 cm either way)
const VIS = { truck: { akumulator: [1.24, 1.43], vzmeti: [0.55, 1.69], amortizerji: [0.55, 1.69], stabilizatorji: [0.5, 1.36] },
  lm: { akumulator: [0.43, 0.62], vzmeti: [0.46, 0.58], amortizerji: [0.45, 0.57], stabilizatorji: [0.41, 0.49] },
  formula: { akumulator: [0.47, 0.67], vzmeti: [0.19, 0.59], amortizerji: [0.18, 0.6], stabilizatorji: [0.36, 0.62] } };
// (the body with the nose, the wings, the covers: the prototype's and the single-seater's own meshes)
const skin = (M) => { const G = new THREE.Group(), out = []; G.add(new THREE.Mesh(R.carGeometry(M.body, M, 0xc0392b, true, null, 0))); R.partMeshes(M.id, { color: 0xc0392b }, G); G.updateMatrixWorld(true); const v = new THREE.Vector3();
  G.traverse(o => { if (!o.isMesh) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, A = g.attributes.position; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld); out.push(v.x, v.y, v.z); } }); return out; };
for (const id in VIS) { const M = model(id), P = skin(M), B = new Grid(P, Array.from({ length: P.length / 9 }, (_, i) => i), 0.1);
  for (const el in VIS[id]) { const [y0, y1] = VIS[id][el], off = [], air = []; let lo = 9, hi = -9;
    for (let k = 1; k <= 16; k++) { const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, true), a = r && r.geo && r.geo.attributes.position.array; if (!a) { off.push(k); continue; }
      let l = 9, h = -9; for (let i = 1; i < a.length; i += 3) { l = Math.min(l, a[i]); h = Math.max(h, a[i]); } lo = Math.min(lo, l); hi = Math.max(hi, h);
      if (l < y0 - 0.03 || h > y1 + 0.03) off.push(k); if (!touches(a, Array.from({ length: a.length / 9 }, (_, i) => i), B, 0.02)) air.push(k); }
    check(`${id}: ${el}: at its height, against the body`, !off.length && !air.length && Math.abs(lo - y0) < 0.03 && Math.abs(hi - y1) < 0.03, `${lo.toFixed(2)}..${hi.toFixed(2)}${off.length ? ', off: ' + off.join(' ') : ''}${air.length ? ', in the air: ' + air.join(' ') : ''}`); } }
check('no warning while building', !warns.length, warns.slice(0, 3).join(' | '));
console.warn = warn;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
