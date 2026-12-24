// The parts that were bought and not seen on the old bodies (B775; docs/deli/<id>.md), each bought in the garage: its price paid once,
// the car's picture changes, SERIJSKO takes it off and the car looks as it did:
//  - BURJA R7, VIHAR V8, STRELA EV: the rims, the tyres, the nuts (STRELA EV: the cooling outlets in the exhaust's place too)
//  - STRELA EV: the cabin's air filter in the bonnet's open hatch (B799)
//  - SAMUM 4x4, TAIFUN LM, FORMULA ORKAN: the battery, the springs, the dampers, the anti-roll bars, the brakes; the rims, the tyres, the
//    nuts, the calipers, the aero parts, the air filter, the chip (B799)
// And in a race (B799): each part that is seen from outside changes the player's car, a part behind a shut hatch does not, no parts: the car as ever;
// a pit repair leaves the formula driver's visor as dark as the tint made it
//  (rims, tyres, nuts of the first three in a race: garaza-ostanek-dirka)
//   node tests/browser/garaza-ostanek-deli.test.mjs [car id | dirka]   (that car, or the race, alone; else two at once, each in a page of its own)
// @run with ^js\/(garage3d|garage|garage-shop|render|core)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-ostanek-deli');
const srv = await serve();
const browser = await launch();
const ONLY = process.argv[2] || '';
const KOL = ['platisca', 'gume', 'matice'], SPO = ['akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'zavore'], DRUGI = ['celjusti', ...KOL, 'filter_zraka', 'cip', 'aero', 'zatemnitev', 'luc_pod_avtom', 'prtljaznik'];   // (DRUGI: bought one onto another, all off at the end; the paint's finish has no menu in the garage: the race below)
const CARS = { rally: KOL, muscle: KOL, ev: KOL.concat('auspuh', 'filter_zraka'), truck: SPO, lm: SPO, formula: SPO };
const SE = { truck: DRUGI, lm: DRUGI.concat('krilo'), formula: DRUGI.concat('krilo') };
// (the race: [seen from outside, behind a shut hatch])
const B845 = ['barva', 'zatemnitev', 'luc_pod_avtom', 'prtljaznik'];   // (the light under the car: lit as at night)
const DIRKA = { rally: [['hauba', 'krilo', 'platisca'], ['cip']], muscle: [['hauba', 'crte', 'platisca'], ['cip']], ev: [['hauba', 'nalepke', 'platisca'], ['filter_zraka']],
  truck: [['hauba', 'filter_zraka', 'cip', 'akumulator', 'vzmeti', 'stabilizatorji', 'platisca', 'matice', 'zavore', 'aero', ...B845], ['turbo']],
  lm: [['krilo', 'aero', 'nalepke', 'platisca', 'matice', 'zavore', ...B845], ['filter_zraka', 'cip', 'akumulator', 'vzmeti']],
  formula: [['krilo', 'aero', 'nalepke', 'vzmeti', 'stabilizatorji', 'platisca', 'matice', 'zavore', ...B845], ['filter_zraka', 'cip', 'akumulator']] };
const dirka = async (page) => {
  await startTrack(page, 'jezero');
  const A = await page.evaluate((CARS) => {
    const race = __game.race, P = race.player, N = 260, R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), gl = R.getContext(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200), out = []; R.setSize(N, N);
    const shot = (M, deli) => { P.m = M; P.deli = deli; P.color = 0xc0392b; P.stripe = true; Render.attachRace(race);
      const g = Render.viewOf(P).grp, par = g.parent, sc = new THREE.Scene(), l = new THREE.DirectionalLight(0xffffff, 0.6), im = []; l.position.set(3, 6, 4); sc.add(new THREE.HemisphereLight(0xffffff, 0x888888, 0.8), l, g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; const V = Render.viewOf(P); if (V.dl && V.dl.step) V.dl.step(0.1, P, 1, 1, 0);
      for (const d of [[0.85, 0.5, 0.7], [-0.85, 0.5, -0.7], [0.02, 1, 0.02]]) { cam.position.set(...d).normalize().multiplyScalar(10); cam.position.y += 0.5; cam.lookAt(0, 0.5, 0); R.render(sc, cam); const px = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px); im.push(px); }
      if (par) par.add(g); return im; };
    const diff = (A, B) => { let n = 0; A.forEach((a, v) => { const b = B[v]; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 20) n++; }); return n; };
    for (const id in CARS) { const M = Core.MODELS.find(m => m.id === id), s0 = shot(M, null), o = { id, seen: {}, two: {}, hid: {} };
      for (const el of CARS[id][0]) { const a = shot(M, { [el]: 6 }), b = shot(M, { [el]: 15 }); o.seen[el] = Math.min(diff(s0, a), diff(s0, b)); o.two[el] = diff(a, b); }
      for (const el of CARS[id][1]) o.hid[el] = diff(s0, shot(M, { [el]: 6 }));
      const meshes = () => { let n = 0; Render.viewOf(P).grp.traverse(q => { if (q.isMesh && q.visible) n++; }); return n; };
      o.back = diff(s0, shot(M, {})); const m0 = meshes(); shot(M, { barva: 6, zatemnitev: 6, prtljaznik: 6, dim_gum: 6 }); o.meshes = meshes() - m0; const D = Render.viewOf(P).dl; o.smoke = !!(D && D.smoke && D.smoke(0.5, 1)); const A = Render.viewOf(P).body.geometry.attributes.aDl; o.dark = A ? [0, -1].map(k => { let n = 0; for (let i = 0; i < A.count; i++) if (A.getX(i) === k) n++; return n; }) : null; shot(M, { luc_pod_avtom: 6 }); o.light = meshes() - m0;
      if (id === 'formula') {   // (a pit repair, half done: the driver's visor keeps the tint, no stock gold one in between)
        shot(M, { zatemnitev: 6 }); const V0 = Render.viewOf(P), seen = (c) => { const a = V0.body.geometry.attributes.color.array; let n = 0; for (let i = 0; i < a.length; i += 3) if (Math.hypot(a[i] - c[0], a[i + 1] - c[1], a[i + 2] - c[2]) < 0.01) n++; return n; }, gold = [0.26, 0.17, 0.06];
        let t = null; { const a = V0.body.geometry.attributes.color.array, sh = Render.carGeometry(M.body, M, 0xc0392b, true, null, 0).attributes.color.array; for (let i = 0; i < sh.length && !t; i += 3) if (Math.hypot(sh[i] - gold[0], sh[i + 1] - gold[1], sh[i + 2] - gold[2]) < 0.004) t = [a[i], a[i + 1], a[i + 2]]; }
        const s1 = [P.dmg, P.pitState, P.pitT, P.pitDur]; P.dmg = 0.5; P.pitState = 'repair'; P.pitDur = 4; o.fix = [[t ? seen(t) : 0, seen(gold)]];
        for (const u of [0.1, 0.4, 0.6, 0.95]) { P.pitT = u * 4; Render.frame(1 / 60, 1, P, __game.S.camera, {}); const V = Render.viewOf(P); o.fix.push([V === V0 && !!V.rep && !!V.rep.P && t ? seen(t) : -1, seen(gold)]); }
        [P.dmg, P.pitState, P.pitT, P.pitDur] = s1; }
      out.push(o); }
    R.dispose(); return out; }, DIRKA);
  for (const o of A) { console.log('race', JSON.stringify(o)); const v = (q) => Object.values(q);
    T.check('the race: ' + o.id + ': each part seen from outside is on the car', v(o.seen).every(d => d > 5), JSON.stringify(o.seen));
    T.check('the race: ' + o.id + ': another option, another look', v(o.two).every(d => d > 8), JSON.stringify(o.two));
    T.check('the race: ' + o.id + ': under a shut cover: not drawn; no parts: the car as ever', v(o.hid).every(d => d === 0) && o.back === 0, JSON.stringify([o.hid, o.back]));
    if (o.id === 'formula') T.check('the race: formula: the visor keeps the tint all through a pit repair', o.fix.every(q => q[0] > 0 && q[0] === o.fix[0][0] && q[1] === o.fix[0][1]), JSON.stringify(o.fix));
    if (CARS[o.id] === SPO) T.check('the race: ' + o.id + ': the finish, the tint, the lid add no mesh but the overlay\'s one, the light its own one; the smoke has its colour; the tint on the glass alone', o.meshes <= 1 && o.light === 1 && o.smoke && !!o.dark && o.dark[0] > 0 && o.dark[1] > o.dark[0], JSON.stringify([o.meshes, o.light, o.smoke, o.dark])); }
};
const todo = ONLY ? [ONLY] : ['dirka', ...Object.keys(CARS)], errs = [];
const lane = async () => {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'rally', carV: 3, color: 0 }, { width: 320, height: 180 });
  for (let id; (id = todo.shift());) {
  if (id === 'dirka') { await dirka(page); continue; }
  await page.goto(srv.base + '/garaza.html?car=' + id);
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const A = await page.evaluate(async ([ID, ELS, ON]) => {
    const G = __garage, S = G.S, N = 200, R = Garage3D.renderer, rt = new THREE.WebGLRenderTarget(N, N), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200); G.hold = true; G.longFit = false; G.closeMenu(); G.pickCar(ID);
    // (a show starts from a promise: the page needs a breath between the steps, or nothing of it ever runs)
    const draw = R.render, settle = async () => { R.render = () => {}; for (let i = 0; i < 80; i++) { G.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (i > 1 && !Garage3D.busy) break; } R.render = draw; };   // (the steps between are not drawn: only the pictures compared are)
    await settle();   // (the short fitting: the arms' show has its own tests, garage-anim-deli)
    const c = S.cars[ID]; c.own = true; S.money = 9e6;
    // (the shown car alone, still, from the front quarter, the rear quarter and above)
    const shot = () => {
      const cv = Garage3D.cur, sc = Garage3D.scene, b = cv.v.bodyG, pose = [b.rotation.z, b.rotation.x, b.position.y], wr = cv.wheels.map(w => w.obj && w.obj.rotation.z), inCar = new Set(), hid = [];
      b.rotation.z = b.rotation.x = b.position.y = 0; cv.wheels.forEach(w => { if (w.obj) w.obj.rotation.z = 0; }); cv.root.traverse(o => inCar.add(o));
      for (const o of [cv.contact, cv.v.blob, cv.under]) if (o && o.visible) { o.visible = false; hid.push(o); }
      sc.traverse(o => { if (!inCar.has(o) && o.visible && (o.isMesh || o.isLine || o.isPoints || o.isSprite)) { o.visible = false; hid.push(o); } });
      const mid = cv.root.getWorldPosition(new THREE.Vector3()), q = cv.root.getWorldQuaternion(new THREE.Quaternion()), old = R.getRenderTarget(), out = []; mid.y += 0.5;
      for (const d of [[0.85, 0.42, 0.7], [-0.85, 0.42, -0.7], [0.02, 1, 0.02]]) { cam.position.copy(mid).addScaledVector(new THREE.Vector3(...d).normalize().applyQuaternion(q), 10); cam.lookAt(mid); cam.updateMatrixWorld(true); sc.updateMatrixWorld(true);
        const px = new Uint8Array(N * N * 4); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, px); out.push(px); }
      R.setRenderTarget(old); hid.forEach(o => { o.visible = true; }); [b.rotation.z, b.rotation.x, b.position.y] = pose; cv.wheels.forEach((w, i) => { if (w.obj) w.obj.rotation.z = wr[i]; }); return out; };
    const diff = (A, B) => { let n = 0; A.forEach((a, v) => { const b = B[v]; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 20) n++; }); return n; };
    const s0 = shot(), same = diff(s0, shot()), res = [];
    for (const el of ELS) {
      const sel = [1, 1], m0 = S.money, price = G.price(el, sel[0], sel[1]);
      G.openMenu({ el, key: null, car: true, sel: sel.slice(), tab: sel[0] }); G.buyMenu(); await settle();
      const on = !!(c.parts && c.parts[el]), paid = m0 - S.money, d = diff(s0, shot()), m1 = S.money; G.closeMenu();
      G.fit(el, null); await settle(); const off = !(c.parts && c.parts[el]), back = diff(s0, shot());
      let again = true;   // (its own part put back costs nothing: the first kind)
      if (res.length < 1) { G.openMenu({ el, key: null, car: true, sel: sel.slice(), tab: sel[0] }); G.buyMenu(); await settle(); again = !!c.parts[el] && S.money === m1; G.closeMenu(); G.fit(el, null); await settle(); }
      res.push({ el, on, paid, price, d, off, back, again });
    }
    let s1 = s0;   // (one onto another: each changes the picture there was)
    for (const el of ON) { const m0 = S.money, price = G.price(el, 1, 1); G.openMenu({ el, key: null, car: true, sel: [1, 1], tab: 1 }); G.buyMenu(); await settle();
      const s2 = shot(); res.push({ el, on: !!(c.parts && c.parts[el]), paid: m0 - S.money, price, d: diff(s1, s2), off: true, back: 0, again: true }); s1 = s2; G.closeMenu(); }
    if (ON.length) { for (const el of ON) G.fit(el, null); await settle(); const last = res[res.length - 1]; last.off = !ON.some(el => c.parts && c.parts[el]); last.back = diff(s0, shot()); }
    return { car: S.car, same, res };
  }, [id, CARS[id], SE[id] || []]);
  console.log(id, JSON.stringify(A));
  T.check(id + ' in the garage, its picture steady', A.car === id && A.same === 0, JSON.stringify([A.car, A.same]));
  T.check(id + ': each part bought: paid for once, on the car', A.res.every(r => r.on && r.price > 0 && r.paid === r.price && r.again), JSON.stringify(A.res.filter(r => !(r.on && r.price > 0 && r.paid === r.price && r.again))));
  // (the steady picture differs by nothing; a racer's one nut a wheel and a tyre's thin band are a few points)
  T.check(id + ': each part drawn on the car', A.res.every(r => r.d > (r.el === 'gume' || r.el === 'matice' ? 10 : 25)), JSON.stringify(A.res.map(r => [r.el, r.d])));
  T.check(id + ': SERIJSKO: off again, the car as it was', A.res.every(r => r.off && r.back <= 3), JSON.stringify(A.res.map(r => [r.el, r.back])));
  }
  errs.push(...errors);
};
try {
  await Promise.all([lane(), ...(ONLY ? [] : [lane()])]);
  T.check('no page errors', !errs.length, errs.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
