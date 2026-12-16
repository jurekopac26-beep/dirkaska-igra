// base.mjs <out.png|-> <w> <h> [--js file] [--dump]
import { serve, launch } from '/workspace/kz/tests/browser/lib.mjs';
import fs from 'node:fs';
const a = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(a[0], 'utf8'));
const srv = await serve(), browser = await launch();
try { for (const J of jobs) {
  const ctx = await browser.newContext({ viewport: { width: J.w, height: J.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript((s) => { localStorage.setItem('tdgp-settings', JSON.stringify(s)); }, { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 });
  const ready = () => page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 });
  await page.goto(srv.base + '/index.html'); await ready();
  const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  const reload = async (s) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), s); await page.reload(); await ready(); };
  await reload(save);
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id)); save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } }; await reload(save);
  await page.evaluate(async () => {
    const v = window.__game.kariera(), hh = document.getElementById('menu-host'), root = hh.shadowRoot.getElementById('mn');
    MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    const t = performance.now(); while (performance.now() - t < 20000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) break; await new Promise(q => setTimeout(q, 100)); }
    await new Promise(q => setTimeout(q, 500)); });
  if (J.caps) console.log(await page.evaluate(() => [...document.getElementById('menu-host').shadowRoot.querySelectorAll('[data-cap]')].map(b => b.dataset.cap + '=' + b.textContent.trim().slice(0, 30)).join(' | ')));
  await page.evaluate((id) => { const root = document.getElementById('menu-host').shadowRoot; const b = root.querySelector('[data-cap="' + id + '"]'); b && b.click(); }, J.cap || 'cesta'); await page.waitForTimeout(1500);
  if (J.js) { await page.evaluate(fs.readFileSync(J.js, 'utf8')); await page.waitForTimeout(J.wait || 900); }
  if (J.scroll) { await page.evaluate((y) => { const root = document.getElementById('menu-host').shadowRoot; const ol = root.querySelector('.atl-list ol'), sc = root.querySelector('.atl-list'); const el = [ol, sc].find(e => e.scrollHeight > e.clientHeight + 4) || ol; el.scrollTop = y; }, J.scroll); await page.waitForTimeout(300); }
  if (J.dump) console.log(await page.evaluate(J.dump));
  if (J.out) await page.screenshot({ path: J.out });
  console.log(JSON.stringify({ out: J.out, errors: errors.slice(0, 3) })); await ctx.close();
} } finally { await browser.close(); await srv.close(); }
