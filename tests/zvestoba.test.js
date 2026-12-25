// Zvestoba prog resničnosti (tools/zvestoba.mjs, docs/realizem-zvestoba.md): ocena 0-100, kako se predmeti in robovi v pasu 60 m ob cesti
// (ceste, stavbe, gozd, voda, ograje) ujemajo z OpenStreetMap. Test ne prenaša OSM: strogo preveri samo računanje ocene na izmišljenih
// podatkih, za proge pa prebere zapisane ocene (docs/realizem-zvestoba.json) in pod pragom ali brez ocene samo OPOZORI (nikoli rdeč).
// Ocene osveži: node tools/zvestoba.mjs --zapisi (potrebuje api.openstreetmap.org).
//   node tests/zvestoba.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

let bad = 0, n = 0, warn = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const opozori = (name, detail) => { warn++; console.log(`WARN ${name}${detail ? ' — ' + detail : ''}`); };

(async () => {
  const Z = await import(path.join(ROOT, 'tools', 'zvestoba.mjs'));
  // računanje ocene
  const S = a => new Set(a);
  check('obe prazni = ni podatka', Z.f1(S([]), S([])) === null);
  check('enaki množici = 100', Z.f1(S([6, 7, 13]), S([6, 7, 13])).f === 1);
  check('samo igra, OSM prazen = 0', Z.f1(S([6]), S([])).f === 0);
  check('samo OSM, igra prazna = 0', Z.f1(S([]), S([6])).f === 0);
  check('sosednja celica šteje (strpnost 10 m / 20 m)', Z.f1(S([6 * 5 + 4]), S([6 * 6 + 5])).f === 1);
  check('druga stran ceste ne šteje', Z.f1(S([6 * 5 + 2]), S([6 * 5 + 3])).f === 0);
  check('dve celici stran ne šteje', Z.f1(S([6 * 5 + 4]), S([6 * 7 + 4])).f === 0);
  const r = Z.f1(S([0, 60, 120, 180]), S([0, 60]));
  check('natančnost in priklic', Math.abs(r.p - 0.5) < 1e-9 && r.r === 1 && Math.abs(r.f - 2 / 3) < 1e-9, JSON.stringify(r));
  check('skupna = povprečje vrst s podatkom', Z.skupna({ ceste: 80, stavbe: 40, gozd: null, voda: null, ograje: 60 }) === 60 && Z.skupna({}) === null);
  check('legenda lc: drevje, brez ruševja', JSON.stringify(Z.lcGozd('// lc: 0 grass, 1 beech forest, 2 dwarf pine, 3 rock, 4 spruce woods\n')) === '[1,4]');
  check('legenda lc: brez legende = null', Z.lcGozd('// no land cover here\n') === null);
  check('legenda lc: seznam »forest / scrub / settlement« = razredi od 1', JSON.stringify(Z.lcGozd('// data: land cover (OSM: forest / scrub /\n  // settlement, 16 m cells)\n')) === '[1]');
  check('legenda lc: omembe »(lc N)« v kodi sveta', JSON.stringify(Z.lcGozdOpis('  // grass (lc 0), the forest floor (lc 1), the scrub (lc 2)\n')) === '[1]');
  // zapisane ocene prog
  const jf = path.join(ROOT, 'docs', 'realizem-zvestoba.json');
  check('docs/realizem-zvestoba.json obstaja', fs.existsSync(jf));
  if (fs.existsSync(jf)) {
    const J = JSON.parse(fs.readFileSync(jf, 'utf8')).proge, C = loadCore();
    for (const d of C.TRACKS.filter(t => !t.test && !t.pending)) {
      const z = J[d.id];
      if (!z) opozori(d.id, 'ni ocene zvestobe (node tools/zvestoba.mjs ' + d.id + ' --zapisi)');
      else if (z.ni) continue;
      else if (z.skupaj == null || z.skupaj < Z.PRAG) opozori(d.id, `zvestoba ${z.skupaj} < ${Z.PRAG}${Z.negotova(z) ? ', lega negotova' : ''} (${Z.VRSTE.map(k => k + ' ' + (z.ocene[k] ?? 'n/a')).join(', ')})`);
    }
  }
  console.log(`\n${n - bad}/${n} OK, ${warn} opozoril (opozorila niso napaka)`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
