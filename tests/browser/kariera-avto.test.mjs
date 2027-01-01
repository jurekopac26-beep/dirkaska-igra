// The career's CIRCUIT cards and the car picker (js/menu.js kvCars, kAvSez, kAvSheet; P3e, P3f): a cup 4 cars, a race 2, a time trial 1, each car a
// picture assets/menu/kariera/avti/<id>.webp, lazy, all of them in the picker of that event; a car not bought greyed on both and not to be picked;
// the Electric Cup's cars of its class; two cards side by side never begin with the same car; the same when the sheet opens again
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
      kind: c.dataset.kind, ni: [...c.querySelectorAll('.kcar')].map(k => k.classList.contains('ni')),
      img: [...c.querySelectorAll('.kcar img')].map(i => i.getAttribute('src').replace(/^assets\/menu\/kariera\/avti\/(.+)\.webp$/, '$1') + (i.loading === 'lazy' ? '' : '!lazy')) })));
  };
  await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS });
  const r = await open();
  const MINE = ['levs', 'kaze'], own = await page.evaluate(() => __game.kariera().krog.dogodki.map(e => [e.id, e.kind === 'pokal' ? 4 : e.vrsta === 'tt' ? 1 : 2])).then(Object.fromEntries);
  const E = r.filter(c => c.id in own);
  T.check('CIRCUIT: a cup 4 cars, a race 2, a time trial 1, each with its picture (lazy), none twice on a card', E.length > 5 && E.every(c => c.img.length === own[c.id] && c.ni.length === own[c.id] && new Set(c.img).size === c.img.length && c.img.every(x => /^[a-z0-9]+$/.test(x))), JSON.stringify(E.filter(c => c.img.length !== own[c.id] || c.ni.length !== own[c.id])).slice(0, 400));
  T.check('the cars not bought yet are marked, the player\'s own not', E.every(c => c.img.every((x, i) => c.ni[i] === !MINE.includes(x))), JSON.stringify(E.slice(0, 4)));
  T.check('two cards side by side never begin with the same car', E.every((c, i) => !i || c.img[0] !== E[i - 1].img[0]), E.map(c => c.img[0]).join(' '));
  const el = r.find(c => c.id === 'k-electric');
  T.check('the Electric Cup: electric cars', !!el && el.img.every(x => ['ev', 'jezek', 'vidra', 'mrozdirka'].includes(x)), JSON.stringify(el));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.click('.kv-x[data-act="close-sheet"]', { timeout: NAV_MS });
  const r2 = await open();
  T.check('the same cars when the sheet opens again', JSON.stringify(r2) === JSON.stringify(r), r2.map(c => c.img[0]).join(' '));
  // the picker (P3f): every car of the class with its picture, the player's own first and to be picked with their turn, the others greyed with a price
  const tap = (sel) => page.evaluate((sel) => { const b = document.getElementById('menu-host').shadowRoot.querySelector(sel); if (b) b.click(); return !!b; }, sel);
  const izb = () => page.evaluate(() => { const k = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.kav'); if (!k) return null;
    return { n: k.querySelector('.kav-n b').textContent, top: k.querySelector('.kav-list').scrollTop, c: [...k.querySelectorAll('.kav-c')].map(c => { const i = c.querySelector('img');
      return { id: i && /avti\/(.+)\.webp/.exec(i.getAttribute('src'))[1], act: c.dataset.act || '', ni: c.classList.contains('ni'), on: c.classList.contains('on'), b: (c.querySelector('b') || {}).textContent || '', cena: (c.querySelector('small') || {}).textContent || '' }; }) }; });
  const odpri = (id) => page.evaluate((id) => { const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button'); b.dataset.act = 'kkgo:' + id; rt.getElementById('mn').appendChild(b); b.click(); b.remove(); }, id);
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); c.pot.sola = Array(12).fill(100); localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready(); await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS }); await open();
  const prva = E.find(c => own[c.id] === 2).id;
  await odpri(prva); await page.waitForTimeout(300);
  const a0 = await izb(), all = await page.evaluate(() => __game.karieraAvti().map(c => c.id).sort());
  T.check('the picker lists every car, each with its picture', !!a0 && JSON.stringify(a0.c.map(c => c.id).sort()) === JSON.stringify(all), a0 ? a0.c.length + ' / ' + all.length : 'no picker');
  T.check('the picker: the cards\' cars are all in it, owned and not owned the same', !!a0 && E.every(c => c.img.every((x, i) => { const k = a0.c.find(q => q.id === x); return k && k.ni === c.ni[i]; })));
  T.check('the picker: the player\'s own first and with a tap, the others with a price and without one', !!a0 && a0.c.every((c, i) => i < 2 ? MINE.includes(c.id) && !c.ni && c.act === 'kav-t:' + c.id : c.ni && !c.act && /\d/.test(c.cena)), a0 && JSON.stringify(a0.c.slice(0, 4)));
  T.check('the picker: the car driven last picked, 1 / 2', !!a0 && a0.n === '1 / 2' && a0.c[0].on && a0.c[0].b === '1' && !a0.c[1].on, a0 && a0.n);
  await page.evaluate(() => { const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button'); b.dataset.act = 'kav-t:mrmot'; rt.getElementById('mn').appendChild(b); b.click(); b.remove(); });
  await page.evaluate(() => { document.getElementById('menu-host').shadowRoot.querySelector('.kav-list').scrollTop = 30; });
  await tap('.kav-c:not(.on):not(.ni)'); const a1 = await izb();
  T.check('the picker: the 2nd car by a tap gets its turn, a car not bought none, the list stays where it was', !!a1 && a1.n === '2 / 2' && a1.c.filter(c => c.on).map(c => c.b).join() === '1,2' && a1.c.every(c => !c.on || MINE.includes(c.id)) && a1.top === 30, a1 && JSON.stringify([a1.n, a1.top]));
  await tap('.sheet.kav .row [data-act="kav-x"]');
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); c.pot.sola = []; localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready();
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
