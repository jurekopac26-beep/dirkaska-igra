// The damage one and the same in the garage, the menu and the race with the garage left in a test profile (Veteran), the career on or off:
// since 30. 12. 2026 the player is in the career only from its map (kv, race(true)); outside it the cars are the look's own (tdgp-prosto)
// (the review of 24. 12. 2026; js/garage.js karIn, karOut; js/game.js skodaKaze, skodaBrez, vidCar; js/shramba.js skodaCista):
//  1. the career on, the car the career's own: the career's damage in the menu, in the race and in the garage; Popravi for the career's price
//     (the same as on Kariera), from the career's coins; too few coins: nothing repaired; then all three whole, the profile's own car as it was
//  2. the career off: the profile's damage alone; a race ended (KONEC IGRE) adds to it, never the career's old damage; the career untouched
//  3. a broken record (a field of a wrong type): the menu draws the car all the same
//  4. the career's rented car takes nothing of the profile's: neither the paint nor the number, the stripes, the parts
//  5. a car the profile (Začetnik) has not bought: painted in the garage it is that colour in the menu and in the race, with no career, the
//     career off and on; the career off: the career's dents neither shown nor changed by a race
//   node tests/browser/garaza-kariera-skoda.test.mjs
// @run 280 s
// @run with ^js\/(menu-car|game|garage|shramba)\.js$
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('garaza-kariera-skoda'), ID = 'ris', BLUE = 0x1c5fd6, S = JSON.stringify;
const rec = (lz, o = {}) => ({ dmg: 0.2, cona: {}, lost: [], kolesa: [false, false, false, false], praske: 0.1, dirka: Object.assign({ k: 0, blato: 0, scr: 0, udarci: [{ lx: 0.2, lz, amt: 0.5 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.2, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] }, o) });
const KAR = rec(1.6), PRO = rec(-1.5);   // (the career's dent in front, the profile's behind)
const COND = { clean: 1, body: 0.6, engine: 1 }, PCOND = { clean: 1, body: 0.9, engine: 1 };
const WRECK = { d: [[0.2, 1.6, 0.5]] };   // (as a career race keeps it beside the wear, Core.wreckOf: the race's dents are drawn from it)
const career = (o) => Object.assign({ v: 1, on: true, money: 90000, cars: ['levs', ID], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: ID, cars: { [ID]: { deli: {}, color: 0, stripe: true, cond: COND, have: {}, num: 7, wreck: WRECK } } }, skoda: { [ID]: KAR } }, o);
const garage = (mode, cars) => ({ v: 2, g: 1, mode, vm: 99, money: 500000, car: ID, lang: 'sl', sound: false, demo: false, guide: 1, flag: '', cars: cars || { levs: { own: true }, [ID]: { own: true, color: 2, num: 42, stripe: true, deli: { vzmeti: 16 }, cond: PCOND } } });
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: PROGA, crV: 0, carV: 3, carId: ID, color: 6 };
const init = 'if (!localStorage.getItem("t-gp")) { localStorage.setItem("t-gp", "1"); localStorage.setItem("tdgp-settings", ' + S(S(SET)) + '); }';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 700 }, { menu: true, init });
  // (what is saved changed on a bare picture of the same address: the game leaving writes its own once more)
  const put = async (o) => { await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp'); await page.evaluate((o) => { localStorage.removeItem('tdgp-prosto'); for (const k in o) if (o[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(o[k])); }, o); };
  const open = async (o) => { await put(o || {}); await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game, null, { timeout: 180000 }); };
  const saved = () => page.evaluate((id) => { const g = (k) => JSON.parse(localStorage.getItem(k) || 'null'), k = g('tdgp-career'), v = g('tdgp-skoda') || {}, a = g('apex-garage'); return { k, a, kar: k && k.skoda && k.skoda[id] || null, vid: v[id] || null, pro: a && a.cars && a.cars[id] || null }; }, ID);
  const yard = async (id) => {
    await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 90000 });
    await page.click('[data-act="single"] >> visible=true');
    await page.waitForFunction((id) => window.MenuCar && MenuCar.info().drawn && MenuCar.look() && MenuCar.look().id === id, id, { timeout: 20000 }).catch(() => null);
    return page.evaluate(() => { const l = MenuCar.look(); if (!l) return null; const p = l.key.split('|'), s = p.slice(5).join('|'); return { id: l.id, color: +p[1], num: +p[2], deli: p[4], sum: l.sum, ud: s ? (JSON.parse(s).udarci || []).map(e => e.lz) : [] }; });
  };
  // the car the menu shows in the career (its map, js/menu.js): there is no yard there, so what the yard's car would get
  const kv = () => page.evaluate(() => { const g = window.__game; g.vKarieri(true); const c = g.menuCar(), s = c.skoda; g.vKarieri(false); return { id: c.id, color: c.hex, num: c.num, deli: JSON.stringify(c.deli || null), ud: s ? ((s.dirka || s).udarci || []).map(e => e.lz) : [] }; });
  const race = async (kar) => {
    await page.evaluate((kar) => { const g = window.__game; g.S.track = PROGA; if (kar) g.karieraZacni(); g.onAction('start'); }, !!kar);
    await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.phase !== 'none', null, { timeout: 120000 });
    return page.evaluate(async () => { const P = window.__game.race.player; let s = null; for (let k = 0; k < 20 && !((s = Render.stanjeOf(P)) && s.udarci.length); k++) await new Promise(r => setTimeout(r, 100));
      return { id: P.m.id, color: P.color, num: P.num || 0, deli: P.deli || null, dmg: +(P.dmg + P.dz.reduce((a, b) => a + b, 0)).toFixed(3), ud: s ? s.udarci.map(e => e.lz) : [] }; });
  };
  const garaza = async (o) => { await put(o || {}); await page.goto(srv.base + '/garaza.html?car=' + ID); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
    await page.evaluate(async (id) => { const g = __garage; g.hold = true; if (!g.G.cur || g.G.cur.M.id !== id) g.pickCar(id); for (let i = 0; i < 400 && (g.G.busy || !g.G.cur || g.G.cur.M.id !== id); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 10)); } }, ID); return gst(); };
  const gst = () => page.evaluate((id) => { const g = __garage, k = g.S.cars[id], b = document.getElementById('g-popravi'); return { mode: g.S.mode, money: g.S.money, body: k.cond.body, ud: k.skoda && k.skoda.dirka ? k.skoda.dirka.udarci.map(e => e.lz) : [], pop: !b.hidden, cena: b.hidden ? 0 : +b.textContent.replace(/\D/g, '') }; }, ID);
  const popravi = async () => { await page.evaluate(() => document.getElementById('g-popravi').click()); await page.waitForTimeout(300); return gst(); };
  const only = (a, z) => a.length === 1 && a[0] === z;

  // 1. the career on, Veteran, the car the career's own
  const g0 = await garaza({ 'tdgp-career': career(), 'apex-garage': garage('game'), 'tdgp-skoda': null });   // (the career's price, on Kariera)
  await open({ 'tdgp-career': career(), 'apex-garage': garage('vet'), 'tdgp-skoda': null });
  const m1 = await kv(), r1 = await race(true);
  T.check('1. the menu: the career\'s dent, in the profile\'s paint', !!m1 && only(m1.ud, 1.6) && m1.color === BLUE, S(m1));
  T.check('1. the race: the career\'s dent and wear', only(r1.ud, 1.6) && r1.dmg > 0, S(r1));
  const g1 = await garaza({ 'tdgp-career': career({ money: 1 }), 'apex-garage': garage('vet'), 'tdgp-skoda': null });
  T.check('1. the garage (Veteran): the career\'s dent and wear, Popravi for the career\'s price', g1.mode === 'vet' && only(g1.ud, 1.6) && g1.body === 0.6 && g1.pop && g0.cena > 1 && g1.cena === g0.cena, S({ g0, g1 }));
  const p0 = g1.pop ? await popravi() : g1, k0 = await saved();
  T.check('1. too few coins in the career: nothing repaired', p0.pop && only(p0.ud, 1.6) && k0.k.money === 1 && !!k0.kar, S({ p0, money: k0.k.money }));
  const g2 = await garaza({ 'tdgp-career': career(), 'apex-garage': garage('vet'), 'tdgp-skoda': { [ID]: KAR } }), p2 = g2.pop ? await popravi() : g2, k2 = await saved(), kc = k2.k.garage.cars[ID];
  T.check('1. Popravi: the career\'s coins less its price, the profile\'s as they were', g0.cena > 1 && k2.k.money === 90000 - g0.cena && p2.money === g2.money, S({ cena: g0.cena, money: k2.k.money, p: [g2.money, p2.money] }));
  T.check('1. ... the car whole in the career, the look\'s record with it', !k2.kar && !k2.vid && kc.cond.body === 1 && !p2.pop && !p2.ud.length, S({ kar: k2.kar, vid: k2.vid, cond: kc.cond, p2 }));
  T.check('1. ... the career\'s car, paint and the profile\'s own state otherwise as they were', S(k2.k.cars) === S(['levs', ID]) && kc.color === 0 && kc.num === 7 && !kc.deli.vzmeti && k2.pro.cond.body === 0.9 && k2.pro.color === 2 && !k2.pro.kar && !k2.pro.skoda, S({ kc, pro: k2.pro }));
  await open();
  const m2 = await kv(), r2 = await race(true);
  T.check('1. repaired: the menu\'s car whole', !!m2 && !m2.ud.length && !!m1 && m1.ud.length === 1, S({ m1, m2 }));
  T.check('1. repaired: the race starts whole', !r2.ud.length && r2.dmg === 0, S(r2));

  // 2. the career off
  const OFF = career({ on: false });
  await open({ 'tdgp-career': OFF, 'apex-garage': garage('vet'), 'tdgp-skoda': { [ID]: PRO } });
  const m3 = await yard(ID), r3 = await race();
  T.check('2. the career off: the profile\'s own dent alone, in the menu and in the race', !!m3 && only(m3.ud, -1.5) && only(r3.ud, -1.5) && r3.dmg === 0, S({ m3, r3 }));
  const over = () => page.evaluate(async () => { const g = window.__game, P = g.race.player, fr = () => new Promise(r => requestAnimationFrame(r));
    g.pause(); for (let k = 0; k < 4; k++) g.sim(1, true); await fr();
    P.dmg = 0.79; Core.applyDamage(P, 0.03, P.m.len * 0.5, 0); Core.applyDamage(P, 0.03, P.m.len * 0.5, 0);   // (a wheel off: garaza-skoda-nekupljen.test.mjs)
    for (let i = 0; i < 300 && g.screen !== 'over'; i++) g.sim(0.1, true); await fr(); await fr(); return g.screen; });
  const o = await over();
  const k3 = await saved(), zs = (s) => s && s.dirka ? s.dirka.udarci.map(e => e.lz) : [];
  T.check('2. the race over: the profile\'s record has the wreck on its own dent, nothing of the career\'s', o === 'over' && !!k3.vid && k3.vid.kolesa.some(Boolean) && zs(k3.vid).includes(-1.5) && !zs(k3.vid).includes(1.6), S({ o, ud: zs(k3.vid) }));
  T.check('2. ... the career\'s record, wear and coins as they were', S(k3.kar) === S(KAR) && S(k3.k.garage.cars[ID].cond) === S(COND) && k3.k.money === 90000 && k3.k.on === false, S({ kar: k3.kar, cond: k3.k.garage.cars[ID].cond }));
  const g3 = await garaza({ 'tdgp-career': OFF, 'apex-garage': garage('vet'), 'tdgp-skoda': { [ID]: PRO } });
  T.check('2. the garage: the profile\'s dent and wear', only(g3.ud, -1.5) && g3.body === 0.9, S(g3));

  // 3. broken records
  const before = errors.length;
  for (const [name, bad] of [['cd: 3, dz: null', { cd: 3, dz: null }], ['udarci: "x", lost: 5', { udarci: 'x', lost: 5 }], ['udarci: 7, lost: 7', { udarci: 7, lost: 7 }]]) {
    await open({ 'tdgp-career': career({ skoda: { [ID]: rec(1.6, bad) } }), 'apex-garage': garage('game'), 'tdgp-skoda': null });
    const m = await yard(ID);
    T.check('3. a broken record (' + name + '): the menu draws the car', !!m && m.id === ID && errors.length === before, S({ m, e: errors.slice(before, before + 2) }));
  }

  // 4. the career's rented car
  await open({ 'tdgp-career': career({ cars: ['levs'], rent: { id: ID }, skoda: {}, garage: { cars: {} } }), 'apex-garage': garage('vet'), 'tdgp-skoda': null });
  const m4 = await kv(), r4 = await race(true);
  T.check('4. the rented car: nothing of the profile\'s in the menu', !!m4 && m4.id === ID && m4.color !== BLUE && m4.num !== 42 && !m4.deli.includes('vzmeti'), S(m4));
  T.check('4. ... nor in the race', r4.id === ID && r4.color !== BLUE && r4.num !== 42 && !(r4.deli && r4.deli.vzmeti), S(r4));

  // 5. Začetnik (free) without the car
  const FREE = garage('free', { levs: { own: true }, [ID]: { own: false, color: 1, stripe: true, deli: {}, cond: { clean: 1, body: 1, engine: 1 } } });
  await garaza({ 'tdgp-career': null, 'apex-garage': FREE, 'tdgp-skoda': null });
  await page.evaluate(() => __garage.paintNow(2)); const k5 = await saved();
  T.check('5. the garage: the car not bought, painted', !!k5.pro && !k5.pro.own && k5.pro.color === 2, S(k5.pro));
  await open(); const m5 = await yard(ID), r5 = await race();
  T.check('5. no career: that paint in the menu and in the race', !!m5 && m5.color === BLUE && r5.color === BLUE, S({ m5, r5 }));
  await open({ 'tdgp-career': OFF, 'apex-garage': k5.a, 'tdgp-skoda': null }); const m6 = await yard(ID), r6 = await race();
  T.check('5. the career off, the car bought in it alone: the paint, none of its dents', !!m6 && m6.color === BLUE && r6.color === BLUE && !m6.ud.length && !r6.ud.length, S({ m6, r6 }));
  const o6 = await over(), k6 = await saved();
  T.check('5. ... a race over: the look\'s record has it, the career as it was', o6 === 'over' && !!k6.vid && !zs(k6.vid).includes(1.6) && S(k6.kar) === S(KAR) && S(k6.k.garage.cars[ID]) === S(OFF.garage.cars[ID]) && k6.k.money === 90000, S({ o6, ud: zs(k6.vid), kar: k6.kar, g: k6.k.garage.cars[ID] }));
  await open({ 'tdgp-career': career(), 'apex-garage': k5.a, 'tdgp-skoda': null }); const m7 = await kv(), r7 = await race(true);
  T.check('5. the career on: the profile\'s paint, the career\'s dents', !!m7 && m7.color === BLUE && r7.color === BLUE && only(m7.ud, 1.6) && only(r7.ud, 1.6), S({ m7, r7 }));
  T.check('no errors on the page', errors.length === 0, S(errors.slice(0, 3)));
} finally { await browser.close(); srv.close(); }
T.done();
