// The panes of a car, each by itself (P2m, P2n, 1. 1. 2027), on every vehicle: the windscreen, the rear window, the doors' and the fixed side
// ones and the roof's. The car is looked at from all four sides; each pane is tapped (one after another, the one before still marked): »Stekla«
// opens, that pane alone is outlined, where the finger is, and its outline goes down with it when it is lowered. The windscreen can be tapped
// on every vehicle that has one, and is ahead of the doors' panes, the rear window behind them. In parts, side by side.
//   node tests/browser/garaza-klik-stekla.test.mjs
import { checker } from './lib.mjs';
import { odpri } from './garaza-klik-pomoc.mjs';
export const DELOV = 4;
// (the vehicles without a windscreen: an open one-seater, an open body of its own, one without glass)
const BREZ = ['formula', 'mravlja', 'srsen', 'hudournik'];
// (DEL: 1 .. DELOV; AVTI=id,id: only these)
export async function stekla(DEL) {
const T = checker(DEL === 1 ? 'garaza-klik-stekla' : 'garaza-klik-stekla-' + DEL), J = JSON.stringify, H = await odpri(), { page } = H;
const ids = await page.evaluate(() => Core.MODELS.map(m => m.id).filter(id => __garage.S.cars[id])), MOJI = process.env.AVTI ? process.env.AVTI.split(',') : ids.filter((_, i) => i % DELOV === DEL - 1);
await page.evaluate(() => {
  const G = Garage3D, V3 = G.cur.root.position.constructor, name = (h) => h.el === 'zatemnitev' && h.part || (h.sam && h.sam.key === 'car:win' ? h.sam.part : null); window.__name = name;
  const W = () => G.cur.v.body.geometry.userData.__win || null;
  window.__panes = () => { const w = W(); return w ? [...new Set([...Object.keys(w.s), ...Object.keys(w.fp || {})])] : []; };
  // (every pane seen in this view: the point with the most of its own round it)
  window.__see = () => { G.frame(0.03); const b = G.cur.v.body, g = b.geometry, p = g.attributes.position, w = W(); if (!w) return {}; const v = new V3(), R = [1e9, 1e9, -1e9, -1e9], c = G.renderer.domElement.getBoundingClientRect(); b.updateWorldMatrix(true, false);
    for (const i of [...w.gl, ...Object.values(w.fp || {}).flat()]) { v.fromBufferAttribute(p, i).applyMatrix4(b.matrixWorld).project(G.camera); const x = c.left + (v.x + 1) / 2 * c.width, y = c.top + (1 - v.y) / 2 * c.height; R[0] = Math.min(R[0], x); R[1] = Math.min(R[1], y); R[2] = Math.max(R[2], x); R[3] = Math.max(R[3], y); }
    const K = 5, at = new Map(), out = {}; for (let y = Math.max(1, R[1]); y < Math.min(innerHeight, R[3]); y += K) for (let x = Math.max(1, R[0]); x < Math.min(innerWidth, R[2]); x += K) { const h = __hit(x, y), n = h && name(h); if (n) at.set(Math.round((x - R[0]) / K) + ',' + Math.round((y - R[1]) / K), [n, x, y]); }
    for (const [k, [n, x, y]] of at) { const [i, j] = k.split(',').map(Number); let q = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = at.get((i + a) + ',' + (j + b)); if (e && e[0] === n) q++; } if (!out[n] || q > out[n][2]) out[n] = [x, y, q]; }
    return out; };
  window.__turn = (a) => { const D = G._dbg; D.user.yaw = a - D.rest.goal.yaw; D.user.vy = 0; G.frame(0.03); };
  // (the finger's ray in the car's own frame meets the box, made 9 cm bigger: a small pane is found from a little beside it)
  window.__inBox = ([x, y], lo, hi) => { const [u, q] = __pp(x, y), c = G.renderer.domElement, inv = G.cur.root.matrixWorld.clone().invert(), a = new V3(u / c.clientWidth * 2 - 1, 1 - q / c.clientHeight * 2, -1).unproject(G.camera).applyMatrix4(inv), b = new V3(u / c.clientWidth * 2 - 1, 1 - q / c.clientHeight * 2, 1).unproject(G.camera).applyMatrix4(inv), d = b.clone().sub(a); let t0 = 0, t1 = 1;
    ['x', 'y', 'z'].forEach((k, i) => { const m = (lo[i] - 0.09 - a[k]) / d[k], n = (hi[i] + 0.09 - a[k]) / d[k]; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }); return t0 <= t1; };
});
const SMER = [0, 1, 2, 3].map(k => 0.45 + k * Math.PI / 2);
for (const id of MOJI) {
  await page.evaluate((id) => __take(id), id); const best = {}, all = await page.evaluate(() => { GarageKlik.P.partAt(1, 1); __see(); return __panes(); });
  for (const a of SMER) { const S = await page.evaluate((a) => { __turn(a); return __see(); }, a); for (const n in S) if (!best[n] || S[n][2] > best[n].p[2]) best[n] = { a, p: S[n] }; }
  const got = {}, bad = [], M = {};
  for (const a of SMER) { const mine = Object.keys(best).filter(n => best[n].a === a); if (!mine.length) continue; await page.evaluate((a) => __turn(a), a);
    for (const n of mine) { /* (an open menu moves the car up) */ const find = () => page.evaluate(([n, p]) => { Garage3D.frame(0.03); const q = __near(n, p, __name, 9); if (q) return q; const S = __see(); return S[n] ? __near(n, S[n], __name) : null; }, [n, best[n].p]); let at = await find(); if (!at) { await page.evaluate((a) => __shut().then(() => __turn(a)), a); at = await find(); }   // (a strip a few pixels wide: with the menu shut, the car in full size)
      if (!at) { bad.push([n, 'no point']); continue; }
      await page.touchscreen.tap(at[0], at[1]);
      const r = got[n] = await page.evaluate(async ([n, at]) => { const G = Garage3D, box = (M) => ({ lo: [0, 1, 2].map(k => Math.min(...M.map(m => m.lo[k]))), hi: [0, 1, 2].map(k => Math.max(...M.map(m => m.hi[k]))) }), M = __marked(), b = M.length ? box(M) : null; const s = { el: GarageKlik.M.st.el, names: [...new Set(M.map(m => m.n))], on: !!b && __inBox(at, b.lo, b.hi), b };
        await __until(() => !G.winMoving && !G.moving, 20); await __adv(1); const L = __marked(), c = L.length ? box(L) : null; s.down = (G.winState || {})[n]; s.fell = b && c ? +(b.hi[1] - c.hi[1]).toFixed(3) : null; s.after = [...new Set(L.map(m => m.n))]; return s; }, [n, at]); M[n] = r.b;
      if (r.el !== 'zatemnitev' || J(r.names) !== J(['win:' + n]) || J(r.after) !== J(['win:' + n]) || !r.on) bad.push([n, r.el, r.names, r.after, r.on]); else if (r.down === 1 && !(r.fell > 0.03) && !/^[ST]/.test(n)) bad.push([n, 'the outline stayed up', r.fell]); }
    await page.evaluate(() => __shut()); }
  const lost = all.filter(n => !best[n]);
  T.check(`${id}: each pane tapped is the one outlined, alone`, !bad.length, J(bad));
  T.check(`${id}: every pane can be tapped`, !lost.length, J({ lost, all }));
  const mid = (b, k) => (b.lo[k] + b.hi[k]) / 2, doors = Object.keys(M).filter(n => /^door/.test(n) && M[n]).map(n => mid(M[n], 0)), f = M.spredaj, z = M.zadaj;
  T.check(`${id}: the windscreen ahead, the rear window behind, left and right on their sides`, (BREZ.includes(id) ? !f : !!f) && (!f || !doors.length || mid(f, 0) > Math.max(...doors) - 0.05) && (!z || !doors.length || mid(z, 0) < Math.min(...doors)) && (!f || !z || mid(f, 0) > mid(z, 0)) &&
    Object.keys(M).every(n => { const s = /^(?:door2?|S|T|bok)([LR])/.exec(n); return !s || !M[n] || (s[1] === 'L' ? mid(M[n], 2) < 0 : mid(M[n], 2) > 0); }), J(Object.fromEntries(Object.entries(M).map(([n, b]) => [n, b && [0, 1, 2].map(k => +mid(b, k).toFixed(2))]))));
}
T.check('no errors on the page', !H.errors.length, J(H.errors));
await H.close(); T.done();
}
