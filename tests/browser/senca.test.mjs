// The sun's shadow box (Grafika AAA H6, js/render-senca.js): three.js's shadow part of the shaders changed before any is compiled (getShadow
// a wrapper fading by the uniform uShEdge, one object for every material); on a track of ROB (Killar, Indija) on SREDNJA and VISOKA the
// shadows fade out over the last 12 m inside the box's edges (the uniform set every frame from the box: its width over the box's), the
// picture changed only by that (the same draw calls, no shader built again); on NIZKA (the user, 26. 11.), on a frozen track (Jezero) and
// on the title screen the uniform 0 (the picture as before). The soft, calm shadows (issue #2308) on every real track: the smooth filter
// (uShSoft) and a shadow map whose texels stand still on the ground while the car drives; on SREDNJA and VISOKA the light through the crowns
// (LEAF: holes in the green plants' shadows, in the shadow pass alone).
//   node tests/browser/senca.test.mjs
import { serve, launch, openGame, checker, SKRITA } from './lib.mjs';

const T = checker('shadow box: its soft edge (H6)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
const race = async (page, id, m) => {
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  await page.evaluate(async (m) => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
    const i = Tr.idx((Tr.startS + m) % Tr.len); const off = Tr.rl ? Tr.rl[i] : 0; P.place(Tr.px[i] + Tr.nx[i] * off, Tr.pz[i] + Tr.nz[i] * off, Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
    P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
    for (let k = 0; k < 60; k++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }   // (settled on its wheels, as tools/shot.mjs)
    Render.resetCam(); for (let k = 0; k < 8; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  }, m);
};
// a frame with H6 as asked (rob: null as the track says, 0 off) and the soft, calm shadows (soft: the same): the uniforms while the scene is
// drawn and after it, the draw calls, the triangles, the programs and the picture's pixels (leaf: the light through the crowns, the same)
const frame = (page, rob, soft = null, leaf = null) => page.evaluate(([rob, soft, leaf]) => {
  const S = Render.ext.senca, P = window.__game.race.player, I = Render.info(), b0 = S.box; let u = null, sf = null;
  S.debug.rob = rob; S.debug.soft = soft; S.debug.leaf = leaf; Render.frame(0, 1, P, 'chase', {});
  S.box = (...a) => { b0(...a); u = S.uniform.value.toArray(); sf = S.soft.value; };
  I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  S.debug.rob = S.debug.soft = S.debug.leaf = null; S.box = b0;
  return { u, soft: sf, after: [S.uniform.value.x, S.uniform.value.y, S.soft.value], calls, tris, progs: I.programs.length, px };
}, [rob, soft, leaf]);
// the green plants whose shadow has the holes (their depth material), of all that cast, and the shader programs made for them
const leaves = (page) => page.evaluate(() => { const own = (m) => !!m && !!m.customProgramCacheKey && m.customProgramCacheKey() === 'senca-leaf'; let n = 0, cast = 0;
  Render.world.root.traverse((o) => { if (!o.isInstancedMesh) return; if (o.castShadow) cast++; if (own(o.customDepthMaterial)) n++; });
  return { n, cast, progs: Render.info().programs.filter((p) => p.cacheKey.includes('senca-leaf')).length }; });
// the shadow programs ready behind the loading screen: the casters' own shadow materials without a program by now (miss); the kinds of casters
// (material, instanced, colours, side) and the stand-ins put for them (put), their size, those left after a frame, on a frozen track, the
// programs more for them and the picture's pixels that differ
const ready = (page) => page.evaluate(() => {
  const S = Render.ext.senca, W = Render.world, P = window.__game.race.player, C = Render.scene.children, L = () => (W.shadowLo || []).length, I = Render.info(), kinds = new Set(), miss = [];
  const side = (m) => (m.shadowSide != null ? m.shadowSide : m.side), have = (d) => I.programs.some((p) => p.name === 'MeshDepthMaterial' && p.cacheKey.includes(d.customProgramCacheKey()));
  W.root.traverse((o) => { if (!o.isMesh || !o.castShadow) return; const d = o.customDepthMaterial; kinds.add([d ? d.uuid : '', o.isInstancedMesh ? (o.instanceColor ? 2 : 1) : 0, [].concat(o.material).map(side)].join()); if (d && !have(d)) miss.push(d.customProgramCacheKey().slice(0, 20)); });
  const cv = document.createElement('canvas').getContext('2d'), shot = () => { Render.frame(0, 1, P, 'chase', {}); const g = document.querySelector('canvas'); cv.canvas.width = g.width; cv.canvas.height = g.height; cv.drawImage(g, 0, 0); return cv.getImageData(0, 0, g.width, g.height).data; };
  shot(); const x = shot(), n = C.length, l = L(), p = Render.info().programs.length; S.plants(W, { id: 'killar' }, 0);
  const st = C.slice(n), put = L() - l, e = new THREE.Matrix4(); let size = 0; for (const m of st) { if (m.isInstancedMesh) { m.getMatrixAt(0, e); size += e.getMaxScaleOnAxis(); } else size += m.matrixWorld.getMaxScaleOnAxis(); if (m.visible) size++; }
  const y = shot(); let px = 0; for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) px++; const left = C.length - n + L() - l, progs = Render.info().programs.length - p;
  S.plants(W, { id: 'killar', test: true }, 0); return { kinds: kinds.size, miss, put: st.length === put ? put : -1, size, left, frozen: C.length - n + L() - l, progs, px };
});
// the car carried on, 14 steps of 0.42 m (25 m/s), the sun's box as every frame sets it (fit: 1 fitted, 0 the 160 m square): how far a point
// of the road wanders inside its texel of the shadow map (0 .. 1: 0 the shadows' edges stand still), and the box's sizes
const grid = (page, fit, soft) => page.evaluate(([fit, soft]) => {
  const P = window.__game.race.player, S = Render.ext.senca, sun = Render.scene.children.find((o) => o.isDirectionalLight && o.castShadow);
  const X = P.x, Z = P.z, sn = Math.sin(P.h), cs = Math.cos(P.h), pt = [X + sn * 15, P.y || 0, Z + cs * 15], a = [], sizes = new Set();
  S.debug.fit = fit; S.debug.soft = soft;
  for (let k = 0; k < 14; k++) {
    P.x = P.px = X + sn * 0.42 * k; P.z = P.pz = Z + cs * 0.42 * k; Render.frame(1 / 60, 1, P, 'chase', {});
    const c = sun.shadow.camera, v = new THREE.Vector3(...pt).applyMatrix4(sun.shadow.matrix), ms = sun.shadow.mapSize;
    a.push([v.x * ms.x % 1, v.y * ms.y % 1]); sizes.add([c.right - c.left, c.top - c.bottom].map((w) => w.toFixed(1)).join('x'));
  }
  P.x = P.px = X; P.z = P.pz = Z; S.debug.fit = S.debug.soft = null; Render.frame(0, 1, P, 'chase', {});
  // (round the circle: 0.99 and 0.01 are neighbours)
  const wander = (q) => { const l = a.map((v) => v[q]).sort((x, y) => x - y); let gap = l[0] + 1 - l[l.length - 1]; for (let k = 1; k < l.length; k++) gap = Math.max(gap, l[k] - l[k - 1]); return 1 - gap; };
  return { w: +Math.max(wander(0), wander(1)).toFixed(3), sizes: [...sizes] };
}, [fit, soft]);
const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; return +(n / (a.length / 4) * 100).toFixed(3); };
// a frame with the plants that cast drawn whole (all: as before castCut) or cut: the triangles, the draw calls, the picture's pixels, and
// the plant chunks the frame left hidden or marked out of the view, against the ones before it
const cast = (page, all) => page.evaluate((all) => {
  const P = window.__game.race.player, I = Render.info(), W = Render.world.cull, vis = () => W.map(c => (c.m.visible ? 1 : 0) + (c.m.userData.ov ? 2 : 0)).join('');
  Render.setDebug({ allCast: all }); Render.frame(0, 1, P, 'chase', {}); const v0 = vis();
  I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  Render.setDebug({ allCast: false });
  return { calls, tris, px, vis: vis(), kept: vis() === v0, ov: W.filter(c => c.m.userData.ov).length, cast: W.filter(c => c.m.castShadow).length };
}, all);
const anyPx = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 844, height: 390 }, { seed: 11 });
  // 1. the shader part changed once, before any program; the title screen's uniform 0
  const t0 = await page.evaluate(() => ({ ext: !!(Render.ext && Render.ext.senca), chunk: THREE.ShaderChunk.shadowmap_pars_fragment.includes('getShadowH6') && THREE.ShaderChunk.shadowmap_pars_fragment.includes('uniform vec2 uShEdge'), u: Render.ext.senca ? Render.ext.senca.uniform.value.toArray() : null }));
  T.check('js/render-senca.js loaded: getShadow wrapped (uShEdge), the uniform 0 on the title screen', t0.ext && t0.chunk && t0.u && t0.u[0] === 0 && t0.u[1] === 0, JSON.stringify(t0));

  // 2. Killar (Indija) at 1300 m, NIZKA: off as the track says (uniform 0, the picture as with H6 off); on SREDNJA and VISOKA (box() with
  // tier 1 and 2) the fade's width 12 m over the box's; forced on here (debug.rob 1: where the fade shows most, the trees' shadows at the
  // view's left edge) the picture changed by it, the same draw calls and programs
  await race(page, 'killar', 1300);
  const nat = await frame(page, null), on = await frame(page, 1), off = await frame(page, 0), on2 = await frame(page, 1);
  T.check('Killar on NIZKA: H6 off (uniform 0, the picture as with H6 off)', nat.u[0] === 0 && nat.u[1] === 0 && diff(nat.px, off.px) === 0, JSON.stringify(nat.u));
  const t = await page.evaluate(() => { const S = Render.ext.senca, sc = { left: -80, right: 80, bottom: -80, top: 80 }, def = { id: 'killar' }, r = [];
    for (const tier of [0, 1, 2]) { S.box(sc, def, tier); r.push(S.uniform.value.toArray()); } S.box(sc, { id: 'killar', pending: true }, 2); r.push(S.uniform.value.toArray()); return { r, m: S.ROB_M }; });
  T.check('Killar on SREDNJA and VISOKA: the fade on (uShEdge = 12 m over a 160 m box), on NIZKA and a frozen track 0', t.m === 12 && t.r[0][0] === 0 && t.r[1][0] === 0.075 && t.r[1][1] === 0.075 && t.r[2][0] === 0.075 && t.r[3][0] === 0, JSON.stringify(t.r));
  const d = diff(on.px, off.px), same = diff(on.px, on2.px);
  T.check('Killar: the picture with the fade differs from the one without it (a little: the shadows at the box\'s edge), the same again with it', d > 0.01 && d < 25 && same === 0, JSON.stringify({ d, same }));
  T.check('Killar: no draw call and no shader program more for it', on.calls === off.calls && on.progs === off.progs && on2.progs === on.progs, JSON.stringify([on.calls, off.calls, on.progs, off.progs, on2.progs]));

  const lk = await leaves(page), lb = await page.evaluate(() => { const S = Render.ext.senca, sc = { left: -80, right: 80, bottom: -80, top: 80 }, r = [], def = { id: 'killar' };
    for (const a of [[def, 1, false], [def, 1, true], [{ id: 'killar', pending: true }, 1, false]]) { S.box(sc, ...a); r.push([S.holes.value.y, S.holes.value.z]); } S.off();
    return { r, L: S.LEAF, none: [S.plants(Render.world, def, 0), S.plants(Render.world, { id: 'killar', test: true }, 2)] }; });
  T.check('Killar on NIZKA: the plants\' shadows whole (no holes there, nor on a frozen track; none with the plain shadows)', lk.cast > 0 && lk.n === 0 && lk.progs === 0 && lb.none.every((v) => v === 0) && lb.r[0][0] === lb.L.inside && lb.r[0][1] === lb.L.rim && [...lb.r[1], ...lb.r[2]].every((v) => v === 0), JSON.stringify([lk, lb]));

  const rd = await ready(page);
  T.check('Killar on NIZKA: every shadow material of its own has its program at the start; a stand-in of no size for every kind of caster, none left after a frame, none on a frozen track, the picture the same', rd.miss.length === 0 && rd.kinds > 0 && rd.put === rd.kinds && rd.size === 0 && rd.left === 0 && rd.frozen === 0 && rd.progs === 0 && rd.px === 0, JSON.stringify(rd));

  const n0 = await cast(page, true), n1 = await cast(page, false);
  T.check('Killar on NIZKA: castCut changes nothing (the same picture, triangles and draw calls)', anyPx(n0.px, n1.px) === 0 && n0.tris === n1.tris && n0.calls === n1.calls, JSON.stringify([n0.tris, n1.tris, n0.calls, n1.calls]));

  // 3. Jezero (frozen): the uniform 0, the picture the same as with H6 off
  await race(page, SKRITA, 600);
  const j = await frame(page, null), j0 = await frame(page, 0);
  T.check('Jezero (frozen): the uniform 0, the picture as with H6 off', j.u[0] === 0 && j.u[1] === 0 && diff(j.px, j0.px) === 0, JSON.stringify(j.u));

  // 4. the soft, calm shadows: on a real track by themselves (Killar above, NIZKA: the fade still 0), 0 after the frame, not on a frozen
  // one; the shadows' edges stand still while the car drives, in the 160 m square (SREDNJA, a phone) as in the fitted box (NIZKA)
  T.check('the soft filter: on for Killar (2: the four look-ups of NIZKA), off for Jezero (frozen), both uniforms 0 again after the frame', nat.soft === 2 && j.soft === 0 && [nat, on, j].every((q) => q.after.every((v) => v === 0)), JSON.stringify([nat.soft, j.soft, on.after]));
  const j2 = await frame(page, null, 0), jd = anyPx(j.px, j2.px);
  T.check('Jezero (frozen): the picture to the bit as with the soft shadows off', jd === 0, String(jd));
  // NIZKA's cheaper filter against the one of SREDNJA and VISOKA (debug.low 0): the shadows as soft, a hardly visible difference; the tiers' own
  const lw = await page.evaluate(() => { const S = Render.ext.senca, sc = { left: -80, right: 80, bottom: -80, top: 80 }, r = [0, 1, 2].map((t) => { S.box(sc, { id: 'killar' }, t); return S.soft.value; }); S.off(); return r; });
  T.check('the soft filter by the quality: NIZKA 2 (four look-ups), SREDNJA and VISOKA 1 (sixteen)', lw.join() === '2,1,1', lw.join());
  await race(page, 'chapman', 1200);
  const hf = await page.evaluate(() => { const D = Render.ext.senca.debug, P = window.__game.race.player, c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), shot = (low) => { D.low = low; Render.frame(0, 1, P, 'chase', {}); const g = document.querySelector('canvas'); c.canvas.width = g.width; c.canvas.height = g.height; c.drawImage(g, 0, 0); D.low = null; return c.getImageData(0, 0, g.width, g.height).data; };
    shot(1); const a = shot(1), b = shot(0); let n = 0, sum = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); sum += d; if (d > 24) n++; } return { mean: sum / a.length, big: n / a.length }; });
  T.check('Chapman on NIZKA: the four look-ups give the same picture as the sixteen but for the shadows\' very edges', hf.mean > 0 && hf.mean < 1 && hf.big < 0.01, JSON.stringify(hf));
  const s1 = await frame(page, 0, 1), s0 = await frame(page, 0, 0), sd = diff(s1.px, s0.px);
  T.check('Chapman: the soft filter changes the shadows\' edges only (a little of the picture), no program more', s1.soft === 2 && s0.soft === 0 && sd > 0 && sd < 12 && s1.progs === s0.progs, JSON.stringify([sd, s1.calls, s0.calls, s1.progs, s0.progs]));
  const f1 = await grid(page, null, null);
  T.check('Chapman, the car at 25 m/s: a road point keeps its place in the shadow map\'s texel (NIZKA, the fitted box), the box its size', f1.w < 0.1 && f1.sizes.length === 1, JSON.stringify(f1));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.context().close();

  // 5. SREDNJA, Kanarski otoki at 2000 m (the most vertices of all the tracks) and by the forest at 333 m
  const { page: p2, errors: e2 } = await openGame(browser, srv.base + '/index.html', { ...SET, detail: 'med' }, { width: 844, height: 390 }, { seed: 11 });
  for (const m of [2000, 333]) {
    await race(p2, 'canaries', m);
    const a = await cast(p2, true), b = await cast(p2, false), px = anyPx(a.px, b.px), n = JSON.stringify({ px, tris: [a.tris, b.tris], calls: [a.calls, b.calls], cast: a.cast });
    T.check(`Kanarski otoki on SREDNJA, ${m} m: without the plants whose shadow is not seen the same picture to the bit`, a.cast > 0 && px === 0, n);
    T.check(`Kanarski otoki on SREDNJA, ${m} m: at least 10 % fewer triangles, fewer draw calls`, b.tris < a.tris * 0.9 && b.calls < a.calls, n);
    T.check(`Kanarski otoki on SREDNJA, ${m} m: after the frame every plant chunk is shown as before it`, b.kept && b.ov === 0 && a.vis === b.vis);
  }
  const lv = await leaves(p2), l1 = await frame(p2, null), l0 = await frame(p2, null, null, 0), l2 = await frame(p2, null), ld = diff(l1.px, l0.px);
  T.check('Kanarski otoki on SREDNJA: the light through the crowns changes a part of the picture (their shadows), the same again with it', lv.n > 0 && ld > 0.05 && ld < 25 && anyPx(l1.px, l2.px) === 0, JSON.stringify([lv, ld]));
  T.check('Kanarski otoki on SREDNJA: one shader program for all of them, no draw call and no triangle more', lv.progs === 1 && l1.calls === l0.calls && l1.tris === l0.tris && l1.progs === l0.progs, JSON.stringify([lv.progs, l1.calls, l0.calls, l1.tris, l0.tris, l1.progs, l0.progs]));
  const g1 = await grid(p2, null, null), g0 = await grid(p2, null, 0);
  T.check('Kanarski otoki on SREDNJA, the car at 25 m/s: the same in the 160 m square (before, the point ran over the whole texel)', g1.w < 0.1 && g0.w > 0.5 && g1.sizes.join() === '160.0x160.0', JSON.stringify([g1, g0]));
  // a palm of single fronds (geometry.userData.open): its shadow whole, holes in it too left only crumbs; the other crowns there with the light
  await race(p2, 'koror', 700);
  const pl = await p2.evaluate(() => { const own = (m) => !!m && !!m.customProgramCacheKey && m.customProgramCacheKey() === 'senca-leaf'; let open = 0, holes = 0, crowns = 0;
    Render.world.root.traverse((o) => { if (!o.isInstancedMesh || !o.castShadow) return; const tb = o.userData.tb; if (tb && tb.userData.open) { open++; if (own(o.customDepthMaterial)) holes++; } else if (own(o.customDepthMaterial)) crowns++; });
    return { open, holes, crowns }; });
  T.check('Koror on SREDNJA: the palms of single fronds cast a whole shadow, the other crowns the one with the light through them', pl.open > 0 && pl.holes === 0 && pl.crowns > 0, JSON.stringify(pl));
  T.check('no page errors on SREDNJA', e2.length === 0, e2.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
