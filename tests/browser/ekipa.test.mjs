// VISOKA: of the pit crews only the men in the view are drawn (js/render-ekipa.js). Render.ext.ekipa.hold draws all of them as before: the
// picture has to be the same to the pixel, on Pembrey past the pits (none in the view) and where the boxes are in sight.
//   node tests/browser/ekipa.test.mjs
import { odpri, postavi, primerjaj, izpis, miruje, MEJA } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('the pit crews in the view only (js/render-ekipa.js)');
try {
  const page = await dirka('pembrey'), len = await page.evaluate(() => window.__game.race.track.len), n = [];
  for (const s of [0, Math.round(len) - 200]) {
    await postavi(page, s); const r = await primerjaj(page, 'ekipa'); n.push(r.n);
    T.check(`pembrey ${s} m: the same picture to the pixel`, miruje(r) && r.pic[0] === 0, izpis(r));
    T.check(`pembrey ${s} m: no more draw calls and vertices than before`, r.now.c <= r.was.c && r.now.v <= r.was.v, izpis(r));
    if (!s) T.check(`pembrey 0 m: at most ${MEJA.c} draw calls and ${MEJA.v} thousand vertices (before: over them)`, r.now.c <= MEJA.c && r.now.v <= MEJA.v && r.was.v > MEJA.v, izpis(r));
  }
  T.check('the men: none drawn past the pits, some before them', n[0] === 0 && n[1] > 0, n.join(', '));
} finally { await konec(); }
