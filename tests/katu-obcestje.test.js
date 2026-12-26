// Katu-Jaryk: the ways that leave the road (js/world-katu-obcestje.js, docs/proge/katu.md »Poti ob cesti«): the seven passing places on the hairpins'
// outside, the car tracks, footpaths and the two ends of the new road under construction, and the loose stones along the road. In Node, with the
// game's track and three.js and a stand-in for World.api and for the world's builder: what is laid lies beside the road, never over it, the new
// road's ends are in the road's own gravel, and the trees on a line are taken out of the picture.
//   node tests/katu-obcestje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT, pageScripts } = require('./lib/core.js');
const THREE = require(path.join(ROOT, 'js/vendor/three.r128.min.js'));

const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'katu'));
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the stand-ins: a builder that keeps its corners, the ground 0.5 m under the road (flat across), a wood of three trees
const quads = [];
class GB { constructor() { this.q = []; this.N = []; quads.push(this.q); } quadUp(a, b, c, d) { this.q.push(a, b, c, d); } triO(a, b, c) { this.q.push(a, b, c); } geometry() { return new THREE.BufferGeometry(); } }
const near = (x, z) => { let i = 0, m = 1e18; for (let k = 0; k < T.N; k += 4) { const d = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (d < m) { m = d; i = k; } } return { i, dd: Math.sqrt(m) }; };
const root = new THREE.Group(), out = { barKind: () => 0, matV: new THREE.MeshLambertMaterial(), dyn: { wet: { road: new THREE.MeshBasicMaterial(), ground: new THREE.MeshBasicMaterial() } } };
const trees = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 3);
[[535.5, -129.2], [-70.2, -43.9], [300, 300]].forEach(([x, z], k) => trees.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, 0, z)));   // (on a track, on a footpath, on neither)
root.add(trees);
const rob = () => { rob.called = true; }; rob.mark = 1;   // (the shared roadside layers: this track does without them)
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const World = { api: { GB, clamp, lerp, sstep: (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sync: [], rng: (a) => () => (a = a * 16807 % 2147483647) / 2147483647 },
  ext: { goreRob: rob, katu() { World.ext.goreRob({ root, out }, 'katu', { gH: (x, z) => T.hy[near(x, z).i] - 0.5, near, bad: (x, z) => x > 700 }); return 'katu'; } } };
new Function('World', 'THREE', fs.readFileSync(path.join(ROOT, 'js/world-katu-obcestje.js'), 'utf8'))(World, THREE);
World.api.T = T; for (const f of World.api.sync) f();
const ret = World.ext.katu(), st = out.katuWays || {}, [gravel = [], ways = [], ...cells] = quads, stones = cells.flat();
const nova = World.ext.katuNova, lay = gravel.filter(p => !nova(p[0], p[2])), ends = gravel.filter(p => nova(p[0], p[2]) > 0);   // (one piece, in the road's gravel: the passing places and the new road's ends)

const page = pageScripts(path.join(ROOT, 'index.html')), at = (f) => page.indexOf(f);
check('page: the file is loaded after the track\'s world', at('js/world-katu.js') >= 0 && at('js/world-katu-obcestje.js') > at('js/world-katu.js'));
check('built: seven passing places and eleven lines, as OpenStreetMap maps them', st.laybys === 7 && st.ways === 11 && lay.length > 0 && ways.length > 0, JSON.stringify(st));
check('every corner a number', [...gravel, ...ways, ...stones].every(p => p.every(Number.isFinite)), `${gravel.length + ways.length + stones.length} corners`);
{ // the exact place against the road: the nearest sample, then the distance from the axis
  const rel = ([x, y, z]) => { let i = near(x, z).i; const d = (k) => (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; while (i + 1 < T.N && d(i + 1) < d(i)) i++; while (i > 0 && d(i - 1) < d(i)) i--;
    return { i, off: Math.abs((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]), up: y - T.hy[i], bar: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? T.br[i] : T.bl[i], end: i < 2 || i > T.N - 3 }; };
  const L = lay.map(rel), W = [...ways, ...ends].map(rel).filter(r => !r.end), out1 = L.filter(r => r.off < T.w - 0.1 || r.off > r.bar), over = W.filter(r => r.off < T.w - 0.1 && r.up > 0.02);
  check('passing places: between the road\'s edge and the barrier, level with the road', !out1.length && L.every(r => Math.abs(r.up) < 0.6), `off the axis ${Math.min(...L.map(r => r.off)).toFixed(2)}-${Math.max(...L.map(r => r.off)).toFixed(2)} m (road's half ${T.w} m)`);
  const E = ends.map(p => near(p[0], p[2]).i * T.ds), at = [...Array(T.N).keys()].filter(i => [-1, 1].some(s => nova(T.px[i] + T.nx[i] * s * T.w, T.pz[i] + T.nz[i] * s * T.w) > 0.5)).map(i => i * T.ds - 130);
  check('the new road: two ends, and the road\'s shoulder is gravel only where they leave it', E.some(s => s < 1000) && E.some(s => s > 4000) && at.length > 4 && at.every(m => (m > 470 && m < 540) || (m > 4430 && m < 4510)), `${ends.length} corners, the shoulder at ${at.length} samples, ${Math.min(...at).toFixed(0)}-${Math.max(...at).toFixed(0)} m`);
  check('lines: nothing drawn over the road', !over.length, over.length ? `${over.length} corners, the highest ${Math.max(...over.map(r => r.up)).toFixed(2)} m` : '');
}
{ // the loose stones: every corner's true distance from the road's middle line (its pieces between the samples round the nearest one)
  const dist = (p) => { const c = near(p[0], p[2]).i; let m = 1e9; for (let k = Math.max(0, c - 8); k < Math.min(T.N - 1, c + 8); k++) { const ax = T.px[k], az = T.pz[k], ux = T.px[k + 1] - ax, uz = T.pz[k + 1] - az, t = clamp(((p[0] - ax) * ux + (p[2] - az) * uz) / (ux * ux + uz * uz), 0, 1);
    m = Math.min(m, Math.hypot(p[0] - ax - ux * t, p[2] - az - uz * t)); } return m; };
  const mn = stones.reduce((m, p) => Math.min(m, dist(p)), 1e9), st2 = out.katuRob || {};
  check('stones: beside the road, none on it', st2.stones > 1500 && mn > T.w, `${st2.stones} stones, ${st2.verts} vertices, the nearest corner ${mn.toFixed(2)} m from the road's middle`);
  check('stones: none where the world forbids them', stones.every(p => p[0] < 701) && T.px.some(x => x > 720));   // (the stand-in's rule: nothing east of x = 700)
}
{
  const m = new THREE.Matrix4(), scale = [0, 1, 2].map(k => { trees.getMatrixAt(k, m); return m.elements[0]; });
  check('trees: the two on a line taken out, the third left', scale.join() === '0,0,1' && st.cleared === 2, scale.join());
}
{ // the road's own shader (js/world-katu.js ktRoadLook) keeps the lines of three.js that the shared layers hang on: the gravel's wheel tracks and holes (js/world-cesta.js), the rain (js/world-dez.js)
  const src = fs.readFileSync(path.join(ROOT, 'js/world-katu.js'), 'utf8'), a = src.indexOf('function ktRoadLook(m)'), look = new Function('THREE', 'GRASS_GLSL', src.slice(a, src.indexOf('\n  }\n', a) + 4) + '\nreturn ktRoadLook;')(THREE, '');
  const m = look(new THREE.MeshPhongMaterial({ vertexColors: true })), P = THREE.ShaderLib.phong, sh = { uniforms: {}, vertexShader: P.vertexShader, fragmentShader: P.fragmentShader }, kos = (t) => (t.match(/#include <\w+>/g) || []).join(' ');
  m.onBeforeCompile(sh);
  check('the road\'s shader: every shared line kept, in its order', kos(sh.fragmentShader) === kos(P.fragmentShader) && kos(sh.vertexShader) === kos(P.vertexShader) && /ktRoad/.test(m.customProgramCacheKey()) && sh.fragmentShader.length > P.fragmentShader.length + 500);
  const c = (src.match(/class (\w+) extends IChunks \{\}/) || [])[1];   // (the shared vegetation, js/world-vrste.js, swaps the shape of every plain IChunks; these crowns are cut by an attribute that its shapes lack)
  check('the trees: planted through a class of their own, so that they keep their crowns', !!c && src.includes(`new ${c}(ktTreeGeo(`) && !src.includes('new IChunks(ktTreeGeo('));
  // the rain: Render darkens the verges through their colour (dyn.wet.ground.color.setScalar); the open ground beyond them takes the same value in its shader, or a straight line shows where the two meet
  const g = src.indexOf('function ktGrassLook(m'), grass = new Function('THREE', 'GRASS_GLSL', 'KTKAM', src.slice(g, src.indexOf('\n  }\n', g) + 4) + '\nreturn ktGrassLook;')(THREE, '', '');
  const wt = { value: 1 }, Q = THREE.ShaderLib.lambert, sw = { uniforms: {}, vertexShader: Q.vertexShader, fragmentShader: Q.fragmentShader }, tla = src.match(/ktGrassLook\(pkGroundMat\(\)(, wt)?\)/g) || [];
  grass(new THREE.MeshLambertMaterial({ vertexColors: true }), wt).onBeforeCompile(sw);
  check('the rain: the open ground darkens with the verge beside it', sw.uniforms.uWt === wt && sw.fragmentShader.includes('diffuseColor.rgb *= uWt;') && tla.length === 4 && tla.every(t => t.includes(', wt')) && src.includes('gMat.color.setScalar = function (v) { wt.value = v;'), `${tla.length} materials`);
}
check('the shared roadside layers are not laid', !rob.called);
check('the hook: the builder\'s result returned, World.ext.goreRob as it was', ret === 'katu' && World.ext.goreRob === rob);
check('one piece of stones per cell, besides the passing places and the lines', root.children.length === 3 + cells.length && cells.length === (out.katuRob || {}).cells && cells.length < 40, `${cells.length} cells`);

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
