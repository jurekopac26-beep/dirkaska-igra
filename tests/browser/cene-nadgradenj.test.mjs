// The prices of the game's four upgrades are the garage's (B488, the user's choice 23. 12. 2026: the garage's prices everywhere; the
// LEV S all four at the top level 14.470, not 92.000), dearer on a dear car (B665, 24. 12. 2026: x1 up to a car of 50.000, x3 the dearest). The garage (garaza.html): for each upgrade and level the cheapest parts of its
// shop that give the level, found here by trying every set with the garage's own price and levels (__garage), for each of three cars. The game (index.html,
// the career): the prices on the upgrade screen of three cars of three classes (the LEV S, the TITAN, the ŠKORPIJON H), each level
// from stock: the same as the garage's; a level bought: that price taken, the next levels cheaper by it. The garage again: every level
// bought in the game, one after another with the garage opened in between: the parts the car gets are never worth more than was paid,
// the levels the game's; a car with a level's old parts (dearer than was paid, saved before B665) keeps them.
// The four small parts (B859: battery, springs, dampers, anti-roll bars) in the garage's menu for the three cars: the tile, the button and the coins
// taken the same price; a car saved with such parts keeps them, the coins as they were.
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
  // (the sets by the numbers of the garage's own levels: each element's cheapest option of every number, the rest cannot be in the cheapest set)
  const gars = await page.evaluate(([PARTS, CARS]) => {
    const g = __garage, EL = GarageShop.EL, res = { mode: g.S.mode };
    for (const id of CARS) { const out = res[id] = {};
      for (const k of PARTS) { const els = Object.keys(EL).filter(el => EL[el].k === k), best = [0, Infinity, Infinity, Infinity];
        const L = els.map(el => { const m = new Map(); EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { const key = k === 'gume' ? t : o[3], p = g.price(el, t, j, id), w = m.get(key); if (!w || p < w[2]) m.set(key, [t, j, p]); })); return [...m.values()]; });
        const go = (i, parts, cost) => { if (cost >= best[3]) return; if (i === els.length) { const lv = g.levels(parts)[k]; for (let n = 1; n <= lv; n++) if (cost < best[n]) best[n] = cost; return; }
          go(i + 1, parts, cost); for (const [t, j, p] of L[i]) { parts[els[i]] = [t, j]; go(i + 1, parts, cost + p); } delete parts[els[i]]; };
        go(0, {}, 0); out[k] = best; } }
    return res; }, [PARTS, CARS]);
  const gar = gars.levs, sum3 = (id) => PARTS.reduce((s, k) => s + gars[id][k][3], 0);
  T.check('the garage (the career\'s profile): every level of the four upgrades has its cheapest parts, dearer level by level; all four at the top level 25.400 on the LEV S, 52.850 on the TITAN, 76.250 on the ŠKORPIJON H',
    gars.mode === 'game' && CARS.every(id => PARTS.every(k => { const q = gars[id][k]; return q[1] > 0 && q[2] > q[1] && q[3] > q[2] && Number.isFinite(q[3]); })) && CARS.map(sum3).join() === '25400,52850,76250', JSON.stringify(gars));

  // 2. the game: the upgrade screen of three cars, each level from stock (the career's car screen, champ-car: a Single race's upgrades are free)
  await page.goto(srv.base + '/index.html');
  await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 });
  await page.waitForTimeout(500);
  const num = (s) => +String(s).replace(/\D/g, '');
  const screen = (id) => page.evaluate(([id, PARTS]) => { const g = __game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.onAction('champ-car'); g.onAction('to-upg'); const o = { name: document.getElementById('upg-car').textContent };
    for (const k of PARTS) o[k] = [...document.querySelectorAll('#upg-list .upg-seg[data-upg="' + k + '"] button')].map(b => { const p = b.querySelector('.pr'); return p ? p.textContent : ''; });
    g.onAction('upg-done'); return o; }, [id, PARTS]);
  for (const id of CARS) { const s = await screen(id);
    T.check('the game, ' + id + ': the price of every level of the four upgrades is the garage\'s',
      PARTS.every(k => s[k].length === 4 && s[k][0] === '' && [1, 2, 3].every(n => num(s[k][n]) === gars[id][k][n])), JSON.stringify({ s, gar: gars[id] })); }

  // 3. a level bought in the game: the garage's price taken, the next levels cheaper by it (never paid twice)
  await page.evaluate(() => { const g = __game; g.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); g.onAction('champ-car'); g.onAction('to-upg'); document.querySelector('#upg-list .upg-seg[data-upg="motor"] button[data-lv="1"]').click(); });
  await page.waitForTimeout(150);
  const b = await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); return { money: c.money, lv: c.upg.levs.motor, pr: [...document.querySelectorAll('#upg-list .upg-seg[data-upg="motor"] button')].map(b => { const p = b.querySelector('.pr'); return p ? p.textContent : ''; }) }; });
  T.check('the LEV S\'s engine level 1 bought in the game: the garage\'s price taken, levels 2 and 3 cheaper by it',
    b.lv === 1 && b.money === 100000 - gar.motor[1] && b.pr[1] === '' && num(b.pr[2]) === gar.motor[2] - gar.motor[1] && num(b.pr[3]) === gar.motor[3] - gar.motor[1], JSON.stringify({ b, motor: gar.motor }));

  // 4. every level bought in the game (as its screen does: the price taken, the level set), the garage opened after each: the parts it fits
  const garage = async () => { await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); };
  const career = (upg, cars) => page.evaluate(([upg, cars]) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 100000, cars: Object.keys(upg), upg, earned: 0, races: 0, wins: 0, garage: { car: 'levs', cars } })), [upg, cars]);
  const own = (id) => page.evaluate((id) => { const g = __garage, c = g.S.cars[id]; let worth = 0; for (const el in c.have) for (const n of c.have[el]) worth += g.price(el, (n - 1) >> 2, (n - 1) & 3, id); return { worth, lv: g.levels(c.parts), parts: c.parts, have: c.have }; }, id);
  const steps = [];
  for (const n of [1, 2, 3]) {   // (each step from the car as the garage kept it at the one before)
    const prev = steps.length ? steps[steps.length - 1].deli : {}; const L = { motor: n, gume: n, zavore: n, aero: n };
    await career({ levs: L, skorpijon: L }, prev); await garage();
    const q = { n, levs: await own('levs'), skorpijon: await own('skorpijon') };
    q.deli = await page.evaluate(() => { const o = {}; for (const id of ['levs', 'skorpijon']) { const c = __garage.S.cars[id], d = {}; for (const el in c.parts) d[el] = c.parts[el][0] * 4 + c.parts[el][1] + 1; o[id] = { deli: d, have: c.have }; } return o; });
    steps.push(q);
  }
  T.check('level 1, 2, 3 of all four bought in the game, the garage opened after each: the car has the levels and all its parts together are worth no more than was paid (LEV S, ŠKORPIJON H)',
    steps.every(q => ['levs', 'skorpijon'].every(id => q[id].worth > 0 && q[id].worth <= PARTS.reduce((s, k) => s + gars[id][k][q.n], 0) && PARTS.every(k => q[id].lv[k] === q.n))), JSON.stringify(steps.map(q => [q.levs, q.skorpijon])));
  const old = { deli: { cip: 6, turbo: 9, aero: 9 }, have: { cip: [6], turbo: [9], aero: [9] } };   // (engine 3, aero 3 as fitted before B665)
  await career({ levs: { motor: 3, gume: 0, zavore: 0, aero: 3 } }, { levs: old }); await garage();
  const o1 = await own('levs');
  T.check('a car saved before B665 (the chip, the turbo kit, the RACE kit): its parts (the kit as the three spoilers of its level) and levels as they were', JSON.stringify(o1.have) === '{"cip":[6],"turbo":[9],"spojler_spredaj":[9],"spojler_strani":[9],"spojler_zadaj":[9]}' && JSON.stringify(o1.parts) === '{"cip":[1,1],"turbo":[2,0],"spojler_spredaj":[2,0],"spojler_strani":[2,0],"spojler_zadaj":[2,0]}' && o1.lv.motor === 3 && o1.lv.aero === 3, JSON.stringify(o1));

  // 5. the four small parts (B859), dearer on a dear car: the tile, the button, the coins taken; then the save read again: nothing paid, all kept
  const SMALL = [['akumulator', 1, 0], ['vzmeti', 0, 1], ['amortizerji', 1, 0], ['stabilizatorji', 1, 0]], L0 = { motor: 0, gume: 0, zavore: 0, aero: 0 };
  await career({ levs: L0, titan: L0, skorpijon: L0 }, {}); await garage();
  const sm = await page.evaluate(([SMALL, CARS]) => { const g = __garage, num = (s) => +String(s).replace(/\D/g, ''), idle = () => { for (let i = 0; i < 900 && g.G.busy; i++) g.G.frame(1 / 30, true); }, o = {};
    for (const id of CARS) { g.pickCar(id); idle(); o[id] = SMALL.map(([el, t, j]) => { g.openMenu({ el, tab: t, sel: [t, j] }); g.tile(t, j);
      const tile = num(document.querySelector('.g-tl[data-tile="' + t + ',' + j + '"] i').textContent), btn = num(document.querySelector('.g-mb .buy').firstChild.textContent), m = g.S.money; g.buyMenu(); idle();
      return [tile, btn, m - g.S.money, JSON.stringify(g.S.cars[id].parts[el]) === JSON.stringify([t, j]) ? 1 : 0].join(); }); }
    o.money = g.S.money; o.career = JSON.parse(localStorage.getItem('tdgp-career')).money; return o; }, [SMALL, CARS]);
  const want = { levs: [400, 130, 880, 380], titan: [830, 270, 1850, 790], skorpijon: [1200, 390, 2650, 1150] }, spent = Object.values(want).flat().reduce((a, b) => a + b, 0);
  T.check('battery, springs, dampers, anti-roll bars bought in the menu (LEV S, TITAN, ŠKORPIJON H): the tile, the button and the coins taken the same price, dearer on a dear car, fitted; the career has the rest',
    CARS.every(id => want[id].every((p, i) => sm[id][i] === [p, p, p, 1].join())) && sm.money === 100000 - spent && sm.career === sm.money, JSON.stringify(sm));
  const old4 = { deli: { akumulator: 5, vzmeti: 16, amortizerji: 5, stabilizatorji: 5 }, have: { akumulator: [5], vzmeti: [2, 16], amortizerji: [5], stabilizatorji: [5] } };   // (bought before B859 at the shop's price)
  await career({ levs: L0, skorpijon: L0 }, { skorpijon: old4 }); await garage();
  const o4 = await own('skorpijon'), m4 = await page.evaluate(() => { const g = __garage; g.pickCar('skorpijon'); for (let i = 0; i < 900 && g.G.busy; i++) g.G.frame(1 / 30, true);
    g.openMenu({ el: 'vzmeti', tab: 0, sel: [0, 1] }); g.tile(0, 1); const buy = document.querySelector('.g-mb .buy').textContent; g.buyMenu(); return { buy, money: g.S.money, parts: g.S.cars.skorpijon.parts.vzmeti }; });
  T.check('a ŠKORPIJON H saved with the four small parts bought before B859: all kept, no coins taken; its other springs (taken off) NAMESTI, fitted again free',
    JSON.stringify(o4.have) === JSON.stringify(old4.have) && JSON.stringify(o4.parts) === '{"akumulator":[1,0],"vzmeti":[3,3],"amortizerji":[1,0],"stabilizatorji":[1,0]}' && m4.buy === 'NAMESTIže kupljeno' && m4.money === 100000 && JSON.stringify(m4.parts) === '[0,1]', JSON.stringify({ o4, m4 }));

  // 6. a level once bought, its parts taken off in the garage, back in the game: free (d14-cene-ponovno, A, 25. 12. 2026); another car: the full price
  await career({ levs: L0, titan: L0 }, { levs: { deli: {}, have: {} } });
  const game = async () => { await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 }); await page.waitForTimeout(500); };
  const pick = (id, n) => page.evaluate(([id, n]) => { const g = __game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.onAction('champ-car'); g.onAction('to-upg'); if (n) document.querySelector('#upg-list .upg-seg[data-upg="motor"] button[data-lv="' + n + '"]').click();
    const c = JSON.parse(localStorage.getItem('tdgp-career')), o = { money: c.money, lv: c.upg[id].motor, k: c.garage.cars[id] || null, toast: (document.getElementById('toast') || {}).textContent, pr: [...document.querySelectorAll('#upg-list .upg-seg[data-upg="motor"] button')].map(b => { const p = b.querySelector('.pr'); return p ? p.textContent : ''; }) }; g.onAction('upg-done'); return o; }, [id, n]);
  await game(); const r1 = await pick('levs', 2);
  await garage(); const r2 = await page.evaluate(() => { const g = __garage, idle = () => { for (let i = 0; i < 900 && g.G.busy; i++) g.G.frame(1 / 30, true); }, c = () => g.S.cars.levs, on = Object.entries(c().parts); g.pickCar('levs'); idle();
    for (const [el, v] of on) { g.openMenu({ el, tab: v[0], sel: v }); document.querySelector('#g-menu [data-mact="stock"], .g-mx [data-mact="stock"]').click(); idle(); }
    const [el, v] = on[0]; g.openMenu({ el, tab: v[0], sel: v }); const buy = document.querySelector('.g-mb .buy').textContent; Lang.set('en'); g.openMenu({ el, tab: v[0], sel: v }); const en = document.querySelector('.g-mb .buy').textContent; Lang.set('sl'); g.closeMenu();
    return { parts: c().parts, have: c().have, money: g.S.money, buy, en }; });
  await game(); const r3 = await pick('levs', 0), r4 = await pick('titan', 0), r5 = await pick('levs', 2); await garage(); const r6 = await own('levs');
  T.check('the LEV S\'s engine level 2 bought in the game at the full price, its parts taken off in the garage (no coins back; NAMESTI, že kupljeno; English FIT, already bought): in the game level 2 marked ✓ imaš and fitted free, the TITAN\'s at the full price; the garage opens it with the same parts',
    r1.money === 100000 - gar.motor[2] && r1.lv === 2 && !Object.keys(r2.parts).length && r2.money === r1.money && r2.buy === 'NAMESTIže kupljeno' && r2.en === 'FITalready bought'
      && r3.lv === 0 && r3.pr[2] === '✓ imaš' && num(r3.pr[3]) === gar.motor[3] - gar.motor[2] && num(r4.pr[2]) === gars.titan.motor[2] && r5.money === r1.money && r5.lv === 2 && JSON.stringify(r6.have) === JSON.stringify(r2.have) && r6.lv.motor === 2, JSON.stringify({ r1, r2, r3, r4, r5, r6 }));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
