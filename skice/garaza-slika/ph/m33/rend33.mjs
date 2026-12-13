// ph/m28/rend28.mjs: message 28 (two rows of shut drawers, the m24 »2 Ikone« fronts), a copy of ph/m25/rend25.mjs drawing from game_k28 (ph/m28/patch28.py).
//   game_k25 (ph/m25/patch25.py): ?pcm=-0.5 the cabinet 0.5 m toward the camera, ?c4=1 four drawer columns (2 | 4 | 2 in one long shelf,
//   ?dm=a one element a drawer, ?dm=b two elements a drawer), ?ttd=1.4 the disc and the car 1.4 m toward the cabinet, ?rr= ?rs= the back
//   shelves on a smaller circle and scaled.
// node ph/m25/rend25.mjs <outdir> ['{"dsf":5.625,"jit":4,"passes":["scene","mon"],...}']
//   scene  the frame without the HUD: the game's shelf without its cars, signs, plinths (and without the game's SERVICE button unless keepBtn)
//   mon    + the two monitors (solve's "mons"), + the plan's SERVICE button (svc), + the car-wash buttons (wash), the shadow map drawn again
// "yaw": the user's camera turn (Garage3D._dbg.user.yaw, radians; the views to the left and right of the long shelf).
// With "jit": 4 every pass is drawn four times, the camera moved by parts of a pixel (averaged later).
import fs from 'node:fs';
import path from 'node:path';
import { openPh, twoFrames, W } from '../open_km.mjs';
const opt = Object.assign({
  dsf: 2.8125, jit: 1, passes: ['scene'],
  q: { proga: 'Jezero', pcm: -0.5, ttd: 1.4, cl: 'arc', c4: 1, dm: 'a', rr: 4.1, rs: 1.1 },
  pin: { y: 158, zm: 1.026766499844871, free: 1, short: 0, dn: 0, dw: 0 },
  pcmSvc: -0.5, fix: { cx: -1.12274, cz: -3.42952, b: 0.2295 }, fixIdx: 41,
  yaw: 0, keepBtn: false, svcB: null, labelB: null, svc: null, svcJs: 'ph/m25/svc25.js', wash: null, washJs: 'ph/m25/wash25.js',
  solve: null, screens: ['ph/scr3/a/out7/wind_ris.png', 'ph/scr3/a/out7/below_ris.png'], opt: { shellRefl: 0.24 },
  k: 2, s: 0.30, clip: null, hud: false, probe: null,
}, process.argv[3] ? JSON.parse(process.argv[3]) : {});
const out = path.resolve(W, process.argv[2] || 'ph/m28/r/test');
fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(), lap = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s  ' + m);
const url = 'file://' + W + '/' + (opt.game || 'game_k33') + '/garaza.html?' + Object.entries(opt.q).map(([k, v]) => k + '=' + v).join('&');
const JIT = opt.jit === 4 ? [[-0.125, -0.375], [0.375, -0.125], [-0.375, 0.125], [0.125, 0.375]] : opt.jit === 2 ? [[-0.25, -0.25], [0.25, 0.25]] : [[0, 0]];
const { br, pg } = await openPh({ dsf: opt.dsf, url });
pg.on('console', m => { const t = m.text(); if (!/Download the|GPU stall|Automatic fallback/.test(t)) console.log('page: ' + t.slice(0, 300)); });
// no HUD: only the 3D canvas stays visible (it gets the class __keep below)
if (!opt.hud) await pg.addStyleTag({ content: 'body *{visibility:hidden!important} .__keep{visibility:visible!important} html,body{background:#000!important}' });
await pg.evaluate(([pin, pcm, fix, svcB]) => { window.__PIN = pin; window.__PCM = pcm; window.__FIX41 = fix; if (svcB != null) window.__SVCB = svcB; }, [opt.pin, opt.pcmSvc, opt.fix, opt.svcB]);
await pg.addScriptTag({ path: path.join(W, 'ph/m18/mon_m.js') });
await pg.addScriptTag({ path: path.join(W, 'ph/m25/fix41_25.js') });
if (opt.svc) await pg.addScriptTag({ path: path.join(W, opt.svcJs) });
if (opt.wash) await pg.addScriptTag({ path: path.join(W, opt.washJs) });
const T = (Math.asin(opt.s) + 2 * Math.PI * opt.k) / 0.31;
const info = { T, opt, url, jit: JIT };
const fr = await pg.evaluate(({ T, yaw }) => {
  Garage3D.renderer.domElement.classList.add('__keep');
  const u = Garage3D._dbg.user; u.zoom = 1; u.yaw = yaw; u.vy = 0;
  window.__hi = (pr) => { const $ = id => document.getElementById(id), r = $('g-stage').getBoundingClientRect(), a = $('g-track').getBoundingClientRect(), b = $('g-prev').getBoundingClientRect();
    Garage3D.resize(r.width, r.height, pr); Garage3D.fitShift(a.bottom - r.top, b.top - r.top); const c = Garage3D.renderer.domElement; return [c.width, c.height]; };
  window.__draw = (n) => { const R = Math.random; Math.random = () => 0.5; try { for (let i = 0; i < (n || 3); i++) Garage3D.frame(0); } finally { Math.random = R; } };
  window.__jit = [0, 0]; window.__jitN = 0;
  const cam = Garage3D.camera, orig = cam.setViewOffset.bind(cam);
  cam.setViewOffset = (fw, fh, x, y, w, h) => { const e = Garage3D.renderer.domElement; window.__jitN++; return orig(fw, fh, x + window.__jit[0] * fw / e.width, y + window.__jit[1] * fh / e.height, w, h); };
  const f = __scout.freeze({ T, smoke: false });
  u.yaw = yaw; u.vy = 0; return f;
}, { T, yaw: opt.yaw });
lap('frozen at T ' + fr.T + ' (idle ' + fr.idle + ')');
info.hide = await pg.evaluate(([keepBtn, idx, labelB, labelArc]) => {
  const o = __scout.hideShelf(keepBtn ? true : false);
  if (!keepBtn) { const S = __scout.shelf(); S.signs.visible = true; S.signs.geometry.setDrawRange(48, 6); }      // the small SERVICE label stays
  if (!keepBtn && labelB != null) {      // (m25) the word moves along the arc with the button: about the arc's centre (world), by labelB - 0.1074
    const S = __scout.shelf(), g = S.signs.geometry, P = g.attributes.position, M = S.signs.matrixWorld, Mi = M.clone().invert(), V = new (M.constructor === Object ? Object : Garage3D.camera.position.constructor)();
    const db = labelB - 0.1074, c = Math.cos(db), s = Math.sin(db), cx = labelArc[0], cz = labelArc[1]; S.signs.updateMatrixWorld(true);
    const before = [], after = [];
    for (let i = 48; i < 54; i++) { V.fromBufferAttribute(P, i).applyMatrix4(M); before.push(V.toArray().map(x => +x.toFixed(4)));
      const dx = V.x - cx, dz = V.z - cz; V.x = cx + dx * c + dz * s; V.z = cz - dx * s + dz * c; after.push(V.toArray().map(x => +x.toFixed(4))); V.applyMatrix4(Mi); P.setXYZ(i, V.x, V.y, V.z); }
    P.needsUpdate = true; g.computeBoundingSphere(); o.label = { db, before: before[0], after: after[0], identity: M.elements.every((e, k) => Math.abs(e - [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1][k]) < 1e-9) };
  }
  let n = 0; Garage3D.scene.traverse(x => { if (x.isPoints && x.visible) { x.visible = false; n++; } });
  const m = Garage3D.scene.children[idx]; m.geometry.computeBoundingBox();
  o.fixMesh = { type: m.type, name: m.name, verts: m.geometry.attributes.position.count, box: [m.geometry.boundingBox.min.toArray(), m.geometry.boundingBox.max.toArray()].map(v => v.map(x => +x.toFixed(4))) };
  o.fix = __fix41(idx); o.points = n; return o;
}, [!!opt.keepBtn, opt.fixIdx, opt.labelB, [opt.fix.cx, opt.fix.cz]]);
lap('hidden ' + JSON.stringify(info.hide));
const size = await pg.evaluate((pr) => { const s = __hi(pr); __draw(3); return s; }, opt.dsf);
lap('canvas ' + size.join(' x '));
info.size = size;
const camInfo = () => pg.evaluate(() => {
  const c = Garage3D.camera, e = Garage3D.renderer.domElement, r = e.getBoundingClientRect(); c.updateMatrixWorld();
  const v = c.view ? { fullWidth: c.view.fullWidth, fullHeight: c.view.fullHeight, offsetX: c.view.offsetX, offsetY: c.view.offsetY, width: c.view.width, height: c.view.height } : null;
  const u = Garage3D._dbg.user;
  return { proj: Array.from(c.projectionMatrix.elements), view: Array.from(c.matrixWorldInverse.elements), world: Array.from(c.matrixWorld.elements), pos: c.position.toArray(), fov: c.fov, aspect: c.aspect, viewOff: v,
    client: [e.clientWidth, e.clientHeight], buf: [e.width, e.height], rect: [r.x, r.y, r.width, r.height], dpr: devicePixelRatio, shifted: Garage3D.shifted, jitN: window.__jitN, user: { yaw: u.yaw, zoom: u.zoom, vy: u.vy } };
});
info.cam = await camInfo();
if (opt.probe) info.probe = await pg.evaluate(new Function('return (' + opt.probe + ')()'));
const k = 1 / 2.8125, clip = opt.clip ? { x: opt.clip[0] * k, y: opt.clip[1] * k, width: (opt.clip[2] - opt.clip[0]) * k, height: (opt.clip[3] - opt.clip[1]) * k } : { x: 0, y: 0, width: 384, height: 832 };
info.clip = clip; info.pm = {};
const shot = async (name) => {
  info.pm[name] = [];
  for (let j = 0; j < JIT.length; j++) {
    const pm = await pg.evaluate((jv) => { window.__jit = jv; __draw(2); const e = Garage3D.camera.projectionMatrix.elements; return [e[8], e[9]]; }, JIT[j]);
    info.pm[name].push(pm);
    await twoFrames(pg);
    await pg.screenshot({ path: path.join(out, name + (JIT.length > 1 ? '_j' + j : '') + '.png'), clip });
  }
  await pg.evaluate(() => { window.__jit = [0, 0]; });
  lap('shot ' + name);
};
if (opt.passes.includes('scene')) await shot('scene');
if (opt.passes.includes('mon')) {
  const solve = opt.solve ? JSON.parse(fs.readFileSync(path.resolve(W, opt.solve), 'utf8')) : null;
  const durl = (f) => 'data:image/png;base64,' + fs.readFileSync(path.resolve(W, f)).toString('base64');
  info.build = await pg.evaluate(async ({ mons, urls, o, svc, wash, pr }) => {
    const r = {};
    if (mons) { const imgs = []; for (const u of urls) { const im = new Image(); im.src = u; await im.decode(); imgs.push(im); } const b = __mon.build(mons, imgs, o); r.mon = { env: !!b.env, aniso: b.aniso, info: b.info, meshes: b.meshes }; }
    if (svc) r.svc = __svc.build(svc);
    if (wash) r.wash = __wash.build(wash);
    r.size = __hi(pr); __draw(3); return r;
  }, { mons: solve ? solve.mons : null, urls: solve ? opt.screens.map(durl) : [], o: opt.opt, svc: opt.svc, wash: opt.wash, pr: opt.dsf });
  lap('built ' + JSON.stringify(info.build).slice(0, 400));
  info.camMon = await camInfo();
  if (opt.post) { const src = opt.post.startsWith('@') ? fs.readFileSync(path.resolve(W, opt.post.slice(1)), 'utf8') : opt.post;      // (M33: stanje po kliku ipd.)
    info.post = await pg.evaluate(new Function('a', 'return (' + src + ')(a)'), opt.postArg == null ? null : opt.postArg); await pg.evaluate(() => __draw(3)); lap('post ' + JSON.stringify(info.post).slice(0, 300)); }
  await shot('mon');
}
fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(info, null, 1));
await br.close();
lap('done');
