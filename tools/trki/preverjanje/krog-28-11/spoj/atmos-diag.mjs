// Diagnostika padca browser/atmos.test.mjs v povezanem krogu 28. 11. (zadnja trditev: po vrnitvi na poletni dan avti ne svetijo več).
// Ista pot kot test, dodan izpis: katere mreže po vrnitvi na dan še svetijo in koliko delov so izgubili avti predstavitvene dirke
// na naslovnem zaslonu. Kode igre ne spreminja. Izpiše eno vrstico JSON; izhod 0 = nič ne sveti, 1 = nekaj sveti, 2 = napaka.
// Zagon (v tej mapi; brskalnik kot pri testih: node_modules/playwright):
//   node atmos-diag.mjs                 ista pot kot test
//   node atmos-diag.mjs --odtrgaj       na naslovnem zaslonu najprej zadnjim trem avtom predstavitvene dirke odtrga zadnji odbijač z igrino
//                                       funkcijo Core.detachPart (prisili predpogoj padca: odpadli deli v predstavitveni dirki)
//   node atmos-diag.mjs --pogostost=20  samo predstavitvena dirka: 20 odpiranj, število odpadlih delov ob 7,5 s in 12 s dirke
// Drugo drevo igre: GAME_ROOT=<pot> node atmos-diag.mjs ...   (pomožna koda testov ostane iz tega drevesa). Meritve `main` v
// atmos-meritve.md so narejene drugače: skripta je prepisana v isto mapo izvoza `main`, da tečeta njegova igra in njegova pomožna koda.
import { serve, launch, openGame, startTrack } from '../../../../../tests/browser/lib.mjs';

const arg = (k) => { const a = process.argv.slice(2).find(x => x === '--' + k || x.startsWith('--' + k + '=')); return a ? (a.includes('=') ? a.split('=')[1] : true) : null; };
const ODTRGAJ = !!arg('odtrgaj'), POGOSTOST = +arg('pogostost') || 0;
const SET = { quality: 'normal', shadows: 0, camera: 'chase', track: 'rbring', weather: 'dry' }, VP = { width: 844, height: 390 };

const srv = await serve();
const browser = await launch();
const t00 = Date.now();
const out = { ok: false, nacin: POGOSTOST ? 'pogostost' : ODTRGAJ ? 'odtrgaj' : 'test' };
try {
  if (POGOSTOST) {
    // samo naslovni zaslon: koliko delov so avti predstavitvene dirke izgubili do 7,5 s (v testu približno čas vrnitve na naslov ponoči) in do 12 s
    const demo = (page) => page.evaluate(() => { const d = window.__game.demo; return d ? [+(+d.time).toFixed(1), d.debrisId || 0] : null; });
    const until = (page, t) => page.waitForFunction((t) => { const d = window.__game.demo; return d && d.time >= t; }, t, { timeout: 60000 });
    out.vrste = [];
    for (let i = 0; i < POGOSTOST; i++) {
      const { page } = await openGame(browser, srv.base + '/index.html', SET, VP);
      const a = await demo(page); await until(page, 7.5); const b = await demo(page); await until(page, 12); const c = await demo(page);
      out.vrste.push([a && a[0], a && a[1], b && b[1], c && c[1]]);   // [čas dirke ob odprtju, deli ob odprtju, deli ob 7,5 s, deli ob 12 s]
      await page.close();
    }
    out.n = out.vrste.length; out.zDeli75 = out.vrste.filter(v => v[2] > 0).length; out.zDeli12 = out.vrste.filter(v => v[3] > 0).length; out.ok = true;
  } else {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, VP);
    const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
    const pick = (set, v) => page.evaluate(([set, v]) => document.querySelector(`[data-set="${set}"] button[data-v="${v}"]`).click(), [set, v]);
    const diag = (tag) => page.evaluate((tag) => {
      const lit = []; let all = 0, kosi = 0, kosiLit = 0;
      Render.scene.traverse(o => {
        if (!(o.isMesh && o.material && o.material.emissive && o.material.vertexColors && o.material.envMap)) return;   // (pogoj testa)
        all++;
        // odpadli del: mreža v skupini v skupini v sceni, z lastno kopijo umazanega materiala karoserije (js/render.js, pieceMat)
        const kos = !!(o.parent && o.parent.parent && o.parent.parent.parent === Render.scene && o.parent.children.length === 1 && o.material.userData && o.material.userData.dirt);
        if (kos) kosi++;
        if (o.material.emissive.r > 0) {
          if (kos) kosiLit++;
          const chain = []; for (let p = o.parent, i = 0; p && i < 6; p = p.parent, i++) chain.push((p.type || '?') + ':' + p.children.length);
          const wp = new THREE.Vector3(); o.getWorldPosition(wp);
          lit.push({ e: +o.material.emissive.r.toFixed(4), kos, verts: o.geometry && o.geometry.attributes.position ? o.geometry.attributes.position.count : -1, mud: Object.keys(o.material.userData || {}).join(','), chain: chain.join(' < '), pos: [wp.x, wp.y, wp.z].map(x => +x.toFixed(1)) });
        }
      });
      const g = window.__game, race = (R) => R && typeof R === 'object' ? { time: R.time != null ? +(+R.time).toFixed(2) : null, debrisId: R.debrisId || 0, cars: R.cars ? R.cars.length : -1 } : null;
      return { tag, all, lit: lit.length, kosi, kosiLit, tod: Render.atmos && Render.atmos.tod, demo: race(g.demo), race: race(g.race), first: lit.filter(l => l.kos).slice(0, 2) };
    }, tag);
    const st = [];
    const mark = async (tag) => { const d = await diag(tag); d.ms = Date.now() - t00; st.push(d); return d; };

    if (ODTRGAJ) {
      out.odtrgano = await page.evaluate(() => {
        const C = typeof Core !== 'undefined' ? Core : window.Core, d = window.__game.demo, r = [];
        for (const c of d.cars.slice(-3)) { const T = C.partsOf(c.m), name = ['bumperR', 'bumperF', 'hood'].find(n => T[n] && !c.lost[n]); if (name) { C.detachPart(c, name); r.push(c.m.id + ':' + name); } }
        return r;
      });
      await page.waitForFunction(() => window.__game.demo.debrisId >= 1, null, { timeout: 15000 });
    }
    await act('to-track'); await page.waitForTimeout(300);
    await mark('s0 dan');
    await pick('season', 'autumn'); await page.waitForTimeout(300);
    await pick('season', 'winter'); await page.waitForTimeout(300);
    await pick('tod', 'night'); await page.waitForTimeout(300);
    await mark('s3 noč');
    await pick('weather', 'rain');
    await startTrack(page, 'rbring');
    await page.evaluate(() => { const g = window.__game; g.pause(); g.sim(4, true); g.resume(); });
    await page.waitForTimeout(600);
    await mark('s4 dirka noč');
    await act('to-title'); await page.waitForTimeout(300);
    await mark('s4b naslov noč');
    await act('to-track'); await page.waitForTimeout(200);
    await pick('weather', 'dry'); await pick('tod', 'dusk'); await page.waitForTimeout(200);
    await mark('s5 večer');
    await pick('season', 'summer'); await pick('tod', 'day'); await page.waitForTimeout(300);
    const s6 = await mark('s6 dan');
    out.ok = s6.lit === 0; out.errors = errors.length;
    // po korakih: vse mreže po pogoju testa, koliko jih sveti, odpadli deli in koliko jih sveti, deli predstavitvene dirke in dirke
    out.st = st.map(d => ({ tag: d.tag, all: d.all, lit: d.lit, kosi: d.kosi, kosiLit: d.kosiLit, demo: d.demo && [d.demo.time, d.demo.debrisId], race: d.race && [d.race.time, d.race.debrisId] }));
    if (!out.ok) { out.first = s6.first; await page.waitForTimeout(1500); const l = await diag('s6 + 1,5 s'); out.later = { lit: l.lit, kosiLit: l.kosiLit, demo: l.demo && [l.demo.time, l.demo.debrisId] }; }
  }
} catch (e) { out.err = String(e && e.stack || e).slice(0, 600); }
finally { await browser.close(); await srv.close(); }
console.log(JSON.stringify(out));
process.exit(out.err ? 2 : out.ok ? 0 : 1);
