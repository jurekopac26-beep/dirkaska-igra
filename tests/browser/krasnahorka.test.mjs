// Krásna Hôrka, Slovaška: the ground under the castle (js/world-krasnahorka.js, style.pads, laid by js/world-gore.js):
// 1. level at the heights the castle is built on: the terrain model has the castle itself in it, a hill up to 18 m too high that buried its walls
// 2. the road and the ground beside it up to the barrier untouched by the pads
// 3. the passing places of the temporary switch ?izog= not drawn without it
//   node tests/browser/krasnahorka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Krásna Hôrka: the ground under the castle');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', weather: 'dry', mode: 'tt', tod: 'day' }, { width: 480, height: 270 }, { seed: 12345 });
  await startTrack(page, 'krasnahorka');
  const r = await page.evaluate(() => {
    const W = Render.world, T = World.api.T;
    // the castle's three level plots [x, z, radius, height] in the track's metres (the style's pads)
    const pads = [[-1430, 1357.4, 38, -139.22], [-1382, 1369.4, 12, -140.22], [-1374, 1338.4, 10, -140.72]].map(([x, z, R, h]) => {
      let off = 0; for (let a = 0; a < 6.28; a += 0.4) for (let q = 0; q < 1; q += 0.2) off = Math.max(off, Math.abs(W.groundH(x + Math.cos(a) * R * q, z + Math.sin(a) * R * q) - h));
      return +off.toFixed(2);
    });
    let up = -1e9; for (let i = T.idx(T.finishS - 200); i < T.N; i++) for (let d = -T.w; d <= T.w; d += T.w / 4) up = Math.max(up, W.groundH(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d) - T.hy[i]);
    let izog = 0; W.root.traverse(o => { if (o.name === 'izogibalisca') izog++; });
    return { pads, up: +up.toFixed(2), izog };
  });
  T.check('the ground under the castle is level at its three heights (within 2 m where the plots meet)', r.pads.every(v => v < 2), `off by up to ${r.pads.join(', ')} m`);
  T.check('the ground stays under the road by the castle', r.up < 0.05, `highest ${r.up} m over it`);
  T.check('no passing places without the switch', r.izog === 0, `${r.izog} meshes`);
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
