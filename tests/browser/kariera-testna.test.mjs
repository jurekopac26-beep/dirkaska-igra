// The TEST career (js/game.js careerTest, »Kariera · 0 % · nadaljuj«; 23. 12.): the real and the test career never share a cup, coins or titles.
// A real cup going on stays as it was; a cup won in the test career pays only the test one, also over a reload; the garage in the page
// shows and spends the open career's coins
// Run: node tests/browser/kariera-testna.test.mjs
// @run 180 s
// @run with ^js\/(game|garage|menu|kariera)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('kariera-testna');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  const get = (k) => page.evaluate((k) => localStorage.getItem(k), k), obj = async (k) => JSON.parse(await get(k) || 'null');
  const race = (id) => page.waitForFunction((t) => { const g = window.__game; return g.race && g.race.champ && g.race.track.def.id === t; }, id, { timeout: 40000 });
  const finish = async () => {   // (the player first over the line: the round written)
    await page.evaluate(() => { const R = __game.race; R.player.finished = true; R.player.finishTime = R.time || 60; R.finishOrder.push(R.player); document.querySelector('[data-act="restart"]').click(); });
    await page.waitForFunction(() => __game.screen === 'champ', null, { timeout: 15000 });
  };
  const won = () => page.evaluate(() => JSON.stringify([(JSON.parse(localStorage.getItem('tdgp-records') || '{}')).champ || {}, (JSON.parse(localStorage.getItem('tdgp-stats') || '{}')).titles || 0]));
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 5300, cars: ['levs', 'kaze'], upg: {}, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: Array(12).fill(100) } })));
  await page.reload(); await ready();
  const [cup, cupT] = await page.evaluate(() => ['k-asia', 'k-america'].map(id => __game.kariera().krog.dogodki.find(e => e.id === id).tracks));

  // a real cup, its first round driven
  await page.evaluate(() => __game.karieraStart('k-asia', 1, ['kaze', 'levs'])); await race(cup[0]); await finish();
  const real = await get('tdgp-career'), realCup = await get('tdgp-champ'), titles = await won();
  T.check('a real cup going on (one round driven)', JSON.parse(realCup).id === 'k-asia' && JSON.parse(realCup).rounds.length === 1, realCup.slice(0, 200));
  await page.reload(); await ready();

  // the test career: its own coins, no cup of the real one in it
  const t0 = await page.evaluate(() => { const ok = __game.karieraTest(); return { ok, test: __game.karieraTestna, money: __game.kariera().money }; });
  T.check('the test career opens with its own coins', t0.ok && t0.test && t0.money !== 5300, JSON.stringify(t0));
  const gar = await page.evaluate(async () => {
    const f = document.createElement('iframe'); f.src = 'garaza.html?vgrajena=1&lahka=1'; f.style.cssText = 'position:fixed;left:0;top:0;width:412px;height:700px;'; document.body.appendChild(f);
    const until = async (fn) => { for (let i = 0; i < 900; i++) { try { const v = fn(); if (v) return v; } catch (_) { /* not there yet */ } await new Promise(r => setTimeout(r, 100)); } return null; };
    // (opened once the frame is loaded, as the game does, __garageLoaded: its boot() on DOMContentLoaded hides the garage again, so one opened
    // between garage.js and that event may stay hidden for good; docs/nestabilni-testi.md 48)
    await until(() => f.contentWindow.__garageEmbed && f.contentDocument.readyState === 'complete'); f.contentWindow.__garageEmbed.open({ car: 'levs' });
    const G = await until(() => f.contentWindow.__garage && f.contentWindow.__garageEmbed.shown && f.contentWindow.__garage); if (!G) { f.remove(); return null; }
    await new Promise(r => setTimeout(r, 300)); const shown = G.S.money; G.S.money -= 100; f.contentWindow.__garageEmbed.back();
    await new Promise(r => setTimeout(r, 300)); f.remove(); return { shown };
  });
  const gT = await obj('tdgp-career-test'), gR = await obj('tdgp-career');
  T.check('the garage in the page: the test career\'s coins shown and spent, the real one\'s untouched', !!gar && gar.shown === t0.money && gT.money === t0.money - 100 && gR.money === 5300, JSON.stringify({ gar, test: gT.money, real: gR.money }));

  // a cup in the test career, one round driven, then won to its end: under its own key, paid there only
  await page.evaluate(() => __game.karieraStart('k-america', 1, ['levs'])); await race(cupT[0]); await finish();
  T.check('a cup of the test career: under its own key, the real one as it was', (await obj('tdgp-champ-test') || {}).id === 'k-america' && await get('tdgp-champ') === realCup, (await get('tdgp-champ') || '').slice(0, 200));
  for (let i = 1; i < cupT.length; i++) { await page.evaluate(() => __game.karieraStart('k-america')); await race(cupT[i]); await finish(); }
  const eT = await obj('tdgp-career-test') || {}, eR = await obj('tdgp-career');
  T.check('a cup won in the test career: paid into the test one', eT.earned > 0 && !!eT.pot && !!eT.pot.pokali['k-america'], JSON.stringify({ earned: eT.earned, pokali: eT.pot && eT.pot.pokali }));
  const titles2 = await won();
  T.check('the real career: the same coins, cups and going-on cup, no title', eR.money === 5300 && eR.earned === 0 && JSON.stringify(eR.pot) === JSON.stringify(JSON.parse(real).pot) && await get('tdgp-champ') === realCup && titles2 === titles, JSON.stringify({ money: eR.money, earned: eR.earned, pokali: eR.pot.pokali, titles, titles2 }).slice(0, 500));

  // over a reload the real career is back: its own cup goes on, nothing of the test one's is paid
  await page.reload(); await ready();
  const back = await page.evaluate(() => ({ test: __game.karieraTestna, money: __game.kariera().money }));
  T.check('after a reload the real career, its own coins and its own cup', !back.test && back.money === 5300 && await get('tdgp-champ') === realCup, JSON.stringify(back) + (await get('tdgp-champ') || '').slice(0, 200));
  await page.evaluate(() => __game.karieraStart('k-asia'));   // (NADALJUJ)
  T.check('NADALJUJ in the real career: the second round of its cup', await race(cup[1]).then(() => true, () => false), await page.evaluate(() => __game.race && __game.race.track.def.id));
  T.check('no errors', !errors.length, errors.join(' | ').slice(0, 400));
} finally { await browser.close(); srv.close(); }
T.done();
