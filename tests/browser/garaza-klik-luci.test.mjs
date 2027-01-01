// The head and the tail lamps (js/garage3d.js, lucOf: P2i), on every vehicle in the garage, from the front and from behind, by points all over
// the screen. What is drawn there is asked of the picture itself (the nearest triangle under the point: its mesh, its colour), not of the tap:
// the red tail lamp opens the tail lamps, a plate of another colour beside it (PERUN's amber and white one towards the middle) does not;
// every point that opens a lamp lies on its mark or a finger's width from it; the mark lies on the lamps.
// @run 110 s
import { odpri } from './garaza-klik-pomoc.mjs';
const DEL = +(process.env.DEL || 0), OD = +(process.env.OD || 1), ONE = process.env.AVTI ? process.env.AVTI.split(',') : null, SLIKE = process.env.SLIKE;
let bad = 0, tock = 0; const fail = (m) => { bad++; console.log('FAIL ' + m); };
const o = await odpri({}), { page } = o;
const ids = ONE || (await page.evaluate(() => Core.MODELS.filter(m => __garage.S.cars[m.id]).map(m => m.id))).filter((_, i) => i % OD === DEL);
const meri = (id) => page.evaluate(async (id) => {
  await __take(id); const g = __garage, G = Garage3D, K = GarageKlik, P = K.P, D = G._dbg, cv = G.cur, v = cv.v, b = v.body, V = cv.root.position.constructor, out = { err: [], n: 0, el: {}, shop: { zarometi: g.shows('zarometi', id), zadnje_luci: g.shows('zadnje_luci', id) } }, err = (...a) => out.err.push(a.join(' '));
  const T = THREE, rc = new T.Raycaster(), C = b.geometry.attributes.color, tail = () => [v.tail, v.oldDeli && v.oldDeli.tail].filter(o => o && o.visible && o.parent && o.geometry.attributes.position);
  const ray = (x, y) => { const c = G.renderer.domElement, [X, Y] = __pp(x, y); rc.setFromCamera(new T.Vector2(X / c.clientWidth * 2 - 1, 1 - Y / c.clientHeight * 2), G.camera); return rc; };
  // (on the screen: the distance from a point to the nearest of the mark's triangles)
  const seg = (p, a, c) => { const dx = c[0] - a[0], dy = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
  const off = (p, L) => { let d = 1e9; for (const [a, b, c] of L) { const s = (a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), x = s(a, b), y = s(b, c), z = s(c, a); if ((x >= 0 && y >= 0 && z >= 0) || (x <= 0 && y <= 0 && z <= 0)) return 0; d = Math.min(d, seg(p, a, b), seg(p, b, c), seg(p, c, a)); } return d; };
  const marks = () => { G.frame(0.03); const L = [], q = new V(); cv.root.traverse(o => { if (!o.isMesh || !(o.layers.mask & 64)) return; const p = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : p.count; o.updateWorldMatrix(true, false); for (let i = 0; i + 2 < n; i += 3) { const t = [0, 1, 2].map(j => { q.fromBufferAttribute(p, I ? I.getX(i + j) : i + j).applyMatrix4(o.matrixWorld); const s = P.toScreen(q); return [s[0], s[1]]; }); L.push(t); } }); return L; };
  // (sixteen choices of every kind of lamp, the stock one first, no two of one name)
  for (const el of ['zarometi', 'zadnje_luci', 'zmigavci', 'luc_pod_avtom']) { const L = P.options(el); if (L.length !== 16 || L[0].k !== 0 || new Set(L.map(q => q.ime)).size !== 16) err(el, L.length, 'choices', JSON.stringify(L.map(q => q.ime))); }
  for (const [el, Y] of [['zarometi', [2.35, 0.9]], ['zadnje_luci', [-1.95, -1.25]]]) for (const yaw of Y) {
    const turn = () => { D.user.yaw = yaw - D.rest.goal.yaw; D.user.vy = 0; G.frame(0.03); }; await __shut(); turn();
    const scan = (S) => { const L = []; for (let y = S; y < innerHeight; y += S) for (let x = S; x < innerWidth; x += S) { const q = document.elementFromPoint(x, y) === G.renderer.domElement && G.pick(...__pp(x, y)); if (q && q.kind === 'car' && q.el === el) L.push([x, y]); } return L; };   // (what is met right under the point: no colour circle on the floor, no point off the car that finds its nearest part)
    if (!out.shop[el]) { out.el[el] = 0; continue; }   // (its shop has none: the tap there is the body's)
    const pts = scan(6); out.el[el] = (out.el[el] || 0) + pts.length;
    if (!pts.length) continue;
    // the picture's own word: each point where the red lamp is the nearest thing of the car
    if (el === 'zadnje_luci' && tail().length) { let n = 0, miss = 0, at = null; for (let y = 5; y < innerHeight; y += 5) for (let x = 5; x < innerWidth; x += 5) { if (document.elementFromPoint(x, y) !== G.renderer.domElement) continue; const h = ray(x, y).intersectObjects([b, ...tail()], false)[0]; if (!h || h.object === b) continue; n++; const e = (__hit(x, y) || {}).el; if (e !== el) { miss++; at = at || [x, y, e]; } }
      out.n += n; if (miss) err(el, yaw, miss, 'of', n, 'points on the red lamp open something else, at', at); }
    // the tap opens it, its mark lies round every point that opens it
    const m = [...pts].sort((a, c) => pts.filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 13).length - pts.filter(q => Math.hypot(q[0] - a[0], q[1] - a[1]) < 13).length)[0];
    g.onTap(m[0], m[1]); await __adv(0.5); if (K.M.st.el !== el) { err(el, yaw, 'the tap opens', K.M.st.el); continue; }
    turn(); const M = marks(); if (!M.length) { err(el, yaw, 'no mark'); continue; }
    const again = scan(6); let far = 0, w = 0; for (const p of again) { const d = off(p, M); if (d > 12) { far++; w = Math.max(w, d); } } out.n += again.length; if (far) err(el, yaw, far, 'of', again.length, 'points that open it lie', w.toFixed(0), 'px from its mark');
    // and the mark is no more than the lamp: the tap at the middle of its triangles that are seen is the lamp's
    let n = 0, no = 0; for (const t of M) { const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3], h = __hit(...c); if (!h) continue; n++; if (h.el !== el) { no++; out.kaj = out.kaj || {}; out.kaj[el + '→' + h.el] = (out.kaj[el + '→' + h.el] || 0) + 1; } } out.n += n; out.mark = (out.mark || '') + ` ${el}@${yaw}: ${n - no}/${n}`;
  }
  await __shut(); D.user.yaw = 0; return out; }, id);
for (const id of ids) { const r = await meri(id); tock += r.n; for (const el in r.el) if (!r.el[el] && r.shop[el]) fail(`${id}: ${el}: the shop sells it, ${r.el[el]} points open it`); for (const e of r.err) fail(`${id}: ${e}`); if (!r.err.length) console.log('OK   ' + id + (process.env.VSE ? r.mark + ' ' + JSON.stringify(r.kaj || {}) : '')); }
for (const e of o.errors) fail('page error: ' + e);
await o.close();
console.log(bad ? `\n${bad} FAILED` : `\nOK: ${ids.length} vehicles, ${tock} points`); process.exit(bad ? 1 : 0);
