// The saves of a game from before the 36 tracks were deleted (25. 12. 2026), in a real page:
//   1. a championship in the middle, with rounds on deleted tracks: kept, its deleted rounds gone, the next round the first remaining track
//      not driven yet, and it starts (a cup of the menu, a cup of the career's path, one whose driven rounds are all deleted)
//   2. a championship with a round on a track that never was in the cup: still refused (the loader's check as before)
//   3. a career with the best places of the four events whose track was replaced: their stars counted at the new events, the money as it was
// (the pure functions: tests/kariera-pot.test.js)
// Run: node tests/browser/izbrisane-proge.test.mjs
// @run 60 s
// @run with ^js\/(kariera|game|core)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('izbrisane-proge');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 390, height: 844 });
  const load = async (champ, career) => {
    await page.evaluate(([c, k]) => { for (const [key, v] of [['tdgp-champ', c], ['tdgp-career', k]]) if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); }, [champ, career]);
    await page.reload(); await page.waitForFunction(() => !!(window.__game && window.__game.screen === 'title'), null, { timeout: 120000 });
  };
  const keys = await page.evaluate(() => Core.champKeys(19));
  const rounds = (ids) => ids.map((track, i) => ({ track, order: keys.slice(i).concat(keys.slice(0, i)), rain: 0 }));
  // the championship as the game has it, and the track of the round it starts next
  const next = async () => {
    const c = await page.evaluate(() => { const c = window.__game.champ; return c && { id: c.id, rounds: c.rounds.map(r => r.track), first: c.rounds.map(r => r.order[0]) }; });
    if (!c) return { c, track: null };
    await page.evaluate(async () => { const g = window.__game; g.onAction('to-champ'); await new Promise(r => setTimeout(r, 300)); g.onAction('champ-go'); });
    await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.champ); }, null, { timeout: 120000 });
    return { c, track: await page.evaluate(() => window.__game.race.track.def.id) };
  };
  // (rally: the car the game chooses for the settings above; a career's championship only starts with a bought one)
  for (const [name, id, driven, keep, then, career] of [
    ['Superstars after gozd, toskana and grom', 'superstars', ['gozd', 'toskana', 'grom'], ['toskana'], 'monaco', null],
    ['Domači pokal after jezero and gora', 'domaci', ['jezero', 'gora'], ['jezero'], 'toskana', null],
    ['Superstars after gozd alone', 'superstars', ['gozd'], [], 'toskana', null],
    ['the career\'s s4-dolge after giza and caracoles', 's4-dolge', ['giza', 'caracoles'], ['caracoles'], 'livorno', { v: 2, on: true, money: 5000, cars: ['levs', 'rally'], pot: { stopnja: 4 } }],
  ]) {
    await load({ v: 1, id, diff: 1, car: 'levs', n: 19, rounds: rounds(driven) }, career);
    const r = await next();
    T.check(name + ': the championship goes on with ' + then + ', its other rounds as driven',
      !!r.c && r.c.id === id && r.c.rounds.join() === keep.join() && r.c.first.join() === keep.map(t => keys[driven.indexOf(t)]).join() && r.track === then, JSON.stringify(r));
  }
  // 2. a wrong round is no deleted one
  await load({ v: 1, id: 'superstars', diff: 1, car: 'levs', n: 19, rounds: rounds(['jezero']) }, null);
  T.check('a round on a track of the game that is not in the cup: no championship, as before', await page.evaluate(() => window.__game.champ === null));

  // 3. the career's stars
  const pokali = { 'e4-dvoboj-giza': 1, 'e4-kronometer-caracoles': 2, 'e5-dirka-koror': 1, 'e5-dvoboj-killar': 1 };
  await load(null, { v: 2, on: true, money: 5000, cars: ['levs'], pot: { stopnja: 3, pokali } });
  const s = await page.evaluate(() => { const v = window.__game.kariera(), c = window.__game.career; return { z: v && v.atlas && v.atlas.zvezdice, money: c && c.money, pokali: c && c.pot && c.pot.pokali }; });
  T.check('the old career\'s 11 stars of the replaced events (3 + 2 + 3 + 3) counted, the money as it was', s.z === 11 && s.money === 5000, JSON.stringify(s));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
