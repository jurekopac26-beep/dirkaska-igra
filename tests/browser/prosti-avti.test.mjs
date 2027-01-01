// Single race outside the career (the user's decisions of 30. 12. 2026): it never pays money, and its cars are their own, their parts, paint
// and repairs free (the free set tdgp-prosto, js/game.js prosto, js/garage.js zastonj), apart from the career's:
//  1. the first opening: what the player has (paint, parts, upgrades, damage) copied into the free set once, the career as it was
//  2. the garage from Single race: a car the career has not bought is the player's, no coins shown; a dear part bought from its menu, the
//     service, the paint: nothing paid, the career's save the same to the letter
//  3. the race in it: the part, its level and the paint; won or lost: no money, no races counted, no wear in the career; the damage in the free set
//  4. opened again: the free set kept; the garage without the free set (the career's): the car for sale, the coins, the career's own paint
//   node tests/browser/prosti-avti.test.mjs
// @run 200 s
// @run with ^js\/(game|garage|shramba|core)\.js$
import { serve, launch, openGame, driveToResults, checker, PROGA } from './lib.mjs';

const T = checker('prosti-avti'), S = JSON.stringify;
const CAREER = { v: 1, on: true, money: 90000, cars: ['levs'], upg: { levs: { motor: 0, gume: 0, zavore: 1, aero: 0 } }, earned: 5000, races: 12, wins: 3,
  garage: { car: 'levs', cars: { levs: { deli: { zavore: 5 }, color: 2, stripe: true, cond: { clean: 0.5, body: 0.6, engine: 0.7 }, have: { zavore: [5] } } } }, skoda: {} };
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, damage: 2, track: PROGA, carV: 3, carId: 'levs', color: 6, laps: 1 };
const init = 'if (!localStorage.getItem("t-pa")) { localStorage.setItem("t-pa", "1"); localStorage.setItem("tdgp-settings", ' + S(S(SET)) + '); localStorage.setItem("tdgp-career", ' + S(S(CAREER)) + '); localStorage.setItem("apex-garage", ' + S(S({ guide: 1 })) + '); }';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 700 }, { menu: true, init });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && window.__game, null, { timeout: 180000 });
  const get = (k) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), k);
  await ready();
  const c0 = await get('tdgp-career'), p0 = await get('tdgp-prosto');
  T.check('1. the free set made from what the player has', !!p0 && p0.garage.cars.levs.color === 2 && p0.garage.cars.levs.deli.zavore === 5 && p0.upg.levs.zavore === 1 && c0.money === 90000, S(p0));

  // 2. the garage from Single race
  await page.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'ris'); g.onAction('to-car'); g.onAction('car-garage'); });
  const fr = await (await page.waitForSelector('#garaza:not(.off)', { state: 'attached', timeout: 90000 })).contentFrame();
  await fr.waitForFunction(() => window.__garage && window.__garageEmbed && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
  const g = await fr.evaluate(() => { const G = window.__garage, C = () => G.S.cars[G.S.car], V = (id) => getComputedStyle(document.getElementById(id)).visibility; G.hold = true; G.advance(3);
    const r = { car: G.S.car, own: C().own, all: Object.values(G.S.cars).every(c => c.own), coins: V('g-cr'), go: document.getElementById('g-go').dataset.act, rent: !document.getElementById('g-rent').hidden };
    C().cond.engine = 0.4; G.openMenu({ el: 'turbo' }); G.menu.tab = 3; G.tile(3, 3); r.pred = document.querySelector('#g-menu').textContent;
    G.buyMenu(); G.advance(8); r.turbo = C().parts.turbo; r.lv = G.levels(C().parts).motor;
    G.doService(['engine']); G.advance(12); r.engine = C().cond.engine; G.paintNow(4); G.advance(6); r.color = C().color; r.money = G.S.money;
    for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); return r; });
  await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 });
  const c1 = await get('tdgp-career'), p1 = await get('tdgp-prosto');
  T.check('2. every car the player\'s, no coins, nothing to rent', g.car === 'ris' && g.own && g.all && g.coins === 'hidden' && g.go === 'dirkaj' && !g.rent, S(g));
  T.check('2. a dear part, the service and the paint: free, no price in the part\'s menu', S(g.turbo) === '[3,3]' && g.lv > 0 && g.engine === 1 && g.color === 4 && g.money === 0 && !/\d 🪙/.test(g.pred), S(g));
  T.check('2. the career untouched', S(c1) === S(c0), S([c0, c1]));
  T.check('2. all of it in the free set', p1.garage.cars.ris.deli.turbo === 16 && p1.garage.cars.ris.color === 4 && p1.upg.ris.motor === g.lv, S(p1.garage.cars.ris));

  // 3. the race
  await page.evaluate((id) => { const g = window.__game; g.S.track = id; g.S.laps = 1; g.onAction('start'); }, PROGA);
  await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.phase !== 'none', null, { timeout: 120000 });
  const r = await page.evaluate(() => { const P = window.__game.race.player; return { id: P.m.id, turbo: P.deli && P.deli.turbo, power: P.m.power, base: Core.MODELS.find(m => m.id === P.m.id).power, color: P.color }; });
  T.check('3. the race: that car with its part', r.id === 'ris' && r.turbo === 16, S(r));
  await driveToResults(page, { max: 500 }); await page.waitForTimeout(400);
  const c2 = await get('tdgp-career'), p2 = await get('tdgp-prosto'), txt = await page.evaluate(() => document.body.innerText);
  T.check('3. the results: no money, the career the same', S(c2) === S(c0) && !/\d 🪙/.test(txt), S([c2, txt.slice(0, 300)]));
  T.check('3. the drive\'s dirt on the free set\'s car', p2.garage.cars.ris.cond.clean < 1 || !!p2.skoda.ris, S([p2.garage.cars.ris, p2.skoda]));

  // 4. opened again; the career's own garage
  await page.reload(); await ready(); const p3 = await get('tdgp-prosto');
  T.check('4. kept when the page is opened again', p3.garage.cars.ris.deli.turbo === 16 && p3.upg.ris.motor === g.lv && S(await get('tdgp-career')) === S(c0), S(p3.garage.cars.ris));
  await page.goto(srv.base + '/garaza.html?car=ris'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const k = await page.evaluate(() => { const G = window.__garage; return { own: G.S.cars.ris.own, parts: S0(G.S.cars.ris.parts), money: G.S.money, coins: getComputedStyle(document.getElementById('g-cr')).visibility, go: document.getElementById('g-go').dataset.act, levs: G.S.cars.levs.color }; function S0(o) { return Object.keys(o).length; } });
  T.check('4. the career\'s garage: the car for sale as it was, the coins', !k.own && !k.parts && k.money === 90000 && k.coins === 'visible' && k.go === 'buy' && k.levs === 2, S(k));
  T.check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { T.check('the test ran to its end', false, e.stack); }
await browser.close(); srv.close && srv.close(); T.done ? T.done() : null;
