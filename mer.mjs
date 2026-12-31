#!/usr/bin/env node
// Zatikanje med dirko na telefonu (docs/zatikanje-dirka.md): prava zanka igre (js/game.js frame) prvih 60 s dirke z 12 avti, z dvema
// trkoma (12 s in 38 s) in dežjem (od 25 s). Naprava Pixel 7 ležeče, CPU 4x počasnejši (CDP), cenejše sence in samodejna kakovost vključeni
// kot na telefonu. rAF kliče orodje z umetno uro (naslednja slika čez max(1/60 s, čas JS te slike)). Risalnik v vsebniku je programski,
// zato je rasterizacija izklopljena (RASTERIZER_DISCARD): čas slike je delo glavne niti, tudi priprava senčil, tekstur in geometrije.
// Na sliko: korakov fizike, risanje, zvok, ostalo (HUD ...), nova senčila, teksture, medpomnilniki in njihov čas, čiščenje pomnilnika (GC).
//   node tools/zatikanje-dirka.mjs --proga=pikes [--podrobnosti=low|med] [--sek=60] [--avti=12] [--cpu=4] [--profil] [--izhod=pot.json]
//   --profil: katere funkcije so v slikah nad --prag=50 ms (meritev je zaradi vzorčenja nekoliko počasnejša)
//   --odpad: katere funkcije delajo začasne predmete (vzorčenje kopice) in kako veliki medpomnilniki se pošiljajo
//   --v8="--trace-gc" z DEBUG=pw:browser: vzrok vsakega čiščenja pomnilnika (kaj ga je sprožilo)
//   --koren=<mapa>: meri drugo kopijo igre (prej in potem)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const KOREN = path.resolve(arg('koren', path.join(path.dirname(new URL(import.meta.url).pathname), '..')));
const { serve, launch, openGame, startTrack } = await import(pathToFileURL(path.join(KOREN, 'tests/browser/lib.mjs')).href);
const { devices } = createRequire(import.meta.url)('playwright');
const NAM = process.argv.includes('--namizje'), { defaultBrowserType, ...TEL } = devices['Pixel 7 landscape'], NAPRAVA = NAM ? { viewport: { width: 1920, height: 1080 } } : TEL;
const ID = arg('proga', 'spa'), DEZ = arg('dez', '0') === '1', DET = arg('podrobnosti', NAM ? 'high' : 'low'), SEK = +arg('sek', 60), AVTI = +arg('avti', 12), CPU = +arg('cpu', NAM ? 1 : 4), PRAG = +arg('prag', 50);
const PROFIL = process.argv.includes('--profil'), ODPAD = process.argv.includes('--odpad'), r1 = (x) => Math.round(x * 10) / 10;

// pred igro: rAF v rokah orodja, štetje klicev WebGL, ki pripravljajo (redki klici: risanje samo ni ovito)
const init = () => {
  const Z = window.__zd = { cbs: [], man: false, steps: 0, ms: { sim: 0, ris: 0, zvok: 0 }, gl: {}, ev: [] }, raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { if (Z.man) { Z.cbs.push(cb); return Z.cbs.length; } return raf((ts) => { if (Z.man) Z.cbs.push(cb); else cb(ts); }); };
  const P = WebGL2RenderingContext.prototype;
  for (const [k, names] of Object.entries({ sencila: ['compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getUniformLocation'], teksture: ['texImage2D', 'texSubImage2D', 'texStorage2D', 'compressedTexImage2D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample'], medpom: ['bufferData'], osvezi: ['bufferSubData'] })) {
    Z.gl[k] = { n: 0, ms: 0, b: 0 };
    for (const nm of names) { const f = P[nm]; if (!f) continue; const G = Z.gl[k]; P[nm] = function (...a) { const t = performance.now(), r = f.apply(this, a); G.ms += performance.now() - t; if (k !== 'sencila' || nm === 'linkProgram') G.n++; if (k === 'medpom') G.b += a[1] && a[1].byteLength || +a[1] || 0; else if (k === 'osvezi') { const b = a[2] && a[2].byteLength || 0; G.b += b; if (Z.vel) Z.vel[b] = (Z.vel[b] || 0) + 1; } return r; }; }
  }
};

const srv = await serve(), browser = await launch(['--autoplay-policy=no-user-gesture-required', ...(arg('v8', '') ? ['--js-flags=' + arg('v8', '')] : [])]);
let izpis = null;
try {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: NAM ? 'high' : 'normal', detail: DET, shadows: 1, camera: 'chase', zoom: 1.2, sound: 1, rivals: AVTI - 1, track: ID }, NAPRAVA.viewport, { seed: 12345, touch: !NAM, context: NAPRAVA, adaptive: true, init });
  await startTrack(page, ID);
  await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; });
  const cdp = await ctx.newCDPSession(page);
  const gc = [], zig = []; cdp.on('Tracing.dataCollected', d => { for (const e of d.value) {
    if ((e.name === 'MinorGC' || e.name === 'MajorGC') && e.ph === 'X') gc.push({ k: e.name, ms: e.dur / 1000, ts: e.ts, pred: e.args.usedHeapSizeBefore, po: e.args.usedHeapSizeAfter });
    else if (e.name === 'TimeStamp' && /^zd\d+$/.test(e.args.data.message)) zig.push([+e.args.data.message.slice(2), e.ts]); } });
  const konec = new Promise(r => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,v8', transferMode: 'ReportEvents' });
  if (PROFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
  if (ODPAD) { await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.startSampling', { samplingInterval: 32768, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); await page.evaluate(() => { window.__zd.vel = {}; }); }
  const R = await page.evaluate(async ([sek, dez]) => {
    const g = window.__game, Z = window.__zd, wait = (ms) => new Promise(r => setTimeout(r, ms));
    let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const RP = Core.Race.prototype, S0 = RP.step; RP.step = function (...a) { const t = performance.now(), r = S0.apply(this, a); Z.ms.sim += performance.now() - t; Z.steps++; return r; };
    const F0 = Render.frame; Render.frame = function (...a) { const t = performance.now(), r = F0.apply(this, a); Z.ms.ris += performance.now() - t; return r; };
    const X0 = Sfx.update; Sfx.update = function (...a) { const t = performance.now(), r = X0.apply(this, a); Z.ms.zvok += performance.now() - t; return r; };
    Z.man = true; await wait(50);
    g.autoDrive = true; g.wxNext = dez ? { rain: 1 } : { rain: 0 }; g.onAction('restart');
    const gl = document.querySelector('canvas').getContext('webgl2'); gl.enable(gl.RASTERIZER_DISCARD); const px = new Uint8Array(4);
    let now = performance.now(), tg = null, trk = 0; const fr = [], adapt = [], T = [12, 38]; let ak = '';
    const P0 = () => (Render.info().programs || []).map(p => p.id);
    let znani = new Set(P0()); const novi = [];
    for (let k = 0; k < 60000; k++) {
      const race = g.race, P = race && race.player, t = race ? race.time : 0;
      if (tg != null && trk < T.length && t > T[trk]) { trk++; P.vx += -Math.sin(P.h) * 13; P.vz += Math.cos(P.h) * 13; }   // (trk: sunek vstran, v ograjo ali soseda)
      const cbs = Z.cbs; Z.cbs = []; if (!cbs.length) { await wait(10); continue; }
      const A = [Z.steps, Z.ms.sim, Z.ms.ris, Z.ms.zvok], G = {}; for (const q in Z.gl) G[q] = { ...Z.gl[q] };
      if (tg == null && race && race.state === 'racing') tg = now;
      const faza = tg != null ? 'dirka' : g.phase, i = fr.length; console.timeStamp('zd' + i);
      const t0 = performance.now(); for (const cb of cbs) cb(now); const d = performance.now() - t0;
      const f = { t: tg == null ? -1 : (now - tg) / 1000, rt: t, faza, ms: d, n: Z.steps - A[0], sim: Z.ms.sim - A[1], ris: Z.ms.ris - A[2], zvok: Z.ms.zvok - A[3] };
      for (const q in Z.gl) { f[q] = Z.gl[q].n - G[q].n; f[q + 'Ms'] = Z.gl[q].ms - G[q].ms; f[q + 'B'] = Z.gl[q].b - G[q].b; }
      if (f.sencila) for (const p of Render.info().programs) if (!znani.has(p.id)) { znani.add(p.id); novi.push([i, faza, +f.t.toFixed(1), p.name, p.cacheKey.replace(/\s+/g, ' ').slice(-160)]); }
      fr.push(f);
      const a = g.adapt, s = a.dyn.toFixed(2) + '/' + a.fx + '/' + (a.lite ? 'lite' : a.shadowsOn ? 'polne' : 'brez'); if (s !== ak) { ak = s; adapt.push([+f.t.toFixed(1), s, Math.round(d)]); }
      now += Math.max(1000 / 60, d);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);   // (čakanje na risalnik zunaj časa slike)
      if (tg != null && now - tg >= sek * 1000) break;
      await wait(0);
    }
    return { fr, adapt, novi, avti: g.race.cars.length, t: g.race.time, dez: g.race.rain, skoda: P0().length };
  }, [SEK, DEZ]);
  let prof = null; if (PROFIL) { prof = (await cdp.send('Profiler.stop')).profile; }
  let od = null, vel = null; if (ODPAD) { od = (await cdp.send('HeapProfiler.stopSampling')).profile; vel = await page.evaluate(() => window.__zd.vel); }
  await cdp.send('Tracing.end'); await konec;
  const fr = R.fr; zig.sort((a, b) => a[1] - b[1]);
  const najdi = (ts) => { let lo = 0, hi = zig.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (zig[m][1] <= ts) { k = m; lo = m + 1; } else hi = m - 1; } return k < 0 ? -1 : zig[k][0]; };
  for (const f of fr) { f.gc = 0; f.gcK = ''; }
  let alok = 0, po = null; gc.sort((a, b) => a.ts - b.ts);
  for (const e of gc) { const i = najdi(e.ts), z = zig.find(q => q[0] === i); if (i < 0 || !fr[i] || (e.ts - z[1]) / 1000 > fr[i].ms) { po = e.po; continue; } fr[i].gc += e.ms; if (e.k === 'MajorGC') fr[i].gcK = 'M'; if (fr[i].faza === 'dirka') { if (po != null) alok += Math.max(0, e.pred - po); } po = e.po; }
  const veliki = gc.filter(e => e.k === 'MajorGC').map(e => { const f = fr[najdi(e.ts)]; return [f ? (f.faza === 'dirka' ? 't ' + f.t.toFixed(1) : f.faza) : 'prej', r1(e.ms), Math.round(e.pred / 1048576), Math.round(e.po / 1048576)]; });   // (vsako veliko čiščenje, tudi zunaj slik: kdaj, ms, MB prej, MB potem)
  const D = fr.filter(f => f.faza === 'dirka'), U = fr.filter(f => f.faza !== 'dirka');
  const povz = (L) => { const m = L.map(f => f.ms).sort((a, b) => a - b), s = (k) => L.reduce((a, f) => a + (f[k] || 0), 0); return { slik: L.length, povp: { ms: r1(s('ms') / L.length), fizika: r1(s('sim') / L.length), risanje: r1(s('ris') / L.length), zvok: r1(s('zvok') / L.length) }, max: r1(m[m.length - 1] || 0), p99: r1(m[Math.floor(m.length * 0.99)] || 0), p95: r1(m[Math.floor(m.length * 0.95)] || 0), p50: r1(m[m.length >> 1] || 0), nad33: m.filter(x => x > 33.4).length, nad16: m.filter(x => x > 16.7).length, nad50: m.filter(x => x > 50).length, nad100: m.filter(x => x > 100).length, sencila: s('sencila'), teksture: s('teksture'), medpom: s('medpom'), medpomMB: r1(s('medpomB') / 1048576), osveziMB: r1(s('osveziB') / 1048576), gcMs: Math.round(s('gc')), major: L.filter(f => f.gcK).length }; };
  const vrst = (f) => `${f.faza === 'dirka' ? 't ' + f.t.toFixed(1) : f.faza} ${r1(f.ms)} ms: fizika ${r1(f.sim)} (${f.n}), risanje ${r1(f.ris)}, zvok ${r1(f.zvok)}, ostalo ${r1(f.ms - f.sim - f.ris - f.zvok)}, GC ${r1(f.gc)}${f.gcK}` + (f.sencila ? `, senčila ${f.sencila} (${r1(f.sencilaMs)})` : '') + (f.teksture ? `, teksture ${f.teksture} (${r1(f.tekstureMs)})` : '') + (f.medpom ? `, medpomnilniki ${f.medpom} (${r1(f.medpomMs)}, ${Math.round(f.medpomB / 1024)} kB)` : '');
  izpis = { proga: ID, veliki, podrobnosti: DET, avti: R.avti, dirka: povz(D), uvod: povz(U), alokMBs: r1(alok / 1048576 / SEK), adapt: R.adapt, novi: R.novi, dez: r1(R.dez), najdaljse: [...D].sort((a, b) => b.ms - a.ms).slice(0, 30).map(vrst), uvodNaj: [...U].sort((a, b) => b.ms - a.ms).slice(0, 4).map(vrst), napake: errors.slice(0, 3) };
  izpis.odseki = Array.from({ length: Math.ceil(SEK / 5) }, (_, i) => { const L = D.filter(f => f.t >= i * 5 && f.t < i * 5 + 5), n = L.length || 1; return [i * 5, r1(L.reduce((s, f) => s + f.ms - f.gc, 0) / n), r1(L.reduce((s, f) => s + f.sim, 0) / n)]; });   // (vsakih 5 s: povprečje brez čiščenja, od tega fizika)
  if (prof) {   // funkcije v dolgih slikah dirke: lastni čas vzorcev, ki padejo vanje
    const nd = new Map(prof.nodes.map(n => [n.id, n])), sum = new Map(), poti = new Map(); let ts = prof.startTime; for (const n of prof.nodes) for (const c of n.children || []) nd.get(c).par = n;
    const kon = new Map(zig.map(([i, z]) => [i, z]));
    prof.samples.forEach((s, j) => { const dt = prof.timeDeltas[j]; ts += dt; const i = najdi(ts); const f = fr[i]; if (!f || f.faza !== 'dirka' || f.ms < PRAG || (ts - kon.get(i)) / 1000 > f.ms) return;
      const n = nd.get(s), im = (q) => q.callFrame.functionName + ' ' + q.callFrame.url.split('/').pop().split('?')[0] + ':' + (q.callFrame.lineNumber + 1), k = im(n); sum.set(k, (sum.get(k) || 0) + dt / 1000);
      const v = new Set(); for (let q = n; q; q = q.par) { const u = im(q); if (!v.has(u)) { v.add(u); poti.set(u, (poti.get(u) || 0) + dt / 1000); } } });
    const top = (M) => [...M].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `${r1(v)} ${k}`); izpis.lastni = top(sum); izpis.skupaj = top(poti);
  }
  if (od) {   // kje nastajajo začasni predmeti: MB po funkcijah, lastni in s klicanimi
    const L = new Map(), V = new Map(), im = (q) => q.functionName + ' ' + q.url.split('/').pop().split('?')[0] + ':' + (q.lineNumber + 1);
    const hodi = (n, nad) => { const k = im(n.callFrame), b = n.selfSize + n.children.reduce((a, c) => a + hodi(c, new Set(nad).add(k)), 0); L.set(k, (L.get(k) || 0) + n.selfSize); if (!nad.has(k)) V.set(k, (V.get(k) || 0) + b); return b; };
    hodi(od.head, new Set()); const top = (M, n) => [...M].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${r1(v / 1048576)} ${k}`);
    izpis.odpad = top(L, 45); izpis.odpadSkupaj = top(V, 45); izpis.vel = Object.entries(vel).map(([b, n]) => [+b, n, r1(b * n / 1048576)]).sort((a, b) => b[2] - a[2]).slice(0, 20);
  }
  await ctx.close();
} finally { await browser.close(); await srv.close(); }
const iz = arg('izhod', ''); if (iz) { fs.mkdirSync(path.dirname(path.resolve(iz)), { recursive: true }); fs.writeFileSync(iz, JSON.stringify(izpis, null, 1)); }
console.log(`${ID} ${DET} (${izpis.avti} avtov): ${JSON.stringify(izpis.dirka)}\n uvod ${JSON.stringify(izpis.uvod)}\n velika čiščenja [kdaj, ms, MB prej, potem] ${JSON.stringify(izpis.veliki)}\n alokacij ${izpis.alokMBs} MB/s, dež ${izpis.dez}, kakovost ${JSON.stringify(izpis.adapt)}\n ` + izpis.najdaljse.join('\n ') + (izpis.novi.length ? '\n nova senčila: ' + izpis.novi.map(x => x.join(' | ')).join('\n  ') : ''));
if (izpis.lastni) console.log(' lastni čas:\n  ' + izpis.lastni.slice(0, 25).join('\n  ') + '\n skupaj:\n  ' + izpis.skupaj.join('\n  '));
if (izpis.odpad) console.log(' začasni predmeti (MB):\n  ' + izpis.odpad.join('\n  ') + '\n skupaj:\n  ' + izpis.odpadSkupaj.join('\n  ') + '\n poslani medpomnilniki [bajtov, krat, MB]: ' + JSON.stringify(izpis.vel));
