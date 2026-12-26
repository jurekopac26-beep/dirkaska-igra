// Every live track (not test, not pending) is at least 9 m wide everywhere (decision of 25. 12. 2026), but for those in IZJEME.
//   node tests/sirina-cest.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js', 'tracks');
const MIN = 4.5;
// the user's exceptions, each with the reason in the user's words
const IZJEME = { harju: 'Proga gre kasneje v izbris zato teh prog ne urejamo (25. 12. 2026)' };
// a hidden track (def.hidden) keeps itself out of TRACK_DEFS: its file and its own variable; it is measured as the others, its zones too
const SKRITE = { 'sola.js': 'SOLA_DEF' };
let fail = 0, live = 0, izjem = 0;
// one context for all the files, as in the game: some tracks build on another one (pikesg on pikes, read before it)
const c = vm.createContext({ console, Math });
vm.runInContext('var TRACK_DEFS = [];', c);
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort()) {
  const n = vm.runInContext('TRACK_DEFS.length', c);
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), c); } catch (e) { fail++; console.log(`FAIL ${f}: ${e.message}`); continue; }
  if (Object.hasOwn(SKRITE, f)) vm.runInContext(`if (${SKRITE[f]}.hidden) TRACK_DEFS.push(${SKRITE[f]});`, c);
  if (vm.runInContext('TRACK_DEFS.length', c) === n) { fail++; console.log(`FAIL ${f}: no track read from it`); }
}
for (const d of vm.runInContext('TRACK_DEFS', c)) {
  if (d.test || d.pending) continue;
  live++;
  if (Object.hasOwn(IZJEME, d.id)) { izjem++; console.log(`  -- ${d.id}: exception: ${IZJEME[d.id]}`); continue; }
  const bad = [[0, d.halfWidth], ...(d.widths || []), ...(d.hidden ? d.zones.map((z) => [z.from, z.hw]) : [])].filter((w) => !(w[1] >= MIN));
  if (bad.length) { fail++; console.log(`FAIL ${d.id}: ${bad.map((w) => `${(w[1] * 2).toFixed(1)} m at ${w[0]} m`).join(', ')}`); }
}
if (live < 20) { fail++; console.log(`FAIL only ${live} live tracks read`); }
console.log(fail ? `${fail} failed` : `PASS ${live - izjem} of ${live} live tracks are at least 9 m wide, ${izjem} excepted`);
process.exit(fail ? 1 : 0);
