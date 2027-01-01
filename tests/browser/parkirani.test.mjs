// Parkirani avti ob progi so avti iz dirke (P12; js/trki/parkirani.js, js/render-parkirani.js), in the browser on NIZKA: the world writes
// the places down, the renderer draws the game's own models there in a few merged meshes, the race moves one a car drives into (the same
// knock as a rival's) and the renderer then draws that one on its own, damaged; Ponovi puts every one back. With the extension off the
// track's simple cars stand there as before and the race has none.
//   node tests/browser/parkirani.test.mjs
// @run 520 s
// @run with ^js/render-parkirani\.js$|^js/trki/parkirani\.js$|^js/sola/vozila\.js$|^js/render\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('parked cars are the race\'s cars (js/render-parkirani.js)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
const MAX = { pikes: 177, chapman: 203, mapileng: 134, ngorongoro: 151, monaco: 227 };   // (tests/golden/perf.json: the draw calls a frame on NIZKA may take)

// what stands there and what a frame from the start line costs
const look = (page) => page.evaluate(() => {
  const g = window.__game; g.pause();
  const R = g.race, P = R.parked, X = Render.ext.parkirani, I = Render.info(), pl = R.player;
  let park = null; Render.scene.traverse((o) => { if (o.name === 'parkirani') park = o; });
  const count = () => { I.autoReset = false; I.reset(); Render.frame(0, 1, pl, 'chase', {}); const c = I.render.calls; I.autoReset = true; return c; };
  // (the whole frame is counted at the start line, before the race moves: later it depends on where the rivals are; the parked cars' own
  //  share, a frame with them less a frame without, each second of the first ten)
  let calls = 0, share = 0;
  for (let s = 0; s <= 10; s++) {
    for (let i = 0; i < 20; i++) Render.frame(1 / 60, 1, pl, 'chase', {});
    const c = count(); if (!s) calls = c;
    if (park) { park.visible = false; share = Math.max(share, c - count()); park.visible = true; }
    if (s < 10) g.sim(1, true);
  }
  let root = null, simple = 0; Render.scene.traverse((o) => { if (o.name === 'parkirani') root = o; });
  const ids = P ? P.list.map(q => q.m.id) : [];
  return { info: X.info(), n: P ? P.list.length : 0, never: P ? P.list.filter(q => q.never).length : 0, act: P ? P.act.length : -1, calls, share, root: !!root, meshes: root ? root.children.length : 0,
    models: ids.every(id => Core.MODELS.some(m => m.id === id)), kinds: new Set(ids).size, dark: P ? P.list.filter(q => ((q.col >> 16) & 255) + ((q.col >> 8) & 255) + (q.col & 255) < 150).length : 0, simple };
});
// the player straight at the parked cars from the road, one after another, until one is knocked away
const knock = (page) => page.evaluate(() => {
  const g = window.__game, R = g.race, P = R.parked, Tr = R.track, pl = R.player, X = Render.ext.parkirani; g.pause();
  for (const q of P.list) {
    if (q.never) continue;
    const sg = q.d > 0 ? 1 : -1, i = q.qi, ux = Tr.nx[i] * sg, uz = Tr.nz[i] * sg, d0 = pl.dmg;
    pl.place(q.x0 - ux * 9, q.z0 - uz * 9, Math.atan2(uz, ux)); pl.vx = ux * 12; pl.vz = uz * 12; pl.w = 0; pl.offT = 0;
    let v = 0; for (let k = 0; k < 150; k++) { pl.inThr = 0.5; pl.inBrk = 0; pl.inSteer = 0; R.step(1 / 60); if (q.car) v = Math.max(v, Math.hypot(q.car.vx, q.car.vz)); }
    const moved = Math.hypot(q.x - q.x0, q.z - q.z0); if (moved < 0.5) continue;
    for (let k = 0; k < 240 && q.on; k++) { pl.inThr = 0; pl.inBrk = 1; R.step(1 / 60); }   // (until it stands again)
    for (let k = 0; k < 6; k++) Render.frame(1 / 60, 1, pl, 'chase', {});
    const c = q.car, I = X.info(); let own = 0; Render.scene.traverse((o) => { if (o.userData && o.userData.parkiran === q.i && o.visible) own++; });
    return { i: q.i, m: q.m.id, moved, v, dmg: c ? c.dmg : -1, dents: c ? c.dents.length : -1, turned: Math.abs(q.a - q.a0), on: q.on, hit: P.hit.length, act: P.act.length, info: I, own, pd: pl.dmg - d0,
      others: P.list.filter(o => o !== q && !o.car).length, n: P.list.length };
  }
  return null;
});
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 844, height: 390 }, { seed: 11 });
  // (the track, the fewest parked cars and the fewest models it has: Ngorongoro's are all safari off-roaders; fenced: a circuit whose barriers keep the race from them)
  for (const [id, least, sorts, fenced] of [['pikes', 11, 4], ['chapman', 11, 4], ['mapileng', 5, 2], ['ngorongoro', 10, 1], ['monaco', 140, 6, true]]) {
    await startTrack(page, id);
    const a = await look(page);
    T.check(`${id}: the race has the parked cars and the renderer draws them`, a.info.on && a.n >= least && a.info.cars === a.n && a.root, `${a.n} cars, ${a.info.groups} groups, ${a.meshes} meshes`);
    T.check(`${id}: each one is a model of the game, of several kinds, none dark`, a.models && a.kinds >= sorts && a.dark === 0, `${a.kinds} models, ${a.dark} dark`);
    T.check(`${id}: merged: far fewer meshes than cars, two a group`, a.info.groups * 2 === a.meshes && a.info.groups <= Math.ceil(a.n / 2), `${a.info.groups} groups`);
    T.check(`${id}: none computes before it is touched`, a.act === 0 && a.info.hit === 0, `${a.act} awake, ${a.never} out of reach`);
    T.check(`${id}: a frame from the start line within the phone's draw calls`, a.calls > 0 && a.calls <= MAX[id], `${a.calls} (max ${MAX[id]})`);
    T.check(`${id}: the parked cars take few of a frame's draw calls on the first ten seconds`, a.share >= 0 && a.share <= 16, `${a.share} at most`);
    const k = await knock(page);
    if (fenced) T.check(`${id}: behind the circuit's barriers none is reached`, !k, k ? `${k.m}: ${k.moved.toFixed(2)} m` : 'none reached');
    else T.check(`${id}: a car driven into moves`, !!k && k.moved >= 0.5, k ? `${k.m}: ${k.moved.toFixed(2)} m, ${k.v.toFixed(1)} m/s, turned ${k.turned.toFixed(2)}` : 'none reached');
    if (k) {
      T.check(`${id}: it stands again and sleeps where it stopped`, !k.on && k.act === 0, `${k.act} awake`);
      T.check(`${id}: the renderer draws it on its own, out of its group`, k.info.hit >= 1 && k.info.whole + k.info.one >= 1, JSON.stringify(k.info));
      T.check(`${id}: the other cars were not woken by it`, k.others >= k.n - 6, `${k.n - 1 - k.others} others awake`);
      if (id === 'chapman') T.check(`${id}: hit at speed it is damaged as a rival is`, k.dmg > 0 || k.dents > 0, `dmg ${k.dmg.toFixed(3)}, ${k.dents} dents, the player +${k.pd.toFixed(3)}`);
    }
    const b = await page.evaluate(async () => {
      const g = window.__game; g.onAction('restart'); await new Promise(r => setTimeout(r, 1500)); g.pause();
      const R = g.race, P = R.parked; for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, R.player, 'chase', {});
      return { info: Render.ext.parkirani.info(), n: P ? P.list.length : 0, back: P ? P.list.every(q => !q.car && !q.moved && q.x === q.x0 && q.z === q.z0) : false, hit: P ? P.hit.length : -1 };
    });
    T.check(`${id}: Ponovi puts every one back in its place, whole`, b.back && b.hit === 0 && b.info.hit === 0 && b.n === a.n && b.info.cars === a.n, JSON.stringify(b.info));
  }
  await page.evaluate(() => { Render.ext.parkirani.debug.on = 0; });
  await startTrack(page, 'pikes');   // (another track than the last: its world is built anew)
  const o = await page.evaluate(() => { const R = window.__game.race; let root = false; Render.scene.traverse((x) => { if (x.name === 'parkirani') root = true; }); return { on: Render.ext.parkirani.info().on, parked: !!R.parked, root }; });
  T.check('switched off: the track\'s simple cars, none in the race', !o.on && !o.parked && !o.root, JSON.stringify(o));
  await page.evaluate(() => { Render.ext.parkirani.debug.on = null; });
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) { T.check('the test ran', false, String(e && e.message || e).slice(0, 300)); }
finally { await browser.close(); srv.close(); }
T.done();
