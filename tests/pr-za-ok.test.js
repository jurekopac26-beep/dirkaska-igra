// tools/pr-za-ok.mjs: the list of ready PRs for the »ok«. The run state from check-runs (red wins, then running, then green), the
// conflict from mergeable, one line per PR and the summary; a run with GH_FIXTURE (no network) leaves out drafts; --dry-run.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'pr-za-ok.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-za-ok-'));
const done = (c) => ({ status: 'completed', conclusion: c });

(async () => {
  try {
    const M = await import('file://' + TOOL);
    assert.strictEqual(M.krog([]), 'ni kroga');
    assert.strictEqual(M.krog([done('success'), done('skipped')]), 'zelen');
    assert.strictEqual(M.krog([done('success'), { status: 'queued' }]), 'teče');
    assert.strictEqual(M.krog([done('failure'), { status: 'in_progress' }]), 'rdeč');
    assert.strictEqual(M.krog([done('cancelled')]), 'rdeč');
    assert.strictEqual(M.konflikt({ mergeable: false }), 'konflikt');
    assert.strictEqual(M.konflikt({ mergeable: null, mergeable_state: 'dirty' }), 'konflikt');
    assert.strictEqual(M.konflikt({ mergeable: true }), 'brez konflikta');
    assert.strictEqual(M.konflikt({ mergeable: null }), 'konflikt ?');
    const pr = { number: 7, title: 'x'.repeat(100), head: { ref: 'a/b' }, mergeable: true };
    const v = M.vrstica(pr, 'zelen');
    assert.ok(/^- 🟢 #7 x{79}… — `a\/b` — zelen, brez konflikta$/.test(v), v);
    assert.ok(/PR za »ok«: 2\*\* — zelenih 1, rdečih 1.*konfliktov 1; zelenih brez konflikta 1/.test(
      M.povzetek([{ pr, stanje: 'zelen' }, { pr: { ...pr, mergeable: false }, stanje: 'rdeč' }])));

    const fx = path.join(tmp, 'gh.json');
    fs.writeFileSync(fx, JSON.stringify({
      'repos/o/r/pulls': [{ number: 5, draft: false }, { number: 6, draft: true }, { number: 4, draft: false }],
      'repos/o/r/pulls/4': { number: 4, title: 'Proga A', head: { ref: 'dodelava/a', sha: 's4' }, mergeable: true },
      'repos/o/r/pulls/5': { number: 5, title: 'Proga B', head: { ref: 'dodelava/b', sha: 's5' }, mergeable: false },
      'repos/o/r/commits/s4/check-runs': { check_runs: [done('success')] },
      'repos/o/r/commits/s5/check-runs': { check_runs: [done('failure')] },
    }));
    const env = { ...process.env, GH_FIXTURE: fx, GITHUB_REPOSITORY: 'o/r' };
    let r = spawnSync(process.execPath, [TOOL], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(/PR za »ok«: 2\*\*/.test(r.stdout), r.stdout);
    assert.ok(/#4 Proga A — `dodelava\/a` — zelen, brez konflikta\n.*#5 Proga B — `dodelava\/b` — rdeč, konflikt/.test(r.stdout), r.stdout);
    assert.ok(!/#6/.test(r.stdout));
    r = spawnSync(process.execPath, [TOOL, '--dry-run', '4'], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0); assert.ok(/PR 4/.test(r.stdout));
    console.log('OK pr-za-ok');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})();
