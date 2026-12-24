// KAZE RS wears the garage's parts (docs/deli/kaze.md; until 24. 12. 2026 a bought part was kept and nothing of it was drawn):
//  1. the garage: a part of each kind bought in its menu, paid for once and drawn on the car (its picture changes); SERIJSKO takes it off
//     and the car looks as it did, the part still the player's
//  2. the race on Jezero: the parts on the player's car (the layer over the body, the four wheels of the kits), a KAZE RS without parts
//     as ever (the rear wheels in its body)
//   node tests/browser/garaza-kaze-deli.test.mjs [garaza|dirka]   (a word: that part alone)
// @run with ^js\/(garage3d|garage|garage-shop|render|core)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-kaze-deli');
const srv = await serve();
const browser = await launch();
const ONLY = process.argv[2] || '';
const ELS = ['platisca', 'krilo', 'nalepke', 'ogledala', 'zarometi', 'celjusti', 'maska', 'hauba'];
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'kaze', carV: 3, color: 0 }, { width: 640, height: 360 });
  if (ONLY !== 'dirka') {
  await page.goto(srv.base + '/garaza.html?car=kaze');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const A = await page.evaluate(async (ELS) => {
    const G = __garage, S = G.S, N = 200, R = Garage3D.renderer, rt = new THREE.WebGLRenderTarget(N, N), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200); G.hold = true; G.longFit = false; G.closeMenu(); G.pickCar('kaze');
    // (a show starts from a promise: the page needs a breath between the steps, or nothing of it ever runs)
    const settle = async () => { for (let i = 0; i < 80; i++) { G.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (i > 1 && !Garage3D.busy) break; } };
    await settle();   // (the short fitting: the arms' show has its own tests, garage-anim-deli)
    const c = S.cars.kaze; c.own = true; S.money = 9e6;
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
      let again = true;   // (its own part put back costs nothing: the first two kinds)
      if (res.length < 2) { G.openMenu({ el, key: null, car: true, sel: sel.slice(), tab: sel[0] }); G.buyMenu(); await settle(); again = !!c.parts[el] && S.money === m1; G.closeMenu(); G.fit(el, null); await settle(); }
      res.push({ el, on, paid, price, d, off, back, again });
    }
    return { car: S.car, same, res };
  }, ELS);
  console.log(JSON.stringify(A));
  T.check('KAZE RS in the garage, its picture steady', A.car === 'kaze' && A.same === 0, JSON.stringify([A.car, A.same]));
  T.check('each part bought: paid for once, on the car', A.res.every(r => r.on && r.price > 0 && r.paid === r.price && r.again), JSON.stringify(A.res.filter(r => !(r.on && r.price > 0 && r.paid === r.price && r.again))));
  T.check('each part drawn on the car', A.res.every(r => r.d > 25), JSON.stringify(A.res.map(r => [r.el, r.d])));
  T.check('SERIJSKO: off again, the car as it was', A.res.every(r => r.off && r.back <= 3), JSON.stringify(A.res.map(r => [r.el, r.back])));
  }
  if (ONLY !== 'garaza') {
  const race = async (deli) => {
    await page.evaluate((d) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: false, money: 0, races: 0, wins: 0, cars: ['kaze'], upg: {}, garage: { car: 'kaze', cars: { kaze: { deli: d, color: 2, stripe: true, cond: {}, have: {}, num: 42 } } } })), deli);
    await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
    await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'kaze'); }); await startTrack(page, 'jezero');
    return page.evaluate(() => { const P = window.__game.race.player, v = Render.viewOf(P); return { id: P.m.id, deli: P.deli, layer: !!v.oldDeli, wr: v.wr.length, wf: v.wf.length }; });
  };
  const r1 = await race({ platisca: 6, krilo: 6, nalepke: 6 }), r0 = await race({});
  T.check('the race: the parts on the player\'s KAZE RS, its four wheels meshes of their own', r1.id === 'kaze' && r1.deli && r1.deli.platisca === 6 && r1.layer && r1.wr === 2 && r1.wf === 2, JSON.stringify(r1));
  T.check('the race: without parts as ever, no layer, the rear wheels in the body', r0.id === 'kaze' && !r0.layer && r0.wr === 0, JSON.stringify(r0));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
