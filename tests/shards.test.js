// The shares of the test runner (tests/run.js --shard k/n; GitHub runs the browser tests in 15 shares on 15 machines at once, see
// .github/workflows/tests.yml): for every suite and 1-15 shares each test in exactly one share, none left out; the browser tests' shares
// as many as the workflow's (its matrix and its --shard k/n) and about as long as each other (by run.js's SECS); every browser test that
// takes long (over 4 min) has its time in SECS, and SECS names only tests in the list; a bad --shard stops with an error, never runs
// everything. --related (npm run test:related): the tests of the files given (--files) by their names and RELATED; --quiet: a passing test
// prints nothing, the summary how many passed. --koda: the code's fingerprint, the same when only documents (.md) change, not when the code
// or a .md a test reads (KODA_MD) does; every .md a test reads by its name is in KODA_MD. --dokumenti: the tests that read .md files they do
// not name (MD_TESTS), every test that lists the repository's files among them, each in a suite too, and GitHub's job Dokumenti runs them.
// The suites from the folders (tests/lib/nabor.js): every test file in exactly one suite or in none with its reason. Hitri krog stops when
// the list of its share fails, and has 1-8 or 12 shares by their times (tests.yml).
//   node tests/shards.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RUN = path.join(__dirname, 'run.js');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
// (the shares as one test at a time deals them, whatever the session's TEST_JOBS and TEST_BROWSER_JOBS; par: as tests.yml's browser job, two at once)
// (nor the choice of tracks and cars the outer tests/run.js made for its own round, Hitri krog: with PERF_ONLY the phone budget is one long test
// instead of two halves, and the shares counted here would be another round's: #2318 and #2319, 25. 12. 2026)
const cisto = () => { const env = { ...process.env }; for (const k of ['TEST_JOBS', 'TEST_BROWSER_JOBS', 'PROGE', 'AVTI', 'PERF_ONLY', 'PERF_TEZKE', 'PERF_DVA', 'MEM_PROG', 'OGRAJE_PROGE', 'OGRAJE_TRI']) delete env[k]; return env; };
const run = (...a) => spawnSync(process.execPath, [RUN, ...a], { encoding: 'utf8', env: cisto() });
const par = (...a) => spawnSync(process.execPath, [RUN, ...a], { encoding: 'utf8', env: { ...cisto(), TEST_JOBS: '2', TEST_BROWSER_JOBS: '2' } });
const lines = (r) => r.stdout.trim().split('\n').filter(Boolean);

// 1. every suite, 1-15 shares: each test in exactly one share
{
  const out = [];
  for (const suite of ['node', 'fleet', 'browser']) {
    const all = lines(run(suite, '--list'));
    for (let k = 1; k <= 15; k++) {
      let got = [];
      for (let j = 1; j <= k; j++) got = got.concat(lines(run(suite, '--shard', `${j}/${k}`, '--list')).slice(1));
      const ok = all.length > 0 && got.length === all.length && new Set(got).size === got.length && all.every(f => got.includes(f));
      if (!ok) {
        const miss = all.filter(f => !got.includes(f)), extra = got.filter(f => !all.includes(f)), dup = got.filter((f, i) => got.indexOf(f) !== i);
        out.push(`${suite} in ${k}: ${got.length} of ${all.length}${miss.length ? ', missing ' + miss.slice(0, 3).join(' ') : ''}${extra.length ? ', not in the whole list ' + extra.slice(0, 3).join(' ') : ''}${dup.length ? ', twice ' + dup.slice(0, 3).join(' ') : ''}`);
      }
    }
  }
  check('every suite in 1-15 shares: each test in exactly one share, none left out', !out.length, out.join('; ') || 'node, fleet, browser');
}

// 2. the browser tests in as many shares as on GitHub (each job's matrix 1..n, its --shard k/n and its name k/n: the full suite's, browser,
// the short round's, kratek-brskalnik, and the vehicles', fleet): the full suite's about as long as each other
{
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'tests.yml'), 'utf8');
  const deli = (id) => {
    const j = (new RegExp(`\\n  ${id}:\\n([\\s\\S]*?)(?=\\n  [\\w-]+:\\n|$)`).exec(wf) || [])[1] || '';
    const mat = /shard: \[([\d, ]+)\]/.exec(j), arg = /--shard \$\{\{ matrix\.shard \}\}\/(\d+)/.exec(j), name = /(?:^|\n)    name: [^\n]*\$\{\{ matrix\.shard \}\}\/(\d+)\)/.exec(j);
    const ks = mat ? mat[1].split(',').map(Number) : [], n = arg ? +arg[1] : 0;
    return { n, ok: n > 1 && ks.join() === Array.from({ length: n }, (_, i) => i + 1).join() && !!name && +name[1] === n, txt: `${id}: matrix [${ks.join(', ')}], --shard k/${arg ? arg[1] : '?'}, name k/${name ? name[1] : '?'}` };
  };
  const B = deli('browser'), K = deli('kratek-brskalnik'), V = deli('fleet'), n = B.n;
  check('the workflow\'s browser shares agree (the full suite\'s job, the short round\'s and the fleet\'s): the matrix 1..n, --shard k/n and the job\'s name k/n', B.ok && K.ok && V.ok, `${B.txt}; ${K.txt}; ${V.txt}`);
  const head = lines(run('browser', '--shard', `1/${n || 4}`, '--list'))[0] || '', m = /the shares: ([\d, ]+) min/.exec(head), mins = m ? m[1].split(', ').map(Number) : [];
  check(`the browser tests in ${n} shares about as long as each other (the longest at most 15 % over the mean)`, n > 1 && mins.length === n && Math.max(...mins) <= 1.15 * mins.reduce((a, b) => a + b, 0) / n, head);
  // two at once (TEST_BROWSER_JOBS 2, tests.yml): still each test in exactly one share, the long alone ones (memory, memory2) each in a
  // share of its own (the longest first: shares 1-3), and no share longer than the longest of them or 15 % over the mean
  const all = lines(run('browser', '--list')), got = [], alone = ['browser/memory.test.mjs', 'browser/memory2.test.mjs'];
  let pmins = [], solo = true;
  for (let k = 1; k <= (n || 4); k++) {
    const [h, ...fs_] = lines(par('browser', '--shard', `${k}/${n || 4}`, '--list'));
    if (k === 1) pmins = (/the shares: ([\d, ]+) min/.exec(h) || [, ''])[1].split(', ').map(Number);
    if (fs_.some(f => alone.includes(f)) && fs_.length > 1) solo = false;
    got.push(...fs_);
  }
  const once = got.length === all.length && all.every(f => got.filter(g => g === f).length === 1), mean = pmins.reduce((a, b) => a + b, 0) / pmins.length;
  check(`two at once: the browser tests in ${n} shares, each in one, the alone ones by themselves, the longest share at most the longest alone test or 15 % over the mean`,
    once && solo && pmins.length === n && Math.max(...pmins) <= Math.max(1.15 * mean, ...pmins.slice(0, 3)), `shares ${pmins.join(', ')} min`);
}

// 3. SECS: every long browser test has its time; no name in it that is not in the list (a renamed or dropped test)
{
  const src = fs.readFileSync(RUN, 'utf8'), secs = [...src.slice(src.indexOf('const SECS = {'), src.indexOf('};', src.indexOf('const SECS = {'))).matchAll(/'([^']+)': (\d+)/g)].map(m => [m[1], +m[2]]);
  const list = lines(run('browser', '--list')), stray = secs.filter(([f]) => !list.includes(f)).map(([f]) => f);
  const big = ['browser/memory.test.mjs', 'browser/perf.test.mjs', 'browser/smoke.test.mjs', 'browser/gfx.test.mjs', 'browser/world.test.mjs'].filter(f => !secs.some(([g, s]) => g === f && s > 240));
  check('SECS names only tests in the browser list and has the long ones (memory, perf, smoke, gfx, world: over 4 min)', secs.length > 0 && !stray.length && !big.length, `${secs.length} times${stray.length ? ', not in the list: ' + stray.join(', ') : ''}${big.length ? ', missing or short: ' + big.join(', ') : ''}`);
}

// 4. a bad --shard: an error (exit 2), nothing run
{
  const res = ['0/4', '5/4', '2', 'x/y', ''].map(a => { const r = a ? run('browser', '--shard', a, '--list') : run('browser', '--shard'); return { a, st: r.status, out: r.stdout.trim() }; });
  check('a bad --shard (0/4, 5/4, 2, x/y, none) stops with an error, runs nothing', res.every(r => r.st === 2 && !r.out), res.map(r => `"${r.a}" exit ${r.st}`).join(', '));
}

// 5. --related: the tests of the files changed
{
  const rel = (files) => { const r = run('--related', '--files', files, '--list'); return r.status === 0 ? lines(r).slice(1) : ['exit ' + r.status]; };
  const cases = [
    ['docs/proge/trebevic.md', ['testne-proge.test.js', 'trebevic.test.js', 'trebevic-obcestje.test.js', 'fleet.test.js', 'browser/trebevic-obcestje.test.mjs']],
    ['js/world-montreal.js', ['montreal-robniki.test.js', 'montreal.test.js', 'razdelitev.test.js', 'stamp.test.js', 'browser/gfx.test.mjs', 'browser/gfx2.test.mjs', 'browser/gfx3.test.mjs', 'browser/gfx4.test.mjs', 'browser/gfx5.test.mjs', 'browser/gfx6.test.mjs', 'browser/gledalci-beg.test.mjs', 'browser/gledalci-beg-2.test.mjs', 'browser/gledalci-beg-3.test.mjs', 'browser/gledalci-beg-4.test.mjs', 'browser/ograje.test.mjs', 'browser/world.test.mjs', 'browser/world2.test.mjs', 'browser/world3.test.mjs', 'browser/world4.test.mjs', 'browser/zima-nizka-izven-spoja.test.mjs']],
    ['js/core.js', ['barve-avtov.test.js', 'bocni-dotik.test.js', 'boks-praske.test.js', 'brez-dotika.test.js', 'celo-zidu.test.js', 'cene-nadgradenj.test.js', 'cilj-odprte-ceste.test.js', 'cisterna-poskodbe.test.js', 'debris.test.js', 'deli-stara.test.js', 'dnevnik-udrtin.test.js', 'drevo-trk.test.js', 'drsenje.test.js', 'dvoboj-tempo.test.js', 'garaza-barve.test.js', 'garaza-dedici.test.js', 'golden.test.js', 'grid.test.js', 'gume-spice.test.js', 'kariera-pot.test.js', 'kariera.test.js', 'katu.test.js', 'kronometer.test.js', 'kup-avtov.test.js', 'lestvica-preveri.test.js', 'ljudje-mesta.test.js', 'luci-stekla.test.js', 'medalje-nova.test.js', 'mehki-stik.test.js', 'spojlerji.test.js', 'menu-lens.test.js', 'montreal-robniki.test.js', 'neposkodovan.test.js', 'nova-zavijanje.test.js', 'nova.test.js', 'novi-tovornjaki.test.js', 'oblika-avta.test.js', 'odpadli-deli.test.js', 'ograje.test.js', 'oprijem.test.js', 'padec.test.js', 'pesek.test.js', 'pljusk.test.js', 'poskodbe-m3.test.js', 'poskodbe.test.js', 'potiskanje.test.js', 'promet-kolone.test.js', 'promet-pasovi.test.js', 'promet-pesci.test.js', 'promet-razbit-hitrost.test.js', 'promet-trki.test.js', 'promet-udrtina.test.js', 'promet.test.js', 'quick.test.js', 'rally.test.js', 'repro.test.js', 'resevanje-prosto.test.js', 'rivals-n.test.js', 's-ceste.test.js', 'serpentine.test.js', 'sipe-vsa-vozila.test.js', 'snovi.test.js', 'sola-vozila.test.js', 'sovoznik-glas.test.js', 'sovoznik.test.js', 'spa.test.js', 'stamp.test.js', 'predmeti.test.js', 'start.test.js', 'tekmeci-nadgradnja.test.js', 'tekmeci-razred.test.js', 'tekmeci-videz.test.js', 'tekmeci-zanos.test.js', 'teza.test.js', 'traffic.test.js', 'trki.test.js', 'udrtina-smer.test.js', 'umazane-gume.test.js', 'vleka-privzeta.test.js', 'vnos.test.js', 'weather.test.js', 'zaviranje.test.js', 'zgumirana-linija.test.js', 'cisterna.test.js', 'rezervna-kolesa.test.js', 'videz.test.js', 'zrcalni.test.js', 'browser/aipits.test.mjs', 'browser/cisterna-poskodbe.test.mjs', 'browser/garaza-povsod.test.mjs', 'browser/izbrisane-proge.test.mjs', 'browser/luci-stekla.test.mjs', 'browser/ograje.test.mjs', 'browser/padec.test.mjs', 'browser/poskodbe.test.mjs', 'browser/poskodbe2.test.mjs', 'browser/promet.test.mjs', 'browser/prosti-avti.test.mjs', 'browser/repro.test.mjs', 'browser/sipe-obrobe.test.mjs', 'browser/sipe-vidne.test.mjs']],
    ['tests/browser/quick.test.mjs', ['quick.test.js', 'browser/quick.test.mjs']],   // (and the Node test of its theme)
    ['README.md', ['zasluge.test.js', 'viri.test.js', 'fleet.test.js']],
    ['tests/golden/proge/spa.json', ['golden.test.js', 'races.test.js', 'spa.test.js', 'browser/world.test.mjs', 'browser/world2.test.mjs', 'browser/world3.test.mjs', 'browser/world4.test.mjs']],
    ['tools/carshots.mjs', []],
    ['assets/maps/corner-spa.webm', ['testne-proge.test.js', 'menu-corner.test.js', 'browser/menu.test.mjs', 'browser/menu-2.test.mjs', 'browser/menu-3.test.mjs']],   // (an asset: its tests by RELATED only, not the track's by its name)
    ['docs/slike/garaza/kolibri-meni-spa.webp', []],   // (a picture in the documents: read by no test, whatever words its name has)
    ['assets/tracks/gozd.webp', ['testne-proge.test.js', 'meni-jeziki.test.js']],   // (a test track's picture: the freeze, CLAUDE.md »Testne proge«, and the menu's pictures, O-2-22)
  ];
  const off = cases.map(([f, want]) => [f, rel(f)]).filter(([f, got], i) => got.slice().sort().join() !== cases[i][1].slice().sort().join());
  check('--related --files: a file\'s tests by name (a track\'s description, a world of its own), the big shared files by RELATED, a changed test itself (and its theme\'s), the .md files the brand check; none for an unrelated tool; an asset\'s or a document\'s picture\'s by RELATED only; where the test tracks\' files are, the freeze',
    !off.length, off.map(([f, got]) => `${f}: ${got.join(', ') || 'none'}`).join('; '));
  // (a pull request of one car: the tests over every car only on it (AVTI, tests/lib/avti.js), the same tests; anything shared: every car)
  const avti = (files) => { const r = run('--related', '--files', files, '--list'), l = lines(r); return { st: r.status, ids: (/: only the cars? (.*) \(AVTI\)/.exec(l.find(s => s.includes('(AVTI)')) || '') || [])[1] || '', tests: l.filter(s => /^\S+\.test\.m?js$/.test(s)).join() }; };
  const en = [['js/cars/gad.js', 'gad'], ['js/cars/gad.js,docs/vrsta.md,docs/slike/gad.png', 'gad'], ['js/cars/gad.js,js/cars/bizon.js', 'gad, bizon'], ['js/cars/promet.js', ''], ['js/cars/cisterna.js', ''],
    ['js/cars/gad.js,js/cars/pobli-x.js', ''], ['js/cars/gad.js,js/core.js', ''], ['js/cars/gad.js,js/garage3d.js', ''], ['js/cars/gad.js,js/tracks/spa.js', ''], ['js/cars/gad.js,tests/fleet.test.js', ''], ['js/cars/nihce.js', ''],
    ['js/cars/kolibri.js,assets/cars/img/kolibri-0.webp,tests/kolibri-tyres.test.js,tests/browser/kolibri-hud.test.mjs', 'kolibri'],   // (the car's own pictures and tests)
    ['js/cars/gad.js,assets/cars/img/rally-0.webp', ''], ['js/cars/gad.js,tests/kolibri-tyres.test.js', ''], ['js/cars/gad.js,tests/lib/gad-x.js', ''], ['assets/cars/img/gad-0.webp', '']]
    .map(([f, want]) => [f, want, avti(f)]);
  check('--related --files: only cars\' own files (js/cars/<id>.js, its pictures and tests) and documents: the tests over every car only on them (AVTI), the same tests; the traffic, the tanker, an add-on, shared code, a track, another car\'s or a shared test or picture, a missing file: every car',
    en.every(([, want, g]) => g.st === 0 && g.ids === want) && en[0][2].tests === avti('js/cars/gad.js,js/cars/nihce.js').tests && ['deli.test.js', 'fleet.test.js', 'browser/garage.test.mjs', 'browser/garage-2.test.mjs', 'browser/garage-3.test.mjs', 'browser/garage-4.test.mjs', 'browser/garage-5.test.mjs'].every(t => en[0][2].tests.split(',').includes(t)),
    en.filter(([, want, g]) => g.st !== 0 || g.ids !== want).map(([f, want, g]) => `${f}: "${g.ids}", want "${want}"`).join('; ') || en[0][2].tests);
  {
    const tuj = spawnSync(process.execPath, [path.join(__dirname, 'deli.test.js')], { env: { ...process.env, AVTI: 'nihce' }, encoding: 'utf8' });
    check('AVTI with a car that is not there: an error, not a test over nothing', tuj.status !== 0 && /AVTI: no js\/cars/.test(tuj.stderr), `exit ${tuj.status}`);
  }
  {
    const cela = ['', '-2', '-3', '-4', '-5'].map(d => `browser/garage${d}.test.mjs`), skupna = ['garaza.html', ...fs.readdirSync(path.join(__dirname, '..', 'js')).filter(f => /^garage.*\.js$/.test(f)).map(f => 'js/' + f)];
    const sl = skupna.flatMap(f => [f, f + ',js/cars/gad.js']).map(f => [f, avti(f)]).filter(([, r]) => r.ids || !cela.every(t => r.tests.split(',').includes(t)));
    check('--related --files: the garage\'s shared code (js/garage*.js, garaza.html), alone or with a car: the whole garage, every part, no AVTI', skupna.length > 4 && !sl.length, sl.length ? JSON.stringify(sl) : skupna.join(', '));
  }
  {
    // (the garage's own sections name some cars: their part runs whole with one of them changed, V_GARAZI in tests/lib/avti.js)
    const { V_GARAZI, vGarazi } = require('./lib/avti.js'), avti_ = fs.readdirSync(path.join(__dirname, '..', 'js', 'cars')).map(f => f.replace(/\.js$/, '')), v = {}; let d = 0;
    for (const l of fs.readFileSync(path.join(__dirname, 'browser', 'garage-telo.mjs'), 'utf8').split('\n')) {
      if (/^  \S/.test(l) && !/^  \/\//.test(l)) d = 0;
      const m = /^  if \(DEL === (\d) && VSE\)/.exec(l); if (m) d = +m[1];
      if (d) for (const id of avti_) if (new RegExp(`'${id}'|\\bcars\\.${id}\\b`).test(l.replace(/(^|\s)\/\/ .*$/, ''))) (v[d] = v[d] || new Set()).add(id);
    }
    // (part 1's general sections run on the car of a fresh garage, named only outside them: the check »a fresh garage opens ...«)
    const prvi = /a fresh garage opens on the real profile[^\n]*r\.car === '(\w+)'/.exec(fs.readFileSync(path.join(__dirname, 'browser', 'garage-telo.mjs'), 'utf8'));
    if (prvi) (v[1] = v[1] || new Set()).add(prvi[1]);
    const zapis = (o) => Object.keys(o).sort().map(k => k + ': ' + [...o[k]].sort().join(' ')).join('; ');
    check('AVTI in the garage: the cars its own sections use by name, by part, are those of V_GARAZI (tests/lib/avti.js): that part runs whole when one of them has changed',
      !!prvi && Object.keys(v).length > 1 && zapis(v) === zapis(V_GARAZI) && vGarazi(4, ['gad', 'titan']) && vGarazi(1, ['levs']) && !vGarazi(4, ['gad']), zapis(v));
  }
  const r = run('--files', 'js/core.js', '--list');
  check('--files without --related: an error (exit 2)', r.status === 2);
}

// 5b. the browser fleet and garage tests in parts (fleet-telo.mjs, garage-telo.mjs; fleet.test.mjs, fleet-2.test.mjs …: a part each): every part
// a file in a suite, none too many; every vehicle in exactly one part of the fleet's; what is checked once (`DEL === n`) in a part there is
{
  const { DELI, mojDel } = require('./lib/fleet-deli.js'), C = require('./lib/core.js').loadCore(), M = (C.Core || C).MODELS.filter(m => !m.retired).map(m => m.id);
  const v = Array.from({ length: DELI }, (e, i) => mojDel(M, i + 1)), del = v.flat(), krat = M.filter(id => del.filter(q => q === id).length !== 1);
  check(`the browser fleet test in ${DELI} parts: every vehicle (${M.length}) in exactly one`, M.length > 50 && !krat.length && del.length === M.length, krat.length ? 'not in one part: ' + krat.join(', ') : v.map(l => l.length).join(' + '));
  const res = [['fleet', DELI, 'fleet'], ['garage', 5, 'browser'], ['crash', 2, 'browser'], ['garaza-klik', 3, 'browser', 'klik']].map(([ime, n, nabor, fn = ime]) => {
    const seznam = lines(run(nabor, '--list')).filter(f => new RegExp(`^browser/${ime}(-\\d+)?\\.test\\.mjs$`).test(f)), want = Array.from({ length: n }, (e, i) => `browser/${ime}${i ? '-' + (i + 1) : ''}.test.mjs`);
    const klic = want.filter((f, i) => !fs.existsSync(path.join(__dirname, f)) || !new RegExp(`^await ${fn}\\(${i + 1}\\);`, 'm').test(fs.readFileSync(path.join(__dirname, f), 'utf8')));
    const enkrat = [...fs.readFileSync(path.join(__dirname, 'browser', ime + '-telo.mjs'), 'utf8').matchAll(/\bDEL [!=]== (\d+)/g)].map(m => +m[1]);
    return { ime, ok: seznam.sort().join() === want.slice().sort().join() && !klic.length && enkrat.length > 0 && enkrat.every(d => d >= 1 && d <= n), s: `${ime}: ${seznam.length} parts, ${enkrat.length} blocks of one part${klic.length ? ', not its part: ' + klic.join(', ') : ''}` };
  });
  check('the browser fleet, garage, crash and garaza-klik tests\' parts: each a file of its own in its suite that runs its part, none missing or too many; every block of one part (DEL === n) in a part there is', res.every(q => q.ok), res.map(q => q.s).join('; '));
}

// 5c. the browser smoke test in parts (tests/lib/smoke-deli.js; smoke.test.mjs, smoke2.test.mjs …: a part each, SMOKE_DEL): every real track in
// exactly one part, none longer than ~20 min at 60 s a track (its other checks counted as tracks, DODATEK, a minute to start); every part a file
// in the browser suite that runs its part, with its time in SECS and nothing left to do in the short round (PROGA_SECS), none too many
{
  const { DELI, DODATEK, mojDel } = require('./lib/smoke-deli.js'), C = require('./lib/core.js').loadCore(), P = (C.Core || C).TRACKS.filter(d => !d.test).map(d => d.id);
  const v = Array.from({ length: DELI }, (e, i) => mojDel(P, i + 1)), del = v.flat(), krat = P.filter(id => del.filter(q => q === id).length !== 1);
  check(`the browser smoke test in ${DELI} parts: every real track (${P.length}) in exactly one, none empty`, P.length > 50 && !krat.length && del.length === P.length && v.every(l => l.length),
    krat.length ? 'not in one part: ' + krat.map(id => `${id} ${del.filter(q => q === id).length}x`).join(', ') : v.map(l => l.length).join(' + '));
  const min = v.map((l, i) => 1 + l.length + (DODATEK[i + 1] || 0));
  check('the browser smoke test\'s parts: each within ~20 min on a slow GitHub machine (60 s a track); longer: more parts (DELI)', Math.max(...min) <= 20, min.join(', ') + ' min');
  const src = fs.readFileSync(RUN, 'utf8'), telo = fs.readFileSync(path.join(__dirname, 'browser', 'smoke.test.mjs'), 'utf8'), want = v.map((l, i) => `browser/smoke${i ? i + 1 : ''}.test.mjs`);
  const vrsta = (ime) => (new RegExp(`const ${ime} = \\{([\\s\\S]*?)\\};`).exec(src) || [])[1] || '';
  const seznam = lines(run('browser', '--list')).filter(f => /^browser\/smoke\d*\.test\.mjs$/.test(f)), slabo = want.filter((f, i) => !fs.existsSync(path.join(__dirname, f))
    || (i && !new RegExp(`^process\\.env\\.SMOKE_DEL = '${i + 1}';\\nawait import\\('\\./smoke\\.test\\.mjs'\\);`, 'm').test(fs.readFileSync(path.join(__dirname, f), 'utf8')))
    || !vrsta('SECS').includes(`'${f}': `) || !vrsta('PROGA_SECS').includes(`'${f}': [`));
  check('the browser smoke test\'s parts: each a file of its own in the browser suite that runs its part (SMOKE_DEL), with its times (SECS, PROGA_SECS), none missing or too many; the test takes its tracks from mojDel',
    seznam.sort().join() === want.slice().sort().join() && !slabo.length && /mojDel\(sel, \+DEL\)/.test(telo), `${seznam.length} files${slabo.length ? ', not right: ' + slabo.join(', ') : ''}`);
}

// 5d. the world fingerprint in parts the same way (tests/lib/world-deli.js; world.test.mjs, world2.test.mjs …: a part each, WORLD_DEL)
{
  const { DELI, mojDel } = require('./lib/world-deli.js'), C = require('./lib/core.js').loadCore(), P = (C.Core || C).TRACKS.filter(d => !d.test).map(d => d.id);
  const v = Array.from({ length: DELI }, (e, i) => mojDel(P, i + 1)), del = v.flat(), krat = P.filter(id => del.filter(q => q === id).length !== 1);
  check(`the world fingerprint in ${DELI} parts: every real track (${P.length}) in exactly one, none empty`, P.length > 50 && !krat.length && del.length === P.length && v.every(l => l.length),
    krat.length ? 'not in one part: ' + krat.map(id => `${id} ${del.filter(q => q === id).length}x`).join(', ') : v.map(l => l.length).join(' + '));
  const min = v.map((l, i) => Math.round((l.length * 35 + (i ? 60 : 240)) / 60));   // (35 s a track, a minute to start; the first also reads Pikes Peak's hills)
  check('the world fingerprint\'s parts: each within ~20 min on a slow GitHub machine (35 s a track); longer: more parts (DELI)', Math.max(...min) <= 20, min.join(', ') + ' min');
  const src = fs.readFileSync(RUN, 'utf8'), telo = fs.readFileSync(path.join(__dirname, 'browser', 'world.test.mjs'), 'utf8'), want = v.map((l, i) => `browser/world${i ? i + 1 : ''}.test.mjs`);
  const vrsta = (ime) => (new RegExp(`const ${ime} = \\{([\\s\\S]*?)\\};`).exec(src) || [])[1] || '';
  const seznam = lines(run('browser', '--list')).filter(f => /^browser\/world\d*\.test\.mjs$/.test(f)), slabo = want.filter((f, i) => !fs.existsSync(path.join(__dirname, f))
    || (i && !new RegExp(`^process\\.env\\.WORLD_DEL = '${i + 1}';\\nawait import\\('\\./world\\.test\\.mjs'\\);`, 'm').test(fs.readFileSync(path.join(__dirname, f), 'utf8')))
    || !vrsta('SECS').includes(`'${f}': `) || !vrsta('PROGA_SECS').includes(`'${f}': [`));
  check('the world fingerprint\'s parts: each a file of its own in the browser suite that runs its part (WORLD_DEL), with its times (SECS, PROGA_SECS), none missing or too many; the test takes its tracks from mojDel',
    seznam.sort().join() === want.slice().sort().join() && !slabo.length && /mojDel\(all, \+DEL\)/.test(telo), `${seznam.length} files${slabo.length ? ', not right: ' + slabo.join(', ') : ''}`);
}

// 5e. the plants' species in parts the same way, in the node suite (tests/lib/vrste-deli.js; vrste.test.js, vrste-2.test.js …: a part each, VRSTE_DEL)
{
  const { DELI, mojDel } = require('./lib/vrste-deli.js'), C = require('./lib/core.js').loadCore(), P = (C.Core || C).TRACKS.filter(d => !d.test && !d.hidden).map(d => d.id);
  const v = Array.from({ length: DELI }, (e, i) => mojDel(P, i + 1)), del = v.flat(), krat = P.filter(id => del.filter(q => q === id).length !== 1);
  check(`the plants' species in ${DELI} parts: every real track (${P.length}) in exactly one, none empty`, P.length > 50 && !krat.length && del.length === P.length && v.every(l => l.length),
    krat.length ? 'not in one part: ' + krat.join(', ') : v.map(l => l.length).join(' + '));
  const want = v.map((l, i) => `vrste${i ? '-' + (i + 1) : ''}.test.js`), beri = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8'), run_ = (f) => (beri(f).match(/^\/\/ @run .*$/gm) || []).join();
  const seznam = lines(run('node', '--list')).filter(f => /^vrste(-\d+)?\.test\.js$/.test(f)), slabo = want.filter((f, i) => !fs.existsSync(path.join(__dirname, f)) || run_(f) !== run_(want[0])
    || (i && !new RegExp(`^process\\.env\\.VRSTE_DEL = '${i + 1}';\\nrequire\\('\\./vrste\\.test\\.js'\\);`, 'm').test(beri(f))));
  check('the plants\' species\' parts: each a file of its own in the node suite that runs its part (VRSTE_DEL), related to the same files, none missing or too many; the test takes its tracks from mojDel',
    seznam.sort().join() === want.slice().sort().join() && !slabo.length && /mojDel\(vse, \+DEL\)/.test(beri(want[0])), `${seznam.length} files${slabo.length ? ', not right: ' + slabo.join(', ') : ''}`);
}

// 6. --quiet: a passing test prints only its one progress line (OK [n/N] name (s)), the summary how many passed
{
  const r = run('--related', '--files', 'tools/stamp.js', '--quiet'), out = r.stdout;
  check('--quiet: only the progress line and the summary for a passing test (stamp.test.js)', r.status === 0 && !/###|^OK   (?!\[\d+\/\d+\] )/m.test(out) && /^OK   \[1\/1\] stamp\.test\.js/m.test(out) && /^1 of 1 tests passed/m.test(out), out.trim().split('\n').slice(-3).join(' | '));
}

// 6b. --related on a session's machine: the browser tests only named (GitHub runs them), none run here; --list and GitHub (GITHUB_ACTIONS): every one
{
  const env = Object.assign({}, process.env); delete env.GITHUB_ACTIONS; delete env.TEST_BRSKALNIK;
  const r = spawnSync(process.execPath, [RUN, '--related', '--files', 'temni-nacin.html', '--quiet'], { encoding: 'utf8', env }), out = r.stdout;
  check('--related here: a browser test named for GitHub, not run (temni-nacin.html: browser/darktip.test.mjs); --list still has it',
    r.status === 0 && /^browser, on GitHub .*browser\/darktip\.test\.mjs/m.test(out) && !/OK   \[|FAIL/.test(out) && lines(run('--related', '--files', 'temni-nacin.html', '--list')).slice(1).join() === 'browser/darktip.test.mjs', out.trim().split('\n').slice(-3).join(' | '));
}

// 6c. deli-pregled.test.js: one vehicle a run, so each changed vehicle with mounts is a test of its own; KOLIBRI and the parts' code: the test itself
{
  const pr = (f) => lines(run('--related', '--files', f, '--list')).filter(t => /^deli-pregled\S*\.test\.js$/.test(t)).join();
  const zel = [['js/cars/modras.js', 'deli-pregled.modras.test.js'], ['js/cars/modras.js,js/cars/gad.js,js/core.js', 'deli-pregled.modras.test.js,deli-pregled.gad.test.js'], ['js/cars/kolibri.js', 'deli-pregled.test.js'],
    ['js/deli.js,js/cars/gad.js', 'deli-pregled.test.js,deli-pregled.gad.test.js'], ['js/cars/promet.js,js/cars/pobli-x.js,js/cars/nihce.js', '']], sl = zel.map(([f, w]) => [f, w, pr(f)]).filter(([, w, g]) => g !== w);
  check('--related --files: every changed vehicle with parts (mounts) has its own look at them (deli-pregled.<id>.test.js); the traffic, an add-on, a vehicle that is gone: none', !sl.length, sl.map(([f, w, g]) => `${f}: "${g}", want "${w}"`).join('; '));
}

// 7. --koda: the code's fingerprint (in a repository of its own, a commit for each change): the same when only documents (.md) change or
// go, another when a file of code, a .md a test reads (KODA_MD), a file's mode or its name changes; with anything else an error
{
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'koda-'));
  const git = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' });
  const put = (f, txt) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), txt); };
  const fp = () => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', 'x'); const r = spawnSync(process.execPath, [RUN, '--koda'], { cwd: dir, encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim() : 'exit ' + r.status; };
  try {
    git('init', '-q');
    put('js/a.js', 'a'); put('docs/x.md', 'x'); put('README.md', 'r'); put('docs/gorske-proge.md', 'g');
    const f0 = fp();
    put('docs/x.md', 'x2'); put('README.md', 'r2'); put('docs/novo/y.md', 'y'); const f1 = fp();   // (documents changed, a new one)
    fs.rmSync(path.join(dir, 'docs/x.md')); const f2 = fp();   // (a document gone)
    put('docs/gorske-proge.md', 'g2'); const f3 = fp();   // (a .md a test reads)
    put('js/a.js', 'a2'); const f4 = fp();   // (code)
    fs.chmodSync(path.join(dir, 'js/a.js'), 0o755); const f5 = fp();   // (a file's mode)
    fs.renameSync(path.join(dir, 'js/a.js'), path.join(dir, 'js/b.js')); const f6 = fp();   // (a file's name)
    put('js/c.md.js', 'c'); const f7 = fp();   // (no .md: code)
    const differ = [f0, f3, f4, f5, f6, f7];
    check('--koda: a fingerprint (64 hex digits), the same when only documents (.md) change or go, another for code, a .md a test reads (KODA_MD), a file\'s mode or name',
      /^[0-9a-f]{64}$/.test(f0) && f1 === f0 && f2 === f0 && new Set(differ).size === differ.length, [f0, f1, f2, f3, f4, f5, f6, f7].map(f => f.slice(0, 8)).join(' '));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const r = run('--koda', '--list');
  check('--koda with anything else: an error (exit 2)', r.status === 2 && !r.stdout.trim());
}

// 8. every .md a test reads by its name (a name ending in .md on a line that reads a file) is in KODA_MD: a change to it then runs every
// test (the code's fingerprint changes), not only the documents' test; a test of MD_TESTS runs on every change of a document anyway
{
  const kodaMd = ((/const KODA_MD = \[([^\]]*)\]/.exec(fs.readFileSync(RUN, 'utf8')) || [])[1] || '').match(/'[^']+'/g) || [], base = kodaMd.map(q => path.basename(q.slice(1, -1)));
  const mdTests = (((/const MD_TESTS = \[([^\]]*)\]/.exec(fs.readFileSync(RUN, 'utf8')) || [])[1] || '').match(/'[^']+'/g) || []).map(q => q.slice(1, -1));
  const stray = [];
  for (const d of ['', 'lib', 'browser']) for (const f of fs.readdirSync(path.join(__dirname, d)).filter(f => /\.m?js$/.test(f) && !mdTests.includes(path.posix.join(d, f)))) {
    for (const l of fs.readFileSync(path.join(__dirname, d, f), 'utf8').split('\n')) {
      if (!/readFile/.test(l) || /^\s*\/\//.test(l)) continue;
      for (const m of l.matchAll(/['"`]([^'"`]*\.md)['"`]/g)) if (!base.includes(path.basename(m[1]))) stray.push(`${path.join(d, f)}: ${m[1]}`);
    }
  }
  check('every .md a test reads by its name is in KODA_MD (tests/run.js): a change to it runs every test', kodaMd.length > 0 && !stray.length, stray.join('; ') || kodaMd.join(', '));
}

// 9. every test that lists the repository's files (git ls-files, or the root's folder) reads .md files it does not name: it is in MD_TESTS
// (tests/run.js --dokumenti), which GitHub's job Dokumenti runs also when the same code has passed every test already (the code's
// fingerprint leaves the .md files out); each of MD_TESTS is in a suite as well, so a change to the code runs it with the rest
{
  const md = lines(run('--dokumenti', '--list')), all = ['node', 'fleet', 'browser'].flatMap(s => lines(run(s, '--list'))), lister = [];
  for (const d of ['', 'lib', 'browser']) for (const f of fs.readdirSync(path.join(__dirname, d)).filter(f => /\.m?js$/.test(f) && f !== 'run.js')) {
    const src = fs.readFileSync(path.join(__dirname, d, f), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
    if (/['"]ls-files['"]|readdirSync\(\s*(ROOT|REPO)\s*[,)]/.test(src)) lister.push(path.posix.join(d, f));
  }
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'tests.yml'), 'utf8'), job = (/\n  dokumenti:\n([\s\S]*?)(\n  \w[\w-]*:\n|$)/.exec(wf) || [])[1] || '';
  const stray = lister.filter(f => !md.includes(f)), lone = md.filter(f => !all.includes(f));
  check('every test that lists the repository\'s files is in MD_TESTS (tests/run.js --dokumenti), each of them in a suite too; GitHub\'s job Dokumenti runs them',
    md.length > 0 && lister.length > 0 && !stray.length && !lone.length && /node tests\/run\.js --dokumenti\b/.test(job),
    [stray.length ? 'not in MD_TESTS: ' + stray.join(', ') : '', lone.length ? 'in no suite: ' + lone.join(', ') : '', /--dokumenti/.test(job) ? '' : 'job dokumenti does not run tests/run.js --dokumenti'].filter(Boolean).join('; ') || md.join(', '));
}

// 10. the short round (tests/run.js --kratek; GitHub's for a change of only tracks, tests/lib/krog.js): every test over every track (one that
// calls trackIds) is in PO_PROGAH, each in a suite; it runs them only on the tracks named (PROGE) with the related tests of the files and the
// frozen tracks' guard: node those without the browser, browser those in it; a new track's round in the workflow's shares within ~30 min
// (PROGA_SECS: the times with these tracks); a bad --kratek an error
{
  const src = fs.readFileSync(RUN, 'utf8'), po = (((/const PO_PROGAH = \[([^\]]*)\]/.exec(src) || [])[1] || '').match(/'[^']+'/g) || []).map(q => q.slice(1, -1));
  const klic = [], all = ['node', 'fleet', 'browser'].flatMap(s => lines(run(s, '--list')));
  for (const d of ['', 'browser']) for (const f of fs.readdirSync(path.join(__dirname, d)).filter(f => /\.test\.m?js$/.test(f))) {
    if (/\btrackIds\(/.test(fs.readFileSync(path.join(__dirname, d, f), 'utf8'))) klic.push(path.posix.join(d, f));
  }
  const brez = klic.filter(f => !po.includes(f)), tuji = po.filter(f => !all.includes(f));
  check('every test over every track (it calls trackIds) is in PO_PROGAH (tests/run.js), each in a suite: the short round runs it on the tracks changed', klic.length > 0 && !brez.length && !tuji.length,
    [brez.length ? 'not in PO_PROGAH: ' + brez.join(', ') : '', tuji.length ? 'in no suite: ' + tuji.join(', ') : ''].filter(Boolean).join('; ') || po.join(', '));
  const F = 'js/tracks/balea.js,index.html,js/lang.js,tests/golden/proge/balea.json,docs/proge/balea.md,assets/tracks/balea.webp';
  const nd = lines(run('--kratek', 'balea', '--files', F, 'node', '--list')), br = lines(run('--kratek', 'balea', '--files', F, 'browser', '--list'));
  const manj = (l, b) => po.filter(f => f.startsWith('browser/') === b).concat(b ? ['browser/lang.test.mjs'] : ['testne-proge.test.js', 'balea.test.js', 'lang.test.js', 'meni-jeziki.test.js']).filter(f => !l.includes(f));
  const mn = manj(nd.slice(1), false), mb = manj(br.slice(1), true), tujci = nd.slice(1).filter(f => f.startsWith('browser/')).concat(br.slice(1).filter(f => !f.startsWith('browser/')));
  check('--kratek balea: the tests over every track, the related tests (balea.test.js, lang), the frozen tracks\' guard; node and browser apart',
    /^the short round of balea \(PROGE\)/.test(nd[0] || '') && !mn.length && !mb.length && !tujci.length, [mn.length ? 'node lacks ' + mn.join(', ') : '', mb.length ? 'browser lacks ' + mb.join(', ') : '', tujci.length ? 'in the wrong list: ' + tujci.join(', ') : ''].filter(Boolean).join('; ') || `node ${nd.length - 1}, browser ${br.length - 1}`);
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'tests.yml'), 'utf8'), k = +((/--kratek [^\n]* browser --shard \$\{\{ matrix\.shard \}\}\/(\d+)/.exec(wf) || [])[1] || 0);
  const head = lines(run('--kratek', 'balea', '--files', F, 'browser', '--shard', `1/${k || 3}`, '--list'))[1] || '', m = /the shares: ([\d, ]+) min/.exec(head), mins = m ? m[1].split(', ').map(Number) : [];
  check(`a new track's short round in the workflow's ${k} browser shares: each within 30 min on GitHub (PROGA_SECS)`, k > 1 && mins.length === k && Math.max(...mins) <= 30, head);
  const slabo = [['--kratek', '--list'], ['--kratek', 'balea', 'fleet', '--list'], ['--kratek', 'balea', '--related', '--list'], ['--kratek', 'balea', '--koda']].map(a => ({ a: a.join(' '), r: run(...a) }));
  check('a bad --kratek (no track, the fleet suite, with --related or --koda): an error (exit 2), nothing run', slabo.every(x => x.r.status === 2 && !x.r.stdout.trim()), slabo.map(x => `${x.a}: exit ${x.r.status}`).join(', '));
}

// 11. the suites from the folders (tests/lib/nabor.js): every *.test.* under tests/ in exactly one suite or in
// none with a reason, in the order of the names; in a folder of its own: what a new test says at its top (@run), and what is an error
{
  const { nabor } = require('./lib/nabor.js'), N = nabor(), all = Object.values(N.SUITES).flat(), ven = Object.keys(N.izvzeti);
  const disk = fs.readdirSync(__dirname, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => /\.test\.[^/]+$/.test(f));
  const off = disk.filter(f => all.filter(t => t === f).length + ven.filter(t => t === f).length !== 1), red = Object.values(N.SUITES).every(l => l.join() === l.slice().sort().join());
  const isti = ['node', 'fleet', 'browser'].every(s => lines(run(s, '--list')).join() === N.SUITES[s].join());
  check('every test file in exactly one suite, or in none with its reason (tests/lib/nabor.js); each suite in the order of the names', !N.napake.length && !off.length && all.length + ven.length === disk.length && red && isti,
    [...N.napake, off.length ? 'not exactly once: ' + off.join(', ') : ''].filter(Boolean).join('; ') || `node ${N.SUITES.node.length}, fleet ${N.SUITES.fleet.length}, browser ${N.SUITES.browser.length}, in none ${ven.length}`);
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'nabor-')), put = (f, t = '') => fs.writeFileSync(path.join(dir, f), t);
  try {
    fs.mkdirSync(path.join(dir, 'browser'));
    put('b.test.js', "// x\n// @run 90 s\n// @run with ^js/foo\\.js$\n'use strict';\nlet x;\n"); put('a.test.js'); put('B.test.js'); put('lib.js'); put('browser/v.test.mjs', '// @run fleet\n'); put('browser/c.test.mjs'); put('n.test.mjs', '// @run never: by hand\n');
    const g = nabor(dir, [], {});
    check('a new test: in its suite by its folder, with what the comment at its top says (@run fleet, 90 s, with, never: reason); code units, not a locale', !g.napake.length && g.SUITES.node.join() === 'B.test.js,a.test.js,b.test.js' && g.SUITES.fleet.join() === 'browser/v.test.mjs'
      && g.SUITES.browser.join() === 'browser/c.test.mjs' && g.secs['b.test.js'] === 90 && g.related.length === 1 && g.related[0][0].test('js/foo.js') && g.izvzeti['n.test.mjs'] === 'by hand', JSON.stringify(g));
    const err = (f, t, fl = [], iz = {}) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); put(f, t); const e = nabor(dir, fl, iz).napake; fs.rmSync(path.join(dir, f)); return e.length === 1; };
    const slabo = { 'the wrong folder': err('x.test.mjs', ''), 'the wrong folder (browser)': err('browser/x.test.js', ''), 'never without a reason': err('x.test.js', '// @run never:\n'), 'an unknown @run': err('x.test.js', '// @run flet\n'),
      'a subfolder': err('lib/x.test.js', ''), 'a subfolder of browser': err('browser/a/x.test.mjs', ''), 'fleet in a subfolder': err('lib/x.test.js', '// @run fleet\n'), 'another ending': err('x.test.cjs', '') && err('x.test.ts', ''),
      '@run below the top': err('x.test.js', "// x\n'use strict';\nlet x;\n// @run fleet\n"), '@run after code': err('x.test.js', 'let x; /' + '/ @run fleet\n'), '@run in a block comment': err('x.test.js', '/* @run fleet */\n') && err('x.test.js', '/*\n * @run fleet\n */\n'), '@run written otherwise': err('x.test.js', '//@run fleet\n'),
      'IZVZETI without a reason': err('x.test.js', '', [], { 'x.test.js': '' }), 'FLEET without a file': err('x.test.js', '', ['y.test.js']), 'IZVZETI without a file': err('x.test.js', '', [], { 'y.test.js': 'r' }) };
    put('lib/y.test.js', '// @run never: by hand\n');
    const vMapi = nabor(dir, [], {});
    check('a test in a subfolder with its reason: in no suite, no error', !vMapi.napake.length && vMapi.izvzeti['lib/y.test.js'] === 'by hand', vMapi.napake.join('; '));
    check('a test in no suite without a reason (also in a subfolder or with another ending), a name without a file, an unknown @run line or one not at the top: an error', Object.values(slabo).every(Boolean), Object.keys(slabo).filter(k => !slabo[k]).join(', ') || Object.keys(slabo).join(', '));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// 12. GitHub's Hitri krog counts its share's tests (tests.yml, the step del of the job hitri, run here as GitHub runs it, bash -e, in a small
// repository with a run.js of its own): an error of tests/run.js --list stops the job, it is not 0 tests and green
{
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'tests.yml'), 'utf8'), job = (/\n  hitri:\n([\s\S]*?)(\n  \w[\w-]*:\n|$)/.exec(wf) || [])[1] || '';
  const blok = (/\n      - id: del\n        run: \|\n((?: {10}.*\n|\n)+)/.exec(job) || [])[1] || '';
  const ukaz = blok.replace(/^ {10}/gm, '').replace(/\$\{\{ matrix\.shard \}\}/g, '1').replace(/\$\{\{ needs\.koda\.outputs\.delov \|\| 8 \}\}/g, '8');
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hitri-')), git = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' });
  try {
    fs.mkdirSync(path.join(dir, 'tests'));
    git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', '1');
    fs.writeFileSync(path.join(dir, 'a.js'), ''); git('add', '.'); git('commit', '-q', '-m', '2');
    const korak = (runjs) => {
      fs.writeFileSync(path.join(dir, 'tests', 'run.js'), runjs); fs.writeFileSync(path.join(dir, 'out'), '');
      const r = spawnSync('bash', ['-e', '-c', ukaz], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: path.join(dir, 'out') } });
      return { status: r.status, n: (/^n=(.*)$/m.exec(fs.readFileSync(path.join(dir, 'out'), 'utf8')) || [])[1] };
    };
    const dva = korak("console.log('share 1/8 (the shares: 1, 1 min)\\na.test.js\\nbrowser/b.test.mjs')"), nic = korak("console.log('share 1/8: nothing')");
    const pade = korak("console.error('x'); process.exit(2)"), napol = korak("console.log('a.test.js'); process.exit(1)");
    check('Hitri krog (tests.yml): two tests in the share: n=2; none: n=0, green; tests/run.js --list fails: the step fails, no n', !!blok && !/\$\{\{/.test(ukaz) && dva.status === 0 && dva.n === '2' && nic.status === 0 && nic.n === '0'
      && pade.status !== 0 && pade.n === undefined && napol.status !== 0 && napol.n === undefined, JSON.stringify({ dva, nic, pade, napol }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// 13. how many shares Hitri krog gets (tests.yml, the step d of the job Koda, run the same way; run.js gives the longest share by the number of
// shares): a pull request the fewest that stay at 20 min (or as at 8), a push 8; both 12 when the longest of 8 is over 30 min and 12 make it at
// least 5 min shorter; any error 8. And the quick round of shared code, every suite's tests in one list: in 12 shares each test in exactly one
{
  const wf = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'tests.yml'), 'utf8'), ukaz = ((/\n      - id: d\n        name: Deli Hitrega kroga\n[\s\S]*?\n        run: \|\n((?: {10}.*\n|\n)+)/.exec(wf) || [])[1] || '').replace(/^ {10}/gm, '');
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'deli-')), git = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' });
  try {
    fs.mkdirSync(path.join(dir, 'tests'));
    git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', '1');
    fs.writeFileSync(path.join(dir, 'a.js'), ''); git('add', '.'); git('commit', '-q', '-m', '2');
    // (sum: all tests' min, one: the longest test's; a share's longest is the larger of one and sum / n)
    const deli = (dogodek, sum, one) => {
      fs.writeFileSync(path.join(dir, 'tests', 'run.js'), sum ? `const n = +/--shard 1\\/(\\d+)/.exec(process.argv.join(' '))?.[1]; if (n) console.log('share 1/' + n + ': 1 of 9 tests, ~1 min on GitHub (the shares: ' + Array.from({ length: n }, (_, i) => i ? 1 : Math.round(Math.max(${one}, ${sum} / n))).join(', ') + ' min)');` : 'process.exit(2);');
      fs.writeFileSync(path.join(dir, 'out'), '');
      const r = spawnSync('bash', ['-e', '-c', ukaz], { cwd: dir, encoding: 'utf8', env: { ...process.env, DOGODEK: dogodek, GITHUB_OUTPUT: path.join(dir, 'out'), GITHUB_STEP_SUMMARY: path.join(dir, 'povzetek') } });
      const out = fs.readFileSync(path.join(dir, 'out'), 'utf8'), d = +(/^delov=(\d+)$/m.exec(out) || [])[1];
      return r.status === 0 && out.includes(`deli=[${Array.from({ length: d }, (_, i) => i + 1).join()}]\n`) ? d : `status ${r.status}: ${out}`;
    };
    const P = 'pull_request', primeri = [[P, 15, 5, 1], [P, 100, 5, 5], [P, 240, 5, 8], [P, 240, 40, 6], [P, 608, 56, 12], [P, 304, 39, 8], [P, 0, 0, 8],
      ['push', 15, 5, 8], ['push', 240, 5, 8], ['push', 608, 56, 12], ['push', 240, 40, 8], ['push', 0, 0, 8]];
    const slabo = primeri.map(([d, s, o, prav]) => [d, s, o, prav, deli(d, s, o)]).filter(([, , , prav, je]) => je !== prav);
    check('Hitri krog\'s number of shares (tests.yml): a pull request 1-8 and a push 8, both 12 over 30 min when that helps, an error 8', !!ukaz && !slabo.length, slabo.map(x => x.join(' ')).join('; ') || primeri.map(([d, s, o, prav]) => `${d} ${s}/${o}: ${prav}`).join(', '));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const cel = lines(run('--list')), got = [];
  for (let k = 1; k <= 12; k++) got.push(...lines(run('--shard', `${k}/12`, '--list')).slice(1));
  check('every test of every suite together in 12 shares: each in exactly one, none left out', cel.length > 400 && got.length === cel.length && new Set(got).size === got.length && cel.every(f => got.includes(f)), `${got.length} of ${cel.length}`);
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
