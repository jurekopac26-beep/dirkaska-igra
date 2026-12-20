#!/usr/bin/env node
// Razdelek »Zasluge« v README.md sestavi iz docs/zasluge/*.md (ena datoteka na progo ali vir; v njej samo vrstice »- …«).
// Nova proga ali nov vir doda svojo datoteko, zato se PR-ji ne prepirajo v README.md. Ročno README »Zasluge« ne urejaj.
//   node tools/zasluge.mjs           znova zapiše README.md od »## Zasluge« do konca
//   node tools/zasluge.mjs --check   izhod 1, če README ni enak sestavljenemu (CI, testi)
// Vrstni red: splosno, skupno, nato proge po abecedi, na koncu promet in zastave. Kliče ga tudi tools/spoji-main.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIRST = ['splosno', 'skupno'], LAST = ['promet', 'zastave'];
const HEAD = '## Zasluge';
export const FROZEN_BEGIN = '<!-- zamrznjene-proge: začetek (vrstice zamrznjenih prog ostanejo v README, ne v docs/zasluge; ne urejaj, orodje jih prepiše nespremenjene) -->';
export const FROZEN_END = '<!-- zamrznjene-proge: konec -->';
const NOTE = 'Razdelek sestavi `node tools/zasluge.mjs` iz [`docs/zasluge/`](docs/zasluge/) (ena datoteka na progo ali vir): vir z licenco dodaj tja, tukaj ga ne urejaj.';

function order(names) {
  const rank = n => FIRST.includes(n) ? FIRST.indexOf(n) - 100 : LAST.includes(n) ? 100 + LAST.indexOf(n) : 0;
  return names.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));
}

// Vrstice iz docs/zasluge (prazne vrstice izpuščene, \r odstranjen).
export function bullets(root = ROOT) {
  const dir = path.join(root, 'docs', 'zasluge');
  if (!fs.existsSync(dir)) return null;
  const names = order(fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3)));
  const out = [];
  for (const n of names) for (const l of fs.readFileSync(path.join(dir, n + '.md'), 'utf8').split('\n')) {
    const s = l.replace(/\r$/, '');
    if (s.trim()) out.push(s);
  }
  return out;
}

// README z razdelkom, sestavljenim znova (vse pred »## Zasluge« ostane, kot je).
export function build(readme, list) {
  const m = readme.match(/(^|\n)## Zasluge[^\n]*\n/);
  const before = m ? readme.slice(0, m.index + m[1].length) : readme.replace(/\n*$/, '\n\n');
  return before + HEAD + '\n\n' + NOTE + '\n\n' + list.join('\n') + '\n' + frozen(readme);
}

// Blok zamrznjenih prog (test: true, pending: true; CLAUDE.md »Proge«): njihovih zaslug ne premikamo v docs/zasluge (datoteke zamrznjenih prog se ne
// ustvarjajo), zato ostanejo v README med oznakama in se pri sestavljanju prepišejo, kakršne so. Vrne blok (z oznakama) ali ''.
export function frozen(readme) {
  const a = readme.indexOf(FROZEN_BEGIN), b = readme.indexOf(FROZEN_END);
  if (a < 0 || b < a) return '';
  return readme.slice(a, b + FROZEN_END.length) + '\n';
}

// Vrstice bloka zamrznjenih prog (brez oznak).
export function frozenLines(readme) {
  const f = frozen(readme);
  return f ? f.split('\n').filter(l => l.startsWith('- ')) : [];
}

// Zapiše README (vrne true, če se je spremenil). check: samo primerja.
export function run(root = ROOT, check = false) {
  const list = bullets(root);
  if (!list) return { ok: true, changed: false, missing: true };
  const file = path.join(root, 'README.md');
  const old = fs.readFileSync(file, 'utf8');
  const neu = build(old, list);
  if (old === neu) return { ok: true, changed: false };
  if (check) return { ok: false, changed: true };
  fs.writeFileSync(file, neu);
  return { ok: true, changed: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const r = run(ROOT, check);
  if (r.missing) { console.log('zasluge: ni docs/zasluge'); process.exit(0); }
  if (!r.ok) { console.error('zasluge: README.md »Zasluge« ni enak docs/zasluge/*.md: poženi node tools/zasluge.mjs'); process.exit(1); }
  console.log(r.changed ? 'zasluge: README.md »Zasluge« znova sestavljen' : 'zasluge: README.md je že enak');
}
