// tools/pred-po.mjs: before/after pictures for one track and one branch. The plan (arguments, scratch folders outside the repository,
// the call to tools/shot.mjs with the chase camera), bad arguments (exit 2) and --dry-run; no browser, no git archive.
'use strict';
const { spawnSync } = require('child_process');
const path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'pred-po.mjs');

(async () => {
  try {
    const M = await import('file://' + TOOL);
    const p = M.nacrt(['medeu', 'dodelava/medeu', '--m', '0,900', '--velika'], '/tmp/x');
    assert.strictEqual(p.proga, 'medeu'); assert.strictEqual(p.veja, 'dodelava/medeu'); assert.strictEqual(p.pred, 'origin/main');
    assert.strictEqual(p.out, path.join('/tmp/x', 'pred-po', 'medeu-dodelava_medeu'));
    assert.strictEqual(p.poDir, path.join('/tmp/x', 'pred-po', '_po-medeu-dodelava_medeu'));
    assert.deepStrictEqual(p.shot, ['medeu', '--m', '0,900', '--pred', 'origin/main', '--out', p.out, '--velika']);
    const q = M.nacrt(['spa', 'veja', '--pred', 'abc123', '--out', 'slike', '--dry-run'], '/tmp/x');
    assert.ok(q.dry); assert.strictEqual(q.pred, 'abc123'); assert.strictEqual(q.out, path.resolve('slike'));
    for (const bad of [[], ['spa'], ['spa', 'veja', 'odvec'], ['s p', 'veja'], ['spa', 'veja', '--m', '1;2']]) assert.ok(M.nacrt(bad).napaka, bad.join(' '));
    // the shot tool really uses the chase camera (CLAUDE.md, »Grafika«)
    assert.ok(/chase/.test(require('fs').readFileSync(path.join(__dirname, '..', 'tools', 'shot.mjs'), 'utf8')));
    let r = spawnSync(process.execPath, [TOOL, 'medeu', 'dodelava/medeu', '--dry-run'], { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(/tools\/shot\.mjs medeu --m 0 --pred origin\/main/.test(r.stdout) && /ne v repozitorij/.test(r.stdout), r.stdout);
    r = spawnSync(process.execPath, [TOOL], { encoding: 'utf8' });
    assert.strictEqual(r.status, 2); assert.ok(/uporaba/.test(r.stdout));
    console.log('OK pred-po');
  } catch (e) { console.error(e); process.exitCode = 1; }
})();
