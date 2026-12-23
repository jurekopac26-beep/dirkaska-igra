// The race's sound comes back by itself (popravek main 20. 12.: on a phone no sound in any race, the garage with its own context heard):
// the game's audio context suspended while the race runs and the page is shown (Android: the screen locked and back, the system's audio
// taken by another app or the speech, a resume refused before the first tap) is resumed from the race's frames, without a tap; while the
// race is paused it stays as it is (the pause's silence), and it runs again with the race.
//   node tests/browser/zvok-dirka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the race\'s sound resumes by itself');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: 'jezero', sound: 1 }, { width: 844, height: 390 });
  await page.evaluate(() => Sfx.resume());
  await startTrack(page, 'jezero');
  await page.evaluate(() => { window.__game.autoDrive = true; });
  const st = () => page.evaluate(() => ({ state: Sfx.audio() && Sfx.audio().state, phase: window.__game.phase }));
  const wait = (ms) => page.waitForTimeout(ms);
  // (waits for the state rather than a fixed time: on a slow CI machine the race's frames, and so the intro, come slowly)
  const until = (want, ms) => page.waitForFunction((w) => Sfx.audio() && Sfx.audio().state === w, want, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const s0 = await st();
  // (what the page did while the test waited, told with a failure: 23. 12. 2026 the first check failed once on GitHub, alone on the machine,
  // {"state":"suspended","phase":"intro"} after 12 s, and ~250 runs and cycles under load on a session's machine never showed it again. So the
  // next failure says which it was: no frames (raf), frames without the race's sound step (upd; gap: the longest wait between two, ms), the
  // page hidden or the race paused, or the step run and the context still refusing (Sfx.health: why, err, rebuilt, rate; ctx: another one))
  await page.evaluate(() => {
    const D = window.__zd = { raf: 0, upd: 0, gap: 0, t: 0, ctx: Sfx.audio() }, u = Sfx.update;
    const f = () => { D.raf++; requestAnimationFrame(f); }; requestAnimationFrame(f);
    Sfx.update = function () { const t = performance.now(); if (D.t) D.gap = Math.max(D.gap, Math.round(t - D.t)); D.t = t; D.upd++; return u.apply(this, arguments); };
  });
  const told = () => page.evaluate(() => { const D = window.__zd, g = window.__game; return JSON.stringify({ raf: D.raf, upd: D.upd, gap: D.gap, hidden: document.hidden, paused: g.paused, screen: g.screen, ctx: Sfx.audio() === D.ctx ? 'same' : 'another', health: Sfx.health() }); }).catch((e) => String(e));
  if (s0.state !== 'running') T.check('sound running in this browser (skipped: no audio here)', true, JSON.stringify(s0));
  else {
    await page.evaluate(() => Sfx.audio().suspend()); await until('running', 12000);
    const s1 = await st();
    T.check('suspended in the race, shown, no tap: running again within a few seconds', s1.state === 'running' && s1.phase !== 'none', JSON.stringify(s1) + (s1.state === 'running' ? '' : ' ' + await told()));
    await page.evaluate(() => { window.__game.pause(); return Sfx.audio().suspend(); }); await wait(2000);
    const s2 = await st();
    T.check('the race paused: the context left suspended', s2.state === 'suspended', JSON.stringify(s2));
    await page.evaluate(() => window.__game.resume()); await until('running', 12000);
    const s3 = await st();
    T.check('the race on again: the sound running', s3.state === 'running', JSON.stringify(s3) + (s3.state === 'running' ? '' : ' ' + await told()));
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
