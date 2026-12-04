// The daily progress graph toward 1.0 (tools/graf-cilja.mjs): the counting of real tracks (not test, not pending) and cars (with a category)
// from `git grep -o`, a day's last commit in Ljubljana time, gaps filled, the ideal line from the decision day to the deadline, the SVG, and the
// whole run on a small repository of its own (no network, no GitHub).
//   node tests/graf-cilja.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

(async () => {
  const G = await import(path.join(__dirname, '..', 'tools', 'graf-cilja.mjs'));
  const A = 'a'.repeat(40);
  const st = G.prestej([
    `${A}:js/tracks/a.js:TRACK_DEFS.push`,
    `${A}:js/tracks/b.js:TRACK_DEFS.push`, `${A}:js/tracks/b.js:id: 'b', test: true`,
    `${A}:js/tracks/c.js:TRACK_DEFS.push`, `${A}:js/tracks/c.js:id: 'c', name: 'C', pending: true`,
    `${A}:js/tracks/d.js:TRACK_DEFS.push`, `${A}:js/tracks/d.js:variantOf: '`,
    `${A}:js/cars/x.js:VEHICLE_DEFS.push`, `${A}:js/cars/x.js:cat: '`,
    `${A}:js/cars/promet.js:VEHICLE_DEFS.push`,
    '', 'neznano',
  ], [A]).get(A);
  check('a real track counts, a test, a pending one and a variant do not; a car needs a category', st.proge === 1 && st.avti === 1 && st.imaAvte, JSON.stringify(st));

  // 22.30 UTC on 2. 12. is 23.30 in Ljubljana (still 2. 12.); 23.30 UTC is 3. 12.
  const s = (iso) => Date.parse(iso) / 1000;
  const m = G.zadnjiPoDnevih([['p', s('2026-12-02T08:00:00Z')], ['q', s('2026-12-02T22:30:00Z')], ['r', s('2026-12-02T23:30:00Z')]]);
  check('a day is the last commit of that day in Ljubljana time', m.get('2026-12-02') === 'q' && m.get('2026-12-03') === 'r', JSON.stringify([...m]));

  const z = G.zapolni(new Map([['2026-11-08', { proge: 10, avti: 40, imaAvte: true }], ['2026-11-11', { proge: 14, avti: 41, imaAvte: true }]]), '2026-11-12');
  check('the days in between take the previous state, up to the given day', z.length === 5 && z[2].proge === 10 && z[4].proge === 14, z.map(p => p.dan + ':' + p.proge).join(' '));

  const ip = G.idealna(z, 'proge');
  check('the ideal line starts at the state of the decision day (9. 11.) and reaches 70 on 23. 12.', ip.od === '2026-11-09' && ip.na('2026-11-09') === 10 && ip.na('2026-12-23') === 70 && ip.na('2026-11-08') === null && Math.abs(ip.na('2026-11-30') - (10 + 60 * 21 / 44)) < 1e-9);

  const svg = G.svg(z);
  check('the SVG: two panels, a line each, the ideal lines, the goals, dark mode', /^<svg/.test(svg) && (svg.match(/class="dej"/g) || []).length === 2 && (svg.match(/class="ideal"/g) || []).length === 2 && /cilj 70/.test(svg) && /cilj 50/.test(svg) && /prefers-color-scheme: dark/.test(svg));
  check('the table: a row a day with the ideal values', /\| 11\. 11\. 2026 \| 14 \| [\d,]+ \| 41 \|/.test(G.tabela(z)), G.tabela(z));

  // a small repository: day 1 a track and a car, day 2 a test track and a second real one
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'graf-cilja-'));
  const git = (args, env = {}) => spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', ...env } });
  const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const commit = (d) => { git(['add', '-A']); git(['commit', '-qm', d], { GIT_AUTHOR_DATE: d + 'T10:00:00Z', GIT_COMMITTER_DATE: d + 'T10:00:00Z' }); };
  git(['init', '-q', '-b', 'main']);
  w('js/tracks/a.js', "TRACK_DEFS.push({\n  id: 'a', name: 'A' });\n"); w('js/cars/x.js', "VEHICLE_DEFS.push({\n  id: 'x', cat: 'mali' });\n"); commit('2026-11-20');
  w('js/tracks/b.js', "TRACK_DEFS.push({\n  id: 'b', test: true, name: 'B' });\n"); w('js/tracks/c.js', "TRACK_DEFS.push({\n  id: 'c', name: 'C' });\n"); commit('2026-11-22');
  const r = G.iz_gita('main', dir);
  check('from git: 1 track on 20. 11., 2 on 22. 11. (the test track not), 1 car', r.get('2026-11-20').proge === 1 && r.get('2026-11-22').proge === 2 && r.get('2026-11-22').avti === 1, JSON.stringify([...r]));
  fs.rmSync(dir, { recursive: true, force: true });

  console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
