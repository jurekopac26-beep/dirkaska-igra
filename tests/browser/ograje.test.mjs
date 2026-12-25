// Snov ograj (Trki C1, #1627): js/data/ograje.js je ustvarjena datoteka (node tools/trki/barkind.mjs --zapisi) in mora povedati isto kot svet
// proge, world.barKind(vzorec, stran): kar je na črti ograje narisano, to dobi fizika (Track.ogl / ogr). Tu v igri na nekaj progah primerjamo
// vsak vzorec obeh strani; svet brez barKind nima vnosa in je ves beton, kot doslej. Vse proge naenkrat: node tools/trki/barkind.mjs --preveri.
//   node tests/browser/ograje.test.mjs            PROGE=spa,killar node tests/browser/ograje.test.mjs
//   OGRAJE_PROGE=<id,id>: te proge poleg stalnega vzorca (tests/run.js jih vzame iz spremenjenih datotek js/tracks/<id>.js in js/world-<id>*.js)
//   OGRAJE_TRI=1 + OGRAJE_DEL=1..3: vsaka tretja proga (ograje-2, ograje-3; tests/run.js razdeli, kadar je prog nad 20: 68 prog svežnja #2309
//   je 24. 12. 2026 preseglo 30 min, ~40 s na progo)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const TRI = process.env.OGRAJE_TRI === '1', DEL = +process.env.OGRAJE_DEL || 1;
if (DEL > 1 && !TRI) { console.log('OK: proge niso razdeljene (OGRAJE_TRI): vse primerja ograje.test.mjs'); process.exit(0); }
const T = checker('snov ograj: datoteka = svet proge');
const srv = await serve();
const browser = await launch();
// stalni vzorec: jeklo, beton in gume (spa), les (killar), kamen z vrzelmi (hiva), svet brez barKind (tatev); bal po izbrisu proge v Harjuju (24. 12. 2026) nima nobena proga; PROGE: samo proge spremembe
const STALNE = ['spa', 'killar', 'hiva', 'tatev'];
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', detail: 'low', shadows: 0, camera: 'chase' }, { width: 480, height: 270 });
  const prosto = await page.evaluate(() => Core.TRACKS.filter(d => !d.test && !d.pending).map(d => d.id));
  const zeli = (process.env.PROGE || '').split(',').map(s => s.trim()).filter(id => prosto.includes(id));
  const dod = (process.env.OGRAJE_PROGE || '').split(',').map(s => s.trim()).filter(id => prosto.includes(id));
  const stalne = STALNE.filter(id => prosto.includes(id)), ostale = [...new Set(dod)].filter(id => !stalne.includes(id));
  // (stalni vzorec v prvem delu; deli skupaj so natanko vse proge)
  const ids = zeli.length ? zeli : TRI ? [...(DEL === 1 ? stalne : []), ...ostale.filter((id, i) => i % 3 === DEL - 1)] : [...stalne, ...ostale];
  T.check('proge za primerjavo (nezamrznjene)', ids.length >= 1, ids.join(', '));
  let zVnosom = 0;
  for (const id of ids) {
    await startTrack(page, id);
    const r = await page.evaluate(() => { const W = Render.world, t = window.__game.race.track, vnos = !!(OGRAJE_DATA.proge && Object.prototype.hasOwnProperty.call(OGRAJE_DATA.proge, t.def.id));
      if (!W.barKind) return { bar: false, vnos, ogl: !!t.ogl };
      if (!t.ogl || !t.ogr) return { bar: true, vnos, ogl: false, N: t.N, n: vnos ? OGRAJE_DATA.proge[t.def.id].n : -1 };
      let razl = 0, prvi = ''; const k = {};
      for (let i = 0; i < t.N; i++) for (const s of [-1, 1]) { const w = W.barKind(i, s), d = (s > 0 ? t.ogr : t.ogl)[i]; k[w] = (k[w] || 0) + 1;
        if (w !== d) { razl++; if (!prvi) prvi = `vzorec ${i} stran ${s}: svet ${w}, datoteka ${d}`; } }
      return { bar: true, vnos, ogl: true, N: t.N, razl, prvi, k }; });
    if (!r.bar) T.check(`${id}: svet brez barKind, brez vnosa, vsa ograja beton`, !r.vnos && !r.ogl, JSON.stringify(r));
    else { zVnosom++;
      T.check(`${id}: vnos v js/data/ograje.js, izmerjen pri številu vzorcev proge`, r.vnos && r.ogl, r.ogl ? `N ${r.N}` : `Track.N ${r.N}, vnos n ${r.n}: node tools/trki/barkind.mjs --zapisi ${id}`);
      if (r.ogl) T.check(`${id}: vsak vzorec obeh strani kot world.barKind`, r.razl === 0, r.razl ? `${r.razl} razlik, ${r.prvi}: node tools/trki/barkind.mjs --zapisi ${id}` : JSON.stringify(r.k)); }
  }
  if (!zeli.length && DEL === 1) T.check('v stalnem vzorcu so proge s podatkom', zVnosom >= 3, `${zVnosom}`);
  T.check('brez napak v konzoli', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
