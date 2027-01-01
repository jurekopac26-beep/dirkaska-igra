// What the tests of the taps on the car share (garaza-klik-vrata, -stekla, -kolesa, -luci, -ozadje): the garage in the Career, stood still
// and stepped by hand, with the drawing off (on only for a picture).
import { serve, launch } from './lib.mjs';
export async function odpri(o = {}) {
  const srv = await serve(), browser = await launch(), ctx = await browser.newContext({ viewport: { width: o.w || 412, height: o.h || 915 }, deviceScaleFactor: o.dpr || 1, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  // (only the first time: a page opened again finds what it has saved)
  await page.addInitScript((g) => { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify(g)); }, Object.assign({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: '' }, o.g || {}));
  const nalozi = async () => {
    await page.goto(srv.base + '/garaza.html?progaDana=1'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
    await page.evaluate(() => { const G = Garage3D, p = WebGL2RenderingContext.prototype, full = {};
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) full[k] = p[k];
      window.__draw = (on) => { for (const k in full) p[k] = on ? full[k] : function () {}; };
      __garage.hold = true;
      window.__adv = async (sec, step = 0.25) => { for (let t = 0; t < sec; t += step) { __garage.advance(step); await new Promise(r => setTimeout(r)); } };
      window.__until = async (f, max = 40, step = 0.25) => { let n = 0; while (!f() && n++ < max) await __adv(step, step); return n; };
      window.__take = async (id) => { GarageKlik.back(); __garage.hold = false; __garage.pickCar(id); const t = performance.now(); while ((G.cur.M.id !== id || G.busy) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 15)); __garage.hold = true; await __until(() => !G.moving && !G.busy); if (G.cur.M.id !== id) throw new Error(id + ' is not on the table'); };
      window.__pp = (x, y) => { const c = G.renderer.domElement, r = c.getBoundingClientRect(), k = c.clientWidth / r.width; return [(x - r.left) * k, (y - r.top) * k]; };
      // (what a finger meets at a point of the page; f(hit) = the name it is counted under, null: not counted)
      window.__hit = (x, y) => document.elementFromPoint(x, y) === G.renderer.domElement ? GarageKlik.P.partAt(...__pp(x, y)) : null;
      // (for each name its point with the most of its own round it; then the nearest one to it that still holds)
      window.__points = (f = (h) => h.el, K = 9) => { const at = new Map(), out = {};
        for (let y = K; y < innerHeight; y += K) for (let x = K; x < innerWidth; x += K) { const h = __hit(x, y), n = h && f(h); if (n) at.set(x + ',' + y, n); }
        for (const [k, el] of at) { const [x, y] = k.split(',').map(Number); let n = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (at.get((x + i * K) + ',' + (y + j * K)) === el) n++; if (!out[el] || n > out[el][2]) out[el] = [x, y, n]; }
        return out; };
      window.__near = (name, [x, y], f = (h) => h.el, R = 27) => { const is = (x, y) => { const h = __hit(x, y); return !!h && f(h) === name; };
        for (let r = 0; r <= R; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) if (is(x + i, y + j)) return [x + i, y + j];
        return null; };
      // (the meshes that are outlined, each with its name and its box in the car's own frame: x = along the car, z = across it)
      window.__marked = () => { G.frame(0.03); const c = G.cur, V = G.THREE ? G.THREE.Vector3 : c.root.position.constructor, out = []; if (!G._dbg.dimOnly.ob) return out; c.root.updateMatrixWorld(true); const inv = c.root.matrixWorld.clone().invert(), v = new V();
        c.root.traverse(o => { if (!o.isMesh || !(o.layers.mask & 64)) return; const g = o.geometry, p = g.attributes.position, I = g.index, n = I ? I.count : p.count, a = g.drawRange.start, b = Math.min(n, a + g.drawRange.count), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; if (b <= a) return;
          for (let i = a; i < b; i++) { v.fromBufferAttribute(p, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); [v.x, v.y, v.z].forEach((q, k) => { lo[k] = Math.min(lo[k], q); hi[k] = Math.max(hi[k], q); }); }
          out.push({ n: typeof o.userData.lit === 'string' ? o.userData.lit : o === c.v.body ? 'BODY' : 'own', lo, hi }); }); return out; };
      // (everything a tap has opened shut again, the menu too)
      window.__shut = async () => { const W = G.winState || {}; GarageKlik.back(); G.openPart(null); for (const k in W) if (W[k] === 1 && k !== 'tint') G.win(k); await __until(() => !G.moving && Object.keys(G.winState || {}).every(k => k === 'tint' || !G.winState[k]), 20); };
      __draw(false); }); };
  await nalozi();
  const picture = async (path, clip) => { await page.evaluate(() => { __draw(true); Garage3D.frame(0.001); }); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await page.evaluate(() => __garage.advance(0.001)); const b = await page.screenshot(path ? { path, clip } : { clip }); await page.evaluate(() => __draw(false)); return b; };
  return { page, errors, nalozi, picture, close: async () => { await browser.close(); if (srv.close) srv.close(); } };
}
