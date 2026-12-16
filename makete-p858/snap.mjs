// snap.mjs <out.png> <w> <h> <query> [--novo] [--cap <id>] [--js <file>]
import { serve, launch } from '../tests/browser/lib.mjs';
import fs from 'node:fs';
const a = process.argv.slice(2), [out, w, h, q] = a, opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const srv = await serve(), browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript((s) => { localStorage.setItem('tdgp-settings', JSON.stringify(s)); }, { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 });
  const ready = () => page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 });
  await page.goto(srv.base + '/index.html' + (q && q !== '-' ? '?' + q : '')); await ready();
  const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  const reload = async (s) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), s); await page.reload(); await ready(); };
  await reload(save);
  if (!a.includes('--novo')) { const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id)); save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } }; await reload(save); }
  const r = await page.evaluate(async () => {
    const v = window.__game.kariera(), hh = document.getElementById('menu-host'), root = hh.shadowRoot.getElementById('mn');
    MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    const t = performance.now(); while (performance.now() - t < 20000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) break; await new Promise(q => setTimeout(q, 100)); }
    await new Promise(q => setTimeout(q, 500)); const R = MenuAtlas._R(); return { calls: R.calls, verts: R.verts };
  });
  if (opt('--js')) { await page.evaluate(fs.readFileSync(opt('--js'), 'utf8')); await page.waitForTimeout(700); }
  if (opt('--cap')) { await page.evaluate((id) => { const root = document.getElementById('menu-host').shadowRoot; const b = root.querySelector('[data-cap="' + id + '"]'); b && b.click(); }, opt('--cap')); await page.waitForTimeout(1500); }
  await page.screenshot({ path: out }); const d = await page.evaluate(() => window.__dump); if (d) console.log(d);
  console.log(JSON.stringify({ out, ...r, errors: errors.slice(0, 3) }));
} finally { await browser.close(); await srv.close(); }
