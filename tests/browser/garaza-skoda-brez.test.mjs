// The race's damage and dirt in the garage with the career off (Matej 5. 12. 2026, garaza-dirka-0512): the player's own car comes home from a
// race as the race left it, the career on or not, and stays so until Popravi / the wash / the service:
//  1. a race on Jezero with the career off (pico, the player's own): its state at the finish kept (tdgp-career skoda.pico, the cond worn),
//     the career still off
//  2. the garage (its real profile, the career's, off): the car with its damage, Popravi offered, the dirt exactly as the race left it
//  3. Popravi: the damage gone, kept so
//   node tests/browser/garaza-skoda-brez.test.mjs
import { serve, launch, openGame, startTrack, driveToResults, checker } from './lib.mjs';

const T = checker('garaza-skoda-brez');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'pico', carV: 3, color: 2 }, { width: 640, height: 360 });
  // 1. the race
  await startTrack(page, 'jezero');
  await page.evaluate(() => { const P = window.__game.race.player; P.dmg = Math.max(P.dmg || 0, 0.3); });   // (a knock's worth, the headless drive knocks little)
  await driveToResults(page, { max: 200 });
  const r = await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-career') || 'null'), g = k && k.garage && k.garage.cars && k.garage.cars.pico;
    return { on: k && k.on, sk: k && k.skoda && k.skoda.pico, cond: g && g.cond }; });
  T.check('the race with the career off: the car\'s state at the finish kept, the career still off', r.on === false && r.sk && r.sk.dmg > 0 && r.sk.dirka, JSON.stringify({ on: r.on, dmg: r.sk && r.sk.dmg }));
  T.check('the race with the career off: the car worn (its cond), so the wash is offered', r.cond && r.cond.clean < 0.98 && r.cond.body < 1, JSON.stringify(r.cond));

  // 2. the garage
  await page.evaluate(() => { let a = null; try { a = JSON.parse(localStorage.getItem('apex-garage')); } catch (e) { /* none */ }   // (the guide seen)
    localStorage.setItem('apex-garage', JSON.stringify(Object.assign(a || { v: 2, g: 1, mode: 'game', car: 'pico', lang: 'sl', sound: false, demo: false, flag: '' }, { guide: 1 }))); });
  await page.goto(srv.base + '/garaza.html?car=pico');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.waitForFunction(() => { const c = __garage.G.cur; return c && c.gd && c.gd.stanje; }, null, { timeout: 60000 }).catch(() => {});
  const st = () => page.evaluate(() => { const c = __garage.G.cur, k = JSON.parse(localStorage.getItem('tdgp-career') || '{}');
    return { id: c.M.id, mode: __garage.S.mode, stanje: c.gd && c.gd.stanje, dirt: c.v.dirtU && c.v.dirtU.value, pop: !document.getElementById('g-popravi').hidden, sk: k.skoda && k.skoda.pico, on: k.on }; });
  const g = await st();
  T.check('the garage with the career off: the race\'s damage on the car, Popravi offered', g.id === 'pico' && g.mode === 'game' && g.stanje && g.pop, JSON.stringify({ id: g.id, mode: g.mode, stanje: g.stanje, pop: g.pop }));
  T.check('the garage: the dirt exactly the race\'s (not washed since the race)', g.sk && g.sk.dirka && g.dirt === Math.max(0, Math.min(1, +g.sk.dirka.k || 0)), JSON.stringify([g.dirt, g.sk && g.sk.dirka && g.sk.dirka.k]));

  // 3. Popravi
  await page.click('#g-popravi');
  const ok = await page.waitForFunction(() => { const k = JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda, s = k && k.pico; return document.getElementById('g-popravi').hidden && (!s || !(s.dmg > 0.005)); }, null, { timeout: 90000 }).then(() => true, () => false);
  const z = await st();
  T.check('Popravi: the damage gone, kept so, the career still off', ok && z.on === false, JSON.stringify({ sk: z.sk, on: z.on }));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
