// Kasnejše nalaganje podatkov prog (js/nalozi-podatke.js, docs/nalaganje-telefon.md): podatki okolice prog z lastno datoteko (js/data/<tema>.js)
// se ob zagonu igre ne naložijo, ampak šele ob izbiri proge; ob zagonu na taki progi pred prvo gradnjo sveta. Telefonski profil (844 × 390, dotik).
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack, checker, ROOT } from './lib.mjs';

const T = checker('Kasnejše nalaganje podatkov prog');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
// podatki v data-tema (js/nalozi-podatke.js) ali v data-svet (World.need, I17 #758, tools/svet-odvisnosti.mjs)
const tema = [...html.matchAll(/<link rel="x-lazy-script" data-tema="([a-z0-9]+)" href="(js\/data\/[a-z0-9]+\.js)">/g)].map(m => ({ tema: m[1], href: m[2] }));
const svet = [...html.matchAll(/<link rel="x-lazy-script" data-lazy="svet-podatki-([a-z0-9]+)" data-svet="[a-z0-9 ]+" href="(js\/data\/[a-z0-9]+\.js)">/g)].map(m => ({ tema: m[1], href: m[2] }));
const lazy = tema.concat(svet);
const eager = [...html.matchAll(/<script src="(js\/data\/[a-z0-9]+\.js)"/g)].map(m => m[1]);
// 1. index.html: vsaka kasnejša povezava kaže na obstoječo datoteko svoje teme; podatki prog niso več med skriptami ob zagonu (ostaneta deli, voznja)
T.check('index.html: 13 prog s kasnejšimi podatki, datoteke obstajajo, ime datoteke = tema', lazy.length === 13 && lazy.every(l => l.href === `js/data/${l.tema}.js` && fs.existsSync(path.join(ROOT, l.href))), JSON.stringify(lazy.map(l => l.tema)));
T.check('index.html: nobena od njih ni tudi <script> ob zagonu', !eager.some(h => lazy.some(l => l.href === h)), eager.join(', '));
// orodje za menijske makete (maketa-menija/orodja/dio2.mjs): pred gradnjo sveta naloži podatke proge, sicer svet z lenimi podatki pade (»IS_DATA is not defined«)
{ const dio = fs.readFileSync(path.join(ROOT, 'maketa-menija/orodja/dio2.mjs'), 'utf8'), a = dio.indexOf('NaloziPodatke.nalozi(id)'), b = dio.indexOf('DIO.shot3');
  T.check('dio2.mjs: podatke proge (NaloziPodatke.nalozi) naloži pred posnetkom (DIO.shot3)', a > 0 && b > a && /await page\.evaluate\(async/.test(dio), JSON.stringify({ a, b })); }

const srv = await serve(), browser = await launch(), phone = { width: 844, height: 390 }, opts = { touch: true, context: { isMobile: true } };
const DATA = { eljem: 'EJ_DATA', hiva: 'HV_DATA', livorno: 'LV_DATA', hakone: 'HK_DATA' };
const has = (page) => page.evaluate((D) => Object.fromEntries(Object.entries(D).map(([k, v]) => [k, typeof window[v] !== 'undefined'])), DATA);
const scripts = (page) => page.evaluate(() => [...document.scripts].map(s => s.getAttribute('src') || '').filter(s => /js\/data\//.test(s)).map(s => s.split('?')[0]));
try {
  // 2. zagon na Jezeru: podatkov 13 prog ni; izbira proge Hiva jih naloži (samo njene) in dirka se začne
  { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'jezero', quality: 'normal', detail: 'med', shadows: 1, camera: 'chase' }, phone, { ...opts, lazy: true });
    await page.waitForFunction(() => window.__game && window.__game.screen, null, { timeout: 180000 });
    const h0 = await has(page), s0 = await scripts(page), teme = await page.evaluate(() => NaloziPodatke.teme().length);
    T.check('zagon na Jezeru: podatki prog niso naloženi (Hiva, El Jem, Livorno, Hakone), nobena js/data/<tema>.js med skriptami', !Object.values(h0).some(Boolean) && !s0.some(s => lazy.some(l => l.href === s)) && teme === tema.length, JSON.stringify({ h0, s0, teme }));
    await startTrack(page, 'hiva');
    const h1 = await has(page), s1 = await scripts(page), ok = await page.evaluate(() => { const g = window.__game; return !!(g.race && g.race.track.def.id === 'hiva' && Render.world && Render.world.root); });
    T.check('izbira Hive: njeni podatki naloženi, drugi ne, svet zgrajen, dirka teče', ok && h1.hiva && !h1.eljem && !h1.livorno && !h1.hakone && s1.filter(s => s === 'js/data/hiva.js').length === 1, JSON.stringify({ h1, s1, ok }));
    await startTrack(page, 'jezero'); await startTrack(page, 'hiva');
    T.check('Hiva drugič: datoteka ni naložena znova', (await scripts(page)).filter(s => s === 'js/data/hiva.js').length === 1);
    T.check('brez napak na strani', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close(); }
  // 3. zagon na progi s svojimi podatki (El Jem v nastavitvah): podatki naloženi pred prvo gradnjo sveta, igra se zažene
  { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'eljem', quality: 'normal', detail: 'med', shadows: 1, camera: 'chase' }, phone, { ...opts, lazy: true });
    await page.waitForFunction(() => window.__game && window.__game.screen, null, { timeout: 180000 });
    const h = await has(page), w = await page.evaluate(() => !!(Render.world && Render.world.root) && document.getElementById('ld-msg').textContent);
    T.check('zagon na El Jemu: podatki El Jema naloženi, svet zgrajen, drugi ne', h.eljem && !h.hiva && !h.livorno && !!w, JSON.stringify({ h, w }));
    T.check('brez napak na strani (El Jem)', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close(); }
} finally { await browser.close().catch(() => {}); await srv.close(); }
T.done();
