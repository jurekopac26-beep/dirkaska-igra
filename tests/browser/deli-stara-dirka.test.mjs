// @run 120 s
// @run with ^js/deli/|^js/data/deli\.js$|^js/deli\.js$|^js/render\.js$|^js/garage\.js$
// The garage's parts on SAMUM 4x4, TAIFUN LM and FORMULA ORKAN in the race (B834): whatever has a place on them (DELI.mounts: what the
// garage offers and draws) is drawn on the race's car too, in every one of its 16 options:
//  1. the shape parts in the layer over the body, the rims on all four wheels, the wing of the prototype and the formula in the stock one's place
//  2. the stock detail such a part stands in for is not drawn (the SAMUM's rear wheels in the body, the stock wing, its flap and pylon)
//  3. the wheels turn, the front ones steer, a wheel off is hidden and its piece has the same rims; a lost wing is hidden, a refit brings both back
//  4. a car without parts has no layer and the stock geometries
//  6. (K273) a caved-in roof (roofDmg 0.3 to 1; both ways of the damage, Nastavitve xBody) takes what stands on it down with it: the SAMUM's
//     wing never hangs over the roof nor sinks into it; a pit repair brings both home
//  7. (K273b) Render.oldDeliRoof's grid finds the very triangles a walk through all of them does (OLD_ROOF below, the way it was before the
//     grid): the layer's every position bit for bit the same, step by step; both times printed, for the eye alone (no limit: a busy machine)
//  5. what the garage's menu offers these cars has a place on them, or is one of VEDNO below (a level or a tyre, no part of a shape)
//   node tests/browser/deli-stara-dirka.test.mjs [truck|lm|formula]   (one car alone; none: all three)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

// oldDeliRoof before the grid (8e62b1c), word for word but for its last line (the normals): the reference of check 7, never brought up to date with
// js/render.js for its speed; a change of the LOOK there changes it here too
const OLD_ROOF = String.raw`(v, a0, clamp) => {
    const O = v.oldDeli, a1 = v.body.geometry.attributes.position.array, og = O.mesh.geometry, A = og.attributes.position, b = A.array, T = [], tr = new Set(), P = [0, 0, 0];
    let ym = Infinity; for (let o = 0; o + 8 < a0.length; o += 9) { let ch = false; for (let q = 0; q < 9 && !ch; q++) ch = a0[o + q] !== a1[o + q]; if (!ch) continue;
      const d = (a0[o + 5] - a0[o + 8]) * (a0[o] - a0[o + 6]) + (a0[o + 6] - a0[o + 3]) * (a0[o + 2] - a0[o + 8]); if (Math.abs(d) < 1e-9) continue;   // (upright in plan: nothing lies on it)
      T.push([o, d, Math.min(a0[o], a0[o + 3], a0[o + 6]), Math.max(a0[o], a0[o + 3], a0[o + 6]), Math.min(a0[o + 2], a0[o + 5], a0[o + 8]), Math.max(a0[o + 2], a0[o + 5], a0[o + 8])]); ym = Math.min(ym, a0[o + 1], a0[o + 4], a0[o + 7]); }
    // the move of the shell under (x, y, z) into P, the highest triangle not over it (3 cm); returns the height over it, or -1: none
    const under = (x, y, z) => { let h = -Infinity; for (const [o, d, x0, x1, z0, z1] of T) { if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      const l1 = ((a0[o + 5] - a0[o + 8]) * (x - a0[o + 6]) + (a0[o + 6] - a0[o + 3]) * (z - a0[o + 8])) / d, l2 = ((a0[o + 8] - a0[o + 2]) * (x - a0[o + 6]) + (a0[o] - a0[o + 6]) * (z - a0[o + 8])) / d, l3 = 1 - l1 - l2; if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const t = l1 * a0[o + 1] + l2 * a0[o + 4] + l3 * a0[o + 7]; if (t > y + 0.03 || t <= h) continue; h = t; for (let q = 0; q < 3; q++) P[q] = l1 * (a1[o + q] - a0[o + q]) + l2 * (a1[o + 3 + q] - a0[o + 3 + q]) + l3 * (a1[o + 6 + q] - a0[o + 6 + q]); }
      return h > -Infinity ? Math.max(0, y - h) : -1; };
    if (T.length) for (const id in O.ids) { if (O.off[id]) continue; const on = [], out = [];   // (on: x, y, z, its move, its height over the roof, its index)
      for (const [i0, i1] of O.ids[id]) for (let i = i0; i < i1; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2]; if (y < ym - 0.03) continue; const h = under(x, y, z); if (h >= 0) on.push([x, y, z, P[0], P[1], P[2], h, i]); else out.push(i); }
      if (!on.length) continue;
      if (id === 'krilo') { let hl = Infinity, y0 = Infinity, y1 = -Infinity, n = 0, mz = 0, md = 0, szz = 0, szd = 0; for (const e of on) hl = Math.min(hl, e[6]); if (hl > 0.1) continue;
        for (const [i0, i1] of O.ids[id]) for (let i = i0; i < i1; i++) { y0 = Math.min(y0, b[i * 3 + 1]); y1 = Math.max(y1, b[i * 3 + 1]); }
        if (y1 - y0 >= 0.1) { const F = on.filter(e => e[6] < hl + 0.03);   // (the feet; none on the roof: it stays)
        for (const e of F) { n++; mz += e[2]; md += e[4]; } mz /= n; md /= n; for (const e of F) { szz += (e[2] - mz) ** 2; szd += (e[2] - mz) * (e[4] - md); } const k = szz > 1e-6 ? clamp(szd / szz, -0.1, 0.1) : 0;
        for (const [i0, i1] of O.ids[id]) for (let i = i0; i < i1; i++) { b[i * 3 + 1] += md + k * (b[i * 3 + 2] - mz); } A.needsUpdate = true; continue; }
        for (let j = on.length - 1; j >= 0; j--) if (on[j][6] > 0.1) out.push(on.splice(j, 1)[0][7]); }   // (its edge past the roof's, over the rear window: with the roof)
      for (const i of out) { let m = null, dm = 0.09; for (const e of on) { const d = (e[0] - b[i * 3]) ** 2 + (e[1] - b[i * 3 + 1]) ** 2 + (e[2] - b[i * 3 + 2]) ** 2; if (d < dm) { dm = d; m = e; } } if (m) on.push([0, 0, 0, m[3], m[4], m[5], -1, i]); }
      for (const e of on) { const i = e[7]; for (let q = 0; q < 3; q++) b[i * 3 + q] += e[3 + q]; tr.add((i / 3) | 0); } }
    
  }`;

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
            if (id === 'truck' && v.body.geometry.attributes.position.count !== n0 - body0.userData.wr.reduce((s, w) => s + w.b - w.a, 0)) out.bad.push('double rear wheels' + k);   // (their triangles gone, not the mark alone)
          } else if (e === 'krilo' && v.fp) { const w = v.fp.parts.bumperR; w.geometry.computeBoundingBox(); const b = w.geometry.boundingBox;
            if (!w.visible || w.geometry === wing0 || w.name !== 'deli:krilo' + k || tris(w) < 12 || b.max.x - b.min.x < 0.1 || b.max.z - b.min.z < 0.6) out.bad.push(e + k);
            if (L.ids.krilo) out.bad.push('double wing' + k);   // (the wing's own mesh draws it: never the layer too)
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
    if (id === 'truck') { const c = await page.evaluate(async () => {
      const g = window.__game, P = g.race.player, wait = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))), pos = (o) => o.geometry.attributes.position.array, out = [];
      // the body's height under (x, z), the highest triangle up to 8 cm over y
      const top = (a, x, y, z) => { let h = -9; for (let o = 0; o < a.length; o += 9) { const d = (a[o + 5] - a[o + 8]) * (a[o] - a[o + 6]) + (a[o + 6] - a[o + 3]) * (a[o + 2] - a[o + 8]); if (Math.abs(d) < 1e-9) continue;
        const l1 = ((a[o + 5] - a[o + 8]) * (x - a[o + 6]) + (a[o + 6] - a[o + 3]) * (z - a[o + 8])) / d, l2 = ((a[o + 8] - a[o + 2]) * (x - a[o + 6]) + (a[o] - a[o + 6]) * (z - a[o + 8])) / d, l3 = 1 - l1 - l2; if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        const t = l1 * a[o + 1] + l2 * a[o + 4] + l3 * a[o + 7]; if (t <= y + 0.08 && t > h) h = t; } return h; };
      if (g.pause) g.pause();
      for (const body of [0, 1]) for (const n of [1, 4, 7, 12, 16]) { Render.setCrash({ body }); P.roofDmg = 0; P.deli = { krilo: n }; Render.attachRace(g.race); let v = Render.viewOf(P); const r0 = pos(v.oldDeli.mesh).slice(), b0 = pos(v.body).slice(), feet = [];
        for (const [a, b] of v.oldDeli.ids.krilo) for (let i = a; i < b; i++) { const h = r0[i * 3 + 1] - top(b0, r0[i * 3], r0[i * 3 + 1], r0[i * 3 + 2]); if (h > -0.02 && h < 0.03) feet.push([i, h]); }
        const e = { body, n, feet: feet.length, gap: [], sunk: 0 };
        for (const rd of [0.3, 0.6, 1]) { P.roofDmg = rd; await wait(); v = Render.viewOf(P); const r = pos(v.oldDeli.mesh), b = pos(v.body), d = feet.map(([i, h]) => r[i * 3 + 1] - top(b, r[i * 3], r[i * 3 + 1], r[i * 3 + 2]) - h); e.gap.push(+Math.min(...d).toFixed(3), +Math.max(...d).toFixed(3)); e.sunk = +(feet.reduce((s, [i]) => s + r0[i * 3 + 1] - r[i * 3 + 1], 0) / feet.length).toFixed(3); }
        if (n === 1 || n === 12) { P.dmg = 0.5; P.pitState = 'repair'; P.pitDur = 4; P.pitT = 0.04; await wait(); P.pitT = 0.75 * P.pitDur; await wait(); const w = Render.viewOf(P), far = (a, b) => a.reduce((m, x, i) => Math.max(m, Math.abs(x - b[i])), 0);   // (the bodywork's share over, REPAIR.body, the car not yet built afresh)
          e.home = w === v && w.rep ? +Math.max(far(pos(w.oldDeli.mesh), r0), far(pos(w.body), b0)).toFixed(4) : 'no repair'; P.pitState = null; P.pitT = 0; P.dmg = 0; await wait(); }
        out.push(e); }
      Render.setCrash({ body: 0 }); P.roofDmg = 0; return out; });
      for (const body of [0, 1]) { const q = c.filter(e => e.body === body);
        T.check(`truck: the wing goes down with a caved-in roof (${body ? 'nov način' : 'the default way'}), 2.5 cm off it at most`, q.length === 5 && q.every(e => e.feet >= 12 && e.sunk > 0.03 && e.gap.every(x => Math.abs(x) <= 0.025)), JSON.stringify(q));
        T.check(`truck: a pit repair brings the wing and the roof home (${body ? 'nov način' : 'the default way'})`, q.filter(e => e.home < 1e-3).length === 2, JSON.stringify(q.map(e => e.home))); } }
    if (id === 'truck') { const c = await page.evaluate(async (src) => {
      const ref = (0, eval)(src), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), g = window.__game, P = g.race.player, wait = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))), pos = (o) => o.geometry.attributes.position.array, out = [];
      const els = Object.keys(P.m.def.mounts).filter(e => DELI.has(e) && e !== 'platisca'); if (g.pause) g.pause();
      for (const body of [0, 1]) for (const [n, all] of [[1, 1], [7, 1], [12, 1], [1, 0], [12, 0]]) { Render.setCrash({ body }); P.roofDmg = 0; P.deli = all ? Object.fromEntries(els.map(e => [e, n])) : { krilo: n }; Render.attachRace(g.race);
        let v = Render.viewOf(P); const copy = () => ({ oldDeli: { ids: v.oldDeli.ids, off: {}, mesh: { geometry: v.oldDeli.mesh.geometry.clone() } }, body: v.body }), A = copy(), B = copy(), r0 = pos(A.oldDeli.mesh).slice(), e = { body, n, all, diff: 0, moved: 0, old: [], now: [] }; let a0 = pos(v.body).slice();
        for (const rd of [0.3, 0.6, 1]) { P.roofDmg = rd; await wait(); v = Render.viewOf(P); A.body = B.body = v.body; let t = performance.now(); ref(A, a0, clamp); e.old.push(+(performance.now() - t).toFixed(1)); t = performance.now(); Render.oldDeliRoof(B, a0); e.now.push(+(performance.now() - t).toFixed(1));
          const bits = (o) => { const p = pos(o.oldDeli.mesh); return new Uint32Array(p.buffer, p.byteOffset, p.length); }, x = bits(A), y = bits(B); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) e.diff++; a0 = pos(v.body).slice(); }
        const q = pos(B.oldDeli.mesh); for (let i = 0; i < q.length; i++) if (q[i] !== r0[i]) e.moved++; A.oldDeli.mesh.geometry.dispose(); B.oldDeli.mesh.geometry.dispose(); out.push(e); }
      Render.setCrash({ body: 0 }); P.roofDmg = 0; return out; }, OLD_ROOF);
      for (const body of [0, 1]) { const q = c.filter(e => e.body === body), ms = (k) => Math.max(...q.flatMap(e => e[k]));
        console.log(`  truck, ${body ? 'nov način' : 'the default way'}: a step of the layer with the roof at most ${ms('old')} ms before the grid, ${ms('now')} ms now`);
        T.check(`truck: the parts on the roof move bit for bit as before the grid (${body ? 'nov način' : 'the default way'})`, q.length === 5 && q.every(e => e.diff === 0 && e.moved > 100), JSON.stringify(q)); } }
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
