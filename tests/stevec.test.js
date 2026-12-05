// tools/stevec.mjs: the 5.00 counter. Pure helpers (days by Ljubljana, merges from git log, forecast, the lines) and one run on this
// repository with GH_FIXTURE (no network): at most 5 lines, open/draft PR counted, tracks on HEAD; --dry-run makes no calls.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'stevec.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stevec-'));

(async () => {
  try {
    const M = await import('file://' + TOOL);
    assert.strictEqual(M.dan(Date.UTC(2026, 11, 4, 23, 30)), '2026-12-05');   // 0.30 in Ljubljana
    assert.strictEqual(M.slo('2026-12-05'), '5. 12. 2026');
    const z = M.zdruzitve(`${Date.UTC(2026, 11, 4, 10) / 1000}\tMerge pull request #12 from a/b\n${Date.UTC(2026, 11, 4, 11) / 1000}\tPopravek`);
    assert.deepStrictEqual(z.map(x => [x.dan, x.pr]), [['2026-12-04', 12], ['2026-12-04', null]]);
    assert.strictEqual(M.napoved('2026-12-05', 70, 70, 0), '2026-12-05');
    assert.strictEqual(M.napoved('2026-12-05', 60, 70, 0), null);
    assert.strictEqual(M.napoved('2026-12-05', 66, 70, 1), '2026-12-09');
    const v = M.vrstice({ danes: '2026-12-05', odprti: 10, osnutki: 4, vceraj: [z[0]], prog: 66, prog14: 52, zdr7: 14 });
    assert.ok(v.length <= 5);
    assert.ok(/Odprti PR: 10 \(6 pripravljenih, 4 osnutkov\)/.test(v[0]), v[0]);
    assert.ok(/4\. 12\. 2026.*1 združitev — #12/.test(v[1]), v[1]);
    assert.ok(/66 \/ 70 \(v 14 dneh \+14\)/.test(v[2]), v[2]);
    assert.ok(/70 prog ~9\. 12\. 2026/.test(v[3]) && /prazna ~8\. 12\. 2026/.test(v[3]), v[3]);
    assert.ok(/po cilju/.test(M.vrstice({ danes: '2026-12-20', odprti: 0, osnutki: 0, vceraj: [], prog: 60, prog14: 59, zdr7: 0 })[3]));

    const fx = path.join(tmp, 'gh.json');
    fs.writeFileSync(fx, JSON.stringify({ 'repos/o/r/pulls': [{ number: 1, draft: false }, { number: 2, draft: true }, { number: 3, draft: true }] }));
    const env = { ...process.env, GH_FIXTURE: fx, GITHUB_REPOSITORY: 'o/r' };
    let r = spawnSync(process.execPath, [TOOL, '--ref', 'HEAD', '--danes', '2026-12-05'], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0, r.stderr);
    const l = r.stdout.trim().split('\n');
    assert.ok(l.length <= 5, r.stdout);
    assert.ok(/Odprti PR: 3 \(1 pripravljenih, 2 osnutkov\)/.test(l[0]), l[0]);
    assert.ok(/Proge na main: \d+ \/ 70/.test(l[2]), l[2]);
    r = spawnSync(process.execPath, [TOOL, '--dry-run'], { encoding: 'utf8', env: { ...process.env, GH_FIXTURE: path.join(tmp, 'ni.json') } });
    assert.strictEqual(r.status, 0, r.stderr); assert.ok(/dry-run/.test(r.stdout));
    console.log('OK stevec');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})();
