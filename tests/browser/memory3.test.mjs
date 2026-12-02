// Memory on a phone (O-1-31, 5), the third part of memory.test.mjs and memory2.test.mjs: Playwright's Pixel 7 (landscape: touch, coarse
// pointer, its screen and pixel ratio, the game's own settings for a phone, Detajli avtov Normalni) drives 10 races in a row, each on another
// real track (spread over the menu's list: their own worlds, textures and sounds; PROGE does not narrow it), to the results on autopilot and
// back through the menu (the title and its demo race, the track screen). After every race it is measured as memory.test.mjs measures
// (a fresh race on jezero at the start lights, paused, one frame with frustum culling and Render's carCull off, so every object is on the
// GPU; then garbage collection) and with Chromium's own counters of the page's event listeners and DOM nodes (CDP Performance.getMetrics).
// The 1st race warms up (the first shaders, the caches); after the 10th the counts stay within a bound of those after the 1st
//   node tests/browser/memory3.test.mjs
import { serve, launch, openGame, startTrack, trackIds, simulate, driveToResults, checker } from './lib.mjs';
import { devices } from '../lib/playwright.mjs';

const N = 10;
// (the bounds after the 1st race: a texture or a program made late once, a screen's few listeners and nodes; the heap as memory.test.mjs)
const MORE = { geometries: 2, textures: 1, programs: 1, heapMB: 15, listeners: 20, nodes: 200 };
const T = checker('memory on a phone: 10 races');
const srv = await serve();
const browser = await launch(['--js-flags=--expose-gc', '--enable-precise-memory-info']);
try {
  // (the race short, so the 10 races reach the results in the test's time; the rest the game's defaults for a phone)
  const PHONE = devices['Pixel 7 landscape'];
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', length: 'short' }, PHONE.viewport,
    { seed: 777, touch: true, context: { isMobile: true, deviceScaleFactor: PHONE.deviceScaleFactor, userAgent: PHONE.userAgent, screen: PHONE.screen } });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const measure = async () => {
    await startTrack(page, 'jezero'); await simulate(page, 2);
    const r = await page.evaluate(async () => {
      const g = window.__game; g.pause();
      Render.setDebug({ allCars: true }); Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true });
      const culled = []; Render.scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
      Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true });
      for (const o of culled) o.frustumCulled = true; Render.setDebug({ allCars: false });
      for (let i = 0; i < 3; i++) { if (window.gc) window.gc(); await new Promise(r => setTimeout(r, 150)); }
      const inf = Render.info(); g.resume();
      return { geometries: inf.memory.geometries, textures: inf.memory.textures, programs: inf.programs ? inf.programs.length : 0, heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0 };
    });
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    return Object.assign(r, { listeners: m.JSEventListeners, nodes: m.Nodes });
  };
  const real = await page.evaluate((ids) => ids.filter(id => !(Core.TRACKS.find(d => d.id === id) || {}).test), await trackIds(page, true));
  const pick = Array.from({ length: Math.min(N, real.length) }, (_, k) => real[Math.floor(k * real.length / N)]);
  const races = [];
  for (let k = 0; k < pick.length; k++) {
    const t0 = Date.now();
    await startTrack(page, pick[k]); await driveToResults(page);
    await page.evaluate(async () => { const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms)); g.onAction('to-title'); await wait(1500); g.onAction('to-track'); await wait(300); });
    races.push(await measure());
    console.log(`race ${k + 1} (${pick[k]}, ${Math.round((Date.now() - t0) / 1000)} s): ${JSON.stringify(races[k], (key, v) => typeof v === 'number' ? +v.toFixed(1) : v)}`);
  }
  T.check(`${N} races on ${N} tracks, each to the results`, races.length === N && new Set(pick).size === N, pick.join(', '));
  T.check('a phone: touch, coarse pointer, its pixel ratio', await page.evaluate(() => matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0 && devicePixelRatio > 2), '');
  const w = races[0], z = races[races.length - 1], what = { geometries: 'GPU geometries', textures: 'textures', programs: 'shader programs', heapMB: 'JavaScript memory (MB)', listeners: 'event listeners', nodes: 'DOM nodes' };
  for (const k in MORE) T.check(`${what[k]} do not grow after the 1st race (more than ${MORE[k]})`, z[k] <= w[k] + MORE[k], `${+w[k].toFixed(1)} -> ${+z[k].toFixed(1)}`);
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
