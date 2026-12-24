// TITAN in the garage: the whole cab tips forward over the engine (the decision of 24. 12., »TITAN: pogled na motor«; js/cars/titan.js look.cabTilt,
// js/garage3d.js cabTilt):
// 1. A tap on the engine's place tips the cab about its front hinge: the cab's vertices move forward and up, none below the floor, the inner
//    block is drawn, the budget holds (300 draw calls, 900 thousand vertices).
// 2. It comes back exactly: on closing, on quick opening and closing, on the menu's exit and on a change of car (positions bit for bit, the draw range).
// 3. The other cars and trucks are as before (no flag: the bonnet's own way).
//   node tests/browser/garaza-titan-kabina.test.mjs
// @run 240 s
// @run with ^js\/(garage|garage3d)\.js$|^js\/cars\/(titan|cisterna|avtovoz|vetrnica)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('TITAN: the cab tips forward over the engine');
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t);
const srv = await serve();
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !noise(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { if (localStorage.getItem('apex-garage')) return;
    localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 5000000, cars: ['titan', 'cisterna'], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: 'titan', cars: {} } }));
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'titan', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const G = __garage.G;
    window.__kab = {
      snap() { const g = G.cur.v.body.geometry; return { p: g.attributes.position.array.slice(), dr: g.drawRange.count, outer: g.userData.outerN, all: g.userData.N }; },
      diff(a) { const p = G.cur.v.body.geometry.attributes.position.array; let n = 0, maxX = -9, minY = 9, x0 = -9; for (let i = 0; i < a.p.length; i += 3) { if (a.p[i] > x0) x0 = a.p[i]; if (p[i] !== a.p[i] || p[i + 1] !== a.p[i + 1] || p[i + 2] !== a.p[i + 2]) { n++; if (p[i] > maxX) maxX = p[i]; if (p[i + 1] < minY) minY = p[i + 1]; } } return { n, maxX, minY, x0 }; },
    };
  });
  const up = () => page.waitForFunction(() => __garage.G.cabUp === 1, null, { timeout: 90000 });
  const down = () => page.waitForFunction(() => __garage.G.cabUp === 0 && !__garage.G.isOpen('hood'), null, { timeout: 90000 });

  { // 1.
    const a = await page.evaluate(() => { const G = __garage.G; window.__kab0 = __kab.snap(); return { id: G.cur.M.id, flag: G.cabTilts, up: G.cabUp, dr: __kab0.dr, outer: __kab0.outer }; });
    T.check('TITAN carries the flag and stands shut', a.flag === true && a.up === 0 && a.dr === a.outer, JSON.stringify(a));
    const o = await page.evaluate(() => { const G = __garage.G; return [G.openPart('hood'), G.bayCam(true)]; });
    T.check('the cab opens and the camera goes to the engine', o[0] === true && o[1] === true, JSON.stringify(o));
    await up();
    const d = await page.evaluate(() => { const G = __garage.G, g = G.cur.v.body.geometry, i = G.renderer.info.render; return Object.assign(__kab.diff(__kab0), { dr: g.drawRange.count, all: g.userData.N, calls: i.calls, tris: i.triangles, open: G.isOpen('hood') }); });
    T.check('the cab\'s vertices tip forward', d.n > 1500 && d.maxX > d.x0 + 0.5, JSON.stringify(d));
    T.check('nothing of the cab goes below the floor', d.minY > 0.3, 'min y ' + d.minY.toFixed(2));
    T.check('the engine\'s inner block is drawn', d.open === true && d.dr === d.all, d.dr + ' of ' + d.all);
    T.check('the budget holds with the cab up', d.calls <= 300 && d.tris * 3 <= 900000, d.calls + ' calls, ' + d.tris + ' triangles');
  }
  { // 2.
    await page.evaluate(() => { const G = __garage.G; G.openPart('hood', false); G.bayCam(false); });
    await down();
    const same = () => page.evaluate(() => { const d = __kab.diff(__kab0), g = __garage.G.cur.v.body.geometry; return { n: d.n, dr: g.drawRange.count, outer: g.userData.outerN }; });
    let s = await same();
    T.check('closed, the cab is back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    await page.evaluate(() => { const G = __garage.G; for (let i = 0; i < 5; i++) { G.openPart('hood'); G.bayCam(true); G.openPart('hood', false); G.bayCam(false); } G.openPart('hood'); G.openPart('hood', false); });
    await down(); s = await same();
    T.check('after quick taps the cab is back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    // (the tap's own way: js/garage.js onTap opens it, the menu's exit (closeMenu → hoodOff) brings it back)
    const hit = await page.evaluate(() => { const G = __garage.G, c = G.renderer.domElement.getBoundingClientRect();
      for (let y = 0.2; y < 0.8; y += 0.02) for (let x = 0.1; x < 0.9; x += 0.04) { const h = G.pick(c.left + c.width * x, c.top + c.height * y); if (h && h.key === 'car:hood' && h.part === 'hood') return [c.left + c.width * x, c.top + c.height * y]; } return null; });
    T.check('a tap on the cab finds the engine\'s part', !!hit, JSON.stringify(hit));
    if (hit) {
      await page.evaluate(([x, y]) => __garage.onTap(x, y), hit);
      const o = await page.evaluate(() => __garage.G.isOpen('hood'));
      T.check('the tap tips the cab', o === true);
      await page.waitForFunction(() => __garage.G.cabUp > 0.2, null, { timeout: 60000 });
      await page.evaluate(() => __garage.closeMenu());
      await down(); s = await same();
      T.check('the exit brings the cab back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    }
    await page.evaluate(() => { const G = __garage.G; G.openPart('hood'); G.bayCam(true); });
    await page.waitForFunction(() => __garage.G.cabUp > 0.3, null, { timeout: 60000 });
    const other = await page.evaluate(() => { const id = __garage.ORDER.find(i => !/titan|cisterna|avtovoz|vetrnica/.test(i)); __garage.pickCar(id); return id; });
    await page.waitForFunction((id) => __garage.G.cur && __garage.G.cur.M.id === id, other, { timeout: 120000 });
    const p = await page.evaluate(() => { const G = __garage.G; return { flag: G.cabTilts, up: G.cabUp, open: G.isOpen('hood') }; });
    T.check('3. another car has no tipping cab and nothing open', p.flag === false && p.up === 0 && !p.open, JSON.stringify(p));
    await page.evaluate(() => __garage.pickCar('titan'));
    await page.waitForFunction(() => __garage.G.cur && __garage.G.cur.M.id === 'titan', null, { timeout: 120000 });
    await page.waitForTimeout(500);
    s = await page.evaluate(() => { const G = __garage.G, g = G.cur.v.body.geometry, p = g.attributes.position.array; let n = 0; for (let i = 0; i < __kab0.p.length; i++) if (p[i] !== __kab0.p[i]) n++; return { n, dr: g.drawRange.count, outer: g.userData.outerN, up: G.cabUp, open: G.isOpen('hood') }; });
    T.check('after a change of car TITAN stands shut and whole', s.n === 0 && s.dr === s.outer && s.up === 0 && !s.open, JSON.stringify(s));
  }
  { // 3.
    await page.evaluate(() => __garage.pickCar('cisterna'));
    await page.waitForFunction(() => __garage.G.cur && __garage.G.cur.M.id === 'cisterna', null, { timeout: 120000 });
    const c = await page.evaluate(() => __garage.G.cabTilts);
    T.check('CISTERNA is as before (no flag)', c === false);
  }
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
process.exit(process.exitCode || 0);
