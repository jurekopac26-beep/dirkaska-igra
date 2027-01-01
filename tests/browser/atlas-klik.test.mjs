// Career map clicks (17. 12.): on a phone (390 × 845) the map's OPEN ROADS opens its sheet (5 cups · 39 tracks · 48 races), CIRCUIT
// its own; SCHOOL's drive records all 12 tasks; their ‹ opens the map again; a cup's ‹ its list; OPEN ROADS' first cup starts its race (Chapman's Peak, one run, no pit)
// Run: node tests/browser/atlas-klik.test.mjs
// (its time: 99 s in a session's container on 25. 12. 2026 with the 12 tasks and the drive; 80 s and 54 s on GitHub before them)
// @run 150 s
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('atlas-klik');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, quality: 'normal' }, { width: 390, height: 845 }, { menu: true, touch: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 4200, cars: window.__game.carOrder, upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  // (the map is built inside the tap itself, about 8 s of one core; the menu behind it, drawn in software, took a quarter more: on a slow
  // GitHub machine a tap went over its 30 s, 30. 12. So the page does not draw while the map opens, and draws again once it is open)
  const still = async (fn) => {
    await page.evaluate(() => { const raf = window.requestAnimationFrame, held = []; window.__draw = () => { window.requestAnimationFrame = raf; for (const f of held) raf(f); }; window.requestAnimationFrame = (f) => held.push(f); });
    const t = Date.now(); await fn(); await page.evaluate(() => window.__draw()); await page.waitForTimeout(400);
    console.log('     the map opened in ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
  };
  const st = () => page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.krog'), h = s && s.querySelector('h2');
    return { atlas: !!(window.MenuAtlas && MenuAtlas.isOpen()), sheet: s ? (s.classList.contains('cesta') ? 'cesta' : 'krog') : null, h: h ? h.textContent.replace(/[\d,.\s]+$/, '').replace('‹', '').trim() : '',
      sub: s ? (s.querySelector('.kp-prog b') || {}).textContent || '' : '', cards: s ? s.querySelectorAll('.kk-list .kk-card').length : 0 }; });
  const menuClick = (sel) => page.evaluate((q) => document.getElementById('menu-host').shadowRoot.querySelector(q).click(), sel);
  const toMap = async () => { await page.click('[data-act="career"] >> visible=true'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800); };
  // SCHOOL (17. 12.): its list (12 tasks, 4 stages, a START each); CIRCUIT before its stage 1 locked (3 tasks missing, TO SCHOOL)
  const lst = () => page.evaluate(() => { const l = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog.kraj'); return l ? { en: (l.querySelector('.kv-en') || {}).textContent,
    rows: l.querySelectorAll('.kv-list .kv-card').length, sub: (l.querySelector('.kv-est') || {}).textContent.trim(), go: ((l.querySelector('.kv-list [data-act="kkgo:sola"]') || {}).textContent || '').trim(), img: /school-3d/.test((l.querySelector('.kv-3d') || {}).src || '') } : null; });
  const toMap2 = async () => { await menuClick('.sheet.krog [data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(500); };
  const shot = process.env.POSNETKI;
  await still(toMap);
  T.check('the career map open', (await st()).atlas);
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="school"]').click()); await page.waitForTimeout(500);   // (SCHOOL off the phone's first view: its capsule clicked as a tap would)
  const sc = await lst();
  T.check('SCHOOL tapped: the same sheet as CIRCUIT, one card (the drive through the rings), ★ 0/1', sc && sc.en === 'SCHOOL' && sc.img && sc.rows === 1 && /0\/1$/.test(sc.sub) && /START/.test(sc.go), JSON.stringify(sc));
  if (shot) await page.screenshot({ path: shot + '/sola-390.png' });
  await toMap2();
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="circuit"]').click()); await page.waitForTimeout(500);
  const zk = await page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.krog'); if (!s) return null; const L = [...s.querySelectorAll('.kk-list .kk-card')];
    return { ban: ((s.querySelector('.kk-ban') || {}).textContent || ''), cards: L.length, locked: L.filter(c => c.classList.contains('zaklenjen') && c.querySelector('.kk-lkb')).length, starts: s.querySelectorAll('.kk-go:not([aria-disabled="true"])').length, old: !!(MenuAtlas.root() && MenuAtlas.root().querySelector('.atl-zaprt')) }; });
  T.check('CIRCUIT before SCHOOL stage 1: its sheet, every card locked, the banner with TO SCHOOL; no old panel', zk && zk.cards > 0 && zk.locked === zk.cards && !zk.starts && /Opens after SCHOOL stage 1/.test(zk.ban) && /TO SCHOOL/.test(zk.ban) && !zk.old, JSON.stringify(zk));
  if (shot) await page.screenshot({ path: shot + '/krog-zaklenjen-390.png' });
  await menuClick('.kk-ban [data-act="kksola"]'); await page.waitForTimeout(600);
  T.check('TO SCHOOL: the SCHOOL sheet', ((await lst()) || {}).en === 'SCHOOL', JSON.stringify(await lst()));
  await toMap2();
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="openroads"]').click()); await page.waitForTimeout(500);
  { const s = await st(), b = await page.evaluate(() => ((document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog .kk-ban') || {}).textContent || ''));
    T.check('OPEN ROADS before stage 2: its sheet locked, "stages 1 and 2"', s.sheet === 'cesta' && /stages 1 and 2/.test(b), JSON.stringify(s) + b); }
  await menuClick('.kk-ban [data-act="kksola"]'); await page.waitForTimeout(600);
  // the 12 stored tasks behind the list's one (js/kariera.js SOLA): each counts, with any of them missing the school is not passed
  const n12 = await page.evaluate(() => { const c = window.__game.kariera().sola, vse = Array(12).fill(100), brez = vse.map((_, i) => Kariera.solaView({ sola: vse.map((v, k) => (k === i ? 0 : v)) }));
    return { n: c.naloge.length, max: c.max, done: c.zvezdice, names: new Set(c.naloge.map(t => t.en)).size, all: Kariera.solaView({ sola: vse }).zvezdice,
      bad: brez.map((v, i) => (v.zvezdice === 11 && !v.naloge[i].done && v.krog === (i > 2) && v.cesta === (i > 5) ? -1 : i)).filter(i => i >= 0) }; });
  T.check('the 12 tasks: none done yet; without any one of them 11 of 12 (1-3 keep CIRCUIT closed, 1-6 OPEN ROADS)', n12.n === 12 && n12.max === 12 && n12.names === 12 && n12.done === 0 && n12.all === 12 && !n12.bad.length, JSON.stringify(n12));
  // the list's START: the drive on the parking lot; its end (the way itself: sola-vozila.test.mjs) records all 12 in the career
  const sola = () => page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-career')).pot.sola || []);
  await menuClick('.sheet.krog [data-act="kkgo:sola"]');
  await page.waitForFunction(() => window.Sola && Sola.cur && Sola.cur.race && window.__game.race === Sola.cur.race, null, { timeout: 120000 });
  await page.waitForFunction(() => { const g = window.__game; if (g.phase !== 'racing') g.sim(0.5, false, 0, 0, 0); return g.phase === 'racing'; }, null, { timeout: 60000 });
  const before = await sola();
  await page.evaluate(() => { const g = window.__game; g.race.player.finished = true; g.sim(0.1, false, 0, 0, 0); });
  await page.waitForSelector('#sola-izid', { timeout: 30000 });
  const after = await sola();
  T.check('START: the drive; nothing recorded before its end, all 12 tasks done after it', !before.some(v => v > 0) && after.length === 12 && after.every(v => v >= 50), JSON.stringify({ before, after }));
  await page.reload(); await ready();
  await still(toMap);
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="school"]').click()); await page.waitForTimeout(500);
  const sp = await lst();
  T.check('SCHOOL after the drive: its task done, ★ 1/1, AGAIN', sp && /1\/1$/.test(sp.sub) && /AGAIN/.test(sp.go), JSON.stringify(sp));
  // stages 1 and 2 driven (the least a task needs, 50 %, in the last three): both open
  await page.evaluate(() => { MenuAtlas.close(true); const c = JSON.parse(localStorage.getItem('tdgp-career')); c.pot.sola = [100, 100, 100, 100, 100, 100, 75, 75, 75, 50, 50, 50]; localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready();
  await still(toMap);
  const kz = await page.evaluate(() => ['openroads', 'circuit'].map(c => MenuAtlas.root().querySelector('[data-cap="' + c + '"] small').textContent));
  T.check('the map counts OPEN ROADS and CIRCUIT as their own sheets (K1641): ★ 0/203, ★ 0/148', kz[0] === '★ 0/203' && kz[1] === '★ 0/148', JSON.stringify(kz));
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  const or = await st();
  T.check('OPEN ROADS tapped: its sheet, the map closed, 48 cards (7 cups, 41 races and time trials), 7 cups · 39 tracks · 82 races', or.sheet === 'cesta' && !or.atlas && /OPEN ROADS/.test(or.h) && or.sub === '7 cups · 39 tracks · 82 races' && or.cards === 48, JSON.stringify(or));
  // v25 (17. 12., the mock-up »Kariera open roads«): upright the hut, OPEN ROADS, ★ 0/203 (a cup 10, World 20, a road 3), the cups' tall gold cards among the roads', five races and time trials first (P3c), World last
  { const v = await page.evaluate(() => { const s = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog.cesta.v25'); if (!s) return null; const L = [...s.querySelectorAll('.kv-list .kv-card')];
      return { vis: getComputedStyle(s.querySelector('.kv')).display, hero: /openroads-3d/.test((s.querySelector('.kv-3d') || {}).src || ''), en: (s.querySelector('.kv-en') || {}).textContent, st: (s.querySelector('.kv-est') || {}).textContent,
        cards: L.length, cups: L.filter(c => c.classList.contains('cup')).length, last: (L[L.length - 1] || { dataset: {} }).dataset.id, go: s.querySelectorAll('.kv-list button.kv-go').length, wl: !!s.querySelector('.kv-card.world.lkd .kv-go.need') }; });
    T.check('OPEN ROADS v25: the hut, ★ 0/203, 48 cards, 7 gold (the first race alone START in a new career, P3c), World last and locked (0/5)', v && v.vis === 'block' && v.hero && v.en === 'OPEN ROADS' && /0\/203/.test(v.st) && v.cards === 48 && v.cups === 7 && v.last === 'o-world' && v.go === 1 && v.wl, JSON.stringify(v)); }
  await menuClick('[data-act="kkev:o-start"]'); await page.waitForTimeout(300);
  const cup = await st();
  T.check('a cup opened: its name', /Start Cup/.test(cup.h), JSON.stringify(cup));
  await menuClick('.kk-back'); await page.waitForTimeout(300);
  T.check('the cup\'s ‹: the OPEN ROADS list', (await st()).cards === 48);
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('OPEN ROADS\' ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="circuit"]'); await page.waitForTimeout(500);
  const ci = await st();
  T.check('CIRCUIT tapped: its sheet, the map closed', ci.sheet === 'krog' && !ci.atlas && /CIRCUIT/.test(ci.h) && ci.cards > 5, JSON.stringify(ci));
  // v25 (17. 12., the mock-up P862): upright its hero, ★ 0/148 and a tall card an event, each a START (the locked ones grey, none here)
  { const v = await page.evaluate(() => { const s = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog.v25'); if (!s) return null; const kv = s.querySelector('.kv');
      return { vis: getComputedStyle(kv).display, h2: getComputedStyle(s.querySelector(':scope > h2')).display, hero: !!s.querySelector('.kv-hero .kv-3d'), st: (s.querySelector('.kv-est') || {}).textContent, cards: s.querySelectorAll('.kv-list .kv-card').length,
        go: s.querySelectorAll('.kv-list button.kv-go').length, lk: s.querySelectorAll('.kv-list .kv-card.lkd .kv-go.need').length, h: s.querySelector('.kv-card').getBoundingClientRect().height }; });
    T.check('CIRCUIT v25: the hero, ★ 0/148, ' + ci.cards + ' tall cards (START or a grey lock), the old header hidden', v && v.vis === 'block' && v.h2 === 'none' && v.hero && /0\/148/.test(v.st) && v.cards === ci.cards && v.go + v.lk === v.cards && v.h > 250, JSON.stringify(v)); }
  await menuClick('[data-act="kkatlas"]'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 30000 }); await page.waitForTimeout(800);
  T.check('CIRCUIT\'s ‹: the map again', (await st()).atlas);
  await page.click('[data-cap="openroads"]'); await page.waitForTimeout(500);
  // (the first event, a single race (P3c), opens the car picker: as many cars tapped as it takes, START)
  const prva = await page.evaluate(() => { const b = document.getElementById('menu-host').shadowRoot.querySelector('.kv-list button.kv-go'); b.click(); return b.dataset.act; }); await page.waitForTimeout(500);
  const izbor = await page.evaluate(async () => { const r = document.getElementById('menu-host').shadowRoot, on = () => r.querySelectorAll('.kav-c.on').length, n0 = on(), L = r.querySelectorAll('.kav-c').length;
    for (let i = 0; i < L && on() < +r.querySelector('.kav-n b').textContent.split('/')[1]; i++) { const c = r.querySelectorAll('.kav-c')[i]; if (!c.classList.contains('on')) c.click(); await new Promise(f => setTimeout(f, 150)); } return { n0, n: on(), L }; });
  T.check('OPEN ROADS\' first event: a race, its picker with 2 cars', /^kkgo:o-dirka-/.test(prva) && izbor.n === 2, JSON.stringify({ prva, izbor }));
  await menuClick('[data-act="kav-go"]');
  await page.waitForFunction(() => { const r = window.__game.race; return r && r.track && r.track.def && r.track.def.id === 'chapman'; }, null, { timeout: 60000 }).catch(() => {});   // (a busy machine took over 3 s; the check below says what is missing)
  const race = await page.evaluate(() => { const r = window.__game.race; return { sheet: !!document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog'), track: r && r.track && r.track.def ? r.track.def.id : null, laps: r ? r.laps : null }; });
  T.check('OPEN ROADS\' first race START: the sheet gone, its race on (Chapman\'s Peak)', !race.sheet && race.track === 'chapman' && race.laps === 1, JSON.stringify(race));
  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
