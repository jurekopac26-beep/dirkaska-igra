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
  if (s0.state !== 'running') T.check('sound running in this browser (skipped: no audio here)', true, JSON.stringify(s0));
  else {
    await page.evaluate(() => Sfx.audio().suspend()); await until('running', 12000);
    const s1 = await st();
    T.check('suspended in the race, shown, no tap: running again within a few seconds', s1.state === 'running' && s1.phase !== 'none', JSON.stringify(s1));
    await page.evaluate(() => { window.__game.pause(); return Sfx.audio().suspend(); }); await wait(2000);
    const s2 = await st();
    T.check('the race paused: the context left suspended', s2.state === 'suspended', JSON.stringify(s2));
    await page.evaluate(() => window.__game.resume()); await until('running', 12000);
    const s3 = await st();
    T.check('the race on again: the sound running', s3.state === 'running', JSON.stringify(s3));
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
