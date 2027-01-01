// The career map's difficulty button and its back button (P3b, 1. 1. 2027):
//   1. on a computer, a phone on its side and upright, small phones and a tablet: Back has Single race's look, size and place; the stage's
//      name is a button (44 px to a finger), off the capsules and the coins, with the longest names too; its list is whole on the screen
//   2. a tap on it: the four difficulties, the current marked; Escape closes the list and leaves the map; a pick is kept over a reload, and the
//      career's money, cars and stars stay as they were; the next race (a CIRCUIT cup) is at the picked one; both languages
// Run: node tests/browser/kariera-tezavnost.test.mjs      KJE=racunalnik,lezece,pokonci,mala,malo,lezece2,pokonci2,visok,sirok,tablica: only these
// @run 250 s
// @run with ^js/kariera-atlas-zemljevid\.js$|^js/menu\.js$|^css/menu\.css$
import { serve, launch, openGame, checker, NAV_MS, PROGA } from './lib.mjs';

const T = checker('kariera-tezavnost'), J = JSON.stringify;
const ZASLON = { racunalnik: [1280, 720], lezece: [844, 390], pokonci: [390, 844], mala: [320, 568], malo: [568, 320], lezece2: [667, 375], pokonci2: [360, 640], visok: [360, 800], sirok: [412, 732], tablica: [820, 1180] };
const KJE = (process.env.KJE || Object.keys(ZASLON).join(',')).split(',');
const C = { v: 2, on: true, money: 50000, earned: 100, races: 1, wins: 0, cars: ['levs'], upg: { levs: { motor: 0, gume: 0, zavore: 0, aero: 0 } }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: [100, 100, 100] } };
const srv = await serve(), browser = await launch(), errs = [];
const meni = (page) => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('[data-act="career"]'), null, { timeout: NAV_MS });
const klik = (page, sel) => page.evaluate((sel) => { const b = [...document.getElementById('menu-host').shadowRoot.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width); b.click(); }, sel);
// a button's box, its page's entrance over and two readings alike, and its look
const gumb = async (page, sel) => {
  let p = ''; for (let i = 0; i < 40; i++) {
    const n = await page.evaluate((sel) => { document.getElementById('menu-host').shadowRoot.getAnimations().forEach((a) => { try { a.finish(); } catch (_) { /* an endless one */ } }); const b = [...document.getElementById('menu-host').shadowRoot.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width); if (!b) return ''; const r = b.getBoundingClientRect(), c = getComputedStyle(b), t = getComputedStyle(b.querySelector('b')), s = b.querySelector('svg').getBoundingClientRect(); return JSON.stringify({ box: [r.left, r.top, r.width, r.height], v: [b.textContent.trim(), c.backgroundImage, c.borderRadius, c.borderTopWidth, c.borderTopColor, c.boxShadow, t.fontStyle, t.fontWeight, t.color], p: [parseFloat(t.fontSize), s.width, s.left - r.left] }); }, sel);
    if (n && n === p) return JSON.parse(n); p = n; await page.waitForTimeout(200);
  } return null;
};
const zemljevid = (page) => page.waitForFunction(() => { const r = window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas._R(), c = r && MenuAtlas.root().querySelector('[data-cap="circuit"]'); return c && getComputedStyle(c).opacity !== '0' && c.getBoundingClientRect().width; }, null, { timeout: NAV_MS });
// what the button runs into, the longest names put in
const prosto = (page) => page.evaluate(() => {
  const e = MenuAtlas.root(), b = e.querySelector('.atl-tez'), B = (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, over = (a, c) => a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1;
  const t = B(e.querySelector('.atl-title > b')), a = B(b), L = [['Back', B(e.querySelector('.atl-back'))], ['coins', B(e.querySelector('.atl-head'))], ...[...e.querySelectorAll('[data-cap]')].map(c => [c.dataset.cap, B(c)])];
  const bad = []; for (const [n, r] of L) { if (over(a, r)) bad.push('button/' + n); if (over(t, r)) bad.push('CAREER/' + n); } if (over(a, t)) bad.push('button/CAREER');
  const s = getComputedStyle(b, '::after'); return { bad, prst: Math.round(b.getBoundingClientRect().height - parseFloat(s.top) - parseFloat(s.bottom)), box: a.map(Math.round) };
});

async function zaslon(k) {
  const [width, height] = ZASLON[k], tel = k !== 'racunalnik', lang = k === 'racunalnik' ? 'en' : 'sl';
  const A = await openGame(browser, srv.base + '/index.html', Object.assign({ quali: 0, track: PROGA, difficulty: 1, lang }, tel ? { quality: 'normal', detail: 'low' } : {}), { width, height },
    { menu: true, touch: tel, init: `localStorage.getItem('tdgp-career') || localStorage.setItem('tdgp-career', ${J(J(C))})`, context: tel ? { isMobile: true } : {} }), page = A.page;
  await meni(page); await klik(page, '[data-act="single"]'); const s = await gumb(page, '#s-track .hback');
  await page.keyboard.press('Escape'); await page.waitForTimeout(700); await klik(page, '[data-act="career"]'); await zemljevid(page);
  const m = await gumb(page, '.atl-back'), blizu = (a, b, d) => a.every((x, i) => Math.abs(x - b[i]) <= d);
  T.check(`${k}: the map's Back is Single race's (size, place, look)`, !!s && !!m && blizu(s.box, m.box, .6) && J(s.v) === J(m.v) && blizu(s.p, m.p, .6), J([s, m]));
  const p1 = await prosto(page); T.check(`${k}: the stage is a button, free of the rest, 44 px to a finger`, !p1.bad.length && p1.prst >= 44, J(p1));
  // the list
  await klik(page, '.atl-tez');
  const L = await page.evaluate(() => { const e = MenuAtlas.root(), l = e.querySelector('.atl-tezo .atl-list'), r = l.getBoundingClientRect(), R = [...l.querySelectorAll('[role="radio"]')]; return { r: R.map(x => x.querySelector('b').textContent + (x.getAttribute('aria-checked') === 'true' ? '*' : '')).join(', '), h: Math.round(Math.min(...R.map(x => x.getBoundingClientRect().height))), inn: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, vse: l.scrollHeight - l.clientHeight }; });
  T.check(`${k}: the four difficulties, the current marked, on the screen`, L.r === (lang === 'en' ? 'Easy, Medium*, Hard, Super hard' : 'Lahka, Srednja*, Težka, Super težka') && L.h >= 44 && L.inn, J(L));
  await page.keyboard.press('Escape');
  T.check(`${k}: Escape closes the list, the map stays`, await page.evaluate(() => MenuAtlas.isOpen() && !MenuAtlas.root().querySelector('.atl-tezo') && MenuAtlas.root().querySelector('.atl-tez').getAttribute('aria-expanded') === 'false'));
  // a pick: saved, the career as it was
  const kar = () => page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); return JSON.stringify([c.money, c.cars, c.pot, c.upg, c.races]); }), prej = await kar();
  await klik(page, '.atl-tez'); await klik(page, '[data-tezi="3"]');
  const po = await page.evaluate(() => [window.__game.S.difficulty, MenuAtlas.isOpen(), !!MenuAtlas.root().querySelector('.atl-tezo'), MenuAtlas.root().querySelector('.atl-tez span').textContent]);
  T.check(`${k}: a pick: the setting, the list closed, the button's name; money, cars and stars stay`, J(po) === J([3, true, false, lang === 'en' ? 'Super hard' : 'Super težka']) && await kar() === prej, J(po));
  await page.evaluate(() => { const b = MenuAtlas.root().querySelector('.atl-tez'); b.querySelector('small').textContent = 'CONTINENTAL'; b.classList.add('v2'); });
  const p2 = await prosto(page); T.check(`${k}: the longest names: still free of the rest`, !p2.bad.length, J(p2));
  if (k === 'racunalnik') {   // kept over a reload; the next race at the picked one
    const S1 = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));   // (the helper writes its settings at every load: what the game had kept put back after them)
    await page.addInitScript((o) => { for (const k in o) localStorage.setItem(k, o[k]); }, S1); await page.reload(); await meni(page); await klik(page, '[data-act="career"]'); await zemljevid(page);
    T.check('a reload: the pick is kept, the career too', await page.evaluate(() => window.__game.S.difficulty === 3 && MenuAtlas.root().querySelector('.atl-tez span').textContent === 'Super hard') && await kar() === prej);
    await klik(page, '.atl-tez'); await klik(page, '[data-tezi="2"]');
    const d = await page.evaluate(() => { const ok = window.__game.karieraStart('k-start'), c = JSON.parse(localStorage.getItem('tdgp-champ') || 'null'); return [!!ok, c && c.diff]; });
    T.check('the next race, a CIRCUIT cup, is at the picked one (Hard)', J(d) === '[true,2]', J(d));
  }
  errs.push(...A.errors); await A.ctx.close();
}
for (let i = 0; i < KJE.length; i += 2) await Promise.all(KJE.slice(i, i + 2).map(zaslon));
T.check('no errors', !errs.length, errs.slice(0, 3).join(' | '));
await browser.close(); await srv.close(); T.done();
