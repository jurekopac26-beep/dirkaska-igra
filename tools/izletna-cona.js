// Izletna cona proge v igri (CLAUDE.md, »Proge«; merilo: docs/proge-po-drzavah.md, »Izletna cona«). Samo bere, igre ne spreminja.
// Za vsako točko poti (na ~2 m) razdalja med robom asfalta (T.wAt) in mejo, ob kateri se avto ustavi (T.bl levo, T.br desno);
// pregrada je »blizu«, kadar je ta razdalja do 3 m. Izpiše delež dolžine na vsaj eni strani, na obeh, levo, desno in povprečno razdaljo.
//   node tools/izletna-cona.js balea chamarel        (izpis: id dolžina vsaj-ena obe levo desno povprečje)
//   node tools/izletna-cona.js --md balea            (besedilo za docs/proge/<id>.md)
'use strict';
const { loadCore } = require('../tests/lib/core.js');
const MEJA = 3;
// Obstoječe izjeme izletne cone (odločitev O-2-1, 2. 12. 2026): na `main` so, ostanejo nespremenjene; orodje jih ne šteje kot napako.
const IZJEME = ['envalira', 'tapini', 'mapileng', 'sacalobra', 'tianmen'];
function meri(C, id) {
  const def = C.TRACKS.find(d => d.id === id); if (!def) return null;
  const T = new C.Track(def), N = T.bl.length; let any = 0, both = 0, l = 0, r = 0, sum = 0;
  for (let i = 0; i < N; i++) { const w = T.wAt(i), a = T.bl[i] - w, b = T.br[i] - w;
    if (a <= MEJA) l++; if (b <= MEJA) r++; if (a <= MEJA || b <= MEJA) any++; if (a <= MEJA && b <= MEJA) both++; sum += (a + b) / 2; }
  const p = x => Math.round(100 * x / N);
  return { id, dolzina: Math.round(T.len), vsajEna: p(any), obe: p(both), levo: p(l), desno: p(r), povp: Math.round(10 * sum / N) / 10 };
}
function besedilo(m) {
  const povp = String(m.povp).replace('.', ',');
  const kje = 'levo ' + m.levo + ' %, desno ' + m.desno + ' %, obe ' + m.obe + ' %';
  if (m.vsajEna === 0) return 'pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno ' + povp + ' m od roba): izletna cona je.';
  if (m.vsajEna <= 50) return 'pregrada do 3 m od roba asfalta na ' + m.vsajEna + ' % dolžine (' + kje + '; povprečno ' + povp + ' m od roba), manj kot polovica: izletna cona je.';
  if (IZJEME.includes(m.id)) return 'pregrada do 3 m od roba asfalta na ' + m.vsajEna + ' % dolžine (' + kje + '; povprečno ' + povp + ' m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).';
  return 'pregrada do 3 m od roba asfalta na ' + m.vsajEna + ' % dolžine (' + kje + '; povprečno ' + povp + ' m od roba), več kot polovica: **odprto**, ali je to dovoljeno (proga je že na `main`, ni spremenjena; odločitev uporabnika, `docs/proge-po-drzavah.md`, »Izletna cona«).';
}
if (require.main === module) {
  const a = process.argv.slice(2), md = a[0] === '--md', ids = md ? a.slice(1) : a, C = loadCore();
  for (const id of ids) { const m = meri(C, id); if (!m) { console.log(id + ' ni'); continue; }
    console.log(md ? id + '\t' + besedilo(m) : [id, m.dolzina + ' m', m.vsajEna + ' %', m.obe + ' %', m.levo + ' %', m.desno + ' %', m.povp + ' m'].join(' ') + (m.vsajEna > 50 && IZJEME.includes(id) ? ' (obstoječa izjema)' : m.vsajEna > 50 ? ' (ODPRTO)' : '')); }
}
module.exports = { meri, besedilo, IZJEME };
