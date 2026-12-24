// @run with ^docs/deli/|^js/cars/
/* Zapisi delov avtov: every car's record of its garage parts is in its own file, docs/deli/<id>.md (docs/deli.md keeps only the shared
 * contract). Catches a record lost in a merge and a record without its car:
 *   1. every car of Z_ZAPISOM has docs/deli/<id>.md
 *   2. every docs/deli/<id>.md has its js/cars/<id>.js (or its row in js/cars/promet.js: the traffic's vehicles, or for the old loft bodies STARI its line in js/core.js), and its heading begins with that car's name (its first word)
 *   3. the old bodies with parts (STARA, K110: no file in js/cars/, their mounts in js/deli/stara.js) have their records too, the name
 *      read from js/core.js
 * A new car needs no line here (branches of single cars do not meet in this test): its file is checked by rule 2 as soon as it is there;
 * a new car without a file is only named in the output, since cars come before their records (docs/deli.md: »Nov avto = nova datoteka«).
 * node tests/deli-zapisi.test.js
 */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const CARS = path.join(__dirname, '..', 'js', 'cars'), DELI = path.join(__dirname, '..', 'docs', 'deli');

// the cars that had a record when docs/deli.md was split (22. 12. 2026): their files stay
const Z_ZAPISOM = ['bizon', 'blisk', 'gad', 'goljat', 'gozdar', 'hrosc', 'jastreb', 'jelen', 'jezek', 'kamen', 'kolibri', 'kozorog', 'lev', 'levk',
  'levs', 'lisica', 'medved', 'miska', 'modras', 'mravlja', 'mrmot', 'panter', 'perun', 'pescenjak', 'predsednik', 'raketa', 'ris', 'skobec',
  'skorpijon', 'sokol', 'strelica', 'superkombi', 'tiger', 'titan', 'tornado', 'zlatica', 'zmaj'];
// the cars without a record then: a file may come at any time (rule 2 then checks it), none is asked for
const BREZ_ZAPISA = ['cisterna', 'gams', 'kondor', 'kuna', 'merjasec', 'orel', 'osa', 'sakal', 'tur', 'vidra', 'vran', 'zrcalni'];

// id -> name of every car of the player's (the traffic's files have no such line)
const ime = new Map();
for (const f of fs.readdirSync(CARS).filter(f => f.endsWith('.js'))) {
  const m = /\bid: '([\w-]+)', name: (?:'([^']+)'|"([^"]+)"), cat: '/.exec(fs.readFileSync(path.join(CARS, f), 'utf8'));
  if (m && m[1] === f.slice(0, -3)) ime.set(m[1], m[2] || m[3]);
}
// the traffic's vehicles (js/cars/promet.js, a row each: ['<id>', '<NAME>', …]): a record of theirs is checked by rule 2 as a car's
const promet = new Map();
for (const m of fs.readFileSync(path.join(CARS, 'promet.js'), 'utf8').matchAll(/^\s*\['(p[a-z0-9]+)', '([^']+)', '/gm)) promet.set(m[1], m[2]);
// the old loft bodies have no file in js/cars (tests/fleet.test.js): their line is in js/core.js, their places in its OLD_MOUNTS
const STARI = ['rally', 'p206', 'muscle', 'ev', 'kaze'], jedro = fs.readFileSync(path.join(__dirname, '..', 'js', 'core.js'), 'utf8');
for (const id of STARI) { const m = new RegExp("MODELS\\.push\\(\\{ id: '" + id + "', name: '([^']+)'").exec(jedro); if (m && !ime.has(id)) ime.set(id, m[1]); }
const datoteke = fs.readdirSync(DELI).filter(f => f.endsWith('.md')), zapisi = datoteke.map(f => f.slice(0, -3));

const napake = [];
for (const id of Z_ZAPISOM) if (!zapisi.includes(id)) napake.push(`docs/deli/${id}.md is missing (${ime.get(id) || id} had its record: git log -- docs/deli/${id}.md)`);
// the old bodies with the garage's parts (K110): the model is js/core.js's own, its mounts in js/deli/stara.js
const STARA = ['formula', 'lm', 'truck'];
for (const id of STARA) { const m = new RegExp(`MODELS\\.push\\(\\{ id: '${id}', name: '([^']+)'`).exec(jedro);
  if (!m) napake.push(`js/core.js has no model ${id}`); else if (!ime.has(id)) ime.set(id, m[1]);
  if (!zapisi.includes(id)) napake.push(`docs/deli/${id}.md is missing (the old body ${id} has mounts in js/deli/stara.js)`); }
for (const f of datoteke) {
  const id = f.slice(0, -3);
  if (!ime.has(id) && !promet.has(id)) { napake.push(`docs/deli/${id}.md has no car js/cars/${id}.js`); continue; }
  const glava = fs.readFileSync(path.join(DELI, f), 'utf8').split('\n')[0].trim(), prav = `# ${(ime.get(id) || promet.get(id)).split(' ')[0]}`;
  if (!/^[ :]/.test(glava.slice(prav.length)) || !glava.startsWith(prav)) napake.push(`docs/deli/${id}.md begins with "${glava}", not "${prav} …"`);
}
const novi = [...ime.keys()].filter(id => !STARI.includes(id) && !Z_ZAPISOM.includes(id) && !STARA.includes(id) && !BREZ_ZAPISA.includes(id) && !zapisi.includes(id));
assert(ime.size >= Z_ZAPISOM.length, `only ${ime.size} cars found in js/cars`);
if (napake.length) { console.error('FAILED:\n  ' + napake.join('\n  ')); process.exit(1); }
console.log(`OK: ${zapisi.length} records in docs/deli, each with its car; ${ime.size} cars, without a record: ${[...ime.keys()].filter(id => !zapisi.includes(id)).join(', ') || 'none'}`);
if (novi.length) console.log(`   new cars, their records still to be written: ${novi.map(id => `docs/deli/${id}.md`).join(', ')}`);
