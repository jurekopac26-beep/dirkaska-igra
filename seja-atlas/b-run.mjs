// scratch (k11, B): the CLUB close view with the progressive picture (worktree's js/kariera-atlas-blizu.js); runs: a list of {n, ao, shot, clean}
import fs from 'node:fs';
import { serve, launch, openGame } from '/home/user/dirkaska-igra/tests/browser/lib.mjs';
const OUT = './';
const RUNS = JSON.parse(process.argv[2] || '[{"n":6,"ao":false,"shot":"b/probe.png","clean":false}]'), PROBE = process.argv.includes('--probe'), APNG = process.argv.includes('--a');
const srv = await serve(), browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 1920, height: 1080 }, { menu: true, context: { deviceScaleFactor: 2 } });
  page.on('console', (m) => { const t = m.text(); if (/error|warn|THREE/i.test(t)) console.log('[page]', t.slice(0, 400)); });
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 }); };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  await reload(save);
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } };
  await reload(save);
  const first = RUNS[0];
  const info = await page.evaluate(async (first) => {
    const O = THREE.WebGLRenderer;
    THREE.WebGLRenderer = function (o) { const r = new O(o), rn = r.render; window.__AR = r; window.__CALLS = []; r.render = function (s, c) { const t = performance.now(); const x = rn.apply(this, arguments); window.__CALLS.push([this.info.render.calls, this.getRenderTarget() ? 1 : 0, performance.now() - t]); if (window.__CALLS.length > 400) window.__CALLS.shift(); return x; }; return r; };
    THREE.WebGLRenderer.prototype = O.prototype;
    const wait = async () => { const t = performance.now(); while (performance.now() - t < 30000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) { await new Promise(q => setTimeout(q, 500)); return MenuAtlas._R(); } await new Promise(q => setTimeout(q, 100)); } return MenuAtlas._R(); };
    const v = window.__game.kariera(), h = document.getElementById('menu-host'), root = h.shadowRoot.getElementById('mn');
    MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    await wait();
    await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'js/kariera-atlas-blizu.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    const ob = AtlasBlizu.build;
    AtlasBlizu.build = function (T3, id) { const n = ob(T3, id); if (n && n.opt) { n.opt.n = first.n; n.opt.ao = first.ao; const od = n.draw; n.draw = function (r, W, H, box) { window.__DA = [r, W, H, box]; if (n.frames() === 0) window.__T0 = performance.now(); const more = od.apply(this, arguments); if (!more && !window.__T1) window.__T1 = performance.now(); return more; }; window.__NB = n; } return n; };
    window.__T0 = window.__T1 = 0;
    await MenuAtlas.blizu('club');
    const t = performance.now(); while (performance.now() - t < 900000) { if (window.__NB && window.__NB.frames() >= first.n && window.__T1) break; await new Promise(q => setTimeout(q, 200)); }
    await new Promise(q => setTimeout(q, 400));
    const host = document.getElementById('menu-host').shadowRoot, atl = host.querySelector('.atl');
    const tree = (el, d) => d > 3 ? '' : Array.from(el.children).map(c => '  '.repeat(d) + c.tagName.toLowerCase() + '.' + String(c.className).replace(/ /g, '.') + ' ' + (c.textContent || '').trim().slice(0, 30).replace(/\s+/g, ' ') + '\n' + tree(c, d + 1)).join('');
    return { frames: __NB.frames(), ms: __T1 - __T0, calls: __CALLS.slice(0, 12), tree: atl ? tree(atl.parentElement, 0).slice(0, 3000) : 'no .atl', gl: __AR.capabilities.isWebGL2 };
  }, first);
  console.log(JSON.stringify({ frames: info.frames, ms: Math.round(info.ms), perFrame: Math.round(info.ms / info.frames), calls: info.calls, gl: info.gl }));
  if (PROBE) console.log(info.tree);
  const clean = async (on) => page.evaluate((on) => {   // (the title, the head, the list's text hidden; the overlays stay)
    const host = document.getElementById('menu-host').shadowRoot; let st = host.getElementById('k11-clean');
    if (!st) { st = document.createElement('style'); st.id = 'k11-clean'; host.appendChild(st); }
    st.textContent = on ? '.atl-over > *, .atl-head, .atl-title, .dl-head, .dl-top, .km-top { visibility: hidden !important; }' : '';
  }, on);
  const runOne = async (rn) => {
    const res = await page.evaluate(async (rn) => {
      const n = window.__NB; n.opt.n = rn.n; n.opt.ao = rn.ao; window.__T1 = 0;
      const t0 = performance.now(); let k = 0;
      while (await new Promise(q => requestAnimationFrame(() => q(n.draw.apply(n, window.__DA))))) k++;
      return { frames: n.frames(), ms: performance.now() - t0 };
    }, rn);
    return res;
  };
  for (let i = 0; i < RUNS.length; i++) {
    const rn = RUNS[i];
    if (i > 0) { const res = await runOne(rn); console.log(JSON.stringify({ run: rn, ...res })); }
    await clean(!!rn.clean); await page.waitForTimeout(300);
    if (rn.shot) await page.screenshot({ path: OUT + rn.shot });
  }
  if (APNG) {   // A in the page: the canvas cleared, the Cycles picture as its background over the page's olive
    await page.evaluate(async () => {
      const n = window.__NB, r = window.__AR; n.draw = function (r) { r.setRenderTarget(null); r.setClearColor(0x000000, 0); r.clear(); return false; };
      await new Promise(q => requestAnimationFrame(() => { n.draw(r); q(); }));
      const cv = r.domElement; cv.style.background = 'url(/k11-a-canvas.png) 0 0 / 100% 100% no-repeat, linear-gradient(160deg, #94a385, #788862 55%, #637b53)';
      await new Promise(q => { const im = new Image(); im.onload = q; im.onerror = q; im.src = '/k11-a-canvas.png'; });
    });
    await clean(true); await page.waitForTimeout(800);
    await page.screenshot({ path: OUT + 'a-club.png' });
    await clean(false); await page.waitForTimeout(300);
    await page.screenshot({ path: OUT + 'a-club-ui.png' });
  }
  console.log('errors', JSON.stringify(errors.slice(0, 5)));
} finally { await browser.close(); await srv.close(); }
