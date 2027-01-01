// The medal times of the physics Nova (docs/nova-fizika-meritve.md, razdelek 15): by how many per cent the autopilot's lap is longer in Nova than in
// Klasična, on every track with medals (def.medals) in each of its weathers, driven as the tracks' own times are measured (tools/nova-proga.mjs: the stock
// rally car, or the vehicle of the track's own times, def.vehicle; assist 2), and on the two Pikes roads for each class (js/game.js, PK_MED) by its fastest
// car in each physics. Core.medalTimes and Core.medalClass lengthen Klasična's times by it. The table is in js/core.js, between MED_NOVA:ZACETEK and
// MED_NOVA:KONEC: dry, rain, winter, snow (only dry, rain on a track without winter times).
//
//   node tools/medalje-nova.mjs                  measures everything and writes the table (about 3 minutes on four cores)
//   node tools/medalje-nova.mjs katu pikesg      only those tracks, the other rows stay
//   node tools/medalje-nova.mjs --check [...]    writes nothing; exit code 1 if a track has no row, or its row is more than 0.5 off
//
// Run it when Nova's driving or a track's road changes, then node tools/stamp.js. Not below 0 on the tracks (a medal already won stays: the card works it
// out from the best time kept); on the Pikes roads the medals won are kept, so the times there may be shorter too. Frozen tracks (test, pending) get no
// row, an empty one ([]) stays empty: that track keeps Klasična's times in Nova.
import { createRequire } from 'node:module';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
const require = createRequire(import.meta.url), { loadCore } = require('../tests/lib/core.js'), { DT, seeded } = require('../tests/lib/sim.js');
const CORE = fileURLToPath(new URL('../js/core.js', import.meta.url)), orig = Math.random;
const WX = [[0, 0], [1, 0], [0, 1], [1, 1]], PIKES = ['pikes', 'pikesg'], CLS = ['unl', 'open', 'ppo', 'ta1'];   // (WX: rain, winter)
const PK_CAR = { formula: 'unl', lm: 'unl', rally: 'open', vortex: 'open', ev: 'open', truck: 'open', strega: 'ppo', kaze: 'ppo', muscle: 'ppo', pico: 'ta1' };
const cls = (M) => PK_CAR[M.id] || (M.def && M.def.pk) || (M.kw >= 500 ? 'unl' : M.drive === 'AWD' ? 'open' : M.kw >= 260 ? 'ppo' : 'ta1');   // (as js/game.js, PK_CAR)

function lap(C, T, model, rain, winter, phys) {   // the time (s) of one lap on the autopilot, null = not at the finish in 15 minutes
  Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: model, assist: 2, phys, seed: 11, difficulty: 1, tt: true, rain, winter: !!winter }), P = r.player; r.start();
  let t = 0, k = 0;
  while (!P.finished && t < 900) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig; return P.finished ? P.finishTime : null;
}

if (process.send) {   // a worker: a track and its cars, back the times: [weather][car] = [cs, nova]
  const C = loadCore();
  process.on('message', (j) => {
    if (!j) process.exit(0);
    const T = new C.Track(C.TRACKS.find(d => d.id === j.id));
    process.send({ j, t: j.wx.map(([rain, winter]) => j.m.map(id => ['cs', 'nova'].map(p => lap(C, T, C.MODELS.find(m => m.id === id), rain, winter, p)))) });
  });
} else {
  const args = process.argv.slice(2), check = args.includes('--check'), only = args.filter(a => !a.startsWith('--')), C = loadCore();
  const src = fs.readFileSync(CORE, 'utf8'), re = /(\/\/ MED_NOVA:ZACETEK[^\n]*\n\s*const MED_NOVA = )(\{[\s\S]*?\n\s*\});(\n\s*\/\/ MED_NOVA:KONEC)/, old = src.match(re);
  if (!old) { console.error('js/core.js: ni tabele MED_NOVA'); process.exit(2); }
  const tab = new Function('return ' + old[2])(), all = C.TRACKS.filter(d => !d.test && !d.pending && (d.medals || PIKES.includes(d.id))).map(d => d.id);
  for (const id of only) if (!all.includes(id)) { console.error(`${id}: ni proge z medaljami ali je zamrznjena`); process.exit(2); }
  const ids = (only.length ? only : all).filter(id => !(Array.isArray(tab[id]) && !tab[id].length)), jobs = [], got = {};
  for (const id of ids) {
    const d = C.TRACKS.find(x => x.id === id);
    if (d.medals) jobs.push({ id, m: [d.vehicle || 'rally'], wx: d.medals.winter ? WX : WX.slice(0, 2) });
    else for (const w of id === 'pikesg' ? WX.slice(0, 3) : WX) for (let i = 0; i < C.MODELS.length; i += 20) jobs.push({ id, m: C.MODELS.slice(i, i + 20).map(m => m.id), wx: [w] });   // (on the gravel the snow is as the winter)
  }
  await new Promise((done) => {
    let next = 0, live = 0; const n = Math.min(jobs.length, Math.max(1, os.cpus().length)); if (!n) done();
    for (let i = 0; i < n; i++) { const ch = fork(fileURLToPath(import.meta.url), [], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); live++;
      const give = () => { if (next < jobs.length) ch.send(jobs[next++]); else { ch.send(0); if (!--live) done(); } };
      ch.on('message', (a) => { (got[a.j.id] = got[a.j.id] || []).push(a); give(); }); give(); }
  });
  const pct = (a, b) => a && b ? Math.round((b / a - 1) * 1000) / 10 + 0 : null, best = (L) => { const A = L.filter(Boolean); return A.length ? Math.min(...A) : null; };
  let bad = 0; const now = Object.assign({}, tab);
  for (const id of ids) {
    const d = C.TRACKS.find(x => x.id === id); let row, line;
    if (d.medals) { const L = got[id][0].t.map(a => a[0]); row = L.map(([a, b]) => { const p = pct(a, b); return p == null ? null : Math.max(0, p); });
      line = L.map(([a, b], i) => `${a ? a.toFixed(1) : '-'} -> ${b ? b.toFixed(1) : '-'} s (${pct(a, b)} %)`).join(' | '); }
    else { row = {}; for (const c of CLS) { const L = WX.map(([rain, winter]) => { const A = got[id].filter(a => a.j.wx[0][0] === rain && a.j.wx[0][1] === winter);
          return A.length ? [0, 1].map(p => best(A.flatMap(a => a.j.m.map((m, i) => cls(C.MODELS.find(x => x.id === m)) === c ? a.t[0][i][p] : null)))) : null; });
        row[c] = L.map(x => pct(...(x || L[2]))); line = (line ? line + '\n  ' : '\n  ') + c + ' ' + L.filter(Boolean).map(([a, b]) => `${a.toFixed(1)} -> ${b.toFixed(1)} s (${pct(a, b)} %)`).join(' | '); } }
    const A = Array.isArray(row) ? [row] : CLS.map(c => row[c]), O = tab[id] && (Array.isArray(row) ? [tab[id]] : CLS.map(c => tab[id][c]));
    const off = !O || A.some((r, k) => !O[k] || O[k].length !== r.length || r.some((p, i) => p == null || Math.abs(p - O[k][i]) > 0.5));
    if (A.some(r => r.includes(null))) { bad++; console.log(`! ${id}: ni prišel do cilja; vrstica ostane, kot je`); } else now[id] = row;
    if (off && check) bad++;
    console.log(`${off ? '!' : ' '} ${id.padEnd(12)} ${line}${off && check ? `\n    v tabeli ${JSON.stringify(tab[id] || null)}` : ''}`);
  }
  if (!check) {
    const val = (v) => Array.isArray(v) ? `[${v.join(', ')}]` : `{ ${CLS.map(c => `${c}: [${v[c].join(', ')}]`).join(', ')} }`, L = C.TRACKS.map(d => d.id).filter(id => now[id]).map(id => `    ${id}: ${val(now[id])},`);
    const out = src.replace(re, (_, a, b, c) => `${a}{\n${L.join('\n')}\n  };${c}`); if (out !== src) fs.writeFileSync(CORE, out);
    console.log(out === src ? 'Tabela je že taka.' : 'js/core.js: tabela MED_NOVA zapisana; še node tools/stamp.js.');
  } else console.log(bad ? `${bad} vrstic ne ustreza` : 'Tabela ustreza meritvam.');
  process.exit(bad ? 1 : 0);
}
