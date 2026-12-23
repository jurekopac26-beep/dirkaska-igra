// Šola vožnje T1 (the frame): the school's own drive, a hidden track (js/tracks/sola.js, hidden: true, on no list) started from its card
// on the Šola vožnje screen. The card under the four lessons starts the drive on the flat world (World.ext.sola, the track's free map);
// the player drives it with the keys (no key: the car stays; the autopilot is the tests' only); the world's per-frame hook counts the
// frame (Sola.info); 14 s on the autopilot keep the car on finite ground; Izhod (to-title) goes back to the title, the track Jezero again and
// sola out of Core.TRACKS; sola on none of the track menu's cards; Jezero and Toskana still start and run.
//   node tests/browser/sola.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('sola');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', line: 0, autoGas: 0 }, { width: 390, height: 844 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);

  // 1. the school's screen: the four lessons as before and the drive's own card
  await act('to-school');
  const sc = await page.evaluate(() => ({ screen: window.__game.screen, lessons: document.querySelectorAll('#school-list .sch').length,
    card: document.querySelectorAll('#school-list .sola-card').length, btn: !!document.querySelector('#school-list [data-act="sola-go"]'),
    inTracks: Core.TRACKS.some(d => d.id === 'sola') }));
  T.check('the Šola vožnje screen: the four lessons and one card of the drive with its button; sola not in Core.TRACKS before the drive',
    sc.screen === 'school' && sc.lessons === 4 && sc.card === 1 && sc.btn && !sc.inTracks, JSON.stringify(sc));

  // 2. the card starts the drive on the flat world
  await page.evaluate(() => window.__game.onAction('sola-go', document.querySelector('[data-act="sola-go"]')));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && g.phase === 'intro'; }, null, { timeout: 90000 });
  const st = await page.evaluate(() => { const g = window.__game, t = g.race.track;
    return { free: Array.isArray(t.free) && t.free.length === 4, cur: Sola.cur === 'sola' || !!Sola.cur, theme: t.def.theme, hidden: !!t.def.hidden,
      laps: g.race.laps, cars: g.race.cars.length, flat: t.ground2 ? t.ground2(t.px[100], t.pz[100]) : null }; });
  T.check('the card starts the drive: the track sola (theme sola, hidden), its free map, one lap, flat ground',
    st.free && st.cur && st.theme === 'sola' && st.hidden && st.laps === 1 && st.cars >= 1 && st.flat === 0, JSON.stringify(st));
  // 2b. the player drives (Input: the keyboard here): nothing moves the car without a key; the gas key moves it. The waits
  //     are on the game's state, not on the clock: a frame counts at most 0.1 s of the race, so a slow machine gets less race into a second.
  //     The world's per-frame hook (dyn.afterCam → Sola.frame) runs: Sola.info() counts the last frame's draw calls and vertices.
  await page.evaluate(() => Sola.info());
  await page.waitForFunction(() => window.__game.phase === 'racing', null, { timeout: 60000 });
  const rd = () => page.evaluate(() => { const P = window.__game.race.player; return { s: +P.q.s.toFixed(2), v: +P.speed.toFixed(2) }; });
  const r0 = await rd(), t0 = await page.evaluate(() => window.__game.race.time);
  await page.waitForFunction((t0) => window.__game.race.time >= t0 + 1.5, t0, { timeout: 60000 }); const r1 = await rd();   // (1.5 s of the race)
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction((s) => { const P = window.__game.race.player; return P.speed > 3.1 && P.q.s - s > 3.1; }, r1.s, { timeout: 60000 }).catch(() => {});   // (never: the check below fails)
  const r2 = await rd(); await page.keyboard.up('ArrowUp');
  T.check('the player drives: no key, the car stays (no autopilot); the gas key (ArrowUp) moves it', Math.abs(r1.s - r0.s) < 1 && r1.v < 0.5 && r2.v > 3 && r2.s - r1.s > 3, JSON.stringify([r0, r1, r2]));
  const inf = await page.evaluate(() => Sola.info());
  T.check('the world\'s per-frame hook runs: Sola.info() has the last frame\'s draw calls and vertices', inf.calls > 0 && inf.verts > 0, JSON.stringify(inf));
  const nan = await simulate(page, 14);   // (the intro and the lights take about 6 s)
  const pos = await page.evaluate(() => { const P = window.__game.race.player; return { x: +P.x.toFixed(1), z: +P.z.toFixed(1), v: +P.speed.toFixed(1), s: Math.round(P.q.s), phase: window.__game.phase }; });
  T.check('14 s on the autopilot: the car drives on along the path (over 40 m) on finite ground', !nan && Number.isFinite(pos.x) && Number.isFinite(pos.z) && pos.phase === 'racing' && pos.s > 40, JSON.stringify(pos));

  // 3. Izhod: back to the title, the track before the drive again, sola out of the list
  await act('to-title');
  await page.waitForFunction(() => window.__game.screen === 'title' && !Core.TRACKS.some(d => d.id === 'sola') && !Sola.cur, null, { timeout: 60000 });
  const back = await page.evaluate(() => ({ screen: window.__game.screen, track: window.__game.S.track, inTracks: Core.TRACKS.some(d => d.id === 'sola') }));
  T.check('Izhod: the title again, the track Jezero kept, sola out of Core.TRACKS', back.screen === 'title' && back.track === 'jezero' && !back.inTracks, JSON.stringify(back));

  // 4. sola on no card of the track menu (every card, the test tracks too)
  const cards = await page.evaluate(async () => { const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-track'); await wait(350); const ids = [...new Set([...document.querySelectorAll('[data-track]')].map(e => e.dataset.track))]; g.onAction('to-title'); return ids; });
  T.check('the track menu: sola on none of its cards', cards.length > 5 && !cards.includes('sola'), cards.join(','));

  // 5. Jezero and Toskana start and run after the drive
  for (const id of ['jezero', 'toskana']) {
    await startTrack(page, id);
    const n = await simulate(page, 4);
    const r = await page.evaluate(() => ({ id: window.__game.race.track.def.id, phase: window.__game.phase }));
    T.check(id + ': starts after the drive and runs 4 s on finite ground', r.id === id && !n && ['intro', 'lights', 'racing'].includes(r.phase), JSON.stringify(r));
  }

  // 6. an unfinished drive kept (Da) opens later from Zadnji posnetki: its replay on the hidden track (js/game.js rrpOpen, Sola.posnetek);
  //    Končaj: the title; opened again at once, before the title's track is loaded back; closed: Jezero back, sola out of Core.TRACKS
  const quiet = () => page.waitForFunction(() => window.__game.screen === 'title' && !Core.TRACKS.some(d => d.id === 'sola') && document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 });
  const openFirst = async () => {
    await page.waitForFunction(() => document.querySelectorAll('#nk-pz .nk-pzi').length === 1, null, { timeout: 15000, polling: 100 });
    await page.evaluate(() => { window.__r0 = window.__game.race; });
    await page.click('#nk-pz .nk-pzi .nk-item');
    await page.waitForFunction(() => window.__game.replay && window.__game.race && window.__game.race !== window.__r0 && window.__game.race.track.def.id === 'sola', null, { timeout: 120000 });
    await page.waitForTimeout(700);
    return page.evaluate(() => { const g = window.__game, t = g.race.track; return { n: g.recSum().n, sum: g.recSum().h, cars: g.race.cars.length, on: Core.TRACKS.some(d => d.id === 'sola'), cur: !!Sola.cur, hud: !!document.getElementById('sola-hud'),
      body: document.body.classList.contains('sola-voz'), panel: !document.getElementById('replay-ui').classList.contains('off'), flat: t.ground2(t.px[100], t.pz[100]), load: document.getElementById('loading').classList.contains('off'), toast: document.getElementById('toast').textContent }; }); };
  const plays = (o, r) => o.n === r.n && o.sum === r.h && o.on && !o.cur && !o.hud && !o.body && o.panel && o.flat === 0 && o.load && !/ni bilo mogoče/.test(o.toast);
  await act('to-title');
  if (await page.$('#nk-vpr [data-v="ne"]')) await page.click('#nk-vpr [data-v="ne"]');
  await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola' && window.__game.phase === 'racing', null, { timeout: 120000 });
  await simulate(page, 8);
  await page.evaluate(() => window.__game.pause());
  const kept = await page.evaluate(() => window.__game.recSum());
  await page.click('#s-pause [data-act="to-title"]');
  await page.click('#nk-vpr [data-v="da"]');
  await quiet();
  await page.evaluate(async () => { await Napake.pz.cakaj(); Napake.zadnji(); });
  const p1 = await openFirst();
  if (process.env.SOLA_SHOT) await page.screenshot({ path: process.env.SOLA_SHOT });
  T.check('an unfinished drive kept (Da) opens from Zadnji posnetki: the replay of the same samples on the track sola, no tasks and no HUD of the drive', kept && kept.n >= 40 && plays(p1, kept), JSON.stringify({ kept, p1 }));
  const title = await page.evaluate(() => { document.querySelector('[data-act="rp-exit"]').click(); return window.__game.screen; });
  const p2 = await openFirst();
  T.check('Končaj: the title; opened again at once: the replay again', title === 'title' && plays(p2, kept), JSON.stringify({ title, p2 }));
  await page.evaluate(() => Napake.zadnji());   // (the list over the replay: the same recording once more)
  const p3 = await openFirst();
  T.check('opened from its own replay: the replay again', plays(p3, kept), JSON.stringify(p3));
  await page.evaluate(() => document.querySelector('[data-act="rp-exit"]').click());
  await quiet();
  await startTrack(page, 'jezero');
  const bj = await page.evaluate(() => ({ id: window.__game.race.track.def.id, on: Core.TRACKS.some(d => d.id === 'sola'), cur: !!Sola.cur }));
  T.check('the replay closed: sola out of Core.TRACKS, a race on Jezero starts', bj.id === 'jezero' && !bj.on && !bj.cur, JSON.stringify(bj));
  await act('to-title');
  // (the recording opened in the middle of another drive through the school: that drive is left, Jezero is still the track to go back to)
  await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola', null, { timeout: 120000 });
  await page.evaluate(() => { window.__game.pause(); Napake.zadnji(); });
  const p4 = await openFirst();
  await page.evaluate(() => document.querySelector('[data-act="rp-exit"]').click());
  await quiet();
  T.check('opened over another drive through the school: the replay, then the title with sola out again', plays(p4, kept), JSON.stringify(p4));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
