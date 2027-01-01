// Šola vožnje · Nazaj after the school is done (the review of 25. 12.): the whole drive through the 19 rings, then »Nazaj« clicked with the
// mouse at 1280×800 and 390×844, from the career's map (SCHOOL → START): the results close and the map is there again; with no career
// going on the title. The error tool (js/napake.js, on as in the game) never asks »Želiš shraniti to igro …«: its question
// was under the results (z-index 26 and 30), so Nazaj seemed dead. At the start no »DIRKA NA VRH!«, the text of a race.
// The car is put before each ring and driven through it (sola-vozila.test.mjs drives the whole road); the recording is longer than the 40
// samples the question needs.
//   node tests/browser/sola-nazaj.test.mjs   (SHOTS=<folder>: pictures of the end and of the menu after it)
// @run 110 s
// @run with ^js/sola\.js$|^js/sola/(izid|do-cilja|vodenje)\.js$|^css/sola\.css$|^js/napake\.js$|^css/napake\.css$
import { serve, launch, openGame, checker, NAV_MS } from './lib.mjs';

const T = checker('sola-nazaj');
const SHOTS = process.env.SHOTS || '';
const srv = await serve();
const browser = await launch();

// the drive: every text of the game's big message from the start on, then ring after ring
async function drive(page) {
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: NAV_MS });
  return page.evaluate(async () => {
    const g = window.__game, V = SolaVodenje, frame = () => new Promise((r) => requestAnimationFrame(r)), end = () => !!document.getElementById('sola-izid');
    for (let i = 0; i < 40 && g.phase !== 'racing'; i++) { g.sim(0.5, false, 0, 0, 0); await frame(); }
    for (let i = 0; i < 80 && !end(); i++) {
      const P = g.race.player, T = g.race.track, r = V.cilj(); if (!r) { g.sim(0.2, false, 0, 0, 0); await frame(); continue; }
      const k = Math.max(0, Math.min(T.N - 1, Math.round(r.s / T.ds))), h = T.hd[k]; P.place(r.x - 5 * Math.cos(h), r.z - 5 * Math.sin(h), h);
      for (let j = 0; j < 30 && V.cilj() === r && !end(); j++) g.sim(0.1, false, 0, P.speed < 6 ? 0.8 : 0, 0);
      await frame();
    }
    return { end: end(), sum: (document.querySelector('#sola-izid .sola-sum') || {}).textContent, phase: g.phase, tool: Napake.nast.on !== false, asked: !!document.getElementById('nk-vpr') };
  });
}
const nazaj = async (page) => { const b = await page.locator('#sola-izid [data-act="to-school"]').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const after = async (page, there) => { await page.waitForFunction(there, null, { timeout: NAV_MS }).catch(() => {});
  await page.waitForFunction(() => document.getElementById('loading').classList.contains('off'), null, { timeout: NAV_MS }).catch(() => {});   // (the menu's own track loads first)
  return page.evaluate(() => ({ asked: !!document.getElementById('nk-vpr'), izid: !!document.getElementById('sola-izid'), screen: window.__game.screen, map: !!(window.MenuAtlas && MenuAtlas.isOpen()), loading: !document.getElementById('loading').classList.contains('off'), cur: !!Sola.cur })); };

async function run(vp) {
  const name = vp.width + '×' + vp.height, shot = (n) => (SHOTS ? page.screenshot({ path: SHOTS + '/' + vp.width + '-' + n + '.png' }) : null);
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, quality: 'normal', shadows: 0, camera: 'chase' }, vp, { menu: true, touch: vp.width < 600 });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: NAV_MS });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 4200, cars: window.__game.carOrder, upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })));
  await page.reload(); await ready();
  await page.evaluate(() => { const m = document.getElementById('h-msg'), seen = window.__msgs = []; new MutationObserver(() => { if (m.textContent && seen[seen.length - 1] !== m.textContent) seen.push(m.textContent); }).observe(m, { childList: true, subtree: true, characterData: true }); });

  // 1. from the career's map
  await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS });
  await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: NAV_MS });
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="school"]').click()); await page.waitForTimeout(500);
  await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog [data-act="kkgo:sola"]').click());
  const d = await drive(page); await page.waitForTimeout(300); await shot('konec');
  T.check(name + ': the whole drive, 19 / 19 rings, the results, no question over them', d.end && d.sum === '19 / 19' && d.phase === 'done' && d.tool && !d.asked, JSON.stringify(d));
  const m = await page.evaluate(() => window.__msgs.slice());
  T.check(name + ': no »DIRKA NA VRH!« (RACE TO THE TOP!) at the start', !m.some((t) => /NA VRH|TO THE TOP/.test(t)), JSON.stringify(m));
  await nazaj(page);
  const a = await after(page, () => !document.getElementById('sola-izid') && window.MenuAtlas && MenuAtlas.isOpen()); await page.waitForTimeout(700); await shot('nazaj');
  T.check(name + ': one click on Nazaj: no question, the results closed, the career\'s map', !a.asked && !a.izid && a.map && !a.loading && !a.cur, JSON.stringify(a));

  // 2. with no career going on: the title
  await page.evaluate(() => { document.getElementById('nk-vpr')?.remove(); window.__game.onAction('to-title'); });
  await page.waitForFunction(() => !Core.TRACKS.some((d) => d.id === 'sola'), null, { timeout: NAV_MS });
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('tdgp-career')); c.on = false; localStorage.setItem('tdgp-career', JSON.stringify(c)); });
  await page.reload(); await ready();
  await page.evaluate(() => { window.__game.onAction('sola-go'); });
  const d2 = await drive(page); await nazaj(page);
  const b = await after(page, () => !document.getElementById('sola-izid') && window.__game.screen === 'title' && !Sola.cur);
  T.check(name + ': with no career going on: Nazaj opens the title, no question', d2.end && !b.asked && !b.izid && !b.loading && !b.map && b.screen === 'title', JSON.stringify([d2, b]));
  T.check(name + ': no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.close();
}
try {
  await run({ width: 1280, height: 800 });
  await run({ width: 390, height: 844 });
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
