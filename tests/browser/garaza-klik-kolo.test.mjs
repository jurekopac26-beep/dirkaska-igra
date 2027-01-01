// The rim and the tyre, each with its own tap (js/garage-klik.js, P.kolo, P.partAt), on every vehicle in the garage, on a phone, on each of the
// four wheels: a tap inside the rim's mark is the rims', one on the ring round it, and on the floor a finger's width under the wheel (where no colour circle lies), the tyres'; the
// edge between them is the marks' own. »Platišča | Gume« in the menu swaps the mark; the camera stays still.
// @run 100 s
import { odpri } from './garaza-klik-pomoc.mjs';
const DEL = +(process.env.DEL || 0), OD = +(process.env.OD || 1), ONE = process.env.AVTI ? process.env.AVTI.split(',') : null;
let bad = 0, kol = 0, tock = 0; const fail = (m) => { bad++; console.log('FAIL ' + m); };
const o = await odpri({}), { page } = o;   // (412 x 915, the smallest wheels)
const ids = ONE || (await page.evaluate(() => Core.MODELS.filter(m => __garage.S.cars[m.id]).map(m => m.id))).filter((_, i) => i % OD === DEL);
const meri = (id) => page.evaluate(async (id) => {
  await __take(id); const g = __garage, G = Garage3D, K = GarageKlik, P = K.P, D = G._dbg, cv = G.cur, V = cv.root.position.constructor, out = { k: {}, err: [], n: 0 }, err = (...a) => out.err.push(a.join(' '));
  const el = (q) => (P.partAt(q[0], q[1]) || {}).el, B = () => [...document.querySelectorAll('#g-klik .gk-glava [data-a^="kolo:"]')], cam = () => { G.frame(0.03); return G.camera.matrixWorld.elements.slice(); };
  // (the marks drawn on the car: a disc or a ring for each wheel, in the wheel's order; their outer and inner edge in the car's own frame)
  const marks = () => cv.root.children.filter(m => m.userData.on && m.geometry && /^(Circle|Ring)Geometry$/.test(m.geometry.type)).map(m => { m.updateWorldMatrix(true, false); const p = m.geometry.parameters; return { m, ring: /^Ring/.test(m.geometry.type), a: p.innerRadius || 0, b: p.outerRadius || p.radius, at: (r, t) => P.toScreen(new V(Math.cos(t) * r, Math.sin(t) * r, 0).applyMatrix4(m.matrixWorld)) }; });
  for (const yaw of [-0.9, 2.2]) { D.user.yaw = yaw - D.rest.goal.yaw; D.user.vy = 0; G.frame(0.03);
    for (let i = 0; i < 4; i++) { let w = P.kolesa()[i]; if (!w || P.faces(w) < 0.3) continue; const ime = yaw + '/' + i, dol = (r) => { const k = P.kolesa()[i]; return P.toScreen(k.p.clone().add(new V(0, -r * k.r, 0))); }; out.k[i] = 1;
      // a tap on the rim opens the rims, with discs on the car; on the tyre the tyres, with rings; on the floor under the wheel the tyres
      const f = G.rimOf(cv), t = async (q) => { g.onTap(q[0], q[1]); await __adv(0.5); return K.M.st.el; };
      const a = await t(dol(f * 0.5)), dva = B().length === 2, c0 = cam(), d = marks(); if (a !== 'platisca') err(ime, 'the rim opens', a);
      if (d.length !== P.kolesa().length || d.some(m => m.ring)) err(ime, 'the rims marked by', d.map(m => m.ring).join());
      const test = (want) => { const M = marks()[i]; if (!M) return err(ime, 'no mark for', want, K.M.st.el, marks().length); const L = M.ring ? [M.a + 0.12 * (1 - M.a), (M.a + 1) / 2] : [0, 0.5, 0.9]; let ok = 0, n = 0; for (const r of L) for (let s = 0; s < 12; s++) { const e = el(M.at(r * (M.ring ? 1 : M.b), s * Math.PI / 6)); n++; if (e === want) ok++; else if (e === 'platisca' || e === 'gume') err(ime, 'inside the mark of', want, 'at', r.toFixed(2), s * 30, 'the tap is for', e); } out.n += n; if (ok < n * 0.5) err(ime, want, 'only', ok, 'of', n); };
      if (a === 'platisca') { test('platisca');
        if (dva) { B().find(b => b.dataset.a === 'kolo:gume').click(); await __adv(0.5); const e = marks(); if (K.M.st.el !== 'gume' || e.length !== d.length || e.some(m => !m.ring)) err(ime, 'the switch to the tyres', K.M.st.el, e.map(m => m.ring).join()); else test('gume');
          const c1 = cam(); if (c0.some((v, j) => Math.abs(v - c1[j]) > 1e-4)) err(ime, 'the camera moved'); } }
      K.back(); K.back(); await __adv(0.5); if (!dva) { if (el(dol((1 + f) / 2)) !== 'platisca') err(ime, 'no tyres in the shop, a tap on one', el(dol((1 + f) / 2))); continue; }
      for (const [n, q] of [['the tyre', () => dol((1 + f) / 2)], ['the floor 6 px under it', () => { const q = dol(1); return [q[0], q[1] + 6]; }], ['the floor 18 px under it', () => { const q = dol(1); return [q[0], q[1] + 18]; }]]) { const z = q(), h = G.pick(z[0], z[1]); if (h && h.kind === 'col') continue; const e = await t(z); if (e !== 'gume') err(ime, n, 'opens', e); else if (marks().some(m => !m.ring)) err(ime, n, 'marks the rims'); K.back(); K.back(); await __adv(0.5); } } }
  D.user.yaw = 0; return out; }, id);
for (const id of ids) { const r = await meri(id), n = Object.keys(r.k).length; kol += n; tock += r.n; for (const e of r.err.slice(0, 6)) fail(`${id}: ${e}`); if (n !== 4) fail(`${id}: ${n} wheels seen`); if (!r.err.length && n === 4) console.log('OK   ' + id); }
for (const e of o.errors) fail('page error: ' + e);
await o.close();
console.log(bad ? `\n${bad} FAILED` : `\nOK: ${ids.length} vehicles, ${kol} wheels, ${tock} points inside the marks`); process.exit(bad ? 1 : 0);
