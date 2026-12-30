// Sever v snegu (docs/dez-sneg.md, »Privzeta zima na severu«; js/game.js seaSync): on the four tracks of the north (defSeason: 'winter':
// Harju, Silkeborg, Kågeröd, Koli) winter is the season until the player picks another one there; the pick is kept for that track alone
// (S.seaN), the season picked on any other track (S.seaOwn) stays theirs. Winter is the look (Render: the season of the atmosphere) and
// the grip (Race.cold.gk below 1). The tests' own default (tdgp-nosever) switches this off: here openGame(…, { sever: true }).
//   node tests/browser/sever.test.mjs
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('winter by default in the north');
const srv = await serve();
const browser = await launch();
const NORTH = ['harju', 'silkeborg', 'kagerod', 'koli'];
const state = (page) => page.evaluate(() => { const g = window.__game, r = g.race; return { season: g.S.season, own: g.S.seaOwn, n: Object.assign({}, g.S.seaN),
  winter: r ? !!r.opts.winter : null, gk: r ? r.cold.gk : null, id: r ? r.track.def.id : null,
  sel: (document.querySelector('[data-set="season"] button.sel') || { dataset: {} }).dataset.v || null }; });
const pick = (page, v) => page.evaluate(async (v) => { document.querySelector(`[data-set="season"] [data-v="${v}"]`).click(); await new Promise(r => setTimeout(r, 200)); }, v);
const card = (page, id) => page.evaluate(async (id) => { const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
  g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(250); document.querySelector(`[data-track="${id}"]`).click(); await wait(250); }, id);
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { track: PROGA }, undefined, { sever: true });
  let s = await state(page);
  T.check('The test circuit: summer, as picked', s.season === 'summer' && s.own === 'summer', JSON.stringify(s));
  for (const id of NORTH) {
    await startTrack(page, id); s = await state(page);
    T.check(`${id}: winter without a pick, the look's season and the grip (gk ${s.gk})`, s.id === id && s.season === 'winter' && s.winter === true && s.gk < 1 && s.own === 'summer', JSON.stringify(s));
  }
  await startTrack(page, PROGA); s = await state(page);
  T.check('The test circuit after the north: summer again, the grip whole', s.season === 'summer' && s.winter === false && s.gk === 1, JSON.stringify(s));
  // the player's pick of summer on Kågeröd: kept for Kågeröd alone
  await card(page, 'kagerod'); s = await state(page);
  T.check('Kågeröd\'s card: the menu shows winter', s.season === 'winter' && (s.sel == null || s.sel === 'winter'), JSON.stringify(s));
  await pick(page, 'summer');
  await startTrack(page, 'kagerod'); s = await state(page);
  T.check('Kågeröd with summer picked: summer, the grip whole, kept for Kågeröd', s.season === 'summer' && s.winter === false && s.gk === 1 && s.n.kagerod === 'summer', JSON.stringify(s));
  await startTrack(page, 'koli'); s = await state(page);
  T.check('Koli: still winter', s.season === 'winter' && s.winter === true && s.gk < 1, JSON.stringify(s));
  // autumn picked on the test circuit: the test circuit's and every other track's, not the north's
  await card(page, PROGA); await pick(page, 'autumn');
  await card(page, 'silkeborg'); s = await state(page);
  T.check('autumn picked on the test circuit: Silkeborg stays in winter', s.season === 'winter' && s.own === 'autumn', JSON.stringify(s));
  await card(page, PROGA); s = await state(page);
  T.check('and the test circuit in autumn', s.season === 'autumn', JSON.stringify(s));
  const kept = await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-settings')); return { own: k.seaOwn, n: k.seaN }; });
  T.check('stored: the own season and Kågeröd\'s pick', kept.own === 'autumn' && kept.n && kept.n.kagerod === 'summer', JSON.stringify(kept));
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.context().close();
  // the tests' own default: the one season of the settings on every track
  const o = await openGame(browser, srv.base + '/index.html', { track: PROGA });
  await startTrack(o.page, 'koli'); s = await state(o.page);
  T.check('the tests\' default (tdgp-nosever): Koli in the season of the settings', s.season === 'summer' && s.winter === false, JSON.stringify(s));
  await o.page.context().close();
} finally {
  await browser.close(); await srv.close();
}
T.done();
