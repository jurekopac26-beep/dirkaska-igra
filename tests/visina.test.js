// Clouds and snow high up (js/world-visina.js, the entry `visina` in js/tracks/<id>.js; docs/realizem.md, »Oblaki in sneg v višinah«).
// A track without the entry, a test and a pending one: World.build gives the very same object back, nothing written to it, no texture and no
// material made. With the entry (Bâlea built in Node with the entry of this file, not the track's own): one mesh more and one own texture
// more than without it, nothing else; the cloud on its stretch of the road alone (`pas`), there over the road and under the camera behind
// the car, none over the road before the stretch and after it (the hairpins above it and below it too), none further from it than it reaches,
// none round a house (`luknje`); no camera, nothing drawn; as much of it in the rain as in the dry, by the season as the entry says; the
// snow on this build's own ground alone, its line by the season (none in summer without `poleti`, none in winter), old patches in their
// season only, the shader patched once and on top of what the material had. And every track's own entry: one stretch of some 300 to 600 m.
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
  const visina = { oblaki: { pas: [1000, 1500] }, sneg: { poleti: 1000, jeseni: 1000 } };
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
const C = loadCore(), def = C.TRACKS.find(t => t.id === 'balea'), OWN = C.TRACKS.filter(t => t.visina && t.visina.oblaki).map(t => [t.id, t.visina.oblaki, t.test || t.pending]), LINE = 2070, PATCH = [-90, 950, 14], PAS = [3750, 4250], HOLE = 3900;
const meshes = (out) => { let k = 0; out.root.traverse(o => { if (o.isMesh) k++; }); return k; };
delete def.visina;
const A = (() => { const { T, out } = buildWorld(C, 'balea'), i = T.idx(T.startS + HOLE); return { mesh: meshes(out), tex: (out.ownTex || []).length, none: out.dyn.visina === undefined, x: T.px[i], z: T.pz[i] }; })();
def.visina = { oblaki: { pas: PAS, gostota: { poleti: 1, jeseni: 0.5 }, luknje: [[A.x, A.z, 12]] }, sneg: { jeseni: LINE, zaplate: [PATCH] } };
const { T, scene, out } = buildWorld(C, 'balea'), X = out.dyn.visina || {};
check('Bâlea without the entry has none of it', A.none);
check('with it one mesh and one own texture more', meshes(out) - A.mesh === 1 && out.ownTex.length - A.tex === 1, `${meshes(out) - A.mesh}, ${out.ownTex.length - A.tex}`);
const all = []; out.root.traverse(o => { if (o.name === 'visina-oblaki') all.push(o); });
const m = all[0], g = m && m.geometry, P = g && g.attributes.position, E = g && g.attributes.aE, N = P ? P.count : 0;
check('the clouds: one mesh, seen through, writes no depth, hidden until the first frame', all.length === 1 && m.material.transparent && !m.material.depthWrite && !m.visible);
if (N) {
  let fin = true; for (const a of Object.values(g.attributes)) for (const v of a.array) if (!isFinite(v)) fin = false;
  check('their numbers are finite, at most 25 thousand points', fin && N <= 25000, N);
  // the sheets over a place of the world: { y: the height, e: how much of the cloud } (two hairpins one above another have one each)
  const BOX = 8, at = new Map(), I = g.index.array;
  for (let k = 0; k < I.length; k += 3) {
    const v = [I[k], I[k + 1], I[k + 2]], X3 = v.map(i => P.getX(i)), Z3 = v.map(i => P.getZ(i));
    for (let i = Math.floor(Math.min(...X3) / BOX); i <= Math.floor(Math.max(...X3) / BOX); i++) for (let j = Math.floor(Math.min(...Z3) / BOX); j <= Math.floor(Math.max(...Z3) / BOX); j++) { const q = i + ',' + j; if (!at.has(q)) at.set(q, []); at.get(q).push(v); }
  }
  const look = (wx, wz) => {
    const x = wx - m.position.x, z = wz - m.position.z, r = [];
    for (const [a, b, c] of at.get(Math.floor(x / BOX) + ',' + Math.floor(z / BOX)) || []) {
      const ax = P.getX(a), az = P.getZ(a), bx = P.getX(b) - ax, bz = P.getZ(b) - az, cx = P.getX(c) - ax, cz = P.getZ(c) - az, d = bx * cz - cx * bz, v = ((x - ax) * cz - cx * (z - az)) / d, w = (bx * (z - az) - (x - ax) * bz) / d;
      if (v < -1e-6 || w < -1e-6 || v + w > 1 + 1e-6) continue; const u = 1 - v - w; r.push({ y: P.getY(a) * u + P.getY(b) * v + P.getY(c) * w + m.position.y, e: E.getX(a) * u + E.getX(b) * v + E.getX(c) * w });
    }
    return r;
  };
  // the whole road, every 5 m, on its middle and on both its edges
  const EYE = 18.6, [a, b] = PAS; let low = 1e9, high = -1e9, mid = 1e9, hole = 0, out1 = 0, nIn = 0, nOut = 0, where = 0;
  for (let i = 0; i < T.N; i += Math.max(1, Math.round(5 / T.ds))) for (const s of [-1, 0, 1]) {
    const d = i * T.ds - T.startS, w = (T.wa ? T.wa[i] : T.w) * s, x = T.px[i] + T.nx[i] * w, z = T.pz[i] + T.nz[i] * w, L = look(x, z).map(q => ({ h: q.y - T.hy[i], e: q.e })).filter(q => q.h > -1 && q.h < 30);
    if (d < a || d > b) { nOut++; for (const q of L) if (q.e > out1) { out1 = q.e; where = Math.round(d); } continue; }
    nIn++; for (const q of L) if (q.e > 0.1) { low = Math.min(low, q.h); high = Math.max(high, q.h); }
    const e = L.reduce((t, q) => Math.max(t, q.e), 0), far = Math.hypot(x - A.x, z - A.z); if (far < 10) hole = Math.max(hole, e); else if (far > 32 && d > a + 120 && d < b - 120) mid = Math.min(mid, e);
  }
  check('over the road of its stretch, well under the camera behind the car', nIn > 250 && mid > 0.6 && low > 2 && high < EYE - 8, `${low.toFixed(1)}–${high.toFixed(1)} m over it, in the middle at least ${mid.toFixed(2)} of it`);
  check('as good as none over the road before the stretch and after it', nOut > 2000 && out1 < 0.25, `at most ${out1.toFixed(2)}, at ${where} m`);
  check('a hole for a house', hole < 0.02, hole.toFixed(3));
  const near = []; for (let d = a; d <= b; d += 4) { const i = T.idx(T.startS + d); near.push([T.px[i], T.pz[i]]); }
  let reach = 0; for (let i = 0; i < N; i++) if (E.getX(i) > 0.02) reach = Math.max(reach, Math.min(...near.map(q => Math.hypot(q[0] - P.getX(i) - m.position.x, q[1] - P.getZ(i) - m.position.z))));
  check('gone 78 m from the road', reach > 30 && reach < 80, `${Math.round(reach)} m`);
  // the frame: a camera, a car
  const cam = new THREE.PerspectiveCamera(), i0 = T.idx(T.startS + 4000), car = { x: T.px[i0], z: T.pz[i0], y: T.hy[i0] }, U = m.material.uniforms, fog = new THREE.Scene(); fog.fog = new THREE.Fog(0x203040, 1, 100);
  const lit = () => { m.onBeforeRender(null, fog, cam); return U.uL.value.b - U.uL.value.r; };   // (the way to the fog's blue)
  out.forceSeason = 'summer'; out.dyn.ext(1); const still = m.visible; out.dyn.ext(2, car, cam, { rain: 0 }); const dry = [U.uQ.value.z, lit()], o1 = U.uO.value.clone();
  check('no camera, nothing drawn; with one, there', !still && m.visible && dry[0] === 1);
  for (let t = 3; t < 60; t += 0.1) out.dyn.ext(t, car, cam, { rain: 1 }); const wet = [U.uQ.value.z, lit()];
  check('the same amount in the rain, its colour nearer the fog\'s', wet[0] === dry[0] && X.oblaki.rain > 0.99 && wet[1] > dry[1] + 0.01, `${dry[1].toFixed(3)} → ${wet[1].toFixed(3)}`);
  check('it drifts', !U.uO.value.equals(o1) && U.uO.value.toArray().every(v => v >= 0 && v < 1));
  out.forceSeason = 'autumn'; out.dyn.ext(60.5, car, cam, { rain: 0 }); const au = [m.visible, U.uQ.value.z];
  out.forceSeason = 'winter'; out.dyn.ext(61, car, cam, { rain: 0 });
  check('by the season: in autumn half of it, without a number no clouds', au[0] && au[1] === 0.5 && !m.visible, JSON.stringify(au));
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
/* ---- the tracks' own entries ---- */
{
  const wrong = OWN.filter(([, O, off]) => off || !Array.isArray(O.pas) || O.pas.length !== 2 || !(O.pas[0] > 0) || !(O.pas[1] - O.pas[0] >= 300) || !(O.pas[1] - O.pas[0] <= 600) || (O.luknje || []).some(q => q.length !== 3 || !(q[2] > 0 && q[2] < 40)));
  check('the tracks: one stretch of 300 to 600 m each, none on a test or a pending one', OWN.length > 20 && !wrong.length, wrong.length ? wrong.map(q => q[0]).join(', ') : `${OWN.length} tracks`);
}
console.log(bad ? `\n${bad} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(bad ? 1 : 0);
