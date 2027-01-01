// Memory on a phone (O-1-31, 5), the third part of memory.test.mjs and memory2.test.mjs: Playwright's Pixel 7 (landscape: touch, coarse
// pointer, its screen and pixel ratio, the game's own settings for a phone, Detajli avtov Normalni) drives 9 races in a row, each on another
// real track (spread over the menu's list: their own worlds, textures and sounds; PROGE does not narrow it), to the results on autopilot and
// back through the menu (the title and its demo race, the track screen). The tracks change every day: 8 new ones and first the last of the day
// before (what the first race leaves is not seen, the counts start after it), so 10 nights in a row drive all of the ~80 (zurich, +487 MB, was
// not among the 10 that never changed). After every race it is measured as memory.test.mjs measures
// (a fresh race on the test circuit at the start lights, paused, one frame with frustum culling and Render's carCull off, so every object is on the
// GPU; then garbage collection) and with Chromium's own counters of the page's event listeners and DOM nodes (CDP Performance.getMetrics).
// The 1st race warms up (the first shaders, the caches); after the 9th the counts stay within a bound of those after the 1st, and no race
// adds more than STEP MB of heap at once (a world that keeps its last build alive: Crystal Palace's CPK kept ~40 MB, O-1-31, 5)
// Last the lake, a track without the people's scenes of js/world-ljudje.js, right after the test circuit, which has them: what only the next
// track's scenes replace is seen there
//   node tests/browser/memory3.test.mjs                  today's tracks (UTC)
//   MEM_NOC=20815 node tests/browser/memory3.test.mjs    the tracks of another day (its number since 1970, printed by the test); a night's again
import { serve, launch, openGame, startTrack, simulate, driveToResults, checker, PROGA } from './lib.mjs';
import { devices } from '../lib/playwright.mjs';

const N = 9, NIGHT = +process.env.MEM_NOC || Math.floor(Date.now() / 864e5);
// (the bounds after the 1st race: a few car shaders, textures and geometries made late once (the first rain or a new car: by the 3rd race
// they stop), a screen's few listeners and nodes; the heap ~2 MB per new world (its code compiled, the bounded caches: car geometries, number
// textures), a world kept alive is hundreds of geometries and tens of MB)
const MORE = { geometries: 10, textures: 10, programs: 8, heapMB: 30, listeners: 20, nodes: 300 }, STEP = 12;
// (the step into the 2nd and 3rd race is the warm-up's: the shaders, textures and geometries made late once, 13-17 MB with the first world
// beside them (silkeborg, 3rd); a kept world is far above it, 37-88 MB, and from the 4th race on a step is a world's own, STEP)
const WARM = 24;
const SKIP = [];   // (tracks whose build is kept on purpose: none since Medvode was deleted, 30. 12. 2026)
// (made once and kept on purpose, so made before the first count, each by the start of one race. buriram with its own field: the sky with its
// moon and lens flare (first seen in the jets' shot over a circuit's grid; a big field starts flying, without it) and the wheels with a tyre
// compound's band; chapman with 100 cars: the start numbers, the cars of the big fields (nring, livorno, hakone), the rock maps of
// world-realizem3.js (k3TT) and the shaders of all this for its 3 lights)
const WARMUP = [['buriram', -1], ['chapman', 99]];   // (the track and the rivals; -1: its own field)
// (Pikes Peak's four textures, made once for both of its roads (world-pikes.js), 9-12 MB: they drive first on their night, before the counts
// start; a kept world is seen there too)
const FIRST = ['pikes', 'pikesg'];
const T = checker(`memory on a phone: ${N} races`);
const srv = await serve();
// (--stress-flush-code: compiled code not running is dropped at every collection. V8 drops it when it likes: in the nightly runs once a round
// (10-20 MB down), here never, so the same commit grew 15 or 30 MB; with it 13-23 MB (22 rounds), and 20 MB kept alive is still caught)
const browser = await launch(['--js-flags=--expose-gc --stress-flush-code', '--enable-precise-memory-info']);
try {
  // (the race short, so the 9 races reach the results in the test's time; the rest the game's defaults for a phone)
  const PHONE = devices['Pixel 7 landscape'];
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', laps: 0 }, PHONE.viewport,
    { seed: 777, touch: true, context: { isMobile: true, deviceScaleFactor: PHONE.deviceScaleFactor, userAgent: PHONE.userAgent, screen: PHONE.screen } });
  // (the geometries on the GPU counted by three.js's own listener, put on each as it is sent and taken off as it is let go. Its counter,
  // info.memory.geometries, goes down twice for one of a group that lets the others go with it (vaoala's farForest: 30 too few after every
  // race there), so it could hide a leak of as many; those sent before this, by the opening page, are not counted: the bound is on the growth)
  await page.evaluate(() => {
    const P = THREE.BufferGeometry.prototype, on = P.addEventListener, off = P.removeEventListener, sent = window.__sent = new Set(), three = (t, f) => t === 'dispose' && String(f).includes('memory.geometries--');
    P.addEventListener = function (t, f) { if (three(t, f)) sent.add(this.id); return on.call(this, t, f); };
    P.removeEventListener = function (t, f) { if (three(t, f)) sent.delete(this.id); return off.call(this, t, f); };
  });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const load = async (id) => {   // a fresh race, paused after a frame with every object on the GPU
    await startTrack(page, id); await simulate(page, 2);
    await page.evaluate(() => {
      const g = window.__game; g.pause();
      Render.setDebug({ allCars: true }); Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true });
      const culled = [], all = new Set(); Render.scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } if (o.isMesh && o.geometry) all.add(o.geometry); });
      // (the hidden ones too, each once in a stand-in that draws nothing: the rivals' loose panels, 12-17 boxes a car, are sent ahead by the
      // game's warmStep, some each frame, so the frames run before the pause decided how many cars' were counted: 276 or 311 on the same track)
      const mat = new THREE.MeshBasicMaterial({ visible: false }), sent = new THREE.Group(); for (const q of all) { const m = new THREE.Mesh(q, mat); m.frustumCulled = false; sent.add(m); }
      Render.scene.add(sent); Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true }); Render.scene.remove(sent); mat.dispose();
      for (const o of culled) o.frustumCulled = true; Render.setDebug({ allCars: false });
    });
  };
  // (a weak link to the world of the race that runs: empty after a garbage collection, unless something still holds that world. The world on the
  // screen is no kept one: a night's race on PROGA itself is counted in its own world, not built again)
  const note = () => page.evaluate(() => { const w = new WeakRef(Render.world.root); (window.__worlds = window.__worlds || []).push([window.__game.race.track.def.id, { deref: () => w.deref() !== Render.world.root && w.deref() }]); });
  const measure = async () => {
    await load(PROGA);
    const r = await page.evaluate(async () => {
      const g = window.__game;
      // (the results of the race before stay in the page until the next ones: a row for each car (100 at nring) and a table of its laps, 270 to
      // 1200 nodes that are the track's own, no growth: emptied before the count)
      for (const q of ['#res-table tbody', '#res-laps']) document.querySelector(q).innerHTML = '';
      for (let i = 0; i < 3; i++) { if (window.gc) window.gc(); await new Promise(r => setTimeout(r, 150)); }
      const inf = Render.info(); g.resume();
      return { geometries: window.__sent.size, textures: inf.memory.textures, programs: inf.programs ? inf.programs.length : 0, heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0,
        kept: window.__worlds.filter(([, w]) => w.deref()).map(([id]) => id) };
    });
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    return Object.assign(r, { listeners: m.JSEventListeners, nodes: m.Nodes });
  };
  // (the menu's tracks read here, not with trackIds: 9 picked of all of them, not a test over every track that PROGE narrows, PO_PROGAH)
  const real = await page.evaluate(async (skip) => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(350);
    const ids = [...new Set([...document.querySelectorAll('[data-track]')].map(e => e.dataset.track))];
    return ids.filter(id => !(Core.TRACKS.find(d => d.id === id) || {}).test && !skip.includes(id));
  }, SKIP);
  // (the list in steps of GAP, then the same from the next track: a night's 9 stand GAP apart in the menu)
  const L = real.length, GAP = Math.ceil(L / N), order = real.map((_, a) => a).sort((a, b) => a % GAP - b % GAP || a - b);
  const pick = Array.from({ length: Math.min(N, L) }, (_, k) => real[order[(NIGHT * (N - 1) + k) % L]]).sort((a, b) => FIRST.includes(b) - FIRST.includes(a));
  console.log(`night ${NIGHT}: ${pick.join(', ')} (again: MEM_NOC=${NIGHT} node tests/browser/memory3.test.mjs)`);
  for (const [id, rivals] of WARMUP) {
    await page.evaluate((n) => { window.__game.S.rivals = n; }, rivals); await load(id); await note(); await page.evaluate(() => { window.__game.S.rivals = -1; window.__game.resume(); });
  }
  const races = [];
  for (let k = 0; k < pick.length; k++) {
    const t0 = Date.now();
    await startTrack(page, pick[k]); await note(); await driveToResults(page, { max: 600 });   // (hakone: 27 km, over 10 minutes of driving)
    // (Zadnji posnetki packs the race's recording between the menu's frames, js/napake.js pzPisi: 100 cars' samples and the file made of them, 25-30 MB, let go once it is stored)
    await page.evaluate(async () => { const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms)); g.onAction('to-title'); await wait(1500); g.onAction('to-track'); await wait(300); await Napake.pz.cakaj(); });
    races.push(await measure());
    console.log(`race ${k + 1} (${pick[k]}, ${Math.round((Date.now() - t0) / 1000)} s): ${JSON.stringify(races[k], (key, v) => typeof v === 'number' ? +v.toFixed(1) : v)}`);
  }
  // (after every race above the test circuit is built, and its own build takes the place of what a module still held of the last world: what a
  // track that builds less leaves there is not seen. So once more from the circuit, with its people's scenes, straight to the lake, built without
  // them (a test track has only the roadside crowd): js/world-ljudje.js OUT, 146 MB of Spa kept there, 1. 1. 2027)
  const BARE = 'jezero';
  await note(); await load(BARE);
  const left = await page.evaluate(async () => { for (let i = 0; i < 3; i++) { if (window.gc) window.gc(); await new Promise(r => setTimeout(r, 150)); } return window.__worlds.filter(([, w]) => w.deref()).map(([id]) => id); });
  T.check(`${N} races on ${N} tracks, each to the results`, races.length === N && new Set(pick).size === N, pick.join(', '));
  T.check('a phone: touch, coarse pointer, its pixel ratio', await page.evaluate(() => matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0 && devicePixelRatio > 2), '');
  // (the event listeners vary with the last track's screen, 147 -> 331 once and down again on the next: the lowest of the last 3 races, which a
  // leak raises; the DOM nodes alike)
  const w = races[0], z = Object.assign({}, races[races.length - 1], { nodes: Math.min(...races.slice(-3).map(r => r.nodes)), listeners: Math.min(...races.slice(-3).map(r => r.listeners)) }), what = { geometries: 'GPU geometries', textures: 'textures', programs: 'shader programs', heapMB: 'JavaScript memory (MB)', listeners: 'event listeners', nodes: 'DOM nodes' };
  for (const k in MORE) T.check(`${what[k]} do not grow after the 1st race (more than ${MORE[k]})`, z[k] <= w[k] + MORE[k], `${+w[k].toFixed(1)} -> ${+z[k].toFixed(1)}`);
  const steps = races.slice(1).map((r, k) => r.heapMB - races[k].heapMB), lim = (k) => k < 2 ? WARM : STEP, over = steps.map((d, k) => d - lim(k)), at = over.indexOf(Math.max(...over)) + 1, big = steps[at - 1];
  T.check(`no race adds more than ${STEP} MB of JavaScript memory (${WARM} MB for the 2nd and 3rd; a world kept alive after its race)`, over[at - 1] <= 0, `most ${+big.toFixed(1)} MB, race ${at + 1} (${pick[at]})`);
  const kept = [...new Set(races.flatMap(r => r.kept))];   // (what a module's variable still holds after its track is left: docs/realizem.md, 10)
  T.check('no track keeps its world after the race (nor one of the warm-up)', !kept.length, kept.join(', '));
  T.check(`a track without people's scenes (${BARE}) lets the last one's world go`, !left.length && await page.evaluate(() => !(Render.world.dyn && Render.world.dyn.people)), left.join(', '));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
