// VISOKA: the rivals' shadows drawn into the shadow map in one call (js/render-gneca.js). Render.ext.gneca.hold draws each car on its own as
// before: the picture has to be the same to the pixel, also with the cars knocked about (dents, panels lost) and with the plain bodies of
// Detajli avtov Preproste. Monaco in the rain at night: the lamps, the rain and the wet road of a full field, the most draw calls there are.
//   node tests/browser/gneca-sence.test.mjs
import { odpri, postavi, primerjaj, izpis, miruje, MEJA } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('the rivals\' shadows in one draw (js/render-gneca.js)');
const enako = (ime, r, manj) => {
  T.check(`${ime}: the same picture to the pixel`, miruje(r) && r.pic[0] === 0, izpis(r));
  T.check(`${ime}: at least ${manj} draw calls fewer, no more vertices`, r.was.c - r.now.c >= manj && r.now.v <= r.was.v, izpis(r));
};
try {
  const page = await dirka('monaco', { weather: 'rain', tod: 'night' }); await postavi(page, 800);
  const a = await primerjaj(page, 'gneca'); enako('22 cars, rain, night', a, 25);
  T.check(`22 cars, rain, night: at most ${MEJA.c} draw calls and ${MEJA.v} thousand vertices (before: over ${MEJA.c})`, a.now.c <= MEJA.c && a.now.v <= MEJA.v && a.was.c > MEJA.c, izpis(a));
  // the six nearest knocked about from all four corners: their bodies dented, panels off, the meshes built again
  const lost = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, L = g.race.cars.filter((c) => c !== P).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 6);
    for (const c of L) for (let k = 0; k < 8; k++) Core.applyDamage(c, 0.2, (k & 1 ? 1 : -1) * c.m.len / 2, (k & 2 ? 1 : -1) * c.m.wid / 2);
    for (let i = 0; i < 90; i++) Render.frame(1 / 60, 1, P, 'chase', {});
    return L.reduce((n, c) => n + Object.keys(c.lost || {}).filter((k) => c.lost[k]).length, 0);
  });
  enako(`six cars knocked about (${lost} panels lost)`, await primerjaj(page, 'gneca'), 15); T.check('the knocks took panels off', lost > 0, String(lost));
  await page.evaluate(() => {
    document.querySelector('[data-set="carDet"] button[data-v="normal"]').click(); const P = window.__game.race.player; for (let i = 0; i < 5; i++) Render.frame(1 / 60, 1, P, 'chase', {});
  });
  enako('the same field in the plain bodies', await primerjaj(page, 'gneca'), 10);
} finally { await konec(); }
