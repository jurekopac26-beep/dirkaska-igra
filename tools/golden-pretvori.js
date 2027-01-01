// Prehod na golden po progah (tests/lib/golden.js) za vejo, ki ima še stare skupne tests/golden/{sim,races,world}.json: spoj z main se ustavi s
// sporom (main jih je izbrisal, veja spremenila). Orodje v odprtem spoju prenese samo ključe, ki jih je veja spremenila, dodala ali izbrisala od
// skupnega prednika z main, v tests/golden/proge/<id>.json, vse drugo pusti, kot je na main, in stare datoteke odstrani (tudi iz indeksa).
//   git fetch origin main && git merge origin/main     (ali node tools/spoji-main.mjs; spoj ostane odprt)
//   node tools/golden-pretvori.js
//   ... reši druge spore (tests/golden/perf.json), nato git commit --no-edit
// Prenos mora biti v združitvenem commitu: navaden commit s tests/golden/** zavrne tools/ci-zascite.js.
// Ključ, ki sta ga spremenili obe strani, dobi vrednost veje in je izpisan: prava vrednost spoja ni nobena od obeh, zato te proge osveži
// golden.yml. Ključ, ki ga je main izbrisal (proge ni več), ostane izbrisan.
//   izhod: 0 preneseno ali ni kaj prenesti, 2 napaka (spoj ni odprt, main še nima golden po progah, neberljiv JSON); ob napaki nič ne zapiše
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const G = require('../tests/lib/golden.js');

const ROOT = path.join(__dirname, '..');
const stara = (v) => `tests/golden/${v}.json`;
const enako = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function git(args, { smePasti = false } = {}) {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
  if (r.status !== 0) { if (smePasti) return null; throw new Error(`git ${args.join(' ')}: ${(r.stderr || '').trim()}`); }
  return r.stdout;
}

// spremembe veje (osnova -> veja) v tabelo main: { tabela, preneseni, obe: [{ kljuc, izbrisan, naVeji }] }
function prenesi(osnova, veja, main) {
  const tabela = Object.assign({}, main), preneseni = [], obe = [];
  for (const k of [...new Set([...Object.keys(osnova), ...Object.keys(veja)])].sort()) {
    if (enako(osnova[k], veja[k])) continue;                                  // (veja ga ni spremenila)
    if (enako(veja[k], main[k])) continue;                                    // (obe strani enako: ni kaj prenesti)
    const izbrisan = k in osnova && !(k in main);
    if (!enako(osnova[k], main[k])) obe.push({ kljuc: k, izbrisan, naVeji: k in veja });
    if (izbrisan) continue;
    if (k in veja) tabela[k] = veja[k]; else delete tabela[k];
    preneseni.push(k);
  }
  return { tabela, preneseni, obe };
}

function pretvori() {
  if (!git(['rev-parse', '-q', '--verify', 'MERGE_HEAD'], { smePasti: true })) throw new Error('spoj ni odprt: najprej git fetch origin main && git merge origin/main (veja s spojem, ki je že v commitu, nima več česa prenesti)');
  const beri = (ref, v) => { const t = git(['show', `${ref}:${stara(v)}`], { smePasti: true }); return t === null ? null : JSON.parse(t); };
  const vrste = G.VRSTE.filter(v => git(['cat-file', '-e', `HEAD:${stara(v)}`], { smePasti: true }) !== null);
  if (!vrste.length) return { vrste, izpis: ['Veja nima starih tests/golden/{sim,races,world}.json: ni kaj prenesti.'] };
  const naMain = G.VRSTE.filter(v => git(['cat-file', '-e', `MERGE_HEAD:${stara(v)}`], { smePasti: true }) !== null);
  if (naMain.length || !git(['ls-tree', '--name-only', 'MERGE_HEAD', 'tests/golden/proge/'])) throw new Error('main (MERGE_HEAD) še nima golden po progah (tests/golden/proge/): prenos ni potreben');
  const baza = git(['merge-base', 'HEAD', 'MERGE_HEAD']).trim();
  // (najprej vse prebere in izračuna, šele nato piše)
  const delo = vrste.map(v => {
    const o = beri(baza, v);
    if (!o) throw new Error(`skupni prednik ${baza.slice(0, 9)} nima ${stara(v)}: sprememb veje ni mogoče določiti`);
    return Object.assign({ v }, prenesi(o, beri('HEAD', v), G.beri(v)));
  });
  const izpis = [`Golden po progah: spremembe veje od ${baza.slice(0, 9)}.`], proge = new Set();
  for (const { v, tabela, preneseni, obe } of delo) {
    // (cela tabela, polno: proga, ki je izgubila zadnji ključ, izgubi vrsto; nespremenjenih datotek pisi ne zapiše)
    if (preneseni.length) G.pisi(v, tabela, { polno: true });
    izpis.push(`${v}: preneseno ${preneseni.length}${preneseni.length ? ` (${preneseni.join(', ')})` : ''}`);
    for (const { kljuc, izbrisan, naVeji } of obe) { izpis.push(`  OBE STRANI ${kljuc}: ${izbrisan ? 'main ga je izbrisal, ostane izbrisan' : naVeji ? 'vzeta vrednost veje' : 'veja ga je izbrisala, izbrisan'}`); if (!izbrisan) proge.add(kljuc.split('/')[0]); }
  }
  for (const v of vrste) { git(['rm', '-q', '-f', '--cached', '--ignore-unmatch', '--', stara(v)]); fs.rmSync(path.join(ROOT, stara(v)), { force: true }); }
  git(['add', '-A', '--', 'tests/golden/proge']);
  izpis.push(`Odstranjeno: ${vrste.map(stara).join(', ')}.`);
  if (proge.size) izpis.push(`Te proge sta spremenili obe strani, po spoju jih osveži golden.yml: ${[...proge].sort().join(',')}`);
  const spori = git(['diff', '--name-only', '--diff-filter=U']).split('\n').filter(Boolean);
  izpis.push(spori.length ? `Še odprti spori: ${spori.join(', ')}. Nato git commit --no-edit.` : 'Ni več sporov: git commit --no-edit.');
  return { vrste, izpis };
}

module.exports = { prenesi };

if (require.main === module) {
  try { console.log(pretvori().izpis.join('\n')); } catch (e) { console.error('golden-pretvori: ' + e.message); process.exit(2); }
}
