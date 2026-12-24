// Test orodja tools/pravni-pregled.js (posel »Pravna vsebina« v .github/workflows/tests.yml): sporočila commitov (imena modelov, emaili,
// podpis), prepovedani izrazi v dodanih vrsticah diffa (z izjemami iz tests/lib/prepovedana-imena.js in pravilom »samo, kar sprememba
// doda«), opozorilo za osebe v README »Zasluge« in celoten zagon na začasnem repozitoriju git. Imena oseb v testu so izmišljena.
//   node tests/pravni-pregled.test.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
// osebe brez imen v besedilu: seznamu (samo zgoščene vrednosti) dodamo izmišljene zgoščene vzorce in izmišljen kraj kot izjemo, preden
// se naloži pregled (isti modul v predpomnilniku); resnični seznam se preveri, da je samo zgoščen
const W = require('./lib/prepovedana-imena.js');
const VZ = ['Ivo Izmisljeni', 'Tine', 'Ana Bea Cvet', 'Krajnik'].map(W.zgosti);
W.osebe.sha256.push(...VZ); W.izjemeSprememb.osebe.push([VZ[3], /^js\/tracks\/krajnik\.js$/]);
const T = require('../tools/pravni-pregled.js');

const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// ---------- commiti (samo opozorila) ----------
const SEJA = 'Claude-Session: https://claude.ai/code/session_01AbCdEfGhIjKlMnOpQrStUv';
const c = (message, o = {}) => T.preveriCommit({ sha: 'abcdef1234567890', message, avtor: 'Claude', login: 'claude', starsi: 1, ...o });
const dober = 'Nova proga: Primer, Slovenija\n\nOpis spremembe.\n\n' + T.PODPIS + '\n' + SEJA;
check('pravilen commit: brez opozoril', c(dober).length === 0, c(dober).join(' | '));
check('ključ podpisa z malimi črkami (stiskanje na GitHubu) je dovoljen', c(dober.replace('Co-Authored-By', 'Co-authored-by')).length === 0);
const zModelom = c(dober.replace(T.PODPIS, 'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'));
check('ime modela v podpisu: opozorilo, podpis manjka', zModelom.some(e => /ime modela »Opus 5\.5«/.test(e)) && zModelom.some(e => /manjka podpis/.test(e)), zModelom.join(' | '));
for (const m of ['claude-sonnet-5-5', 'Haiku', 'FABLE 5.2', 'claude-opus-5']) check(`ime modela »${m}« v besedilu: opozorilo`, c(dober.replace('Opis spremembe.', 'Narejeno z ' + m + '.')).some(e => /ime modela/.test(e)));
for (const m of ['opus 5.5', 'claude-haiku', 'OPUS']) check(`ime modela »${m}« v besedilu: opozorilo`, c(dober.replace('Opis spremembe.', 'Narejeno z ' + m + '.')).some(e => /ime modela/.test(e)));
check('zvočni zapis opus in angleške besede z malo začetnico niso ime modela', c(dober.replace('Opis spremembe.', 'Zvok: ogg/opus, codec=opus; a fable, a haiku, a sonnet.')).length === 0);
check('besede, ki imena modela samo vsebujejo (fabled, haikus, opuscule), niso opozorilo', c(dober.replace('Opis spremembe.', 'A fabled road, haikus, opuscule.')).length === 0);
const zEmailom = c(dober.replace('Opis spremembe.', 'Poročal ana.primer@example.com.'));
check('poln email: opozorilo, v njem skrit', zEmailom.some(e => /email »a…@example\.com«/.test(e)) && !zEmailom.join('').includes('ana.primer@'), zEmailom.join(' | '));
check('drug soavtor: opozorilo', c(dober + '\nCo-Authored-By: Nekdo <x@example.com>').some(e => /ni dovoljen|email/.test(e)));
check('brez podpisa: opozorilo', c('Popravek\n\n' + SEJA).some(e => /manjka podpis/.test(e)));
check('združitev in bot brez podpisa: brez opozoril', c('Merge remote-tracking branch origin/main', { starsi: 2 }).length === 0 &&
  c('golden: osvežitev (Actions)', { avtor: 'github-actions[bot]', login: 'github-actions[bot]' }).length === 0);
check('commit uporabnika (ne Claude) brez podpisa: brez opozoril', c('Update CLAUDE.md', { avtor: 'Matej', login: 'x' }).length === 0);
check('opozorilo ne svetuje prepisa zgodovine, ampak prazno besedilo squasha', /squash/.test(c('x\n\n' + SEJA)[0] || '') && !/force|rebase|amend/.test(c('x\n\n' + SEJA)[0]));

// ---------- izrazi v vrsticah ----------
const z = (s) => T.zadetki(s).map(([x]) => x.w);
check('znamka, podjetje, prireditev z veliko začetnico: zadetek', z('Avto kot Ferrari').includes('Ferrari') && z('Sponzor Shell ob progi').includes('Shell') && z('dirka MotoGP').includes('MotoGP'));
check('male črke in deli imen v kodi niso zadetek (brod, man_made, MAN.t, `MAN`, Ford_x)', z('a river ford, man_made=yes, MAN.t, `MAN`, Ford_x = 1, seatbelt').length === 0, z('a river ford, man_made=yes, MAN.t, `MAN`').join(','));
check('izjeme: F1, URL, Google Maps, »nikoli Google«, © Airbus, Gulf of', z('znak F1 · https://gulf-times.com/x · nikoli Google Maps ali Google Earth · © Airbus · Gulf of Oman').length === 0,
  z('znak F1 · https://gulf-times.com/x · nikoli Google Maps ali Google Earth · © Airbus · Gulf of Oman').join(','));
check('seznam oseb je samo zgoščen (sha256), izjeme oseb so zgoščene', !Array.isArray(W.osebe) && W.osebe.sha256.every(h => /^[0-9a-f]{64}$/.test(h)) &&
  W.izjemeSprememb.osebe.every(([h, re]) => /^[0-9a-f]{64}$/.test(h) && re instanceof RegExp));
check('osebe: zgoščen vzorec z 1, 2 in 3 besedami in z naglasi je zadetek, izpis brez imena', T.zadetkiOseb('Ovinek Tine, ravnina').length === 1 &&
  T.zadetkiOseb('pozdrav: IVO Izmišljeni!').length === 1 && T.zadetkiOseb('Ana-Bea Cvet zmaga').length === 1);
check('osebe: male črke (koda), daljša beseda in nezaporedne besede niso zadetek', T.zadetkiOseb('const tine = ivo_izmisljeni; Tinea, Ivo je Izmisljeni').length === 0);
check('osebe: kraj z enakim imenom je izjema samo v svoji poti', T.zadetkiOseb('Križišče Krajnik', 'js/tracks/krajnik.js').length === 0 &&
  T.zadetkiOseb('Križišče Krajnik', 'js/tracks/drugo.js').length === 1);

// ---------- diff ----------
const diff = (pot, telo) => `diff --git a/${pot} b/${pot}\n--- a/${pot}\n+++ b/${pot}\n${telo}`;
const nap = (d) => T.razcleni(d).flatMap(T.preveriDatoteko);
const nova = nap(diff('js/tracks/x.js', '@@ -10,0 +11,2 @@\n+// mirna vrstica\n+name: "Shell ovinek",\n'));
check('dodan izraz: napaka z datoteko in vrstico', nova.length === 1 && nova[0].pot === 'js/tracks/x.js' && nova[0].vrstica === 12 && /preimenuj/.test(nova[0].sporocilo), JSON.stringify(nova));
check('popravek vrstice, ki izraz že ima: brez napake', nap(diff('docs/x.md', '@@ -5 +5 @@\n-Red Bull Ring je bil\n+Red Bull Ring je bila\n')).length === 0);
check('izraz dodan dvakrat, odstranjen enkrat: napaka', nap(diff('docs/x.md', '@@ -5 +5,2 @@\n-Ferrari\n+Ferrari\n+še en Ferrari\n')).length > 0);
check('testi, seznam in pravila se ne preverjajo', nap(diff('tests/x.test.js', '@@ -0,0 +1 @@\n+Ferrari\n')).length === 0 && nap(diff('CLAUDE.md', '@@ -0,0 +1 @@\n+brez Ferrari\n')).length === 0);
{ const o = nap(diff('js/tracks/x.js', '@@ -3,0 +4,2 @@\n+// mirna vrstica\n+say: ["Bravo, Ivo Izmisljeni!"],\n'));
  check('osebe v diffu: napaka z datoteko in vrstico, sporočilo brez imena', o.length === 1 && o[0].vrstica === 5 && !/ivo|izmisljeni/i.test(o[0].sporocilo) &&
    /ime resnične osebe/.test(o[0].sporocilo), JSON.stringify(o)); }
check('osebe v diffu: popravek vrstice, ki ime že ima, ni napaka; testi se ne preverjajo', nap(diff('docs/x.md', '@@ -5 +5 @@\n-Tine je bil\n+Tine je bila\n')).length === 0 &&
  nap(diff('tests/x.test.js', '@@ -0,0 +1 @@\n+Tine\n')).length === 0);
// kraj, enak priimku (izmišljen »Krajnik«): v datotekah prog samo opozorilo, zapisan kot oseba ali ovinek ostane napaka
{ const ena = (pot, v) => nap(diff(pot, '@@ -0,0 +1 @@\n+' + v + '\n')), P = 'js/tracks/x.js';
  const opoz = (pot, v) => { const o = ena(pot, v); return o.length === 1 && o[0].opozorilo === true && !/krajnik/i.test(o[0].sporocilo); };
  const napaka = (pot, v) => { const o = ena(pot, v); return o.length >= 1 && o.some(x => !x.opozorilo) && !o.some(x => /krajnik/i.test(x.sporocilo)); };
  const kraji = ["name: 'Krajnik, Slovenija',", '// vas Krajnik, 300 m od ceste', '// Skozi Krajnik in naprej', "town: 'Krajnik'", '// Rue Krajnik', '// Krajnik Road, Krajnik Hill',
    '// St. Krajnik', '// ovinek pri Krajnik', "['Krajnik', 'Drugovas']", '// Drugovas–Krajnik'];
  for (const v of kraji) check(`kraj v datoteki proge je samo opozorilo: ${v}`, opoz(P, v), JSON.stringify(ena(P, v)));
  for (const pot of ['js/lang/x.js', 'js/world-x.js', 'docs/proge/x.md', 'assets/geo/x.json', 'tools/proga/x.py']) check(`kraj je opozorilo tudi v ${pot}`, opoz(pot, 'naselje Krajnik'));
  for (const v of ['// J. Krajnik', '// J.Krajnik', '// Drago Krajnik', '// Krajnik Drago', '// ovinek Krajnik', "say: ['Krajnik corner!']", '// Krajnik hairpin', '// prvak Krajnik', '// vas Krajnik, ovinek Krajnik'])
    check(`oseba ali ovinek v datoteki proge ostane napaka: ${v}`, napaka(P, v), JSON.stringify(ena(P, v)));
  check('polno ime v datoteki proge ostane napaka', ena(P, '// vas Ivo Izmisljeni').some(x => !x.opozorilo) && ena(P, '// ulica Ana Bea Cvet').some(x => !x.opozorilo));
  for (const pot of ['js/game.js', 'README.md', 'docs/igra.md']) check(`zunaj datotek prog ostane napaka: ${pot}`, napaka(pot, 'vas Krajnik')); }
check('binarna datoteka se ne preverja', nap('diff --git a/a.webp b/a.webp\nBinary files a/a.webp and b/a.webp differ\n').length === 0);
// glava datoteke je samo pred prvim @@: vsebina »++ …« in »-- …« je v diffu »+++ …« in »--- …«
{ const o = nap(diff('docs/x.md', '@@ -0,0 +1,2 @@\n+++ /dev/null\n+Ferrari\n'));
  check('dodana vrstica »++ /dev/null« datoteke ne skrije', o.length === 1 && o[0].pot === 'docs/x.md' && o[0].vrstica === 2, JSON.stringify(o)); }
{ const o = nap(diff('docs/x.md', '@@ -0,0 +1,3 @@\n+++ b/tests/x.test.js\n+++ Ferrari\n+Porsche\n'));
  check('dodana vrstica »++ nekaj« ne zamenja poti, se pregleda in šteje', o.length === 2 && o.every(x => x.pot === 'docs/x.md') && o.map(x => x.vrstica).join() === '2,3', JSON.stringify(o)); }
{ const d = diff('docs/x.md', '@@ -5 +5 @@\n--- Ferrari je bil\n+-- Ferrari je bila\n'), [r] = T.razcleni(d);
  check('odstranjena vrstica »-- …« šteje med odstranjene (popravek vrstice ni napaka), dodana med dodane', nap(d).length === 0 &&
    r.odstranjene.join() === '-- Ferrari je bil' && r.dodane.join() === '5,-- Ferrari je bila', JSON.stringify(r)); }
{ const d = T.razcleni(diff('docs/x.md', '@@ -0,0 +1 @@\n+++ /dev/null\n') + diff('docs/y.md', '@@ -0,0 +1 @@\n+Ferrari\n') + 'diff --git a/z.md b/z.md\n--- a/z.md\n+++ /dev/null\n@@ -1 +0,0 @@\n-Ferrari\n');
  check('glava naslednje datoteke se spet upošteva, izbrisana datoteka izpade', d.map(x => x.pot).join() === 'docs/x.md,docs/y.md', JSON.stringify(d)); }
check('patch z vrsticami konteksta šteje vrstice prav', (nap(diff('docs/y.md', '@@ -1,2 +1,3 @@\n a\n b\n+Porsche\n'))[0] || {}).vrstica === 3);

// ---------- velikost črk, sklanjanje, podčrtaj ----------
for (const [s, w] of [['avto kot ferrari', 'Ferrari'], ['FERRARI', 'Ferrari'], ['s Ferrarijem', 'Ferrari'], ['moj_ferrari_x', 'Ferrari'], ['Ferrari_rdec', 'Ferrari'], ['ferrari-rdeča', 'Ferrari'],
  ['s porschejem', 'Porsche'], ['Toyote in toyoto', 'Toyota'], ['v BMW-ju', 'BMW'], ['bmwja', 'BMW'], ['red_bull', 'Red Bull'], ['aston-martin', 'Aston Martin'], ['s Fordom', 'Ford'], ['avto FORD', 'Ford']])
  check(`»${s}«: zadetek ${w}`, z(s).includes(w), z(s).join());
for (const s of ['audio, Audio, AUDIO', 'mobile, Mobile, Spare', 'jeep road, two jeeps', 'google-services.json', 'const kfc = 1', 'SEAT_H = 1', 'Río Hondo', 'Rio', 'apples, steamed, shells', 'gore Tatre', 'fiatal'])
  check(`»${s}« ni zadetek`, z(s).length === 0, z(s).join());
check('naključje v zapisu base64 ni zadetek', z('"' + 'Ab3+BMW/kTm9'.repeat(12) + '"').length === 0 && z('x+BMW/y').length === 0, z('x+BMW/y').join());

// ---------- navadne besede na začetku stavka: samo opozorilo ----------
const vse = (telo, pot = 'js/a.js') => T.razcleni(diff(pot, telo)).flatMap(d => T.preveriDatoteko(d));
for (const s of ['Seat height is 1.2 m', '// Smart choice of line', 'Shell script', "say: 'Steam rises'", 'the Front Seat', 'Vir. Seat 2 je prazen']) {
  const r = vse('@@ -0,0 +1 @@\n+' + s + '\n'); check(`»${s}«: opozorilo, ne napaka`, r.length === 1 && r[0].opozorilo === true, JSON.stringify(r)); }
for (const s of ['avto Seat iz leta 1990', 'Seat Ibiza', "name: 'Seat'", "{ brand: 'Smart' }", 'Sponzor Shell ob progi', 's Seatom']) {
  const r = vse('@@ -0,0 +1 @@\n+' + s + '\n'); check(`»${s}«: napaka`, r.length === 1 && !r[0].opozorilo, JSON.stringify(r)); }
check('navadna beseda, popravljena v znamko, je napaka', vse('@@ -1 +1 @@\n-Seat height\n+avto Seat\n').some(x => !x.opozorilo));

// ---------- emaili v datotekah ----------
const AFNA = '@', NASLOV = 'ana.primer' + AFNA + 'posta.si';   // sestavljen, da pregled te datoteke ne javi
for (const pot of ['js/a.js', 'README.md', 'tests/x.test.js', 'CLAUDE.md']) { const r = nap(diff(pot, `@@ -0,0 +4 @@\n+Piši na ${NASLOV}.\n`));
  check(`poln email v ${pot}: napaka z vrstico, naslov skrit`, r.length === 1 && r[0].vrstica === 4 && /email »a…@posta\.si«/.test(r[0].sporocilo) && !r[0].sporocilo.includes(NASLOV), JSON.stringify(r)); }
check('email ob prepovedanem izrazu je skrit tudi v izpisu vrstice', !JSON.stringify(vse(`@@ -0,0 +1 @@\n+Ferrari ${NASLOV}\n`)).includes(NASLOV));
check('dovoljeni emaili in podobni zapisi', T.emaili(['noreply@anthropic.com', 'ana@example.com', 'ana@posta.example.org', 'x@y.invalid', 'git@github.com:a/b.git', 'three@0.160.0', 'ikona@2x.png', 'user@host', '@media', 'a @ b.si'].join(' ')).length === 0);
check('skoraj dovoljen naslov ni dovoljen', T.emaili(['noreply#anthropic.com.si', 'ana#mojexample.com', 'x.noreply#anthropic.com'].map(x => x.replace('#', AFNA)).join(' ')).length === 3);
check('premaknjena vrstica z emailom ni napaka, dodatna je', nap(diff('js/a.js', `@@ -1 +1 @@\n-a ${NASLOV}\n+b ${NASLOV}\n`)).length === 0 && nap(diff('js/a.js', `@@ -1 +1,2 @@\n-a ${NASLOV}\n+b ${NASLOV}\n+c ${NASLOV}\n`)).length > 0);

// ---------- osebe v README »Zasluge«: opozorilo ----------
const readme = '# Igra\n\n## Zasluge\n\n- vir A\n- Pisava © The Roboto Project Authors\n- Fotografija © Ana Primer\n- Senčilo © Primer Graphics Devices, Inc.\n\n## Drugo\n';
const dR = T.razcleni(diff('README.md', '@@ -5,0 +6,3 @@\n+- Pisava © The Roboto Project Authors\n+- Fotografija © Ana Primer\n+- Senčilo © Primer Graphics Devices, Inc.\n'));
const op = T.opozorilaOseb(dR, () => readme);
check('osebno ime za © v »Zasluge«: opozorilo (samo za osebo, ne za projekt)', op.length === 1 && op[0].vrstica === 7, JSON.stringify(op));

// ---------- celoten zagon na začasnem repozitoriju ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pravni-'));
const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Claude'); git('config', 'user.email', 'noreply@anthropic.com');
fs.writeFileSync(path.join(dir, 'a.md'), 'Ferrari je bil tu.\n'); git('add', '.'); git('commit', '-q', '-m', 'osnova');
const base = git('rev-parse', 'HEAD').trim();
const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'tools', 'pravni-pregled.js'), '--base', base, ...a], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
fs.writeFileSync(path.join(dir, 'a.md'), 'Ferrari je bila tu.\nNova vrstica.\n'); git('commit', '-q', '-am', 'Popravek\n\n' + T.PODPIS + '\n' + SEJA);
let r = run();
check('čista sprememba: izhod 0', r.status === 0, (r.stdout + r.stderr).trim().split('\n').pop());
fs.mkdirSync(path.join(dir, 'docs', 'proge'), { recursive: true });
fs.writeFileSync(path.join(dir, 'docs', 'proge', 'x.md'), 'naselje Krajnik\n'); git('add', '.'); git('commit', '-q', '-m', 'Kraj\n\n' + T.PODPIS + '\n' + SEJA);
{ const p = T.pregled({ base, cwd: dir });
  check('celoten pregled: kraj gre med opozorila, ne med napake', p.napake.length === 0 && p.opozorila.length === 1 && p.commitov === 2, JSON.stringify(p)); }
// plitev klon: commiti, ki so prišli z združitvijo main, se ne pripišejo veji (tu brez podpisa, torej bi bili opozorilo)
{ const osnova = git('rev-parse', 'HEAD~1').trim(); git('checkout', '-q', '-b', 'veja'); git('checkout', '-q', 'main'); fs.writeFileSync(path.join(dir, 'm.md'), 'main\n'); git('add', '.'); git('commit', '-q', '-m', 'brez podpisa');
  git('checkout', '-q', 'veja'); git('commit', '-q', '--allow-empty', '-m', 'Veja\n\n' + T.PODPIS + '\n' + SEJA); git('merge', '-q', '--no-ff', '-m', 'Merge main', 'main');
  const kl = fs.mkdtempSync(path.join(os.tmpdir(), 'pravni-plitev-'));
  execFileSync('git', ['clone', '-q', '--depth', '4', '-b', 'veja', 'file://' + dir, kl]);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'pravni-pregled.js'), '--base', osnova], { cwd: kl, encoding: 'utf8' });
  const poln = T.pregled({ base: osnova, cwd: dir });
  check('plitev klon: samo commiti veje in obvestilo; poln klon pregleda vse', /Plitev klon/.test(r.stdout) && !/manjka podpis/.test(r.stdout) && r.status === 0 &&
    poln.napake.length === 0 && poln.opozorila.some(x => /manjka podpis/.test(x.sporocilo)), (r.stdout + r.stderr).slice(0, 300));
  fs.rmSync(kl, { recursive: true, force: true }); git('checkout', '-q', 'main'); git('reset', '-q', '--hard', 'HEAD~1'); }
git('commit', '-q', '--allow-empty', '-m', 'Dodano\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>');
r = run('--github');
check('ime modela v sporočilu commita: opozorilo brez poti, izhod 0', r.status === 0 && /^OPOZORILO commit .*ime modela »Sonnet 5\.5«/m.test(r.stdout) &&
  /^::warning title=Pravna vsebina::commit /m.test(r.stdout) && !/NAPAKA|undefined/.test(r.stdout), JSON.stringify(r.stdout.slice(0, 600)));
fs.writeFileSync(path.join(dir, 'b.md'), '++ /dev/null\nNa cilju Monster Energy.\n'); git('add', '.'); git('commit', '-q', '-m', 'Izraz\n\n' + T.PODPIS + '\n' + SEJA);
r = run();
check('prepovedan izraz za vrstico »++ /dev/null«: izhod 1, napaka v slovenščini', r.status === 1 && /b\.md:2: prepovedan izraz »Monster Energy«/.test(r.stdout), JSON.stringify(r.stdout.slice(0, 600)));
fs.rmSync(dir, { recursive: true, force: true });

// ---------- posel v CI ----------
const wf = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'tests.yml'), 'utf8');
check('posel »Pravna vsebina« v tests.yml požene orodje na pull requestu', /name: Pravna vsebina/.test(wf) && /node tools\/pravni-pregled\.js --base/.test(wf) && /pulls\/\$PR\/commits/.test(wf));

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
