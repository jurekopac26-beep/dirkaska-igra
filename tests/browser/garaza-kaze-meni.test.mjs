// The menu's car (js/menu-car.js) wears the garage's parts of a KAZE RS, an old loft body: they are a layer over it (Render.oldMountFit,
// docs/deli/kaze.md). The car stock, with parts and stock again: the layer there only with them, the car built anew when they change
// @run with ^js\/(menu-car|render)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('garaza-kaze-meni');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'kaze', carV: 3, color: 0 }, { width: 640, height: 360 });
  const R = await page.evaluate(async () => {
    const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#8fa3b5'; document.body.appendChild(el);
    const fit = Render.oldMountFit, made = []; Render.oldMountFit = (...a) => { const m = fit(...a); made.push(m ? Object.keys(a[0].oldDeli.ids).sort() : null); return m; };
    const go = async (deli) => { const n = made.length, spec = { id: 'kaze', color: 0x2255cc, num: 0, deli }, t = performance.now(); MenuCar.attach(el, spec);
      while (!MenuCar.live(spec) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 50));
      return { live: MenuCar.live(spec), other: MenuCar.live({ ...spec, deli: { krilo: 2 } }), made: made.slice(n) }; };
    const parts = { zarometi: 9, krilo: 13, stresna_zajemalka: 5 };
    const out = [await go(undefined), await go(parts), await go({ ...parts }), await go({ krilo: 1 }), await go(undefined)];
    Render.oldMountFit = fit; MenuCar.detach(); el.remove(); return out;
  });
  const s = JSON.stringify(R), [a, b, same, c, d] = R;
  T.check('drawn every time, and not taken for a car with other parts', R.every(q => q.live && !q.other), s);
  T.check('stock: no layer', !a.made.length && !d.made.length, s);
  T.check('the parts bought are on the menu\'s car', b.made.length === 1 && !!b.made[0] && ['krilo', 'stresna_zajemalka', 'zarometi'].every(id => b.made[0].includes(id)), s);
  T.check('the same parts: the car stays, not built again', !same.made.length, s);
  T.check('another part: built anew with that one', c.made.length === 1 && !!c.made[0] && c.made[0].join() === 'krilo', s);
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
