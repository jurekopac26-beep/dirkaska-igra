// The rivers (def.riverBeds: js/world-vrsic.js digs the bed, js/world-gore.js lays the water). Every track with a bed has its water: a mesh
// 'river' over it, wet in the middle, never on the road, its edges not in the air. (The spoj #862 had lost the water: only the beds were left.)
// Longyearbyen is a frozen test track: it stays as it was frozen, without the water.
// And the track's own houses and levelled plots (S.ownBld, S.pads), lost in the same spoj: Isuna's houses are its own, Krásna Hôrka's castle hill is level.
//   node tests/browser/reke.test.mjs
import fs from 'node:fs';
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const FROZEN = ['longyearbyen'], dir = new URL('../../js/tracks/', import.meta.url);
const ids = fs.readdirSync(dir).filter(f => f.endsWith('.js') && /\briverBeds\b/.test(fs.readFileSync(new URL(f, dir), 'utf8'))).map(f => f.slice(0, -3)).filter(id => !FROZEN.includes(id));
const T = checker('rivers');
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', zoom: 1.2 });
  T.check('there are tracks with a river bed', ids.length >= 3, ids.join(', '));
  for (const id of ids) {
    await startTrack(page, id);
    const r = await page.evaluate(() => {
      const A = World.api, W = Render.world, tr = window.__game.race.track, dn = new THREE.Vector3(0, -1, 0), rc = new THREE.Raycaster(), M = [];
      W.root.updateMatrixWorld(true); W.root.traverse(o => { if (o.name === 'river') M.push(o); });
      const at = (x, z) => { rc.set(new THREE.Vector3(x, 5000, z), dn); const q = rc.intersectObjects(M, false); return q.length ? q[0].point.y : null; };
      const o = { meshes: M.length, n: 0, dry: 0, air: 0, road: 0, buildings: W.stats && W.stats.buildings, own: W.stats && W.stats.ownBuildings };
      for (const R of A.VR.rivers) for (let k = 1; k < R.pts.length - 1; k++) {
        const [x, z] = R.pts[k], y = at(x, z), n = A.vrNear(x, z); if (y === null) continue; o.n++;
        const tx = R.pts[k + 1][0] - R.pts[k - 1][0], tz = R.pts[k + 1][1] - R.pts[k - 1][1], l = Math.hypot(tx, tz) || 1, e = R.w / 2 + 3.8;
        if (A.vrGround(x, z) > y && !(n.i >= 0 && n.dd < 45)) o.dry++;   // (within 45 m of the road its own slope may cross the bed: a crossing)
        if (n.i >= 0 && n.dd < 2 && y > tr.hy[n.i] - 1) o.road++;
        for (const s of [-e, e]) { const u = x - tz / l * s, v = z + tx / l * s, w = at(u, v); if (w !== null && w > A.vrGround(u, v) + 0.5) o.air++; }
      }
      return o;
    });
    T.check(`${id}: water in the river's bed`, r.meshes > 0 && r.n > 0, `${r.meshes} meshes, ${r.n} cross-sections`);
    T.check(`${id}: wet in the middle, its edges not in the air, not on the road`, r.dry <= r.n * 0.02 && r.air <= r.n * 0.02 && r.road === 0, `dry ${r.dry}, in the air ${r.air}, on the road ${r.road} of ${r.n}`);
    if (id === 'isuna') T.check('isuna: its houses drawn by the track itself (S.ownHouse)', r.own > 0 && r.own === r.buildings, `${r.own} of ${r.buildings}`);
  }
  await startTrack(page, 'krasnahorka');
  const h = await page.evaluate(() => World.api.vrGround(-1430, 1357.4) + World.api.T.def.dem.base);   // (metres over the sea: the start's own height, dem.base, moves with a new import)
  T.check("krasnahorka: the castle's hilltop level (S.pads), not over the castle", Math.abs(h - 484.6) < 0.5, h.toFixed(1) + ' m over the sea');
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
