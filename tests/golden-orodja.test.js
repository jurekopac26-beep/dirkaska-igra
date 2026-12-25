// Orodja za golden po progah, vsako v svojem začasnem repozitoriju ali mapi (brez brskalnika, nekaj sekund):
// tools/golden-seznam.js (preverba vhoda »proge« v .github/workflows/golden.yml): katere proge veja spreminja, kdaj je koda skupna, manjkajoče
// proge ustavijo zagon, namerna izjema samo opozori; tools/golden-pretvori.js: ob spoju main v vejo s starimi tests/golden/{sim,races,world}.json
// gredo samo ključi, ki jih je spremenila veja, v tests/golden/proge/<id>.json, ključi z obeh strani so izpisani, stare datoteke odstranjene;
// tools/golden-deli.js (golden-deli.yml): delitev osvežitve na vzporedne dele po času in združitev, ki ob manjkajočem ali tujem vnosu ne zapiše ničesar.
//   node tests/golden-orodja.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { preveri, odmrznitev, NE_GOLDEN } = require('../tools/golden-seznam.js');
const { DELOV, razdeli, pripravi, zdruzi } = require('../tools/golden-deli.js');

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
    primer('js/newmap.js (perf.json ga meri): skupna koda', () => put('js/newmap.js', '1\n'), 'aaa', { ok: false, skupne: 1 });
    primer('  deli novega zemljevida (js/nv*.js): skupna koda', () => { put('js/nvbake.js', '1\n'); put('js/nvpark.js', '1\n'); }, 'aaa', { ok: false, skupne: 2 });
    primer('  deli novega zemljevida s praznim seznamom: v redu', () => put('js/nvbake.js', '1\n'), '', { ok: true });
    const deliNZ = (fs.readFileSync(path.join(KOREN, 'index.html'), 'utf8').match(/data-lazy="(newmap|nv[a-z]+)" href="[^"?]+/g) || []).map(s => s.split('href="')[1]);   // (pravi index.html: tudi prihodnji deli)
    check('  noben del novega zemljevida iz index.html ni v NE_GOLDEN', deliNZ.length > 10 && !deliNZ.some(f => NE_GOLDEN.test(f)), deliNZ.filter(f => NE_GOLDEN.test(f)).join() || `${deliNZ.length} datotek`);
    primer('»trki« na seznamu ni proga: spremenjena proga še vedno manjka', vec('js/tracks/ccc.js'), 'trki', { ok: false, manjkajo: 'ccc' });
    primer('  brez spremenjenih prog zadošča »trki«', () => put('docs/a.md', 'a'), 'trki', { ok: true });
    primer('testna proga nima referenc', () => { vec('js/tracks/ttt.js')(); vec('js/world-kamp.js')(); }, 'aaa', { ok: true });
    primer('nova proga za vsemi drugimi', () => { put('js/tracks/nnn.js', track('nnn')); put('index.html', skr([...SKRIPTE.slice(0, 5), 'tracks/nnn', ...SKRIPTE.slice(5)])); }, 'aaa', { ok: false, manjkajo: 'nnn' });
    primer('nova proga pred drugimi: vpliva na vse', () => { put('js/tracks/nnn.js', track('nnn')); put('index.html', skr(['tracks/nnn', ...SKRIPTE])); }, 'nnn', { ok: false, skupne: 1 });
    primer('žigi in meni v index.html ne vplivajo', () => put('index.html', skr([...SKRIPTE, 'menu-x']).replace(/v=1/g, 'v=2')), 'aaa', { ok: true });
    primer('drug vrstni red skript: vpliva na vse', () => put('index.html', skr([...SKRIPTE.slice(0, 5), 'world-gora', 'core', 'world-ccc', 'menu'])), 'aaa', { ok: false, skupne: 1 });
    primer('izbrisana proga: samo polna osvežitev', () => { rm('js/tracks/ccc.js'); put('index.html', skr(SKRIPTE.filter(s => s !== 'tracks/ccc'))); }, 'aaa', { ok: false, skupne: 1 });
    primer('sim.js: samo CRASH_AT spremenjene proge', () => { vec('js/tracks/aaa.js')(); put('tests/lib/sim.js', get('tests/lib/sim.js').replace('aaa: 1', 'aaa: 2')); }, 'aaa', { ok: true });
    primer('sim.js: kaj drugega', () => { vec('js/tracks/aaa.js')(); put('tests/lib/sim.js', get('tests/lib/sim.js').replace('DT = 1', 'DT = 2')); }, 'aaa', { ok: false, skupne: 1 });
    for (const f of ['tests/golden.test.js', 'tests/races.test.js', 'tests/lib/golden.js', 'tests/lib/core.js', 'tests/browser/world.test.mjs', 'tests/browser/perf.test.mjs', 'tests/browser/lib.mjs', 'package.json']) {
      const s = primer(`${f} (meri reference): vpliva na vse`, () => put(f, 'x'), 'aaa', { ok: false, skupne: 1 });
      check('  sporočilo imenuje datoteko', s.includes(f), s);
    }

    // odmrznitev: razlog imenuje progo (brez velikih črk, naglasov, presledkov), veja jo spreminja
    git('checkout', '-q', '-B', 'veja', 'osnova');
    put('js/tracks/zurich.js', track('zurich')); put('docs/proge/sacalobra.md', 'x'); put('tests/golden/proge/bbb.json', '{}'); commit('odmrznitev');
    const odm = (id, razlog) => odmrznitev({ osnova: 'main', glava: 'veja', id, razlog, cwd: dir });
    const RZ = 'uporabnik 22. 12. 2026: »Vpis prek golden.yml« (odmrznitev proge Zürich za dodelavo, #1989)';
    check('odmrzni: pravi razlog za zurich velja (Zürich, tudi razstavljen naglas, ZURICH, id)', [RZ, RZ.normalize('NFD'), '22. 12.: ZURICH', '22. 12.: zurich'].every(r => odm('zurich', r).ok), odm('zurich', RZ).sporocilo);
    check('  ime iz več besed (Sa Calobra)', odm('sacalobra', '22. 12.: Sa Calobra').ok);
    check('  razlog brez proge, za drugo progo ali z daljšo besedo: ustavljeno', ['uporabnik 22. 12. 2026: »Vpis prek golden.yml«', '22. 12.: Hakone', '22. 12.: zurichberg'].every(r => /razlog ne imenuje proge zurich/.test(odm('zurich', r).sporocilo) && !odm('zurich', r).ok));
    check('  veja proge ne spreminja (samo njen golden ali nič): ustavljeno', ['bbb', 'aaa'].every(id => !odm(id, `22. 12.: ${id}`).ok && /ne spreminja/.test(odm(id, `22. 12.: ${id}`).sporocilo)));
    const zo = (...a) => spawnSync('node', [path.join(KOREN, 'tools', 'golden-seznam.js'), 'odmrzni', ...a], { cwd: dir, encoding: 'utf8' }).status;
    check('  ukazna vrstica: izhod 0, 1 in 2', zo('main', 'veja', 'zurich', RZ) === 0 && zo('main', 'veja', 'aaa', RZ) === 1 && zo('main', 'veja', 'zurich', '') === 2 && zo('main', 'veja', 'zurich') === 2);

    // samo spremembe veje: kar je medtem prišlo na main, ne šteje
    git('checkout', '-q', 'main'); vec('js/core.js')(); commit('main naprej');
    primer('nov commit na main ne šteje (merge-base)', vec('js/tracks/ccc.js'), 'ccc', { ok: true });
    const zagon = (...a) => spawnSync('node', [path.join(KOREN, 'tools', 'golden-seznam.js'), ...a], { cwd: dir, encoding: 'utf8' });
    check('ukazna vrstica: izhod 0, 1 in 2', zagon('main', 'veja', 'ccc', '').status === 0 && zagon('main', 'veja', 'aaa', '').status === 1 && zagon('main', 'veja', 'aaa', 'razlog').status === 0
      && zagon('main', 'ni-take', 'aaa').status === 2 && zagon('main').status === 2);
    const g = fs.readFileSync(path.join(KOREN, '.github', 'workflows', 'golden.yml'), 'utf8');
    check('golden.yml: preverba v poslu Veja, pred poslom golden, samo s seznamom', /^  veja:[\s\S]*if: \$\{\{ inputs\.proge != '' \}\}\n\s+name: Seznam prog je popoln[\s\S]*node tools\/golden-seznam\.js origin\/main "origin\/\$REF" "\$IZBRANE" "\$IZJEMA"[\s\S]*^  golden:/m.test(g));
    check('golden.yml: odmrzni se preveri v poslu Veja, tudi brez seznama prog', /- if: \$\{\{ inputs\.proge != '' \|\| inputs\.odmrzni != '' \}\}\n\s+uses: actions\/checkout[\s\S]*- if: \$\{\{ inputs\.odmrzni != '' \}\}\n\s+name: Odmrznitev je za to progo\n\s+shell: bash[\s\S]*node tools\/golden-seznam\.js odmrzni origin\/main "origin\/\$REF" "\$ODMRZNI" "\$RAZLOG"[\s\S]*^  golden:/m.test(g));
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

  // 3. golden-deli
  {
    const casi = require('../tools/golden-casi.json'), POSEBNI = ['jezero', 'newmap', 'spa101', 'trki'];
    const prave = Object.keys(casi).filter(k => !/^gneca-/.test(k) && !POSEBNI.includes(k)), vsiPerf = (n) => n.deli.flatMap(d => d.perf.split(',')), vseProge = (n) => n.deli.flatMap(d => d.proge.split(','));
    const napaka = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
    // delitev
    const V = razdeli(prave), min = V.deli.map(d => d.min);
    check('deli: prazen seznam = vse prave proge, vsaka v natanko enem od delov', V.vse && V.deli.length === DELOV && vseProge(V).sort().join() === [...prave].sort().join());
    check('  posebni vnosi perf po enkrat, gneca-<id> in spa101 pri svoji progi', ['jezero', 'newmap', 'spa101', 'gneca-spa', 'gneca-nring', 'gneca-killar'].every(k => vsiPerf(V).filter(x => x === k).length === 1)
      && V.deli.every(d => ['spa101', 'gneca-spa'].every(k => d.perf.split(',').includes(k) === d.proge.split(',').includes('spa'))));
    check('  deli enako dolgi (razlika do 10 %)', Math.max(...min) <= Math.min(...min) * 1.1, min.join());
    const { PROGE: _, ...okolje } = process.env;   // (načrt za to igro so vse prave proge, tudi kadar kratki krog s PROGE omeji ta test: tests/lib/sim.js)
    const ukaz = (...a) => spawnSync('node', ['tools/golden-deli.js', ...a], { cwd: KOREN, encoding: 'utf8', env: okolje }), u = ukaz('razdeli', ''), n1 = ukaz('razdeli', 'nitake');
    check('  ukazna vrstica: načrt za to igro v eni vrstici, neznana proga izhod 1, brez ukaza 2', u.status === 0 && u.stdout.trim().split('\n').length === 1 && JSON.parse(u.stdout).deli.length === DELOV
      && n1.status === 1 && !n1.stdout && /nitake/.test(n1.stderr) && ukaz().status === 2, u.stderr);
    check('deli: ena in dve progi en del, ponovljena šteje enkrat', razdeli(prave, ['spa']).deli.length === 1 && razdeli(prave, ['spa', 'hakone']).deli.length === 1 && razdeli(prave, ['spa', 'spa']).deli[0].proge === 'spa');
    const S6 = razdeli(prave, prave.slice(0, 12));
    check('  s seznamom samo te proge, brez jezera in newmap', !S6.vse && vseProge(S6).sort().join() === prave.slice(0, 12).sort().join() && !vsiPerf(S6).some(k => k === 'jezero' || k === 'newmap') && S6.deli.length <= DELOV);
    check('  neznana proga in igra brez prog: napaka', /nitake/.test(napaka(() => razdeli(prave, ['spa', 'nitake']))) && !!napaka(() => razdeli([])));
    const sTrki = (n) => n.deli.filter(d => d.trki === true).length, T = razdeli(prave, ['trki']), ST = razdeli(prave, ['spa', 'trki']);
    check('  trki.json: pri vseh progah natanko en del, s seznamom prog nobeden', sTrki(V) === 1 && sTrki(S6) === 0 && V.deli.every(d => typeof d.trki === 'boolean') && !vsiPerf(V).includes('trki'));
    check('  »trki« na seznamu: sam = en del brez prog, s progo = ta proga in trki.json', !T.vse && T.deli.length === 1 && sTrki(T) === 1 && !T.deli[0].proge && !T.deli[0].perf && T.deli[0].min >= 1
      && !ST.vse && ST.deli.length === 1 && sTrki(ST) === 1 && ST.deli[0].proge === 'spa' && !!napaka(() => razdeli(prave, ['trki', 'nitake'])));
    check('  proga brez ocene dobi mediano', razdeli(['nova', 'hakone', 'tuzla'], ['nova']).deli[0].min >= 1);

    // združitev: osnova z aaa, bbb, ccc, spa in staro progo, ki je v igri ni več
    const zapis = (o) => JSON.stringify(o, null, 1) + '\n', beri = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
    const proga = (id, x) => ({ sim: { [`${id}/car/cs`]: x, [`${id}/lm/cs`]: x }, races: { [`${id}/cs`]: { t: x }, [`${id}/cs/rain`]: { t: x } }, world: { [id]: 'w' + x } });
    const IGRA = ['aaa', 'bbb', 'ccc', 'spa'], PERF0 = { jezero: { c: 1 }, aaa: { c: 1 }, bbb: { c: 1 }, stara: { c: 1 }, ccc: { c: 1 }, spa: { c: 1 }, 'gneca-spa': { c: 1 }, newmap: { c: 1 }, spa101: { c: 1 }, 'izjema-gneca-spa': { razlog: 'r' } };
    const slika = (d) => fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.json')).sort().map(f => f + fs.readFileSync(path.join(d, f), 'utf8')).join();
    // zagon delov po načrtu: vsak del pripravi svojo kopijo, »osveži« svoje (vrednost 2), nato kvari(del n, mapa)
    const primer = (izbrane, kvari = () => {}, popravi = (n) => n, zamrznjene = { p: 1 }, odmrzni = null) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-deli-')), G = path.join(dir, 'golden'), D = path.join(dir, 'deli');
      mape.push(dir);
      fs.mkdirSync(path.join(G, 'proge'), { recursive: true });
      for (const id of [...IGRA, 'stara']) fs.writeFileSync(path.join(G, 'proge', id + '.json'), zapis(proga(id, 1)));
      fs.writeFileSync(path.join(G, 'perf.json'), zapis(PERF0)); fs.writeFileSync(path.join(G, 'trki.json'), zapis({ t: 1 })); fs.writeFileSync(path.join(G, 'testne-proge.json'), zapis(zamrznjene));
      const nacrt = razdeli(IGRA, izbrane, [...IGRA, 'stara']);
      if (!izbrane.length) nacrt.deli = [{ st: 1, od: 2, min: 1, proge: 'aaa,spa', perf: 'aaa,gneca-aaa,spa,gneca-spa,spa101' }, { st: 2, od: 2, min: 1, proge: 'bbb,ccc', perf: 'bbb,gneca-bbb,ccc,gneca-ccc,jezero,newmap', trki: true }];   // (stalna dva dela, neodvisno od ocen)
      for (const d of nacrt.deli) {
        const M = path.join(D, 'del-' + d.st), moje = d.proge.split(',').filter(Boolean), perf = d.perf.split(',').filter(Boolean);
        fs.cpSync(G, M, { recursive: true });
        pripravi(M, moje, perf, d.trki);
        if (d.trki) fs.writeFileSync(path.join(M, 'trki.json'), zapis({ t: 2 }));   // (kot node tests/trki.test.js --update)
        for (const id of moje) fs.writeFileSync(path.join(M, 'proge', id + '.json'), zapis(proga(id, 2)));
        const p = beri(path.join(M, 'perf.json'));
        for (const k of perf) if (PERF0[k]) p[k] = { c: 2 };
        fs.writeFileSync(path.join(M, 'perf.json'), zapis(p));
        kvari(d.st, M);
      }
      if (odmrzni) { fs.mkdirSync(path.join(D, 'odmrzni'), { recursive: true }); fs.writeFileSync(path.join(D, 'odmrzni', 'testne-proge.json'), zapis(odmrzni.potem)); }
      const prej = slika(G), r = zdruzi(G, popravi(nacrt), D, ...(odmrzni ? odmrzni.vhoda : []));
      return { ...r, G, enako: slika(G) === prej, perf: beri(path.join(G, 'perf.json')), je: (id) => fs.existsSync(path.join(G, 'proge', id + '.json')), get: (id) => beri(path.join(G, 'proge', id + '.json')), t: beri(path.join(G, 'trki.json')).t };
    };
    const uredi = (M, f, g) => { const p = path.join(M, f), o = beri(p); g(o); fs.writeFileSync(p, zapis(o)); };
    const pade = (ime, r, vzorec) => check(`združi: ${ime}: napaka, nič zapisano`, r.enako && r.napake.some(n => vzorec.test(n)), r.napake.join(' | '));

    const a = primer([]);
    check('združi: vse proge osvežene', !a.napake.length && IGRA.every(id => JSON.stringify(a.get(id)) === JSON.stringify(proga(id, 2))) && a.spremenjene.join() === IGRA.join(), a.napake.join(' | '));
    check('  perf.json: isti vnosi in vrstni red, brez proge, ki je ni več; izjema ostane', Object.keys(a.perf).join() === Object.keys(PERF0).filter(k => k !== 'stara').join()
      && Object.keys(a.perf).every(k => k.startsWith('izjema-') || a.perf[k].c === 2) && a.perf['izjema-gneca-spa'].razlog === 'r', JSON.stringify(a.perf));
    check('  proga, ki je v igri ni več, gre ven z opozorilom', !a.je('stara') && a.opozorila.some(o => /^stara:/.test(o)));
    check('  trki.json iz svojega dela, testne-proge.json nespremenjena', a.t === 2 && a.trki === true && beri(path.join(a.G, 'testne-proge.json')).p === 1);
    const b = primer(['bbb']);
    check('združi: ena proga: samo njeni vnosi', !b.napake.length && b.spremenjene.join() === 'bbb' && b.je('stara') && Object.keys(b.perf).join() === Object.keys(PERF0).join()
      && Object.keys(b.perf).filter(k => b.perf[k].c === 2).join() === 'bbb' && ['aaa', 'ccc', 'spa'].every(id => b.get(id).world[id] === 'w1'), b.napake.join(' | '));
    pade('del manjka', primer([], (n, M) => { if (n === 2) fs.rmSync(M, { recursive: true }); }), /^del 2 manjka/);
    pade('ista proga v dveh delih (dvojni ključ)', primer([], undefined, (n) => { n.deli[1].proge += ',aaa'; return n; }), /^aaa: v dveh delih/);
    pade('vnos perf v dveh delih', primer([], undefined, (n) => { n.deli[1].perf += ',spa101'; return n; }), /^spa101: v dveh delih/);
    pade('načrt brez delov', primer([], undefined, (n) => ({ ...n, deli: [] })), /nobenega dela/);
    pade('proga na veji, ki je v načrtu ni', primer([], undefined, (n) => { n.deli[1].proge = 'bbb'; return n; }), /^ccc: proge ni v nobenem delu/);
    pade('proga ni bila osvežena', primer([], (n, M) => { if (n === 1) fs.rmSync(path.join(M, 'proge', 'aaa.json')); }), /aaa nima osveženih vnosov sim/);
    pade('manjka ena vrsta', primer([], (n, M) => { if (n === 1) uredi(M, 'proge/aaa.json', o => { delete o.world; }); }), /aaa nima osveženih vnosov world/);
    pade('manjka ena postavitev', primer([], (n, M) => { if (n === 1) uredi(M, 'proge/spa.json', o => { delete o.sim['spa/lm/cs']; }); }), /spa.*drugačni ključi/);
    pade('manjka perf proge', primer([], (n, M) => { if (n === 1) uredi(M, 'perf.json', o => { delete o.aaa; }); }), /aaa nima osveženega vnosa perf/);
    pade('spremenjena tuja proga', primer(['bbb'], (n, M) => uredi(M, 'proge/ccc.json', o => { o.world.ccc = 'x'; })), /zunaj seznama: ccc/);
    pade('spremenjen tuj vnos perf', primer(['bbb'], (n, M) => uredi(M, 'perf.json', o => { o.newmap.c = 9; })), /perf zunaj seznama: newmap/);
    // trki.json: samo iz dela, ki ga nosi (pri vseh del 2); drugi ga ne smejo spremeniti
    const tuj = (n, M) => uredi(M, 'trki.json', o => { o.t = 9; }), t1 = primer(['trki']), t2 = primer(['bbb', 'trki']);
    check('združi: samo trki.json: proge, perf in zamrznjene enake', !t1.napake.length && t1.t === 2 && t1.trki && !t1.spremenjene.length && JSON.stringify(t1.perf) === JSON.stringify(PERF0) && IGRA.every(id => t1.get(id).world[id] === 'w1') && t1.je('stara'), t1.napake.join(' | '));
    check('  povzetek pove, katera različica trkov se je premaknila', t1.opozorila.some(o => /^trki\.json.*: t 1 \(premaknila/.test(o)) && !b.opozorila.some(o => /trki/.test(o)), t1.opozorila.join(' | '));
    check('  proga in trki.json; brez »trki« na seznamu ostane star', !t2.napake.length && t2.t === 2 && t2.spremenjene.join() === 'bbb' && b.t === 1 && b.trki === false, t2.napake.join(' | '));
    pade('spremenjen trki.json s seznamom prog', primer(['bbb'], tuj), /^del 1: spremenjena datoteka trki\.json/);
    pade('spremenjen trki.json v drugem delu', primer([], (n, M) => { if (n === 1) tuj(n, M); }), /^del 1: spremenjena datoteka trki\.json/);
    pade('trki.json ni bil zapisan', primer([], (n, M) => { if (n === 2) fs.rmSync(path.join(M, 'trki.json')); }), /^del 2: trki\.json ni osvežen/);
    pade('trki.json je prazen', primer(['trki'], (n, M) => fs.writeFileSync(path.join(M, 'trki.json'), '{}\n')), /^del 1: trki\.json ni osvežen/);
    pade('trki.json v dveh delih', primer([], undefined, (n) => { n.deli[0].trki = true; return n; }), /^trki\.json: v več delih/);
    pade('vse proge brez trki.json', primer([], undefined, (n) => { n.deli[1].trki = false; return n; }), /^trki\.json: ni v nobenem delu/);
    // perf: nov poseben vnos, ki ga načrt ne pozna, se ne sme tiho izbrisati (nekdanja proga »stara« gre ven, zgoraj)
    pade('neznan poseben vnos perf pri vseh progah', primer([], undefined, (n) => { n.deli[1].perf = n.deli[1].perf.replace(',newmap', ''); return n; }), /^perf newmap: ni v nobenem delu/);
    const brez = (n, M) => uredi(M, 'perf.json', o => { delete o.spa101; });
    const c = primer(['spa'], brez), d = primer([], (n, M) => { if (n === 1) brez(n, M); });
    check('združi: neizmerjen posebni vnos perf: opozorilo, s seznamom ostane star, pri vseh gre ven', !c.napake.length && !d.napake.length && c.perf.spa101.c === 1 && !d.perf.spa101
      && [c, d].every(r => r.opozorila.some(o => /spa101/.test(o))));

    // odmrznitev: prava skripta --dovoli v majhnem repozitoriju, bbb ni več testna, ddd in eee ostaneta zamrznjeni
    {
      const { dir, put, je } = repo(), S = 'tests/golden/testne-proge.json', skripta = (...x) => spawnSync('node', ['tests/testne-proge.test.js', ...x], { cwd: dir, encoding: 'utf8' });
      put('tests/testne-proge.test.js', fs.readFileSync(path.join(KOREN, 'tests', 'testne-proge.test.js'), 'utf8')); fs.mkdirSync(path.join(dir, 'tests', 'golden'), { recursive: true });
      for (const id of ['bbb', 'ddd', 'eee']) { put(`js/tracks/${id}.js`, `World.track({ id: '${id}', test: true });\n`); put(`docs/proge/${id}.md`, id); }
      skripta('--dovoli', 'vse', 'osnova'); const prej = beri(path.join(dir, S));
      put('js/tracks/bbb.js', "World.track({ id: 'bbb' });\n"); put('docs/proge/bbb.md', 'nova');
      const R = 'uporabnik 22. 12. 2026: »odmrzni; $(id) "bbb"«', rdec = skripta().status, e = skripta('--dovoli', 'bbb', R), potem = beri(path.join(dir, S)), kopija = () => JSON.parse(JSON.stringify(potem));
      check('odmrznitev: --dovoli zapiše, test testne-proge je prej rdeč, potem zelen', je(S) && rdec === 1 && e.status === 0 && skripta().status === 0, e.stderr);
      const z = (spremeni = () => {}, vhoda = ['bbb', R]) => { const o = kopija(); spremeni(o); return primer(['bbb'], undefined, undefined, prej, { potem: o, vhoda }); };
      const v = z(), po = beri(path.join(v.G, 'testne-proge.json'));
      check('  združi: samo ta proga gre s seznama, drugi zamrznjeni enaki, eno dovoljenje z razlogom', !v.napake.length && po.proge.join() === 'ddd,eee' && Object.keys(po.datoteke).length === 4
        && Object.keys(po.datoteke).every(f => po.datoteke[f] === prej.datoteke[f]) && po.dovoljenja.length === 2 && po.dovoljenja[1].proga === 'bbb' && po.dovoljenja[1].razlog === R && v.spremenjene.join() === 'bbb', v.napake.join(' | '));
      pade('odmrznitev spremeni datoteko druge zamrznjene proge', z(o => { o.datoteke['docs/proge/ddd.md'] = 'x'; }), /druge proge: docs\/proge\/ddd\.md/);
      pade('odmrznitev odstrani drugo progo', z(o => { o.proge = ['eee']; }), /seznam drugih/);
      pade('odmrznitev z drugim razlogom', z(undefined, ['bbb', 'drugo 1. 1.']), /dovoljenje/);
      pade('odmrznitev nezamrznjene proge', z(undefined, ['aaa', R]), /aaa ni zamrznjena/);
      pade('odmrznitev spremeni prejšnja dovoljenja', z(o => { o.dovoljenja[0].razlog = 'x'; }), /dovoljenje/);
      pade('spremenjen seznam brez zahteve', z(undefined, []), /brez zahteve/);
    }

    // delovna tokova
    const wf = (f) => fs.readFileSync(path.join(KOREN, '.github', 'workflows', f), 'utf8'), g = wf('golden.yml'), w = wf('golden-deli.yml');
    check('golden.yml: posel golden kliče golden-deli.yml z vejo in seznamom', /^  golden:[\s\S]*uses: \.\/\.github\/workflows\/golden-deli\.yml\n\s+with:\n\s+ref: \$\{\{ needs\.veja\.outputs\.ref \}\}\n\s+proge: \$\{\{ inputs\.proge \}\}/m.test(g));
    check('golden-deli.yml: združitev čaka vse dele, brez if (padel del = ni commita), pravica pisanja samo tu', /^  zdruzi:\n    name: .*\n    needs: \[razdeli, del\]/m.test(w) && !/^\s+(- )?if:/m.test(w)
      && (w.match(/contents: write/g) || []).length === 1 && w.indexOf('contents: write') > w.indexOf('\n  zdruzi:') && /fail-fast: false/.test(w));
    const preveri = g.match(/^ {10}if \[ -n "\$ODMRZNI\$RAZLOG" \]; then\n[\s\S]*?^ {10}fi$/m)[0], sme = (ODMRZNI, RAZLOG) => spawnSync('bash', ['-e', '-c', preveri], { env: { ...process.env, ODMRZNI, RAZLOG } }).status === 0;
    const D1 = 'uporabnik 22. 12. 2026: »Vpis prek golden.yml« $(exit 1) "';
    check('golden.yml: odmrzni in razlog samo skupaj: en id (ne vse), razlog z datumom v eni vrstici', sme('', '') && sme('zurich', D1)
      && ![['zurich', ''], ['', D1], ['vse', D1], ['zurich,rio', D1], ['Zurich', D1], ['$(id)', D1], ['--dovoli', D1], ['zurich', 'brez datuma'], ['zurich', D1 + '\nx'], ['zurich', D1 + 'x'.repeat(300)]].some(x => sme(...x)));
    check('  oba vhoda gresta do --dovoli in združitve prek env; vpis v poslu brez pravice pisanja', /\n\s+odmrzni: \$\{\{ inputs\.odmrzni \}\}\n\s+razlog: \$\{\{ inputs\.razlog \}\}/.test(g)
      && w.includes('\n          [ -n "$ODMRZNI" ] || exit 0\n          rm -rf golden-orodje ') && w.includes('\n          node tests/testne-proge.test.js --dovoli "$ODMRZNI" "$RAZLOG"\n') && w.indexOf('--dovoli "') < w.indexOf('\n  del:') && w.includes('zdruzi "$NACRT" golden-izhod "$ODMRZNI" "$RAZLOG"'));
    // korak dela iz golden-deli.yml z nadomestnim node: kaj se požene po načrtu (trki.json samo v enem delu, prazen seznam prog ne pomeni vseh)
    const delKorak = w.match(/- name: Osvežitev prog tega dela\n[\s\S]*?\n {8}run: \|\n((?: {10}.*\n?|\n)+)/)[1].replace(/^ {10}/gm, '');
    const del = (d, pade = '') => { const z = spawnSync('bash', ['-e', '-c', `node() { echo "$*"; [ -z "$PADE" ] || [[ "$*" != *"$PADE"* ]]; }\n${delKorak}`], { encoding: 'utf8', env: { ...process.env, PADE: pade, MOJE: d.proge, PERF: d.perf, TRKI: String(d.trki) } }); return { izhod: z.status, v: z.stdout.trim().split('\n') }; };
    const k1 = del({ proge: 'aaa,bbb', perf: 'aaa,bbb', trki: true }), k2 = del({ proge: 'aaa', perf: 'aaa', trki: false }), k3 = del(razdeli(prave, ['trki']).deli[0]), k4 = del({ proge: 'aaa', perf: 'aaa', trki: true }, 'trki.test');
    const TU = 'tests/trki.test.js --update';
    check('golden-deli.yml: trki.test.js --update samo v delu, ki nosi trki.json; napaka v njem ustavi del', /\n\s+TRKI: \$\{\{ matrix\.del\.trki \}\}\n/.test(w) && k1.izhod === 0 && k1.v.filter(l => l === TU).length === 1 && k1.v.length === 8
      && k2.izhod === 0 && !k2.v.includes(TU) && k2.v.length === 5 && k4.izhod !== 0 && k4.v.length === 2, [k1, k2, k4].map(k => k.izhod + ' ' + k.v.join(' ; ')).join(' | '));
    check('  samo trki.json: ne požene nobene proge (prazen WORLD_ONLY bi pomenil vse)', k3.izhod === 0 && k3.v.length === 2 && k3.v[1] === TU, k3.v.join(' ; '));
    check('  commit samo za tests/golden, sporočilo kot prej', /git add -A tests\/golden\n/.test(w) && /git commit -q -m 'golden: osvežitev \(Actions\)'/.test(w));

    // korak »Commit in push« iz golden-deli.yml v plitvem klonu, kot ga požene GitHub (bash -e): kaj pristane na veji, če se je med osveževanjem premaknila
    const korak = w.match(/- name: Commit in push\n[\s\S]*?\n {8}run: \|\n((?: {10}.*\n?|\n)+)/)[1].replace(/^ {10}/gm, '');
    const potisni = (medtem, { hook = '', osvezeno = 'nov\n' } = {}) => {   // medtem(r): commiti drugih na veji po izmeri; hook: pre-push v klonu
      const r = repo(), klon = r.dir + '-klon', povzetek = r.dir + '-povzetek';
      mape.push(klon, povzetek);
      r.put('js/core.js', '1\n'); r.put('docs/a.md', '1\n'); r.put('tests/golden/perf.json', 'star\n'); r.put('tests/golden/trki.json', '1\n'); r.commit('prej'); r.put('js/core.js', '2\n'); r.commit('osnova');
      r.git('checkout', '-q', '-b', 'veja'); const osnova = r.git('rev-parse', 'HEAD');
      r.git('clone', '-q', '--depth', '1', '-b', 'veja', 'file://' + r.dir, klon);
      medtem(r); r.git('checkout', '-q', 'main');
      fs.writeFileSync(path.join(klon, 'tests', 'golden', 'perf.json'), osvezeno);
      if (hook) fs.writeFileSync(path.join(klon, '.git', 'hooks', 'pre-push'), '#!/bin/sh\n' + hook.replaceAll('$ORIGIN', r.dir), { mode: 0o755 });
      const prej = r.git('rev-parse', 'veja');
      const z = spawnSync('bash', ['-e', '-c', korak], { cwd: klon, encoding: 'utf8', env: { ...process.env, REF: 'veja', OSNOVA: osnova, GITHUB_STEP_SUMMARY: povzetek } });
      return { izhod: z.status, isto: r.git('rev-parse', 'veja') === prej, na: (f) => r.git('show', 'veja:' + f), izpis: z.stdout + z.stderr };
    };
    const drugi = (...f) => (r) => { for (const [x, t] of f) r.put(x, t); r.commit('medtem'); };
    const p1 = potisni(() => {}), p2 = potisni(drugi(['docs/a.md', '2'], ['tests/golden/trki.json', '2']));
    check('push: veja je ista: golden potisnjen', p1.izhod === 0 && !p1.isto && p1.na('tests/golden/perf.json') === 'nov', p1.izpis);
    check('  medtem samo docs in golden: potisnjen za njimi', p2.izhod === 0 && p2.na('tests/golden/perf.json') === 'nov' && p2.na('docs/a.md') === '2' && p2.na('tests/golden/trki.json') === '2', p2.izpis);
    const p0 = potisni(() => {}, { osvezeno: 'star\n' });
    check('  golden enak: brez commita, izhod 0', p0.izhod === 0 && p0.isto, p0.izpis);
    const ustavi = (ime, p, vzorec) => check(`  ${ime}: izhod ni 0, nič potisnjeno`, p.izhod !== 0 && p.isto && vzorec.test(p.izpis) && !/Osvežen golden/.test(p.izpis), `${p.izhod} ${p.izpis}`);
    ustavi('medtem spremenjena koda', potisni(drugi(['js/core.js', '3'], ['docs/a.md', '2'])), /spremenila koda[\s\S]*js\/core\.js/);
    ustavi('medtem koda premaknjena v docs', potisni((r) => { r.git('mv', 'js/core.js', 'docs/core.js'); r.commit('medtem'); }), /spremenila koda[\s\S]*js\/core\.js/);
    ustavi('medtem veja vrnjena na starejši commit', potisni((r) => r.git('reset', '-q', '--hard', 'HEAD^')), /prepisana/);
    ustavi('medtem isti golden drugače (konflikt)', potisni(drugi(['tests/golden/perf.json', 'tuj'])), /CONFLICT/);
    ustavi('push zavrnjen', potisni(() => {}, { hook: 'exit 1\n' }), /Push na vejo veja ni uspel/);
    // drug commit pride med preverbo in pushem (prvi push je zavrnjen): preveri se znova
    const vmes = (f) => `[ -e .git/bilo ] && exit 0\ntouch .git/bilo\nunset GIT_DIR\ncd "$ORIGIN" && git checkout -q veja && echo 9 > ${f} && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qam vmes && git checkout -q main\n`;
    const p3 = potisni(() => {}, { hook: vmes('docs/a.md') }), p4 = potisni(() => {}, { hook: vmes('js/core.js') });
    check('  premik med preverbo in pushem: docs gre skozi v drugem poskusu, koda ustavi', p3.izhod === 0 && p3.na('docs/a.md') === '9' && p3.na('tests/golden/perf.json') === 'nov'
      && p4.izhod !== 0 && p4.na('js/core.js') === '9' && p4.na('tests/golden/perf.json') === 'star', p3.izpis + p4.izpis);
  }
} finally {
  for (const d of mape) fs.rmSync(d, { recursive: true, force: true });
}
console.log(bad ? `\n${bad} FAIL` : '\nvse v redu');
process.exit(bad ? 1 : 0);
