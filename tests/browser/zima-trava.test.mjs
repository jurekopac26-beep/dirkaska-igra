// The winter on a track that draws its own grass (its shader reads no picture of Render's snow, js/render.js seasonWorld): Sosnová's ground
// (js/world-sosnova.js, soGround) stayed green under white bushes and roofs. Here the share of the frame that is green, from behind the car,
// in a race begun in winter, in the summer after it and in the winter again. Another such track: one more entry in AT.
//   node tests/browser/zima-trava.test.mjs          (GAME_ROOT=<folder>: another copy of the game)
// @run 40 s
// @run with ^js\/(render|world-sosnova)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('pozimi sneg tudi na travi, ki jo riše proga sama');
const srv = await serve(), browser = await launch();
// where the grass shows most, and the least share of green there in the summer (%)
// (green means grass: the leaves under the snow are paler, blue over 0.7 of the green, and do not count)
const AT = { sosnova: [0.2, 30] };
const probe = (page, k) => page.evaluate((k) => {
  const g = __game, t = g.race.track, P = g.race.player; g.pause();
  const i = t.idx(t.len * k); P.place(t.px[i], t.pz[i], t.hd[i]); if (t.hasElev) P.y = P.py = t.hy[i]; P.q = t.query(P.x, P.z, i, P.q); Render.resetCam();
  const cv = document.createElement('canvas'), c2 = cv.getContext('2d', { willReadFrequently: true }); cv.width = 480; cv.height = 270;
  const green = () => { for (let n = 0; n < 3; n++) Render.frame(1 / 60, 1, P, 'chase', {});
    c2.drawImage(Render.snapshot(P, 'chase', 480), 0, 0, 480, 270); const d = c2.getImageData(0, 0, 480, 270).data; let n = 0;
    for (let q = 0; q < d.length; q += 4) if (d[q + 1] > 40 && d[q + 1] - Math.max(d[q], d[q + 2]) > 12 && d[q + 2] < 0.7 * d[q + 1]) n++; return +(400 * n / d.length).toFixed(2); };
  const r = { winter: green() };
  Render.setAtmos({ season: 'summer', tod: 'day' }); r.summer = green();
  Render.setAtmos({ season: 'winter', tod: 'day' }); r.again = green();
  return r;
}, k);
try {
  await Promise.all(Object.keys(AT).map(async (id) => {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { detail: 'low', quality: 'normal', shadows: 1, camera: 'chase', weather: 'dry', season: 'winter', tod: 'day', mode: 'tt' }, { width: 480, height: 270 }, { seed: 11 });
    await startTrack(page, id); const r = await probe(page, AT[id][0]); console.log('  ' + id + ' ' + JSON.stringify(r));
    T.check(id + ': the grass is green in summer', r.summer > AT[id][1], r.summer + ' %');
    T.check(id + ': snow on it in winter, from the start of the race and after a summer', Math.max(r.winter, r.again) < 1.5, r.winter + ' %, ' + r.again + ' %');
    T.check(id + ': no page errors', !errors.length, errors.slice(0, 3).join(' | '));
  }));
} finally { await browser.close(); await srv.close(); }
T.done();
