#!/usr/bin/env node
// Preverba pred ZAČETKOM (O-8-4, predlog 3). Obvezna pred vrstico ZAČETEK v pošti.
// Uporaba: node tools/preveri-temo.mjs <proga-ali-tema> [--racun <ime>] [--del <zvok|kamera|tribune|svetloba|meni|...>]
// Izhod 0 = sme začeti; 1 = tema je zasedena ali ni dodeljena temu računu.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const REPO = 'jurekopac26-beep/dirkaska-igra';
const a = process.argv.slice(2);
const tema = a.find(x => !x.startsWith('--') && a[a.indexOf(x) - 1]?.startsWith('--') !== true);
const opt = k => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
const racun = opt('--racun'), del = opt('--del');
if (!tema) { console.error('Uporaba: node tools/preveri-temo.mjs <proga-ali-tema> [--racun ime] [--del del]'); process.exit(2); }
const gh = (...x) => {
  for (let i = 0; ; i++) {
    try { return execFileSync('gh', ['api', ...x], { encoding: 'utf8', maxBuffer: 64 << 20 }); }
    catch (e) { if (i >= 3) throw e; execFileSync('sleep', [String(2 ** i)]); }
  }
};
const re = new RegExp(`(^|[^a-z0-9])${tema.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
const ovire = [];
// 1. Lastnik proge (stolpec »Račun« v docs/dodelava-prog.md).
try {
  const vrst = readFileSync(new URL('../docs/dodelava-prog.md', import.meta.url), 'utf8').split('\n').find(l => l.includes('(`' + tema + '`)'));
  const lastnik = vrst?.split('|').slice(-2, -1)[0]?.trim();
  if (vrst) console.log(`Lastnik proge: ${lastnik || '(prosto)'}`);
  if (racun && lastnik && !lastnik.includes(racun)) ovire.push(`proga je dodeljena računu ${lastnik}`);
} catch {}
// 2. Odprti PR z oznako v-delu:* ali commitom v zadnjih 24 h.
const prs = gh(`repos/${REPO}/pulls?state=open&per_page=100`, '--paginate',
  '-q', '.[] | {n:.number, t:.title, b:.head.ref, l:[.labels[].name], s:.head.sha}').trim().split('\n').filter(Boolean).map(JSON.parse);
for (const p of prs.filter(p => re.test(p.t.toLowerCase()) || re.test(p.b.toLowerCase()))) {
  const vd = p.l.filter(x => x.startsWith('v-delu:'));
  const h = (Date.now() - Date.parse(gh(`repos/${REPO}/commits/${p.s}`, '-q', '.commit.committer.date').trim())) / 3600e3;
  const delPR = del ? re.test(p.b.toLowerCase()) && p.b.toLowerCase().includes(del.toLowerCase()) : true;
  const opis = `#${p.n} ${p.b} (${vd.join(',') || 'brez v-delu'}, zadnji commit pred ${Math.round(h)} h)`;
  console.log(`PR: ${opis}`);
  if (delPR && (vd.length || h < 24)) ovire.push(`zasedeno: ${opis}`);
}
if (ovire.length) { console.log('NE ZAČNI:\n  ' + ovire.join('\n  ')); process.exit(1); }
console.log(`Prosto. V ZAČETEK vpiši: ${tema}${del ? ' / ' + del : ''}${racun ? ' (' + racun + ')' : ''}, nato oznako v-delu:<račun> na PR teme.`);
