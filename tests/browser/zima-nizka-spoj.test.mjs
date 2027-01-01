// The winter on NIZKA (js/render.js seasonWorld) and the still meshes joined there (js/telefon-spoj.js): a cell split back into its meshes
// is as snowy as it was joined. Before 29. 12. 2026 the season painted only the joined copies: whatever split a cell (a farther shape
// swapped in, a lamp) brought its meshes back in the summer's colours, on Killar brown and green ground beside the snowy road in 110 of
// its 212 cells from the start of the race on.
// Killar (split at the start) and Trebević (nothing split by itself; js/world-prehod.js writes the land's colour of the season into the
// joined ground), Katu (its road's colours stay as built, noSeason, js/world-katu.js: the split meshes' too): in the winter no mesh of a split cell has other colours than its cell; the picture from behind the car is the same joined
// and split, with the ordinary and with the cheaper shadows (settings.shadowLite); split in the winter, the summer brings back the colours
// the world was built with. No page errors.
//   node tests/browser/zima-nizka-spoj.test.mjs          (GAME_ROOT=<folder>: another copy of the game)
// @run 180 s
// @run with ^js\/(telefon-spoj|render|world-prehod)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('NIZKA pozimi: razdeljena celica kot združena');
const srv = await serve(), browser = await launch();
const probe = (page) => page.evaluate(() => {
  const g = __game, t = g.race.track, P = g.race.player, S = World.telefonSpoj, js = S.js.slice(), W = 480, H = 270; g.pause();
  const r = { key: Render.world.seasonKey, cells: js.length, split: js.filter(J => J.done).length };
  // the split cells some mesh of which has other values of the attribute n than the joined mesh had
  const other = (n) => js.filter(J => { const c = J.mesh.geometry.attributes[n]; if (!J.done || !c || !c.noSeason && !c.version) return false; let o = 0;
    for (const m of J.ms) { const a = m.geometry.attributes[n], k = a.count * a.itemSize; for (let i = 0; i < k; i++) if (Math.abs(a.array[i] - c.array[o + i]) > 1e-4) return true; o += k; } return false; }).length;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
  const shot = () => { cx.drawImage(Render.snapshot(P, 'chase', W), 0, 0, W, H); return cx.getImageData(0, 0, W, H).data; };
  const differ = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 9) n++; return n; };
  const frames = (n, dt = 0) => { for (let k = 0; k < n; k++) Render.frame(dt, 1, P, 'chase', {}); };   // (the time stands still: the sea and the clouds move between two pictures otherwise)
  const shadows = (lite) => { Render.applySettings({ quality: 'normal', shadows: true, shadowLite: lite, camera: 'chase', carDetail: 'normal' }); frames(2); };
  r.start = other('color');
  const s = t.open ? t.startS + t.raceLen * 0.3 : t.startS + t.len * 0.3, i = t.idx(s % t.len);
  P.place(t.px[i], t.pz[i], t.hd[i]); if (t.hasElev) P.y = P.py = t.hy[i]; P.q = t.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
  for (let k = 0; k < 60; k++) { P.vx = P.vz = P.w = 0; P.inThr = P.inSteer = 0; P.inBrk = 1; g.race.step(1 / 120); }   // (settled on its wheels: the camera looks along the road)
  Render.resetCam(); frames(6, 1 / 60);
  const A = {}; r.same = {}; r.pic = {};
  for (const lite of [false, true]) { shadows(lite); shot(); A[lite] = shot(); r.same[lite] = differ(A[lite], shot()); }
  S.undo(); r.all = js.filter(J => J.done).length; r.color = other('color'); r.edge = other('aPc'); r.edges = js.filter(J => J.mesh.geometry.attributes.aPc && J.mesh.geometry.attributes.aPc.version).length;
  for (const lite of [true, false]) { shadows(lite); shot(); r.pic[lite] = differ(A[lite], shot()); }
  // the summer after it: the colours the world was built with
  Render.setAtmos({ season: 'summer', tod: 'day' }); frames(1); r.summer = 0; r.meshes = 0;
  js.forEach((J, j) => J.ms.forEach((m, k) => { const a = m.geometry.attributes.color, b = window.__built[j][k]; if (!a) return; r.meshes++; if (b.some((x, i) => Math.abs(x - a.array[i]) > 1e-4)) r.summer++; }));
  return r;
});
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { detail: 'low', quality: 'normal', shadows: 1, camera: 'chase', weather: 'dry', season: 'winter', tod: 'day', mode: 'tt' }, { width: 480, height: 270 }, { seed: 11 });
  await page.evaluate(() => { const b = World.build; World.build = function () { const w = b.apply(this, arguments); window.__built = World.telefonSpoj.js.map(J => J.ms.map(m => { const a = m.geometry.attributes.color; return a ? a.array.slice() : null; })); return w; }; });   // (the colours as built, before the season)
  for (const id of ['killar', 'trebevic', 'katu']) {
    await startTrack(page, id); const r = await probe(page); console.log('  ' + id + ' ' + JSON.stringify(r));
    T.check(id + ': the winter, cells joined', r.key === 'winter' && r.cells > 20, r.key + ' ' + r.cells);
    T.check(id + ': the cells split at the start as snowy as joined', r.start === 0, r.start + ' of ' + r.split);
    T.check(id + ': every cell split, as snowy as joined', r.all === r.cells && r.color === 0, r.color + ' of ' + r.all);
    T.check(id + ': the land\'s colour at the road\'s edge too', r.edge === 0, r.edge + ' of ' + r.edges);
    for (const [lite, n] of [[false, 'ordinary'], [true, 'cheaper']]) T.check(id + ': the same picture joined and split, ' + n + ' shadows', r.pic[lite] <= r.same[lite] + 20, r.pic[lite] + ' px (the same twice ' + r.same[lite] + ')');
    T.check(id + ': the summer after it as built', r.summer === 0 && r.meshes > 100, r.summer + ' of ' + r.meshes);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
