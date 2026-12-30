// The colour picked in the garage on a car not bought (a trial car) is the car's in the main menu and in the race too (the user's
// decision A on meni-poskusni-avto, 25. 12. 2026, B860); its colour alone: no part, coin, purchase or level changes.
//  1. nothing picked: the menu and the race in the game's own colour, as before
//  2. picked blue in the garage: the menu's yard, the online name card's colour (colNow) and the race on the test circuit blue; after a reload too
//  3. picked back to the factory colour: that one, not the game's own colour; another car not bought stays as it was
//  4. bought after it: the garage loaded again and the game keep the colour
//  5. an old save (a painted car without the mark, a car without a record): as before
//  6. the career on: the menu and a mission in that car (06) in the picked colour; the coins, cars and levels as they were, no part on it;
//     the old car screen's colour circle repaints such a car (the game and the garage's record)
//  7. its factory colour picked with that circle stays after another car is painted in the garage
//   node tests/browser/barva-poskusni.test.mjs
// @run 300 s
// @run with ^js\/(garage|game|menu-car)\.js$
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('barva-poskusni'), ID = 'jelen', DRUGI = 'ris', ORANZNA = 6, MODRA = 2;
const HEX = [0xd81f2a, 0xf5f5f0, 0x1c5fd6, 0xf2c230, 0x5c6168, 0x2fa84f, 0xff7a1a, 0x8e3bd6,
  0xb8bcc2, 0x7d8288, 0x4a78b5, 0xa83248, 0x1fb5b0, 0xf06aa8, 0xa6d62b, 0xb07a3c, 0x8fa9c4, 0xc9cdd2, 0xa0a5ab];   // (js/game.js PLAYER_COLORS)
const srv = await serve();
const browser = await launch();
const career = (on, extra) => Object.assign({ v: 1, on, money: 1000000, cars: ['levs'], upg: {}, earned: 0, races: 0, wins: 0 }, extra);
const SLIKE = process.env.SLIKE || '';   // (a folder: the menu's and the race's pictures kept there)
// a fresh browser with that career saved (null: none); its game's colour orange
async function odpri(car, k) {
  const init = 'if (!localStorage.getItem("b860")) { localStorage.setItem("b860", 1); ' + (k ? 'localStorage.setItem("tdgp-career", ' + JSON.stringify(JSON.stringify(k)) + ');' : '') + ' }';
  return openGame(browser, srv.base + '/index.html', { quali: 0, carV: 3, carId: car, color: ORANZNA }, { width: 412, height: 780 }, { menu: true, init, context: { deviceScaleFactor: SLIKE ? 2 : 1 } });
}
// the menu's car: the yard's (its key: id|colour|...) and the colour the game takes for the race, the garage and the online name card
async function meni(page, id, slika) {
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && window.__game.onAction && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  await page.click('[data-act="single"] >> visible=true');
  await page.waitForFunction((id) => window.MenuCar && MenuCar.info().drawn && MenuCar.info().car === id, id, { timeout: 60000 }).catch(() => null);
  if (slika && SLIKE) { await page.waitForTimeout(1500); await page.screenshot({ path: SLIKE + '/' + slika + '.png' }); }
  return page.evaluate(() => { const a = MenuCar.look(); return { dvor: a ? +a.key.split('|')[1] : null, igra: parseInt(window.__garageNow().color, 16) }; });
}
async function dirka(page, slika) {
  await page.evaluate(() => localStorage.setItem('tdgp-menu', 'old'));   // (the race started through the old track screen, as startTrack does)
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
  await startTrack(page, PROGA);
  await page.evaluate(() => localStorage.removeItem('tdgp-menu'));
  if (slika && SLIKE) { await page.waitForTimeout(6000); await page.screenshot({ path: SLIKE + '/' + slika + '.png' }); }
  return page.evaluate(() => { const P = window.__game.race.player; return { id: P.m.id, color: P.color, deli: P.deli || null }; });
}
// the garage opened as the game opens it (the colour the game has in its address), then f(window.__garage) run in it
async function garaza(page, id, f, arg, zunaj) {   // (zunaj: the garage outside the career, as Single race opens it)
  const c = await page.evaluate(() => window.__garageNow ? window.__garageNow().color : 'ff7a1a');
  await page.goto(srv.base + '/garaza.html?car=' + id + '&color=' + c + (zunaj ? '&prosto=1' : ''));
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { window.__garage.hold = true; });
  return page.evaluate(f, arg);
}
const barvaj = ([id, col]) => { const G = window.__garage; if (G.S.car !== id) G.pickCar(id); G.advance(6); G.doPaint(col); G.advance(40); return { car: G.S.car, own: G.S.cars[id].own, color: G.S.cars[id].color }; };
const h = (o) => JSON.stringify(o, (k, v) => typeof v === 'number' && v > 255 ? v.toString(16) : v);
const vse = (m, hex) => m.dvor === hex && m.igra === hex;
const errs = [];
try {
  { const { page, errors, ctx } = await odpri(ID, null); errs.push(errors);
    const F = await garaza(page, 'levs', (id) => window.__garage.S.cars[id].color, ID);   // (the factory colour of a car the garage has no record of)
    // 1.
    let m = await meni(page, ID); T.check('1. nothing picked: the menu in the game\'s own colour', vse(m, HEX[ORANZNA]), h(m));
    let r = await dirka(page); T.check('1. nothing picked: the race in it too', r.id === ID && r.color === HEX[ORANZNA], h(r));
    // 2.
    let g = await garaza(page, ID, barvaj, [ID, MODRA]);
    m = await meni(page, ID, 'meni-modra'); T.check('2. picked blue on a car not bought: the menu blue', !g.own && vse(m, HEX[MODRA]), h({ g, m }));
    r = await dirka(page, 'dirka-modra'); T.check('2. the race blue, no part on the car', r.id === ID && r.color === HEX[MODRA] && !(r.deli && Object.keys(r.deli).length), h(r));
    m = await meni(page, ID); T.check('2. the page loaded again: still blue', vse(m, HEX[MODRA]), h(m));
    // 3.
    const p = await garaza(page, ID, (id) => window.__garage.S.cars[id].color, ID); T.check('3. the garage opened again: the picked blue kept', p === MODRA, String(p));
    g = await garaza(page, ID, barvaj, [ID, F]);
    m = await meni(page, ID, 'meni-tovarniska'); T.check('3. picked back to the factory colour: the menu in it', F !== ORANZNA && g.color === F && vse(m, HEX[F]), h({ F, g, m }));
    r = await dirka(page, 'dirka-tovarniska'); T.check('3. the race in it', r.color === HEX[F], h(r));
    await ctx.close(); }
  // 3b. another car not bought is not touched, 4. bought after it
  { const { page, errors, ctx } = await odpri(DRUGI, career(false)); errs.push(errors);
    const g = await garaza(page, ID, ([id, col]) => { const G = window.__garage, c = G.S.cars[id]; G.pickCar(id); G.advance(6); G.doPaint(col); G.advance(40);
      const k = JSON.parse(localStorage.getItem('tdgp-career')); return { color: c.color, money: k.money, cars: k.cars, z: k.garage.cars[id] }; }, [ID, 0]);
    T.check('4. painted, not bought: the coins and the cars as they were, no part', g.money === 1000000 && g.cars.join() === 'levs' && g.z && g.z.color === 0 && !Object.keys(g.z.deli).length, h(g));
    let m = await meni(page, DRUGI); T.check('3. another car not bought: the game\'s own colour, as before', vse(m, HEX[ORANZNA]), h(m));
    const b = await garaza(page, ID, (id) => { const G = window.__garage; G.pickCar(id); G.advance(6); G.buy(); return G.S.cars[id].own; }, ID);
    const p = await garaza(page, ID, (id) => ({ own: window.__garage.S.cars[id].own, color: window.__garage.S.cars[id].color }), ID);
    T.check('4. bought after it: the garage loaded again keeps the picked colour', b && p.own && p.color === 0, h({ b, p }));
    await ctx.close(); }
  // 5. an old save
  { const { page, errors, ctx } = await odpri(ID, career(false, { garage: { car: 'levs', cars: { [ID]: { deli: {}, color: MODRA, stripe: true, cond: {}, have: {} } } } })); errs.push(errors);
    const m = await meni(page, ID); T.check('5. an old save, painted blue: blue', vse(m, HEX[MODRA]), h(m)); await ctx.close(); }
  // 6. the career on, a mission in the car
  { const { page, errors, ctx } = await odpri(ID, career(true, { money: 5000 })); errs.push(errors);
    await garaza(page, ID, barvaj, [ID, MODRA]);
    const m = await meni(page, ID); T.check('6. the career on: the menu blue', vse(m, HEX[MODRA]), h(m));
    await page.goto(srv.base + '/index.html?misija=06');
    await page.waitForFunction(() => window.__game && window.__game.race && typeof Missions !== 'undefined' && Missions.run && window.__game.phase !== 'none', null, { timeout: 240000 });
    const r = await page.evaluate(() => { const P = window.__game.race.player, k = JSON.parse(localStorage.getItem('tdgp-career')); return { id: P.m.id, color: P.color, deli: P.deli || null, on: k.on, money: k.money, cars: k.cars, upg: Object.keys(k.upg) }; });
    T.check('6. mission 06 in the car not bought: blue, no part on it', r.on && r.id === ID && r.color === HEX[MODRA] && !(r.deli && Object.keys(r.deli).length), h(r));
    T.check('6. the career\'s coins, cars and levels as they were', r.money === 5000 && r.cars.join() === 'levs' && r.upg.join() === 'levs', h(r));
    await page.evaluate(() => localStorage.setItem('tdgp-menu', 'old'));
    await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
    const z = await page.evaluate(async (id) => { const wait = (ms) => new Promise(r => setTimeout(r, ms)); window.__game.onAction('to-title'); await wait(250); window.__game.onAction('to-car'); await wait(300);
      document.querySelector('#car-colors [data-col="5"]').click(); await wait(100);
      return { igra: parseInt(window.__garageNow().color, 16), gar: JSON.parse(localStorage.getItem('tdgp-prosto')).garage.cars[id].color, kar: JSON.parse(localStorage.getItem('tdgp-career')).garage.cars[id].color }; }, ID);
    T.check('6. the car screen\'s circle on that car, outside the career: green, in the garage\'s record there too, the career\'s as it was', z.igra === HEX[5] && z.gar === 5 && z.kar === MODRA, h(z));
    await ctx.close(); }
  // 7. the circle's factory colour on such a car whose record has no mark, then the garage opened and another car painted (every car saved again)
  { const { page, errors, ctx } = await odpri(ID, career(true, { money: 5000, garage: { car: 'levs', cars: { [ID]: { deli: {}, color: MODRA, stripe: true, cond: {}, have: {} } } } })); errs.push(errors);
    await page.evaluate(() => localStorage.setItem('tdgp-menu', 'old'));
    await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
    const z = await page.evaluate(async () => { const wait = (ms) => new Promise(r => setTimeout(r, ms)); window.__game.onAction('to-title'); await wait(250); window.__game.onAction('to-car'); await wait(300);
      document.querySelector('#car-colors [data-col="12"]').click(); await wait(100); localStorage.removeItem('tdgp-menu'); return parseInt(window.__garageNow().color, 16); });
    const g = await garaza(page, DRUGI, ([id, d]) => { const G = window.__garage; if (G.S.car !== d) G.pickCar(d); G.advance(6); G.doPaint(3); G.advance(40); const c = JSON.parse(localStorage.getItem('tdgp-prosto')).garage.cars; return { ta: c[id] ? c[id].color : null, drugi: c[d].color }; }, [ID, DRUGI], true);
    const m = await meni(page, ID);
    T.check('7. the factory colour picked with the circle stays after another car is painted in the garage', z === HEX[12] && g.ta === 12 && g.drugi === 3 && vse(m, HEX[12]), h({ z, g, m }));
    await ctx.close(); }
  T.check('no page errors', !errs.flat().length, errs.flat().slice(0, 4).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
