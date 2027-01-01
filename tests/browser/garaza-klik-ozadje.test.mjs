// (P2c) Klik na predmete v ozadju garaže: gume na stojalu in vozičkih odprejo isti meni kot guma na avtu, motor na stojalu motor, krili na
// steni krilo in aero, blažilnik, kolut in čeljust na mizi svoj del; označen je del na avtu in hkrati predmet v ozadju, tudi pri kliku na
// avto. Predmeti brez dela (gokart, omare, sodi …) ne naredijo nič. Kamera miruje. Vsa vozila, računalnik in telefon (pokonci, ležeče),
// kupljen in nekupljen avto.
// @run 120 s
// @run with ^js/(garage3d|garage-klik|garage)\.js$
import { odpri } from './garaza-klik-pomoc.mjs';
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + t); };
const MORA = { gume: ['gume'], platisca: ['platisca'], motor: ['filter_zraka', 'turbo'], krilo: ['krilo'], spojler_spredaj: ['spojler_spredaj'], amortizerji: ['amortizerji'], zavore: ['zavore'], celjusti: ['celjusti'] };

// (del: this quarter of all the vehicles, null three of them; the quarters side by side)
async function pogled(w, h, del) {
  const T = await odpri({ w, h }), ime = w + '×' + h + (del == null ? '' : ' (' + (del + 1) + '/4)');
  const r = await T.page.evaluate(async ({ del, w, h, MORA }) => {
    const G = Garage3D, P = GarageKlik.P, M = GarageKlik.M, O = { avtov: 0, klikov: 0, brez: 0, el: {}, zmot: [] };
    const nar = (t) => { if (O.zmot.length < 12) O.zmot.push(t); }, zapri = () => { GarageKlik.back(); GarageKlik.back(); }; await __shut();
    const bg = () => { const s = new Set(); G.scene.traverse(o => { if (o.userData.bg && o.visible) for (const q of G.BG.parts) if (q.p === o.userData.bg && q.geo && o.geometry.attributes.position.count === q.geo.pos.length / 3) s.add(q.el); }); return [...s].sort().join(); };
    const kam = () => [...G.camera.position.toArray(), ...G.camera.quaternion.toArray()].map(v => v.toFixed(4)).join();
    const ids = Core.MODELS.map(m => m.id).filter(id => __garage.S.cars[id]);
    for (const id of del == null ? ['zlatica', 'truck', 'ev'] : ids.filter((_, i) => i % 4 === del)) { await __take(id); O.avtov++; zapri();
      // the picture's grid: for every thing of a part one point, and a few that are nothing
      const pt = {}, nic = []; const k = Math.max(7, Math.round(Math.min(w, h) / 70)); for (let y = 3; y < h; y += k) for (let x = 3; x < w; x += k) { const q = P.partAt(x, y); if (q && q.ozadje) (pt[q.ozadje] || (pt[q.ozadje] = [])).push([x, y]); else if (!q && nic.length < 400) { const c = G.pick(x, y); if (!c) nic.push([x, y]); } }
      if (!pt.gume && W_gume(id)) nar(id + ': ni gum v ozadju'); function W_gume() { return __garage.shows('gume', id); }
      for (const d in pt) { const L = pt[d]; for (const [x, y] of [L[L.length >> 1]]) { O.klikov++; O.el[d] = (O.el[d] || 0) + 1; const k0 = kam(); M.tap(x, y); const el = M.st.el, na = __marked().length; if (!MORA[d].includes(el)) nar(id + ' ' + d + ' odpre ' + el); if (kam() !== k0) nar(id + ' ' + d + ': kamera'); if (bg() !== d) nar(id + ' ' + d + ': v ozadju označeno ' + bg()); zapri(); if (el) { GarageKlik.open(el); const n = __marked().length; if (na !== n || (!n && !['krilo', 'aero'].includes(el))) nar(id + ' ' + d + ': na avtu označeno ' + na + ', izbrano na avtu ' + n); zapri(); } if (bg()) nar(id + ' ' + d + ': oznaka ostane'); } }
      // what has no part: nothing opens
      for (let i = 0; i < nic.length; i += Math.ceil(nic.length / 12)) { O.brez++; M.tap(...nic[i]); if (M.st.el) { nar(id + ' ' + nic[i] + ' brez dela odpre ' + M.st.el); zapri(); } }
      // the other way: the part chosen on the car marks the thing in the garage, a part with none marks none
      for (const [e, d] of [['gume', 'gume'], ['platisca', 'platisca'], ['krilo', 'krilo'], ['vzmeti', 'amortizerji'], ['turbo', 'motor'], ['vrata', ''], ['zarometi', '']]) if (__garage.shows(e, id)) { GarageKlik.open(e); if (M.st.el === e && bg() !== d) nar(id + ' izbran ' + e + ': v ozadju ' + bg()); zapri(); } }
    return O; }, { del, w, h, MORA });
  ok(!r.zmot.length, ime + ': ' + r.avtov + ' vozil, ' + r.klikov + ' klikov na predmete ' + JSON.stringify(r.el) + ', ' + r.brez + ' brez dela' + (r.zmot.length ? ': ' + r.zmot.join(' | ') : ''));
  ok(r.el.gume === r.avtov, ime + ': gume v ozadju klikljive pri vseh ' + r.avtov);
  if (del) { ok(!T.errors.length, ime + ': brez napak' + (T.errors.length ? ' ' + T.errors[0] : '')); await T.close(); return; }
  // the same screen whether the tyre was tapped on the car or on the rack, bought or not; a choice on a car not bought gives the same notice
  const s = await T.page.evaluate(async ({ w, h }) => { const P = GarageKlik.P, M = GarageKlik.M, out = [], S = __garage.S, t = document.getElementById('g-toast');
    const stanje = () => JSON.stringify([S.cars.zlatica, S.money]), nazaj = (v) => { const [c, n] = JSON.parse(v); for (const k in S.cars.zlatica) delete S.cars.zlatica[k]; Object.assign(S.cars.zlatica, c); S.money = n; t.textContent = ''; };
    S.mode = 'career';   // (the garage's own profile, not the saved career: a car set as bought here stays bought)
    for (const own of [false, true]) { S.cars.zlatica.own = own; const v0 = stanje(); await __take('zlatica'); const naj = (f) => { for (let y = 3; y < h; y += 6) for (let x = 3; x < w; x += 6) { const q = P.partAt(x, y); if (q && q.el === 'gume' && f(q)) return [x, y]; } return null; };
      const a = naj(q => !q.ozadje), b = naj(q => q.ozadje), L = []; for (const p of [a, b]) { await __shut(); nazaj(v0); await __take('zlatica'); if (!p) { L.push([]); continue; } M.tap(...p); await __adv(0.3); const t0 = document.body.innerText; M.izberi(4); await __adv(0.3); L.push([p, t0, document.body.innerText]); }
      // (bought: what the purchase leaves, the same part and the same money; not bought: the notice)
      const K = []; for (const l of L) { await __shut(); nazaj(v0); await __take('zlatica'); if (!l[1]) continue; M.tap(...l[0]); await __adv(0.3); /* (not the third: the stock tyre, nothing to buy) */ M.izberi(4); await __adv(0.3); t.textContent = ''; M.kupi(); await __adv(0.3); if (own) await __shut(); K.push(own ? stanje() : t.textContent); await __shut(); }
      const isti = L[0].slice(1).join() === L[1].slice(1).join() && K[0] === K[1]; out.push([own, isti, own ? K[1] !== v0 : K[1] === 'Najprej kupi avto.', L[1].join().length]); nazaj(v0); }
    return out; }, { w, h });
  for (const [own, e, k, n] of s) ok(e && n > 40 && k, ime + ': guma na avtu in v ozadju isti zaslon, ' + (own ? 'kupljen avto, isti nakup' : 'nekupljen avto, isto obvestilo'));
  ok(!T.errors.length, ime + ': brez napak' + (T.errors.length ? ' ' + T.errors[0] : '')); await T.close();
}
await Promise.all([0, 1, 2, 3].map(d => pogled(1400, 800, d))); await Promise.all([pogled(844, 390, null), pogled(390, 844, null)]);
console.log(bad ? bad + ' rdečih' : 'vse zeleno'); process.exit(bad ? 1 : 0);
