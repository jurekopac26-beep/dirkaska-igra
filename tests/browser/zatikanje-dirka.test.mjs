// Zatikanje med dirko (docs/zatikanje-dirka.md): telefon (dotik), NIZKA s cenejšimi sencami. Vsi senčilniki se prevedejo in povežejo brez napake,
// med dirko pa se ne prevede noben nov: prvi dež (luže), nevihta (strela), mavrica po dežju, trk (iskre, dim, razbito steklo), sledi, pavza. Tudi: smeti nalaganja so pometene
// na prvem štartu (uvod in luči; leteči štart: dokler vozi samodejni voznik), sezname točk iz gradnje sveta pa svet po gradnji izpusti (js/world.js freeChunks); geometrija gre
// na grafično kartico po malem, preden pride v pogled (js/render.js warmStep).
//   node tests/browser/zatikanje-dirka.test.mjs   (TRACKS=pikes: samo te)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('zatikanje med dirko');
const srv = await serve();
const browser = await launch();
const TRACKS = (process.env.TRACKS || 'pikes,zurich').split(',');
try {
  for (const id of TRACKS) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', rivals: 11, track: id }, { width: 640, height: 300 },
      { seed: 12345, touch: true, adaptive: true, context: { isMobile: true } });
    try {
      await startTrack(page, id);
      const r = await page.evaluate(async () => {
        const g = window.__game, wait = (ms) => new Promise(q => setTimeout(q, ms)), gl = document.querySelector('canvas').getContext('webgl2');
        if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad;
        const progs = () => Render.info().programs, draw = (dt) => Render.frame(dt, 1, g.race.player, g.S.camera, {});
        g.autoDrive = true;
        for (let k = 0; k < 400 && !(g.sweep && g.sweep.ok) && g.race.time < 3; k++) await wait(50);   // (prvi štart po nalaganju, prava zanka igre: pometanje je v njej)
        const sweep = g.sweep || { n: 0, ok: false }, cas = g.race.time;
        g.wxNext = { rain: 0, wx: { at: 6, dur: 8, to: 1 }, storm: true }; g.onAction('restart'); g.pause();
        for (let k = 0; k < 3600 && g.race.state !== 'racing'; k++) { g.sim(1 / 60, true); if (k % 6 === 0) { draw(1 / 60); await wait(0); } }
        const out = { sweep, cas, lite: g.adapt.lite, green: g.race.state === 'racing', p0: progs().length, bad: [], novi: [], frames: 0, rain: 0, cars: g.race.cars.length };
        for (const p of progs()) if (!gl.getProgramParameter(p.program, gl.LINK_STATUS) || p.diagnostics) out.bad.push(p.name);
        { const bd = gl.bufferData.bind(gl); out.kb = [0, 0];   // (točke in seznami na grafično kartico: poslani vnaprej, warmStep, ali šele v sličici, v kateri so prvič narisani)
          gl.bufferData = (t, d, u) => { if (d && d.byteLength) out.kb[new Error().stack.includes('warmStep') ? 0 : 1] += d.byteLength / 1024; return bd(t, d, u); }; }
        const zn = new Set(progs().map(p => p.id)), P = g.race.player, hits = [3, 9, 20]; let h = 0, rb = 0;
        for (let k = 0; k < 420; k++) {   // (42 s dirke, vsaka sličica 0,1 s)
          if (h < hits.length && g.race.time > hits[h]) { h++; P.vx += -Math.sin(P.h) * 14; P.vz += Math.cos(P.h) * 14; }   // (sunek vstran: v ograjo ali soseda)
          if (!rb && g.race.time > 24) { rb = 1; Render.rainbow(true); }   // (mavrica: v igri ob koncu dežja, wxEvent)
          g.sim(0.1, true); draw(0.1); out.frames++; out.rain = Math.max(out.rain, g.race.rain);
          for (const p of progs()) if (!zn.has(p.id)) { zn.add(p.id); out.novi.push([+g.race.time.toFixed(1), p.name, p.cacheKey.replace(/\s+/g, ' ').slice(-120)]); }
          if (k % 8 === 0) await wait(0);
        }
        out.hits = h; return out;
      });
      T.check(`${id}: NIZKA na telefonu ima cenejše sence`, r.lite === true, JSON.stringify(r));
      T.check(`${id}: vseh ${r.p0} senčilnikov prevedenih in povezanih brez napake`, r.p0 > 20 && r.bad.length === 0, r.bad.join(', '));
      T.check(`${id}: med dirko z dežjem, nevihto, mavrico in ${r.hits} trki noben nov senčilnik (${r.frames} sličic, ${r.cars} avtov)`, r.green && r.hits === 3 && r.rain > 0.9 && r.novi.length === 0, JSON.stringify([r.rain, r.novi.slice(0, 5)]));
      T.check(`${id}: geometrija gre na grafično kartico pred prvim pogledom (vnaprej ${Math.round(r.kb[0])} kB, ob prvem pogledu ${Math.round(r.kb[1])} kB)`, r.kb[0] > 5000, JSON.stringify(r.kb));   // (samo da pošilja: sličica je tu 0,1 s, zato pošiljanje na cesti zaostaja šestkrat bolj kot v igri in razmerje niha s hitrostjo računalnika; brez warmStep je vnaprej 0 kB)
      T.check(`${id}: smeti nalaganja pometene na štartu (${r.sweep.n} korakov, ${r.cas.toFixed(1)} s dirke)`, r.sweep.ok && r.sweep.n > 0 && r.cas < 3, JSON.stringify([r.sweep, r.cas]));
      T.check(`${id}: brez napak v konzoli`, errors.length === 0, errors.slice(0, 2).join(' | '));
    } finally { await ctx.close(); }
  }
} finally { await browser.close(); srv.close(); }
T.done();
