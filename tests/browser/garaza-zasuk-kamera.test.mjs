// @run 120 s
// @run with ^js/garage3d\.js$|^js/garage\.js$|^garaza\.html$
// The garage's camera and the phone turned in the middle of a show (K118): the home view is the screen's (upright: FIRST, lying down:
// WIDE, js/garage3d.js resize). Turned while the camera was on its way home (the way out of the view from below) or while a show left it
// at home (a car's swap), it stayed at the other screen's home. Here: both ways (390 x 844 -> 844 x 390 and back), both shows; the
// camera's end the same as on a page opened on that screen. The animations run on a clock the test steps itself.
//   node tests/browser/garaza-zasuk-kamera.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-zasuk-kamera');
const srv = await serve();
const browser = await launch();
try {
  const errors = [];
  const open = async (w, h) => { const ctx = await browser.newContext({ viewport: { width: w, height: h } }), page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); await page.waitForTimeout(800);
    await page.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); __garage.hold = true; }); await run(page); return page; };
  const run = (page) => page.evaluate(async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200); return t; });
  const st = (page) => page.evaluate(() => { const r = Garage3D._dbg.rig, u = Garage3D._dbg.user; return { busy: !!Garage3D.busy, rig: ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'fov'].map(k => +r[k].toFixed(4)), uy: +u.yaw.toFixed(4), cam: Garage3D.camera.position.toArray().map(v => +v.toFixed(2)), asp: +Garage3D.camera.aspect.toFixed(3) }; });
  const turn = async (page, w, h) => { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400); };
  // (the camera's own slow sway up and down (placeCamera: 0.012 m) is not the view)
  const same = (a, b) => a.rig.every((v, i) => Math.abs(v - b.rig[i]) < 1e-3) && a.uy === 0 && a.cam.every((v, i) => Math.abs(v - b.cam[i]) < 0.05) && Math.abs(a.asp - b.asp) < 0.01;
  for (const [name, a, b] of [['upright -> lying down', [390, 844], [844, 390]], ['lying down -> upright', [844, 390], [390, 844]]]) {
    const ref = await open(...b), want = await st(ref), other = await (async () => { const p = await open(...a), s = await st(p); await p.context().close(); return s; })(); await ref.context().close();
    T.check(name + ': the two screens\' home views differ', !same(other, want), JSON.stringify({ other, want }));
    { // the way out of the view from below (the camera on its way home), turned in its middle
      const p = await open(...a); await p.click('#g-pod'); await run(p); const under = await p.evaluate(() => Garage3D.under); await p.click('#g-pod'); await p.evaluate(() => { __garage.advance(0.7); });
      const mid = await st(p); await turn(p, ...b); await run(p); const end = await st(p);
      T.check(name + ', turned on the camera\'s way home: it ends at this screen\'s home', under && mid.busy && !same(mid, other) && !end.busy && same(end, want), JSON.stringify({ under, mid, end, want }));
      await p.context().close(); }
    { // a car's swap (the camera left at home all the show), turned in its middle
      const p = await open(...a); await p.evaluate(() => { __garage.pickCar(__garage.S.car === 'kaze' ? 'kolibri' : 'kaze'); __garage.advance(0.5); });
      const mid = await st(p); await turn(p, ...b); await run(p); await p.waitForFunction(() => !Garage3D.swapping, null, { timeout: 60000 }); await run(p); const end = await st(p);
      T.check(name + ', turned in a car\'s swap: the camera at this screen\'s home', mid.busy && !end.busy && same(end, want), JSON.stringify({ mid, end, want }));
      await p.context().close(); }
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
