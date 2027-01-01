/* =========================================================================
   WORLD — the road's look (Realizem E0, the first piece: docs/realizem.md, »E0, prvi kos«; the user's choices of 8. 11. 2026: »črte na
   cesti po pravilih države«, the asphalt worn; of 25. 12. 2026: »še močneje: več razpok, zaplat in obrabe ter izrazitejše luže«,
   docs/realizem/cesta-povrsina.md). Three things, all in the shaders of meshes the builders make anyway: no draw call and no
   vertex more, a world's fingerprint (tests/golden/world.json) as it was.
   1. THE ASPHALT'S WEAR (roadMat): the road is no longer one even grey. Streaks along it (the paver's and the traffic's); by the edges
      dust and grit in a band that wanders (its colour the country's soil), on a circuit wider at the edge the cars keep away from, on an
      open road also down the middle between the two directions; stretches of newer and older asphalt, a whole width or one lane, with a
      straight joint across the road; broad faint blotches; an open road's lanes each with the oil's dark strip down the middle between the
      paler wheel tracks; where the cars brake drips of oil (a circuit: about the racing line; a road: in the lanes). The patches, sealed
      cracks and the rubber of World's roadWear stay as they are (the rubbered line is a theme of its own: docs/zgumirana-linija.md).
   2. THE PAINT'S WEAR (paintMat): the lines on the road are no longer even bands of one colour: the paint is thin in patches a metre or
      so long and chipped, the asphalt showing through, and a little dirty.
   - THE ASPHALT'S AGE (V.raz, the live tracks; obrabaTex, OBRABA): the net in the wheels' tracks, blocks, cracks along and across, sealed
     and open ones, patches with a sealed edge, the wheels' tracks worn smooth, the edge broken off and dirty, and the hollows the rain's
     water stands in (ceVoda: js/render-cesta.js lays it). How much of each: STANJE, by the kind of the road.
   3. THE GRAVEL (PROD, the live tracks): the wheels' tracks packed smooth, the loose stones between them and by the edges, the potholes,
      and where the water stands in the rain.
   The tracks named in PROGE take it with a row of their own; every other live track with the shared asphalt takes a row made from its own
   data (nastavitve; null in PROGE: the builder's road as it is). For the frozen tracks (test: true, pending: true, MIRUJE) outside the
   table finish() returns at once and the world is built as before.
   How the meshes are found (no builder is changed): the road proper is every mesh with the builder's own asphalt material (out.asphaltMat)
   whose UVs are the road's (u = (offset + half width) / 8, v = metres along / 8: every real track's builder lays them so); the lines are
   every mesh of plain vertex colours whose bright part lies on that road (within its width, at its height: measured against the road
   meshes themselves, so a banked bend's lines count too). Each takes a copy of its material with the wear in its shader; whatever else
   shares the material (pit lanes, run-offs, the green bands) keeps the builder's, and in a lines' mesh that holds more than paint
   (Chapman's gutters) only the bright paint wears.
   CRTE: the countries' road markings (the colour and the kind of the centre line and of the edge lines), for the builders:
   World.cesta.crte(T) reads the track's country from its name (»Kraj, Država«) and returns the paint and, for each sample, the centre
   line (none, a dash, solid). Livorno's builder draws its centre line by it.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || typeof THREE === 'undefined') return;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const TILE = 8;      // (the builders' road UVs: metres to a tile)
  const PRELAZ = 15;   // (the way from a clean edge to a broken one, m; js/world-prehod.js has the same)
  const NP1 = 2048;    // (the profile's texels along the lap; twice as many with an edge)
  const TUJ = 64;      // (how many tiles aside the strips that are not this road's go: tuji)
  const WMAX = 12, RLMAX = 12;   // (the profile's ranges: the half width, the racing line's offset; m)

  /* ---- the countries' road markings. bela / rumena: the paint (as the builders'); rob: the edge lines' colour; sred: the centre line's
     (between the two directions); crta: a broken centre line's dash and gap, m (the country's standard for a road outside towns, as far
     as its public rules say: checked again when a builder first draws by it; so far Italy's only); dvojna: where overtaking is forbidden
     the centre line is double (else one solid line). A circuit paints its own lines (white edge lines) and has no centre line. Only the
     countries of the real tracks on main: a new track's country gets its row with the track.
     The markings across the road (precne; a country's own sizes when a builder first draws by them, so far Italy's: the highway code's
     regulation, art. 144 and 145): prehod: a pedestrian crossing's stripes along the road [their width, the gap, their length on a town's
     streets, on a main road], m; stop: the stop line's width, m; prednost: the give-way line's triangles [base, height, gap], m; napis:
     the word painted before a stop line ('' none; by the general pattern, as no country's source is at hand: the user's decision of
     24. 11. 2026, #1025) ---- */
  const BELA = [0.95, 0.95, 0.92], RUMENA = [0.95, 0.74, 0.14];
  // the rows: js/data/drzave.js (DRZAVE[country].crte, each with its source in .vir), the one source for the countries' road look
  const CRTE = {}; for (const k of Object.keys(DRZAVE)) if (DRZAVE[k].crte) CRTE[k] = DRZAVE[k].crte;
  const PRIVZETO = { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false, prehod: [0.5, 0.5, 3, 4], stop: 0.4, prednost: [0.5, 0.6, 0.25], napis: 'STOP' };   // (the main road of a country not in the table, crte(): white, as most of the world; stranske() falls back to Italija's lines instead, mouths painted: pass barva: false where the country's rules were not found)
  const drzava = (T) => { const n = (T && T.def && T.def.name) || '', k = n.lastIndexOf(','); return k < 0 ? '' : n.slice(k + 1).trim(); };
  // the countries of the tracks that keep left (a track's def.leftHand says so too): the entering lane of a side road is its left half
  const LEVO = new Set(Object.keys(DRZAVE).filter(k => DRZAVE[k].promet === 'L'));   // (left-hand traffic: DRZAVE[country].promet)
  // the letters of a word on a road (the general pattern: block letters in a box 1 wide and 1 long, y toward the junction, x from the
  // reader's left; a stroke along the road 0.25 wide, one across 0.2 long): rectangles [x0, y0, x1, y1], a slanted stroke by its corners
  const CRKE = (() => {
    const v = 0.25, L = [0, 0, v, 1], D = [1 - v, 0, 1, 1], Z = [0, 0.8, 1, 1], SP = [0, 0, 1, 0.2], ZL = [v, 0.8, 1, 1], SR = [v, 0.4, 1, 0.6];
    return { S: [Z, [0, 0.4, 1, 0.6], SP, [0, 0.6, v, 0.8], [1 - v, 0.2, 1, 0.4]], T: [Z, [0.375, 0, 0.625, 0.8]], O: [L, D, [v, 0.8, 1 - v, 1], [v, 0, 1 - v, 0.2]],
      P: [L, ZL, SR, [1 - v, 0.6, 1, 0.8]], R: [L, ZL, SR, [1 - v, 0.6, 1, 0.8], [[0.4, 0.4], [0.68, 0.4], [1, 0], [0.72, 0]]],
      A: [[0, 0, v, 0.8], [1 - v, 0, 1, 0.8], Z, [v, 0.35, 1 - v, 0.55]], E: [L, ZL, [v, 0.4, 0.85, 0.6], [v, 0, 1, 0.2]] };
  })();
  // the markings of the track's country and where its centre line runs: at[i] 0 none, 1 a dash, 2 solid (no overtaking: within `pred` m
  // before a bend tighter than `r` m and through it, both ways, as the lines are for the traffic of both directions). o.sred false: the
  // track has no centre line (a circuit); o.polna: double solid (no overtaking) along the whole road, where the road is so marked
  function crte(T, o) {
    o = o || {};
    const C = Object.assign({}, PRIVZETO, CRTE[drzava(T)]), N = T.N, ds = T.ds, at = new Uint8Array(N);
    C.barvaRob = (C.rob === 'rumena' ? RUMENA : BELA).slice(); C.barvaSred = (C.sred === 'rumena' ? RUMENA : BELA).slice(); C.drzava = drzava(T);
    if (o.sred !== false) {
      const r = o.r || 160, pred = o.pred || 50, n = Math.max(1, Math.round(pred / ds)), solid = new Uint8Array(N);
      const pn = Math.max(2, Math.round((C.crta[0] + C.crta[1]) / ds)), dn = Math.max(1, Math.round(C.crta[0] / ds));   // (in whole samples: a dash runs over dn + 1 of every pn rows)
      for (let i = 0; i < N; i++) if (Math.abs(T.k[i]) > 1 / r) for (let k = -n; k <= n; k++) { const j = T.open ? clamp(i + k, 0, N - 1) : ((i + k) % N + N) % N; solid[j] = 1; }
      for (let i = 0; i < N; i++) at[i] = o.polna || solid[i] ? 2 : (i % pn) <= dn ? 1 : 0;
    }
    C.at = at; return C;
  }
  /* ---- the markings across the road by the country's rules (C: crte's), for the builders' lines' meshes. items: [s (the track's own
     metres), kind: 0 a pedestrian crossing (the third: 1 on a main road, its stripes longer), 1 a stop line, 2 a give-way line (the third:
     the lane, 1 the lap's own, -1 the oncoming one)]. o.rob: the inner side of the builder's edge lines (m in from the road's edge),
     o.sred: half its centre line's width. Returns kosi: the pieces on the road [s0, s1, offset0, offset1, 0] a rectangle (s0 < s1),
     [s0, s1, offset0, offset1, 1] a triangle (its base at s0, its point at s1: towards the driver who gives way); brez: [from, to]
     along the road where the centre line is left out (through a crossing).
     A crossing: stripes along the road from edge line to edge line, set about the road's middle. A stop line: across one lane, from
     the centre line to the edge line, its far side at s. A give-way line: a row of triangles across the lane ---- */
  function precne(T, C, items, o) {
    o = o || {}; const rob = o.rob == null ? 0.45 : o.rob, sred = o.sred == null ? 0.08 : o.sred, len = T.len, kosi = [], brez = [];
    for (const [s, kind, x] of items || []) {
      const w = T.wAt(T.idx(((s % len) + len) % len));
      if (kind === 0) {
        const a = C.prehod[0], b = C.prehod[1], L = C.prehod[x ? 3 : 2], half = w - rob - 0.17, n = Math.max(1, Math.floor((2 * half + b) / (a + b)));
        for (let k = 0; k < n; k++) { const oc = (k - (n - 1) / 2) * (a + b); kosi.push([s - L / 2, s + L / 2, oc - a / 2, oc + a / 2, 0]); }
        brez.push([s - L / 2 - 0.5, s + L / 2 + 0.5]);
      } else if (kind === 1 || kind === 2) {
        const sd = x < 0 ? -1 : 1, lo = sd > 0 ? sred + 0.07 : -(w - rob), hi = sd > 0 ? w - rob : -(sred + 0.07);
        if (kind === 1) kosi.push(sd > 0 ? [s - C.stop, s, lo, hi, 0] : [s, s + C.stop, lo, hi, 0]);
        else { const b = C.prednost[0], h = C.prednost[1], g = C.prednost[2], n = Math.max(1, Math.floor((hi - lo + g) / (b + g))), m0 = (lo + hi) / 2 - (n * (b + g) - g) / 2;
          for (let k = 0; k < n; k++) kosi.push([s, s - sd * h, m0 + k * (b + g), m0 + k * (b + g) + b, 1]); }
      }
    }
    return { kosi, brez };
  }

  /* ---- the tracks that take the look. vrsta: 'dirka' a circuit (the stains about the racing line, the dust wider at the edge the cars
     keep away from), 'cesta' an open road of two directions (in each lane the oil's dark strip between the paler wheel tracks, the stains
     in the lanes, dust down the middle too). prah: the dust's colour (the country's soil, dry), kPrah how much of it, sPrah the band's
     width (m; it wanders from under half of it to one and a half). kProge: the streaks along the road (the paver's and the traffic's).
     kMadez: the stains where the cars brake. kOdsek: how far the stretches of newer and older asphalt differ, odsek: their lengths (m,
     from-to). kLise: the broad blotches. kOlje: the lanes' oil strip, kKol: their wheel tracks. barva: how worn the paint is (0-1).
     rob (the second piece, docs/realizem.md »E0, drugi kos«): an open road's asphalt ends in a broken edge, the shoulder's gravel lying
     in its bites: how far in from the road mesh's edge the asphalt is nibbled away all along (m: the room outside the builder's edge
     line; 0 or none: the edge as the builder's, a circuit's kerbs and run-offs). robV: how far in the few deep breaks reach (m: through
     the edge line, which breaks off with the asphalt), kRobV: how many of them (0 none - 1; a well kept road few). bankina: the gravel's
     tint where the builder lays no shoulder of its own beside the road (Livorno: the verge's dry soil); where it does, the tint is read
     from that shoulder, sample by sample ---- */
  const DIRKA = { vrsta: 'dirka', kPrah: 0.5, sPrah: 0.75, kProge: 0.07, kMadez: 0.3, kOdsek: 0.05, odsek: [140, 520], kLise: 0.08, kOlje: 0, kKol: 0, barva: 0.5, kRaz: 0.22 };
  const CESTA = { vrsta: 'cesta', kPrah: 0.55, sPrah: 1.0, kProge: 0.08, kMadez: 0.2, kOdsek: 0.07, odsek: [80, 360], kLise: 0.09, kOlje: 0.13, kKol: 0.08, barva: 0.6, rob: 0.27, robV: 0.62, kRobV: 0.6, kRaz: 0.6 };
  const P = (base, o) => Object.assign({}, base, o);
  const PROGE = {
    spa:       P(DIRKA, { prah: [0.56, 0.55, 0.47], kOdsek: 0.035, odsek: [220, 700], barva: 0.45 }),   // (the builder's own stretches show already)
    nring:     P(DIRKA, { prah: [0.55, 0.54, 0.45], kPrah: 0.55, sPrah: 0.85, kOdsek: 0.08, odsek: [60, 260], barva: 0.6 }),   // (an old road through the woods: much patched)
    rbring:    P(DIRKA, { prah: [0.57, 0.56, 0.48], kPrah: 0.45, sPrah: 0.7, kOdsek: 0.035, odsek: [240, 700], barva: 0.42 }),
    sakhir:    P(DIRKA, { prah: [0.72, 0.64, 0.50], kPrah: 0.8, sPrah: 1.25, kProge: 0.08, kOdsek: 0.045, odsek: [200, 640], kLise: 0.1, barva: 0.5 }),   // (the desert's sand blown over the edges)
    bathurst:  P(DIRKA, { prah: [0.62, 0.54, 0.42], kPrah: 0.55, sPrah: 0.9, kOdsek: 0.06, barva: 0.55 }),   // (a public road the rest of the year; the hill's ochre soil)
    montreal:  P(DIRKA, { prah: [0.57, 0.56, 0.50], sPrah: 0.75, kOdsek: 0.075, odsek: [70, 300], barva: 0.55 }),   // (a park's road the rest of the year, the winters' frost)
    livorno:   P(CESTA, { prah: [0.62, 0.57, 0.47], sPrah: 0.95, kOdsek: 0, kOlje: 0.11, barva: 0.65, rob: 0.19, robV: 0.52, kRobV: 0.7, bankina: [1.03, 1.07, 1.05] }),   // (the builder's own stretches; no shoulder: the verge's dry soil to the asphalt)
    tianmen:   P(CESTA, { prah: [0.50, 0.50, 0.41], rob: 0.22, robV: 0.55, kRobV: 0.3, kRaz: 0.2 }),   // (a show road, well kept)
    rastro:    P(CESTA, { prah: [0.58, 0.46, 0.36], barva: 0.6 }),   // (the serra's red soil)
    chapman:   P(CESTA, { prah: [0.66, 0.60, 0.49], sPrah: 0.95, kOdsek: 0.055, barva: 0.5, kRobV: 0.3 }),   // (sand off the sandstone cliffs)
    canaries:  P(CESTA, { prah: [0.56, 0.44, 0.34], kPrah: 0.55, kOdsek: 0.07, odsek: [50, 240], barva: 0.6, kRobV: 0.75 }),   // (the island's red earth washed onto the road by the rains, many patches, the edges broken)
    balea:     P(CESTA, { prah: [0.58, 0.57, 0.52], kPrah: 0.6, sPrah: 1.05, kOdsek: 0.08, odsek: [60, 280], barva: 0.7, kRobV: 0.85 }),   // (grit after every winter, the frost's patches)
    savusavu:  P(CESTA, { prah: [0.56, 0.48, 0.38], kPrah: 0.45, sPrah: 0.95, kOdsek: 0.07, odsek: [50, 240], barva: 0.68, kRobV: 0.75 }),   // (the island's red-brown volcanic soil washed onto the edges by the rains; patched tarmac)
    kanaba:    P(CESTA, { prah: [0.6, 0.42, 0.32], kPrah: 0.8, sPrah: 1.1, kOdsek: 0.07, odsek: [60, 300], barva: 0.65, kRobV: 0.85 }),   // (the red soil of the terraces washed onto the road, the lorries' patches)
    sogeri:    P(CESTA, { prah: [0.6, 0.48, 0.36], kPrah: 0.7, sPrah: 1.05, kOdsek: 0.08, odsek: [60, 280], barva: 0.68, robV: 0 }),   // (red earth and grit off the gorge's walls, the patched tarmac and nibbled edges; no deep breaks: on the 11 m road they would cut the white edge line)
    koror:     P(CESTA, { prah: [0.56, 0.54, 0.48], kPrah: 0.45, sPrah: 1.0, kOdsek: 0.1, odsek: [50, 240], barva: 0.75, kRobV: 0.8 }),   // (the sun and the salt on the causeways: patched, faded asphalt)
    vaoala:    P(CESTA, { prah: [0.54, 0.44, 0.34], kPrah: 0.6, sPrah: 1.0, kOdsek: 0.08, odsek: [50, 240], barva: 0.7, kRobV: 0.85 }),   // (the ridge's rains wash the red-brown soil onto the edges; the steep tarmac patched)
    caracoles: P(CESTA, { prah: [0.67, 0.60, 0.49], kPrah: 0.62, sPrah: 1.1, kRobV: 0.8 }),   // (the dry Andes: dust everywhere; the lorries' road over the pass, its edges broken)
    mapileng:  P(CESTA, { samo: 1, prah: [0.58, 0.55, 0.48], kPrah: 0.45, kProge: 0.04, kMadez: 0.1, kOdsek: 0.04, kLise: 0.04, kOlje: 0.06, kKol: 0.1, rob: 0.2, robV: 0, kRobV: 0 }),   // (OSM: smoothness good: an even mountain road, few stains and patches; STANJE 0.7)
    pikes:     P(CESTA, { prah: [0.62, 0.53, 0.45], kPrah: 0.5, kOdsek: 0.05, kOlje: 0.08, kKol: 0, barva: 0, rob: 0.25, robV: 0.6, kRobV: 0.4, kRaz: 0.3 }),   // (the builder's own wheel tracks, patches and faded paint, all in the road's mesh; the granite's pink grit)
  };

  /* ---- every other live track with the shared asphalt: a row made from its own data (docs/realizem/cesta-povrsina.md). An open road's
     edge is nibbled only where the builder laid a gravel shoulder and only outside the edge line (rob: at most the room there is), never
     deeper: its lines stay whole and its meshes the builder's own. null in PROGE: a track that keeps its builder's road. The frozen
     tracks stay as they were: `test` and `pending`, and MIRUJE (their files carry no flag) ---- */
  const MIRUJE = { london: 1, koli: 1 }, NEVT = [0.58, 0.55, 0.48], GRUSC = [0.56, 0.5, 0.42], ZEMLJA = [0.72, 0.6, 0.47];   // (NEVT dry dust with no soil's colour; GRUSC the shared gravel picture's mean, 0.60, 0.50, 0.39, by its tone in js/render-cesta.js)
  // (the lowest tier, NIZKA, keeps the road of before the second round, its rim and its land: a phone has no time for them)
  const nizka = () => !!(World.api && World.api.LOD && World.api.LOD.tier === 0), mirujoca = (def) => !!(def.test || def.pending || MIRUJE[def.id]), staro = (def) => mirujoca(def) || nizka();
  /* STANJE: how worn each live track's road is (the second round, 26. 12. 2026): 0 new or concrete, 0.3 a permanent circuit resurfaced now
     and then, 0.6 an old circuit or a well kept road, 0.8-1 an old mountain road, 1.2 the most broken. The table of docs/cesta-razpoke-barva.md
     (the roads' kinds and ages by general knowledge: a guess, »domneva«); a track not listed: its own def.roadWear, else 0.8 open, 0.35 a
     circuit. By it: how many cracks are open, how much is patched, how deep the wheels' tracks and the dust are, how far the edge is broken */
  const STANJE = { aguascalientes: 0.3, batangas: 0.8, bathurst: 0.6, bikernieki: 0.6, buriram: 0.2, envalira: 0, hakone: 0.6, hiva: 0.8, kagerod: 0.35, kildare: 0.9, livorno: 0.5, lombok: 0.8, lusail: 0.15, montreal: 0.7,
    nring: 0.8, pembrey: 0.5, quezaltepeque: 1, rbring: 0.25, riohondo: 0.35, sakhir: 0.2, sepang: 0.3, silkeborg: 0.35, sosnova: 0.65, spa: 0.45, tuzla: 0.9, zandvoort: 0.3,
    balea: 1.05, canaries: 1, caracoles: 0.9, chamarel: 1.15, chapman: 0.6, cusco: 1, eljem: 0.85, ella: 1, ghoufi: 0.85, gudauri: 1.1, isalo: 0.85, isuna: 0.9, izoard: 0.95, kanaba: 0.8, koror: 1.1, kotor: 1, krasnahorka: 0.9,
    llogara: 1.05, luanda: 1.1, mapileng: 0.7, medeu: 0.9, mombasa: 1, pikes: 0.6, portobelo: 1, portomoniz: 0.8, rastro: 0, sacalobra: 0.8, santoantao: 0.85, savusavu: 1.15, seoul: 0.5, sipka: 0.95, tapini: 1.05, tatev: 1.1, tianmen: 0.3, trebevic: 1.2, ujarras: 1, vaoala: 1.2 };
  const stanje = (def, open) => (def.id in STANJE ? STANJE[def.id] : def.roadWear != null ? clamp(def.roadWear, 0, 1.2) : open ? 0.8 : 0.35);
  const poStanju = (c, st) => P(c, c.vrsta === 'dirka' ? { kRaz: st, barva: c.barva * (0.9 + 0.4 * st), kPrah: c.kPrah * (0.9 + 0.3 * st), kLise: c.kLise * (1 + 0.5 * st), kOdsek: c.kOdsek * (1 + 0.6 * st) }
    : { kRaz: st, barva: c.barva * (0.85 + 0.5 * st), kPrah: Math.min(0.85, c.kPrah * (0.9 + 0.35 * st)), kLise: c.kLise * (1 + 0.4 * st), kOdsek: c.kOdsek * (1 + 0.5 * st), kKol: c.kKol ? 0.12 + 0.14 * st : 0, rob: c.rob * (0.85 + 0.45 * st), robV: c.robV ? c.robV * (0.9 + 0.2 * st) : 0, kRobV: Math.min(1, c.kRobV * (0.8 + 0.45 * st)), ...(c.samo && st >= 0.85 ? { lomi: 1, rob: 0.2 + 0.1 * st, robV: 0.55, kRobV: 0.55 + 0.25 * st } : {}) });
  const nastavitve = (def, open) => (def.id in PROGE ? PROGE[def.id] : staro(def) || def.roadSurface === 'makadam' ? null
    : open ? P(CESTA, { samo: 1, prah: NEVT, kOlje: 0.12, kKol: 0.1, rob: 0.2, robV: 0, kRobV: 0 }) : P(DIRKA, { samo: 1, prah: [0.56, 0.54, 0.47], kPrah: 0.42 }));

  /* ---- the noise both shaders read: one 128 x 128 RGBA tile (it wraps both ways, with mipmaps), made once, seeded (the same on every
     device). R: broad blotches; G: a finer grain; B: blobs (thresholded in the shader: stains, the paint's worn patches); A: streaks, long
     along v and fine across u (the dust's band, the oil line) ---- */
  let NOISE = null;
  const mip = (t) => { const f = World.api && World.api.LOD && World.api.LOD.tier === 1 ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter; if (t.minFilter !== f) { t.minFilter = f; t.needsUpdate = true; } return t; };   // (SREDNJA: the nearest level alone, half the reads)
  function noiseTex() {
    if (NOISE) return mip(NOISE);
    const S = 128, D = new Uint8Array(S * S * 4), R = Core.rng(60611), F = new Float32Array(S * S), X0 = new Uint16Array(S), X1 = new Uint16Array(S), XU = new Float32Array(S);
    const OCT = [[[4, 4, 0.55], [9, 9, 0.3], [20, 20, 0.15]], [[16, 16, 0.45], [37, 37, 0.33], [80, 80, 0.22]], [[6, 6, 0.55], [17, 17, 0.3], [41, 41, 0.15]], [[32, 3, 0.5], [64, 5, 0.3], [13, 2, 0.2]]];   // (per channel: value noise of px x py cells to the tile, its weight)
    for (let c = 0; c < 4; c++) {
      F.fill(0);
      for (const [px, py, wt] of OCT[c]) {
        const g = new Float32Array(px * py); for (let k = 0; k < g.length; k++) g[k] = R() * wt;
        for (let x = 0; x < S; x++) { const fx = x / S * px, x0 = Math.floor(fx), u = fx - x0; X0[x] = x0 % px; X1[x] = (x0 + 1) % px; XU[x] = u * u * (3 - 2 * u); }
        for (let y = 0; y < S; y++) {
          const fy = y / S * py, y0 = Math.floor(fy), v = fy - y0, vv = v * v * (3 - 2 * v), r0 = (y0 % py) * px, r1 = ((y0 + 1) % py) * px, o = y * S;
          for (let x = 0; x < S; x++) { const uu = XU[x], a = g[r0 + X0[x]], b = g[r1 + X0[x]], top = a + (g[r0 + X1[x]] - a) * uu; F[o + x] += top + (b + (g[r1 + X1[x]] - b) * uu - top) * vv; }
        }
      }
      let lo = 1e9, hi = -1e9; for (let k = 0; k < S * S; k++) { const a = F[k]; if (a < lo) lo = a; if (a > hi) hi = a; }
      const q = 255 / (hi - lo); for (let k = 0; k < S * S; k++) D[k * 4 + c] = Math.round((F[k] - lo) * q);   // (each channel over its whole range)
    }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return (NOISE = mip(t));
  }

  /* ---- the wear's atlas (the live tracks, V.raz; second round, 26. 12. 2026): one RGBA picture, made once per detail level, seeded.
     A tile is 25.6 m of road along (x) and its whole width across (y; 6.4 m), two different tiles one above the other; the shader lays
     them one after the other by the road's own metres and turns each over along, across or both (8 looks, no two neighbours alike by a
     rule). Nothing but a crack or a trench straight across comes within 0.3 m of a tile's ends, so the join is plain asphalt. It holds
     distances, not colours: an edge stays as sharp as the screen's pixels up close and melts into its share of the pixel far off.
       R  the nearest crack: its rank (which ones come first as a road ages) + 3 x the distance to it, 0-0.5 m: along the wheels' tracks,
          the middle joint and the edge, straight across, and the net tired asphalt breaks into (cells of 0.12-0.3 m)
       G  the nearest patch or sealed crack: 0.5 + the depth inside its edge / 0.5 m (a seal's band is 0.1 m wide, so never above 0.6)
       B  whose edge that is: one value per patch (all round it, halfway to the next one)
       A  how low the surface lies: sunk patches and shallow dips under the wheels (where the rain's water stays) ---- */
  const OB_L = 25.6, OB_W = 6.4; let OBR = null;
  function obrabaTex() {
    if (OBR) return mip(OBR);
    const q = 0.025, X = Math.round(OB_L / q), Y = Math.round(OB_W / q), D = new Uint8Array(X * Y * 8);
    for (let v = 0; v < 2; v++) {
      const R = Core.rng(25226 + 13 * v), u = (a, b) => a + (b - a) * R(), C = new Float32Array(X * Y).fill(0.5), A = new Float32Array(X * Y), F = [];
      // a crack's point: rank r0 (m), the ground round it within 0.17 m
      const pika = (x, y, r0) => { const rr = (0.5 - r0) / 3, x0 = Math.max(0, Math.ceil((x - rr) / q - 0.5)), x1 = Math.min(X - 1, Math.floor((x + rr) / q - 0.5)), y0 = Math.max(0, Math.ceil((y - rr) / q - 0.5)), y1 = Math.min(Y - 1, Math.floor((y + rr) / q - 0.5));
        for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) { const dx = (a + 0.5) * q - x, dy = (b + 0.5) * q - y, d = r0 + 3 * Math.sqrt(dx * dx + dy * dy), k = b * X + a; if (d < C[k]) C[k] = d; } };
      // a walk from (x, y) on the course h for len metres: wild = how much it wanders; every 5 cm a point
      const hod = (x, y, h, len, wild, f) => { let a = h; const n = Math.round(len / 0.05); for (let k = 0; k <= n; k++) { f(x, y, k / n, a); a += (R() - 0.5) * wild + (h - a) * 0.14; x += 0.05 * Math.cos(a); y += 0.05 * Math.sin(a); if (x < 0.3 || x > OB_L - 0.3 || y < -0.1 || y > OB_W + 0.1) break; } };
      const crta = (x, y, h, len, rang, veje) => { const w = u(0, 6); hod(x, y, h, len, 0.75, (px, py, t, a) => {
        pika(px, py, Math.max(0.004, rang + 0.014 * Math.sin(t * len * 1.9 + w) + 0.07 * Math.pow(Math.abs(2 * t - 1), 6)));
        if (R() < veje * 0.05) hod(px, py, a + (R() < 0.5 ? -1 : 1) * u(0.5, 1.3), u(0.25, 1.1), 0.9, (qx, qy, s) => pika(qx, qy, rang + 0.022 + 0.06 * s)); }); };
      // the net: the borders between scattered points (their true distance), fading out towards the rim of its rectangle
      const mreza = (x0, y0, lx, ly, c, rang) => {
        const nx = Math.ceil(lx / c) + 2, ny = Math.ceil(ly / c) + 2, P = []; for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) P.push(x0 + (a - 0.5 + u(-0.62, 0.62)) * c, y0 + (b - 0.5 + u(-0.62, 0.62)) * c);
        const w1 = u(0, 6), w2 = u(0, 6);
        for (let b = Math.max(0, Math.floor(y0 / q)); b < Math.min(Y, (y0 + ly) / q); b++) for (let a = Math.floor(x0 / q); a < Math.min(X, (x0 + lx) / q); a++) {
          const x = (a + 0.5) * q, y = (b + 0.5) * q, ca = Math.floor((x - x0) / c + 0.5), cb = Math.floor((y - y0) / c + 0.5); let d1 = 1e9, i1 = -1, m = 1e9;
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = cb + j, e = ca + i; if (n < 0 || e < 0 || n >= ny || e >= nx) continue; const k = (n * nx + e) * 2, d = Math.hypot(x - P[k], y - P[k + 1]); if (d < d1) { d1 = d; i1 = k; } }
          for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const n = cb + j, e = ca + i; if (n < 0 || e < 0 || n >= ny || e >= nx) continue; const k = (n * nx + e) * 2; if (k === i1) continue;
            const ex = P[k] - P[i1], ey = P[k + 1] - P[i1 + 1], l = Math.hypot(ex, ey) || 1, d = ((P[i1] + P[k]) / 2 - x) * ex / l + ((P[i1 + 1] + P[k + 1]) / 2 - y) * ey / l + 0.022 * ((i1 * k * 7 + (i1 + k) * 13) % 101) / 101; if (d < m) m = d; }
          const r = Math.min(Math.min(x - x0, x0 + lx - x) / 0.7, Math.min(y - y0, y0 + ly - y) / 0.26) + 0.34 * Math.sin(x * 3.1 + y * 1.7 + w1) + 0.24 * Math.sin(x * 8.3 - y * 5 + w2) - 0.1, d = rang + 0.13 * Math.pow(clamp(1 - r, 0, 1), 1.5) + 3 * Math.max(0, m), k = b * X + a;
          if (d < C[k]) C[k] = d; } };
      /* the marks of repairs: f(x, y) = metres inside the edge */
      const zaplata = (x, y, lx, ly, seda) => { const a = u(-0.02, 0.02), c = Math.cos(a), s = Math.sin(a), w1 = u(0, 6);
        F.push({ seda, d: (px, py) => { const dx = px - x, dy = py - y, p = Math.abs(dx * c + dy * s) - lx / 2, r = Math.abs(dy * c - dx * s) - ly / 2 + 0.012 * Math.sin(px * 7 + w1); return -(Math.max(p, r) > 0 ? Math.hypot(Math.max(p, 0), Math.max(r, 0)) : Math.max(p, r)); } }); };
      const krpa = (x, y, r, dolg) => { const a1 = u(0, 6), a2 = u(0, 6), a3 = u(0, 6);
        F.push({ seda: 0.5, d: (px, py) => { const dx = (px - x) / dolg, dy = py - y, t = Math.atan2(dy, dx); return r * (1 + 0.16 * Math.sin(2 * t + a1) + 0.12 * Math.sin(3 * t + a2) + 0.07 * Math.sin(5 * t + a3)) - Math.hypot(dx, dy); } }); };
      const zalivka = (x, y, h, len, wild) => { const P = []; hod(x, y, h, len, wild, (px, py) => P.push(px, py)); F.push({ seda: 0, P }); };
      const K = [0.8, 2.4, 4.0, 5.6];   // (the wheels' tracks across the tile: two lanes)
      if (v === 0) {   // cracked along and in nets, one long patch in a lane, a trench across
        crta(0.6, K[3] + 0.1, 0, 9.5, 0.012, 0.5); crta(9, K[0] - 0.12, 0, 7, 0.035, 0.6); crta(13.5, K[2] + 0.15, 0, 6, 0.05, 0.4); crta(1.2, 3.22, 0, 11, 0.022, 0.15); crta(15, 3.18, 0, 9.5, 0.045, 0.15);
        crta(3, 6.05, 0.05, 3.4, 0.03, 0.8); crta(19, 0.4, -0.04, 4.5, 0.02, 0.8);
        crta(4.6, 0, Math.PI / 2, 6.6, 0.028, 0.5); crta(12.4, 6.4, -Math.PI / 2, 3.6, 0.04, 0.5); crta(17.4, 0, Math.PI / 2 + 0.08, 6.6, 0.055, 0.4); crta(23.2, 6.4, -Math.PI / 2, 3.4, 0.015, 0.7);
        mreza(5.6, K[3] - 0.55, 4.6, 1.05, 0.19, 0.022); mreza(18.6, K[2] - 0.45, 3.2, 0.95, 0.16, 0.05); mreza(1.2, 0.05, 3.0, 0.8, 0.22, 0.04); mreza(12.0, K[0] - 0.5, 7.2, 1.05, 0.2, 0.032); mreza(20.2, K[1] - 0.45, 4.4, 0.95, 0.17, 0.045); mreza(0.6, K[1] - 0.5, 4.6, 0.95, 0.21, 0.056);
        for (const [x, y, h, l, g] of [[2.4, 3.2, 1.5, 3.2, 0.05], [7.4, 3.2, -1.6, 3.2, 0.06], [9.8, 0.1, 1.5, 3.2, 0.066], [14.4, 3.2, 1.62, 3.2, 0.058], [19.6, 3.2, -1.5, 3.2, 0.064], [21.4, 3.2, 1.55, 3.2, 0.048], [6, 2.1, 0.1, 5.5, 0.062], [16.5, 5.0, -0.08, 6.5, 0.066]]) crta(x, y, h, l, g, 0.3);
        zaplata(15.6, 1.75, 6.4, 2.5, 0.8); zaplata(10.9, 3.2, 0.75, 6.9, 1); zaplata(21.6, 5.0, 2.2, 1.35, 0.5); krpa(3.2, 4.1, 0.42, 1.5); krpa(7.6, 1.0, 0.34, 1.2); krpa(19.9, 2.6, 0.5, 1.3);
        zalivka(0.8, 2.6, 0, 7.5, 0.4); zalivka(12.6, 4.6, 0.02, 9, 0.4); zalivka(6.4, -0.05, Math.PI / 2, 3.3, 0.45); zalivka(24.2, 6.45, -Math.PI / 2, 6.6, 0.4); zalivka(9.2, 3.1, 0.03, 10.5, 0.3); zalivka(18.3, 3.15, -Math.PI / 2, 3.3, 0.5); zalivka(2.6, 5.4, 0.04, 5.2, 0.5);
      } else {   // cracked across, repaired in small pieces
        crta(0.8, K[1] - 0.1, 0, 6, 0.04, 0.5); crta(12, K[1] + 0.12, 0, 10.5, 0.014, 0.5); crta(5, K[3] - 0.15, 0, 8, 0.03, 0.5); crta(7, 3.2, 0, 13, 0.03, 0.12); crta(16.5, 5.95, 0.06, 4.8, 0.02, 0.8); crta(7.4, 0.38, -0.05, 3.6, 0.035, 0.8);
        crta(2.2, 6.4, -Math.PI / 2, 6.6, 0.02, 0.5); crta(8.4, 0, Math.PI / 2 - 0.06, 6.6, 0.045, 0.6); crta(14.6, 6.4, -Math.PI / 2 + 0.05, 6.6, 0.012, 0.6); crta(20.4, 0, Math.PI / 2, 3.3, 0.05, 0.6); crta(23.9, 6.4, -Math.PI / 2, 6.6, 0.034, 0.4);
        mreza(13, K[1] - 0.5, 5.2, 1.0, 0.17, 0.03); mreza(20.6, 5.55, 3.6, 0.82, 0.21, 0.02); mreza(3.2, K[2] - 0.4, 2.6, 0.8, 0.15, 0.055); mreza(6.3, K[0] - 0.5, 6.4, 1.05, 0.19, 0.036); mreza(15.4, K[3] - 0.55, 4.6, 1.0, 0.2, 0.026); mreza(9.2, K[2] - 0.5, 4.8, 1.0, 0.18, 0.05);
        for (const [x, y, h, l, g] of [[4.6, 3.2, -1.55, 3.2, 0.052], [6.6, 3.2, 1.6, 3.2, 0.064], [10.8, 3.2, 1.5, 3.2, 0.058], [12.6, 0.1, 1.55, 3.1, 0.06], [17.6, 3.2, -1.6, 3.2, 0.048], [22.2, 3.2, 1.55, 3.2, 0.064], [1, 5.0, 0.05, 6, 0.06], [17, 2.0, 0.06, 6.5, 0.066]]) crta(x, y, h, l, g, 0.3);
        zaplata(5.6, 5.0, 3.6, 2.45, 0.7); zaplata(11.3, 1.0, 1.7, 1.5, 0.6); zaplata(18.8, 4.35, 1.3, 1.5, 0.9); zaplata(22.6, 1.6, 2.7, 2.6, 0.8); krpa(9.5, 4.0, 0.46, 1.4); krpa(1.5, 1.2, 0.38, 1.5); krpa(16.2, 5.6, 0.36, 1.1); krpa(15.3, 0.85, 0.55, 1.5);
        zalivka(10.2, 4.4, 0, 7, 0.4); zalivka(3, 2.9, 0, 4.6, 0.45); zalivka(13.3, -0.05, Math.PI / 2, 6.6, 0.4); zalivka(20.0, 6.45, -Math.PI / 2, 3.2, 0.45); zalivka(14.2, 3.25, -0.02, 10.2, 0.3); zalivka(7.8, 6.45, -Math.PI / 2, 3.1, 0.5); zalivka(17.2, 1.1, 0.03, 4.6, 0.5);
      }
      // where the rain stands: shallow dips under the wheels and by the edge, each of four bowls run together, so that no puddle is an oval or a repair's rectangle
      const H = new Float32Array(X * Y);
      for (let k = 0; k < 9; k++) {
        const cx = 2 + k * 2.6 + u(-0.7, 0.7), cy = k % 3 === 2 ? (R() < 0.5 ? 0.35 : OB_W - 0.35) : K[Math.floor(R() * 4)] + u(-0.15, 0.15), L = u(1.1, 3), W = u(0.5, 0.95), g = u(0.5, 0.85);
        for (let m = 0; m < 4; m++) { const rx = L * u(0.35, 0.7), ry = W * u(0.5, 0.95), x0 = cx + (m - 1.5) * L * 0.42 + u(-0.2, 0.2), y0 = cy + u(-0.4, 0.4) * W;
          for (let b = Math.max(0, Math.ceil((y0 - ry) / q - 0.5)); b < Y && (b + 0.5) * q < y0 + ry; b++) for (let a = Math.ceil((x0 - rx) / q - 0.5); (a + 0.5) * q < x0 + rx; a++) {
            const dx = ((a + 0.5) * q - x0) / rx, dy = ((b + 0.5) * q - y0) / ry, d = 1 - dx * dx - dy * dy; if (d > 0) { const i = b * X + ((a % X) + X) % X; H[i] = 1 - (1 - H[i]) * (1 - g * d); } } }
      }
      // whose ground: the nearest repair (every 0.1 m; a seal by every fourth of its points), and the depth inside it (every texel near it)
      const nf = F.length, zone = (px, py) => { let b = 0, bd = -1e9; for (let f = 0; f < nf; f++) { const e = F[f]; let d; if (e.P) { d = 1e9; for (let k = 0; k < e.P.length; k += 8) d = Math.min(d, Math.hypot(e.P[k] - px, e.P[k + 1] - py)); d = 0.05 - d; } else d = e.d(px, py); if (d > bd) { bd = d; b = f; } } return b; };
      const G = new Float32Array(X * Y).fill(-0.25), Zq = Math.round(0.1 / q), ZX = X / Zq, ZY = Y / Zq, Z = new Uint8Array(ZX * ZY);
      for (let b = 0; b < ZY; b++) for (let a = 0; a < ZX; a++) Z[b * ZX + a] = zone((a + 0.5) * 0.1, (b + 0.5) * 0.1);
      for (const e of F) if (e.P) { const r = Math.ceil(0.3 / q); for (let k = 0; k < e.P.length; k += 2) { const ca = Math.floor(e.P[k] / q), cb = Math.floor(e.P[k + 1] / q);
        for (let b = Math.max(0, cb - r); b <= Math.min(Y - 1, cb + r); b++) for (let a = Math.max(0, ca - r); a <= Math.min(X - 1, ca + r); a++) { const d = 0.05 - Math.hypot((a + 0.5) * q - e.P[k], (b + 0.5) * q - e.P[k + 1]), i = b * X + a; if (d > G[i]) G[i] = d; } } }
      for (let b = 0; b < Y; b++) for (let a = 0; a < X; a++) { const i = b * X + a, f = F[Z[Math.floor(b / Zq) * ZX + Math.floor(a / Zq)]], x = (a + 0.5) * q, y = (b + 0.5) * q; let h = H[i] * sstep(0, 0.4, y) * sstep(0, 0.4, Y * q - y);
        if (!f.P) { const d = f.d(x, y); if (d > G[i]) G[i] = d; h = 1 - (1 - h) * (1 - 0.2 * f.seda * sstep(0.1, 0.9, d)); }
        A[i] = h;
        const o = ((v * Y + b) * X + a) * 4; D[o] = Math.round(clamp(C[i] * 2, 0, 1) * 255); D[o + 1] = Math.round(clamp(0.5 + G[i] * 2, 0, 1) * 255); D[o + 2] = Math.round((Z[Math.floor(b / Zq) * ZX + Math.floor(a / Zq)] + 0.5) / nf * 255); D[o + 3] = Math.round(clamp(h, 0, 1) * 255); }
    }
    const t = new THREE.DataTexture(D, X, 2 * Y, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;   // (no anisotropy, here and on the other tiles of this layer: measured, 3 to 7 % of the picture's time, and from the chase camera not to be seen)
    return (OBR = mip(t));
  }

  /* ---- the road along the lap, for the shader: NP texels, each [the racing line's offset, how hard the cars brake there (0-1), the tone
     of the asphalt's stretch left and right (4 bits each), the half width]. Read unfiltered: a stretch's joint is a straight line across
     the road. With an edge (rob: robData's) twice the texels and a second row: [the shoulder's tint there (RGB, / TMAX), how broken the
     asphalt's edge is left and right (4 bits each; 0: the edge as the builder's)]: over a texel's samples the tint's mean and the least
     broken (a bridge shorter than a texel keeps its clean edge), eased in and out over 4 texels. On a live track one row more, the
     water's (prostorVode in finish): [by the left edge, by the right one, in the wheels' tracks and the dips, 1 under a gallery's roof: none at all] ---- */
  const TMAX = 1.5;
  function profil(T, cfg, seed, rob, voda, pr) {
    const NP = rob ? 2 * NP1 : NP1, N = T.N, ds = T.ds, len = T.len, open = T.open, H = pr ? (rob ? 8 : 4) : voda ? (rob ? 4 : 2) : rob ? 2 : 1, D = new Uint8Array(NP * 4 * H), at = (k) => (open ? clamp(k, 0, N - 1) : ((k % N) + N) % N);
    // braking: where the pace falls (the speed profile World's roadWear reads the racing line's rubber from), m/s2, smoothed over 24 m
    const v = T.speedProfile(16.5, 13, 85), a8 = Math.max(1, Math.round(8 / ds)), m12 = Math.max(1, Math.round(12 / ds)), raw = new Float32Array(N), brk = new Float32Array(N);
    for (let i = 0; i < N; i++) { const v0 = v[i], v1 = v[at(i + a8)]; raw[i] = sstep(2.5, 9, (v0 * v0 - v1 * v1) / (2 * a8 * ds)); }
    for (let i = 0; i < N; i++) { let a = 0; for (let k = -m12; k <= m12; k++) a += raw[at(i + k)]; brk[i] = a / (2 * m12 + 1); }
    // the stretches: each its tone (0-15; 7.5 the builder's own), over the whole width or over one lane only (the other keeps its last)
    const R = Core.rng(seed), tone = [new Uint8Array(NP), new Uint8Array(NP)], q = () => clamp(Math.round(7.5 + (R() * 2 - 1) * 7.5), 0, 15);
    let tl = 8, tr = 8;
    for (let s = 0; s < len;) {
      const L = lerp(cfg.odsek[0], cfg.odsek[1], R() * R()), k0 = Math.floor(s / len * NP), k1 = Math.min(NP, Math.max(k0 + 1, Math.floor((s + L) / len * NP))), w = R();
      if (w < 0.6) tl = tr = q(); else if (w < 0.8) tl = q(); else tr = q();
      for (let k = k0; k < k1; k++) { tone[0][k] = tl; tone[1][k] = tr; }
      s += L;
    }
    for (let k = 0; k < NP; k++) {
      const i = at(Math.round((k + 0.5) / NP * len / ds)), GL = T.gl || T.rl, rl = GL ? GL[i] : 0;   // (the rubber's line: the player's where the track has it, Track.voznjaLinija)
      D[k * 4] = Math.round(clamp(rl / (2 * RLMAX) + 0.5, 0, 1) * 255); D[k * 4 + 1] = Math.round(brk[i] * 255);
      D[k * 4 + 2] = tone[0][k] * 16 + tone[1][k]; D[k * 4 + 3] = Math.round(clamp(T.wAt(i) / WMAX, 0, 1) * 255);
    }
    if (rob) {
      const raw = [new Uint8Array(NP), new Uint8Array(NP)], tk = (k) => (open ? clamp(k, 0, NP - 1) : ((k % NP) + NP) % NP);
      for (let k = 0; k < NP; k++) {
        const i0 = Math.floor(k / NP * len / ds), i1 = Math.max(i0 + 1, Math.ceil((k + 1) / NP * len / ds)), q = (NP + k) * 4, c3 = [0, 0, 0]; let a = 1, b = 1;
        for (let i = i0; i < i1; i++) { const j = at(i); for (let c = 0; c < 3; c++) c3[c] += rob.tint[j * 3 + c]; a &= rob.on[0][j]; b &= rob.on[1][j]; }
        for (let c = 0; c < 3; c++) D[q + c] = Math.round(clamp(c3[c] / (i1 - i0) / TMAX, 0, 1) * 255);
        raw[0][k] = a; raw[1][k] = b;
      }
      const M = pr ? Math.max(4, Math.round(PRELAZ / (len / NP))) : 4;   // (the way out of a clean stretch, a bridge's, a gallery's, a side road's: a few texels, with the land's rim as long as its own)
      for (let k = 0; k < NP; k++) { const e = [15, 15];
        for (let si = 0; si < 2; si++) for (let d = 1 - M; d < M; d++) if (!raw[si][tk(k + d)]) e[si] = Math.min(e[si], Math.round(Math.abs(d) / M * 15));
        D[(NP + k) * 4 + 3] = e[0] * 16 + e[1]; if (pr) D[k * 4] = D[(NP + k) * 4 + 3]; }   // (an open road reads no racing line: with the land's rows, which stand for the shoulder's tint, the edge comes with the first row, one read less)
    }
    if (voda) for (let k = 0, q = (rob ? 2 : 1) * NP * 4; k < NP; k++, q += 4) { const e = voda(at(Math.round((k + 0.5) / NP * len / ds))); for (let c = 0; c < 4; c++) D[q + c] = Math.round(clamp(e[c] || 0, 0, 1) * 255); }
    const zem = pr ? pr.vrsti(D, NP, rob ? 3 : 2, null) : null, t = new THREE.DataTexture(D, NP, H, THREE.RGBAFormat); if (zem) zem.t = t;   // (the land beside the road, left and right: js/world-prehod.js)
    t.wrapS = open ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return { tex: t, data: D, brk };
  }

  /* ---- the asphalt's wear: a copy of the builder's road material, the wear in its shader (the albedo before the light: the sun, the
     shadows, the rain's darker road and the sheen all fall on it as on the builder's). Road coordinates from the UVs: s = v * 8 m along,
     o = u * 8 - half width across. In the rain the dust darkens with the road and more (ceWet: the material's colour, which Render's
     applyRoad darkens, against its dry colour, uCeD.w): wet dust is dark, the band all but gone.
     V.paint: the builder's road mesh holds its paint, crack seals and patches too (Pikes Peak: its vPaint, 0 on the asphalt): only the
     asphalt wears. V.rob: the edge (an open road). The asphalt ends in a broken line (EDGE: how far in from the mesh's edge it is gone,
     ceE): nibbled all along within the room outside the edge line (uCeE.x m), bites a hand or two deep and a metre or so long, more of
     them on some stretches than on others, small teeth between; and here and there, on the worse stretches, a deep break through the
     edge line (to uCeF.x m more; the line breaks off with it: the paint's shader cuts it by the same EDGE). Outside it lies the
     shoulder's own gravel (the builders' shoulder texture laid on as theirs is beside the road, in the shoulder's tint there: the
     profile's second row), the asphalt's rim a little darker. No vertex moves: the cars drive on the mesh as before. Soft over a pixel
     or so (vCeZ: the distance) ---- */
  // (the profile picture's rows: the asphalt; the edge's, with one; on a live track the water's; a picture is 1, 2 or 4 rows high: WebGL1)
  const vrsta = (V, k) => String((k + 0.5) / (V.pr ? (V.rob ? 8 : 4) : V.raz ? (V.rob ? 4 : 2) : V.rob ? 2 : 1));
  // (the broad fields without a fetch of their own, V.hitro: the live tracks, whose road fills the picture:
  //  the tile's other channels, over them slow waves whose lengths share no measure, so that the 9.7 m tile does not show along the lap)
  const HITRO = 'mix( ceN1.arbg, ceHt * ceHt * ( 3.0 - 2.0 * ceHt ), 0.45 )';
  const HEAD = (V) => `
  float ceS = vCe.x;
  vec4 ceP = texture2D( uCeP, vec2( ceS * uCeA.x, ${vrsta(V, 0)} ) );
  float ceW = ceP.a * ${WMAX.toFixed(1)}, ceO = vCe.y - ceW${V.tuj ? `, ceTj = step( ${(TUJ * TILE / 2).toFixed(1)}, vCe.y )` : ''}${V.tuj ? `, ceAo` : ', ceAo = abs( ceO )'}, ceRl = ( ceP.r - 0.5 ) * ${(2 * RLMAX).toFixed(1)};${V.tuj ? `
  ceO -= ceTj * ${(TUJ * TILE).toFixed(1)}; ceAo = min( abs( ceO ), mix( 1e4, ceW - 2.5, ceTj ) );` : ''}
  float ceT = floor( ceP.b * 255.0 + 0.5 ), ceTl = floor( ceT / 16.0 );
  ceT = ( ( ceO < 0.0 ? ceTl : ceT - ceTl * 16.0 ) - 7.5 ) / 7.5;
  vec4 ceN1 = texture2D( uCeN, vec2( ceO, ceS ) / 9.7 );
${V.hitro ? '\n  vec4 ceHt = 1.0 - abs( fract( vec4( 0.021168, -0.014483, 0.018621, 0.011300 ) * ceS + vec4( 0.063662, 0.049338, 0.087535, 0.036606 ) * ceO + vec4( 0.250000, 0.568310, 0.886620, 0.409155 ) ) * 2.0 - 1.0 );' : ''}
  vec4 ceN2 = ${V.hitro ? HITRO : 'texture2D( uCeN, vec2( ceO / 7.3 + 0.31, ceS / 47.0 ) )'};
  vec4 ceN3 = ${V.raz ? 'ceN1.gbra' : 'texture2D( uCeN, vec2( ceO / 2.3 + 0.5, ceS / 6.1 ) )'};`;
  const EDGE = (V) => `${V.pr ? '' : `
  vec4 ceQ = texture2D( uCeP, vec2( ceS * uCeA.x, ${vrsta(V, 1)} ) );`}
  float ceEm = floor( ${V.pr ? 'ceP.r' : 'ceQ.a'} * 255.0 + 0.5 ), ceEl = floor( ceEm / 16.0 );
  ceEm = ( ceO < 0.0 ? ceEl : ceEm - ceEl * 16.0 ) / 15.0;
  float ceEd = ceW - ceAo;
  float ceEb = smoothstep( 0.3, 0.7, ceN2.r ) * ( 0.8 + 0.2 * ceT );
  float ceEc = smoothstep( 0.5, 0.62, ceN3.b );
  float ceEv = smoothstep( uCeF.y, uCeF.y + 0.08, ceN2.r ) * smoothstep( 0.4, 0.56, ceN1.b );
  float ceE = ceEm * ( uCeE.x * clamp( 0.2 + 0.3 * ceEb + 0.55 * ceEc * ( 0.45 + 0.55 * ceEb ) + 0.55 * ( ceN1.g - 0.5 ), 0.06, 1.0 ) + uCeF.x * ceEv * ( 0.85 + 0.4 * ( ceN3.g - 0.5 ) ) );`;
  /* the cracks: the net in the wheels' tracks and along an open road's edge, more of it on the older (lighter) stretches; a crack across
     in some of the tiles; the paver's seam beside the middle of an open road */
  /* the wear a road shows from the driver's place (the live tracks, V.raz; the second round, 26. 12. 2026): the atlas's tile (obrabaTex),
     each one turned over its own way. uCeX: how worn the road is (STANJE), one lane or two, the middle joint, how much of it is patched;
     uCeY: tiles along the lap, across, where across the first one starts. A crack opens where its rank is under what this stretch has
     seen (uCeX.x by the stretch's age and a broad field), its edge as soft as the pixel is wide there, and thins out where a pixel is
     wider than the crack; the asphalt under a patch is whole again, the patch darker (new) or paler (old) than the road, round it the
     bitumen's dark rim. ceVoda (rain only): where the water stays: by the low edge, in the wheels' tracks and in the dips, as much as the
     water's row says (profil: from the road's own slopes). uCeV is js/render-cesta.js's own (the wetness; the frame's, one for all) */
  const PLOSCICA = `
  vec2 ceU = vec2( ceS * uCeY.x, ceO * uCeY.y + uCeY.z ), ceI = floor( ceU );
  float ceH = fract( dot( ceI, vec2( 0.754878, 0.569840 ) ) + 0.31 );
  vec3 ceFl = step( 0.5, fract( ceH * vec3( 7.13, 31.7, 113.3 ) ) );
  ceU = mix( ceU - ceI, 1.0 - ceU + ceI, ceFl.xy );
  vec4 ceC = texture2D( uCeR, vec2( ceU.x, ( ceU.y + ceFl.z ) * 0.5 ) + ( ceN1.rg - 0.5 ) * vec2( 0.006, 0.01 ) );`;   // (the atlas's tile at this place)
  const OBRABA = (V) => `${PLOSCICA}
  float ceAg = uCeX.x * clamp( 0.95 + 0.35 * ceT + 1.6 * ( ceN2.g - 0.5 ), 0.4, 1.45 );
  float cePx = 0.005 + 0.0011 * vCeZ, ceSd = ( ceC.g - 0.5 ) * 0.5;
  // (edges a pixel or so wide: a straight ramp, no smoothstep: the same to the eye, cheaper)
  vec4 ceEr = clamp( vec4( 0.42 * ( 0.112 * ceAg - 0.5 * ceC.r ), ceSd - 0.06, ceSd, 0.0 ) * ( 0.6 / cePx ) + 0.5, 0.0, 1.0 );
  float ceIz = clamp( 20.0 * ( uCeX.w * ( 0.55 + 0.6 * ceAg ) - abs( fract( ceC.b + ceH * 5.3 ) * 2.0 - 1.0 ) ), 0.0, 1.0 );
  float ceCr = ceEr.x * min( 1.0, 0.045 / cePx ) * min( 1.0, 7.0 * ceAg ), ceIn = ceEr.y * ceIz, ceZa = ceEr.z * ceIz - ceIn;
  float ceTo = 1.0 - abs( fract( ceC.b * 3.0 + ceH * 7.7 + 0.25 ) * 2.0 - 1.0 );
  ceK = mix( ceK, mix( 0.56 + uCeA.y * ( 0.36 - 0.9 * uCeX.w ), 1.16 - 0.08 * uCeA.y, clamp( 5.0 * ceTo - 2.0, 0.0, 1.0 ) ) * ( 1.0 + 0.5 * ( ceK - 1.0 ) ), ceIn );
  ceK *= ( 1.0 - 0.72 * ceCr * ( 1.0 - 0.85 * ceIn ) ) * ( 1.0 - 0.62 * ceZa );
  float ceSw = 0.014 + 0.0018 * vCeZ;
  ceK *= 1.0 - uCeX.z * ( 0.5 + 0.5 * ceN2.a ) * ( 0.022 / ceSw ) * clamp( 1.45 - 0.9 * abs( ceO - 0.14 ) / ceSw, 0.0, 1.0 ) * ( 1.0 - ceIn );
  if ( uCeV.x > 0.01 ) {
    vec4 ceVd = texture2D( uCeP, vec2( ceS * uCeA.x, ${vrsta(V, V.rob ? 2 : 1)} ) );
    float ceVr = ceW - 0.25 - ceAo;
    ceVoda = max( ( ceO < 0.0 ? ceVd.r : ceVd.g ) * exp( - ceVr * ceVr / 0.4 ) * ( 0.45 + 0.9 * ceN2.a ), ceVd.b * max( ceC.a * ( 0.72 + 0.4 * uCeX.x ), 0.75 * ceKol * smoothstep( 0.3, 0.7, ceN2.r ) ) ) - 2.0 * ceVd.a;
  }
`;
  const roadFrag = (V) => `
float ceKol = 0.0;   // (how much of a wheel's track is here, 0-1: js/render-cesta.js lays the rain's water in it)
${V.raz ? 'float ceVoda = 0.0;   // (how much of the rain stays here, 0-1: the same)\nvec4 ceNz = vec4( 0.5 );   // (the broad noise: the same)\n' : ''}{${HEAD(V)}
  float ceK = 1.0 + uCeB.y * ceT + uCeB.z * ( ceN1.r - 0.5 ) * 2.0 + uCeB.w * ( ceN2.a - 0.5 ) * 2.0;
  float ceLane = ${V.raz ? 'mix( ceAo - ceW * 0.5, ceAo, uCeX.y )' : 'ceAo - ceW * 0.5'};
  float ceLat = mix( ceLane, ceO - ceRl, uCeA.y );
${V.raz ? `  float ceWt = abs( ceLane ) - 0.8;
  vec4 ceEx = max( 1.0 - 0.4 * vec4( ceLat * ceLat / mix( 0.45, 2.6, uCeA.y ), ceWt * ceWt * 10.0, ceLane * ceLane * 4.545, ceO * ceO * 3.333 ), 0.0 );
  ceEx *= ceEx;
` : ''}  float ceG = max( ceP.g, uCeC.z );
  float ceSt = smoothstep( 0.74 - 0.16 * ceG, 0.86 - 0.16 * ceG, ceN3.b ) * smoothstep( 0.3, 0.62, ceN1.b ) * ceG * ${V.raz ? 'ceEx.x' : 'exp( - ceLat * ceLat / mix( 0.45, 2.6, uCeA.y ) )'};
  ceK *= 1.0 - uCeB.x * ceSt;
${V.raz ? '' : '  float ceWt = abs( ceLane ) - 0.8;\n'}  ceKol = ( 1.0 - uCeA.y ) * ${V.raz ? 'ceEx.y' : 'exp( - ceWt * ceWt / 0.1 )'};
  ceK *= 1.0 - uCeA.w * ( 1.0 + 0.6 * ceP.g ) * ${V.raz ? 'ceEx.z' : 'exp( - ceLane * ceLane / 0.22 )'} * ( 0.35 + 0.65 * ceN2.a );
  ceK *= 1.0 + uCeC.w * ${V.raz ? 'ceEx.y' : 'exp( - ceWt * ceWt / 0.07 )'} * ( 0.4 + 0.6 * ceN2.r );
${V.raz ? '  ceNz = ceN1;' + OBRABA(V) : ''}${V.paint ? '  float ceA0 = 1.0 - step( 0.03, vPaint );\n  diffuseColor.rgb *= mix( 1.0, ceK, ceA0 );' : '  diffuseColor.rgb *= ceK;'}
  float ceDw = uCeC.x * ( 0.4 + 1.1 * ceN2.a ) * mix( 1.0, clamp( ( ceW - sign( ceO ) * ceRl ) / ceW, 0.35, 2.2 ), uCeA.y );
  float ceDu = 1.0 - smoothstep( 0.0, ceDw, ceW - ceAo );
  ceDu *= 0.35 + 0.65 * ceDu;
  ceDu = max( ceDu, uCeC.y * ${V.raz ? 'ceEx.w' : 'exp( - ceO * ceO / 0.3 )'} * ceN2.a );
  ceDu *= 0.45 + 0.55 * ceN3.g;
  float ceWet = dot( diffuse, vec3( 1.0 ) ) * uCeD.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, uCeD.rgb * ceWet * ceWet, uCeA.z * ceDu${V.paint ? ' * ceA0' : ''} );${V.rob ? EDGE(V) + `
  float ceEs = 0.006 + 0.0016 * vCeZ;
  float ceSh = ( 1.0 - smoothstep( ceE - ceEs, ceE + ceEs, ceEd ) ) * step( 0.03, ceEm );
  diffuseColor.rgb *= 1.0 - 0.3 * ceEm * ( 1.0 - smoothstep( ceE, ceE + 0.05, ceEd ) );
${V.pr ? RIM(V) : `  diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uCeM, vec2( - ceEd * uCeE.z, ceS * uCeE.w ) ).rgb * ceQ.rgb * ( uCeE.y * ceWet ), ${V.raz ? 'max( ceSh, step( 0.03, ceEm ) * uCeX.x * ( 0.85 - 0.004 * vCeZ ) * smoothstep( 0.44, 0.62, 0.42 * ceN3.g + 0.3 * ceN1.g + 0.34 * ceN2.r + 0.2 * exp( - max( ceEd - ceE, 0.0 ) / 0.22 ) - 0.16 * ceEd ) )' : 'ceSh'} );`}` : V.pr ? RIM(V) : ''}
}`;
  /* the asphalt's rim into the land (V.pr: a live open road whose surroundings js/world-prehod.js has surveyed): the same layers as on the
     ground beside it (prSloj), of the land's own colour there (the profile's last two rows). Where the asphalt is gone lies bare earth and
     dust, here and there a tongue of thin grass comes over the edge (at most some 0.4 m in: where the road is stays clear); the dust and
     the leaves on the asphalt lie in patches, thinner inwards. A road without the broken edge (a town's) has only the dust by its edge */
  const RIM = (V) => `${V.rob ? '' : '\n  float ceEd = ceW - ceAo;'}
  if ( ceEd < ${V.rob ? '1.2' : '0.8'} ) {
    vec4 prQ = texture2D( uCeP, vec2( ceS * uCeA.x, ceO < 0.0 ? ${vrsta(V, V.rob ? 3 : 2)} : ${vrsta(V, V.rob ? 4 : 3)} ) );
    if ( prQ.a > 0.004 ) {
      float prW = prQ.a * 2.0; vec3 prD = prPrah( prQ.rgb );
      prSloj( - ${V.rob ? '1.8' : '2.4'} * ceEd, prW, vPrW );
      float prA = ${V.rob ? `max( ceSh, step( 0.03, ceEm ) * uCeX.x * ( 0.85 - 0.004 * vCeZ ) * clamp( 3.0 - 2.5 * ceEd, 0.0, 1.0 ) * smoothstep( 0.44, 0.62, 0.42 * ceN3.g + 0.3 * ceN1.g + 0.34 * ceN2.r + 0.2 * exp( - max( ceEd - ceE, 0.0 ) / 0.22 ) - 0.16 * ceEd ) )` :
        '0.85 * smoothstep( 0.42, 0.62, 0.5 * ceN1.g + 0.5 * ceN2.r + 0.25 - ceEd / ( 0.2 + 0.8 * prW ) )'};
      prA = max( prA, prT );
      diffuseColor.rgb = mix( diffuseColor.rgb, prBarva( prQ.rgb * ( 0.5 + 0.5 * prZ ), prQ.rgb, prD, prD ), prA );
      ceVoda *= 1.0 - prA;
    }
  }`;
  /* a road's other surface, laid by the same UVs (userData.beton: Rio do Rastro's concrete; it stays even, no cracks and no patches on it, the
     user's decision of 23. 12. 2026): only where the rain stays on it. A slab does not rut: the water stands by the low edge and in the
     shallow dips where the slabs have settled (a guess, »domneva«), as much as the water's row says */
  const VODA = (V) => `
float ceVoda = 0.0;
vec4 ceNz = texture2D( uCeN, vCe.yx / 9.7 );
if ( uCeV.x > 0.01 ) {
  float ceS = vCe.x;
  vec4 ceP = texture2D( uCeP, vec2( ceS * uCeA.x, ${vrsta(V, 0)} ) ), ceVd = texture2D( uCeP, vec2( ceS * uCeA.x, ${vrsta(V, V.rob ? 2 : 1)} ) ), ceN1 = ceNz;
  float ceW = ceP.a * ${WMAX.toFixed(1)}, ceO = vCe.y - ceW, ceVr = ceW - 0.25 - abs( ceO );${PLOSCICA}
  ceVoda = max( ( ceO < 0.0 ? ceVd.r : ceVd.g ) * exp( - ceVr * ceVr / 0.4 ) * ( 0.45 + 0.9 * ceNz.a ), ceVd.b * ceC.a ) - 2.0 * ceVd.a;
}`;
  function vodaMat(m, R, V) {   // (on the builder's own material, in place; R: the road's uniforms)
    if (m.userData.ceVoda) return; m.userData.ceVoda = true;
    const prev = m.onBeforeCompile, key = 'cestaVoda' + (V.rob ? 'R' : '') + (V.pr ? 'T' : '') + '|' + m.customProgramCacheKey(), frag = VODA(V);
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); for (const n of ['uCeN', 'uCeP', 'uCeA', 'uCeR', 'uCeY', 'uCeV']) sh.uniforms[n] = R[n];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCe;').replace('#include <project_vertex>', `#include <project_vertex>\nvCe = vec2( uv.y, uv.x ) * ${TILE.toFixed(1)};`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN, uCeP, uCeR; uniform vec4 uCeA, uCeY, uCeV; varying vec2 vCe;').replace('#include <color_fragment>', '#include <color_fragment>' + frag);
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }
  const mokro = () => (typeof Render !== 'undefined' && Render.ext && Render.ext.cesta ? Render.ext.cesta.U.P : { value: new THREE.Vector4() });   // (js/render-cesta.js: the frame's wetness, rain, clock)
  function roadMat(base, T, cfg, P, V) {
    const m = base.clone(), dirka = cfg.vrsta === 'dirka' ? 1 : 0, prev = base.onBeforeCompile, key = 'cesta' + (V.rob ? 'R' : '') + (V.paint ? 'P' : '') + (V.raz ? 'Z' : '') + (V.pr ? 'T' : '') + (V.hitro ? 'H' : '') + (V.tuj ? 'J' : '') + '|' + base.customProgramCacheKey(), frag = roadFrag(V);
    const U = { uCeN: { value: noiseTex() }, uCeP: { value: P.tex }, uCeA: { value: new THREE.Vector4(1 / T.len, dirka, cfg.kPrah, cfg.kOlje) },
      uCeB: { value: new THREE.Vector4(cfg.kMadez, cfg.kOdsek, cfg.kLise, cfg.kProge || 0) }, uCeC: { value: new THREE.Vector4(cfg.sPrah, dirka ? 0 : 0.35, dirka ? 0 : 0.2, cfg.kKol || 0) }, uCeD: { value: new THREE.Vector4(cfg.prah[0], cfg.prah[1], cfg.prah[2], 1 / Math.max(0.01, base.color.r + base.color.g + base.color.b)) } };
    if (V.pr) { U.uPrN = { value: World.prehod.sumTex() }; U.uPrV = mokro(); }
    if (V.rob) { if (!V.pr) U.uCeM = { value: V.rob.tex }; U.uCeE = { value: new THREE.Vector4(cfg.rob, TMAX, V.rob.uv[0], V.rob.uv[1]) };
      U.uCeF = { value: new THREE.Vector4(Math.max(0, (cfg.robV || 0) - cfg.rob), cfg.kRobV > 0 && cfg.robV > cfg.rob ? 0.8 - 0.2 * cfg.kRobV : 2, 0, 0) }; }
    if (V.raz) { const n = Math.max(1, Math.round(T.len / OB_L)), R = V.raz;
      U.uCeR = { value: obrabaTex() }; U.uCeX = { value: new THREE.Vector4(R.k, R.pas, dirka ? 0 : R.stik, R.zap) };
      U.uCeY = { value: new THREE.Vector4(n / T.len, R.pol > 0 ? 1 / R.pol : 1 / OB_W, R.pol > 0 ? 0 : 0.5, 0) }; U.uCeV = mokro(); }
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);   // (whatever the builder's material has in its shader already)
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCe;' + (V.rob || V.raz ? '\nvarying float vCeZ;' : '')).replace('#include <project_vertex>', `#include <project_vertex>\nvCe = vec2( uv.y * ${TILE.toFixed(1)}, uv.x * ${TILE.toFixed(1)} );`);
      if (V.rob || V.raz) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCeZ = - mvPosition.z;');
      if (V.pr) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPrW;').replace('#include <project_vertex>', '#include <project_vertex>\nvPrW = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN, uCeP; uniform vec4 uCeA, uCeB, uCeC, uCeD; varying vec2 vCe;' + (V.rob ? (V.pr ? '' : '\nuniform sampler2D uCeM;') + '\nuniform vec4 uCeE, uCeF;' : '') + (V.raz ? '\nuniform sampler2D uCeR; uniform vec4 uCeX, uCeY, uCeV;' : '') + (V.rob || V.raz ? '\nvarying float vCeZ;' : '') + (V.pr ? '\nvarying vec2 vPrW;\n' + World.prehod.KNJ(World.prehod.srednja()) + World.prehod.BARVA : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>' + frag);
    };
    m.customProgramCacheKey = () => key; m.userData.cesta = 'asfalt'; m.userData.ceU = U;
    return m;
  }

  /* ---- the paint's wear: a copy of the builder's line material; by the place in the world (no UVs on the lines): worn patches where the
     asphalt (its tone: uCeU) shows through, chips, the paint a little dirty. R (a road with an edge: the road material's uniforms): the
     paint breaks off with the asphalt: nothing of a line is drawn where the road's own shader has the edge's gravel (the same EDGE, by
     the lines' place on the road: the attribute ceSO finish() gives their meshes, as the road's UVs: metres along, metres from the left
     edge) ---- */
  const PAINT_FRAG = `
{
  float ceM = smoothstep( 0.78, 0.88, max( vColor.r, max( vColor.g, vColor.b ) ) );
  float ceA = texture2D( uCeN, vCeW / 3.7 ).b;
  float ceB = texture2D( uCeN, vCeW / 0.83 + 0.21 ).g;
  float ceWr = smoothstep( 0.4, 0.74, ceA ) * ( 0.4 + 0.6 * ceB ) + 0.3 * smoothstep( 0.55, 0.8, ceB );
  diffuseColor.rgb = mix( diffuseColor.rgb * mix( 1.0, 0.84 + 0.16 * ceB, ceM ), uCeU, ceM * min( 0.92, uCeL * ceWr ) );
}`;
  const PAINT_EDGE = (V) => `
{${HEAD(V)}${EDGE(V)}
  if ( ceE > 0.001 && ceEd < ceE ) discard;${V.raz ? `
  diffuseColor.rgb = mix( diffuseColor.rgb, uCeD.rgb, 0.75 * step( 0.03, ceEm ) * smoothstep( 0.4, 0.62, 0.45 * ceN3.g + 0.4 * ceN2.r + 0.3 * exp( - max( ceEd - ceE, 0.0 ) / 0.16 ) - 0.06 ) );` : ''}
}`;
  function paintMat(base, cfg, under, R, V) {
    const m = base.clone(), U = { uCeN: { value: noiseTex() }, uCeU: { value: new THREE.Vector3(under[0], under[1], under[2]) }, uCeL: { value: cfg.barva } };
    const prev = base.onBeforeCompile, key = 'cestaBarva' + (R ? 'R' + (V.raz ? 'Z' : '') + (V.pr ? 'T' : '') + (V.hitro ? 'H' : '') : '') + '|' + base.customProgramCacheKey();
    if (R) for (const k of V.raz ? ['uCeP', 'uCeA', 'uCeE', 'uCeF', 'uCeD'] : ['uCeP', 'uCeA', 'uCeE', 'uCeF']) U[k] = R[k];
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCeW;' + (R ? '\nattribute vec2 ceSO; varying vec2 vCe;' : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvCeW = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;' + (R ? '\nvCe = ceSO;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN; uniform vec3 uCeU; uniform float uCeL; varying vec2 vCeW;' + (R ? '\nuniform sampler2D uCeP; uniform vec4 uCeA, uCeE, uCeF' + (V.raz ? ', uCeD' : '') + '; varying vec2 vCe;' : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>' + (R ? PAINT_EDGE(V) : '') + PAINT_FRAG);
    };
    m.customProgramCacheKey = () => key; m.userData.cesta = 'barva'; m.userData.ceU = U;
    return m;
  }

  const TONE = [0.40, 0.41, 0.43];   // (the asphalt texture's average tone, Tex's asphalt(): what shows where the paint is worn through)

  // the track's samples in a grid of 12 m cells: the nearest one to a point (the height counts fourfold: where the road crosses itself, the
  // sample of the vertex's own level), or -1
  // clean spans, [left, right] by sample: the bridges, the galleries, the side roads' mouths, the builder's own spans (no broken edge there, and
  // the ground beside it as built: js/world-prehod.js)
  function cisto(T, o) {
    const N = T.N, ds = T.ds, len = T.len, open = !!T.open, clean = [new Uint8Array(N), new Uint8Array(N)], d = T.def, S0 = T.startS || 0;
    const span = (s0, s1, sd) => { for (let s = s0; s <= s1 + ds / 2; s += ds / 2) { if (open && (s < 0 || s > len)) continue; const i = T.idx(((s % len) + len) % len); if (!(sd > 0)) clean[0][i] = 1; if (!(sd < 0)) clean[1][i] = 1; } };
    for (const [a, b] of d.bridges || []) span(S0 + a - 3, S0 + b + 3, 0);
    if (d.loopBridge) span(S0 + d.loopBridge[0] - 1, S0 + d.loopBridge[1] + 1, 0);
    for (const [a, b] of d.galleries || []) span(S0 + a - 2, S0 + b + 2, 0);
    for (const [a, b, sd] of (o.cestaRob || []).concat(o.cestaCelo || [])) span(a, b, sd || 0);   // (cestaCelo: spans that are no mouth, a passing place beside the lane)
    if (T.stubs && T.stubs.length && World.api && World.api.stubGeo) { const M = World.api.stubGeo({}).mouthE; for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (M[si][i]) { clean[si][i] = 1; if (i > 0) clean[si][i - 1] = 1; if (i < N - 1) clean[si][i + 1] = 1; } }
    return clean;
  }
  function bliznji(T) {
    const N = T.N, CELL = 12, grid = new Map(), key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
    for (let i = 0; i < N; i++) { const k = key(Math.floor(T.px[i] / CELL), Math.floor(T.pz[i] / CELL)); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(i); }
    return (x, y, z) => { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let best = -1, bd = 1e9;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = grid.get(key(cx + a, cz + b)); if (!c) continue; for (const i of c) { const dx = x - T.px[i], dz = z - T.pz[i], dy = y - T.hy[i], d = dx * dx + dz * dz + 4 * dy * dy; if (d < bd) { bd = d; best = i; } } }
      return best; };
  }

  /* ---- gravel (the live tracks; second round, 26. 12. 2026): what the traffic makes of it, on the builder's own meshes: the road's place at
     every vertex (metres along, metres from the driven line and from the edge: by geometry, the meshes' UVs do not hold everywhere) and a
     few lines in the material's shader. The wheels' two tracks packed smooth and paler, a second fainter pair where the road is wide
     enough for the others' line; loose stones where nobody drives (the edges, the ridge between the wheels); potholes, most of them in the
     tracks. Stones and holes are one tile (PR_L x PR_W, seeded, once per detail level): R a stone's rank (which ones lie there as the
     density grows), G a hole's depth, B the hole's rank, A the stone's own tone. It is laid at a slant to the road (0.185 m aside a metre:
     back at the same place across only after hundreds of metres) and what of it shows goes by the noise, so nothing comes back in step.
     A second look a little towards the sun gives the lit and the shaded side (not at low detail). In the rain the water stands in holes,
     tracks and the relief's hollows (ceVoda: js/render-cesta.js draws it, muddy), less of it on a grade. Off under winter's snow, by
     js/render-cesta.js's own switch (K.prod.uT.w). The surface is crumpled (30. 12. 2026, the look alone: the road under the wheels is the
     track's data and stays as it was): the wheels' tracks sunk between raised rims, washboard across the road about a metre from crest to
     crest, in patches and strongest in the tracks (gone before its waves get thinner than the picture's rows), and lumps of 0.3-0.6 m; each
     lit on the sun's side, its hollows a little darker under any sky, and the rain stands here and there in the washboard's troughs. How bad a road is (PROD): »domneva«, by the kind of road in
     docs/cesta-razpoke-barva.md; the wheel track (2 x 0.78 m) is a car's ---- */
  const PROD = { killar: [1.2], tapini: [1.1, 1, 1, 1.7], krasnahorka: [0.9], katu: [0.85], kildare: [0.65], pikesg: [0.55, 1.3, 0.6] };   // (potholes; the road's tone against its picture's: Pikes' own shader paints it 1.3 times as bright; the tracks' strength: Pikes has its own ruts too; the washboard's and the lumps' strength: Tapini's own mud lies over the middle and dims them)
  const PR_L = 12.8, PR_W = 6.4; let PRT = null;
  if (World.api && World.api.sync) World.api.sync.push((other) => { if (other && PRT) { PRT.dispose(); PRT = null; } });   // (2 MB, and as much on the graphics card: let go when another track is built)
  function prodTex() {
    if (PRT) return mip(PRT);
    const q = 0.0125, X = Math.round(PR_L / q), Y = Math.round(PR_W / q), D = new Uint8Array(X * Y * 4), R = Core.rng(71226), u = (a, b) => a + (b - a) * R();
    for (let k = 0; k < X * Y; k++) { D[k * 4 + 2] = 255; D[k * 4 + 3] = 128; }
    // f(texel, dx, dy) round (x, y), over the tile's borders
    const okoli = (x, y, r, f) => { const x0 = Math.floor((x - r) / q), x1 = Math.ceil((x + r) / q), y0 = Math.floor((y - r) / q), y1 = Math.ceil((y + r) / q);
      for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) f((((b % Y) + Y) % Y * X + ((a % X) + X) % X) * 4, (a + 0.5) * q - x, (b + 0.5) * q - y); };
    const J = [], wrap = (d, l) => { d = Math.abs(d); return Math.min(d, l - d); };
    for (let t = 0; t < 2000 && J.length < 32; t++) { const c = R(), h = { x: u(0, PR_L), y: u(0, PR_W), r: 0.24 + 0.34 * c * c, a: u(0, 6), b: u(0, 6) }; if (J.every((g) => Math.hypot(wrap(g.x - h.x, PR_L), wrap(g.y - h.y, PR_W)) > (g.r + h.r) * 1.3 + 0.2)) J.push(h); }
    J.forEach((h, n) => okoli(h.x, h.y, h.r * 1.4 + 0.08, (k, dx, dy) => {
      const l = Math.hypot(dx, dy), w = Math.atan2(dy, dx), d = 1 - l / (h.r * (1 + 0.17 * Math.sin(2 * w + h.a) + 0.11 * Math.sin(3 * w + h.b) + 0.05 * Math.sin(7 * w + 2 * h.a)));
      if (l < h.r * 1.4 + 0.08) D[k + 2] = Math.round(255 * (n + 0.5) / J.length); if (d > 0) { const e = Math.min(1, d * 2.2); D[k + 1] = Math.round(255 * e * e * (3 - 2 * e)); } }));
    for (let n = 9000; n > 0; n--) { const g = R(), r = 0.014 + 0.052 * g * g * g, x = u(0, PR_L), y = u(0, PR_W), rk = Math.round(r > 0.04 ? u(90, 150) : u(100, 255)), tn = Math.round(u(40, 255)), e = u(1, 1.6), c = Math.cos(g * 40), s = Math.sin(g * 40);
      okoli(x, y, r * e, (k, dx, dy) => { const a = (dx * c + dy * s) / e, b = dy * c - dx * s; if (a * a + b * b < r * r) { D[k] = rk; D[k + 3] = tn; } }); }
    for (let n = 420; n > 0; n--) { const r = u(0.05, 0.095), x = u(0, PR_L), y = u(0, PR_W), rk = Math.round(u(80, 190)), tn = Math.round(u(70, 230)), e = u(1.05, 1.5), w = u(0, 6.28), c = Math.cos(w), s = Math.sin(w), f = u(0, 6);   // (the fist-sized ones, not quite round)
      okoli(x, y, r * e * 1.2, (k, dx, dy) => { const a = (dx * c + dy * s) / e, b = dy * c - dx * s, v = r * (1 + 0.13 * Math.sin(3 * Math.atan2(b, a) + f)); if (a * a + b * b < v * v) { D[k] = rk; D[k + 3] = tn; } }); }
    const t = new THREE.DataTexture(D, X, Y, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return (PRT = mip(t));
  }
  /* a gravel road has no edge at all: the land's own earth and grass reach over its rim, in the same layers as beside it
     (js/world-prehod.js; the place in the world comes back from the view position, so that no varying is spent on it) */
  const PROD_RIM = `
  if ( vCgO.z > 0.004 && cgB < 1.7 && vCgE.z > 0.0 ) {
    float prW = vCgO.z * 4.0; vec3 prD = prPrah( vPc ); prSloj( - 1.25 * cgB, prW, - ( vec4( viewMatrix[ 3 ].xyz + vViewPosition, 0.0 ) * viewMatrix ).xz );
    float prA = max( prT, 0.75 * smoothstep( 0.42, 0.66, 0.5 * ceNz.g + 0.5 * cgN.b + 0.3 - cgB / ( 0.4 + 0.9 * prW ) ) ) * ( 1.0 - smoothstep( 1.1, 1.7, cgB ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, prBarva( vPc * ( 0.5 + 0.5 * prZ ), vPc, mix( diffuseColor.rgb, prD, 0.6 ), prD ), prA );
    ceVoda *= 1.0 - prA;
  }`;
  const PROD_FRAG = (pr) => `
float ceKol = 0.0; float ceVoda = 0.0; vec3 ceBla = vec3( 0.4 ); float ceNeb = 1.0; vec4 ceNz = texture2D( uCeN, vec2( vCgO.x * 16.0, vCgS ) / 9.7 );
{
  float cgOn = smoothstep( 0.0, 0.03, vCgE.z ) * uCgT.w, cgO = vCgO.x * 16.0, cgR = vCgO.y * 16.0, cgB = vCgE.z * 8.0 - 0.45;
  vec4 cgN = texture2D( uCeN, vec2( cgO / 7.3 + 0.31, vCgS / 47.0 ) );
  float cgL = cgO + 0.55 * ( cgN.r - 0.5 ) + 0.18 * ( ceNz.g - 0.5 ), cgA = abs( cgL ) - 0.78, cgC = abs( cgL + 1.9 * cgR ) - 0.78, cgF = 0.3 * ( ceNz.a - 0.5 );
  float cgZ = uCgK.z * ( 0.45 + 1.1 * cgN.a ) * smoothstep( 0.0, 0.5, cgB ), cgY = 0.7 * uCgK.z * smoothstep( 0.4, 2.0, abs( cgR ) ) * ( 0.4 + 1.2 * cgN.g ) * smoothstep( 0.0, 0.5, cgB );
  vec2 cgT = vCgE.xy * 2.0 - 1.0, cgX = vec2( dot( uCgS.xz, cgT ), dot( uCgS.xz, vec2( - cgT.y, cgT.x ) ) ) / max( uCgS.y, 0.35 );
  ceKol = cgOn * min( 1.0, max( cgZ * ( 1.0 - smoothstep( 0.12, 0.5, abs( cgA ) + cgF ) ), cgY * ( 1.0 - smoothstep( 0.1, 0.5, abs( cgC ) + cgF ) ) ) );
  float cgQ = cgZ * sign( cgA * cgL ) * max( 0.0, 1.0 - abs( abs( cgA ) - 0.32 ) / 0.2 ) + cgY * sign( cgC * ( cgL + 1.9 * cgR ) ) * max( 0.0, 1.0 - abs( abs( cgC ) - 0.32 ) / 0.22 );
  float cgG0 = clamp( ( 0.32 + 0.6 * ( 1.0 - smoothstep( 0.1, 1.6, cgB ) ) + 0.4 * exp( - cgL * cgL / 0.13 ) ) * ( 0.3 + 1.4 * ceNz.r ) * ( 1.0 - 0.88 * ceKol ), 0.0, 1.0 ), cgD = 1.0 - 0.7 * cgOn * cgG0;
  vec2 cgU = vec2( vCgS / ${PR_L.toFixed(1)}, ( cgO + 0.185 * vCgS ) / ${PR_W.toFixed(1)} );
  vec4 cgM = texture2D( uCgM, cgU );
  float cgJ = cgOn * smoothstep( -0.05, 0.05, uCgK.x * clamp( 2.2 * cgN.r - 0.4, 0.0, 1.0 ) * ( 0.22 + 0.78 * ceKol ) - cgM.b ), cgH = cgM.g * cgJ;
  float cgS = smoothstep( 0.0, 0.16, cgM.r - cgD );
  vec3 cgE3 = vec3( 0.3, 0.59, 0.11 ), cgG = diffuseColor.rgb * ( uCgK.y * dot( diffuse * vColor.rgb * uCgA, cgE3 ) / max( dot( diffuseColor.rgb, cgE3 ), 0.03 ) );   // (the packed tone: the picture's mean brightness in this very pixel's hue, whatever the builder's shader has made of it)
  diffuseColor.rgb = mix( diffuseColor.rgb * ( 1.0 + 0.2 * cgOn * ( ceNz.r - 0.5 ) ), cgG * ( 1.2 + 0.2 * ( ceNz.g - 0.5 ) ), 0.8 * ceKol );
  float cgP = 6.2832 * ( vCgS / 1.2 + 0.1 * cgO + 1.3 * cgN.r + 0.45 * ceNz.r ), cgK = uCgK.w * cgOn * smoothstep( 0.0, 0.7, cgB ) * smoothstep( 0.3, 0.62, cgN.b + 0.25 * ( ceNz.b - 0.5 ) ) * ( 0.45 + 0.55 * max( ceKol, exp( - 2.0 * cgA * cgA ) ) ) * ( 1.0 - smoothstep( 0.16, 0.42, fwidth( vCgS ) ) );   // (washboard)
  vec2 cgXm = ( step( 0.0, cgX ) * 2.0 - 1.0 ) * clamp( abs( cgX ), 0.45, 1.3 );   // (a sun straight along or across the road still shows both)
  vec4 cgGb = texture2D( uCeN, vec2( cgO + 0.16 * cgXm.y, vCgS + 0.16 * cgXm.x ) / 9.7 );   // (the lumps' second look, towards the sun)
  float cgSv = 0.34 * cgQ * cgXm.y + 0.27 * cgK * cos( cgP ) * cgXm.x + uCgK.w * ( 0.25 + 0.6 * cgN.r ) * ( cgGb.g - ceNz.g );
  diffuseColor.rgb *= 1.0 - cgOn * ( 0.12 * cgG0 + 0.13 * ceKol + 0.14 * cgK * ( 0.5 - 0.5 * sin( cgP ) ) + clamp( cgSv, -0.34, 0.42 ) * ( 1.0 - 0.45 * uCeV.x ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, cgG * 0.66, 0.85 * cgH );
  diffuseColor.rgb = mix( diffuseColor.rgb, mix( cgG, vec3( dot( cgG, vec3( 0.333 ) ) ), 0.5 ) * ( 0.62 + 0.85 * cgM.a ), 0.85 * cgS );
  cgX *= 0.035 / max( length( cgX ), 0.2 );
  vec4 cgW = texture2D( uCgM, cgU + vec2( cgX.x / ${PR_L.toFixed(1)}, ( cgX.y + 0.185 * cgX.x ) / ${PR_W.toFixed(1)} ) );
  diffuseColor.rgb *= 1.0 + ( 1.0 - 0.6 * uCeV.x ) * clamp( 0.5 * ( cgS - smoothstep( 0.0, 0.16, cgW.r - cgD ) ) + 3.0 * cgJ * ( cgW.g - cgM.g ), -0.6, 0.5 );
  float cgI = 1.3 * cgH * min( 1.0, 0.5 + vCgE.w ), cgV = max( 0.95 * ceKol * smoothstep( 0.3, 0.72, cgN.r ) * min( 1.0, 2.0 * vCgE.w ), 1.1 * smoothstep( 0.55, 0.95, vCgE.w ) );
  cgV = max( cgV, 0.3 * min( cgK, 1.0 ) * smoothstep( 0.45, 0.75, ceNz.b ) * smoothstep( 0.1, 1.0, - sin( cgP ) ) * min( 1.0, 0.4 + vCgE.w ) );
  ceNeb = smoothstep( 0.2, 0.4, cgV ); ceBla = cgG * ( 0.46 + 0.24 * ceNeb );
  ceVoda = cgOn * max( cgI, cgV );${pr ? PROD_RIM : ''}
}`;
  // the mean of the gravel's picture (js/tex.js tints it per track): the tone of what has no grain
  function ton(t) {
    let c = [0.6, 0.5, 0.395]; const im = t && t.image;
    try { const D = im && (im.data || (im.getContext && im.getContext('2d').getImageData(0, 0, im.width, im.height).data)); if (D && D.length >= 1024) { let r = 0, g = 0, b = 0, n = 0; for (let k = 0; k < D.length; k += 52) { r += D[k]; g += D[k + 1]; b += D[k + 2]; n++; } c = [r / n / 255, g / n / 255, b / n / 255]; } } catch (e) { /* (a picture that cannot be read: the shared one's mean) */ }
    return new THREE.Vector3(c[0], c[1], c[2]);
  }
  // (a function of its own: a material that a track's module keeps then holds these few values, not prod's T and PR with the whole world)
  function naProd(m, U, pr, frag, vk) {
    const prev = m.onBeforeCompile, tn = { value: ton(m.map) }, key = 'cestaProd' + (pr ? 'T' : '') + '|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, U, { uCgA: tn }); if (pr) { sh.uniforms.uPrN = { value: World.prehod.sumTex() }; sh.uniforms.uPrV = U.uCeV; }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aCgS; attribute ${vk} aCgO; attribute vec4 aCgE; varying float vCgS; varying ${vk} vCgO; varying vec4 vCgE;` + (pr ? World.prehod.PC(1) : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvCgS = aCgS; vCgO = aCgO; vCgE = aCgE;' + (pr ? ' vPc = aPc.xyz;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN, uCgM; uniform vec4 uCgK, uCgT, uCeV; uniform vec3 uCgS, uCgA; varying float vCgS; varying ' + vk + ' vCgO; varying vec4 vCgE;' + (pr ? World.prehod.PC(0) + World.prehod.KNJ(World.prehod.srednja()) + World.prehod.BARVA : '')).replace('#include <color_fragment>', '#include <color_fragment>' + frag)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( mix( normal, geometryNormal, 0.8 * ceKol ) );'); };
    m.customProgramCacheKey = () => key; m.userData.ceProd = U; m.bumpMap = null; m.needsUpdate = true;   // (the tile's own light and shade in the place of the old picture's bumps: three fetches less)
  }
  // a mesh of the track's gravel; one that lies in the world as it is
  const jeProd = (m, o, tex, all) => { const a = m.isMesh && !m.isInstancedMesh && m.material; return !!(a && a.isMeshPhongMaterial && a.map && (a.map === tex.makadam || a.userData.wear || (all && a === o.asphaltMat)) && a.vertexColors && m.geometry && m.geometry.attributes.position && m.geometry.attributes.color); };
  const mirna = (m) => { const e = m.matrix.elements; return e[0] === 1 && e[5] === 1 && e[10] === 1 && !e[12] && !e[13] && !e[14]; };
  function prod(o, tex, T) {
    if (!o || !o.root || !tex || !tex.makadam || !T.N || !T.hy) return;
    const M = [], all = T.def.roadSurface === 'makadam'; o.root.traverse((m) => { if (jeProd(m, o, tex, all)) M.push(m); });
    if (!M.length) return;
    const ds = T.ds, N = T.N, near = bliznji(T), rl = T.gl || T.rl, LOW = [], q = { dy: 0, sl: 0 }, relief = T.bankAt && T.bankAt.draw, PR = World.prehod && o.prehod, ko = PR ? 4 : 2;
    const at = (i) => (T.open ? clamp(i, 0, N - 1) : (i + N) % N), low = (i, oo, w) => {   // (the relief's own hollows: how far under its neighbours a metre aside, over 4 cm)
      if (!relief) return 0; const L = LOW[i] || (LOW[i] = Array.from({ length: 13 }, (_, j) => { q.dy = 0; T.bankAt(i * ds, (j / 6 - 1) * w, q); return q.dy; })), f = clamp((oo / w + 1) * 6, 0, 11.999), a = Math.floor(f), h = (j) => L[clamp(j, 0, 12)], st = Math.max(1, Math.round(6 / w)), d = (j) => (h(j - st) + h(j + st)) / 2 - h(j);
      return clamp((d(a) + (d(a + 1) - d(a)) * (f - a)) / 0.04, 0, 1); };
    const mats = new Set();
    for (const m of M) {
      m.updateMatrix(); if (!mirna(m) || m.geometry.attributes.aCgS) continue;
      const P = m.geometry.attributes.position, n = P.count, S = new Float32Array(n), O = new Int16Array(n * ko), E = new Uint8Array(n * 4), Z = PR ? new Int32Array(n).fill(-1) : null; let on = 0, lo = 1e9, hi = -1e9;
      for (let k = 0; k < n; k++) {
        const x = P.getX(k), y = P.getY(k), z = P.getZ(k), i = near(x, y, z); if (i < 0) continue;
        const w = T.wAt(i), dx = x - T.px[i], dz = z - T.pz[i], oo = dx * T.nx[i] + dz * T.nz[i], al = dx * T.tx[i] + dz * T.tz[i], r = rl ? rl[i] : 0, s = i * ds + clamp(al, -ds, ds);
        S[k] = s; O[k * ko] = Math.round(clamp((oo - r) / 16, -1, 1) * 32767); O[k * ko + 1] = Math.round(clamp(r / 16, -1, 1) * 32767);
        E[k * 4] = Math.round(127.5 * (1 + T.tx[i])); E[k * 4 + 1] = Math.round(127.5 * (1 + T.tz[i])); if (s < lo) lo = s; if (s > hi) hi = s;
        if (PR) Z[k] = i * 2 + (oo < 0 ? 0 : 1);   // (the land's colour at every vertex of the mesh: next to one without it the rim would fade to black)
        if (Math.abs(oo) > w + 0.5 || Math.abs(al) > ds * 1.6 || Math.abs(y - T.hy[i]) > 1.2 || !(all || (T.sf && T.sf[i] === 5))) continue;
        const g = Math.abs(T.hy[at(i + 2)] - T.hy[at(i - 2)]) / (4 * ds); on++; if (PR) { O[k * 4 + 2] = Math.round(clamp(PR.W[Z[k] & 1][i] / World.prehod.SIR, 0, 1) * 32767); }
        E[k * 4 + 2] = Math.round(255 * clamp((w + 0.45 - Math.abs(oo)) / 8, 0.004, 1)); E[k * 4 + 3] = Math.round(255 * (1 - 0.58 * sstep(0.025, 0.08, g)) * (0.5 + 0.5 * low(i, oo, w)));
      }
      if (on < 4) continue;
      if (!T.open && hi - lo > T.len / 2) for (let k = 0; k < n; k++) if (S[k] < T.len / 2) S[k] += T.len;   // (a chunk across the lap's seam)
      const B = THREE.BufferAttribute; m.geometry.setAttribute('aCgS', new B(S, 1)); m.geometry.setAttribute('aCgO', new B(O, ko, true)); if (PR) { const aC = new B(new Uint8Array(n * 4), 4, true); m.geometry.setAttribute('aPc', aC); PR.robovi.push({ m, mt: m.material, rama: true, I: Z, aC }); } m.geometry.setAttribute('aCgE', new B(E, 4, true)); mats.add(m.material);
    }
    if (!mats.size) return;
    const K = PROD[T.def.id] || [0.7], rc = typeof Render !== 'undefined' && Render.ext && Render.ext.cesta, U = { uCeN: { value: noiseTex() }, uCgM: { value: prodTex() }, uCgK: { value: new THREE.Vector4(K[0], K[1] || 1, K[2] || 1, K[3] || 1) }, 
      uCgT: rc && rc.K && rc.K.prod ? rc.K.prod.uT : { value: new THREE.Vector4(1, 1, 1, 1) }, uCgS: rc ? rc.U.S : { value: new THREE.Vector3(0.3, 0.8, 0.5) }, uCeV: mokro() }, frag = PROD_FRAG(PR), vk = PR ? 'vec4' : 'vec2';
    for (const m of mats) naProd(m, U, !!PR, frag, vk);
  }

  /* the lowest tier (NIZKA) keeps the builder's gravel and its bumps and takes the crumpling alone (30. 12. 2026): the wheels' two tracks and
     the washboard, from sines of the road's own metres: one attribute (metres along, from the driven line, from the edge; 0: not the
     road), no picture read, no mesh and no vertex more */
  const NIZ_FRAG = `
if ( vCgN.z > 0.0 ) {
  float cnS = vCgN.x, cnO = vCgN.y, cnB = uCgT.w * min( 1.0, vCgN.z * 1.6 ), cnW = 0.5 + 0.5 * sin( cnS * 0.093 + 1.3 * sin( cnS * 0.037 ) + 0.5 * cnO );
  float cnA = abs( cnO + 0.16 * sin( cnS * 0.31 ) + 0.09 * sin( cnS * 0.83 + 1.0 ) ) - 0.78, cnR = exp( - 9.0 * cnA * cnA ), cnP = cnS * 5.24 + 0.63 * cnO + 1.5 * sin( cnS * 0.41 + cnO * 0.9 ) + 0.7 * sin( cnO * 2.3 - cnS * 0.67 );
  float cnK = uCgK.w * cnW * ( 0.45 + 0.55 * cnR ) * ( 1.0 - smoothstep( 0.16, 0.42, fwidth( cnS ) ) );
  diffuseColor.rgb *= 1.0 - cnB * ( 0.16 * uCgK.z * cnR * ( 0.55 + 0.45 * sin( cnS * 0.21 + 2.0 ) ) + 0.23 * cnK * cos( cnP + 0.6 ) + 0.05 * cnK );
}`;
  function prodNizka(o, tex, T) {
    if (!o || !o.root || !tex || !tex.makadam || !T.N || !T.hy) return;
    const M = [], all = T.def.roadSurface === 'makadam', ds = T.ds, near = bliznji(T), rl = T.gl || T.rl, mats = new Set();
    o.root.traverse((m) => { if (jeProd(m, o, tex, all)) M.push(m); });
    for (const m of M) {
      m.updateMatrix(); if (!mirna(m) || m.geometry.attributes.aCgN) continue;
      const P = m.geometry.attributes.position, n = P.count, A = new Float32Array(n * 3); let lo = 1e9, hi = -1e9, on = 0;
      for (let k = 0; k < n; k++) {
        const x = P.getX(k), y = P.getY(k), z = P.getZ(k), i = near(x, y, z); if (i < 0) continue;
        const w = T.wAt(i), dx = x - T.px[i], dz = z - T.pz[i], oo = dx * T.nx[i] + dz * T.nz[i], al = dx * T.tx[i] + dz * T.tz[i], s = i * ds + clamp(al, -ds, ds);
        A[k * 3] = s; A[k * 3 + 1] = oo - (rl ? rl[i] : 0); if (s < lo) lo = s; if (s > hi) hi = s;
        if (Math.abs(oo) > w + 0.5 || Math.abs(al) > ds * 1.6 || Math.abs(y - T.hy[i]) > 1.2 || !(all || (T.sf && T.sf[i] === 5))) continue;
        on++; A[k * 3 + 2] = Math.max(0.01, w + 0.1 - Math.abs(oo));
      }
      if (!T.open && hi - lo > T.len / 2) for (let k = 0; k < n; k++) if (A[k * 3] < T.len / 2) A[k * 3] += T.len;   // (a chunk across the lap's seam)
      m.geometry.setAttribute('aCgN', new THREE.BufferAttribute(A, 3)); if (on) mats.add(m.material);   // (on every mesh of the gravel, so that js/telefon-spoj.js joins them as before)
    }
    const K = PROD[T.def.id] || [0.7], rc = typeof Render !== 'undefined' && Render.ext && Render.ext.cesta;
    const U = { uCgK: { value: new THREE.Vector4(K[0], K[1] || 1, K[2] || 1, K[3] || 1) }, uCgT: rc && rc.K && rc.K.prod ? rc.K.prod.uT : { value: new THREE.Vector4(1, 1, 1, 1) } };
    for (const m of mats) naNizko(m, U);
  }
  function naNizko(m, U) {
    const prev = m.onBeforeCompile, key = 'cestaProdN|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCgN; varying vec3 vCgN;').replace('#include <project_vertex>', '#include <project_vertex>\nvCgN = aCgN;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uCgK, uCgT; varying vec3 vCgN;').replace('#include <color_fragment>', '#include <color_fragment>' + NIZ_FRAG); };
    m.customProgramCacheKey = () => key; m.userData.ceProdN = U; m.needsUpdate = true;
  }

  /* ---- at the end of a world's build (World's finish): the track's road and paint take their worn materials ---- */
  function finish(o, tex, T) {
    let cfg = T && T.def && nastavitve(T.def, !!T.open); if (cfg && !staro(T.def)) cfg = poStanju(cfg, stanje(T.def, !!T.open)); o.cesta = null;
    if (T && T.def && !staro(T.def)) prod(o, tex, T); else if (T && T.def && !mirujoca(T.def)) prodNizka(o, tex, T);
    if (!cfg || !o || !o.root || !o.asphaltMat || !o.asphaltMat.isMeshLambertMaterial || !tex || !tex.asphalt || o.asphaltMat.map !== tex.asphalt) return;
    if (cfg.samo && Object.prototype.hasOwnProperty.call(o.asphaltMat, 'onBeforeCompile')) return;   // (a builder with a street's shader of its own)
    const N = T.N, ds = T.ds, open = T.open, HY = (i) => T.hy[i];
    let seed = 0; for (const ch of String(T.def.id)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const near = bliznji(T);
    const rows = new Array(N);   // (the road's surface as the builder laid it, per sample: [offset, height, offset, height ...]; a banked bend's too)
    // the builder's road UVs: nearly every vertex where its UV says, between the samples too (Pikes Peak's mesh holds its patches, crack
    // seals and paint, draped between the rows; a chunk that holds a side road's mouth has that street's own UVs on it: Chapman's, Los Caracoles')
    const naCesti = (P, UV, k) => {
      const f = UV.getY(k) * TILE / ds, i0 = Math.floor(f + 1e-4), t = Math.max(0, f - i0), i = open ? i0 : ((i0 % N) + N) % N, j = open ? i + 1 : (i + 1) % N; if (i < 0 || i >= N || (t > 0.02 && j >= N)) return false;
      const q = t > 0.02 ? j : i, tt = t > 0.02 ? t : 0, L = (A) => A[i] + (A[q] - A[i]) * tt, oo = UV.getX(k) * TILE - lerp(T.wAt(i), T.wAt(q), tt), dx = P.getX(k) - (L(T.px) + L(T.nx) * oo), dz = P.getZ(k) - (L(T.pz) + L(T.nz) * oo);
      return dx * dx + dz * dz <= 0.01; };
    const isRoad = (g) => {
      const P = g.attributes.position, UV = g.attributes.uv; if (!P || !UV || P.count < 4) return false;
      const st = Math.max(1, Math.floor(P.count / 48)); let n = 0, ok = 0; for (let k = 0; k < P.count; k += st) { n++; if (naCesti(P, UV, k)) ok++; }
      return n >= 4 && ok >= (cfg.samo ? 0.7 : 0.8) * n; };   // (Luanda's chunks hold the side streets' strips too, a fifth of their vertices)
    /* what else lies in the road's own meshes (Luanda's side streets and its other carriageway): strips with their own UVs, which know nothing
       of this road's width and edges. Strip by strip, by isRoad's own measure; theirs go TUJ tiles aside (the picture repeats: it looks the
       same) and the shader (V.tuj) lays no edge, no dust by it and no land's rim there */
    const tuji = (g) => {
      const P = g.attributes.position, UV = g.attributes.uv, ix = g.index, n = P.count, up = new Int32Array(n), f = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
      for (let k = 0; k < n; k++) up[k] = k;
      for (let k = 0, m = ix ? ix.count : n; k < m; k += 3) { const a = f(ix ? ix.getX(k) : k); up[f(ix ? ix.getX(k + 1) : k + 1)] = a; up[f(ix ? ix.getX(k + 2) : k + 2)] = a; }
      const S = new Int32Array(n), K = new Int32Array(n); for (let k = 0; k < n; k++) { const a = f(k); S[a]++; if (naCesti(P, UV, k)) K[a]++; }
      let nt = 0; for (let k = 0; k < n; k++) { const a = f(k); if (K[a] < 0.5 * S[a]) nt++; }
      if (!nt) return 0; const U2 = UV.clone(); for (let k = 0; k < n; k++) { const a = f(k); if (K[a] < 0.5 * S[a]) U2.setX(k, UV.getX(k) + TUJ); }
      g.setAttribute('uv', U2); return nt; };
    const addRows = (g) => { const P = g.attributes.position, UV = g.attributes.uv, PA = g.attributes.paint;
      for (let k = 0; k < P.count; k++) { const f = UV.getY(k) * TILE / ds, i0 = Math.round(f), i = open ? i0 : ((i0 % N) + N) % N; if (i < 0 || i >= N || Math.abs(f - i0) > 0.02 || (PA && PA.getX(k) > 0.01)) continue;   // (the asphalt's own rows)
        const oo = UV.getX(k) * TILE - T.wAt(i), y = P.getY(k), r = rows[i] || (rows[i] = []); let q = 0;
        if (Math.abs(oo) > T.wAt(i) + 0.01) continue;
        while (q < r.length && Math.abs(r[q] - oo) > 0.004) q += 2;
        if (q === r.length) r.push(oo, y); else if (y < r[q + 1]) r[q + 1] = y; } };   // (a patch laid over the road in the same mesh: the lower one is the road)
    const roadY = (i, oo) => { const r = rows[i]; if (!r) return T.hy[i] + 0.02;
      let a = -1, b = -1;   // (the row's neighbours left and right of the offset)
      for (let q = 0; q < r.length; q += 2) { if (r[q] <= oo && (a < 0 || r[q] > r[a])) a = q; if (r[q] >= oo && (b < 0 || r[q] < r[b])) b = q; }
      if (a < 0) return r[b + 1]; if (b < 0 || a === b) return r[a + 1];
      return lerp(r[a + 1], r[b + 1], (oo - r[a]) / (r[b] - r[a])); };
    // a vertex: 1 paint on the road's surface (bright, within the width, at the road's height), 2 bright but elsewhere, 0 anything else
    const kind = (P, C, k) => {
      const bright = Math.max(C.getX(k), C.getY(k), C.getZ(k)) >= 0.86, x = P.getX(k), y = P.getY(k), z = P.getZ(k), i = near(x, y, z); if (i < 0) return bright ? 2 : 0;
      const oo = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
      if (Math.abs(oo) > T.wAt(i) + 0.05 || Math.abs(al) > ds * 1.5) return bright ? 2 : 0;
      const j = al >= 0 ? (open ? Math.min(N - 1, i + 1) : (i + 1) % N) : (open ? Math.max(0, i - 1) : (i + N - 1) % N), dy = y - lerp(roadY(i, oo), roadY(j, oo), Math.min(1, Math.abs(al) / ds));
      return dy >= -0.08 && dy <= 0.12 ? (bright ? 1 : 0) : (bright ? 2 : 0); };   // (a marking laid level over a metre or two of a slope is that far off the road)
    // the lines' mesh: nearly half of it or more is paint on the road and nothing else in it is as bright (the shader wears only the bright:
    // the mesh may hold more, Chapman's gutters). A quick look at 8 vertices first: most meshes of plain colours are no lines at all
    const isPaint = (g) => {
      const P = g.attributes.position, C = g.attributes.color; if (!P || !C || P.count < 4) return false;
      let n = 0, on = 0, off = 0;
      for (let k = 0, st = Math.max(1, Math.floor(P.count / 8)); k < P.count; k += st) if (kind(P, C, k) === 1) on++;
      if (on < 2) return false;
      on = 0;
      for (let k = 0, st = Math.max(1, Math.floor(P.count / 240)); k < P.count; k += st) { const q = kind(P, C, k); n++; if (q === 1) on++; else if (q === 2) off++; }
      return on >= 0.4 * n && off <= 0.03 * n; };
    const AC = o.asphaltMat.color, under = [TONE[0] * AC.r * 0.8, TONE[1] * AC.g * 0.8, TONE[2] * AC.b * 0.8];
    const pm = new Map(), info = { id: T.def.id, asfalt: 0, barva: 0, rob: 0 }, road = [], cand = [], shoulder = [];
    o.root.traverse((m) => {   // first the road (the lines are measured against it)
      if (!m.isMesh || !m.geometry || !m.geometry.attributes || Array.isArray(m.material) || !m.material) return;
      const mt = m.material;
      if (mt === o.asphaltMat) { if (isRoad(m.geometry)) { addRows(m.geometry); road.push(m); } }
      else if (mt.isMeshLambertMaterial && mt.vertexColors && !mt.map && !mt.transparent && !mt.userData.cesta && cfg.barva > 0) cand.push(m);
      else if (cfg.rob > 0 && tex.makadam && mt.map === tex.makadam && mt.vertexColors && m.geometry.attributes.uv && m.geometry.attributes.color) shoulder.push(m);
    });
    if (!road.length) { o.cesta = info; return; }
    /* ---- the edge (cfg.rob; an open road): where along the road, left and right, the asphalt's edge is broken (0-15), and the tint of
       the shoulder's gravel there. The builders' shoulder strips are found as the road is: the meshes with the shared gravel texture
       whose inner edge lies on the road's (u = 0 there, v = metres along / their tile): their colour there is the tint, their UVs' scale
       the texture's (the gravel in the bites is the shoulder's own, laid on as beside the road). No shoulder mesh at all (Livorno): the
       verge's soil, cfg.bankina, all along. The edge stays the builder's (clean) on the bridges and in the galleries (def.bridges,
       def.loopBridge, def.galleries: metres after the start line), across the side roads' mouths (T.stubs: World.api.stubGeo's mouths)
       and wherever the builder says (o.cestaRob: [from, to (the track's own metres), side (-1 left, 1 right, 0 both)]) ---- */
    const robData = () => {
      const len = T.len, has = [new Uint8Array(N), new Uint8Array(N)], tint = new Float32Array(N * 3), cnt = new Uint16Array(N), uvs = [1 / 4, 1 / 6], C3 = [0, 0, 0];
      let found = 0;
      for (const m of shoulder) {
        const g = m.geometry, P = g.attributes.position, UV = g.attributes.uv, C = g.attributes.color;
        // the strip's scale along the road: from the vertices at u = 0 whose nearest sample is plainly theirs
        const est = [];
        for (let k = 0, st = Math.max(1, Math.floor(P.count / 400)); k < P.count && est.length < 60; k += st) {
          if (Math.abs(UV.getX(k)) > 1e-4 || UV.getY(k) < 4) continue;
          const x = P.getX(k), y = P.getY(k), z = P.getZ(k), i = near(x, y, z); if (i < 8) continue;
          const oo = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
          if (Math.abs(Math.abs(oo) - T.wAt(i)) < 0.03 && Math.abs(al) < 0.05) est.push(UV.getY(k) / (i * ds));
        }
        if (est.length < 6) continue;
        est.sort((a, b) => a - b); const sv = est[est.length >> 1]; if (!(sv > 0.01 && sv < 2)) continue;
        let su = 0, nu = 0;
        for (let k = 0; k < P.count; k++) {
          const u = UV.getX(k), f = UV.getY(k) / (sv * ds), i0 = Math.round(f); if (Math.abs(f - i0) > 0.02) continue;
          const i = open ? i0 : ((i0 % N) + N) % N; if (i < 0 || i >= N) continue;
          const x = P.getX(k), z = P.getZ(k), w = T.wAt(i), oo = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
          if (Math.abs(al) > 0.05 || Math.abs(P.getY(k) - roadY(i, oo < 0 ? -w : w)) > 0.08) continue;
          const e = Math.abs(oo) - w;
          if (Math.abs(u) <= 1e-4 && Math.abs(e) < 0.03) { has[oo < 0 ? 0 : 1][i] = 1; tint[i * 3] += C.getX(k); tint[i * 3 + 1] += C.getY(k); tint[i * 3 + 2] += C.getZ(k); cnt[i]++; }
          else if (u > 0.02 && e > 0.2 && e < 2 && nu < 400) { su += u / e; nu++; }
        }
        if (nu) { uvs[0] = su / nu; uvs[1] = sv; found++; }
      }
      // the tint: the shoulder's own where there is one, the nearest one's where a sample has none, else the track's (cfg.bankina)
      let n = 0;
      for (let i = 0; i < N; i++) if (cnt[i]) { for (let c = 0; c < 3; c++) { tint[i * 3 + c] /= cnt[i]; C3[c] += tint[i * 3 + c]; } n++; }
      const B = cfg.bankina || (n ? [C3[0] / n, C3[1] / n, C3[2] / n] : cfg.lomi ? ZEMLJA : [0.62, 0.6, 0.55]);   // (lomi: a road whose broken edge lies on bare earth, no shoulder of stones: the earth's colour)
      if (!found) { has[0].fill(1); has[1].fill(1); }
      for (let i = 0, last = -1; i < N; i++) { if (cnt[i]) { last = i; continue; } const j = last >= 0 && i - last <= 6 ? last : -1; for (let c = 0; c < 3; c++) tint[i * 3 + c] = j >= 0 ? tint[j * 3 + c] : B[c]; }
      const clean = cisto(T, o);
      const on = [new Uint8Array(N), new Uint8Array(N)]; let n1 = 0;   // (per side and sample: the edge broken there; profil() eases it in and out)
      for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (has[si][i] && !clean[si][i]) { on[si][i] = 1; n1++; }
      info.rob = Math.round(n1 / (2 * N) * 100);   // (for the tests: the share of the road's two edges that is broken, %)
      return { tint, on, uv: uvs, tex: tex.makadam, shoulders: found, bankina: B };
    };
    // a line's place on the road, for the paint's shader (a road with an edge): per vertex [metres along, metres from the road's left edge],
    // as the road's own UVs (x 8) are; a vertex that is not on the road's surface: the road's middle (nothing breaks off there)
    const soAttr = (g) => {
      const P = g.attributes.position, n = P.count, A = new Float32Array(n * 2), len = T.len; let lo = 1e9, hi = -1e9, mid = false;
      for (let k = 0; k < n; k++) {
        const x = P.getX(k), y = P.getY(k), z = P.getZ(k), i = near(x, y, z); if (i < 0) { A[k * 2 + 1] = T.wAt(0); continue; }
        const w = T.wAt(i), oo = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
        const onRoad = Math.abs(oo) <= w + 0.05 && Math.abs(al) <= ds * 1.5 && Math.abs(y - roadY(i, oo)) <= 0.15, sv = i * ds + (onRoad ? al : 0);
        A[k * 2] = sv; A[k * 2 + 1] = w + (onRoad ? oo : 0); if (sv < lo) lo = sv; if (sv > hi) hi = sv; if (sv > len * 0.25 && sv < len * 0.75) mid = true;
      }
      if (!open && !mid && hi - lo > len / 2) for (let k = 0; k < n; k++) if (A[k * 2] < len / 2) A[k * 2] += len;   // (a chunk across the lap's seam: its metres run on, as the road's UVs do)
      g.setAttribute('ceSO', new THREE.BufferAttribute(A, 2));
    };
    const lines = cand.filter((m) => isPaint(m.geometry));
    // a road outside the table: how far in its edge may be nibbled: the asphalt outside the outermost line (no line: the row's whole rob)
    const prostor = () => { const L = [];
      for (const m of lines) { const P = m.geometry.attributes.position, C = m.geometry.attributes.color;
        for (let k = 0, st = Math.max(1, Math.floor(P.count / 60)); k < P.count; k += st) {
          if (kind(P, C, k) !== 1) continue;
          const x = P.getX(k), z = P.getZ(k), i = near(x, P.getY(k), z); if (i < 0) continue;
          const w = T.wAt(i), e = w - Math.abs((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]); if (e > -0.05 && e < 0.4 * w) L.push(e); } }
      return L.length < 12 ? cfg.rob : L.sort((a, b) => a - b)[Math.floor(L.length * 0.04)] - 0.03; };
    let rob = cfg.rob > 0 && tex.makadam ? robData() : null;
    if (cfg.samo && rob) {
      if (!cfg.lomi) cfg.rob = Math.min(cfg.rob, prostor()); else { cfg.rob = Math.max(cfg.rob, Math.min(0.55, prostor() + 0.08 + 0.12 * cfg.kRaz)); cfg.robV = cfg.rob + 0.28; }   // (lomi: a road so worn that its edge breaks off with the line, like the confirmed rows)
      if (rob.shoulders || cfg.lomi) { const f = cfg.lomi ? 0.8 : 0.5; cfg.prah = NEVT.map((c, k) => clamp((1 - f) * c + f * GRUSC[k] * rob.bankina[k], 0, 1)); }   // (the dust off the shoulder's own gravel, half of it; most of it on a broken edge)
      if (!(rob.shoulders || cfg.lomi) || cfg.rob < 0.07) { rob = null; info.rob = 0; }
    }
    // the cracks: not on a road whose builder wants none (def.roadWear 0, o.wearBare most of the way: World's roadWear leaves it alone too)
    const golo = T.def.roadWear === 0 || (!!o.wearBare && [0.1, 0.3, 0.5, 0.7, 0.9].filter((f) => o.wearBare(f * T.len)).length > 2);
    const ozka = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => T.wAt(Math.floor(f * (N - 1)))).sort((a, b) => a - b)[2] < 2.5;   // (one lane: the wheels run either side of the road's middle)
    const live = !staro(T.def), sir = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => 2 * T.wAt(Math.floor(f * (N - 1)))).sort((a, b) => a - b)[2];   // (sir: the road's usual width; the atlas's tile across it: one, or two on a wide circuit)
    const V = { paint: road.some(m => !!m.geometry.attributes.paint), rob, hitro: live,
      raz: live ? { k: golo ? 0 : cfg.kRaz, pas: cfg.samo && ozka ? 1 : 0, stik: golo || ozka || !cfg.kRaz ? 0 : 0.32, zap: golo || !cfg.kRaz ? 0 : cfg.vrsta === 'dirka' ? 0.4 * cfg.kRaz : 0.1 + 0.42 * cfg.kRaz, pol: ozka ? 0 : sir > 9 ? sir / 2 : sir } : null };
    /* where the rain stays, sample by sample: from the surface as built (a banked bend's or a crowned road's lower side) and the road's fall
       along; where the model is flat across, a road's usual shape: straight on a crown (both edges low), in a bend its inside low (a guess,
       »domneva«). On a slope the water runs off: less of it from 2 % on, a third from 7 %; in a dip of the road (its height against 24 m
       either way) it gathers. Under a gallery's roof (def.galleries) none */
    const gal = (T.def.galleries || []).map(([a, b]) => [(T.startS || 0) + a, (T.startS || 0) + b]);
    const prostorVode = (i) => { if (gal.some(([a, b]) => i * ds > a && i * ds < b)) return [0, 0, 0, 1]; const w = T.wAt(i), a = roadY(i, -0.9 * w), b = roadY(i, 0.9 * w), m = Math.max(1, Math.round(24 / ds)), j = (q) => (open ? clamp(q, 0, N - 1) : (q + N) % N), c = (b - a) / (1.8 * w), kr = T.k ? clamp(T.k[i] * 45, -1, 1) : 0;   // (c > 0: the left side is the lower)
      const n = clamp(c * 22 + (Math.abs(c) < 0.008 ? -kr : 0), -1, 1), g = Math.abs(T.hy[j(i + m)] - T.hy[j(i - m)]) / (2 * m * ds), stoji = 1 - 0.58 * sstep(0.025, 0.08, g), kot = sstep(0.12, 0.7, (T.hy[j(i + m)] + T.hy[j(i - m)]) / 2 - T.hy[i]);
      return [clamp((0.62 + 0.38 * n) * stoji + 0.4 * kot, 0, 1), clamp((0.62 - 0.38 * n) * stoji + 0.4 * kot, 0, 1), clamp((1 - 0.55 * sstep(0.02, 0.06, Math.abs(c))) * stoji + 0.4 * kot, 0, 1)]; };
    if (live) for (const m of road) info.tuji = (info.tuji || 0) + tuji(m.geometry);
    V.tuj = info.tuji ? 1 : 0;
    V.pr = live && open && o.prehod && World.prehod ? 1 : 0;   // (a circuit's edge stays neat: only the ground beside it)
    const P = profil(T, cfg, seed, V.rob, live ? prostorVode : null, V.pr ? o.prehod : null), rm = roadMat(o.asphaltMat, T, cfg, P, V); if (o.ownTex) o.ownTex.push(P.tex);
    const R = V.rob && (!cfg.samo || cfg.lomi);   // (the paint breaks off with the edge: only where the edge goes deeper than the line)
    for (const m of road) { m.material = rm; info.asfalt++; }
    if (V.raz) o.root.traverse((m) => { if (m.isMesh && m.material.userData && m.material.userData.beton && m.geometry.attributes.uv) vodaMat(m.material, rm.userData.ceU, V); });
    for (const m of lines) {
      const mt = m.material; let c = pm.get(mt); if (!c) pm.set(mt, c = paintMat(mt, cfg, under, R ? rm.userData.ceU : null, V));
      if (R) soAttr(m.geometry);
      m.material = c; info.barva++;
    }
    o.cesta = info;   // (for the tests: how many meshes took each look)
    o.cestaMat = rm; o.cestaRobData = V.rob;
  }

  /* ---- side roads for the look only (package E, docs/realizem/paket-e.md) ----
     ceste: the generator's rows [s, side, class (0 a driveway or a track, 1 a street, 2 tertiary, 3 secondary or a main road), width (m),
     one-way, end (0 fades into the terrain, 1 joins another of these roads, 2 sinks into the terrain: on a cross slope, where a strip level
     across would stand above the ground and end in a wall, the last 26 m take the ground's own tilt and the end goes under it), [x, z, …], optional sign (OpenStreetMap's, at the mouth:
     across would stand above the ground and end in a wall, the last 26 m take the ground's own tilt and the end goes under it), [x, z, …],
     optional: a number is the sign (OpenStreetMap's, at the mouth: 1 a stop line, 2 a give-way line, 3 no paint; missing or 0: by the class),
     a list is the colour over the asphalt texture (six numbers: then also the middle's)]; the side and the place of the mouth are taken
     from the geometry. Nothing here is part of the track's model: nobody drives on these strips (the barrier on the fence line stays),
     they are the picture of a junction. Two phases, as a builder needs them:
       const SC = stranske(T, ceste, { tla, rob, ton })   // measures: the mouths, the strips' rows and heights
       SC.tek(si, bit, c0, c1)        // the wall (bit 1) and the edge line (bit 2) in runs that stop at the openings (fractional stations)
       SC.ustja, SC.krogi             // the mouths for the road's shader (out.cestaRob), circles that keep the trees off
       SC.robovi(gv, c0, c1, barva)   // the strips' shoulders into the verges' chunk (the ground's colour and material)
       SC.asfalt(RB, barva)           // the strips: a few meshes for a clone of the asphalt's material
       SC.predmeti(get)               // a row of orange posts across each opening on the fence line and the paint; returns the posts' count
     o: tla(x, z) the ground's height; rob(i, side, d) the verge's height above the road at the sample i, d metres from the centre line;
     ton(i) the main asphalt's tone at its edge; odprta: the track is not a lap; drzava: the lines' rules (CRTE); barva: false leaves
     the mouths without paint (a country whose rules were not found: no stop line and no triangles) */
  // tracks with a broad gravel shoulder: there a side road's pale strip lies in the shoulder's own dust, darker and without a hard edge (the share, 0..1), its own tone from the fence line on
  const USTJE_PRAH = { mapileng: 1 };
  function stranske(T, ceste, o) {
    o = o || {};
    const N = T.N, ds = T.ds, L = T.len, px = T.px, pz = T.pz, nx = T.nx, nz = T.nz, hy = T.hy, tla = o.tla, rob = o.rob || null, ton = o.ton || (() => 0.8), odprta = !!o.odprta;
    const C = Object.assign({}, PRIVZETO, CRTE[o.drzava] || CRTE.Italija), wrap = (i) => ((i % N) + N) % N, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const lev = !!(T.def && T.def.leftHand) || LEVO.has(o.drzava);   // (the traffic keeps left: the entering lane of a side road is its left half)
    const hsh = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    // the main road: the nearest point of its centre line (the samples in a grid, both segments at each sample)
    const CELL = 24, grid = new Map(), key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
    for (let i = 0; i < N; i++) { const k = key(Math.floor(px[i] / CELL), Math.floor(pz[i] / CELL)); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(i); }
    const Q = { i: -1, t: 0, d: 1e9, lat: 1, w: 0, h: 0, bar: 0 };
    const mr = (x, z) => {
      const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let bd = 1e18, bi = -1, bt = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const c = grid.get(key(cx + a, cz + b)); if (!c) continue;
        for (let n = 0; n < c.length; n++) for (let k = 0; k < 2; k++) {
          const i0 = k ? (c[n] + N - 1) % N : c[n], i1 = (i0 + 1) % N; if (odprta && !i1) continue;
          const ax = px[i0], az = pz[i0], ex = px[i1] - ax, ez = pz[i1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), qx = ax + ex * t - x, qz = az + ez * t - z, d2 = qx * qx + qz * qz;
          if (d2 < bd) { bd = d2; bi = i0; bt = t; }
        }
      }
      if (bi < 0) { Q.i = -1; Q.d = 1e9; return Q; }
      const j = (bi + 1) % N;
      Q.lat = (x - lerp(px[bi], px[j], bt)) * lerp(nx[bi], nx[j], bt) + (z - lerp(pz[bi], pz[j], bt)) * lerp(nz[bi], nz[j], bt) >= 0 ? 1 : -1;
      Q.i = bi; Q.t = bt; Q.d = Math.sqrt(bd); Q.w = lerp(T.wAt(bi), T.wAt(j), bt); Q.h = lerp(hy[bi], hy[j], bt);
      Q.bar = Q.lat > 0 ? lerp(T.br[bi], T.br[j], bt) : lerp(T.bl[bi], T.bl[j], bt);
      return Q;
    };
    // the openings: per side the samples' flags (bit 1 the wall, bit 2 the edge line) and the fractional ends beside them
    const rez = [new Uint8Array(N), new Uint8Array(N)], nan = () => new Float32Array(N).fill(NaN), kA = [[nan(), nan()], [nan(), nan()]], kB = [[nan(), nan()], [nan(), nan()]];
    const odpri = (si, bit, fa, fb) => {
      let a = Math.ceil(fa), b = Math.floor(fb); if (a > b) a = b = Math.round((fa + fb) / 2);
      for (let i = a; i <= b; i++) rez[si][wrap(i)] |= bit;
      kA[bit - 1][si][wrap(a - 1)] = clamp(fa - (a - 1), 0.001, 1); kB[bit - 1][si][wrap(b + 1)] = clamp(b + 1 - fb, 0.001, 1);
    };
    // runs of stations for the samples c0 … c1 (a chunk; c1 is the next chunk's first sample): a run stops at an opening with the
    // fractional station of its end (run.z0, run.z1: the run begins, ends at an opening) and never begins at c1
    const tek = (si, bit, c0, c1) => {
      const runs = [], A = kA[bit - 1][si], B = kB[bit - 1][si], F = rez[si]; let run = null;
      for (let ii = c0; ii <= c1; ii++) {
        const i = ii % N;
        if (F[i] & bit) { run = null; continue; }
        if (!run) { if (ii === c1) break; run = []; runs.push(run); if (B[i] > 0) { run.push(ii - B[i]); run.z0 = true; } }
        run.push(ii);
        if (A[i] > 0 && ii < c1) { run.push(ii + A[i]); run.z1 = true; run = null; }
      }
      return runs.filter(r => r.length > 1);
    };
    // (o.vrata: a track's closed gates in its barrier, [metre, side (-1 left, 1 right), half its width]: the drawn barrier stops there as at a
    // mouth, flag 4 beside it: the track's world draws the gate; the barrier of the track's model stays)
    for (const [m, s, h] of o.vrata || []) { const si = s > 0 ? 1 : 0; odpri(si, 1, (m - h) / ds, (m + h) / ds); for (let i = Math.ceil((m - h) / ds); i <= Math.floor((m + h) / ds); i++) rez[si][wrap(i)] |= 4; }
    const hs = (px[1] - px[0]) * nz[0] - (pz[1] - pz[0]) * nx[0], E = [-1, -0.5, 0, 0.5, 1], R = [], ustja = [], krogi = [];
    for (let ri = 0; ri < ceste.length; ri++) {
      const c = ceste[ri], razred = c[2], hw = Math.max(1.2, c[3] / 2), eno = !!c[4], konec = c[5], xy = c[6], znak = typeof c[7] === 'number' ? c[7] : 0, np = xy.length >> 1; if (np < 2) continue;
      const cum = [0]; for (let k = 1; k < np; k++) cum.push(cum[k - 1] + Math.hypot(xy[2 * k] - xy[2 * k - 2], xy[2 * k + 1] - xy[2 * k - 1]));
      const U = cum[np - 1];
      const at = (u) => { let k = 1; while (k < np - 1 && cum[k] < u) k++; const a = k - 1, t = (u - cum[a]) / (cum[k] - cum[a] || 1); return [xy[2 * a] + (xy[2 * k] - xy[2 * a]) * t, xy[2 * a + 1] + (xy[2 * k + 1] - xy[2 * a + 1]) * t]; };   // (the end segments carry on straight)
      const win = Math.max(1, 1.2 * hw), nrm = (u) => { const a = at(u - win), b = at(u + win), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return hs > 0 ? [-dz / l, dx / l] : [dz / l, -dx / l]; };   // (the right-hand normal, as the main road's)
      const ins = (p) => { mr(p[0], p[1]); return Q.d <= Q.w - 0.15; };   // (on the main asphalt: the strip laps 0.15 m over its edge)
      const bis = (f, lo, hi) => { for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return hi; };   // (f holds at lo, not at hi)
      // where the centre leaves the main asphalt
      const fc = (m) => ins(at(m)); let uc;
      if (fc(0)) { let u = 0; const lim = Math.min(U, 30); while (u < lim && fc(u + 0.25)) u += 0.25; if (u >= lim) continue; uc = bis(fc, u, u + 0.25); }
      else { let u = 0; while (u > -25 && !fc(u - 0.25)) u -= 0.25; if (u <= -25) continue; uc = bis(fc, u - 0.25, u); }
      { const p = at(uc + 0.5); mr(p[0], p[1]); } const side = Q.lat, si = side > 0 ? 1 : 0;
      // the end: the polyline's, or short of another part of the lap (its verge stays whole)
      let uEnd = U, far = false;
      for (let u = uc + 4; u <= U; u += 1) { const p = at(u); mr(p[0], p[1]); if (Q.d > Q.bar + hw + 5) far = true; else if (far && Q.d < Q.bar + hw + 3.5) { uEnd = u - 1; break; } }
      if (uEnd - uc < 8) continue;
      // five columns across, flared at the mouth; each column begins at its own (outermost) crossing of the main road's edge
      const F = razred ? 1.5 : 1, X = razred ? 5 : 3.5, hwf = (u) => { const k = 1 - Math.min(1, Math.max(0, u - uc) / X); return hw + F * k * k; };
      const P = (u, e) => { const a = at(u), n = nrm(u), k = e * hwf(u); return [a[0] + n[0] * k, a[1] + n[1] * k]; };
      const top = Math.min(uEnd - 0.5, uc + 25), u0 = [];
      for (let k = 0; k < 5; k++) { const e = E[k], f = (m) => ins(P(m, e)); let u = top; if (f(u)) break; while (u > uc - 25 && !f(u - 0.25)) u -= 0.25; if (u <= uc - 25) break; u0.push(bis(f, u - 0.25, u)); }
      if (u0.length < 5) continue;
      // (def.ustje: a track with a fork at a shallow angle gives its roads more than 30 m to the fence line: Chamarel, 3091 m)
      // the opening in the wall: where the two edges cross the fence line; the gap in the edge line: the mouth's two corners
      const fen = (k) => { const e = E[k], f = (m) => { const p = P(m, e); mr(p[0], p[1]); return Q.d <= Q.bar + 0.3; }; let u = u0[k]; const lim = Math.min(uEnd - 0.5, u0[k] + ((T.def && T.def.ustje) || 30)); while (u < lim && f(u + 0.25)) u += 0.25; if (u >= lim) return NaN; const p = P(bis(f, u, u + 0.25), e); mr(p[0], p[1]); return Q.lat === side ? Q.i + Q.t : NaN; };
      const idx = (p) => { mr(p[0], p[1]); return Q.i + Q.t; }, span = (a, b, m) => { if (b - a > N / 2) b -= N; else if (a - b > N / 2) b += N; return a < b ? [a - m, b + m] : [b - m, a + m]; };
      const wa = fen(0), wb = fen(4); if (!(wa === wa && wb === wb)) continue;
      const zid = span(wa, wb, 0.2), crt = span(idx(P(u0[0], -1)), idx(P(u0[4], 1)), 0.1);
      // the rows: the mouth's line along the main edge, an apron row 1.2 m on (the stop line), then every ~2.6 m, the last square to the road
      const D = uEnd - u0[2]; if (D < 6) continue;
      const nn = Math.max(2, Math.round((D - 1.2) / 2.6)), dr = [0, 1.2]; for (let k = 1; k <= nn; k++) dr.push(1.2 + (D - 1.2) * k / nn);
      const nr = dr.length, V = [], OFF = [], UU = [];
      for (let r = 0; r < nr; r++) { const row = [], off = [], uu = []; for (let k = 0; k < 5; k++) { const u = u0[k] + (uEnd - u0[k]) * dr[r] / D, p = P(u, E[k]); row.push([p[0], 0, p[1]]); off.push(E[k] * hwf(u)); uu.push(u); } V.push(row); OFF.push(off); UU.push(uu); }
      // the heights: on the main road at the mouth (its slope along becomes the strip's tilt across, fading out), then down to the ground;
      // inside the fence and a little beyond never below the road's level and the verge
      for (const p of V[0]) { mr(p[0], p[2]); p[1] = Q.h + 0.032; }
      mr(V[0][2][0], V[0][2][2]); const i0 = Q.i;
      const lo = (x, z) => {
        mr(x, z); const d = Q.d, b = Q.bar; if (d >= b + 3.4 || Math.abs(((Q.i - i0 + N * 1.5) % N) - N / 2) > 60) return -1e9;
        const i = Q.i, t = Q.t, h = Q.h, s = Q.lat; let v = h + 0.03 - 0.4 * sstep(b + 0.8, b + 3.4, d);
        if (rob) v = Math.max(v, h + lerp(rob(i, s, d), rob((i + 1) % N, s, d), t) + 0.03);
        return v;
      };
      const g0 = (V[0][4][1] - V[0][0][1]) / (OFF[0][4] - OFF[0][0]), gr = dr.map(d => g0 * (1 - sstep(2, 16, d)));
      const raw = dr.map((d, r) => { let m = -1e9; for (let k = 0; k < 5; k++) m = Math.max(m, tla(V[r][k][0], V[r][k][2]) + 0.07 - gr[r] * OFF[r][k]); return m; });
      let base = raw.slice(); for (let it = 0; it < 2; it++) base = base.map((v, r) => (r < 1 || r > nr - 2 ? v : (base[r - 1] + 2 * v + base[r + 1]) / 4));
      for (let r = 1; r < nr; r++) {
        const b = Math.max(raw[r], lerp(V[0][2][1], Math.max(base[r], raw[r]), sstep(0, 12, dr[r])));
        for (let k = 0; k < 5; k++) { const p = V[r][k]; p[1] = Math.max(b + gr[r] * OFF[r][k], lo(p[0], p[2])); }
      }
      if (konec === 2) for (let r = 1; r < nr; r++) { const e = D - dr[r], f = 1 - sstep(12, 26, e); if (!(f > 0)) continue;   // (e: metres to the end; the last 7 m go under, each column at its own place: no straight edge)
        for (let k = 0; k < 5; k++) { const p = V[r][k], z = hsh(ri * 5 + k, 11) * 2.5; p[1] = Math.max(lerp(p[1], tla(p[0], p[2]) + 0.1, f) - 0.5 * (1 - sstep(z, z + 4.5, e)), lo(p[0], p[2])); } }
      odpri(si, 1, zid[0], zid[1]); odpri(si, 2, crt[0], crt[1]);
      { let a = crt[0] * ds - 0.4, b = crt[1] * ds + 0.4; if (a < 0) { a += L; b += L; } ustja.push([a, b, side]); }
      for (let u = uc, st = Math.max(2, hw * 1.2); u <= uEnd; u += st) { const p = at(u); krogi.push([p[0], p[1], hwf(u) + 1.8]); }
      mr(V[1][2][0], V[1][2][2]);
      R.push({ razred, znak, asf: razred || c[8], barva: Array.isArray(c[7]) ? c[7] : null, hw, eno, konec, side, si, i0, zid, crt, V, OFF, UU, dr, nr, D, hwM: hwf(u0[2] + 0.6), dp: Math.max(0.5, Q.d - Q.w + 0.15), hh: hsh(ri, 3), ua: !!o.ustjeAsfalt && o.ustjeAsfalt.includes(c[0]) });   // (ua: o.ustjeAsfalt, the metres of the mouths that lead onto a service road drawn in asphalt)
    }
    // a shoulder's two points beside the strip's edge in row k (sg -1 the left edge, 1 the right): the outer one under the ground, the
    // inner one at the edge
    const bankina = (r, sg, k) => {
      const e = r.V[k][sg < 0 ? 0 : 4], q = r.V[k][sg < 0 ? 1 : 3], l = Math.hypot(e[0] - q[0], e[2] - q[2]) || 1, dx = (e[0] - q[0]) / l, dz = (e[2] - q[2]) / l;
      const wd = Math.min(3, 0.5 + 1.5 * Math.max(0, e[1] - tla(e[0], e[2]))), ox = e[0] + dx * wd, oz = e[2] + dz * wd;
      return [[ox, tla(ox, oz) - 0.12, oz], [e[0], e[1] - 0.004, e[2]]];
    };
    // the shoulders: a band of the ground's colour from each edge down under the ground (and beyond a fading end)
    const robovi = (g, c0, c1, barva) => {
      const uv = (p) => [p[0] / 14, -p[2] / 14];
      for (const r of R) {
        if (r.i0 < c0 || r.i0 >= c1) continue;
        for (const sg of [-1, 1]) {
          let prev = -1;
          for (let k = 1; k < r.nr; k++) {
            const [O, I] = bankina(r, sg, k);
            const cI = barva(I[0], I[2]), cO = barva(O[0], O[2]), pts = sg < 0 ? [O, I] : [I, O], row = g.row(pts, sg < 0 ? [cO, cI] : [cI, cO], pts.map(uv));
            if (prev >= 0) g.link(prev, row, 0, 1); prev = row;
          }
        }
        if (!r.konec) {
          const a = r.V[r.nr - 2][2], b = r.V[r.nr - 1][2], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, dx = (b[0] - a[0]) / l * 2, dz = (b[2] - a[2]) / l * 2;
          const p0 = r.V[r.nr - 1].map(p => [p[0], p[1] - 0.004, p[2]]), p1 = p0.map(p => [p[0] + dx, tla(p[0] + dx, p[2] + dz) - 0.12, p[2] + dz]);
          g.link(g.row(p0, p0.map(p => barva(p[0], p[2])), p0.map(uv)), g.row(p1, p1.map(p => barva(p[0], p[2])), p1.map(uv)), 0, 4);
        }
      }
    };
    // the strips (buckets of 256 samples by the mouth): the main road's tone at the mouth, then the road's own (a driveway or a track is
    // pale gravel, or o.dovoz: Sakhir's service roads; asphalt with a ninth element 1 in its row (c[8]; the eighth is the sign, c[7]): Pembrey's), a fading end takes the ground's colour
    const asfalt = (RBc, barva) => {
      const B = new Map();
      for (const r of R) {
        const kb = r.i0 >> 8; let g = B.get(kb); if (!g) B.set(kb, g = new RBc(true));
        const m = ton(r.i0), k1 = 0.78 * (0.92 + 0.14 * r.hh), own = r.ua ? [0.9, 0.9, 0.92] : r.barva ? r.barva.slice(0, 3).map(v => v * (0.94 + 0.1 * r.hh)) : r.asf ? [k1, k1, k1 * 1.02] : o.dovoz ? o.dovoz : [1.5, 1.42, 1.26].map(v => v * (0.94 + 0.1 * r.hh)); let prev = -1;
        const sr = r.barva && r.barva.length > 3 ? r.barva.slice(3) : null;
        const pr = r.ua || r.asf ? 0 : USTJE_PRAH[T.def && T.def.id] || 0, prah = (v, p, j) => { mr(p[0], p[2]); const f = pr * (1 - sstep(Q.bar - 0.5, Q.bar + 5, Q.d)) * [1, 0.7, 0.5, 0.7, 1][j], q = [0.85, 0.8, 0.68]; return mix3(v, q, f); };
        for (let k = 0; k < r.nr; k++) {
          const d = r.dr[k], c = mix3([m, m, m * 1.02], own, sstep(0.3, r.razred ? 5 : 3.5, d)), fd = r.konec === 1 || r.ua ? 0 : r.konec ? sstep(r.D - 16, r.D - 5, d) : sstep(r.D - 6, r.D - 0.5, d);
          const cols = r.V[k].map((p, j) => { const q = j === 0 || j === 4 ? 0.95 : 1; let v = sr && j === 2 ? mix3(c, sr, sstep(3, 9, d)) : [c[0] * q, c[1] * q, c[2] * q]; if (pr && d > 0) v = prah(v, p, j); if (!fd) return v; const gc = barva(p[0], p[2]), kg = r.konec ? 2.3 : 1.2; return mix3(v, [gc[0] * kg, gc[1] * kg, gc[2] * kg], fd); });
          const row = g.row(r.V[k], cols, r.V[k].map((p, j) => [(r.OFF[k][j] + r.hw) / TILE, r.UU[k][j] / TILE]));
          if (prev >= 0) g.link(prev, row, 0, 4); prev = row;
        }
      }
      return [...B.values()];
    };
    // the verge's height at a point: the highest of the sheets of the stations round the nearest one (inside a tight bend the sheets
    // fold over each other); between two stations a sheet is ruled by the lateral distance, as the world links its verge rows
    const vrhRoba = (x, z) => {
      mr(x, z); if (Q.i < 0) return tla(x, z);
      const side = Q.lat, c = Q.i, h0 = Q.h + lerp(rob(c, side, Q.d), rob((c + 1) % N, side, Q.d), Q.t); let h = -1e9;
      for (let a = c - 16; a <= c + 16; a++) {
        if (odprta && (a < 0 || a > N - 2)) continue;
        const i = wrap(a), j = (i + 1) % N, ex = x - px[i], ez = z - pz[i], dx = px[j] - px[i], dz = pz[j] - pz[i], mx = nx[j] - nx[i], mz = nz[j] - nz[i];
        // (the point's station t between the two: (E - t dP) x (n + t dn) = 0)
        const A = dz * mx - dx * mz, B = ex * mz - ez * mx - dx * nz[i] + dz * nx[i], C0 = ex * nz[i] - ez * nx[i], D = B * B - 4 * A * C0; if (D < 0) continue;
        const q = -0.5 * (B + (B < 0 ? -1 : 1) * Math.sqrt(D));
        for (const t of [q / A, C0 / q]) {
          if (!(t >= -1e-6 && t <= 1 + 1e-6)) continue;
          const ux = nx[i] + mx * t, uz = nz[i] + mz * t, d = side * ((x - px[i] - dx * t) * ux + (z - pz[i] - dz * t) * uz) / (ux * ux + uz * uz);
          if (d < lerp(T.wAt(i), T.wAt(j), t)) continue;   // (the asphalt of the main road is not a verge)
          const v0 = rob(i, side, d), v1 = rob(j, side, d); if (v0 > -8 && v1 > -8) h = Math.max(h, lerp(hy[i], hy[j], t) + lerp(v0, v1, t));
        }
      }
      return h > -1e8 ? h : h0;
    };
    // the height of the drawn surface under a point in a side road's opening: the strip or the shoulders of this road or of a near one
    // on the same side (the triangles as asfalt and robovi link them) or, beside them, the verge (the ground where the world gives none)
    const povrsje = (r) => {
      const blizu = R.filter((q) => q.side === r.side && Math.min(wrap(q.i0 - r.i0), wrap(r.i0 - q.i0)) <= 60);
      for (const q of blizu) if (!q.B) q.B = [-1, 1].map((sg) => { const a = []; for (let k = 1; k < q.nr; k++) a[k] = bankina(q, sg, k); return a; });
      return (x, z) => {
        const tri = (a, b, c) => {
          const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) return -1e9;
          const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, w = 1 - u - v;
          return u < -1e-6 || v < -1e-6 || w < -1e-6 ? -1e9 : u * a[1] + v * b[1] + w * c[1];
        };
        let h = rob ? vrhRoba(x, z) : tla(x, z);
        for (const q of blizu) {
          for (let k = 0; k + 1 < q.nr; k++) for (let j = 0; j < 4; j++) h = Math.max(h, tri(q.V[k][j], q.V[k][j + 1], q.V[k + 1][j]), tri(q.V[k][j + 1], q.V[k + 1][j + 1], q.V[k + 1][j]));
          for (let s = 0; s < 2; s++) for (let k = 1; k + 1 < q.nr; k++) { const a = q.B[s][k], b = q.B[s][k + 1]; h = Math.max(h, s ? tri(a[1], a[0], b[1]) : tri(a[0], a[1], b[0]), s ? tri(a[0], b[0], b[1]) : tri(a[1], b[1], b[0])); }
        }
        return h;
      };
    };
    // the orange posts across the openings on the fence line (the wall stops at an opening and a row of posts stands in its place: a
    // post every ~1.5 m, half a gap from the wall's ends, each on the surface under it; a dark foot, an orange body with two white
    // bands, no inscriptions) and the paint by the country's rules: a street stops, a bigger road gives way, a driveway has nothing;
    // on the entering lane (the right half of a driver coming to the main road, the left where the traffic keeps left), a one-way road
    // across; beyond it the road's own lines, the word before a stop line and the arrows (below). Returns the number of posts; `stebricki`
    // keeps where they stand (x, the height of the surface under the post, z and the road's number: four numbers a post; for the tests)
    const stebricki = [];
    const predmeti = (get) => {
      const cyl = World.api.cyl, OR = [0.96, 0.4, 0.06], WH = [0.94, 0.94, 0.91], DK = [0.14, 0.14, 0.15], PW = [0.9, 0.9, 0.86];
      const POST = [[0.4, OR], [0.12, WH], [0.12, OR], [0.12, WH], [0.2, OR]];   // (the body's bands from the foot up: height, colour)
      let posts = 0; stebricki.length = 0;
      for (let ri = 0; ri < R.length; ri++) {
        const r = R[ri], side = r.side, fa = r.zid[0], fb = r.zid[1];
        const FP = (f, e, y) => { const a = Math.floor(f), t = f - a, i = wrap(a), j = (i + 1) % N, b0 = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.3 + e), b1 = side * ((side > 0 ? T.br[j] : T.bl[j]) + 0.3 + e); return [lerp(px[i] + nx[i] * b0, px[j] + nx[j] * b1, t), lerp(hy[i], hy[j], t) + y, lerp(pz[i] + nz[i] * b0, pz[j] + nz[j] * b1, t)]; };
        // the line of the row: the fence line across the opening without its fold (inside a tight bend the line runs over itself, and
        // a point of it that lies nearer to the road than its own offset belongs to the fold); the posts stand evenly along what is left
        const BO = (f) => { const a = Math.floor(f), i = wrap(a), j = (i + 1) % N; return lerp(side > 0 ? T.br[i] : T.bl[i], side > 0 ? T.br[j] : T.bl[j], f - a) + 0.3; };
        const M = Math.max(8, Math.ceil((fb - fa) * 4)), a0 = Math.floor(fa) - 24, a1 = Math.ceil(fb) + 24, LN = [], S = [0];
        for (let k = 0; k <= M; k++) {
          const f = fa + (fb - fa) * k / M, p = FP(f, 0, 0); let d2 = 1e18;
          for (let a = a0; a < a1 && k > 0 && k < M; a++) {
            if (odprta && (a < 0 || a > N - 2)) continue;
            const i = wrap(a), j = (i + 1) % N, dx = px[j] - px[i], dz = pz[j] - pz[i], t = clamp(((p[0] - px[i]) * dx + (p[2] - pz[i]) * dz) / (dx * dx + dz * dz), 0, 1);
            d2 = Math.min(d2, (p[0] - px[i] - dx * t) ** 2 + (p[2] - pz[i] - dz * t) ** 2);
          }
          if (Math.sqrt(d2) >= BO(f) - 0.25) LN.push(p);
        }
        for (let k = 1; k < LN.length; k++) S[k] = S[k - 1] + Math.hypot(LN[k][0] - LN[k - 1][0], LN[k][2] - LN[k - 1][2]);
        const len = S[S.length - 1], n = Math.max(2, Math.round(len / 1.5)), tlak = povrsje(r);
        const pts = [];
        for (let k = 0, m = 1; k < n; k++) {
          const s = len * (k + 0.5) / n; while (m < S.length - 1 && S[m] < s) m++;
          const t = S[m] > S[m - 1] ? (s - S[m - 1]) / (S[m] - S[m - 1]) : 0; pts.push([lerp(LN[m - 1][0], LN[m][0], t), lerp(LN[m - 1][2], LN[m][2], t)]);
        }
        // a kink in the fence line (the barrier's line steps inside the opening): a post nearer than 1 m to the one before it is left out (the
        // last keeps its place, the one before it goes), two or more a row
        for (let k = 1; k < pts.length && pts.length > 2;) {
          if (Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) >= 1) { k++; continue; }
          if (k === pts.length - 1) { pts.splice(k - 1, 1); k = Math.max(1, k - 1); } else pts.splice(k, 1);
        }
        for (const [x, z] of pts) {
          const g = get(x, z), y0 = tlak(x, z); let y = y0 + 0.04;
          cyl(g, x, y0 - 0.04, z, 0.2, 0.08, 6, DK, DK);   // (the foot 4 cm into the surface)
          for (let j = 0; j < POST.length; j++) { cyl(g, x, y, z, 0.1, POST[j][0], 6, POST[j][1], j === POST.length - 1 ? OR : null); y += POST[j][0]; }
          posts++; stebricki.push(x, y0, z, ri);
        }
        if (!r.razred || r.znak === 3 || o.barva === false || !o.drzava) continue;   // (no country given: no paint, #1011)
        const stop = r.znak ? r.znak === 1 : r.razred === 1;   // (OpenStreetMap's sign where the data has one, else the class: a street stops)
        // the paint on the apron (the first two rows), 1.5 cm over the strip
        const AP = (e, t) => { const cc = clamp((e + 1) * 2, 0, 3.999), k = Math.floor(cc), f = cc - k, a = mix3(r.V[0][k], r.V[0][k + 1], f), b = mix3(r.V[1][k], r.V[1][k + 1], f); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 0.015, lerp(a[2], b[2], t)]; };
        // the entering lane across the road, o from la to lb (+o is the right going out, so the left of a driver coming to the main road)
        const tt = (x) => Math.min(0.97, x / r.dp), la = r.eno || !lev ? -(r.hw - 0.15) : 0.1, lb = r.eno || lev ? r.hw - 0.15 : -0.1;
        if (stop) {
          const t0 = tt(0.25), t1 = tt(0.25 + C.stop), cuts = [la / r.hwM, ...[-0.5, 0, 0.5].filter(v => v > la / r.hwM + 0.01 && v < lb / r.hwM - 0.01), lb / r.hwM];
          for (let k = 0; k + 1 < cuts.length; k++) { const a = AP(cuts[k], t0), b = AP(cuts[k + 1], t0), c2 = AP(cuts[k + 1], t1), d = AP(cuts[k], t1); get((a[0] + c2[0]) / 2, (a[2] + c2[2]) / 2).quadUp(a, b, c2, d, [PW, PW, PW, PW]); }
        } else {
          const b = C.prednost[0], h = C.prednost[1], gp = C.prednost[2], n = Math.max(1, Math.floor((lb - la + gp) / (b + gp))), m0 = (la + lb) / 2 - (n * (b + gp) - gp) / 2;
          for (let k = 0; k < n; k++) { const x0 = (m0 + k * (b + gp)) / r.hwM, x1 = (m0 + k * (b + gp) + b) / r.hwM, a = AP(x0, tt(0.25)), b2 = AP(x1, tt(0.25)), c2 = AP((x0 + x1) / 2, tt(0.25 + h)); get(a[0], a[2]).triUp(a, b2, c2, [PW, PW, PW]); }
        }
        // the side road's own lines by the country's rules (CRTE: sred, rob, crta; the decision of 23. 11. 2026, #1025), beyond the stop
        // or give-way line, 1.5 cm over the strip, ending 3 m before a strip that fades out: a centre line on a two-way road 5.5 m wide
        // or more (12 cm on a street, 15 on a bigger road; the country's dash and gap, the first dash at the line), the edge lines (12 cm,
        // 30 cm inside the edge) on a tertiary road or a bigger one; along the strip's rows (dr), across by the row's own half width
        const s0 = 0.25 + (stop ? C.stop : C.prednost[1]) + 0.6, s1 = r.D - (r.konec ? 1 : 3);
        const YW = [0.9, 0.7, 0.14], col = (c) => (c === 'rumena' ? YW : PW);
        const RO = (rw, o) => { const e = o / (o < 0 ? -r.OFF[rw][0] : r.OFF[rw][4]), cc = clamp((e + 1) * 2, 0, 3.999), k = Math.floor(cc); return mix3(r.V[rw][k], r.V[rw][k + 1], cc - k); };
        const at = (s, o) => { let rw = 0; while (rw < r.nr - 2 && r.dr[rw + 1] < s) rw++; const t = clamp((s - r.dr[rw]) / (r.dr[rw + 1] - r.dr[rw]), 0, 1), a = RO(rw, o), b = RO(rw + 1, o); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 0.015, lerp(a[2], b[2], t)]; };
        const band = (sa, sb, o0, o1, c) => { const ss = [sa]; for (const d of r.dr) if (d > sa && d < sb) ss.push(d); ss.push(sb);
          for (let k = 0; k + 1 < ss.length; k++) { const a = at(ss[k], o0), b = at(ss[k], o1), c2 = at(ss[k + 1], o1), d = at(ss[k + 1], o0); get((a[0] + c2[0]) / 2, (a[2] + c2[2]) / 2).quadUp(a, b, c2, d, [c, c, c, c]); } };
        if (s1 - s0 > 2) {
          if (!r.eno && r.hw >= 2.75) { const w = r.razred === 1 ? 0.06 : 0.075, p = C.crta[0] + C.crta[1]; for (let s = s0; s < s1 - 0.5; s += p) band(s, Math.min(s + C.crta[0], s1), -w, w, col(C.sred)); }
          if (r.razred >= 2) for (const sg of [-1, 1]) { const m = sg * (r.hw - 0.3); band(s0, s1, m - 0.06, m + 0.06, col(C.rob)); }
        }
        // the word before a stop line and the arrows, by the general pattern (the user's decision of 24. 11. 2026, #1025: no country's
        // source; only a country with its own row in CRTE), on a two-way road's entering lane, for a driver coming to the main road (a
        // letter's top and the arrow's heads toward it, the first letter on the driver's left): the word (C.napis) before a stop line, 1.6 m
        // long, 0.4 m past the start of the lines, its letters up to 0.5 m wide and 0.15 m apart; on a street or a bigger road an arrow
        // to the left and the right 4.5 m past the start of the lines (about 2 m beyond the word), 4 m long, up to 1.6 m across (a stem
        // 15 cm wide, a bar of 30 cm, heads 0.9 by 0.35 m).
        // A one-way road has neither: its direction is not in the data. In the mesh of the paint: no draw calls of its own
        if (r.eno || !CRTE[o.drzava]) continue;
        // a convex polygon of [s, o] points on the strip: cut at its rows (the strip bends there), each piece a fan
        const rez = (P, f) => { const out = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], fa = f(a), fb = f(b); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
        const lik = (P) => { let lo = Infinity, hi = -Infinity; for (const p of P) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); } const ss = [lo]; for (const d of r.dr) if (d > lo && d < hi) ss.push(d); ss.push(hi);
          for (let k = 0; k + 1 < ss.length; k++) {
            const G = rez(rez(P, (p) => p[0] - ss[k]), (p) => ss[k + 1] - p[0]); if (G.length < 3) continue;
            const M = G.map((p) => at(p[0], p[1])); let cx = 0, cz = 0; for (const m of M) { cx += m[0] / M.length; cz += m[2] / M.length; }
            const g = get(cx, cz); for (let j = 1; j + 1 < M.length; j++) g.triUp(M[0], M[j], M[j + 1], [PW, PW, PW]);
          } };
        const lw = lb - la, oc = (la + lb) / 2, W = Math.min(0.5, (lw - 0.3 - 0.45) / 4);
        if (stop && C.napis && W >= 0.25 && s1 >= s0 + 2.5) {
          const H = 1.6, gp = 0.15, sb = s0 + 0.4 + H, n = C.napis.length, oL = oc + (n * W + (n - 1) * gp) / 2;
          for (let i = 0; i < n; i++) for (const q of CRKE[C.napis[i]] || []) {
            const ol = oL - i * (W + gp), P = typeof q[0] === 'number' ? [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]] : q;
            lik(P.map(([x, y]) => [sb - y * H, ol - x * W]));
          }
        }
        if (s1 >= s0 + 9 && lw >= 1.8) {
          const a0 = s0 + 4.5, a1 = a0 + 4, pol = Math.min(lw - 0.7, 1.6) / 2, sw = 0.075, hd = 0.35, hb = 0.45, sc = a0 + 0.15;
          lik([[a1, oc - sw], [a1, oc + sw], [a0 + 0.3, oc + sw], [a0 + 0.3, oc - sw]]);   // (the stem)
          lik([[a0, oc - pol + hd], [a0, oc + pol - hd], [a0 + 0.3, oc + pol - hd], [a0 + 0.3, oc - pol + hd]]);   // (the bar across)
          for (const sg of [-1, 1]) lik([[sc - hb, oc + sg * (pol - hd)], [sc + hb, oc + sg * (pol - hd)], [sc, oc + sg * pol]]);   // (the heads)
        }
      }
      return posts;
    };
    // the main road's edge line across a mouth is broken where the country's rules say so (C.ustje: dash, gap): the dashes as
    // [f0, f1, side] in stations for the roads of the samples c0 … c1
    const prekinjena = (c0, c1) => {
      const out = []; if (!C.ustje) return out;
      const a = C.ustje[0] / ds, p = (C.ustje[0] + C.ustje[1]) / ds;
      for (const r of R) {
        if (r.i0 < c0 || r.i0 >= c1) continue;
        const f0 = r.crt[0], f1 = r.crt[1], n = Math.max(1, Math.round((f1 - f0 - (p - a)) / p)), st = (f0 + f1) / 2 - (n * p - (p - a)) / 2;
        for (let k = 0; k < n; k++) out.push([st + k * p, st + k * p + a, r.side]);
      }
      return out;
    };
    return { n: R.length, rez, tek, ustja, krogi, robovi, asfalt, predmeti, stebricki, prekinjena };
  }

  /* ---- street furniture of OSM for the look (package E): a street lamp and a bus stop, nothing written on them ----
     (x, y, z) the foot on the ground, a the way to the road (radians, atan2(z, x)) */
  const SIVA = [0.55, 0.56, 0.58], SIVA2 = [0.4, 0.42, 0.45];
  function svetilka(g, x, y, z, a, h) {   // (a steel pole, an arm over the road's edge, a flat head)
    const box = World.api.box, cyl = World.api.cyl, H = h || 8.2, c = Math.cos(a), s = Math.sin(a);
    cyl(g, x, y - 0.3, z, 0.09, H + 0.3, 5, SIVA, null, 0.06);
    box(g, x + c * 0.7, y + H - 0.1, z + s * 0.7, 1.5, 0.1, 0.1, a, SIVA);
    box(g, x + c * 1.6, y + H - 0.16, z + s * 1.6, 0.7, 0.18, 0.3, a, SIVA2, [0.5, 0.52, 0.55]);
  }
  function postaja(g, x, y, z, a, nadstresek) {   // (a shelter open to the road: a pad, a back and two sides of tinted glass, a roof; without it a pole with a blank plate)
    const box = World.api.box, cyl = World.api.cyl, c = Math.cos(a), s = Math.sin(a), u = a + Math.PI / 2;
    if (!nadstresek) { cyl(g, x, y - 0.2, z, 0.04, 2.9, 4, SIVA); box(g, x, y + 2.2, z, 0.5, 0.5, 0.05, a, [0.12, 0.3, 0.62]); box(g, x, y + 2.3, z, 0.3, 0.3, 0.07, a, [0.93, 0.93, 0.9]); return; }
    box(g, x, y - 0.3, z, 3.6, 0.36, 1.4, u, [0.5, 0.52, 0.55], null, true);
    box(g, x, y + 2.3, z, 3.8, 0.12, 1.6, u, [0.3, 0.32, 0.36], [0.4, 0.42, 0.46]);
    for (const e of [-1.7, 1.7]) box(g, x - s * e, y, z + c * e, 0.08, 2.3, 1.3, u, [0.6, 0.7, 0.78], null, true);
    box(g, x - c * 0.62, y, z - s * 0.62, 3.4, 2.3, 0.06, u, [0.55, 0.68, 0.76], null, true);
  }
  function vrata(g, x, y, z, a, w) {   // (a closed field gate w metres wide along the way a: two posts, a tube leaf of five rails and a brace, nothing written on it)
    const box = World.api.box, W = w || 4, c = Math.cos(a), s = Math.sin(a), at = (u) => [x + c * u, z + s * u];
    for (const u of [-W / 2 - 0.1, W / 2 + 0.1]) { const [px, pz] = at(u); box(g, px, y - 0.4, pz, 0.16, 1.8, 0.16, a, SIVA2, null, true); }
    for (const h of [0.2, 0.42, 0.66, 0.92, 1.2]) box(g, x, y + h, z, W - 0.1, 0.05, 0.05, a, SIVA, null, true);
    for (const u of [-W / 2 + 0.08, 0, W / 2 - 0.08]) { const [px, pz] = at(u); box(g, px, y + 0.2, pz, 0.06, 1.05, 0.06, a, SIVA, null, true); }
  }

  /* Cheaper soft shadows, the same picture (K1590, #2406): the shadows' filter takes 17 look-ups at every pixel (three.js' PCF; 16 where js/render-senca.js getShadowSoft is on). The point itself and the
     four corners of the filter are asked first: all lit or all dark is the answer, only an edge takes the rest (after js/world-portomoniz.js sh5). For a world's own materials, from their
     onBeforeCompile; where the shadows are set cheaper already (BasicShadowMap) nothing changes */
  const sence6 = (sh) => { const c = THREE.ShaderChunk.shadowmap_pars_fragment, at = (L, p, z) => L.map((o) => 'texture2DCompare( shadowMap, ' + p + o + ' ), ' + z + ' )').join(' + ');
    const PCF = /shadow = \(\s*(texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[^;]*?)\) \* \( 1\.0 \/ 17\.0 \);/, B = '  return ( texture2DCompare( shadowMap, uv + vec2( 0.0, 0.0 ) * d, z )';
    const pet = 'texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + ' + at(['dx0, dy0', 'dx1, dy0', 'dx0, dy1', 'dx1, dy1'], 'shadowCoord.xy + vec2( ', 'shadowCoord.z');
    const sest = at(['0.0, 0.0', '1.0, 1.0', '-1.0, -1.0', '2.0, -1.0', '-1.0, 2.0', '2.0, 2.0'].map((o) => o + ' ) * d'), 'uv + vec2( ', 'z').replace(/ \* d \)/g, ' * d');
    const f = c.replace(PCF, (m) => 'float ceQ = ' + pet + ';\n\t\t\tif ( ceQ < 0.5 ) shadow = 0.0; else if ( ceQ < 4.5 ) ' + m).replace(B, () => '  float ceS = ' + sest + ';\n  if ( ceS < 0.5 ) return 0.0; if ( ceS > 5.5 ) return 1.0;\n' + B);
    sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', () => f); return sh; };

  World.cesta = { finish, sence6, bliznji, cisto, staro, crte, precne, stranske, svetilka, postaja, vrata, CRTE, PROGE, BELA, RUMENA };
})();
