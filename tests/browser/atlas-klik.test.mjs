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
      sub: s ? (s.querySelector('.kp-prog b') || {}).textContent || '' : '', cards: s ? s.querySelectorAll('.kk-list .kk-card').length : 0 }; });
  const menuClick = (sel) => page.evaluate((q) => document.getElementById('menu-host').shadowRoot.querySelector(q).click(), sel);
  const toMap = async () => { await page.click('[data-act="career"] >> visible=true'); await page.waitForTimeout(400); await page.click('[data-act="kpot"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800); };
  // SCHOOL (17. 12.): its list (12 tasks, 4 stages, a START each); CIRCUIT before its stage 1 locked (3 tasks missing, TO SCHOOL)
  const lst = () => page.evaluate(() => { const l = MenuAtlas.root() && MenuAtlas.root().querySelector('.atl-list'); return l ? { cls: l.className, rows: l.querySelectorAll('[data-sola]').length,
    st: l.querySelectorAll('li.st').length, off: l.querySelectorAll('li.off').length, cta: !!l.querySelector('[data-solaopen]'), sub: (l.querySelector('header small') || {}).textContent } : null; });
  const shot = process.env.POSNETKI;
  await toMap();
  T.check('the career map open', (await st()).atlas);
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="school"]').click()); await page.waitForTimeout(500);   // (SCHOOL off the phone's first view: its capsule clicked as a tap would)
  const sc = await lst();
  T.check('SCHOOL tapped: its list, 12 tasks with START in 4 stages, ★ 0/12', sc && /atl-sola/.test(sc.cls) && sc.rows === 12 && sc.st === 4 && sc.sub === '★ 0/12', JSON.stringify(sc));
  if (shot) await page.screenshot({ path: shot + '/sola-390.png' });
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="circuit"]').click()); await page.waitForTimeout(500);
  const zk = await page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.krog'); if (!s) return null; const L = [...s.querySelectorAll('.kk-list .kk-card')];
    return { ban: ((s.querySelector('.kk-ban') || {}).textContent || ''), cards: L.length, locked: L.filter(c => c.classList.contains('zaklenjen') && c.querySelector('.kk-lkb')).length, starts: s.querySelectorAll('.kk-go:not([aria-disabled="true"])').length, old: !!(MenuAtlas.root() && MenuAtlas.root().querySelector('.atl-zaprt')) }; });
  T.check('CIRCUIT before SCHOOL stage 1: its sheet, every card locked, the banner with TO SCHOOL; no old panel', zk && zk.cards > 0 && zk.locked === zk.cards && !zk.starts && /Opens after SCHOOL stage 1/.test(zk.ban) && /TO SCHOOL/.test(zk.ban) && !zk.old, JSON.stringify(zk));
  if (shot) await page.screenshot({ path: shot + '/krog-zaklenjen-390.png' });
  await menuClick('.kk-ban [data-act="kksola"]'); await page.waitForTimeout(600);
  T.check('TO SCHOOL: the sheet gone, the SCHOOL list', !(await st()).sheet && /atl-sola/.test(((await lst()) || {}).cls || ''));
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="openroads"]').click()); await page.waitForTimeout(500);
  { const s = await st(), b = await page.evaluate(() => ((document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog .kk-ban') || {}).textContent || ''));
    T.check('OPEN ROADS before stage 2: its sheet locked, "stages 1 and 2"', s.sheet === 'cesta' && /stages 1 and 2/.test(b), JSON.stringify(s) + b); }
  await menuClick('.kk-ban [data-act="kksola"]'); await page.waitForTimeout(600);
  // stages 1 and 2 driven: both open
  await page.evaluate(() => { MenuAtlas.close(true); const c = JSON.parse(localStorage.getItem('tdgp-career')); c.pot.sola = [100, 100, 100, 100, 100, 100, 75, 75, 75, 50, 50, 50]; localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready();
  await toMap();
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  const or = await st();
  T.check('OPEN ROADS tapped: its sheet, the map closed, 6 cups · 39 tracks · 78 races', or.sheet === 'cesta' && !or.atlas && /OPEN ROADS/.test(or.h) && or.sub === '6 cups · 39 tracks · 78 races' && or.cards === 6, JSON.stringify(or));
  // v25 (17. 12., the mock-up »Kariera open roads«): upright the hut, OPEN ROADS, ★ 0/70 (a cup 10, World 20), six tall gold cards, World last
  { const v = await page.evaluate(() => { const s = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog.cesta.v25'); if (!s) return null; const L = [...s.querySelectorAll('.kv-list .kv-card')];
      return { vis: getComputedStyle(s.querySelector('.kv')).display, hero: /openroads-3d/.test((s.querySelector('.kv-3d') || {}).src || ''), en: (s.querySelector('.kv-en') || {}).textContent, st: (s.querySelector('.kv-est') || {}).textContent,
        cards: L.length, cups: L.filter(c => c.classList.contains('cup')).length, last: (L[L.length - 1] || { dataset: {} }).dataset.id, go: s.querySelectorAll('.kv-list button.kv-go').length, wl: !!s.querySelector('.kv-card.world.lkd .kv-go.need') }; });
    T.check('OPEN ROADS v25: the hut, ★ 0/70, 6 tall gold cards (5 START), World last and locked (0/5)', v && v.vis === 'block' && v.hero && v.en === 'OPEN ROADS' && /0\/70/.test(v.st) && v.cards === 6 && v.cups === 6 && v.last === 'o-world' && v.go === 5 && v.wl, JSON.stringify(v)); }
  await menuClick('[data-act="kkev:o-europe"]'); await page.waitForTimeout(300);
  const cup = await st();
  T.check('a cup opened: its name', /Europe Cup/.test(cup.h), JSON.stringify(cup));
  await menuClick('.kk-back'); await page.waitForTimeout(300);
  T.check('the cup\'s ‹: the OPEN ROADS list', (await st()).cards === 6);
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('OPEN ROADS\' ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="circuit"]'); await page.waitForTimeout(500);
  const ci = await st();
  T.check('CIRCUIT tapped: its sheet, the map closed', ci.sheet === 'krog' && !ci.atlas && /CIRCUIT/.test(ci.h) && ci.cards > 5, JSON.stringify(ci));
  // v25 (17. 12., the mock-up P862): upright its hero, ★ 0/126 and a tall card an event, each a START (the locked ones grey, none here)
  { const v = await page.evaluate(() => { const s = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog.v25'); if (!s) return null; const kv = s.querySelector('.kv');
      return { vis: getComputedStyle(kv).display, h2: getComputedStyle(s.querySelector(':scope > h2')).display, hero: !!s.querySelector('.kv-hero .kv-3d'), st: (s.querySelector('.kv-est') || {}).textContent, cards: s.querySelectorAll('.kv-list .kv-card').length,
        go: s.querySelectorAll('.kv-list button.kv-go').length, lk: s.querySelectorAll('.kv-list .kv-card.lkd .kv-go.need').length, h: s.querySelector('.kv-card').getBoundingClientRect().height }; });
    T.check('CIRCUIT v25: the hero, ★ 0/126, ' + ci.cards + ' tall cards (START or a grey lock), the old header hidden', v && v.vis === 'block' && v.h2 === 'none' && v.hero && /0\/126/.test(v.st) && v.cards === ci.cards && v.go + v.lk === v.cards && v.h > 250, JSON.stringify(v)); }
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('CIRCUIT\'s ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  await menuClick('[data-act="kkgo:o-europe"]'); await page.waitForTimeout(500);
  // (a cup now first opens the car picker, 4 cars: the first four tapped, START)
  for (let i = 0; i < 4; i++) { await page.evaluate((k) => document.getElementById('menu-host').shadowRoot.querySelectorAll('.kav-c')[k].click(), i); await page.waitForTimeout(150); }
  await menuClick('[data-act="kav-go"]');
  // (the cup's track may be a head only, its full file on the way, js/tracks/glave.js: the race is on when it is here)
  await page.waitForFunction(() => { const r = window.__game.race; return r && r.track && r.track.def && r.track.def.id === 'balea'; }, null, { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(500);
  const race = await page.evaluate(() => { const r = window.__game.race; return { sheet: !!document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog'), track: r && r.track && r.track.def ? r.track.def.id : null, laps: r ? r.laps : null }; });
  T.check('OPEN ROADS\' first cup START: the sheet gone, its race on (Balea)', !race.sheet && race.track === 'balea' && race.laps === 1, JSON.stringify(race));
  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
