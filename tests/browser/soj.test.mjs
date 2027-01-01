// The light on the road at night (js/render.js): the floodlights' pools (floodlights, laidPools) and the car's own beam (beams, beamFit) lie on
// the road also in a banked bend. A flat pool there went under the asphalt along a hard curved edge: four fifths of the light were gone in
// Zandvoort's Hugenholtz (830 m) and in its last bend (3750 m). Measured against the road as Core has it (the height the wheels stand on),
// weighted with the light's texture; the beam's sides fade to nothing before the mesh ends, as wide and as long as before.
// Two groups of the tracks with test / pending: those being brought up to date for the menu (THAWED in js/render.js) have the night of every
// other track (on a slope their beam was a stiff plane, all of it under the road), the rest keep theirs: flat pools, a stiff 9 m beam, no far light. (monaco: a real track since 28. 12. 2026, measured here as before; dades, kudowa, sogeri: unfrozen 30. 12. 2026.)
//   node tests/browser/soj.test.mjs
import { serve, launch, openGame, checker, SKRITA } from './lib.mjs';

const T = checker('the light on the road at night: on the asphalt, no hard edge');
const srv = await serve(process.env.GAME_ROOT);
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 0, camera: 'chase', weather: 'dry', tod: 'night', season: 'summer' };
const start = async (page, id) => { await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5'); await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 }); };
// the player set down m metres past the start line, a few frames drawn; then the light round it (30 m) in small pieces: how much of it lies
// under the asphalt (cut, %), how much hangs over it by more than 0.3 m (over, %)
const measure = (page, m) => page.evaluate(async (m) => {
  const g = window.__game, R = g.race, Tr = R.track, P = R.player; g.pause();
  const i = Tr.idx((Tr.startS + m) % Tr.len);
  for (const c of R.cars) if (c !== P) c.place(Tr.px[i] + 3000, Tr.pz[i] + 3000, 0);
  P.place(Tr.px[i], Tr.pz[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
  P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
  for (let k = 0; k < 60; k++) { P.vx = P.vz = P.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
  Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(0.1, 1, P, 'chase', {});
  Render.scene.updateMatrixWorld(true);
  const q = {}, bk = { dy: 0, sl: 0 }, w = new THREE.Vector3(), r2 = (x) => +x.toFixed(2);
  const alpha = (map) => { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data;
    return { W: im.width, H: im.height, at: (u, v) => d[(Math.min(im.height - 1, Math.floor((1 - v) * im.height)) * im.width + Math.min(im.width - 1, Math.floor(u * im.width))) * 4 + 3] / 255 }; };
  const light = (meshes, mats) => { const A = alpha(meshes[0].material.map), L = [{}, {}, {}]; let all = 0, cut = 0, over = 0, lo = 9;
    for (const mesh of meshes) for (const G = mesh.geometry, p = G.attributes.position, uv = G.attributes.uv, ix = G.index, one = [0]; one.length; one.pop()) for (const M of mats) for (let k = 0; k < ix.count; k += 3) { let near = false;
      for (let u = 0; u < 3; u++) { const a = ix.getX(k + u); w.fromBufferAttribute(p, a).applyMatrix4(M); L[u].x = w.x; L[u].y = w.y; L[u].z = w.z; L[u].u = uv.getX(a); L[u].v = uv.getY(a); if (Math.hypot(w.x - P.x, w.z - P.z) < 45) near = true; }
      if (!near) continue;
      const ar = Math.abs((L[1].x - L[0].x) * (L[2].z - L[0].z) - (L[2].x - L[0].x) * (L[1].z - L[0].z)) / 2, N = Math.max(2, Math.round(Math.sqrt(ar) / 0.4));
      for (let a = 0; a < N; a++) for (let b = 0; b < N - a; b++) { const s = (a + 1 / 3) / N, t = (b + 1 / 3) / N, f = (e) => L[0][e] * s + L[1][e] * t + L[2][e] * (1 - s - t), x = f('x'), z = f('z');
        if (Math.hypot(x - P.x, z - P.z) > 30) continue; Tr.query(x, z, -1, q); if (!(Math.abs(q.d) <= Tr.w - 0.3) || (q.k >= 0 && q.fb > 0)) continue;   // (only over the asphalt: there Core's road is the drawn one)
        const e = A.at(f('u'), f('v')) * ar / (N * (N + 1) / 2), gap = f('y') - (Tr.yAt(q) + (Tr.bank ? Tr.bankAt(q.s, q.d, bk).dy : 0)); if (!(e > 0)) continue;
        all += e; if (gap < 0) cut += e; if (gap > 0.3) over += e; lo = Math.min(lo, gap); } }
    return { light: r2(all), cut: r2(100 * cut / all), over: r2(100 * over / all), lo: r2(lo) }; };
  const F = []; Render.scene.traverse(o => { if (o.name === 'floodPools' && o.visible) F.push(o); });
  const mats = []; if (F[0] && F[0].isInstancedMesh) for (let k = 0; k < F[0].count; k++) { const M = new THREE.Matrix4(); F[0].getMatrixAt(k, M); mats.push(M); } else if (F[0]) mats.push(F[0].matrixWorld);
  const v = Render.viewOf(P), b = v && v.beam, res = { pools: F.length, inst: !!(F[0] && F[0].isInstancedMesh), idx: F.reduce((n, o) => n + o.geometry.index.count, 0), bank: !!Tr.bank, open: !!Tr.open, far: false };
  Render.scene.traverse(o => { if (o.isSpotLight && o.visible) res.far = true; });   // (the far light of the car's own lamps, open roads)
  if (F[0]) res.pool = light(F, mats);
  if (b && b.visible) { b.geometry.computeBoundingBox(); const B = b.geometry.parameters, A = alpha(b.material.map); let edge = 0, top = 0, half = 0;
    for (let y = 0; y < A.H; y++) edge = Math.max(edge, A.at(0, (y + 0.5) / A.H), A.at(0.9999, (y + 0.5) / A.H));
    // (the widest row: how far out the light falls to half of what it is in its middle, over the rows with a third of the brightest light or more)
    for (let y = 0; y < A.H; y++) top = Math.max(top, A.at(0.5, (y + 0.5) / A.H));
    for (let y = 0; y < A.H; y++) { const v0 = (y + 0.5) / A.H, a = A.at(0.5, v0); if (a >= top / 3) for (let x = 0; x < A.W / 2; x++) if (A.at(0.5 + (x + 0.5) / A.W, v0) >= a / 2) half = Math.max(half, (x + 0.5) / A.W * B.width); }
    res.beam = Object.assign(light([b], [b.matrixWorld]), { flat: !!b.userData.flat, wide: B.width, long: B.height, edge: +edge.toFixed(3), half: r2(half), top: r2(top) }); }
  return res;
}, m);
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 844, height: 390 }, { seed: 11 });
  await start(page, 'zandvoort');
  for (const [name, m] of [['Zandvoort 830 m (banked)', 830], ['Zandvoort 3750 m (banked)', 3750], ['Zandvoort 60 m (level)', 60]]) {
    const r = await measure(page, m), det = JSON.stringify(r); console.log('  ' + name + ' ' + det);
    T.check(`${name}: the pools are drawn (in no more than three pieces) and light the road`, r.pools >= 1 && r.pools <= 3 && r.pool && r.pool.light > 5, det);
    T.check(`${name}: no more than 1 % of the pools' light under the asphalt or over 0.3 m above it`, r.pool && r.pool.cut <= 1 && r.pool.over <= 1, det);
    T.check(`${name}: no more than 1 % of the car's beam under the asphalt or over 0.3 m above it`, r.beam && r.beam.cut <= 1 && r.beam.over <= 1, det);
    if (m === 830) {
      T.check('the beam fades out before its mesh ends (no hard side)', r.beam && r.beam.edge <= 0.01, det);
      T.check('the beam is as wide and as long as it was (half of its light at 3.45 m, 22 m of mesh)', r.beam && Math.abs(r.beam.half - 3.45) <= 0.15 && r.beam.long === 22, det);
      T.check('the pools are cheap: under 30 thousand vertices drawn', r.idx < 30000, det);
    }
  }
  for (const [id, m] of [['hafit', 1800], ['ouninpohja', 8800], ['vrsic', 8840], ['monaco', 1981], ['rio', 2908], ['suzuka', 4850], ['dades', 300], ['kudowa', 300], ['sogeri', 300]]) {
    await start(page, id); const r = await measure(page, m), det = JSON.stringify(r); console.log('  ' + id + ' ' + m + ' m ' + det);
    T.check(`${id} ${m} m (being brought up to date): the beam lies on the road, no more than 1 % of it under the asphalt`, r.beam && r.beam.wide === 12 && r.beam.cut <= 1, det);
    T.check(`${id}: the pools, if it has any there, laid on the road, no more than 3 % of their light under the asphalt`, !r.inst && !(r.pool && r.pool.cut > 3), det);
    T.check(`${id}: the far light on an open road, none on a circuit`, r.far === r.open, det);
  }
  for (const id of [SKRITA, 'toskana']) {
    await start(page, id); const r = await measure(page, 300), det = JSON.stringify(r); console.log('  ' + id + ' ' + det);
    T.check(`${id} (frozen) keeps its night: flat pools, the stiff 9 m beam, no far light`, (r.inst || !r.pools) && (!r.beam || (r.beam.wide === 9 && r.beam.flat)) && !r.far, det);
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
