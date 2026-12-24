// Los Caracoles, Čile: the ground behind the barrier line where a W-beam stood before a hill (def.hills in js/tracks/caracoles.js; Track.hill in
// js/core.js; the rule and the soft limit as Chapman's, tools/chapman-hribi.mjs). The user's decision of 24. 12. 2026 (docs/ograja-hrib.md,
// »Da«): where a rail stands right before a slope that rises behind it, the rail goes and with it the unseen wall at the barrier line: the
// verge runs up into the slope, no ditch, and the car drives up into it (the soft limit where the ground is 2 m high, at most 5 m past the
// line). The user's second decision of 24. 12. 2026 (»B«): the unseen wall goes on every bank the rule finds, also where no rail stood (6
// more stretches and the 16's longer ends, 1468 m in all); the first one's 16 only where the world would draw a W-beam (hillProbe.rail:
// --stats --ograje). Where the ground rises as the rule asks; not on the bridge, in the galleries, across the side roads' mouths. Nothing stands in a hill's reach (the chevrons and the
// curves' signs moved past it, no rocks nor plants: hillIn in js/world-caracoles.js), so no nets.
//   node tools/caracoles-hribi.mjs            write def.hills (after a change of the terrain, the road, its barrier lines or its rails)
//   node tools/caracoles-hribi.mjs --check    exit 1 when def.hills is not what the terrain gives now (tests/browser/world.test.mjs)
//   node tools/caracoles-hribi.mjs --stats    the stretches with a hill, per side (--ograje: only where a rail would stand, the first decision's 16: for a count)
//   --save <file> / --from <file> as chapman-hribi
import fs from 'fs';
import path from 'path';
import url from 'url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
import { DL, hills, line } from './chapman-hribi.mjs';

const FILE = path.join(REPO, 'js', 'tracks', 'caracoles.js');

export function probe(a) {   // (a: the distances past the line, or { DL, all } (all: also where no rail stands, for a count))
  const all = !Array.isArray(a) && !!a.all, rails = !Array.isArray(a) && a.rails ? 2 : 1, DL = Array.isArray(a) ? a : a.DL;   // (rails: only where a W-beam would stand, the first decision's 16 stretches: --ograje, for a count)
  const T = window.__game.race.track, P = Render.world.hillProbe, N = T.N, g = [[], []];
  for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
    for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], no = P.skip(i, side) || !(all || rails < 2 || P.rail(i, side));
      g[si].push(no ? null : DL.map(d => +P.g(i, side, bar + d).toFixed(3))); } }
  return { n: N, ds: T.ds, startS: T.startS, len: T.raceLen, g, nets: [] };
}

export const fileLine = () => { const m = fs.readFileSync(FILE, 'utf8').match(/^ {4}hills: \{.*\},$/m); return m ? m[0].slice(4) : null; };

if (path.resolve(process.argv[1] || '') === url.fileURLToPath(import.meta.url)) {
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const mode = process.argv.includes('--check') ? 'check' : process.argv.includes('--stats') ? 'stats' : 'write';
let raw;
if (arg('--from')) raw = JSON.parse(fs.readFileSync(arg('--from'), 'utf8'));
else {
  const srv = await serve(REPO), browser = await launch();
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
    await page.goto(srv.base + '/index.html?proga=caracoles&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
    raw = await page.evaluate(probe, { DL, rails: mode === 'stats' && process.argv.includes('--ograje') });
  } finally { await browser.close(); srv.close && srv.close(); }
  if (arg('--save')) fs.writeFileSync(arg('--save'), JSON.stringify(raw));
}
const h = hills(raw), ln = line(h);
const src = fs.readFileSync(FILE, 'utf8'), m = src.match(/^ {4}hills: \{.*\},$/m);
let code = 0;
if (mode === 'stats') {
  for (const sd of [-1, 1]) { const r = h.stats.filter(x => x[0] === sd); console.log(`${sd < 0 ? 'left ' : 'right'}: ${r.length} hills, ${r.reduce((a, x) => a + x[2], 0)} m of ${raw.len.toFixed(0)} m: ` + r.map(x => `${x[1]}+${x[2]}`).join(' ')); }
} else if (mode === 'check') {
  if (!m) { console.log('FAIL caracoles-hribi: no def.hills in js/tracks/caracoles.js (node tools/caracoles-hribi.mjs writes it)'); code = 1; }
  else if (m[0] !== '    ' + ln) { console.log('FAIL caracoles-hribi: def.hills is not what the terrain gives now (node tools/caracoles-hribi.mjs writes it anew)'); code = 1; }
  else console.log('OK caracoles-hribi: def.hills is the terrain\'s');
} else {
  const out = m ? src.replace(m[0], '    ' + ln) : src.replace(/^( {4}bridges: .*\n)/m, '$1    // (def.hills: tools/caracoles-hribi.mjs; the rail before a hill gone and the unseen wall with it, docs/ograja-hrib.md)\n    ' + ln + '\n');
  if (out === src && !m) throw new Error('no place for def.hills in ' + FILE);
  fs.writeFileSync(FILE, out); console.log(`def.hills: ${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m (both sides) written to js/tracks/caracoles.js`);
}
process.exit(code);
}
