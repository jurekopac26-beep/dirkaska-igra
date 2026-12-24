// Svetovi, ki se naložijo šele ob potrebi (I17, korak 5, docs/hitro-nalaganje.md; tools/svet-odvisnosti.mjs): index.html ima lene
// povezave (<link rel="x-lazy-script" data-lazy="svet-<ime>" data-svet="<teme>" href>, ključi za js/leno.js) natanko za datoteke, ki jih orodje izračuna iz kode svetov; lena je samo
// datoteka, ki jo rabijo samo prave proge (zamrznjene, testne in proge na odločanju ostanejo ob zagonu, CLAUDE.md »Testne proge«); lena
// datoteka rabi samo datoteke ob zagonu in lene pred seboj za iste teme in ne prehiti ovijanja kljuk (vrstni red strani); vsaka lena datoteka spada vsaj k eni pravi progi.
//   node tests/svet-odvisnosti.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./lib/core.js');

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
(async () => {
  const T = await import(path.join(ROOT, 'tools/svet-odvisnosti.mjs'));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const M = T.manifest(html), tr = T.tracks();
  ok(!M.problems.length, 'odvisnosti lenih datotek: ' + M.problems.join('; '));
  ok(T.rewrite(html) === html, 'index.html: lene povezave niso, kot jih izračuna orodje (node tools/svet-odvisnosti.mjs --write)');
  ok(M.lazy.length > 0, 'nobena datoteka sveta ni lena');
  // povezave v index.html: vsaka lena ima svoje teme, nobena ni hkrati <script src>
  for (const f of M.lazy) {
    ok(!html.includes(`<script src="${f}"`), f + ': lena, a v index.html še <script src>');
    ok(M.themes[f] && M.themes[f].length, f + ': lena brez proge');
    ok(html.includes(`data-lazy="${T.lazyKey(f)}" data-svet=`), f + ': lena brez ključa ' + T.lazyKey(f) + ' (js/leno.js)');
  }
  // zamrznjene proge: vse njihove datoteke ob zagonu
  const A = T.analyse(html);
  for (const [id, t] of Object.entries(tr)) if (t.frozen) {
    const f = A.themes[t.theme]; if (!f) continue;
    for (const x of A.closure(f)) ok(!M.lazy.includes(x), id + ' (zamrznjena): ' + x + ' je lena');
  }
  // prave proge: njihove lene datoteke v vrstnem redu index.html, s temo proge v data-svet
  for (const [id, t] of Object.entries(M.tracks)) for (const f of t.lazy) ok(M.themes[f].includes(t.theme), id + ': ' + f + ' brez teme ' + t.theme);
  // vrstni red: kljuke, ki jih datoteke ob nalaganju ovijejo, tečejo v vrstnem redu strani (lene, kot so zapisane v index.html, ne kot jih
  // izračuna orodje); in preverba, da napako sploh najde: Izoard, kot je bil v #758 (world-izoard.js lena, world-izoard-dan.js ob zagonu)
  const links = {}; for (const m of html.matchAll(/<link rel="x-lazy-script" data-lazy="svet-[^"]*" data-svet="([^"]*)" href="([^"?]+)[^"]*">/g)) links[m[2]] = m[1].split(' ');
  ok(Object.keys(links).length === M.lazy.length, 'index.html: ' + Object.keys(links).length + ' lenih povezav svetov, orodje jih izračuna ' + M.lazy.length);
  const say = (l) => [...new Set(l.map(x => x.a + ' bi stekla za ' + x.b + ' (' + x.prop + ')'))].join('; ');
  const bad = T.orderFaults(html, links); ok(!bad.length, 'vrstni red nalaganja: ' + say(bad));
  const iz = T.orderFaults(html, Object.assign({}, links, { 'js/world-izoard.js': ['izoard'] }));
  ok(iz.some(x => x.a === 'js/world-izoard.js' && x.b === 'js/world-izoard-dan.js'), 'vrstni red: lene js/world-izoard.js pred js/world-izoard-dan.js ne najde');
  ok(T.hookTrace(html).size > 50, 'vrstni red: sled nalaganja je prazna');
  // World.need in World.needAll v js/world.js; World.build vrže napako, ko svet ni naložen
  const w = fs.readFileSync(path.join(ROOT, 'js/world.js'), 'utf8');
  ok(/return \{ build, need, needAll,/.test(w), 'js/world.js: World.need, World.needAll');
  ok(/if \(lazyTags\(THEME\)\.length\) throw/.test(w), 'js/world.js: World.build brez naloženega sveta ne gradi splošnega sveta');
  console.log(fails ? `svet-odvisnosti: ${fails} FAIL` : `svet-odvisnosti: OK (${M.lazy.length} lenih, ${Object.keys(M.tracks).length} pravih prog)`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e && e.stack || e)); process.exit(1); });
