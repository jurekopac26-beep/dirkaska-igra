// Zaščite pull requesta v CI (tools/ci-zascite.js, posel »Zaščite« v .github/workflows/tests.yml), v repozitoriju z lastnimi commiti:
// vrednosti golden v glavi samo iz commita golden.yml (avtor in zadeva) ali z main, tudi čez spojitvene commite, pretvorbo stare oblike in izbris
// proge; brez imen modelov v naslovu in opisu (v sporočilih commitov samo opozorilo); izhod in sporočilo skripte.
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
const zagon = (osnova, glava, env = {}) => {   // (env brez podatkov pravega pull requesta, če test teče v Actions)
  const e = { ...process.env, PR_NASLOV: 'Naslov', PR_OPIS: '', ...env };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  return spawnSync('node', [SKRIPTA, osnova, glava], { cwd: dir, encoding: 'utf8', env: e });
};
const primer = (ime, pricakovano, delaj, env, main = 'osnova') => {   // veja iz osnove z enim commitom (ali več), preveri izhod
  git(['checkout', '-q', '-B', 'veja', 'osnova']);
  delaj();
  const r = zagon(main, 'veja', env);
  const ok = pricakovano ? r.status === 0 : r.status === 1;
  check(ime, ok, ok ? '' : `izhod ${r.status}: ${r.stderr.trim()}`);
  return r;
};
try {
  git(['init', '-q', '-b', 'main']);
  put('tests/golden/a.json', '{}\n'); put('js/a.js', '1\n');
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

  // imena modelov: naslov in opis pull requesta ustavita, sporočila commitov samo opozorijo
  const drugo = () => { put('js/a.js', '6\n'); commit('Popravek'); };
  const r2 = primer('model v opisu PR: zavrnjen', false, drugo, { PR_OPIS: 'Opis\n\nnaredil Claude Opus 4' });
  check('  napaka imenuje opis in model', /opis/.test(r2.stderr) && /Opus/.test(r2.stderr), r2.stderr.trim());
  for (const ime of ['Sonnet 5.5', 'haiku', 'Fable 5.2']) primer(`model »${ime}« v naslovu PR: zavrnjen`, false, drugo, { PR_NASLOV: `Popravek (${ime})` });
  const r3 = primer('model v sporočilu starega commita: samo opozorilo', true, () => { put('js/a.js', 'x\n'); commit('prvi\n\nCo-Authored-By: Claude Opus 4 <noreply@anthropic.com>\n::error::x'); put('js/a.js', 'y\n'); commit('drugi'); });
  check('  opozorilo imenuje commit in model, besedila commita ne izpiše', /Opozorila/.test(r3.stdout) && /Opus/.test(r3.stdout) && !/::error/.test(r3.stdout), r3.stdout.trim());
  primer('ukaz lupine v naslovu je samo besedilo', true, drugo, { PR_NASLOV: '$(touch vdor) `touch vdor`; touch vdor' });
  check('  ni bil izveden', !fs.existsSync(path.join(dir, 'vdor')));
  check('v Actions brez naslova: izhod 2', zagon('osnova', 'veja', { PR_NASLOV: undefined, GITHUB_ACTIONS: 'true' }).status === 2);
  const r4 = zagon('osnova', 'veja', { PR_NASLOV: undefined, GITHUB_ACTIONS: undefined });
  check('lokalno brez naslova: teče in pove, da naslov ni preverjen', r4.status === 0 && /nista preverjena/.test(r4.stdout), r4.stderr.trim());
  primer('beseda, ki le vsebuje ime (»sonnets«): v redu', true, drugo, { PR_NASLOV: 'sonnets in fables' });

  // golden po ključih: osnova s progama spa in ella (nova oblika), perf.json, trki.json in testne-proge.json
  const P = 'tests/golden/proge/', PERF = 'tests/golden/perf.json', TESTNE = 'tests/golden/testne-proge.json';
  const j = (f, o) => put(f, JSON.stringify(o, null, 1) + '\n');
  const beri = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const nastavi = (f, pot, v) => {   // en ključ v datoteki JSON (undefined ga izbriše)
    const o = beri(f), zadnji = pot[pot.length - 1], kje = pot.slice(0, -1).reduce((x, k) => x[k], o);
    if (v === undefined) delete kje[zadnji]; else kje[zadnji] = v;
    j(f, o);
  };
  const bot = () => { git(['add', '-A']); commit('golden: osvežitev (Actions)', BOT); };
  const clovek = (s = 'delo') => { git(['add', '-A']); commit(s); };
  const rm = (...f) => git(['rm', '-q', ...f]);
  const KDO = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  // spoji vejo; popravi() določi vsebino spora (ali spremeni spojeno), nato spojitveni commit
  const spoji = (kaj, popravi = () => {}, sporocilo = 'Merge') => {
    spawnSync('git', ['merge', '-q', '--no-ff', '--no-commit', kaj], { cwd: dir, env: { ...process.env, ...KDO } });
    popravi(); git(['add', '-A']); git(['commit', '-q', '--allow-empty', '-m', sporocilo], KDO);
  };
  git(['checkout', '-q', '-B', 'main', 'osnova']);
  for (const [id, n] of [['spa', 1], ['ella', 2]]) {
    put(`js/tracks/${id}.js`, id + '\n');
    j(`${P}${id}.json`, { sim: { [`${id}/race/cs`]: { cas: n, krogi: [n] } }, races: { [`${id}/cs`]: n, [`${id}/cs/rain`]: n }, world: { [id]: { a: n, b: n } } });
  }
  j(PERF, { spa: { c: 1 }, 'gneca-spa': { c: 1 }, ella: { c: 2 }, 'gneca-ella': { c: 2 }, 'izjema-gneca-ella-visoka': { c: 2 }, newmap: { c: 3 } });
  j('tests/golden/trki.json', { a: 1, b: 1 });
  j(TESTNE, { zamrznjeno: 'z', proge: ['ella', 'spa'], datoteke: { 'js/tracks/ella.js': 'h', 'assets/tracks/ella-rain.webp': 'h', 'js/tracks/spa.js': 'h' }, dovoljenja: [] });
  clovek('osnova golden'); git(['tag', '-f', 'osnova']);
  // main gre naprej: nova vrednost perf za spa in svet za ella
  nastavi(PERF, ['spa', 'c'], 10); nastavi(P + 'ella.json', ['world', 'ella', 'a'], 20); bot(); git(['tag', 'main2']);

  const rocno = () => { nastavi(P + 'spa.json', ['world', 'spa', 'a'], 99); clovek('ročno'); };
  const r5 = primer('ročno spremenjen ključ v proge/<id>.json: zavrnjen', false, rocno);
  check('  napaka imenuje datoteko in ključ', /proge\/spa\.json, spa:/.test(r5.stderr), r5.stderr.trim());
  primer('ročno spremenjen ključ v perf.json: zavrnjen', false, () => { nastavi(PERF, ['newmap', 'c'], 9); clovek(); });
  primer('ročno spremenjen trki.json: zavrnjen', false, () => { nastavi('tests/golden/trki.json', ['a'], 9); clovek(); });
  primer('ročna sprememba, ki jo je osvežitev prepisala: v redu', true, () => { rocno(); nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); bot(); });
  primer('ročna sprememba, ki jo je veja sama vrnila: v redu', true, () => { rocno(); nastavi(P + 'spa.json', ['world', 'spa', 'a'], 1); clovek('nazaj'); });
  primer('ročna sprememba, osvežitev je zapisala samo drug ključ iste datoteke: zavrnjen', false, () => { rocno(); nastavi(P + 'spa.json', ['races', 'spa/cs'], 5); bot(); });
  primer('ročna sprememba po osvežitvi: zavrnjen', false, () => { nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); bot(); rocno(); });
  primer('ročna sprememba po osvežitvi, nato nazaj na osveženo: v redu', true, () => { nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); bot(); rocno(); nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); clovek(); });
  primer('vrnjena starejša osvežena vrednost, ki jo je novejša prepisala: zavrnjen', false, () => { for (const n of [5, 6]) { nastavi(P + 'spa.json', ['world', 'spa', 'a'], n); bot(); } nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); clovek(); });
  primer('mešanica: en podatek osvežitve in en ročni v istem ključu: zavrnjen', false, () => { nastavi(P + 'spa.json', ['world', 'spa', 'a'], 5); bot(); nastavi(P + 'spa.json', ['world', 'spa', 'b'], 5); clovek(); });
  primer('samo drug vrstni red ključev in presledki: v redu', true, () => { const o = beri(P + 'spa.json'); put(P + 'spa.json', JSON.stringify({ world: o.world, sim: o.sim, races: o.races })); clovek(); });
  primer('pokvarjen JSON v golden: zavrnjen', false, () => { put(P + 'spa.json', '{'); clovek(); });
  primer('prazen razdelek in prazna nova datoteka: zavrnjen', false, () => { j(P + 'nova.json', { sim: {} }); clovek(); });

  // spojitveni commiti
  const osvezi = (n = 7) => { nastavi(PERF, ['spa', 'c'], n); bot(); };
  primer('čista spojitev main: v redu', true, () => { drugo(); spoji('main2'); }, {}, 'main2');
  primer('spor v perf.json, obdržana vrednost osvežitve veje: v redu', true, () => { osvezi(); spoji('main2', () => { git(['checkout', '--ours', '--', PERF]); }); }, {}, 'main2');
  primer('spor v perf.json, vzeta vrednost main: v redu', true, () => { osvezi(); spoji('main2', () => { git(['checkout', '--theirs', '--', PERF]); }); }, {}, 'main2');
  primer('spor v perf.json, ročna tretja vrednost: zavrnjen', false, () => { osvezi(); spoji('main2', () => { git(['checkout', '--ours', '--', PERF]); nastavi(PERF, ['spa', 'c'], 8); }); }, {}, 'main2');
  primer('ročna vrednost, skrita v spojitvi brez spora: zavrnjen', false, () => { drugo(); spoji('main2', () => nastavi(PERF, ['newmap', 'c'], 9)); }, {}, 'main2');
  primer('ročna vrednost v spojitvi, osvežitev po njej jo prepiše: v redu', true, () => { osvezi(); spoji('main2', () => { git(['checkout', '--ours', '--', PERF]); nastavi(PERF, ['spa', 'c'], 8); }); osvezi(11); }, {}, 'main2');
  primer('ročni commit na spojeni stranski veji: zavrnjen', false, () => { git(['checkout', '-q', '-B', 'stranska', 'osnova']); rocno(); git(['checkout', '-q', 'veja']); drugo(); spoji('stranska'); });
  primer('osvežitev na spojeni stranski veji: v redu', true, () => { git(['checkout', '-q', '-B', 'stranska', 'osnova']); osvezi(); git(['checkout', '-q', 'veja']); drugo(); spoji('stranska'); });
  primer('avtor in zadeva golden.yml na spojitvenem commitu ne štejeta: zavrnjen', false, () => {
    drugo(); spoji('main2', () => nastavi(PERF, ['newmap', 'c'], 9), 'golden: osvežitev (Actions)');
    git(['commit', '-q', '--amend', '--no-edit', `--author=b <${BOT}>`], KDO);
  }, {}, 'main2');
  const r6 = primer('spojitev obdrži starejšo vrednost z main: v redu z opozorilom', true, () => { drugo(); spoji('main2', () => nastavi(PERF, ['spa', 'c'], 1)); }, {}, 'main2');
  check('  opozorilo imenuje ključ', /perf\.json, spa: .*starejšo/.test(r6.stdout), r6.stdout.trim());
  primer('starejša vrednost z main v navadnem commitu po spojitvi: zavrnjen', false, () => { drugo(); spoji('main2'); nastavi(PERF, ['spa', 'c'], 1); clovek(); }, {}, 'main2');
  primer('zastarela veja brez spojenega main in brez sprememb golden: v redu', true, drugo, {}, 'main2');
  primer('model v sporočilu spojitvenega commita: v redu', true, () => { drugo(); spoji('main2', undefined, 'Merge Opus'); }, {}, 'main2');

  // izbris: samo skupaj s progo
  const brezElle = () => { rm('js/tracks/ella.js', P + 'ella.json'); const o = beri(PERF); for (const k of ['ella', 'gneca-ella', 'izjema-gneca-ella-visoka']) delete o[k]; j(PERF, o); };
  primer('izbris proge z njenimi golden in ključi v perf.json: v redu', true, () => { brezElle(); clovek(); });
  primer('izbris proge in njenih vrstic v testne-proge.json: v redu', true, () => {
    brezElle(); const o = beri(TESTNE); o.proge = ['spa']; o.datoteke = { 'js/tracks/spa.js': 'h' }; j(TESTNE, o); clovek();
  });
  primer('izbris golden, proga ostane: zavrnjen', false, () => { rm(P + 'ella.json'); clovek(); });
  primer('izbris ključa v perf.json, proga ostane: zavrnjen', false, () => { nastavi(PERF, ['gneca-ella'], undefined); clovek(); });
  primer('z izbrisano progo gre tudi ključ druge proge: zavrnjen', false, () => { brezElle(); nastavi(PERF, ['spa'], undefined); clovek(); });
  primer('z izbrisano progo iz testne-proge.json gre tudi druga: zavrnjen', false, () => { brezElle(); const o = beri(TESTNE); o.proge = []; j(TESTNE, o); clovek(); });
  primer('odmrznjena datoteka v testne-proge.json ročno: zavrnjen', false, () => { nastavi(TESTNE, ['datoteke', 'js/tracks/spa.js'], 'x'); clovek(); });

  // edina izjema (IZJEMA): en zapis dovoljenja uporabnika in en odtis za zamrznjeno progo troisrivieres; vse drugo v testne-proge.json pade
  const { IZJEMA } = require(SKRIPTA), TR = IZJEMA.datoteka, STARO = { datum: '2026-01-01', proga: 'ella', razlog: 'staro' };
  git(['checkout', '-q', '-B', 'main', 'osnova']);
  { const o = beri(TESTNE); o.proge.push('troisrivieres'); Object.assign(o.datoteke, { [TR]: 'h', 'js/tracks/troisrivieres.js': 'h' }); o.dovoljenja = [STARO]; j(TESTNE, o); }
  clovek('osnova izjeme'); git(['tag', 'osnova4']);
  nastavi(TESTNE, ['dovoljenja'], [STARO, { ...STARO, razlog: 'novo na main' }]); clovek('main naprej'); git(['tag', 'main4']);
  const izjema = (ime, pricakovano, spremeni = () => {}, main = 'osnova4', potem = () => {}) => primer(`izjema troisrivieres: ${ime}`, pricakovano, () => {
    git(['reset', '-q', '--hard', 'osnova4']);
    const o = beri(TESTNE); o.datoteke[TR] = IZJEMA.odtis; o.dovoljenja.push({ ...IZJEMA.dovoljenje }); spremeni(o); j(TESTNE, o); clovek('dovoljenje'); potem();
  }, {}, main);
  check('izjema je samo za test proge troisrivieres', TR === 'tests/troisrivieres.test.js' && IZJEMA.dovoljenje.proga === 'troisrivieres');
  izjema('njen zapis in odtis: v redu', true);
  izjema('main ima medtem nov zapis, veja brez spojitve: v redu', true, undefined, 'main4');
  izjema('main z novim zapisom spojen, oba ostaneta: v redu', true, undefined, 'main4', () => spoji('main4', () => { git(['checkout', 'main4', '--', TESTNE]); const m = beri(TESTNE); m.datoteke[TR] = IZJEMA.odtis; m.dovoljenja.push({ ...IZJEMA.dovoljenje }); j(TESTNE, m); }));
  izjema('spojitev izpusti novi zapis z main: zavrnjen', false, undefined, 'main4', () => spoji('main4', () => { git(['checkout', 'main4', '--', TESTNE]); nastavi(TESTNE, ['datoteke', TR], IZJEMA.odtis); nastavi(TESTNE, ['dovoljenja'], [STARO, IZJEMA.dovoljenje]); }));
  const r7 = izjema('zraven odtis druge zamrznjene proge: zavrnjen', false, (o) => { o.datoteke['js/tracks/spa.js'] = 'x'; });
  check('  napaka imenuje samo drugo progo', /js\/tracks\/spa\.js/.test(r7.stderr) && !/troisrivieres|dovoljenja/.test(r7.stderr), r7.stderr.trim());
  izjema('zraven zapis dovoljenja za drugo progo: zavrnjen', false, (o) => { o.dovoljenja.push({ ...IZJEMA.dovoljenje, proga: 'spa' }); });
  izjema('zraven druga datoteka iste proge: zavrnjen', false, (o) => { o.datoteke['js/tracks/troisrivieres.js'] = 'x'; });
  izjema('zraven nova zamrznjena datoteka: zavrnjen', false, (o) => { o.datoteke['tests/spa.test.js'] = 'x'; });
  izjema('zraven odmrznjena druga proga: zavrnjen', false, (o) => { o.proge = o.proge.filter((x) => x !== 'spa'); });
  izjema('drug odtis iste datoteke: zavrnjen', false, (o) => { o.datoteke[TR] = 'x'; });
  izjema('odtis brez zapisa dovoljenja: zavrnjen', false, (o) => { o.dovoljenja.pop(); });
  izjema('spremenjeno besedilo zapisa: zavrnjen', false, (o) => { o.dovoljenja[1].razlog += '.'; });
  izjema('zapis dvakrat: zavrnjen', false, (o) => { o.dovoljenja.push({ ...IZJEMA.dovoljenje }); });
  izjema('spremenjen starejši zapis: zavrnjen', false, (o) => { o.dovoljenja[0].razlog = 'x'; });
  izjema('zraven ročna vrednost golden: zavrnjen', false, () => { nastavi(PERF, ['spa', 'c'], 99); });

  // stara oblika (sim.json, races.json, world.json) -> proge/<id>.json (#1848)
  git(['checkout', '-q', '-B', 'main', 'osnova']);
  const vStaro = () => { for (const v of ['sim', 'races', 'world']) j(`tests/golden/${v}.json`, Object.assign({}, ...['ella', 'spa'].map((id) => beri(`${P}${id}.json`)[v]))); rm(P + 'ella.json', P + 'spa.json'); };
  const vNovo = () => {
    const s = Object.fromEntries(['sim', 'races', 'world'].map((v) => [v, beri(`tests/golden/${v}.json`)]));
    rm('-f', ...['sim', 'races', 'world'].map((v) => `tests/golden/${v}.json`));
    for (const id of ['ella', 'spa']) j(`${P}${id}.json`, Object.fromEntries(Object.keys(s).map((v) => [v, Object.fromEntries(Object.entries(s[v]).filter(([k]) => k.split('/')[0] === id))])));
  };
  vStaro(); clovek('stara oblika'); git(['tag', '-f', 'osnova']);
  vNovo(); clovek('nova oblika'); git(['tag', 'main3']);
  primer('pretvorba stare oblike z enakimi vrednostmi: v redu', true, () => { vNovo(); clovek(); });
  primer('pretvorba s spremenjeno vrednostjo: zavrnjen', false, () => { vNovo(); nastavi(P + 'spa.json', ['world', 'spa', 'a'], 99); clovek(); });
  primer('pretvorba, stara datoteka ostane: zavrnjen', false, () => { const w = beri('tests/golden/world.json'); vNovo(); j('tests/golden/world.json', w); clovek(); });
  const staraOsvezitev = () => { nastavi('tests/golden/world.json', ['spa', 'a'], 5); bot(); };
  const vSpojitvi = (n) => () => {   // main ima že novo obliko, osvežitev veje je v stari: v spojitvi se preseli
    git(['checkout', 'main3', '--', P]); rm('-f', '--ignore-unmatch', ...['sim', 'races', 'world'].map((v) => `tests/golden/${v}.json`));
    nastavi(P + 'spa.json', ['world', 'spa', 'a'], n);
  };
  primer('osvežitev v stari obliki, v spojitvi preseljena v novo: v redu', true, () => { staraOsvezitev(); spoji('main3', vSpojitvi(5)); }, {}, 'main3');
  primer('osvežitev v stari obliki, v spojitvi preseljena z drugo vrednostjo: zavrnjen', false, () => { staraOsvezitev(); spoji('main3', vSpojitvi(6)); }, {}, 'main3');
  primer('ročna sprememba v stari obliki, preseljena v novo: zavrnjen', false, () => { nastavi('tests/golden/world.json', ['spa', 'a'], 5); clovek(); spoji('main3', vSpojitvi(5)); }, {}, 'main3');

  // brez commitov v območju: v redu; neznana osnova: izhod 2
  git(['checkout', '-q', '-B', 'veja', 'osnova']);
  check('prazno območje: v redu', zagon('osnova', 'veja').status === 0);
  check('neznana osnova: izhod 2', zagon('ni-take-veje', 'veja').status === 2);
  check('brez argumentov: izhod 2', spawnSync('node', [SKRIPTA], { encoding: 'utf8' }).status === 2);

  // delovni toki: posel Zaščite v tests.yml, oznaka posnetki v posnetki.yml
  const wf = (f) => fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', f), 'utf8');
  check('tests.yml: posel Zaščite kliče tools/ci-zascite.js na pull requestu', /zascite:[\s\S]*github\.event_name == 'pull_request'[\s\S]*node tools\/ci-zascite\.js/.test(wf('tests.yml')));
  const p = wf('posnetki.yml');
  const posel = (/\n  zascite:\n([\s\S]*?)\n\n/.exec(wf('tests.yml')) || [])[1] || '';
  check('tests.yml: naslov in opis PR gresta v posel Zaščite samo prek env', /PR_NASLOV: \$\{\{ github\.event\.pull_request\.title \}\}/.test(posel)
    && /PR_OPIS: \$\{\{ github\.event\.pull_request\.body \}\}/.test(posel) && !posel.split('\n').some((v) => /run:/.test(v) && /\$\{\{/.test(v)));
  check('posnetki.yml: samo z oznako posnetki ali ročno', /contains\(github\.event\.pull_request\.labels\.\*\.name, 'posnetki'\)/.test(p) && /workflow_dispatch:/.test(p) && /labeled/.test(p));
  check('posnetki.yml: ni zagona ob potisku na main', !/^\s{2}push:/m.test(p));

  // golden.yml: največ 2 osvežitvi hkrati (mesto iz imena veje), čakajoča se ne izgubi; vhodi gredo v ukaze samo prek env
  const g = wf('golden.yml');
  check('golden.yml: dve mesti, čakajoči zagoni v vrsti (queue: max), brez prekinitve', /% 2 \)\)" >> "\$GITHUB_OUTPUT"/.test(g)
    && /group: golden-mesto-\$\{\{ needs\.veja\.outputs\.mesto \}\}\n\s+queue: max\n\s+cancel-in-progress: false/.test(g) && (g.match(/^\s*concurrency:/gm) || []).length === 1);
  check('golden.yml: vhodi samo v env, if in concurrency, ne v ukazih', !g.split('\n').some((v) => /\$\{\{/.test(v) && !/^\s+(- )?([A-Z_]+|if|ref|mesto|group|proge|odmrzni|razlog): \$?\S/.test(v)));
  check('golden-deli.yml: vhodi in izhodi samo v env, with in imenih, ne v ukazih; brez lastnega concurrency', !wf('golden-deli.yml').split('\n').some((v) => /\$\{\{/.test(v) && !/^\s+(- )?([A-Z_]+|ref|sha|nacrt|name|del): \S/.test(v))
    && !/^\s*concurrency:/m.test(wf('golden-deli.yml')));
  const vzorec = (/"\$IZBRANE" =~ (\S+) \]\]/.exec(g) || [])[1] || '$^', sme = (v) => new RegExp(vzorec).test(v);
  check('golden.yml: vhod proge prazen ali id-ji z vejico, nič drugega', ['', 'spa', 'spa,balea,pikesg'].every(sme) && !['spa,', ',spa', 'spa balea', 'Spa', '$(id)', 'spa;ls', '--update'].some(sme), vzorec);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(bad ? `\n${bad} FAIL` : '\nvse v redu');
process.exit(bad ? 1 : 0);
