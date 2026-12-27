// Meritev NIZKA: klici, oglišča (kot tests/browser/perf.test.mjs) in čas slike (Render.frame + gl.finish) na šestih mestih kroga.
//   GAME_ROOT=<mapa> node meri.mjs <id,id> [--sence 0|1] [--detail low|med|high] [--out f.json]
import fs from 'node:fs';
const LIB = process.env.LIB || '/home/user/dirkaska-igra/tests/browser/lib.mjs';
const { serve, launch, openGame, startTrack } = await import(LIB);
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const sence = +opt('--sence', 1), detail = opt('--detail', 'low'), out = opt('--out', null), vp = opt('--vp', '844x390').split('x').map(Number), qs = opt('--q', ''), pre = opt('--pre', '');
const ids = args[0].split(',');
const srv = await serve(), browser = await launch(), res = {};
try {
  for (const id of ids) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html' + (qs ? '?' + qs : ''), { quality: 'normal', detail, shadows: sence, camera: 'chase', zoom: 1.2, camShake: 1, camLand: 1, camKerb: 1, camMis: 1, crV: 4 }, { width: vp[0], height: vp[1] }, { seed: 12345 });
    try {
      if (pre) await page.evaluate(pre);
      await startTrack(page, id);
      await page.evaluate(() => {
        window.__gl = { calls: 0, verts: 0 };
        const cv = document.querySelector('canvas'); const gl = Render.info && cv.getContext('webgl2') || cv.getContext('webgl'); window.__ctx = gl;
        const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
        wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
      });
      const r = await page.evaluate(async () => {
        if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
        const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        g.onAction('restart'); g.pause();
        g.race.lch = null; for (const c of g.race.cars) c.lch = null; g.race.player.kt = null;
        const P = g.race.player, s = [], ms = [], gl = window.__ctx, px = new Uint8Array(4);
        for (let k = 0; k < 6; k++) {
          const dt = Math.min(30, g.race.track.len / 45 / 6); for (let i = 0; i < dt; i++) g.sim(1, true);
          Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});
          const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, g.S.camera, {}); s.push([__gl.calls - c0, __gl.verts - v0]);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          const here = [];
          for (let i = 0; i < 12; i++) { const t0 = performance.now(); Render.frame(1 / 60, 1, P, g.S.camera, {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); here.push(performance.now() - t0); }
          here.sort((a, b) => a - b); ms.push(here[Math.floor(here.length / 2)]); (window.__mn = window.__mn || []).push(here[0]);
        }
        const c = s.map(x => x[0]), v = s.map(x => x[1]), med = (a) => { a = a.slice().sort((x, y) => x - y); return (a[2] + a[3]) / 2; };
        return { calls: Math.round(c.reduce((a, b) => a + b) / 6), maxCalls: Math.max(...c), kverts: Math.round(v.reduce((a, b) => a + b) / 6000), maxKverts: Math.round(Math.max(...v) / 1000),
          mn: +(window.__mn.reduce((a, b) => a + b) / window.__mn.length).toFixed(1), ms: +med(ms).toFixed(1), msMax: +Math.max(...ms).toFixed(1), msAll: ms.map(x => +x.toFixed(1)), gl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext,
          info: Render.info ? (typeof Render.info === 'function' ? Render.info() : Render.info) && null : null };
      });
      r.errors = errors.slice(0, 3); res[id] = r;
      console.log(id.padEnd(12), `klici ${r.calls} (max ${r.maxCalls})  oglišča ${r.kverts}k (max ${r.maxKverts}k)  slika ${r.ms} ms (max ${r.msMax}, min ${r.mn})  [${r.msAll.join(' ')}]${errors.length ? '  NAPAKE ' + errors.slice(0, 2).join(' | ') : ''}`);
    } catch (e) { console.log(id, 'NAPAKA', e.message.split('\n')[0]); res[id] = { error: e.message.split('\n')[0] }; }
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
