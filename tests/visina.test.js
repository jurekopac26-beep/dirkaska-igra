// Clouds and snow high up (js/world-visina.js, the entry `visina` in js/tracks/<id>.js; docs/realizem.md, »Oblaki in sneg v višinah«).
// A track without the entry, a test and a pending one: World.build gives the very same object back, nothing written to it, no texture and no
// material made. With the entry (Bâlea built in Node with the entry of this file, not the track's own): one mesh more and one own texture
// more than without it, nothing else; the clouds within their heights, over the road and between the camera behind the car and the next 150 m
// of road only the thin wisp (`cesta`); no camera, nothing drawn; near the car only; the snow on this build's own ground alone, its line by
// the season (none in summer without `poleti`, none in winter), old patches in their season only, the shader patched once and on top of
// what the material had.
//   node tests/visina.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore } = require('./lib/core.js'), { buildWorld } = require('./lib/svet.js');
const REPO = path.join(__dirname, '..'), THREE = require(path.join(REPO, 'js/vendor/three.r128.min.js'));
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail != null ? ' — ' + detail : ''}`); };

/* ---- without the entry: a world that takes no writing (frozen) ---- */
{
  let world = null, args = null, made = 0;
  const ctx = vm.createContext({ THREE, console, Math, WeakMap, isFinite, document: { createElement() { made++; return {}; } },
    World: { begin() { args = [...arguments]; return 'begin'; }, build() { args = [...arguments]; return world; } } });
  const was = ctx.World.build;
  vm.runInContext(fs.readFileSync(path.join(REPO, 'js/world-visina.js'), 'utf8'), ctx);
  check('World.build is wrapped', ctx.World.build !== was);
  const visina = { oblaki: { od: 1000 }, sneg: { poleti: 1000, jeseni: 1000 } };
  for (const [what, def] of [['no entry', {}], ['no def', null], ['a test track', { test: true, visina }], ['a pending track', { pending: true, visina }]]) {
    const track = { def }, ext = () => {}, root = Object.freeze(new THREE.Group());
    Object.freeze(root.children); world = Object.freeze({ root, dyn: Object.freeze({ ext }), ownTex: Object.freeze([]), ground: root, groundH: () => 0 });
    const m0 = new THREE.Material().id, t0 = new THREE.Texture().id; made = 0; let err = '', o = null, b = null;
    try { b = ctx.World.begin('s', track, 't', 'o'); o = ctx.World.build('s', track, 't', 'o'); } catch (e) { err = e.message; }
    const m1 = new THREE.Material().id, t1 = new THREE.Texture().id;
    check(`${what}: the same world back, nothing written or made`, !err && b === 'begin' && o === world && args.length === 4 && args[1] === track && m1 - m0 === 1 && t1 - t0 === 1 && !made, err || null);
  }
}

/* ---- with it: Bâlea ---- */
const C = loadCore(), def = C.TRACKS.find(t => t.id === 'balea'), CESTA = 0.2, OD = 1870, LINE = 2070, PATCH = [-90, 950, 14];
const meshes = (out) => { let k = 0; out.root.traverse(o => { if (o.isMesh) k++; }); return k; };
delete def.visina;
const A = (() => { const { out } = buildWorld(C, 'balea'); return { mesh: meshes(out), tex: (out.ownTex || []).length, none: out.dyn.visina === undefined }; })();
def.visina = { oblaki: { od: OD, gostota: { poleti: 0.4, jeseni: 0.4 }, cesta: CESTA }, sneg: { jeseni: LINE, zaplate: [PATCH] } };
const { T, scene, out } = buildWorld(C, 'balea'), X = out.dyn.visina || {}, base = def.dem.base;
check('Bâlea without the entry has none of it', A.none);
check('with it one mesh and one own texture more', meshes(out) - A.mesh === 1 && out.ownTex.length - A.tex === 1, `${meshes(out) - A.mesh}, ${out.ownTex.length - A.tex}`);
const all = []; out.root.traverse(o => { if (o.name === 'visina-oblaki') all.push(o); });
const m = all[0], g = m && m.geometry, P = g && g.attributes.position, E = g && g.attributes.aE, N = P ? P.count : 0;
check('the clouds: one mesh, seen through, writes no depth, hidden until the first frame', all.length === 1 && m.material.transparent && !m.material.depthWrite && !m.visible);
if (N) {
  let fin = true, lo = 1e9, hi = -1e9; for (const a of Object.values(g.attributes)) for (const v of a.array) if (!isFinite(v)) fin = false;
  for (let i = 0; i < N; i++) if (E.getX(i) * E.getY(i) > 0.05) { const y = P.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  check('their numbers are finite, at most 25 thousand points', fin && N <= 25000, N);
  check('none under their lower edge (soft: 45 m)', lo >= OD - 45 - base, `${Math.round(lo + base)}–${Math.round(hi + base)} m`);
  // the grid the sheet lies on: a cell's four corners from the points' own places
  const CELL = 8, at = new Map(), key = (x, z) => Math.round(x / CELL) + ',' + Math.round(z / CELL), ax = ((P.getX(0) % CELL) + CELL) % CELL, az = ((P.getZ(0) % CELL) + CELL) % CELL;
  for (let i = 0; i < N; i++) at.set(key(P.getX(i) - ax, P.getZ(i) - az), i);
  const look = (x, z) => {   // the sheet's height and the most of the ground's colour it may hide, at a place of the world (null: no sheet)
    const u = (x - m.position.x - ax) / CELL, v = (z - m.position.z - az) / CELL, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, q = [at.get(i + ',' + j), at.get((i + 1) + ',' + j), at.get(i + ',' + (j + 1)), at.get((i + 1) + ',' + (j + 1))];
    if (q.some(k => k === undefined)) return null;
    const w = [(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv]; return { y: q.reduce((s, k, e) => s + P.getY(k) * w[e], 0), a: q.reduce((s, k, e) => s + E.getY(k) * w[e], 0) };
  };
  let road = 0, on = 0, view = 0, hits = 0; const i0 = T.startIdx, i1 = T.finishIdx, st = Math.round(40 / T.ds);   // (the race: start to finish)
  for (let i = i0; i <= i1; i += Math.max(1, Math.round(5 / T.ds))) for (const s of [-1, 0, 1]) { const w = (T.wa ? T.wa[i] : T.w) * s, q = look(T.px[i] + T.nx[i] * w, T.pz[i] + T.nz[i] * w); if (q) { on++; road = Math.max(road, q.a); } }
  check('over the road at most the thin wisp', on > 50 && road <= CESTA + 1e-3, `${on} places, ${road.toFixed(3)}`);
  for (let i = i0; i <= i1; i += st) {   // the camera behind the car: some 16 m back and 19 m up
    const cx = T.px[i] - T.tx[i] * 15.8, cz = T.pz[i] - T.tz[i] * 15.8, cy = T.hy[i] + 18.6;
    for (let f = 20; f <= 150; f += 10) {
      const p = i + Math.round(f / T.ds); if (p >= T.N) break; let was = 0;
      for (let q = 0; q <= 80; q++) { const w = q / 80, x = T.px[p] + (cx - T.px[p]) * w, y = T.hy[p] + 0.3 + (cy - T.hy[p] - 0.3) * w, z = T.pz[p] + (cz - T.pz[p]) * w, c = look(x, z), side = c ? Math.sign(y - c.y) : 0; if (c && was && side !== was) { hits++; view = Math.max(view, c.a); } was = side; }
    }
  }
  check('and between the camera and the next 150 m of road', hits > 20 && view <= CESTA + 0.03, `${hits} lines, ${view.toFixed(3)}`);
  // the frame: a camera, a car
  const cam = new THREE.PerspectiveCamera(), top = i1 - st, car = (i) => ({ x: T.px[i], z: T.pz[i], y: T.hy[i] });
  out.dyn.ext(1); const still = m.visible; out.dyn.ext(2, car(top), cam, { rain: 0 }); const dr = g.drawRange.count, dry = m.material.uniforms.uK.value.x;
  let far = 0; for (let k = 0; k < dr; k++) { const v = g.index.array[k]; far = Math.max(far, Math.hypot(P.getX(v) + m.position.x - T.px[top], P.getZ(v) + m.position.z - T.pz[top])); }
  check('no camera, nothing drawn; with one, near the car only', !still && m.visible && dr > 0 && dr <= g.index.count && far < 175 + 16, `${dr / 3} triangles, up to ${Math.round(far)} m`);
  for (let t = 3; t < 60; t += 0.1) out.dyn.ext(t, car(top), cam, { rain: 1 });
  check('the rain brings more of them', m.material.uniforms.uK.value.x < dry, `${dry.toFixed(2)} → ${m.material.uniforms.uK.value.x.toFixed(2)}`);
  out.forceSeason = 'winter'; out.dyn.ext(61, car(top), cam, { rain: 0 });
  check('a season without a number: no clouds', !m.visible);
  delete out.forceSeason;
}
const S = X.sneg;
check('the snow lies on the ground\'s own materials', S && S.mats.length > 0 && S.mats.every(q => q.isMeshLambertMaterial));
if (S) {
  const line = () => S.U.uViL.value.y, r = () => S.U.uViZ.value[0].z, sea = (s) => { out.forceSeason = s; out.dyn.ext(99); };
  const on1 = () => S.U.viOn.value; sea('summer'); const su = [line(), r(), on1()]; sea('autumn'); const au = [line(), r(), on1()]; sea('winter'); const wi = [line(), r(), on1()]; delete out.forceSeason;
  check('its line in autumn only, the old patch in summer only, the winter without both', au[0] === LINE && au[1] < 1 && su[0] > 9000 && su[1] === PATCH[2] && wi[0] > 9000 && wi[1] < 1, JSON.stringify([su, au, wi]));
  check('and its work in the shader off where the season has none', su[2] === 1 && au[2] === 1 && wi[2] === 0, JSON.stringify([su[2], au[2], wi[2]]));
  const on = new Set(); out.ground.traverse(o => { if (o.isMesh) for (const q of [].concat(o.material)) on.add(q); });
  let off = 0; scene.traverse(o => { if (o.isMesh) for (const q of [].concat(o.material)) if (q && !on.has(q) && /^visina/.test(q.customProgramCacheKey())) off++; });
  check('nothing but the ground has it', S.mats.every(q => on.has(q)) && !off);
  for (const q of S.mats) {
    const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; q.onBeforeCompile(sh, null);
    const fs1 = sh.fragmentShader, times = (s, a) => s.split(a).length - 1;
    check('its shader: patched once, before the lights, on top of what it had', times(fs1, 'float viS =') === 1 && fs1.indexOf('float viS =') < fs1.indexOf('#include <specularmap_fragment>') && times(sh.vertexShader, 'vViN = ') === 1 && sh.uniforms.uViL === S.U.uViL
      && sh.uniforms.viT === S.U.viT && sh.uniforms.viOn === S.U.viOn && fs1.indexOf('if ( viOn > 0.5 )') > 0 && fs1.indexOf('if ( viOn > 0.5 )') < fs1.indexOf('texture2D( viT') && /^visina1\|./.test(q.customProgramCacheKey()) && !/VI_REST|undefined|NaN/.test(fs1), q.customProgramCacheKey().slice(0, 40));
  }
}
console.log(bad ? `\n${bad} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(bad ? 1 : 0);
