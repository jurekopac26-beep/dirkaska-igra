// The reference values per track (the user's decision p12 of 4. 12. 2026: track pull requests do not collide in one shared golden file):
// tests/golden/proge/<id>.json holds one track's entries of each kind, { sim, races, world } (each kind only where there are entries):
//   sim     tests/golden.test.js           keys '<id>/<setup>/<physics>'
//   races   tests/races.test.js            keys '<id>/<physics>[/<variant>]'
//   world   tests/browser/world.test.mjs   key '<id>'
// The shared ones stay where they were: tests/golden/perf.json (the phone budget, its exceptions), tests/golden/testne-proge.json.
//   const G = require('./lib/golden.js'); G.beri('races') -> { 'spa/cs': {...}, ... }   (every track's entries of that kind, as one table)
//   G.pisi('races', tabela, { polno })   each track's entries into its own file; polno: the tracks not in the table lose that kind
//                                        (a track gone); without it only the tracks in the table are written (--only, WORLD_ONLY)
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'golden', 'proge');
const VRSTE = ['sim', 'races', 'world'];   // (the order of the kinds in a track's file)
const proga = (k) => k.split('/')[0];
const datoteka = (id) => path.join(DIR, id + '.json');
const ids = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => /^[\w-]+\.json$/.test(f)).map(f => f.slice(0, -5)).sort() : []);
const preberi = (id) => JSON.parse(fs.readFileSync(datoteka(id), 'utf8'));

function vrsta(v) { if (!VRSTE.includes(v)) throw new Error(`golden: unknown kind ${v} (${VRSTE.join(', ')})`); return v; }

// every track's entries of one kind, as one table (the tracks in the order of their ids)
function beri(v) {
  vrsta(v);
  const out = {};
  for (const id of ids()) Object.assign(out, preberi(id)[v] || {});
  return out;
}

// a track's file written only when it changes; a file left with no kind removed
function zapisi(id, o) {
  const f = datoteka(id), urejen = {};
  for (const v of VRSTE) if (o[v] && Object.keys(o[v]).length) urejen[v] = o[v];
  if (!Object.keys(urejen).length) { if (fs.existsSync(f)) fs.unlinkSync(f); return; }
  const txt = JSON.stringify(urejen, null, 1) + '\n';
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === txt) return;
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(f, txt);
}

function pisi(v, tabela, { polno = false } = {}) {
  vrsta(v);
  const po = {};
  for (const k of Object.keys(tabela)) (po[proga(k)] = po[proga(k)] || {})[k] = tabela[k];
  for (const id of new Set([...Object.keys(po), ...(polno ? ids() : [])])) {
    const o = fs.existsSync(datoteka(id)) ? preberi(id) : {};
    o[v] = po[id] || {};
    zapisi(id, o);
  }
  return DIR;
}

module.exports = { DIR, VRSTE, beri, pisi, datoteka };
