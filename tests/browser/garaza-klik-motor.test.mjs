// The bonnet is no part to choose (the user, 1. 1. 2027): a tap on it opens it and brings the camera over the engine, there a tap chooses a part
// of the engine; a tap anywhere else brings the camera back to just where it was and shuts the bonnet (js/garage-klik.js, kMotorju, izMotorja).
//  1. Every vehicle in the garage, on a phone: the bonnet tapped; every part of the open bay tapped at its middle is chosen and marked, and no
//     other with it; a tap beside the bay: the camera, the bonnet and the menu as before the first tap. A bonnet that does not open is the body.
//  2. LEV S: a bonnet bought before stays on the car and is in no menu; a part previewed, bought and fitted over the open bay, the camera back
//     over it after the show; »back«, Escape, another group of the menu and another car leave the engine.   3. The same way in and out lying down.
//   node tests/browser/garaza-klik-motor.test.mjs (AVTI=id,id only these; OD=4 DEL=0 a quarter of the vehicles)
// @run 200 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-odpiranje)\.js$
import { odpri } from './garaza-klik-pomoc.mjs';
const DEL = +(process.env.DEL || 0), OD = +(process.env.OD || 1), ONE = process.env.AVTI ? process.env.AVTI.split(',') : null, J = JSON.stringify;
let bad = 0, n = 0, motorjev = 0; const check = (m, ok, d) => { console.log((ok ? 'OK   ' : 'FAIL ') + m + (ok ? '' : ': ' + J(d))); if (!ok) bad++; };
const o = await odpri({ g: { money: 900000 } }), { page } = o;
const ids = ONE || (await page.evaluate(() => Core.MODELS.filter(m => __garage.S.cars[m.id]).map(m => m.id))).filter((_, i) => i % OD === DEL);
const pomoc = (page) => page.evaluate(() => { const G = Garage3D, K = GarageKlik, M = K.M, P = K.P;
  window.__kje = () => [...G.camera.position.toArray(), ...G.camera.quaternion.toArray(), G.camera.fov];
  // (the car turned until its bonnet can be tapped; its points, the one in their middle)
  window.__havba = () => { const L = [], b = P.okvir(); for (let y = b[1] + 3; y < b[3]; y += 6) for (let x = b[0] + 3; x < b[2]; x += 6) { const h = P.partAt(x, y); if (h && h.el === 'motor') L.push([x, y]); } return __sredina(L); };
  window.__sredina = (L) => { if (!L.length) return null; const c = [0, 1].map(i => L.reduce((a, p) => a + p[i], 0) / L.length); return L.slice().sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))[0]; };
  // (the parts of the open bay under the finger itself, in the free room; what is lit of them; a place beside the bay)
  window.__zaliv = () => { const r = M.prostor(), L = {}; for (let y = r[1] + 2; y < r[3]; y += 6) for (let x = r[0] + 2; x < r[2]; x += 6) { const h = G.pick(x, y); if (h && h.part === 'hood' && h.el) (L[h.el] = L[h.el] || []).push([x, y]); } const out = {}; for (const e of P.vMot()) if (L[e] && L[e].length > 2) out[e] = __sredina(L[e]); return out; };
  window.__osvetljen = () => { G.frame(0.03); const s = new Set(); G.scene.traverse(m => { if (!m.isMesh || !(m.layers.mask & 64)) return; for (let q = m; q; q = q.parent) if (q.userData.bayEl) { s.add(q.userData.bayEl); break; } }); return [...s]; };
  window.__mimo = () => { const r = M.prostor(); for (let y = r[1] + 4; y < r[3]; y += 9) for (const x of [r[0] + 5, r[2] - 5]) if (!P.delMotorja(x, y)) return [x, y]; return null; }; });
// (behind the engine itself and its raised cover, from every side: these are chosen in the menu)
const ZAD = { srsen: ['turbo', 'cip', 'akumulator'] };
const avto = (id, p = page) => p.evaluate(async ([id, ZAD]) => { await __take(id); const G = Garage3D, M = GarageKlik.M, D = G._dbg, r = { bad: [], el: [] }; let h = null;
  for (const yaw of [null, 0.5, 2.6, -0.6, -2.6, 1.57]) { if (yaw != null) { D.user.yaw = yaw - D.rest.goal.yaw; D.user.vy = 0; } await __adv(0.3, 0.1); h = __havba(); if (h) break; } if (!h) { r.brez = 1; return r; }
  const a = __kje(); M.tap(h[0], h[1]); await __adv(3, 0.1);
  if (!M.st.mot) { r.zaprta = 1; if (M.st.el !== 'barva' || G.isOpen('hood')) r.bad.push(['a bonnet that does not open', M.st.el]); GarageKlik.back(); D.user.yaw = 0; return r; }
  if (!G.isOpen('hood') || !G.bayCamOn) r.bad.push('the bonnet or the camera'); if (M.st.el && G.bayEls().has(M.st.el) && GarageKlik.P.vMot().filter(e => G.bayEls().has(e)).length) r.bad.push(['chosen by itself', M.st.el]);
  const Z = __zaliv(), ima = GarageKlik.P.vMot().filter(e => G.bayEls().has(e)); for (const e of ima) if (!Z[e]) { if ((ZAD[id] || []).includes(e) && M.moji().flatMap(q => q[2]).includes(e)) r.zad = 1; else r.bad.push([e, 'not in sight']); }
  for (const e in Z) { const q = __zaliv()[e]; if (!q) { r.bad.push([e, 'gone with the menu']); continue; } M.tap(q[0], q[1]); await __adv(0.4, 0.1); const l = __osvetljen(); if (M.st.el !== e || !M.st.mot || !G.bayCamOn || M.root.dataset.st !== 'del') r.bad.push([e, 'chosen', M.st.el]); if (l.join() !== e) r.bad.push([e, 'marked', l]); r.el.push(e); }
  const m = __mimo(); if (!m) r.bad.push('no place beside the bay'); else M.tap(m[0], m[1]); await __adv(3, 0.1);
  const b = __kje(); if (M.st.mot || M.st.el || G.bayCamOn || G.isOpen('hood') || M.root.dataset.st !== 'zaprt') r.bad.push(['after', M.st.mot, M.st.el]); if (a.some((v, i) => Math.abs(v - b[i]) > 0.01)) r.bad.push(['the camera', a, b]);
  D.user.yaw = 0; return r; }, [id, ZAD]);
await pomoc(page);
for (const id of ids) { const r = await avto(id); n += r.el.length; if (r.el.length) motorjev++; check(`${id}: ${r.zaprta ? 'its bonnet stays shut, the body' : r.brez ? 'no bonnet in sight' : 'the engine, ' + (r.el.join(' ') || 'its first part in the menu') + ', and back'}`, !r.bad.length, r.bad.slice(0, 5)); }
if (!DEL && !ONE) {
  const r = await page.evaluate(async () => { const G = Garage3D, K = GarageKlik, M = K.M, g = __garage, r = {}; await __take('levs'); const skozi = async () => { await __until(() => G.busy, 20, 0.1); for (let i = 0; i < 400 && G.busy; i++) { G.skip(); await __adv(0.1, 0.1); } await __adv(3, 0.1); };
    // (fitted by the shop's own way, as a car from before has it; the bonnet on it is its owner's)
    g.fit('hauba', [1, 0]); await skozi(); const moja = () => J(G.cur.spec.deli.hauba), J = JSON.stringify; r.moja = moja(); r.meni = M.moji().flatMap(q => q[2]).includes('hauba');
    const a = __kje(); let h = __havba(); M.tap(h[0], h[1]); await __adv(3, 0.1); const q = __zaliv().filter_zraka; M.tap(q[0], q[1]); await __adv(0.5, 0.1); M.izberi(1); await __adv(2, 0.1); r.ogled = [M.st.el, M.st.mot, G.bayCamOn, G.isOpen('hood')];
    const d = g.S.money; M.kupi(); await __adv(0.3, 0.1); r.prikaz = !!G.busy; await skozi(); r.kupljen = g.S.money < d && !!G.cur.spec.deli.filter_zraka; r.po = [M.st.el, M.st.mot, G.bayCamOn, G.isOpen('hood')];
    const ven = async (f) => { await f(); await __adv(3, 0.1); const b = __kje(); return !M.st.mot && !G.bayCamOn && !G.isOpen('hood') && Math.max(...a.map((v, i) => Math.abs(v - b[i]))) < 0.02; }, noter = async () => { h = __havba(); M.tap(h[0], h[1]); await __adv(3, 0.1); return M.st.mot; };
    r.nazaj = await ven(() => K.back()); r.esc = await noter() && await ven(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    await noter(); M.meni(); await __adv(0.5, 0.1); r.skupina = [M.st.mot, M.st.el]; M.act('sk', 0); await __adv(3, 0.1); r.druga = [M.st.mot, G.bayCamOn, G.isOpen('hood'), M.st.odprt]; K.back(); K.back(); await __adv(2, 0.1);
    await noter(); await __take('vidra'); await __adv(1, 0.1); r.avto = [!!M.st.mot, G.bayCamOn, G.isOpen('hood')]; await __take('levs'); r.ostala = moja(); return r; });
  check('LEV S: a bonnet bought before stays on the car and is in no menu', r.moja && r.moja === r.ostala && !r.meni, r);
  check('a part of the engine previewed, bought and fitted: over the engine before and after the show', r.ogled.join() === 'filter_zraka,true,true,true' && r.prikaz && r.kupljen && r.po.join() === r.ogled.join(), r);
  check('»back« and Escape leave the engine, the camera where it was', r.nazaj && r.esc, r);
  check('the menu opens on the engine; another group of it leaves the engine, the menu stays', r.skupina.join() === 'true,filter_zraka' && r.druga.join() === 'false,false,false,true', r);
  check('another car: its bonnet shut, the camera as always', r.avto.join() === 'false,false,false', r);
}
check('no page errors', !o.errors.length, o.errors.slice(0, 5)); await o.close();
if (!DEL && !ONE) { const L = await odpri({ w: 915, h: 412, g: { money: 900000 } }); await pomoc(L.page); const r = await avto('levs', L.page); check('lying down, levs: ' + r.el.join(' ') + ', and back', r.el.length === 5 && !r.bad.length && !L.errors.length, [r, L.errors]); await L.close(); }
console.log(bad ? `\n${bad} FAILED` : `\nOK: ${ids.length} vehicles, ${motorjev} engines, ${n} parts`); process.exit(bad ? 1 : 0);
