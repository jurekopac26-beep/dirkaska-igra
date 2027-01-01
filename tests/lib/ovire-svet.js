// The solid things beside the road that the world draws (js/data/ovire.js: trunks and posts, on Ghoufi vehicles, concrete blocks and boulders
// too) against the drawn world itself: the shared body of tests/ovire-svet-<track>.test.js, one track in each. tools/trki/ovire.js makes the
// file, and it goes stale when the track's world changes (one more row of bushes plants every later tree elsewhere): with the crashes on
// "Realistična" a car then stops at a trunk nobody sees and drives through one that is drawn. So the part builds its track once at each of the
// six steps of graphics, measures it with the tool and compares the two lists, place and radius, to 1 cm (rounding).
// Red? Never by hand: node tools/trki/ovire.js <track> --zapisi
//   node tests/ovire-svet-tapini.test.js 2 1r      (only these steps of graphics: a quick look, a sixth of the time each)
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource } = require('./core.js');
const { meri, STOPNJE, PROGE } = require('../../tools/trki/ovire.js');

module.exports = function run(id) {
  let bad = 0, n = 0;
  const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); };
  const { C, V } = new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, V: OVIRE_DATA };')({ exports: {} }, {}, require);
  const samo = process.argv.slice(2), red = l => l.slice().sort().join(' ');

  // every track with an entry is measured by a part of its own, and none of them is frozen (their world and their physics stay)
  const deli = fs.readdirSync(path.join(__dirname, '..')).map(f => (/^ovire-svet-(\w+)\.test\.js$/.exec(f) || [])[1]).filter(Boolean);
  const def = t => C.TRACKS.find(d => d.id === t) || { pending: true };
  check('every track of js/data/ovire.js is on the list of the tool and has a part of this test, none is frozen',
    red(Object.keys(V.proge)) === red(PROGE) && red(deli) === red(PROGE) && PROGE.includes(id) && !PROGE.some(t => def(t).test || def(t).pending),
    `file: ${red(Object.keys(V.proge))}; tool: ${red(PROGE)}; parts: ${red(deli)}`);

  const P = V.proge[id] || { n: 0, o: [] }, kje = l => l.slice(0, 3).map(e => `(${(e[0] / 100).toFixed(1)}, ${(e[1] / 100).toFixed(1)})`).join(' ');
  for (const [k, gostota, stopnja] of STOPNJE) {
    if (samo.length && !samo.includes(k)) continue;
    const m = meri(C, id, gostota, stopnja), svet = m.L.map(e => [e.x, e.z, e.r].map(a => a * 100)), zapis = P.o.concat(P.d && P.d[k] || []);
    const ista = (a, b) => a.every((c, i) => Math.abs(c - b[i]) < 1.01), brez = (A, B) => A.filter(a => !B.some(b => ista(a, b)));
    const manjka = brez(svet, zapis), odvec = brez(zapis, svet);
    check(`${id}, graphics ${k}: the solid things are those the world draws`, m.n === P.n && zapis.length === svet.length && !manjka.length && !odvec.length,
      `${svet.length} drawn, ${zapis.length} in the file` + (m.n === P.n ? '' : `, samples ${m.n} and ${P.n}`) + (manjka.length ? `, ${manjka.length} drawn and not solid at ${kje(manjka)}` : '')
      + (odvec.length ? `, ${odvec.length} solid and not drawn at ${kje(odvec)}` : ''));
  }
  if (bad) console.log(`\nThe world of ${id} changed after js/data/ovire.js was made: node tools/trki/ovire.js ${id} --zapisi`);
  console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
  process.exit(bad ? 1 : 0);
};
