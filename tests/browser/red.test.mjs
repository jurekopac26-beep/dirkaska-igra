// The order the opaque things are drawn in on NIZKA (js/render-red.js, docs/hitrost-nizka.md): the road after what stands on it, the ground
// last, each from near to far, so that covered ground is not worked out. The picture, the draw calls and the triangles are the same as in
// three.js's order; three.js's own order is back after the frame, and on SREDNJA and VISOKA and on a frozen track it is never changed.
//   node tests/browser/red.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the draw order on NIZKA (js/render-red.js)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
// a frame in the new order (on 1), in three.js's (0) or as the track says (null): what was asked of the renderer, the order of the kinds, the picture
const frame = (page, on) => page.evaluate((on) => {
  const Q = Render.ext.red, P = window.__game.race.player, I = Render.info(), S = Render.scene, f0 = Q.frame, o0 = Q.off, asked = []; let R = null;
  Q.debug.on = on; Q.frame = (r, ...a) => { if (R !== r) { R = r; r.__sort = r.setOpaqueSort; r.setOpaqueSort = (f) => { asked.push(f ? 1 : 0); r.__sort(f); }; } f0(r, ...a); };
  Render.frame(0, 1, P, 'chase', {}); asked.length = 0;
  const seen = [], was = []; S.traverse((o) => { if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent && o.renderOrder === 0) { const b = o.onBeforeRender; was.push([o, b]); o.onBeforeRender = (r, s, c, g, m) => { if (s === S && m === o.material) seen.push(Q.rank(o, m)); }; } });
  I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  for (const [o, b] of was) o.onBeforeRender = b; R.setOpaqueSort = R.__sort; delete R.__sort; Q.frame = f0; Q.off = o0; Q.debug.on = null;
  return { asked: asked.join(), up: seen.every((v, i) => !i || v >= seen[i - 1]), kinds: [0, 1, 2].map((k) => seen.filter((v) => v === k).length), calls, tris, px, n: c.width * c.height };
}, on);
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.px.length; i += 4) if (Math.abs(a.px[i] - b.px[i]) + Math.abs(a.px[i + 1] - b.px[i + 1]) + Math.abs(a.px[i + 2] - b.px[i + 2]) > 3) n++; return n; };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 640, height: 300 }, { seed: 11 });
  for (const id of ['spa', 'hakone']) {
    await startTrack(page, id);
    await page.evaluate(() => { const g = window.__game; g.onAction('restart'); g.pause(); for (let i = 0; i < 12; i++) g.sim(1, true); Render.resetCam(); for (let i = 0; i < 4; i++) Render.frame(1 / 60, 1, g.race.player, 'chase', {}); });
    const a = await frame(page, null), b = await frame(page, 0), d = differ(a, b), n = JSON.stringify({ d, asked: [a.asked, b.asked], kinds: a.kinds, calls: [a.calls, b.calls], tris: [a.tris, b.tris] });
    T.check(`${id} on NIZKA: what stands on the ground first, then the road, the ground last; three.js's order back after the frame`, a.asked === '1,0' && a.up && a.kinds.every((k) => k > 0) && b.asked === '' && !b.up, n);
    T.check(`${id} on NIZKA: the same picture, draw calls and triangles`, d <= a.n * 1e-4 && a.calls === b.calls && a.tris === b.tris, n);
  }
  const on = await page.evaluate(() => { const Q = Render.ext.red, def = window.__game.race.track.def, r = [], R = { setOpaqueSort: (f) => r.push(f ? 1 : 0) }, t = (d, k) => { r.length = 0; Q.frame(R, d, k); Q.off(R); return r.join(); };
    return [t(def, 0), t(def, 1), t(def, 2), t({ ...def, test: true }, 0), t(null, 0)]; });
  T.check('only on NIZKA: not on SREDNJA and VISOKA, not on a frozen track, not without one', on.join('|') === '1,0||||', on.join('|'));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
