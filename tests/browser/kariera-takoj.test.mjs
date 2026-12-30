// The title's CAREER opens the career's map at once (30. 12. 2026), with nothing in between:
//   1. an empty storage: a window asks for a new career, with the four difficulties (the setting's own picked); Back and Escape make nothing;
//      Start career: the map, the chosen difficulty saved
//   2. the next taps, also after a reload: the map at once; Escape and the map's own back arrow: the title
//   3. the difficulty holds in a career race: a cup's race drives its rivals by it (Hard, then Easy: slower); the race
//      given up from the pause: the title's CAREER is the map again; the garage opened from the map goes back to the map; a cup's race
//      driven to the end: the map with its result
//   4. a career from before (with progress, or none and no path yet): no question, nothing lost
//   5. a career made only for the garage or for the car's damage (on: false, nothing driven): asked, the money, the cars and the school's
//      stars stay; one switched off with races driven: no question, all of it there
//   6. the deleted screens leave nothing behind: no submenu, no act of theirs in the menu or in the page
//   7. Single race without a career: every car, no money counted
//   8. Single race with a career: every car too, its garage without prices, the career untouched; the career's garage sells as before
//   9. Settings' New career: asked first, then the difficulty and the map; the records and the rest stay
// on a phone upright and on its side and on a computer. Run: node tests/browser/kariera-takoj.test.mjs   (SHOTS=<folder>: pictures)
// @run 700 s
// @run with ^js/kariera\.js$|^js/kariera-(dolina|atlas-zemljevid)\.js$|^js/menu(-izbor)?\.js$|^css/menu\.css$
import { serve, launch, openGame, driveToResults, checker } from './lib.mjs';

const T = checker('kariera-takoj');
const SHOTS = process.env.SHOTS || '', KJE = (process.env.KJE || '').split(',').filter(Boolean);   // (KJE=pokonci,lezece,racunalnik,shranjene,dirka,garaza,prosto,znova: only these parts)
const srv = await serve();
const browser = await launch();
const SOLA = [100, 100, 100, 100, 100, 100, 75, 75, 75, 50, 50, 50];   // (SCHOOL done as far as every place needs)

// (lib.mjs writes the test's settings on every load: after a reload the ones the game saved, as on a player's phone)
const OSTANE = 'const t9 = sessionStorage.getItem("t-set"); if (t9) localStorage.setItem("tdgp-settings", t9); addEventListener("pagehide", () => sessionStorage.setItem("t-set", localStorage.getItem("tdgp-settings")));';
const tools = (page) => {
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  const map = () => page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 90000 }).then(() => true, () => false);
  const st = () => page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.knova'), c = JSON.parse(localStorage.getItem('tdgp-career') || 'null');
    return { map: !!(window.MenuAtlas && MenuAtlas.isOpen()), ask: !!s, opts: s ? [...s.querySelectorAll('[role="radio"]')].map(b => b.textContent + (b.getAttribute('aria-checked') === 'true' ? '*' : '')).join(' ') : '',
      sub: Menu.debug().titleSub, scr: Menu.debug().screen, game: window.__game.screen, c, diff: window.__game.S.difficulty }; });
  const click = (sel) => page.click(sel + ' >> visible=true', { timeout: 120000 });   // (a slow machine in CI: a frame of the title can take seconds)
  const career = async () => { await click('[data-act="career"]'); await page.waitForTimeout(700);
    // (the window slides in: its place is read once it has stopped)
    await page.waitForFunction(() => { const s = document.getElementById('menu-host').shadowRoot.querySelector('.sheet.knova'); return !s || !s.getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity); }, null, { timeout: 60000 }); };
  const save = async (c) => { await page.evaluate((j) => { if (j) localStorage.setItem('tdgp-career', JSON.stringify(j)); else localStorage.removeItem('tdgp-career'); }, c); await page.reload(); await ready(); };
  const pic = (n) => (SHOTS ? page.screenshot({ path: SHOTS + '/' + n + '.png' }) : null);
  return { ready, map, st, click, career, save, pic };
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1 and 2 in a window of its size
async function first(ime, vp, touch) {
  const { page, ctx, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, vp, { menu: true, touch, init: OSTANE, context: { deviceScaleFactor: SHOTS ? 2 : 1 } });
  const { ready, map, st, click, career, pic } = tools(page), n = (s) => ime + ': ' + s;
  await ready(); await page.waitForTimeout(300); await pic(ime + '-1-naslovni');
  const s0 = await st();
  await career(); const a = await st(); await pic(ime + '-2-nova-kariera');
  T.check(n('the first tap on CAREER asks for a new career, four difficulties, the setting\'s own picked'), !s0.c && a.ask && !a.map && a.opts === ['Easy', 'Medium', 'Hard', 'Super hard'].map((d, i) => d + (i === a.diff ? '*' : '')).join(' '), JSON.stringify([a.opts, a.diff]));
  const box = await page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, B = [...r.querySelectorAll('.sheet.knova button')].map(b => b.getBoundingClientRect()); return { n: B.length, inn: B.every(b => b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight), h: Math.round(Math.min(...B.map(b => b.height))) }; });
  T.check(n('every button of the window is on the screen'), box.n >= 6 && box.inn && box.h >= 28, JSON.stringify(box));
  await click('[data-act="kzdiff:3"]'); await click('.sheet.knova [data-act="close-sheet"]'); await page.waitForTimeout(200); const b = await st();
  T.check(n('Back: the title, no career, the difficulty as it was'), !b.ask && !b.map && b.scr === 'title' && !b.sub && !b.c && b.diff === a.diff, JSON.stringify(b));
  await career(); await page.keyboard.press('Escape'); await page.waitForTimeout(200); const e = await st();
  T.check(n('Escape does the same'), !e.ask && !e.map && !e.c, JSON.stringify(e));
  await career(); await click('[data-act="kzdiff:2"]'); await click('[data-act="kzstart"]');
  const m = await map(); await page.waitForTimeout(SHOTS ? 2500 : 500); await pic(ime + '-3-zemljevid'); const c = await st();
  T.check(n('Start career: the map; the career on, Hard saved'), m && !c.ask && c.c && c.c.on === true && c.diff === 2 && c.c.pot && c.c.pot.diffIzbran, JSON.stringify([c.diff, c.c && c.c.on, c.c && c.c.pot]));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500); const t = await st();
  T.check(n('Escape on the map: the title'), !t.map && t.scr === 'title' && !t.sub, JSON.stringify([t.map, t.scr, t.sub]));
  await career(); const m2 = await map(), again = await st();
  T.check(n('the next tap: the map at once'), m2 && !again.ask);
  await page.evaluate(() => MenuAtlas.root().querySelector('.atl-back, .dol-back, [data-close]').click()); await page.waitForTimeout(500); const t2 = await st();
  T.check(n('the map\'s back arrow: the title'), !t2.map && t2.scr === 'title', JSON.stringify([t2.map, t2.scr]));
  await page.reload(); await ready(); await career(); const m3 = await map(), r = await st();
  T.check(n('after a reload: the map at once, Hard kept'), m3 && !r.ask && r.diff === 2, JSON.stringify([m3, r.ask, r.diff]));
  T.check(n('no page errors'), errors.length === 0, errors.slice(0, 4).join(' | '));
  await ctx.close();
}

// 3. the difficulty in the career's races, back to the map from a race (given up, driven) and from the garage (its Back, the phone's Back)
const START = { v: 1, on: true, money: 50000, upg: {}, earned: 100, races: 1, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: SOLA, diffIzbran: 1 } };
const karieraVoznika = async (vp, diff) => {
  const o = await openGame(browser, srv.base + '/index.html', { quali: 0, difficulty: diff }, vp, { menu: true, touch: true, init: OSTANE }), t = tools(o.page);
  await t.ready(); await t.save(Object.assign({}, START, { cars: await o.page.evaluate(() => window.__game.carOrder) }));
  await t.career(); await t.map();
  return Object.assign(o, t);
};
async function races() {
  const { page, ctx, errors, map, st, click, career, pic } = await karieraVoznika({ width: 844, height: 390 }, 2);
  const cup = async () => {   // OPEN ROADS on the map, the first cup, its cars, START
    await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="openroads"]').click()); await page.waitForTimeout(400);
    await click('[data-act="kkgo:o-europe"]'); await page.waitForTimeout(400);
    for (let i = 0; i < 4; i++) { await page.evaluate((k) => { const L = document.getElementById('menu-host').shadowRoot.querySelectorAll('.kav-c'); if (L[k]) L[k].click(); }, i); await page.waitForTimeout(100); }
    await click('[data-act="kav-go"]');
    await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track && g.race.cars.length > 1 && ['grid', 'intro', 'lights', 'racing'].includes(g.phase) && document.getElementById('loading').classList.contains('off'); }, null, { timeout: 90000 }).catch(() => {});
    return page.evaluate(() => { const g = window.__game, r = g.race, d = r && r.diff; return { tr: r && r.track && r.track.def.id, diff: d && Array.from(d), champ: JSON.parse(localStorage.getItem('tdgp-champ') || 'null') }; });
  };
  const n0 = (await st()).c.races, h = await cup();
  T.check('a career race with Hard: the cup is Hard', h.champ && h.champ.diff === 2 && h.diff, JSON.stringify([h.tr, h.champ && h.champ.diff, h.diff]).slice(0, 300));
  await page.evaluate(() => window.__game.onAction('to-title')); const back = await map(); await page.waitForTimeout(300);
  T.check('the race given up: the map', back && (await st()).map);
  await page.evaluate(() => { const g = window.__game; g.onAction('champ-quit'); g.onAction('champ-quit'); g.S.difficulty = 0; });   // (the cup given up, the setting on Easy)
  await map(); const l = await cup();
  T.check('the setting on Easy: the next cup is Easy, every rival slower than on Hard (Core.DIFF\'s row: their pace from, to)', l.champ && l.champ.diff === 0 && l.diff && l.diff[0] < h.diff[0] && l.diff[1] < h.diff[1], JSON.stringify([l.tr, l.champ && l.champ.diff, l.diff, h.diff]).slice(0, 300));
  await driveToResults(page, { max: 400 }); await page.waitForTimeout(300); await pic('dirka-4-izid');
  await page.evaluate(() => window.__game.onAction('to-title')); const m = await map(); await page.waitForTimeout(600); await pic('dirka-5-zemljevid-po-dirki');
  const a = await st();
  T.check('the race driven, back: the map, the race counted', m && a.map && a.c.races === n0 + 1, JSON.stringify([a.map, a.c && a.c.races]));
  T.check('races: no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
  await ctx.close();
}
async function garage() {
  const { page, ctx, errors, map, st } = await karieraVoznika({ width: 390, height: 844 }, 1);
  const open = async () => {
    await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="garage"]').click());
    const fr = await (await page.waitForSelector('#garaza:not(.off)', { state: 'attached', timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => window.__garageEmbed && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
    return fr;
  };
  const shut = (ms) => page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: ms || 20000 }).then(() => true, () => false);
  const fr = await open(), g = await st();
  await fr.evaluate(() => { for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); });
  const s1 = await shut(), m1 = await map();
  T.check('GARAGE on the map, its Back: the map again', !g.map && s1 && m1, JSON.stringify([g.map, s1, m1]));
  await open(); await page.waitForTimeout(500);
  let s2 = false; for (let i = 0; i < 3 && !s2; i++) { await page.evaluate(() => history.back()); s2 = await shut(30000); }   // (one step at a time: the garage's own views first; a slow computer needs its time to shut it, a step too many would leave the map)
  const m2 = await map();
  T.check('GARAGE on the map, the phone\'s Back: the map again', s2 && m2, JSON.stringify([s2, m2]));
  await page.evaluate(() => history.back()); await page.waitForTimeout(600); const t = await st();
  T.check('the phone\'s Back on the map: the title', !t.map && t.scr === 'title', JSON.stringify([t.map, t.scr]));
  T.check('garage: no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
  await ctx.close();
}

// 4 to 7: careers already in the storage
async function saved() {
  const { page, ctx, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, difficulty: 1 }, { width: 844, height: 390 }, { menu: true, touch: true });
  const { ready, map, st, career, click, save } = tools(page);
  await ready();
  const one = await page.evaluate(() => { const g = window.__game; return { all: g.carOrder.length, cars: g.carOrder.slice(0, 2), S: g.S.career }; });
  const C = (o) => Object.assign({ v: 1, on: true, money: 7300, cars: one.cars, upg: {}, earned: 0, races: 0, wins: 0 }, o);
  const pot = (o) => Object.assign({ stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} }, o);
  const zv = (c) => ((c.pot || {}).sola || []).join().replace(/(,?0)+$/, '');   // (the game keeps the stars without the zeros at the end)
  const kept = (a, b) => a && a.money === b.money && b.cars.every(k => a.cars.includes(k)) && a.races === b.races && a.wins === b.wins && a.earned === b.earned && zv(a) === zv(b);
  for (const [ime, c] of [['with progress', C({ earned: 5000, races: 12, wins: 3, pot: pot({ sola: SOLA }) })], ['of before 1.0 (no path, no race yet)', C({})]]) {
    await save(c); await career(); const m = await map(), s = await st();
    T.check('a career ' + ime + ': the map at once, no question, nothing lost', m && !s.ask && kept(s.c, c) && s.diff === 1, JSON.stringify(s.c));
  }
  { const c = C({ on: false, earned: 5000, races: 12, wins: 3, pot: pot({ sola: SOLA }) });
    await save(c); await career(); const m = await map(), s = await st();
    T.check('a career switched off with races driven: no question, on again, nothing lost', m && !s.ask && s.c.on === true && kept(s.c, c), JSON.stringify(s.c)); }
  { const c = C({ on: false, pot: pot({ sola: [75, 50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }) });
    await save(c); await career(); const a = await st();
    await click('.sheet.knova [data-act="close-sheet"]'); await page.waitForTimeout(150); const b = await st();
    T.check('a career only for the garage (off, nothing driven): asked; Back changes nothing', a.ask && !a.map && !b.ask && b.c.on === false && kept(b.c, c), JSON.stringify(b.c));
    await career(); await click('[data-act="kzdiff:0"]'); await click('[data-act="kzstart"]'); const m = await map(), s = await st();
    T.check('Start career there: the map, Easy, the money, the cars and the school\'s stars kept', m && s.c.on === true && s.diff === 0 && kept(s.c, c), JSON.stringify(s.c)); }
  // 6. nothing of the deleted screens
  { await save(null); const s = await page.evaluate(() => { const r = document.getElementById('menu-host').shadowRoot, bad = '[data-act="kpot"],[data-act="game:to-champ"],[data-act="game:to-champ-nu"],[data-act="game:to-career"],[data-act="game:to-school"],[data-act="game:to-stats"],[data-act="to-career"],[data-act="to-stats"],[data-act="career-toggle"],[data-act="career-reset"]';
      return { menu: r.querySelectorAll(bad).length, page: document.querySelectorAll(bad + ',#s-career,#s-school,#s-stats').length, car: r.querySelector('[data-act="career"]').textContent.trim() }; });
    T.check('the deleted screens have no button and no section; the tile says what is there', !s.menu && !s.page && /Races, garage, school/.test(s.car), JSON.stringify(s)); }
  // 7. Single race without a career: every car, nothing counted
  { const a = await page.evaluate(async () => { const g = window.__game; document.getElementById('menu-host').shadowRoot.querySelector('[data-act="single"]'); const owned = g.carOrder.length; return { owned, career: localStorage.getItem('tdgp-career') }; });
    await page.evaluate(() => window.__game.onAction('start')); await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.cars && g.race.cars.length && ['grid', 'intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: 90000 }).catch(() => {});
    const b = await page.evaluate(() => { const g = window.__game; return { race: !!(g.race && g.race.track), phase: g.phase, career: localStorage.getItem('tdgp-career'), diff: g.race && g.race.diff[1] }; });
    T.check('Single race without a career: it starts, no career made', a.owned === one.all && !a.career && b.race && !b.career && b.diff > 0, JSON.stringify([a, b])); }
  T.check('saved careers: no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
  await ctx.close();
}

// 8. outside the career every car is the player's (the user, 30. 12. 2026: buying cars is of the career alone): a career with one car and little
// money; Single race's garage has no coins, no price and nothing to buy or rent; a car not bought there, painted, with a part, races to the end; the
// career's money, cars and races stay; its own garage sells as before, and after a career race the car screen outside is free again
const ENA = (o) => Object.assign({ v: 1, on: true, money: 7300, cars: ['levs'], upg: {}, earned: 5000, races: 12, wins: 3, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: SOLA, diffIzbran: 1 } }, o);
const garInfo = (fr) => fr.evaluate(() => { const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0, G = window.__garage, $ = (i) => document.getElementById(i);
  return { car: G.S.car, coins: vis($('g-cr')), rent: vis($('g-rent')), go: $('g-go').textContent.trim(), modes: vis($('g-modes')), sub: $('g-sub').textContent, owned: G.ORDER.filter(id => G.S.cars[id] && G.S.cars[id].own).length, all: G.ORDER.length }; });
const garOdpri = async (page) => { const fr = await (await page.waitForSelector('#garaza:not(.off)', { state: 'attached', timeout: 60000 })).contentFrame();
  await fr.waitForFunction(() => window.__garageEmbed && window.__garageEmbed.shown && window.__garage && Garage3D.ready, null, { timeout: 180000 }); await fr.evaluate(() => { window.__garage.hold = true; }); return fr; };
const garZapri = (page) => page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 60000 });
const bistvo = (c) => c && [c.money, c.cars, c.races, c.wins, c.earned, c.upg && Object.keys(c.upg).length, c.garage, c.skoda];
async function free() {
  for (const [ime, vp] of [['pokonci', { width: 390, height: 844 }], ['lezece', { width: 844, height: 390 }]]) {
    const { page, ctx, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, difficulty: 1, damage: 2, lang: 'en' }, vp, { menu: true, touch: true, init: OSTANE, context: { deviceScaleFactor: SHOTS ? 2 : 1 } });
    const { ready, map, st, career, click, save, pic } = tools(page), n = (s) => 'free ' + ime + ': ' + s;
    await ready(); await save(ENA()); const c0 = (await st()).c;
    await click('[data-act="single"]'); await page.waitForTimeout(600); await pic(ime + '-6-single-race');
    await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('[data-act="garage"]').click());
    const fr = await garOdpri(page);
    await fr.evaluate(() => { const G = window.__garage; if (G.S.car !== 'ris') { G.pickCar('ris'); G.advance(6); } });
    const gd = await fr.evaluate(() => { const e = document.getElementById('g-guide'), t = []; for (let i = 0; i < 8 && e.querySelector('button'); i++) { t.push(e.textContent); window.__garage.guide(i + 1); } window.__garage.guide(99); return t; });
    T.check(n('the guide says nothing of prices, buying or renting'), gd.length === 6 && !/price|sale|rent/i.test(gd.join(' ')), JSON.stringify(gd));
    const g = await garInfo(fr); await fr.waitForTimeout(400); await pic(ime + '-7-garaza-prosto');
    T.check(n('the garage has every car, no coins, no rent, no Buy, no trial profiles'), g.car === 'ris' && g.owned === g.all && !g.coins && !g.rent && !g.modes && /^(Izberi|Choose|Select)/.test(g.go), JSON.stringify(g));
    await fr.evaluate(() => { const G = window.__garage; G.openMenu({ el: 'vzmeti', key: 'vzmeti' }); }); await fr.waitForTimeout(500); await pic(ime + '-8-garaza-deli');
    const m = await fr.evaluate(() => document.getElementById('g-menu').textContent);
    T.check(n('a part\'s menu has no price'), m.length > 10 && !/\d[.,]\d{3}|🪙/.test(m), m.slice(0, 300));
    await fr.evaluate(() => { const G = window.__garage; G.closeMenu(); G.paintNow(2); G.fit('vzmeti', [3, 3]); G.advance(8); document.getElementById('g-go').click(); for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); });
    await garZapri(page); await page.waitForTimeout(500); await pic(ime + '-9-single-race-ris');
    const y = await page.evaluate(() => { const g = window.__game; return { car: Core.MODELS[g.S.car].id, txt: document.getElementById('menu-host').shadowRoot.querySelector('[data-act="garage"]').getAttribute('aria-label') }; });
    T.check(n('back in the menu with it: nothing of »not in your garage«'), y.car === 'ris' && !/not in your/.test(y.txt), JSON.stringify(y));
    await page.evaluate(() => { window.__game.S.laps = 1; window.__game.onAction('start'); });
    await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.player && ['grid', 'intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: 90000 });
    const r = await page.evaluate(() => { const P = window.__game.race.player; return { id: P.m.id, color: P.color, deli: P.deli }; });
    T.check(n('it races, painted and with its part'), r.id === 'ris' && JSON.stringify(r.deli || '').includes('vzmeti'), JSON.stringify(r));
    if (ime === 'pokonci') { await driveToResults(page, { max: 400 }); await page.waitForTimeout(300); await pic(ime + '-10-izid'); }
    await page.evaluate(() => window.__game.onAction('to-title')); await page.waitForTimeout(400);
    const c1 = (await st()).c;
    T.check(n('the career is as it was: money, cars, races, garage, damage'), same(bistvo(c0), bistvo(c1)), JSON.stringify([bistvo(c0), bistvo(c1)]).slice(0, 600));
    // the career's own garage sells as before
    await career(); await map(); await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="garage"]').click());
    const fk = await garOdpri(page); await fk.evaluate(() => { const G = window.__garage; if (G.S.car !== 'ris') { G.pickCar('ris'); G.advance(6); } });
    const k = await garInfo(fk); await fk.waitForTimeout(300); await pic(ime + '-11-garaza-kariere');
    T.check(n('the career\'s garage: one car, its coins, Buy with a price'), k.owned === 1 && k.coins && /Buy.*85,000/.test(k.go), JSON.stringify(k));
    await fk.evaluate(() => { for (let i = 0; i < 4 && window.__garageEmbed.shown; i++) window.__garageEmbed.back(); }); await garZapri(page); await map();
    T.check(n('no page errors'), errors.length === 0, errors.slice(0, 4).join(' | '));
    await ctx.close();
  }
}

// 9. Settings' New career: asked first; No: nothing; Yes: the career gone, the records and the rest kept, the question of the difficulty, the map;
// without a career no question before it; no such row from the pause
async function anew() {
  for (const [ime, vp] of [['pokonci', { width: 390, height: 844 }], ['lezece', { width: 844, height: 390 }]]) for (const lang of ['sl', 'en']) {
    const { page, ctx, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, difficulty: 1, lang }, vp, { menu: true, touch: true, init: OSTANE, context: { deviceScaleFactor: SHOTS ? 2 : 1 } });
    const { ready, map, st, click, save, pic } = tools(page), n = (s) => 'new career ' + ime + ' ' + lang + ': ' + s;
    let ask = [], yes = false; page.on('dialog', (d) => { ask.push(d.message()); return yes ? d.accept() : d.dismiss(); });
    await ready(); await save(ENA({ garage: { cars: { levs: { color: 0x1c5fd6, cond: {}, have: {} } } } }));
    await page.evaluate(() => { localStorage.setItem('tdgp-records-t', 'x'); localStorage.setItem('tdgp-best-t', '1'); });
    const others = () => page.evaluate(() => Object.keys(localStorage).filter(k => /^tdgp-/.test(k) && !/^tdgp-(career|settings|champ|prosto|skoda)/.test(k)).sort().map(k => k + '=' + localStorage.getItem(k)));
    const c0 = (await st()).c, o0 = await others();
    await page.evaluate(() => window.__game.onAction('to-settings')); const B = '#kariera-znova-row [data-act="kariera-znova"]';
    await page.waitForSelector(B, { timeout: 20000 }); await page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center' }), B); await page.waitForTimeout(300); await pic(ime + '-12-nastavitve-' + lang);
    const row = await page.evaluate((q) => { const b = document.querySelector(q), r = b.getBoundingClientRect(); return { txt: b.closest('.row').textContent, inn: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, w: r.width }; }, B);
    T.check(n('the row in the settings, its button on the screen'), row.inn && row.w > 40 && (lang === 'en' ? /New career.*Start again/ : /Nova kariera.*Začni znova/).test(row.txt), JSON.stringify(row));
    await page.click(B); await page.waitForTimeout(300); const a = await st();
    T.check(n('it asks, with the warning; No changes nothing'), ask.length === 1 && (lang === 'en' ? /career/i : /karier/i).test(ask[0]) && same(bistvo(a.c), bistvo(c0)) && a.game === 'settings', JSON.stringify([ask, a.game, a.c]).slice(0, 500));
    yes = true; await page.click(B); await page.waitForTimeout(900); const b = await st(); await pic(ime + '-13-vprasanje-' + lang);
    T.check(n('Yes: the question of the difficulty, the old career gone'), ask.length === 2 && b.ask && !b.map && b.c && !b.c.on && !b.c.races && b.c.cars.length === 1 && !(b.c.pot.sola || []).some(x => x) && !b.c.garage, JSON.stringify(b).slice(0, 500));
    await click('[data-act="kzdiff:0"]'); await click('[data-act="kzstart"]'); const m = await map(), s = await st();
    T.check(n('Start career: the map, a new career, Easy'), m && s.c.on && s.diff === 0 && !s.c.races && !s.c.earned && s.c.pot.stopnja === 1, JSON.stringify([m, s.diff, s.c]).slice(0, 500));
    T.check(n('the records and the rest are as they were'), same((await others()).filter(k => o0.some(o => o.split('=')[0] === k.split('=')[0])), o0), JSON.stringify([o0, await others()]).slice(0, 600));
    if (ime === 'pokonci' && lang === 'sl') {
      await save(null); ask = []; await page.evaluate(() => window.__game.onAction('to-settings')); await page.waitForSelector(B); await page.click(B); await page.waitForTimeout(600); const z = await st();
      T.check(n('without a career: the difficulty at once, no warning'), !ask.length && z.ask, JSON.stringify([ask, z.ask]));
      await click('.sheet.knova [data-act="close-sheet"]');
      await page.evaluate(() => window.__game.onAction('start')); await page.waitForFunction(() => window.__game.phase === 'racing' || window.__game.phase === 'lights', null, { timeout: 120000 });
      await page.evaluate(() => { window.__game.pause(); window.__game.onAction('to-settings'); }); await page.waitForTimeout(300);
      const p = await page.evaluate(() => ({ scr: window.__game.screen, row: document.getElementById('kariera-znova-row').getClientRects().length }));
      T.check(n('the settings from the pause: no such row'), p.scr === 'settings' && !p.row, JSON.stringify(p));
    }
    T.check(n('no page errors'), errors.length === 0, errors.slice(0, 4).join(' | '));
    await ctx.close();
  }
}

const PARTS = { pokonci: () => first('pokonci', { width: 390, height: 844 }, true), lezece: () => first('lezece', { width: 844, height: 390 }, true),
  racunalnik: () => first('racunalnik', { width: 1891, height: 887 }, false), shranjene: saved, dirka: races, garaza: garage, prosto: free, znova: anew };
try {
  for (const k of Object.keys(PARTS)) if (!KJE.length || KJE.includes(k)) await PARTS[k]();
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
