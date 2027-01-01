// The earth carried back onto the road (js/render.js mudSteps, mudAt, mudTrail; the user's, 29. 12. 2026): in the colour of the ground
// the wheels were on, gone within about 30 m. The car is led by hand (no physics): 28 m beside the road, then over 12 m back onto it.
// Silkeborg, grass: the trail green (g > r, g > b), 25-35 m long, thinner and thinner, nothing left in the last metre; after a metre
// and a half of grass much shorter and weaker. Pikes Peak, brown sand: brown (r > g > b), as long. Ujarras, grass whose picture is numbers
// in memory (THREE.DataTexture): green, as bright as the grass there, and no place of the table lost. The table is made in pieces while the
// track loads and is whole at the start (Pikes Peak: some 200 ms in one; the longest piece is only printed, a busy machine stretches it).
//   node tests/browser/sled-zemlje.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const C = checker('sled-zemlje');
const srv = await serve(), browser = await launch();
// lead the car: `soft` m of the ground of this kind, then 60 m of road; the trail's own quads by their distance from where the right rear wheel left the ground
const lead = (page, kind, soft) => page.evaluate(([kind, soft]) => {
  const g = window.__game, R = g.race, T = R.track, P = R.player, q = {}, wa = i => T.wa ? T.wa[i] : T.w, ds = T.len / T.N, V = 20, dt = 1 / 30; g.pause();
  const at = (i, d) => { i = (i + T.N) % T.N; T.query(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, i, q); return T.surface(q); };
  // the straightest place with that ground beside it
  let best = null; const a0 = T.open ? T.idx(T.startS + 30) : 0;
  for (let i = a0; i + 110 / ds < T.N; i += Math.max(1, Math.round(6 / ds))) for (const sd of [-1, 1]) {
    let ok = true, bend = 0; for (let m = 0; m <= 40 && ok; m += 4) { const j = i + Math.round(m / ds); for (const e of [0.6, 1.2, 2.8]) if (at(j, sd * (wa(j) + e)) !== kind) ok = false; }
    if (!ok) continue; for (let m = 0; m < 105; m += 5) { let d = Math.abs(T.hd[i + Math.round(m / ds)] - T.hd[i]) % 6.28319; if (d > 3.14159) d = 6.28319 - d; bend = Math.max(bend, d); }
    if (!best || bend < best.bend - 0.02) best = { i, sd, bend };
  }
  if (!best) return null;
  const { i, sd } = best, M = P.m, tw = M.wid * 0.43, s0 = 28 - soft;
  const off = s => { const w = wa(i + Math.round(s / ds)), a = w + 1.9, b = w * 0.4, u = Math.max(0, Math.min(1, (s - 28) / 12)); return sd * (s < s0 ? b : a + (b - a) * u * u * (3 - 2 * u)); };
  const pt = s => { const f = i + s / ds, k = Math.floor(f), u = f - k, d = off(s); return [(T.px[k] + T.nx[k] * d) * (1 - u) + (T.px[k + 1] + T.nx[k + 1] * d) * u, (T.pz[k] + T.nz[k] * d) * (1 - u) + (T.pz[k + 1] + T.nz[k + 1] * d) * u, k]; };
  // (the ground's kind under the wheels is set from the way itself, both sides at once: the lengths are then the trail's own)
  const m0 = Render.mudInfo().n, wheel = []; let s = s0 - 1, first = true;
  for (; s < 28 + 62; s += V * dt) {
    const [x, z, k] = pt(s), [x2, z2] = pt(s + 0.5), l = Math.hypot(x2 - x, z2 - z), h = T.hd[k]; if (first) { P.place(x, z, h); first = false; }
    P.x = P.px = x; P.z = P.pz = z; P.h = P.ph = h; P.q = T.query(x, z, k, P.q); P.sPrev = P.q.s; P.y = P.py = T.hasElev ? T.yAt(P.q) : 0; P.roadY = T.hasElev ? T.elevAt(P.q.s, {}).y : 0;
    P.vx = (x2 - x) / l * V; P.vz = (z2 - z) / l * V; P.w = 0; P.air = 0; P.inPit = false;
    for (let w = 0; w < 4; w++) P.ws[w] = s >= s0 && s < 28 ? kind : 0;
    Render.frame(dt, 1, P, 'chase', {}); wheel.push([s, x, z]);
  }
  const I = Render.mudInfo(), n = I.n - m0, L = [], [ex, ez, ek] = pt(28), M2 = I.map, tx = Math.cos(T.hd[ek]), tz = Math.sin(T.hd[ek]);
  // a quad: 4 points, 4 colours (r, g, b, a)
  for (let j = m0; j < I.n; j++) { let x = 0, z = 0, a = 0; const o = j * 12, c = j * 16;
    for (let e = 0; e < 4; e++) { x += I.pos[o + e * 3] / 4; z += I.pos[o + e * 3 + 2] / 4; a = Math.max(a, I.col[c + e * 4 + 3]); }
    L.push({ d: (x - ex) * tx + (z - ez) * tz + M.b, a, r: I.col[c], g: I.col[c + 1], b: I.col[c + 2] }); }
  const vis = L.filter(l => l.a > 0.02), mean = (a, b, k) => { const Q = L.filter(l => l.d >= a && l.d < b); return Q.length ? Q.reduce((s, l) => s + l[k], 0) / Q.length : 0; }, W = vis.reduce((s, l) => s + l.a, 0) || 1;
  return { n, far: vis.length ? Math.max(...vis.map(l => l.d)) : 0, a: [0, 7, 14, 21, 28].map(m => +mean(m, m + 7, 'a').toFixed(3)), sum: +vis.reduce((s, l) => s + l.a, 0).toFixed(2), rgb: ['r', 'g', 'b'].map(k => +(vis.reduce((s, l) => s + l[k] * l.a, 0) / W).toFixed(3)), med: M2 && M2.med[kind], ms: I.ms && +I.ms.max.toFixed(1), pieces: I.ms && I.ms.n };
}, [kind, soft]);
const race = async (id) => {
  const o = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 0, camera: 'chase', tod: 'day', season: 'summer' }, { width: 320, height: 180 }, { seed: 11 });
  await o.page.goto(srv.base + '/index.html?proga=' + id + '&t=2&vreme=suho'); await o.page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 240000 }); return o;
};
// the table as the race starts: is it there, and how much of the ground beside the road has a colour in it
const table = (page) => page.evaluate(() => { const T = window.__game.race.track, m = Render.mudInfo().map, q = {}; if (!m) return null; let soft = 0, have = 0;
  for (let j = 0; j < m.code.length; j++) { const i = Math.min(T.N - 1, ((j / 8) | 0) * m.st), o = j % 8, d = (o < 4 ? -1 : 1) * ((T.wa ? T.wa[i] : T.w) + [1.2, 3.5, 8, 14][o % 4]); T.query(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, i, q); const f = T.surface(q); if (f !== 2 && f !== 3 && f !== 5 && f !== 6) continue; soft++; if (m.code[j]) have++; }
  return { soft, have }; });
// the season changed as the menus do it (Render.setAtmos alone, no race set up again), then a few frames: the table's grass before, in winter, in summer again
const seasons = (page) => page.evaluate(() => { const P = window.__game.race.player, med = () => { const m = Render.mudInfo().map; return m ? m.med[2].map(v => +v.toFixed(3)) : null; };
  const to = (season) => { Render.setAtmos({ season, tod: 'day' }); for (let i = 0; i < 600; i++) { Render.frame(1 / 60, 1, P, 'chase', {}); if (Render.mudInfo().map) break; } return med() || [0, 0, 0]; };
  return { a: med(), w: to('winter'), s: to('summer') }; });
const shape = (name, r) => {
  C.check(`${name}: the trail is 25-35 m long`, !!r && r.far >= 25 && r.far <= 35, JSON.stringify(r));
  C.check(`${name}: thinner and thinner, weak at its end`, !!r && r.a[0] > r.a[1] && r.a[1] > r.a[2] && r.a[2] > r.a[3] && r.a[3] < 0.5 * r.a[0], r && r.a.join(' '));
};
try {
  await Promise.all([
    (async () => { const o = await race('silkeborg'), r = await lead(o.page, 2, 28), t = await lead(o.page, 2, 1.5); shape('Silkeborg, grass', r);
      C.check('Silkeborg, grass: the trail is green', !!r && r.rgb[1] > r.rgb[0] && r.rgb[1] > r.rgb[2], r && r.rgb.join(' '));
      C.check('Silkeborg: after 1.5 m of grass much shorter and weaker', !!r && !!t && t.far > 0 && t.far < 0.4 * r.far && t.sum < 0.25 * r.sum, JSON.stringify(t));
      const S = await seasons(o.page); C.check('Silkeborg: the season changed on the loaded world: snow, then the summer green again', S.w[1] > 0.6 && S.w[2] >= S.w[0] && S.s[1] > S.s[0] && S.s[1] > S.s[2] && S.s.every((v, k) => Math.abs(v - S.a[k]) < 0.02), JSON.stringify(S));
      C.check('Silkeborg: no errors', !o.errors.length, o.errors.slice(0, 3).join(' | ')); await o.ctx.close(); })(),
    (async () => { const o = await race('pikes'), t = await table(o.page), r = await lead(o.page, 3, 28); shape('Pikes Peak, sand', r);
      C.check('Pikes Peak: the colours were made in pieces, whole at the start', !!t && !!r && r.pieces >= 3, JSON.stringify([t, r && r.pieces, r && r.ms]));
      C.check('Pikes Peak, sand: the trail is brown', !!r && r.rgb[0] > r.rgb[1] && r.rgb[1] > r.rgb[2], r && r.rgb.join(' '));
      C.check('Pikes Peak: no errors', !o.errors.length, o.errors.slice(0, 3).join(' | ')); await o.ctx.close(); })(),
    (async () => { const o = await race('ujarras'), t = await table(o.page), r = await lead(o.page, 3, 28); shape('Ujarras, grass', r);
      C.check('Ujarras: nearly every place beside the road has its colour', !!t && t.soft > 1000 && t.have > 0.9 * t.soft, JSON.stringify(t));
      C.check('Ujarras, grass: the trail is green, as bright as the grass', !!r && r.rgb[1] > r.rgb[0] * 1.05 && r.rgb[1] > r.rgb[2] * 1.2 && r.rgb[1] > 0.25 && r.rgb[1] < 0.55, r && r.rgb.join(' '));
      C.check('Ujarras: no errors', !o.errors.length, o.errors.slice(0, 3).join(' | ')); await o.ctx.close(); })(),
  ]);
} catch (e) { C.check('the test ran', false, e.message); }
await browser.close(); await srv.close(); C.done();
