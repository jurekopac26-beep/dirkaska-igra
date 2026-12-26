/* Šola vožnje · do cilja (the user's decision, 25. 12.): the drive's one task: through all the rings to the end of the path. No rivals, no
   races, no points; the sequence of the 8 tasks (js/sola/vodenje.js) is replaced by this one, and Sola.preprosto = true leaves one row on the
   screen, »Krogi 12 / 32« with its bar (js/sola/hud.js, css/sola.css), and makes the results short (js/sola/izid.js).
   The parts of the 8 tasks (naloge-parkirisce, tekmeci-steza, ulicna) stay in js/sola/ but index.html does not load them.
   The rings: on the parking lot at the mock-up's places, then every ~60 m, as wide as the road; the last one 3 m before the path's end.
   A ring cannot be missed (zgresi: false): it glows until the car has been in it. A car more than NAZAJ m past it along the path sees the
   hint »Zapelji nazaj do kroga«. The school ends with the last ring and only with it: made() moves the race's own finish out of reach
   (T.raceLen), so a car at the path's end with a ring left behind drives on. */
(function (g) {
  const S = g.Sola, V = g.SolaVodenje; if (!S || !V) return;
  const NAZAJ = 9;
  const TXT = { nazaj: 'Zapelji nazaj do kroga' };
  const KROGI = [
    { x: -5.5, z: 33, s: 52, r: 3.3 }, { x: 14, z: 17.1, s: 83, r: 3.3 }, { s: 137, r: 3.6 }, { x: 99.28, z: 35.79, s: 191, r: 3.3 },
    { s: 240, r: 3.6 }, { x: 84.5, z: -24.5, s: 286, r: 3.3 }, { x: 84, z: -64, s: 325, r: 4 },
  ];
  for (let s = 385; s < 1810; s += 60) KROGI.push({ s, r: 5.5 });
  const ZADNJI = { s: 1850, r: 5 }; KROGI.push(ZADNJI);
  S.preprosto = true;
  V.zaporedje([{ st: 1, id: 'do-cilja', ime: 'Do cilja', s1: 1850, puscice: 'pot', zgresi: false,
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
