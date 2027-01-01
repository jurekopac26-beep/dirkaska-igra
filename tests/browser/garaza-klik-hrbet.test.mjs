// The glass of an open door, hatch or boot lid seen from both sides (js/garage3d.js, hrbtMesh), on every vehicle in the garage: each lid with
// glass is opened; through the middle of each of its pane's triangles a ray from outside and one from the cabin's side must meet a face drawn
// towards it, and never two in the same place (they would flicker). From the cabin's side it is seen through, much
// darker only with a film. All shut: the turned faces are gone. On some: behind a
// black film a cracked pane's cracks go with the door.
// @run 100 s
import { odpri } from './garaza-klik-pomoc.mjs';
const DEL = +(process.env.DEL || 0), OD = +(process.env.OD || 1), ONE = process.env.AVTI ? process.env.AVTI.split(',') : null, VEC = ['zlatica', 'levs', 'tiger', 'muscle', 'medved', 'truck'];
const SKODA = { dmg: 0.3, cona: { spredaj: 0.1 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0.1, dirka: { k: 0.1, blato: 0, scr: 0.1, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [1, 1, 1, 1], wl: 0, roof: 0, dmg: 0.3, dz: [0.1, 0.1, 0.1, 0.1], cd: [0, 0, 0, 0] } };
let bad = 0, lids = 0; const fail = (m) => { bad++; console.log('FAIL ' + m); };
const o = await odpri({ w: 500, h: 400 }), { page } = o;
const meri = () => page.evaluate(async () => {
  const G = Garage3D, cv = G.cur, b = cv.v.body, g = b.geometry, U = g.userData, V3 = cv.root.position.constructor, out = { lids: {}, n: 0 }; GarageKlik.P.partAt(1, 1); const W = U.__win; if (!W || !W.gl || !W.gl.length) return out;
  const gl = new Uint8Array(g.attributes.position.count / 3 | 0); for (const i of W.gl) gl[i / 3 | 0] = 1;
  const cut = () => U.__cut && U.__cut.on ? U.__cut : null;
  const drawn = () => { const X = cut(), r = [], lim = Math.min(g.attributes.position.count, g.drawRange.count) / 3; for (let t = 0; t < lim; t++) if (gl[t] && !(X && X.ix.has(t))) r.push(['b' + t, g.attributes.position.array, t * 9]); if (X) for (let i = 0; i < X.T.length; i++) if (gl[X.src[X.T[i]]]) r.push(['x' + i, X.pos, i * 9]); return r; };
  for (const n of ['hood', 'doorL', 'doorR', 'door2L', 'door2R', 'trunk', 'tailgate']) {
    if (n === 'hood' && !U.kit) continue;   // (an old body's bonnet has dark trim of the glass's colour, no pane)
    if (!G.openPart(n)) continue; await __adv(0.05, 0.05); const mid = new Map(drawn().map(([k, p, o]) => [k, [...p.subarray ? p.subarray(o, o + 9) : p.slice(o, o + 9)]])); await __adv(2); const all = drawn(), T = all.filter(([k, p, o]) => { const a = mid.get(k); return a && a.some((v, d) => Math.abs(v - p[o + d]) > 1e-4); });
    // every drawn glass face: the body's and the cut ones as they are, and the turned ones
    const H = U.__hrbt, m = H && H.mesh, F = all.map(([, p, o]) => p.subarray ? p.subarray(o, o + 9) : p.slice(o, o + 9)); if (m) { const p = m.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 9) F.push(p.subarray(i, i + 9)); }
    const Q = F.map(p => { const a = [p[0], p[1], p[2]], e = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], f = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...c); return { a, e, f, l, n: c.map(v => v / (l || 1)) }; });
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x3 = (e, f) => [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    // (where a ray from o along d, as far as 8 cm, meets faces turned towards it)
    const ray = (o, d) => { const r = []; for (const q of Q) { if (q.l < 1e-7 || dot(q.n, d) > -0.05) continue; const h = x3(d, q.f), D = dot(q.e, h), s = [o[0] - q.a[0], o[1] - q.a[1], o[2] - q.a[2]], u = dot(s, h) / D, k = x3(s, q.e), v = dot(d, k) / D, t = dot(q.f, k) / D; if (u > 0.002 && v > 0.002 && u + v < 0.998 && t > 0 && t < 0.08) r.push(t); } return r.sort((a, b) => a - b); };
    const r = { tri: 0, A: 0, ven: 0, not: 0, dvo: 0 };
    for (const [, p, o] of T) { const q = Q[all.findIndex(a => a[1] === p && a[2] === o)]; if (q.l < 1e-4) continue; r.tri++; r.A += q.l / 2; const c = [0, 1, 2].map(d => (p[o + d] + p[o + 3 + d] + p[o + 6 + d]) / 3);
      for (const s of [1, -1]) { const h = ray(c.map((v, d) => v + q.n[d] * 0.04 * s), q.n.map(v => -v * s)); if (!h.length) r[s > 0 ? 'ven' : 'not'] += q.l / 2; for (let i = 1; i < h.length; i++) if (h[i] - h[i - 1] < 0.0015) r.dvo += q.l / 2; } }
    // (the cracks: on a pane that turns they are in the mesh beside the turned faces, and the decal laid on the shut car is hidden)
    r.ck = H && H.ck ? H.ck.geometry.attributes.position.count : 0; r.m = !!(m && m.parent === b); r.op = m && m.material.transparent ? m.material.opacity : 1; if (r.A > 0.01) out.lids[n] = r; G.openPart(n, false); await __adv(2.5); if (H && (H.mesh || H.ck || H.hid.length)) out.left = n;
  }
  return out; });
const ids = (await page.evaluate(() => Core.MODELS.filter(m => __garage.S.cars[m.id]).map(m => m.id))).filter((id, i) => ONE ? ONE.includes(id) : i % OD === DEL % OD);
for (const id of ids) {
  const look = async (film, skoda) => { await page.evaluate(({ id, film, skoda }) => { const c = __garage.S.cars[id]; c.own = true; c.parts = Object.assign({}, c.parts); if (film) c.parts.zatemnitev = [(film - 1) >> 2, (film - 1) & 3]; else delete c.parts.zatemnitev; if (skoda) c.skoda = skoda; else delete c.skoda; }, { id, film, skoda });
    await page.evaluate(async (id) => { if (Garage3D.cur.M.id === id) await __take(id === 'levs' ? 'zlatica' : 'levs'); await __take(id); }, id); return meri(); };
  const r = await look(0, null), L = Object.keys(r.lids); lids += L.length;
  for (const n of L) { const q = r.lids[n], p = (v) => Math.round(100 * v / q.A); if (q.ven > 0.02 * q.A) fail(`${id} ${n}: ${p(q.ven)} % of the glass not seen from outside`); if (q.not > 0.02 * q.A) fail(`${id} ${n}: ${p(q.not)} % of the glass not seen from the cabin's side`); if (q.dvo > 0.02 * q.A) fail(`${id} ${n}: ${p(q.dvo)} % of the glass drawn twice in one place`); if (r.lids[n].op > 0.5) fail(`${id} ${n}: no film, the glass from the cabin's side not seen through (${r.lids[n].op})`); }
  if (r.left) fail(`${id}: ${r.left} shut and its turned glass still drawn`);
  let s = ''; if (VEC.includes(id) && L.length) { const d = await look(5, SKODA), K = Object.keys(d.lids).filter(n => d.lids[n].ck); s = ' | razbito: razpoke na ' + K.join(', '); if (!K.length) fail(`${id}: a black film and broken windows, no cracks on an open lid`); for (const n in d.lids) if (!d.lids[n].m) fail(`${id} ${n}: broken, no turned glass`); else if (r.lids[n] && !(d.lids[n].op > r.lids[n].op + 0.2)) fail(`${id} ${n}: a black film and the glass no darker from the cabin's side (${d.lids[n].op})`);
    await page.evaluate(({ id }) => { const c = __garage.S.cars[id]; delete c.skoda; delete c.parts.zatemnitev; }, { id }); }
  console.log(id + ': ' + (L.map(n => `${n} ${r.lids[n].A.toFixed(2)} m²`).join(', ') || 'no glass on its lids') + s);
}
if (!lids && !ONE) fail('no lid with glass found');
if (o.errors.length) fail('errors in the page: ' + o.errors.slice(0, 3).join(' | '));
await o.close(); console.log(bad ? bad + ' FAIL' : 'OK: ' + lids + ' lids with glass on ' + ids.length + ' vehicles, seen from both sides'); process.exit(bad ? 1 : 0);
