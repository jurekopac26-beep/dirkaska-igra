// Biķernieki's softer look (js/world-bikernieki-videz7.js): the patches and the overgrown edges of the paths, the tall grass of the four OSM
// grasslands, the crowns and the traps are all there; no tall grass on the circuit; another track has none of it.
//   node tests/browser/bikernieki-videz7.test.mjs
// @run 60 s
// @run with ^js/world(-bikernieki(-videz7|-dan)?|-rbring|-realizem-bt|-chase-bt6)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: soft patches, overgrown path edges, tall grass, crowns, traps');
const srv = await serve();
const browser = await launch();
try {
  const look = async (id) => {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
    await startTrack(page, id);
    const r = await page.evaluate(() => {
      const TR = window.__game.race.track, LK = World.api.rbLook.bikernieki, o = { st: LK && LK.videz7, keys: {}, soft: 0, grass: 0, low: 1e9 };
      Render.world.root.traverse(m => {
        if (!m.isMesh || Array.isArray(m.material)) return;
        const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : '';
        for (const q of ['bkPr', 'bkKr']) if (k.includes(q)) o.keys[q] = (o.keys[q] || 0) + 1;
        if (m.name === 'robMehki') o.soft++;
        if (m.name === 'travnik') { o.grass++; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i), z = P.getZ(i), n = TR.nearestIdx(x, z); o.low = Math.min(o.low, Math.hypot(x - TR.px[n], z - TR.pz[n]) - TR.w); } }
      });
      return o;
    });
    await page.close();
    return { r, errors };
  };
  const { r, errors } = await look('bikernieki'), s = r.st || {};
  T.check('the patches, the edges of the paths and the tall grass are drawn', s.patches > 1500 && s.edges > 4000 && s.stems > 1000 && r.soft > 0 && r.grass > 0, JSON.stringify(s) + ` ${r.soft} soft meshes, ${r.grass} of grass`);
  T.check('the crowns and the traps have their own surface', r.keys.bkKr > 20 && r.keys.bkPr >= 7, JSON.stringify(r.keys));
  T.check('no tall grass within 3 m of the asphalt', r.low > 3, `nearest ${r.low.toFixed(1)} m`);
  const b = await look('zandvoort');
  T.check('another track has none of it', !b.r.soft && !b.r.grass && !b.r.keys.bkKr && !b.r.keys.bkPr, JSON.stringify(b.r.keys));
  T.check('no errors', errors.length + b.errors.length === 0, [...errors, ...b.errors].slice(0, 2).join(' | ').slice(0, 600));
} finally {
  await browser.close(); await srv.close();
}
T.done();
