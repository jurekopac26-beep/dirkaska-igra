// The full edition bought in the middle of the free career (#2406): the stars, the money, the cars with their parts and the cup under way stay;
// a cup begun in the full edition waits in the free one (seven events, no cup) and does not start there; the free preview's own career is taken over
// Run: node tests/browser/kariera-nakup.test.mjs
// @run 200 s
// @run with ^js\/(game|menu|menu-data|kariera|shramba)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('kariera-nakup');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && window.__game && window.__game.kariera, null, { timeout: 60000 });
  const go = async (razlicica, set) => { await page.evaluate(([r, s]) => { localStorage.setItem('rra-razlicica', r); for (const k in s || {}) if (s[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, typeof s[k] === 'string' ? s[k] : JSON.stringify(s[k])); }, [razlicica, set]); await page.reload(); await ready(); };
  const see = () => page.evaluate(() => { const g = window.__game, c = g.career, h = JSON.parse(localStorage.getItem('tdgp-champ') || 'null'), k = g.kariera(), e = (id) => k.krog.dogodki.concat(k.cesta.dogodki).find(x => x.id === id), z = (id) => { const x = e(id); return x && { stanje: x.stanje, zv: x.zvezdice, tip: x.gumb.tip, done: x.gumb.done || 0, polna: !!x.polna }; };
    return { money: c.money, cars: c.cars, upg: JSON.stringify(c.upg), races: c.races, pokali: JSON.stringify(c.pot.pokali), sola: JSON.stringify(c.pot.sola), champ: h && [h.id, h.rounds.length], spa: z('k-dirka-spa'), start: z('o-start'), europe: z('k-europe'), america: z('o-america') }; });
  await ready();
  const order = await page.evaluate(() => [Core.PLAYER_KEY].concat(Core.driverKeys ? Core.driverKeys().slice(0, 11) : Core.DRIVER_NAMES.filter(n => n !== Core.PLAYER_KEY).slice(0, 11)));
  const car2 = await page.evaluate(() => Core.MODELS.find(m => m.id !== Core.CAREER.car0 && !m.pending && !m.test).id), car0 = await page.evaluate(() => Core.CAREER.car0);
  const champ = (id, tracks) => ({ v: 1, id, diff: 1, car: car0, n: 12, rounds: tracks.map(track => ({ track, order, rain: 0 })) });
  const kar = { v: 1, on: true, money: 7777, cars: [car0, car2], upg: { [car0]: { motor: 1 } }, earned: 9000, races: 6, wins: 3, pot: { stopnja: 1, zac: 1, diffIzbran: true, pokali: { 'k-dirka-spa': 1, 'k-start': 2 }, cilji: {}, prve: ['spa'], km: {}, sola: [100, 100, 100, 100, 100, 100] } };

  await go('free', { 'tdgp-career': kar, 'tdgp-champ': champ('o-start', ['chapman', 'mapileng']) });
  const a = await see();
  T.check('free: the stars, the money, two cars stay; the cup half way is kept and waits', a.money === 7777 && a.cars.length === 2 && a.spa.zv > 0 && a.start.polna && a.start.tip === 'zaklenjen' && a.champ.join() === 'o-start,2', JSON.stringify(a));
  T.check('free: the cups locked for the full edition', a.europe.polna && a.america.polna && a.europe.tip === 'zaklenjen');
  await go('full'); const b = await see(), del = (o) => JSON.stringify([o.money, o.cars, o.upg, o.races, o.pokali, o.sola, o.champ, o.spa.zv]);
  T.check('bought: all of it as it was, the cup goes on', del(a) === del(b) && b.start.tip === 'nadaljuj' && b.start.done === 2, del(a) + ' ' + del(b));
  T.check('bought: the career\'s next cup is not locked for the edition', !b.europe.polna && !b.america.polna && b.europe.stanje === 'odprt', JSON.stringify([b.europe, b.america]));

  // a cup of the full edition half way, its next track paid: the free one keeps it and does not race it
  const eu = await page.evaluate(() => __game.kariera().krog.dogodki.find(x => x.id === 'k-europe').tracks);
  await go('full', { 'tdgp-champ': champ('k-europe', eu.slice(0, 1)) }); const c = await see();
  T.check('full: the paid cup under way', c.champ && c.champ[0] === 'k-europe' && c.europe.tip === 'nadaljuj', JSON.stringify(c));
  await go('free'); const no = async (f, x) => { await page.evaluate(f, x); await page.waitForTimeout(900); return page.evaluate(() => !__game.race && __game.phase === 'none' && document.getElementById('loading').classList.contains('off')); };
  T.check('free: »Naprej« in it starts nothing and the menu stays', await no((id) => { __game.S.car = Core.MODELS.findIndex(m => m.id === id); __game.onAction('champ-go'); }, car0) && /full version|polni različici/.test(await page.evaluate(() => document.getElementById('toast').textContent)), await page.evaluate(() => document.getElementById('toast').textContent));
  const vsi = await page.evaluate(() => { const k = __game.kariera(); return k.krog.dogodki.concat(k.cesta.dogodki).filter(x => x.polna).map(x => x.id).concat(k.mesta.depo.dirke.filter(x => x.polna).map(x => x.id)); });
  T.check('free: no paid event of the map has an open button', vsi.length >= 30 && await page.evaluate(() => { const k = __game.kariera(); return k.krog.dogodki.concat(k.cesta.dogodki).filter(x => x.polna).every(x => x.stanje === 'zaklenjen' && x.gumb.tip === 'zaklenjen'); }), String(vsi.length));
  const api = await page.evaluate(() => typeof __game.karieraStart);
  T.check('free: none of them starts when asked to by its id', api === 'function' && await no((ids) => { for (const id of ids) __game.karieraStart(id); }, vsi), api + ' ' + vsi.length);
  await go('full'); const d = await see();
  T.check('bought again: the paid cup goes on where it was', d.champ && d.champ.join() === 'k-europe,1' && d.europe.done === 1, JSON.stringify(d.champ));

  // the free preview's own career (its own keys)
  await go('free', { 'tdgp-career': null, 'tdgp-champ': null, 'tdgp-career-free': Object.assign({}, kar, { money: 4321 }), 'tdgp-champ-free': champ('o-start', ['chapman']) });
  const e = await see();
  T.check('the free preview\'s own career is taken over with its cup', e.money === 4321 && e.cars.length === 2 && e.spa.zv > 0 && await page.evaluate(() => localStorage.getItem('tdgp-career-free') === null && localStorage.getItem('tdgp-champ-free') === null), JSON.stringify(e));
  await go('full'); const f = await see();
  T.check('its cup begins with the same track and goes on once bought', e.champ.join() === 'o-start,1' && f.start.tip === 'nadaljuj' && f.start.done === 1, JSON.stringify([e.champ, e.start]));
  T.check('no errors on the page', !errors.length, errors.join(' | '));
} catch (e) { T.check('the test ran to its end', false, e && e.stack); }
await browser.close(); await srv.close(); T.done();
