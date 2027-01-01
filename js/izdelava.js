/* =========================================================================
   IZDELAVA — how finished each track is, in per cent (the coordination's rating, the user updates it once a week): the one source.
   The track screen's row of numbers shows it in the cell where the player's rating stood (js/menu.js, "Built"); a track not
   here: a dash. Only these lines change at an update: a track's id (js/tracks/<id>.js) to its number, nothing else.
   ========================================================================= */
(function () {
  'use strict';
  // (14. 12. 2026; Pikes Peak = 90; Zürich and Furka: shown once no longer frozen, #1757, #1760; a frozen track (test, pending) shows a dash)
  const BY = {
    90: 'pikes',
    80: 'llogara batangas killar balea ngorongoro santoantao',
    65: 'ghoufi luanda sakhir chapman savusavu izoard gudauri hakone lusail medeu tianmen koror portomoniz quezaltepeque buriram tuzla kanaba hiva mapileng sosnova caracoles kotor sacalobra ella chamarel zurich',
    45: 'envalira tatev rbring spa trebevic isuna seoul montreal mombasa ujarras bikernieki isalo portobelo tapini cusco katu vaoala canaries stavrovouni',
    25: 'pikesg riohondo lombok kildare livorno sepang aguascalientes nring zandvoort pembrey krasnahorka kagerod elcastano',
    10: 'silkeborg bathurst',
  };
  // the cars, by their model's id (Core.MODELS; 14. 12. 2026): the track screen's car shows its number in the picture's lower left corner
  const CARS = {
    90: 'kolibri',
    65: 'lev kozorog superkombi jelen panter perun sokol skorpijon zmaj jezek jastreb gad medved tiger tornado kamen gozdar',
    45: 'levs p206 levk raketa miska lisica predsednik goljat hrosc pescenjak titan cisterna',
    35: 'bizon blisk strelica',
    25: 'mravlja orel zrcalni gams kondor kuna merjasec ris sakal vidra tur vran',
    10: 'rally formula lm muscle truck',
  };
  const map = (by) => { const o = {}; for (const v in by) for (const id of by[v].split(/\s+/)) if (id) o[id] = +v; return o; };
  const P = map(BY), C = map(CARS), has = (o, id) => Object.prototype.hasOwnProperty.call(o, id);
  // Izdelava.of(id): the track's per cent, or null when it has none yet; Izdelava.car(id): a car's, the same way
  const Izdelava = { of: (id) => (has(P, id) ? P[id] : null), all: () => Object.assign({}, P), car: (id) => (has(C, id) ? C[id] : null), cars: () => Object.assign({}, C) };
  if (typeof window !== 'undefined') window.Izdelava = Izdelava;
  if (typeof module !== 'undefined' && module.exports) module.exports = Izdelava;
})();
