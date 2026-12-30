// The garage's car everywhere, in its test profiles too (the user, 24. 12. 2026: blue with its parts in the garage, orange without them in the
// menu and in the race): the profiles Začetnik, Polna igra and Veteran keep their cars apart from the career (apex-garage, js/garage.js), and
// the menu and the race draw the car as that garage has it (js/game.js vidCar), its parts there the look alone:
// since 30. 12. 2026 the career's cars, money and the garage's test profiles are the career's alone (the user: »V Single race vsi avti
// prosti. Kupovanje avtov velja samo za kariero.«): outside it every car is the player's, its look kept in tdgp-prosto; in it (from its map: kv,
// race(true), the garage opened from it) as before
//  1. outside the career: the garage from the menu, no profiles in it, another car than the menu's, blue, a part: the menu's yard, the race
//  2. the page opened again: the same car, the same paint and part in the menu and in the race; it starts as its last race left it (the dent
//     and the dirt drawn, its damage and driving a new car's); the car changed: the other car's own paint
//  3. the career on, with another paint and part of its own on that car: the test profile's look, the career's part's effect; the race's save
//     takes nothing of the profile's into the career
//  4. the garage's real profile again (Kariera): the career's own paint and part
//  5. the career on, a car the career has not bought but Veteran has, picked in the garage (the user, 25. 12. 2026: whichever car is picked,
//     the menu and the race keep the old one): in the menu, the race, the race started again, the page opened again; the career's save its
//     own; no championship with it; the car screen's words as its button's (in your garage, Naprej: no price of a car driven as it is)
//  6. then the garage on Kariera: a car of the career's again; a car not bought there, picked or left as the game's: no race with it
//  7. a car the test profile has only rented (Polna igra), in the career: the car screen says so, one race with it, given back in that
//     profile at the results, not raced again; outside the career it is free and that rent is left; the career's own rent stays the career's
//  8. TRUCK DEPOT: its race started again from the results in the truck lent again; back in the menu the player's car and the garage's rent
//     paid before it
//   node tests/browser/garaza-povsod.test.mjs
// @run 300 s
// @run with ^js\/(menu-car|game|garage|core)\.js$
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('garaza-povsod'), BLUE = 0x1c5fd6, GREEN = 0x2fa84f, RED = 0xd81f2a, ORANGE = 6;
const CAREER = { v: 1, on: false, money: 90000, cars: ['levs', 'ris'], upg: {}, earned: 0, races: 0, wins: 0, garage: { cars: {} } };
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: PROGA, crV: 0, carV: 3, carId: 'levs', color: ORANGE };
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
  // the car as the career's menu has it (no yard there): the same key as the yard's (js/menu-car.js)
  const kv = () => page.evaluate(() => { const g = window.__game; g.vKarieri(true); const c = g.menuCar(); g.vKarieri(false); return [c.id, c.hex, c.num || 0, c.stripe === undefined ? '' : c.stripe, c.deli ? JSON.stringify(c.deli) : ''].join('|'); });
  const race = async (kar) => {
    await page.evaluate((kar) => { const g = window.__game; g.S.track = PROGA; if (kar) g.karieraZacni(); g.onAction('start'); }, !!kar);
    await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.phase !== 'none', null, { timeout: 120000 });
    return page.evaluate(async () => { const P = window.__game.race.player, d0 = P.dirt0, dmg = P.dmg + P.dz.reduce((a, b) => a + b, 0);
      for (let k = 0, s; k < 100 && !((s = Render.stanjeOf(P)) && (s.k > 0 || s.udarci.length)) && d0; k++) await new Promise(r => setTimeout(r, 100));
      const s = Render.stanjeOf(P);
      return { id: P.m.id, color: P.color, deli: P.deli, num: P.num, mass: P.m.mass, base: Core.MODELS.find(m => m.id === P.m.id).mass, dirt0: d0 || 0, dmg, ud: s ? s.udarci.map(e => [e.lz, !!e.old]) : [] }; });
  };
  // (what a visit saved is changed on a bare picture of the same address: the game leaving writes its own once more)
  const open = async (f) => { await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp'); await page.evaluate(f); await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game, null, { timeout: 180000 }); };
  const is = (k, id, c, part) => !!k && k.startsWith(id + '|' + c + '|') && (part == null || k.includes(part));
  const S = JSON.stringify;

  // 1. outside the career
  const m0 = await yard('levs');
  await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
  const fr = await (await page.waitForSelector('#garaza', { state: 'attached' })).contentFrame();
  await fr.waitForFunction(() => window.__garage && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
  const g = await fr.evaluate(() => { const G = window.__garage; G.hold = true; const nacini = getComputedStyle(document.getElementById('g-modes')).display !== 'none' && !!document.getElementById('g-modes').offsetParent;
    if (G.S.car !== 'ris') { G.pickCar('ris'); G.advance(6); } G.paintNow(2); G.S.cars.ris.num = 42; G.fit('vzmeti', [3, 3]); G.advance(8);
    const r = { nacini, car: G.S.car, color: G.S.cars.ris.color, own: G.S.cars.ris.own }; for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); return r; });
  await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 });
  await page.waitForFunction(() => window.MenuCar && MenuCar.info().drawn && MenuCar.info().car === 'ris', null, { timeout: 60000 }).catch(() => null);
  const m1 = await page.evaluate(() => MenuCar.look().key), r1 = await race();
  T.check('1. the garage outside the career: no test profiles, the car picked and painted there', !g.nacini && g.own && g.car === 'ris' && g.color === 2 && m0.startsWith('levs|'), S({ g, m0 }));
  T.check('1. back in the menu: that car, its paint, number and part', is(m1, 'ris', BLUE + '|42', '"vzmeti":16'), m1);
  T.check('1. the race: the same car, its paint, number and part', r1.id === 'ris' && r1.color === BLUE && r1.num === 42 && !!r1.deli && r1.deli.vzmeti === 16, S(r1));
  const p1 = await page.evaluate(() => ({ p: JSON.parse(localStorage.getItem('tdgp-prosto')), k: localStorage.getItem('tdgp-career') }));
  T.check('1. kept outside the career, the career untouched', !!p1.p && p1.p.garage.cars.ris.color === 2 && JSON.parse(p1.k).money === 90000 && !(JSON.parse(p1.k).garage.cars || {}).ris, S(p1));

  // 2. opened again, with the last race's dent and dirt
  await open(() => { const p = JSON.parse(localStorage.getItem('tdgp-prosto')); p.skoda = { ris: { dmg: 0.2, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: { k: 0.3, blato: 0.1, scr: 0, udarci: [{ lx: 0.2, lz: 1.6, amt: 0.5 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.2, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] } } }; localStorage.setItem('tdgp-prosto', JSON.stringify(p)); });
  const m2 = await yard('ris'), r2 = await race();
  T.check('2. the page opened again: the same in the menu', is(m2, 'ris', BLUE + '|42', '"vzmeti":16'), m2);
  T.check('2. ... and in the race', r2.id === 'ris' && r2.color === BLUE && !!r2.deli && r2.deli.vzmeti === 16, S(r2));
  T.check('2. the last race\'s dent and dirt on the car at the start, its damage a new car\'s', r2.dirt0 === 0.3 && r2.ud.length === 1 && r2.ud[0][0] === 1.6 && r2.ud[0][1] && r2.dmg === 0, S(r2));
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'levs'; localStorage.setItem('tdgp-settings', JSON.stringify(s)); const p = JSON.parse(localStorage.getItem('tdgp-prosto')); p.garage.cars.levs = Object.assign({ deli: {}, stripe: true, cond: {}, have: {} }, p.garage.cars.levs, { color: 5 }); localStorage.setItem('tdgp-prosto', JSON.stringify(p)); });
  const m3 = await yard('levs'), r3 = await race();
  T.check('2. the car changed: the other car\'s own paint in the menu and in the race', is(m3, 'levs', GREEN) && r3.id === 'levs' && r3.color === GREEN && !r3.dirt0 && !r3.ud.length, S({ m3, r3 }));

  // 3. the career, the garage left in Veteran
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'ris'; localStorage.setItem('tdgp-settings', JSON.stringify(s));
    const k = JSON.parse(localStorage.getItem('tdgp-career')); k.on = true; k.garage = { car: 'ris', cars: { ris: { deli: { krilo: 2, vrata: 16 }, color: 0, stripe: true, cond: {}, have: {}, num: 7 } } }; localStorage.setItem('tdgp-career', JSON.stringify(k));
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'vet', vm: 99, money: 500000, car: 'ris', lang: 'sl', sound: false, demo: false, guide: 1, flag: '', cars: { levs: { own: true, color: 5 }, ris: { own: true, color: 2, num: 42, stripe: true, deli: { vzmeti: 16 }, cond: { clean: 1, body: 1, engine: 1 } } } })); });
  const m4 = await kv(), r4 = await race(true), k4 = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-career')).garage.cars.ris);
  T.check('3. the career: the test profile\'s paint, number and part in the menu and in the race', is(m4, 'ris', BLUE + '|42', '"vzmeti":16') && r4.color === BLUE && r4.num === 42 && !!r4.deli && r4.deli.vzmeti === 16 && !r4.deli.krilo, S({ m4, r4 }));
  T.check('3. ... the career\'s own paint and parts kept', k4.color === 0 && k4.num === 7 && k4.deli.krilo === 2 && k4.deli.vrata === 16 && !k4.deli.vzmeti, S(k4));

  // 4. the real profile again: the career's own look, the same effects as drawn in the test profile
  await open(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'ris' })));
  const m5 = await kv(), r5 = await race(true);
  T.check('4. the garage on Kariera: the career\'s own paint, number and parts', is(m5, 'ris', RED + '|7', '"krilo":2') && r5.color === RED && r5.num === 7 && r5.deli && r5.deli.krilo === 2, S({ m5, r5 }));
  T.check('4. the effects are the career\'s parts\' in both (the same mass)', r5.mass === r4.mass && r5.mass !== r5.base, S({ prej: r4.mass, zdaj: r5.mass, base: r5.base }));
  // 5. a car only the test profile has, the career on
  const doma = () => page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); return JSON.stringify({ cars: c.cars, upg: c.upg, money: c.money, cond: c.garage && c.garage.cars, rent: c.rent }); });
  // (the career c1 is c0: its cars, upgrades, coins and rent the same; the garage opened on Kariera fills in its records of the career's own
  // cars, so of these the look the career had, and none of a car the career does not have)
  const ista = (c0, c1) => { const a = JSON.parse(c0), b = JSON.parse(c1), k = (o) => S([o.cars, o.upg, o.money, o.rent]), v = (o) => S([o.color, o.stripe, o.num, o.deli]);
    return k(a) === k(b) && Object.keys(b.cond).every(id => a.cars.includes(id)) && Object.keys(a.cond).every(id => b.cond[id] && v(a.cond[id]) === v(b.cond[id])); };
  // (the garage from the career: the profile, the car picked, Izberi, back)
  const garaza = async (mode, id, barva) => {
    await page.evaluate(() => { const g = window.__game; g.vKarieri(true); g.onAction('menu-garage'); });
    const f = await (await page.waitForSelector('#garaza', { state: 'attached' })).contentFrame();
    await f.waitForFunction(() => window.__garage && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
    const r = await f.evaluate(([mode, id, barva]) => { const G = window.__garage; G.hold = true; if (G.S.mode !== mode) document.querySelector('#g-modes [data-mode="' + mode + '"]').click();
      if (G.S.car !== id) { G.pickCar(id); G.advance(6); } if (barva != null) { G.paintNow(barva); G.S.cars[id].num = 42; G.fit('vzmeti', [3, 3]); G.advance(8); }
      const go = document.getElementById('g-go'), r = { mode: G.S.mode, car: G.S.car, own: G.S.cars[id].own, act: go.dataset.act }; if (r.act === 'go') go.click();
      for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); return r; }, [mode, id, barva]);
    await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 });
    return r;
  };
  // (whether a race starts from here, without one from before)
  const poskus = () => page.evaluate(() => { const g = window.__game, r = g.race; g.S.track = PROGA; g.vKarieri(true); g.onAction('start'); return { car: Core.MODELS[g.S.car].id, ista: g.race === r, t: document.getElementById('toast') ? document.getElementById('toast').textContent : '' }; });
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'ris'; localStorage.setItem('tdgp-settings', JSON.stringify(s)); });
  await yard('ris'); const c0 = await doma(), g5 = await garaza('vet', 'kaze', 2), m6 = await kv();
  T.check('5. a car only Veteran has: picked in the garage', g5.mode === 'vet' && g5.car === 'kaze' && g5.own && g5.act === 'go' && !JSON.parse(c0).cars.includes('kaze'), S({ g5, c0 }));
  T.check('5. in the menu: that car, its paint, number and part', is(m6, 'kaze', BLUE + '|42', '"vzmeti":16'), m6);
  const videz = (r) => r.id === 'kaze' && r.color === BLUE && r.num === 42 && !!r.deli && r.deli.vzmeti === 16 && r.mass === r.base;
  const r6 = await race(true); T.check('5. the race: that car, its look; stock (its model\'s mass)', videz(r6), S(r6));
  const r7 = await page.evaluate(() => { const g = window.__game, r = g.race; g.onAction('restart'); const P = g.race.player; return { nova: g.race !== r, id: P.m.id, color: P.color }; });
  T.check('5. the race started again: that car', r7.nova && r7.id === 'kaze' && r7.color === BLUE, S(r7));
  await open(() => 0); const m7 = await kv(), r8 = await race(true);
  T.check('5. the page opened again: the same in the menu and in the race', is(m7, 'kaze', BLUE + '|42', '"vzmeti":16') && videz(r8), S({ m7, r8 }));
  T.check('5. the career as it was: its cars, upgrades, coins, the garage\'s cars', ista(c0, await doma()), S({ c0, c1: await doma() }));
  const pr = await page.evaluate(() => { const g = window.__game, r = g.race; g.onAction('champ-go'); return { nova: !!g.race && g.race !== r, champ: localStorage.getItem('tdgp-champ') }; });
  T.check('5. no championship with it', !pr.nova && (!pr.champ || pr.champ === 'null'), S(pr));

  const zaslon = () => page.evaluate(() => { window.__game.karieraZacni(); window.__game.onAction('to-car'); const p = document.getElementById('car-price'), n = document.getElementById('car-next'); return { cena: p.textContent, own: p.classList.contains('own'), gumb: n.textContent, act: n.dataset.act }; });
  await open(() => 0); const z5 = await zaslon();
  T.check('5. the car screen: in your garage, Naprej (no price)', /^V tvoji garaži/.test(z5.cena) && z5.own && z5.act === 'to-track' && z5.gumb === 'Naprej', S(z5));

  // 6. the garage on Kariera
  await open(() => 0); await yard('kaze');
  const g6 = await garaza('game', 'muscle'), m8 = await kv(), p6 = await page.evaluate(() => Core.MODELS[window.__game.S.car].id);
  T.check('6. the garage on Kariera: a car not bought there does not come, a car of the career\'s does', g6.mode === 'game' && !g6.own && g6.act !== 'go' && p6 === 'levs' && m8.startsWith('levs|'), S({ g6, p6, m8 }));
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'kaze'; delete s.car; localStorage.setItem('tdgp-settings', JSON.stringify(s)); });
  const p7 = await poskus(); await page.waitForTimeout(1500);
  T.check('6. ... and no race with a car not bought', p7.car === 'kaze' && p7.ista && await page.evaluate(() => !window.__game.race || window.__game.race.player.m.id !== 'kaze'), S(p7));
  T.check('6. the career as it was', ista(c0, await doma()), await doma());

  // 7. a car rented in Polna igra: for one race
  const rez = () => page.evaluate(() => { const g = window.__game; g.onAction('over-res'); const a = JSON.parse(localStorage.getItem('apex-garage')), c = JSON.parse(localStorage.getItem('tdgp-career')), r = g.race;
    g.onAction('restart'); return { avto: r.player.m.id, najem: a.rent, avti: Object.keys(a.cars).length, barva: a.cars.kaze.color, denar: a.money, kariera: c.rent || null, nova: g.race !== r }; });
  const najem = async (on, rent) => { await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp'); await page.evaluate(([on, rent]) => {
    const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'kaze'; delete s.car; localStorage.setItem('tdgp-settings', JSON.stringify(s));
    const k = JSON.parse(localStorage.getItem('tdgp-career')); k.on = on; if (rent) k.rent = { id: rent }; else delete k.rent; localStorage.setItem('tdgp-career', JSON.stringify(k));
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'full', money: 9000, car: 'kaze', rent: 'kaze', cars: { levs: { own: true, color: 0 }, kaze: { own: false, color: 2 } } })); }, [on, rent]); await open(() => 0); };
  const vrnjen = (r) => r.avto === 'kaze' && r.najem === null && r.avti === 2 && r.barva === 2 && r.denar === 9000;
  await najem(true); const z7 = await zaslon(), r9 = await race(true), v7 = await rez();
  T.check('7. rented in the test profile, the career on: the car screen says so', /^Najet za eno dirko/.test(z7.cena) && z7.own && z7.act === 'to-track', S(z7));
  T.check('7. ... raced, given back at the results, the rest of the profile as it was; not raced again', r9.id === 'kaze' && vrnjen(v7) && !v7.nova, S({ r9, v7 }));
  await najem(false); await race(); const v8 = await rez();
  T.check('7. outside the career: driven free, the profile\'s rent left as it was', v8.avto === 'kaze' && v8.najem === 'kaze' && v8.avti === 2 && v8.denar === 9000 && v8.nova, S(v8));
  await najem(true, 'kaze'); await race(true); const v9 = await rez();
  T.check('7. the career\'s own rent of that car: the career\'s given back, the profile\'s kept', v9.najem === 'kaze' && v9.kariera === null, S(v9));

  // 8. TRUCK DEPOT, with a rent paid in the career's garage before
  await open(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.carId = 'levs'; delete s.car; localStorage.setItem('tdgp-settings', JSON.stringify(s)); localStorage.removeItem('apex-garage');
    const k = JSON.parse(localStorage.getItem('tdgp-career')); k.on = true; k.rent = { id: 'kaze' }; localStorage.setItem('tdgp-career', JSON.stringify(k)); });
  const naj = () => page.evaluate(() => { const g = window.__game, r = JSON.parse(localStorage.getItem('tdgp-career')).rent; return { avto: Core.MODELS[g.S.car].id, cat: Core.MODELS[g.S.car].cat, dirka: g.race && g.race.player.m.id, najem: r ? r.id : null }; });
  const ok8 = await page.evaluate(() => { window.__game.karieraZacni(); const m = window.__game.kariera().mesta; return m.start(m.depo.dirke[0].id); });
  await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.phase !== 'none', null, { timeout: 120000 });
  const d1 = await naj(), d2 = await page.evaluate(() => { const g = window.__game, r = g.race; g.onAction('over-res'); g.onAction('restart'); return g.race !== r; }), d3 = await naj();
  T.check('8. TRUCK DEPOT: the race in the lent truck', ok8 && d1.cat === await page.evaluate(() => KarieraMesta.DEPO_CAT) && d1.dirka === d1.avto && d1.najem === d1.avto, S(d1));
  T.check('8. ... started again from the results: the truck lent again', d2 && d3.dirka === d1.avto && d3.najem === d1.avto, S({ d2, d3 }));
  const d4 = await page.evaluate(() => { const g = window.__game; g.onAction('over-res'); g.onAction('to-title'); }).then(naj);
  T.check('8. ... back in the menu: the player\'s car, the rent paid before kept', d4.avto === 'levs' && d4.najem === 'kaze', S(d4));
  T.check('no errors on the page', errors.length === 0, S(errors.slice(0, 3)));
} finally { await browser.close(); srv.close(); }
T.done();
