// Zaščite pull requesta v CI (posel »Zaščite« v .github/workflows/tests.yml; O-1-32, CLAUDE.md »Postopek«, docs/krog-testov.md). Vsi pull requesti
// gredo na main s squash-merge, zato šteje, kar res pride na main (odločitev uporabnika 22. 12. 2026), ne vsak stari commit veje:
//   1. tests/golden/**: vsaka vrednost, ki jo pull request spremeni (glava proti skupnemu predniku z main in proti main), mora biti taka, kot jo je
//      nazadnje zapisal commit golden.yml (avtor github-actions[bot], zadeva »golden: osvežitev (Actions)«) ali kot je na main. Ročno spremenjena
//      vrednost pade, tudi v spojitvenem commitu; ročna sprememba, ki jo je poznejša osvežitev prepisala, ne. Podrobno pri zlate() spodaj.
//      Edina izjema: IZJEMA spodaj (en zapis dovoljenja uporabnika za zamrznjeno progo troisrivieres).
//   2. naslov in opis pull requesta (PR_NASLOV, PR_OPIS v okolju) nimata imena modela (Opus, Sonnet, Haiku, Fable). Sporočila commitov veje so samo
//      opozorilo: na main ne pridejo, če jih Združevanje ne pošlje v squash (docs/krog-testov.md, »Sporočilo squasha«).
// Avtorja commita se da ponarediti (git commit --author): preverba ustavi pomote in bližnjice, ne namerne prevare. Enako je bilo pred 22. 12.
//   PR_NASLOV=… PR_OPIS=… node tools/ci-zascite.js <main> <glava>     (izhod 1 in seznam napak ob kršitvi, 2 ob napaki pri branju)
'use strict';
const { spawnSync } = require('child_process');

const GOLDEN_AVTOR = '41898282+github-actions[bot]@users.noreply.github.com';   // (golden.yml: git config user.email)
const GOLDEN_ZADEVA = 'golden: osvežitev (Actions)';                            // (golden.yml: git commit -m)
const MODEL = /\b(opus|sonnet|haiku|fable)\b/i;
const MAPA = 'tests/golden/';
const VRSTE = ['sim', 'races', 'world'];                                        // (tests/lib/golden.js)
const TESTNE = `${MAPA}testne-proge.json`;                                     // (tests/testne-proge.test.js)
const STARE = VRSTE.map((v) => `${MAPA}${v}.json`);                             // (oblika pred #1848: ena datoteka na vrsto za vse proge)
// Edina izjema (uporabnik 23. 12. 2026, stran Odločitve, ci-izjema-1932-2312: »Dodaj izjemo CI«): v testne-proge.json sme priti brez golden.yml natanko
// ta zapis dovoljenja in natanko ta odtis te datoteke. Vsak drug odtis, zapis ali proga pade kot prej.
const IZJEMA = {
  datoteka: 'tests/troisrivieres.test.js',
  odtis: '152da1a24d4491a7',
  dovoljenje: {
    datum: '2026-12-22',
    proga: 'troisrivieres',
    razlog: 'uporabnik 22. 12. 2026 na strani Odločitve računa partyslo: »Dovolim popravek samo teh dveh testov: Medvode druga izbrana dirka, Trois-Rivières rešitev obtičalega avta na progo, kot jo naredi igra. Progi in meje v testih ostanejo enake.« (trki-zamrznjena-testa-1932-2212) in »Popravek testa Trois-Rivières gre v #1932.« (trki-zapis-dovoljenja-1932-2212); spremenjen je samo tests/troisrivieres.test.js, proga, igra in meje ostanejo enake',
  },
};

const zagon = (args, input, env) => spawnSync('git', args, { encoding: 'utf8', maxBuffer: 512 << 20, input, env: { ...process.env, ...env } });
const git = (args, input) => {
  const r = zagon(args, input);
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${(r.stderr || String(r.error)).trim()}`);
  return r.stdout;
};
const vrstice = (t) => t.split('\n').filter(Boolean);
const izpis = (t) => String(t).replace(/[^\x20-\x7e\u00a0-\u024f]/g, '?').slice(0, 120);   // (imena iz pull requesta gredo v izpis brez krmilnih znakov)

// ---- tests/golden ----
// Vnos je ena zapisana meritev: ključ v perf.json, ključ vrste v proge/<id>.json (»spa/race/cs« v sim). Vnos se primerja cel, ne po poljih: mešanica
// dveh meritev ni meritev. testne-proge.json: vsaka zamrznjena proga in vsaka njena datoteka posebej, da gresta lahko z izbrisano progo. Druge
// datoteke (trki.json …) in vse, kar ni pričakovane oblike, so en sam vnos z vso vsebino.
// Stara oblika (sim.json, races.json, world.json) ima iste vnose kot nova, zato pretvorba z enakimi vrednostmi ni sprememba.
const LOC = '\u0000';
const predmet = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const zapis = (o) => JSON.stringify(o, (k, v) => (predmet(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v));   // (vrstni red ključev ne šteje)

function vnosi(pot, e, vsebina) {   // Map vnos -> vrednost za eno datoteko
  const cela = new Map([[pot, `${e.nacin} ${e.oid}`]]), out = new Map();
  if (!razclenjena(pot) || e.nacin !== '100644') return cela;
  let o;
  try { o = JSON.parse(vsebina(e.oid)); } catch (err) { if (err instanceof SyntaxError) return cela; throw err; }
  if (!predmet(o) || !Object.keys(o).length || JSON.stringify(o).includes('\\u0000')) return cela;
  const stara = STARE.indexOf(pot);
  for (const k of Object.keys(o)) {
    if (pot === TESTNE && k === 'proge' && Array.isArray(o[k])) for (const id of o[k]) out.set([pot, k, id].join(LOC), 'da');
    else if (pot === TESTNE && k === 'datoteke' && predmet(o[k])) for (const f of Object.keys(o[k])) out.set([pot, k, f].join(LOC), zapis(o[k][f]));
    else if (stara >= 0) out.set([`${MAPA}proge/${k.split('/')[0]}.json`, VRSTE[stara], k].join(LOC), zapis(o[k]));
    else if (pot === `${MAPA}perf.json` || !VRSTE.includes(k) || !predmet(o[k]) || !Object.keys(o[k]).length) out.set([pot, k].join(LOC), zapis(o[k]));
    else for (const kk of Object.keys(o[k])) out.set([pot, k, kk].join(LOC), zapis(o[k][kk]));
  }
  return out;
}
const razclenjena = (pot) => pot === `${MAPA}perf.json` || pot === TESTNE || STARE.includes(pot) || /^tests\/golden\/proge\/[\w-]+\.json$/.test(pot);
// datoteki, v katerih je lahko vnos: nova in, pri vnosu proge, stara
const poti = (vnos) => { const [pot, vrsta, k] = vnos.split(LOC); return k !== undefined && VRSTE.includes(vrsta) ? [pot, `${MAPA}${vrsta}.json`] : [pot]; };
// id-ji prog, ki jim vnos lahko pripada (perf.json: tudi gneca-<id>, spa101 in izjema-…; testne-proge.json: datoteka, imenovana po progi)
function proge(vnos) {
  const [pot, k, kk] = vnos.split(LOC), m = /^tests\/golden\/proge\/([\w-]+)\.json$/.exec(pot);
  if (m) return [m[1]];
  if (pot === TESTNE) return k === 'proge' ? [kk] : k === 'datoteke' ? kk.split(/[/\-_.]/).filter(Boolean) : [];
  if (pot !== `${MAPA}perf.json` || !k) return [];
  return [k === 'spa101' ? 'spa' : k.replace(/^izjema-/, '').replace(/^gneca-/, '').split('-')[0]];
}

function bralnik() {
  const drevesa = new Map(), blobi = new Map(), razbrano = new Map();
  const drevo = (sha) => {
    if (!drevesa.has(sha)) {
      const d = new Map();
      for (const v of git(['ls-tree', '-r', '-z', '--full-tree', sha, '--', MAPA]).split('\0').filter(Boolean)) {
        const [, nacin, oid, pot] = /^(\d+) \w+ (\w+)\t([^]*)$/.exec(v);
        d.set(pot, { nacin, oid });
      }
      drevesa.set(sha, d);
    }
    return drevesa.get(sha);
  };
  const vsebina = (oid) => { if (!blobi.has(oid)) blobi.set(oid, git(['cat-file', 'blob', oid])); return blobi.get(oid); };
  // CI ima klon brez vsebin (filter: blob:none): manjkajoče vsebine v enem prenosu; če ne uspe, jih git prinese po eno
  const prinesi = (seznam) => {
    const oids = [...new Set(seznam)].filter((o) => !blobi.has(o));
    if (!oids.length) return;
    const r = zagon(['cat-file', '--batch-check'], oids.join('\n') + '\n', { GIT_NO_LAZY_FETCH: '1' });
    const manjka = vrstice(r.stdout || '').filter((v) => v.endsWith(' missing')).map((v) => v.split(' ')[0]);
    if (manjka.length > 1) zagon(['-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--quiet', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], manjka.join('\n') + '\n');
  };
  const datoteka = (sha, pot) => {
    const e = drevo(sha).get(pot);
    if (!e) return null;
    const k = `${pot} ${e.nacin} ${e.oid}`;
    if (!razbrano.has(k)) razbrano.set(k, vnosi(pot, e, vsebina));
    return razbrano.get(k);
  };
  // vrednosti vnosa v commitu: najprej iz nove, nato iz stare oblike; [null], če ga ni
  const oblike = (sha, vnos) => {
    const out = [];
    for (const p of poti(vnos)) { const d = datoteka(sha, p); if (d && d.has(vnos)) out.push(d.get(vnos)); }
    return out.length ? out : [null];
  };
  return { drevo, prinesi, datoteka, oblike };
}

// Napake in opozorila za tests/golden. Vnos glave je v redu, če je
//   a) enak kot pri skupnem predniku z main (pull request ga ne spremeni) ali kot na main;
//   b) pristen: enak zadnji vrednosti, ki jo je na poti do glave zapisal (spremenil) commit golden.yml ali je prišla z main. Navadni commiti pristne
//      vrednosti ne spremenijo; spojitveni commit jo vzame od starša, čigar vrednost je obdržal, sicer od vseh;
//   c) izbrisan skupaj s progo: js/tracks/<id>.js je pri skupnem predniku, v glavi pa ne;
//   d) IZJEMA: seznam dovoljenj je tak kot na main ali pri skupnem predniku, dodan je samo njen zapis; njen odtis velja samo skupaj z zapisom.
function zlate(main, glava) {
  const napake = [], opozorila = [], B = bralnik();
  const predniki = vrstice(zagon(['merge-base', '--all', main, glava]).stdout || '');
  const vsiOid = (sha) => [...B.drevo(sha)].map(([p, e]) => `${p} ${e.nacin} ${e.oid}`).sort().join('\n');
  if (predniki.length && predniki.every((p) => vsiOid(p) === vsiOid(glava))) return { napake, opozorila };   // (golden nespremenjen)

  // vnosi, ki jih glava spremeni: samo iz datotek, ki niso iste
  const osnove = predniki.length ? predniki : [main], sumljivi = new Set(), razlicne = new Set();
  for (const o of osnove) {
    const a = B.drevo(o), b = B.drevo(glava);
    for (const p of new Set([...a.keys(), ...b.keys()])) {
      const x = a.get(p), y = b.get(p);
      if (!x || !y || x.oid !== y.oid || x.nacin !== y.nacin) razlicne.add(p);
    }
  }
  B.prinesi([...osnove, glava].flatMap((s) => [...razlicne].filter(razclenjena).map((p) => (B.drevo(s).get(p) || {}).oid).filter(Boolean)));
  for (const s of [...osnove, glava]) for (const p of razlicne) for (const v of (B.datoteka(s, p) || new Map()).keys()) sumljivi.add(v);

  // stara oblika: ne sme se vrniti in ne ostati ob novi (testi je ne berejo, sprememba v njej bi ostala skrita)
  const nova = [...B.drevo(glava).keys()].some((p) => p.startsWith(`${MAPA}proge/`));
  for (const p of STARE) if (B.drevo(glava).has(p) && (nova || !osnove.every((o) => B.drevo(o).has(p)))) napake.push(`${p}: stara oblika golden ob novi (tests/golden/proge/<id>.json, #1848): datoteko izbriši`);

  const v = (sha, vnos) => B.oblike(sha, vnos)[0];
  let ostanejo = [...sumljivi].filter((k) => !(predniki.length && predniki.every((p) => v(p, k) === v(glava, k))));
  B.prinesi([...new Set(ostanejo.flatMap(poti))].filter(razclenjena).map((p) => (B.drevo(main).get(p) || {}).oid).filter(Boolean));
  ostanejo = ostanejo.filter((k) => v(main, k) !== v(glava, k));
  const DOVOLJENJA = [TESTNE, 'dovoljenja'].join(LOC), ODTIS = [TESTNE, 'datoteke', IZJEMA.datoteka].join(LOC);
  const seznam = (sha) => { const x = v(sha, DOVOLJENJA), o = x && x.startsWith('[') ? JSON.parse(x) : null; return o && o.map(zapis); };
  const vGlavi = seznam(glava) || [], mesto = vGlavi.indexOf(zapis(IZJEMA.dovoljenje));
  const samoTaZapis = () => { const brez = zapis(vGlavi.filter((x, i) => i !== mesto)); return [main, ...osnove].some((s) => zapis(seznam(s)) === brez); };
  if (mesto >= 0) ostanejo = ostanejo.filter((k) => !(k === DOVOLJENJA ? samoTaZapis() : k === ODTIS && v(glava, k) === zapis(IZJEMA.odtis)));
  if (!ostanejo.length) return { napake, opozorila };

  // pot do glave: commiti pull requesta (niso na main), starši pred otroki
  const commiti = vrstice(git(['log', '--topo-order', '--reverse', '--format=%H%x09%P%x09%ae%x09%s', glava, `^${main}`])).map((r) => {
    const [sha, starsi, email, ...zadeva] = r.split('\t'), s = starsi.split(' ').filter(Boolean);
    return { sha, starsi: s, golden: s.length === 1 && email === GOLDEN_AVTOR && zadeva.join('\t') === GOLDEN_ZADEVA };
  });
  const vsi = new Set(commiti.flatMap((c) => [c.sha, ...c.starsi])), rabljene = [...new Set(ostanejo.flatMap(poti))].filter(razclenjena);
  B.prinesi([...vsi].flatMap((s) => rabljene.map((p) => (B.drevo(s).get(p) || {}).oid).filter(Boolean)));

  const slabe = new Map(), stareZMain = new Map(), dodaj = (m, k) => { const p = k.split(LOC)[0]; m.set(p, [...(m.get(p) || []), k.split(LOC).pop()]); };
  const izbrisane = new Map(), obstaja = (sha, id) => git(['ls-tree', '--full-tree', '--name-only', sha, '--', `js/tracks/${id}.js`]).trim() !== '';
  const izbrisana = (id) => {
    if (!izbrisane.has(id)) izbrisane.set(id, /^[\w-]+$/.test(id) && osnove.every((o) => obstaja(o, id)) && !obstaja(glava, id));
    return izbrisane.get(id);
  };
  for (const k of ostanejo) {
    const pristne = new Map();   // commit -> Map(vrednost -> 'golden' | 'main')
    const od = (sha) => pristne.get(sha) || new Map(B.oblike(sha, k).map((x) => [x, 'main']));   // (ni med commiti pull requesta: je na main)
    for (const c of commiti) {
      const moja = v(c.sha, k);
      if (c.golden && moja !== v(c.starsi[0], k)) { pristne.set(c.sha, new Map([[moja, 'golden']])); continue; }
      const isti = c.starsi.length > 1 ? c.starsi.filter((s) => B.oblike(s, k).includes(moja)) : [];
      const m = new Map();
      for (const s of isti.length ? isti : c.starsi) for (const [x, vir] of od(s)) if (m.get(x) !== 'golden') m.set(x, vir);
      pristne.set(c.sha, m);
    }
    const moja = v(glava, k), vir = od(glava).get(moja);
    if (vir === 'golden' || (moja === null && proge(k).some(izbrisana))) continue;
    dodaj(vir === 'main' ? stareZMain : slabe, k);
  }
  const nasteto = (ks) => `${izpis(ks[0])}${ks.length > 1 ? ` (+${ks.length - 1})` : ''}`;
  for (const [p, ks] of slabe) napake.push(`${izpis(p)}${ks[0] === p ? '' : `, ${nasteto(ks)}`}: vrednosti ni zapisal golden.yml in ni z main (O-1-32: golden osveži samo Actions, »Osvežitev golden«; vrni vrednost z main ali zaženi osvežitev)`);
  for (const [p, ks] of stareZMain) opozorila.push(`${izpis(p)}${ks[0] === p ? '' : `, ${nasteto(ks)}`}: spojitveni commit je obdržal starejšo vrednost z main; na main jo bo vrnil nazaj`);
  return { napake, opozorila };
}

// ---- imena modelov ----
function modeli(main, glava, pr) {
  const napake = [], opozorila = [];
  for (const [kaj, t] of [['naslov', pr.naslov], ['opis', pr.opis]]) {
    const m = (t || '').match(MODEL);
    if (m) napake.push(`${kaj} pull requesta vsebuje ime modela »${m[0]}« (CLAUDE.md: brez imen modelov). Popravi ga in sproži nov zagon (potisk ali osnutek in spet »Ready for review«): ponovni zagon istega teka bere stari ${kaj}`);
  }
  for (const c of git(['log', '--no-merges', '--format=%h%x09%B%x00', `${main}..${glava}`]).split('\0')) {
    const [sha, ...b] = c.trim().split('\t'), m = b.join('\t').match(MODEL);
    if (m) opozorila.push(`${sha}: sporočilo commita vsebuje ime modela »${m[0]}«: v squash naj gre samo naslov pull requesta, besedilo prazno (docs/krog-testov.md, »Sporočilo squasha«)`);
  }
  return { napake, opozorila };
}

function preveri(main, glava, pr = {}) {
  const [m, g] = [main, glava].map((r) => git(['rev-parse', '--verify', '--quiet', '--end-of-options', `${r}^{commit}`]).trim());
  const a = zlate(m, g), b = modeli(m, g, pr);
  return { napake: [...a.napake, ...b.napake], opozorila: [...a.opozorila, ...b.opozorila] };
}

module.exports = { preveri, IZJEMA };

if (require.main === module) {
  const [main, glava] = process.argv.slice(2);
  if (!main || !glava) { console.error('uporaba: node tools/ci-zascite.js <main> <glava>'); process.exit(2); }
  const { PR_NASLOV: naslov, PR_OPIS: opis } = process.env;
  if (naslov === undefined && process.env.GITHUB_ACTIONS) { console.error('PR_NASLOV ni podan: v CI ga poda posel »Zaščite« (tests.yml)'); process.exit(2); }
  let r;
  try { r = preveri(main, glava, { naslov, opis }); } catch (e) { console.error(e.message); process.exit(2); }
  if (naslov === undefined) console.log('Naslov in opis pull requesta nista podana (PR_NASLOV, PR_OPIS): nista preverjena.');
  if (r.opozorila.length) console.log('Opozorila (ne ustavijo združitve):\n' + r.opozorila.map((n) => '  ' + n).join('\n'));
  if (r.napake.length) { console.error('Zaščite CI:\n' + r.napake.map((n) => '  ' + n).join('\n')); process.exit(1); }
  console.log('Zaščite CI: v redu');
}
