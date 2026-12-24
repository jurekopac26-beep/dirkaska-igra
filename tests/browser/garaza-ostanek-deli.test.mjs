// The parts that were bought and not seen on the old bodies (B775; docs/deli/<id>.md), each bought in the garage: its price paid once,
// the car's picture changes, SERIJSKO takes it off and the car looks as it did:
//  - BURJA R7, VIHAR V8, STRELA EV: the rims, the tyres, the nuts (STRELA EV: the cooling outlets in the exhaust's place too)
//  - SAMUM 4x4, TAIFUN LM, FORMULA ORKAN: the battery, the springs, the dampers, the anti-roll bars, the brakes
//  - the race on Jezero: BURJA R7, VIHAR V8, STRELA EV with each of these parts alone: the race's own car (its view laid in a scene of its own,
//    still) looks different from the stock one, so nothing of its body or plates hides the part (the other three wear theirs in the garage only)
//   node tests/browser/garaza-ostanek-deli.test.mjs [car id]   (that car alone; else two cars at once, each in a page of its own)
// @run with ^js\/(garage3d|garage|garage-shop|render|core)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-ostanek-deli');
const srv = await serve();
const browser = await launch();
const ONLY = process.argv[2] || '';
const KOL = ['platisca', 'gume', 'matice'], SPO = ['akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'zavore'];
const CARS = { rally: KOL, muscle: KOL, ev: KOL.concat('auspuh'), truck: SPO, lm: SPO, formula: SPO };
const tek = ['rally', 'muscle', 'ev'].filter(id => !ONLY || id === ONLY);   // (the cars whose parts the race draws)
const todo = ONLY ? [ONLY] : Object.keys(CARS), errs = [];
const lane = async () => {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'rally', carV: 3, color: 0 }, { width: 640, height: 360 });
  for (let id; (id = todo.shift());) {
  await page.goto(srv.base + '/garaza.html?car=' + id);
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const A = await page.evaluate(async ([ID, ELS]) => {
    const G = __garage, S = G.S, N = 200, R = Garage3D.renderer, rt = new THREE.WebGLRenderTarget(N, N), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200); G.hold = true; G.longFit = false; G.closeMenu(); G.pickCar(ID);
    // (a show starts from a promise: the page needs a breath between the steps, or nothing of it ever runs)
    const settle = async () => { for (let i = 0; i < 80; i++) { G.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (i > 1 && !Garage3D.busy) break; } };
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
    return { car: S.car, same, res };
  }, [id, CARS[id]]);
  console.log(id, JSON.stringify(A));
  T.check(id + ' in the garage, its picture steady', A.car === id && A.same === 0, JSON.stringify([A.car, A.same]));
  T.check(id + ': each part bought: paid for once, on the car', A.res.every(r => r.on && r.price > 0 && r.paid === r.price && r.again), JSON.stringify(A.res.filter(r => !(r.on && r.price > 0 && r.paid === r.price && r.again))));
  T.check(id + ': each part drawn on the car', A.res.every(r => r.d > 25), JSON.stringify(A.res.map(r => [r.el, r.d])));
  T.check(id + ': SERIJSKO: off again, the car as it was', A.res.every(r => r.off && r.back <= 3), JSON.stringify(A.res.map(r => [r.el, r.back])));
  }
  errs.push(...errors);
};
// the race: one car, its stock look twice (the same picture) and with each part
const race = async (page, id, deli) => {
  await page.evaluate(([id, d]) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: false, money: 0, races: 0, wins: 0, cars: [id], upg: {}, garage: { car: id, cars: { [id]: { deli: d, color: 2, stripe: true, cond: {}, have: {}, num: 42 } } } })), [id, deli]);
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
  await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id); await startTrack(page, 'jezero');
  return page.evaluate(() => {
    const P = window.__game.race.player, v = Render.viewOf(P), N = 240, g = v.grp, up = g.parent, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200), px = [];
    const R = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false }); R.setPixelRatio(1); R.setSize(N, N, false); R.setClearColor(0x8899aa);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x777777, 1)); const sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(3, 6, 4); sc.add(sun);
    const wheels = v.wf.concat(v.wr), zero = (o) => { o.rotation.set(0, 0, 0); };
    sc.add(g); g.position.set(0, 0, 0); zero(g); if (v.bodyG) { zero(v.bodyG); v.bodyG.position.y = 0; } wheels.forEach(w => { if (w && w.rotation) zero(w); }); if (v.blob) v.blob.visible = false;
    for (const d of [[0.85, 0.42, 0.7], [-0.85, 0.42, -0.7], [-1, 0.2, 0]]) { cam.position.set(...d).normalize().multiplyScalar(10); cam.position.y += 0.5; cam.lookAt(0, 0.5, 0);
      R.render(sc, cam); const b = new Uint8Array(N * N * 4), gl = R.getContext(); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, b); px.push(Array.from(b)); }
    up.add(g); R.dispose();
    return { id: P.m.id, deli: P.deli || {}, wheels: wheels.length, px };
  });
};
const raceLane = async () => {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'rally', carV: 3, color: 0 }, { width: 480, height: 270 });
  const diff = (A, B) => A.map((a, v) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - B[v][i]), Math.abs(a[i + 1] - B[v][i + 1]), Math.abs(a[i + 2] - B[v][i + 2])) > 20) n++; return n; });
  for (let id; (id = tek.shift());) {
    const s0 = await race(page, id, {}), s1 = await race(page, id, {}), same = diff(s0.px, s1.px), car = s0.px.map(p => { let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== p[0] || p[i + 1] !== p[1] || p[i + 2] !== p[2]) n++; return n; }), res = [];
    for (const el of CARS[id]) { const r = await race(page, id, { [el]: 6 }); res.push([el, r.id === id && r.deli[el] === 6, diff(s0.px, r.px)]); }
    console.log(id, 'race', JSON.stringify({ car, same, res }));
    T.check(id + ' in the race: its picture steady, the car in it', s0.id === id && Math.min(...car) > 1000 && Math.max(...same) <= 3, JSON.stringify([s0.id, car, same]));
    T.check(id + ' in the race: each part drawn and not hidden', res.every(r => r[1] && r[2].reduce((a, b) => a + b, 0) > 25), JSON.stringify(res));
  }
  errs.push(...errors);
};
try {
  await Promise.all([lane(), ...(ONLY ? [] : [lane()])]);
  await raceLane();
  T.check('no page errors', !errs.length, errs.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
