// The one short circuit the tests race on when the track itself does not matter (the start, the HUD, the garage, the replay …).
// Change it here alone. It has to be a real track of the game (no test, pending or hidden track: those are frozen and may be deleted),
// a circuit without pits, short and quick to load, with a full field (22 cars). Sosnová, measured on 28. 12. 2026: 1.7 km, as quick to open
// and to start as Jezero (1.8 km), which the tests raced on before. Its record key differs from its id (d.recId): progaRec().
//   Node: const { PROGA } = require('./lib/proga.js')   browser: import { PROGA } from './lib.mjs' (in the page itself a global of the same name)
'use strict';
const PROGA = process.env.TEST_PROGA || 'sosnova';
// the second one, for the tests that need two of them (a championship's next race, another track in between)
const DRUGA = 'aguascalientes';

// a circuit with a long flat straight (Kågeröd: 2.1 km, 460 m of straight), for the tests of two cars rolling behind each other and of the field
// behind the safety car: on Sosnová's 150 m the bends come in between
const RAVNA = 'kagerod';

let core = null;
const progaDef = (id = PROGA) => (core = core || require('./core.js').loadCore()).TRACKS.find(d => d.id === id);   // (the track as the game has it: its name, laps …)
const progaIme = (lang, id) => { const d = progaDef(id); return (lang === 'en' && d.en || d).name; };   // (its name on the game's screens)
const progaRec = () => progaDef().recId || PROGA;   // (the name its records are kept under: 'tdgp-records', the player's own ghost)

// the example of a track not in the menu, opened only by its link (a test track, MENU.stanje): for the tests of the list, the counters and the frozen ones
const SKRITA = 'jezero';

// where the longest straight of a circuit begins (m from the track's own start): for the tests that set two cars on it one behind the other
// and need them to roll straight on, whatever the circuit
function ravnina(T) {
  let best = 0, at = 0;
  for (let i = 0; i < T.N; i++) {
    let k = 0; for (; k < T.N; k++) { const h = T.hd[(i + k) % T.N] - T.hd[i]; if (Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) > 0.05) break; }
    if (k > best) { best = k; at = i; }
  }
  return at * T.len / T.N;
}

module.exports = { PROGA, DRUGA, RAVNA, SKRITA, progaDef, progaIme, progaRec, ravnina };
