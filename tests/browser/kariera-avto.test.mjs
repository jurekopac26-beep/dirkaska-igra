// The career's CIRCUIT cards (js/menu.js kvCard, 19. 12.): every card shows one picture of the car its race is driven in. No event has a car
// of its own, so it is the player's chosen car (G.car()): the menu's picture assets/menu/kariera/avti/<id>.webp, lazy; with no picture: none
// Run: node tests/browser/kariera-avto.test.mjs   (SHOT=<file.png>: the CIRCUIT sheet's picture too)
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('kariera-avto');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 2, quali: 0 }, { width: 412, height: 915 }, { menu: true });
  await page.addInitScript(() => { let M; Object.defineProperty(window, 'Menu', { configurable: true, get: () => M, set(v) { const i = v.init; v.init = (b) => { window.__bridge = b; return i(b); }; M = v; } }); });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 4200, cars: ['pico', 'kaze'], upg: {}, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  await page.evaluate(() => { __game.S.car = Core.MODELS.findIndex(m => m.id === 'kaze'); });
  await page.click('[data-act="career"] >> visible=true');
  await page.click('[data-act="kkrog"] >> visible=true');
  await page.waitForFunction(() => document.getElementById('menu-host').shadowRoot.querySelector('.kv-card'), null, { timeout: 15000 });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => { const root = document.getElementById('menu-host').shadowRoot, C = [...root.querySelectorAll('.kv-card')];
    return { n: C.length, imgs: C.map(c => [...c.querySelectorAll('.kcar img')].map(i => i.getAttribute('src') + '|' + i.loading + '|' + i.alt)) }; });
  const ok = r.n > 5 && r.imgs.every(a => a.length === 1 && a[0] === 'assets/menu/kariera/avti/kaze.webp|lazy|KAZE RS');
  T.check('CIRCUIT: every card one picture of the player\'s car (lazy)', ok, JSON.stringify(r).slice(0, 400));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  // a car with no picture of its own: no picture, no error
  await page.evaluate(() => { const B = window.__bridge, c0 = B.car; B.car = () => Object.assign(c0(), { id: 'brez-slike' }); });
  await page.click('.kv-x[data-act="close-sheet"]'); await page.click('[data-act="kkrog"] >> visible=true');
  await page.waitForFunction(() => document.getElementById('menu-host').shadowRoot.querySelector('.kv-card'), null, { timeout: 15000 });
  const r2 = await page.evaluate(() => { const root = document.getElementById('menu-host').shadowRoot; return { n: root.querySelectorAll('.kv-card').length, img: root.querySelectorAll('.kv-card .kcar img').length }; });
  T.check('a car without a picture: no picture on the cards, the cards still there', r2.n > 5 && r2.img === 0, JSON.stringify(r2));
  T.check('no page errors', !errors.filter(e => !/^request failed: \S+\/assets\//.test(e)).length, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
