// VISOKA: the plants by the road and the far view drawn only where the camera sees them (js/perf-rastje.js). World.perfRastje.hold draws
// the frame as before: the picture has to be the same (Gudauri's farthest trees have fewer faces: a few pixels at their edges), the frame
// under the limits (MEJA) where it was over them, the field of 22 cars ahead of the player.
//   node tests/browser/rastje.test.mjs
// @run 120 s
import { odpri, postavi, primerjaj, izpis, miruje, MEJA } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('the plants in the view only (js/perf-rastje.js)');
try {
  // [metres of the lap, at least so many thousand vertices fewer, of a thousand pixels so many may differ: a little, a lot]
  for (const [id, mesta] of [['gudauri', [[900, 400, 1, 0.1], [4350, 300, 2, 0.2]]], ['seoul', [[1600, 80, 0.1, 0]]]]) {
    const page = await dirka(id);
    for (const [s, manj, malo, mocno] of mesta) {
      await postavi(page, s); const r = await primerjaj(page, 'rastje'), ime = `${id} ${s} m`;
      T.check(`${ime}: the same picture`, miruje(r) && r.pic[0] <= r.px * malo / 1000 && r.pic[1] <= r.px * mocno / 1000, izpis(r));
      T.check(`${ime}: at least ${manj} thousand vertices fewer, no more draw calls`, r.was.v - r.now.v >= manj && r.now.c <= r.was.c, izpis(r));
      T.check(`${ime}: at most ${MEJA.c} draw calls and ${MEJA.v} thousand vertices`, r.now.c <= MEJA.c && r.now.v <= MEJA.v, `${r.now.c}, ${r.now.v}`);
    }
    await page.close();
  }
  // a race begun in winter, then summer chosen, and winter again: the lighter shapes, copies of the plants' own, take the season's colours too
  const page = await dirka('gudauri', { season: 'winter' });
  const r = await page.evaluate(() => {
    const w = Render.world, P = __game.race.player, out = {};
    const avg = (m) => { const a = m.geometry.attributes.color, s = [0, 0, 0]; for (let i = 0; i < a.count * 3; i++) s[i % 3] += a.array[i] / a.count; return s; };
    for (const k of ['winter', 'summer', 'winter again']) {
      Render.setAtmos({ season: k.split(' ')[0], tod: 'day' }); Render.frame(1 / 60, 1, P, 'chase', {});
      const L = World.perfRastje.of(w).V.filter((e) => e.c), D = L.map((e) => { const a = avg(e.a.m), c = avg(e.c.m); return Math.max(...a.map((x, i) => Math.abs(x - c[i]))); });
      out[k] = [L.length, +Math.max(...D).toFixed(3)];
    }
    return out;
  });
  for (const k in r) T.check(`gudauri, a race begun in winter, ${k}: the far plants have the near ones' colours`, r[k][0] > 0 && r[k][1] < 0.12, `${r[k][0]} kinds, means at most ${r[k][1]} apart`);
  await page.close();
} finally { await konec(); }
