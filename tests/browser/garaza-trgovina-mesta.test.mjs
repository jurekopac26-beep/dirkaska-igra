// The garage's shop has every place of every car (the user 24. 12. 2026: »menjaš vse elemente na vseh vozilih«): each place in a
// car's `mounts` (js/cars/<id>.js) is an element of the shop (js/garage-shop.js EL) with four classes of four parts, a name, a price
// and a picture, and the eight with no drawer or shelf of their own (the rally lights, the tow hooks, the mud flaps, the antenna, the
// louvres, the wheel nuts, the racing stripes, the sun strip) open by a link out of a neighbour's menu on every car that has them;
// a car without the place shows no link. The phone (412 x 915): the menu from edge to edge, nothing over the window's edge.
//   node tests/browser/garaza-trgovina-mesta.test.mjs
// @run 100 s
// @run with ^js\/(garage-shop|garage|garage3d)\.js$|^js\/data\/deli\.js$|^js\/cars\/|^css\/garage\.css$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-trgovina-mesta');
const srv = await serve();
const browser = await launch();
const NEW = ['relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'antena', 'zaluzije', 'matice', 'crte', 'soncni_pas'];
const WAIT = ['streha', 'stresna_zajemalka'];   // (the roof and the roof scoop: their own change, K154, garaza/trgovina-streha-2412)
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => { try { localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; document.querySelector('#g-guide').className = 'g-guide'; __garage.closeMenu(); });

  // 1. every car's places against the shop's elements; each of the eight in one menu the car shows, a car without the place in none
  const A = await page.evaluate(([NEW, WAIT]) => { const EL = GarageShop.EL, miss = [], noWay = [], extra = [], cars = [];
    for (const M of Core.MODELS) { const mt = M.def && M.def.mounts; if (!mt) continue; cars.push(M.id);
      const links = {}; for (const h in EL) for (const e of __garage.relOf(h, M.id)) links[e] = (links[e] || 0) + (__garage.shows(h, M.id) ? 1 : 0);
      for (const e in mt) if (mt[e] && !EL[e] && !WAIT.includes(e)) miss.push(M.id + ':' + e);
      for (const e of NEW) { if (mt[e] && links[e] !== 1) noWay.push(M.id + ':' + e); if (!mt[e] && links[e]) extra.push(M.id + ':' + e); } }
    const bad = NEW.filter(e => { const E = EL[e]; return !E || !E.n || E.c.length !== 4 || E.c.some(q => q[1].length !== 4 || q[1].some(o => !(o[1] > 0) || !o[0])); });
    return { cars: cars.length, n: Object.keys(EL).length, miss, noWay, extra, bad, rel: Object.keys(__garage.REL).sort().join() === NEW.slice().sort().join() }; }, [NEW, WAIT]);
  T.check(`each place in a car's mounts is an element of the shop (${A.cars} cars with places, ${A.n} elements; the roof and the roof scoop: K154)`, A.cars >= 50 && !A.miss.length, A.miss.slice(0, 20).join(' '));
  T.check('the eight new elements: four classes of four parts each, each with a name and a price', !A.bad.length, A.bad.join(' '));
  T.check('each of the eight: its link in one menu the car shows, on every car with the place', A.rel && !A.noWay.length, A.noWay.slice(0, 20).join(' '));
  T.check('a car without the place: no link to it in any menu (hidden as the other parts the car has no place for)', !A.extra.length, A.extra.slice(0, 20).join(' '));

  // 2. the wheel nuts bought out of their menu on the player's own car
  const C = await page.evaluate(() => { const S = __garage.S, id = S.car; __garage.closeMenu(); __garage.openMenu({ el: 'platisca', key: null, car: true });
    const b = document.querySelector('#g-menu button[data-mact="el:matice"]'); if (!b) return { link: false }; b.click(); const m = __garage.menu && __garage.menu.el, m0 = S.money; __garage.buyMenu(); __garage.advance(30);
    const c = S.cars[id]; __garage.closeMenu(); return { link: true, id, m, paid: m0 - S.money, price: __garage.price('matice', 0, 0), part: c.parts && c.parts.matice }; });
  T.check('the wheel nuts by the rims\' menu\'s link: bought, paid for and on the car', C.link && C.m === 'matice' && C.paid === C.price && C.price > 0 && !!C.part, JSON.stringify(C));

  // 3. the KOLIBRI (all the places): each link opens the element's menu, whole on the phone
  await page.evaluate(() => { __garage.pickCar('kolibri'); __garage.advance(3); __garage.closeMenu(); });
  const B = [];
  for (const [h, e] of await page.evaluate(() => Object.keys(GarageShop.EL).flatMap(h => __garage.relOf(h).map(e => [h, e])))) {
    await page.evaluate((h) => { __garage.closeMenu(); __garage.openMenu({ el: h, key: null, car: true }); }, h);
    const b = page.locator(`#g-menu button[data-mact="el:${e}"]`);
    if (!await b.count()) { B.push({ e, link: false }); continue; }
    await b.click();
    B.push(await page.evaluate((e) => { const m = __garage.menu, tl = [...document.querySelectorAll('#g-menu .g-tl')], q = document.querySelector('#g-menu').getBoundingClientRect();
      return { e, link: true, el: m && m.el, tiles: tl.length, pics: tl.filter(t => t.querySelector('.pi svg, .pi img')).length, tabs: document.querySelectorAll('#g-menu .g-mt button').length,
        in: tl.every(t => { const r = t.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5 && r.width > 120; }) && q.left === 0 && Math.round(q.right) === innerWidth && document.documentElement.scrollWidth <= innerWidth }; }, e));
  }
  const car = await page.evaluate(() => { __garage.closeMenu(); return __garage.S.car; }), okB = b => b.link && b.el === b.e && b.tabs === 4 && b.tiles === 4 && b.pics === 4 && b.in;
  T.check('the KOLIBRI: each of the eight opens by its link: its own menu, four classes, four parts with a picture, inside the phone\'s window',
    car === 'kolibri' && B.length === NEW.length && NEW.every(e => B.some(b => b.e === e)) && B.every(okB), car + ' ' + JSON.stringify(B.filter(b => !okB(b))));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
