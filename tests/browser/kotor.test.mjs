// Kotor on the phone (844 x 390, normal quality, NIZKA, shadows, the chase camera): at 3900-4050 m, where the clear day shows the lower legs
// and the world draws the most, no more than CLAUDE.md's 300 draw calls and 900 thousand vertices, by day and by night, at the zoom 1.2,
// the game's default 1.4 and 1.7, where the haze stands farther off still (perf.test.mjs drives past: none of its six places is there). The car stands on the ideal line, alone on the road.
// The factor of the haze (JASNO, js/world-kotor.js) decides it: 1.4 up to 823 thousand, 1.6 904, 2.2 1079 (by night, zoom 1.4, 4000 m);
// at 1.7 922 before the far small things were left out (farOff there, K567), 815 with it.
// And the road's shoulder: snow in winter, no blue strip along the edges; its own colour in the other seasons.
//   node tests/browser/kotor.test.mjs
// @run 60 s
// @run with ^js/(world-(kotor|prelaz)|tracks/kotor)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Kotor: the phone budget at 3900-4050 m');
const srv = await serve();
const browser = await launch();
try {
  for (const tod of ['day', 'night']) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.4, tod, weather: 'dry', rivals: 0, camShake: 1, camLand: 1, camKerb: 1, crV: 4, dmgDet: 1 }, { width: 844, height: 390 }, { seed: 12345 });
    await page.evaluate(() => {
      window.__gl = { calls: 0, verts: 0 };   // (counted as perf.test.mjs counts them)
      const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
      const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
      wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    });
    await startTrack(page, 'kotor');
    const rows = await page.evaluate(() => {
      const g = window.__game, R = g.race, W = R.track, P = R.player, out = []; g.pause();
      for (const m of [3900, 3950, 4000, 4050]) {
        const i = W.idx(W.startS + m), off = W.rl ? W.rl[i] : 0;
        P.place(W.px[i] + W.nx[i] * off, W.pz[i] + W.nz[i] * off, W.hd[i]); P.y = P.py = W.hy[i]; P.q = W.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;
        for (let k = 0; k < 60; k++) { P.vx = P.vz = P.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }   // (it settles on its wheels)
        for (const zoom of [1.2, 1.4, 1.7]) {
          g.S.zoom = zoom; Render.cam.userZoom = zoom; Render.resetCam(); for (let k = 0; k < 10; k++) Render.frame(1 / 60, 1, P, 'chase', {});
          const c = __gl.calls, v = __gl.verts; Render.frame(1 / 60, 1, P, 'chase', {});
          out.push({ m, zoom, calls: __gl.calls - c, kverts: Math.round((__gl.verts - v) / 1000) });
        }
      }
      return out;
    });
    for (const zoom of [1.2, 1.4, 1.7]) {
      const z = rows.filter(r => r.zoom === zoom);
      T.check(`${tod}, zoom ${zoom}: at most 300 draw calls and 900k vertices`, z.length === 4 && z.every(r => r.calls > 50 && r.calls <= 300 && r.kverts > 100 && r.kverts <= 900), z.map(r => `${r.m} m ${r.calls} / ${r.kverts}k`).join(', '));
    }
    T.check(`${tod}: no errors on the page`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
  // the shoulder in winter (K1151): snow, without the blue that takes the brown out of the gravel's picture in the other seasons (its colour, material × vertices)
  { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer', rivals: 0 }, { width: 844, height: 390 }, { seed: 12345 });
    await startTrack(page, 'kotor');
    const r = await page.evaluate(() => {
      const g = window.__game, W = Render.world, LK = [0.62, 0.74, 0.93], M = new Map(), out = {}; g.pause();
      W.root.traverse(m => { const c = m.isMesh && m.geometry.attributes.color, mt = m.material; if (!c || !mt.color || !mt.map || !mt.bumpMap) return;
        const p = [mt.color.r * c.getX(0), mt.color.g * c.getY(0), mt.color.b * c.getZ(0)]; if (p.every((v, k) => Math.abs(v - LK[k]) < 1e-5)) M.set(m, c); });
      const look = () => { let lo = 9, hi = 0, b = 0, d = 0; for (const [m, c] of M) for (let v = 0; v < c.count; v++) { const q = [m.material.color.r * c.getX(v), m.material.color.g * c.getY(v), m.material.color.b * c.getZ(v)]; lo = Math.min(lo, ...q); hi = Math.max(hi, ...q); b = Math.max(b, q[2] / q[0]); d = Math.max(d, ...q.map((e, k) => Math.abs(e - LK[k]))); } return { lo, hi, b, d }; };
      for (const s of ['summer', 'winter', 'autumn']) { Render.setAtmos({ season: s, tod: 'day' }); out[s] = look(); }
      Render.setAtmos({ season: 'summer', tod: 'day' }); out.again = look(); return { n: M.size, out };
    });
    const o = r.out, f = (q) => `${q.lo.toFixed(3)}-${q.hi.toFixed(3)}, blue/red ${q.b.toFixed(2)}`;
    T.check('the shoulder in winter: light and without a tint of its own', r.n > 0 && o.winter.b < 1.1 && o.winter.lo > 0.6, `${r.n} meshes, ${f(o.winter)}`);
    T.check('the shoulder in summer, autumn and summer after winter: its own colour', r.n > 0 && [o.summer, o.autumn, o.again].every(q => q.d < 1e-5), [o.summer, o.autumn, o.again].map(f).join('; '));
    T.check('winter: no errors on the page', !errors.length, errors.slice(0, 2).join(' | ')); await ctx.close(); }
  // HIGH (K1614): the scrub of the slopes stands beside the species' own plants (gone from here once, unseen by the node test), and the merged meshes
  // carry every colour of their originals after the season's paint (the road's edge has the verge's in aPc: green by a snowy road)
  { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', zoom: 1.4, weather: 'dry', tod: 'day', season: 'winter', rivals: 0 }, { width: 1200, height: 675 }, { seed: 12345 });
    await startTrack(page, 'kotor');
    const r = await page.evaluate(() => {
      const g = window.__game, P = g.race.player, J = [], O = []; let grm = 0; g.pause(); for (let k = 0; k < 4; k++) Render.frame(1 / 60, 1, P, 'chase', {});
      Render.world.root.traverse(m => { if (!m.isMesh) return; if (m.name === 'grmovje') grm += m.count; if (m.isInstancedMesh) return; if (m.name === 'zlozeno') J.push(m); else if (m.layers.mask === 0) O.push(m); });
      let del = 0, brez = 0, raz = 0; const naj = {};
      for (const z of J) { const A = z.geometry.attributes, p = A.position.array, kje = new Map(); for (let v = 0; v < p.length; v += 3) { const k = p[v] + ',' + p[v + 1] + ',' + p[v + 2]; if (!kje.has(k)) kje.set(k, []); kje.get(k).push(v / 3); }
        for (const m of O) { if (m.material !== z.material) continue; const B = m.geometry.attributes, q = B.position.array, n = B.position.count, enak = v0 => { for (let k = 0; k < q.length; k++) if (p[v0 * 3 + k] !== q[k]) return false; return true; };
          const v0 = (kje.get(q[0] + ',' + q[1] + ',' + q[2]) || []).find(v => v + n <= p.length / 3 && enak(v)); if (v0 === undefined) { brez++; continue; } del++;
          for (const a in B) { if (!A[a]) { raz++; continue; } const is = B[a].itemSize; for (let k = 0; k < n * is; k++) { const d = Math.abs(B[a].array[k] - A[a].array[v0 * is + k]); if (d > 1e-6) { raz++; naj[a] = Math.max(naj[a] || 0, d); } } } } }
      return { grm, J: J.length, del, brez, raz, naj }; });
    T.check('HIGH: the scrub of the slopes stands', r.grm > 500, `${r.grm} bushes`);
    T.check('HIGH, winter: the merged meshes have the colours of their originals', r.J > 0 && r.del > 10 && r.raz === 0, `${r.J} merged of ${r.del} (${r.brez} not found), ${r.raz} values differ ${JSON.stringify(r.naj)}`);
    T.check('HIGH: no errors on the page', !errors.length, errors.slice(0, 2).join(' | ')); await ctx.close(); }
  // the slopes under snow (K1868): on LOW and on HIGH the land's own program has the snow by the slope, and it is on in winter only
  for (const detail of ['low', 'high']) { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail, shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'winter', rivals: 0 }, { width: 640, height: 360 }, { seed: 12345 });
    await startTrack(page, 'kotor');
    const r = await page.evaluate(() => { const P = window.__game.race.player, L = new Set(), o = { n: 0, brez: 0 }; window.__game.pause(); const frames = () => { for (let k = 0; k < 3; k++) Render.frame(1 / 60, 1, P, 'chase', {}); }; frames();
      Render.world.root.traverse(m => { if (m.isMesh && m.geometry.attributes.steep && m.visible && m.layers.mask) L.add(m.material); });
      const U = []; for (const m of L) { const s = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; m.onBeforeCompile(s, null); o.n++; if (s.uniforms.uPrZi && /uPrZi > 0\.5/.test(s.vertexShader)) U.push(s.uniforms.uPrZi); else o.brez++; }
      o.zima = U.map(u => u.value); Render.setAtmos({ season: 'summer', tod: 'day' }); frames(); o.poletje = U.map(u => u.value); return o; });
    T.check(`${detail}: snow on the slopes in winter, none in summer`, r.n > 0 && r.brez === 0 && r.zima.every(v => v === 1) && r.poletje.every(v => v === 0), JSON.stringify(r));
    T.check(`${detail}, winter: no errors on the page`, !errors.length, errors.slice(0, 2).join(' | ')); await ctx.close(); }
} finally { await browser.close(); await srv.close(); }
T.done();
