// Pictures of the garage's wind tunnel (W1, soft white smoke) on different cars: the same camera and time, 1600 x 900, and each one's numbers.
//   node tools/slike-vetrovnik.mjs <out folder> [car,car:aero level,...]      (PNG)
import path from 'node:path';
import { serve, launch } from '../tests/browser/lib.mjs';
const [out = '.', cars = 'pico,lm,formula,truck,kaze:3,gozdar,superkombi,cisterna'] = process.argv.slice(2);
const srv = await serve(), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; });
  // (only the 3D view, over the whole window)
  await page.addStyleTag({ content: '#g-app, #g-stage, #g-gl { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; transform: none !important; } #g-app > :not(#g-stage), #g-stage > :not(#g-gl), #g-stage::before, #g-stage::after { display: none !important; }' });
  await page.evaluate(async () => { window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 500)); (Garage3D.shift || Garage3D._dbg.shift)(0); __garage.advance(0.5); });
  for (const c of cars.split(',')) { const [id, aero] = c.split(':');
    const r = await page.evaluate(([id, aero]) => { const D = Garage3D._dbg, M = Core.MODELS.find(m => m.id === id), st = () => Object.assign({}, D.stats); D.windLook(null);
      Garage3D.show({ M, color: 0x3a78c8, stripe: true, upg: { motor: 0, gume: 0, zavore: 0, aero: +aero || 0 }, cond: { clean: 1, body: 1, engine: 1 } }); for (let i = 0; i < 20; i++) __garage.advance(0.05);
      const base = st(), o = D.windLook(2.4); D.rig.dist *= 0.85; __garage.advance(0.04); return Object.assign(o, { base, stats: st() }); }, [id, aero]);
    await page.screenshot({ path: path.join(out, id + '.png') }); console.log(id, JSON.stringify(r));
  }
  if (errors.length) { console.log('ERRORS', errors.slice(0, 5)); process.exitCode = 1; }
} finally { await browser.close(); await srv.close(); }
