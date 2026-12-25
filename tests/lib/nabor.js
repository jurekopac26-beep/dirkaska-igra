// Which tests there are and in which suite each runs (tests/run.js): read from the folders, not from a list, so two branches that each add
// a test change no common line (22. 12. 2026). tests/*.test.js go into node, tests/browser/*.test.mjs into browser, in the order of
// their names (by code units, no locale: the same on every machine, so the shares of --shard are too). FLEET: those in the suite fleet
// instead. IZVZETI: those in no suite, each with its reason. Both lists are the tests of before; a new test says it itself, in the
// comment at its top (tests/README.md, »Nov test«), one thing a line:
//   // @run fleet             in the suite fleet
//   // @run 90 s              how long it takes on GitHub (as SECS and NODE_SECS in tests/run.js; without it DEF_SECS)
//   // @run with ^js/foo\.js$  related to the files of this regular expression too (as RELATED in tests/run.js)
//   // @run never: <reason>   in no suite
// No test drops out unseen: a file *.test.* anywhere under tests/ that is not one of the two kinds (another folder, a subfolder, another
// ending) and has no reason, a name in FLEET or IZVZETI with no file, an @run line that is none of these or is not in the comment at the top:
// tests/run.js stops with an error (napake), tests/shards.test.js fails.
'use strict';
const fs = require('fs');
const path = require('path');

const FLEET = [
  'browser/cars-ui.test.mjs',
  'browser/cisterna.test.mjs',
  'browser/deli-barve.test.mjs',
  'browser/fleet-2.test.mjs',
  'browser/fleet-3.test.mjs',
  'browser/fleet.test.mjs',
  'browser/kit.test.mjs',
  'browser/maketa-delov.test.mjs',
  'browser/rezervna-kolesa.test.mjs',
  'browser/zrcalni.test.mjs',
  'cisterna.test.js',
  'deli-2.test.js',
  'deli-3.test.js',
  'deli-4.test.js',
  'deli-5.test.js',
  'deli-6.test.js',
  'deli-barve.test.js',
  'deli-pregled.test.js',
  'deli.test.js',
  'fleet.test.js',
  'kit.test.js',
  'rezervna-kolesa.test.js',
  'videz.test.js',
  'zrcalni.test.js',
];
const PROMET = 'traffic of one region, run by hand (its file\'s header)', PREJ = 'in no suite before 22. 12. 2026 either, no reason written anywhere';
const IZVZETI = {
  'browser/programi-start.test.mjs': PREJ,
  'browser/promet-jev.test.mjs': 'traffic of one region; ' + PREJ,
  'browser/promet-kav.test.mjs': 'traffic of one region; ' + PREJ,
  'browser/realizem3.test.mjs': PREJ,
  'gneca.test.js': 'the time of a physics step, run by hand (docs/gneca-meritve.md, »Lahek test«)',
  'nring.test.js': PREJ + ' (passes)',
  'promet-afr.test.mjs': PROMET,
  'promet-bv.test.mjs': 'traffic of one region; ' + PREJ,
  'promet-jaz.test.mjs': 'traffic of one region; ' + PREJ,
  'promet-kar.test.mjs': PROMET,
  'promet-oce.test.mjs': 'traffic of one region; ' + PREJ,
  'promet-vaz.test.mjs': 'traffic of one region; ' + PREJ,
  'promet-vev.test.mjs': PROMET,
  'promet-zev.test.js': PROMET,
  'rbring.test.js': PREJ + '; stops with a TypeError on main 8c7634f (line 46)',
  'spa.test.js': PREJ + ' (passes)',
  'tapini.test.js': PREJ + ' (passes)',
};

// the @run lines of the comment at the top of a test (vrh), and the numbers of the lines with an @run that does not count (drugje): below the
// top, after code, in a block comment, not written as "// @run"
function oznake(src) {
  const vrh = [], drugje = [];
  let glava = true;
  src.split('\n').forEach((l, i) => {
    if (!/^\s*(\/\/|$)|^#!|^'use strict';/.test(l)) glava = false;
    const m = glava && /^\/\/ @run\b\s*(.*?)\s*$/.exec(l);
    if (m) vrh.push(m[1]);
    else if (/^\s*(\/\/+|\/?\*+)\s*@run\b|[;,{}()[\]]\s*\/[/*]+\s*@run\b/.test(l)) drugje.push(i + 1);
  });
  return { vrh, drugje };
}
// every file *.test.* under the folder, its subfolders too (by code units)
function datoteke(dir, pre = '') {
  return fs.readdirSync(path.join(dir, pre), { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? datoteke(dir, pre + e.name + '/') : /\.test\.[^/]+$/.test(e.name) ? [pre + e.name] : []).sort();
}
// dir: the tests' folder. SUITES, the times and the related files the tests say themselves, IZVZETI with the tests' own, and what is wrong
function nabor(dir = path.join(__dirname, '..'), fleet = FLEET, izvzeti = IZVZETI) {
  const SUITES = { node: [], fleet: [], browser: [] }, secs = {}, related = [], ven = Object.assign({}, izvzeti), napake = [];
  const all = datoteke(dir);
  for (const f of all) {
    const { vrh, drugje } = oznake(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (drugje.length) napake.push(`${f}: @run in line ${drugje.join(', ')} does not count: write it as "// @run …" in the comment at the top of the file`);
    let vFleet = fleet.includes(f);
    for (const o of vrh) {
      let m;
      if (o === 'fleet') vFleet = true;
      else if ((m = /^(\d+) s$/.exec(o)) && +m[1]) secs[f] = +m[1];
      else if ((m = /^never: *(\S.*)$/.exec(o))) ven[f] = m[1];
      else if ((m = /^with (\S+)$/.exec(o))) { try { related.push([new RegExp(m[1]), [f]]); } catch (e) { napake.push(`${f}: ${e.message}`); } }
      else napake.push(`${f}: "@run ${o}" is none of: fleet, <n> s, with <regular expression>, never: <reason>`);
    }
    const mapa = /^[^/]+\.test\.js$/.test(f) ? 'node' : /^browser\/[^/]+\.test\.mjs$/.test(f) ? 'browser' : '', suite = mapa && vFleet ? 'fleet' : mapa;
    if (f in ven) { if (vFleet) napake.push(`${f}: in fleet and in no suite at once`); if (!String(ven[f] || '').trim()) napake.push(`${f}: in no suite without a reason`); }
    else if (suite) SUITES[suite].push(f);
    else napake.push(`${f}: in no suite (node: tests/*.test.js, browser: tests/browser/*.test.mjs) and no reason: move it, or "// @run never: <reason>" at its top`);
  }
  for (const f of [...fleet, ...Object.keys(izvzeti)]) if (!all.includes(f)) napake.push(`${f}: in tests/lib/nabor.js, but there is no such file`);
  return { SUITES, secs, related, izvzeti: ven, napake };
}
module.exports = { nabor };
