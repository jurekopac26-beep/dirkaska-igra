// Which tests `npm run test:related` picks for each file of the repository, and how long they take: a review of the test choice (RELATED,
// the names) without running a test. It reads tests/run.js's tables (everything before its argument parsing) and does not change it.
//   node tools/related-pregled.js            the table by kind of file (docs/test-related-meritev.md)
//   node tools/related-pregled.js --testi    the tests that make a related run longer than 20 min, and how many files pick each
//   node tools/related-pregled.js --datoteka js/tracks/kotor.js   one file's tests with their times
// The times are SECS of tests/run.js (GitHub's machine, every track); a cloud session takes ~2 to 2.5 times as long. The estimate of a run
// is the longer of the browser tests one after another (TEST_BROWSER_JOBS 1) and all of them over JOBS processes (JOBS, default 2: half of 4).
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const src0 = fs.readFileSync(path.join(ROOT, 'tests/run.js'), 'utf8'), cut = src0.indexOf('\nconst args = process.argv');
if (cut < 0) { console.error('tests/run.js: no »const args = process.argv« line, its tables cannot be read'); process.exit(2); }
const src = src0.slice(0, cut).replace(/^for \(const s of \[process\.stdout.*$/m, '');
const mod = { exports: {} };
new Function('require', 'module', '__dirname', 'process', src + '\nmodule.exports = { SUITES, secs, related };')(require, mod, path.join(ROOT, 'tests'), process);
const { SUITES, secs, related } = mod.exports;
const ALL = [...new Set([...SUITES.node, ...SUITES.fleet, ...SUITES.browser])];
const JOBS = Math.max(1, +process.env.TEST_JOBS || 2), MEJA = 20 * 60;

function ocena(tests) {
  const br = tests.filter(t => t.startsWith('browser/')).reduce((a, t) => a + secs(t), 0), vse = tests.reduce((a, t) => a + secs(t), 0);
  return Math.max(br, vse / JOBS);
}
const RAZREDI = [[/^js\/world-/, 'js/world-*.js'], [/^js\/tracks\//, 'js/tracks/*.js'], [/^js\/cars\//, 'js/cars/*.js'], [/^js\/missions\//, 'js/missions/*'],
  [/^js\//, 'js/ (ostalo)'], [/^css\/|^[^/]+\.html$/, 'css/, *.html'], [/^docs\/proge\//, 'docs/proge/*.md'], [/^docs\//, 'docs/ (ostalo)'],
  [/^tests\/browser\//, 'tests/browser/*'], [/^tests\//, 'tests/ (ostalo)'], [/^assets\//, 'assets/*'], [/^tools\//, 'tools/*'], [/./, 'ostalo']];
const razred = (f) => RAZREDI.find(([re]) => re.test(f))[1];
const min = (s) => Math.round(s / 60);
const args = process.argv.slice(2);

if (args[0] === '--datoteka') {
  const t = related([args[1]], ALL);
  for (const x of t) console.log(`${String(secs(x)).padStart(5)} s  ${x}`);
  console.log(`${t.length} testov, ocena ~${min(ocena(t))} min na GitHubu (${JOBS} hkrati, brskalniški po 1)`);
  process.exit(0);
}
const files = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim().split('\n');
const rows = files.map(f => { const t = related([f], ALL); return { f, t, s: ocena(t) }; });
if (args[0] === '--testi') {
  const nad = rows.filter(r => r.s > MEJA), n = {};
  for (const r of nad) for (const t of r.t) if (secs(t) >= 400) n[t] = (n[t] || 0) + 1;
  console.log(`${nad.length} od ${rows.length} datotek: ocena nad 20 min na GitHubu; testi nad 400 s v njih:`);
  for (const [t, c] of Object.entries(n).sort((a, b) => b[1] - a[1])) console.log(`${String(c).padStart(5)} datotek  ${t} (${secs(t)} s)`);
  process.exit(0);
}
const g = new Map();
for (const r of rows) { const k = razred(r.f); if (!g.has(k)) g.set(k, []); g.get(k).push(r); }
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
console.log('| Datoteke | Število | Testov (mediana) | Ocena, mediana (min) | Največ (min) | Nad 20 min |');
console.log('|---|---:|---:|---:|---:|---:|');
for (const [k, v] of [...g].sort((a, b) => b[1].length - a[1].length))
  console.log(`| ${k} | ${v.length} | ${med(v.map(r => r.t.length))} | ${min(med(v.map(r => r.s)))} | ${min(Math.max(...v.map(r => r.s)))} | ${v.filter(r => r.s > MEJA).length} |`);
console.log(`| **vse** | ${rows.length} | ${med(rows.map(r => r.t.length))} | ${min(med(rows.map(r => r.s)))} | ${min(Math.max(...rows.map(r => r.s)))} | ${rows.filter(r => r.s > MEJA).length} |`);
