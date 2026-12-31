// The light as in reality (js/render-svetloba.js, issue #2308): three.js's Lambert shader changed once, before any is compiled; on a real
// track the sun on a slanted face, the light back from the ground, the exposure, the shoulder and the darkest surface (the uniforms are set
// just for the drawing of the race's scene, 0 before and after it), with the same draw calls, vertices and shader programs; in the rain the
// light of a closed sky; at night the lamps' light as it was; on a frozen track (Jezero), on the title screen and in the garage nothing at all.
//   node tests/browser/svetloba.test.mjs
import { serve, launch, openGame, checker, SKRITA } from './lib.mjs';

const T = checker('the light as in reality (js/render-svetloba.js)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'high', detail: 'med', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
const race = async (page, id, m) => {
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  await page.evaluate(async (m) => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
    const i = Tr.idx((Tr.startS + m) % Tr.len); P.place(Tr.px[i], Tr.pz[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
    P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
    for (let k = 0; k < 60; k++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
    Render.resetCam(); for (let k = 0; k < 8; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  }, m);
};
// a frame at the hour tod with the light as asked (on: null as the track says, 0 off, 1 on): the uniforms while the scene is drawn and after
// it, the lights, the draw calls, triangles and programs, the picture's pixels (sh: the soft, calm shadows of js/render-senca.js held on in
// both, else they go with the light and give the sun's box another size; rain: 0 .. 1), what the sky and the sun give level ground (lev)
const frame = (page, tod, on, sh = null, rain = 0) => page.evaluate(([tod, on, sh, rain]) => {
  const S = Render.ext.svet, P = window.__game.race.player, I = Render.info(), f0 = S.frame, val = () => ({ k: S.uK.value.toArray(), t: S.uT.value.x, f: S.uF.value, c: S.uC.value, w: S.uW.value });
  S.debug.on = on; Render.ext.senca.debug.soft = sh; window.__game.race.rain = window.__game.race.water = rain; Render.setAtmos({ season: 'summer', tod: tod === 'day' ? 'night' : 'day' }, true); Render.setAtmos({ season: 'summer', tod }, true);
  Render.frame(0, 1, P, 'chase', {}); let u = null; S.frame = (...a) => { f0(...a); u = val(); };
  I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true; S.frame = f0;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  const hemi = Render.scene.children.find((o) => o.isHemisphereLight), sun = Render.scene.children.find((o) => o.isDirectionalLight);
  S.debug.on = Render.ext.senca.debug.soft = null;
  const a = sun.position, b = sun.target.position, lev = S.level({ hemiI: hemi.intensity, sky: hemi.color, sunI: sun.intensity, sunC: sun.color, off: [a.x - b.x, a.y - b.y, a.z - b.z] });
  return { u, lev, after: val(), calls, tris, progs: I.programs.length, px, hemiI: hemi.intensity, sunI: sun.intensity, gnd: hemi.groundColor.toArray() };
}, [tod, on, sh, rain]);
const near = (a, b) => Math.abs(a - b) < 1e-9;   // (the blend of the two hours rounds in the last places)
const zero = (u) => !!u && u.k.every((v) => v === 0) && u.t === 0 && u.f === 0 && u.c === 0 && u.w === 1;   // (w: the sky in a puddle as it was)
const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; return +(n / (a.length / 4) * 100).toFixed(3); };
// the mean of the picture's darker half, 0 .. 1 (over all its pixels: no single step of 1/255 decides, as it does at the edge of the darkest tenth)
const dark = (px) => { const l = []; for (let i = 0; i < px.length; i += 4) l.push(px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114); l.sort((a, b) => a - b); const n = l.length >> 1; let t = 0; for (let i = 0; i < n; i++) t += l[i]; return +(t / n / 255).toFixed(4); };
// the picture's darkest tenth and its middle, 0 .. 1
const tone = (px) => { const l = []; for (let i = 0; i < px.length; i += 16) l.push(px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114); l.sort((a, b) => a - b); return { d: +(l[Math.floor(l.length * 0.1)] / 255).toFixed(3), m: +(l[l.length >> 1] / 255).toFixed(3) }; };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 640, height: 300 }, { seed: 11 });
  // 1. the shader changed once, the texts other files hang on still there; the title screen's uniforms 0
  const t0 = await page.evaluate(() => {
    const S = Render.ext && Render.ext.svet, f = THREE.ShaderLib.lambert.fragmentShader, n = (q) => f.split(q).length - 1;
    return { ext: !!S, n: ['uniform vec4 uSvK;', 'uniform vec4 uSvT;', 'uniform float uSvF;', '#include <emissivemap_fragment>', '#include <envmap_fragment>', '#include <tonemapping_fragment>', '#include <fog_fragment>', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );'].map(n), u: S && { k: S.uK.value.toArray(), t: S.uT.value.x, f: S.uF.value, c: S.uC.value, w: S.uW.value } };
  });
  T.check('js/render-svetloba.js loaded: the Lambert shader changed once, the anchors of the other files kept, the uniforms 0 on the title screen', t0.ext && t0.n.every((v) => v === 1) && zero(t0.u), JSON.stringify(t0));

  // 2. Chapman's Peak (a real track) by day: on by itself, the uniforms set for the scene only; the built shaders' texts read as they are
  // handed to WebGL: the shoulder after the drifting clouds' shade (js/world.js clouds()) and before the haze (else snow in the sun turns grey)
  await page.addInitScript(() => { const Q = ['gl_FragColor.rgb *= vCloud;', 'if ( uSvT.x > 0.0 )', 'fogColor, ( fogFactor * ( 1.0 + hzR * ']; window.__svOrd = []; window.__svLow = [0, 0];
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) { const f = C.prototype.shaderSource; C.prototype.shaderSource = function (s, t) { if (t.includes('#define SV_LAM')) window.__svLow[t.includes('#define SV_LOW') ? 1 : 0]++; if (t.includes('#define SV_LAM') && t.includes(Q[0])) window.__svOrd.push(Q.map((q) => t.indexOf(q))); return f.call(this, s, t); }; } });
  await race(page, 'chapman', 1200);
  const ord = await page.evaluate(() => window.__svOrd);
  T.check('Chapman: in the built shaders the light, then the clouds\' shade, the shoulder, the haze', ord.length > 2 && ord.every((o) => o[0] > 0 && o[1] > o[0] && o[2] > o[1]), JSON.stringify([ord.length, ord[0]]));
  const d1 = await frame(page, 'day', null, 1), d0 = await frame(page, 'day', 0, 1), n = JSON.stringify([d1.u, d1.calls, d0.calls, d1.tris, d0.tris, d1.progs, d0.progs]);
  T.check('Chapman, day: on (the uniforms set for the scene, 0 after it), off with debug.on 0', d1.u.k[3] === 1 && d1.u.k[0] > 0.8 && d1.u.t > 0 && d1.u.f > 0 && d1.u.c > 0 && zero(d1.after) && zero(d0.u), n);
  T.check('Chapman, day: the same draw calls, triangles and shader programs', d1.calls === d0.calls && d1.tris === d0.tris && d1.progs === d0.progs, n);
  const a = tone(d1.px), b = tone(d0.px);
  T.check('Chapman, day: more light on what the sun does not reach (the ground\'s own, the picture\'s darkest tenth), the picture not burnt out', d1.gnd[1] > d0.gnd[1] * 1.3 && a.d > b.d * 1.1 && a.m > b.m && a.m < 0.62, JSON.stringify([a, b, d1.gnd, d0.gnd]));
  // the evening: brighter than before, still darker than the day; the night: the lamps' light as it was (2 off), the sun and the sky the same
  const e1 = await frame(page, 'dusk', null), e0 = await frame(page, 'dusk', 0), e = tone(e1.px), f = tone(e0.px);
  T.check('Chapman, evening: lighter than before, darker than the day', e.m > f.m * 1.3 && e.m < a.m * 0.8, JSON.stringify([e, f, a]));
  const n1 = await frame(page, 'night', null), n0 = await frame(page, 'night', 0);
  T.check('Chapman, night: the moon and the sky as they were, no film\'s curve, the sun\'s part of the shader off', near(n1.hemiI, n0.hemiI) && near(n1.sunI, n0.sunI) && n1.gnd.every((v, i) => near(v, n0.gnd[i])) && n1.u.k[3] === 0 && n1.u.c === 0, JSON.stringify([n1.u, n1.hemiI, n0.hemiI]));

  // in the rain the light comes from the clouds: next to nothing left of the sun, level ground no darker for it; dry again as it was; at night no change
  const pud = {}, w = {}; for (const tod of ['day', 'dusk', 'night']) for (const on of [null, 0]) { const fr = await frame(page, tod, on, null, 1), q = fr.lev; pud[tod + (on == null ? 1 : 0)] = [fr.u.w, fr.after.w]; w[tod + (on == null ? 1 : 0)] = [+(q.h + q.s).toFixed(4), +(q.s / (q.h + q.s)).toFixed(4)]; }
  // the puddles mirror the sky, which light() makes lighter with the ground: their sky goes with it (uW), else they are gone from the wet asphalt
  T.check('Chapman, rain: the sky in the puddles lighter with the ground by day (not more than P.WET lets it), as it was at night, with the light off, in the dry and after the frame',
    pud.day1[0] > 1.1 && pud.day1[0] <= 1.8 && pud.dusk1[0] >= 1 && pud.dusk1[0] <= 1.8 && pud.night1[0] === 1 && pud.day0[0] === 1 && pud.dusk0[0] === 1 && Object.values(pud).every((v) => v[1] === 1) && d1.u.w === 1, JSON.stringify([pud, d1.u.w]));
  const y = (await frame(page, 'day', null, 1)).lev;
  T.check('Chapman, rain: light from the clouds, the sun\'s share below 7 % by day and in the evening, level ground no darker, the night as it was',
    w.day1[1] < 0.07 && w.dusk1[1] < 0.07 && w.day0[1] > 0.15 && w.day1[0] >= w.day0[0] && w.dusk1[0] >= w.dusk0[0] && String(w.night1) === String(w.night0), JSON.stringify(w));
  T.check('Chapman, dry again: the sun as before the rain', near(y.h, d1.lev.h) && near(y.s, d1.lev.s), JSON.stringify([y, d1.lev]));

  // sand and snow send back far more light than grass: a pale theme's exposure stops below 1, a winter's snow at 1, else both lie flat in the
  // shoulder; what counts is the theme's own ground colour, not the rain's darker one (else the sand would get lighter in the rain)
  const ex = await page.evaluate(() => {
    const S = Render.ext.svet, R = window.__game.race, C = (h) => new THREE.Color(h), l0 = S.light, seen = [], sum = (s) => { const q = S.level(s); return q.h + q.s; };
    const st = () => ({ hemiI: 0.6, sky: C(0xa0c0e0), sunI: 0.9, sunC: C(0xffeed0), gnd: C(0x404040), off: [-70, 70, 40], tint: [1, 1, 1], shT: [1, 1, 1] });
    const e = (gnd, snow) => { const D = st(); l0(D, st(), false, { id: 'x' }, { r: 0, snow, gnd }); return +(sum(D) / sum(st())).toFixed(3); };
    S.light = (...a) => { seen.push(a[4].gnd); return l0(...a); };
    for (const rain of [1, 0]) { R.rain = R.water = rain; Render.frame(0, 1, R.player, 'chase', {}); }
    S.light = l0; return { grass: e(0x5a6a3a, false), sand: e(0xb59c74, false), snow: e(0x5a6a3a, true), snowfield: e(0xd8dee6, true), seen, own: R.track.def.look.gnd, P: [S.P.EXP_MAX, S.P.EXP_PALE, S.P.EXP_SNOW] };
  });
  T.check('the exposure: grass lifted, sand and snow not, by the theme\'s own ground colour in the rain too', ex.grass === ex.P[0] && ex.sand === ex.P[1] && ex.sand < 1 && ex.snow === ex.P[2] && ex.snowfield === ex.P[1] &&
    ex.seen.length === 2 && ex.seen.every((v) => v === ex.own), JSON.stringify(ex));

  // 3. Jezero (frozen): nothing changed, the picture the same to the bit; so too with the light asked for and taken away again
  await race(page, SKRITA, 600);
  const j1 = await frame(page, 'day', null), jx = await frame(page, 'day', 1), j0 = await frame(page, 'day', 0);
  T.check('Jezero (frozen): the uniforms 0, the picture as with the light off', zero(j1.u) && diff(j1.px, j0.px) === 0, JSON.stringify([j1.u, diff(j1.px, j0.px)]));
  T.check('Jezero: forced on (debug.on 1) the light works there too', !zero(jx.u) && diff(jx.px, j0.px) > 5, JSON.stringify([jx.u, diff(jx.px, j0.px)]));
  const lowM = await page.evaluate(() => window.__svLow);
  T.check('quality med: no shader built as quality low\'s', lowM[0] > 2 && lowM[1] === 0, JSON.stringify(lowM));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));

  // 4. quality low (the phone's): the three per-pixel parts are not compiled in (the shader costs what main's does), the light of light()
  // (the ground's, the exposure) works as on the other qualities
  await page.close();   // (its race would go on being drawn beside the next page's loading: on a slow runner that took over 300 s)
  const L = await openGame(browser, srv.base + '/index.html', { ...SET, detail: 'low' }, { width: 640, height: 300 }, { seed: 11 });
  await L.page.addInitScript(() => { window.__svLow = [0, 0];
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) { const f = C.prototype.shaderSource; C.prototype.shaderSource = function (s, t) { if (t.includes('#define SV_LAM')) window.__svLow[t.indexOf('#define SV_LOW') >= 0 && t.indexOf('#define SV_LOW') < t.indexOf('#define SV_LAM') ? 1 : 0]++; return f.call(this, s, t); }; } });
  await race(L.page, 'chapman', 1200);
  const lowL = await L.page.evaluate(() => window.__svLow), l1 = await frame(L.page, 'day', null, 1), l0 = await frame(L.page, 'day', 0, 1), la = tone(l1.px), lb = tone(l0.px), ka = dark(l1.px), kb = dark(l0.px);
  T.check('quality low: every changed shader built without the per-pixel parts', lowL[1] > 2 && lowL[0] === 0, JSON.stringify(lowL));
  T.check('quality low, day: the ground\'s light and the exposure as on the other qualities, the picture not burnt out', l1.gnd[1] > l0.gnd[1] * 1.3 && near(l1.hemiI, d1.hemiI) && near(l1.sunI, d1.sunI) && la.d > lb.d && ka > kb * 1.08 && la.m < 0.7, JSON.stringify([la, lb, ka, kb, l1.gnd, l0.gnd]));
  T.check('quality low: no page errors', L.errors.length === 0, L.errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
