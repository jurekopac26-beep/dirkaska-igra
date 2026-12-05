// The garage's car in the race with the career off (Matej 5. 12. 2026, garaza-dirka-0512): what the garage changes on the car is on it in
// the race too, in every race of the player's own car, the career on or not:
//  1. the garage (garaza.html, its real profile: the career's, off) paints the car blue, fits the springs (vzmeti 16), its number 42: kept
//     in the career's garage (tdgp-career, garage.cars), the career still off
//  2. the garage opened again from the game with another colour in its address (the settings' red): its own paint kept, not overwritten
//  3. the game's race on Jezero: the car blue, the springs on it (5 cm lower), number 42
//   node tests/browser/garaza-dirka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-dirka');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'pico', carV: 3, color: 0 }, { width: 640, height: 360 });
  // 1. the garage paints the car and fits a part
  await page.goto(srv.base + '/garaza.html?car=pico&color=d81f2a');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const g1 = await page.evaluate(() => {
    const G = window.__garage; G.hold = true;
    G.doPaint(2); G.S.cars.pico.num = 42; G.fit('vzmeti', [3, 3]);   // (the number saved with the part)
    const k = JSON.parse(localStorage.getItem('tdgp-career') || 'null'), r = k && k.garage && k.garage.cars && k.garage.cars.pico;
    return { mode: G.S.mode, on: k && k.on, color: r && r.color, deli: r && r.deli, num: r && r.num };
  });
  T.check('the garage keeps the paint, the part and the number in the career\'s garage, the career off', g1.mode === 'game' && !g1.on && g1.color === 2 && g1.deli && g1.deli.vzmeti === 16 && g1.num === 42, JSON.stringify(g1));

  // 2. opened again with the settings' red in its address: the garage's blue kept
  await page.goto(srv.base + '/garaza.html?car=pico&color=d81f2a');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const g2 = await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-career')); return { shown: window.__garage.S.cars.pico.color, kept: k.garage.cars.pico.color }; });
  T.check('the garage opened again from the game: its own paint kept, not the address\' colour', g2.shown === 2 && g2.kept === 2, JSON.stringify(g2));

  // 3. the race: the garage's car
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
  await startTrack(page, 'jezero');
  const r = await page.evaluate(() => { const g = window.__game, P = g.race.player; return { id: P.m.id, color: P.color, deli: P.deli, low: P.dLower, num: P.num, menu: g.S.color }; });
  T.check('the race with the career off: the car in the garage\'s paint (blue), not the settings\' red', r.id === 'pico' && r.color === 0x1c5fd6, JSON.stringify({ id: r.id, color: (r.color >>> 0).toString(16) }));
  T.check('the race with the career off: the garage\'s part on the car (the springs 5 cm lower), its number', r.deli && r.deli.vzmeti === 16 && r.low === 0.05 && r.num === 42, JSON.stringify({ deli: r.deli, low: r.low, num: r.num }));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
