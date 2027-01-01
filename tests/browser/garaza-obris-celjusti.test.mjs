// The brake calipers tapped on every car of the garage (K278, 25. 12. 2026: on SAMUM 4x4, VIHAR V8, KAZE RS, BURJA R7 and STRELA EV their menu
// opened with no outline): blue round the whole rear wheel they sit in and nothing blue inside it, also on the five cars whose rear wheels were
// drawn in the car's body until 28. 12. 2026 (since then every wheel in the garage is its own, so that a changed rim shows on it). The wheel's place comes from the car's own wheel put on the screen with the camera, the blue from the page's picture.
//   node tests/browser/garaza-obris-celjusti.test.mjs
// Since 29. 12. (js/garage-klik.js) what sits in a wheel opens the choices of the wheel and the car turns to the player, the calipers' own are one name
// further in the same menu: measured there, when the car has turned, against the same view without the outline
// @run with ^js\/garage-klik\.js$
// @run 400 s
// @run with ^js\/(garage|garage3d|garage-odpiranje|deli\/stara)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-obris-celjusti'), srv = await serve(), J = JSON.stringify, N = 2, ONLY = process.argv.slice(2);   // (N: browsers side by side, every N-th car in each; ONLY: the cars named on the command line)
// (the cars ids, one after the other in one page; the wheel's circle on its outer side put on the screen. r: a blue pixel's distance from the wheel's middle, 1 its rim)
async function calipers(k) {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(), errors = [], cars = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'muscle', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const order = await page.evaluate(() => { __garage.hold = true; // (the time between two pictures goes by undrawn: 64 cars, a drawn step is a third of a second here)
    window.__adv = async n => { const R = Garage3D.renderer, f = R.render; R.render = () => {}; try { for (let i = 0; i < n; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); } } finally { R.render = f; } }; return [...__garage.ORDER]; }).then(L => ONLY.length ? ONLY : L);
  const shot = async () => { await page.evaluate(() => Garage3D.frame(0)); return (await page.screenshot({ timeout: 180000 })).toString('base64'); };
  for (const id of order.filter((_, i) => i % N === k)) {
    const tap = await page.evaluate(async (id) => { __garage.pickCar(id); for (let i = 0; i < 160 && !(Garage3D.cur && Garage3D.cur.M.id === id && !Garage3D.busy); i++) await __adv(1); await __adv(8);
      const L = []; for (let y = 200; y < 640; y += 4) for (let x = 4; x < 410; x += 4) { const q = __garage.G.pick(x, y); if (q && q.key === 'car:el' && q.el === 'celjusti') L.push([x, y]); } return { id: Garage3D.cur.M.id, at: L[L.length >> 1] || null }; }, id);
    if (!tap.at) { cars.push({ id, now: tap.id, at: null }); continue; }
    const st0 = await page.evaluate(async ([x, y]) => { __garage.onTap(x, y); await __adv(1); return { el: GarageKlik.M.st.el, dim: Garage3D.tapState.dim }; }, tap.at);
    await page.click('#g-klik [data-a="meni"]'); const ime = page.locator('#g-klik [data-a="del:celjusti"]'); if (await ime.count()) await ime.click();
    // (with the menu open the outline only shows the place for 1.3 s; with the menu closed, the same part chosen, it stays for the picture)
    await page.evaluate(async () => { const e = GarageKlik.M.st.el; GarageKlik.back(); GarageKlik.open(e); await __adv(4); for (let i = 0; i < 40 && (Garage3D.moving || Garage3D.busy); i++) await __adv(1); }); const b = await shot();
    const st = await page.evaluate(() => ({ el: GarageKlik.M.st.el, dim: Garage3D.tapState.dim })); await page.evaluate(() => Garage3D.markOff()); const a = await shot();
    cars.push({ id, now: tap.id, at: tap.at, tap: st0.el, lit: st0.dim, menu: st.el, dim: st.dim, ...await page.evaluate(async ([a, b]) => {
      const px = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
      const A = await px(a), B = await px(b), W = B.width, isB = (D, i) => Math.abs(D[i] - 46) < 14 && Math.abs(D[i + 1] - 161) < 14 && Math.abs(D[i + 2] - 247) < 14, blue = [];
      for (let y = 230; y < 640; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (isB(B.data, i) && !isB(A.data, i)) blue.push([x, y]); }
      const cv = Garage3D.cur, cam = Garage3D.camera, mx = (cv.kit.wfx + cv.kit.wrx) / 2; cv.v.grp.updateMatrixWorld(true);
      const scr = (x, y, z) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(cv.v.grp.matrixWorld).project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
      // (the rear wheel on the side seen: the one whose outer face looks at the camera most)
      const face = w => { const c = new THREE.Vector3(w.x, w.y, w.z + w.sd * w.side).applyMatrix4(cv.v.grp.matrixWorld), o = new THREE.Vector3(w.x, w.y, w.z + w.sd * (w.side + 1)).applyMatrix4(cv.v.grp.matrixWorld).sub(c); return o.normalize().dot(cam.position.clone().sub(c).normalize()); };
      const w = cv.wheels.filter(w => w.x < mx).sort((a, b) => face(b) - face(a))[0], zo = w.z + w.sd * w.side;
      const c = scr(w.x, w.y, zo), u = scr(w.x + w.r, w.y, zo).map((v, i) => v - c[i]), v = scr(w.x, w.y + w.r, zo).map((q, i) => q - c[i]), det = u[0] * v[1] - u[1] * v[0];
      // (the car's side before the wheel: a ray meets the body, not one of a wheel's own triangles in it, nearer than the tyre's outer side)
      const rc = new THREE.Raycaster(), g = cv.v.body, hid = (x, y) => { rc.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); const h = rc.intersectObject(g, false)[0]; if (!h) return false;
        const q = cv.v.grp.worldToLocal(h.point.clone()); return !(w.wr && h.face.a >= w.wr.a && h.face.a < w.wr.b) && (q.z - zo) * w.sd > -0.005; };
      const P = blue.map(([x, y]) => { const X = x - c[0], Y = y - c[1], s = (X * v[1] - Y * v[0]) / det, t = (u[0] * Y - u[1] * X) / det; return [Math.hypot(s, t), (Math.atan2(t, s) * 180 / Math.PI + 360) % 360, x, y]; });
      const rim = P.filter(p => p[0] > 0.8 && p[0] < 1.5), miss = []; let seen = 0;
      // (a wide tyre is seen from its side too, its far edge up to 2.6. Every 15 degrees of the tyre that a ray from the screen meets: a wheel cut by the screen's edge or the car's side only where it is seen)
      for (let d = 0; d < 360; d += 15) { const s = 0.9 * Math.cos(d * Math.PI / 180), t = 0.9 * Math.sin(d * Math.PI / 180), x = c[0] + s * u[0] + t * v[0], y = c[1] + s * u[1] + t * v[1];
        const k = x > 6 && x < innerWidth - 6 && y > 234 && y < 636 && (__garage.G.pick(x, y) || {}).key === 'car:wheel' && !hid(x, y); if (!k) continue; seen++; if (!P.some(p => p[0] > 0.8 && p[0] < 2.6 && Math.min(Math.abs(p[1] - d), 360 - Math.abs(p[1] - d)) <= 12)) miss.push(d); }
      return { body: !w.obj, face: +face(w).toFixed(2), n: blue.length, rim: rim.length, seen, miss, inside: P.filter(p => p[0] < 0.55 && ![-8, 0, 8].some(d => hid(p[2], p[3] + d))).length }; }, [a, b]) });
    await page.evaluate(async () => { GarageKlik.back(); await __adv(3); });
  }
  await browser.close(); return { order, cars, errors };
}
try {
  const P = await Promise.all(Array.from({ length: N }, (_, k) => calipers(k))), cars = P.flatMap(p => p.cars), order = P[0].order;
  T.check('every car of the garage looked at', (ONLY.length || order.length > 40) && order.every(id => cars.some(c => c.id === id && c.now === id)), J([order.length, cars.length]));
  // (body: a rear wheel still drawn in the car's body: none may be, on the five that had it so they are all looked at and each has its own)
  if (!ONLY.length) T.check('KAZE RS, BURJA R7, VIHAR V8, STRELA EV and SAMUM 4x4 (once the rear wheels in the body) among them, no car with them in it', ['kaze', 'rally', 'muscle', 'ev', 'truck'].every(id => cars.some(c => c.id === id && c.body === false)) && cars.every(c => c.at === null || c.body === false), J(cars.filter(c => c.body !== false).map(c => c.id)));
  for (const c of cars) T.check(c.id + ': the caliper tapped: its menu, blue round the whole rear wheel, none inside', c.at !== null && c.menu === 'celjusti' && c.dim && c.seen >= 6 && c.miss.length <= 1 && c.inside <= 12, J(c));
  T.check('a tap on a caliper opens the choices of the wheel, with the outline on', cars.every(c => c.tap === 'platisca' && c.lit), J(cars.filter(c => c.tap !== 'platisca' || !c.lit)).slice(0, 600));
  T.check('no errors on the page', P.every(p => !p.errors.length), J(P.map(p => p.errors)).slice(0, 600));
} finally { srv.close(); }
T.done();
