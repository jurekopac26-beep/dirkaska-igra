// The tail lamps' red glow at night (js/render.js Glows, glowRoad): a big round spot that faces the camera, so the road under the car cut it
// off in a straight line. It fades out softly down to the road now. Checked with the glows drawn alone (no road in the way): next to nothing is
// left of a tail lamp's glow where it meets the road's surface, over the lamp it is as bright as without the fade, the other lamps have none.
// The player's car braking and a car of the traffic on Vršič's steepest slope (the road's plane is tilted there too); another copy of the game: GAME_ROOT.
//   node tests/browser/sij-luci.test.mjs
// @run 60 s
// @run with ^js/render\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the tail lamps\' glow: no straight line on the road');
const srv = await serve(process.env.GAME_ROOT);
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 0, camera: 'chase', weather: 'dry', tod: 'night', season: 'summer' }, { width: 844, height: 390 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=vrsic&nacin=traffic&vreme=suho&t=1'); await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const res = await page.evaluate(() => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player; g.pause();
    let i = 0; for (let k = 0, b = 0; k < Tr.px.length; k++) { const m = k * Tr.ds, s = Math.abs(Tr.grade[k]); if (m > 200 && m < Tr.len - 300 && s > b) { b = s; i = k; } }   // (the steepest place)
    for (const c of R.cars) if (c !== P) c.place(Tr.px[i] + 3000, Tr.pz[i] + 3000, 0);
    P.place(Tr.px[i], Tr.pz[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i]; P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
    for (let k = 0; k < 60; k++) { P.vx = P.vz = P.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
    const v = R.tf.veh.find(v => v.dir === 1 && v.st === 0 && !v.off && v.kind === 0); if (v) { v.s = P.q.s + 14; R.tf._pose(v, 0); v.brake = true; }
    P.vl = 20; P.gear = 3; Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(0.05, 1, P, 'chase', {});
    let pts = null; Render.scene.traverse(o => { const a = o.isPoints && o.geometry.attributes; if (a && a.psize && a.pcolor && !a.pinfo && o.material.blending === THREE.AdditiveBlending && isFinite(o.geometry.drawRange.count)) pts = o; });
    // the glows alone, drawn one by one on black by a renderer of the test's own
    const W = 844, H = 390, cv = document.createElement('canvas'), rd = new THREE.WebGLRenderer({ canvas: cv, preserveDrawingBuffer: true, alpha: false }); rd.setPixelRatio(1); rd.setSize(W, H, false); rd.setClearColor(0, 1);
    const G = pts.geometry, A = G.attributes, n = G.drawRange.count, cam = Render.camera, gl = rd.getContext(), px = new Uint8Array(4), sc = new THREE.Scene(), C = {};
    for (const k in A) C[k] = A[k].clone(); const G2 = new THREE.BufferGeometry(); for (const k in C) G2.setAttribute(k, C[k]); G2.boundingSphere = G.boundingSphere;
    const M = pts.material.clone(); M.uniforms.uScale.value = H / (2 * Math.tan(cam.fov * Math.PI / 360)); const q = new THREE.Points(G2, M); q.frustumCulled = false; sc.add(q);
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), w = new THREE.Vector3();
    const red = (k, d) => { w.fromBufferAttribute(A.position, k).addScaledVector(up, d).project(cam); G2.setDrawRange(k, 1); rd.render(sc, cam);
      gl.readPixels(Math.round((w.x * 0.5 + 0.5) * W), Math.round((w.y * 0.5 + 0.5) * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px[0]; };
    const out = [], other = [], tf = []; const rq = {};
    for (let k = 0; k < n; k++) { const x = A.position.getX(k), y = A.position.getY(k), z = A.position.getZ(k), sz = A.psize.getX(k), rdl = A.pcolor.getY(k) < 0.2, f = A.proad ? A.proad.getW(k) : 0;
      if (!rdl) { other.push(f); continue; }
      if (Math.hypot(x - P.x, z - P.z) > 30) continue;
      Tr.query(x, z, i, rq); const gr = Tr.grade[rq.i], hv = y - Tr.yAt(rq), h = hv / Math.hypot(1, gr); if (Math.abs(sz - 1.6) < 0.01) tf.push([+h.toFixed(3), +f.toFixed(3)]);   // (the traffic's brake lamps)
      if (!(h > 0.1 && h < sz * 0.45)) continue;
      const nx = -gr * Math.cos(Tr.hd[rq.i]), nz = -gr * Math.sin(Tr.hd[rq.i]), t = hv / (up.x * nx + up.y + up.z * nz);   // (along the picture's up from the lamp down to the road)
      if (t > sz * 0.45) continue;
      const a = A.pcolor.getW(k); C.pcolor.setW(k, 1); C.pcolor.needsUpdate = true;   // (full strength, so the 8 bits of a pixel show it)
      const o = { sz, h: +h.toFixed(2), f: +f.toFixed(2), a: +a.toFixed(2), road: red(k, -t), over: red(k, t * 0.5), lamp: red(k, 0) };
      if (C.proad) { C.proad.setW(k, 0); C.proad.needsUpdate = true; } o.road0 = red(k, -t); o.over0 = red(k, t * 0.5); o.lamp0 = red(k, 0); out.push(o); }
    rd.dispose(); return { out, other: other.length, faded: other.filter(f => f > 0).length, slope: +Tr.grade[i].toFixed(3), traffic: tf };
  });
  const det = JSON.stringify(res); console.log('  ' + det);
  const L = res.out;
  T.check('the car\'s tail lamps whose glow reaches the road are there, on a slope', L.filter(o => o.sz > 3).length === 2 && Math.abs(res.slope) > 0.05, det);
  T.check('without the fade the road would cut the glow where it is still bright', L.some(o => o.road0 > 40), det);
  T.check('with it next to nothing is left of the glow where it meets the road', L.length > 0 && L.every(o => o.road <= 8), det);
  T.check('at the lamp and over it the glow is as bright as before', L.length > 0 && L.every(o => o.lamp >= 200 && Math.abs(o.lamp - o.lamp0) <= 2 && Math.abs(o.over - o.over0) <= 2), det);
  T.check('the traffic\'s brake lamps: the fade ends at the road under them, none on a lamp so high that its glow does not reach it', res.traffic.length >= 2 && res.traffic.every(([h, f]) => (h > 0.8 ? f === 0 : Math.abs(h - f) < 0.05)), det);
  T.check('no other lamp\'s glow fades (the headlamps)', res.other > 0 && res.faded === 0, det);
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
