// Šola vožnje T1 (the frame): the school's own drive, a hidden track (js/tracks/sola.js, hidden: true, on no list) started from the
// career's map (sola-nazaj.test.mjs; here by its action). It starts the drive on the flat world (World.ext.sola, the track's free map);
// the player drives it with the keys (no key: the car stays; the autopilot is the tests' only); the world's per-frame hook counts the
// frame (Sola.info); 14 s on the autopilot keep the car on finite ground; Izhod (to-title) goes back to the title, the track the test circuit again and
// sola out of Core.TRACKS; sola on none of the track menu's cards; Jezero and Toskana still start and run.
//   node tests/browser/sola.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker, PROGA } from './lib.mjs';

const T = checker('sola');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, line: 0, autoGas: 0 }, { width: 390, height: 844 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);

  // 1. before the drive the hidden track is on no list
  T.check('sola not in Core.TRACKS before the drive', await page.evaluate(() => !Core.TRACKS.some(d => d.id === 'sola')));

  // 2. the drive starts on the flat world
  await page.evaluate(() => window.__game.onAction('sola-go'));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && ['intro', 'lights'].includes(g.phase); }, null, { timeout: 90000 });
  const st = await page.evaluate(() => { const g = window.__game, t = g.race.track;
    return { free: Array.isArray(t.free) && t.free.length === 4, cur: Sola.cur === 'sola' || !!Sola.cur, theme: t.def.theme, hidden: !!t.def.hidden,
      laps: g.race.laps, cars: g.race.cars.length, flat: t.ground2 ? t.ground2(t.px[100], t.pz[100]) : null }; });
  T.check('the drive starts: the track sola (theme sola, hidden), its free map, one lap, flat ground',
    st.free && st.cur && st.theme === 'sola' && st.hidden && st.laps === 1 && st.cars >= 1 && st.flat === 0, JSON.stringify(st));
  // 2b. the player drives (Input: the keyboard here), by the race's own clock: nothing moves the car without a key; the gas key moves it.
  //     (a slow machine drops a part of the time: in the night's run 3 s of the wall clock were about 1 s of the race, 2.2 m of road)
  //     The world's per-frame hook (dyn.afterCam → Sola.frame) runs: Sola.info() counts the last frame's draw calls and vertices.
  await page.evaluate(() => Sola.info());
  await page.waitForFunction(() => window.__game.phase === 'racing', null, { timeout: 60000 });
  const rd = () => page.evaluate(() => { const P = window.__game.race.player; return { s: +P.q.s.toFixed(2), v: +P.speed.toFixed(2) }; });
  const ride = async (s) => { const t = await page.evaluate(() => window.__game.race.time); await page.waitForFunction((e) => window.__game.race.time >= e, t + s, { timeout: 60000 }); };
  const r0 = await rd(); await ride(1.5); const r1 = await rd();
  await page.keyboard.down('ArrowUp'); await ride(3); const r2 = await rd(); await page.keyboard.up('ArrowUp');
  T.check('the player drives: no key, the car stays (no autopilot); the gas key (ArrowUp) moves it', Math.abs(r1.s - r0.s) < 1 && r1.v < 0.5 && r2.v > 3 && r2.s - r1.s > 3, JSON.stringify([r0, r1, r2]));
  const inf = await page.evaluate(() => Sola.info());
  T.check('the world\'s per-frame hook runs: Sola.info() has the last frame\'s draw calls and vertices', inf.calls > 0 && inf.verts > 0, JSON.stringify(inf));
  // 2c. a parked car taken out of the lot's merged meshes (knocked, js/sola/parkirani.js): exactly its triangles are drawn no more, the others are
  //     as they were; put back: the meshes as before
  const sk = await page.evaluate(() => { const LP = Sola.ctx.parts['svet-parkirisce'], L = LP.layout(window.__game.race.track), M = []; Render.scene.traverse(o => { if (o.isMesh && /^sola-park-cars-/.test(o.name)) M.push(o); });
    const n = (m) => Math.min(m.geometry.index.count, m.geometry.drawRange.count), all = () => M.map(m => Array.from(m.geometry.index.array.slice(0, n(m))).join()), sum = () => M.reduce((q, m) => q + n(m), 0);
    const own = (c) => SolaVozila.geo(c.id).i.length + SolaVozila.geo(c.id, true).i.length, a = all(), s0 = sum(), I = [0, 1, L.cars.length - 1];
    for (const i of I) LP.skrij(i, true); LP.skrij(0, true); const s1 = sum(); for (const i of I) LP.skrij(i, false); LP.skrij(0, false); const b = all();
    return { s0, s1, own: I.reduce((q, i) => q + own(L.cars[i]), 0), same: a.length > 0 && a.every((x, i) => x === b[i]) }; });
  T.check('a knocked car is out of the merged meshes with exactly its triangles; put back, the meshes are as before', sk.s0 - sk.s1 === sk.own && sk.own > 0 && sk.same, JSON.stringify(sk));
  const nan = await simulate(page, 14);   // (the intro and the lights take about 6 s)
  const pos = await page.evaluate(() => { const P = window.__game.race.player; return { x: +P.x.toFixed(1), z: +P.z.toFixed(1), v: +P.speed.toFixed(1), s: Math.round(P.q.s), phase: window.__game.phase }; });
  T.check('14 s on the autopilot: the car drives on along the path (over 40 m) on finite ground', !nan && Number.isFinite(pos.x) && Number.isFinite(pos.z) && pos.phase === 'racing' && pos.s > 40, JSON.stringify(pos));

  // 3. Izhod: back to the title, the track before the drive again, sola out of the list
  await act('to-title');
  await page.waitForFunction(() => window.__game.screen === 'title' && !Core.TRACKS.some(d => d.id === 'sola') && !Sola.cur, null, { timeout: 60000 });
  const back = await page.evaluate(() => ({ screen: window.__game.screen, track: window.__game.S.track, inTracks: Core.TRACKS.some(d => d.id === 'sola') }));
  T.check('Izhod: the title again, the track the test circuit kept, sola out of Core.TRACKS', back.screen === 'title' && back.track === PROGA && !back.inTracks, JSON.stringify(back));

  // 4. sola on no card of the track menu (every card, the test tracks too)
  const cards = await page.evaluate(async () => { const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-track'); await wait(350); const ids = [...new Set([...document.querySelectorAll('[data-track]')].map(e => e.dataset.track))]; g.onAction('to-title'); return ids; });
  T.check('the track menu: sola on none of its cards', cards.length > 5 && !cards.includes('sola'), cards.join(','));

  // 5. Jezero and Toskana start and run after the drive
  for (const id of [PROGA, 'toskana']) {
    await startTrack(page, id);
    const n = await simulate(page, 4);
    const r = await page.evaluate(() => ({ id: window.__game.race.track.def.id, phase: window.__game.phase }));
    T.check(id + ': starts after the drive and runs 4 s on finite ground', r.id === id && !n && ['intro', 'lights', 'racing'].includes(r.phase), JSON.stringify(r));
  }

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
