// Pictures of the garage's wind tunnel for the choice W1, W2, W3 (B99): the same car, camera and time, 1600 x 900, and each one's numbers.
//   node tools/slike-vetrovnik.mjs <out folder> [car]      (PNG; docs/slike/vetrovnik/ has them as webp)
import path from 'node:path';
import { serve, launch } from '../tests/browser/lib.mjs';
const [out = '.', car = ''] = process.argv.slice(2);
const srv = await serve(), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(async (car) => { __garage.hold = true; const run = async () => { for (let i = 0; i < 200; i++) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (!Garage3D.busy) break; } };
    if (car && __garage.S.car !== car) __garage.pickCar(car); await run(); }, car);
  // (only the 3D view, over the whole window)
  await page.addStyleTag({ content: '#g-app, #g-stage, #g-gl { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; transform: none !important; } #g-app > :not(#g-stage), #g-stage > :not(#g-gl), #g-stage::before, #g-stage::after { display: none !important; }' });
  await page.evaluate(async () => { window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 500)); (Garage3D.shift || Garage3D._dbg.shift)(0); __garage.advance(0.5); });
  const base = await page.evaluate(() => { Garage3D._dbg.windLook('', 0); Garage3D._dbg.windLook(null); __garage.advance(0.04); return Object.assign({}, Garage3D._dbg.stats); });
  console.log('base', JSON.stringify(base));
  for (const k of ['', 'W1', 'W2', 'W3']) {
    const r = await page.evaluate((k) => { const o = Garage3D._dbg.windLook(k, 2.4); Garage3D._dbg.rig.dist *= 0.78; __garage.advance(0.04); return Object.assign(o, { stats: Object.assign({}, Garage3D._dbg.stats) }); }, k);
    await page.screenshot({ path: path.join(out, (k || 'zdaj') + '.png') }); console.log(k || 'zdaj', JSON.stringify(r));
  }
  if (errors.length) { console.log('ERRORS', errors.slice(0, 5)); process.exitCode = 1; }
} finally { await browser.close(); await srv.close(); }
