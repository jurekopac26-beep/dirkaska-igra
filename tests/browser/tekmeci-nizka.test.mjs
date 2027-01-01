// NIZKA: the rivals with less work as on the other two tiers (js/render-tekmeci.js, js/render-gneca.js): of a body only the triangles turned to
// the camera, all the wheels in a draw or two, all the shadows in one. Render.ext.tekmeci.hold and Render.ext.gneca.hold draw every car as
// before: the picture has to be the same. NIZKA draws straight to the screen and smooths nothing after, a pixel more or less stays as it is: the
// triangles that turn the camera almost only their edge are left on the list there (js/render-tekmeci.js thin). The same: as in tekmeci.test.mjs
// no pixel off by more than 24 of 255 and at most 30 of the 518 thousand off by more than 2, the shadows to the pixel. Monaco in the rain at
// night, the field standing, the camera on its way and all the cars knocked about; Pembrey on a dry day, the shadows in full sun, the field
// turned round.
//   node tests/browser/tekmeci-nizka.test.mjs
// @run 150 s
import { odpri, postavi, primerjaj, izpis, miruje } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('NIZKA: the rivals with less work (js/render-tekmeci.js, js/render-gneca.js)');
const NIZKA = { quality: 'normal', detail: 'low', zoom: 1.2, carDet: 'normal' };
const enako = async (ime, page, kaj, c, v) => {
  const r = await primerjaj(page, kaj); T.check(`${ime}: the same picture${kaj === 'gneca' ? ' to the pixel' : ''}`, miruje(r) && r.pic[0] <= (kaj === 'gneca' ? 0 : 30) && r.pic[1] === 0, izpis(r));
  T.check(`${ime}: at least ${c} draw calls and ${v} thousand vertices fewer`, r.was.c - r.now.c >= c && r.was.v - r.now.v >= v, izpis(r));
};
// n steps, each picture as now against the same one with every car drawn as before: premik moves what it moves before each
const poKorakih = (page, n, premik) => page.evaluate(([n, premik]) => {
  const g = window.__game, P = g.race.player, E = [Render.ext.tekmeci, Render.ext.gneca], cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const pic = (hold) => { for (const x of E) x.hold = hold; Render.frame(0, 1, P, 'chase', {}); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
  const r = { off: [], most: 0, moved: 0 }; let last = null;
  for (let k = 0; k < n; k++) {
    if (premik === 'kamera') { const s = k < 4 ? 0.12 : 1.5, D = [Math.cos(P.h), Math.sin(P.h)]; P.x += D[0] * s - D[1] * 0.1 * s; P.z += D[1] * s + D[0] * 0.1 * s; P.px = P.x; P.pz = P.z; P.ph = P.h; Render.frame(1 / 60, 1, P, 'chase', {}); }
    else { for (const c of g.race.cars) if (c !== P) c.place(c.x, c.z, c.h + 1.1); Render.frame(0, 1, P, 'chase', {}); }
    const a = pic(true), b = pic(false); let n = 0, m = 0;
    for (let i = 0; i < a.length; i += 4) { const e = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (e > 2) n++; if (e > r.most) r.most = e; if (last && Math.abs(b[i] - last[i]) > 8) m++; }
    r.off.push(n); if (m > w * h * 0.003) r.moved++; last = b;
  }
  return r;
}, [n, premik]);
const vsi = (ime, r, n) => T.check(`${ime}: every picture the same`, r.off.every((k) => k <= 30) && r.most <= 24 && r.moved >= n, JSON.stringify(r));
try {
  const page = await dirka('monaco', { ...NIZKA, weather: 'rain', tod: 'night' }); await postavi(page, 800);
  await enako('22 cars, rain, night', page, 'tekmeci', 30, 12); await enako('22 cars, rain, night, the shadows', page, 'gneca', 2, 0);
  vsi('the camera on its way', await poKorakih(page, 7, 'kamera'), 3); await postavi(page, 800);
  const off = await page.evaluate(() => {   // (all four corners of all the rivals: bodies dented, panels and wheels off, the meshes built again)
    const g = window.__game, P = g.race.player, L = g.race.cars.filter((c) => c !== P);
    for (const c of L) for (let k = 0; k < 8; k++) Core.applyDamage(c, 0.2, (k & 1 ? 1 : -1) * c.m.len / 2, (k & 2 ? 1 : -1) * c.m.wid / 2);
    Render.scene.visible = false; for (let i = 0; i < 90; i++) Render.frame(1 / 60, 1, P, 'chase', {}); Render.scene.visible = true; Render.frame(1 / 60, 1, P, 'chase', {});
    return L.reduce((n, c) => n + Object.keys(c.lost || {}).filter((k) => c.lost[k]).length, 0);
  });
  await enako(`all knocked about (${off} panels lost)`, page, 'tekmeci', 0, 60); await enako('all knocked about, the shadows', page, 'gneca', 2, 0); T.check('the knocks took panels off', off > 0, String(off));
  const suho = await dirka('pembrey', NIZKA); await postavi(suho, 0);
  await enako('a dry day', suho, 'tekmeci', 30, 12); await enako('a dry day, the shadows', suho, 'gneca', 10, 2); vsi('a dry day, the field turned round', await poKorakih(suho, 6, 'obrat'), 4);
} finally { await konec(); }
