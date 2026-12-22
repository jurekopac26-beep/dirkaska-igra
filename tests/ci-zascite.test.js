// Zaščite pull requesta v CI (tools/ci-zascite.js, posel »Zaščite« v .github/workflows/tests.yml), v repozitoriju z lastnimi commiti:
// golden samo od golden.yml (avtor in zadeva), edina izjema je zapis uporabnikovega dovoljenja za eno zamrznjeno progo (testne-proge.json, kot ga
// naredi --dovoli), brez imen modelov v sporočilu, združitveni commiti se ne štejejo, izhod in sporočilo skripte.
//   node tests/ci-zascite.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const SKRIPTA = path.join(__dirname, '..', 'tools', 'ci-zascite.js');
const BOT = '41898282+github-actions[bot]@users.noreply.github.com';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-zascite-'));
const git = (args, env = {}) => {
  const r = spawnSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const commit = (sporocilo, email = 't@t') => git(['commit', '-q', '-a', '--allow-empty', '-m', sporocilo],
  { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: email });
const zagon = (osnova, glava) => spawnSync('node', [SKRIPTA, osnova, glava], { cwd: dir, encoding: 'utf8' });
const primer = (ime, pricakovano, delaj) => {   // veja iz osnove z enim commitom (ali več), preveri izhod
  git(['checkout', '-q', '-B', 'veja', 'osnova']);
  delaj();
  const r = zagon('osnova', 'veja');
  const ok = pricakovano ? r.status === 0 : r.status === 1;
  check(ime, ok, ok ? '' : `izhod ${r.status}: ${r.stderr.trim()}`);
  return r;
};
// zapis dovoljenja s pravim varovalom zamrznjenih prog (kopija tests/testne-proge.test.js v tem repozitoriju; progi »prva« in »druga«): popravek
// testa proge prva, --dovoli prva "<prošnja>", nato še sprememba seznama (dodaj), vse v enem commitu
const SEZNAM = 'tests/golden/testne-proge.json';
const varovalo = (...args) => spawnSync('node', ['tests/testne-proge.test.js', ...args], { cwd: dir, encoding: 'utf8' });
const dovoli = (dodaj = () => {}) => {
  put('tests/prva.test.js', '2\n');
  const r = varovalo('--dovoli', 'prva', 'uporabnik 22. 12. 2026: popravi test proge prva');
  if (r.status !== 0) throw new Error(`--dovoli: ${r.stderr}`);
  const s = JSON.parse(fs.readFileSync(path.join(dir, SEZNAM), 'utf8'));
  dodaj(s, s.dovoljenja[s.dovoljenja.length - 1]);
  put(SEZNAM, JSON.stringify(s, null, 1) + '\n');
  commit('Test proge prva po dovoljenju uporabnika');
};
try {
  git(['init', '-q', '-b', 'main']);
  put('tests/golden/a.json', '{}\n'); put('js/a.js', '1\n');
  put('tests/testne-proge.test.js', fs.readFileSync(path.join(__dirname, 'testne-proge.test.js'), 'utf8'));
  for (const id of ['prva', 'druga']) { put(`js/tracks/${id}.js`, `({ id: '${id}', test: true });\n`); put(`tests/${id}.test.js`, '1\n'); }
  varovalo('--dovoli', 'vse', 'osnova');
  git(['add', '-A']); commit('osnova');
  git(['tag', 'osnova']);

  primer('navaden commit brez golden in brez modela: v redu', true, () => { put('js/a.js', '2\n'); commit('Popravek\n\nCo-Authored-By: Claude <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_x'); });
  const r1 = primer('človek spremeni tests/golden: zavrnjen', false, () => { put('tests/golden/a.json', '{"a":1}\n'); commit('golden ročno'); });
  check('  napaka imenuje datoteko in golden.yml', /tests\/golden\/a\.json/.test(r1.stderr) && /golden\.yml/.test(r1.stderr), r1.stderr.trim());
  primer('golden commit golden.yml (bot, zadeva): v redu', true, () => { put('tests/golden/a.json', '{"a":2}\n'); commit('golden: osvežitev (Actions)', BOT); });
  primer('bot, a druga zadeva: zavrnjen', false, () => { put('tests/golden/a.json', '{"a":3}\n'); commit('nekaj drugega', BOT); });
  primer('zadeva golden.yml, a človek: zavrnjen', false, () => { put('tests/golden/a.json', '{"a":4}\n'); commit('golden: osvežitev (Actions)'); });
  primer('nova datoteka v tests/golden/podmapa od človeka: zavrnjen', false, () => { put('tests/golden/p/b.json', '{}\n'); git(['add', '-A']); commit('nova golden'); });
  primer('bot spremeni samo druge datoteke: v redu', true, () => { put('js/a.js', '5\n'); commit('golden: osvežitev (Actions)', BOT); });

  // edina izjema (uporabnik, 22. 12. 2026): zapis dovoljenja za eno zamrznjeno progo; vse drugo v tests/golden ostane zaklenjeno
  primer('zapis dovoljenja za eno zamrznjeno progo (--dovoli): v redu', true, () => dovoli());
  check('  in varovalo zamrznjenih prog je s tem zapisom zeleno', varovalo().status === 0, varovalo().stdout.trim().split('\n').pop());
  for (const [ime, zakajNe, dodaj] of [
    ['še drug posnetek v tests/golden', /drugo datoteko/, () => put('tests/golden/a.json', '{"a":5}\n')],
    ['prstni odtis brez dovoljenja', /eno dovoljenje/, (s) => s.dovoljenja.pop()],
    ['dve dovoljenji', /eno dovoljenje/, (s, d) => s.dovoljenja.push({ ...d, proga: 'druga' })],
    ['spremenjeno staro dovoljenje', /eno dovoljenje/, (s) => { s.dovoljenja[0].razlog = 'drugo'; }],
    ['odtis druge proge', /js\/tracks\/druga\.js/, (s) => { s.datoteke['js/tracks/druga.js'] = '0'; }],
    ['izbrisan odtis druge proge', /tests\/druga\.test\.js/, (s) => { delete s.datoteke['tests/druga.test.js']; }],
    ['dovoljenje za vse proge', /eno progo/, (s, d) => { d.proga = 'vse'; }],
    ['dovoljenje brez prošnje', /prošnje/, (s, d) => { d.razlog = ' '; }],
    ['dovoljenje brez datuma', /datuma/, (s, d) => { delete d.datum; }],
    ['proga umaknjena s seznama', /seznam prog/, (s) => s.proge.shift()],
  ]) {
    const r = primer(`zapis dovoljenja, a ${ime}: zavrnjen`, false, () => dovoli(dodaj));
    check('  napaka pove zakaj', zakajNe.test(r.stderr), r.stderr.trim().split('ne velja: ').pop());
  }
  primer('seznam, ki ni JSON: zavrnjen', false, () => { put(SEZNAM, '{\n'); commit('seznam'); });
  primer('izbrisan seznam: zavrnjen', false, () => { git(['rm', '-q', SEZNAM]); commit('brez seznama'); });

  const r2 = primer('Co-Authored-By z modelom (Opus): zavrnjen', false, () => { put('js/a.js', '6\n'); commit('Popravek\n\nCo-Authored-By: Claude Opus 4 <noreply@anthropic.com>'); });
  check('  napaka imenuje model', /Opus/.test(r2.stderr), r2.stderr.trim());
  for (const ime of ['Sonnet 5.5', 'haiku', 'Fable 5.2']) {
    primer(`model »${ime}« v sporočilu: zavrnjen`, false, () => { put('js/a.js', ime + '\n'); commit(`Popravek\n\nCo-Authored-By: Claude ${ime} <noreply@anthropic.com>`); });
  }
  primer('model samo v starejšem od dveh commitov: zavrnjen', false, () => { put('js/a.js', 'x\n'); commit('prvi (opus)'); put('js/a.js', 'y\n'); commit('drugi'); });
  primer('beseda, ki le vsebuje ime (»sonnets«): v redu', true, () => { put('js/a.js', 'z\n'); commit('sonnets in fables'); });
  primer('združitveni commit z modelom v sporočilu se ne šteje', true, () => {
    git(['checkout', '-q', '-b', 'stranska', 'osnova']); put('js/b.js', 'b\n'); git(['add', '-A']); commit('stranska');
    git(['checkout', '-q', '-B', 'veja', 'osnova']); put('js/a.js', 'm\n'); commit('glavna');
    git(['merge', '-q', '--no-ff', '-m', 'Merge Opus', 'stranska'],
      { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' });
  });
  // brez commitov v območju: v redu; neznana osnova: izhod 2
  git(['checkout', '-q', '-B', 'veja', 'osnova']);
  check('prazno območje: v redu', zagon('osnova', 'veja').status === 0);
  check('neznana osnova: izhod 2', zagon('ni-take-veje', 'veja').status === 2);
  check('brez argumentov: izhod 2', spawnSync('node', [SKRIPTA], { encoding: 'utf8' }).status === 2);

  // delovni toki: posel Zaščite v tests.yml, oznaka posnetki v posnetki.yml
  const wf = (f) => fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', f), 'utf8');
  check('tests.yml: posel Zaščite kliče tools/ci-zascite.js na pull requestu', /zascite:[\s\S]*github\.event_name == 'pull_request'[\s\S]*node tools\/ci-zascite\.js/.test(wf('tests.yml')));
  const p = wf('posnetki.yml');
  check('posnetki.yml: samo z oznako posnetki ali ročno', /contains\(github\.event\.pull_request\.labels\.\*\.name, 'posnetki'\)/.test(p) && /workflow_dispatch:/.test(p) && /labeled/.test(p));
  check('posnetki.yml: ni zagona ob potisku na main', !/^\s{2}push:/m.test(p));

  // golden.yml: največ 2 osvežitvi hkrati (mesto iz imena veje), čakajoča se ne izgubi; vhodi gredo v ukaze samo prek env
  const g = wf('golden.yml');
  check('golden.yml: dve mesti, čakajoči zagoni v vrsti (queue: max), brez prekinitve', /% 2 \)\)" >> "\$GITHUB_OUTPUT"/.test(g)
    && /group: golden-mesto-\$\{\{ needs\.veja\.outputs\.mesto \}\}\n\s+queue: max\n\s+cancel-in-progress: false/.test(g) && (g.match(/^\s*concurrency:/gm) || []).length === 1);
  check('golden.yml: vhodi samo v env, if in concurrency, ne v ukazih', !g.split('\n').some((v) => /\$\{\{/.test(v) && !/^\s+(- )?([A-Z_]+|if|ref|mesto|group): \$?\S/.test(v)));
  const vzorec = (/"\$IZBRANE" =~ (\S+) \]\]/.exec(g) || [])[1] || '$^', sme = (v) => new RegExp(vzorec).test(v);
  check('golden.yml: vhod proge prazen ali id-ji z vejico, nič drugega', ['', 'spa', 'spa,balea,pikesg'].every(sme) && !['spa,', ',spa', 'spa balea', 'Spa', '$(id)', 'spa;ls', '--update'].some(sme), vzorec);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(bad ? `\n${bad} FAIL` : '\nvse v redu');
process.exit(bad ? 1 : 0);
