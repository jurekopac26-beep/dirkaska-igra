// scratch: node render.mjs <variant: zdaj|a|b|c> [subjects: map,club,truck] — pictures at 1920×1080 ×2 and per-frame draw counts
import { serve, launch, openGame } from '/home/user/dirkaska-igra/tests/browser/lib.mjs';
const [vz, subj = 'map,club,truck'] = process.argv.slice(2);
const OUT = './';
const srv = await serve(), browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
const res = {};
try {
  const q = vz && vz !== 'zdaj' ? '?videz=' + vz : '';
  for (const s of subj.split(',')) {
  const { page, errors, context } = await openGame(browser, srv.base + '/index.html' + q, { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 1920, height: 1080 }, { menu: true, context: { deviceScaleFactor: 2 } });
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 }); };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  await reload(save);
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } };
  await reload(save);
    const r = await page.evaluate(async (s) => {
      if (!window.__vzC) {   // count every draw of the atlas renderer (shadow pass included), per render() call
        const C = window.__vzC = { last: null }, O = THREE.WebGLRenderer;
        THREE.WebGLRenderer = function (o) {
          const r = new O(o), rbd = r.renderBufferDirect, rn = r.render;
          r.renderBufferDirect = function (cam, sc, g, m, ob) { const c = C.cur; if (c) { const n = g.attributes.position.count; c.draws++; c.verts += n * (ob.isInstancedMesh ? ob.count : 1); if (!c.set.has(g.uuid)) { c.set.add(g.uuid); c.geo += n; } } return rbd.apply(this, arguments); };
          r.render = function () { C.cur = { draws: 0, verts: 0, geo: 0, set: new Set() }; const v = rn.apply(this, arguments); C.last = { draws: C.cur.draws, verts: C.cur.verts, geo: C.cur.geo, calls: this.info.render.calls }; C.cur = null; return v; };
          return r;
        };
        THREE.WebGLRenderer.prototype = O.prototype;
      }
      const wait = async () => { const t = performance.now(); while (performance.now() - t < 30000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) { await new Promise(q => setTimeout(q, 500)); return MenuAtlas._R(); } await new Promise(q => setTimeout(q, 100)); } return MenuAtlas._R(); };
      if (!window.MenuAtlas || !MenuAtlas.isOpen()) {
        const v = window.__game.kariera(), h = document.getElementById('menu-host'), root = h.shadowRoot.getElementById('mn');
        MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
      }
      let R = await wait();
      if (s !== 'map') { await MenuAtlas.blizu(s); await new Promise(q => setTimeout(q, 600)); R = await wait(); }
      else if (R.near) { MenuAtlas.back && MenuAtlas.back(); await new Promise(q => setTimeout(q, 600)); R = await wait(); }
      const o = MenuAtlas.root().querySelector('.km-okno'), L = MenuAtlas.root().querySelector('.atl-over');
      return { calls: R.calls, worldVerts: R.verts, worldGeo: R.geo, near: R.near, frame: window.__vzC.last, okno: !!o, list: !!(L && L.offsetParent), cls: MenuAtlas.root().className };
    }, s);
    await page.screenshot({ path: OUT + (vz || 'zdaj') + '-' + s + '.png' });
    res[s] = { ...r, errors: errors.slice(0, 3) };
    await page.close();
  }
  console.log(JSON.stringify({ vz, res }));
} finally { await browser.close(); await srv.close(); }
