// The career (Kariera) through the menus: started from the title screen (10 000 EUR, the KUNA S in the garage, the money on the
// title button); the car screen (a car in the garage, a car with its price and "Kupi", too little money); upgrades bought (their
// prices, the money taken, bought parts cannot be sold); a race on autopilot pays the prize (the place, the distance, the difficulty,
// the fastest lap) on the results screen; a car bought with the money; a car not bought cannot race; the career off: the free game
// again (every car, its own free upgrades), on again: the money and the garage kept; a career saved with the retired model at index 5
// in its garage loads with the LEV S in its place (once, with its upgrades; both owned: the better level of each part), the garage
// listing the LEV S once and never the retired model; the path of 1.0 (Kariera.pot): its view, a locked cup refused, a cup's last round
// driven from the bridge (its place, its reward).
//   node tests/browser/career.test.mjs
import { serve, launch, openGame, startTrack, driveToResults, checker } from './lib.mjs';

const T = checker('career');
const srv = await serve();
const browser = await launch();
try {
  // (damage off: in the one-make field of KUNA S cars, the PICO TURBO's heir since 14. 12. 2026, the autopilot's car mostly lost two wheels
  // to the knocks before the line, the wheel rule's KONEC IGRE in place of the results; the prize does not depend on the damage)
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0, damage: 0 }, { width: 390, height: 844 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  const txt = (id) => page.evaluate((id) => document.getElementById(id).textContent, id);
  const cr = () => page.evaluate(() => { const c = window.__game.career; return c && { on: c.on, money: c.money, cars: c.cars.slice(), upg: JSON.parse(JSON.stringify(c.upg)), races: c.races, wins: c.wins }; });
  const carIdx = (id) => page.evaluate((id) => Core.MODELS.findIndex(m => m.id === id), id);

  // 1. the title screen, the career screen, the start
  const b0 = await txt('btn-career');
  await act('to-career'); await page.waitForTimeout(200);
  const scr0 = await page.evaluate(() => ({ screen: window.__game.screen, toggle: document.getElementById('career-toggle').textContent, reset: document.getElementById('career-reset').classList.contains('off'), cars: document.querySelectorAll('#career-garage .gcar').length }));
  await act('career-toggle'); await page.waitForTimeout(200);
  const c1 = await cr(), scr1 = await page.evaluate(() => ({ toggle: document.getElementById('career-toggle').textContent, money: document.getElementById('career-money').textContent, own: [...document.querySelectorAll('#career-garage .gcar.own b')].map(b => b.textContent), car: window.__game.S.car }));
  T.check('career: started from its screen with 10.000 coins and the KUNA S (the car chosen), the title button shows the money',
    b0 === 'Kariera' && scr0.screen === 'career' && scr0.toggle === 'Začni kariero' && scr0.reset && scr0.cars >= 6 && c1.on && c1.money === 10000 && c1.cars.join() === 'kuna' && scr1.own.join() === 'KUNA S' && scr1.money === '10.000 🪙' && scr1.toggle === 'Izklopi kariero' && scr1.car === await carIdx('kuna'),
    JSON.stringify({ b0, scr0, c1, scr1 }));
  await act('to-title'); await page.waitForTimeout(200);
  const b1 = await txt('btn-career');
  T.check('the title button: "Kariera · 10.000 🪙"', b1 === 'Kariera · 10.000 🪙', b1);

  // 2. the car screen: the car in the garage; another one with its price, too little money
  await act('to-car'); await page.waitForTimeout(300);
  const car = () => page.evaluate(() => ({ name: document.getElementById('car-name').textContent, price: document.getElementById('car-price').textContent, cls: document.getElementById('car-price').className, next: document.getElementById('car-next').textContent, act: document.getElementById('car-next').dataset.act, poor: document.getElementById('car-next').classList.contains('poor'), upg: !document.getElementById('btn-upg').classList.contains('off') }));
  const k0 = await car();
  T.check('car screen: the KUNA S in the garage, "Naprej"', k0.name === 'KUNA S' && /^V tvoji garaži · imaš 10\.000/.test(k0.price) && k0.act === 'to-track' && k0.next === 'Naprej' && k0.upg, JSON.stringify(k0));
  await page.evaluate(async () => { const g = window.__game; while (Core.MODELS[g.S.car].id !== 'sokol') { g.onAction('car-next'); await new Promise(r => setTimeout(r, 30)); } });
  const k1 = await car();
  await act('car-buy'); await page.waitForTimeout(150);
  const t1 = await txt('toast'), c2 = await cr();
  T.check('another car: its price and "Kupi · 65.000 🪙" (too little money: greyed, a message, nothing bought), no upgrades', k1.name === 'SOKOL R' && /^Cena 65\.000 🪙 · imaš 10\.000/.test(k1.price) && k1.act === 'car-buy' && k1.next === 'Kupi · 65.000 🪙' && k1.poor && !k1.upg && /Premalo denarja/.test(t1) && c2.cars.join() === 'kuna' && c2.money === 10000,
    JSON.stringify({ k1, t1 }));
  const blocked = await page.evaluate(async () => { const g = window.__game; g.onAction('to-track'); await new Promise(r => setTimeout(r, 200)); g.onAction('start'); await new Promise(r => setTimeout(r, 300)); return { race: !!(g.race && g.phase !== 'none' && g.race.player && g.race.player.m.id === 'sokol'), toast: document.getElementById('toast').textContent }; });
  T.check('a car not bought cannot race', !blocked.race && /Ta avto še ni tvoj/.test(blocked.toast), JSON.stringify(blocked));

  // 3. upgrades bought on the KUNA S: the prices, the money taken; a bought part cannot be sold
  await page.evaluate(async () => { const g = window.__game; g.onAction('to-car'); while (Core.MODELS[g.S.car].id !== 'kuna') { g.onAction('car-next'); await new Promise(r => setTimeout(r, 30)); } g.onAction('to-upg'); await new Promise(r => setTimeout(r, 200)); });
  const u0 = await page.evaluate(() => ({ motor: [...document.querySelectorAll('[data-upg="motor"] button')].map(b => b.textContent), reset: document.querySelector('#s-upg [data-act="upg-reset"]').classList.contains('off') }));
  await page.evaluate(() => document.querySelector('[data-upg="motor"] button[data-lv="1"]').click()); await page.waitForTimeout(150);
  const c3 = await cr(), t3 = await txt('toast');
  await page.evaluate(() => document.querySelector('[data-upg="motor"] button[data-lv="0"]').click()); await page.waitForTimeout(150);
  const c3b = await cr(), t3b = await txt('toast');
  T.check('upgrades: the price of each level ("Stopnja 1 4.000 🪙", "Dirkalni 23.000 🪙": the levels in between too), bought (4.000 coins taken, the level on), not sold back, no "Serijsko"',
    /^Stopnja 14\.000/.test(u0.motor[1]) && /^Dirkalni23\.000/.test(u0.motor[3]) && u0.reset && c3.money === 6000 && c3.upg.kuna.motor === 1 && /Kupljeno: Motor/.test(t3) && c3b.upg.kuna.motor === 1 && c3b.money === 6000 && /ne moreš prodati/.test(t3b),
    JSON.stringify({ u0, c3, t3, t3b }));
  await act('upg-done');

  // 4. a race on autopilot: the prize on the results screen
  await startTrack(page, 'jezero');
  const info = await page.evaluate(() => { const r = window.__game.race; return { len: r.track.len, laps: r.laps, n: r.cars.length, diff: window.__game.S.difficulty, upg: r.player.upg }; });
  await driveToResults(page);   // (stuck against the barrier, put back on the road: lib.mjs)
  const res = await page.evaluate(() => ({ sub: document.getElementById('res-sub').textContent, pos: parseInt(document.getElementById('res-pos').textContent, 10) }));
  const c4 = await cr();
  const prize = await page.evaluate((a) => Core.careerPrize(a.pos, a.n, a.len * a.laps, a.diff), { pos: res.pos, n: info.n, len: info.len, laps: info.laps, diff: info.diff });
  const got = c4.money - 6000, fl = /najhitrejšim krogom/.test(res.sub);
  T.check('the race pays: the prize for the place (+1.250 coins for the fastest lap; the KUNA S, under 50.000: x1) on the results screen, in the money; the upgrade raced',
    got === prize + (fl ? 1250 : 0) && got > 0 && new RegExp('Nagrada.*\\+' + String(got).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' 🪙 \\(imaš ').test(res.sub) && c4.races === 1 && info.upg.motor === 1,
    JSON.stringify({ res, prize, got, c4 }));

  // 5. a car bought (the money given for the test), raced
  await page.evaluate(() => { const c = window.__game.career; c.money = 41000; });
  await act('to-title'); await page.waitForTimeout(200); await act('to-car'); await page.waitForTimeout(200);
  await page.evaluate(async () => { const g = window.__game; while (Core.MODELS[g.S.car].id !== 'levs') { g.onAction('car-next'); await new Promise(r => setTimeout(r, 30)); } });
  await act('car-buy'); await page.waitForTimeout(150);
  const c5 = await cr(), k5 = await car();
  T.check('a car bought (the LEV S): 36.000 coins taken, in the garage, "Naprej"', c5.money === 5000 && c5.cars.includes('levs') && k5.act === 'to-track' && /V tvoji garaži/.test(k5.price), JSON.stringify({ c5, k5 }));
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-career')));
  T.check('the career kept in the browser', stored && stored.v === 1 && stored.money === 5000 && stored.cars.includes('levs') && stored.upg.kuna.motor === 1, JSON.stringify(stored));

  // 6. the career off: the free game (every car, free upgrades of its own); on again: all kept
  await act('to-title'); await page.waitForTimeout(150); await act('to-career'); await page.waitForTimeout(150); await act('career-toggle'); await page.waitForTimeout(150);
  await act('to-title'); await page.waitForTimeout(150);
  const b6 = await txt('btn-career');
  await act('to-car'); await page.waitForTimeout(200);
  await page.evaluate(async () => { const g = window.__game; while (Core.MODELS[g.S.car].id !== 'sokol') { g.onAction('car-next'); await new Promise(r => setTimeout(r, 30)); } });
  const k6 = await car();
  await page.evaluate(async () => { const g = window.__game; while (Core.MODELS[g.S.car].id !== 'kuna') { g.onAction('car-next'); await new Promise(r => setTimeout(r, 30)); } g.onAction('to-upg'); await new Promise(r => setTimeout(r, 150)); });
  const u6 = await page.evaluate(() => [...document.querySelectorAll('[data-upg="motor"] button')].map(b => b.textContent + (b.classList.contains('sel') ? '*' : '')).join(','));
  T.check('career off: every car raced freely (no price), the free game\'s own upgrades (stock)', b6 === 'Kariera' && k6.act === 'to-track' && k6.cls.includes('off') && /Serijski\*/.test(u6) && !/🪙|€/.test(u6), JSON.stringify({ b6, k6, u6 }));
  await act('upg-done'); await act('to-title'); await page.waitForTimeout(150); await act('to-career'); await page.waitForTimeout(150); await act('career-toggle'); await page.waitForTimeout(150);
  const c7 = await cr();
  T.check('career on again: the money, the garage and the upgrades kept', c7.on && c7.money === 5000 && c7.cars.join() === 'kuna,levs' && c7.upg.kuna.motor === 1, JSON.stringify(c7));

  // 7. a career saved by an older build with the retired model at index 5 in the garage (bought, upgraded): it loads with the LEV S in
  //    its place, its upgrades kept; one with both: the LEV S once, the better level of each part; the garage lists the LEV S once
  const reload = async (saved) => {
    await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), saved); await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 120000 });
    await act('to-career'); await page.waitForTimeout(200);
    return page.evaluate(() => { const c = window.__game.career, cars = [...document.querySelectorAll('#career-garage .gcar')];
      return { cars: c.cars.slice(), upg: JSON.parse(JSON.stringify(c.upg)), money: c.money, lev: cars.filter(e => e.querySelector('b').textContent === 'LEV S').map(e => e.classList.contains('own')), n: cars.length,
        all: Core.MODELS.filter(m => !m.retired).length }; });
  };
  const U = (motor, gume, zavore, aero) => ({ motor, gume, zavore, aero });
  const m1 = await reload({ v: 1, on: true, money: 1234, earned: 0, races: 0, wins: 0, cars: ['kuna', 'p206'], upg: { kuna: U(1, 0, 0, 0), p206: U(2, 1, 0, 3) } });
  T.check('a saved career owning the retired model: the LEV S in its place, its upgrades kept (Motor 2, Gume 1, Aero 3), no trace of the old id; the garage lists the LEV S once (in it) and every car in use once',
    m1.cars.join() === 'kuna,levs' && JSON.stringify(m1.upg.levs) === JSON.stringify(U(2, 1, 0, 3)) && !('p206' in m1.upg) && m1.upg.kuna.motor === 1 && m1.money === 1234 && m1.lev.join() === 'true' && m1.n === m1.all, JSON.stringify(m1));
  const m2 = await reload({ v: 1, on: true, money: 50, earned: 0, races: 0, wins: 0, cars: ['kuna', 'levs', 'p206'], upg: { kuna: U(0, 0, 0, 0), levs: U(1, 3, 0, 0), p206: U(2, 1, 2, 0) } });
  T.check('a saved career owning both the LEV S and the retired model: the LEV S once, the better level of each part (Motor 2, Gume 3, Zavore 2)',
    m2.cars.join() === 'kuna,levs' && JSON.stringify(m2.upg.levs) === JSON.stringify(U(2, 3, 2, 0)) && !('p206' in m2.upg) && m2.lev.join() === 'true', JSON.stringify(m2));

  // 8. the path of 1.0 (js/kariera.js; part B): the view (stage 1 open, stage 2 locked); a cup of stage 2 refused; the stage 1 circuit
  //    cup kept with all but its last round (the player first in each), continued from the bridge: its last track on the championship's
  //    engine; driven to the finish: the cup's place, its reward paid and shown, the save still v 1 with its path
  const v8 = await page.evaluate(() => window.__game.kariera());
  T.check('the path: stage 1 open (its events open), stage 2 locked', v8 && v8.stopnja === 1 && v8.stopnje[0].odprta && v8.stopnje[0].pokali.filter(c => c.kind !== 'razred').every(c => c.stanje === 'odprt') && v8.stopnje[1] && !v8.stopnje[1].odprta && v8.stopnje[1].pokali[0].stanje === 'zaklenjen', JSON.stringify(v8 && v8.stopnje.slice(0, 2)));
  const lock = await page.evaluate(async (id) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'kuna'); const ok = g.karieraStart(id); await new Promise(r => setTimeout(r, 150)); return { ok, toast: document.getElementById('toast').textContent, champ: localStorage.getItem('tdgp-champ') }; }, v8.stopnje[1].pokali[0].id);
  T.check('a cup of stage 2 refused (a toast, no championship)', lock.ok === false && /zaklenjen/.test(lock.toast) && !lock.champ, JSON.stringify(lock));
  const cup = v8.stopnje[0].pokali.find(c => c.vrsta === 'krog' && c.kind === 'pokal'), n = cup.tracks.length;   // (the circuit cup, not stage 1's single races: kind 'dirka' comes first)
  await page.evaluate(([cup, n]) => localStorage.setItem('tdgp-champ', JSON.stringify({ v: 1, id: cup.id, diff: cup.diff, car: 'kuna', n: 19, rounds: cup.tracks.slice(0, n - 1).map(t => ({ track: t, order: [Core.PLAYER_KEY], rain: 0 })) })), [cup, n]);
  await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 120000 });
  const exp = await page.evaluate((id) => { const c = window.__game.career, P = Kariera.pot(Core.TRACKS, Core.CATS), cats = [...new Set(c.cars.map(i => Core.MODELS.find(m => m.id === i).cat))];
    return [1, 2, 3, 4].map(pl => Kariera.poPokalu(c, id, pl, P, cats).nagrade.reduce((a, x) => a + x.amount, 0)); }, cup.id);
  const go = await page.evaluate((id) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'kuna'); return { ok: g.karieraStart(id), money: g.career.money }; }, cup.id);
  await page.waitForFunction((t) => { const g = window.__game; return !!(g.race && g.race.track.def.id === t && g.race.champ); }, cup.tracks[n - 1], { timeout: 90000 });
  await driveToResults(page);
  const r8 = await page.evaluate((id) => { const g = window.__game, c = g.career, s = JSON.parse(localStorage.getItem('tdgp-career'));
    return { place: g.race.champ.place, sub: document.getElementById('res-sub').textContent, money: c.money, best: c.pot && c.pot.pokali[id], v: s.v, saved: s.pot && s.pot.pokali[id] }; }, cup.id);
  T.check('the stage 1 cup continued from the bridge, its last round driven: its place kept in the path (and in the save, still v 1), its reward paid and on the results screen',
    go.ok && r8.place >= 1 && r8.place <= 4 && r8.best === r8.place && r8.saved === r8.place && r8.v === 1 && r8.money - go.money >= exp[r8.place - 1] && (exp[r8.place - 1] === 0 || /Pokal/.test(r8.sub)),
    JSON.stringify({ go, r8, exp }));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
