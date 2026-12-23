// Pravni pregled pull requesta (CLAUDE.md, »Pravna varnost« in »Postopek«; posel »Pravna vsebina« v .github/workflows/tests.yml):
//  1. sporočila NOVIH commitov pull requesta (ne zgodovina main): brez imen modelov (Opus, Sonnet, Haiku, Fable, claude-opus-… z
//     različicami) in brez polnih emailov razen noreply@anthropic.com; commit avtorja »Claude« (razen združitev) nosi podpis
//     »Co-Authored-By: Claude <noreply@anthropic.com>«, drugega Co-Authored-By ni. Vse to je OPOZORILO, ne napaka (odločitev 22. 12.,
//     kot tools/ci-zascite.js): starih commitov ne prepisujemo, v squash gre samo naslov pull requesta;
//  2. dodane vrstice diffa: brez znamk avtov, podjetij in sponzorjev ter prireditev s seznama tests/lib/prepovedana-imena.js (skupine
//     znamke, podjetja, prireditve; nedvoumne znamke in podjetja v kakršnih koli črkah, sklanjane in s podčrtajem, drugo z velikimi in
//     malimi črkami kot v seznamu; navadna beseda na začetku stavka, »Seat height«, je OPOZORILO; izjeme v izjemeSprememb) in brez
//     polnih emailov (tudi v testih in pravilih; dovoljeni noreply@anthropic.com in zgledi example.com). Šteje samo, kar sprememba doda:
//     izraz, ki ga datoteka v odstranjenih vrsticah izgubi vsaj tolikokrat, kot ga v dodanih dobi (popravek vrstice), ni napaka;
//  3. osebe: dodane vrstice diffa tudi brez imen resničnih oseb s seznama osebe, ki je samo zgoščen (sha256 n-gramov 1–3 besed z
//     veliko začetnico, pravilo v tests/lib/prepovedana-imena.js); sporočilo imena ne izpiše (samo datoteka, vrstica, začetek zgoščene
//     vrednosti); kraj z enakim imenom je v datotekah prog opozorilo (kotKraj), drugje izjema v izjemeSprememb.osebe. Poleg tega OPOZORILO (ne napaka) pri dodanih vrsticah README.md
//     v razdelku »Zasluge«, kjer za © ali »avtor/author/by« stoji osebno ime (dve ali tri besede z veliko začetnico, brez besed ustanov).
//   node tools/pravni-pregled.js --base <ref> [--head <ref>] [--commiti <datoteka.json>] [--github]
//     --base     main, s katerim se pull request primerja (na GitHubu HEAD^1 združitvenega commita)
//     --head     stanje pull requesta (privzeto HEAD)
//     --commiti  commiti iz GitHuba (gh api repos/…/pulls/<n>/commits: tabela ali en JSON na vrstico); brez tega git log base..head
//                (v plitvem klonu samo commiti veje, --first-parent)
//     --github   napake tudi kot opombe GitHuba (::error) in povzetek posla
// Izhod 1, če je kaj napak; opozorila izhoda ne spremenijo.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const W = require('../tests/lib/prepovedana-imena.js');

const PODPIS = 'Co-Authored-By: Claude <noreply@anthropic.com>';
const DOVOLJEN_EMAIL = 'noreply@anthropic.com';
// ime modela: s predpono claude- ali s številko različice v kakršnih koli črkah, golo samo z veliko začetnico (angleške besede »fable«,
// »haiku« in zvočni zapis »opus« z malo začetnico niso ime modela)
const MODEL = /(?<![a-z0-9])(claude-)?(opus|sonnet|haiku|fable)([-. ]?\d+(\.\d+)*)?(?![a-z0-9])/gi;
const imeModela = (s) => { for (const m of s.matchAll(MODEL)) if (m[1] || m[3] || /^\p{Lu}/u.test(m[2])) return m[0]; return null; };
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
// email v datoteki: domena se konča s črkami (»paket@1.2.3« ni email) in ne s končnico datoteke (»ikona@2x.png«); dovoljeni so podpis,
// očitni zgledi (example.com, .example, .invalid, .test: RFC 2606) in naslov SSH git@github.com; knjižnice v js/vendor nosijo svojo licenco
const EMAIL_DAT = /[\w.+-]+@(?:[\w-]+\.)+[a-z]{2,}(?![\w-])/gi;
const KONCNICE = /\.(png|jpe?g|webp|gif|svg|ico|m?js|cjs|ts|json|css|html?|md|txt|map|py|sh|ya?ml|glb|webm|mp[34]|ogg|zip|t?gz)$/i;
const ZGLED = /[@.](example\.(com|org|net)|example|invalid|test|localhost)$/i;
const emaili = (s, pot = '') => /^js\/vendor\//.test(pot) ? [] : (s.match(EMAIL_DAT) || []).map(e => e.toLowerCase())
  .filter(e => e !== DOVOLJEN_EMAIL && e !== 'git@github.com' && !ZGLED.test(e) && !KONCNICE.test(e));
const skrij = (e) => e.replace(/^(.).*@/, '$1…@');
const SKUPINE = ['znamke', 'podjetja', 'prireditve'];
const IZJ = W.izjemeSprememb;

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// slovenske končnice besede (pregled ni jezikoslovec: raje oblika preveč); ozko: brez -e, -i in -s, ki so pri navadnih besedah tuja beseda
function oblike(w, ozko = false) {
  const J = ['ja', 'ju', 'jem', 'jev', 'jema', 'jeva', 'jevo', 'jeve', 'jevi', 'jevega', 'jevem', 'jevim', 'jevih'].concat(ozko ? [] : ['ji', 'je', 'jih', 'ji', 's']);
  const C = ['a', 'u', 'om', 'em', 'ov', 'ev', 'oma', 'ema', 'ih', 'ova', 'ovo', 'ove', 'ovi', 'ovega', 'ovem', 'ovim', 'ovih', 'eva', 'evo', 'eve', 'evi'].concat(ozko ? [] : ['e', 'i', 's']);
  const A = ['e', 'i', 'o', 'ah', 'am', 'ama', 'ami', 'in', 'ina', 'ino', 'ine', 'inega', 'inem', 'inim'], brez = w.slice(0, -1), z = w.slice(-1).toLowerCase();
  const s = (k, t) => t.map(x => k + x);
  if (z === 'a') return [w, ...s(brez, A)];
  if (z === 'e' || z === 'o') return [w, ...s(w, J), ...s(brez, C.filter(x => x !== 'e' && x !== 's'))];
  if (/[iuy]/.test(z)) return [w, ...s(w, J)];
  return [w, ...s(w, C), ...(/\p{Lu}$/u.test(w) ? s(w, J) : [])];
}
// 1. izraz, zapisan kot v seznamu (izjemeSprememb.natanko in prireditve), cela beseda (črke vseh pisav), ne del imena v kodi: pred njim ni
//    . _ $ ` in za njim ni _ ( ali .črka (MAN.t, `MAN`, Ford_x)
// 2. nedvoumna znamka ali podjetje (vse drugo): v besedilu brez naglasov in velikih črk katera koli oblika, meja je vsak znak, ki ni črka
//    (ferrari_x, »ferrari-rdeča«); kratice do 4 črk tudi ne ob števki, + ali / (naključje v zapisu base64)
const IZRAZI = [], NATANKO = new Set(IZJ.natanko), NAVADNE = new Set(IZJ.navadne), OBLIKE = new Map();
for (const g of SKUPINE) for (const w of W[g]) if (!IZJ.izrazi.includes(w)) {
  if (g !== 'prireditve' && !NATANKO.has(w)) { for (const o of oblike(w)) { const k = W.fold(o).replace(/[\s-]+/g, ' '); if (!OBLIKE.has(k)) OBLIKE.set(k, { g, w }); } continue; }
  const obl = IZJ.sklanjani.includes(w) ? oblike(w, true).filter(o => o !== 'Hondo') : [w];   // (Río Hondo je kraj, tudi čez prelom vrstice)
  if (g === 'znamke' && !NAVADNE.has(w) && !w.includes(' ')) obl.push(w.toUpperCase());
  IZRAZI.push({ g, w, re: new RegExp('(?<![\\p{L}\\p{N}._$`])(?:' + obl.map(o => esc(o).replace(/\s+/g, '\\s+')).join('|') + ')(?![\\p{L}\\p{N}_(]|\\.\\p{L})', 'gu') });
}
const izbira = (f) => [...OBLIKE.keys()].filter(f).sort((a, b) => b.length - a.length).map(k => esc(k).replace(/ /g, '[\\s_-]+')).join('|');
const NEDVOUMNI = [new RegExp('(?<!\\p{L})(?:' + izbira(k => k.length > 4) + ')(?!\\p{L})', 'gu'), new RegExp('(?<![\\p{L}\\p{N}+/=])(?:' + izbira(k => k.length <= 4) + ')(?![\\p{L}\\p{N}+/=])', 'gu')];
const ZVEZE = IZJ.zveze.map(z => new RegExp(esc(z).replace(/\s+/g, '\\s+'), 'gi'));
// vrstica brez naslovov URL (tudi brez https://), dolgih nizov base64 in dovoljenih zvez (te izraze smejo vsebovati)
const ocisti = (s) => { s = s.replace(/\b(https?|ftp):\/\/\S+|\bwww\.\S+|\b(?:[\w-]+\.)+(?:com|org|net|gov|edu|de|si)\b(?:\/\S*)?|[A-Za-z0-9+/]{80,}={0,2}/gi, ' ');
  for (const z of ZVEZE) s = s.replace(z, ' '); return s; };
// navadna beseda (»Seat height«, »'Smart choice'«, »Front Seat«) in ne znamka: glej izjemeSprememb.navadne
const OB_SEDEZU = IZJ.obSedezu.join('|'), PRED_SEDEZEM = new RegExp(`(?:^|[^\\p{L}])(?:${OB_SEDEZU})(?:['’]s)?\\s+$`, 'u'), ZA_SEDEZEM = new RegExp(`^\\s+(?:${OB_SEDEZU})(?!\\p{L})`, 'u');
function navadna(w, s, od, do_) {
  if (!NAVADNE.has(w) || s.slice(od, do_) !== w) return false;
  const pred = s.slice(0, od), za = s.slice(do_);
  if (/(?:^|[^\p{L}])(?:name|ime|brand|make|znamka|model)["']?\s*[:=]\s*["'`]$/iu.test(pred)) return false;
  if (w === 'Seat' && (PRED_SEDEZEM.test(pred) || ZA_SEDEZEM.test(za))) return true;
  return /(?:^|[.!?:;"'`»«„“”(\[{*#/>|–—]|(?:^|\s)-)\s*$/u.test(pred) && /^(?:\s+\p{Ll}|\s+\d{1,2}(?!\d)|\s*(?:$|["'`»«“”.,;:!?)\]]))/u.test(za);
}
// zadetki vrstice: [izraz { g, w }, število, ali je tu navadna beseda (samo opozorilo)]
function zadetki(vrstica) {
  const s = ocisti(vrstica), out = [];
  for (const x of IZRAZI) { let n = 0, nav = 0; for (const m of s.matchAll(x.re)) if (navadna(x.w, s, m.index, m.index + m[0].length)) nav++; else n++;
    if (n) out.push([x, n, false]); if (nav) out.push([x, nav, true]); }
  const f = W.fold(s), st = new Map();
  for (const re of NEDVOUMNI) for (const m of f.matchAll(re)) { const x = OBLIKE.get(m[0].replace(/[\s_-]+/g, ' ')); if (!st.has(x.w)) st.set(x.w, [x, 0, false]); st.get(x.w)[1]++; }
  return [...out, ...st.values()];
}
const izpuscena = (f) => IZJ.poti.some(re => re.test(f));
// osebe: zgoščeni n-grami z veliko začetnico, ki so na seznamu (brez izjem za to pot); ključ je zgoščena vrednost
const OSEBE = new Set(W.osebe.sha256);
const zadetkiOseb = (vrstica, pot = '') => W.ngrami(ocisti(vrstica), 3, true).map(([h]) => h)
  .filter(h => OSEBE.has(h) && !(IZJ.osebe || []).some(([x, re]) => x === h && re.test(pot)));
// Priimek z ENO besedo je lahko hkrati kraj (vas, ulica, vrh iz OSM). V datotekah prog (KRAJI_POTI) je tak zadetek zato OPOZORILO in ne
// napaka, če je zapisan kot kraj: ob njem (brez ločila vmes) ni druge besede z veliko začetnico, razen krajevne (KRAJEVNE: Rue, Road, Mount,
// Saint …), in do tri besede stran ni dirkaške besede (DIRKASKE: ovinek, corner, voznik …: ovinki se imenujejo po dirkačih). Začetnica ali
// drugo ime ob priimku, ime z 2 ali 3 besedami in vsaka druga pot ostanejo napaka; besedila igre preveri še tests/imena.test.js.
const KRAJI_POTI = [/^js\/(tracks|lang|routes|data)\//, /^js\/(lang|routes|world-[^/]*)\.js$/, /^docs\/proge[/-]/, /^assets\/(geo|tracks)\//, /^(tools|maketa-menija\/orodja)\/[^/]*(geo|proga)/];
const mnozica = (s) => new Set(s.split(' '));
const KRAJEVNE = mnozica('rue avenue boulevard route chemin place pont port col mont monts lac cap baie ile val vallee foret plage quai hameau ' +
  'le la les de du des saint sainte st ste san santa santo sao via viale piazza monte ponte lago passo borgo calle camino carretera plaza puente puerto ' +
  'playa cerro sierra rio rua estrada praia serra el los las villa road street lane drive way highway bridge river creek lake bay beach cove ' +
  'point cape island hill hills mount mountain mountains peak pass valley forest park village town city harbour harbor airport station church ' +
  'north south east west upper lower old new great little the at in near from to and ulica cesta trg most reka jezero zaliv otok hrib gora vrh ' +
  'dolina gozd vas naselje kraj mesto krizisce razgled sveti sveta sv mt skozi proti nad pod za mimo med okoli od cez blizu pri ob na v iz do strasse platz berg see tal bach dorf');
const DIRKASKE = mnozica('ovinek ovinka ovinki ovinku zavoj zavoja corner corners curve curves bend bends turn turns hairpin hairpins chicane chicanes ' +
  'esses sikana sikane serpentina lasnica kurve kurva curva virage tornante epingle driver drivers racer champion winner won pilot pilota voznik voznika vozniki ' +
  'dirkac dirkaca dirkaci prvak zmagovalec zmagal zmaga rekord record lap laps team');
const PREDLOGI = mnozica('v pri na iz do skozi proti nad pod mimo blizu at in near from to through towards above below');   // »ovinek pri X«: X je kraj
function kotKraj(vrstica, h) {
  const s = ocisti(vrstica), b = [...s.matchAll(/[\p{L}\p{N}\p{M}]+/gu)].map(m => ({ t: m[0], f: W.fold(m[0]), od: m.index, do: m.index + m[0].length }));
  const velika = (x) => /^\p{Lu}/u.test(x.t), skupaj = (x, y) => { const v = s.slice(x.do, y.od); return /^(\s+|[-'’])$/.test(v) || (/^\.\s*$/.test(v) && x.t.length <= 3); };   // (»J. X«, »St. X«)
  const tukaj = b.map((x, i) => i).filter(i => velika(b[i]) && W.zgosti(b[i].t) === h);
  return tukaj.length > 0 && tukaj.every(i => {
    for (const j of [i - 1, i + 1]) { const x = b[j]; if (x && velika(x) && !KRAJEVNE.has(x.f) && (j < i ? skupaj(x, b[i]) : skupaj(b[i], x))) return false; }
    if (i && PREDLOGI.has(b[i - 1].f) && /^\s+$/.test(s.slice(b[i - 1].do, b[i].od))) return true;
    return !b.slice(Math.max(0, i - 3), i + 4).some(x => DIRKASKE.has(x.f));
  });
}
// zadetki oseb v vrstici: [zgoščena vrednost, ali je v tej poti zapisana kot kraj (samo opozorilo)]
const osebeVrstice = (vrstica, pot = '') => zadetkiOseb(vrstica, pot).map(h => [h, KRAJI_POTI.some(re => re.test(pot)) && kotKraj(vrstica, h)]);

// ---------- commiti ----------
// vrne opozorila (ne napak)
const prva = (m) => (m.split('\n')[0] || '').slice(0, 70);
function preveriCommit(c) {
  const opozorila = [], msg = c.message.replace(/\r\n/g, '\n'), kratko = c.sha.slice(0, 7);
  const kje = `commit ${kratko} (»${prva(msg)}«)`;
  const popravi = 'Zgodovine ne prepisuj: v squash naj gre samo naslov pull requesta, besedilo prazno (docs/krog-testov.md, »Sporočilo squasha«); naslednji commit napiši prav.';
  const vrstice = msg.split('\n');
  for (const v of vrstice) { const m = imeModela(v); if (m) { opozorila.push(`${kje}: ime modela »${m}« v vrstici »${v.trim().slice(0, 80)}«. Sporočila commitov so brez imen modelov. ${popravi}`); break; } }
  for (const e of new Set(msg.match(EMAIL) || [])) if (e.toLowerCase() !== DOVOLJEN_EMAIL)
    opozorila.push(`${kje}: email »${skrij(e)}« v sporočilu. Edini dovoljeni email je ${DOVOLJEN_EMAIL} (v podpisu). ${popravi}`);
  // (ključ podpisa brez razlike med velikimi in malimi črkami, kot pri git: GitHub ga ob stiskanju zapiše kot »Co-authored-by«)
  const coa = vrstice.filter(v => /^\s*co-authored-by\s*:/i.test(v)).map(v => v.trim().replace(/^co-authored-by\s*:\s*/i, 'Co-Authored-By: '));
  for (const v of coa) if (v !== PODPIS && !imeModela(v)) opozorila.push(`${kje}: podpis »${v.slice(0, 80)}« ni dovoljen; edini je »${PODPIS}«. ${popravi}`);
  const zdruzitev = c.starsi > 1, bot = /\[bot\]$/i.test(c.login || '') || /^github-actions/i.test(c.avtor || '');
  if (!zdruzitev && !bot && c.avtor === 'Claude' && !coa.includes(PODPIS))
    opozorila.push(`${kje}: manjka podpis »${PODPIS}« (zadnja vrstica sporočila, pred »Claude-Session: …«). ${popravi}`);
  return opozorila;
}
// commiti iz gh api (tabela ali JSON po vrsticah) ali iz git log
function commitiIzDatoteke(f) {
  const t = fs.readFileSync(f, 'utf8').trim(); if (!t) return [];
  let arr; try { arr = JSON.parse(t); } catch { arr = t.split('\n').filter(Boolean).map(l => JSON.parse(l)); }
  if (!Array.isArray(arr)) arr = [arr];
  return arr.map(o => ({ sha: o.sha, message: o.commit.message, avtor: o.commit.author && o.commit.author.name, login: o.author && o.author.login, starsi: (o.parents || []).length }));
}
// (plitev klon: skupni prednik ni nujno dosegljiv, base..head bi zajel vso zgodovino združenega main; zato samo prvi starši, torej commiti veje)
function commitiIzGita(base, head, cwd) {
  const plitev = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd, encoding: 'utf8' }).trim() === 'true';
  if (plitev) console.log('Plitev klon: pregledani so samo commiti veje (--first-parent); za točen seznam uporabi --commiti ali git fetch --unshallow.');
  const out = execFileSync('git', ['log', ...(plitev ? ['--first-parent'] : []), '--format=%H%x00%an%x00%P%x00%B%x1e', base + '..' + head], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  return out.split('\x1e').map(s => s.replace(/^\n/, '')).filter(Boolean).map(s => { const [sha, avtor, p, message] = s.split('\x00');
    return { sha, avtor, login: '', starsi: p.trim() ? p.trim().split(/\s+/).length : 0, message: message.replace(/\n+$/, '') }; });
}

// ---------- spremembe ----------
// diff (--unified=0) po datotekah: dodane vrstice s številkami v novi različici in odstranjene vrstice. Glava datoteke (+++, ---, Binary files)
// je samo pred prvim @@: za njim je »+++ x« dodana vrstica »++ x« in »--- x« odstranjena vrstica »-- x«
function razcleni(diff) {
  const dat = []; let cur = null, nova = 0, glava = false;
  for (const l of diff.split('\n')) {
    if (l.startsWith('diff --git ')) { cur = { pot: null, dodane: [], odstranjene: [], binarna: false }; dat.push(cur); glava = true; continue; }
    if (!cur) continue;
    const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/); if (h) { nova = +h[1]; glava = false; continue; }
    if (glava) {
      if (l.startsWith('+++ ')) cur.pot = l === '+++ /dev/null' ? null : l.slice(4).replace(/^b\//, '');
      else if (l.startsWith('--- ')) { if (l !== '--- /dev/null') cur.stara = l.slice(4).replace(/^a\//, ''); }
      else if (l.startsWith('Binary files ')) cur.binarna = true;
      continue;
    }
    if (l.startsWith('+')) cur.dodane.push([nova++, l.slice(1)]);
    else if (l.startsWith('-')) cur.odstranjene.push(l.slice(1));
    else if (l.startsWith(' ')) nova++;   // (vrstica konteksta: diff z več kot --unified=0, npr. »patch« iz GitHuba)
  }
  return dat.filter(d => d.pot);
}
function preveriDatoteko(d) {
  const napake = [];
  if (d.binarna) return napake;
  // emaili: v vseh datotekah, tudi v testih in pravilih; naslov, ki ga je datoteka že imela, ni napaka
  const emOd = new Map(), emDo = new Map();
  for (const l of d.odstranjene) for (const e of emaili(l, d.pot)) emOd.set(e, (emOd.get(e) || 0) + 1);
  for (const [st, l] of d.dodane) for (const e of emaili(l, d.pot)) { if (!emDo.has(e)) emDo.set(e, []); emDo.get(e).push(st); }
  for (const [e, vr] of emDo) if (vr.length > (emOd.get(e) || 0)) for (const st of [...new Set(vr)].slice(0, 5)) napake.push({ pot: d.pot, vrstica: st, sporocilo:
    `${d.pot}:${st}: poln email »${skrij(e)}«. Emailov ne pišemo v repozitorij (CLAUDE.md, »Tabla in račun«). Popravi: odstrani ga ali napiši ime računa; ` +
    `za zgled uporabi domeno example.com. Dovoljen je samo ${DOVOLJEN_EMAIL}.` });
  if (izpuscena(d.pot)) return napake;
  // (ključ: izraz in ali je navadna beseda, da popravek »Seat height« v »avto Seat« ostane napaka)
  const dodano = new Map(), odstranjeno = new Map(), kljuc = (x, nav) => x.w + (nav ? '~' : '');
  for (const l of d.odstranjene) for (const [x, n, nav] of zadetki(l)) odstranjeno.set(kljuc(x, nav), (odstranjeno.get(kljuc(x, nav)) || 0) + n);
  const kje = new Map();
  for (const [st, l] of d.dodane) for (const [x, n, nav] of zadetki(l)) { const k = kljuc(x, nav); dodano.set(k, (dodano.get(k) || 0) + n); if (!kje.has(k)) kje.set(k, []); kje.get(k).push([st, l, x, nav]); }
  const osOd = new Map(), osDo = new Map(), kraj = new Map();   // (kraj: vrstice, kjer je zadetek zapisan kot kraj)
  for (const l of d.odstranjene) for (const h of zadetkiOseb(l, d.pot)) osOd.set(h, (osOd.get(h) || 0) + 1);
  for (const [st, l] of d.dodane) for (const [h, k] of osebeVrstice(l, d.pot)) { if (!osDo.has(h)) { osDo.set(h, []); kraj.set(h, new Set()); } osDo.get(h).push(st); if (k) kraj.get(h).add(st); }
  for (const [h, vr] of osDo) {
    if (vr.length <= (osOd.get(h) || 0)) continue;
    const vse = [...new Set(vr)], K = kraj.get(h);
    for (const st of vse.filter(x => K.has(x)).slice(0, 5)) napake.push({ opozorilo: true, pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: zemljepisno ime je enako priimku s seznama osebe (zgoščeno ${h.slice(0, 8)}…). Če je to res kraj (OSM), je v redu; ` +
      `če je imenovano po osebi, preimenuj. Če ga vidi igralec, dodaj zgoščeno vrednost in pot v izjemeSprememb.osebe (tests/lib/prepovedana-imena.js).` });
    for (const st of vse.filter(x => !K.has(x)).slice(0, 5)) napake.push({ pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: ime resnične osebe s seznama osebe (zgoščeno ${h.slice(0, 8)}…; ime se ne izpiše). CLAUDE.md, »Pravna varnost«: nikoli ` +
      `imen resničnih oseb. Popravi: preimenuj (npr. opisno ime ovinka, »izmišljen voznik«); če je to v tej datoteki res zemljepisno ime, ` +
      `dodaj [zgoščena vrednost, pot] v izjemeSprememb.osebe v tests/lib/prepovedana-imena.js.` });
  }
  // (izpis vrstice brez emailov: dnevnik posla je javen)
  const izpis = (l) => l.trim().replace(EMAIL_DAT, skrij).slice(0, 90);
  for (const [k, n] of dodano) {
    if (n <= (odstranjeno.get(k) || 0)) continue;
    for (const [st, l, { w, g }, nav] of kje.get(k).slice(0, 5)) napake.push(nav ? { opozorilo: true, pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: »${w}« v »${izpis(l)}« je tu verjetno navadna beseda; če je mišljena znamka ali podjetje, preimenuj v opisno ime.` } : { pot: d.pot, vrstica: st, sporocilo:
      `${d.pot}:${st}: prepovedan izraz »${w}« (${g}) v »${izpis(l)}«. CLAUDE.md, »Pravna varnost«: samo zemljepisna imena, brez znamk, ` +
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
  for (const c of seznam) for (const s of preveriCommit(c)) opozorila.push({ sporocilo: s });
  for (const d of dat) for (const n of preveriDatoteko(d)) (n.opozorilo ? opozorila : napake).push(n);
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
  for (const o of r.opozorila) { console.log('OPOZORILO ' + o.sporocilo); if (gh) console.log(`::warning title=Pravna vsebina${o.pot ? `,file=${o.pot},line=${o.vrstica}` : ''}::${ghEsc(o.sporocilo)}`); }
  const povzetek = `Pravni pregled: ${r.commitov} commitov, ${r.datotek} datotek; ${r.napake.length} napak, ${r.opozorila.length} opozoril.`;
  console.log(povzetek);
  if (gh && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### ' + povzetek + '\n\n' +
    [...r.napake.map(n => '- **napaka** ' + n.sporocilo), ...r.opozorila.map(o => '- opozorilo ' + o.sporocilo)].join('\n') + '\n');
  process.exit(r.napake.length ? 1 : 0);
}
module.exports = { zadetkiOseb, osebeVrstice, imeModela, preveriCommit, razcleni, preveriDatoteko, opozorilaOseb, zadetki, emaili, pregled, PODPIS };
