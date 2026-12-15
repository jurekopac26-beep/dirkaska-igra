// usage: node sw-check.js [base url] [site folder, default $TMPDIR/testna-stran/site, as built by objavi.sh]
// the service worker's first-visit save on the test copy: complete (the page's own key is stored only after every linked file was fetched)?
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = (process.argv[2] || 'https://physics-test-v1.rra-test.workers.dev').replace(/\/+$/, '');
const SITE = require('path').resolve(process.argv[3] || require('path').join(process.env.TMPDIR || '/tmp', 'testna-stran', 'site'));
// the expected set, by the worker's own rule (sw.js: linked)
const html = fs.readFileSync(SITE + '/index.html', 'utf8');
const EXTRA = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
const want = new Set(EXTRA.map((u) => new URL(u, BASE + '/').href));
for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi))
  if (!/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(m[1])) want.add(new URL(m[1], BASE + '/').href);
const css = [...want].filter((u) => /\.css(\?|$)/.test(u));
for (const c of css) {
  const p = new URL(c).pathname.slice(1); const t = fs.readFileSync(SITE + '/' + p, 'utf8');
  for (const m of t.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) { if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(m[1])) continue; want.add(new URL(m[1], c).href); }
}
(async () => {
  const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const t0 = Date.now();
  await page.goto(BASE + '/', { timeout: 180000 });
  await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  let st = null;
  for (let k = 0; k < 150; k++) {
    st = await page.evaluate(async (pageKey) => {
      const ks = await caches.keys(); const out = { ks, n: 0, hasPage: false, ctl: !!navigator.serviceWorker.controller, urls: [] };
      for (const k of ks) { const c = await caches.open(k); const reqs = await c.keys(); if (/pictures/.test(k)) { out.pictures = reqs.length; continue; } out.n = reqs.length; out.urls = reqs.map((r) => r.url); out.hasPage = !!(await c.match(pageKey, { ignoreVary: true })); }
      return out;
    }, BASE + '/');
    if (st.hasPage) break; await page.waitForTimeout(2000);
  }
  const got = new Set(st.urls); const missing = [...want].filter((u) => !got.has(u));
  console.log(JSON.stringify({ base: BASE, waitedS: Math.round((Date.now() - t0) / 1000), expected: want.size + 1, stored: st.n, hasPage: st.hasPage, controls: st.ctl, pictures: st.pictures || 0, missing: missing.length, missingSample: missing.slice(0, 8).map((u) => u.replace(BASE, '')), errors: errs.slice(0, 10) }, null, 1));
  // offline start: the saved game opens with the network cut
  if (st.hasPage) {
    await ctx.setOffline(true); const errs2 = [];
    const p2 = await ctx.newPage(); p2.on('pageerror', (e) => errs2.push('pageerror: ' + e.message));
    let ok = false; try { await p2.goto(BASE + '/', { timeout: 60000 }); await p2.waitForFunction(() => window.__game, null, { timeout: 60000 }); ok = true; } catch (e) { errs2.push(String(e.message).split('\n')[0]); }
    console.log(JSON.stringify({ offlineStart: ok, errors: errs2.slice(0, 5) }));
  }
  await browser.close();
})();
