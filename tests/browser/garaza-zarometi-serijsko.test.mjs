// The head lamps back to stock in the garage (K223, 24. 12. 2026): after ↺ SERIJSKO the car has its stock lamps again, as before any were
// bought. The fitting's show ends with the lamps' test (both lit): right for the lamps bought, not for the stock ones.
//  1. the stock car: its lamps' glow out
//  2. LED lamps bought (the long show, as the garage plays it): on the car, kept for the race (tdgp-career garage.cars), their glow lit, white
//  3. ↺ SERIJSKO (the lamps' menu: the stock tile, the button): no part on the car nor kept for the race, the glow out (the lamps lit
//     by a tap too), its colour the stock one; still so after 8 s
//  4. lamps bought again out of the drawer: the lamps' test lights them as before, also after lamps lit by a tap (K231)
// Three cars: one that draws its own lamps (KOLIBRI), one whose lamps are no parts of their own (KAZE), LISICA with a lamp lit by a tap.
//   node tests/browser/garaza-zarometi-serijsko.test.mjs
// @run 240 s
// @run with ^js/(garage|garage-shop|garage-klik|garage3d)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('the head lamps back to stock');
const CARS = ['kolibri', 'kaze', 'lisica'];
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const ready = () => page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.goto(srv.base + '/manifest.webmanifest');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); });
  await page.goto(srv.base + '/garaza.html'); await ready();
  const ORDER = await page.evaluate(() => __garage.ORDER);
  const career = { v: 1, on: true, money: 5000000, cars: ORDER, upg: Object.fromEntries(ORDER.map(id => [id, { motor: 0, gume: 0, zavore: 0, aero: 0 }])), earned: 0, races: 0, wins: 0 };
  await page.evaluate((c) => localStorage.setItem('tdgp-career', c), JSON.stringify(career));
  await page.goto(srv.base + '/garaza.html'); await ready();
  await page.evaluate(() => { __garage.hold = true; __garage.guide(99); });
  // (a show to its end: skipped as by PRESKOČI, the garage's clock stepped here)
  const settle = async () => { for (let t = 0; t < 90; t++) if (!await page.evaluate(() => { Garage3D.skip(); __garage.advance(1); return Garage3D.busy; })) break; await page.evaluate(() => __garage.advance(0.5)); };
  const st = () => page.evaluate(() => { const c = Garage3D.cur, id = c.M.id, k = JSON.parse(localStorage.getItem('tdgp-career') || 'null'), r = k && k.garage && k.garage.cars && k.garage.cars[id];
    return { id, deli: (c.spec.deli || {}).zarometi || 0, part: __garage.S.cars[id].parts.zarometi || null, race: (r && r.deli && r.deli.zarometi) || 0, money: __garage.S.money, busy: Garage3D.busy,
      lit: c.head.map(s => s.visible && s.material.opacity > 0.01), col: c.head.map(s => s.material.color.getHexString()), wide: c.head.map(s => +s.scale.x.toFixed(2)), tail: c.tailG.map(s => s.visible && s.material.opacity > 0.01), tap: [Garage3D.lampT(0), Garage3D.lampT(1)] }; });
  const none = (a) => a.length === 2 && !a[0] && !a[1], both = (a) => a.length === 2 && a[0] && a[1];
  // (new lamps out of the drawer, as the player buys them: the menu's second tile, KUPI IN NAMESTI)
  const buyNew = async () => {
    await page.evaluate(() => { __garage.closeMenu(); __garage.openMenu({ el: 'zarometi' }); __garage.advance(0.6); });
    await page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 15000 });
    await page.evaluate(() => document.querySelector('#g-menu .g-tl[data-d4="2"]').click());
    const lab = await page.$eval('#g-menu .g-mb .buy', q => q.dataset.mact + (q.disabled ? ' off' : ''));
    T.check('the lamps\' menu sells the new ones', lab === 'buy', lab);
    await page.evaluate(() => document.querySelector('#g-menu .g-mb .buy').click()); await settle();
  };
  for (const id of CARS) {
    await page.evaluate((id) => { __garage.closeMenu(); __garage.pickCar(id); }, id); await settle();
    const s0 = await st();
    T.check(`${id}: the stock car's lamps are out`, s0.id === id && !s0.deli && !s0.part && none(s0.lit), JSON.stringify(s0));
    await page.evaluate(() => __garage.fit('zarometi', [1, 0])); await settle();
    const s1 = await st();
    T.check(`${id}: the LED lamps are on the car, kept for the race, lit`, s1.deli === 5 && !!s1.part && s1.race === 5 && both(s1.lit) && s1.col[0] !== s0.col[0], JSON.stringify(s1));
    if (id === 'lisica') { await page.evaluate(() => { Garage3D.lamp(0, true); Garage3D.lamp(1, true); }); const t = await st(); T.check('lisica: both lamps lit by a tap', both(t.tap) && both(t.lit), JSON.stringify(t)); }
    // ↺ SERIJSKO as the menu does it: the stock tile, then the button
    await page.evaluate(() => { __garage.closeMenu(); __garage.openMenu({ el: 'zarometi' }); __garage.advance(0.6); });
    await page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 15000 });
    await page.evaluate(() => document.querySelector('#g-menu .g-tl[data-d4="0"]').click());
    const lab = await page.$eval('#g-menu .g-mb .buy', q => q.dataset.mact + (q.disabled ? ' off' : ''));
    T.check(`${id}: the lamps' menu offers the stock ones`, lab === 'stock', lab);
    await page.evaluate(() => document.querySelector('#g-menu .g-mb .buy').click()); await settle();
    const s2 = await st();
    T.check(`${id}: back to stock: no part on the car, none kept for the race, no coins moved`, !s2.busy && !s2.deli && !s2.part && !s2.race && s2.money === s1.money, JSON.stringify(s2));
    T.check(`${id}: back to stock: the lamps are out (the tail lamps' glow too), their colour and width the stock ones`, none(s2.lit) && none(s2.tail) && none(s2.tap) && s2.col.join() === s0.col.join() && s2.wide.join() === s0.wide.join(), JSON.stringify(s2));
    await page.evaluate(() => __garage.advance(8));
    const s3 = await st();
    T.check(`${id}: still out 8 s later`, none(s3.lit) && !s3.deli, JSON.stringify(s3));
    // (lisica: her lamps were lit by a tap before ↺ SERIJSKO: the next ones bought are lit too, K231)
    await buyNew();
    const s4 = await st();
    T.check(`${id}: lamps bought again are lit by their test`, !!s4.deli && s4.race === s4.deli && both(s4.lit), JSON.stringify(s4));
    if (id === 'lisica') {   // (the taps after it as before: on, off; put out by a tap they stay out through the next lamps' test)
      const tap = (on) => page.evaluate((on) => { for (const i of [0, 1]) Garage3D.lamp(i, on); }, on);
      await tap(true); const t1 = await st(); await tap(false); const t2 = await st();
      T.check('lisica: a tap still lights them and puts them out', both(t1.tap) && both(t1.lit) && none(t2.tap) && none(t2.lit), JSON.stringify([t1, t2]));
      await page.evaluate(() => __garage.fit('zarometi', [1, 0])); await settle();
      const s5 = await st();
      T.check('lisica: lamps put out by a tap stay out, as before', !!s5.deli && none(s5.lit), JSON.stringify(s5));
    }
  }
  T.check('no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
} finally { await browser.close(); srv.close(); }
T.done();
