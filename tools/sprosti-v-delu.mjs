#!/usr/bin/env node
// Sprostitev zastarelih zakupov (O-8-4, predloga 4 in 5).
// Brez zastavice samo izpiše. Z --izvedi:
//  - PR z oznako v-delu:* brez commita 24 ur izgubi oznako v-delu:* (naloga je spet prosta);
//  - osnutek brez oznake v-delu:* in račun:* brez commita 24 ur dobi oznako »zastarel«;
//    z --zapri se tak osnutek zapre (veja ostane).
// Uporaba: node tools/sprosti-v-delu.mjs [--ur 24] [--izvedi] [--zapri]
import { execFileSync } from 'node:child_process';
const REPO = 'jurekopac26-beep/dirkaska-igra';
const arg = process.argv.slice(2);
const ur = Number(arg[arg.indexOf('--ur') + 1]) || 24;
const izvedi = arg.includes('--izvedi'), zapri = arg.includes('--zapri');
const gh = (...a) => {
  for (let i = 0; ; i++) {
    try { return execFileSync('gh', ['api', ...a], { encoding: 'utf8', maxBuffer: 64 << 20 }); }
    catch (e) { if (i >= 3) throw e; execFileSync('sleep', [String(2 ** i)]); }
  }
};
const prs = gh(`repos/${REPO}/pulls?state=open&per_page=100`, '--paginate',
  '-q', '.[] | {n:.number, d:.draft, l:[.labels[].name], s:.head.sha}').trim().split('\n').filter(Boolean).map(JSON.parse);
// Ne dotikaj se: zaklenjeni PR in pošta računov.
const IZPUSTI = new Set([608, 1061, 1130, 1378, 1505, 1511, 1621, 1625, 1626, 1627]);
const meja = Date.now() - ur * 3600e3;
const sprosti = [], brez = [];
for (const p of prs) {
  if (IZPUSTI.has(p.n)) continue;
  const vd = p.l.filter(x => x.startsWith('v-delu:'));
  const racun = p.l.some(x => x.startsWith('račun:'));
  if (!vd.length && (racun || !p.d)) continue;
  const t = Date.parse(gh(`repos/${REPO}/commits/${p.s}`, '-q', '.commit.committer.date').trim());
  if (t > meja) continue;
  const h = Math.round((Date.now() - t) / 3600e3);
  if (vd.length) sprosti.push({ ...p, vd, h }); else if (!p.l.includes('zastarel')) brez.push({ ...p, h });
}
console.log(`Odprtih PR: ${prs.length}. Zakupov brez commita ${ur} h: ${sprosti.length}. Osnutkov brez oznake računa: ${brez.length}.`);
for (const p of sprosti) {
  console.log(`  sprosti #${p.n} (${p.vd.join(',')}, ${p.h} h)`);
  if (izvedi) for (const l of p.vd) gh('-X', 'DELETE', `repos/${REPO}/issues/${p.n}/labels/${encodeURIComponent(l)}`);
}
for (const p of brez) {
  console.log(`  brez računa #${p.n} (${p.h} h)${zapri ? ' → zapri' : ' → zastarel'}`);
  if (izvedi) {
    gh('-X', 'POST', `repos/${REPO}/issues/${p.n}/labels`, '-f', 'labels[]=zastarel');
    if (zapri) gh('-X', 'PATCH', `repos/${REPO}/pulls/${p.n}`, '-f', 'state=closed');
  }
}
