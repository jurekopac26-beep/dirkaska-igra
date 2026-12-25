// The prices of the game's four upgrades are the garage's (B488, the user's choice 23. 12. 2026: the garage's prices everywhere; the
// LEV S all four at the top level 14.470, not 92.000). The garage (garaza.html): for each upgrade and level the cheapest parts of its
// shop that give the level, found here by trying every set with the garage's own price and levels (__garage). The game (index.html,
// the career): the prices on the upgrade screen of three cars of three classes (the LEV S, the TITAN, the ŠKORPIJON H), each level
// from stock: the same as the garage's, the same for every car; a level bought: that price taken, the next levels cheaper by it.
//   node tests/browser/cene-nadgradenj.test.mjs
// @run with ^js/(garage-shop|garage|game)\.js$|^js/data/deli\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('cene-nadgradenj');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const CARS = ['levs', 'titan', 'skorpijon'], PARTS = ['motor', 'gume', 'zavore', 'aero'];
  await page.goto(srv.base + '/manifest.webmanifest');
  await page.evaluate((cars) => { localStorage.clear(); const upg = {}; for (const id of cars) upg[id] = { motor: 0, gume: 0, zavore: 0, aero: 0 };
    localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 100000, cars, upg, earned: 0, races: 0, wins: 0 })); }, CARS);

  // 1. the garage: the cheapest parts of each level, by its own price and levels
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const gar = await page.evaluate((PARTS) => {
    const g = __garage, EL = GarageShop.EL, out = { mode: g.S.mode };
    for (const k of PARTS) { const els = Object.keys(EL).filter(el => EL[el].k === k), best = [0, Infinity, Infinity, Infinity];
      const go = (i, parts, cost) => { if (i === els.length) { const lv = g.levels(parts)[k]; for (let n = 1; n <= lv; n++) if (cost < best[n]) best[n] = cost; return; }
        go(i + 1, parts, cost); const el = els[i];
        EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { parts[el] = [t, j]; go(i + 1, parts, cost + g.price(el, t, j)); })); delete parts[el]; };
      go(0, {}, 0); out[k] = best; }
    return out; }, PARTS);
  const sum3 = PARTS.reduce((s, k) => s + gar[k][3], 0);
  T.check('the garage (the career\'s profile): every level of the four upgrades has its cheapest parts, dearer level by level; all four at the top level 14.470',
    gar.mode === 'game' && PARTS.every(k => gar[k][1] > 0 && gar[k][2] > gar[k][1] && gar[k][3] > gar[k][2] && Number.isFinite(gar[k][3])) && sum3 === 14470, JSON.stringify(gar));

  // 2. the game: the upgrade screen of three cars, each level from stock
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 });
  await page.waitForTimeout(500);
  const num = (s) => +String(s).replace(/\D/g, '');
  const screen = (id) => page.evaluate(([id, PARTS]) => { const g = __game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.onAction('to-upg'); const o = { name: document.getElementById('upg-car').textContent };
    for (const k of PARTS) o[k] = [...document.querySelectorAll('#upg-list .upg-seg[data-upg="' + k + '"] button')].map(b => { const p = b.querySelector('.pr'); return p ? p.textContent : ''; });
    g.onAction('upg-done'); return o; }, [id, PARTS]);
  for (const id of CARS) { const s = await screen(id);
    T.check('the game, ' + id + ': the price of every level of the four upgrades is the garage\'s',
      PARTS.every(k => s[k].length === 4 && s[k][0] === '' && [1, 2, 3].every(n => num(s[k][n]) === gar[k][n])), JSON.stringify({ s, gar })); }

  // 3. a level bought in the game: the garage's price taken, the next levels cheaper by it (never paid twice)
  await page.evaluate(() => { const g = __game; g.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); g.onAction('to-upg'); document.querySelector('#upg-list .upg-seg[data-upg="motor"] button[data-lv="1"]').click(); });
  await page.waitForTimeout(150);
  const b = await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); return { money: c.money, lv: c.upg.levs.motor, pr: [...document.querySelectorAll('#upg-list .upg-seg[data-upg="motor"] button')].map(b => { const p = b.querySelector('.pr'); return p ? p.textContent : ''; }) }; });
  T.check('the LEV S\'s engine level 1 bought in the game: the garage\'s price taken, levels 2 and 3 cheaper by it',
    b.lv === 1 && b.money === 100000 - gar.motor[1] && b.pr[1] === '' && num(b.pr[2]) === gar.motor[2] - gar.motor[1] && num(b.pr[3]) === gar.motor[3] - gar.motor[1], JSON.stringify({ b, motor: gar.motor }));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
