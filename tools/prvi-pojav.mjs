#!/usr/bin/env node
// Zatikanje ob prvem pojavu med dirko (docs/telefon-prvi-pojav.md): ali se sličica zatakne, ko se med dirko prvič pojavi dež ali sneg
// (z mokro cesto), iskre, odpadli deli, zavorne luči ali tekmec. Telefon: 844×390, dotik, CPU 4×, programski WebGL (prevajanje senčilnikov
// in nalaganje tekstur gre na CPU, kot konica, ne kot pravi čas telefona). Igra v pavzi, sličice korak za korakom kot v game.js frame (seme);
// od zelene luči N sličic, ob izbranih sličicah dogodek (po fiziki sličice, pred risanjem), nato ista vrsta dogodkov še enkrat (drugi pojav: primerjava).
// Na sličico: čas JS (fizika, zvok, risanje, HUD), novi programi (z imenom), prevedeni senčilniki in povezani programi (gl, čas), naložene teksture.
// Igre ne spreminja: ovije jo samo na strani. GAME_ROOT=pot: igra iz druge mape (zdaj in potem).
//   node tools/prvi-pojav.mjs [--proge=spa,pembrey] [--avti=22] [--zima=0|1] [--cpu=4] [--izhod=pot.json]
import { serve, launch, openGame, startTrack } from '../tests/browser/lib.mjs';
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const PROGE = arg('proge', 'spa,pembrey').split(','), AVTI = +arg('avti', '22'), CPU = +arg('cpu', 4), IZHOD = arg('izhod', ''), ZIMA = arg('zima', '0') === '1';
// dogodki (sličica po zeleni): prvič in drugič; »tekmec« ni dogodek: prvi tekmeci se pokažejo sami (start, prehitevanje)
// mrak, noč: vzdržljivostna dirka (race.endu), kjer gre dan med dirko v noč (game.js enduK): reflektorji in luči boksov se zgradijo šele tedaj
const DOG = [[40, 'luci'], [90, 'iskre'], [150, 'deli'], [220, 'dez'], [300, 'luci2'], [330, 'iskre2'], [360, 'deli2'], [400, 'mrak'], [440, 'noc'], [480, 'dez2']];
const N = 520;
const r1 = (x) => Math.round(x * 100) / 100;

async function ena(browser, base, id) {
  // (gl ovit pred igro, na obeh vrstah konteksta: stran ima več platen)
  const init = () => {
    const Z = window.__pp = { link: 0, linkMs: 0, comp: 0, compMs: 0, tex: 0, texMs: 0 };
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const P = C.prototype;
      const tm = (name, n, ms) => { const f = P[name]; if (!f) return; P[name] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { Z[n]++; Z[ms] += performance.now() - t; } }; };
      tm('linkProgram', 'link', 'linkMs'); tm('compileShader', 'comp', 'compMs');
      // (three r128 bere stanje programa takoj po povezavi: čas gre v getProgramParameter, šteje k povezavi)
      const gp = P.getProgramParameter; P.getProgramParameter = function (...a) { const t = performance.now(); try { return gp.apply(this, a); } finally { Z.linkMs += performance.now() - t; } };
      for (const n of ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'texImage3D', 'texStorage2D']) tm(n, 'tex', 'texMs'); }
  };
  const { ctx, page } = await openGame(browser, base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, rivals: AVTI - 1, track: id, sound: 1, weather: 'dry', season: ZIMA ? 'winter' : 'summer' }, { width: 844, height: 390 }, { seed: 12345, touch: true, init });
  try {
    await startTrack(page, id);
    await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; });
    await page.evaluate(() => {
      const g = window.__game; g.autoDrive = true;
      let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.onAction('restart'); g.pause();
    });
    // skozi luči do zelene, vsako 6. sličico narisano (kot tools/zatikanje-start.mjs)
    await page.evaluate(async () => {
      const g = window.__game;
      for (let k = 0; k < 3600 && g.race.state !== 'racing'; k++) { g.sim(1 / 60, true); if (k % 6 === 0) { Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); await new Promise(r => setTimeout(r, 0)); } }
    });
    await page.evaluate(async () => { window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 100)); });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const L = await page.evaluate(async ([N, DOG]) => {
      const g = window.__game, Z = window.__pp, race = g.race, P = race.player, fr = [], ev = new Map(DOG);
      const ahead = () => {   // najbližji tekmec pred igralcem (v pogledu)
        let best = null, bd = 1e9; const ch = Math.cos(P.h), sh = Math.sin(P.h);
        for (const c of race.cars) { if (c === P) continue; const dx = c.x - P.x, dz = c.z - P.z, f = dx * ch + dz * sh, d = Math.hypot(dx, dz); if (f > 2 && d < bd) { bd = d; best = c; } }
        return best || race.cars.find(c => c !== P);
      };
      const lostOne = (c) => { const PT = Core.partsOf(c.m); for (const n in PT) { const p = PT[n]; if (!c.lost[n] && p.wh == null && !p.spare && !p.on) { Core.detachPart(c, n, p); return n; } } return null; };
      const sxf = window.Sfx, progs = () => { const RI = Render.info(); return RI.programs ? RI.programs.map(p => p.name + '#' + p.id) : []; };
      let pp = new Set(progs());
      for (let i = 0; i < N; i++) {
        const e = ev.get(i) || '', z0 = { ...Z }, x0 = Render.info().memory.textures, t0 = performance.now();
        g.sim(2 / 120 - 1e-6, true);
        let info = '';
        if (e === 'dez') { race._wet(1); if (race.water != null) race.water = 1; info = 'rain=1'; }
        if (e === 'dez2') { race._wet(0.5); if (race.water != null) race.water = 0.5; info = 'rain=0.5'; }
        if (e === 'mrak') { Render.setTodK(0.5); info = 'todK=0.5'; }
        if (e === 'noc') { Render.setTodK(1); info = 'todK=1'; }
        if (e.startsWith('luci')) { const c = ahead(); c.inBrk = 1; P.inBrk = 1; info = 'brake ' + c.id; }
        if (e.startsWith('iskre')) { const ch = Math.cos(P.h), sh = Math.sin(P.h); P.fxWall = 9; P.wallX = P.x + ch * 2; P.wallZ = P.z + sh * 2; info = 'sparks'; }
        if (e.startsWith('deli')) { const c = ahead(); info = 'part ' + c.id + ' ' + lostOne(c); }
        const t1 = performance.now();
        sxf.update(race, P, null, 1); const t2 = performance.now();
        Render.frame(1 / 60, 1, P, g.S.camera, {}); const t3 = performance.now();
        g.hud(1 / 60); const t4 = performance.now();
        const now = progs(), nw = now.filter(p => !pp.has(p)); pp = new Set(now);
        fr.push({ i, e, info, ms: r(t4 - t0), sim: r(t1 - t0), zvok: r(t2 - t1), ris: r(t3 - t2), hud: r(t4 - t3), prog: nw.map(s => s.split('#')[0]), link: Z.link - z0.link, linkMs: r(Z.linkMs - z0.linkMs), comp: Z.comp - z0.comp, compMs: r(Z.compMs - z0.compMs), tex: Z.tex - z0.tex, texMs: r(Z.texMs - z0.texMs), texN: Render.info().memory.textures - x0 });
        await new Promise(r => setTimeout(r, 0));
      }
      function r(x) { return Math.round(x * 100) / 100; }
      return { fr, cars: race.cars.length, raining: Render.raining };
    }, [N, DOG]);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    return { id, ...L };
  } finally { await ctx.close(); }
}

const srv = await serve(); const browser = await launch(['--autoplay-policy=no-user-gesture-required']);
const out = [];
try {
  for (const id of PROGE) {
    const R = await ena(browser, srv.base, id); out.push(R);
    const fr = R.fr, ms = fr.map(f => f.ms).sort((a, b) => a - b), med = ms[Math.floor(ms.length / 2)];
    console.log(`${id} ${R.cars} avtov${ZIMA ? ' (zima)' : ''}: sličica JS mediana ${med} ms, p95 ${ms[Math.floor(ms.length * 0.95)]}, max ${ms[ms.length - 1]}; dež na zaslonu: ${R.raining}`);
    for (const f of fr) if (f.e || f.link || f.tex || f.ms > med * 2.5)
      console.log(`  sl ${f.i}${f.e ? ' [' + f.e + ': ' + f.info + ']' : ''}: ${f.ms} ms (sim ${f.sim}, zvok ${f.zvok}, ris ${f.ris}, hud ${f.hud}); programi ${f.link} (${f.linkMs} ms) ${f.prog.join(',')}; senčilniki ${f.comp} (${f.compMs} ms); teksture ${f.tex} (${f.texMs} ms)`);
  }
} finally { await browser.close(); srv.close(); }
if (IZHOD) fs.writeFileSync(IZHOD, JSON.stringify(out, null, 1));
