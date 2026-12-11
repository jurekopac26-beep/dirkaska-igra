#!/usr/bin/env node
// Telefon: zatikanje na progah (O-3-14, docs/telefon-zatikanje.md). Na vsaki nezamrznjeni progi (ne test: true, ne pending: true) avtopilot
// odpelje ~30 s dirke na telefonu: naprava Pixel 7 (ležeče, 863×360, dotik, uporabniški niz), CPU upočasnjen 4× prek CDP, nastavitve kot
// telefonski proračun v tests/browser/perf.test.mjs (Normalna, NIZKA, sence, kamera za avtom). Na sličico kot game.js frame: dohitevanje po
// času prejšnje sličice (do 4 koraki fizike, nad njimi Core.LOD.fb/fm), zvok, risanje, HUD; čas vsakega dela. Zapiše najdaljšo sličico,
// 95. percentil, delež sličic nad 33 ms (in nad 50 ms) in verjeten vzrok: »JS« (fizika + AI), »risanje« (priprava risanja na CPU: Render.frame),
// »nalaganje« (nova senčila, teksture ali geometrije v najdaljših sličicah) ali »GC« (dolg MajorGC). Klici risanja in oglišča samo kot
// kazalnik (meje: perf.test.mjs); čakanje na GPU (programski WebGL, ne upočasnjen) le okvirno, ni v času sličice. Igre ne spreminja.
// Ne v CI: krog vseh prog traja ~3,5 h (≈ 3 min na progo); --vzorec=20 izbere 20 prog enakomerno po seznamu,
// --del=2/3 drugo tretjino seznama (cel krog v delih, ker ozadnje opravilo traja največ 2 h).
//   node tools/telefon-zatikanje.mjs [--proge=spa,pembrey | --vzorec=20 | --del=1/3] [--sek=30] [--cpu=4] [--izhod=test-results/telefon-zatikanje.json]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO, serve, launch, openGame, startTrack, trackIds } from '../tests/browser/lib.mjs';

const { devices } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SEK = +arg('sek', 30), CPU = +arg('cpu', 4), VZOREC = +arg('vzorec', 0);
const IZHOD = path.resolve(REPO, arg('izhod', 'test-results/telefon-zatikanje.json'));
const NAPRAVA = (({ defaultBrowserType, viewport, ...d }) => ({ ...d, viewport }))(devices['Pixel 7 landscape']);
const NAST = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2 };   // (telefonski proračun, perf.test.mjs)

const q = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const r1 = (x) => Math.round(x * 10) / 10;

async function ena(browser, base, id) {
  const t0 = Date.now();
  const { ctx, page, errors } = await openGame(browser, base + '/index.html', { ...NAST, track: id }, NAPRAVA.viewport, { seed: 12345, touch: true, context: NAPRAVA });
  try {
    await page.evaluate(() => {
      const L = window.__tz = { calls: 0, verts: 0, steps: 0 };
      const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), P = Object.getPrototypeOf(gl);
      const wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { L.calls++; L.verts += count(a); return f.apply(this, a); }; };
      wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    });
    const tl = Date.now();
    await startTrack(page, id);
    await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; });
    const nalaganjeS = r1((Date.now() - tl) / 1000);
    // od začetka dirke (seme) skozi luči do zelene, vsako 6. sličico narisano (kot zatikanje-start.mjs); nato se lastna zanka igre ustavi
    const avti = await page.evaluate(async () => {
      const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.onAction('restart'); g.pause();
      for (let k = 0; k < 3600 && g.race.state !== 'racing'; k++) { g.sim(1 / 120, true); if (k % 12 === 0) { Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); await new Promise(r => setTimeout(r, 0)); } }
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 100));
      return g.race.cars.length;
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    // GC iz sledi; vsaka sličica pusti časovni žig (console.timeStamp), da se GC pripiše sličici, v kateri je bil
    const gcEv = [], zig = []; cdp.on('Tracing.dataCollected', d => { for (const e of d.value) { if ((e.name === 'MinorGC' || e.name === 'MajorGC') && e.ph === 'X') gcEv.push([e.name, e.dur / 1000, e.ts]); else if (e.name === 'TimeStamp' && e.args && e.args.data && /^tz\d+$/.test(e.args.data.message || '')) zig.push([+e.args.data.message.slice(2), e.ts]); } });
    const done = new Promise(r => cdp.once('Tracing.tracingComplete', r));
    await cdp.send('Tracing.start', { categories: 'devtools.timeline,v8', transferMode: 'ReportEvents' });
    // sličica kot game.js frame: acc += čas prejšnje sličice (do 0,1 s), do 4 korakov po 1/120 s, nad njimi do Core.LOD.fm, dokler so koraki
    // v Core.LOD.fb ms; ostanek se izpusti. Nato zvok, risanje, HUD; čakanje na GPU (1 slikovna točka) posebej, ne v času sličice
    const R = await page.evaluate(async (sek) => {
      const g = window.__game, z = window.__tz, race = g.race, P = race.player, STEP = 1 / 120, fr = [];
      const cv = document.querySelector('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), px = new Uint8Array(4);
      const fb = Core.LOD.fb || 0, fm = Core.LOD.fm || 8, big = race._lod && race._lod.on, lim = big ? Core.LOD.fs || 4 : 4;
      let acc = 0, prev = 1000 / 60, ura = 0, t0r = race.time;
      while (ura < sek) {
        acc += Math.min(0.1, Math.max(1 / 60, prev / 1000)); ura += Math.min(0.1, Math.max(1 / 60, prev / 1000));
        const RI = Render.info(), p0 = RI.programs ? RI.programs.length : 0, x0 = RI.memory.textures, m0 = RI.memory.geometries, c0 = z.calls, v0 = z.verts;
        console.timeStamp('tz' + fr.length); const t0 = performance.now(); let n = 0;
        while (acc >= STEP && n < lim) { g.sim(STEP - 1e-9, true); acc -= STEP; n++; }
        if (n >= lim) {
          let el = fb > 0 ? performance.now() - t0 : 0, open = fb > 0 && el + el / n <= fb;
          while (open && acc >= STEP && n < fm) { g.sim(STEP - 1e-9, true); acc -= STEP; n++; el = performance.now() - t0; open = el + el / n <= fb; }
          if (!open || acc >= STEP) acc = 0;
        }
        const t1 = performance.now();
        Sfx.update(race, P, null, 1); const t2 = performance.now();
        Render.frame(1 / 60, acc / STEP, P, g.S.camera, {}); const t3 = performance.now();
        g.hud(1 / 60); const t4 = performance.now();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t5 = performance.now();
        const RJ = Render.info();
        fr.push([t4 - t0, n, t1 - t0, t3 - t2, (t2 - t1) + (t4 - t3), t5 - t4, z.calls - c0, z.verts - v0, (RJ.programs ? RJ.programs.length : 0) - p0, Math.max(0, RJ.memory.textures - x0), Math.max(0, RJ.memory.geometries - m0)]);
        prev = t4 - t0;
        await new Promise(r => setTimeout(r, 0));
      }
      return { fr, dirka: race.time - t0r, stuck: !!(P.stuckT > 3 || P.wrongT > 3) };
    }, SEK);
    await cdp.send('Tracing.end'); await done;
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const fr = R.fr, ms = fr.map(f => f[0]), nf = fr.length;
    const major = gcEv.filter(e => e[0] === 'MajorGC').map(e => e[1]), minor = gcEv.filter(e => e[0] === 'MinorGC').map(e => e[1]);
    // GC po sličicah: zadnji žig pred začetkom GC
    zig.sort((a, b) => a[1] - b[1]); const gcF = new Float64Array(nf);
    for (const [, d, ts] of gcEv) { let lo = 0, hi = zig.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (zig[m][1] <= ts) { k = m; lo = m + 1; } else hi = m - 1; } if (k >= 0 && zig[k][0] < nf) gcF[zig[k][0]] += d; }
    // najdaljše sličice (5 % najdaljših, vsaj 5): vsaka dobi oznako, prevladujoča je vzrok proge. GC: GC vsaj 40 % sličice; nalaganje: novo
    // senčilo ali tekstura ali vsaj 5 novih geometrij; sicer JS (fizika + AI) ali risanje (Render.frame), kar je večje
    const oznaka = (f, i) => gcF[i] >= 0.4 * f[0] ? 'GC' : f[8] + f[9] > 0 || f[10] >= 5 ? 'nalaganje' : f[2] - gcF[i] >= f[3] ? 'JS' : 'risanje';
    const naj = fr.map((f, i) => [i, f]).sort((a, b) => b[1][0] - a[1][0]).slice(0, Math.max(5, Math.ceil(nf * 0.05)));
    const oz = {}; for (const [i, f] of naj) { const k = oznaka(f, i); oz[k] = (oz[k] || 0) + 1; }
    const vzrok = Object.entries(oz).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
    const sim = avg(naj.map(([, f]) => f[2])), ris = avg(naj.map(([, f]) => f[3])), dr = avg(naj.map(([, f]) => f[4])), gcN = avg(naj.map(([i]) => gcF[i]));
    const nadNal = fr.filter(f => f[0] > 33 && (f[8] + f[9] > 0 || f[10] >= 5)).length, najS = naj[0] ? oznaka(naj[0][1], naj[0][0]) : '';
    return {
      id, avti, sl: nf, dirkaS: r1(R.dirka), nalaganjeS, skupajS: r1((Date.now() - t0) / 1000),
      max: r1(Math.max(...ms)), p95: r1(q(ms, 0.95)), p50: r1(q(ms, 0.5)), avg: r1(avg(ms)),
      nad33: r1(100 * fr.filter(f => f[0] > 33).length / nf), nad50: r1(100 * fr.filter(f => f[0] > 50).length / nf),
      korakov: r1(avg(fr.map(f => f[1]))), sim: r1(avg(fr.map(f => f[2]))), simP95: r1(q(fr.map(f => f[2]), 0.95)), risanje: r1(avg(fr.map(f => f[3]))), risP95: r1(q(fr.map(f => f[3]), 0.95)), drugo: r1(avg(fr.map(f => f[4]))),
      gpu: r1(avg(fr.map(f => f[5]))), gpuP95: r1(q(fr.map(f => f[5]), 0.95)), klici: Math.round(avg(fr.map(f => f[6]))), klicMax: Math.max(...fr.map(f => f[6])), koglisc: Math.round(avg(fr.map(f => f[7])) / 1000), kogliscMax: Math.round(Math.max(...fr.map(f => f[7])) / 1000),
      novo: { programi: fr.reduce((a, f) => a + f[8], 0), teksture: fr.reduce((a, f) => a + f[9], 0), geometrije: fr.reduce((a, f) => a + f[10], 0), nad33: nadNal },
      gc: { minor: minor.length, minorMax: r1(Math.max(0, ...minor)), major: major.length, majorMax: r1(Math.max(0, ...major)) },
      naj: { sim: r1(sim), risanje: r1(ris), drugo: r1(dr), gc: r1(gcN), od: naj.length, najdaljsa: najS }, vzrok, zigov: zig.length, obtical: R.stuck, napake: errors.slice(0, 3)
    };
  } finally { await ctx.close(); }
}

const srv = await serve(), browser = await launch();
const out = { kdaj: new Date().toISOString(), naprava: 'Pixel 7 landscape', cpu: CPU, sek: SEK, nastavitve: NAST, proge: [] };
try {
  let ids = arg('proge', '') ? arg('proge', '').split(',') : null;
  if (!ids) {
    const { ctx, page } = await openGame(browser, srv.base + '/index.html', NAST, NAPRAVA.viewport, { context: NAPRAVA, touch: true });
    const pend = new Set(await page.evaluate(() => Core.TRACKS.filter(d => d.pending || d.test).map(d => d.id)));
    ids = (await trackIds(page)).filter(id => !pend.has(id));
    await ctx.close();
    const del = arg('del', '').split('/').map(Number);
    if (del.length === 2 && del[1] > 0) { const n = ids.length; ids = ids.slice(Math.round((del[0] - 1) * n / del[1]), Math.round(del[0] * n / del[1])); out.del = arg('del', ''); out.vzorecOd = n; }
    if (VZOREC && VZOREC < ids.length) { const all = ids; ids = Array.from({ length: VZOREC }, (_, k) => all[Math.floor((k + 0.5) * all.length / VZOREC)]); out.vzorecOd = all.length; }
  }
  console.log(`${ids.length} prog: ${ids.join(', ')}`);
  for (const id of ids) {
    let r;
    try { r = await ena(browser, srv.base, id); } catch (e) { r = { id, napaka: String(e.message || e).slice(0, 300) }; }
    out.proge.push(r);
    console.log(r.napaka ? `${id.padEnd(14)} NAPAKA ${r.napaka}` : `${id.padEnd(14)} max ${r.max} p95 ${r.p95} >33 ${r.nad33}% >50 ${r.nad50}% | JS ${r.sim} ris ${r.risanje} gpu ${r.gpu} | ${r.klici} klicev ${r.koglisc}k ogl | novo ${r.novo.programi}/${r.novo.teksture}/${r.novo.geometrije} | GC maj ${r.gc.major}×${r.gc.majorMax} | ${r.vzrok}; najdaljša: ${r.naj.najdaljsa} (${r.sl} sl., ${r.skupajS} s)`);
    fs.mkdirSync(path.dirname(IZHOD), { recursive: true }); fs.writeFileSync(IZHOD, JSON.stringify(out, null, 1));
  }
} finally { await browser.close(); await srv.close(); }
