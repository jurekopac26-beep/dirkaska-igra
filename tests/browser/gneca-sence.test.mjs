// VISOKA: the rivals' shadows drawn into the shadow map in one call (js/render-gneca.js). Render.ext.gneca.hold draws each car on its own as
// before: the picture has to be the same to the pixel, also with the cars knocked about (dents, panels lost) and with the plain bodies of
// Detajli avtov Preproste. Monaco in the rain at night: the lamps, the rain and the wet road of a full field, the most draw calls there are;
// Pembrey on a dry day: the shadows in full sun.
//   node tests/browser/gneca-sence.test.mjs
// @run 240 s
import { odpri, postavi, primerjaj, izpis, miruje, MEJA } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('the rivals\' shadows in one draw (js/render-gneca.js)');
const enako = (ime, r, manj) => {
  T.check(`${ime}: the same picture to the pixel`, miruje(r) && r.pic[0] === 0, izpis(r));
  T.check(`${ime}: at least ${manj} draw calls fewer, no more vertices`, r.was.c - r.now.c >= manj && r.now.v <= r.was.v, izpis(r));
};
try {
  const page = await dirka('monaco', { weather: 'rain', tod: 'night' }); await postavi(page, 800);
  const a = await primerjaj(page, 'gneca'); enako('22 cars, rain, night', a, 20);
  T.check(`22 cars, rain, night: at most ${MEJA.c} draw calls and ${MEJA.v} thousand vertices`, a.now.c <= MEJA.c && a.now.v <= MEJA.v, izpis(a));
  // the six nearest knocked about from all four corners: their bodies dented, panels off, the meshes built again
  const lost = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, L = g.race.cars.filter((c) => c !== P).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 6);
    for (const c of L) for (let k = 0; k < 8; k++) Core.applyDamage(c, 0.2, (k & 1 ? 1 : -1) * c.m.len / 2, (k & 2 ? 1 : -1) * c.m.wid / 2);
    Render.scene.visible = false; for (let i = 0; i < 90; i++) Render.frame(1 / 60, 1, P, 'chase', {}); Render.scene.visible = true; Render.frame(1 / 60, 1, P, 'chase', {});   // (the panels' way off needs no picture)
    return L.reduce((n, c) => n + Object.keys(c.lost || {}).filter((k) => c.lost[k]).length, 0);
  });
  enako(`six cars knocked about (${lost} panels lost)`, await primerjaj(page, 'gneca'), 15); T.check('the knocks took panels off', lost > 0, String(lost));
  await page.evaluate(() => {
    document.querySelector('[data-set="carDet"] button[data-v="normal"]').click(); const P = window.__game.race.player; for (let i = 0; i < 5; i++) Render.frame(1 / 60, 1, P, 'chase', {});
  });
  enako('the same field in the plain bodies', await primerjaj(page, 'gneca'), 10);
  // a dry day: the shadows lie on the road in full sun. Only the triangles that count for a shadow go over, by how the car stands to the sun (turned,
  // closed): the whole field turned round step by step, each time the same picture as with every car on its own and whole
  const suho = await dirka('pembrey'); await postavi(suho, 0); enako('a dry day', await primerjaj(suho, 'gneca'), 20);
  const k = await suho.evaluate(() => {
    const g = window.__game, P = g.race.player, X = Render.ext.gneca, L = g.race.cars.filter((c) => c !== P), cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl');
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, fr = (dt = 0) => Render.frame(dt, 1, P, 'chase', {}), pic = () => { fr(); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const off = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 2 || Math.abs(a[i + 1] - b[i + 1]) > 2 || Math.abs(a[i + 2] - b[i + 2]) > 2) n++; return n; };
    const r = { off: [], fills: [], still: 0, seen: 0 };
    for (const d of [1.6, 1.6, 1.6, 1.6, 0.1]) {   // (to each side of him, then by less than KEEP: the same triangles still do; no time passes, so that the big screen keeps its picture)
      const f = X.fills; for (const c of L) c.place(c.x, c.z, c.h + d); fr();
      X.hold = true; const a = pic(); X.hold = false; const b = pic(); r.off.push(off(a, b)); r.fills.push(X.fills - f);
    }
    const f = X.fills, a = pic(); for (let i = 0; i < 5; i++) fr(); r.still = X.fills - f;
    const M = []; for (const c of L) { const v = Render.viewOf(c); for (const m of [v.body, v.partsM, ...(v.shadowOnly || [])]) if (m && m.castShadow) { m.castShadow = false; M.push(m); } }
    r.seen = off(a, pic()); for (const m of M) m.castShadow = true; return r;
  });
  T.check('a dry day, the field turned round: the same picture to the pixel', k.off.every((n) => n === 0), JSON.stringify(k));
  T.check('a dry day: the shadows are in the picture, a car\'s triangles are chosen anew when he has turned, not in every frame and not for a little', k.seen > 500 && k.fills.slice(0, 4).every((n) => n > 0) && k.fills[4] === 0 && k.still === 0, JSON.stringify(k));
} finally { await konec(); }
