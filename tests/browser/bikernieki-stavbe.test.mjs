// The buildings of Biķernieki in the game's own build: windows and a door in their walls (LK.facade, js/world-bikernieki-stavbe.js), as many
// rows as OSM gives floors, none in a wall far from the road; the long building at ~280 m and the hut at ~2,400 m cut behind the game's
// barrier (js/world-bikernieki.js CUT: they reached up to 6.4 m into the run-off, where the cars drive through them), measured all along their walls; the ditches and the bird feeder behind the barrier; the covered stands'
// roofs in the colour OSM gives them (roof:colour #6E685C), not white.
//   node tests/browser/bikernieki-stavbe.test.mjs
// @run 40 s
// @run with ^js/world(-bikernieki.*|-rbring)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: the buildings\' walls and roofs');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', camera: 'chase' });
  await page.evaluate(() => {
    const LK = World.api.rbLook.bikernieki, f = LK.facade; window.__fac = [];
    LK.facade = function (g, P, y, h, lv, use, skip) {
      const quads = [], own = g.quadO; g.quadO = function (a, b, c, d) { quads.push([a, b, c, d]); return own.apply(this, arguments); };
      let n; try { n = f.apply(this, arguments); } finally { delete g.quadO; }
      const A = World.api, tr = A.T, past = (x, z) => { const q = A.nrNear(x, z); return q.i < 0 ? 99 : Math.abs(q.lat) - (q.lat < 0 ? tr.bl : tr.br)[q.i]; };
      const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cz = P.reduce((s, p) => s + p[1], 0) / P.length;
      __fac.push({ n, lv, h, use, cx, cz, low: Math.min(...P.flatMap((p, k) => { const e = P[(k + 1) % P.length], n = Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) / 0.5) || 1; return Array.from({ length: n }, (_, q) => past(p[0] + (e[0] - p[0]) * q / n, p[1] + (e[1] - p[1]) * q / n)); })), quads: quads.length,
        rows: new Set(quads.map(q => Math.round((q[0][1] - y) * 10))).size, over: Math.max(-9, ...quads.map(q => q[2][1] - y - h)), under: Math.min(9, ...quads.map(q => q[0][1] - y)),
        far: Math.max(0, ...quads.map(q => A.nrDist(q[0][0], q[0][2]))) });
      return n;
    };
  });
  await startTrack(page, 'bikernieki');
  const r = await page.evaluate(() => {
    const LK = World.api.rbLook.bikernieki, A = World.api, f = LK.feeder, q = A.nrNear(f[0], f[1]);
    return { fac: __fac, roof: LK.roof, st: Render.world.stats.extra.stavbe, feeder: Math.abs(q.lat) - (q.lat < 0 ? A.T.bl : A.T.br)[q.i], left: q.lat < 0 };
  });
  const near = (x, z) => r.fac.find(b => Math.hypot(b.cx - x, b.cz - z) < 30), sum = (k) => r.fac.reduce((s, b) => s + b.n[k], 0);
  T.check('windows and doors in the walls of the buildings by the road', sum('windows') > 100 && sum('doors') > 8 && r.fac.length >= 20, `${r.fac.length} buildings, ${sum('windows')} windows, ${sum('doors')} doors`);
  T.check('every opening between the foot and the top of its wall, none in a wall far from the road', r.fac.every(b => b.over < 0.01 && b.under > -0.01 && b.far < 170), JSON.stringify(r.fac.map(b => [+b.over.toFixed(1), Math.round(b.far)])));
  const museum = r.fac.find(b => b.lv === 3), flat = r.fac.filter(b => b.lv === 1 && !b.use && b.n.windows);
  T.check('the museum (three floors in OSM) with more rows of windows than a building of one', !!museum && museum.rows >= 6 && flat.length > 3, JSON.stringify({ museum: museum && museum.rows, one: flat.map(b => b.rows) }));
  const long = near(145, 250), hut = near(-555, -944);
  T.check('the long building at ~280 m and the hut at ~2,400 m stand behind the barrier', !!long && !!hut && long.low > 0.3 && hut.low > 0.3, JSON.stringify({ long: long && long.low, hut: hut && hut.low }));
  T.check('ditches near the road drawn, the bird feeder on the left behind the barrier', !!r.st && r.st.ditch > 100 && r.st.ditch < 400 && r.left && r.feeder > 0.8 && r.feeder < 3, JSON.stringify({ ditch: r.st && r.st.ditch, feeder: r.feeder, left: r.left }));
  T.check('the covered stands\' roofs in OSM\'s colour (#6E685C)', [0x6e, 0x68, 0x5c].every((c, k) => Math.abs(r.roof[0][k] - c / 255) < 0.01), JSON.stringify(r.roof[0]));
  T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
