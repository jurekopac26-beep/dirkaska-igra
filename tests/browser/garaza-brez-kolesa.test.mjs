// A car with a wheel off in the garage (the user's choice A, 30. 12. 2026): it stands leaned onto the missing wheel's corner, as in the race:
//  1. the lean is the race's own (v.sagQ, v.sagP), nothing of the body in the floor; no dark patch where the tyre is missing, the other three stay
//  2. it stays put (no creeping from frame to frame), the robots' measure of the body is the level car's
//  3. a show (an upgrade) begins only with the car level; after it, the wheel still missing, the car leans again
//  4. mended: level again, smoothly, the fourth patch back; a whole car is never moved
//   node tests/browser/garaza-brez-kolesa.test.mjs
// @run 90 s
// @run with ^js\/garaza-detajl\/|^js\/garage3d\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-brez-kolesa');
const ZIB = 0.003;   // (m: the engine's idle shake of the body, a millimetre or so; the lean itself is 4 .. 9 degrees, 9 .. 20 cm at a corner)
const srv = await serve(), browser = await launch(), errors = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 480, height: 640 }, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, demo: false, flag: '', guide: 1 })));
  await page.goto(srv.base + '/garaza.html?car=levs');
  await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur && __garage.G.cur.gd, null, { timeout: 300000 });
  const r = await page.evaluate(async () => {
    const g = __garage, G = g.G, out = {}; g.hold = true; g.advance(4);
    const c = G.cur, v = c.v, B = v.bodyG, M = c.M;
    const pose = () => { B.updateMatrix(); return B.matrix.toArray(); }, far = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
    const lisa = () => { const I = c.contact.geometry.index.array; return c.wheels.map((w, i) => new Set(I.slice(i * 6, i * 6 + 6)).size === 4); };
    const p0 = pose(); g.advance(1); out.cel = far(p0, pose()); out.lise0 = lisa();
    const box0 = c.rbox && Object.assign({}, c.rbox);
    const wl = (k) => GarazaOsnova.skoda(THREE, c, k == null ? null : { dmg: 0.5, cona: { spredaj: 0.5 }, lost: [], kolesa: [0, 1, 2, 3].map(i => +(i === k)), praske: 0.35,
      dirka: { k: 0.25, blato: 0.1, scr: 0.35, udarci: [{ lx: M.len * 0.42, lz: M.wid * 0.4, amt: 0.1 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 1 << k, roof: 0, dmg: 0.5, dz: [0.5, 0, 0, 0], cd: [0.5, 0, 0, 0] } });
    // 1. each wheel in turn
    out.kolesa = [0, 1, 2, 3].map(k => { wl(k); g.advance(1); const q = v.sagQ, w = c.wheels[k];
      if (!q) return { k, q: false };
      const y = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(B.matrix).y; pose();
      const want = new THREE.Matrix4().compose(v.sagP, q, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().fromArray(p0));
      B.updateMatrixWorld(true); const A = v.body.geometry.attributes.position, n = v.body.geometry.userData.outerN || A.count, p = new THREE.Vector3(); let lo = 9;
      for (let i = 0; i < n; i++) { p.fromBufferAttribute(A, i).applyMatrix4(v.body.matrixWorld); lo = Math.min(lo, p.y); }
      return { k, q: true, kakor: far(want.toArray(), B.matrix.toArray()), nizje: -y(w.x, w.z), nasproti: y(-w.x, -w.z), lo: lo - G.cur.root.getWorldPosition(p).y, lise: lisa() }; });
    // 2. it stays put; the robots' measure
    wl(1); g.advance(1); const a = pose(); g.advance(3); out.miruje = far(a, pose()); out.calm = G.calm;
    out.meri = c.rbox && box0 ? Math.max(...['x0', 'x1', 'hw', 'top'].map(k => Math.abs(c.rbox[k] - box0[k]))) : null;
    // 3. a show: nothing of it before the car is level
    const K = c.sagK; let first = null; const done = G.service(['engine'], { body: 0.5, engine: 1, clean: 1 }); let konec = false; Promise.resolve(done).finally(() => { konec = true; });
    const pot = []; let dvig = null;
    for (let i = 0; i < 4000 && !konec; i++) { g.advance(1 / 30); const k = G.cur.sagK; if (i < 40) pot.push(+k.toFixed(2)); if (first === null && k === 0) first = i; if (dvig === null && G.cur.v.grp.position.y > 0.001) dvig = k;
      if (i > 60 && k > 0) await new Promise(q => setTimeout(q, 20)); if (i > 60 && k > 0 && !konec) { out.medtem = [i, k]; break; } if (!(i % 20)) await new Promise(q => setTimeout(q, 0)); }
    out.predstava = { K, first, dvig, konec, pot: pot.slice(0, 20) }; g.advance(1.5); out.po = G.cur.sagK;
    // 4. mended
    const z = pose(); wl(null); g.advance(1 / 60); out.gladko = far(z, pose()); g.advance(1); out.zravnan = far(p0, pose()); out.lise1 = lisa(); return out; });
  console.log(JSON.stringify(r));
  T.check('a whole car: its body where it was, four patches under the tyres', r.cel < ZIB && r.lise0.every(Boolean), JSON.stringify([r.cel, r.lise0]));
  T.check('each wheel off: leaned as in the race, its corner lower, the opposite one higher', r.kolesa.every(k => k.q && k.kakor < ZIB && k.nizje > 0.03 && k.nasproti > 0.03), JSON.stringify(r.kolesa));
  T.check('nothing of the body in the floor', r.kolesa.every(k => k.lo > -0.005), JSON.stringify(r.kolesa.map(k => k.lo)));
  T.check('no dark patch under the missing wheel, the other three stay', r.kolesa.every(k => k.lise.every((l, i) => l === (i !== k.k))), JSON.stringify(r.kolesa.map(k => k.lise)));
  T.check('it stays put and the garage rests', r.miruje < ZIB && r.calm === true, JSON.stringify([r.miruje, r.calm]));
  T.check('the robots\' measure of the body: the level car', r.meri !== null && r.meri < 1e-6, String(r.meri));
  T.check('a show: the car comes level first, stays level till its end, then leans again', r.predstava.K === 1 && r.predstava.first > 5 && r.predstava.konec && !r.medtem && !r.predstava.dvig && r.po === 1, JSON.stringify([r.predstava, r.medtem, r.po]));
  T.check('mended: level again, smoothly, the fourth patch back', r.gladko < 0.02 && r.zravnan < ZIB && r.lise1.every(Boolean), JSON.stringify([r.gladko, r.zravnan, r.lise1]));
  T.check('no errors', !errors.length, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
