// tools/prekrivanje.mjs: open PRs that edit the same files. Shared files (README.md, docs/*.md, tests/run.js, …) are listed apart and do
// not count; the output; a run with --datoteke and GH_FIXTURE (no network): exit 1 on overlap, 0 without; --dry-run; no arguments: exit 2.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'prekrivanje.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prekrivanje-'));

(async () => {
  try {
    const M = await import('file://' + TOOL);
    for (const f of ['README.md', 'docs/vrsta.md', 'tests/run.js', 'js/lang.js', 'tests/golden/perf.json']) assert.ok(M.skupna(f), f);
    for (const f of ['docs/proge/spa.md', 'js/tracks/spa.js', 'tests/spa.test.js']) assert.ok(!M.skupna(f), f);
    const prs = [
      { number: 3, title: 'A', ref: 'a', files: ['js/tracks/spa.js', 'README.md'] },
      { number: 4, title: 'B', ref: 'b', files: ['README.md', 'tests/run.js'] },
      { number: 5, title: 'C', ref: 'c', files: ['js/car.js'] },
    ];
    const r0 = M.prekrivanje(['js/tracks/spa.js', 'README.md', 'tests/run.js'], prs);
    assert.deepStrictEqual(r0.prave.map(x => [x.pr.number, x.files]), [[3, ['js/tracks/spa.js']]]);
    assert.deepStrictEqual(r0.skupne.map(x => x.pr.number), [4]);
    const l = M.izpis(['x'], r0, 'Veja v');
    assert.ok(/prekrivanje z 1 odprtimi PR \(\+1 samo v skupnih datotekah\)/.test(l[0]), l[0]);
    assert.ok(/^- #3 A \(`a`\): js\/tracks\/spa\.js$/.test(l[1]), l[1]);
    assert.ok(/Samo skupne datoteke \(1 PR\): README\.md 1 PR, tests\/run\.js 1 PR\./.test(l[2]), l[2]);

    const fx = path.join(tmp, 'gh.json');
    fs.writeFileSync(fx, JSON.stringify({
      'repos/o/r/pulls': [{ number: 3, title: 'A', head: { ref: 'a' } }, { number: 5, title: 'C', head: { ref: 'c' } }],
      'repos/o/r/pulls/3/files': [{ filename: 'js/tracks/spa.js' }], 'repos/o/r/pulls/5/files': [{ filename: 'js/car.js' }],
    }));
    const env = { ...process.env, GH_FIXTURE: fx, GITHUB_REPOSITORY: 'o/r' };
    let r = spawnSync(process.execPath, [TOOL, '--datoteke', 'js/tracks/spa.js,docs/proge/spa.md'], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 1, r.stderr + r.stdout); assert.ok(/#3 A/.test(r.stdout) && !/#5/.test(r.stdout), r.stdout);
    r = spawnSync(process.execPath, [TOOL, '--datoteke', 'js/tracks/koli.js'], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0, r.stderr); assert.ok(/prekrivanje z 0 odprtimi PR/.test(r.stdout), r.stdout);
    r = spawnSync(process.execPath, [TOOL, '--datoteke', 'a.js', '--dry-run'], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0); assert.ok(/dry-run/.test(r.stdout));
    r = spawnSync(process.execPath, [TOOL], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 2);
    console.log('OK prekrivanje');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})();
