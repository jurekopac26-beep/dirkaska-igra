// The garage: the doors, the bonnet and the door windows of the old bodies without a kit (js/garage-odpiranje-stare.js, 24. 12. 2026;
// docs/garaza-detajl.md, »Stare karoserije«). Seven vehicles: five with doors cut out of the shell in the garage only (kaze, rally,
// muscle: the bonnet too; ev, truck: the bonnet built in js/garage3d.js, loftBonnet), the prototype (lm: the sides of its canopy; its engine cover as before), the single-seater (formula:
// no doors, its engine cover lifts off).
//  1. every one: the doors and the bonnet open, the door windows go down, an inside stands behind the doors; the draw calls with all of it
//     open stay within a few of the shut car's (MANY: the prototype's lifted engine cover and its engine, the built bays of ev and truck, are more of them); the car built anew with another option (a part's preview) keeps them open; all shut
//     again: every vertex and normal of the body exactly where it was, nothing left under the body
//  2. real taps (the garage's own onTap) on the Kaze: a tap on a door opens it, a tap on the bonnet opens it (the first tap opens the
//     part's choices, js/garage-klik.js, the next one on the same part moves it)
//  3. after a race: a dirty car's panel over the bonnet turns with it and goes back exactly; a bonnet lost in the race does not open, the
//     doors do; ev and truck: one bonnet in any order of opening, the body exactly as it was after
//  Zero page errors.
//   node tests/browser/garage-odpiranje-stare.test.mjs
// @run 300 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-odpiranje|garage-odpiranje-stare)\.js$|^js\/cars\/(kaze|rally|muscle|ev|truck|lm|formula)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garage-odpiranje-stare');
const IDS = ['kaze', 'rally', 'muscle', 'ev', 'truck', 'lm', 'formula'];
const MANY = { lm: 32, ev: 40, truck: 64 };   // (draw calls with all of it open, over the shut car's; others 12)
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  // (calm: with nothing moving the garage makes the parts' tile pictures ahead, js/garage-klik.js, each one draw call in some frame: none of
  // them while the car's draw calls are counted)
  await page.evaluate(() => { document.querySelector('#g-guide').className = 'g-guide'; __garage.closeMenu(); Object.defineProperty(Garage3D, 'calm', { get: () => false, configurable: true }); __garage.hold = true; __garage.advance(1); });

  // 1. every vehicle: all of it opened, built anew, then shut
  for (const id of IDS) {
    const r = await page.evaluate((id) => { const g = __garage, M = Core.MODELS.find(m => m.id === id); Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M })); g.advance(0.5);
      const cv = Garage3D.cur, G = cv.v.body.geometry, A = G.attributes, p0 = Float32Array.from(A.position.array), n0 = Float32Array.from(A.normal.array), k0 = cv.v.body.children.length;
      const o = { kit: !!G.userData.kit, calls0: Garage3D.renderer.info.render.calls, pop: GarStare.popis(id) };
      o.dL = Garage3D.openPart('doorL'); o.dR = Garage3D.openPart('doorR'); o.h = Garage3D.openPart('hood'); g.advance(3);
      o.wL = o.dL ? Garage3D.win('doorL') : null; o.wR = o.dR ? Garage3D.win('doorR') : null; g.advance(2.5);
      o.open = Garage3D.openAll; o.ws = Garage3D.winState; o.calls1 = Garage3D.renderer.info.render.calls;
      let cab = 0; cv.v.body.traverse(m => { if (m.userData && m.userData.stare === 'cab') cab++; }); o.cab = cab;
      // (a part's preview: the same car built anew with another option, the open ones stay open; back to the car as it was)
      o.pv = Garage3D.partsPreview(Object.assign({}, cv.spec, { stripe: cv.spec.stripe ? 0 : 1 }), 'crte'); g.advance(0.5); o.anew = Garage3D.cur !== cv; o.open2 = Garage3D.openAll;
      Garage3D.partsPreview(null); g.advance(0.5); o.open3 = Garage3D.openAll;
      Garage3D.openPart(null); g.advance(3);
      const c2 = Garage3D.cur, G2 = c2.v.body.geometry, B = G2.attributes; if (o.wL) Garage3D.win('doorL'); if (o.wR) Garage3D.win('doorR'); g.advance(2.5); o.ws2 = Garage3D.winState;
      let dp = 0, dn = 0; o.len = B.position.array.length === p0.length; for (let i = 0; i < p0.length; i++) { if (B.position.array[i] !== p0[i]) dp++; if (B.normal.array[i] !== n0[i]) dn++; }
      o.dp = dp; o.dn = dn; o.kids = c2.v.body.children.length - k0; o.left = Object.keys(Garage3D.openAll).length; o.calls2 = Garage3D.renderer.info.render.calls; return o; }, id);
    const D = r.pop.vrata, det = JSON.stringify(r), ok = (name, v) => T.check(name, v, v ? '' : det);
    ok(`${id}: an old body without a kit`, r.kit === false);
    if (D) ok(`${id}: both doors open and an inside stands behind them`, r.dL === true && r.dR === true && r.open.doorL === 1 && r.open.doorR === 1 && r.cab >= 1);
    else ok(`${id}: no doors, none open`, !r.dL && !r.dR);
    ok(`${id}: the bonnet or the engine cover opens`, r.h === true && r.open.hood === 1);
    if (D) ok(`${id}: the door windows go down`, r.ws.doorL === 1 && r.ws.doorR === 1 && r.ws2.doorL === 0 && r.ws2.doorR === 0);
    T.check(`${id}: draw calls with all of it open within ${MANY[id] || 12} of the shut car's`, r.calls1 - r.calls0 <= (MANY[id] || 12) && r.calls2 - r.calls0 <= 2, `${r.calls0} -> ${r.calls1} -> ${r.calls2}`);
    ok(`${id}: the car built anew (a part's preview) keeps them open`, r.pv === true && r.anew && r.open2.hood === 1 && (!D || r.open2.doorL === 1 && r.open2.doorR === 1) && r.open3.hood === 1);
    ok(`${id}: all shut: the body exactly as it was`, r.len && r.dp === 0 && r.dn === 0 && r.kids === 0 && r.left === 0);
  }

  // 2. real taps on the Kaze
  const tp = await page.evaluate(async () => { const g = __garage; g.S.cars.kaze.own = true; g.pickCar('kaze');
    const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy || Garage3D.moving) && t < 60); };
    const find = (f) => { for (let y = 150; y < 620; y += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y); if (h && f(h)) return [x, y]; } return null; };
    const R = {}; await adv(1.5);
    // (29. 12., js/garage-klik.js: the first tap on a part opens its choices and turns it to the player, the next one on the same part is the
    // garage's old tap: a door or a lid opens, shuts, a window goes down, up; what the shop sells nothing for moves at the first tap: sam)
    const tap = async (f) => { for (let i = 0; i < 2; i++) { await adv(0.75); const p = find(f); if (!p) return null; const h = Garage3D.pick(...p), q = GarageKlik.P.partAt(...p), st = GarageKlik.M.st, last = !!q.sam || (st.el === q.el && !st.cel); g.onTap(...p); await adv(2.5); if (last) return { key: h.key, part: h.part }; } return null; };
    R.car = Garage3D.cur.M.id; R.d = await tap(h => h.key === 'car:door'); R.o1 = Garage3D.openAll; GarageKlik.back(); Garage3D.openPart(null); await adv(2.5);
    R.h = await tap(h => h.key === 'car:hood'); R.o2 = Garage3D.openAll; GarageKlik.back(); Garage3D.openPart(null); await adv(2.5); R.o3 = Garage3D.openAll; return R; });
  T.check('a tap on a door of the Kaze: the door opens', tp.car === 'kaze' && !!tp.d && /^door[LR]$/.test(tp.d.part || '') && tp.o1[tp.d.part] === 1, JSON.stringify(tp.d));
  T.check('a tap on the bonnet of the Kaze: the bonnet opens, shut again by openPart()', !!tp.h && tp.o2.hood === 1 && !Object.values(tp.o3).some(k => k > 0), JSON.stringify([tp.h, tp.o2, tp.o3]));

  // 3. after a race: the panel over the bonnet, a lost bonnet, the order of opening
  for (const id of ['kaze', 'rally', 'muscle', 'ev', 'truck']) {
    const r = await page.evaluate((id) => { const g = __garage, G = Garage3D, M = Core.MODELS.find(m => m.id === id), base = Object.assign({}, G.cur.spec, { M, deli: null, wreck: null });
      const dirka = (o) => Object.assign({ k: 0.4, blato: 0.3, scr: 0, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] }, o);
      const show = (d) => { G.show(Object.assign({}, base, { cond: { clean: 0.4, body: 1, engine: 1 }, skoda: { dmg: d.dmg, cona: {}, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: d } })); g.advance(0.5); return G.cur; };
      const tip = (o) => { o.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(o).max.y; }, dif = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
      const o = {}; let cv = show(dirka({})), P = cv.v.parts.hood; const A = () => cv.v.body.geometry.attributes, p0 = Float32Array.from(A().position.array), n0 = Float32Array.from(A().normal.array); mat = () => { P.updateWorldMatrix(true, false); return Array.from(P.matrix.elements); }, m0 = mat(), b0 = tip(cv.v.body); o.vis = P.visible; o.y0 = tip(P);
      o.ord = [['hood', 'doorL', 'doorR'], ['doorL', 'doorR', 'hood'], ['doorR', 'hood', 'doorL']].map(q => { const ok = q.map(n => { const k = G.openPart(n); g.advance(1); return k; }), y = tip(P); G.openPart(null); g.advance(3);
        return { ok: ok.every(Boolean), up: +(y - o.y0).toFixed(3), back: Math.max(...mat().map((x, i) => Math.abs(x - m0[i]))), sway: +(tip(cv.v.body) - b0).toFixed(5), dp: dif(A().position.array, p0), dn: dif(A().normal.array, n0) }; });
      cv = show(dirka({ dmg: 0.4, lost: ['hood'] })); o.lost = cv.v.parts.hood.visible === false; o.h = !!G.openPart('hood'); o.d = !!G.openPart('doorL') && !!G.openPart('doorR'); g.advance(1.5); o.open = G.openAll; G.openPart(null); g.advance(3); return o; }, id), det = JSON.stringify(r);
    T.check(`${id} dirty after a race: in any order the bonnet opens and the race's panel goes up with it`, r.vis && r.ord.every(q => q.ok && q.up > 0.2), det);
    // (back: the panel in its parent, not in the world: the whole car still sways a little on its springs, sway)
    T.check(`${id} dirty after a race: shut, the panel and the body are exactly as they were`, r.ord.every(q => q.back < 1e-9 && !q.dp && !q.dn), det);
    T.check(`${id}: a bonnet lost in the race does not open, the doors do`, r.lost && !r.h && r.d && !r.open.hood && r.open.doorL === 1 && r.open.doorR === 1, det);
  }

  T.check('zero page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
