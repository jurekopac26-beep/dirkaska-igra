// The garage's shop has every place of every car (the user 24. 12. 2026: »menjaš vse elemente na vseh vozilih«): each place in a
// car's `mounts` (js/cars/<id>.js) is an element of the shop (js/garage-shop.js EL) with four classes of four parts, a name, a price
// and a picture, and the eight that had no drawer or shelf of their own (the rally lights, the tow hooks, the mud flaps, the antenna, the
// louvres, the wheel nuts, the racing stripes, the sun strip) open by their names in the garage's menu (js/garage-klik.js) on every car that
// has them; a car without the place shows no name. The parts no tap finds on a car too. The phone (412 x 915): nothing over the window's edge.
//   node tests/browser/garaza-trgovina-mesta.test.mjs
// @run 180 s
// @run with ^js\/(garage-shop|garage|garage-klik|garage3d)\.js$|^js\/data\/deli\.js$|^js\/cars\/|^css\/garage\.css$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-trgovina-mesta');
const srv = await serve();
const browser = await launch();
const NEW = ['relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'antena', 'zaluzije', 'matice', 'crte', 'soncni_pas'];
// (25. 12. 2026: no view of the car from below: the brakes and the suspension by links out of the wheel's menus, the exhaust out of the tail lamps')
const POD = ['zavore', 'celjusti', 'vzmeti', 'amortizerji', 'stabilizatorji', 'auspuh'], VSE = NEW.concat(POD);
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
  const A = await page.evaluate(([NEW, VSE]) => { const EL = GarageShop.EL, miss = [], noWay = [], extra = [], cars = [];
    for (const M of Core.MODELS) { const mt = M.def && M.def.mounts; if (!mt) continue; cars.push(M.id);
      const links = {}; for (const h in EL) for (const e of __garage.relOf(h, M.id)) links[e] = (links[e] || 0) + (__garage.shows(h, M.id) ? 1 : 0);
      for (const e in mt) if (mt[e] && DELI.has(e) && !EL[e])   // (a mount DELI draws no part on is no part: the old bodies' `lupina`, js/deli/stara.js, their outline for the ghost)
        miss.push(M.id + ':' + e);
      for (const e of VSE) { if (mt[e] && links[e] !== 1) noWay.push(M.id + ':' + e); if (!mt[e] && links[e] && !__garage.shows(e, M.id)) extra.push(M.id + ':' + e); } }
    const bad = NEW.filter(e => { const E = EL[e]; return !E || !E.n || E.c.length !== 4 || E.c.some(q => q[1].length !== 4 || q[1].some(o => !(o[1] > 0) || !o[0])); });
    return { cars: cars.length, n: Object.keys(EL).length, miss, noWay, extra, bad, rel: Object.keys(__garage.REL).sort().join() === VSE.slice().sort().join() }; }, [NEW, VSE]);
  T.check(`each place in a car's mounts is an element of the shop (${A.cars} cars with places, ${A.n} elements)`, A.cars >= 50 && !A.miss.length, A.miss.slice(0, 20).join(' '));
  T.check('the eight new elements: four classes of four parts each, each with a name and a price', !A.bad.length, A.bad.join(' '));
  T.check('each of the eight and of the six under the car (brakes, calipers, springs, dampers, anti-roll bars, exhaust): its link in one menu the car shows, on every car with the place', A.rel && !A.noWay.length, A.noWay.slice(0, 20).join(' '));
  T.check('a car without the place: no link to it in any menu (hidden as the other parts the car has no place for)', !A.extra.length, A.extra.slice(0, 20).join(' '));

  // 2. the wheel nuts bought out of their menu on the player's own car
  const C = await page.evaluate(() => { const S = __garage.S, id = S.car; __garage.closeMenu(); __garage.openMenu({ el: 'platisca', key: null, car: true });
    const b = document.querySelector('#g-menu button[data-mact="el:matice"]'); if (!b) return { link: false }; b.click(); const m = __garage.menu && __garage.menu.el, m0 = S.money; __garage.buyMenu(); __garage.advance(30);
    const c = S.cars[id]; __garage.closeMenu(); return { link: true, id, m, paid: m0 - S.money, price: __garage.price('matice', 0, 0), part: c.parts && c.parts.matice }; });
  T.check('the wheel nuts by the rims\' menu\'s link: bought, paid for and on the car', C.link && C.m === 'matice' && C.paid === C.price && C.price > 0 && !!C.part, JSON.stringify(C));

  // 3. the KOLIBRI (all the places): each of them by its way in the garage's own menu (js/garage-klik.js: »Odpri meni«, its group, its
  //    name), a finger's taps, whole on the phone
  await page.evaluate(() => { GarageKlik.back(); __garage.pickCar('kolibri'); __garage.advance(3); });
  const B = [];
  for (const e of VSE) {
    if (!await page.evaluate(() => GarageKlik.M.st.odprt)) await page.click('#g-klik [data-a="meni"]');
    const i = await page.evaluate((e) => GarageKlik.M.moji().findIndex(g => g[2].includes(e)), e); if (i < 0) { B.push({ e, link: false }); continue; }
    await page.click(`#g-klik [data-a="sk:${i}"]`); await page.click(`#g-klik [data-a="del:${e}"]`);
    // (its parts' pictures are drawn between frames, one after another: the first four of them waited for)
    for (let q = 0; q < 400; q++) if (await page.evaluate(() => { __garage.advance(0.1); return [...document.querySelectorAll('#g-klik .gk-moz button')].slice(1, 5).every(b => { const i = b.querySelector('img'); return !!i && i.naturalWidth > 0; }); })) break; else await page.waitForTimeout(20);
    B.push(await page.evaluate((e) => { const tl = [...document.querySelectorAll('#g-klik .gk-moz button')], q = document.querySelector('#g-klik .gk-list').getBoundingClientRect();
      return { e, link: true, el: GarageKlik.M.st.el, on: document.querySelector('#g-klik .gk-cip .on').dataset.a, tiles: tl.length, names: new Set(tl.map(t => t.querySelector('b').textContent)).size, pics: tl.slice(1, 5).filter(t => { const i = t.querySelector('img'); return i && i.naturalWidth > 0; }).length,
        in: tl.every(t => { const r = t.getBoundingClientRect(); return r.width > 60 && r.height > 40; }) && q.left >= 0 && q.right <= innerWidth && q.top > 0 && q.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth }; }, e));
  }
  const car = await page.evaluate(() => { GarageKlik.back(); return __garage.S.car; }), okB = b => b.link && b.el === b.e && b.on === 'del:' + b.e && b.tiles === 16 && b.names === 16 && b.pics === 4 && b.in;
  T.check('the KOLIBRI: each of the eight and of the six under the car opens by its name in the menu: as sold and four classes of four parts, each with its own name, with pictures, inside the phone\'s window',
    car === 'kolibri' && B.length === VSE.length && VSE.every(e => B.some(b => b.e === e)) && B.every(okB), car + ' ' + JSON.stringify(B.filter(b => !okB(b))));

  // 4. what no tap finds on a car (no mirrors or bumper as sold, no glass in the doors, no filter in the bay, the grille one with the
  //    tilting bonnet) opens by its name in the menu (its groups inside the phone's window); the list here on its own, not the page's
  const D = [], LINK = { formula: 'spojler_zadaj filter_zraka', lm: 'spojler_zadaj filter_zraka', truck: 'spojler_zadaj ogledala', muscle: 'spojler_zadaj filter_zraka ogledala streha stresna_zajemalka', kaze: 'spojler_zadaj filter_zraka ogledala streha stresna_zajemalka',
    ev: 'spojler_zadaj filter_zraka ogledala streha stresna_zajemalka', rally: 'spojler_zadaj filter_zraka ogledala streha stresna_zajemalka', srsen: 'spojler_zadaj filter_zraka ogledala', hudournik: 'spojler_zadaj ogledala', pescenjak: 'spojler_zadaj ogledala zatemnitev',
    bizon: 'spojler_zadaj ogledala zatemnitev', goljat: 'ogledala zatemnitev', strelica: 'ogledala zatemnitev', blisk: 'ogledala zatemnitev', titan: 'filter_zraka ogledala', cisterna: 'filter_zraka ogledala',
    slonmt: 'ogledala', nosorogmt: 'ogledala', mamut: 'ogledala', hrosc: 'ogledala', levk: 'zatemnitev', sovadirka: 'zatemnitev', gad: 'zatemnitev', lisica: 'zatemnitev', kamen: 'maska', zrcalni: 'maska', jelen: 'stresna_zajemalka', tiger: 'stresna_zajemalka' };
  for (const id in LINK) {
    await page.evaluate((id) => { GarageKlik.back(); __garage.pickCar(id); __garage.advance(3); }, id);
    for (const e of LINK[id].split(' ')) D.push(await page.evaluate(([id, e]) => { const M = GarageKlik.M, q = (s) => document.querySelector('#g-klik ' + s), o = { id, e, n: 0, inside: false };
      if (!M.st.odprt) q('[data-a="meni"]').click();
      const i = M.moji().findIndex(g => g[2].includes(e)); if (i < 0) return o; q(`[data-a="sk:${i}"]`).click();
      o.n = document.querySelectorAll(`#g-klik .gk-cip [data-a="del:${e}"]`).length; const b = q(`.gk-cip [data-a="del:${e}"]`); if (!b) return o;
      b.scrollIntoView({ block: 'nearest', inline: 'center' }); const r = b.getBoundingClientRect(); o.inside = r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight && document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2) === b;
      b.click(); o.car = __garage.S.car; o.el = M.st.el; o.tiles = document.querySelectorAll('#g-klik .gk-moz button').length; return o; }, [id, e])); }
  const okD = (q) => q.n === 1 && q.inside && q.car === q.id && q.el === q.e && q.tiles > 1;
  T.check(`what no tap finds on a car: by its name in the menu (${Object.keys(LINK).length} cars, ${D.length} parts)`, D.length === 59 && D.every(okD), JSON.stringify(D.filter(q => !okD(q))));

  // 4a. the page stands still: with a menu open (the » button's picture over the edge) nothing scrolls it aside
  const Z = await page.evaluate(() => { GarageKlik.back(); GarageKlik.open('gume'); const a = document.querySelector('#g-app'), was = [a.scrollLeft, a.scrollTop];
    a.scrollLeft = 50; a.scrollTop = 50; document.querySelector('.g-cb.next img').scrollIntoView({ block: 'end', inline: 'end' }); const now = [a.scrollLeft, a.scrollTop]; GarageKlik.back(); return { was, now }; });
  T.check('the garage never scrolls aside under an open menu', !Z.was.concat(Z.now).some(Boolean), JSON.stringify(Z));

  // 4b. FORMULA, LM and TRUCK: the rims (and the first two the wing) in the shop without a mount, and every part the car already has,
  //     mount or not: in the garage's own menu of parts (js/garage-klik.js), changed and back to stock
  const F = [], VSI = { formula: 'platisca krilo', lm: 'platisca krilo', truck: 'platisca krilo' };
  for (const id in VSI) F.push(await page.evaluate(async ([id, VSI]) => { const g = __garage, G = g.G, S = g.S, EL = GarageShop.EL, o = { id, bad: [], n: 0 };
    const settle = async () => { let i = 0; do { G.skip(); G.frame(0.12, true); for (let q = 0; q < 6; q++) await null; if (i % 10 === 9) await new Promise(r => setTimeout(r)); i++; } while ((G.busy || G.cur.M.id !== S.car) && i < 1500); };
    S.money = 1e9; g.closeMenu(); g.pickCar(id); const c = S.cars[id]; c.own = true; c.parts = {}; await settle();
    const click = (q) => { const b = document.querySelector('#g-menu ' + q); if (!b || b.disabled) return false; b.click(); return true; };
    // (the way a player has: the menu's groups, js/garage-klik.js; a tap on the car: garaza-klik.test.mjs; the bonnet is not for choosing any more, the user, 1. 1.)
    const way = (e) => GarageKlik.M.moji().some(q => q[2].includes(e));
    const change = async (e, own) => { o.n++; c.parts = own ? { [e]: [0, 0] } : {}; g.closeMenu();
      if (!g.shows(e, id) || way(e) === (e === 'hauba')) { o.bad.push(e + ': no way'); return; }
      const open = () => { g.closeMenu(); g.openMenu({ el: e, key: null, car: true }); return !!g.menu && g.menu.el === e; };
      if (!open()) { o.bad.push(e + ': no menu'); return; } if (!g.D4[e]) click('[data-tab="0"]');
      click(g.D4[e] ? '[data-d4="2"]' : '[data-tile="0,2"]'); click('.buy'); await settle(); const v = c.parts[e]; if (!v || own && !v[0] && !v[1]) { o.bad.push(e + ': not changed'); return; }
      if (!open()) { o.bad.push(e + ': no menu after'); return; } if (g.D4[e]) { click('[data-d4="0"]'); click('.buy'); } else if (!click('[data-mact="stock"]')) { click('[data-tab="0"]'); click('[data-tile="0,0"]'); click('.buy'); } await settle();   // (the spoilers and the tyres: Serijsko is their first choice)
      if (c.parts[e]) o.bad.push(e + ': not back to stock'); };
    for (const e of VSI.split(' ')) await change(e, false);
    c.parts = {}; o.hid = Object.keys(EL).filter(e => e !== 'barva' && !g.shows(e, id)); for (const e of o.hid) await change(e, true);
    c.parts = {}; o.again = o.hid.filter(e => g.shows(e, id) || Object.keys(EL).some(h => g.relOf(h, id).includes(e))); g.closeMenu(); return o; }, [id, VSI[id]]));
  T.check(`FORMULA, LM, TRUCK: the rims and the wing changed and back to stock (${F.map(q => q.id + ' ' + q.n).join(', ')} parts with the owned ones)`, F.length === 3 && F.every(q => !q.bad.some(b => /^(platisca|krilo):/.test(b)) && !q.hid.includes('platisca') && !q.hid.includes('krilo')), JSON.stringify(F.map(q => [q.id, q.bad, q.hid])));
  T.check('a part the car already has, with no place for it: its menu opens, it changes and comes off, then it is hidden again', F.every(q => q.hid.length && !q.bad.length && !q.again.length), JSON.stringify(F.map(q => [q.id, q.bad, q.again])));

  // 5. the KOLIBRI's bonnet: a tap raises it and brings the camera over the engine, one beside the car shuts it, the next raises it again
  const H = await page.evaluate(async () => { const g = __garage, G = g.G, run = async (n) => { for (let i = 0; i < n; i++) { G.skip(); G.frame(0.1, true); await null; await null; await null; } };
    const at = () => { const L = []; for (let y = 90; y < 830; y += 6) for (let x = 3; x < 412; x += 6) { const h = G.pick(x, y); if (h && h.key === 'car:hood' && h.part === 'hood') L.push([x, y]); } return L[L.length >> 1]; };
    const tap = async (p) => { const q = p || at(); if (!q) return 'no bonnet'; g.onTap(q[0], q[1]); await run(40); return [!!GarageKlik.M.st.mot, !!G.isOpen('hood')].join(); };
    g.closeMenu(); g.pickCar('kolibri'); await run(150); g.closeMenu(); await run(10); return [await tap(), await tap([4, 130]), await tap()]; });
  T.check('the KOLIBRI\'s bonnet: a tap raises it with the camera over the engine, one beside the car shuts it, the next raises it', H.join('|') === 'true,true|false,false|true,true', H.join('|'));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
