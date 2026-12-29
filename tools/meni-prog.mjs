#!/usr/bin/env node
// Zatikanje menijev (docs/meni-prog.md): katere proge meni zgradi (Core.Track) in kako dolgo je glavna nit zaprta ob
// zagonu, ob prvem in drugem odprtju izbire prog, hitrega seznama, kariere, pokalov, NEUPORABNO in garaže. Naprava Pixel 7 ležeče.
//   node tools/meni-prog.mjs [--meni=novi|stari] [--cpu=1] [--koren=<mapa druge kopije igre>] [--izhod=pot.json] [--profil=<korak>]
// Na korak: zgrajenih prog (in od kod), najdaljše opravilo glavne niti (PerformanceObserver longtask), vsota opravil nad 50 ms, kopica po GC (z vsebino tipiziranih tabel).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const KOREN = path.resolve(arg('koren', path.join(path.dirname(new URL(import.meta.url).pathname), '..')));
const { serve, launch, openGame } = await import(pathToFileURL(path.join(KOREN, 'tests/browser/lib.mjs')).href);
const { devices } = createRequire(import.meta.url)('playwright');
const { defaultBrowserType, ...NAPRAVA } = devices['Pixel 7 landscape'];
const NOVI = arg('meni', 'novi') === 'novi', CPU = +arg('cpu', 1), PROFIL = arg('profil', '');

const srv = await serve(), browser = await launch(), vrste = [];
try {
  // (Core.Track ovit že ob nalaganju js/core.js: tudi gradnja ob zagonu je šteta; longtask od začetka strani)
  const init = () => { const Z = window.__mp = { t: [], dolga: [] }; new PerformanceObserver(l => { for (const e of l.getEntries()) Z.dolga.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); };
  const oviti = `\n;(() => { const T0 = Core.Track, Z = window.__mp; Core.Track = class Track extends T0 { constructor(...a) { const t = performance.now(); super(...a); Z.t.push([this.def.id, performance.now() - t, String(new Error().stack).split('\\n').slice(2, 6).map(s => (s.match(/at (\\S+) .*\\/([^/?]+)(?:\\?[^:]*)?:(\\d+):/) || []).slice(1).join(' ')).join(' < ')]); } }; })();\n`;
  const brskalnik = { newContext: async (o) => { const c = await browser.newContext({ ...o, ...NAPRAVA, serviceWorkers: 'block' }); await c.route(/\/js\/core\.js/, async (r) => { const f = await r.fetch(); await r.fulfill({ response: f, body: (await f.text()) + oviti }); }); return c; } };
  const { ctx, page, errors } = await openGame(brskalnik, srv.base + '/index.html', { intro: 2, quali: 0, sound: 0 }, NAPRAVA.viewport, { menu: NOVI, touch: true, init });
  const cdp = await ctx.newCDPSession(page);
  if (NOVI) await page.waitForFunction(() => window.Menu && Menu.ready, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  let od = 0, nT = 0;
  const kopica = async () => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return Math.round((h.usedSize + (h.backingStorageSize || 0)) / 1048576); };
  const povzemi = async (ime) => {
    const z = await page.evaluate(([od, nT]) => ({ t: __mp.t.slice(nT), d: __mp.dolga.filter(x => x[0] >= od), zdaj: performance.now(), n: __mp.t.length }), [od, nT]); od = z.zdaj; nT = z.n;
    const iz = {}; for (const t of z.t) iz[t[2]] = (iz[t[2]] || 0) + 1;
    const mb = await kopica(), v = { korak: ime, prog: z.t.length, gradnja: Math.round(z.t.reduce((a, x) => a + x[1], 0)), najdaljse: Math.round(Math.max(0, ...z.d.map(x => x[1]))), nad50: Math.round(z.d.reduce((a, x) => a + x[1], 0)), kopicaMB: mb, od: iz };
    vrste.push(v); console.log(`${ime.padEnd(30)} prog ${String(v.prog).padStart(3)} (${String(v.gradnja).padStart(5)} ms)  najdaljše ${String(v.najdaljse).padStart(6)} ms  nad 50 ms skupaj ${String(v.nad50).padStart(6)} ms  kopica ${mb} MB`); for (const k in iz) console.log('      ' + iz[k] + '× ' + k);
    od = await page.evaluate(() => performance.now());
  };
  // (iz časovnika strani: opravila, ki jih požene CDP, PerformanceObserver ne šteje)
  const vZanki = (fn, a) => page.evaluate(([f, a]) => new Promise(r => setTimeout(() => { let o; try { o = (0, eval)('(' + f + ')')(a); } finally { r(o); } }, 0)), [String(fn), a]);
  // klik gumba (tudi v senčnem korenu menija) in miren čas po njem
  const klik = (sel) => vZanki((sel) => { const h = document.getElementById('menu-host'), R = [h && h.shadowRoot, document].filter(Boolean); for (const r of R) for (const e of r.querySelectorAll(sel)) if (e.getClientRects().length) { e.click(); return true; } return false; }, sel);
  const korak = async (ime, fn, po = 1500) => {
    const pr = PROFIL && ime.startsWith(PROFIL); if (pr) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
    const ok = await fn(); await page.waitForTimeout(po);
    if (pr) { const P = (await cdp.send('Profiler.stop')).profile, S = new Map(), nd = new Map(P.nodes.map(n => [n.id, n])); for (const n of P.nodes) for (const c of n.children || []) nd.get(c).par = n;
      P.samples.forEach((s, i) => { const v = new Set(); for (let q = nd.get(s); q; q = q.par) { const k = q.callFrame.functionName + ' ' + q.callFrame.url.split('/').pop().split('?')[0] + ':' + (q.callFrame.lineNumber + 1); if (!v.has(k)) { v.add(k); S.set(k, (S.get(k) || 0) + P.timeDeltas[i] / 1000); } } });
      console.log([...S].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => '        ' + Math.round(v) + ' ' + k).join('\n')); }
    await povzemi(ime + (ok === false ? ' (ni gumba)' : ''));
  };
  await povzemi('zagon');
  if (NOVI) {
    const naslov = () => vZanki(() => { __game.onAction('to-title'); });
    await korak('izbira prog 1.', () => klik('[data-act="single"]'));
    await korak('hitri seznam 1.', () => klik('[data-act="izbor"]'));
    await page.goBack().catch(() => {}); await page.waitForTimeout(600); await povzemi('  (nazaj)');
    await korak('naslednja proga', () => page.keyboard.press('ArrowRight'));
    await korak('naslov', naslov);
    await korak('izbira prog 2.', () => klik('[data-act="single"]'));
    await korak('naslov', naslov);
    await korak('kariera', () => klik('[data-act="career"]'));
    await korak('naslov', naslov);
    await korak('NEUPORABNO', () => klik('[data-act="nu"]'));
    await korak('NEUPORABNO: pokali', () => klik('[data-act="game:to-champ-nu"]'));
  } else {
    await korak('izbira prog 1.', () => vZanki(() => { __game.onAction('to-track'); }));
    await korak('naslov', () => vZanki(() => { __game.onAction('to-title'); }));
    await korak('izbira prog 2.', () => vZanki(() => { __game.onAction('to-track'); }));
    await korak('klik proge', () => klik('.track-card:nth-of-type(3)'));
  }
  await korak('pokali (prvenstvo)', () => vZanki(() => { __game.onAction('to-champ'); }));
  await korak('garaža (avti)', () => vZanki(() => { __game.onAction('to-car'); }));
  if (errors.length) console.log('NAPAKE: ' + errors.slice(0, 5).join(' | '));
  await ctx.close();
} finally { await browser.close(); await srv.close(); }
const iz = arg('izhod', ''); if (iz) fs.writeFileSync(iz, JSON.stringify(vrste, null, 1));
