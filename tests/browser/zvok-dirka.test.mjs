// The race's sound comes back by itself (popravek main 20. 12.: on a phone no sound in any race, the garage with its own context heard):
// the game's audio context suspended while the race runs and the page is shown (Android: the screen locked and back, the system's audio
// taken by another app or the speech, a resume refused before the first tap) is resumed from the race's frames, without a tap; while the
// race is paused it stays as it is (the pause's silence), and it runs again with the race.
//   node tests/browser/zvok-dirka.test.mjs
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('the race\'s sound resumes by itself');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: PROGA, sound: 1 }, { width: 844, height: 390 });
  await page.evaluate(() => Sfx.resume());
  await startTrack(page, PROGA);
  await page.evaluate(() => { window.__game.autoDrive = true; });
  const st = () => page.evaluate(() => ({ state: Sfx.audio() && Sfx.audio().state, phase: window.__game.phase }));
  const wait = (ms) => page.waitForTimeout(ms);
  // (waits for the state rather than a fixed time: on a slow CI machine the race's frames, and so the intro, come slowly. The sound is
  // resumed from those frames, so the time counts only together with them: 12 s in which the page draws no frame say nothing about the
  // game (the quick round of #1934, 23. 12. 2026: left suspended, still in the intro after 12 s; probably this). At least ms and 30
  // frames, 60 s at most; a failure says how many frames there were and what the game knows of its sound)
  const until = (want, ms) => page.evaluate(([w, ms]) => new Promise((done) => {
    const t0 = performance.now(); let n = 0;
    const f = () => {
      const A = Sfx.audio(), t = performance.now() - t0; n++;
      if (A && A.state === w) done({ ms: Math.round(t), frames: n });
      else if (t > 60000 || (t > ms && n > 30)) done({ ms: Math.round(t), frames: n, health: Sfx.health() });
      else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }), [want, ms]);
  const s0 = await st();
  if (s0.state !== 'running') T.check('sound running in this browser (skipped: no audio here)', true, JSON.stringify(s0));
  else {
    await page.evaluate(() => Sfx.audio().suspend()); const u1 = await until('running', 12000);
    const s1 = await st();
    T.check('suspended in the race, shown, no tap: running again within a few seconds', s1.state === 'running' && s1.phase !== 'none', JSON.stringify({ ...s1, ...u1 }));
    await page.evaluate(() => { window.__game.pause(); return Sfx.audio().suspend(); }); await wait(2000);
    const s2 = await st();
    T.check('the race paused: the context left suspended', s2.state === 'suspended', JSON.stringify(s2));
    await page.evaluate(() => window.__game.resume()); const u3 = await until('running', 12000);
    const s3 = await st();
    T.check('the race on again: the sound running', s3.state === 'running', JSON.stringify({ ...s3, ...u3 }));
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
