// KAZE RS's bonnet in the garage with the race's damage on the car (K125, 24. 12. 2026; KAZE RS is a car without a kit, its bonnet the
// loft's own triangles, js/garage3d.js kzLid):
//  1. a damaged KAZE RS (knocks on the bonnet, the race's state: Render.garageState): the bonnet opens as one (the race's panel over it
//     turns with it, none left shut under it), and shut again the body is exactly as before, dent by dent
//  2. the bonnet lost in the race: none to open, the body untouched
//  3. a clean KAZE RS built after the damaged ones: its bonnet opens and shuts, the body as built
//  4. the damaged one repaired (the state undone): the bonnet opens and shuts, the body as built
//   node tests/browser/garaza-kaze-hauba.test.mjs
// @run 60 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|render)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-kaze-hauba');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, demo: false, flag: '', guide: 1 })); } catch (e) { /* none */ } });
  await page.goto(srv.base + '/garaza.html?car=levs');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  // (the page's helpers: a KAZE RS shown with a state of the race's or clean; the bonnet's twelve triangles, found on the body as built)
  await page.evaluate(() => { __garage.hold = true; const N4 = () => [0, 0, 0, 0];
    window.__kz = {
      skoda: (lost) => ({ dmg: 0.3, cona: {}, lost: lost.slice(), kolesa: N4(), praske: 0.2,
        dirka: { k: 0.2, blato: 0, scr: 0.2, udarci: [{ lx: 1.6, lz: 0.1, amt: 0.3 }, { lx: 1.25, lz: -0.35, amt: 0.25 }, { lx: 1.95, lz: 0.4, amt: 0.2 }], lost: lost.slice(), luc: N4(), okna: N4(), wl: 0, roof: 0, dmg: 0.3, dz: N4(), cd: N4() } }),
      show: (skoda) => { Garage3D.show({ M: Core.MODELS.find(m => m.id === 'kaze'), color: 0xd81f2a, stripe: true, upg: {}, cond: { clean: 1, body: 1, engine: 1 }, skoda: skoda || undefined }); __garage.advance(0.5); },
      tris: (p, n) => { const T = []; for (let i = 0; i + 9 <= p.length; i += 9) { let ok = n[i + 1] + n[i + 4] + n[i + 7] > 1.5; for (let k = 0; ok && k < 9; k += 3) ok = p[i + k] > 0.975 && p[i + k] < 2.185 && Math.abs(p[i + k + 2]) < 0.805 && p[i + k + 1] > 0.6; if (ok) T.push(i); } return T; },
      body: () => Array.from(Garage3D.cur.v.body.geometry.attributes.position.array),
      top: (T) => { const p = Garage3D.cur.v.body.geometry.attributes.position.array; let y = -1e9; for (const i of T) for (let k = 1; k < 9; k += 3) y = Math.max(y, p[i + k]); return y; },
      box: () => { const b = Garage3D.cur.v.parts && Garage3D.cur.v.parts.hood; if (!b) return null; if (b.matrixAutoUpdate) b.updateMatrix(); b.parent.updateMatrix(); const w = new THREE.Vector3().setFromMatrixPosition(b.parent.matrix.clone().multiply(b.matrix)); return { vis: b.visible, y: w.y, auto: b.matrixAutoUpdate }; },   // (in the body's frame)
      diff: (a, b) => { if (a.length !== b.length) return -1; let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; },
      // (the bonnet up and shut again: what opened, how high its top and the race's panel went, the body before and after)
      swing: (T) => { const K = window.__kz, a = K.body(), y0 = K.top(T), b0 = K.box(), open = Garage3D.openPart('hood'); __garage.advance(1.2);
        const y1 = K.top(T), b1 = K.box(), name = (Garage3D.opened || {}).name || null; Garage3D.openPart(null); __garage.advance(1.5); const b2 = K.box();
        return { open, name, up: +(y1 - y0).toFixed(3), boxUp: b0 && b1 ? +(b1.y - b0.y).toFixed(3) : null, boxBack: b0 && b2 ? b2.auto && Math.abs(b2.y - b0.y) < 1e-6 : null, vis: b0 ? b0.vis : null, same: K.diff(a, K.body()), shut: !Garage3D.isOpen('hood') }; } }; });

  // 1. the damaged car first (before any clean one was opened)
  const d = await page.evaluate(() => { const K = window.__kz; K.show(K.skoda([])); const cv = Garage3D.cur, v = cv.v, G = v.body.geometry, u = v.gsUndo && v.gsUndo.geos.get(G);
    if (!u) return { state: false };
    const T = window.__kzT = K.tris(u.a.position, u.a.normal), clean = window.__kzClean = Array.from(u.a.position), now = K.body(); let dent = 0; for (const i of T) for (let k = 0; k < 9; k++) dent = Math.max(dent, Math.abs(now[i + k] - clean[i + k]));
    return Object.assign({ state: true, id: cv.M.id, n: T.length, dent: +dent.toFixed(3), own: !!v.ownGeo }, K.swing(T), { again: K.swing(T) }); });
  T.check('the damaged KAZE RS: the race\'s state on it (its body its own copy), the bonnet\'s twelve triangles dented', d.state && d.id === 'kaze' && d.n === 12 && d.own && d.dent > 0.02, JSON.stringify(d));
  T.check('the damaged KAZE RS: the bonnet opens', d.open === true && d.up > 0.3, JSON.stringify(d));
  T.check('the damaged KAZE RS: one bonnet (the race\'s panel over it turns with it, and is back shut)', d.vis === true && d.boxUp > 0.2 && d.boxBack === true, JSON.stringify(d));
  T.check('the damaged KAZE RS: shut again, the body exactly as before (the dents stay)', d.same === 0 && d.shut, JSON.stringify(d));
  T.check('the damaged KAZE RS: a second time the same', d.again && d.again.open === true && d.again.up > 0.3 && d.again.same === 0 && d.again.boxBack === true, JSON.stringify(d.again));

  // 2. the bonnet lost in the race
  const l = await page.evaluate(() => { const K = window.__kz; K.show(K.skoda(['hood'])); const b = K.box(), a = K.body(), open = Garage3D.openPart('hood'); __garage.advance(1.2);
    const o = { box: b && b.vis, under: !!(Garage3D.cur.v.under && Garage3D.cur.v.under.hood && Garage3D.cur.v.under.hood.visible), open, isOpen: Garage3D.isOpen('hood'), same: K.diff(a, K.body()) }; Garage3D.openPart(null); __garage.advance(0.5); return o; });
  T.check('the bonnet lost in the race: none to open, the body untouched', l.box === false && l.under && l.open === false && !l.isOpen && l.same === 0, JSON.stringify(l));

  // 3. a clean car after the damaged ones
  const c = await page.evaluate(() => { const K = window.__kz; K.show(null); const v = Garage3D.cur.v; return Object.assign({ own: !!v.ownGeo, clean: K.diff(window.__kzClean, K.body()) }, K.swing(window.__kzT)); });
  T.check('a clean KAZE RS after the damaged ones: the body as built, its bonnet opens and shuts', c.clean === 0 && c.open === true && c.up > 0.3 && c.same === 0 && c.shut, JSON.stringify(c));

  // 4. the damaged one repaired
  const p = await page.evaluate(() => { const K = window.__kz; K.show(K.skoda([])); const cv = Garage3D.cur, s1 = K.swing(window.__kzT); cv.spec.skoda = null; GarazaOsnova.uporabi(THREE, cv); __garage.advance(0.2);
    return { s1, clean: K.diff(window.__kzClean, K.body()), s2: K.swing(window.__kzT), after: K.diff(window.__kzClean, K.body()) }; });
  T.check('the damaged KAZE RS repaired: the body as built, its bonnet opens and shuts, no dent back', p.s1.open === true && p.s1.same === 0 && p.clean === 0 && p.s2.open === true && p.s2.up > 0.3 && p.s2.same === 0 && p.after === 0, JSON.stringify(p));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
