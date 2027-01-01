// The garage's button Dirkaj (P2 and P2b, 1. 1. 2027: js/garage.js dirkaj, js/garage3d.js odpelji, js/game.js __garageDirka, __garageOdpeljan):
//  1. the buttons upright, lying down and on a computer: Izberi progo and Dirkaj, or Kupi with its price in the same place, Najemi and Kupi as a pair, the arrow back at the top left; each a finger's size, its words whole, no price broken, none over another
//  2. Dirkaj tapped twice: the car drives out forwards through the door, the page's buttons away, the race's track loads meanwhile; the garage passes
//     softly into the race (one race, the garage's car, the track last selected)
//  3. the garage again after the race: the car, the colour wells and the buttons back; Dirkaj and a tap meanwhile: the race at once
//  4. a track of the full game only: on to the tracks, no drive out
//  5. a car not the player's (the career): Izberi progo only says to buy or rent it first; Kupi buys, then Dirkaj is there
//  6. garaza.html on its own: Dirkaj opens the game in the race
//   node tests/browser/garaza-dirkaj.test.mjs
// @run 240 s
// @run with ^js\/(garage|garage3d|game|nalaganje)\.js$
// @run with ^css\/garage\.css$
import { serve, launch, openGame, checker } from './lib.mjs';
import { tapsAgain } from './dotik.mjs';

const T = checker('garaza-dirkaj'), J = JSON.stringify;
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', tower: 2, track: 'pembrey', crV: 0, intro: 2, carV: 3, carId: 'levs', laps: 1 };
const CAREER = { v: 2, on: true, money: 900000, cars: ['levs', 'ris'], upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
const GAR = { v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 9, demo: false };
const init = 'if (!localStorage.getItem("t-gd")) { localStorage.setItem("t-gd", "1"); for (const [k, v] of ' + J([['tdgp-settings', J(SET)], ['tdgp-career', J(CAREER)], ['apex-garage', J(GAR)]]) + ') localStorage.setItem(k, v); }';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 860 }, { menu: true, init });
  const menuUp = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 90000 });
  const inMenu = () => page.waitForFunction(() => window.__game.screen === 'title' && !window.__game.race && window.Menu && Menu.ready, null, { timeout: 60000 }).catch(async (e) => { console.log(await page.evaluate(() => JSON.stringify({ s: __game.screen, r: !!__game.race, m: Menu.ready, h: !!document.getElementById('menu-host'), i: [...document.getElementById('menu-host').shadowRoot.querySelectorAll('.scr')].map(x => x.id) }))); throw e; });
  let fr = null;
  const garage = async (go) => { await go(); fr = await (await page.waitForSelector('#garaza:not(.off)', { state: 'attached', timeout: 90000 })).contentFrame();
    await fr.waitForFunction(() => window.__garage && window.__garageEmbed && window.__garageEmbed.shown && Garage3D.ready && document.getElementById('g-load').classList.contains('done'), null, { timeout: 180000 }); };
  const yardCar = () => page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  const inRace = () => page.waitForFunction(() => { const g = window.__game, f = document.getElementById('garaza'); return g && g.race && g.race !== window.__old && g.race.player && !g.race.noPlayer && (!f || f.classList.contains('off')); }, null, { timeout: 150000 }).then(() => true, () => false);
  const race = () => page.evaluate(() => { const g = window.__game; return { car: g.race && g.race.player && g.race.player.m.id, track: g.race && g.race.track.def.id, phase: g.phase, cls: (document.getElementById('garaza') || {}).className }; });
  const pick = (id) => fr.evaluate((id) => { const g = window.__garage; g.pickCar(id); g.advance(6); }, id);

  // 2. from the menu's track step
  await menuUp(); await page.click('[data-act="single"] >> visible=true'); await garage(yardCar);
  await page.evaluate(() => { const f = document.getElementById('garaza'), t0 = performance.now(); window.__cls = [f.className]; new MutationObserver(() => { const c = f.className; if (c !== __cls[__cls.length - 1]) __cls.push(c); }).observe(f, { attributes: true, attributeFilter: ['class'] });
    window.__zac = 0; const G = window.__game; let was = G.race; window.__rt = setInterval(() => { if (G.race && G.race !== was) { was = G.race; __zac++; } }, 20); });
  await fr.evaluate(() => { const r = Garage3D.cur.root, L = window.__pot = []; const w = () => { const u = (s) => { const e = document.querySelector(s), c = getComputedStyle(e); return +c.opacity * (c.pointerEvents === 'none' ? 0.5 : 1); }; if (document.body.classList.contains('odhod')) L.push({ x: +r.position.x.toFixed(2), z: +r.position.z.toFixed(2), foot: u('.g-foot'), back: u('#g-nazaj') }); requestAnimationFrame(w); }; w(); });
  await page.evaluate(() => { window.__game.S.track = 'jezero'; }); await fr.dblclick('#g-go');
  const ok2 = await inRace(), r2 = await race(), cls = await page.evaluate(() => { clearInterval(__rt); return { c: __cls, n: __zac }; });
  const pot = await fr.evaluate(() => window.__pot), far = pot.length ? Math.hypot(pot[pot.length - 1].x - pot[0].x, pot[pot.length - 1].z - pot[0].z) : 0;
  T.check('Dirkaj tapped twice: one race, in the garage\'s car on the track last selected', ok2 && r2.car === 'levs' && r2.track === 'jezero' && cls.n === 1, J({ ok2, r2, cls }));
  T.check('... before it the car drives out (over 5 m), the page\'s buttons away', pot.length > 4 && far > 5 && pot[pot.length - 1].foot < 0.51 && pot[pot.length - 1].back < 0.51, J({ n: pot.length, far, a: pot[0], b: pot[pot.length - 1] }));
  T.check('... and the garage passes softly into it (its picture fades, then away)', cls.c.some(c => /mehko/.test(c)) && /\boff\b/.test(cls.c[cls.c.length - 1]), J(cls.c));

  // 3. the garage again
  await act('to-title'); await inMenu(); await tapsAgain(page); await act('to-car'); await page.waitForFunction(() => window.__game.screen === 'car', null, { timeout: 30000 });
  await garage(() => act('car-garage'));
  const g3 = await fr.evaluate(() => { window.__garage.advance(1); const r = Garage3D.cur.root, g = document.getElementById('g-go').getBoundingClientRect(), o = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2); let w = 0, hid = 0; Garage3D.scene.traverse(m => { if (m.name === 'wells' || (m.userData && m.userData.well != null)) { w++; if (!m.visible) hid++; } });
    return { x: +r.position.x.toFixed(2), z: +r.position.z.toFixed(2), yaw: +r.rotation.y.toFixed(3), odhod: document.body.classList.contains('odhod'), free: !!o && !!o.closest('#g-go'), act: document.getElementById('g-go').dataset.act, w, hid }; });
  T.check('the garage after the race: the car back on its place, the buttons there', Math.hypot(g3.x - (pot[0] || {}).x, g3.z - (pot[0] || {}).z) < 0.05 && !g3.odhod && g3.free && g3.act === 'dirkaj' && !g3.hid, J({ g3, z: pot[0] }));
  await page.evaluate(() => { window.__old = window.__game.race; window.__game.S.track = 'jezero'; }); await pick('ris'); const x3 = await fr.evaluate(() => { const r = document.getElementById('g-stage').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
  await fr.click('#g-go'); await page.waitForTimeout(900); const t3 = Date.now(); if (await fr.evaluate(() => document.body.classList.contains('odhod'))) await page.mouse.click(...x3);
  const ok3 = await inRace(), r3 = await race(); T.check('Dirkaj again, in another car, a tap meanwhile: the race', ok3 && r3.car === 'ris' && r3.track === 'jezero', J({ r3, ms: Date.now() - t3 }));

  // 4. a track of the full game only (the game's own word for it: js/game.js zaklenjena)
  await act('to-title'); await inMenu(); await tapsAgain(page);
  await garage(() => act('car-garage'));
  const g4 = await page.evaluate(() => { const was = MENU.zaklenjena, w = document.getElementById('garaza').contentWindow; MENU.zaklenjena = () => true; w.document.getElementById('g-go').click(); MENU.zaklenjena = was; return { odhod: w.document.body.classList.contains('odhod') }; });
  await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 15000 }).catch(() => null);
  T.check('a track of the full game only: on to the choice of a track, no drive out', !g4.odhod && await page.evaluate(() => window.__game.screen === 'track' && document.getElementById('garaza').classList.contains('off')), J(g4));

  // 1. the buttons, on the garage's own page (the career's: a car for sale, one for rent too, one the player's)
  const p2 = await (await browser.newContext({ viewport: { width: 412, height: 860 } })).newPage(), err2 = []; p2.setDefaultTimeout(180000); p2.on('pageerror', e => err2.push(e.message)); await p2.addInitScript(init);
  const own = async () => { await p2.waitForFunction(() => window.__garage && Garage3D.ready && document.getElementById('g-load').classList.contains('done')); await p2.evaluate(() => { window.__garage.hold = true; }); };
  await p2.goto(srv.base + '/garaza.html?car=levs&progaId=pembrey&progaIme=Pembrey&drzava=' + encodeURIComponent('Združeni arabski emirati')); await own();
  const cars = await p2.evaluate(() => { const g = window.__garage, L = g.ORDER.filter(id => !g.S.cars[id].own).sort((a, b) => Core.CAREER.car[b] - Core.CAREER.car[a]); return { levs: 'levs', buy: L[0], rent: g.cabinet()[1], cheap: L[L.length - 1] }; });
  const bad = [], seen = {};
  for (const [w, h] of [[360, 640], [412, 860], [640, 360], [844, 390], [1024, 768], [1440, 900]]) { await p2.setViewportSize({ width: w, height: h });
    for (const k of ['levs', 'buy', 'rent']) { await p2.evaluate((id) => { const g = window.__garage; g.pickCar(id); g.advance(4); }, cars[k]); await p2.waitForTimeout(80);
      for (const lang of ['sl', 'en']) { const o = await p2.evaluate((lang) => { if (window.__garage.S.lang !== lang) window.__garage.onAct('lang'); const V = {}, no = [];
        for (const id of ['g-nazaj', 'g-track', 'g-rent', 'g-go', 'g-prev', 'g-next']) { const e = document.getElementById(id), r = e.getBoundingClientRect(); if (e.hidden || !r.width) continue; V[id] = [r.left, r.top, r.right, r.bottom].map(Math.round);
          if (Math.min(r.width, r.height) < 43.5) no.push(id + ' small'); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) no.push(id + ' out'); if (/track|rent|go/.test(id) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) no.push(id + ' cut');
          const m = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (!m || !e.contains(m)) no.push(id + ' covered');
          const s = e.querySelector('small'); if (s) { const q = document.createRange(); q.selectNodeContents(s); if (new Set([...q.getClientRects()].filter(c => c.width > 2).map(c => Math.round((c.top + c.bottom) / 2 / 8))).size > 2 || s.getBoundingClientRect().height > 30) no.push(id + ' price broken'); } }
        const K = Object.keys(V); for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = V[K[i]], b = V[K[j]]; if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1) no.push(K[i] + ' over ' + K[j]); }
        if (V['g-nazaj'][0] > 40 || V['g-nazaj'][1] > innerHeight * .2) no.push('back not at the top left');
        return { V, no, go: document.getElementById('g-go').textContent.replace(/\u00a0/g, ' '), act: document.getElementById('g-go').dataset.act }; }, lang);
        const key = `${w}×${h} ${lang} ${k}`; seen[key] = o.V['g-go']; if (o.no.length || o.act !== (k === 'levs' ? 'dirkaj' : 'buy') || (k === 'rent') !== !!o.V['g-rent'] || (k === 'rent') === !!o.V['g-track']) bad.push(key + ': ' + J(o)); } }
    for (const l of ['sl', 'en']) { const a = seen[`${w}×${h} ${l} levs`], b = seen[`${w}×${h} ${l} buy`]; if (a.some((x, i) => Math.abs(x - b[i]) > 1)) bad.push(`${w}×${h}: Kupi not where Dirkaj is ${a} ${b}`); } }
  T.check('the buttons in six windows, Slovenian and English: a finger\'s size, whole, no price broken, none over another; Kupi where Dirkaj is; the arrow back at the top left', !bad.length, bad.slice(0, 5).join(' || '));

  // 5. a car not the player's
  await p2.setViewportSize({ width: 412, height: 860 }); await p2.evaluate((id) => { const g = window.__garage; if (g.S.lang !== 'sl') g.onAct('lang'); g.pickCar(id); g.advance(4); }, cars.cheap);
  const url = p2.url(); await p2.click('#g-track', { force: true }); const n5 = await p2.evaluate(() => ({ says: document.getElementById('g-toast').classList.contains('on') && document.getElementById('g-toast').textContent, dim: document.getElementById('g-track').classList.contains('not') }));
  await p2.evaluate(() => { const g = document.getElementById('g-go'); g.click(); g.click(); }); const b5 = await p2.evaluate(() => ({ own: __garage.S.cars[__garage.S.car].own, act: document.getElementById('g-go').dataset.act, odhod: document.body.classList.contains('odhod'), dim: document.getElementById('g-track').classList.contains('not') }));
  T.check('a car not the player\'s: Izberi progo dimmed, says to buy or rent it first, the page stays; Kupi tapped twice buys it, no drive out by the second tap; then Dirkaj', /Najprej kupi ali najemi avto/.test(n5.says) && n5.dim && p2.url() === url && b5.own && b5.act === 'dirkaj' && !b5.odhod && !b5.dim, J({ n5, b5 }));

  // 6. the page by itself
  await p2.evaluate(() => { __garage.pickCar('levs'); __garage.advance(4); __garage.hold = false; }); await p2.waitForTimeout(800); await p2.click('#g-go');
  const ok6 = await p2.waitForFunction(() => window.__game && __game.race && __game.race.player && !__game.race.noPlayer, null, { timeout: 150000 }).then(() => true, () => false);
  T.check('garaza.html on its own: Dirkaj opens the game in the race, with that car on the track selected', ok6 && await p2.evaluate(() => __game.race.player.m.id === 'levs' && __game.race.track.def.id === 'pembrey'), p2.url().replace(srv.base, ''));
  T.check('no page errors', !errors.length && !err2.length, [...errors, ...err2].slice(0, 5).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
