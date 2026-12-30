// The new look, round two (Posodobi grafiko, drugi krog): the asphalt, the sky, the contact shading, the grass, the rain, the sun, the speed.
// 1. The flat test circuit (RAVNA) by day (quality 'high', the chase camera): the asphalt catches the sun, the lawn's loud green toned down, soft contact shading
//    at the foot of the walls and the stands, worn grass past the kerbs where the cars run wide. (Not PROGA: Sosnová lays a ground of its own,
//    js/world-sosnova.js soGround, and has none of the shared toned-down lawn, World's grassLook.)
// 2. A view out to the horizon (the replay's TV cameras): the sky drawn with its clouds; at night the moon; in the rain an overcast sky,
//    and the puddles' water on the road.
// 3. The old test track in the evening: the sun's rays between the trees.
// 4. At speed: no streaks; the summer's heat over the asphalt seen from a low camera (the TV cameras).
// 5. Quality 'normal': none of the costly ones (no clouds, no rays, no streaks), the precomputed ones stay (the contact shading).
//   node tests/browser/look2.test.mjs
import { serve, launch, openGame, startTrack, checker, PROGA, RAVNA, SKRITA } from './lib.mjs';

const T = checker('the new look, round two: asphalt, sky, contact shading, grass, rain, sun, speed');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', track: RAVNA }, { width: 390, height: 844 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  const pick = (set, v) => page.evaluate(([set, v]) => document.querySelector(`[data-set="${set}"] button[data-v="${v}"]`).click(), [set, v]);
  const frames = (n) => page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const look = () => page.evaluate(() => Render.look2Info());
  // drawn frames of a paused race with a camera of our choosing (the render-side effects step on, nothing simulated moves), the look
  // read straight after them (the game's own next frame draws with its own camera)
  const draw = (n, mode) => page.evaluate(([n, mode]) => { const g = window.__game; g.pause(); for (let i = 0; i < n; i++) Render.frame(1 / 60, 1, g.race.player, mode, {}); return Render.look2Info(); }, [n, mode]);

  // 1. The flat test circuit by day
  await startTrack(page, RAVNA); await frames(4);
  const j = await look();
  T.check('The flat test circuit: the asphalt catches the sun, the lawn toned down, contact shading at the walls\' feet, worn grass past the kerbs', j.sheen > 0.02 && j.asphalt > 0 && j.natGrass > 0 && j.ao > 1000 && j.worn > 8, JSON.stringify(j));

  // 2. the TV cameras: the clouds by day, the moon at night
  const c1 = await draw(3, 'tv');
  T.check('the TV cameras by day: the sky with its clouds, no moon, no overcast', c1.skyOn && c1.clouds === 1 && c1.moon === 0 && c1.overcast === 0, JSON.stringify(c1));
  await page.evaluate(() => Render.setAtmos({ season: 'summer', tod: 'night' }));
  const c2 = await draw(3, 'tv');
  T.check('the TV cameras at night: the moon over the clouds', c2.skyOn && c2.moon > 0.9 && c2.clouds === 1, JSON.stringify(c2));
  await page.evaluate(() => Render.setAtmos({ season: 'summer', tod: 'day' }));

  // ... and in the rain: an overcast sky, the puddles
  await act('to-track'); await page.waitForTimeout(200); await pick('tod', 'day'); await pick('weather', 'rain');
  await startTrack(page, PROGA); await frames(6);
  const r1 = await draw(4, 'tv');
  T.check('the TV cameras in the rain: an overcast sky', r1.overcast > 0.5, JSON.stringify(r1));
  const r2 = await draw(4, 'chase');
  T.check('the rain on the road: the puddles\' water', r2.puddleK > 0.3, JSON.stringify(r2));

  // 3. the old test track in the evening: the sun's rays between the trees (only the default builder's woods, the swaying ones, have them)
  await act('to-track'); await page.waitForTimeout(200); await pick('weather', 'dry'); await pick('tod', 'dusk');
  await startTrack(page, SKRITA); await frames(6);
  const g1 = await look();
  T.check('the old test track in the evening: the sun\'s rays between the trees', g1.rays, JSON.stringify(g1));

  // 4. at speed: no streaks; the summer's heat from the TV cameras
  await act('to-track'); await page.waitForTimeout(200); await pick('tod', 'day');
  await startTrack(page, 'spa');
  await page.evaluate(() => { const g = window.__game, P = g.race.player; g.pause(); for (let i = 0; i < 600 && P.speed < 50; i++) g.sim(0.1, true); });
  const s1 = await draw(3, 'chase');
  T.check('at speed: no streaks, the other cars stay sharp', s1.speedBlur === 0, JSON.stringify(s1));
  // (a TV camera's own post depends on where the race has the car: a low shot of our own along the road, 2.5 m up, looking out to the horizon)
  const s2 = await page.evaluate(() => { const g = window.__game, P = g.race.player, fx = Math.cos(P.h), fz = Math.sin(P.h), y = (P.y || 0) + 2.5;
    Render.setShot({ px: P.x - fx * 8, py: y, pz: P.z - fz * 8, tx: P.x + fx * 120, ty: y - 2, tz: P.z + fz * 120, fov: 40, fogD: 128, near: 0.5 });
    for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, 'tv', {}); const r = Render.look2Info(); Render.setShot(null); return r; });
  T.check('the summer\'s heat over the far asphalt, from a low camera (and no streaks there)', s2.heat === 1 && s2.speedBlur === 0, JSON.stringify(s2));

  // 5. quality 'normal': none of the costly ones; the precomputed ones stay
  await act('to-track'); await page.waitForTimeout(200); await pick('quality', 'normal');
  await startTrack(page, PROGA); await frames(4);
  const n1 = await draw(3, 'tv');
  T.check('quality normal: no clouds, no rays, no streaks, no heat; the contact shading and the asphalt\'s sheen stay', n1.clouds === 0 && !n1.rays && n1.speedBlur === 0 && n1.heat === 0 && n1.ao > 1000 && n1.sheen > 0.02, JSON.stringify(n1));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
