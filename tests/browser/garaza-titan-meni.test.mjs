// The menu's car (js/menu-car.js) wears the garage's parts of a TITAN and of the three that have its tractor (docs/deli/titan.md): they are in
// the body itself (K.deli). The car stock, with parts and stock again: built anew only when they change. And every option of the doors
// shows: the window net and the light glass are in the door's own glass (mounts.vrata.win), so none is the stock door
// @run with ^js\/(menu-car|render)\.js$|^js\/cars\/(titan|cisterna|avtovoz|vetrnica)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('garaza-titan-meni');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'kaze', carV: 3, color: 0 }, { width: 640, height: 360 });
  for (const id of ['titan', 'cisterna', 'avtovoz', 'vetrnica']) {
    const R = await page.evaluate(async (id) => {
      const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#8fa3b5'; document.body.appendChild(el);
      const sum = (v) => { const p = v.body.geometry.attributes.position.array, c = v.body.geometry.attributes.color; let h = p.length; for (let i = 0; i < p.length; i++) h = (h * 31 + Math.round(p[i] * 1000)) | 0; if (c) for (let i = 0; i < c.array.length; i++) h = (h * 31 + Math.round(c.array[i] * 1000)) | 0; return h; };
      const car = Render.garageCar, made = []; Render.garageCar = (...a) => { const v = car(...a); made.push({ id: a[0].id, deli: a[4] || null, sum: sum(v) }); return v; };
      const go = async (deli) => { const n = made.length, spec = { id, color: 0x2255cc, num: 0, deli }, t = performance.now(); MenuCar.attach(el, spec);
        while (!MenuCar.live(spec) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 50));
        return { live: MenuCar.live(spec), other: MenuCar.live({ ...spec, deli: { krilo: 2 } }), made: made.slice(n) }; };
      const parts = { zarometi: 9, krilo: 13, vrata: 14 };
      const out = [await go(undefined), await go(parts), await go({ ...parts }), await go({ krilo: 1 }), await go(undefined)];
      Render.garageCar = car; MenuCar.detach(); el.remove();
      const M = Core.MODELS.find(m => m.id === id), doors = [];
      for (let n = 0; n <= 16; n++) { const v = car(M, 0x2255cc, 0, true, n ? { vrata: n } : undefined); doors.push(sum(v)); Render.garageFree(v); }
      return { out, doors };
    }, id);
    const s = JSON.stringify(R.out), [a, b, same, c, d] = R.out, one = (q) => q.made.length === 1 && q.made[0].id === id;
    T.check(id + ': drawn every time, and not taken for a car with other parts', R.out.every(q => q.live && !q.other), s);
    T.check(id + ': the parts bought are on the menu\'s car', one(a) && one(b) && !!b.made[0].deli && b.made[0].deli.vrata === 14 && b.made[0].sum !== a.made[0].sum, s);
    T.check(id + ': the same parts: the car stays, not built again', !same.made.length, s);
    T.check(id + ': another part: built anew with that one', one(c) && Object.keys(c.made[0].deli).join() === 'krilo' && c.made[0].sum !== b.made[0].sum && c.made[0].sum !== a.made[0].sum, s);
    T.check(id + ': stock again: the car as it was', one(d) && !d.made[0].deli && d.made[0].sum === a.made[0].sum, s);
    // (13 and 14, 15 and 11: the same net and glass on other doors; every one of the 16 its own)
    T.check(id + ': the sixteen doors all differ, from the stock one too', new Set(R.doors).size === 17, R.doors.join(' '));
    // the net is over the door's glass: a door with it has more there than one with the same handle and no net
    const net = await page.evaluate((id) => { const M = Core.MODELS.find(m => m.id === id), W = M.def.mounts.vrata.win, n = [0, 14].map(k => { const v = Render.garageCar(M, 0x2255cc, 0, true, k ? { vrata: k } : undefined), g = v.body.geometry, p = g.attributes.position; let q = 0;
      for (let i = 0; i < p.count; i++) if (p.getX(i) > W[0][0] - 0.02 && p.getX(i) < W[1][0] + 0.02 && p.getY(i) > 1.98 && Math.abs(p.getZ(i)) > 1) q++; Render.garageFree(v); return q; }); return n; }, id);
    T.check(id + ': the window net is drawn over the door\'s glass', net[1] > net[0] + 60, net.join(' '));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
