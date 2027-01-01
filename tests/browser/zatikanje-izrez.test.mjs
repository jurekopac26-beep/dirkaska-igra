// The world's still meshes and VISOKA's plants out of the view not drawn (js/render.js, stillList, cullByDistance, castCut;
// docs/zatikanje-dirkalisca.md): round the lap, looking along the road and to its sides, the picture is the same to the bit as with all of
// them drawn, for fewer vertices and draw calls, and after the frame every mesh is as it was. Suzuka on every tier; Katu on VISOKA, whose
// far ground its own shader moves (it must be left to three.js: stillMovs).
//   node tests/browser/zatikanje-izrez.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('still meshes out of the view');
const srv = await serve();
const browser = await launch();
const N = 6;
try {
for (const [id, detail, less] of [['suzuka', 'high', 0.7], ['suzuka', 'med', 0.95], ['suzuka', 'low', 1], ['katu', 'high', 0.95]]) {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail, shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const r = await page.evaluate((N) => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player, W = Render.world, I = Render.info(); g.pause();
    const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d', { willReadFrequently: true });
    const shot = (all) => {
      Render.setDebug({ allCast: all, allStill: all }); I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); I.autoReset = true;
      x.drawImage(src, 0, 0); return { calls: I.render.calls, tris: I.render.triangles, px: x.getImageData(0, 0, c.width, c.height).data };
    };
    const differ = (a, b) => { let n = 0; for (let k = 0; k < a.px.length; k += 4) if (a.px[k] !== b.px[k] || a.px[k + 1] !== b.px[k + 1] || a.px[k + 2] !== b.px[k + 2]) n++; return n; };
    // (as they are between frames: the layer, shown, casting; and the plants' chunks)
    const state = () => W.still.map((s) => s.m.layers.mask + (s.m.visible ? 'v' : '-') + (s.m.castShadow ? 'c' : '-')).join() + '|' + (W.cull || []).map((q) => (q.m.visible ? 1 : 0) + (q.m.userData.ov ? 2 : 0)).join('');
    const o = { still: W.still.length, movs: 0, differ: 0, all: 0, cut: 0, callsAll: 0, callsCut: 0, state: 0 };
    for (let j = 0; j < N; j++) {
      const i = Tr.idx((j + 0.37) / N * Tr.len); P.place(Tr.px[i], Tr.pz[i], Tr.hd[i] + (j % 3 - 1) * 0.5); if (Tr.hasElev) P.y = P.py = Tr.hy[i]; P.q = Tr.query(P.x, P.z, i, P.q); P.vx = P.vz = 0;
      Render.resetCam(); for (let k = 0; k < 3; k++) Render.frame(1 / 60, 1, P, 'chase', {});
      shot(true); let a = shot(true);
      if (differ(a, shot(true))) { for (let k = 0; k < 300; k++) Render.frame(1 / 60, 1, P, 'chase', {}); a = shot(true); }   // (the light still going over to a tunnel's: let it settle)
      const s0 = state(), b = shot(false); if (state() !== s0) o.state++; o.differ += differ(a, b);
      o.all += a.tris; o.cut += b.tris; o.callsAll += a.calls; o.callsCut += b.calls;
    }
    o.movs = W.still.filter(Render.stillMovs).length; return o;
  }, N);
  const n = id + ' ' + detail;
  T.check(n + ': the still meshes are listed', r.still > 20, JSON.stringify(r.still));
  T.check(n + ': the same picture to the bit at ' + N + ' places round the lap', r.differ === 0, JSON.stringify(r.differ));
  T.check(n + ': fewer vertices and draw calls', r.cut <= r.all * less && r.callsCut <= r.callsAll, JSON.stringify({ all: r.all, cut: r.cut, callsAll: r.callsAll, callsCut: r.callsCut }));
  T.check(n + ': after the frame every mesh as it was', r.state === 0, JSON.stringify(r.state));
  if (id === 'katu') T.check(n + ': the meshes their own shader moves are known by their program', r.movs > 0 && r.movs < r.still, JSON.stringify({ movs: r.movs, still: r.still }));
  T.check(n + ': no errors on the page', !errors.length, JSON.stringify(errors.slice(0, 3)));
  await page.context().close();
}
} finally {
  await browser.close();
  await srv.close();
}
T.done();
