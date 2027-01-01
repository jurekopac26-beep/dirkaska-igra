// Every part of every vehicle in the garage tapped (js/garage-klik.js, P.partAt, P.mark), from four sides, on a phone: the tap opens the menu
// of the part the finger is on, something is outlined, the outline lies under the finger and over most of the points that mean this part.
// The rim and the tyre, the lamps, the panes, the doors and the things behind the car have tests of their own (garaza-klik-kolo, -luci,
// -stekla, -vrata, -ozadje); here they only have to open and to be outlined.
// AVTI=id,id only these vehicles; OD=4 DEL=0 a quarter of them (without them: four quarters side by side).
// @run 300 s
// @run with ^js\/(garage|garage3d|garage-klik)\.js$
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { odpri } from './garaza-klik-pomoc.mjs';
const ONE = process.env.AVTI ? process.env.AVTI.split(',') : null, OD = +(process.env.OD || (ONE ? 1 : 0)), DEL = +(process.env.DEL || 0);
if (!OD) { const r = await Promise.all([0, 1, 2, 3].map(d => new Promise(ok => spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, OD: 4, DEL: d }, stdio: 'inherit' }).on('exit', c => ok(c))))); process.exit(r.some(c => c !== 0) ? 1 : 0); }
let bad = 0, n = 0, rob = 0; const fail = (m) => { bad++; console.log('FAIL ' + m); }, o = await odpri({}), { page } = o, deli = {};
const ids = ONE || (await page.evaluate(() => Core.MODELS.filter(m => __garage.S.cars[m.id]).map(m => m.id))).filter((_, i) => i % OD === DEL);
const vsi = (id) => page.evaluate(async (id) => {
  await __take(id); const G = Garage3D, K = GarageKlik, P = K.P, M = K.M, D = G._dbg, V = G.cur.root.position.constructor, out = { err: [], el: {}, rob: 0 }, v = new V(), POD = { stabilizatorji: 1, luc_pod_avtom: 1 };   // (POD: the floor under the car, its menu is the body's; an exhaust that is no mesh of its own is a zone round its pipes, wider than they are)
  // (the outlined shapes as triangles on the screen, [x, y] × 3)
  const marks = () => { const T = [], cv = G.cur; cv.root.updateMatrixWorld(true); cv.root.traverse(m => { if (!m.isMesh || !(m.layers.mask & 64) || !m.visible) return; const g = m.geometry, p = g.attributes.position, I = g.index, N = I ? I.count : p.count, a = g.drawRange.start, b = Math.min(N, a + g.drawRange.count); let t = [];
    for (let i = a; i < b; i++) { const q = P.toScreen(v.fromBufferAttribute(p, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld)); t.push(q[0], q[1]); if (t.length === 6) { T.push(t); t = []; } } }); return T; };
  const seg = (x, y, a, b, c, d) => { const u = c - a, w = d - b, k = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * w) / (u * u + w * w || 1))); return Math.hypot(x - a - k * u, y - b - k * w); };
  const far = (T, x, y, max) => { let d = max; for (const [a, b, c, e, f, g] of T) { if (Math.min(a, c, f) > x + d || Math.max(a, c, f) < x - d || Math.min(b, e, g) > y + d || Math.max(b, e, g) < y - d) continue;
    const s = (c - a) * (y - b) - (e - b) * (x - a), t = (f - c) * (y - e) - (g - e) * (x - c), u = (a - f) * (y - g) - (b - g) * (x - f); if ((s >= 0 && t >= 0 && u >= 0) || (s <= 0 && t <= 0 && u <= 0)) return 0; d = Math.min(d, seg(x, y, a, b, c, e), seg(x, y, c, e, f, g), seg(x, y, f, g, a, b)); } return d; };
  const h0 = (l) => l.every(p => p[3]);   // (hit on the part itself; else told by its place on the body or near it: 24 px, as far as a finger reaches, GarageKlik.P.partAt)
  await __until(() => !G.busy); for (const yaw of [-0.6, 0.97, 2.54, 4.11]) { const obrni = () => { D.user.yaw = yaw - D.rest.goal.yaw; D.user.vy = 0; G.frame(0.03); };
    // (a tap on a pane lowers it, on a door or a lid opens it, and the view may turn to it: all of it stops first, is shut again and the view is back)
    const zapri = async () => { const gib = M.st.mot || /^(zatemnitev|vrata|motor|prtljaznik|filter_zraka|turbo)/.test(M.st.el); if (gib) await __adv(1.5); await __shut(); if (gib) { await __adv(0.5); await __until(() => !G.moving); await __adv(0.5); } await __until(() => { obrni(); return pogled().every((e, i) => Math.abs(e - kje[i]) < 0.003) && !Object.entries(G.winState || {}).some(([k, w]) => k !== 'tint' && w); }, 40); }; obrni(); const pogled = () => { const c = G.camera; c.updateMatrixWorld(); return new c.projectionMatrix.constructor().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).elements.slice(); }, kje = pogled();
    const ok = P.okvir(), L = {}; for (let y = ok[1] + 2; y < ok[3]; y += 7) for (let x = ok[0] + 2; x < ok[2]; x += 7) { const q = G.pick(x, y); if (!q || q.kind !== 'car' || POD[q.el] || q.el === 'auspuh' && !q.own) continue; const h = P.partAt(x, y); if (h && !h.ozadje && h.el && h.el !== 'barva') { const k = h.el + (h.part ? '/' + h.part : ''); (L[k] = L[k] || []).push([x, y, h.el, !!(q.own || q.part)]); } }
    // (the body sways on its springs by some mm: the points at a part's edge are looked at again right before the tap)
    for (const k in L) { if (L[k].length < 3) continue; await __until(() => !G.busy); const l = L[k].filter(p => { const h = P.partAt(p[0], p[1]); return h && !h.ozadje && h.el + (h.part ? '/' + h.part : '') === k; }); if (l.length < 3) { out.rob++; continue; } const el = l[0][2], c = [0, 1].map(i => l.reduce((a, p) => a + p[i], 0) / l.length), [x, y] = l.slice().sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))[0], ime = yaw + ' ' + k;
      // (the bonnet: it opens and the camera goes over the engine, garaza-klik-motor; one that does not open is the body)
      if (el === 'motor') { M.tap(x, y); const ok = M.st.mot ? G.isOpen('hood') : M.st.el === 'barva'; (out.el[el] = out.el[el] || [0, 1, 0])[0]++; if (!ok) out.err.push(ime + ': opens ' + M.st.el); await __adv(1.5); await zapri(); continue; }
      M.tap(x, y); G.frame(0.001); const e = M.st.el, T = marks(), d = far(T, x, y, 99), s = l.filter(p => far(T, p[0], p[1], 25) < (p[3] ? 13 : 24)).length / l.length, mej = h0(l) ? 16 : 24;
      const r = out.el[el] = out.el[el] || [0, 1, 0]; r[0]++; r[1] = Math.min(r[1], s); r[2] = Math.max(r[2], d);
      if (e !== el) out.err.push(ime + ': opens ' + e + ' (' + l.length + ' points)'); else if (!T.length) out.err.push(ime + ': nothing outlined'); else { if (el === 'gume') { await zapri(); continue; } if (d > mej) out.err.push(ime + ': outlined ' + Math.round(d) + ' px from the finger'); if (s < 0.5) out.err.push(ime + ': the outline covers ' + Math.round(s * 100) + ' % of its ' + l.length + ' points'); }
      await zapri(); } }
  D.user.yaw = 0; return out; }, id);
for (const id of ids) { const r = await vsi(id); rob += r.rob; for (const e of r.err) fail(`${id}: ${e}`); for (const el in r.el) { const a = deli[el] = deli[el] || [0, 1, 0], b = r.el[el]; n += b[0]; a[0] += b[0]; a[1] = Math.min(a[1], b[1]); a[2] = Math.max(a[2], b[2]); } if (Object.keys(r.el).length < 2) fail(`${id}: only ${Object.keys(r.el)}`); if (!r.err.length) console.log('OK   ' + id + ': ' + Object.keys(r.el).join(' ')); }
for (const e of o.errors) fail('page error: ' + e);
await o.close();
console.log('parts seen only at their edge, not tapped: ' + rob); console.log(Object.entries(deli).map(([k, [a, s, d]]) => `${k} ${a}× ≥${Math.round(s * 100)} % ≤${Math.round(d)} px`).join(', '));
console.log(bad ? `\n${bad} FAILED` : `\nOK: ${ids.length} vehicles, ${n} taps`); process.exit(bad ? 1 : 0);
