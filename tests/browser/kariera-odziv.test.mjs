// The career opens at once (the user, 31. 12. 2026: »Kariera se mora odpreti takoj«): from the tap on CAREER to the map seen, whole and
// opaque with its capsules, at most half a second on a computer and a second on a phone (4 × slower processor): the first tap right after the menu is
// there, the second tap, and the map that comes back as a closed race list gives it. Before: 5.5 s and 19 s for the first tap.
//   1. the three openings on a computer, a phone on its side and upright: the ready still picture (js/kariera-atlas-slike.js) or the world
//      itself, each within the limit; the world drawn over the still picture after it
//   2. the world is made ahead while the menu rests (nobody taps), and the map then opens with it; the game's demo is not drawn under the map
//   3. a race begun: the kept world is away (its memory free for the race)
// A busy machine: an opening over the limit is measured once more (a fresh page for the first tap), the better one counts.
// A machine too slow for the limits (GitHub's drew 2 pictures of the lightest demo a second, where a usual one draws 20): the limit grows with the
// measured speed, 1 x at 10 pictures a second and more, at most 4 x. The log says so (pocasnost).
// Run: node tests/browser/kariera-odziv.test.mjs      KJE=racunalnik,lezece,pokonci,mirovanje: only these
// @run 200 s
// @run with ^js/kariera-(dolina|atlas-[a-z]+)\.js$|^js/menu\.js$|^css/menu\.css$
import { serve, launch, openGame, checker, NAV_MS, PROGA } from './lib.mjs';

const T = checker('kariera-odziv');
const KJE = (process.env.KJE || 'racunalnik,lezece,pokonci,mirovanje').split(',');
const ZASLON = { racunalnik: [{ width: 1280, height: 720 }, false, 500], lezece: [{ width: 844, height: 390 }, true, 1000], pokonci: [{ width: 390, height: 844 }, true, 1000] };
const C = { v: 2, on: true, money: 50000, earned: 100, races: 1, wins: 0, cars: ['levs'], upg: { levs: { motor: 0, gume: 0, zavore: 0, aero: 0 } }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: [100, 100, 100, 100, 100, 100, 75, 75, 75, 50, 50, 50], diffIzbran: 1 } };
const srv = await serve(), browser = await launch(), errs = [];

async function stran([vp, tel], cpu, izb) {
  const A = await openGame(browser, srv.base + '/index.html', Object.assign({ quali: 0, track: PROGA }, tel ? { quality: 'normal', detail: 'low', shadows: 1 } : {}, izb || {}), vp,
    { menu: true, touch: tel, init: `localStorage.setItem('tdgp-career', ${JSON.stringify(JSON.stringify(C))})`, context: tel ? { deviceScaleFactor: 2, isMobile: true } : {} });
  await A.page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('[data-act="career"]'), null, { timeout: NAV_MS });
  if (cpu > 1) await (await A.ctx.newCDPSession(A.page)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
  return A;
}
// the tap's way, in ms: the game answers (sync), the map is whole and opaque with its picture and a capsule (seen)
const odpri = (page, sel) => page.evaluate((sel) => new Promise((res) => {
  const root = document.getElementById('menu-host').shadowRoot, b = [...root.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width); if (!b) return res({ err: 'no ' + sel });
  const t0 = performance.now(); b.click(); const sync = Math.round(performance.now() - t0);
  const f = () => {
    const n = Math.round(performance.now() - t0), e = root.querySelector('.dol.atl'), i = e && e.querySelector('.atl-still'), r = MenuAtlas.isOpen() && MenuAtlas._R();
    const slika = (i && i.complete && i.naturalWidth > 0) || (r && r.frames > 0), cap = e && e.querySelector('[data-cap="circuit"]');
    if (slika && +getComputedStyle(e).opacity > .98 && cap && getComputedStyle(cap).opacity !== '0') return res({ sync, seen: n, still: !!i });
    if (n > 20000) return res({ err: 'no map', sync }); requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}), sel);
const svet = (page) => page.waitForFunction(() => { const r = MenuAtlas.isOpen() && MenuAtlas._R(); return r && r.frames > 0 && !r.still; }, null, { timeout: 60000 }).then(() => true, () => false);
const zapri = async (page) => { await page.evaluate(() => MenuAtlas.root().querySelector('.atl-back').click()); await page.waitForFunction(() => !MenuAtlas.isOpen(), null, { timeout: 10000 }); await page.waitForTimeout(500); };

// (how many times slower than the limits are meant for: 1 … 4, by the demo's pictures a second on the lightest menu)
const LAHKA = [[{ width: 640, height: 360 }, false], 1, { quality: 'low', detail: 'low', shadows: 0 }];
const slikNaS = (page) => page.evaluate(async () => { const a = __game.fr.demo, t = performance.now(); await new Promise(q => setTimeout(q, 1500)); return (__game.fr.demo - a) / (performance.now() - t) * 1000; });
const krat = (demo) => Math.min(4, Math.max(1, 10 / Math.max(.1, demo)));
async function pocasnost() {
  const A = await stran(...LAHKA); await A.page.waitForFunction(() => MenuAtlas._svet() === true, null, { timeout: 60000 }).catch(() => 0);
  const d = await slikNaS(A.page); await A.ctx.close(); return krat(d);
}
async function zaslon(k) {
  const Z = ZASLON[k], meja = Z[2], cpu = Z[1] ? 4 : 1, v = (x) => JSON.stringify(x), ok = (x) => x.seen <= meja * (x.pocasnost || 1);
  const meri = async (x) => { if (!ok(x) && x.seen) x.pocasnost = +(await pocasnost()).toFixed(2); return x; };   // (still over the limit: is it the machine?)
  let A = await stran(Z, cpu), m = await odpri(A.page, '[data-act="career"]');
  if (!ok(m)) { const m1 = m; await A.ctx.close(); A = await stran(Z, cpu); m = await odpri(A.page, '[data-act="career"]'); m.prej = m1.seen; await meri(m); }
  const page = A.page;
  T.check(`${k}, the first tap on CAREER: the map seen in ${meja} ms`, ok(m), v(m));
  T.check(`${k}: the world drawn over the still picture`, await svet(page), v(await page.evaluate(() => MenuAtlas._svet())));
  await zapri(page);
  m = await odpri(page, '[data-act="career"]'); if (!ok(m)) { await zapri(page); m = await meri(await odpri(page, '[data-act="career"]')); }
  T.check(`${k}, the second tap: the map seen in ${meja} ms`, ok(m), v(m));
  const seznam = async () => { await svet(page); await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="circuit"]').click()); await page.waitForFunction(() => !MenuAtlas.isOpen() && document.getElementById('menu-host').shadowRoot.querySelector('.sheet [data-act="kkatlas"]'), null, { timeout: 20000 }); await page.waitForTimeout(500); return odpri(page, '.sheet [data-act="kkatlas"]'); };
  m = await seznam(); if (!ok(m)) m = await meri(await seznam());
  T.check(`${k}, the race list closed: the map seen in ${meja} ms`, ok(m), v(m));
  errs.push(...A.errors); await A.ctx.close();
}
async function mirovanje() {
  // (the menu's demo race at its lightest: it has been running for a while here, and without a graphics card one picture of it took up to 790 ms on a
  // loaded machine; the tap waits for the picture under way, which is the demo's time, not the map's. The map and its limit are the same.)
  const A = await stran(...LAHKA), page = A.page;
  const t = Date.now(), made = await page.waitForFunction(() => MenuAtlas._svet() === true, null, { timeout: 60000 }).then(() => true, () => false);
  T.check('the menu rests: the world is made ahead, no tap', made, `${Date.now() - t} ms, ${JSON.stringify(await page.evaluate(() => MenuAtlas._svet()))}`);
  const demo = +(await slikNaS(page)).toFixed(1);   // (pictures of the demo a second: the machine's speed)
  const meja = 500 * krat(demo);
  let m = await odpri(page, '[data-act="career"]'); await svet(page);
  if (!(m.seen <= meja)) { const m1 = m; await zapri(page); m = await odpri(page, '[data-act="career"]'); await svet(page); m.prej = m1.seen; }   // (a busy machine: once more, as above)
  T.check('the map opens with the world made ahead', m.seen <= meja && await page.evaluate(() => MenuAtlas._svet() === true), JSON.stringify({ ...m, demo, meja: Math.round(meja) }));
  await page.waitForTimeout(400);
  const d = await page.evaluate(async () => { const a = __game.fr.demo, r = __game.fr.raf; await new Promise(q => setTimeout(q, 1500)); return { demo: __game.fr.demo - a, raf: __game.fr.raf - r }; });
  T.check('under the open map the game\'s demo is not drawn', d.demo === 0 && d.raf > 0, JSON.stringify(d));
  await zapri(page); await page.evaluate(() => window.__game.onAction('start'));
  const away = await page.waitForFunction(() => __game.screen === 'none' && MenuAtlas._svet() === false, null, { timeout: NAV_MS }).then(() => true, () => false);
  T.check('a race begun: the kept world away', away, JSON.stringify(await page.evaluate(() => [__game.screen, MenuAtlas._svet()])));
  errs.push(...A.errors); await A.ctx.close();
}
try {
  for (const k of KJE) await (k === 'mirovanje' ? mirovanje() : zaslon(k));
  T.check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { T.check('the test ran to its end', false, String(e && e.message || e).slice(0, 300)); }
await browser.close(); await srv.close(); T.done();
