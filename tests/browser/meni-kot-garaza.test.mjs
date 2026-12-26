// The player's car in the menu as the garage has it (Matej 24. 12. 2026: »Ce avto posodobis v garazi ali spremenis barvo ali da je razbit
// naj bo tudi v menuju razbit ali updejtan«): wherever the menu draws the player's car, it is the garage's car, its paint, number, parts,
// stripes and the damage and dirt its last race left (docs/garaza-detajl.md), and at once when the garage is left:
//  1. the new menu's yard (js/menu-car.js, the car in 3D): the garage's part in its body, the stripes' colour, the number, the race's dent,
//     dust and broken lamp on it, as Render.garageCar and Render.garageState draw them
//  2. back from the garage (a stand-in frame, as tests/browser/menu-3.test.mjs; it repaints, takes the part off and repairs, as the garage
//     writes them): the yard's car again at once, whole, in the new paint, without the part
//  3. the menu's picture of the car (no WebGL for the yard's car: Render.carShot) gets the same
//  4. the game's car screen (the turntable, Render.setShowCar): the same car
//   node tests/browser/meni-kot-garaza.test.mjs
// @run 240 s
// @run with ^js\/(menu|menu-car|game|render)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('meni-kot-garaza');
const ID = 'ris', COLORS = [0xd81f2a, 0xf5f5f0, 0x1c5fd6, 0xf2c230, 0x5c6168, 0x2fa84f, 0xff7a1a, 0x8e3bd6];
const DIRKA = { k: 0.3, blato: 0.1, scr: 0, udarci: [{ lx: 0.2, lz: 1.6, amt: 0.6 }], lost: [], luc: [1, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.2, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] };
const GAR = { deli: { krilo: 2 }, color: 2, stripe: true, sc: 3, num: 42, cond: {}, have: {} };
const career = (gar, skoda) => ({ v: 1, on: true, money: 5000, cars: ['levs', ID], upg: {}, earned: 0, races: 0, wins: 0, garage: { cars: { [ID]: gar } }, skoda: skoda ? { [ID]: { dmg: 0.2, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: skoda } } : {} });
const init = 'if (!sessionStorage.getItem("i")) { sessionStorage.setItem("i", 1); localStorage.setItem("tdgp-career", ' + JSON.stringify(JSON.stringify(career(GAR, DIRKA))) + '); }';
// (the same car built here, as the garage draws it: what the menu's must be)
const ref = (page, o) => page.evaluate(([id, o]) => { const M = Core.MODELS.find(m => m.id === id), v = Render.garageCar(M, o.color, o.num, o.stripe, o.deli);
  if (o.skoda) Render.garageQuiet(v, o.skoda, { m: M, color: o.color, num: o.num, stripe: o.stripe !== false });
  const g = v.body.geometry, a = g.attributes.position.array; let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i]);
  return { tris: (g.index ? g.index.count : a.length / 3) / 3, sum: +s.toFixed(3), dirt: v.dirtU ? +v.dirtU.value.toFixed(3) : 0, luc: Array.from(v.lightBroken || []).filter(Boolean).length }; }, [ID, o]);
const same = (a, b) => !!a && !!b && a.tris === b.tris && Math.abs(a.sum - b.sum) < 0.01 && a.dirt === b.dirt && a.luc === b.luc;
const srv = await serve();
const browser = await launch();
try {
  // 1., 2. the yard of the new menu
  { const { page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 2, quali: 0, carV: 3, carId: ID, color: 4 }, { width: 412, height: 915 }, { menu: true, init });
    await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
    await page.route('**/garaza.html*', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><script>window.__garageEmbed = { open(p) { parent.__garStub = p; parent.__garDela(); setTimeout(() => parent.__garageClose({ car: p.car }), 50); }, back() { parent.__garageClose({}); } }; parent.__garageReady();</script>' }));
    await page.click('[data-act="single"] >> visible=true');
    await page.waitForFunction((id) => window.MenuCar && MenuCar.info().drawn && MenuCar.info().car === id, ID, { timeout: 60000 }).catch(() => null);
    const a = await page.evaluate(() => MenuCar.look());
    const dmgd = await ref(page, { color: COLORS[2], num: 42, stripe: COLORS[3], deli: GAR.deli, skoda: DIRKA }), whole = await ref(page, { color: COLORS[2], num: 42, stripe: COLORS[3], deli: GAR.deli }), stock = await ref(page, { color: COLORS[2], num: 42, stripe: true });
    T.check('1. the yard\'s car: the garage\'s part in its body', !!a && a.id === ID && a.tris === whole.tris && whole.tris !== stock.tris, JSON.stringify({ a: a && a.tris, whole: whole.tris, stock: stock.tris }));
    T.check('1. the yard\'s car: the garage\'s paint, number and stripes', !!a && a.key.startsWith(ID + '|' + COLORS[2] + '|42|' + COLORS[3] + '|'), a && a.key.slice(0, 60));
    T.check('1. the yard\'s car: the race\'s dent, dust and broken lamp, as the garage draws them', same(a, dmgd) && Math.abs(dmgd.sum - whole.sum) > 0.01 && a.dirt === 0.3 && a.luc === 1, JSON.stringify({ a, dmgd, whole }));
    // 2. the garage: another paint, the part taken off, repaired (the dust stays until it is washed), and left
    const GAR2 = Object.assign({}, GAR, { deli: {}, color: 5 });
    await page.evaluate((k) => { window.__garDela = () => localStorage.setItem('tdgp-career', k); }, JSON.stringify(career(GAR2, { k: 0.3, blato: 0.1, scr: 0, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] })));
    await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
    await page.waitForFunction(() => window.__garStub && document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 }).catch(() => null);
    await page.waitForFunction((c) => window.MenuCar && MenuCar.look() && MenuCar.look().key.indexOf('|' + c + '|') > 0 && MenuCar.info().drawn, COLORS[5], { timeout: 30000 }).catch(() => null);
    const b = await page.evaluate(() => MenuCar.look());
    const rep = await ref(page, { color: COLORS[5], num: 42, stripe: COLORS[3], skoda: { k: 0.3, blato: 0.1, scr: 0, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] } });
    T.check('2. back from the garage: the yard\'s car again at once (the new paint, the part off, repaired, the dust still on it)', same(b, rep) && !!b && b.tris === stock.tris && b.luc === 0 && b.dirt === 0.3 && b.key.startsWith(ID + '|' + COLORS[5] + '|42|'), JSON.stringify({ b, rep }));
    T.check('1., 2. no errors on the page', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
    await page.context().close(); }
  // 3. the picture of the car where the yard has no 3D
  { const { page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 2, quali: 0, carV: 3, carId: ID, color: 4 }, { width: 412, height: 915 }, { menu: true, init });
    await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
    await page.evaluate(() => { MenuCar.supported = () => false; window.__shots = []; const f0 = Render.carShot; Render.carShot = function (o) { window.__shots.push({ id: o.id, color: o.color, num: o.num, deli: o.deli, stripe: o.stripe, skoda: o.skoda }); return f0.apply(this, arguments); }; });
    await page.click('[data-act="single"] >> visible=true');
    await page.waitForFunction(() => window.__shots.length > 0, null, { timeout: 60000 }).catch(() => null);
    const s = await page.evaluate((id) => { const l = window.__shots.filter(o => o.id === id).pop(), img = document.getElementById('menu-host').shadowRoot.querySelector('.yard .car img'); return { o: l || null, img: !!img && (img.getAttribute('src') || '').length > 100 }; }, ID);
    T.check('3. the menu\'s picture of the car: the garage\'s paint, number, part and stripes, the race\'s damage', !!s.o && s.o.color === COLORS[2] && s.o.num === 42 && !!s.o.deli && s.o.deli.krilo === 2 && s.o.stripe === COLORS[3] && !!s.o.skoda && s.o.skoda.udarci.length === 1 && s.img, JSON.stringify(s).slice(0, 400));
    T.check('3. no errors on the page', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
    await page.context().close(); }
  // 4. the game's car screen
  { const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carV: 3, carId: ID, color: 4 }, { width: 640, height: 360 }, { init });
    const r = await page.evaluate(async (id) => { const g = window.__game, a = [], f0 = Render.setShowCar; Render.setShowCar = function () { a.push(Array.from(arguments)); return f0.apply(this, arguments); };
      try { g.S.car = Core.MODELS.findIndex(q => q.id === id); g.onAction('to-car'); await new Promise(r => requestAnimationFrame(r)); } finally { Render.setShowCar = f0; }
      const l = a[a.length - 1] || [], v = f0.car, G = v && v.body.geometry, p = G ? G.attributes.position.array : []; let s = 0; for (let i = 0; i < p.length; i++) s += Math.abs(p[i]);
      return { color: l[1], num: l[2], deli: l[3], ud: l[4] && l[4].udarci ? l[4].udarci.length : 0, stripe: l[5], tris: G ? (G.index ? G.index.count : p.length / 3) / 3 : 0, sum: +s.toFixed(3), dirt: v && v.dirtU ? +v.dirtU.value.toFixed(3) : 0, luc: v ? Array.from(v.lightBroken || []).filter(Boolean).length : 0 }; }, ID);
    const dmgd = await ref(page, { color: COLORS[2], num: 42, stripe: COLORS[3], deli: GAR.deli, skoda: DIRKA });
    T.check('4. the car screen: the garage\'s paint, number, part and stripes, the race\'s damage', r.color === COLORS[2] && r.num === 42 && !!r.deli && r.deli.krilo === 2 && r.stripe === COLORS[3] && r.ud === 1, JSON.stringify(r));
    T.check('4. the car screen: the car drawn so (as the garage draws it)', same(r, dmgd), JSON.stringify({ r, dmgd }));
    T.check('4. no errors on the page', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
    await page.context().close(); }
} finally { await browser.close(); srv.close(); }
T.done();
