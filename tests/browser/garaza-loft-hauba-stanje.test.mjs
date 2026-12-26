// The bonnet of STRELA EV (ev), SAMUM 4x4 (truck) and KAZE RS (kaze) opens with the race's state kept on the car (the review of 24. 12. 2026: with a state from
// the race, even only dirt, Render.garageState gave the body a copy of its own and the bonnet no longer opened; the race's bonnet panel then
// stayed over the open bay). For each car, in the garage:
//  1. clean: the bonnet opens and shuts, the body exactly as before
//  2. only dirty (skoda.dirka, no knocks), 3. damaged (knocks, one on the bonnet): the bonnet opens, the body stays the car's own (the bonnet's),
//     the race's panel over the bonnet turns with it, the knocks stay on it; shut: the body exactly as before it opened
//  4. repaired with the bonnet up, then shut: the body exactly the clean one (no dent kept in the bonnet's rest)
//  5. the bonnet lost in the race: it does not open
//   node tests/browser/garaza-loft-hauba-stanje.test.mjs
// @run 90 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|render)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-loft-hauba-stanje');
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t);
const srv = await serve();
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 430, height: 880 } }), errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !noise(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { if (localStorage.getItem('apex-garage')) return;
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'ev', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
  await page.goto(srv.base + '/garaza.html?car=ev');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 240000 });
  for (const id of ['ev', 'truck', 'kaze']) {
    const r = await page.evaluate((id) => {
      const G = __garage.G, s0 = G.cur.spec, M = Core.MODELS.find(m => m.id === id), L = M.len / 2, W = M.wid / 2, out = {};
      const pos = () => Array.from(G.cur.v.body.geometry.attributes.position.array), raz = (a, b) => { let mx = a.length === b.length ? 0 : 9; for (let i = 0; i < a.length && i < b.length; i++) mx = Math.max(mx, Math.abs(a[i] - b[i])); return mx; };
      const dk = (o) => Object.assign({ k: 0.7, blato: 0.5, scr: 0, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] }, o);
      const sk = (o, d) => Object.assign({ dmg: 0, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: dk(d) }, o);
      const show = (skoda) => { G.show(Object.assign({}, s0, { M, deli: null, wreck: null, cond: { clean: skoda ? 0.3 : 1, body: 1, engine: 1 }, skoda })); __garage.advance(0.1); return G.cur; };
      // (the bonnet's top and the race's panel over it, in the world: their middles)
      const lid = (cv) => { const F = cv.v.loft, b = cv.v.body, pa = b.geometry.attributes.position.array, c = new THREE.Vector3(); b.updateWorldMatrix(true, false);
        for (const i of F.tris) for (let j = i; j < i + 3; j++) c.add(new THREE.Vector3(pa[j * 3], pa[j * 3 + 1], pa[j * 3 + 2])); return c.multiplyScalar(1 / (F.tris.length * 3)).applyMatrix4(b.matrixWorld); };
      const pan = (cv) => { const p = cv.v.parts && cv.v.parts.hood; if (!p) return null; cv.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(p.matrixWorld); };
      const open = (cv) => { const a0 = pos(), l0 = lid(cv), p0 = pan(cv), ok = Garage3D.openPart('hood'); __garage.advance(1.2);
        const o = { ok, name: (Garage3D.opened || {}).name || null, own: cv.v.body.geometry === cv.v.loft.G, tub: cv.v.loft.tub.visible, a0, up: lid(cv).y - l0.y, pan: !!p0 };
        if (p0) { const p1 = pan(cv), l1 = lid(cv); o.panUp = p1.y - p0.y; o.gap = Math.abs(p1.distanceTo(l1) - p0.distanceTo(l0)); o.panVis = cv.v.parts.hood.visible; }
        return o; };
      const shut = () => { Garage3D.openPart(null); __garage.advance(1.5); return !(Garage3D.opened || {}).name; };
      // 1.
      { const cv = show(null), cel = pos(), o = open(cv); o.shut = shut(); o.same = raz(pos(), cel); delete o.a0; out.cist = o; out.celN = cel.length; out.cel = cel; }
      // 2., 3., 4.
      for (const [k, s] of [['umazan', sk({}, {})], ['poskodovan', sk({ dmg: 0.5, cona: { spredaj: 0.6 }, praske: 0.5 }, { scr: 0.5, dmg: 0.5, dz: [0.5, 0, 0, 0], cd: [0.3, 0, 0, 0], luc: [1, 0, 0, 0], udarci: [{ lx: L * 0.72, lz: 0, amt: 0.3 }, { lx: L * 0.8, lz: -W * 0.7, amt: 0.25 }, { lx: -L * 0.5, lz: W, amt: 0.2 }] })]]) {
        const cv = show(s), o = open(cv), a0 = o.a0; delete o.a0; o.dirt = cv.v.dirtU.value; o.dent = raz(a0, out.cel); o.shut = shut(); o.same = raz(pos(), a0);
        if (k === 'poskodovan') { o.again = Garage3D.openPart('hood'); __garage.advance(1.2); GarazaOsnova.skoda(THREE, cv, null); o.shut2 = shut(); o.cel = raz(pos(), out.cel); o.own2 = cv.v.body.geometry === cv.v.loft.G;
          const q = open(cv); o.open3 = q.ok && q.name === 'hood' && q.up > 0.1; shut(); o.cel3 = raz(pos(), out.cel); }
        out[k] = o; }
      // 5.
      { const cv = show(sk({ dmg: 0.5, cona: { spredaj: 0.6 }, lost: ['pokrov-motorja'] }, { dmg: 0.5, lost: ['hood'], udarci: [{ lx: L * 0.8, lz: 0, amt: 0.3 }] })), a0 = pos();
        out.brez = { vis: cv.v.parts && cv.v.parts.hood ? cv.v.parts.hood.visible : null, ok: Garage3D.openPart('hood'), same: (__garage.advance(1.2), raz(pos(), a0)) }; shut(); }
      delete out.cel; G.show(s0); __garage.advance(0.1); return out; }, id);
    const c = r.cist;
    T.check(id + ': clean, the bonnet opens (its top up, the bay shown) and shuts, the body exactly as before', c.ok && c.name === 'hood' && c.own && c.tub && c.up > 0.1 && !c.pan && c.shut && c.same === 0, JSON.stringify(c));
    for (const k of ['umazan', 'poskodovan']) { const o = r[k];
      T.check(id + ' ' + k + ': the race\'s state on the car, the body still the bonnet\'s own', o.own && o.dirt > 0.3 && (k === 'umazan' ? o.dent === 0 : o.dent > 0.02), JSON.stringify({ own: o.own, dirt: o.dirt, dent: o.dent }));
      T.check(id + ' ' + k + ': the bonnet opens', o.ok && o.name === 'hood' && o.tub && o.up > 0.1, JSON.stringify({ ok: o.ok, name: o.name, up: o.up }));
      T.check(id + ' ' + k + ': the race\'s panel over the bonnet turns with it (not left over the bay)', o.pan && o.panVis && o.panUp > 0.1 && o.gap < 0.02, JSON.stringify({ pan: o.pan, up: o.panUp, gap: o.gap }));
      T.check(id + ' ' + k + ': shut, the body exactly as before it opened (the knocks kept)', o.shut && o.same === 0, String(o.same)); }
    const p = r.poskodovan;
    T.check(id + ': repaired with the bonnet up, then shut: exactly the clean body, the bonnet opens again and shuts clean', p.again && p.shut2 && p.own2 && p.cel === 0 && p.open3 && p.cel3 === 0, JSON.stringify({ again: p.again, cel: p.cel, open3: p.open3, cel3: p.cel3 }));
    T.check(id + ': the bonnet lost in the race does not open', r.brez.vis === false && r.brez.ok === false && r.brez.same === 0, JSON.stringify(r.brez));
  }
  // 6. KAZE RS, the shop's stickers on the bonnet (the overlay on the old body): they turn with it, all as before when it is shut
  { const q = await page.evaluate(() => { const G = __garage.G, s0 = G.cur.spec, M = Core.MODELS.find(m => m.id === 'kaze'); G.show(Object.assign({}, s0, { M, deli: { nalepke: 6 }, wreck: null, cond: null, skoda: null })); __garage.advance(0.1);
      const o = G.cur.v.oldDeli.body, P = () => Array.from(o.geometry.attributes.position.array), a = P(), ok = Garage3D.openPart('hood'); __garage.advance(1.2); const b = P(); Garage3D.openPart(null); __garage.advance(1.5); const c = P();
      let on = 0, up = 0, off = 0; for (let i = 0; i < a.length; i += 3) { if (a[i] > 1.1 && a[i] < 2 && Math.abs(a[i + 2]) < 0.7 && a[i + 1] > 0.6) { on++; if (b[i + 1] > a[i + 1] + 0.02) up++; } else if (a[i] < 0.9 && b[i + 1] !== a[i + 1]) off++; }
      G.show(s0); __garage.advance(0.1); return { ok, on, up, off, same: a.every((x, i) => x === c[i]) }; });
    T.check('kaze: the stickers on the bonnet turn with it, the others stay; all as before when it is shut', q.ok && q.on > 0 && q.up === q.on && !q.off && q.same, JSON.stringify(q)); }
  T.check('no errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await page.close();
} finally { await browser.close(); srv.close(); }
T.done();
