// The free and the full edition (#2406 point E): the button in the main menu's top right corner, the free one's tracks in the menu, the quick
// race and the career, each edition's own career, kept over the change
// Run: node tests/browser/razlicica.test.mjs
// @run 120 s
// @run with ^js\/(game|menu|menu-data|kariera)\.js$|^css\/menu\.css$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('razlicica');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title .raz'), null, { timeout: 60000 });
  const see = () => page.evaluate(() => {
    const q = document.getElementById('menu-host').shadowRoot, R = (s) => { const e = q.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const g = window.__game, k = g.kariera(), b = q.querySelector('.raz'), x = b.getBoundingClientRect(), hit = q.elementFromPoint(x.x + x.width / 2, x.y + x.height / 2);
    return { ime: b.querySelector('b').textContent, n: b.querySelector('small').textContent, raz: R('.raz'), fs: R('.fs-corner'), me: R('.money'), logo: [...q.querySelectorAll('.logo span')].flatMap(e => { const n = document.createRange(); n.selectNodeContents(e); return [...n.getClientRects()]; }).map(r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })), panel: R('.title-panel'), w: innerWidth, hit: !!hit && !!hit.closest('.raz'),
      key: __careerKey(), track: Core.TRACKS[0] && g.S ? g.S.track : null, first: k && k.cesta.dogodki[0].id, proge: k ? [...new Set([].concat(...k.krog.dogodki.concat(k.cesta.dogodki).map(e => e.tracks)))] : null };
  });
  const over = (a, b) => !!a && !!b && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
  const clean = (o) => o.hit && o.raz.w >= 42 && o.raz.h >= 42 && o.raz.r <= o.w && ![o.fs, o.me, o.panel].concat(o.logo).some(x => over(o.raz, x)) && ![o.fs, o.panel].concat(o.logo).some(x => over(o.me, x));
  const tap = async () => { await Promise.all([page.waitForNavigation({ timeout: 60000 }), page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.raz').click())]); await ready(); };
  const save = (key, money) => page.evaluate(([key, money]) => localStorage.setItem(key, JSON.stringify({ v: 1, on: true, money, cars: ['levs'], upg: {}, earned: 0, races: 3, wins: 1 })), [key, money]);
  const list = () => page.evaluate(() => Menu.debug().tracks);   // (the menu's tracks: the row, the quick list and the Earth)
  await ready(); await save('tdgp-career', 5300); await page.reload(); await ready();

  const all = await page.evaluate(() => Core.TRACKS.filter(d => !d.variantOf && !d.hidden && !MENU.stanje(d)).length);
  let o = await see();
  T.check('a new device: the full edition with the number of its tracks', o.ime === 'FULL' && o.n === all + ' tracks' && o.key === 'tdgp-career', JSON.stringify(o));
  T.check('full: the career begins with the Start Cup', o.first === 'o-start', o.first);
  for (const [w, h] of [[412, 915], [360, 640], [320, 568], [844, 390], [667, 375], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(350); if (process.env.SLIKE) await page.screenshot({ path: process.env.SLIKE + '/full-' + w + 'x' + h + '.png' }); const s = await see();
    T.check('the button is free of the others at ' + w + '×' + h, clean(s), JSON.stringify(s));
  }
  await page.setViewportSize({ width: 412, height: 915 });
  const real = await page.evaluate(() => localStorage.getItem('tdgp-career'));

  // a saved track the free edition has not got: Chapman's Peak instead
  await page.evaluate(() => { const g = window.__game; g.S.track = 'silkeborg'; });
  await tap();
  T.check('free: no career of its own yet', await page.evaluate(() => localStorage.getItem('tdgp-career-free') === null && __careerKey() === 'tdgp-career-free' && !__game.career));
  await save('tdgp-career-free', 1200); await page.reload(); await ready(); o = await see();
  const F = await page.evaluate(() => MENU.PROSTE);
  T.check('free: the button says so', o.ime === 'FREE' && o.n === '7 tracks', JSON.stringify([o.ime, o.n]));
  T.check('free: the career has only the free tracks and begins with the Start Cup', o.first === 'o-start' && o.proge.every(id => F.includes(id)), JSON.stringify([o.first, o.proge]));
  T.check('free: the menu has the seven', (await list()).sort().join() === F.slice().sort().join());
  T.check('free: the quick race on a free track', F.includes(o.track), o.track);
  T.check('free: Truck Depot on free tracks', (await page.evaluate(() => [].concat(...__game.kariera().mesta.depo.dirke.map(x => x.tracks)))).every(id => F.includes(id)));
  T.check('free: its own money', await page.evaluate(() => __game.career.money) === 1200);
  await tap(); o = await see();
  T.check('back in the full edition: its career as it was', o.ime === 'FULL' && (await list()).length === all && await page.evaluate(() => __game.career.money) === 5300 && JSON.parse(real).money === 5300);
  T.check('and the free one is kept', await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-career-free')).money) === 1200);
  T.check('no errors on the page', !errors.length, errors.join(' | '));
} catch (e) { T.check('the test ran to its end', false, e && e.stack); }
await browser.close(); await srv.close(); T.done();
