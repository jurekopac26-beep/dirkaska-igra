import { serve, launch } from './lib.mjs';
const out = process.argv[2] || '/tmp', tag = process.argv[3] || 'po';
const srv = await serve(), browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), page = await ctx.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + e.message));
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => { const S = __garage.S; S.money = 999999; if (S.cars.kolibri) S.cars.kolibri.own = true; __garage.pickCar('kolibri'); });
  const run = () => page.evaluate(async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200); return t; });
  await run();
  const fit = () => page.evaluate(() => { const F = Garage3D._dbg.FIT; return { why: F.why || '', log: F.log.map(q => q.step).join(','), plan: F.log.find(q => q.step === 'plan') }; });
  const buy = async (el, name, key) => { const ok = await page.evaluate(([el, name, key]) => { const sel = __garage.findOpt(el, name); __garage.openMenu({ el, key: key || null, sel }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (!b) return 'no-buy:' + sel; b.click(); return 'ok:' + sel; }, [el, name, key]);
    const t = await run(), f = await fit(); console.log(JSON.stringify({ el, name, ok, t, f, pl: await page.evaluate(() => Garage3D._dbg.FIT.log.find(q => q.step === 'plain')) }).slice(0, 900)); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/${tag}-${el}.png` }); };
  await page.screenshot({ path: `${out}/${tag}-0.png` });
  await buy('krilo', 'GT wing', 'rgl:GT WING'); 
} finally { await browser.close(); srv.close && srv.close(); }
