// Pictures of Zürich's trams: the game's own still behind the car (Render.snapshot, no HUD), the car standing at a place of the lap and the race
// with traffic run on until a tram is in sight; or the camera put anywhere (a look at the rails from above, at a tram from near).
//   node tools/zurich/tram-slike.mjs <jobs.json> <out folder>       GAME_ROOT=<an older checkout>: the same places in another state of the game
// a job: { id, m (the car, metres after the start), side (m right of the middle), mode: 'promet' | 'dirka', cas: 'dan' | 'noc' ..., vreme: 'dez', q: 'nizka' (the low quality),
//   tram: [from, to] m before the car (wait for it; ri: only that route; mov: it must be moving), cam: { at: [x, y, z], to: [x, y, z] } | { up: m, x, z } | { tram: [ahead, right, up, toAhead, toUp] } }
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame } from '../../tests/browser/lib.mjs';
const [jf, out] = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(jf, 'utf8')), W = 960, H = 540;
fs.mkdirSync(out, { recursive: true });
const CAS = { jutro: 'dawn', dan: 'day', vecer: 'dusk', noc: 'night' }, srv = await serve(), browser = await launch(), sets = new Map();
for (const j of jobs) { const k = [j.mode || 'promet', j.cas || 'dan', j.vreme || 'suho', j.q || 'high'].join('|'); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(j); }
try {
  await Promise.all([...sets].map(async ([k, list]) => {
    const [mode, cas, vreme, q] = k.split('|');
    const { ctx, page, errors } = await openGame(browser, `${srv.base}/index.html?proga=zurich&nacin=${mode}&vreme=${vreme}&t=3`, { ...(q === 'nizka' ? { quality: 'normal', detail: 'low' } : { quality: q }), shadows: 1, camera: 'chase', difficulty: 1, tod: CAS[cas], time: CAS[cas] },
      { width: W, height: H }, { menu: true, seed: 11, context: { deviceScaleFactor: 2 } });
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    for (const j of list) {
      const r = await page.evaluate(async ([j, W, H]) => {
        const g = window.__game, R = g.race, T = R.track, P = R.player, net = R.tf && R.tf.trams, raf = () => new Promise(r => requestAnimationFrame(r));
        g.pause(); Render.resize();
        const i = T.idx(((T.startS + j.m) % T.len + T.len) % T.len), off = j.side != null ? j.side : T.rl ? T.rl[i] : 0;
        const put = () => { P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; };
        put();
        const step = () => { for (const c of R.cars) { c.vx = c.vz = c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); };
        for (let n = 0; n < 60; n++) step();
        let hit = null, t = 0;
        if (net && j.tram) for (; t < (j.max || 400) && !hit; t += 1 / 120) { step(); if (Math.round(t * 120) % 12) continue; put();
          for (const a of net.trams) if (a.on && (j.ri == null || a.ri === j.ri) && (!j.mov || a.v > 2)) for (const s of j.k != null ? [a.S[j.k]] : a.S) { const dx = s.x - P.x, dz = s.z - P.z, f = dx * Math.cos(P.h) + dz * Math.sin(P.h), l = Math.abs(dz * Math.cos(P.h) - dx * Math.sin(P.h)); if (f > j.tram[0] && f < j.tram[1] && l < (j.wide || 0.45) * f) hit = a; }
          if (hit && net.trams.some(a => a.on && a.S.some(s => Math.hypot(s.x - P.x, s.z - P.z) < 45 && (s.x - P.x) * Math.cos(P.h) + (s.z - P.z) * Math.sin(P.h) < (j.blizu ?? 8)))) hit = null; }   // (none beside or behind the car)
        if (R.tf) for (const v of R.tf.veh) if (!v.tram && !v.off && (v.x - P.x) * Math.cos(P.h) + (v.z - P.z) * Math.sin(P.h) < 4 && Math.hypot(v.x - P.x, v.z - P.z) < 40) v.off = true;   // (nothing behind the car, over which the camera would climb)
        put(); Render.resetCam(); for (let n = 0; n < 6; n++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
        let C = j.cam || null, at, to; const tr = hit || (net && net.trams.find(a => a.on));
        if (C && C.up) { const y = T.hy[i]; at = [C.x != null ? C.x : T.px[i], y + C.up, C.z != null ? C.z : T.pz[i]]; to = [at[0] + 0.01 * T.tx[i], y, at[2] + 0.01 * T.tz[i]]; }
        else if (C && C.tram && tr) { const s = tr.S[C.k || 0], c = Math.cos(s.h), z = Math.sin(s.h), y = T.hy[T.query(s.x, s.z, -1, {}).i | 0], p = (a, b, u) => [s.x + c * a - z * b, y + u, s.z + z * a + c * b]; at = p(C.tram[0], C.tram[1], C.tram[2]); to = p(C.tram[3], 0, C.tram[4]); }
        else if (C && C.at) { at = C.at; to = C.to; }
        const cam = Render.camera, sc = Render.scene, old = sc.onBeforeRender;
        if (at) sc.onBeforeRender = (r, s, c) => { if (c !== cam) return; const e = new THREE.Vector3(...at), m = new THREE.Matrix4().lookAt(e, new THREE.Vector3(...to), C.up ? new THREE.Vector3(T.tx[i], 0, T.tz[i]) : new THREE.Vector3(0, 1, 0)); m.setPosition(e); c.matrixWorld.copy(m); c.matrixWorldInverse.copy(m).invert(); };
        const hid = at ? [] : R.cars.filter(c => c !== P).map(c => Render.viewOf(c)).filter(v => v && v.grp.visible); for (const v of hid) v.grp.visible = false;
        const c = Render.snapshot(P, 'chase', 1920); sc.onBeforeRender = old; for (const v of hid) v.grp.visible = true;
        const o = document.createElement('canvas'); o.width = 1600; o.height = 900; o.getContext('2d').drawImage(c, 0, 0, 1600, 900);
        return { src: o.toDataURL('image/jpeg', 0.88), hit: hit && [hit.ri, +hit.u.toFixed(1), +hit.v.toFixed(1)], t: +t.toFixed(1), info: Render.info && Render.info.render ? [Render.info.render.calls, Render.info.render.triangles] : null };
      }, [j, W, H]);
      fs.writeFileSync(path.join(out, j.id + '.jpg'), Buffer.from(r.src.split(',')[1], 'base64')); delete r.src; console.log(j.id, JSON.stringify(r));
    }
    if (errors.length) console.log(k, 'errors:', errors.slice(0, 4).join(' | ').slice(0, 900));
    await ctx.close();
  }));
} finally { await browser.close(); await srv.close(); }
