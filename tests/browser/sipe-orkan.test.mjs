// The FORMULA ORKAN's glass as drawn (#2098, K209, K229): only its two mirrors' glass breaks. The body's dark carbon, near the glass's colour,
// is no glass: no pane of it (glassTris), not frosted, no crack decal, no shards of its own. The other vehicles' panes as they were (KAZE RS).
//   node tests/browser/sipe-orkan.test.mjs
// @run 40 s
// @run with ^js\/render\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sipe-orkan');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', damage: 1, rivals: 0 }, undefined, { seed: 777 });
  const run = async (id) => {
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'jezero');
    return page.evaluate(() => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, 'chase', {});
      fr(); fr();
      const v = Render.viewOf(P), col = () => v.body.geometry.attributes.color.array, c0 = Float32Array.from(col());
      const mir = (n) => { const m = v.parts[n], n0 = m && m.geometry.userData.mg; return n0 == null ? null : Array.from(m.geometry.attributes.color.array.slice(n0 * 3)).map(q => +q.toFixed(3)).join(); };
      const m0 = ['mirrorL', 'mirrorR'].map(mir), PL = Core.panesOf(P.m), steps = [];
      for (let i = 0; i < Math.min(2, PL.length); i++) {
        const idle0 = Render.fxStats().total; fr(); const idle = Render.fxStats().total - idle0;   // (a frame with nothing broken: the car standing)
        P.pane.out[i] = 1; const n0 = Render.fxStats().total; fr();
        const c = col(); let painted = 0; for (let k = 0; k < c.length; k++) if (c[k] !== c0[k]) painted++;
        steps.push({ id: PL[i].id, shards: Render.fxStats().total - n0 - idle, painted, cracks: v.crack.filter(Boolean).length, mir: ['mirrorL', 'mirrorR'].map((n, j) => mir(n) !== m0[j]) });
      }
      const r = { model: P.m.id, glass: v.glassTris.map(G => G.length), steps }; g.resume(); return r;
    });
  };
  const f = await run('formula'), S = f.steps, j = JSON.stringify(f);
  T.check('the ORKAN\'s body has no glass: the dark carbon is no pane', f.model === 'formula' && f.glass.join() === '0,0,0,0', j);
  T.check('its panes out one by one: the left mirror\'s glass, then the right one\'s too', S.length === 2 && S[0].id === 'ML' && S[0].mir.join() === 'true,false' && S[1].id === 'MR' && S[1].mir.join() === 'true,true', j);
  T.check('each time the mirror\'s own 10 shards, no others', S.every(q => q.shards === 10), j);
  T.check('the body\'s colours as they were, no crack decal on it', S.every(q => q.painted === 0 && q.cracks === 0), j);
  const o = await run('kaze');
  T.check('another car (KAZE RS): its body\'s glass found as before', o.model === 'kaze' && o.glass.every(n => n > 0), JSON.stringify(o));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
