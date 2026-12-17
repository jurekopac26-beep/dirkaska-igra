// Career map clicks (17. 12.): on a phone (390 × 845) the map's OPEN ROADS opens its sheet (5 cups · 39 tracks · 48 races), CIRCUIT
// its own; their ‹ opens the map again; a cup's ‹ its list; OPEN ROADS' first cup starts its race (Balea, one run, no pit)
// Run: node tests/browser/atlas-klik.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('atlas-klik');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 2, quali: 0, quality: 'normal' }, { width: 390, height: 845 }, { menu: true, touch: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 4200, cars: window.__game.carOrder, upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  const st = () => page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.krog'), h = s && s.querySelector('h2');
    return { atlas: !!(window.MenuAtlas && MenuAtlas.isOpen()), sheet: s ? (s.classList.contains('cesta') ? 'cesta' : 'krog') : null, h: h ? h.textContent.replace(/[\d,.\s]+$/, '').replace('‹', '').trim() : '',
      sub: s ? (s.querySelector('.kp-prog b') || {}).textContent || '' : '', cards: s ? s.querySelectorAll('.kk-card').length : 0 }; });
  const menuClick = (sel) => page.evaluate((q) => document.getElementById('menu-host').shadowRoot.querySelector(q).click(), sel);
  const toMap = async () => { await page.click('[data-act="career"] >> visible=true'); await page.waitForTimeout(400); await page.click('[data-act="kpot"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800); };
  await toMap();
  T.check('the career map open', (await st()).atlas);
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  const or = await st();
  T.check('OPEN ROADS tapped: its sheet, the map closed, 5 cups · 39 tracks · 48 races', or.sheet === 'cesta' && !or.atlas && /OPEN ROADS/.test(or.h) && or.sub === '5 cups · 39 tracks · 48 races' && or.cards === 5, JSON.stringify(or));
  await menuClick('[data-act="kkev:o-europe"]'); await page.waitForTimeout(300);
  const cup = await st();
  T.check('a cup opened: its name', /Europe & Caucasus Cup/.test(cup.h), JSON.stringify(cup));
  await menuClick('.kk-back'); await page.waitForTimeout(300);
  T.check('the cup\'s ‹: the OPEN ROADS list', (await st()).cards === 5);
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('OPEN ROADS\' ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="circuit"]'); await page.waitForTimeout(500);
  const ci = await st();
  T.check('CIRCUIT tapped: its sheet, the map closed', ci.sheet === 'krog' && !ci.atlas && /CIRCUIT/.test(ci.h) && ci.cards > 5, JSON.stringify(ci));
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('CIRCUIT\'s ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  await menuClick('[data-act="kkgo:o-europe"]'); await page.waitForTimeout(3000);
  const race = await page.evaluate(() => { const r = window.__game.race; return { sheet: !!document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog'), track: r && r.track && r.track.def ? r.track.def.id : null, laps: r ? r.laps : null }; });
  T.check('OPEN ROADS\' first cup START: the sheet gone, its race on (Balea)', !race.sheet && race.track === 'balea' && race.laps === 1, JSON.stringify(race));
  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
