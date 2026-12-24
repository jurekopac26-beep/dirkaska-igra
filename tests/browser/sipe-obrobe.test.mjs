// The old bodies' black trim is no glass (#2098, K222; js/render.js GLASS_TRIM): the KAZE RS, the VIHAR V8, the STRELA EV and the SAMUM 4x4
// have bumpers, sills, slats and arches near the darker glass's colour. Only their real glass is a pane; every pane out, the trim keeps its
// colour, and the glass is frosted.
//   node tests/browser/sipe-obrobe.test.mjs
// @run 60 s
// @run with ^js\/render\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sipe-obrobe');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', damage: 1, rivals: 0 }, undefined, { seed: 777 });
  for (const id of ['kaze', 'muscle', 'ev', 'truck']) {
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'jezero');
    const r = await page.evaluate(() => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, 'chase', {}); fr(); fr();
      const v = Render.viewOf(P), col = () => v.body.geometry.attributes.color.array, c0 = Float32Array.from(col()), dark = [], pane = new Set(v.glassTris.flat());
      const near = (o) => Math.abs(c0[o] - 0.04) < 0.021 && Math.abs(c0[o + 1] - 0.05) < 0.021 && Math.abs(c0[o + 2] - 0.08) < 0.021 && c0[o + 2] - c0[o] < 0.025;
      for (let t = 0; t < c0.length / 9; t++) if ([0, 3, 6].every(q => near(t * 9 + q))) dark.push(t);
      const PL = Core.panesOf(P.m); for (let i = 0; i < PL.length; i++) P.pane.out[i] = 1; fr();
      const c = col(), changed = (t) => { for (let q = 0; q < 9; q++) if (c[t * 9 + q] !== c0[t * 9 + q]) return true; return false; };
      const out = { model: P.m.id, glass: v.glassTris.map(G => G.length), trim: dark.length, trimPane: dark.filter(t => pane.has(t)).length, trimPainted: dark.filter(changed).length, frosted: [...pane].filter(changed).length };
      g.resume(); return out;
    });
    const j = JSON.stringify(r), n = r.glass.reduce((a, b) => a + b, 0);
    T.check(id + ': four panes of real glass', r.model === id && r.glass.every(k => k > 0), j);
    T.check(id + ': the dark trim is there and is no pane', r.trim > 0 && r.trimPane === 0, j);
    T.check(id + ': every pane out: the glass frosted, the trim as it was', r.frosted === n && r.trimPainted === 0, j);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
