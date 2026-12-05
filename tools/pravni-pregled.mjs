// Pravni pregled sprememb (CLAUDE.md, »Pravna varnost«; predlog 5. 12.): v dodanih vrsticah diffa poišče prepovedane vire zemljevidov
// in znane znamke avtov ter podjetja; ob najdbi konča z 1 in jasnim sporočilom. Lahek (brez brskalnika), za korak »Pravno« v CI.
// Seznam: tools/pravni-seznam.json (viri, dodatna imena, dvoumne besede, dovoljene poti); znamke in podjetja iz tests/lib/prepovedana-imena.js.
// Imena se iščejo kot cela beseda, z veliko začetnico kot na seznamu (»Ford« da, »ford« ne); viri ne glede na velikost črk.
//   node tools/pravni-pregled.mjs                       dodane vrstice glede na origin/main (merge-base) do HEAD
//   node tools/pravni-pregled.mjs --base HEAD^1         dodane vrstice med HEAD^1 in HEAD (CI na pull_request: spojitveni commit)
//   node tools/pravni-pregled.mjs --datoteke a.js,b.md  cele datoteke (vse vrstice)
// Vir v vrstici z zanikanjem (»nikoli Google …«) je citat pravila in se ne šteje. Izjema za eno vrstico: oznaka »pravni-pregled: dovoljeno« v isti vrstici (npr. citat pravila). Izhod: 0 čisto, 1 najdbe, 2 napaka.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 512 << 20 }); return r.status === 0 ? r.stdout : null; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function pravila(seznam = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'pravni-seznam.json'), 'utf8')), imena = require('../tests/lib/prepovedana-imena.js')) {
  const dv = new Set(seznam.dvoumne);
  const vse = [...new Set([...imena.znamke, ...imena.podjetja, ...seznam.dodatno])].filter(n => !dv.has(n));
  return {
    vir: new RegExp(seznam.viri.join('|'), 'i'),
    ime: new RegExp('(?<![A-Za-z0-9])(' + vse.sort((a, b) => b.length - a.length).map(esc).join('|') + ')(?![A-Za-z0-9])'),
    poti: seznam.dovoljenePoti.map(p => new RegExp(p)), oznaka: seznam.oznaka,
    zanikanje: seznam.zanikanje ? new RegExp(seznam.zanikanje, 'i') : null,
  };
}

// dodane vrstice iz »git diff -U0«: [{ file, line, text }]
export function dodane(diff) {
  const out = []; let file = null, n = 0;
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) { file = l.startsWith('+++ b/') ? l.slice(6) : null; continue; }
    const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (h) { n = Number(h[1]); continue; }
    if (file && l.startsWith('+')) out.push({ file, line: n++, text: l.slice(1) });
  }
  return out;
}

export function preglej(vrstice, P = pravila()) {
  const najdbe = [];
  for (const v of vrstice) {
    if (P.poti.some(r => r.test(v.file)) || v.text.includes(P.oznaka)) continue;
    const a = v.text.match(P.vir), b = v.text.match(P.ime);
    if (a && !(P.zanikanje && P.zanikanje.test(v.text))) najdbe.push({ ...v, vrsta: 'prepovedan vir zemljevidov', kaj: a[0] });
    if (b) najdbe.push({ ...v, vrsta: 'znamka ali podjetje', kaj: b[1] });
  }
  return najdbe;
}

function main(argv) {
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  let vrstice;
  if (opt('--datoteke')) {
    vrstice = opt('--datoteke').split(',').filter(Boolean).flatMap(f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').map((text, i) => ({ file: f, line: i + 1, text })));
  } else {
    let base = opt('--base');
    if (!base) {
      const main = git('rev-parse', '--verify', '-q', 'origin/main') ? 'origin/main' : 'main';
      base = (git('merge-base', main, 'HEAD') || '').trim();
      if (!base) { console.error('pravni-pregled: ni skupnega commita z main (--base <ref>)'); return 2; }
    }
    const diff = git('diff', '-U0', '--no-color', '--no-ext-diff', base, 'HEAD');
    if (diff == null) { console.error('pravni-pregled: git diff ' + base + ' HEAD ni uspel'); return 2; }
    vrstice = dodane(diff);
  }
  const najdbe = preglej(vrstice);
  if (!najdbe.length) { console.log(`pravni pregled: ${vrstice.length} vrstic, brez najdb.`); return 0; }
  console.log(`PRAVNI PREGLED: ${najdbe.length} najdb (CLAUDE.md, »Pravna varnost«: samo OSM in javni višinski modeli; brez znamk avtov in podjetij).`);
  for (const f of najdbe.slice(0, 50)) console.log(`  ${f.file}:${f.line}: ${f.vrsta} »${f.kaj}«: ${f.text.trim().slice(0, 140)}`);
  if (najdbe.length > 50) console.log(`  … in še ${najdbe.length - 50}`);
  console.log('Popravi besedilo (zemljepisno ime ali opis brez znamke). Citat pravila: oznaka »pravni-pregled: dovoljeno« v vrstici; dvoumna beseda (kraj, žival) ali pot s pravili: tools/pravni-seznam.json.');
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error('pravni-pregled: ' + e.message); process.exitCode = 2; }
}
