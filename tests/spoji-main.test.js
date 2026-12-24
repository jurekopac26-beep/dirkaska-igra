// tools/spoji-main.mjs on a small repository of its own (a temp folder, no network), the way a branch from before #271 merges main: main's
// pages carry no stamps any more, the branch's still do. A merge whose conflicts are only in content stamps (index.html), rows both
// sides added (a table in a .md), a test list both sides extended (tests/run.js; each new test where its side put it) and one real
// conflict (the same line of a .md changed on both sides). The tool resolves the mechanical ones (the page by node tools/stamp.js --merge,
// the rest by itself) and leaves only the real conflict (exit 1); without it the merge is committed (exit 0) and no page carries a stamp.
// Also: a real conflict in a page (left marked, without stamps, exit 1), a merge without conflicts that brings a stamp (taken off into
// the merge commit), a link to a deleted file (printed), a fast-forward, an up-to-date branch and uncommitted changes (exit 2). The
// generated files: js/lang.js merged pair by pair (the same key changed differently stays a conflict), README »Zasluge« made again from
// docs/zasluge after the merge, an older branch's README »Zasluge« line moved into docs/zasluge, and the frozen tracks' block of README
// »Zasluge« kept (merged three-way) when README.md conflicts, and put back when one side has lost it and README.md does not conflict
// (only a warning when that side also deleted tracks), with the same warnings when README.md does conflict. A merge that did not happen
// or a conflict without marks never ends with 0. A .md where both sides added sections, tables, rows, lists or code at the same
// place keeps its separator rows, blank lines and order, and a table or section both added is there once.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'spoji-main.mjs'), STAMP = path.join(__dirname, '..', 'tools', 'stamp.js');
const ZAS = path.join(__dirname, '..', 'tools', 'zasluge.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spoji-main-'));
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@t' };
const git = (...a) => {
  const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8', env });
  if (r.status) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const stamp = (...a) => spawnSync(process.execPath, [STAMP, ...a], { encoding: 'utf8', env: { ...env, GAME_ROOT: dir } });
const tool = (...a) => spawnSync(process.execPath, [TOOL, ...a, '--no-fetch'], { cwd: dir, encoding: 'utf8', env });
// a commit, its pages stamped (an older branch: stamp()) or without stamps (main since #271: stamp('--strip'))
const commit = (msg, ...how) => { assert.strictEqual(stamp(...how).status, 0); git('add', '-A'); git('commit', '-q', '-m', msg); };
const stamps = () => read('index.html').match(/\?v=/g) || [];
const parents = () => git('rev-list', '--parents', '-n', '1', 'HEAD').split(' ').length - 1;
const conflicted = () => git('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean);

(async () => {
try {
  git('init', '-q');
  git('config', 'commit.gpgsign', 'false');
  git('checkout', '-q', '-b', 'main');
  write('js/a.js', 'var A = 1;\n');
  write('js/b.js', 'var B = 1;\n');
  write('js/c.js', 'var C = 1;\n\n\n\n\nvar C2 = 1;\n');
  write('index.html', '<!doctype html>\n<script src="js/a.js"></script>\n<script src="js/b.js"></script>\n<script src="js/c.js"></script>\n');
  write('docs/kazalo.md', '# Kazalo\n\n| a | b |\n|---|---|\n| 1 | 2 |\n');
  write('tests/run.js', "const T = {\n  node: ['a.test.js', 'b.test.js'],\n};\nmodule.exports = T;\n");
  write('docs/x.md', 'ena\ndva\ntri\n');
  commit('osnova');   // (stamped, as main was before #271)
  git('branch', 'veja');
  git('branch', 'ff');

  // main: the stamps off, a.js, the start of c.js, a new script at the top, a changed row and a new one, a test, a line of x.md
  write('js/a.js', 'var A = 2;\n');
  write('js/c.js', 'var C = 2;\n\n\n\n\nvar C2 = 1;\n');
  write('js/m.js', 'var M = 1;\n');
  write('index.html', read('index.html').replace('<script src="js/a.js', '<script src="js/m.js"></script>\n<script src="js/a.js'));
  write('docs/kazalo.md', read('docs/kazalo.md').replace('| 1 | 2 |\n', '| 1 | 2 (main) |\n| 3 | 4 |\n'));
  write('tests/run.js', read('tests/run.js').replace("'a.test.js', ", "'a.test.js', 'main.test.js', "));
  write('docs/x.md', 'ena\nDVA (main)\ntri\n');
  commit('main', '--strip');
  assert.deepStrictEqual(stamps(), []);

  // the branch (stamped): b.js, the end of c.js, another script at the top, a row before the changed one and one at the end, another
  // test, the same line of x.md
  git('checkout', '-q', 'veja');
  write('js/b.js', 'var B = 2;\n');
  write('js/c.js', 'var C = 1;\n\n\n\n\nvar C2 = 2;\n');
  write('js/v.js', 'var V = 1;\n');
  write('index.html', read('index.html').replace('<script src="js/a.js', '<script src="js/v.js"></script>\n<script src="js/a.js'));
  write('docs/kazalo.md', read('docs/kazalo.md').replace('| 1 | 2 |\n', '| 0 | 0 |\n| 1 | 2 |\n| 5 | 6 |\n'));
  write('tests/run.js', read('tests/run.js').replace("'b.test.js'", "'b.test.js', 'veja.test.js'"));
  write('docs/x.md', 'ena\nDVA (veja)\ntri\n');
  commit('veja');

  // 1. with the real conflict: only docs/x.md is left, the rest is resolved and staged (the page without stamps already)
  let r = tool('main');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['docs/x.md'], r.stdout);
  assert.match(r.stdout, /docs\/x\.md \(1 del, vrstica 2\)/);
  assert.match(r.stdout, /Samodejno rešeno: .*index\.html/);
  assert.match(r.stdout, /Nato: node tools\/stamp\.js --strip in --check/);
  assert.ok(!/<<<<<<<|>>>>>>>/.test(read('index.html') + read('docs/kazalo.md') + read('tests/run.js')));
  assert.deepStrictEqual(stamps(), []);
  assert.strictEqual(git('diff', '--name-only', '--', 'index.html'), '', 'index.html staged');
  assert.match(read('docs/x.md'), /<<<<<<<[^\n]*\nDVA \(veja\)\n\|\|\|\|\|\|\|[^\n]*\ndva\n=======\nDVA \(main\)\n>>>>>>>/);
  git('merge', '--abort');

  // 2. without it (the branch takes main's line): merged and committed, no stamps
  write('docs/x.md', 'ena\nDVA (main)\ntri\n');
  git('commit', '-q', '-am', 'x kot main');
  r = tool('main');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(parents(), 2);
  assert.strictEqual(git('status', '--porcelain'), '');
  assert.strictEqual(stamp('--check').status, 0, 'brez žigov po spoju');
  assert.strictEqual(read('js/c.js'), 'var C = 2;\n\n\n\n\nvar C2 = 2;\n');
  assert.strictEqual(read('docs/kazalo.md'), '# Kazalo\n\n| a | b |\n|---|---|\n| 0 | 0 |\n| 1 | 2 (main) |\n| 3 | 4 |\n| 5 | 6 |\n');
  assert.match(read('tests/run.js'), /node: \['a\.test\.js', 'main\.test\.js', 'b\.test\.js', 'veja\.test\.js'\],/);   // (main's test where main put it)
  assert.strictEqual(read('index.html'), '<!doctype html>\n<script src="js/v.js"></script>\n<script src="js/m.js"></script>\n' +
    '<script src="js/a.js"></script>\n<script src="js/b.js"></script>\n<script src="js/c.js"></script>\n');
  assert.match(r.stdout, /samodejno rešeni spori: .*index\.html/);
  assert.ok(!/Pozor/.test(r.stdout), r.stdout);

  // 3. again: up to date
  const head = git('rev-parse', 'HEAD');
  r = tool('main');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(git('rev-parse', 'HEAD'), head);

  // 4. a merge without conflicts that brings a stamp (an older branch with a new script, its page stamped): into the merge commit, without it
  git('checkout', '-q', '-b', 'brez', 'main');
  write('js/a.js', 'var A = 3;\n');
  commit('brez: a.js', '--strip');
  git('checkout', '-q', '-b', 'stara', 'main');
  write('js/s.js', 'var S = 1;\n');
  write('index.html', read('index.html') + '<script src="js/s.js"></script>\n');
  commit('stara: s.js');
  assert.ok(stamps().length > 0);
  git('checkout', '-q', 'brez');
  r = tool('stara');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(parents(), 2);
  assert.strictEqual(git('status', '--porcelain'), '');
  assert.deepStrictEqual(stamps(), []);
  assert.match(read('index.html'), /<script src="js\/s\.js"><\/script>\n$/);
  assert.match(r.stdout, /Spojeno brez sporov \(stara\); žigi odstranjeni iz index\.html\./);
  assert.strictEqual(stamp('--check').status, 0, 'brez žigov po spoju brez sporov');

  // 4b. the other side deleted a file the page still links: merged, the link printed
  git('checkout', '-q', '-b', 'izbris', 'main');
  git('rm', '-q', 'js/b.js');
  git('commit', '-q', '-m', 'izbris: b.js');
  git('checkout', '-q', 'brez');
  r = tool('izbris');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /Pozor, node tools\/stamp\.js --check:\nFAIL missing file: index\.html: js\/b\.js/);

  // 4c. a real conflict in the page (the same link changed differently on both sides): left marked without stamps, nothing else
  git('checkout', '-q', '-b', 'p1', 'brez');
  write('index.html', read('index.html').replace('<script src="js/c.js"></script>', '<script src="js/c.js" defer></script>'));
  commit('p1: defer', '--strip');
  git('checkout', '-q', '-b', 'p2', 'brez');
  write('index.html', read('index.html').replace('<script src="js/c.js"></script>', '<script src="js/c.js" async></script>'));
  commit('p2: async', '--strip');
  git('checkout', '-q', 'p1');
  r = tool('p2');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['index.html']);
  assert.match(r.stdout, /index\.html \(1 del, vrstica \d+\)/);
  assert.match(read('index.html'), /<<<<<<< this branch\n[^]*defer[^]*\n=======\n[^]*async[^]*\n>>>>>>> merged in/);
  assert.deepStrictEqual(stamps(), []);
  git('merge', '--abort');

  // 4d. js/lang.js: both sides changed the same dictionary line (a pair each): both pairs kept; the same key changed differently: a conflict
  git('checkout', '-q', '-b', 'l0', 'main');
  write('js/lang.js', "var T = {\n  'a': 'A', 'b': 'B',\n};\n");
  commit('l0', '--strip');
  git('checkout', '-q', '-b', 'l1', 'l0');
  write('js/lang.js', "var T = {\n  'a': 'A', 'b': 'B', 'c': 'C',\n};\n");
  commit('l1', '--strip');
  git('checkout', '-q', '-b', 'l2', 'l0');
  write('js/lang.js', "var T = {\n  'a': 'A', 'd': 'D', 'b': 'B',\n};\n");
  commit('l2', '--strip');
  git('checkout', '-q', 'l1');
  r = tool('l2');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(read('js/lang.js'), "var T = {\n  'a': 'A', 'd': 'D', 'b': 'B', 'c': 'C',\n};\n");
  git('checkout', '-q', '-b', 'l3', 'l0');
  write('js/lang.js', "var T = {\n  'a': 'A1', 'b': 'B',\n};\n");
  commit('l3', '--strip');
  git('checkout', '-q', '-b', 'l4', 'l0');
  write('js/lang.js', "var T = {\n  'a': 'A2', 'b': 'B',\n};\n");
  commit('l4', '--strip');
  r = tool('l3');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['js/lang.js']);
  assert.match(r.stdout, /isti ključ spremenjen na obeh straneh/);
  git('merge', '--abort');

  // 4e. README »Zasluge« made from docs/zasluge: both sides add a file of their own (and one changes the text above): merged, made again
  const zas = (check) => spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { run } from ${JSON.stringify(require('url').pathToFileURL(ZAS).href)}; const r = run(${JSON.stringify(dir)}, ${!!check}); process.exit(r.ok ? 0 : 1);`], { encoding: 'utf8' });
  git('checkout', '-q', '-b', 'z0', 'main');
  write('README.md', '# Igra\n\nbesedilo\n\n## Zasluge\n');
  write('docs/zasluge/splosno.md', '- a\n');
  write('docs/zasluge/x.md', '- b\n');
  assert.strictEqual(zas().status, 0);
  commit('z0', '--strip');
  git('checkout', '-q', '-b', 'z1', 'z0');
  write('docs/zasluge/p1.md', '- p1\n');
  write('README.md', read('README.md').replace('besedilo', 'besedilo 1'));
  zas(); commit('z1', '--strip');
  git('checkout', '-q', '-b', 'z2', 'z0');
  write('docs/zasluge/p2.md', '- p2\n');
  zas(); commit('z2', '--strip');
  git('checkout', '-q', 'z1');
  r = tool('z2');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(git('status', '--porcelain'), '');
  assert.match(read('README.md'), /^# Igra\n\nbesedilo 1\n\n## Zasluge\n\n[^\n]*\n\n- a\n- p1\n- p2\n- b\n$/);
  assert.strictEqual(zas(true).status, 0, 'README »Zasluge« enak docs/zasluge');

  // 4f. a branch from before docs/zasluge (its credit a line of README »Zasluge«) merges main that has it: the line moves to docs/zasluge
  git('checkout', '-q', '-b', 'o0', 'main');
  write('README.md', '# Igra\n\n## Zasluge\n\n- a\n- b\n');
  commit('o0', '--strip');
  git('checkout', '-q', '-b', 'onov', 'o0');
  write('docs/zasluge/splosno.md', '- a\n- b\n');
  zas(); commit('onov', '--strip');
  git('checkout', '-q', '-b', 'ostar', 'o0');
  write('js/tracks/t1.js', 'var T1 = 1;\n');
  write('README.md', read('README.md') + '- c (js/tracks/t1.js)\n');
  commit('ostar', '--strip');
  r = tool('onov');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(git('status', '--porcelain'), '');
  assert.strictEqual(read('docs/zasluge/t1.md'), '- c (js/tracks/t1.js)\n');
  assert.match(r.stdout, /znova ustvarjeno: docs\/zasluge\/t1\.md/);
  assert.match(read('README.md'), /\n- a\n- b\n- c \(js\/tracks\/t1\.js\)\n$/);
  assert.strictEqual(zas(true).status, 0);

  // 4g. the frozen tracks' block of README »Zasluge« (its lines are only there, not in docs/zasluge) stays when README.md conflicts: the
  // same line above changed on both sides (a table row each side added after it, so the tool resolves it), another line of the block
  // changed on each side, one added and one taken out
  const { FROZEN_BEGIN, FROZEN_END } = await import(require('url').pathToFileURL(ZAS).href);
  const block = (...l) => [FROZEN_BEGIN, ...l, FROZEN_END].join('\n') + '\n';
  const table = (...rows) => '# Igra\n\n| a |\n|---|\n' + rows.map(x => `| ${x} |\n`).join('') + '\n## Zasluge\n\n';
  git('checkout', '-q', '-b', 'f0', 'main');
  write('docs/zasluge/splosno.md', '- a\n');
  write('README.md', table('1') + block('- f1', '- f2', '- f3', '- f4', '- f5'));
  zas(); commit('f0', '--strip');
  assert.ok(read('README.md').endsWith(block('- f1', '- f2', '- f3', '- f4', '- f5')));
  git('checkout', '-q', '-b', 'f1', 'f0');
  write('README.md', table('1', '2') + block('- f1', '- f2', '- f3', '- f4', '- f5'));
  zas(); commit('f1', '--strip');
  git('checkout', '-q', '-b', 'f2', 'f0');
  write('README.md', table('1', '3') + block('- f1', '- f2', '- f3', '- f4', '- f5'));
  zas(); commit('f2', '--strip');
  git('checkout', '-q', '-b', 'f1a', 'f1');
  r = tool('f2');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /samodejno rešeni spori: README\.md/);
  assert.ok(read('README.md').startsWith(table('1', '2', '3')), read('README.md'));
  assert.ok(read('README.md').endsWith('\n- a\n' + block('- f1', '- f2', '- f3', '- f4', '- f5')), 'zasluge zamrznjenih prog ostanejo:\n' + read('README.md'));
  assert.strictEqual(zas(true).status, 0);

  // 4h. both sides changed the block: f1 changed and f6 added here, f3 taken out and f5 changed there: all four kept
  git('checkout', '-q', '-b', 'f3', 'f1');
  write('README.md', table('1', '2') + block('- f1 (nova)', '- f2', '- f3', '- f4', '- f5', '- f6'));
  zas(); commit('f3', '--strip');
  git('checkout', '-q', '-b', 'f4', 'f2');
  write('README.md', table('1', '3') + block('- f1', '- f2', '- f4', '- f5 (nova)'));
  zas(); commit('f4', '--strip');
  git('checkout', '-q', 'f3');
  r = tool('f4');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.ok(read('README.md').endsWith('\n- a\n' + block('- f1 (nova)', '- f2', '- f4', '- f5 (nova)', '- f6')), read('README.md'));

  // 4i. the same line of the block changed differently: a real conflict, left marked inside the block with both lines
  git('checkout', '-q', '-b', 'f5', 'f1');
  write('README.md', table('1', '2') + block('- f1', '- f2 (tu)', '- f3', '- f4', '- f5'));
  zas(); commit('f5', '--strip');
  git('checkout', '-q', '-b', 'f6', 'f2');
  write('README.md', table('1', '3') + block('- f1', '- f2 (tam)', '- f3', '- f4', '- f5'));
  zas(); commit('f6', '--strip');
  git('checkout', '-q', 'f5');
  r = tool('f6');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['README.md']);
  assert.match(read('README.md'), /začetek[^\n]*\n- f1\n<<<<<<<[^\n]*\n- f2 \(tu\)\n[^]*\n- f2 \(tam\)\n>>>>>>>[^\n]*\n- f3\n- f4\n- f5\n<!-- zamrznjene-proge: konec -->\n$/);
  git('merge', '--abort');

  // 4j. a branch from before the block (its README »Zasluge« without the marks) merges main that has it: main's block stays
  git('checkout', '-q', '-b', 'g0', 'main');
  write('README.md', table('1') + '- a\n- f1\n- f2\n');
  commit('g0', '--strip');
  git('checkout', '-q', '-b', 'gnov', 'g0');
  write('docs/zasluge/splosno.md', '- a\n');
  write('README.md', table('1', '3') + block('- f1', '- f2'));
  zas(); commit('gnov', '--strip');
  git('checkout', '-q', '-b', 'gstar', 'g0');
  write('README.md', table('1', '2') + '- a\n- f1\n- f2\n');
  commit('gstar', '--strip');
  r = tool('gnov');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.ok(read('README.md').startsWith(table('1', '2', '3')), read('README.md'));
  assert.ok(read('README.md').endsWith('\n- a\n' + block('- f1', '- f2')), read('README.md'));
  assert.strictEqual(read('docs/zasluge/splosno.md'), '- a\n');
  assert.strictEqual(zas(true).status, 0);

  // 4k. one side has lost the block (an older tool dropped it) and README.md merges without a conflict, so git alone would take the loss:
  // the block of the other side is put back, also while a .js conflict keeps the merge open and also when docs/zasluge has one (then
  // »Zasluge« is not made again yet); lost on either side; a fast-forward stays as it is
  const kept = ['- f1', '- f2', '- f3', '- f4', '- f5'];
  git('checkout', '-q', '-b', 'h0', 'f0');
  write('js/x.js', 'var X = 0;\n');
  write('docs/zasluge/x.md', '- x\n');
  zas(); commit('h0', '--strip');
  const side = (name, x, lost, credit) => {
    git('checkout', '-q', '-b', name, 'h0');
    write('js/x.js', `var X = ${x};\n`);
    if (credit) write('docs/zasluge/x.md', credit);
    if (lost) write('README.md', read('README.md').replace(block(...kept), ''));
    write('js/' + name + '.js', 'var N = 1;\n');
    commit(name, '--strip');
    assert.strictEqual(read('README.md').includes(FROZEN_BEGIN), !lost);
  };
  side('hcela', 1, false); side('hbrez', 2, true); side('hbrez1', 1, true); side('hx', 2, false, '- x (tam)\n'); side('hbrezx', 1, true, '- x (tu)\n');
  const whole = (left, out) => {
    assert.deepStrictEqual(conflicted(), left, out);
    assert.ok(read('README.md').endsWith('\n' + block(...kept)), 'blok zamrznjenih prog ostane:\n' + read('README.md'));
    assert.strictEqual(read('README.md').split(FROZEN_BEGIN).length, 2, 'en sam blok');
    assert.strictEqual(git('diff', '--name-only', '--', 'README.md'), '', 'README.md staged');
    assert.match(out, /blok zamrznjenih prog vrnjen v README\.md/);
  };
  for (const [ours, other, left] of [['hbrez', 'hcela', ['js/x.js']], ['hcela', 'hbrez', ['js/x.js']],
    ['hbrezx', 'hx', ['docs/zasluge/x.md', 'js/x.js']]]) {
    git('checkout', '-q', ours);
    r = tool(other);
    assert.strictEqual(r.status, 1, r.stdout + r.stderr);
    whole(left, r.stdout);
    git('merge', '--abort');
  }
  git('checkout', '-q', 'hbrez1');   // (the same x.js on both sides: no conflict at all)
  r = tool('hcela');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  whole([], r.stdout);
  assert.strictEqual(parents(), 2);
  assert.strictEqual(git('status', '--porcelain'), '');
  assert.strictEqual(zas(true).status, 0);
  // the side without the block deleted a track since the common ancestor: only a warning, the block stays out; on either side, with an
  // open conflict too. A track deleted by the side that still has the block does not count: put back
  git('checkout', '-q', '-b', 'p0', 'h0');
  write('js/tracks/f1.js', 'var F = 1;\n');
  commit('p0', '--strip');
  const track = (name, x, lost, del) => {
    git('checkout', '-q', '-b', name, 'p0');
    write('js/x.js', `var X = ${x};\n`);
    if (lost) write('README.md', read('README.md').replace(block(...kept), ''));
    if (del) fs.unlinkSync(path.join(dir, 'js/tracks/f1.js'));
    write('js/' + name + '.js', 'var N = 1;\n');
    commit(name, '--strip');
  };
  track('pcela', 1, false, false); track('pbrez', 1, true, true); track('pbrez2', 2, true, true); track('pcelad', 1, false, true); track('pizg', 1, true, false);
  for (const [ours, other, left, back] of [['pbrez', 'pcela', [], false], ['pcela', 'pbrez', [], false], ['pbrez2', 'pcela', ['js/x.js'], false],
    ['pizg', 'pcelad', [], true]]) {
    git('checkout', '-q', '-B', 'poskus', ours);
    r = tool(other);
    assert.strictEqual(r.status, left.length ? 1 : 0, r.stdout + r.stderr);
    if (back) { whole(left, r.stdout); continue; }
    assert.deepStrictEqual(conflicted(), left, r.stdout);
    assert.ok(!read('README.md').includes(FROZEN_BEGIN), ours + ' + ' + other + ': blok ostane zunaj');
    assert.match(r.stdout, /je brisala proge \(js\/tracks\/f1\.js\); blok ni vrnjen/);
    assert.strictEqual(r.stdout.split('blok ni vrnjen').length, 2, 'eno samo opozorilo');
    if (left.length) git('merge', '--abort');
  }
  git('checkout', '-q', '-b', 'hff', 'h0');
  r = tool('hbrez');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(git('rev-parse', 'HEAD'), git('rev-parse', 'hbrez'));

  // 4l. .md files where both sides added lines at the same place: the structure stays (separator rows, blank lines, each side's order),
  // what both added is there once, a table or section both have is not doubled. [name, base, ours, theirs, merged]
  const T = (h, ...rows) => `| ${h} | b |\n|---|---|\n` + rows.map(x => `| ${x} | x |\n`).join('');
  const MD = [
    ['odseka', '# N\n\nuvod\n', `# N\n\nuvod\n\n## V\n\nbesedilo v\n\n${T('c', 3)}`, `# N\n\nuvod\n\n## M\n\nbesedilo m\n\n${T('a', 1)}`,
      `# N\n\nuvod\n\n## V\n\nbesedilo v\n\n${T('c', 3)}\n## M\n\nbesedilo m\n\n${T('a', 1)}`],
    ['vmes', '# N\n\nuvod\n\n## Konec\n\nz\n', `# N\n\nuvod\n\n## V\n\n${T('a', 3)}\n## Konec\n\nz\n`, `# N\n\nuvod\n\n## M\n\n${T('a', 1)}\n## Konec\n\nz\n`,
      `# N\n\nuvod\n\n## V\n\n${T('a', 3)}\n## M\n\n${T('a', 1)}\n## Konec\n\nz\n`],   // (the same header in two sections: two tables)
    ['vrstici', `# N\n\n${T('a', 1)}\nkonec\n`, `# N\n\n${T('a', 1, 2)}\nkonec\n`, `# N\n\n${T('a', 1, 3)}\nkonec\n`, `# N\n\n${T('a', 1, 2, 3)}\nkonec\n`],
    ['ista-tabela', '# N\n\nuvod\n', `# N\n\nuvod\n\n## T\n\n${T('a', 1, 2)}`, `# N\n\nuvod\n\n## T\n\n${T('a', 1, 3)}`, `# N\n\nuvod\n\n## T\n\n${T('a', 1, 2, 3)}`],
    ['nova-tabela', '# N\n\nuvod\n', `# N\n\nuvod\n\n${T('a', 2)}`, `# N\n\nuvod\n\n${T('a', 3)}`, `# N\n\nuvod\n\n${T('a', 2, 3)}`],
    ['druga-tabela', '# N\n\nuvod\n', `# N\n\nuvod\n\n${T('a', 2)}`, `# N\n\nuvod\n\n${T('c', 3)}`, `# N\n\nuvod\n\n${T('a', 2)}\n${T('c', 3)}`],
    ['vrstica-in-odsek', `# N\n\n${T('a', 1)}`, `# N\n\n${T('a', 1, 2)}\n## V\n\nv\n`, `# N\n\n${T('a', 1, 3)}`, `# N\n\n${T('a', 1, 2, 3)}\n## V\n\nv\n`],
    ['odsek-in-vrstica', `# N\n\n${T('a', 1)}`, `# N\n\n${T('a', 1)}\n## V\n\nv\n`, `# N\n\n${T('a', 1, 3)}`, `# N\n\n${T('a', 1, 3)}\n## V\n\nv\n`],
    ['odstavki', '# N\n\nuvod\n', '# N\n\nuvod\n\nv1\n\nskupno\n\nv2\n', '# N\n\nuvod\n\nm1\n\nskupno\n\nm2\n', '# N\n\nuvod\n\nv1\n\nm1\n\nskupno\n\nv2\n\nm2\n'],
    ['prazna-osnova', '# N\n\nstaro\n\n## Konec\n', '# N\n\n## V\n\nv\n\nv2\n\n## Konec\n', '# N\n\n## M\n\nm\n\nm2\n\n## Konec\n', null],
    ['seznam', '# N\n\n- a\n', '# N\n\n- a\n- v\n  - v1\n- s\n', '# N\n\n- a\n- m\n  - m1\n- s\n', '# N\n\n- a\n- v\n  - v1\n- m\n  - m1\n- s\n'],
    ['uvoda', '# N\n\nuvod\n', '# N\n\nuvod\n\nV:\n\n- 1\n- 2\n', '# N\n\nuvod\n\nM:\n\n- 1\n- 3\n', '# N\n\nuvod\n\nV:\n\n- 1\n- 2\n\nM:\n\n- 1\n- 3\n'],
    ['koda', '# N\n\nuvod\n', '# N\n\nuvod\n\n```\n# v\n\nend\n```\n', '# N\n\nuvod\n\n```\n# m\n\nend\n```\n', '# N\n\nuvod\n\n```\n# v\n\nend\n```\n\n```\n# m\n\nend\n```\n'],
    ['v-kodi', '```\nx\n```\n', '```\nx\nif v\n  a\nend\n```\n', '```\nx\nif m\n  a\nend\n```\n', '```\nx\nif v\n  a\nend\nif m\n  a\nend\n```\n'],
    ['pododsek', '## A\n\na\n', '## A\n\na\n\n## B\n\nb\n', '## A\n\na\n\n### A1\n\na1\n', '## A\n\na\n\n### A1\n\na1\n\n## B\n\nb\n'],
  ];
  git('checkout', '-q', '-f', '-b', 'm0', 'main');
  for (const [n, b] of MD) write(`docs/md/${n}.md`, b);
  commit('m0', '--strip');
  for (const [name, k] of [['mv', 2], ['mm', 3]]) {
    git('checkout', '-q', '-b', name, 'm0');
    for (const c of MD) write(`docs/md/${c[0]}.md`, c[k]);
    commit(name, '--strip');
  }
  git('checkout', '-q', 'mv');
  r = tool('mm');
  const left = MD.filter(c => c[4] === null).map(c => `docs/md/${c[0]}.md`);
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), left, r.stdout);   // (the same line taken out for different ones: a real conflict)
  for (const [n, , , , want] of MD) if (want !== null) assert.strictEqual(read(`docs/md/${n}.md`), want, n);
  git('merge', '--abort');

  // 4m. README.md itself in conflict and one side has lost the block: put back with a warning; the side also deleted tracks: only a
  // warning, once, also when README.md stays in conflict
  const rd = (name, from, row, lost, del) => {
    git('checkout', '-q', '-b', name, from);
    write('README.md', read('README.md').replace('| 1 |\n', row).replace(lost ? block(...kept) : '\0', ''));
    if (del) fs.unlinkSync(path.join(dir, 'js/tracks/f1.js'));
    commit(name, '--strip');
  };
  rd('rcela', 'p0', '| 1 |\n| 2 |\n', false, false); rd('rbrez', 'p0', '| 1 |\n| 3 |\n', true, false); rd('rbrisal', 'p0', '| 1 |\n| 3 |\n', true, true);
  rd('rspor', 'p0', '| 1 (tu) |\n', false, false); rd('rsporb', 'p0', '| 1 (tam) |\n', true, true);
  for (const [ours, other, left, back] of [['rcela', 'rbrez', 0, true], ['rbrez', 'rcela', 0, true], ['rcela', 'rbrisal', 0, false], ['rbrisal', 'rcela', 0, false],
    ['rspor', 'rsporb', 1, false]]) {
    git('checkout', '-q', '-B', 'poskus', ours);
    r = tool(other);
    assert.strictEqual(r.status, left, r.stdout + r.stderr);
    assert.deepStrictEqual(conflicted(), left ? ['README.md'] : [], r.stdout);
    assert.strictEqual(read('README.md').includes(FROZEN_BEGIN), back, ours + ' + ' + other);
    assert.strictEqual(r.stdout.split('Pozor').length, 2, 'eno samo opozorilo: ' + r.stdout);
    assert.match(r.stdout, back ? /blok zamrznjenih prog vrnjen v README\.md/ : /je brisala proge \(js\/tracks\/f1\.js\); blok ni vrnjen/);
    if (left) git('merge', '--abort');
  }

  // 4n. what is not merged never ends with 0. A conflict git leaves without marks (»-merge«: the file has only our side): left (1)
  git('checkout', '-q', '-b', 'n0', 'main');
  write('.gitattributes', 'docs/x.md -merge\n'); commit('n0', '--strip');
  git('checkout', '-q', '-b', 'n1', 'n0'); write('docs/x.md', 'tu\n'); commit('n1', '--strip');
  git('checkout', '-q', '-b', 'n2', 'n0'); write('docs/x.md', 'tam\n'); commit('n2', '--strip');
  r = tool('n1');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['docs/x.md']);
  assert.match(r.stdout, /docs\/x\.md: spor brez oznak/);
  git('merge', '--abort');
  // README.md deleted on one side, changed only in »Zasluge« on the other: left (1), not an empty README.md
  git('checkout', '-q', '-b', 'nr1', 'z0'); write('docs/zasluge/n.md', '- n\n'); zas(); commit('nr1', '--strip');
  git('checkout', '-q', '-b', 'nr2', 'z0'); git('rm', '-q', 'README.md'); git('commit', '-q', '-m', 'nr2');
  git('checkout', '-q', 'nr1');
  r = tool('nr2');
  assert.strictEqual(r.status, 1, r.stdout + r.stderr);
  assert.deepStrictEqual(conflicted(), ['README.md']);
  assert.match(read('README.md'), /besedilo/);
  git('merge', '--abort');
  // git set not to commit a merge (--no-commit, --squash): nothing is in the branch yet, an error (2)
  for (const n of ['k1', 'k2']) { git('checkout', '-q', '-b', n, 'main'); write('docs/' + n + '.md', n + '\n'); commit(n, '--strip'); }
  for (const [opt, msg] of [['--no-commit', /spoj je odprt/], ['--squash', /ni spojil ničesar/]]) {
    git('checkout', '-q', '-B', 'nastavitev', 'k1');
    git('config', 'branch.nastavitev.mergeOptions', opt);
    r = tool('k2');
    assert.strictEqual(r.status, 2, opt + ': ' + r.stdout + r.stderr);
    assert.match(r.stderr, msg);
    git('config', '--unset', 'branch.nastavitev.mergeOptions');
    git('reset', '-q', '--hard');
  }
  // git ended by a signal while it commits the resolved merge (no exit status): an error (2)
  git('checkout', '-q', '-B', 'poskus', 'rcela');
  const hook = path.join(dir, '.git', 'hooks', 'commit-msg');
  fs.mkdirSync(path.dirname(hook), { recursive: true });
  fs.writeFileSync(hook, '#!/bin/sh\nkill -9 $PPID\n', { mode: 0o755 });
  r = tool('rbrez');
  assert.strictEqual(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /git commit/);
  fs.unlinkSync(hook);
  fs.rmSync(path.join(dir, '.git', 'index.lock'), { force: true });
  git('merge', '--abort');

  // 5. a fast-forward: main's commits stay as they are
  git('checkout', '-q', 'ff');
  r = tool('main');
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  assert.strictEqual(git('rev-parse', 'HEAD'), git('rev-parse', 'main'));

  // 6. uncommitted changes: nothing is done
  write('js/a.js', 'var A = 9;\n');
  r = tool('main');
  assert.strictEqual(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /neshranjene spremembe/);
  console.log('OK: spoji-main reši spore v straneh (stamp.js --merge), dodanih vrsticah in seznamih testov, odstrani žige starejše veje, spoji js/lang.js po parih, znova sestavi »Zasluge«, pravi spor pusti');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
})().catch(e => { console.error(e); process.exit(1); });
