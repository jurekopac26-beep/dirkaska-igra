// The racing line helper in a race (the setting Nastavitve · Idealna linija): the ribbon ahead of the car, green, yellow, red with the
// braking points; off again: none. (The driving school's own drives: sola*.test.mjs.)
//   node tests/browser/school.test.mjs
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('racing line helper');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, line: 0, autoGas: 0 }, { width: 390, height: 844 });
  // the helper's line over a run: the most of each colour seen in a frame, the braking points (a second at a time, a frame after each)
  const lineRun = (sec) => page.evaluate(async (sec) => { const g = window.__game, o = { green: 0, yellow: 0, red: 0, brakes: 0, frames: 0 };
    g.pause();   // (paused, the frames still draw the line; the race runs only in the simulated seconds, on the autopilot)
    for (let k = 0; k < sec && g.phase !== 'done'; k++) { g.sim(1, true); if (g.phase === 'done') break; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const L = Render.show.line;
      if (L) { o.frames++; for (const c of ['green', 'yellow', 'red', 'brakes']) o[c] = Math.max(o[c], L[c]); } }
    return o; }, sec);

  // on with the setting, off without
  await page.evaluate(() => { window.__game.onAction('to-settings'); document.querySelector('[data-set="line"] button[data-v="1"]').click(); window.__game.onAction('settings-done'); });
  await startTrack(page, PROGA);
  const r1 = await lineRun(25);
  await page.evaluate(() => { window.__game.onAction('to-title'); window.__game.onAction('to-settings'); document.querySelector('[data-set="line"] button[data-v="0"]').click(); window.__game.onAction('settings-done'); });
  await startTrack(page, PROGA);
  const r0 = await page.evaluate(async () => { const g = window.__game; g.pause(); g.sim(4, true); g.resume(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return Render.show.line; });
  T.check('the helper in a race (Nastavitve · Idealna linija): the line ahead of the car (green, yellow, red, braking points); switched off: none', r1.frames > 10 && r1.green > 5 && r1.red > 5 && r1.brakes >= 1 && r0 === null, JSON.stringify({ r1, r0 }));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
