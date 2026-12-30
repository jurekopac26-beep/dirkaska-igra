// The driving physics changed in the pause menu (Nastavitve → Fizika vožnje: "Fizika velja od naslednje dirke"): the race under way keeps
// the physics it started with, so its record and its ghost belong to that physics too (records.tracks 'jezero@cs', js/game.js recKey), and
// the next race on the track goes to the new one's ('jezero@nova').
//   node tests/browser/fizika-rekord.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the physics changed during a race: whose record');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'retro', shadows: 0, track: 'jezero', length: 'short', phys: 'cs' }, { width: 844, height: 390 });
  const clickSet = (v) => page.evaluate((v) => { const g = window.__game; g.pause(); g.onAction('to-settings'); const b = document.querySelector('#s-settings .seg[data-set="phys"] [data-v="' + v + '"]'); b.click(); g.onAction('settings-done');
    return { screen: g.screen, set: b.classList.contains('sel') || b.classList.contains('on'), race: g.race.player.phys }; }, v);
  const drive = () => page.evaluate(() => { const g = window.__game; for (let i = 0; i < 900 && g.phase !== 'done'; i++) g.sim(1, true);
    const R = JSON.parse(localStorage.getItem('tdgp-records') || '{}').tracks || {}, out = { phase: g.phase, best: Math.min(...g.race.player.lapTimes), race: g.race.player.phys, ghosts: Object.keys(localStorage).filter(k => k.startsWith('tdgp-ghost-')).sort() };
    for (const k of ['jezero@cs', 'jezero@nova']) out[k] = R[k] && R[k].bestLap || 0; return out; });

  await startTrack(page, 'jezero');
  await page.evaluate(() => window.__game.sim(12, true));
  const c = await clickSet('nova'), a = await drive();
  T.check('Klasična race, Nova chosen in its pause menu: the race stays in Klasična', c.screen === 'pause' && c.race === 'cs' && a.race === 'cs' && a.phase === 'done', JSON.stringify([c, a]));
  T.check('… and its best lap and ghost are kept for Klasična, nothing for Nova', Math.abs(a['jezero@cs'] - a.best) < 0.01 && !a['jezero@nova'] && a.ghosts.join() === 'tdgp-ghost-jezero@cs', JSON.stringify(a));

  await startTrack(page, 'jezero');
  const b = await drive();
  T.check('the next race: Nova, its best lap under Nova, Klasična\'s left alone', b.race === 'nova' && Math.abs(b['jezero@nova'] - b.best) < 0.01 && b['jezero@cs'] === a['jezero@cs'], JSON.stringify(b));

  T.check('no errors on the page', !errors.length, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
