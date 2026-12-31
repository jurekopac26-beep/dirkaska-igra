// The career's CIRCUIT cards (js/menu.js kvCard, kvAvti, 19. 12.): every card its own car, one picture assets/menu/kariera/avti/<id>.webp, lazy;
// a class's event (the Electric Cup) a car of its class; two cards side by side never the same car; the same when the sheet opens again
// Run: node tests/browser/kariera-avto.test.mjs   (SHOT=<file.png>: the CIRCUIT sheet's picture too)
// (its time: 75 s in a session's container on 25. 12. 2026, where quick.test.mjs took 75 s, 54 s on GitHub)
// @run 54 s
import { serve, launch, openGame, checker, NAV_MS } from './lib.mjs';

const T = checker('kariera-avto');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: NAV_MS });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 4200, cars: ['levs', 'kaze'], upg: {}, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  const open = async () => {
    await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas.root().querySelector('[data-cap="circuit"]'), null, { timeout: NAV_MS });
    await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="circuit"]').click());   // (CAREER opens the map: CIRCUIT there)
    await page.waitForFunction(() => document.getElementById('menu-host').shadowRoot.querySelector('.kv-card'), null, { timeout: NAV_MS });
    await page.waitForTimeout(800);
    return page.evaluate(() => [...document.getElementById('menu-host').shadowRoot.querySelectorAll('.kv-card')].map(c => ({ id: c.dataset.id,
      img: [...c.querySelectorAll('.kcar img')].map(i => i.getAttribute('src').replace(/^assets\/menu\/kariera\/avti\/(.+)\.webp$/, '$1') + (i.loading === 'lazy' ? '' : '!lazy')) })));
  };
  await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS });
  const r = await open();
  T.check('CIRCUIT: every card one picture of a car (lazy)', r.length > 5 && r.every(c => c.img.length === 1 && /^[a-z]+$/.test(c.img[0])), JSON.stringify(r).slice(0, 400));
  T.check('two cards side by side never the same car', r.every((c, i) => !i || c.img[0] !== r[i - 1].img[0]), r.map(c => c.img[0]).join(' '));
  T.check('not one car on every card', new Set(r.map(c => c.img[0])).size > r.length / 2, r.map(c => c.img[0]).join(' '));
  const el = r.find(c => c.id === 'k-electric');
  T.check('the Electric Cup: an electric car', !!el && ['ev', 'jezek', 'vidra'].includes(el.img[0]), JSON.stringify(el));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.click('.kv-x[data-act="close-sheet"]', { timeout: NAV_MS });
  const r2 = await open();
  T.check('the same cars when the sheet opens again', JSON.stringify(r2) === JSON.stringify(r), r2.map(c => c.img[0]).join(' '));
  // the player's own picked cars of a cup (22. 12.): kept over a reload, and the next race's car after a race driven (Naprej: the standings)
  const race = (id) => page.waitForFunction((t) => { const g = window.__game; return g.race && g.race.champ && g.race.track.def.id === t; }, id, { timeout: NAV_MS });
  const cup = await page.evaluate(() => __game.kariera().krog.dogodki.find(e => e.id === 'k-asia').tracks);
  const car = () => page.evaluate(() => Core.MODELS[__game.S.car].id);
  await page.evaluate(() => __game.karieraStart('k-asia', 1, ['kaze', 'levs'])); await race(cup[0]);
  const c1 = await car();
  await page.reload(); await ready();
  await page.evaluate(() => __game.karieraStart('k-asia'));   // (NADALJUJ: no picker)
  await race(cup[0]);
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-champ')).cars || null);
  T.check('a cup going on after a reload: the picked cars kept', c1 === 'kaze' && JSON.stringify(kept) === '["kaze","levs"]' && await car() === 'kaze', JSON.stringify({ c1, kept, now: await car() }));
  await page.evaluate(() => { const R = __game.race; R.player.finished = true; R.player.finishTime = R.time || 60; R.finishOrder.push(R.player); document.querySelector('[data-act="restart"]').click(); });
  await page.waitForFunction(() => __game.screen === 'champ', null, { timeout: NAV_MS }).catch(() => {});
  const st = await page.evaluate(() => ({ screen: __game.screen, n: (JSON.parse(localStorage.getItem('tdgp-champ')).rounds || []).length, my: document.getElementById('ch-mycar').textContent, levs: Core.MODELS.find(m => m.id === 'levs').name }));
  T.check('after a race of the cup the standings show the next picked car', st.n === 1 && await car() === 'levs' && st.my === st.levs, JSON.stringify(st));
  // the cup going on, in the menu (SCHOOL done): its window shows the player's points and place so far, and its button goes straight to
  // the next race with the picked cars kept (no picker: START there would put one car in their place)
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); c.pot.sola = Array(12).fill(100); localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready();
  await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS }); await open();
  const press = (a) => page.evaluate((a) => { const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button'); b.dataset.act = a; rt.getElementById('mn').appendChild(b); b.click(); b.remove(); }, a);
  await press('kkev:k-asia');
  const inf = await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-champ')), L = Core.champTable(Core.champKeys(c.n), c.rounds), i = L.findIndex(e => e.key === Core.PLAYER_KEY), rt = document.getElementById('menu-host').shadowRoot;
    return { want: [String(L[i].pts), String(i + 1), '1/6'], got: [...rt.querySelectorAll('.kk-3 b')].map(e => e.textContent), go: !!rt.querySelector('[data-act="kkgo:k-asia"]') }; });
  T.check('a cup going on: its window with the points and the place so far', +inf.want[0] > 0 && JSON.stringify(inf.got) === JSON.stringify(inf.want), JSON.stringify(inf));
  await press('kkgo:k-asia');
  const picker = await page.evaluate(() => !!document.getElementById('menu-host').shadowRoot.querySelector('.sheet.kav'));
  if (!picker) await race(cup[1]);
  const go = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-champ')).cars || null);
  T.check('CONTINUE of a cup going on: no picker, the picked cars kept', inf.go && !picker && JSON.stringify(go) === '["kaze","levs"]' && await car() === 'levs', JSON.stringify({ go: inf.go, picker, cars: go, now: await car() }));
  await page.reload(); await ready();
  // the English game: the words of how many cars to pick, on Career path's class cups, in English
  const en = await page.evaluate(async () => {
    Lang.set('en'); window.MenuDolina = undefined;   // (the hub: the path without the valley, e.g. no WebGL)
    const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button');
    b.dataset.act = 'career'; rt.getElementById('mn').appendChild(b); b.click(); await new Promise(q => setTimeout(q, 500));
    return [...rt.querySelectorAll('.kp-leg, .kcc-avt')].map(e => e.textContent);
  });
  T.check('the class cups\' words of the cars in the English game', en.length > 1 && en.every(t => !/avt/i.test(t)), [...new Set(en)].join(' | '));
  T.check('no page errors', !errors.filter(e => !/^request failed: \S+\/assets\//.test(e)).length, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
