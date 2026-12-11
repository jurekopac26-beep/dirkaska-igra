// Pravni pregled pull requesta (CLAUDE.md, »Pravna varnost« in »Postopek«; posel »Pravna vsebina« v .github/workflows/tests.yml):
//  1. sporočila NOVIH commitov pull requesta (ne zgodovina main): brez imen modelov (Opus, Sonnet, Haiku, Fable, claude-opus-… z
//     različicami) in brez polnih emailov razen noreply@anthropic.com; commit avtorja »Claude« (razen združitev) nosi podpis
//     »Co-Authored-By: Claude <noreply@anthropic.com>«, vsak drug Co-Authored-By je napaka;
//  2. dodane vrstice diffa: brez znamk avtov, podjetij in sponzorjev ter prireditev s seznama tests/lib/prepovedana-imena.js (skupine
//     znamke, podjetja, prireditve; z velikimi in malimi črkami kot v seznamu; izjeme v izjemeSprememb). Šteje samo, kar sprememba doda:
//     izraz, ki ga datoteka v odstranjenih vrsticah izgubi vsaj tolikokrat, kot ga v dodanih dobi (popravek vrstice), ni napaka;
//  3. osebe: dodane vrstice diffa tudi brez imen resničnih oseb s seznama osebe, ki je samo zgoščen (sha256 n-gramov 1–3 besed z
//     veliko začetnico, pravilo v tests/lib/prepovedana-imena.js); sporočilo imena ne izpiše (samo datoteka, vrstica, začetek zgoščene
//     vrednosti); kraj z enakim imenom je izjema v izjemeSprememb.osebe. Poleg tega OPOZORILO (ne napaka) pri dodanih vrsticah README.md
//     v razdelku »Zasluge«, kjer za © ali »avtor/author/by« stoji osebno ime (dve ali tri besede z veliko začetnico, brez besed ustanov).
//   node tools/pravni-pregled.js --base <ref> [--head <ref>] [--commiti <datoteka.json>] [--github]
//     --base     main, s katerim se pull request primerja (na GitHubu HEAD^1 združitvenega commita)
//     --head     stanje pull requesta (privzeto HEAD)
//     --commiti  commiti iz GitHuba (gh api repos/…/pulls/<n>/commits: tabela ali en JSON na vrstico); brez tega git log base..head
//     --github   napake tudi kot opombe GitHuba (::error) in povzetek posla
// Izhod 1, če je kaj napak; opozorila izhoda ne spremenijo.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const W = require('../tests/lib/prepovedana-imena.js');

const PODPIS = 'Co-Authored-By: Claude <noreply@anthropic.com>';
const DOVOLJEN_EMAIL = 'noreply@anthropic.com';
const MODEL = /(^|[^a-z0-9])((claude-)?(opus|sonnet|haiku|fable)([-. ]?\d+(\.\d+)*)?)(?![a-z0-9])/i;
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
const SKUPINE = ['znamke', 'podjetja', 'prireditve'];
const IZJ = W.izjemeSprememb;

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// izraz kot cela beseda (črke vseh pisav), ne del imena v kodi: pred njim ni . _ $ ` in za njim ni _ ( ali .črka (MAN.t, `MAN`, Ford_x)
const IZRAZI = [];
for (const g of SKUPINE) for (const w of W[g]) if (!IZJ.izrazi.includes(w))
  IZRAZI.push({ g, w, re: new RegExp('(?<![\\p{L}\\p{N}._$`])' + esc(w).replace(/\s+/g, '\\s+') + '(?![\\p{L}\\p{N}_(]|\\.\\p{L})', 'gu') });
const ZVEZE = IZJ.zveze.map(z => new RegExp(esc(z).replace(/\s+/g, '\\s+'), 'gi'));
// vrstica brez naslovov URL in dovoljenih zvez (te izraze smejo vsebovati)
const ocisti = (s) => { s = s.replace(/\b(https?|ftp):\/\/\S+|\bwww\.\S+/gi, ' '); for (const z of ZVEZE) s = s.replace(z, ' '); return s; };
const zadetki = (vrstica) => { const s = ocisti(vrstica), out = []; for (const x of IZRAZI) { x.re.lastIndex = 0; const n = (s.match(x.re) || []).length; if (n) out.push([x, n]); } return out; };
const izpuscena = (f) => IZJ.poti.some(re => re.test(f));
// osebe: zgoščeni n-grami z veliko začetnico, ki so na seznamu (brez izjem za to pot); ključ je zgoščena vrednost
const OSEBE = new Set(W.osebe.sha256);
const zadetkiOseb = (vrstica, pot = '') => W.ngrami(ocisti(vrstica), 3, true).map(([h]) => h)
  .filter(h => OSEBE.has(h) && !(IZJ.osebe || []).some(([x, re]) => x === h && re.test(pot)));

// ---------- commiti ----------
const prva = (m) => (m.split('\n')[0] || '').slice(0, 70);
function preveriCommit(c) {
  const napake = [], msg = c.message.replace(/\r\n/g, '\n'), kratko = c.sha.slice(0, 7);
  const kje = `commit ${kratko} (»${prva(msg)}«)`;
  const popravi = 'Popravi sporočilo (zadnji commit: git commit --amend; starejši: git rebase s »reword«) in potisni z git push --force-with-lease.';
  const vrstice = msg.split('\n');
  for (const v of vrstice) { const m = v.match(MODEL); if (m) { napake.push(`${kje}: ime modela »${m[2]}« v vrstici »${v.trim().slice(0, 80)}«. Sporočila commitov so brez imen modelov. ${popravi}`); break; } }
  for (const e of new Set(msg.match(EMAIL) || [])) if (e.toLowerCase() !== DOVOLJEN_EMAIL)
    napake.push(`${kje}: email »${e.replace(/^(.).*@/, '$1…@')}« v sporočilu. Edini dovoljeni email je ${DOVOLJEN_EMAIL} (v podpisu). ${popravi}`);
  // (ključ podpisa brez razlike med velikimi in malimi črkami, kot pri git: GitHub ga ob stiskanju zapiše kot »Co-authored-by«)
  const coa = vrstice.filter(v => /^\s*co-authored-by\s*:/i.test(v)).map(v => v.trim().replace(/^co-authored-by\s*:\s*/i, 'Co-Authored-By: '));
  for (const v of coa) if (v !== PODPIS && !MODEL.test(v)) napake.push(`${kje}: podpis »${v.slice(0, 80)}« ni dovoljen; edini je »${PODPIS}«. ${popravi}`);
  const zdruzitev = c.starsi > 1, bot = /\[bot\]$/i.test(c.login || '') || /^github-actions/i.test(c.avtor || '');
  if (!zdruzitev && !bot && c.avtor === 'Claude' && !coa.includes(PODPIS))
    napake.push(`${kje}: manjka podpis »${PODPIS}« (zadnja vrstica sporočila, pred »Claude-Session: …«). ${popravi}`);
  return napake;
}
// commiti iz gh api (tabela ali JSON po vrsticah) ali iz git log
function commitiIzDatoteke(f) {
  const t = fs.readFileSync(f, 'utf8').trim(); if (!t) return [];
  let arr; try { arr = JSON.parse(t); } catch { arr = t.split('\n').filter(Boolean).map(l => JSON.parse(l)); }
  if (!Array.isArray(arr)) arr = [arr];
  return arr.map(o => ({ sha: o.sha, message: o.commit.message, avtor: o.commit.author && o.commit.author.name, login: o.author && o.author.login, starsi: (o.parents || []).length }));
}
function commitiIzGita(base, head, cwd) {
  const out = execFileSync('git', ['log', '--format=%H%x00%an%x00%P%x00%B%x1e', base + '..' + head], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  return out.split('\x1e').map(s => s.replace(/^\n/, '')).filter(Boolean).map(s => { const [sha, avtor, p, message] = s.split('\x00');
    return { sha, avtor, login: '', starsi: p.trim() ? p.trim().split(/\s+/).length : 0, message: message.replace(/\n+$/, '') }; });
}

// ---------- spremembe ----------
// diff (--unified=0) po datotekah: dodane vrstice s številkami v novi različici in odstranjene vrstice
function razcleni(diff) {
  const dat = []; let cur = null, nova = 0;
  for (const l of diff.split('\n')) {
    if (l.startsWith('diff --git ')) { cur = { pot: null, dodane: [], odstranjene: [], binarna: false }; dat.push(cur); continue; }
    if (!cur) continue;
    if (l.startsWith('+++ ')) { cur.pot = l === '+++ /dev/null' ? null : l.slice(4).replace(/^b\//, ''); continue; }
    if (l.startsWith('--- ')) { if (!cur.pot && l !== '--- /dev/null') cur.stara = l.slice(4).replace(/^a\//, ''); continue; }
    if (l.startsWith('Binary files ')) { cur.binarna = true; continue; }
    const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/); if (h) { nova = +h[1]; continue; }
    if (l.startsWith('+')) cur.dodane.push([nova++, l.slice(1)]);
    else if (l.startsWith('-')) cur.odstranjene.push(l.slice(1));
    else if (l.startsWith(' ')) nova++;   // (vrstica konteksta: diff z več kot --unified=0, npr. »patch« iz GitHuba)
  }
  return dat.filter(d => d.pot);
}
function preveriDatoteko(d) {
  const napake = [];
  if (d.binarna || izpuscena(d.pot)) return napake;
  const dodano = new Map(), odstranjeno = new Map();
  for (const l of d.odstranjene) for (const [x, n] of zadetki(l)) odstranjeno.set(x.w, (odstranjeno.get(x.w) || 0) + n);
  const kje = new Map();
  for (const [st, l] of d.dodane) for (const [x, n] of zadetki(l)) { dodano.set(x.w, (dodano.get(x.w) || 0) + n); if (!kje.has(x.w)) kje.set(x.w, []); kje.get(x.w).push([st, l, x.g]); }
  const osOd = new Map(), osDo = new Map();
  for (const l of d.odstranjene) for (const h of zadetkiOseb(l, d.pot)) osOd.set(h, (osOd.get(h) || 0) + 1);
  for (const [st, l] of d.dodane) for (const h of zadetkiOseb(l, d.pot)) { if (!osDo.has(h)) osDo.set(h, []); osDo.get(h).push(st); }
  for (const [h, vr] of osDo) {
    if (vr.length <= (osOd.get(h) || 0)) continue;
    for (const st of [...new Set(vr)].slice(0, 5)) napake.push({ pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: ime resnične osebe s seznama osebe (zgoščeno ${h.slice(0, 8)}…; ime se ne izpiše). CLAUDE.md, »Pravna varnost«: nikoli ` +
      `imen resničnih oseb. Popravi: preimenuj (npr. opisno ime ovinka, »izmišljen voznik«); če je to v tej datoteki res zemljepisno ime, ` +
      `dodaj [zgoščena vrednost, pot] v izjemeSprememb.osebe v tests/lib/prepovedana-imena.js.` });
  }
  for (const [w, n] of dodano) {
    if (n <= (odstranjeno.get(w) || 0)) continue;
    for (const [st, l, g] of kje.get(w).slice(0, 5)) napake.push({ pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: prepovedan izraz »${w}« (${g}) v »${l.trim().slice(0, 90)}«. CLAUDE.md, »Pravna varnost«: samo zemljepisna imena, brez znamk, ` +
      `podjetij, sponzorjev in prireditev. Popravi: preimenuj v opisno ime (npr. »tovarniški avto«, »gorska dirka«); če je to res zemljepisno ime ` +
      `ali obvezna navedba licence, dodaj zvezo v izjemeSprememb v tests/lib/prepovedana-imena.js.` });
  }
  return napake;
}
// osebe: opozorilo pri dodanih virih v README.md, »Zasluge« (© ali avtor/author/by in osebno ime)
const USTANOVE = /\b(Project|Authors?|Contributors|Survey|Library|Center|Centre|Foundation|Space|University|Universit\w*|Institute|Agency|Data|Database|Commons|Team|Group|Council|Ministry|Office|Service|Programme|Program|Agency|Openstreetmap|OpenStreetMap|Copernicus|Defence|GmbH|Ltd|Inc|e\.V\.)\b/;
const OSEBA = /(©|\b(?:avtor(?:ica|ji)?|author|by)\b:?)\s*((?:\p{Lu}[\p{Ll}'’-]+\s+){1,2}\p{Lu}[\p{Ll}'’-]+)/u;
function opozorilaOseb(dat, branje) {
  const out = [], d = dat.find(x => x.pot === 'README.md'); if (!d || !d.dodane.length) return out;
  const besedilo = branje('README.md'); if (besedilo == null) return out;
  const vr = besedilo.split('\n'); const od = vr.findIndex(l => /^##\s+Zasluge/.test(l)) + 1; if (!od) return out;
  let do_ = vr.findIndex((l, i) => i >= od && /^##\s/.test(l)); if (do_ < 0) do_ = vr.length;
  for (const [st, l] of d.dodane) { if (st <= od || st > do_) continue; const m = l.match(OSEBA);
    if (m && !USTANOVE.test(m[2] + l.slice(m.index + m[0].length, m.index + m[0].length + 16)))   // (»© Ime Podjetja, Inc.«: ustanova)
      out.push({ pot: 'README.md', vrstica: st, sporocilo: `README.md:${st}: vir v »Zasluge« navaja osebo (»${m[1]} …«)? ` +
      `Imen resničnih oseb ne pišemo v repozitorij: navedi ustanovo, projekt ali »avtorji projekta …« (če licenca ime zahteva, naj odloči Matej).` }); }
  return out;
}

// ---------- zagon ----------
function pregled({ base, head = 'HEAD', commiti, cwd = process.cwd() }) {
  const git = (args) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { cwd, encoding: 'utf8', maxBuffer: 1 << 29 });
  const diff = git(['diff', '--no-color', '--no-ext-diff', '--no-renames', '--unified=0', base, head]);
  const dat = razcleni(diff);
  const napake = [], opozorila = [];
  const seznam = commiti ? commitiIzDatoteke(commiti) : commitiIzGita(base, head, cwd);
  for (const c of seznam) for (const s of preveriCommit(c)) napake.push({ sporocilo: s });
  for (const d of dat) napake.push(...preveriDatoteko(d));
  opozorila.push(...opozorilaOseb(dat, (f) => { try { return git(['show', head + ':' + f]); } catch { return null; } }));
  return { napake, opozorila, commitov: seznam.length, datotek: dat.length };
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const base = arg('--base'), gh = a.includes('--github');
  if (!base) { console.error('uporaba: node tools/pravni-pregled.js --base <ref> [--head <ref>] [--commiti <datoteka.json>] [--github]'); process.exit(2); }
  const r = pregled({ base, head: arg('--head') || 'HEAD', commiti: arg('--commiti') });
  const ghEsc = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  for (const n of r.napake) { console.log('NAPAKA ' + n.sporocilo); if (gh) console.log(`::error title=Pravna vsebina${n.pot ? `,file=${n.pot},line=${n.vrstica}` : ''}::${ghEsc(n.sporocilo)}`); }
  for (const o of r.opozorila) { console.log('OPOZORILO ' + o.sporocilo); if (gh) console.log(`::warning title=Pravna vsebina,file=${o.pot},line=${o.vrstica}::${ghEsc(o.sporocilo)}`); }
  const povzetek = `Pravni pregled: ${r.commitov} commitov, ${r.datotek} datotek; ${r.napake.length} napak, ${r.opozorila.length} opozoril.`;
  console.log(povzetek);
  if (gh && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### ' + povzetek + '\n\n' +
    [...r.napake.map(n => '- **napaka** ' + n.sporocilo), ...r.opozorila.map(o => '- opozorilo ' + o.sporocilo)].join('\n') + '\n');
  process.exit(r.napake.length ? 1 : 0);
}
module.exports = { zadetkiOseb, preveriCommit, razcleni, preveriDatoteko, opozorilaOseb, zadetki, pregled, PODPIS };
