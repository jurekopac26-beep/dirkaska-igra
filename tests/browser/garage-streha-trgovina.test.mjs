// @run 500 s
// @run with ^js/garage-shop\.js$|^js/garage\.js$|^js/garage-anim-deli\.js$|^js/garage-klik\.js$|^js/garage3d\.js$|^js/deli/streha\.js$|^js/data/deli\.js$|^garaza\.html$
// The roof's two parts in the garage's shop (K154, 24. 12. 2026): streha (the sunroof) and stresna_zajemalka (the roof scoop).
// 1. The shop sells both, with the names and the prices of js/data/deli.js.
// 2. On three cars that carry them (Kolibri, Merjasec, Ris): a tap on the roof opens the part's choices (the roof's front the scoop's, the
//    rest the sunroof's), the tile tapped is on the car at once; bought (the money down by its price), on the car; »Serijsko« takes it off
//    (the car as before); fitted again free. (29. 12. 2026: the choices beside the car, js/garage-klik.js, instead of the old menu.)
// 3. On a car whose roof carries neither (Medved, Strelica, Vidra; Jelen and Zmaj have both places now): the roof opens nothing, the shop does not offer them.
// One car of the three a file (2. 1. 2027: all in one took 1766 s on GitHub's machine, the limit is 30 min): Kolibri here, Merjasec in -2, Ris and the
// cars without the two places in -3. All at once: DEL=vse
//   node tests/browser/garage-streha-trgovina.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('the roof\'s two parts in the garage\'s shop');
const srv = await serve();
const browser = await launch();
const SHOT = process.env.SHOT_DIR || '';
const DEL = process.env.DEL || '1', del = (n, ids) => DEL === 'vse' || DEL === n ? ids : [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: '' })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; });
  const ELS = ['streha', 'stresna_zajemalka'];
  const shop = await page.evaluate((ELS) => ELS.map(el => { const E = GarageShop.EL[el], D = DELI_DATA.elementi.find(q => q.id === el); return !!E && !!D && E.n[0] === D.element && E.n[1] === D.element_en && E.c.length === 4 && E.c.every((c, t) => c[1].length === 4 && c[1].every((o, j) => o[1] === GarageShop.razred(D.kategorije[t].moznosti[j].cena_eur, t) && o[1] > 0)); }), ELS)
    .catch(e => [String(e)]);
  T.check('the shop sells streha and stresna_zajemalka: the names and the sixteen prices of js/data/deli.js, the better classes +25, +50, +100 %', shop.length === 2 && shop.every(q => q === true), JSON.stringify(shop));
  const shot = async (n) => { if (SHOT) await page.screenshot({ path: SHOT + '/' + n + '.png' }); };
  const settle = async (s) => { let t = 0; while (t < s) { t += 0.5; if (!await page.evaluate(() => { __garage.advance(0.5); return Garage3D.busy || Garage3D.swapping || Garage3D.moving; })) break; } await page.evaluate(() => { __garage.advance(1); const g = Garage3D.renderer.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }); return t; };   // (the pixel read waits for the pictures of a show still queued: without it a slow machine's next click waited over 20 s for them)
  const press = (a) => page.click(`#g-klik [data-a="${a}"]`, { timeout: 20000 });   // (a real click: a tile "k:<n>", 0 as sold; "kupi" the big button; "zapri" the cross)
  // (the car: the user's own, money enough; where on the picture its roof answers for each of the two)
  const car = async (id) => { await page.evaluate((id) => { const g = __garage; GarageKlik.back(); g.pickCar(id); g.S.cars[id].own = true; g.S.cars[id].parts = {}; g.S.cars[id].have = {}; g.S.money = 50000; g.render(); }, id); await settle(20); };
  const roof = () => page.evaluate(() => { const seen = {}; for (let y = 40; y < innerHeight - 40; y += 6) for (let x = 40; x < innerWidth - 40; x += 6) { const h = Garage3D.pick(x, y); if (h && h.key === 'car:el' && (h.el === 'streha' || h.el === 'stresna_zajemalka')) (seen[h.el] = seen[h.el] || []).push([x, y]); }
    const o = {}; for (const k in seen) o[k] = seen[k][seen[k].length >> 1]; return o; });
  const state = (id, el) => page.evaluate(([id, el]) => { const g = __garage, c = g.S.cars[id], cv = Garage3D.cur; let n = 0; cv.v.grp.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.position) n += o.geometry.attributes.position.count; });
    return { car: cv.M.id, money: g.S.money, part: c.parts[el] || null, deli: (cv.spec.deli && cv.spec.deli[el]) || 0, n, menu: GarageKlik.M.st.el, btn: (document.querySelector('#g-klik .gk-gl') || {}).textContent || '', on: (document.querySelector('#g-klik .gk-moz .on') || { dataset: {} }).dataset.a || '' }; }, [id, el]);
  const tap = async (p) => { await page.evaluate(([x, y]) => __garage.onTap(x, y), p); await settle(20); };
  const shut = async (id, el) => { const open = await state(id, el); await press('zapri'); await settle(20); return Object.assign(await state(id, el), { open }); };   // (the meshes are counted with the choices shut: the blue edge has some of its own)
  for (const id of [...del('1', ['kolibri']), ...del('2', ['merjasec']), ...del('3', ['ris'])]) {
    await car(id);
    for (const el of ELS) {
      const R = await roof(), s0 = await state(id, el);
      if (!R[el]) { T.check(`${id} ${el}: its place on the roof answers a tap`, false, JSON.stringify(R)); continue; }
      await tap(R[el]); const m1 = await state(id, el);
      await press('k:2'); await settle(20);
      const pv = await state(id, el), price = await page.evaluate((el) => __garage.price(el, 0, 1), el);
      if (id === 'kolibri') await shot(`${id}-${el}-1-izbira`);
      await press('kupi'); const tb = await settle(60); await shot(`${id}-${el}-2-kupljeno`); const s1 = await shut(id, el);
      T.check(`${id} ${el}: a tap on the roof opens its choices, the chosen one shown on the car at once`, s0.car === id && !s0.menu && m1.menu === el && m1.on === 'k:0' && /Kupi in namesti/.test(pv.btn) && pv.deli === 2, JSON.stringify({ at: R[el], m0: s0.menu, m1: m1.menu, on: m1.on, btn: pv.btn, pv: pv.deli }));
      T.check(`${id} ${el}: bought (the money down by its price), fitted, on the car`, price > 0 && s1.money === s0.money - price && !!s1.part && s1.part.join() === '0,1' && s1.deli === 2 && s1.n !== s0.n && tb < 60 && /Vgrajeno/.test(s1.open.btn) && !s1.menu, JSON.stringify({ price, m0: s0.money, m1: s1.money, part: s1.part, deli: s1.deli, n0: s0.n, n1: s1.n, t: tb, btn: s1.open.btn, menu: s1.menu }));
      const R2 = await roof(); await tap(R2[el] || R[el]); const m2 = await state(id, el);
      await press('k:0'); await settle(20); await press('kupi'); const ts = await settle(60); if (id === 'kolibri') await shot(`${id}-${el}-3-serijsko`); const s2 = await shut(id, el);
      T.check(`${id} ${el}: »Serijsko« takes it off, the car as before, no money back or taken`, m2.menu === el && m2.on === 'k:2' && /Vgrajeno/.test(m2.btn) && !s2.part && !s2.deli && s2.n === s0.n && s2.money === s1.money && ts < 60, JSON.stringify({ m2: m2.menu, on: m2.on, btn: m2.btn, part: s2.part, deli: s2.deli, n0: s0.n, n2: s2.n, money: s2.money }));
      await tap(R[el]); await press('k:2'); await settle(20); const m3 = await state(id, el);
      await press('kupi'); const tr = await settle(60), s3 = await shut(id, el);
      T.check(`${id} ${el}: the owner's part fitted again free`, m3.menu === el && /Namesti/.test(m3.btn) && !/Kupi/.test(m3.btn) && s3.money === s1.money && s3.deli === 2 && s3.n === s1.n && tr < 60, JSON.stringify({ btn: m3.btn, money: s3.money, deli: s3.deli, n1: s1.n, n3: s3.n }));
      await page.evaluate(([id, el]) => { const g = __garage; delete g.S.cars[id].parts[el]; g.render(); Garage3D.show(Object.assign({}, Garage3D.cur.spec, { deli: {} })); g.advance(2); }, [id, el]);   // (the next part on the bare car)
    }
  }
  for (const id of del('3', ['medved', 'strelica', 'vidra'])) {
    await car(id);
    const r = await page.evaluate((id) => ({ car: Garage3D.cur.M.id, shows: ['streha', 'stresna_zajemalka'].map(el => __garage.shows(el, id)) }), id), R = await roof();
    T.check(`${id}: its roof carries neither: nothing to tap, not offered`, r.car === id && !r.shows[0] && !r.shows[1] && !Object.keys(R).length, JSON.stringify({ r, R }));
  }
  T.check('no errors on the page', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
