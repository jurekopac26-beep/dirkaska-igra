// Osvežitev golden po delih (.github/workflows/golden-deli.yml, kliče ga golden.yml): proge razdeli na največ DELOV vzporednih poslov s približno
// enakim časom, vsak del osveži samo svoje proge, združitev vzame iz vsakega dela samo njegove vnose in ustavi, če kaj manjka.
//   node tools/golden-deli.js razdeli [<proge>]        načrt (JSON v eni vrstici) za id-je z vejico; prazno = vse prave proge v tej mapi
//   node tools/golden-deli.js pripravi <proge> <perf>  pred osvežitvijo dela: izbriše njegove vnose, da se vrednost, ki ni bila izmerjena, pozna
//   node tools/golden-deli.js zdruzi <načrt> <mapa> [<id> <razlog>]   <mapa>/del-<n>/ = tests/golden po delu n; preveri in zapiše v tests/golden
//     <id> <razlog>: odmrznjena proga; <mapa>/odmrzni/testne-proge.json (zapisal jo je tests/testne-proge.test.js --dovoli) sme spremeniti samo njo
//     izhod: 0 v redu, 1 združitev ali seznam ni v redu (nič zapisano), 2 argumenti
// Vse teče v mapi veje (process.cwd()), orodje samo je lahko z main. trki.json se nikoli ne spremeni, testne-proge.json samo ob odmrznitvi.
'use strict';
const fs = require('fs');
const path = require('path');

const DELOV = 3;                 // GitHub nam hkrati izvaja 20 poslov (izmerjeno, docs/krog-testov.md): 2 osvežitvi × 3 = 6, testom PR ostane 14
const NAJMANJ = 8 * 60;          // s na del: krajši se zaradi priprave stroja (1–5 min) ne splača
const VRSTE = ['sim', 'races', 'world'];   // (kot tests/lib/golden.js)
const CASI = require('./golden-casi.json');   // s na progo (sim + races + world + perf) in na posebne vnose perf, stroj srednje hitrosti (TEST_SLOW=2)
const NEZNAN = (() => { const v = Object.entries(CASI).filter(([k]) => !posebni(k)).map(([, s]) => s).sort((a, b) => a - b); return v[v.length >> 1]; })();   // (nova proga: mediana)

function posebni(k) { return /^gneca-/.test(k) || ['spa101', 'jezero', 'newmap'].includes(k); }   // (vnosi perf, ki niso prave proge)
const perfProge = (id) => [id, 'gneca-' + id, ...(id === 'spa' ? ['spa101'] : [])];   // (gneca-<id> izmeri test samo, kjer velika polja so)
const cas = (id) => perfProge(id).reduce((s, k) => s + (CASI[k] || (k === id ? NEZNAN : 0)), 0);

// proge: vse prave na veji; izbrane: [] = vse; naSpisku: id-ji datotek v tests/golden/proge
function razdeli(proge, izbrane = [], naSpisku = []) {
  const vse = !izbrane.length, moje = [...new Set(vse ? proge : izbrane)], ni = moje.filter(id => !proge.includes(id));
  if (ni.length) throw new Error(`Ni takih pravih prog na tej veji: ${ni.join(', ')}`);
  if (!moje.length) throw new Error('Na tej veji ni nobene prave proge.');
  const skupaj = moje.reduce((s, id) => s + cas(id), 0), n = moje.length <= 2 ? 1 : Math.min(DELOV, moje.length, Math.ceil(skupaj / NAJMANJ));
  const deli = Array.from({ length: n }, () => ({ s: 0, proge: [], perf: [] }));
  const dodaj = (s, id, perf) => { const d = deli.reduce((a, b) => (b.s < a.s ? b : a)); d.s += s; if (id) d.proge.push(id); d.perf.push(...perf); };
  for (const id of [...moje].sort((a, b) => cas(b) - cas(a) || (a < b ? -1 : 1))) dodaj(cas(id), id, perfProge(id));   // (najdaljše najprej, vsaka v najkrajši del)
  if (vse) dodaj(CASI.jezero + CASI.newmap, null, ['jezero', 'newmap']);
  return { vse, nekdanje: naSpisku.filter(id => !proge.includes(id)), deli: deli.map((d, i) => ({ st: i + 1, od: n, min: Math.round(d.s / 60), proge: d.proge.join(), perf: d.perf.join() })) };
}

const zapis = (o) => JSON.stringify(o, null, 1) + '\n';
const beri = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const enako = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const seznam = (t) => t.split(',').filter(Boolean);
const datoteka = (dir, id) => path.join(dir, 'proge', id + '.json');
const naDisku = (dir) => (fs.existsSync(path.join(dir, 'proge')) ? fs.readdirSync(path.join(dir, 'proge')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort() : []);

function pripravi(dir, proge, perf) {
  for (const id of proge) fs.rmSync(datoteka(dir, id), { force: true });
  const f = path.join(dir, 'perf.json'), p = beri(f) || {};
  for (const k of perf) delete p[k];
  fs.writeFileSync(f, zapis(p));
}

// napake v seznamu zamrznjenih prog po --dovoli <id>: spremeni se lahko samo, kar je te proge, in doda eno dovoljenje s tem razlogom
function odmrznitev(prej, potem, id, razlog) {
  if (!prej || !potem) return ['odmrznitev: testne-proge.json manjka'];
  const n = [], od = (f) => f.replace(/\.[^./]+$/, '').toLowerCase().split(/[/\-_.]/), brez = (l) => (l || []).filter(x => x !== id);   // (od: kot tests/testne-proge.test.js)
  const druge = new Set([...brez(prej.proge), ...brez(potem.proge)]), a = prej.datoteke || {}, b = potem.datoteke || {}, d = prej.dovoljenja || [], e = potem.dovoljenja || [];
  if (!(prej.proge || []).includes(id) && !(potem.proge || []).includes(id)) n.push(`odmrznitev: ${id} ni zamrznjena proga`);
  if (!enako(brez(prej.proge), brez(potem.proge))) n.push('odmrznitev: spremenjen seznam drugih zamrznjenih prog');
  for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[f] !== b[f] && (!od(f).includes(id) || od(f).some(x => druge.has(x)))) n.push(`odmrznitev: spremenjena datoteka druge proge: ${f}`);
  const z = e[e.length - 1] || {};
  if (e.length !== d.length + 1 || !enako(e.slice(0, -1), d) || z.proga !== id || z.razlog !== razlog.trim()) n.push('odmrznitev: dovoljenje ni eno samo, s to progo in tem razlogom');
  for (const k of new Set([...Object.keys(prej), ...Object.keys(potem)])) if (!['proge', 'datoteke', 'dovoljenja'].includes(k) && !enako(prej[k], potem[k])) n.push(`odmrznitev: spremenjeno polje ${k}`);
  return n;
}

// { napake, opozorila, spremenjene }: ob napakah ne zapiše ničesar
function zdruzi(dir, nacrt, mapa, odmrzni = '', razlog = '') {
  const napake = [], opozorila = [], nekdanje = new Set(nacrt.nekdanje), osnova = {}, nove = {};
  for (const id of naDisku(dir)) osnova[id] = beri(datoteka(dir, id));
  const perf0 = beri(path.join(dir, 'perf.json')) || {}, perf = Object.assign({}, perf0), lastnik = {}, oblika = {};
  if (!nacrt.deli.length) napake.push('načrt nima nobenega dela');
  for (const d of nacrt.deli) for (const k of new Set([...seznam(d.proge), ...seznam(d.perf)])) {
    if (lastnik[k]) napake.push(`${k}: v dveh delih (${lastnik[k]} in ${d.st})`); else lastnik[k] = d.st;
  }
  for (const d of nacrt.deli) {
    const g = path.join(mapa, `del-${d.st}`), moje = new Set(seznam(d.proge)), mojPerf = new Set(seznam(d.perf));
    if (!fs.existsSync(path.join(g, 'perf.json'))) { napake.push(`del ${d.st} manjka (${d.proge})`); continue; }
    // svoje proge: vse vrste, vsak ključ te proge, enake postavitve in različice kot pri drugih
    for (const id of moje) {
      const o = beri(datoteka(g, id)) || {};
      for (const v of VRSTE) {
        const k = Object.keys(o[v] || {});
        if (!k.length) { napake.push(`del ${d.st}: ${id} nima osveženih vnosov ${v}`); continue; }
        if (k.some(x => x.split('/')[0] !== id)) napake.push(`del ${d.st}: ${id}, ${v}: ključ druge proge`);
        const ob = k.map(x => x.split('/').slice(1).join('/')).sort().join();
        if (oblika[v] == null) oblika[v] = { ob, id }; else if (oblika[v].ob !== ob) napake.push(`${id}, ${v}: drugačni ključi kot ${oblika[v].id}`);
      }
      nove[id] = o;
    }
    // vse drugo mora biti, kot je bilo (proge, ki jih v igri ni več, testi izpustijo sami)
    for (const id of new Set([...Object.keys(osnova), ...naDisku(g)])) if (!moje.has(id) && !nekdanje.has(id) && !enako(osnova[id] || null, beri(datoteka(g, id)))) napake.push(`del ${d.st}: spremenjena proga zunaj seznama: ${id}`);
    const p = beri(path.join(g, 'perf.json'));
    for (const k of new Set([...Object.keys(perf0), ...Object.keys(p)])) if (!mojPerf.has(k) && !enako(perf0[k], p[k])) napake.push(`del ${d.st}: spremenjen vnos perf zunaj seznama: ${k}`);
    for (const k of mojPerf) {
      if (p[k]) perf[k] = p[k];
      else if (moje.has(k)) napake.push(`del ${d.st}: ${k} nima osveženega vnosa perf`);
      else if (perf0[k]) { opozorila.push(`perf ${k} ni bil izmerjen (test ga nima več?): ${nacrt.vse ? 'odstranjen' : 'ostane stara vrednost'}`); if (nacrt.vse) delete perf[k]; }
    }
    for (const f of ['testne-proge.json', 'trki.json']) if (!enako(beri(path.join(dir, f)), beri(path.join(g, f)))) napake.push(`del ${d.st}: spremenjena datoteka ${f}`);
  }
  if (nacrt.vse) {   // polna osvežitev: proge, ki jih v igri ni več, gredo ven (zabeležene izjeme »izjema-…« ostanejo)
    for (const k of Object.keys(perf)) if (!lastnik[k] && !k.startsWith('izjema-')) { opozorila.push(`perf ${k}: ni več v igri, odstranjen`); delete perf[k]; }
    for (const id of Object.keys(osnova)) if (!nacrt.deli.some(d => seznam(d.proge).includes(id)) && !nekdanje.has(id)) napake.push(`${id}: proge ni v nobenem delu`);
  }
  const testne = path.join(dir, 'testne-proge.json'), noveTestne = path.join(mapa, 'odmrzni', 'testne-proge.json');
  if (odmrzni) napake.push(...odmrznitev(beri(testne), beri(noveTestne), odmrzni, razlog));
  else if (fs.existsSync(noveTestne)) napake.push('odmrznitev brez zahteve: testne-proge.json');
  const spremenjene = Object.keys(nove).filter(id => !enako(osnova[id], nove[id])).sort();
  if (napake.length) return { napake, opozorila, spremenjene: [] };
  fs.mkdirSync(path.join(dir, 'proge'), { recursive: true });
  for (const id of spremenjene) fs.writeFileSync(datoteka(dir, id), zapis(nove[id]));
  if (nacrt.vse) for (const id of nekdanje) { opozorila.push(`${id}: ni več v igri, reference odstranjene`); fs.rmSync(datoteka(dir, id), { force: true }); }
  if (!enako(perf0, perf)) fs.writeFileSync(path.join(dir, 'perf.json'), zapis(perf));
  if (odmrzni) fs.copyFileSync(noveTestne, testne);
  return { napake, opozorila, spremenjene };
}

module.exports = { DELOV, razdeli, pripravi, zdruzi };

if (require.main === module) {
  const [ukaz, a, b, odmrzni, razlog] = process.argv.slice(2), dir = path.join(process.cwd(), 'tests', 'golden');
  const konec = (izhod, t) => { console.error(t); process.exit(izhod); };
  if (ukaz === 'razdeli') {
    if (VRSTE.some(v => fs.existsSync(path.join(dir, v + '.json')))) konec(1, 'Veja ima še stare tests/golden/{sim,races,world}.json: najprej spoji main in poženi node tools/golden-pretvori.js.');
    const lib = (f) => require(path.join(process.cwd(), 'tests', 'lib', f));
    try { console.log(JSON.stringify(razdeli(lib('sim.js').trackIds(lib('core.js').loadCore()), seznam(a || ''), naDisku(dir)))); } catch (e) { konec(1, e.message); }
  } else if (ukaz === 'pripravi' && a != null && b) pripravi(dir, seznam(a), seznam(b));
  else if (ukaz === 'zdruzi' && a && b) {
    const r = zdruzi(dir, JSON.parse(a), b, odmrzni, razlog);
    for (const o of r.opozorila) console.log('Opozorilo: ' + o);
    if (r.napake.length) konec(1, 'Združitev ustavljena, nič zapisano:\n' + r.napake.map(n => '  ' + n).join('\n'));
    console.log(`Združeni deli: ${JSON.parse(a).deli.length}; proge s spremembo v sim, races ali world: ${r.spremenjene.join(', ') || 'nobena'}${odmrzni ? `; odmrznjena: ${odmrzni}` : ''}`);
  } else konec(2, 'uporaba: node tools/golden-deli.js razdeli [<proge>] | pripravi <proge> <perf> | zdruzi <načrt> <mapa> [<id> <razlog>]');
}
