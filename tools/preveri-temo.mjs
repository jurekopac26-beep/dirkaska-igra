#!/usr/bin/env node
// Preverba pred ZAČETKOM (O-8-4, predlog 3) in zaklep ob prevzemu (O-8-7, točki 3 in 5). Obvezna pred vrstico ZAČETEK v pošti.
// Uporaba: node tools/preveri-temo.mjs <id> [--racun <ime>] [--del <zvok|kamera|tribune|svetloba|meni|...>] [--prevzemi]
//   --prevzemi: ob »Prosto« zapiše prevzem v docs/delo.md (stanje »v delu <datum>«, račun); drugi prevzem iste naloge zavrne.
//   Ob zavrnitvi izpiše naslednjo prosto nalogo računa, če je lastna vrsta prazna ali blokirana, pa prvo iz »Rezerve«.
// Izhod 0 = sme začeti; 1 = zasedeno ali ni dodeljeno temu računu; 2 = napačna uporaba.
// Za teste: DELO_MD=<pot> namesto docs/delo.md, DODELAVA_MD=<pot> namesto docs/dodelava-prog.md, PREVERI_TEMO_BREZ_GH=1 brez branja odprtih PR.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = 'jurekopac26-beep/dirkaska-igra';
const celice = l => l.split('|').slice(1, -1).map(s => s.trim());

// Tabeli »Naloge« in »Rezerva« iz docs/delo.md: vrstice z indeksom v besedilu.
export function beriDelo(besedilo) {
  const vrst = besedilo.split('\n'), out = { naloge: [], rezerva: [] };
  let odsek = null;
  vrst.forEach((l, i) => {
    if (/^## /.test(l)) odsek = /^## Naloge/.test(l) ? 'naloge' : /^## Rezerva/.test(l) ? 'rezerva' : null;
    else if (odsek && /^\| /.test(l) && !/^\|\s*(Id|---)/.test(l)) {
      const c = celice(l);
      out[odsek].push(odsek === 'naloge'
        ? { i, id: c[0], naloga: c[1], ure: c[2], racun: c[3], stanje: c[4], pr: c[5] }
        : { i, id: c[0], naloga: c[1], ure: c[2], racun: c[3] });
    }
  });
  return out;
}

const prosta = n => n?.stanje === 'prosto';

// Lastnik proge iz docs/dodelava-prog.md: stolpec po imenu glave »Račun« (tabeli imata različno število stolpcev, npr. še »Rok«).
// Vrne null, če proge ni; '' za prazen stolpec.
export function lastnikProge(besedilo, id) {
  let k = -1;
  for (const l of besedilo.split('\n')) {
    if (!/^\|/.test(l)) { k = -1; continue; }
    const c = celice(l);
    if (/^-+$/.test(c[0])) continue;
    if (c.includes('Račun') && !c.some(x => x.includes('(`'))) { k = c.indexOf('Račun'); continue; }
    if (k >= 0 && c[0].includes('(`' + id + '`)')) return c[k] ?? '';
  }
  return null;
}

// Odprt PR teme: »ovira« ali »opozorilo«. Oznaka v-delu:<isti račun> je opozorilo (svoj PR); tuja oznaka ali commit v 24 h je ovira.
export function presodiPR(oznake, ur, racun) {
  const vd = oznake.filter(x => x.startsWith('v-delu:'));
  if (racun && vd.length && vd.every(x => x === 'v-delu:' + racun)) return 'opozorilo';
  return vd.length || ur < 24 ? 'ovira' : null;
}

// Naslednja naloga za račun: najprej lastna prosta, sicer prva prosta iz rezerve.
export function naslednja(besedilo, racun, brez = null) {
  const d = beriDelo(besedilo);
  const lastna = d.naloge.find(n => n.racun === racun && prosta(n) && n.id !== brez);
  if (lastna) return { vir: 'lastna', ...lastna };
  const nal = new Map(d.naloge.map(n => [n.id, n]));
  const r = d.rezerva.find(n => n.id !== brez && prosta(nal.get(n.id)));
  return r ? { vir: 'rezerva', ...r } : null;
}

// Ovire za prevzem iz docs/delo.md (prazno = sme).
export function ovireDelo(besedilo, id, racun) {
  const d = beriDelo(besedilo), n = d.naloge.find(x => x.id === id);
  if (!n) return { najdena: false, ovire: [] };
  const ovire = [];
  if (!prosta(n)) ovire.push(`v docs/delo.md: ${n.stanje} (${n.racun}${n.pr && n.pr !== '—' ? ', ' + n.pr : ''})`);
  else if (racun && n.racun !== '—' && n.racun !== racun && !d.rezerva.some(r => r.id === id))
    ovire.push(`naloga je dodeljena računu ${n.racun} in ni v rezervi`);
  return { najdena: true, naloga: n, ovire };
}

// Zapis prevzema: stanje »v delu <datum>«, račun; naloga gre iz rezerve. Vrne novo besedilo ali vrže napako.
export function prevzemi(besedilo, id, racun, datum) {
  const { najdena, naloga, ovire } = ovireDelo(besedilo, id, racun);
  if (!najdena) throw new Error(`naloge ${id} ni v docs/delo.md`);
  if (ovire.length) throw new Error(ovire.join('; '));
  const vrst = besedilo.split('\n'), c = celice(vrst[naloga.i]);
  c[3] = racun; c[4] = `v delu ${datum}`;
  vrst[naloga.i] = `| ${c.join(' | ')} |`;
  const r = beriDelo(besedilo).rezerva.find(x => x.id === id);
  if (r) vrst.splice(r.i, 1);
  return vrst.join('\n');
}

export const danes = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Ljubljana', day: 'numeric', month: 'numeric' }).formatToParts(d).map(x => [x.type, x.value]));
  return `${p.day}. ${p.month}.`;
};

function main() {
  const a = process.argv.slice(2);
  const tema = a.find((x, i) => !x.startsWith('--') && !['--racun', '--del'].includes(a[i - 1]));
  const opt = k => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
  const racun = opt('--racun'), del = opt('--del'), zakleni = a.includes('--prevzemi');
  if (!tema || (zakleni && !racun)) { console.error('Uporaba: node tools/preveri-temo.mjs <id> [--racun ime] [--del del] [--prevzemi]  (--prevzemi zahteva --racun)'); process.exit(2); }
  const DELO = process.env.DELO_MD || fileURLToPath(new URL('../docs/delo.md', import.meta.url));
  let delo = null;
  try { delo = readFileSync(DELO, 'utf8'); } catch {}
  const gh = (...x) => {
    for (let i = 0; ; i++) {
      try { return execFileSync('gh', ['api', ...x], { encoding: 'utf8', maxBuffer: 64 << 20 }); }
      catch (e) { if (i >= 3) throw e; execFileSync('sleep', [String(2 ** i)]); }
    }
  };
  const re = new RegExp(`(^|[^a-z0-9])${tema.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
  const ovire = [];
  // 1. Seznam dela (docs/delo.md); če naloge v njem ni, lastnik proge iz stolpca »Račun« v docs/dodelava-prog.md.
  const od = delo ? ovireDelo(delo, tema, racun) : { najdena: false, ovire: [] };
  if (od.najdena) { console.log(`docs/delo.md: ${od.naloga.naloga} · ${od.naloga.racun} · ${od.naloga.stanje}`); ovire.push(...od.ovire); }
  else {
    if (zakleni) ovire.push(`naloge ${tema} ni v docs/delo.md (najprej jo vpiše seja Matej)`);
    try {
      const lastnik = lastnikProge(readFileSync(process.env.DODELAVA_MD || new URL('../docs/dodelava-prog.md', import.meta.url), 'utf8'), tema);
      if (lastnik !== null) console.log(`Lastnik proge: ${lastnik || '(prosto)'}`);
      if (racun && lastnik && !lastnik.includes(racun)) ovire.push(`proga je dodeljena računu ${lastnik}`);
    } catch {}
  }
  // 2. Odprti PR z oznako v-delu:* ali commitom v zadnjih 24 h (strani po 100).
  if (!process.env.PREVERI_TEMO_BREZ_GH) {
    const prs = [];
    for (let s = 1; ; s++) {
      const del_ = gh(`repos/${REPO}/pulls?state=open&per_page=100&page=${s}`,
        '-q', '.[] | {n:.number, t:.title, b:.head.ref, l:[.labels[].name], s:.head.sha}').trim().split('\n').filter(Boolean).map(JSON.parse);
      prs.push(...del_);
      if (del_.length < 100) break;
    }
    for (const p of prs.filter(p => re.test(p.t.toLowerCase()) || re.test(p.b.toLowerCase()))) {
      const vd = p.l.filter(x => x.startsWith('v-delu:'));
      const h = (Date.now() - Date.parse(gh(`repos/${REPO}/commits/${p.s}`, '-q', '.commit.committer.date').trim())) / 3600e3;
      const delPR = del ? re.test(p.b.toLowerCase()) && p.b.toLowerCase().includes(del.toLowerCase()) : true;
      const opis = `#${p.n} ${p.b} (${vd.join(',') || 'brez v-delu'}, zadnji commit pred ${Math.round(h)} h)`;
      console.log(`PR: ${opis}`);
      const p_ = delPR ? presodiPR(p.l, h, racun) : null;
      if (p_ === 'ovira') ovire.push(`zasedeno: ${opis}`);
      else if (p_ === 'opozorilo') console.log(`Opozorilo: svoj PR ${opis}; nadaljuj v njem, ne odpiraj novega.`);
    }
  }
  if (ovire.length) {
    console.log('NE ZAČNI:\n  ' + ovire.join('\n  '));
    const n = delo && racun ? naslednja(delo, racun, tema) : null;
    if (n) console.log(n.vir === 'lastna'
      ? `Naslednja naloga računa ${racun}: ${n.id} (${n.naloga}, ${n.ure} h)`
      : `Lastna vrsta je prazna ali blokirana. Iz rezerve: ${n.id} (${n.naloga}, ${n.ure} h); prevzem: node tools/preveri-temo.mjs ${n.id} --racun ${racun} --prevzemi`);
    else if (delo && racun) console.log('Ni proste naloge ne v lastni vrsti ne v rezervi: javi seji Matej.');
    process.exit(1);
  }
  if (zakleni) {
    writeFileSync(DELO, prevzemi(delo, tema, racun, danes()));
    console.log(`Prevzeto: ${tema} → ${racun}, v delu ${danes()} (docs/delo.md). Commitaj docs/delo.md v PR teme.`);
  }
  console.log(`Prosto. V ZAČETEK vpiši: ${tema}${del ? ' / ' + del : ''}${racun ? ' (' + racun + ')' : ''}, nato oznako v-delu:<račun> na PR teme.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
