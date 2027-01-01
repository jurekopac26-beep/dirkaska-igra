// Čas slike po progah (docs/hitrost-nizka.md): na vsaki nezamrznjeni progi (ne test: true, ne pending: true) štiri mesta kroga, suho in dež,
// na nastavitvah NIZKA in SREDNJA (844x390, Normalna kakovost, sence, kamera za avtom, brez prilagajanja). Na mestu se dirka ustavi, slika se
// nariše nekajkrat in vzame se mediana: cpu = priprava risanja (Render.frame), gpu = čakanje na dokončano sliko (1 slikovna točka; v oblaku
// programski WebGL, zato samo za primerjavo prog in sprememb, ne ms telefona). Ena stran naenkrat, nič drugega ob njej.
//   node tools/cas-slike.mjs --proge=spa,furka [--det=low,med] [--n=5] [--izhod=test-results/cas-slike.json]   (izhod se dopolnjuje po progah)
//   node tools/cas-slike.mjs --del=3/20        tretja od dvajsetih skupin seznama
//   node tools/cas-slike.mjs --lestvica=15     samo izpis iz izhoda, brez merjenja
//   --profil                                   še čas vsakega risanja posebej (gl.finish pred njim in po njem), sešteto po snoveh: r.prof
//   --vzroki=25                                najdražje snovi vseh prog iz izhoda s profilom (s| prehod senc, g| slika), brez merjenja
//   --js='koda'                                pred merjenjem na vsakem mestu izvede kodo (g, R, Render): poskusi vzrokov
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack, trackIds } from '../tests/browser/lib.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const IZHOD = path.resolve(REPO, arg('izhod', 'test-results/cas-slike.json')), DET = arg('det', 'low,med').split(','), N = +arg('n', 3), JS = arg('js', ''), PROF = process.argv.includes('--profil');
const read = () => { try { return JSON.parse(fs.readFileSync(IZHOD, 'utf8')); } catch (_) { return {}; } };
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;

if (arg('lestvica', '')) {
  const o = read(), L = Object.entries(o).filter(([, r]) => r.low).sort((a, b) => b[1].low.vse - a[1].low.vse).slice(0, +arg('lestvica'));
  console.log('| # | proga | NIZKA suho | NIZKA dež | najpočasnejše mesto | SREDNJA suho | SREDNJA dež | klici | koglišč |\n|---|---|---|---|---|---|---|---|---|');
  L.forEach(([id, r], i) => { const l = r.low, m = r.med || {}; console.log(`| ${i + 1} | ${id} | ${l.suho} | ${l.dez} | ${l.max} | ${m.suho ?? ''} | ${m.dez ?? ''} | ${l.klici} | ${l.kogl} |`); });
  process.exit(0);
}

if (arg('vzroki', '')) {   // (delež = povprečje deležev te snovi v sliki po progah; proge = kje je nad 5 %)
  const o = read(), V = {}, R = Object.entries(o).filter(([, r]) => r.low && r.low.prof);
  for (const [id, r] of R) { const all = Object.values(r.low.prof).reduce((s, x) => s + x[0], 0) || 1; for (const [k, [ms, n]] of Object.entries(r.low.prof)) { const e = V[k] ||= { ms: 0, d: 0, n: 0, p: [] }; e.ms += ms / R.length; e.d += ms / all / R.length; e.n += n / R.length; if (ms / all > 0.05) e.p.push([id, ms]); } }
  for (const [k, e] of Object.entries(V).sort((a, b) => b[1].ms - a[1].ms).slice(0, +arg('vzroki'))) console.log(`${e.ms.toFixed(1).padStart(6)} ms ${(e.d * 100).toFixed(1).padStart(5)} % ${e.n.toFixed(1).padStart(5)} klicev  ${k}  [${e.p.length}: ${e.p.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([i, m]) => i + ' ' + m.toFixed(0)).join(', ')}]`);
  process.exit(0);
}

const srv = await serve(), browser = await launch(); let napake = 0;
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: DET[0], shadows: 1, camera: 'chase', zoom: 1.2, camShake: 0, crV: 4, pullAll: 0, dmgDet: 1 }, { width: 844, height: 390 }, { seed: 12345 });
  let ids = arg('proge', '') ? arg('proge', '').split(',') : null;
  if (!ids) {
    const pend = new Set(await page.evaluate(() => Core.TRACKS.filter(d => d.pending || d.test).map(d => d.id)));
    ids = (await trackIds(page)).filter(id => !pend.has(id));
    const [k, m] = arg('del', '1/1').split('/').map(Number), n = ids.length; ids = ids.slice(Math.round((k - 1) * n / m), Math.round(k * n / m));
  }
  await page.evaluate(() => {
    window.__gl = { calls: 0, verts: 0 };
    const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), P = Object.getPrototypeOf(gl);
    const wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { __gl.calls++; __gl.verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
  });
  // (najprej vse proge na eni stopnji, nato na drugi: iste proge igra ne zgradi znova; ena sama proga: vmes Jezero)
  const zap = DET.flatMap((det, i) => (i && ids.length === 1 ? [['jezero', det, true]] : []).concat(ids.map(id => [id, det])));
  for (const [id, det, vmes] of zap) {
    const t0 = Date.now(); let r, nal = 0;
    try {
      await page.evaluate((d) => { __game.S.detail = d; window.__old = __game.race; }, det);
      await startTrack(page, id);
      if (vmes) continue;
      await page.waitForFunction(() => __game.race && __game.race !== window.__old && __game.phase !== 'loading', null, { timeout: 180000, polling: 100 });
      const tl = Date.now() - t0; nal = (tl / 1000).toFixed(0);
      r = await page.evaluate(async ([N, JS, PROF]) => {
        if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
        const g = window.__game, cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), px = new Uint8Array(4);
        let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        g.onAction('restart'); g.pause(); g.race.lch = null; for (const c of g.race.cars) c.lch = null;
        const P = g.race.player; P.kt = null;
        const fr = () => { const t = performance.now(); Render.frame(1 / 60, 1, P, g.S.camera, {}); const u = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [u - t, performance.now() - u]; };
        // (profil: vsako risanje rendererja posebej; R se dobi ob prvi sliki)
        const prof = {}; let RR = null, sen = false; const s0 = Render.scene.onBeforeRender; Render.scene.onBeforeRender = (q) => { RR = q; }; fr(); Render.scene.onBeforeRender = s0;
        const profil = () => {
          const rb = RR.renderBufferDirect, sm = RR.shadowMap, r0 = sm.render, fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          sm.render = function (...a) { sen = true; try { return r0.apply(this, a); } finally { sen = false; } };
          RR.renderBufferDirect = function (c, s, ge, m, o, gr) {
            fin(); const t = performance.now(); rb.call(this, c, s, ge, m, o, gr); fin(); const d = performance.now() - t, M = [].concat(o.material)[0]; let q = o; while (q && !q.name) q = q.parent;
            const k = (sen ? 's|' : 'g|') + String(M.customProgramCacheKey()).replace('|svLow', '').replace(/function[^|]*/, 'f').slice(0, 60) + '|' + M.type.replace('Mesh', '').replace('Material', '') + '|' + (q ? q.name : '') + (o.isInstancedMesh ? '|I' : '') + (M.transparent ? '|T' : '') + (M.alphaTest ? '|A' : ''), e = prof[k] || (prof[k] = [0, 0, 0]);
            e[0] += d; e[1]++; e[2] += (ge.index ? ge.index.count : ge.attributes.position ? ge.attributes.position.count : 0) * (o.isInstancedMesh ? o.count : 1);
          };
          fr(); RR.renderBufferDirect = rb; sm.render = r0;
        };
        const med = (a) => a.sort((x, y) => x - y)[a.length >> 1], js = JS ? new Function('g', 'R', 'Render', JS) : null, out = [];
        for (let k = 0; k < 4; k++) {
          const dt = Math.min(40, Math.round(g.race.track.len / 45 / 4)); for (let i = 0; i < dt; i++) g.sim(1, true);
          for (const dez of [0, 1]) {
            const rain = g.race.rain, water = g.race.water; g.race.rain = dez; g.race.water = dez;
            if (js) js(g, window.__R, Render);
            Render.resetCam(); for (let i = 0; i < 2; i++) fr();
            const c0 = __gl.calls, v0 = __gl.verts, f = []; for (let i = 0; i < N; i++) f.push(fr());
            out.push({ k, dez, cpu: med(f.map(x => x[0])), gpu: med(f.map(x => x[1])), calls: (__gl.calls - c0) / N, verts: (__gl.verts - v0) / N, x: Math.round(P.x), z: Math.round(P.z) });
            if (PROF && !dez) profil();
            g.race.rain = rain; g.race.water = water;
          }
        }
        for (const k in prof) prof[k] = [+(prof[k][0] / 4).toFixed(2), prof[k][1] / 4, Math.round(prof[k][2] / 4)];
        return { m: out, prof };
      }, [N, JS, PROF]);
    } catch (e) { napake++; console.log(`${id} ${det} NAPAKA ${String(e.message || e).slice(0, 200)}`); continue; }
    const v = (q) => +avg(r.m.filter(q).map(x => x.cpu + x.gpu)).toFixed(1);
    const s = { suho: v(x => !x.dez), dez: v(x => x.dez), vse: v(() => true), cpu: +avg(r.m.map(x => x.cpu)).toFixed(1), max: +Math.max(...r.m.map(x => x.cpu + x.gpu)).toFixed(1), klici: Math.round(avg(r.m.map(x => x.calls))), kogl: Math.round(avg(r.m.map(x => x.verts)) / 1000), m: r.m.map(x => [x.k, x.dez, +x.cpu.toFixed(1), +x.gpu.toFixed(1), Math.round(x.calls), Math.round(x.verts / 1000), x.x, x.z]) };
    if (PROF) s.prof = r.prof;
    const o = read(); (o[id] ||= {})[det] = s; fs.mkdirSync(path.dirname(IZHOD), { recursive: true }); fs.writeFileSync(IZHOD, JSON.stringify(o));
    console.log(`${id.padEnd(14)} ${det} suho ${s.suho} dež ${s.dez} (cpu ${s.cpu}, največ ${s.max}) klici ${s.klici} ogl ${s.kogl}k | ${((Date.now() - t0) / 1000).toFixed(0)} s (nalaganje ${nal})`);
  }
  if (errors.length) { napake++; console.log('NAPAKE STRANI: ' + errors.slice(0, 3).join(' | ')); }
} finally { await browser.close(); await srv.close(); }
process.exit(napake ? 1 : 0);
