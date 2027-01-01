// The opened recording (.rrp) shows the city as the race had it: Zurich's trams. A race in the traffic has them in motion, so the standing
// ones (world.tramStand) are out of sight, in the race and in its saved recording opened later; the barrier's gaps (world.tramGates) are
// shut there, as no tram of that race drives in it. The recording of a plain race has them standing, as that race did.
//   node tests/browser/posnetek-tramvaj.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('posnetek-tramvaj');
const srv = await serve();
const browser = await launch();
// (the world Zurich's builder returns into, kept for the test: window.__w)
const HOOK = () => {
  const iv = setInterval(() => {
    try {
      if (typeof World === 'undefined' || !World.perfMesta) return;
      const BY = World.perfMesta.BY; let f = BY.zurich;
      const wrap = (g) => g && function (w) { window.__w = w; return g.apply(this, arguments); };
      f = wrap(f); Object.defineProperty(BY, 'zurich', { get() { return f; }, set(g) { f = wrap(g); }, configurable: true }); clearInterval(iv);
    } catch (_) { /* not loaded yet */ }
  }, 1);
};
const SEE = () => { const g = window.__game, w = window.__w; return { w: !!w, stand: !!(w && w.tramStand.visible), gates: !!(w && w.tramGates.visible), n: w ? w.tramStand.children.length : 0, tf: !!g.race.tf, here: !!(g.replay && g.replay.here) }; };
async function run(mode, traffic) {
  const { page, errors } = await openGame(browser, `${srv.base}/index.html?proga=zurich&nacin=${mode}&t=1`, { quality: 'low', shadows: 0, camera: 'chase' }, { width: 480, height: 270 }, { seed: 1836, init: HOOK });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 300000, polling: 250 });
  const race = await page.evaluate((SEE) => { const g = window.__game; g.pause(); g.sim(4, true); return eval(SEE)(); }, `(${SEE})`);
  T.check(`${mode}: the race has its trams ${traffic ? 'in motion, none standing' : 'standing'}`, race.w && race.n > 0 && race.tf === traffic && race.stand === !traffic, JSON.stringify(race));
  await page.evaluate(async () => { window.__game.onAction('rp-here'); const w = await Napake.rrp.pisi(); window.__b = w.blob; });
  const here = await page.evaluate(SEE);
  T.check(`${mode}: its replay at once the same`, here.here && here.stand === race.stand, JSON.stringify(here));
  await page.evaluate(async () => { window.__game.onAction('rp-race'); await Napake.rrp.odpri(window.__b, 'x.rrp'); });
  await page.evaluate(() => { const b = document.querySelector('#nk-vpr [data-v=ne]'); if (b) { b.click(); b.click(); } });   // (the question whether to keep this race: no)
  await page.waitForFunction(() => window.__game.replay && !window.__game.replay.here, null, { timeout: 240000, polling: 250 });
  const file = await page.evaluate(SEE);
  T.check(`${mode}: the saved recording opened: the standing trams ${traffic ? 'not there either, the barrier whole' : 'there too'}`, file.w && file.stand === race.stand && (!traffic || file.gates), JSON.stringify(file));
  T.check(`${mode}: no errors`, !errors.length, errors.slice(0, 3).join(' | '));
  await page.close();
}
try { await Promise.all([run('traffic', true), run('race', false)]); } catch (e) { T.check('the test ran', false, String(e && e.message || e).slice(0, 400)); } finally { await browser.close(); await srv.close(); }
T.done();
