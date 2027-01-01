// The seven cars without a kit in the garage, with a bought bonnet, mirrors and (the formula, the prototype) wing, damaged (the review of
// 28. 12. 2026): what is lost in the race is gone from the garage's car too, its overlay included. The car with the part and the car without,
// both with the same piece lost: not a triangle more. Before it is lost, the bought part is on the car, one mirror a side, and turns with the
// opened bonnet.
//   node tests/browser/garaza-odpadanje.test.mjs            (SLIKE=<folder>: pictures of each state)
// @run 90 s
// @run with ^js\/deli\/|^js\/garaza-detajl\/|^js\/(garage|garage3d|render|deli)\.js$|^js\/cars\/|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-odpadanje');
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t), DIR = process.env.SLIKE;
const srv = await serve();
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 560 } }), errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !noise(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { if (localStorage.getItem('apex-garage')) return;
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'ev', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
  await page.goto(srv.base + '/garaza.html?car=ev');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 240000 });
  await page.evaluate(() => { const G = __garage.G, s0 = G.cur.spec;
    const dk = (o) => Object.assign({ k: 0.7, blato: 0, scr: 0, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] }, o);
    window.pokazi = (id, deli, lost) => { const M = Core.MODELS.find(m => m.id === id);
      G.show(Object.assign({}, s0, { M, deli, wreck: null, cond: { clean: 1, body: 1, engine: 1 }, skoda: lost ? { dmg: 0.5, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: dk({ dmg: 0.5, lost }) } : null })); __garage.advance(0.2); return G.cur; };
    // the car's triangles in sight (without the dark plate under it, cut to the measure of the car), in the car's frame: [their middles, size], hashed by 1 cm (the two cars stand a hair apart: and still settle on their springs: compared to 1 cm)
    const key = (x, y, z) => x * 73856093 ^ y * 19349663 ^ z * 83492791, C = (x) => Math.floor(x * 100);
    window.trik = (cv) => { const L = [], H = new Map(), v = cv.v, I = new THREE.Matrix4(), A = [0, 1, 2].map(() => new THREE.Vector3()), e = new THREE.Vector3(), f = new THREE.Vector3(); cv.root.updateMatrixWorld(true); I.copy(v.grp.matrixWorld).invert();
      cv.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position || o === v.blob || o === v.marker || o === cv.under) return; for (let q = o; q && q !== cv.root; q = q.parent) if (!q.visible) return;
        const g = o.geometry, p = g.attributes.position, ix = g.index, d = g.drawRange, n = Math.min(ix ? ix.count : p.count, d.start + d.count), m = new THREE.Matrix4().multiplyMatrices(I, o.matrixWorld);
        for (let i = d.start; i + 2 < n; i += 3) { for (let j = 0; j < 3; j++) A[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m);
          const ar = e.subVectors(A[1], A[0]).cross(f.subVectors(A[2], A[0])).length() / 2; if (ar < 1e-6) continue;
          const t = [(A[0].x + A[1].x + A[2].x) / 3, (A[0].y + A[1].y + A[2].y) / 3, (A[0].z + A[1].z + A[2].z) / 3, ar], k = key(C(t[0]), C(t[1]), C(t[2])); L.push(t); (H.get(k) || H.set(k, []).get(k)).push(t); } });
      return { L, H }; };
    window.ima = (S, t) => { for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const q of S.H.get(key(C(t[0]) + x, C(t[1]) + y, C(t[2]) + z)) || []) if (Math.hypot(q[0] - t[0], q[1] - t[1], q[2] - t[2]) < 0.01 && Math.abs(q[3] - t[3]) < 0.1 * t[3] + 2e-5) return true; return false; };
    // (a's that b has not: how many, their box)
    window.vec = (a, b) => { const R = a.L.filter(t => !ima(b, t)), B = [9, -9, 9, -9, 9, -9]; for (const t of R) for (let q = 0; q < 3; q++) { B[q * 2] = Math.min(B[q * 2], +t[q].toFixed(2)); B[q * 2 + 1] = Math.max(B[q * 2 + 1], +t[q].toFixed(2)); } return { n: R.length, b: B }; }; });
  if (DIR) await page.addStyleTag({ content: 'body *{visibility:hidden!important} #g-gl{visibility:visible!important}' });
  const pic = async (name) => { if (!DIR) return; await page.evaluate(() => { const u = Garage3D._dbg.user; u.yaw = 0.75; u.vy = 0; u.zoom = 0.55; }); await page.waitForTimeout(1500); await page.screenshot({ path: `${DIR}/${name}.png` }); };
  for (const id of ['kaze', 'rally', 'muscle', 'ev', 'truck', 'lm', 'formula']) {
    const pet = id !== 'lm' && id !== 'formula', J = pet ? [['hauba', ['hood']], ['ogledala', ['mirrorL', 'mirrorR']]] : [['krilo', ['bumperR']]];
    for (const [el, lost] of J) { const r = await page.evaluate(([id, el, lost]) => { const d = { [el]: 6 }, on = trik(pokazi(id, d, [])), on0 = trik(pokazi(id, null, [])), off = trik(pokazi(id, d, lost)), off0 = trik(pokazi(id, null, lost)), cist = trik(pokazi(id, d, null)), cist0 = trik(pokazi(id, null, null));
        return { cist: vec(cist, cist0), on: vec(on, on0), off: vec(off, off0) }; }, [id, el, lost]);
      T.check(`${id} ${el}: the bought part on the car, clean and damaged`, r.cist.n > 20 && r.on.n > 20, JSON.stringify([r.cist, r.on]));
      T.check(`${id} ${el}: lost in the race (${lost}), nothing of it is left`, r.off.n === 0, JSON.stringify(r.off)); }
    if (pet) {
      // one mirror lost: the other stays
      const r = await page.evaluate((id) => { const d = { ogledala: 6 }, o = {}, bz = trik(pokazi(id, null, ['mirrorL', 'mirrorR'])); for (const l of ['mirrorL', 'mirrorR']) o[l] = vec(trik(pokazi(id, d, [l])), bz); return o; }, id);
      T.check(`${id}: one mirror lost, the bought one of the other side stays alone`, r.mirrorL.n > 10 && r.mirrorL.b[4] > 0 && r.mirrorR.n > 10 && r.mirrorR.b[5] < 0, JSON.stringify(r));
      // opened, clean and damaged: the bought bonnet goes up with it
      const q = await page.evaluate((id) => { const o = {}; for (const s of [null, []]) { const cv = pokazi(id, { hauba: 6 }, s), a = trik(cv), ok = Garage3D.openPart('hood'); __garage.advance(1.5); const b = trik(cv), dn = vec(a, b), up = vec(b, a);
          Garage3D.openPart(null); __garage.advance(1.5); o[s ? 'skoda' : 'cel'] = { ok, up: up.b[3], bil: dn.b[3] }; }
        // (what of the bought bonnet still lies there once it is open)
        for (const s of [null, []]) { const bare = trik(pokazi(id, null, s)), cv = pokazi(id, { hauba: 6 }, s), part = trik(cv).L.filter(t => !ima(bare, t)); Garage3D.openPart('hood'); __garage.advance(1.5); const now = trik(cv); let left = 0; for (const t of part) if (ima(now, t)) left++; o[s ? 'skoda' : 'cel'].left = left; o[s ? 'skoda' : 'cel'].part = part.length; Garage3D.openPart(null); __garage.advance(1.5); }
        return o; }, id);
      for (const k of ['cel', 'skoda']) T.check(`${id} ${k === 'cel' ? 'whole' : 'damaged'}: the opened bonnet takes the bought one up, nothing of it stays over the bay`, q[k].ok && q[k].up > q[k].bil + 0.1 && q[k].part > 20 && q[k].left === 0, JSON.stringify(q[k]));
    }
    if (DIR) { const D = pet ? { hauba: 6, ogledala: 6 } : { krilo: 6 }, L = pet ? ['hood', 'mirrorL', 'mirrorR'] : ['bumperR'];
      for (const [n, l] of [['cel', null], ['skoda', []], ['brez', L]]) { await page.evaluate(([id, D, l]) => { pokazi(id, D, l); }, [id, D, l]); await pic(`${id}-${n}`); }
      if (pet) { await page.evaluate(([id, D]) => { pokazi(id, D, null); Garage3D.openPart('hood'); __garage.advance(1.5); }, [id, D]); await pic(`${id}-odprt`); await page.evaluate(() => { Garage3D.openPart(null); __garage.advance(1.5); }); } }
  }
  T.check('no errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await page.close();
} finally { await browser.close(); srv.close(); }
T.done();
