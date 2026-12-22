// Hot lap (js/zabava/hot.js) and the career: a run alone pays no prize and counts as no race or win (its km for the class goals do);
// a career's TRUCK DEPOT race with Hot lap chosen in the menu is still the race against rivals. The two on two pages at once.
//   node tests/browser/hot-kariera.test.mjs
import { serve, launch, openGame, startTrack, driveToResults, checker } from './lib.mjs';

const T = checker('hot-kariera');
const srv = await serve();
const browser = await launch();
const open = async () => {   // the game with Hot lap chosen, the career just started
  const o = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'aguascalientes', car: 0, intro: 2, quali: 0, mode: 'hot' }, { width: 390, height: 844 });
  await o.page.evaluate(() => { const g = window.__game; g.onAction('to-career'); g.onAction('career-toggle'); g.onAction('to-title'); });
  return o;
};
const depot = async () => {
  const { page, errors } = await open();
  const go = await page.evaluate(() => window.__game.kariera().mesta.start('td-1-aguascalientes'));
  await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.track.def.id === 'aguascalientes'); }, null, { timeout: 90000 });
  const d = await page.evaluate(() => { const g = window.__game; return { zb: g.race.zbMode || null, cars: g.race.cars.length, mode: g.S.mode }; });
  T.check('a depot race with Hot lap chosen: the race against rivals, not Hot lap', go === true && d.mode === 'hot' && d.zb !== 'hot' && d.cars > 1, JSON.stringify({ go, d }));
  await page.close(); return errors;
};
const alone = async () => {
  const { page, errors } = await open();
  await startTrack(page, 'aguascalientes');
  const h = await page.evaluate(() => { const g = window.__game; return { zb: g.race.zbMode || null, cars: g.race.cars.length, on: g.career.on, money: g.career.money }; });
  T.check('Hot lap in the career: alone', h.zb === 'hot' && h.cars === 1 && h.on, JSON.stringify(h));
  await driveToResults(page);
  const r = await page.evaluate(() => { const c = window.__game.career; return { sub: document.getElementById('res-sub').textContent, money: c.money, races: c.races, wins: c.wins }; });
  T.check('after it: no prize, no race, no win', r.money === h.money && r.races === 0 && r.wins === 0 && !/Nagrada|zmaga/i.test(r.sub), JSON.stringify(r));
  await page.close(); return errors;
};
try {
  const errors = (await Promise.all([depot(), alone()])).flat();
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
