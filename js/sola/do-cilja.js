/* Šola vožnje · do cilja (the user's decision, 25. 12.): the drive's one task: through all the rings to the end of the path. No rivals, no
   races, no points; the sequence of the 8 tasks (js/sola/vodenje.js) is replaced by this one, and Sola.preprosto = true leaves one row on the
   screen, »Krogi 12 / 19« with its bar (js/sola/hud.js, css/sola.css), and makes the results short (js/sola/izid.js).
   The parts of the 8 tasks (naloge-parkirisce, tekmeci-steza, ulicna) stay in js/sola/ but index.html does not load them.
   The rings: on the parking lot at the path's own points (the user's drawing, #2406), then every ~60 m, nearly as wide as the road; the last one 3 m before the path's end.
   Large ones (the user's wish, 31. 12.): as wide as the place allows without reaching a car, a post or a house (tests/sola-telesa-svet.test.js);
   in the town three of them stand where the parked cars leave a gap. The arrows (js/sola/vodenje.js) lead to the lit ring and on to the next.
   A ring cannot be missed (zgresi: false): it glows until the car has been in it. A car more than NAZAJ m past it along the path sees the
   hint »Zapelji nazaj do kroga«. The school ends with the last ring and only with it: made() moves the race's own finish out of reach
   (T.raceLen), so a car at the path's end with a ring left behind drives on. */
(function (g) {
  const S = g.Sola, V = g.SolaVodenje; if (!S || !V) return;
  const NAZAJ = 9;
  const TXT = { nazaj: 'Zapelji nazaj do kroga' };
  const KROGI = [
    { x: 12.8, z: 19, s: 47.5, r: 5.2 }, { x: 47.2, z: 12.2, s: 83, r: 5.2 }, { x: 81.1, z: 14.9, s: 120, r: 5.2 }, { x: 103.2, z: 33.3, s: 149.7, r: 5.2 },
    { x: 110, z: 8.1, s: 184.4, r: 5.2 }, { s: 215, r: 5.5 }, { x: 84.5, z: -42.8, s: 244.5, r: 6.2 },
  ];
  for (let i = 1; i < 7; i++) KROGI.push({ s: 244.5 + 61.6 * i, r: 9.5 });
  for (const s of [656, 741.5, 798.9, 863, 927]) KROGI.push({ s, r: 7.7 });
  const ZADNJI = { s: 983.6, r: 6.3 }; KROGI.push(ZADNJI);
  S.preprosto = true;
  V.zaporedje([{ st: 1, id: 'do-cilja', ime: 'Do cilja', s1: 983.6, puscice: 'pot', zgresi: false,
    krogi: (ctx) => { if (ctx && ctx.track) ZADNJI.s = Math.round((ctx.track.len - 3) * 10) / 10; return KROGI; } }]);
  let nazaj = false;
  S.add({
    id: 'do-cilja', krogi: KROGI,
    get namig() { return nazaj ? TXT.nazaj : ''; },   // the hint (Slovenian; js/sola/hud.js shows it)
    made(race) { nazaj = false; const T = race && race.track; if (T && isFinite(T.finishS)) T.raceLen = T.finishS - (T.startS || 0) + 1e4; },
    step() {
      const c = V.cilj(), d = c ? V.s() - c.s : 0;
      nazaj = !!c && (nazaj ? d > 0 : d > NAZAJ);   // (stays until the car is back before the ring, or in it)
    },
    stop() { nazaj = false; },
    en: { 'Do cilja': 'To the finish', 'Zapelji nazaj do kroga': 'Drive back to the ring' },
  });
})(typeof window !== 'undefined' ? window : globalThis);
