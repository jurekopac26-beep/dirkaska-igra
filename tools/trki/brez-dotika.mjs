#!/usr/bin/env node
// Vožnja brez dotika (Trki C, #1627): odtisi prizorov iz tests/lib/brez-dotika.js in primerjava dveh različic kode korak za korakom.
//   node tools/trki/brez-dotika.mjs                    odtisi stalnih prizorov (Jezero, Toskana) v tej kodi
//   node tools/trki/brez-dotika.mjs --sirsi            še širši prizori na pravih progah (boksi, skoki, prikolica, beg, dirke)
//   node tools/trki/brez-dotika.mjs --proti <ref|mapa> stalni in širši prizori v tej kodi in v drugi različici (git ref ali mapa z index.html):
//                                                      vsak korak, vsak avto, vsako polje bit za bitom; izhod 1 ob prvi razliki
// Pred vsakim PR dela Trki C: --proti <osnova veje>. Vožnja brez dotika se ne sme premakniti v nobeni fiziki.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js'));
const BD = require(path.join(ROOT, 'tests/lib/brez-dotika.js'));
const arg = process.argv.slice(2), ip = arg.indexOf('--proti'), proti = ip >= 0 ? arg[ip + 1] : '';
if (ip >= 0 && !proti) { console.error('--proti <ref|mapa>'); process.exit(2); }

const vrsta = (S, o) => `${S.ime.padEnd(58)} ${o.odtis}  korakov ${String(o.koraki).padStart(5)}${o.dotik ? `  dotik ${o.dotik}` : ''}` +
  `${o.boksi ? `  boksi ${o.boksi}` : ''}${o.prik ? '  prikolica' : ''}${o.beg ? `  beg ${o.beg}` : ''}${o.zrak ? `  zrak ${o.zrak}` : ''}  pot ${o.pot.toFixed(0)} m`;

if (!proti) {
  const C = loadCore(ROOT), L = BD.stalni().concat(arg.includes('--sirsi') ? BD.sirsi() : []);
  for (const S of L) console.log(vrsta(S, BD.tek(C, S)));
  process.exit(0);
}

let mapa = proti, tmp = '';
if (!fs.existsSync(path.join(proti, 'index.html'))) {
  tmp = mapa = fs.mkdtempSync(path.join(os.tmpdir(), 'brez-dotika-'));
  execFileSync('sh', ['-c', `git -C "${ROOT}" archive "${proti}" index.html js | tar -x -C "${tmp}"`], { stdio: ['ignore', 'ignore', 'inherit'] });
}
let bad = 0, n = 0;
try {
  const A = loadCore(mapa), B = loadCore(ROOT);
  for (const S of BD.stalni().concat(BD.sirsi())) {
    n++;
    if (!A.TRACKS.find(d => d.id === S.tid) || !A.MODELS.find(m => m.id === S.model)) { console.log(`${S.ime.padEnd(58)} ni v ${proti} (proga ali model): ni primerjave`); bad++; continue; }
    const pa = BD.podatki(A, S), pb = BD.podatki(B, S);
    const a = BD.tek(A, S, true), b = BD.tek(B, S, true);
    let raz = '';
    for (let k = 0; k < Math.max(a.sled.length, b.sled.length) && !raz; k++) {
      const x = a.sled[k], y = b.sled[k];
      if (!x || !y) { raz = `korak ${k + 1}: ena različica se je ustavila (dotik ${a.dotik} : ${b.dotik})`; break; }
      if (x.length !== y.length) { raz = `korak ${k + 1}: število avtov ${x.length / 12} : ${y.length / 12}`; break; }
      for (let i = 0; i < x.length; i++) if (!Object.is(x[i], y[i])) {
        const f = i % 12; raz = `korak ${k + 1}, avto ${Math.floor(i / 12)}, ${f < 8 ? BD.POLJA[f] : 'prikolica ' + BD.PRIKOLICA[f - 8]}: ${x[i]} : ${y[i]}`; break;
      }
    }
    if (!raz && a.dotik !== b.dotik) raz = `prvi dotik ${a.dotik} : ${b.dotik}`;
    if (raz) bad++;
    console.log(`${raz ? 'RAZLIKA' : 'enako  '} ${vrsta(S, b)}${pa !== pb ? '  (podatki proge ali modela so drugačni)' : ''}${raz ? `\n        ${raz}` : ''}`);
  }
} finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`\n${bad ? 'RAZLIKA' : 'ENAKO'}: ${n - bad}/${n} prizorov bit za bitom enakih proti ${proti}`);
process.exit(bad ? 1 : 0);
