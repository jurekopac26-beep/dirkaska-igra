// The free and the full edition (#2406 point E): the button in the main menu's top right corner, the free one's tracks in the menu, the quick
// race and the career, one career for both editions, kept over the change; the free one's menu shows every track (the user, 31. 12. 2026), those
// outside its own are locked: their flyover plays, no way of racing them starts
// Run: node tests/browser/razlicica.test.mjs
// @run 240 s
// @run with ^js\/(game|menu|menu-data|menu-izbor|menu-zemlja|kariera)\.js$|^css\/menu\.css$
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
      key: __careerKey(), track: Core.TRACKS[0] && g.S ? g.S.track : null, first: k && k.cesta.dogodki[0].id, proge: k ? [...new Set([].concat(...k.krog.dogodki.concat(k.cesta.dogodki, k.mesta.depo.dirke).filter(e => !e.polna).map(e => e.tracks)))] : null,
      zac: k ? JSON.stringify([k.krog.dogodki.slice(0, 4), k.cesta.dogodki.slice(0, 1), k.mesta.depo.dirke.slice(0, 3)]) : null };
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
  T.check('full: the career begins with the first free road\'s race', o.first === 'o-dirka-chapman', o.first); const zacFull = o.zac;
  for (const [w, h] of [[412, 915], [360, 640], [320, 568], [844, 390], [667, 375], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(350); if (process.env.SLIKE) await page.screenshot({ path: process.env.SLIKE + '/full-' + w + 'x' + h + '.png' }); const s = await see();
    T.check('the button is free of the others at ' + w + '×' + h, clean(s), JSON.stringify(s));
  }
  await page.setViewportSize({ width: 412, height: 915 });

  // a saved track the free edition has not got: Chapman's Peak instead
  await page.evaluate(() => { const g = window.__game; g.S.track = 'silkeborg'; });
  await tap();
  T.check('free: the same career goes on', await page.evaluate(() => __careerKey() === 'tdgp-career' && __game.career.money === 5300));
  await page.evaluate(() => localStorage.removeItem('tdgp-career')); await page.reload(); await ready();
  for (const [w, h] of [[412, 915], [360, 640], [320, 568], [844, 390]]) {   // (no money pill: the name beside the button)
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(350); if (process.env.SLIKE) await page.screenshot({ path: process.env.SLIKE + '/nova-' + w + 'x' + h + '.png' }); const s = await see();
    T.check('without a career the button is free of the others at ' + w + '×' + h, clean(s), JSON.stringify(s));
  }
  await page.setViewportSize({ width: 412, height: 915 });
  await save('tdgp-career', 5300); await page.reload(); await ready(); o = await see();
  const F = await page.evaluate(() => MENU.PROSTE);
  T.check('free: the button says so', o.ime === 'FREE' && o.n === F.length + ' tracks' && F.length === 8, JSON.stringify([o.ime, o.n]));
  T.check('free: the career begins as the full one\'s, with the same race; only the free tracks are not locked for the full edition', o.first === 'o-dirka-chapman' && o.zac === zacFull && o.proge.every(id => F.includes(id)), JSON.stringify([o.first, o.proge]));
  T.check('free: an event of a paid track does not start', await page.evaluate(() => __game.kariera().krog.dogodki.find(e => e.id === 'k-europe').gumb.en === 'FULL VERSION' && Menu && !__game.race));
  T.check('free: the menu has every track, all but the free ones locked', (await list()).length === all && await page.evaluate(() => { const L = Menu.debug().tracks, z = L.filter(id => MENU.zaklenjena(Core.TRACKS.find(d => d.id === id))); return z.length === L.length - MENU.PROSTE.length && !z.some(id => MENU.PROSTE.includes(id)); }));
  // a locked track in the menu: its flyover plays (the film goes on), Race!, the pad's start, the quick list and the game's own ways do not race it
  const M = (f, a) => page.evaluate(`(${f})(document.getElementById('menu-host').shadowRoot, ${JSON.stringify(a === undefined ? null : a)})`);
  const cur = () => page.evaluate(() => { const d = Menu.debug(); return d.list[d.trackIdx]; });
  const click = async (sel, ms) => { const ok = await M(`(r, s) => { const e = r.querySelector(s); if (e) e.click(); return !!e; }`, sel); await page.waitForTimeout(ms || 500); return ok; };
  const still = () => page.evaluate(() => { const g = window.__game; return g.phase === 'none' && !g.race && getComputedStyle(document.getElementById('menu-host')).display !== 'none' && document.getElementById('loading').classList.contains('off'); });
  const card = async (country, id) => { await click('#s-track [data-act="izbor"]', 900); await click(`.izb [data-c="${country}"]`, 900); if (id) await click(`.izb [data-t="${id}"]`, 900); };
  await page.evaluate(() => Menu.show('track')); await page.waitForTimeout(700);
  T.check('free: the menu stands before the tries', await still(), await page.evaluate(() => __game.phase));
  T.check('a free track: Race! as before', await M(`(r) => { const b = r.querySelector('#s-track .go'); return !b.matches('.lkd') && /Race!/.test(b.textContent); }`), await cur());
  await card('Denmark');
  T.check('the quick list: the locked track\'s card has Select and no Race!', await M(`(r) => !!r.querySelector('.izb [data-sel="silkeborg"]') && !r.querySelector('.izb [data-race]') && /Only in the full version/.test(r.querySelector('.izb').textContent)`));
  await click('.izb [data-sel="silkeborg"]', 1200);
  T.check('a locked track can be chosen and looked at', await cur() === 'silkeborg');
  T.check('its button is a locked one', await M(`(r) => { const b = r.querySelector('#s-track .go'); return b.matches('.lkd[aria-disabled="true"]') && !/Race!/.test(b.textContent); }`));
  await click('#s-track [data-act="cam:2"]', 300);
  const film = await page.waitForFunction(() => { const v = document.getElementById('menu-host').shadowRoot.querySelector('#track-stage .dio.fly[data-route="silkeborg"] video'); if (!v || v.paused || v.readyState < 2) return false; window.__t0 = window.__t0 || v.currentTime + 1e-6; return v.currentTime > window.__t0 + 0.3; }, null, { timeout: 20000 }).then(() => true, () => false);
  T.check('its flyover plays', film);
  await click('#s-track .go', 700);
  T.check('its button does not race it, and says why', await still() && /full version/.test(await page.evaluate(() => document.getElementById('toast').textContent)), await page.evaluate(() => document.getElementById('toast').textContent));
  await page.evaluate(() => { Menu.padKey('start'); Menu.padKey('ok'); }); await page.waitForTimeout(700);
  T.check('nor the pad\'s start', await still());
  await page.evaluate(() => { const g = window.__game; g.S.track = 'silkeborg'; g.onAction('start'); }); await page.waitForTimeout(700);
  T.check('nor the game\'s own start', await still());
  await page.goto(srv.base + '/index.html?proga=silkeborg&quali=0&prvi=0'); await ready(); await page.waitForTimeout(1500);
  T.check('nor a link to it', await still() && (await see()).ime === 'FREE', await page.evaluate(() => __game.phase));
  await page.goto(srv.base + '/index.html'); await ready(); o = await see();
  T.check('free: the quick race on a free track', F.includes(o.track), o.track);
  T.check('free: seven events of the career, all the others (Truck Depot\'s too) locked for the full edition', await page.evaluate(() => { const k = __game.kariera(), L = k.stopnje.flatMap(s => s.dogodki).concat(k.krog.dogodki, k.cesta.dogodki, k.mesta.depo.dirke), F = L.filter(x => !x.polna); return F.map(x => x.id).sort().join() === Kariera.BREZPLACNO.slice().sort().join() && F.every(x => x.tracks.every(id => MENU.PROSTE.includes(id))) && L.every(x => !x.polna || x.stanje === 'zaklenjen'); }));
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); c.money = 6100; localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await tap(); o = await see();
  T.check('back in the full edition: the career goes on with what the free one earned', o.ime === 'FULL' && (await list()).length === all && await page.evaluate(() => __game.career.money) === 6100 && o.zac === zacFull);
  // a free track in the free edition is raced
  await tap(); await page.evaluate(() => Menu.show('track')); await page.waitForTimeout(700);
  await card('South Africa', 'chapman'); await click('.izb [data-race="chapman"]', 300);
  T.check('free: a free track is raced', await page.waitForFunction(() => { const g = window.__game; return g.race && !Menu.covers() && g.race.track.def.id === 'chapman' && g.phase !== 'none'; }, null, { timeout: 90000 }).then(() => true, () => false), await page.evaluate(() => __game.phase));
  T.check('no errors on the page', !errors.length, errors.join(' | '));
} catch (e) { T.check('the test ran to its end', false, e && e.stack); }
await browser.close(); await srv.close(); T.done();
