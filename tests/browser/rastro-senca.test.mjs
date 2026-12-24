// The moon's shadow darkens the moonlight only, not the car's own headlights (24. 12. 2026: three.js' Lambert material darkens the sum of
// all the lights by the one shadow mask, so a tree's shadow cut a black piece out of the far light, js/render.js, the shader part at its top).
// Rastro da Serra on a dry night from behind the car: the road 6-60 m ahead, with the far light (the only spot light) and without it, with
// the moon's shadow and without it; where the shadow lies the far light must add at least MIN of what it adds there without the shadow.
// A frozen track (Jezero) has no such light: its shaders and its picture are as they were.
//   node tests/browser/rastro-senca.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('rastro: the moon\'s shadow does not cut the headlights'), PLACES = [410, 1810, 2710], MIN = 0.8;
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'night', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  const open = async (id) => {
    await page.goto(srv.base + `/index.html?proga=${id}&t=0.5&vreme=suho`);
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 180000 });
    return page.evaluate(() => { window.__game.pause(); Render.resize(); let spot = 0, moon = false; Render.scene.traverseVisible(o => { if (o.isSpotLight) spot++; if (o.isDirectionalLight && o.castShadow) moon = true; }); return { tod: Render.atmos.tod, spot, moon }; });
  };
  const st = await open('rastro');
  T.check('rastro: a night, the far light and the moon\'s shadow on', st.tod === 'night' && st.spot === 1 && st.moon, JSON.stringify(st));
  for (const m of PLACES) {
    const r = await page.evaluate((m) => {
      const R = window.__game.race, T = R.track, P = R.player, s = T.startS + m, i = T.idx(s), off = T.rl ? T.rl[i] : 0;
      P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
      for (let k = 0; k < 60; k++) { for (const c of R.cars) c.vx = c.vz = c.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
      Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(1 / 60, 1, P, 'chase', {});
      for (const c of R.cars) if (c !== P) { const v = Render.viewOf(c); if (v) v.grp.visible = false; }
      let far = null, moon = null; Render.scene.traverseVisible(o => { if (o.isSpotLight) far = o; if (o.isDirectionalLight && o.castShadow) moon = o; });
      const beam = Render.viewOf(P).beam, was = beam.onBeforeRender, col = far.color.clone(); let cam = null;
      beam.onBeforeRender = (a, b, c) => { if (c.isPerspectiveCamera) cam = c.clone(); };
      const shot = (light, shadow) => { far.color.copy(col).multiplyScalar(light ? 1 : 0); moon.castShadow = shadow; const p = Render.snapshot(P, 'chase', 640), cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const x = cv.getContext('2d'); x.drawImage(p, 0, 0, 640, 360); return x.getImageData(0, 0, 640, 360).data; };
      const A = [shot(1, true), shot(0, true), shot(1, false), shot(0, false)];
      far.color.copy(col); moon.castShadow = true; beam.onBeforeRender = was; if (!cam) return { n: 0 };
      let n = 0, sh = 0, no = 0; const e = {};
      for (let a = 6; a < 60; a += 0.5) for (let d = -T.w + 0.5; d < T.w - 0.4; d += 0.5) {
        const j = T.idx(s + a), v = new THREE.Vector3(T.px[j] + T.nx[j] * d, T.elevAt(s + a, e).y + 0.05, T.pz[j] + T.nz[j] * d).project(cam), X = Math.round((v.x + 1) * 320), Y = Math.round((1 - v.y) * 180);
        if (X < 0 || Y < 0 || X > 639 || Y > 359) continue;
        const o = (Y * 640 + X) * 4, L = A.map(D => 0.2126 * D[o] + 0.7152 * D[o + 1] + 0.0722 * D[o + 2]);
        if (L[3] - L[1] < 8 || L[2] - L[3] < 15) continue;   // (in the moon's shadow and in the far light)
        n++; sh += L[0] - L[1]; no += L[2] - L[3];
      }
      return { n, sh: +(sh / n).toFixed(1), no: +(no / n).toFixed(1), k: +(sh / no).toFixed(2) };
    }, m);
    T.check(`${m} m: in the moon's shadow the far light adds at least ${MIN} of what it adds without the shadow`, r.n >= 20 && r.k >= MIN, JSON.stringify(r));
  }
  const j = await open('jezero');
  T.check('Jezero (frozen): at night no spot light, so nothing of this in its shaders', j.tod === 'night' && j.spot === 0, JSON.stringify(j));
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
