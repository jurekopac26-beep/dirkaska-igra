// The garage's car everywhere, in its test profiles too (the user, 24. 12. 2026: blue with its parts in the garage, orange without them in the
// menu and in the race): the profiles Začetnik, Polna igra and Veteran keep their cars apart from the career (apex-garage, js/garage.js), and
// the menu and the race draw the car as that garage has it (js/game.js vidCar), its parts there the look alone:
//  1. the career off: the real garage from the menu, Veteran (every car owned there), another car than the menu's, blue, a part: the menu's yard, the race
//  2. the page opened again: the same car, the same paint and part in the menu and in the race; it starts as its last race left it (the dent
//     and the dirt of tdgp-skoda drawn, its damage and driving a new car's); the car changed: the other car's own paint
//  3. the career on, with another paint and part of its own on that car: the test profile's look, the career's part's effect; the race's save
//     takes nothing of the profile's into the career
//  4. the garage's real profile again (Kariera): the career's own paint and part
//   node tests/browser/garaza-povsod.test.mjs
// @run 150 s
// @run with ^js\/(menu-car|game|garage|core)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('garaza-povsod'), BLUE = 0x1c5fd6, GREEN = 0x2fa84f, RED = 0xd81f2a, ORANGE = 6;
const CAREER = { v: 1, on: false, money: 90000, cars: ['levs', 'ris'], upg: {}, earned: 0, races: 0, wins: 0, garage: { cars: {} } };
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: 'jezero', crV: 0, intro: 2, carV: 3, carId: 'levs', color: ORANGE };
// (once: a page opened again keeps what the game saved, the car chosen too)
const init = 'if (!localStorage.getItem("t-gp")) { localStorage.setItem("t-gp", "1"); localStorage.setItem("tdgp-settings", ' + JSON.stringify(JSON.stringify(SET)) + '); localStorage.setItem("tdgp-career", ' + JSON.stringify(JSON.stringify(CAREER)) + '); }';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 700 }, { menu: true, init });
  const yard = async (id) => {
    await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 90000 });
    await page.click('[data-act="single"] >> visible=true');
    await page.waitForFunction((id) => window.MenuCar && MenuCar.info().drawn && MenuCar.info().car === id, id, { timeout: 60000 }).catch(() => null);
    return page.evaluate(() => { const l = MenuCar.look(); return l && l.key; });
  };
  const race = async () => {
    await page.evaluate(() => { const g = window.__game; g.S.track = 'jezero'; g.onAction('start'); });
    await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.phase !== 'none', null, { timeout: 120000 });
    return page.evaluate(async () => { const P = window.__game.race.player, d0 = P.dirt0, dmg = P.dmg + P.dz.reduce((a, b) => a + b, 0);
      for (let k = 0, s; k < 100 && !((s = Render.stanjeOf(P)) && (s.k > 0 || s.udarci.length)) && d0; k++) await new Promise(r => setTimeout(r, 100));
      const s = Render.stanjeOf(P);
      return { id: P.m.id, color: P.color, deli: P.deli, num: P.num, mass: P.m.mass, base: Core.MODELS.find(m => m.id === P.m.id).mass, dirt0: d0 || 0, dmg, ud: s ? s.udarci.map(e => [e.lz, !!e.old]) : [] }; });
  };
  // (what a visit saved is changed on a bare picture of the same address: the game leaving writes its own once more)
  const open = async (f) => { await page.goto(srv.base + '/assets/tracks/jezero.webp'); await page.evaluate(f); await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game, null, { timeout: 180000 }); };
  const is = (k, id, c, part) => !!k && k.startsWith(id + '|' + c + '|') && (part == null || k.includes(part));
  const S = JSON.stringify;

  // 1. the real garage, Veteran
  const m0 = await yard('levs');
  await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
  const fr = await (await page.waitForSelector('#garaza', { state: 'attached' })).contentFrame();
  await fr.waitForFunction(() => window.__garage && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
  const g = await fr.evaluate(() => { const G = window.__garage; G.hold = true; document.querySelector('#g-modes [data-mode="vet"]').click();
    if (G.S.car !== 'ris') { G.pickCar('ris'); G.advance(6); } G.paintNow(2); G.S.cars.ris.num = 42; G.fit('vzmeti', [3, 3]); G.advance(8);
    const r = { mode: G.S.mode, car: G.S.car, color: G.S.cars.ris.color, own: G.S.cars.ris.own }; for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); return r; });
  await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 });
  await page.waitForFunction(() => window.MenuCar && MenuCar.info().drawn && MenuCar.info().car === 'ris', null, { timeout: 60000 }).catch(() => null);
  const m1 = await page.evaluate(() => MenuCar.look().key), r1 = await race();
  T.check('1. the garage in Veteran: the car picked and painted there', g.mode === 'vet' && g.own && g.car === 'ris' && g.color === 2 && m0.startsWith('levs|'), S({ g, m0 }));
  T.check('1. back in the menu: that car, its paint, number and part', is(m1, 'ris', BLUE + '|42', '"vzmeti":16'), m1);
  T.check('1. the race: the same car, its paint, number and part', r1.id === 'ris' && r1.color === BLUE && r1.num === 42 && !!r1.deli && r1.deli.vzmeti === 16, S(r1));
  T.check('1. the test profile\'s part the look alone: the car\'s mass its model\'s', r1.mass === r1.base, S(r1));

  // 2. opened again, with the last race's dent and dirt
  await open(() => localStorage.setItem('tdgp-skoda', JSON.stringify({ ris: { dmg: 0.2, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: { k: 0.3, blato: 0.1, scr: 0, udarci: [{ lx: 0.2, lz: 1.6, amt: 0.5 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.2, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] } } })));
  const m2 = await yard('ris'), r2 = await race();
  T.check('2. the page opened again: the same in the menu', is(m2, 'ris', BLUE + '|42', '"vzmeti":16'), m2);
  T.check('2. ... and in the race', r2.id === 'ris' && r2.color === BLUE && !!r2.deli && r2.deli.vzmeti === 16, S(r2));
  T.check('2. the last race\'s dent and dirt on the car at the start, its damage a new car\'s', r2.dirt0 === 0.3 && r2.ud.length === 1 && r2.ud[0][0] === 1.6 && r2.ud[0][1] && r2.dmg === 0, S(r2));
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'levs'; localStorage.setItem('tdgp-settings', JSON.stringify(s)); const a = JSON.parse(localStorage.getItem('apex-garage')); a.cars.levs.color = 5; localStorage.setItem('apex-garage', JSON.stringify(a)); });
  const m3 = await yard('levs'), r3 = await race();
  T.check('2. the car changed: the other car\'s own paint in the menu and in the race', is(m3, 'levs', GREEN) && r3.id === 'levs' && r3.color === GREEN && !r3.dirt0 && !r3.ud.length, S({ m3, r3 }));

  // 3. the career on
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'ris'; localStorage.setItem('tdgp-settings', JSON.stringify(s));
    const k = JSON.parse(localStorage.getItem('tdgp-career')); k.on = true; k.garage = { car: 'ris', cars: { ris: { deli: { krilo: 2, vrata: 16 }, color: 0, stripe: true, cond: {}, have: {}, num: 7 } } }; localStorage.setItem('tdgp-career', JSON.stringify(k)); });
  const m4 = await yard('ris'), r4 = await race(), k4 = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-career')).garage.cars.ris);
  T.check('3. the career: the test profile\'s paint, number and part in the menu and in the race', is(m4, 'ris', BLUE + '|42', '"vzmeti":16') && r4.color === BLUE && r4.num === 42 && !!r4.deli && r4.deli.vzmeti === 16 && !r4.deli.krilo, S({ m4, r4 }));
  T.check('3. ... the career\'s own paint and parts kept', k4.color === 0 && k4.num === 7 && k4.deli.krilo === 2 && k4.deli.vrata === 16 && !k4.deli.vzmeti, S(k4));

  // 4. the real profile again: the career's own look, the same effects as drawn in the test profile
  await open(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'ris' })));
  const m5 = await yard('ris'), r5 = await race();
  T.check('4. the garage on Kariera: the career\'s own paint, number and parts', is(m5, 'ris', RED + '|7', '"krilo":2') && r5.color === RED && r5.num === 7 && r5.deli && r5.deli.krilo === 2, S({ m5, r5 }));
  T.check('4. the effects are the career\'s parts\' in both (the same mass)', r5.mass === r4.mass && r5.mass !== r5.base, S({ prej: r4.mass, zdaj: r5.mass, base: r5.base }));
  T.check('no errors on the page', errors.length === 0, S(errors.slice(0, 3)));
} finally { await browser.close(); srv.close(); }
T.done();
