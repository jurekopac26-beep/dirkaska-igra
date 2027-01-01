// The panes of a car, each by itself (P2m, P2n, 1. 1. 2027), on every vehicle: the windscreen, the rear window, the doors' and the fixed side
// ones and the roof's. The car is looked at from all four sides; each pane is tapped (one after another, the one before still marked): »Stekla«
// opens, that pane alone is outlined, where the finger is, and its outline goes down with it when it is lowered. The windscreen can be tapped
// on every vehicle that has one, and is ahead of the doors' panes, the rear window behind them. In parts, side by side.
//   node tests/browser/garaza-klik-stekla.test.mjs
import { checker } from './lib.mjs';
import { odpri } from './garaza-klik-pomoc.mjs';
export const DELOV = 4;
// (the vehicles without a windscreen: an open one-seater, an open body of its own, one without glass, the coach: its glass is painted, only the side panes are their own)
const BREZ = ['formula', 'mravlja', 'srsen', 'hudournik', 'lastovka'];
// (DEL: 1 .. DELOV; AVTI=id,id: only these)
export async function stekla(DEL) {
const T = checker(DEL === 1 ? 'garaza-klik-stekla' : 'garaza-klik-stekla-' + DEL), J = JSON.stringify, H = await odpri(), { page } = H;
const ids = await page.evaluate(() => Core.MODELS.map(m => m.id).filter(id => __garage.S.cars[id])), MOJI = process.env.AVTI ? process.env.AVTI.split(',') : ids.filter((_, i) => i % DELOV === DEL - 1);
await page.evaluate(() => {
  const G = Garage3D, V3 = G.cur.root.position.constructor, W = () => G.cur.v.body.geometry.userData.__win || null;
  // (a locker's shutter or lid, S.rol, is moved as a pane is, but is none)
  const rol = (n) => { const w = W(); return !!(w && w.s[n] && w.s[n].rol); }, name = (h) => { const n = h.el === 'zatemnitev' && h.part || (h.sam && h.sam.key === 'car:win' ? h.sam.part : null); return n && !rol(n) ? n : null; }; window.__name = name;
  window.__panes = () => { const w = W(); return w ? [...new Set([...Object.keys(w.s), ...Object.keys(w.fp || {})])].filter(n => !rol(n)) : []; };
  // (every pane seen in this view: the point with the most of its own round it)
  window.__see = () => { G.frame(0.03); const b = G.cur.v.body, g = b.geometry, p = g.attributes.position, w = W(); if (!w) return {}; const v = new V3(), R = [1e9, 1e9, -1e9, -1e9], c = G.renderer.domElement.getBoundingClientRect(); b.updateWorldMatrix(true, false);
    for (const i of [...w.gl, ...Object.values(w.fp || {}).flat(), ...Object.keys(w.s).filter(n => w.s[n].pl && !rol(n)).flatMap(n => { const B = w.s[n].box; return [0, 1, 2, 3, 4, 5, 6, 7].map(k => [B[k & 1], B[2 + (k >> 1 & 1)], B[4 + (k >> 2)]]); })]) { /* (a pane cut out of a painted side has no glass of its own: its box) */ (Array.isArray(i) ? v.fromArray(i) : v.fromBufferAttribute(p, i)).applyMatrix4(b.matrixWorld).project(G.camera); const x = c.left + (v.x + 1) / 2 * c.width, y = c.top + (1 - v.y) / 2 * c.height; R[0] = Math.min(R[0], x); R[1] = Math.min(R[1], y); R[2] = Math.max(R[2], x); R[3] = Math.max(R[3], y); }
    const K = 5, at = new Map(), out = {}; for (let y = Math.max(1, R[1]); y < Math.min(innerHeight, R[3]); y += K) for (let x = Math.max(1, R[0]); x < Math.min(innerWidth, R[2]); x += K) { const h = __hit(x, y), n = h && name(h); if (n) at.set(Math.round((x - R[0]) / K) + ',' + Math.round((y - R[1]) / K), [n, x, y]); }
    for (const [k, [n, x, y]] of at) { const [i, j] = k.split(',').map(Number); let q = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = at.get((i + a) + ',' + (j + b)); if (e && e[0] === n) q++; } if (!out[n] || q > out[n][2]) out[n] = [x, y, q]; }
    return out; };
  window.__turn = (a) => { const D = G._dbg; D.user.yaw = a - D.rest.goal.yaw; D.user.vy = 0; G.frame(0.03); };
  // (the finger's ray in the car's own frame meets the box, made 9 cm bigger: a small pane is found from a little beside it)
  window.__inBox = ([x, y], lo, hi) => { const [u, q] = __pp(x, y), c = G.renderer.domElement, inv = G.cur.root.matrixWorld.clone().invert(), a = new V3(u / c.clientWidth * 2 - 1, 1 - q / c.clientHeight * 2, -1).unproject(G.camera).applyMatrix4(inv), b = new V3(u / c.clientWidth * 2 - 1, 1 - q / c.clientHeight * 2, 1).unproject(G.camera).applyMatrix4(inv), d = b.clone().sub(a); let t0 = 0, t1 = 1;
    ['x', 'y', 'z'].forEach((k, i) => { const m = (lo[i] - 0.09 - a[k]) / d[k], n = (hi[i] + 0.09 - a[k]) / d[k]; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }); return t0 <= t1; };
});
// (the films tried on each windscreen: the two black ones and two in turn; on the open off-roader with the roof lights, where it was missed, all)
const FOLIJE = (id) => { const i = ids.indexOf(id) * 2; return id === 'pescenjak' ? Array.from({ length: 17 }, (_, k) => k) : [3, 16, 1 + i % 16, 1 + (i + 1) % 16]; }, SLIKE = ['pescenjak', 'zlatica', 'tur', 'predsednik'];
await page.evaluate(() => {
  // the colour drawn round the point (the same frame: the canvas keeps no picture after it)
  const c = document.createElement('canvas'), N = 5; c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  // (how blue the windscreen is: blue over red at the middle of each of its triangles that faces the camera)
  window.__blue = () => { const G = Garage3D, V3 = THREE.Vector3, b = G.cur.v.body, g = b.geometry, p = g.attributes.position, c = G.renderer.domElement.getBoundingClientRect(), L = g.userData.__win.fp.spredaj, out = []; b.updateWorldMatrix(true, false);
    for (let i = 0; i + 2 < L.length; i += 3) { const [A, B, C] = [0, 1, 2].map(k => new V3().fromBufferAttribute(p, L[i + k]).applyMatrix4(b.matrixWorld).project(G.camera)); if ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) <= 0) continue;
      const q = A.add(B).add(C).multiplyScalar(1 / 3); out.push([c.left + (q.x + 1) / 2 * c.width, c.top + (1 - q.y) / 2 * c.height]); } 
    const e = G.renderer.domElement, k = e.width / c.width; __draw(true); G.frame(0.001);
    const up = out.map(([u, v]) => { x.drawImage(e, (u - c.left) * k - 2, (v - c.top) * k - 2, N, N, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i + 2] - d[i]) / N / N; return s; }); __draw(false); return up; };
  window.__rgb = (at) => { const G = Garage3D, e = G.renderer.domElement, [u, v] = __pp(...at), k = e.width / e.clientWidth; __draw(true); G.frame(0.001); x.drawImage(e, u * k - 2, v * k - 2, N, N, 0, 0, N, N); __draw(false); const d = x.getImageData(0, 0, N, N).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) s[j] += d[i + j] / N / N; return s; };
  // a tile's picture: the mean colour of its middle
  window.__tile = async (k, pane) => { const G = Garage3D, im = new Image(); __draw(true); im.src = G.partThumb(G.cur.M, 'zatemnitev', k, G.cur.spec.color, undefined, pane); __draw(false); await im.decode(); const w = im.width, h = im.height; x.clearRect(0, 0, N, N); x.drawImage(im, w * 0.4, h * 0.4, w * 0.2, h * 0.2, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) s[j] += d[i + j] / N / N; return { u: im.src, s }; };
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
  // the windscreen's outline is there, and blue on the glass, with the films too
  if (best.spredaj) { await page.evaluate((a) => __turn(a), best.spredaj.a); const at = await page.evaluate((p) => { Garage3D.frame(0.03); return __near('spredaj', p, __name, 9); }, best.spredaj.p), dim = [];
    if (at) { await page.touchscreen.tap(at[0], at[1]); for (const k of FOLIJE(id)) { const r = await page.evaluate(async ([k, p]) => { const G = Garage3D; GarageKlik.M.izberi(k); await __until(() => !G.busy && !G.moving, 60); await __adv(0.5); const q = __near('spredaj', p, __name, 60); if (!q) return { k, q }; const names = [...new Set(__marked().map(m => m.n))], on = __blue(); GarageKlik.P.mark(null, false); await __adv(1); const off = __blue(), up = on.map((b, i) => Math.round(b - off[i])).sort((a, b) => a - b); GarageKlik.back(); return { k, names, q, up: up[up.length >> 1], n: up.length }; }, [k, at]);
      if (!r.q || J(r.names) !== '["win:spredaj"]' || !(r.up > 25)) dim.push(r); await page.evaluate(() => __shut()); const t = await page.evaluate((p) => { Garage3D.frame(0.03); return __near('spredaj', p, __name, 60); }, at); if (t) await page.touchscreen.tap(t[0], t[1]); } }
    T.check(`${id}: the windscreen stays marked with the films`, !!at && !dim.length, J(dim)); await page.evaluate(() => __shut()); }
  // the tiles show the pane tapped, and the films apart
  if (SLIKE.includes(id)) { const t = await page.evaluate(async () => { const a = [], b = await __tile(3, 'doorR'); for (let k = 0; k <= 16; k++) a.push(await __tile(k, 'spredaj')); return { one: new Set(a.map(q => q.u)).size, side: a[3].u !== b.u || !__panes().includes('doorR'), s: a.map(q => q.s.map(Math.round)) }; }), d = (i, j) => Math.hypot(...t.s[i].map((q, k) => q - t.s[j][k])), M = [0, 3, 4, 7, 12, 13];
    T.check(`${id}: the film tiles show the pane tapped and differ`, t.one === 17 && t.side && M.every((i, n) => M.slice(n + 1).every(j => d(i, j) > 12)), J(t)); }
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
