// Every car of the game in the career at least once (5. 12. 2026, #1547, »v karieri vsak avto vsaj enkrat«): every car on sale (a model of
// js/cars/<id>.js, not the traffic's, an old or a retired one) is the rivals' car of an event of the path (js/kariera.js avtiPoti: a class
// cup's rivals drive all its class's cars, a car whose class has no cup a race's or a duel's), and races there: in some round of that event
// the AI drive it (game.js potField, Core.aiDriver, Core.fieldSize, with that round's rivals). A new car without a place, or one whose class
// cup has too few rivals for it, fails. No physics: only which model each AI driver gets.
//   node tests/kariera-avti.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');
const C = loadCore();
const K = require('../js/kariera.js');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the game's own list (js/game.js KP_AVTI) and its path
const game = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8');
check('the game hands the path its cars (Kariera.pot(…, KP_AVTI)) and the path\'s rounds their field (potField)',
  /Kariera\.pot\(Core\.TRACKS, Core\.CATS, KP_CENE, KP_AVTI\)/.test(game) && /const champField = \(\) => \{ const d = champDef\(\), P = d && d\.pot \? potField\(d\)/.test(game));
const sale = C.MODELS.filter(M => M.def && !M.def.traffic && !M.retired && M.cat);
const unpriced = sale.filter(M => !Number.isFinite(C.CAREER.car[M.id]));
check('every car on sale has a career price (Core.CAREER.car)', !unpriced.length, unpriced.map(M => M.id).join(', '));
const AVTI = sale.filter(M => Number.isFinite(C.CAREER.car[M.id])).map(M => ({ id: M.id, cat: M.cat, cena: C.CAREER.car[M.id] }));
check('45 cars at least (the goal of 1.0, docs/avti-pregled.md)', AVTI.length >= 45, String(AVTI.length));
const P = K.pot(C.TRACKS, C.CATS, null, AVTI);
// (the same price per class as the game: KP_CENE)
const CENE = {}; for (const M of C.MODELS) { const p = C.CAREER.car[M.id]; if (!M.retired && M.cat && Number.isFinite(p) && !(CENE[M.cat] <= p)) CENE[M.cat] = p; }
const G = K.pot(C.TRACKS, C.CATS, CENE, AVTI);

/* ---- on the path: every car named by an event ---- */
for (const [nm, Q] of [['without prices', P], ['the game\'s', G]]) {
  const named = new Set(Q.vse.flatMap(e => (e.avti || []).concat(e.avto ? [e.avto] : [])));
  const miss = AVTI.filter(a => !named.has(a.id)).map(a => a.id);
  check(`path ${nm}: every car named by an event (${named.size}/${AVTI.length})`, !miss.length, miss.join(', '));
}
const tt = G.vse.filter(e => (e.avti || e.avto) && (e.kind === 'kronometer' || e.vrsta === 'tt'));
check('no time trial names a car (it has no rivals)', !tt.length, tt.map(e => e.id).join(', '));
const cls = G.razredi.filter(r => (r.avti || []).some(id => (AVTI.find(a => a.id === id) || {}).cat !== r.cat));
check('a class cup names only its class\'s cars', !cls.length, cls.map(r => r.id).join(', '));
const stray = G.vse.flatMap(e => (e.avti || []).concat(e.avto ? [e.avto] : [])).filter(id => !AVTI.some(a => a.id === id));
check('no event names a car not on sale', !stray.length, [...new Set(stray)].join(', '));

/* ---- in the races: the AI drive each car in some round of its event ---- */
const CH_AI = 19, byId = new Map(C.TRACKS.map(d => [d.id, d]));
// js/game.js potField, the same rule
const potField = (d) => {
  const ids = (d.avti || (d.avto ? [d.avto] : [])).filter(id => C.MODELS.some(m => m.id === id && !m.retired));
  if (!ids.length) return null;
  if (!d.avti) { const M = C.MODELS.find(m => m.id === ids[0]); return { id: M.id, name: M.name, field: [M.id].concat((M.field || []).filter(x => x !== M.id)), fieldN: M.fieldN, fill: M.fill }; }
  const lim = Math.min(...ids.map(id => C.MODELS.find(m => m.id === id).fieldN || Infinity));
  return Object.assign({ id: d.id, name: d.name, field: ids.slice() }, Number.isFinite(lim) ? { fieldN: lim * ids.length } : null);
};
// a round's rivals: the duel's one, else the championship's at most the track's (game.js startRace: cd.pot)
const rivals = (e, d) => e.n || Math.min(CH_AI, d.raceRivals || d.rivals || CH_AI, d.maxRivals || 100);
const raced = new Set(), notIn = [];
for (const e of G.vse) {
  const F = potField(e); if (!F) continue;
  const mine = new Set();
  for (const t of e.tracks) {
    const nAI = C.fieldSize(F, rivals(e, byId.get(t)));
    for (let k = 0; k < nAI; k++) mine.add(C.aiDriver(k, F, nAI).model.id);
  }
  mine.forEach(id => raced.add(id));
  const want = (e.avti || [e.avto]).filter(id => !mine.has(id));
  if (want.length) notIn.push(e.id + ': ' + want.join('/'));
}
check('every event\'s named cars race in it', !notIn.length, notIn.join('; '));
const never = AVTI.filter(a => !raced.has(a.id)).map(a => a.id);
check(`every car on sale raced by the AI somewhere on the path (${AVTI.length - never.length}/${AVTI.length})`, !never.length, never.join(', '));

/* ---- the menu's view shows them ---- */
const V = K.view(K.novo ? K.novo() : {}, G, []);
const vNamed = new Set(V.stopnje.flatMap(s => s.dogodki.flatMap(e => (e.avti || []).concat(e.avto ? [e.avto] : []))));
check('the menu\'s view names every car', AVTI.every(a => vNamed.has(a.id)), AVTI.filter(a => !vNamed.has(a.id)).map(a => a.id).join(', '));

/* ---- a class without a cup: its cars on the races and duels ---- */
const bez = K.pot(C.TRACKS, C.CATS.filter(c => c.id !== 'tovornjaki'), CENE, AVTI);
const tov = AVTI.filter(a => a.cat === 'tovornjaki').map(a => a.id), ev = bez.vse.filter(e => tov.includes(e.avto));
check('a class with no cup: each of its cars a race\'s or a duel\'s rivals\' car', tov.every(id => ev.some(e => e.avto === id)) && ev.every(e => e.kind === 'dirka' || e.kind === 'dvoboj' || e.kind === 'pokal' || e.kind === 'finale'),
  ev.map(e => e.id + ':' + e.avto).join(', '));
check('the path without cars names none (older callers)', !K.pot(C.TRACKS, C.CATS, CENE).vse.some(e => e.avti || e.avto));

console.log(`\n${n - bad}/${n} OK`);
if (bad) process.exit(1);
