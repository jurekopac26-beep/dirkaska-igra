// The rivals' draw cost (js/render.js: remerge, carCull), on Spa (a real track with pits) at the phone budget's settings (844x390, NIZKA):
//  - a rival of the 11 draws its panels, their under-parts, the head lamps' lenses and the smashed tail lamps' covers as one mesh with the
//    body's own material (v.partsM; its group v.det never drawn); the player's car its panels one by one
//  - wrecked (Core.wreckCar): the mesh built again with what shows now (the panels lost, the parts under them, the covers); repaired in
//    the pits (pitState 'repair', bit by bit): as new again, the covers freed
//  - a formula rival: its parts one mesh too, the rear wing with its DRS flap a mesh of its own; on NIZKA none of its parts casts a shadow
//  - the one mesh looks as the pieces it stands for (the same still drawn both ways, close up from the front three-quarter, by day): the
//    lit panels, the matte trim and under-parts, the unlit head lamp lenses (MeshBasic: their own cream, not shaded), intact and wrecked
//  - the cars' blob shadows and the rivals' wheels and tail lamps go to the screen in a few draw calls (cbSync: instanced, the lamps merged
//    each frame); the same still drawn both ways does not differ by a pixel
//  - the start numbers of all the cars in view are one draw call (one mesh, an array texture); the same still with each drawn by itself
//    (the debug switch noNumBatch) does not differ by a pixel
//  - a car out of the view (past the fog) leaves the scene and its damage is still followed; a shot (the photo mode) puts every car back;
//    back in the view, back in the scene. The player's car never leaves it
//  - the race's first frame puts every geometry of the scene onto the GPU (geoWarm): the camera taken round the lap afterwards makes no
//    GL buffer (without the pass, the debug switch noWarm: hundreds, each as it first comes into view, a frame held up mid-race); the
//    frame the pass runs in shows the same picture to the pixel
//  - the scene's matrices are worked out once a frame, before cbSync (sceneMW; not again in three's draw): the rivals moved on, the first
//    frame after drawn so and as before (the debug switch noOnce) does not differ by a pixel
//  - the particles send the GPU only the slots that changed (Particles.flush): the same still with live smoke, drawn so and with the
//    whole pools sent (the debug switch fxAll), does not differ by a pixel
//   node tests/browser/carcull.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the rivals\' draw cost: panels as one mesh, cars out of the view out of the scene');
const srv = await serve();
const browser = await launch();
try {
  // (the page in the game's test mode, ?proga=spa&seme=4242: every race of the visit started from the menu repeatable, its rivals' order,
  // models and colours the same, so the formula rival's still below is the same every run; 28. 11. on GitHub 21 pixels off with 20 the limit,
  // 0 and 8 on other runs: docs/nestabilni-testi.md, cause 4)
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=spa&seme=4242', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', tod: 'day' }, { width: 844, height: 390 }, { seed: 4242 });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'rally'); });
  await startTrack(page, 'spa');
  const r = await page.evaluate(() => {
    const g = window.__game, R = g.race, P = R.player; g.pause();
    const fr = (n) => { for (let i = 0; i < (n || 1); i++) Render.frame(1 / 60, 1, P, 'chase', {}); };
    // the camera round the lap (12 places, the player's car put there and back): GL buffers made on the way, the geometries on the GPU
    const tour = (R, P) => { const cv = document.querySelector('canvas'), G = Object.getPrototypeOf(cv.getContext('webgl2') || cv.getContext('webgl')), cb = G.createBuffer, T = R.track; let made = 0;
      Render.frame(1 / 60, 1, P, 'chase', {}); G.createBuffer = function () { made++; return cb.apply(this, arguments); };
      const geo = [Render.info().memory.geometries], sv = [P.x, P.z, P.h, P.px, P.pz];
      for (let k = 1; k <= 12; k++) { const i = Math.floor(T.N * k / 12) % T.N, j = (i + 2) % T.N; P.x = P.px = T.px[i]; P.z = P.pz = T.pz[i]; P.h = Math.atan2(T.pz[j] - T.pz[i], T.px[j] - T.px[i]);
        Render.resetCam(); for (let n = 0; n < 3; n++) Render.frame(1 / 60, 1, P, 'chase', {}); }
      [P.x, P.z, P.h, P.px, P.pz] = sv; G.createBuffer = cb; Render.resetCam(); geo.push(Render.info().memory.geometries); return { made, geo }; };
    window.__tour = tour; const warm = tour(R, P);
    g.sim(3, true); Render.resetCam(); fr(4);
    const shown = (o, top) => { for (let p = o; p && p !== top; p = p.parent) if (!p.visible) return false; return true; };
    const meshes = (v) => { let n = 0; v.grp.traverse(o => { if (o.isMesh && shown(o, v.grp.parent)) n++; }); return n; };
    // what the merged mesh should hold: every mesh shown under det, as triangles
    const want = (v) => { let n = 0; v.det.traverse(o => { if (o.isMesh && shown(o, v.det)) n += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }); return n; };
    // the same still with the one mesh, then with det's pieces themselves (their own materials): pixels off by more than 24, the largest
    const grab = () => { const cv = document.querySelector('canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, cv.width, cv.height).data; };
    const look = (q, P) => { const fr0 = (n) => { for (let i = 0; i < n; i++) Render.frame(0, 1, P, 'chase', { noFx: true }); }, v = Render.viewOf(q), h = q.h, fx = Math.cos(h), fz = Math.sin(h), y = q.y || 0;
      Render.setShot({ px: q.x + fx * 4.2 - fz * 1.6, py: y + 1.2, pz: q.z + fz * 4.2 + fx * 1.6, tx: q.x, ty: y + 0.45, tz: q.z, fov: 40, near: 0.3 }); Render.clearSparks(); fr0(3); const A = grab();
      v.partsM.visible = false; v.det.visible = true; delete v.det.updateMatrixWorld; fr0(3); const B = grab();
      v.det.updateMatrixWorld = () => {}; v.det.visible = false; v.partsM.visible = true; Render.setShot(null);
      let n = 0, m = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 24) n++; if (d > m) m = d; }
      return { n, m, unlit: Array.from(v.partsM.geometry.attributes.aIn.array).filter(a => Math.abs(a - 64 / 255) < 0.01).length }; };
    window.__look = look;
    const st = (v) => ({ merged: !!v.partsM && v.partsM.visible && !!v.partsM.parent, detHidden: !!v.det && !v.det.visible, bodyMat: !!v.partsM && v.partsM.material === v.body.material,
      verts: v.partsM ? v.partsM.geometry.attributes.position.count : 0, want: v.det ? want(v) : -1, meshes: meshes(v), covers: (v.tailCov || []).length, lost: Object.keys(v.parts).filter(n => !v.parts[n].visible).length });
    const pv = Render.viewOf(P), AI = R.cars.filter(c => !c.isPlayer), c = AI.find(q => !Render.viewOf(q).kit && !Render.viewOf(q).fp), v0 = Render.viewOf(c);
    // the field's small parts (cbSync): the same still with every car's blob and the rivals' wheels and tail lamps drawn one by one
    // (the debug switch noBatch), then gathered into a few draw calls: WebGL draw calls of the frame and the pixels that differ
    const batch = (() => { const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), G = Object.getPrototypeOf(gl), was = {}; let calls = 0;
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = G[k]; if (f) { was[k] = f; G[k] = function (...a) { calls++; return f.apply(this, a); }; } }
      const still = (noBatch) => { Render.setDebug({ noBatch }); let n = 0; for (let i = 0; i < 3; i++) { calls = 0; Render.frame(0, 1, P, 'chase', { noFx: true }); n = calls; } return { n, px: grab() }; };
      const A = still(true), B = still(false); let diff = 0; for (let i = 0; i < A.px.length; i++) if (A.px[i] !== B.px[i]) diff++;
      // the start numbers (one mesh, their roundels the layers of one array texture; the debug switch noNumBatch: each its own draw call as before)
      Render.setDebug({ noNumBatch: true }); const Nn = still(false); Render.setDebug({ noNumBatch: false }); let numDiff = 0; for (let i = 0; i < Nn.px.length; i++) if (Nn.px[i] !== B.px[i]) numDiff++;
      // the scene's matrices once a frame (sceneMW, before cbSync; three's own pass off): the rivals moved on and the very first frame after
      // drawn, so and as before (the debug switch noOnce): not a pixel apart (a matrix left a frame behind would put a wheel or blob off)
      const moved = (noOnce) => { Render.setDebug({ noOnce }); const sh = (d) => { for (const q of AI) { q.x += d; q.px += d; q.z += d; q.pz += d; } };
        sh(0.35); Render.frame(0, 1, P, 'chase', { noFx: true }); const px = grab(); sh(-0.35); Render.frame(0, 1, P, 'chase', { noFx: true }); return px; };
      const O = moved(true), N = moved(false); Render.setDebug({ noOnce: false }); let once = 0; for (let i = 0; i < O.length; i++) if (O[i] !== N[i]) once++;
      for (const k in was) G[k] = was[k];
      return { apart: A.n, gathered: B.n, diff, once, numApart: Nn.n, numDiff, cars: R.cars.filter(q => { const w = Render.viewOf(q); return !w.cull && !!w.grp.parent; }).length }; })();
    const out = { warm, player: { partsM: !!pv.partsM, panels: Object.values(pv.parts).filter(m => m.parent && m.visible && m.isMesh).length, inScene: !!pv.grp.parent }, intact: st(v0), lookI: look(c, P), batch };
    // wrecked: the mesh built again
    Core.wreckCar(c); fr(2); out.wreck = st(v0);
    // damaged, no fire (a wreck burns: then its char and scratches go on the one mesh too, by design): panels off, a head and a tail lamp smashed
    const e = AI.find(q => q !== c && !Render.viewOf(q).kit && !Render.viewOf(q).fp && Render.viewOf(q).lens.length);
    for (const n of ['hood', 'trunk', 'fenderL', 'fenderR', 'bumperF']) e.lost[n] = true; e.lightOut[0] = true; e.lightOut[3] = true; fr(); out.lookD = look(e, P);
    // repaired in the pits, bit by bit (Core.REPAIR's phases), then built afresh
    c.pitState = 'repair'; c.pitDur = 4; out.rep = [];
    for (const u of [0.3, 0.6, 0.85, 1]) { c.pitT = u * c.pitDur; fr(); out.rep.push(Object.assign({ u, same: Render.viewOf(c) === v0 }, st(v0))); }
    R.repairCar(c); c.pitState = 'done'; fr(); c.pitState = null; fr(); const v1 = Render.viewOf(c); out.fresh = Object.assign({ new: v1 !== v0 }, st(v1));
    // out of the view: past the fog (5 km on), out of the scene; its damage followed meanwhile; a shot: every car in; back: back in
    const d = AI.find(q => q !== c && !Render.viewOf(q).kit && !Render.viewOf(q).cull && Render.viewOf(q).grp.parent), vd = Render.viewOf(d), x0 = d.x, z0 = d.z;
    d.x += 5000; d.px += 5000; fr(2); const far = { cull: !!vd.cull, inScene: !!vd.grp.parent };
    d.lost.hood = true; d.lightOut[0] = true; fr(); far.hoodGone = !vd.parts.hood.visible; far.rebuilt = vd.partsM.geometry.attributes.position.count === want(vd); far.dirty = !!vd.detDirty;
    const cp = Render.camera.position, tg = new THREE.Vector3(); Render.camera.getWorldDirection(tg);
    Render.setShot({ px: cp.x, py: cp.y, pz: cp.z, tx: cp.x + tg.x * 10, ty: cp.y + tg.y * 10, tz: cp.z + tg.z * 10, fov: 50, near: 0.3 }); fr();
    const shot = { inScene: !!vd.grp.parent, all: AI.every(q => !!Render.viewOf(q).grp.parent), farDrawn: AI.filter(q => { const F = Render.viewOf(q).far; return F && F.mesh && F.mesh.visible !== false; }).length };   // (farDrawn: a far mesh left to be drawn beside the full car: three hides only visible === false)
    Render.setShot(null); fr(); const after = { cull: !!vd.cull };
    d.x = x0; d.px = x0; d.z = z0; d.pz = z0; fr(2); after.backCull = !!vd.cull; after.back = !!vd.grp.parent;
    out.cull = { far, shot, after, player: !!pv.grp.parent, culledNow: AI.filter(q => Render.viewOf(q).cull).length, n: AI.length };
    g.resume(); return out;
  });
  console.log(JSON.stringify(r));
  const I = r.intact;
  T.check('a rival of the 11: its panels, lenses and covers one mesh with the body\'s material (det never drawn); the player\'s car its panels one by one', I.merged && I.detHidden && I.bodyMat && I.verts === I.want && I.verts > 0 && !r.player.partsM && r.player.panels >= 6,
    JSON.stringify({ intact: I, player: r.player }));
  T.check('a rival of the 11 draws at most 9 meshes (body, tail lamps, number, front wheels, blob, the merged panels; a rally body\'s two side numbers)', I.meshes <= 9, 'meshes ' + I.meshes);
  T.check('the field\'s small parts (blobs, wheels, tail lamps) in a few draw calls: at least 10 fewer than drawn one by one, the picture the same to the pixel', r.batch.gathered <= r.batch.apart - 10 && r.batch.diff === 0, JSON.stringify(r.batch));
  T.check('the start numbers of the cars in view in one draw call (WebGL 2): at least 4 calls fewer than each drawn by itself, the picture the same to the pixel', r.batch.gathered <= r.batch.numApart - 4 && r.batch.numDiff === 0, JSON.stringify(r.batch));
  T.check('the scene\'s matrices worked out once a frame (before cbSync, not again in the draw): the rivals moved, the next frame the same to the pixel as with three\'s own pass', r.batch.once === 0, JSON.stringify(r.batch));
  const W = r.wreck;
  T.check('wrecked: the mesh built again with what shows now (panels lost, the parts under them, the smashed tail lamps\' covers)', W.merged && W.lost > 0 && W.verts === W.want && W.verts !== I.verts && W.covers > 0, JSON.stringify(W));
  const E = r.rep[r.rep.length - 1];
  T.check('repaired in the pits bit by bit: the mesh follows each step, as new at the end (no panel off, the covers freed), then the car built afresh', r.rep.every(q => q.same && q.merged && q.verts === q.want) && E.lost === 0 && E.covers === 0 && E.verts === I.verts && r.fresh.new && r.fresh.merged && r.fresh.verts === I.verts,
    JSON.stringify({ rep: r.rep.map(q => [q.u, q.lost, q.covers, q.verts, q.want]), fresh: r.fresh }));
  const C = r.cull;
  T.check('a car past the fog: out of the scene, its damage followed (a panel off, the mesh built again); the player\'s car always in', C.far.cull && !C.far.inScene && C.far.hoodGone && C.far.rebuilt && !C.far.dirty && C.player, JSON.stringify(C));
  T.check('a shot (the photo mode): every car in the scene, none with its far mesh drawn beside it; back in the view: back in the scene', C.shot.inScene && C.shot.all && C.shot.farDrawn === 0 && C.after.cull && !C.after.backCull && C.after.back, JSON.stringify(C));

  // a formula field: its rivals' parts one mesh, the rear wing (its DRS flap) a mesh of its own, no part's shadow on NIZKA
  await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'formula'); });
  await startTrack(page, 'spa');
  const f = await page.evaluate(() => {
    const g = window.__game, R = g.race, P = R.player; g.pause(); Render.frame(1 / 60, 1, P, 'chase', {});
    const c = R.cars.find(q => !q.isPlayer), v = Render.viewOf(c), pv = Render.viewOf(P), P2 = v.parts, look = window.__look(c, P);
    const r = { fp: !!v.fp, merged: !!v.partsM && v.partsM.visible, detHidden: !v.det.visible, wing: P2.bumperR.parent === v.bodyG && !!v.drsFlap, inDet: Object.keys(P2).filter(n => n !== 'bumperR').every(n => P2[n].parent === v.det),
      shadows: Object.keys(P2).filter(n => P2[n].castShadow).length + (v.partsM.castShadow ? 1 : 0), player: !!pv.partsM, playerWing: pv.parts.bumperR.castShadow, look };
    // the field driven off the grid till its smoke is in the air (the autopilot; a frame a step once the lights are out), then the same still
    // three ways: the particles' changed slots sent, the whole pools (fxAll), the changed slots again
    const grab = () => { const cv = document.querySelector('canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, cv.width, cv.height).data; };
    for (let k = 0; k < 300 && (g.phase === 'intro' || g.phase === 'lights'); k++) g.sim(0.1, true);
    let n = 0; for (; n < 600 && Render.fxStats().alive < 120; n++) { g.sim(1 / 60, true); Render.frame(1 / 60, 1, P, 'chase', {}); }
    const still = (fxAll) => { Render.setDebug({ fxAll }); for (let i = 0; i < 3; i++) Render.frame(0, 1, P, 'chase', { noFx: true }); return grab(); };
    const A = still(false), B = still(true), C = still(false); let dAB = 0, dAC = 0; for (let i = 0; i < A.length; i++) { if (A[i] !== B[i]) dAB++; if (A[i] !== C[i]) dAC++; }
    r.fx = { frames: n, alive: Render.fxStats().alive, dAB, dAC };
    g.resume(); return r;
  });
  console.log(JSON.stringify(f));
  // the same tour on a track not seen yet, its race started without geoWarm (the debug switch noWarm): what the pass spares the race;
  // then a still without the pass, the switch off (the pass due since the race's start runs in the next frame: the rest of the scene to
  // the GPU), the still again
  await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'rally'); Render.setDebug({ noWarm: true }); });
  await startTrack(page, 'jezero');
  const cold = await page.evaluate(() => { const g = window.__game, P = g.race.player; g.pause(); const r = window.__tour(g.race, P);
    const cv = document.querySelector('canvas'), G = Object.getPrototypeOf(cv.getContext('webgl2') || cv.getContext('webgl')), cb = G.createBuffer;
    const grab = () => { const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, cv.width, cv.height).data; };
    const fr0 = () => Render.frame(0, 1, P, 'chase', { noFx: true }); fr0(); fr0(); fr0(); const A = grab();
    r.pass = 0; G.createBuffer = function () { r.pass++; return cb.apply(this, arguments); }; Render.setDebug({ noWarm: false }); fr0(); G.createBuffer = cb; const B = grab();
    r.diff = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) r.diff++;
    g.resume(); return r; });
  T.check('the race\'s first frame puts the whole scene onto the GPU: the camera round the lap makes no GL buffer after it (without the pass: over 100)', r.warm.made === 0 && r.warm.geo[1] === r.warm.geo[0] && cold.made > 100, JSON.stringify({ warm: r.warm, cold: { made: cold.made, geo: cold.geo } }));
  T.check('the frame the pass runs in (the rest of the scene to the GPU: over 100 GL buffers) shows the same picture to the pixel', cold.pass > 100 && cold.diff === 0, JSON.stringify({ pass: cold.pass, diff: cold.diff }));
  T.check('the particles send only the slots that changed: the same still with live smoke, drawn so and with the whole pools sent, the same to the pixel', f.fx.alive >= 120 && f.fx.dAB === 0 && f.fx.dAC === 0, JSON.stringify(f.fx));
  T.check('a formula rival: its parts one mesh, the rear wing with its DRS flap its own; on NIZKA no part casts a shadow (the player\'s car as before)', f.fp && f.merged && f.detHidden && f.wing && f.inDet && f.shadows === 0 && !f.player && f.playerWing, JSON.stringify(f));
  T.check('the one mesh looks as the pieces it stands for (the same still drawn both ways, by day): a rival of the 11 intact and damaged (its lenses unlit: MeshBasic\'s cream), a formula',
    r.lookI.n <= 20 && r.lookI.unlit > 0 && r.lookD.n <= 20 && r.lookD.unlit > 0 && r.lookD.unlit < r.lookI.unlit && f.look.n <= 20, JSON.stringify({ intact: r.lookI, damaged: r.lookD, formula: f.look }));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
