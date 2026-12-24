/* Track definition 'monaco'. index.html loads the track files before js/core.js, in the order of the track menu. */
var TRACK_DEFS = TRACK_DEFS || [];
(function () {
  // Circuit de Monaco on the real layout and scale (metres, origin = Sainte-Dévote, x east, z south): Boulevard Albert Ier (start) → Sainte Dévote →
  // the climb of the Avenue d'Ostende → the long left → Place du Casino → down the Avenue des Spélugues → the grand hairpin → Portier → tunnel → Nouvelle Chicane →
  // Quai des États-Unis → Piscine → the harbour corner → the last corner. The places carry geographic names (OpenStreetMap) or descriptive ones: no venue, hotel or person.
  TRACK_DEFS.push({
    id: 'monaco', test: true, name: 'Monte Carlo, Monako', theme: 'monaco', laps: 2, halfWidth: 5.8,
    desc: 'Prava proga skozi Monako v pravem merilu: Sainte Dévote, vzpon po Avenue d\'Ostende na trg Place du Casino, velika lasnica, predor, šikana ob pristanišču, bazen in ovinek ob pristanišču.',
    en: { name: 'Monte Carlo, Monaco', desc: 'The real circuit through Monaco at full scale: Sainte Dévote, the climb of the Avenue d\'Ostende to the Place du Casino, the Grand Hairpin, the tunnel, the harbour chicane, the swimming pool and the harbour corner.' },   // (the English page: Jezik · Language)
    points: [[-72,449],[-85,384],[-93,292],[-93,194],[-85,120],[-65,64],[-36,26],[0,3],[36,-6],[105,-6],[203,-6],[301,-2],[399,1],[483,-6],[546,-27],[603,-59],[652,-104],[684,-146],[712,-182],[750,-205],[791,-217],[831,-231],[869,-242],[897,-235],[913,-211],[925,-190],[934,-172],[951,-167],[964,-179],[967,-200],[974,-223],[990,-237],[1013,-244],[1043,-237],[1062,-217],[1055,-191],[1027,-162],[987,-125],[938,-84],[880,-43],[824,-6],[766,21],[693,39],[619,49],[546,54],[505,55],[487,65],[465,66],[444,59],[383,60],[301,64],[219,65],[145,65],[98,70],[72,87],[56,110],[42,132],[33,162],[19,208],[12,256],[3,292],[8,325],[16,361],[28,400],[39,431],[40,454],[23,472],[-5,477],[-35,474],[-59,463]],
    start: [-93,194], runoff: 0.4, inner: 3, side: 3, offSurface: 'paving',
    // the HUD's corner signs (Core hudSigns), m after the start line: 'chicane' and 'ring' blue, 'bend' a named fast bend
    hudSigns: [[2100, 2210, 'chicane'], [786, 888, 'bend']],   // the Nouvelle Chicane; the long left
    // named places: [HUD label, x, z, what the commentator may say there] (English lines: Sainte Devote without accents for the voice)
    names: [
      ['Sainte Dévote', -1.8, 3.8, ['Into Sainte Devote, turn one!', 'Round Sainte Devote, past the little church!', 'Sainte Devote, and up the hill we go!']],
      ['Avenue d\'Ostende', 220.7, -5.5, ['Up the hill along the avenue!', 'Climbing the avenue towards the square at the top!', 'Flat out up the hill!']],
      ['Dolgi levi', 590.7, -50.7, ['Sweeping left over the crest!', 'The long left towards the square!', 'Over the top of the hill, the long left!']],
      ['Place du Casino', 728.1, -193.8, ['Up into the square!', 'Through the square, the highest point of the lap!', 'The square at the top, the heart of Monte Carlo!']],
      ['Avenue des Spélugues', 869.5, -242, ['Down the hill to the tight right!', 'Hard on the brakes for the downhill right!', 'Tight right, and down towards the hairpin!']],
      ['Velika lasnica', 948.4, -166.7, ['The Grand Hairpin! Full lock!', 'Round the Grand Hairpin, the slowest corner of the lap!', 'Crawling round the famous hairpin!']],
      ['Portier', 1050.4, -232, ['Down through the lower right to Portier!', 'Portier, and down to the sea!', 'Right at Portier, the tunnel is next!']],
      ['Predor', 995.8, -132.8, ['Into the tunnel! Flat out in the dark!', 'Through the tunnel, the sea on the left!', 'In the tunnel, the fastest part of the lap!']],
      ['Nouvelle Chicane', 511.1, 53.9, ['Out of the tunnel, hard on the brakes for the chicane!', 'The Nouvelle Chicane! Over the kerbs!', 'Down to the harbour chicane!']],
      ['Quai des États-Unis', 101.7, 68.8, ['Fast left! Along the harbour!', 'Left at the end of the quay, yachts all around!', 'Through the fast left, right by the water!']],
      ['Piscine', 21.2, 199.4, ['Into the Swimming Pool section!', 'Round the swimming pool, past the yachts!', 'Flicking through the Piscine!']],
      ['Ovinek ob pristanišču', 41.2, 448.2, ['The harbour corner! Tight right!', 'Round the harbour corner, the lap is nearly done!', 'Slow in, fast out at the harbour corner!']],
      ['Zadnji ovinek', -64.8, 458.5, ['The last corner, and onto the start-finish straight!', 'Through the last corner, back onto the boulevard!', 'The last corner! Power down onto the straight!']],
    ],
    elev: [[0.0767,3],[0.1167,4.5],[0.1447,6],[0.2067,15],[0.2647,26],[0.3097,33],[0.3647,40],[0.3787,41],[0.4177,38],[0.4387,35],[0.4547,32],[0.4657,27.5],[0.4777,23.5],[0.4917,20],[0.5167,13],[0.5367,10.5],[0.5867,8],[0.6327,5],[0.7177,3],[0.8357,2],[0.8537,1.8],[0.9107,1.5],[0.9607,2],[0.9857,2.5]],
    tunnel: [0.5337, 0.6347],
    // the braking boards (Track.brakeBoards; the straights are short: 150, 100 and 50 m) before Sainte Dévote, the downhill right, the Nouvelle
    // Chicane and the harbour corner: their entries in metres after the start line
    brakeBoards: { d: [150, 100, 50], at: [215, 1196, 2126, 2937] },
  });
})();
