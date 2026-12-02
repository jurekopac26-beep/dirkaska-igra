// Test orodja tools/opis-pr.js (posel »Opis PR« v .github/workflows/opis-pr.yml): vrstici »Lastnik:« in »Predaja« v opisu (osnutek samo
// opozorilo), račun iz vrstice Lastnik, oznake v-delu:<račun> (dodaj pravo, odstrani druge; neznan račun samo opozorilo), zagon z
// dogodkom brez pisanja oznak in nastavitve posla (sprožilci, dovoljenja, brez zunanjih akcij).
//   node tests/opis-pr.test.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const T = require('../tools/opis-pr.js');

const ROOT = path.resolve(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// ---------- opis ----------
const DOBER = 'Lastnik: partyslo (O-2-20)\n\n## Opis\n- Kaj in zakaj.\n\n## Predaja\n- Narejeno: vse\n- Testi: zeleni\n- Ostane: nič\n';
const p = (opis, osnutek = false) => T.preveri(opis, osnutek);
check('pravilen opis: račun, brez napak in opozoril', p(DOBER).racun === 'partyslo' && !p(DOBER).napake.length && !p(DOBER).opozorila.length, JSON.stringify(p(DOBER)));
for (const [v, r] of [['**Lastnik:** jure.kopac26 (O-2-20)', 'jure.kopac26'], ['- Lastnik: `croatiadata`', 'croatiadata'], ['lastnik:   BikeTraveler, seja X', 'biketraveler'], ['**Lastnik**: @partyslo', 'partyslo']])
  check(`vrstica »${v}«: račun ${r}`, p(DOBER.replace('Lastnik: partyslo (O-2-20)', v)).racun === r, JSON.stringify(p(DOBER.replace('Lastnik: partyslo (O-2-20)', v))));
const brezL = p(DOBER.replace('Lastnik: partyslo (O-2-20)\n', ''));
check('brez vrstice Lastnik: napaka', brezL.racun === null && brezL.napake.some(e => /Lastnik/.test(e)), brezL.napake.join(' | '));
const nadomestni = p(DOBER.replace('partyslo', '<račun>'));
check('nadomestni <račun> iz predloge: napaka', nadomestni.racun === null && nadomestni.napake.some(e => /nima računa/.test(e)), nadomestni.napake.join(' | '));
check('prazna vrstica »Lastnik:«: napaka', p(DOBER.replace('partyslo (O-2-20)', '')).napake.some(e => /nima računa/.test(e)));
const brezP = p(DOBER.replace('## Predaja', '## Konec'));
check('brez Predaje: napaka', brezP.napake.length === 1 && /Predaja/.test(brezP.napake[0]), brezP.napake.join(' | '));
for (const v of ['Predaja: narejeno vse', '**Predaja**', '### Predaja (O-2-20)', '- Predaja: testi zeleni'])
  check(`»${v}« šteje kot Predaja`, T.imaPredajo('Lastnik: partyslo\n' + v));
check('»Predaja« sredi stavka ne šteje', !T.imaPredajo('Lastnik: partyslo\nTo je predaja seje.'));
const prazen = p('', false), prazenOsn = p(null, true);
check('prazen opis, ne osnutek: dve napaki', prazen.napake.length === 2 && !prazen.opozorila.length, prazen.napake.join(' | '));
check('prazen opis, osnutek: samo opozorili, brez napak', !prazenOsn.napake.length && prazenOsn.opozorila.length === 2, prazenOsn.opozorila.join(' | '));
const neznan = p(DOBER.replace('partyslo', 'nekdo'));
check('neznan račun: opozorilo, ne napaka, brez računa', neznan.racun === null && !neznan.napake.length && neznan.opozorila.some(e => /neznan račun »nekdo«/.test(e)), JSON.stringify(neznan));
check('Windows konci vrstic', p(DOBER.replace(/\n/g, '\r\n')).racun === 'partyslo' && !p(DOBER.replace(/\n/g, '\r\n')).napake.length);
check('štirje računi', T.RACUNI.join() === 'jure.kopac26,partyslo,biketraveler,croatiadata');

// ---------- oznake ----------
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
check('brez oznak: doda v-delu:partyslo', eq(T.oznake([], 'partyslo'), { dodaj: ['v-delu:partyslo'], odstrani: [] }));
check('druge v-delu odstrani, tuje oznake pusti', eq(T.oznake([{ name: 'v-delu:biketraveler' }, { name: 'proge' }, { name: 'v-delu:croatiadata' }], 'partyslo'),
  { dodaj: ['v-delu:partyslo'], odstrani: ['v-delu:biketraveler', 'v-delu:croatiadata'] }));
check('prava oznaka že je: nič', eq(T.oznake([{ name: 'v-delu:partyslo' }, { name: 'proge' }], 'partyslo'), { dodaj: [], odstrani: [] }));
check('brez računa (neznan, manjka): oznak ne spremeni', eq(T.oznake([{ name: 'v-delu:partyslo' }], null), { dodaj: [], odstrani: [] }));

// ---------- zagon z dogodkom (brez --oznake: nič se ne zapiše) ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'opis-pr-'));
const zazeni = (pr, ...a) => {
  const f = path.join(tmp, 'dogodek.json'); fs.writeFileSync(f, JSON.stringify({ action: 'edited', pull_request: { number: 7, labels: [], ...pr } }));
  const env = { ...process.env }; delete env.GITHUB_STEP_SUMMARY;
  return spawnSync(process.execPath, [path.join(ROOT, 'tools', 'opis-pr.js'), '--dogodek', f, ...a], { encoding: 'utf8', env });
};
const ok = zazeni({ body: DOBER, draft: false, labels: [{ name: 'v-delu:croatiadata' }] }, '--github');
check('zagon, pravilen opis: izhod 0, izpis sprememb oznak', ok.status === 0 && /dodaj v-delu:partyslo; odstrani v-delu:croatiadata \(brez --oznake/.test(ok.stdout), ok.stdout + ok.stderr);
const rdec = zazeni({ body: 'Samo opis.', draft: false }, '--github');
check('zagon, ne osnutek brez vrstic: izhod 1, opombi ::error', rdec.status === 1 && (rdec.stdout.match(/::error title=Opis PR::/g) || []).length === 2, rdec.stdout);
const osn = zazeni({ body: 'Samo opis.', draft: true }, '--github');
check('zagon, osnutek brez vrstic: izhod 0, opombi ::warning', osn.status === 0 && (osn.stdout.match(/::warning title=Opis PR::/g) || []).length === 2, osn.stdout);
const nez = zazeni({ body: DOBER.replace('partyslo', 'nekdo'), draft: false, labels: [{ name: 'v-delu:partyslo' }] });
check('zagon, neznan račun: izhod 0, oznak ne spremeni', nez.status === 0 && /neznan račun/.test(nez.stdout) && !/oznake: dodaj/.test(nez.stdout), nez.stdout);
const brezTok = (() => { const f = path.join(tmp, 'd2.json'); fs.writeFileSync(f, JSON.stringify({ pull_request: { number: 7, body: DOBER, labels: [] } }));
  const env = { ...process.env }; delete env.GITHUB_TOKEN; delete env.GH_TOKEN;
  return spawnSync(process.execPath, [path.join(ROOT, 'tools', 'opis-pr.js'), '--dogodek', f, '--oznake'], { encoding: 'utf8', env }); })();
check('--oznake brez žetona: izhod 2, ne kliče GitHuba', brezTok.status === 2 && /GITHUB_TOKEN/.test(brezTok.stderr), brezTok.stderr);
fs.rmSync(tmp, { recursive: true, force: true });

// ---------- posel ----------
const wf = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'opis-pr.yml'), 'utf8');
const tipi = (/pull_request:\s*\n\s*types:\s*\[([^\]]*)\]/.exec(wf) || [])[1] || '';
check('sproži na opened, edited, ready_for_review, synchronize', ['opened', 'edited', 'ready_for_review', 'synchronize'].every(t => new RegExp('\\b' + t + '\\b').test(tipi)), tipi);
check('dovoljenja: pull-requests: write, contents: read, nič drugega', /pull-requests:\s*write/.test(wf) && /contents:\s*read/.test(wf) && !/(issues|actions|checks|statuses|packages|id-token):\s*write/.test(wf));
const akcije = (wf.match(/uses:\s*\S+/g) || []).map(u => u.replace(/uses:\s*/, ''));
check('samo akcije, ki jih repozitorij že uporablja (checkout, setup-node)', akcije.every(a => /^actions\/(checkout|setup-node)@v\d+$/.test(a)), akcije.join(', '));
check('kliče tools/opis-pr.js z --oznake in --github', /node tools\/opis-pr\.js --dogodek "\$GITHUB_EVENT_PATH" --oznake --github/.test(wf));

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
