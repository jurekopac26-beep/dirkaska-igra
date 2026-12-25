// @run 400 s
// @run with ^js/garage-shop\.js$|^js/garage\.js$|^js/garage-anim-deli\.js$|^js/garage3d\.js$|^js/deli/streha\.js$|^js/data/deli\.js$|^garaza\.html$
// The roof's two parts in the garage's shop (K154, 24. 12. 2026): streha (the sunroof) and stresna_zajemalka (the roof scoop).
// 1. The shop sells both, with the names and the prices of js/data/deli.js.
// 2. On three cars that carry them (Kolibri, Merjasec, Ris): a tap on the roof opens the part's menu (the roof's front the scoop's, the
//    rest the sunroof's); bought (the money down by its price), on the car; SERIJSKO takes it off (the car as before); fitted again free.
// 3. On a car whose roof carries neither (Medved, Strelica, Vidra; Jelen and Zmaj have both places now): the roof opens nothing, the shop does not offer them.
//   node tests/browser/garage-streha-trgovina.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('the roof\'s two parts in the garage\'s shop');
const srv = await serve();
const browser = await launch();
const SHOT = process.env.SHOT_DIR || '';
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; });
  const ELS = ['streha', 'stresna_zajemalka'], N = { streha: 5, stresna_zajemalka: 2 };   // (N: the shape's number of each one's first to buy)
  const shop = await page.evaluate((ELS) => ELS.map(el => { const E = GarageShop.EL[el], D = DELI_DATA.elementi.find(q => q.id === el); return !!E && !!D && E.n[0] === D.element && E.n[1] === D.element_en && E.c.length === 1 && E.c[0][1].length === 4 && E.c[0][1][0][1] === 0 && D.kategorije.length === 1 && D.kategorije[0].moznosti.length === 4 && D.kategorije[0].moznosti.every((o, j) => E.c[0][1][j][1] === o.cena_eur && (!j || o.cena_eur > E.c[0][1][j - 1][1])); }), ELS)
    .catch(e => [String(e)]);
  T.check('the shop sells streha and stresna_zajemalka: the names, the car\'s own free and three to buy, each dearer than the one before, by js/data/deli.js', shop.length === 2 && shop.every(q => q === true), JSON.stringify(shop));
  const shot = async (n) => { if (SHOT) await page.screenshot({ path: SHOT + '/' + n + '.png' }); };
  const settle = async (s) => { let t = 0; while (t < s) { t += 0.5; if (!await page.evaluate(() => { __garage.advance(0.5); return Garage3D.busy || Garage3D.swapping; })) break; } await page.evaluate(() => __garage.advance(1)); return t; };
  // (the car: the user's own, money enough; where on the picture its roof answers for each of the two)
  const car = async (id) => { await page.evaluate((id) => { const g = __garage; g.closeMenu(); g.pickCar(id); g.S.cars[id].own = true; g.S.cars[id].parts = {}; g.S.cars[id].have = {}; g.S.money = 50000; g.render(); }, id); await settle(20); };
  const roof = () => page.evaluate(() => { const seen = {}; for (let y = 40; y < innerHeight - 40; y += 6) for (let x = 40; x < innerWidth - 40; x += 6) { const h = Garage3D.pick(x, y); if (h && h.key === 'car:el' && (h.el === 'streha' || h.el === 'stresna_zajemalka')) (seen[h.el] = seen[h.el] || []).push([x, y]); }
    const o = {}; for (const k in seen) o[k] = seen[k][seen[k].length >> 1]; return o; });
  const state = (id, el) => page.evaluate(([id, el]) => { const g = __garage, c = g.S.cars[id], cv = Garage3D.cur; let n = 0; cv.v.grp.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.position) n += o.geometry.attributes.position.count; });
    return { car: cv.M.id, money: g.S.money, part: c.parts[el] || null, deli: (cv.spec.deli && cv.spec.deli[el]) || 0, n, menu: g.menu ? g.menu.el : null, btn: (document.querySelector('#g-menu .buy') || {}).textContent || '', stock: !!document.querySelector('#g-menu [data-mact="stock"]') }; }, [id, el]);
  const tap = (p) => page.evaluate(([x, y]) => __garage.onTap(x, y), p);
  for (const id of ['kolibri', 'merjasec', 'ris']) {
    await car(id);
    for (const el of ELS) {
      const R = await roof(), s0 = await state(id, el);
      if (!R[el]) { T.check(`${id} ${el}: its place on the roof answers a tap`, false, JSON.stringify(R)); continue; }
      await tap(R[el]); const m1 = await state(id, el);
      await page.evaluate(() => __garage.tile(0, 1)); await page.evaluate(() => __garage.advance(0.5));
      const pv = await state(id, el), price = await page.evaluate((el) => __garage.price(el, 0, 1), el);
      if (id === 'kolibri') await shot(`${id}-${el}-1-meni`);
      await page.evaluate(() => __garage.buyMenu()); const tb = await settle(60), s1 = await state(id, el);
      await shot(`${id}-${el}-2-kupljeno`);
      T.check(`${id} ${el}: a tap on the roof opens its menu, the chosen one shown on the car at once`, s0.car === id && m1.menu === el && /KUPI/.test(pv.btn) && pv.deli === N[el], JSON.stringify({ at: R[el], m1: m1.menu, btn: pv.btn, pv: pv.deli }));
      T.check(`${id} ${el}: bought (the money down by its price), fitted, on the car`, price > 0 && s1.money === s0.money - price && !!s1.part && s1.part.join() === '0,1' && s1.deli === N[el] && s1.n !== s0.n && tb < 60 && !s1.menu, JSON.stringify({ price, m0: s0.money, m1: s1.money, part: s1.part, deli: s1.deli, n0: s0.n, n1: s1.n, t: tb }));
      const R2 = await roof(); await tap(R2[el] || R[el]); const m2 = await state(id, el);
      const m2s = await page.evaluate(() => { const o = document.querySelector('#g-menu [data-d4="0"]'), had = !!o && !document.querySelector('#g-menu [data-mact="stock"]'); if (o) o.click(); const b = document.querySelector('#g-menu [data-mact="stock"]'); if (b) b.click(); return had && !!b; }); const ts = await settle(60), s2 = await state(id, el);
      T.check(`${id} ${el}: SERIJSKO takes it off, the car as before, no money back or taken`, m2.menu === el && m2s && /NAMEŠČENO/.test(m2.btn) && !s2.part && !s2.deli && s2.n === s0.n && s2.money === s1.money && ts < 60, JSON.stringify({ m2: m2.menu, stock: m2s, btn: m2.btn, part: s2.part, deli: s2.deli, n0: s0.n, n2: s2.n, money: s2.money }));
      if (id === 'kolibri') await shot(`${id}-${el}-3-serijsko`);
      await tap(R[el]); await page.evaluate(() => __garage.tile(0, 1)); const m3 = await state(id, el);
      await page.evaluate(() => __garage.buyMenu()); const tr = await settle(60), s3 = await state(id, el);
      T.check(`${id} ${el}: the owner's part fitted again free`, m3.menu === el && /NAMESTI/.test(m3.btn) && !/KUPI/.test(m3.btn) && s3.money === s1.money && s3.deli === N[el] && s3.n === s1.n && tr < 60, JSON.stringify({ btn: m3.btn, money: s3.money, deli: s3.deli, n1: s1.n, n3: s3.n }));
      await page.evaluate(([id, el]) => { const g = __garage; delete g.S.cars[id].parts[el]; g.render(); Garage3D.show(Object.assign({}, Garage3D.cur.spec, { deli: {} })); g.advance(2); }, [id, el]);   // (the next part on the bare car)
    }
  }
  for (const id of ['medved', 'strelica', 'vidra']) {
    await car(id);
    const r = await page.evaluate((id) => ({ car: Garage3D.cur.M.id, shows: ['streha', 'stresna_zajemalka'].map(el => __garage.shows(el, id)) }), id), R = await roof();
    T.check(`${id}: its roof carries neither: nothing to tap, not offered`, r.car === id && !r.shows[0] && !r.shows[1] && !Object.keys(R).length, JSON.stringify({ r, R }));
  }
  T.check('no errors on the page', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
