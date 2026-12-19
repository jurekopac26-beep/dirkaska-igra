// The career's CIRCUIT cards (js/menu.js kvCard, kvAvti, 19. 12.): every card its own car, one picture assets/menu/kariera/avti/<id>.webp, lazy;
// a class's event (the Electric Cup) a car of its class; two cards side by side never the same car; the same when the sheet opens again
// Run: node tests/browser/kariera-avto.test.mjs   (SHOT=<file.png>: the CIRCUIT sheet's picture too)
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('kariera-avto');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 2, quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 4200, cars: ['pico', 'kaze'], upg: {}, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  const open = async () => {
    await page.click('[data-act="kkrog"] >> visible=true');
    await page.waitForFunction(() => document.getElementById('menu-host').shadowRoot.querySelector('.kv-card'), null, { timeout: 15000 });
    await page.waitForTimeout(800);
    return page.evaluate(() => [...document.getElementById('menu-host').shadowRoot.querySelectorAll('.kv-card')].map(c => ({ id: c.dataset.id,
      img: [...c.querySelectorAll('.kcar img')].map(i => i.getAttribute('src').replace(/^assets\/menu\/kariera\/avti\/(.+)\.webp$/, '$1') + (i.loading === 'lazy' ? '' : '!lazy')) })));
  };
  await page.click('[data-act="career"] >> visible=true');
  const r = await open();
  T.check('CIRCUIT: every card one picture of a car (lazy)', r.length > 5 && r.every(c => c.img.length === 1 && /^[a-z]+$/.test(c.img[0])), JSON.stringify(r).slice(0, 400));
  T.check('two cards side by side never the same car', r.every((c, i) => !i || c.img[0] !== r[i - 1].img[0]), r.map(c => c.img[0]).join(' '));
  T.check('not one car on every card', new Set(r.map(c => c.img[0])).size > r.length / 2, r.map(c => c.img[0]).join(' '));
  const el = r.find(c => c.id === 'k-electric');
  T.check('the Electric Cup: an electric car', !!el && ['ev', 'jezek', 'vidra'].includes(el.img[0]), JSON.stringify(el));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.click('.kv-x[data-act="close-sheet"]');
  const r2 = await open();
  T.check('the same cars when the sheet opens again', JSON.stringify(r2) === JSON.stringify(r), r2.map(c => c.img[0]).join(' '));
  T.check('no page errors', !errors.filter(e => !/^request failed: \S+\/assets\//.test(e)).length, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
