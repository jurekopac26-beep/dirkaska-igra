// Orodji za golden po progah, vsako v repozitoriju z lastnimi commiti (brez brskalnika, nekaj sekund):
// tools/golden-seznam.js (preverba vhoda »proge« v .github/workflows/golden.yml): katere proge veja spreminja, kdaj je koda skupna, manjkajoče
// proge ustavijo zagon, namerna izjema samo opozori; tools/golden-pretvori.js: ob spoju main v vejo s starimi tests/golden/{sim,races,world}.json
// gredo samo ključi, ki jih je spremenila veja, v tests/golden/proge/<id>.json, ključi z obeh strani so izpisani, stare datoteke odstranjene.
//   node tests/golden-orodja.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { preveri } = require('../tools/golden-seznam.js');

let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail && !ok ? ' — ' + detail : ''}`); };
const KOREN = path.join(__dirname, '..');
const mape = [];
function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-orodja-'));
  mape.push(dir);
  const sam = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' });
  const git = (...a) => { const r = sam(...a); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
  const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const je = (f) => fs.existsSync(path.join(dir, f));
  const get = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const rm = (f) => fs.rmSync(path.join(dir, f));
  const commit = (m) => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', m); };
  git('init', '-q', '-b', 'main');
  return { dir, sam, git, put, je, get, rm, commit };
}

try {
  // 1. golden-seznam
  {
    const { dir, git, put, get, rm, commit } = repo();
    const track = (id, more = '') => `var TRACK_DEFS = TRACK_DEFS || [];\nTRACK_DEFS.push({ id: '${id}'${more} });\n`;
    const skr = (l) => ['<!doctype html>', ...l.map(f => `<script src="js/${f}.js?v=1"></script>`), ''].join('\n');
    const SKRIPTE = ['tracks/aaa', 'tracks/bbb', 'tracks/ab', 'tracks/ccc', 'tracks/ttt', 'core', 'world-gora', 'world-ccc', 'menu'];
    put('index.html', skr(SKRIPTE));
    put('js/tracks/aaa.js', track('aaa', ", theme: 'gora'"));
    put('js/tracks/bbb.js', track('bbb'));
    put('js/tracks/ab.js', "(function () { const P = TRACK_DEFS.find(d => d.id === 'bbb'); TRACK_DEFS.push(Object.assign({}, P, { id: 'ab', variantOf: 'bbb' })); })();\n");   // (različica)
    put('js/tracks/ccc.js', track('ccc', ", theme: 'ccc'"));
    put('js/tracks/ttt.js', track('ttt', ", theme: 'kamp', test: true"));
    put('js/data/gora.js', '1\n');
    put('js/core.js', 'var Core = {};\n'); put('js/menu.js', '1\n'); put('js/world-prelaz.js', '1\n');
    put('js/world-gora.js', 'World.ext.gora = 1;\n'); put('js/world-ccc.js', 'World.ext.ccc = () => World.ext.gora;\n');
    put('js/world-ccc-dan.js', '1\n'); put('js/world-realizem15-aaa.js', '1\n'); put('js/world-kamp.js', '1\n');
    put('tests/lib/sim.js', "const CRASH_AT = { aaa: 1, 'bbb/ev': 2 };\nconst DT = 1;\n");
    commit('osnova'); git('tag', 'osnova');
    const primer = (ime, delaj, seznam, zelim, izjema) => {   // zelim: { ok, manjkajo: 'a,b', skupne: koliko }
      git('checkout', '-q', '-B', 'veja', 'osnova');
      delaj(); commit('sprememba');
      const r = preveri({ osnova: 'main', glava: 'veja', seznam, izjema, cwd: dir });
      const je = { ok: r.ok, manjkajo: r.manjkajo.join(), skupne: r.skupne.length };
      check(`seznam: ${ime}`, je.ok === zelim.ok && je.manjkajo === (zelim.manjkajo || '') && je.skupne === (zelim.skupne || 0), `${JSON.stringify(je)} ${r.sporocilo}`);
      return r.sporocilo;
    };
    const vec = (f) => () => put(f, get(f) + '// x\n');
    primer('spremenjena proga je na seznamu: v redu', vec('js/tracks/ccc.js'), 'ccc', { ok: true });
    const s1 = primer('proga manjka: ustavljeno', () => { vec('js/tracks/ccc.js')(); vec('js/tracks/aaa.js')(); }, 'ccc', { ok: false, manjkajo: 'aaa' });
    check('  sporočilo: manjkajoča proga in cel seznam', /manjkajo proge, ki jih veja spreminja: aaa\./.test(s1) && /Cel seznam: ccc,aaa$/m.test(s1), s1);
    primer('proga na seznamu, ki je veja ne spreminja: v redu', vec('js/tracks/ccc.js'), 'aaa,ccc', { ok: true });
    primer('proga potegne svojo različico', vec('js/tracks/bbb.js'), 'bbb', { ok: false, manjkajo: 'ab' });
    primer('svet teme: tudi proga, katere svet ga uporablja', vec('js/world-gora.js'), 'aaa', { ok: false, manjkajo: 'ccc' });
    primer('datoteki sveta z imenom proge', () => { vec('js/world-ccc-dan.js')(); vec('js/world-realizem15-aaa.js')(); }, 'bbb', { ok: false, manjkajo: 'aaa,ccc' });
    primer('podatki teme', vec('js/data/gora.js'), 'bbb', { ok: false, manjkajo: 'aaa' });
    const s2 = primer('skupna koda (js/core.js): ustavljeno', vec('js/core.js'), 'aaa', { ok: false, skupne: 1 });
    check('  sporočilo: datoteka in zagon brez seznama', /js\/core\.js/.test(s2) && /brez vhoda »proge«/.test(s2), s2);
    primer('skupni svet (js/world-prelaz.js) in nova datoteka v js/: ustavljeno', () => { vec('js/world-prelaz.js')(); put('js/novo.js', '1\n'); }, 'aaa', { ok: false, skupne: 2 });
    primer('prazen seznam ob skupni kodi: v redu', vec('js/core.js'), '', { ok: true });
    const s3 = primer('namerna izjema: samo opozorilo z razlogom', vec('js/core.js'), 'aaa', { ok: true, skupne: 1 }, 'že polna\nosvežitev');
    check('  sporočilo: razlog v eni vrstici', /^Razlog: že polna osvežitev$/m.test(s3), s3);
    primer('izjema iz samih presledkov ne velja', vec('js/core.js'), 'aaa', { ok: false, skupne: 1 }, '  ');
    primer('meni, dokumenti in testi ne vplivajo', () => { vec('js/menu.js')(); put('docs/a.md', 'a'); put('tests/a.test.js', 'a'); put('tools/a.js', 'a'); }, 'aaa', { ok: true });
    primer('testna proga nima referenc', () => { vec('js/tracks/ttt.js')(); vec('js/world-kamp.js')(); }, 'aaa', { ok: true });
    primer('nova proga za vsemi drugimi', () => { put('js/tracks/nnn.js', track('nnn')); put('index.html', skr([...SKRIPTE.slice(0, 5), 'tracks/nnn', ...SKRIPTE.slice(5)])); }, 'aaa', { ok: false, manjkajo: 'nnn' });
    primer('nova proga pred drugimi: vpliva na vse', () => { put('js/tracks/nnn.js', track('nnn')); put('index.html', skr(['tracks/nnn', ...SKRIPTE])); }, 'nnn', { ok: false, skupne: 1 });
    primer('žigi in meni v index.html ne vplivajo', () => put('index.html', skr([...SKRIPTE, 'menu-x']).replace(/v=1/g, 'v=2')), 'aaa', { ok: true });
    primer('drug vrstni red skript: vpliva na vse', () => put('index.html', skr([...SKRIPTE.slice(0, 5), 'world-gora', 'core', 'world-ccc', 'menu'])), 'aaa', { ok: false, skupne: 1 });
    primer('izbrisana proga: samo polna osvežitev', () => { rm('js/tracks/ccc.js'); put('index.html', skr(SKRIPTE.filter(s => s !== 'tracks/ccc'))); }, 'aaa', { ok: false, skupne: 1 });
    primer('sim.js: samo CRASH_AT spremenjene proge', () => { vec('js/tracks/aaa.js')(); put('tests/lib/sim.js', get('tests/lib/sim.js').replace('aaa: 1', 'aaa: 2')); }, 'aaa', { ok: true });
    primer('sim.js: kaj drugega', () => { vec('js/tracks/aaa.js')(); put('tests/lib/sim.js', get('tests/lib/sim.js').replace('DT = 1', 'DT = 2')); }, 'aaa', { ok: false, skupne: 1 });
    // samo spremembe veje: kar je medtem prišlo na main, ne šteje
    git('checkout', '-q', 'main'); vec('js/core.js')(); commit('main naprej');
    primer('nov commit na main ne šteje (merge-base)', vec('js/tracks/ccc.js'), 'ccc', { ok: true });
    const zagon = (...a) => spawnSync('node', [path.join(KOREN, 'tools', 'golden-seznam.js'), ...a], { cwd: dir, encoding: 'utf8' });
    check('ukazna vrstica: izhod 0, 1 in 2', zagon('main', 'veja', 'ccc', '').status === 0 && zagon('main', 'veja', 'aaa', '').status === 1 && zagon('main', 'veja', 'aaa', 'razlog').status === 0
      && zagon('main', 'ni-take', 'aaa').status === 2 && zagon('main').status === 2);
    const g = fs.readFileSync(path.join(KOREN, '.github', 'workflows', 'golden.yml'), 'utf8');
    check('golden.yml: preverba v poslu Veja, pred poslom golden, samo s seznamom', /^  veja:[\s\S]*if: \$\{\{ inputs\.proge != '' \}\}\n\s+name: Seznam prog je popoln[\s\S]*node tools\/golden-seznam\.js origin\/main "origin\/\$REF" "\$IZBRANE" "\$IZJEMA"[\s\S]*^  golden:/m.test(g));
  }

  // 2. golden-pretvori
  {
    const { dir, sam, git, put, je, get, rm, commit } = repo();
    for (const f of ['tools/golden-pretvori.js', 'tests/lib/golden.js']) put(f, fs.readFileSync(path.join(KOREN, f), 'utf8'));
    const zapis = (o) => JSON.stringify(o, null, 1) + '\n', stara = (v) => `tests/golden/${v}.json`, nova = (id) => `tests/golden/proge/${id}.json`;
    const zagon = () => spawnSync('node', ['tools/golden-pretvori.js'], { cwd: dir, encoding: 'utf8' });
    const S = { sim: { 'aaa/n/cs': 1, 'bbb/n/cs': 1, 'ccc/n/cs': 1, 'ddd/n/cs': 1 }, races: { 'aaa/cs': { t: 1 }, 'aaa/cs/rain': { t: 2 }, 'bbb/cs': { t: 1 } }, world: { aaa: 'a', bbb: 'b', ccc: 'c' } };
    for (const v of Object.keys(S)) put(stara(v), zapis(S[v]));
    put('tests/golden/perf.json', '{}\n');
    commit('osnova'); git('tag', 'osnova');
    // main: golden po progah, nato bbb osvežen in ddd izbrisana
    const poProgah = (t) => { const p = {}; for (const v of Object.keys(t)) for (const k of Object.keys(t[v])) ((p[k.split('/')[0]] = p[k.split('/')[0]] || {})[v] = p[k.split('/')[0]][v] || {})[k] = t[v][k]; return p; };
    for (const [id, o] of Object.entries(poProgah(S))) put(nova(id), zapis(o));
    for (const v of Object.keys(S)) rm(stara(v));
    commit('golden po progah');
    put(nova('bbb'), zapis({ sim: { 'bbb/n/cs': 5 }, races: { 'bbb/cs': { t: 5 } }, world: { bbb: 'b5' } }));
    rm(nova('ddd')); commit('main naprej');
    // veja: stare datoteke; aaa samo tu, bbb/cs na obeh straneh, ddd na main izbrisana, ccc izgubi svet, nnn nova
    git('checkout', '-q', '-b', 'veja', 'osnova');
    const e0 = zagon();
    check('pretvori: brez odprtega spoja izhod 2, nič spremenjeno', e0.status === 2 && /spoj ni odprt/.test(e0.stderr) && !git('status', '--porcelain'), e0.stderr);
    put(stara('sim'), zapis({ ...S.sim, 'aaa/n/cs': 9, 'ddd/n/cs': 9, 'nnn/n/cs': 9 }));
    put(stara('races'), zapis({ ...S.races, 'aaa/cs/rain': { t: 9 }, 'bbb/cs': { t: 9 } }));
    put(stara('world'), zapis({ aaa: 'a', bbb: 'b' }));
    commit('golden na veji');
    check('  spoj z main ima spor', sam('merge', '-q', 'main').status !== 0);
    const r = zagon(), o = r.stdout;
    check('pretvori: izhod 0', r.status === 0, r.stderr);
    check('  ključi veje preneseni, drugi z main', [
      ['aaa', { sim: { 'aaa/n/cs': 9 }, races: { 'aaa/cs': { t: 1 }, 'aaa/cs/rain': { t: 9 } }, world: { aaa: 'a' } }],
      ['bbb', { sim: { 'bbb/n/cs': 5 }, races: { 'bbb/cs': { t: 9 } }, world: { bbb: 'b5' } }],
      ['ccc', { sim: { 'ccc/n/cs': 1 } }], ['nnn', { sim: { 'nnn/n/cs': 9 } }],
    ].every(([id, w]) => get(nova(id)) === zapis(w)) && !je(nova('ddd')));
    check('  ključi z obeh strani izpisani, proga za golden.yml', /OBE STRANI bbb\/cs: vzeta vrednost veje/.test(o) && /OBE STRANI ddd\/n\/cs: main ga je izbrisal/.test(o)
      && (o.match(/OBE STRANI/g) || []).length === 2 && /golden\.yml: bbb$/m.test(o), o);
    check('  stare datoteke odstranjene, sporov ni več', Object.keys(S).every(v => !je(stara(v))) && !git('diff', '--name-only', '--diff-filter=U') && /Ni več sporov/.test(o), o);
    git('commit', '-q', '--no-edit');
    check('  v združitvenem commitu, delovno drevo čisto', git('rev-list', '--parents', '-n', '1', 'HEAD').split(' ').length === 3 && !git('status', '--porcelain') && !git('ls-tree', '--name-only', 'HEAD', stara('sim')));
    // veja, ki je že prešla: nov spoj nima kaj prenesti
    git('checkout', '-q', 'main'); put('x', '1'); commit('main še naprej'); git('checkout', '-q', 'veja'); git('merge', '-q', '--no-commit', 'main');
    const r2 = zagon();
    check('pretvori: veja brez starih datotek nima kaj prenesti', r2.status === 0 && /ni kaj prenesti/.test(r2.stdout) && !git('diff', '--name-only', 'MERGE_HEAD', '--', 'x'), r2.stderr);
    git('merge', '--abort');
    // main še nima golden po progah
    git('checkout', '-q', '-b', 'stari-main', 'osnova'); put('y', '1'); commit('y');
    git('checkout', '-q', '-b', 'stara-veja', 'osnova'); put('z', '1'); commit('z'); git('merge', '-q', '--no-commit', 'stari-main');
    const r3 = zagon();
    check('pretvori: main brez golden po progah: izhod 2, stare datoteke ostanejo', r3.status === 2 && /še nima golden po progah/.test(r3.stderr) && je(stara('sim')), r3.stderr);
  }
} finally {
  for (const d of mape) fs.rmSync(d, { recursive: true, force: true });
}
console.log(bad ? `\n${bad} FAIL` : '\nvse v redu');
process.exit(bad ? 1 : 0);
