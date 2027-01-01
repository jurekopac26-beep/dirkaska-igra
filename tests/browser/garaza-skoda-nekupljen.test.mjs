// The race's damage on a car the player does not own, and at KONEC IGRE (Matej 24. 12. 2026: »Dirko sem odvozil, poškodoval avto, vendar v
// meniju je avto še vedno brez poškodb«; a quick race with a car not bought, the garage then showed it whole). The damage and the dirt of
// every car a race was finished with are kept for the look only (localStorage tdgp-skoda), whoever owns it; Popravi and Pranje are free
// there; nothing of the ownership, the money or the career changes:
//  1. a new player (no career, the car not bought): a real crash, the finish -> the free set (tdgp-prosto) has the car, no career made; the game's car
//     screen draws it damaged; the garage shows it, Popravi (no price) -> whole, the money and the cars as they were; the dirt stays until Pranje
//  2. the garage's Veteran profile (its own cars and money, no career): the lightest touch (below a hundredth) is kept and offered too
//  3. left in the middle (Ponovi dirko, Glavni meni): kept too, as the car was (P1, 1. 1. 2027), the new race whole; KONEC IGRE (a wheel torn
//     off): kept at once, whichever button follows, in place of the race left, not on top of it; Rezultati after it: the same wreck, as the car
//     is by then (it slid and burnt on)
//  4. a career on, its own car wrecked in a Single race: the career untouched, the wreck in the free set
//  5. the menu's yard (the car in 3D beside the track): the race's damage of 1. on it; the record changed while the menu is open (repaired):
//     the car built again, whole; the KOLIBRI, KAZE RS, TITAN and MRAVLJA too
//   node tests/browser/garaza-skoda-nekupljen.test.mjs
// @run 420 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|game|menu-car)\.js$|^garaza\.html$
import { serve, launch, openGame, startTrack, driveToResults, checker, PROGA } from './lib.mjs';

const T = checker('garaza-skoda-nekupljen');
const ID = 'ris', J = (o) => JSON.stringify(JSON.stringify(o));
const once = (js) => 'if (!sessionStorage.getItem("i")) { sessionStorage.setItem("i", 1); ' + js + ' }';
const open = (init) => openGame(browser, srv.base + '/index.html?realizem=0', { carId: ID, carV: 3, color: 4, rivals: 0, laps: 0 }, { width: 640, height: 360 }, init ? { init: once(init) } : undefined);
// a real knock at the barrier, the core's own (as tests/browser/garaza-skoda-brez.test.mjs): at v0 m/s, faster each try, until the car is
// damaged more than `want`; then put back on the road, as Na progo does
const knock = (page, want, v0, dv) => page.evaluate(async ([want, v0, dv]) => { const g = window.__game; g.pause(); const P = g.race.player, raf = () => new Promise(r => requestAnimationFrame(r));
  for (let k = 0; k < 6; k++) { g.sim(1, true); if (P.stuckT > 3 || P.wrongT > 3) g.race.rescue(P); }
  await raf();
  const hit = () => P.dmg > want && Render.stanjeOf(P).udarci.length > 0;
  for (let n = 0; n < 14 && !hit() && g.phase !== 'done'; n++) { const V = v0 + n * dv, slow = () => { const f = Math.min(1, V / Math.max(0.1, P.speed)); P.vx *= f; P.vz *= f; };
    slow(); P.h += (n % 2 ? -1 : 1) * 0.6;
    for (let t = 0, k = 1; t < 3 && !hit(); t += 0.05, k++) { g.sim(0.05, false); slow(); if (k % 5 === 0) await raf(); }
    g.race.rescue(P); for (let t = 0; t < 1 && !hit(); t += 0.05) g.sim(0.05, true); }
  await raf(); await raf(); const st = Render.stanjeOf(P);
  return { dmg: P.dmg, n: st.udarci.length, lost: Object.keys(P.lost || {}).length, phase: g.phase }; }, [want, v0, dv]);
const kept = (page) => page.evaluate((id) => { const k = JSON.parse(localStorage.getItem('tdgp-career') || 'null'), F = JSON.parse(localStorage.getItem('tdgp-prosto') || '{}'), v = JSON.parse(localStorage.getItem('apex-garage') || '{}').mode === 'vet' ? JSON.parse(localStorage.getItem('tdgp-skoda') || '{}') : F.skoda || {}, s = v[id] || null;   // (the free set's record; the garage's test profiles: the look's)
  return { kar: k ? { on: k.on, cars: k.cars, money: k.money, races: k.races, sk: k.skoda && k.skoda[id] || null, cond: k.garage && k.garage.cars && k.garage.cars[id] ? k.garage.cars[id].cond : null } : null,
    vid: s, n: s && s.dirka ? s.dirka.udarci.length : 0, raw: JSON.stringify(s) }; }, ID);
const garaza = async (page) => { await page.goto(srv.base + '/garaza.html?prosto=1&car=' + ID);
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(async (id) => { const g = __garage; g.hold = true; if (!g.G.cur || g.G.cur.M.id !== id) g.pickCar(id);
    for (let i = 0; i < 400 && (g.G.busy || !g.G.cur || g.G.cur.M.id !== id); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 10)); } }, ID); };
const gst = (page) => page.evaluate((id) => { const g = __garage, c = g.G.cur, v = c.v, k = g.S.cars[id], b = document.getElementById('g-popravi'), st = c.gd && c.gd.stanje;
  return { id: c.M.id, mode: g.S.mode, own: !!k.own, money: g.S.money, cars: g.ORDER.filter(x => g.S.cars[x].own).length, sk: !!k.skoda, spec: !!c.spec.skoda, pop: !b.hidden, txt: b.textContent.trim(),
    cel: !st || (!st.udarci && !st.skriti.length && !st.kolesa.some(Boolean)), luc: Array.from(v.lightBroken || []).filter(Boolean).length, dirt: v.dirtU ? v.dirtU.value : 0, a: Array.from(v.body.geometry.attributes.position.array) }; }, ID);
// (the player's car: Popravi and Pranje are animated, the button away meanwhile; the garage's clock is held, so stepped here to the end)
const klik = async (page) => { await page.click('#g-popravi'); await page.evaluate(async () => { const g = __garage; for (let i = 0; i < 400 && (i < 2 || g.G.busy); i++) { g.advance(0.25); await new Promise(r => setTimeout(r, 10)); } }); };
const diff = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return a.length === b.length ? m : -1; };
const seen = (page) => page.evaluate(() => { let a = null; try { a = JSON.parse(localStorage.getItem('apex-garage')); } catch (e) { /* none */ }   // (the garage's guide seen)
  localStorage.setItem('apex-garage', JSON.stringify(Object.assign(a || { v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, demo: false, flag: '' }, { guide: 1 }))); });
// (the wreck at KONEC IGRE, b, and after its Rezultati, c: the wheels off, the parts lost and every knock of b still there in order)
const isti = (b, c) => !!(b.vid && c.vid) && J(c.vid.kolesa) === J(b.vid.kolesa) && b.vid.lost.every(x => c.vid.lost.includes(x)) && c.vid.dmg >= b.vid.dmg && c.vid.dmg <= 1
  && b.vid.dirka.udarci.every((u, i) => { const w = c.vid.dirka.udarci[i]; return w && w.lx === u.lx && w.lz === u.lz; }) && c.n <= b.n + 3;
const raz = (b, c) => [b, c].map(q => q.vid ? JSON.stringify({ dmg: q.vid.dmg, n: q.n, kolesa: q.vid.kolesa, lost: q.vid.lost.length }) : 'none').join(' -> ');
const srv = await serve();
const browser = await launch();
let zapis = null;   // (the record of 1., for 5.)
try {
  // 1. a new player, the car not bought
  { const { page, errors } = await open();
    await startTrack(page, PROGA);
    const kn = await knock(page, 0.08, 12, 1);
    T.check('1. the race: a real crash (the barrier), the car damaged', kn.dmg > 0.08 && kn.n > 0, JSON.stringify(kn));
    await driveToResults(page, { max: 300 });
    await page.waitForTimeout(500);
    const r = await kept(page); zapis = r.vid;
    T.check('1. the finish: the car\'s damage kept in the free set (tdgp-prosto), its knocks too', r.vid && r.vid.dmg > 0 && r.n > 0, JSON.stringify({ dmg: r.vid && r.vid.dmg, n: r.n }));
    T.check('1. the finish: no career made, nothing bought', !r.kar || (!(r.kar.cars || []).includes(ID) && !r.kar.sk), JSON.stringify(r.kar));
    const scr = await page.evaluate(async (id) => { const g = window.__game, a = [], f0 = Render.setShowCar; Render.setShowCar = function () { a.push(Array.from(arguments)); return f0.apply(this, arguments); };
      try { g.S.car = Core.MODELS.findIndex(q => q.id === id); g.onAction('to-car'); await new Promise(r => requestAnimationFrame(r)); } finally { Render.setShowCar = f0; }
      const l = a[a.length - 1]; return { n: a.length, sk: !!(l && l[4]), ud: l && l[4] && l[4].udarci ? l[4].udarci.length : 0 }; }, ID);
    T.check('1. the game\'s car screen: the car drawn with the race\'s damage', scr.sk && scr.ud === r.n, JSON.stringify(scr));
    // (a short race on dry asphalt leaves no dust: the race's dust put in its record, to see it kept by Popravi and washed by Pranje)
    await page.evaluate((id) => { const v = JSON.parse(localStorage.getItem('tdgp-prosto')); v.skoda[id].dirka.k = 0.3; v.skoda[id].dirka.blato = 0.1; localStorage.setItem('tdgp-prosto', JSON.stringify(v)); }, ID);
    await seen(page);
    await garaza(page);
    const g0 = await gst(page);
    T.check('1. the garage from Single race: every car the player\'s, drawn damaged, Popravi offered', g0.id === ID && g0.mode === 'game' && g0.own && g0.sk && g0.spec && g0.pop && g0.cel === false, JSON.stringify(Object.assign({}, g0, { a: 0 })));
    T.check('1. Popravi: free (no price on it), the race\'s dust on the car', !/\d/.test(g0.txt) && Math.abs(g0.dirt - 0.3) < 1e-6, JSON.stringify([g0.txt, g0.dirt]));
    await klik(page);
    const g1 = await gst(page), r1 = await kept(page);
    T.check('1. Popravi: the car whole, the dust stays, Pranje offered (free)', g1.cel && g1.luc === 0 && diff(g0.a, g1.a) > 0.001 && Math.abs(g1.dirt - 0.3) < 1e-6 && g1.pop && !/\d/.test(g1.txt) && g1.txt !== g0.txt, JSON.stringify(Object.assign({}, g1, { a: diff(g0.a, g1.a) })));
    T.check('1. Popravi: the money, the cars and the career as they were', g1.money === g0.money && g1.cars === g0.cars && (!r1.kar || (!(r1.kar.cars || []).includes(ID) && !r1.kar.sk)), JSON.stringify([g0.money, g1.money, g0.cars, g1.cars, r1.kar]));
    T.check('1. Popravi: kept so (the record without damage, the dust in it)', r1.vid && r1.n === 0 && !(r1.vid.dmg > 0) && r1.vid.dirka.k === 0.3, r1.raw);
    await klik(page);
    const g2 = await gst(page), r2 = await kept(page);
    T.check('1. Pranje: the car clean, nothing more offered, nothing kept, the money as it was', g2.dirt === 0 && !g2.pop && !g2.sk && !r2.vid && g2.money === g0.money && g2.cars === g0.cars, JSON.stringify(Object.assign({}, g2, { a: 0, vid: r2.raw })));
    await garaza(page);
    const g3 = await gst(page);
    T.check('1. the garage opened anew: the car whole and clean, as repaired', !g3.sk && !g3.pop && g3.dirt === 0 && diff(g1.a, g3.a) < 1e-6 && g3.own, JSON.stringify(Object.assign({}, g3, { a: diff(g1.a, g3.a) })));
    T.check('1. no errors on the pages', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.context().close(); }

  // 2. the garage's Veteran profile, the lightest touch
  { const { page, errors } = await open('localStorage.setItem("apex-garage", ' + J({ v: 2, g: 1, mode: 'vet', car: ID, lang: 'sl', sound: false, demo: true, guide: 1, flag: '', cars: { levs: { own: true }, [ID]: { own: true } } }) + ');');
    await startTrack(page, PROGA);
    const kn = await knock(page, 0, 3, 0.75);
    T.check('2. the race: the lightest touch of the barrier (below a hundredth)', kn.dmg > 0 && kn.dmg < 0.01 && kn.n > 0, JSON.stringify(kn));
    await driveToResults(page, { max: 300 });
    await page.waitForTimeout(500);
    const r = await kept(page);
    T.check('2. the finish: the lightest knock kept too, no career made', r.vid && r.n === kn.n && !r.kar, JSON.stringify({ n: r.n, kar: r.kar, raw: (r.raw || '').slice(0, 200) }));
    await garaza(page);
    const g0 = await gst(page);
    T.check('2. the garage (Veteran, the car its own): the knock on the car, Popravi offered', g0.mode === 'vet' && g0.own && g0.sk && g0.spec && g0.pop && g0.cel === false, JSON.stringify(Object.assign({}, g0, { a: 0 })));
    await page.click('#g-popravi'); await page.waitForTimeout(300);
    const g1 = await gst(page), r1 = await kept(page);
    T.check('2. Popravi: the body moved back (the dent was drawn), nothing kept, the profile\'s money and cars as they were, no career made',
      diff(g0.a, g1.a) > 1e-5 && !g1.sk && !g1.pop && !r1.vid && g1.money === g0.money && g1.cars === g0.cars && !r1.kar, JSON.stringify(Object.assign({}, g1, { a: diff(g0.a, g1.a), vid: r1.raw, kar: r1.kar })));
    T.check('2. no errors on the pages', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.context().close(); }

  // 3. left in the middle: kept, the new race whole; KONEC IGRE: kept at once, in its place
  const over = (page) => page.evaluate(async () => { const g = window.__game, P = g.race.player, fr = () => new Promise(r => requestAnimationFrame(r));
    g.pause(); for (let k = 0; k < 4; k++) g.sim(1, true); await fr();
    P.dmg = 0.79; Core.applyDamage(P, 0.03, P.m.len * 0.5, 0); Core.applyDamage(P, 0.03, P.m.len * 0.5, 0);   // (two knocks: a tyre on fire, its wheel off at the next, Core ktHit)
    for (let i = 0; i < 300 && g.screen !== 'over'; i++) g.sim(0.1, true);
    await fr(); await fr(); return { screen: g.screen, wl: P.wreck ? P.wreck.wl : 0, shown: document.getElementById('s-over').classList.contains('show') }; });
  { const { page, errors } = await open();
    await startTrack(page, PROGA);
    const kn = await knock(page, 0.08, 12, 1);
    await page.evaluate(() => window.__game.onAction('restart'));
    await page.waitForFunction(() => window.__game.race && window.__game.race.player.dmg === 0, null, { timeout: 60000 }).catch(() => {});
    const a = await kept(page);
    const nova = await page.evaluate(() => { const P = window.__game.race.player; return { dmg: P.dmg, dents: (P.dents || []).length }; });
    T.check('3. Ponovi dirko in the middle of a race: the car left kept with its knocks, no career made', kn.dmg > 0.08 && a.vid && a.n === kn.n && Math.abs(a.vid.dmg - kn.dmg) < 0.006 && !a.kar, JSON.stringify([kn, a.n, a.kar, (a.raw || '').slice(0, 200)]));
    T.check('3. Ponovi dirko: the new race with the car as it was before the one left (whole)', nova.dmg === 0 && nova.dents === 0, JSON.stringify(nova));
    await page.waitForFunction(() => { const g = window.__game; return g.race && (g.phase === 'race' || g.phase === 'grid' || g.phase === 'count'); }, null, { timeout: 60000 }).catch(() => {});
    const o = await over(page);
    const b = await kept(page);
    T.check('3. KONEC IGRE (a wheel torn off): on the screen', o.screen === 'over' && o.shown && o.wl > 0, JSON.stringify(o));
    T.check('3. KONEC IGRE: the wreck kept at once, before any button (a wheel off in it)', b.vid && b.vid.kolesa.some(Boolean) && b.vid.dmg > 0.5 && !b.kar, (b.raw || '').slice(0, 160));
    await page.evaluate(() => window.__game.onAction('over-res'));
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 30000 }).catch(() => {});
    const c = await kept(page);
    T.check('3. Rezultati after KONEC IGRE: the same wreck (nothing mended, nothing counted twice)', isti(b, c) && !c.kar, raz(b, c));
    await seen(page);
    await garaza(page);
    const g0 = await gst(page);
    T.check('3. the garage: the wreck, Popravi offered free', g0.own && g0.sk && g0.pop && g0.cel === false && !/\d/.test(g0.txt), JSON.stringify(Object.assign({}, g0, { a: 0 })));
    T.check('3. no errors on the pages', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.context().close(); }

  // 4. a career on, its own car wrecked in a Single race: the career untouched, the wreck in the free set
  { const { page, errors } = await open('localStorage.setItem("tdgp-career", ' + J({ v: 1, on: true, money: 5000, cars: ['levs', ID], upg: {}, earned: 0, races: 0, wins: 0 }) + ');');
    await startTrack(page, PROGA);
    const o = await over(page), b = await kept(page);
    T.check('4. a career on, a Single race, KONEC IGRE: the wreck kept in the free set at once, the career\'s car whole', o.screen === 'over' && b.vid && b.vid.kolesa.some(Boolean) && b.kar && !b.kar.sk, JSON.stringify({ o, sk: !!(b.kar && b.kar.sk), vid: !!b.vid }));
    await page.evaluate(() => window.__game.onAction('over-res'));
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 30000 }).catch(() => {});
    const c = await kept(page);
    T.check('4. Rezultati after KONEC IGRE: the same wreck, the career\'s money, races, wear and cars as they were', isti(b, c) && !c.kar.sk && c.kar.money === 5000 && !c.kar.races && JSON.stringify(c.kar.cond) === JSON.stringify(b.kar.cond) && c.kar.cars.length === 2, raz(b, c) + JSON.stringify([b.kar.cond, c.kar.cond, c.kar.money, c.kar.races, c.kar.cars]));
    T.check('4. no errors on the pages', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.context().close(); }

  // 5. the menu's yard
  { const SET = { sound: 0, comm: 0, track: PROGA, crV: 0, carV: 3, carId: ID, color: 4 };
    const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 700 }, { menu: true, init: 'if (!localStorage.getItem("t-gp")) { localStorage.setItem("t-gp", "1"); localStorage.setItem("tdgp-settings", ' + J(SET) + '); }' });
    await page.route('**/garaza.html*', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><script>window.__garageEmbed = { open(p) { parent.__garStub = p; parent.__garDela(); setTimeout(() => parent.__garageClose({ car: p.car }), 50); }, back() { parent.__garageClose({}); } }; parent.__garageReady();</script>' }));
    const put = async (id, rec) => { await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp');
      await page.evaluate(([id, rec, set]) => { localStorage.setItem('tdgp-settings', JSON.stringify(Object.assign(set, { carId: id }))); localStorage.setItem('tdgp-prosto', JSON.stringify({ v: 1, skoda: rec ? { [id]: rec } : {} })); }, [id, rec, SET]);
      await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 180000 }); };
    const look = async (id) => { await page.waitForFunction((id) => window.MenuCar && MenuCar.info().drawn && MenuCar.look() && MenuCar.look().id === id, id, { timeout: 60000 }).catch(() => null); return page.evaluate(() => MenuCar.look()); };
    const yard = async (id, rec) => { await put(id, rec); await page.click('[data-act="single"] >> visible=true'); return look(id); };
    const cel = await yard(ID, null), ud = await yard(ID, zapis);
    T.check('5. the yard: the car with the race\'s damage on it (its body dented), without a record whole', !!cel && !!ud && !!zapis && Math.abs(cel.sum - ud.sum) > 0.01, JSON.stringify([cel && cel.sum, ud && ud.sum]));
    // (a stand-in garage, as in meni-kot-garaza.test.mjs: it repairs the car in the free set and is left; the game reads the set anew then)
    await page.evaluate(() => { window.__garDela = () => localStorage.setItem('tdgp-prosto', JSON.stringify({ v: 1, skoda: {} })); });
    await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
    await page.waitForFunction(() => window.__garStub && document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 }).catch(() => null);
    await page.waitForFunction((s) => window.MenuCar && MenuCar.look() && MenuCar.info().drawn && Math.abs(MenuCar.look().sum - s) < 0.01, cel && cel.sum, { timeout: 30000 }).catch(() => null);
    const po = await look(ID);
    T.check('5. the yard: repaired meanwhile, the car whole again without the page loaded anew', !!po && !!cel && Math.abs(po.sum - cel.sum) < 0.01, JSON.stringify([po && po.sum, cel && cel.sum]));
    const REC = { dmg: 0.2, cona: {}, lost: [], kolesa: [false, false, false, false], praske: 0.1, dirka: { k: 0, blato: 0, scr: 0, udarci: [{ lx: 0.2, lz: 0.75, amt: 0.5 }, { lx: 1.6, lz: 0.2, amt: 0.5 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.2, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] } };
    for (const id of ['kolibri', 'kaze', 'titan', 'mravlja']) { const a = await yard(id, null), b = await yard(id, REC);
      T.check('5. the yard: ' + id + ' damaged as its record says', !!a && !!b && a.id === id && Math.abs(a.sum - b.sum) > 0.01, JSON.stringify([a && a.sum, b && b.sum])); }
    T.check('5. no errors on the pages', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.context().close(); }
} finally { await browser.close(); await srv.close(); }
T.done();
