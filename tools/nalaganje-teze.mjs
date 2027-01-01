// Izmeri, koliko ms traja gradnja sveta po progah, in vpiše tabelo TEZE v js/nalaganje.js (odstotki na nalagalnem zaslonu, pred prvim
// nalaganjem proge na napravi). Telefonski profil, nizka podrobnost, tri strani hkrati. Štejejo razmerja med progami, ne ms te naprave.
// Ponovi, ko se proge občutno spremenijo; proga, ki je v tabeli ni, dobi privzeto vrednost, zato to ni nujno ob vsaki spremembi.
//   node tools/nalaganje-teze.mjs [proga,proga …]      samo naštete (druge ostanejo, kot so)
import fs from 'node:fs';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';
const F = new URL('../js/nalaganje.js', import.meta.url), srv = await serve(), browser = await launch(), T = {};
const open = () => openGame(browser, srv.base + '/index.html', { detail: 'low', shadows: 0 }, { width: 390, height: 844 }, { touch: true, context: { isMobile: true } });
const first = await open(), { ids, old } = await first.page.evaluate(() => ({ ids: Core.TRACKS.map(d => d.id), old: Nalaganje.TEZE }));
const want = process.argv[2] ? process.argv[2].split(',') : ids;
let i = 0;
await Promise.all([first, null, null].map(async (o) => {
  for (let n = 1; i < want.length; n++) {
    if (!o || n % 10 === 0) { if (o) await o.ctx.close(); o = await open(); }   // (nova stran na 10 prog: pomnilnik)
    const id = want[i++]; if (!id) break;
    try {
      T[id] = await o.page.evaluate(async (id) => {
        window.requestAnimationFrame = () => 0;   // (igra med merjenjem ne riše)
        if (!NaloziPodatke.nalozeno(id)) await NaloziPodatke.nalozi(id);
        const t0 = performance.now(), T = new Core.Track(Core.TRACKS.find(d => d.id === id)), G = Render.buildWorldSteps(T, 1, 0); let ms = performance.now() - t0;
        for (;;) { const t = performance.now(), r = G.next(); ms += performance.now() - t; if (r.done) return ms; await new Promise(r => setTimeout(r, 0)); }
      }, id);
    } catch (e) { console.log(id, String(e).slice(0, 200)); }
    console.log(id, Math.round(T[id]));
  }
}));
await browser.close(); await srv.close();
const all = { ...old }; for (const k in T) if (T[k]) all[k] = Math.round(T[k] / 100) * 100 || 100;
const txt = Object.keys(all).filter(k => ids.includes(k)).sort().map(k => `${/^[a-z]\w*$/i.test(k) ? k : `'${k}'`}: ${all[k]}`).join(', ');
const s = fs.readFileSync(F, 'utf8'); fs.writeFileSync(F, s.replace(/const TEZE = \{[^}]*\};/, () => `const TEZE = { ${txt} };`));
