// node m.mjs det season mode(meas|shots) [lite] [places] [pairs]
import fs from 'node:fs';
import { serve, launch, openGame, startTrack } from '../veja/tests/browser/lib.mjs';
const [det, season, mode, lite = '0', pl = '', np = '15', wet = '0,1', refd = 'osnova'] = process.argv.slice(2);
const S = '/tmp/claude-0/s/865600505306/scratchpad/', P = (pl || '300,1250,2150,2700,3950,4500,5200,5700,6450,6950,7300').split(',').map(Number), t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
const tag = `${det}${lite === '1' ? '-lite' : ''}-${season}`, br = await launch(), srv = [await serve(S + refd), await serve(S + (process.env.VS || 'veja'))];
let bad = 0;
const pages = await Promise.all(srv.map(async (s) => {
  const o = await openGame(br, s.base + '/index.html', { quality: det === 'high' ? 'high' : 'normal', detail: det, shadows: 1, camera: 'chase', season, zoom: 1.2, camShake: 0, crV: 4, pullAll: 0, dmgDet: 1 }, { width: 844, height: 390 }, { seed: 12345, init: () => {
    const r = window.requestAnimationFrame.bind(window); window.__q = []; window.requestAnimationFrame = (f) => window.__stop ? (window.__q.push(f), 0) : r(f);
    const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return gc.call(this, t, /webgl/.test(t) ? { ...a, preserveDrawingBuffer: true } : a); }; } });
  const gl = []; o.page.on('console', m => { if (/WebGL|GL_|shader/i.test(m.text()) && m.type() !== 'debug' && !/ReadPixels/.test(m.text())) gl.push(m.type() + ': ' + m.text().slice(0, 200)); }); o.gl = gl;
  await startTrack(o.page, 'llogara');
  await o.page.waitForFunction(() => __game.race && __game.phase !== 'loading', null, { timeout: 180000, polling: 100 });
  o.info = await o.page.evaluate(async (lite) => {
    if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
    const g = __game, R = g.race, T = R.track, c = R.player; g.pause(); window.__stop = true; await new Promise(r => setTimeout(r, 500));
    R.lch = null; for (const q of R.cars) q.lch = null; Render.setShot(null); Render.startCamStop(); c.kt = null;
    if (lite) Render.applySettings({ quality: g.S.quality, shadows: true, shadowLite: true, camera: 'chase', carDetail: g.S.carDet });
    const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), px = new Uint8Array(4), pr = Object.getPrototypeOf(gl), N = window.__n = { c: 0, v: 0 };
    const w = (n, f) => { const o = pr[n]; pr[n] = function (...a) { N.c++; N.v += f(a); return o.apply(this, a); }; };
    w('drawElements', a => a[1]); w('drawArrays', a => a[2]); w('drawElementsInstanced', a => a[1] * a[4]); w('drawArraysInstanced', a => a[2] * a[3]);
    window.__fr = () => { const t = performance.now(); Render.frame(1 / 60, 1, c, 'chase', {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    window.__put = (m, wet) => { const s = (((T.startS || 0) + m) % T.len + T.len) % T.len, i = T.idx(s); c.place(T.px[i], T.pz[i], T.hd[i]); c.y = c.py = T.hy[i]; c.roadY = T.hy[i]; c.q = T.query(c.x, c.z, i, c.q); c.vx = c.vz = 0; R.rain = R.water = wet; Render.setShot(null); Render.startCamStop(); Render.resetCam(); for (let k = 0; k < 6; k++) __fr(); const a = N.c, b = N.v; for (let k = 0; k < 2; k++) __fr(); return { c: (N.c - a) / 2, v: (N.v - b) / 2, e: gl.getError(), rain: R.rain }; };
    window.__shot = () => { __fr(); return cv.toDataURL('image/jpeg', 0.9); };
    return { tier: World.api.LOD.tier, len: T.len, sea: g.S.season, cars: R.cars.length, cv: cv.width + 'x' + cv.height, inp: g.phase, lite: Render.settings ? Render.settings.shadowLite : null };
  }, lite === '1');
  return o;
}));
console.log(tag, el(), JSON.stringify(pages.map(o => o.info)));
const med = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; };
try {
  for (const w of wet.split(',').map(Number)) for (const m of P) {
    const q = []; for (const o of pages) q.push(await o.page.evaluate(([m, w]) => __put(m, w), [m, w]));
    bad += q.filter(x => x.e).length;
    if (mode === 'shots') { for (let k = 0; k < 2; k++) { const d = await pages[k].page.evaluate(() => __shot()); fs.writeFileSync(`${S}out/${tag}-${w}-${m}-${k ? 'veja' : 'osnova'}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } console.log(tag, w, m, q.map(x => `${Math.round(x.c)}k ${Math.round(x.v / 1000)}t e${x.e}`).join(' | ')); continue; }
    const A = [], B = [], one = (k) => pages[k].page.evaluate(() => __fr());
    const run = async (n) => { while (A.length < n) { if (A.length % 2) { const b = await one(1); A.push(await one(0)); B.push(b); } else { A.push(await one(0)); B.push(await one(1)); } } };
    const res = () => [(med(B) / med(A) - 1) * 100, (med(B.map((b, i) => b / A[i])) - 1) * 100];
    await run(+np); let r = res(); const r15 = r; if (Math.max(...r) > 8 && +np < 40 && refd !== 'x') { await run(40); r = res(); }
    const L = { tag, w, m, n: A.length, a: +med(A).toFixed(1), b: +med(B).toFixed(1), med: +r[0].toFixed(1), par: +r[1].toFixed(1), r15: r15.map(x => +x.toFixed(1)), c: q.map(x => Math.round(x.c)), v: q.map(x => Math.round(x.v / 1000)) };
    fs.appendFileSync(S + 'out/meritve.jsonl', JSON.stringify({ ...L, refd, vs: process.env.VS || 'veja', A, B }) + '\n'); console.log(JSON.stringify(L), el());
  }
} finally { console.log(tag, 'GL napake', bad, JSON.stringify(pages.map(o => [o.gl.slice(0, 3), o.errors.slice(0, 3)])), el()); await br.close(); for (const s of srv) await s.close(); }
