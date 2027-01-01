// Biķernieki's softer look (js/world-bikernieki-videz7.js): the patches and the overgrown edges of the paths, the tall grass of the four OSM
// grasslands, the crowns and the traps are all there; no tall grass on the circuit; another track has none of it. The eighth round: the strips over the
// edges of the ways and the traps look up (they lay face down once and nobody saw them) in the colour of the ground drawn beside them, a trap is
// overgrown all round its edge and bare in its middle; the ground, the
// ways and the forest paths have their own surface, every mesh whose shader reads aPo has it for each vertex (the world's joined meshes must not have
// it: js/world-ljudje.js makes the stands' roofs only from meshes with the plain attributes), the track's own near trees keep the
// plain ones' heights, pines and spruces (not birches) are marked as evergreens, the lawns are bare and green where the satellite has them so; on NIZKA the plain trees and the plain ground.
//   node tests/browser/bikernieki-videz7.test.mjs
// @run 90 s
// @run with ^js/world(-bikernieki(-videz7|-dan)?|-rbring|-realizem-bt|-chase-bt6)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: soft patches, overgrown path edges, tall grass, crowns, traps');
const srv = await serve();
const browser = await launch();
try {
  const look = async (id, set = { quality: 'high' }) => {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { ...set, camera: 'chase' });
    await startTrack(page, id);
    const r = await page.evaluate(() => {
      const TR = window.__game.race.track, LK = World.api.rbLook.bikernieki, o = { st: LK && LK.videz7, keys: {}, soft: 0, grass: 0, low: 1e9, snow: [0, 0], full: 0, bare: 0, joined: 0, extra: 0, trees: [], lawn: [[0, 0, 0], [0, 0, 0]], face: [0, 0], hue: [0, 0], trap: { edge: [0, 0], middle: [0, 0], ends: [] } }, land = [], rim = [], outer = [], deep = [];
      // two lawns, metres after the start and side: the bare plain by the start, the green one in the last bends (red and green of the ground's vertices there)
      const at = [[60, 1], [3200, -1]].map(([m, side]) => { const i = TR.idx((TR.startS + m + 12) % TR.len); return [TR.px[i] + side * TR.nx[i] * 25, TR.pz[i] + side * TR.nz[i] * 25]; });
      Render.world.root.traverse(m => {
        if (!m.isMesh || Array.isArray(m.material)) return;
        const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : '';
        for (const q of ['bkPr', 'bkKr', 'bkTlaN', 'bkPot', 'bkStz']) if (k.includes(q)) o.keys[q] = (o.keys[q] || 0) + 1;
        if (/bkPrtrue|bkPot|bkKr/.test(k)) { const A = m.geometry.attributes; if (k.includes('bkKr') && !m.isInstancedMesh) { o.joined++; if (A.aPo) o.extra++; } else if (A.aPo && A.aPo.itemSize === 3 && A.aPo.count === A.position.count) o.full++; else o.bare++; }
        if (k.includes('bkTlaN') && m.geometry.attributes.color) { const P = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < P.count; i++) at.forEach((q, j) => { if (Math.hypot(P.getX(i) - q[0], P.getZ(i) - q[1]) < 12) { const l = o.lawn[j]; l[0]++; l[1] += C.getX(i); l[2] += C.getY(i); } }); }
        if (m.name === 'robMehki') o.soft++;
        // (the strength of the snow the ground gets, in the shaders of what the shared snow leaves out)
        if (/bkPot|bkRobN/.test(k)) { const sh = { uniforms: {}, vertexShader: '', fragmentShader: '#include <common>\n#include <color_fragment>' }; m.material.onBeforeCompile(sh, null); o.snow[sh.uniforms.uSneg === World.sneg.K.g && sh.fragmentShader.split('uSneg.x').length > 1 ? 0 : 1]++; }
        if (k.includes('bkTlaN')) land.push(m);
        if (m.name === 'robMehki' || m.name === 'robPoti') {   // (which way the strips look; the corners of those over the edges, kept)
          const P = m.geometry.attributes.position, C = m.geometry.attributes.color, I = m.geometry.index;
          for (let i = 0; i < I.count; i += 3) { const [a, b, c] = [0, 1, 2].map(q => I.getX(i + q)), n = (P.getZ(b) - P.getZ(a)) * (P.getX(c) - P.getX(a)) - (P.getX(b) - P.getX(a)) * (P.getZ(c) - P.getZ(a)); if (Math.abs(n) > 1e-4) o.face[n > 0 ? 0 : 1]++; if (m.name === 'robPoti') rim.push([a, b, c].flatMap(v => [P.getX(v), P.getZ(v)])); }
          if (m.name === 'robPoti') for (let i = 0; i + 1 < P.count; i++) if (C.getW(i) < 0.01 && C.getW(i + 1) > 0.99) { outer.push([P.getX(i), P.getY(i), P.getZ(i), C.getX(i), C.getY(i), C.getZ(i)]); if (i + 3 < P.count && C.getW(i + 2) > 0.99 && C.getW(i + 3) < 0.01) deep.push([P.getX(i + 1), P.getZ(i + 1), Math.hypot(P.getX(i + 2) - P.getX(i + 1), P.getZ(i + 2) - P.getZ(i + 1))]); }
        }
        if (m.name === 'travnik') { o.grass++; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i), z = P.getZ(i), n = TR.nearestIdx(x, z); o.low = Math.min(o.low, Math.hypot(x - TR.px[n], z - TR.pz[n]) - TR.w); } }
      });
      // the strips' colour against the ground's own under their outer row, every 40th
      const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), bar = new THREE.Vector3(), V = [0, 1, 2].map(() => new THREE.Vector3());
      for (let i = 0; i < outer.length; i += 40) {
        const e = outer[i]; ray.set(new THREE.Vector3(e[0], e[1] + 3, e[2]), down); const h = ray.intersectObjects(land, false)[0]; if (!h) continue;
        const P = h.object.geometry.attributes.position, C = h.object.geometry.attributes.color, v = [h.face.a, h.face.b, h.face.c]; v.forEach((q, j) => V[j].fromBufferAttribute(P, q).applyMatrix4(h.object.matrixWorld)); THREE.Triangle.getBarycoord(h.point, V[0], V[1], V[2], bar);
        const g = ['getX', 'getY', 'getZ'].map(f => bar.x * C[f](v[0]) + bar.y * C[f](v[1]) + bar.z * C[f](v[2])); o.hue[0]++; if (g.every((q, j) => Math.abs(q - e[3 + j]) < 0.06)) o.hue[1]++;
      }
      // the traps: points on both their edges and in their middle, and how many of each lie under a strip; at every blunt end (4 m wide after two samples) the
      // difference between the deepest and the shallowest place the ground grows in over the edge: over a straight line it would be none
      const covered = (x, z) => rim.some(([ax, az, bx, bz, cx, cz]) => { const a = (bx - ax) * (z - az) - (bz - az) * (x - ax), b = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), c = (ax - cx) * (z - cz) - (az - cz) * (x - cx); return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0); });
      if (rim.length && TR.sand) for (const side of [-1, 1]) {
        const G = TR.sand[side > 0 ? 1 : 0], br = side > 0 ? TR.br : TR.bl, N = TR.px.length, hi = (i) => Math.min(G[2 * ((i + N) % N) + 1], br[(i + N) % N] - 0.1), wide = (i) => hi(i) - G[2 * ((i + N) % N)];
        const ask = (L, i, u) => { const q = G[2 * i] + wide(i) * u; L[0]++; if (covered(TR.px[i] + TR.nx[i] * side * q, TR.pz[i] + TR.nz[i] * side * q)) L[1]++; };
        for (let i = 0; i < N; i++) {
          if (hi(i) <= 0) continue; const e = hi(i - 1) <= 0 ? 2 : hi(i + 1) <= 0 ? -2 : 0;
          if (e && wide(i + e) > 4) { const q = hi(i), x = TR.px[i] + TR.nx[i] * side * q, z = TR.pz[i] + TR.nz[i] * side * q, D = deep.filter(p => Math.hypot(p[0] - x, p[1] - z) < 7).map(p => p[2]); o.trap.ends.push(D.length > 5 ? +(Math.max(...D) - Math.min(...D)).toFixed(2) : 0); }
          if (wide(i) > 0.3) { ask(o.trap.edge, i, 0.001); ask(o.trap.edge, i, 0.999); if ([-4, -3, -2, -1, 0, 1, 2, 3, 4].every(d => hi(i + d) > 0 && wide(i + d) > 4)) ask(o.trap.middle, i, 0.5); }
        }
      }
      // the trees' shapes 0..2 near, 3..5 far (spruce, pine, birch): triangles, height, the height IChunks thins by, how many vertices aPo marks as what (0 nothing, 1 a spruce's needles, 2 a pine's, 3 birch
      // leaves, 4 bark, 5 a birch's white bark)
      if (LK && LK.videz7) for (let k = 0; k < 6; k++) {
        const g = LK.woods.geo(k), A = g.attributes, Q = A.aPo; let top = 0; const kv = [0, 0, 0, 0, 0, 0];
        for (let i = 0; i < A.position.count; i++) { top = Math.max(top, A.position.getY(i)); kv[Q ? Math.round(Q.getX(i) > 0.5 ? Q.getX(i) : Q.getY(i) > 0.5 ? Q.getZ(i) + 1 : Q.getZ(i)) : 0]++; }
        o.trees.push({ tri: (g.index ? g.index.count : A.position.count) / 3, top: +top.toFixed(2), h: g.userData.treeH || 0, kv });
      }
      return o;
    });
    await page.close();
    return { r, errors };
  };
  const { r, errors } = await look('bikernieki'), s = r.st || {};
  T.check('the patches, the edges of the paths and the tall grass are drawn', s.patches > 1500 && s.edges > 4000 && s.stems > 1000 && r.soft > 0 && r.grass > 0, JSON.stringify(s) + ` ${r.soft} soft meshes, ${r.grass} of grass`);
  T.check('the strips over the edges look up, in the colour of the ground beside them', s.trapEdges > 1500 && r.face[0] > 20000 && r.face[1] < r.face[0] * 0.01 && r.hue[0] > 100 && r.hue[1] > r.hue[0] * 0.9, `${r.face.join(' up, ')} down; ${r.hue[1]} of ${r.hue[0]} in its colour`);
  const { edge, middle, ends } = r.trap;
  T.check('the traps are overgrown along both edges, unevenly at their blunt ends, and bare in the middle', edge[0] > 400 && edge[1] > edge[0] * 0.95 && ends.length > 3 && ends.every(d => d > 0.5) && middle[0] > 100 && middle[1] === 0, JSON.stringify(r.trap));
  T.check('the crowns and the traps have their own surface', r.keys.bkKr > 20 && r.keys.bkPr >= 7, JSON.stringify(r.keys));
  T.check('in winter the strips, the patches and the ways take as much snow as the ground beside them', r.snow[0] > 20 && !r.snow[1], `${r.snow[0]} meshes with the shared strength, ${r.snow[1]} without`);
  T.check('no tall grass within 3 m of the asphalt', r.low > 3, `nearest ${r.low.toFixed(1)} m`);
  T.check('the ground, the ways and the forest paths have their own surface', r.keys.bkTlaN > 0 && r.keys.bkPot > 0 && r.keys.bkStz > 0, JSON.stringify(r.keys));
  const [bare, green] = r.lawn.map(l => l[0] > 20 ? l[1] / l[2] : 0);
  T.check('the lawns after the satellite: bare by the start, green in the last bends', bare > 1.1 && green > 0.9 && green < 1.08, `red/green ${bare.toFixed(3)} and ${green.toFixed(3)}, ${r.lawn.map(l => l[0]).join(' and ')} vertices`);
  T.check('aPo is there for every vertex wherever a shader reads it, and not on the world\'s joined meshes', r.full > 30 && !r.bare && r.joined > 0 && !r.extra, `${r.full} meshes with it, ${r.bare} without; ${r.joined} joined, ${r.extra} with it`);
  const tr = JSON.stringify(r.trees), marks = (t) => t.length === 6 && t.every(({ kv, h }, k) => !kv[0] && [0, 1, 2].every(j => (kv[j + 1] > 0) === (k % 3 === j)) && (k % 3 === 0 && !h || kv[4] + kv[5] > 0));   // (a plain spruce has no trunk)
  T.check('its own near trees: of height 1, thinned by the plain ones\' heights, at most 130 triangles', r.trees.length === 6 && r.trees.slice(0, 3).every(g => g.tri > 90 && g.tri <= 130 && g.top > 0.9 && g.top < 1.1 && g.h > 0.9), tr);
  T.check('every face of the trees is marked as what it is, so that autumn leaves needles green and bark its colour and turns birches yellow', marks(r.trees), tr);
  const n = await look('bikernieki', { quality: 'normal', detail: 'low' }), low = n.r;
  T.check('NIZKA: the plain ground and ways, the plain trees (at most 70 triangles), marked too', !low.keys.bkTlaN && !low.keys.bkPot && !low.keys.bkStz && !low.bare && !low.extra && low.keys.bkKr > 20 && low.trees.every(g => g.tri <= 70) && marks(low.trees), JSON.stringify([low.keys, low.bare, low.extra, low.trees]));
  const b = await look('zandvoort');
  T.check('another track has none of it', !b.r.soft && !b.r.grass && !b.r.keys.bkKr && !b.r.keys.bkPr && !b.r.keys.bkTlaN, JSON.stringify(b.r.keys));
  T.check('no errors', errors.length + n.errors.length + b.errors.length === 0, [...errors, ...n.errors, ...b.errors].slice(0, 2).join(' | ').slice(0, 600));
} finally {
  await browser.close(); await srv.close();
}
T.done();
