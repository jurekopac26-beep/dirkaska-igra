/* =========================================================================
   WORLD — the road's look (Realizem E0, the first piece: docs/realizem.md, »E0, prvi kos«; the user's choices of 8. 11. 2026: »črte na
   cesti po pravilih države«, the asphalt worn). Two things, both in the shaders of meshes the builders make anyway: no draw call and no
   vertex more, a world's fingerprint (tests/golden/world.json) as it was.
   1. THE ASPHALT'S WEAR (roadMat): the road is no longer one even grey. Streaks along it (the paver's and the traffic's); by the edges
      dust and grit in a band that wanders (its colour the country's soil), on a circuit wider at the edge the cars keep away from, on an
      open road also down the middle between the two directions; stretches of newer and older asphalt, a whole width or one lane, with a
      straight joint across the road; broad faint blotches; an open road's lanes each with the oil's dark strip down the middle between the
      paler wheel tracks; where the cars brake drips of oil (a circuit: about the racing line; a road: in the lanes). The patches, sealed
      cracks and the rubber of World's roadWear stay as they are (the rubbered line is a theme of its own: docs/zgumirana-linija.md);
      on a track whose SR2 gate is open (KRPE, Grafika AAA) the patches and the sealed cracks are drawn here instead (KRPE_GLSL).
   2. THE PAINT'S WEAR (paintMat): the lines on the road are no longer even bands of one colour: the paint is thin in patches a metre or
      so long and chipped, the asphalt showing through, and a little dirty.
   Only the tracks named in PROGE take it (the real tracks on main; test: true and pending: true are frozen, CLAUDE.md, and the tracks of
   open pull requests come later): for every other track finish() returns at once and the world is built as before.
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
  const NP1 = 2048;    // (the profile's texels along the lap; twice as many with an edge)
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
  const CRTE = {
    'Italija':      { rob: 'bela', sred: 'bela', crta: [4.5, 7.5], dvojna: false, prehod: [0.5, 0.5, 2.5, 4], stop: 0.5, prednost: [0.5, 0.6, 0.25], ustje: [1, 1] },
    'Romunija':     { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false },
    'Avstrija':     { rob: 'bela', sred: 'bela', crta: [6, 12], dvojna: false },
    'Nemčija':      { rob: 'bela', sred: 'bela', crta: [4, 8], dvojna: false },
    'Belgija':      { rob: 'bela', sred: 'bela', crta: [2.5, 10], dvojna: false },
    'Kitajska':     { rob: 'bela', sred: 'rumena', crta: [4, 6], dvojna: true, napis: '' },   // (the word in its own script: not drawn)
    'Brazilija':    { rob: 'bela', sred: 'rumena', crta: [4, 12], dvojna: true, napis: 'PARE' },
    'Čile':         { rob: 'bela', sred: 'rumena', crta: [4.5, 7.5], dvojna: true, napis: 'PARE' },   // (yellow where it snows, as on the Andes' passes: elsewhere in the country the centre line is white)
    'ZDA':          { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true },
    'Kanada':       { rob: 'bela', sred: 'rumena', crta: [3, 6], dvojna: true },
    'Južna Afrika': { rob: 'rumena', sred: 'bela', crta: [3, 9], dvojna: true },
    'Avstralija':   { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true },
    'Japonska':     { rob: 'bela', sred: 'bela', crta: [5, 5], dvojna: false, stop: 0.3, napis: '' },   // (the ministry's 1974 notice on the lines: 5 m and 5 m outside towns; a single yellow line where overtaking is forbidden; the stop line 30 cm, 45 cm on two lanes or more; no give-way triangles, no line across a mouth; the word before a stop line in its own script: not drawn)
    'Francija':     { rob: 'bela', sred: 'bela', crta: [3, 10], dvojna: false },   // (the IISR, part 7: the T1 centre line, one solid line where overtaking is forbidden; the edge line broken off at a mouth; no paved side road on its track yet: no stop or give-way line)
    'Vietnam':      { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true },   // (QCVN 41:2019: the line between the two directions yellow, a dash to its gap 1 : 3; double solid where overtaking is forbidden)
    'Uganda':       { rob: 'rumena', sred: 'bela', crta: [3, 6], dvojna: false },   // (white centre line, yellow edges as on East Africa's trunk roads, not checked against photos: docs/proge/kanaba.md, »Negotovo«)
    'Papua Nova Gvineja': { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true },   // (the Australian-style markings of the country's sealed roads: white both, not checked against photos: docs/proge/sogeri.md, »Negotovo«)
    'Sveta Lucija': { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: false },   // (white lines as in Britain: a broken centre line, solid through the bends)
    'Fidži':        { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true },   // (left-hand traffic, the markings of the Commonwealth's roads as Australia's: all white, double solid where overtaking is forbidden)   // (QCVN 41:2019: the line between the two directions yellow, a dash to its gap 1 : 3; double solid where overtaking is forbidden)
    'Jamajka':      { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true },   // (left-hand traffic, white lines as on the Commonwealth's roads; not checked against photos, the mountain roads often unmarked: docs/proge/irishtown.md, »Negotovo«)
    'Samoa':        { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: false },   // (left-hand traffic since 2009; no source on the markings: white lines, a dash to its gap 1 : 3, single solid before blind bends)
    'Palau':        { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true },   // (the US markings, as the country's roads follow them: a yellow centre line, white edges)
  };
  const PRIVZETO = { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false, prehod: [0.5, 0.5, 3, 4], stop: 0.4, prednost: [0.5, 0.6, 0.25], napis: 'STOP' };   // (the main road of a country not in the table, crte(): white, as most of the world; stranske() falls back to Italija's lines instead, mouths painted: pass barva: false where the country's rules were not found)
  const drzava = (T) => { const n = (T && T.def && T.def.name) || '', k = n.lastIndexOf(','); return k < 0 ? '' : n.slice(k + 1).trim(); };
  // the countries of the tracks that keep left (a track's def.leftHand says so too): the entering lane of a side road is its left half
  const LEVO = new Set(['Japonska', 'Avstralija', 'Južna Afrika', 'Uganda', 'Kenija', 'Tanzanija', 'Papua Nova Gvineja', 'Sveta Lucija', 'Fidži', 'Jamajka', 'Samoa', 'Šrilanka', 'Butan', 'Indija', 'Indonezija', 'Malezija', 'Tajska', 'Irska', 'Anglija', 'Wales']);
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
  // track has no centre line (a circuit)
  function crte(T, o) {
    o = o || {};
    const C = Object.assign({}, PRIVZETO, CRTE[drzava(T)]), N = T.N, ds = T.ds, at = new Uint8Array(N);
    C.barvaRob = (C.rob === 'rumena' ? RUMENA : BELA).slice(); C.barvaSred = (C.sred === 'rumena' ? RUMENA : BELA).slice(); C.drzava = drzava(T);
    if (o.sred !== false) {
      const r = o.r || 160, pred = o.pred || 50, n = Math.max(1, Math.round(pred / ds)), solid = new Uint8Array(N);
      const pn = Math.max(2, Math.round((C.crta[0] + C.crta[1]) / ds)), dn = Math.max(1, Math.round(C.crta[0] / ds));   // (in whole samples: a dash runs over dn + 1 of every pn rows)
      for (let i = 0; i < N; i++) if (Math.abs(T.k[i]) > 1 / r) for (let k = -n; k <= n; k++) { const j = T.open ? clamp(i + k, 0, N - 1) : ((i + k) % N + N) % N; solid[j] = 1; }
      for (let i = 0; i < N; i++) at[i] = solid[i] ? 2 : (i % pn) <= dn ? 1 : 0;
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
  const DIRKA = { vrsta: 'dirka', kPrah: 0.5, sPrah: 0.75, kProge: 0.07, kMadez: 0.3, kOdsek: 0.05, odsek: [140, 520], kLise: 0.08, kOlje: 0, kKol: 0, barva: 0.5 };
  const CESTA = { vrsta: 'cesta', kPrah: 0.55, sPrah: 1.0, kProge: 0.08, kMadez: 0.2, kOdsek: 0.07, odsek: [80, 360], kLise: 0.09, kOlje: 0.13, kKol: 0.08, barva: 0.6, rob: 0.27, robV: 0.62, kRobV: 0.6 };
  const P = (base, o) => Object.assign({}, base, o);
  const PROGE = {
    spa:       P(DIRKA, { prah: [0.56, 0.55, 0.47], kOdsek: 0.035, odsek: [220, 700], barva: 0.45 }),   // (the builder's own stretches show already)
    nring:     P(DIRKA, { prah: [0.55, 0.54, 0.45], kPrah: 0.55, sPrah: 0.85, kOdsek: 0.08, odsek: [60, 260], barva: 0.6 }),   // (an old road through the woods: much patched)
    rbring:    P(DIRKA, { prah: [0.57, 0.56, 0.48], kPrah: 0.45, sPrah: 0.7, kOdsek: 0.035, odsek: [240, 700], barva: 0.42 }),
    bathurst:  P(DIRKA, { prah: [0.62, 0.54, 0.42], kPrah: 0.55, sPrah: 0.9, kOdsek: 0.06, barva: 0.55 }),   // (a public road the rest of the year; the hill's ochre soil)
    montreal:  P(DIRKA, { prah: [0.57, 0.56, 0.50], sPrah: 0.75, kOdsek: 0.075, odsek: [70, 300], barva: 0.55 }),   // (a park's road the rest of the year, the winters' frost)
    livorno:   P(CESTA, { prah: [0.62, 0.57, 0.47], sPrah: 0.95, kOdsek: 0, kOlje: 0.11, barva: 0.65, rob: 0.19, robV: 0.52, kRobV: 0.7, bankina: [1.03, 1.07, 1.05] }),   // (the builder's own stretches; no shoulder: the verge's dry soil to the asphalt)
    tianmen:   P(CESTA, { prah: [0.50, 0.50, 0.41], rob: 0.22, robV: 0.55, kRobV: 0.3 }),   // (a show road, well kept)
    rastro:    P(CESTA, { prah: [0.58, 0.46, 0.36], barva: 0.6 }),   // (the serra's red soil)
    chapman:   P(CESTA, { prah: [0.66, 0.60, 0.49], sPrah: 0.95, kOdsek: 0.055, barva: 0.5, kRobV: 0.3 }),   // (sand off the sandstone cliffs)
    canaries:  P(CESTA, { prah: [0.56, 0.44, 0.34], kPrah: 0.55, kOdsek: 0.07, odsek: [50, 240], barva: 0.6, kRobV: 0.75 }),   // (the island's red earth washed onto the road by the rains, many patches, the edges broken)
    balea:     P(CESTA, { prah: [0.58, 0.57, 0.52], kPrah: 0.6, sPrah: 1.05, kOdsek: 0.08, odsek: [60, 280], barva: 0.7, kRobV: 0.85 }),   // (grit after every winter, the frost's patches)
    savusavu:  P(CESTA, { prah: [0.56, 0.48, 0.38], kPrah: 0.45, sPrah: 0.95, kOdsek: 0.07, odsek: [50, 240], barva: 0.68, kRobV: 0.75 }),   // (the island's red-brown volcanic soil washed onto the edges by the rains; patched tarmac)
    haivan:    P(CESTA, { prah: [0.6, 0.5, 0.4], kPrah: 0.5, sPrah: 1.0, kOdsek: 0.06, odsek: [60, 280], barva: 0.72, kRobV: 0.8 }),   // (red-brown laterite dust from the cuttings, the tarmac patched)
    kanaba:    P(CESTA, { prah: [0.6, 0.42, 0.32], kPrah: 0.8, sPrah: 1.1, kOdsek: 0.07, odsek: [60, 300], barva: 0.65, kRobV: 0.85 }),   // (the red soil of the terraces washed onto the road, the lorries' patches)
    sogeri:    P(CESTA, { prah: [0.6, 0.48, 0.36], kPrah: 0.7, sPrah: 1.05, kOdsek: 0.08, odsek: [60, 280], barva: 0.68, kRobV: 0.9 }),   // (red earth and grit off the gorge's walls, the patched tarmac and broken edges)
    koror:     P(CESTA, { prah: [0.56, 0.54, 0.48], kPrah: 0.45, sPrah: 1.0, kOdsek: 0.1, odsek: [50, 240], barva: 0.75, kRobV: 0.8 }),   // (the sun and the salt on the causeways: patched, faded asphalt)
    irishtown: P(CESTA, { prah: [0.56, 0.46, 0.36], kPrah: 0.6, sPrah: 1.0, kOdsek: 0.08, odsek: [50, 240], barva: 0.7, kRobV: 0.85 }),   // (red-brown earth washed off the cuttings by the rains, the patched tarmac and broken edges of the mountain road)
    vaoala:    P(CESTA, { prah: [0.54, 0.44, 0.34], kPrah: 0.6, sPrah: 1.0, kOdsek: 0.08, odsek: [50, 240], barva: 0.7, kRobV: 0.85 }),   // (the ridge's rains wash the red-brown soil onto the edges; the steep tarmac patched)
    caracoles: P(CESTA, { prah: [0.67, 0.60, 0.49], kPrah: 0.62, sPrah: 1.1, kRobV: 0.8 }),   // (the dry Andes: dust everywhere; the lorries' road over the pass, its edges broken)
    pikes:     P(CESTA, { prah: [0.62, 0.53, 0.45], kPrah: 0.5, kOdsek: 0.05, kOlje: 0.08, kKol: 0, barva: 0, rob: 0.25, robV: 0.6, kRobV: 0.4 }),   // (the builder's own wheel tracks, patches and faded paint, all in the road's mesh; the granite's pink grit)
  };

  /* ---- the noise both shaders read: one 128 x 128 RGBA tile (it wraps both ways, with mipmaps), made once, seeded (the same on every
     device). R: broad blotches; G: a finer grain; B: blobs (thresholded in the shader: stains, the paint's worn patches); A: streaks, long
     along v and fine across u (the dust's band, the oil line) ---- */
  let NOISE = null;
  function noiseTex() {
    if (NOISE) return NOISE;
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
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return (NOISE = t);
  }

  /* ---- the road along the lap, for the shader: NP texels, each [the racing line's offset, how hard the cars brake there (0-1), the tone
     of the asphalt's stretch left and right (4 bits each), the half width]. Read unfiltered: a stretch's joint is a straight line across
     the road. With an edge (rob: robData's) twice the texels and a second row: [the shoulder's tint there (RGB, / TMAX), how broken the
     asphalt's edge is left and right (4 bits each; 0: the edge as the builder's)]: over a texel's samples the tint's mean and the least
     broken (a bridge shorter than a texel keeps its clean edge), eased in and out over 4 texels ---- */
  const TMAX = 1.5;
  function profil(T, cfg, seed, rob) {
    const NP = rob ? 2 * NP1 : NP1, N = T.N, ds = T.ds, len = T.len, open = T.open, H = rob ? 2 : 1, D = new Uint8Array(NP * 4 * H), at = (k) => (open ? clamp(k, 0, N - 1) : ((k % N) + N) % N);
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
      for (let k = 0; k < NP; k++) { const e = [15, 15];
        for (let si = 0; si < 2; si++) for (let d = -3; d <= 3; d++) if (!raw[si][tk(k + d)]) e[si] = Math.min(e[si], Math.round(Math.abs(d) / 4 * 15));
        D[(NP + k) * 4 + 3] = e[0] * 16 + e[1]; }
    }
    const t = new THREE.DataTexture(D, NP, H, THREE.RGBAFormat);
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
  const HEAD = (V) => `
  float ceS = vCe.x;
  vec4 ceP = texture2D( uCeP, vec2( ceS * uCeA.x, ${V.rob ? '0.25' : '0.5'} ) );
  float ceW = ceP.a * ${WMAX.toFixed(1)}, ceO = vCe.y - ceW, ceAo = abs( ceO ), ceRl = ( ceP.r - 0.5 ) * ${(2 * RLMAX).toFixed(1)};
  float ceT = floor( ceP.b * 255.0 + 0.5 ), ceTl = floor( ceT / 16.0 );
  ceT = ( ( ceO < 0.0 ? ceTl : ceT - ceTl * 16.0 ) - 7.5 ) / 7.5;
  vec4 ceN1 = texture2D( uCeN, vec2( ceO, ceS ) / 9.7 );
  vec4 ceN2 = texture2D( uCeN, vec2( ceO / 7.3 + 0.31, ceS / 47.0 ) );
  vec4 ceN3 = texture2D( uCeN, vec2( ceO / 2.3 + 0.5, ceS / 6.1 ) );`;
  const EDGE = `
  vec4 ceQ = texture2D( uCeP, vec2( ceS * uCeA.x, 0.75 ) );
  float ceEm = floor( ceQ.a * 255.0 + 0.5 ), ceEl = floor( ceEm / 16.0 );
  ceEm = ( ceO < 0.0 ? ceEl : ceEm - ceEl * 16.0 ) / 15.0;
  float ceEd = ceW - ceAo;
  float ceEb = smoothstep( 0.3, 0.7, ceN2.r ) * ( 0.8 + 0.2 * ceT );
  float ceEc = smoothstep( 0.5, 0.62, ceN3.b );
  float ceEv = smoothstep( uCeF.y, uCeF.y + 0.08, ceN2.r ) * smoothstep( 0.4, 0.56, ceN1.b );
  float ceE = ceEm * ( uCeE.x * clamp( 0.2 + 0.3 * ceEb + 0.55 * ceEc * ( 0.45 + 0.55 * ceEb ) + 0.55 * ( ceN1.g - 0.5 ), 0.06, 1.0 ) + uCeF.x * ceEv * ( 0.85 + 0.4 * ( ceN3.g - 0.5 ) ) );`;
  const roadFrag = (V) => `
{${HEAD(V)}
  float ceK = 1.0 + uCeB.y * ceT + uCeB.z * ( ceN1.r - 0.5 ) * 2.0 + uCeB.w * ( ceN2.a - 0.5 ) * 2.0;
  float ceLane = ceAo - ceW * 0.5;
  float ceLat = mix( ceLane, ceO - ceRl, uCeA.y );
  float ceG = max( ceP.g, uCeC.z );
  float ceSt = smoothstep( 0.74 - 0.16 * ceG, 0.86 - 0.16 * ceG, ceN3.b ) * smoothstep( 0.3, 0.62, ceN1.b ) * ceG * exp( - ceLat * ceLat / mix( 0.45, 2.6, uCeA.y ) );
  ceK *= 1.0 - uCeB.x * ceSt;
  float ceWt = abs( ceLane ) - 0.8;
  ceK *= 1.0 - uCeA.w * ( 1.0 + 0.6 * ceP.g ) * exp( - ceLane * ceLane / 0.22 ) * ( 0.35 + 0.65 * ceN2.a );
  ceK *= 1.0 + uCeC.w * exp( - ceWt * ceWt / 0.07 ) * ( 0.4 + 0.6 * ceN2.r );
${V.paint ? '  float ceA0 = 1.0 - step( 0.03, vPaint );\n  diffuseColor.rgb *= mix( 1.0, ceK, ceA0 );' : '  diffuseColor.rgb *= ceK;'}
  float ceDw = uCeC.x * ( 0.4 + 1.1 * ceN2.a ) * mix( 1.0, clamp( ( ceW - sign( ceO ) * ceRl ) / ceW, 0.35, 2.2 ), uCeA.y );
  float ceDu = 1.0 - smoothstep( 0.0, ceDw, ceW - ceAo );
  ceDu *= 0.35 + 0.65 * ceDu;
  ceDu = max( ceDu, uCeC.y * exp( - ceO * ceO / 0.3 ) * ceN2.a );
  ceDu *= 0.45 + 0.55 * ceN3.g;
  float ceWet = dot( diffuse, vec3( 1.0 ) ) * uCeD.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, uCeD.rgb * ceWet * ceWet, uCeA.z * ceDu${V.paint ? ' * ceA0' : ''} );${V.krpe ? KRPE_GLSL.replace(/KRPE_A/g, V.paint ? ' * ceA0' : '') : ''}${V.rob ? EDGE + `
  float ceEs = 0.006 + 0.0016 * vCeZ;
  float ceSh = ( 1.0 - smoothstep( ceE - ceEs, ceE + ceEs, ceEd ) ) * step( 0.03, ceEm );
  diffuseColor.rgb *= 1.0 - 0.3 * ceEm * ( 1.0 - smoothstep( ceE, ceE + 0.05, ceEd ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uCeM, vec2( - ceEd * uCeE.z, ceS * uCeE.w ) ).rgb * ceQ.rgb * ( uCeE.y * ceWet ), ceSh );` : ''}
}`;
  /* ---- Grafika AAA, SR2 (docs/grafika-aaa.md): the patches and the sealed cracks of World's roadWear in the road's own shader (no strip
     of decals more: a draw call and its vertices less), from the same atlas (Tex's wear()) in road coordinates. The road in cells along
     it: a patch at most in each cell of uCeK.x m (with the chance uCeK.z), a sealed crack at most in each of uCeK.y m (uCeK.w): across
     the road, along it, or a network or one with its branches, as many of each as roadWear lays (its gaps: every 40-100 m a patch,
     60 % in a wheel track; 25-60, 50-110, 120-260 m the cracks, all of them by the track's wear, KRPE's gostota). A hash of the cell
     picks the place and the size; each lies whole in its cell with a margin, so no seam of the mipmaps shows where the cells meet. In
     the road's colour (diffuse: the rain darkens them with it, as userData.wear does for the decals) ---- */
  const KRPE_GLSL = `
{
  float ceLi = max( 0.8, ceW - 0.6 );
  float ceC = floor( ceS / uCeK.x ), ceH = ceHs( ceC * 1.37 + 11.0 );
  if ( ceH < uCeK.z ) {
    float ceHl = 0.8 + 1.8 * ceHs( ceC + 3.1 ), ceHw = min( 0.5 + 1.1 * ceHs( ceC + 5.7 ), ceLi * 0.9 );
    float ceSc = ( ceC + 0.5 ) * uCeK.x + ( ceHs( ceC + 8.3 ) - 0.5 ) * ( uCeK.x - 2.0 * ceHl - 1.0 );
    float ceLo = ceH < 0.6 * uCeK.z ? ceRl + ( ceHs( ceC + 9.9 ) < 0.5 ? - 0.78 : 0.78 ) : ( ceHs( ceC + 2.3 ) * 2.0 - 1.0 ) * ceW;
    ceLo = clamp( ceLo + ( ceHs( ceC + 4.4 ) - 0.5 ) * 0.6, ceHw - ceLi, ceLi - ceHw );
    vec2 ceQ = vec2( ( ceS - ceSc ) / ceHl, ( ceO - ceLo ) / ceHw );
    vec4 ceX = texture2D( uCeW, vec2( 0.02 ) + clamp( ceQ * 0.5 + 0.5, 0.0, 1.0 ) * 0.46 );
    float ceKp = ceHs( ceC + 6.6 ) < 0.55 ? 0.84 + 0.08 * ceHs( ceC + 7.7 ) : 1.04 + 0.06 * ceHs( ceC + 7.7 );
    diffuseColor.rgb = mix( diffuseColor.rgb, ceX.rgb * ceKp * diffuse, ceX.a * step( abs( ceQ.x ), 1.0 ) * step( abs( ceQ.y ), 1.0 )KRPE_A );
  }
  ceC = floor( ceS / uCeK.y ); ceH = ceHs( ceC * 1.71 + 29.0 );
  if ( ceH < uCeK.w ) {
    float ceTy = ceH / uCeK.w, ceH1 = ceHs( ceC + 3.3 ), ceH2 = ceHs( ceC + 5.1 ), ceH3 = ceHs( ceC + 7.9 ) - 0.5, ceH4 = ceHs( ceC + 9.7 );
    vec2 ceQ; vec4 ceR;
    if ( ceTy < 0.55 ) {   // (across the road: the atlas' long strips, 8:1, a little askew)
      float ceL = min( 2.0 * ceLi, 3.0 + ceH1 * ( 2.0 * ceLi - 2.0 ) ), ceLo = ( ceH2 * 2.0 - 1.0 ) * max( 0.0, ceLi - ceL * 0.5 );
      float ceSc = ( ceC + 0.5 ) * uCeK.y + ceH3 * ( uCeK.y - 4.0 );
      ceQ = vec2( ( ceO - ceLo ) / ( ceL * 0.5 ), ( ceS - ceSc - ( ceH4 - 0.5 ) * 0.3 * ( ceO - ceLo ) ) / ( ceL / 16.0 ) );
      ceR = vec4( 0.004, ceHs( ceC + 1.9 ) < 0.5 ? 0.752 : 0.877, 0.992, 0.121 );
    } else if ( ceTy < 0.87 ) {   // (along it)
      float ceL = 4.0 + 5.0 * ceH1, ceLo = ( ceH2 * 2.0 - 1.0 ) * ( ceLi - 0.5 ), ceSc = ( ceC + 0.5 ) * uCeK.y + ceH3 * ( uCeK.y - ceL - 1.0 );
      ceQ = vec2( ( ceS - ceSc ) / ( ceL * 0.5 ), ( ceO - ceLo - ( ceH4 - 0.5 ) * 0.08 * ( ceS - ceSc ) ) / ( ceL / 16.0 ) );
      ceR = vec4( 0.004, ceHs( ceC + 1.9 ) < 0.5 ? 0.752 : 0.877, 0.992, 0.121 );
    } else {   // (a network of them, or one with its branches: turned any way)
      float ceHh = 1.4 + 0.8 * ceH1, ceLo = ( ceH2 * 2.0 - 1.0 ) * max( 0.0, ceLi - ceHh * 1.12 ), ceSc = ( ceC + 0.5 ) * uCeK.y + ceH3 * ( uCeK.y - 2.24 * ceHh - 1.0 );
      float ceA = ceH4 * 6.2832; vec2 ceD = vec2( ceS - ceSc, ceO - ceLo ), ceCs = vec2( cos( ceA ), sin( ceA ) );
      ceQ = vec2( dot( ceD, ceCs ) / ceHh, dot( ceD, vec2( - ceCs.y, ceCs.x ) ) / ( ceHh * 0.5 ) );
      ceR = vec4( ceHs( ceC + 1.9 ) < 0.5 ? 0.002 : 0.502, 0.502, 0.496, 0.246 );
    }
    vec4 ceX = texture2D( uCeW, ceR.xy + clamp( ceQ * 0.5 + 0.5, 0.0, 1.0 ) * ceR.zw );
    diffuseColor.rgb = mix( diffuseColor.rgb, ceX.rgb * diffuse, ceX.a * ( 0.8 + 0.2 * ceHs( ceC + 6.1 ) ) * step( abs( ceQ.x ), 1.0 ) * step( abs( ceQ.y ), 1.0 )KRPE_A );
  }
}`;
  const KRPE_HASH = 'float ceHs( float n ) { n = fract( n * 0.1031 ); n *= n + 33.33; n *= n + n; return fract( n ); }';   // (no sine: steady on phones' GPUs)
  /* ---- Grafika AAA, SR1 (docs/grafika-aaa.md, N1-N9): the sun's glint on the aggregate's stones (Tex's zrno(): their tilts and their
     gloss), the dry road's sparkle a camera sees towards the sun. Lambert lights per vertex: here the stone's own normal, a half vector
     to the sun (the first directional light) and the shadow the vertex's light already holds (no second look at the shadow map). It
     fades out with the distance (the mipmaps average the stones away before that) and with the wet (ceWet: the darkened colour of
     applyRoad; the wet road's own look stays as it was). Two samples of the tile, turned and scaled apart: no repeat to see ---- */
  const GLINT = `
#if NUM_DIR_LIGHTS > 0
{
  float ceZw = smoothstep( 0.93, 0.995, dot( diffuse, vec3( 1.0 ) ) * uCeD.w );
  float ceZd = length( vCeV ), ceZf = ceZw * ( 1.0 - smoothstep( uCeZ.y * 0.4, uCeZ.y, ceZd ) );
  if ( ceZf > 0.002 ) {
    vec4 ceG1 = texture2D( uCeG, vCe * uCeZ.x );
    vec4 ceG2 = texture2D( uCeG, vec2( vCe.y, - vCe.x ) * ( uCeZ.x * 0.73 ) + 0.37 );
    vec3 ceNn = normalize( vCeNv ), ceXv = ( viewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz;
    vec3 ceTt = normalize( ceXv - ceNn * dot( ceNn, ceXv ) ), ceBt = cross( ceNn, ceTt );
    vec2 ceTl = ( ceG1.rg + ceG2.rg - 1.0 ) * 2.0;
    vec3 ceNs = normalize( ceNn + ceTt * ceTl.x + ceBt * ceTl.y );
    vec3 ceL = directionalLights[ 0 ].direction, ceH = normalize( ceL + vCeV / max( ceZd, 0.001 ) );
    float ceGl = max( ceG1.b, ceG2.b ), ceNh = max( dot( ceNs, ceH ), 0.0 );
    float ceLf = dot( vLightFront * BRDF_Diffuse_Lambert( diffuseColor.rgb ), vec3( 1.0 ) );
    float ceSm = ceLf > 1e-4 ? clamp( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) / ceLf, 0.0, 1.0 ) : 0.0;
    reflectedLight.directDiffuse += directionalLights[ 0 ].color * ( uCeZ.z * ceZf * ceSm * ceGl * ceGl * pow( ceNh, uCeZ.w ) * step( 0.0, dot( ceNn, ceL ) ) );
  }
}
#endif
#include <aomap_fragment>`;
  function roadMat(base, T, cfg, P, V) {
    const m = base.clone(), dirka = cfg.vrsta === 'dirka' ? 1 : 0, prev = base.onBeforeCompile, key = 'cesta' + (V.rob ? 'R' : '') + (V.paint ? 'P' : '') + (V.zrno ? 'Z' : '') + (V.krpe ? 'K' : '') + '|' + base.customProgramCacheKey(), frag = roadFrag(V);
    const U = { uCeN: { value: noiseTex() }, uCeP: { value: P.tex }, uCeA: { value: new THREE.Vector4(1 / T.len, dirka, cfg.kPrah, cfg.kOlje) },
      uCeB: { value: new THREE.Vector4(cfg.kMadez, cfg.kOdsek, cfg.kLise, cfg.kProge || 0) }, uCeC: { value: new THREE.Vector4(cfg.sPrah, dirka ? 0 : 0.35, dirka ? 0 : 0.2, cfg.kKol || 0) }, uCeD: { value: new THREE.Vector4(cfg.prah[0], cfg.prah[1], cfg.prah[2], 1 / Math.max(0.01, base.color.r + base.color.g + base.color.b)) } };
    if (V.rob) { U.uCeM = { value: V.rob.tex }; U.uCeE = { value: new THREE.Vector4(cfg.rob, TMAX, V.rob.uv[0], V.rob.uv[1]) };
      U.uCeF = { value: new THREE.Vector4(Math.max(0, (cfg.robV || 0) - cfg.rob), cfg.kRobV > 0 && cfg.robV > cfg.rob ? 0.8 - 0.2 * cfg.kRobV : 2, 0, 0) }; }
    if (V.zrno) { U.uCeG = { value: V.zrno.tex }; U.uCeZ = { value: new THREE.Vector4(1 / V.zrno.tile, V.zrno.dal, V.zrno.k, V.zrno.sij) };
      m.ceZrno = V.zrno.tex; }   // (a key of the material's own: render.js's buildWorld finds it there and sends the shared picture up with the others, N3)
    if (V.krpe) { const g = V.krpe.k.gostota, LP = 20, LC = 12;   // (cells of 20 m and 12 m; the chances as roadWear's gaps at the same wear)
      U.uCeW = { value: V.krpe.tex }; U.uCeK = { value: new THREE.Vector4(LP, LC, clamp(LP * Math.sqrt(g) / 70, 0, 0.9), clamp(LC * g * (1 / 60 + 1 / 105 + 1 / 260), 0, 0.9)) }; }
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);   // (whatever the builder's material has in its shader already)
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCe;' + (V.rob ? '\nvarying float vCeZ;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>\nvCe = vec2( uv.y * ${TILE.toFixed(1)}, uv.x * ${TILE.toFixed(1)} );`);
      if (V.rob) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCeZ = - mvPosition.z;');
      if (V.zrno) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCeV, vCeNv;').replace('#include <project_vertex>', '#include <project_vertex>\nvCeV = - mvPosition.xyz; vCeNv = normalize( transformedNormal );');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeG; uniform vec4 uCeZ; varying vec3 vCeV, vCeNv;').replace('#include <aomap_fragment>', GLINT); }
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN, uCeP; uniform vec4 uCeA, uCeB, uCeC, uCeD; varying vec2 vCe;' + (V.rob ? '\nuniform sampler2D uCeM; uniform vec4 uCeE, uCeF; varying float vCeZ;' : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>' + frag);
      if (V.krpe) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeW; uniform vec4 uCeK;\n' + KRPE_HASH);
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
  const PAINT_EDGE = `
{${HEAD({ rob: true })}${EDGE}
  if ( ceE > 0.001 && ceEd < ceE ) discard;
}`;
  function paintMat(base, cfg, under, R) {
    const m = base.clone(), U = { uCeN: { value: noiseTex() }, uCeU: { value: new THREE.Vector3(under[0], under[1], under[2]) }, uCeL: { value: cfg.barva } };
    const prev = base.onBeforeCompile, key = 'cestaBarva' + (R ? 'R' : '') + '|' + base.customProgramCacheKey();
    if (R) for (const k of ['uCeP', 'uCeA', 'uCeE', 'uCeF']) U[k] = R[k];
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCeW;' + (R ? '\nattribute vec2 ceSO; varying vec2 vCe;' : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvCeW = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;' + (R ? '\nvCe = ceSO;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCeN; uniform vec3 uCeU; uniform float uCeL; varying vec2 vCeW;' + (R ? '\nuniform sampler2D uCeP; uniform vec4 uCeA, uCeE, uCeF; varying vec2 vCe;' : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>' + (R ? PAINT_EDGE : '') + PAINT_FRAG);
    };
    m.customProgramCacheKey = () => key; m.userData.cesta = 'barva'; m.userData.ceU = U;
    return m;
  }

  const TONE = [0.40, 0.41, 0.43];   // (the asphalt texture's average tone, Tex's asphalt(): what shows where the paint is worn through)

  /* ---- at the end of a world's build (World's finish): the track's road and paint take their worn materials ---- */
  function finish(o, tex, T, tier) {
    const cfg = T && T.def && PROGE[T.def.id]; o.cesta = null;
    if (!cfg || !o || !o.root || !o.asphaltMat || !o.asphaltMat.isMeshLambertMaterial || !tex || !tex.asphalt || o.asphaltMat.map !== tex.asphalt) return;
    const N = T.N, ds = T.ds, open = T.open, HY = (i) => T.hy[i];
    let seed = 0; for (const ch of String(T.def.id)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    // the track's samples in a grid of 12 m cells: the nearest one to a point
    const CELL = 12, grid = new Map(), key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
    for (let i = 0; i < N; i++) { const k = key(Math.floor(T.px[i] / CELL), Math.floor(T.pz[i] / CELL)); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(i); }
    const near = (x, y, z) => { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let best = -1, bd = 1e9;   // (the height counts fourfold: where the road crosses itself, the sample of the vertex's own level)
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = grid.get(key(cx + a, cz + b)); if (!c) continue; for (const i of c) { const dx = x - T.px[i], dz = z - T.pz[i], dy = y - HY(i), d = dx * dx + dz * dz + 4 * dy * dy; if (d < bd) { bd = d; best = i; } } }
      return best; };
    const rows = new Array(N);   // (the road's surface as the builder laid it, per sample: [offset, height, offset, height ...]; a banked bend's too)
    // the builder's road UVs: nearly every vertex where its UV says, between the samples too (Pikes Peak's mesh holds its patches, crack
    // seals and paint, draped between the rows; a chunk that holds a side road's mouth has that street's own UVs on it: Chapman's, Los Caracoles')
    const isRoad = (g) => {
      const P = g.attributes.position, UV = g.attributes.uv; if (!P || !UV || P.count < 4) return false;
      const st = Math.max(1, Math.floor(P.count / 48)); let n = 0, ok = 0;
      for (let k = 0; k < P.count; k += st) {
        n++; const f = UV.getY(k) * TILE / ds, i0 = Math.floor(f + 1e-4), t = Math.max(0, f - i0), i = open ? i0 : ((i0 % N) + N) % N, j = open ? i + 1 : (i + 1) % N; if (i < 0 || i >= N || (t > 0.02 && j >= N)) continue;
        const q = t > 0.02 ? j : i, tt = t > 0.02 ? t : 0, L = (A) => A[i] + (A[q] - A[i]) * tt, oo = UV.getX(k) * TILE - lerp(T.wAt(i), T.wAt(q), tt), dx = P.getX(k) - (L(T.px) + L(T.nx) * oo), dz = P.getZ(k) - (L(T.pz) + L(T.nz) * oo);
        if (dx * dx + dz * dz <= 0.01) ok++;
      }
      return n >= 4 && ok >= 0.8 * n; };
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
      const B = cfg.bankina || (n ? [C3[0] / n, C3[1] / n, C3[2] / n] : [0.62, 0.6, 0.55]);
      if (!found) { has[0].fill(1); has[1].fill(1); }
      for (let i = 0, last = -1; i < N; i++) { if (cnt[i]) { last = i; continue; } const j = last >= 0 && i - last <= 6 ? last : -1; for (let c = 0; c < 3; c++) tint[i * 3 + c] = j >= 0 ? tint[j * 3 + c] : B[c]; }
      // clean: the bridges, the galleries, the side roads' mouths, the builder's own spans
      const clean = [new Uint8Array(N), new Uint8Array(N)], d = T.def, S0 = T.startS || 0;
      const span = (s0, s1, sd) => { for (let s = s0; s <= s1 + ds / 2; s += ds / 2) { if (open && (s < 0 || s > len)) continue; const i = T.idx(((s % len) + len) % len); if (!(sd > 0)) clean[0][i] = 1; if (!(sd < 0)) clean[1][i] = 1; } };
      for (const [a, b] of d.bridges || []) span(S0 + a - 3, S0 + b + 3, 0);
      if (d.loopBridge) span(S0 + d.loopBridge[0] - 1, S0 + d.loopBridge[1] + 1, 0);
      for (const [a, b] of d.galleries || []) span(S0 + a - 2, S0 + b + 2, 0);
      for (const [a, b, sd] of o.cestaRob || []) span(a, b, sd || 0);
      if (T.stubs && T.stubs.length && World.api && World.api.stubGeo) { const M = World.api.stubGeo({}).mouthE; for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (M[si][i]) { clean[si][i] = 1; if (i > 0) clean[si][i - 1] = 1; if (i < N - 1) clean[si][i + 1] = 1; } }
      const on = [new Uint8Array(N), new Uint8Array(N)]; let n1 = 0;   // (per side and sample: the edge broken there; profil() eases it in and out)
      for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (has[si][i] && !clean[si][i]) { on[si][i] = 1; n1++; }
      info.rob = Math.round(n1 / (2 * N) * 100);   // (for the tests: the share of the road's two edges that is broken, %)
      return { tint, on, uv: uvs, tex: tex.makadam, shoulders: found };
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
    const Z = zrno(T, tier), V = { paint: road.some(m => !!m.geometry.attributes.paint), rob: cfg.rob > 0 && tex.makadam ? robData() : null, zrno: Z && tex.zrno ? Object.assign({ tex: tex.zrno }, Z) : null };
    const K = krpe(T, tier, o, tex); V.krpe = K ? { tex: tex.wear, k: K } : null;
    if (V.zrno) info.zrno = 1;
    if (V.krpe) info.krpe = 1;
    const P = profil(T, cfg, seed, V.rob), rm = roadMat(o.asphaltMat, T, cfg, P, V); if (o.ownTex) o.ownTex.push(P.tex);
    for (const m of road) { m.material = rm; info.asfalt++; }
    for (const m of cand) {
      if (!isPaint(m.geometry)) continue;
      const mt = m.material; let c = pm.get(mt); if (!c) pm.set(mt, c = paintMat(mt, cfg, under, V.rob ? rm.userData.ceU : null));
      if (V.rob) soAttr(m.geometry);
      m.material = c; info.barva++;
    }
    o.cesta = info;   // (for the tests: how many meshes took each look)
    o.cestaMat = rm; o.cestaRobData = V.rob;
  }

  /* ---- Grafika AAA, H2′ (docs/grafika-aaa.md, N1-N9): the road markings a builder adds by sources, gated per track. OZNAKE[id]: the
     markings switched on for the track (default none: 0); a frozen track (test, pending) never takes any, whatever the table says.
     Empty: Kildare's yellow edge line on the R409 was taken out on 26. 11. (no public source reachable for RRM 025's sizes, and OSM has
     no markings on that way) ---- */
  const OZNAKE = {};
  function oznake(T, kljuc) {
    const d = T && T.def; if (!d || d.test || d.pending) return 0;
    const z = OZNAKE[d.id]; return z && z[kljuc] ? 1 : 0;
  }
  /* ---- Grafika AAA, SR1: the asphalt's grain in the sun's light, gated per track (default none: 0; a frozen track never). ZRNO[id]:
     tile (m: the grain texture's tile, Tex's zrno()), dal (m: where the glint has faded out), k (its strength, of the sun's light), sij
     (the stones' polish: the glint's width). Only from SREDNJA up (tier 1); NIZKA keeps the grain baked into the asphalt's colour alone
     (0 ms). spa: the pilot (N4/N5); an assumption, no source on its own mix yet: a circuit's fine dense-graded asphalt of crushed stone. on: 0 until N9's
     measurement on a weak and a mid phone (the coordination's decision); a capture turns it on with ZRNO.spa.on = 1 before the build ---- */
  const ZRNO = { spa: { on: 0, tile: 1.0, dal: 38, k: 0.42, sij: 90 } };
  function zrno(T, tier) {
    const d = T && T.def; if (!d || d.test || d.pending || (tier == null ? 2 : tier) < 1) return null;
    const z = ZRNO[d.id]; return z && z.on ? z : null;
  }
  /* ---- Grafika AAA, SR2: the patches and the sealed cracks in the road's shader (KRPE_GLSL), gated per track (default none: 0; a frozen
     track never, Jezero Ring with them). Where the gate is open World's roadWear leaves them out (its strips keep the rubber and the
     arrows to the pits) and so does every tier, NIZKA too (else NIZKA would lose them). KRPE[id]: gostota, how worn (0-1, as roadWear's
     kw): from OSM's surface and smoothness of the track's ways by tools/proga-podatki.py (wear_density; its output's "wear"). spa: the
     pilot; OSM: highway=raceway, surface=asphalt, no smoothness: 0.3 (a modern circuit's, the same as roadWear's for it); the places of
     the patches and cracks are made up (procedural), an assumption (docs/proge/spa.md). on: 0 until N9's measurement ---- */
  const KRPE = { spa: { on: 0, gostota: 0.3 } };
  function krpe(T, tier, o, tex) {
    const d = T && T.def; if (!d || d.test || d.pending || !PROGE[d.id]) return null;
    const z = KRPE[d.id]; if (!z || !z.on) return null;
    if (o && (!o.asphaltMat || !o.asphaltMat.isMeshLambertMaterial || !tex || !tex.wear || o.asphaltMat.map !== tex.asphalt)) return null;   // (finish()'s own test: the road takes its shader, or the decals stay)
    return z;
  }
  /* ---- side roads for the look only (package E, docs/realizem/paket-e.md) ----
     ceste: the generator's rows [s, side, class (0 a driveway or a track, 1 a street, 2 tertiary, 3 secondary or a main road), width (m),
     one-way, end (0 fades into the terrain, 1 joins another of these roads), [x, z, …]]; the side and the place of the mouth are taken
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
    const hs = (px[1] - px[0]) * nz[0] - (pz[1] - pz[0]) * nx[0], E = [-1, -0.5, 0, 0.5, 1], R = [], ustja = [], krogi = [];
    for (let ri = 0; ri < ceste.length; ri++) {
      const c = ceste[ri], razred = c[2], hw = Math.max(1.2, c[3] / 2), eno = !!c[4], konec = c[5], xy = c[6], np = xy.length >> 1; if (np < 2) continue;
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
      // the opening in the wall: where the two edges cross the fence line; the gap in the edge line: the mouth's two corners
      const fen = (k) => { const e = E[k], f = (m) => { const p = P(m, e); mr(p[0], p[1]); return Q.d <= Q.bar + 0.3; }; let u = u0[k]; const lim = Math.min(uEnd - 0.5, u0[k] + 30); while (u < lim && f(u + 0.25)) u += 0.25; if (u >= lim) return NaN; const p = P(bis(f, u, u + 0.25), e); mr(p[0], p[1]); return Q.lat === side ? Q.i + Q.t : NaN; };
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
      odpri(si, 1, zid[0], zid[1]); odpri(si, 2, crt[0], crt[1]);
      { let a = crt[0] * ds - 0.4, b = crt[1] * ds + 0.4; if (a < 0) { a += L; b += L; } ustja.push([a, b, side]); }
      for (let u = uc, st = Math.max(2, hw * 1.2); u <= uEnd; u += st) { const p = at(u); krogi.push([p[0], p[1], hwf(u) + 1.8]); }
      mr(V[1][2][0], V[1][2][2]);
      R.push({ razred, hw, eno, konec, side, si, i0, zid, crt, V, OFF, UU, dr, nr, D, hwM: hwf(u0[2] + 0.6), dp: Math.max(0.5, Q.d - Q.w + 0.15), hh: hsh(ri, 3) });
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
    // pale gravel), a fading end takes the ground's colour
    const asfalt = (RBc, barva) => {
      const B = new Map();
      for (const r of R) {
        const kb = r.i0 >> 8; let g = B.get(kb); if (!g) B.set(kb, g = new RBc(true));
        const m = ton(r.i0), k1 = 0.78 * (0.92 + 0.14 * r.hh), own = r.razred ? [k1, k1, k1 * 1.02] : [1.5, 1.42, 1.26].map(v => v * (0.94 + 0.1 * r.hh)); let prev = -1;
        for (let k = 0; k < r.nr; k++) {
          const d = r.dr[k], c = mix3([m, m, m * 1.02], own, sstep(0.3, r.razred ? 5 : 3.5, d)), fd = r.konec ? 0 : sstep(r.D - 6, r.D - 0.5, d);
          const cols = r.V[k].map((p, j) => { const q = j === 0 || j === 4 ? 0.95 : 1, v = [c[0] * q, c[1] * q, c[2] * q]; if (!fd) return v; const gc = barva(p[0], p[2]); return mix3(v, [gc[0] * 1.2, gc[1] * 1.2, gc[2] * 1.2], fd); });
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
        if (!r.razred || o.barva === false || !o.drzava) continue;   // (no country given: no paint, #1011)
        // the paint on the apron (the first two rows), 1.5 cm over the strip
        const AP = (e, t) => { const cc = clamp((e + 1) * 2, 0, 3.999), k = Math.floor(cc), f = cc - k, a = mix3(r.V[0][k], r.V[0][k + 1], f), b = mix3(r.V[1][k], r.V[1][k + 1], f); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 0.015, lerp(a[2], b[2], t)]; };
        // the entering lane across the road, o from la to lb (+o is the right going out, so the left of a driver coming to the main road)
        const tt = (x) => Math.min(0.97, x / r.dp), la = r.eno || !lev ? -(r.hw - 0.15) : 0.1, lb = r.eno || lev ? r.hw - 0.15 : -0.1;
        if (r.razred === 1) {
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
        const s0 = 0.25 + (r.razred === 1 ? C.stop : C.prednost[1]) + 0.6, s1 = r.D - (r.konec ? 1 : 3);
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
        // letter's top and the arrow's heads toward it, the first letter on the driver's left): the word (C.napis) on a street, 1.6 m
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
        if (r.razred === 1 && C.napis && W >= 0.25 && s1 >= s0 + 2.5) {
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

  World.cesta = { finish, crte, precne, oznake, OZNAKE, zrno, ZRNO, krpe, KRPE, stranske, svetilka, postaja, CRTE, PROGE, BELA, RUMENA };
})();
