#!/usr/bin/env node
// Dnevni napredek proti cilju 1.0 na `main` po dnevih (ljubljanski čas): obstoječe proge, posodobljene (O-1-14, 1. 12. 2026; prej 70 prog),
// in 50 avtov do 23. 12. 2026, z idealnima črtama (proge od 1. 12., avti od 9. 11.) do roka. Brez zunanjih knjižnic; samo git in Node.
//   node tools/graf-cilja.mjs                 posodobi docs/graf-cilja.svg in tabelo v docs/graf-cilja.md iz zgodovine origin/main (ali main)
//   node tools/graf-cilja.mjs --ref <veja>    iz druge veje
//   node tools/graf-cilja.mjs --izpis         samo izpiše dneve (brez pisanja datotek)
// Štetje (isto kot meni): proga = datoteka js/tracks/*.js s TRACK_DEFS.push, ki v vrstici z `id:` nima `test: true` ali `pending: true` in ni različica druge (`variantOf`, kot meni);
// posodobljena proga = vrstica z oceno 1 (»skoraj na ravni Pikes Peaka«) v tabeli docs/dodelava-prog.md; cilj so vse prave proge zadnjega dne;
// avto = datoteka js/cars/*.js z VEHICLE_DEFS.push in kategorijo (`cat:`); prometna vozila (brez kategorije) ne štejejo.
// Dan je zadnji commit prve linije `main` tistega dne; dan brez commita prevzame prejšnje stanje. Plitev klon da samo del zgodovine
// (orodje opozori; `git fetch --unshallow origin main`).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const CILJ = { avti: 50, rok: '2026-12-23', od: '2026-11-09', odProge: '2026-12-01' };
// vrstica tabele v docs/dodelava-prog.md (Proga | Vrzeli | Ocena | Odprti PR | Račun) z oceno 1
export const POSODOBLJENA = '^\\|[^|]*\\|[^|]*\\| *1 *\\|[^|]*\\|[^|]*\\| *$';
const TZ = 'Europe/Ljubljana';

export const dan = (sek) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(sek * 1000));
const plus = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export const razlika = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);

// commits: [[sha, sekunde]] v vrstnem redu prve linije (od starejšega) -> Map dan -> sha zadnjega commita tistega dne
export function zadnjiPoDnevih(commits) {
  const m = new Map();
  for (const [sha, s] of commits) m.set(dan(s), sha);
  return m;
}

// vrstice izpisa `git grep -o` (rev:pot:zadetek) -> Map rev -> { proge, avti }
export function prestej(vrstice, revs) {
  const f = new Map(revs.map(r => [r, new Map()]));
  for (const v of vrstice) {
    const i = v.indexOf(':'), j = v.indexOf(':', i + 1);
    if (i < 0 || j < 0) continue;
    const rev = v.slice(0, i), pot = v.slice(i + 1, j), z = v.slice(j + 1);
    if (!f.has(rev)) continue;
    const g = f.get(rev), o = g.get(pot) || new Set();
    if (/TRACK_DEFS\.push/.test(z)) o.add('proga');
    else if (/VEHICLE_DEFS\.push/.test(z)) o.add('vozilo');
    else if (/\bcat: '/.test(z)) o.add('cat');
    else if (/\b(test|pending): true|\bvariantOf: '/.test(z)) o.add('skrita');
    g.set(pot, o);
  }
  const out = new Map();
  for (const [rev, g] of f) {
    let proge = 0, avti = 0;
    for (const [pot, o] of g) {
      if (pot.startsWith('js/tracks/') && o.has('proga') && !o.has('skrita')) proge++;
      if (pot.startsWith('js/cars/') && o.has('vozilo') && o.has('cat')) avti++;
    }
    out.set(rev, { proge, avti, imaAvte: [...g.keys()].some(p => p.startsWith('js/cars/')) });
  }
  return out;
}

// dnevi od prvega do zadnjega (vključno), luknje zapolni s prejšnjim stanjem
export function zapolni(poDnevih, doDne) {
  const dnevi = [...poDnevih.keys()].sort();
  if (!dnevi.length) return [];
  const konec = doDne && doDne > dnevi[dnevi.length - 1] ? doDne : dnevi[dnevi.length - 1], out = [];
  let zadnji = null;
  for (let d = dnevi[0]; d <= konec; d = plus(d, 1)) {
    if (poDnevih.has(d)) zadnji = poDnevih.get(d);
    out.push({ dan: d, ...zadnji });
  }
  return out;
}

// cilj panela: avti 50; posodobljene proge = vse prave proge zadnjega dne
export const ciljZa = (podatki, kljuc) => kljuc === 'posodobljene' ? (podatki.length ? podatki[podatki.length - 1].proge : null) : CILJ[kljuc];

// idealna črta: od stanja na dan odločitve (proge 1. 12., avti 9. 11.) linearno do cilja na rok
export function idealna(podatki, kljuc, cilj = CILJ) {
  const od = kljuc === 'posodobljene' ? cilj.odProge : cilj.od;
  const z = podatki.find(p => p.dan === od) || podatki.find(p => p.dan > od);
  if (!z) return null;
  const n = razlika(z.dan, cilj.rok), a = z[kljuc] || 0, b = kljuc === 'posodobljene' ? ciljZa(podatki, kljuc) : cilj[kljuc];
  return { od: z.dan, a, b, na: (d) => d < z.dan ? null : d >= cilj.rok ? b : a + (b - a) * razlika(z.dan, d) / n };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fmtDan = (d) => +d.slice(8) + '. ' + +d.slice(5, 7) + '.';

function plosca(podatki, kljuc, naslov, x0, y0, w, h) {
  const cilj = ciljZa(podatki, kljuc), L = 34, R = 44, T = 34, B = 26, pw = w - L - R, ph = h - T - B;
  const prvi = podatki[0].dan, n = Math.max(1, razlika(prvi, CILJ.rok));
  const ymax = Math.ceil(Math.max(cilj, ...podatki.map(p => p[kljuc] || 0)) / 10) * 10;
  const X = (d) => x0 + L + pw * razlika(prvi, d) / n, Y = (v) => y0 + T + ph * (1 - v / ymax);
  const s = [];
  s.push(`<text class="t1" x="${x0 + L}" y="${y0 + 16}">${esc(naslov)}</text>`);
  for (let v = 0; v <= ymax; v += 10) s.push(`<line class="grid" x1="${x0 + L}" x2="${x0 + L + pw}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="t2" x="${x0 + L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`);
  // oznake na osi x: prvi dan vsakega meseca in rok
  for (let d = prvi; d <= CILJ.rok; d = plus(d, 1)) if (d.endsWith('-01') || d === CILJ.rok) s.push(`<text class="t2" x="${X(d).toFixed(1)}" y="${y0 + T + ph + 18}" text-anchor="middle">${fmtDan(d)}</text>`);
  // cilj: vodoravna črtkana črta in oznaka
  s.push(`<line class="cilj" x1="${x0 + L}" x2="${x0 + L + pw}" y1="${Y(cilj).toFixed(1)}" y2="${Y(cilj).toFixed(1)}"/><text class="t2" x="${x0 + L + pw + 4}" y="${(Y(cilj) + 4).toFixed(1)}">cilj ${cilj}</text>`);
  const id = idealna(podatki, kljuc);
  if (id) s.push(`<line class="ideal" x1="${X(id.od).toFixed(1)}" y1="${Y(id.a).toFixed(1)}" x2="${X(CILJ.rok).toFixed(1)}" y2="${Y(id.b).toFixed(1)}"><title>idealna črta: ${id.a} (${fmtDan(id.od)}) → ${id.b} (${fmtDan(CILJ.rok)})</title></line>`);
  const tocke = podatki.filter(p => p[kljuc] != null && (kljuc !== 'avti' || p.imaAvte));
  if (tocke.length) {
    s.push(`<polyline class="dej" points="${tocke.map(p => X(p.dan).toFixed(1) + ',' + Y(p[kljuc]).toFixed(1)).join(' ')}"/>`);
    for (const p of tocke) s.push(`<circle class="hit" cx="${X(p.dan).toFixed(1)}" cy="${Y(p[kljuc]).toFixed(1)}" r="5"><title>${fmtDan(p.dan)}: ${p[kljuc]}</title></circle>`);
    const z = tocke[tocke.length - 1];
    s.push(`<circle class="pika" cx="${X(z.dan).toFixed(1)}" cy="${Y(z[kljuc]).toFixed(1)}" r="4"/><text class="t1" x="${(X(z.dan) - 6).toFixed(1)}" y="${(Y(z[kljuc]) - 9).toFixed(1)}" text-anchor="end">${z[kljuc]} (${fmtDan(z.dan)})</text>`);
  }
  return s.join('\n');
}

// panel prog začne teden pred prvim dnem s tabelo dodelave (prej je ni bilo); cilj panela ostane od vseh podatkov
const odPosodobitev = (podatki) => { const i = podatki.findIndex(p => p.posodobljene != null); return i < 0 ? podatki : podatki.slice(Math.max(0, i - 7)); };

export function svg(podatki) {
  const W = 720, H = 300;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H * 2 + 36}" width="${W}" height="${H * 2 + 36}" role="img" aria-label="Napredek proti cilju 1.0: posodobljene proge in avti na main po dnevih">
<style>
svg{--bg:#ffffff;--ink:#191919;--ink2:#666666;--grid:#e6e6e6;--s1:#257de0}
@media (prefers-color-scheme: dark){svg{--bg:#191919;--ink:#efefef;--ink2:#9c9c9c;--grid:#333333;--s1:#338ced}}
.bg{fill:var(--bg)}.t1{fill:var(--ink);font:600 13px system-ui,sans-serif}.t2{fill:var(--ink2);font:11px system-ui,sans-serif}
.grid{stroke:var(--grid);stroke-width:1}.cilj{stroke:var(--ink2);stroke-width:1;stroke-dasharray:2 3}
.ideal{stroke:var(--ink2);stroke-width:2;stroke-dasharray:6 4}.dej{fill:none;stroke:var(--s1);stroke-width:2;stroke-linejoin:round}
.pika{fill:var(--s1);stroke:var(--bg);stroke-width:2}.hit{fill:transparent}
</style>
<rect class="bg" width="100%" height="100%"/>
${plosca(odPosodobitev(podatki), 'posodobljene', `Posodobljene proge na main (cilj: vseh ${ciljZa(podatki, 'posodobljene')} pravih do 23. 12. 2026)`, 0, 0, W, H)}
${plosca(podatki, 'avti', 'Avti na main (cilj 50 do 23. 12. 2026)', 0, H + 20, W, H)}
<text class="t2" x="${W - 8}" y="${H * 2 + 30}" text-anchor="end">polna črta: stanje · črtkana: idealna črta (proge od ${fmtDan(CILJ.odProge)}, avti od ${fmtDan(CILJ.od)}) · posodobljena = ocena 1 v docs/dodelava-prog.md</text>
</svg>
`;
}

// tabela za docs/graf-cilja.md: zadnjih 14 dni in ena vrstica na teden pred tem
export function tabela(podatki) {
  const ip = idealna(podatki, 'posodobljene'), ia = idealna(podatki, 'avti');
  const zadnji = podatki.length - 1, vrstice = podatki.filter((p, i) => i >= zadnji - 13 || (zadnji - i) % 7 === 0);
  const f = (v) => v == null ? '–' : String(Math.round(v * 10) / 10).replace('.', ',');
  const r = ['| Dan | Posodobljene proge | Idealno | Prave proge | Avti | Idealno |', '|---|---|---|---|---|---|'];
  for (const p of vrstice) r.push(`| ${fmtDan(p.dan)} ${p.dan.slice(0, 4)} | ${f(p.posodobljene)} | ${f(ip && ip.na(p.dan))} | ${p.proge} | ${p.imaAvte ? p.avti : '–'} | ${f(ia && ia.na(p.dan))} |`);
  return r.join('\n');
}

function git(args, opt = {}) {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opt });
  if (r.status !== 0) throw new Error('git ' + args.slice(0, 2).join(' ') + ': ' + (r.stderr || '').trim());
  return r.stdout;
}

export function iz_gita(ref, cwd) {
  const commits = git(['log', '--first-parent', '--reverse', '--format=%H %ct', ref], { cwd }).trim().split('\n').filter(Boolean).map(l => { const [h, t] = l.split(' '); return [h, +t]; });
  const poDnevih = zadnjiPoDnevih(commits), revs = [...new Set(poDnevih.values())];
  const vrstice = [];
  for (let i = 0; i < revs.length; i += 50) {   // (git grep čez več revizij naenkrat; ukazna vrstica ostane kratka)
    const r = spawnSync('git', ['grep', '-o', '-E', "TRACK_DEFS\\.push|VEHICLE_DEFS\\.push|\\bcat: '|id: '[a-z0-9_-]+'.*\\b(test|pending): true|\\bvariantOf: '", ...revs.slice(i, i + 50), '--', 'js/tracks/*.js', 'js/cars/*.js'], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status > 1) throw new Error('git grep: ' + r.stderr);
    vrstice.push(...r.stdout.split('\n'));
  }
  const st = prestej(vrstice, revs);
  // posodobljene proge: število vrstic z oceno 1 v docs/dodelava-prog.md (izpis rev:pot:število; brez datoteke ostane null)
  for (let i = 0; i < revs.length; i += 50) {
    const r = spawnSync('git', ['grep', '-c', '-E', POSODOBLJENA, ...revs.slice(i, i + 50), '--', 'docs/dodelava-prog.md'], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status > 1) throw new Error('git grep: ' + r.stderr);
    for (const v of r.stdout.split('\n')) { const k = v.lastIndexOf(':'), rev = v.slice(0, v.indexOf(':')); if (k > 0 && st.has(rev)) st.get(rev).posodobljene = +v.slice(k + 1); }
  }
  // datoteka obstaja, a nobene ocene 1: git grep -c je ne izpiše, štejemo 0
  for (const rev of revs) if (st.get(rev).posodobljene == null && spawnSync('git', ['cat-file', '-e', rev + ':docs/dodelava-prog.md'], { cwd }).status === 0) st.get(rev).posodobljene = 0;
  const m = new Map();
  for (const [d, sha] of poDnevih) { const s = st.get(sha); if (s.proge || s.imaAvte) m.set(d, s); }
  return m;
}

function main() {
  const a = process.argv.slice(2), koren = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const ri = a.indexOf('--ref');
  let ref = ri >= 0 ? a[ri + 1] : null;
  if (!ref) ref = spawnSync('git', ['rev-parse', '--verify', '-q', 'origin/main'], { cwd: koren }).status === 0 ? 'origin/main' : 'main';
  if (git(['rev-parse', '--is-shallow-repository'], { cwd: koren }).trim() === 'true') console.error('opozorilo: plitev klon, zgodovina je nepopolna (git fetch --unshallow origin main)');
  const podatki = zapolni(iz_gita(ref, koren), dan(Date.now() / 1000));
  if (!podatki.length) { console.error('ni podatkov na ' + ref); process.exit(1); }
  const z = podatki[podatki.length - 1], ip = idealna(podatki, 'posodobljene'), ia = idealna(podatki, 'avti');
  const povzetek = `${fmtDan(z.dan)} ${z.dan.slice(0, 4)}: ${z.posodobljene ?? 0}/${z.proge} posodobljenih prog (idealno ${ip ? Math.round(ip.na(z.dan)) : '–'}), ${z.avti}/${CILJ.avti} avtov (idealno ${ia ? Math.round(ia.na(z.dan)) : '–'}); do roka še ${Math.max(0, razlika(z.dan, CILJ.rok))} dni`;
  if (a.includes('--izpis')) { for (const p of podatki) console.log(p.dan, p.posodobljene ?? '-', p.proge, p.imaAvte ? p.avti : '-'); console.log(povzetek); return; }
  writeFileSync(path.join(koren, 'docs/graf-cilja.svg'), svg(podatki));
  const md = path.join(koren, 'docs/graf-cilja.md');
  if (existsSync(md)) {
    const t = readFileSync(md, 'utf8'), s = '<!-- graf-cilja:začetek -->', e = '<!-- graf-cilja:konec -->', i = t.indexOf(s), j = t.indexOf(e);
    if (i >= 0 && j > i) writeFileSync(md, t.slice(0, i + s.length) + '\n**' + povzetek + '** (`' + ref + '`)\n\n' + tabela(podatki) + '\n' + t.slice(j));
  }
  console.log(povzetek);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
