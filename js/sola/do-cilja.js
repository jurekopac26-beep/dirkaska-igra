/* Šola vožnje · do cilja (the user's decision, 25. 12.): the drive's one task: reach the finish through the rings. No rivals, no races, no
   points; the sequence of the 8 tasks (js/sola/vodenje.js) is replaced by this one, and Sola.preprosto = true hides the task's card, the map
   and the race bar (js/sola/hud.js, css/sola.css) and makes the results short (js/sola/izid.js).
   The parts of the 8 tasks (naloge-parkirisce, tekmeci-steza, ulicna) stay in js/sola/ but index.html does not load them.
   The rings: on the parking lot at the mock-up's places, then every ~60 m to the finish, as wide as the road (hard to miss; a ring
   driven past goes grey and the next one lights, the drive never gets stuck). */
(function (g) {
  const S = g.Sola, V = g.SolaVodenje; if (!S || !V) return;
  const KROGI = [
    { x: -5.5, z: 33, s: 52, r: 3.3 }, { x: 14, z: 17.1, s: 83, r: 3.3 }, { s: 137, r: 3.6 }, { x: 99.28, z: 35.79, s: 191, r: 3.3 },
    { s: 240, r: 3.6 }, { x: 84.5, z: -24.5, s: 286, r: 3.3 }, { x: 84, z: -64, s: 325, r: 4 },
  ];
  for (let s = 385; s < 1810; s += 60) KROGI.push({ s, r: 5.5 });
  KROGI.push({ s: 1850, r: 6 });
  S.preprosto = true;
  V.zaporedje([{ st: 1, id: 'do-cilja', ime: 'Do cilja', s1: 1850, krogi: KROGI, puscice: 'pot' }]);
  S.add({ id: 'do-cilja', krogi: KROGI, en: { 'Do cilja': 'To the finish' } });
})(typeof window !== 'undefined' ? window : globalThis);
