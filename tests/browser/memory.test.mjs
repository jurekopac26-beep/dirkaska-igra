// Memory: switching tracks, restarting races, a crash with loose panels and a pit repair, wrecks repaired where they stand (a kit
// vehicle's and one of the 11's: their pieces, fire, soot, cracked panes) and browsing cars in the car menu must not leave GPU geometry,
// textures, shader programs or JavaScript memory behind. Round 1 warms up (caches fill, first shaders compile); from round 2 to the
// last the counts must stay flat.
// Every measurement is taken in the same state, so it does not depend on what happened to be on screen before: a fresh
// race on the test circuit at the start lights (no contacts yet), the game paused, and one frame drawn with frustum culling off (and every
// car in the scene: Render's carCull off), so every visible object is on the GPU; then garbage collection.
//   node tests/browser/memory.test.mjs            (MEM_ROUNDS=4 for more rounds) every third track of the first half (the half: every
//                                                 other one from the first) with the crash, the wrecks and the car menu
//   node tests/browser/memory4.test.mjs, memory5  the other two thirds of the first half (MEM_DEL=4, 5), without the crash and the wrecks
//   node tests/browser/memory2.test.mjs           the other half of the tracks (MEM_DEL=2; the same rounds, the same measurements): each
//                                                 part within GitHub's time limit, over 2 h with every track in one (tests/run.js SECS)
//   MEM_PROG=8 (tests/run.js, GitHub's quick round)    only 8 tracks of the part, spread evenly over it
//   MEM_DEL=vse node tests/browser/memory.test.mjs  every track in one go (PROGE: all its tracks in the first part, the second has none)
import { serve, launch, openGame, startTrack, trackIds, simulate, checker, PROGA } from './lib.mjs';

const T = checker('memory');
const DEL = process.env.MEM_DEL || '1', PROGE = !!(process.env.PROGE || '').trim(), DRUGI = ['2', '4', '5'].includes(DEL);   // (DRUGI: a part without the crash and the wrecks)
if (DRUGI && PROGE) { T.check('part ' + DEL + ': PROGE\'s tracks all checked in the first part (memory.test.mjs)', true, ''); T.done(); process.exit(0); }
const srv = await serve();
const browser = await launch(['--js-flags=--expose-gc', '--enable-precise-memory-info']);
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2 }, undefined, { seed: 777 });
  const all = await trackIds(page), del = DEL === 'vse' || PROGE ? all : all.filter((_, i) => DEL === '2' ? i % 2 === 1 : i % 6 === ({ 4: 2, 5: 4 }[DEL] || 0));   // (this part's: 2 the odd ones, 1, 4 and 5 every third even one each)
  const MP = PROGE ? 0 : +process.env.MEM_PROG || 0, ids = MP > 0 && MP < del.length ? Array.from({ length: MP }, (_, i) => del[Math.floor(i * del.length / MP)]) : del;
  const measure = async () => {
    await startTrack(page, PROGA); await simulate(page, 2);
    return page.evaluate(async () => {
      const g = window.__game; g.pause();
      Render.setDebug({ allCars: true }); Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true });   // (every car in the scene, one out of the view too: Render's carCull off)
      const culled = []; Render.scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
      Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true });
      for (const o of culled) o.frustumCulled = true; Render.setDebug({ allCars: false });
      // the hidden parts (the cars' other looks) the renderer sends to the card a few a frame (js/render.js warmStep), so how many were there depended
      // on how many frames the computer had drawn: 470, 505 and 529 geometries for the same race. Drawn until none has come for 40 frames
      let still = 0, n0 = -1; for (let k = 0; still < 40 && k < 600; k++) { Render.frame(0, 1, g.race.player, g.S.camera, { noFx: true }); const n = Render.info().memory.geometries; still = n === n0 ? still + 1 : 0; n0 = n; }
      for (let i = 0; i < 3; i++) { if (window.gc) window.gc(); await new Promise(r => setTimeout(r, 150)); }
      const inf = Render.info();
      return { geometries: inf.memory.geometries, textures: inf.memory.textures, programs: inf.programs ? inf.programs.length : 0, heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0 };
    });
  };
  // Pembrey: at racing speed full throttle and full left lock for 2.5 s (damage, loose panels on the track), then on
  // autopilot into the pits (rescued when stuck, like a player pressing the button) until the car is repaired: the
  // renderer swaps in a fresh car while the panels still lie on the track; the next race start frees them.
  // Every round the same crash: the race started anew with Math.random from a fixed seed, paused in the same step (before its first frame)
  // and stepped and drawn only here. With the random numbers the tracks before had left over and the game's own real-time frames in
  // between, the hit was another one every time, and now and then it tore a wheel off: a race over (phase 'done'), so the car never
  // came to the pits and there was no repair. The ramming ends with the first panel off, for the same reason; when none came
  // off, the car is put back on the road and sent into the barrier again (at most 3 more times)
  // The knocks of the ramming count in full (P.dmgK 1, the core's own switch, as in the run from the police): since #1932 a car takes
  // ~100 knocks (Core's HITS), so a few seconds of it do ~10 % damage and no panel comes off; without a loose panel there is nothing
  // here to leak. The durability itself: the core's tests. Off again before the drive to the pits
  const crashAndRepair = async () => {
    await startTrack(page, 'pembrey');
    return page.evaluate(async () => {
      const g = window.__game, rnd = Math.random; let seed = 1; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.onAction('restart'); g.pause();
      const P = g.race.player, draw = () => { for (let i = 0; i < 2; i++) Render.frame(1 / 60, 1, P, g.S.camera, {}); };
      for (let i = 0; i < 40 && g.race.time < 6; i++) g.sim(0.5, true);
      P.dmgK = 1;
      for (let k = 0; k < 4 && !g.race.debris.length; k++) { if (k) { g.race.rescue(P); g.sim(4, true); } for (let i = 0; i < 25 && !g.race.debris.length; i++) g.sim(0.1, false, -1); draw(); }
      P.dmgK = 0;
      let dmg = P.dmg, loose = g.race.debris.length;
      for (let i = 0; i < 180 && !P.repairN; i++) {
        if (P.stuckT > 3 || P.wrongT > 3) g.race.rescue(P);
        if (!P.inPit) P.pitWant = true; g.sim(1, true); if (i % 10 === 0) draw();
        dmg = Math.max(dmg, P.repairN ? 0 : P.dmg); loose = Math.max(loose, g.race.debris.length);
      }
      P.pitWant = false; draw(); Math.random = rnd;
      return { dmg: +dmg.toFixed(2), loose, repaired: P.repairN || 0, looseAtRepair: g.race.debris.length };
    });
  };
  // a registered vehicle (RAKETA: the render kit) and one of the 11 (KAZE RS: its stock body and panels) wrecked and repaired where they
  // stand on Pembrey, three times over each: Core.wreckCar (the kit's parts' copies, its pieces thrown and drawn, the wheels off, the
  // body sagged; the fire, the soot, the cracked panes, the stock panels' own charred copies of their materials), Race.repairCar (the car
  // built afresh while its pieces lie on the road); RAKETA's third wreck pushes the first one's pieces out (the cap of 40): freed with
  // nothing a car still draws; the next race the rest. Its broken panes: since #1932 a kit car's are cut out of the body, what
  // is left of them drawn in a mesh and a picture of its own (Render's XC.pane, v.xtO; holes: the wrecks with one); one of the 11's keep
  // the crack decals (cracks: v.crack). clean: the repairs after which the car has neither
  // (the KAZE RS with »Odpadlo kolo: Dirka teče naprej«, S.wheelOver 0: since 13. 11. 2026 (paket-p K) the 11 older models are under the wheel
  // rule in a race at Vklop too, where a car at 80 % loses a wheel and the game is over (wheels.test.js 12); their wreck that burns and is
  // repaired where it stands is one of a race without the rule. The RAKETA keeps the rule: Core.wreckCar takes its wheels, its fire the rule's)
  const kitWreck = async (id) => {
    const S0 = await page.evaluate((id) => { const g = window.__game, s = g.S.car; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.wheelOver = id === 'kaze' ? 0 : 1; return s; }, id);
    await startTrack(page, 'pembrey');
    const r = await page.evaluate(async () => {
      const g = window.__game, P = g.race.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
      g.sim(1, true); let pieces = 0, dead = 0, fire = 0, cracks = 0, sooted = 0, holes = 0, clean = 0;
      for (let k = 0; k < 3; k++) {
        Core.wreckCar(P); g.race.retire(P); P.wreck.stop = true; g.sim(0.5, true); for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});   // (out and parked where it stands: only then on fire, render.js stood)
        const v = Render.viewOf(P); fire += v.fire ? 1 : 0; cracks += v.crack.filter(Boolean).length; sooted += v.charU && v.charU.value.w > 0 ? 1 : 0;
        pieces += g.race.debris.filter(d => d.car === P.id && d.mesh && d.mesh.isObject3D).length;
        holes += v.xtCut && v.xtO && v.xtO.mesh.visible && v.xtO.g.drawRange.count > 0 ? 1 : 0;
        g.race.repairCar(P); g.sim(0.25, true); for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});
        const w = Render.viewOf(P); clean += w !== v && !w.xtCut && !w.xtO && !w.crack.some(Boolean) ? 1 : 0;
      }
      dead = 3 * Object.keys(Core.partsOf(P.m)).length - g.race.debris.length; g.resume(); await raf();
      return { pieces, dead, fire, cracks, sooted, holes, clean, kit: !!Render.viewOf(P).kit };
    });
    await page.evaluate((s) => { const g = window.__game; g.S.car = s; g.S.wheelOver = 1; }, S0);
    return r;
  };
  // browse the car menu: through every car twice (each change builds a new showroom car); every car is drawn before the
  // next one, so each one really reaches the GPU (and the last one is always drawn when memory is measured)
  const carMenu = () => page.evaluate(async () => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r));
    g.onAction('to-car'); await wait(300);
    for (let k = 0; k < 2 * g.carOrder.length; k++) { g.onAction('car-next'); await raf(); await raf(); }   // (every car listed twice, a retired one never: back at the same car, every round ends the same)
    g.onAction('to-title'); await wait(200);
  });
  const rounds = [];
  const ROUNDS = +(process.env.MEM_ROUNDS || 3);
  let crash = null, kit = null, old = null;
  const round = async (r) => {
    for (const id of ids) { await startTrack(page, id); await simulate(page, 3); }
    if (!DRUGI) { crash = await crashAndRepair(); kit = await kitWreck('raketa'); old = await kitWreck('kaze'); }   // (in the first part only)
    await startTrack(page, 'pembrey'); await simulate(page, 2);   // a restart on the same track
    await carMenu();
    await page.evaluate(async () => { window.__game.onAction('to-title'); await new Promise(r => setTimeout(r, 1500)); });   // the title demo race
    rounds.push(await measure());
    console.log(`round ${r + 1}: ${JSON.stringify(rounds[r], (k, v) => typeof v === 'number' ? +v.toFixed(1) : v)}  crash ${JSON.stringify(crash)}  kit wreck ${JSON.stringify(kit)}  KAZE RS wreck ${JSON.stringify(old)}`);
  };
  for (let r = 0; r < ROUNDS; r++) await round(r);
  const w = rounds[Math.min(1, rounds.length - 1)];
  // (a texture more once, on GitHub 129 -> 130 and 135 -> 136: one round more; a leak grows again in it, a texture made late once does not)
  let more = '';
  if (rounds[rounds.length - 1].textures > w.textures) { const y = rounds[rounds.length - 1].textures; await round(rounds.length); more = ` (one round more: ${y} -> ${rounds[rounds.length - 1].textures})`; }
  const z = rounds[rounds.length - 1];
  if (!DRUGI) T.check('the crash-and-repair part really ran (damage, loose panels still on the track at the pit repair)', crash && crash.dmg > 0 && crash.looseAtRepair > 0 && crash.repaired === 1, JSON.stringify(crash));
  if (!DRUGI) T.check('the kit wreck-and-repair part really ran (RAKETA wrecked three times: its pieces drawn, the cap pushed the first ones out; burning, sooted, its panes broken, whole again after each repair)', kit && kit.kit && kit.pieces >= 40 && kit.dead > 0 && kit.fire === 3 && kit.sooted === 3 && kit.holes === 3 && kit.clean === 3, JSON.stringify(kit));
  if (!DRUGI) T.check('one of the 11\'s wreck-and-repair part really ran (KAZE RS wrecked three times: its stock panels off as pieces, burning, sooted, its panes cracked, whole again after each repair)', old && !old.kit && old.pieces > 0 && old.fire === 3 && old.sooted === 3 && old.cracks > 0 && old.clean === 3, JSON.stringify(old));
  T.check('GPU geometries do not grow after the warm-up round', z.geometries <= w.geometries + 2, `${w.geometries} -> ${z.geometries}`);
  T.check('textures do not grow', z.textures <= w.textures || (more && z.textures <= rounds[rounds.length - 2].textures), `${w.textures} -> ${z.textures}${more}`);
  T.check('shader programs do not grow', z.programs <= w.programs + 1, `${w.programs} -> ${z.programs}`);
  T.check('JavaScript memory does not grow (more than 15 MB)', z.heapMB <= w.heapMB + 15, `${w.heapMB.toFixed(1)} -> ${z.heapMB.toFixed(1)} MB`);
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
