// The wheels and springs on the uneven ground beside the road (js/vzmetenje.js) and the tracks left there (js/sledi-tal.js) in the game itself.
//  - only drawn: the same seeded race (Krásna Hôrka: a road over a pass with rough grass beside it, not a circuit, whose grass is mown flat; three rivals, the player's off-roader off the road and back twice) stepped and drawn once with them and once
//    without: every number of every car the same to the last bit in both physics (Klasična and Nova), the same count of Math.random calls, and
//    the camera behind the car in the same place in every frame (it stays calm);
//  - on the asphalt no wheel moves and no track is laid; beside it every wheel moves by itself, the body heaves, leans and dives, and
//    a track lies under the wheels; back on the asphalt all of it is still again; a rival beside the road does the same;
//  - a wheel torn off: the other three go on, it leaves no track; a new race starts without the old tracks;
//  - the picture from the camera behind the car: the ground beside the road changes with the relief, the asphalt does not;
//  - the driving school (a free world with ground of its own) is left as it is.
//   node tests/browser/vzmetenje.test.mjs
// @run 90 s
// @run with ^js/(vzmetenje|sledi-tal)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('vzmetenje');
const srv = await serve();
const browser = await launch();
// one seeded race of `sec` s with the wheels and tracks (on) or without them: the autopilot drives, at 3 s and at 9 s the player is steered off to the right for a while
const run = (page, on, sec) => page.evaluate(([on, sec]) => {
  const g = window.__game, X = Render.ext, keep = window.__vz || (window.__vz = { v: X.vzmetenje, s: X.sledi });
  if (on) { X.vzmetenje = keep.v; X.sledi = keep.s; } else { delete X.vzmetenje; delete X.sledi; }
  const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer), rnd = Math.random;
  let seed = 4711, calls = 0; Math.random = () => { calls++; seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mix = (h, x) => { f64[0] = x; h = Math.imul(h ^ u32[0], 16777619); return Math.imul(h ^ u32[1], 16777619); };
  const digest = (o, h) => { for (const k of Object.keys(o).sort()) { const x = o[k]; if (typeof x === 'number') h = mix(h, x); else if (typeof x === 'boolean') h = mix(h, x ? 1 : 0); else if (x && (ArrayBuffer.isView(x) || Array.isArray(x)) && typeof x[0] === 'number') for (let i = 0; i < x.length; i++) h = mix(h, x[i]); } return h; };
  try {
    g.onAction('restart'); g.pause();
    const R = g.race, P = R.player, STEP = 1 / 120, states = [], cams = [], road = [], off = [], back = [], codes = new Set(); let k = 0, n = 0, track0 = 0, track4 = 0;
    Render.scene.visible = false;
    while (R.state !== 'racing' && k++ < 6000) g.sim(STEP, true);
    const t0 = R.track, half = (q) => t0.wa ? t0.wa[q.a] : t0.w, V = Render.viewOf(P), wheels = [...V.wf, ...V.wr, ...V.wm], base = wheels.map(w => w.position.y);
    const verge = () => { const q = P.q, i = q.i; return Math.max(-0.25, Math.min(0.25, 0.08 * (half(q) + 3 - q.d) - 0.06 * (P.vx * t0.nx[i] + P.vz * t0.nz[i]))); };   // (the steering to 3 m beside the road)
    const at0 = new THREE.Vector3(), q0 = {}, onRoad = () => wheels.every(w => { w.getWorldPosition(at0); t0.query(at0.x, at0.z, P.q.i, q0); return Math.abs(q0.d) < half(q0) - 0.15; });   // (every drawn wheel on the asphalt with its whole width: in the frame in which one goes over the edge it is already up on the grass)
    for (k = 0; k < sec * 120; k++) {
      const t = k * STEP, out0 = t > 9 ? t - 9 : t - 3;   // twice off to the right: braking, a gentle turn, then along the verge
      if (out0 > 0 && out0 < 2.2) g.sim(STEP, false, verge(), 0, out0 < 0.8 ? 0.6 : 0); else g.sim(STEP, true);
      if (k % 2) {
        Render.frame(1 / 60, 1, P, 'chase', {}); let h = 1; for (const e of Render.camera.matrixWorld.elements) h = mix(h, e); cams.push(h >>> 0);
        const ws = Array.from(P.ws), out = ws.filter(c => c === 2 || c === 3).length, flat = ws.every(c => c === 0) && Math.abs(P.q.d) + P.m.wid / 2 < half(P.q) - 0.3; for (const c of ws) codes.add(c); n = flat ? n + 1 : 0;
        const row = { w: wheels.map((w, i) => w.position.y - base[i]), y: V.bodyG.position.y, along: V.bodyG.rotation.z, across: V.bodyG.rotation.x, g: V.vz ? [...V.vz.g] : [0, 0, 0, 0] }, on = X.sledi ? [0, 1, 2, 3].filter(i => X.sledi.on(V, i)).length : 0;
        if (out === 4) { off.push(row); track4 += on; } else if (t < 3 && flat) { road.push(row); track0 += on; } else if (n > 90 && off.length && onRoad()) { back.push(row); track0 += on; }
      }
      if (k % 40 === 0) { let h = 1; for (const c of R.cars) { h = digest(c, h); if (c.q) h = digest(c.q, h); } states.push(h >>> 0); }
    }
    return { states, cams, calls, road, off, back, track0, track4, laid: X.sledi ? X.sledi.laid : 0, codes: [...codes].sort(), cars: R.cars.length, id: P.m.id, wheels: wheels.length };
  } finally { Math.random = rnd; Render.scene.visible = true; }
}, [on, sec]);
const same = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i; return -1; };
const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / Math.max(1, a.length)), sd = (a) => { const m = a.reduce((s, x) => s + x, 0) / Math.max(1, a.length); return rms(a.map(x => x - m)); }, most = (a) => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0), cm = (x) => (x * 100).toFixed(1) + ' cm', deg = (x) => (x * 57.2958).toFixed(1) + '°';
try {
  for (const phys of ['cs', 'nova']) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', detail: 'med', shadows: 0, camera: 'chase', track: 'krasnahorka', weather: 'dry', tod: 'day', season: 'summer', rivals: 3, carV: 3, carId: 'gozdar', phys }, { width: 480, height: 270 }, { seed: 7 });
    await startTrack(page, 'krasnahorka');
    await run(page, false, 22);   // (the first race of an opened page goes its own way with or without all this, from the second on they repeat)
    const A = await run(page, true, 22), B = await run(page, false, 22), name = phys === 'cs' ? 'Klasična' : 'Nova', W = [0, 1, 2, 3], at = same(A.states, B.states);
    const w = (rows, i) => rows.map(r => r.w[i]), all = (rows) => most(rows.flatMap(r => r.w)), split = A.off.map(r => r.g[2] - r.g[3]), arch = A.off.flatMap(r => W.map(i => r.w[i] - r.y));
    // (since the tracks have no invisible fences the car comes onto steeper ground there, 38 cm below the road's plane: measured is that every wheel stands on the ground drawn under it, and that this is within the reach of js/vzmetenje.js top(), 55 cm)
    const apartG = most(A.off.flatMap(r => W.map(i => r.w[i] - r.g[i])));
    T.check(`${name}: the race is the same to the last bit with the wheels and tracks drawn and without them`, A.states.length > 30 && at < 0 && A.cars === 4, `${A.states.length} times all numbers of ${A.cars} cars` + (at < 0 ? '' : `, different from ${at} on`));
    T.check(`${name}: no chance taken from the race (Math.random)`, A.calls === B.calls && A.calls > 1000, `${A.calls} / ${B.calls} calls`);
    T.check(`${name}: the camera behind the car stands the same in every frame`, A.cams.length > 700 && same(A.cams, B.cams) < 0, `${A.cams.length} frames`);
    T.check(`${name}: on the asphalt no wheel moves and no track is laid`, A.wheels === 4 && A.road.length > 60 && all(A.road) < 0.0005 && A.track0 === 0, `${A.id}: ${A.road.length} frames, ${cm(all(A.road))}, ${A.track0} tracks`);
    T.check(`${name}: beside the road every wheel moves by itself`, A.off.length > 40 && W.every(i => sd(w(A.off, i)) > 0.01) && sd(split) > 0.01 && all(A.off) < 0.55 && apartG < 0.06, `${A.off.length} frames, at most ${cm(all(A.off))} from the road's plane and ${cm(apartG)} from the ground drawn under them, wheels up and down ${W.map(i => cm(sd(w(A.off, i)))).join(', ')}, left against right ${cm(sd(split))}`);
    T.check(`${name}: the body goes on its springs`, rms(arch) > 0.01, `the wheels in the arches ${cm(rms(arch))}, along up to ${deg(most(A.off.map(r => r.along)))}, across up to ${deg(most(A.off.map(r => r.across)))}`);
    T.check(`${name}: every wheel leaves its track there`, A.track4 > A.off.length * 3 && A.laid > 40 && B.laid === 0, `${A.track4} in ${A.off.length} frames, ${A.laid} quads, the ground ${A.codes}`);
    T.check(`${name}: back on the asphalt all is still again`, A.back.length > 20 && all(A.back) < 0.003, `${A.back.length} frames, ${cm(all(A.back))}`);
    T.check(`${name}: without errors`, !errors.length, errors.slice(0, 2).join(' | '));

    if (phys === 'cs') {
      // a rival put beside the road and the player with a wheel torn off, both rolling on the ground there
      const r = await page.evaluate(() => {
        const g = window.__game, X = Render.ext, keep = window.__vz; X.vzmetenje = keep.v; X.sledi = keep.s; g.onAction('restart'); g.pause();
        const R = g.race, P = R.player, S = R.cars.find(c => c !== P), t = R.track, G = X.vzmetenje, q = {}, pl = {}; let k = 0; while (R.state !== 'racing' && k++ < 6000) g.sim(1 / 120, true); const had = X.sledi.laid; Render.frame(1 / 60, 1, P, 'chase', {}); const laidNew = X.sledi.laid;
        // 60 m where the ground beside the road is open: the widest free verge
        let best = null; for (let i = 0; i < t.N; i += 8) for (const sg of [1, -1]) { let ok = 0; for (let m = 0; m < 60; m += 4) { const j = (i + Math.round(m / t.len * t.N)) % t.N, d = sg * ((t.wa ? t.wa[j] : t.w) + (t.curbW || 0) + 2.5), x = t.px[j] + t.nx[j] * d, z = t.pz[j] + t.nz[j] * d; t.query(x, z, j, q); const p = G.place(t, q, pl); if (p.p >= 0 && p.k > 0.9 && G.top(t, x, z, G.plane(t, q)) !== null) ok++; } if (!best || ok > best.ok) best = { ok, i, sg }; }
        const put = (c, m, v) => { const j = (best.i + Math.round(m / t.len * t.N)) % t.N, d = best.sg * ((t.wa ? t.wa[j] : t.w) + (t.curbW || 0) + 2.5); c.place(t.px[j] + t.nx[j] * d, t.pz[j] + t.nz[j] * d, t.hd[j]); if (t.hasElev) c.y = c.py = t.hy[j]; c.q = t.query(c.x, c.z, j, c.q); c.sPrev = c.q.s; c.vx = Math.cos(t.hd[j]) * v; c.vz = Math.sin(t.hd[j]) * v; };
        put(P, 0, 22); put(S, 26, 9); Render.scene.visible = false; Core.detachPart(P, 'wheelFL');   // (a car without a wheel has no drive and soon stops: it needs a run-up)
        const laid0 = X.sledi.laid, move = (c) => { const V = Render.viewOf(c), L = [...V.wf, ...V.wr, ...V.wm].map(w => w.position.y - c.m.rw); return L.length > 2 ? L : [...L, V.vz.g[2], V.vz.g[3]]; }, a = [], b = []; let on0 = 0, on3 = 0, onS = 0; const way = [0, 0];
        for (k = 0; k < 150; k++) { g.sim(1 / 60, false, 0, 0.3, 0); way[0] += Math.hypot(P.vx, P.vz) / 60; way[1] += Math.hypot(S.vx, S.vz) / 60; onS += [0, 1, 2, 3].filter(i => X.sledi.on(Render.viewOf(S), i)).length; Render.frame(1 / 60, 1, P, 'chase', {}); const V = Render.viewOf(P); if (k > 5) { a.push(move(P)); b.push(move(S)); on0 += X.sledi.on(V, 0) ? 1 : 0; on3 += X.sledi.on(V, 3) ? 1 : 0; } }
        Render.scene.visible = true; const r = { best, had, laidNew, laid0, laid: X.sledi.laid, off: !!(Render.viewOf(P).wheelOff || [])[0], on0, on3, onS, way, a, b, ok: [P, S].every(c => Number.isFinite(c.x)) };
        return r;
      });
      const span = (rows, i) => Math.max(...rows.map(x => x[i])) - Math.min(...rows.map(x => x[i]));
      T.check('a new race starts without the old tracks', r.laidNew === 0, `${r.had} before, ${r.laidNew} quads`);
      T.check('a wheel torn off: the others go on over the ground, it leaves no track', r.off && r.on0 === 0 && r.on3 > 40 && [1, 2, 3].every(i => span(r.a, i) > 0.01) && r.ok, `the others go ${[1, 2, 3].map(i => cm(span(r.a, i))).join(', ')}, track frames ${r.on0} and ${r.on3} on ${r.way[0].toFixed(0)} m`);
      T.check('a rival beside the road has its wheels on the ground too', [0, 1, 2, 3].every(i => span(r.b, i) > 0.01) && r.onS > 60 && r.laid > r.laid0 + 20, `${[0, 1, 2, 3].map(i => cm(span(r.b, i))).join(', ')}, tracks in ${r.onS} of its wheels' frames, ${r.laid - r.laid0} quads (${r.way.map(x => x.toFixed(0) + ' m').join(' and ')})`);

      // the picture: the relief switched off and on in the same frame (its strength, uVzK), the asphalt and the ground beside it compared
      const px = await page.evaluate(() => {
        const g = window.__game, P = g.race.player, G = Render.ext.vzmetenje, light = G.light, shot = () => { const c = Render.snapshot(P, 'chase', 480), o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); return x.getImageData(0, 0, o.width, o.height); };
        shot(); const a = shot(); G.light = () => { G.uni.uVzK.value = 0; }; const b = shot(); G.light = light; const c = shot();
        const t = g.race.track, cam = Render.camera, v = new THREE.Vector3(), q = {}, out = { ground: [], road: [], again: 0, w: a.width, h: a.height }; let i0 = P.q.i;
        const at = (I, x, y) => { const o = (y * I.width + x) * 4; return (I.data[o] + I.data[o + 1] + I.data[o + 2]) / 3; };
        for (let m = 4; m < 22; m += 0.5) for (let d = -14; d < 14; d += 0.5) {
          const j = (i0 + Math.round(m / t.len * t.N)) % t.N, x = t.px[j] + t.nx[j] * d, z = t.pz[j] + t.nz[j] * d; t.query(x, z, j, q); v.set(x, G.plane(t, q), z).project(cam); if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) continue;
          const X = Math.round((v.x + 1) / 2 * (a.width - 1)), Y = Math.round((1 - v.y) / 2 * (a.height - 1)), p = G.place(t, q, {}), D = Math.abs(at(a, X, Y) - at(b, X, Y)); out.again = Math.max(out.again, Math.abs(at(a, X, Y) - at(c, X, Y)));
          if (p.code === 0 && Math.abs(q.d) < (t.wa ? t.wa[q.a] : t.w) - 0.6) out.road.push(D); else if (p.p >= 0 && p.k > 0.9) out.ground.push(D);
        }
        return out;
      });
      const mean = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
      T.check('the picture: the ground beside the road is seen uneven, the asphalt as before', px.ground.length > 30 && px.road.length > 30 && mean(px.ground) > 1.5 && most(px.road) < 1.01, `the ground changes by ${mean(px.ground).toFixed(1)} of 255 (${px.ground.length} places), the asphalt by at most ${most(px.road).toFixed(1)} (${px.road.length}), drawn again ${px.again.toFixed(1)}`);
      T.check('without errors to the end', !errors.length, errors.slice(0, 2).join(' | '));
    }
    await ctx.close();
  }
  // low detail (NIZKA): the ground beside the road drawn as before, no relief on it (it would cost a tenth of the picture); the wheels still know the ground they stand on
  {
    const { page, errors, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'low', detail: 'low', shadows: 0, camera: 'chase', track: 'kagerod', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 });
    await startTrack(page, 'kagerod');
    const r = await page.evaluate(() => { let relief = 0; Render.world.root.traverse(o => { if (o.material && o.material.userData && o.material.userData.vzm) relief++; }); const G = Render.ext.vzmetenje.G; return { tier: World.api.LOD.tier, relief, meshes: G ? G.st.meshes : -1, tris: G ? G.st.tris : 0 }; });
    T.check('low detail: no relief drawn on the ground, the ground under the wheels known', r.tier === 0 && r.relief === 0 && r.meshes === 0 && r.tris > 1000, JSON.stringify(r));
    T.check('low detail without errors', !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
  // the driving school: a free world with ground of its own (Track.free, surf2, ground2), nothing of this touches it
  {
    const { page, errors, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'kagerod' }, { width: 480, height: 270 });
    await page.evaluate(() => window.__game.onAction('sola-go'));
    await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.free && ['intro', 'lights'].includes(g.phase); }, null, { timeout: 90000 });
    const r = await page.evaluate(() => {
      const g = window.__game, R = g.race, P = R.player, F = R.track.free, X = Render.ext, codes = new Set(); let moved = 0, laid = 0; g.sim(1, false, 0, 0, 0);
      const V = Render.viewOf(P), wheels = [...V.wf, ...V.wr, ...V.wm], base = wheels.map(w => w.position.y);
      for (let a = 1; a < 9; a++) for (let b = 1; b < 9; b++) { P.place(F[0] + (F[1] - F[0]) * a / 9, F[2] + (F[3] - F[2]) * b / 9, 0.7); for (let k = 0; k < 6; k++) g.sim(1 / 30, false, 1, 0, 0); for (const c of P.ws) codes.add(c); wheels.forEach((w, j) => { moved = Math.max(moved, Math.abs(w.position.y - base[j])); }); laid = Math.max(laid, X.sledi.laid); }
      return { ground: !!X.vzmetenje.G, moved, laid, codes: [...codes].sort().join('') };
    });
    T.check('the driving school keeps its own ground: no relief drawn, no wheel moved, no track of ours', !r.ground && r.moved === 0 && r.laid === 0 && r.codes.includes('2') && r.codes.includes('0'), JSON.stringify(r));
    T.check('the driving school without errors', !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
T.done();
