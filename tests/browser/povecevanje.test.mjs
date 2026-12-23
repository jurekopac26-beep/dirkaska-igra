// The upscaling (EASU of AMD FidelityFX Super Resolution 1, js/render.js upOn; docs/igra.md »Povečevanje slike«): on Grafika · Visoko, while
// the adaptive resolution draws the race below the full one, the canvas stays at the full size and the picture as drawn is stretched to it
// along its edges, in place of the browser's bilinear stretch of a smaller canvas. The scene is drawn at the same lower size as before (the
// points' sizes with it), with one draw call more and no shader built in the race; the result is closer to the picture at the full
// resolution and sharper than the stretched one. Off at the full resolution, on Normalno, under the battery saver, in a still (the photo
// mode) and in the showroom; and with its switch off the picture is drawn exactly as before.
//   node tests/browser/povecevanje.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('upscaling (FSR 1 EASU): Visoka below the full resolution only');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
const VW = 360, VH = 640;
try {
  // Spa, 600 m (its fences, banners and stands: thin edges), the car on the road, the camera behind it settled; from here on no time passes
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: VW, height: VH }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=spa&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  await page.evaluate(async () => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
    const i = Tr.idx((Tr.startS + 600) % Tr.len); P.place(Tr.px[i] + Tr.nx[i] * Tr.rl[i], Tr.pz[i] + Tr.nz[i] * Tr.rl[i], Tr.hd[i]); P.q = Tr.query(P.x, P.z, i, P.q);
    Render.resetCam(); for (let k = 0; k < 8; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  });
  // the state at a scale d with the upscaler on or off: what is drawn, the draw calls and the shader programs
  const at = (d, on) => page.evaluate(([d, on]) => {
    const P = window.__game.race.player, I = Render.info();
    Render.upInfo({ on }); Render.setDynScale(d); Render.frame(0, 1, P, 'chase', {});
    I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
    const u = Render.upInfo();
    return { live: u.live, want: u.want, lo: u.lo, canvas: u.canvas, calls, tris, progs: I.programs.length, pr: +Render.pixelRatio.toFixed(3), h: Render.drawH(), cas: +Render.casInfo().drawn.toFixed(4) };
  }, [d, on]);

  // 1. at the full resolution nothing of it runs; below it the canvas keeps its size and the scene is drawn at the lower one, as without it
  const f1 = await at(1, true), u08 = await at(0.8, true), o08 = await at(0.8, false), u055 = await at(0.55, true), o055 = await at(0.55, false), back = await at(1, true);
  T.check('at the full resolution: off, the canvas at the screen\'s size', !f1.live && !f1.want && f1.canvas[0] === VW && f1.canvas[1] === VH && !back.live && back.canvas[1] === VH && back.calls === f1.calls, JSON.stringify({ f1, back }));
  T.check('at 0.8 and 0.55: on, the canvas still at the screen\'s size, the picture drawn at 0.8 and 0.55 of it',
    u08.live && u08.canvas[0] === VW && u08.canvas[1] === VH && u08.lo[0] === Math.round(VW * 0.8) && u08.lo[1] === Math.round(VH * 0.8) &&
    u055.live && u055.canvas[1] === VH && u055.lo[0] === Math.round(VW * 0.55) && u055.lo[1] === Math.round(VH * 0.55), JSON.stringify({ u08, u055 }));
  T.check('the scene is drawn at the same size as without it (the drawn height and ratio, the points\' sizes with them; the sharpening\'s weight too)',
    u08.h === o08.h && u055.h === o055.h && u08.h === o08.canvas[1] && u055.h === o055.canvas[1] && u08.pr === o08.pr && u055.pr === o055.pr && u08.cas === o08.cas && u055.cas === o055.cas && u08.tris === o08.tris + 2,
    JSON.stringify({ u08, o08, u055, o055 }));
  T.check('one draw call more than without it, no shader built in the race; within the budget (300 calls)',
    u08.calls === o08.calls + 1 && u055.calls === o055.calls + 1 && o08.calls === f1.calls && f1.progs === u08.progs && u08.progs === u055.progs && u055.progs === back.progs && u055.calls <= 300,
    JSON.stringify([f1, u08, o08, u055, o055, back].map(s => [s.calls, s.progs])));
  T.check('with its switch off: the smaller canvas, as before', !o08.live && o08.canvas[0] === Math.round(VW * 0.8) && o08.canvas[1] === Math.round(VH * 0.8) && !o055.live && o055.canvas[1] === Math.round(VH * 0.55), JSON.stringify({ o08, o055 }));

  // the missions' flames and smoke (js/missions/kit.js, their own points): sized for the picture as drawn too, not for the canvas
  const mis = await page.evaluate(() => {
    const F = MisKit.fire({ add() {} }, 1), P = window.__game.race.player, out = {};
    for (const on of [true, false]) { Render.upInfo({ on }); Render.setDynScale(0.55); Render.frame(0, 1, P, 'chase', {}); F.step(0); out[on ? 'on' : 'off'] = +F.flames.M.uniforms.uScale.value.toFixed(3); }
    Render.upInfo({ on: true }); Render.setDynScale(1); return out;
  });
  T.check('the missions\' flames at 0.55: the same size with it as without it', mis.on > 0 && mis.on === mis.off, JSON.stringify(mis));

  // 2. the picture: against the one at the full resolution, the upscaled one is closer (PSNR) and sharper (more gradient) than the smaller
  // canvas stretched over the screen (bilinear, as the browser does), and it rings no more: beyond the full picture's own 5x5 range by
  // more than 3/255 hardly more pixels
  const px = await page.evaluate(() => {
    const P = window.__game.race.player, cv = document.querySelector('canvas');
    const grab = (d, on, W, H) => { Render.upInfo({ on }); Render.setDynScale(d); Render.frame(0, 1, P, 'chase', {}); Render.frame(0, 1, P, 'chase', {}); W = W || cv.width; H = H || cv.height;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'low'; x.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, W, H);
      const d4 = x.getImageData(0, 0, W, H).data, l = new Float32Array(W * H); for (let i = 0; i < W * H; i++) l[i] = 0.299 * d4[i * 4] + 0.587 * d4[i * 4 + 1] + 0.114 * d4[i * 4 + 2]; return l; };
    const ref = grab(1, true), W = cv.width, H = cv.height;
    const grad = (l) => { let g = 0; for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x; g += Math.abs(l[i + 1] - l[i]) + Math.abs(l[i + W] - l[i]); } return g; };
    const psnr = (l) => { let e = 0; for (let i = 0; i < W * H; i++) { const q = l[i] - ref[i]; e += q * q; } return 10 * Math.log10(255 * 255 * W * H / Math.max(e, 1e-9)); };
    const halo = (l) => { let o = 0, n = 0; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      let mn = 255, mx = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const q = ref[(y + v) * W + x + u]; if (q < mn) mn = q; if (q > mx) mx = q; }
      const i = y * W + x; if (Math.max(l[i] - mx, mn - l[i]) > 3) o++; n++; } return o / n * 100; };
    const out = {};
    for (const d of [0.8, 0.55]) { const a = grab(d, false, W, H), b = grab(d, true, W, H);
      out[d] = { gain: +((grad(b) / grad(a) - 1) * 100).toFixed(2), psnrOff: +psnr(a).toFixed(3), psnrOn: +psnr(b).toFixed(3), haloOff: +halo(a).toFixed(3), haloOn: +halo(b).toFixed(3) }; }
    Render.upInfo({ on: true }); Render.setDynScale(1); return out;
  });
  T.check('at 0.8: closer to the picture at the full resolution (PSNR) and sharper (more gradient) than the stretched one', px[0.8].psnrOn > px[0.8].psnrOff && px[0.8].gain > 1, JSON.stringify(px[0.8]));
  T.check('at 0.55: closer to it and sharper too', px[0.55].psnrOn > px[0.55].psnrOff && px[0.55].gain > 1, JSON.stringify(px[0.55]));
  T.check('no ringing: beyond the full picture\'s own 5x5 range by more than 3/255, under 1 % of the pixels more than the stretched one', px[0.8].haloOn - px[0.8].haloOff < 1 && px[0.55].haloOn - px[0.55].haloOff < 1, JSON.stringify(px));

  // 3. where it stays off: Normalno (no post pass), the battery saver (its lower resolution is the saving asked for)
  const off = await page.evaluate(() => {
    const P = window.__game.race.player, st = () => { Render.frame(0, 1, P, 'chase', {}); const u = Render.upInfo(); return { live: u.live, canvas: u.canvas, pr: +Render.pixelRatio.toFixed(3) }; };
    Render.setDynScale(0.55); Render.applySettings({ quality: 'normal' }); const normal = st(); Render.applySettings({ quality: 'high' }); const high = st();
    Render.setDynScale(1); Render.setSaver(true); const saver = st(); Render.setDynScale(0.8); const saver08 = st(); Render.setSaver(false); const after = st(); Render.setDynScale(1);
    return { normal, high, saver, saver08, after };
  });
  T.check('Normalno at 0.55: off, the smaller canvas; back on Visoka: on', !off.normal.live && off.normal.canvas[1] === Math.round(VH * 0.55) && off.high.live && off.high.canvas[1] === VH, JSON.stringify(off));
  T.check('the battery saver: off (0.7 of the canvas, and 0.56 at 0.8); without it at 0.8: on again', !off.saver.live && off.saver.canvas[1] === Math.round(VH * 0.7) && !off.saver08.live && off.saver08.canvas[1] === Math.round(VH * 0.7 * 0.8) && off.after.live && off.after.canvas[1] === VH, JSON.stringify(off));

  // 4. a still (the photo mode) is drawn without it at its own size; the showroom on the smaller canvas, as before; the race after each: on again
  const st = await page.evaluate(() => {
    const P = window.__game.race.player, cv = document.querySelector('canvas'); Render.setDynScale(0.55); Render.frame(0, 1, P, 'chase', {});
    const c = Render.snapshot(P, 'chase', 1280), stillLive = Render.upInfo().live; Render.frame(0, 1, P, 'chase', {}); const a = Render.upInfo();
    Render.setShowCar(Core.MODELS[0], 0xd81f2a, 7); Render.renderShowroom(0); const show = { live: Render.upInfo().live, h: cv.height }; Render.frame(0, 1, P, 'chase', {}); const b = Render.upInfo(); Render.setDynScale(1);
    return { w: c.width, h: c.height, stillLive, afterStill: a.live && a.canvas[1], show, afterShow: b.live && b.canvas[1] };
  });
  T.check('a still at 0.55: its own size (1280 on the long side), the race after it upscaled again', st.h === 1280 && st.w === 720 && st.afterStill === VH, JSON.stringify(st));
  T.check('the showroom at 0.55: the smaller canvas, no upscaling; the race after it upscaled again', !st.show.live && st.show.h === Math.round(VH * 0.55) && st.afterShow === VH, JSON.stringify(st));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.context().close();
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
