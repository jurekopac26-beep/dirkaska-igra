// The medal times of the new physics (Nastavitve → Fizika vožnje: Nova; MED_NOVA, medalTimes and medalClass in core.js), without the browser. The user's
// choice (669 C): in Nova every track has medal times of its own, measured in Nova; Klasična keeps hers. A track's row in MED_NOVA says by how many per cent
// the autopilot's lap is longer in Nova, written by node tools/medalje-nova.mjs (how: docs/nova-fizika-meritve.md section 15).
// @run 30 s
// @run with ^js/core\.js$
// @run with ^tools/medalje-nova\.mjs$
// Checked here:
// - Klasična's times are the track file's own on every track, in the dry, the rain, the winter and the snow
// - every track with medals that is not frozen has a row, a number for each of its weathers (an empty row: Klasična's times, on purpose); red after a new track
//   or new winter times: node tools/medalje-nova.mjs <id>, then node tools/stamp.js
// - Nova's times: gold < silver < bronze, never under Klasična's (a medal already won stays on the card), at most 8 % over, whole seconds where hers are whole;
//   a frozen track and an empty row have Klasična's; the times in a track file (medals.nova) go before the table's
// - the two Pikes roads: a row for each of the four classes; medalClass lengthens their times, other tracks' it leaves alone
// - the table fits today's Nova: the tool drives two short tracks again and finds each number within 0.5
//   node tests/medalje-nova.test.js
'use strict';
const path = require('path'), { spawnSync } = require('child_process');
const { loadCore } = require('./lib/core.js');

const C = loadCore(), R = C.MED_NOVA, checks = [];
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const WX = [['dry', 0, 0], ['rain', 1, 0], ['winter', 0, 1], ['snow', 1, 1]], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const all = C.TRACKS.filter(d => d.medals), frozen = all.filter(d => d.test || d.pending), open = all.filter(d => !d.test && !d.pending), full = open.filter(d => R[d.id] && R[d.id].length);
const times = (d, phys) => WX.map(([, wet, win]) => C.medalTimes(d, phys, wet, win));
const own = (d) => WX.map(([, wet, win]) => { const M = win && d.medals.winter ? d.medals.winter : d.medals, S = wet ? M.wet : M; return S ? S.cs : null; });   // (the track file's)

{
  const off = all.filter(d => !same(times(d, 'cs'), own(d)));
  ok(`Klasična: the track file's own times in every weather on all ${all.length} tracks with medals`, all.length > 40 && !off.length, off.map(d => d.id).join(', '));
  ok('a track without medals has none in either physics', ['cs', 'nova'].every(p => C.medalTimes({ id: 'x' }, p, 0, 0) === null && C.medalTimes(null, p, 0, 0) === null));
}
{
  const none = open.filter(d => !Array.isArray(R[d.id])), len = open.filter(d => R[d.id] && R[d.id].length && R[d.id].length !== (d.medals.winter ? 4 : 2)), num = full.filter(d => !R[d.id].every(p => p >= 0 && p <= 8));
  ok('every track with medals that is not frozen has a row in MED_NOVA', !none.length, none.length ? `without: ${none.map(d => d.id).join(', ')}; node tools/medalje-nova.mjs ${none.map(d => d.id).join(' ')}, then node tools/stamp.js` : `${full.length} with numbers, empty: ${open.filter(d => !R[d.id].length).map(d => d.id).join(', ') || '-'}`);
  ok('a row has a number for each weather with times of its own: 4, without winter times 2', !len.length, len.map(d => `${d.id} ${R[d.id].length}`).join(', '));
  ok('the numbers are from 0 to 8 per cent', full.length > 30 && !num.length, num.map(d => `${d.id} ${R[d.id].join('/')}`).join(', '));
  const old = Object.keys(R).filter(id => !C.TRACKS.some(d => d.id === id)); if (old.length) console.log(`(rows of tracks that are gone: ${old.join(', ')})`);
}
{
  const bad = { order: [], under: [], over: [], whole: [] }; let n = 0, sum = 0, most = [0, ''];
  for (const d of full) {
    const A = times(d, 'cs'), B = times(d, 'nova');
    WX.forEach(([wx], i) => {
      const a = A[i], b = B[i], at = `${d.id} ${wx} ${b && b.join('/')}`; if (!a) { if (b) bad.order.push(at); return; }
      const k = b[0] / a[0] - 1; n++; sum += k; if (k > most[0]) most = [k, `${d.id} ${wx}`];
      if (!(b.length === 3 && b[0] < b[1] && b[1] < b[2])) bad.order.push(at);
      if (b.some((t, j) => t < a[j])) bad.under.push(at);
      if (b.some((t, j) => t > a[j] * 1.08 + 0.5)) bad.over.push(at);
      if (a.every(Number.isInteger) && !b.every(Number.isInteger)) bad.whole.push(at);
    });
  }
  ok('Nova: gold < silver < bronze on every track in every weather', !bad.order.length, bad.order.join(', '));
  ok('Nova is never stricter than Klasična, so a medal already won stays', !bad.under.length, bad.under.join(', '));
  ok('Nova is at most 8 % over Klasična', !bad.over.length, bad.over.join(', ') || `${n} golds, on average ${(sum / n * 100).toFixed(1)} % over, the most ${most[1]} ${(most[0] * 100).toFixed(1)} %`);
  ok('whole seconds stay whole', !bad.whole.length, bad.whole.join(', '));
  const more = full.filter(d => C.medalTimes(d, 'nova', 0, 0)[0] > C.medalTimes(d, 'cs', 0, 0)[0]).length;
  ok('most tracks have times of their own in Nova', more > full.length * 0.8, `${more} of ${full.length} with a longer gold in the dry`);
}
{
  const F = frozen.filter(d => !R[d.id]), E = open.filter(d => R[d.id] && !R[d.id].length), off = F.concat(E).filter(d => !same(times(d, 'nova'), times(d, 'cs')));
  ok("a frozen track without a row and a track with an empty one: Klasična's times in Nova too", !off.length, off.map(d => d.id).join(', ') || `${F.length} frozen, ${E.length} empty`);
  const d = { id: full[0].id, medals: { cs: [100, 110, 120], nova: [90, 95, 99], wet: { cs: [130, 140, 150] } } }, p = R[d.id], k = (M, q) => M.map(t => Math.round(t * (1 + q / 100)));
  ok('times in the track file (medals.nova) go before the table, the weathers without them keep the table', same(C.medalTimes(d, 'nova', 0, 0), [90, 95, 99]) && same(C.medalTimes(d, 'cs', 0, 0), [100, 110, 120]) && same(C.medalTimes(d, 'nova', 1, 0), k([130, 140, 150], p[1])), JSON.stringify(times(d, 'nova')));
}
{
  const CLS = ['unl', 'open', 'ppo', 'ta1'], P = ['pikes', 'pikesg'], bad = P.filter(id => !R[id] || !CLS.every(c => Array.isArray(R[id][c]) && R[id][c].length === 4 && R[id][c].every(p => Math.abs(p) <= 8)));
  ok('both Pikes roads: four classes, four weathers each, within 8 per cent', !bad.length, P.map(id => `${id} ${CLS.map(c => R[id] && R[id][c] ? R[id][c][0] : '-').join('/')}`).join(', '));
  const A = { unl: [500, 540, 600], ta1: [612.5, 640.2, 700.1] }, S = JSON.stringify(A), B = C.medalClass('pikes', A, 0, 0), W = C.medalClass('pikes', A, 1, 1), sc = (t, p, q) => Math.round(t * (1 + p / 100) * q) / q;
  ok('medalClass lengthens the times of a class by its number for the weather and leaves the ones given alone', same(B.unl, A.unl.map(t => sc(t, R.pikes.unl[0], 1))) && same(B.ta1, A.ta1.map(t => sc(t, R.pikes.ta1[0], 10))) && same(W.unl, A.unl.map(t => sc(t, R.pikes.unl[3], 1))) && JSON.stringify(A) === S, JSON.stringify(B));
  ok('medalClass leaves a road without a row as it is', C.medalClass('x', A, 0, 0) === A);
}
{
  const ids = ['tapini', 'isalo'].filter(id => full.some(d => d.id === id));   // (the two shortest)
  const r = spawnSync(process.execPath, [path.join(__dirname, '../tools/medalje-nova.mjs'), '--check', ...ids], { encoding: 'utf8' });
  ok(`driven again in both physics, the table fits: ${ids.join(', ')}`, ids.length && r.status === 0, r.status === 0 ? r.stdout.trim().split('\n').map(s => s.trim()).join('; ') : `${r.stdout}${r.stderr}\n  the road or Nova has changed: node tools/medalje-nova.mjs (all) or with the tracks' ids, then node tools/stamp.js`);
}

let bad = 0;
console.log('== medalje-nova');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
