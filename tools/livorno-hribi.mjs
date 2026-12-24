// Livorno, Italija: the hills behind the barrier line (def.hills in js/tracks/livorno.js; Track.hill in js/core.js; the rule and the soft limit as
// Chapman's, tools/chapman-hribi.mjs). The user, 24. 12. 2026: »Tam kjer je hrib ni treba da je ograja saj avto zapelje v hrib. Tako naredi za
// vse progr«: where a hill rises right behind the rail no rail is drawn and the cars run up its foot; elsewhere the rail stays on its line.
// A hill (the ground above the road's height, d m past the barrier line): 0.6 m or more at 3 m, 1.5 m or more at 6 m, 3 m or more somewhere at 6
// to 12 m, and never under 0.5 m at 9 to 18 m (not a mere bank); gaps to 8 m are filled, runs under 24 m left out; between two hills a gap under
// 24 m where the same slope only starts farther out (3 m or more somewhere at 6 to 12 m, never under 0.5 m at 6 to 18 m) is a hill too (joined:
// no scrap of rail alone between them, as the 14 m at 4678 m on the right). Not on the bridges, by the
// start's walls, across the side roads' mouths nor where a hairpin's arms meet (hillProbe.skip); the soft limit short of the walls, houses,
// lamps, stops, poles (hillProbe.holds) and of the middle to a hairpin's other arm (hillProbe.mid).
//   node tools/livorno-hribi.mjs            write def.hills (after a change of the terrain, the road, its barrier lines or what stands by it)
//   node tools/livorno-hribi.mjs --check    exit 1 when def.hills is not what the terrain gives now (tests/browser/world.test.mjs)
//   node tools/livorno-hribi.mjs --stats    the stretches with a hill, per side; --save <file> / --from <file> as chapman-hribi
import fs from 'fs';
import path from 'path';
import url from 'url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
import { DL, hills, line } from './chapman-hribi.mjs';

const FILE = path.join(REPO, 'js', 'tracks', 'livorno.js');

export function probe(DL) {
  const T = window.__game.race.track, P = Render.world.hillProbe, N = T.N;
  const g = [[], []], nets = [];
  for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
    for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], no = P.skip(i, side), m = P.mid(i, side);
      g[si].push(no ? null : DL.map(d => +P.g(i, side, bar + d).toFixed(3))); if (m < 6.5) nets.push([side, i, i, +Math.max(0, m).toFixed(3)]); } }
  // (what stands past the line: [side, first sample, last sample, its near face's distance past the line], as Chapman's nets)
  for (const [x, z, r] of P.holds) { let bi = 0, bd = Infinity; for (let i = 0; i < N; i += 1) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
    const u = (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi], side = u > 0 ? 1 : -1, bar = side > 0 ? T.br[bi] : T.bl[bi], off = Math.abs(u) - bar - r;
    if (off > 6.5) continue; const k = Math.ceil(r / T.ds);
    nets.push([side, Math.max(0, bi - k), Math.min(N - 1, bi + k), +Math.max(0, off).toFixed(3)]); }
  return { n: N, ds: T.ds, startS: T.startS, len: T.raceLen, g, nets };
}

// (the gaps under 24 m between two hills whose slope goes on farther out, its foot up to 9 m past the line: level ground (chapman-hribi's lv) up to it)
const GAP = 24;
export function joined(raw) {
  const h = hills(raw), at = (v, d) => v[DL.indexOf(d)], lv = [new Array(raw.n).fill(0), new Array(raw.n).fill(0)]; let any = false;
  for (const si of [0, 1]) { const on = new Uint8Array(raw.n); for (const [sd, a, l] of h.stats) if ((sd > 0 ? 1 : 0) === si) for (let k = 0; k < l / raw.ds - 0.5; k++) on[Math.round((a + raw.startS) / raw.ds) + k] = 1;
    for (let i = 1, last = -1; i < raw.n; i++) { if (!on[i]) continue; const a = last + 1; if (last >= 0 && i > a && (i - a) * raw.ds < GAP) { let ok = true;
      for (let k = a; k < i; k++) { const v = raw.g[si][k]; if (!v || Math.max(at(v, 6), at(v, 9), at(v, 12)) < 3 || Math.min(at(v, 6), at(v, 9), at(v, 13), at(v, 18)) < 0.5) ok = false; }
      if (ok) { any = true; for (let k = a; k < i; k++) lv[si][k] = 1; } } last = i; } }
  return any ? hills({ ...raw, lv }) : h;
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
    await page.goto(srv.base + '/index.html?proga=livorno&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
    raw = await page.evaluate(probe, DL);
  } finally { await browser.close(); srv.close && srv.close(); }
  if (arg('--save')) fs.writeFileSync(arg('--save'), JSON.stringify(raw));
}
const h = joined(raw), ln = line(h);
const src = fs.readFileSync(FILE, 'utf8'), m = src.match(/^ {4}hills: \{.*\},$/m);
let code = 0;
if (mode === 'stats') {
  for (const sd of [-1, 1]) { const r = h.stats.filter(x => x[0] === sd); console.log(`${sd < 0 ? 'left ' : 'right'}: ${r.length} hills, ${r.reduce((a, x) => a + x[2], 0)} m of ${raw.len.toFixed(0)} m: ` + r.map(x => `${x[1]}+${x[2]}`).join(' ')); }
} else if (mode === 'check') {
  if (!m) { console.log('FAIL livorno-hribi: no def.hills in js/tracks/livorno.js (node tools/livorno-hribi.mjs writes it)'); code = 1; }
  else if (m[0] !== '    ' + ln) { console.log('FAIL livorno-hribi: def.hills is not what the terrain gives now (node tools/livorno-hribi.mjs writes it anew)'); code = 1; }
  else console.log('OK livorno-hribi: def.hills is the terrain\'s');
} else {
  const out = m ? src.replace(m[0], '    ' + ln) : src.replace(/^( {4}houseWays: .*\n)/m, '$1    // (def.hills: tools/livorno-hribi.mjs)\n    ' + ln + '\n');
  if (out === src && !m) throw new Error('no place for def.hills in ' + FILE);
  fs.writeFileSync(FILE, out); console.log(`def.hills: ${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m (both sides) written to js/tracks/livorno.js`);
}
process.exit(code);
}
