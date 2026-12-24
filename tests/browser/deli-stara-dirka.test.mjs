// @run 120 s
// @run with ^js/deli/|^js/data/deli\.js$|^js/deli\.js$|^js/render\.js$|^js/garage\.js$
// The garage's parts on SAMUM 4x4, TAIFUN LM and FORMULA ORKAN in the race (B834): whatever has a place on them (DELI.mounts: what the
// garage offers and draws) is drawn on the race's car too, in every one of its 16 options:
//  1. the shape parts in the layer over the body, the rims on all four wheels, the wing of the prototype and the formula in the stock one's place
//  2. the stock detail such a part stands in for is not drawn (the SAMUM's rear wheels in the body, the stock wing, its flap and pylon)
//  3. the wheels turn, the front ones steer, a wheel off is hidden and its piece has the same rims; a lost wing is hidden, a refit brings both back
//  4. a car without parts has no layer and the stock geometries
//  5. what the garage's menu offers these cars has a place on them, or is one of VEDNO below (a level or a tyre, no part of a shape)
//   node tests/browser/deli-stara-dirka.test.mjs [truck|lm|formula]   (one car alone; none: all three)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('deli-stara-dirka'), CARS = process.argv[2] ? [process.argv[2]] : ['truck', 'lm', 'formula'];
const srv = await serve(), browser = await launch();
try {
  await Promise.all(CARS.map(async (id) => {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: id, carV: 3, cars: 2, quality: 'low', shadows: 0, camera: 'chase' }, { width: 320, height: 180 });
    await startTrack(page, 'jezero');
    const r = await page.evaluate((id) => {
      const g = window.__game, P = g.race.player, M = P.m, mo = M.def.mounts, NO = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'zatemnitev'];   // (under the skin, the glass's tint: no shape)
      g.pause && g.pause(); const fit = (d) => { P.deli = d; Render.attachRace(g.race); return Render.viewOf(P); };
      const tris = (o) => { let n = 0; o.traverse(m => { if (m.isMesh && m.geometry.attributes.position) n += m.geometry.attributes.position.count / 3; }); return n; };
      const out = { id: M.id, bad: [], els: 0, opts: 0 }, v0 = fit(undefined), wing0 = v0.fp && v0.fp.parts.bumperR.geometry, body0 = v0.body.geometry, w0 = v0.wf[0].geometry, n0 = body0.attributes.position.count;
      out.stock = !v0.oldDeli && !!w0 && v0.wr.length === (id === 'truck' ? 0 : 2) && (id === 'truck') === !!body0.userData.wr;
      const els = Object.keys(mo).filter(e => DELI.has(e) && !NO.includes(e)); out.els = els.length; out.list = els.join(' ');
      const seen = new Set();
      for (let k = 1; k <= 16; k++) {
        const d = {}; for (const e of els) d[e] = k; const v = fit(d), L = v.oldDeli, pa = L && L.mesh.geometry.attributes.position.array;
        if (!L || !L.mesh.visible || !L.mesh.parent) { out.bad.push('layer' + k); continue; }
        for (const e of els) { out.opts++;
          if (e === 'platisca') { const W = v.wf.concat(v.wr), at = (w) => w.geometry.attributes.position.count;
            if (W.length !== 4 || W.some(w => !w.visible || w.geometry === w0 || at(w) < 300)) out.bad.push(e + k); seen.add(at(W[0]) + ':' + W[0].geometry.attributes.position.array.slice(0, 3000).reduce((a, b, i) => a + b * (i % 97), 0).toFixed(3));
            if (v.body.geometry.userData.wr) out.bad.push('stock rear wheels in the body' + k);
          } else if (e === 'krilo' && v.fp) { const w = v.fp.parts.bumperR; w.geometry.computeBoundingBox(); const b = w.geometry.boundingBox;
            if (!w.visible || w.geometry === wing0 || w.name !== 'deli:krilo' + k || tris(w) < 12 || b.max.x - b.min.x < 0.1 || b.max.z - b.min.z < 0.6) out.bad.push(e + k);
            if (v.fp.flap.children.length) out.bad.push('stock flap' + k); if (id === 'formula' && v.body.geometry.attributes.position.count !== n0 - 36) out.bad.push('stock pylon' + k);
          } else { const want = Render.deliMesh(M, e, k, P.color); if (!want) continue; want.traverse(o => o.geometry && o.geometry.dispose());
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b] of L.ids[e] || []) for (let i = a; i < b; i++) { x0 = Math.min(x0, pa[i * 3]); x1 = Math.max(x1, pa[i * 3]); y0 = Math.min(y0, pa[i * 3 + 1]); y1 = Math.max(y1, pa[i * 3 + 1]); z0 = Math.min(z0, pa[i * 3 + 2]); z1 = Math.max(z1, pa[i * 3 + 2]); }
            const tail = e === 'zadnje_luci'; if (!tail && !((x1 - x0) + (y1 - y0) + (z1 - z0) > 0.03)) out.bad.push(e + k); } }
      }
      out.looks = seen.size;
      return out;
    }, id);
    T.check(`${id}: without parts no layer, the stock body and wheels`, r.id === id && r.stock, JSON.stringify(r).slice(0, 300));
    T.check(`${id}: every offered part drawn in the race, the stock one it replaces not (${r.els} parts, ${r.opts} options)`, r.opts === r.els * 16 && !r.bad.length, r.bad.slice(0, 14).join(' ') || r.list);
    T.check(`${id}: the 16 rims are different`, r.looks >= 14, String(r.looks));
    const m = await page.evaluate(async (id) => {
      const g = window.__game, P = g.race.player, wait = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))), d = { platisca: 3 }; if (P.m.def.mounts.krilo) d.krilo = 12;
      P.deli = d; Render.attachRace(g.race); if (g.resume) g.resume(); let v = Render.viewOf(P); const st = (w) => { w.updateMatrix(); return Array.from(w.matrix.elements, x => +x.toFixed(4)).join(); };
      const a = v.wf.concat(v.wr).map(st); for (let i = 0; i < 12 && !(P.speed > 6); i++) g.sim(1, true); await wait(); await wait(); v = Render.viewOf(P); const b = v.wf.concat(v.wr).map(st), turn = a.every((s, i) => s !== b[i]);
      if (g.pause) g.pause(); P.delta = 0.3; await wait(); const steer = v.wf.every(w => Math.abs(Math.abs(w.rotation.y) - 0.3) < 0.02) && v.wr.every(w => Math.abs(w.rotation.y) < 0.02); P.delta = 0; if (g.resume) g.resume();
      const same = v.wf.concat(v.wr).every(w => /./.test(w.geometry.uuid)) && v.wf[0].geometry === v.wf[1].geometry && v.wr.length === 2;
      const wing = () => { const q = v.fp && v.fp.parts.bumperR; if (q) return q.visible; const L = v.oldDeli; if (!L) return false; const p = L.mesh.geometry.attributes.position.array, [i] = L.ids.krilo[0]; return p[i * 3] !== p[i * 3 + 3] || p[i * 3 + 1] !== p[i * 3 + 4] || p[i * 3 + 2] !== p[i * 3 + 5]; };
      const w0 = wing(); if (v.fp) P.lost.bumperR = 1; if (P.wreck) { P.wreck.wl = 1 | 4; P.detach = (P.detach || []).concat('wheelFL', 'wheelRL'); } await wait(); v = Render.viewOf(P); const off = { fl: v.wf.map(w => w.visible).join(), r: v.wr.map(w => w.visible).join(), loose: ['wheelFL', 'wheelRL'].map((k, i) => { const w = (i ? v.wr : v.wf)[0].geometry, L = v.loose && v.loose[k], d = (g.race.debris || []).find(q => q.part === k); let ok = !!L && L.geo === w; if (d && d.mesh && d.mesh.traverse) d.mesh.traverse(o => { ok = ok || o.geometry === w; }); return ok; }).join(), wing: wing() };
      if (P.wreck) { P.wreck.wl = 0; P.wreck.fix = (P.wreck.fix || 0) + 1; } await wait(); const back = v.wf.concat(v.wr).every(w => w.visible);
      return { turn, steer, same, w0, off, back, wreck: !!P.wreck, fp: !!v.fp };
    }, id);
    T.check(`${id}: the wheels with the rims turn with the car, the front ones steer`, m.turn && m.steer && m.same, JSON.stringify(m));
    T.check(`${id}: a wheel off is hidden, its piece has the rims; a lost wing hidden; the refit brings the wheels back`, m.wreck && m.off.fl === 'false,true' && m.off.r === 'false,true' && m.off.loose === 'true,true' && m.w0 && (!m.fp || !m.off.wing) && m.back, JSON.stringify(m));
    T.check(`${id}: no errors`, !errors.length, errors.slice(0, 3).join(' | '));
    await page.close();
  }));
  const page = await (await browser.newContext()).newPage(); await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && typeof Garage3D !== 'undefined' && Garage3D.ready, null, { timeout: 180000 });
  const VEDNO = ['gume', 'zavore', 'aero'], bad = await page.evaluate(([CARS, VEDNO]) => CARS.flatMap(id => { const mo = Core.MODELS.find(m => m.id === id).def.mounts; return Object.keys(GarageShop.EL).filter(e => DELI.has(e) && __garage.shows(e, id) && !VEDNO.includes(e) && !mo[e]).concat(Object.keys(mo).filter(e => GarageShop.EL[e] && !__garage.shows(e, id))).map(e => id + ':' + e); }), [CARS, VEDNO]);
  T.check('the menu offers exactly what has a place on these cars (and the tyres, the brakes, the aero level)', !bad.length, bad.join(' '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done && T.done();
