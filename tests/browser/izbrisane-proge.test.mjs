// The saves of a game from before the 36 tracks to be deleted (Core.IZBRIS, 29. 12. 2026), in a real page:
//   1. a championship in the middle, with rounds on those tracks: kept with its car, difficulty and rivals, the rounds left in the new cup's order,
//      the next round the first track not driven yet, and it starts (the menu's cups, one of the career's path)
//   2. a championship with a round on a track that never was in the cup: still refused (the loader's check as before)
//   3. a career with the best places of the seven events whose track was replaced: their stars counted at the new events; the money, the cars, the
//      open stage, a cup's title and the track records as they were
//   4. the missions: the 14 on the tracks that stay listed, one on a track to be deleted not started (its record kept)
// (the pure functions: tests/kariera-pot.test.js)
// Run: node tests/browser/izbrisane-proge.test.mjs
// @run 60 s
// @run with ^js\/(kariera|game|core)\.js$
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('izbrisane-proge');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, car: 0 }, { width: 390, height: 844 }, { misijeIgre: true });
  const load = async (champ, career) => {
    await page.evaluate(([c, k]) => { for (const [key, v] of [['tdgp-champ', c], ['tdgp-career', k]]) if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); }, [champ, career]);
    await page.reload(); await page.waitForFunction(() => !!(window.__game && window.__game.screen === 'title'), null, { timeout: 120000 });
  };
  const keys = await page.evaluate(() => Core.champKeys(19));
  const rounds = (ids) => ids.map((track, i) => ({ track, order: keys.slice(i).concat(keys.slice(0, i)), rain: 0 }));
  // the championship as the game has it, and the track of the round it starts next
  const next = async () => {
    const c = await page.evaluate(() => { const c = window.__game.champ; return c && { id: c.id, diff: c.diff, car: c.car, n: c.n, rounds: c.rounds.map(r => r.track), first: c.rounds.map(r => r.order[0]) }; });
    if (!c) return { c, track: null };
    await page.evaluate(async () => { const g = window.__game; g.onAction('to-champ'); await new Promise(r => setTimeout(r, 300)); g.onAction('champ-go'); });
    await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.champ); }, null, { timeout: 120000 });
    return { c, track: await page.evaluate(() => window.__game.race.track.def.id) };
  };
  // (rally: the car the game chooses for the settings above; a career's championship only starts with a bought one)
  for (const [name, id, driven, keep, then, career] of [
    ['Kratke proge after gozd, toskana and grom', 'superstars', ['gozd', 'toskana', 'grom'], [], 'pembrey', null],
    ['Domači pokal after jezero and gora', 'domaci', ['jezero', 'gora'], [], 'sosnova', null],
    ['Domači pokal of the new tracks after sosnova', 'domaci', ['sosnova'], ['sosnova'], 'kildare', null],
    ['the career\'s s4-dolge after giza and caracoles', 's4-dolge', ['giza', 'caracoles'], ['caracoles'], 'livorno', { v: 2, on: true, money: 5000, cars: ['levs', 'rally'], pot: { stopnja: 4 } }],
  ]) {
    await load({ v: 1, id, diff: 1, car: 'levs', n: 19, rounds: rounds(driven) }, career);
    const r = await next();
    T.check(name + ': the championship goes on with ' + then + ', its other rounds as driven',
      !!r.c && r.c.id === id && r.c.diff === 1 && r.c.car === 'levs' && r.c.n === 19 && r.c.rounds.join() === keep.join() && r.c.first.join() === keep.map(t => keys[driven.indexOf(t)]).join() && r.track === then, JSON.stringify(r));
  }
  // 2. a wrong round is no deleted one
  await load({ v: 1, id: 'superstars', diff: 1, car: 'levs', n: 19, rounds: rounds(['spa']) }, null);
  T.check('a round on a track of the game that is not in the cup: no championship, as before', await page.evaluate(() => window.__game.champ === null));

  // 3. the career's stars, and all else of the save
  const pokali = { 'e4-dvoboj-giza': 1, 'e4-kronometer-caracoles': 2, 'e5-dirka-koror': 1, 'e5-dvoboj-killar': 1, 'e5-kronometer-rastro': 3, 'e5-dirka-izoard': 2, 'e5-kronometer-kotor': 1 };
  await page.evaluate(() => {
    const r = JSON.parse(localStorage.getItem('tdgp-records') || '{}');
    r.champ = Object.assign(r.champ || {}, { domaci: { best: 1 }, superstars: { best: 2 } }); localStorage.setItem('tdgp-records', JSON.stringify(r));
    localStorage.setItem('rra-misije', JSON.stringify({ '17': { runs: 2, stars: 3, best: 61.5 } }));
  });
  await load(null, { v: 2, on: true, money: 5000, cars: ['levs', 'rally'], pot: { stopnja: 4, pokali } });
  const s = await page.evaluate(() => { const v = window.__game.kariera(), c = window.__game.career, r = JSON.parse(localStorage.getItem('tdgp-records') || '{}');
    return { z: v && v.atlas && v.atlas.zvezdice, money: c && c.money, cars: c && c.cars.join(), stopnja: c && c.pot && c.pot.stopnja, pokali: c && c.pot && c.pot.pokali, champ: r.champ }; });
  T.check('the old career\'s 17 stars of the replaced events (3 + 2 + 3 + 3 + 1 + 2 + 3) counted; the money, the cars, the open stage and the old places as they were',
    s.z === 17 && s.money === 5000 && s.cars === 'levs,rally' && s.stopnja === 4 && Object.keys(pokali).every(k => s.pokali[k] === pokali[k]), JSON.stringify(s));
  T.check('the titles of the replaced cups kept', s.champ && s.champ.domaci && s.champ.domaci.best === 1 && s.champ.superstars && s.champ.superstars.best === 2, JSON.stringify(s.champ));

  // 4. the missions
  const m = await page.evaluate(() => { Missions.openList(); const L = [...document.querySelectorAll('#mis-list .mis-c:not(.test)')].map(b => b.dataset.id); Missions.closeList();
    return { L, izbris: L.filter(id => Core.TRACKS.find(t => t.id === Missions.byId(id).track).izbris), start: Missions.start('17'), rec: JSON.parse(localStorage.getItem('rra-misije') || '{}')['17'] }; });
  T.check('the missions: the 14 on the tracks that stay listed, one on a track to be deleted not started, its record kept', m.L.length === 14 && !m.izbris.length && m.start === false && m.rec && m.rec.stars === 3, JSON.stringify(m));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
