// Šipka, Bolgarija: the hill behind the barrier line where def.hillAt names one (def.hills in js/tracks/sipka.js; Track.hill in js/core.js; the
// rule and the soft limit as Chapman's, tools/chapman-hribi.mjs). The user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto
// zapelje v hrib«: inside def.hillAt's stretches (docs/ograja-hrib.md: 4446 to 4488 m, left) the terrain behind the line is measured
// (buildPrelaz's hillProbe: the verge without its ditch, then the ground) and where it is a hill by Chapman's rule the rail and the ditch are
// not drawn (js/world-prelaz.js) and the wall there gives way to the hill's soft limit. Everywhere else the track keeps its rails and walls.
//   node tools/sipka-hribi.mjs            write def.hills (after a change of the terrain, the road, its barrier lines or def.hillAt)
//   node tools/sipka-hribi.mjs --check    exit 1 when def.hills is not what the terrain gives now (tests/browser/world.test.mjs)
//   node tools/sipka-hribi.mjs --stats    the stretches with a hill, per side; --save <file> / --from <file> as chapman-hribi
import fs from 'fs';
import path from 'path';
import url from 'url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
import { DL, hills, line } from './chapman-hribi.mjs';

const FILE = path.join(REPO, 'js', 'tracks', 'sipka.js');

export function probe(DL) {
  const T = window.__game.race.track, P = Render.world.hillProbe, N = T.N;
  const g = [[], []], end = Math.ceil(8 / T.ds);   // (not the road's first and last 8 m: its closed ends)
  for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
    for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], no = i < end || i > N - 1 - end || P.skip(i, side);
      g[si].push(no ? null : DL.map(d => +P.g(i, side, bar + d).toFixed(3))); } }
  // (what stands past the line: [side, first sample, last sample, its near face's distance past the line], as Chapman's nets)
  const nets = [];
  for (const [x, z, r] of P.holds) { let bi = 0, bd = Infinity; for (let i = 0; i < N; i += 1) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
    const u = (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi], side = u > 0 ? 1 : -1, bar = side > 0 ? T.br[bi] : T.bl[bi], off = Math.abs(u) - bar - r;
    if (off > 6.5) continue; const k = Math.ceil(r / T.ds);
    nets.push([side, Math.max(0, bi - k), Math.min(N - 1, bi + k), +Math.max(0, off).toFixed(3)]); }
  return { n: N, ds: T.ds, startS: T.startS, len: T.raceLen, g, nets };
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
    await page.goto(srv.base + '/index.html?proga=sipka&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
    raw = await page.evaluate(probe, DL);
  } finally { await browser.close(); srv.close && srv.close(); }
  if (arg('--save')) fs.writeFileSync(arg('--save'), JSON.stringify(raw));
}
const h = hills(raw), ln = line(h);
const src = fs.readFileSync(FILE, 'utf8'), m = src.match(/^ {4}hills: \{.*\},$/m);
let code = 0;
if (mode === 'stats') {
  for (const sd of [-1, 1]) { const r = h.stats.filter(x => x[0] === sd); console.log(`${sd < 0 ? 'left ' : 'right'}: ${r.length} hills, ${r.reduce((a, x) => a + x[2], 0)} m of ${raw.len.toFixed(0)} m: ` + r.map(x => `${x[1]}+${x[2]}`).join(' ')); }
} else if (mode === 'check') {
  if (!m) { console.log('FAIL sipka-hribi: no def.hills in js/tracks/sipka.js (node tools/sipka-hribi.mjs writes it)'); code = 1; }
  else if (m[0] !== '    ' + ln) { console.log('FAIL sipka-hribi: def.hills is not what the terrain gives now (node tools/sipka-hribi.mjs writes it anew)'); code = 1; }
  else console.log('OK sipka-hribi: def.hills is the terrain\'s');
} else {
  const out = m ? src.replace(m[0], '    ' + ln) : src.replace(/^( {4}hillAt: .*\n)/m, '$1    ' + ln + '\n');
  if (out === src && !m) throw new Error('no place for def.hills in ' + FILE);
  fs.writeFileSync(FILE, out); console.log(`def.hills: ${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m (both sides) written to js/tracks/sipka.js`);
}
process.exit(code);
}
