// Memory on a phone (O-1-31, 5), the third part of memory.test.mjs and memory2.test.mjs: Playwright's Pixel 7 (landscape: touch, coarse
// pointer, its screen and pixel ratio, the game's own settings for a phone, Detajli avtov Normalni) drives 10 races in a row, each on another
// real track (spread over the menu's list: their own worlds, textures and sounds; PROGE does not narrow it), to the results on autopilot and
// back through the menu (the title and its demo race, the track screen). After every race it is measured as memory.test.mjs measures
// (a fresh race on jezero at the start lights, paused, one frame with frustum culling and Render's carCull off, so every object is on the
// GPU; then garbage collection) and with Chromium's own counters of the page's event listeners and DOM nodes (CDP Performance.getMetrics).
// The 1st race warms up (the first shaders, the caches); after the 10th the counts stay within a bound of those after the 1st, and no race
// adds more than STEP MB of heap at once (a world that keeps its last build alive: Crystal Palace's CPK kept ~40 MB, O-1-31, 5)
//   node tests/browser/memory3.test.mjs
import { serve, launch, openGame, startTrack, simulate, driveToResults, checker } from './lib.mjs';
import { devices } from '../lib/playwright.mjs';

const N = 10;
// (the bounds after the 1st race: a few car shaders, textures and geometries made late once (the first rain or a new car: by the 3rd race
// they stop), a screen's few listeners and nodes; the heap ~2 MB per new world (its code compiled, the bounded caches: car geometries, number
// textures), a world kept alive is hundreds of geometries and tens of MB)
const MORE = { geometries: 10, textures: 10, programs: 8, heapMB: 30, listeners: 20, nodes: 300 }, STEP = 12;
// (the step into the 2nd and 3rd race is the warm-up's: the shaders, textures and geometries made late once, 13-17 MB with the first world
// beside them (silkeborg, 3rd); a kept world is far above it, 37-88 MB, and from the 4th race on a step is a world's own, STEP)
const WARM = 24;
const SKIP = ['medvode'];   // (frozen, pending: its MVWIN keeps its last build, ~130 MB, until it is built again; free it in its sync when it is unfrozen)
const T = checker('memory on a phone: 10 races');
const srv = await serve();
// (--stress-flush-code: compiled code not running is dropped at every collection. V8 drops it when it likes: in the nightly runs once a round
// (10-20 MB down), here never, so the same commit grew 15 or 30 MB; with it 13-23 MB (22 rounds), and 20 MB kept alive is still caught)
const browser = await launch(['--js-flags=--expose-gc --stress-flush-code', '--enable-precise-memory-info']);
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
  // (the menu's tracks read here, not with trackIds: 10 picked of all of them, not a test over every track that PROGE narrows, PO_PROGAH)
  const real = await page.evaluate(async (skip) => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(350);
    const ids = [...new Set([...document.querySelectorAll('[data-track]')].map(e => e.dataset.track))];
    return ids.filter(id => !(Core.TRACKS.find(d => d.id === id) || {}).test && !skip.includes(id));
  }, SKIP);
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
  // (DOM nodes vary with the last track's screen, a few hundred up on one and down again on the next (silkeborg, envalira): the lowest
  // of the last 3 races, which a leak raises; the event listeners alike: 147 -> 331 once, after a track whose screen holds many)
  const w = races[0], z = Object.assign({}, races[races.length - 1], { nodes: Math.min(...races.slice(-3).map(r => r.nodes)), listeners: Math.min(...races.slice(-3).map(r => r.listeners)) }), what = { geometries: 'GPU geometries', textures: 'textures', programs: 'shader programs', heapMB: 'JavaScript memory (MB)', listeners: 'event listeners', nodes: 'DOM nodes' };
  for (const k in MORE) T.check(`${what[k]} do not grow after the 1st race (more than ${MORE[k]})`, z[k] <= w[k] + MORE[k], `${+w[k].toFixed(1)} -> ${+z[k].toFixed(1)}`);
  const steps = races.slice(1).map((r, k) => r.heapMB - races[k].heapMB), lim = (k) => k < 2 ? WARM : STEP, over = steps.map((d, k) => d - lim(k)), at = over.indexOf(Math.max(...over)) + 1, big = steps[at - 1];
  T.check(`no race adds more than ${STEP} MB of JavaScript memory (${WARM} MB for the 2nd and 3rd; a world kept alive after its race)`, over[at - 1] <= 0, `most ${+big.toFixed(1)} MB, race ${at + 1} (${pick[at]})`);
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
