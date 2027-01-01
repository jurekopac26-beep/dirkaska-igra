// Biķernieki's softer look (js/world-bikernieki-videz7.js): the patches and the overgrown edges of the paths, the tall grass of the four OSM
// grasslands, the crowns and the traps are all there; no tall grass on the circuit; another track has none of it. The eighth round: the ground, the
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
      const TR = window.__game.race.track, LK = World.api.rbLook.bikernieki, o = { st: LK && LK.videz7, keys: {}, soft: 0, grass: 0, low: 1e9, full: 0, bare: 0, joined: 0, extra: 0, trees: [], lawn: [[0, 0, 0], [0, 0, 0]] };
      // two lawns, metres after the start and side: the bare plain by the start, the green one in the last bends (red and green of the ground's vertices there)
      const at = [[60, 1], [3200, -1]].map(([m, side]) => { const i = TR.idx((TR.startS + m + 12) % TR.len); return [TR.px[i] + side * TR.nx[i] * 25, TR.pz[i] + side * TR.nz[i] * 25]; });
      Render.world.root.traverse(m => {
        if (!m.isMesh || Array.isArray(m.material)) return;
        const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : '';
        for (const q of ['bkPr', 'bkKr', 'bkTlaN', 'bkPot', 'bkStz']) if (k.includes(q)) o.keys[q] = (o.keys[q] || 0) + 1;
        if (/bkPrtrue|bkPot|bkKr/.test(k)) { const A = m.geometry.attributes; if (k.includes('bkKr') && !m.isInstancedMesh) { o.joined++; if (A.aPo) o.extra++; } else if (A.aPo && A.aPo.itemSize === 3 && A.aPo.count === A.position.count) o.full++; else o.bare++; }
        if (k.includes('bkTlaN') && m.geometry.attributes.color) { const P = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < P.count; i++) at.forEach((q, j) => { if (Math.hypot(P.getX(i) - q[0], P.getZ(i) - q[1]) < 12) { const l = o.lawn[j]; l[0]++; l[1] += C.getX(i); l[2] += C.getY(i); } }); }
        if (m.name === 'robMehki') o.soft++;
        if (m.name === 'travnik') { o.grass++; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i), z = P.getZ(i), n = TR.nearestIdx(x, z); o.low = Math.min(o.low, Math.hypot(x - TR.px[n], z - TR.pz[n]) - TR.w); } }
      });
      // the trees' shapes 0..2 near, 3..5 far (spruce, pine, birch): triangles, height, the height IChunks thins by, needles marked as evergreen
      if (LK && LK.videz7) for (let k = 0; k < 6; k++) {
        const g = LK.woods.geo(k), A = g.attributes, Q = A.aPo; let top = 0, ever = 0;
        for (let i = 0; i < A.position.count; i++) { top = Math.max(top, A.position.getY(i)); const a = Q ? Q.getX(i) : 0; if (Q && (a < 0.5 ? Q.getY(i) > 0.5 : a < 2.5)) ever++; }
        o.trees.push({ tri: (g.index ? g.index.count : A.position.count) / 3, top: +top.toFixed(2), h: g.userData.treeH || 0, ever });
      }
      return o;
    });
    await page.close();
    return { r, errors };
  };
  const { r, errors } = await look('bikernieki'), s = r.st || {};
  T.check('the patches, the edges of the paths and the tall grass are drawn', s.patches > 1500 && s.edges > 4000 && s.stems > 1000 && r.soft > 0 && r.grass > 0, JSON.stringify(s) + ` ${r.soft} soft meshes, ${r.grass} of grass`);
  T.check('the crowns and the traps have their own surface', r.keys.bkKr > 20 && r.keys.bkPr >= 7, JSON.stringify(r.keys));
  T.check('no tall grass within 3 m of the asphalt', r.low > 3, `nearest ${r.low.toFixed(1)} m`);
  T.check('the ground, the ways and the forest paths have their own surface', r.keys.bkTlaN > 0 && r.keys.bkPot > 0 && r.keys.bkStz > 0, JSON.stringify(r.keys));
  const [bare, green] = r.lawn.map(l => l[0] > 20 ? l[1] / l[2] : 0);
  T.check('the lawns after the satellite: bare by the start, green in the last bends', bare > 1.1 && green > 0.9 && green < 1.08, `red/green ${bare.toFixed(3)} and ${green.toFixed(3)}, ${r.lawn.map(l => l[0]).join(' and ')} vertices`);
  T.check('aPo is there for every vertex wherever a shader reads it, and not on the world\'s joined meshes', r.full > 30 && !r.bare && r.joined > 0 && !r.extra, `${r.full} meshes with it, ${r.bare} without; ${r.joined} joined, ${r.extra} with it`);
  const tr = JSON.stringify(r.trees), ever = (t) => t.length === 6 && t.every((g, k) => (k % 3 < 2) === (g.ever > 0));
  T.check('its own near trees: of height 1, thinned by the plain ones\' heights, at most 130 triangles', r.trees.length === 6 && r.trees.slice(0, 3).every(g => g.tri > 90 && g.tri <= 130 && g.top > 0.9 && g.top < 1.1 && g.h > 0.9), tr);
  T.check('pines and spruces are marked as evergreens, birches are not', ever(r.trees), tr);
  const n = await look('bikernieki', { quality: 'normal', detail: 'low' }), low = n.r;
  T.check('NIZKA: the plain ground and ways, the plain trees (at most 70 triangles), evergreens marked', !low.keys.bkTlaN && !low.keys.bkPot && !low.keys.bkStz && !low.bare && !low.extra && low.keys.bkKr > 20 && low.trees.every(g => g.tri <= 70) && ever(low.trees), JSON.stringify([low.keys, low.bare, low.extra, low.trees]));
  const b = await look('zandvoort');
  T.check('another track has none of it', !b.r.soft && !b.r.grass && !b.r.keys.bkKr && !b.r.keys.bkPr && !b.r.keys.bkTlaN, JSON.stringify(b.r.keys));
  T.check('no errors', errors.length + n.errors.length + b.errors.length === 0, [...errors, ...n.errors, ...b.errors].slice(0, 2).join(' | ').slice(0, 600));
} finally {
  await browser.close(); await srv.close();
}
T.done();
