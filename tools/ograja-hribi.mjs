// The hill behind the barrier line where a track's def.hillAt names one (def.hills in js/tracks/<id>.js; Track.hill in js/core.js; the rule and
// the soft limit as Chapman's, tools/chapman-hribi.mjs). The user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v
// hrib«: inside def.hillAt's stretches (docs/ograja-hrib.md) the ground behind the line is measured (the track's hillProbe: the verge without its
// ditch, then the terrain) and where it is a hill by Chapman's rule the rail and the ditch are not drawn (js/world-prelaz.js, js/world-hakone.js)
// and the wall there gives way to the hill's soft limit. Everywhere else the track keeps its rails and walls.
//   node tools/ograja-hribi.mjs <id>[,<id>]            write def.hills (after a change of the terrain, the road, its barrier lines or def.hillAt)
//   node tools/ograja-hribi.mjs <id>[,<id>] --check    exit 1 when def.hills is not what the terrain gives now (tests/browser/world.test.mjs)
//   node tools/ograja-hribi.mjs <id>[,<id>] --stats    the stretches with a hill, per side
import fs from 'fs';
import path from 'path';
import url from 'url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
import { DL, hills, line } from './chapman-hribi.mjs';

const fileOf = (id) => path.join(REPO, 'js', 'tracks', id + '.js'), LINE = /^ {4}hills: \{.*\},$/m;

// (run: hills from 20 m on, not from 24 m as at Chapman's Peak: the stretches are named one by one in def.hillAt)
export function probe(DL) {
  const T = window.__game.race.track, P = Render.world.hillProbe, N = T.N;
  const g = [[], []], end = Math.ceil(8 / T.ds);   // (not the road's first and last 8 m: its closed ends, a circuit's seam)
  for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
    for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], no = i < end || i > N - 1 - end || P.skip(i, side);
      g[si].push(no ? null : DL.map(d => +P.g(i, side, bar + d).toFixed(3))); } }
  // (what stands past the line: [side, first sample, last sample, its near face's distance past the line], as Chapman's nets)
  const nets = [];
  for (const [x, z, r] of P.holds) { let bi = 0, bd = Infinity; for (let i = 0; i < N; i += 1) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
    const u = (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi], side = u > 0 ? 1 : -1, bar = side > 0 ? T.br[bi] : T.bl[bi], off = Math.abs(u) - bar - r;
    if (off > 6.5) continue; const k = Math.ceil(r / T.ds);
    nets.push([side, Math.max(0, bi - k), Math.min(N - 1, bi + k), +Math.max(0, off).toFixed(3)]); }
  return { n: N, run: 10, ds: T.ds, startS: T.startS, len: T.raceLen, g, nets };
}

export const fileLine = (id) => { const m = fs.readFileSync(fileOf(id), 'utf8').match(LINE); return m ? m[0].slice(4) : null; };

if (path.resolve(process.argv[1] || '') === url.fileURLToPath(import.meta.url)) {
  const ids = (process.argv[2] || '').split(',').filter(x => /^[a-z0-9-]+$/.test(x)), has = (k) => process.argv.includes(k);
  if (!ids.length) { console.log('node tools/ograja-hribi.mjs <id>[,<id>] [--check | --stats]'); process.exit(2); }
  const srv = await serve(REPO), browser = await launch(); let code = 0;
  try {
    for (const id of ids) {
      const FILE = fileOf(id), { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
      await page.goto(srv.base + `/index.html?proga=${id}&t=0.5`);
      await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
      const raw = await page.evaluate(probe, DL); await page.close();
      const h = hills(raw), ln = '    ' + line(h), src = fs.readFileSync(FILE, 'utf8'), m = src.match(LINE);
      if (has('--stats')) for (const sd of [-1, 1]) { const r = h.stats.filter(x => x[0] === sd); console.log(`${id} ${sd < 0 ? 'left ' : 'right'}: ${r.length} hills, ${r.reduce((a, x) => a + x[2], 0)} m of ${raw.len.toFixed(0)} m: ` + r.map(x => `${x[1]}+${x[2]}`).join(' ')); }
      else if (has('--check')) {
        if (!m || m[0] !== ln) { console.log(`FAIL ograja-hribi: ${id}: def.hills ${m ? 'is not what the terrain gives now' : 'is missing'} (node tools/ograja-hribi.mjs ${id} writes it)`); code = 1; }
        else console.log(`OK ograja-hribi: ${id}: def.hills is the terrain's`);
      } else {
        const out = m ? src.replace(m[0], ln) : src.replace(/^( {4}hillAt: .*\n)/m, '$1' + ln + '\n');
        if (out === src && !m) throw new Error('no def.hillAt line in ' + FILE);
        fs.writeFileSync(FILE, out); console.log(`${id}: def.hills: ${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m written: ` + h.stats.map(x => `${x[0] < 0 ? 'L' : 'R'} ${x[1]}+${x[2]}`).join(', '));
      }
    }
  } finally { await browser.close(); srv.close && srv.close(); }
  process.exit(code);
}
