// The order the opaque things are drawn in on NIZKA (js/render-red.js, docs/hitrost-nizka.md): the road after what stands on it, the ground
// last, each from near to far, so that covered ground is not worked out. The picture, the draw calls and the triangles are the same as in
// three.js's order; three.js's own order is back after the frame, and on SREDNJA and VISOKA and on a frozen track it is never changed.
// And the ground's picture read once a read there (js/render-ostrina.js): set on the GPU's texture alone, whole again on a better quality.
//   node tests/browser/red.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the draw order on NIZKA (js/render-red.js)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
// frames as the track says (null), in three.js's order (0) or in the new one (1): what was asked of the renderer, the order of the kinds, the
// picture. All of them in one go, with nothing between: the page's own loop, a picture that comes to the GPU late or the crowd would else
// change the scene from one to the next, and that has nothing to do with the order (three.js's order before and after: the control)
const frames = (page, list) => page.evaluate((list) => list.map((on) => {
  const Q = Render.ext.red, P = window.__game.race.player, I = Render.info(), S = Render.scene, f0 = Q.frame, o0 = Q.off, asked = []; let R = null;
  Q.debug.on = on; Q.frame = (r, ...a) => { if (R !== r) { R = r; r.__sort = r.setOpaqueSort; r.setOpaqueSort = (f) => { asked.push(f ? 1 : 0); r.__sort(f); }; } f0(r, ...a); };
  Render.frame(0, 1, P, 'chase', {}); asked.length = 0;
  const seen = [], was = []; S.traverse((o) => { if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent && o.renderOrder === 0) { const b = o.onBeforeRender; was.push([o, b]); o.onBeforeRender = (r, s, c, g, m) => { if (s === S && m === o.material) seen.push(Q.rank(o, m)); }; } });
  I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  for (const [o, b] of was) o.onBeforeRender = b; R.setOpaqueSort = R.__sort; delete R.__sort; Q.frame = f0; Q.off = o0; Q.debug.on = null;
  return { asked: asked.join(), up: seen.every((v, i) => !i || v >= seen[i - 1]), kinds: [0, 1, 2].map((k) => seen.filter((v) => v === k).length), calls, tris, px, n: c.width * c.height };
}), list);
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.px.length; i += 4) if (Math.abs(a.px[i] - b.px[i]) + Math.abs(a.px[i + 1] - b.px[i + 1]) + Math.abs(a.px[i + 2] - b.px[i + 2]) > 3) n++; return n; };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 640, height: 300 }, { seed: 11 });
  for (const id of ['spa', 'hakone']) {
    await startTrack(page, id);
    await page.evaluate(() => { const g = window.__game; g.onAction('restart'); g.pause(); for (let i = 0; i < 12; i++) g.sim(1, true); Render.resetCam(); for (let i = 0; i < 4; i++) Render.frame(1 / 60, 1, g.race.player, 'chase', {}); });
    const [b0, a, b] = await frames(page, [0, null, 0]), d = differ(a, b), same = differ(b0, b), n = JSON.stringify({ d, same, asked: [a.asked, b.asked], kinds: a.kinds, calls: [a.calls, b.calls], tris: [a.tris, b.tris] });
    T.check(`${id} on NIZKA: what stands on the ground first, then the road, the ground last; three.js's order back after the frame`, a.asked === '1,0' && a.up && a.kinds.every((k) => k > 0) && b.asked === '' && !b.up, n);
    T.check(`${id} on NIZKA: the same picture, draw calls and triangles`, same === 0 && d <= a.n * 1e-4 && a.calls === b.calls && a.tris === b.tris, n);
  }
  const on = await page.evaluate(() => { const Q = Render.ext.red, def = window.__game.race.track.def, r = [], R = { setOpaqueSort: (f) => r.push(f ? 1 : 0) }, t = (d, k) => { r.length = 0; Q.frame(R, d, k); Q.off(R); return r.join(); };
    return [t(def, 0), t(def, 1), t(def, 2), t({ ...def, test: true }, 0), t(null, 0)]; });
  T.check('only on NIZKA: not on SREDNJA and VISOKA, not on a frozen track, not without one', on.join('|') === '1,0||||', on.join('|'));
  // the reads of the textures (anisotropy) as the GPU has them: on NIZKA the ground's once, the asphalt's at most twice, the cut-out and see-through things' as made
  const reads = (on) => page.evaluate((on) => {
    const O = Render.ext.ostrina, S = Render.scene, P = window.__game.race.player, f0 = O.frame; let R = null, n = 0;
    O.debug.on = on; O.frame = (r, ...a) => { R = r; f0(r, ...a); }; for (let i = 0; i < 95; i++) if (i < 2 || i > 92) Render.frame(0, 1, P, 'chase', {}); else f0(R, S, window.__game.race.track.def, 0); O.frame = f0;
    const gl = R.getContext(), L = { solid: new Set(), road: new Set(), cut: new Set() };   // (cut: and the drawn signs, which repeat neither way)
    S.traverse((o) => { for (const m of [].concat(o.material || [])) { const t = m.map; if (!t || !(t.anisotropy > 1) || !R.properties.get(t).__webglTexture) continue; L[m.transparent || m.alphaTest > 0 || t.wrapS !== 1000 && t.wrapT !== 1000 ? 'cut' : m.userData.asLook ? 'road' : 'solid'].add(t); } });
    const get = (t) => { R.state.bindTexture(gl.TEXTURE_2D, R.properties.get(t).__webglTexture); return gl.getTexParameter(gl.TEXTURE_2D, 0x84FE); }, out = {};
    for (const k in L) { out[k] = { n: 0, max: 0, whole: true }; for (const t of L[k]) { if (k !== 'cut' && L.cut.has(t) || k === 'solid' && L.road.has(t)) continue; const v = get(t); out[k].n++; out[k].max = Math.max(out[k].max, v); if (v !== Math.min(t.anisotropy, R.capabilities.getMaxAnisotropy())) out[k].whole = false; } }
    R.state.unbindTexture(); O.debug.on = null; return out;
  }, on);
  const r1 = await reads(1), r0 = await reads(0), rn = JSON.stringify([r1, r0]);
  T.check("on NIZKA the ground's picture is read once, the asphalt's at most twice, the cut-out things' and the signs' as made", r1.solid.n > 0 && r1.solid.max === 1 && r1.road.n > 0 && r1.road.max <= 2 && r1.cut.n > 0 && r1.cut.whole, rn);
  T.check('off again: every texture read as it was made', r0.solid.whole && r0.road.whole && r0.cut.whole && r0.solid.max > 1, rn);
  // a picture that comes to the GPU later, or is sent there again (three.js then sets its reads as made), is read as the rest from the next frame on
  const late = await page.evaluate(() => {
    const O = Render.ext.ostrina, S = Render.scene, P = window.__game.race.player, f0 = O.frame; let R = null, t = null;
    O.debug.on = 1; O.frame = (r, ...a) => { R = r; f0(r, ...a); }; const draw = () => Render.frame(0, 1, P, 'chase', {}); draw(); draw();
    const gl = R.getContext(), get = () => { R.state.bindTexture(gl.TEXTURE_2D, R.properties.get(t).__webglTexture); const v = gl.getTexParameter(gl.TEXTURE_2D, 0x84FE); R.state.unbindTexture(); return v; };
    S.traverse((o) => { let v = o.isMesh; for (let q = o; q && v; q = q.parent) v = q.visible; const m = o.material; if (t || !v || Array.isArray(m) || !m.map || !m.map.image || !(m.map.anisotropy > 1) || !R.properties.get(m.map).__webglTexture) return; t = m.map; if (get() !== 1) t = null; });
    if (!t) return null; const out = [get()]; t.needsUpdate = true; R.initTexture(t); out.push(get()); draw(); out.push(get()); O.frame = f0; O.debug.on = null; return out;
  });
  T.check('a picture that comes to the GPU later is read once from the next frame on', !!late && late[0] === 1 && late[1] > 1 && late[2] === 1, JSON.stringify(late));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
