// Preverba seznama prog pred osvežitvijo golden (.github/workflows/golden.yml, vhod »proge«, posel Veja): iz sprememb veje (merge-base z main ..
// glava) določi proge, katerih reference se lahko spremenijo. Osvežitev samo naštetih prog je premalo in delo se ustavi, če
//   1. veja spreminja progo, ki je na seznamu ni (izpiše manjkajoče in cel seznam za nov zagon), ali
//   2. veja spreminja skupno kodo (js/core.js, js/world.js, js/render.js, avti …): vpliva na vse proge, seznam mora biti prazen.
// Čigava je datoteka: js/tracks/<id>.js, js/data/<id>.js, js/world-<tema>.js (tudi proge, katerih svet kliče World.ext.<tema>) in datoteke sveta z
// id-jem v imenu (js/world-izoard-dan.js, js/world-realizem15-koli.js); različica gre s svojo progo (variantOf). Testne proge nimajo referenc.
// Dokumenti, slike, testi, meni, prevodi, kariera, zvok … (NE_GOLDEN) na reference ne vplivajo. Datoteka v js/, ki je tu ni, je skupna.
// Namerna izjema (vhod »izjema«, besedilo z razlogom): napake postanejo opozorilo, npr. skupna koda se je spremenila samo za eno progo ali je
// bila po njej že polna osvežitev.
//   node tools/golden-seznam.js <osnova> <glava> <proge> [<izjema>]     osnova: origin/main (vzame se merge-base); proge: id-ji z vejico
//   izhod: 0 v redu ali izjema, 1 seznam ni dovolj, 2 napaka (neznan commit, argumenti)
'use strict';
const { progeV, gitIn, SKUPNE } = require('../tests/lib/krog.js');

const NE_GOLDEN = new RegExp('^js/(' + [
  'lang', 'lang/.*', 'menu', 'menu-.*', 'routes', 'geo', 'intro-data', 'journey', 'izdelava', 'najboljse', 'lestvica', 'svet',
  'kariera', 'kariera-.*', 'missions', 'missions/.*', 'zabava', 'zabava/.*', 'neskoncna', 'garage', 'garage3d', 'garage-shop', 'newmap', 'nv[a-z]+',
  'sfx', 'sfx-.*', 'comm', 'net', 'vendor/peerjs\\.min', 'input', 'vnos', 'shramba', 'denar', 'ocena', 'napake', 'tester',
  'sence', 'nalozi-podatke', 'data/sovoznik-en',
].join('|') + ')\\.js$');

// spremembe osnova..glava -> { proge: [id-ji], skupne: ['datoteka: zakaj'] }
function spremenjene({ osnova, glava, cwd = process.cwd() }) {
  const git = gitIn(cwd), baza = git('merge-base', osnova, glava).trim();
  const z = git('diff', '--no-renames', '--name-status', '-z', baza, glava).split('\0'), spr = [];
  for (let i = 0; i + 1 < z.length; i += 2) if (z[i]) spr.push({ st: z[i][0], f: z[i + 1] });
  const koda = spr.filter(({ f }) => (/^js\//.test(f) && /\.js$/.test(f) && !NE_GOLDEN.test(f)) || f === 'index.html' || f === 'tests/lib/sim.js');
  if (!koda.length) return { proge: [], skupne: [] };

  const H = progeV(git, glava), B = progeV(git, baza), V = Object.assign({}, B, H), vse = Object.values(V);
  const beri = (ref, f) => { try { return git('show', `${ref}:${f}`); } catch (e) { return ''; } };
  const poTemi = (t) => vse.filter(d => d.theme === t).map(d => d.id);
  const svetovi = git('ls-tree', '--name-only', '-z', glava, 'js/').split('\0').map(f => (/^js\/world-([\w-]+)\.js$/.exec(f) || [])[1]).filter(Boolean);
  const vsebine = {}, svet = (w) => (vsebine[w] = vsebine[w] || beri(glava, `js/world-${w}.js`));
  // proge, ki jih datoteka sveta js/world-<w>.js gradi: po temi, sicer po delu imena, ki je tema ali id proge; [] = skupna
  const progeSveta = (w) => { const t = poTemi(w); return t.length ? t : [...new Set(w.split('-').flatMap(p => (V[p] ? [p] : poTemi(p))))]; };
  function lastnik(f) {
    let m;
    if ((m = /^js\/tracks\/([\w-]+)\.js$/.exec(f))) { const ids = vse.filter(d => d.file === f).map(d => d.id); return ids.length ? ids : [m[1]]; }
    if ((m = /^js\/data\/([\w-]+)\.js$/.exec(f))) return V[m[1]] ? [m[1]] : poTemi(m[1]);
    if ((m = /^js\/world-([\w-]+)\.js$/.exec(f))) {
      const w = m[1], ids = progeSveta(w);
      if (!poTemi(w).length) return ids;
      const uporablja = svetovi.filter(u => u !== w && new RegExp(`World\\.ext\\.${w}\\b`).test(svet(u)));
      return [...ids, ...uporablja.flatMap(progeSveta)];
    }
    return [];
  }

  const P = new Set(), skupne = [];
  for (const { st, f } of koda) {
    if (f === 'index.html' || f === 'tests/lib/sim.js') continue;   // (spodaj, ko so proge znane)
    const ids = lastnik(f);
    if (!ids.length) { skupne.push(`${f}: skupna koda`); continue; }
    if (/^js\/tracks\//.test(f) && ids.some(id => !H[id] && !(B[id] && B[id].test))) { skupne.push(`${f}: proga ${ids.join(', ')} ${st === 'D' ? 'izbrisana' : 'ni več v igri'} (njene reference izbriše samo polna osvežitev)`); continue; }
    for (const id of ids) if (H[id] && !H[id].test) P.add(id);
  }
  for (const id of [...P]) for (const d of Object.values(H)) if (d.variantOf === id && !d.test) P.add(d.id);
  for (const { f } of koda) {
    if (f === 'index.html') {
      // samo vrstni red skript: katere so dodane ali odstranjene, povejo njihove datoteke; nova proga mora biti za vsemi drugimi (vrstni red
      // Core.TRACKS določa avte v dirkah drugih prog)
      const skripte = (ref) => [...beri(ref, f).matchAll(/<script\b[^>]*\bsrc="([^"?#]+)/g)].map(m => m[1]).filter(s => !NE_GOLDEN.test(s));
      const a = skripte(baza), b = skripte(glava), t = (l) => l.filter(s => /^js\/tracks\//.test(s)), ostale = t(a).filter(s => b.includes(s));
      if (a.filter(s => b.includes(s)).join() !== b.filter(s => a.includes(s)).join()) skupne.push('index.html: drug vrstni red skript');
      else if (t(b).slice(0, ostale.length).join() !== ostale.join()) skupne.push('index.html: skripta nove proge ni za vsemi drugimi (vrstni red prog)');
    } else if (f === 'tests/lib/sim.js' && SKUPNE[f](beri(baza, f), beri(glava, f), { P })) skupne.push(`${f}: skupna koda testov golden`);
  }
  return { proge: [...P].sort(), skupne };
}

// -> { ok, manjkajo, skupne, sporocilo }
function preveri({ osnova, glava, seznam, izjema = '', cwd }) {
  const izbrane = seznam.split(',').map(s => s.trim()).filter(Boolean), { proge, skupne } = spremenjene({ osnova, glava, cwd });
  if (!izbrane.length) return { ok: true, manjkajo: [], skupne: [], sporocilo: 'Golden: brez seznama, osvežijo se vse proge.' };
  const manjkajo = proge.filter(id => !izbrane.includes(id)), v = [];
  if (!manjkajo.length && !skupne.length) return { ok: true, manjkajo, skupne, sporocilo: `Golden: seznam je popoln (veja spreminja: ${proge.join(', ') || 'nobene proge'}).` };
  if (skupne.length) {
    v.push(`Veja spreminja skupno kodo, ki vpliva na vse proge: ${skupne.slice(0, 10).join('; ')}${skupne.length > 10 ? ` … skupaj ${skupne.length}` : ''}.`);
    v.push('Zaženi brez vhoda »proge« (vse proge).');
  }
  if (manjkajo.length) {
    v.push(`Na seznamu manjkajo proge, ki jih veja spreminja: ${manjkajo.join(', ')}.`);
    if (!skupne.length) v.push(`Cel seznam: ${[...new Set([...izbrane, ...manjkajo])].join(',')}`);
  }
  const razlog = izjema.replace(/\s+/g, ' ').trim();
  if (razlog) return { ok: true, manjkajo, skupne, sporocilo: ['Golden: seznam ni popoln, osvežitev teče po namerni izjemi.', `Razlog: ${razlog}`, ...v.filter(s => !/^(Zaženi|Cel seznam)/.test(s))].join('\n') };
  v.push('Če je tako namenoma, dodaj vhod »izjema« z razlogom.');
  return { ok: false, manjkajo, skupne, sporocilo: ['Golden: osvežitev samo naštetih prog ni dovolj.', ...v].join('\n') };
}

module.exports = { preveri, spremenjene, NE_GOLDEN };

if (require.main === module) {
  const [osnova, glava, seznam, izjema] = process.argv.slice(2);
  if (!osnova || !glava || seznam === undefined) { console.error('uporaba: node tools/golden-seznam.js <osnova> <glava> <proge> [<izjema>]'); process.exit(2); }
  let r;
  try { r = preveri({ osnova, glava, seznam, izjema }); } catch (e) { console.error('golden-seznam: ' + e.message.split('\n')[0]); process.exit(2); }
  console.log(r.sporocilo);
  process.exit(r.ok ? 0 : 1);
}
