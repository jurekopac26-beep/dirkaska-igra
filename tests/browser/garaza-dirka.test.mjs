// The garage's car in the race with the career off (Matej 5. 12. 2026, garaza-dirka-0512): what the garage changes on the car is on it in
// the race too, in every race of the player's own car, the career on or not:
//  1. the garage (garaza.html, opened from Single race: the free set) paints the car blue, fits the springs (vzmeti 16), its number 42: kept
//     in the free set (tdgp-prosto, garage.cars), no career made
//  2. the garage opened again from the game with another colour in its address (the settings' red): its own paint kept, not overwritten
//  3. the game's race on the test circuit: the car blue, the springs on it (5 cm lower), number 42
//  4. the run from the police on Vršič: the same car;  5. mission 06 in the JELEN GT: the JELEN GT from the garage (its paint, part, number)
//  6. an old career with a retired car (B385): what the garage kept of it (paint, parts, stripes, number, wear, damage) is its heir's, in the
//     garage and in the game (the garage never opened too), in the garage's own profiles too; the second opening changes nothing
//   node tests/browser/garaza-dirka.test.mjs [dirka|dedici]   (1-5 or 6 alone; none: both)
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('garaza-dirka'), DEL = process.argv[2] || '';
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'levs', carV: 3, color: 0 }, { width: 640, height: 360 });
  if (DEL !== 'dedici') {
  // 1. the garage paints the car and fits a part
  await page.goto(srv.base + '/garaza.html?car=levs&color=d81f2a&prosto=1');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const g1 = await page.evaluate(() => {
    const G = window.__garage; G.hold = true;
    G.paintNow(2); G.S.cars.levs.num = 42; G.fit('vzmeti', [3, 3]);   // (the number saved with the part)
    const k = JSON.parse(localStorage.getItem('tdgp-prosto') || 'null'), r = k && k.garage && k.garage.cars && k.garage.cars.levs;
    return { mode: G.S.mode, on: k && k.on, color: r && r.color, deli: r && r.deli, num: r && r.num };
  });
  T.check('the garage keeps the paint, the part and the number in the free set', g1.mode === 'game' && !g1.on && g1.color === 2 && g1.deli && g1.deli.vzmeti === 16 && g1.num === 42, JSON.stringify(g1));

  // 2. opened again with the settings' red in its address: the garage's blue kept
  await page.goto(srv.base + '/garaza.html?car=levs&color=d81f2a&prosto=1');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const g2 = await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-prosto')); return { shown: window.__garage.S.cars.levs.color, kept: k.garage.cars.levs.color }; });
  T.check('the garage opened again from the game: its own paint kept, not the address\' colour', g2.shown === 2 && g2.kept === 2, JSON.stringify(g2));

  // 2b. a wrecked car painted: the paint mends the body, so the race's dents and broken glass go too (its save and the car shown)
  const g3 = await page.evaluate(() => {
    const G = window.__garage, c = G.S.cars.jelen; G.hold = true; G.pickCar('jelen'); G.advance(6);
    c.own = true; c.cond.body = 0.2; c.wreck = { d: [[1.8, 0.2, 0.6], [1.6, -0.5, 0.6]], dz: [1, 0.8, 0.8, 0.5] };
    let n = 0; const f = Render.garageWreck; G.doPaint(c.color === 1 ? 2 : 1); Render.garageWreck = function () { n++; return f.apply(this, arguments); };
    G.advance(40); Render.garageWreck = f;
    return { car: G.S.car, body: c.cond.body, wreck: !!c.wreck, drawn: n };
  });
  T.check('a wrecked car painted: the body mended, no dents left in its save or on the car', g3.car === 'jelen' && g3.body === 1 && !g3.wreck && g3.drawn === 0, JSON.stringify(g3));

  // 3. the race: the garage's car
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
  await startTrack(page, PROGA);
  const r = await page.evaluate(() => { const g = window.__game, P = g.race.player; return { id: P.m.id, color: P.color, deli: P.deli, low: P.dLower, num: P.num, menu: g.S.color }; });
  T.check('the race with the career off: the car in the garage\'s paint (blue), not the settings\' red', r.id === 'levs' && r.color === 0x1c5fd6, JSON.stringify({ id: r.id, color: (r.color >>> 0).toString(16) }));
  T.check('the race with the career off: the garage\'s part on the car (the springs 5 cm lower), its number', r.deli && r.deli.vzmeti === 16 && r.low === 0.05 && r.num === 42, JSON.stringify({ deli: r.deli, low: r.low, num: r.num }));

  // 4. the run from the police on Vršič: the same garage car
  const pol = await page.evaluate(async () => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.resume(); g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(300);
    document.querySelector('[data-track="vrsic"] .tc-mode button[data-v="police"]').click(); await wait(200);
    g.onAction('start'); for (let k = 0; k < 1200 && !(g.race && g.race.track.def.id === 'vrsic' && g.race.pol); k++) await wait(100);
    const P = g.race.player; return { pol: !!g.race.pol, id: P.m.id, color: P.color, deli: P.deli, low: P.dLower, num: P.num };
  });
  T.check('the run from the police with the career off: the garage\'s car (blue, the springs, number 42)', pol.pol && pol.id === 'levs' && pol.color === 0x1c5fd6 && pol.deli && pol.deli.vzmeti === 16 && pol.low === 0.05 && pol.num === 42, JSON.stringify(Object.assign(pol, { color: (pol.color >>> 0).toString(16) })));

  // 5. a mission in a car of the game's own (06, the JELEN GT): that car from the garage, its paint, part and number
  await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-prosto')); k.garage.cars.jelen = { deli: { vzmeti: 16 }, color: 2, stripe: true, cond: {}, have: {}, num: 7 }; localStorage.setItem('tdgp-prosto', JSON.stringify(k)); });
  await page.goto(srv.base + '/index.html?misija=06');
  await page.waitForFunction(() => window.__game && window.__game.race && typeof Missions !== 'undefined' && Missions.run && window.__game.phase !== 'none', null, { timeout: 240000 });
  const m = await page.evaluate(() => { const P = window.__game.race.player, k = JSON.parse(localStorage.getItem('tdgp-prosto')); return { on: k.on, id: P.m.id, color: P.color, deli: P.deli, low: P.dLower, num: P.num }; });
  T.check('a mission with the career off: its car (JELEN GT) from the garage (blue, the springs, number 7)', !m.on && m.id === 'jelen' && m.color === 0x1c5fd6 && m.deli && m.deli.vzmeti === 16 && m.low === 0.05 && m.num === 7, JSON.stringify(Object.assign(m, { color: (m.color >>> 0).toString(16) })));
  }
  if (DEL !== 'dirka') {
  // 6. an old career with a retired car: each of them alone
  const put = (c, ap) => page.evaluate(([c, ap]) => { localStorage.setItem('tdgp-career', JSON.stringify(c)); if (ap) localStorage.setItem('apex-garage', JSON.stringify(ap)); else localStorage.removeItem('apex-garage'); }, [c, ap || null]);
  const kept = () => page.evaluate(() => localStorage.getItem('tdgp-career'));
  // (opened from the game with the settings' red in the address: the garage saves itself at once)
  const garage = async (q) => { await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); return page.evaluate(() => JSON.parse(JSON.stringify(window.__garage.S))); };
  const game = async () => { await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 }); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const L0 = { motor: 0, gume: 0, zavore: 0, aero: 0 }, W = { d: [[1.5, 0.2, 0.5]], lo: [1, 0, 0, 0], wo: [], lost: ['ni_dela'], rf: 0 };
  // (a part the garage does not know and a broken list among its own: no error)
  const old = () => ({ deli: { vzmeti: 16, neznan: 3 }, color: 7, stripe: false, sc: 4, num: 42, cond: { clean: 0.5, body: 0.6, engine: 0.7 }, have: { vzmeti: [15, 16], krilo: [2], neznan: [1], maska: 'x' }, wreck: W });
  const career = (cars, gc, o) => Object.assign({ v: 1, on: true, money: 5000, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: Array(12).fill(100) }, cars, upg: Object.fromEntries(cars.map(id => [id, L0])), garage: { car: cars[cars.length - 1], cars: gc } }, o);
  const isOld = (k) => !!k && k.color === 7 && k.stripe === false && k.sc === 4 && k.num === 42 && same(k.cond, { clean: 0.5, body: 0.6, engine: 0.7 }) && same(k.wreck, W) && same(k.have.vzmeti, [15, 16]) && same(k.have.krilo, [2]);
  const retired = await page.evaluate(() => Core.MODELS.filter(m => m.retired).map(m => [m.id, Core.heirOf(m).id]));
  for (const [id, h] of retired) {
    await put(career(['kaze', id], { kaze: { deli: {}, color: 3, stripe: true, cond: {}, have: {} }, [id]: old() }));
    const a = await garage('?car=' + h + '&color=d81f2a'), k1 = await kept(), c1 = JSON.parse(k1).garage.cars, b = await garage('?car=' + h + '&color=d81f2a'), k2 = await kept();
    T.check(id + ' in an old career, the garage opened: its paint, parts, stripes, number, wear and damage on its heir (' + h + '), shown and saved; the second opening changes nothing',
      a.cars[h].own && isOld(a.cars[h]) && same(a.cars[h].parts.vzmeti, [3, 3]) && isOld(c1[h]) && c1[h].deli.vzmeti === 16 && !(id in c1) && c1.kaze.color === 3 && k1 === k2 && same(a.cars, b.cars), JSON.stringify({ shown: a.cars[h], saved: c1[h] }));
  }
  // both cars with data of their own: the heir's stay, the parts bought are both's; an old one not an object: passed over; one rented
  const own = { deli: { vzmeti: 4 }, color: 5, stripe: true, num: 9, cond: { clean: 0.9, body: 0.9, engine: 0.9 }, have: { vzmeti: [4], krilo: [2] } };
  const both = career(['ris', 'vortex'], { vortex: old(), ris: own, pico: null, strega: 'x' }, { rent: { id: 'strega' } });
  const isBoth = (k) => k.color === 5 && k.num === 9 && k.stripe && !k.wreck && k.cond.body === 0.9 && same([...k.have.vzmeti].sort((x, y) => x - y), [4, 15, 16]) && same(k.have.krilo, [2]);
  await put(both);
  const b1 = await garage('?car=ris'), kb = await kept(), b2 = await garage('?car=ris');
  T.check('both cars with data of their own: the heir\'s paint, number, parts fitted and wear, the parts bought of both once; the rented one its heir; again the same',
    isBoth(b1.cars.ris) && same(b1.cars.ris.parts, { vzmeti: [0, 3] }) && b1.rent === 'merjasec' && same(b1.cars, b2.cars) && kb === await kept() && !/vortex|pico|strega/.test(JSON.stringify(JSON.parse(kb).garage)), JSON.stringify({ k: b1.cars.ris, rent: b1.rent }));
  // the garage never opened: the game alone, a race in it (its wear saved), then the garage
  await put(career(['kaze', 'vortex'], { vortex: old() }, { rent: { id: 'strega' } }));
  await game();
  const g6 = await page.evaluate(() => { const c = window.__game.career; return JSON.parse(JSON.stringify({ g: c.garage.cars, rent: c.rent, cars: c.cars })); });
  T.check('the game alone, the garage never opened: the heir has it all, no old id left, the rented car its heir', isOld(g6.g.ris) && g6.g.ris.deli.vzmeti === 16 && !('vortex' in g6.g) && g6.rent.id === 'merjasec' && g6.cars.includes('ris'), JSON.stringify(g6));
  await page.evaluate(() => { localStorage.removeItem('tdgp-champ'); window.__game.karieraStart('k-asia', 1, ['ris']); });   // (the career's race: the career's car)
  await page.waitForFunction(() => { const r = window.__game.race; return r && r.champ && r.player && r.player.m.id === 'ris'; }, null, { timeout: 120000 });
  const r6 = await page.evaluate(() => { const P = window.__game.race.player; return { id: P.m.id, color: P.color, deli: P.deli, num: P.num, w: Core.wreckOf(P) }; });   // (not P.dents: used up as they are drawn)
  T.check('its race in the career: the heir in the old car\'s paint, with its part, number and dents', r6.id === 'ris' && r6.color === 0x8e3bd6 && r6.deli && r6.deli.vzmeti === 16 && r6.num === 42 && r6.w && same(r6.w.d, W.d) && same(r6.w.lo, W.lo), JSON.stringify(r6));
  // the heir raced before the garage was opened (its entry only what the race makes: B432), a broken save's keys among the old car's parts
  const raced = JSON.stringify(career(['ris'], { vortex: old(), ris: { deli: {}, color: 5, stripe: true, cond: { clean: 0.9, body: 0.95, engine: 0.98 }, have: {} } })).replace('"neznan":3', '"neznan":3,"constructor":2,"__proto__":3').replace('"neznan":[1]', '"neznan":[1],"constructor":[1],"__proto__":[2]');
  const putRaw = (s) => page.evaluate((s) => { localStorage.setItem('tdgp-career', s); localStorage.removeItem('apex-garage'); }, s);
  await putRaw(raced); await game();
  const g7 = await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.career ? window.__game.career.garage.cars : null)));
  await putRaw(raced);
  const b7 = await garage('?car=ris'), k7 = await kept(), b8 = await garage('?car=ris'), k8 = await kept();
  const isRaced = (k) => !!k && k.color === 5 && k.num === 42 && k.cond.engine === 0.98 && !k.wreck && same(k.have.vzmeti, [15, 16]);
  T.check('the heir only raced, never in the garage, and broken keys in the save: the game and the garage load, the old car\'s parts and number on it, its own paint and wear; the second opening changes nothing',
    g7 && isRaced(g7.ris) && g7.ris.deli.vzmeti === 16 && !('vortex' in g7) && isRaced(b7.cars.ris) && same(b7.cars.ris.parts.vzmeti, [3, 3]) && same(b7.cars, b8.cars) && k7 === k8, JSON.stringify({ g: g7 && g7.ris, k: b7.cars.ris }));
  // no retired car: the career as it was, to the letter
  const plain = career(['kaze', 'ris'], { ris: own, kaze: old() }, { rent: { id: 'merjasec' } });
  T.check('a career with no retired car: passed through unchanged', await page.evaluate((c) => { const s = JSON.stringify(c); Core.heirGarage(c); return JSON.stringify(c) === s; }, plain));
  // the garage's own profile (apex-garage): the old car owned, its heir only listed; then both owned
  const ap = (o, h) => ({ v: 2, g: 1, mode: 'full', money: 100, car: 'strega', lang: 'sl', guide: 1, cars: { levs: Object.assign({ own: true }, own), strega: Object.assign({ own: o }, old()), merjasec: Object.assign({ own: h }, own) } });
  await put(plain, ap(true, false)); const p1 = await garage('?car=merjasec'), p2 = await garage('?car=merjasec');
  await put(plain, ap(true, true)); const p3 = await garage('?car=merjasec');
  T.check('the garage\'s own profile: the old car\'s heir owned, with its paint, number, parts and wear, the same when opened again; both owned: the heir\'s stay, the parts bought of both',
    p1.mode === 'full' && p1.car === 'merjasec' && p1.cars.merjasec.own && p1.cars.merjasec.color === 7 && p1.cars.merjasec.num === 42 && same(p1.cars.merjasec.parts.vzmeti, [3, 3]) && same(p1.cars, p2.cars) && isBoth(p3.cars.merjasec) && p3.cars.merjasec.own, JSON.stringify({ a: p1.cars.merjasec, b: p3.cars.merjasec }));
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
