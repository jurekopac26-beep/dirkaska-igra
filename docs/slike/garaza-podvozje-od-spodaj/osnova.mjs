// Začasno (samo veja slike/podvozje-od-spodaj-2412): skupni del za slike predlogov, igre ne spreminja.
import { serve, launch } from '../../../tests/browser/lib.mjs';
export async function odpri(car = 'kolibri') {
  const srv = await serve(), b = await launch();
  const p = await (await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto(srv.base + '/garaza.html');
  await p.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); __garage.hold = true; });
  const run = () => p.evaluate(async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200);
    const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
  await run();
  if (car) { await p.evaluate((id) => { if (__garage.S.car !== id) { __garage.pickCar(id); } }, car); await run(); await p.waitForFunction((id) => Garage3D.info && Garage3D.info.car === id && !Garage3D.swapping, car, { timeout: 60000 }); await run(); }
  await p.evaluate(() => { Garage3D.below(true); }); await run();
  return { p, run, konec: async () => { await b.close(); srv.close && srv.close(); } };
}
