// tools/pravni-pregled.mjs, the check of .github/workflows/pravno.yml (CLAUDE.md, »Pravna varnost«): only the lines a change adds. Forbidden
// map sources (any case) and car brands / companies (whole word, as listed), the exceptions (ambiguous words, allowed paths, the marker, a rule
// sentence with »nikoli«), the parse of `git diff -U0`, and a run on a small repository of its own as the workflow runs it (--base HEAD^1):
// a finding (exit 1), the marker »pravni-pregled: dovoljeno« (0), an empty diff (0), --datoteke, a base that is not there (2).
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'pravni-pregled.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pravni-'));
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t' };
const git = (...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8', env }); if (r.status) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
// the tool reads git in its own repository root, so the run on the small repository uses a copy of the tool and its lists
const copy = (f) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(__dirname, '..', f), path.join(dir, f)); };

(async () => {
  try {
    const M = await import('file://' + TOOL), P = M.pravila();
    const kaj = (text, file = 'js/tracks/x.js') => M.preglej([{ file, line: 1, text }], P).map(n => n.kaj);
    assert.deepStrictEqual(kaj('// višine iz Google Earth'), ['Google Earth']);
    assert.deepStrictEqual(kaj('vir: https://maps.google.com/?q=1'), ['maps.google.']);
    assert.deepStrictEqual(kaj('// STREET VIEW slika'), ['STREET VIEW']);
    assert.deepStrictEqual(kaj("name: 'Ferrari rdeč'"), ['Ferrari']);
    assert.deepStrictEqual(kaj('ovinek Pirelli'), ['Pirelli']);
    assert.deepStrictEqual(kaj('kot v Gran Turismo'), ['Gran Turismo']);
    for (const ok of ['Ford čez reko', 'proga Jaguar', 'BMWX', 'ferrari', 'Copernicus DEM © Airbus', 'Microsoft ML Buildings', 'Google Play',
      'nikoli Google Maps, samo OSM', 'brez Street View']) assert.deepStrictEqual(kaj(ok), [], ok);
    assert.deepStrictEqual(kaj('Ferrari // pravni-pregled: dovoljeno'), []);
    for (const f of ['CLAUDE.md', 'docs/odlocitve.md', 'tests/imena.test.js', 'assets/maps/x.webm', 'docs/arhiv/x.md']) assert.deepStrictEqual(kaj('Ferrari in Google Maps', f), [], f);
    assert.deepStrictEqual(kaj('Ferrari', 'docs/proge/x.md'), ['Ferrari']);

    const d = M.dodane('diff --git a/a.js b/a.js\n--- a/a.js\n+++ b/a.js\n@@ -1,0 +5,2 @@\n+ena\n+dva\n@@ -9 +11 @@\n-staro\n+novo\n' +
      'diff --git a/b.js b/b.js\ndeleted file\n--- a/b.js\n+++ /dev/null\n@@ -1 +0,0 @@\n-x\n');
    assert.deepStrictEqual(d, [{ file: 'a.js', line: 5, text: 'ena' }, { file: 'a.js', line: 6, text: 'dva' }, { file: 'a.js', line: 11, text: 'novo' }]);

    for (const f of ['tools/pravni-pregled.mjs', 'tools/pravni-seznam.json', 'tests/lib/prepovedana-imena.js']) copy(f);
    const tool = (...a) => spawnSync(process.execPath, [path.join(dir, 'tools', 'pravni-pregled.mjs'), ...a], { cwd: dir, encoding: 'utf8', env });
    git('init', '-q'); git('config', 'commit.gpgsign', 'false'); git('checkout', '-q', '-b', 'main');
    fs.writeFileSync(path.join(dir, 'a.md'), 'Staro: Ferrari\n'); git('add', '-A'); git('commit', '-q', '-m', 'osnova');
    git('checkout', '-q', '-b', 'veja');
    fs.writeFileSync(path.join(dir, 'a.md'), 'Staro: Ferrari\nNovo: proga ob reki\n'); git('commit', '-qam', 'čisto');
    let r = tool('--base', 'main');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.ok(/1 vrstic, brez najdb/.test(r.stdout), r.stdout);   // the old line is not checked
    r = tool();   // merge-base with main
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    fs.writeFileSync(path.join(dir, 'a.md'), 'Staro: Ferrari\nNovo: proga ob reki\nslika iz Google Street View\n'); git('commit', '-qam', 'vir');
    r = tool('--base', 'HEAD^1');
    assert.strictEqual(r.status, 1, r.stdout); assert.ok(/a\.md:3: prepovedan vir zemljevidov/.test(r.stdout), r.stdout);
    fs.writeFileSync(path.join(dir, 'a.md'), 'Staro: Ferrari\nNovo: proga ob reki\nslika iz Google Street View\ncitat: Google Maps // pravni-pregled: dovoljeno\n'); git('commit', '-qam', 'izjema');
    r = tool('--base', 'HEAD^1');   // the marked line only
    assert.strictEqual(r.status, 0, r.stdout); assert.ok(/1 vrstic, brez najdb/.test(r.stdout), r.stdout);
    git('commit', '-q', '--allow-empty', '-m', 'prazno');
    r = tool('--base', 'HEAD^1');   // an empty diff (a pull request of only deleted lines checks nothing)
    assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.ok(/0 vrstic, brez najdb/.test(r.stdout), r.stdout);
    git('rm', '-q', 'a.md'); git('commit', '-qm', 'brisanje');
    r = tool('--base', 'HEAD^1');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.ok(/0 vrstic, brez najdb/.test(r.stdout), r.stdout);
    git('checkout', '-q', 'HEAD^1', '--', 'a.md');
    r = tool('--datoteke', 'a.md');
    assert.strictEqual(r.status, 1); assert.ok(/2 najdb/.test(r.stdout), r.stdout);
    r = tool('--base', 'nikjer'); assert.strictEqual(r.status, 2);
    console.log('OK pravni-ci');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
})();
