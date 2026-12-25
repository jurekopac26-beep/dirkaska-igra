// Yahuarcocha's ground and motocross track (js/world-yahuarcocha.js; the independent review of #788): the ground between the barriers
// nowhere above its own road (the main straight stands 7-8 m over the long left and the lake straight beside it: its slope covered their
// gravel and barrier) and no pit dug by the barrier on the right there; the motocross track of OpenStreetMap laid on the ground,
// outside the barriers, no tree, agave or animal standing on it.
//   node tests/browser/yahuarcocha.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker(), srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase' });
  await startTrack(page, 'yahuarcocha');
  const q = await page.evaluate(() => {
    const T = window.__game.race.track, G = World.api.nrGround, W = Render.world, r = { above: 0, top: -99, at: 0, pit: 99, none: World.noAnimals(T.def) };   // (none: a circuit without animals, js/world-zivali.js)
    for (let i = 0; i < T.N; i++) for (const sd of [-1, 1]) {
      const bar = sd > 0 ? T.br[i] : T.bl[i], s = ((i * T.ds - T.startS) % T.len + T.len) % T.len, h = (o) => G(T.px[i] + T.nx[i] * o * sd, T.pz[i] + T.nz[i] * o * sd) - T.hy[i];
      let m = -99; for (let o = T.w + 0.3; o <= bar; o += 0.5) m = Math.max(m, h(o));
      if (m > 0.02) r.above++; if (m > r.top) { r.top = m; r.at = Math.round(s); }
      if (sd > 0 && s > 2690 && s < 3170) r.pit = Math.min(r.pit, h(bar));
    }
    let mk = null; W.root.traverse(o => { if (o.name === 'motokros') mk = o; });
    if (!mk) return r;
    const a = mk.geometry.attributes.position, cell = new Map(); r.verts = a.count; r.clear = 99; r.gap = 0; r.on = 0; r.onBy = [];
    for (let k = 0; k < a.count; k++) {
      const x = a.getX(k), z = a.getZ(k), i = T.nearestIdx(x, z), of = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i];
      r.clear = Math.min(r.clear, Math.abs(of) - (of > 0 ? T.br[i] : T.bl[i])); r.gap = Math.max(r.gap, Math.abs(a.getY(k) - G(x, z) - 0.07));
      cell.set(Math.floor(x) + ',' + Math.floor(z), 1);
    }
    // (each mesh stands at its chunk's middle: matrixWorld added; the trees a glade cut away have no size, the verge's tufts are grass)
    W.root.updateMatrixWorld(true); const on = (x, z) => cell.has(Math.floor(x) + ',' + Math.floor(z)), hit = (o, n, all) => { r.seen += all; if (n) { r.on += n; r.onBy.push([o.name, o.parent.name, o.geometry.attributes.position.count, n]); } }; r.seen = 0; r.life = 0;
    W.root.traverse(o => { if (!o.isMesh || o.parent.name === 'verge') return; const m = o.matrixWorld.elements; let n = 0, all = 0;
      if (o.isInstancedMesh) { const e = o.instanceMatrix.array; for (let k = 0; k < o.count; k++) { const q = k * 16; if (!(Math.hypot(e[q + 4], e[q + 5], e[q + 6]) > 0)) continue; all++; if (on(e[q + 12] + m[12], e[q + 14] + m[14])) n++; } hit(o, n, all); }
      else if (o.name === 'life' && o.parent.name === 'life') { const v = o.geometry.attributes.position, p = new THREE.Vector3(); for (let k = 0; k < v.count; k++) { p.fromBufferAttribute(v, k).applyMatrix4(o.matrixWorld); r.life++; if (on(p.x, p.z)) n++; } hit(o, n, 0); } });
    return r;
  });
  T.check('the ground between the barriers nowhere more than 2 cm above its own road (both sides, the whole lap)', q.above === 0, JSON.stringify([q.above, q.top, q.at]));
  T.check('no pit by the barrier on the right along the long left and the lake straight (2.69-3.17 km): at most 1.2 m under the road', q.pit > -1.2, String(q.pit));
  T.check('the motocross track laid on the ground (within 5 cm), at least 3 m outside the barriers', q.verts > 1000 && q.gap < 0.05 && q.clear >= 3, JSON.stringify([q.verts, q.gap, q.clear]));
  T.check('nothing instanced (trees, agaves, animals) stands on it', q.seen > 1000 && (q.none ? q.life === 0 : q.life > 1000) && q.on === 0, JSON.stringify([q.seen, q.life, q.onBy]));
  T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} catch (e) {
  T.check('the test ran', false, String(e && e.stack || e).slice(0, 600));
} finally {
  await browser.close(); srv.close();
}
T.done();
