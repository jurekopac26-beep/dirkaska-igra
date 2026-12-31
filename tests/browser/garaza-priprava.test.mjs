// The garage in the game's page (garaza.html?vgrajena=1), hidden again (K1834): the other cars' bodies it makes beforehand (js/garage3d.js
// OGR, K1819) wait, nothing of them is built in the menu or in a race; the garage shown again goes on with them, to the last one, and a car picked then is the right one.
//   node tests/browser/garaza-priprava.test.mjs
//  A test holds the clock while the car tapped is half built beforehand: the swap is made all the same (#2480, garaza-locljivost).
// @run 120 s
// @run with ^js\/(garage|garage3d)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-priprava');
const srv = await serve();
const browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 412, height: 915 } })).newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // (the game's side of it only, as js/game.js garPre gives it; the drawing itself is not looked at: emptied, the test is quick)
  await page.route('**/host.html', r => r.fulfill({ contentType: 'text/html', body: '<script>may=true;ready=0;shut=0;__garageMay=()=>may;__garageHeavy=()=>true;__garageNow=()=>({car:"kolibri"});__garageLoaded=()=>{};__garageReady=()=>{ready=1};__garageClose=()=>{shut++}</script><iframe src="garaza.html?vgrajena=1" style="width:400px;height:900px;border:0"></iframe>' }));
  await page.addInitScript(() => { const p = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) p[k] = () => {}; });
  await page.goto(srv.base + '/host.html');
  await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
  const r = await page.evaluate(async () => {
    const w = frames[0], G = w.eval('Garage3D'), z = (ms) => new Promise(q => setTimeout(q, ms)), till = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await z(5); return f(); };
    w.__garageEmbed.open({ car: 'kolibri' }); const all = G.warmLeft; await till(() => G.warmLeft < all - 1, 30000);
    w.__garageEmbed.back(); await till(() => shut, 5000); may = false; const a = G.warmLeft; await z(2500); const b = G.warmLeft;
    may = true; w.__garageEmbed.open({ car: 'kolibri' }); const done = await till(() => !G.warmLeft, 60000);
    w.__garage.pickCar('formula'); await till(() => G.cur && G.cur.M.id === 'formula', 20000);
    return { all, shut, a, b, done, car: G.cur.M.id };
  });
  T.check('the garage open: the other cars\' bodies are made beforehand', r.all > 20 && r.a < r.all, JSON.stringify(r));
  // (the list left gets no shorter; the garage's page may still ask for it anew once, then it is whole again)
  T.check('hidden: none of them is made (the menu and the race have the time)', r.shut === 1 && r.a > 0 && r.b >= r.a, JSON.stringify(r));
  T.check('shown again: it goes on to the last one; a car picked is the car shown', r.done && r.car === 'formula', JSON.stringify(r));
  // (the clock held by a test while the car tapped is half built beforehand: nobody steps that work any more, so it is finished at once, as all work then is; before, the swap never ended)
  const h = await page.evaluate(async () => {
    const w = frames[0], G = w.eval('Garage3D'), t0 = performance.now(), z = (ms) => new Promise(q => setTimeout(q, ms)); w.__garageEmbed.open({ car: 'kolibri' });
    while (!G.aheadState.now && performance.now() - t0 < 30000) await z(0);
    const now = G.aheadState.now, from = G.cur; w.__garage.hold = true; w.__garage.pickCar(now); let n = 0;
    for (; n < 200 && (G.cur === from || G.swapping); n++) { for (let i = 0; i < 20; i++) await null; G.frame(1 / 30); }
    return { now, n, car: G.cur.M.id };
  });
  T.check('the clock held while the car tapped is half built: the swap is made', !!h.now && h.car === h.now && h.n < 200, JSON.stringify(h));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
