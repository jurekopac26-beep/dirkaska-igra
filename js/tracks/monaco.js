/* Track definition 'monaco'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // the street circuit of Monaco on its real centre line (OpenStreetMap, relation 148194) and real heights (the IGN's public height model, RGE
  // ALTI), both worked out by tools/monaco/os_igra.py (metres, origin = Sainte Dévote, x east, z south): Boulevard Albert Ier (start) → Sainte
  // Dévote → the climb of the Avenue d'Ostende → the long left → Place du Casino → down the Avenue des Spélugues → the grand hairpin → Portier →
  // tunnel → Nouvelle Chicane → Quai des États-Unis → Piscine → the harbour corner → the last corner. The places carry geographic names
  // (OpenStreetMap) or descriptive ones: no venue, hotel or person.
  TRACK_DEFS.push({
    // ---- its own, once in the shared lists (tools/razdeli-proge.mjs): look (render.js), say, rainP (game.js), cloudTh, roadWear, grassNat, lawn, bbClassic (world.js), zivali (world-zivali.js)
    look: { fog: 0xcfe2f1, sun: 0xfff0d6, sunI: 1.08, sky: 0xd8ebff, gnd: 0x8a7c62, hemiI: 0.6, tint: [1.03, 1.0, 0.95], sat: 1.14, split: [[0.95, 1.0, 1.05], [1.05, 1.0, 0.93]] },
    say: 'Monte Carlo',
    roadWear: 0.75, bbClassic: 1,
    id: 'monaco', name: 'Monte Carlo, Monako', theme: 'monaco', laps: 2, halfWidth: 5.8,
    desc: 'Prava proga skozi Monako v pravem merilu: Sainte Dévote, vzpon po Avenue d\'Ostende na trg Place du Casino, velika lasnica, predor, šikana ob pristanišču, bazen in ovinek ob pristanišču.',
    en: { name: 'Monte Carlo, Monaco', desc: 'The real circuit through Monaco at full scale: Sainte Dévote, the climb of the Avenue d\'Ostende to the Place du Casino, the Grand Hairpin, the tunnel, the harbour chicane, the swimming pool and the harbour corner.' },   // (the English page: Jezik · Language)
    recId: 'monaco2',   // (the real centre line and heights since 24. 12. 2026: its records and ghost apart from the old, hand-drawn road's)
    // a time trial's medals (2 laps; s): gold = the stock rally car on the autopilot x 1.01 (191.5 s dry, 225.8 s in the rain), silver x 1.05, bronze x 1.13 of it
    medals: { cs: [193, 203, 218], wet: { cs: [228, 239, 258] } },
    points: [[-54.2,359.6],[-55.2,329.6],[-55.7,299.6],[-51.4,239.8],[-47.6,210],[-42.4,180.5],[-37,151],[-29.1,122.1],[-18.9,93.9],[-5.4,67.1],[9.9,41.3],[15.6,27.5],[22.2,13.9],[27.1,9.4],[34.4,7.4],[49.4,8.9],[64.3,10.8],[79.2,12.5],[109,15.8],[139,17.4],[199,15.7],[228.9,14.9],[258.9,15.9],[288.6,20.2],[303.4,22],[318.4,21],[333.1,18.1],[347.8,15.1],[377.2,9.2],[392,7.2],[407,6.8],[422,6.6],[437,5.8],[451.9,4.3],[458.6,5],[465.8,8.1],[472.1,10.8],[479.8,12.3],[494.8,12.2],[509.6,9.6],[523.7,4.6],[549.3,-10.9],[559.4,-21.8],[565.2,-35.6],[567.5,-50.4],[567.7,-65.3],[565.8,-80.3],[561.8,-94.2],[553.4,-106.4],[544.9,-118.8],[537.8,-132],[535.8,-146.7],[541.1,-160.5],[550.8,-171.9],[562.1,-181.7],[573.7,-191.3],[596.9,-210.3],[643.6,-248],[667,-266.8],[678.7,-276.2],[690.3,-285.7],[702.8,-293.7],[709.4,-293.9],[716.5,-290.7],[725.6,-278.9],[727,-264.3],[724.2,-249.5],[725.5,-234.8],[730.5,-220.6],[735.7,-206.5],[737.4,-199.7],[738.7,-191.7],[741.1,-185.3],[746.9,-181],[753.4,-181.6],[758.9,-186.6],[759.9,-193],[757.2,-200.5],[753.5,-206.6],[749.7,-213.7],[743.8,-227.5],[738.5,-241.6],[738.3,-248.5],[741.4,-255.4],[746.7,-259.6],[754.3,-261.8],[769.3,-262.4],[784.3,-263.5],[799.2,-265.3],[814.3,-264.8],[820.8,-262.5],[826,-257.3],[827.1,-250.9],[825.5,-243],[820.9,-228.6],[812.1,-199.9],[803.1,-171.3],[792.3,-143.3],[779,-116.4],[745.3,-66.9],[703.2,-24.3],[654.1,10],[627.4,23.7],[599.5,34.8],[570.8,43.5],[541.6,50.1],[512.3,56.7],[482.8,61.8],[422.9,63.5],[393,61.1],[378,60],[363,58.8],[356,58],[347.9,57.4],[341.9,58.8],[337.7,64.4],[335.6,71.2],[331.3,76.8],[325.1,78.2],[317.1,77.1],[310.8,74.4],[304.6,69.5],[299,65.6],[291.5,63.5],[276.5,62.1],[261.6,60.4],[231.8,56.9],[202,53.4],[172.2,50],[142.4,47.4],[112.6,43.8],[97.7,41.9],[82.7,40.1],[76,40.9],[69.1,44.5],[58.6,55.3],[48.9,66.7],[39.9,78.7],[24.9,104.7],[14.1,132.6],[10.5,147.2],[8,161.9],[8.7,176.8],[10.9,183.3],[15.2,189.9],[24.7,201.7],[27.9,207.8],[29.3,215.4],[27.6,230.3],[26.4,245.2],[24.4,275.2],[22.3,305.1],[22,320.1],[21.9,327.2],[20,334.7],[15.8,339.6],[8.5,342.8],[1.7,344.9],[-4.2,349.2],[-6.6,355.3],[-7,363.3],[-6.1,378.4],[-2.3,408.1],[4.9,437.2],[17.6,464.3],[26.4,476.4],[37.2,486.8],[48.9,496.3],[58.1,507.8],[59.2,514.6],[56.9,521.9],[51.9,526.1],[44.2,527.9],[37.1,528.2],[29.1,528.3],[14.1,528.3],[-0.9,526.9],[-15.5,523.2],[-21.5,519.8],[-26.3,513.9],[-27.7,507.3],[-27.1,499.3],[-27.5,484.4],[-32.2,470.2],[-38.2,456.5],[-42.9,442.2],[-51.2,413.4],[-53.4,383.6],[-53.6,371.6]],
    start: [-47.5,209.1], elevSmooth: 10, runoff: 0.4, inner: 3, side: 3, offSurface: 'paving',
    // the HUD's corner signs (Core hudSigns), m after the start line: 'chicane' and 'ring' blue, 'bend' a named fast bend
    hudSigns: [[2076, 2154, 'chicane'], [748, 844, 'bend']],   // the Nouvelle Chicane; the long left
    // named places: [HUD label, x, z, what the commentator may say there] (English lines: Sainte Devote without accents for the voice)
    names: [
      ['Sainte Dévote', 26.4, 9.8, ['Into Sainte Devote, turn one!', 'Round Sainte Devote, past the little church!', 'Sainte Devote, and up the hill we go!']],
      ['Avenue d\'Ostende', 258.9, 15.9, ['Up the hill along the avenue!', 'Climbing the avenue towards the square at the top!', 'Flat out up the hill!']],
      ['Dolgi levi', 560, -22, ['Sweeping left over the crest!', 'The long left towards the square!', 'Over the top of the hill, the long left!']],
      ['Place du Casino', 536, -146, ['Up into the square!', 'Through the square, the highest point of the lap!', 'The square at the top, the heart of Monte Carlo!']],
      ['Avenue des Spélugues', 706, -294, ['Down the hill to the tight right!', 'Hard on the brakes for the downhill right!', 'Tight right, and down towards the hairpin!']],
      ['Velika lasnica', 748, -181, ['The Grand Hairpin! Full lock!', 'Round the Grand Hairpin, the slowest corner of the lap!', 'Crawling round the famous hairpin!']],
      ['Portier', 826, -258, ['Down through the lower right to Portier!', 'Portier, and down to the sea!', 'Right at Portier, the tunnel is next!']],
      ['Predor', 807, -183.3, ['Into the tunnel! Flat out in the dark!', 'Through the tunnel, the sea on the left!', 'In the tunnel, the fastest part of the lap!']],
      ['Nouvelle Chicane', 342, 59, ['Out of the tunnel, hard on the brakes for the chicane!', 'The Nouvelle Chicane! Over the kerbs!', 'Down to the harbour chicane!']],
      ['Quai des États-Unis', 76, 41, ['Fast left! Along the harbour!', 'Left at the end of the quay, yachts all around!', 'Through the fast left, right by the water!']],
      ['Piscine', 10, 181, ['Into the Swimming Pool section!', 'Round the swimming pool, past the yachts!', 'Flicking through the Piscine!']],
      ['Ovinek ob pristanišču', 56, 524, ['The harbour corner! Tight right!', 'Round the harbour corner, the lap is nearly done!', 'Slow in, fast out at the harbour corner!']],
      ['Zadnji ovinek', -27, 513, ['The last corner, and onto the start-finish straight!', 'Through the last corner, back onto the boulevard!', 'The last corner! Power down onto the straight!']],
    ],
    elev: [[0.0,3.6],[0.08,3.8],[0.0882,4.4],[0.1036,6.4],[0.1171,7.4],[0.1256,9.1],[0.1495,15.2],[0.1567,17.4],[0.1612,18.5],[0.1691,21.3],[0.1809,25.0],[0.1896,27.1],[0.196,29.5],[0.2222,36.3],[0.2322,38.5],[0.2418,39.6],[0.2572,39.5],[0.2732,40.0],[0.2926,41.6],[0.311,42.0],[0.317,42.7],[0.3213,43.0],[0.3261,42.8],[0.3324,41.6],[0.369,32.6],[0.3874,28.2],[0.4058,23.4],[0.4212,20.0],[0.4303,18.7],[0.4402,16.1],[0.4523,13.4],[0.4635,10.0],[0.4731,8.5],[0.4789,7.8],[0.5027,7.5],[0.6395,7.4],[0.6482,6.5],[0.6646,3.9],[0.6718,2.9],[0.6857,2.2],[0.7053,2.4],[0.7111,2.3],[0.7582,2.4],[0.7766,1.7],[0.8034,1.6],[0.8173,1.2],[0.8563,1.2],[0.8705,1.3],[0.8765,1.5],[0.8841,1.1],[0.8913,1.1],[0.9103,1.3],[0.9242,2.0],[0.9315,2.7],[0.9435,4.7],[0.9496,5.4],[0.958,4.6],[0.9665,4.2]],
    tunnel: [0.5018, 0.6111],
    // the braking boards (Track.brakeBoards; the straights are short: 150, 100 and 50 m) before Sainte Dévote, the downhill right, the Nouvelle
    // Chicane and the harbour corner: their entries in metres after the start line
    brakeBoards: { d: [150, 100, 50], at: [204, 1116, 2076, 2890] },
  });
})();
