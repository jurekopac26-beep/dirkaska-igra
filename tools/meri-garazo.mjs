// The garage's opening timed (Matej 5. 12. 2026, garaza/prednalaganje): the game loaded as on a phone (navigator.webdriver hidden, so
// the game preloads as for a player), the menu shown, then the car tapped after `cakaj` ms; from the tap to the garage shown (the frame
// visible, its scene on the car, Odpiram garažo gone). Also: the menu's own start (to window.__game and the menu drawn) and what the
// frame spent on its way (its scripts, Garage3D's build, the first picture).
//   node tools/meri-garazo.mjs [cakaj ms ...]      (default: 1500 and 12000)
//   MEM=2 node tools/meri-garazo.mjs              (navigator.deviceMemory as on a weak phone)
import { serve, launch } from '../tests/browser/lib.mjs';
const waits = process.argv.slice(2).map(Number).filter(n => n >= 0); if (!waits.length) waits.push(1500, 12000);
const mem = process.env.MEM ? +process.env.MEM : 8;
const srv = await serve(), browser = await launch();
try {
  for (const cakaj of waits) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript((mem) => {
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => mem });
      for (const k of ['tdgp-defaults-v2', 'tdgp-defaults-v3', 'tdgp-defaults-v4', 'tdgp-defaults-v5', 'tdgp-nu1', 'tdgp-noadapt']) localStorage.setItem(k, '1');
      localStorage.setItem('tdgp-settings', JSON.stringify({ sound: 0, comm: 0, track: 'jezero' }));
      localStorage.setItem('tdgp-prvi', '1');
    }, mem);
    const t0 = Date.now();
    await page.goto(srv.base + '/index.html', { timeout: 180000 });
    await page.waitForFunction(() => window.__game && __game.screen && __game.screen !== 'none', null, { timeout: 180000 });
    const menuMs = Date.now() - t0;
    await page.waitForTimeout(cakaj);
    const pre = await page.evaluate(() => { const f = document.getElementById('garaza'); return f ? (f.contentWindow.__garageEmbed ? 'pripravljena' : 'se nalaga') : 'ni začeta'; });
    const ta = Date.now();
    await page.evaluate(() => { window.__tapT = performance.now(); __game.onAction('menu-garage'); });
    const fr = await (await page.waitForSelector('#garaza', { state: 'attached', timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => window.__garageEmbed && __garageEmbed.shown && window.Garage3D && Garage3D.ready && document.getElementById('g-load').classList.contains('done'), null, { timeout: 180000, polling: 16 });
    await page.waitForFunction(() => !document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000, polling: 16 });
    const odprtoMs = Date.now() - ta;
    const fi = await fr.evaluate(() => { const n = performance.getEntriesByType('navigation')[0] || {}, R = performance.getEntriesByType('resource');
      const js = R.filter(r => /\.js(\?|$)/.test(r.name)), tx = R.filter(r => /\.(png|jpe?g|webp|glb|ktx2?)(\?|$)/.test(r.name));
      return { dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), js: js.length, jsKB: Math.round(js.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1024), tex: tx.length, prep: window.__garPrep || null }; });
    const draws = await page.evaluate(() => window.Render && Render.renderer ? Render.renderer.info.render.calls : null).catch(() => null);
    console.log(JSON.stringify({ mem, cakaj, menuMs, pre, odprtoMs, okvir: fi, draws, napake: errors.slice(0, 3) }));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
