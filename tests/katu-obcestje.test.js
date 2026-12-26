// Katu-Jaryk: the ways that leave the road (js/world-katu-obcestje.js, docs/proge/katu.md »Poti ob cesti«): the seven passing places on the hairpins'
// outside, the car tracks, footpaths and the road under construction. In Node, with the game's track and three.js and a stand-in for World.api
// and for the world's builder: what is laid lies beside the road, never over it, and the trees on a line are taken out of the picture.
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
class GB { constructor() { this.q = []; quads.push(this.q); } quadUp(a, b, c, d) { this.q.push(a, b, c, d); } geometry() { return new THREE.BufferGeometry(); } }
const near = (x, z) => { let i = 0, m = 1e18; for (let k = 0; k < T.N; k += 4) { const d = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (d < m) { m = d; i = k; } } return { i, dd: Math.sqrt(m) }; };
const root = new THREE.Group(), out = { barKind: () => 0, dyn: { wet: { road: new THREE.MeshBasicMaterial(), ground: new THREE.MeshBasicMaterial() } } };
const trees = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 3);
[[535.5, -129.2], [-70.2, -43.9], [300, 300]].forEach(([x, z], k) => trees.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, 0, z)));   // (on a track, on a footpath, on neither)
root.add(trees);
const rob = (ctx, id, o) => { rob.o = o; rob.id = id; }; rob.mark = 1;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const World = { api: { GB, clamp, lerp, sstep: (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sync: [] },
  ext: { goreRob: rob, katu() { World.api.sled(T, { ground: (x, z) => T.hy[near(x, z).i] - 0.5, gCol: () => {} }); World.ext.goreRob({ root, out }, 'katu', { gH: (x, z) => T.hy[near(x, z).i] - 0.5, near, bad: (x, z) => x > 5000 }); return 'katu'; } } };
for (const f of ['js/world-sled.js', 'js/world-katu-obcestje.js']) new Function('World', 'THREE', fs.readFileSync(path.join(ROOT, f), 'utf8'))(World, THREE);   // (the verge's profile where no barrier stands: world-sled.js)
World.api.T = T; for (const f of World.api.sync) f();
const ret = World.ext.katu(), st = out.katuWays || {}, [lay = [], ways = []] = quads;

const page = pageScripts(path.join(ROOT, 'index.html')), at = (f) => page.indexOf(f);
check('page: the file is loaded after the track\'s world', at('js/world-katu.js') >= 0 && at('js/world-katu-obcestje.js') > at('js/world-katu.js'));
check('built: seven passing places and eleven lines, as OpenStreetMap maps them', st.laybys === 7 && st.ways === 11 && lay.length > 0 && ways.length > 0, JSON.stringify(st));
check('every corner a number', [...lay, ...ways].every(p => p.every(Number.isFinite)), `${lay.length + ways.length} corners`);
{ // the exact place against the road: the nearest sample, then the distance from the axis
  const rel = ([x, y, z]) => { let i = near(x, z).i; const d = (k) => (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; while (i + 1 < T.N && d(i + 1) < d(i)) i++; while (i > 0 && d(i - 1) < d(i)) i--;
    return { i, off: Math.abs((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]), up: y - T.hy[i], bar: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? T.br[i] : T.bl[i], end: i < 2 || i > T.N - 3 }; };
  const L = lay.map(rel), W = ways.map(rel).filter(r => !r.end), out1 = L.filter(r => r.off < T.w - 0.1 || r.off > r.bar), over = W.filter(r => r.off < T.w - 0.1 && r.up > 0.02);
  check('passing places: between the road\'s edge and the barrier, level with the road', !out1.length && L.every(r => Math.abs(r.up) < 0.6), `off the axis ${Math.min(...L.map(r => r.off)).toFixed(2)}-${Math.max(...L.map(r => r.off)).toFixed(2)} m (road's half ${T.w} m)`);
  check('lines: nothing drawn over the road', !over.length, over.length ? `${over.length} corners, the highest ${Math.max(...over.map(r => r.up)).toFixed(2)} m` : '');
}
{
  const m = new THREE.Matrix4(), scale = [0, 1, 2].map(k => { trees.getMatrixAt(k, m); return m.elements[0]; });
  check('trees: the two on a line taken out, the third left', scale.join() === '0,0,1' && st.cleared === 2, scale.join());
}
check('roadside plants: kept off the lines, the world\'s own rule kept too', rob.id === 'katu' && rob.o.bad(535.5, -129.2) && rob.o.bad(6000, 0) && !rob.o.bad(300, 300));
check('the hook: the builder\'s result returned, World.ext.goreRob as it was', ret === 'katu' && World.ext.goreRob === rob);
check('two draw calls more (the passing places, the lines)', root.children.length === 3);

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
