// Mockup only: each track's centre line from the game itself (Core.Track: x east, z south, y up, metres) every ~10 m, with the race's
// start and finish along it -> raw/geo/<track>-track.json (for placing the tracks on the globe and building the land round them).
// Usage: node geo_tracks.mjs [vrsic,spa]   (the game comes from the folder this one is in, env GAME: another copy). No browser: only the
// game's own track code is loaded (tests/lib/core.js), the way the tests do it, so all 78 tracks take under a minute.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const HERE = path.dirname(new URL(import.meta.url).pathname), GAME = path.resolve(process.env.GAME || path.join(HERE, '..', '..')), OUT = path.join(HERE, 'raw', 'geo');
fs.mkdirSync(OUT, { recursive: true });
const { Core } = (c => ({ Core: c.TRACKS ? c : c.Core }))(require(path.join(GAME, 'tests', 'lib', 'core.js')).loadCore());
const ids = process.argv[2] ? process.argv[2].split(',') : ['vrsic', 'pikes', 'ouninpohja', 'gora', 'jezero', 'riviera', 'monaco', 'rbring', 'suzuka', 'spa', 'nring'];
for (const id of ids) {
  const def = Core.TRACKS.find(d => d.id === id);
  if (!def) throw new Error('the game has no track ' + id);
  const T = new Core.Track(def), step = Math.max(1, Math.round(10 / T.ds)), P = [];
  for (let i = 0; i < T.N; i += step) P.push([+T.px[i].toFixed(1), +T.pz[i].toFixed(1), +T.hy[i].toFixed(1)]);
  const r = { id, name: def.name, theme: def.theme, open: !!def.open || T.finishS > T.startS, N: T.N, ds: T.ds, len: T.len, startS: T.startS, finishS: T.finishS, raceLen: T.raceLen || T.len, step: step * T.ds, alt: def.alt || null, pts: P };
  fs.writeFileSync(path.join(OUT, id + '-track.json'), JSON.stringify(r));
  console.log(id, r.name, 'points', r.pts.length, 'len', Math.round(r.len), 'open', r.open, 'alt', JSON.stringify(r.alt));
}
