// VISOKA: the rivals' bodies and wheels with less work (js/render-tekmeci.js): of a body only the triangles turned to the camera, all the
// wheels in a draw or two. Render.ext.tekmeci.hold draws every car as before: the picture has to be the same, also while the camera moves (the
// lists of triangles are kept for a while), with the cars knocked about, other tyres on, a burnt, a lost and a squashed wheel and the plain
// bodies of Detajli avtov Preproste. The same: no pixel off by more than 24 of 255, at most 30 of the 518 thousand off by more than 2 (a
// triangle seen edge on and turned away by a hair still gave a pixel now and then; it is not sent any more). Monaco in the rain at night: the
// fullest picture there is.
// The far bodies with their close points drawn as one (join): not the same picture, but one that cannot be told from it; the other checks are
// without it.
//   node tests/browser/tekmeci.test.mjs
// @run 180 s
import { odpri, postavi, primerjaj, izpis, miruje, MEJA } from './ista-slika-telo.mjs';

const { T, dirka, konec } = await odpri('the rivals\' bodies and wheels with less work (js/render-tekmeci.js)');
const ista = (r) => miruje(r) && r.pic[0] <= 30 && r.pic[1] === 0;
const enako = (ime, r, c, v) => {
  T.check(`${ime}: the same picture`, ista(r), izpis(r));
  T.check(`${ime}: at least ${c} draw calls and ${v} thousand vertices fewer`, r.was.c - r.now.c >= c && r.was.v - r.now.v >= v, izpis(r));
};
try {
  const page = await dirka('monaco', { weather: 'rain', tod: 'night' }); await postavi(page, 800);
  const a = await primerjaj(page, 'tekmeci'); enako('22 cars, rain, night', a, 60, 80);
  T.check(`22 cars, rain, night: at most ${MEJA.c} draw calls and ${MEJA.v} thousand vertices (before: over both)`, a.now.c <= MEJA.c && a.now.v <= MEJA.v && a.was.c > MEJA.c && a.was.v > MEJA.v, izpis(a));
  // the camera on its way past the field: each picture against the whole cars, the lists made for an earlier place of it kept as long as they hold
  const pot = await page.evaluate(() => {
    const X = Render.ext.tekmeci, P = window.__game.race.player, cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const pic = () => { Render.frame(0, 1, P, 'chase', {}); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const D = [Math.cos(P.h), Math.sin(P.h)], r = { off: [], most: 0, fills: [], moved: 0 }; let last = null; pic();
    for (let k = 0; k < 8; k++) {
      const s = k < 5 ? 0.12 : 1.5; P.x += D[0] * s - D[1] * 0.1 * s; P.z += D[1] * s + D[0] * 0.1 * s; P.px = P.x; P.pz = P.z; P.ph = P.h; const f = X.fills; Render.frame(1 / 60, 1, P, 'chase', {});
      X.hold = false; const a = pic(); r.fills.push(X.fills - f); X.hold = true; const b = pic(); X.hold = false; let n = 0, m = 0;
      for (let i = 0; i < a.length; i += 4) { const e = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (e > 2) n++; if (e > r.most) r.most = e; if (last && Math.abs(a[i] - last[i]) > 8) m++; } r.off.push(n); if (m > w * h * 0.01) r.moved++; last = a;
    }
    return r;
  });
  T.check('the camera on its way: every picture the same', pot.off.every((n) => n <= 30) && pot.most <= 24 && pot.moved >= 3, JSON.stringify(pot));
  T.check('the camera on its way: the lists are not made again in every frame', pot.fills.slice(0, 5).some((n) => n < 11) && pot.fills.some((n) => n > 0), JSON.stringify(pot.fills));
  // far off the points within half a pixel as one: the lists come by themselves, a small part of the work a picture (only the bodies drawn meanwhile)
  await postavi(page, 800);
  const d = await page.evaluate(() => {
    const X = Render.ext.tekmeci, G = window.__game, P = G.race.player, I = Render.info(), cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const fr = (dt) => Render.frame(dt || 0, 1, P, 'chase', {}), pic = () => { fr(); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; }, cost = () => { I.autoReset = false; I.reset(); fr(); I.autoReset = true; return [I.render.calls, Math.round(I.render.triangles * 3 / 1000)]; };
    const off = (a, b) => { const r = [0, 0, 0, 0]; for (let i = 0; i < a.length; i += 4) { const e = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (e > 2) r[0]++; if (e > 24) r[1]++; if (e > 64) r[2]++; if (e > r[3]) r[3] = e; } return r; };
    const N = G.race.cars.filter((c) => c !== P), up = new Set(); for (const c of N) for (let o = Render.viewOf(c).body; o; o = o.parent) up.add(o);
    const rest = Render.scene.children.filter((o) => !up.has(o) && o.visible), only = (yes) => { for (const o of rest) o.visible = !yes; };
    // pictures until no list has been made for so long that none is on its way
    const lists = () => { let n = 0, first = 0, j = X.joins, still = 0; const j0 = j; while (still < 70 && n < 1500) { fr(); n++; still++; if (X.joins !== j) { j = X.joins; still = 0; first = first || n; } } return { made: j - j0, first, n: n - still }; };
    const r = {}, a = pic(); r.was = cost(); r.none = X.far; X.join = 0.5; only(true); r.half = lists(); only(false); r.pic = off(a, pic()); r.now = cost(); r.far = [X.far, X.bodies];
    X.join = 0.25; fr(); r.less = [X.far, X.bodies]; X.join = 0.5; fr();
    // the last of the field knocked: whole again at once, its new lists only after a while
    const c = N.reduce((a, b) => Math.hypot(a.x - P.x, a.z - P.z) > Math.hypot(b.x - P.x, b.z - P.z) ? a : b), j = X.joins; only(true); fr(); const f = X.far; for (let k = 0; k < 4; k++) Core.applyDamage(c, 0.2, (k & 1 ? 1 : -1) * c.m.len / 2, (k & 2 ? 1 : -1) * c.m.wid / 2);
    let least = f, n = 0; for (let i = 0; i < 20; i++) { fr(1 / 60); least = Math.min(least, X.far); } while (X.far < f && n < 400) { fr(1 / 60); n++; } r.knock = { f, least, n, made: X.joins - j }; only(false);
    X.join = 0; fr(); r.zero = X.far; return Object.assign(r, { px: w * h });
  });
  T.check('far bodies with the close points as one: none without it, all of the field with it, fewer when less is asked', d.none === 0 && d.zero === 0 && d.far[0] >= 15 && d.less[0] < d.far[0], JSON.stringify(d));
  T.check('their lists: one after another, each over many pictures', d.half.made >= d.far[0] && d.half.first >= 15 && d.half.n >= d.half.made * 10, JSON.stringify(d.half));
  T.check('with them at least 20 thousand vertices fewer, as many calls', d.was[1] - d.now[1] >= 20 && d.now[0] === d.was[0], JSON.stringify([d.was, d.now]));
  T.check('with them single pixels off, hardly any by much', d.pic[0] <= d.px * 0.002 && d.pic[1] <= 40 && d.pic[2] <= 5, JSON.stringify([d.pic, d.px]));
  T.check('a knocked one is drawn whole at once, with the points as one after a while again', d.knock.least < d.knock.f && d.knock.n >= 15 && d.knock.n < 400 && d.knock.made >= 1, JSON.stringify(d.knock));
  // the six nearest knocked about from all four corners; wheels of the nearest in the view: a burnt one (its own material), a lost one, a squashed one, and other tyres on the next two
  await postavi(page, 800); const was = await page.evaluate(() => Render.ext.tekmeci.builds);
  const L = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, N = g.race.cars.filter((c) => c !== P).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)), L = N.slice(0, 6), fr = (n) => { for (let i = 0; i < n; i++) Render.frame(1 / 60, 1, P, 'chase', {}); };
    for (const c of L) for (let k = 0; k < 8; k++) Core.applyDamage(c, 0.2, (k & 1 ? 1 : -1) * c.m.len / 2, (k & 2 ? 1 : -1) * c.m.wid / 2);
    Render.scene.visible = false; fr(90); Render.scene.visible = true; fr(1); const X = Render.ext.tekmeci, W = (v) => v.wf.concat(v.wr), on = (v, yes) => { for (const w of W(v)) w.visible = yes; fr(1); return X.wheels; };
    const V = N.filter((c) => (c.x - P.x) * Math.cos(P.h) + (c.z - P.z) * Math.sin(P.h) > 3).map((c) => Render.viewOf(c)).filter((v) => { const n = on(v, false); return on(v, true) >= n + 2; }), B0 = X.builds, a = V[0];   // (those with the wheels in the picture)
    W(a)[0].material = W(a)[0].material.clone(); W(a)[1].visible = false; W(a)[2].scale.y = 0.9;
    for (const w of W(V[1])) { const q = w.geometry = w.geometry.clone(), C = q.attributes.color; for (let i = 0; i < C.count; i++) C.setXYZ(i, 1, 0.8, 0.1); }   // (as many points: written over in their place)
    fr(2); const B1 = X.builds, other = V.find((v) => W(v)[0].geometry.attributes.position.count !== W(V[2])[0].geometry.attributes.position.count);
    if (other) for (const w of W(V[2])) w.geometry = W(other)[0].geometry; fr(2);
    return { ahead: V.length, lost: L.reduce((n, c) => n + Object.keys(c.lost || {}).filter((k) => c.lost[k]).length, 0), place: B1 - B0, other: !!other, anew: X.builds - B1 };
  });
  enako(`knocked about (${L.lost} panels lost), other wheels`, await primerjaj(page, 'tekmeci'), 50, 60);
  T.check('the knocks took panels off; tyres with as many points written in their place, others: the buffer once more', L.lost > 0 && L.place === 0 && L.other && L.anew === 1, JSON.stringify([was, L]));
  await page.evaluate(() => {
    document.querySelector('[data-set="carDet"] button[data-v="normal"]').click(); const P = window.__game.race.player; for (let i = 0; i < 5; i++) Render.frame(1 / 60, 1, P, 'chase', {});
  });
  const p = await primerjaj(page, 'tekmeci'); T.check('the same field in the plain bodies: the same picture, no more calls, no more vertices', ista(p) && p.now.c <= p.was.c && p.now.v <= p.was.v, izpis(p));
} finally { await konec(); }
