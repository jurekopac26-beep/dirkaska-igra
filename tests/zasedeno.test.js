// tools/zasedeno.mjs (O-7-5, O-7-12): the account of a PR (label, then branch prefix), a theme in PR titles and branches, the open PRs
// that change the same files (the shared files of O-7-13 apart), and the whole run on a data file (--podatki, no gh, no network) with
// its exit codes: 1 taken, 0 free.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'zasedeno.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zasedeno-'));

(async () => {
  try {
    const M = await import('file://' + TOOL);
    assert.strictEqual(M.accountOf({ labels: [{ name: 'v-delu:biketraveler' }], head: 'partyslo/x' }), 'biketraveler');
    assert.strictEqual(M.accountOf({ labels: ['račun:croatiadata'], head: 'x' }), 'croatiadata');
    assert.strictEqual(M.accountOf({ labels: [], head: 'partyslo/proge-furka' }), 'partyslo');
    assert.strictEqual(M.accountOf({ labels: [], head: 'claude/abc' }), '?');
    assert.ok(M.matchTopic('Furka: gozd po virih', ['furka']));
    assert.ok(M.matchTopic('biketraveler/balea-sneg', ['Bâlea', 'sneg']));
    assert.ok(!M.matchTopic('Furka', ['furka', 'sneg']));
    assert.ok(!M.matchTopic('Furka', []));

    const data = {
      prs: [
        { number: 10, title: 'Furka: gozd', head: 'partyslo/furka', draft: true, labels: ['v-delu:partyslo'], files: ['js/tracks/furka.js', 'README.md'] },
        { number: 11, title: 'Pravila', head: 'pravila/7-12', draft: false, labels: [], files: ['CLAUDE.md', 'docs/vrsta.md'] },
        { number: 12, title: 'Trki M2', head: 'croatiadata/trki-m2', draft: true, labels: ['račun:croatiadata'], files: ['js/core.js'] },
      ],
      branches: ['main', 'partyslo/furka', 'biketraveler/furka-sneg', 'croatiadata/trki-m2'],
    };
    const t = M.byTopic(data.prs, data.branches, ['furka']);
    assert.deepStrictEqual(t.prs.map(p => p.number), [10]);
    assert.deepStrictEqual(t.branches, ['biketraveler/furka-sneg']);   // (a branch with a PR is listed with its PR)
    const f = M.byFiles(data.prs, ['js/tracks/furka.js', 'CLAUDE.md', 'js/core.js'], 'croatiadata/trki-m2');
    assert.deepStrictEqual(f.taken.map(x => x.pr.number), [10]);   // (#12 is this branch's own PR)
    assert.deepStrictEqual(f.shared.map(x => x.pr.number), [11]);

    const file = path.join(dir, 'podatki.json'); fs.writeFileSync(file, JSON.stringify(data));
    const run = (...a) => spawnSync(process.execPath, [TOOL, '--podatki', file, ...a], { encoding: 'utf8' });
    let r = run('furka');
    assert.strictEqual(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /#10 osnutek · partyslo · partyslo\/furka/);
    assert.match(r.stdout, /veja biketraveler\/furka-sneg · biketraveler · brez PR/);
    assert.match(r.stdout, /ZASEDENO/);
    r = run('--datoteke', 'js/core.js,docs/x.md');
    assert.strictEqual(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /#12 osnutek · croatiadata/);
    r = run('--datoteke', 'CLAUDE.md,js/tracks/livorno.js');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);   // (only a shared file: Združevanje's, O-7-13)
    assert.match(r.stdout, /skupne datoteke \(O-7-13, samo Združevanje\): #11/);
    assert.match(r.stdout, /PROSTO\./);
    r = run('kanaba', '--brez-datotek');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /prosto: ni PR ne vej/);
    console.log('OK zasedeno: račun, tema, datoteke, izpis in izhodne kode');
  } catch (e) { console.error('FAIL', e.stack || e); process.exitCode = 1; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
})();
