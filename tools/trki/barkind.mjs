// world.barKind(i, side) of the named tracks: how many samples of each kind per side (-1 none, 0 steel rail, 1 concrete or stone wall, 2 tyre wall,
// 3 straw bales, 4 timber fence). The grit dust of a wall strike (js/render.js, collisions 6) is drawn only at kind 1.
//   node tools/trki/barkind.mjs spa,rbring        (no ids: every real track)
// The same answer as data for the physics (Trki C1, #1627): js/data/ograje.js, what stands on each barrier line in runs [from, to, side, kind]
// (samples from..to inclusive, side -1 left / 1 right as world.barKind's, every kind but 1: concrete is what a sample with no run has). Only
// tracks that are not frozen (def.test, def.pending) and whose world has barKind get an entry; Core's Track reads it (Track.ogl / ogr, Track.snov).
//   node tools/trki/barkind.mjs --zapisi           every real track measured, the file written anew
//   node tools/trki/barkind.mjs spa --zapisi       only these tracks' entries measured and replaced, the others kept (after a change of a track's barriers)
//   node tools/trki/barkind.mjs --preveri          the file against the world (spa --preveri: only these): exit 1 on any difference
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { serve, launch, openGame, startTrack, trackIds, REPO } from '../../tests/browser/lib.mjs';
const args = process.argv.slice(2), zapisi = args.includes('--zapisi'), preveri = args.includes('--preveri'), named = args.find(a => !a.startsWith('--'));
const FILE = path.join(REPO, 'js', 'data', 'ograje.js');
const beri = () => { const s = {}; vm.runInNewContext(fs.readFileSync(FILE, 'utf8') + '\nthis.D = OGRAJE_DATA;', s); return s.D; };
// the file's text: the kinds' names and whose response each takes, then one line a track (ids sorted: a track's change is one line's change)
const besedilo = (proge) => `/* Trki C (#1627, načrt 23. 12. 2026): snov ograj po progah. USTVARJENA DATOTEKA: node tools/trki/barkind.mjs --zapisi (ne popravljaj je na roke;
   po spremembi ograj ene proge: node tools/trki/barkind.mjs <id> --zapisi; primerjava s svetom: --preveri in tests/browser/ograje.test.mjs).
   Vir je odgovor sveta proge, world.barKind(vzorec, stran): kar je na črti ograje narisano, to dobi fizika (Core Track.ogl / ogr, Track.snov).
   snovi: imena števil 0..4 (world.barKind). kot: čigav odziv snov dobi, dokler nima svojih številk: bale kot gume, les kot jeklo. To je OCENA brez
     vira (odprta odločitev 4 na #1627; številke po snovi in njihovi viri: js/trki/snovi.js, seja c2).
   privzeto: snov vzorca brez odseka, proge brez vnosa (tudi vsake zamrznjene) in mesta, kjer na črti ne stoji nič (-1): beton, edina snov doslej.
   proge: <id>: { n: število vzorcev proge ob meritvi (Track.N; drugačen N = vnos ne velja, proga je vsa privzeta), o: odseki [od, do, stran, snov] },
     vzorci od..do vključno, stran -1 levo / 1 desno (kot world.barKind; desno je q.d > 0, Track.br), snov -1 nič, 0 jeklo, 2 gume, 3 bale, 4 les.
   Samo podatki: odziva po snovi še ni (seja c2, samo v načinu trkov »Realistična«); vožnja brez dotika se ne spreminja (tests/brez-dotika.test.js). */
var OGRAJE_DATA = {
  snovi: ['jeklo', 'beton', 'gume', 'bale', 'les'],
  kot: [0, 1, 2, 2, 0],   // OCENA: bale (3) kot gume (2), les (4) kot jeklo (0)
  privzeto: 1,
  proge: {
${Object.keys(proge).sort().map(id => `    ${/^[a-z_$][a-z0-9_$]*$/i.test(id) ? id : JSON.stringify(id)}: { n: ${proge[id].n}, o: ${JSON.stringify(proge[id].o)} }`).join(',\n')}
  }
};
`;
const srv = await serve(), browser = await launch();
let bad = 0;
const stari = zapisi || preveri ? (beri().proge || {}) : {}, novi = {};
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2 });
  const vse = await trackIds(page), zamrz = new Set(await page.evaluate(() => Core.TRACKS.filter(d => d.test || d.pending).map(d => d.id)));
  const ids = (named ? named.split(',') : preveri ? vse.filter(id => stari[id]).concat(vse.filter(id => !stari[id])) : vse).filter(id => { if (!(zapisi || preveri) || !zamrz.has(id)) return true; console.log(id.padEnd(16), 'frozen: no entry'); return false; });
  for (const id of ids) {
    await startTrack(page, id);
    const r = await page.evaluate(() => { const W = Render.world, T = window.__game.race.track; if (!W.barKind) return null;
      const out = [{}, {}], o = []; let wrong = 0;
      for (const s of [0, 1]) { let k0 = 1, i0 = 0;
        for (let i = 0; i <= T.N; i++) { const k = i < T.N ? W.barKind(i, s ? 1 : -1) : 1;
          if (i < T.N) { if (![-1, 0, 1, 2, 3, 4].includes(k)) wrong++; out[s][k] = (out[s][k] || 0) + 1; }
          if (k !== k0) { if (k0 !== 1) o.push([i0, i - 1, s ? 1 : -1, k0]); k0 = k; i0 = i; } } }
      return { N: T.N, left: out[0], right: out[1], wrong, o }; });
    if (r && r.wrong) bad++;
    if (!r && !(zapisi || preveri)) bad++;
    console.log(id.padEnd(16), r ? `N ${r.N}  left ${JSON.stringify(r.left)}  right ${JSON.stringify(r.right)}${r.wrong ? '  WRONG VALUES ' + r.wrong : ''}` : 'NO barKind');
    if (r && !r.wrong) novi[id] = { n: r.N, o: r.o };
    if (preveri) { const a = JSON.stringify(stari[id] || null), b = JSON.stringify(novi[id] || null); if (a !== b) { bad++; console.log(id.padEnd(16), 'DIFFERS from js/data/ograje.js: node tools/trki/barkind.mjs ' + id + ' --zapisi'); } }
  }
  if (preveri && !named) for (const id of Object.keys(stari)) if (!ids.includes(id)) { bad++; console.log(id.padEnd(16), 'in js/data/ograje.js, but no real track (frozen or gone)'); }
  if (zapisi && !bad) {
    const proge = named ? Object.assign({}, stari) : {};
    if (named) for (const id of ids) delete proge[id];
    Object.assign(proge, novi);
    fs.writeFileSync(FILE, besedilo(proge));
    console.log(`js/data/ograje.js: ${Object.keys(proge).length} tracks, ${Object.values(proge).reduce((a, p) => a + p.o.length, 0)} runs`);
  } else if (zapisi) console.log('nothing written: wrong values above');
} finally { await browser.close(); srv.close(); }
process.exit(bad ? 1 : 0);
