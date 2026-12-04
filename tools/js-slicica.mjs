// JavaScript time per frame of a track, split and profiled: the same set-up as tests/browser/perf.test.mjs (844 x 390, normal quality,
// NIZKA, shadows, the chase camera and its shake, Math.random seeded, six places round the lap), and at each place 30 physics steps and
// 30 render-side updates (the scene hidden, as perf.test.mjs times them), each timed by itself, with Chrome's sampling profiler running.
// Prints physics+AI and render ms per frame (their sum is perf.test.mjs's jsMs) and the functions with the most self time, by file:line.
//   node tools/js-slicica.mjs hakone nring livorno        (several tracks in one browser)
//   node tools/js-slicica.mjs hakone --n 40 --krog 3       (40 lines; the 30+30 steps measured 3 times at each place, the lowest counts)
import { serve, launch, openGame, startTrack } from '../tests/browser/lib.mjs';

const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const nMax = +(flag('--n') || 25), krog = +(flag('--krog') || 1), ids = args;
if (!ids.length) { console.log('usage: node tools/js-slicica.mjs <id> [<id> ...] [--n 25] [--krog 1]'); process.exit(2); }
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, camShake: 1, camLand: 1, camKerb: 1, camMis: 1, crV: 4 }, { width: 844, height: 390 }, { seed: 12345 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
  for (const id of ids) {
    await startTrack(page, id);
    await page.evaluate(async () => {
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
      const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.onAction('restart'); g.pause();
      g.race.lch = null; for (const c of g.race.cars) c.lch = null;
      g.race.player.kt = null;
      window.__js = { phys: 0, rend: 0 };
    });
    const prof = { phys: [], rend: [] };
    for (let k = 0; k < 6; k++) {
      await page.evaluate(() => {   // to the next place, the camera settled (not timed)
        const g = window.__game, P = g.race.player;
        const dt = Math.min(30, g.race.track.len / 45 / 6); for (let i = 0; i < dt; i++) g.sim(1, true);
        Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});
        Render.frame(1 / 60, 1, P, g.S.camera, {});
      });
      await cdp.send('Profiler.start');
      await page.evaluate(() => { const g = window.__game, t0 = performance.now(); for (let i = 0; i < 30; i++) g.sim(1 / 60, true); __js.phys += performance.now() - t0; });
      prof.phys.push((await cdp.send('Profiler.stop')).profile);
      await cdp.send('Profiler.start');
      await page.evaluate((krog) => {
        const g = window.__game; let best = 1e9;
        for (let j = 0; j < krog; j++) { Render.scene.visible = false; const t0 = performance.now(); for (let i = 0; i < 30; i++) Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); best = Math.min(best, performance.now() - t0); Render.scene.visible = true; }
        __js.rend += best;
      }, krog);
      prof.rend.push((await cdp.send('Profiler.stop')).profile);
    }
    const t = await page.evaluate(() => __js);
    const res = { phys: +(t.phys / 180).toFixed(2), rend: +(t.rend / 180).toFixed(2), js: +((t.phys + t.rend) / 180).toFixed(2) };
    console.log(`\n${id}: physics+AI ${res.phys} ms/frame, render ${res.rend} ms/frame, together ${res.js} (perf.test.mjs's jsMs)`);
    for (const part of ['phys', 'rend']) {
    // self time per function (file:line), from the samples
    const self = new Map(); let tot = 0;
    for (const profile of prof[part]) {
      const byId = new Map(profile.nodes.map(n => [n.id, n]));
      for (const s of profile.samples) {
        const f = byId.get(s).callFrame;
        if (f.functionName === '(program)' || f.functionName === '(idle)') continue;   // (the profiler's waits between the steps, not the game's)
        tot++;
        const key = `${f.functionName || '(anon)'} ${(f.url || '').split('/').pop()}:${f.lineNumber + 1}`;
        self.set(key, (self.get(key) || 0) + 1);
      }
    }
    console.log(`  ${part === 'phys' ? 'physics+AI' : 'render'}:`);
    for (const [k, h] of [...self].sort((a, b) => b[1] - a[1]).slice(0, nMax)) console.log(`  ${(100 * h / tot).toFixed(1).padStart(5)} %  ${k}`);
    }
  }
  if (errors.length) console.log('page errors: ' + errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
