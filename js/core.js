/* =========================================================================
   CORE — track, car physics, AI, race logic (no DOM, no THREE)
   World: x = east (screen right), z = south (screen down), y = up.
   Heading h: forward = (cos h, sin h); right = (-sin h, cos h).
   Positive yaw rate = turning right (clockwise on screen).
   ========================================================================= */
const Core = (function () {
  'use strict';
  const G = 9.81;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const wrapPi = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function rng(seed) { // mulberry32
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0; let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // the random events of a race that change the game (a wheel off, the debris, the AI's reactions and mistakes …): from rand(), the
  // stepped race's numbers (Race.rnd: Race.step and aiControl set RAND to them). A repeatable race (opts.repro, the test mode: the quick
  // entry's ?seme=, a test) draws them from its seed, so the same race twice is the same, whatever Math.random does; else Math.random,
  // as ever (the tests that seed Math.random keep their sequence and the golden references theirs)
  const MR = () => Math.random();
  let RAND = MR;
  const rand = () => RAND();

  /* ---------------------------------------------------------------------
     TRACK
     --------------------------------------------------------------------- */
  // The track definitions (layout, heights, scenery anchors, named places) live in js/tracks/<id>.js, one file per track.
  // Each adds itself to TRACK_DEFS; index.html loads them before this file, in the order of the track menu. (In Node, load
  // Core with tests/lib/core.js, which reads the track files first; a plain require of this file gives a Core without tracks.)
  const TRACKS = (typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS : []).slice();
  const TRACK_DEF = TRACKS.find(d => d.id === 'jezero'), PIKES_DEF = TRACKS.find(d => d.id === 'pikes');   // (exported by name)

  // centripetal Catmull-Rom through the control points. Closed loop by default; open = a road with two ends
  // (phantom end points mirror the first / last segment, and the last point itself is appended).
  function catmullRom(pts, n, open) {
    const out = [], N = pts.length;
    const P = open ? (i) => (i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= N ? [2 * pts[N - 1][0] - pts[N - 2][0], 2 * pts[N - 1][1] - pts[N - 2][1]] : pts[i]) : null;
    for (let i = 0; i < (open ? N - 1 : N); i++) {
      const p0 = open ? P(i - 1) : pts[(i - 1 + N) % N], p1 = pts[i], p2 = open ? P(i + 1) : pts[(i + 1) % N], p3 = open ? P(i + 2) : pts[(i + 2) % N];
      const tj = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5);
      const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
      const L = (a, b, ta, tb, t) => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      for (let k = 0; k < n; k++) {
        const t = t1 + (t2 - t1) * k / n;
        const A1 = L(p0, p1, t0, t1, t), A2 = L(p1, p2, t1, t2, t), A3 = L(p2, p3, t2, t3, t);
        const B1 = L(A1, A2, t0, t2, t), B2 = L(A2, A3, t1, t3, t);
        out.push(L(B1, B2, t1, t2, t));
      }
    }
    if (open) out.push([pts[N - 1][0], pts[N - 1][1]]);
    return out;
  }

  // side roads (Track._buildStubs): the polyline's step (m), the mouth's corners (the kerb returns: an arc of radius r m tangent to the road's
  // edge and the side road's, per corner; r by kind: a street, a service road or forest road, a narrow driveway; the arc's tangent at most lt m
  // along the side road, its width at most em m), the region around one beyond its limit that still counts as in it (rm m: what flies over
  // its edge comes back down onto it), the barrier's clearance from a mouth (gc m: it ends this far before the kerb return, as a guard rail's
  // end does; the traffic does not pull up there either)
  const SNS = 6, SR = { ds: 2, r: [6.5, 4.5, 4.5], rN: 3.2, lt: 24, em: 12, rm: 4, gc: 2, po: 0.5 }, _sp = { S: null, j: -1, f: 0, t: 0, u: 0, kx: 1, kz: 0 }, _n2 = [0, 0];
  // the run-off's surfaces (def.roSurf, Track._buildRunoff): the run-length code's digits; per class (0 asphalt, 1 light paving, 2 grass, 3 gravel or bare
  // earth) its channel in the atlas (R paving, G grass, B gravel, A asphalt) and the surface it drives as (Track.surface: paving as asphalt, gravel as makadam)
  const RO_A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', RO_DIG = new Uint8Array(128), RO_CH = [3, 0, 1, 2], RO_SF = [0, 0, 2, 5], _roQ = { a: -1, u: 0 };
  for (let k = 0; k < 64; k++) RO_DIG[RO_A64.charCodeAt(k)] = k;

  // the braking boards' plate (Track.brakeBoards, World's brakeBoards): width, height (m), its lower edge above the road on the verge (y0) and over
  // a barrier (y1: above the cars by the wall and the spectators behind it)
  const BB = { w: 2.0, h: 1.5, y0: 0.5, y1: 1.9 };

  // the marbles (Race mb, a race with tyres): the bits of rubber the tyres shed, swept off the racing line to the outside of the corners
  // (Track.marbles). The band: gap m beside the line, wd m wide at most, edge m short of the road's edge; in a bend of the line tighter than
  // r0 m, all of it from r1 m. n: the car-laps that lay most of it (1 - 1/e of the thickest), wash: the s at full water for the rubber laid
  // to fall to 1/e; g: the grip a car loses on the thickest of it
  const MARB = { gap: 1.3, wd: 3.2, edge: 0.3, r0: 350, r1: 70, n: 20, wash: 25, g: 0.06 };
  // the rubbered-in racing line (84, Race mb.rb, with the marbles: the same rubber laid, a slower build): the line darkens with it over the
  // race (RUB.n car-laps for most of it; the rain washes it as the marbles). A car on it grips a little more (RUB.g on the darkest, its
  // middle within RUB.in m of the line, none from RUB.out m: beside it the marbles' band takes over, MARB.gap, so nothing is counted twice)
  const RUB = { n: 60, g: 0.02, in: 0.6, out: 1.2 };
  // cold tyres after a stop (105, every car with tyres, the rivals as the player): a new set from the pits grips TCOLD.g less while cold
  // (ty.cold 1 from the fitting to the way out of the lane, ty.co the distance there), warming up smoothly over the first TCOLD.d of a lap
  // after it (ty.cold to 0, Race._weather). The KOLIBRI keeps its own (KT.cold, Car.kt). A set kept on at a stop, the start's: never cold
  const TCOLD = { g: 0.1, d: 0.5 };
  // the co-driver's words (docs/sovoznik.md): a call of Track.paceNotes is a list of tokens, read in English by codrvSay (the voice, the
  // same words on every phone) and written in the game's language by codrvCap (the caption on the HUD). A bend: its side L / R and its
  // grade 1-6 (noteGrade: by its tightest radius, 1 the slowest), 'flat' + side a gentle one, 'hairpin' / 'square' + side; then long,
  // tightens, opens, 'over' + crest / jump / bigjump, 'onto' + gravel / tarmac / cobbles. Alone: crest, jump, bigjump, onto + surface,
  // 'ring' + straight / L / R (a roundabout by its exit), 'chicane' + L / R (its first way). Between notes 'into' (the next within 30 m)
  // or 'and' (70 m); 'caution' first; at the end 'dNNN' (the straight after it, m to 50) and 'fin' (the finish after that straight)
  // the roads he reads (game.js adds: not on the new map with its missions, nor in the driving school): every real open road (a rally stage
  // too), not a test track; the roads of the USA but Pikes Peak are test tracks by the user's choice of 5. 11. 2026, by this list until
  // def.test is on them
  const CD_SKIP = ['baldy', 'beartooth', 'bigsur', 'maunakea', 'moki', 'mulholland', 'palomar', 'uncompahgre'];
  const codrvRoad = (def) => !!(def && def.open && !def.test && !CD_SKIP.includes(def.id));
  const noteGrade = (R) => R < 16 ? 1 : R < 26 ? 2 : R < 38 ? 3 : R < 55 ? 4 : R < 80 ? 5 : R < 120 ? 6 : 0;
  const CD_EN = { L: 'left', R: 'right', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', flat: 'flat', hairpin: 'hairpin', square: 'square', long: 'long', tightens: 'tightens', opens: 'opens',
    over: 'over', crest: 'crest', jump: 'jump', bigjump: 'big jump', onto: 'onto', gravel: 'gravel', tarmac: 'tarmac', cobbles: 'cobbles', ring: 'roundabout', straight: 'straight', chicane: 'chicane',
    into: 'into', and: 'and', caution: 'caution', fin: 'to finish' };
  const CD_DIST = ['one hundred', 'one fifty', 'two hundred', 'two fifty', 'three hundred', 'three fifty', 'four hundred', 'four fifty', 'five hundred'];
  const cdDist = (w) => /^d\d+$/.test(w) ? +w.slice(1) : 0;
  function codrvSay(t) {
    let out = '';
    for (const w of t) { const d = cdDist(w), word = d ? CD_DIST[d / 50 - 2] : CD_EN[w]; out += !out ? word : (d ? ', ' : ' ') + word; if (w === 'caution') out += ','; }
    return out;
  }
  // the caption (game.js #h-codrv) at most CD_MAX characters: a call of one note in full ('LEVO 4 · DOLGO'), of two or three the sides short
  // ('L4 › D3 ZAPIRA'); too long: without the straight after it, then without the extras. Every note of the call stays (the next call
  // begins after them: a note left out would never be shown), so a long one takes two lines on a phone held upright (the roads': 34
  // characters at most), three at CD_MAX2 (tests/sovoznik.test.js: every road's under it; browser/sovoznik.test.mjs: over nothing of the HUD)
  const CD_MAX = 24, CD_MAX2 = 44;
  const CD_CAP = {
    sl: { L: 'LEVO', R: 'DESNO', Ls: 'L', Rs: 'D', flat: 'POLNO', flatAfter: true, hairpin: 'LASNICA', square: 'DEVETDESET', squareS: '90', long: 'DOLGO', tightens: 'ZAPIRA', opens: 'ODPIRA', crest: 'GRBINA', jump: 'SKOK',
      bigjump: 'VELIK SKOK', onto: 'NA', gravel: 'MAKADAM', tarmac: 'ASFALT', cobbles: 'TLAKOVCE', ring: 'KROŽIŠČE', straight: 'NARAVNOST', chicane: 'ŠIKANA', caution: 'POZOR', fin: 'DO CILJA' },
    en: { L: 'LEFT', R: 'RIGHT', Ls: 'L', Rs: 'R', flat: 'FLAT', hairpin: 'HAIRPIN', square: 'SQUARE', long: 'LONG', tightens: 'TIGHTENS', opens: 'OPENS', crest: 'CREST', jump: 'JUMP',
      bigjump: 'BIG JUMP', onto: 'ONTO', gravel: 'GRAVEL', tarmac: 'TARMAC', cobbles: 'COBBLES', ring: 'ROUNDABOUT', straight: 'STRAIGHT', chicane: 'CHICANE', caution: 'CAUTION', fin: 'TO FINISH' }
  };
  function codrvCap(t, lang) {
    const W = CD_CAP[lang] || CD_CAP.sl, notes = [[]];
    let caution = false, d = 0, fin = false;
    for (const w of t) {
      if (w === 'caution') caution = true; else if (w === 'into' || w === 'and') notes.push([]); else if (cdDist(w)) d = cdDist(w); else if (w === 'fin') fin = true; else notes[notes.length - 1].push(w);
    }
    const note = (n, full, extras) => {   // one note: what it is (a bend's side and grade), then its extras
      const a = n[0], b = n[1], side = (x) => W[full ? x : x + 's'];
      let head, i = 2;
      if (a === 'L' || a === 'R') head = full ? W[a] + ' ' + b : W[a + 's'] + b;
      else if (a === 'flat') head = W.flatAfter ? side(b) + ' ' + W.flat : W.flat + ' ' + side(b);
      else if (a === 'hairpin' || a === 'square' || a === 'chicane') head = (!full && W[a + 'S'] || W[a]) + ' ' + side(b);   // (short: '90 L')
      else if (a === 'ring') head = W.ring + ' ' + (b === 'straight' ? W.straight : side(b));
      else if (a === 'onto') head = W.onto + ' ' + W[b];
      else { head = W[a]; i = 1; }   // crest, jump, bigjump
      const ex = [];
      for (; i < n.length; i++) { const w = n[i]; if (w === 'onto') ex.push(W.onto + ' ' + W[n[++i]]); else if (w !== 'over') ex.push(W[w]); }
      return extras && ex.length ? head + (full ? ' · ' : ' ') + ex.join(full ? ' · ' : ' ') : head;
    };
    const pre = caution ? W.caution + ' · ' : '', tail = d ? ' · ' + d + (fin ? ' ' + W.fin : '') : '';
    const cap = (full, extras, withTail) => pre + notes.map(n => note(n, full, extras)).join(' › ') + (withTail ? tail : '');
    for (const [full, extras, withTail] of [[1, 1, 1], [0, 1, 1], [0, 1, 0]]) {
      if (full && notes.length > 1) continue;
      const s = cap(full, extras, withTail); if (s.length <= CD_MAX) return s;
    }
    return cap(0, 0, 0);
  }
  class Track {
    constructor(def) {
      this.def = def;
      this.w = def.halfWidth;
      // def.open: a point-to-point road (hill climb). Sample 0 = points[0] (bottom end), sample N-1 = the last point (top end);
      // nothing wraps: every neighbour lookup is clamped to [0, N-1] instead of taken modulo N.
      const open = this.open = !!def.open;
      const dense = catmullRom(def.points, 32, open);
      // arc length resample
      const M = dense.length, cum = [0], MS = open ? M - 1 : M;
      for (let i = 0; i < MS; i++) { const a = dense[i], b = dense[(i + 1) % M]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
      const len = cum[MS];
      const N = open ? Math.round(len / 2.0) + 1 : Math.round(len / 2.0);   // open: the last sample lands on the end of the road
      const ds = open ? len / (N - 1) : len / N;
      this.N = N; this.ds = ds; this.len = len;
      const px = this.px = new Float32Array(N), pz = this.pz = new Float32Array(N);
      let j = 0;
      for (let k = 0; k < N; k++) {
        const s = k * ds;
        if (open) while (j < MS - 1 && cum[j + 1] < s) j++;
        else while (cum[j + 1] < s) j++;
        const a = dense[j], b = dense[(j + 1) % M];
        let t = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]); if (open) t = clamp(t, 0, 1);
        px[k] = a[0] + (b[0] - a[0]) * t; pz[k] = a[1] + (b[1] - a[1]) * t;
      }
      const tx = this.tx = new Float32Array(N), tz = this.tz = new Float32Array(N);
      const nx = this.nx = new Float32Array(N), nz = this.nz = new Float32Array(N);
      const hd = this.hd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const a = open ? Math.max(0, i - 1) : (i - 1 + N) % N, b = open ? Math.min(N - 1, i + 1) : (i + 1) % N;
        let dx = px[b] - px[a], dz = pz[b] - pz[a]; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
        tx[i] = dx; tz[i] = dz; nx[i] = -dz; nz[i] = dx; hd[i] = Math.atan2(dz, dx);
      }
      // signed curvature (positive = right turn) smoothed
      const kr = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        if (open) { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); kr[i] = wrapPi(hd[b] - hd[a]) / ((b - a) * ds); continue; }
        const a = (i - 3 + N) % N, b = (i + 3) % N;
        kr[i] = wrapPi(hd[b] - hd[a]) / (6 * ds);
      }
      const k = this.k = new Float32Array(N);
      for (let i = 0; i < N; i++) { let s = 0; for (let o = -3; o <= 3; o++) s += kr[open ? clamp(i + o, 0, N - 1) : (i + o + N) % N]; k[i] = s / 7; }

      this._buildSections(def);
      this._buildElevation(def);
      this._findCrossings();
      this._buildEdges();
      this._buildRacingLine();
      this._buildCorners();
      // start line index: nearest sample to startX on main straight (first straight near z of point 0)
      let best = 0, bd = 1e9;
      for (let i = 0; i < N; i++) {
        const d = def.start ? Math.hypot(px[i] - def.start[0], pz[i] - def.start[1]) : Math.abs(px[i] - def.startX) + Math.abs(pz[i] - def.points[0][1]) * 3;
        if (d < bd) { bd = d; best = i; }
      }
      this.startIdx = best; this.startS = best * ds;
      // finish line, checkpoints and heights (open roads). Closed circuits: finish = start, no checkpoints.
      if (open) {
        this.finishIdx = def.finish ? this.nearestIdx(def.finish[0], def.finish[1]) : N - 1;
        this.finishS = this.finishIdx * ds;
        this.raceLen = this.finishS - this.startS;
        this.cpS = (def.cps || []).map(p => this.nearestIdx(p[0], p[1]) * ds).filter(s => s > this.startS && s < this.finishS).sort((a, b) => a - b);
        this.hStart = this.hy[this.startIdx]; this.hFinish = this.hy[this.finishIdx];
      } else {
        this.finishIdx = this.startIdx; this.finishS = this.startS; this.raceLen = len; this.cpS = []; this.hStart = 0; this.hFinish = 0;
      }
      this.cpDist = this.cpS.map(s => s - this.startS);   // metres from the start line
      // named places (def.names = [[name, x, z, lines?], ...] snapped to the centre line, or { n, d, say?, hud? } with d = metres after the
      // start line, for scaled roads): { n, d, say, hud } in lap order (HUD label, commentator lines or null; hud false: a place the
      // commentator names but the HUD does not show, e.g. one of an invented section). Open roads keep only the run.
      this.names = (def.names || []).map((e) => {
        const arr = Array.isArray(e), n = arr ? e[0] : e.n, say = arr ? e[3] : e.say;
        let d = !arr && e.d != null ? +e.d : this.nearestIdx(arr ? e[1] : e.x, arr ? e[2] : e.z) * ds - this.startS;
        if (!open) d = ((d % len) + len) % len;
        return { n, d, say: Array.isArray(say) && say.length ? say : null, hud: arr || e.hud !== false };
      }).filter(q => !open || (q.d >= 0 && q.d <= this.raceLen)).sort((a, b) => a.d - b.d);
      // banked corners (def.bank = [[from, to, slope], ...], metres after the start line; closed circuits): the road surface tilts across
      // its width towards the inside of the bend (slope = height lost per metre towards the inside), eased in and out over ~20 m
      this.bank = null;
      if (def.bank && !open) {
        const bk = this.bank = new Float32Array(N), bs = this.bankSide = new Int8Array(N);
        for (const [a, b, sl] of def.bank) {
          let km = 0; for (let d = a; d <= b; d += ds) km += this.k[this.idx(this.startS + d)];
          const side = km > 0 ? 1 : -1;   // the inside of the bend
          for (let d = a - 22; d <= b + 22; d += ds / 2) { const i = this.idx(this.startS + d), f = Math.min(sstep(a - 22, a + 6, d), sstep(b + 22, b - 6, d)); if (sl * f > bk[i]) { bk[i] = sl * f; bs[i] = side; } }
        }
      }
      // a road's own relief across its width (def.cross(track) -> (s, d, out) => out, as bankAt below: the surface's height over the road's
      // profile at d m from its middle and its slope across there; Killar's ruts, hollows and ridges, js/tracks/killar.js): read where a
      // banked bend's tilt is (the cars' step, the marks, the lines, the splashes); no bend banked by it (bank 0: the speeds as without it);
      // Track.relief: the open road's traffic stands on it too (Traffic, below)
      if (typeof def.cross === 'function') { const f = def.cross(this); if (f) { this.bank = new Float32Array(N); this.bankSide = new Int8Array(N); this.bankAt = f; this.relief = true; } }
      // more run-off where a track asks for it (def.wide = [[from, to, side (-1 left, 1 right), metres], ...], metres after the start line;
      // closed circuits, and the pull-outs of an open road: Big Sur): the barrier on that side moves out, eased in and out over 30 m
      if (def.wide) for (const [a, b, sd, m, e0] of def.wide) { const e = e0 || 30; for (let d = a - e; d <= b + e; d += ds) {   // (e: the ease, default 30 m; a junction's mouth on a street circuit: a few metres)
        const i = this.idx(this.startS + d), f = Math.min(sstep(a - e, a, d), sstep(b + e, b, d)); if (sd < 0) this.bl[i] += m * f; else this.br[i] += m * f;
      } }
      // gravel strips (def.gravelStrips = [[from, to, side, width], ...], metres after the start line, side -1 left / 1 right; closed
      // circuits): a band of gravel from the kerb's outer edge outwards, as the strips the Styria circuit laid at the exits of Turns 9 and
      // 10 in 2024 against running wide (see surface: gravel there even where the run-off beyond it is asphalt)
      this.gstrip = null;
      if (def.gravelStrips && !open) {
        const g = this.gstrip = [new Float32Array(N), new Float32Array(N)];
        for (const [a, b, side, wd] of def.gravelStrips) for (let d = a; d <= b; d += ds / 2) g[side > 0 ? 1 : 0][this.idx(this.startS + d)] = wd;
      }
      // DRS zones (def.drs = [[turn, detection, activation, next turn], ...], metres relative to the turns of def.turns, or to a corner of
      // def.names by its label; closed circuits): { det, act, end } in metres after the start line, the zone closing 60 m before the next turn
      // (see Race._drs)
      this.drs = null;
      if (def.drs && (def.turns || def.names) && !open) {
        const tS = (k) => { const t = typeof k === 'string' ? def.names.find(n => n[0] === k).slice(1, 3) : def.turns[k - 1]; return this.nearestIdx(t[0], t[1]) * ds - this.startS; }, W = (d) => ((d % len) + len) % len;
        this.drs = def.drs.map(([t, det, act, nt]) => ({ det: W(tS(t) + det), act: W(tS(t) + act), end: W(tS(nt) - 60) }));
      }
      // TV sectors (def.sectors = [where sector 2 starts, where sector 3 starts], metres after the start line; closed circuits): the lap in
      // three, the lines at 0, def.sectors[0] and def.sectors[1] (see Race._sectors)
      this.sectors = def.sectors && !open ? [0, def.sectors[0], def.sectors[1]] : null;
      // a gravel stage with puddles in the rain (def.rain = { seed, puddles }; open roads): [s, d (m across, + right), half length,
      // half width]; pudAt: per sample, the puddle there (-1: none). inRain: the race driving on it has rain (Race.step); only then are the
      // puddles a surface (6)
      this.puddles = []; this.pudAt = null; this.inRain = false;
      if (def.rain && open) this._buildPuddles(def.rain);
      // cobbled stretches (def.setts = [[from, to], ...], metres after the start line; open roads: the granite setts in the hairpins of
      // Vršič): a surface of their own (7, 8 in the rain), less grip than asphalt and much less when wet. settAt: per sample, 1 on the setts
      this.settAt = null;
      if (def.setts && open) {
        const a = this.settAt = new Uint8Array(N);
        for (const [s0, s1] of def.setts) for (let d = s0; d <= s1; d += ds / 2) { const i = Math.floor((this.startS + d) / ds); if (i >= 0 && i < N) a[i] = 1; }
      }
      // paved stretches of a gravel road (def.paved = [[from, to], ...], metres after the start line; open roads: Sani Pass at the border post): asphalt (surface 0)
      this.pavedAt = null;
      if (def.paved && open) { const a = this.pavedAt = new Uint8Array(N); for (const [s0, s1] of def.paved) for (let d = s0; d <= s1; d += ds / 2) { const i = Math.floor((this.startS + d) / ds); if (i >= 0 && i < N) a[i] = 1; } }
      // sidewalks (def.walks = [[from, to, side (-1 left, 1 right, 0 both), width], ...], metres after the start line; open roads: Kranjska
      // Gora and Jasna on Vršič): part of the road, drivable with the grip of asphalt (surface 0), eased in and out over 10 m; the barriers
      // stand 1.8 m past them (1 m on a road widened between its barriers, def.barW). walk: per side ([0] left, [1] right) the sidewalk's width at every sample (0: none)
      this.walk = null;
      if (def.walks && open) {
        const W = this.walk = [new Float32Array(N), new Float32Array(N)];
        for (const [a, b, sd, wd] of def.walks) for (let d = a - 10; d <= b + 10; d += ds / 2) {
          const i = Math.floor((this.startS + d) / ds); if (i < 0 || i >= N) continue;
          const f = Math.min(sstep(a - 10, a, d), sstep(b + 10, b, d)) * wd;
          if (sd <= 0) W[0][i] = Math.max(W[0][i], f); if (sd >= 0) W[1][i] = Math.max(W[1][i], f);
        }
        const wb = def.walkBar != null ? def.walkBar : def.barW ? 1.0 : 1.8;   // (a road widened between its barriers (def.barW): the barrier 1 m past the sidewalk; def.walkBar: a street's own, its fences and houses close behind)
        for (let i = 0; i < N; i++) { const wi = this.wAt(i); this.bl[i] = Math.max(this.bl[i], wi + W[0][i] + wb); this.br[i] = Math.max(this.br[i], wi + W[1][i] + wb); }
      }
      // avalanche galleries over the road (def.galleries = [[from, to, side], ...], metres after the start line; open roads: Los Caracoles) and
      // narrow bridges (def.narrow = [[from, to], ...]: Big Sur's, a sidewalk and the parapet): the barriers close in to the gallery's wall and
      // pillars, or the parapet, 1.6 m past the road's edges, eased in and out over 25 m at its ends
      if ((def.galleries || def.narrow) && open && !def.barrier) for (const [a, b] of (def.galleries || []).concat(def.narrow || [])) for (let d = a - 25; d <= b + 25; d += ds / 2) {
        const i = Math.floor((this.startS + d) / ds); if (i < 0 || i >= N) continue;
        const f = Math.min(sstep(a - 25, a, d), sstep(b + 25, b, d)), t = (def.edgeBar != null ? this.wAt(i) : this.w) + 1.6;
        if (def.edgeBar != null) { if (f > 0) { this.bl[i] = lerp(this.bl[i], t, f); this.br[i] = lerp(this.br[i], t, f); } continue; }   // (def.edgeBar: out to the parapets)
        if (this.bl[i] > t) this.bl[i] = lerp(this.bl[i], t, f); if (this.br[i] > t) this.br[i] = lerp(this.br[i], t, f);
      }
      // drops (def.drops = [[from, to, side], ...], metres after the start line; open roads: the cliffs of the Uncompahgre Gorge): no barrier, the
      // ground falls away past a narrow shoulder; the limit on that side closes in to def.dropEdge (1.2 m) past the road's edge, eased in and
      // out over 15 m, and a car that runs over it falls (wallCollide, Race._fall). dropAt: per side ([0] left, [1] right) 1 on a drop
      this.dropAt = null;
      if (def.drops && open) {
        const D = this.dropAt = [new Uint8Array(N), new Uint8Array(N)], t = this.w + (def.dropEdge || 1.2);
        for (const [a, b, sd] of def.drops) for (let d = a - 15; d <= b + 15; d += ds / 2) {
          const i = Math.floor((this.startS + d) / ds); if (i < 0 || i >= N) continue;
          const f = Math.min(sstep(a - 15, a, d), sstep(b + 15, b, d)), B = sd > 0 ? this.br : this.bl;
          if (B[i] > t) B[i] = lerp(B[i], t, f); if (d >= a && d <= b) D[sd > 0 ? 1 : 0][i] = 1;
        }
      }
      // no barriers at all (def.unfenced = [reach, time], open roads: Killar, the user's decision of 9. 11. 2026): bl / br stay where the
      // barriers would stand (the verge's edge: the builder's shoulder and scenery, the room the AI, the parking and the marshals keep the
      // cars in), but wallCollide holds no car there. fallAt: per side ([0] left, [1] right) 1 where a car whose middle passes that line goes over
      // the edge (Race._fall): the drops, and the bridges' sides (no parapets: off the deck into the stream below); elsewhere a car more than reach
      // metres from the road's edge (def.halfWidth) for time seconds is put back on the road (Race._offRoad). unf: [reach, time]
      this.unf = null; this.fallAt = null;
      if (def.unfenced && open) {
        this.unf = def.unfenced;
        const F = this.fallAt = this.dropAt ? [this.dropAt[0].slice(), this.dropAt[1].slice()] : [new Uint8Array(N), new Uint8Array(N)];
        for (const [a, b] of def.bridges || []) for (let d = a; d <= b; d += ds / 2) { const i = Math.floor((this.startS + d) / ds); if (i >= 0 && i < N) F[0][i] = F[1][i] = 1; }
      }
      // a wooden fence along one side of an unfenced road (def.fence = { side, from, to, gaps, P, vBreak, slow, dmg }: Killar's left, the user's decision
      // of 9. 11. 2026 between ~18.10 and ~18.20): panels P m long from 'from' to 'to' (metres after the start line), none whose middle is in a gap. A standing
      // panel holds a car on that side's line (bl / br) as a barrier; a car hitting it at more than vBreak m/s across it breaks it (and the
      // next one when it hit near a post): the race's own state (Race.fence: the time each broke, kept to the race's end; World draws it),
      // the car through it and, over a drop, over the edge (Race._offRoad). vBreak 0: a brittle fence (Killar, the user's decision of 9. 11. 2026
      // at ~22.21: as fragile as the delineators), broken by any touch at any speed, holding no car; slow: the share of the car's speed a broken panel
      // takes (a brittle one's grows with how hard it was hit, as a delineator's: fenceBreak), dmg: the dent (a brittle one's only past 6 m/s across).
      // fence: { side, s0 (track s of panel 0), P, n, on (1 a panel), v, slow, dmg }
      this.fence = null;
      if (def.fence && this.unf) {
        const D = def.fence, P = D.P || 3, n = Math.max(0, Math.floor((D.to - D.from) / P)), on = new Uint8Array(n);
        for (let k = 0; k < n; k++) { const m = D.from + (k + 0.5) * P; on[k] = (D.gaps || []).some(([a, b]) => m >= a && m <= b) ? 0 : 1; }
        this.fence = { side: D.side < 0 ? -1 : 1, s0: this.startS + D.from, P, n, on, v: D.vBreak != null ? D.vBreak : 6.5, slow: D.slow != null ? D.slow : 0.1, dmg: D.dmg != null ? D.dmg : 0.03 };
      }
      // the rock beside an unfenced road (def.rock: Killar, tools/killar-skala.mjs from the ground the world draws; the user's decisions of
      // 9. 11. 2026 between ~18.10 and ~18.20): per side the line where the ground rises steeply (a cut) or a house stands, as runs [side, metres
      // after the start line, [its distance from the road's middle in decimetres, every 2.5 m]]: a wall of the terrain (wallCollide), not a
      // barrier; elsewhere the slope is driven to the 10 m rule (Race._offRoad). rock: [left, right], per sample the line's distance, 0 none
      this.rock = null;
      if (def.rock && this.unf) {
        const Rk = this.rock = [new Float32Array(N), new Float32Array(N)];
        for (const [sd, a, v] of def.rock) {
          const A = Rk[sd > 0 ? 1 : 0], s0 = this.startS + a;
          for (let i = Math.max(0, Math.ceil(s0 / ds - 1e-9)); i < N; i++) { const f = (i * ds - s0) / 2.5, j = Math.floor(f); if (j > v.length - 2) { if (j === v.length - 1 && f - j < 1e-6) A[i] = v[j] / 10; break; } A[i] = (v[j] + (v[j + 1] - v[j]) * (f - j)) / 10; }
        }
      }
      // the ground beyond the edge where a car goes over (def.floor: Killar, tools/killar-skala.mjs from the terrain the world draws, js/world-killar.js
      // unGround; the user's report of 9. 11. 2026 at ~23.48: the car fell into the slope and was gone): the terrain grid's vertices in the band a falling
      // car can reach, { x0, z0, c: the cell (m), v: rows [j, i0, base, heights] }: the grid's row j from column i0 on, each height over base
      // (decimetres) in decimetres, two characters of base64url each; floorAt rebuilds the same two triangles per cell as the world draws, and
      // a falling car lands on that slope, not under it (Race._fall). floor: { x0, z0, c, M: (j * 65536 + i) -> the vertex's height }
      this.floor = null;
      if (def.floor && this.fallAt) {
        const D = def.floor, M = new Map(), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
        for (const [j, i0, b, v] of D.v) for (let k = 0; 2 * k < v.length; k++) M.set(j * 65536 + i0 + k, (b + A.indexOf(v[2 * k]) * 64 + A.indexOf(v[2 * k + 1])) / 10);
        this.floor = { x0: D.x0, z0: D.z0, c: D.c, M };
      }
      // hills (def.hills; Chapman's Peak, written by tools/chapman-hribi.mjs from the terrain): where the ground rises behind the barrier line, no
      // barrier and no wall (the user, 11. 11. 2026: no fence, no ditch, the car drives up into the hill, never into an unseen wall). d: how far past
      // the barrier line the ground is read; y: per side ([0] left, [1] right) the ground's height there above the road, d.length a sample (on the
      // road's side of the line: the road's height); lim: the soft limit, how far past the line a car's corner gets (short of the rockfall net, else
      // where the ground is too high: the rock), smooth along the road and down to the line at a hill's ends; lx, lz: that limit's line in the world
      // (every sample, the barrier line off a hill); on: 1 on a hill. hillGround (the ground under a car's wheels, the pull down the slope), hillSoft
      // (the soft limit; wallCollide)
      this.hill = null;
      if (def.hills && def.hills.n === N && def.hills.d) {
        const D = def.hills.d, K = D.length, W = K + 1;
        const H = this.hill = { d: D, k: K, y: [new Float32Array(N * K), new Float32Array(N * K)], lim: [new Float32Array(N), new Float32Array(N)], on: [new Uint8Array(N), new Uint8Array(N)],
          lx: [new Float32Array(N), new Float32Array(N)], lz: [new Float32Array(N), new Float32Array(N)] };
        [def.hills.L, def.hills.R].forEach((runs, si) => { for (const [i0, str, l0] of runs) { const n = str.length / W; let l = l0 || 0;   // (l0: a run's limit before its first sample, cm)
          for (let k = 0; k < n && i0 + k < N; k++) { const i = i0 + k; let y = 0;   // (the heights as rises from the last one, 5 cm steps; the limit as its change, 1 cm steps)
            for (let j = 0; j < K; j++) H.y[si][i * K + j] = (y += HILL_DIG.indexOf(str[k * W + j])) * 0.05;
            H.lim[si][i] = (l += HILL_DIG.indexOf(str[k * W + K]) - 31) * 0.01; H.on[si][i] = 1; } }
          const sg = si ? 1 : -1, bar = si ? this.br : this.bl; for (let i = 0; i < N; i++) { const o = sg * (bar[i] + H.lim[si][i]); H.lx[si][i] = this.px[i] + this.nx[i] * o; H.lz[si][i] = this.pz[i] + this.nz[i] * o; } });
      }
      // side roads (def.sideRoads; open roads: the streets, service roads and forest roads that meet Vršič): see _buildStubs
      this.stubs = null; this.stubAt = null; this.stubNear = null; this.gap = null;
      if (def.sideRoads && def.sideRoads.length && open) this._buildStubs(def.sideRoads);
      // the run-off's real surfaces (def.roSurf with def.barrier: Medvode): see _buildRunoff, made when first asked for (roM, roPv: a track built for
      // the menu's list never needs its atlas)
      this._roDef = def.roSurf && def.barrier ? def.roSurf : null; this._roM = this._roDef ? undefined : null; this._roPv = null;
      // the hills beside the side roads (def.hills.S: [side road, side (0: u < 0, 1: u > 0), first sample, the digits as the road's, the limit
      // before the first sample (cm; none: 0), from the mouth's side on (no wall there): the samples before as far out (o: the first sample; wallCollide)]; Chapman's
      // Peak: the hill past Military Road's far edge at the start, the cuts beside the driveways up the mountain): as the road's, past the side
      // road's limit across (stubHw + lim) and every SR.ds along it, the heights above its own (S.Y); the soft limit within the 4 m past that
      // limit where a point is still the side road's (Track.query: SR.rm). S.hill (y, lim, on, lx, lz as Track.hill's); hillGround, wallCollide
      if (this.hill && def.hills.S && this.stubs) {
        const D = def.hills.d, K = D.length, W = K + 1;
        for (const [k, si, j0, str, l0] of def.hills.S) { const S = this.stubs[k]; if (!S) continue; const n = S.n;
          const H = S.hill || (S.hill = { d: D, k: K, y: [new Float32Array(n * K), new Float32Array(n * K)], lim: [new Float32Array(n), new Float32Array(n)], on: [new Uint8Array(n), new Uint8Array(n)],
            lx: [new Float32Array(n), new Float32Array(n)], lz: [new Float32Array(n), new Float32Array(n)], o: [0, 0] });
          let l = l0 || 0; if (l0) { for (let j = 0; j < j0 && j < n; j++) if (!H.on[si][j]) H.lim[si][j] = l0 * 0.01; H.o[si] = j0; }
          for (let m = 0; m < str.length / W && j0 + m < n; m++) { const j = j0 + m; let y = 0;
            for (let e = 0; e < K; e++) H.y[si][j * K + e] = (y += HILL_DIG.indexOf(str[m * W + e])) * 0.05;
            H.lim[si][j] = (l += HILL_DIG.indexOf(str[m * W + K]) - 31) * 0.01; H.on[si][j] = 1; } }
        for (const S of this.stubs) { const H = S.hill; if (!H) continue;
          for (let si = 0; si < 2; si++) for (let j = 0; j < S.n; j++) { const u = (si ? 1 : -1) * (this.stubHw(S, j * SR.ds, si ? 1 : -1) + S.lim + H.lim[si][j]); H.lx[si][j] = S.x[j] - S.tz[j] * u; H.lz[si][j] = S.z[j] + S.tx[j] * u; } }
      }
    }
    get roM() { if (this._roM === undefined) this._buildRunoff(this._roDef); return this._roM; }
    get roPv() { if (this._roM === undefined) this._buildRunoff(this._roDef); return this._roPv; }

    /* ---- side roads ("stubs"): a car can turn off into one, the barrier open across its mouth (delineator posts there, a row of cones
       across it that the cars knock over), and drive along it until a guard rail (a gate, a building) across it makes it turn round; the
       police can come out of them. Each: a polyline every 2 m from the junction on the centre line (x, z, tangent tx/tz), its own height
       profile Y (the road's height at the mouth blended into the real ground's, grade G along it), half width hw, widened at the mouth by
       its two rounded corners out to the road's edge (stubHw: the kerb returns, each an arc tangent to the road's edge and its own, the
       one on the side it leaves forward at a narrower angle longer than the other), the room past its edge lim (the ditch, the forest, a garden wall: the limit there), the open length L
       (the rail) and the length drawn Lend (the road goes on beyond the rail). te / tb: where its centre line leaves the asphalt / crosses
       the barrier line; tF: from there on every point of it lies well beyond the barriers (deep in it): Track.query then pins the position
       along the road at the junction (sF, iF: progress, the police, the traffic see the car "at the junction, off the road") and the side
       road alone limits it (stubPen). stubNear: per road sample, up to three side roads whose points have it as their nearest sample;
       stubAt: per road sample the (first) side road near it, -1 none; gap: per side ([0] left, [1] right) the samples whose barrier
       stands in a side road's mouth (no barrier drawn there) ---- */
    _buildStubs(list) {
      const N = this.N, ds = this.ds, w = this.w, px = this.px, pz = this.pz, D = SR.ds;
      const stubs = this.stubs = [], near = this.stubNear = new Int16Array(N * SNS).fill(-1), at = this.stubAt = new Int16Array(N).fill(-1), gap = this.gap = [new Uint8Array(N), new Uint8Array(N)];
      const HC = 32, hash = new Map(), hk = (a, b) => a * 65536 + b;   // the road's samples in a 32 m grid (the nearest one to a point, by rings)
      for (let i = 0; i < N; i++) { const k = hk(Math.floor(px[i] / HC), Math.floor(pz[i] / HC)); let L = hash.get(k); if (!L) hash.set(k, L = []); L.push(i); }
      const nearest = (x, z) => { const cx = Math.floor(x / HC), cz = Math.floor(z / HC); let bi = -1, bd = 1e18;
        for (let r = 0; r < 14; r++) { for (let a = cx - r; a <= cx + r; a++) for (let b = cz - r; b <= cz + r; b++) { if (Math.max(Math.abs(a - cx), Math.abs(b - cz)) !== r) continue; const L = hash.get(hk(a, b)); if (L) for (const i of L) { const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } }
          if (bi >= 0 && Math.sqrt(bd) < r * HC) break; }
        return bi; };
      const local = (x, z, i0, out) => { let bi = i0, bd = 1e18; for (let i = Math.max(0, i0 - 70); i <= Math.min(N - 1, i0 + 70); i++) { const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } }
        return this._qMain(x, z, bi, out); };   // (the junction's own leg of the road)
      const _m = {};
      for (const row of list) {
        const [s, side, ang, kind, grav, L, end, hw, lim, name, P, opt] = row, k = stubs.length;
        // the polyline every 2 m (lightly smoothed: the data's corners rounded), its tangents
        const cum = [0]; for (let m = 3; m < P.length; m += 3) cum.push(cum[cum.length - 1] + Math.hypot(P[m] - P[m - 3], P[m + 1] - P[m - 2]));
        const len = cum[cum.length - 1], n = Math.floor(len / D) + 1, x = new Float32Array(n), z = new Float32Array(n), yd = new Float32Array(n);
        for (let j = 0, m = 0; j < n; j++) { const t = j * D; while (m < cum.length - 2 && cum[m + 1] < t) m++; const f = clamp((t - cum[m]) / Math.max(1e-6, cum[m + 1] - cum[m]), 0, 1), a = m * 3, b = a + 3;
          x[j] = lerp(P[a], P[b], f); z[j] = lerp(P[a + 1], P[b + 1], f); yd[j] = lerp(P[a + 2], P[b + 2], f); }
        for (let it = 0; it < 2; it++) for (let j = n - 2; j >= 1; j--) { x[j] = (x[j - 1] + 2 * x[j] + x[j + 1]) / 4; z[j] = (z[j - 1] + 2 * z[j] + z[j + 1]) / 4; }
        const tx = new Float32Array(n), tz = new Float32Array(n);
        for (let j = 0; j < n; j++) { const a = Math.max(0, j - 2), b = Math.min(n - 1, j + 2); let dx = x[b] - x[a], dz = z[b] - z[a]; const l = Math.hypot(dx, dz) || 1; tx[j] = dx / l; tz[j] = dz / l; }
        const i0 = this.nearestIdx(x[0], z[0]), S = { k, s, side, ang, kind, grav: !!grav, L: Math.min(L, (n - 1) * D - 0.5), end, hw, lim, name: name || '', n, x, z, tx, tz,
          Y: new Float32Array(n), G: new Float32Array(n), i0, s0: this._qMain(x[0], z[0], i0, _m).s, te: 0, tb: 0, tF: 0, sF: 0, iF: 0, Lend: (n - 1) * D, bb: null };
        // where it leaves the asphalt and crosses the barrier line; the height: the road's at the mouth, blended into its own by 20 m past the barrier, grades within 15 %
        let je = -1, jb = -1; const sj = new Float32Array(n).fill(-1), fj = new Float32Array(n).fill(1);
        for (let j = 0; j < n && j * D < 220; j++) { const q = local(x[j], z[j], i0, _m), bar = side > 0 ? q.br : q.bl, ad = Math.abs(q.d), e = this._stubRamp(bar); sj[j] = q.s; fj[j] = sstep(e, e + 14, ad);
          if (je < 0 && ad >= this.wAt(q.a)) je = j; if (jb < 0 && ad >= bar) jb = j; if (fj[j] >= 1) break; }
        S.te = Math.max(0, je) * D; S.tb = Math.max(S.te, Math.max(0, jb) * D); if (this.def.stubPick) S.tb = Math.min(S.tb, S.te + 14); S.sb = local(x[Math.min(n - 1, Math.round(S.tb / D))], z[Math.min(n - 1, Math.round(S.tb / D))], i0, _m).s;   // (sb: the road's s beside the mouth)
        // the mouth's two corners (c 0: left of it going in, u < 0; 1: right): where its edge meets the road's (tv), the angle between them
        // there on the corner's side (th, rad), the arc's radius (r) and tangent length along the side road (lt)
        S.cr = (opt && opt.r) || (kind === 0 ? SR.r[0] * (this.def.sideR || 1) : hw < 2.2 ? SR.rN : SR.r[kind] || SR.r[1]); S.tv = [0, 0]; S.th = [0, 0]; S.lt = [0, 0];
        { const jA = Math.min(n - 1, Math.max(1, Math.round(S.te / D))), q = local(x[jA], z[jA], i0, _m), fx = q.tx, fz = q.tz;
          for (let c = 0; c < 2; c++) { const u = (c ? 1 : -1) * hw; let tv = 0;
            for (let t = 0; t < 120; t += 0.5) { const f = t / D, j = Math.min(n - 2, Math.floor(f)), a = f - j, X = lerp(x[j], x[j + 1], a) - lerp(tz[j], tz[j + 1], a) * u, Z = lerp(z[j], z[j + 1], a) + lerp(tx[j], tx[j + 1], a) * u;
              if (Math.abs(local(X, Z, i0, _m).d) >= w) { tv = t; break; } }
            const jv = Math.min(n - 1, Math.round(tv / D)), rx = -tz[jv] * (c ? 1 : -1), rz = tx[jv] * (c ? 1 : -1), sg = fx * rx + fz * rz >= 0 ? 1 : -1;   // (the road's edge going away from it on this corner's side)
            const th = Math.acos(clamp(tx[jv] * fx * sg + tz[jv] * fz * sg, -1, 1));
            S.tv[c] = tv; S.th[c] = th; S.lt[c] = Math.min(SR.lt, S.cr / Math.tan(Math.max(0.05, th) / 2)); } }
        S.em = 0; for (let c = 0; c < 2; c++) for (let a = -2; a < S.lt[c]; a += 0.5) S.em = Math.max(S.em, this._stubE(S, c, a));
        for (let j = 0; j < n; j++) S.Y[j] = sj[j] >= 0 ? lerp(this._hyAt(sj[j]), yd[j], fj[j]) : yd[j];   // (the road's height until its centre line is past the mouth's blend, its own 14 m on)
        const j0 = Math.max(1, Math.round(S.te / D)); for (let j = j0; j < n; j++) S.Y[j] = clamp(S.Y[j], S.Y[j - 1] - 0.15 * D, S.Y[j - 1] + 0.15 * D);
        for (let j = 0; j < n; j++) { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); S.G[j] = (S.Y[b] - S.Y[a]) / ((b - a) * D); }
        // deep in it: from where every point within its region (the corridor and 4 m more) lies past the mouth's blend from the junction's leg (_stubRamp)
        let jF = Math.round(S.tb / D);
        for (let j = 0; j < n && j * D < S.tb + 120; j++) { const hl = this.stubHw(S, j * D, -1) + lim + SR.rm, hr = this.stubHw(S, j * D, 1) + lim + SR.rm;
          for (const u of [-hl, 0, hr]) { const q = local(x[j] - tz[j] * u, z[j] + tx[j] * u, i0, _m); if (Math.abs(q.d) < this._stubRamp(q.d > 0 ? q.br : q.bl)) jF = Math.max(jF, j + 1); } }
        jF = Math.min(jF, n - 2); S.tF = jF * D;
        { const q = local(x[jF], z[jF], i0, _m); S.sF = q.s; S.iF = q.a; S.tFr = q.t; S.dF = Math.abs(q.d); }
        S.ij = new Int32Array(n).fill(S.iF); for (let j = 0; j < jF; j++) S.ij[j] = sj[j] >= 0 ? Math.round(sj[j] / ds) : local(x[j], z[j], i0, _m).a;   // (the road's sample beside it, a lookup's hint: Track.stubHint)
        let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const R = hw + S.em + lim + SR.rm + 1;
        for (let j = 0; j < n; j++) { x0 = Math.min(x0, x[j] - R); x1 = Math.max(x1, x[j] + R); z0 = Math.min(z0, z[j] - R); z1 = Math.max(z1, z[j] + R); }
        S.bb = [x0, z0, x1, z1];
        stubs.push(S);
        // the road's samples nearest to its region: they look for it (Track.query)
        const mark = (i) => { for (let o = -3; o <= 3; o++) { const ii = i + o; if (ii < 0 || ii >= N) continue; let c = 0; while (c < SNS && near[ii * SNS + c] >= 0 && near[ii * SNS + c] !== k) c++; if (c < SNS) near[ii * SNS + c] = k; if (at[ii] < 0) at[ii] = k; } };
        for (let j = 0; j < n; j++) { const hl = this.stubHw(S, j * D, -1) + lim + SR.rm, hr = this.stubHw(S, j * D, 1) + lim + SR.rm; for (const u of [-hl, -hl / 2, 0, hr / 2, hr]) mark(nearest(x[j] - tz[j] * u, z[j] + tx[j] * u)); }
        // the barrier open across its mouth: where the barrier line lies within its corridor, and SR.gc more
        // (def.sideClosed: the side roads drawn but closed at the road's edge, the barrier straight across their mouths: no gap, S.m0..S.m1 the road's samples there)
        const G = gap[side > 0 ? 1 : 0], sp = {}, mo = [], sb0 = S.sb; S.m0 = -1; S.m1 = -1;
        for (let i = Math.max(0, i0 - 80); i <= Math.min(N - 1, i0 + 80); i++) { const b = side > 0 ? this.br[i] : this.bl[i], bx = px[i] + this.nx[i] * side * b, bz = pz[i] + this.nz[i] * side * b;
          if (this._stubProj(S, bx, bz, sp) && sp.t > 0 && sp.t < S.L && Math.abs(sp.u) <= this.stubHw(S, sp.t, sp.u) + lim + (this.def.sideClosed ? 0 : SR.gc)) { if (!this.def.sideClosed) G[i] = 1; else mo.push(i, sp.t); if (S.m0 < 0) S.m0 = i; S.m1 = i; } }
        if (mo.length) {   // (closed: the mouth is where it crosses the barrier, as wide as it is there over the angle it leaves at; a side road that runs on beside the road
          // behind its barrier (a parallel carriageway, a yard along it) is no mouth all that way: only the first stretch from where it crosses)
          let tm = 1e9; for (let q = 1; q < mo.length; q += 2) tm = Math.min(tm, mo[q]);
          const jt = Math.min(n - 1, Math.round(tm / D)), ii = clamp(Math.round(sb0 / ds), 0, N - 1), sinA = Math.max(0.35, Math.abs(tx[jt] * this.nx[ii] + tz[jt] * this.nz[ii])), W = 2 * (this.stubHw(S, tm) + lim) / sinA + 2;
          S.m0 = -1; S.m1 = -1; for (let q = 0; q < mo.length; q += 2) if (mo[q + 1] <= tm + W) { if (S.m0 < 0 || mo[q] < S.m0) S.m0 = mo[q]; if (mo[q] > S.m1) S.m1 = mo[q]; } }
      }
    }
    _hyAt(s) { const N = this.N, f = clamp(s / this.ds, 0, N - 1), i = Math.min(N - 2, Math.floor(f)); return this.hy[i] + (this.hy[i + 1] - this.hy[i]) * (f - i); }   // (the road's height at s, open roads)
    // def.ringH (Medvode): the ground of a roundabout's zone and of its legs' run-off round it one smooth surface, not the road's height at the
    // nearest sample (which jumps from one leg to the other: the legs' run-offs meet round a ring): per ring a 2 m grid out to 24 m past its
    // circle, the heights of the road's samples near it blended by distance (inverse cube); Track.ringY holds to it 12 m past the circle and
    // eases out to the road's own height by 22 m past it
    _buildRingH() {
      if (!this.hasElev) return;
      const N = this.N, px = this.px, pz = this.pz, hy = this.hy, CS = 2;
      for (const R of this.rings) { if (!(R.zr > 0)) continue;
        const ext = R.zr + 24, n = Math.ceil(2 * ext / CS) + 1, x0 = R.x - ext, z0 = R.z - ext, H = new Float32Array(n * n), ids = [];
        for (let i = 0; i < N; i++) if (Math.hypot(px[i] - R.x, pz[i] - R.z) < ext + 30) ids.push(i);
        if (!ids.length) continue;
        for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const x = x0 + a * CS, z = z0 + b * CS; let sw = 0, sh = 0;
          for (const i of ids) { const dx = px[i] - x, dz = pz[i] - z, d2 = dx * dx + dz * dz; if (d2 > 1600) continue; const d = Math.sqrt(d2), w = 1 / (d2 * d + 0.5); sw += w; sh += w * hy[i]; }
          if (!(sw > 0)) { let bd = 1e18, bh = 0; for (const i of ids) { const d2 = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d2 < bd) { bd = d2; bh = hy[i]; } } H[b * n + a] = bh; }
          else H[b * n + a] = sh / sw; }
        R.hg = { x0, z0, n, H, cs: CS, r0: R.zr + 12, r1: R.zr + 22 }; }
    }
    // the ground's height at (x, z) given the road's there (y): within a ring's zone its own surface (def.ringH), blended
    ringY(x, z, y) {
      for (const R of this.rings) { const G = R.hg; if (!G) continue; const dd = Math.hypot(x - R.x, z - R.z); if (dd >= G.r1) continue;
        const fa = clamp((x - G.x0) / G.cs, 0, G.n - 1.001), fb = clamp((z - G.z0) / G.cs, 0, G.n - 1.001), a = Math.floor(fa), b = Math.floor(fb), u = fa - a, v = fb - b, H = G.H, n = G.n;
        const h = (H[b * n + a] * (1 - u) + H[b * n + a + 1] * u) * (1 - v) + (H[(b + 1) * n + a] * (1 - u) + H[(b + 1) * n + a + 1] * u) * v;
        return lerp(y, h, sstep(G.r1, G.r0, dd)); }
      return y;
    }
    // the asphalt's half width at sample i / at s along the road: a road of several widths (def.widths: wa) its own there, else def.halfWidth
    wAt(i) { return this.wa ? this.wa[clamp(i, 0, this.N - 1)] : this.w; }
    wS(s) { return this.wa ? this.wa[this.idx(s)] : this.w; }
    // the mouth's blend from the road's height (at the asphalt's edge) into a side road's own: done this far from the centre line (2 m past
    // the barrier, 12 m past the edge at least: a gentle bank where they differ)
    _stubRamp(bar) { return Math.max(bar + 2, this.w + 12); }
    // a side road's half width at t along it, on the side of u (u < 0 its left, > 0 its right; none: the wider): its own, widened at the mouth by
    // the corner's arc (_stubE)
    stubHw(S, t, u) { return S.hw + (u === undefined ? Math.max(this._stubE(S, 0, t - S.tv[0]), this._stubE(S, 1, t - S.tv[1])) : this._stubE(S, u < 0 ? 0 : 1, t - S.tv[u < 0 ? 0 : 1])); }
    // corner c's widening a metres along the side road past where its edge meets the road's: the kerb return, an arc (radius r, its centre r out
    // from the side road's edge lt m on, tangent to it there and to the road's edge as far from the corner the other way); the width the
    // corner's paving has there without crossing the arc's circle: its near side; before the circle (a corner sharper than a right angle)
    // out to the road's edge itself (a tan th); past the arc none. At most SR.em. (World draws the corner exactly: World.stubCorner)
    _stubE(S, c, a) {
      const r = S.cr, lt = S.lt[c], th = S.th[c]; if (a >= lt) return 0;
      const a1 = th < Math.PI / 2 ? lt - r : lt * Math.cos(th);   // (a sharp corner: the circle's near end; a blunt one: the arc's end on the road's edge)
      if (a >= a1) return Math.min(SR.em, r - Math.sqrt(Math.max(0, r * r - (lt - a) * (lt - a))));
      return Math.min(SR.em, th < Math.PI / 2 ? Math.max(0, a) * Math.tan(th) : lt * Math.sin(th));
    }
    // a point (x, z) projected onto side road S: t along it, u across (+ right of its direction), j / f the segment, kx / kz its direction
    // there. false when it projects before the junction or past the end of the polyline
    _stubProj(S, x, z, o) {
      const X = S.x, Z = S.z, n = S.n; let bj = -1, bd = 1e18;
      if (o.S === S && o.j >= 0 && o.j < n) {   // (the last answer for this point's owner: a short search around it, kept if the nearest is inside the window and close)
        const a = Math.max(0, o.j - 4), b = Math.min(n - 1, o.j + 5); for (let j = a; j <= b; j++) { const d = (X[j] - x) ** 2 + (Z[j] - z) ** 2; if (d < bd) { bd = d; bj = j; } }
        if ((bj === a && a > 0) || (bj === b && b < n - 1) || bd > 100) bj = -1;
      }
      if (bj < 0) { bd = 1e18; for (let j = 0; j < n; j++) { const d = (X[j] - x) ** 2 + (Z[j] - z) ** 2; if (d < bd) { bd = d; bj = j; } } }
      // the foot of the point on the segments either side of that sample, along the normals of the tangents blended across each segment (so the
      // foot moves on smoothly round a bend, inside and outside it: no jump in t or u): (P - C(f)) . T(f) = 0, a quadratic in f
      let a = -1, fu = 0;
      for (let c = Math.max(0, bj - 1); c <= Math.min(n - 2, bj); c++) {
        const Dx = X[c + 1] - X[c], Dz = Z[c + 1] - Z[c], Ex = S.tx[c + 1] - S.tx[c], Ez = S.tz[c + 1] - S.tz[c], Wx = x - X[c], Wz = z - Z[c];
        const a2 = -(Dx * Ex + Dz * Ez), a1 = Wx * Ex + Wz * Ez - (Dx * S.tx[c] + Dz * S.tz[c]), a0 = Wx * S.tx[c] + Wz * S.tz[c];
        let r = -a0 / (a1 || 1e-9);
        if (Math.abs(a2) > 1e-9) { const D = a1 * a1 - 4 * a2 * a0; if (D >= 0) { const sq = Math.sqrt(D), r1 = (-a1 + sq) / (2 * a2), r2 = (-a1 - sq) / (2 * a2); r = Math.abs(r1 - r) < Math.abs(r2 - r) ? r1 : r2; } }
        const inside = (r >= 0 || c === 0) && (r <= 1 || c === n - 2);
        if (inside && (a < 0 || Math.abs(r - 0.5) < Math.abs(fu - 0.5))) { a = c; fu = r; }
      }
      if (a < 0) { a = Math.min(bj, n - 2); fu = bj > a ? 1 : 0; }   // (between the two feet: at the sample)
      const f = clamp(fu, 0, 1), kx = lerp(S.tx[a], S.tx[a + 1], f), kz = lerp(S.tz[a], S.tz[a + 1], f), kl = Math.hypot(kx, kz) || 1;
      o.S = S; o.j = a; o.f = f; o.kx = kx / kl; o.kz = kz / kl; o.t = (a + fu) * SR.ds;
      o.u = (x - X[a] - (X[a + 1] - X[a]) * fu) * -o.kz + (z - Z[a] - (Z[a + 1] - Z[a]) * fu) * o.kx;
      return fu >= 0 || a > 0;
    }
    // Track.query's side-road part: is (x, z) in one of the side roads near road sample i (its corridor and 4 m more, t from the junction to
    // the end drawn)? main: out holds the road's own answer (near the junction that stays, with the height blended from the road's into the
    // side road's across the verge); without it only a point deep in a side road counts. Fills out.k (the side road, -1 none), st (along it),
    // u (across it, + right), kx / kz (its direction), y / g (the height, the grade along out.tx / out.tz), deep
    // is (x, z) on an oncoming lane (def.altDn), its half width and 0.4 m more
    onAlt(x, z) {
      for (const L of this.altC) { const b = L.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const P = L.pts, h2 = L.hw * L.hw;
        for (let k = 0; k + 3 < P.length; k += 2) { const ax = P[k], az = P[k + 1], dx = P[k + 2] - ax, dz = P[k + 3] - az, l2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez < h2) return true; } }
      return false;
    }
    // is (x, z) within a roundabout's zone (def.rings, wz: its road and the approaches 14 m out): no wrong way there, either way round is fine
    inRingZone(x, z) { for (const R of this.rings) { const dx = x - R.x, dz = z - R.z; if (dx * dx + dz * dz < R.wz * R.wz) return true; } return false; }
    // the walls' free regions as tests (x, z -> true when the point lies inside by more than tol m): route (the road's own barriers), ring(x, z, skip)
    // (a zone circle, except ring `skip`), stub(x, z, skip) (a side road's corridor up to its rail, except side road `skip`), alt (an oncoming
    // lane), any: inside one of them (a car goes there freely: Track.fenceRuns, tests/medvode-fence.test.js)
    wallFree(tol) {
      tol = tol != null ? tol : 0.04;
      const N = this.N, px = this.px, pz = this.pz, stubs = this.def.sideClosed ? [] : this.stubs || [], rings = this.rings || [], alts = this.altC || [];
      const HC = 32, hash = new Map(), hk = (a, b) => a * 65536 + b;   // the route's samples in a 32 m grid: the nearest one to a point
      for (let i = 0; i < N; i++) { const k = hk(Math.floor(px[i] / HC), Math.floor(pz[i] / HC)); let L = hash.get(k); if (!L) hash.set(k, L = []); L.push(i); }
      const nearest = (x, z) => { const cx = Math.floor(x / HC), cz = Math.floor(z / HC); let bi = -1, bd = 1e18;
        for (let r = 0; r < 14; r++) { for (let a = cx - r; a <= cx + r; a++) for (let b = cz - r; b <= cz + r; b++) { if (Math.max(Math.abs(a - cx), Math.abs(b - cz)) !== r) continue; const L = hash.get(hk(a, b)); if (L) for (const i of L) { const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } }
          if (bi >= 0 && Math.sqrt(bd) < r * HC) break; }
        return bi; };
      const qq = {}, sp = { S: null, j: -1, f: 0, t: 0, u: 0, kx: 1, kz: 0 };
      const F = {
        insetNear: (x, z, h) => { let bi = h, bd = 1e18;   // (as Track.query with a car's hint h: the nearest of the 21 samples round h, the whole road when that is over 60 m away: in a hairpin a car sees the leg it is on)
          for (let i = Math.max(0, h - 10); i <= Math.min(N - 1, h + 10); i++) { const e = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (e < bd) { bd = e; bi = i; } }
          if (bd > 3600) bi = nearest(x, z);
          const q = this._qMain(x, z, bi, qq); return q.over ? NaN : (q.d > 0 ? q.br : q.bl) - Math.abs(q.d); },
        offRoad: (x, z, m) => { const i = nearest(x, z); if (i < 0) return true; const q = this._qMain(x, z, i, qq); return q.over !== 0 || Math.abs(q.d) - (this.wAt(q.a) + (this.walk ? this.walk[q.d > 0 ? 1 : 0][q.a] : 0)) > (m != null ? m : 0.25); },   // (clear of every leg's asphalt and sidewalks by m)
        route: (x, z, m) => { const i = nearest(x, z); if (i < 0) return false; const q = this._qMain(x, z, i, qq); return !q.over && Math.abs(q.d) < (q.d > 0 ? q.br : q.bl) - (m != null ? m : tol); },
        ring: (x, z, skip) => { for (let r = 0; r < rings.length; r++) { if (r === skip) continue; const R = rings[r], dx = x - R.x, dz = z - R.z, m = R.zr - tol; if (dx * dx + dz * dz < m * m) return true; } return false; },
        stub: (x, z, skip) => { for (const S of stubs) { if (S.k === skip) continue; const b = S.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
          sp.S = null; if (!this._stubProj(S, x, z, sp)) continue; const t = sp.t; if (t > 0 && t < S.L && Math.abs(sp.u) < this.stubHw(S, t) + S.lim - tol) return true; } return false; },
        alt: (x, z) => { for (const L of alts) { const b = L.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const P = L.pts, h = L.hw - tol, h2 = h * h;
          for (let k = 0; k + 3 < P.length; k += 2) { const ax = P[k], az = P[k + 1], dx = P[k + 2] - ax, dz = P[k + 3] - az, l2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez < h2) return true; } }
          return false; },
      };
      F.any = (x, z) => F.route(x, z) || F.ring(x, z, -1) || F.stub(x, z, -1) || F.alt(x, z);
      return F;
    }
    /* ---- the fence along the walls (Medvode's visible fence, World.buildMedvode): where wallCollide stops a car, as lines. The cars are free
       inside the route's barriers (bl / br), inside a side road's corridor (stubHw + lim, up to its rail L), inside a roundabout's zone circle
       (zr) and on an oncoming lane (altC, half width + 0.4); the wall is the edge of that union. Every boundary line is sampled (the route's
       barriers every sample, more between two far apart, each point moved along the normal onto the line where the car's nearest sample puts the
       wall; each side road's two limits and its end where nothing closes it; each lane's two edges and ends; each zone's circle) and a point stays
       where it lies on the edge of the union (not inside another free region by more than tol m); the ends of a run are cut to the other region's
       edge by bisection, and ends that stop a little short of each other are joined. Not fenced: the route's barrier across a side road's mouth
       (gap), inside a ring zone, on the bridge (the parapet is the barrier) and under the overpass (def.overpass d: the abutments), unless o.skip
       is false. Returns { runs: [{ k: 0 the route / 1 a side road / 2 a ring's circle / 3 a lane's edge, side: -1 left / 1 right / 0, ref: the
       side road, ring or lane (-1 the route), sg: which side of the run's direction is outside (+1 its right), closed, pts: [x, z, ...] the line
       itself, ix: the route's sample each point belongs to (-1 on the others) } ], skips: [[from, to] (s), ...] } ---- */
    fenceRuns(o) {
      o = o || {};
      const N = this.N, ds = this.ds, px = this.px, pz = this.pz, nx = this.nx, nz = this.nz, def = this.def, stubs = this.def.sideClosed ? [] : this.stubs || [], rings = this.rings || [], alts = this.altC || [];
      const step = o.step || 2, tol = o.tol != null ? o.tol : 0.04, minLen = o.minLen != null ? o.minLen : 1.2, runs = [], skips = [];
      if (o.skip !== false) { for (const [a, b] of def.bridges || []) skips.push([this.startS + a - 1, this.startS + b + 1]); for (const O of def.overpass || []) if (O.d) skips.push([this.startS + O.d[0], this.startS + O.d[1]]); }
      const F = this.wallFree(tol), inRoute = F.route, inRing = F.ring, inStub = F.stub, inAlt = F.alt;
      // one boundary line: P its points (x, z, ...) in order, flag[j] a point to leave out whatever the geometry says, geo(x, z) true where the wall stands, mid(a, b, t) a point between two
      const add = (P, flag, closed, geo, mid, meta, ids) => {
        const n = P.length / 2, ok = new Uint8Array(n); for (let j = 0; j < n; j++) ok[j] = !flag[j] && geo(P[2 * j], P[2 * j + 1], ids ? ids[j] : -1) ? 1 : 0;
        const edge = (j0, j1) => {   // the line's end between point j0 (the wall stands) and j1 (not): bisected; when only the flag says no, j1 itself (a gap: on the corridor's edge) or j0 (a skipped stretch)
          const ax = P[2 * j0], az = P[2 * j0 + 1], bx = P[2 * j1], bz = P[2 * j1 + 1], h0 = ids ? ids[j0] : -1; if (geo(bx, bz, ids ? ids[j1] : -1)) return flag[j1] === 1 ? [bx, bz] : [ax, az];
          let lo = 0, hi = 1; for (let it = 0; it < 9; it++) { const m = (lo + hi) / 2, q = mid(ax, az, bx, bz, m); if (geo(q[0], q[1], h0)) lo = m; else hi = m; }
          return mid(ax, az, bx, bz, lo); };
        const push = (pts, cl, ix) => { let L = 0; for (let k = 2; k < pts.length; k += 2) L += Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]); if (L >= minLen || cl) runs.push(Object.assign({ closed: cl, pts: Float64Array.from(pts), ix: Int32Array.from(ix) }, meta)); };
        let f0 = -1; if (closed) { for (let j = 0; j < n; j++) if (!ok[j]) { f0 = j; break; } if (f0 < 0) { const pts = []; const ix = []; for (let j = 0; j < n; j++) { pts.push(P[2 * j], P[2 * j + 1]); ix.push(ids ? ids[j] : -1); } pts.push(P[0], P[1]); ix.push(ids ? ids[0] : -1); push(pts, true, ix); return; } }
        const at = (j) => (closed ? (j % n + n) % n : j); let j = closed ? f0 + 1 : 0;
        const end = closed ? f0 + n : n - 1;   // (a closed line: from just after an invalid point once round)
        while (j <= end) {
          if (!ok[at(j)]) { j++; continue; }
          let e = j; while (e + 1 <= end && ok[at(e + 1)]) e++;
          const pts = [], ix = [], a = at(j), b = at(e);
          if (closed || j > 0) { pts.push(...edge(a, at(j - 1))); ix.push(ids ? ids[a] : -1); }
          for (let q = j; q <= e; q++) { pts.push(P[2 * at(q)], P[2 * at(q) + 1]); ix.push(ids ? ids[at(q)] : -1); }
          if (closed || e < n - 1) { pts.push(...edge(b, at(e + 1))); ix.push(ids ? ids[b] : -1); }
          push(pts, false, ix); j = e + 1;
        }
      };
      const lerp2 = (ax, az, bx, bz, t) => [ax + (bx - ax) * t, az + (bz - az) * t];
      // the route's barriers: a point per sample, more between two samples that are far apart (the barrier eases in or out fast). Each point on the line where wallCollide's wall
      // is: along the normal to where the nearest sample's projection puts |d| = bar (where the barrier changes fast along the road that is not sample i's own offset)
      for (const sd of [-1, 1]) {
        const P = [], ids = [], flag = [], G = this.gap ? this.gap[sd > 0 ? 1 : 0] : null, B = sd > 0 ? this.br : this.bl;
        const at = (i, f) => { const j = Math.min(N - 1, i + 1), b = B[i] + (B[j] - B[i]) * f; let ux = nx[i] + (nx[j] - nx[i]) * f, uz = nz[i] + (nz[j] - nz[i]) * f; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
          let x = px[i] + (px[j] - px[i]) * f + ux * sd * b, z = pz[i] + (pz[j] - pz[i]) * f + uz * sd * b;
          const g0 = F.insetNear(x, z, i);
          if (Math.abs(g0) > 0.03) { const dir = g0 > 0 ? 1 : -1; let lo = -1, hi = 0;
            for (let u = 0.25; u <= 3.01 && lo < 0; u += 0.25) { const g = F.insetNear(x + ux * sd * dir * u, z + uz * sd * dir * u, i); if (g === g && (g > 0) !== (g0 > 0)) { lo = u - 0.25; hi = u; } }
            if (lo >= 0) { for (let it = 0; it < 8; it++) { const m = (lo + hi) / 2, g = F.insetNear(x + ux * sd * dir * m, z + uz * sd * dir * m, i); if ((g > 0) === (g0 > 0)) lo = m; else hi = m; } x += ux * sd * dir * (lo + hi) / 2; z += uz * sd * dir * (lo + hi) / 2; } }
          return [x, z]; };
        const base = []; for (let i = 0; i < N; i++) base.push(at(i, 0));
        for (let i = 0; i < N; i++) {
          const s = i * ds, fl = skips.some(([a, c]) => s >= a && s <= c) ? 2 : (G && G[i]) ? 1 : 0, p = base[i]; P.push(p[0], p[1]); ids.push(i); flag.push(fl);
          if (i + 1 < N) { const q = base[i + 1], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.5), s2 = (i + 1) * ds, fl2 = skips.some(([a, c]) => s2 >= a && s2 <= c) ? 2 : (G && G[i + 1]) ? 1 : 0;
            for (let k = 1; k < m; k++) { const r = at(i, k / m); P.push(r[0], r[1]); ids.push(i); flag.push(Math.max(fl, fl2)); } }
        }
        add(P, flag, false, (x, z, h) => Math.abs(F.insetNear(x, z, h)) < 0.2 && F.offRoad(x, z) && !inRing(x, z, -1) && !inStub(x, z, -1) && !inAlt(x, z), lerp2, { k: 0, side: sd, ref: -1, sg: sd }, ids);   // (on the edge of the corridor the car's sample sees, within 20 cm, and not over any leg's road: at a hairpin's tip the lines of the two legs cross, each is the wall of the cars on its own leg)
      }
      // the side roads' limits (stubHw + lim across, up to 0.25 m short of the rail at L)
      for (const S of stubs) for (const sd of [-1, 1]) {
        const P = [], T1 = S.L - 0.25, out = {}, ts = []; for (let t = 0; t < T1 - 0.3; t += step) ts.push(t); ts.push(T1);
        for (const t of ts) { const p = this.stubPt(S.k, t, out), u = sd * (this.stubHw(S, t) + S.lim); P.push(p.x - p.tz * u, p.z + p.tx * u); }
        if (ts.length > 1) add(P, new Uint8Array(P.length / 2), false, (x, z) => !inRoute(x, z) && !inRing(x, z, -1) && !inStub(x, z, S.k) && !inAlt(x, z), lerp2, { k: 1, side: sd, ref: S.k, sg: sd });
      }
      // a side road stops at its limit L - 0.5 (stubPen): a fence across its end where nothing is drawn there (end 2: a path or a street that stops) and where the rail or gate does not
      // cover it (a short one, ending at the barrier line: the wall across its flared mouth)
      for (const S of stubs) if (S.end === 2 || S.L < S.tb + 3) {
        const t = S.L - 0.25, p = this.stubPt(S.k, t, {}), hc = this.stubHw(S, t) + S.lim, n = Math.max(2, Math.ceil(2 * hc / step) + 1), P = [];
        for (let j = 0; j < n; j++) { const u = -hc + 2 * hc * j / (n - 1); P.push(p.x - p.tz * u, p.z + p.tx * u); }
        add(P, new Uint8Array(n), false, (x, z) => !inRoute(x, z) && !inRing(x, z, -1) && !inStub(x, z, S.k) && !inAlt(x, z), lerp2, { k: 1, side: 0, ref: S.k, sg: -1, cap: true });   // (from the left to the right across the road: the outside, past its end, is on the left of that direction)
      }
      // the oncoming lanes' edges (their half width altHw + 0.4 from the centre line, round both ends): the wall where the band reaches past the route's barrier
      alts.forEach((L, li) => {
        const A = L.pts, n = A.length / 2, hw = L.hw, nxv = [], nzv = [], tx = [], tz = [];
        if (n < 2) return;
        for (let j = 0; j < n; j++) { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1), dx = A[2 * b] - A[2 * a], dz = A[2 * b + 1] - A[2 * a + 1], l = Math.hypot(dx, dz) || 1; tx.push(dx / l); tz.push(dz / l); nxv.push(-dz / l); nzv.push(dx / l); }
        const P = [], at = (j, o) => P.push(A[2 * j] + nxv[j] * o, A[2 * j + 1] + nzv[j] * o);
        for (let j = 0; j < n; j++) at(j, -hw);   // (the left edge forward, the end's cap, the right edge back, the start's cap: outside on the left of the direction all the way round)
        for (let q = 1; q < 8; q++) { const a = q / 8 * Math.PI; P.push(A[2 * n - 2] + hw * (-nxv[n - 1] * Math.cos(a) + tx[n - 1] * Math.sin(a)), A[2 * n - 1] + hw * (-nzv[n - 1] * Math.cos(a) + tz[n - 1] * Math.sin(a))); }
        for (let j = n - 1; j >= 0; j--) at(j, hw);
        for (let q = 1; q < 8; q++) { const a = q / 8 * Math.PI; P.push(A[0] + hw * (nxv[0] * Math.cos(a) - tx[0] * Math.sin(a)), A[1] + hw * (nzv[0] * Math.cos(a) - tz[0] * Math.sin(a))); }
        add(P, new Uint8Array(P.length / 2), true, (x, z) => !inRoute(x, z) && !inRing(x, z, -1) && !inStub(x, z, -1) && !inAlt(x, z), lerp2, { k: 3, side: 0, ref: li, sg: -1 });
      });
      // the roundabouts' circles (just past the zone: wallCollide)
      rings.forEach((R, r) => {
        if (!(R.zr > 0)) return;   // (a ring without a zone: the route's own barriers round it)
        const n = Math.max(24, Math.ceil(Math.PI * 2 * R.zr / step)), P = [];
        for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2; P.push(R.x + Math.cos(a) * R.zr, R.z + Math.sin(a) * R.zr); }
        const mid = (ax, az, bx, bz, t) => { const x = ax + (bx - ax) * t - R.x, z = az + (bz - az) * t - R.z, l = Math.hypot(x, z) || 1; return [R.x + x / l * R.zr, R.z + z / l * R.zr]; };
        add(P, new Uint8Array(n), true, (x, z) => !inRoute(x, z) && !inStub(x, z, -1) && !inAlt(x, z) && !inRing(x, z, r), mid, { k: 2, side: 0, ref: r, sg: -1 });
      });
      // the corners: two ends of runs (of two boundary lines meeting at a mouth, a ring zone, a lane's edge, or the two sides of an inner corner of a bend) that stop a little short of
      // each other (the lines cross at a shallow angle, a few centimetres either way move the end a metre): a straight piece joins them, up to `weld` m (6 m between two pieces of the route)
      const ends = []; runs.forEach((r, ri) => { if (!r.closed) { const P = r.pts, n = P.length; ends.push({ ri, first: true, x: P[0], z: P[1] }, { ri, first: false, x: P[n - 2], z: P[n - 1] }); } });
      const pairs = []; for (let a = 0; a < ends.length; a++) for (let b = a + 1; b < ends.length; b++) { const A = ends[a], B = ends[b], d = Math.hypot(A.x - B.x, A.z - B.z), lim = runs[A.ri].k === 0 && runs[B.ri].k === 0 ? 6 : (o.weld != null ? o.weld : 3.5);
        if (d > 0.02 && d <= lim && (A.ri !== B.ri || runs[A.ri].pts.length > 8)) pairs.push([d, a, b]); }
      pairs.sort((u, v) => u[0] - v[0]);
      const used = new Set(), add2 = new Map();   // (run -> the points to put before / after it)
      for (const [, a, b] of pairs) { if (used.has(a) || used.has(b)) continue; used.add(a); used.add(b);
        const A = ends[a], B = ends[b], [e, f] = runs[A.ri].k === 0 && runs[B.ri].k !== 0 ? [B, A] : [A, B];   // (the side road's, lane's, ring's end goes to the route's; else the first to the second)
        if (!add2.has(e.ri)) add2.set(e.ri, { pre: null, post: null }); add2.get(e.ri)[e.first ? 'pre' : 'post'] = [f.x, f.z]; }
      for (const [ri, w] of add2) { const r = runs[ri], P = Array.from(r.pts), ix = Array.from(r.ix); if (w.pre) { P.unshift(w.pre[0], w.pre[1]); ix.unshift(-1); } if (w.post) { P.push(w.post[0], w.post[1]); ix.push(-1); } r.pts = Float64Array.from(P); r.ix = Int32Array.from(ix); }
      // o.islands (def.edgeBar: the fence right along the road): none on an island between two drivable roads narrower than o.islands m (a splitter island, the inner
      // wedge of a hairpin: the island's own kerb and grass show it) nor on a roundabout's apron round its island (the wall is there all the same)
      // the walls across the rings' roads (R.shut): from the solid island's edge (R.rs: where wallCollide's wall starts; a tall island's middle) out to the zone's circle, the outside on both of its sides
      const shutRuns = []; rings.forEach((R, r) => { for (const S of R.shut || []) { const P = [], a = R.rs, b = R.zr, m = Math.max(2, Math.ceil((b - a) / step) + 1);
        for (let j = 0; j < m; j++) { const t = a + (b - a) * j / (m - 1); P.push(R.x + S.ux * t, R.z + S.uz * t); }
        shutRuns.push({ k: 2, side: 0, ref: r, sg: 1, shut: true, closed: false, pts: Float64Array.from(P), ix: new Int32Array(m).fill(-1) }); } });
      if (o.islands || (def.edgeBar != null && !def.barrier)) {
        const W = o.islands || 8, out = [];
        for (const r of runs) {
          const P = r.pts, n = P.length / 2, keep = new Uint8Array(n);
          for (let j = 0; j < n; j++) {
            const x = P[2 * j], z = P[2 * j + 1], a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); let tx = P[2 * b] - P[2 * a], tz = P[2 * b + 1] - P[2 * a + 1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
            const ox = -tz * r.sg, oz = tx * r.sg; let isl = rings.some(R => Math.hypot(x - R.x, z - R.z) < R.r - R.hw + 0.5);
            for (let u = 1; u <= W && !isl; u += 1.5) { const xx = x + ox * u, zz = z + oz * u; if (r.k !== 0 ? F.any(xx, zz) : this.onAlt(xx, zz) || rings.some(R => R.zr > 0 && Math.hypot(xx - R.x, zz - R.z) < R.zr)) isl = true; }   // (the route's: an oncoming lane or a ring's zone beyond, not the road's own other leg at a hairpin; a lane's or a ring's: any road beyond)
            keep[j] = isl ? 0 : 1;
          }
          for (let j = 0; j < n;) { if (!keep[j]) { j++; continue; } let e = j; while (e + 1 < n && keep[e + 1]) e++;
            if (e === j && n > 1) { j++; continue; }
            const pts = Array.from(P.slice(2 * j, 2 * e + 2)), L = (() => { let q = 0; for (let k = 2; k < pts.length; k += 2) q += Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]); return q; })();
            if (L >= minLen) out.push(Object.assign({}, r, { closed: r.closed && j === 0 && e === n - 1, pts: Float64Array.from(pts), ix: Int32Array.from(Array.from(r.ix.slice(j, e + 1))) }));
            j = e + 1; }
        }
        return { runs: out.concat(shutRuns), skips };
      }
      return { runs: runs.concat(shutRuns), skips };
    }
    // for the scenery the fence would have to cut through: hit(pts, cx, cz) is true for a footprint (pts: [[x, z], ...], its centre cx, cz) whose centre stands in the
    // free ground (free: Track.wallFree) or that one of the runs' lines cuts into by more than `depth` m (Medvode: such a house is left out, nothing to drive into)
    wallHitter(runs, free, depth) {
      depth = depth != null ? depth : 0.3; const grid = new Map();
      for (const r of runs) { const P = r.pts; for (let k = 0; k + 3 < P.length; k += 2) { const ax = P[k], az = P[k + 1], dx = P[k + 2] - ax, dz = P[k + 3] - az, m = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
        for (let q = 0; q < m; q++) { const x = ax + dx * q / m, z = az + dz * q / m, key = Math.floor(x / 16) + ',' + Math.floor(z / 16); let L = grid.get(key); if (!L) grid.set(key, L = []); L.push(x, z); } } }
      const inside = (pts, x, z) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], zi = pts[i][1], xj = pts[j][0], zj = pts[j][1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
      return (pts, cx, cz) => {
        if (free.any(cx, cz)) return true;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        let near = false;
        for (let a = Math.floor(x0 / 16); a <= Math.floor(x1 / 16); a++) for (let b = Math.floor(z0 / 16); b <= Math.floor(z1 / 16); b++) { const L = grid.get(a + ',' + b); if (!L) continue; near = true;
          for (let k = 0; k < L.length; k += 2) { const x = L[k], z = L[k + 1]; if (x < x0 || x > x1 || z < z0 || z > z1 || !inside(pts, x, z)) continue;
            let dm = 1e9; for (let e = 0, n = pts.length; e < n; e++) { const p = pts[e], q = pts[(e + 1) % n], ex = q[0] - p[0], ez = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * ex + (z - p[1]) * ez) / (ex * ex + ez * ez || 1e-9))); dm = Math.min(dm, Math.hypot(x - p[0] - ex * t, z - p[1] - ez * t)); }
            if (dm > depth) return true; } }
        if (near) for (let e = 0, n = pts.length; e < n; e++) { const p = pts[e], q = pts[(e + 1) % n], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5));   // (a corner or a wall point of the footprint deep in the free ground: a sharp corner the lines cut too thinly)
          for (let k = 0; k < m; k++) if (free.any(p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m)) return true; }
        return false; };
    }
    _stubQ(x, z, i, out, main, pk, pj) {
      const SN = this.stubNear, sp = _sp, pick = this.def.stubPick;
      for (let pass = pick ? 0 : 1; pass < (pick ? 4 : 2); pass++) for (let c = 0; c < SNS; c++) {   // (def.stubPick: passes 0..3; otherwise 1 (4 m more) and then, as before, the same again)
        const k = SN[i * SNS + c]; if (k < 0) break;
        const S = this.stubs[k], b = S.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
        if (pk === k && pj >= 0) { sp.S = S; sp.j = pj; } else sp.S = null;   // (this result's last answer: a short search around it)
        if (!this._stubProj(S, x, z, sp)) continue;
        const t = sp.t; if (t < 0 || t > S.Lend || Math.abs(sp.u) > this.stubHw(S, t, sp.u) + S.lim + (pick ? (pass > 1 ? SR.rm : 0) : (pass ? SR.rm : 0)) || (pick && (pass & 1) === 0 && t > S.L - 2) || (pick && !main && pass > 1)) continue;   // (def.stubPick: passes 0 and 2 not past the rail of one, 0 and 1 inside its limit, 2 and 3 within 4 m more (not deep in one, main false))
        const deep = t >= S.tF;
        if (main ? deep && Math.abs(out.d) <= (out.d > 0 ? out.br : out.bl) : !deep) continue;   // (another leg of the road beside it: the road's; near the junction the road's own search decides)
        if (deep) { const pe = t - (S.L - 0.5), ps = Math.max(pe, S.hill && pe < 0 ? -1 : Math.abs(sp.u) - (this.stubHw(S, t, sp.u) + S.lim));   // (deep but more than SR.po m out of it, past its rail or its limit
          const H = main && this.hill, si = out.d > 0 ? 1 : 0;   // across (but its own hill, soft, Core's wall): a car come there along the road's verge or hill, not down the side road; the road's when
          if (ps > SR.po && (!main || (H && (H.on[si][out.a] || H.on[si][Math.min(this.N - 1, out.a + 1)])) || Math.abs(out.d) - (si ? out.br : out.bl) < ps)) continue; }   // on its hill there or its barrier is nearer (Core's wall pushes the short way back, not to the rail far behind))
        const j = sp.j, f = sp.f, Y = S.Y[j] + (S.Y[j + 1] - S.Y[j]) * f, Gs = S.G[j] + (S.G[j + 1] - S.G[j]) * f;
        out.k = k; out.kj = j; out.st = t; out.u = sp.u; out.kx = sp.kx; out.kz = sp.kz; out.deep = deep;
        if (deep) {   // pinned at the junction: along the road where its centre line got deep, beyond the barrier there by as much as it is deeper in
          out.s = S.sF; out.i = out.a = S.iF; out.t = S.tFr; out.over = 0; out.d = S.side * (S.dF + t - S.tF); out.x = x; out.z = z;
          out.tx = sp.kx; out.tz = sp.kz; out.nx = -sp.kz; out.nz = sp.kx; out.bl = this.bl[S.iF]; out.br = this.br[S.iF];
          out.y = Y; out.g = Gs; out.fb = 1;
        } else {   // (fb: how far into its own height across the verge; 0 on the road's asphalt, where y and g are the road's exactly)
          const bar = out.d > 0 ? out.br : out.bl, fb = out.fb = this.def.barrier ? sstep(bar, bar + 6, Math.abs(out.d)) : sstep(this.wAt(out.a), this._stubRamp(bar), Math.abs(out.d)), e = this.elevAt(out.s);   // (def.barrier: inside it the run-off's own height, the road's: blended into the side road's past it)
          out.y = fb > 0 ? e.y + (Y - e.y) * fb : e.y; out.g = fb > 0 ? e.grade + (Gs * (sp.kx * out.tx + sp.kz * out.tz) - e.grade) * fb : e.grade;
        }
        return true;
      }
      return false;
    }
    // a point (radius r) of a query result in a side road (q.k >= 0): how far it is out of it, past its limit across (the posts, then the
    // ditch, the forest, the wall: stubHw + lim) or the rail across its end (L); <= 0 inside. n: the way back in
    stubPen(q, r, n) {
      const S = this.stubs[q.k], pl = Math.abs(q.u) - (this.stubHw(S, q.st, q.u) + S.lim - r), pe = q.st - (S.L - 0.5 - r);
      if (pl >= pe) { const sg = q.u > 0 ? 1 : -1; n[0] = q.kz * sg; n[1] = -q.kx * sg; return pl; }
      n[0] = -q.kx; n[1] = -q.kz; return pe;
    }
    // the shared limit (the props, the loose parts, the knocked vehicles, people): how far a point (radius r; negative: that far past) of a
    // query result is past the road's barriers, or out of the side road it is in (inside either: <= 0); n: the way back
    wall(q, r, n) {
      let pen = -1e9;
      if (!q.deep) { const sg = q.d > 0 ? 1 : -1; pen = Math.abs(q.d) - ((sg > 0 ? q.br : q.bl) - r); n[0] = -q.nx * sg; n[1] = -q.nz * sg; }
      if (q.k >= 0 && (q.deep || !this.def.barrier)) { const ps = this.stubPen(q, r, _n2); if (ps <= 0) return Math.min(pen, ps); if (q.deep || ps < pen) { n[0] = _n2[0]; n[1] = _n2[1]; return ps; } }   // (def.barrier: the barrier runs across its mouth; deep in it, beyond, its own limits)
      return pen;
    }
    // the height of the ground the cars drive on at a query result: the road's (its height at s), in a side road its own
    yAt(q) { const y = q.k >= 0 && q.fb > 0 ? q.y : this.hasElev ? this.elevAt(this.def.barrier ? this.hs(q) : q.s).y : 0; return this.def.ringH ? this.ringY(q.x, q.z, y) : y; }   // (def.ringH: round a ring its own surface, a side road's too)
    // def.barrier: the s the ground's height is read at, continuous all over the run-off. The projection onto the line (q.s) jumps where the nearest
    // segment changes, on a bend's inside by up to a metre 10 m in (a step of ~0.15 m on the castle road's 17 %); the run-off is drawn in rows along the
    // samples' normals at their heights, so the s that matches it is u, how far between the normals of samples a and a + 1 the point lies
    // (o: given, it gets a and u of the answer, a = -1 when it is q.s)
    hs(q, o) {
      if (o) o.a = -1;
      if (!this.def.barrier || q.deep || (q.k >= 0 && q.fb > 0)) return q.s;
      const N = this.N, px = this.px, pz = this.pz, nx = this.nx, nz = this.nz; let a = q.a;
      for (let it = 0; it < 3; it++) {
        if (a < 0 || a + 1 >= N) return q.s;
        const b = a + 1, ex = px[b] - px[a], ez = pz[b] - pz[a], fx = nx[b] - nx[a], fz = nz[b] - nz[a], gx = q.x - px[a], gz = q.z - pz[a];
        const A = -(ex * fz - ez * fx), B = (gx * fz - gz * fx) - (ex * nz[a] - ez * nx[a]), Cq = gx * nz[a] - gz * nx[a];   // (cross(g - u e, n_a + u f) = 0: the point on the line between the two normals)
        let u;
        if (Math.abs(A) < 1e-9) u = -Cq / B;
        else { const D = B * B - 4 * A * Cq; if (D < 0) return q.s; const h = -0.5 * (B + (B >= 0 ? 1 : -1) * Math.sqrt(D)), u1 = h / A, u2 = h !== 0 ? Cq / h : u1; u = Math.abs(u1 - 0.5) < Math.abs(u2 - 0.5) ? u1 : u2; }
        if (!(u === u)) return q.s;
        if (u < -1e-6) { a--; continue; } if (u > 1 + 1e-6) { a++; continue; }
        if (o) { o.a = a; o.u = u; }
        return (a + u) * this.ds;
      }
      return q.s;
    }
    // def.roSurf (Medvode, with def.barrier): the run-off's real surfaces, 0 asphalt, 1 light paving (concrete, pavers, paved yards), 2 grass (verges, lawns,
    // fields), 3 gravel or bare earth, between the road's edge (its sidewalk's) and the barrier and round the rings out to their zones' circles. The
    // track file's raster, in the run-off's own frame: nd rows across (row b at d = (b - (nd - 1) / 2) * cell, + right) by (N - 1) * per + 1 columns along
    // (column c at sample c / per), the class at p(f) + d n(f) (p, n lerped between the samples, n not normalised: as World draws the run-off's rows and
    // hs inverts them), row by row; per ring (Track.rings' order) n x n texels round its centre, cell apart; both run-length coded (rle: per run
    // v = (length - 1) * 4 + class in little-endian base-32 digits of A64, (k & 32) set while more follow). Decoded into roM: one RGBA texture atlas
    // (R paving, G grass, B gravel, A asphalt, one-hot x 255, then a 3 x 3 tent blur: the 0.5 m stairs become straight edges under the GPU's
    // linear filter), the route in strips of 512 samples (nd + 2 rows each: a margin row, the nd rows, a margin row; 2 margin columns either side
    // from the neighbouring strip), the rings' regions (n + 2 square) side by side below; texel (a, b)'s centre at (a, b): uv ((a + 0.5) / W, (b + 0.5) / H).
    // World.mvRunoffMat draws it on the same bytes; roClass reads it as the GPU's filter does (what is drawn is what is driven). roPv: per side (0 left,
    // 1 right) and sample, how far from the centre line the run-off is paved without a break from the edge (asphalt, paving; beside a gravel road its
    // gravel too): the AI and the traffic keep to it. A raster made for another route (roSurf.hash not this route's _roHash: its line, normals, edges,
    // barrier or rings moved) is left out: the run-off as without it
    _buildRunoff(R) {
      const N = this.N; this._roM = null; this._roPv = null; if (!R || R.N !== N || !R.rle || R.hash !== this._roHash()) return;
      const per = R.per, nd = R.nd, cell = R.cell, C = (N - 1) * per + 1, ST = 512, nS = Math.ceil((N - 1) / ST), mL = 2, rings = R.rings || [], TS = Math.max(128, ...rings.map(g => (g.n | 0) + 2));   // (TS: a ring's tile in the atlas, its n + 2 texels square (a wider zone: more))
      const ext = (s, n) => { const out = new Uint8Array(n); let k = 0, v = 0, m = 1;   // (the run-length code -> n classes)
        for (let i = 0; i < s.length && k < n; i++) { const q = RO_DIG[s.charCodeAt(i) & 127]; v += (q & 31) * m; m *= 32; if (q & 32) continue;
          const len = Math.floor(v / 4) + 1; out.fill(v % 4, k, Math.min(n, k + len)); k += len; v = 0; m = 1; }
        return out; };
      const blur = (cls, w, h) => {   // (one-hot RGBA, then the tent (a + 2b + c + 2) >> 2 along the rows, then across, the edges clamped: integers, the same everywhere)
        const n = w * h, w4 = w * 4, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4);
        for (let k = 0; k < n; k++) A[k * 4 + RO_CH[cls[k]]] = 255;
        for (let y = 0; y < h; y++) { const r0 = y * w4, r1 = r0 + w4 - 4;
          for (let k = r0; k < r0 + 4; k++) B[k] = (3 * A[k] + A[k + 4] + 2) >> 2;
          for (let k = r0 + 4; k < r1; k++) B[k] = (A[k - 4] + 2 * A[k] + A[k + 4] + 2) >> 2;
          for (let k = r1; k < r1 + 4; k++) B[k] = (A[k - 4] + 3 * A[k] + 2) >> 2; }
        for (let y = 0; y < h; y++) { const r0 = y * w4, up = y > 0 ? -w4 : 0, dn = y < h - 1 ? w4 : 0;
          for (let k = r0; k < r0 + w4; k++) A[k] = (B[k + up] + 2 * B[k] + B[k + dn] + 2) >> 2; }
        return A; };
      const RT = blur(ext(R.rle, nd * C), C, nd), W = Math.ceil(Math.max(mL * 2 + ST * per + 1, rings.length * TS) / 8) * 8, RS = nd + 2, H = RS * nS + (rings.length ? TS : 0), D = new Uint8Array(W * H * 4), SW = mL * 2 + ST * per + 1;
      for (let k = 0; k < nS; k++) for (let y = 0; y < RS; y++) { const b = clamp(y - 1, 0, nd - 1), c0 = k * ST * per - mL, t0 = (RS * k + y) * W * 4, a = Math.max(0, -c0), e = Math.min(SW, C - c0);   // (columns c0 .. c0 + SW - 1 of row b, clamped at the road's ends)
        D.set(RT.subarray((b * C + c0 + a) * 4, (b * C + c0 + e) * 4), t0 + a * 4);
        for (let x = 0; x < SW; x++) if (x < a || x >= e) { const s = (b * C + clamp(c0 + x, 0, C - 1)) * 4, t = t0 + x * 4; D[t] = RT[s]; D[t + 1] = RT[s + 1]; D[t + 2] = RT[s + 2]; D[t + 3] = RT[s + 3]; } }
      const M = this._roM = { W, H, data: D, per, strip: ST, mL, nd, rs: RS, cell, nS, rings: [] };
      rings.forEach((g, r) => { const TR = this.rings.find(Q => Math.hypot(Q.x - g.x, Q.z - g.z) < 0.5), n = g.n; if (!TR || !(TR.zr > 0) || n + 2 > TS) return;
        const A = blur(ext(g.rle, n * n), n, n), x0 = TS * r, y0 = RS * nS;
        for (let y = 0; y < n + 2; y++) for (let x = 0; x < n + 2; x++) { const s = (clamp(y - 1, 0, n - 1) * n + clamp(x - 1, 0, n - 1)) * 4, t = ((y0 + y) * W + x0 + x) * 4; D[t] = A[s]; D[t + 1] = A[s + 1]; D[t + 2] = A[s + 2]; D[t + 3] = A[s + 3]; }
        M.rings.push({ x: g.x, z: g.z, zr: TR.zr, fx0: x0 + 1 + (n - 1) / 2, fy0: y0 + 1 + (n - 1) / 2 }); });
      // the paved run-off out from each edge (stepping 0.25 m along the sample's normal: its row of the run-off), then the least over 6 m either way (a
      // driveway opens no stretch)
      const pv = [new Float32Array(N), new Float32Array(N)], E = [new Float32Array(N), new Float32Array(N)];   // (pv: the paved width past the edge E)
      const isl = this.rings.filter(g => g.zr > 0);   // (a ring's solid island: no way on through it)
      for (let i = 0; i < N; i++) for (let sd = 0; sd < 2; sd++) { const sg = sd ? 1 : -1, e = E[sd][i] = this.wAt(i) + (this.walk ? this.walk[sd][i] : 0), bar = sd ? this.br[i] : this.bl[i], grav = this.sf && this.sf[i] === 5; let o = e;
        for (let t = e + 0.25; t <= bar + 1e-6; t += 0.25) { const x = this.px[i] + this.nx[i] * sg * t, z = this.pz[i] + this.nz[i] * sg * t; if (isl.some(g => (x - g.x) ** 2 + (z - g.z) ** 2 < (g.rs + 0.3) ** 2)) break;
          const c = this._roAt(i, sg * t, x, z); if (c > 1 && !(grav && c === 3)) break; o = t; }
        pv[sd][i] = o - e; }
      this._roPv = pv.map((P, sd) => P.map((v, i) => { let m = v; for (let j = Math.max(0, i - 3); j <= Math.min(N - 1, i + 3); j++) m = Math.min(m, P[j]); return E[sd][i] + m; }));
    }
    // the route a run-off raster is made for, to the centimetre (rdump.js writes it into def.roSurf.hash): the centre line, the normals, the edges
    // (the asphalt and the sidewalks), the barrier, the rings' circles; FNV-1a over the rounded values, hex
    _roHash() {
      let h = 0x811c9dc5; const put = (v) => { let k = Math.round(v * 100) | 0; for (let b = 0; b < 4; b++) { h = Math.imul(h ^ (k & 255), 16777619); k >>= 8; } };
      for (let i = 0; i < this.N; i++) { const w = this.wAt(i); put(this.px[i]); put(this.pz[i]); put(this.nx[i]); put(this.nz[i]); put(w + (this.walk ? this.walk[0][i] : 0)); put(w + (this.walk ? this.walk[1][i] : 0)); put(this.bl[i]); put(this.br[i]); }
      for (const R of this.rings || []) { put(R.x); put(R.z); put(R.r); put(R.hw); put(R.ri); put(R.zr); }
      return (h >>> 0).toString(16);
    }
    // the class (0 asphalt, 1 paving, 2 grass, 3 gravel) at the atlas's texel coordinates (fx, fy): the largest of the four weights as the GPU's linear
    // filter blends them (ties: asphalt, paving, grass, gravel)
    _roTex(fx, fy) {
      const M = this.roM, W = M.W, D = M.data, a = clamp(Math.floor(fx), 0, W - 2), b = clamp(Math.floor(fy), 0, M.H - 2), u = clamp(fx - a, 0, 1), v = clamp(fy - b, 0, 1), k = (b * W + a) * 4, k2 = k + W * 4;
      let best = 0, bw = -1;
      for (let j = 0; j < 4; j++) { const c = RO_CH[j], w = (D[k + c] * (1 - u) + D[k + 4 + c] * u) * (1 - v) + (D[k2 + c] * (1 - u) + D[k2 + 4 + c] * u) * v; if (w > bw) { bw = w; best = j; } }
      return best;
    }
    // ... at f samples along the route (fractional), d across (+ right, in the run-off's frame), the point (x, z): in a ring's zone the ring's
    _roAt(f, d, x, z) {
      const M = this.roM;
      for (const g of M.rings) { const dx = x - g.x, dz = z - g.z; if (dx * dx + dz * dz < g.zr * g.zr) return this._roTex(g.fx0 + dx / M.cell, g.fy0 + dz / M.cell); }
      const fc = clamp(f, 0, this.N - 1), k = Math.min(M.nS - 1, Math.floor(fc / M.strip));
      return this._roTex(M.mL + (fc - k * M.strip) * M.per, M.rs * k + 1 + clamp(d / M.cell + (M.nd - 1) / 2, 0, M.nd - 1));
    }
    // the run-off's class at a query result: where the point lies between the rows of the run-off (hs: between two samples' normals, at d along their
    // blend), as the mesh's rows show it
    roClass(q) {
      const o = _roQ, s = this.hs(q, o); let f = s / this.ds, d = q.d;
      if (o.a >= 0) { const a = o.a, u = o.u, nx = lerp(this.nx[a], this.nx[a + 1], u), nz = lerp(this.nz[a], this.nz[a + 1], u);
        f = a + u; d = ((q.x - lerp(this.px[a], this.px[a + 1], u)) * nx + (q.z - lerp(this.pz[a], this.pz[a + 1], u)) * nz) / (nx * nx + nz * nz); }
      return this._roAt(f, d, q.x, q.z);
    }
    // the atlas's uv (World: the run-off's vertices) of a row's point: sample i, d across, in strip k (the chunk's: none of its quads spans two strips);
    // in ring g's region (roM.rings[g]) at (x, z)
    roUV(i, d, k) { const M = this.roM; return [(M.mL + (i - k * M.strip) * M.per + 0.5) / M.W, (M.rs * k + 1 + clamp(d / M.cell + (M.nd - 1) / 2, 0, M.nd - 1) + 0.5) / M.H]; }
    roRingUV(g, x, z) { const M = this.roM, R = M.rings[g]; return [(R.fx0 + (x - R.x) / M.cell + 0.5) / M.W, (R.fy0 + (z - R.z) / M.cell + 0.5) / M.H]; }
    // the row of cones across side road k just past the barrier line and where all of it has left the road (the course goes straight on), across its whole width there (its corners'
    // kerb returns too; none on the road's own asphalt, where a sharp corner's runs along its edge): [{ kind: 'cone', x, z, yaw, col, i }] for
    // Race.setProps (World puts them in its props; i: a sample near the junction, the lookup's hint)
    stubCones(k) {
      const S = this.stubs[k], t = clamp(Math.max(S.tb + 2.5, S.tv[0] + 1.5, S.tv[1] + 1.5), 0, S.L - 4), p = this.stubPt(k, t, {}), ul = -(this.stubHw(S, t, -1) - 0.45), ur = this.stubHw(S, t, 1) - 0.45, n = Math.max(3, Math.round((ur - ul) / 1.25) + 1), out = [], q = {}, h = this.stubHint(k, t);
      for (let c = 0; c < n; c++) { const u = ul + c * (ur - ul) / (n - 1), x = p.x - p.tz * u, z = p.z + p.tx * u; this.query(x, z, h, q); if (!q.deep && Math.abs(q.d) < this.w + 0.4) continue;
        out.push({ kind: 'cone', x, z, yaw: p.h + c * 0.7, col: 0, i: h }); }
      return out;
    }
    // is (x, z) inside, or within m metres of, a building of the track's data (def.bld: [x, z, L, W, ang, height, kind, name, outline]; the scenery leaves out
    // those under 2.2 m across and def.dropBld's)
    onBuilding(x, z, m) {
      const bl = this.def.bld; if (!bl) return false;
      let H = this._bldHash;
      if (!H) { H = this._bldHash = new Map();
        const drop = new Set(this.def.dropBld || []);   // (def.dropBld: left out of the scenery)
        for (let k = 0; k < bl.length; k++) { const b = bl[k]; if (b[2] < 2.2 || b[3] < 2.2 || drop.has(k)) continue; const r = Math.hypot(b[2], b[3]) / 2 + 1;
          for (let a = Math.floor((b[0] - r) / 16); a <= Math.floor((b[0] + r) / 16); a++) for (let c = Math.floor((b[1] - r) / 16); c <= Math.floor((b[1] + r) / 16); c++) { const key = a * 65536 + c; let L = H.get(key); if (!L) H.set(key, L = []); L.push(k); } } }
      const L = H.get(Math.floor(x / 16) * 65536 + Math.floor(z / 16)); if (!L) return false;
      for (const k of L) { const b = bl[k], P = b[8];
        if (P) { let w = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) w = !w; if (w) return true; }
        else { const dx = x - b[0], dz = z - b[1], c = Math.cos(b[4]), s = Math.sin(b[4]); if (Math.abs(dx * c + dz * s) < b[2] / 2 + m && Math.abs(-dx * s + dz * c) < b[3] / 2 + m) return true; } }
      return false;
    }
    // the row of yellow triangular bollards across side road k's mouth, just past its barrier line ("this is not the way"; Medvode): [{ kind: 'tbollard',
    // x, z, yaw, col, i, t (along the side road) }] a bollard at most ~2.3 m from the next across the road's whole width (stubHw there), the apex pointing into the side road. Never
    // on the route's asphalt (0.6 m to spare), on an oncoming lane (def.altDn), on a ring's road and island or in a building (the flared corner of a
    // mouth can reach one): where the mouth lies on those (a side
    // road that runs along an oncoming lane, an arm of a ring) the row stands on what is free of them: of the rows (at least 3 places free) the one
    // nearest to the barrier line (at most 14 m from the asphalt's edge along it) that costs least (its distance from there in metres + 5 for each place
    // taken). A side road shorter than its mouth: the row in front of its end
    // (two side roads that share a mouth get one row: the later one's places within 0.8 m of an earlier one's are left out; raw: the row before that)
    stubBollards(k, raw) {
      const r = this._stubBollardsRaw(k); if (raw || k === 0) return r;
      if (!this._bolMemo) this._bolMemo = [];
      if (!this._bolMemo[k]) { const prev = []; for (let j = 0; j < k; j++) for (const p of this.stubBollards(j)) prev.push(p);
        this._bolMemo[k] = r.filter(p => !prev.some(o => (o.x - p.x) * (o.x - p.x) + (o.z - p.z) * (o.z - p.z) < 0.64)); }
      return this._bolMemo[k];
    }
    _stubBollardsRaw(k) {
      const S = this.stubs[k], rings = this.rings, DX = 2.3;
      if (this.def.sideClosed) {   // (closed at the road's edge: the row along the road in front of the barrier across the mouth, 0.4 m inside it, a little wider than the mouth)
        if (S.m0 < 0) return [];
        const ds = this.ds, sd = S.side, a = (S.m0 - 0.6) * ds, b = (S.m1 + 0.6) * ds, L = [], out = [];
        for (let s = a, c = 0; s <= b + 1e-6; s += ds / 4) {   // (the line 0.4 m inside the barrier, every half metre; spaced along that line, not the centre line: on the outside of a bend it is longer)
          const f = s / ds, i = clamp(Math.floor(f), 0, this.N - 2), u = f - i, B = sd > 0 ? lerp(this.br[i], this.br[i + 1], u) : lerp(this.bl[i], this.bl[i + 1], u);
          const W = this.walk ? this.walk[sd > 0 ? 1 : 0] : null, edge = lerp(this.wAt(i) + (W ? W[i] : 0), this.wAt(i + 1) + (W ? W[i + 1] : 0), u), bar = Math.max(B - 0.4, edge + 0.3);   // (off the asphalt and the sidewalk)
          const x = lerp(this.px[i], this.px[i + 1], u) + lerp(this.nx[i], this.nx[i + 1], u) * sd * bar, z = lerp(this.pz[i], this.pz[i + 1], u) + lerp(this.nz[i], this.nz[i + 1], u) * sd * bar;
          if (L.length) c += Math.hypot(x - L[L.length - 1].x, z - L[L.length - 1].z);
          L.push({ x, z, i, c, room: bar <= B - 0.15 }); }   // (no room: a house pulls the barrier right in)
        const len = L[L.length - 1].c, n = Math.max(3, Math.ceil(len / DX) + 1);
        for (let j = 0, q = 0; j < n; j++) { const c = len * j / (n - 1); while (q + 1 < L.length - 1 && L[q + 1].c < c) q++;
          const A = L[q], B2 = L[Math.min(q + 1, L.length - 1)], t = B2.c > A.c ? clamp((c - A.c) / (B2.c - A.c), 0, 1) : 0, x = lerp(A.x, B2.x, t), z = lerp(A.z, B2.z, t), P = t < 0.5 ? A : B2;
          if (!P.room || this.onAlt(x, z) || this.inRingZone(x, z) && rings.some(R => R.zr > 0 && Math.hypot(x - R.x, z - R.z) < R.zr)) continue;
          out.push({ kind: 'tbollard', x, z, yaw: this.hd ? this.hd[P.i] + Math.PI / 2 * sd : 0, col: 0, i: P.i, t: 0 }); }
        return out;
      }
      const clear = (x, z) => {
        if (this.onAlt(x, z) || this.onBuilding(x, z, 0.5)) return false;
        for (const R of rings) { const dx = x - R.x, dz = z - R.z, rr = R.r + R.hw + 1; if (dx * dx + dz * dz < rr * rr) return false; }   // (the ring road's outer edge and 1 m more)
        const i = this.nearestIdx(x, z); return Math.abs((x - this.px[i]) * this.nx[i] + (z - this.pz[i]) * this.nz[i]) >= this.wAt(i) + 0.6; };
      const row = (t) => {
        const p = this.stubPt(k, t, {}), E = Math.max(0.9, this.stubHw(S, t) - 0.4), n = Math.max(3, Math.ceil(2 * E / DX) + 1), pts = [];
        for (let j = 0; j < n; j++) { const u = -E + j * 2 * E / (n - 1), x = p.x - p.tz * u, z = p.z + p.tx * u; if (clear(x, z)) pts.push({ kind: 'tbollard', x, z, yaw: p.h, col: 0, i: this.stubHint(k, t), t }); }
        return { pts, n }; };
      const tgt = Math.min(S.tb + 1, S.te + 14, S.L - 2), lo = 0.5, hi = Math.max(lo, S.L - 1.2);
      let best = null, bc = 1e9;
      for (let j = 0; j * 0.5 < bc && j * 0.5 <= Math.max(tgt - lo, hi - tgt); j++) {   // (outwards from the barrier line: +0.5, -0.5, +1 ...)
        for (const t of j ? [tgt + j * 0.5, tgt - j * 0.5] : [tgt]) {
          if (t < lo || t > hi) continue;
          const r = row(t), c = j * 0.5 + 5 * (r.n - r.pts.length); if (r.pts.length >= 3 && c < bc) { bc = c; best = r.pts; } } }
      return best || row(Math.min(Math.max(tgt, lo), hi)).pts;
    }
    // a good hint for Track.query at t along side road k: the road's sample beside it (deep in it: the junction's, iF)
    stubHint(k, t) { const S = this.stubs[k]; return S.ij[clamp(Math.round(t / SR.ds), 0, S.n - 1)]; }
    // a point on side road k at t along it (clamped to the part drawn): { x, z, y, tx, tz, h (heading along it) }
    stubPt(k, t, out) {
      const S = this.stubs[k], f = clamp(t, 0, S.Lend) / SR.ds, j = Math.min(S.n - 2, Math.floor(f)), u = f - j; out = out || {};
      out.x = lerp(S.x[j], S.x[j + 1], u); out.z = lerp(S.z[j], S.z[j + 1], u); out.y = lerp(S.Y[j], S.Y[j + 1], u);
      out.tx = lerp(S.tx[j], S.tx[j + 1], u); out.tz = lerp(S.tz[j], S.tz[j + 1], u); out.h = Math.atan2(out.tz, out.tx); return out;
    }

    // a road of several kinds (def.widths, def.surf, def.verge; distances in metres after the start line def.start): its half width per
    // sample (wa, from def.widths = [[d, half width], ...]: linear between the keyframes), the road's own surface per sample (sf, from
    // def.surf = [[d0, d1, 'asphalt' | 'makadam' | 'paving'], ...]; def.roadSurface elsewhere) and the ground just past its edges (vg, per
    // side, from def.verge = [[d0, d1, left, right], ...]: 'paving' | 'grass' | 'gravel' | 'asphalt' | 0 to keep; def.offSurface elsewhere);
    // gk: the grip of the road's surface for the AI's speed profile (gravel and paving grip less than asphalt). A track without any of them
    // has none of these (wa, sf, vg, gk null): the one road of def.halfWidth, as before
    _buildSections(def) {
      this.wa = null; this.sf = null; this.vg = null; this.gk = null;
      if (!def.widths && !def.surf && !def.verge) return;
      const N = this.N, ds = this.ds, s0 = def.start ? this.nearestIdx(def.start[0], def.start[1]) * ds : 0, at = (d) => clamp(Math.round((s0 + d) / ds), 0, N - 1);
      const wa = this.wa = new Float64Array(N).fill(this.w);
      if (def.widths) {
        const K = def.widths.map(([d, hw]) => [s0 + d, hw]).sort((a, b) => a[0] - b[0]);
        for (let i = 0, m = 0; i < N; i++) {
          const s = i * ds; while (m < K.length - 1 && K[m + 1][0] <= s) m++;
          wa[i] = s <= K[0][0] ? K[0][1] : m >= K.length - 1 ? K[K.length - 1][1] : lerp(K[m][1], K[m + 1][1], (s - K[m][0]) / Math.max(1e-6, K[m + 1][0] - K[m][0]));
        }
      }
      const SC = { asphalt: 0, curb: 1, grass: 2, gravel: 3, paving: 4, makadam: 5 }, base = def.roadSurface === 'makadam' ? 5 : 0, off = def.offSurface === 'paving' ? 4 : def.offSurface === 'gravel' ? 3 : 2;
      const sf = this.sf = new Uint8Array(N).fill(base);
      for (const [a, b, c] of def.surf || []) for (let i = at(a); i <= at(b); i++) sf[i] = SC[c] != null ? SC[c] : base;
      const vg = this.vg = [new Uint8Array(N).fill(off), new Uint8Array(N).fill(off)];
      for (const [a, b, l, r] of def.verge || []) for (let i = at(a); i <= at(b); i++) { if (l) vg[0][i] = SC[l]; if (r) vg[1][i] = SC[r]; }
      const G = [1, 1, 1, 1, 0.94, 0.86], gk = this.gk = new Float64Array(N);
      for (let i = 0; i < N; i++) gk[i] = G[sf[i]] != null ? G[sf[i]] : 1;
    }

    // the puddles: in the dips of the profile first (the water runs down into them), then spread along the rest of the run, some on the
    // racing line, 30 m apart at least, and none from a jump's approach to its landing (the jumps fly as tuned)
    _buildPuddles(rain) {
      const N = this.N, ds = this.ds, hy = this.hy, R = rng(rain.seed || 31), P = this.puddles, n = rain.puddles || 40, s0 = this.startS + 40, s1 = this.finishS - 40;
      const jumps = (this.def.bumps || []).map(b => [clamp(b.at, 0, 1) * this.len, b.w || 8]);
      const free = (s) => jumps.every(([c, w]) => s < c - 2.2 * w - 25 || s > c + 1.6 * w + 10) && P.every(p => Math.abs(p[0] - s) > 30);
      const put = (s, onLine) => {
        if (s < s0 || s > s1 || !free(s)) return;
        if (this.sf && this.sf[this.idx(s)] !== 5) return;   // (a mixed stage: puddles on its gravel only)
        const i = this.idx(s), wi = this.wa ? this.wa[i] : this.w, hl = 1.6 + R() * 2.6, hw = Math.min(wi - 1, 0.8 + R() * 1.4), lim = wi - hw - 0.3;
        P.push([s, clamp(onLine ? this.rl[i] + (R() - 0.5) * 2.4 : (R() - 0.5) * 2 * lim, -lim, lim), hl, hw]); };
      const r = Math.round(30 / ds);   // a dip: the lowest sample within 30 m either way, 0.25 m below both ends
      for (let i = r; i < N - r && P.length < n; i++) { const h = hy[i]; let lo = hy[i - r] - h > 0.25 && hy[i + r] - h > 0.25; for (let k = -r; k <= r && lo; k++) if (hy[i + k] < h) lo = false; if (lo) put(i * ds, R() < 0.6); }
      for (let t = 0; t < 600 && P.length < n; t++) put(lerp(s0, s1, R()), R() < 0.5);
      P.sort((a, b) => a[0] - b[0]);
      const at = this.pudAt = new Int16Array(N).fill(-1);
      P.forEach((p, k) => { for (let s = p[0] - p[2]; s <= p[0] + p[2] + ds; s += ds / 2) { const i = Math.floor(s / ds); if (i >= 0 && i < N) at[i] = k; } });
    }

    // banked corners: the road surface's height offset at lateral offset d (m, + right) and its lateral slope there (dy/dd, 0 off the road)
    bankAt(s, d, out) {
      out.dy = 0; out.sl = 0; if (!this.bank) return out;
      const N = this.N, f = s / this.ds, fi = Math.floor(f), i0 = ((fi % N) + N) % N, i1 = (i0 + 1) % N, t = f - fi;
      const b = this.bank[i0] * (1 - t) + this.bank[i1] * t; if (!(b > 0)) return out;
      const side = this.bankSide[i0] || this.bankSide[i1], u = d * side;   // metres towards the inside of the bend
      out.dy = -b * clamp(u, -this.w, this.w + 6); out.sl = u > -this.w && u < this.w + 6 ? -b * side : 0;   // (the bowl runs on 6 m past the inner edge; the outer verge stays at the edge's height)
      return out;
    }

    // index of the centreline sample nearest to (x, z) (full scan)
    nearestIdx(x, z) {
      let best = 0, bd = 1e18;
      for (let i = 0; i < this.N; i++) { const dx = this.px[i] - x, dz = this.pz[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
      return best;
    }

    // real altitude (metres above sea level) for a road height y, if the track defines def.alt = [alt at start, alt at finish]; else null
    altAt(y) {
      const A = this.def.alt; if (!A) return null;
      const dh = this.hFinish - this.hStart;
      return A[0] + (dh ? (y - this.hStart) / dh : 0) * (A[1] - A[0]);
    }

    // Longitudinal height profile of the road (0 everywhere for flat tracks).
    // def.elev: [[frac,height], ...] smooth hills around the loop (periodic, start≈end).
    // def.bumps: [{at:frac, h:meters, w:halfWidth}] Gaussian bumps → the car flies off crests.
    _buildElevation(def) {
      const N = this.N, ds = this.ds, len = this.len;
      const hy = this.hy = new Float32Array(N);
      const grade = this.grade = new Float32Array(N);
      const curv = this.curv = new Float32Array(N);
      this.hasElev = !!(def.elev || def.bumps);
      if (!this.hasElev) return;
      if (this.open) return this._buildElevationOpen(def);
      // piecewise-linear base from keyframes (cyclic), then heavily smoothed into rolling hills
      const kf = (def.elev || [[0, 0], [1, 0]]).slice().map(p => [((p[0] % 1) + 1) % 1 * len, p[1]]);
      kf.sort((a, b) => a[0] - b[0]);
      const baseAt = (s) => {
        s = ((s % len) + len) % len;
        let a = kf[kf.length - 1], b = kf[0];
        for (let m = 0; m < kf.length; m++) { if (kf[m][0] <= s) { a = kf[m]; b = kf[(m + 1) % kf.length]; } }
        let s0 = a[0], s1 = b[0]; if (s1 <= s0) s1 += len; let sc = s; if (sc < s0) sc += len;
        const t = (sc - s0) / Math.max(1e-6, s1 - s0);
        return a[1] + (b[1] - a[1]) * t;
      };
      for (let i = 0; i < N; i++) hy[i] = baseAt(i * ds);
      // smooth the base hills (periodic box filter) into gentle rolling terrain; a long real profile (def.elevSmooth, metres) keeps its detail
      const smooth = (arr, r, it) => { let a = arr; for (let n = 0; n < it; n++) { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let d = -r; d <= r; d++) s += a[(i + d + N) % N]; o[i] = s / (2 * r + 1); } a = o; } return a; };
      const sm = smooth(hy, Math.max(1, def.elevSmooth ? Math.round(def.elevSmooth / ds) : Math.round(N / 90)), 3);
      for (let i = 0; i < N; i++) hy[i] = sm[i];
      // add sharp Gaussian bumps (kickers/dips) AFTER smoothing so they keep their shape and launch the car
      for (const b of (def.bumps || [])) {
        const c = (((b.at % 1) + 1) % 1) * len, w = b.w || 8, h = b.h || 1;
        for (let i = 0; i < N; i++) { let d = i * ds - c; if (d > len / 2) d -= len; if (d < -len / 2) d += len; hy[i] += h * Math.exp(-(d * d) / (w * w)); }
      }
      // tiny final smooth to remove sampling steppiness without killing the bumps
      const sm2 = smooth(hy, 1, 1); for (let i = 0; i < N; i++) hy[i] = sm2[i];
      // grade (dh/ds) and profile curvature (d²h/ds²)
      for (let i = 0; i < N; i++) { const a = (i - 1 + N) % N, b = (i + 1) % N; grade[i] = (hy[b] - hy[a]) / (2 * ds); }
      for (let i = 0; i < N; i++) { const a = (i - 1 + N) % N, b = (i + 1) % N; curv[i] = (grade[b] - grade[a]) / (2 * ds); }
      let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, hy[i]); this.maxElev = mx;
    }

    // open road: def.elev = [[x, z, h], ...] (snapped to the nearest sample) or [[frac, h], ...]; linear in s between keyframes,
    // clamped before the first / after the last one, then smoothed with a FIXED radius in metres (def.elevSmooth, default 20 m),
    // edge-replicated (nothing wraps). grade / curv are one-sided at the two ends.
    _buildElevationOpen(def) {
      const N = this.N, ds = this.ds, len = this.len, hy = this.hy, grade = this.grade, curv = this.curv;
      const kf = (def.elev || [[0, 0]]).map(p => p.length >= 3 ? [this.nearestIdx(p[0], p[1]) * ds, p[2]] : [clamp(p[0], 0, 1) * len, p[1]]);
      kf.sort((a, b) => a[0] - b[0]);
      const K = kf.length;
      for (let i = 0, m = 0; i < N; i++) {
        const s = i * ds;
        while (m < K - 1 && kf[m + 1][0] <= s) m++;
        if (s <= kf[0][0]) hy[i] = kf[0][1];
        else if (m >= K - 1) hy[i] = kf[K - 1][1];
        else { const a = kf[m], b = kf[m + 1]; hy[i] = a[1] + (b[1] - a[1]) * clamp((s - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1); }
      }
      const smooth = (arr, r, it) => { let a = arr; for (let n = 0; n < it; n++) { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let d = -r; d <= r; d++) s += a[clamp(i + d, 0, N - 1)]; o[i] = s / (2 * r + 1); } a = o; } return a; };
      const sm = smooth(hy, Math.max(1, Math.round((def.elevSmooth || 20) / ds)), 3);
      for (let i = 0; i < N; i++) hy[i] = sm[i];
      for (const b of (def.bumps || [])) {
        const c = clamp(b.at, 0, 1) * len, w = b.w || 8, h = b.h || 1;
        for (let i = 0; i < N; i++) { const d = i * ds - c; hy[i] += h * Math.exp(-(d * d) / (w * w)); }
      }
      const sm2 = smooth(hy, 1, 1); for (let i = 0; i < N; i++) hy[i] = sm2[i];
      for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); grade[i] = (hy[b] - hy[a]) / ((b - a) * ds); }
      for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); curv[i] = (grade[b] - grade[a]) / ((b - a) * ds); }
      let mx = -1e9; for (let i = 0; i < N; i++) mx = Math.max(mx, hy[i]); this.maxElev = mx;
    }

    elevAt(s, out) {   // (out: an object to fill, else a new one)
      const o = out || {};
      if (!this.hasElev) { o.y = 0; o.grade = 0; o.curv = 0; return o; }
      let i0, i1, f;
      if (this.open) { const N = this.N, fi = clamp(s / this.ds, 0, N - 1); i0 = Math.min(N - 2, Math.floor(fi)); f = fi - i0; i1 = i0 + 1; }
      else { const N = this.N, ds = this.ds; let fi = s / ds; i0 = ((Math.floor(fi) % N) + N) % N; f = fi - Math.floor(fi); i1 = (i0 + 1) % N; }
      o.y = this.hy[i0] * (1 - f) + this.hy[i1] * f; o.grade = this.grade[i0] * (1 - f) + this.grade[i1] * f; o.curv = this.curv[i0] * (1 - f) + this.curv[i1] * f;
      return o;
    }

    // where the centre line crosses itself on two levels (a figure of eight: one leg on a bridge over the other). A crossing counts only
    // where the two legs are at least 4 m apart in height. cross = [{ lo, up, x, z, sin, dy, loZ, upZ }]: the sample positions (fractional
    // indices) of the lower and the upper leg at the crossing point, the point, the sine of the angle between the legs, the height gap,
    // and how far along each leg (m) the underpass walls / the bridge parapets reach (_buildEdges narrows the barriers there). An open road
    // too (Tianmen's loop over its own road at bend 90; nothing wraps: the last sample starts no segment)
    _findCrossings() {
      const N = this.N, px = this.px, pz = this.pz, hy = this.hy, cross = this.cross = [], open = this.open;
      if (!this.hasElev) return;
      const C = 16, hash = new Map(), key = (a, b) => a * 65536 + b, cell = (i) => { const j = (i + 1) % N; return [Math.floor((px[i] + px[j]) / 2 / C), Math.floor((pz[i] + pz[j]) / 2 / C)]; };
      for (let i = 0; i < N; i++) { const [a, b] = cell(i), k = key(a, b); let L = hash.get(k); if (!L) hash.set(k, L = []); L.push(i); }
      for (let i = 0; i < N - (open ? 1 : 0); i++) {
        const [ca, cb] = cell(i), i1 = (i + 1) % N;
        for (let a = ca - 1; a <= ca + 1; a++) for (let b = cb - 1; b <= cb + 1; b++) {
          const L = hash.get(key(a, b)); if (!L) continue;
          for (const m of L) {
            if (m <= i || Math.min(m - i, N - m + i) < 40 || (open && m === N - 1)) continue;
            const m1 = (m + 1) % N, ax = px[i1] - px[i], az = pz[i1] - pz[i], bx = px[m1] - px[m], bz = pz[m1] - pz[m], den = ax * bz - az * bx;
            if (Math.abs(den) < 1e-9) continue;
            const ex = px[m] - px[i], ez = pz[m] - pz[i], t = (ex * bz - ez * bx) / den, u = (ex * az - ez * ax) / den;
            if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
            const hi = hy[i] + (hy[i1] - hy[i]) * t, hm = hy[m] + (hy[m1] - hy[m]) * u; if (Math.abs(hi - hm) < 4) continue;
            cross.push({ lo: hi < hm ? i + t : m + u, up: hi < hm ? m + u : i + t, x: px[i] + ax * t, z: pz[i] + az * t,
              sin: Math.abs(den) / (Math.hypot(ax, az) * Math.hypot(bx, bz)), dy: Math.abs(hi - hm), loZ: 16, upZ: 40 });
          }
        }
      }
    }

    _buildEdges() {
      // (def.barW: the barriers laid out as for a road this wide when the asphalt is wider than that: Vršič's 30 % wider road between the same barriers;
      // wa: the half width per sample of a road of several widths)
      const N = this.N, w = this.def.barW || this.w, k = this.k, ds = this.ds, wa = this.wa;
      const bl = new Float32Array(N), br = new Float32Array(N);
      // outside runoff grows with curvature
      for (let i = 0; i < N; i++) {
        const ak = Math.abs(k[i]), wi = wa ? wa[i] : w;
        const RO = this.def.runoff || 1;   // street circuits: walls close to the road
        const out = ak > 1 / 160 ? clamp((9 + 1100 * ak) * RO, 9 * RO, 21 * RO) : (this.def.side || 6.5);
        const inn = this.def.inner || 5.5;
        if (k[i] > 0) { bl[i] = wi + out; br[i] = wi + inn; } else { br[i] = wi + out; bl[i] = wi + inn; }
      }
      const open = this.open, W = open ? (i) => (i < 0 ? 0 : i >= N ? N - 1 : i) : (i) => (i + N) % N;   // neighbour index: clamped (open road) or wrapped
      const dilate = (arr, r) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let m = 0; for (let d = -r; d <= r; d++) m = Math.max(m, arr[W(i + d)]); o[i] = m; } return o; };
      const smooth = (arr, r, it) => { let a = arr; for (let n = 0; n < it; n++) { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let d = -r; d <= r; d++) s += a[W(i + d)]; o[i] = s / (2 * r + 1); } a = o; } return a; };
      let BL = smooth(dilate(bl, 14), 6, 3), BR = smooth(dilate(br, 14), 6, 3);
      // limit: inside of a curve cannot exceed 0.8 * radius, and not closer than w+4
      const limitInside = () => {
        for (let i = 0; i < N; i++) {
          const ak = Math.abs(k[i]);
          if (ak > 1e-4) {
            const lim = Math.max((wa ? wa[i] : w) + 4, 0.82 / ak);
            if (k[i] > 0) BR[i] = Math.min(BR[i], lim); else BL[i] = Math.min(BL[i], lim);
          }
        }
      };
      // limit by proximity to other parts of the track (every other sample j within 80 m, found through an 80 m spatial hash: O(N)): 70 m
      // or more along the road, no further out than 1 m short of halfway to it; nearer along the road only the other leg of a hairpin (the
      // road between them LEG0-LEG1 times as long as the straight line, eased in: a round bend reaches 1.15 at ~105 degrees and 1.4 at ~155,
      // and its own samples hold the barrier 1 m short of its centre, wider than limitInside), 1 m short of the middle between them along this sample's normal
      // (d * d / 2 / side), so the run-offs of a hairpin's two legs never overlap (on the lower leg a car run wide went on under the upper
      // leg's verge, Tianmen's bend 55, and over into its road)
      const px = this.px, pz = this.pz, nx = this.nx, nz = this.nz, LEG0 = 1.15, LEG1 = 1.4;
      const CELL = 80, hash = new Map(), hkey = (cx, cz) => cx * 131072 + cz;
      for (let j = 0; j < N; j += 2) { const key = hkey(Math.floor(px[j] / CELL), Math.floor(pz[j] / CELL)); let L = hash.get(key); if (!L) hash.set(key, L = []); L.push(j); }
      // a crossing on two levels: around it the two legs do not limit each other's barriers (one passes over the other)
      const X = this.cross || [], cdist = (i, f) => { const d = Math.abs(i - f); return Math.min(d, N - d) * ds; };
      const crossPair = (i, j) => { for (const c of X) if ((cdist(i, c.lo) < 90 && cdist(j, c.up) < 90) || (cdist(i, c.up) < 90 && cdist(j, c.lo) < 90)) return true; return false; };
      const limitNear = () => {
        for (let i = 0; i < N; i++) {
          const cx = Math.floor(px[i] / CELL), cz = Math.floor(pz[i] / CELL);
          for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) {
          const L = hash.get(hkey(gx, gz)); if (!L) continue;
          for (let n = 0; n < L.length; n++) {
            const j = L[n];
            let di = Math.abs(i - j); if (!open) di = Math.min(di, N - di);
            const dx = px[j] - px[i], dz = pz[j] - pz[i];
            const d = Math.hypot(dx, dz), near = di * ds < 70;
            if (near && !(d > 0 && di * ds > LEG0 * d)) continue;   // (the same stretch of road)
            if (d > 80) continue;
            if (X.length && crossPair(i, j)) continue;
            const side = dx * nx[i] + dz * nz[i];
            const lim = near ? d * d / (2 * Math.max(1e-3, Math.abs(side))) - 1 + 60 * (1 - sstep(LEG0, LEG1, di * ds / d)) : d * 0.5 - 1;
            if (side > 0) BR[i] = Math.min(BR[i], lim); else BL[i] = Math.min(BL[i], lim);
          }
          }
        }
      };
      limitInside(); limitNear();
      BL = smooth(BL, 3, 2); BR = smooth(BR, 3, 2);
      limitInside(); limitNear();
      const minB = Math.min(3.5, this.def.side || 3.5), minA = this.w + 0.8;   // (minA: never closer than 0.8 m to the asphalt's edge)
      for (let i = 0; i < N; i++) { const wi = wa ? wa[i] : w; BL[i] = Math.max(BL[i], wi + minB, minA); BR[i] = Math.max(BR[i], wi + minB, minA); }
      // def.edgeBar: the barrier right along the road, this far past the asphalt's edge all the way (Medvode: a fence along the whole course, nothing to drive off onto;
      // the sidewalks push it out behind them, the houses and walls pull it in, def.walls)
      if (this.def.edgeBar != null) for (let i = 0; i < N; i++) { const wi = wa ? wa[i] : w; BL[i] = BR[i] = wi + this.def.edgeBar; }
      // def.barrier (Medvode: a race circuit's barrier along the whole road, the run-off out to it, def.roSurf its surfaces): its line as the track file has it, metres
      // from the centre line on either side at every sample ({ d0, step, L, R }, decimetres; d: metres after the start line); the houses, walls,
      // sidewalks, the bridge's parapets and the rings are in it already (def.walls, def.narrow do not apply)
      const BB = this.def.barrier;
      if (BB) { const i0 = this.def.start ? this.nearestIdx(this.def.start[0], this.def.start[1]) : 0, nB = BB.L.length;
        for (let i = 0; i < N; i++) { const f = clamp(((i - i0) * ds - BB.d0) / BB.step, 0, nB - 1), j = Math.min(nB - 2, Math.floor(f)), u = f - j;
          BL[i] = lerp(BB.L[j], BB.L[j + 1], u) / 10; BR[i] = lerp(BB.R[j], BB.R[j + 1], u) / 10; } }
      // ... and there the upper leg runs between the parapets of its bridge (3 m from the road), the lower one between the walls of the
      // underpass (3.4 m), each narrowing in over the next 30 / 24 m
      for (const c of X) for (let i = 0; i < N; i++) {
        const fu = sstep(c.upZ + 30, c.upZ, cdist(i, c.up)), fl = sstep(c.loZ + 24, c.loZ, cdist(i, c.lo));
        for (const [f, t] of [[fu, w + 3], [fl, w + 3.4]]) if (f > 0) { if (BL[i] > t) BL[i] = lerp(BL[i], t, f); if (BR[i] > t) BR[i] = lerp(BR[i], t, f); }
      }
      // walls the track sets itself (def.walls = [[from, to, side (-1 left, 1 right), metres past the road edge, ease (m, default 20)], ...],
      // metres after the start line): a pit wall right by the road; on an open road the houses, fences and barriers of a street stage, eased in and out
      if (this.def.walls && !BB) {
        const i0 = this.def.start ? this.nearestIdx(this.def.start[0], this.def.start[1]) : 0;
        for (const [a, b, side, off, e0] of this.def.walls) { const arr = side > 0 ? BR : BL, e = e0 || 20;
          for (let d = a - e; d <= b + e; d += ds) { const i = open ? clamp(i0 + Math.round(d / ds), 0, N - 1) : ((i0 + Math.round(d / ds)) % N + N) % N, f = Math.min(sstep(a - e, a, d), sstep(b + e, b, d)); arr[i] = lerp(arr[i], (wa ? wa[i] : w) + off, f); } }
      }
      this.bl = BL; this.br = BR;
      // the roundabouts (def.rings: c, r the ring's centre-line radius, hw its road's half width; zr: the zone round it where the route's barrier
      // does not hold, ri: the island's solid radius): inside the zone a car goes where it likes, both ways round the island, which is the only
      // thing in the way (wallCollide); the wrong-way count is off within wz of its centre (the cars' wrong-way test)
      // the oncoming lanes (def.altDn: Medvode's roundabouts and split approaches) are road too, def.altHw half wide: no barrier on them (onAlt);
      // a lane's open [f0, f1] (shares of its length from its start): only that much of it is road, the rest runs on behind the fence
      // (def.altFree false: the lanes are no free ground of their own: the run-off out to def.barrier holds them where they are near the road; past it they run on behind it)
      this.altC = (this.def.altFree === false ? [] : this.def.altDn || []).map(A => { const P = A.P, hw = (this.def.altHw || 2.4) + (this.def.edgeBar != null ? this.def.edgeBar : 0.4), pts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        const n = P.length / 3, cum = [0]; for (let k = 1; k < n; k++) cum.push(cum[k - 1] + Math.hypot(P[k * 3] - P[k * 3 - 3], P[k * 3 + 1] - P[k * 3 - 2]));
        const L = cum[n - 1] || 1, o = A.open || [0, 1];
        for (let k = 0; k < n; k++) { if (cum[k] < o[0] * L - 1e-6 || cum[k] > o[1] * L + 1e-6) continue; const x = P[k * 3], z = P[k * 3 + 1]; pts.push(x, z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        return { pts, hw, bb: [x0 - hw, z0 - hw, x1 + hw, z1 + hw] }; }).filter(L => L.pts.length >= 4);
      this.rings = (this.def.rings || []).map(r => { const R = { x: r.c[0], z: r.c[1], r: r.r, hw: r.hw || 3, ri: r.ri != null ? r.ri : Math.max(1.5, r.r - (r.hw || 3) - 1.85), zr: r.zone === false ? 0 : r.zr != null ? r.zr : r.r + (r.hw || 3) + 3, wz: 0 };   // (zone false: one way round, on the route's own road)
        R.wz = r.zone === false ? 0 : Math.max(R.r + R.hw + 14, R.zr + 5);
        // isl 'tall' (or mid given; Medvode): the central island dense tall grass the cars may drive across (Track.surface: TALL, grass and slower), solid only in
        // its very middle (mid m: the stone on its plinth in a ring of tyres). rs: the solid radius (else the whole island, ri); ie: the tall grass's edge (World's
        // island edge, the ring road's inner edge less 0.35 m); the wrong-way count is off there as everywhere in the zone
        R.tall = R.zr > 0 && (r.isl === 'tall' || r.mid > 0); R.mid = R.tall ? (r.mid > 0 ? r.mid : 1.6) : 0; R.rs = R.tall ? R.mid : R.ri; R.ie = R.tall ? Math.max(R.mid, R.r - R.hw - 0.35) : R.ri;
        // shut: walls across the ring's road (angles, rad, atan2(z, x) from its centre): the side the route does not use closed, from the island (a tall one's middle) out past the zone's circle
        R.shut = (r.shut || []).map(t => ({ ux: Math.cos(t), uz: Math.sin(t), h: 0.25, r0: R.rs - 0.5, r1: R.zr + 12 }));
        return R; });
      this._tall = this.rings.filter(R => R.tall); if (!this._tall.length) this._tall = null;   // (Track.surface: the tall grass's islands)
      if (this.def.ringH) this._buildRingH();
      // curbs where curvature is meaningful (both sides), dilated — but not on makadam (rally) roads
      const cb = new Uint8Array(N);
      if (this.def.roadSurface !== 'makadam' && !this.def.noCurbs) for (let i = 0; i < N; i++) if (Math.abs(k[i]) > 1 / 190) cb[i] = 1;
      const curb = new Uint8Array(N);
      for (let i = 0; i < N; i++) { let m = 0; for (let d = -5; d <= 5; d++) m |= cb[W(i + d)]; curb[i] = m; }
      if (this.def.roadSurface === 'makadam') curb.fill(0); // rally roads: no curbs
      if (this.def.roadSurface === 'makadam') curb.fill(0);   // dirt rally road: no kerbs
      if (this.sf) for (let i = 0; i < N; i++) if (this.sf[i] === 5) curb[i] = 0;   // (a road of tarmac and gravel, def.surf: none on its gravel, Kildare's rallycross; the others with def.surf have def.noCurbs)
      this.curb = curb;
      this.curbW = 1.5;
      // gravel: side where barrier far away
      const gl = new Uint8Array(N), gr = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const wi = wa ? wa[i] : w; gl[i] = BL[i] > wi + 11 ? 1 : 0; gr[i] = BR[i] > wi + 11 ? 1 : 0; }
      if (this.def.roadSurface === 'makadam' || this.def.noGravel) { gl.fill(0); gr.fill(0); } // rally stage: grass/forest verge, no gravel traps
      this.gravL = gl; this.gravR = gr;
    }

    _buildRacingLine() {
      const N = this.N, px = this.px, pz = this.pz, nx = this.nx, nz = this.nz;
      const off = new Float32Array(N);
      const lim = (this.def.barW ? Math.min(this.w, this.def.barW + 0.9) : this.w) - 1.7, open = this.open, wa = this.wa;   // (a road widened between its barriers: the line keeps as far from them as before)
      const passes = [[14, 300], [7, 300], [3, 300]];
      for (const [K, iters] of passes) {
        for (let it = 0; it < iters; it++) {
          for (let i = 0; i < N; i++) {
            let a, b;
            if (open) { const K2 = Math.min(K, i, N - 1 - i); if (K2 < 1) continue; a = i - K2; b = i + K2; }   // symmetric window shrinking to the pinned ends
            else { a = (i - K + N) % N; b = (i + K) % N; }
            const ax = px[a] + nx[a] * off[a], az = pz[a] + nz[a] * off[a];
            const bx = px[b] + nx[b] * off[b], bz = pz[b] + nz[b] * off[b];
            const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
            const t = (mx - px[i]) * nx[i] + (mz - pz[i]) * nz[i], li = wa ? wa[i] - 1.7 : lim;   // (a road of several widths: its own limit per sample)
            off[i] = clamp(off[i] + (t - off[i]) * 0.55, -li, li);
          }
        }
      }
      this.rl = off;
      // curvature of racing line
      const rx = new Float32Array(N), rz = new Float32Array(N);
      for (let i = 0; i < N; i++) { rx[i] = px[i] + nx[i] * off[i]; rz[i] = pz[i] + nz[i] * off[i]; }
      const rk = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let a, b;
        if (open) { const K4 = Math.min(4, i, N - 1 - i); if (K4 < 1) { rk[i] = 0; continue; } a = i - K4; b = i + K4; }
        else { a = (i - 4 + N) % N; b = (i + 4) % N; }
        // circumcircle curvature
        const x1 = rx[a], z1 = rz[a], x2 = rx[i], z2 = rz[i], x3 = rx[b], z3 = rz[b];
        const A = Math.hypot(x2 - x1, z2 - z1), B = Math.hypot(x3 - x2, z3 - z2), C = Math.hypot(x3 - x1, z3 - z1);
        const cross = (x2 - x1) * (z3 - z1) - (z2 - z1) * (x3 - x1);
        rk[i] = 2 * cross / Math.max(1e-6, A * B * C);
      }
      this.rk = rk; this.rx = rx; this.rz = rz;
      // racing line segment lengths (for speed profile)
      const rds = new Float32Array(N);
      for (let i = 0; i < N; i++) { const b = (i + 1) % N; rds[i] = Math.hypot(rx[b] - rx[i], rz[b] - rz[i]); }
      if (open) rds[N - 1] = 0;
      this.rds = rds;
      this.gl = this.rl; this.gld = null;   // (the rubber's line: the computed one until voznjaLinija gives the track the player's)
    }
    // the rubber's line (docs/zgumirana-linija.md): where the LOOK of the rubber goes, the layer that builds up on the road (Render) and the
    // worlds' darker band, wheel tracks and braking marks. gl, per sample as rl (m from the centre line): the player's own line, rl + the
    // offset dd of their profile for this track (all: VOZNJA_PROFILI's measured one, in the dry) or, where they have not driven yet, of
    // their style on it (VOZNJA_SLOG: voznjaIzSloga over the dry race's speed profile), kept on the road (the car's half width and a
    // margin, 1.7 m, inside the edge, or where the computed line itself runs if that is further out). gld: how hard the tyres work there
    // (0..1: the braking, 8 m/s² and more is all of it, and the cornering, 10 m/s² and more, of that speed profile, with the line's
    // curvature over ±16 m, smoothed over ±8 m), the layer's weight (Render: 0.4 + 0.6 · gld^0.7). The look only: the grip (rubberAt,
    // marbles) and the cars' own lines (Race._voznja) stay on rl. Without a profile, and until this is called (the game calls it for
    // every real track, js/game.js getTrack; the tests' own tracks never), gl is rl itself, the same array: gl !== rl says the track has
    // the player's line. Returns whether it has
    voznjaLinija(all) {
      const T = this, N = T.N, ds = T.ds, rl = T.rl, open = T.open, rk = T.rk;
      T.gl = rl; T.gld = null;
      if (!rl || !all || !all.length) return false;
      const dry = (p) => !!p && !/^mokro/.test(p.vreme || '') && !/zima/.test(p.vreme || '');
      const vp = T.speedProfile(CSK.aiLatA, CSK.aiBrakeA, 85, CSK.aiWmax, 0, 0.9, 0, 0);
      let P = all.find(p => dry(p) && !p.razredi && p.proga === T.def.id && p.dd && p.dd.length > 1) || null;
      if (!P) { const S = all.find(p => dry(p) && p.razredi && p.razredi.length) || null; if (S) P = voznjaIzSloga(T, vp, S); }
      if (!P || !P.dd || P.dd.length < 2) return false;
      const dd = voznjaOdmik(T, P), gl = new Float32Array(N);
      let moved = false;
      for (let i = 0; i < N; i++) {
        const lim = Math.max(Math.max(0, T.wAt(i) - 1.7), Math.abs(rl[i]));
        gl[i] = dd[i] ? clamp(rl[i] + dd[i], -lim, lim) : rl[i];
        if (gl[i] !== rl[i]) moved = true;
      }
      if (!moved) return false;
      const at = (i) => open ? (i < 0 || i >= N ? -1 : i) : ((i % N) + N) % N, iF = open ? T.idx(T.finishS) : N;
      const raw = new Float32Array(N), ld = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let s = 0, c = 0; for (let o = -8; o <= 8; o++) { const j = at(i + o); if (j >= 0) { s += rk[j]; c++; } }
        const j = at(i + 1), br = j >= 0 && i < iF ? Math.max(0, (vp[i] * vp[i] - vp[j] * vp[j]) / (2 * ds)) : 0;   // (an open road: not the profile's stop at the far end)
        raw[i] = Math.min(1, Math.max(br / 8, vp[i] * vp[i] * Math.abs(s / c) / 10));
      }
      for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let o = -4; o <= 4; o++) { const j = at(i + o); if (j >= 0) { s += raw[j]; c++; } } ld[i] = s / c; }
      T.gl = gl; T.gld = ld;
      return true;
    }
    // the marbles' band (MARB, Race mb; closed circuits): per sample its middle (c, m from the centre line), its half width (h) and how thick
    // it gets at most (k, 0..1: by how tight the racing line bends there, over ±16 m, and the room between the line and the road's edge on
    // the outside of the bend: none where the line runs along the edge). Found once. marblesAlong: the same band off another line (the
    // rubber's, Track gl: only for the look of it, js/render.js; not kept, the grip is the computed line's)
    marbles() { return this._mb || (this._mb = this.marblesAlong(this.rl)); }
    marblesAlong(rl) {
      const N = this.N, rk = this.rk, wa = this.wa, M = MARB, c = new Float32Array(N), h = new Float32Array(N), k = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let s = 0; for (let o = -8; o <= 8; o++) s += rk[(i + o + N) % N]; s /= 17;
        const so = s > 0 ? -1 : 1, u0 = so * rl[i] + M.gap, u1 = Math.min(u0 + M.wd, (wa ? wa[i] : this.w) - M.edge);   // (so: the outside of the bend; +n is to the right, a right bend's inside)
        k[i] = sstep(1 / M.r0, 1 / M.r1, Math.abs(s)) * sstep(0.6, 1.4, u1 - u0); c[i] = so * (u0 + u1) / 2; h[i] = Math.max(0, (u1 - u0) / 2);
      }
      return { c, h, k };
    }
    // how much of the band is under a car at sample i, d m from the centre line (0..1 of its thickest there): from a wheel on its edge (the
    // car's middle 0.8 m outside it) to all of it with the car's middle 0.4 m inside
    marbleAt(i, d) { const M = this._mb || this.marbles(), k = i >= 0 && i < this.N ? M.k[i] : 0; return k ? k * clamp((M.h[i] + 0.8 - Math.abs(d - M.c[i])) / 1.2, 0, 1) : 0; }
    // how much of the rubbered-in line (RUB) is under a car at sample i, d m from the centre line: 1 within RUB.in m of the racing line, 0 from RUB.out m
    rubberAt(i, d) { return i >= 0 && i < this.N && this.rl ? clamp((RUB.out - Math.abs(d - this.rl[i])) / (RUB.out - RUB.in), 0, 1) : 0; }

    // speed profile for a given lateral accel limit (m/s^2) and braking decel
    // aero: grip that grows with speed, latA (1 + aero v^2) (the formula's wings): v^2 (curvature - latA aero) = latA (no limit once the wings hold any bend);
    // settMu: the share of the grip left on the cobbles (def.setts); snow: a mixed stage in winter, the grip left on its snowy gravel against its tarmac (Race.cold.mk)
    speedProfile(latA, brakeA, vtop, wMax, aero, settMu, snow, snowB) {
      const N = this.N, rk = this.rk, rds = this.rds, la = latA * (aero || 0), gk = this.gk;
      const v = new Float32Array(N);
      for (let i = 0; i < N; i++) { const kk = Math.max(Math.abs(rk[i]), 1e-5) - la; v[i] = kk > 1e-6 ? Math.min(vtop, Math.sqrt(latA / kk)) : vtop; }
      const gAt = gk ? (i) => gk[i] * (snow && this.sf[i] >= 5 ? snow : 1) : null;   // (a road of several surfaces: the grip of each for the corners and the brakes)
      const bAt = gk && snowB && snowB !== snow ? (i) => gk[i] * (this.sf[i] >= 5 ? snowB : 1) : gAt;   // (snowB: the snow's share of the brakes there, when it is not the grip's: in the rain, Race._prof)
      if (gk) for (let i = 0; i < N; i++) { const g = gAt(i); if (g !== 1) { const kk = Math.max(Math.abs(rk[i]), 1e-5) - la * g; v[i] = kk > 1e-6 ? Math.min(vtop, Math.sqrt(latA * g / kk)) : vtop; } }
      if (this.settAt && settMu) for (let i = 0; i < N; i++) if (this.settAt[i]) { const kk = Math.max(Math.abs(rk[i]), 1e-5) - la * settMu; if (kk > 1e-6) v[i] = Math.min(v[i], Math.sqrt(latA * settMu / kk)); }
      if (this.bank) for (let i = 0; i < N; i++) { const b = this.bank[i], kk = Math.max(Math.abs(rk[i]), 1e-5) - la; if (b > 0) v[i] = kk > 1e-6 ? Math.min(vtop, Math.sqrt((latA + G * b / Math.sqrt(1 + b * b)) / kk)) : vtop; }   // a banked bend carries part of the cornering force
      if (wMax) for (let i = 0; i < N; i++) v[i] = Math.min(v[i], wMax / Math.max(Math.abs(rk[i]), 1e-5));   // cs: the car turns no faster than wMax (rad/s) along its path
      if (this.open) {   // open road: come to a stop at the far end of the road, nothing wraps
        v[N - 1] = 0;
        if (gk) { for (let i = N - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * brakeA * bAt(i) * rds[i])); return v; }   // a road of several surfaces (Harju): brake by each one's grip
        const gd = this.def.descent && this.def.gradeForce && this.hasElev ? this.grade : null;   // a descent (def.descent): braking downhill takes longer, as on the closed circuits below
        for (let i = N - 2; i >= 0; i--) { const a = gd ? Math.max(brakeA * 0.6, brakeA + G * gd[i]) : brakeA; v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * a * rds[i])); }
        return v;
      }
      // closed circuit with gravity on the slopes (def.gradeForce): braking downhill takes longer, uphill shorter
      const gr = this.def.gradeForce && this.hasElev ? this.grade : null;
      for (let pass = 0; pass < 3; pass++) {
        if (gr) { for (let i = N - 1; i >= 0; i--) { const b = (i + 1) % N, a = Math.max(brakeA * 0.6, brakeA + G * gr[i]); v[i] = Math.min(v[i], Math.sqrt(v[b] * v[b] + 2 * a * rds[i])); } continue; }
        for (let i = N - 1; i >= 0; i--) { const b = (i + 1) % N; v[i] = Math.min(v[i], Math.sqrt(v[b] * v[b] + 2 * brakeA * rds[i])); }
      }
      return v;
    }

    _buildCorners() {
      // corner list for pace-note arrows: contiguous regions of centerline curvature
      const N = this.N, k = this.k, ds = this.ds;
      const corners = [];
      let i0 = -1;
      // find a start where curvature is low
      let start = 0; if (!this.open) for (let i = 0; i < N; i++) if (Math.abs(k[i]) < 1 / 400) { start = i; break; }
      let cur = null;
      for (let n = 0; n <= N; n++) {
        if (this.open && n === N) { if (cur && Math.abs(cur.sumk) > 0.35) corners.push(cur); break; }   // open road: a linear scan, no wrap
        const i = (start + n) % N;
        const on = Math.abs(k[i]) > 1 / 110;
        if (on && !cur) cur = { i0: i, i1: i, sumk: 0, maxk: 0, dir: 0 };
        if (on && cur) { cur.i1 = i; cur.sumk += k[i] * ds; if (Math.abs(k[i]) > cur.maxk) { cur.maxk = Math.abs(k[i]); cur.dir = Math.sign(k[i]); } }
        if ((!on || n === N) && cur) {
          if (Math.abs(cur.sumk) > 0.35) corners.push(cur);
          cur = null;
        }
      }
      for (const c of corners) {
        c.s0 = c.i0 * ds;
        c.minR = 1 / c.maxk;
        c.angle = Math.abs(c.sumk);
        c.sev = c.minR < 28 ? 3 : c.minR < 55 ? 2 : 1;
      }
      this.corners = corners;
    }

    idx(s) { const N = this.N; if (this.open) return clamp(Math.floor(s / this.ds), 0, N - 1); let i = Math.floor(s / this.ds) % N; if (i < 0) i += N; return i; }

    // qualifying (closed circuits): a flying lap from a standing start this far behind the start line, from the exit of the last corner
    // before it (the whole straight to build up speed), 120-400 m
    qualiBack() {
      const N = this.N; let best = N;
      for (const c of this.corners) { const d = (this.startIdx - c.i1 + N) % N; if (d > 0 && d < best) best = d; }
      return clamp(best * this.ds, 120, 400);
    }

    // the braking boards of a circuit (World draws them: js/world.js brakeBoards; tests/boards.test.js): on a closed circuit (not an open
    // road, a rally stage or a test track), before each heavy braking zone of the AI's dry profile (Race._prof's default grip and brakes):
    // from 60 m/s or more down by 25 m/s or more, to under 60 % of it, after a straight of at least 290 m: a board 300, 200 and 100 m before
    // the corner's entry (where the braking ends and the corner's own grip limit takes over). A circuit with no such straight: 150, 100
    // and 50 m before the zones after one of at least 160 m; def.brakeBoards = { d: [...], at: [...] }: the distances and the entries
    // (metres after the start line) the track sets itself (Monaco's). The heaviest braking first, at most 8 zones. On the outside of the
    // approach (away from the apex, where the car comes from); where that side has a pit lane's mouth, a side road's mouth, a bridge, a
    // bend or the start line, moved up to 8 m along the road, else on the other side. The plate (BB.w x BB.h, its face to the cars coming)
    // on two legs on the verge, BB.y0 above the road, its inner edge 0.9 m or more past the asphalt and the kerb, 0.25 m clear of the
    // barrier; where that does not fit (a street circuit's walls), over the barrier (kind 1: its legs in the barrier line, the plate BB.y1
    // above the road, never over the asphalt). -> [{ s (the entry, m from sample 0), d0 (m after the start line), dir (1: a right-hander), v0, v1
    // (m/s: the approach, the corner), boards: [{ d (its number), s, i, side, lat (the plate's centre), kind, x, z, y (the road's height), hd,
    // pw, ph, py (the plate's width, height, its lower edge above the road) }] }]
    brakeBoards() {
      if (this._bb) return this._bb;
      const def = this.def, N = this.N, ds = this.ds, L = this.len, k = this.k, W = (i) => ((i % N) + N) % N, out = this._bb = [];
      if (this.open || def.test || def.rally || def.descent || def.brakeBoards === false) return out;
      const v = this.speedProfile(CSK.aiLatA, CSK.aiBrakeA, 85, CSK.aiWmax, 0, 0.9), vl = this.speedProfile(CSK.aiLatA, 1e9, 85, CSK.aiWmax, 0, 0.9);   // (vl: the corners' own limit, no braking)
      const dS = (s) => ((s - this.startS) % L + L) % L;
      const conflict = (s, side) => {
        const i = this.idx(s), d = dS(s);
        if (d < 14 || d > L - 14 || Math.abs(k[i]) > 1 / 160) return true;   // (the start line's gantry; a bend)
        if (def.pit) { const p = this.pitAt(s); if ((p && p.sd === side && p.gap) || (!p && this.pitLead(s) >= 0 && side === (def.pit[0] < 0 ? -1 : 1))) return true; }   // (where the pit lane leaves or joins the circuit, its deceleration and acceleration lanes: pitJ)
        if (this.gap && this.gap[side > 0 ? 1 : 0][i]) return true;   // (a side road's mouth)
        for (const c of this.cross || []) for (const f of [c.lo, c.up]) { const dd = Math.abs(i - f); if (Math.min(dd, N - dd) * ds < 30) return true; }   // (a bridge)
        return false;
      };
      const board = (d, s, side) => {
        const i = this.idx(s), bar = side > 0 ? this.br[i] : this.bl[i], e = this.wAt(i) + (this.curb[i] ? this.curbW : 0), kind = bar - e >= BB.w + 1.15 ? 0 : 1;   // (e: the asphalt's and the kerb's edge)
        const lat = side * (kind ? Math.max(bar + 0.35, e + 0.3 + BB.w / 2) : Math.min(e + 0.9 + BB.w / 2 + 1, bar - 0.25 - BB.w / 2));
        return { d, s, i, side, lat, kind, x: this.px[i] + this.nx[i] * lat, z: this.pz[i] + this.nz[i] * lat, y: this.hasElev ? this.hy[i] : 0, hd: this.hd[i], pw: BB.w, ph: BB.h, py: kind ? BB.y1 : BB.y0 };
      };
      const zone = (e, D, own) => {   // the boards before the entry at sample e (null: one of them fits nowhere)
        let cs = 0; for (let m = 0; m <= 30; m++) cs += k[W(e + m)];
        const dir = cs > 0 ? 1 : -1, sE = e * ds, B = [];
        for (const d of D) {
          let b = null;
          for (const side of [-dir, dir]) { for (const sh of [0, 4, -4, 8, -8]) { const s = ((sE - d + sh) % L + L) % L; if (!conflict(s, side)) { b = board(d, s, side); break; } } if (b) break; }
          if (!b) { if (!own) return null; b = board(d, ((sE - d) % L + L) % L, -dir); }   // (the track's own: where it says)
          B.push(b);
        }
        return { s: sE, d0: dS(sE), dir, boards: B };
      };
      if (def.brakeBoards) {   // the track's own
        const D = def.brakeBoards.d || [300, 200, 100];
        for (const a of def.brakeBoards.at) { const e = this.idx(this.startS + a), z = zone(e, D, true); if (z) out.push(Object.assign(z, { v0: v[W(e - Math.round(D[0] / ds))], v1: v[e] })); }
        return out;
      }
      const found = (D, need) => {   // the zones whose straight before the entry is at least need m long
        const Z = [];
        for (let i = 0; i < N; i++) {
          if (!(v[i] < v[W(i - 1)] && v[i] <= v[W(i + 1)])) continue;   // the slowest point of a corner
          let e = i, n = 0; while (n < N && v[W(e - 1)] > v[e] && v[W(e - 1)] >= vl[W(e - 1)] - 0.05) { e = W(e - 1); n++; }   // back to its entry (the corner's own limit)
          let b = e; n = 0; while (n < N && v[W(b - 1)] > v[b] + 1e-6) { b = W(b - 1); n++; }   // and to where the braking starts
          if (v[b] < 60 || v[b] - v[i] < 25 || v[i] > 0.6 * v[b]) continue;
          let j = e, st = 0; while (Math.abs(k[j]) > 1 / 250 && st < 80) { j = W(j - 1); st += ds; }   // (out of the corner's own way in)
          while (Math.abs(k[j]) < 1 / 160 && st < 1000) { j = W(j - 1); st += ds; }
          if (st < need) continue;
          const z = zone(e, D); if (z) Z.push(Object.assign(z, { v0: v[b], v1: v[i] }));
        }
        return Z;
      };
      let Z = found([300, 200, 100], 290); if (!Z.length) Z = found([150, 100, 50], 160);
      Z.sort((a, b) => (b.v0 - b.v1) - (a.v0 - a.v1) || a.s - b.s);
      out.push(...Z.slice(0, 8).sort((a, b) => a.d0 - b.d0));
      return out;
    }

    // the HUD's corner signs (game.js updateNote, #h-note), built once (game.js asks at the race start): T.corners as they are (the arrows),
    // the bends they miss (runs of curvature over 1/250 m^-1 one way that turn over 0.35 rad and touch no corner: 'fast', the gentle glyph,
    // coloured by the tightest radius), the track's own bends (def.hudSigns 'bend') and the blue signs: the roundabouts (def.rings: where
    // the route runs within r + hw + 8 m of the centre) and the chicanes (def.notes 'chicane', def.hudSigns 'chicane' | 'ring'). A corner
    // within 15 m of a blue sign (or inside a 'bend') is left out: one steady sign instead of 2-3 arrows. T.corners itself never changes
    // (the scenery, the sounds, qualiBack, the menu's corner count read it).
    // [{ kind: 'corner'|'fast'|'bend'|'ring'|'chic', s0, s1, e, i0, dir (1 right, -1 left, 0 a roundabout), sev 0-3, hair, r }], by s0
    // (m along the road from sample 0, as P.q.s); e: where it goes (4 m before a sign's start; a blue one 4 m before its end); r: a bend's
    // tightest radius (m; the co-driver's grade on the sign, noteGrade)
    hudSigns() {
      if (this._hs) return this._hs;
      const N = this.N, ds = this.ds, L = this.len, k = this.k, open = this.open, def = this.def;
      const at = (d) => open ? this.startS + d : (((this.startS + d) % L) + L) % L;   // metres after the start line -> s
      const off = (a, b) => open ? b - a : ((((b - a) % L) + L * 1.5) % L) - L / 2;    // b - a along the loop
      const near = (a, b, m) => { const x = off(a.s0, b.s0); return x <= a.s1 - a.s0 + m && x + b.s1 - b.s0 >= -m; };
      const sevR = (r) => r < 28 ? 3 : r < 55 ? 2 : r < 110 ? 1 : 0;
      const turn = (s0, s1) => { let t = 0, mk = 0; for (let s = s0; s <= s1; s += ds) { const q = k[this.idx(s)]; t += q * ds; mk = Math.max(mk, Math.abs(q)); } return { t, mk }; };
      // a chicane's first way: the first run of one sign (from 15 m before it) that turns 0.2 rad
      const first = (s0, s1) => { let g = 0, t = 0; for (let s = s0 - 15; s <= s1; s += ds) { const q = k[this.idx(s)], h = Math.sign(q); if (h !== g) { g = h; t = 0; } t += q * ds; if (Math.abs(t) >= 0.2) return g; } return Math.sign(turn(s0, s1).t) || 1; };
      const blue = [], bends = [], out = [];
      for (const r of def.rings || []) {
        const R = r.r + (r.hw || 3) + 8, inside = (i) => Math.hypot(this.px[i] - r.c[0], this.pz[i] - r.c[1]) < R, W = (i) => open ? clamp(i, 0, N - 1) : (i + N) % N;
        const ic = r.d != null ? this.idx(at(r.d)) : this.nearestIdx(r.c[0], r.c[1]); if (!inside(ic)) continue;
        let a = ic, b = ic, n = 0;
        while (n++ < N && W(a - 1) !== a && inside(W(a - 1))) a = W(a - 1);
        n = 0; while (n++ < N && W(b + 1) !== b && inside(W(b + 1))) b = W(b + 1);
        const s0 = a * ds; blue.push({ kind: 'ring', s0, s1: s0 + (open ? b - a : (b - a + N) % N) * ds, i0: a, dir: 0, sev: 0, hair: false });
      }
      const span = (a, b, t) => { const s0 = at(a), s1 = s0 + (b - a), i0 = this.idx(s0);
        if (t === 'bend') { const q = turn(s0, s1), sev = sevR(1 / Math.max(q.mk, 1e-6)); bends.push({ kind: 'bend', s0, s1, i0, dir: Math.sign(q.t) || 1, sev, hair: sev === 3 && Math.abs(q.t) > 2.0, r: 1 / Math.max(q.mk, 1e-6) }); }
        else blue.push({ kind: t === 'ring' ? 'ring' : 'chic', s0, s1, i0, dir: t === 'ring' ? 0 : first(s0, s1), sev: 0, hair: false }); };
      for (const [a, b, t] of def.notes || []) if (t === 'chicane') span(a, b, 'chicane');
      for (const [a, b, t] of def.hudSigns || []) span(a, b, t);
      out.push(...blue, ...bends);
      const inC = new Uint8Array(N);
      for (const c of this.corners) {
        const len = (open ? c.i1 - c.i0 : (c.i1 - c.i0 + N) % N) * ds, g = { kind: 'corner', s0: c.s0, s1: c.s0 + len, i0: c.i0, dir: c.dir, sev: c.sev, hair: c.sev === 3 && c.angle > 2.0, r: c.minR };
        for (let n = 0, i = c.i0; n <= len / ds; n++, i = (i + 1) % N) inC[i] = 1;
        if (!blue.some(x => near(x, g, 15)) && !bends.some(x => near(x, g, 0))) out.push(g);
      }
      let start = 0; if (!open) for (let i = 0; i < N; i++) if (Math.abs(k[i]) < 1 / 400) { start = i; break; }   // (as _buildCorners)
      let cur = null;
      for (let n = 0; n <= N; n++) {
        const i = (start + n) % N, on = n < N && Math.abs(k[i]) > 1 / 250, g = Math.sign(k[i]);
        if (cur && (!on || g !== cur.dir)) {
          const s0 = cur.i0 * ds, f = { kind: 'fast', s0, s1: s0 + cur.n * ds, i0: cur.i0, dir: cur.dir, sev: sevR(1 / cur.mk), hair: false, r: 1 / cur.mk };
          if (Math.abs(cur.t) > 0.35 && !cur.hit && !blue.some(x => near(x, f, 15)) && !bends.some(x => near(x, f, 15))) out.push(f);
          cur = null;
        }
        if (on) { if (!cur) cur = { i0: i, n: 0, dir: g, t: 0, mk: 0, hit: 0 }; cur.n++; cur.t += k[i] * ds; cur.mk = Math.max(cur.mk, Math.abs(k[i])); cur.hit |= inC[i]; }
      }
      for (const g of out) g.e = (g.kind === 'ring' || g.kind === 'chic' ? g.s1 : g.s0) - 4;
      return (this._hs = out.sort((a, b) => a.s0 - b.s0));
    }
    // the sign the HUD shows at s (m along the road, P.q.s) at v m/s: the nearest one ahead from 35 + 2.3 v m before it until its e; a blue
    // one stays up while the car is in it. A lap wraps only on a circuit (an open road's start is never 'ahead' of its finish)
    signAt(s, v) {
      const H = this.hudSigns(), L = this.len, look = 35 + 2.3 * v; let best = null, bd = 1e9;
      for (const g of H) {
        let d = g.s0 - s; if (!this.open) { if (d < -L / 2) d += L; else if (d > L / 2) d -= L; }
        if (d + g.e - g.s0 > 0 && d < look && d < bd) { bd = d; best = g; }
      }
      return best;
    }

    // pace notes of an open road (a rally stage, the real roads; docs/sovoznik.md), as a co-driver reads them (game.js says each call ahead of
    // the car and writes its caption): the bends graded by their tightest radius from one (the slowest) to six (noteGrade), 'flat' for a gentle
    // one, hairpins and square junctions; long, tightens, opens; the jumps and crests (def.bumps by height, else the road's own crests: the
    // lift over them at a quick car's speed, 0.5 g a crest, 1.2 g a jump, 2 g or a drop of 1.5 m a big jump; one inside a bend is read with
    // it: 'over crest'); the roundabouts (def.rings) by their exit, the chicanes by their first way, the surface where it changes. Calls: what
    // follows within 30 m is joined with 'into', within 70 m with 'and' (three notes at most), a longer straight ends the call with its
    // length (to 50 m); 'caution' first before a big jump, a jump into a three or tighter, a hairpin or a one-two after 250 m of straight,
    // a bend that closes by two grades to a four or tighter, and a bend right behind a crest. [{ s, e, text, toks }]: the call's first and last point (m along the road from
    // sample 0), its English words (the voice), its tokens (codrvSay, codrvCap)
    paceNotes() {
      if (this._notes) return this._notes;
      const N = this.N, ds = this.ds, k = this.k, def = this.def, ev = [];
      const bend = (c) => {
        if (c.sum < 0.3) return;
        const R = 1 / c.mk, side = c.dir > 0 ? 'R' : 'L', len = (c.i1 - c.i0) * ds, f = (c.im - c.i0) / Math.max(1, c.i1 - c.i0);
        const hair = c.sum > 2.2 && R < 22, square = !hair && c.sum > 1.25 && c.sum < 1.9 && R < 22, g = noteGrade(R);
        const t = hair ? ['hairpin', side] : square ? ['square', side] : g ? [side, g] : ['flat', side];
        let warn = false;
        if (!hair && !square && c.sum > 1.7) t.push('long');
        if (!hair && len > 30 && f > 0.7) {
          t.push('tightens');
          let m0 = 0; for (let i = c.i0; i <= c.i0 + (c.i1 - c.i0) / 3; i++) m0 = Math.max(m0, Math.abs(k[i]));
          warn = g > 0 && g <= 4 && (noteGrade(1 / Math.max(m0, 1e-6)) || 7) - g >= 2;   // (its first third two grades gentler than its tightest)
        } else if (!hair && g && len > 30 && f < 0.3) t.push('opens');
        ev.push({ s: c.i0 * ds, e: c.i1 * ds, t, bend: true, g, warn });
      };
      let cur = null;   // bends: runs of curvature over 1/220 m^-1 one way
      for (let i = 0; i < N; i++) {
        const ki = k[i], on = Math.abs(ki) > 1 / 220, dir = Math.sign(ki);
        if (cur && (!on || dir !== cur.dir)) { bend(cur); cur = null; }
        if (on) { if (!cur) cur = { i0: i, i1: i, dir, sum: 0, mk: 0, im: i }; cur.i1 = i; cur.sum += Math.abs(ki) * ds; if (Math.abs(ki) > cur.mk) { cur.mk = Math.abs(ki); cur.im = i; } }
      }
      if (cur) bend(cur);
      // the roundabouts (the blue signs of def.rings, Track.hudSigns): one note by the way out, the bends in and around them not read
      for (const r of this.hudSigns()) if (r.kind === 'ring') {
        for (let m = ev.length - 1; m >= 0; m--) if (!ev[m].ring && ev[m].e >= r.s0 - 15 && ev[m].s <= r.s1 + 15) ev.splice(m, 1);   // (not the one before: two roundabouts close by, two notes)
        let turn = 0; for (let s = r.s0 - 10; s <= r.s1 + 10; s += ds) turn += k[this.idx(s)] * ds;
        ev.push({ s: r.s0, e: r.s1, t: ['ring', Math.abs(turn) < 0.8 ? 'straight' : turn > 0 ? 'R' : 'L'], bend: true, ring: true });
      }
      const bump = (c, w, word, once) => {   // read with the bend it falls in, else a note of its own (hm: its top and its far end, for the caution)
        const on = ev.find(e => e.bend && !e.ring && e.s - 15 <= c && c <= e.e + 10), hm = { c, e: c + w, word };
        if (on) { if (!once || !on.t.includes('over')) { on.t.push('over', word); (on.hm = on.hm || []).push(hm); } } else ev.push({ s: c - w * 0.8, e: c + w, t: [word], bump: true, hm: [hm] });
      };
      for (const b of def.bumps || []) { const h = b.h || 1; if (h < 0.4) continue;   // (ruts and dips under 40 cm, Tapini: felt, not called)
        bump((this.open ? clamp(b.at, 0, 1) : ((b.at % 1) + 1) % 1) * this.len, b.w || 8, h >= 1.5 ? 'bigjump' : h >= 1 ? 'jump' : 'crest'); }
      if (this.hasElev && !(def.bumps && def.bumps.length)) {   // the road's own crests: the lift at a quick car's speed (up to 60 m/s, ~4 m/s^2 from the start)
        const v = this.speedProfile(CSK.aiLatA, CSK.aiBrakeA, 60, CSK.aiWmax, 0, 0.9), i0 = this.open ? this.idx(this.startS) : 0, i1 = this.open ? this.idx(this.finishS) : N - 1, cv = this.curv, hy = this.hy;
        if (this.open) for (let i = i0, u = 0; i <= i1; i++) { u = Math.min(v[i], Math.sqrt(u * u + 8 * ds)); v[i] = u; }
        const lift = (i) => -cv[i] * v[i] * v[i] / G, C = [];
        for (let i = i0; i <= i1; i++) {
          if (lift(i) < 0.5) continue;
          let m = i; for (; i <= i1 && lift(i) >= 0.5; i++) if (lift(i) > lift(m)) m = i;
          let lo = hy[m]; for (let q = m; q < Math.min(N, m + Math.round(25 / ds)); q++) lo = Math.min(lo, hy[q]);
          const a = lift(m); C.push({ c: m * ds, a, word: a >= 2 || (a >= 1.2 && hy[m] - lo >= 1.5) ? 'bigjump' : a >= 1.2 ? 'jump' : 'crest' });
        }
        const keep = []; for (const x of C.sort((p, q) => q.a - p.a)) if (keep.every(y => Math.abs(y.c - x.c) >= 60)) keep.push(x);   // (one in 60 m: the strongest)
        for (const x of keep.sort((p, q) => p.c - q.c)) bump(x.c, 10, x.word, true);
      }
      // the stage's own notes (def.notes = [[d0, d1, text], ...], metres after the start line): a chicane (by its first way, as its sign), else
      // a note in the co-driver's own words (CD_EN; a word he does not have: the note is not read, the bends stay); the bends inside not read
      const H = this.hudSigns();
      for (const [a, b, t] of def.notes || []) {
        const s0 = this.startS + a, s1 = this.startS + b, sg = t === 'chicane' && H.find(x => x.kind === 'chic' && Math.abs(x.s0 - s0) < 1);
        const w = sg ? ['chicane', sg.dir > 0 ? 'R' : 'L'] : String(t).split(' ').filter(Boolean).map(x => /^\d$/.test(x) ? +x : x);
        if (!w.length || !w.every(x => CD_EN[x] !== undefined) || ['into', 'and', 'caution', 'fin'].includes(w[0])) continue;
        for (let m = ev.length - 1; m >= 0; m--) if (ev[m].bend && ev[m].s >= s0 - 4 && ev[m].e <= s1 + 4) ev.splice(m, 1);
        ev.push({ s: s0, e: s1, t: w, bend: true });
      }
      if (this.sf) {   // a stage of tarmac and gravel: where the surface changes, 'onto gravel' / 'onto tarmac' / 'onto cobbles' (read with the bend it falls in)
        const W = ['tarmac', 0, 0, 0, 'cobbles', 'gravel'];
        for (let i = 1; i < N; i++) {
          const a = this.sf[i - 1], b = this.sf[i]; if (a === b || !W[b]) continue;
          const s = i * ds, on = ev.find(e => e.bend && e.s - 12 <= s && s <= e.e + 8);
          if (on) on.t.push('onto', W[b]); else ev.push({ s: s - 8, e: s + 4, t: ['onto', W[b]] });
        }
      }
      const from = this.open ? this.startS : 0, to = this.open ? this.finishS : this.len;
      const E = ev.filter(e => e.e > from + 10 && e.s < to).sort((a, b) => a.s - b.s), out = this._notes = [];   // (a bend across the start line too: the first call at the start)
      const dist = (m) => 'd' + clamp(Math.round(m / 50) * 50, 100, 500), jump = (x) => x.t.includes('jump') || x.t.includes('bigjump');
      const tight = (x) => !!x && x.bend && x.g > 0 && x.g <= 3;   // (a hairpin, a square junction, a one to three)
      for (let n = 0, prev = from; n < E.length;) {
        const first = E[n], t = first.t.slice(), call = [first]; let last = first; n++;
        for (let m = 1; n < E.length && m < 3; m++, n++) {
          const gap = E[n].s - last.e, onto = !E[n].bend && E[n].t[0] === 'onto' && gap < 30; if (gap >= 70) break;   // (a change of surface right after a note: read with it, 'square left onto cobbles')
          if (onto) t.push(...E[n].t); else t.push(gap < 30 ? 'into' : 'and', ...E[n].t); call.push(E[n]); last = E[n];
        }
        const next = E[n], gap = next ? next.s - last.e : Infinity, fin = this.open ? this.finishS - last.e : Infinity;
        if (next && gap >= 70 && gap <= 520) t.push(dist(gap));
        else if (!next && fin > 60 && fin <= 520) t.push(dist(fin), 'fin');
        // caution: a big jump; a jump into a three or tighter (on that bend, or the next bend after it: a change of surface between does not
        // count); a bend that closes; a bend right behind a crest or a jump (its top before the bend, its far end less than 30 m before it,
        // a note of its own or read with the bend before or with this one: 'over crest'); a one-two after 250 m of straight
        const hm = call.flatMap(x => x.hm || []);
        if (call.some((x, j) => x.t.includes('bigjump') || (jump(x) && (tight(x) || tight(call.slice(j + 1).find(y => y.bend)))) || x.warn ||
          (x.bend && hm.some(h => h.c < x.s && x.s - h.e < 30))) || (tight(first) && first.g <= 2 && first.s - prev >= 250)) t.unshift('caution');
        out.push({ s: Math.max(first.s, from), e: last.e, text: codrvSay(t), toks: t });
        prev = last.e;
      }
      return out;
    }

    // pit lane (def.pit = [centre offset to the right, from, to, player's box, entry length (default 60 m)] in metres from the start line; a
    // negative offset: the lane on the left, sd -1, and every offset returned is measured to that side): a lane beside the straight, tapering in
    // from the circuit edge at both ends. Returns null outside it. gap: the lane touches the circuit (no pit wall) - where you drive in and out.
    // inner: the player's limit on the pit-wall side: the rail, but where the teams' stands sit on the grass strip behind it (pitStands [d0, d1],
    // set by the world builder from its pit boxes) the lane's edge kerb, eased in and out over 25 m
    pitAt(s) {
      const P = this.def && this.def.pit; if (!P) return null;
      const L = this.len; let d = s - this.startS; d = ((d % L) + L) % L; if (d > L / 2) d -= L;
      if (d < P[1] || d > P[2]) return null;
      const f = (((s % L) + L) % L) / this.ds, i = Math.floor(f) % this.N, j = (i + 1) % this.N, sd = P[0] < 0 ? -1 : 1, B = sd > 0 ? this.br : this.bl, br = lerp(B[i], B[j], f - Math.floor(f));
      const full = Math.max(P[0] * sd, br + 5), t = Math.min(sstep(P[1], P[1] + (P[4] || 60), d), sstep(P[2], P[2] - 30, d)), o = lerp(this.w + 3.6, full, t);   // a long, gentle way in
      const S = this.pitStands, e = S ? Math.min(sstep(S[0] - 26, S[0] - 1, d), sstep(S[1] + 26, S[1] + 1, d)) : 0, wall = br + 0.25, lin = o - 3.5;
      return { d, o, t, br, sd, gap: o - 3.5 < br + 0.8, wall, lin, lout: o + 3.5, inner: wall + 0.12 + Math.max(0, lin - 0.3 - wall - 0.12) * e };
    }
    // the pit lane's junctions with the circuit: before the way in (def.pit[1]) a deceleration lane beside the circuit, after the way out
    // (def.pit[2]) an acceleration lane, 7 m wide like the pit lane (its centre where pitAt starts and ends, w + 3.6), each widening out of
    // the circuit's edge over its first (last) PIT_LANE.taper m; between the circuit and the pit lane up to the pit wall's nose (pitAt gap) the
    // hatched gore. All asphalt (surface: _pave). Their lengths: def.pitLanes [in, out] (m, default PIT_LANE.len), each cut short so that it
    // never reaches into a bend (R < 120 m or a kerb, 4 m clear of it: the way in right after a corner, Bathurst); where less than 12 m is
    // left, only the taper of PIT_LANE.min m (the lane's end not cut off square beside the circuit: the cars coming out cross no grass).
    // -> { a, b: where the lanes start and end, li, lo: their lengths, ta, tb: their tapers, ga, gb: the gap's ends (m from the start
    // line) } (null: no pit lane)
    pitJ() {
      if (this._pj !== undefined) return this._pj;
      const P = this.def.pit; if (!P || this.open || this.def.test) return (this._pj = null);   // (the test tracks, def.test: their pit lanes as they were)
      const S0 = this.startS, bend = (d) => { const i = this.idx(S0 + d); return Math.abs(this.k[i]) > 1 / 120 || !!this.curb[i]; };
      const room = (from, dir, want) => { let e = 0; while (e < want + 4 && !bend(from + dir * e)) e++; e -= 4; return Math.max(PIT_LANE.min, e < 12 ? 0 : Math.min(want, e)); };
      const W = this.def.pitLanes || [PIT_LANE.len, PIT_LANE.len], li = room(P[1], -1, W[0]), lo = room(P[2], 1, W[1]), tap = (l) => Math.min(l, PIT_LANE.taper, Math.max(PIT_LANE.min, l * 0.6));
      let ga = P[1]; while (ga < P[2] && this.pitAt(S0 + ga).gap) ga += 0.5;
      let gb = P[2]; while (gb > P[1] && this.pitAt(S0 + gb).gap) gb -= 0.5;
      return (this._pj = { a: P[1] - li, b: P[2] + lo, li, lo, ta: tap(li), tb: tap(lo), ga, gb });
    }
    // the deceleration or acceleration lane at s (pitJ): its width there, 0..1 of the 7 m (its outer edge w + 0.1 + 7 u); -1 outside them
    pitLead(s) {
      const J = this._pj !== undefined ? this._pj : this.pitJ(); if (!J) return -1;
      const L = this.len, P = this.def.pit; let d = s - this.startS; d = ((d % L) + L) % L; if (d > L / 2) d -= L;
      if (d >= J.a && d < P[1]) return sstep(J.a, J.a + J.ta, d);
      if (d > P[2] && d <= J.b) return sstep(J.b, J.b - J.tb, d);
      return -1;
    }
    // where the pit road is paved, per sample on the pit lane's side (measured to that side): [lo, hi, ap] at 3 i .. 3 i + 2 (0, 0, 0:
    // nowhere). Asphalt from lo to hi: the deceleration and acceleration lanes and the gore from the circuit's edge out, the pit lane itself
    // from its inner edge to its outer one; past it to ap, where it runs full width, the concrete apron in front of the garages (def.pitApron:
    // paving). Built once: surface() reads it for every wheel
    _pave() {
      const N = this.N, V = this._pv = new Float32Array(3 * N), J = this.pitJ(); if (!J) return V;
      const L = this.len, A = this.def.pitApron || 9;
      for (let i = 0; i < N; i++) {
        const s = i * this.ds; let d = s - this.startS; d = ((d % L) + L) % L; if (d > L / 2) d -= L; if (d < J.a - 2 || d > J.b + 2) continue;
        const u = this.pitLead(s), p = u < 0 ? this.pitAt(s) : null, k = 3 * i;
        if (u >= 0) V[k + 1] = V[k + 2] = this.w + 0.1 + 7 * u;
        else if (p && (d < J.ga + this.ds || d > J.gb - this.ds)) V[k + 1] = V[k + 2] = p.lout;   // (the gore to the sample past the nose: no grass between the samples there)
        else if (p) { V[k] = p.lin; V[k + 1] = p.lout; V[k + 2] = p.lout + (p.t >= 0.999 ? A : 0); }
      }
      return V;
    }
    // the 13 crews' boxes as the world builds them (def.pitRow: every 10 m from its first, where the lane runs full width; a crew in each of the
    // first 13): their centres, metres from the start line. The player's is def.pit[3], the AI cars' the others (Race._aiBox)
    crewBoxes() {
      if (this._cb) return this._cb; const P = this.def.pit, R = this.def.pitRow || (P ? [P[1] + 60, P[2] - 40] : null), out = [];
      if (R) for (let q = R[0]; q <= R[1] && out.length < 13; q += 10) { const p = this.pitAt(this.startS + q); if (p && p.t >= 0.999) out.push(q + 5); }
      return (this._cb = out);
    }
    // a car's box on the apron in front of its garage (BAY): x = metres past the box at boxD (metres from the start line) at s
    boxX(s, boxD) { const L = this.len; let x = s - this.startS - boxD; x = ((x % L) + L) % L; return x > L / 2 ? x - L : x; }
    // the lateral target beyond the lane's centre x m past the box (W: the box's centre beyond the lane's centre). In: an S onto the apron
    // from the lane's centre BAY.inL m before the box, level with the box from BAY.fl m before it and on past it (the autopilot aims along
    // it: the car stops on it parked straight, parallel to the lane, in front of its garage); out (done, or run past the box): back to the
    // lane's centre over BAY.outL m
    bayOff(x, W, done) {
      if (!done && x <= 6) return W * sstep(-BAY.inL, -BAY.fl, x);
      return x < 0 ? W : W * (1 - sstep(0, BAY.outL, x));
    }
    // the box's depth on this track (def.pitApron: the apron from the lane's outer edge to the garages' front, default 9 m): o, the car's centre
    // past the lane's edge (BAY.o, less where the apron is shallow: the car stops at its edge, Montréal); room, the wall
    bayDim() { if (!this._bay) { const A = this.def.pitApron || 9; this._bay = { o: clamp(A - 2.5, 0.8, BAY.o), room: A - 0.6 }; } return this._bay; }
    // how far past the lane's outer edge a car may go at s near its box (Core's wall there: the garages' front less 0.6 m); 0 elsewhere
    bayRoom(s, boxD) { const x = this.boxX(s, boxD); return x > -BAY.inL - 12 && x < BAY.outL + 12 ? this.bayDim().room : 0; }
    // where the car stops in the box at boxD: s, its lateral offset o, its yaw a from the lane's direction (0: parked straight, parallel to it)
    bayPose(boxD) { const s = this.startS + boxD, p = this.pitAt(s); if (!p) return null; const o = this.bayDim().o; return { s, o: p.lout + o, a: 0 }; }

    // the drawn ground at (x, z) where def.floor has it (Track.floor): out.h its height, out.gx / out.gz its slope (dh/dx, dh/dz); false where
    // the floor has no cell (the car falls free there). The same two triangles per cell as the world's tiles (js/world-killar.js unGround)
    floorAt(x, z, out) {
      const F = this.floor, M = F.M, c = F.c, gx = (x - F.x0) / c, gz = (z - F.z0) / c, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * 65536 + i;
      if (u + v <= 1) {
        const a = M.get(k), b = M.get(k + 1), d = M.get(k + 65536); if (a === undefined || b === undefined || d === undefined) return false;
        out.h = a + u * (b - a) + v * (d - a); out.gx = (b - a) / c; out.gz = (d - a) / c; return true;
      }
      const a = M.get(k + 65537), b = M.get(k + 65536), d = M.get(k + 1); if (a === undefined || b === undefined || d === undefined) return false;
      out.h = a + (1 - u) * (b - a) + (1 - v) * (d - a); out.gx = (a - b) / c; out.gz = (a - d) / c; return true;
    }

    // nearest point search around hint index; returns object (reused)
    queryLook(x, z, hint, out) { this._look = 1; try { return this.query(x, z, hint, out); } finally { this._look = 0; } }   // (as query, with the side roads of def.sideLook: their surfaces as the builders draw them)
    query(x, z, hint, out) {
      const N = this.N, px = this.px, pz = this.pz;
      out = out || {};
      let bi = -1, bd = 1e18;
      const open = this.open;
      if (hint >= 10 && hint < N - 10) {   // (away from the ends of the lap: the 21 samples round the hint with no wrap to work out, the same samples in the same order as below; a very big field asks hundreds of times a frame)
        for (let i = hint - 10, e = hint + 10; i <= e; i++) {
          const dx = x - px[i], dz = z - pz[i]; const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; bi = i; }
        }
      } else if (hint >= 0) {
        for (let o = -10; o <= 10; o++) {
          const i = open ? hint + o : (hint + o + N) % N;
          if (open && (i < 0 || i >= N)) continue;
          const dx = x - px[i], dz = z - pz[i]; const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; bi = i; }
        }
      }
      const pk = out.k, pj = out.kj; out.k = -1; out.deep = false;   // (a side road: out.k its index, -1 none; pk / pj: this result's last one, a hint)
      const zq = this.def.barrier && this.inZone(x, z);   // (def.barrier: in a roundabout's zone the ring's own ground, never a side road's: its legs are closed at the zone's edge)
      const sq = this.stubs && (!this.def.sideLook || this._look);   // (def.sideLook: the side roads only for the look, the world's builders' queryLook; the cars never in one)
      if (sq && hint >= 0 && bd > 400 && !zq && this._stubQ(x, z, hint, out, false, pk, pj)) return out;   // deep in a side road (the hint its junction): the road not searched
      if (bi < 0 || bd > 60 * 60) {
        for (let i = 0; i < N; i++) { const dx = x - px[i], dz = z - pz[i]; const d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } }
      }
      this._qMain(x, z, bi, out);
      if (sq && Math.abs(out.d) > this.wAt(out.a) - 1 && !zq) this._stubQ(x, z, out.a, out, true, pk, pj);   // off the asphalt: perhaps in a side road
      return out;
    }
    // is (x, z) inside a roundabout's zone (its free ground round the island, out to zr)
    inZone(x, z) { for (const R of this.rings || []) { const dx = x - R.x, dz = z - R.z; if (R.zr > 0 && dx * dx + dz * dz < R.zr * R.zr) return true; } return false; }
    // Track.query without the side roads: the road's own projection from the nearest of the 21 samples round hint (the whole road when that is
    // over 60 m away), as wallFree sees it. def.barrier: no car gets into a side road (the barrier runs across every mouth), and a point deep in
    // one is pinned at its junction (Track.query: its d there is not the barrier's): wallCollide asks this instead
    queryRoute(x, z, hint, out) {
      const N = this.N, px = this.px, pz = this.pz, open = this.open; let bi = -1, bd = 1e18;
      if (hint >= 0) for (let o = -10; o <= 10; o++) { const i = open ? hint + o : (hint + o + N) % N; if (open && (i < 0 || i >= N)) continue; const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
      if (bi < 0 || bd > 3600) for (let i = 0; i < N; i++) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
      out.k = -1; out.deep = false; return this._qMain(x, z, bi, out);
    }
    // the projection onto the road's centre line from its sample bi (Track.query without the side roads)
    _qMain(x, z, bi, out) {
      const N = this.N, px = this.px, pz = this.pz, open = this.open;
      // refine with neighbouring segment projection
      let i = bi;
      const tx = this.tx, tz = this.tz;
      let along = (x - px[i]) * tx[i] + (z - pz[i]) * tz[i];
      let j = i, t;
      if (along < 0) { j = open ? i - 1 : (i - 1 + N) % N; }
      if (open) j = clamp(j, 0, N - 2);   // open road: the end segments are 0-1 and N-2 - N-1 (no closing segment)
      const a = j, b = (j + 1) % N;
      const sx = px[b] - px[a], sz = pz[b] - pz[a], sl2 = sx * sx + sz * sz;
      const tu = ((x - px[a]) * sx + (z - pz[a]) * sz) / sl2;
      t = clamp(tu, 0, 1);
      // open road: how far the point lies beyond an end of the road along it (negative before sample 0, positive past sample N-1)
      if (open) out.over = a === 0 && tu < 0 ? tu * Math.sqrt(sl2) : b === N - 1 && tu > 1 ? (tu - 1) * Math.sqrt(sl2) : 0;
      const cx = px[a] + sx * t, cz = pz[a] + sz * t;
      const nxa = lerp(this.nx[a], this.nx[b], t), nza = lerp(this.nz[a], this.nz[b], t);
      out.i = bi; out.a = a; out.t = t; out.x = x; out.z = z;
      out.s = (a + t) * this.ds;
      out.d = (x - cx) * nxa + (z - cz) * nza;
      out.nx = nxa; out.nz = nza;
      out.tx = lerp(tx[a], tx[b], t); out.tz = lerp(tz[a], tz[b], t);
      out.bl = lerp(this.bl[a], this.bl[b], t); out.br = lerp(this.br[a], this.br[b], t);
      return out;
    }

    // surface at a query result: 0 asphalt, 1 curb, 2 grass, 3 gravel (def.runoffTarmac: the wide run-off areas are asphalt, 4 as paving;
    // def.gravelStrips: gravel just past the kerb), 5 makadam; 6 a puddle on it (in the rain, inRain: def.rain's puddles); 7 cobbles
    // (def.setts), 8 cobbles in the rain; 9 a roundabout's island of dense tall grass (def.rings isl 'tall': grass, slower; Car.ws and so the rest of the
    // game, the sound, the marks, the dirt, the commentary, the network, see it as grass, 2); a road of several kinds (_buildSections): the width, the road's
    // surface and the verge's at the query's sample. A side road (q.k >= 0, past the road's own asphalt): asphalt, or makadam on a forest road, the gravel of the verge past its edge
    surface(q) {
      if (this._tall) for (const R of this._tall) { const dx = q.x - R.x, dz = q.z - R.z; if (dx * dx + dz * dz < R.ie * R.ie) return 9; }
      const wa = this.wa, d = q.d, ad = Math.abs(d), w = wa ? lerp(wa[q.a], wa[this.open ? Math.min(this.N - 1, q.a + 1) : (q.a + 1) % this.N], q.t) : this.w;
      if (this.free && ad > w + 0.3) return 5;   // (NEW VERSION · TEST 1: off the road the new map's packed gravel and sand, driven as makadam, not a run-off's gravel trap; its paved ways: track.surf2, Car.stepCS)
      if (ad <= w || (this.walk && ad <= w + (this._roDef ? lerp(this.walk[d > 0 ? 1 : 0][q.a], this.walk[d > 0 ? 1 : 0][Math.min(this.N - 1, q.a + 1)], q.t) : this.walk[d > 0 ? 1 : 0][q.a]))) {   // (a sidewalk: part of the road; def.roSurf: its width lerped as the run-off's rows draw its edge)
        if (this.settAt && this.settAt[q.a]) return this.inRain ? 8 : 7;
        if (this.sf) { const sf = this.sf[q.a]; if (sf !== 5) return sf; }
        else if (this.def.roadSurface !== 'makadam' || (this.pavedAt && this.pavedAt[q.a])) return 0;
        const p = this.inRain && this.pudAt ? this.pudAt[q.a] : -1;
        if (p >= 0) { const u = this.puddles[p], a = (q.s - u[0]) / u[2], b = (d - u[1]) / u[3]; if (a * a + b * b < 1) return 6; }
        return 5;
      }
      if (this.def.barrier && !q.deep) {   // (def.barrier: out to the barrier a race circuit's run-off, its real surfaces (def.roSurf: roClass; light paving drives as asphalt, gravel and bare earth as makadam); without them asphalt, beside a gravel road gravel)
        if (this.roM) return RO_SF[this.roClass(q)]; return this.sf && this.sf[q.a] === 5 ? 5 : 0; }
      if (q.k >= 0) { const S = this.stubs[q.k]; return Math.abs(q.u) <= this.stubHw(S, q.st, q.u) ? (S.grav ? 5 : 0) : 3; }
      if (this.def.pit && !this.open) {   // the pit road (the lane, the deceleration and acceleration lanes, the gore): asphalt; the apron: paving (_pave)
        const V = this._pv || this._pave(), a = 3 * q.a, b = 3 * ((q.a + 1) % this.N), t = q.t, dl = this.def.pit[0] < 0 ? -d : d;
        if (dl > 0 && dl >= V[a] + (V[b] - V[a]) * t) { if (dl <= V[a + 1] + (V[b + 1] - V[a + 1]) * t) return 0; if (dl <= V[a + 2] + (V[b + 2] - V[a + 2]) * t) return 4; }
      }
      const i = q.a;
      if (this.curb[i] && ad <= w + this.curbW) return 1;
      if (this.gstrip) { const g = this.gstrip[d > 0 ? 1 : 0][i]; if (g > 0 && ad <= w + this.curbW + g) return 3; }
      const grav = d > 0 ? this.gravR[i] : this.gravL[i];
      if (this.vg && !grav) return this.vg[d > 0 ? 1 : 0][i];
      return grav ? (this.def.runoffTarmac ? 4 : 3) : this.def.offSurface === 'paving' ? 4 : this.def.offSurface === 'gravel' ? 3 : 2;
    }
  }

  /* ---------------------------------------------------------------------
     CAR MODELS
     --------------------------------------------------------------------- */
  const MODELS = [
    { id: 'kaze', name: 'KAZE RS', drive: 'FR', desc: 'Zadnji pogon, rojen za drift',
      mass: 1240, a: 1.20, b: 1.30, hcg: 0.46, kI: 1.22, kw: 262, redline: 7800, idle: 950,
      gears: [3.20, 2.08, 1.50, 1.17, 0.95, 0.80], final: 4.1, rw: 0.31,
      gripF: 1.0, gripR: 1.075, cDrag: 0.42, down: 0.20, brake: 11.5, steerMax: 0.62,
      driftLoss: 0.3, len: 4.35, wid: 1.78, body: 'coupe', stats: { power: 7, grip: 6, weight: 6, drift: 9 } },
    { id: 'vortex', name: 'VORTEX 4WD', drive: 'AWD', desc: 'Štirikolesni pogon, stabilen in hiter',
      mass: 1400, a: 1.25, b: 1.35, hcg: 0.48, kI: 1.25, kw: 297, redline: 7300, idle: 900,
      gears: [3.35, 2.10, 1.52, 1.18, 0.96, 0.81], final: 4.0, rw: 0.32,
      gripF: 1.02, gripR: 1.10, cDrag: 0.44, down: 0.24, brake: 11.8, steerMax: 0.6,
      driftLoss: 0.34, len: 4.55, wid: 1.80, body: 'sedan', stats: { power: 8, grip: 9, weight: 4, drift: 5 } },
    { id: 'pico', name: 'PICO TURBO', drive: 'FF', desc: 'Lahek hatchback s prednjim pogonom',
      mass: 1040, a: 1.02, b: 1.40, hcg: 0.47, kI: 1.12, kw: 214, redline: 8200, idle: 1000,
      gears: [3.45, 2.20, 1.58, 1.22, 0.99, 0.84], final: 4.3, rw: 0.30,
      gripF: 1.04, gripR: 1.12, cDrag: 0.40, down: 0.16, brake: 12.0, steerMax: 0.64,
      driftLoss: 0.38, len: 3.95, wid: 1.70, body: 'hatch', stats: { power: 5, grip: 8, weight: 9, drift: 4 } },
    { id: 'strega', name: 'STREGA MR', drive: 'MR', desc: 'Motor na sredini, živahen in oster',
      mass: 1180, a: 1.34, b: 1.12, hcg: 0.44, kI: 1.12, kw: 283, redline: 8300, idle: 1000,
      gears: [3.10, 2.05, 1.50, 1.18, 0.97, 0.82], final: 4.1, rw: 0.31,
      gripF: 1.0, gripR: 1.07, cDrag: 0.38, down: 0.26, brake: 12.2, steerMax: 0.6,
      driftLoss: 0.27, len: 4.2, wid: 1.82, body: 'wedge', stats: { power: 8, grip: 7, weight: 7, drift: 7 } },
  ];
  // the player's rally car (from the user's reference image): 80s 4WD rally hatchback, number 7
  MODELS.push({ id: 'rally', name: 'BURJA R7', drive: 'AWD', driftDR: 1, desc: 'Relijski dirkač, pogon na vsa kolesa',
    mass: 1150, a: 1.15, b: 1.25, hcg: 0.47, kI: 1.12, kw: 290, redline: 8000, idle: 1000,
    gears: [3.1, 2.05, 1.5, 1.17, 0.95, 0.8], final: 4.2, rw: 0.31,
    gripF: 1.03, gripR: 1.1, cDrag: 0.44, down: 0.22, brake: 12.2, steerMax: 0.64,
    driftLoss: 0.3, len: 3.95, wid: 1.80, body: 'rally', num: 7, stats: { power: 9, grip: 8, weight: 8, drift: 9 } });
  // the retired model at index 5 (retired: in no menu, garage, picker or AI field; kept in its place, its physics as they were, so old
  // saves, records and ghosts still find it and still drive). heir: the vehicle that took its place, the LEV S (js/cars/levs.js): a
  // stored id or index of this one loads as that one, a career that owned it owns that one, its records and ghosts are that one's, the
  // renderer draws it as that one (heirOf). Its ARC / CSP / career entries stay under its id (never shown)
  MODELS.push({ id: 'p206', name: 'LEV S', drive: 'FF', desc: 'Upokojen model: nadomešča ga LEV S',
    mass: 1080, a: 1.15, b: 1.32, hcg: 0.47, kI: 1.12, kw: 250, redline: 7600, idle: 950,
    gears: [3.40, 2.15, 1.55, 1.20, 0.98, 0.83], final: 4.2, rw: 0.32,
    gripF: 1.05, gripR: 1.12, cDrag: 0.40, down: 0.22, brake: 12.0, steerMax: 0.64,
    driftLoss: 0.36, len: 3.85, wid: 1.74, body: 'hatch', retired: true, heir: 'levs', stats: { power: 7, grip: 8, weight: 8, drift: 5 } });
  // open-wheel formula car (every track): light, 1000 KM, high revs. Its wings press it onto the road harder the faster it goes (aero:
  // the downforce of the aero upgrade, on top of it); carbon brakes (brakeK) and more traction (tracK) than the road cars; slicks: little
  // grip on grass, gravel and makadam (loose). A wing knocked off costs downforce until the pit repair (applyDamage). engHz: its engine
  // note is that much higher (Sfx). spinK: only that share of the drive beyond the tyres' grip spins them (its 1000 KM would light them
  // up to 180 km/h: smoke and black lines down every straight). oneMake: a race with it is a formula race, every rival drives one too
  // (Race); aiGap / aiPass / aiEdge: the AI in it follows further back, passes wider and keeps further from the road's edge (a longer,
  // wider, much faster car).
  MODELS.push({ id: 'formula', name: 'FORMULA ORKAN', drive: 'MR', desc: 'Dirkalnik formule z odprtimi kolesi in krili',
    mass: 798, a: 1.8, b: 1.7, hcg: 0.3, kI: 1.3, kw: 735, redline: 12000, idle: 4200,
    gears: [4.3, 3.55, 2.95, 2.48, 2.1, 1.78, 1.5, 1.25], final: 4.2, rw: 0.36,
    gripF: 1.22, gripR: 1.28, cDrag: 0.95, down: 1.2, brake: 16, steerMax: 0.46,
    driftLoss: 0.2, len: 5.2, wid: 1.96, body: 'formula', aero: 0.00014, brakeK: 1.3, tracK: 1.4, loose: 0.7, engHz: 1.6, spinK: 0.08, oneMake: true, aiGap: 5, aiPass: 3.8, aiEdge: 1.6,
    stats: { power: 10, grip: 10, weight: 10, drift: 2 } });
  // Le Mans prototype (closed cockpit, every track): long, low and wide, a big rear wing. Like the formula it races its own class (oneMake:
  // every rival in one too) on wings (aero), carbon brakes and slicks, with less downforce but far less drag: quicker down the straights,
  // slower through the fast bends. Its front splitter and rear wing are the parts that take the downforce with them when knocked off
  MODELS.push({ id: 'lm', name: 'TAIFUN LM', drive: 'MR', desc: 'Prototip za vzdržljivostne dirke z zaprto kabino',
    mass: 960, a: 1.55, b: 1.45, hcg: 0.34, kI: 1.3, kw: 560, redline: 9500, idle: 2200,
    gears: [3.3, 2.5, 2.0, 1.66, 1.42, 1.24, 1.1], final: 3.9, rw: 0.36,
    gripF: 1.18, gripR: 1.24, cDrag: 0.52, down: 1.0, brake: 15, steerMax: 0.5,
    driftLoss: 0.22, len: 4.95, wid: 2.0, body: 'lm', aero: 0.00012, brakeK: 1.22, tracK: 1.3, loose: 0.66, engHz: 1.3, spinK: 0.12, oneMake: true, aiGap: 5, aiPass: 3.9, aiEdge: 1.6,
    stats: { power: 10, grip: 10, weight: 9, drift: 3 } });
  // 1970 fastback muscle car: a big V8 (engHz lower, snd 'v8': the burble), heavy and long, the least grip of the road cars. spinK > 1:
  // its wheelspin shows (and swings the tail: the power rotation) to a higher speed than the others': the drift car of the lot
  MODELS.push({ id: 'muscle', name: 'VIHAR V8', drive: 'FR', desc: 'Ameriški muscle car z velikim V8',
    mass: 1540, a: 1.30, b: 1.33, hcg: 0.52, kI: 1.3, kw: 380, redline: 6400, idle: 750,
    gears: [2.78, 1.93, 1.36, 1.0, 0.84], final: 3.7, rw: 0.34,
    gripF: 0.96, gripR: 1.02, cDrag: 0.41, down: 0.12, brake: 10.8, steerMax: 0.6,
    driftLoss: 0.34, len: 4.72, wid: 1.88, body: 'muscle', engHz: 0.78, snd: 'v8', spinK: 1.35, chrome: true,
    stats: { power: 9, grip: 5, weight: 3, drift: 10 } });
  // electric hypercar: a motor at every wheel (AWD), one gear, a heavy battery down in the floor. Instant torque with traction control:
  // the best launch of the road cars (tracK) and hardly any wheelspin (spinK); ev: no engine note but the motors' whine (Sfx), no revving
  // on the grid, D on the gear display
  MODELS.push({ id: 'ev', name: 'STRELA EV', drive: 'AWD', desc: 'Električni hiperšportnik s štirimi motorji',
    mass: 1720, a: 1.42, b: 1.38, hcg: 0.4, kI: 1.28, kw: 440, redline: 16000, idle: 0,
    gears: [1.0], final: 7.4, rw: 0.35,
    gripF: 1.06, gripR: 1.12, cDrag: 0.36, down: 0.3, brake: 12.6, steerMax: 0.6,
    driftLoss: 0.3, len: 4.62, wid: 2.0, body: 'ev', ev: true, tracK: 1.14, spinK: 0.35, loose: 0.92,
    stats: { power: 10, grip: 9, weight: 3, drift: 4 } });
  // off-road trophy truck: long-travel suspension and big knobbly tyres, four-wheel drive. Slow on tarmac (little grip, a brick in the wind),
  // at home off it: more grip on makadam, grass and gravel than the road cars have there (loose > 1), the loose ground holds it back far less
  // (looseDrag), and it lands jumps softly (landV: damage only from a harder landing, landK: less speed lost). sway: its body rolls more
  MODELS.push({ id: 'truck', name: 'SAMUM 4x4', drive: 'AWD', desc: 'Terenski dirkalni tovornjak za makadam in puščavo',
    mass: 1850, a: 1.6, b: 1.5, hcg: 0.72, kI: 1.3, kw: 420, redline: 6200, idle: 800,
    gears: [3.1, 2.1, 1.55, 1.22, 1.0, 0.86], final: 5.6, rw: 0.46,
    gripF: 0.94, gripR: 1.0, cDrag: 0.62, down: 0.1, brake: 10.5, steerMax: 0.62,
    driftLoss: 0.36, len: 5.2, wid: 2.15, body: 'truck', loose: 1.25, looseDrag: 0.35, landV: 17, landK: 0.4, engHz: 0.72, snd: 'v8', sway: 1.8,
    stats: { power: 8, grip: 4, weight: 1, drift: 8 } });
  const tqShape = (u) => Math.max(0.3, 1 - 0.85 * (u - 0.7) * (u - 0.7)); // flat, strong mid-range (SWGP2 pulls hard to ~130 km/h)
  for (const M of MODELS) {
    const wr = M.redline * TAU / 60;
    M.Tmax = M.kw * 1000 / (wr * tqShape(1.0));
  }
  // vehicle categories (CATS, in display order: car screen, garage, championship, online; within one: career price, then id). The 11
  // vehicles above get theirs here; every registered vehicle (js/cars/<id>.js, see registerVehicles) names its own
  const CATS = [
    { id: 'mali', name: 'Mali avti' }, { id: 'sportni', name: 'Športni' }, { id: 'super', name: 'Superšportni' }, { id: 'klasika', name: 'Klasika' },
    { id: 'reli', name: 'Reli' }, { id: 'teren', name: 'Terenski' }, { id: 'dirkalni', name: 'Dirkalni' }, { id: 'tovornjaki', name: 'Tovornjaki' },
    { id: 'elektricni', name: 'Električni' }, { id: 'posebni', name: 'Posebni' },
  ];
  { const C0 = { pico: 'mali', p206: 'mali', kaze: 'sportni', vortex: 'sportni', strega: 'super', rally: 'reli', formula: 'dirkalni', lm: 'dirkalni', muscle: 'klasika', ev: 'elektricni', truck: 'teren' };
    for (const M of MODELS) M.cat = C0[M.id]; }   // (not a Car field: the golden digests never see a model's own keys)
  // the model that stands for M wherever a stored id or index names it (the game's saves, records, ghosts, an online friend's car; the
  // renderer's look): a retired model's heir (model.heir: a vehicle's id; followed while that one is retired too), else M itself
  function heirOf(M) {
    for (let n = 0; M && M.retired && M.heir && n < 8; n++) { const H = MODELS.find(m => m.id === M.heir); if (!H || H === M) break; M = H; }
    return M;
  }
  // the engine sound presets a vehicle may name (def.snd.kind; Sfx implements every one): straight 2-6, flat 4 / 6, rotary, V8 (cross-plane),
  // v8fp flat-plane, v8hi 1960s high-revving, v8s supercharged methanol (blower whine), V10, V12, i8s 1930s supercharged straight-8, diesel,
  // kart2t two-stroke kart, hybrid (V8 + motor whine), ev (motors only)
  const SND_KINDS = ['i2', 'i3', 'i4', 'i5', 'i6', 'flat4', 'flat6', 'rotary', 'v8', 'v8fp', 'v8hi', 'v8s', 'v10', 'v12', 'i8s', 'diesel', 'kart2t', 'hybrid', 'ev'];

  // assist presets
  const ASSISTS = [
    { cs: 0.35, spin: 1.1, tc: 1.6, yawD: 0.0, tcSlip: 0, tcGain: 0, bmax: 1.5, align: 3.2, bmul: 1.25, K: 4.5 },        // nizka
    { cs: 0.6, spin: 0.66, tc: 0.97, yawD: 0.25, tcSlip: 0.13, tcGain: 3.2, bmax: 1.3, align: 4.8, bmul: 1.0, K: 6 },  // srednja
    { cs: 0.8, spin: 0.55, tc: 0.86, yawD: 0.5, tcSlip: 0.09, tcGain: 4.5, bmax: 1.05, align: 6.0, bmul: 0.8, K: 7.5 },   // visoka
  ];

  // failures (Race opts.faults, Car.flt): the brakes fade from BRK_FADE[0] to BRK_FADE[1] °C (then at FADE_K of their force), the engine
  // gives up to 30 % less power from ENG_HOT[0] to ENG_HOT[1] °C, a cut tyre goes down in PUNC_T s (then with PUNC_TR of its grip and a
  // flat one's drag, FLAT)
  const BRK_FADE = [550, 750], FADE_K = 0.55, ENG_HOT = [112, 130], PUNC_T = 10, PUNC_TR = 0.8;
  const FLAT = { tr: 0.6, c0: 2.6, c1: 0.03 };   // a flat tyre (Car.flat, bit k: wheel k; the police's spike strips): its share of the grip, the drag of the rim on the road
  // a wheel knocked off (a kit vehicle, Car.wreck.wl bit k): like a flat tyre, a little worse (the hub on the road), through the same
  // per-wheel share and drag; any two gone still leave every vehicle >= 40 km/h on flat asphalt (fleet.test), so it limps to the pits
  const LOSTW = { tr: 0.55, c0: 2.0, c1: 0.03 };
  const LOOSE = [0, 0, 1, 1, 0, 1, 0, 0, 0, 1];     // grass, gravel, makadam, the tall grass: where a car on slicks (model.loose) has only that share of its grip
  // rain: the grip left on a wet track (x every surface's grip: cornering and traction) and what is left of the brakes, WET_BRK (x every
  // surface's brakes in the dry: the brakes follow the grip, as on a real wet road). Less grip also means bigger, lazier slides (as on the
  // loose surfaces). Winter (Race.cold): tarmac x COLD.road, a gravel road packed with snow x COLD.snow, the grip and the brakes alike.
  // The shares are the user's choice (docs/dez-sneg.md), each against the same surface in the dry; the dry road itself is not touched:
  // a car's weather (Car.wx = { k, b, w, r, rb }: the weather's share of its grip c.wet, of its brakes, the water under it, the rain's own share
  // of the two) is exactly 1, 1, 0, 1, 1 there. Snow on snow: a road packed with snow is no slipperier when more falls on it (the rain's water
  // in winter): its share stays COLD.snow (a makadam road in winter: Race.cold.rk 0, the rain's water does not count for the grip; the gravel
  // of a mixed stage: its wheels without the rain's share, snowK / wx.r), or a rear-driven car no longer climbs a snowy road; on winter's
  // tarmac the two multiply (0.7 x 0.65: the tarmac under falling snow about as a road packed with it)
  // Ice (def.ice: a track on ice, Envalira): x COLD.ice in every season and weather, its share of dry tarmac within the 11-23 % of
  // docs/dez-sneg.md (winter tyres on groomed ice, the upper part); the rain does not count for it (rk 0, as snow on snow)
  const WET = 0.65, WET_BRK = 0.7, COLD = { road: 0.7, snow: 0.45, ice: 0.2 };
  // tyres (Race opts tyres): slicks and rain tyres, their grip on a road with water w (0 dry .. 1 wet): slicks lose half of theirs in the wet,
  // rain tyres have less on a dry road (and wear fast there); the right ones give the plain grip (1 dry, WET in the rain). Worn out: 10 % less.
  // TYRE_BRK: the same for the brakes (of the slicks' on a dry road; the rain tyres' 0.955 there is what the grip's 0.9 leaves them: Car.stepCS)
  const TYRE_GRIP = { dry: (w) => 1 - 0.5 * w, wet: (w) => 0.9 - (0.9 - WET) * w };
  const TYRE_BRK = { dry: (w) => 1 - 0.45 * w, wet: (w) => 0.955 - (0.955 - WET_BRK) * w };
  // the weather's share of a car's grip and of its brakes on a road with water w, winter's share g on top (Race.cold.gk); ty: its tyres' kind
  // (a race with tyres), else the plain rain. On a dry summer road exactly 1 and 1
  const wxGrip = (ty, w, g) => (ty ? TYRE_GRIP[ty](w) / TYRE_GRIP[ty](0) : 1 - (1 - WET) * w) * g;
  const wxBrk = (ty, w, g) => (ty ? TYRE_BRK[ty](w) / TYRE_BRK[ty](0) : 1 - (1 - WET_BRK) * w) * g;
  // (rk: the share of the water that counts for the grip, Race.cold.rk: 0 on a road packed with snow)
  const wxSet = (c, ty, w, g, rk) => { const X = c.wx || (c.wx = { k: 1, b: 1, w: 0, r: 1, rb: 1 }); X.r = wxGrip(ty, w * rk, 1); X.rb = wxBrk(ty, w * rk, 1); X.k = X.r * g; X.b = X.rb * g; X.w = w; };
  const tlWxB = (c, trk, sf) => (c.wx ? c.wx.b : 1) * (trk.snowK && (sf === 5 || sf === 6) ? trk.snowK / (c.wx ? c.wx.rb : 1) : 1);   // a trailer's brakes: what its car's weather leaves them (and the snow on a stage's gravel under it)
  const tyreFor = (w) => w > 0.3 ? 'wet' : 'dry';   // the tyres to fit for a road with this much water
  // compounds of the slicks (Race opts compounds): g x their grip, wr x their wear, loss: the grip lost when worn out (the medium is the
  // slick above; the soft quicker and short-lived, the hard slower and lasting); col: the band on a formula's sidewalls (the renderer)
  const TYRE_CMP = { S: { g: 1.035, wr: 2.2, loss: 0.22, col: 0xe03027 }, M: { g: 1, wr: 1, loss: 0.1, col: 0xf2c616 }, H: { g: 0.97, wr: 0.55, loss: 0.07, col: 0xeeeeee } };
  const cmpFor = (left) => left < 8000 ? 'S' : left < 16000 ? 'M' : 'H';   // the slicks for so much racing (m) still to do
  const cmpAI = (D, g) => D < 8000 ? (g % 4 === 3 ? 'M' : 'S') : D < 16000 ? 'SMMH'[g % 4] : (g % 3 ? 'M' : 'H');   // an AI car's at the start: by the race's length, a mix over the grid
  const tyreK = (ty) => ty.k === 'dry' && ty.c ? TYRE_CMP[ty.c] : null;   // (a slick's compound, if the race has them)
  // worn out (any set): past TYRE_CLIFF[0] of wear the grip falls off a cliff, by TYRE_CLIFF[2] of what the compound's own (linear) loss
  // leaves at TYRE_CLIFF[1]; driven on, a tyre bursts at the set's burst point (Car.ty.bp: a wear of 1 to 1 + TYRE_BURST, from a hash of
  // the car and the set's number, no random draw; Car.ty.bw: the wheel, its Car.flat bit set until the next stop). The wear stops at TYRE_WMAX
  const TYRE_CLIFF = [0.8, 1, 0.2], TYRE_BURST = 0.1, TYRE_WMAX = 1.2;
  const tyreCliff = (w) => 1 - TYRE_CLIFF[2] * sstep(TYRE_CLIFF[0], TYRE_CLIFF[1], w);   // (1 below the cliff: the grip exactly as without it)
  const tyreHash = (c, n) => { let h = Math.imul((c.id | 0) + 1, 0x9e3779b1) ^ Math.imul(n + 1, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; };
  const tyreSet = (c, n) => Object.assign(c.ty, { n, bp: 1 + TYRE_BURST * (tyreHash(c, n) % 1001) / 1000, bw: -1, w4: [0, 0, 0, 0] });   // (a fresh set, the n-th of the race)
  // each tyre's own wear (Car.ty.w4: front left, front right, rear left, rear right, as the wheels' k): the set's wear (ty.wear, the grip and
  // the plans by it as ever) shared out over the four by what each works: in a corner the outer ones (their load: Car.stepCS lw) up to TW4.side
  // more, the inner ones as much less; the fronts TW4.turn more while cornering (the scrub) and TW4.brk more under braking, the driven
  // wheels TW4.drv more pulling away (full throttle below ~70 km/h); the four always average ty.wear. A tyre bursts (worn past the set's
  // burst point, ty.bp) where the set is worn most: ty.bw the most worn of them
  const TW4 = { side: 0.6, turn: 0.15, brk: 0.35, drv: 0.3 };
  function tyreW4(c, dw) {
    const W4 = c.ty.w4 || (c.ty.w4 = [c.ty.wear - dw, c.ty.wear - dw, c.ty.wear - dw, c.ty.wear - dw]), M = c.m, v = c.speed;
    const gl = clamp(Math.abs(c.csAn || 0) / (1.3 * G), 0, 1), sg = Math.sign(c.wPath || 0), b = clamp(c.inBrk || 0, 0, 1) * Math.min(1, v / 15), d = clamp(c.inThr || 0, 0, 1) * (1 - Math.min(1, v / 20));
    const fd = M.drive === 'FF' ? 1 : M.drive === 'AWD' ? 0 : -1, q = _tw4; let S = 0;
    for (let k = 0; k < 4; k++) { const f = k < 2 ? 1 : -1; q[k] = Math.max(0.05, (1 + TW4.side * gl * sg * (k & 1 ? -1 : 1)) * (1 + f * (TW4.turn * gl + TW4.brk * b + TW4.drv * d * fd))); S += q[k]; }
    for (let k = 0; k < 4; k++) W4[k] += dw * 4 * q[k] / S;
  }
  const _tw4 = [0, 0, 0, 0];
  const tyreMost = (ty) => { const W = ty.w4; if (!W) return 0; let k = 0; for (let i = 1; i < 4; i++) if (W[i] > W[k]) k = i; return k; };
  // the four tyres' wear (front left, front right, rear left, rear right) as their shares of the set's: ty.w4 scaled to average ty.wear
  // exactly (the same four for a set that has not been driven yet, or one whose wear was set as a whole); out: an array to fill
  function tyreWear4(ty, out) { const W = ty.w4, m = W ? (W[0] + W[1] + W[2] + W[3]) / 4 : 0, k = m > 1e-9 ? ty.wear / m : 0; for (let i = 0; i < 4; i++) out[i] = k ? W[i] * k : ty.wear; return out; }
  // the grip cliff of the four (Race._weather: c.wet): each tyre past TYRE_CLIFF[0] loses its quarter of the cliff's grip (a set worn evenly:
  // exactly tyreCliff of its wear, as before)
  const _tc4 = [0, 0, 0, 0];
  const tyreCliff4 = (ty) => { const w = tyreWear4(ty, _tc4); return (tyreCliff(w[0]) + tyreCliff(w[1]) + tyreCliff(w[2]) + tyreCliff(w[3])) / 4; };
  // strategies (Race opts strat: a long or an endurance race on a circuit with pits; a race of the usual length as ever): without fuel the
  // tyres wear by the race's length (Race.wst.wk), a set of mediums to a wear of 1 in STRAT.m of the race at the field's average wear
  // (STRAT.rate a metre), the soft in about a fifth of it, the hard in about four fifths: no set lasts the race (with fuel the tank makes the
  // stops, the tyres wear as ever: STRAT.rate gives the plans their laps). Every rival's plan (Car.st, Race._stratOn): 1 or 2
  // stops, the compound of each stint and the lap of each stop (at its end) with a window (the laps it may move to, every stint still within
  // the wear cap), from a hash of the race's seed and the rival's grid slot (no random draw): each stint worn to STRAT.w at most (and within
  // a full tank's laps, with fuel), a third of the field on two stops, the stops spread over the laps
  const STRAT = { m: 0.45, rate: 0.000019, w: 0.85 };
  const STRAT_SEQ = [[''], ['HH', 'MH', 'HM', 'SH', 'HS', 'MM'], ['MMH', 'HMM', 'MHM', 'SMH', 'HMS', 'SHM', 'MHS', 'MMM', 'SMM', 'MMS', 'SSH', 'HSS']];
  const STRAT_ALL = [0, 1, 2, 3].map(n => { let L = ['']; for (let i = 0; i <= n; i++) L = L.flatMap(s => ['S', 'M', 'H'].map(k => s + k)); return L; });   // (every sequence of n stops: a plan made again in the race)
  const stratHash = (a, b) => { let h = Math.imul((a | 0) + 0x632be5ab, 0x9e3779b1) ^ Math.imul((b | 0) + 1, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; };
  // how a plan fits the laps from `from` (a stop at the end of that lap, or the start: 0) to N: its stints' highest wear (life: the laps on
  // a set of each compound to a wear of 1), or -1 when one is worn past STRAT.w, runs longer than a tank (fuelN laps) or has no lap
  function stratFit(seq, at, from, N, life, fuelN) {
    let p = from, wm = 0;
    for (let i = 0; i <= at.length; i++) { const e = i < at.length ? at[i] : N, n = e - p, w = n / life[seq[i]]; if (n < 1 || n > fuelN || w > STRAT.w) return -1; if (w > wm) wm = w; p = e; }
    return wm;
  }
  // the plan of n stops for those laps the cost (seq, its index in seqs, the stops' laps, the highest wear) rates lowest: { seq, at, win, s },
  // null when none fits. win: each stop's window, as far either way as every stint still fits with the other stops where they are
  function stratPlan(from, N, n, seqs, life, fuelN, cost) {
    let best = null; const at = new Array(n);
    const walk = (i, lo) => {
      if (i === n) { for (let j = 0; j < seqs.length; j++) { const w = stratFit(seqs[j], at, from, N, life, fuelN); if (w < 0) continue; const s = cost(seqs[j], j, at, w); if (!best || s < best.s) best = { seq: seqs[j], at: at.slice(), s }; } return; }
      for (let x = lo; x <= N - n + i; x++) { at[i] = x; walk(i + 1, x + 1); }
    };
    walk(0, from + 1);
    if (best) best.win = stratWin(best.seq, best.at, from, N, life, fuelN);
    return best;
  }
  function stratWin(seq, at, from, N, life, fuelN) {
    return at.map((x, i) => { const ok = (y) => { const b = at.slice(); b[i] = y; return stratFit(seq, b, from, N, life, fuelN) >= 0; }; let lo = x, hi = x; while (ok(lo - 1)) lo--; while (ok(hi + 1)) hi++; return [lo, hi]; });
  }
  // the fuel a car carries full (kg; Race opts fuel: its weight on the car, the share burnt the same for every car): an electric one its
  // battery (0: as heavy full as empty); the formula 105, the prototype 75, the truck 90, the rally car 60, the other road cars 45; a
  // registered vehicle (js/cars) its def's own (def.tank), else by its category and mass: the share of the mass the road cars carry (45 kg
  // on ~1250 kg: 3.6 %), 5 % for the rally and off-road ones (as the rally car and the truck), 7 % for the racing ones (the prototype 7.8 %),
  // 4 % for the trucks; in 5 kg, at least 10 (the kart). So the trucks (210, 280 kg) and the monster truck (160) carry the most, the
  // limousine (105) more than a road car, the kart (10) and the small cars (20-40) the least; the 11 as they always were
  const FUEL_SHARE = { reli: 0.05, teren: 0.05, dirkalni: 0.07, tovornjaki: 0.04 };
  const fuelTank = (M) => M.ev ? 0 : M.tank != null ? M.tank : M.body === 'formula' ? 105 : M.body === 'lm' ? 75 : M.body === 'truck' ? 90 : M.id === 'rally' ? 60
    : M.kit ? Math.max(10, Math.round(M.mass * (FUEL_SHARE[M.cat] || 0.036) / 5) * 5) : 45;
  // how long a stop at the box takes (s): the crew's jobs at once, so the longest of them: the repairs by the damage and the parts lost (5 s
  // at most), new tyres 2.6 s, the fuel 1.6 s and 0.9 s for every tenth of the tank to fill; a kit vehicle a second more for every wheel
  // knocked off (wh). pl: the player's own choice (c.pitPlan, game.js: POSTANEK PO MERI; none: all of it and a full tank, as every AI car's):
  // its tyres ('keep': none, unless a tyre is cut or burst or a wheel off: keepTyres), the tank filled up to pl.fuel (no time when it holds more),
  // the repairs all, only what is needed ('need': the parts lost, the bodywork above NEED_DMG) or none. In the rain the crew is slower (wet
  // wheel nuts and hands, the covers off the new set): RAIN_STOP [s at the lightest rain, s more at the heaviest] on top of a stop with work
  // in it (rain: Race.rain, the rain falling now; none on a dry track, whatever is still on the road)
  const NEED_DMG = 0.3, RAIN_STOP = [0.3, 0.3];
  const keepTyres = (c, pl) => !!(pl && pl.ty === 'keep' && !(c.flt && c.flt.pw >= 0) && !(c.wreck && c.wreck.wl) && !(c.ty && c.ty.bw >= 0) && !(c.kt && c.kt.hot >= 0));   // (a burning Kolibri tyre: a new set too)
  function stopJobs(c, race, pl) {
    let lost = 0; for (const k in c.lost) lost++;
    const fix = pl ? pl.fix : 'all', J = { fix: 0, ty: 0, fuel: 0, wh: c.wreck ? c.wreck.nL : 0 };
    J.fix = fix === 'none' ? 0 : fix === 'need' ? (c.dmg > NEED_DMG || lost ? Math.min(5, 1.2 + 3.3 * Math.max(0, c.dmg - NEED_DMG) + lost * 0.15) : 0) : Math.min(5, 1.2 + 3.3 * c.dmg + lost * 0.15);
    if (c.ty && !keepTyres(c, pl)) J.ty = 2.6;
    if (c.fuel != null && race.fuelRate) { const f = pl && pl.fuel != null ? pl.fuel : 1; if (!pl || f > c.fuel) J.fuel = 1.6 + (Math.max(f, c.fuel) - c.fuel) * 9; }
    const r = race.rain || 0; J.rain = r > 0.02 && (J.fix || J.ty || J.fuel || J.wh) ? RAIN_STOP[0] + RAIN_STOP[1] * clamp((r - 0.02) / 0.98, 0, 1) : 0;   // (the rain: 0.3 s at the lightest, 0.6 s at the heaviest)
    return J;
  }
  function stopDur(c, race, pl) { const J = stopJobs(c, race, pl); return Math.max(J.fix, J.ty, J.fuel) + J.wh + J.rain; }
  // the stop's repair as the renderer and the HUD show it, bit by bit (render only: the damage itself is undone at once by repairCar at the
  // end of the stop): its progress u (0 outside a repair) and the phases over it: the glass, the bodywork (from .. to), the wheels back on
  // (wheel: the pit crew's tyre men push the new ones home then, render.js crewLogic reads it), the lost panels one by one, the lamps, the trim
  const REPAIR = { glass: 0.06, body: [0.08, 0.6], wheel: 0.46, parts: [0.4, 0.85], lamps: 0.62, trim: 0.88 };
  const repairU = (c) => c.pitState === 'repair' && c.pitDur > 0 ? clamp(c.pitT / c.pitDur, 0, 1) : 0;
  // the phone's vibration (game.js asks for them by name, Input.buzz plays them): a pattern for each moment, most of them the pit stop's.
  // p: on, off, on … in ms, as navigator.vibrate takes it (every pulse 20 ms or more: a cheap phone's motor does not feel a shorter one);
  // pri: how much it matters (5 the hand-back; 4 the stop, the car let down, the release; 3 the crew's work and the old single pulses, a
  // crash, a landing …: Input.vibrate; 2 the way in and out; 1 only with nothing else playing: Haptic); lv: 1 the basic ones, 2 the rest
  // (Nastavitve · Vibracija · Osnovno plays the basic ones alone and the single pulses, Vse both: Input's level, 1 or 2); min: only on
  // a stop at least that long (s: on a shorter one the crew's moments come too close together)
  const HAPTIC = {
    pitLine: { p: [25], pri: 2, lv: 2 },   // over the pit wall's line with no stop (running wide at the way out: BOKSI)
    pitAP: { p: [30, 50, 30, 50, 90], pri: 2, lv: 2 },   // the autopilot takes the car (BOKSI · AVTOPILOT)
    pitLimit: { p: [20, 40, 20, 40, 20, 40, 20, 40, 20], pri: 2, lv: 2 },   // the limiter takes it down to the lane's 80 km/h (after either, when it came in faster)
    pitBox: { p: [25, 60, 35, 50, 50], pri: 2, lv: 2 },   // braking into the box (rising)
    pitStop: { p: [70], pri: 4, lv: 1 },   // stopped at the box: a thud
    jackF: { p: [35, 40, 20], pri: 3, lv: 2, min: 2 },   // the front jack lifts the nose
    jackR: { p: [30, 40, 25], pri: 3, lv: 2, min: 2 },   // the rear jack the tail
    gunOff: { p: [20, 30, 20, 30, 20, 30, 20], pri: 3, lv: 2 },   // the four guns undo the nuts: four short bursts
    wheelsOn: { p: [45, 40, 25], pri: 3, lv: 2, min: 2 },   // the new wheels pushed home
    gunOn: { p: [20, 30, 20, 30, 20, 30, 20, 50, 60], pri: 3, lv: 2 },   // the four guns do them up, then the last torque
    rattle: { p: [20, 25, 20], pri: 1, lv: 2 },   // the guns still on the nuts on a long stop
    dropR: { p: [80], pri: 4, lv: 2 },   // the tail let down onto its wheels
    dropF: { p: [90, 40, 30], pri: 4, lv: 2 },   // the nose
    go: { p: [30, 40, 30, 40, 140], pri: 4, lv: 1 },   // released (the lollipop up)
    goFuel: { p: [30, 40, 30, 40, 30, 40, 140], pri: 4, lv: 1 },   // released with a full tank
    goCharge: { p: [20, 30, 40, 30, 60, 30, 120], pri: 4, lv: 1 },   // released with the battery charged (rising)
    tick: { p: [20], pri: 1, lv: 2 },   // a second of the countdown back onto the racing line
    handBack: { p: [160, 60, 50], pri: 5, lv: 1 },   // VOZIŠ TI!: the player's car again (the strongest: the longest pulse)
    rejoin: { p: [25, 80, 25], pri: 2, lv: 2 },   // back on the circuit after the stop
    rivalPass: { p: [25, 35, 20], pri: 1, lv: 2 },   // a rival through the lane past the box while the car is on the jacks
    lostPlace: { p: [50, 70, 50, 70, 50], pri: 2, lv: 2 },   // a place lost from braking into the box till back on the circuit
    choice: { p: [25, 40, 60], pri: 3, lv: 1 },   // the stop's repair chosen (for when the game asks for one: none yet)
  };
  // (the crew's moments over a stop's progress u, as render.js crewLogic draws them: the guns on the nuts (undoing them, then doing them
  // up), each end lifted (front, rear: its jack man dashes in once the car stands) and let down; a stop with no crew drawn vibrates by them)
  const CREW_U = { nut: [[0.04, 0.2], [0.47, 0.64]], jack: [0.02, 0.15], drop: [0.89, 0.86] };
  // the vibration's queue (Input's), on the race's clock (step: each race step's dt, so a test that runs the race faster than real time
  // keeps the order): one pattern at a time, HAP_GAP s apart. One that matters more (pri) cuts in at once (navigator.vibrate drops the one
  // playing); one that matters as much or less waits for it (the more important first), HAP_LATE s at most, so the stop's moments that
  // come close together (the stop and the front jack, the new wheels and the guns, the two ends let down) follow one another; pri 1 never
  // waits. buzz and step -> the pattern to start now ({ k, p, pri }) or null; off -> whether one was playing or waiting (to stop the motor)
  const HAP_GAP = 0.04, HAP_LATE = 0.35;
  function Haptic() {
    let t = 0, end = 0, pri = 0; const q = [], n = { play: 0, wait: 0, drop: 0 };
    const start = (e) => { end = t + e.p.reduce((a, b) => a + b, 0) / 1000 + HAP_GAP; pri = e.pri; n.play++; return e; };
    return {
      buzz(k, p, pr) {
        const e = { k, p, pri: pr, by: t + HAP_LATE };
        if (t >= end || pr > pri) return start(e);
        if (pr > 1 && q.length < 6) { let i = q.length; while (i && q[i - 1].pri < pr) i--; q.splice(i, 0, e); n.wait++; } else n.drop++;
        return null;
      },
      step(dt) {
        t += dt; if (t < end) return null;
        while (q.length) { const e = q.shift(); if (t <= e.by + 1e-9) return start(e); n.drop++; }   // (waited too long: its moment is gone)
        return null;
      },
      off() { const was = t < end || q.length > 0; n.drop += q.length; q.length = 0; end = t; return was; },
      get t() { return t; }, get busy() { return t < end; }, get waiting() { return q.map(e => e.k); }, n };
  }
  // every car's grip and turn (first measured from SWGP2 gameplay video for the old slide model; stepCS builds on amax, kv and rmin):
  //   amax  : lateral grip (g) - the video's cars corner at ~1.6-2.2 g
  //   kv    : how fast momentum swings toward the nose, per radian of slide (1/s)
  //   bscale: slide angle at full lock (video: ~33 deg slow, ~22 deg at 110 km/h, ~15 deg fast)
  //   rmin  : tightest low-speed turning radius (m)
  const ARC = {
    kaze: { amax: 1.72, kv: 2.0, bscale: 1.12, rmin: 4.2 },
    vortex: { amax: 1.82, kv: 2.1, bscale: 0.9, rmin: 4.4 },
    pico: { amax: 1.78, kv: 2.1, bscale: 0.86, rmin: 4.0 },
    strega: { amax: 1.76, kv: 2.0, bscale: 1.08, rmin: 4.2 },
    rally: { amax: 1.82, kv: 2.05, bscale: 1.1, rmin: 4.1 },
    p206: { amax: 1.8, kv: 2.1, bscale: 0.9, rmin: 4.1 },
    formula: { amax: 1.98, kv: 3.3, bscale: 0.78, rmin: 5.0 },   // slicks: grip, the travel follows the nose quickly (small slides); a wide turning circle
    lm: { amax: 1.94, kv: 3.0, bscale: 0.82, rmin: 5.2 },        // the prototype: nearly the formula's grip and bite, a longer car
    muscle: { amax: 1.63, kv: 1.9, bscale: 1.2, rmin: 4.6 },     // heavy on narrow period tyres: the least grip, big lazy slides
    ev: { amax: 1.86, kv: 2.15, bscale: 0.86, rmin: 4.4 },       // wide tyres, the battery low down: the most grip of the road cars
    truck: { amax: 1.58, kv: 1.85, bscale: 1.15, rmin: 5.0 },    // knobbly tyres on tarmac: little grip, wide slides, a wide turning circle
  };
  const TRAC_G = 1.8, BRAKE_G = 2.6; // high-class SWGP2 cars brake at ~2.8-3.0 g peak (incl. slide), weak cars ~2.2 g

  // ---- car upgrades (free, chosen before a race): 4 levels each. upgMods(levels) -> multipliers, applied to a CLONE of the model ----
  const UPG = [
    { id: 'motor',  name: 'Motor',        lv: ['Serijski', 'Stopnja 1', 'Stopnja 2', 'Dirkalni'] },
    { id: 'gume',   name: 'Gume',         lv: ['Serijske', 'Športne', 'Polslick', 'Slick'] },
    { id: 'zavore', name: 'Zavore',       lv: ['Serijske', 'Športne', 'Dirkalne', 'Keramične'] },
    { id: 'aero',   name: 'Aerodinamika', lv: ['Serijska', 'Spojler', 'Krilo', 'Paket GT'] },
  ];
  const UPG_KW = [1, 1.08, 1.16, 1.25], UPG_GRIP = [1, 1.04, 1.08, 1.12], UPG_KV = [1, 1.02, 1.04, 1.06], UPG_BRAKE = [1, 1.08, 1.16, 1.25];
  const UPG_AEROK = [0, 0.00006, 0.00011, 0.00016], UPG_DRAG = [1, 1.03, 1.06, 1.10];
  const SETUP_AEROK = [-0.00003, 0, 0.00007], SETUP_DRAG = [0.93, 1, 1.08], SETUP_FINAL = [1.12, 1, 0.9];   // the track set-up: wing (low / standard / high), gears (short / standard / long)
  const upgLv = (L, id) => { const x = L ? L[id] : 0, v = typeof x === 'string' && /^[0-3]$/.test(x) ? +x : x; return Number.isInteger(v) && v >= 0 && v <= 3 ? v : 0; };   // 0..3 (or '0'..'3'); missing / invalid -> 0
  // levels = {motor, gume, zavore, aero} (0..3) -> { kw, grip, trac, kv, brake, aeroK, drag }
  function upgMods(levels) {
    const m = upgLv(levels, 'motor'), g = upgLv(levels, 'gume'), z = upgLv(levels, 'zavore'), a = upgLv(levels, 'aero');
    return { kw: UPG_KW[m], grip: UPG_GRIP[g], trac: UPG_GRIP[g], kv: UPG_KV[g], brake: UPG_BRAKE[z], aeroK: UPG_AEROK[a], drag: UPG_DRAG[a] };
  }
  // stat bars (0..10, like model.stats) of a model with upgrades, plus the upgraded power in kW
  function upgStats(model, levels) {
    const b = model.stats || { power: 5, grip: 5, weight: 5, drift: 5 };
    const m = upgLv(levels, 'motor'), g = upgLv(levels, 'gume'), z = upgLv(levels, 'zavore'), a = upgLv(levels, 'aero');
    const r = (v) => Math.min(10, Math.round(v * 10) / 10);
    const up = (base, add) => { const h = 10 - base; return h > 0 ? 10 - h * Math.exp(-add / h) : base; };   // ~ +add, but it bends below 10, so every level still shows
    return {
      power: r(up(b.power, [0, 0.8, 1.6, 2.5][m])),
      grip: r(up(b.grip, [0, 0.5, 1.0, 1.5][g] + [0, 0.3, 0.6, 0.9][a] + [0, 0.2, 0.4, 0.6][z])),
      weight: r(b.weight),
      drift: r(b.drift),
      kw: model.kw * UPG_KW[m],
    };
  }
  // ---- the garage's parts (js/deli.js; car.deli = { element: option 1..16 }, the rest stock): what their kaj_nudi says (DELI.effect),
  // summed, on a CLONE of the car's model and ARC entry (applied once, by the Car being built with opts.deli): kg its mass (and the
  // moment of inertia), power its power (kw, Tmax), grip its lateral limit (arc.amax; the autopilot's corner speed as an upgrade's,
  // upgGrip), kmh its top speed (the drag that moves the speed its power holds against the air by that much: Car.stepCS's Kp / v =
  // kD v^2; no faster than its top gear's revs), brake its brakes (brakeG). Returns the sums (null: no part known)
  // lv: the game's four upgrade levels given too (Car opts.upg; the career's are the garage's parts', js/garage.js levels): the parts that
  // count toward one of them (DELI_UPG, js/garage-shop.js: k) give the level's effect, not their own as well; of them only the tyres'
  // grip on each surface (tyre) stays theirs
  const DELI_UPG = { gume: 1, auspuh: 1, filter_zraka: 1, cip: 1, turbo: 1, krilo: 1, aero: 1, zavore: 1 };
  function applyDeli(car, deli, lv) {
    if (typeof DELI === 'undefined') return null;
    const D = DELI.clean(deli || car.deli, null), ids = Object.keys(D); if (!ids.length) return null;
    const e = { kg: 0, power: 0, grip: 0, kmh: 0, brake: 0, lower: 0, tint: 0, tyre: null };
    for (const id of ids) { const f = DELI.effect(id, D[id]); if (f && lv && DELI_UPG[id]) { if (f.tyre) e.tyre = f.tyre; continue; } if (f) for (const k in e) { if (k === 'tyre') { if (f.tyre) e.tyre = f.tyre; } else if (k === 'tint') e.tint = Math.max(e.tint, f.tint || 0); else e[k] += f[k] || 0; } }
    // (sklop 3: lower the body's drop on its springs (m; the renderer's, DELI.dress), tint the glass's (the renderer's), tyre the tyres' grip
    // on each surface: its points (the garage's, 0 the stock road tyre's) DELI_TYRE_K of a per cent each, deliTyre)
    if (e.lower) car.dLower = e.lower;
    if (e.tint) car.dTint = e.tint;
    if (e.tyre) { const g = (v) => clamp(1 + (v || 0) / 100 * DELI_TYRE_K, 0.6, 1.5); car.dTy = { dry: g(e.tyre.dry), wet: g(e.tyre.wet), snow: g(e.tyre.snow), gravel: g(e.tyre.gravel), winter: 0 }; }
    const M = Object.assign({}, car.m, { mass: Math.max(car.m.mass * 0.5, car.m.mass + e.kg), kw: car.m.kw * Math.max(0.5, 1 + e.power) });
    M.Tmax = M.kw * 1000 / (M.redline * TAU / 60 * tqShape(1.0));
    if (e.kmh) {
      const pw = PWR_MULT * M.kw * 1000 * 0.88 / M.mass, vd = Math.cbrt(pw / (SW_DRAG * M.cDrag / 0.42)), vG = M.redline / (9.5493 * M.gears[M.gears.length - 1] * M.final) * M.rw;
      const k = Math.pow(vd / Math.max(5, Math.min(vd, vG) + e.kmh / 3.6), 3);
      M.cDrag *= e.kmh < 0 ? Math.max(1, k) : Math.min(1, k);
    }
    car.m = M; car.I = M.mass * M.kI * M.kI; car.deli = D;
    if (e.grip) { car.arc = Object.assign({}, car.arc, { amax: car.arc.amax * (1 + e.grip) }); car.upgGrip = (car.upgGrip || 1) * (1 + e.grip); }
    if (e.brake) car.brakeG *= 1 + e.brake;
    return e;
  }
  // a car's look without its effects (docs/novosti-e.md, Novost 1: the garage's parts and stripes in a championship, on a friend's car online
  // and in a replay file): { deli: { element: option 1..16 }, stripe: false (stripes off), sc: the stripes' colour, hex (V2) }. lookWire(v) its
  // short form for the wire and the .rrp file ({ d, s: 0, c } or null: nothing to show), lookRead(o) that form checked (unknown elements, options out of 1..16 and junk out;
  // null: nothing, e.g. an older peer's or file's without one), dressOnly(car, v) puts it on a car: car.deli (the renderer draws it),
  // dLower / dTint, stripe; the mass, power, grip, drag and brakes stay the model's (the physics as without parts)
  const LOOK_ID = /^[a-z_]{2,24}$/;
  function lookRead(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const d = {}, src = o.d && typeof o.d === 'object' && !Array.isArray(o.d) ? o.d : {}; let n = 0;
    for (const k of Object.keys(src).slice(0, 64)) { const v = src[k]; if (LOOK_ID.test(k) && Number.isInteger(v) && v >= 1 && v <= 16 && n < 40) { d[k] = v; n++; } }
    const D = typeof DELI !== 'undefined' ? DELI.clean(d, null) : d, v = {};
    if (Object.keys(D).length) v.deli = D;
    if (o.s === 0) v.stripe = false;
    if (Number.isInteger(o.c) && o.c >= 0 && o.c <= 0xffffff) v.sc = o.c;
    return Object.keys(v).length ? v : null;
  }
  function lookWire(v) {
    if (!v || typeof v !== 'object') return null;
    const D = v.deli && typeof v.deli === 'object' ? lookRead({ d: v.deli }) : null, w = {};
    if (D && D.deli) w.d = D.deli;
    if (v.stripe === false) w.s = 0;
    if (Number.isInteger(v.sc) && v.sc >= 0 && v.sc <= 0xffffff) w.c = v.sc;
    return Object.keys(w).length ? w : null;
  }
  function dressOnly(car, v) {
    if (!v || typeof v !== 'object') return car;
    if (v.stripe === false) car.stripe = false;
    if (Number.isInteger(v.sc) && v.sc >= 0 && v.sc <= 0xffffff) car.stripeCol = v.sc;   // (the stripes' own colour: render.js kitRecolour)
    const D = v.deli && typeof DELI !== 'undefined' ? DELI.clean(v.deli, null) : null;
    if (!D || !Object.keys(D).length) return car;
    let lower = 0, tint = 0;
    for (const id in D) { const f = DELI.effect(id, D[id]); if (f) { lower += f.lower || 0; tint = Math.max(tint, f.tint || 0); } }
    if (lower) car.dLower = lower;
    if (tint) car.dTint = tint;
    car.deli = D; return car;
  }
  // the garage's tyres (car.dTy, applyDeli): their grip on the surface under a wheel. Snow: a winter race (Race opts.winter) or a stage's
  // gravel packed with snow (trk.snowK); gravel: the loose ground (grass, gravel, makadam); else the road, dry to wet by the rain's water
  // (the water under the car, Car.wx.w; a worn or cold tyre reads as a little water too, as ever: DELI_W0 of grip lost is a soaked road)
  const DELI_TYRE_K = 0.4, DELI_W0 = 1 - 0.8;
  // the career's wear on the player's own car, carried over from its last races till the garage's service (the garage's cond: clean,
  // body, engine 0..1, 1 as new; js/game.js careerCond): the body's knocks as damage spread over the car (at most half: it still drives)
  // with a few old dents (old: drawn, no glass, chips or parts off), the engine's wear as power (down to 88 %), the dirt the renderer's
  // to start with (c.dirt0)
  function careerWear(c, cond) {
    if (!c || !cond) return;
    const v = (x) => Number.isFinite(x) ? clamp(1 - x, 0, 1) : 0, b = Math.min(0.5, v(cond.body)), e = v(cond.engine);
    if (b > 0.01 && c.dmgMode) {
      applyDamage(c, b / ((c.dmgK || 1) * (c.m.dmgK || 1)));
      const L = c.m.len * 0.5, W = c.m.wid * 0.5;
      for (const [x, z, k] of [[0.85, -0.7, 0.45], [-0.8, 0.6, 0.35], [0.1, 1, 0.25]]) c.dents.push({ lx: L * x, lz: W * z, amt: b * k, old: true });
    }
    if (e > 0.01) { const M = Object.assign({}, c.m, { kw: c.m.kw * (1 - 0.12 * e) }); M.Tmax = M.kw * 1000 / (M.redline * TAU / 60 * tqShape(1.0)); c.m = M; }
    c.dirt0 = v(cond.clean);
  }
  function deliTyre(T, sf, trk, wet, X) {
    if (T.winter || (trk.snowK && (sf === 5 || sf === 6))) return T.snow;
    if (LOOSE[sf]) return T.gravel;
    const w = clamp((1 - wet / X.k) / DELI_W0 + X.w, 0, 1); return T.dry + (T.wet - T.dry) * w;
  }
  // ---- 'cs' handling (Circuit Superstars, target-driven kinematic drift; see Car.stepCS) ----
  // Every constant is either a measured CS signature (times in s, angles in rad, rates in rad/s: scale-free) or relative to the
  // car's lateral limit aL (option 1: CS handling at our speeds; aL = CSK.aL x arc.amax, 2.24-2.37 g). Option 2 = CSK.aL 1.70.
  const CSK = {
    aL: 1.30,          // lateral limit (g) = aL x arc.amax: kaze 2.24 .. vortex/rally 2.37 g, flat with speed (B1a)
    comb: 1.08,        // friction ellipse: combined limit / lateral limit (B1c 1.0-1.15: at full brake ~0.85 aL lateral is left)
    brk: 0.62,         // brake cap = brk x brakeG: 1.61 g stock = 0.68-0.72 aL (B1b 0.67), no lock (cap < grip)
    dmgGrip: 0,        // CS damage costs top speed only (A11); the engine loses 22 %·dmg in the shared block
    wMax: 1.35,        // max path rate (rad/s) = 77 deg/s (B3a 75-80); R = v / wMax below the crossover (~60 km/h)
    rMin: 4.2,         // parking-speed turning radius (m), the kinematic regime (C8)
    tv0: 0.45, tvE: 0.4, tvLo: 0.35, tvHi: 0.60,   // tau_v(v) = tv0 (v / 100 km/h)^tvE: attitude = tau_v x path rate (B0)
    tvLoose: 0.8,      // tau_v x (1 + tvLoose (1 - lateral mu)): bigger, lazier slides on makadam / grass / sand (C11)
    ceil: 0.66,        // soft ceiling of the attitude target (38 deg; B2b 37-40)
    tIn: 0.15,         // attitude build-up time constant (s): turn-in yaw rise 0.27-0.29 s, r overshoot 1.5-2.0, slip rise 0.34-0.52 s with the key ramp (B4a/B4d/B4e); 0.09 gave 0.21 s / 2.2x and +20 % key ripple (judge)
    tOutK: 0.8,        // unwind time constant = tOutK x tau_v (B4h natural decay 0.35-0.45 s, B4i yaw dips ~-17 deg/s)
    tRev: 0.12,        // a demand to the other side (S-bend flick, counter-steer): quick swing, rate-limited (B4g, research: snap direction changes)
    rateN: 1.6, rateB: 2.3,     // attitude rate limit (rad/s): 92 deg/s, 132 deg/s under brakes (B4c ramp 50-110, B4g 62/112)
    rMax: 2.3,         // yaw-rate cap from the driver's inputs (rad/s) = 132 deg/s (A18: |r| p99.9 126 deg/s); contacts can exceed it
    tR: 0.03, rAcc: 8, rAccB: 11,   // yaw rate follows its target with 0.03 s lag, at most 460 / 630 deg/s^2 (B4j lower bounds 245-500)
    lead: 0.05,        // attitude lead on a rising demand (s): rotate first, settle 2-3 deg (B4e, B4f)
    leadOut: 0.2,      // attitude lead on a falling demand (s): the nose stops while the path still turns (B4i; beta leads omega by 0.1 s)
    kPath: 0.35,       // share of the FR/MR lift / power rotation that also tightens the line
    scrub: 0.6,        // slide scrub along the path = scrub x a_n x tan(attitude) (B1h: 0.2-0.35 aL coasting in a limit drift; A8)
    bxFull: 0.6,       // the brake excess is full from 60 % brake force (analogue brakes: AI, autopilot)
    bxOn: 0.10, bxOff: 0.18,   // brake excess builds / decays (s) (B5a: +4 deg at 0.2 s, +6.8 at 0.3 s, gone 0.5 s after release)
    coastT: 0.2,       // lift / coast detection (s) (B5b)
    liftT: 0.45, liftOn: 0.12, liftA: 0.5,   // FR/MR lift-off pulse: decay, attack (s), only above liftA x aL lateral (5.4)
    hbX: 0.17, hbBrk: 0.3,     // the handbrake (inHand) in cs: +10 deg rotation aid and a light 0.3 g brake (C9); the AI's only (parked, turning round), the player has none
    kFR: 3.5, kLR: 0.8, kLt: 0.5, kickHp: 0.35, kickOn: 0.06, kickMax: 0.35, kickPath: 0.3,   // surface-edge kick (B8c, C11): axle grip step
                       // (outer wheels weighted by the lateral load, kLt), side drag step, high-passed over kickHp s, <= 20 deg
    tapT: 1.5, tapMax: 0.4, tapDecay: 0.25,   // car contacts: the rigid-body yaw impulse x tapT becomes an attitude kick (<= 23 deg) that decays
                       // in tapDecay s while the servo carries the car through it (B10b: +10-30 deg, +50-140 deg/s, back in 0.25-0.5 s)
    airYawT: 0.25,     // in the air the yaw rate dies away in 0.25 s (no steering there; the car lands close to its travel)
    engBrk: 0.5,       // engine braking when lifting (m/s^2): lifting costs little (B1f)
    brkUp: 10, brkDn: 12,      // brake force ramp (1/s): full in 0.10 s, off in 0.08 s (A6, C6)
    stOff: 0.14, stA: 0.06,    // steer shaping: digital back to centre in 0.14 s; analogue lag 0.06 s (C1)
    wallE: 0.05, wallMu: 0.25, wallYaw: 0.3,   // walls: restitution, scrape friction, share of the lever-arm yaw (B9)
    carE: 0.1,         // car contacts: restitution (B10a); the angular impulse becomes the attitude kick above
    aiLatA: 18.5, aiBrakeA: 12.5, aiWmax: 1.2, aiAssist: 2, aiBx: 0.45, aiKw: 0.3, aiSkCap: 1.06,   // AI (B11, §5.5)
  };
  // per-wheel surfaces (stepCS): lat side grip, tr drive and brake grip, c0 (const decel m/s2), c1 (decel per m/s)
  const CSSURF = [   // lat: side grip share, tr: traction / brake share, c0 (m/s^2) + c1 (1/s) x speed: rolling drag
    { lat: 1.0, tr: 1.0, c0: 0, c1: 0 },            // asphalt
    { lat: 1.0, tr: 0.95, c0: 0.1, c1: 0.004 },     // kerb: grip = asphalt, cosmetic (B8d)
    { lat: 0.66, tr: 0.85, c0: 1.5, c1: 0.15 },     // grass: 2 wheels ~ -0.3 g of drive at 95 km/h (B8a), 2/3 of the side grip left
    { lat: 0.58, tr: 0.85, c0: 1.0, c1: 0.05 },     // gravel / sand: whole car ~ -0.4 g of drive (drive about halved, A32/B8a), side grip 0.58
    { lat: 0.88, tr: 0.86, c0: 0.35, c1: 0.03 },    // paving (street circuits)
    { lat: 0.8, tr: 0.82, c0: 0.6, c1: 0.05 },      // makadam: side grip 0.8, tau_v +16 % (C11); drive and drag as the old slide model's (gora's pace unchanged)
    { lat: 0.7, tr: 0.72, c0: 2.6, c1: 0.12 },      // a puddle (in the rain, on top of WET): the water drags at the wheel (one side in it: a tug towards it)
    { lat: 0.9, tr: 0.9, c0: 0.12, c1: 0.008 },     // cobbles (granite setts): a little less grip than asphalt, a little drag from the bumps
    { lat: 0.78, tr: 0.8, c0: 0.12, c1: 0.008 },    // cobbles in the rain (on top of WET)
    { lat: 0.6, tr: 0.78, c0: 2.4, c1: 0.24 },      // a roundabout's island of dense tall grass (def.rings isl 'tall'): grass that holds the car back harder (all four wheels in it at 50 km/h: ~0.6 g of drag, the verge's ~0.37 g), a little less grip
  ];
  // cs per model (drive-type layer, targets §5.4): bx brake excess at full brake + full demand, coast / thr steady attitude
  // change at full demand, liftP / pwr FR/MR rotation, out = unwind factor, turn = turn-in speed factor, w = path-rate cap factor
  const CSP = {
    kaze:   { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.15, pwr: 0.10, out: 1.3, turn: 1.0, w: 1.0 },       // FR: lift-off + power rotation, lazier exits
    vortex: { bx: 0.11, coast: -0.088, thr: -0.02, liftP: 0, pwr: 0.025, out: 0.9, turn: 0.95, w: 0.97 },  // AWD: steady, straightens fastest
    pico:   { bx: 0.16, coast: -0.099, thr: -0.035, liftP: 0, pwr: 0, out: 1.0, turn: 1.0, w: 1.03 },       // FF: pivots on the brakes, throttle pulls it straight
    strega: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.18, pwr: 0.08, out: 1.2, turn: 1.15, w: 1.02 },     // MR: quick turn-in, lift rotation
    rally:  { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.035, out: 0.95, turn: 1.05, w: 1.0 },  // AWD rally car: a bit livelier
    p206:   { bx: 0.15, coast: -0.099, thr: -0.03, liftP: 0, pwr: 0, out: 1.0, turn: 1.0, w: 1.02 },       // FF
    formula: { bx: 0.09, coast: -0.03, thr: -0.01, liftP: 0.08, pwr: 0.05, out: 0.85, turn: 1.25, w: 0.96, tv: 0.5 },   // on rails: sharp turn-in,
             // a smaller drift attitude for the same turn (tv: tau_v factor) that settles quickly; a little slower in the hairpins
    lm:     { bx: 0.1, coast: -0.035, thr: -0.012, liftP: 0.1, pwr: 0.06, out: 0.9, turn: 1.18, w: 0.96, tv: 0.62 },   // the prototype: nearly as tidy
    muscle: { bx: 0.15, coast: -0.035, thr: 0, liftP: 0.16, pwr: 0.14, out: 1.4, turn: 0.92, w: 0.97, tv: 1.12 },      // FR, lots of power: big slides,
             // swung wide by the throttle and lazy to straighten; a heavy nose, slower to turn in
    ev:     { bx: 0.11, coast: -0.08, thr: -0.02, liftP: 0, pwr: 0.02, out: 0.9, turn: 1.05, w: 1.0 },            // AWD with torque vectoring: steady, sharp
    truck:  { bx: 0.14, coast: -0.066, thr: -0.01, liftP: 0.04, pwr: 0.05, out: 1.15, turn: 0.85, w: 0.95, tv: 1.15 },   // tall and soft: a slow turn-in,
             // wide slides that take their time to settle
  };
  // cs assists (index = ASSISTS level). visoka (2, the default) = the measured CS car; lower levels = more slide, lazier recovery
  // lock: full steer as a share of the path-rate cap (>1: can overdrive the grip), bx / layer / kick: pedal, drive-type and
  // surface-kick multipliers, out: unwind factor, hard: hard attitude limit (rad), stOn: digital steer ramp to full (s)
  const CSASSIST = [
    { lock: 1.06, bx: 1.25, layer: 1.4, kick: 1.3, out: 1.12, hard: 1.0, stOn: 0.30 },    // nizka
    { lock: 1.02, bx: 1.12, layer: 1.2, kick: 1.15, out: 1.05, hard: 0.87, stOn: 0.33 },  // srednja
    { lock: 1.0, bx: 1.0, layer: 1.0, kick: 1.0, out: 1.0, hard: 0.8, stOn: 0.36 },       // visoka
  ];
  // ---- 'nova' handling (Nastavitve → Fizika vožnje: Nova; Car.stepNova): the tyres' forces. Two axles (a bicycle model, each axle on its
  // wheels' own surfaces) with a slip-angle curve that rises to its peak and falls past it (a slide keeps NVK.fall of the grip), a friction
  // ellipse shared with the drive and the brakes, the load moving to the front on the brakes and to the rear on the throttle; the yaw is a
  // free state (a knock spins the car, the tyres and the drift assist catch it). The steer asks for a path rate as in cs (so the AI steers
  // the same way): the wheels turned as far as the car's steady model says that rate needs, plus the assist's counter-steer. The engine,
  // gearbox, brake ramp, drag, slopes, bank, jumps and landing are cs's shared blocks; the walls as in cs (the user's: keep them so)
  const NVK = {
    aL: 1.30,          // the axles' peak grip = aL x arc.amax (cs's lateral limit: the same corner speeds, the AI's speed profile holds)
    aPk: 0.12, aPkR: 0.15,   // slip angle at the peak (rad): front 6.9 deg, rear 8.6 deg (the rear saturates later: a turn-in's yaw overshoot does not spin it)
    aW: 0.14,          // past the peak the grip falls toward fall over ~aW rad
    fall: 0.85,        // the grip left in a big slide (share of the peak)
    balR: 1.08,        // the rear axle's peak against the front's (> 1: at the limit the front goes first, the car runs wide a little as in the reference
                       // video; the tail goes on the brakes, the throttle or a lift through the load and the friction ellipse)
    hK: 0.35,          // load transfer: x model.hcg / wheelbase per g of the car's own acceleration (the game's grip is ~2.3 g: a real car's transfer at
                       // that would lift the rear off on the brakes; 1.6 g of braking moves ~10 % of the weight to the front)
    comb: 1.1,         // friction ellipse: the drive / brake force that leaves an axle no side grip, x its side peak
    brkF: 0.04,        // brakes: the front axle's share is its share of the load and this much more (plus the assist's NA.bb: the rear never locks first)
    lockX: 0.05,       // full lock: this much more front slip than the demand needs (rad)
    capK: 0.94,        // full lock asks for this share of the steady limit (a margin: the tail slides from the pedals, a kerb or a knock, not from the steer)
    stMax: 0.6,        // the wheels' most lock (rad)
    vLo: 2.5, vHi: 7,  // below vLo the car turns kinematically (parking), blended into the tyres' forces up to vHi
    rMax: 3.2,         // yaw rate cap (rad/s)
    attT: 0.3, attLag: 0.05, attMax: 0.45,   // the body's slide in a corner (the reference video: ~0.3 deg per deg/s of the view's turn, mostly the car's
                       // own slide, in phase with the turn): the body turned into the corner by attT x the path rate (s; <= attMax rad), lagging it by
                       // attLag s, on top of the tyres' own slip (Car.nvA; the tyres' forces work in the frame turned back by it, so the grip, the
                       // steer and the assists stay as tuned)
    slide: { attT: 0.8, attMax: 0.75, balR: 1.0 },   // the sliding style (the player's choice, Car.nvSl; the reference video's other car: ~45 deg against the view
                       // in a quick corner, ahead of the turn): the body turned by attT x the turn the steer asks for, so it leads the path, up to
                       // attMax; the rear axle no stronger than the front (balR), the tail goes first on the pedals
    kick: 4,           // a cs attitude kick from the traffic, debris or the police (csKc, rad) becomes this much yaw rate (rad/s per rad)
    aiSpr: 0.6, aiPush: 0.02, aiFolM: 1.5,   // the rivals (the reference video: a tight field, ~10 passes a minute among 12, a train ~1.33 car lengths
                       // rear to rear): their spread of pace this share of cs's (DIFF: the slowest to the fastest skill; the fastest as in cs); right
                       // behind a car this much quicker, pressing it; following it aiFolM m bumper to bumper
    aiKerb: 1.2, aiSide: 0.35,   // the rivals (aiControl): out over the kerbs by up to aiKerb m where the line runs along the edge; the room they leave a car alongside (m; cs 0.6)
    carE: 0.4, carMu: 0.35, carYaw: 1,   // car contacts: restitution (cs 0.1: here they bounce apart), the bodies' friction (a side swipe turns them), the knock's turn
    slick: 0.7,        // slicks (model.loose) on loose ground keep their side grip but for this share of what cs takes away (the formula and the
                       // prototype on the gravel stages as quick as in cs: the tyres' forces need it for the corners and the brakes)
    grassD: 0.55, grB: 0.6, grH: 0.03, grK: 0.35,   // the grass (the reference video: ~0.1-0.15 g more slowing with two wheels on it, the car fidgeting 1.4-1.85x
                       // as much): its drag x grassD of cs's; its bumps (a fixed field, ~9 m apart, grK) knock each wheel on it sideways by up to
                       // grB x its weight and lift it by up to grH m (render.js: the body's heave and roll)
    kerbH: 0.05, kerbW: 24, kerbZ: 0.3, kerbKick: 0.016, kerbLat: 0.93, kerbG: 1.2,   // a kerb lifts its wheel 5 cm on a spring (24 rad/s, damping 0.3; the video: the body rolls 2-5 deg),
                       // kicked up at the entry by the speed (m/s per m/s, <= 0.45 m/s); its side grip share; a wheel going up loses kerbG of its grip per m/s
                       // (<= 35 %); render.js shows the lift (c.nvY, nvR, nvP)
  };
  // nova assists (ASSISTS level): cs the counter-steer (the front wheels turned toward the travel by that share of the excess slide), att
  // the slide beyond the steady one that the stability aid lets the car reach (rad), k its yaw torque per rad beyond it (rad/s^2 per rad),
  // tc the traction control: the drive may take this share of what the cornering leaves the driven axle (more than 1: the tail steps out
  // on the throttle), ts: past this share of their peak slip the rear tyres' drive is cut back; sp: the driven wheels' side grip lost per
  // unit of wheelspin (Car.spin); bb: the brakes' front share above the load's (K.brkF); yf the yaw follow: the wheels turned
  // further (or back) by this share of the yaw rate still missing against the path rate asked for
  const NVASSIST = [
    { cs: 0.35, att: 0.3, k: 35, tc: 1.6, ts: 2.0, sp: 0.12, bb: 0.04, yf: 0.3 },  // nizka
    { cs: 0.65, att: 0.2, k: 45, tc: 1.25, ts: 1.3, sp: 0.06, bb: 0.05, yf: 0.6 }, // srednja
    { cs: 0.9, att: 0.1, k: 60, tc: 1.0, ts: 0.9, sp: 0, bb: 0.06, yf: 1.0 },      // visoka (the AI's)
  ];
  // the side grip at slip angle al >= 0 (share of the peak): a quarter sine up to the peak pk, then down toward NVK.fall; and the slip angle
  // that gives share f (0..1) on the rising part
  const nvCurve = (al, pk) => al <= pk ? Math.sin(al / pk * Math.PI * 0.5) : NVK.fall + (1 - NVK.fall) * Math.exp(-(al - pk) / NVK.aW);
  const nvSlip = (f, pk) => Math.asin(clamp(f, 0, 1)) * 2 / Math.PI * pk;
  const PWR_MULT = 1.75, SW_DRAG = 0.0013; // power boost and drag (fit to SWGP2 acceleration curves)
  // the manual gearbox (car.man, only the drag race sets it: js/zabava/drag.js; a car without it shifts by itself as ever): no automatic
  // shift, the gear goes up only when asked (man.up: the presses not taken yet, one per shift, MAN.t s each, as the automatic one's 0.1 s);
  // on the rev limiter (MAN.lim x the redline; not in the top gear) no drive; under the revs a shift at MAN.ok x the redline lands at in this gear (that x its
  // ratio over the one below's) less of it, down to MAN.lug at MAN.span under them (the engine bogging until it revs up). A shift at MAN.ok
  // or later, off the limiter at once, is as quick as the automatic gearbox. man.log: each shift { g: the new gear, u: the revs it was
  // made at (x the redline), t: the time on the limiter before it }
  const MAN = { lim: 1.0, ok: 0.92, lug: 0.45, span: 0.3, t: 0.1 };
  const manRev = (c, M, vl) => (c.gear > 0 ? Math.max(0, vl) / M.rw * M.gears[c.gear - 1] * M.final * 9.5493 / M.redline : 0);   // (the revs in this gear, x the redline)
  function manShift(c, M, vl, dt) {
    const G = c.man, u = manRev(c, M, vl);
    if (u >= MAN.lim - 0.01 && c.gear < M.gears.length) G.limT = (G.limT || 0) + dt;   // (on the limiter: the drive cut, the revs bouncing just under it)
    if (c.shiftT > 0 || !(G.up > 0)) return;
    G.up--;
    if (c.gear < 1 || c.gear >= M.gears.length) return;
    (G.log || (G.log = [])).push({ g: c.gear + 1, u: Math.min(u, MAN.lim), t: G.limT || 0 });
    c.gear++; c.shiftT = MAN.t; G.limT = 0;
  }
  function manK(c, M, vl) {   // the share of the engine's drive in this gear at these revs
    const u = manRev(c, M, vl);
    if (u >= MAN.lim && c.gear < M.gears.length) return 0;   // (the top gear: no limiter, as the automatic gearbox's, nothing to shift to)
    if (c.gear <= 1) return 1;
    const uI = MAN.ok * M.gears[c.gear - 1] / M.gears[c.gear - 2];
    return u >= uI ? 1 : Math.max(MAN.lug, 1 - (uI - u) / MAN.span * (1 - MAN.lug));
  }
  const DRS_DRAG = 0.8;   // the air drag with the rear wing's flap open (Car.drs, set by Race._drs)
  const TOW_DRAG = 0.25;   // the most of the air drag the wake of a car ahead takes away (Car.tow 0..1, set by Race._tow)
  // the wake (Race._tow): TOW_LAT m to either side of the car ahead's line, 3 to TOW_RNG m behind it; it builds up and dies away over TOW_T s
  // (the user, 4. 11. 2026, Great Alpine Road: »avto dobi pospešek, ko je med gužvo avtomobilov«: with 2.4 m and 40 m, at once, the car in a
  // pack was in some wake 90 % of the time, +7.9 % top speed on average; with these +1.6 %, behind one car on a straight as before)
  const TOW_LAT = 1.2, TOW_RNG = 25, TOW_T = 1;
  const JUMP_G = 14; // vertical gravity for jumps on hilly tracks (snappy, a bit above real g)
  // Razbijanje · nov način: prevračanje (Nastavitve xRoll; off by default: nothing here runs, no car ever has rl). A hard knock on a car's
  // side (another car's, 9 m/s and more across; a wall's, 10 m/s and more) rolls it over away from the knock: for 1.2-1.6 s it slides on
  // without grip or drive, the road's drag slowing it a little, up in an arc and down again, turning one full turn (two after a harder knock)
  // about its long axis (the renderer turns it by rl.t / rl.T), its roof on the road half way round each turn (a dent on top, the roof
  // crushed further); then on its wheels again with 80 % of its speed: about a second lost. Only one such knock in ten (XROLL.p: every one
  // was too many): each knock counts once (another within 4 m of the last one counted is the same crash), and which ones roll is a hash
  // of the car and its count of knocks (xrK). Its numbers: none random (the race's own draws untouched)
  const XR = { roll: 0, bump: 0, ai: 0, handle: 0, glass: 0 };
  const XROLL = { p: 0.1 };
  // Preizkus: tekmeci in trki (Nastavitve; setTest). What the settings ask for, over what the driving physics gives: null = as the physics has it (the
  // default), a number = that, whatever the physics. The rivals (aiControl, Race): aiSpr the spread of their paces (a share of the difficulty's: 1
  // whole, 0.3 close together), aiFol the gap they keep behind a car (-1 the old rule: M.aiGap from middle to middle, with the versions' boxes RB_FOL
  // between the bumpers; 0 and up: that many metres between the bumpers), aiPush how much quicker right behind a car, aiSide the room they leave a car alongside (m),
  // aiKerb how far out over the kerbs at the apex and the exit (m; 0 none). The knocks between cars (Nastavitve: Trki med avti; carCollide, kCollide):
  // cv the version (KV_IDS: 1 Simulacija, 2 Arkadna, 3 Mehka, 4 Kaskaderska, 5 Stara: the old knock, round ends, as it was, 6 Realistična: as
  // a real crash, Simulacija's knock and four things more; null the default, Simulacija) and over its numbers: cPm how many times its own weight the
  // player's car counts against another, cE the share of the version's bounce (0 none), cMu the rub (Coulomb's mu along the contact), cYaw the
  // share of the turn a knock gives, cGl the share of the grip a hard knock costs (the spin), cSl the time the tyres take to scrub a push
  // sideways (x the version's), cFx 0: a knock throws no sparks or dust (the scrape marks stay). The parts off the cars (Nastavitve: Odpadli deli;
  // Race.step): deb 0 Izklop: a part still comes off and flies as it does (the same throw, the same random numbers), but no car touches it
  // (no speed lost, no twitch, no hop) and one that has come to rest is taken off the road (dead, as the cap of 40 takes one: the renderer
  // frees it, or keeps it drawn with Razbijanje: deli ostanejo na progi); null as it was (Vklop). Online none of it: both phones drive the default
  // The traffic's vehicles in Realistična (Nastavitve: Trk s prometom; Traffic._hitVeh): tf null by the two weights (_hitVehR: a truck with its
  // semi-trailer rear-ended at 120 km/h stays on its lane), 1 the same, but a heavy vehicle (TF_HEAVY: the truck with its semi-trailer) closed on
  // at TF_FAST or more is knocked off its lane as the old touch knocked it, 2 the old touch (as the other versions have it). Only in Realistična
  // (krOn), never online
  const TX = { aiSpr: null, aiFol: null, aiPush: null, aiSide: null, aiKerb: null, cv: null, cPm: null, cE: null, cMu: null, cYaw: null, cGl: null, cSl: null, cFx: null, deb: null, tf: null };
  const TF_HEAVY = 20000, TF_FAST = 118 / 3.6;   // (kg: over a bus' 12.5 t; m/s: 120 km/h less what a car set to it loses on the last metre before the touch)
  /* Trki med avti: the versions (KV), each the same knock (kCollide) with its own numbers, as racing games do it: the cars' real weights, the
     push at the true contact of two boxes, the bounce, the bodies' rub, the turn by the lever about each car's middle, then each car's tyres.
       pm             the player's car weighs pm times its own against another car (an arcade game's: the rivals give way, the player hardly moves)
       e0, e1, eV, eT the bounce: e0 in a light knock, down to e1 in a hard one (falling over eV m/s of closing speed), none under eT m/s (a car
                      leaning on another: no jitter); real bumpers: 0.2-0.4 slow, 0.1-0.2 fast
       mu, muL, muV   the rub: Coulomb's mu of the push along the contact; a car leaning on another (closing under muV m/s): muL of it
       yaw, yawP      the share of the turn the knock gives (1: the rigid body's), the player's share of that
       aH, aS, glP, glA, glT  the grip a knock costs (Car.xgl: the travel no longer follows the nose, the car spins freely and slides): its
                      tail pushed across (the knock's push and its turn at the rear axle) more than its nose and past aH of its speed (the slip
                      angle, rad), all of it aS further: a tap on a rear quarter spins a car; a knock on its nose or its middle does not (the nose
                      or the whole car slides, it straightens itself). The player's share glP, the others' glA, and of that glR when the
                      knock is between two rivals (they catch a slide a touch gives them as a driver who knows it is coming: without it a field
                      of rivals rubbing in a narrow track spun and hit the barriers several times a race); back in glT s (the reference video's
                      hard knocks: the car straight again in 0.5-0.7 s)
       slT            the time the tyres take to scrub a push sideways (x SL_T: 0.17 s at 100 km/h)
       wI             how much of the knock's yaw rate the car keeps when its grip goes (wI x the grip lost, all of it from 1 / wI on)
     Simulacija: as the simulators (every car its real weight, a little bounce, a firm rub, the full turn, a hard tap on a rear quarter slides a car round
     some 35 deg, as the reference video's hard knocks (30-40 deg); two rivals rubbing lose half as much grip). Arkadna:
     as the arcade games (the player's car 1.7x, bouncy, slippery flanks, the player turned half as much and hardly ever spun, the rivals
     spun more easily). Mehka: soft contact (little bounce, little turn, hard to spin: rubbing is racing). Kaskaderska: the crash games
     (bouncy, a hard rub, half as much turn again, spins easily, the rivals among themselves too, the grip back late). Realistična (real,
     the sixth choice, cv 6; in the row right after Simulacija): as a real crash (docs/trki-realizem.md, »Zasnova prototipa Realistična«):
     Simulacija's numbers, but the bounce by the sources (between cars e1 0.03 over eV 10 m/s: 0.15-0.35 at 7-16 km/h, 0.05-0.2 at 25-60, the
     cars part at 3-10 km/h from 100 km/h up; the barrier wall.e0 0.36 over wall.eV 4.5 m/s: the same 0.15-0.35 at 7-16 km/h, from 50 km/h
     up as before; fizika-4, tools/trki/preverjanje/krog-27-11/f4), and four things more, only at a touch (every place asks krOn(c)); not for the police chase (c.ck), a truck with
     its trailer (c.tl: the tractor and the trailer's body) nor in the pit lane (c.inPit: the old knock there, the walls, the slide and
     the light things as Simulacija's; a pair with one car outside the rule keeps Simulacija's bounce between the two, kvMake x1, xV); the new physics (phys 'nova') not 1 and 2 (kTake gives it the push before, its step is its own),
     at the barrier the push without 3's grip; never online (the game sends no version there: the default):
       1 the turn anywhere on the car (kTakeR): each axle's slip by the mean lever, (a + b) / 2; the grip goes as Simulacija's, and when both
         axles are pushed past aH2 (all of it aS2 further: a hard knock in the middle) or the nose more than the tail and past aHf (aSf:
         a knock on the nose); the knock's yaw rate goes to the car as far as its grip goes (wI), at every knock, up to wMax rad/s, the rest to
         the attitude kick as Simulacija's; the grip back in glT x 1 to 1 + glX s (the harder pushed axle's slip from 0.3 to 0.9)
       2 the slide after a knock (stepCS, kSlideR): a push across past max(sl0 m/s, slA of the speed) (all of it at twice that), or a car
         without its grip, slides on at CRASH.slide g; a smaller one the tyres scrub as Simulacija's
       3 the barrier (wallR; a corner closing faster than wall.v0 m/s, slower a car leaning on it: as Simulacija's): a rigid body's push with
         all of its turn, at a point among the corners that bear (those within the crush, wall.face x the closing speed, wall.cr0 to wall.cr1 m,
         of the deepest), its lever x wall.arm; the bounce wall.e0 down to wall.e1 in a hard knock (falling over wall.eV m/s, none under
         wall.eT), the rub wall.mu at that point; the grip by 1's rule
       4 a light thing (propCarHit, debrisHit): the car gets the push back of what the thing got (kTake: no share of its speed, no twitch), at the
         contact (the car's turn with it), and the two never leave with more energy than they came with (propPush, fizika-5) */
  const KV = {
    sim: { pm: 1, e0: 0.3, e1: 0.12, eV: 4, eT: 0.5, mu: 0.35, muL: 0.4, muV: 0.5, yaw: 1, yawP: 1, aH: 0.1, aS: 0.06, glP: 1, glA: 1, glR: 0.5, glT: 0.6, slT: 1, wI: 3 },
    arc: { pm: 1.7, e0: 0.4, e1: 0.2, eV: 5, eT: 0.5, mu: 0.15, muL: 0, muV: 0.6, yaw: 1, yawP: 0.5, aH: 0.1, aS: 0.06, glP: 0.25, glA: 1.3, glR: 0.5, glT: 0.8, slT: 0.7, wI: 3 },
    soft: { pm: 1, e0: 0.15, e1: 0.06, eV: 4, eT: 0.8, mu: 0.2, muL: 0.2, muV: 0.6, yaw: 0.6, yawP: 1, aH: 0.15, aS: 0.12, glP: 1, glA: 1, glR: 0.5, glT: 0.7, slT: 0.8, wI: 2 },
    stunt: { pm: 1, e0: 0.4, e1: 0.2, eV: 6, eT: 0.5, mu: 0.5, muL: 0.6, muV: 0.3, yaw: 1.5, yawP: 1, aH: 0.06, aS: 0.04, glP: 1, glA: 1, glR: 1, glT: 1.3, slT: 1.2, wI: 4 },
    real: { pm: 1, e0: 0.3, e1: 0.03, eV: 10, eT: 0.5, mu: 0.35, muL: 0.4, muV: 0.5, yaw: 1, yawP: 1, aH: 0.1, aS: 0.06, glP: 1, glA: 1, glR: 0.5, glT: 0.6, slT: 1, wI: 3,   // (Realistična: Simulacija's numbers but a hard knock's bounce (e1, eV),
      aH2: 0.22, aS2: 0.1, aHf: 0.3, aSf: 0.15, wMax: 9, glX: 1, sl0: 3, slA: 0.1, wall: { v0: 1.5, e0: 0.36, e1: 0.05, eV: 4.5, eT: 0.5, mu: 0.35, arm: 0.55, face: 0.06, cr0: 0.03, cr1: 0.5 } }   // then its own)
  };
  // the versions by their number (TX.cv; the settings' crV + 1): new ones go at the end, a number once given stays (the settings keep it, the
  // tests and the renderer ask for Stara as 5). The order of the choices on the page is its own (index.html: Realistična after Simulacija)
  const KV_IDS = [null, 'sim', 'arc', 'soft', 'stunt', 'old', 'real'], KV_DEF = 'sim';
  let KC = null;   // (the knock in use: the version's numbers with the settings over them, its id on it (KC.id); null: the old knock)
  let KR = false;   // (Realistična is the version in use, KC.id === 'real': kept beside KC to be asked cheaply, krOn: the knock (kTake), the slide (stepCS), the walls (wallCollide), the props and the loose parts (propCarHit, debrisHit); set wherever KC is)
  // Realistična's rules for this car (the one question of all four places): not in the run from the police (c.ck: crashCollide's contacts, its own grip),
  // not a truck with its trailer (c.tl: the tractor and, tlMake, the trailer's body) and not in the pit lane (c.inPit: the old knock there, carCollide)
  const krOn = (c) => KR && !c.ck && !c.tl && !c.inPit;
  function kvMake() {
    const id = TX.cv != null && KV_IDS[TX.cv] ? KV_IDS[TX.cv] : KV_DEF; if (id === 'old') return null;
    const K = Object.assign({ id, fx: 1 }, KV[id]);
    if (id === 'real') { K.x1 = KV.sim.e1; K.xV = KV.sim.eV; }   // (a pair with a car outside the rule, krOn: Simulacija's bounce, kCollide)
    if (TX.cPm != null) K.pm = TX.cPm; if (TX.cE != null) { K.e0 *= TX.cE; K.e1 *= TX.cE; if (K.x1 != null) K.x1 *= TX.cE; } if (TX.cMu != null) K.mu = TX.cMu;
    if (TX.cYaw != null) K.yaw = TX.cYaw; if (TX.cGl != null) { K.glP *= TX.cGl; K.glA *= TX.cGl; } if (TX.cSl != null) K.slT = TX.cSl; if (TX.cFx === 0) K.fx = 0;
    return K;
  }
  function setTest(o) { for (const k in TX) { const v = o && o[k]; TX[k] = typeof v === 'number' && Number.isFinite(v) ? v : null; } KC = kvMake(); KR = !!KC && KC.id === 'real'; }
  KC = kvMake(); KR = !!KC && KC.id === 'real';
  const txv = (k, cs, nv, c) => TX[k] != null ? TX[k] : c.phys === 'nova' ? nv : cs;   // (a rival's setting: asked for, else by its physics)
  function setCrash(o) { XR.roll = o && +o.roll ? 1 : 0; XR.bump = o && +o.bump ? 1 : 0; XR.ai = o && +o.ai ? 1 : 0; XR.handle = o && +o.handle ? 1 : 0; XR.glass = o && +o.glass ? 1 : 0; }
  // Razbijanje · nov način: poškodbe vplivajo na vožnjo (xHandle; damage on). A crushed front corner pulls the car to its side (a bent
  // track rod: up to 0.05 of the lock, as a tyre going down pulls 0.03)
  // Razbijanje · nov način: odboji (xBump; off: carCollide as before). A knock turns the car it hits as hard as its impulse says (no damping
  // of the turn) and its grip goes for a moment (xgl, fading over 0.9 s: the travel no longer follows the nose), more when hit behind its
  // middle: a tap on a rear quarter spins it
  // Razbijanje · nov način: agresivni AI (xAi; off: aiControl as before). A third of the rivals (by id) are on the attack four seconds in
  // twelve: they aim at the rear quarter of the car 3-22 m ahead of them (within 5 m across) instead of their line
  function xRamTarget(c, race) {
    if ((c.id * 7) % 3 !== 0 || ((race.time || 0) + c.id * 3.7) % 12 > 4 || c.finished || race.cars.indexOf(c) < 0 || race.isOut(c)) return null;   // (a race's own rival: not the safety car, the police or traffic)
    const ch = Math.cos(c.h), sh = Math.sin(c.h), T = race.track; let best = null, bd = 22;
    for (const o of race.cars) { if (o === c || o.rl || o.inPit || o.finished || o.air || o.fall || o.speed < 6 || race.isOut(o) || (o.q && Math.abs(o.q.d) > (T.w || 6))) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * ch + dz * sh, l = -dx * sh + dz * ch; if (f < 3 || f > bd || Math.abs(l) > 5) continue; bd = f; best = o; }
    if (!best) return null;
    const oh = Math.cos(best.h), os = Math.sin(best.h), rq = -best.m.len * 0.35, sq = ((c.id + best.id) % 2 ? 1 : -1) * best.m.wid * 0.35;
    return [best.x + oh * rq - os * sq, best.z + os * rq + oh * sq];
  }
  function xRollStart(c, dir, imp) {
    if (!XR.roll || c.rl || c.net || c.air || !(imp > 9)) return;
    const K = c.xrK; if (K && Math.hypot(c.x - K.x, c.z - K.z) < 4) return;   // (the same crash: one chance)
    const n = K ? K.n + 1 : 1; c.xrK = { x: c.x, z: c.z, n };   // (in an object: the golden references digest only the plain fields)
    if (((Math.imul((n * 2246822519 + (c.id | 0) * 3266489917) | 0, 668265263) >>> 0) % 1000) >= XROLL.p * 1000) return;
    const turns = imp > 15 ? 2 : 1;
    c.rl = { t: 0, T: 0.78 + 0.4 * turns, turns, dir: dir < 0 ? -1 : 1, H: 0.5 + 0.35 * turns + Math.min(0.6, (imp - 9) * 0.05), k: 0 };
  }
  const _bk = { dy: 0, sl: 0 }, _bk2 = { sl: 0, nx: 0, nz: 0 };
  // the new map's ground under a car (track.ground2): its height, slope and bend over a crest at its middle and 1 m each way. On the motocross
  // (track.rough2) the ground under its wheels instead: the body's height from its axles (it bridges the whoops' troughs, rides over a crest), its
  // pitch and the crest's bend over the wheelbase, its roll from the ground left and right (a berm: c.mxSl, the way across c.mxBx/mxBz, as a bank)
  function nvGround(c, trk) {
    const c2 = Math.cos(c.h), s2 = Math.sin(c.h), yR = c.y, g0 = trk.ground2(c.x, c.z, yR); c.mxSl = 0;
    if (trk.rough2 && trk.rough2(c.x, c.z)) { const L = Math.max(1, c.m.len * 0.3), W = Math.max(0.7, c.m.wid * 0.42), gF = trk.ground2(c.x + c2 * L, c.z + s2 * L, yR), gB = trk.ground2(c.x - c2 * L, c.z - s2 * L, yR), gl = trk.ground2(c.x + s2 * W, c.z - c2 * W, yR), gr = trk.ground2(c.x - s2 * W, c.z + c2 * W, yR);
      c.roadY += Math.max(g0, (gF + gB) / 2); c.gradeNow += (gF - gB) / (2 * L); c.curvNow += (gF - 2 * g0 + gB) / (L * L); const sl = (gl - gr) / (2 * W); if (Math.abs(sl) > 0.03) { c.mxSl = sl; c.mxBx = s2; c.mxBz = -c2; } return; }
    const g1 = trk.ground2(c.x + c2, c.z + s2, yR), g2 = trk.ground2(c.x - c2, c.z - s2, yR); let dF = g1 - g0, dB = g0 - g2; c.roadY += g0;
    // (a step: the ground up or down by more than NV_STEP in the metre, steeper than any of the map's ways (its jumps' drops 0.7 m at most), so the
    // edge of a deck, a bridge or a platform; not a slope. Climbed, or the car right before it, neither its slope nor a crest of it: it never
    // throws the car up (the user, 4. 11. 2026, »skoči tam, kjer smo naredili most«: up the edge of HOME's bridge 6-14 m into the air). An edge
    // ahead of a car on the level: off it with the slope it is on, then falling (not slammed down with half the step's slope))
    if (dF < -NV_STEP && Math.abs(dB) <= NV_STEP) { c.gradeNow += dB; c.curvNow += dF - dB; return; }
    const sF = Math.abs(dF) > NV_STEP, sB = Math.abs(dB) > NV_STEP; if (sB) dB = sF ? 0 : dF; if (sF) dF = sB ? 0 : dB;
    c.gradeNow += (dF + dB) / 2; c.curvNow += dF - dB;
  }   // (Track.bankAt output; _bk2: the new map's banked bend, track.bank2)
  const NV_STEP = 0.9;   // (m in the metre each way: nvGround's step)
  // the hills behind the barrier line (Track.hill; Chapman's Peak): the ground under a car's wheels there (none on the road's side of the barrier line:
  // a car that never comes past it drives as before), the car's height the wheels' mean, its tilt (c.hl: lat, lon, the ground's rise in the metre
  // to the car's right and ahead; the pull down the slope in the steps, the tilt in the renderer). c.hl only on a track with hills
  // (HILL_DIG: def.hills' digits; HILL_REM: closer to the limit than this a corner's speed into the hill is all taken (the last of an even stop:
  // twice its rate for a step); HILL_YAW: the share of a wall's turn (CSK.wallYaw) the soft limit gives a car; HILL_MU: its scrape along the slope;
  // HILL_OUT: beside a side road, farther past its soft limit than this a corner has come round into the hill (softStop))
  const HILL_DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', HILL_REM = 0.001, HILL_YAW = 1, HILL_MU = 0.2, HILL_OUT = 0.5;
  function hillY(H, si, i, o) {   // (the ground o m past the barrier line, side si, sample i: between the points read; past the last one on up as before it)
    const D = H.d, K = H.k, y = H.y[si], b = i * K;
    if (o <= D[0]) return y[b] * o / D[0];
    let j = 1; while (j < K - 1 && o > D[j]) j++;
    return y[b + j - 1] + (y[b + j] - y[b + j - 1]) * (o - D[j - 1]) / (D[j] - D[j - 1]);
  }
  function hillGround(c, trk) {
    const H = trk.hill, q = c.q; if (c.hl) c.hl.on = 0;
    if (q.k >= 0) { if (trk.stubs[q.k].hill) stubHillGround(c, trk, q); return; }   // (in a side road: its own hills, S.hill)
    const a = q.a, b = Math.min(trk.N - 1, a + 1); if (!H.on[0][a] && !H.on[0][b] && !H.on[1][a] && !H.on[1][b]) return;
    const ch = Math.cos(c.h), sh = Math.sin(c.h), tw = c.tw, A = c.m.a, B = c.m.b, t = q.t; let y0 = 0, y1 = 0, y2 = 0, y3 = 0;
    for (let k = 0; k < 4; k++) {   // (the wheels as the steps' wpos: 0, 1 the front left and right, 2, 3 the rear)
      const lx = k < 2 ? A : -B, ly = k & 1 ? tw : -tw, d = q.d + (lx * ch - ly * sh) * q.nx + (lx * sh + ly * ch) * q.nz, si = d > 0 ? 1 : 0, o = Math.abs(d) - (si ? q.br : q.bl);
      if (o <= 0) continue;
      const y = (H.on[si][a] ? hillY(H, si, a, o) * (1 - t) : 0) + (H.on[si][b] ? hillY(H, si, b, o) * t : 0);
      if (k === 0) y0 = y; else if (k === 1) y1 = y; else if (k === 2) y2 = y; else y3 = y;
    }
    if (!(y0 || y1 || y2 || y3)) return;
    const hl = c.hl || (c.hl = { on: 0, lat: 0, lon: 0 });
    hl.on = 1; hl.lat = (y1 + y3 - y0 - y2) / (4 * tw); hl.lon = (y0 + y1 - y2 - y3) / (2 * (A + B)); c.roadY += (y0 + y1 + y2 + y3) / 4;
  }
  // the soft limit up a hill (Track.hill.lim; wallCollide: a corner past the barrier line on a hill, at wx, wz from the car's middle): no wall
  // there. The corner's speed into the hill is taken away so that it stops at the limit at the latest, at an even rate from where it is: its
  // speed squared over twice the way left (the softest stop the slope leaves room for), never more; past the limit it is put back onto it, its
  // speed into the hill gone, no bounce. The limit's line in the world (Track.hill.lx, lz) between the samples round the corner: on a bend, far
  // from the road's middle, the road's own frame would tilt it. A rockfall net catches a car this way (the limit is short of it). The pull back
  // down is the slope's (hillGround). No knock, no damage, no puncture, no wall's scrape (hitWall): only the slope's own along it (HILL_MU)
  function hillSoft(c, trk, q, si, wx, wz, dt, far) {   // (far: as softStop; a corner in a side road's mouth out of it past the barrier line, HILL_OUT: one come out of the side road farther up the hill than this limit, the side road's own, the nearer one)
    return softStop(c, hillLine(trk, q, si, _hlA), wx, wz, dt, far || Infinity);
  }
  // the soft limit's line round a corner, in L: a point on it, then the way into the hill square to it. The road's (Track.hill): between its
  // samples round q.a; a side road's (S.hill): along its samples (q.kj, the segment the corner is on), into the hill along u on that side
  function hillLine(trk, q, si, L) {
    const H = trk.hill, a = Math.min(q.a, trk.N - 2), X = H.lx[si], Z = H.lz[si], ex = X[a + 1] - X[a], ez = Z[a + 1] - Z[a], el = Math.hypot(ex, ez) || 1;
    let nx = -ez / el, nz = ex / el; if ((nx * q.nx + nz * q.nz) * (si ? 1 : -1) < 0) { nx = -nx; nz = -nz; }   // (into the hill, square to the limit's line)
    L[0] = X[a]; L[1] = Z[a]; L[2] = nx; L[3] = nz; return L;
  }
  function stubHillLine(S, q, si, L) {
    const H = S.hill, a = Math.min(q.kj, S.n - 2), X = H.lx[si], Z = H.lz[si], ex = X[a + 1] - X[a], ez = Z[a + 1] - Z[a], el = Math.hypot(ex, ez) || 1;
    let nx = -ez / el, nz = ex / el; if ((nz * q.kx - nx * q.kz) * (si ? 1 : -1) < 0) { nx = -nx; nz = -nz; }
    L[0] = X[a]; L[1] = Z[a]; L[2] = nx; L[3] = nz; return L;
  }
  // roadHill: a corner past the road's barrier line where its hill is (Track.hill, the samples round q.a): its side (0 left, 1 right), else -1
  const roadHill = (trk, q) => { const H = trk.hill, si = q.d > 0 ? 1 : 0; return Math.abs(q.d) > (si ? q.br : q.bl) && (H.on[si][q.a] || H.on[si][Math.min(trk.N - 1, q.a + 1)]) ? si : -1; };
  const _hlA = [0, 0, 0, 0], _hlB = [0, 0, 0, 0], softRoom = (c, L, wx, wz) => (L[0] - c.x - wx) * L[2] + (L[1] - c.z - wz) * L[3];   // (softRoom: the way a corner at wx, wz from the car's middle has left to the line; past it, less than 0)
  // the ground under a car's wheels past a side road's limit across on a hill beside it (S.hill; hillGround with the car's middle in the side
  // road): as the road's, each wheel's u and t along the side road from the car's; none within the road's barrier lines (near the junction)
  function stubHillGround(c, trk, q) {
    const S = trk.stubs[q.k], H = S.hill, n = S.n, ch = Math.cos(c.h), sh = Math.sin(c.h), tw = c.tw, A = c.m.a, B = c.m.b; let y0 = 0, y1 = 0, y2 = 0, y3 = 0;
    for (let k = 0; k < 4; k++) {
      const lx = k < 2 ? A : -B, ly = k & 1 ? tw : -tw, ox = lx * ch - ly * sh, oz = lx * sh + ly * ch;
      if (!q.deep) { const d = q.d + ox * q.nx + oz * q.nz; if (Math.abs(d) <= (d > 0 ? q.br : q.bl)) continue; }
      const u = q.u - ox * q.kz + oz * q.kx, t = q.st + ox * q.kx + oz * q.kz, si = u > 0 ? 1 : 0, o = Math.abs(u) - (trk.stubHw(S, t, u) + S.lim);
      if (o <= 0 || t >= S.L - 0.5) continue;
      const f = Math.max(0, t / SR.ds), j = Math.min(n - 2, Math.floor(f)), w = Math.min(1, f - j);
      const y = (H.on[si][j] ? hillY(H, si, j, o) * (1 - w) : 0) + (H.on[si][j + 1] ? hillY(H, si, j + 1, o) * w : 0);
      if (k === 0) y0 = y; else if (k === 1) y1 = y; else if (k === 2) y2 = y; else y3 = y;
    }
    if (!(y0 || y1 || y2 || y3)) return;
    const hl = c.hl || (c.hl = { on: 0, lat: 0, lon: 0 });
    hl.on = 1; hl.lat = (y1 + y3 - y0 - y2) / (4 * tw); hl.lon = (y0 + y1 - y2 - y3) / (2 * (A + B)); c.roadY += (y0 + y1 + y2 + y3) / 4;
  }
  // the even stop of hillSoft: the limit's line L (hillLine). A corner more than far past it has not come up the slope but round into the hill
  // from its side (by a side road's mouth, from the road over its barrier line: far past the side road's limit at once): false, the limits as
  // without the hill (the nearer one), not put back the metres onto this one
  function softStop(c, L, wx, wz, dt, far) {
    const nx = L[2], nz = L[3], rem = softRoom(c, L, wx, wz);   // (the way left to the limit; past it, less than 0)
    if (rem < -far) return false;
    if (rem < 0) { c.x += nx * rem; c.z += nz * rem; }
    const vIn = (c.vx - c.w * wz) * nx + (c.vz + c.w * wx) * nz;
    if (vIn <= 0) return true;
    const dv = rem <= HILL_REM ? vIn : Math.min(vIn, vIn * vIn / (2 * rem) * dt), M = c.m.mass, wy = CSK.wallYaw * HILL_YAW;
    const rn = wx * nz - wz * nx, J = dv / (1 / M + rn * rn / c.I * wy);   // (out of the hill, at the corner)
    c.vx -= J * nx / M; c.vz -= J * nz / M; c.w -= rn * J / c.I * wy;
    const tx = -nz, tz = nx, rt = wx * tz - wz * tx, vt = (c.vx - c.w * wz) * tx + (c.vz + c.w * wx) * tz;   // (the scrape along the slope)
    const Jt = clamp(-vt / (1 / M + rt * rt / c.I * wy), -HILL_MU * J, HILL_MU * J);
    c.vx += Jt * tx / M; c.vz += Jt * tz / M; c.w += rt * Jt / c.I * wy;
    return true;
  }

  /* ---------------------------------------------------------------------
     THE SEMI-TRAILER (model.trailer: the TITAN CISTERNA, docs/titan-cisterna.md): a body of its own on the tractor's fifth wheel. c.tl
     is a car to the walls and to the other cars (wallCollide, carCollide: x, z, h the middle of its box, vx, vz, w, m, I, corners and
     circles along its whole length); the kingpin a joint: the trailer's point and the fifth wheel's kept together, their speeds made one.
     Its axle group one tyre: across, a soft grip (the slip angle a side force takes: TLK.ck) up to mu x its load, less what its brakes
     take of the grip (the friction ellipse); along, its brakes (the tractor's pedal) and the rolling. Each step (Car.step, after the
     tractor's own): its forces, then the tyre and the joint solved together in TLK.it rounds of impulses, then it turns and is put back on
     the kingpin. The tractor takes the joint's push: the new physics in full (its tyres answer it); the classic one (a drift law, not
     free tyres) as a free body there too, its two axles holding their speed across (as stepCS left it) with what grip their load (its own,
     the kingpin's) leaves past its own corner and its brakes or drive: solved with the kingpin round by round (tlHold*). What they could
     not hold is a slide (cSx / cSz, stepCS scrubs it) and its grip gone for a moment (xgl): the trailer pushing the tail out on the
     brakes in a bend folds the two (the jackknife) up to the stop TLK.lim (the tank against the cab).
     The walls push it like a car's corners (wallCollide over its points) and over a drop's edge it falls on its own, torn off the
     kingpin (fall, as Race._fall: the tractor is then put back with it, Race._tlStep); after the knocks tlJoin puts the kingpin together
     again. Its axle rides the road (in the air over a crest), the kingpin on the fifth wheel: its height and pitch (y, yA, yK, pit).
     model.trailer: { mass (kg, full), len, wid, ht (m), f (its front ahead of the kingpin), ax (its axles, x from the kingpin: < 0),
       kp ([x, y] the fifth wheel on the tractor from its middle, its height), rw (the wheels' radius), mu (its tyres' grip), brk (its
       brakes, m/s^2 at full pedal), look (the renderer's, js/render.js) }
     --------------------------------------------------------------------- */
  // it: rounds of the solve; ck: the tyres' cornering stiffness (N/rad a N of load); roll: the rolling drag (share of its weight); cd: the
  // air's (N per (m/s)^2); lim: the fold (rad); hold: the classic tractor's tyres' grip against the kingpin's push across (g on their
  // load); glT: how long its grip stays gone once they let go (s); fallT: a fall (s, as Race._fall); rMin: the tractor's tightest path (m,
  // stepCS: its tail must follow it)
  const TLK = { it: 8, ck: 9, roll: 0.008, cd: 2.2, lim: 1.45, hold: 1.45, glT: 0.6, fallT: 1.6, rMin: 11 };
  function tlDefBad(D) {
    if (!isObj(D)) return 'trailer: an object';
    const ok = isNum(D.mass, 500, 40000) && isNum(D.len, 4, 16) && isNum(D.wid, 1.5, 2.6) && isNum(D.ht, 1, 4.5) && isNum(D.f, 0, 3) && isNum(D.rw, 0.25, 0.7)
      && isNum(D.mu, 0.5, 2.5) && isNum(D.brk, 0, 14) && Array.isArray(D.ax) && D.ax.length >= 1 && D.ax.length <= 4 && D.ax.every(x => isNum(x, -D.len + D.f + 0.3, -1))
      && Array.isArray(D.kp) && D.kp.length === 2 && isNum(D.kp[0], -4, 0) && isNum(D.kp[1], 0.5, 1.6) && (D.look == null || isObj(D.look));
    if (!ok) return 'trailer: { mass, len, wid, ht, f, ax [x < 0 ...], kp [x, y], rw, mu, brk, look }';
    if (D.next == null) return '';
    // the road train's second tank (docs/zrcalni-vlak.md): on the dolly's fifth wheel, kp[0] behind the first kingpin; dax the dolly's axles
    // (rigid to the first tank: a B-dolly), lim its fold against the first tank
    const N = D.next, b = isObj(N) ? tlDefBad(Object.assign({}, N, { kp: [-1, Array.isArray(N.kp) ? N.kp[1] : NaN], next: null })) : 'an object';
    if (b) return 'trailer.next: ' + b;
    const k = N.kp[0], ok2 = isNum(k, -D.len - 4, -(D.len - D.f)) && Array.isArray(N.dax) && N.dax.length >= 1 && N.dax.length <= 3 && N.dax.every(x => isNum(x, k - 2, k + 2))
      && (N.lim == null || isNum(N.lim, 0.3, TLK.lim));
    return ok2 ? '' : 'trailer.next: { mass, len, wid, ht, f, ax, kp [x behind the first kingpin, y], dax [the dolly\'s axles], lim, rw, mu, brk, look }';
  }
  function tlMake(c, D2, P) {
    const D = D2 || c.m.trailer, L = D.len, W = D.wid, xa = D.ax.reduce((s, v) => s + v, 0) / D.ax.length, cx = D.f - L / 2;
    const T = { tl: true, D, id: c.id, x: 0, z: 0, h: 0, vx: 0, vz: 0, w: 0, y: 0, vy: 0, px: 0, pz: 0, ph: 0, py: 0,
      m: { mass: D.mass, len: L, wid: W, a: L / 2, b: L / 2, kI: Math.sqrt((L * L + W * W) / 12) }, I: D.mass * (L * L + W * W) / 12,
      cx, xa: xa - cx, axS: cx / xa,   // (the box's middle from the kingpin, < 0; the axles' middle from the box's; the axles' share of its weight)
      back: -D.kp[0] + L - D.f - c.m.len / 2, kd2: xa * xa,   // (the AI's: its tail past the tractor's own, straight behind (m); the kingpin to the axles, squared: how far in it cuts a bend)
      rel: 0, yA: 0, vyA: 0, airA: 0, yK: 0, pit: 0, slide: 0, fold: 0, fall: null, torn: 0,
      q: { i: -1 }, qa: { i: -1 }, corners: [], circles: [], rad: W * 0.5 + 0.02, phys: 'nova', dmgMode: 0, dmg: 0, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0],
      isPlayer: c.isPlayer, net: false, air: 0, xgl: 0, fuelKg: 0, inPit: false, pitWant: false, pitG: false, speed: 0, csKc: 0,
      hitWall: 0, hitCar: 0, fxCar: 0, fxWall: 0, fxQ: 0, contactX: 0, contactZ: 0, wallX: 0, wallZ: 0 };
    for (let k = 0; k <= 4; k++) { const x = L / 2 - L * k / 4; T.corners.push([x, -W / 2], [x, W / 2]); }   // (its sides' points: the walls touch it all along)
    const sp = L - W, n = Math.ceil(sp / (0.9 * T.rad)) + 1;
    for (let i = 0; i < n; i++) T.circles.push(-sp / 2 + sp * i / (n - 1));
    if (D.lim) T.lim = D.lim;
    if (D.next && !P) tlChain(c, T);
    return T;
  }
  // the road train (model.trailer.next, docs/zrcalni-vlak.md): the second tank T.next on the B-dolly's fifth wheel. The dolly is rigid to the
  // first tank (its two drawbars): its axles are the first tank's too, carrying the second tank's kingpin load; the first tank's tyre sits
  // where its axles and the dolly's carry it (xt, from its middle; its road height stays at its own axles: xa). The second tank is a
  // semi-trailer whose 'tractor' is the first tank: its kp[0] from the first tank's middle (tlPin, tlSnap, tlFold take the first tank as the
  // car); back: the train's tail past the tractor's (the AI, the camera, the grid)
  function tlChain(c, T) {
    const N = T.D.next, kx = N.kp[0], T2 = tlMake(c, Object.assign({}, N, { kp: [kx - T.cx, N.kp[1]], kp0: kx, next: null }), T);
    const w1 = T.m.mass * T.axS, w2 = T2.m.mass * (1 - T2.axS), xd = N.dax.reduce((s, v) => s + v, 0) / N.dax.length, xo = T.cx / T.axS;
    T.next = T2; T2.par = T; T.k2 = w2;
    // the walls (wallCollide's points): the dolly's on the first tank (rigid to it, its last axle); none on either tank ahead of its kingpin
    // (a push there, about the kingpin, turns it the wrong way: into the wall, harder each step; the cab's and the dolly's points are there)
    const xr = Math.min(...N.dax) - T.cx; T.corners = T.corners.filter(p => p[0] < -T.cx - 0.5); T.corners.push([xr, -T.m.wid / 2], [xr, T.m.wid / 2]);
    T2.corners = T2.corners.filter(p => p[0] < -T2.cx - 0.5);
    T.xt = (w1 * xo + w2 * xd) / (w1 + w2) - T.cx;
    T.back = -T.D.kp[0] - kx + N.len - N.f - c.m.len / 2;
    const xe = T.xt + T.cx, x2 = T2.cx / T2.axS;
    T.kd2 = xe * xe - (kx - xe) * (kx - xe) + x2 * x2;
  }
  // the ground under the second tank's kingpin (the dolly): the first tank's ground line (its kingpin's to its axles') carried on back
  function tlHitchY(P, T) {
    const run = -P.cx / P.axS, yk = P.yK - P.D.kp[1];
    return yk + (P.yA - yk) * -T.D.kp0 / run;
  }
  // the trailer on the kingpin, straight behind (trk: its axles on the road's line behind, as far off it as the kingpin), moving with the tractor
  const _tlQ = { i: -1 };
  function tlPlace(c, trk) {
    const T = c.tl; if (!T) return;
    const D = T.D, ch = Math.cos(c.h), sh = Math.sin(c.h), kx = c.x + D.kp[0] * ch, kz = c.z + D.kp[0] * sh;
    let h = c.h;
    if (trk && trk.N) {
      const q = trk.query(kx, kz, c.q && c.q.i >= 0 ? c.q.i : -1, _tlQ), back = T.cx / T.axS;   // (back: the axles' middle from the kingpin, < 0)
      let s = q.s + back; if (!trk.open) s = ((s % trk.len) + trk.len) % trk.len;
      if (Number.isFinite(s) && s >= 0 && Math.abs(q.d || 0) < trk.w + 6) {
        const i = trk.idx(s), d = q.d || 0, a = Math.atan2(kz - (trk.pz[i] + trk.nz[i] * d), kx - (trk.px[i] + trk.nx[i] * d));
        if (Math.abs(wrapPi(a - c.h)) < TLK.lim * 0.8) h = a;
      }
    }
    T.h = T.ph = h; T.rel = wrapPi(h - c.h); T.x = T.px = kx + Math.cos(h) * T.cx; T.z = T.pz = kz + Math.sin(h) * T.cx;
    const v = (c.vx || 0) * Math.cos(h) + (c.vz || 0) * Math.sin(h); T.vx = Math.cos(h) * v; T.vz = Math.sin(h) * v; T.w = 0;
    T.fall = null; T.torn = 0; T.air = 0; T.vy = 0; T.vyA = 0; T.airA = 0; T.fold = 0; T.slide = 0; T.xgl = 0;
    T.yK = (c.y || 0) + D.kp[1]; T.yA = c.y || 0; T.y = T.py = c.y || 0; T.pit = 0; T.q.i = -1; T.qa.i = -1;
    if (T.next) tl2Place(c, T, T.next, trk);
  }
  // the road train's second tank (tlChain) on the dolly's fifth wheel behind the first one (P), straight behind along the road
  function tl2Place(c, P, T, trk) {
    const D = T.D, kx = P.x + D.kp[0] * Math.cos(P.h), kz = P.z + D.kp[0] * Math.sin(P.h), lim = T.lim || TLK.lim;
    let h = P.h;
    if (trk && trk.N) {
      const q = trk.query(kx, kz, c.q && c.q.i >= 0 ? c.q.i : -1, _tlQ), back = T.cx / T.axS;
      let s = q.s + back; if (!trk.open) s = ((s % trk.len) + trk.len) % trk.len;
      if (Number.isFinite(s) && s >= 0 && Math.abs(q.d || 0) < trk.w + 6) {
        const i = trk.idx(s), d = q.d || 0, a = Math.atan2(kz - (trk.pz[i] + trk.nz[i] * d), kx - (trk.px[i] + trk.nx[i] * d));
        if (Math.abs(wrapPi(a - P.h)) < lim * 0.8) h = a;
      }
    }
    T.h = T.ph = h; T.rel = wrapPi(h - P.h); T.x = T.px = kx + Math.cos(h) * T.cx; T.z = T.pz = kz + Math.sin(h) * T.cx;
    const v = (P.vx || 0) * Math.cos(h) + (P.vz || 0) * Math.sin(h); T.vx = Math.cos(h) * v; T.vz = Math.sin(h) * v; T.w = 0;
    T.fall = null; T.torn = 0; T.air = 0; T.vy = 0; T.vyA = 0; T.airA = 0; T.fold = 0; T.slide = 0; T.xgl = 0;
    T.yA = P.yA; T.yK = tlHitchY(P, T) + D.kp[1]; T.y = T.py = P.yA; T.pit = 0; T.q.i = -1; T.qa.i = -1;
  }
  // a recorded or a friend's trailer (the replay, the network): its angle to the tractor rel, put on the kingpin, no physics. Posed where the
  // tractor is shown (nothing to draw between two poses: the previous one this one), moving with it, never falling; trk: its axles on the
  // road under them (their own search, _qp: T.q and T.qa stay as they were, a friend's never searched: the AI and the traffic see its tractor)
  function tlPose(c, rel, trk, rel2) {
    const T = c.tl; if (!T) return;
    const D = T.D, r = clamp(rel || 0, -TLK.lim, TLK.lim), h = c.h + r, kx = c.x + D.kp[0] * Math.cos(c.h), kz = c.z + D.kp[0] * Math.sin(c.h);
    T.h = T.ph = h; T.rel = r; T.x = T.px = kx + Math.cos(h) * T.cx; T.z = T.pz = kz + Math.sin(h) * T.cx; T.fall = null;
    T.vx = c.vx || 0; T.vz = c.vz || 0; T.w = c.w || 0; T.vy = T.vyA = 0; T.air = T.airA = 0;
    let yA = c.y || 0;
    if (trk && trk.N) {
      if (!T._qp) Object.defineProperty(T, '_qp', { value: { i: -1 }, enumerable: false });
      const ax = T.x + Math.cos(h) * T.xa, az = T.z + Math.sin(h) * T.xa, q = trk.query(ax, az, T._qp.i >= 0 ? T._qp.i : c.q && c.q.i >= 0 ? c.q.i : -1, T._qp);
      if (trk.hasElev) { yA = trk.elevAt(q.s, _elv).y; if (q.k >= 0 && q.fb > 0) yA = q.y; }
      if (trk.ground2) yA += trk.ground2(ax, az, yA);
      if (!Number.isFinite(yA)) yA = c.y || 0;
    }
    T.yA = yA; tlSnap(c, T); T.py = T.y;
    if (T.next) tl2Pose(c, T, T.next, rel2, trk);
  }
  // the second tank posed (the replay, the network): its angle to the first one rel, on the dolly's fifth wheel, no physics
  function tl2Pose(c, P, T, rel, trk) {
    const D = T.D, lim = T.lim || TLK.lim, r = clamp(rel || 0, -lim, lim), h = P.h + r, kx = P.x + D.kp[0] * Math.cos(P.h), kz = P.z + D.kp[0] * Math.sin(P.h);
    T.h = T.ph = h; T.rel = r; T.x = T.px = kx + Math.cos(h) * T.cx; T.z = T.pz = kz + Math.sin(h) * T.cx; T.fall = null;
    T.vx = P.vx || 0; T.vz = P.vz || 0; T.w = P.w || 0; T.vy = T.vyA = 0; T.air = T.airA = 0;
    let yA = P.yA;
    if (trk && trk.N) {
      if (!T._qp) Object.defineProperty(T, '_qp', { value: { i: -1 }, enumerable: false });
      const ax = T.x + Math.cos(h) * T.xa, az = T.z + Math.sin(h) * T.xa, hi = T._qp.i >= 0 ? T._qp.i : P._qp && P._qp.i >= 0 ? P._qp.i : c.q && c.q.i >= 0 ? c.q.i : -1, q = trk.query(ax, az, hi, T._qp);
      if (trk.hasElev) { yA = trk.elevAt(q.s, _elv).y; if (q.k >= 0 && q.fb > 0) yA = q.y; }
      if (trk.ground2) yA += trk.ground2(ax, az, yA);
      if (!Number.isFinite(yA)) yA = P.yA;
    }
    T.yA = yA; tlSnap(P, T); T.py = T.y;
  }
  // the kingpin's joint: the impulse J (on the trailer at the kingpin, -J on the tractor's fifth wheel, both free bodies) that makes the
  // two points' speeds one; the trailer's and the tractor's speeds updated
  function tlPin(c, T) {
    const D = T.D, ch = Math.cos(c.h), sh = Math.sin(c.h), ct = Math.cos(T.h), st = Math.sin(T.h);
    const m = T.m.mass, I = T.I, rKx = -T.cx * ct, rKz = -T.cx * st;   // (the kingpin from the trailer's middle)
    const mc = c.m.mass + (c.fuelKg || 0), Ic = c.I * mc / c.m.mass, rFx = D.kp[0] * ch, rFz = D.kp[0] * sh;   // (the fifth wheel from the tractor's middle)
    const vrx = (T.vx - T.w * rKz) - (c.vx - c.w * rFz), vrz = (T.vz + T.w * rKx) - (c.vz + c.w * rFx);
    const a = 1 / m + rKz * rKz / I + 1 / mc + rFz * rFz / Ic, b = -rKx * rKz / I - rFx * rFz / Ic, d = 1 / m + rKx * rKx / I + 1 / mc + rFx * rFx / Ic;
    const det = a * d - b * b; if (!(det > 1e-14)) return;
    const Jx = -(d * vrx - b * vrz) / det, Jz = -(a * vrz - b * vrx) / det;
    T.vx += Jx / m; T.vz += Jz / m; T.w += (rKx * Jz - rKz * Jx) / I;
    c.vx -= Jx / mc; c.vz -= Jz / mc; c.w -= (rFx * Jz - rFz * Jx) / Ic;
  }
  // the classic tractor's two axles (x = +a, -b) against the joint's push across: each holds its speed across (as stepCS left it, v0) with
  // an impulse within what grip its load leaves (TLK.hold x its own share and the kingpin's, less its brakes or drive and its own corner's
  // share: lo, hi); rounds of it with tlPin (tlStep, tlJoin), then tlHoldEnd: what they did not hold a slide (cSx / cSz, stepCS scrubs it),
  // how far past their grip the push was the grip gone for a moment (xgl)
  const _tlH = { vx0: 0, vz0: 0, ux: 0, uz: 0, mc: 1, Ic: 1, x: [0, 0], k: [0, 0], lo: [0, 0], hi: [0, 0], cp: [1, 1], P: [0, 0], v0: [0, 0] };
  function tlHoldSet(c, T, dt) {
    const H = _tlH, M = c.m, L = M.a + M.b, mc = M.mass + (c.fuelKg || 0), ch = Math.cos(c.h), sh = Math.sin(c.h), xk = T.D.kp[0], K = tlKing(c);
    H.vx0 = c.vx; H.vz0 = c.vz; H.ux = -sh; H.uz = ch; H.mc = mc; H.Ic = c.I * mc / M.mass; H.x[0] = M.a; H.x[1] = -M.b;
    const kg = TLK.hold * G * (c.wet || 1) * (c.glassK || 1), own = mc * (c.csAn || 0), lon = mc * Math.abs(c.axF || 0), vt = -c.vx * sh + c.vz * ch;
    for (let i = 0; i < 2; i++) {
      const ld = i ? mc * M.a / L + K * (M.a - xk) / L : mc * M.b / L + K * (xk + M.b) / L;   // (its load: its own share, the kingpin's)
      const cap = kg * Math.max(0, ld), lg = Math.min(cap, lon * (i ? 0.7 : 0.3)), cl = Math.sqrt(cap * cap - lg * lg), ow = own * (i ? M.a : M.b) / L;
      H.lo[i] = Math.min(0, -cl - ow) * dt; H.hi[i] = Math.max(0, cl - ow) * dt; H.cp[i] = Math.max(cap * dt, 1e-6); H.P[i] = 0;
      H.k[i] = 1 / (1 / mc + H.x[i] * H.x[i] / H.Ic); H.v0[i] = vt + c.w * H.x[i];
    }
  }
  function tlHoldIt(c) {
    const H = _tlH;
    for (let i = 0; i < 2; i++) {
      const v = c.vx * H.ux + c.vz * H.uz + c.w * H.x[i], P0 = H.P[i];
      H.P[i] = clamp(P0 - (v - H.v0[i]) * H.k[i], H.lo[i], H.hi[i]);
      const P = H.P[i] - P0; if (P === 0) continue;
      c.vx += H.ux * P / H.mc; c.vz += H.uz * P / H.mc; c.w += P * H.x[i] / H.Ic;
    }
  }
  function tlHoldEnd(c, T) {
    const H = _tlH, lat = (c.vx - H.vx0) * H.ux + (c.vz - H.vz0) * H.uz;
    if (Math.abs(lat) > 1e-9) { c.cSx = (c.cSx || 0) + H.ux * lat; c.cSz = (c.cSz || 0) + H.uz * lat; const sm = Math.hypot(c.cSx, c.cSz); c.cSr = sm > 1e-9 ? (c.vx * c.cSx + c.vz * c.cSz) / sm : null; }
    let g = 0;
    for (let i = 0; i < 2; i++) {   // (the impulse it would have taken to hold past what it could, on its grip: half over, all gone)
      if (H.P[i] > H.lo[i] && H.P[i] < H.hi[i]) continue;
      const v = c.vx * H.ux + c.vz * H.uz + c.w * H.x[i]; g = Math.max(g, Math.abs(v - H.v0[i]) * H.k[i] / (0.5 * H.cp[i]));
    }
    g = Math.min(1, g);
    if (g > 0.02) { c.xgl = Math.max(c.xgl || 0, g); c.xglT = TLK.glT; }
    T.fold = Math.max(T.fold, g);
  }
  // the load the kingpin puts on the tractor's fifth wheel (kg; over its drive axle: its traction, stepCS); none torn off
  const tlKing = (c) => c.tl.fall ? 0 : c.tl.m.mass * (1 - c.tl.axS);
  // a rig's tail behind its tractor's middle (m; the grid, the open road's finish parking): its trailer's, a road train's second tank's (tlChain)
  const tlTail = (M) => { const D = M.trailer, N = D.next; return N ? -D.kp[0] - N.kp[0] + N.len - N.f : D.len - D.f - D.kp[0]; };
  // the trailer's step (Car.step, after the tractor's): see above
  function tlStep(c, dt, trk) {
    const T = c.tl, D = T.D, T2 = T.next;
    T.px = T.x; T.pz = T.z; T.ph = T.h; T.py = T.y; T.isPlayer = c.isPlayer; T.inPit = c.inPit; T.pitWant = c.pitWant; T.pitG = c.pitG; T.boxD = c.boxD;
    if (T2) { T2.px = T2.x; T2.pz = T2.z; T2.ph = T2.h; T2.py = T2.y; T2.isPlayer = c.isPlayer; T2.inPit = c.inPit; T2.pitWant = c.pitWant; T2.pitG = c.pitG; T2.boxD = c.boxD; }
    if (T.fall) { tlFly(T, dt, trk); if (T2) { if (!T2.fall) { T2.fall = { t: 0 }; T2.vy = T.vy; } tlFly(T2, dt, trk); } return; }
    const fresh = T.q.i < 0;   // (just put on the kingpin (tlPlace): moving with the tractor and on the road at its height, whatever set its speed and height since)
    if (fresh) { const v = c.vx * Math.cos(T.h) + c.vz * Math.sin(T.h); T.vx = Math.cos(T.h) * v; T.vz = Math.sin(T.h) * v; T.w = c.w; T.yA = T.y = T.py = c.y || 0; T.vyA = 0; }
    const m = T.m.mass, I = T.I, ct = Math.cos(T.h), st = Math.sin(T.h), rAx = T.xa * ct, rAz = T.xa * st, ax = T.x + rAx, az = T.z + rAz;
    // ---- the road under its axles: the grip, its height ----
    const q = trk.query(ax, az, T.qa.i >= 0 ? T.qa.i : c.q.i, T.qa), sf0 = trk.surface(q), sf = sf0 === 5 && trk.surf2 ? trk.surf2(ax, az, T.yA) : sf0, S = CSSURF[sf] || CSSURF[0];
    let yR = 0, gr = 0, cv = 0; if (trk.hasElev) { const e = trk.elevAt(q.s, _elv); yR = e.y; gr = e.grade; cv = e.curv; if (q.k >= 0 && q.fb > 0) { yR = q.y; gr = q.g; cv = 0; } }
    if (trk.ground2) yR += trk.ground2(ax, az, T.yA);
    if (fresh) T.yA = yR;   // (not launched off the road by a jump to it)
    if (T2) tlRide(T, yR, gr, cv, T.vx * ct + T.vz * st, dt);   // (the road train's: as a car, tlRide)
    else { const yb = T.yA + T.vyA * dt - JUMP_G * dt * dt;   // (over a crest faster than it falls: in the air)
      if (yb <= yR || !(trk.hasElev || trk.ground2)) { T.vyA = (yR - T.yA) / dt; T.yA = yR; T.airA = 0; } else { T.vyA -= JUMP_G * dt; T.yA = yb; T.airA = 1; } }
    if (T.vyA > 30 || T.vyA < -30) T.vyA = clamp(T.vyA, -30, 30);
    const N = m * G * T.axS + (T2 && !T2.fall ? T.k2 * G : 0), mu = T.airA ? 0 : D.mu * S.lat * (c.wet || 1) * (c.glassK || 1) * (trk.snowK && (sf === 5 || sf === 6) ? trk.snowK / (c.wx ? c.wx.r : 1) : 1);
    // ---- its forces: the slope (where the track has it), the rolling and its brakes along it, the air ----
    let vl = T.vx * ct + T.vz * st;
    if (trk.def.gradeForce && !T.airA) { const gH = gr * (ct * (q.tx || 0) + st * (q.tz || 0)), a = -G * gH / Math.sqrt(1 + gH * gH); T.vx += ct * a * dt; T.vz += st * a * dt; vl += a * dt; }
    const Fmax = mu * N, brk = c.locked && !(c.speed > 0.5) ? 1 : clamp(c.csB || 0, 0, 1);
    const Fb = T.airA ? 0 : Math.min(Fmax * 0.97, (TLK.roll * G + D.brk * brk * (0.55 + 0.45 * S.tr) * tlWxB(c, trk, sf) + (S.c0 * Math.min(1, Math.abs(vl) / 3) + S.c1 * Math.abs(vl)) * 0.5) * m);
    const dv = Math.min(Math.abs(vl), Fb / m * dt) * Math.sign(vl); T.vx -= ct * dv; T.vz -= st * dv;
    const sp = Math.hypot(T.vx, T.vz); if (sp > 0.1) { const k = Math.min(sp, TLK.cd * sp * sp / m * dt) / sp; T.vx -= T.vx * k; T.vz -= T.vz * k; }
    const Flat = Math.sqrt(Math.max(0, Fmax * Fmax - Fb * Fb)) * dt;
    // ---- the tyre across and the kingpin, together ----
    const tX = T.xt != null ? T.xt * ct : rAx, tZ = T.xt != null ? T.xt * st : rAz;   // (its tyre: on its axles; the road train's first tank on its and the dolly's, tlChain)
    const hold = c.phys !== 'nova' && !c.air, ux = -st, uz = ct, rn = tX * uz - tZ * ux, kA = 1 / m + rn * rn / I;   // (hold: the classic tractor on the road, tlHoldSet)
    const gam = Math.max(Math.abs(vl), 0.5) / (TLK.ck * Math.max(N, 1) * dt);   // (soft: the slip angle a side force takes; standing, as good as rigid)
    let LA = 0; T.fold *= Math.exp(-dt / 0.4);
    if (hold) tlHoldSet(c, T, dt);
    const B2 = T2 && !T2.fall ? tl2Pre(c, T, T2, dt, trk) : null;
    for (let it = 0; it < TLK.it; it++) {
      if (Flat > 0) {
        const vA = (T.vx - T.w * tZ) * ux + (T.vz + T.w * tX) * uz, L0 = LA;
        LA = clamp(LA - (vA + gam * LA) / (kA + gam), -Flat, Flat);
        const dL = LA - L0; T.vx += ux * dL / m; T.vz += uz * dL / m; T.w += rn * dL / I;
      }
      tlPin(c, T);
      if (hold) tlHoldIt(c);
      if (B2) { tl2Tyre(T2, B2); tlPin(T, T2); }
    }
    if (hold) tlHoldEnd(c, T);
    T.slide = Math.abs((T.vx - T.w * tZ) * ux + (T.vz + T.w * tX) * uz);   // (its tyres sliding across, m/s: the renderer's marks)
    // ---- it turns about the kingpin (the fold's stop: the two turn as one), and is put back on it ----
    T.h += T.w * dt;
    tlFold(c, T);
    tlSnap(c, T);
    T.q = trk.query(T.x, T.z, T.q.i >= 0 ? T.q.i : c.q.i, T.q);
    if (!T2) return;
    if (T2.fall) { tlFly(T2, dt, trk); return; }
    T2.slide = Math.abs((T2.vx - T2.w * B2.rAz) * B2.ux + (T2.vz + T2.w * B2.rAx) * B2.uz);
    T2.h += T2.w * dt;
    tlFold(T, T2);
    tlSnap(T, T2);
    T2.q = trk.query(T2.x, T2.z, T2.q.i >= 0 ? T2.q.i : T.q.i, T2.q);
  }
  // the road train's tanks (tlChain) ride the road as a car does (stepCS): off it only where its crest under their axles drops away faster
  // than they fall (cv: the road's bend up and down there; the car's rule), on it else (their height the road's: a step in it, where their
  // axles cut inside the line in a tight bend and their place along the road jumps, never launches them off it and takes their grip)
  function tlRide(T, yR, gr, cv, vl, dt) {
    if (!T.airA && Math.abs(vl) > 6 && vl * vl * cv < -JUMP_G * 0.85) { T.airA = 1; T.vyA = gr * vl; }
    if (T.airA) { T.vyA -= JUMP_G * dt; const yb = T.yA + T.vyA * dt; if (yb > yR) { T.yA = yb; return; } }
    T.yA = yR; T.vyA = gr * vl; T.airA = 0;
  }
  // the second tank's step before the rounds (tlStep): as the first one's (its road, its height, its forces), the first tank its car; what
  // its tyre needs in the rounds (tl2Tyre) in _tl2
  const _tl2 = { m: 1, I: 1, rAx: 0, rAz: 0, ux: 0, uz: 1, rn: 0, kA: 1, gam: 1, Flat: 0, LA: 0 };
  function tl2Pre(c, P, T, dt, trk) {
    const D = T.D, fresh = T.q.i < 0;
    if (fresh) { const v = P.vx * Math.cos(T.h) + P.vz * Math.sin(T.h); T.vx = Math.cos(T.h) * v; T.vz = Math.sin(T.h) * v; T.w = P.w; T.yA = T.y = T.py = P.yA || 0; T.vyA = 0; }
    const m = T.m.mass, I = T.I, ct = Math.cos(T.h), st = Math.sin(T.h), rAx = T.xa * ct, rAz = T.xa * st, ax = T.x + rAx, az = T.z + rAz;
    const q = trk.query(ax, az, T.qa.i >= 0 ? T.qa.i : P.qa.i >= 0 ? P.qa.i : c.q.i, T.qa), sf0 = trk.surface(q), sf = sf0 === 5 && trk.surf2 ? trk.surf2(ax, az, T.yA) : sf0, S = CSSURF[sf] || CSSURF[0];
    let yR = 0, gr = 0, cv = 0; if (trk.hasElev) { const e = trk.elevAt(q.s, _elv); yR = e.y; gr = e.grade; cv = e.curv; if (q.k >= 0 && q.fb > 0) { yR = q.y; gr = q.g; cv = 0; } }
    if (trk.ground2) yR += trk.ground2(ax, az, T.yA);
    if (fresh) T.yA = yR;
    tlRide(T, yR, gr, cv, T.vx * ct + T.vz * st, dt);
    if (T.vyA > 30 || T.vyA < -30) T.vyA = clamp(T.vyA, -30, 30);
    const N = m * G * T.axS, mu = T.airA ? 0 : D.mu * S.lat * (c.wet || 1) * (c.glassK || 1) * (trk.snowK && (sf === 5 || sf === 6) ? trk.snowK / (c.wx ? c.wx.r : 1) : 1);
    let vl = T.vx * ct + T.vz * st;
    if (trk.def.gradeForce && !T.airA) { const gH = gr * (ct * (q.tx || 0) + st * (q.tz || 0)), a = -G * gH / Math.sqrt(1 + gH * gH); T.vx += ct * a * dt; T.vz += st * a * dt; vl += a * dt; }
    const Fmax = mu * N, brk = c.locked && !(c.speed > 0.5) ? 1 : clamp(c.csB || 0, 0, 1);
    const Fb = T.airA ? 0 : Math.min(Fmax * 0.97, (TLK.roll * G + D.brk * brk * (0.55 + 0.45 * S.tr) * tlWxB(c, trk, sf) + (S.c0 * Math.min(1, Math.abs(vl) / 3) + S.c1 * Math.abs(vl)) * 0.5) * m);
    const dv = Math.min(Math.abs(vl), Fb / m * dt) * Math.sign(vl); T.vx -= ct * dv; T.vz -= st * dv;
    const sp = Math.hypot(T.vx, T.vz); if (sp > 0.1) { const k = Math.min(sp, TLK.cd * sp * sp / m * dt) / sp; T.vx -= T.vx * k; T.vz -= T.vz * k; }
    const B = _tl2, ux = -st, uz = ct, rn = rAx * uz - rAz * ux;
    B.m = m; B.I = I; B.rAx = rAx; B.rAz = rAz; B.ux = ux; B.uz = uz; B.rn = rn; B.kA = 1 / m + rn * rn / I; B.LA = 0;
    B.Flat = Math.sqrt(Math.max(0, Fmax * Fmax - Fb * Fb)) * dt; B.gam = Math.max(Math.abs(vl), 0.5) / (TLK.ck * Math.max(N, 1) * dt);
    T.fold *= Math.exp(-dt / 0.4);
    return B;
  }
  // the second tank's tyre, one round (tlStep): as the first one's
  function tl2Tyre(T, B) {
    if (!(B.Flat > 0)) return;
    const vA = (T.vx - T.w * B.rAz) * B.ux + (T.vz + T.w * B.rAx) * B.uz, L0 = B.LA;
    B.LA = clamp(B.LA - (vA + B.gam * B.LA) / (B.kA + B.gam), -B.Flat, B.Flat);
    const dL = B.LA - L0; T.vx += B.ux * dL / B.m; T.vz += B.uz * dL / B.m; T.w += B.rn * dL / B.I;
  }
  // the fold's stop: past TLK.lim the trailer's turn to the tractor is taken out, shared by their turning masses (a knock on the tractor)
  function tlFold(c, T) {
    const r = wrapPi(T.h - c.h), lim = T.lim || TLK.lim;
    if (Math.abs(r) <= lim) { T.rel = r; return; }
    const sg = Math.sign(r); T.rel = sg * lim; T.h = c.h + T.rel;
    const wr = T.w - c.w;
    if (wr * sg > 0) { const Ic = c.I * 3, wm = (T.I * T.w + Ic * c.w) / (T.I + Ic); if (wr * sg > 1.2 && c.dmgMode) applyDamage(c, Math.min(0.05, (Math.abs(wr) - 1.2) * 0.02), c.m.b * -0.6, sg * c.m.wid * 0.4); T.w = wm; c.w = wm; }
  }
  // on the kingpin again: its middle where the fifth wheel and its heading put it; its height (the kingpin on the fifth wheel, the axles on the road)
  function tlSnap(c, T) {
    const D = T.D, ch = Math.cos(c.h), sh = Math.sin(c.h), kx = c.x + D.kp[0] * ch, kz = c.z + D.kp[0] * sh;
    T.x = kx + Math.cos(T.h) * T.cx; T.z = kz + Math.sin(T.h) * T.cx;
    T.yK = (T.par ? tlHitchY(T.par, T) : c.y || 0) + D.kp[1];
    const run = -T.cx / T.axS;   // (the kingpin to the axles' middle)
    T.pit = Math.atan2(T.yK - D.kp[1] - T.yA, run); T.y = T.yA + (T.yK - D.kp[1] - T.yA) * (1 - T.axS);
  }
  // after the knocks (Race._tlStep): a wall or a car moved the trailer: its middle turned toward where it was pushed (about the kingpin), then the
  // joint's speeds made one again (the push into the tractor) and back on the kingpin
  function tlJoin(c, T, dt) {
    const ch = Math.cos(c.h), sh = Math.sin(c.h), kx = c.x + T.D.kp[0] * ch, kz = c.z + T.D.kp[0] * sh;
    const ex = kx + Math.cos(T.h) * T.cx, ez = kz + Math.sin(T.h) * T.cx;
    if (Math.abs(T.x - ex) + Math.abs(T.z - ez) > 1e-6) T.h = Math.atan2(kz - T.z, kx - T.x);
    const hold = c.phys !== 'nova' && !c.air;
    if (hold) tlHoldSet(c, T, dt);
    for (let it = 0; it < 4; it++) { tlPin(c, T); if (hold) tlHoldIt(c); }
    if (hold) tlHoldEnd(c, T);
    tlFold(c, T); tlSnap(c, T);
  }
  // torn off and falling (over a drop's edge on its own, or with the tractor): free, down; the race puts the two back (Race._tlStep)
  function tlFly(T, dt, trk) {
    if (!T.fall) T.fall = { t: 0 };
    const F = T.fall; F.t += dt; T.air = 1;
    T.vy -= JUMP_G * dt; T.y += T.vy * dt; T.yA += T.vy * dt; T.yK += T.vy * dt; T.x += T.vx * dt; T.z += T.vz * dt; T.h += T.w * dt;
    T.pit += (T.vy < 0 ? 0.6 : 0) * dt * Math.sign(T.pit || -1);
    const k = Math.max(0, 1 - 0.35 * dt); T.vx *= k; T.vz *= k;
  }

  /* ---------------------------------------------------------------------
     CAR
     --------------------------------------------------------------------- */
  const _wpos = [[0, 0], [0, 0], [0, 0], [0, 0]], _elv = { y: 0, grade: 0, curv: 0 }, _elv2 = { y: 0, grade: 0, curv: 0 };   // (Car.stepCS's scratch: the wheels' places, the road's height; _elv2 def.barrier's over the run-off)
  class Car {
    constructor(model, opts) {
      // One hidden class for every car (29. 11., docs/zatikanje-start.md). Every key a car gets only sometimes or only later (below here by a
      // condition; by the race, the rivals' driving, the pits, the parts, the look, the replay, the game's and the fun modes' own) is declared
      // here first, in one fixed order, and left undefined: `=== undefined`, `== null` and the falsy tests read as before, the golden references
      // are the same to the bit; only `in` and Object.keys see the keys. Without it the cars of one field ended in several hidden classes
      // (the keys added in different orders, some on some cars only), the engine's property caches of the physics and the rivals' driving
      // went megamorphic and the code was thrown out of its optimised form again and again: a step of a 101-car field cost about twice
      // as much (node, Spa: 0.79 -> 0.38 ms with the far rivals at the lower rate, 1.39 -> 0.65 ms at the full rate; one car alone the same).
      // A new key set on a car anywhere (here, game.js, render.js, a fun mode): add it to this list. Never `delete` a car's key (that drops
      // the car to a dictionary): set it to undefined. tests/oblika-avta.test.js and tests/browser/quick.test.mjs hold the cars to one order of keys.
      // Each key is written as a small integer first and as undefined right after (the loop under the list; the car has no other key yet), and
      // so are the keys of the last line: those the lines below start as null or undefined and that hold a number later. A key that has held
      // nothing but null, undefined or an object is a field of objects only to the browser's engine; a number worked out in optimised code and
      // stored into such a field is checked on the way, a whole one (csKs is exactly 0 for most cars in most steps) fails the check, the code
      // is thrown away and built again the same, over and over: Chromium did that to stepCS at `this.csKs += …` 76 times in two races and
      // never got it to its top tier (22–31 -> 9–10 µs a car's step in the browser once fixed; node, which lacks that tier, never showed it).
      // After an integer and then undefined the field takes any value and nothing is checked. A key that ever holds a number: a number first.
      this.aeroK0 = this.aiGap = this.aiHold = this.aiThreat = this.alD = this.alSq = this.alU = this.bankSl = this.bnx = this.bnz = this.boxD = 0;
      this.busted = this.chr = this.ck = this.ctl = this.dLower = this.dTint = this.dTy = this.deli = this.digitalSteer = this.dirt0 = this.dmgK = this.drs = 0;
      this.drsA = this.drsEv = this.fall = this.falls = this.fenceN = this.fenceT = this.fl = this.flat = this.flt = this.flyA = this.flyG0 = this.flyP = 0;
      this.flyTg = this.fuel = this.fuelD = this.fuelF = this.fuelK = this.fuelKg = this.fuelPm = this.glassK = this.glassN = this.glassReq = this.goodS = 0;
      this.grid = this.hl = this.hopH = this.hopN = this.hopT = this.hunter = this.kt = this.lamp1 = this.latR = this.lch = this.logT = this.man = 0;
      this.mxBx = this.mxBz = this.mxSl = this.net = this.netOf = this.netPG = this.num = this.nvA = this.nvG = this.nvH = this.nvKb = this.nvP = this.nvR = 0;
      this.nvSl = this.nvY = this.nvZ = this.offN = this.offT = this.parkD = this.parkQ = this.parkS = this.parked = this.passing = this.pitAP = 0;
      this.pitApT = this.pitBoxT = this.pitCfT = this.pitCmp = this.pitDodge = this.pitEv = this.pitG = this.pitGT = this.pitPlan = this.pitWant = this.plx = 0;
      this.pol = this.police = this.pos = this.propKnock = this.propKnockV = this.propSnd = this.propSndV = this.relT = this.rescued = this.revNo = this.rl = 0;
      this.rpPit = this.rpmTarget = this.rubber = this.sc = this.sec = this.secEv = this.secN = this.secPB = this.secS = this.secT = this.skCap = this.st = 0;
      this.stripe = this.stripeCol = this.tankKg = this.tfEdge = this.tfFol = this.tfHi = this.tfLo = this.tfPen = this.tfStk = this.tfVg = this.tfVgS = 0;
      this.tow = this.ty = this.uLim = this.uRl = this.uT = this.vprof = this.wedgeT = this.wreck = this.xrK = this.zbOut = this.zbT = 0;
      this.cSr = this.color = this.csKs = this.vAngP = 0;
      for (const k of Object.keys(this)) this[k] = undefined;
      // The numbers that are, sooner or later, not whole (same day, same page). A field first written with a small integer is an integer
      // field to the engine, and the first fraction stored into it re-makes the car's hidden class from that key to the last: every car moves
      // to the new class and the optimised code that knew the old one is thrown away and built again. In the first race after the page
      // loaded that happened 77 times, field by field (the pose as the grid is set, the speeds at the first step, cSx at the first touch),
      // and an early key re-made under a car still being built sent the later ones round once more. Written with a non-integer first, the
      // field is a number field from the first car on and nothing is re-made. NaN, so that a key the lines below failed to set would show at
      // once (tests/oblika-avta.test.js); every one of them is set to its real first value below, as before. A new key that holds fractions:
      // add it here; one that counts or flags (id, gear, lap, cp ...) stays an integer field and is not listed.
      this.aeroK = this.aiOff = this.aiOffT = this.airT = this.aiT = this.axF = this.beta = this.brakeG = this.contactX = this.contactZ = NaN;
      this.csAn = this.csAT = this.csB = this.csBx = this.csCo = this.csK = this.csKc = this.csLp = this.csLt = this.csS = this.csThrP = this.csWcap = NaN;
      this.csWd = this.cSx = this.cSz = this.curvNow = this.delta = this.dist = this.dmg = this.drift = this.finishTime = this.fxCar = this.fxWall = NaN;
      this.gradeNow = this.h = this.hitCar = this.hitDebris = this.hitWall = this.I = this.impactVY = this.inBrk = this.inSteer = this.inThr = NaN;
      this.landT = this.laneBias = this.lapStart = this.ph = this.pitDur = this.pitT = this.px = this.py = this.pz = this.rad = this.revHold = NaN;
      this.roadY = this.roofDmg = this.rpm = this.shiftT = this.skill = this.slipF = this.slipR = this.spin = this.sPrev = this.steer = this.stuckT = NaN;
      this.tracG = this.tw = this.upgGrip = this.vl = this.vt = this.vx = this.vy = this.vz = this.w = this.wallX = this.wallZ = this.wet = NaN;
      this.wPath = this.wrongT = this.x = this.xgl = this.xglT = this.y = this.z = NaN;
      // upgrades: the car drives a CLONE of the model (MODELS / ARC entries are shared by every car and the menus: never mutate them)
      const U = opts.upg ? upgMods(opts.upg) : null;
      if (U) {
        model = Object.assign({}, model, { kw: model.kw * U.kw, cDrag: model.cDrag * U.drag });
        model.Tmax = model.kw * 1000 / (model.redline * TAU / 60 * tqShape(1.0));
      }
      // the set-up for the track (opts.setup: wing and gears 0 / 1 / 2, 1 the standard one): less wing = less drag but less grip at speed,
      // more wing the other way round; short gears pull harder and top out lower, long ones the other way round
      const SU = opts.setup, sw = SU ? clamp(Math.round(+SU.wing) || 0, 0, 2) : 1, sg = SU ? clamp(Math.round(+SU.gear) || 0, 0, 2) : 1;
      if (SU && (sw !== 1 || sg !== 1)) model = Object.assign({}, model, { cDrag: model.cDrag * SETUP_DRAG[sw], final: model.final * SETUP_FINAL[sg] });
      this.setup = { wing: SU ? sw : 1, gear: SU ? sg : 1 };
      const arc0 = ARC[model.id] || ARC.kaze;
      this.arc = U ? Object.assign({}, arc0, { amax: arc0.amax * U.grip, kv: arc0.kv * U.kv }) : arc0;   // per-car grip and turn (ARC)
      this.tracG = U ? TRAC_G * U.trac : TRAC_G; this.brakeG = U ? BRAKE_G * U.brake : BRAKE_G; this.aeroK = (U ? U.aeroK : 0) + (SU ? SETUP_AEROK[sw] : 0);
      if (model.tracK) this.tracG *= model.tracK; if (model.brakeK) this.brakeG *= model.brakeK;   // (the formula, the prototype, the electric car's launch)
      if (model.aero) { this.aeroK += model.aero; this.aeroK0 = this.aeroK; }   // the formula, the prototype (aeroK0: with both wings)
      this.upg = U ? { motor: upgLv(opts.upg, 'motor'), gume: upgLv(opts.upg, 'gume'), zavore: upgLv(opts.upg, 'zavore'), aero: upgLv(opts.upg, 'aero') } : null;
      this.upgGrip = U ? U.grip : 0;   // autopilot / AI corner-speed scale (0 = stock car)
      this.m = model;
      this.id = opts.id || 0;
      this.isPlayer = !!opts.isPlayer;
      if (opts.slide) this.nvSl = true;   // (the new physics' sliding style, Nastavitve → Slog nove fizike: Drseč; NVK.slide)
      if (opts.net) this.net = true;   // a friend's car in an online race: its own phone drives it, this one only shows it (Race.step leaves it alone)
      this.phys = opts.phys === 'nova' ? 'nova' : 'cs';   // 'cs' the kinematic drift (stepCS), 'nova' the tyres' forces (stepNova); the old 'rally' and 'arcade' physics were removed
      this.name = opts.name || model.name;
      this.color = opts.color;
      this.assist = ASSISTS[opts.assist == null ? 1 : opts.assist];
      this.x = 0; this.z = 0; this.h = 0; this.vx = 0; this.vz = 0; this.w = 0;
      this.px = 0; this.pz = 0; this.ph = 0; // previous (for interpolation)
      this.y = 0; this.py = 0; this.vy = 0; this.air = 0; this.airT = 0; this.landT = 0; this.impactVY = 0;
      this.roadY = 0; this.gradeNow = 0; this.curvNow = 0;
      this.dmg = 0; this.dz = [0, 0, 0, 0]; this.dents = []; this.dmgMode = 2;
      this.wet = 1;   // grip left in the rain (Race.setRain): 1 dry
      this.wx = { k: 1, b: 1, w: 0, r: 1, rb: 1 };   // the weather's share of it and of the brakes, the water under the car (wxSet; an object: the golden references digest only the plain fields)
      this.inPit = false; this.pitState = null; this.pitT = 0; this.pitDur = 0; this.pitDone = false; this.repairN = 0;   // pit lane: in it, stopping / repairing at the box
      this.cd = [0, 0, 0, 0]; this.lightOut = [0, 0, 0, 0]; this.lost = {}; this.detach = []; this.hitDebris = 0;
      this.winOut = [0, 0, 0, 0]; this.roofDmg = 0;   // broken windows (windscreen, rear, left, right); roof crumple 0..1   // corners FL/FR/RL/RR, broken lights, lost parts   // damage 0..1; zones front/rear/left/right; 0 off, 1 visual, 2 visual+handling
      this.inSteer = 0; this.inThr = 0; this.inBrk = 0; this.inHand = 0;
      this.steer = 0; this.delta = 0; this.drift = 0;
      this.wPath = 0; this.vAngP = null; this.csS = 0; this.csWd = 0; this.csB = 0; this.csBx = 0; this.csCo = 0; this.csLt = 0; this.csLp = 0; this.csThrP = 0; this.csK = 0; this.csKc = 0; this.csKs = null; this.csAn = 0; this.csAT = 0; this.csWcap = 1;
      this.gear = 1; this.rpm = model.idle; this.shiftT = 0; this.revHold = 0;
      this.axF = 0;
      this.vl = 0; this.vt = 0; this.beta = 0;
      this.slipF = 0; this.slipR = 0; this.spin = 0; this.lock = 0;
      this.ws = [0, 0, 0, 0];
      this.onCurb = 0;
      this.q = { i: -1 }; this.wq = [{ i: -1 }, { i: -1 }, { i: -1 }, { i: -1 }];
      this.dist = 0; this.sPrev = 0; this.lap = 0; this.lapTimes = []; this.lapStart = 0;
      this.finished = false; this.finishTime = 0; this.finishPos = 0;
      this.cp = 0; this.splits = []; this.cpEv = 0;   // checkpoints passed, race time at each, event counter (bumped on every CP)
      this.noReverse = false;                          // true: holding the brake at a standstill does not engage reverse (set when a car finishes an open road)
      this.wrongT = 0; this.stuckT = 0;
      this.hitWall = 0; this.hitCar = 0; this.impact = 0;
      // (what a knock writes on a car, there from the start: the push across (cSx, cSz, cSr), the grip lost (xgl, xglT), the effects' contact (fx*, contact*, wall*); set later
      // on some cars only, or deleted again, the cars of a race took different shapes and the code that steps them all ran at half its speed)
      this.cSx = 0; this.cSz = 0; this.cSr = null; this.xgl = 0; this.xglT = 0; this.fxCar = 0; this.fxWall = 0; this.fxQ = 0; this.contactX = 0; this.contactZ = 0; this.wallX = 0; this.wallZ = 0;
      this.locked = true;
      // AI
      this.skill = opts.skill || 1; this.aiOff = 0; this.aiOffT = opts.laneBias || 0; this.laneBias = opts.laneBias || 0;
      this.aiT = 0; this.aiNoise = 0;
      const b = model;
      this.I = b.mass * b.kI * b.kI;
      this.tw = b.wid * 0.43; // half track width (wheels)
      this.corners = [[b.len * 0.5, -b.wid * 0.5], [b.len * 0.5, b.wid * 0.5], [-b.len * 0.5, -b.wid * 0.5], [-b.len * 0.5, b.wid * 0.5]];
      this.circles = [-b.len * 0.3, 0, b.len * 0.3];
      this.rad = b.wid * 0.5 + 0.02;
      // a registered vehicle (model.kit): its contact circles end at its bumpers, n of them evenly spaced (no more than 0.9 rad apart, so
      // the waist between two is >= 0.8 rad; model.circ: a count of its own)
      if (b.kit) {
        const r = this.rad, sp = Math.max(0, b.len - 2 * r), n = b.circ || Math.max(3, Math.ceil(sp / (0.9 * r)) + 1);
        this.circles = []; for (let i = 0; i < n; i++) this.circles.push(-sp / 2 + sp * i / (n - 1));
      }
      // a vehicle that breaks apart (kitParts: a part table with wheels, every registered one; one of the 11 once a patch def gives it one):
      // its destruction state, nested (golden digests hash only plain fields): wl lost wheels (bit k = wheel k), nL their count, fix a
      // counter bumped by every marshals' refit of lost wheels (a partial repair: the renderer and the commentator drop their lost-wheel
      // latches when it changes; a full repair bumps repairN), seq the wreck's parts still to shed (st: s to the next one, at: the race
      // time it began), dnf retired (dnfT when, side: the run-off it pulls onto, stop: standing there, cr: s spent short of it, crawling or
      // knocked back onto the asphalt: the marshals move it after 8; fin: [x, z] where the marshals left it for want of a better spot, null
      // otherwise), hold: s left waiting for the marshals to refit its wheels, lt: s since a wheel came off
      if (kitParts(b)) this.wreck = wreck0({});
      if (opts.deli) applyDeli(this, opts.deli, !!opts.upg);   // (the garage's parts: their effects (with the upgrade levels given: the levels' for those parts); this.deli, the renderer draws them)
      this.tl = model.trailer ? tlMake(this) : null;   // (a semi-trailer on its fifth wheel, model.trailer: its own body, tlStep)
    }

    get speed() { return Math.hypot(this.vx, this.vz); }

    place(x, z, h) {
      this.x = this.px = x; this.z = this.pz = z; this.h = this.ph = h; if (this.nvA) this.nvA = 0;
      this.y = this.py = 0; this.vy = 0; this.air = 0; this.airT = 0; this.landT = 0;
      this.vx = this.vz = this.w = 0; this.gear = 1; this.rpm = this.m.idle; this.q.i = -1; this.cSx = this.cSz = 0; this.cSr = null; this.xgl = 0; this.xglT = 0;   // (a knock's slide and lost grip gone: kTake)
      this.wPath = 0; this.vAngP = null; this.csS = 0; this.csWd = 0; this.csB = 0; this.csBx = 0; this.csCo = 0; this.csLt = 0; this.csLp = 0; this.csThrP = 0; this.csK = 0; this.csKc = 0; this.csKs = null; this.csAn = 0; this.csAT = 0; this.csWcap = 1;
      for (const q of this.wq) q.i = -1;
      if (this.tl) tlPlace(this);   // (its semi-trailer straight behind it, standing with it)
    }

    /* 'cs' handling (Circuit Superstars), a target-driven kinematic drift:
       the steer is a demand for PATH RATE (a share of the lesser of the grip limit aL / v and 77 deg/s). The car wants the drift
       attitude tau_v x path rate (tau_v 0.35-0.6 s, rising with speed), plus pedal terms (trail-braking rotates it, lifting tidies
       it); the heading is servoed onto that attitude (a quick ramp in; it unwinds with ~0.8 tau_v, so on exit the nose stops and the
       car straightens itself), and the travel direction swings toward the nose at (attitude / tau_v), within a flat grip limit and
       a friction ellipse. Engine, gearbox, drag, slopes, bank, jumps and landing are the shared blocks. */
    // rolling over (xRollStart): it slides on, the road's drag slowing it, up in an arc and down; the roof on the road once a turn
    xRollStep(dt) {
      const r = this.rl; r.t += dt;
      this.latR = this.slipR = this.slipF = this.spin = this.drift = this.lock = 0;   // (no grip, no wheel on the road: no skid marks, smoke or squeal while it rolls)
      const sp = Math.hypot(this.vx, this.vz), dec = Math.min(sp, 3 * dt); if (sp > 1e-6) { this.vx -= this.vx / sp * dec; this.vz -= this.vz / sp * dec; }
      this.x += this.vx * dt; this.z += this.vz * dt; this.h = wrapPi(this.h + this.w * dt); this.w *= Math.exp(-dt * 3);
      const s = Math.min(1, r.t / r.T); this.y = this.roadY + r.H * 4 * s * (1 - s); this.vy = 0;
      const k = Math.floor(s * r.turns + 0.5);
      if (k > r.k) { r.k = k; if (this.dmgMode && !this.pitG) { this.dents.push({ lx: (((k * 7 + this.id * 3) % 5) / 4 - 0.5) * this.m.len * 0.5, lz: -r.dir * this.m.wid * 0.2, amt: 0.1, top: 1 }); this.roofDmg = Math.min(1, this.roofDmg + 0.3); const d0 = this.dmg; this.dmg = Math.max(this.dmg, Math.min(0.97, this.dmg + 0.04 * knockK(this))); if (this.wreck) wheelRule(this, d0, 0); } }   // (the wheel rule: its 80 % mark only, the knock that rolled it was a hit already)   // (never lowers a wreck's)
      if (r.t >= r.T) { this.rl = undefined; this.y = this.roadY; this.vx *= 0.8; this.vz *= 0.8; this.w = 0; }
    }
    stepCS(dt, trk) {
      const M = this.m, P = this.arc || ARC[M.id] || ARC.kaze, A = this.assist, K = CSK;
      const CA = CSASSIST[ASSISTS.indexOf(A)] || CSASSIST[2], CP = CSP[M.id] || CSP.kaze, ai = this.isPlayer ? 1 : K.aiBx;
      this.px = this.x; this.pz = this.z; this.ph = this.h; this.py = this.y;
      if (trk.hasElev) { trk.query(this.x, this.z, this.q.i, this.q); const e = trk.elevAt(this.q.s, _elv); this.roadY = trk.def.barrier ? trk.elevAt(trk.hs(this.q), _elv2).y : e.y; this.gradeNow = e.grade; this.curvNow = e.curv;   // (def.barrier: the height continuous over the run-off, Track.hs)
        if (this.q.k >= 0 && this.q.fb > 0) { this.roadY = this.q.y; this.gradeNow = this.q.g; this.curvNow *= 1 - this.q.fb; }   // (in a side road past the road's asphalt: its own height and grade, Track._stubQ)
        if (trk.def.ringH) this.roadY = trk.ringY(this.x, this.z, this.roadY); }   // (round a roundabout: its zone's own surface)
      else { this.roadY = 0; this.gradeNow = 0; this.curvNow = 0; }
      if (trk.bank) { trk.bankAt(this.q.s, this.q.d, _bk); this.roadY += _bk.dy; this.bankSl = _bk.sl; }   // a banked corner (the Karussell)
      if (trk.ground2) nvGround(this, trk);   // (NEW VERSION · TEST 1: the new map's ground, js/newmap.js: its height, slope and bend over a crest; by the car's height, under the hill in the tunnel or on it)
      if (trk.bank2 && !trk.bank) { trk.bank2(this.x, this.z, _bk2); const ob = !_bk2.sl && this.mxSl; this.bankSl = ob ? this.mxSl : _bk2.sl; this.bnx = ob ? this.mxBx : _bk2.nx; this.bnz = ob ? this.mxBz : _bk2.nz; }   // (the new map's banked bend, js/newmap.js ringBank: its height is in ground2, here its tilt and the way across it)
      if (trk.hill && trk.hasElev) hillGround(this, trk);   // (Chapman's Peak: on a hill's foot behind the barrier line, Track.hill)
      if (this.rl) { this.xRollStep(dt); return; }   // (Razbijanje · nov način: rolling over, xRollStart)
      // (Trki med avti: a knock's push sideways, kTake, apart from the drift law: out of the speed here, scrubbed by the tyres and put back after the
      // move below; less what something else took of the speed that way since it was put there (cSr: that speed then; a wall, say), never the
      // car's own slide in a corner)
      let slx = this.cSx || 0, slz = this.cSz || 0;
      if (slx || slz) { this.cSx = this.cSz = 0; const sm = Math.hypot(slx, slz), al = (this.vx * slx + this.vz * slz) / sm, took = Math.max(0, (this.cSr != null ? this.cSr : sm) - al);
        if (took > 0) { const k = Math.max(0, sm - took) / sm; slx *= k; slz *= k; } this.vx -= slx; this.vz -= slz; }
      const ch = Math.cos(this.h), sh = Math.sin(this.h);
      const vl = this.vx * ch + this.vz * sh, vt = -this.vx * sh + this.vz * ch;
      const spd = Math.hypot(vl, vt), m = M.mass + (this.fuelKg || 0), a = M.a, b = M.b;
      if ((trk.hasElev || trk.ground2) && !this.air) {
        const accSurf = vl * vl * this.curvNow;
        if (spd > 6 && accSurf < -JUMP_G * 0.85) { this.air = 1; this.vy = this.gradeNow * vl; this.airT = 0; }
      }
      const grounded = !this.air;
      // ---- per-wheel surfaces (CSSURF): traction of the driven wheels, side grip per axle, drag per side (edge kick) ----
      const tw = this.tw, wpos = _wpos; wpos[0][0] = a; wpos[0][1] = -tw; wpos[1][0] = a; wpos[1][1] = tw; wpos[2][0] = -b; wpos[2][1] = -tw; wpos[3][0] = -b; wpos[3][1] = tw;
      const ldK = K.kLt * Math.min(1, Math.abs(this.csAn) / Math.max(1, K.aL * P.amax * G)), sgO = Math.sign(this.wPath);   // outer wheels carry more of the side load
      let muSum = 0, muF = 0, muR = 0, curb = 0, dragC0 = 0, dragC1 = 0, latF = 0, latB = 0, latFw = 0, latBw = 0, dragP = 0, dragN = 0, skB = 0, skG = 0;
      const kg = this.kt ? ktGrip(this) : null;   // (the Kolibri's own tyres, Car.kt: each wheel's wear, cold after a stop; a tyre on fire: less side grip)
      for (let k = 0; k < 4; k++) {
        const wx = this.x + wpos[k][0] * ch - wpos[k][1] * sh, wz = this.z + wpos[k][0] * sh + wpos[k][1] * ch;
        const q = trk.query(wx, wz, this.wq[k].i >= 0 ? this.wq[k].i : this.q.i, this.wq[k]);
        const sf0 = trk.surface(q), sf = sf0 === 5 && trk.surf2 ? trk.surf2(wx, wz, this.y) : sf0, off = LOOSE[sf] && !(this.inPit && M.loose > 1), fl = this.flat & (1 << k), pf = this.flt && this.flt.pw === k ? this.flt.pk : 0, wl = this.wreck ? this.wreck.wl & (1 << k) : 0; this.ws[k] = sf === 9 ? 2 : sf;   // (the tall grass: grass to the rest of the game)
        const snw = trk.snowK && (sf === 5 || sf === 6), sk = snw ? trk.snowK / this.wx.r : 1; skG += sk * 0.25; skB += (snw ? trk.snowK / this.wx.rb : 1) * 0.25;   // (winter gravel packed with snow: its share of the grip, and of the brakes below; the rain's share taken out, snow on snow)
        const S = CSSURF[sf], lk = (M.loose && off ? M.loose : 1) * (wl ? LOSTW.tr : fl ? FLAT.tr : 1 - (1 - PUNC_TR) * pf) * sk * (kg ? kg[k] : 1) * (this.dTy ? deliTyre(this.dTy, sf, trk, this.wet, this.wx) : 1), tr = S.tr * lk, lt = S.lat * lk * (kg ? kg[4] : 1);   // (slicks on loose ground; a flat or cut tyre: pf; a wheel knocked off: the hub; winter gravel packed with snow)
        muSum += tr; if (k < 2) muF += tr * 0.5; else muR += tr * 0.5; if (sf === 1) curb++;
        const ld = M.looseDrag && off ? M.looseDrag : 1;   // (the truck: the loose ground holds it back less. Its pit lane is paved, not loose ground: there it is as every car)
        const c0 = wl ? S.c0 * ld + LOSTW.c0 : fl ? S.c0 * ld + FLAT.c0 : S.c0 * ld + FLAT.c0 * pf, c1 = wl ? S.c1 * ld + LOSTW.c1 : fl ? S.c1 * ld + FLAT.c1 : S.c1 * ld + FLAT.c1 * pf;   // (a flat tyre's drag: the tyre's, not the ground's; a wheel knocked off: the hub's)
        const dk = (c0 * Math.min(1, spd / 3) + c1 * spd) * 0.25, lw = 0.5 * (1 + ldK * sgO * (k & 1 ? -1 : 1));   // (k odd: +lateral side = inner in a + turn)
        dragC0 += c0 * 0.25; dragC1 += c1 * 0.25;
        const ltw = wl ? lt / LOSTW.tr : lt;   // (a wheel knocked off costs grip, but it is no surface edge: no edge kick from it)
        if (k < 2) { latF += lt * 0.5; latFw += ltw * lw; } else { latB += lt * 0.5; latBw += ltw * lw; }
        if (k & 1) dragP += dk; else dragN += dk;
      }
      this.onCurb = curb;
      const wg = this.wet * (this.glassK || 1), muSurf = muSum / 4 * wg, muLat = (latF + latB) * 0.5 * wg;   // (rain: less grip; broken glass on the road, Race._glassStep: less again)
      // the brakes: the road's own grip (as in the dry: the weather's share of the grip taken out, muBrk; softened as ever, 0.55 + 0.45 x)
      // times the weather's share of the brakes (wB: Car.wx.b, the snow on a stage's gravel): exactly 1 on a dry summer road
      const wB = this.wx.b * skB, muBrk = muSurf / (this.wx.k * skG);
      const muDrv = M.drive === 'FF' ? muF * wg : M.drive === 'AWD' ? muSurf : muR * wg;   // one rear wheel on the grass costs a RWD car traction
      const fwd = vl > 0.5;
      const beta = spd > 1.5 && fwd ? Math.atan2(vt, vl) : 0;
      this.beta = beta;
      const ab = Math.abs(beta), att = -beta;   // attitude = heading - travel (+ = nose toward +w)
      const vAng = Math.atan2(this.vz, this.vx);
      const wp = spd > 2 && this.vAngP != null ? wrapPi(vAng - this.vAngP) / dt : 0;
      this.vAngP = vAng;
      this.wPath += (wp - this.wPath) * Math.min(1, dt * 18);
      const ft = this.flt, stIn = this.locked ? 0 : this.steer + (ft && ft.pw >= 0 ? (ft.pw & 1 ? 1 : -1) * (ft.pw < 2 ? 0.03 : 0.015) * ft.pk * Math.min(1, spd / 10) : 0) + (XR.handle && this.dmgMode === 2 ? clamp((this.cd[1] - this.cd[0]) * 0.06, -0.05, 0.05) * Math.min(1, spd / 10) : 0);   // (failures: a tyre going down pulls the car to its side)
      let thr = this.locked ? 0 : this.inThr, brk = this.inBrk;
      const hb = this.locked ? 0 : this.inHand;
      // ---- steering shaping: keys / buttons ramp to full in CA.stOn s and back in 0.14 s; analogue (tilt, wheel, AI) a light lag ----
      let s = this.csS;
      if (this.isPlayer && this.digitalSteer) { const out = Math.abs(stIn) > Math.abs(s) && stIn * s >= 0, r = out ? 1 / CA.stOn : 1 / K.stOff; s += clamp(stIn - s, -r * dt, r * dt); }
      else s += (stIn - s) * Math.min(1, dt / K.stA);
      this.csS = s;
      // ---- gearbox + engine (shared block; only the engine braking is lighter) ----
      if (trk.def.gradeForce) { if (this.inBrk <= 0.1) this.revNo = false; else if (vl < -0.3 && this.gear !== -1) this.revNo = true; }
      if (this.gear === -1) {
        const revThr = brk; brk = thr; thr = revThr;
        if (this.inThr > 0.1 && vl > -1.0) { this.gear = 1; thr = this.inThr; brk = 0; }
      } else if (this.inBrk > 0.1 && this.inThr < 0.1 && vl < 0.6 && !this.locked && !this.noReverse && !this.revNo) {
        this.revHold += dt; if (this.revHold > 0.3) { this.gear = -1; this.revHold = 0; }
      } else this.revHold = 0;
      if (M.vLim && this.gear > 0) thr *= clamp((M.vLim / 3.6 - vl) / 0.6, 0, 1);   // a speed limiter (model.vLim, km/h: the racing truck's 160): the throttle fades over the last 0.6 m/s
      let F = 0; const eff = 0.88;
      if (this.gear > 0) {
        const gr = M.gears[this.gear - 1] * M.final;
        const wr = Math.max(0, vl) / M.rw * gr * 9.5493;
        if (this.man) manShift(this, M, vl, dt);   // (the manual gearbox, the drag race: only the shifts asked for)
        else if (this.shiftT <= 0) {
          if (wr > M.redline * 0.95 && this.gear < M.gears.length) { this.gear++; this.shiftT = 0.1; }
          else if (this.gear > 1) {
            const wrLow = Math.max(0, vl) / M.rw * M.gears[this.gear - 2] * M.final * 9.5493;
            if (wrLow < M.redline * 0.78 && wr < M.redline * 0.55) { this.gear--; this.shiftT = 0.1; }
          }
        }
        const gr2 = M.gears[this.gear - 1] * M.final;
        const wr2 = Math.max(0, vl) / M.rw * gr2 * 9.5493;
        this.rpmTarget = M.ev ? wr2 : Math.max(wr2, M.idle + (M.redline * 0.62 - M.idle) * thr);   // (an electric motor turns with the wheels only)
        const Kp = PWR_MULT * M.kw * 1000 * 0.88 / m * (1 - 0.22 * (this.dmgMode === 2 ? this.dmg : 0)) * (this.flt ? 1 - 0.3 * sstep(ENG_HOT[0], ENG_HOT[1], this.flt.enT) : 1);   // (a hot engine: less power)
        let Fsw = m * Kp / Math.max(Math.abs(vl), 4) * thr * (this.man ? manK(this, M, vl) : 1);   // (the manual gearbox: the limiter, a bogging engine)
        if (this.shiftT > 0) Fsw *= 0.7;
        Fsw -= (1 - thr) * m * K.engBrk * sstep(2, 20, vl);
        F = Fsw;
      } else {
        const gr = 3.3 * M.final;
        const wr = Math.max(0, -vl) / M.rw * gr * 9.5493;
        this.rpmTarget = M.ev ? wr : Math.max(wr, M.idle + 2500 * thr);
        F = -M.Tmax * 0.8 * gr * eff / M.rw * thr * (vl < -8 ? 0 : 1);
      }
      if (this.shiftT > 0) this.shiftT -= dt;
      if (this.locked) this.rpmTarget = M.ev ? 0 : M.idle + (M.redline * 0.88 - M.idle) * this.inThr;   // (on the grid: revving, but not an electric motor)
      if (!grounded) F = 0;
      const share = M.drive === 'AWD' ? 0.68 : M.drive === 'FF' ? 0.6 : M.drive === 'RR' ? 0.62 : 0.55;   // (RR: the engine over the driven wheels)
      const lchK = this.lch && !this.lch.done ? this.lch.k : 1;   // (the start: a late reaction, the driven wheels spinning away, see LAUNCH)
      const plx = this.plx ? this.plx.k : 0, plxK = 1 + PIT_LAUNCH.boost * plx;   // (a perfect exit out of the pits: more drive and grip, no wheelspin, see PIT_LAUNCH)
      if (plx && F > 0) F *= plxK;
      const Fdmax = (this.tl ? this.tracG * G * (m * share + tlKing(this)) : this.tracG * G * m * share) * muDrv * (0.42 + 0.58 * sstep(0.5, 9, Math.abs(vl))) * (M.aero ? 1 + this.aeroK * spd * spd : 1) * lchK * plxK;   // (the formula's wings press the driven wheels down too; a semi-trailer's kingpin the drive axle: tlKing)
      let spin = 0;
      if (Math.abs(F) > Fdmax) { spin = Math.abs(F) / Fdmax - 1; F = Math.sign(F) * Fdmax; }
      this.spin = thr > 0.2 && grounded ? spin * (M.spinK || 1) * (1 - Math.min(1, 2 * plx)) : 0;   // (a perfect exit: none while half of it or more is left)
      // ---- brakes: a quick ramp, capped below the grip (they never lock), along the travel ----
      this.csB += clamp(brk - this.csB, -K.brkDn * dt, K.brkUp * dt);
      const bF = this.csB;
      const fb = spd > 0.05 && grounded ? Math.min((bF * K.brk * this.brakeG * (this.flt ? 1 - (1 - FADE_K) * sstep(BRK_FADE[0], BRK_FADE[1], this.flt.brT) : 1) + hb * K.hbBrk) * G * m * (0.55 + 0.45 * muBrk) * wB, spd * m / dt) : 0;   // (hot brakes fade; a wet or a winter road: wB)
      this.lock = grounded && hb > 0.5 && spd > 4 ? 1 : 0;
      // ---- the demand: a path rate, and the drift attitude that goes with it ----
      const v = Math.max(spd, 0.5);
      const gA = this.aeroK ? 1 + this.aeroK * spd * spd : 1, dmgG = 1 - K.dmgGrip * (this.dmgMode === 2 ? this.dmg : 0);
      const aL = K.aL * P.amax * G * muLat * gA * dmgG;                                             // flat lateral limit (m/s^2)
      const tv = clamp(K.tv0 * Math.pow(v / 27.78, K.tvE), K.tvLo, K.tvHi) * (1 + K.tvLoose * (1 - Math.min(1, muLat))) * (CP.tv || 1);   // (CP.tv: the formula's tidier slides)
      const kvU = ARC[M.id] ? P.kv / ARC[M.id].kv : 1;                                            // tyre upgrade: a slightly tighter hairpin rate
      const wCap = Math.min(aL / v, K.wMax * CP.w * kvU, v / (this.tl ? TLK.rMin : K.rMin)) * CA.lock;   // path rate at full steer (a semi-trailer behind: a wider turn, TLK.rMin)
      this.csWcap = wCap;
      const lo = sstep(2.5, 8, spd);                                                               // 0: parking (kinematic), 1: drift law
      const wD = s * wCap;
      const dwD = (wD - this.csWd) / dt; this.csWd = wD;
      const dir = s > 0.01 ? 1 : s < -0.01 ? -1 : 0, sA = Math.min(1, Math.abs(s));
      const aSS = tv * wD * lo;                                                                    // B0: attitude = tau_v x path rate
      // pedal and drive-type terms (rad, + = more rotation into the turn); only while steering, never in a straight line
      const bxT = CP.bx * CA.bx * ai * Math.min(1, bF / K.bxFull) * sA * sstep(8, 16, spd) * dir;   // (full effect from 60 % brake)
      this.csBx += (bxT - this.csBx) * Math.min(1, dt / (Math.abs(bxT) > Math.abs(this.csBx) ? K.bxOn : K.bxOff));
      this.csCo += ((thr < 0.1 && bF < 0.05 ? 1 : 0) - this.csCo) * Math.min(1, dt / K.coastT);
      const lay = CA.layer * ai, turnSg = Math.sign(this.wPath) || dir;
      if (CP.liftP && this.csThrP > 0.5 && thr < 0.1 && Math.abs(this.csAn) > K.liftA * aL) this.csLt = turnSg;   // FR/MR: a sudden lift in a loaded corner
      this.csLt *= Math.exp(-dt / K.liftT);
      this.csLp += (this.csLt - this.csLp) * Math.min(1, dt / K.liftOn);
      this.csThrP = thr;
      const rotX = CP.pwr * lay * thr * Math.min(1, this.spin * 1.5) * sA * dir * (1 - sstep(22, 30, spd)) + CP.liftP * lay * this.csLp;
      const pathX = K.kPath * rotX;
      // lead: on a rising demand the nose rotates first and settles back 2-3 deg (attitude only, B4e/B4f); on a falling demand
      // the attitude, and with it the path, unwinds ahead of the steer: the nose stops while the path still turns (B4i)
      const leadIn = wD * dwD > 0 ? tv * K.lead * dwD * lo : 0;
      const leadOut = wD * dwD < 0 ? clamp(tv * K.leadOut * dwD, -0.8 * Math.abs(aSS), 0.8 * Math.abs(aSS)) * lo : 0;
      const attX = this.csBx + dir * sA * (CP.coast * this.csCo + CP.thr * thr) * lo + leadIn
        + (1 - K.kPath) * rotX + K.hbX * hb * clamp(2 * s, -1, 1);
      const aP = aSS + leadOut + pathX, aU = aP + attX, c7 = 0.7 * K.ceil, c3 = 0.3 * K.ceil;
      let aT = Math.abs(aU) < c7 ? aU : Math.sign(aU) * (c7 + c3 * Math.tanh((Math.abs(aU) - c7) / c3));   // soft ceiling 38 deg
      // ---- surface-edge kick: a grip step between the axles or a drag step between the sides gives one bounded yaw kick ----
      const dRaw = K.kFR * (latFw - latBw) * turnSg * Math.min(1, Math.abs(this.csAn) / Math.max(1, aL)) + K.kLR * (dragP - dragN) / G;
      if (this.csKs == null) this.csKs = dRaw;
      this.csKs += (dRaw - this.csKs) * Math.min(1, dt / K.kickHp);
      this.csK += (clamp((dRaw - this.csKs) * CA.kick, -K.kickMax, K.kickMax) - this.csK) * Math.min(1, dt / K.kickOn);
      this.csKc *= Math.exp(-dt / K.tapDecay);   // contact kick (set by carCollide)
      aT = clamp(aT + this.csK + this.csKc, -CA.hard, CA.hard);
      this.csAT = aT;
      // ---- attitude servo: a quick ramp in; unwinding at ~0.8 tau_v (the nose stops while the travel catches up) ----
      // (building: quick; unwinding toward a smaller demand: ~0.8 tau_v, the exit; a demand to the other side: a quick flick)
      const err = aT - att, building = aT * att >= 0 && Math.abs(aT) > Math.abs(att);
      const rate = (bF > 0.3 ? K.rateB : K.rateN) * CP.turn;
      const tOut = K.tOutK * CP.out * CA.out * tv, kRev = clamp(-aT * Math.sign(att) / 0.05, 0, 1);
      const dAtt = clamp(building ? err * CP.turn / K.tIn : err / (tOut + (K.tRev - tOut) * kRev), -rate, rate);
      // ---- path law: the travel swings toward the nose at (path share of the attitude) / tau_v, inside the friction ellipse ----
      const rho = Math.abs(aU) > 0.02 ? clamp(aP / aU, 0, 1.3) : 1;
      let wN = lo * rho * (att - (1 - K.kickPath * (CP.tv || 1)) * (this.csK + this.csKc)) / tv + (1 - lo) * wD;   // (CP.tv: the same path swing from a kick as the road cars)
      if (!fwd || !grounded) wN = 0;
      const aC = K.comb * aL, aNeed = Math.min(aL, Math.abs(wN) * v);
      if (F > 0 && fwd) F = Math.min(F, m * Math.sqrt(Math.max(0, aC * aC - aNeed * aNeed)));   // power costs grip: the drive gets what the cornering leaves
      const aX = Math.max(Math.abs(F), fb) / m;                                                  // (brakes first: the cornering gets what they leave)
      const aN = Math.min(aL, Math.sqrt(Math.max(0, aC * aC - aX * aX)));
      wN = clamp(wN, -aN / v, aN / v);
      const gl = this.ck ? this.ck.gl : (this.xgl || 0);   // (a crash in the run from the police: the grip lost for a moment, see CRASH; Razbijanje · nov način's knock: xgl)
      if (gl > 0) wN *= 1 - gl;
      this.csAn = wN * spd;
      // ---- forces (body frame): drive along the body (its sideways part is inside the path law), brakes along the travel, slide scrub ----
      let Fx = 0, Fy = 0;
      const ux = spd > 0.05 ? vl / spd : 1, uy = spd > 0.05 ? vt / spd : 0;
      if (fwd && spd > 1) { const Fd = F * Math.cos(Math.min(1.2, ab)); Fx += ux * Fd; Fy += uy * Fd; } else Fx += F;
      if (fb > 0) { Fx -= ux * fb; Fy -= uy * fb; }
      if (fwd && grounded && spd > 1.5) { const sc = m * K.scrub * Math.abs(this.csAn) * Math.min(2, Math.tan(Math.min(1.1, ab))); Fx -= ux * sc; Fy -= uy * sc; }
      const lowGrip = 1 - sstep(3, 8, spd);
      if ((lowGrip > 0 || !fwd) && grounded) Fy += clamp(-vt * m / dt, -G * m * 1.5, G * m * 1.5) * (fwd ? lowGrip : 1);
      if (gl > 0 && grounded && fwd) Fy += clamp(-vt * m / dt, -G * m * CRASH.slide, G * m * CRASH.slide) * gl * (1 - lowGrip);   // (the tyres scrub the slide)
      // ---- air + rolling + surface drag, slope, bank (shared blocks) ----
      const cdA = m * SW_DRAG * (M.cDrag / 0.42) * (this.drs ? DRS_DRAG : 1) * (this.tow ? 1 - TOW_DRAG * this.tow : 1);
      Fx -= cdA * vl * spd + (grounded ? (0.015 * m * G) * Math.tanh(vl * 1.5) : 0);
      Fy -= cdA * 1.6 * vt * spd;
      if ((dragC0 > 0 || dragC1 > 0) && spd > 0.05 && grounded) {
        const dec = (dragC0 * Math.min(1, spd / 3) + dragC1 * spd) * m;
        Fx -= ux * dec; Fy -= uy * dec;
      }
      let Fgrav = 0;
      if (trk.def.gradeForce && grounded && !this.locked) {
        const gH = this.gradeNow * (ch * this.q.tx + sh * this.q.tz);
        const hold = (brk > 0.05 || hb > 0.5) && thr < 0.05 && spd < 0.4;
        if (!hold) { Fgrav = -m * G * gH / Math.sqrt(1 + gH * gH); Fx += Fgrav; }
      }
      if (this.bankSl && grounded) { const b2 = trk.bank2 && !trk.bank, a2 = -G * this.bankSl / Math.sqrt(1 + this.bankSl * this.bankSl), wx = (b2 ? this.bnx : this.q.nx) * a2, wz = (b2 ? this.bnz : this.q.nz) * a2, fl = m * (wx * ch + wz * sh);
        Fx += fl; Fy += m * (-wx * sh + wz * ch); Fgrav += fl; }
      if (this.hl && this.hl.on && grounded) { const hl = this.hl, k = -m * G / Math.sqrt(1 + hl.lat * hl.lat + hl.lon * hl.lon); Fx += k * hl.lon; Fy += k * hl.lat; Fgrav += k * hl.lon; }   // (down a hill's slope, hillGround)
      // ---- yaw: follow (path rate + attitude rate) with a short lag and a yaw-acceleration limit ----
      let rT = clamp(wN + dAtt, -K.rMax, K.rMax);
      if (!fwd) rT = (vl < -0.5 ? -stIn : 0) * Math.min(Math.abs(vl) / P.rmin, 1.6);   // reversing: kinematic
      if (!grounded) rT = this.w * Math.exp(-dt / K.airYawT);                            // no steering in the air; the spin dies away
      const rA = bF > 0.3 ? K.rAccB : K.rAcc;
      if (gl > 0 && grounded) { const w0 = this.w, wF = w0 * Math.exp(-dt / CRASH.yawT) - Math.sign(w0) * Math.min(Math.abs(w0), CRASH.yawC * dt), wS = w0 + clamp((rT - w0) * Math.min(1, dt / K.tR), -rA * dt, rA * dt); this.w = wS + (wF - wS) * gl; }   // (spinning freely, the steering coming back)
      else if (grounded) this.w += clamp((rT - this.w) * Math.min(1, dt / K.tR), -rA * dt, rA * dt); else this.w = rT;
      // ---- integrate: forces, then the path turn as an exact rotation of the velocity (no speed gained or lost by turning) ----
      const ax = (Fx * ch - Fy * sh) / m, az = (Fx * sh + Fy * ch) / m;
      this.vx += ax * dt; this.vz += az * dt;
      if (wN !== 0) { const cr = Math.cos(wN * dt), sr = Math.sin(wN * dt), vx0 = this.vx; this.vx = vx0 * cr - this.vz * sr; this.vz = vx0 * sr + this.vz * cr; }
      this.x += this.vx * dt; this.z += this.vz * dt; this.h += this.w * dt;
      if (slx || slz) { const sm = Math.hypot(slx, slz), aS0 = Math.max(0.35 * aL, Math.sqrt(Math.max(0, aL * aL - this.csAn * this.csAn))), aS = krOn(this) ? kSlideR(aS0, sm, spd, gl) : aS0, dv = grounded ? Math.min(aS, sm / (clamp(SL_T * spd, 0.04, 0.25) * (KC ? KC.slT : 1))) * dt : 0, k = sm > dv ? 1 - dv / sm : 0;   // (the tyres scrub the push: in SL_T x speed s while it is small, at most with what grip the corner leaves, a third at least; Realistična: a big push or a car without its grip slides on, kSlideR)
        slx *= k; slz *= k; this.x += slx * dt; this.z += slz * dt; }   // (its speed put back at the end, past the stopped car's hold)
      if (trk.hasElev || trk.ground2) {   // (NEW VERSION · TEST 1: the new map's hills on a flat track)
        if (this.air) {
          this.airT += dt; this.vy -= JUMP_G * dt; this.y += this.vy * dt;
          if (this.y <= this.roadY) { const lv = M.landV || 11, lk = M.landK || 1;   // (the truck: a harder landing before it breaks, less speed lost)
            this.impactVY = this.vy; if (this.vy < -lv) knock(this, (-this.vy - lv) * 0.01); this.y = this.roadY; this.vy = 0; this.air = 0; this.landT = clamp(-this.impactVY * 0.02 + 0.05, 0.05, 0.2); this.airT = 0; const sc = clamp(-this.impactVY * 0.016 * lk, 0, 0.13 * lk); this.vx *= (1 - sc); this.vz *= (1 - sc); }
        } else { this.y = this.roadY; this.vy = this.gradeNow * vl; if (this.landT > 0) this.landT -= dt; }
      } else { this.y = 0; }
      this.axF += (((Fx - Fgrav) / m) - this.axF) * Math.min(1, dt * 7);
      if (spd < 0.08 && thr < 0.05 && Math.abs(F) < 1) { this.vx *= 0.8; this.vz *= 0.8; this.w *= 0.8; }
      this.vl = vl; this.vt = vt;
      this.drift = sstep(0.1, 0.45, ab);
      // effects (the renderer's skid marks, the squeal): marks in real drifts (> 7 deg), not in every bend
      this.latR = spd * Math.sin(fwd && grounded ? Math.min(1.2, Math.max(0, ab - 0.12)) : 0) * 0.5 + (this.lock ? 2.5 : 0);
      this.slipR = Math.atan2(this.latR, Math.abs(vl) + 0.6);
      this.slipF = Math.min(0.25, ab * 0.3);
      this.delta = vl >= -0.3 ? clamp(0.1 * s + 0.5 * (aT - att), -0.26, 0.26) : clamp(-0.35 * stIn, -M.steerMax, M.steerMax);   // small, into the turn (C2)
      const rt = this.rpmTarget + (this.spin > 0.05 ? Math.min(2500, this.spin * 5000) : 0) + (this.drift > 0.3 && thr > 0.5 ? 500 * this.drift : 0);
      this.rpm += (Math.min(M.redline * 1.02, rt) - this.rpm) * Math.min(1, dt * 14);
      if (this.flt) this._heat(dt, fb, spd, thr, m);   // (failures: the brakes and the engine warm up, a cut tyre goes down)
      if (gl > 0) { if (this.ck) this.ck.gl = Math.max(0, gl - dt / this.ck.glT); else { this.xgl = Math.max(0, gl - dt / (this.xglT || 0.9)); } }   // (xglT: the versions' knock, KV glT)
      if (slx || slz) { this.vx += slx; this.vz += slz; this.cSx = slx; this.cSz = slz; this.cSr = (this.vx * slx + this.vz * slz) / Math.hypot(slx, slz); }   // (Trki med avti: the push across that is left, kTake; cSr above)
    }

    /* 'nova' handling (NVK above): the tyres' forces. A step longer than 1/110 s (a far car of a big field, LOD) is worked out in steps of
       1/120 s at most, so the tyres' forces stay stable */
    stepNova(dt, trk) {
      this.px = this.x; this.pz = this.z; this.ph = this.h; this.py = this.y;
      const n = dt > 1 / 110 ? Math.ceil(dt * 120 - 1e-6) : 1;
      for (let i = 0; i < n; i++) this._nova(dt / n, trk);
    }
    _nova(dt, trk) {
      const M = this.m, P = this.arc || ARC[M.id] || ARC.kaze, A = this.assist, K = NVK, KC = CSK, lv = ASSISTS.indexOf(A);
      const CA = CSASSIST[lv] || CSASSIST[2], NA = NVASSIST[lv] || NVASSIST[2], CP = CSP[M.id] || CSP.kaze, SL = this.nvSl ? K.slide : null, balR = SL ? SL.balR : K.balR;
      if (trk.hasElev) { trk.query(this.x, this.z, this.q.i, this.q); const e = trk.elevAt(this.q.s, _elv); this.roadY = trk.def.barrier ? trk.elevAt(trk.hs(this.q), _elv2).y : e.y; this.gradeNow = e.grade; this.curvNow = e.curv;   // (as cs: def.barrier, the height continuous over the run-off)
        if (this.q.k >= 0 && this.q.fb > 0) { this.roadY = this.q.y; this.gradeNow = this.q.g; this.curvNow *= 1 - this.q.fb; }   // (as cs: a side road's own height)
        if (trk.def.ringH) this.roadY = trk.ringY(this.x, this.z, this.roadY); }   // (as cs: round a roundabout, its zone's own surface)
      else { this.roadY = 0; this.gradeNow = 0; this.curvNow = 0; }
      if (trk.bank) { trk.bankAt(this.q.s, this.q.d, _bk); this.roadY += _bk.dy; this.bankSl = _bk.sl; }
      if (trk.ground2) nvGround(this, trk);
      if (trk.bank2 && !trk.bank) { trk.bank2(this.x, this.z, _bk2); const ob = !_bk2.sl && this.mxSl; this.bankSl = ob ? this.mxSl : _bk2.sl; this.bnx = ob ? this.mxBx : _bk2.nx; this.bnz = ob ? this.mxBz : _bk2.nz; }
      if (trk.hill && trk.hasElev) hillGround(this, trk);   // (Chapman's Peak: on a hill's foot behind the barrier line, Track.hill)
      if (this.rl) { this.xRollStep(dt); return; }
      if (this.csKc) { this.w += this.csKc * K.kick; this.csKc = 0; }   // (cs's attitude kick from the traffic, debris or the police: a turn of the yaw here)
      if (this.nvH !== this.h) this.nvA = 0;   // (the heading set from outside, e.g. put back on the road: no slide carried over)
      const nA = this.nvA || 0, ch = Math.cos(this.h - nA), sh = Math.sin(this.h - nA);   // (the tyres' frame: the body turned back by its slide nA)
      const cb = Math.cos(this.h), sb = Math.sin(this.h);
      const vl = this.vx * ch + this.vz * sh, vt = -this.vx * sh + this.vz * ch;
      const spd = Math.hypot(vl, vt), m = M.mass + (this.fuelKg || 0), a = M.a, b = M.b, L = a + b;
      if ((trk.hasElev || trk.ground2) && !this.air) {
        const accSurf = vl * vl * this.curvNow;
        if (spd > 6 && accSurf < -JUMP_G * 0.85) { this.air = 1; this.vy = this.gradeNow * vl; this.airT = 0; }
      }
      const grounded = !this.air;
      // ---- per-wheel surfaces (as cs): each axle's drive and side grip, the drag on each side; a wheel kicked up off a kerb grips less ----
      const Z = this.nvZ || (this.nvZ = [0, 0, 0, 0, 0, 0, 0, 0]);   // (the kerbs' lift of each wheel, m, and its rate, m/s: below)
      const tw = this.tw, wpos = _wpos; wpos[0][0] = a; wpos[0][1] = -tw; wpos[1][0] = a; wpos[1][1] = tw; wpos[2][0] = -b; wpos[2][1] = -tw; wpos[3][0] = -b; wpos[3][1] = tw;
      let muF = 0, muR = 0, curb = 0, kb = 0, dragC0 = 0, dragC1 = 0, latF = 0, latB = 0, dragP = 0, dragN = 0, gb = 0, gF = 0, gR = 0, skB = 0, skG = 0;
      const gn = this.nvG || (this.nvG = [0, 0, 0, 0]);   // (the grass's bumps under each wheel, -1..1: below)
      const kg = this.kt ? ktGrip(this) : null;   // (the Kolibri's own tyres, Car.kt, as cs: each wheel's wear, cold after a stop; a tyre on fire)
      for (let k = 0; k < 4; k++) {
        const wx = this.x + wpos[k][0] * cb - wpos[k][1] * sb, wz = this.z + wpos[k][0] * sb + wpos[k][1] * cb;   // (the wheels where the body has them)
        const q = trk.query(wx, wz, this.wq[k].i >= 0 ? this.wq[k].i : this.q.i, this.wq[k]);
        const sf0 = trk.surface(q), sf = sf0 === 5 && trk.surf2 ? trk.surf2(wx, wz, this.y) : sf0, off = LOOSE[sf] && !(this.inPit && M.loose > 1), fl = this.flat & (1 << k), pf = this.flt && this.flt.pw === k ? this.flt.pk : 0, wl = this.wreck ? this.wreck.wl & (1 << k) : 0; this.ws[k] = sf === 9 ? 2 : sf;   // (as cs: the tall grass is grass to the rest of the game)
        const snw = trk.snowK && (sf === 5 || sf === 6), sk = snw ? trk.snowK / this.wx.r : 1; skG += sk * 0.25; skB += (snw ? trk.snowK / this.wx.rb : 1) * 0.25;   // (winter gravel packed with snow: its share of the grip, and of the brakes below; the rain's share taken out, snow on snow)
        const S = CSSURF[sf], lk = (M.loose && off ? M.loose : 1) * (wl ? LOSTW.tr : fl ? FLAT.tr : 1 - (1 - PUNC_TR) * pf) * sk * (kg ? kg[k] : 1) * (this.dTy ? deliTyre(this.dTy, sf, trk, this.wet, this.wx) : 1), tr = S.tr * lk;
        const lt = S.lat * lk * (kg ? kg[4] : 1) * (M.loose && off ? (1 - (1 - M.loose) * K.slick) / M.loose : 1) * (sf === 1 ? K.kerbLat : 1) * (1 - clamp(Z[4 + k] * K.kerbG, 0, 0.35));   // (slicks on loose ground: K.slick of cs's side grip lost)
        if (k < 2) muF += tr * 0.5; else muR += tr * 0.5; if (sf === 1) { curb++; kb |= 1 << k; }
        if (sf === 2 || sf === 9) { const n = Math.sin(K.grK * (1.9 * wx + 0.7 * wz)) * Math.sin(K.grK * (1.3 * wz - 0.4 * wx) + 1.7); gn[k] = n; gb |= 1 << k; if (k < 2) gF += n; else gR += n; }   // (the grass, the tall grass too: a bumpy field, the same bumps in the same place)
        const ld = (M.looseDrag && off ? M.looseDrag : 1) * (sf === 2 || sf === 9 ? K.grassD : 1);   // (the tall grass: cs's own drag for it, as much more than the grass's as in cs)
        const c0 = wl ? S.c0 * ld + LOSTW.c0 : fl ? S.c0 * ld + FLAT.c0 : S.c0 * ld + FLAT.c0 * pf, c1 = wl ? S.c1 * ld + LOSTW.c1 : fl ? S.c1 * ld + FLAT.c1 : S.c1 * ld + FLAT.c1 * pf;
        const dk = (c0 * Math.min(1, spd / 3) + c1 * spd) * 0.25;
        dragC0 += c0 * 0.25; dragC1 += c1 * 0.25;
        if (k < 2) latF += lt * 0.5; else latB += lt * 0.5;
        if (k & 1) dragP += dk; else dragN += dk;
      }
      this.onCurb = curb;
      const wg = this.wet * (this.glassK || 1), muSurf = (muF + muR) * 0.5 * wg;
      const wB = this.wx.b * skB, muBrk = muSurf / (this.wx.k * skG);   // (the brakes, as cs: the road's own grip softened, times the weather's share of the brakes)
      const muDrv = M.drive === 'FF' ? muF * wg : M.drive === 'AWD' ? muSurf : muR * wg;
      latF *= wg; latB *= wg;
      const fwd = vl > 0.5;
      const beta = spd > 1.5 && fwd ? Math.atan2(vt, vl) : 0;   // (in the tyres' frame; the body's is beta - nA)
      const ab = Math.abs(beta);
      const vAng = Math.atan2(this.vz, this.vx);
      const wp = spd > 2 && this.vAngP != null ? wrapPi(vAng - this.vAngP) / dt : 0;
      this.vAngP = vAng;
      this.wPath += (wp - this.wPath) * Math.min(1, dt * 18);
      const ft = this.flt, stIn = this.locked ? 0 : this.steer + (ft && ft.pw >= 0 ? (ft.pw & 1 ? 1 : -1) * (ft.pw < 2 ? 0.03 : 0.015) * ft.pk * Math.min(1, spd / 10) : 0) + (XR.handle && this.dmgMode === 2 ? clamp((this.cd[1] - this.cd[0]) * 0.06, -0.05, 0.05) * Math.min(1, spd / 10) : 0);
      let thr = this.locked ? 0 : this.inThr, brk = this.inBrk;
      const hb = this.locked ? 0 : this.inHand;
      // ---- steering shaping (as cs) ----
      let s = this.csS;
      if (this.isPlayer && this.digitalSteer) { const out = Math.abs(stIn) > Math.abs(s) && stIn * s >= 0, r = out ? 1 / CA.stOn : 1 / KC.stOff; s += clamp(stIn - s, -r * dt, r * dt); }
      else s += (stIn - s) * Math.min(1, dt / KC.stA);
      this.csS = s;
      // ---- gearbox + engine (cs's shared block) ----
      if (trk.def.gradeForce) { if (this.inBrk <= 0.1) this.revNo = false; else if (vl < -0.3 && this.gear !== -1) this.revNo = true; }
      if (this.gear === -1) {
        const revThr = brk; brk = thr; thr = revThr;
        if (this.inThr > 0.1 && vl > -1.0) { this.gear = 1; thr = this.inThr; brk = 0; }
      } else if (this.inBrk > 0.1 && this.inThr < 0.1 && vl < 0.6 && !this.locked && !this.noReverse && !this.revNo) {
        this.revHold += dt; if (this.revHold > 0.3) { this.gear = -1; this.revHold = 0; }
      } else this.revHold = 0;
      if (M.vLim && this.gear > 0) thr *= clamp((M.vLim / 3.6 - vl) / 0.6, 0, 1);
      let F = 0; const eff = 0.88;
      if (this.gear > 0) {
        const gr = M.gears[this.gear - 1] * M.final;
        const wr = Math.max(0, vl) / M.rw * gr * 9.5493;
        if (this.man) manShift(this, M, vl, dt);   // (the manual gearbox, the drag race: only the shifts asked for)
        else if (this.shiftT <= 0) {
          if (wr > M.redline * 0.95 && this.gear < M.gears.length) { this.gear++; this.shiftT = 0.1; }
          else if (this.gear > 1) {
            const wrLow = Math.max(0, vl) / M.rw * M.gears[this.gear - 2] * M.final * 9.5493;
            if (wrLow < M.redline * 0.78 && wr < M.redline * 0.55) { this.gear--; this.shiftT = 0.1; }
          }
        }
        const gr2 = M.gears[this.gear - 1] * M.final;
        const wr2 = Math.max(0, vl) / M.rw * gr2 * 9.5493;
        this.rpmTarget = M.ev ? wr2 : Math.max(wr2, M.idle + (M.redline * 0.62 - M.idle) * thr);
        const Kp = PWR_MULT * M.kw * 1000 * 0.88 / m * (1 - 0.22 * (this.dmgMode === 2 ? this.dmg : 0)) * (this.flt ? 1 - 0.3 * sstep(ENG_HOT[0], ENG_HOT[1], this.flt.enT) : 1);
        let Fsw = m * Kp / Math.max(Math.abs(vl), 4) * thr * (this.man ? manK(this, M, vl) : 1);
        if (this.shiftT > 0) Fsw *= 0.7;
        Fsw -= (1 - thr) * m * KC.engBrk * sstep(2, 20, vl);
        F = Fsw;
      } else {
        const gr = 3.3 * M.final;
        const wr = Math.max(0, -vl) / M.rw * gr * 9.5493;
        this.rpmTarget = M.ev ? wr : Math.max(wr, M.idle + 2500 * thr);
        F = -M.Tmax * 0.8 * gr * eff / M.rw * thr * (vl < -8 ? 0 : 1);
      }
      if (this.shiftT > 0) this.shiftT -= dt;
      if (this.locked) this.rpmTarget = M.ev ? 0 : M.idle + (M.redline * 0.88 - M.idle) * this.inThr;
      if (!grounded) F = 0;
      const share = M.drive === 'AWD' ? 0.68 : M.drive === 'FF' ? 0.6 : M.drive === 'RR' ? 0.62 : 0.55;
      const lchK = this.lch && !this.lch.done ? this.lch.k : 1;
      const Fdmax = (this.tl ? this.tracG * G * (m * share + tlKing(this)) : this.tracG * G * m * share) * muDrv * (0.42 + 0.58 * sstep(0.5, 9, Math.abs(vl))) * (M.aero ? 1 + this.aeroK * spd * spd : 1) * lchK;   // (a semi-trailer's kingpin presses the drive axle: tlKing, as in cs)
      let spin = 0;
      if (Math.abs(F) > Fdmax) { spin = Math.abs(F) / Fdmax - 1; F = Math.sign(F) * Fdmax; }
      this.spin = thr > 0.2 && grounded ? spin * (M.spinK || 1) : 0;
      // ---- brakes (as cs): a quick ramp, capped below the grip ----
      this.csB += clamp(brk - this.csB, -KC.brkDn * dt, KC.brkUp * dt);
      const bF = this.csB;
      const fb = spd > 0.05 && grounded ? Math.min((bF * KC.brk * this.brakeG * (this.flt ? 1 - (1 - FADE_K) * sstep(BRK_FADE[0], BRK_FADE[1], this.flt.brT) : 1) + hb * KC.hbBrk) * G * m * (0.55 + 0.45 * muBrk) * wB, spd * m / dt) : 0;
      this.lock = grounded && hb > 0.5 && spd > 4 ? 1 : 0;
      // ---- the demand: a path rate (the steer x its cap, as cs), and the wheels turned as far as the car's steady model needs for it ----
      const v = Math.max(spd, 0.5), gA = this.aeroK ? 1 + this.aeroK * spd * spd : 1;
      const mu0 = K.aL * P.amax * gA;                                                      // the axles' peak grip (g) on dry asphalt
      const lF0 = b / L, lR0 = a / L, hL = K.hK * (M.hcg || Math.min(0.5, 0.2 * L)) / L;   // (no hcg given: a small car's lower)
      const lF = clamp(lF0 - hL * this.axF / G, 0.25, 0.75), lR = 1 - lF;                   // the load: forward on the brakes, back on the throttle
      const kq = this.tl ? tlKing(this) : 0, xk = kq ? this.tl.D.kp[0] : 0;   // (a semi-trailer's kingpin presses its axles down too, the rear most: tlKing)
      const capF = kq ? mu0 * latF * G * (m * lF + kq * (xk + b) / L) : mu0 * latF * m * G * lF, capR = kq ? mu0 * latB * G * (m * lR + kq * (a - xk) / L) * balR : mu0 * latB * m * G * lR * balR;   // each axle's side peak (N)
      const kvU = ARC[M.id] ? P.kv / ARC[M.id].kv : 1;
      const aLs = mu0 * G * Math.min(latF, latB * balR) * K.capK;                       // the lateral acceleration full lock asks for (m/s^2)
      const wCap = Math.min(aLs / v, KC.wMax * CP.w * kvU, v / KC.rMin) * CA.lock;
      this.csWcap = wCap;
      const lo = sstep(K.vLo, K.vHi, spd), sA = Math.min(1, Math.abs(s));                 // lo 0: parking (kinematic), 1: the tyres
      const wD = s * wCap, aD = Math.abs(wD) * v, sg = Math.sign(wD);
      const alFn = nvSlip(aD / Math.max(0.1, mu0 * latF * G), K.aPk), alRn = nvSlip(aD / Math.max(0.1, mu0 * latB * G * balR), K.aPkR);
      const bSS = b * wD / v - sg * alRn;                                                  // the steady body slip that goes with it
      let dl = lo * (L * wD / v + sg * (alFn - alRn + K.lockX * sstep(0.8, 1, sA))) + (1 - lo) * Math.atan(L * wD / v);
      if (fwd && spd > 3) dl += lo * (NA.cs * (beta - bSS) + NA.yf * L * (wD - this.w) / v);   // the drift assist: toward the travel by its share of the excess slide; the yaw follow
      dl = clamp(dl, -K.stMax, K.stMax);
      // ---- the tyres: slip angles, the drive and brakes on the axles, the friction ellipse, the side forces ----
      const vlA = Math.max(vl, 1);
      const alF = Math.atan2(vt + a * this.w, vlA) - dl, alR = Math.atan2(vt - b * this.w, vlA);
      const dF = M.drive === 'FF' ? 1 : M.drive === 'AWD' ? 0.4 : 0;
      const exF = Math.max(1, capF * K.comb), exR = Math.max(1, capR * K.comb);
      if (F > 0 && fwd && grounded) {   // traction control (the drift assist's tc): the drive gets what the cornering leaves its axle(s), as in cs
        const aY = Math.max(aD, Math.abs(this.csAn)), left = (cap, ex, l0) => ex * Math.sqrt(Math.max(0, 1 - Math.min(1, m * aY * l0 / Math.max(1, cap)) ** 2)) * NA.tc;
        if (dF < 1) F = Math.min(F, left(capR, exR, lR0) / (1 - dF));
        if (dF > 0) F = Math.min(F, left(capF, exF, lF0) / dF);
        const sR = Math.abs(alR) / K.aPkR;   // (and the rear tyres' slip: past NA.ts of their peak the drive is cut back, the tail does not run away)
        if (dF < 1 && sR > NA.ts) F *= 1 - lo * (1 - Math.max(0.1, 1 - (sR - NA.ts) / 0.4));   // (not when parking or pulling away: lo)
      }
      const bS = clamp(lF + K.brkF + NA.bb, 0.5, 0.9);   // (the brakes' front share follows the load: on the brakes it moves forward)
      const FxF = clamp(F * dF - (fwd ? fb : 0) * bS, -exF, exF), FxR = clamp(F * (1 - dF) - (fwd ? fb : 0) * (1 - bS), -exR, exR);
      const gl = this.ck ? this.ck.gl : (this.xgl || 0);   // (a crash in the run from the police, Razbijanje's knock: the grip lost for a moment)
      const yK = lo * (1 - gl);
      const wsp = F > 0 && fwd ? clamp(spin * NA.sp, 0, 0.45) : 0;   // (the driven wheels spinning: their side grip goes too; the low assists only)
      const FyF = -Math.sign(alF) * capF * Math.sqrt(Math.max(0, 1 - (FxF / exF) ** 2)) * nvCurve(Math.abs(alF), K.aPk) * yK * (1 - wsp * dF);
      const FyR = -Math.sign(alR) * capR * Math.sqrt(Math.max(0, 1 - (FxR / exR) ** 2)) * nvCurve(Math.abs(alR), K.aPkR) * yK * (1 - wsp * (1 - dF));
      // ---- forces (body frame) and the yaw torque ----
      let Fx = 0, Fy = 0, Mz = 0;
      const ux = spd > 0.05 ? vl / spd : 1, uy = spd > 0.05 ? vt / spd : 0, cd = Math.cos(dl), sd = Math.sin(dl);
      if (fwd && grounded) {
        Fx += FxF * cd - FyF * sd + FxR; Fy += FxF * sd + FyF * cd + FyR;
        Mz += a * (FxF * sd + FyF * cd) - b * FyR;
      } else { Fx += F; if (fb > 0) { Fx -= ux * fb; Fy -= uy * fb; } }
      if (gb && fwd && grounded) { const fb2 = K.grB * m * G * 0.25 * Math.min(1, spd / 10); Fy += (gF + gR) * fb2; Mz += (a * gF - b * gR) * fb2; }   // (the grass's bumps knock the wheels on it sideways: the car fidgets, K.grB)
      const lowGrip = 1 - lo;
      if ((lowGrip > 0 || !fwd) && grounded) Fy += clamp(-vt * m / dt, -G * m * 1.5, G * m * 1.5) * (fwd ? lowGrip : 1);
      if (gl > 0 && grounded && fwd) Fy += clamp(-vt * m / dt, -G * m * CRASH.slide, G * m * CRASH.slide) * gl * lo;   // (the tyres scrub the slide)
      // ---- air + rolling + surface drag, slope, bank (cs's shared blocks); the drag of one side's wheels pulls the car round ----
      const cdA = m * SW_DRAG * (M.cDrag / 0.42) * (this.drs ? DRS_DRAG : 1) * (this.tow ? 1 - TOW_DRAG * this.tow : 1);
      Fx -= cdA * vl * spd + (grounded ? (0.015 * m * G) * Math.tanh(vl * 1.5) : 0);
      Fy -= cdA * 1.6 * vt * spd;
      if ((dragC0 > 0 || dragC1 > 0) && spd > 0.05 && grounded) {
        const dec = (dragC0 * Math.min(1, spd / 3) + dragC1 * spd) * m;
        Fx -= ux * dec; Fy -= uy * dec;
        if (fwd) Mz += tw * (dragP - dragN) * m;
      }
      let Fgrav = 0;
      if (trk.def.gradeForce && grounded && !this.locked) {
        const gH = this.gradeNow * (ch * this.q.tx + sh * this.q.tz);
        const hold = (brk > 0.05 || hb > 0.5) && thr < 0.05 && spd < 0.4;
        if (!hold) { Fgrav = -m * G * gH / Math.sqrt(1 + gH * gH); Fx += Fgrav; }
      }
      if (this.bankSl && grounded) { const b2 = trk.bank2 && !trk.bank, a2 = -G * this.bankSl / Math.sqrt(1 + this.bankSl * this.bankSl), wx = (b2 ? this.bnx : this.q.nx) * a2, wz = (b2 ? this.bnz : this.q.nz) * a2, fl = m * (wx * ch + wz * sh);
        Fx += fl; Fy += m * (-wx * sh + wz * ch); Fgrav += fl; }
      if (this.hl && this.hl.on && grounded) { const hl = this.hl, k = -m * G / Math.sqrt(1 + hl.lat * hl.lat + hl.lon * hl.lon); Fx += k * hl.lon; Fy += k * hl.lat; Fgrav += k * hl.lon; }   // (down a hill's slope, hillGround)
      // ---- the stability aid (the drift assist): past its slide angle a yaw torque back, while the slide still grows ----
      const att = bSS - beta;   // (the slide beyond the steady one the steer asks for)
      if (fwd && grounded && spd > 4) { const ex = Math.abs(att) - NA.att; if (ex > 0 && this.w * att > 0) Mz -= Math.sign(att) * NA.k * ex * this.I * lo; }
      // ---- yaw: the torque; parking: the kinematic turn; reversing as cs; in the air the spin dies away ----
      if (!grounded) this.w *= Math.exp(-dt / KC.airYawT);
      else if (!fwd) { const rT = (vl < -0.5 ? -stIn : 0) * Math.min(Math.abs(vl) / P.rmin, 1.6); this.w += (rT - this.w) * Math.min(1, dt / KC.tR); }
      else { this.w += Mz / this.I * dt; if (lowGrip > 0) this.w += (vl * Math.tan(dl) / L - this.w) * Math.min(1, dt / 0.05) * lowGrip; }
      this.w = clamp(this.w, -K.rMax, K.rMax);
      // ---- integrate ----
      const ax = (Fx * ch - Fy * sh) / m, az = (Fx * sh + Fy * ch) / m;
      this.vx += ax * dt; this.vz += az * dt;
      this.x += this.vx * dt; this.z += this.vz * dt; this.h += this.w * dt;
      // ---- the body's slide in a corner (K.attT): into the turn with the path rate, in phase with it; none when parking, reversing or spinning ----
      const aM = Math.max(0, (SL ? SL.attMax : K.attMax) + 0.2 - ab);   // (less of it the more the tyres slide themselves)
      const aT = !grounded ? nA : fwd ? clamp((SL ? SL.attT * wD : K.attT * this.wPath), -aM, aM) * sstep(5, 12, spd) * (1 - sstep(0.5, 1, ab)) : 0;   // (the sliding style: by the turn asked for, ahead of the path)
      const nA2 = nA + (aT - nA) * Math.min(1, dt / K.attLag);
      this.h += nA2 - nA; this.nvA = nA2; this.nvH = this.h;
      if (trk.hasElev || trk.ground2) {
        if (this.air) {
          this.airT += dt; this.vy -= JUMP_G * dt; this.y += this.vy * dt;
          if (this.y <= this.roadY) { const lv = M.landV || 11, lk = M.landK || 1;
            this.impactVY = this.vy; if (this.vy < -lv) knock(this, (-this.vy - lv) * 0.01); this.y = this.roadY; this.vy = 0; this.air = 0; this.landT = clamp(-this.impactVY * 0.02 + 0.05, 0.05, 0.2); this.airT = 0; const sc = clamp(-this.impactVY * 0.016 * lk, 0, 0.13 * lk); this.vx *= (1 - sc); this.vz *= (1 - sc); }
        } else { this.y = this.roadY; this.vy = this.gradeNow * vl; if (this.landT > 0) this.landT -= dt; }
      } else { this.y = 0; }
      this.axF += (((Fx - Fgrav) / m) - this.axF) * Math.min(1, dt * 7);
      if (spd < 0.08 && thr < 0.05 && Math.abs(F) < 1) { this.vx *= 0.8; this.vz *= 0.8; this.w *= 0.8; }
      // ---- the kerbs: each wheel on one lifts on a spring, kicked up at the entry by the speed (render.js: the body's heave, roll, pitch) ----
      const kb0 = this.nvKb | 0; this.nvKb = kb;
      for (let k = 0; k < 4; k++) {
        const on = (kb >> k) & 1;
        if (on && !((kb0 >> k) & 1) && grounded) Z[4 + k] += Math.min(0.45, K.kerbKick * spd);
        Z[4 + k] += (K.kerbW * K.kerbW * ((on ? K.kerbH : (gb >> k) & 1 ? K.grH * (0.5 + 0.5 * gn[k]) : 0) - Z[k]) - 2 * K.kerbZ * K.kerbW * Z[4 + k]) * dt;   // (on the grass: over its bumps)
        Z[k] = Math.max(-0.01, Z[k] + Z[4 + k] * dt);
      }
      this.nvY = (Z[0] + Z[1] + Z[2] + Z[3]) * 0.25; this.nvR = ((Z[0] + Z[2]) - (Z[1] + Z[3])) * 0.25 / tw; this.nvP = ((Z[0] + Z[1]) - (Z[2] + Z[3])) * 0.5 / L;
      // ---- what the others read (as cs): the slide, the skid marks and squeal, the front wheels' angle, the revs ----
      this.vl = vl; this.vt = vt;
      this.beta = beta - nA2; const aB = Math.abs(this.beta);   // (the body's slide: the tyres' and the body's own)
      this.csAn = (FyF * cd + FyR) / m; this.csAT = bSS - nA2;   // (the AI: its throttle eases off only past the steady slide, aiControl)
      this.drift = sstep(0.1, 0.45, aB);
      const sR = fwd && grounded ? Math.abs(alR) : 0;
      this.latR = spd * Math.sin(fwd && grounded ? Math.min(1.2, Math.max(0, Math.max(aB, sR) - 0.12)) : 0) * 0.5 + (this.lock ? 2.5 : 0);
      this.slipR = Math.atan2(this.latR, Math.abs(vl) + 0.6);
      this.slipF = fwd && grounded ? Math.min(0.25, Math.max(0, Math.abs(alF) - K.aPk * 0.5) * 0.8) : 0;
      this.delta = vl >= -0.3 ? dl : clamp(-0.35 * stIn, -M.steerMax, M.steerMax);
      const rt = this.rpmTarget + (this.spin > 0.05 ? Math.min(2500, this.spin * 5000) : 0) + (this.drift > 0.3 && thr > 0.5 ? 500 * this.drift : 0);
      this.rpm += (Math.min(M.redline * 1.02, rt) - this.rpm) * Math.min(1, dt * 14);
      if (this.flt) this._heat(dt, fb, spd, thr, m);
      if (gl > 0) { if (this.ck) this.ck.gl = Math.max(0, gl - dt / this.ck.glT); else { this.xgl = Math.max(0, gl - dt / (this.xglT || 0.9)); } }   // (xglT: the versions' knock, KV glT)
    }

    // failures (Car.flt, Race opts.faults): the brakes warm up with the work they do (their force by the speed: 0.094 °C a joule a kilogram)
    // and cool in the air going by; the engine with the power it gives (throttle by revs) against its radiator, the faster the car the more
    // air through it (running at 80-95 °C; hot when it toils slowly, as when its wheels spin in the gravel or it climbs at full throttle);
    // a cut tyre lets its air out over PUNC_T s. F.ev: 'brakes', 'engine' the moment they get hot (again once they have cooled), 'puncture'
    _heat(dt, fb, spd, thr, m) {
      const F = this.flt, M = this.m;
      F.brT += (fb * spd / m * 0.094 - (F.brT - 20) * (0.005 + 0.0006 * spd)) * dt;
      F.enT += (5.5 * (0.15 + 0.85 * thr) * Math.min(1, this.rpm / M.redline) - (F.enT - 20) * (0.006 + 0.0016 * spd)) * dt;
      if (F.brT > 850) F.brT = 850; if (F.enT > 140) F.enT = 140;   // (as hot as they get: glowing discs, a boiling engine)
      if (F.pw >= 0 && F.pk < 1) F.pk = Math.min(1, F.pk + dt / PUNC_T);
      if (F.brT > BRK_FADE[0] && !F.brH) { F.brH = true; F.ev = 'brakes'; } else if (F.brT < BRK_FADE[0] - 120) F.brH = false;
      if (F.enT > ENG_HOT[0] && !F.enH) { F.enH = true; F.ev = 'engine'; } else if (F.enT < ENG_HOT[0] - 15) F.enH = false;
    }
    step(dt, trk) { const r = this.phys === 'nova' ? this.stepNova(dt, trk) : this.stepCS(dt, trk); if (this.tl) tlStep(this, dt, trk); return r; }   // (a semi-trailer behind it: its own step on the kingpin, tlStep)
  }
  // a breakable vehicle's destruction state as new (Car.wreck; repairCar: all but the retirement and the refit counter)
  const wreck0 = (W) => { if (W.rule) W.rule.burn = 0; return Object.assign(W, { wl: 0, nL: 0, fix: W.fix || 0, seq: null, st: 0, at: null, hold: 0, lt: 0, dnf: !!W.dnf, dnfT: W.dnfT != null ? W.dnfT : null, side: W.side || 0,
    stop: !!W.stop, cr: W.cr || 0, fin: W.fin || null }); };
  const dnf = (c) => !!(c.wreck && c.wreck.dnf);   // out of the race (Odstop, see Race.retire)
  // a model whose part table has wheels (model.parts: every registered vehicle's; one of the 11 only once a patch def gives it a table):
  // its wheels come off and it drives on the hub, a wreck sheds what still hangs on, an AI one retires (the 11 without one: as always)
  const kitParts = (M) => !!(M && M.parts && M.parts.wheelFL);

  /* ---------------------------------------------------------------------
     COLLISIONS
     --------------------------------------------------------------------- */
  const _q = {}, _oq = {}, _fl = {};   // (_oq: Race._offRoad's; _fl: Race._land's)
  // a falling car on the drawn ground (Track.floor, Race._land): a ball of FLOOR_R (m) round its middle, FLOOR_R above its wheels; FLOOR_T (s): the
  // longest it slides on the slope once it touched it before it is put back on the road (the fall's 1.6 s at most, as ever)
  const FLOOR_R = 0.8, FLOOR_T = 0.5;
  // The damage a knock does (a wall, another car, the traffic, street furniture, a cyclist, a log, a hard landing, the roof on the road
  // rolling over): the formulas at those places times the vehicle's model.knockK (def.phys.knockK; 1 without one). The Kolibri's 1 / 3.5
  // (the user's: its typical crash 1 % instead of 3.5 %, every other in proportion). Only the knocks: not the fall down a drop (Race._fall:
  // a fixed heavy blow, its rule), Core.applyDamage called directly or the run from the police (its cars' own c.dmgK: its balance as it was)
  const knockK = (c) => c.dmgK ? 1 : c.m.knockK || 1;
  // the roof's sag (roofDmg 0..1, the renderer's) by the damage: from model.roof0 (def.phys.roof0; 0.4 without one) to 95 %; the Kolibri's from
  // 0 (the user's: its roof, what the camera behind it sees most, more caved in with every per cent)
  const roofOf = (c) => { const r0 = c.m.roof0; return r0 == null ? clamp((c.dmg - 0.4) / 0.55, 0, 1) : clamp((c.dmg - r0) / (0.95 - r0), 0, 1); };   // (without one: exactly as it always was, to the last bit)
  const knock = (c, amt, lx, lz) => applyDamage(c, amt * knockK(c), lx, lz);
  // Damage: overall 0..1 plus zones (0 front, 1 rear, 2 left = -z, 3 right = +z). lx/lz = local impact point
  // (x forward, z to the right); without a point the hit is spread over the whole car (hard landing).
  function applyDamage(c, amt, lx, lz) {
    if (!c.dmgMode || !(amt > 0) || c.pitG) return;   // (on the pit road: no damage, see Race.pitStep)
    if (c.dmgK) amt *= c.dmgK;   // (the run from the police: the patrol cars' reinforced bumpers, the player's car a little tougher)
    if (c.m.dmgK) amt *= c.m.dmgK;   // (a vehicle's own toughness, model.dmgK: a truck's frame, a kart's tubes)
    const d0 = c.dmg;
    c.dmg = Math.min(1, c.dmg + amt);
    if (lx == null) { for (let k = 0; k < 4; k++) c.dz[k] = Math.min(1, c.dz[k] + amt * 0.6); c.roofDmg = Math.max(c.roofDmg, roofOf(c)); spareOff(c); if (c.wreck) { wheelRule(c, d0, amt); if (c.kt) ktFire(c, d0, amt, -1); wreckCheck(c); } return; }
    if (c.kt) ktHit(c, amt, lx, lz, d0);   // (the Kolibri's tyres)
    const M = c.m, hl = M.len * 0.5, hw = M.wid * 0.5;
    const zone = Math.abs(lx) / hl >= Math.abs(lz) / hw ? (lx >= 0 ? 0 : 1) : (lz < 0 ? 2 : 3);
    c.dz[zone] = Math.min(1, c.dz[zone] + amt * 1.7);
    if (c.dents.length < 24) c.dents.push({ lx, lz, amt });
    if (XR.glass && amt >= GLASS.amt && (c.glassN || 0) < GLASS.perCar) {   // (Razbijanje: šipe: a pane broken by it, its glass on the road there: Race._glassStep)
      c.glassN = (c.glassN || 0) + 1; const gh = Math.cos(c.h), gs = Math.sin(c.h); (c.glassReq || (c.glassReq = [])).push(c.x + lx * gh - lz * gs, c.z + lx * gs + lz * gh); }
    // corner damage (FL, FR, RL, RR): a solid hit on a corner breaks that corner's light (a breakable vehicle, kitParts: the reach of a
    // hit grows with its length, so the wheels of a long one, far in from its corners, still feel it)
    const kx = [hl, hl, -hl, -hl], kz = [-hw, hw, -hw, hw], fo = kitParts(M) ? 1.6 * clamp(M.len / 4.4, 1, 1.5) : 1.6;
    for (let k = 0; k < 4; k++) { const wg = Math.max(0, 1 - Math.hypot(lx - kx[k], lz - kz[k]) / fo); c.cd[k] = Math.min(1, c.cd[k] + amt * wg * 1.8); if (c.cd[k] >= 0.16) c.lightOut[k] = 1; }
    if (zone < 2) { const k0 = zone * 2; if (!c.lightOut[k0] && !c.lightOut[k0 + 1]) c.lightOut[k0 + (lz < 0 ? 0 : 1)] = 1;   // (a knock on the front or the rear: at least one of that end's lamps, the nearer one, broken at the first)
      if (!(c.lamp1 & (3 << k0))) c.lamp1 = (c.lamp1 | 0) | (1 << (k0 + (lz < 0 ? 0 : 1))); }   // (lamp1: that first knock's nearer lamp, bit k, whatever broke before (a side knock's corner); the renderer of a car with its own damage table breaks it too, xTabHit)
    // windows shatter when their side of the car is badly hit (all of them in a total wreck); the roof sags as the car gets battered
    const WIN = [0.55, 0.55, 0.42, 0.42];
    for (let k = 0; k < 4; k++) if (!c.winOut[k] && (c.dz[k] >= WIN[k] || c.dmg >= 0.92)) c.winOut[k] = 1;
    c.roofDmg = Math.max(c.roofDmg, roofOf(c));
    // body parts come off once their area is damaged enough (a corner part also from its corner); a wheel (a part table with wheels,
    // kitParts) only in a heavy crash with damage on (dmgMode 2): its corner crushed (cd >= 0.7) and the car three quarters destroyed.
    // The car's face and tail (MASK: the nose with its bumper, the bonnet, the front wings, the rear bumper, the boot) only once the whole
    // car is 70 % gone as well (MASK_DMG): it keeps its looks till then (a part that carries downforce, an aero car's wing or splitter: as before)
    const PT = partsOf(M);
    for (const name in PT) {
      if (c.lost[name]) continue;
      const P = PT[name];
      if (P.spare) { if (c.dmg >= SPARE.off) detachPart(c, name, P); continue; }   // (a spare wheel: by the car's damage alone, SPARE)
      if (maskHeld(c, name, P)) continue;
      if (P.wh != null ? c.dmgMode === 2 && !(c.wreck && c.wreck.rule) && c.cd[P.wh] >= 0.7 && c.dmg >= 0.75 : c.dz[P.z] >= P.th || (P.corner != null && c.cd[P.corner] >= (P.cth || 0.55))) detachPart(c, name, P);
    }
    if (c.wreck) { wheelRule(c, d0, amt); wreckCheck(c); }
  }
  // a spare wheel (a part's entry spare: 1; the user, 9. 11. 2026: »Rezervna kolesa ... naj se ob približno 50 % poškodovanem avtu začnejo
  // majati, kot da bodo kmalu odpadla, in nato pri 80 % odpadejo«): it comes off by the car's damage alone, whatever its zone or corner,
  // at SPARE.off of it (both of applyDamage's paths, the knocks' and the spread damage's; damage off, dmgMode 0: never), as the other
  // parts do then (its piece on the road, Race.spawnDebris); from SPARE.wob it wobbles on its carrier, more and more till then (the
  // renderer's: kitSpare, a semi-trailer's load tlSpare). A part mounted on it goes with it (its on); it goes with the part it is on
  const SPARE = { wob: 0.5, off: 0.8 };
  function spareOff(c) {
    if (!(c.dmg >= SPARE.off)) return;
    const PT = partsOf(c.m);
    for (const name in PT) if (PT[name].spare && !c.lost[name]) detachPart(c, name, PT[name]);
  }
  // the wheel rule (Race opts.wheelRule: the vehicles it is for; wreck.rule on the player's car, damage on): its wheels come off by the
  // damage alone, not by a corner (the old rule above and the wreck's last wheel are off for it). At 80 % one wheel, a random one of those
  // still on; a hit from 70 % (amt >= WRULE.hit) one too; a hard hit (amt >= WRULE.hard) at 80 % or over two at once, sometimes three or
  // all four (the harder, the likelier). A wheel off and the game is over (the user, 9. 11. 2026: »Ko ti enkrat odpade kolo, je igre
  // konec«: no spare on the roof, no changing the wheel, no second wheel to wait for): the whole car on fire at once (rule.burn 2; rule.fn
  // counts the fires, the renderer draws each: Render fireCatch), the car stops (Race._wreckStep), retires there and the game is over
  // (wreck.rule.over: KONEC IGRE, game.js)
  const WRULE = { d1: 0.7, d2: 0.8, hit: 0.02, hard: 0.08 };
  // The Kolibri's tyres (Race opts.tyreRule: the vehicles they are for; Car.kt on the player's car): each its own wear (w) and damage (d),
  // 0..1. The wear: a run up a road (or down a stage) KT.run of it over the whole run, driven clean, whatever its length; a race on a circuit
  // KT.lap a metre (4 times the tyres' usual), a slide up to KT.slide times more, a wheel on the grass, the gravel or the sand KT.off times
  // (that wheel only: a gravel road is its road); the slicks' compound as theirs (K.wr); rain tyres on a drying road (the racing line dry,
  // Race.wst.line under 0.25) KT.wet times, as the usual tyres'. Worn: KT.loss of the wheel's grip (the slicks' compound: its own loss).
  // The damage only from knocks with damage on (applyDamage: ktHit), only to be seen (the dots' red, the user's:
  // the car is not hurt by it): the tyre at the knock's corner the most, the nearer one beside it a little, the far corner none; an average
  // knock (1 % of the Kolibri's damage) ~1/6, a hard one ~1/3, a touch next to none, up to KT.dMax. A tyre burns (kt.hot, never more than
  // one: ktFire) only where the car caught fire before, the wheel rule's first wheel (the car's damage at 80 %, a hard hit from 70 %): the
  // most knocked one; less side grip for the whole car (KT.burn), the speed, the drive and the brakes as ever. The wear never sets one on
  // fire. New ones from a stop are cold (kt.cold 1, 0 a lap after the stop: the dots light blue); the cars of opts.tyreCold (the
  // Kolibri: kt.cg) grip KT.cold less meanwhile (every other car's new set: TCOLD, on its c.ty). A burning tyre's wheel comes
  // off at the next real knock (KT.real, a wall or a car: the wheel rule, rule.kt: the game over). No mission has them (js/missions.js: no tyreRule)
  const KT = { run: 0.24, lap: 0.000032, slide: 2.5, off: 3, wet: 2.5, loss: 0.1, cold: 0.12, burn: 0.62, real: 0.006, big: 0.025, avg: 0.01, dMax: 0.75 };
  const ktNew = (c, cold) => { const K = c.kt; for (let k = 0; k < 4; k++) { K.w[k] = 0; K.d[k] = 0; } K.hot = -1; K.cold = cold ? 1 : 0; K.d0 = c.dist; };
  const ktMk = (c, cg) => { c.kt = { w: [0, 0, 0, 0], d: [0, 0, 0, 0], hot: -1, cold: 0, d0: 0, g: [1, 1, 1, 1, 1], cg: !!cg }; };   // (cg: its cold tyres grip less, opts.tyreCold)
  function ktGrip(c) {   // [the four wheels' grip shares, the side grip's share]
    const K = c.kt, g = K.g, Ty = c.ty && tyreK(c.ty), loss = Ty ? Ty.loss : KT.loss, cd = K.cg ? 1 - KT.cold * K.cold : 1;
    for (let k = 0; k < 4; k++) g[k] = (1 - loss * K.w[k]) * cd;
    g[4] = K.hot >= 0 ? KT.burn : 1; return g;
  }
  // the tyres' wear over ds metres (Race step), the set's on c.ty (the radio, the pits) the four's mean
  function ktWear(c, race, ds) {
    const K = c.kt, T = race.track, Ty = c.ty && tyreK(c.ty), sl = Math.min(1, Math.abs(c.beta || 0) / 0.35);
    const dry = c.ty && c.ty.k === 'wet' && race.wst && race.wst.line < 0.25 ? KT.wet : 1;   // (rain tyres on a drying road: as the usual tyres')
    const base = (T.open ? KT.run / Math.max(500, T.raceLen) / 1.52 * (1 + KT.slide * sl) : KT.lap * dry * (Ty ? Ty.wr : 1) * (1 + 5 * sl)) * ds;   // (a circuit: 4 times the usual tyres' wear, a slide as theirs)
    let s = 0; for (let k = 0; k < 4; k++) { const off = c.ws && (c.ws[k] === 2 || c.ws[k] === 3); K.w[k] = Math.min(1, K.w[k] + base * (off ? KT.off : 1)); s += K.w[k]; }
    if (c.ty) c.ty.wear = s / 4;
    if (c.inPit) K.d0 = c.dist;   // (cold from the stop until a lap after the way out)
    if (K.cold > 0) K.cold = clamp(1 - (c.dist - K.d0) / T.len, 0, 1);
  }
  // a knock on the Kolibri (applyDamage, from a point: lx, lz; amt with its knockK; d0 the car's damage before it): a burning tyre's wheel
  // off at a real one (a big one: two at once), the whole car on fire and the game over (the wheel rule: wheelRule), else the tyres' damage
  // (to be seen) and maybe a tyre on fire (ktFire)
  function ktHit(c, amt, lx, lz, d0) {
    const K = c.kt, W = c.wreck, Q = W && W.rule;
    if (!K || W && W.dnf || c.finished) return;
    const real = amt >= KT.real;
    if (Q && Q.kt && K.hot >= 0 && !W.nL && real) {
      const k = K.hot; K.hot = -1; detachPart(c, WHEELS[k]);
      if (amt >= KT.big) ruleDrop(c, 1);
      ruleFire(Q, 2); return;
    }
    const hl = c.m.len * 0.5, hw = c.m.wid * 0.5, D = [0, 1, 2, 3].map(k => Math.hypot(lx - (k < 2 ? hl : -hl), lz - (k & 1 ? hw : -hw)));
    let k0 = 0; for (let k = 1; k < 4; k++) if (D[k] < D[k0]) k0 = k;
    const f = 0.167 * Math.pow(amt / KT.avg, 0.6) * clamp((amt - 0.0015) / 0.004, 0, 1);
    if (f > 0) for (let k = 0; k < 4; k++) { if (k === (k0 ^ 3) || (W && W.wl & (1 << k))) continue; const wt = k === k0 ? 1 : 0.22 * (D[k0] + 0.3) / (D[k] + 0.3); K.d[k] = Math.min(KT.dMax, K.d[k] + f * wt); }
    ktFire(c, d0, amt, k0);
  }
  // a Kolibri's tyre catches fire where its car's old wheel rule (wheelRule) took the first wheel: the car's damage at WRULE.d2, a hit of
  // WRULE.hit from WRULE.d1 at once. The most knocked tyre still on (ties: this knock's corner k0; without a point the front left); only in
  // a race with its wheel rule (rule.kt), none once a wheel is off
  function ktFire(c, d0, amt, k0) {
    const K = c.kt, W = c.wreck, Q = W && W.rule, d1 = c.dmg;
    if (!Q || !Q.kt || K.hot >= 0 || W.nL || W.dnf || c.finished) return;
    if (!((d0 >= WRULE.d1 && amt >= WRULE.hit) || d1 >= WRULE.d2)) return;
    let m = k0 >= 0 ? k0 : 0; for (let k = 0; k < 4; k++) if (K.d[k] > K.d[m]) m = k;
    K.hot = m;
  }
  const ruleFire = (Q, lvl) => { if (!Q.burn) Q.fn = (Q.fn || 0) + 1; if ((Q.burn || 0) < lvl) Q.burn = lvl; };
  function ruleDrop(c, n) {   // n more wheels off, each a random one of those still on
    const W = c.wreck;
    for (let j = 0; j < n; j++) {
      const on = [0, 1, 2, 3].filter(k => !(W.wl & (1 << k)) && partsOf(c.m)[WHEELS[k]]); if (!on.length) return;
      detachPart(c, WHEELS[on[Math.min(on.length - 1, Math.floor(rand() * on.length))]]);
    }
  }
  function wheelRule(c, d0, amt) {
    const W = c.wreck, Q = W.rule, d1 = c.dmg;
    if (!Q || Q.kt || W.dnf || c.finished || c.dmgMode !== 2) return;   // (the Kolibri's: its tyres, ktHit)
    if (d1 >= WRULE.d2 && amt >= WRULE.hard) {   // a hard hit at 80 % or over: two at once, sometimes three or four
      let n = 2; if (rand() < clamp((amt - 0.15) / 0.2, 0, 1)) { n = 3; if (rand() < 0.5 * clamp((amt - 0.3) / 0.5, 0, 1)) n = 4; }
      ruleDrop(c, Math.max(W.nL ? 0 : 1, n - W.nL)); ruleFire(Q, 2); return;
    }
    if (!W.nL && ((d0 >= WRULE.d1 && amt >= WRULE.hit) || d1 >= WRULE.d2)) { ruleDrop(c, 1); ruleFire(Q, 2); }   // (one wheel: the whole car on fire, the game over)
  }
  // a part comes off: lost, onto the race's debris list (Race.step), its share of the downforce with it (P.df; a model with the 8 old
  // parts: the WING table, the formula's wings are its bumper parts), a wheel into the wheel bits (stepCS: the hub on the road); the
  // parts mounted on it (their entry's on) come off with it, each its own piece
  function detachPart(c, name, P) {
    P = P || partsOf(c.m)[name];
    c.lost[name] = 1; c.detach.push(name);
    const df = P.df != null ? P.df : c.m.parts ? 0 : WING[name];
    if (c.aeroK0 != null && df) c.aeroK = Math.max(0, c.aeroK - c.m.aero * df);   // the formula: a wing gone, its downforce with it
    if (P.wh != null && c.wreck) { c.wreck.wl |= 1 << P.wh; c.wreck.nL++; c.wreck.lt = 0; }
    const PT = partsOf(c.m); for (const k in PT) if (PT[k].on === name && !c.lost[k]) detachPart(c, k, PT[k]);   // (the parts mounted on it go with it)
  }
  // the wreck (breakable vehicles, kitParts; from both of applyDamage's paths): from dmg 0.96 the car sheds what still hangs on, one part every 0.4 s
  // (Race._wreckStep): the bonnet (or its cover), the boot (tailgate), both bumpers and the wing, whatever their zone, the most battered
  // zone's first (ties: in that order), and the wheel at the most damaged corner when that corner is crushed (cd >= 0.4; dmgMode 2)
  const WRECK_SEQ = [['hood', 'cover'], ['trunk', 'tailgate'], ['bumperF'], ['bumperR'], ['wing']];
  function wreckCheck(c) {
    const W = c.wreck;
    if (W.seq || c.dmg < 0.96 || !kitParts(c.m)) return;
    const PT = partsOf(c.m), L = [];
    for (const alt of WRECK_SEQ) { const n = alt.find(a => PT[a]); if (n && !c.lost[n]) L.push(n); }
    if (c.dmgMode === 2 && !W.rule) { let k = 0; for (let j = 1; j < 4; j++) if (c.cd[j] > c.cd[k]) k = j; const n = WHEELS[k]; if (c.cd[k] >= 0.4 && PT[n] && !c.lost[n]) L.push(n); }
    const dzOf = (n) => c.dz[PT[n].z];
    W.seq = L.map((n, i) => [n, i]).sort((a, b) => dzOf(b[0]) - dzOf(a[0]) || a[1] - b[1]).map(e => e[0]);
    W.st = 0;
  }
  const WING = { bumperF: 0.5, bumperR: 0.4 };   // (the formula's front and rear wings are its bumper parts: their share of the downforce)
  const MASK = { bumperF: 1, hood: 1, cover: 1, fenderL: 1, fenderR: 1, bumperR: 1, trunk: 1, tailgate: 1, spoiler: 1, wing: 1 }, MASK_DMG = 0.7;   // (applyDamage: the face and the tail stay on till 70 %; the renderer's damage table too, xTabHit)
  // part `name` (its entry P) of the face or the tail held on (not lost, not hanging loose: the renderer asks too) till the car is 70 % gone;
  // a part that carries downforce on a car that has it (an aero car's wing or splitter): never held
  const maskHeld = (c, name, P) => !!MASK[name] && !(c.dmg >= MASK_DMG) && !(c.aeroK0 != null && ((P && P.df != null) ? P.df : c.m.parts ? 0 : WING[name]) > 0);
  // detachable parts: damage zone + threshold, mass (kg), collision radius, thickness, local position (fraction of half length/width), height
  const PARTS = {
    mirrorL: { z: 2, th: 0.35, m: 1, r: 0.2, h: 0.1, lx: 0.15, lz: -1.12, y: 0.95 },
    mirrorR: { z: 3, th: 0.35, m: 1, r: 0.2, h: 0.1, lx: 0.15, lz: 1.12, y: 0.95 },
    bumperF: { z: 0, th: 0.5, m: 7, r: 0.75, h: 0.16, lx: 1.0, lz: 0, y: 0.4 },
    bumperR: { z: 1, th: 0.5, m: 7, r: 0.75, h: 0.16, lx: -1.0, lz: 0, y: 0.4 },
    fenderL: { z: 2, th: 0.6, m: 5, r: 0.55, h: 0.06, lx: 0.55, lz: -1.0, y: 0.55, corner: 0 },
    fenderR: { z: 3, th: 0.6, m: 5, r: 0.55, h: 0.06, lx: 0.55, lz: 1.0, y: 0.55, corner: 1 },
    hood:    { z: 0, th: 0.78, m: 14, r: 0.8, h: 0.07, lx: 0.62, lz: 0, y: 0.9 },
    trunk:   { z: 1, th: 0.78, m: 11, r: 0.7, h: 0.07, lx: -0.7, lz: 0, y: 0.9 },
  };
  const partsOf = (M) => M.parts || PARTS;   // a model's part table: a registered vehicle's own (model.parts), else the 8 above
  // ---- a registered vehicle's parts (model.parts), expanded from its def's parts = { set, ht, y0, drop, over, extra } ----
  // set: 'car' (bumpers, bonnet, boot, front fenders, rear quarters, doors, mirrors, the four wheels), 'race' (the car's and a rear
  // wing), 'open' (the car's: a roadster, no roof to lose), 'truck' (bumpers, doors, mirrors, wheels: a cab; its other panels are
  // extras), 'none' (the wheels only: karts, open-wheelers, buggies, a monster truck's shell; everything else extras). drop: standard
  // ids taken out of the set; extra: { id: entry } more parts (a standard id: its standard entry, the given keys over it; another id,
  // /^[a-z][A-Za-z0-9]{1,15}$/: every key of an entry); over: { id: keys } changes to any of them. An entry:
  //   z  zone (0 front, 1 rear, 2 left, 3 right), th: off when the zone's damage reaches it; corner / cth: also when that corner's
  //      (FL FR RL RR) damage reaches cth
  //   m  a gameplay mass (<= 14, not kg: how hard a car running over it is knocked, debrisHit), r its radius lying on the road (rW: r =
  //      rW x the vehicle's width), h its thickness
  //   lx / lz where it sits (a fraction of the half length / half width; 'a' / 'b': over the front / rear axle): the debris starts
  //      there, y = y0 + f (ht - y0) up (y0 the sill or ride height, ht the body's height; or y in metres)
  //   df the share of model.aero it takes with it (0 unless set; an aero vehicle's wing .55 and front bumper / splitter .3 by default)
  //   on the id of another part it is mounted on (not a wheel, not mounted itself): it goes with that part (lost with it, its own piece)
  //      and the render turns it with that part when that one hangs loose (a number plate or a wiper on a tailgate)
  //   spare 1: a spare wheel (or a spare tyre): off by the car's damage alone, at SPARE.off (80 %); from SPARE.wob (50 %) it wobbles on
  //      its carrier, the render's (no zone, no corner: z and th as any part's, unused). The flag for any vehicle's spare wheel in sight
  //      (docs/deli.md: »Rezervno kolo«); a spare out of sight (in a boot, under a lid) is no part
  //   tl 1 (with spare): a spare on the vehicle's semi-trailer (model.trailer: a load on its rack), not on the tractor: lx / lz a fraction
  //      of the trailer's half length / half width from its middle, y metres up from the road; its piece starts there (Race.spawnDebris)
  // The standard entries:
  //   id          z    th    corner cth   m    r         h     lx       lz      f
  //   bumperF     0    .50   -      -     7    .42 wid   .16   1.0      0       .12
  //   bumperR     1    .50   -      -     7    .42 wid   .16   -1.0     0       .12
  //   hood        0    .78   -      -     14   .45 wid   .07   .58      0       .55
  //   trunk       1    .78   -      -     11   .39 wid   .07   -.70     0       .55
  //   fenderL/R   2/3  .60   FL/FR  .55   5    .55       .06   a        -1/+1   .32
  //   quarterL/R  2/3  .62   RL/RR  .58   5    .55       .06   b        -1/+1   .32
  //   doorL/R     2/3  .72   -      -     9    .6        .08   .04      -1/+1   .38
  //   mirrorL/R   2/3  .35   -      -     1    .2        .1    .2       -1.1/+1.1 .62
  //   wing        1    .55   -      -     6    .33 wid   .08   -.92     0       .82
  //   wheelFL..RR 0/1  (wh)  -      -     20 rw (4..14)  rw (radius)  .75 rw (.12-.6)  a / b  -/+.86  y = rw
  // A wheel (wh: its index, 0 FL 1 FR 2 RL 3 RR) comes off only with damage on (dmgMode 2), its corner crushed (cd >= 0.7) and the car
  // three quarters destroyed (dmg >= 0.75), or as the last of a wreck's parts (wreckCheck); then it drives on the hub (LOSTW)
  const PART_STD = {
    bumperF: { z: 0, th: 0.5, m: 7, rW: 0.42, h: 0.16, lx: 1.0, lz: 0, f: 0.12 },
    bumperR: { z: 1, th: 0.5, m: 7, rW: 0.42, h: 0.16, lx: -1.0, lz: 0, f: 0.12 },
    hood: { z: 0, th: 0.78, m: 14, rW: 0.45, h: 0.07, lx: 0.58, lz: 0, f: 0.55 },
    trunk: { z: 1, th: 0.78, m: 11, rW: 0.39, h: 0.07, lx: -0.7, lz: 0, f: 0.55 },
    fenderL: { z: 2, th: 0.6, corner: 0, cth: 0.55, m: 5, r: 0.55, h: 0.06, lx: 'a', lz: -1, f: 0.32 },
    fenderR: { z: 3, th: 0.6, corner: 1, cth: 0.55, m: 5, r: 0.55, h: 0.06, lx: 'a', lz: 1, f: 0.32 },
    quarterL: { z: 2, th: 0.62, corner: 2, cth: 0.58, m: 5, r: 0.55, h: 0.06, lx: 'b', lz: -1, f: 0.32 },
    quarterR: { z: 3, th: 0.62, corner: 3, cth: 0.58, m: 5, r: 0.55, h: 0.06, lx: 'b', lz: 1, f: 0.32 },
    doorL: { z: 2, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: 0.04, lz: -1, f: 0.38 },
    doorR: { z: 3, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: 0.04, lz: 1, f: 0.38 },
    mirrorL: { z: 2, th: 0.35, m: 1, r: 0.2, h: 0.1, lx: 0.2, lz: -1.1, f: 0.62 },
    mirrorR: { z: 3, th: 0.35, m: 1, r: 0.2, h: 0.1, lx: 0.2, lz: 1.1, f: 0.62 },
    wing: { z: 1, th: 0.55, m: 6, rW: 0.33, h: 0.08, lx: -0.92, lz: 0, f: 0.82 },
    wheelFL: { wh: 0 }, wheelFR: { wh: 1 }, wheelRL: { wh: 2 }, wheelRR: { wh: 3 },
  };
  const WHEELS = ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'];
  const PART_SETS = { car: ['bumperF', 'bumperR', 'hood', 'trunk', 'fenderL', 'fenderR', 'quarterL', 'quarterR', 'doorL', 'doorR', 'mirrorL', 'mirrorR'], truck: ['bumperF', 'bumperR', 'doorL', 'doorR', 'mirrorL', 'mirrorR'], none: [] };
  PART_SETS.race = PART_SETS.car.concat(['wing']); PART_SETS.open = PART_SETS.car.slice();
  for (const k in PART_SETS) PART_SETS[k] = PART_SETS[k].concat(WHEELS);
  const PART_KEYS = ['z', 'th', 'corner', 'cth', 'm', 'r', 'rW', 'h', 'lx', 'lz', 'f', 'y', 'df', 'on', 'spare', 'tl'];
  // an entry's problems ('' when fine); full: every key a part needs is there (an extra that is not a standard id)
  function partBad(e, full) {
    if (!e || typeof e !== 'object') return 'not an object';
    for (const k in e) if (PART_KEYS.indexOf(k) < 0) return 'unknown key ' + k; else if (!(Number.isFinite(e[k]) || ((k === 'lx') && (e[k] === 'a' || e[k] === 'b')) || (k === 'on' && typeof e[k] === 'string'))) return k + ' not a number';
    const has = (k) => e[k] != null;
    if (full) for (const k of ['z', 'th', 'm', 'h', 'lx', 'lz']) if (!has(k)) return 'missing ' + k;
    if (full && !has('r') && !has('rW')) return 'missing r';
    if (full && !has('f') && !has('y')) return 'missing f (or y)';
    if (has('z') && [0, 1, 2, 3].indexOf(e.z) < 0) return 'z not 0..3';
    if (has('corner') && [0, 1, 2, 3].indexOf(e.corner) < 0) return 'corner not 0..3';
    for (const k of ['spare', 'tl']) if (has(k) && e[k] !== 1) return k + ' not 1';
    if (has('tl') && !has('spare')) return 'tl without spare (a semi-trailer\'s part: its load of spare tyres only)';
    for (const [k, lo, hi] of [['th', 0.05, 1], ['cth', 0.05, 1], ['m', 0.1, 14], ['r', 0.05, 2], ['rW', 0.02, 0.8], ['h', 0.01, 1.5], ['f', 0, 1.3], ['y', 0, 4], ['df', 0, 1]]) if (has(k) && !(e[k] >= lo && e[k] <= hi)) return k + ' not ' + lo + '..' + hi;
    for (const k of ['lx', 'lz']) if (has(k) && typeof e[k] === 'number' && Math.abs(e[k]) > 1.4) return k + ' beyond 1.4';
    if (full && has('cth') && !has('corner')) return 'cth without a corner';
    return '';
  }
  // the def's part spec -> its entries before they are resolved (id -> keys): the set less drop, the extras (a standard id: its standard
  // entry with the given keys over it), then over; a key given takes the place of its alternative (r / rW, f / y)
  function mergeParts(sp) {
    const raw = {}, put = (e, o) => { if (o.r != null) delete e.rW; if (o.rW != null) delete e.r; if (o.f != null) delete e.y; if (o.y != null) delete e.f; return Object.assign(e, o); };
    for (const id of PART_SETS[sp.set]) if (!(sp.drop || []).includes(id)) raw[id] = Object.assign({}, PART_STD[id]);
    for (const id in sp.extra || {}) raw[id] = put(Object.assign({}, PART_STD[id] || {}), sp.extra[id] === true ? {} : sp.extra[id]);
    for (const id in sp.over || {}) put(raw[id], sp.over[id]);
    return raw;
  }
  // the def's part spec -> the table (name -> { z, th, corner?, cth?, m, r, h, lx, lz, y, df?, wh? }); ph: the vehicle's physics
  function expandParts(sp, ph) {
    const hl = ph.len / 2, out = {}, res = (e) => {
      const o = { z: e.z, th: e.th }; if (e.corner != null) { o.corner = e.corner; o.cth = e.cth || 0.55; }
      o.m = e.m; o.r = e.r != null ? e.r : e.rW * ph.wid; o.h = e.h; o.lx = e.lx === 'a' ? ph.a / hl : e.lx === 'b' ? -ph.b / hl : e.lx; o.lz = e.lz;
      o.y = e.y != null ? e.y : sp.y0 + e.f * (sp.ht - sp.y0); if (e.df != null) o.df = e.df; if (e.on != null) o.on = e.on;
      if (e.spare) o.spare = 1; if (e.tl) o.tl = 1; return o;
    };
    const wheel = (k) => ({ wh: k, z: k < 2 ? 0 : 1, th: 1, m: clamp(Math.round(20 * ph.rw), 4, 14), r: ph.rw, h: clamp(0.75 * ph.rw, 0.12, 0.6), lx: (k < 2 ? ph.a : -ph.b) / hl, lz: k & 1 ? 0.86 : -0.86, y: ph.rw });
    const raw = mergeParts(sp);
    for (const id in raw) { const e = raw[id]; if (e.wh != null) { out[id] = wheel(e.wh); if (e.m != null) out[id].m = e.m; } else out[id] = res(e); }
    if (ph.aero) { if (out.wing && out.wing.df == null) out.wing.df = 0.55; if (out.bumperF && out.bumperF.df == null) out.bumperF.df = 0.3; }
    return out;
  }
  // the problems of a def's part spec ('' when fine)
  function partsBad(sp) {
    if (!sp || typeof sp !== 'object') return 'parts missing';
    for (const k in sp) if (['set', 'ht', 'y0', 'drop', 'over', 'extra'].indexOf(k) < 0) return 'parts: unknown key ' + k;
    if (!PART_SETS[sp.set]) return 'parts.set not one of ' + Object.keys(PART_SETS).join(' ');
    if (!(sp.ht > 0.4 && sp.ht <= 4)) return 'parts.ht not 0.4..4';
    if (!(sp.y0 >= 0 && sp.y0 < sp.ht)) return 'parts.y0 not 0..ht';
    const ids = PART_SETS[sp.set].slice();
    if (sp.drop != null) { if (!Array.isArray(sp.drop)) return 'parts.drop not a list'; for (const id of sp.drop) if (ids.indexOf(id) < 0 || WHEELS.indexOf(id) >= 0) return 'parts.drop: ' + id + ' not a (non-wheel) part of the set'; }
    const live = ids.filter(id => (sp.drop || []).indexOf(id) < 0);
    if (sp.extra != null) for (const id in sp.extra) {
      if (!/^[a-z][A-Za-z0-9]{1,15}$/.test(id)) return 'parts.extra: bad id ' + id;
      if (live.indexOf(id) >= 0) return 'parts.extra: ' + id + ' already in the set';
      if (PART_STD[id] && PART_STD[id].wh != null) return 'parts.extra: ' + id + ' (the wheels are in every set)';
      if (sp.extra[id] === true && !PART_STD[id]) return 'parts.extra.' + id + ': true only for a standard part (another needs its entry)';
      const why = sp.extra[id] === true ? '' : partBad(sp.extra[id], !PART_STD[id]); if (why) return 'parts.extra.' + id + ': ' + why;
      live.push(id);
    }
    if (sp.over != null) for (const id in sp.over) {
      if (live.indexOf(id) < 0) return 'parts.over: ' + id + ' not a part';
      const why = partBad(sp.over[id], false); if (why) return 'parts.over.' + id + ': ' + why;
      if (WHEELS.indexOf(id) >= 0 && sp.over[id] && Object.keys(sp.over[id]).some(k => k !== 'm')) return 'parts.over.' + id + ': a wheel takes only m (its place and size are the physics\' a / b / rw)';
    }
    // every entry as it will be used: complete and sound (nothing the expansion would drop or guess)
    const raw = mergeParts(sp);
    for (const id in raw) if (raw[id].wh == null) { const why = partBad(raw[id], true); if (why) return 'parts.' + id + ': ' + why; }
    for (const id in raw) { const o = raw[id].on; if (o != null && (o === id || !raw[o] || raw[o].wh != null || raw[o].on != null)) return 'parts.' + id + '.on: ' + o + ' not another part (not a wheel, not mounted itself)'; }
    return '';
  }

  // ---- debris lying on the road: flies off, tumbles, slides, rests; cars hitting it knock it away ----
  const relaxAng = (a, dt) => { const t = Math.round(a / Math.PI) * Math.PI; return a + (t - a) * Math.min(1, dt * 8); };
  // open road: how far a point (radius r) is past the wall at an end of the road (0.5 m in from the last sample); _en = inward normal
  const _en = [0, 0], _wn = [0, 0], _tw = [0, 0, 0];   // (_wn: the way back from a barrier or a side road's limit, Track.wall / stubPen; _tw: a free map's wall, trk.wall2)
  function endPen(T, q, r) {
    const sl = q.s + (q.over || 0);
    if (sl < 0.5 + r) { _en[0] = T.tx[0]; _en[1] = T.tz[0]; return 0.5 + r - sl; }
    const e = T.len - 0.5 - r;
    if (sl > e) { _en[0] = -T.tx[T.N - 1]; _en[1] = -T.tz[T.N - 1]; return sl - e; }
    return 0;
  }
  // What stops a piece (DEB; g is the game's own, JUMP_G). Before, a piece lost speed only in the steps it was on the ground, 6.5 m/s2 on
  // every surface, and on a road falling away it was in the air most steps: it slid on as if on ice
  //   the air     a piece in flight, or going end over end along the road, is braked by k v^2 (k = kA r^2 / m: a tumbling sheet shows half
  //               its face on average; 0.03 a bonnet, 0.06 a bumper's cover); a wheel hardly (kW); a piece lying flat or a wheel rolling: not
  //   a landing   bounces (e x its fall, a wheel wE; none under vB) and takes muT x the blow off its speed along the road (Coulomb: muT x
  //               (its fall + its bounce)), so a piece that hops loses muT g on average whatever its bounce; it keeps at least 'keep' of
  //               its speed (it flips on over its edge)
  //   the road    a piece on the ground stays on it (down a slope too). Faster than vT it does not lie down: it goes end over end along its
  //               travel (muT g and the air; drawn turning, spin x its speed / its edge's height, 'edge' x r); slower it lies flat and
  //               scrapes (muS g: sheet metal or plastic on tarmac; one number for both: their real ranges overlap), its spin about the
  //               vertical braked by the same friction
  //   the ground under it (T.surface at its place, the cars' own lookup): sM x the friction, sK v^2 more where it ploughs (grass,
  //               gravel), sE x the bounce (it thuds into grass and a gravel bed)
  //   a wheel     (wh: -1 / 1, the side of the car it came off; a spare wheel too) is on its tread from its first landing (roll 1:
  //               upright, turning as the road turns it). Too fast to roll (over vRoll) it bounds on, hop after hop (wHop x its speed
  //               up, wHopMax at most, never higher than it fell), each landing taking muT x the blow; slower it rolls (aRoll per
  //               surface: far more than a real wheel's rolling drag, which would carry it half a kilometre), turning towards its own
  //               side (veer: the slower the tighter), wobbling more and more (lean0 .. lean0 + lean1 rad), falls over under vFall
  //               (roll 2) and scrubs to a stop on its side (muR g). A car's knock takes it off its tread (roll 0) until it lands again
  //   own, again  the seconds a piece does not touch the car it has just left: the car that shed it (own: it goes out from under its own
  //               car, which before ran into it step after step and was braked by it) or knocked it away (again: one knock a pass).
  //               Each car its own time (d.by the cars, d.byT their seconds): with one slot two cars at one piece took it from each
  //               other and were both knocked step after step. In that time the car does not drive through a piece still moving: one in
  //               its way is shouldered aside (push m/s to its side, against the car), at no price to the car; the push gives it no speed
  //               beyond what it had or the car's own speed and push (a piece caught between a car and a barrier, or two cars, is not shot
  //               out along the gap), and push is under DEB_RUN.v: a piece a standing car shoulders aside lies at once (it does not dance
  //               between two cars at push m/s until a car's time ends and it is knocked). A piece still moving that is in the car as
  //               the car's time runs out keeps it (clear s at least, step after step): the time ends once the piece has been clear of
  //               the car for clear s (a piece carried along by a wreck is not knocked by it at exactly 2.000 s)
  const DEB = {
    own: 2, again: 2, clear: 0.25, push: 2.5,
    kA: 0.72, kLo: 0.01, kHi: 0.06, kW: 0.007,
    e: 0.28, vB: 2.5, muT: 0.9, keep: 0.3,
    vT: 7, muS: 0.55, spin: 0.4, edge: 0.8,
    wE: 0.5, wHop: 0.12, wHopMax: 3.5, vRoll: 8, vFall: 2.5, veer: 4, lean0: 0.06, lean1: 0.4, muR: 0.8,
    //    asphalt kerb grass gravel paving makadam puddle cobbles (wet)
    sM: [1, 1, 1.35, 1.8, 1, 1.15, 1.15, 1, 1],
    sK: [0, 0, 0.02, 0.08, 0, 0.01, 0.01, 0, 0],
    sE: [1, 1, 0.4, 0.15, 1, 0.7, 0.7, 1, 1],
    aRoll: [5, 5, 7, 14, 5, 6, 6, 5, 5],
  };
  const _dFar = new WeakSet(), _dPen = new WeakMap();   // K3, stepDebris only: the pieces left out past a limit (no jump back), and how far out each was left a step ago
  function stepDebris(d, T, dt) {
    if (d.by) for (let i = d.by.length - 1; i >= 0; i--) if ((d.byT[i] -= dt) <= 0) { d.by.splice(i, 1); d.byT.splice(i, 1); }   // (the car it has just left may touch it again: debrisHit)
    if (d.rest) return;
    const W = d.wh || 0, re = W ? d.r : DEB.edge * d.r;           // (a piece made by hand, a test's: no wh, a panel)
    d.vy -= JUMP_G * dt;
    d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
    let k0 = d.q ? d.q.k : -1, p0 = _dPen.get(d);              // (the side road its point was in, -1 the road: d.q is written over; p0: how far out it was left a step ago, undefined: a new piece)
    if (p0 === undefined && T.stubs && T.stubs.length) { const qb = T.query(d.x - d.vx * dt, d.z - d.vz * dt, d.q ? d.q.i : -1, {}); k0 = qb.k; p0 = Math.max(0, T.wall(qb, d.r * 0.5, _wn)); }   // (a new piece on a road with side roads: where it was before this step's move)
    d.q = T.query(d.x, d.z, d.q ? d.q.i : -1, d.q || {});
    const pen = T.wall(d.q, d.r * 0.5, _wn);                      // bounce off the barriers (a side road's limits)
    // K3: a point in or out of a side road may change limits in one step (the side road's own to the road's barrier, tens of metres back):
    // out by more than a step can have taken it, it is not put back (no jump), only turned back, until it is inside some limit again.
    // Only there: on a road without side roads, and a piece that was as far out a step ago (a new one too: born out there), it is put back as ever
    let far = _dFar.has(d);
    if (!(pen > 0)) { if (far) { _dFar.delete(d); far = false; } }
    else if (!far && p0 !== undefined && (k0 >= 0 || d.q.k >= 0) && pen > p0 + d.r + 2 * Math.sqrt(d.vx * d.vx + d.vz * d.vz) * dt + 0.5) { _dFar.add(d); far = true; }
    _dPen.set(d, far ? pen : 0);
    if (pen > 0) {
      const nx = _wn[0], nz = _wn[1];
      if (!far) { d.x += nx * pen; d.z += nz * pen; }
      const vn = d.vx * nx + d.vz * nz; if (vn < 0) { d.vx -= 1.4 * vn * nx; d.vz -= 1.4 * vn * nz; }
    }
    if (T.open) { const pen = endPen(T, d.q, d.r * 0.5); if (pen > 0) { const nx = _en[0], nz = _en[1]; d.x += nx * pen; d.z += nz * pen; const vn = d.vx * nx + d.vz * nz; if (vn < 0) { d.vx -= 1.4 * vn * nx; d.vz -= 1.4 * vn * nz; } } }   // ... and the end walls
    let sp = Math.sqrt(d.vx * d.vx + d.vz * d.vz);              // (not Math.hypot: every moving piece, every step)
    if (!d.ground || (!W && sp > DEB.vT)) {                       // the air (k v^2, solved over the step: no overshoot)
      const f = 1 / (1 + (W ? DEB.kW : clamp(DEB.kA * d.r * d.r / d.m, DEB.kLo, DEB.kHi)) * sp * dt); d.vx *= f; d.vz *= f; sp *= f;
    }
    if (d.ground) {                                               // the road: end over end, scraping, rolling
      const s0 = T.surface(d.q), sf = s0 < DEB.sM.length ? s0 : 0, tum = !W && sp > DEB.vT;   // (a surface the tables do not know: as asphalt)
      if (W && !d.roll) d.roll = 1;
      const a = (d.roll === 1 ? DEB.aRoll[sf] : (tum ? DEB.muT : W ? DEB.muR : DEB.muS) * DEB.sM[sf] * JUMP_G + DEB.sK[sf] * sp * sp) * dt;
      if (sp <= a) { d.vx = d.vz = 0; sp = 0; } else { const f = 1 - a / sp; d.vx *= f; d.vz *= f; sp -= a; }
      if (d.roll !== 1) {
        const aw = a * 1.33 / d.r; d.wy = Math.abs(d.wy) <= aw ? 0 : d.wy - (d.wy < 0 ? -aw : aw);   // (the spin of a disc on the road: braked by 4/3 a / r)
        d.wx = d.wz = 0;
        if (tum) {                                                // end over end along its travel: about whichever of its two flat axes lies more across it
          const cy = Math.cos(d.yaw), sy = Math.sin(d.yaw), al = d.vx * cy + d.vz * sy, ac = d.vz * cy - d.vx * sy, w = DEB.spin / re * dt;
          if (Math.abs(ac) >= Math.abs(al)) { d.rx += ac * w; d.rz = relaxAng(d.rz, dt); }
          else { d.rz -= (Math.cos(d.rx) < 0 ? -al : al) * w; d.rx = relaxAng(d.rx, dt); }
        } else { d.rx = relaxAng(d.rx, dt); d.rz = relaxAng(d.rz, dt); }   // settles flat (right way up or upside down)
      }
    } else if (d.roll !== 1) { d.rx += d.wx * dt; d.rz += d.wz * dt; }
    if (d.roll === 1) {                                           // a wheel on its tread, bounding or rolling
      if (d.ground) {                                             // it turns towards its own side, the slower the tighter (its speed kept)
        const om = W * DEB.veer / Math.max(sp, 2) * dt, co = Math.cos(om), so = Math.sin(om), vx = d.vx * co - d.vz * so;
        d.vz = d.vx * so + d.vz * co; d.vx = vx; d.yaw += om;
      }
      const cy = Math.cos(d.yaw), sy = Math.sin(d.yaw), al = d.vx * cy + d.vz * sy, ac = d.vz * cy - d.vx * sy;   // its speed along and across its axle
      d.rx += ac / d.r * dt; if (sp > 0.5) d.yaw -= (ac < 0 ? -al : al) / sp * 6 * dt;     // it turns as the road turns it; its axle comes square to its travel
      const t = (Math.floor(d.rz / Math.PI) + 0.5) * Math.PI - DEB.lean0 - DEB.lean1 * clamp((DEB.vRoll - sp) / (DEB.vRoll - DEB.vFall), 0, 1);
      d.rz += (t - d.rz) * Math.min(1, dt * 8); d.wx = d.wz = d.wy = 0;                    // upright, wobbling the more the slower
      if (d.ground && sp < DEB.vFall) d.roll = 2;                 // ... and over it goes
    }
    d.yaw += d.wy * dt;
    // how high its middle is over the road at its tilt (a disc re across, h thick: flat h / 2 as before, on its edge re); the road as the
    // cars have it, a banked bend's height too
    const uy = Math.cos(d.rx) * Math.cos(d.rz), gy = T.yAt(d.q) + (T.bank ? T.bankAt(d.q.s, d.q.d, _bk).dy : 0) + 0.02 + d.h * 0.5 * Math.abs(uy) + re * Math.sqrt(Math.max(0, 1 - uy * uy));
    if (d.ground) {                                               // on the ground it stays on it (the road falling away too: only a car's knock lifts it)
      d.y = gy; d.vy = 0;
      if (sp < 0.05 && d.wy === 0 && d.roll !== 1 && Math.abs(uy) > 0.9998) d.rest = true;
    } else if (d.y <= gy) {
      d.y = gy;
      if (d.vy <= 0) {                                            // a landing: the bounce, and what the blow takes along the road
        const s0 = T.surface(d.q), sf = s0 < DEB.sM.length ? s0 : 0, vn = -d.vy, sE = DEB.sE[sf]; let up = vn > DEB.vB ? vn * (W ? DEB.wE : DEB.e) * sE : 0;
        if (W && sp > DEB.vRoll) up = Math.max(up, Math.min(DEB.wHop * sp, DEB.wHopMax, vn) * sE);   // a wheel too fast to roll: off the road again
        const f = 1 - Math.min(DEB.muT * DEB.sM[sf] * (vn + up), (1 - DEB.keep * sE) * sp) / (sp || 1);
        d.vx *= f; d.vz *= f;
        if (up > 0) { d.vy = up; d.wx *= 0.6; d.wz *= 0.6; } else { d.vy = 0; d.ground = true; }
        if (W && !d.roll) d.roll = 1;                             // a wheel: onto its tread at its first landing
      }
    }
  }
  // a car and a piece: one lying on the road (the user's: driven over, not knocked away) stays where it lies; the car loses a little speed,
  // the phone thumps (hitDebris) and, over a panel (not a mirror's bit), the car hops as if it jumped ~2 m (drawn only: hopN, hopT s, hopH m,
  // the renderer's bump of the body; the physics stays on the road). Once a pass: d.on, the cars over it now. A piece still flying or
  // sliding fast is knocked away as before
  const DEB_RUN = { v: 3, k: 0.002, kMax: 0.025, m: 3, len: 2 };
  // broken glass on the road (Razbijanje: šipe, XR.glass; never online): where a knock broke a pane (applyDamage: a knock of GLASS.amt or
  // more, a car's GLASS.perCar panes) a patch of glass r m round; a car on it grips GLASS.mu less (5 %, with damage Vklop only, P5: it slides more, in a corner too),
  // as much less as is left of it: each car driven over it scatters it, k x GLASS.pass, gone under GLASS.min (as the renderer scatters its
  // pieces, xShardsRun). At most GLASS.n patches (the oldest go first)
  const GLASS = { amt: 0.04, perCar: 6, r: 2, mu: 0.05, pass: 0.75, min: 0.15, n: 40, v: 2 };
  function debrisGone(c, d) { if (d.on) { const j = d.on.indexOf(c); if (j >= 0) d.on.splice(j, 1); } }   // (the car off the piece: a new pass next time)
  function debrisHit(c, d) {
    const dx = d.x - c.x, dz = d.z - c.z, R = c.circles[c.circles.length - 1] + c.rad + d.r * 0.7 + 0.1;   // (beyond the car's reach: nothing to touch)
    if (dx * dx + dz * dz > R * R || d.y - (c.y || 0) > 1.3) { debrisGone(c, d); return; }
    const free = !!d.by && d.by.indexOf(c) >= 0;   // (the car it has just left, DEB.own / DEB.again: no knock, no price)
    const ch = Math.cos(c.h), sh = Math.sin(c.h), lying = d.ground && Math.hypot(d.vx, d.vz) < DEB_RUN.v;
    for (let i = 0; i < c.circles.length; i++) {
      const ax = c.x + ch * c.circles[i], az = c.z + sh * c.circles[i];
      const ex = d.x - ax, ez = d.z - az, r = c.rad + d.r * 0.7, e2 = ex * ex + ez * ez;
      if (e2 >= r * r) continue;
      if (lying) {
        if (d.on && d.on.indexOf(c) >= 0) return;   // (still over it: the same pass)
        (d.on || (d.on = [])).push(c);
        if (free) return;   // (it lies under its car, untouched: a pass begun in the car's time is not paid in its middle when the time ends)
        const sp = Math.hypot(c.vx, c.vz); if (sp < 1.5) return;
        const k = Math.min(DEB_RUN.kMax, d.m * DEB_RUN.k); c.vx *= 1 - k; c.vz *= 1 - k;
        c.hitDebris = Math.max(c.hitDebris || 0, d.m >= DEB_RUN.m ? 6 : 2.5);
        if (d.m >= DEB_RUN.m) { c.hopN = (c.hopN || 0) + 1; c.hopT = clamp(DEB_RUN.len / sp, 0.12, 0.35); c.hopH = clamp(0.04 + d.m * 0.006, 0.05, 0.14); }   // (the hop: the renderer's, the car's body up and down over the next ~2 m; the physics stays on the road)
        return;
      }
      const e = Math.sqrt(e2) || 0.01, nx = ex / e, nz = ez / e;
      if (free) {   // in its car's way (going deeper into it): shouldered aside, to the side it is on. A push of its speed, not of its place (no jump), and nothing to the car
        { const bi = d.by.indexOf(c); if (d.byT[bi] < DEB.clear) d.byT[bi] = DEB.clear; }   // (still in the car as its time ends: the time ends once it has been clear of it for DEB.clear s, not with a knock in the step after)
        if ((d.vx - c.vx) * nx + (d.vz - c.vz) * nz < 0) {
          const la = dz * ch - dx * sh, s = la < -0.05 ? -1 : la > 0.05 ? 1 : (d.id & 1 ? 1 : -1);   // (one on the car's axis, a bumper, a bonnet: to the side its number gives, half of them each way)
          const px = -sh * s, pz = ch * s, a = DEB.push - ((d.vx - c.vx) * px + (d.vz - c.vz) * pz);
          if (a > 0) {   // (no faster than it was or than the car and push: squeezed against a barrier or another car it is not shot out along the gap)
            const v0 = Math.hypot(d.vx, d.vz); d.vx += a * px; d.vz += a * pz;
            const v1 = Math.hypot(d.vx, d.vz), lim = Math.max(v0, Math.hypot(c.vx, c.vz) + DEB.push); if (v1 > lim) { d.vx *= lim / v1; d.vz *= lim / v1; }
          }
        }
        return;
      }
      d.x += nx * (r - e); d.z += nz * (r - e);
      const kr = krOn(c), rcx = ax + nx * c.rad - c.x, rcz = az + nz * c.rad - c.z, vcen = (c.vx - d.vx) * nx + (c.vz - d.vz) * nz;
      const vrel = kr ? vcen + c.w * (rcx * nz - rcz * nx) : vcen;      // closing speed (Realistična: at the contact, the car's turn with it, as a prop's, propCarHit)
      if (vrel > 0.3) {
        const kick = Math.min(24, 1.35 * vrel);
        d.vx += kick * nx; d.vz += kick * nz; d.vy = Math.max(d.vy, 1 + Math.min(4, vrel * 0.18));
        d.wy += (rand() - 0.5) * 10; d.wx += (rand() - 0.5) * 8; d.rest = false; d.ground = false; d.roll = 0; (d.by || (d.by = [])).push(c); (d.byT || (d.byT = [])).push(DEB.again);
        if (kr) propPush(c, -d.m * kick * nx, -d.m * kick * nz, rcx, rcz, d.m * kick * (d.vx * nx + d.vz * nz - 0.5 * kick));   // (Realistična: the push back of what the part got, at the contact; no share of the speed, no twitch)
        else { const k = Math.min(0.06, d.m * 0.004);                // the car feels it: speed loss + twitch, more for big parts
          c.vx *= 1 - k; c.vz *= 1 - k; c.w += (rand() - 0.5) * d.m * 0.05; }
        c.hitDebris = Math.max(c.hitDebris || 0, vrel * Math.min(1, d.m / 8));
      }
      return;
    }
    // (in reach, over none of it: the pass goes on. A piece by the car's side falls in the gaps between its circles; it was paid again at
    // each circle, up to 5 times in one pass, F4. The pass ends once it is out of reach: the test at the top, and Race.step's)
  }

  /* ---- loose trackside props: traffic cones, striped marker pylons, spare-tyre stacks, straw bales, crates, roadside posts ----
     Little rigid bodies with point contacts. They sleep until a car (or another flying prop) knocks them, then fly,
     tumble, bounce off the barriers and settle wherever they land. Tyre and bale stacks burst into single tyres / bales. */
  const PROP_G = 13;
  const PIT_V = 22.2, _pq2 = {};   // pit lane speed limit: 80 km/h
  // a car's box on the apron (Track.bayOff): the car's centre o m past the lane's outer edge, an S onto the apron over the last inL m (level
  // with the box, parallel to the lane, from fl m before it: the car stands straight), out over outL m, at v m/s; room: the wall there, m past
  // the lane's edge; k: what the S in and out costs over a stop in the lane (s, Race.pitLoss)
  const BAY = { o: 4, inL: 22, fl: 5, outL: 22, v: 9, room: 8.4, k: 1 };
  // the red flag (Race opts.flags, Race._redOut): a pile-up (n cars stopped together within near m, or two of them past dmg damage) with the
  // leader more than togo laps from the finish; the field to the queue at v m/s at most (vz in a yellow zone), gap m apart in it, hold s
  // there once all are in it; at most tIn s and a lap at v for the field to line up, go s for the queue to be on its way again
  const RED = { n: 3, near: 100, dmg: 0.6, togo: 3, v: 36, vz: 14, gap: 2.5, hold: 7, tIn: 40, go: 90 };
  const FLY_GAP = 10 / 12, FLY_SPAN = 30, FLY_KEEP = 0.8, FLY_PL = 0.9, FLY_NEAR = 0.3;   // the flying start's column (Race._flyColumn): ~10 s from the 13th car to the 1st, 30 s at most; the share of its gap each one keeps until the player is over the line; the player's autopilot's share of its pace (a margin: no slide into a wall mid-corner); the car right ahead of the player: this many s of its pace ahead, at its pace (it does not get away)
  const LANE_K = 4.5, SC_K = 0.45, TYRE_WORN = 0.75, ETA_A = 5;   // a stop's cost (Race.pitLoss): the braking into the lane and the speeding up out of it (s); behind the safety car; worn slicks (Race.plan; any set: the HUD's warning); the speeding up in the lane (m/s², Race.pitETA)
  // an AI car in for repairs (Race.step, damage on): about the damage it comes in at (each driver a little either side of it), the run-up to
  // the way in where it no longer decides (m), the share of a lap it must still race after the stop
  const AI_FIX = { dmg: 0.45, run: 300, rest: 0.6 };
  // a stop's places (Race._pitSwing): the player's place this far before the way in (m: before braking for the lane) against the one once
  // the order has settled after the stop: wait s out of the lane (~3 s after the autopilot hands the car back, which is ~1 s before the
  // way out), and every rival that was in the lane with it out again, cap s at most
  const PSW = { pre: 150, wait: 2, cap: 10 };
  const PIT_LANE = { len: 110, taper: 25, min: 15 };   // the deceleration lane before the way into the pits and the acceleration lane after the way out (Track.pitJ): m, at most; the taper; the shortest (a taper only)
  const PROPK = (() => {
    const cylPts = (r, y0, y1, n) => { const p = []; for (const y of [y0, y1]) for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; p.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return p; };
    const boxPts = (x, y, z) => { const p = []; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) p.push([sx * x, sy * y, sz * z]); return p; };
    const conePts = cylPts(0.3, -0.17, -0.17, 6).slice(0, 6); conePts.push([0, 0.59, 0]);
    const KK = {   // m mass (kg), rh horizontal radius, rb bounding radius, h0 centre height when standing, e bounce, mu friction, lift pop-up when hit, I inertia
      cone:   { m: 3,  rh: 0.28, rb: 0.42, h0: 0.17,  e: 0.3,  mu: 0.75, lift: 0.6,  I: 0.22, pts: conePts },
      pylon:  { m: 7,  rh: 0.36, rb: 0.7,  h0: 0.68,  e: 0.25, mu: 0.55, lift: 0.4,  I: 1.3,  pts: cylPts(0.36, -0.68, 0.68, 6) },
      tyre:   { m: 9,  rh: 0.43, rb: 0.45, h0: 0.13,  e: 0.45, mu: 0.7,  lift: 0.45, I: 0.7,  pts: cylPts(0.43, -0.13, 0.13, 8) },
      bale:   { m: 26, rh: 0.62, rb: 0.75, h0: 0.425, e: 0.12, mu: 0.9,  lift: 0.3,  I: 5.2,  pts: boxPts(0.65, 0.425, 0.45) },
      crate:  { m: 18, rh: 0.5,  rb: 0.62, h0: 0.4,   e: 0.2,  mu: 0.7,  lift: 0.35, I: 2.6,  pts: boxPts(0.5, 0.4, 0.4) },
      tstack: { m: 27, rh: 0.43, rb: 0.55, h0: 0.39,  breaks: 'tyre', parts: [[0, -0.26, 0], [0, 0, 0], [0, 0.26, 0]], pf: [[1.25, 1.0], [1.1, 2.2], [0.85, 3.4]] },
      bstack: { m: 78, rh: 0.9,  rb: 1.1,  h0: 0.85,  breaks: 'bale', parts: [[-0.66, -0.425, 0], [0.66, -0.425, 0], [0, 0.425, 0]], pf: [[1.1, 0.6], [1.0, 0.9], [0.8, 2.4]] },
      rbale:  { m: 26, rh: 0.62, rb: 0.75, h0: 0.43,  e: 0.15, mu: 0.8,  lift: 0.3,  I: 4.6,  pts: (() => { const p = []; for (const x of [-0.62, 0.62]) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; p.push([x, Math.cos(a) * 0.43, Math.sin(a) * 0.43]); } return p; })() },   // round straw bale lying on its side (Toskana)
      rbstack: { m: 78, rh: 0.9, rb: 1.1,  h0: 0.85,  breaks: 'rbale', parts: [[-0.66, -0.425, 0], [0.66, -0.425, 0], [0, 0.425, 0]], pf: [[1.1, 0.6], [1.0, 0.9], [0.8, 2.4]] },
      post:   { m: 4,  rh: 0.14, rb: 0.62, h0: 0.55,  e: 0.3,  mu: 0.6,  lift: 1.0,  I: 0.4,  pts: boxPts(0.07, 0.55, 0.07) },   // roadside post (stebriček): light, snaps over and cartwheels away
      gpost:  { m: 4,  rh: 0.14, rb: 0.62, h0: 0.55,  e: 0.3,  mu: 0.6,  lift: 1.0,  I: 0.4,  pts: boxPts(0.07, 0.55, 0.07) },   // an Australian guide post (the Great Alpine Road): as the roadside post
      // Medvode's small roadside things (the scenery builder puts them in out.props; the models: Render.propGeometry; tbollard, mlamp, msign: its own kinds,
      // the street circuits' bollard, lamp and sign below are others): a yellow triangular bollard in front of the
      // mouth of every side road, the street lamps, the signs on their poles, the flag poles, a bench. Light enough to be knocked over, heavy enough to
      // cost the car next to nothing (propFeel: the speed lost grows with the mass up to 4.5 %); the tall ones tip over and lie where they fall
      tbollard: { m: 3, rh: 0.22, rb: 0.55, h0: 0.525, e: 0.2,  mu: 0.7,  lift: 0.45, I: 0.35, pts: (() => { const p = []; for (const y of [-0.525, 0.525]) { p.push([0.231, y, 0], [-0.115, y, 0.2], [-0.115, y, -0.2]); } return p; })() },   // a triangular prism 1.05 m tall, 0.4 m a side
      mlamp:  { m: 5, rh: 0.17, rb: 4.1,  h0: 4.0,   e: 0.2,  mu: 0.6,  lift: 0.12, I: 29,  pts: cylPts(0.09, -4.0, 4.0, 4).concat([[1.75, 3.85, 0]]) },   // a street lamp: an 8 m pole with the arm over the road
      msign:  { m: 4,  rh: 0.15, rb: 1.35, h0: 1.3,   e: 0.25, mu: 0.6,  lift: 0.6,  I: 2.6,  pts: cylPts(0.04, -1.3, 1.25, 4).concat([[0, 1.29, 0.32], [0, 1.29, -0.32], [0, 0.65, 0.32], [0, 0.65, -0.32]]) },   // a square board on a pole (the zebra crossing's, the bus stop's)
      nsign:  { m: 4, rh: 0.15, rb: 1.45, h0: 1.4,   e: 0.25, mu: 0.6,  lift: 0.6,  I: 3.3,    pts: cylPts(0.04, -1.4, 1.3, 4).concat([[0, 1.1, 0.7], [0, 1.1, -0.7], [0, 0.75, 0.7], [0, 0.75, -0.7]]) },    // the street's name on a plate on a pole
      zaprta: { m: 4,  rh: 0.2,  rb: 1.25, h0: 1.1,   e: 0.25, mu: 0.6,  lift: 0.6,  I: 2.1,  pts: cylPts(0.04, -1.1, 1.15, 4).concat([[0, 0.22, 0.8], [0, 0.22, -0.8], [0, -0.18, 0.8], [0, -0.18, -0.8]]) },   // the closure board and the no-entry sign on a pole in front of a side road's rail
      vboard: { m: 4, rh: 1,  rb: 1.35, h0: 1.2,   e: 0.1,  mu: 0.8,  lift: 0.2,  I: 2.7,    pts: [[0.9, -1.2, 0], [-0.9, -1.2, 0], [0.9, 1.2, 0], [-0.9, 1.2, 0], [1.2, 0.8, 0], [-1.2, 0.8, 0], [1.2, 0.5, 0], [-1.2, 0.5, 0]] },   // a village's board on two poles
      flagp:  { m: 5, rh: 0.13, rb: 3.1,  h0: 3.0,   e: 0.2,  mu: 0.6,  lift: 0.1,  I: 18,   pts: cylPts(0.06, -3.0, 3.0, 4).concat([[1.9, 2.85, 0], [1.9, 1.95, 0]]) },   // a flag pole with the flag
      cflag:  { m: 4,  rh: 0.13, rb: 2.6,  h0: 2.5,   e: 0.2,  mu: 0.6,  lift: 0.1,  I: 8,   pts: cylPts(0.06, -2.5, 2.5, 4).concat([[1.7, 2.4, 0], [1.7, 1.3, 0]]) },    // a chequered flag on a pole at the finish
      bench:  { m: 6, rh: 0.7,  rb: 0.5,  h0: 0.24,  e: 0.15, mu: 0.8,  lift: 0.3,  I: 1.7,    pts: boxPts(0.9, 0.24, 0.22) },   // a bus stop's bench
      // Medvode's islands (r9): the island's sign, a blue keep-right board on a post standing on a stack of three heavy rubber bases (0.6 x 0.22 x 0.6 m, 40 kg each):
      // a car knocks the lot down, the three bases and the board on its post burst apart (breaks: a kind per part); heavy, they are shoved along at half the car's
      // speed (carry) and to either side by turns (spread m/s), with little speed of their own (vK, vMax), the car not running into them again for a moment (grace),
      // and grind to a stop within a few metres (drag, mu: Race.breakProp, propStep)
      isign:  { m: 126, rh: 0.36, rb: 1.25, h0: 1.18, breaks: ['iblock', 'iblock', 'iblock', 'iboard'], parts: [[0, -1.07, 0], [0, -0.85, 0], [0, -0.63, 0], [0, 0.33, 0]], pf: [[0.4, 0.05], [0.45, 0.1], [0.5, 0.15], [0.9, 1.2]], vK: 0.1, vMax: 2, spread: 4, carry: 0.5, grace: true },
      iblock: { m: 40, rh: 0.33, rb: 0.44, h0: 0.11,  e: 0.08, mu: 0.9,  lift: 0.12, I: 1.4, kick: 0.7, drag: 4, pts: boxPts(0.3, 0.11, 0.3) },   // one of its bases (kick: knocked again, it slides off a few metres)
      iboard: { m: 6,  rh: 0.33, rb: 0.95, h0: 0.85,  e: 0.2,  mu: 0.6,  lift: 0.4,  I: 1.5, drag: 2.5, pts: cylPts(0.04, -0.85, 0.82, 4).concat([[0, 0.81, 0.32], [0, 0.81, -0.32], [0, 0.17, 0.32], [0, 0.17, -0.32]]) },   // its board on the post
      // street furniture (the junctions of the street circuits; Render draws each kind, local +x towards the road for those with an arm): a
      // traffic signal on its pole, one on a mast arm over the road, a street light on its davit, a sign on a post, a hydrant, a litter bin, an
      // electrical cabinet, a bollard, a bus shelter, a construction drum. dmg: a heavy one dents the car a little (applyDamage, as in propCarHit)
      signal:  { m: 90,  rh: 0.2,  rb: 2.6, h0: 2.3,  e: 0.15, mu: 0.6, lift: 0.45, I: 160, dmg: 1, pts: boxPts(0.12, 2.3, 0.12).concat([[0.35, 2.1, 0], [0.35, 1.2, 0]]) },
      signalm: { m: 160, rh: 0.24, rb: 4.6, h0: 3.2,  e: 0.12, mu: 0.6, lift: 0.3,  I: 520, dmg: 1.5, pts: boxPts(0.15, 3.2, 0.15).concat([[3.5, 2.9, 0], [6.6, 2.7, 0]]) },
      lamp:    { m: 110, rh: 0.17, rb: 4.6, h0: 4.5,  e: 0.12, mu: 0.6, lift: 0.3,  I: 700, dmg: 1.2, pts: boxPts(0.12, 4.5, 0.12).concat([[1.9, 4.3, 0]]) },
      sign:    { m: 12,  rh: 0.1,  rb: 1.4, h0: 1.3,  e: 0.25, mu: 0.6, lift: 0.8,  I: 7,   dmg: 0, pts: boxPts(0.05, 1.3, 0.05).concat([[0, 1.1, 0.32], [0, 1.1, -0.32]]) },
      hydrant: { m: 45,  rh: 0.24, rb: 0.5, h0: 0.42, e: 0.25, mu: 0.7, lift: 0.45, I: 2.5, dmg: 0.6, pts: cylPts(0.17, -0.42, 0.42, 6) },
      bin:     { m: 28,  rh: 0.36, rb: 0.62, h0: 0.5, e: 0.2,  mu: 0.65, lift: 0.5, I: 3,   dmg: 0, pts: boxPts(0.32, 0.5, 0.32) },
      cabinet: { m: 80,  rh: 0.55, rb: 0.9, h0: 0.7,  e: 0.12, mu: 0.7, lift: 0.3,  I: 15,  dmg: 0.8, pts: boxPts(0.5, 0.7, 0.3) },
      bollard: { m: 25,  rh: 0.13, rb: 0.56, h0: 0.5, e: 0.25, mu: 0.6, lift: 0.6,  I: 2,   dmg: 0, pts: cylPts(0.11, -0.5, 0.5, 6) },
      shelter: { m: 220, rh: 1.1,  rb: 2.3, h0: 1.25, e: 0.1,  mu: 0.75, lift: 0.25, I: 200, dmg: 1.2, pts: boxPts(1.8, 1.25, 0.75) },
      barrel:  { m: 12,  rh: 0.3,  rb: 0.55, h0: 0.47, e: 0.35, mu: 0.6, lift: 0.7, I: 1.2, dmg: 0, pts: cylPts(0.29, -0.47, 0.47, 8) },
      stop:    { m: 12,  rh: 0.1,  rb: 1.6, h0: 1.35, e: 0.25, mu: 0.6, lift: 0.8,  I: 7,   dmg: 0, pts: boxPts(0.05, 1.35, 0.05).concat([[0, 1.0, 0.4], [0, 1.0, -0.4]]) },   // a stop sign, the street names on top (the US)
      warn:    { m: 12,  rh: 0.1,  rb: 1.5, h0: 1.25, e: 0.25, mu: 0.6, lift: 0.8,  I: 7,   dmg: 0, pts: boxPts(0.05, 1.25, 0.05).concat([[0, 1.0, 0.45], [0, 1.0, -0.45]]) },   // a yellow diamond warning sign (the Americas, Australia)
      mailbox: { m: 40, rh: 0.36, rb: 0.75, h0: 0.62, e: 0.2,  mu: 0.6,  lift: 0.3,  I: 4,    dmg: 0, pts: boxPts(0.3, 0.62, 0.25) },   // a street mail box
      meter:   { m: 14,  rh: 0.12, rb: 0.75, h0: 0.7,  e: 0.25, mu: 0.6, lift: 0.8, I: 1.6, dmg: 0, pts: boxPts(0.12, 0.7, 0.1) },   // a parking meter
      // a braking board on the verge (Track.brakeBoards, kind 0; World's brakeBoards puts it in out.props): the A-frame of two plates BB.w x BB.h,
      // each 30 deg off the upright, their lower edges BB.y0 over the ground, the ridge on two legs; local +x along the road (the face to the
      // cars at -x), +z across. Light: the car loses ~2.5 % of its speed and takes a small dent (dmg); its legs in the ground, it tips over and
      // slides a few metres (vmax: its speed across the ground when hit) instead of flying off; lying, it rests on a plate (the ridge's
      // contacts 0.55 m in from its ends: never left standing on an end). home: the world's own mesh draws it (one draw call for all the
      // boards; Render moves its part of that mesh from where it stood, Race.setProps: b.home)
      bboard:  (() => { const hw = BB.w / 2, e = BB.h * 0.5, h0 = 1, y0 = BB.y0 - h0, yR = BB.y0 + BB.h * Math.cos(Math.PI / 6) - h0, la = hw - 0.18, rz = hw - 0.55;
        return { m: 16, rh: 1.0, rb: 1.35, h0, e: 0.1, mu: 0.8, lift: 0.25, I: 10, dmg: 1, vmax: 8, home: true,
          pts: [[0, -h0, -la], [0, -h0, la], [-e, y0, -hw], [-e, y0, hw], [e, y0, -hw], [e, y0, hw], [0, yR, -rz], [0, yR, rz]] }; })(),
    };
    KK.bsign = KK.msign;   // (Medvode's bus stop sign: the same pole and board, another picture)
    // the roadside equipment of the real open roads (World's roadside): the plastic delineator (heavier than the old post: a little more speed lost,
    // a small dent), the speed limit sign on its pole, the chevron board, the place-name board on its two legs (legs: where it collides, [x, z] from its
    // middle, the board along local z; reach: how far that is). Signs 1.8 times their real size; the faces along local x, the pole behind them
    KK.dpost = { m: 10, rh: 0.14, rb: 0.62, h0: 0.55, e: 0.3, mu: 0.6, lift: 0.8, I: 0.9, dmg: 0.35, pts: boxPts(0.07, 0.55, 0.07) };
    KK.rssign = { m: 14, rh: 0.12, rb: 2.0, h0: 1.8, e: 0.25, mu: 0.6, lift: 0.7, I: 9, dmg: 0.5, pts: boxPts(0.05, 1.8, 0.05).concat([[0, 1.85, 0.75], [0, 1.85, -0.75], [0, 0.35, 0.75], [0, 0.35, -0.75]]) };
    KK.rschev = { m: 10, rh: 0.12, rb: 1.4, h0: 1.2, e: 0.25, mu: 0.6, lift: 0.7, I: 4, dmg: 0.4, pts: boxPts(0.05, 1.2, 0.05).concat([[0, 1.2, 0.7], [0, 1.2, -0.7], [0, -0.2, 0.7], [0, -0.2, -0.7]]) };
    KK.rsboard = { m: 26, rh: 0.1, rb: 2.4, h0: 1.9, e: 0.1, mu: 0.8, lift: 0.25, I: 16, dmg: 0.8, legs: [[0, 1.45], [0, -1.45]], reach: 1.55,
      pts: [[0, -1.9, 1.45], [0, -1.9, -1.45], [0, 1.55, 1.8], [0, 1.55, -1.8], [0, 0.65, 1.8], [0, 0.65, -1.8]] };
    return KK;
  })();
  const _pq = {};
  const qRot = (b, px, py, pz, out) => {   // rotate a local point by the body's quaternion
    const tx = 2 * (b.qy * pz - b.qz * py), ty = 2 * (b.qz * px - b.qx * pz), tz = 2 * (b.qx * py - b.qy * px);
    out[0] = px + b.qw * tx + (b.qy * tz - b.qz * ty); out[1] = py + b.qw * ty + (b.qz * tx - b.qx * tz); out[2] = pz + b.qw * tz + (b.qx * ty - b.qy * tx); return out;
  };
  const _r3 = [0, 0, 0];
  function mkProp(kind, x, y, z, yaw) {
    const a = -(yaw || 0) / 2;   // local +x along the heading yaw (the car convention: forward = (cos h, sin h))
    return { kind, K: PROPK[kind], x, y, z, vx: 0, vy: 0, vz: 0, qx: 0, qy: Math.sin(a), qz: 0, qw: Math.cos(a), wx: 0, wy: 0, wz: 0,
      sleep: true, hidden: false, dead: false, dirty: true, slot: -1, qi: -1, bk: -1, t: 0, age: 0, col: 0, parts: null, fy: NaN };   // (fy: the floor under it last step)
  }
  function propImpulse(b, jx, jy, jz, rx, ry, rz) {
    const K = b.K; b.vx += jx / K.m; b.vy += jy / K.m; b.vz += jz / K.m;
    b.wx += (ry * jz - rz * jy) / K.I; b.wy += (rz * jx - rx * jz) / K.I; b.wz += (rx * jy - ry * jx) / K.I;
  }
  function propFeel(c, m, vrel, kind, R) {   // what the driver feels: a little speed and a twitch, a thump (R, Realistična: the thump only, propPush does the rest)
    if (!R) { const k = Math.min(0.045, m * 0.0016) * Math.min(1, vrel / 8);
      c.vx *= 1 - k; c.vz *= 1 - k; c.w += (rand() - 0.5) * m * 0.012; }
    c.hitDebris = Math.max(c.hitDebris || 0, vrel * clamp(m / 30, 0.12, 0.35));
    if (vrel > 4) { c.propKnock = kind; c.propKnockV = vrel; }
    if (vrel > 1.5 && (!c.propSnd || vrel > c.propSndV)) { c.propSnd = kind; c.propSndV = vrel; }
  }
  // Realistična (KR): a car's share of a push P by a thing (a prop, a loose part) at r from its middle, the push back of what the thing got: its
  // real weight with the fuel, the knock's rule for the turn and the grip (kTake), the thing's mass against the car's, not a share of its speed.
  // dEb: what the thing's own motion along the road gained by it (J). The car and the thing never leave with more energy than they came with
  // (kCollide's guard, kTurnR: the car takes the speed whole and only a share of the turn, so a car in a spin kept the spin the push should
  // have slowed and left with more energy than it came with, fizika-5, 27. 11. 2026: up to 3,7 kJ a hit of a standing thing): where the two's
  // energy would grow, the car takes more of the turn that slows its spin (at most the whole or until the spin stops), only as much as brings
  // the growth to nothing. A push that takes no such energy stays as it was, to the last digit
  const _bks = [];   // (breakProp: each piece's sideways scatter, m/s: the stack's own, not the car's, propCarHit)
  function propPush(c, Px, Pz, rx, rz, dEb) {
    const m = c.m.mass + (c.fuelKg || 0), I = c.I * m / c.m.mass, dvx = Px / m, dvz = Pz / m, dw = (rx * Pz - rz * Px) / I * KC.yaw * (c.isPlayer ? KC.yawP : 1);
    const ta = kTurnR(c, dvx, dvz, dw, KC, null), dE = m * (dvx * (c.vx + 0.5 * dvx) + dvz * (c.vz + 0.5 * dvz)) + I * ta * (c.w + 0.5 * ta) + dEb;
    let k;
    if (dE > 1e-6) { const wa = c.w + ta, ra = dw - ta, xa = wa * ra < 0 ? (Math.abs(ra) <= Math.abs(wa) ? ra : -wa) : 0;
      if (xa) { const A = 0.5 * I * xa * xa, B = I * wa * xa, D = B * B - 4 * A * dE, l = D >= 0 ? Math.min(1, 2 * dE / (-B + Math.sqrt(D))) : 1; k = (ta + l * xa) / dw; } }
    kTake(c, Px, Pz, rx, rz, m, I, KC, null, k);
  }
  function propCarHit(race, c, b) {
    const K = b.K, dx = b.x - c.x, dz = b.z - c.z, R = c.circles[c.circles.length - 1] + c.rad + (K.reach || K.rh) + 0.1;   // (beyond the car's reach)
    if (dx * dx + dz * dz > R * R || (K.dmg != null && b.hit1 && b.age < 0.6) || (b.by === c && b.age < 0.6)) return;   // (street furniture: one knock, then it is on its way for a moment; a heavy stack's parts (K.grace): not run into again by the car that burst it for a moment)
    const cy = c.y || 0; if (b.y - K.rb > cy + 1.3 || b.y + K.rb < cy + 0.05) return;
    const ch = Math.cos(c.h), sh = Math.sin(c.h);
    for (let i = 0; i < c.circles.length; i++) {
      const ax = c.x + ch * c.circles[i], az = c.z + sh * c.circles[i], r = c.rad + K.rh;
      let ex = b.x - ax, ez = b.z - az, ox = 0, oz = 0;   // (ox, oz: what is touched, from the middle: a board's nearer leg)
      if (K.legs) for (let q = 0, best = 1e9; q < K.legs.length; q++) { const L = qRot(b, K.legs[q][0], 0, K.legs[q][1], _r3), lx = ex + L[0], lz = ez + L[2];
        if (lx * lx + lz * lz < best) { best = lx * lx + lz * lz; ox = L[0]; oz = L[2]; } }
      if (K.legs) { ex += ox; ez += oz; }
      const e2 = ex * ex + ez * ez;
      if (e2 >= r * r) continue;
      const e = Math.sqrt(e2) || 0.01, nx = ex / e, nz = ez / e;
      const px = (K.legs ? b.x + ox : b.x) - nx * K.rh, pz = (K.legs ? b.z + oz : b.z) - nz * K.rh, rcx = px - c.x, rcz = pz - c.z;
      const vcx = c.vx - c.w * rcz, vcz = c.vz + c.w * rcx, vrel = (vcx - b.vx) * nx + (vcz - b.vz) * nz;   // closing speed at the contact
      b.x += nx * (r - e); b.z += nz * (r - e); b.dirty = true;                                          // the prop gives way
      if (vrel < 0.5) return;
      const kr = krOn(c), bvx = b.vx, bvz = b.vz;   // (Realistična: the push back of what it got, propPush; bvx, bvz its speed before)
      if (K.breaks) { const live = !b.dead; race.breakProp(b, nx, nz, vrel, kr ? vcx : c.vx, kr ? vcz : c.vz, c);   // (Realistična: its pieces take the share of the speed of what hit them, the car's body at the contact, its turn with it: a spinning car's tail shoves them where it swings, not where the car's middle goes)
        if (kr && live && b.parts) { let qx = 0, qz = 0, eb = 0, sa = 0, sc = 0;   // (a stack: what its pieces got, without their sideways scatter, _bks: the stack's own, its net not the car's to take; sa, sc: the energy of that scatter, s * sc + s * s * sa for the share s of it)
          b.parts.forEach((p, k) => { const pm = p.K.m, ux = p.vx + nz * _bks[k], uz = p.vz - nx * _bks[k]; qx += pm * (ux - bvx); qz += pm * (uz - bvz); eb += 0.5 * pm * (ux * ux + uz * uz - bvx * bvx - bvz * bvz); sa += 0.5 * pm * _bks[k] * _bks[k]; sc += pm * _bks[k] * (uz * nx - ux * nz); });
          const cm = c.m.mass + (c.fuelKg || 0), cI = c.I * cm / c.m.mass, e0 = 0.5 * cm * (c.vx * c.vx + c.vz * c.vz) + 0.5 * cI * c.w * c.w;
          propPush(c, -qx, -qz, rcx, rcz, eb);
          const bud = Math.max(0, e0 - 0.5 * cm * (c.vx * c.vx + c.vz * c.vz) - 0.5 * cI * c.w * c.w - eb);   // (what the car and the stack lost in the knock: all that the scatter can take, so a slow touch does not fling the pieces apart; a hard one scatters them as before)
          if (sa + sc > bud) { const s = clamp((Math.sqrt(sc * sc + 4 * sa * bud) - sc) / (2 * sa), 0, 1); b.parts.forEach((p, k) => { const d = (1 - s) * _bks[k]; p.vx += nz * d; p.vz -= nx * d; _bks[k] *= s; }); } }
        propFeel(c, K.m, vrel, b.kind, kr); return; }
      const rx = K.legs ? px - b.x : -nx * K.rh, rz = K.legs ? pz - b.z : -nz * K.rh, ry = clamp(cy + 0.42 - b.y, -K.rb * 0.8, K.rb * 0.8);          // hit at bumper height: it topples away (a board at its leg: it turns as well)
      const ax2 = ry * nz, ay2 = rz * nx - rx * nz, az2 = -ry * nx;
      const j = (K.kick || 1.35) * vrel / (1 / K.m + (ax2 * ax2 + ay2 * ay2 + az2 * az2) / K.I + 1 / c.m.mass);   // (K.kick: a heavy, dead block takes less of the knock)
      b.sleep = false; b.t = 0; b.age = 0;
      propImpulse(b, nx * j, 0, nz * j, rx, ry, rz);
      b.vy = Math.min(7.5, b.vy + Math.min(5, vrel * K.lift * 0.22)); b.wy += (rand() - 0.5) * Math.min(10, vrel * 0.5);
      const hs = Math.hypot(b.vx, b.vz), cap = Math.min(K.vmax || 18, 0.72 * Math.hypot(c.vx, c.vz) + 2); if (hs > cap) { b.vx *= cap / hs; b.vz *= cap / hs; }   // (vmax: a braking board's legs in the ground: it tips over rather than flies)
      race.propFx(b, vrel);
      if (K.dmg != null) { if (K.dmg && vrel > 6 && !b.hit1) knock(c, K.dmg * (vrel - 6) * 0.001, (px - c.x) * ch + (pz - c.z) * sh, -(px - c.x) * sh + (pz - c.z) * ch); b.hit1 = true; }   // (heavy street furniture: a dent, once)
      const wl = Math.hypot(b.wx, b.wy, b.wz); if (wl > 14) { b.wx *= 14 / wl; b.wy *= 14 / wl; b.wz *= 14 / wl; }
      if (kr) { const eb = 0.5 * K.m * (b.vx * b.vx + b.vz * b.vz - bvx * bvx - bvz * bvz), a = hs > cap && (bvx || bvz) ? K.m * clamp((b.vx - bvx) * nx + (b.vz - bvz) * nz, 0, j / K.m) : -1;   // (a: it came moving and vmax held it: the car gets the knock along the contact only, no more than it was; what vmax took of the prop's own way went into the ground, not into the car)
        if (a < 0) propPush(c, -K.m * (b.vx - bvx), -K.m * (b.vz - bvz), rcx, rcz, eb); else if (a > 0) propPush(c, -nx * a, -nz * a, rcx, rcz, eb); }
      propFeel(c, K.m, vrel, b.kind, kr);
      return;
    }
  }
  function propPair(race, a, b) {   // a is awake; b may be asleep (a flying tyre can knock over a cone or burst a stack)
    const Ka = a.K, Kb = b.K, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, r = (Ka.rb + Kb.rb) * 0.68, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= r * r) return;
    const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, nz = dz / d, pen = r - d;
    const vr = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz;
    if (Kb.breaks && vr > 3) { race.breakProp(b, nx, nz, vr * 0.7, a.vx, a.vz); return; }
    const movable = !b.sleep || vr > 0.8, ia = 1 / Ka.m, ib = movable && !Kb.breaks ? 1 / Kb.m : 0, it = ia + ib;
    a.x -= nx * pen * ia / it; a.y -= ny * pen * ia / it; a.z -= nz * pen * ia / it;
    if (ib) { b.x += nx * pen * ib / it; b.y += ny * pen * ib / it; b.z += nz * pen * ib / it; b.dirty = true; }
    if (vr > 0) {
      const j = 1.15 * vr / it; a.vx -= j * nx * ia; a.vy -= j * ny * ia; a.vz -= j * nz * ia;
      if (ib) { b.vx += j * nx * ib; b.vy += j * ny * ib; b.vz += j * nz * ib; if (b.sleep) { b.sleep = false; b.t = 0; b.age = 0; b.wy += (rand() - 0.5) * 3; } }
    }
  }
  function propStep(race, b, T, dt) {
    const K = b.K;
    b.age += dt; b.vy -= PROP_G * dt;
    const x0 = b.x, z0 = b.z;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const h = 0.5 * dt, qx = b.qx, qy = b.qy, qz = b.qz, qw = b.qw, wx = b.wx, wy = b.wy, wz = b.wz;   // orientation (world-frame angular velocity)
    b.qx = qx + h * (wx * qw + wy * qz - wz * qy); b.qy = qy + h * (wy * qw + wz * qx - wx * qz);
    b.qz = qz + h * (wz * qw + wx * qy - wy * qx); b.qw = qw - h * (wx * qx + wy * qy + wz * qz);
    const ql = Math.hypot(b.qx, b.qy, b.qz, b.qw) || 1; b.qx /= ql; b.qy /= ql; b.qz /= ql; b.qw /= ql;
    const F = race.propFloor, fl = (q) => { const y = q.k >= 0 && q.fb > 0 ? q.y : (T.hasElev ? T.elevAt(T.def.barrier ? T.hs(q) : q.s).y : 0) + (F ? F(q) : 0); return T.def.ringH ? T.ringY(q.x, q.z, y) : y; };   // (the verge may lie below the road; a side road: its own height; def.ringH: round a ring its zone's)
    let q = T.query(b.x, b.z, b.qi, _pq), gy = fl(q);
    if (gy - b.fy > 0.45) {   // the floor rose by more than 0.45 m since the last step and the prop is that far below it: a face (a deck's end, a planter, the
      let lo = 1e9; for (const p of K.pts) { const r = qRot(b, p[0], p[1], p[2], _r3)[1]; if (r < lo) lo = r; }   // side of a pit), not a slope: it bounces off
      if (gy - (b.y + lo) > 0.45) { b.x = x0; b.z = z0; b.vx *= -0.3; b.vz *= -0.3; q = T.query(b.x, b.z, b.qi, _pq); gy = fl(q); }
    }
    b.fy = gy; b.qi = q.i; race._bkMove(b);
    const lim = (q.d > 0 ? q.br : q.bl) - K.rh - (F && F.inset && !q.deep ? F.inset[q.i * 2 + (q.d > 0 ? 1 : 0)] : 0);   // barriers (with the catch fences above them; F.inset: solid scenery in front of them)
    let pen = q.deep ? -1e9 : Math.abs(q.d) - lim, nx = q.nx * Math.sign(q.d), nz = q.nz * Math.sign(q.d);
    if (q.k >= 0 && (q.deep || !T.def.barrier)) { const ps = T.stubPen(q, K.rh, _wn); if (ps <= 0) pen = 0; else if (q.deep || ps < pen) { pen = ps; nx = -_wn[0]; nz = -_wn[1]; } }   // (a side road's limits; def.barrier: the barrier across its mouth)
    if (pen > 0 && b.y - gy < 3.2) {
      b.x -= nx * pen; b.z -= nz * pen;
      const vn = b.vx * nx + b.vz * nz; if (vn > 0) { b.vx -= 1.35 * vn * nx; b.vz -= 1.35 * vn * nz; b.wy += (rand() - 0.5) * vn; }
    }
    if (T.open && b.y - gy < 3.2) { const pen = endPen(T, q, K.rh); if (pen > 0) { const nx = _en[0], nz = _en[1]; b.x += nx * pen; b.z += nz * pen; const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.35 * vn * nx; b.vz -= 1.35 * vn * nz; } } }   // open road: the end walls
    let touch = false, maxPen = 0;                                                  // ground: impulses at every contact point below it
    for (const p of K.pts) {
      const rr = qRot(b, p[0], p[1], p[2], _r3), rx = rr[0], ry = rr[1], rz = rr[2], pen = gy - (b.y + ry);
      if (pen <= 0) continue;
      touch = true; if (pen > maxPen) maxPen = pen;
      const vpy = b.vy + b.wz * rx - b.wx * rz;
      if (vpy >= 0) continue;
      const j = -(1 + (vpy < -2 ? K.e : 0)) * vpy / (1 / K.m + (rx * rx + rz * rz) / K.I);
      propImpulse(b, 0, j, 0, rx, ry, rz);
      const vpx = b.vx + b.wy * rz - b.wz * ry, vpz = b.vz + b.wx * ry - b.wy * rx, vt = Math.hypot(vpx, vpz);
      if (vt > 1e-4) {
        const tx = vpx / vt, tz = vpz / vt, ax = ry * tz, ay = rz * tx - rx * tz, az = -ry * tx;
        const jt = Math.min(K.mu * j, vt / (1 / K.m + (ax * ax + ay * ay + az * az) / K.I));
        propImpulse(b, -tx * jt, 0, -tz * jt, rx, ry, rz);
      }
    }
    if (maxPen > 0) b.y += maxPen;
    if (b.vy > 8) b.vy = 8;                                                          // no trampoline bounces off a spinning edge
    if (touch) { const k = Math.max(0, 1 - 2.2 * dt), kv = Math.max(0, 1 - (K.drag || 1.4) * dt); b.wx *= k; b.wy *= k; b.wz *= k; b.vx *= kv; b.vz *= kv; }   // rolling resistance, scuffing (K.drag: a heavy block grinds to a stop sooner)
    else { const kv = Math.max(0, 1 - 0.25 * dt); b.vx *= kv; b.vz *= kv; }          // a little air drag
    const arr = race.propBk, nb = arr.length;
    for (let o = -1; o <= 1; o++) { const L = arr[(b.bk + o + nb) % nb]; for (let n = L.length - 1; n >= 0; n--) { const c = L[n]; if (c !== b && !c.dead) propPair(race, b, c); } }
    const v2 = b.vx * b.vx + b.vy * b.vy + b.vz * b.vz, w2 = b.wx * b.wx + b.wy * b.wy + b.wz * b.wz;
    if (touch && v2 < 0.05 && w2 < 0.2) b.t += dt; else b.t = 0;
    if (b.t > 0.35 || (b.age > 20 && v2 < 1)) { b.sleep = true; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; b.t = 0; }
    if (!Number.isFinite(b.x + b.y + b.z + b.qw + b.vx + b.vz) || b.y < gy - 6) {   // safety: put it back upright beside the road
      const i = q.i >= 0 ? q.i : 0; b.x = T.px[i]; b.z = T.pz[i]; b.y = gy + K.h0; b.qx = b.qz = 0; b.qy = 0; b.qw = 1; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; b.sleep = true;
    }
    b.dirty = true;
  }

  // Realistična (KR): the barrier's push on a car whose corner k, at (wx, wz) from its middle, comes into it faster than KC.wall.v0 (wallCollide;
  // slower it leans on it as before). A rigid body's knock, its whole turning mass (no share of the turn): where it bears, the corners within the
  // crush's length (face x the closing speed, cr0 to cr1 m) of the deepest one, each by how far behind it is (a flank flat on the wall bears
  // through its middle; the order of the corners does not count), at arm of the lever. The bounce by the closing speed (e0 to e1, none for a
  // car leaning on it, eT), the rub along it (mu of the push, at the same place). The grip by kGripR, as a knock (the new physics and a car in the
  // air or rolling over: the push only, no grip to take). The yaw rate after it at most wMax, whichever car.
  // k < 0: a contact that is not a corner (a round thing met along the car's side): it bears where it touches, (wx, wz), at arm of the lever
  // How far behind the other corners are: along the normal at corner k, but on the road's side barrier no deeper than the barrier's own line
  // at each corner puts it (wallRoom: a barrier that narrows or bends away is not the straight line through corner k, and a corner that line
  // puts in it may stand a car's length clear of it; the barrier's line counts from 1e-9 m shallower on, so along a straight barrier the
  // numbers stay the same to the bit). → 1 the push given, 0 none (wallCollide: no push, no blow, so no dent of it either)
  function wallRoom(c, trk, k, tol) {   // → each corner's room to the side barrier corner k stands on (under 0: in it; k's own 0), null: k is not on it
    if (!trk || trk.free || trk.unf || !c.q) return null;
    const ch = Math.cos(c.h), sh = Math.sin(c.h), P = c.corners, q = {}, D = [];
    const at = (j) => { const x = c.x + P[j][0] * ch - P[j][1] * sh, z = c.z + P[j][0] * sh + P[j][1] * ch; return trk.def.barrier ? trk.queryRoute(x, z, c.q.i, q) : trk.query(x, z, c.q.i, q); };
    at(k); if (q.k >= 0) return null;
    const rt = q.br - q.d < q.bl + q.d; if (Math.abs(rt ? q.br - q.d : q.bl + q.d) > tol) return null;   // (k is on the right or the left barrier's line, within the smallest crush: cr0)
    for (let j = 0; j < P.length; j++) { if (j === k) { D[j] = 0; continue; } at(j); D[j] = q.k >= 0 ? Infinity : rt ? q.br - q.d : q.bl + q.d; }   // (a corner in a side road's mouth: the barrier is not there)
    return D;
  }
  function wallR(c, wx, wz, nx, nz, k, trk) {
    const W = KC.wall; let ax = wx, az = wz;
    if (k >= 0) { const vn0 = (c.vx - c.w * wz) * nx + (c.vz + c.w * wx) * nz, cr = clamp(-W.face * vn0, W.cr0, W.cr1), ch = Math.cos(c.h), sh = Math.sin(c.h), P = c.corners, D = wallRoom(c, trk, k, W.cr0); let sw = 0, dm = 0;
      for (let j = 0; j < P.length; j++) { const l = (P[j][0] * ch - P[j][1] * sh - wx) * nx + (P[j][0] * sh + P[j][1] * ch - wz) * nz, d = D && D[j] > l + 1e-9 ? D[j] : l; if (j !== k && d < dm) dm = d; }   // (dm: the deepest corner, from this one)
      ax = 0; az = 0;
      for (let j = 0; j < P.length; j++) { const ox = j === k ? wx : P[j][0] * ch - P[j][1] * sh, oz = j === k ? wz : P[j][0] * sh + P[j][1] * ch, l = (ox - wx) * nx + (oz - wz) * nz, t = clamp(1 - ((j === k ? 0 : D && D[j] > l + 1e-9 ? D[j] : l) - dm) / cr, 0, 1);
        if (t > 0) { ax += ox * t; az += oz * t; sw += t; } }
      ax /= sw; az /= sw; }
    ax *= W.arm; az *= W.arm;
    const vn = (c.vx - c.w * az) * nx + (c.vz + c.w * ax) * nz; if (vn >= 0) return 0;   // (there it no longer closes: nothing)
    const I = c.I, im = 1 / c.m.mass, rn = ax * nz - az * nx, J = -(1 + (W.e1 + (W.e0 - W.e1) * Math.exp(vn / W.eV)) * sstep(W.eT, 2 * W.eT, -vn)) * vn / (im + rn * rn / I);
    const tx = -nz, tz = nx, rt = ax * tz - az * tx, vx1 = c.vx + J * nx * im, vz1 = c.vz + J * nz * im, w1 = c.w + rn * J / I;
    const vt = (vx1 - w1 * az) * tx + (vz1 + w1 * ax) * tz, Jt = clamp(-vt / (im + rt * rt / I), -W.mu * J, W.mu * J);
    const Px = J * nx + Jt * tx, Pz = J * nz + Jt * tz, dvx = Px * im, dvz = Pz * im, dw = (ax * Pz - az * Px) / I, V0 = Math.hypot(c.vx, c.vz);
    c.vx += dvx; c.vz += dvz; c.w = clamp(c.w + dw, -KC.wMax, KC.wMax);   // (at most wMax, whichever car: as a knock's turn of one that spins on)
    if (c.phys === 'nova' || c.air || c.rl) return 1;   // (no grip to take: the push only)
    const ch = Math.cos(c.h), sh = Math.sin(c.h), lt = dvz * ch - dvx * sh;
    const G2 = kGripR(c, lt, dw, V0, Math.hypot(c.vx, c.vz), KC, c.isPlayer ? KC.glP : KC.glA), g = G2[0];
    if (g > 0.02 && g >= (c.xgl || 0)) { c.xgl = g; c.xglT = KC.glT * (1 + KC.glX * clamp((G2[1] - 0.3) / 0.6, 0, 1)); }
    return 1;
  }
  // over the edge of a drop (wallCollide, Race._offRoad): (nx, nz) the way back to the road, vo the car's speed the other way, out (at 4.5 m/s
  // at least, clear of the cliff); then it falls (Race._fall), spinning as it went over
  // a fence panel broken (wallCollide): panel k and, hit within a metre of a post, the one beyond it (a car is wider than that); the time it
  // broke kept (Race.fence.brk: World throws its planks and leaves the gap, the replay too); the planks take a little of the hit (Fn.slow of
  // the car's speed, a tenth by default, a small dent Fn.dmg where it hit; a brittle fence (Fn.v 0): as a delineator, the share grows with vo,
  // the speed across it, to Fn.slow at 8 m/s, and the dent only past 6 m/s). c.fenceN: the hits that broke panels; c.fenceT: the race's time of its last
  function fenceBreak(Fn, FS, t, k, s, c, rx, rz, vo) {
    const u = (s - Fn.s0) / Fn.P - k, j = u < 0.34 ? k - 1 : u > 0.66 ? k + 1 : -1;
    for (const m of j >= 0 && j < Fn.n ? [k, j] : [k]) if (Fn.on[m] && !FS.brk[m]) { FS.brk[m] = Math.max(1e-3, t); FS.n++; }
    const g = 1 - Fn.slow * (Fn.v > 0 ? 1 : clamp(vo / 8, 0, 1)); c.vx *= g; c.vz *= g; if (Fn.v > 0 || vo > 6) applyDamage(c, Fn.dmg, rx, rz); c.fenceN = (c.fenceN || 0) + 1; c.fenceT = t;
  }
  function overEdge(c, nx, nz, vo) {
    if (vo < 4.5) { c.vx -= nx * (4.5 - vo); c.vz -= nz * (4.5 - vo); }
    c.fall = { t: 0 }; c.air = 1; c.vy = Math.max(0, c.vy || 0) + 1.2; c.w = c.w * 0.6 + (c.w >= 0 ? 0.9 : -0.9);
  }
  function wallCollide(c, trk, canFall, rc, dt) {   // (canFall: a race car, which goes over the edge of a drop: Track.dropAt, Race._fall; rc: its race, a fence's panels: Track.fence; dt: the step, for a hill's soft limit, hillSoft)
    if (trk.free) {   // (NEW VERSION · TEST 1, js/newmap.js: no barriers along the road, the car drives anywhere on the map; only the map's edge [x0, x1, z0, z1] stops it)
      const B = trk.free; if (c.x < B[0]) { c.x = B[0]; c.vx = Math.max(0, c.vx); } else if (c.x > B[1]) { c.x = B[1]; c.vx = Math.min(0, c.vx); } if (c.z < B[2]) { c.z = B[2]; c.vz = Math.max(0, c.vz); } else if (c.z > B[3]) { c.z = B[3]; c.vz = Math.min(0, c.vz); }
      if (!trk.wall2) return;   // (its walls: the tunnel under the hill, trk.wall2(x, z, y, out) → out [nx, nz, depth])
    }
    const ch = Math.cos(c.h), sh = Math.sin(c.h);
    let hit = 0, hitK = 0, hnx = 0, hnz = 0;
    const touch = (wx, wz, pen, nx, nz, k, rnd) => {   // a contact at the car's offset (wx, wz) (corner k, or the nearest corner), pen deep along the wall's normal (nx, nz): out of it, the impulse; rnd: a round thing met along the car's side, not at a corner (wallR)
      c.wallX = c.x + wx; c.wallZ = c.z + wz;
      // positional correction
      c.x += nx * pen; c.z += nz * pen;
      // corner velocity
      const vcx = c.vx - c.w * wz, vcz = c.vz + c.w * wx;
      const vn = vcx * nx + vcz * nz;
      if (krOn(c) && vn < -KC.wall.v0) { if (wallR(c, wx, wz, nx, nz, rnd ? -1 : k, trk) && -vn > hit) { hit = -vn; hitK = k; hnx = nx; hnz = nz; } }   // (Realistična: a knock, wallR; no push given: no blow either; leaning on it, in the run from the police, a semi-trailer and in the pit lane as before)
      else if (vn < 0) {
        const rn = wx * nz - wz * nx, vx0 = c.vx, vz0 = c.vz, w0 = c.w;
        // (the push with wallYaw of the turn, as ever. Realistična, krOn: where that would leave the car with more energy than it came with (a corner
        // its own spin drives into the barrier: the whole push into the speed, a part into the turn), the same push once more as a rigid body takes
        // it, the whole turn (wy 1): that one never adds any)
        for (let wy = CSK.wallYaw; ; wy = 1) {
          const e = CSK.wallE;
          const J = -(1 + e) * vn / (1 / c.m.mass + rn * rn / c.I * wy);
          c.vx += J * nx / c.m.mass; c.vz += J * nz / c.m.mass;
          c.w += rn * J / c.I * wy;
          // friction along wall
          const tx = -nz, tz = nx;
          const vtan = (c.vx - c.w * wz) * tx + (c.vz + c.w * wx) * tz;
          const rt = wx * tz - wz * tx;
          let Jt = -vtan / (1 / c.m.mass + rt * rt / c.I * wy);
          const mu = CSK.wallMu;
          Jt = clamp(Jt, -mu * J, mu * J);
          c.vx += Jt * tx / c.m.mass; c.vz += Jt * tz / c.m.mass;
          c.w += rt * Jt / c.I * wy;
          if (wy === 1 || !krOn(c) || c.m.mass * ((c.vx - vx0) * (c.vx + vx0) + (c.vz - vz0) * (c.vz + vz0)) + c.I * (c.w - w0) * (c.w + w0) <= 2e-6) break;
          c.vx = vx0; c.vz = vz0; c.w = w0;
        }
        if (krOn(c)) c.w = clamp(c.w, -KC.wMax, KC.wMax);   // (Realistična: at most wMax also when it leans on the barrier, as wallR, whichever car)
        if (-vn > hit) { hit = -vn; hitK = k; hnx = nx; hnz = nz; }
      }
    };
    // (Realistična, krOn: two corners in the barrier in one step are taken one after the other, the first one's push before the second is asked, so
    // the order counts; a car on the left half of the road takes its four in the mirror image's order, right before left (k ^ 1: 1, 0, 3, 2), and
    // the left barrier gives the mirror image of the right one. On the middle line by the way it turns; one corner in it alone: as before)
    const mir = c.corners.length === 4 && krOn(c) && c.q && (c.q.d || -c.w) < 0 ? 1 : 0;
    for (let n = 0, nK = c.corners.length; n < nK; n++) { const k = n ^ mir;   // (a car's four corners; a semi-trailer's points all along its sides, Car.tl)
      const rx = c.corners[k][0], rz = c.corners[k][1];
      const wx = rx * ch - rz * sh, wz = rx * sh + rz * ch; // world offset
      const px = c.x + wx, pz = c.z + wz;
      let pen = 0, nx = 0, nz = 0;
      if (trk.free) { if (!trk.wall2(px, pz, c.y || 0, _tw)) continue; pen = _tw[2]; nx = _tw[0]; nz = _tw[1]; }   // (the new map: only its tunnel's walls)
      else {
        const q = trk.def.barrier ? trk.queryRoute(px, pz, c.q.i, _q) : trk.query(px, pz, c.q.i, _q);   // (def.barrier: the road's own barrier, every side road closed)
        let br = q.br, bl = q.bl, inner = -1e9, sd = 1;
        if (trk.hill && !(q.k >= 0)) { const H = trk.hill, si = q.d > 0 ? 1 : 0, o = Math.abs(q.d) - (si ? q.br : q.bl);   // (on a hill past the barrier line: no wall, its soft limit up the slope, Track.hill)
          if (o > 0 && (H.on[si][q.a] || H.on[si][Math.min(trk.N - 1, q.a + 1)])) { hillSoft(c, trk, q, si, wx, wz, dt || 1 / 120); continue; } }
        if ((c.isPlayer || c.pitWant || c.inPit || c.pitG) && trk.def.pit) { const pz2 = trk.pitAt(q.s); if (pz2) { sd = pz2.sd; if (sd < 0) { br = q.bl; bl = q.br; } if (pz2.gap) br = Math.max(br, pz2.lout); else if (c.inPit) { inner = pz2.inner; br = pz2.lout + (c.boxD != null ? trk.bayRoom(q.s, c.boxD) : 0); } } }   // in the pit lane: between the pit wall (the kerb in front of the stands) and the lane's outer edge (by the car's own box: out to the garages, Track.bayRoom; a lane on the left: all measured to that side, sd)
        if (trk.def.pit) { const u = trk.pitLead(q.s); if (u > 0) { const e = trk.w + 0.7 + 7 * u; if (trk.def.pit[0] > 0) br = Math.max(br, e); else bl = Math.max(bl, e); } }   // (the deceleration and acceleration lanes: open to every car, their barrier taken away out to their outer edge, Track.pitJ)
        const qd = q.d * sd;
        if (qd > br) { pen = qd - br; nx = -q.nx * sd; nz = -q.nz * sd; }
        else if (qd < inner) { pen = inner - qd; nx = q.nx * sd; nz = q.nz * sd; }
        else if (qd < -bl) { pen = -bl - qd; nx = q.nx * sd; nz = q.nz * sd; }
        if (sd < 0) br = q.br;
        if (trk.unf) {   // (def.unfenced: no barrier at the sides, over the edge of a drop or off the road: Race._offRoad; only a standing fence panel holds
          // the car, a corner just across its line (a car behind the fence goes through it), unless the car hits it hard enough to break it; a brittle one (Fn.v 0) breaks at any touch)
          const Fn = trk.fence, FS = rc && rc.fence, kf = Fn && FS && pen > 0 && pen < 1.2 && !(q.k >= 0) && (q.d > 0 ? 1 : -1) === Fn.side ? Math.floor((q.s - Fn.s0) / Fn.P) : -1;
          if (!(kf >= 0 && kf < Fn.n && Fn.on[kf] && !FS.brk[kf])) pen = 0;
          else if (canFall) { const vo = -((c.vx - c.w * wz) * nx + (c.vz + c.w * wx) * nz); if (Fn.v <= 0 || vo > Fn.v || (vo > 1.5 && c.fenceT != null && rc.time - c.fenceT < 0.5)) { fenceBreak(Fn, FS, rc.time, kf, q.s, c, rx, rz, vo); pen = 0; } }   // (through it: for 0.5 s after it broke one, the car ploughs through the next ones it hits too)
          if (!(pen > 0) && trk.rock && !(q.k >= 0)) {   // the rock of a cut or a house's wall (Track.rock): the ground stops the car there, on either side (a corner up to 3 m in)
            const sg = q.d > 0 ? 1 : -1, A = trk.rock[sg > 0 ? 1 : 0], f = q.s / trk.ds, i = Math.max(0, Math.min(trk.N - 2, Math.floor(f))), a = A[i], b = A[i + 1];
            if (a > 0 && b > 0) { const e = sg * q.d - (a + (b - a) * (f - i)); if (e > 0 && e < 3) { pen = e; nx = -q.nx * sg; nz = -q.nz * sg; } }
          }
        }
        let zone = false;   // (inside a roundabout's zone: no barrier of the route's or a side road's; only its island, solid; just past the zone the circle is the wall)
        if (trk.rings.length) for (const R of trk.rings) { const rx2 = px - R.x, rz2 = pz - R.z, d2 = rx2 * rx2 + rz2 * rz2, rr = Math.max(R.zr, R.shut.length ? R.zr + 12 : 0); if (d2 > (rr + 8) * (rr + 8)) continue; const dd = Math.sqrt(d2) || 1e-6;
          if (dd < R.rs) { pen = R.rs - dd; nx = rx2 / dd; nz = rz2 / dd; zone = true; break; }   // (the solid island: a tall one's middle only, R.rs)
          let shut = false;
          for (const S of R.shut) {   // (a wall across the ring's road: the car's corner is kept on the side its car was on before this step)
            const u = rx2 * S.ux + rz2 * S.uz; if (u < S.r0 || u > S.r1) continue;
            const v = -rx2 * S.uz + rz2 * S.ux, vc = -(c.px - R.x) * S.uz + (c.pz - R.z) * S.ux, sg = vc >= 0 ? 1 : -1, p = S.h - sg * v;
            if (p > 0 && p < 2.5) { pen = p; nx = -S.uz * sg; nz = S.ux * sg; zone = true; shut = true; break; } }
          if (shut) break;
          if (dd < R.zr) { pen = 0; zone = true; break; }
          if (pen > 0 && q.k < 0 && dd - R.zr < pen) { pen = dd - R.zr; nx = -rx2 / dd; nz = -rz2 / dd; } }
        if (trk.open) {   // open road: the two ends of the road are walls 0.5 m in from the last samples
          const sl = q.s + (q.over || 0), N = trk.N;
          if (sl < 0.5 && 0.5 - sl > pen) { pen = 0.5 - sl; nx = trk.tx[0]; nz = trk.tz[0]; }
          else if (sl > trk.len - 0.5 && sl - (trk.len - 0.5) > pen) { pen = sl - (trk.len - 0.5); nx = -trk.tx[N - 1]; nz = -trk.tz[N - 1]; }
        }
        if (!zone && trk.altC.length && pen > 0 && trk.onAlt(px, pz)) { pen = 0; zone = true; }   // (on an oncoming lane: road)
        if (q.k >= 0 && !zone && !trk.def.sideClosed) { const S = trk.stubs[q.k];
          if (S.hill && (q.deep || pen > 0) && q.st < S.L - 0.5) { const H = S.hill, si = q.u > 0 ? 1 : 0, j = Math.min(S.n - 2, q.kj);   // (past its limit across on a hill beside it, out of the road's barrier lines: no wall, the soft limit up the slope, S.hill)
            const o = j < H.o[si] && !(H.on[si][j] || H.on[si][j + 1]) && !(trk.hill && roadHill(trk, q) >= 0);   // (before a hill begun at its full limit, by the mouth with no hill of the road's there: its limit as far out back to the mouth, never a wall to meet coming down it)
            if ((H.on[si][j] || H.on[si][j + 1] || o) && Math.abs(q.u) > trk.stubHw(S, q.st, q.u) + S.lim) { const r = softRoom(c, stubHillLine(S, q, si, _hlA), wx, wz);
              // (past it, and past the road's barrier line on the road's hill with more room there: between the two, the ground both's; the road's
              // soft limit, below, not this one's put back (a corner come along the road's hill into the side road's))
              if (!(r < 0 && pen > 0 && !q.deep && trk.hill && roadHill(trk, q) >= 0 && softRoom(c, hillLine(trk, q, q.d > 0 ? 1 : 0, _hlB), wx, wz) > r) && softStop(c, _hlA, wx, wz, dt || 1 / 120, HILL_OUT)) continue; } }
          const ps = trk.stubPen(q, 0, _wn);
          if (ps > 0 && pen > 0 && !q.deep && trk.hill) { const si = q.d > 0 ? 1 : 0;   // (out of it past the road's barrier line on the road's hill, between the two: the road's soft limit, hillSoft)
            if (roadHill(trk, q) >= 0 && hillSoft(c, trk, q, si, wx, wz, dt || 1 / 120, HILL_OUT)) continue; }
          if (ps <= 0) pen = 0; else if (q.deep || ps < pen) { pen = ps; nx = _wn[0]; nz = _wn[1]; } }   // a side road: inside it no barrier; out of it its own limit (Track.stubPen)
        if (pen <= 0) continue;
        if (canFall && trk.dropAt && !trk.unf && !(q.k >= 0) && trk.dropAt[q.d > 0 ? 1 : 0][q.i] && (q.d > 0 ? q.d > br : q.d < -q.bl)) {   // the edge of a drop: out over it at more than 2.5 m/s, the car goes over (slower, the shoulder's edge holds it)
          const vo = -((c.vx - c.w * wz) * nx + (c.vz + c.w * wx) * nz);
          if (vo > 2.5) { overEdge(c, nx, nz, vo); return; }
        }
      }
      touch(wx, wz, pen, nx, nz, k);
    }
    // a tall island's middle (def.rings isl 'tall': R.mid across, the stone in its ring of tyres, narrower than a car is long): the car's body as its circles along it
    // (as carCollide's), not only its corners, so that it cannot slide over it sideways
    if (trk._tall && c.circles) for (const R of trk._tall) {   // (c.circles: a car; a bare probe (the tests' points) meets the middle at its corners above, R.rs)
      const dx0 = c.x - R.x, dz0 = c.z - R.z, reach = R.mid + c.rad + Math.max(Math.abs(c.circles[0]), Math.abs(c.circles[c.circles.length - 1])); if (dx0 * dx0 + dz0 * dz0 > reach * reach) continue;
      for (let i = 0; i < c.circles.length; i++) {
        const ox = ch * c.circles[i], oz = sh * c.circles[i], ex = c.x + ox - R.x, ez = c.z + oz - R.z, d = Math.hypot(ex, ez) || 1e-6, pen = R.mid + c.rad - d; if (pen <= 0) continue;
        const nx = ex / d, nz = ez / d, wx = ox - nx * c.rad, wz = oz - nz * c.rad, lx = wx * ch + wz * sh, lz = -wx * sh + wz * ch;   // (the contact: the circle's rim towards the middle; lx, lz in the car's frame: its nearest corner)
        touch(wx, wz, pen, nx, nz, (lx >= 0 ? 0 : 2) + (lz >= 0 ? 1 : 0), 1);
      }
    }
    if (hit > 0) { c.hitWall = Math.max(c.hitWall, hit); c.fxWall = Math.max(c.fxWall || 0, hit); }
    if (hit > 2.5) {   // 36 km/h into the wall ≈ 21 % (times model.knockK: the Kolibri's 6 %); which face hit follows from the wall direction seen from the car
      const fx = -(hnx * ch + hnz * sh), fz = -(-hnx * sh + hnz * ch), cx = c.corners[hitK][0], cz = c.corners[hitK][1];
      const side = Math.abs(fz) > Math.abs(fx) * 0.9;
      knock(c, (hit - 2.5) * 0.028, side ? cx * 0.45 : Math.sign(fx || cx) * Math.abs(cx) * 0.95, side ? Math.sign(fz) * Math.abs(cz) * 0.95 : cz * 0.6);
      puncture(c, cx, cz, hit);
      if (XR.roll && side && hit > 10) xRollStart(c, -Math.sign(fz), hit);   // (Razbijanje · nov način: slammed sideways into a wall: it rolls over)
    }
    return hit;
  }
  // a puncture (failures, Car.flt): a hard knock (a wall or a car, 40 km/h and more across) may cut the tyre on the corner that took it,
  // the likelier the harder (up to one in four); one at a time (a second waits for the pits). lx, lz: the knock in the car's frame
  function puncture(c, lx, lz, hit) {
    const F = c.flt; if (!F || c.pitG || F.pw >= 0 || hit < 11 || rand() > Math.min(0.25, (hit - 11) / 20)) return;
    F.pw = (lx >= 0 ? 0 : 2) + (lz >= 0 ? 1 : 0); F.pk = 0; F.ev = 'puncture';   // (the wheel: 0 front left, 1 front right, 2 rear left, 3 rear right)
  }

  // KTCH: set by a knock when the bodies of its two cars overlap (kCollide: their boxes; the old knock below: their circles). Race._step
  // reads it for each pair of a very big field: two cars that touch are worked out at the full rate for LOD.tc steps (LOD, Race._lodPlan)
  let KTCH = 0;
  // the old knock (Trki med avti: Stara; and in the pit lane): the cars as three circles each, the classic's bounce CSK.carE and its turn as an
  // attitude kick (CSK.tapT), the new physics' NVK.carE, carMu, carYaw; as it was before the versions
  // the source of a car's strongest knock against a car since the renderer last took its sparks (fxCar): that car's paint, fxKOf(c) (null: no
  // paint of its own, the traffic, a trailer, a rider, a log: the renderer then asks the contact point as before). Called before fxCar is
  // raised, with what it is raised to: the stronger contact holds, of two the same the first. Bookkeeping for the marks only (render.js,
  // xSrcCar): nothing here reads it. An entry is tied to the strength it was set at: once fxCar is anything else (cleared without a take,
  // set by hand, put back by a replay) fxKOf says undefined, nothing known, never an older knock's paint; null is only ever a knock without paint
  // (kept beside the car, not on it, as _aiS: the recorded state of a race, every plain field of every car, stays as it was)
  const _fxK = new WeakMap();
  function fxSrc(c, o, fx) { if (fx > (c.fxCar || 0)) _fxK.set(c, { k: o && o.color != null ? o.color : null, fx }); }   // (k null: the strongest was a thing without paint, or a car without a colour; fx: what fxCar is raised to, the entry holds only while fxCar is that; no entry: nothing known)
  function fxKOf(c, take) { const e = _fxK.get(c), k = e && e.fx === c.fxCar ? e.k : undefined; if (take) _fxK.delete(c); return k; }   // (take: the renderer, with the sparks; undefined: nothing known: no entry, a contact set by hand, or fxCar cleared or raised since without fxSrc, a stale entry never names a car)
  function fxKFrom(c, o) { const e = _fxK.get(o); if (e && e.fx === o.fxCar) _fxK.set(c, e); else _fxK.delete(c); }   // (a trailer's knock, taken by its tractor: called with c.fxCar set to the trailer's, right before the trailer's is cleared, its entry with it)
  function carCollide(a, b) {
    if (KC && !a.inPit && !b.inPit) return kCollide(a, b, KC);   // (Trki med avti: the version's knock; the pit lane as it was: the crews' work and the way in)
    const dx0 = b.x - a.x, dz0 = b.z - a.z, R = a.circles[a.circles.length - 1] + a.rad + b.circles[b.circles.length - 1] + b.rad + 0.1;   // (the two cars' reach)
    if (dx0 * dx0 + dz0 * dz0 > R * R) return 0;
    const Ia = a.I, Ib = b.I;
    const cha = Math.cos(a.h), sha = Math.sin(a.h), chb = Math.cos(b.h), shb = Math.sin(b.h);
    let best = 0, bnx = 0, bnz = 0, bpx = 0, bpz = 0;
    for (let i = 0; i < a.circles.length; i++) {
      const ax = a.x + cha * a.circles[i], az = a.z + sha * a.circles[i];
      for (let j = 0; j < b.circles.length; j++) {
        const bx = b.x + chb * b.circles[j], bz = b.z + shb * b.circles[j];
        const dx = ax - bx, dz = az - bz; const d2 = dx * dx + dz * dz;
        const r = a.rad + b.rad;
        if (d2 < r * r) {
          const d = Math.sqrt(d2) || 0.001; const pen = r - d;
          if (pen > best) { best = pen; bnx = dx / d; bnz = dz / d; bpx = (ax + bx) * 0.5; bpz = (az + bz) * 0.5; }
        }
      }
    }
    // the corners the three circles leave out (a nose into a tail beside it): the cars' boxes are only pushed apart (obbHit, the normal from b to a),
    // so that no body is drawn in another; no impulse, no knock, no damage: those stay as the circles give them
    if (best <= 0) { if (a.inPit || b.inPit) return 0; const o = obbHit(a.x, a.z, a.h, a.m.len, a.m.wid, b.x, b.z, b.h, b.m.len, b.m.wid); if (!o) return 0;   // (not in the pit lane: the crews' work and the way in stay as they were)
      const ia = 1 / a.m.mass, ib = 1 / b.m.mass, tot = ia + ib, nx = o.nx * o.pen, nz = o.nz * o.pen;
      if (b.net) { a.x += nx; a.z += nz; } else if (!a.net) { a.x += nx * ia / tot; a.z += nz * ia / tot; }
      if (a.net) { b.x -= nx; b.z -= nz; } else if (!b.net) { b.x -= nx * ib / tot; b.z -= nz * ib / tot; }
      return 0; }
    KTCH = 1;   // (the circles overlap: a very big field's LOD, as in kCollide)
    const ma = a.m.mass, mb = b.m.mass, ia = 1 / ma, ib = 1 / mb;
    // separate. A friend's car in an online race (net) is not moved here (its own phone moves it): the local car takes the
    // whole separation and, below, only its own share of the impulse (the friend's phone gives the friend's car its share)
    const tot = ia + ib;
    if (b.net) { a.x += bnx * best; a.z += bnz * best; } else if (!a.net) { a.x += bnx * best * ia / tot; a.z += bnz * best * ia / tot; }
    if (a.net) { b.x -= bnx * best; b.z -= bnz * best; } else if (!b.net) { b.x -= bnx * best * ib / tot; b.z -= bnz * best * ib / tot; }
    // impulse (normal points from b to a)
    const rax = bpx - a.x, raz = bpz - a.z, rbx = bpx - b.x, rbz = bpz - b.z;
    const vax = a.vx - a.w * raz, vaz = a.vz + a.w * rax;
    const vbx = b.vx - b.w * rbz, vbz = b.vz + b.w * rbx;
    const vrel = (vax - vbx) * bnx + (vaz - vbz) * bnz;
    if (vrel >= 0) return 0;
    const rna = rax * bnz - raz * bnx, rnb = rbx * bnz - rbz * bnx;
    const nv = a.phys === 'nova' || b.phys === 'nova';   // (nova: the cars bounce apart, the knock and the rub between the bodies turn them; its tyres catch it)
    const e = nv ? NVK.carE : CSK.carE, cy = NVK.carYaw;
    // angular terms damped to keep contact spins moderate; the push goes to the travel, the turn to the tap below (not the yaw rate)
    const aK = nv ? cy : XR.bump ? 1 : 0.6, J = -(1 + e) * vrel / (ia + ib + rna * rna / Ia * aK + rnb * rnb / Ib * aK);   // (xBump, nova: the turn undamped)
    if (!a.net) { a.vx += J * bnx * ia; a.vz += J * bnz * ia; }
    if (!b.net) { b.vx -= J * bnx * ib; b.vz -= J * bnz * ib; }
    if (nv) {
      if (!a.net) a.w += rna * J / Ia * cy; if (!b.net) b.w -= rnb * J / Ib * cy;
      const tx = -bnz, tz = bnx, vtr = (vax - vbx) * tx + (vaz - vbz) * tz, rta = rax * tz - raz * tx, rtb = rbx * tz - rbz * tx, mu = NVK.carMu;   // (the rub along the contact)
      const Jt = clamp(-vtr / (ia + ib + rta * rta / Ia + rtb * rtb / Ib), -mu * J, mu * J);
      if (!a.net) { a.vx += Jt * tx * ia; a.vz += Jt * tz * ia; a.w += rta * Jt / Ia * cy; }
      if (!b.net) { b.vx -= Jt * tx * ib; b.vz -= Jt * tz * ib; b.w -= rtb * Jt / Ib * cy; }
    } else {
      const tm = CSK.tapMax;
      if (!a.air && !a.net) a.csKc = clamp(a.csKc + rna * J / Ia * CSK.tapT, -tm, tm); if (!b.air && !b.net) b.csKc = clamp(b.csKc - rnb * J / Ib * CSK.tapT, -tm, tm); }   // cs: a tap swings the tail, the car catches itself
    return carKnockFx(a, b, -vrel, J, rna, rnb, Ia, Ib, nv, bpx, bpz, true);
  }

  // RB_SLOP, RB_PUSH, RB_DEEP: the overlap of two boxes taken away softly over a few steps (no pop: RB_SLOP left, RB_PUSH of the rest a step,
  // all past RB_DEEP at once). RB_TAPT: a real car's yaw settles in its turning mass x speed / its tyres' grip x reach (0.15 s at 100 km/h,
  // longer the faster): a knock's change of yaw rate swings its nose about that many seconds' worth (RB_TAP0 at least, standing: its tyres
  // slide; RB_TAP1 at most); the old knock's tapT is 1.5 s
  const RB_SLOP = 0.02, RB_PUSH = 0.4, RB_DEEP = 0.2, RB_TAPT = 0.0055, RB_TAP0 = 0.06, RB_TAP1 = 0.3;
  // KG_V0, KG_V1: a knock takes a car's grip (kTake) from KG_V0 m/s on, fully from KG_V1 (in a hairpin's crowd, slower, the tyres catch it: only the swing)
  const KG_V0 = 4, KG_V1 = 10;
  // SL_T: a push sideways dies away in the car's mass x speed / its tyres' cornering grip (0.17 s at 100 km/h), the grip at most (stepCS; x KC.slT)
  const SL_T = 0.006;
  // RB_FOL: with the boxes (the versions' knock, KC) a rival keeps at least that much between its bumper and the car's ahead (the old 3 m from middle
  // to middle let the round ends nest; before a braking zone the slipstream's rule adds 0.12 s of its speed), in the wake of the car ahead too
  // (closer there, 0.1 m, the field passed less with the slipstream, not more: Styria circuit, seeds 1-8, 91 passes against 96, and the car
  // behind ran into the one ahead under braking). Not in the run from the police (its knocks are crashCollide's) nor in the pit lane (the old
  // knock there): the old rules, as before
  const RB_FOL = 0.4;
  /* Trki med avti (KC: a version of KV): a knock between two cars as racing games have it. The two cars as boxes with round corners (rboxHit): a
     flat bumper or flank pushes square on, through the middle of the faces that touch; the overlap taken away softly (RB_*: no pop). The push J at
     the contact with the cars' real weights (their fuel too; the player's x pm) and turning masses: the bounce by the closing speed (none for a car
     leaning on another), the rub along the contact (Coulomb: at most mu of J; a car leaning on another muL of it). Each car takes its share as its
     tyres do (kTake; Realistična: of the turn more where the two would else leave the knock with more energy than they came with, kTurnR). A
     friend's car online is not moved here (its own phone moves it): the local car takes the whole separation and only its own share of the push.
     Damage, sparks (the knock, or two flanks grinding past each other), the scrape marks: carKnockFx */
  function kCollide(a, b, K) {
    const dx0 = b.x - a.x, dz0 = b.z - a.z, R = (Math.hypot(a.m.len, a.m.wid) + Math.hypot(b.m.len, b.m.wid)) * 0.5 + 0.05;   // (the two boxes' reach)
    if (dx0 * dx0 + dz0 * dz0 > R * R) return 0;
    const fa = a.isPlayer && !b.isPlayer ? K.pm : 1, fb = b.isPlayer && !a.isPlayer ? K.pm : 1;
    const ma = (a.m.mass + (a.fuelKg || 0)) * fa, mb = (b.m.mass + (b.fuelKg || 0)) * fb, Ia = a.I * ma / a.m.mass, Ib = b.I * mb / b.m.mass, ia = 1 / ma, ib = 1 / mb, tot = ia + ib;
    if (!obbHit(a.x, a.z, a.h, a.m.len, a.m.wid, b.x, b.z, b.h, b.m.len, b.m.wid)) return 0;   KTCH = 1;   // (the whole boxes apart: so are the round ones, which lie inside them; a rival in a train 0.4 m behind is right at the reach above, the corners' search below each step for nothing)
    const o = rboxHit(a, b);
    if (!o) {   // (the round corners apart, the cars' bodies, as drawn, still into each other at a corner: only pushed apart, softly; no knock)
      const q = obbHit(a.x, a.z, a.h, a.m.len, a.m.wid, b.x, b.z, b.h, b.m.len, b.m.wid), c = q ? (q.pen - RB_SLOP) * RB_PUSH : 0; if (c <= 0) return 0;
      if (b.net) { a.x += q.nx * c; a.z += q.nz * c; } else if (!a.net) { a.x += q.nx * c * ia / tot; a.z += q.nz * c * ia / tot; }
      if (a.net) { b.x -= q.nx * c; b.z -= q.nz * c; } else if (!b.net) { b.x -= q.nx * c * ib / tot; b.z -= q.nz * c * ib / tot; }
      return 0; }
    const nx = o.nx, nz = o.nz, px = o.px, pz = o.pz, pen = o.pen, q = obbHit(a.x, a.z, a.h, a.m.len, a.m.wid, b.x, b.z, b.h, b.m.len, b.m.wid);
    const corr = Math.max(0, pen - RB_SLOP) * RB_PUSH + Math.max(0, pen - RB_DEEP) + (q ? Math.max(0, q.pen - pen - RB_SLOP) * RB_PUSH : 0);   // (and the bodies, as drawn, into each other further at a corner than the round corners say: that too, softly)
    if (b.net) { a.x += nx * corr; a.z += nz * corr; } else if (!a.net) { a.x += nx * corr * ia / tot; a.z += nz * corr * ia / tot; }
    if (a.net) { b.x -= nx * corr; b.z -= nz * corr; } else if (!b.net) { b.x -= nx * corr * ib / tot; b.z -= nz * corr * ib / tot; }
    const rax = px - a.x, raz = pz - a.z, rbx = px - b.x, rbz = pz - b.z;
    const vrx = (a.vx - a.w * raz) - (b.vx - b.w * rbz), vrz = (a.vz + a.w * rax) - (b.vz + b.w * rbx), vn = -(vrx * nx + vrz * nz);   // (vn: how fast they close)
    if (vn <= 0) return 0;
    const kx = K.x1 != null && !(krOn(a) && krOn(b)), e1 = kx ? K.x1 : K.e1, eV = kx ? K.xV : K.eV;   // (Realistična, one of the two outside its rule: the pair's bounce is Simulacija's, as the share of the one outside is)
    const e = vn < K.eT ? 0 : (e1 + (K.e0 - e1) * Math.exp(-(vn - K.eT) / eV)) * sstep(K.eT, K.eT + 0.5, vn);
    const rna = rax * nz - raz * nx, rnb = rbx * nz - rbz * nx, J = (1 + e) * vn / (tot + rna * rna / Ia + rnb * rnb / Ib);
    const tx = -nz, tz = nx, vt = vrx * tx + vrz * tz, rta = rax * tz - raz * tx, rtb = rbx * tz - rbz * tx, mu = K.mu * (K.muL + (1 - K.muL) * sstep(K.muV, K.muV + 1, vn));
    const Jt = clamp(-vt / (tot + rta * rta / Ia + rtb * rtb / Ib), -mu * J, mu * J), Px = J * nx + Jt * tx, Pz = J * nz + Jt * tz;
    let ka, kb;
    if (KR && !a.net && !b.net) {   // (Realistična: the two cars never leave the knock with more energy than they came with, kTurnR)
      const dax = Px / ma, daz = Pz / ma, dbx = -Px / mb, dbz = -Pz / mb, dwa = (rax * Pz - raz * Px) / Ia * K.yaw * (a.isPlayer ? K.yawP : 1), dwb = (rbz * Px - rbx * Pz) / Ib * K.yaw * (b.isPlayer ? K.yawP : 1);
      const ta = kTurnR(a, dax, daz, dwa, K, b), tb = kTurnR(b, dbx, dbz, dwb, K, a);
      const dE = ma * (dax * (a.vx + 0.5 * dax) + daz * (a.vz + 0.5 * daz)) + mb * (dbx * (b.vx + 0.5 * dbx) + dbz * (b.vz + 0.5 * dbz)) + Ia * ta * (a.w + 0.5 * ta) + Ib * tb * (b.w + 0.5 * tb);
      if (dE > 1e-6) {   // (NaN, a car outside the rule: not this either)
        const wa = a.w + ta, ra = dwa - ta, xa = wa * ra < 0 ? (Math.abs(ra) <= Math.abs(wa) ? ra : -wa) : 0, wb = b.w + tb, rb = dwb - tb, xb = wb * rb < 0 ? (Math.abs(rb) <= Math.abs(wb) ? rb : -wb) : 0;
        const A = 0.5 * (Ia * xa * xa + Ib * xb * xb), B = Ia * wa * xa + Ib * wb * xb, D = B * B - 4 * A * dE, l = A > 0 && D >= 0 ? Math.min(1, 2 * dE / (-B + Math.sqrt(D))) : 1;
        if (xa) ka = (ta + l * xa) / dwa; if (xb) kb = (tb + l * xb) / dwb;
      }
    }
    if (!a.net) kTake(a, Px, Pz, rax, raz, ma, Ia, K, b, ka);
    if (!b.net) kTake(b, -Px, -Pz, rbx, rbz, mb, Ib, K, a, kb);
    const imp = carKnockFx(a, b, vn, J, rna, rnb, Ia, Ib, false, px, pz), fx = Math.max(vn, Math.abs(vt) * 0.5 * sstep(20, 200, J));   // (two flanks grinding past each other throw sparks too, pressed hard enough)
    fxSrc(a, b, fx); fxSrc(b, a, fx); a.fxCar = Math.max(a.fxCar || 0, fx); b.fxCar = Math.max(b.fxCar || 0, fx);
    return imp;
  }
  // a car's share of a knock (kCollide): the push P at r from its middle, its weight m and turning mass I. The new physics: its speed and yaw rate
  // as they come, its tyres do the rest. The classic car (a drift law, not free tyres): the push along its heading goes to its speed at once; across
  // it, a slide its tyres scrub off (cSx, cSz: stepCS, in KC.slT x SL_T x speed s, by the grip the corner leaves), not turned into its way (the drift
  // law would take it for a slide of its own and drive off sideways); the turn, a swing of its nose it catches itself (the attitude kick csKc: the
  // yaw rate change for as long as a real car's tyres take to stop it, RB_TAPT x speed; a push that goes on, step after step, holds the nose that
  // much off and does not wind it further). Past what its rear tyres hold (its tail pushed across past aH of its speed, more than its nose) its
  // grip goes for a moment (xgl, back in glT s: the travel no longer follows the nose, it spins on with the yaw rate the knock gave it and slides):
  // a hard tap on a rear quarter spins it. The player's turn and grip by yawP and glP, the others' grip by glA (o the other car: a rival's, glR of it).
  // kMin (Realistična, kCollide's guard, kTurnR): at least that share of the turn into the yaw rate
  function kTake(c, Px, Pz, rx, rz, m, I, K, o, kMin) {
    const pl = !!c.isPlayer, dvx = Px / m, dvz = Pz / m, dw = (rx * Pz - rz * Px) / I * K.yaw * (pl ? K.yawP : 1);
    if (c.phys === 'nova') { c.vx += dvx; c.vz += dvz; c.w += dw; return; }
    if (c.air || c.rl) { c.vx += dvx; c.vz += dvz; if (kMin > 0) c.w += dw * Math.min(1, kMin); return; }   // (no tyres on the road; kMin: Realistična, of the turn that slows its spin, kCollide)
    if (krOn(c)) return kTakeR(c, dvx, dvz, dw, K, o, kMin);   // (Realistična, krOn: the turn anywhere on the car, kTakeR; not in the run from the police nor a semi-trailer's tractor, tlHold; the pit lane does not come here, carCollide)
    const ch = Math.cos(c.h), sh = Math.sin(c.h), lt = dvz * ch - dvx * sh;
    c.vx += dvx; c.vz += dvz; c.cSx = (c.cSx || 0) - sh * lt; c.cSz = (c.cSz || 0) + ch * lt;   // (the push across kept apart: stepCS takes it out of the speed for the drift law and scrubs it)
    { const sm = Math.hypot(c.cSx, c.cSz); c.cSr = sm > 1e-9 ? (c.vx * c.cSx + c.vz * c.cSz) / sm : null; }   // (the speed that way now: what a wall takes of it before the next step comes off the push, stepCS)
    const V = Math.hypot(c.vx, c.vz), sw = dw * clamp(RB_TAPT * V, RB_TAP0, RB_TAP1), tm = CSK.tapMax;
    c.csKc = clamp(sw * c.csKc > 0 ? (Math.abs(sw) > Math.abs(c.csKc) ? sw : c.csKc) : c.csKc + sw, -tm, tm);
    const Vs = Math.max(V, 12), ar = Math.abs(lt - c.m.b * dw) / Vs, af = Math.abs(lt + c.m.a * dw) / Vs;   // (the slip each axle takes from the knock; slower than 12 m/s as at 12: a bump in a hairpin, the tyres catch it at once)
    const g = c.sc ? 0 : Math.min(1, clamp((ar - Math.max(K.aH, af)) / K.aS, 0, 1) * (pl ? K.glP : K.glA * (o && !o.isPlayer && !o.net ? K.glR : 1)) * sstep(KG_V0, KG_V1, V));   // (the tail pushed across more than the nose, past aH: it breaks away; slow, the tyres catch it; the safety car never: no marshals, no reverse for it, the race would wait behind it)
    if (g > 0.02) { const g0 = c.xgl || 0; c.xgl = Math.max(g0, g); c.xglT = K.glT; if (g > g0 + 0.1) c.w += dw * Math.min(1, (g - g0) * K.wI); }   // (the yaw rate the knock gave it, as much as its tyres let go; a car already sliding is not spun on by every touch of its corners)
  }
  // Realistična (KC.id 'real', KV.real; docs/trki-realizem.md, »Zasnova prototipa Realistična«). kGripR: the grip a push (dv across, lt; the turn,
  // dw; the speed V0 before it, V1 after) takes from a classic car on its tyres: each axle's slip with the mean lever L (a knock anywhere on the car
  // turns it about the same middle), the tail past its tyres (gR, as kTake), both axles past aH2 (gB: thrown across whole) or the nose past aHf
  // and more than the tail (gF); the gate by the faster of the speeds and the axles' own push (Vr: a car standing, hit hard, slides too).
  // Into _kg: [the grip it takes, the harder pushed axle's slip]
  const _kg = [0, 0];
  function kGripR(c, lt, dw, V0, V1, K, share) {
    const Vs = Math.max(V1, 12), L = (c.m.a + c.m.b) * 0.5, ar = Math.abs(lt - L * dw) / Vs, af = Math.abs(lt + L * dw) / Vs, Vr = Math.max(V0, V1, Math.max(ar, af) * Vs);
    const gR = clamp((ar - Math.max(K.aH, af)) / K.aS, 0, 1), gB = clamp((Math.min(ar, af) - K.aH2) / K.aS2, 0, 1), gF = clamp((af - Math.max(K.aHf, ar)) / K.aSf, 0, 1);
    _kg[0] = c.sc ? 0 : Math.min(1, Math.max(gR, gB, gF) * share * sstep(KG_V0, KG_V1, Vr)); _kg[1] = Math.max(ar, af); return _kg;   // (the safety car never, as kTake)
  }
  // kTakeR: kTake for Realistična, a classic car's share of a knock anywhere on it (kTake's dv and dw): the speed and the push across as kTake
  // (cSx, cSz); the grip by kGripR, taken only when no less than what is gone already, back in glT x (1 to 2 by the slip: a harder knock
  // longer); the turn into the yaw rate by as much as the tyres have let go (kw, at every knock, not only a new loss; at most wMax), the rest
  // a swing of the nose as kTake (csKc)
  // kMin (kCollide's guard, kTurnR): at least that share of the turn into the yaw rate, the grip as it is
  function kTakeR(c, dvx, dvz, dw, K, o, kMin) {
    const pl = !!c.isPlayer, ch = Math.cos(c.h), sh = Math.sin(c.h), lt = dvz * ch - dvx * sh, V0 = Math.hypot(c.vx, c.vz);
    c.vx += dvx; c.vz += dvz; c.cSx = (c.cSx || 0) - sh * lt; c.cSz = (c.cSz || 0) + ch * lt;
    { const sm = Math.hypot(c.cSx, c.cSz); c.cSr = sm > 1e-9 ? (c.vx * c.cSx + c.vz * c.cSz) / sm : null; }
    const V1 = Math.hypot(c.vx, c.vz), tm = CSK.tapMax;
    const G2 = kGripR(c, lt, dw, V0, V1, K, pl ? K.glP : K.glA * (o && !o.isPlayer && !o.net ? K.glR : 1)), g = G2[0];
    const g0 = c.xgl || 0, gN = Math.max(g0, g), kw0 = gN > 0.02 ? Math.min(1, gN * K.wI) : 0, kw = kMin > kw0 ? Math.min(1, kMin) : kw0;
    if (g > 0.02 && g >= g0) { c.xgl = g; c.xglT = K.glT * (1 + K.glX * clamp((G2[1] - 0.3) / 0.6, 0, 1)); }
    if (kw > 0) c.w = clamp(c.w + dw * kw, -K.wMax, K.wMax);
    const sw = dw * (1 - kw) * clamp(RB_TAPT * V1, RB_TAP0, RB_TAP1);
    c.csKc = clamp(sw * c.csKc > 0 ? (Math.abs(sw) > Math.abs(c.csKc) ? sw : c.csKc) : c.csKc + sw, -tm, tm);
  }
  // kTurnR: the turn a car would take of a knock's dw by kTake as it stands (kTakeR's own share kw, the same numbers; the new physics the whole; a
  // car with no wheel on the road none; NaN for a car outside the rule, krOn: kTake's rule of Simulacija). kCollide's guard with it: the push J is
  // a free rigid body's, and a car that takes its speed whole and only a share of the turn can leave the knock with more energy than it came
  // with, when the turn it leaves out would have slowed its own spin (found by the independent check, 12. 11. 2026: up to 17,7 kJ a knock). Where
  // the two cars' energy would grow so, the cars whose spin the knock slows take more of that turn (at most the whole or until the spin stops),
  // both by the same part l of it, only as much as brings the growth to nothing (all of it where that is not enough: the two then leave with no
  // more than two rigid bodies would). Every other knock as before, to the last digit
  function kTurnR(c, dvx, dvz, dw, K, o) {
    if (c.phys === 'nova') return dw;
    if (c.air || c.rl) return 0;
    if (!krOn(c)) return NaN;
    const ch = Math.cos(c.h), sh = Math.sin(c.h), lt = dvz * ch - dvx * sh;
    const g = kGripR(c, lt, dw, Math.hypot(c.vx, c.vz), Math.hypot(c.vx + dvx, c.vz + dvz), K, c.isPlayer ? K.glP : K.glA * (o && !o.isPlayer && !o.net ? K.glR : 1))[0];
    const gN = Math.max(c.xgl || 0, g), kw = gN > 0.02 ? Math.min(1, gN * K.wI) : 0;
    return kw > 0 ? clamp(c.w + dw * kw, -K.wMax, K.wMax) - c.w : 0;
  }
  // kSlideR: stepCS's scrub of the push across (aS, the grip the corner leaves) for Realistična: a push of sm m/s past s0 (sl0, or slA of the
  // speed spd), or a car without its grip (gl, xgl), slides on the road's sliding friction (CRASH.slide g) instead; a small push as before
  function kSlideR(aS, sm, spd, gl) { const s0 = Math.max(KC.sl0, KC.slA * spd); return aS + (Math.min(aS, G * CRASH.slide) - aS) * Math.max(sstep(s0, 2 * s0, sm), gl); }
  // two cars as boxes with round corners (radius RB_R, at most 0.45 of the half width): null apart, else _rb = the overlap (pen), the normal from b
  // to a (nx, nz) and the contact (px, pz): the middle of the stretch of their faces that touch (the closest pairs within RB_EPS, weighted). The
  // normal from the closest pairs only (a face's own, or corner to corner past the end of a face: it turns smoothly from one to the other): the
  // pairs a little further off would tilt it (a corner counted against both its sides and from both cars), a square knock from behind with the
  // cars a car's width apart pushing them sideways
  const RB_R = 0.3, RB_EPS = 0.05, _rb = { pen: 0, nx: 0, nz: 0, px: 0, pz: 0 }, _rbA = new Float64Array(8), _rbB = new Float64Array(8);
  function rbCore(c, P) {   // the box less its corners' radius all round: its four corners in turn (front left, front right, rear right, rear left)
    const r = Math.min(RB_R, c.m.wid * 0.45), ch = Math.cos(c.h), sh = Math.sin(c.h), e = c.m.len * 0.5 - r, w = c.m.wid * 0.5 - r;
    P[0] = c.x + ch * e - sh * w; P[1] = c.z + sh * e + ch * w; P[2] = c.x + ch * e + sh * w; P[3] = c.z + sh * e - ch * w;
    P[4] = c.x - ch * e + sh * w; P[5] = c.z - sh * e - ch * w; P[6] = c.x - ch * e - sh * w; P[7] = c.z - sh * e + ch * w;
    return r;
  }
  function rboxHit(a, b) {
    const ra = rbCore(a, _rbA), rb = rbCore(b, _rbB), R = ra + rb;
    const o = obbHit(a.x, a.z, a.h, a.m.len - 2 * ra, a.m.wid - 2 * ra, b.x, b.z, b.h, b.m.len - 2 * rb, b.m.wid - 2 * rb);
    if (o) { _rb.pen = o.pen + R; _rb.nx = o.nx; _rb.nz = o.nz; _rb.px = o.px; _rb.pz = o.pz; return _rb; }   // (the cores overlap: a deep knock, the least way out)
    let d2 = Infinity;
    for (let s = 0; s < 2; s++) { const P = s ? _rbB : _rbA, Q = s ? _rbA : _rbB;   // (each core's corners against the other's sides: the least distance)
      for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) { const k = (j + 2) & 7, x0 = Q[j], z0 = Q[j + 1], ex = Q[k] - x0, ez = Q[k + 1] - z0;
        const t = clamp(((P[i] - x0) * ex + (P[i + 1] - z0) * ez) / (ex * ex + ez * ez), 0, 1), dx = P[i] - x0 - ex * t, dz = P[i + 1] - z0 - ez * t, q = dx * dx + dz * dz;
        if (q < d2) d2 = q; } }
    if (d2 >= R * R) return null;
    const d = Math.sqrt(d2);
    let W = 0, sx = 0, sz = 0, snx = 0, snz = 0;
    for (let s = 0; s < 2; s++) { const P = s ? _rbB : _rbA, Q = s ? _rbA : _rbB, sg = s ? -1 : 1;   // (the pairs that touch, their middles and their normals)
      for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) { const k = (j + 2) & 7, x0 = Q[j], z0 = Q[j + 1], ex = Q[k] - x0, ez = Q[k + 1] - z0, L2 = ex * ex + ez * ez;
        const t = clamp(((P[i] - x0) * ex + (P[i + 1] - z0) * ez) / L2, 0, 1), qx = x0 + ex * t, qz = z0 + ez * t, dx = P[i] - qx, dz = P[i + 1] - qz, di = Math.sqrt(dx * dx + dz * dz);
        if (di >= d + RB_EPS) continue;
        const w = 1 - (di - d) / RB_EPS, L = di > 1e-6 ? di : Math.sqrt(L2), ux = di > 1e-6 ? dx : -ez, uz = di > 1e-6 ? dz : ex;   // (touching: the side's own way out)
        sx += w * (P[i] + qx) * 0.5; sz += w * (P[i + 1] + qz) * 0.5; W += w; if (di - d < 1e-4) { snx += w * sg * ux / L; snz += w * sg * uz / L; } } }
    const nl = Math.hypot(snx, snz) || 1;
    _rb.pen = R - d; _rb.nx = snx / nl; _rb.nz = snz / nl; _rb.px = sx / W; _rb.pz = sz / W;
    return _rb;
  }
  // Zabava · Tekmeci si zapomnijo (js/zabava/spomin.js): a knock the player caused (the player's nose into the AI car's tail or side) makes
  // that driver angry with the player for the rest of the race (chr.zbMad up to 1; zbR, its respect for clean racing, back to 0); only for
  // a car the game switched it on for (chr.zbG), never in a race without the game (the tests' races stay as they were)
  function grudgeHit(a, b, imp, bpx, bpz) {
    const P = a.isPlayer ? a : b.isPlayer ? b : null, o = P === a ? b : a; if (!P || !o.chr || !o.chr.zbG || !(imp >= 1.5)) return;
    const lx = (bpx - o.x) * Math.cos(o.h) + (bpz - o.z) * Math.sin(o.h), px = (bpx - P.x) * Math.cos(P.h) + (bpz - P.z) * Math.sin(P.h);   // (the contact along each car)
    if (!(px > P.m.len * 0.15) || !(lx < o.m.len * 0.35)) return;   // (the player's nose into its tail or its side; side by side, or its nose into the player: not the player's doing)
    o.chr.zbMad = Math.min(1, (o.chr.zbMad || 0) + clamp(imp / 10, 0.3, 0.7)); o.chr.zbR = 0; o.chr.zbN = (o.chr.zbN || 0) + 1;
  }
  // a knock's consequences (carCollide, kCollide): imp the closing speed, J the push, rna / rnb its levers on a and b, Ia / Ib their turning masses,
  // nv the new physics, (bpx, bpz) the contact, old: the old knock (Stara, and the pit lane in every version). Returns imp
  function carKnockFx(a, b, imp, J, rna, rnb, Ia, Ib, nv, bpx, bpz, old) {
    if (XR.bump && old && imp > 4) for (const [c, rn, sg] of [[a, rna, 1], [b, rnb, -1]]) { if (c.net || c.rl) continue;   // (Razbijanje · nov način: the knock turns it, its grip goes for a moment; with the old knock only: the versions' knock does that itself, kTake)
      if (!nv) c.w += sg * rn * J / (c === a ? Ia : Ib) * 0.9;   // (nova: turned in full above)
      const dx = bpx - c.x, dz = bpz - c.z, lx = dx * Math.cos(c.h) + dz * Math.sin(c.h), behind = lx < 0 ? Math.min(1, -lx / (c.m.len * 0.5)) : 0;
      c.xgl = Math.min(0.9, Math.max(c.xgl || 0, clamp((imp - 4) / 10, 0, 0.55) + 0.35 * behind)); }
    a.hitCar = Math.max(a.hitCar, imp); b.hitCar = Math.max(b.hitCar, imp); grudgeHit(a, b, imp, bpx, bpz);
    if (imp > 3.5) for (const c of [a, b]) { if (c.net) continue; const dx = bpx - c.x, dz = bpz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h); knock(c, (imp - 3.5) * 0.016, dx * ch + dz * sh, -dx * sh + dz * ch); puncture(c, dx * ch + dz * sh, -dx * sh + dz * ch, imp); }
    fxSrc(a, b, imp); fxSrc(b, a, imp); a.fxCar = Math.max(a.fxCar || 0, imp); b.fxCar = Math.max(b.fxCar || 0, imp);
    if (KC && !KC.fx) a.fxQ = b.fxQ = 1;   // (Trki med avti: Iskre izklop: the renderer throws no sparks and no dust for it; the scrape marks stay)
    a.contactX = b.contactX = bpx; a.contactZ = b.contactZ = bpz;
    if (XR.roll && imp > 9 && !a.net && !b.net) for (const c of [a, b]) {   // (Razbijanje · nov način: a knock on its side rolls it over, away from the knock)
      const dx = bpx - c.x, dz = bpz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h), lx = dx * ch + dz * sh, lz = -dx * sh + dz * ch;
      if (Math.abs(lz) > c.m.wid * 0.3 && Math.abs(lx) < c.m.len * 0.4) xRollStart(c, -Math.sign(lz), imp); }
    return imp;
  }

  /* The contacts of the run from the police (the cars that carry c.ck: the player and the patrol cars; and the traffic's vehicles there), as in
     GTA V (frame by frame from a chase): the bodies do not bounce apart (restitution 0.05, none at a slow push), they grind along each other
     (friction 0.5 at the contact) and share their speed by their real masses (ck.m: a patrol car 1750 kg, the van 2900, a motorbike with its
     rider 430); the push at the true contact point of the two boxes turns them (a nudge on the rear quarter, the PIT, spins a car 90-180 deg);
     a car hit hard or behind its middle loses its grip for a moment (ck.gl, fading over ck.glT s: the travel no longer follows the nose, the
     tyres only scrub the slide, the yaw spins freely), the player's less (they never lose the controls); each car takes damage by its own
     change of speed. CRASH: e, eV (closing speed below which no bounce), mu, slop / push (overlap left / taken away per step: no pop),
     glDv / glK / glW / glT0 / glT1 / glTmax (the grip loss by the change of speed and of yaw rate, and how long), lat0 / latK (a side push
     behind the middle against what the rear tyres hold), slide (the scrub, g), yawT / yawC (a free spin dying away), dv0 / dmg (damage),
     pl (the player's share of a grip loss) */
  const CRASH = { e: 0.05, eV: 1.5, mu: 0.5, slop: 0.03, push: 0.35, glDv: 1.5, glK: 0.16, glW: 0.25, glT0: 0.5, glT1: 0.07, glTmax: 1.6, lat0: 0.35, latK: 1.5,
    slide: 0.9, yawT: 0.8, yawC: 1.2, dv0: 2.5, dmg: 0.012, pl: 0.35 };
  const _ob = { pen: 0, nx: 0, nz: 0, px: 0, pz: 0 };
  // two boxes (centre, heading, length, width) by their separating axes: null apart, else _ob = the overlap along the face normal of least
  // overlap (pointing from b to a) and the contact point (the deepest corner of the other box; the middle of two when a face lies flat on a face)
  const _obAx = new Float64Array(8);   // (obbHit's four axes, reused)
  function obbHit(ax, az, ah, al, aw, bx, bz, bh, bl, bw) {
    const dx0 = bx - ax, dz0 = bz - az, ca = Math.cos(ah), sa = Math.sin(ah), cb = Math.cos(bh), sb = Math.sin(bh);
    const AX = _obAx, ea = al / 2, wa = aw / 2, eb = bl / 2, wb = bw / 2; AX[0] = ca; AX[1] = sa; AX[2] = -sa; AX[3] = ca; AX[4] = cb; AX[5] = sb; AX[6] = -sb; AX[7] = cb;
    let ov = 1e9, k = -1, nx = 0, nz = 0;
    for (let q = 0; q < 4; q++) {
      const Lx = AX[q * 2], Lz = AX[q * 2 + 1];
      const ra = ea * Math.abs(ca * Lx + sa * Lz) + wa * Math.abs(-sa * Lx + ca * Lz), rb = eb * Math.abs(cb * Lx + sb * Lz) + wb * Math.abs(-sb * Lx + cb * Lz);
      const dd = dx0 * Lx + dz0 * Lz, o = ra + rb - Math.abs(dd);
      if (o <= 0) return null;
      if (o < ov) { ov = o; k = q; const sg = dd > 0 ? -1 : 1; nx = Lx * sg; nz = Lz * sg; }
    }
    const ib = k < 2, ix = ib ? bx : ax, iz = ib ? bz : az, ci = ib ? cb : ca, si = ib ? sb : sa, hl = ib ? eb : ea, hw = ib ? wb : wa, sg = ib ? 1 : -1;
    let d1 = -1e9, d2 = -1e9, p1x = 0, p1z = 0, p2x = 0, p2z = 0;
    for (let q = 0; q < 4; q++) {
      const lx = q < 2 ? hl : -hl, lz = q & 1 ? -hw : hw, px = ix + lx * ci - lz * si, pz = iz + lx * si + lz * ci, dd = (px * nx + pz * nz) * sg;
      if (dd > d1) { d2 = d1; p2x = p1x; p2z = p1z; d1 = dd; p1x = px; p1z = pz; } else if (dd > d2) { d2 = dd; p2x = px; p2z = pz; }
    }
    if (d1 - d2 < 0.06) { _ob.px = (p1x + p2x) / 2; _ob.pz = (p1z + p2z) / 2; } else { _ob.px = p1x; _ob.pz = p1z; }
    _ob.pen = ov; _ob.nx = nx; _ob.nz = nz;
    return _ob;
  }
  const crashMass = (c) => (c.ck ? c.ck.m : c.m.mass);
  // a car's grip lost to a push P (impulse) at (cx, cz) that changed its speed by dv and its yaw rate by dw (see CRASH)
  function crashLoss(c, dv, dw, Px, Pz, m, cx, cz) {
    if (!c.ck || c.air || c.net) return;
    const ch = Math.cos(c.h), sh = Math.sin(c.h), xl = (cx - c.x) * ch + (cz - c.z) * sh;
    const lat = Math.abs(-Px * sh + Pz * ch) * 120 / (m * G * CRASH.slide * 0.5), rear = clamp(-xl / (c.m.len * 0.25), 0, 1);
    const g = clamp((dv - CRASH.glDv) * CRASH.glK + Math.abs(dw) * CRASH.glW + Math.max(0, lat - CRASH.lat0) * CRASH.latK * rear, 0, 1) * (c.isPlayer ? CRASH.pl : 1);
    if (g > c.ck.gl) { c.ck.gl = g; c.ck.glT = Math.min(CRASH.glTmax, CRASH.glT0 + CRASH.glT1 * dv); }
  }
  // two cars of the run from the police (a, b: Car), as above; returns the closing speed (m/s) as carCollide does
  function crashCollide(a, b) {
    const dx0 = b.x - a.x, dz0 = b.z - a.z, rr = (a.m.len + b.m.len) * 0.5 + 1.5;
    if (dx0 * dx0 + dz0 * dz0 > Math.max(49, rr * rr)) return 0;   // (a semi-trailer: as far as its length)
    const o = obbHit(a.x, a.z, a.h, a.m.len, a.m.wid, b.x, b.z, b.h, b.m.len, b.m.wid);
    if (!o) return 0;
    const best = o.pen, bnx = o.nx, bnz = o.nz, bpx = o.px, bpz = o.pz;
    const ma = crashMass(a), mb = crashMass(b), ia = 1 / ma, ib = 1 / mb, tot = ia + ib, Ia = a.I * ma / a.m.mass, Ib = b.I * mb / b.m.mass;
    const corr = Math.max(0, best - CRASH.slop) * CRASH.push + Math.max(0, best - 0.25);   // (pushed apart softly: no pop, no jitter; a deep overlap at once)
    a.x += bnx * corr * ia / tot; a.z += bnz * corr * ia / tot; b.x -= bnx * corr * ib / tot; b.z -= bnz * corr * ib / tot;
    const rax = bpx - a.x, raz = bpz - a.z, rbx = bpx - b.x, rbz = bpz - b.z;
    const vrx = (a.vx - a.w * raz) - (b.vx - b.w * rbz), vrz = (a.vz + a.w * rax) - (b.vz + b.w * rbx), vrel = vrx * bnx + vrz * bnz;
    if (vrel >= 0) return 0;
    const rna = rax * bnz - raz * bnx, rnb = rbx * bnz - rbz * bnx, e = -vrel > CRASH.eV ? CRASH.e : 0;
    const J = -(1 + e) * vrel / (tot + rna * rna / Ia + rnb * rnb / Ib);
    const tx = -bnz, tz = bnx, vt = vrx * tx + vrz * tz, rta = rax * tz - raz * tx, rtb = rbx * tz - rbz * tx;
    const Jt = clamp(-vt / (tot + rta * rta / Ia + rtb * rtb / Ib), -CRASH.mu * J, CRASH.mu * J);   // (the bodies grind: they do not slide past each other)
    const Px = J * bnx + Jt * tx, Pz = J * bnz + Jt * tz, dwa = (rna * J + rta * Jt) / Ia, dwb = -(rnb * J + rtb * Jt) / Ib;
    a.vx += Px * ia; a.vz += Pz * ia; a.w += dwa; b.vx -= Px * ib; b.vz -= Pz * ib; b.w += dwb;
    const P = Math.hypot(Px, Pz), dva = P * ia, dvb = P * ib;
    crashLoss(a, dva, dwa, Px, Pz, ma, bpx, bpz); crashLoss(b, dvb, dwb, -Px, -Pz, mb, bpx, bpz);
    const imp = -vrel;
    a.hitCar = Math.max(a.hitCar, imp); b.hitCar = Math.max(b.hitCar, imp); grudgeHit(a, b, imp, bpx, bpz);
    for (let n = 0; n < 2; n++) { const c = n ? b : a, dv = n ? dvb : dva; if (dv > CRASH.dv0) { const dx = bpx - c.x, dz = bpz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h); knock(c, (dv - CRASH.dv0) * CRASH.dmg, dx * ch + dz * sh, -dx * sh + dz * ch); } }
    const fx = Math.max(imp, Math.abs(vt) * 0.5); fxSrc(a, b, fx); fxSrc(b, a, fx); a.fxCar = Math.max(a.fxCar || 0, fx); b.fxCar = Math.max(b.fxCar || 0, fx);   // (grinding throws sparks too)
    a.contactX = b.contactX = bpx; a.contactZ = b.contactZ = bpz;
    return imp;
  }

  // a car against a fixed box (a wall of the building at the top of the run from the police: x, z, heading, length, width): pushed out, no
  // bounce, a little friction along it, the turn from the contact point; returns the speed into it (m/s)
  function boxCollide(c, bx, bz, bh, bl, bw) {
    const o = obbHit(c.x, c.z, c.h, c.m.len, c.m.wid, bx, bz, bh, bl, bw); if (!o) return 0;
    c.x += o.nx * o.pen; c.z += o.nz * o.pen;
    const rx = o.px - c.x, rz = o.pz - c.z, vx = c.vx - c.w * rz, vz = c.vz + c.w * rx, vn = vx * o.nx + vz * o.nz;
    if (vn >= 0) return 0;
    const m = crashMass(c), I = c.I * m / c.m.mass, rn = rx * o.nz - rz * o.nx, J = -vn / (1 / m + rn * rn / I);
    const tx = -o.nz, tz = o.nx, vt = vx * tx + vz * tz, rt = rx * tz - rz * tx, Jt = clamp(-vt / (1 / m + rt * rt / I), -0.2 * J, 0.2 * J);
    const Px = J * o.nx + Jt * tx, Pz = J * o.nz + Jt * tz;
    c.vx += Px / m; c.vz += Pz / m; c.w += (rn * J + rt * Jt) / I;
    c.hitWall = Math.max(c.hitWall, -vn); c.fxWall = Math.max(c.fxWall || 0, -vn); c.contactX = o.px; c.contactZ = o.pz;
    if (-vn > 2.5) { const ch = Math.cos(c.h), sh = Math.sin(c.h); knock(c, (-vn - 2.5) * 0.028, rx * ch + rz * sh, -rx * sh + rz * ch); }
    return -vn;
  }

  /* ---------------------------------------------------------------------
     AI
     --------------------------------------------------------------------- */
  // the characters (opts.chars): how aggressive the driver is now (in a duel with the player, or the player's standing rival: more); a
  // careful one waits behind for room to pass (no corner soon) unless much quicker; an aggressive one, with a car close
  // behind it before a braking zone, covers the inside of the corner (once, held through the braking, not again for a few seconds)
  const aiAgg = (c) => { const ch = c.chr; return Math.min(1, ch.agg + (ch.duelOn ? 0.2 : 0) + (ch.rival ? 0.15 : 0)); };
  function aiWaits(c, o, race, v) {
    if (o.isPlayer && c.chr.zbMad > 0.3) return false;   // (Zabava: angry with the player: never waits behind it)
    const a = aiAgg(c); if (a >= 0.6) return false;
    const T = race.track, vp = c.vprof || race.vprof, room = vp[T.idx(c.q.s + 50)] >= v - 3 && vp[T.idx(c.q.s + 100)] >= v - 3;
    return !room && v - Math.max(0, o.vl) < 4 + 8 * (0.6 - a);
  }
  function aiDefend(c, race, v) {
    const ch = c.chr, T = race.track, dt = 0.15; ch.defCool = Math.max(0, ch.defCool - dt);
    if (ch.defT > 0) { ch.defT -= dt; return ch.defSide; }
    const mad = ch.zbMad > 0.3, bold = ch.agg + (ch.rival ? 0.15 : 0) >= 0.5;   // (Zabava: angry with the player: covers the inside against it whatever the character)
    if ((!bold && !mad) || ch.defCool > 0 || v < 15 || c.inPit || c.pitWant || race.state !== 'racing' || race.flyOn || (race.fl && race._noPass(c))) return null;   // (a careful one never; nobody under a flag)
    let chaser = null; const BD = race.cars.length > BIG_FIELD && race._byDist ? race._byDist() : null, L = BD || race.cars;
    for (let k = BD ? distFrom(BD, c.dist - 14.5) : 0; k < L.length; k++) { const o = L[k]; if (BD && o.dist > c.dist - 1.5) break; if (o === c || o.finished || o.inPit) continue; const g = c.dist - o.dist; if (g > 2 && g < 14 && o.vl > v - 1 && Math.abs(o.q.d - c.q.d) < 1.6) { chaser = o; break; } }   // (right behind, not yet alongside; only whether there is one counts)
    if (!chaser) return null;
    if (chaser.isPlayer ? !mad && ch.zbR >= 20 : !bold) return null;   // (Zabava: respect for the player's clean racing: no cover against it; the grudge only against the player)
    const vp = c.vprof || race.vprof; let ai = -1, lo = 1e9;
    for (let d = 30; d <= 110; d += 10) { const i = T.idx(c.q.s + d), w = vp[i]; if (w < lo) { lo = w; ai = i; } }
    if (!(lo < v - 6) || ai < 0) return null;   // (no braking zone ahead)
    const RL = c.uRl || T.rl, inside = Math.sign(RL[ai]) * (T.w - 1.6); if (!inside) return null;   // (c.uRl: the player's line, Race._voznja)
    ch.defSide = clamp(inside - RL[c.q.i], -2 * T.w, 2 * T.w); ch.defT = 2.4; ch.defCool = mad && chaser.isPlayer ? 2.5 : 6;
    return ch.defSide;
  }
  // a semi-trailer to the AI (c.tl, its tail tl.back m past its tractor's, straight behind): the gap from c to o (along the road, middle to
  // middle) as to a car whose tail is where the trailer's is: o ahead, less its trailer; o behind, less c's own; beside a trailer, level
  // (alongside: never past it to the other side; o ahead stays ahead, a hair)
  const tlX = (c) => c.tl && !c.tl.fall ? c.tl.back : 0;
  const tlGap = (c, o, gap) => gap > 0 ? Math.max(1e-3, gap - tlX(o)) : Math.min(0, gap + tlX(c));
  // where a car ahead is across the road for an AI car on the line d: a rig's tractor or its trailer's axles (Car.tl.qa), whichever is nearer
  // d (in a hairpin its trailer folded across the road is in the way, its tractor off to the side; a friend's trailer, never stepped: its tractor)
  const tlD = (o, d) => { const L = o.tl, r = L && !L.fall && L.qa.i >= 0 && Math.abs(L.qa.d - d) < Math.abs(o.q.d - d) ? L.qa.d : o.q.d, L2 = L && L.next;
    return L2 && !L2.fall && L2.qa.i >= 0 && Math.abs(L2.qa.d - d) < Math.abs(r - d) ? L2.qa.d : r; };   // (a road train's second tank too, tlChain)
  // a car in the lane an AI car would pass in (w: m across the road): alongside it, or up to beside the car ahead (thr, g m ahead)
  function aiLaneBusy(c, race, thr, w, g) {
    const Lw = race.track.open ? 0 : race.track.len;
    const X = race._tlX || 0, gt = X ? g + tlX(thr) : g;   // (the car ahead's semi-trailer: beside it too)
    if (X && thr.tl && !thr.tl.fall && thr.tl.qa.i >= 0) for (const d of [thr.q.d, thr.tl.qa.d]) if (Math.abs(d - w) < (c.m.wid + thr.m.wid) * 0.5 + 0.4) return true;   // (a rig ahead passed by the side of its trailer: its tractor not in that lane, nor the other way round)
    for (const o of race.cars) {
      if (o === c || o === thr || o.pitG || o.inPit) continue;
      let d = o.dist - c.dist; if (Lw && (d > Lw / 2 || d < -Lw / 2)) d -= Lw * Math.round(d / Lw);   // (a circuit: a car laps apart where it is on the track, J14 in docs/pregled-jedra.md)
      if (X) d = tlGap(c, o, d); if (d < -(c.m.len + o.m.len) * 0.5 - 1 || d > gt + (thr.m.len + o.m.len) * 0.5) continue;
      if (Math.abs((X ? tlD(o, w) : o.q.d) - w) < (c.m.wid + o.m.wid) * 0.5 + 0.4) return true;
    }
    return false;
  }
  const _tfv = {};
  // a big field (more cars than BIG_FIELD): the loops that look for the cars near one car (aiControl's threat, aiDefend's chaser, Race._duels)
  // take a window of the cars sorted by dist (Race._byDist) instead of all of them; distFrom: the first index of that list at d or more
  const BIG_FIELD = 16;
  // a very big field (more than LOD.min cars, with the player, not online): an AI car away from the player is worked out at a lower rate, its AI,
  // physics, walls, tow, debris and progress every k-th step over the time since its last one (Race._lodPlan): at the full rate within LOD.a m
  // ahead of the player or LOD.b m behind it along the race or LOD.r m of it in the world, every LOD.k-th step (30 Hz) up to LOD.r2 m, every
  // LOD.k2-th beyond (30 Hz too: with 15 Hz there, k2 8, Spa's 101 cars from the grid with the player 50th jammed in the first corner in 6
  // races of 20, a yellow, the safety car, the field in reverse behind it; at 30 Hz in 1 of 20, as with LOD off: tests/lod.test.js, 8).
  // A car between its steps is touched where it would be by now (Race._lodPair: on along its speed since its last
  // step), so none drives into where another was a few steps ago; the turns spread by the grid slot, so each step has about the same work.
  // Alone, the cs physics and the AI drive a lap 0.2-0.3 % slower at 30 Hz, about 0.7 % at 15 Hz (Nürburg); lap, sector and finish times
  // are taken where the line was crossed inside the longer step. The safety car on the track: the full rate within LOD.r m of it too.
  // fol: in such a field a rival follows a car that many metres bumper to bumper (as TX.aiFol; else RB_FOL with the versions' knock, M.aiGap from
  // middle to middle with the old one: Nürburg, 100 cars, the default knock, with nr below 0.081 -> 0.048 hard knocks a car-minute, as many passes). A car within 1 m of another's
  // bumper or 0.6 m of its side, more by nrV s of their speed apart, is marked for nrT steps (nr: Race._pairs, _lodPlan). Away from the
  // player the marked cars are all worked out on the same steps, every LOD.kn-th (4: 30 Hz), so two of them next to each other step
  // together: no touch on an extrapolated place, and none runs through another between its steps. Two cars that touch (their bodies
  // overlap in the knock: KTCH) are worked out at the full rate for tc steps from the next one on (60: half a second after their last
  // touch), so a touch that lasts, a push, a rub, a jam, is worked out as near the player, with the same knock and the same damage;
  // only the first step of a touch between two far cars is a longer one. kn 1 (the quick entry's redko=0), tc 0 or the old knock (Trki
  // med avti: Stara): every marked car at the full rate, as it was till 29. 11. (Nürburg, 100 cars: hard knocks far ahead 0.4-1.2 a
  // car-minute -> 0.04-0.1, as with LOD off; but in a crowd most of the field is marked: Spa's 101 cars from the grid 60 cars a step,
  // with kn 4 and tc 60 44. 288 starts each way, the first 40-60 s: the safety car out in 48 and in 48, the field's way from the back of
  // the grid 93.1 and 95.0 km, from the 50th slot 185.7 and 185.1 km, the damage the same). The marked cars at 30 Hz with the knock and
  // no full rate for those that touch stalled the crowd in Spa's first corner (the safety car out in 6 starts of 8); a soft touch for
  // them in place of the knock (pushed apart, no bounce, no damage) left cars standing at the outside of the first hairpin (the safety
  // car in the first 27 s in 17 starts of 96 against 6 as here and as before, 5 with LOD off; docs/zatikanje-start.md, 29. 11.).
  // off: LOD off for the visit (the quick entry's lod=0).
  // fs: with the LOD on the game catches up at most that many steps a frame (4 as in every other race; the quick entry's koraki=4-10
  // sets it for the visit: js/game.js, frame). fb, fm: past that cap a lone player's frame, in a race of any size, catches up to fm steps
  // while one more, at the cost of its steps so far, keeps them within fb ms of the real clock (0: the cap alone, as it was till 29. 11.;
  // the quick entry's proracun=0-40 sets it for the visit)
  const LOD = { min: 30, a: 60, b: 30, r: 60, k: 4, r2: 300, k2: 4, fol: 1, nrT: 60, nrV: 0.15, kn: 4, tc: 60, fs: 4, fb: 16, fm: 8, off: false };
  // the indices 0..n-1 in I sorted by cmp, ties by the index (what a stable sort of the list gives), by insertion from the order I had the last
  // time: from one step to the next only a few cars change places (Race._byDist, the order)
  function isortIx(I, n, cmp) {
    if (I.length !== n) { I.length = n; for (let k = 0; k < n; k++) I[k] = k; }
    for (let k = 1; k < n; k++) { const v = I[k]; let j = k - 1; while (j >= 0) { const w = I[j], c = cmp(w, v); if (c > 0 || (!(c < 0) && w > v)) { I[j + 1] = w; j--; } else break; } I[j + 1] = v; }   // (NaN: a tie, as sort takes it)
    return I;
  }
  function distFromS(W, s) { let lo = 0, hi = W.length; while (lo < hi) { const m = (lo + hi) >> 1; if (W[m].q.s < s) lo = m + 1; else hi = m; } return lo; }
  function distFrom(BD, d) { let lo = 0, hi = BD.length; while (lo < hi) { const m = (lo + hi) >> 1; if (BD[m].dist < d) lo = m + 1; else hi = m; } return lo; }
  // how far out to its side a car reaches as a box turned to the road (Trki: ravni odbijači, the AI's room alongside)
  const aiReach = (o) => { const st = Math.abs(Math.cos(o.h) * o.q.tz - Math.sin(o.h) * o.q.tx); return (o.m.len * st + o.m.wid * Math.sqrt(Math.max(0, 1 - st * st))) * 0.5; };
  // a ghost off the lane onto the apron (its offset past the lane's edge, pz.lout) and on its way into a box that is not c's: the car behind it in the lane
  // is not held by it (gT in aiControl)
  function apronBound(o, c, race, T) {
    const pa = T.pitAt(o.q.s); if (!pa || !(o.q.d * pa.sd > pa.lout) || o.pitDone) return false;
    const bo = race._boxD(o); return bo != null && bo !== race._boxD(c);
  }
  function aiControl(c, race, dt) { const R0 = RAND; RAND = race.rnd || MR; try { aiDrive(c, race, dt); } finally { RAND = R0; } }   // (the AI's reactions and mistakes: the race's numbers, rand)
  function aiDrive(c, race, dt) {
    const T = race.track, M = c.m, A = c.assist, RL = c.uRl || T.rl;   // (the racing line, or the player's: Race._voznja)
    const q = c.q;
    const v = Math.max(0, c.vl);
    const N = T.N;
    // --- avoidance / overtaking ---
    c.aiT -= dt;
    if (c.aiT <= 0) {
      c.aiT = 0.12 + rand() * 0.08;
      let target = c.laneBias;
      let threat = null, tgap = 1e9, aU = null, aD = null;
      const X = race._tlX || 0;   // (semi-trailers in the race: a gap to a car as to its trailer's tail, tlGap)
      const BD = race.cars.length > BIG_FIELD && race._byDist ? race._byDist() : null, L0 = BD ? distFrom(BD, c.dist - 8.5 - X) : 0;   // (a big field: only the cars alongside and just ahead, from the list sorted by dist)
      const ix = (o) => BD ? race.cars.indexOf(o) : 0;   // (level on the side: the first of race.cars, as the loop over all of them)
      // a circuit: a car laps apart (one lapping c, or lapped by it) where it is on the track, its gap less the whole laps between them: a slow,
      // stopped or damaged car a lap down in the way too (J14 in docs/pregled-jedra.md; before, only the dist of the race counted and the AI drove into it)
      const Lw = T.open ? 0 : T.len;
      const see = (o, gap) => {
        if (X) gap = tlGap(c, o, gap);
        if (gap < -8 || gap > 22) return;
        const lat = (X && gap > 0 ? tlD(o, q.d) : o.q.d) - q.d;   // (a rig ahead: its tractor or its trailer, tlD)
        const closing = v - Math.max(0, o.vl);
        if (gap > 0 && Math.abs(lat) < (M.aiLat || 3.2) && (closing > -1 || gap < 7) && gap < tgap) { threat = o; tgap = gap; }   // (M.aiLat: a wide vehicle sees a car further to its side as in its way)
        if (Math.abs(gap) < (M.len + o.m.len) * 0.5 + 1 && Math.abs(lat) > 1.2 && !o.pitG && !o.inPit && !c.pol) { if (lat > 0) { if (!aU || o.q.d < aU.q.d || (BD && o.q.d === aU.q.d && ix(o) < ix(aU))) aU = o; } else if (!aD || o.q.d > aD.q.d || (BD && o.q.d === aD.q.d && ix(o) < ix(aD))) aD = o; }   // (a car alongside, on either side: the nearest; the steering below keeps clear of it; a patrol car goes for the player as ever)
      };
      for (let k = L0, nk = BD ? BD.length : race.cars.length; k < nk; k++) {
        const o = BD ? BD[k] : race.cars[k];
        if (BD && o.dist - c.dist > 22.5 + X) break;
        if (o === c) continue;
        let gap = o.dist - c.dist;
        if (c.pitG && o.pitG && !T.open) { const L = T.len; gap = ((gap % L) + L) % L; if (gap > L / 2) gap -= L; }   // (two on the pit road: where they are, whatever lap each is on; a lapped car in the lane is in the way too)
        else if (Lw && !BD && (gap > Lw / 2 || gap < -Lw / 2)) gap -= Lw * Math.round(gap / Lw);   // (a car laps apart, see Lw)
        see(o, gap);
      }
      if (Lw && BD && Number.isFinite(BD[0].dist + BD[BD.length - 1].dist + c.dist)) {   // (a big field: the cars laps apart from the list sorted by dist, a window a lap ahead and behind at a time, as far as the field reaches)
        const lo = BD[0].dist, hi = BD[BD.length - 1].dist;
        for (let j = 1; c.dist + j * Lw - 8.5 - X <= hi; j++) { const b = c.dist + j * Lw; for (let k = distFrom(BD, b - 8.5 - X); k < BD.length && BD[k].dist - b <= 22.5 + X; k++) if (BD[k] !== c) see(BD[k], BD[k].dist - b); }
        for (let j = 1; c.dist - j * Lw + 22.5 + X >= lo; j++) { const b = c.dist - j * Lw; for (let k = distFrom(BD, b - 8.5 - X); k < BD.length && BD[k].dist - b <= 22.5 + X; k++) if (BD[k] !== c) see(BD[k], BD[k].dist - b); }
      }
      c.aiThreat = threat; c.aiGap = tgap; c.alU = aU; c.alD = aD;
      if (T.def.barrier && !c.police && T.roPv) {   // (def.roSurf: where the paved road at the car ahead has no room for two side by side with 0.65 m to spare either side (a village street, the castle road between grass and forest floor): no pass, behind it a car's length back; not behind a patrol car)
        let hold = null; if (threat && threat.m && !threat.police) { const pv = T.roPv, ia = threat.q.a, wq = T.wAt(ia), lm = wq - (M.aiEdge || 1.25), eL = Math.max(lm, Math.min(wq + 2.2, T.bl[ia] - 1.6, pv[0][ia] - 1.2)), eR = Math.max(lm, Math.min(wq + 2.2, T.br[ia] - 1.6, pv[1][ia] - 1.2));
          if (eL + eR < (M.wid + threat.m.wid) / 2 + 1.3) hold = threat; }
        c.aiHold = hold; }
      if (race.tf) { const P = race.tf.aiPlan(c, v, _tfv); c.tfLo = P.lo; c.tfHi = P.hi; c.tfFol = P.fol; c.tfEdge = P.edge; }   // the open road: the corridor between the traffic, or behind it
      if (threat && race.fl && !(threat.fl && threat.fl.stopT > 0) && (c.sc || race._noPass(c))) { target = c.laneBias; c.passing = 0; }   // (a yellow flag or the safety car: no overtaking, stay in line; a stopped car is passed)
      else if (threat && threat.vl > 3 && !dnf(threat) && c.flyA !== undefined && race.flyOn) { target = c.laneBias; c.passing = 0; }   // (the flying start's column: no overtaking while it holds; a stopped car is passed)
      else if (threat && c.aiHold === threat) { target = c.laneBias; c.passing = 0; }   // (no room to pass on the paved road: in line behind it)
      else if (threat && !(c.chr && aiWaits(c, threat, race, v))) {
        const rlHere = RL[q.i];
        const oPos = X ? tlD(threat, q.d) : threat.q.d;
        if (race.slip && c.tow > 0.3 && tgap > 10 + 1.6 * Math.max(0, v - threat.vl) && (c.vprof || race.vprof)[T.idx(q.s + 40 + v * 3.2)] > v - 1) { target = clamp(oPos - rlHere, -2 * T.w, 2 * T.w); c.passing = 0; }   // the slipstream: in the wake first, gaining on it; out of it in time
        else {
          // choose side with more room
          const wq = T.wa ? T.wa[q.i] : T.w, roomL = oPos - (-wq + 1.2), roomR = (wq - 1.2) - oPos;   // (a road of several widths: its width here)
          const pw = (M.aiPass || 3.3) * (c.chr ? 1.08 - 0.16 * Math.min(1, aiAgg(c) + (threat.isPlayer && c.chr.zbMad > 0.3 ? 0.3 : 0)) : 1), room = (s) => s > 0 ? roomR : roomL, dl = q.d - oPos;   // (aiPass: the formula passes wider; an aggressive driver a little closer)
          let side = Math.abs(dl) > 0.8 && room(Math.sign(dl)) > pw - 1 && !c.pol ? Math.sign(dl) : roomR > roomL ? 1 : -1;   // (already out on one side of it, with room there: that side, not across behind it)
          if (aiLaneBusy(c, race, threat, oPos + side * pw, tgap)) side = room(-side) > pw - 1 && !aiLaneBusy(c, race, threat, oPos - side * pw, tgap) ? -side : 0;   // (a car in that lane, alongside or beside the car ahead: the other side, or behind it in its wake)
          target = clamp(oPos + side * pw - rlHere, -2 * wq, 2 * wq);
          c.passing = side ? 1 : 0;
        }
      } else c.passing = 0;
      if (c.chr && !c.passing) { const d = aiDefend(c, race, v); if (d != null) target = d; }   // (a car close behind before a braking zone: an aggressive one covers the inside)
      c.aiOffT = target;
    }
    c.aiOff += clamp(c.aiOffT - c.aiOff, -3.2 * dt, 3.2 * dt);

    // --- steering: pure pursuit on racing line + offset ---
    let look = 5.5 + v * 0.36 + (c.tl && !c.tl.fall ? 0.3 * v : 0);   // (a semi-trailer behind: further ahead, the rig's slower turn and its trailer's swing not chased into a weave)
    if (c.inPit && T.def.pit && !T.open && T.pitJ()) {   // in the pit lane: the look-ahead measured along the lane, not along the circuit's centre line (where the lane runs round the outside of a hairpin, Trois-Rivières, a point as far ahead on the circuit is twice as far along the lane: the car would cut in towards the circuit)
      let a = 0, s = q.s; for (let n = 0; n < 200 && a < look; n++) { const p = T.pitAt(s), f = clamp(1 - T.k[T.idx(s)] * (p ? p.o * p.sd : q.d), 0.3, 3); if (a + f * T.ds >= look) { s += (look - a) / f; break; } a += f * T.ds; s += T.ds; }
      look = s - q.s; }
    const sT = q.s + look;
    const fi = sT / T.ds;
    let i0, i1, ft;
    if (T.open) { const f = clamp(fi, 0, N - 1); i0 = Math.min(N - 2, Math.floor(f)); i1 = i0 + 1; ft = f - i0; }   // open road: the look-ahead stops at the end
    else { i0 = ((Math.floor(fi) % N) + N) % N; i1 = (i0 + 1) % N; ft = fi - Math.floor(fi); }
    let rlv = lerp(RL[i0], RL[i1], ft);
    const wl = T.wa ? lerp(T.wa[i0], T.wa[i1], ft) : T.w;
    let lim = wl - (M.aiEdge || 1.25);   // (M.aiEdge: the formula keeps further in; a road of several widths: its width at the look-ahead)
    const kerbOut = txv('aiKerb', 0, NVK.aiKerb, c);   // (the new physics' rivals, or by the setting Tekmeci: robniki, over the kerbs at the apex and the exit (the reference video): where the line runs along the asphalt's edge, out by up to kerbOut, never nearer a barrier than half the car and 0.6 m)
    if (kerbOut > 0 && T.curb && T.curb[i0] && T.br && !c.inPit && !c.pitWant && !c.pitG) {
      const lin = (T.wa ? T.wa[i0] : T.w) - 1.7, near = clamp((Math.abs(rlv) - lin + 0.8) / 0.8, 0, 1);
      if (near > 0) { const sd = rlv > 0 ? 1 : -1, room = clamp((sd > 0 ? T.br[i0] : T.bl[i0]) - M.wid * 0.5 - 0.6 - lin, 0, kerbOut); rlv += sd * room * near; lim = Math.max(lim, Math.abs(rlv)); }
    }
    if (c.tl && !c.tl.fall && !c.inPit && !c.pitG) rlv -= clamp(0.5 * c.tl.kd2 * lerp(T.rk[i0], T.rk[i1], ft), -3, 3);   // (a semi-trailer behind: wider in a bend by as much as its axles cut in, d^2 / 2R)
    if (c.uLim) { const e = Math.max(c.uLim[i0], c.uLim[i1]); if (e > lim) lim = e; }   // (over the verge, as the player: Race._voznja)
    let limL = lim, limR = lim;
    if (T.def.barrier && !c.police) { const pv = T.roPv; limL = Math.max(lim, Math.min(wl + 2.2, lerp(T.bl[i0], T.bl[i1], ft) - 1.6, pv ? lerp(pv[0][i0], pv[0][i1], ft) - 1.2 : 1e9)); limR = Math.max(lim, Math.min(wl + 2.2, lerp(T.br[i0], T.br[i1], ft) - 1.6, pv ? lerp(pv[1][i0], pv[1][i1], ft) - 1.2 : 1e9)); }   // (def.barrier: to pass or to get away, onto the run-off, up to 2.2 m past the road's edge, only where it is paved (Track.roPv: 1.2 m inside it); not the patrol cars)
    let off = clamp(rlv + c.aiOff, -limL, limR);
    if ((c.alU || c.alD) && !c.inPit && !c.pitG) {   // a car alongside (the nearest on each side): not across into it, the offset held where that leaves it (between two: in the middle)
      const a = c.alU, b = c.alD, gs = txv('aiSide', 0.6, NVK.aiSide, c), w2 = KC && !race.pol ? (o) => aiReach(c) + aiReach(o) : (o) => (M.wid + o.m.wid) * 0.5;   // (Trki: ravni odbijači: the boxes' corners, turned to the road, reach further out)
      const gp = (o) => gs + (o.isPlayer && c.chr && c.chr.zbR >= 20 && !(c.chr.zbMad > 0.3) ? 0.5 : 0);   // (Zabava: the player's clean racing respected: more room alongside it)
      const hi = a ? a.q.d - w2(a) - gp(a) : 1e9, lo = b ? b.q.d + w2(b) + gp(b) : -1e9;   // (gs: the new physics' rivals closer alongside, wheel to wheel as in the reference video)
      if (off > hi || off < lo) { off = clamp(lo > hi ? (lo + hi) * 0.5 : clamp(off, lo, hi), -limL, limR); c.aiOff = clamp(off - rlv, -2 * T.w, 2 * T.w); }
      const ah = (o) => o && o.dist > c.dist && o.vl > Math.max(5, v - 4) ? o : null, fa = ah(a), fb = ah(b);
      c.alSq = lo > hi ? (fa && fb ? (fa.vl < fb.vl ? fa : fb) : fa || fb) : lo > limR ? fb : hi < -limL ? fa : null;   // (no room between them, or against the road's edge: the one further back lifts, below; a stopped or much slower car is passed)
    } else c.alSq = null;
    if (race.tf && c.tfLo != null) { const E = Math.max(Math.max(limL, limR) + 0.4, c.tfEdge || 0); off = clamp(off, Math.max(-E, c.tfLo), Math.min(E, c.tfHi)); }   // (the open road: within the corridor the traffic leaves; round a roadblock over the verge)
    if (c.pitWant && T.def.pit) {   // (autopilot into the pits: follow the lane)
      const pz = T.pitAt(sT), pn = T.pitAt(q.s); if (pz && (c.inPit || pz.gap || (pn && pn.gap))) off = pz.o * pz.sd;   // (over to the lane only where it can be reached: the way in or out, or in it; beside the pit wall on with the lap, in next time)
      const bd = pz && c.inPit && !pz.gap ? race._boxD(c) : null;
      if (bd != null) {   // (in the lane: in its middle, in an S into the car's own box on the apron in front of its garage, parked straight, then out to the middle again; across measured to the lane's side, pz.sd)
        const bo = T.bayOff(T.boxX(sT, bd), 3.5 + T.bayDim().o, c.pitDone); let u = pz.o + bo;
        // (round a car standing in the lane, on the side away from it: not waiting behind it)
        let D = c.pitDodge; if (D && (c.dist - D.o.dist > (D.o.m.len + M.len) * 0.5 + 1 || D.o.dist - c.dist > 35 || !D.o.inPit)) D = c.pitDodge = null;
        // (which side: by the lane's centre where that car stands, which in the way in still moves out)
        const ofs = (o) => o.q.d * pz.sd - (T.pitAt(o.q.s) || pz).o;
        if (!D) for (const o of race.cars) { const g = o.dist - c.dist; if (o === c || !o.inPit || o.speed > 2 || g < 0 || g > 30) continue; const e = ofs(o); if (Math.abs(e) < 2.4) { D = c.pitDodge = { o, side: e < 0 ? 1 : -1 }; break; } }
        if (D) { const e = ofs(D.o), dg = Math.abs(e) < 2.4 ? D.o.q.d * pz.sd + D.side * 2.4 : pz.o; if (!bo) u = dg; else if (c.pitDone && D.side > 0) u = Math.max(u, dg); }   // (2.4 m clear of it; pulling out of the box: kept out on the garages' side until past it)
        off = u * pz.sd;
      } else if (!c.isPlayer && !pz) { const P = T.def.pit, L = T.len; let d = sT - T.startS; d = ((d % L) + L) % L; if (d > L / 2) d -= L; if (d > P[1] - 220 && d < P[1]) off = P[0] < 0 ? -lim : lim; }   // (an AI car in for tyres: over to the lane's side of the road first)
    }
    if (!c.pitWant && (c.inPit || c.pitG) && T.def.pit && !T.open && T.pitJ()) {   // on the way out with the race again (the player handed back ~1 s before it, an AI car past the pit wall's line): along the way out's line, not straight across the gore to the racing line; the acceleration lane below merges it (Track.pitJ)
      const pz = T.pitAt(sT); if (pz && pz.gap && pz.d > (T.def.pit[1] + T.def.pit[2]) / 2) off = pz.sd * Math.max(off * pz.sd, pz.o); }
    if (T.def.pit && !T.open && T.pitLead(sT) >= 0) {   // the deceleration lane: a car coming in (and the player's autopilot) moves over into it as it opens; the acceleration lane: a car in it keeps to it, and merges as it closes, looking 0.8 s further ahead (a gentle line at speed) (Track.pitJ)
      const ps = T.def.pit[0] < 0 ? -1 : 1, L = T.len; let d = sT - T.startS; d = ((d % L) + L) % L; if (d > L / 2) d -= L;
      const inn = d < T.def.pit[1], u = inn ? T.pitLead(sT) : Math.max(0, T.pitLead(sT + v * 0.8));
      if (inn ? c.pitWant : q.d * ps > T.w + 0.3) off = ps * Math.max(off * ps, T.w - 3.4 + 7 * u); }
    if (c.parkS != null) off = lerp(off, c.parkD, sstep(c.parkS - 90, c.parkS - 30, sT));   // (past the finish of a race up the road: over to its slot, see Race._progressOpen)
    const tx = lerp(T.px[i0], T.px[i1], ft) + lerp(T.nx[i0], T.nx[i1], ft) * off;
    const tz = lerp(T.pz[i0], T.pz[i1], ft) + lerp(T.nz[i0], T.nz[i1], ft) * off;
    const hA = c.speed > 3 ? Math.atan2(c.vz, c.vx) : c.h;   // the arc starts along the travel, not the nose
    const ch = Math.cos(hA), sh = Math.sin(hA);
    const tg = XR.ai && !c.isPlayer && race.state === 'racing' && !c.pitWant && c.parkS == null ? xRamTarget(c, race) : null;   // (Razbijanje · nov način: on the attack, xRamTarget)
    const dx = (tg ? tg[0] : tx) - c.x, dz = (tg ? tg[1] : tz) - c.z;
    const lx = dx * ch + dz * sh, ly = -dx * sh + dz * ch;
    const dist = Math.max(3, Math.hypot(lx, ly));
    const ang = Math.atan2(ly, lx);
    const kap = 2 * Math.sin(ang) / dist;
    { const wNeed = v * kap; c.inSteer = clamp((wNeed + CSK.aiKw * (wNeed - c.wPath)) / Math.max(0.05, c.csWcap || 1), -1, 1); }   // steer = share of the path-rate cap

    // --- speed ---
    const sA = q.s + v * 0.22 + 3;
    const ia = T.idx(sA);
    // skill > 1 (hard): faster in the quicker corners and on the brakes, but no faster than the profile through the slowest hairpins,
    // where the cars would only slide wide (tested per car model at the limit)
    const vpA = (c.vprof || race.vprof)[ia], offErr = Math.abs(q.d - (RL[q.i] + c.aiOff)), offLine = Math.abs(c.aiOff) > 1.2 || offErr > 1.2;
    let sk = Math.min(c.skill * c.rubber, c.skCap || 1.14) * (c.isPlayer || !T.def.aiPace ? 1 : (T.def.aiPace[c.phys] || T.def.aiPace.cs || 1));   // (def.aiPace: quicker rivals on a track with room for them, skill and cap; never the player's autopilot)
    if (sk > 1 && offLine) sk = 1 + (sk - 1) * 0.3;   // away from the ideal line (overtaking, defending, knocked aside) the extra pace is not there
    let vT = vpA * (sk <= 1 ? sk : 1 + (sk - 1) * sstep(11, 24, vpA));
    if (c.uT) {   // the player's driving (Race._voznja): their pace here (uT), on the line up to VZ_CAP over its profile; off it as its own skill's
      const u = c.uT[ia], cap = 1 + ((c.skCap || 1.14) - 1) * sstep(11, 24, vpA), rb = c.rubber > 1 ? 1 + (c.rubber - 1) * sstep(11, 24, vpA) : c.rubber;   // (the catch-up: none in the slowest hairpins)
      if (u === u) vT = Math.min(u * rb, vpA * (offLine ? 1 + (cap - 1) * 0.3 : VZ_CAP));   // (NaN: no measurement there, its own pace)
    }
    if (race.flyOn && c === race.player && c.flyA !== undefined) vT *= FLY_PL;   // (the flying start: the player's autopilot a little under its pace, a margin; not its following of the car ahead)
    if (c.upgGrip) vT *= Math.pow(c.upgGrip * (1 + c.aeroK * vT * vT), 0.25);   // upgraded tyres / aero: carry more speed through the corners (half the grip gain: safe for every car)
    if (race.wst && race.wst.tyres && c.ty) vT *= Math.sqrt(clamp(c.wet / race.wst.profW, 0.5, 1.4));   // its own tyres (and their wear) against the grip the profile assumes
    if (c.aeroK0 != null && c.aeroK < c.aeroK0) vT *= Math.sqrt((1 + c.aeroK * vT * vT) / (1 + c.aeroK0 * vT * vT));   // the formula with a wing knocked off: less grip at speed
    if (c.wreck && c.wreck.nL) vT *= Math.sqrt(1 - 0.175 * c.wreck.nL);   // a kit vehicle on a hub or two (LOSTW): each wheel gone costs ~17.5 % of its grip
    // if displaced from line, be a little more careful
    if (offErr > 2.5) vT *= 0.94;
    if (c.passing) vT *= 1.01;
    else if (c.aiThreat && !c.isPlayer && !c.pitWant && !c.inPit && c.aiGap < 22 && txv('aiPush', 0, NVK.aiPush, c) > 0) vT *= 1 + txv('aiPush', 0, NVK.aiPush, c);   // (the new physics: right behind a car, pressing it, in a tight train as in the reference video; the following below holds it a car's length behind)
    if (c.alSq) vT = Math.min(vT, Math.max(0, c.alSq.vl - 2));   // (squeezed alongside a car ahead: drop in behind it)
    if (c.flt && c.flt.pw >= 0) vT *= 1 - (c.flt.pw > 1 ? 0.25 : 0.12) * c.flt.pk;   // (failures: easier on a tyre going down, more so on a rear one: the tail would step out)
    if (c.ty && c.ty.bw >= 0) vT *= c.ty.bw > 1 ? 0.75 : 0.88;   // (worn out: a burst tyre, the same, flat at once)
    if (c.chr && c.chr.mist > 0) { c.chr.mist -= dt; vT *= c.chr.mk; }   // (a mistake under pressure: in too fast, wide)
    if (c.pitWant && T.def.pit) { const pz = T.pitAt(q.s + v * 0.8 + 6), pn = T.pitAt(q.s); if (pz || c.inPit) vT = Math.min(vT, (pz && pz.t < 0.98) || (pn && pn.t < 0.98) ? 15 : PIT_V * 0.97);   // (easy through the S of the way in and out)
      const bd = c.inPit ? race._boxD(c) : null; if (bd != null) { const x = T.boxX(q.s, bd); if (!c.pitDone && x > -BAY.inL - 60 && x < 6) vT = Math.min(vT, Math.sqrt(BAY.v * BAY.v + 13 * Math.max(0, -x - BAY.inL))); else if (c.pitDone && x > -3 && x < BAY.outL) { vT = Math.min(vT, BAY.v + 0.6 * Math.max(0, x));
        const pz = T.pitAt(q.s); if (pz && q.d * pz.sd > pz.lout - 0.5) for (const o of race.cars) {   // (out of the box onto the lane: it waits on the apron while a car coming along the lane would pass it (from 30 m behind to 8 m ahead of it, on the lane's line), or one just ahead is still turning into its own box)
          if (o === c || !o.pitG) continue; let g = c.dist - o.dist; g = ((g % T.len) + T.len) % T.len; if (g > T.len / 2) g -= T.len;
          const ob = o.pitDone ? null : race._boxD(o), xb = ob != null ? T.boxX(q.s, ob) : null;
          if (xb != null && xb > -28 && xb < -2 && o.speed > 0.5 && g > -30 && g < 40 && o.q.d * pz.sd < pz.lout + o.m.wid * 0.5 + 0.3) { vT = 0; break; }   // (one turning into its box just ahead: until it is off the lane onto the apron, not while it creeps the last metres into its box)
          if (o.speed < 4 || (xb != null && xb > -6)) continue;
          if (g > -8 && g < 30 && Math.abs(o.q.d * pz.sd - pz.o) < 2.6) { vT = 0; break; } } } } }   // (the turn into the box and out of it: at BAY.v, the curve Race.pitStep brakes to)
    const gT = !!(c.pitG && c.aiThreat && c.aiThreat.pitG && c.aiGap < (c.aiThreat.m.len + M.len) * 0.5 && (c.aiThreat.vl < 1 || (c.aiThreat.vl < 4 && apronBound(c.aiThreat, c, race, T))));   // (a ghost on the pit road already level with a car standing at its box, or one off the lane onto the apron on its way into another box, at walking pace: on through it, not stopped in it)
    { const o = c.aiThreat, bx = !!KC && !race.pol && !c.inPit, f0 = txv('aiFol', race.cars.length > LOD.min ? LOD.fol : -1, NVK.aiFolM, c), fol = bx && f0 < 0 ? RB_FOL : f0, g0 = (o && fol >= 0 ? Math.max(M.aiGap || 3, (M.len + o.m.len) * 0.5 + fol) : (M.aiGap || 3)) + (race.slip && (c.vprof || race.vprof)[T.idx(q.s + 20 + v * 2.5)] < v - 3 ? 0.12 * v : 0); if (o && !gT && c.aiGap < g0 + 6 && Math.abs((race._tlX ? tlD(o, q.d) : o.q.d) - q.d) < (M.aiFol || 2.1)) vT = Math.min(vT, bx ? Math.max(0, Math.max(0, o.vl) + (c.aiGap - g0) * 0.8) : Math.max(0, o.vl) + Math.max(0, c.aiGap - g0) * 0.8);
      if (o && c.aiHold === o) { const g1 = Math.max(g0, (M.len + o.m.len) / 2 + 2); if (c.aiGap < g1 + 6) vT = Math.min(vT, Math.max(0, Math.max(0, o.vl) + (c.aiGap - g1) * 0.8)); } }   // (the slipstream on: a braking zone 2.5 s ahead, a time gap to the car ahead too, the tow brings it up faster; M.aiFol: a wide vehicle follows one further to its side; Trki: ravni odbijači: square ends do not nest into a car ahead, so the gap is bumper to bumper, RB_FOL at least, and a car too close drops back, never below a stop; c.aiHold: no room beside it, whatever its side: a car's length and 2 m back, dropping back from alongside)
    if (c.tfFol) { const F = c.tfFol, g = (F.o.m ? F.o.q.s : race.tf.loop ? race.tf._rs(F.o.s, q.s) : F.o.s) - q.s - M.len / 2 - F.len / 2; vT = Math.min(vT, Math.sqrt(F.vs * F.vs + 10 * Math.max(0, g - 8))); }   // (the open road: no way past yet, behind it)   // right behind someone with no gap yet: follow, don't ram (M.aiGap: the formula keeps a longer gap)
    if (race.flyOn && c.flyA !== undefined) {   // the flying start's column: each its gap to the car ahead; the player's car over the line as the countdown ends, not sooner
      const a = c.flyA, ax = a ? tlX(a) : 0; if (a && a.dist > c.dist && a.vl > 3 && !dnf(a)) vT = Math.min(vT, Math.max(0, a.vl) + (a.dist - c.dist - ax - (a.flyP ? (a.m.len + M.len) / 2 + 7 : FLY_KEEP * c.flyTg * Math.max(10, v))) * 0.45);   // (ax: its semi-trailer's tail, tlX)
      if (a && a.flyP && c === race.player && race.opts.flying - race.time <= 0.5 && a.dist > c.dist) vT = Math.min(vT, Math.max(0, a.vl) + Math.min(0, (a.dist - c.dist - ax - (a.m.len + M.len) / 2 - 7) * 0.45));   // (the last half second: handed over no faster than the car right ahead, not closing on it)   // (only behind a car really ahead and moving)
      const P = race.player; if (c.flyP && P && P.vl > 3 && !dnf(P)) vT = Math.min(vT, Math.max(0, P.vl) + 1.5 + (c.flyG0 - (c.dist - P.dist)) * 0.45);   // (the car right ahead of the player: not much further ahead of it than it started; a little room on the throttle, the two do not hold each other back)
      if (c === race.player) { const rem = race.opts.flying - race.time; if (c.dist < 0 && rem > 0.5) vT = Math.min(vT, Math.max(8, -c.dist / rem)); }   // (no braking in the last half second: handed over at its speed)
    }
    if (race.fl) {   // flags: the safety car's steady pace; slower through a yellow; the queue behind the safety car, 15 m apart; the red flag's queue
      const F = race.fl, S = F.sc, R = F.red, f = c.fl;
      if (c.sc) {
        if (!(S && S.state === 'in' && !S.pit)) vT = Math.min(vT * 0.75, 36);   // (speeding off: at full pace)
        if (S && S.red && S.state === 'out' && R && R.lead) { const h = R.lead; let g = q.s - h.q.s; g = ((g % T.len) + T.len) % T.len; vT = Math.min(vT, Math.max(6, Math.max(0, h.vl) + (55 - g) * 0.4)); }   // (the restart after a red flag: 55 m ahead of the leader on its way out of the lane or off the grid)
      }
      else if (!c.finished) {
        if (F.yel.length && race._yelAt(q.s)) vT *= 0.8;
        if (R && f && f.rq) {   // (the red flag: to the queue at RED.v, RED.vz past an incident; stopping at its head, else behind the car ahead on the road or in the lane, whatever lap it is on)
          vT = Math.min(vT, F.yel.length && race._yelAt(q.s) ? RED.vz : RED.v);
          let vq = Infinity;   // (what the queue allows: the stop at its head, the car ahead)
          if (f.rT != null && R.st !== 'go') { const e = f.rT - c.dist; vq = e > 0.3 ? Math.sqrt(7 * (e - 0.3)) : 0; }
          const a = f.ra; if (a) { const av = Math.max(0, a.vl), e = f.rg - ((a.m.len + M.len) / 2 + RED.gap + 0.4 * v); vq = Math.min(vq, e > 0 ? Math.sqrt(av * av + 7 * e) : Math.max(0, av + e * 0.8)); }
          vT = Math.min(vT, vq);
          f.rw = vq < Math.max(3, v + 1.5); f.rh = vq < 0.5 || (f.rh && vq < 2.5 && v < 1.5);   // (held back by the queue: no incident, not stuck; standing in it: on the brake, below, until the car ahead has moved off ~1 m)
        }
        else if (S && S.car && !c.inPit && !c.pitWant) {
          let gap = 1e9, a = null;
          const off = S.state === 'in' && !S.pit;   // (speeding off up the road: the field lets it go, at a steady pace)
          if (R) { if (f && f.ra && !(off && f.ra === S.car)) { a = f.ra; gap = f.rg; } }   // (the restart after a red flag: the car ahead on the road, whatever lap it is on)
          else {
            const BD = race.cars.length > BIG_FIELD && race._byDist ? race._byDist() : null;   // (a big field: up the list sorted by dist from the car on, the same one as the loop over all of them)
            if (BD) { for (let k = distFrom(BD, c.dist); k < BD.length; k++) { const o = BD[k], g = o.dist - c.dist; if (g > gap) break; if (o === c || o.finished || o.inPit || o.pitWant || dnf(o) || !(g > 0)) continue; if (g < gap || race.cars.indexOf(o) < race.cars.indexOf(a)) { gap = g; a = o; } } }   // (level: the first of race.cars)
            else for (const o of race.cars) { if (o === c || o.finished || o.inPit || o.pitWant || dnf(o)) continue; const g = o.dist - c.dist; if (g > 0 && g < gap) { gap = g; a = o; } }   // (not behind a retired car)
            const gS = S.car.dist - c.dist; if (gS > 0 && gS < gap && !off && !(S.car.pitWant && T.pitAt(S.car.q.s))) { gap = gS; a = S.car; }   // (the safety car turning into the pit lane: not any more)
          }
          if (off) vT = Math.min(vT, 0.7 * vpA);
          if (a && gap < 400) vT = Math.min(vT, Math.max(0, a.vl) + (gap - 15) * 0.45);
          vT = Math.min(vT, 46);
        }
      }
    }
    if (c.pitG && c.aiThreat && !gT) { const o = c.aiThreat, need = (o.m.len + M.len) * 0.5 + 2; if (c.aiGap < need + 8 && Math.abs(o.q.d - q.d) < (o.m.wid + M.wid) * 0.5 + 0.4) vT = Math.min(vT, Math.max(0, Math.max(0, o.vl) + (c.aiGap - need) * 0.8)); }   // (a ghost on the pit road: nothing pushes it off the car ahead, so it drops back to a car's gap behind it, never drives in it)
    if ((c.ty || c.fuel != null) && !c.isPlayer && (c.inPit || c.pitWant)) { const o = c.aiThreat; if (o && !gT && Math.abs(o.q.d - q.d) < (M.aiFol ? M.aiFol + 0.3 : 2.4)) vT = Math.min(vT, Math.sqrt(Math.max(0, o.vl) ** 2 + 10 * Math.max(0, c.aiGap - 6))); }   // (the pit lane: wait behind a car stopping at its box or pulling out)
    let thr = 0, brk = 0;
    if (v < vT - 0.8) thr = 1;
    else if (v < vT + 0.6) thr = 0.45;
    else { thr = 0; brk = clamp((v - vT) / 4.5, 0.15, 1); }
    let hand = 0;
    if (c.fl && c.fl.rh && v < 1.5) { thr = 0; brk = v > 0.6 ? 1 : 0.1; hand = 1; }   // (standing in the red flag's queue: on the brake, no creeping on part throttle; stopped, the handbrake as parkBrake: a held brake pedal at a standstill would engage reverse)
    if (c.chr && !c.isPlayer) {   // a braking zone begins (once: until back on the throttle): a car under pressure (someone right behind for 4 s) may get it wrong, the more nervous the likelier
      const ch = c.chr;
      if (brk > 0.3 && !ch.brk) {
        ch.brk = true;
        if (v > 20 && ch.press > 4 && race.chr && race.state === 'racing' && !c.inPit && !c.pitWant && !(race.fl && race._noPass(c)) && rand() < ch.err * 0.06) { ch.mist = 1.3; ch.mk = 1.1 + 0.06 * ch.err; ch.press = 0; race._chrEv('mistake', c); }
      } else if (thr > 0.4) ch.brk = false;
    }
    // don't stamp on the brakes while turning hard (trail-braking is stable: the slide is the design)
    brk *= 1 - 0.3 * Math.min(1, Math.abs(c.inSteer));
    // traction: ease off only when knocked past the planned slide
    const ab = Math.abs(c.beta);
    if (c.vl > 6) { const ex = ab - Math.abs(c.csAT || 0) - 0.12; if (ex > 0) thr *= clamp(1 - ex * 4, 0.3, 1); }
    if (c.spin > 0.05) thr *= 0.8;
    if (race.tf && v > 3 && race.tf.aeb(c)) { thr = 0; brk = 1; }   // (the open road: about to touch something ahead: stop)
    // off-track: slow down a bit & aim back
    if (c.parkS != null) {   // the race up the road is over for this car: roll up to its slot at the side of the road and stay there
      const togo = c.parkS - q.s, vP = togo > 0 ? Math.min(16, Math.sqrt(6.4 * togo)) : 0;
      thr = v < vP - 1 ? 0.6 : 0; brk = v > vP + 0.5 ? clamp((v - vP) / 3, 0.2, 1) : 0;
      if (togo < 2 && v < 0.5) c.parked = true;
      if (c.parked) { thr = 0; brk = 1; }
    }
    if (T.open && T.len - q.s < 6 + v * v / 40) { thr = 0; brk = 1; }   // open road: stop (and stay stopped) well short of the wall at the top end
    c.inThr = thr; c.inBrk = brk; c.inHand = hand;
  }

  /* ---------------------------------------------------------------------
     THE OPEN ROAD: TRAFFIC AND PEOPLE (Race opts.traffic: the duel with one rival on the open road; opts.police: the run from the
     police; an open road, Vršič). race.tf; every other race never sees any of it.
     --------------------------------------------------------------------- */
  // Vehicles: cars, vans, buses and motorbikes both ways (uphill on the right half of the road, downhill on the left, as in Slovenia; on a
  // road with def.leftHand the other way round, as in South Africa or Japan: tfSide, this.sd = -1 mirrors every lane, edge and pass),
  // cyclists at the edge of their side, most of them in training groups riding in single file. Each follows the road on a lane (s along it
  // from sample 0, d across it, + to the right looking uphill) and keeps its distance to whatever is ahead of it (the intelligent driver
  // model: the vehicles, the race cars, people on the road, a zebra crossing someone waits at or walks over; braking gently unless
  // something is about to be hit), drives calmly (50 km/h where there are sidewalks, 70 elsewhere, gently through the bends; across the
  // road smoothly, the nose never more than ~10 degrees off the road), a bus stops at its bus stops; a race car coming up fast behind
  // makes it give a little room, one coming at it on its side of the road makes it move toward its edge and sound the horn; it drives
  // round something standing in its lane when the other side is clear (indicating while it waits; a bus indicates as it leaves its stop).
  // The rules of the road (docs/promet-po-pravilih.md): a traffic signal (def.tfSignals) stops it at its stop line on red and on amber when
  // it can still stop gently; meeting a wide vehicle where the road is too narrow for both, both keep to their edges, and where they cannot
  // pass at all the one going downhill waits short of the narrow part (uphill has priority). In the run from the police a patrol car in the chase very close
  // (coming up behind within ~60 m, coming down at it within ~80 m, alongside) makes it indicate, pull over to the edge of its side and stop
  // there until they have gone by, then indicate the other way and pull back into its lane. A hard knock turns a vehicle into a loose body
  // that slides and spins to a stop (hazard lights), then it drives on if it can; a motorcyclist knocked off is thrown onto the road; a
  // cyclist hit by a race car is run over and lies dead, the bicycle knocked a few metres away. Vehicles leaving the top of the road come
  // back at the bottom and the other way round (a group of cyclists together), out of sight of the race, so the traffic stays as dense.
  // People: walkers on the sidewalks of Kranjska Gora and Jasna (alone or in groups of two to eight, two abreast; some with a dog on a
  // leash; up and down, now and then over a zebra crossing when it is safe; the traffic stops for them, the race cars do not), people
  // waiting at the bus stops, hikers at the road's edge by the huts, crossing now and then. Someone who sees a car coming at them runs (or
  // dives, when it is close) out of its path, square to it; someone a race car hits is run over (no flying: shoved along the road under
  // it) and lies there dead for good, the blood spreading round them; the car barely slows. Only the people within 420 m of a race car move.
  const TFK = [   // len, wid (m), mass (kg), desired speed (m/s: min, max), side grip in the bends (m/s^2), accel, comfortable braking (m/s^2), lane (x half width), sideways speed
    { len: 4.3, wid: 1.8, mass: 1300, v0: [13, 17.5], lat: 2.1, acc: 1.5, dec: 2.6, lane: 0.46, dl: 1.4 },     // 0 car
    { len: 5.3, wid: 2.0, mass: 2400, v0: [12, 15.5], lat: 1.85, acc: 1.1, dec: 2.4, lane: 0.48, dl: 1.2 },    // 1 van
    { len: 11.8, wid: 2.5, mass: 12500, v0: [10, 12.5], lat: 1.5, acc: 0.7, dec: 2.0, lane: 0.52, dl: 0.9 },  // 2 bus
    { len: 2.1, wid: 0.8, mass: 290, v0: [14.5, 19], lat: 2.4, acc: 2.2, dec: 3.0, lane: 0.42, dl: 1.4 },      // 3 motorbike
    { len: 1.8, wid: 0.6, mass: 90, v0: [4.2, 6.2], lat: 2.1, acc: 0.6, dec: 2.5, lane: 0, dl: 0.7 },          // 4 bicycle (uphill; downhill 2.1 x as fast; at the road's edge)
    { len: 16.5, wid: 2.55, mass: 32000, v0: [8.5, 11.5], lat: 1.5, acc: 0.45, dec: 2.0, lane: 0.53, dl: 0.55 },   // 5 a truck and its semi-trailer (Los Caracoles: def.traffic; a big vehicle as the bus, kind 2, on these figures)
    { len: 8.0, wid: 2.45, mass: 7500, v0: [11, 14.5], lat: 1.65, acc: 0.8, dec: 2.2, lane: 0.5, dl: 0.95 },   // 6 a box truck (7.5 t, no trailer: deliveries; kind 2 on these figures, no bus stops)
  ];
  const TF_PED = 75;   // kg: a person
  const TF_HIT_PEN = 5;   // s: the time penalty in the duel for running over someone on foot or on a bicycle
  const TF_VMAX = 19.4, TF_VTOWN = 13.9;   // m/s: the traffic's top speed, 70 km/h on the open road, 50 km/h in the villages
  const TF_ROW = 0.95, TF_COL = 0.6, TF_PACE = 2.6;   // m: a group on foot, the rows (two abreast) and the two side by side; a group of cyclists, one behind the other
  const TF_DOGS = [0x3a2414, 0x8a5a2b, 0xd8b070, 0x1a1a1a, 0xe8e4dc, 0x6b6b6b, 0xb04a1c];   // a dog's coat (the game draws it)
  // traffic signals on the open road (def.tfSignals: [[metres after the start line, cycle (s), offset (s), stop line (m before it)], ...]): the
  // road's own phase, green for g of the cycle, amber a s, red, then red and amber ra s before green (as in Slovenia); the traffic stops at the
  // stop line on red (and on amber when it can stop there at its comfortable braking), both ways. Traffic.sigState: 0 green, 1 amber, 2 red, 3 red and amber
  const TF_SIG = { cyc: 60, g: 0.5, a: 3, ra: 1.5, line: 8 };
  const tfSide = (T) => (T.def.leftHand ? -1 : 1);   // the side the traffic keeps to: 1 the right (uphill on the right half), -1 the left
  // a race car in the patrol car's look, in the chase (online, beg s prijatelji, docs/novosti-e.md): its lights and siren (the game:
  // polGear, roadSound), the traffic pulls over for it (Traffic._siren); driven by its player, not by the Police
  function patrolCar(c) { c.police = true; c.pol = { mode: 'chase', kind: 'car', t: 0 }; return c; }
  const tfHash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // (0..1 by an id: no draw of the traffic's random numbers)
  class Traffic {
    constructor(race, dens) {
      const T = race.track;
      this.race = race; this.T = T; this.sd = tfSide(T); this.R = rng(((race.opts.seed || 7) * 7919 + 101) >>> 0);
      // a one-way road (def.oneWay: Irohazaka): every vehicle goes up the road, on two lanes; the slower lane on the side the country drives on
      // (this.sd: the left with def.leftHand), a quarter of the cars, vans and motorbikes in the other one (v.ln: its lane's side, else its way's).
      // The endless drive on a circuit (opts.endless, this.loop: Bathurst): every vehicle goes the race's way round and round the loop, s
      // continuous (laps x the loop's length on: Track.idx wraps it; _rs, _cs), on the lanes the width has room for (v.lane, _laneD)
      this.loop = !!race.opts.endless && !T.open;
      this.ow = !!T.def.oneWay || this.loop;
      this.veh = []; this.ped = []; this.grp = []; this.t = 0; this.nid = 0;
      this.zeb = (T.def.zebras || []).map(z => ({ s: T.startS + z, want: 0, busy: 0 }));
      this.stops = (T.def.stops || []).map(([d, side]) => ({ s: T.startS + d, side }));
      this.sig = (T.def.tfSignals || []).map(([d, cyc, off, line]) => ({ s: T.startS + d, cyc: cyc || TF_SIG.cyc, off: off || 0, line: line != null ? line : TF_SIG.line }));   // (see TF_SIG)
      this.s0 = T.startS + 30; this.s1 = T.def.trafficEnd != null ? T.startS + T.def.trafficEnd : T.len - 20;   // the stretch the vehicles use: from just past the start line to the far end over the pass (def.trafficEnd: a dead end's own, metres after the start line: none on Medvode's castle road)
      // the events for the game and the police ('ped', 'bike': someone run over; 'crash'): log, in order, { n, k, c (the car), x, z } (the
      // last 24; n counts them, = ev); ev / evK / evCar / evX / evZ: the last one
      this.ev = 0; this.evK = ''; this.evCar = null; this.evX = 0; this.evZ = 0; this.log = [];
      this.cl = []; this.up = []; this.dn = []; this.hz = []; this.onRoad = [];   // (per step: the race cars; the moving vehicles of each way in order; things standing in the way; people on the road)
      this._obs = []; this._obsT = [];   // (the logs on the road, see Police.obstacles: for the AI's corridor, for the traffic's standing things)
      // where the road is one-way (def.altDn: Medvode's roundabouts, its slip road): the vehicles going the other way (dir -1) between a and b
      // (s along the road) drive their own line round, P [x, z, y, ...] from b to a, at the road's pace along it (their s moves on by the
      // stretch's share of the line's length); fade 1 / -1: out of sight at its end / from its start (hid), and past its open part (behind the fence)
      this.alts = (T.def.altDn || []).map(A => { const P = A.P, n = P.length / 3, cum = new Float32Array(n);
        for (let k = 1; k < n; k++) cum[k] = cum[k - 1] + Math.hypot(P[k * 3] - P[k * 3 - 3], P[k * 3 + 1] - P[k * 3 - 2]);
        const o = A.open || [0, 1], e = ((T.def.altHw || 2.4) + (T.def.edgeBar != null ? T.def.edgeBar : 0.4)) / Math.max(1, cum[n - 1]);   // (in sight on the lane's open part and out to the fence round its end)
        return { a: T.startS + A.a, b: T.startS + A.b, P, n, cum, L: cum[n - 1], fade: A.fade || 0, f0: o[0] > 0 ? o[0] - e : -1, f1: o[1] < 1 ? o[1] + e : 2 }; });
      this.win = this.loop ? { dens: 1, ps: 0, n: [0, 0], hit: 0 } : null;   // (the endless drive: a window of traffic round the player, see _winStep; hit: the player's touches)
      this._prof(); this._populate(dens || 1);
    }

    // the vehicles' speed along the road, both ways (a car's; a kind's own side grip scales it): calm, the bends at 2.1 m/s^2 of side grip (1.7
    // on the cobbles), 50 km/h where there are sidewalks, 70 km/h elsewhere, braking gently (1.5 m/s^2) into every slower bit ahead
    _prof() {
      const T = this.T, N = T.N, ds = T.ds, up = new Float32Array(N), dn = new Float32Array(N), L = this.loop, top = L ? EN.vTop : TF_VMAX, lat = L ? 2.1 * EN.lat : 2.1;   // (the loop: up to 110 km/h, the bends a little brisker)
      for (let i = 0; i < N; i++) {
        const ak = Math.max(Math.abs(T.k[i]), 1e-4), town = T.walk && (T.walk[0][i] > 0.5 || T.walk[1][i] > 0.5);
        up[i] = dn[i] = Math.min(town ? TF_VTOWN : top, Math.sqrt((T.settAt && T.settAt[i] ? 1.7 : lat) / ak));
        if (T.wa && T.wa[i] < 2.3) up[i] = dn[i] = Math.min(up[i], 8.5);   // (a lane-and-a-half road: ~30 km/h, passing each other with care)
      }
      if (L) { for (let n = 2 * N - 1; n >= 0; n--) { const i = n % N, j = (i + 1) % N; up[i] = Math.min(up[i], Math.sqrt(up[j] * up[j] + 3 * ds)); } dn.set(up); this.vp = [dn, up]; return; }   // (round the loop twice: over the line too)
      for (let i = N - 2; i >= 0; i--) up[i] = Math.min(up[i], Math.sqrt(up[i + 1] * up[i + 1] + 3 * ds));
      for (let i = 1; i < N; i++) dn[i] = Math.min(dn[i], Math.sqrt(dn[i - 1] * dn[i - 1] + 3 * ds));
      this.vp = [dn, up];
    }
    sigState(S) { const u = ((this.t + S.off) % S.cyc + S.cyc) % S.cyc, g = S.cyc * TF_SIG.g; return u < g ? 0 : u < g + TF_SIG.a ? 1 : u < S.cyc - TF_SIG.ra ? 2 : 3; }   // (TF_SIG: 0 green, 1 amber, 2 red, 3 red and amber)
    _dn(dir) { return this.T.def.descent ? dir > 0 : dir < 0; }   // a cyclist riding downhill: against the road's way, or along it on a descent (def.descent: Sa Calobra)
    _vpAt(v) { return Math.min(this.loop ? EN.vTop : TF_VMAX, this.vp[v.dir > 0 ? 1 : 0][this.T.idx(v.s)] * Math.sqrt(TFK[v.p].lat / 2.1)) * (v.kind === 4 && this._dn(v.dir) ? 0.8 : 1); }
    _lane(v) { if (this.loop) return this._laneD(v.s, v.lane, v.p); const w = this.T.wS(v.s), sd = v.ln || v.dir * this.sd; return v.kind === 4 ? sd * (w - 0.7) : sd * w * TFK[v.p].lane; }
    // the loop: its lanes there (2; 3 where the asphalt is EN.lane3 m or more from the middle to the edge), lane l's middle across the road for
    // a vehicle of figures p (0: the one on the side the country drives on, the slower one; the higher ones toward the other side)
    _nl(s) { return this.T.wS(s) >= EN.lane3 ? 3 : 2; }
    _laneD(s, l, p) { const w = this.T.wS(s), n = w >= EN.lane3 ? 3 : 2; return this.sd * w * (1 - (2 * Math.min(l, n - 1) + 1) / n) * 2 * TFK[p].lane; }
    // the loop: s (a race car's, Track.query's: on one lap) the nearest to ref along the loop (the vehicles' continuous s); a race car's s
    // so, near the player's (the window's ps)
    _rs(s, ref) { const L = this.T.len; return s + L * Math.round((ref - s) / L); }
    _cs(c) { return this.loop ? this._rs(c.q.s, this.win.ps) : c.q.s; }
    _edge(v) { const sg = v.ln || v.dir * this.sd, T = this.T; let e = T.wS(v.s) - (v.kind === 4 ? 0.35 : v.wid / 2 + 0.3);   // (pulled over: the asphalt's edge of its side, less half its width and 0.3 m; a bicycle right at the edge)
      const po = T.def.pullOff; if (po && v.kind !== 4) { const i = T.idx(v.s), bar = (sg > 0 ? T.br[i] : T.bl[i]) - v.wid / 2 - 0.4; e = Math.max(e, Math.min(e + po, bar)); }   // (def.pullOff: a narrow road's, onto the shoulder that far, short of the barrier)
      return sg * e; }

    // the vehicles (uphill one every ~290 m, downhill one every ~250 m; a one-way road: one every ~200 m, all going up; one in 14 a bus, one in 6 a van, one in 12 a motorbike, one in 25 a box truck, or the road's own
    // mix, def.traffic [car, van, bus, motorbike, truck, box truck (optional)]: Los Caracoles' trucks; the cyclists every ~2.4 km each way (def.traffic.bike: a cyclist every so many metres instead of
    // ~650; 0: none, Ngorongoro's crater), a quarter of them alone, the rest training groups of 3-7 in single file; the first 180 m past the start line
    // clear of uphill traffic) and the people (def.traffic.foot 0: nobody on foot by the road, Ngorongoro's: the animals')
    _populate(dens) {
      if (this.win) return this._winPool();   // (the endless drive: its own pool, parked until the window needs it)
      const T = this.T, R = this.R, CO = this.race.opts.tfCars, M = CO ? { mix: CO } : T.def.traffic, PK = [0, 1, 2, 3, 5, 6];   // (opts.tfCars: a special mission's own mix [car, van, bus, motorbike, truck, box truck], no bicycles and nobody on foot)
      for (const dir of this.ow ? [1] : [1, -1]) {
        const a = dir > 0 ? T.startS + 180 : this.s0 + 60, L = this.s1 - 30 - a, n = Math.max(1, Math.round(L / (dir > 0 ? (this.ow ? 200 : 290) : 250) * dens)), nb = M && M.bike === 0 ? 0 : Math.max(1, Math.round(L / (2400 * (M && M.bike ? M.bike / 650 : 1)) * dens));
        for (let k = 0; k < n; k++) { const u = R();
          if (M) { let q = 0, c = M.mix[0]; while (q < M.mix.length - 1 && u >= c) c += M.mix[++q]; const p = PK[q]; this._veh(dir, p >= 5 ? 2 : p, a + (k + 0.15 + 0.7 * R()) * L / n, p); }   // (a truck, a box truck: kind 2 on its own figures)
          else { const p = u < 0.07 ? 2 : u < 0.24 ? 1 : u < 0.32 ? 3 : u < 0.36 ? 6 : 0; this._veh(dir, p === 6 ? 2 : p, a + (k + 0.15 + 0.7 * R()) * L / n, p); } }
        for (let k = 0; k < nb && !CO; k++) {
          const s = a + (k + 0.1 + 0.8 * R()) * L / nb, m = R() < 0.25 ? 1 : 3 + Math.floor(R() * 5), g = m > 1 ? { m: [] } : null;
          for (let i = 0; i < m; i++) { const v = this._veh(dir, 4, s - dir * i * TF_PACE);
            if (g) { v.grp = g; v.gi = i; if (i) { v.v0 = g.m[0].v0 * 1.08; v.v = g.m[0].v; } g.m.push(v); } }   // (the ones behind a little keener: they keep up)
        }
      }
      if (CO || (M && M.foot === 0)) return;
      // walkers on the sidewalks (alone or in groups, one every ~30 m of each side), walking their stretch up and down
      if (T.walk) for (const [a, b, sd] of T.def.walks || []) for (const side of sd ? [sd] : [-1, 1]) {
        const a0 = T.startS + a + 6, a1 = T.startS + b - 6;
        for (let s = a0 + R() * 20; s < a1; s += 45 + R() * 68) this._crowd(R() < 0.1 ? 2 : 0, s, side, a0, a1, 0);
      }
      // people waiting at the bus stops
      for (const st of this.stops) { const n = 1 + Math.floor(R() * 2.6); for (let k = 0; k < n; k++) { const p = this._ped(R() < 0.45 ? 1 : 0, st.s + (R() - 0.5) * 5, st.side, 'stop'); p.a0 = p.a1 = p.s; } }
      // hikers at the road's edge by the huts and the chapel (their stretch 250 m around it; they cross now and then), a few on the long stretches
      const huts = T.names.filter(q => /dom|koča|kapelica|Vršič|Jasna|deklica|Mirador|Portillo|Mirante|Cascata|Razgled/i.test(q.n)).map(q => T.startS + q.d);   // (Los Caracoles: the viewpoint, Portillo; Serra do Rio do Rastro: the waterfall, the viewpoint; Moki Dugway: the viewpoint)
      for (const s0 of huts) for (let k = 0; k < 2; k++) this._crowd(1, s0 + (R() - 0.5) * 220, R() < 0.5 ? 1 : -1, s0 - 125, s0 + 125, 1, 6);
      for (let s = T.startS + 2300; s < T.finishS - 200; s += 700 + R() * 700) this._crowd(1, s, R() < 0.6 ? 1 : -1, s - 400, s + 400, 1, 4);
    }
    // people walking together (or one alone: about a third): their number (two in ten pairs, the rest three to eight), two abreast in rows
    // behind the first; a group or someone alone with a dog now and then (15 % of the locals, 10 % of the hikers)
    _crowd(kind, s, side, a0, a1, hike, most) {
      const R = this.R, u = R(), n = Math.min(most || 8, u < 0.35 ? 1 : u < 0.65 ? 2 : u < 0.77 ? 3 : u < 0.87 ? 4 : 5 + Math.floor(R() * 4));
      const g = n > 1 ? { m: [], s, pdir: R() < 0.5 ? 1 : -1, v: (hike ? 1.05 : 1.15) + R() * 0.25, side, a0, a1, rows: Math.ceil(n / 2), flip: false, t: R() * 5, zc: -1, hike } : null;
      for (let i = 0; i < n; i++) {
        const p = this._ped(i && R() < 0.2 ? 2 : kind, s, side, 'walk'); p.a0 = a0; p.a1 = a1; p.hike = hike;
        if (g) { p.grp = g; p.gi = i; p.row = i >> 1; p.col = i & 1; p.pdir = g.pdir; p.v = g.v; p.s = s - g.pdir * p.row * TF_ROW; p.d = p.dT = this._pedLane(p); this._pedPose(p); g.m.push(p); }
      }
      if (g) this.grp.push(g);
      const own = g ? g.m[0] : this.ped[this.ped.length - 1];
      if (own.kind !== 2 && R() < (hike ? 0.1 : 0.15)) own.dog = { x: own.x, z: own.z, y: own.y, h: own.h, v: 0, t: 0, ph: R() * 6.3, jt: 0, sit: 0, sz: 0.75 + R() * 0.45, col: TF_DOGS[Math.floor(R() * TF_DOGS.length)] };
    }
    _veh(dir, kind, s, p) {   // p: the figures of the vehicle (TFK; its kind's own unless a truck)
      if (p == null) p = kind;
      const K = TFK[p], R = this.R;
      const v = { id: ++this.nid, kind, p, dir, s, d: 0, dT: 0, v: 0, v0: lerp(K.v0[0], K.v0[1], R()) * (kind === 4 && this._dn(dir) ? 2.1 : 1), len: K.len, wid: K.wid, mass: K.mass,
        col: R(), st: 0, t: 0, x: 0, y: 0, z: 0, h: 0, vx: 0, vz: 0, w: 0, i: 0, k: 0, brake: false, horn: 0, off: false, q: { i: -1 }, stopT: 0, stopS: -1, wait: 0, pass: null, rider: null, lean: 0,
        sv: 0, acc: 0, gap: 1e9, sdT: 0, sdD: 0, yl: 0, yS: 0, yT: 0, ind: 0, nc: 0, grp: null, gi: 0 };   // (sv: its sideways speed; sdT, sdD: moving over from one alongside; yl: pulling over for the police (1), back into the lane (2), yS the stop, yT the wait; ind: the indicator, -1 / 1 across the road; nc: no contact for a moment after a knock)
      if (this.loop) { const V = EN.v[p]; v.v0 = lerp(V[0], V[1], R()) / 3.6; v.lane = 0; v.lcT = 1 + 2 * R(); v.lcW = 0; v.lcTo = -1; v.sb = 0; v.sbT = 1 + 2 * R(); }   // (the loop: 60-110 km/h by its kind; lcT, sbT: the next look for a lane change, a sudden braking; lcW: indicating before it moves over to lcTo; sb: braking hard that long)
      else if (this.ow) v.ln = kind === 4 || kind === 2 || R() < 0.75 ? this.sd : -this.sd;
      v.d = v.dT = this._lane(v); v.v = Math.min(v.v0, this._vpAt(v)) * 0.85; this._pose(v, 0);
      this.veh.push(v); return v;
    }
    _ped(kind, s, side, st) {   // kind: 0 a local, 1 a hiker, 2 a child, 3 a rider thrown off a bicycle or a motorbike
      const R = this.R, p = { id: ++this.nid, kind, s, d: 0, side, pdir: R() < 0.5 ? 1 : -1, v: (kind === 1 ? 1.1 : kind === 2 ? 0.95 : 1.2) + R() * 0.3, st, t: R() * 5,
        x: 0, y: 0, z: 0, h: 0, vx: 0, vz: 0, vy: 0, look: R(), re: 0.14 + R() * 0.26, fear: 0, fx: 0, fz: 0, fsd: 0, ft: 0, dive: 0, dd: 0, a0: s, a1: s, zi: -1, zc: -1, dT: 0,
        roll: 0, spin: 0, q: { i: -1 }, hike: 0, off: false, xT: 0, grp: null, gi: 0, row: 0, col: 0, dog: null, bl: 0, bt: 0 };   // (grp: the group they walk with, their row and side in it; bl: the blood round them, bt its time)
      p.d = p.dT = this._pedLane(p); this._pedPose(p); this.ped.push(p); return p;
    }
    // where a person walks across the road: in the middle of the sidewalk (a little to one side; a group two abreast), else on the shoulder
    // just off the asphalt; always between the asphalt's edge and the barrier
    _pedLane(p) {
      const T = this.T, i = T.idx(p.s), wk = T.walk ? T.walk[p.side > 0 ? 1 : 0][i] : 0, bar = (p.side > 0 ? T.br[i] : T.bl[i]) - 0.35;
      const w = T.wAt(i), d = p.grp ? (wk > 0.6 ? w + Math.max(0.4, wk * (p.col ? 0.62 : 0.3)) : w + 0.35 + p.col * TF_COL) : wk > 0.6 ? w + wk * (0.35 + 0.3 * p.look) : w + 0.45 + p.look * 0.5;
      return p.side * Math.max(w + 0.3, Math.min(d, bar));
    }
    _pedPose(p) {   // on its lane: x, z, y and heading from s and d
      const T = this.T, N = T.N, f = clamp(p.s / T.ds, 0, N - 1.001), i = Math.floor(f), j = i + 1, t = f - i;
      const nx = T.nx[i] + (T.nx[j] - T.nx[i]) * t, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * t;
      p.x = T.px[i] + (T.px[j] - T.px[i]) * t + nx * p.d; p.z = T.pz[i] + (T.pz[j] - T.pz[i]) * t + nz * p.d; p.y = T.hy ? T.hy[i] + (T.hy[j] - T.hy[i]) * t : 0;
      if (T.relief) p.y += T.bankAt(p.s, p.d, _bk).dy;   // (on the road's own relief across, as the vehicles below)
    }
    // a vehicle on its lane: x, z, y, heading and velocity from s, d, its speed and dd (its sideways speed this step)
    _altOf(v) { if (v.dir > 0 || v.st !== 0) return null; for (const A of this.alts) if (v.s >= A.a && v.s <= A.b) return A; return null; }
    _pose(v, dd) {
      const A = this.alts.length ? this._altOf(v) : null;
      if (A) {   // on its own line round (def.altDn): along it by the stretch's share, across it by how far it is off its lane
        const T = this.T, f = clamp((A.b - v.s) / (A.b - A.a), 0, 1), m = f * A.L, cum = A.cum, P = A.P; let k = 0, hi = A.n - 1;
        while (hi - k > 1) { const md = (k + hi) >> 1; if (cum[md] <= m) k = md; else hi = md; }
        const u = (m - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]), x0 = P[k * 3], z0 = P[k * 3 + 1], x1 = P[k * 3 + 3], z1 = P[k * 3 + 4], l = Math.hypot(x1 - x0, z1 - z0) || 1, tx = (x1 - x0) / l, tz = (z1 - z0) / l;
        const e = -(v.d - this._lane(v));   // (to the right of its own way)
        v.x = x0 + (x1 - x0) * u - tz * e; v.z = z0 + (z1 - z0) * u + tx * e; v.y = P[k * 3 + 2] + (P[k * 3 + 5] - P[k * 3 + 2]) * u;
        v.vx = tx * v.v; v.vz = tz * v.v; v.i = T.idx(v.s); v.h = Math.atan2(tz, tx); v.alt = 1;
        v.hid = (A.fade > 0 && f > 0.93) || (A.fade < 0 && f < 0.07) || f < A.f0 || f > A.f1 ? 1 : 0;   // (out of sight at a fading end, and behind the fence past the lane's open part)
        return;
      }
      v.alt = 0; v.hid = 0;
      const T = this.T, N = T.N; let f = v.s / T.ds; if (this.loop) { f %= N; if (f < 0) f += N; } else f = clamp(f, 0, N - 1.001);   // (the loop: on round it, over the line to the first sample)
      const i = Math.min(N - 1, Math.floor(f)), j = i + 1 < N ? i + 1 : 0, t = f - i;
      const nx = T.nx[i] + (T.nx[j] - T.nx[i]) * t, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * t, tx = T.tx[i] + (T.tx[j] - T.tx[i]) * t, tz = T.tz[i] + (T.tz[j] - T.tz[i]) * t;
      v.x = T.px[i] + (T.px[j] - T.px[i]) * t + nx * v.d; v.z = T.pz[i] + (T.pz[j] - T.pz[i]) * t + nz * v.d; v.y = T.hy ? T.hy[i] + (T.hy[j] - T.hy[i]) * t : 0;
      if (T.relief) v.y += T.bankAt(v.s, v.d, _bk).dy;   // (a road with its own relief across, def.cross: on its surface, in a hollow or on a ridge as the cars are)
      v.vx = tx * v.v * v.dir + nx * dd; v.vz = tz * v.v * v.dir + nz * dd; v.i = i;
      v.h = v.v > 0.4 ? Math.atan2(v.vz, v.vx) : Math.atan2(tz * v.dir, tx * v.dir);
    }
    _event(k, c, x, z) {
      this.ev++; this.evK = k; this.evCar = c; this.evX = x; this.evZ = z;
      this.log.push({ n: this.ev, k, c, x, z }); if (this.log.length > 24) this.log.shift();
    }

    step(dt) {
      const race = this.race, cl = this.cl; cl.length = 0;
      for (const c of race.cars) if (!c.net) { cl.push(c); if (c.tl && !c.tl.fall && c.tl.q.i >= 0) cl.push(c.tl); const R2 = c.tl && c.tl.next; if (R2 && !R2.fall && R2.q.i >= 0) cl.push(R2); } else if (this.net) cl.push(c);   // (a semi-trailer as a race car of its own: followed, run into, kept clear of) (online, beg s prijatelji (net): the friends' cars too, as their phones send them: the traffic makes way for them, pulls over for the friend's patrol car, they knock it; it never moves them)
      if (race.pol) for (const c of race.pol.cars) cl.push(c);
      this.t += dt;
      if (this.win) this._winStep();
      this._order();
      for (const v of this.veh) { if (v.off) this._recycle(v); else if (v.st === 0) this._drive(v, dt); else this._loose(v, dt); if (v.horn > 0) v.horn -= dt; }
      for (const v of this.veh) if (!v.off && v.st === 1) for (const o of this.veh) if (o !== v && !o.off) this._bump(v, o);   // (a loose body against the others)
      this._groups(dt);
      this._people(dt);
      for (const c of cl) { for (const v of this.veh) if (!v.off && !v.hid) this._hitVeh(c, v); }
      this._hitPeds();
    }
    // the moving vehicles of each way in order along the road, and the things standing in the way (wrecks, people on the road)
    _order() {
      const up = this.up, dn = this.dn, hz = this.hz, T = this.T; up.length = dn.length = hz.length = 0;
      for (const v of this.veh) { if (v.off) continue; if (v.st === 0) (v.dir > 0 ? up : dn).push(v); else hz.push(v); }
      if (this.race.pol) for (const o of this.race.pol.obstacles(this._obsT)) hz.push(o);   // (the logs let go across the road: the traffic stops before them)
      up.sort((a, b) => a.s - b.s); dn.sort((a, b) => b.s - a.s);
      for (let k = 0; k < up.length; k++) up[k].k = k; for (let k = 0; k < dn.length; k++) dn[k].k = k;
      const R = this.onRoad; R.length = 0;
      for (const p of this.ped) if (!p.off && Math.abs(p.d) < T.wS(p.s) + 0.4 && p.st !== 'walk' && p.st !== 'stop') R.push(p);
    }
    // a patrol car with its lights and siren on after someone (the chase; not one in the traffic's way at a roadblock, not the van)
    _siren(c) { return !!(c.police && c.pol && c.pol.mode === 'chase' && !c.locked && c.pol.kind !== 'van' && !(c.pol.stub && c.pol.stub.wait) && !(c.q.k >= 0 && c.q.deep)); }   // (one waiting down a side road, or deep in one: nothing to pull over for on the road)

    // one vehicle on its lane: what is ahead of it, its speed (IDM), its place across the road (lane, pulling over, dodging, going round)
    _drive(a, dt) {
      const T = this.T, K = TFK[a.p], dir = a.dir, L = dir > 0 ? this.up : this.dn, k = L[a.k] === a ? a.k : L.indexOf(a), hw = a.wid / 2, sd = a.ln || dir * this.sd;   // (sd: its own side of the road, -1 / 1 across it; a one-way road: the side of its lane, a.ln)
      let gap = 1e9, lv = 0, lead = null, still = false, pace = false, onc = false;
      const cand = (g, vs, o, st, oc) => { if (g < gap) { gap = g; lv = vs; lead = o; still = st; pace = false; onc = !!oc; } };
      const over = (d, w) => Math.abs(d - a.d) < (w + a.wid) / 2 + 0.25, lp = this.loop, ovT = (d, w) => Math.abs(d - a.dT) < (w + a.wid) / 2 + 0.25;   // (the loop: one moving over into its lane, or into whose lane it moves, in its way already)
      for (let j = k + 1; j < L.length; j++) { const b = L[j], g = (b.s - a.s) * dir - (a.len + b.len) / 2; if (g > 160) break; if (g < 0 && a.grp && b.grp === a.grp && a.grp.m.indexOf(b) > a.grp.m.indexOf(a)) continue; if (over(b.d, b.wid) || (lp && (over(b.dT, b.wid) || ovT(b.d, b.wid)))) { cand(g, b.v, b, false); pace = !!a.grp && b.grp === a.grp; break; } }   // (one of its own group on top of it, behind it in the line (a group bunched up to a stop): not in its way, else each waits for the other for good)
      for (const b of this.hz) { const g = (b.s - a.s) * dir - (a.len + b.len) / 2; if (g > -1 && g < 160 && over(b.d, b.wid)) cand(g, 0, b, true); }
      if (this.race.pol) { const hs = this.race.pol.holdAt(a, dt); if (hs > -1e8) { const g = (hs - a.s) * dir - a.len / 2; if (g > -2 && g < 160) cand(Math.max(0, g), 0, null, false); } }   // (the traffic checkpoint: stopped at the officer, waved on in turn)
      if (this.race.pol) for (const pc of this.race.pol.cars) if (pc.pol.block && pc.pol.mode === 'park') { const g = (pc.q.s - a.s) * dir - a.len / 2 - 80; if (g > -6 && g < 160) cand(Math.max(0, g), 0, pc, false); }   // (a roadblock ahead: the police hold the traffic ~80 m before it, both ways: room to drive round it)
      if (this.race.pol) for (const sp of this.race.pol.spikes) if (sp.on) { const g = (sp.s - a.s) * dir - a.len / 2 - 60; if (g > -6 && g < 160) cand(Math.max(0, g), 0, null, false); }   // (a spike strip laid: held ~60 m before it, both ways: its gap stays clear)
      if (!a.alt) for (const p of this.onRoad) { const g = (p.s - a.s) * dir - a.len / 2 - (p.len || 1) / 2; if (g > -0.5 && g < 60 && over(p.d, p.wid || 0.8)) cand(g, 0, p, p.st !== 'cross' && p.st !== 'xcross' && p.st !== 'flee'); }
      // the race cars: one coming up fast close behind makes it give a little room; one coming at it on its side, due within 3 s, makes it
      // move toward its edge and sound the horn; one alongside, a little away from it once (no sliding away from it all along). The
      // police very close with their sirens (see _yield): over to the edge and stop
      if (this.loop) this._whim(a, lead, gap, dt);   // (the loop: a lane change, a sudden braking)
      let dT = this._lane(a), fromBehind = false, horn = false, side = 0, pol = 0, pre = 0;   // (pre: indicating before it moves over: out of a bus stop, round something)
      if (!a.alt) for (const c of this.cl) {   // (one on its own line round: not on the road the race cars drive)
        const g = (this._cs(c) - a.s) * dir, cw = c.m.wid, vs = (c.vx * T.tx[c.q.i] + c.vz * T.tz[c.q.i]) * dir, al = (a.len + c.m.len) / 2;
        if (g - al > -0.5 && g < 160 && over(c.q.d, cw)) { if (vs < -1) cand(g - al, 0, c, false, true); else cand(g - al, vs, c, Math.abs(vs) < 0.5 && c.speed < 0.5); }   // (one coming at it in its lane: as if standing there, no panic: it is theirs to get out of the way)
        else if (Math.abs(g) < al + 1 && Math.abs(c.q.d - a.d) < (cw + a.wid) / 2 + 0.8) side = a.d > c.q.d ? 1 : -1;
        if (g > 0 && vs < -3 && Math.abs(c.q.d - a.d) < (cw + a.wid) / 2 + 0.3 && (g - al) / (a.v - vs) < 3) horn = true;
        if (g < 0 && g > -25 && vs > a.v + 3 && Math.abs(c.q.d - a.d) < 2.4 && a.kind !== 4) fromBehind = this.loop ? (c.q.d > a.d ? -1 : 1) : true;   // (the loop: away from it, whichever side it comes by)
        if (this._siren(c)) {   // (2: pull over / keep waiting; 1: still close behind it, keep waiting)
          if (Math.abs(g) < al + 3 || (g < 0 && g > -60 && vs > a.v + 1) || (g < 0 && g > -150 && vs > a.v + 2 && -g / (vs - a.v) < 5) || (g > 0 && g < 80 && vs < -2)) pol = 2;
          else if (g < 0 && g > -40) pol = Math.max(pol, 1);
        }
      }
      if (horn) dT = a.d + sd * Math.min(1.5, Math.max(0, sd * this._edge(a) - sd * a.d));   // (toward its edge, not all the way)
      else if (fromBehind) dT += (fromBehind === true ? sd : fromBehind) * 0.4;
      if (side && !(a.sdT > 0)) { a.sdT = 1; a.sdD = a.d + side * 0.5; }
      if (a.sdT > 0) { a.sdT -= dt; dT = a.sdD; }
      // a traffic signal ahead (TF_SIG): on red, and on amber when it can still stop at its comfortable braking, it stops at the stop line
      if (!a.alt) for (const S of this.sig) { const g = (S.s - a.s) * dir - S.line - a.len / 2; if (g < -0.5 || g > 120) continue; const st = this.sigState(S);
        if (st >= 2 || (st === 1 && g > a.v * a.v / (2 * K.dec) + 1)) cand(Math.max(0, g), 0, S, false); }
      // meeting one coming the other way on a narrow road (two ways; not on its own line round): within 50 m, where their lanes leave less than
      // ~1 m between them, both keep to their edges; where even that leaves less than 0.4 m (the narrow bit), the one going downhill gives way
      // (on a level road the one going down the road's way, dir -1): it stops before the narrow bit (or where it is, inside it) at its edge
      // until the other has gone by, braking gently; the other comes through it slowly (meet 2). No indicator for keeping to the edge
      let meet = 0;
      if (!this.ow && !a.alt && a.kind !== 4) { const O = dir > 0 ? this.dn : this.up, po = T.def.pullOff || 0;
        const out = (x) => { const ed = this._edge(a); return sd * ed > sd * x ? ed : x; };   // (toward its edge, never in from its lane)
        for (const b of O) { if (b.off || b.st !== 0 || b.alt || b.kind === 4) continue; const g = (b.s - a.s) * dir - (a.len + b.len) / 2; if (g < -1 || g > 90) continue;
          const need = a.wid + b.wid + 0.4; let tight = false, uN = -1;
          for (let u = 0; u <= g + a.len / 2; u += 4) { const w = T.wS(a.s + dir * u); if (2 * w - 0.6 < need + 1) tight = true; if (2 * (w + po) - 0.6 < need) { uN = u; break; } }
          if (!tight) continue; if (g < 50) { dT = out(dT); meet = Math.max(meet, 1); }
          if (uN < 0) continue;
          const hA = T.hy[T.idx(a.s)], hB = T.hy[T.idx(b.s)], down = Math.abs(hA - hB) > 0.5 ? hB < hA : dir < 0;
          if (down) { dT = out(dT); meet = Math.max(meet, 1); cand(Math.max(0, uN - a.len / 2 - 3), 0, b, false, true); } else if (g < 40) meet = 2; } }
      // a zebra crossing someone waits at or walks over: stop before it; a bus: its bus stops (2 m past, at the edge, 6 s)
      if (!a.alt) for (const z of this.zeb) { if (!(z.want + z.busy)) continue; const g = (z.s - a.s) * dir - 3.5 - a.len / 2; if (g > -0.5 && g < 50) cand(g, 0, z, false); }
      if (a.kind === 2 && a.p === 2) for (const st of this.stops) if (st.side === sd && st.s !== a.stopS) { const g = (st.s - a.s) * dir - a.len / 2; if (g > -1 && g < 70) { cand(Math.max(0, g), 0, st, false); dT = sd * (T.wS(a.s) - hw - 0.2);
        if (g < 4 && a.v < 0.4) { a.stopT += dt; if (a.stopT > 6) { a.stopS = st.s; a.stopT = 0; } else if (a.stopT > 4) pre = -sd; } } }   // (its last 2 s at the stop: indicating out into its lane)
      const yld = this._yield(a, pol, dt); if (yld) { dT = this._edge(a); a.pass = null; }
      // going round something standing in its lane (a wreck, a car pulled up): when it has waited 2 s and the other half is clear 90 m ahead
      if (a.pass) { const o = a.pass, os = o.m ? this._cs(o) : o.s, od = o.m ? o.q.d : o.d, ow = o.m ? o.m.wid : o.wid || 0.8, ol = o.m ? o.m.len : o.len || 0.6;
        if ((a.s - os) * dir > (a.len + ol) / 2 + 3 || o.off || (a.t += dt) > 20) { a.pass = null; a.t = 0; } else dT = od - sd * (ow / 2 + hw + 0.6); }
      else if ((still || (lead && lead.kind === 2 && lead.stopT > 0)) && lead && gap < 12 && a.v < 0.5 && !a.yl && (a.wait += dt) > 2) {   // (a wreck, a race car standing, a bus at its stop)
        let clear = true; const other = dir > 0 ? this.dn : this.up;
        for (const b of other) { const g = (b.s - a.s) * dir; if (g > -10 && g < 90) { clear = false; break; } }
        for (const c of this.cl) if (c !== lead) { const g = (this._cs(c) - a.s) * dir; if (g > -10 && g < 60 && c.q.d * sd < 0.5) { clear = false; break; } }
        if (clear) { a.pass = lead; a.wait = 0; a.t = 0; }
      } else if (!still) a.wait = 0;
      if (!a.pass && a.wait > 0.8 && !a.yl) pre = -sd;   // (waiting behind something standing in its lane: indicating toward the other half before it goes round)
      if (a.pass && lead === a.pass) { gap = 1e9; lv = 0; }
      // speed: the intelligent driver model toward the road's speed and its own; braking at most its comfortable rate unless it takes more
      // not to hit what is ahead (then up to 9 m/s^2); something standing: it stops ~6 m short (room to drive round it); a group of
      // cyclists: a paceline, ~1 m behind the wheel ahead
      let vDes = Math.max(0.5, Math.min(a.v0, this._vpAt(a)));
      if (meet === 2) vDes = Math.min(vDes, 6);   // (through a narrow bit with one waiting for it: slowly)
      if (pace) { vDes = Math.max(vDes, Math.min(a.v0 * 1.2, lead.v)); vDes = Math.min(vDes * 1.25, vDes + Math.max(0, gap - 0.4 - 0.15 * a.v) * 0.25); }   // (one of a group: on the wheel ahead, as quick as it (not the bend's own pace); dropped back a little: a little quicker, up to it again)
      const KA = K.acc * (a.kind === 4 && this._dn(dir) ? 2 : 1) * (pace && gap > 0.6 + 0.15 * a.v ? 1.5 : 1);   // (a bicycle downhill: the slope pulls it; one of a group dropped back: pedalling harder)
      let acc = KA * (1 - Math.pow(a.v / vDes, 4)), lim = K.dec;
      if (gap < 1e8) { const dv = a.v - lv, ss = (pace ? 0.4 : still ? 6 : 2.5) + Math.max(0, a.v * (pace ? 0.15 : 1.1) + a.v * dv / (2 * Math.sqrt(K.acc * K.dec)));
        acc -= K.acc * (ss / Math.max(0.3, gap)) ** 2;
        if (dv > 0 && !onc) lim = Math.max(lim, Math.min(9, 1.2 * dv * dv / (2 * Math.max(0.3, gap - (pace ? 0.2 : 1))))); }
      acc = clamp(acc, -lim, KA);
      if (a.sb > 0) acc = Math.min(acc, -EN.sbDec);   // (the loop: braking suddenly, hard)
      if (yld) { const D = (a.yS - a.s) * dir - a.len / 2; acc = Math.min(acc, D > 0.2 ? -a.v * a.v / (2 * D) : -3.5); }   // (pulling over: an even, gentle braking to the stop)
      const ak = a.alt ? this._altOf(a) : null;   // (on its own line round: s on by the stretch's share of the line)
      a.v = Math.max(0, a.v + acc * dt); a.brake = acc < -0.8 || a.v < 0.3; a.s += dir * a.v * dt * (ak ? (ak.b - ak.a) / ak.L : 1); a.acc = acc; a.gap = gap;
      if (horn && a.horn <= 0 && a.kind !== 4) a.horn = 1.2;
      // across the road: smoothly toward its place (the sideways speed builds and eases off at 1.5 m/s^2, at most 0.18 x its speed: the nose
      // never more than ~10 degrees off the road; 0.45 x going round something), so it never slides sideways; the indicator while it moves
      // over (or waits pulled over)
      const wa = T.wS(a.s); a.dT = clamp(dT, -wa + hw + 0.05, wa - hw - 0.05);
      const e = a.dT - a.d, cap = Math.min(K.dl, a.v * (a.pass ? 0.45 : 0.18)), want = Math.sign(e) * Math.min(cap, Math.sqrt(2 * Math.abs(e)), 2 * Math.abs(e));
      a.sv += clamp(want - a.sv, -1.5 * dt, 1.5 * dt); a.sv = clamp(a.sv, -cap, cap);
      const dd = a.sv * dt; a.d += dd;
      a.ind = a.kind === 4 ? 0 : a.yl === 1 ? sd : a.lcW > 0 ? Math.sign(this._laneD(a.s, a.lcTo, a.p) - a.d) : Math.abs(e) > 0.6 && !meet ? Math.sign(e) : pre;   // (the loop: indicating before it moves over; pre: before it pulls out)
      a.lean += ((a.kind >= 3 ? -clamp(a.v * a.v * T.k[a.i] * dir / 9.8, -0.6, 0.6) : 0) - a.lean) * Math.min(1, dt * 4);   // (two wheels lean into the bends)
      this._pose(a, a.sv);
      if (!this.loop && (a.s > this.s1 || a.s < this.s0)) this._recycle(a);
    }
    // pulling over for the police (the run from them): pol 2 a patrol car in the chase very close (coming up behind within ~60 m and faster,
    // or due within 5 s; coming down at it within ~80 m; alongside), 1 one still within 40 m behind it. It indicates toward its edge, brakes
    // evenly (3.5 m/s^2 at most) to a stop there (yS: far enough on to get over to the edge at its calm sideways pace) and waits; stopped,
    // 1.5-3 s after the last of them has gone by (none close behind it, none coming) and with nobody about to drive into it from behind, it
    // indicates the other way and pulls back into its lane (yl 2) -> true while it pulls over or waits
    _yield(a, pol, dt) {
      if (!a.yl && pol === 2) { a.yl = 1; a.yS = a.s + a.dir * (a.len / 2 + Math.max(8, a.v * a.v / 7, Math.abs(this._edge(a) - a.d) / 0.11));
        const g = a.grp, l = g && g.m[0]; if (l && l !== a && l.yl === 1) a.yS = l.yS - a.dir * g.m.indexOf(a) * TF_PACE;   // (one of a group of cyclists: the file stops together behind the first)
        const G = this.T.gap && this.T.gap[a.dir * this.sd > 0 ? 1 : 0];   // (not in a side road's mouth on its side: on past it, the police may need the way in)
        if (G) for (let n = 0; n < 30; n++) { let m = false; for (let o = -12; o <= 8; o += 2) if (G[this.T.idx(a.yS + a.dir * o)]) { m = true; break; } if (!m) break; a.yS += a.dir * 3; } }
      if (a.yl === 1) {
        const sb = a.len / 2 + a.v * a.v / 7; a.yS = a.dir > 0 ? Math.max(a.yS, a.s + sb) : Math.min(a.yS, a.s - sb);   // (never harder than 3.5 m/s^2)
        if (pol) a.yT = 1.5 + 1.5 * tfHash(a.id);
        else if ((a.yT -= dt) <= 0 && (a.v < 0.2 || a.yT < -3)) {   // (stopped; or still crawling towards its edge 3 s on: on its way all the same)
          let busy = false; for (const c of this.cl) { const g = (c.q.s - a.s) * a.dir; if (g < 0 && g > -30 && Math.abs(c.q.d - this._lane(a)) < 2.5 && c.speed > 2) busy = true; }
          if (busy) a.yT = 0.3; else a.yl = 2;
        }
        return a.yl === 1;
      }
      if (a.yl === 2) {
        if (pol === 2) { a.yl = 0; return this._yield(a, pol, dt); }   // (another one coming: over again)
        if (Math.abs(a.d - this._lane(a)) < 0.3) a.yl = 0;
      }
      return false;
    }
    // the loop's vehicles (the endless drive) now and then: a lane change (indicating EN.lcInd s first; also out to get past a slower one
    // ahead in its lane, and back to its own side once nothing slower is ahead there) and a sudden braking (EN.sbDec, down to about half its
    // speed): each looks every 1-3 s, on a whim with EN.lc / EN.sb a second by the level, more often as the drive goes on (Endless.heat).
    // Never into a lane with someone alongside or close, nor with the player coming up within EN.fair s at the speed they close in; no
    // braking with the player right behind it
    _whim(a, lead, gap, dt) {
      const E = this.race.en, R = this.R, n = this._nl(a.s), lv = E ? E.lv : 1, k = E ? E.heat : 1;
      if (a.lane >= n) a.lane = n - 1;
      if (a.lcW > 0) { if ((a.lcW -= dt) <= 0) { if (a.lcTo >= 0 && a.lcTo < n && this._lcFree(a, a.lcTo)) a.lane = a.lcTo; a.lcTo = -1; } }
      else if ((a.lcT -= dt) <= 0) {
        a.lcT = 1 + 2 * R();
        let to = -1;
        if (lead && lead.st === 0 && lead.dir === a.dir && gap < 60 && lead.v < a.v0 - 2 && a.lane + 1 < n) to = a.lane + 1;   // (behind a slower one: out to pass it)
        else if (a.lane > 0 && R() < 0.4 && this._lcLead(a, a.lane - 1)) to = a.lane - 1;   // (back to its own side)
        else if (R() < EN.lc[lv] * k * 2) to = a.lane + 1 < n && (a.lane === 0 || R() < 0.5) ? a.lane + 1 : a.lane - 1;   // (on a whim)
        if (to >= 0 && to < n && to !== a.lane && this._lcFree(a, to)) { a.lcTo = to; a.lcW = EN.lcInd; }
      }
      if (a.sb > 0) { if ((a.sb -= dt) <= 0 || a.v < a.sbV) a.sb = 0; }
      else if ((a.sbT -= dt) <= 0) { a.sbT = 1 + 2 * R(); if (a.v > 12 && R() < EN.sb[lv] * k * 2 && this._sbFree(a)) { a.sb = 2.5; a.sbV = a.v * (0.4 + 0.2 * R()); } }
    }
    _lcFree(a, to) {
      const T = this.T, dT = this._laneD(a.s, to, a.p);
      for (const o of this.veh) { if (o === a || o.off) continue; const g = o.s - a.s, al = (a.len + o.len) / 2;
        if ((Math.abs(o.d - dT) < (o.wid + a.wid) / 2 + 0.6 || Math.abs(o.dT - dT) < (o.wid + a.wid) / 2 + 0.6) && g > -al - 10 - Math.max(0, o.v - a.v) * 5 && g < al + 15 + Math.max(0, a.v - o.v) * 3) return false; }   // (one in that lane or moving over into it, close or coming up within 5 s)
      const mt = Math.abs(dT - a.d) / TFK[a.p].dl;   // (the time it takes to move over)
      for (const c of this.cl) { const g = this._cs(c) - a.s, al = (a.len + c.m.len) / 2, vs = c.vx * T.tx[c.q.i] + c.vz * T.tz[c.q.i];
        if (Math.abs(c.q.d - dT) < (c.m.wid + a.wid) / 2 + 1 && g > -al - 8 - Math.max(0, vs - a.v) * (EN.fair + mt) && g < al + 8) return false; }   // (the player: over in its lane before they are there, EN.fair s to spare)
      return true;
    }
    _lcLead(a, l) { const dT = this._laneD(a.s, l, a.p); for (const o of this.veh) { if (o === a || o.off) continue; const g = o.s - a.s; if (g > 0 && g < 80 && Math.abs(o.d - dT) < (o.wid + a.wid) / 2 + 0.3 && (o.st !== 0 || o.v < a.v0 - 1)) return false; } return true; }
    _sbFree(a) { const T = this.T; for (const c of this.cl) { const g = a.s - this._cs(c), vs = c.vx * T.tx[c.q.i] + c.vz * T.tz[c.q.i]; if (g > 0 && g < 25 + Math.max(0, vs - a.v) * EN.fair && Math.abs(c.q.d - a.d) < (c.m.wid + a.wid) / 2 + 0.8) return false; } return true; }
    // a knocked vehicle: slides and spins to a stop (the tyres scrub, a bicycle lies on its side), off the barriers; then, if it faces the
    // right way, it drives on after 6 s (a bicycle and a vehicle turned round stay, hazard lights on, until the race is far away)
    _loose(v, dt) {
      const T = this.T;
      if (v.nc > 0) v.nc -= dt;
      if (v.st === 1) {
        const ch = Math.cos(v.h), sh = Math.sin(v.h); let vl = v.vx * ch + v.vz * sh, vt = -v.vx * sh + v.vz * ch;
        const pm = !!this.race.pol, fl = (v.kind >= 3 ? 7 : pm ? 6 : 4.5) * dt, ft = 8 * dt;   // (pm: the run from the police, as in GTA: no bounce, wrecks stay)
        vl = Math.abs(vl) <= fl ? 0 : vl - Math.sign(vl) * fl; vt = Math.abs(vt) <= ft ? 0 : vt - Math.sign(vt) * ft;
        v.vx = vl * ch - vt * sh; v.vz = vl * sh + vt * ch; v.w *= Math.exp(-2.2 * dt);
        v.x += v.vx * dt; v.z += v.vz * dt; v.h += v.w * dt;
        const q = T.query(v.x, v.z, v.q.i, v.q), hw = v.wid / 2;
        if (q.k >= 0) { const pen = T.wall(q, hw, _wn); if (pen > 0) { const nx = _wn[0], nz = _wn[1], kb = pm ? 1.05 : 1.3; v.x += nx * pen; v.z += nz * pen; const vn = v.vx * nx + v.vz * nz; if (vn < 0) { v.vx -= nx * vn * kb; v.vz -= nz * vn * kb; } } }   // (into a side road's mouth: its limits)
        else if (q.d > q.br - hw || q.d < -q.bl + hw) {   // the barrier: back inside, the speed into it gone
          const pen = q.d > 0 ? q.d - (q.br - hw) : -q.bl + hw - q.d, sg = q.d > 0 ? -1 : 1;
          v.x += q.nx * pen * sg; v.z += q.nz * pen * sg; const vn = v.vx * q.nx + v.vz * q.nz, kb = pm ? 1.05 : 1.3; if (vn * sg < 0) { v.vx -= q.nx * vn * kb; v.vz -= q.nz * vn * kb; }
        }
        v.s = this.loop ? this._rs(q.s, v.s) : q.s; v.d = q.d; v.i = q.a; v.y = T.hy ? T.yAt(q) : 0; if (T.relief) v.y += T.bankAt(q.s, q.d, _bk).dy; v.v = 0; v.brake = true;   // (the loop: its continuous s)
        if (Math.hypot(v.vx, v.vz) < 0.25 && Math.abs(v.w) < 0.25) { v.st = 2; v.t = 0; v.vx = v.vz = v.w = 0; }
      } else if (v.st === 2) {
        v.t += dt;
        const f = Math.cos(v.h - Math.atan2(T.tz[v.i] * v.dir, T.tx[v.i] * v.dir));
        if (v.t > 6 && v.kind !== 4 && !v.wreck && f > 0.6 && Math.abs(v.d) < T.wS(v.s)) { v.st = 0; v.v = 0; v.sv = 0; v.yl = 0; v.dT = this._lane(v); v.wait = 0; v.pass = null; }
        else if (v.t > 20 && !this._dead(v)) { let far = true; for (const c of this.cl) if (Math.abs(this._cs(c) - v.s) < 350) { far = false; break; } if (far) { v.off = true; this._recycle(v); } }
      }
    }
    _dead(v) { return !!(v.rider && (v.rider.st === 'dead' || v.rider.st === 'hit')); }   // (a bicycle whose rider lies dead by it: it lies there for good)
    // a vehicle knocked loose (st 1): out of its group; a moment without contacts when it was knocked out of a car's way (nc s)
    _knock(v, nc) { v.st = 1; v.t = 0; v.yl = 0; v.ind = 0; v.nc = nc || 0; if (v.grp) { const m = v.grp.m, k = m.indexOf(v); if (k >= 0) m.splice(k, 1); v.grp = null; } }
    // off the far end (or a wreck left far behind): back at the other end, when it is clear there and out of sight of the race cars; a
    // group of cyclists all together once the last of them is off, in single file again
    _recycle(v) {
      if (this._dead(v)) return;
      if (this.win) { v.off = true; return; }   // (the endless drive: parked, the window places it again ahead of the player)
      const s = v.dir > 0 ? this.s0 : this.s1, g = v.grp, n = g ? g.m.length : 1, len = (n - 1) * TF_PACE;
      v.off = true;
      if (g && g.m.some(o => !o.off)) return;
      for (const c of this.cl) if (Math.abs(c.q.s - s) < 170 + len) return;
      for (const o of this.veh) if (o !== v && !o.off && o.dir === v.dir && Math.abs(o.s - s) < 45 + len) return;
      for (const o of g ? g.m : [v]) {
        if (o.rider) { const k = this.ped.indexOf(o.rider); if (k >= 0) this.ped.splice(k, 1); o.rider = null; }
        o.off = false; o.st = 0; o.wreck = 0; o.s = s + o.dir * (n - 1 - (g ? g.m.indexOf(o) : 0)) * TF_PACE; o.d = o.dT = this._lane(o); o.v = Math.min(o.v0, this._vpAt(o)) * 0.7; o.w = 0; o.t = 0; o.wait = 0; o.pass = null; o.stopS = -1; o.stopT = 0; o.lean = 0;
        o.sv = 0; o.sdT = 0; o.yl = 0; o.ind = 0;
        this._pose(o, 0);
      }
      if (g) for (const o of g.m) o.v = g.m[0].v;
    }
    // the endless drive (opts.endless on a circuit, see Endless): no traffic round the whole loop, a window of it round the player instead,
    // all going the race's way, s continuous (win.ps: the player's, the start line's s + its distance). The pool (_winPool): enough vehicles
    // for the densest window (EN.densMax), of the road's own mix (def.traffic; else EN.mix), never a bicycle or anyone on foot, all parked
    // (off) to begin with. Every step (_winStep) the ones well behind the player (EN.behind) or far ahead of it are parked; while fewer are
    // ahead of the player than the density asks for (win.dens x the window's length / EN.sp), a parked one goes in the longest free stretch
    // of a lane between EN.spawn and EN.ahead m ahead (EN.gap m clear of the others in that lane, of one moving over to or from it and of
    // anything standing; a bus or a truck in the lane on the country's side), out of sight in a straight line too (EN.spawnR: across the
    // infield)
    _winPool() {
      const T = this.T, R = this.R, M = this.race.opts.tfCars || (T.def.traffic && T.def.traffic.mix) || EN.mix, PK = [0, 1, 2, 3, 5, 6], n = Math.ceil(EN.densMax * EN.ahead / EN.sp) + 4;
      for (let k = 0; k < n; k++) { const u = R(); let q = 0, c = M[0]; while (q < M.length - 1 && u >= c) c += M[++q]; const p = PK[q]; this._veh(1, p >= 5 ? 2 : p, T.startS, p).off = true; }   // (a truck, a box truck: kind 2 on its own figures)
    }
    _winStep() {
      const W = this.win, P = this.race.player; if (!P) return;
      const ps = W.ps = this.T.startS + P.dist;
      for (const v of this.veh) if (!v.off && !this._dead(v)) { const r = v.s - ps; if (r < -EN.behind || r > EN.ahead + 200) v.off = true; }
      this._winSpawn(EN.spawn, EN.spawnR);
    }
    _winFill(lo, rMin) {   // (the window from scratch: at the start)
      for (const v of this.veh) if (!this._dead(v)) v.off = true;
      this.win.ps = this.T.startS + this.race.player.dist; this._winSpawn(lo, rMin);
    }
    _winSpawn(lo, rMin) {
      const W = this.win, P = this.race.player, T = this.T, ps = W.ps, a0 = ps + lo, b0 = ps + EN.ahead;
      const far = (s) => { if (!rMin) return true; const i = T.idx(s); return Math.hypot(T.px[i] - P.x, T.pz[i] - P.z) > rMin; };
      const want = Math.round(W.dens * EN.ahead / EN.sp), S = [[], [], []]; let n = 0;   // (S: the places taken in each lane)
      for (const v of this.veh) if (!v.off) { if (v.s > ps) n++; for (let l = 0; l < 3; l++) if (v.st !== 0 || l === v.lane || l === v.lcTo || Math.abs(v.d - this._laneD(v.s, l, v.p)) < 3) S[l].push(v.s); }   // (its lane, the one it is moving over to or indicating for, the one it is still in)
      for (const L of S) L.sort((a, b) => a - b);
      while (n < want && b0 > a0) {
        const fr = [];   // (the free stretches of [a0, b0] in each lane, the longest first: the vehicles spread out)
        for (let l = 0; l < 3; l++) { const L = S[l]; let cur = a0;
          for (let i = 0; i <= L.length && cur < b0; i++) {
            const e = i < L.length ? Math.min(b0, L[i] - EN.gap) : b0;
            if (e >= cur && l < this._nl((cur + e) / 2)) fr.push([cur, e, l]);
            if (i < L.length) cur = Math.max(cur, L[i] + EN.gap);
          } }
        fr.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]));
        let s = -1, ln = 0;   // (in the middle of one; out of sight in a straight line: else from its far end back, every 50 m)
        for (const [a, b, l] of fr) { const m = a + (b - a) * (0.3 + 0.4 * this.R()); if (far(m)) { s = m; ln = l; break; } for (let x = b; x >= a && s < 0; x -= 50) if (far(x)) { s = x; ln = l; } if (s >= 0) break; }
        if (s < 0) break;
        const v = (ln > 0 && this.veh.find(o => o.off && o.kind !== 2 && !this._dead(o))) || this.veh.find(o => o.off && !this._dead(o)); if (!v) break;
        this._winPlace(v, s, v.kind === 2 ? 0 : ln); n++; S[v.lane].push(s); S[v.lane].sort((a, b) => a - b);
      }
      W.n[0] = n;
    }
    _winPlace(v, s, l) {   // (as _recycle: on its lane, at its pace)
      if (v.rider) { const k = this.ped.indexOf(v.rider); if (k >= 0) this.ped.splice(k, 1); v.rider = null; }
      v.lane = l || 0; v.lcW = 0; v.lcTo = -1; v.sb = 0;
      v.off = false; v.st = 0; v.wreck = 0; v.s = s; v.d = v.dT = this._lane(v); v.v = Math.min(v.v0, this._vpAt(v)) * 0.85; v.w = 0; v.t = 0; v.wait = 0; v.pass = null; v.stopS = -1; v.stopT = 0; v.lean = 0;
      v.sv = 0; v.sdT = 0; v.yl = 0; v.ind = 0; v.nc = 0; v.horn = 0; v.acc = 0; v.gap = 1e9; v.brake = false; v.enM = null; v.q.i = -1;
      this._pose(v, 0);
    }
    // two vehicles touching (a loose one against another): pushed apart, an impulse between them; a driving one knocked hard enough comes loose
    _bump(a, b) {
      const dx = b.x - a.x, dz = b.z - a.z, rr = (a.len + b.len) / 2; if (dx * dx + dz * dz > rr * rr) return;
      const hit = this._circles(a, b); if (!hit) return;
      const [pen, nx, nz] = hit, ia = 1 / a.mass, ib = 1 / b.mass, tot = ia + ib;
      a.x += nx * pen * ia / tot; a.z += nz * pen * ia / tot;
      const vrel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (vrel >= 0) return;
      const J = -(this.race.pol ? 1.05 : 1.3) * vrel / tot;   // (the run from the police: no bounce, CRASH)
      a.vx += J * nx * ia; a.vz += J * nz * ia;
      if (b.st === 0 && J * ib > 1.2) { this._knock(b); b.vx += -J * nx * ib; b.vz += -J * nz * ib; b.w += (this.R() - 0.5) * 1.2; if (b.kind >= 3) this._throwRider(b, a.vx, a.vz); }
      else if (b.st === 1) { b.vx -= J * nx * ib; b.vz -= J * nz * ib; b.x -= nx * pen * ib / tot; b.z -= nz * pen * ib / tot; }
    }
    _circles(a, b) {   // deepest overlap of the circles along two vehicles (a pointing from b to a): [depth, nx, nz, x, z] or null
      const ca = Math.cos(a.h), sa = Math.sin(a.h), cb = Math.cos(b.h), sb = Math.sin(b.h), na = Math.max(2, Math.round(a.len / a.wid)), nb = Math.max(2, Math.round(b.len / b.wid));
      let best = 0, r = null;
      for (let i = 0; i < na; i++) { const oa = -(a.len - a.wid) / 2 + i * (a.len - a.wid) / (na - 1), ax = a.x + ca * oa, az = a.z + sa * oa;
        for (let j = 0; j < nb; j++) { const ob = -(b.len - b.wid) / 2 + j * (b.len - b.wid) / (nb - 1), bx = b.x + cb * ob, bz = b.z + sb * ob, ex = ax - bx, ez = az - bz, d2 = ex * ex + ez * ez, rs = (a.wid + b.wid) / 2;
          if (d2 < rs * rs) { const d = Math.sqrt(d2) || 1e-3; if (rs - d > best) { best = rs - d; r = [best, ex / d, ez / d, (ax + bx) / 2, (az + bz) / 2]; } } } }
      return r;
    }

    // a race car against a vehicle: the circles along the car (as carCollide) against those along the vehicle, an impulse between the two
    // bodies. A vehicle knocked by more than ~1.4 m/s (a bicycle or a motorbike by any real knock) comes loose; the car takes damage as
    // from another car (more from a bus, less from a bicycle)
    _hitVeh(c, v) {
      if (c.ck && !c.net) return this._hitVehP(c, v);   // (the run from the police: the contacts as in GTA, CRASH)
      if (krOn(c) && !c.net && TX.tf !== 2) return this._hitVehR(c, v, KC);   // (Realistična: the push by the two weights, as two cars' there; Trk s prometom »Stari dotik«, TX.tf 2: the old touch below)
      const dx0 = v.x - c.x, dz0 = v.z - c.z, rr = (c.m.len + v.len) / 2 + 0.5; if (dx0 * dx0 + dz0 * dz0 > rr * rr) return 0;
      const cha = Math.cos(c.h), sha = Math.sin(c.h), chb = Math.cos(v.h), shb = Math.sin(v.h), nb = Math.max(2, Math.round(v.len / v.wid)), rb = v.wid / 2;
      let best = 0, bnx = 0, bnz = 0, bpx = 0, bpz = 0;
      for (let i = 0; i < c.circles.length; i++) { const ax = c.x + cha * c.circles[i], az = c.z + sha * c.circles[i];
        for (let j = 0; j < nb; j++) { const o = -(v.len - v.wid) / 2 + j * (v.len - v.wid) / (nb - 1), bx = v.x + chb * o, bz = v.z + shb * o, dx = ax - bx, dz = az - bz, d2 = dx * dx + dz * dz, r = c.rad + rb;
          if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-3, pen = r - d; if (pen > best) { best = pen; bnx = dx / d; bnz = dz / d; bpx = (ax + bx) / 2; bpz = (az + bz) / 2; } } } }
      if (best <= 0 || v.nc > 0) return 0;
      if (this.win && c === this.race.player) this.win.hit++;   // (the endless drive: any touch ends it, Endless)
      if (v.kind === 4 && v.st === 0 && c.speed > 2.5) return this._runBike(c, v, bpx, bpz);   // (a cyclist: run over)
      const ma = c.m.mass, mb = v.mass, ia = c.net ? 0 : 1 / ma, ib = 1 / mb, tot = ia + ib;   // (a friend's car online: its own phone moves it; here it is as heavy as a wall, the vehicle takes all of it)
      c.x += bnx * best * ia / tot; c.z += bnz * best * ia / tot;
      if (v.st !== 0) { v.x -= bnx * best * ib / tot; v.z -= bnz * best * ib / tot; }
      else { const f = best * ib / tot; v.s -= (bnx * this.T.tx[v.i] + bnz * this.T.tz[v.i]) * f; v.d -= (bnx * this.T.nx[v.i] + bnz * this.T.nz[v.i]) * f; }
      const rax = bpx - c.x, raz = bpz - c.z, rbx = bpx - v.x, rbz = bpz - v.z;
      const vax = c.vx - c.w * raz, vaz = c.vz + c.w * rax, vbx = v.vx - v.w * rbz, vbz = v.vz + v.w * rbx;
      const vrel = (vax - vbx) * bnx + (vaz - vbz) * bnz; if (vrel >= 0) return 0;
      const Ib = mb * (v.len * v.len + v.wid * v.wid) / 12, rna = rax * bnz - raz * bnx, rnb = rbx * bnz - rbz * bnx;
      const J = -1.25 * vrel / (ia + ib + (c.net ? 0 : rna * rna / c.I * 0.6) + rnb * rnb / Ib);
      c.vx += J * bnx * ia; c.vz += J * bnz * ia;
      if (!c.air && !c.net) c.csKc = clamp(c.csKc + rna * J / c.I * CSK.tapT, -CSK.tapMax, CSK.tapMax);
      const imp = -vrel, dvb = J * ib;
      if (v.st === 0 && (dvb > 1.4 || (v.kind >= 3 && dvb > 0.6))) { this._knock(v); v.w = 0; if (v.kind >= 3) this._throwRider(v, c.vx, c.vz, c); }
      if (v.st === 1) { v.vx -= J * bnx * ib; v.vz -= J * bnz * ib; v.w -= rnb * J / Ib; }
      else { const tx = this.T.tx[v.i], tz = this.T.tz[v.i]; v.v = Math.max(0, v.v - (J * bnx * ib * tx + J * bnz * ib * tz) * v.dir); }
      c.hitCar = Math.max(c.hitCar, imp); fxSrc(c, null, imp); c.fxCar = Math.max(c.fxCar || 0, imp); c.contactX = bpx; c.contactZ = bpz;
      if (imp > 3.5 && v.kind < 4 && !c.net) { const dx = bpx - c.x, dz = bpz - c.z; knock(c, (imp - 3.5) * 0.016 * clamp(mb / 1300, 0.4, 1.8), dx * cha + dz * sha, -dx * sha + dz * cha); }
      if (imp > 3 && v.kind < 3) this._event('crash', c, bpx, bpz);
      v.horn = Math.max(v.horn, v.kind < 4 ? 1.5 : 0);
      return imp;
    }
    // ... in Realistična (krOn; not a friend's car online: the old touch moves it as its phone expects): the push of two cars there (kCollide), by
    // the two weights. The boxes with round corners (rboxHit: a flat tail square on, through the middle of the faces that touch), the overlap taken
    // away softly; the push at the contact with the car's weight (its fuel too; the player's x pm) and the vehicle's, the levers whole, the bounce
    // by the closing speed, the rub along the contact; the car takes its share as its tyres do (kTake: the turn anywhere on it, its grip, the
    // slide), never more of the turn than leaves the two with the energy they came with (kTurnR, as kCollide). The vehicle as the traffic has
    // it: knocked loose by the same change of speed as in the old touch, it is a free body and takes the push whole (speed and turn); one that
    // stays on its lane (a bus brushed, a truck) can only change its speed along the lane: the push is worked out for a body that moves only
    // that way (the car and the vehicle keep their momentum along the lane, the tyres take what goes across; it never rolls backwards); one
    // lying still slides again when shoved by more than 0.15 m/s (as _hitVehP), else it stands as a wall. A cyclist: _runBikeR. Damage, sparks,
    // the horn, the end of the endless drive: as the old touch
    _hitVehR(c, v, K) {
      const dx0 = v.x - c.x, dz0 = v.z - c.z, rr = (c.m.len + v.len) / 2 + 0.5; if (dx0 * dx0 + dz0 * dz0 > rr * rr) return 0;
      const B = this._rbV || (this._rbV = { x: 0, z: 0, h: 0, m: { len: 0, wid: 0 } }); B.x = v.x; B.z = v.z; B.h = v.h; B.m.len = v.len; B.m.wid = v.wid;
      const o = rboxHit(c, B); if (!o || v.nc > 0) return 0;
      const nx = o.nx, nz = o.nz, px = o.px, pz = o.pz, pen = o.pen, T = this.T;
      if (this.win && c === this.race.player) this.win.hit++;   // (the endless drive: any touch ends it, Endless)
      const ma = (c.m.mass + (c.fuelKg || 0)) * (c.isPlayer ? K.pm : 1), mb = v.mass, Ia = c.I * ma / c.m.mass, Ib = mb * (v.len * v.len + v.wid * v.wid) / 12, ia = 1 / ma, ib = 1 / mb, tot = ia + ib;
      if (v.kind === 4 && v.st === 0 && c.speed > 2.5) return this._runBikeR(c, v, K, nx, nz, px, pz, ma, Ia, Ib);   // (a cyclist: run over)
      const corr = Math.max(0, pen - RB_SLOP) * RB_PUSH + Math.max(0, pen - RB_DEEP);
      c.x += nx * corr * ia / tot; c.z += nz * corr * ia / tot;
      if (v.st !== 0) { v.x -= nx * corr * ib / tot; v.z -= nz * corr * ib / tot; }
      else { const f = corr * ib / tot; v.s -= (nx * T.tx[v.i] + nz * T.tz[v.i]) * f; v.d -= (nx * T.nx[v.i] + nz * T.nz[v.i]) * f; }
      const rax = px - c.x, raz = pz - c.z, rbx = px - v.x, rbz = pz - v.z;
      const vrx = (c.vx - c.w * raz) - (v.vx - v.w * rbz), vrz = (c.vz + c.w * rax) - (v.vz + v.w * rbx), vn = -(vrx * nx + vrz * nz);   // (vn: how fast they close)
      if (vn <= 0) return 0;
      const e = vn < K.eT ? 0 : (K.e1 + (K.e0 - K.e1) * Math.exp(-(vn - K.eT) / K.eV)) * sstep(K.eT, K.eT + 0.5, vn);
      const tx = -nz, tz = nx, vt = vrx * tx + vrz * tz, rna = rax * nz - raz * nx, rta = rax * tz - raz * tx, rnb = rbx * nz - rbz * nx, rtb = rbx * tz - rbz * tx;
      const mu = K.mu * (K.muL + (1 - K.muL) * sstep(K.muV, K.muV + 1, vn)), an = ia + rna * rna / Ia, at = ia + rta * rta / Ia;
      let J = (1 + e) * vn / (an + ib + rnb * rnb / Ib), Jt = clamp(-vt / (at + ib + rtb * rtb / Ib), -mu * J, mu * J), Px = J * nx + Jt * tx, Pz = J * nz + Jt * tz;   // (the vehicle a free body)
      const dvb = Math.hypot(Px, Pz) * ib, lx = T.tx[v.i], lz = T.tz[v.i];
      let free = v.st === 1;
      if (v.st === 0 && (dvb > 1.4 || (v.kind >= 3 && dvb > 0.6) || (TX.tf === 1 && mb >= TF_HEAVY && vn >= TF_FAST))) { this._knock(v); v.w = 0; free = true; if (v.kind >= 3) this._throwRider(v, c.vx, c.vz, c); }   // (TX.tf 1: a truck closed on at 120 km/h or more comes loose as in the old touch, then a free body by its weight)
      else if (v.st === 2 && dvb > 0.15) { v.st = 1; v.t = 0; free = true; }   // (a knocked one standing there: shoved, it slides again)
      if (!free) {   // (on its lane: only along it; lying still: not at all)
        const qn = v.st === 0 ? nx * lx + nz * lz : 0, qt = v.st === 0 ? tx * lx + tz * lz : 0;
        J = (1 + e) * vn / (an + ib * qn * qn); Jt = clamp(-vt / (at + ib * qt * qt), -mu * J, mu * J); Px = J * nx + Jt * tx; Pz = J * nz + Jt * tz;
      }
      const dax = Px * ia, daz = Pz * ia, dwa = (rax * Pz - raz * Px) / Ia * K.yaw * (c.isPlayer ? K.yawP : 1), dwb = free ? (rbz * Px - rbx * Pz) / Ib : 0;
      const dl = !free && v.st === 0 ? -(Px * lx + Pz * lz) * ib : 0, dbx = free ? -Px * ib : dl * lx, dbz = free ? -Pz * ib : dl * lz;   // (dl: its change of speed along the lane)
      let ka;
      { const ta = kTurnR(c, dax, daz, dwa, K, null);   // (the two never leave with more energy than they came with: kCollide's guard, the vehicle's turn whole)
        const dE = ma * (dax * (c.vx + 0.5 * dax) + daz * (c.vz + 0.5 * daz)) + mb * (dbx * (v.vx + 0.5 * dbx) + dbz * (v.vz + 0.5 * dbz)) + Ia * ta * (c.w + 0.5 * ta) + Ib * dwb * (v.w + 0.5 * dwb);
        if (dE > 1e-6) { const wa = c.w + ta, ra = dwa - ta, xa = wa * ra < 0 ? (Math.abs(ra) <= Math.abs(wa) ? ra : -wa) : 0;
          if (xa) { const A = 0.5 * Ia * xa * xa, Bq = Ia * wa * xa, D = Bq * Bq - 4 * A * dE, l = D >= 0 ? Math.min(1, 2 * dE / (-Bq + Math.sqrt(D))) : 1; ka = (ta + l * xa) / dwa; } } }
      kTake(c, Px, Pz, rax, raz, ma, Ia, K, null, ka);
      if (free) { v.vx += dbx; v.vz += dbz; v.w += dwb; }
      else if (v.st === 0) v.v = Math.max(0, v.v + dl * v.dir);
      const imp = vn;
      c.hitCar = Math.max(c.hitCar, imp); fxSrc(c, null, imp); c.fxCar = Math.max(c.fxCar || 0, imp); c.contactX = px; c.contactZ = pz;
      if (imp > 3.5 && v.kind < 4) { const dx = px - c.x, dz = pz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h); knock(c, (imp - 3.5) * 0.016 * clamp(mb / 1300, 0.4, 1.8), dx * ch + dz * sh, -dx * sh + dz * ch); }
      if (imp > 3 && v.kind < 3) this._event('crash', c, px, pz);
      v.horn = Math.max(v.horn, v.kind < 4 ? 1.5 : 0);
      return imp;
    }
    // ... a cyclist run over in Realistična (_runBike's rules: the rider dead on the road, the bicycle knocked on and out from under the car, no
    // contacts with it for 0.8 s, the car's nose nudged, a little damage; the same draws): the speeds by the two weights instead of shares of the
    // car's speed. The push at the contact as _hitVehR (the bicycle a free body of its 90 kg: it leaves a little faster than the car, the car
    // loses (1 + e) m / (M + m) of the closing speed), and the kick that throws the bicycle aside taken from the car (momentum kept both ways).
    // The two never leave with more energy than they came with: the car takes the whole push as in _hitVehR (kTurnR, kCollide's guard: more
    // of the turn that slows its spin), and where their energy would still grow the bicycle is thrown aside less (pE: the two's energy by the
    // throw, halved down to the most that adds none): a throw the knock itself pays for, or one the car sliding into the bicycle gives, stays
    // whole, to the last digit. A touch that does not close pushes neither (the rider falls, the bicycle keeps its speed, the nose and the
    // damage as before; the same draws)
    _runBikeR(c, v, K, nx, nz, px, pz, ma, Ia, Ib) {
      const sp = c.speed, R = this.R, vx = c.vx, vz = c.vz, mb = v.mass, ia = 1 / ma, ib = 1 / mb;
      const ch = Math.cos(c.h), sh = Math.sin(c.h), lx = (px - c.x) * ch + (pz - c.z) * sh, lz = -(px - c.x) * sh + (pz - c.z) * ch, sd = lz >= 0 ? 1 : -1;
      const rax = px - c.x, raz = pz - c.z, rbx = px - v.x, rbz = pz - v.z, vn = -((vx - c.w * raz - v.vx) * nx + (vz + c.w * rax - v.vz) * nz);
      let Px = 0, Pz = 0, k = 0, bx = v.vx, bz = v.vz, wb = 0, Eb = 0;
      if (vn > 0) { const e = vn < K.eT ? 0 : (K.e1 + (K.e0 - K.e1) * Math.exp(-(vn - K.eT) / K.eV)) * sstep(K.eT, K.eT + 0.5, vn), rna = rax * nz - raz * nx, rnb = rbx * nz - rbz * nx;
        const J = (1 + e) * vn / (ia + ib + rna * rna / Ia + rnb * rnb / Ib); Px = J * nx; Pz = J * nz;
        wb = -rnb * J / Ib; Eb = 0.5 * Ib * wb * wb;   // (the bicycle's own spin: by where the push takes it, as the traffic in _hitVehR; it counts in the two's energy below)
        let ka;   // (the guard's share of the turn at the throw last tried)
        const pE = (q) => {   // (the two's energy with the bicycle thrown aside at q m/s, the car as it takes the push: kTurnR, the guard as _hitVehR)
          const Qx = Px + mb * sh * sd * q, Qz = Pz - mb * ch * sd * q, dax = Qx / ma, daz = Qz / ma, dwa = (rax * Qz - raz * Qx) / Ia * K.yaw * (c.isPlayer ? K.yawP : 1), ta = kTurnR(c, dax, daz, dwa, K, null);
          const dbx = -Px * ib - sh * sd * q, dbz = -Pz * ib + ch * sd * q;
          let dE = ma * (dax * (vx + 0.5 * dax) + daz * (vz + 0.5 * daz)) + mb * (dbx * (v.vx + 0.5 * dbx) + dbz * (v.vz + 0.5 * dbz)) + Ia * ta * (c.w + 0.5 * ta) + Eb;
          ka = undefined;
          if (dE > 1e-6) { const wa = c.w + ta, ra = dwa - ta, xa = wa * ra < 0 ? (Math.abs(ra) <= Math.abs(wa) ? ra : -wa) : 0;
            if (xa) { const A = 0.5 * Ia * xa * xa, Bq = Ia * wa * xa, D = Bq * Bq - 4 * A * dE, l = D >= 0 ? Math.min(1, 2 * dE / (-Bq + Math.sqrt(D))) : 1; ka = (ta + l * xa) / dwa; dE += l * (Bq + A * l); } }
          return dE; };
        const lim = Math.max(0, pE(0)) + 1e-6; k = 1.2 + 0.07 * sp;
        if (pE(k) > lim) { let lo = 0, hi = k; for (let i = 0; i < 32; i++) { const md = 0.5 * (lo + hi); if (pE(md) > lim) hi = md; else lo = md; } k = lo; pE(k); }
        bx = v.vx - Px * ib - sh * sd * k; bz = v.vz - Pz * ib + ch * sd * k;   // (the bicycle: the push, and thrown aside)
        Px += mb * sh * sd * k; Pz -= mb * ch * sd * k;
        kTake(c, Px, Pz, rax, raz, ma, Ia, K, null, ka); }
      if (!c.air) c.csKc = clamp((c.csKc || 0) + (R() - 0.5) * 0.24, -CSK.tapMax, CSK.tapMax);
      knock(c, 0.02 + 0.001 * sp, Math.max(lx, c.m.len * 0.3), lz);
      this._knock(v, 0.8); R(); v.w = wb; v.vx = bx; v.vz = bz;   // (the spin by the push alone, none when the touch does not close; the number drawn stays, so the traffic's count matches cv 1)
      this._throwRider(v, vx, vz, c, true);
      fxSrc(c, null, 2.5); c.fxCar = Math.max(c.fxCar || 0, 2.5); c.contactX = px; c.contactZ = pz;
      return sp - Math.hypot(c.vx, c.vz);
    }
    // ... in the run from the police (a car with c.ck): the two boxes, no bounce, the bodies grinding, the push at the true contact point, both
    // turned by it (CRASH); a vehicle knocked by more than ~0.6 m/s comes loose and slides as a body (more than 6 m/s, or a hard hit: a wreck
    // that stays there, hazard lights on); the car takes damage by its own change of speed, loses its grip for a moment when hit hard
    _hitVehP(c, v) {
      const dx0 = v.x - c.x, dz0 = v.z - c.z, rr = (c.m.len + v.len) / 2 + 0.5; if (dx0 * dx0 + dz0 * dz0 > rr * rr) return 0;
      const o = obbHit(c.x, c.z, c.h, c.m.len, c.m.wid, v.x, v.z, v.h, v.len, v.wid); if (!o || v.nc > 0) return 0;
      const best = o.pen, bnx = o.nx, bnz = o.nz, bpx = o.px, bpz = o.pz, T = this.T;
      if (v.kind === 4 && v.st === 0 && c.speed > 2.5) return this._runBike(c, v, bpx, bpz);   // (a cyclist: run over)
      const ma = crashMass(c), mb = v.mass, ia = 1 / ma, ib = 1 / mb, tot = ia + ib, Ia = c.I * ma / c.m.mass, Ib = mb * (v.len * v.len + v.wid * v.wid) / 12;
      const corr = Math.max(0, best - CRASH.slop) * CRASH.push + Math.max(0, best - 0.25);
      c.x += bnx * corr * ia / tot; c.z += bnz * corr * ia / tot;
      if (v.st !== 0) { v.x -= bnx * corr * ib / tot; v.z -= bnz * corr * ib / tot; }
      else { const f = corr * ib / tot; v.s -= (bnx * T.tx[v.i] + bnz * T.tz[v.i]) * f; v.d -= (bnx * T.nx[v.i] + bnz * T.nz[v.i]) * f; }
      const rax = bpx - c.x, raz = bpz - c.z, rbx = bpx - v.x, rbz = bpz - v.z;
      const vrx = (c.vx - c.w * raz) - (v.vx - v.w * rbz), vrz = (c.vz + c.w * rax) - (v.vz + v.w * rbx), vrel = vrx * bnx + vrz * bnz;
      if (vrel >= 0) return 0;
      const rna = rax * bnz - raz * bnx, rnb = rbx * bnz - rbz * bnx, e = -vrel > CRASH.eV ? CRASH.e : 0;
      const J = -(1 + e) * vrel / (tot + rna * rna / Ia + rnb * rnb / Ib);
      const tx = -bnz, tz = bnx, vt = vrx * tx + vrz * tz, rta = rax * tz - raz * tx, rtb = rbx * tz - rbz * tx;
      const Jt = clamp(-vt / (tot + rta * rta / Ia + rtb * rtb / Ib), -CRASH.mu * J, CRASH.mu * J);
      const Px = J * bnx + Jt * tx, Pz = J * bnz + Jt * tz, P = Math.hypot(Px, Pz), dva = P * ia, dvb = P * ib, dwa = (rna * J + rta * Jt) / Ia;
      const imp = -vrel;
      if (v.st === 0 && (dvb > 0.6 || (v.kind >= 3 && dvb > 0.3))) { this._knock(v); v.w = 0; if (v.kind >= 3) this._throwRider(v, c.vx, c.vz, c); }
      c.vx += Px * ia; c.vz += Pz * ia; c.w += dwa;
      crashLoss(c, dva, dwa, Px, Pz, ma, bpx, bpz);
      if (v.st === 2 && dvb > 0.15) { v.st = 1; v.t = 0; }   // (a knocked one standing there: shoved, it slides again)
      if (v.st === 1) { v.vx -= Px * ib; v.vz -= Pz * ib; v.w -= (rnb * J + rtb * Jt) / Ib; if (dvb > 6 || imp > 9) v.wreck = 1; }
      else if (v.st === 0) { v.v = Math.max(0, v.v - (Px * ib * T.tx[v.i] + Pz * ib * T.tz[v.i]) * v.dir); }
      c.hitCar = Math.max(c.hitCar, imp); fxSrc(c, null, Math.max(imp, Math.abs(vt) * 0.5)); c.fxCar = Math.max(c.fxCar || 0, imp, Math.abs(vt) * 0.5); c.contactX = bpx; c.contactZ = bpz;
      if (dva > CRASH.dv0 && v.kind < 4) { const dx = bpx - c.x, dz = bpz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h); knock(c, (dva - CRASH.dv0) * CRASH.dmg, dx * ch + dz * sh, -dx * sh + dz * ch); }
      if (imp > 3 && v.kind < 3) this._event('crash', c, bpx, bpz);
      v.horn = Math.max(v.horn, v.kind < 4 ? 1.5 : 0);
      return imp;
    }
    // the rider comes off (a bicycle or a motorbike knocked): a motorcyclist (or a cyclist knocked at a crawl) thrown as a person hit, from the
    // saddle; run: a cyclist run over, lying dead by the bicycle
    _throwRider(v, vx, vz, c, run) {
      if (v.rider) return;
      const p = this._ped(3, v.s, v.d > 0 ? 1 : -1, 'walk'); p.moto = v.kind === 3 ? 1 : 0; p.x = v.x; p.z = v.z; p.y = v.y + (run ? 0 : 0.9); p.look = v.col;
      v.rider = p; p.bike = v;
      if (run) { this._track(p); this._runOver(p, vx, vz, 0.4); } else this._throw(p, vx, vz, 0);
      if (c) { this._event(v.kind === 4 ? 'bike' : 'crash', c, v.x, v.z); this._penalty(c); }
    }
    // a race car into a cyclist (faster than a crawl): no bounce off the bicycle; the rider run over (dead on the road), the bicycle knocked on
    // and out from under the car, a few metres (it slides and lies there); the car loses more than for someone on foot (~0.15 v + 1 m/s: the
    // rider and the bicycle under it; its nose nudged) and its front takes a little damage
    _runBike(c, v, px, pz) {
      const sp = c.speed, R = this.R, vx = c.vx, vz = c.vz, f = 1 - Math.min(sp, 0.15 * sp + 1) / sp;
      const ch = Math.cos(c.h), sh = Math.sin(c.h), lx = (px - c.x) * ch + (pz - c.z) * sh, lz = -(px - c.x) * sh + (pz - c.z) * ch, sd = lz >= 0 ? 1 : -1, k = 1.2 + 0.07 * sp;
      if (!c.net) { c.vx *= f; c.vz *= f; } if (!c.air) { const kc = clamp((c.csKc || 0) + (R() - 0.5) * 0.24, -CSK.tapMax, CSK.tapMax); if (!c.net) c.csKc = kc; }   // (a friend's car online: its own phone slows it; the same draws as there)
      if (!c.net) knock(c, 0.02 + 0.001 * sp, Math.max(lx, c.m.len * 0.3), lz);
      this._knock(v, 0.8); v.w = (R() - 0.5) * 9; v.vx = vx * 0.5 - sh * sd * k; v.vz = vz * 0.5 + ch * sd * k;
      this._throwRider(v, vx, vz, c, true);
      fxSrc(c, null, 2.5); c.fxCar = Math.max(c.fxCar || 0, 2.5); c.contactX = px; c.contactZ = pz;
      return sp * (1 - f);
    }

    // the groups on foot: the first row walks their stretch (g.s; at its ends turning, the rows then the other way round: the last row first),
    // the others keep their places behind it (see _people); now and then at a zebra crossing all of them over it (each crossing from the kerb
    // when it is safe for them), hikers now and then over the road to the path on the other side; while one of them waits or crosses, the
    // rest wait for them
    _groups(dt) {
      for (const g of this.grp) {
        if (!g.m.length) continue;
        let near = false; for (const c of this.cl) if (Math.abs(c.q.s - g.s) < 420) { near = true; break; } if (!near) continue;
        let walk = 0, busy = false; for (const p of g.m) { if (p.st === 'walk') walk++; else if (p.st === 'zwait' || p.st === 'xwait' || p.st === 'cross' || p.st === 'xcross') busy = true; }
        if (!walk || busy) continue;
        g.t += dt; g.s += g.pdir * g.v * dt;
        if ((g.pdir > 0 && g.s > g.a1) || (g.pdir < 0 && g.s < g.a0)) { g.s = (g.pdir > 0 ? g.a1 : g.a0) - g.pdir * (g.rows - 1) * TF_ROW; g.pdir = -g.pdir; g.flip = !g.flip; }
        for (let k = 0; k < this.zeb.length; k++) { const z = this.zeb[k]; if (k === g.zc || Math.abs(g.s - z.s) > 0.6) continue; g.zc = k;
          if (this.R() < 0.45) { let j = 0; for (const p of g.m) if (p.st === 'walk') { p.st = 'zwait'; p.zi = k; z.want++; p.s = z.s + (j++ - (walk - 1) / 2) * 0.55; p.t = 0; } g.side = -g.side; } }
        if (g.hike && g.t > 25 && this.R() < dt * 0.02) { for (const p of g.m) if (p.st === 'walk') { p.st = 'xwait'; p.t = 0; } g.side = -g.side; g.t = 0; }
      }
    }
    _ungroup(p) { const g = p.grp; if (!g) return; const k = g.m.indexOf(p); if (k >= 0) g.m.splice(k, 1); p.grp = null; p.pdir = g.pdir; }
    // the people (their dogs with them)
    _people(dt) {
      const T = this.T, cl = this.cl;
      for (const p of this.ped) {
        if (p.off) continue;
        if (p.st === 'hit') {   // run over: shoved along the road under the car, sliding to a stop on the ground; then dead
          const sp = Math.hypot(p.vx, p.vz), f = Math.max(0, sp - 9 * dt) / (sp || 1); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; p.t += dt;
          const q = this._track(p); p.y = T.hy ? T.yAt(q) : 0; p.v2 = 0;
          if (sp < 0.2 || p.t > 1.5) { p.st = 'dead'; p.t = 0; p.vx = p.vz = 0; }
        }
        if (p.st === 'dead') {   // lying there for good, the blood spreading round them (fast at first, slower and slower: ~9 s)
          p.bt += dt; const u = Math.min(1, p.bt / 9); p.bl = 0.1 + (p.blM - 0.1) * (1 - (1 - u) * (1 - u) * (1 - u)); p.v2 = 0;
          if (p.dog) this._dog(p, dt); continue;
        }
        if (p.st === 'hit') { if (p.dog) this._dog(p, dt); continue; }
        let near = false; for (const c of cl) if (Math.abs(c.q.s - p.s) < 420) { near = true; break; }
        if (!near) { if (p.st !== 'walk' && p.st !== 'stop' && p.st !== 'stand2') this._home(p); continue; }   // (out of sight: back to what they were doing)
        p.t += dt; p.dd = 0;
        this._fear(p, dt);
        switch (p.st) {
          case 'walk': {   // along its stretch, turning at the ends; at a zebra crossing, now and then over it
            if (p.grp) {   // (with a group: to their place in it, two abreast in rows behind its first row; the group decides the rest, _groups)
              const g = p.grp; if (p.side !== g.side) { this._ungroup(p); break; }
              const rw = g.flip ? g.rows - 1 - p.row : p.row, ts = g.s - g.pdir * rw * TF_ROW, mv = (g.v + 0.6) * dt, ds = clamp(ts - p.s, -mv, mv);
              p.s += ds; p.pdir = g.pdir;
              const dl = this._pedLane(p), i = T.idx(p.s), hd = Math.abs(ds) > 0.25 * dt ? Math.sign(ds) : g.pdir; p.d += clamp(dl - p.d, -0.8 * dt, 0.8 * dt);
              this._pedPose(p); p.h = Math.atan2(T.tz[i] * hd, T.tx[i] * hd); p.v2 = Math.abs(ds) / dt;
              break;
            }
            p.s += p.pdir * p.v * dt;
            if (p.s > p.a1) { p.s = p.a1; p.pdir = -1; } else if (p.s < p.a0) { p.s = p.a0; p.pdir = 1; }
            const dl = this._pedLane(p); p.d += clamp(dl - p.d, -0.8 * dt, 0.8 * dt);
            for (let k = 0; k < this.zeb.length; k++) { const z = this.zeb[k]; if (k !== p.zc && Math.abs(p.s - z.s) < 0.6 && p.kind !== 3) { p.zc = k; if (this.R() < 0.45) { p.st = 'zwait'; p.zi = k; z.want++; p.s = z.s + (p.look - 0.5) * 1.6; p.t = 0; } } }
            if (p.hike && p.t > 25 && this.R() < dt * 0.02) { p.st = 'xwait'; p.t = 0; }   // (a hiker: over the road to the path on the other side)
            this._pedPose(p); p.h = Math.atan2(T.tz[T.idx(p.s)] * p.pdir, T.tx[T.idx(p.s)] * p.pdir); p.v2 = p.v;
            break;
          }
          case 'zwait': case 'xwait': {   // at the kerb, facing the road: over when it is safe
            const i = T.idx(p.s); p.d += clamp(p.side * (T.wAt(i) + 0.35) - p.d, -0.8 * dt, 0.8 * dt); this._pedPose(p); p.h = Math.atan2(-T.nz[i] * p.side, -T.nx[i] * p.side); p.v2 = 0;
            if (p.t > 1 && this._safe(p)) { p.st = p.st === 'zwait' ? 'cross' : 'xcross'; p.t = 0; p.dT = this._pedLane({ side: -p.side, s: p.s, look: p.look }); if (p.zi >= 0) { this.zeb[p.zi].want--; this.zeb[p.zi].busy++; } }
            break;
          }
          case 'cross': case 'xcross': {   // over the road at 1.4 m/s, then on along the other side
            const i = T.idx(p.s), tgt = p.dT; p.d += clamp(tgt - p.d, -1.4 * dt, 1.4 * dt); this._pedPose(p); p.h = Math.atan2(-T.nz[i] * p.side, -T.nx[i] * p.side); p.v2 = 1.4; p.dd = Math.sign(tgt - p.d) * 1.4;
            if (Math.abs(tgt - p.d) < 0.05) { this._leaveZebra(p); p.side = -p.side; p.st = 'walk'; p.t = 0; }
            break;
          }
          case 'stop': { const i = T.idx(p.s); this._pedPose(p); p.h = Math.atan2(-T.nz[i] * p.side, -T.nx[i] * p.side) + Math.sin(p.t * 0.3 + p.look * 9) * 0.5; p.v2 = 0; break; }
          case 'flee': {   // running out of the car's path (a dive at first when it was close), then catching breath
            const sp = p.dive > 0 ? 7 : p.kind === 2 ? 4.4 : p.kind === 1 ? 4.8 : 5.4; p.dive -= dt; p.ft -= dt;
            const q = T.query(p.x, p.z, p.q.i, p.q), pen = T.wall(q, -4, _wn);   // (up to 4 m past the barrier, or a side road's limit)
            if (pen < 0 || p.fx * _wn[0] + p.fz * _wn[1] > 0) { p.x += p.fx * sp * dt; p.z += p.fz * sp * dt; p.dd = p.fsd * sp; }
            p.h = Math.atan2(p.fz, p.fx); p.v2 = sp; this._track(p);
            if (p.ft <= 0) { p.st = 'stand'; p.t = 0; }
            break;
          }
          case 'stand': { p.v2 = 0; if (p.t > 1.2 + p.look * 2) { p.st = 'back'; p.t = 0; } break; }   // (looking after the car)
          case 'back': case 'limp': {   // back to its lane (limping at first after a fall); one of a group back on the other side of the road: on alone
            const q = T.query(p.x, p.z, p.q.i, p.q); p.side = q.d >= 0 ? 1 : -1; p.s = clamp(q.s, p.a0, p.a1);
            if (p.grp && p.side !== p.grp.side) this._ungroup(p);
            const dl = this._pedLane(p), i = q.a, tx = T.px[i] + T.nx[i] * dl, tz = T.pz[i] + T.nz[i] * dl, dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz), sp = p.st === 'limp' ? 0.6 : 1.2;
            if (l < 0.3) { p.d = dl; p.st = 'walk'; p.t = 0; this._pedPose(p); break; }
            p.x += dx / l * sp * dt; p.z += dz / l * sp * dt; p.h = Math.atan2(dz, dx); p.v2 = sp; this._track(p);
            if (p.st === 'limp' && p.t > 5) p.st = 'back';
            break;
          }
          case 'fly': {   // thrown (a motorcyclist): through the air, then sliding to a stop on the ground
            p.vy -= 9.8 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.roll += p.spin * dt;
            const q = this._track(p), gy = T.hy ? T.yAt(q) : 0;
            if (p.y <= gy) { p.y = gy; p.vy = 0; const sp = Math.hypot(p.vx, p.vz), f = Math.max(0, sp - 7 * dt) / (sp || 1); p.vx *= f; p.vz *= f; p.spin *= 0.9;
              if (sp < 0.3) { p.st = 'down'; p.t = 0; p.vx = p.vz = 0; } }
            p.v2 = 0; break;
          }
          case 'down': { p.v2 = 0; if (p.t > 3 + p.look * 1.5) { p.st = 'up'; p.t = 0; } break; }   // lying there
          case 'up': { p.v2 = 0; if (p.t > 1.3) { p.st = p.kind === 3 ? 'stand2' : 'limp'; p.t = 0; p.roll = 0; } break; }   // getting up
          case 'stand2': { p.v2 = 0; break; }   // (a rider thrown off: stays by the bicycle)
        }
        if (p.dog) this._dog(p, dt);
      }
    }
    // a dog on its leash (p.dog: x, z, y, h, v its speed, sit 0..1): trots beside its owner a little ahead, on the side away from the road
    // (wandering a little), sits when they stand; a car close by: it jumps off toward the verge (dogs are never hit); its owner dead: it sits
    // by them. Never past the barrier, never more than the leash (1.7 m) from its owner
    _dog(p, dt) {
      const D = p.dog, T = this.T, i = T.idx(p.s), sd = p.d >= 0 ? 1 : -1, nx = T.nx[i] * sd, nz = T.nz[i] * sd, dead = p.st === 'dead' || p.st === 'hit';
      const fx = Math.cos(p.h), fz = Math.sin(p.h), pv = p.v2 || 0; D.t += dt;
      for (const c of this.cl) { if (c.speed < 2) continue; const dx = D.x - c.x, dz = D.z - c.z; if (dx * dx + dz * dz < 30) { D.jt = 0.9; break; } }
      let tx, tz, sp;
      if (D.jt > 0) { D.jt -= dt; tx = p.x + nx * 1.5 + fx * 0.3; tz = p.z + nz * 1.5 + fz * 0.3; sp = 5.5; }
      else if (dead) { tx = p.x + nx * 1.0; tz = p.z + nz * 1.0; sp = 1.5; }
      else { const ah = pv < 0.3 ? 0.55 : 0.85 + 0.3 * Math.sin(D.t * 0.6 + D.ph), sw = 0.5 + 0.18 * Math.sin(D.t * 0.43 + D.ph * 2); tx = p.x + fx * ah + nx * sw; tz = p.z + fz * ah + nz * sw; sp = Math.max(1.4, pv + 1.4); }
      const bar = (sd > 0 ? T.br[i] : T.bl[i]) - 0.25, dd = p.d + (tx - p.x) * T.nx[i] + (tz - p.z) * T.nz[i];   // (its place across the road: not past the barrier)
      if (Math.abs(dd) > bar) { const k = (Math.abs(dd) - bar) * Math.sign(dd); tx -= T.nx[i] * k; tz -= T.nz[i] * k; }
      const dx = tx - D.x, dz = tz - D.z, l = Math.hypot(dx, dz), m = Math.min(l, sp * dt);
      if (l > 1e-4) { D.x += dx / l * m; D.z += dz / l * m; }
      const ox = D.x - p.x, oz = D.z - p.z, ol = Math.hypot(ox, oz); if (ol > 1.7) { D.x = p.x + ox / ol * 1.7; D.z = p.z + oz / ol * 1.7; }
      D.v = m / dt; D.y = p.y;
      const hT = D.v > 0.25 ? Math.atan2(dz, dx) : dead || pv < 0.3 ? Math.atan2(p.z - D.z, p.x - D.x) : p.h;   // (moving: where it goes; still: toward its owner)
      D.h += wrapPi(hT - D.h) * Math.min(1, dt * 8);
      D.sit = D.v < 0.15 && !(D.jt > 0) ? Math.min(1, D.sit + dt * 2.5) : Math.max(0, D.sit - dt * 5);
    }
    _track(p) { const q = this.T.query(p.x, p.z, p.q.i, p.q); p.s = q.s; p.d = q.d; return q; }
    _home(p) {   // far from the race: whatever they were in the middle of is over (over the road, or back from a fright), walking their stretch again (with their group, at their place in it)
      if (p.st === 'cross' || p.st === 'xcross') p.side = -p.side; else if (Math.abs(p.d) > 0.5) p.side = p.d > 0 ? 1 : -1;
      const g = p.grp; if (g) { p.side = g.side; p.s = g.s - g.pdir * (g.flip ? g.rows - 1 - p.row : p.row) * TF_ROW; }
      this._leaveZebra(p); p.s = clamp(p.s, p.a0, p.a1); p.st = p.kind === 3 ? 'stand2' : p.a0 === p.a1 ? 'stop' : 'walk'; p.t = 0; p.roll = 0; p.y = 0; p.d = this._pedLane(p); this._pedPose(p);
      if (p.dog) { p.dog.x = p.x; p.dog.z = p.z; }
    }
    _leaveZebra(p) { if (p.zi >= 0) { const z = this.zeb[p.zi]; if (p.st === 'zwait') z.want = Math.max(0, z.want - 1); else if (p.st === 'cross') z.busy = Math.max(0, z.busy - 1); p.zi = -1; } }
    // safe to step onto the road: no race car due in 4 s (one standing below, on the grid, is taken as coming at 90 km/h), no vehicle due in
    // 3 s unless it is stopping for the crossing
    _safe(p) {
      const T = this.T;
      for (const c of this.cl) { const g = p.s - c.q.s, vs = c.vx * T.tx[c.q.i] + c.vz * T.tz[c.q.i]; if ((g > -6 && vs > -1 && g < Math.max(25, vs) * 4 + 18) || (g < 6 && vs < -1 && -g < -vs * 4 + 18) || (Math.abs(g) < 8 && c.speed < 1)) return false; }
      for (const v of this.veh) { if (v.off) continue; const g = (p.s - v.s) * v.dir; if (g > -4 && g < v.v * 3 + 12 && (v.v > 2.5 || g < 6)) return false; }
      return true;
    }
    // a car coming at someone (along the road: due within ~1.9 s, where it will be across the road then within ~1.5 m of them): after a
    // moment to react they run out of its way, square to the road, to their side of its line; off the asphalt (a sidewalk, the verge) always
    // away from the road, unless the car itself comes along out there (a dive at first when it is close); they keep running while it comes on
    _fear(p, dt) {
      if (p.st === 'fly' || p.st === 'down' || p.st === 'up' || p.st === 'hit' || p.st === 'dead') return;
      const T = this.T; let best = null, bt = 1e9, bdc = 0;
      for (const c of this.cl) {
        const sp = c.speed; if (sp < 3.5) continue;
        const rx = p.x - c.x, rz = p.z - c.z; if (rx * rx + rz * rz > 3600) continue;
        const i = c.q.i, vs = c.vx * T.tx[i] + c.vz * T.tz[i], vd = c.vx * T.nx[i] + c.vz * T.nz[i], va = Math.abs(vs); if (va < 2) continue;
        const g = (p.s - c.q.s) * Math.sign(vs) - c.m.len / 2, t = Math.max(0, g) / va; if (g < -c.m.len || g > Math.max(12, va * 1.9)) continue;
        const lm = Math.max(T.wS(c.q.s) - 0.9, Math.abs(c.q.d)), dc = clamp(c.q.d + vd * Math.min(t, 0.6), -lm, lm);   // (where it will be across the road: drifting as it does now for a moment, off the asphalt only when it is already out there)
        if (Math.abs(p.d - dc) - c.m.wid / 2 < 1.1 + sp * 0.015 && t < bt) { best = c; bt = t; bdc = dc; }
      }
      if (!best) { p.fear = 0; return; }
      p.fear += dt;
      if (p.st !== 'flee' && p.fear < p.re) return;   // (the moment it takes to see it)
      const pw = this.T.wS(p.s), off = Math.abs(p.d) > pw - 0.2; let sd = p.d >= bdc ? 1 : -1;
      if (off && sd !== Math.sign(p.d) && Math.abs(bdc) < pw + 0.3) sd = Math.sign(p.d);
      if (p.st !== 'flee') { this._leaveZebra(p); p.fsd = sd; p.dive = bt * best.speed < 7 && Math.abs(p.d - bdc) < 1.8 ? 0.45 : 0; p.st = 'flee'; p.t = 0; }
      else if (off) p.fsd = sd;   // (on the road they keep to the way they chose; off it they stay off it)
      const i = T.idx(p.s); p.fx = T.nx[i] * p.fsd; p.fz = T.nz[i] * p.fsd; p.ft = 0.8;
    }
    _throw(p, vx, vz, sp) {   // thrown by a car going (vx, vz): up and along, spinning
      const R = this.R, s = Math.hypot(vx, vz) || sp || 1;
      this._leaveZebra(p);
      p.vx = vx * (0.75 + 0.15 * R()) + (R() - 0.5) * 1.5; p.vz = vz * (0.75 + 0.15 * R()) + (R() - 0.5) * 1.5; p.vy = 1.6 + Math.min(5, s * 0.12); p.y += 0.3;
      p.spin = (R() < 0.5 ? -1 : 1) * (3 + s * 0.3); p.roll = 0; p.st = 'fly'; p.t = 0; p.h = Math.atan2(vz, vx);
    }
    _penalty(c) { if (this.race.opts.traffic && !this.race.pol && c && !c.police) c.tfPen = (c.tfPen || 0) + TF_HIT_PEN; }   // (the duel: a time penalty for running someone over)
    // run over by a car going (vx, vz): shoved along the road under it at f of its speed, on the ground (never thrown up), sliding to a stop
    // ('hit'), then dead for good ('dead'): lying there, a standing thing on the road (1.8 x 1.2 m) the traffic and the AI keep clear of, the
    // blood spreading round them (bl: from 0.1 m to blM, 0.9-1.4 m, over ~9 s)
    _runOver(p, vx, vz, f) {
      const R = this.R; this._leaveZebra(p); if (p.grp) this._ungroup(p);
      p.st = 'hit'; p.t = 0; p.vx = vx * f + (R() - 0.5) * 0.6; p.vz = vz * f + (R() - 0.5) * 0.6; p.vy = 0; p.roll = 0; p.spin = 0; p.fear = 0; p.dive = 0;
      p.h = Math.atan2(vz, vx) + (R() - 0.5) * 1.2; p.y = this.T.hy ? this.T.yAt(this._track(p)) : 0; p.bl = 0.1; p.bt = 0; p.blM = 0.9 + 0.5 * R(); p.wid = 1.2; p.len = 1.8;
    }
    _nudge(p, ch, sh, lx, lz, hl, hw) {   // pushed out of the outline of something slow, the short way
      const ox = hl - Math.abs(lx), oz = hw - Math.abs(lz);
      if (oz < ox) { p.x += -sh * Math.sign(lz || 1) * oz; p.z += ch * Math.sign(lz || 1) * oz; } else { p.x += ch * Math.sign(lx) * ox; p.z += sh * Math.sign(lx) * ox; }
    }
    // the race cars against the people: someone inside a car's outline (a little margin) is run over by it (below 2 m/s just pushed aside);
    // the car loses a little speed (~0.06 v + 0.4 m/s) and is jolted, the game hears of it (tf.log); nobody is hit twice. A loose vehicle
    // sliding into someone runs them over too; one driving only ever nudges them aside (it stops for people)
    _hitPeds() {
      for (const p of this.ped) {
        if (p.off || p.st === 'fly' || p.st === 'down' || p.st === 'hit' || p.st === 'dead') continue;
        for (const c of this.cl) {
          const rx = p.x - c.x, rz = p.z - c.z; if (rx * rx + rz * rz > 16) continue;
          const ch = Math.cos(c.h), sh = Math.sin(c.h), lx = rx * ch + rz * sh, lz = -rx * sh + rz * ch, hl = c.m.len / 2 + 0.22, hw = c.m.wid / 2 + 0.22;
          if (Math.abs(lx) > hl || Math.abs(lz) > hw) continue;
          if (c.speed < 2) { this._nudge(p, ch, sh, lx, lz, hl, hw); continue; }
          if (krOn(c) && !c.net) { this._hitPedR(c, p, KC, rx, rz); break; }   // (Realistična: by the two weights, as the traffic there)
          const sp = c.speed, f = 1 - Math.min(sp, 0.06 * sp + 0.4) / sp, vx = c.vx * f, vz = c.vz * f;
          if (!c.net) { c.vx = vx; c.vz = vz; } if (!c.air) { const kc = clamp((c.csKc || 0) + (this.R() - 0.5) * 0.12, -CSK.tapMax, CSK.tapMax); if (!c.net) c.csKc = kc; }   // (a friend's car online: its own phone slows it; the same draws as there)
          this._runOver(p, vx, vz, 0.35);
          fxSrc(c, null, 2); c.fxCar = Math.max(c.fxCar || 0, 2);
          this._event(p.kind === 3 ? 'bike' : 'ped', c, p.x, p.z); if (p.kind !== 3) this._penalty(c);
          break;
        }
      }
      for (const v of this.veh) {
        if (v.off || Math.hypot(v.vx, v.vz) < (v.st ? 3 : 0.5)) continue;
        for (const p of this.ped) {
          if (p.off || p.st === 'fly' || p.st === 'down' || p.st === 'hit' || p.st === 'dead' || p === v.rider) continue;
          const rx = p.x - v.x, rz = p.z - v.z; if (rx * rx + rz * rz > 49) continue;
          const ch = Math.cos(v.h), sh = Math.sin(v.h), lx = rx * ch + rz * sh, lz = -rx * sh + rz * ch, hl = v.len / 2 + 0.2, hw = v.wid / 2 + 0.2;
          if (Math.abs(lx) >= hl || Math.abs(lz) >= hw) continue;
          if (v.st) { this._runOver(p, v.vx, v.vz, 0.4); if (KR) { const k = TF_PED / v.mass; v.vx -= p.vx * k; v.vz -= p.vz * k; } }   // (Realistična: the wreck gives what they take)
          else this._nudge(p, ch, sh, lx, lz, hl, hw);
        }
      }
    }
    // ... someone run over in Realistična (the rules of _hitPeds: on the ground under the car at 0.35 of its speed, dead on the road; the same
    // draws): the car gives exactly the momentum they take, TF_PED kg x their speed, at the place they stood against it (kTake: a heavy car hardly
    // feels it, a light one more; off its middle line its nose is turned a little). Before: 0.06 v + 0.4 m/s whatever the car weighs, 3-4 times
    // what they took
    _hitPedR(c, p, K, rx, rz) {
      const ma = (c.m.mass + (c.fuelKg || 0)) * (c.isPlayer ? K.pm : 1), Ia = c.I * ma / c.m.mass, f = ma / (ma + 0.35 * TF_PED);   // (f: the car's speed after, the two as one push along its way)
      if (!c.air) this.R();   // (the old rule's draw, so the traffic's numbers stay in step; the turn comes from where they stood: kTake)
      this._runOver(p, c.vx * f, c.vz * f, 0.35);
      kTake(c, -TF_PED * p.vx, -TF_PED * p.vz, rx, rz, ma, Ia, K, null);
      fxSrc(c, null, 2); c.fxCar = Math.max(c.fxCar || 0, 2);
      this._event(p.kind === 3 ? 'bike' : 'ped', c, p.x, p.z); if (p.kind !== 3) this._penalty(c);
    }

    // for the AI (and the autopilot): the corridor across the road it may drive in over the next stretch, from the vehicles and the people near
    // its way: one coming down at it keeps it to their right; a slower one going the same way is passed on their left, in the room left beside
    // the oncoming ones or with the other half clear far enough, else it stays behind; something standing (a wreck, someone on the road) is
    // passed on the side with more room. More room in the hairpins (the bodies turn across the road) and at speed. out = { lo, hi: the corridor (m across the
    // road), fol: what it must stay behind ({ o, len, vs }: the thing, its length, its speed along the road) or null }
    aiPlan(c, v, out) {
      const T = this.T, s = this._cs(c), hw = c.m.wid / 2, cl2 = c.m.len / 2, sd = this.sd;   // (the loop: the car's s near the window's, the vehicles' continuous s)
      c.tfStk = v < 1.5 && c.tfFol ? (c.tfStk || 0) + 0.15 : 0;   // (held up for a while: it squeezes by with less room)
      let edge = T.wS(s) - 0.3 + (T.def.pullOff && c.tfStk > 2.5 ? T.def.pullOff : 0), edgeL = edge, edgeR = edge;   // (a narrow road's shoulder too, def.pullOff, once held up)
      if (T.def.barrier) { const ib = T.idx(s), F = c.tfFol, pv = T.roPv;
        if (c.tfStk > 1 && F && F.vs < 0.5 && pv) { const fd = F.o.m ? F.o.q.d : F.o.d; c.tfVg = 20; c.tfVgS = fd > 0.3 ? -1 : fd < -0.3 ? 1 : pv[1][ib] > pv[0][ib] ? 1 : -1; } else c.tfVg = Math.max(0, (c.tfVg || 0) - 1);
        edge = Math.max(edge, Math.min(T.wS(s) + 2.5, Math.min(T.bl[ib], T.br[ib]) - 1.0));
        edgeL = pv && !(c.tfVg > 0 && c.tfVgS < 0) ? Math.max(edgeL, Math.min(edge, pv[0][ib] - 0.3)) : edge; edgeR = pv && !(c.tfVg > 0 && c.tfVgS > 0) ? Math.max(edgeR, Math.min(edge, pv[1][ib] - 0.3)) : edge; }   // (def.barrier: round the traffic over the run-off, on each side only where it is paved (Track.roPv); held up behind something standing still (a bus at its stop, a jam), over the verge on the side away from it too for the next 20 plans (tfVg, tfVgS: it keeps to it while it gets going))
      const sq = c.tfStk > 2.5 ? 0.3 : 1, mg = (os, ol) => { const k = Math.abs(T.k[T.idx(os)]); return (0.9 + Math.max(0.9 * Math.min(1, k * 18), ol * ol * k / 8) + 0.022 * v * 0.7) * sq; };   // (ol * ol * k / 8: a long body's ends off the curve, a truck's in a hairpin)
      let lo = -1e9, hi = 1e9, fg = 1e9, clearL = 1e9, ng = 1e9, nO = null, nLen = 0, nVs = 0;
      out.fol = null;
      for (const o of this.veh) {   // the ones coming down: to their right (keeping left, sd -1: to their left)
        if (o.off || o.st !== 0 || o.dir > 0 || o.v < 1 || o.alt) continue;   // (one standing still: below, with the other things standing; one on its own line round a ring: not on this road)
        const g = o.s - s - cl2 - o.len / 2; if (g < -o.len - 2 || g > 260) continue;
        if (o.d * sd < 1.2 && g > 0 && g < clearL) clearL = g;
        if (g < 20 + (v + o.v) * 2.2) { const m = o.wid / 2 + hw + mg(o.s, o.len) + (o.kind === 4 ? 0.6 : 0);   // (a cyclist: 0.6 m more room)
          if (sd > 0) lo = Math.max(lo, o.d + m); else hi = Math.min(hi, o.d - m); }
      }
      const block = (g, o, len, vs) => { if (g < fg) { fg = g; out.fol = { o, len, vs }; } };
      const one = (o, os, od, ow, olen, vs) => {
        const g = os - s - cl2 - olen / 2, cls = v - Math.max(0, vs);
        if (g < -olen - c.m.len - 1 || g > 20 + Math.max(0, cls) * 4.5 || (vs > 1 && cls < 1 && g > 10)) return;
        if (g < 0) { const m = 0.5 + 0.02 * v; if (c.q.d < od) hi = Math.min(hi, od - ow / 2 - hw - m); else lo = Math.max(lo, od + ow / 2 + hw + m); return; }   // (alongside: keep to its side)
        if (g < ng) { ng = g; nO = o; nLen = olen; nVs = vs; }
        const m = mg(os, olen), pL = od - ow / 2 - hw - m, pR = od + ow / 2 + hw + m, lo2 = Math.max(lo, -edgeL + hw), rL = pL - lo2, rR = Math.min(hi, edgeR - hw) - pR;
        if (vs > 1 && !this.ow) { if (sd < 0) { if (rR >= 0.3 || (pR < edgeR - hw && clearL > g + 45 + v * 2)) lo = Math.max(lo, pR); else block(g, o, olen, vs); return; }   // same way, slower (keeping left: passed on its right)
          if (rL >= 0.3 || (pL > -edgeL + hw && clearL > g + 45 + v * 2)) hi = Math.min(hi, pL); else block(g, o, olen, vs); return; }   // same way, slower
        if (rL >= 0 && rL >= rR) hi = Math.min(hi, pL); else if (rR >= 0) lo = Math.max(lo, pR); else block(g, o, olen, this.ow ? vs : 0);   // standing (a one-way road: anything ahead, on the side with more room)
      };
      for (const o of this.veh) { if (o.off || o.alt || (o.st === 0 && o.dir < 0 && o.v >= 1)) continue; const g = o.s - s; if (g < -20 || g > 220) continue;
        if (this.loop && o.st === 0) { const e = o.lcW > 0 ? this._laneD(o.s, o.lcTo, o.p) : o.dT, a = Math.min(o.d, e), b = Math.max(o.d, e); one(o, o.s, (a + b) / 2, b - a + o.wid, o.len, o.v); continue; }   // (the loop: one moving over, or about to, across both lanes)
        one(o, o.s, o.d, o.kind === 4 && o.st === 0 ? o.wid + 1.2 : o.wid, o.len, o.st === 0 ? o.v * o.dir : 0); }   // (a cyclist: 0.6 m more room)
      for (const p of this.onRoad) { const t = Math.min(1.5, Math.max(0, p.s - s) / Math.max(5, v)), dP = clamp(p.d + (p.dd || 0) * t, -T.wS(p.s) - 1, T.wS(p.s) + 1); one(p, p.s, (p.d + dP) / 2, Math.abs(dP - p.d) + (p.wid || 0.7), p.len || 0.5, 0); }   // (someone on the road: from where they are to where they will be as it gets there; someone lying there dead)
      if (this.race.pol) for (const o of this.race.pol.obstacles(this._obs)) if (!c.police || !o.fresh) one(o, o.s, o.d, o.wid, o.len, 0);   // (logs on the road; a patrol car right behind the player does not see them coming)
      let vE = 0, sLo = -1e9, sHi = 1e9;   // (past a patrol car parked across the road the verge will do: how far out; a roadblock's or a spike strip's gap: a hard limit)
      if (this.race.pol) {
        let u0 = 1e9, u1 = -1e9, ub = null, ug = 1e9, uL = 0, ui = -1;   // (the roadblock: its cars together, from one edge across the road)
        for (const pc of this.race.pol.cars) if (pc !== c && pc.pol.mode !== 'chase' && pc.pol.mode !== 'search') {   // (a patrol car parked: a roadblock, at a strip, an ambush waiting; a wreck, a motorbike down)
          if (pc.pol.mode === 'civil') { if (!c.police) one(pc, pc.q.s, pc.q.d, pc.m.wid, pc.m.len, Math.max(0, pc.vx * T.tx[pc.q.i] + pc.vz * T.tz[pc.q.i])); continue; }   // (the unmarked car before it shows itself: a car of the traffic)
          const rel = pc.h - Math.atan2(T.tz[pc.q.i], T.tx[pc.q.i]), cs = Math.abs(Math.cos(rel)), sn = Math.abs(Math.sin(rel)), W = pc.m.len * sn + pc.m.wid * cs, L = pc.m.len * cs + pc.m.wid * sn;
          const g = pc.q.s - s - cl2 - L / 2; if (g < -L - c.m.len - 1 || g > 25 + v * 3) continue;
          if (pc.pol.block) { u0 = Math.min(u0, pc.q.d - W / 2); u1 = Math.max(u1, pc.q.d + W / 2); if (g < ug) { ug = g; ub = pc; uL = L; ui = pc.q.i; } continue; }
          const i = pc.q.i, eL = T.bl[i] - 0.7, eR = T.br[i] - 0.7, pL = pc.q.d - W / 2 - hw - 0.5, pR = pc.q.d + W / 2 + hw + 0.5, rL = pL - Math.max(lo, -eL + hw), rR = Math.min(hi, eR - hw) - pR;
          if (g < 0) { if (c.q.d < pc.q.d) { hi = Math.min(hi, pL); vE = Math.max(vE, -pL + hw); } else { lo = Math.max(lo, pR); vE = Math.max(vE, pR + hw); } continue; }
          if (rL >= 0 && rL >= rR) { hi = Math.min(hi, pL); vE = Math.max(vE, -pL + hw); } else if (rR >= 0) { lo = Math.max(lo, pR); vE = Math.max(vE, pR + hw); } else block(g, pc, L, 0);
        }
        if (ub) {   // through the gap beside the roadblock (the side with more room; once alongside it, the side it is on)
          const eL = T.bl[ui] - 0.7, eR = T.br[ui] - 0.7, pL = u0 - hw - 0.5, pR = u1 + hw + 0.5, rL = pL - (-eL + hw), rR = (eR - hw) - pR;
          const toL = ug < 0 ? c.q.d < (u0 + u1) / 2 : rL >= rR;
          if ((toL ? rL : rR) < 0 && ug >= 0) block(ug, ub, uL, 0);
          else if (toL) { sHi = Math.min(sHi, pL); vE = Math.max(vE, -pL + hw); } else { sLo = Math.max(sLo, pR); vE = Math.max(vE, pR + hw); }
        }
      }
      if (this.race.pol) for (const sp of this.race.pol.spikes) { const g = sp.s - s - cl2; if (!sp.on || g < -cl2 * 2 || g > 20 + v * 3) continue;   // (a spike strip ahead: through its gap, whatever else is there)
        const mg = T.def.barW ? 0.8 : 0.35; if (sp.side > 0) sHi = Math.min(sHi, sp.d0 - hw - mg); else sLo = Math.max(sLo, sp.d1 + hw + mg); }   // (mg: room to spare where the gap is wide enough: a car swinging across into it does not clip the strip)
      const EL = Math.max(edgeL, vE), ER = Math.max(edgeR, vE);
      if (sLo > lo || sHi < hi) {   // the gap: a hard limit; with no room in it beside the rest, behind the nearest thing, in the gap
        const a = Math.max(lo, sLo), b = Math.min(hi, sHi);
        if (a <= b - 0.2) { lo = a; hi = b; } else { if (nO) block(ng, nO, nLen, Math.max(0, nVs)); lo = sLo > -1e8 ? sLo : -EL + hw; hi = sHi < 1e8 ? sHi : ER - hw; if (lo > hi) lo = hi = sLo > -1e8 ? sLo : sHi; }
      } else if (lo > hi - 0.2 || lo > ER - hw || hi < -EL + hw) { if (nO) block(ng, nO, nLen, Math.max(0, nVs)); lo = Math.min(lo, ER - hw); hi = Math.max(hi, -EL + hw); if (lo > hi) lo = hi = (lo + hi) / 2; }
      out.lo = lo; out.hi = hi; out.edge = vE > Math.min(edgeL, edgeR) ? vE - hw : 0;
      return out;
    }
    // the last resort, every step: something the car would touch soon at the present speeds (0.8 s, up to 1.3 s when closing fast), ahead of it
    // -> brake hard
    aeb(c) {
      const hw = c.m.wid / 2 + 0.2, hl = c.m.len / 2 + 0.3, ch = Math.cos(c.h), sh = Math.sin(c.h);
      const test = (dx, dz, rvx, rvz, oh, ol, ow) => {
        const rel = Math.abs(Math.cos(oh - c.h)), ex = ol * rel + ow * (1 - rel), ez = ow * rel + ol * (1 - rel), hor = clamp(-(rvx * ch + rvz * sh) / 10, 0.8, 1.3);
        for (let k = 1; k <= 4; k++) { const t = k * hor / 4, px = dx + rvx * t, pz = dz + rvz * t, lx = px * ch + pz * sh, lz = -px * sh + pz * ch;
          if (lx > 0 && lx < hl + ex && Math.abs(lz) < hw + ez) return true; }
        return false;
      };
      for (const o of this.veh) { if (o.off || o.hid) continue; const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 900) continue; if (test(dx, dz, o.vx - c.vx, o.vz - c.vz, o.h, o.len / 2, o.wid / 2)) return true; }
      for (const p of this.onRoad) { const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 900) continue; if (test(dx, dz, -c.vx, -c.vz, p.h, p.len ? 0.9 : 0.35, p.len ? 0.6 : 0.35)) return true; }
      return false;
    }
  }

  /* ---------------------------------------------------------------------
     THE ENDLESS DRIVE (Race opts.endless; a circuit, EN.tracks: Bathurst; docs/neskoncna-voznja.md): race.en, the player alone in a window
     of traffic (race.tf, Traffic._winStep) going the race's way round and round the loop, denser every EN.densT s; a clock that runs down
     (the faster the player, the slower), the close passes put seconds on it; points for the speed and for the close passes; the run over
     when the clock is empty, at any touch of a vehicle, at a hard knock on the wall
     --------------------------------------------------------------------- */
  // tracks: the circuits with the mode. By the level (race.opts.difficulty 0-3: easy, medium, hard, super hard): clock the seconds at the
  // start (at most clockMax x that on it); nearT / vnearT the seconds a close (very close) pass puts on it (x 1 + comboAdd a step of the
  // combo over the first); vRef the speed (km/h) over which the clock runs slower: at v, vRef / v of a second a second (twice vRef: half as
  // fast); dens0 the traffic's density at the start, densUp its step every densT s, up to densMax; lc / sb a vehicle's lane changes /
  // sudden brakings on a whim, a second (x heat: 1 + the drive's time / heatT, at most heatMax). The window (m along the road): ahead,
  // behind; spawn / spawnR: a new one at least that far ahead along the road and in a straight line; reset: the window at the start from
  // that far ahead; gap: the least room between two in a lane; sp: the spacing at x1. The traffic on the loop: v (km/h, by TFK's figures:
  // car, van, bus, motorbike, -, truck), vTop (m/s), lat (its grip in the bends x the open road's), lane3 (m from the middle to the edge:
  // three lanes), lcInd (s indicating before it moves over), sbDec (m/s^2), fair (s: the player that close in time keeps a vehicle from
  // moving over or braking in their way). The points: (v - vMin) / vPts a metre of new road (1 a metre at 100 km/h); a close pass at nearV
  // or faster with less than near (vnear) m between the two bodies: nearPts (vnearPts) x km/h / 100, times the combo (x2 ... x comboMax,
  // each within comboT s of the last); overtaking: at least passDv faster than it. The end: the clock empty ('time'), any touch of a
  // vehicle ('touch'; 'crash' when the traffic counts it as one), the wall at more than wallEnd m/s, rolling over, falling off a drop, two
  // wheels gone; a touch of the wall above wallTap m/s breaks the combo. low: the clock's warning (s). mix: a road with no mix of its own
  // [car, van, bus, motorbike, truck]
  const EN = { tracks: ['bathurst'],
    clock: [45, 30, 25, 20], clockMax: 2, nearT: [3, 2, 1.5, 1], vnearT: [5, 4, 3, 2], comboAdd: 0.25, vRef: [35, 50, 65, 80],
    dens0: [1, 1.5, 2, 2.5], densUp: [0.25, 0.5, 0.5, 0.75], densT: 30, densMax: 4, lc: [0.02, 0.03, 0.04, 0.05], sb: [0.006, 0.01, 0.014, 0.02], heatT: 60, heatMax: 3,
    ahead: 1600, behind: 150, spawn: 300, spawnR: 260, reset: 150, gap: 45, sp: 200,
    v: [[70, 110], [65, 100], [60, 85], [80, 110], [15, 25], [60, 85], [65, 90]], vTop: 110 / 3.6, lat: 1.6, lane3: 6.5, lcInd: 1.2, sbDec: 5, fair: 2,
    vMin: 60 / 3.6, vPts: 40 / 3.6, nearV: 70 / 3.6, near: 1.0, vnear: 0.5, nearPts: 200, vnearPts: 500, passDv: 20 / 3.6,
    comboT: 5, comboMax: 5, wallEnd: 6, wallTap: 1.5, low: 5, mix: [0.62, 0.16, 0.06, 0.08, 0.08] };

  class Endless {
    constructor(race) {
      const P = race.player, o = race.opts;
      this.race = race; this.P = P; this.T = race.track; this.tf = race.tf;
      this.lv = clamp(o.difficulty == null ? 1 : Math.round(o.difficulty), 0, 3);   // the level: easy, medium, hard, super hard
      // score = spd (the speed's points) + bonus (the close passes'); dist: the new road driven (m); time: since the line (the clock running
      // since); clock: the seconds left (add: those the close passes put on it, all told); near / vnear: the close passes; combo: the current
      // one (0: none), comboT its time left, comboBest; lap: the laps done since the line; heat: the traffic's whims grow with it
      this.score = 0; this.spd = 0; this.bonus = 0; this.dist = 0; this.time = 0; this.vmax = 0; this.near = 0; this.vnear = 0;
      this.clock = EN.clock[this.lv]; this.add = 0; this.low = false; this.combo = 0; this.comboT = 0; this.comboBest = 0; this.lap = 0; this.heat = 1;
      this.over = null;   // the end: { why ('time', 'touch', 'crash', 'wall', 'roll', 'fall', 'wheels'), t, x, z }
      // the events for the game, in order: log { n, k, pts, add, combo, gap, t } (the last 24; n counts them, = ev): 'near' / 'vnear' (a
      // close pass: pts its points with the combo, add the seconds it put on the clock), 'dens' (the traffic a step denser), 'lap' (a lap
      // done), 'low' (the clock nearly empty), 'tap' (a touch of the wall broke the combo), 'combo0' (it ran out), 'over'
      this.ev = 0; this.log = [];
      this.tfEv = race.tf.ev; this.hw = 0; this.hit = race.tf.win.hit; this.dPrev = P.dist; this.back = 0;
      race.tf.win.dens = EN.dens0[this.lv];
      this.tf._winFill(EN.reset, 0);
    }
    _event(k, pts, gap, add) {
      this.ev++; this.log.push({ n: this.ev, k, pts: pts || 0, add: add || 0, combo: this.combo, gap: gap == null ? 0 : gap, t: this.time });
      if (this.log.length > 24) this.log.shift();
    }
    _end(why) { const P = this.P; this.over = { why, t: this.time, x: P.x, z: P.z }; this.combo = 0; this._event('over'); }
    // after the cars' step (Race._step): the run's end, a touch, the clock, the points, the laps, the density, the close passes
    step(dt) {
      const race = this.race, P = this.P, T = this.T, tf = this.tf, W = tf.win, lv = this.lv;
      if (this.over || race.state !== 'racing' || P.finished) return;
      // a new knock on the wall since the last step: the value up, or down but not nought (the game clears it every frame, game.js); a
      // touch of a vehicle (Traffic._hitVeh: win.hit)
      const hw = P.hitWall || 0, nw = hw > this.hw || (hw > 0 && hw < this.hw) ? hw : 0, hit = W.hit !== this.hit;
      this.hw = hw; this.hit = W.hit;
      let why = null;
      if (tf.ev !== this.tfEv) { for (const e of tf.log) if (e.n > this.tfEv && e.c === P && e.k === 'crash') why = 'crash'; this.tfEv = tf.ev; }
      if (!why && hit) why = 'touch';
      if (!why && nw > EN.wallEnd) why = 'wall';
      if (!why && P.rl) why = 'roll';
      if (!why && P.fall) why = 'fall';
      if (!why && P.wreck && P.wreck.nL >= 2) why = 'wheels';
      if (why) { this._end(why); return; }
      if (nw > EN.wallTap && this.combo > 0) { this.combo = 0; this.comboT = 0; this._event('tap'); }
      // the road driven: only new road counts (none for driving back and forth over a stretch)
      const d = clamp(P.dist - this.dPrev, -3, 3); this.dPrev = P.dist;
      let ds = 0; if (d < 0) this.back -= d; else { const u = Math.min(this.back, d); this.back -= u; ds = d - u; }
      if (race.flyOn) return;   // (the flying start: the clock and the points from the line on)
      this.time += dt;
      // the clock: a second a second, slower over vRef (at v: vRef / v of a second); empty: the end
      const v = P.speed;
      this.clock -= dt * Math.min(1, EN.vRef[lv] / 3.6 / Math.max(1, v));
      if (this.clock <= 0) { this.clock = 0; this._end('time'); return; }
      if (!this.low && this.clock < EN.low) { this.low = true; this._event('low'); } else if (this.low && this.clock > EN.low + 3) this.low = false;
      if (v > EN.vMin && ds > 0) { const p = ds * (v - EN.vMin) / EN.vPts; this.spd += p; this.score += p; }
      this.dist += ds; if (v > this.vmax) this.vmax = v;
      const lap = Math.floor(P.dist / T.len); if (lap > this.lap) { this.lap = lap; this._event('lap'); }
      // the traffic: denser every densT s, its whims more often
      const dn = Math.min(EN.densMax, EN.dens0[lv] + EN.densUp[lv] * Math.floor(this.time / EN.densT));
      if (dn > W.dens + 1e-9) { W.dens = dn; this._event('dens'); }
      this.heat = Math.min(EN.heatMax, 1 + this.time / EN.heatT);
      if (this.combo > 0 && (this.comboT -= dt) <= 0) { this.combo = 0; this.comboT = 0; this._event('combo0'); }
      this._passes(v);
    }
    // the close passes: every vehicle coming up alongside, the least room between the two bodies while alongside (across the road: the two
    // places across it, the car's own half-width turned by its angle to the road), scored once it is behind (o.enM: { min, n alongside, v,
    // dv }); only one overtaken, at least passDv faster than it
    _passes(v) {
      const P = this.P, T = this.T, q = P.q, i = q.i, ar = P.h - Math.atan2(T.tz[i], T.tx[i]), ps = T.startS + P.dist;
      const hwP = Math.abs(Math.sin(ar)) * P.m.len / 2 + Math.abs(Math.cos(ar)) * P.m.wid / 2, va = P.vx * T.tx[i] + P.vz * T.tz[i];   // (va: its speed along the road)
      for (const o of this.tf.veh) {
        if (o.off || o.hid || o.alt || o.st !== 0) { if (o.enM) o.enM = null; continue; }
        const r = o.s - ps, al = (o.len + P.m.len) / 2;
        let M = o.enM;
        if (!M) { if (r > al && r < al + 40) M = o.enM = { min: 1e9, n: 0, v: 0, dv: 0 }; else continue; }
        if (Math.abs(r) < al + 0.5) {
          const g = Math.abs(o.d - q.d) - o.wid / 2 - hwP;
          M.n++; if (g < M.min) { M.min = g; M.v = v; M.dv = va - o.v * o.dir; }
        } else if (r < -al) {
          o.enM = null;
          if (M.n && M.v >= EN.nearV && M.min < EN.near && M.dv >= EN.passDv) this._near(M.min < EN.vnear ? 'vnear' : 'near', M);
        } else if (r > al + 60) o.enM = null;   // (it got away ahead again)
      }
    }
    _near(k, M) {
      const lv = this.lv; this.combo = this.combo > 0 ? Math.min(EN.comboMax, this.combo + 1) : 1; this.comboT = EN.comboT; if (this.combo > this.comboBest) this.comboBest = this.combo;
      const pts = Math.round((k === 'vnear' ? EN.vnearPts : EN.nearPts) * M.v * 3.6 / 100) * this.combo;
      const cap = EN.clock[lv] * EN.clockMax, add = Math.max(0, Math.min(cap - this.clock, (k === 'vnear' ? EN.vnearT : EN.nearT)[lv] * (1 + EN.comboAdd * (this.combo - 1))));
      this.bonus += pts; this.score += pts; this.clock += add; this.add += add; if (k === 'vnear') this.vnear++; else this.near++;
      this._event(k, pts, M.min, add);
    }
  }

  /* ---------------------------------------------------------------------
     THE RUN FROM THE POLICE (Race opts.police; an open road, Vršič): race.pol, the player alone up the road open to traffic (race.tf)
     --------------------------------------------------------------------- */
  // The run begins calmly: the player drives up through Kranjska Gora with nobody after them, to a traffic checkpoint (def.polCheck; see
  // _check): a patrol car at the roadside, an officer on the road stopping the traffic. Stopping for him is the end of it (no documents: told to
  // park at the roadside and come to the police station: arrested); driving off (or through) starts the chase: the checkpoint's patrol car after
  // them, more joining
  // from behind, out of sight, as the heat rises (the distance, people knocked down, patrol cars wrecked, the offences: speeding through the
  // village, driving on its sidewalks, crashing into the traffic, knocking a police motorcyclist off), up to four at once; from the heat
  // POL_DIFF.moto on, now and then a motorcyclist instead (light and quick through the hairpins: it rides on the player's tail rather than
  // ramming them, and comes off when knocked). A patrol car (a VORTEX with a tuned engine)
  // drives the road like the AI, its own corridor through the traffic, faster the farther behind it is, until it is within ~55 m of the
  // player; then it goes for them: at their place a moment ahead, from behind into the bumper, alongside into the rear quarter (the PIT);
  // once the player has stood still for a second it pulls up close behind them and stops there (one alongside or ahead stops where it is).
  // Ahead of the player, out of sight, the police lay spike strips across most of the road (a gap at one edge; the patrol car that brought
  // it parked at the side; laid when the player is 160 m away, pulled in once they are past) and block the road with two cars across it (a
  // gap at one edge; they join the chase once the player is through); from the heat POL_DIFF.heavy on, a heavy roadblock: a van across most
  // of the road and a patrol car, a strip over half of the gap. A tyre over a strip goes flat (Car.flat; less grip, more drag). A patrol
  // car badly damaged, stuck or on flat tyres is out. Busted: nearly stopped (under 10 km/h) with a patrol car within 9 m for 3 s (a meter
  // that fills and drains). The mission is done in the building at the top (def.hideout: a garage on the right just past the pass, its door
  // facing down the road): driving into it (see _goal). A road without a checkpoint or a building (Los Caracoles): the chase from the start,
  // the escape over the finish line.
  // Out of sight: a patrol car (or the helicopter) sees the player close by, or along the road where it runs straight between them (not
  // round a bend or a hairpin: there the road is much longer than the line of sight), up to 170 m. Unseen by all of them for POL_DIFF.hide s
  // in the chase (none of the cars in it within 150 m along the road), they lose the player: the cars in the chase search (no siren,
  // slower), the heat drops a star (two at most that way), nobody joins; seen again by
  // any of them (one searching, one parked at a strip or a roadblock, an ambush, the unmarked car), the chase is on again. The helicopter
  // (from the heat POL_DIFF.heli on; heliT s over them, then it flies off to refuel and is not back for heliCool s) follows the player from
  // above: nobody hides from it. Ambushes: patrol cars waiting with their lights off by the huts (POL_DIFF.amb of them), after the player as
  // soon as they come by. The unmarked car (from the heat POL_DIFF.uc on): a dark saloon driving up the road ahead of the player like the
  // traffic, its hidden lights and siren on once they come up behind it (then it brakes in front of them). Log piles by the road in the
  // woods (def.logs [metres after the start, side]): the player knocking over the stake that holds one sends the logs rolling across the
  // road behind them; a car over a log is jolted and slowed (a patrol car's tyres burst). Everything by the game's difficulty: POL_DIFF.
  const POL_UPG = { motor: 3, gume: 2, zavore: 2, aero: 1 };
  // the police's motorbike (a Car narrow and light, drawn on two wheels) and van (long and heavy; it only ever stands across the road)
  const POL_MOTO = Object.assign({}, MODELS[3], { id: 'polmoto', name: 'POLICIJA', drive: 'MR', mass: 340, a: 0.7, b: 0.74, hcg: 0.6, kI: 0.78, kw: 110, redline: 10500, idle: 1300,
    gears: [2.9, 2.1, 1.66, 1.38, 1.18, 1.04], final: 3.6, rw: 0.3, gripF: 1.12, gripR: 1.16, cDrag: 0.32, down: 0.08, brake: 12.5, steerMax: 0.66, driftLoss: 0.3, len: 2.2, wid: 0.8, body: 'moto', stats: null });
  const POL_VAN = Object.assign({}, MODELS[1], { id: 'polvan', name: 'POLICIJA', drive: 'FF', mass: 2600, a: 1.55, b: 1.75, hcg: 0.8, kI: 1.4, kw: 120, len: 5.3, wid: 2.0, body: 'van', stats: null });
  for (const M of [POL_MOTO, POL_VAN]) M.Tmax = M.kw * 1000 / (M.redline * TAU / 60 * tqShape(1.0));
  ARC.polmoto = { amax: 1.9, kv: 2.4, bscale: 0.8, rmin: 3.2 }; ARC.polvan = { amax: 1.5, kv: 1.8, bscale: 0.8, rmin: 6 };
  CSP.polmoto = { bx: 0.1, coast: -0.08, thr: -0.02, liftP: 0, pwr: 0.02, out: 0.9, turn: 1.2, w: 1.12 };
  // by the game's difficulty (lahka, srednja, težka, super težka; the old 'normal' is now the easy one, the old hard the medium one): how many
  // go for the player at once, the pause after a knock (s, + a random share), how much faster a patrol car far behind drives, how many patrol
  // cars at most, every how many seconds one more joins, the seconds stopped by one to be busted; the seconds out of sight to be lost; the heat
  // from which the helicopter comes (for heliT s, back after heliCool s), from which motorcyclists join, the unmarked car drives ahead, a
  // roadblock is a heavy one; how many ambushes wait by the huts; gap: the plan's strips and roadblocks at least this far apart (m); pace: a
  // patrol car's skill cap; jump: the s the checkpoint's car needs to set off after the player fled; pDmg: the player's damage factor;
  // pit: the s a patrol car keeps pushing into the rear quarter (the PIT) before it backs off; side: the share of the ones joining that come out of
  // a side road ahead of the player (Track.stubs) instead of from behind
  const POL_DIFF = [
    { atk: 2, cool: 1.8, coolR: 1.2, rub: 0.3, max: 4, join: 26, bust: 3, hide: 14, heli: 4, heliT: 60, heliCool: 70, moto: 2, uc: 3, heavy: 3.6, amb: 3, gap: 1400, pace: 1.14, jump: 3, pDmg: 0.35, pit: 0.35, side: 0.3 },
    { atk: 2, cool: 1.1, coolR: 0.8, rub: 0.4, max: 4, join: 20, bust: 2.5, hide: 18, heli: 3.4, heliT: 75, heliCool: 50, moto: 1.6, uc: 2.5, heavy: 3, amb: 4, gap: 1400, pace: 1.14, jump: 2.5, pDmg: 0.45, pit: 0.5, side: 0.45 },
    { atk: 3, cool: 0.8, coolR: 0.6, rub: 0.5, max: 5, join: 16, bust: 2, hide: 22, heli: 2.8, heliT: 90, heliCool: 40, moto: 1.4, uc: 2.2, heavy: 2.6, amb: 5, gap: 1100, pace: 1.17, jump: 2, pDmg: 0.6, pit: 0.65, side: 0.6 },
    { atk: 3, cool: 0.5, coolR: 0.4, rub: 0.6, max: 6, join: 12, bust: 1.6, hide: 26, heli: 2.2, heliT: 120, heliCool: 30, moto: 1.2, uc: 1.8, heavy: 2.2, amb: 6, gap: 900, pace: 1.2, jump: 1.5, pDmg: 0.8, pit: 0.8, side: 0.75 }];
  const POL_AMB = ['Mihov dom', 'Erjavčeva koča', 'Koča na Gozdu', 'Ruski križ', 'Šumica', 'Jasna'];   // the ambushes, in this order by the difficulty: by the huts' (and places') bus stops
  const POL_EUR = { wreck: 26000, moto: 8000, crash: 4500, flat: 350, ram: 900, log: 1200, block: 2500 };   // the rap sheet's damage (EUR): a patrol car wrecked, a motorbike down, a crash into the traffic, a patrol car's burst tyre, a knock, a log hit, a patrol car of a roadblock hit
  class Police {
    constructor(race) {
      const T = race.track;
      this.race = race; this.T = T; this.R = rng(((race.opts.seed || 7) * 104729 + 7) >>> 0); this.RD = rng(((race.opts.seed || 7) * 7919 + 13) >>> 0);   // (RD: the patrol cars' loose panels, Race.step)
      this.D = POL_DIFF[clamp(race.opts.difficulty == null ? 1 : race.opts.difficulty, 0, 3)];
      this.cars = []; this.spikes = []; this.blocks = []; this.nid = 0; this.unit = 0;
      this.heat = 1; this.bust = 0; this.busted = false; this.escaped = false; this.joinT = 0; this.slowT = 0;
      this.wrecked = 0; this.flats = 0; this.hitPeople = 0; this.rams = 0; this._tfEv = 0;
      // the last event for the game ('join', 'spikes', 'block', 'flat', 'ram', 'wreck', 'busted', 'escaped', 'heli', 'heliOut', 'ambush', 'undercover',
      // 'lost', 'spotted', 'motoDown', 'logs', 'logHit'), its place; log: the recent ones with the place along the road and the patrol car's
      // unit number (the radio's messages)
      this.ev = 0; this.evK = ''; this.evX = 0; this.evZ = 0; this.log = [];
      // out of sight: the hiding meter (0..1), how long unseen now, seen this step; lost: they lost the player (searching), lostT how long;
      // cool: the stars the heat lost that way
      this.hide = 0; this.unseenT = 0; this.seen = true; this.lost = false; this.lostT = 0; this.cool = 0;
      this.heli = null; this.heliCool = 0; this.uc = null; this.ucN = 0; this.ucT = 0;
      this.off = { speed: 0, walk: 0, crash: 0, moto: 0 };   // offences: s speeding through the village, s on its sidewalks, crashes into the traffic, police motorcyclists knocked off
      this.st = { blocks: 0, strips: 0, evaded: 0, hideMax: 0, heliT: 0, ambush: 0, logs: 0, logHits: 0, eur: 0 };   // the rap sheet: roadblocks and strips got through, times lost, the longest out of sight, s under the helicopter, ambushes, log piles let go, patrol cars on the logs, the damage
      // where the spike strips and the roadblocks go: straight stretches past the village (no bend tighter than a 200 m radius within 60 m; up
      // among the hairpins a gentle bend will do, 110 m within 40 m), 1.4 km apart at least: two strips, then a roadblock and a strip in turn
      const straight = (s, r, w) => { for (let d = -w; d <= w; d += 4) if (Math.abs(T.k[T.idx(s + d)]) > 1 / r) return false; return true; };
      this.plan = []; let last = -1e9;
      for (let s = T.startS + 3300; s < T.finishS - 600; s += 20) if (s - last > this.D.gap && (straight(s, 200, 60) || (s > T.startS + 8500 && straight(s, 110, 40)))) { const n = this.plan.length; this.plan.push({ s, kind: n < 2 || n % 2 ? 'spike' : 'block', done: false }); last = s; }
      // the ambushes: by the huts, 40 m up the road from their bus stop, off the asphalt on the side with more room
      this.amb = [];
      for (const n of POL_AMB.slice(0, this.D.amb)) { const e = (T.def.stops || []).find(q => q[2] === n); if (!e) continue; const s = T.startS + e[0] + 40, i = T.idx(s); this.amb.push({ s, side: T.br[i] >= T.bl[i] ? 1 : -1, name: n, done: false, car: null }); }
      // the log piles (def.logs): st 0 stacked, 1 let go (the logs rolling, then lying on the road)
      this.traps = (T.def.logs || []).map(([d, side]) => ({ s: T.startS + d, side, st: 0, t: 0, logs: [] }));
      this.mprof = null;
      // the stage of the run: 'free' (nobody after the player yet), 'check' (at the traffic checkpoint), 'chase', 'over' (arrested or the mission
      // done); hold: the game holds the player's brakes; arrestK: 'chk' (arrested at the checkpoint) or 'chase' (busted in the chase)
      this.stage = 'free'; this.hold = false; this.arrestK = ''; this.chkHeat = 0; this.inStub = -1; this.stubEnd = false;   // (inStub: the side road the player is down, -1 none; stubEnd: at its dead end)
      // the traffic checkpoint (def.polCheck = [metres after the start line, side]; see _check): its patrol car parked at the roadside 12 m on,
      // its lights flashing; the officer at the lane's outer edge with a STOP paddle; the box to park in 30 m on at the edge, past the patrol car.
      // A road without one (Los Caracoles): chk null, the chase from the start, the first patrol car on the grid behind the player (off after 2 s)
      const PC = T.def.polCheck;
      if (PC) { const cs = T.startS + PC[0], csd = PC[1], ci = T.idx(cs), bi = T.idx(cs + 30), bd = csd * (T.w - 1.4);
        this.chk = { s: cs, side: csd, st: 'wait', t: 0, still: 0, stopS: 0, cop: { x: T.px[ci] + T.nx[ci] * csd * (T.w - 2.2), z: T.pz[ci] + T.nz[ci] * csd * (T.w - 2.2), y: T.hy[ci], h: T.hd[ci] + Math.PI, act: 'stand', wp: null },
          drv: null, box: { s: cs + 30, d: bd, len: 6.2, wid: 2.7, x: T.px[bi] + T.nx[bi] * bd, z: T.pz[bi] + T.nz[bi] * bd, h: T.hd[bi] }, car: null, held: 0 };
        this.chk.car = this._car(cs + 12, csd * (T.w - 1.25), 0, 'park', 0); this.chk.car.pol.chk = true;
      } else { this.chk = null; this.stage = 'chase'; this._car(T.startS - 38, 2.3, 0, 'chase', 2); }
      // the building at the top (def.hideout { s: metres after the start line of its middle, side, len, wid, door }): along the road beyond the
      // asphalt's edge, its open door at the end facing down the road; walls the cars bump into (collide), the mission done inside (_goal)
      const HO = T.def.hideout;
      if (HO) { const gs = T.startS + HO.s, gi = T.idx(gs), gd = HO.side * (T.w + 0.3 + HO.wid / 2), gh = T.hd[gi], gx = T.px[gi] + T.nx[gi] * gd, gz = T.pz[gi] + T.nz[gi] * gd, ch = Math.cos(gh), sh = Math.sin(gh);
        this.goal = { s: gs, side: HO.side, d: gd, x: gx, z: gz, y: T.hy[gi], h: gh, len: HO.len, wid: HO.wid, door: HO.door,
          doorX0: gx - ch * HO.len / 2 - sh * HO.door / 2, doorZ0: gz - sh * HO.len / 2 + ch * HO.door / 2, doorX1: gx - ch * HO.len / 2 + sh * HO.door / 2, doorZ1: gz - sh * HO.len / 2 - ch * HO.door / 2 };
        // its walls as thin boxes [x, z, heading, length, thickness]: the back, the two sides, the door wall's two pieces beside the opening
        const t = 0.3, L = HO.len, W = HO.wid, dw = (W - HO.door) / 2, at = (lx, lz) => [gx + ch * lx - sh * lz, gz + sh * lx + ch * lz];
        this.goal.walls = [[...at(L / 2, 0), gh, t, W + t], [...at(0, W / 2), gh, L + t, t], [...at(0, -W / 2), gh, L + t, t], [...at(-L / 2, W / 2 - dw / 2), gh, t, dw], [...at(-L / 2, -W / 2 + dw / 2), gh, t, dw]];
      } else this.goal = null;
      const P = race.player;
      if (P) {
        P.dmgK = this.D.pDmg; P.ck = { m: P.m.mass + 90, gl: 0, glT: 1 };   // (ck: the contacts as in GTA, CRASH; the mass with the driver)
        const i = T.idx(P.q.s), d = T.wAt(i) * 0.42 * tfSide(T); P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s;   // (on the traffic's lane: the right one, the left with def.leftHand)
      }
    }
    // a patrol car at s (m along the road), d across it, turned by rot from the road's direction; mode 'chase', 'park', 'wait' (an ambush) or
    // 'civil' (the unmarked car); off `delay` s after the start; kind 'car' (a VORTEX), 'moto', 'van' or 'uc' (the unmarked car, dark)
    _car(s, d, rot, mode, delay, kind) {
      const T = this.T, race = this.race, i = T.idx(s), o = race.opts, K = kind || 'car', moto = K === 'moto', van = K === 'van';
      const M = moto ? POL_MOTO : van ? POL_VAN : MODELS.find(m => m.id === 'vortex');
      const c = new Car(M, { id: 100 + (++this.nid), name: 'POLICIJA', color: K === 'uc' ? 0x22262d : 0xf2f4f6, skill: moto ? 1.08 : 1.05, assist: CSK.aiAssist, phys: o.phys, upg: van ? null : POL_UPG });
      c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i] + rot); if (T.hasElev) { c.y = c.py = T.hy[i]; c.roadY = c.y; }
      c.police = true; c.pol = { mode, kind: K, t: 0, delay: delay || 0, spike: null, unit: van ? 0 : ++this.unit, side: this.R() < 0.5 ? -1 : 1, v0: 0, hitP: -1 };
      c.skCap = moto ? 1.16 : this.D.pace; c.rubber = 1; c.dmgMode = o.damage == null ? 2 : o.damage; c.dmgK = moto ? 0.5 : 0.3; c.wet = race.cars[0] ? race.cars[0].wet : 1; if (race.cars[0]) c.wx = race.cars[0].wx;   // (the weather of the race's cars: its grip and its brakes)
      if (moto) c.vprof = this._motoProf();
      c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.dist = c.q.s - T.startS; c.locked = mode !== 'chase' || race.state !== 'racing' || delay > 0;
      c.ck = { m: moto ? 430 : van ? 2900 : K === 'uc' ? 1650 : 1750, gl: 0, glT: 1 };   // (the real masses with the crew: a patrol saloon, the unmarked car, the van, a motorbike with its rider)
      c.num = 0; this.cars.push(c); return c;
    }
    // the motorcyclists' speed along the road: the race's AI profile, up to 10 % quicker in the slow bends (the hairpins)
    _motoProf() {
      if (this.mprof) return this.mprof;
      const vp = this.race.vprof, out = new Float32Array(vp.length);
      for (let i = 0; i < vp.length; i++) out[i] = vp[i] * (1 + 0.1 * clamp((32 - vp[i]) / 18, 0, 1));
      return (this.mprof = out);
    }
    // a side road (Track.stubs) whose junction lies 100-330 m ahead of the player, out of their sight, long enough to hide a car and with no
    // patrol car in it yet: the nearest one of them now and then a farther one; -1: none
    _stubAhead(P) {
      const T = this.T, L = T.def.sideClosed ? [] : T.stubs || []; let best = -1, bs = 1e9;   // (def.sideClosed: none, their mouths are closed)
      for (const S of L) { const g = S.s0 - P.q.s; if (g < 100 || g > 330 || S.L < S.tb + 14 || this.cars.some(c => c.pol.mode !== 'gone' && ((c.pol.stub && c.pol.stub.k === S.k) || c.q.k === S.k))) continue;   // (one patrol car to a side road)
        const sc = g + this.R() * 120; if (sc < bs) { bs = sc; best = S.k; } }
      return best;
    }
    // the side road nearest to s within r m (long enough to hide a car), -1 none
    _stubNear(s, r) { const L = this.T.def.sideClosed ? [] : this.T.stubs || []; let best = -1, bd = r; for (const S of L) { const d = Math.abs(S.s0 - s); if (d < bd && S.L >= S.tb + 14) { bd = d; best = S.k; } } return best; }
    // a patrol car down side road k facing out towards the road (pol.stub: it waits there until the player is near, then drives out, see polControl)
    _stubCar(k, mode) {
      const T = this.T, S = T.stubs[k], c = this._car(S.s0, 0, 0, mode, 0, 'car');
      stubPlace(c, T, k, clamp(S.tb + 14 + this.R() * 20, S.tb + 8, S.L - 6), -1); c.sPrev = c.q.s; c.dist = c.q.s - T.startS; c.vx = c.vz = 0; c.locked = false;
      c.pol.stub = { k, dir: -1, wait: true, t: 0 };
      return c;
    }
    // the player down a side road (past its mouth) and the police after them (not lost): the radio hears of it (stubIn), and of the dead end
    // (stubEnd: 25 m from its rail). Every patrol car in the chase from 500 m short of its mouth to 90 m past it (and the ones coming up
    // later) goes in after them: the ones past it back down the road to it (polStub); once one is on its way in, the next one
    // stops in the mouth at its side (the way out narrowed, watched). Back out on the road (stubOut): the ones down it turn round and drive out
    // after them, the others carry on as before
    _stubChase() {
      const T = this.T, P = this.race.player, pk = P.q.k >= 0 && P.q.st > T.stubs[P.q.k].tb + 6 && !this.lost ? P.q.k : P.q.k >= 0 ? this.inStub : -1;
      if (pk !== this.inStub) {
        const k0 = this.inStub; this.inStub = pk; this.stubEnd = false;
        if (k0 >= 0) {
          for (const c of this.cars) { const st = c.pol.stub; if (st && st.k === k0 && st.chase) c.pol.stub = c.q.k === k0 ? { k: k0, dir: -1, wait: false, t: 0 } : null; }
          if (pk < 0) this._event('stubOut', P.x, P.z, null, T.stubs[k0].s0, { stub: T.stubs[k0].name, sKind: T.stubs[k0].kind });
        }
        if (pk >= 0) this._event('stubIn', P.x, P.z, null, T.stubs[pk].s0, { stub: T.stubs[pk].name, sKind: T.stubs[pk].kind });
      }
      if (pk < 0) return;
      const S = T.stubs[pk];
      if (!this.stubEnd && P.q.k === pk && P.q.st > S.L - 25) { this.stubEnd = true; this._event('stubEnd', P.x, P.z, null, S.s0, { stub: S.name, sKind: S.kind }); }
      let nIn = 0, blk = false;
      for (const c of this.cars) { const st = c.pol.stub; if (st && st.k === pk && st.chase && c.pol.mode === 'chase') { if (st.block) blk = true; else nIn++; } }
      for (const c of this.cars) {
        if (c.pol.mode !== 'chase' || c.locked || c.pol.stub || c.pol.kind === 'van') continue;
        const g = S.sb - c.q.s; if (g > 500 || g < -90) continue;
        const block = !blk && nIn > 0 && c.pol.kind !== 'moto'; if (block) blk = true; else nIn++;
        c.pol.stub = { k: pk, dir: 1, chase: true, block, bs: this.R() < 0.5 ? -1 : 1, back: g < -6, t: 0 };
      }
    }
    _event(k, x, z, c, s, extra) {
      this.ev++; this.evK = k; this.evX = x; this.evZ = z;
      const P = this.race.player;
      this.log.push(Object.assign({ n: this.ev, k, x, z, s: s != null ? s : c && c.q ? c.q.s : P ? P.q.s : 0, u: c && c.pol ? c.pol.unit : 0, kind: c && c.pol ? c.pol.kind : '' }, extra || null));
      if (this.log.length > 40) this.log.shift();
    }

    // before the cars move: the plan ahead (strips, roadblocks), the ambushes, new patrol cars, the unmarked car, the helicopter, every
    // patrol car's driving
    pre(dt) {
      const race = this.race, P = race.player, T = this.T, D = this.D;
      if (!P) return;
      const run = race.state === 'racing' && !P.finished;
      for (const c of this.cars) { c.hitCar = 0; c.hitWall = 0; }   // (this step's knocks: a motorcyclist knocked hard comes off, see post)
      if (run && this.chk && this.chk.st !== 'done') this._check(dt);
      if (run && this.goal && P.q.s > this.goal.s - 160) { P.parkS = this.goal.s + 2; P.parkD = this.goal.d; }   // (the autopilot (tests, the demo) drives into the building: aiControl's slot)
      if (run && this.stage === 'chase') {
        for (const e of this.plan) if (!e.done && P.q.s > e.s - 500) { e.done = true; if (e.kind === 'spike') this._spike(e.s); else this._block(e.s); }
        for (const a of this.amb) if (!a.done && P.q.s > a.s - 600) { a.done = true; const sk = this._stubNear(a.s - 40, 130);   // (in a side road by the hut when there is one: hidden there, facing out)
          if (sk >= 0) a.car = this._stubCar(sk, 'wait'); else { const i = T.idx(a.s), bar = a.side > 0 ? T.br[i] : T.bl[i]; a.car = this._car(a.s, a.side * Math.min(bar - 1.4, T.wAt(i) + 2.2), -a.side * 0.5, 'wait', 0); } }
        this._stubChase();
        // one more from behind, out of sight (not while they have lost the player); from the heat D.moto on, now and then a motorcyclist. The
        // player down a side road: only the ones after them there count, one more of them, three times as often (up the road to its junction)
        const inS = this.inStub >= 0; let n = 0, nm = 0; for (const c of this.cars) if (c.pol.mode === 'chase' && (!inS || (c.pol.stub && c.pol.stub.chase))) { n++; if (c.pol.kind === 'moto') nm++; }
        const want = Math.min(D.max + (inS ? 1 : 0), 1 + Math.floor(this.heat) + (inS ? 1 : 0));
        if (!this.lost && n < want && (this.joinT += dt * (inS ? 3 : 1)) > D.join && P.q.s - T.startS > 350) {
          this.joinT = 0; const sk = !inS && this.R() < D.side ? this._stubAhead(P) : -1, moto = sk < 0 && this.heat >= D.moto && nm < 2 && this.R() < 0.4;
          if (sk >= 0) { const c = this._stubCar(sk, 'chase'); this._event('join', c.x, c.z, c, T.stubs[sk].s0, { stub: T.stubs[sk].name, sKind: T.stubs[sk].kind }); }   // (out of a side road ahead of them, as it comes)
          else { const c = this._car(P.q.s - 260, 2.3, 0, 'chase', 0, moto ? 'moto' : 'car'), v = Math.min(30, P.speed + 6); c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; c.locked = false; this._event('join', c.x, c.z, c); }
        }
        // the unmarked car: ~420 m ahead of the player (out of sight), on the uphill half of the road at the traffic's pace
        if (!this.uc && this.ucN < 2 && this.heat >= D.uc && !this.lost && (this.ucT += dt) > 3) {
          this.ucT = 0; let s = P.q.s + 420;
          for (let k = 0; k < 6 && race.tf && race.tf.veh.some(v => !v.off && Math.abs(v.s - s) < 30); k++) s += 35;
          if (s < T.finishS - 350) {
            const c = this._car(s, T.wS(s) * 0.42 * tfSide(T), 0, 'civil', 0, 'uc'), v = 13; c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; c.locked = false;
            c.pol.v0 = 14 + this.R() * 4; this.uc = c; this.ucN++;
          }
        }
        // the helicopter: from the heat D.heli on, flying in from ~650 m down the road
        if (!this.heli && !T.def.noHeli && (this.heliCool -= dt) <= 0 && this.heat >= D.heli) {   // (none on a road that has none: def.noHeli)
          const i = T.idx(P.q.s - 650); this.heli = { x: T.px[i], y: T.hy[i] + 150, z: T.pz[i], vx: 0, vy: 0, vz: 0, ax: 0, az: 0, h: T.hd[i], st: 'in', t: 0, fuel: D.heliT, side: this.R() < 0.5 ? -1 : 1 };
          this._event('heli', this.heli.x, this.heli.z, null, P.q.s);
        }
      }
      if (this.heli) this._heli(dt);
      // the two nearest patrol cars (not the motorcyclists) go for the player, the others keep their distance behind them
      const near = this.cars.filter(c => c.pol.mode === 'chase' && !c.locked && c.pol.kind !== 'moto' && P.q.s - c.q.s < 55 && P.q.s - c.q.s > -20).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
      for (const c of this.cars) { c.pol.atk = near.indexOf(c) >= 0 && near.indexOf(c) < D.atk; c.pol.boxF = false; }
      // boxing in (GTA's police): the player crawling (under 16 km/h: after a spin, a crash, not round a hairpin) with two of them close: the second
      // gets round in front of them
      if (P.speed < 4.5 && near.length >= 2 && !(this.slowT > 1)) near[1].pol.boxF = true;
      for (const c of this.cars) {
        const pc = c.pol; pc.t += dt; if (pc.cool > 0) pc.cool -= dt;
        if (c.locked && pc.mode === 'chase' && race.state === 'racing' && race.time >= pc.delay) c.locked = false;
        polControl(c, race, dt);
        c.steer += clamp(c.inSteer - c.steer, -10 * dt, 10 * dt);
        c.step(dt, T);
      }
    }
    // the helicopter: over the player, ~30 m behind them, 16 m to one side, 44 m up (a velocity towards that point, the acceleration limited:
    // it leans into it); refuelling: away down the valley, climbing, gone after 25 s
    _heli(dt) {
      const H = this.heli, P = this.race.player, T = this.T, ch = Math.cos(P.h), sh = Math.sin(P.h);
      H.t += dt;
      let tx, ty, tz;
      if (H.st !== 'out') {
        const gy = P.roadY != null && P.q.i >= 0 ? P.roadY : T.hy[Math.max(0, P.q.i)];
        tx = P.x - ch * 30 - sh * H.side * 16 + P.vx * 0.4; tz = P.z - sh * 30 + ch * H.side * 16 + P.vz * 0.4; ty = gy + 44;
        if (H.st === 'in' && Math.hypot(tx - H.x, tz - H.z) < 140) H.st = 'track';
        if (H.st === 'track') { H.fuel -= dt; this.st.heliT += dt; if (H.fuel <= 0 || P.finished) { H.st = 'out'; H.t = 0; this._event('heliOut', H.x, H.z, null, P.q.s); } }
      } else {
        tx = H.x + Math.cos(H.h) * 400; tz = H.z + Math.sin(H.h) * 400; ty = H.y + 60;
        if (H.t > 25) { this.heli = null; this.heliCool = this.D.heliCool; return; }
      }
      const dx = tx - H.x, dz = tz - H.z, dist = Math.hypot(dx, dz);
      if (H.st !== 'out') { H.ax = clamp(dx * 0.5 + (P.vx - H.vx) * 1.4, -14, 14); H.az = clamp(dz * 0.5 + (P.vz - H.vz) * 1.4, -14, 14); }   // (over the player: a spring to its spot, damped by the speed against theirs: no overshoot)
      else { const want = Math.min(72, dist * 0.8 + 30), wx = dist > 0.1 ? dx / dist * want : 0, wz = dist > 0.1 ? dz / dist * want : 0; H.ax = clamp((wx - H.vx) * 1.6, -12, 12); H.az = clamp((wz - H.vz) * 1.6, -12, 12); }
      H.vx += H.ax * dt; H.vz += H.az * dt; { const v = Math.hypot(H.vx, H.vz); if (v > 72) { H.vx *= 72 / v; H.vz *= 72 / v; } }
      H.vy += (clamp((ty - H.y) * 0.8, -8, 10) - H.vy) * Math.min(1, dt * 1.5);
      H.x += H.vx * dt; H.y += H.vy * dt; H.z += H.vz * dt;
      const sp = Math.hypot(H.vx, H.vz), hT = sp > 4 ? Math.atan2(H.vz, H.vx) : Math.atan2(P.z - H.z, P.x - H.x);
      H.h += wrapPi(hT - H.h) * Math.min(1, dt * 1.2);
    }
    // the patrol cars against the race's car(s), each other and the barriers
    // (a patrol car touching the player keeps pushing for D.pit s (the PIT: the push into the rear quarter has to last to turn them), then
    // keeps its distance for a moment; a hard ram (closing faster than 6 m/s) at once); the building's walls at the top
    collide() {
      const T = this.T, cars = this.race.cars, pc = this.cars, G = this.goal, now = this.race.time;
      for (let i = 0; i < pc.length; i++) {
        const p = pc[i].pol;
        for (const c of cars) { let imp = crashCollide(pc[i], c); const R = c.tl; if (R && !R.fall && !c.net) { const it = crashCollide(pc[i], R); if (it > imp) { imp = it; c.contactX = R.contactX; c.contactZ = R.contactZ; } }   // (its semi-trailer: rammed as the car)
          const R2 = R && R.next; if (R2 && !R2.fall && !c.net) { const it = crashCollide(pc[i], R2); if (it > imp) { imp = it; c.contactX = R2.contactX; c.contactZ = R2.contactZ; } }   // (a road train's second tank too)
          if (imp > 0.3 && c.isPlayer) { if (now - p.hitP > 0.25) p.pushT = now; p.hitP = now;
          if (p.mode === 'chase' && p.kind !== 'moto') { if (imp > 2) { this.rams++; if (!(p.cool > 0) && imp > 4) { this._event('ram', c.contactX, c.contactZ, pc[i]); this.st.eur += POL_EUR.ram; } }
            if (!(p.cool > 0) && (imp > 6 || now - p.pushT > this.D.pit)) p.cool = this.D.cool + this.R() * this.D.coolR; }
          else if (p.block && imp > 4) this.st.eur += POL_EUR.block; } }
        for (let j = i + 1; j < pc.length; j++) crashCollide(pc[i], pc[j]);
        wallCollide(pc[i], T);
      }
      if (G) for (const W of G.walls) { const P = this.race.player; if (P && Math.abs(P.q.s - G.s) < 30) boxCollide(P, W[0], W[1], W[2], W[3], W[4]); for (const c of pc) if (Math.abs(c.q.s - G.s) < 30) boxCollide(c, W[0], W[1], W[2], W[3], W[4]); }
    }
    // does patrol car c see the player? close by (35 m), or with the road running straight between them up to 170 m (round a bend or a
    // hairpin the road is much longer than the line of sight: out of it)
    _sees(c) {
      const P = this.race.player, d = Math.hypot(P.x - c.x, P.z - c.z);
      return d < 35 || (d < 170 && Math.abs(P.q.s - c.q.s) < d * 1.18 + 12);
    }
    // after the cars moved: where the patrol cars are, who sees the player (hiding, lost, found; the ambushes, the unmarked car), the strips
    // (flat tyres), the log piles, the ones out of it, the offences, the heat, busted or escaped
    post(dt) {
      const race = this.race, P = race.player, T = this.T, D = this.D;
      if (!P) return;
      const run = race.state === 'racing' && !P.finished;
      for (const c of this.cars) {
        const q = T.query(c.x, c.z, c.q.i, c.q); c.sPrev = q.s; c.dist = q.s - T.startS; c.wet = P.wet; c.wx = P.wx;
        if (!Number.isFinite(c.x + c.z + c.vx + c.vz)) { c.pol.mode = 'out'; c.x = c.px; c.z = c.pz; c.vx = c.vz = c.w = 0; }
        const m = c.pol.mode;
        if ((m === 'chase' || m === 'search') && !c.locked) {
          const st = c.pol.stub;
          if (st) { st.t += dt; if (st.wait && st.t > 40) st.wait = false;   // (in a side road, driving one: stuck only when it tries to go on and cannot (not waiting, not the one in the mouth, not queued); waiting there 40 s: out)
            if (!st.wait && !st.block && c.speed < 0.5 && c.inThr >= 0.3) c.stuckT += dt; else c.stuckT = Math.max(0, c.stuckT - dt); }
          else if (P.q.s - c.q.s < -25) c.stuckT = 0;   // (got ahead of the player: it waits for them on purpose)
          else if (c.speed < 1.2) c.stuckT += dt; else c.stuckT = Math.max(0, c.stuckT - dt);
          const nFlat = ((c.flat || 0) & 1) + ((c.flat >> 1) & 1) + ((c.flat >> 2) & 1) + ((c.flat >> 3) & 1);
          if (c.pol.kind === 'moto') { if (c.hitCar > 4 || c.hitWall > 6.5 || nFlat >= 1 || c.dmg > 0.45) this._down(c, c.hitCar > 4 ? 'car' : c.hitWall > 6.5 ? 'wall' : nFlat ? 'flat' : 'dmg'); }   // (a motorcyclist knocked, into a barrier, on a burst tyre: off)
          else if (c.dmg >= 0.95 || nFlat >= 3 || (c.stuckT > 6 && Math.abs(P.q.s - c.q.s) < 150)) { c.pol.mode = 'out'; this.wrecked++; this.st.eur += POL_EUR.wreck; this._event('wreck', c.x, c.z, c, null, { why: c.dmg >= 0.95 ? 'dmg' : nFlat >= 3 ? 'flat' : 'stuck' }); }
          else if (c.stuckT > 6) c.pol.mode = 'gone';   // (stuck out of sight: taken off, another will come)
        }
      }
      // lost far behind: gone (a wreck, a van, a motorbike down or an ambush left behind: once 400 m back)
      for (let k = this.cars.length - 1; k >= 0; k--) { const c = this.cars[k], m = c.pol.mode;
        if (P.q.s - c.q.s > 1100 || m === 'gone' || ((m === 'out' || m === 'down' || m === 'wait' || c.pol.kind === 'van') && P.q.s - c.q.s > 400)) { this.cars.splice(k, 1); if (c === this.uc) this.uc = null; } }
      // who sees the player: an ambush that does is after them, the unmarked car shows itself when they come up behind it; out of everyone's
      // sight (the helicopter's too) in the chase, the hiding meter fills: full, they lost the player; seen again, found
      if (run && this.stage === 'chase') {
        let seen = false, by = null;
        for (const c of this.cars) { const m = c.pol.mode;
          if (m === 'civil') { const g = c.q.s - P.q.s; if (g < 42 && g > -6 && Math.abs(P.q.d - c.q.d) < T.wS(c.q.s) * 1.4) this._wake(c); continue; }   // (anywhere across the road behind it: they see the player in the mirror)
          if (!((m === 'chase' && !c.locked) || m === 'search' || m === 'park' || m === 'wait') || !this._sees(c)) continue;
          if (m === 'wait') { if (Math.hypot(P.x - c.x, P.z - c.z) < 110) this._ambush(c); else continue; }
          seen = true; by = by || c; }
        const H = this.heli; if (H && H.st === 'track' && Math.hypot(H.x - P.x, H.z - P.z) < 300) seen = true;
        this.seen = seen;
        let chase = false, close = false; for (const c of this.cars) if (c.pol.mode === 'chase' && !c.locked) { chase = true; if (Math.abs(P.q.s - c.q.s) < 150) close = true; }
        if (this.lost) { this.lostT += dt; if (seen) this._found(by); }
        else if (chase) {
          if (seen || close) { this.unseenT = seen ? 0 : this.unseenT + dt; this.hide = Math.max(0, this.hide - dt * (seen ? 1.5 : 0.3)); }   // (one in the chase close behind round the bend: they still hear the player)
          else { this.unseenT += dt; this.st.hideMax = Math.max(this.st.hideMax, this.unseenT); this.hide = Math.min(1, this.hide + dt / D.hide); if (this.hide >= 1) this._lose(); }
        } else { this.unseenT = 0; this.hide = Math.max(0, this.hide - dt); }
      }
      // the strips: laid when the player is 160 m away, pulled in 8 s after they are past (the patrol car then joins the chase); a wheel over one: flat
      for (let k = this.spikes.length - 1; k >= 0; k--) {
        const sp = this.spikes[k];
        if (!sp.on && !sp.gone && P.q.s > sp.s - 160) { sp.on = true; this._event('spikes', sp.x, sp.z, sp.car, sp.s); }
        if (sp.on && sp.flat0 == null && P.q.s > sp.s - 160) sp.flat0 = P.flat || 0;
        if (!sp.passed && P.q.s > sp.s + 10) { sp.passed = true; if ((P.flat || 0) === sp.flat0) this.st.strips++; }
        if (sp.on && P.q.s > sp.s + 12) { sp.t += dt; if (sp.t > 8) { sp.on = false; sp.gone = true; if (sp.car && sp.car.pol.mode === 'park') { sp.car.pol.mode = this.lost ? 'search' : 'chase'; sp.car.pol.delay = race.time; } } }
        if (sp.gone && P.q.s - sp.s > 600) this.spikes.splice(k, 1);
        if (!sp.on) continue;
        for (let n = -1; n < this.cars.length; n++) { const c = n < 0 ? P : this.cars[n];
          if (!c.wq || c.police && c.pol.mode !== 'chase' && c.pol.mode !== 'search') continue;
          for (let w = 0; w < 4; w++) { const q = c.wq[w]; if (q.i >= 0 && !((c.flat || 0) & (1 << w)) && Math.abs(q.s - sp.s) < 0.5 && q.d > sp.d0 && q.d < sp.d1) {
            c.flat = (c.flat || 0) | (1 << w); if (c.isPlayer) { this.flats++; this._event('flat', c.x, c.z, null, sp.s); } else this.st.eur += POL_EUR.flat; } }
        }
      }
      // the roadblocks: once the player is through, their cars (not the van) join the chase
      for (const c of this.cars) if (c.pol.mode === 'park' && c.pol.block && c.pol.kind !== 'van' && P.q.s > c.q.s + 14) { c.pol.mode = this.lost ? 'search' : 'chase'; c.pol.delay = race.time + 0.8; c.locked = true; }
      for (const b of this.blocks) if (!b.passed && P.q.s > b.s + 12 && !this.busted) { b.passed = true; this.st.blocks++; }
      for (const L of this.traps) this._logs(L, dt);
      // the offences: over 80 km/h where the village has its sidewalks, a wheel on a sidewalk while moving, a crash into the traffic
      const tf = race.tf; if (tf && tf.ev !== this._tfEv) { for (const e of tf.log) if (e.n > this._tfEv && e.c === P) { if (e.k === 'ped' || e.k === 'bike') this.hitPeople++; else if (e.k === 'crash') { this.off.crash++; this.st.eur += POL_EUR.crash; } } this._tfEv = tf.ev; }   // (the traffic's events in order: two in one step both count)
      if (run && T.walk && P.q.i >= 0) {
        const i = P.q.i; if ((T.walk[0][i] > 0.5 || T.walk[1][i] > 0.5) && P.speed > 22.2) this.off.speed += dt;
        if (P.speed > 3) for (let k = 0; k < 4; k++) { const q = P.wq[k]; if (q.i >= 0 && Math.abs(q.d) > T.wAt(q.a) && Math.abs(q.d) < T.wAt(q.a) + T.walk[q.d > 0 ? 1 : 0][q.a]) { this.off.walk += dt; break; } }
      }
      // the heat: the distance, people knocked down, patrol cars wrecked, the offences, fleeing the checkpoint; a star less for every time they lost the player
      this.heat = clamp(1 + (P.q.s - T.startS) / 3500 + this.chkHeat + this.hitPeople * 0.4 + Math.min(1, this.wrecked * 0.1) + this.off.moto * 0.35 + this.off.crash * 0.12 + Math.min(0.6, this.off.speed * 0.02) + Math.min(0.6, this.off.walk * 0.04) - this.cool, 1, 5);
      this.heatMax = Math.max(this.heatMax || 1, this.heat);
      // busted: nearly stopped with a patrol car close by for 3 s (the meter drains at half that pace)
      if (run && this.stage === 'chase') {
        let near = 1e9; for (const c of this.cars) if (c.pol.mode !== 'out' && c.pol.mode !== 'down' && c.pol.mode !== 'civil') near = Math.min(near, Math.hypot(c.x - P.x, c.z - P.z));
        if (P.speed < 2.8 && near < 9) this.bust = Math.min(1, this.bust + dt / D.bust); else this.bust = Math.max(0, this.bust - dt / (2 * D.bust));
        this.slowT = P.speed < 2.8 ? this.slowT + dt : 0;
        if (this.bust >= 1) { this.busted = true; this.arrestK = 'chase'; this.stage = 'over'; this.hold = true; P.finished = true; P.busted = true; P.finishTime = race.time; P.finishPos = 0; P.noReverse = true; this._event('busted', P.x, P.z); }
      }
      if (run && this.goal && this.stage !== 'over') this._goal();
      else if (!this.goal && P.finished && !this.busted && !this.escaped && this.stage === 'chase') { this.escaped = true; this.stage = 'over'; this._event('escaped', P.x, P.z); }   // (a road without a building: over the line)
    }
    // the building at the top: the player's middle 3 m inside past the door, between its walls: the mission is done
    _goal() {
      const G = this.goal, P = this.race.player, ch = Math.cos(G.h), sh = Math.sin(G.h), dx = P.x - G.x, dz = P.z - G.z, lx = dx * ch + dz * sh, lz = -dx * sh + dz * ch;
      if (lx > -G.len / 2 + 3 && lx < G.len / 2 && Math.abs(lz) < G.wid / 2) {
        this.escaped = true; this.stage = 'over'; this.hold = true; P.finished = true; P.finishTime = this.race.time; P.finishPos = 1; P.noReverse = true;
        for (const c of this.cars) if (c.pol.mode === 'chase' || c.pol.mode === 'search') c.pol.mode = 'park';   // (they pull up outside)
        this._event('hideout', P.x, P.z, null, P.q.s);
      }
    }
    // the traffic checkpoint (this.chk, see the constructor): 'wait' until the player is 220 m away, then 'approach' (the officer signals STOP);
    // stopped by the officer (within 18 m before him, nearly still for a second): 'stopped', he walks round the front to the driver's window
    // ('walk'), asks for the documents ('docs': there are none), tells the driver to park in the box at the roadside and come to the station
    // ('park'); parked there (still, lined up, for 1.5 s): 'parked', the brakes held, the driver gets out and both walk to the patrol car:
    // arrested ('done', the run over). Driving off at any point (faster than 3 m/s from a stop, past the officer without stopping, out of the
    // box's reach) or knocking the officer down: 'fled', the chase begins (the checkpoint's car after the player in D.jump s)
    _check(dt) {
      const race = this.race, P = race.player, T = this.T, K = this.chk, cop = K.cop, w = T.w;
      K.t += dt;
      const g = K.s - P.q.s, ch = Math.cos(P.h), sh = Math.sin(P.h), set = (st) => { K.st = st; K.t = 0; };
      K.still = P.speed < 0.5 ? K.still + dt : 0;
      // the officer: walking to his next waypoint (wp), knocked down by a car
      if (cop.act !== 'down') {
        if (cop.wp) { const dx = cop.wp[0] - cop.x, dz = cop.wp[1] - cop.z, d = Math.hypot(dx, dz), v = cop.act === 'run' ? 4.2 : 1.4;
          if (d < v * dt + 0.05) { cop.x = cop.wp[0]; cop.z = cop.wp[1]; cop.wp = cop.wps && cop.wps.length ? cop.wps.shift() : null; if (!cop.wp && cop.act === 'walk') cop.act = 'stand'; }
          else { cop.x += dx / d * v * dt; cop.z += dz / d * v * dt; cop.h = Math.atan2(dz, dx); } }
        const lx = (cop.x - P.x) * ch + (cop.z - P.z) * sh, lz = -(cop.x - P.x) * sh + (cop.z - P.z) * ch;
        if (K.st !== 'fled' && P.speed > 2 && Math.abs(lx) < P.m.len / 2 + 0.25 && Math.abs(lz) < P.m.wid / 2 + 0.25) {   // knocked down by the player: the chase, the offence
          cop.act = 'down'; cop.wp = null; this.hitPeople++; this._flee('hit'); return;
        }
        const ci = T.idx(K.s); cop.y = T.hy[ci];
      }
      const winX = P.x + ch * 0.25 + sh * (P.m.wid / 2 + 0.55), winZ = P.z + sh * 0.25 - ch * (P.m.wid / 2 + 0.55);   // (the driver's window: the car's left side)
      switch (K.st) {
        case 'wait': if (g < 220) { set('approach'); this.stage = 'check'; cop.act = 'signal'; this._event('chkSeen', cop.x, cop.z, K.car, K.s); } break;
        case 'approach':
          if (g < -4) { this._flee('skip'); break; }   // (drove past him)
          P.noReverse = g < 25;   // (near him the brake held at a standstill keeps the car there, as it does once stopped)
          if (K.still > 1 && g < 18 && g > 2.6 && Math.abs(P.q.d - this._copD()) < 7) { set('stopped'); K.stopS = P.q.s; cop.act = 'stand'; P.noReverse = true; this._event('chkStop', cop.x, cop.z, K.car, K.s); }   // (holding the brake must not back the car away from him)
          break;
        case 'stopped': case 'walk': case 'docs':
          if (P.speed > 3 || Math.abs(P.q.s - K.stopS) > 6) { this._flee('drive'); break; }
          if (K.st === 'stopped' && K.t > 1) {   // round the car's front to the driver's window
            const fx = P.x + ch * (P.m.len / 2 + 1.0) + sh * (P.m.wid / 2 + 0.8), fz = P.z + sh * (P.m.len / 2 + 1.0) - ch * (P.m.wid / 2 + 0.8);
            cop.wp = [fx, fz]; cop.wps = [[winX, winZ]]; cop.act = 'walk'; set('walk');
          } else if (K.st === 'walk' && !cop.wp) { cop.h = Math.atan2(P.z - cop.z, P.x - cop.x); cop.act = 'talk'; set('docs'); this._event('chkDocs', cop.x, cop.z, K.car, K.s); }
          else if (K.st === 'docs') {
            if (K.t > 4.5 && !K.said) { K.said = 1; this._event('chkNoDocs', cop.x, cop.z, K.car, K.s); }
            if (K.t > 8) {   // (he goes round the back of the car to the kerb, then along the pavement to beside the box: never in the car's way into it)
              set('park'); K.said = 0; P.noReverse = false; cop.act = 'walk';
              const bx = P.x - ch * (P.m.len / 2 + 1.1), bz = P.z - sh * (P.m.len / 2 + 1.1), lo = P.m.wid / 2 + 0.8, kd = K.side * (w + 0.9), at = (s) => { const i = T.idx(s); return [T.px[i] + T.nx[i] * kd, T.pz[i] + T.nz[i] * kd]; };
              cop.wp = [bx + sh * lo, bz - ch * lo]; cop.wps = [[bx - sh * lo, bz + ch * lo], at(P.q.s - P.m.len / 2 - 1.1), at(K.box.s + K.box.len / 2 - 1)];
              this._event('chkPark', cop.x, cop.z, K.car, K.s);
            }
          }
          break;
        case 'park': {
          const B = K.box, dx = P.x - B.x, dz = P.z - B.z, cb = Math.cos(B.h), sb = Math.sin(B.h), lx = dx * cb + dz * sb, lz = -dx * sb + dz * cb, al = Math.abs(wrapPi(P.h - B.h));
          if (P.q.s > B.s + 30 || P.q.s < K.s - 40 || P.speed > 9) { this._flee('drive'); break; }
          K.inBox = Math.abs(lx) < B.len / 2 + 0.4 && Math.abs(lz) < B.wid / 2 + 0.4 && al < 0.45;
          P.noReverse = Math.abs(lx) < B.len / 2 + 3 && Math.abs(lz) < B.wid / 2 + 2;   // (in it or about to be: the brake held keeps it still; away from it reverse is there to back up into it)
          K.parkT = K.inBox && P.speed < 0.3 ? (K.parkT || 0) + dt : 0;
          if (K.parkT > 1.5) { set('parked'); this.hold = true; P.noReverse = true;
            K.drv = { x: winX, z: winZ, y: P.y, h: P.h + Math.PI / 2, act: 'stand' };
            const ci = T.idx(K.car.q.s), dS = K.side * -1;   // (both walk to the patrol car's kerb-side rear door)
            K.drv.wp = [K.car.x - Math.cos(K.car.h) * 1.2 + Math.sin(K.car.h) * dS * -1.6, K.car.z - Math.sin(K.car.h) * 1.2 - Math.cos(K.car.h) * dS * -1.6];
            cop.wp = [K.drv.wp[0] - Math.cos(K.car.h) * 1.3, K.drv.wp[1] - Math.sin(K.car.h) * 1.3]; cop.wps = null; cop.act = 'walk';
            this._event('chkParked', P.x, P.z, K.car, K.s); }
          break;
        }
        case 'parked': {
          const D2 = K.drv; if (D2 && D2.wp) { const dx = D2.wp[0] - D2.x, dz = D2.wp[1] - D2.z, d = Math.hypot(dx, dz); if (d < 0.07) D2.wp = null; else { D2.x += dx / d * 1.3 * dt; D2.z += dz / d * 1.3 * dt; D2.h = Math.atan2(dz, dx); D2.act = 'walk'; } } else if (D2) D2.act = 'stand';
          if (K.t > 6) { set('done'); this.busted = true; this.arrestK = 'chk'; this.stage = 'over'; P.finished = true; P.busted = true; P.finishTime = race.time; P.finishPos = 0; this._event('arrested', P.x, P.z, K.car, K.s); }
          break;
        }
        case 'fled': if (!cop.wp && cop.act === 'run') cop.act = 'gone'; break;   // (the officer back in his car: off the road)
      }
    }
    _copD() { return this.chk.side * (this.T.w - 2.2); }   // (the officer stands at the lane's outer edge: the traffic he waves on passes beside him)
    // the player fled the checkpoint ('drive' off, 'skip' it, 'hit' the officer): the chase is on: the checkpoint's patrol car after them (its
    // officer runs back to it), the next one joining soon, the heat half a star up
    _flee(why) {
      const K = this.chk, c = K.car, P = this.race.player;
      K.st = 'fled'; K.t = 0; K.drv = null; this.stage = 'chase'; this.hold = false; this.chkHeat = 0.5; this.joinT = this.D.join - 6; P.noReverse = false;
      if (c && c.pol.mode === 'park') { c.pol.mode = 'chase'; c.pol.delay = this.race.time + this.D.jump; c.locked = true; }
      if (K.cop.act !== 'down') { K.cop.act = 'run'; K.cop.wp = c ? [c.x - Math.sin(c.h) * 1.4 * K.side * -1, c.z + Math.cos(c.h) * 1.4 * K.side * -1] : null; K.cop.wps = null; }
      this._event('fled', P.x, P.z, c, P.q.s, { why });
    }
    // the traffic at the checkpoint (for Traffic._drive): an uphill vehicle stops at the officer (its front at the stop line 3 m before him)
    // and is waved on after 4 s, the next one behind it then; none held once the player is within 140 m (the player is the one he stops) or
    // the checkpoint is over; the player stopped by him (until they flee or are taken away): the ones behind the car wait 9 m behind it;
    // -1e9: no stop for it
    holdAt(v, dt) {
      const K = this.chk, P = this.race.player;
      if (!K || v.dir < 0) return -1e9;
      if (v.chkOk && v.s < K.s - 300) v.chkOk = false;   // (round again from the bottom)
      if (K.st === 'stopped' || K.st === 'walk' || K.st === 'docs' || K.st === 'park' || K.st === 'parked') return v.s < P.q.s - 5 ? P.q.s - P.m.len / 2 - 9 : -1e9;   // (the player stopped by him: the ones behind wait 9 m behind the car, none round it past him at its window)
      if (v.chkOk || (K.st !== 'wait' && K.st !== 'approach') || v.s > K.s || K.s - P.q.s < 140) return -1e9;
      const stop = K.s - 3;
      if (stop - v.s - v.len / 2 < 3.5 && v.v < 0.3) { v.chkT = (v.chkT || 0) + dt; if (v.chkT > 4) { v.chkOk = true; v.chkT = 0; return -1e9; } }   // (stopped at the line: its gap to a thing standing ~2.5 m)
      return stop;
    }
    // they lost the player: the chase is a search (no sirens, easy), the heat a star lower, nobody joins; found again: all after them
    _lose() {
      const P = this.race.player;
      this.lost = true; this.lostT = 0; this.hide = 0; this.unseenT = 0; this.cool = Math.min(2, this.cool + 1); this.st.evaded++; this.joinT = 0;
      for (const c of this.cars) if (c.pol.mode === 'chase') c.pol.mode = 'search';
      this._event('lost', P.x, P.z, null, P.q.s);
    }
    _found(by) {
      const P = this.race.player;
      this.lost = false; this.hide = 0; this.unseenT = 0; this.joinT = 0;
      for (const c of this.cars) if (c.pol.mode === 'search') c.pol.mode = 'chase';
      this._event('spotted', P.x, P.z, by, P.q.s);
    }
    _ambush(c) {
      c.pol.mode = 'chase'; c.pol.delay = this.race.time + 0.6; c.locked = true; this.st.ambush++;
      if (this.lost) this._found(c);
      this._event('ambush', c.x, c.z, c);
    }
    _wake(c) {   // the unmarked car shows itself: lights, siren, after the player
      c.pol.mode = 'chase'; c.pol.delay = this.race.time; c.locked = false; c.pol.woke = this.race.time;
      if (this.lost) this._found(c);
      this._event('undercover', c.x, c.z, c);
    }
    // a motorcyclist comes off: the rider thrown onto the road (a person of the traffic's: flies, lies, gets up and stays by the bike), the
    // motorbike slides on and lies there; knocked off by the player: an offence
    _down(c, why) {
      const tf = this.race.tf, byP = this.race.time - c.pol.hitP < 0.3;
      c.pol.mode = 'down'; c.pol.downT = this.race.time;
      if (tf) { const p = tf._ped(3, c.q.s, c.q.d > 0 ? 1 : -1, 'walk'); p.moto = 1; p.pol = 1; p.x = c.x; p.z = c.z; p.y = c.y + 0.9; p.look = 0.37; tf._throw(p, c.vx, c.vz, 0); c.pol.rider = p; }
      if (byP) { this.off.moto++; this.st.eur += POL_EUR.moto; }
      this._event('motoDown', c.x, c.z, c, null, { byP, why });
    }
    // a spike strip across the road at s: from the edge on its side over all but the last 2.8 m (3.6 m on Vršič's wide road) at the other edge; the patrol car that brought it
    // parked just off the road before it, on the strip's side
    _spike(s) {
      const T = this.T, side = this.R() < 0.5 ? -1 : 1, i = T.idx(s), w = T.wAt(i), wk = T.walk ? T.walk[side > 0 ? 1 : 0][i] : 0;
      const gp = T.def.barW ? 3.6 : 2.8, d0 = side > 0 ? -w + gp : -w - 0.6 - wk, d1 = side > 0 ? w + 0.6 + wk : w - gp;   // (gp: the asphalt left at the other edge; more where the barrier is close)
      const sp = { s, d0, d1, side, on: false, gone: false, t: 0, x: T.px[i], z: T.pz[i], car: null };
      sp.car = this._car(s - 7, side * Math.min(w + wk + 1.6, (side > 0 ? T.br[i] : T.bl[i]) - 1.2), 0, 'park', 0);   // (as far off the asphalt as the barrier lets it)
      this.spikes.push(sp);
    }
    // a roadblock at s: patrol cars across the road in a zigzag (each ~4.4 m across it), from one edge to a gap of ~3.5 m at the other (three
    // on the 16.9 m road of Vršič, two on a 13 m one). A heavy one (from the heat D.heavy on): the van across the road from one edge (~5.6 m),
    // patrol cars beside it up to a spike strip (no hole between) over the half of the ~3.5 m left at the other edge next to them (the way
    // through: ~1.8 m of asphalt and the verge)
    _block(s) {
      const T = this.T, w = T.wS(s), g = this.R() < 0.5 ? -1 : 1, heavy = this.heat >= this.D.heavy, cars = [];
      let a, d = -g * w;
      if (heavy) { a = this._car(s, -g * (w - 2.6), -g * 1.4, 'park', 0, 'van'); cars.push(a); d += g * 5.6; }
      else { a = this._car(s, -g * (w - 2.3), -g * 1.2, 'park', 0); cars.push(a); d += g * 4.4; }
      for (let k = 1; g * (d + g * 2.2) < w - 3.5 - (heavy ? 1 : 2.2); k++) { const cg = heavy ? Math.min(g * (d + g * 2.2), w - 5.7) : g * (d + g * 2.2), c = this._car(s + 3.4 * k, g * cg, (k % 2 ? g : -g) * 1.25, 'park', 0); cars.push(c); d = g * (cg + 2.2); }   // (a heavy one: the last car up to the strip, overlapping the one before it: no hole between)
      if (heavy) { const i = T.idx(s - 4), e0 = w - 3.5, e1 = w - 1.75;
        this.spikes.push({ s: s - 4, d0: g > 0 ? e0 : -e1, d1: g > 0 ? e1 : -e0, side: -g, on: true, gone: false, t: 0, x: T.px[i], z: T.pz[i], car: null, heavy: true }); }
      const b = cars[cars.length - 1];
      for (const c of cars) c.pol.block = true;
      this.blocks.push({ s, heavy, passed: false });
      const tf = this.race.tf; if (tf) for (const v of tf.veh) if (!v.off && Math.abs(v.s - s) < 150) tf._recycle(v);   // (the road closed there: the traffic by it gone, out of the player's sight 500 m below)
      this._event('block', a.x, a.z, b, s, { heavy });
    }
    // a log pile: the stake at the road's edge knocked over by the player lets the logs go (six, 5-6.4 m long): they roll down the bank and
    // across the road (turning as they go), slowing on the asphalt; every car near them: a wheel onto a log jolts it (slowed, knocked
    // aside; a patrol car's tyre bursts now and then, it takes damage). Cleared once the player is 700 m on
    _logs(L, dt) {
      const T = this.T, P = this.race.player, w = T.wS(L.s), R = this.R;
      if (L.st === 0) {
        if (Math.abs(P.q.s - L.s) < P.m.len / 2 + 0.6 && Math.abs(P.q.d - L.side * (w + 0.9)) < P.m.wid / 2 + 0.45 && P.speed > 2.5) this._drop(L);
        return;
      }
      if (L.st !== 1) return;
      L.t += dt;
      const lo = -(T.bl[T.idx(L.s)] - 0.5), hi = T.br[T.idx(L.s)] - 0.5;
      for (const g of L.logs) {
        if (g.v !== 0) {
          const ad = Math.abs(g.d); g.v += (ad > w + 0.3 ? -L.side * 3 : -Math.sign(g.v) * 3.2) * dt;   // (down the bank: faster; on the road: slowing)
          if (ad <= w + 0.3 && g.v * -L.side <= 0.15) g.v = 0;
          g.d = clamp(g.d + g.v * dt, lo, hi); if (g.d === lo || g.d === hi) g.v = 0;
          g.a += g.spin * dt * (g.v ? 1 : 0); g.rl += g.v * dt / g.r;
        }
        const i = T.idx(g.s), hd = Math.atan2(T.tz[i], T.tx[i]) + g.a; g.x = T.px[i] + T.nx[i] * g.d; g.z = T.pz[i] + T.nz[i] * g.d; g.ux = Math.cos(hd); g.uz = Math.sin(hd);
      }
      for (let n = -1; n < this.cars.length; n++) { const c = n < 0 ? P : this.cars[n]; if (Math.abs(c.q.s - L.s) > 20 || (c.police && c.pol.mode !== 'chase' && c.pol.mode !== 'search')) continue;
        if (c.logT > 0) { c.logT -= dt; continue; }
        const M = c.m, ch = Math.cos(c.h), sh = Math.sin(c.h);
        for (let k = 0; k < 4 && !(c.logT > 0); k++) { const lx = k < 2 ? M.a : -M.b, lz = k & 1 ? c.tw : -c.tw, wx = c.x + lx * ch - lz * sh, wz = c.z + lx * sh + lz * ch;
          for (const g of L.logs) { const rx = wx - g.x, rz = wz - g.z, t = clamp(rx * g.ux + rz * g.uz, -g.len / 2, g.len / 2), ex = rx - g.ux * t, ez = rz - g.uz * t;
            if (ex * ex + ez * ez > (g.r + 0.3) * (g.r + 0.3)) continue;
            const sp = c.speed, kk = clamp(0.05 + sp * 0.004, 0.05, 0.2); c.vx *= 1 - kk; c.vz *= 1 - kk; c.logT = 0.14;
            c.csKc = clamp((c.csKc || 0) + (R() - 0.5) * 0.35, -CSK.tapMax, CSK.tapMax);
            fxSrc(c, null, 3 + sp * 0.12); c.fxCar = Math.max(c.fxCar || 0, 3 + sp * 0.12); c.contactX = wx; c.contactZ = wz;
            if (c.police) { c.dmg = Math.min(1, c.dmg + 0.04 + sp * 0.005); if (sp > 9 && R() < 0.5) c.flat = (c.flat || 0) | (1 << k); this.st.logHits++; this.st.eur += POL_EUR.log; this._event('logHit', wx, wz, c); }
            else knock(c, 0.01 + sp * 0.0008);
            break; } } }
      if (P.q.s - L.s > 700 && L.t > 20) { L.st = 2; L.logs.length = 0; }
    }
    _drop(L) {
      const T = this.T, w = T.wS(L.s), R = this.R, P = this.race.player;
      L.st = 1; L.t = 0; this.st.logs++;
      const i = T.idx(L.s), bar = L.side > 0 ? T.br[i] : T.bl[i];   // (from the bank just inside the barrier: the road may be wide and the barrier close)
      for (let k = 0; k < 6; k++) L.logs.push({ s: L.s + (k - 2.5) * 1.5 + (R() - 0.5) * 0.8, d: L.side * Math.min(w + 2.3 + (k % 3) * 0.5, bar - 0.6 - (k % 3) * 0.3), v: -L.side * (5 + R() * 3.5), a: (R() - 0.5) * 0.5, spin: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.55), rl: 0, len: 5 + R() * 1.4, r: 0.2 + R() * 0.07, x: 0, z: 0, ux: 1, uz: 0 });
      this._event('logs', P.x, P.z, null, L.s);
    }
    // the logs lying on the road (and rolling onto it) as things standing in the way, for the traffic and the AI: { s, d, wid, len } (across and
    // along the road), fresh (the first 2 s after they settled: the patrol cars right behind do not see them in time)
    obstacles(out) {
      out.length = 0;
      for (const L of this.traps) if (L.st === 1) for (const g of L.logs) { const i = this.T.idx(g.s), ca = Math.abs(Math.cos(g.a)), sa = Math.abs(Math.sin(g.a));
        out.push({ s: g.s, d: g.d, wid: g.len * sa + g.r * 2 + 0.2, len: g.len * ca + g.r * 2, fresh: L.t < 3.5, log: true, i }); }
      return out;
    }
  }
  // a patrol car's driving: parked (a strip, a roadblock, an ambush waiting), out or a motorbike down: brakes on. The unmarked car before it
  // shows itself: up the road like the traffic (civilDrive). Searching: along the road like the AI, easy. Chasing: the AI's (aiControl: the
  // road, the corridor through the traffic, faster the farther behind), and within ~55 m of the player it goes for them (see Police); a
  // motorcyclist rides on their tail; the unmarked car woken ahead of them slows in front of them
  function polControl(c, race, dt) {
    const P = race.player, pc = c.pol;
    c.noReverse = true;   // (a patrol car holding its brake stays put, a wreck too; only turning round backs it up: roadTurn, stubDrive)
    if (pc.mode === 'civil' && !c.locked) { civilDrive(c, race); return; }
    if (pc.stub && !c.locked && P && race.pol.stage !== 'over' && (pc.mode === 'chase' || pc.mode === 'search') && polStub(c, race, pc.stub, dt)) return;
    if ((pc.mode !== 'chase' && pc.mode !== 'search') || c.locked || !P || race.pol.stage === 'over') { c.inThr = 0; c.inBrk = 1; c.inSteer = 0; c.inHand = 0; return; }
    const gap = P.q.s - c.q.s, moto = pc.kind === 'moto';
    c.skCap = pc.mode === 'search' ? 0.8 : moto ? 1.16 : race.pol.D.pace;
    if (pc.mode === 'search') { c.rubber = 1; aiControl(c, race, dt); return; }
    if (pc.boxF && gap > -18 && gap < 30 && !P.finished && pc.kind !== 'moto') {   // (boxing them in: round them to a spot 6 m ahead of them, a little to the side, at their speed)
      const T = race.track, ch = Math.cos(P.h), sh = Math.sin(P.h), sd = pc.side; aiControl(c, race, dt);
      const tx = P.x + ch * 7 - sh * sd * 1.6, tz = P.z + sh * 7 + ch * sd * 1.6, ahead = (c.x - P.x) * ch + (c.z - P.z) * sh; steerAt(c, tx, tz);
      const vT = P.speed + clamp((7 - ahead) * 0.6, -3, 6); c.inThr = c.speed < vT ? 0.8 : 0; c.inBrk = c.speed > vT + 1 ? clamp((c.speed - vT) / 4, 0.2, 1) : 0; c.inHand = 0; return;
    }
    if (gap < -25 && !P.finished && c.q.k < 0) { aiControl(c, race, dt); c.inThr = 0; c.inBrk = 1; return; }   // (got ahead of them: stops and waits for them to come by; out of a side road onto the road first)
    c.rubber = 1 + clamp((gap - 50) / 350, 0, race.pol.D.rub);
    aiControl(c, race, dt);
    if (P.finished || gap > 55 || gap < -20 || P.busted) return;
    const sp = c.speed, ch = Math.cos(P.h), sh = Math.sin(P.h), lat = (c.x - P.x) * -sh + (c.z - P.z) * ch, sd = lat > 0 ? 1 : -1, T = race.track;
    if (gap > 4 && !(race.pol.slowT > 1)) { let k = 0; for (let s = c.q.s; s < P.q.s + 8; s += 4) k = Math.max(k, Math.abs(T.k[T.idx(s)])); if (k > 1 / 45) { if (gap < (moto ? 8 : 11)) c.inThr = Math.min(c.inThr, 0.25); return; } }   // (a hairpin between them: along the road, not across it)
    let tx = P.x, tz = P.z;
    if (race.pol.slowT > 1 && gap < 45) {   // (the player stopped for a second: up close behind them, a little to its side, and stop there: the arrest; a motorcyclist alongside; one alongside or ahead stops where it is)
      if (gap < (moto ? 0.5 : 3)) { c.inThr = 0; c.inBrk = 1; c.inHand = 0; return; }
      const back = moto ? 1.2 : 5.2, off = moto ? 2.3 : 1.1;
      tx = P.x - ch * back - sh * sd * off; tz = P.z - sh * back + ch * sd * off;
      const dd = Math.hypot(tx - c.x, tz - c.z); steerAt(c, tx, tz);
      c.inThr = dd > 2.5 && sp < Math.min(14, dd * 0.8) ? clamp(dd / 15, 0.25, 1) : 0; c.inBrk = dd < 2.5 || sp > dd * 0.9 + 1 ? 0.7 : 0; c.inHand = 0; return;
    }
    if (moto) {   // a motorcyclist: on their tail, ~7 m back and 1.7 m to its side (braking for the bends as the AI does); never rams them
      const back = 7 + 1.5 * Math.sin(pc.t * 0.7), aiB = c.inBrk; tx = P.x - ch * back - sh * pc.side * 1.7 + P.vx * 0.25; tz = P.z - sh * back + ch * pc.side * 1.7 + P.vz * 0.25;
      steerAt(c, tx, tz); const g2 = gap - back; c.inThr = g2 > 3 ? 1 : g2 > 0 ? 0.55 : 0; c.inBrk = g2 < -1.5 ? clamp(-g2 * 0.25, 0.2, 1) : 0; c.inHand = 0;
      if (aiB > 0.3) { c.inThr = 0; c.inBrk = Math.max(c.inBrk, aiB); } return;
    }
    if (pc.kind === 'uc' && gap < 0) {   // the unmarked car woken ahead of them: in front of them on their line, slower than them (a brake test), until they are past
      const i = T.idx(c.q.s + 12); tx = T.px[i] + T.nx[i] * P.q.d; tz = T.pz[i] + T.nz[i] * P.q.d; steerAt(c, tx, tz);
      c.inThr = sp < P.speed - 3 ? 0.4 : 0; c.inBrk = sp > P.speed - 1 ? 0.2 : 0; c.inHand = 0; return;
    }
    const t = clamp((gap - 1) / Math.max(6, sp - P.speed + 5), 0.05, 0.6);
    tx = P.x + P.vx * t; tz = P.z + P.vz * t;
    // (inside ~50 m no faster than the player plus a closing speed that shrinks with the gap: a push of 2-4 m/s at the contact, the ram of GTA's
    // police (3-8 m/s), not a missile into the bumper: with the contacts as they are (no bounce) a car run into at 30 m/s is wrecked, not stopped)
    const cap = (g) => { const vC = P.speed + clamp(1.5 + g * 0.22, 1.5, 9); if (sp > vC) { c.inThr = 0; c.inBrk = Math.max(c.inBrk, sp > vC + 1.5 ? clamp((sp - vC) / 5, 0.15, 1) : 0); } };
    if (!pc.atk || pc.cool > 0) {   // (not its turn, or just knocked them: on their tail, 12 m back)
      const back = pc.atk ? 9 : 14; tx = P.x - ch * back + P.vx * 0.3; tz = P.z - sh * back + P.vz * 0.3;
      steerAt(c, tx, tz); const g2 = gap - back; c.inThr = g2 > 4 ? 1 : g2 > 0 ? 0.4 : 0; c.inBrk = g2 < -2 ? 0.5 : 0; c.inHand = 0; cap(Math.max(0, g2)); return;
    }
    if (Math.abs(gap) < 4.5) { tx = P.x - ch * 1.4 - sh * sd * 0.2; tz = P.z - sh * 1.4 + ch * sd * 0.2; }   // alongside: into the rear quarter
    steerAt(c, tx, tz);
    c.inThr = 1; c.inBrk = 0; c.inHand = 0; cap(Math.max(0, gap - 4));
  }
  // a patrol car's side road (pol.stub { k, dir, wait, chase, block, bs, back }): waiting down it (facing out) until the player is 140 m or less
  // from its junction, then out (stubDrive) and after them. After the player down one (chase): short of its mouth along the road (the chase's
  // driving, slow enough to turn in), past it backing down the road to it (roadRev), then in (stubDrive); the block stopping in its mouth at
  // one side (bs), the others on to the player and at them once close (the push held to a few m/s); the player past one on the way out: it
  // turns round and follows them out. Returns true when it drove the car this step (false: the chase's own)
  function polStub(c, race, st, dt) {
    const T = race.track, P = race.player, S = T.stubs && T.stubs[st.k]; if (!S) { c.pol.stub = null; return false; }
    if (st.dir < 0) {
      if (st.wait) { if (Math.abs(S.s0 - P.q.s) < 140 || P.q.s > S.s0) st.wait = false; else { c.inThr = 0; c.inBrk = 1; c.inSteer = 0; c.inHand = 0; return true; } }
      if (stubDrive(c, race, st.k, -1)) { c.pol.stub = null; return false; }
      stubQueue(c, race, S, -1); return true;
    }
    const ck = c.q.k === st.k, pk = P.q.k === st.k, dP = Math.hypot(P.x - c.x, P.z - c.z), g = S.sb - c.q.s;
    if (!ck) {
      if (st.back || g < -6) { st.back = true; if (!roadRev(c, race, S)) return true; st.back = false; }   // (past its mouth: back down the road to it)
      else if (g > 25) {   // (short of it: along the road, at most the speed that still makes the turn in)
        c.rubber = 1; c.skCap = race.pol.D.pace; aiControl(c, race, dt);
        const vM = Math.sqrt(49 + 9 * Math.max(0, g - 14)); if (c.speed > vM) { c.inThr = 0; c.inBrk = Math.max(c.inBrk, clamp((c.speed - vM) / 4, 0.25, 1)); }
        return true;
      }
    }
    if (st.block) { const tB = Math.min(S.L - 8, Math.max(S.tb, S.tv[0], S.tv[1]) + 2); if (ck && c.q.st > tB) { c.inThr = 0; c.inBrk = 1; c.inSteer = 0; c.inHand = 0; return true; } stubDrive(c, race, st.k, 1, st.bs * Math.max(0, T.stubHw(S, tB, st.bs) - 1.1, S.hw - 0.6)); stubQueue(c, race, S, 1); return true; }   // (at the side of its mouth, where all of it has left the road: by its corner's kerb return, at least its own edge)
    if (ck && pk && P.q.st < c.q.st - 5 && dP > 7) { c.pol.stub = { k: st.k, dir: -1, wait: false, t: 0, chase: true }; return polStub(c, race, c.pol.stub, dt); }   // (they got past it: round and after them)
    if (ck && pk && P.q.st > c.q.st && dP < 22 && P.speed < 6) {   // (close to them down there, them slow (stopped, turning round): at them, the push held to a few m/s)
      steerAt(c, P.x, P.z); const vC = P.speed + clamp(dP * 0.25, 1, 5); c.inThr = c.speed < vC ? 0.8 : 0; c.inBrk = c.speed > vC + 1.5 ? 0.6 : 0; c.inHand = 0;
    } else {   // (in along it, on their tail when close (no faster than them and 2 m/s); past the one stopped in its mouth on the other side of it)
      let off = 0; const me = ck ? c.q.st : 0;
      for (const o of race.pol.cars) { const ot = o.pol.stub; if (o !== c && ot && ot.block && ot.k === st.k && o.q.k === st.k && o.q.st > me - 4 && o.q.st < me + 25) off = -ot.bs * 1.2; }
      stubDrive(c, race, st.k, 1, off);
      if (ck && pk && P.q.st > c.q.st && dP < 16 && c.speed > P.speed + 2) { c.inThr = 0; c.inBrk = Math.max(c.inBrk, clamp((c.speed - P.speed - 2) / 4, 0.2, 1)); }
    }
    stubQueue(c, race, S, 1); return true;
  }
  // a patrol car in a side road (or on its way in or out) behind a fellow one further along it (not a wreck or a motorbike down) in its way
  // (within 10 m ahead, overlapping across): held back to stay ~1.5 m off its bumper, so they queue rather than push into each other (with the
  // contacts as they are two pushing at each other would stay locked); not while it turns round
  function stubQueue(c, race, S, dir) {
    const sd = _sd.get(c); if (sd && sd.ph) return;
    const pr = (o) => (o.q.k === S.k ? o.q.st : S.tb - Math.abs(S.sb - o.q.s)) * dir, me = pr(c), hx = Math.cos(c.h), hz = Math.sin(c.h);
    let vQ = 1e9;
    for (const o of race.pol.cars) {
      const m = o.pol.mode; if (o === c || m === 'out' || m === 'down' || m === 'gone' || pr(o) <= me || (o.pol.stub && o.pol.stub.block && o.speed < 0.5)) continue;   // (the one stopped in the mouth: passed, not queued behind)
      const dx = o.x - c.x, dz = o.z - c.z, a = dx * hx + dz * hz, l = Math.abs(-dx * hz + dz * hx);
      if (a > 0 && a < 10 + (c.m.len + o.m.len) / 2 && l < (c.m.wid + o.m.wid) / 2 + 0.5) vQ = Math.min(vQ, Math.max(0, (a - (c.m.len + o.m.len) / 2 - 1.5) * 1.2));
    }
    if (c.speed > vQ) { c.inThr = 0; c.inBrk = Math.max(c.inBrk, clamp((c.speed - vQ) / 3, 0.3, 1)); }
  }
  // backing down the road to side road S's mouth (a patrol car that overshot it): stopped first, then back on its side of the road at up to
  // 5 m/s (easing near it), its rear steered after a point down the road; true once 8 m short of the mouth and stopped (then in, forward)
  function roadRev(c, race, S) {
    const T = race.track, g = S.sb - c.q.s; c.inHand = 0; c.inSteer = 0;
    if (g > 8) { c.inBrk = 0; c.inThr = c.vl < -0.3 ? 0.7 : 0; return c.vl > -0.3; }   // (there: stop (the throttle brakes it backing up), done)
    c.noReverse = false;
    if (c.vl > 0.3) { c.inThr = 0; c.inBrk = 1; return false; }   // (still rolling on: stop; held at a standstill the brake then backs it up)
    const v = -c.vl, iA = T.idx(c.q.s - 5 - v * 0.6), dA = S.side * (T.wAt(iA) - 2.6), ax = T.px[iA] + T.nx[iA] * dA, az = T.pz[iA] + T.nz[iA] * dA;
    const bx = -Math.cos(c.h), bz = -Math.sin(c.h), dx = ax - c.x, dz = az - c.z, err = Math.atan2(bx * dz - bz * dx, bx * dx + bz * dz);
    c.inSteer = clamp(-err * 1.6, -1, 1);   // (backing up, the lock turns the car the other way)
    const vT = clamp(1.5 + (8 - g) * 0.12, 1.5, 5);
    c.inThr = v > vT + 1 ? 0.5 : 0; c.inBrk = v < vT ? 0.6 : 0;
    return false;
  }
  // the unmarked car before it shows itself: up the road on its right half (left: def.leftHand) at the traffic's pace (its own a little brisker), braking for
  // whatever is ahead (the traffic's own last resort, aeb)
  function civilDrive(c, race) {
    const T = race.track, q = c.q, v = c.speed, i = T.idx(q.s + Math.max(12, v)), lane = T.wAt(i) * 0.42 * tfSide(T);
    steerAt(c, T.px[i] + T.nx[i] * lane, T.pz[i] + T.nz[i] * lane);
    const vT = Math.min(c.pol.v0 || 16, race.tf ? race.tf.vp[1][T.idx(q.s + v * 1.2 + 6)] * 1.05 : 20);
    let thr = v < vT - 0.4 ? clamp((vT - v) / 5, 0.2, 0.7) : 0, brk = v > vT + 0.8 ? clamp((v - vT) / 6, 0.15, 0.8) : 0;
    if (race.tf && v > 1 && race.tf.aeb(c)) { thr = 0; brk = 1; }
    c.inThr = thr; c.inBrk = brk; c.inHand = 0;
  }
  // a retired car (Race.retire) on its way off the line: it steers for its side's run-off (its centre 1.6 m past where its inner edge
  // clears the asphalt, nearer where the barrier is), eases off to a crawl on the way (7 m/s: no hard stop on the racing line) and drives
  // on at that pace once slower (one that retired standing, or spun, too; facing the wrong way: to the run-off ahead of its nose); there
  // (retiredOff) it stops and stands (wreck.stop). W.cr: seconds spent at a crawl short of it (the marshals take over, see Race._wreckStep)
  function retireControl(c, race, dt) {
    const T = race.track, q = c.q, W = c.wreck, v = Math.max(0, c.vl), hw = c.m.wid * 0.5;
    c.inHand = 0;
    if (retiredOff(T, c, 0.3)) {   // there: brake to a stop, then stand
      if (v <= 0.8) { parkBrake(c); W.stop = true; W.cr = 0; } else { c.inThr = 0; c.inBrk = 0.5; c.inSteer = 0; }
      return;
    }
    const lim = (W.side > 0 ? q.br : q.bl) - hw - 0.4, out = W.side * Math.max(T.w * 0.4, Math.min(T.w + hw + 1.6, lim));
    const back = Math.cos(c.h) * q.tx + Math.sin(c.h) * q.tz < 0, la = 4 + v * 0.7, i = T.idx(q.s + (back ? -la : la));
    steerAt(c, T.px[i] + T.nx[i] * out, T.pz[i] + T.nz[i] * out);
    if (v > 9) { c.inThr = 0; c.inBrk = clamp((v - 7) / 40, 0.12, 0.3); }
    else if (v < 6) { c.inThr = clamp(0.3 + (7 - v) * 0.04, 0.3, 0.6); c.inBrk = 0; }
    else { c.inThr = 0.15; c.inBrk = 0; }
    if (v < 2.5) W.cr += dt;
  }
  // where a retired car may stand (tol: how far its inner edge must be past the asphalt's edge): off the asphalt, or as far out as the
  // barrier lets it where the run-off is a little narrower than the car (0.7 m of it on the asphalt at most: GOLJAT's 3.2 m in Monaco),
  // and not in the way into or out of the pit lane (its side of the road)
  function retiredOff(T, c, tol) {
    const q = c.q, W = c.wreck, hw = c.m.wid * 0.5, ld = W.side * q.d, lim = (W.side > 0 ? q.br : q.bl) - hw - 0.4, pz = W.side > 0 && T.def.pit ? T.pitAt(q.s) : null;
    if ((pz && pz.gap) || (W.side === (T.def.pit && T.def.pit[0] < 0 ? -1 : 1) && T.pitLead(q.s) >= 0)) return false;   // (nor in the deceleration or acceleration lane: Track.pitJ)
    return ld - hw >= T.w + tol || (ld >= lim - 0.3 + Math.min(0, tol) && ld - hw >= T.w - 0.7);
  }
  // how a retired car of half width hw could stand at s (sample i) on side sd, its centre as far out as retireControl steers it and the
  // marshals put it (T.w + hw + 1.6 m, or 0.4 m short of the barrier): 2 clear of the asphalt (its inner edge 0.3 m past the edge or
  // more), 1 at the barrier with at most 0.7 m of it on the asphalt (retiredOff, tol -0.2: a run-off narrower than the car), 0 not (more
  // of it on the asphalt, or in the way into the pits)
  function standQ(T, s, i, sd, hw) {
    const lim = (sd > 0 ? T.br[i] : T.bl[i]) - hw - 0.4, pz = sd > 0 && T.def.pit ? T.pitAt(s) : null;
    if ((pz && pz.gap) || (T.def.pit && sd === (T.def.pit[0] < 0 ? -1 : 1) && T.pitLead(s) >= 0)) return 0;
    return lim >= T.w + hw + 0.3 ? 2 : lim >= T.w + hw - 0.7 ? 1 : 0;
  }
  // standing still on purpose (retired, waiting for the marshals): a light brake and the handbrake (a held brake pedal at a standstill
  // would engage reverse)
  function parkBrake(c) { c.inThr = 0; c.inBrk = 0.1; c.inHand = 1; c.inSteer = 0; }
  // steer a car at a point (the AI's pure pursuit, as in aiControl)
  function steerAt(c, tx, tz) {
    const v = Math.max(0, c.vl);
    const hA = c.speed > 3 ? Math.atan2(c.vz, c.vx) : c.h, ch = Math.cos(hA), sh = Math.sin(hA);
    const dx = tx - c.x, dz = tz - c.z, lx = dx * ch + dz * sh, ly = -dx * sh + dz * ch, dist = Math.max(3, Math.hypot(lx, ly)), kap = 2 * Math.sin(Math.atan2(ly, lx)) / dist;
    const wNeed = v * kap; c.inSteer = clamp((wNeed + CSK.aiKw * (wNeed - c.wPath)) / Math.max(0.05, c.csWcap || 1), -1, 1);   // (share of the path-rate cap)
  }

  /* ---- driving a side road (Track.stubs; the police coming out of one, or going in after the player): pure pursuit along its polyline.
     dir +1 in (towards its end: stops 8 m short of the rail), -1 out (towards the junction, easy through the mouth; back past the barrier
     line the road's aiControl takes over: true is returned). A car facing the wrong way turns round in a few goes: forward on full lock to
     near the edge, back on the other lock, again (the side road's limits keep it in). Speed: ~13 m/s, slower in its bends. off: the line that
     far right of its middle (- left). Returns true when done (out: back at the road; in: stopped at the end). The car's own state (where along
     it, the turn) in a WeakMap: nothing on the Car. A patrol car backs up only while turning round (Car.noReverse) ---- */
  const _sd = new WeakMap(), _sdP = {};
  function stubDrive(c, race, k, dir, off) {
    const T = race.track, S = T.stubs && T.stubs[k]; if (!S) return true;
    let st = _sd.get(c); if (!st || st.k !== k) _sd.set(c, st = { k, S: null, j: -1, f: 0, t: 0, u: 0, kx: 1, kz: 0, ph: 0, pt: 0, side: 1 });
    T._stubProj(S, c.x, c.z, st);
    const v = Math.max(0, c.vl), t = st.t, hx = Math.cos(c.h), hz = Math.sin(c.h);
    c.inHand = 0; if (c.police) c.noReverse = true;
    if (dir < 0 && t < S.tb) { st.ph = 0; return true; }   // (back at the road: aiControl's)
    if (dir > 0 && t > S.L - 10 && c.speed < 0.5) { c.inThr = 0; c.inBrk = 1; c.inSteer = 0; return true; }
    const tA = dir > 0 && t < S.tb ? Math.min(S.tb + 5, Math.max(t, 0) + 6 + v * 0.6) : t + dir * (4 + v * 0.45);   // (still on the road, turning in: along it into the mouth, not across the barrier beside a long one)
    const P = T.stubPt(k, clamp(tA, 0, S.L - 2), _sdP), o = off || 0, ax = P.x - P.tz * o, az = P.z + P.tx * o, dx = ax - c.x, dz = az - c.z, dl = Math.hypot(dx, dz) || 1, ca = (dx * hx + dz * hz) / dl;
    // (pushing on (last step's throttle) without getting anywhere for 1.5 s, its nose against the side: back out turning towards the aim, then on)
    if (!st.ph && c.inThr >= 0.5 && v < 0.4) { st.stk = (st.stk || 0) + 1 / 120; if (st.stk > 1.5) { st.stk = 0; st.ph = 2; st.pt = 0; st.side = (-hz * dx + hx * dz) > 0 ? 1 : -1; } } else st.stk = 0;
    // turning round (the aim behind the car): forward on full lock towards it until the front nears the edge or the rail, back on the other lock until the rear does
    if (st.ph || (ca < -0.1 && v < 5)) {
      if (!st.ph) { st.ph = 1; st.pt = 0; st.side = (-hz * dx + hx * dz) > 0 ? 1 : -1; }
      st.pt += 1 / 120; if (ca > 0.75) { st.ph = 0; }
      else {
        const lim = T.stubHw(S, t, st.u) + S.lim, an = hx * -st.kz + hz * st.kx, al = hx * st.kx + hz * st.kz, L2 = (st.ph === 1 ? 1 : -1) * c.m.len / 2, W2 = c.m.wid / 2;   // (the front / the rear corners: across and along the side road)
        const av = Math.abs(c.vl), room = Math.min(lim - Math.abs(st.u + an * L2) - W2 * Math.abs(al), S.L - 0.5 - (t + al * L2) - W2 * Math.abs(an)), go = room > 0.5 + av * av * 0.25, still = av < 0.3;
        // (rolling the wrong way: the pedal that slows it in either gear (the throttle backwards, the brake forwards); stopped: the handbrake
        // alone, so that neither gear's brake pedal turns into the other's throttle)
        c.inThr = c.inBrk = 0;
        if (st.ph === 1) {
          c.inSteer = st.side;
          if (c.vl < -0.3) c.inThr = 0.8; else if (!go) { if (c.vl > 0.3) c.inBrk = 0.8; else c.inHand = 1; } else { c.inThr = av < 1.6 ? 0.45 : 0; c.inBrk = c.vl > 2 ? 0.6 : 0; }
          if ((!go && still && st.pt > 0.3) || st.pt > 5) { st.ph = 2; st.pt = 0; }
        } else {
          c.inSteer = -st.side; c.noReverse = false;
          if (c.vl > 0.3) c.inBrk = 0.8; else if (!go) { if (c.vl < -0.3) c.inThr = 0.8; else c.inHand = 1; } else c.inBrk = c.vl > -1.6 ? 0.5 : 0;
          if ((!go && still && st.pt > 0.3) || st.pt > 5) { st.ph = 1; st.pt = 0; }
        }
        return false;
      }
    }
    steerAt(c, ax, az);
    // speed: slower in its bends (the turn over the next 14 m), easy through the mouth on the way out, stopping before the rail on the way in
    let vT = 13; const h0 = Math.atan2(st.kz, st.kx);
    for (let e = 8; e <= 32; e += 8) { const Q = T.stubPt(k, clamp(t + dir * e, 0, S.Lend), _sdP), da = Math.abs(wrapPi(Math.atan2(Q.tz, Q.tx) - h0)); if (da > 0.15) vT = Math.min(vT, Math.sqrt(4 * e / da) + e * 0.25); }
    if (dir > 0) vT = Math.min(vT, Math.sqrt(Math.max(0, 7 * (S.L - 8 - t))), t < S.tb + 4 ? 7 : 13); else vT = Math.min(vT, 6 + Math.max(0, t - S.tb) * 0.35);
    c.inThr = v < vT - 0.8 ? 1 : v < vT + 0.6 && vT > 0.5 ? 0.4 : 0; c.inBrk = v > vT + 0.6 ? clamp((v - vT) / 4, 0.15, 1) : vT <= 0.5 ? 1 : 0;
    return false;
  }
  // a car put down on side road k, t along it, facing in (dir +1) or out (-1), at its height; its query set (Track.query, deep in it: pinned at the junction)
  function stubPlace(c, T, k, t, dir) {
    const P = T.stubPt(k, t, {}); c.place(P.x, P.z, dir < 0 ? P.h + Math.PI : P.h);
    c.q = T.query(c.x, c.z, T.stubHint(k, t), c.q); if (T.hasElev) { c.y = c.py = T.yAt(c.q); c.roadY = c.y; }
    return c;
  }

  /* ---------------------------------------------------------------------
     RACE
     --------------------------------------------------------------------- */
  const DRIVER_NAMES = ['M. Kovač', 'T. Hayashi', 'L. Rossi', 'J. Novak', 'K. Weber', 'A. Silva', 'R. Horvat', 'S. Tanaka', 'P. Dubois', 'N. Petek', 'E. Lindqvist', 'G. Moretti', 'D. Zupan', 'H. Kimura', 'F. Keller', 'O. Nieminen', 'B. Kranjc', 'C. Duarte', 'I. Kowalski', 'V. Andersen',
    // (the bigger fields: 21 rivals in a race, 99 at the Nordschleife; appended only, so a field of 20 or fewer has the drivers it always had)
    'J. Lesjak', 'E. Costa', 'R. Felmstad', 'Y. Ogawa', 'P. Laurent', 'M. Jorvang', 'A. Gruber', 'L. Mertens', 'T. Hribar', 'S. Brandt', 'K. Nakaroshi', 'D. Oliveira', 'F. Ricci', 'V. Popescu',
    'H. Larsen', 'N. Vidmar', 'G. Conti', 'B. Wagner', 'J. Svoboda', 'O. Hansen', 'I. Mazur', 'C. Fontaine', 'E. Bergström', 'T. Ito', 'M. Teixeira', 'S. Golob', 'R. Meier', 'Z. Dvořák',
    'L. Girard', 'P. Rinaldi', 'K. Virtanen', 'D. Ueda', 'F. Kos', 'E. Rousseau', 'G. Nagy', 'H. Lehmann', 'J. Pirc', 'M. Esposito', 'T. Holm', 'V. Marin', 'B. Castro', 'C. Greco',
    'I. Sokolov', 'N. Hall', 'O. Dahl', 'K. Mlakar', 'R. Barros', 'S. Weiss', 'A. Zorman', 'L. Okafor', 'P. Jankowski', 'D. Quintero', 'M. Hoffmann', 'E. Vasquez', 'Y. Tamura', 'G. Pellegrini',
    'T. Becker', 'F. Almeida', 'H. Eriksen', 'J. Kuhar', 'R. Dumont', 'K. Hirano', 'N. Romano', 'B. Schmid', 'S. Turk', 'A. Jovanović', 'L. Hughes', 'V. Galli', 'O. Lund', 'M. Szabo',
    'C. Doyle', 'I. Vogel', 'D. Pavlin', 'E. Kato', 'G. Santos', 'P. Keane', 'T. Rebolj', 'J. Carvelos', 'R. Moser',
    'U. Ferlan'];   // (the 100th: the menu's Opponents goes up to 100)
  // each driver's character (opts.chars), the same in every race: [agg 0 careful .. 1 aggressive, err 0 cool .. 1 cracks under pressure]
  const DRIVER_CHAR = [[0.8, 0.2], [0.3, 0.1], [0.9, 0.65], [0.2, 0.3], [0.5, 0.2], [0.85, 0.35], [0.6, 0.55], [0.25, 0.15], [0.55, 0.75], [0.7, 0.4],
    [0.35, 0.2], [0.75, 0.6], [0.4, 0.45], [0.3, 0.25], [0.65, 0.3], [0.5, 0.65], [0.8, 0.5], [0.45, 0.35], [0.6, 0.25], [0.2, 0.55],
    [0.55, 0.4], [0.55, 0.6], [0.6, 0.25], [0.55, 0.45], [0.25, 0.65], [0.7, 0.3], [0.25, 0.25], [0.55, 0.3], [0.75, 0.5], [0.65, 0.35],
    [0.85, 0.4], [0.85, 0.1], [0.5, 0.7], [0.7, 0.75], [0.8, 0.45], [0.75, 0.5], [0.35, 0.4], [0.65, 0.45], [0.8, 0.7], [0.5, 0.15],
    [0.3, 0.75], [0.4, 0.5], [0.55, 0.35], [0.25, 0.15], [0.7, 0.2], [0.4, 0.25], [0.55, 0.7], [0.4, 0.25], [0.7, 0.55], [0.45, 0.55],
    [0.35, 0.15], [0.2, 0.45], [0.25, 0.45], [0.9, 0.15], [0.4, 0.5], [0.85, 0.3], [0.2, 0.4], [0.45, 0.1], [0.75, 0.55], [0.75, 0.2],
    [0.5, 0.4], [0.55, 0.2], [0.3, 0.4], [0.35, 0.6], [0.75, 0.15], [0.55, 0.7], [0.55, 0.25], [0.35, 0.45], [0.3, 0.3], [0.25, 0.6],
    [0.8, 0.15], [0.5, 0.2], [0.5, 0.1], [0.35, 0.35], [0.65, 0.7], [0.3, 0.15], [0.5, 0.2], [0.8, 0.35], [0.5, 0.55], [0.5, 0.5],
    [0.4, 0.1], [0.3, 0.35], [0.25, 0.5], [0.55, 0.6], [0.75, 0.15], [0.35, 0.6], [0.5, 0.25], [0.75, 0.5], [0.4, 0.35], [0.25, 0.35],
    [0.7, 0.35], [0.65, 0.45], [0.65, 0.25], [0.5, 0.75], [0.8, 0.4], [0.75, 0.25], [0.8, 0.45], [0.6, 0.3], [0.65, 0.35]];
  const driverChar = (k) => { const d = DRIVER_CHAR[((k % DRIVER_CHAR.length) + DRIVER_CHAR.length) % DRIVER_CHAR.length]; return { agg: d[0], err: d[1] }; };
  const AI_COLORS = [0xe8e8ee, 0x1c5fd6, 0xf2c230, 0x1a1a1f, 0x2fa84f, 0xf07a1a, 0x9a2bd8, 0x19b7c7, 0xd81f45, 0xc9c3b0, 0x6b8e23, 0xff5fa2, 0x3b3fa8, 0x8a1c2b, 0x0f5e4e, 0x8ec9e8, 0xb87333, 0x6b737c, 0xb4dc2c, 0xc2187a,
    0x1dc980, 0x73257e, 0xd2ef39, 0x4d85b3, 0x6c132a, 0x7cde80, 0x551dc9, 0x7e5c25, 0x39efde, 0xb34d9e, 0x406c13, 0x7c91de, 0xc92a1d, 0x257e46, 0xb139ef, 0xb3ae4d, 0x13576c, 0xde7caa, 0x3ac91d, 0x2f257e,
    0xef8439, 0x4db394, 0x6c136c, 0xc2de7c, 0x39ef56, 0x7b4db3, 0x6c5613, 0x7cdbde, 0x477e25, 0x3949ef, 0xb3614d, 0xca7cde, 0xbbc91d, 0x255d7e, 0xef3976, 0x51b34d, 0x29136c, 0xdeb17c, 0x1dc9ac, 0xa3ef39,
    0x4d6ab3, 0x811dc9, 0x7e7325, 0x39d1ef, 0x807cde, 0xc9561d, 0xe039ef, 0x13406c, 0x1dc92b, 0x4db3ae, 0xa9de7c, 0x1d39c9, 0x7e3025, 0x39ef85, 0x954db3, 0x6c6c13, 0x5839ef, 0xb37b4d, 0x8fc91d, 0x25467e,
    0xef3948, 0xdeca7c, 0x7e255d, 0x75ef39, 0x4d50b3, 0x6c2a13, 0x7cdeb2, 0xad1dc9, 0x39a2ef, 0xb34d6a, 0x136c14, 0xc9821d, 0x257e74, 0xef39d0, 0x83b34d, 0x13296c, 0xde817c, 0x1dc957, 0xefe139];   // (one for each driver: no two alike, none like the one before it on the grid)
  const CAR_NUMS = [7, 3, 11, 21, 5, 44, 9, 16, 27, 8, 12, 33, 2, 55, 14, 23, 31, 46, 63, 77, 88]; for (let n = 1; n <= 101; n++) if (CAR_NUMS.indexOf(n) < 0) CAR_NUMS.push(n);   // by grid slot (the player's own number replaces the one of its slot); then the rest of 1..101 in order, every car of a 101-car field its own (the menu's Opponents: up to 100 and the player)
  // the AI drivers in grid order (the fastest first): name, car and colour are the same in every race (a championship's standings follow them).
  // Their cars (aiModel, the one place that picks them): the field of the player's vehicle (pm.field: ids; left out: a retired model, and
  // one with a glb player-only skin and no render look of its own for the AI's cars (def.look);
  // a field left empty: none), driver k in field[k % n]; without a vehicle or a field, the four road cars in turn (MODELS[(k * 3 + 1) % 4],
  // the same objects as always). A big vehicle (pm.fieldN) in a race of more rivals than that (n, the race's AI count) with a fill
  // (pm.fill: ids of quicker-drawn cars of about its pace, the same rule as the field's): its own fieldN spread evenly through the n
  // (driver k one of them when k x fieldN mod n < fieldN: the first, and every n / fieldN after it), the others the fill's cars in turn
  const aiBody = (M) => !M.glb || !!(M.def && M.def.look);
  function modelsOf(ids) {
    if (!ids) return null;
    const L = []; for (const id of ids) { const M = MODELS.find(m => m.id === id); if (M && aiBody(M) && !M.retired) L.push(M); }
    return L.length ? L : null;
  }
  const fieldOf = (pm) => pm ? modelsOf(pm.field) : null;
  function aiModel(k, pm, n) {
    const F = fieldOf(pm); if (!F) return MODELS[(k * 3 + 1) % 4];
    const L = modelsOf(pm.fill), h = pm.fieldN; if (!L || !h || !(n > h)) return F[k % F.length];
    const j = Math.floor(k * h / n);   // (its own cars before driver k)
    return (k * h) % n < h ? F[j % F.length] : L[(k - j - 1) % L.length];
  }
  // how many AI cars a race of this vehicle has when n are asked for: model.fieldN at most when its field races and has no fill (not a
  // one-make class: the formula's rivals are formulas); the qualifying sim sizes itself by it
  const fieldSize = (pm, n) => { const F = pm && !pm.oneMake ? fieldOf(pm) : null; return F && pm.fieldN && !modelsOf(pm.fill) ? Math.min(n, pm.fieldN) : n; };
  const aiDriver = (k, pm, n) => ({ name: DRIVER_NAMES[k % DRIVER_NAMES.length], model: aiModel(k, pm, n), color: AI_COLORS[k % AI_COLORS.length] });
  // AI pace per difficulty: [slowest skill, fastest skill, rubber band: slow-down when far ahead of the player (max, from metres), speed-up when behind (max, from metres)]
  // (skill 1 = the racing-line speed profile; the cars' own limit on the autopilot is about 1.12, the little pico understeers past ~1.08)
  const DIFF = [
    [0.78, 0.86, 0.06, 60, 0.05, 40],    // lahka
    [0.88, 0.97, 0.04, 90, 0.05, 40],    // srednja
    [1.02, 1.12, 0.01, 200, 0.06, 30],   // težka: the front runners drive at the limit and hardly wait for anyone
  ];
  // the start's reaction (Race opts.launch; on by default in a race from the grid, see Race): a car sets off at its first press of the
  // throttle after the lights go out (c.lch.re: that moment on the race clock, s); the later the press, the more its driven wheels spin
  // in the first metres: for win + winK x sev s after the press their grip is down by up to depth x sev (sev 0 at r0 or quicker, 1 at
  // r1 or slower), back to full over the last part of that time. The player's throttle held through the lights going out counts as held
  // s (c.lch.held: on the gas too early). The AI: each one's reaction drawn from the race's seed, ai[0]..ai[1] s (the fastest drivers
  // nearer ai[0]); its car waits on the grid until then
  const LAUNCH = { r0: 0.1, r1: 0.5, depth: 0.55, win: 1.0, winK: 0.5, held: 0.6, ai: [0.15, 0.45], thr: 0.25 };
  const launchSev = (r) => clamp((r - LAUNCH.r0) / (LAUNCH.r1 - LAUNCH.r0), 0, 1);
  function launchK(L) {   // the driven wheels' grip share t s after the press (1: none lost)
    const W = LAUNCH.win + LAUNCH.winK * L.sev;
    return L.t >= W ? 1 : 1 - LAUNCH.depth * L.sev * (1 - sstep(0.35 * W, W, L.t));
  }
  // a perfect exit out of the pits (game.js: the player's gas pressed past LAUNCH.thr within re s of the hand-back, VOZIŠ TI!; Race.pitLaunch):
  // the start's launch the other way round, a clean one. For win s its driven wheels get up to boost more drive and grip, all of it at
  // first, back to none over the last part of that time (as launchK), and do not spin away while half of it or more is left (no smoke, no
  // flare of the revs, no power oversteer through the rest of the lane and onto the circuit). c.plx: { t, k } (k: the share of it now, 1 to
  // 0; in an object: not in the golden references' digest)
  const PIT_LAUNCH = { re: 0.35, boost: 0.12, win: 2.5 };
  const pitLaunchK = (t) => t >= PIT_LAUNCH.win ? 0 : 1 - sstep(0.35 * PIT_LAUNCH.win, PIT_LAUNCH.win, t);

  // the player's driving (Race._voznja): m/s over the player's speed on a car's target, as aiDrive keeps a car on a target a little under it
  // (on the throttle up to 0.8 m/s under it, braking from 0.6 m/s over it) and the player's speed is the speed the car had; VZ_PL: over
  // it where the player is on the throttle (pl: the car on full throttle there, its engine decides, but never far past the player's speed
  // in a corner taken on the throttle); VZ_CAP: the most a target may be over the car's own profile (the player's pace is one they drove
  // in that car: no cap of the car's own skill on it, through the hairpins too; the cap of its skill only off the line)
  const VZ_M = 0.5, VZ_PL = 2.5, VZ_CAP = 1.5;
  // the player's style on a track without their profile (docs/ai-po-tvoji-liniji.md, Korak 3; Race._voznja, VOZNJA_SLOG): the corners of
  // a speed profile vp (one value per sample): an apex where vp is the lowest within ±60 m and 3 m/s or more under its highest within 500 m
  // before or after it (as the corners of tools/voznja.mjs, RULES), each with its radius (R: the racing line's tightest within ±12 m, m)
  // and direction (dir: 1 a right-hander). Per sample the speed's zone (k: its corner; fe: -1 where vp is highest between it and the
  // corner before, where its braking can start, .. 0 at the apex .. 1 where vp is highest before the next one) and the line's (lk: the
  // nearest apex either way; lm: metres from it, - before it). tools/voznja.mjs bins the measured profiles by the same
  function voznjaFaze(T, vp) {
    const N = T.N, ds = T.ds, open = T.open, W = Math.round(60 / ds), B = Math.round(500 / ds), w12 = Math.round(12 / ds);
    const at = (i) => open ? (i < 0 || i >= N ? -1 : i) : ((i % N) + N) % N;
    const span = (a, b) => open ? b - a : ((((b - a) % N) + N) % N) || N;   // (samples from a on to b; a circuit's only corner: the whole lap)
    const C = [];
    for (let i = 0; i < N; i++) {
      let lo = true;
      for (let d = -W; d <= W && lo; d++) { const j = d ? at(i + d) : -1; if (j >= 0 && (vp[j] < vp[i] || (vp[j] === vp[i] && d < 0))) lo = false; }
      if (!lo) continue;
      let hi = 0; for (let d = 1; d <= B; d++) { const a = at(i - d), b = at(i + d); if (a >= 0 && vp[a] > hi) hi = vp[a]; if (b >= 0 && vp[b] > hi) hi = vp[b]; }
      if (hi - vp[i] < 3) continue;
      let R = 1e9, dir = 1;
      for (let d = -w12; d <= w12; d++) { const j = at(i + d); if (j < 0) continue; const r = 1 / Math.max(1e-6, Math.abs(T.rk[j])); if (r < R) { R = r; dir = T.rk[j] < 0 ? -1 : 1; } }
      C.push({ i, R, dir });
    }
    const n = C.length, k = new Int16Array(N).fill(-1), fe = new Float32Array(N), lk = new Int16Array(N).fill(-1), lm = new Float32Array(N);
    const top = (a, b) => { let t = at(a + 1), tv = -1; for (let d = 1, L = span(a, b); d < L; d++) { const j = at(a + d); if (vp[j] > tv) { tv = vp[j]; t = j; } } return t; };
    for (let c = 0; c < n; c++) {
      const A = C[c], P = c > 0 ? C[c - 1] : open ? null : C[n - 1], Q = c + 1 < n ? C[c + 1] : open ? null : C[0];
      const b = P ? top(P.i, A.i) : 0, e = Q ? top(A.i, Q.i) : N - 1, lb = span(b, A.i), le = span(A.i, e);
      A.lb = lb * ds; A.le = le * ds;
      for (let d = 0; d <= lb; d++) { const j = at(A.i - d); k[j] = c; fe[j] = lb ? -d / lb : 0; }
      for (let d = 1; d <= le; d++) { const j = at(A.i + d); k[j] = c; fe[j] = d / le; }
      const hb = P ? Math.floor(span(P.i, A.i) / 2) : A.i, hf = Q ? span(A.i, Q.i) - Math.floor(span(A.i, Q.i) / 2) - 1 : N - 1 - A.i;
      for (let d = -hb; d <= hf; d++) { const j = at(A.i + d); if (j >= 0) { lk[j] = c; lm[j] = d * ds; } }
    }
    return { C, k, fe, lk, lm };
  }
  // a profile's offset of the line (P.dd: one value every P.korak m from the start line) at each sample of the track, read as Race._voznja
  // reads it for the cars: an open road has none before the start line and past the profile's last node, a circuit goes round the lap (its
  // last node back to the first). For the rubber's line (Track.voznjaLinija)
  function voznjaOdmik(T, P) {
    const N = T.N, ds = T.ds, L = T.len, k = P.korak || 5, A = P.dd, n = A.length, out = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let sp = i * ds - T.startS, j0, j1, f;
      if (T.open) {
        if (sp < 0 || sp > (n - 1) * k) continue;
        const g = clamp(sp / k, 0, n - 1), j = Math.min(n - 2, Math.floor(g)); j0 = j; j1 = j + 1; f = g - j;
      } else {
        sp = ((sp % L) + L) % L;
        const j = Math.min(n - 1, Math.floor(sp / k)), s1 = j < n - 1 ? (j + 1) * k : L;
        j0 = j; j1 = j < n - 1 ? j + 1 : 0; f = clamp((sp - j * k) / Math.max(1e-6, s1 - j * k), 0, 1);
      }
      out[i] = A[j0] + (A[j1] - A[j0]) * f;
    }
    return out;
  }
  // a profile of the player's style on this track (Race._voznja; VOZNJA_SLOG from tools/voznja.mjs slogOf), on the grid of a measured one
  // (korak m from the start line), by the corners of the race's speed profile (voznjaFaze) and the style's tables for the kind of corner
  // (razredi: by the apex's radius r, between two by it). The speed by the zone: before the apex (fe -1..0) the player's share of the pace
  // (vq; over the profile only its share previdno: the pace the style has on its source track, as quick as the player's profile there,
  // tools/voznja.mjs) and of the laps on the throttle (pl), out of it the apex's share held for the first izhod of the way to the next top
  // speed; wv: the weight of that pace against the car's own (aiDrive's): 1 − pl (on the throttle the engine decides: the player's exits
  // were the autopilot's), less from the radius rr[0] on and none from rr[1] (the faster corners the source tracks did not have: the race's
  // own AI), none off the asphalt (a makadam road, cobbles: the source tracks were asphalt). The line by the metres from the nearest apex
  // (dd toward its inside; on a road narrower than the source's, sirina, by as much less; faded out between the table's last two nodes,
  // where the next corner's line is in its mean as much as this one's). Never over the verge (where the player went
  // over it is the track's own: on the others, in trials, it only put the cars off the road and spun them)
  function voznjaIzSloga(T, vp, S, F) {
    F = F || voznjaFaze(T, vp);
    const K = S.razredi, k = S.korak || 5, L = T.len, n = T.open ? Math.max(2, Math.floor((L - T.startS) / k) + 1) : Math.ceil(L / k);
    const node = (X, x) => { const m = X.length - 1; if (x <= X[0]) return [0, 0, 0]; if (x >= X[m]) return [m, m, 0]; let j = 0; while (X[j + 1] < x) j++; return [j, j + 1, (x - X[j]) / (X[j + 1] - X[j])]; };
    const cls = (R) => { const m = K.length - 1; if (R <= K[0].r) return [0, 0, 0]; if (R >= K[m].r) return [m, m, 0]; let j = 0; while (K[j + 1].r < R) j++; return [j, j + 1, (R - K[j].r) / (K[j + 1].r - K[j].r)]; };
    const get = (cb, key, X, x) => { const [a, b, t] = cb, [p, q, u] = node(X, x), A = K[a][key], B = K[b][key], va = A[p] + (A[q] - A[p]) * u, vb = B[p] + (B[q] - B[p]) * u; return va + (vb - va) * t; };
    const rr = S.rr || [30, 70], wR = (R) => 1 - sstep(rr[0], rr[1], R), ex = S.izhod || 0.3, sir = S.sirina || 2.8, M0 = S.m[0], M1 = S.m[S.m.length - 1], pv = S.previdno != null ? S.previdno : 1;
    const pos = (j) => T.open ? T.startS + j * k : (T.startS + j * k) % L;
    const asf = (i) => !(T.settAt && T.settAt[i]) && (T.sf ? T.sf[i] === 0 : T.def.roadSurface !== 'makadam' || !!(T.pavedAt && T.pavedAt[i]));   // (the road's asphalt here)
    const dd = new Float32Array(n), vq = new Float32Array(n), pl = new Uint8Array(n), ql = new Float32Array(n), qh = new Float32Array(n), wv = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const i = T.idx(pos(j)), c = F.k[i], cl = F.lk[i];
      if (c < 0) { vq[j] = ql[j] = qh[j] = 1; pl[j] = 1; }
      else {
        const A = F.C[c], cb = cls(A.R), w0 = asf(i) ? wR(A.R) : 0, f = Math.min(0, F.fe[i]), p = get(cb, 'pl', S.fe, f), q = get(cb, 'vq', S.fe, f);
        vq[j] = q > 1 ? 1 + (q - 1) * pv : q; ql[j] = get(cb, 'ql', S.fe, f); qh[j] = get(cb, 'qh', S.fe, f);
        if (F.fe[i] > 0) { pl[j] = 1; wv[j] = w0 * (1 - p) * (1 - sstep(0, ex, F.fe[i])); }
        else { pl[j] = p >= 0.5 ? 1 : 0; wv[j] = w0 * (1 - p); }
      }
      if (cl < 0) continue;
      const A = F.C[cl], x = F.lm[i], w0 = wR(A.R), e = T.wa ? T.wa[i] : T.w;
      if (w0 > 0 && x >= M0 && x <= M1) dd[j] = A.dir * get(cls(A.R), 'dd', S.m, x) * w0 * clamp((e - 1.7) / sir, 0, 1) * (1 - sstep(x < 0 ? -S.m[1] : S.m[S.m.length - 2], x < 0 ? -M0 : M1, Math.abs(x)));
    }
    const sm = new Float32Array(n);   // (the line smoothed over ±10 m: no kink where one corner's zone meets the next one's)
    for (let j = 0; j < n; j++) { let s = 0, m = 0; for (let d = -2; d <= 2; d++) { let q = j + d; if (T.open) { if (q < 0 || q >= n) continue; } else q = (q + n) % n; s += dd[q]; m++; } sm[j] = s / m; }
    return { proga: T.def.id, vreme: S.vreme || 'suho', slog: 1, razred: null, korak: k, k0: S.k0, ks: S.ks, dd: sm, vq, pl, ql, qh, wv };
  }
  /* ---------------------------------------------------------------------
     A FALL OVER THE EDGE: THE CAR A RIGID BODY ON THE DRAWN GROUND (Track.floor)
     --------------------------------------------------------------------- */
  // The user's of 10. 11. 2026 (»Analiziraj kako avto zapelje cez rob in se prevrne v prepad in popravi da bo cimbolj realisticno«, then »Vrni
  // tako kot prej po 1,5s«): on a track whose ground beyond the edge the core knows (Track.floor, def.floor: Killar; no other track has one, so
  // every other track's fall is as it was) a car that goes over the edge (Race._fall) is a rigid body with six degrees of freedom from the step
  // after its middle crossed the line: a hull of points (its floor at the wheels' height, the belt line, the roof) on the road's platform inside
  // the line, on the platform's edge and on the drawn ground beyond it (Track.floorAt), under gravity, with contacts that do not bounce and
  // Coulomb friction. It tips about the edge as its middle passes it, falls, lands, tumbles and slides down the slope; a hard knock on the ground
  // damages it where it struck (knock: a dent there, the roof's from above). The game shows this for FALL.cap seconds (the old fall's time), then
  // the car is on the road again where it went over (Race.rescue, as ever), the worse for the old fall's blow at least; left to it for longer
  // (opts.fallCap: the tests) the body comes to rest where the slope lets it. No random number, and all of its state inside c.fall (an object:
  // the race's state lines hold no more than they did); a car with a semi-trailer falls as it always did (Race._fall's own lines).
  //   g: gravity (m/s2, the real one, not JUMP_G); mu: the body's friction on the ground; muW: its wheels' along the car while it stands on
  //   them (they roll); sub: substeps a second at least; iters: the solver's rounds; slop, push: the depth left in and the most it is pushed out
  //   of the ground a round (m); angD: the turning's damping (1/s); restV, restW, restT: slower than this (m/s, rad/s) for this long (s) it
  //   lies still; hold: how long it lies before it is put back; cap: the longest fall (s): the game shows the fall's beginning and puts the car
  //   back as the old fall did (its 1.6 s; the user's decision of 10. 11. 2026: »Vrni tako kot prej po 1,5s«), a race may ask for a longer one
  //   (opts.fallCap: the tests, which follow a body to where the ground lets it come to rest); outT: how long it may fall with no ground known
  //   under it; reach: how far beyond the line the platform still matters (m); slab: the platform's thickness (m; under it only the drawn ground: a
  //   bridge's deck); deep: how much deeper than its own way there a point may be found in the ground and still be on it (m; deeper, it is under
  //   that ground: fallTouch); hcK: the centre of mass's height as a part of the hull's, for a model without its own (M.hcg); leadW, leadA: the
  //   most turn and tilt it has from its leading wheels being over the edge before its middle (rad/s, rad); kick: overEdge's push, taken back out
  //   (its speed across the edge, its hop, the two numbers of its spin); hitV, dmgK, dmgMax: a knock on the ground above this speed (m/s)
  //   damages, this much a m/s over it, at most this much a fall; dmgCut: a fall costs at least this much, however it ends: the old fall's fixed
  //   blow (the game cuts the fall short: the car would have gone on down); ht: the hull's height by the body, for a model without its own (m;
  //   1.32 else)
  const FALL = { g: 9.81, mu: 0.8, muW: 0.25, sub: 240, iters: 8, slop: 0.01, push: 0.25, angD: 0.05, restV: 0.4, restW: 0.6, restT: 0.4, hold: 0.8, cap: 1.5, outT: 0.25,
    reach: 5, slab: 1.5, deep: 0.12, hcK: 0.36, leadW: 0.8, leadA: 0.12, kick: [4.5, 1.2, 0.6, 0.9], hitV: 3, dmgK: 0.012, dmgMax: 0.5, dmgCut: 0.32,
    ht: { formula: 0.98, lm: 1.05, wedge: 1.16, coupe: 1.28, muscle: 1.34, sedan: 1.4, rally: 1.4, hatch: 1.44, ev: 1.46, truck: 1.9 } };
  const _fbQ = {}, _fbF = {}, _fbK = {}, _fbL = {}, _fbE = {}, _fbG = {}, _fbO = [0, 0, 0], _fbHull = new WeakMap();
  // the hull of a model, in the car's own axes (x forward, y up, z to the right) from its centre of mass: P its points (the first nW on its floor).
  // As tall as the model says (M.ht; a kit vehicle as it is drawn: def.look.body.roofY, else def.parts.ht), else as its body is (FALL.ht); its
  // centre of mass M.hcg up, else FALL.hcK of its height (never under 0.35 m, never over half its height)
  function fallHull(M) {
    let G = _fbHull.get(M); if (G) return G;
    const D = M.def, L = M.len, W = M.wid, H = M.ht || (D && ((D.look && D.look.body && D.look.body.roofY) || (D.parts && D.parts.ht))) || FALL.ht[M.body] || 1.32, hc = clamp(M.hcg || FALL.hcK * H, 0.35, 0.5 * H), hl = L / 2, hw = W / 2, P = [];
    for (const fx of [-1, -0.5, 0, 0.5, 1]) for (const fz of [-1, -0.5, 0, 0.5, 1]) P.push(fx * hl, -hc, fz * hw);   // (its floor: 25, dense enough for the platform's edge under it)
    const yb = 0.58 * H - hc; for (const [fx, fz] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]]) P.push(fx * hl, yb, fz * hw);   // (the belt line: bonnet, boot, the widest part)
    const yr = H - hc, x0 = -0.3 * L, x1 = 0.08 * L, zr = 0.36 * W; for (const [x, z] of [[x0, zr], [x0, -zr], [x1, zr], [x1, -zr], [(x0 + x1) / 2, 0]]) P.push(x, yr, z);   // (the roof)
    G = { P: new Float64Array(P), n: P.length / 3, nW: 25, L, W, H, hc, yb }; _fbHull.set(M, G); return G;
  }
  // the body's axes in the world from its quaternion (B.q: x, y, z, w, as the renderer's): R, rows the world's x, y, z
  function fallRot(B) {
    const Q = B.q, x = Q[0], y = Q[1], z = Q[2], w = Q[3], R = B.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
  }
  // the world's inverse inertia times a vector, into _fbO
  function fallInv(B, vx, vy, vz) {
    const R = B.R, I = B.iI, a = (R[0] * vx + R[3] * vy + R[6] * vz) * I[0], b = (R[1] * vx + R[4] * vy + R[7] * vz) * I[1], c = (R[2] * vx + R[5] * vy + R[8] * vz) * I[2];
    _fbO[0] = R[0] * a + R[1] * b + R[2] * c; _fbO[1] = R[3] * a + R[4] * b + R[5] * c; _fbO[2] = R[6] * a + R[7] * b + R[8] * c;
  }
  // the road's own projection at a point (Track._qMain from the nearest of the 21 samples round hint, the whole road when that is over 60 m away;
  // no side road)
  function fallQ(T, x, z, hint, out) {
    const N = T.N, px = T.px, pz = T.pz, open = T.open; let bi = -1, bd = 1e18;
    if (hint >= 0) for (let o = -10; o <= 10; o++) { const i = open ? hint + o : (hint + o + N) % N; if (open && (i < 0 || i >= N)) continue; const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
    if (bi < 0 || bd > 3600) for (let i = 0; i < N; i++) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
    return T._qMain(x, z, bi, out);
  }
  // the body of a car that has just gone over the edge (the first step of its fall): where and how it was moving when its middle crossed the line
  // (overEdge's push taken back out, unless F.raw says there was none), standing on the road as it slopes there (its grade along, its tilt across:
  // as the car is drawn on it), with the turn and the tilt it has from its leading wheels having been over the edge already (free about the wheels
  // still on the road for the time its middle took to reach the line, capped: its floor would have sat down on the edge). B, the renderer's too:
  // x, y, z its centre of mass (px, py, pz a step ago), q its quaternion (pq a step ago), hc the centre's height over its wheels; nx, nz the way
  // out across the edge, x0, y0, z0 where it went over; nc the points on the ground now; hn the knocks so far, hx, hy, hz, hv, hr the last one's
  // place, speed and whether it was the roof's; lie: how long it has lain still (s)
  function fallStart(T, c, F, dt) {
    const M = c.m, G = fallHull(M), m = M.mass || 1200, q = fallQ(T, c.x, c.z, c.q.i, _fbQ), sd = (q.d > 0 ? 1 : -1) / (Math.hypot(q.nx, q.nz) || 1), nx = sd * q.nx, nz = sd * q.nz, K = FALL.kick;
    let vx = c.vx, vz = c.vz, vy = c.vy || 0, w = c.w;
    if (!F.raw) {   // (overEdge's push: across the edge it moved as fast as its last step took it, if that was slower than the push made it)
      const vo = vx * nx + vz * nz, vp = ((c.x - c.px) * nx + (c.z - c.pz) * nz) / dt; if (vp < K[0] && vo > vp) { const v0 = Math.max(0, vp); vx -= nx * (vo - v0); vz -= nz * (vo - v0); }
      vy = clamp(((c.y || 0) - (c.py || 0)) / dt, -40, 40); if (Math.abs(w) >= K[3]) w = (w < 0 ? -1 : 1) * (Math.abs(w) - K[3]) / K[2];
    }
    // (the road under it: its grade along and its tilt across, the car standing on that as it is drawn)
    const gr = T.hasElev ? T.elevAt(q.s, _fbL).grade : 0, sl = T.bank ? T.bankAt(q.s, q.d, _fbK).sl || 0 : 0, gx = gr * q.tx + sl * q.nx, gz = gr * q.tz + sl * q.nz, gl = Math.hypot(gx, gz), y = (c.y || 0) + G.hc * Math.hypot(gl, 1);
    const hh = -c.h / 2, B = { G, im: 1 / m, iI: [12 / (m * (G.W * G.W + G.H * G.H)), 12 / (m * (G.L * G.L + G.W * G.W)), 12 / (m * (G.L * G.L + G.H * G.H))],   // (1 / its inertia about its x: roll, y: yaw, z: pitch)
      x: c.x, y, z: c.z, px: c.x, py: y, pz: c.z, q: [0, Math.sin(hh), 0, Math.cos(hh)], pq: [0, 0, 0, 1], hc: G.hc,
      vx, vy, vz, wx: 0, wy: -w, wz: 0, R: new Float64Array(9), C: [], nx, nz, x0: c.x, y0: c.y || 0, z0: c.z, hint: q.i,
      nc: 0, none: 0, still: 0, lie: 0, out: 0, done: 0, go: 0, ps: 0, lost: 0, hn: 0, hx: 0, hy: 0, hz: 0, hv: 0, hr: 0, iv: 0, ik: -1, dmg: 0 };
    for (let i = 0; i < G.n; i++) B.C.push({ rx: 0, ry: 0, rz: 0, nx: 0, ny: 0, nz: 0, d: 0, jn: 0, tx: 0, ty: 0, tz: 0, on: 0, hit: 0, reg: 0, un: 0, no: 0 });
    // (the turn and the tilt it starts with: about the edge's own line, its outer side down: the axis up x out)
    const vo = Math.max(0.5, vx * nx + vz * nz), cf = Math.cos(c.h) * nx + Math.sin(c.h) * nz, sf2 = Math.max(0, 1 - cf * cf);
    const l = Math.abs(cf) * (M.a > 0 && M.b > 0 ? (M.a + M.b) / 2 : G.L * 0.3) + Math.sqrt(sf2) * G.W * 0.42, k2 = (cf * cf * (G.L * G.L + G.H * G.H) + sf2 * (G.W * G.W + G.H * G.H)) / 12;
    const al = FALL.g * l / (k2 + l * l), t0 = l / vo, w0 = Math.min(FALL.leadW, al * t0), a0 = Math.min(FALL.leadA, 0.5 * al * t0 * t0), ax = nz, az = -nx;
    B.wx += ax * w0; B.wz += az * w0;
    if (gl > 1e-6) fallTilt(B.q, -gz / gl, gx / gl, Math.atan(gl));
    fallTilt(B.q, ax, az, a0);
    B.pq[0] = B.q[0]; B.pq[1] = B.q[1]; B.pq[2] = B.q[2]; B.pq[3] = B.q[3];
    return B;
  }
  // a quaternion turned by a radians about a level axis of the world (ax, 0, az: of length 1)
  function fallTilt(Q, ax, az, a) {
    const hs = Math.sin(a / 2), dw = Math.cos(a / 2), dx = ax * hs, dz = az * hs, x = Q[0], y = Q[1], z = Q[2], qw = Q[3];
    Q[3] = dw * qw - dx * x - dz * z; Q[0] = dw * x + dx * qw - dz * y; Q[1] = dw * y + dz * x - dx * z; Q[2] = dw * z + dx * y + dz * qw;
  }
  // the road's platform about the body (E, from the track at its middle, once a step): E.ok while the body can still touch it; E.vl, E.vr: no
  // drop on that side there (a verge at the road's height where no ground is drawn beyond the line)
  function fallEdge(T, B, E) {
    const q = fallQ(T, B.x, B.z, B.hint, _fbQ); E.ok = false; if (!(q.i >= 0)) return;
    B.hint = q.i;
    if (q.d > q.br + FALL.reach || -q.d > q.bl + FALL.reach) return;   // (far out: only the drawn ground)
    const FA = T.fallAt;
    E.ok = true; E.cx = B.x; E.cz = B.z; E.d = q.d; E.bl = q.bl; E.br = q.br; E.vl = !!FA && !FA[0][q.i]; E.vr = !!FA && !FA[1][q.i]; E.nx = q.nx; E.nz = q.nz; E.tx = q.tx; E.tz = q.tz; E.s = q.s;
    if (T.hasElev) { const e = T.elevAt(q.s, _fbL); E.y = e.y; E.gr = e.grade; } else { E.y = 0; E.gr = 0; }
  }
  // the ground at a point of the hull: false above it, else G.d (how deep, along the normal) and its normal. Inside the lines the platform (a slab:
  // FALL.slab; its top the road's own slope, its grade along and its tilt across), a point that came under it from beyond a line pushed back out
  // across that line, not up through the road (c.reg: where the point was last, 0 over the platform, 1 beyond it); beyond a line the drawn ground
  // (Track.floorAt), and where none is drawn (G.none: no ground known there) on a side with no drop the road's height on (a verge, for a point
  // that came from the road)
  function fallGround(T, E, x, y, z, G, c) {
    if (E.ok) {
      const dx = x - E.cx, dz = z - E.cz, d = E.d + dx * E.nx + dz * E.nz, ins = d < E.br && -d < E.bl;
      if (ins || ((d > 0 ? E.vr : E.vl) && !T.floorAt(x, z, _fbF))) {
        let yp = E.y + E.gr * (dx * E.tx + dz * E.tz), sl = 0; if (T.bank) { const k = T.bankAt(E.s, d, _fbK); yp += k.dy; sl = k.sl || 0; }
        if (y >= yp) { c.reg = 0; return false; }
        if (y > yp - FALL.slab) {
          if (!c.reg) { const gx = E.gr * E.tx + sl * E.nx, gz = E.gr * E.tz + sl * E.nz, l = Math.hypot(gx, 1, gz); G.d = (yp - y) / l; G.nx = -gx / l; G.ny = 1 / l; G.nz = -gz / l; return true; }
          if (ins) { const r = E.br - d, l = E.bl + d; if (r < l) { G.d = r; G.nx = E.nx; G.nz = E.nz; } else { G.d = l; G.nx = -E.nx; G.nz = -E.nz; } G.ny = 0; return true; }
        }
        if (!ins) { G.none = true; return false; }   // (under a verge: no ground known)
      }
    }
    c.reg = 1;
    if (!T.floorAt(x, z, _fbF)) { G.none = true; return false; }
    const l = Math.hypot(_fbF.gx, 1, _fbF.gz), d = (_fbF.h - y) / l; if (d < 0) return false;
    G.d = d; G.nx = -_fbF.gx / l; G.ny = 1 / l; G.nz = -_fbF.gz / l; return true;
  }
  // the hull's points on the ground now (B.C; B.nc how many, B.pen the deepest, B.none how many with no ground known under them). A point found
  // deeper in the ground than it can have come since it was last looked at (its depth then, FALL.deep, what the body has been pushed out by
  // since: B.ps, and its own way in h seconds) did not come through that ground's top: it is under it (c.un: where the platform as the body's
  // middle sees it gives way to the drawn ground, at a hole in what is drawn or at its end, under a bridge's deck) and is not on it until it has
  // been free of it, so a body is never thrown up or aside by ground it is already inside. A point that was over ground the track does not
  // know when last looked at (c.no) and is under known ground now has come back from there below it: the fall is over (B.lost). The fall's
  // first look takes every point as it finds it (B.go)
  function fallTouch(T, B, E, h) {
    const P = B.G.P, R = B.R, C = B.C, G = _fbG, lim = B.go ? FALL.deep + B.ps : 1e9; let nc = 0, pen = 0, none = 0;
    for (let i = 0, n = B.G.n; i < n; i++) {
      const c = C[i], lx = P[3 * i], ly = P[3 * i + 1], lz = P[3 * i + 2];
      c.rx = R[0] * lx + R[1] * ly + R[2] * lz; c.ry = R[3] * lx + R[4] * ly + R[5] * lz; c.rz = R[6] * lx + R[7] * ly + R[8] * lz;
      G.none = false;
      let on = fallGround(T, E, B.x + c.rx, B.y + c.ry, B.z + c.rz, G, c);
      if (!on) c.un = 0;
      else if (c.un || G.d > (c.on ? c.d : 0) + lim + h * Math.hypot(B.vx + B.wy * c.rz - B.wz * c.ry, B.vy + B.wz * c.rx - B.wx * c.rz, B.vz + B.wx * c.ry - B.wy * c.rx)) { if (c.no && !c.un) B.lost = 1; c.un = 1; on = false; }
      if (on) { c.on = 1; c.d = G.d; c.nx = G.nx; c.ny = G.ny; c.nz = G.nz; c.jn = 0; c.tx = c.ty = c.tz = 0; nc++; if (G.d > pen) pen = G.d; }
      else c.on = 0;
      if (G.none) { none++; c.no = 1; } else c.no = 0;
    }
    B.nc = nc; B.pen = pen; B.none = none; B.ps = 0; B.go = 1;
  }
  // a substep of h seconds: gravity; the contacts (sequential impulses: no approach into the ground, friction against the slide up to mu times
  // the push; a point's first touch at more than FALL.hitV is a knock, the step's hardest kept in B.iv, B.ik); the pose; out of the ground along
  // the deepest point's normal (up to four rounds of FALL.push at most; B.ps: the last round's, for fallTouch's next look); then how long it has
  // lain still (B.still, B.lie: stopped dead once it has been slow for FALL.restT) and how long most of it has had no ground known under it (B.out)
  function fallSub(T, B, E, h) {
    const C = B.C, im = B.im, n = B.G.n, O = _fbO;
    B.vy -= FALL.g * h; const ad = Math.max(0, 1 - FALL.angD * h); B.wx *= ad; B.wy *= ad; B.wz *= ad;
    fallRot(B); fallTouch(T, B, E, 0);
    const R = B.R, up = R[4];   // (its own up along the world's: on its wheels near 1)
    if (B.nc) for (let it = 0; it < FALL.iters; it++) for (let i = 0; i < n; i++) {
      const c = C[i]; if (!c.on) continue;
      const rx = c.rx, ry = c.ry, rz = c.rz, nx = c.nx, ny = c.ny, nz = c.nz;
      let ux = B.vx + B.wy * rz - B.wz * ry, uy = B.vy + B.wz * rx - B.wx * rz, uz = B.vz + B.wx * ry - B.wy * rx;
      const vn = ux * nx + uy * ny + uz * nz;
      if (it === 0 && !c.hit && -vn > FALL.hitV && -vn > B.iv) { B.iv = -vn; B.ik = i; }
      fallInv(B, ry * nz - rz * ny, rz * nx - rx * nz, rx * ny - ry * nx);
      const kn = im + (O[1] * rz - O[2] * ry) * nx + (O[2] * rx - O[0] * rz) * ny + (O[0] * ry - O[1] * rx) * nz, j1 = Math.max(0, c.jn - vn / kn), j = j1 - c.jn; c.jn = j1;
      if (j) { B.vx += j * nx * im; B.vy += j * ny * im; B.vz += j * nz * im; B.wx += O[0] * j; B.wy += O[1] * j; B.wz += O[2] * j; }
      ux = B.vx + B.wy * rz - B.wz * ry; uy = B.vy + B.wz * rx - B.wx * rz; uz = B.vz + B.wx * ry - B.wy * rx;
      const un = ux * nx + uy * ny + uz * nz; let sx = ux - un * nx, sy = uy - un * ny, sz = uz - un * nz; const sl = Math.hypot(sx, sy, sz);
      if (sl > 1e-7) {
        sx /= sl; sy /= sl; sz /= sl;
        fallInv(B, ry * sz - rz * sy, rz * sx - rx * sz, rx * sy - ry * sx);
        const kt = im + (O[1] * rz - O[2] * ry) * sx + (O[2] * rx - O[0] * rz) * sy + (O[0] * ry - O[1] * rx) * sz;
        let mu = FALL.mu; if (i < B.G.nW && up > 0.7) { const f = sx * R[0] + sy * R[3] + sz * R[6]; mu += (FALL.muW - mu) * f * f; }   // (on its wheels: they roll along the car)
        const jt = -sl / kt, mx = mu * c.jn; let tx = c.tx + jt * sx, ty = c.ty + jt * sy, tz = c.tz + jt * sz; const tl = Math.hypot(tx, ty, tz); if (tl > mx) { const f = mx / tl; tx *= f; ty *= f; tz *= f; }
        const dx = tx - c.tx, dy = ty - c.ty, dz = tz - c.tz; c.tx = tx; c.ty = ty; c.tz = tz;
        B.vx += dx * im; B.vy += dy * im; B.vz += dz * im; fallInv(B, ry * dz - rz * dy, rz * dx - rx * dz, rx * dy - ry * dx); B.wx += O[0]; B.wy += O[1]; B.wz += O[2];
      }
    }
    for (let i = 0; i < n; i++) C[i].hit = C[i].on;
    B.x += B.vx * h; B.y += B.vy * h; B.z += B.vz * h;
    const Q = B.q, qx = Q[0], qy = Q[1], qz = Q[2], qw = Q[3], hx = 0.5 * h * B.wx, hy = 0.5 * h * B.wy, hz = 0.5 * h * B.wz;
    Q[3] = qw - hx * qx - hy * qy - hz * qz; Q[0] = qx + hx * qw + hy * qz - hz * qy; Q[1] = qy - hx * qz + hy * qw + hz * qx; Q[2] = qz + hx * qy - hy * qx + hz * qw;
    const ql = 1 / Math.hypot(Q[0], Q[1], Q[2], Q[3]); Q[0] *= ql; Q[1] *= ql; Q[2] *= ql; Q[3] *= ql;
    for (let p = 0; p < 4; p++) {
      fallRot(B); fallTouch(T, B, E, p ? 0 : h); if (!(B.pen > FALL.slop)) break;
      let b = null; for (let i = 0; i < n; i++) { const c = C[i]; if (c.on && (!b || c.d > b.d)) b = c; }
      const m = Math.min(FALL.push, b.d - FALL.slop * 0.5); B.x += b.nx * m; B.y += b.ny * m; B.z += b.nz * m; B.ps = m;
    }
    const sp = Math.hypot(B.vx, B.vy, B.vz), wl = Math.hypot(B.wx, B.wy, B.wz);
    if (B.nc && sp < FALL.restV && wl < FALL.restW) { B.still += h; if (B.still >= FALL.restT) { B.lie += h; B.vx = B.vy = B.vz = B.wx = B.wy = B.wz = 0; } } else { B.still = 0; B.lie = 0; }
    if (B.none > n * 0.5) B.out += h; else B.out = 0;   // (most of it over ground the track does not know: no further)
  }
  // the time a car's last step covered: the step's own, or under LOD (a far rival worked out every k-th step) what Race._lodPlan kept of it
  function fallLast(race, c, dt) { const L = race._lod; if (!L || !L.on) return dt; const d = L.pd[race.cars.indexOf(c)]; return d > 0 ? d : dt; }
  // a step of a falling car's body (Race._fall on a track with Track.floor; the first makes it: fallStart): its substeps, the car's own numbers
  // from the body (where it is and how it moves, for all that looks at a car: the camera, the map, the sound; its heading its nose's, c.y its
  // centre less the centre's height, c.roadY with it), the step's hardest knock on the ground as damage where it struck (B.hn counts them: the
  // game's sound and shake, the renderer's dust; no wall was hit: c.hitWall as it was), and its end (B.done): 1 at rest for FALL.hold, 2 no ground
  // known under it for FALL.outT (or back under the known ground from where none is: B.lost), 3 the longest fall (FALL.cap, the game's; a race's
  // own opts.fallCap). Then the fall has cost FALL.dmgCut at least and the car is on the road again where it went over (race.rescue; c.q stayed
  // there: Race.step's progress leaves a falling body alone)
  function fallBody(race, c, F, dt) {
    const T = race.track, B = F.b || (F.b = fallStart(T, c, F, fallLast(race, c, dt))), E = _fbE;
    c.px = c.x; c.pz = c.z; c.ph = c.h; c.py = c.y; B.px = B.x; B.py = B.y; B.pz = B.z; B.pq[0] = B.q[0]; B.pq[1] = B.q[1]; B.pq[2] = B.q[2]; B.pq[3] = B.q[3];
    const n = Math.max(1, Math.ceil(dt * FALL.sub - 1e-9)), h = dt / n;
    fallEdge(T, B, E); B.iv = 0; B.ik = -1;
    for (let k = 0; k < n && !B.done; k++) { fallSub(T, B, E, h); if (B.lie >= FALL.hold) B.done = 1; else if (B.out >= FALL.outT || B.lost) B.done = 2; else if (F.t >= (race.opts.fallCap || FALL.cap)) B.done = 3; }
    const R = B.R; fallRot(B);
    c.x = B.x; c.z = B.z; c.y = c.roadY = B.y - B.hc; c.vx = B.vx; c.vy = B.vy; c.vz = B.vz; c.w = -B.wy; c.air = 1;
    if (R[0] * R[0] + R[6] * R[6] > 0.09) c.h = Math.atan2(R[6], R[0]);
    if (B.ik >= 0) {   // (the step's hardest knock: damage where it struck, in the car's own axes; the roof's a dent from above, as rolling over)
      const P = B.G.P, k = 3 * B.ik, lx = P[k], ly = P[k + 1], lz = P[k + 2], roof = ly > B.G.yb + 0.01, amt = Math.min(FALL.dmgK * (B.iv - FALL.hitV), FALL.dmgMax - B.dmg);
      B.hn++; B.hv = B.iv; B.hr = roof ? 1 : 0; B.hx = B.x + R[0] * lx + R[1] * ly + R[2] * lz; B.hy = B.y + R[3] * lx + R[4] * ly + R[5] * lz; B.hz = B.z + R[6] * lx + R[7] * ly + R[8] * lz;
      if (amt > 0) { B.dmg += amt; if (roof && c.dmgMode && !c.pitG) { if (c.dents.length < 24) c.dents.push({ lx, lz, amt: 0.1, top: 1 }); c.roofDmg = Math.min(1, c.roofDmg + 0.3); knock(c, amt); } else knock(c, amt, lx, lz); }
    }
    if (B.done) { if (B.dmg < FALL.dmgCut) applyDamage(c, FALL.dmgCut - B.dmg); c.fall = null; c.air = 0; c.vy = 0; c.falls = (c.falls || 0) + 1; race.rescue(c); c.roadY = c.y; }   // (the road's height under it at once: the body wrote its own there, a circuit's rescue leaves it to the car's next step, and a frame may be drawn before that)
  }
  class Race {
    constructor(track, opts) {
      if (opts.phys !== 'cs' && opts.phys !== 'nova') opts = Object.assign({}, opts, { phys: 'cs' });   // two driving physics, 'cs' and 'nova' (the old 'rally' and 'arcade' map to cs, as in Car)
      if (track.def.rivals && opts.numAI > 0 && !opts.noPlayer && !opts.remote && !opts.champ && !opts.numSet) opts = Object.assign({}, opts, { numAI: Math.max(opts.numAI, track.def.rivals) });   // a track's own field size (def.rivals: at least that many) in a normal race; not the title-screen demo, a time trial, an online race, a championship round (its own drivers in every round) or a field the player chose (opts.numSet: the menu's Opponents, 0..100). A bigger field asked for stays (the game's Nordschleife: def.raceRivals)
      this.track = track;
      this.opts = opts;
      this.laps = opts.laps || 3;
      this.time = 0; this.state = 'grid'; this.countdown = 0;
      this.cars = []; this.debris = []; this.debrisId = 0; this.props = null; this.propBk = null; this.propSlots = null; this.propCap = null;
      this.fence = track.fence ? { brk: new Float32Array(track.fence.n), n: 0 } : null;   // (a fence's panels, Track.fence: the race's time each broke, 0 standing; n broken)
      this.finishOrder = [];
      // time trial (def.timeTrial, e.g. the Pikes Peak hill climb; a track with both ways to drive it, def.modes, driven as one when
      // opts.tt): the player alone, standing ON the start line; the clock is race.time. A time trial that can also be raced (def.timeTrial
      // with 'race' in def.modes: Pikes Peak) is the race only when asked for one (opts.tt false), else its time trial as ever
      const md = track.def.modes || [];
      this.timeTrial = !!(((track.def.timeTrial && !(opts.tt === false && md.indexOf('race') >= 0)) || (opts.tt && !opts.remote && md.indexOf('tt') >= 0)) && !opts.noPlayer);
      this._rq = [];   // open road + noPlayer (menu demo): cars that reached the top, waiting for a free spot at the start
      // a field race: the AI drive the field of the player's vehicle (or of opts.fieldModel: a championship's car, the title demo's
      // category; see aiModel), at most model.fieldN of them (the big vehicles; with a fill, the rest of the field its cars); this.field:
      // its models, null in any other race
      const oneMake = opts.playerModel && opts.playerModel.oneMake ? opts.playerModel : null;   // the player in the formula: every rival in one too
      const FM = oneMake ? null : opts.fieldModel || opts.playerModel || null, field = fieldOf(FM);
      this.field = field;
      const nAI = fieldSize(FM, this.timeTrial ? 0 : opts.numAI == null ? 12 : opts.numAI);
      const RMS = Array.isArray(opts.remote) ? opts.remote : opts.remote ? [opts.remote] : [];   // online race: the friends' cars { model, color, num, name, grid, id }, each driven by its phone
      // opts.aiOrder: which AI drivers (their roster indices, 0 the fastest) stand on the grid and in what order (after qualifying; one
      // of them alone for its qualifying lap), each with its own skill as in the full roster; default: all of them, the fastest first
      const order = Array.isArray(opts.aiOrder) ? opts.aiOrder.filter((k, j, a) => k >= 0 && k < nAI && a.indexOf(k) === j) : null;
      const total = (order ? order.length : nAI) + (opts.noPlayer ? 0 : 1) + RMS.length;
      this._gridN = total;
      const playerGrid = opts.noPlayer ? -1 : Math.min(total, opts.playerGrid || 12);
      const remoteAt = new Map(); for (const r of RMS) remoteAt.set(Math.min(total, r.grid || total), r);
      Object.defineProperty(this, 'remotes', { value: [], enumerable: false });   // (not in the golden references' digest of the race's plain fields)
      const R = rng(opts.seed || 7);
      Object.defineProperty(this, 'rnd', { value: opts.repro ? rng(((opts.seed || 7) * 48271 + 29) >>> 0) : MR, enumerable: false });   // (the race's own random numbers: rand)
      // AI roster
      const diff = DIFF[clamp(opts.difficulty == null ? 1 : opts.difficulty, 0, 2)]; this.diff = diff;   // (the fourth level, super težka, is the police's: a race takes it as težka)
      if (oneMake) this.oneMake = oneMake;
      const aiSpecs = [];
      const spr = TX.aiSpr != null ? TX.aiSpr : opts.phys === 'nova' ? NVK.aiSpr : 1, sLo = spr === 1 ? diff[0] : diff[1] - (diff[1] - diff[0]) * spr;   // (the new physics, or the setting Tekmeci: razpon hitrosti: the field's paces closer together, NVK.aiSpr)
      for (let k = 0; k < nAI; k++) {
        const skill = lerp(diff[1], sLo, k / Math.max(1, nAI - 1)) + (R() - 0.5) * 0.012;
        aiSpecs.push(Object.assign({ skill, rk: k }, aiDriver(k, field ? FM : null, nAI), oneMake ? { model: oneMake } : null, opts.duelModel ? { model: opts.duelModel } : null));   // (a formula race: the same drivers, in formulas; the drag race: its rival's vehicle, opts.duelModel)
      }
      // a field with semi-trailers (model.trailer: the TITAN CISTERNA): the grid's slots further apart, a rig's tail clear of the nose of the car
      // behind it in its column (_gridBack; not a plain field: the golden references digest those)
      { let tail = 0, nose = 0, tx = 0, wid = 0; const ms = [opts.noPlayer ? null : opts.playerModel || MODELS[0]].concat(aiSpecs.map(s => s.model), RMS.map(r => r.model || MODELS[0]));
        for (const M of ms) if (M) { nose = Math.max(nose, M.len / 2); wid = Math.max(wid, M.wid || 1.9); if (M.trailer) { const t = tlTail(M); tail = Math.max(tail, t); tx = Math.max(tx, t - M.len / 2); wid = Math.max(wid, M.trailer.wid); } }
        Object.defineProperty(this, '_gStep', { value: tail ? Math.max(7.5, (tail + nose + 2.5) / 2) : 7.5, enumerable: false });
        const sm = []; if (tail) { let k = 0; for (let g = 1; g <= total; g++) sm.push(g === playerGrid ? opts.playerModel || MODELS[0] : remoteAt.has(g) ? remoteAt.get(g).model || MODELS[0] : (aiSpecs[order ? order[k++] : k++] || {}).model || MODELS[0]); }   // (each slot's vehicle, as the grid below puts them)
        Object.defineProperty(this, '_gTl', { value: tail ? { tail, nose, wid, sm, S: null } : null, enumerable: false });   // (the grid's slots, _tlSlots, and the open road's finish parking: the longest tail behind a rig's middle, the longest nose, the widest)
        Object.defineProperty(this, '_tlX', { value: tx, enumerable: false }); }   // (the AI's look round a car: the longest tail past its tractor's, aiDrive)
      // the start's reaction (LAUNCH, opts.launch): by default in a race from the grid, not in a time trial, on a flying lap (qualifying, a
      // challenge's lap), in the run from the police or the title demo. The AI's reactions from the race's seed (their own numbers: the
      // grid's draws stay as they were); the friends' cars online set off on their own phones
      const launch = opts.launch != null ? !!opts.launch : !this.timeTrial && !(opts.qualiBack > 0) && !opts.noPlayer && !opts.police && !(opts.flying > 0);   // (a flying start: no lights to react to)
      const RL = launch ? rng(((opts.seed || 7) * 6151 + 41) >>> 0) : null, lch = (re) => ({ re, held: false, sev: 0, t: -1, k: 1, n: 0, done: false });
      if (launch) this.lch = { n: 0 };   // (in an object: the golden references digest only the plain fields)
      // grid: fastest first
      let ai = 0;
      for (let g = 1; g <= total; g++) {
        let c;
        if (g === playerGrid) {
          c = new Car(opts.playerModel || MODELS[0], { id: g, isPlayer: true, phys: opts.phys, name: 'TI', color: opts.playerColor, assist: opts.assist, upg: opts.playerUpg, setup: opts.playerSetup, slide: opts.playerSlide, deli: opts.playerDeli });
          if (opts.playerLook) dressOnly(c, opts.playerDeli ? { stripe: opts.playerLook.stripe, sc: opts.playerLook.sc } : opts.playerLook);   // (the garage's look without its effects: a championship's, online; with the parts fitted only the stripes)
          this.player = c; if (launch) c.lch = lch(-1);   // (the player's reaction: measured at the press, _launch)
          if (opts.playerPolice) patrolCar(c);   // (online, beg s prijatelji: I drive the patrol car)
        } else if (remoteAt.has(g)) {
          const RM = remoteAt.get(g);
          c = new Car(RM.model || MODELS[0], { id: g, net: true, phys: opts.phys, name: RM.name || 'Prijatelj', color: RM.color });
          if (RM.look) dressOnly(c, RM.look);   // (the friend's garage look, Core.lookRead: drawn only, the physics the model's)
          c.netOf = { id: RM.id || 'h', num: RM.num || 2 }; this.remotes.push(c);   // (in an object: the golden references digest only the plain fields)
          if (RM.police) patrolCar(c);   // (online, beg s prijatelji: the friend drives the patrol car)
        } else {
          const s = aiSpecs[order ? order[ai++] : ai++];
          c = new Car(s.model, { id: g, name: s.name, color: s.color, skill: s.skill, assist: CSK.aiAssist, phys: opts.phys, laneBias: (R() - 0.5) * 1.6 });
          c.skCap = s.model.id === 'pico' ? 1.0 : CSK.aiSkCap;   // no point pushing a car past what it can hold (the light pico understeers into the walls beyond the line's own pace)
          if (launch) c.lch = lch(LAUNCH.ai[0] + (LAUNCH.ai[1] - LAUNCH.ai[0]) * clamp(0.6 * RL() + 0.4 * s.rk / Math.max(1, nAI - 1), 0, 1));   // (the quicker drivers react quicker, on the whole)
          if (opts.chars) {   // a character (in an object: the golden references digest only the plain fields); the player's standing rival (opts.rival: its roster index) a touch quicker
            const d = driverChar(s.rk), rv = opts.rival === s.rk;
            c.chr = { k: s.rk, agg: d.agg, err: d.err, rival: rv, press: 0, mist: 0, mk: 1, brk: false, defT: 0, defCool: 0, duel: 0, duelOn: false };
            if (rv) c.skill += 0.012;
          }
        }
        c.grid = g; c.num = CAR_NUMS[(g - 1) % CAR_NUMS.length]; if (playerGrid > 0 && !c.isPlayer && c.num === opts.playerNum) c.num = CAR_NUMS[(playerGrid - 1) % CAR_NUMS.length];   // (not the player's own number: that car takes the one of the player's slot)
        c.rubber = 1;
        c.dmgMode = opts.damage == null ? 2 : opts.damage;
        this.cars.push(c);
        this._placeOnGrid(c, g);
      }
      if (this.player) this.player.num = opts.playerNum || 1;
      // the wheel rule (applyDamage: wheelRule) on the player's car, when it is one of opts.wheelRule's vehicles and damage is on. over: a
      // wheel gone and the car stopped, the game is over (the game shows PONOVI IGRO); fn, burn: its fires (wheelRule: ruleFire; burn 2 the
      // whole car)
      // The Kolibri's tyres (opts.tyreRule: its vehicles; KT, ktHit): on the player's car (Car.kt), its wheel rule (rule.kt) already with damage
      // Samo videz: a burning tyre's wheel off at a real knock, the game over.
      // opts.tyreCold: the vehicles whose cold tyres after a stop grip less (kt.cg; the Kolibri's), the others' only to be seen
      { const P = this.player, TR = opts.tyreRule, TC = opts.tyreCold; if (P && !P.net && Array.isArray(TR) && TR.indexOf(P.m.id) >= 0) ktMk(P, Array.isArray(TC) && TC.indexOf(P.m.id) >= 0); }
      { const P = this.player, WR = opts.wheelRule; if (P && P.wreck && (P.dmgMode === 2 || (P.kt && P.dmgMode === 1)) && Array.isArray(WR) && WR.indexOf(P.m.id) >= 0) P.wreck.rule = { over: false, fn: 0, burn: 0, kt: !!P.kt }; }
      if (this.remotes.length) this.remote = this.remotes[0];   // (the friend: the first of them)
      for (const c of this.remotes) c.num = c.netOf.num;
      if (opts.chars) this.chr = { q: [] };   // the characters' events for the game ({ k, c }, taken by it): 'mistake' (under pressure), 'duel' and 'duelEnd' (with the player)
      // winter (opts.winter): cold tarmac grips less (x COLD.road), a gravel road packed with snow much less (x COLD.snow): on every car's grip, its brakes and the AI's profile
      this.cold = track.def.ice ? { gk: COLD.ice, mk: 0, rk: 0 } : { gk: opts.winter ? (track.def.roadSurface === 'makadam' ? COLD.snow : COLD.road) : 1, mk: opts.winter && track.sf ? COLD.snow / COLD.road : 0, rk: opts.winter && track.def.roadSurface === 'makadam' ? 0 : 1 };   // (in an object: the golden references digest only the plain fields; mk: a stage of tarmac and gravel, its gravel's grip on top of the tarmac's)
      if (opts.winter || track.def.ice) for (const c of this.cars) if (c.dTy) c.dTy.winter = 1;   // (the garage's tyres on a winter's road: their snow grip)
      this.rain = 0; this._wet(opts.rain);
      // tyres and a changing weather (opts.tyres; opts.weather = { at, dur, to }: the rain goes from opts.rain to `to` over dur s from race time
      // at). The water on the road follows the rain (wet in about a minute, dry in about four, the racing line twice as fast); a car's grip
      // follows its tyres (c.ty = { k: 'dry' | 'wet', wear }), the water where it drives (on the line or off it) and the wear (see _weather).
      // wst.ev / evK: 'rain' when it starts to rain, 'dry' when it stops; wk: x the tyres' wear (a strategy race's, _stratOn)
      const WX = opts.weather && !opts.remote ? opts.weather : null;
      this.wst = { on: !!(opts.tyres || WX), tyres: !!opts.tyres, water: this.rain, line: this.rain, profW: (this.rain ? 1 - (1 - WET) * this.rain * this.cold.rk : 1) * this.cold.gk, profB: wxBrk(null, this.rain * this.cold.rk, this.cold.gk), ev: 0, evK: '', wk: 1,
        wx: WX ? { at: Math.max(0, +WX.at || 0), dur: Math.max(1, +WX.dur || 60), r0: this.rain, r1: clamp(+WX.to || 0, 0, 1) } : null };
      if (opts.tyres) for (const c of this.cars) { c.ty = { k: c.isPlayer && (opts.playerTyre === 'dry' || opts.playerTyre === 'wet') ? opts.playerTyre : tyreFor(this.rain), wear: 0 }; tyreSet(c, 0); }   // (ty.n, bp, bw: the set's burst point, see TYRE_CLIFF)
      // compounds (opts.compounds): every car's slicks one of TYRE_CMP (the rain tyres have none): the player's choice (opts.playerCmp, else by
      // the race's length), the AI's by the race's length and the grid slot (no random draw); new ones at a stop as the car asks (c.pitCmp) or
      // for what is left of the race
      if (opts.tyres && opts.compounds) { const D = this.laps * track.len; for (const c of this.cars) if (c.ty) c.ty.c = c.isPlayer ? (TYRE_CMP[opts.playerCmp] ? opts.playerCmp : cmpFor(D)) : cmpAI(D, c.grid); }
      // fuel (opts.fuel, a circuit with pits): every car starts full (c.fuel 1, a share of the tank); a full tank lasts about 1.3 times the track's
      // usual race at an average throttle (a long race stops for it once, an endurance race more), more on the throttle, less off it; its weight
      // on the car (c.fuelKg of c.tankKg); refilled at a pit stop (0.9 s a tenth of the tank, with the repair and the tyres); empty: the last
      // drops, a crawl to the pits. c.fuelPm: what the car burns a metre (its own since it was filled up, from its place on the grid, c.fuelD,
      // once it has done a lap on it; before: the usual burn at the start, the last tank's after a stop); c.fuelK: how many laps before the
      // last one it could make a rival comes in when that costs it no extra stop (0 to 1.5: the stops spread over the laps)
      if (opts.fuel && track.def.pit && !track.open && !this.timeTrial) {
        this.fuelRate = 1 / (1.3 * track.len * (track.def.laps || 3) / 38);
        this.cars.forEach((c, i) => { c.fuel = 1; c.tankKg = fuelTank(c.m); c.fuelKg = c.tankKg; c.fuelD = 0; c.fuelPm = this.fuelRate / 38; c.fuelK = (i % 4) * 0.5; });
      }
      // strategies (opts.strat, the game's long and endurance races: STRAT): with tyres and compounds on a circuit with pits, two laps or more
      if (opts.strat && opts.tyres && opts.compounds && track.def.pit && !track.open && !this.timeTrial && this.laps >= 2) this._stratOn();
      if (track.drs) this.drsLast = track.drs.map(() => null);   // (per DRS zone: who crossed its detection line last, and when)
      // the slipstream (opts.slip, a race with rivals): less air drag in the wake of a car ahead (c.tow, see _tow; the field only with it on)
      this.slip = opts.slip && total > 1 && !this.timeTrial ? { n: 0 } : null;
      if (this.slip) for (const c of this.cars) c.tow = 0;
      // the marbles (opts.tyres, a real circuit: not one kept for testing only, def.test; see _marbles): d, the rubber laid since the road was
      // last washed (car-metres), lv, how thick the band is (0..1; the renderer's too)
      this.mb = opts.tyres && !track.open && !track.def.test ? { d: 0, lv: 0, rb: 0 } : null;
      // every stop made in the pits (107: the results' table, the fastest stop; in an object: the golden references digest only the plain
      // fields): log, each { c: the car, lap: the lap whose way in it took (_stratLap), t: the time standing in the box (s), lane: the time
      // in the pit lane, from its line in to its line out (s; null until out: _pitLane), ty: the new set ('S', 'M', 'H', 'W' the rain tyres,
      // 'D' slicks without compounds; '' none: the set kept on), at: the race time it was done }; inT: each car's time over the line in
      this.pst = { log: [], inT: new Map() };   // (rb: the rubbered-in line, RUB)
      // failures (opts.faults, not in a time trial): every car's brakes and engine with a temperature, a tyre that a hard knock may cut (Car.flt,
      // see Car._heat and puncture; in an object: the golden references digest only the plain fields). The friends' cars: on their own phones
      if (opts.faults && !this.timeTrial) for (const c of this.cars) if (!c.net) c.flt = { pw: -1, pk: 0, brT: 20, enT: 85, brH: false, enH: false, ev: '' };
      this.sec = { best: [Infinity, Infinity, Infinity] };   // sector times on a circuit without TV sectors (thirds of the lap, see _thirds): the fastest of anyone in this race
      // flags (opts.flags, a closed circuit with rivals): a yellow flag where a car has stopped on the track, the safety car after a heavy
      // crash (see _flags). ev / evK: 'yellow', 'sc' (out), 'scIn' (in this lap), 'scGone' (in the pits: no overtaking until the leader is
      // at the line), 'green'; pev / pevK, the player: 'passWarn' (overtook under a flag: give the place back), 'passOk', 'pen' (+5 s)
      this.fl = opts.flags && !track.open && total > 1 ? { yel: [], ev: 0, evK: '', sc: null, scUsed: false, pev: 0, pevK: '' } : null;
      // strategy and the team radio (opts.radio: a race of two laps or more on a circuit, with rivals): every car's race clock at each 25 m of
      // its race, for the gaps in seconds where both cars were last (gap); what a stop costs (pitLoss) and the plan for one (plan)
      this.mk = opts.radio && !track.open && !this.timeTrial && this.laps >= 2 && total > 1 ? { d: 25, t: new Map(this.cars.map(c => [c, []])), lane: null } : null;
      if (track.sectors) this.secBest = [Infinity, Infinity, Infinity];   // (the best time in each sector of the race so far)
      this._prof();
      // the open road (Vršič): its traffic and its people (opts.traffic: the duel with one rival; opts.police: the run from the police;
      // opts.netTf: online, beg s prijatelji, the same traffic on every phone from the host's opts.seed, no duel and no time penalties)
      const netTf = !!(opts.netTf && RMS.length);
      if (track.open && (opts.traffic || opts.police || netTf) && !opts.noPlayer && !this.timeTrial) { this.tf = new Traffic(this, opts.police || netTf ? 0.85 : 1); this.tf.net = netTf; }   // (net: the friends' cars count for the traffic, see Traffic.step)
      if (!track.open && opts.endless && this.player && !opts.noPlayer && !this.timeTrial) { this.tf = new Traffic(this, 1); this.en = new Endless(this); }   // (the endless drive on a circuit: race.en, its window of traffic in race.tf)
      if (track.open && opts.police && !opts.noPlayer && !this.timeTrial) this.pol = new Police(this);   // (the run from the police: race.pol)
    }

    // online race: a finish time on the clock both phones share, and the order by it. The friend's comes from its phone (once);
    // mine replaces the local one (measured on that clock, see game.js)
    netFinish(c, t) {
      if (c.net && c.finished) return;
      if (!c.finished) { c.finished = true; c.lap = this.laps + 1; this.finishOrder.push(c); }
      c.finishTime = t;
      this.finishOrder.sort((a, b) => a.finishTime - b.finishTime);
      this.finishOrder.forEach((f, i) => { f.finishPos = i + 1; });
    }

    // rain (0 dry .. 1 wet, opts.rain): the grip of every car; the renderer follows race.rain (streaks, spray, a wet road)
    _wet(r) { r = clamp(+r || 0, 0, 1); this.rain = r; const g = this.cold.gk, rk = this.cold.rk, w = (1 - (1 - WET) * r * rk) * g; for (const c of this.cars) { c.wet = w; wxSet(c, null, r, g, rk); } }
    setRain(r) { this._wet(r); const W = this.wst; if (W) { W.water = W.line = this.rain; W.profW = (1 - (1 - WET) * this.rain * this.cold.rk) * this.cold.gk; W.profB = wxBrk(null, this.rain * this.cold.rk, this.cold.gk); } this._prof(); }   // (title demo: the weather setting at once)
    // the weather's share of the brakes the AI's profile brakes by (with its grip's, wst.profW): exactly 1 on a dry summer road
    get wxB() { const W = this.wst; return W && W.on ? W.profB : wxBrk(null, this.rain * this.cold.rk, this.cold.gk); }
    get water() { return this.wst ? this.wst.water : this.rain; }       // the water on the road (0..1; the renderer's wet road)
    get lineWater() { return this.wst ? this.wst.line : this.rain; }    // ... on the racing line (it dries first)
    // the marbles (mb, from _weather after every car's grip): the cars on the track lay the rubber (the metres they drive, twice as much
    // in a full slide, none on a wet road), the band grows with it (MARB.n car-laps for most of it) and the water washes it away (MARB.wash
    // s at full water for the rubber laid to fall to 1/e). A car on it grips a little less (MARB.g of its grip on the thickest, Track.marbleAt);
    // on the rubbered-in line itself (mb.rb, slower) a little more (RUB.g, Track.rubberAt)
    _marbles(dt) {
      const M = this.mb, W = this.wst, T = this.track;
      if (this.state === 'racing') for (const c of this.cars) if (!c.net && !c.pitG && !c.inPit && c.speed > 1) M.d += c.speed * dt * (1 + Math.min(1, Math.abs(c.beta || 0) / 0.35)) * (1 - W.water);
      if (W.water > 0) M.d *= Math.exp(-dt * W.water / MARB.wash);
      M.lv = 1 - Math.exp(-M.d / (MARB.n * T.len)); M.rb = 1 - Math.exp(-M.d / (RUB.n * T.len));
      if (M.lv > 0.001) for (const c of this.cars) if (!c.net && !c.pitG && !c.inPit && c.q && c.q.i >= 0 && !(c.q.k >= 0)) { const m = T.marbleAt(c.q.i, c.q.d), u = T.rubberAt(c.q.i, c.q.d); if (m > 0) c.wet *= 1 - MARB.g * M.lv * m; if (u > 0) c.wet *= 1 + RUB.g * M.rb * u; }   // (not on the pit road: the autopilot's, swept clean)
    }
    // the rain on its schedule, the water on the road, every car's grip (with tyres); the AI's speed profile follows the grip on the line
    _weather(dt) {
      const W = this.wst, X = W.wx, T = this.track, rk = this.cold.rk;   // (rk: 0 on a road packed with snow, the rain's water does not count for the grip there)
      if (X && this.state === 'racing') {
        const r = X.r0 + (X.r1 - X.r0) * clamp((this.time - X.at) / X.dur, 0, 1);
        if (this.rain === 0 && r > 0) { W.ev++; W.evK = 'rain'; } else if (this.rain > 0 && r === 0) { W.ev++; W.evK = 'dry'; }
        this.rain = r;
      }
      const r = this.rain;
      if (W.water < r) { W.water = Math.min(r, W.water + dt / 45 * (0.3 + r)); W.line = W.water; }
      else { W.water = Math.max(r, W.water - dt / 240); W.line = Math.min(W.water, Math.max(r, W.line - dt / 120)); }
      for (const c of this.cars) { if (c.net) continue;   // (the water where it drives: the racing line dries first)
        const ty = c.ty; let cg = 1;   // (cold tyres after a stop: TCOLD)
        if (ty && ty.cold > 0) { if (c.inPit) ty.co = c.dist; ty.cold = 1 - sstep(0, TCOLD.d * T.len, c.dist - ty.co); if (!c.kt && W.tyres) cg = 1 - TCOLD.g * ty.cold; }
        const w = c.q && c.q.i >= 0 && T.rl && Math.abs(c.q.d - T.rl[c.q.i]) < 2.2 ? W.line : W.water;
        const K = W.tyres && c.ty ? tyreK(c.ty) : null;   // (a compound: its grip, and what wear takes from it)
        const wl = W.tyres && c.ty && !c.kt ? Math.min(1, c.ty.wear) : 0;   // (the compound's own loss up to a wear of 1; past 0.8 the cliff on top)
        c.wet = (W.tyres && c.ty ? TYRE_GRIP[c.ty.k](w * rk) * (K ? K.g * (1 - K.loss * wl) : 1 - 0.1 * wl) * (c.kt ? 1 : tyreCliff4(c.ty)) : 1 - (1 - WET) * w * rk) * this.cold.gk * cg;
        wxSet(c, W.tyres && c.ty ? c.ty.k : null, w, this.cold.gk, rk); }   // (each tyre's own cliff: tyreCliff4; the KOLIBRI has a wear model of its own, ktWear: no cliff on top of it)
      const pw = (W.tyres ? TYRE_GRIP[tyreFor(W.line)](W.line * rk) : 1 - (1 - WET) * W.water * rk) * this.cold.gk;
      if (Math.abs(pw - W.profW) > 0.012) { W.profW = pw; W.profB = W.tyres ? TYRE_BRK[tyreFor(W.line)](W.line * rk) * this.cold.gk : wxBrk(null, W.water * rk, this.cold.gk); this._prof(); }
      if (this.mb) this._marbles(dt);
    }
    // an AI driver's own threshold (0..1) for a tyre stop: spread evenly over the grid's slots, so that not all of them want the same lap (13 slots at
    // least: a field of 13 or fewer as ever; a bigger one over its own, a multiple of 7 one more: 7 g then still hits every slot once)
    _pitJ(c) { const N = Math.max(13, this._gridN || 0), M = N % 7 ? N : N + 1; return ((c.grid * 7) % M) / (M - 1); }
    // room in the lane for an AI car's stop: fewer than three AI cars on their way in or in the lane (a field of 13 or fewer as ever); a bigger
    // field a quarter of its AI cars at a time, but never two of them for the same crew's box (Track.crewBoxes: 12 for the AI, shared over 21)
    _pitRoom(c) {
      const N = this._gridN || 0, big = N > 13, lim = big ? Math.max(3, Math.ceil((N - 1) / 4)) : 3, b = big ? this._aiBox(c) : null; let n = 0;
      for (const o of this.cars) if (!o.isPlayer && (o.pitWant || o.inPit)) { n++; if (big && !o.net && !o.sc && this._aiBox(o) === b) return false; }
      return n < lim;
    }
    // an AI car's last chance for tyres (Race step): it would reach its set's burst point (less a margin) before the way in after the next
    // one, or before the line when there is none: by the wear a metre on this set so far (a tenth more for the slides to come); the next way
    // in itself before the line
    _tyresDue(c, q) {
      const T = this.track, ty = c.ty, left = this.laps * T.len - c.dist, r = 1.1 * ty.wear / Math.max(600, c.dist - (ty.d0 || 0));
      const dE = (((T.startS + T.def.pit[1] - q.s) % T.len) + T.len) % T.len;   // (the way to the pit lane's way in)
      return left > dE + 30 && ty.wear + r * Math.min(dE + T.len, left) >= ty.bp - 0.02;
    }
    // a strategy race (opts.strat, STRAT): the wear by the race's length without fuel (wst.wk); every rival's plan (Car.st: p, the plan made at the start;
    // seq, the compounds of the stint under way and of the one after each stop still to come; at, those stops' laps; win, their windows; hist,
    // every set fitted, 'S', 'M', 'H' or 'W' the rain tyres; laps, the laps of the stops made; f, its own wear against STRAT.rate, measured on
    // its last set of slicks; the player's: hist and laps only). The rivals one by one: the number of stops by the hash (a third two), the
    // sequences that fit the race in an order of each one's own, the stops where the fewest are planned so far (strat.load, per lap). The
    // player on Samodejno starts on autoCmp's slicks
    _stratOn() {
      const T = this.track, L = T.len, N = this.laps, W = this.wst, seed = this.opts.seed || 7;
      W.wk = this.fuelRate ? 1 : Math.max(1, 1 / (STRAT.m * N * L * STRAT.rate));   // (with fuel as ever: the tank needs the stops)
      const life = {}; for (const k in TYRE_CMP) life[k] = 1 / (W.wk * STRAT.rate * TYRE_CMP[k].wr * L);
      const fuelN = this.fuelRate ? Math.max(1, Math.floor(1.17 * (T.def.laps || 3))) : Infinity;   // (with fuel: a tank's laps, 1.3 times the usual race less a tenth)
      const G = this.strat = { life, fuelN, load: new Array(N + 1).fill(0) }, AI = this.cars.filter(o => !o.isPlayer && !o.net && o.ty).sort((a, b) => stratHash(seed, a.grid + 99) - stratHash(seed, b.grid + 99));   // (in an order of the seed's: not the slowest last)
      const feas = STRAT_SEQ.map((S, n) => S.filter(seq => n && stratPlan(0, N, n, [seq], life, fuelN, () => 0)));   // (the sequences that fit this race)
      const cap = Math.ceil(AI.length * 4 / 3 / Math.max(1, N - 1)) + 2;   // (the stops a lap with them spread evenly, and two)
      for (const c of AI) {
        const h = stratHash(seed, c.grid), n0 = h % 3 ? 1 : 2;
        let p = null;
        for (const n of [1, 2]) {
          const S = feas[n]; if (!S.length) continue;
          const r = (h >>> 3) % S.length, seqs = S.map((_, j) => S[(j + r) % S.length]);
          const q = stratPlan(0, N, n, seqs, life, fuelN, (seq, j, at, w) => { let l = 0; for (const x of at) l += 0.3 * G.load[x] + 2 * Math.max(0, G.load[x] + 1 - cap);
            return (n === n0 ? 0 : 3) + 0.5 * j + l + 0.4 * w + 0.0004 * (stratHash(h, at.reduce((a, x) => a * 64 + x, j)) % 1000); });
          if (q && (!p || q.s < p.s)) p = q;
        }
        if (!p) p = { seq: 'H', at: [], win: [] };   // (none fits: no planned stop, the wear's own rules)
        for (const x of p.at) G.load[x]++;
        c.ty.c = p.seq[0];
        c.st = { p: { seq: p.seq, at: p.at.slice() }, seq: p.seq, at: p.at.slice(), win: p.win, hist: [c.ty.k === 'wet' ? 'W' : p.seq[0]], laps: [], f: 1 };
      }
      const P = this.player;
      if (P && P.ty) { if (!TYRE_CMP[this.opts.playerCmp]) P.ty.c = this.autoCmp(N * L); P.st = { hist: [P.ty.k === 'wet' ? 'W' : P.ty.c], laps: [] }; }
    }
    // the slicks for so much racing still to do (m) when none are asked for (the player's Samodejno, an AI car's stop off a plan): Core.cmpFor;
    // in a strategy race the softest that lasts it within the plans' wear cap, else the hard
    autoCmp(left) {
      const G = this.strat; if (!G) return cmpFor(left);
      const n = left / this.track.len; return n <= STRAT.w * G.life.S ? 'S' : n <= STRAT.w * G.life.M ? 'M' : 'H';
    }
    // the fastest stop of the race so far (107: Race pst.log, by the time in the pit lane: the stop, the release, the lane's limit; the
    // earliest of equal ones), or null
    fastestStop() { let b = null; for (const e of this.pst.log) if (e.lane != null && (!b || e.lane < b.lane)) b = e; return b; }
    // a car over the pit lane's line in or out (107, from pitStep's first part): the time in, and a stop's lane time once out
    _pitLane(c) {
      const S = this.pst;
      if (c.inPit) { S.inT.set(c, this.time); return; }
      const t0 = S.inT.get(c); if (t0 == null) return;
      for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.c !== c) continue; if (e.lane == null && e.at >= t0) e.lane = this.time - t0; break; }
    }
    _stratLap(c) { const P = this.track.def.pit; return clamp(Math.floor((c.dist - P[1]) / this.track.len), 0, this.laps); }   // (a stop's lap: the one whose way in it took)
    // a rival's planned stop (Race step, a strategy race): in at the way in on the lap of its next one (or a lap later when it missed the way
    // in), in its window when the safety car is out (a cheap stop), at once with heavy damage (damage on); never on the last lap. As a fuel
    // stop that must be made: asked just before the way in, however many come in on that lap (a pack together: each to its own box on the
    // apron, the lane takes them)
    _stratStep(c) {
      const T = this.track, L = T.len, P = T.def.pit, S = c.st, n = Math.floor((c.dist + 30 - P[1]) / L) + 1;   // (the lap whose way in comes next)
      if (n > this.laps - 1 || n * L + P[1] - c.dist > 90 + c.speed * 4) return;
      const F = this.fl, sc = !!(F && F.sc && F.sc.state === 'out');
      if ((S.at.length && (n >= S.at[0] || (sc && n >= S.win[0][0]))) || (c.dmgMode === 2 && c.dmg > 0.45)) c.pitWant = true;
    }
    // a rival's stop made (Race.pitStep): any stop counts as the next planned one. The plan from this lap on: the stops still planned (those
    // at or before this lap fall into this one) with their compounds, when every stint still fits; else made again for the laps left, as many
    // stops (one more when they do not do) and the closest to the old plan. Returns the slicks to fit
    _stratStop(c) {
      const S = c.st, G = this.strat, N = this.laps, lap = this._stratLap(c), life = {};
      for (const k in G.life) life[k] = G.life[k] / S.f;   // (the car's own: as it wore its last slicks)
      let at = S.at.slice(1), seq = S.seq.slice(1);
      while (at.length && at[0] <= lap) { at.shift(); seq = seq.slice(1); }
      if (!seq.length) seq = this.autoCmp(N * this.track.len - c.dist);   // (a stop more than planned: for what is left)
      if (stratFit(seq, at, lap, N, life, G.fuelN) < 0) {
        const old = seq, oat = at; let p = null;
        for (let n = oat.length; n <= Math.min(3, oat.length + 1) && !p; n++) p = stratPlan(lap, N, n, STRAT_ALL[n], life, G.fuelN, (q, j, a, w) => {
          let d = w; for (let i = 0; i < q.length; i++) if (q[i] !== old[i]) d++; for (let i = 0; i < a.length; i++) if (oat[i] != null) d += 0.3 * Math.abs(a[i] - oat[i]); return d; });
        if (p) { seq = p.seq; at = p.at; } else { seq = this.autoCmp(N * this.track.len - c.dist); at = []; }   // (nothing fits any more: the wear's own rules)
      }
      S.seq = seq; S.at = at; S.win = stratWin(seq, at, lap, N, life, G.fuelN);
      return seq[0];
    }
    // (before a stop's new set: how the car wore the slicks it comes in on against the plans' rate, when they ran half a lap or more)
    _stratRate(c) { const ty = c.ty, d = c.dist - (ty.d0 || 0), L = this.track.len; if (ty.k === 'dry' && ty.c && d > L * 0.5) c.st.f = clamp(ty.wear / d * this.strat.life[ty.c] * L, 0.6, 1.6); }
    // an AI car's box (metres from the start line): one of the crews' boxes on the apron (Track.crewBoxes; not the player's), by its place on the
    // grid among the AI cars
    _aiBox(c) {
      const T = this.track, P = T.def.pit;
      if (!this._boxes) { const B = T.crewBoxes(), me = this.player && P[3] != null ? P[3] : null; this._boxes = B.filter(b => me == null || Math.abs(b - me) > 1); this._aiOrd = this.cars.filter(o => !o.isPlayer && !o.net).sort((a, b) => a.grid - b.grid); }
      const B = this._boxes, j = this._aiOrd.indexOf(c);
      return B.length ? B[(j >= 0 ? j : (c.grid - 1)) % B.length] : P[3];
    }
    // a car's box: the player's def.pit[3], an AI car's its crew's (_aiBox); none for the safety car or a friend's car online
    _boxD(c) { const P = this.track.def.pit; return !P || c.sc || c.net || (c.fl && c.fl.rq && !this._inStop(c)) ? null : c.isPlayer ? (P[3] != null ? P[3] : null) : this._aiBox(c); }   // (the red flag's queue: no box, a stop under way finished first)
    _inStop(c) { return !!c.inPit && (c.pitState === 'stop' || c.pitState === 'repair' || !!c.pitDone); }   // (a stop under way: braking into the box, at work, done and not out of the lane yet)

    // speed profile for the AI (on the racing line); an upgraded player's autopilot brakes later with better brakes (its own profile).
    // Rain and winter: the corners as much slower as the grip is lower, the braking as the brakes (see Car, wxB). A formula race: the formula's profile (its
    // grip against the road cars' ~1.8, the wings' grip growing with speed, its brakes, its path-rate cap)
    _prof() {
      const opts = this.opts, track = this.track, w = this.wst && this.wst.on ? this.wst.profW : (this.rain ? 1 - (1 - WET) * this.rain * this.cold.rk : 1) * this.cold.gk, F = this.oneMake;
      const wM0 = CSK.aiWmax;
      let latA0 = opts.aiLatA || CSK.aiLatA, brA0 = opts.aiBrakeA || CSK.aiBrakeA;
      if (w < 1) { latA0 *= w; brA0 *= this.wxB; }   // (the brakes as the cars': the weather's share of them, Car.stepCS)
      // (a mixed stage in winter: its snowy gravel's share on top of the tarmac's, without the rain's share of the grip and of the brakes: snow on snow, as the cars' wheels)
      const cg = this.cold.gk, mk = this.cold.mk, snG = mk ? mk / (w / cg) : 0, snB = mk ? mk / (this.wxB / cg) : 0;
      const lat = latA0 * (F ? ARC[F.id].amax / 1.8 : 1), fb = F ? (F.brakeK || 1) : 1, br = brA0 * fb, wM = wM0 * (F ? CSP[F.id].w : 1), aero = F ? F.aero : 0, bG = BRAKE_G * fb;
      const sM = (this.wst && this.wst.on ? this.wst.water : this.rain) > 0 ? 0.78 : 0.9;   // the cobbles' grip (CSSURF 7 / 8, relative: the rain is already in w)
      this.vprof = track.speedProfile(lat, br, 85, wM, aero, sM, snG, snB);
      if (this.field) {   // a field race: every model's own profile (its grip, brakes, path-rate cap, wings), for each AI car and the player's autopilot
        const own = new Map(), of = (M) => {
          let v = own.get(M.id);
          if (!v) { v = track.speedProfile(latA0 * (ARC[M.id] || ARC.kaze).amax / 1.8, brA0 * (M.brakeK || 1), 85, wM0 * (CSP[M.id] || CSP.kaze).w, M.aero || 0, sM, snG, snB); own.set(M.id, v); }
          return v;
        };
        for (const c of this.cars) if (!c.net && !c.isPlayer) c.vprof = of(c.m);
        const P = this.player;   // (upgraded brakes: its own model's profile, braking later by as much)
        if (P) { const Mp = P.m, bP = BRAKE_G * (Mp.brakeK || 1); P.vprof = P.upg && P.brakeG !== bP ? track.speedProfile(latA0 * (ARC[Mp.id] || ARC.kaze).amax / 1.8, brA0 * (Mp.brakeK || 1) * P.brakeG / bP, 85, wM0 * (CSP[Mp.id] || CSP.kaze).w, Mp.aero || 0, sM, snG, snB) : of(Mp); }
      } else if (this.player && this.player.upg && this.player.brakeG !== bG) this.player.vprof = track.speedProfile(lat, br * this.player.brakeG / bG, 85, wM, aero, sM, snG, snB);
      this._voznja();
    }

    // the player's driving (opts.voznja: their profiles of this track, one for each weather, the averages measured from the recordings of
    // their races by tools/voznja.mjs, js/data/voznja.js; docs/ai-po-tvoji-liniji.md, Korak 2): every AI car of the profile's class (its
    // rivals' cars) steers by the racing line plus the player's offset from the autopilot's own line in the same car (dd: the cut of the
    // corners by the steering is in both, so not counted twice), c.uRl, and drives at the player's share of the pace there (vq: over the
    // ground, the player's slides counted in by the tool) times its own profile (its car, its weather, its brakes): c.uT, a target speed
    // for every sample, laid up the road by as far as aiDrive reads ahead at that speed (v·0.22 + 3 m, sA), so the car is at it where the
    // player was; VZ_PL over it where the player is on the throttle (pl: there its engine decides), NaN where the profile has no
    // measurement (its own pace). By difficulty (the car's skill, lamOf): on easy as the player's slower laps, on medium between them and
    // their average, on hard (and super hard, raced as hard) from the average toward their quicker laps (ql, qh); over the verge only
    // where the player went (tr, dt; not a semi-trailer). A real track (not def.test, not def.pending) without a profile, or a car not of
    // its class: the player's style (Korak 3; opts.voznja's VOZNJA_SLOG, razredi: a profile of it for this track, voznjaIzSloga), the same,
    // its target blended with the car's own (wv: 0 its own, as aiDrive's, read where aiDrive reads its profile), never over the verge; not
    // for a semi-trailer (an articulated truck drives nothing like the player's car: on Spa its line and its pace put the tanker back on the
    // road 5 times in two races, against once by its own).
    // Again after every change of the profiles (the weather): a profile of the weather the road has now (the style: the dry), or none (the
    // race's own AI)
    _voznja() {
      const T = this.track, all = this.opts.voznja ? [].concat(this.opts.voznja) : [];
      for (const c of this.cars) c.uRl = c.uT = c.uLim = null;
      this.voznja = null;
      if (!all.length) return;
      const wet = (this.wst && this.wst.on ? this.wst.water : this.rain) > 0.05, win = !!this.opts.winter;
      const ok = (p) => p && /^mokro/.test(p.vreme || '') === wet && /zima/.test(p.vreme || '') === win;
      const V = all.find(p => ok(p) && !p.razredi && p.proga === T.def.id && p.vq && p.vq.length > 1) || null, S = T.def.test || T.def.pending ? null : all.find(p => ok(p) && p.razredi && p.razredi.length) || null;   // (the style: a real track only, not a test one nor one still to be chosen)
      let VS = null;   // (the style's profile of this track: once for each speed profile of the race)
      if (S) { const z = this._vzS; VS = z && z.vp === this.vprof && z.S === S ? z.P : voznjaIzSloga(T, this.vprof, S); this._vzS = { vp: this.vprof, S, P: VS }; }
      this.voznja = V || VS;
      if (!V && !VS) return;
      const N = T.N, ds = T.ds, L = T.len, mid = (DIFF[1][0] + DIFF[1][1]) / 2, h0 = DIFF[2][0];
      // the pace by difficulty: lam -1 (the easiest car on easy) .. 0 (the slowest on hard) .. 1 (the quickest on hard): toward the
      // player's slower laps (ql) or quicker ones (qh), their share of the pace against the average's there; easy as the slower laps,
      // medium between them and the average, hard from the average on (the average's line at a quicker lap's pace: as far as the car
      // can, see below; on Tianmen about the average, the player's quicker laps are sideways through the hairpins). Without ql, qh: skill / mid
      const lamOf = (sk) => clamp(sk >= h0 ? (sk - h0) / Math.max(1e-6, DIFF[2][1] - h0) : (sk - h0) / Math.max(1e-6, h0 - DIFF[0][0]), -1, 1);
      const sp0 = new Float32Array(N);   // (every sample's metres from the start line)
      for (let i = 0; i < N; i++) sp0[i] = T.open ? i * ds - T.startS : (((i * ds - T.startS) % L) + L) % L;
      const seed = this.opts.seed || 7, draw = (c, j) => { const x = Math.sin(seed * 12.9898 + (c.id || 0) * 78.233 + j * 37.719) * 43758.5453; return x - Math.floor(x); };
      // (a profile read on this track: its values at sp m from the start line, between its points (a circuit's last one to its first; an
      // open road: none outside them, z), its stretches over the verge, its class)
      const prep = (P) => {
        const k = P.korak || 5, n = P.vq.length;
        let j0 = 0, j1 = 0, f0 = 0, o = null;   // (at's reading: the points either side of sp and the fraction between them, kept here: no new array for every read)
        const at = (sp) => {
          if (T.open) { const g = clamp(sp / k, 0, n - 1), j = Math.min(n - 2, Math.floor(g)); j0 = j; j1 = j + 1; f0 = g - j; return; }
          const t = (sp > -L && sp < L ? sp : sp % L) + L; sp = t >= L ? t - L : t;   // (((sp % L) + L) % L without the remainders: t - L is exact here)
          const j = Math.min(n - 1, Math.floor(sp / k)), s1 = j < n - 1 ? (j + 1) * k : L;
          j0 = j; j1 = j < n - 1 ? j + 1 : 0; f0 = clamp((sp - j * k) / Math.max(1e-6, s1 - j * k), 0, 1);
        };
        const out = (sp) => T.open && (sp < 0 || sp > (n - 1) * k);   // (an open road: none of it on the grid behind the start line or past its last point)
        const val = (A, sp, z) => { if (out(sp)) return z; at(sp); return A[j0] + (A[j1] - A[j0]) * f0; };
        const vqAt = (sp) => { if (out(sp)) return NaN; at(sp); const a = P.vq[j0], b = P.vq[j1]; return a > 0 && b > 0 ? a + (b - a) * f0 : NaN; };   // (0: no measurement)
        // (the throttle at sp, and the style's weight there in o.g: one reading for both, the cars' look-ahead below)
        const plAt = (sp) => { if (out(sp)) { o.g = 0; return false; } at(sp); if (P.wv) o.g = P.wv[j0] + (P.wv[j1] - P.wv[j0]) * f0; return (f0 < 0.5 ? P.pl[j0] : P.pl[j1]) === 1; };
        // the stretches over the verge (tr: the share of the player's laps over it there): a car goes over one when its draw (a hash of
        // the race's seed, the car and the stretch) is under the stretch's highest share; there it steers by the line of those laps (dt),
        // its limit out past the asphalt (not nearer the barrier than half the car and 0.6 m), eased in and out over 15 m
        const G = [], gOf = new Int16Array(N).fill(-1), gW = new Float32Array(N);
        if (P.tr && P.dt && P.tr.length === n) {
          for (let j = 0, a = -1; j <= n; j++) { const on = j < n && P.tr[j] > 0; if (on && a < 0) a = j; if (!on && a >= 0) { let m = 0; for (let q = a; q < j; q++) m = Math.max(m, P.tr[q]); G.push({ a, b: j - 1, p: m }); a = -1; } }
          if (G.length) for (let i = 0; i < N; i++) {
            const g = sp0[i] / k; let best = -1, bw = 0;
            for (let j = 0; j < G.length; j++) { const w = g < G[j].a ? 1 - (G[j].a - g) / 3 : g > G[j].b ? 1 - (g - G[j].b) / 3 : 1; if (w > bw) { bw = w; best = j; } }
            if (best >= 0) { gOf[i] = best; gW[i] = sstep(0, 1, bw); }
          }
        }
        // (k0: the profile's pace at lam 0 against the player's average, ks: its spread toward the slower laps; both from a race of the AI
        // on the profile against the player's own times, tools/voznja.mjs: a car drives the average without the player's mistakes, and is
        // on full throttle wherever they were, so it needs both to be as quick as their average and as slow as their slower laps)
        // (its values at every sample of the track, the same for every car: read once, not again for each car of a field of 100)
        const QQ = !!(P.ql && P.qh && P.ql.length === n && P.qh.length === n), dd = new Float64Array(N), vq = new Float64Array(N);
        const qh = QQ ? new Float64Array(N) : null, ql = QQ ? new Float64Array(N) : null, wv = P.wv ? new Float64Array(N) : null;
        for (let i = 0; i < N; i++) { const sp = sp0[i]; dd[i] = val(P.dd, sp, 0); vq[i] = vqAt(sp); if (QQ) { qh[i] = val(P.qh, sp, 1); ql[i] = val(P.ql, sp, 1); } if (wv) wv[i] = val(P.wv, sp, 0); }
        o = { P, val, plAt, g: 0, G, gOf, gW, QQ, dd, vq, qh, ql, wv, rl: null, k0: P.k0 > 0 ? P.k0 : 1, ks: P.ks > 0 ? P.ks : 1,
          mg: P.m != null ? P.m : VZ_M, cls: P.razred ? new Set(P.razred) : null };
        return o;
      };
      const RV = V ? prep(V) : null, RS = VS ? prep(VS) : null, aBs = new Map(), sss = new Map();   // (each car model's profile: its braking, and its share of the pace up to 11-24 m/s)
      for (const c of this.cars) {
        if (c.isPlayer || c.net || c.sc || c.pol) continue;
        const R = RV && (!RV.cls || RV.cls.has(c.m.id)) ? RV : c.tl ? null : RS; if (!R) continue;   // (a semi-trailer: its own driving, not the style)
        const P = R.P, wv = R.wv, vp = c.vprof || this.vprof, uT = new Float32Array(N), w = new Float32Array(N), kc = (c.skill || 1) / mid, cap = c.skCap || 1.14, lam = lamOf(c.skill || mid);
        let aB = aBs.get(vp); if (aB === undefined) { aB = 0; for (let i = 0; i + 1 < N; i++) { const d = (vp[i] * vp[i] - vp[i + 1] * vp[i + 1]) / (2 * ds); if (d > aB) aB = d; } aBs.set(vp, aB); }   // (its profile's braking: its steepest; once for each car model's profile)
        const goes = R.G.map((g, j) => !c.tl && draw(c, j) < g.p), uLim = goes.some(Boolean) ? new Float32Array(N) : null;
        if (!uLim && !R.rl) { R.rl = new Float32Array(N); for (let i = 0; i < N; i++) R.rl[i] = T.rl[i] + R.dd[i]; }
        const uRl = uLim ? new Float32Array(N) : R.rl;   // (a car that keeps to the road: the profile's line, one array for all of them)
        // (the style: the car's own share of its profile, as aiDrive's: its skill to its cap, the track's own pace for the rivals)
        let sv = sss.get(vp); if (!sv) { sv = new Float64Array(N); for (let i = 0; i < N; i++) sv[i] = sstep(11, 24, vp[i]); sss.set(vp, sv); }
        const sk0 = Math.min(c.skill || 1, cap) * (T.def.aiPace ? (T.def.aiPace[c.phys] || T.def.aiPace.cs || 1) : 1), so = (i) => sk0 <= 1 ? sk0 : 1 + (sk0 - 1) * sv[i];   // (at sample i)
        for (let i = 0; i < N; i++) {
          const dd = R.dd[i], j = R.gOf[i];
          if (uLim && j >= 0 && goes[j]) {   // (over the verge here, as the player)
            const g = R.gW[i], d = T.rl[i] + dd + (R.val(P.dt, sp0[i], dd) - dd) * g, bar = d > 0 ? (T.br ? T.br[i] : T.w + 2) : (T.bl ? T.bl[i] : T.w + 2);
            uRl[i] = d; uLim[i] = Math.min(Math.abs(d) + 0.3, bar - c.m.wid * 0.5 - 0.6) * (g > 0 ? 1 : 0);
          } else if (uLim) uRl[i] = T.rl[i] + dd;
          // the player's speed here (their slower or quicker laps by difficulty; without ql, qh its skill over theirs), NaN where not
          // measured. Quicker than the player's average: up to the car's own limit over its profile (none in the slowest hairpins), or
          // as far as the average itself goes past it (the average's line at a quicker lap's speed through a corner: the car slides wide).
          // The style: not under the car's own pace where its weight is low (the brakes below: not for a pace it does not drive)
          const q = R.vq[i], vc = vp[i];
          if (!(q > 0)) { w[i] = NaN; continue; }
          const f = R.QQ ? (lam >= 0 ? (R.k0 + (1 - R.k0) * lam) * (1 + lam * clamp(R.qh[i] - 1, -0.1, 0.3)) : R.k0 * Math.max(0.75, 1 + lam * R.ks * clamp(1 - R.ql[i], -0.1, 0.3))) : kc;   // (a slower lap's mistake: not more than a quarter off the pace)
          let e = q * f; if (f > 1) e = Math.min(e, Math.max(q, 1 + (cap - 1) * sv[i]));
          if (wv) { const o = so(i); if (e < o) e += (o - e) * (1 - wv[i]); }
          w[i] = Math.min(e, VZ_CAP) * vc;
        }
        // its brakes: the speed it can be down to by each sample from the one before, on its own profile's braking (aB): the player who
        // brakes later and harder than the car can (a hairpin taken sideways scrubs speed off), it starts braking earlier, to be at their
        // speed in the corner
        for (let p = 0; p < (T.open ? 1 : 2); p++) for (let i = N - 1; i >= 0; i--) {
          const j = i + 1 < N ? i + 1 : T.open ? -1 : 0; if (j < 0) continue;
          const a = w[i], b = w[j]; if (a === a && b === b) { const m = Math.sqrt(b * b + 2 * aB * ds); if (a > m) w[i] = m; }
        }
        for (let i = 0; i < N; i++) {   // (where the car is when it reads sample i: back by as far as it reads ahead at the speed it has there)
          const s = i * ds; let u = NaN, sc = s, m = 0;
          for (let it = 0; it < 3; it++) { u = w[T.open ? T.idx(sc) : (m = Math.floor(sc / ds)) < 0 ? m + N : m >= N ? m - N : m]; if (!(u === u)) break; if (it < 2) sc = s - 3 - 0.22 * u; }   // (T.idx; sc within a lap behind s)
          let x = u + (u === u && R.plAt(sc - T.startS) ? VZ_PL : R.mg);   // (mg: aiDrive holds a car a little under its target, the player's speed is what the car had)
          if (wv && x === x) { const g = R.g, o = so(i) * vp[i]; x = o + (x - o) * g; }   // (the style: blended with its own pace at sample i, where aiDrive reads its profile; R.g: its weight where plAt read)
          uT[i] = x;
        }
        c.uRl = uRl; c.uT = uT; c.uLim = uLim;
      }
    }

    _gridBack(g) {   // metres behind the start line of grid slot g
      const T = this.track;
      if (this.timeTrial) return 0;
      if (this.opts.qualiBack > 0 && !T.open) return this.opts.qualiBack;   // qualifying: one car, its run-up to a flying lap
      const st = this._gStep || 7.5;   // (7.5 m; a field with semi-trailers: further apart)
      if (this._gTl) return this._tlSlot(g).b;   // (semi-trailers in the race: _tlSlot)
      if (this.opts.remote && (!T.open || T.startS >= 13 + Math.floor((this._gridN - 1) / 2) * 7.5)) return 9 + Math.floor((g - 1) / 2) * (st > 7.5 ? 2 * st : 7.5);   // online: two of them side by side on the front row (the same distance to the line), two more behind (an open road too short below the line for a big grid: as below)
      if (!T.open) return 9 + (g - 1) * st;
      // a race up an open road (Vršič): the circuits' grid, where the road below the start line leaves room for it
      if (!this.opts.noPlayer && T.startS >= 13 + (this._gridN - 1) * 7.5) return 9 + (g - 1) * 7.5;
      // open road: the grid has to fit between the bottom end of the road and the start line (two abreast, staggered; too long for it: rows abreast)
      const W = this._gridWide(); if (W) return 3 + Math.floor((g - 1) / W.K) * W.d;
      return Math.min(3 + (g - 1) * this._gridSp(), T.startS - 4);
    }
    // the open road's tighter grid: m between two slots (in turn left and right), the whole road below the line shared out; 3.6 m at most
    // (the title demo, a field of 13 or fewer: as ever), a bigger field up to the circuits' 7.5 m (its long cars then clear of each other in the bends)
    _gridSp() { const N = this._gridN; return clamp((this.track.startS - 9) / Math.max(1, N - 1), 2.4, this.opts.noPlayer || N <= 13 ? 3.6 : 7.5); }
    // a field too big for the two staggered columns below an open road's start line (Pikes Peak: ~40 m of road there, 22 cars would stand on
    // each other at its bottom end): rows of K abreast instead, as few as give the rows 6 m (7.5 m at most), as many as the road's width takes
    // (2.6 m apart at least); { K, cs: m across, d: m between the rows }, null: the usual grid (any field of 13 or fewer, every circuit)
    _gridWide() {
      if (this._gw !== undefined) return this._gw;
      const T = this.track, N = this._gridN, o = this.opts; this._gw = null;
      if (this._gTl) return T.open && !this.timeTrial ? (this._gw = this._tlSlots().W) : null;   // (semi-trailers: their own, _tlSlots)
      if (!T.open || this.timeTrial || o.noPlayer || o.remote || o.qualiBack > 0 || T.startS >= 13 + (N - 1) * 7.5) return null;
      if (3 + (N - 1) * this._gridSp() <= T.startS - 4) return null;   // (the two columns fit)
      const csOf = (K) => Math.min(3.4, 2 * (T.w - 1.6) / (K - 1));
      for (let K = 3; csOf(K) >= 2.6; K++) {
        const R = Math.ceil(N / K), d = R > 1 ? (T.startS - 7) / (R - 1) : 7.5;
        if (d >= 6 || csOf(K + 1) < 2.6) { this._gw = { K, cs: csOf(K), d: Math.min(7.5, d) }; break; }
      }
      return this._gw;
    }
    // a grid column's distance from the middle: on a road in its real width (def.barrier) the car wholly on the asphalt of its slot, 0.3 m in;
    // slot g side by side with another (online: two on a row, the same distance to the line) the two 2.6 m apart at least, as _gridWide's
    // columns (a narrow street: a little over its edge, on the paved run-off beside it)
    _gridRoad(i, c, g) { const T = this.track, l = Math.min(3.4, T.w - 1.6); if (!T.def.barrier) return l;
      const m = clamp(T.wAt(i) - 0.3 - ((c && c.m.wid) || 1.9) / 2, 0, l); return this._gridBack(g) === this._gridBack(g % 2 === 1 ? g + 1 : g - 1) ? Math.min(l, Math.max(1.3, m)) : m; }
    // a race with semi-trailers (the TITAN CISTERNA; _gTl: the field's longest tail behind a rig's middle and its trailer, its longest nose, its
    // widest): grid slot g { b: m behind the line, lat: m across }, all of them worked out at once (cached in _gTl). A circuit: the two staggered
    // columns _gStep apart from 9 m behind the line (online: two abreast, the rows 2 x _gStep apart); up an open road the first of these
    // layouts whose last rig, its trailer's tail too, stands 1 m clear of the road's bottom end: the staggered columns 9 m behind the line
    // (the title demo: 3 m), then 3 m behind it, then rows of K abreast 2 x _gStep apart (online: two abreast first), as many abreast as the
    // narrowest road below the line takes (the widest vehicle 0.9 m clear of the next, 0.3 m of asphalt outside it); none: the same as close
    // as the rigs go (1.2 m apart), the one that sticks out least below the road's end. Each slot as far across as the narrowest road along
    // its rig takes (the staggered columns: 3.4 m at most), then further back (with all the slots behind it) while a rig there, its trailer
    // along the road behind it (as tlPlace), would come within 0.6 m of the length or 0.2 m of the width of one ahead of it (in a bend the
    // inner column's road is shorter than the line's). X.W: the open road's layout { K abreast (1: the staggered columns), cs m across, d m
    // between the rows (the staggered slots), b0 m behind the line for the first }, as Race _gridWide
    _tlSlots() {
      const X = this._gTl; if (X.S) return X;
      const T = this.track, n = this._gridN, N = Math.max(4, n), st = this._gStep, o = this.opts, xw = Math.max(0, X.wid - 1.9) / 2, M0 = X.sm[0] || MODELS[0];
      const foot = (b, lat, M) => {   // (vehicle M at b, lat: its box and its trailer's, along the road behind it as tlPlace, [x, z, heading, half length, half width] each, with the margins)
        const s = T.startS - b, i = T.idx(s), h = T.hd[i], x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat, F = [[x, z, h, M.len / 2 + 0.6, (M.wid || 1.9) / 2 + 0.2]], D = M.trailer;
        if (!D) return F;
        const kx = x + D.kp[0] * Math.cos(h), kz = z + D.kp[0] * Math.sin(h), j = T.idx(s + D.kp[0] + D.ax.reduce((a, v) => a + v, 0) / D.ax.length), th = Math.atan2(kz - (T.pz[j] + T.nz[j] * lat), kx - (T.px[j] + T.nx[j] * lat)), cx = D.f - D.len / 2;
        F.push([kx + Math.cos(th) * cx, kz + Math.sin(th) * cx, th, D.len / 2 + 0.6, D.wid / 2 + 0.2]);
        const N2 = D.next; if (!N2) return F;   // (a road train's second tank on the dolly behind the first, along the road behind it as tl2Place)
        const k2x = kx + N2.kp[0] * Math.cos(th), k2z = kz + N2.kp[0] * Math.sin(th), j2 = T.idx(s + D.kp[0] + N2.kp[0] + N2.ax.reduce((a, v) => a + v, 0) / N2.ax.length), th2 = Math.atan2(k2z - (T.pz[j2] + T.nz[j2] * lat), k2x - (T.px[j2] + T.nx[j2] * lat)), cx2 = N2.f - N2.len / 2;
        F.push([k2x + Math.cos(th2) * cx2, k2z + Math.sin(th2) * cx2, th2, N2.len / 2 + 0.6, N2.wid / 2 + 0.2]); return F;
      };
      const hit = (A, B) => {   // (two boxes overlapping: separating axes)
        const dx = B[0] - A[0], dz = B[1] - A[1], r = (P, ux, uz) => P[3] * Math.abs(Math.cos(P[2]) * ux + Math.sin(P[2]) * uz) + P[4] * Math.abs(Math.cos(P[2]) * uz - Math.sin(P[2]) * ux);
        for (const P of [A, B]) for (const [ux, uz] of [[Math.cos(P[2]), Math.sin(P[2])], [-Math.sin(P[2]), Math.cos(P[2])]]) if (Math.abs(dx * ux + dz * uz) > r(A, ux, uz) + r(B, ux, uz)) return false;
        return true;
      };
      const hits = (F, G) => F.some(A => G.some(B => hit(A, B))), tailOf = (M) => M.trailer ? tlTail(M) : M.len / 2;
      const wOf = (b) => { let w = T.w; for (let s = T.startS - b - X.tail; s <= T.startS - b + X.nose; s += 2) w = Math.min(w, T.wAt(T.idx(s))); return w; };
      const side = (w) => Math.max(0, Math.min(3.4, w - 1.6 - xw));
      const lay = (W) => {   // (layout W's slots; low: m the worst one's tail stands below 1 m above an open road's bottom end)
        const S = []; let push = 0, low = 0;
        for (let g = 1; g <= N; g++) {
          const M = X.sm[g - 1] || M0, b0 = W.b0 + Math.floor((g - 1) / W.K) * W.d + push, lat = W.K > 1 && W.cs ? ((g - 1) % W.K - (W.K - 1) / 2) * W.cs : (g % 2 === 1 ? -1 : 1) * side(wOf(b0));
          let b = b0, F = foot(b, lat, M);
          for (let k = 0; k < 120 && S.some(P => hits(P.F, F)); k++) F = foot(b += 0.5, lat, M);
          push += b - b0; S.push({ b, lat, F }); if (T.open && g <= n) low = Math.max(low, b + tailOf(M) + 1 - T.startS);
        }
        return { W, S, low };
      };
      let L = null;
      if (!T.open) L = lay(o.remote ? { K: 2, cs: 0, d: 2 * st, b0: 9 } : { K: 1, cs: 0, d: st, b0: 9 });   // (cs 0: each slot across as its road takes)
      else {
        let wb = T.w; for (let s = 0; s < T.startS; s += 2) wb = Math.min(wb, T.wAt(T.idx(s)));
        const csOf = (K) => Math.min(K === 2 ? 6.8 : X.wid + 2, 2 * (wb - 1.6 - xw) / (K - 1)), Ks = [];
        for (let K = 2; csOf(K) >= X.wid + 0.9; K++) Ks.push(K);
        const one = (b0, d) => ({ K: 1, cs: 0, d, b0 }), rows = (K, b0, d) => ({ K, cs: csOf(K), d, b0 });
        const C = o.remote ? Ks.map(K => rows(K, 9, 2 * st)).concat(Ks.map(K => rows(K, 3, 2 * st)), [one(3, st)]) : (o.noPlayer ? [] : [one(9, st)]).concat([one(3, st)], Ks.map(K => rows(K, 3, 2 * st)));
        C.push(one(3, 1.5), ...Ks.map(K => rows(K, 3, 4)));   // (none fits: each as close behind the one before as its vehicle and theirs let it)
        for (const W of C) { const R = lay(W); if (!L || R.low < L.low) L = R; if (!R.low) break; }
      }
      X.S = L.S; X.W = T.open ? L.W : null;
      return X;
    }
    _tlSlot(g) { const S = this._tlSlots().S; return S[Math.min(g, S.length) - 1]; }
    // a vehicle wider than 2.6 m (the monster truck) where the grid's columns or the racing line (the flying start's column) would put its side
    // at the asphalt's edge: that much further in, 0.3 m of asphalt outside it (a narrower car where it always stood)
    _inside(c, i, lat) { const hw = (c.m.wid || 1.9) / 2, lim = Math.max(0, this.track.wAt(i) - hw - 0.3); return hw > 1.3 && Math.abs(lat) > lim ? Math.sign(lat) * lim : lat; }
    _gridLat(g, W, i, c) { if (this._gTl) return this._tlSlot(g).lat; return W && W.K > 1 ? ((g - 1) % W.K - (W.K - 1) / 2) * W.cs : (g % 2 === 1 ? -1 : 1) * this._gridRoad(i, c, g); }   // grid slot g's offset across the road (W: _gridWide's rows; i, c: the slot's place along the road and its car, _gridRoad: a road in its real width)
    _placeOnGrid(c, g) {
      const T = this.track;
      const back = this._gridBack(g);
      const s = T.startS - back;
      const i = this.timeTrial ? T.startIdx : T.idx(s);
      const W = this.timeTrial ? null : this._gridWide(), lat = this._inside(c, i, this.timeTrial ? 0 : this.opts.qualiBack > 0 && !T.open ? T.rl[i] : this._gridLat(g, W, i, c));   // (qualifying: on the racing line; a narrow road: the two columns closer together; rows abreast: _gridWide; a wide vehicle: _inside)
      const x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat;
      c.place(x, z, T.hd[i]); if (T.hasElev) { c.y = c.py = T.hy[i]; if (T.open) c.roadY = c.y; }   // (open road: the camera starts at the right height)
      c.dist = -back; c.lap = 0;
      c.cp = 0; c.splits = [];
      c.q = T.query(x, z, i, {});
      c.sPrev = c.q.s;
      c.locked = true;
      if (c.tl) tlPlace(c, T);   // (its semi-trailer along the road behind it)
    }

    // the flying start (opts.flying, s: the countdown): the race already under way. The cars in one line on the racing line in the order of
    // the grid, as behind the safety car but further apart, the player's car at the back of it (as the game's grid on an open road has it
    // anyway: the road below the line is short), opts.flying s of its pace below the start line (a short road below it: as far down as there
    // is road, the countdown's pace slower: aiControl), each car ahead FLY_GAP s of the next one's pace ahead of it (FLY_SPAN s at most from
    // the last to the first: a big field closer together), but the car right ahead of the player just FLY_NEAR s ahead of it, its tail right
    // in front of the player (c.flyP); every car at its pace there (its speed profile, no faster than its power takes it; the player and the
    // car right ahead of it at FLY_PL of theirs), in the gear for it. Until the player's car is over the line (this.flyOn; the game hands it
    // over then) no one passes, each keeps at least FLY_KEEP of its gap to the car ahead in the line (aiControl: c.flyA, c.flyTg) and the car
    // right ahead of the player no more than its own gap to the player (c.flyG0: it waits for it, it does not get away); then the race is on.
    _flyColumn() {
      const T = this.track, Pl = this.player, cs = this.cars.filter(c => c !== Pl).sort((a, b) => a.grid - b.grid).concat([Pl]), n = cs.length, kp = n - 1;
      const tg = Math.min(FLY_GAP, FLY_SPAN / Math.max(1, n - 1)), xP = tlX(Pl), s0 = T.open ? 4 + (xP && xP + T.ds) : T.startS - 400, DS = 2, len = Math.min(T.open ? T.len - s0 - 1 : T.len * 0.8, T.startS - s0 + kp * tg * 90 + 200);   // (a circuit: the loop below the line, the column at most 4/5 of a lap; a rig's trailer, xP: its tail clear of the road's bottom end, a car standing on the road's point below its s)
      const paces = new Map(), paceOf = (c) => {   // a car's pace up the column's stretch of road (every DS m from s0): its speed profile, but no faster than its
        const M = c.m, prof = c.vprof || this.vprof, key = M.id + '|' + (c.vprof ? c.id : '');   // power takes it against the air, rolling and the slope (as Car.step)
        let P = paces.get(key); if (P) return P;
        P = new Float32Array(Math.floor(len / DS) + 1);
        const kD = SW_DRAG * (M.cDrag / 0.42), pw = M.kw * 1000 * PWR_MULT * 0.85 / M.mass, vG = M.redline / (9.5493 * M.gears[M.gears.length - 1] * M.final) * M.rw;
        let v = Math.min(prof[T.idx(s0)], Math.cbrt(pw / kD) * 0.6);
        for (let j = 0; j < P.length; j++) {
          const s = s0 + j * DS, i = T.idx(s), sl = T.hasElev ? (T.hy[T.idx(s + DS)] - T.hy[i]) / DS : 0;
          v = Math.min(v, prof[i], vG); P[j] = v;
          const a = Math.min(6, pw / Math.max(8, v) - kD * v * v - 0.015 * G - G * sl);
          v = Math.sqrt(Math.max(1, v * v + 2 * a * DS));
        }
        paces.set(key, P); return P;
      };
      const at = (P, s) => P[clamp(Math.round((s - s0) / DS), 0, P.length - 1)];
      // the player's car: opts.flying s of its pace below the line (or the bottom end of the road)
      const PP = paceOf(Pl); let sP = T.startS, tP = 0;
      while (sP - DS >= s0 && tP < this.opts.flying) { sP -= DS; tP += DS / (FLY_PL * at(PP, sP)); }
      const pos = new Array(n); pos[kp] = sP;
      const vP = Math.min(FLY_PL * at(PP, sP), tP < this.opts.flying ? (T.startS - sP) / this.opts.flying : Infinity);   // (the player's speed; a short road below the line: the countdown's pace)
      const xy = (s) => { const i = T.idx(s); return [T.px[i] + T.nx[i] * T.rl[i], T.pz[i] + T.nz[i] * T.rl[i]]; };
      const apart = (a, b) => { const p = xy(a), q = xy(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };   // (round a hairpin a few metres of road can be the width of a car)
      for (let k = kp - 1; k >= 0; k--) { const near = k === kp - 1, x = tlX(cs[k]), m = near ? Math.max(10, (cs[k].m.len + Pl.m.len) / 2 + 8) : 12; let s = Math.min(s0 + len, pos[k + 1] + x + Math.max(m, (near ? FLY_NEAR * FLY_PL : tg) * at(paceOf(cs[k + 1]), pos[k + 1]))); while (s < s0 + len && apart(s, pos[k + 1]) < m + x) s += DS; pos[k] = s; }   // (x: a semi-trailer's tail past its tractor's, tlX: the gaps from it)   // (ahead: the next car covers the gap in tg s; the one right ahead of the player in FLY_NEAR s at the player's pace)
      for (let k = 0; k < n; k++) {
        const c = cs[k], M = c.m, s = pos[k];
        const i = T.idx(s), lat = this._inside(c, i, T.rl[i]), x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat;
        c.place(x, z, T.hd[i]); if (T.hasElev) { c.y = c.py = T.hy[i]; if (T.open) c.roadY = c.y; }
        c.q = T.query(x, z, i, {}); c.sPrev = c.q.s; c.dist = s - T.startS;
        if (!T.open && c.dist >= 0) { const PC = paceOf(c); let t = 0; for (let x = T.startS; x < s; x += DS) t += DS / Math.max(5, at(PC, x)); c.lap = 1; c.lapStart = -t;
          if (this.secBest && T.sectors) {   // (TV sectors: the lines already behind it passed, the next sector timed from when it would have crossed the last of them at its pace, as the lap; before, it waited for the first line all race, J1 in docs/pregled-jedra.md)
            c.secN = 0; c.secS = c.lapStart; c.secT = [NaN, NaN, NaN]; c.secPB = [Infinity, Infinity, Infinity];
            for (let j = 1; j < 3 && T.sectors[j] <= c.dist; j++) { let tj = 0; for (let x = T.startS; x < T.startS + T.sectors[j]; x += DS) tj += DS / Math.max(5, at(PC, x)); c.secN = j; c.secS = c.lapStart + tj; }
          } }   // (a circuit: a car already past the line is on its first lap, timed from when it would have crossed the line at its pace: a whole lap, its first third too)
        while (c.cp < T.cpS.length && c.dist >= T.cpDist[c.cp]) { c.splits.push(0); c.cp++; }   // (a long column: a split point already behind its first cars)
        let v = at(paceOf(c), s); if (c === Pl) v = vP;
        else if (k === kp - 1) { v = Math.min(FLY_PL * v, vP + 1); c.flyP = true; c.flyG0 = pos[k] - pos[kp]; }   // (the car right ahead of the player: as fast as it, the gap to keep)
        c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; c.w = v * T.k[i];   // (already turning in a corner)
        let g = 1; while (g < M.gears.length && v / M.rw * M.gears[g - 1] * M.final * 9.5493 > M.redline * 0.8) g++; c.gear = g;
        c.flyA = k > 0 ? cs[k - 1] : null; c.flyTg = k > 0 ? (pos[k - 1] - pos[k] - tlX(cs[k - 1])) / Math.max(5, v) : tg;
        if (c.tl) tlPlace(c, T);   // (its semi-trailer along the road behind it, at its speed)
      }
      this.flyOn = true;
    }

    spawnDebris(c, name, R) {   // (R: the random numbers for its throw, default the race's (rand); a patrol car's: the police's own, see step)
      const rnd = R || rand;
      const P = partsOf(c.m)[name], T = P.tl && c.tl;
      // (a part on the semi-trailer, its entry's tl: from the trailer's middle, along its heading, at its speed)
      let bx = c.x, bz = c.z, bh = c.h, by = c.y || 0, bvx = c.vx, bvz = c.vz, hl = c.m.len * 0.5, hw = c.m.wid * 0.5;
      if (T) { const D = T.D, xm = D.f - D.len / 2 - T.cx; bh = T.h; bx = T.x + Math.cos(bh) * xm; bz = T.z + Math.sin(bh) * xm; by = T.yA != null ? T.yA : T.y || 0; bvx = T.vx || 0; bvz = T.vz || 0; hl = D.len * 0.5; hw = D.wid * 0.5; }
      const ch = Math.cos(bh), sh = Math.sin(bh), ox = P.lx * hl, oz = P.lz * hw, x = bx + ox * ch - oz * sh, z = bz + ox * sh + oz * ch;
      const ol = Math.hypot(ox, oz) || 1, ux = (ox * ch - oz * sh) / ol, uz = (ox * sh + oz * ch) / ol, out = 2 + rnd() * 3;
      const d = { id: ++this.debrisId, car: c.id, part: name, x, z, y: by + P.y, vx: bvx * 0.7 + ux * out, vz: bvz * 0.7 + uz * out, vy: 2.5 + rnd() * 2.5,
        yaw: bh, rx: 0, rz: 0, wx: (rnd() - 0.5) * 16, wy: (rnd() - 0.5) * 12, wz: (rnd() - 0.5) * 16, r: P.r, m: P.m, h: P.h, rest: false, ground: false,
        q: this.track.cross.length && c.q.i >= 0 ? { i: c.q.i } : null, dead: false, wh: P.wh != null || P.spare ? (P.lz < 0 ? -1 : 1) : 0, roll: 0, by: [c], byT: [DEB.own] };   // (a figure of eight: the part starts on its car's level, not on the nearest leg)
      this.debris.push(d);
      if (this.debris.length > 40) { const old = this.debris.shift(); old.dead = true; if (!old.rest && Math.abs(Math.cos(old.rx) * Math.cos(old.rz)) < 0.94) old.ground = false; }   // keep the road readable (one pushed off while it still tumbles or rolls is not left drawn: it would stand frozen on its edge)
    }
    start() {
      this.state = 'racing'; this.time = 0; for (const c of this.cars) { c.locked = false; c.lapStart = 0; }
      // a flying start (opts.flying: a race up an open road or the Nordschleife's Circuit race, the seconds the column holds): the race already under way, see _flyColumn
      if (this.opts.flying > 0 && !this.timeTrial && this.player) this._flyColumn();
      if (this.fuelRate) for (const c of this.cars) c.fuelD = c.dist;   // (fuel: the metres on the tank counted from where the car sets off, behind the line on the grid)
      if (this.lch) for (const c of this.cars) if (c.lch && !c.isPlayer) { c.relT = c.lch.re; c.locked = true; }   // the AI: on the grid until its reaction (as the demo's staggered start)
      // open-road demo: the grid is packed tight between the bottom end and the start line, so the cars set off one by one, 0.5 s apart
      if (this.track.open && this.opts.noPlayer) for (const c of this.cars) { c.relT = (c.grid - 1) * 0.5; if (c.relT > 0) c.locked = true; }
    }

    // the start's reaction (LAUNCH): the moment each car first presses the throttle after the lights go out (the player: as measured here,
    // its foot on the gas through the lights counts as LAUNCH.held, until it is let go: then the next press counts; the AI: its drawn
    // reaction, as its car is let go), then its wheelspin while it gets away (c.lch.k: its driven wheels' grip share, Car.step).
    // this.lch.n: the presses counted so far (c.lch.n: the number of the car's own, a new one when a held start is pressed again)
    _launch(dt) {
      const go = this.state === 'racing';
      for (const c of this.cars) {
        const L = c.lch; if (!L || L.done) continue;
        if (L.held && L.t >= 0 && !(c.inThr > LAUNCH.thr) && this.time < LAUNCH.held) { L.held = false; L.t = -1; L.k = 1; L.re = -1; }   // held through the lights, then let go (before a press would count as late as that): the next press counts
        if (L.t < 0) {
          if (!go) { L.held = !!c.isPlayer && c.inThr > LAUNCH.thr; continue; }   // on the grid: the player's foot on the gas, or not, as the lights go out
          if (!(c.inThr > LAUNCH.thr) || c.locked) { L.held = false; continue; }   // (not on the gas yet)
          if (c.isPlayer) L.re = L.held ? LAUNCH.held : this.time;
          L.sev = launchSev(L.re); L.t = 0; L.n = ++this.lch.n;
        }
        L.t += dt; L.k = launchK(L); if (L.k >= 1) L.done = true;
      }
    }
    // a perfect exit out of the pits (PIT_LAUNCH; game.js: the player's press within PIT_LAUNCH.re s of the hand-back): its clean launch from
    // the next step on (c.plx, Car.step), PIT_LAUNCH.win s
    pitLaunch(c) { c.plx = { t: 0, k: 1 }; }

    // trackside props from the scenery builder: [{ kind, x, z, yaw, col }]; stacks get their tyres / bales ready (hidden) for when they burst.
    // floor(q): the verge's height relative to the road there (from the world builder; worlds whose verge drops away from the road edge).
    // it.y: the height it stands at as the builder drew it (a braking board: the foot of its plates' frame; it lands on the floor once knocked)
    setProps(list, floor) {
      const T = this.track, props = [], slots = {}, cap = {};
      this.propFloor = floor || null;
      for (const it of list) {
        const K = PROPK[it.kind]; if (!K) continue;
        const q = T.query(it.x, it.z, it.i >= 0 && it.i < T.N ? it.i : -1, {}), gy0 = q.k >= 0 && q.fb > 0 ? q.y : (T.hasElev ? T.elevAt(T.def.barrier ? T.hs(q) : q.s).y : 0) + (floor ? floor(q, true) : 0), gy = T.def.ringH ? T.ringY(it.x, it.z, gy0) : gy0;   // (it.i: the builder's sample index, a hint that saves a full scan; the floor row of the nearest sample, as the builder's placement test saw it; in a side road its own height)
        const b = mkProp(it.kind, it.x, (it.y != null ? it.y : gy) + K.h0, it.z, it.yaw); b.col = it.col || 0; b.qi = q.i;
        if (K.home) b.home = [b.x, b.y, b.z, b.qy, b.qw];   // (drawn by the world's own mesh where it stands: Render moves that part of it from this pose)
        b.slot = slots[it.kind] = (slots[it.kind] || 0); slots[it.kind]++; cap[it.kind] = (cap[it.kind] || 0) + 1; props.push(b);
        if (K.breaks) b.parts = K.parts.map((_, k) => { const pk = Array.isArray(K.breaks) ? K.breaks[k] : K.breaks, pb = mkProp(pk, it.x, gy, it.z, 0); pb.hidden = true; pb.dead = true; pb.col = b.col; cap[pk] = (cap[pk] || 0) + 1; props.push(pb); return pb; });   // (breaks: one kind for all its parts, or one per part)
      }
      for (const k in cap) if (!slots[k]) slots[k] = 0;
      this.props = props; this.propSlots = slots; this.propCap = cap;
      const nb = Math.max(1, Math.ceil(T.N / 6)); this.propBk = []; for (let k = 0; k < nb; k++) this.propBk.push([]);
      for (const b of props) if (!b.dead) this._bkPut(b);
    }
    _bkPut(b) { const k = Math.max(0, Math.floor(b.qi / 6)) % this.propBk.length; b.bk = k; this.propBk[k].push(b); }
    _bkDel(b) { const L = this.propBk[b.bk]; if (L) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } b.bk = -1; }
    _bkMove(b) { const k = Math.max(0, Math.floor(b.qi / 6)) % this.propBk.length; if (k !== b.bk) { this._bkDel(b); b.bk = k; this.propBk[k].push(b); } }
    breakProp(b, nx, nz, vn, svx, svz, by) {   // a stack bursts: its tyres / bales fly off (the bottom ones hardest, the top one pops up); by: the car that burst it
      if (b.dead) return;
      b.dead = true; b.hidden = true; b.sleep = true; b.dirty = true; this._bkDel(b); this.propFx(b, vn);
      const K = b.K, tx = -nz, tz = nx; if (!b.parts) return;
      b.parts.forEach((p, k) => {
        const o = qRot(b, K.parts[k][0], K.parts[k][1], K.parts[k][2], _r3), f = K.pf[k];
        p.x = b.x + o[0]; p.y = b.y + o[1]; p.z = b.z + o[2]; p.qx = b.qx; p.qy = b.qy; p.qz = b.qz; p.qw = b.qw;
        const side = K.spread ? (k % 2 ? 1 : -1) * K.spread * (0.75 + 0.5 * rand()) : (rand() - 0.5) * 2.4, vv = K.vK ? Math.min(K.vMax, vn * K.vK) : b.kind === 'bstack' || b.kind === 'rbstack' ? Math.min(11, vn * 0.62) : Math.min(14, vn * 0.78);   // (K.vK, vMax: a heavy one's pieces burst off slower; K.spread: they go to either side by turns, out of the car's way)
        const cy = K.carry != null ? K.carry : 0.2; _bks[k] = side; p.vx = svx * cy + nx * vv * f[0] + tx * side; p.vz = svz * cy + nz * vv * f[0] + tz * side; p.vy = f[1] + vv * 0.05 * (k + 1);   // (K.carry: the share of the car's speed its parts take: heavy ones shoved along, not run into again)
        p.wx = (rand() - 0.5) * 9; p.wy = (rand() - 0.5) * 7; p.wz = (rand() - 0.5) * 9;
        p.dead = false; p.hidden = false; p.sleep = false; p.dirty = true; p.t = 0; p.age = 0; p.qi = b.qi; p.by = K.grace ? by || null : null;
        if (p.slot < 0) { p.slot = this.propSlots[p.kind]; this.propSlots[p.kind]++; }
        this._bkPut(p);
      });
    }
    propFx(b, v) { if (v < 3) return; const E = this.propEvents || (this.propEvents = []); if (E.length < 24) E.push({ x: b.x, y: b.y, z: b.z, kind: b.kind, v, i: b.qi }); }   // for the renderer: dust / straw puffs (i: the prop's sample, where the puff lands)
    stepProps(dt) {
      if (!this.props) return;
      const T = this.track, bk = this.propBk, nb = bk.length;
      const RB = this._ringBk || (this._ringBk = T.def.barrier ? T.rings.filter(R => R.zr > 0).map(R => { const ks = new Set(); for (let i = 0; i < T.N; i++) if (Math.hypot(T.px[i] - R.x, T.pz[i] - R.z) < R.zr + 14) ks.add(Math.floor(i / 6) % nb); return { R, ks: [...ks] }; }) : []);   // (def.barrier: the buckets of each ring's samples)
      const hitBk = (c, k) => { const L = bk[k]; for (let n = L.length - 1; n >= 0; n--) { const b = L[n]; if (b && !b.dead) propCarHit(this, c, b); } };
      const hit = (c) => { if (!(c.q.i >= 0)) return; const k0 = Math.floor(c.q.i / 6);
        for (let o = -1; o <= 1; o++) hitBk(c, (k0 + o + nb) % nb);
        for (const G of RB) { const dx = c.x - G.R.x, dz = c.z - G.R.z; if (dx * dx + dz * dz > (G.R.zr + 8) ** 2) continue;   // (round a ring: the route passes its walls twice, its two legs' samples far apart: the props of all its samples)
          for (const k of G.ks) { const o = k - (k0 % nb); if (o >= -1 && o <= 1) continue; hitBk(c, k); } } };
      for (const c of this.cars) hit(c);
      if (this.pol) for (const c of this.pol.cars) if (c.pol.mode !== 'gone') hit(c);   // (the patrol cars too: the cones across a side road they come out of)
      for (const b of this.props) if (!b.sleep && !b.dead) propStep(this, b, T, dt);
    }

    step(dt) { const R0 = RAND; RAND = this.rnd; try { this._step(dt); } finally { RAND = R0; } }   // (its random events from its own numbers: rand)
    _step(dt) {
      const T = this.track, cars = this.cars;
      if (this.wst && this.wst.on) this._weather(dt);
      T.inRain = (this.wst && this.wst.on ? this.wst.water : this.rain) > 0;   // (the puddles; the track is shared with the title screen's race: the weather of the race being stepped)
      if (T.sf) T.snowK = this.cold.mk;   // (a mixed stage: the snow on its gravel, per wheel, in this race)
      if (this.state === 'racing' || this.state === 'done') this.time += dt;
      if (this.flyOn && (!this.player || this.player.dist >= 0 || this.time > this.opts.flying + 4)) this.flyOn = false;   // (the flying start: the player's car over the line, the race on)
      for (const c of cars) if (!(c.q.i >= 0)) c.q = T.query(c.x, c.z, -1, c.q);   // a car placed without a track lookup finds itself first
      if (this._bp) this._bp.bd = null;   // (the cars sorted by dist afresh: the game may have moved one between the steps)
      const LD = this._lodPlan(dt), ST = LD ? LD.st : null, SD = LD ? LD.dt : null;   // (a very big field: who is worked out this step, and over what time, LOD)
      // rubber band vs player
      const P = this.player;
      for (let ci = 0; ci < cars.length; ci++) {
        const c = cars[ci];
        if (c.isPlayer || c.net || (ST && !ST[ci])) continue;   // (a far car between its steps)
        const cdt = SD ? SD[ci] : dt;
        if (c.relT > 0 && this.state === 'racing') { c.relT -= cdt; if (c.relT <= 0) c.locked = false; }   // (open-road demo: staggered start)
        if (P && !c.finished) {
          const gap = c.dist - P.dist; // + ahead of player
          const D = this.diff || DIFF[1], target = gap > D[3] ? 1 - clamp((gap - D[3]) / 500, 0, D[2]) : gap < -D[5] ? 1 + clamp((-gap - D[5]) / 400, 0, D[4]) : 1;
          c.rubber += (target - c.rubber) * cdt * 0.5;
        }
        if (!c.locked) {
          if (!dnf(c)) (c.ctl || aiControl)(c, this, cdt);   // (c.ctl: a car driven by a mode of its own, the drag race's rival up to its finish, js/zabava/drag.js)
          if (c.finished) { c.inThr *= 0.5; }
        } else { c.inThr = 0; c.inBrk = c.parkQ ? 1 : 0; c.inSteer = 0; }
      }
      if (this.lch) this._launch(dt);
      for (let ci = 0; ci < cars.length; ci++) { const c = cars[ci]; if (c.wreck && !c.net && !(ST && !ST[ci])) this._wreckStep(c, SD ? SD[ci] : dt); }   // kit vehicles: a wreck sheds its parts, a destroyed one retires (see _wreckStep)
      if (this.slip) this._tow(dt);
      for (let ci = 0; ci < cars.length; ci++) {
        const c = cars[ci];
        if (c.net || (ST && !ST[ci])) continue;   // (the friend's car: placed from the network, see game.js; a far car between its steps)
        const cdt = SD ? SD[ci] : dt;
        if (c.fuel != null && this.fuelRate) {   // the fuel burnt (a share of the tank a second), the car lighter; empty: the last drops (a crawl, 40 km/h at most)
          if (this.state === 'racing' && !c.finished && !c.inPit && !(c.fl && c.fl.rh)) c.fuel = Math.max(0, c.fuel - this.fuelRate * (0.3 + 0.9 * clamp(c.inThr, 0, 1)) / 0.975 * cdt);
          c.fuelKg = c.tankKg * c.fuel; if (c.fuel <= 0) c.inThr = c.speed > 11 ? 0 : Math.min(c.inThr, 0.4);
          const used = c.dist - c.fuelD; if (used > T.len) c.fuelPm = ((c.fuelF != null ? c.fuelF : 1) - c.fuel) / used;   // (its own burn once it has done a lap on the tank: the first metres, away from the grid flat out or out of the pit lane, take more a metre than a lap; fuelF: what a stop filled it up to, when not to the brim: the player's choice)
        }
        if (c.pitState === 'repair') { c.inThr = 0; c.inBrk = 0; c.inSteer = 0; c.inHand = 0; }   // on the jacks: the mechanics are working (held in place below; no brake, so the gearbox stays in first)
        // steering smoothing
        const target = c.inSteer;
        const rate = c.isPlayer ? (c.digitalSteer ? (Math.abs(target) < Math.abs(c.steer) || target * c.steer < 0 ? 10 : 6) : 16) : 10;
        c.steer += clamp(target - c.steer, -rate * cdt, rate * cdt);
        if (c.fall) { this._fall(c, cdt); continue; }   // (over the edge of a drop: falling)
        c.step(cdt, T);
        if (c.plx) { const X = c.plx; X.t += cdt; X.k = pitLaunchK(X.t); if (!X.k) c.plx = null; }   // (a perfect exit out of the pits: its clean launch, PIT_LAUNCH)
      }
      const SC = this.fl && this.fl.sc && this.fl.sc.car;   // (the safety car, when it is out: driven here, not one of the race's cars)
      if (SC) { aiControl(SC, this, dt); SC.steer += clamp(SC.inSteer - SC.steer, -10 * dt, 10 * dt); SC.step(dt, T); }
      if (this.pol) this.pol.pre(dt);   // the run from the police: the patrol cars drive
      if (this.tf) this.tf.step(dt);   // the open road: the traffic and the people move, the race cars run into them
      // collisions (a figure of eight: a car on the bridge and one under it do not touch)
      const lv = T.cross.length > 0;
      const pk = T.open && !this.timeTrial;   // (a race up an open road: the cars past the finish pull up in their slots and do not push each other about)
      const pair = (i, j) => { if ((!lv || Math.abs((cars[i].y || 0) - (cars[j].y || 0)) < 3) && !(pk && cars[i].finished && cars[j].finished) && !cars[i].fall && !cars[j].fall && !cars[i].pitG && !cars[j].pitG) carCollide(cars[i], cars[j]); };   // (a car on the pit road: a ghost to every other, Race.pitStep)
      if (cars.length <= BIG_FIELD) { for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) pair(i, j); }
      else for (const p of this._pairs(ST)) { const i = p >> 10, j = p & 1023; KTCH = 0; if (ST && !(ST[i] && ST[j])) this._lodPair(i, j, pair, dt); else pair(i, j); if (KTCH && LD) { LD.tc[i] = LOD.tc; LD.tc[j] = LOD.tc; } }   // (a big field: only the pairs close enough to touch, in the same order; LOD: not two cars both between their steps; two that touch: the full rate for LOD.tc steps, _lodPlan)
      if (SC) { for (const c of cars) if (!c.net && !c.pitG && (!lv || Math.abs((c.y || 0) - (SC.y || 0)) < 3)) carCollide(SC, c); wallCollide(SC, T, false, null, dt); }
      if (this.pol) this.pol.collide();
      if (T.def.pit && !T.free) for (const c of cars) {   // (free driving, the new map: no pit road, the track's own lies under it) which side of the pit wall the car is on, on the pit road or not (before the walls push it; AI: on the way in for tyres)
        if (c.net) {   // (a friend's car online: a ghost as its own phone says (netPG, sent with its state), so both phones skip the same contacts; an older
          // build sends none: by where it is, from the pit wall's line in and on through the way out)
          let g; if (c.netPG != null) g = !!c.netPG; else { const q = c.q, pz = q && q.i >= 0 ? T.pitAt(q.s) : null; g = !!pz && q.d * pz.sd > (pz.gap && c.pitG ? (T.wa ? T.wa[q.i] : T.w) : pz.wall); }
          if (g !== !!c.pitG) c.pitG = g;
        }
        else if (c.isPlayer || c.pitWant || c.inPit || c.pitG) { const was = !!c.inPit; this.pitStep(c, dt, true); if (!!c.inPit !== was) this._pitLane(c); }   // (107: the time in the pit lane)
      }
      for (let ci = 0; ci < cars.length; ci++) { const c = cars[ci]; if (!c.net && !c.fall && !(ST && !ST[ci])) wallCollide(c, T, true, this, dt); }
      if (T.unf) for (let ci = 0; ci < cars.length; ci++) { const c = cars[ci]; if (!c.net && !c.fall && !(ST && !ST[ci])) this._offRoad(c, SD ? SD[ci] : dt); }   // (def.unfenced: over the edge, or too far off the road: back on it)
      this._tlStep(dt, lv);   // (the semi-trailers: their knocks and walls, on the kingpin again)
      if (T.def.pit && !T.free) for (const c of cars) if (c.isPlayer || c.pitWant || c.inPit) this.pitStep(c, dt, false);  // speed limiter, stopping at the box, repair
      for (const c of cars) if (c.detach.length) { for (const name of c.detach) this.spawnDebris(c, name); c.detach.length = 0; }
      if (this.pol) for (const c of this.pol.cars) if (c.detach.length) { for (const name of c.detach) this.spawnDebris(c, name, this.pol.RD); c.detach.length = 0; }   // (the run from the police: a battered patrol car's panels on the road too, thrown with the police's own random numbers: the race's draws stay as they were)
      for (const c of cars) if (!c.net && !Number.isFinite(c.x + c.z + c.vx + c.vz + c.h + c.w + (c.y || 0))) { c.x = c.z = c.vx = c.vz = c.w = c.h = 0; c.y = 0; c.vy = 0; c.air = 0; c.q.s = c.goodS || 0; c.q.i = -1; this.rescue(c); }
      if (this.debris.length) { for (const d of this.debris) stepDebris(d, T, dt);
        if (TX.deb === 0) { for (let i = this.debris.length - 1; i >= 0; i--) if (this.debris[i].rest) { this.debris[i].dead = true; this.debris.splice(i, 1); } }   // (Odpadli deli: Izklop: no car touches a piece, one lying still is off the road)
        else for (let ci = 0; ci < cars.length; ci++) { const c = cars[ci]; if (c.net || (ST && !ST[ci])) continue; const cr = c.circles[c.circles.length - 1] + c.rad, cy = c.y || 0;   // (the reach test of debrisHit first, here: most pieces are far from most cars)
        for (const d of this.debris) { if (lv && !(Math.abs(d.y - cy) < 4)) continue; const dx = d.x - c.x, dz = d.z - c.z, R = cr + d.r * 0.7 + 0.1;
          if (dx * dx + dz * dz > R * R || d.y - cy > 1.3) { if (d.on && d.on.length) debrisGone(c, d); } else debrisHit(c, d); } } }
      if (XR.glass || this.glass) this._glassStep(cars);
      // progress
      for (let ci = 0; ci < cars.length; ci++) {
        const c = cars[ci];
        if (ST && !ST[ci]) continue;   // (a far car between its steps: where it was, its timers on at its next step)
        if (c.fall && c.fall.b) continue;   // (a body falling down the slope, fallBody: its place on the road, its distance and its timers stay where it went over)
        const q = T.query(c.x, c.z, c.q.i, c.q);
        if (c.net) { c.sPrev = q.s; continue; }   // (distance, laps and the finish of the friend's car come from its phone)
        const cdt = SD ? SD[ci] : dt, m = SD ? Math.round(cdt / dt) : 1, cl = cdt > 0.0125 ? 3 * Math.round(cdt * 120) : 3;   // (m: the steps this one covers, LOD; cl: at most 3 m a 1/120 s, also in a longer step)
        let ds = q.s - c.sPrev;
        if (!T.open) { if (ds > T.len * 0.5) ds -= T.len; else if (ds < -T.len * 0.5) ds += T.len; }
        ds = clamp(ds, -cl, cl);
        c.sPrev = q.s; if (Number.isFinite(q.s)) c.goodS = q.s;
        c.dist += ds;
        if (T.open) this._progressOpen(c, q, ds, cdt);
        const lapsDone = Math.floor(c.dist / T.len);
        if (this.state !== 'grid' && !T.open && !dnf(c)) {   // (a retired car rolling over the line: no lap, never a finish)
          while (c.lap <= lapsDone && c.lap <= this.laps) {
            const tl = m > 1 ? this._tCross(c, c.lap * T.len, ds, m, dt) : this.time;   // (LOD: when it crossed the line inside its longer step)
            if (c.lap >= 1) { c.lapTimes.push(tl - c.lapStart); }
            c.lapStart = tl;
            c.lap++;
            if (c.lap > this.laps && !c.finished) {
              c.finished = true; c.finishTime = tl;
              if (m > 1) { const F = this.finishOrder; let j = F.length; while (j > 0 && F[j - 1].finishTime > tl) j--; F.splice(j, 0, c); for (let k = j; k < F.length; k++) F[k].finishPos = k + 1; }   // (LOD: in at its place by the time it crossed)
              else { this.finishOrder.push(c); c.finishPos = this.finishOrder.length; }
            }
          }
        }
        if (this.drsLast) this._drs(c, ds, cdt);
        if (this.secBest) this._sectors(c, ds, cdt);   // (TV sectors: the Styria circuit's)
        else if (!T.open && this.state !== 'grid') this._thirds(c, ds, m, dt);   // (elsewhere: the thirds of the lap)
        if (c.kt && ds > 0 && this.state === 'racing') ktWear(c, this, ds);   // (the Kolibri's tyres, each its own: KT)
        if (c.ty && ds > 0 && this.state === 'racing' && !c.kt) {   // tyre wear: 0.8 % a km, up to 4 % more a km in a full slide; rain tyres on a drying road 2.5 times as fast (a strategy race: x wst.wk)
          const W = this.wst, sl = Math.min(1, Math.abs(c.beta || 0) / 0.35);
          const K = tyreK(c.ty);
          const w0 = c.ty.wear; c.ty.wear = Math.min(TYRE_WMAX, c.ty.wear + ds * (0.000008 + 0.00004 * sl) * (c.ty.k === 'wet' && W.line < 0.25 ? 2.5 : 1) * (K ? K.wr : 1) * W.wk);
          if (c.ty.wear > w0) tyreW4(c, c.ty.wear - w0);   // (each tyre's share of it: TW4)
          // (worn past the set's burst point: a tyre bursts, the most worn of the four; not on the pit road, not past the line. ty.ev: the HUD's)
          if (c.ty.bw < 0 && c.ty.wear >= c.ty.bp && !c.pitG && !c.inPit && !c.finished) { c.ty.bw = tyreMost(c.ty); c.flat = (c.flat || 0) | (1 << c.ty.bw); c.ty.ev = 'burst'; }
          // a breakable vehicle with a wheel knocked off: in for a new one first (a track with pits; not in the last 40 % of a lap; the stop
          // gives it the tyres for the water too), by the rules of the tyre stops below
          if (c.wreck && c.wreck.wl && !c.wreck.dnf) {
            if (T.def.pit && !c.isPlayer && !c.net && !c.finished && !c.pitWant && !c.inPit && !T.pitAt(q.s) && this.laps * T.len - c.dist > T.len * 0.4) {
              if (this._pitRoom(c)) c.pitWant = true;
            }
          }
          // an AI car on the wrong tyres goes in for the right ones (a track with pits; not in the last 40 % of a lap)
          // (not in the pit zone: from before its way in; each driver with a threshold of its own, not all on the same lap; at most three on
          // their way in or in the lane at a time, a quarter of a bigger field's AI cars, one per crew's box: _pitRoom; the others wait a lap)
          else if (T.def.pit && !c.isPlayer && !c.net && !c.finished && !c.pitWant && !c.inPit && c.ty.k !== tyreFor(W.line) && !T.pitAt(q.s)) {
            const j = this._pitJ(c);
            if ((c.ty.k === 'dry' ? W.line > 0.35 + 0.35 * j : W.line < 0.04 + 0.16 * j && this.rain < 0.05) && this.laps * T.len - c.dist > T.len * 0.4) {
              if (this._pitRoom(c)) c.pitWant = true;
            }
          }
          // (compounds: worn-out slicks, with more than a lap still to go: in for a fresh set, by the same rules)
          else if (K && T.def.pit && !c.isPlayer && !c.net && !c.finished && !c.pitWant && !c.inPit && c.ty.wear > 0.72 + 0.1 * this._pitJ(c) && !T.pitAt(q.s) && this.laps * T.len - c.dist > T.len * 1.05) {
            if (this._pitRoom(c)) c.pitWant = true;
          }
          // (any tyres that would burst before the line: in at the next way in once a lap more would take them to their burst point, whatever
          // is left of the race and however full the lane; only a car past its last way in drives on, slowed by the cliff)
          else if (T.def.pit && !c.isPlayer && !c.net && !c.finished && !c.pitWant && !c.inPit && c.ty.bw < 0 && !T.pitAt(q.s) && this._tyresDue(c, q)) c.pitWant = true;
          // (damage on, dmgMode 2: badly damaged, in for the repair, by the same rules, in a race with tyres as the stops above (every race of
          // the game on a circuit with pits); the damage costs power, the stop about 20 s, so it is more for the show than for the time and the
          // order changes. Each driver at a damage of its own about AI_FIX.dmg (by its grid slot, an aggressive one later); decided before the
          // run-up to the way in (AI_FIX.run: no dive across the road into it, the next lap then) and only for a stop with more than
          // AI_FIX.rest of a lap still to race after it: never in on the last lap)
          if (c.dmgMode === 2 && c.dmg > 0.38 && T.def.pit && !c.isPlayer && !c.net && !c.finished && !dnf(c) && !c.pitWant && !c.inPit && !T.pitAt(q.s)) {
            const L = T.len, dE = (((T.startS + T.def.pit[1] - q.s) % L) + L) % L, j = ((c.grid * 7) % 13) / 12, ag = c.chr ? c.chr.agg : 0.5;   // (dE: to the way in, along the lap)
            if (c.dmg > AI_FIX.dmg + 0.04 * (j - 0.5) + 0.08 * (ag - 0.5) && dE > AI_FIX.run && this.laps * L - c.dist - dE > L * AI_FIX.rest) {
              let n = 0; for (const o of cars) if (!o.isPlayer && (o.pitWant || o.inPit)) n++;
              if (n < 3) c.pitWant = true;
            }
          }
        }
        if (((c.flt && c.flt.pw >= 0) || (c.ty && c.ty.bw >= 0)) && T.def.pit && !c.isPlayer && !c.net && !c.finished && !dnf(c) && !c.pitWant && !c.inPit && !T.pitAt(q.s) && this.laps * T.len - c.dist > 300) c.pitWant = true;   // failures: a cut tyre, in for a new one; worn out: a burst one (not a retired car)
        if (c.fuel != null && this.fuelRate && !c.isPlayer && !c.net && !c.finished && !dnf(c) && !c.pitWant && !c.inPit && this.state === 'racing') {   // fuel: a rival that cannot reach the line on what is left (not a retired one)
          const left = this.laps * T.len - c.dist, dE = (((T.startS + T.def.pit[1] - q.s) % T.len) + T.len) % T.len, need = left * c.fuelPm, lap = T.len * c.fuelPm * 1.1;   // comes in at the pit lane's way in on the last lap it
          if (left > 150 && c.fuel < need * 1.03 && dE > 30 && dE < 90 + c.speed * 4) {   // can still make it round to it again, or up to c.fuelK laps before when the lane is not full and it costs no extra stop
            const next = c.fuel - (dE + T.len) * c.fuelPm * 1.1;   // (what would be left there a lap on)
            let n = 0; for (const o of cars) if (!o.isPlayer && o.pitWant && !o.inPit) n++;
            if (next < 0.12 * lap || (next < c.fuelK * lap && n < 3 && Math.ceil(need * 1.12) <= Math.ceil((need - c.fuel) * 1.12))) c.pitWant = true;
          }
        }
        if (c.st && c.st.at && !c.isPlayer && !c.finished && !dnf(c) && !c.pitWant && !c.inPit && this.state === 'racing' && !T.pitAt(q.s)) this._stratStep(c);   // a strategy race: a rival's planned stop
        // wrong way
        const fwd = Math.cos(c.h) * q.tx + Math.sin(c.h) * q.tz;
        if (fwd < -0.2 && c.speed > 3 && !(q.k >= 0) && !T.inRingZone(c.x, c.z)) c.wrongT += cdt; else c.wrongT = Math.max(0, c.wrongT - cdt * 2);   // (in a side road no wrong way: it is a road of its own)
        // a crowded pit lane (the lap the field comes in for fuel): a car knocked across it in the queue (its nose in a wall or a car, too slow
        // to steer out: the AI and the autopilot have no reverse gear) is pushed straight by the marshals where it stands, its stop still to come
        // (a rescue would cost it the stop; the player's car too, spared backing out of the jam)
        if (c.inPit && !c.net && c.pitState !== 'repair' && c.speed < 1.2 && fwd < 0.85 && (this.state === 'racing' || this.state === 'done')) c.wedgeT = (c.wedgeT || 0) + cdt; else if (c.wedgeT) c.wedgeT = 0;   // (the timer only on a car that got knocked across)
        if (c.wedgeT > 2) { const y = c.y, i = q.i; c.place(c.x, c.z, Math.atan2(q.tz, q.tx)); c.y = c.py = y; c.q.i = i; c.wedgeT = 0; }   // (where it stands: its height and its road sample kept, the autopilot steers from it before the next step)
        // stuck detection (AI auto-rescue)
        if (!c.locked && (!c.pitState || (c.ty && !c.isPlayer && c.pitState === 'done')) && c.speed < 1.2 && (this.state === 'racing' || this.state === 'done') && !(T.open && c.finished) && !(c.fl && c.fl.rw)) c.stuckT += cdt; else c.stuckT = Math.max(0, c.stuckT - cdt);   // (an AI car that came in for tyres: also when stuck on its way out; pulled up past the finish of an open road: not stuck)
        if (!c.isPlayer && (c.stuckT > (c.inPit && c.fuel != null ? 30 : c.ty && c.inPit ? 12 : 3.5) || c.wrongT > 3) && !(T.open && c.finished) && !(c.wreck && (c.wreck.dnf || c.wreck.hold > 0))) this.rescue(c);   // (in for tyres: waiting in the pit lane behind a car at its box is no reason, behind one filling up longer still; not a car pulled up past the finish of an open road, nor a retired one or one the marshals are fixing)
      }
      if (this._bp) this._bp.bd = null;   // (the cars sorted by dist: built again when asked for, _byDist)
      if (this._rq.length) this._serveRespawn();
      if (this.pol) this.pol.post(dt);
      if (this.en) this.en.step(dt);
      this.stepProps(dt);
      // order
      const ordCmp = (a, b) => {
        if (a.finished && b.finished) return a.finishPos - b.finishPos;
        if (a.finished) return -1; if (b.finished) return 1;
        const ra = dnf(a), rb = dnf(b); if (ra !== rb) return ra ? 1 : -1;   // (a retired car: behind everyone still racing)
        return b.dist - a.dist;
      };
      if (cars.length > BIG_FIELD) { const I = isortIx(this._bpO().oi, cars.length, (i, j) => ordCmp(cars[i], cars[j])), O = new Array(I.length); for (let k = 0; k < I.length; k++) O[k] = cars[I[k]]; this.order = O; }   // (a big field: the last order sorted again, the same as sorting afresh)
      else this.order = cars.slice().sort(ordCmp);
      for (let i = 0; i < this.order.length; i++) this.order[i].pos = i + 1;
      if (T.def.pit && P) this._pitSwing();
      if (this.mk && (this.state === 'racing' || this.state === 'done')) this._marks();
      if (this.fl) this._flags(dt);
      if (this.chr && this.state === 'racing') this._duels(dt);
    }

    // ---- the characters (opts.chars): a duel with the player (a rival within 25 m for 15 s, not in the start's crowd; over when 80 m
    // apart or at the line); the pressure on a car with another right behind it, a mistake from it at a braking zone (see aiControl) ----
    _chrEv(k, c) { const q = this.chr.q; q.push({ k, c }); if (q.length > 24) q.shift(); }
    _duels(dt0) {
      const P = this.player, LD = this._lod && this._lod.on ? this._lod : null;
      for (let ci = 0; ci < this.cars.length; ci++) {
        const c = this.cars[ci], ch = c.chr; if (!ch || (LD && !LD.st[ci])) continue;   // (LOD: a far car at its own steps, over the time since its last)
        const dt = LD ? LD.dt[ci] : dt0;
        let near = false; const BD = this.cars.length > BIG_FIELD ? this._byDist() : null, L = BD || this.cars;
        for (let k = BD ? distFrom(BD, c.dist - 10.5) : 0; k < L.length; k++) { const o = L[k]; if (BD && o.dist > c.dist - 0.5) break; if (o === c || o.finished || o.inPit) continue; const g = c.dist - o.dist; if (g > 1 && g < 10 && o.speed > 12) { near = true; break; } }   // (someone right behind)
        ch.press = near && !c.inPit && !(this.fl && this._noPass(c)) ? ch.press + dt : Math.max(0, ch.press - dt * 0.5);   // (no pressure in the queue behind the safety car or under a yellow flag)
        if (!P) continue;
        const gp = Math.abs(c.dist - P.dist), on = !c.finished && !P.finished && !c.inPit && !P.inPit && this.time > 25 && Math.abs(c.pos - P.pos) === 1 && !(this.fl && this.fl.red);   // (the car just ahead of the player or just behind; not in the red flag's queue)
        ch.duel = on && gp < 25 ? ch.duel + dt : Math.max(0, ch.duel - dt * 2);
        if (!ch.duelOn && ch.duel > 15 && !this.cars.some(o => o.chr && o.chr.duelOn)) { ch.duelOn = true; this._chrEv('duel', c); }   // (one duel at a time)
        else if (ch.duelOn && (gp > 80 || c.finished || P.finished)) { ch.duelOn = false; ch.duel = 0; this._chrEv('duelEnd', c); }
      }
    }

    // broken glass on the road (GLASS): the patches the knocks asked for laid, each car's grip on them (c.glassK, stepCS), a pass scatters them
    _glassStep(cars) {
      const G = this.glass || (this.glass = []);
      for (const c of cars) { const q = c.glassReq; if (!q || !q.length) continue; for (let i = 0; i < q.length; i += 2) { G.push({ x: q[i], z: q[i + 1], k: 1, on: [] }); if (G.length > GLASS.n) G.shift(); } q.length = 0; }
      for (const c of cars) {
        if (c.net) continue; let k = 0; const ch = Math.cos(c.h), sh = Math.sin(c.h);
        for (let i = G.length - 1; i >= 0; i--) {
          const p = G[i], ex = p.x - c.x, ez = p.z - c.z, ta = clamp(ex * ch + ez * sh, -c.m.b, c.m.a), inn = Math.hypot(ex - ch * ta, ez - sh * ta) < GLASS.r, j = p.on.indexOf(c);   // (its wheels on it: the patch within r of the car's axle line)
          if (!inn) { if (j >= 0) { p.on.splice(j, 1); if (p.run) { p.k *= GLASS.pass; if (p.k < GLASS.min) G.splice(i, 1); } } continue; }   // (driven over and off it: scattered, less of it)
          k = Math.max(k, p.k);
          if (j < 0) { p.on.push(c); p.run = c.speed > GLASS.v; }
        }
        if (k || c.glassK) c.glassK = 1 - (c.dmgMode === 2 ? GLASS.mu : 0) * k;   // (P5: the glass takes grip only with damage Vklop, 5 %; Samo videz drives as before)
      }
    }
    // a ghost from the pit road back on the circuit: solid again once no other car overlaps it (a car rejoining beside another is not thrown
    // into it), at the latest after 6 s
    _pitGhostOff(c, dt) {
      const r = c.m.len * 0.5 + 3;
      if ((c.pitGT = (c.pitGT || 0) + dt) < 6 && this.cars.some(o => o !== c && !o.pitG && !o.fall && Math.hypot(o.x - c.x, o.z - c.z) < r + o.m.len * 0.5)) return;
      c.pitG = false; c.pitGT = 0;
    }
    // ---- pit lane: 60 km/h limit, the car pulls up at its box, the crew repairs it (time depends on the damage), then off you go ----
    pitStep(c, dt, pre) {
      const T = this.track, P = T.def.pit, q = T.query(c.x, c.z, c.q.i, _pq2), pz = T.pitAt(q.s);
      if (pre) {
        const pw = c.pitWant;   // (before an exit below clears an AI car's)
        if (!pz) { if (c.inPit) { c.inPit = false; c.pitEv = 'exit'; if (!c.isPlayer) c.pitWant = false; } c.pitDone = false; c.pitState = null; if (c.pitG) this._pitGhostOff(c, dt); return; }
        if (pz.gap) { const was = c.inPit; c.inPit = q.d * pz.sd > pz.wall; if (c.inPit && !was) c.pitEv = 'enter'; else if (!c.inPit && was) { c.pitEv = 'exit'; c.pitDone = false; c.pitState = null; if (!c.isPlayer) c.pitWant = false; } }   // (an AI car out of the lane: on with the race)
        else if (!c.isPlayer && !c.inPit && pz.d < 0) c.pitWant = false;   // (an AI car that missed the way in: the next lap)
        // the pit road (c.pitG): from where the car leaves the circuit's asphalt into the way in (a car coming in: pitWant; the player's own
        // driving from the pit wall's line, where the autopilot takes it: not one that only runs wide at the way in or out) until it is back on
        // the asphalt past the way out: a ghost to every other car (the narrow lane, the queue at the boxes, the merge) and no damage
        // (applyDamage, puncture). Written only when it changes: a race without a stop carries no such field
        const g = c.inPit || (pz.gap && q.d * pz.sd > (T.wa ? T.wa[q.i] : T.w) && !!(c.pitG || pw));
        if (g) { if (!c.pitG) { c.pitG = true; c.pitGT = 0; const b = this._boxD(c); if (b != null) c.boxD = b; } } else if (c.pitG) this._pitGhostOff(c, dt);   // (boxD: its box, for the walls by it: Track.bayRoom)
        return;
      }
      if (!c.inPit || !pz) return;
      const sp = Math.hypot(c.vx, c.vz), lim = PIT_V;
      if (c.pitState === 'repair') {
        c.vx = c.vz = 0; c.w = 0; c.pitT += dt; c.stuckT = 0;
        if (c.pitT >= c.pitDur) {   // (tyres: a new set, the ones for the water on the line; slicks of the compound asked for, or for what is left; a burst one gone)
          const pl = c.pitPlan, t = pl && pl.ty, keep = keepTyres(c, pl);   // (the player's own choice, game.js: its tyres, dry or wet against the water too, the fuel and the repairs it asked for; then gone. keep: its set stays on, unless one is cut or a wheel is off)
          if (!pl || pl.fix === 'all') this.repairCar(c); else this._mend(c, pl.fix === 'need');
          if (c.kt && !keep) ktNew(c, true);   // (the Kolibri: four new tyres, cold; »Ne menjaj«: its own stay on, J3 in docs/pregled-jedra.md)
          if (c.ty && !keep) { if (c.st && c.st.at) this._stratRate(c); c.ty.k = t === 'W' ? 'wet' : t && t !== 'keep' ? 'dry' : tyreFor(this.wst.line); c.ty.wear = 0; c.ty.d0 = c.dist; c.ty.cold = 1; c.ty.co = c.dist; tyreSet(c, c.ty.n + 1); if (c.flat) c.flat = 0; if (c.ty.c) c.ty.c = TYRE_CMP[t] ? t : c.isPlayer && TYRE_CMP[c.pitCmp] ? c.pitCmp : c.st && c.st.at ? this._stratStop(c) : this.autoCmp(this.laps * T.len - c.dist);
            if (c.st) { c.st.hist.push(c.ty.k === 'wet' ? 'W' : c.ty.c); c.st.laps.push(this._stratLap(c)); } }   // (a strategy race: a rival's plan from here, every car's sets and stops for the results; a stop that keeps its set is no new one)
          if (c.fuel != null && this.fuelRate) {
            if (!pl) { c.fuel = 1; c.fuelKg = c.tankKg; c.fuelD = c.dist; if (c.fuelF != null) c.fuelF = 1; }   // (fuel: a full tank)
            else if (pl.fuel > c.fuel) { c.fuel = Math.min(1, pl.fuel); c.fuelKg = c.tankKg * c.fuel; c.fuelD = c.dist; c.fuelF = c.fuel; }   // (up to the share asked for; more in it already: nothing)
          }
          if (pl) c.pitPlan = null;
          this.pst.log.push({ c, lap: Math.max(1, this._stratLap(c)), t: c.pitDur, lane: null, ty: !c.ty || keep ? '' : c.ty.k === 'wet' ? 'W' : c.ty.c || 'D', at: this.time });   // (107)
          c.pitState = 'done'; c.pitDone = true; c.pitEv = 'done';
        }
        return;
      }
      let vmax = lim;
      if (c.pitDone) { const p1 = T.pitAt(q.s + Math.max(12, sp * 1.3)); if (!p1 || (p1.gap && p1.o <= p1.wall + 1)) vmax = Infinity; }   // (the speed limit's end: ~1 s before the way out joins the circuit, where the autopilot hands the player's car back, game.js pitNear; from there the gas is the driver's)
      const bd = this._boxD(c);
      if (!c.pitDone && bd != null) {   // pull up at the box: a braking curve that ends right at it (the player's box, or the AI car's own)
        const L = T.len; let ds = (T.startS + bd) - q.s; ds = ((ds % L) + L) % L; if (ds > L / 2) ds -= L;
        if (ds < 60 && ds > -5) vmax = Math.min(vmax, Math.sqrt(BAY.v * BAY.v + 13 * Math.max(0, ds - BAY.inL)));   // (the box on the apron: down to BAY.v for the S onto it)
        if (ds < 40 && ds > -5) {
          vmax = Math.min(vmax, Math.sqrt(2 * 6.5 * Math.max(0, ds - 0.2)));
          if (!c.pitState) { c.pitState = 'stop'; c.pitEv = 'box'; }
          if (sp < 1.5 && Math.abs(ds) < 4 && (q.d * pz.sd > pz.lout + Math.min(1, T.bayDim().o * 0.5) || sp < 0.3)) {   // (its drive holds ~0.9 m/s against the stop curve at part throttle; in the box on the apron, or stopped short of it)
            c.pitState = 'repair'; c.pitT = 0; c.pitDur = stopDur(c, this, c.pitPlan); c.vx = c.vz = 0; c.w = 0; c.pitEv = 'repair';
          }
        }
      }
      // (a safe release: an AI car standing at its box after the stop is held there while a car comes down the lane beside it or less than
      // ~2.5 s behind it, else it would pull out into that one, two ghosts in each other; the busier lane of the rivals in for repairs)
      else if (c.pitDone && !c.isPlayer && bd != null && sp < 2 && Math.abs(T.boxX(q.s, bd)) < 5) {
        const R = this.fl && this.fl.red;   // (the red flag's queue in the lane, standing or not: until it has gone by, from 30 m ahead of the box to 8 m behind it)
        if (R && R.st !== 'go') for (const o of this.cars) { if (o === c || !o.inPit || !o.fl || !o.fl.rq || this._inStop(o)) continue; let g = c.dist - o.dist; g = ((g % T.len) + T.len) % T.len; if (g > T.len / 2) g -= T.len; if (g > -30 && g < 8) { c.vx = c.vz = 0; c.w = 0; c.stuckT = 0; return; } }
        for (const o of this.cars) { if (o === c || !o.inPit || !(o.speed > 2)) continue; let g = c.dist - o.dist; g = ((g % T.len) + T.len) % T.len; if (g > T.len / 2) g -= T.len;   // (on the same lap: two in the pits, whatever lap each is on, as the pit road's gaps above)
          if (g > -(o.m.len + c.m.len) * 0.5 && g < 8 + o.speed * 2.5) { c.vx = c.vz = 0; c.w = 0; c.stuckT = 0; return; } }
      }
      if (sp > vmax) { const k = Math.max(vmax / sp, 1 - 4 * dt); c.vx *= k; c.vz *= k; if (vmax < 1) c.w *= k; }   // the limiter (and the stop) take over smoothly
    }
    // ---- flags (opts.flags) ----
    // a yellow flag: a car stopped on the track (not in the pit lane, from its first lap on) for more than a second; the section from 250 m
    // before it to 30 m past it, until 5 s after the car is moving again. The AI slows down there and does not overtake (except the stopped
    // car). The safety car: once a race, after a heavy crash (a car stopped for 2.5 s badly damaged, or two stopped together, or one for 6 s),
    // when the leader has more than a lap and a quarter to go. It comes out 90-350 m ahead of the leader, the field queues up behind it
    // (15 m apart, no overtaking); after 25 s, with the queue formed (or after 40 s), it goes in (into the pit lane when that is less than
    // half a lap ahead, else it speeds off up the road), and nobody overtakes until the leader is back at the line. The player: overtaking under a flag (not a stopped car,
    // not one in the pit lane, not a retired one) has to be given back within 10 s, else +5 s on the race time (c.fl.pen). The red flag
    // (RED): once a race, after a pile-up with the leader more than RED.togo laps from the finish; the field in a queue in the pit lane (or
    // on the grid), no overtaking, then a restart behind the safety car (Race._redOut, _redStep)
    _yelAt(s) {
      const L = this.track.len;
      for (const y of this.fl.yel) { let d = y.s - s; d = ((d % L) + L) % L; if (d > L / 2) d -= L; if (d > -30 && d < 250) return y; }
      return null;
    }
    _noPass(c) { const F = this.fl; return !!(F && (F.sc || F.red || (F.yel.length && this._yelAt(c.q.s)))); }
    _flags(dt) {
      const F = this.fl, T = this.track, L = T.len, cars = this.cars;
      if (this.state !== 'racing') return;
      let lead = null; for (const c of this.order) if (!c.finished && !dnf(c)) { lead = c; break; }
      // incidents: cars stopped on the track
      const stop = [], LD = this._lod && this._lod.on ? this._lod : null;
      for (let ci = 0; ci < cars.length; ci++) {
        const c = cars[ci], f = c.fl || (c.fl = { stopT: 0, v: 30, yel: null, pen: 0, owe: null, ah: null });
        if (LD && !LD.st[ci]) { if (f.stopT > 2.5 && !c.net && !c.finished) stop.push(c); continue; }   // (LOD: a far car at its own steps)
        const cdt = LD ? LD.dt[ci] : dt;
        if (c.net || c.finished || (dnf(c) && this.time - c.wreck.dnfT > 30 && retiredOff(T, c, -0.2))) { f.stopT = 0; continue; }   // (a retired car: an incident for 30 s and until it stands where it may: off the asphalt, or at the barrier)
        f.v += (c.speed - f.v) * Math.min(1, cdt * 2);   // (the speed over about half a second: a knock from another car does not end a stop)
        const onTrack = !c.inPit && !c.pitState && !c.pitG, stopped = onTrack && c.lap >= 1 && f.v < 3 && !(f.rq && (f.rw || (F.red && F.red.st === 'go')));   // (the red flag: a car on its way to the pit lane may be stopped too; one held by the queue, or getting under way with it, is none)
        f.stopT = stopped ? f.stopT + cdt : 0;
        if (f.stopT > 1) {
          if (!f.yel) { f.yel = { s: c.q.s, t: 5, car: c }; F.yel.push(f.yel); F.ev++; F.evK = 'yellow'; }
          f.yel.s = c.q.s; f.yel.t = 5;
          if (f.stopT > 2.5) stop.push(c);
        }
      }
      for (const y of F.yel) if (!(y.car.fl.stopT > 0)) y.t -= dt;
      if (F.yel.some(y => y.t <= 0)) { for (const y of F.yel) if (y.t <= 0) y.car.fl.yel = null; F.yel = F.yel.filter(y => y.t > 0); }
      // the red flag: out after a pile-up (a car badly damaged among them), with the leader more than RED.togo laps from the finish; once a
      // race, not online nor in the title screen's race
      if (!F.redUsed && stop.length > 1 && lead && lead.lap >= 1 && this.laps * L - lead.dist > L * RED.togo && !this.opts.noPlayer && !cars.some(c => c.net)) {
        let big = false;
        for (const c of stop) { let n = 0, hv = 0; for (const o of stop) { let d = o.q.s - c.q.s; d = ((d % L) + L) % L; if (d > L / 2) d -= L; if (Math.abs(d) < RED.near) { n++; if (o.dmg > RED.dmg) hv++; } } if ((n >= RED.n && hv) || hv > 1) { big = true; break; } }
        if (big) this._redOut(stop);
      }
      if (F.red) this._redStep(dt);
      // the safety car: out
      if (!F.scUsed && !F.red && !F.sc && lead && lead.lap >= 1 && this.laps * L - lead.dist > L * 1.25) {   // (not while the restart after a red flag is under way)
        const heavy = stop.some(c => c.dmg > 0.5 || c.fl.stopT > 6 || stop.some(o => o !== c && Math.abs(o.dist - c.dist) < 60));
        if (heavy) this._scOut(lead);
      }
      const S = F.sc;
      if (S && S.car) {
        const X = S.car, q = T.query(X.x, X.z, X.q.i, X.q); let ds = q.s - X.sPrev; if (ds > L / 2) ds -= L; else if (ds < -L / 2) ds += L;
        X.sPrev = q.s; X.dist += clamp(ds, -3, 3); S.t += dt;
        S.stuck = X.speed < 1.2 && !X.inPit ? (S.stuck || 0) + dt : 0;   // (stopped on the road for 3 s (knocked off it, turned round): it has no reverse and no marshals; it goes, the race goes on)
        { const w = this.wst ? this.wst.water : this.rain, g = this.cold.gk, rk = this.cold.rk; X.wet = (1 - (1 - WET) * w * rk) * g; wxSet(X, null, w, g, rk); }   // (the weather's grip and brakes, as the race's cars)
        const gl = lead ? X.dist - lead.dist : 1e9;
        if (S.state === 'out' && S.t > 25 && gl < 45 && !(S.red && F.red && F.red.left)) {   // in this lap: once the field has closed up behind it (or after 80 s; after a red flag: the queue on its way, every car out of the pit lane or off the grid)
          let formed = true, prev = lead.dist;
          for (const c of this.order) { if (c === lead || c.finished || c.inPit || c.pitWant || (c.fl && c.fl.stopT > 0) || dnf(c) || lead.dist - c.dist > L / 2) continue; if (prev - c.dist > 40) { formed = false; break; } prev = c.dist; }
          if (formed || S.t > 40) {   // (into the pit lane when its way in is less than half a lap ahead; else it speeds off up the road)
            let dp = T.def.pit ? T.startS + T.def.pit[1] - q.s : 0; dp = ((dp % L) + L) % L;
            S.state = 'in'; S.pit = !!T.def.pit && dp < L / 2; F.ev++; F.evK = 'scIn'; if (S.pit) X.pitWant = true;
          }
        }
        if (S.stuck > 3 && S.state !== 'gone') { S.state = 'gone'; S.car = null; F.ev++; F.evK = 'scGone'; }
        else if (S.state === 'in') {   // into the pit lane (through the gap in the pit wall), or away up the road; then gone
          const pz = T.def.pit ? T.pitAt(q.s) : null;
          if ((pz && pz.gap && q.d * pz.sd > pz.wall + 2) || (!S.pit && gl > 260) || gl > 900) { S.state = 'gone'; S.car = null; F.ev++; F.evK = 'scGone'; }
        }
      }
      if (S) {
        if (S.state === 'gone' && lead && lead.lap > S.lap0 && !(F.red && F.red.st !== 'go')) { F.sc = null; F.ev++; F.evK = 'green'; }   // (the leader at the line: racing again; not while the red flag holds the race)
        if (F.sc && (!lead || lead.finished)) F.sc = null;
        if (S.state !== 'gone' && lead) S.lap0 = lead.lap;
      }
      // the player overtaking under a flag
      const P = this.player;
      if (P && P.fl && !P.finished && !P.net) {
        const f = P.fl, ban = this._noPass(P);
        if (!f.ah) f.ah = new Map();
        for (let oi = 0; oi < cars.length; oi++) {   // (clearly ahead: 1 m, clearly past it: 3 m; side by side changes nothing)
          const o = cars[oi]; if (o === P || (LD && !LD.st[oi])) continue;   // (LOD: a far car between its steps, more than 30 m from the player along the race: ahead or behind as it was)
          const d = o.dist - P.dist, was = f.ah.get(o), ahead = d > 1 ? true : d < -3 ? false : was;
          if (ban && was === true && ahead === false && !o.finished && !o.inPit && !o.pitWant && !dnf(o) && o.speed > 8 && !P.inPit && !f.owe) { f.owe = { car: o, t: 10 }; F.pev++; F.pevK = 'passWarn'; }   // (not a retired car, still rolling off the line)
          f.ah.set(o, ahead);
        }
        if (f.owe) {
          if (f.owe.car.dist > P.dist + 1 || f.owe.car.finished || dnf(f.owe.car)) { f.owe = null; F.pev++; F.pevK = 'passOk'; }   // (the car passed retired since: nothing to give back)
          else if ((f.owe.t -= dt) <= 0) { f.owe = null; f.pen += 5; F.pev++; F.pevK = 'pen'; }
        }
      }
    }
    // the safety car out: ahead of the leader, on the racing line where the road is clear (90-350 m on). red: the restart after a red flag,
    // past the way out of the pit lane (the queue in it) or 25 m ahead of the queue's head on the grid, rolling off; not the race's one
    // safety car (scUsed: a crash later on may still bring it out)
    _scOut(lead, red) {
      const F = this.fl, T = this.track, R = red ? F.red : null;
      let s0 = lead.q.s + 90;
      const at = R && (R.pit ? !!(lead.inPit || lead.pitG) : (((R.H - lead.q.s) % T.len) + T.len) % T.len < 60);   // (the leader at the queue's head: else, the queue not formed in time, ahead of it as any time)
      if (at) s0 = R.pit ? T.startS + T.pitJ().b + 15 : R.H + 25;
      else for (let k = 0; k < 13; k++, s0 += 20) { const i = T.idx(s0); let clear = true; for (const c of this.cars) { const dx = c.x - T.px[i], dz = c.z - T.pz[i]; if (dx * dx + dz * dz < 30 * 30) { clear = false; break; } } if (clear) break; }
      const i = T.idx(s0), off = T.rl[i], X = new Car(MODELS[1], { id: 0, name: 'Varnostni avto', color: 0xdfe3e8, skill: 1, assist: CSK.aiAssist, phys: this.opts.phys, laneBias: 0 });
      X.sc = true; X.num = 0; X.grid = 0; X.rubber = 1; X.dmgMode = 0; X.locked = false;
      X.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) X.y = X.py = T.hy[i];
      X.q = T.query(X.x, X.z, i, X.q); X.sPrev = X.q.s;
      let d = X.q.s - lead.q.s; d = ((d % T.len) + T.len) % T.len; X.dist = lead.dist + d;
      const v = at ? (R.pit ? 8 : 3) : Math.min(30, Math.max(12, lead.speed)); X.vx = Math.cos(X.h) * v; X.vz = Math.sin(X.h) * v;
      F.sc = { car: X, state: 'out', t: 0, lap0: lead.lap }; if (R) F.sc.red = true; else { F.scUsed = true; F.ev++; F.evK = 'sc'; }
    }
    // the red flag out (RED, Race._flags): every car still running in the queue's charge (c.fl.rq), the queue in the pit lane when the lane
    // between the pit wall's ends holds the field, else on the grid; a safety car out goes in (one gone already: no green for it)
    _redOut(stop) {
      const F = this.fl, T = this.track, L = T.len, J = T.def.pit && !T.free ? T.pitJ() : null, run = this.cars.filter(c => c.fl && !c.finished && !dnf(c) && !c.net);
      let need = 0; for (const c of run) need += c.m.len + RED.gap;
      const pit = !!J && J.gb - 8 - J.ga > Math.max(60, need), c0 = stop[0];   // (the head's nose short of the exit's light, J.gb - 4: render.js crewExit)
      F.red = { st: 'in', t: 0, pit, H: T.startS + (pit ? J.gb - 8 : -1), s: c0.q.s, x: c0.x, z: c0.z, left: run.length, wait: run.length, gate: null, lead: null, bk: [[], []] };
      F.redUsed = true; F.ev++; F.evK = 'red';
      const S = F.sc;
      if (S && S.car && S.state === 'out') { let dp = T.def.pit ? T.startS + T.def.pit[1] - S.car.q.s : 0; dp = ((dp % L) + L) % L; S.state = 'in'; S.pit = !!T.def.pit && dp < L / 2; if (S.pit) S.car.pitWant = true; if (S.t < 10) F.scUsed = false; }   // (out for the same pile-up a moment before: the race's safety car still to come)
      else if (S && !S.car) F.sc = null;
      for (const c of run) { const f = c.fl; f.rq = true; f.rw = f.rh = false; f.rT = null; f.ra = null; f.rg = 0; }
    }
    _redFree(c) { const f = c.fl; f.rq = f.rw = f.rh = false; f.rT = null; }   // (out of the queue's charge: racing behind the safety car)
    // the red flag every step: who joins the queue at this pass (the gate: the leader, the first car still in the queue's charge and not
    // stopped; a car that would reach the queue's head before it goes round once more), where each one stops (c.fl.rT: the dist at the
    // head; the cars behind stop behind the car ahead, aiDrive), the way into the pit lane, the order on the road and in the lane (R.bk:
    // c.fl.ra the car ahead whatever lap it is on, c.fl.rg the m to it; the cars at their boxes and the stopped ones aside, the others pass
    // them), then on: all in (or after RED.tIn s and a lap at RED.v) -> hold (the track cleared) -> go (the safety car out ahead of the
    // queue, each car on its way out of the lane or off the grid back in the race) -> over once all are on their way and the safety car in
    _redStep(dt) {
      const F = this.fl, R = F.red, T = this.track, L = T.len, P = T.def.pit, J = R.pit ? T.pitJ() : null, cars = this.cars;
      R.t += dt;
      const wrap = (d) => ((d % L) + L) % L, lane = (c) => !!(c.inPit || c.pitG), inL = R.pit ? R.H - T.startS - P[1] : 0;   // (inL: from the way in to the head, m)
      const uW = (c) => {   // (the m to go to the head: from beside the lane, past the way in, a lap more)
        const u = wrap(R.H - c.q.s); if (!R.pit || lane(c) || u >= inL) return u;
        const pz = T.pitAt(c.q.s); return pz && pz.gap && pz.d < J.ga && c.pitWant ? u : u + L;
      }, uH = (c) => c.fl.rT != null ? c.fl.rT - c.dist : uW(c);   // (a car with its stop set: to that, past it below 0)
      let g = null, ld = null;
      for (const c of this.order) { if (c.finished || dnf(c) || c.net || !c.fl || c.fl.stopT > 0) continue; if (!ld) ld = c; if (c.fl.rq) { g = c; break; } }
      R.gate = g; R.lead = ld;
      const ug = g ? uH(g) : 0;
      let left = 0, wait = 0;
      for (const c of cars) {
        const f = c.fl; if (!f || !f.rq) continue;
        if (c.finished || dnf(c) || c.net) { this._redFree(c); continue; }
        if (R.st === 'go') {   // (on its way: out of the lane, or off the grid at speed; 15 s on, or stopped: anyway)
          if (R.pit ? !lane(c) : c.speed > 10 || R.t > 15 || f.stopT > 0) { this._redFree(c); if (!lane(c)) c.pitWant = false; } else left++;
          continue;
        }
        left++;
        if (f.rT != null && (f.rT < c.dist - 60 || (R.pit && !lane(c)))) f.rT = null;   // (run past it, or out of the lane: a lap more)
        const u = uH(c), ok = f.rT != null || c === g || u >= ug;   // (its stop set: at this pass, whoever the gate is now)
        if (f.rT == null && ok && !(R.pit && !lane(c)) && (R.pit ? u < inL + 30 : u < 400)) f.rT = c.dist + u;
        if (R.pit) { const pz = T.pitAt(c.q.s); c.pitWant = lane(c) || (ok && (!pz || (pz.gap && pz.d < J.ga))); }
        else if (!lane(c)) c.pitWant = false;
        if (!(f.stopT > 0) && !(f.rh && c.speed < 0.6 && f.rT != null) && !(this._inStop(c) && c.speed < 0.6)) wait++;   // (not in yet: not stopped on the road, nor standing in the queue or at its box)
      }
      R.left = left; R.wait = wait;
      if (R.st === 'in' && (!wait || R.t > RED.tIn + 1.3 * (L + 400) / RED.v)) { R.st = 'hold'; R.t = 0; F.ev++; F.evK = 'redHold'; this._redClear(); }
      else if (R.st === 'hold' && R.t > RED.hold) { R.st = 'go'; R.t = 0; F.ev++; F.evK = 'redGo'; for (const c of cars) if (c.fl) c.fl.rT = null; if (ld) this._scOut(ld, true); }
      else if (R.st === 'go' && ((!left && !(F.sc && F.sc.car)) || R.t > RED.go)) { for (const c of cars) if (c.fl) { this._redFree(c); c.fl.ra = null; } F.red = null; return; }
      // the order on the road (the safety car too, not on its way into the pit lane) and in the lane
      const B = R.bk, S = F.sc, X = S && S.car && !(S.car.pitWant && T.pitAt(S.car.q.s)) ? S.car : null;
      B[0].length = 0; B[1].length = 0;
      for (const c of cars) {
        const f = c.fl; if (!f) continue; f.ra = null;
        if (c.finished || dnf(c) || c.net || f.stopT > 0) continue;
        if (c.inPit && (c.pitState === 'stop' || c.pitState === 'repair' || c.pitDone)) { const bd = this._boxD(c); if (c.pitState !== 'done' || (bd != null && Math.abs(T.boxX(c.q.s, bd)) < BAY.outL)) continue; }
        B[lane(c) ? 1 : 0].push(c);
      }
      if (X) B[0].push(X);
      for (const G of B) {
        if (G.length < 2) continue;
        const K = new Map(); for (const c of G) K.set(c, wrap(c.q.s - R.H));
        G.sort((a, b) => K.get(a) - K.get(b));
        for (let i = 0; i < G.length; i++) { const c = G[i]; if (!c.fl) continue; const a = G[(i + 1) % G.length], d = wrap(a.q.s - c.q.s); if (d < 200) { c.fl.ra = a; c.fl.rg = d; } }
      }
    }
    // the red flag's hold: the track cleared (the debris and the glass off it, the retired cars to where they may stand)
    _redClear() {
      const T = this.track;
      for (const d of this.debris) { d.dead = true; if (!d.rest && Math.abs(Math.cos(d.rx) * Math.cos(d.rz)) < 0.94) d.ground = false; }   // (as the cap of 40: one taken off while it still tumbles or rolls is not left drawn on its edge)
      this.debris.length = 0; if (this.glass) this.glass.length = 0;
      for (const c of this.cars) if (dnf(c) && !c.net && !c.finished && !(c.wreck.stop && (c.wreck.fin || retiredOff(T, c, -0.2)))) this._parkRetired(c);
    }

    // sector times on a circuit without TV sectors (Track.sectors): the lap in thirds by distance from the line; c.sec = { lap, n (sectors done this lap), t0 (when the
    // current one began), cur [3] (this lap), prev [3] (the lap before), best [3] (the car's best), ev (a counter, bumped with every sector done), evK, evT, evOb (the
    // fastest of anyone so far: this.sec.best) }. Sector 3 ends at the line (the lap's own start time); none after the finish
    _thirds(c, ds, m, dt) {
      const L = this.track.len, S = c.sec || (c.sec = { lap: 0, n: 0, t0: 0, cur: [NaN, NaN, NaN], prev: [NaN, NaN, NaN], best: [Infinity, Infinity, Infinity], ev: 0, evK: -1, evT: 0, evOb: false });
      if (c.lap !== S.lap) {
        if (S.lap >= 1 && S.n === 2 && c.lapStart > S.t0) this._secDone(c, S, 2, c.lapStart - S.t0);
        S.prev = S.cur; S.lap = c.lap; S.n = 0; S.t0 = c.lapStart; S.cur = [NaN, NaN, NaN];
      }
      if (c.lap < 1 || c.finished || c.net) return;
      const d = c.dist - (c.lap - 1) * L;
      while (S.n < 2 && d >= (S.n + 1) * L / 3) { const t = m > 1 ? this._tCross(c, (c.lap - 1) * L + (S.n + 1) * L / 3, ds, m, dt) : this.time; this._secDone(c, S, S.n, t - S.t0); S.t0 = t; S.n++; }
    }
    // LOD: when a car worked out over m steps crossed dist x in its last one (dist went up by ds to c.dist): the end of the step of 1/120 s it
    // crossed in, as if it had been worked out at the full rate (on the race clock's steps, as the other cars' times)
    _tCross(c, x, ds, m, dt) { return this.time - dt * Math.min(m - 1, Math.floor(m * (ds > 1e-9 ? clamp((c.dist - x) / ds, 0, 1) : 0))); }
    _secDone(c, S, k, t) {
      S.cur[k] = t; if (t < S.best[k]) S.best[k] = t;
      const B = this.sec.best, ob = t < B[k]; if (ob) B[k] = t;
      S.ev++; S.evK = k; S.evT = t; S.evOb = ob;
    }

    // DRS (Track.drs): a car that crosses a zone's detection line less than 1 s after the car before it may open the flap of its rear wing
    // in that zone (from the second lap on, not in the pit lane): open from the activation line (c.drs = zone + 1, less air drag, see Car)
    // to the end of the zone, closed at once when the driver brakes. c.drsA: the zones it may open in (bits); the player's c.drsEv 'open'
    // for the HUD. (These fields appear only on a circuit with DRS, so every other circuit's race state stays as it was.)
    // the slipstream (opts.slip): a car at speed in the wake of another (3-TOW_RNG m behind it along the road, within TOW_LAT m of its line;
    // not in the pit lane, not in the air) gets less air drag: c.tow 0..1, the closer and the straighter behind it the more (the drag down by
    // up to TOW_DRAG, see Car), built up and died away over TOW_T s. It carries a car up to the one ahead on a straight, and past it when it pulls out (the AI does, see aiControl).
    // On a figure of eight a car on the other road (more than 3 m above or below) leaves no wake
    // ---- strategy and the team radio (opts.radio) ----
    // the race time a car first got to each 25 m of its race (not after its finish)
    _marks() {
      const M = this.mk;
      for (const c of this.cars) { const a = M.t.get(c); if (a && !c.finished) while ((a.length + 1) * M.d <= c.dist) a.push(this.time); }
    }
    // how far (s) b is behind a where both were last (negative: b ahead of a); null before both have been anywhere
    gap(a, b) {
      const M = this.mk, ta = M && M.t.get(a), tb = M && M.t.get(b); if (!ta || !tb) return null;
      const k = Math.min(ta.length, tb.length) - 1;
      return k < 0 ? null : tb[k] - ta[k];
    }
    // what a stop now would cost c (s): the pit lane at 80 km/h against the road beside it at the race's pace, the braking into the lane
    // and the speeding up out of it (LANE_K), and the stop itself; behind the safety car the field is slow, the lane costs less (SC_K); a
    // new set of tyres the warming up of it too (105, TCOLD: the speed as the square root of the grip over the first TCOLD.d of a lap past
    // the way out, at the race's pace)
    pitLoss(c) {
      const T = this.track, P = T.def.pit, M = this.mk; if (!P || !M) return null;
      if (M.lane == null) { let tr = 0; for (let d = P[1]; d < P[2]; d += T.ds) tr += T.ds / Math.max(PIT_V, this.vprof[T.idx(T.startS + d)]); M.lane = (P[2] - P[1]) / PIT_V - tr + LANE_K; }
      if (M.cold == null) { let t = 0; const D = TCOLD.d * T.len; for (let d = 0; d < D; d += T.ds) t += T.ds / Math.max(5, this.vprof[T.idx(T.startS + P[2] + d)]) * (1 / Math.sqrt(1 - TCOLD.g * (1 - sstep(0, D, d))) - 1); M.cold = t; }
      const cold = this.wst && this.wst.tyres && c.ty && !c.kt && !keepTyres(c, c.pitPlan) ? M.cold : 0;
      return M.lane * (this.fl && this.fl.sc && this.fl.sc.state === 'out' ? SC_K : 1) + stopDur(c, this, c.pitPlan) + BAY.k + cold;   // (the S onto the apron to the box and back; the player's own choice, once it made one)
    }
    // the time (s) the autopilot takes in the pit lane as it drives it (aiControl, pitStep), for the player's pit stop panel (game.js): box,
    // from where c is to its box (0 once it stands there): the lane's limit (15 m/s through the S of the way in and out), the turn onto the
    // apron at BAY.v, the braking curve that ends at the box; out, from the box to where the player gets the car back (game.js pitNear: a
    // second's run, 12 m at least, short of where the way out's middle comes over the pit wall's line): off from a standstill, BAY.v and
    // 0.6 m/s more a metre past the box, the lane's limit. Both at ~5 m/s² more speed a second (ETA_A) up to each limit, at least a crawl
    // (0.6 m/s), metre by metre, to the box (0.4 m short of it: where the car stands) and to the hand-back (as fast as the car comes to it)
    pitETA(c) {
      const T = this.track, bd = this._boxD(c); if (bd == null || !T.def.pit) return null;
      const H = this._eta || (this._eta = {}), s0 = T.startS + bd; let e = H[bd];   // (e: the way out's end over the pit wall's line, m past the box)
      if (e == null) { e = 0; for (; e < 600; e++) { const p = T.pitAt(s0 + e); if (!p || (p.gap && p.o <= p.wall + 1)) break; } H[bd] = e; }
      const lane = (x, v) => { const pz = T.pitAt(s0 + x + v * 0.8 + 6), pn = T.pitAt(s0 + x); return (pz && pz.t < 0.98) || (pn && pn.t < 0.98) ? 15 : PIT_V; };   // (aiControl's: easy through the S)
      const run = (d, v, cap, end) => { let t = 0; v = Math.max(0, v); for (let n = 0; n < 900 && !end(d, v); n++) { const vn = Math.max(0.6, Math.min(cap(d + 1, v), Math.sqrt(v * v + 2 * ETA_A))); t += 2 / (Math.max(0.6, v) + vn); v = vn; d++; } return t; };
      const inC = (x, v) => { const ds = -x; let w = lane(x, v); if (ds < BAY.inL + 60) w = Math.min(w, Math.sqrt(BAY.v * BAY.v + 13 * Math.max(0, ds - BAY.inL))); if (ds < 40) w = Math.min(w, Math.sqrt(2 * 6.5 * Math.max(0, ds - 0.2))); return w; };
      const outC = (x, v) => Math.min(lane(x, v), x < BAY.outL ? BAY.v + 0.6 * Math.max(0, x) : PIT_V);
      const x = T.boxX(c.q.s, bd), at = c.pitState === 'repair' || c.pitDone;
      return { box: at ? 0 : run(x, c.speed, inC, (d) => d >= -0.4), out: run(c.pitDone ? Math.max(0, x) : 0, c.pitDone ? c.speed : 0, outC, (d, v) => d + Math.max(12, v * 1.3) >= e) };
    }
    // the engineer's weather forecast for c (game.js: the team radio, the custom stop's panel, the HUD's cloud), in c's laps: a changing
    // weather's one change (opts.weather, wst.wx) is known to the second here, but told only roughly. k: 'rain' (dry now, the rain starts
    // before c's finish: wx.at) or 'stop' (wet now, the rain gone before it: wx.at + dur), with n the laps to it at c's pace (_lapT); lo..hi
    // a range of whole laps round n, always with n in it, wider the further off (0..1: within a lap), placed by the race's seed and c's lap
    // (the same all the lap, a new estimate the next); p the chance told (%, in fives, 50 to 95: lower the further off). Else 'dry' / 'wet'
    // to the finish (the change behind, or after the finish). Read only (its lap time kept in an object): a race steps the same whether it
    // is asked or not. null: no change in this race (a steady weather, an online friend's), an open road, a car out of it
    forecast(c) {
      const W = this.wst, X = W && W.wx, T = this.track;
      if (!X || T.open || !c || c.finished || c.net || Math.abs(X.r1 - X.r0) < 0.2) return null;
      const lt = this._lapT(c), left = Math.max(0, this.laps * T.len - Math.max(0, c.dist)) / T.len * lt, wet = X.r1 > X.r0, dt = (wet ? X.at : X.at + X.dur) - this.time;
      if (dt <= 0 || dt > left) return { k: (dt <= 0 ? X.r1 : this.rain) > 0 ? 'wet' : 'dry', n: null, lo: null, hi: null, p: null };
      const n = dt / lt, R = rng(((this.opts.seed || 7) * 7919 + Math.max(0, c.lap) * 104729 + 61) >>> 0), u = R(), j = R(), w = 0.3 + 0.15 * n;
      return { k: wet ? 'rain' : 'stop', n, lo: n < 1 ? 0 : Math.max(1, Math.floor(n - w * u)), hi: n < 1 ? 1 : Math.ceil(n + w * (1 - u)), p: clamp(Math.round((92 - 9 * n + (j - 0.5) * 12) / 5) * 5, 50, 95) };
    }
    // a lap's time for c (s, forecast): its best lap so far; before the first, the AI's speed profile round the lap a tenth slower (kept, in
    // an object, while the profile stays: it changes with the grip)
    _lapT(c) {
      let b = Infinity; for (const t of c.lapTimes || []) if (t > 1 && t < b) b = t;
      if (b < Infinity) return b;
      const T = this.track, V = this.vprof, K = this._fcK || (this._fcK = {});
      if (K.v !== V) { let t = 0; for (let i = 0; i < T.N; i++) t += T.ds / Math.max(5, V[i]); K.v = V; K.t = t * 1.1; }
      return K.t;
    }
    // a rival's next stop as its plan has it (104, the team radio: the car ahead of the player): n, the lap whose way in comes next (as
    // _stratStep counts it), to, the metres to that way in; now: it comes in there (it has asked for the pits, pitWant, or its strategy has
    // a stop on that lap: STRAT, c.st.at), next: its strategy has one a lap later. Null without pits, for the player, a friend's car, one at
    // the line or retired, one in the lane already
    pitNext(c) {
      const T = this.track, L = T.len, P = T.def.pit; if (!P || T.open || c.isPlayer || c.net || c.finished || dnf(c) || c.inPit || c.pitG) return null;
      const n = Math.floor((c.dist + 30 - P[1]) / L) + 1, S = c.st, at = S && S.at && S.at.length ? S.at[0] : null, last = this.laps - 1;
      return { n, to: n * L + P[1] - c.dist, now: n <= last && (!!c.pitWant || (at != null && n >= at)), next: at != null && at === n + 1 && n + 1 <= last };
    }
    // a duel by the stops (104): the time (s) c gains on a, the car ahead, over the two laps round a's stop, by stopping a lap before it
    // (under: the undercut) or a lap after it (over: the overcut). Each lap's time from c's (_lapT) by the grip of the tyres on it (the lap
    // time as 1 / sqrt of the grip; a compound's own and what its wear takes, the cliff: tyreCliff4); the new sets fresh, each the
    // compound its next stop gives (a's strategy, c's choice or the race's own, autoCmp); the cold of a new set (TCOLD) costs both the same
    // on its first lap, so it falls out. Null without tyres or the race's clock
    pitDuel(c, a) {
      if (!c.ty || !a.ty || !this.mk) return null;
      const L = this.track.len, left = this.laps * L - c.dist, g = (ty) => { const K = tyreK(ty), w = Math.min(1, ty.wear || 0); return (K ? K.g * (1 - K.loss * w) : 1 - 0.1 * w) * tyreCliff4(ty); };
      const nw = (k) => (k && TYRE_CMP[k] ? TYRE_CMP[k].g : 1), wet = (ty) => ty.k === 'wet';
      const cN = wet(c.ty) ? 1 : nw(c.ty.c ? (TYRE_CMP[c.pitCmp] ? c.pitCmp : this.autoCmp(left)) : null), aS = a.st, aN = wet(a.ty) ? 1 : nw(a.ty.c ? (aS && aS.seq && aS.seq[aS.hist.length]) || a.ty.c : null);
      const gc = g(c.ty), T0 = this._lapT(c), t = (x) => T0 * Math.sqrt(gc / Math.max(0.3, x)), cO = t(gc), aO = t(g(a.ty)), cNt = t(cN), aNt = t(aN);
      return { under: aO + aNt - 2 * cNt, over: 2 * aNt - cO - cNt };
    }
    // the plan for a stop (the team radio): why one is needed (need: 'fuel', not enough to the line; 'tyres', worn out before it; 'wet' /
    // 'dry', the wrong tyres for the water on the racing line; 'tyre', a cut or a burst one; 'worn', worn out (TYRE_WORN) and over the cliff
    // before the line; 'damage', badly damaged), the laps it can be made in
    // (from: the first after which a full tank and fresh tyres last to the line; to: the last on which the car still gets round to the pit
    // lane's way in; a stop is made at the end of a lap), box: this lap; loss: what it costs; pos: the place a stop now would put the car
    // in, ahead / gapA: the car it would come out behind and how far, behind / gapB: the one right behind it; fuelLaps: the laps left in the tank.
    // Without the race's clock (no team radio: no mk) only why, the window and box (the HUD's BOKSI TA KROG, game.js boxHUD): loss, pos null
    plan(c) {
      const T = this.track, L = T.len, P = T.def.pit; if (!P || c.finished || c.net) return null;
      const cur = Math.max(1, c.lap), end = this.laps * L, left = end - c.dist;
      let n0 = cur; if (c.dist > n0 * L + P[1] - 20) n0++;   // (the first lap whose way in is still ahead)
      const at = (n) => n * L + P[1];   // (the way in on lap n: before the line)
      const need = []; let from = n0, to = this.laps - 1;
      let fuelLaps = null;
      if (c.fuel != null && this.fuelRate) {   // fuel: what the car has burnt a metre since it was filled (a twentieth more), a full tank after the stop
        const F = c.fuelF != null ? c.fuelF : 1, used = c.dist - (c.fuelD || 0), bm = used > 1000 && c.fuel < F - 0.01 ? (F - c.fuel) / used * 1.05 : c.fuelPm * 1.25;   // (F: filled up to, not to the brim: the player's choice)
        fuelLaps = c.fuel / (bm * L);
        if (c.fuel < left * bm) {
          need.push('fuel');
          let b = n0 - 1; while (b < this.laps - 1 && c.fuel - (at(b + 1) - c.dist) * bm >= 0.01) b++;
          from = Math.max(from, Math.ceil((end - 0.97 / bm - P[1]) / L)); to = Math.min(to, b);
        }
      }
      const K = c.ty && tyreK(c.ty);
      if (K) {   // worn slicks: by the wear so far (a fresh set of what the stop gives wears as its compound does)
        const w = c.ty.wear / Math.max(600, c.dist - (c.ty.d0 || 0)), nk = TYRE_CMP[c.isPlayer && TYRE_CMP[c.pitCmp] ? c.pitCmp : this.autoCmp(left)], wn = w * nk.wr / K.wr;
        if (c.ty.wear + w * left > TYRE_WORN) {
          need.push('tyres');
          let b = n0 - 1; while (b < this.laps - 1 && c.ty.wear + w * (at(b + 1) - c.dist) <= TYRE_WORN + 0.05) b++;
          from = Math.max(from, wn > 0 ? Math.ceil((end - TYRE_WORN / wn - P[1]) / L) : from); to = Math.min(to, b);
        }
      }
      const W = this.wst, now = [];
      if (c.ty && W) { if (c.ty.k === 'dry' && W.line > 0.5) now.push('wet'); else if (c.ty.k === 'wet' && W.line < 0.12 && this.rain < 0.05) now.push('dry'); }
      if ((c.flt && c.flt.pw >= 0) || (c.ty && c.ty.bw >= 0)) now.push('tyre');   // (a cut tyre, a burst one)
      else if (c.ty && c.ty.wear >= TYRE_WORN && c.ty.wear + c.ty.wear / Math.max(600, c.dist - (c.ty.d0 || 0)) * left > TYRE_CLIFF[0]) now.push('worn');   // (worn out: over the cliff before the line)
      if (c.dmg > 0.45) now.push('damage');
      if (now.length) { need.push(...now); from = n0; to = Math.max(n0, Math.min(to, n0)); }
      const loss = this.pitLoss(c);
      let pos = this.mk ? 1 : null, ahead = null, gapA = Infinity, behind = null, gapB = Infinity;
      if (this.mk) for (const o of this.cars) {
        if (o === c || o.finished || dnf(o)) continue;   // (a retired car: no place to lose to it)
        const g = this.gap(c, o); if (g == null && o.dist <= c.dist) continue;   // (one behind that has not been where c was yet: no gap known)
        let h = g == null ? -1 : g;   // (o behind c by h s; negative: ahead of it)
        const owe = o.inPit ? (o.pitDone ? 0 : 0.5) : o.pitWant || (o.fuel != null && this.fuelRate && o.fuel < (end - o.dist) * o.fuelPm * 1.03) || (o.st && o.st.at && o.st.at.length) ? 1 : 0;   // (a strategy race: a stop still in a rival's plan)
        h += owe * this.pitLoss(o);   // (one that has a stop to make too: behind by it, or by what is left of it in the lane; so the place once all have stopped)
        if (h < loss) { pos++; if (loss - h < gapA) { gapA = loss - h; ahead = o; } }
        else if (h - loss < gapB) { gapB = h - loss; behind = o; }
      }
      const r = { need, cur, from: null, to: null, box: false, loss, pos, ahead, gapA: ahead ? gapA : null, behind, gapB: behind ? gapB : null, fuelLaps };
      if (!need.length) return r;
      if (to < n0) to = n0;   // (late already: the first chance)
      if (from > to) from = n0;   // (one stop is not enough: the first one now or later, up to the last lap it can wait)
      r.from = from; r.to = to; r.box = n0 === cur && (to === cur || now.length > 0);
      return r;
    }
    // LOD (a very big field, LOD.min): which cars are worked out this step (st) and over what time (dt: since the last one; pd: the time the step
    // before that covered, for what reads a car's last move: fallLast); ow: the steps since a
    // car's last one, ex: how far one between its steps has gone on since (its speed over them). Null in any other race. The player, the cars
    // on the grid, in or for the pits, falling, rolling, in the air, retired or held by the marshals: the full rate. The safety car on the
    // track (driven every step, it touches every car): the full rate within LOD.r m of it as well; the queue further back as any other far car
    // (Nürburg, 100 cars, the safety car out: as many knocks in the queue as at the full rate, at less than half the time). A car close to another
    // one lately (nr, a count of steps down from LOD.nrT, Race._pairs): near the player at the full rate as any car there; away from it
    // every LOD.kn-th step, and all such cars on the same steps (not in turn by the grid slot), so the two of a pair are worked out
    // together and touch where they are. A car that touched another lately (tc, a count of steps down from LOD.tc, set by Race._step
    // where the two of a pair overlap in their knock): the full rate, wherever it is. LOD.kn 1, LOD.tc 0 or the old knock (KC null):
    // every car close to another at the full rate, as it was till 29. 11.
    _lodPlan(dt) {
      const cars = this.cars, P = this.player, n = cars.length;
      if (LOD.off || n <= LOD.min || !P || this.remotes.length || this.timeTrial || this.pol || this.tf) { if (this._lod) this._lod.on = false; return null; }
      const L = this._lod || (this._lod = { on: false, n: 0, h: dt, st: new Uint8Array(n), dt: new Float64Array(n), owe: new Float64Array(n), ow: new Uint8Array(n), kk: new Uint8Array(n), ex: new Float64Array(n), nr: new Uint8Array(n), tc: new Uint8Array(n), pd: new Float64Array(n) });
      const was = L.on, kn = LOD.tc > 0 && KC ? LOD.kn : 1; L.n++; L.on = true; L.h = dt;
      const go = this.state === 'racing', X = this.fl && this.fl.sc && this.fl.sc.car;   // (X: the safety car on the track)
      for (let i = 0; i < n; i++) {
        const c = cars[i]; let k = 1, cm = false;   // (cm: on the steps common to the cars close to another one)
        if (go && c !== P && !c.net && !c.locked && !c.inPit && !c.pitWant && !c.pitG && !c.pitState && !c.fall && !c.air && !c.rl && (!L.nr[i] || kn > 1) && !(c.wreck && (c.wreck.dnf || c.wreck.hold > 0))) {
          const g = c.dist - P.dist, dx = c.x - P.x, dz = c.z - P.z, d2 = dx * dx + dz * dz, sx = X ? c.x - X.x : 1e9, sz = X ? c.z - X.z : 0;
          if ((g > LOD.a || g < -LOD.b) && d2 > LOD.r * LOD.r && sx * sx + sz * sz > LOD.r * LOD.r) { if (L.tc[i] && kn > 1) k = 1; else if (L.nr[i]) { k = kn; cm = true; } else k = Math.abs(g) > LOD.r2 && d2 > LOD.r2 * LOD.r2 ? LOD.k2 : LOD.k; }
        }
        L.kk[i] = k; L.owe[i] += dt;
        if (k === 1 || (cm ? L.n : L.n + c.grid) % k === 0 || L.ow[i] + 1 >= k) { L.st[i] = 1; L.pd[i] = was ? L.dt[i] : 0; L.dt[i] = L.owe[i]; L.owe[i] = 0; L.ow[i] = 0; L.ex[i] = 0; }   // (in turn by its grid slot, the cars close to another one all on the same steps; never more than k steps apart)
        else { L.st[i] = 0; L.ow[i]++; L.ex[i] = L.ow[i] * dt * c.speed; }
      }
      return L;
    }
    // LOD, for the drawing (render.js updateCars) and the replay (game.js recStep): where between its last two places (c.px .. c.x, c.ph .. c.h)
    // a car is at the moment a (0..1) through the race's last step: 1 + (the steps since its own last one + a - 1) / the steps that one covered
    // (beyond 1: on along its way, as it goes on between its steps; the touches use the same, _lodPair). A car at the full rate: a itself
    lodT(c, a) {
      const L = this._lod; if (!L || !L.on) return a;
      let i = c.grid - 1; if (this.cars[i] !== c) i = this.cars.indexOf(c); if (i < 0) return a;
      const m = L.dt[i] / L.h; return m > 1.5 || L.ow[i] ? 1 + (L.ow[i] + a - 1) / Math.max(1, m) : a;
    }
    // LOD: a pair of cars, one of them between its steps: that one where it would be by now (on along its speed and turn since its last step)
    // for the touch, then back by as much (what the touch did to it stays); no car runs into where another was a few steps ago
    _lodPair(i, j, pair, dt) {
      const L = this._lod, k = L.st[i] ? j : i, c = this.cars[k], t = L.ow[k] * dt, ox = c.vx * t, oz = c.vz * t, oh = c.w * t;
      c.x += ox; c.z += oz; c.h += oh; pair(i, j); c.x -= ox; c.z -= oz; c.h -= oh;
    }
    // the cars sorted by dist (the same order as this.cars where two are level: a stable sort of a copy), for the loops of a big field
    // (BIG_FIELD); dropped when the cars move on (the start of a step, the progress in it, rescue)
    _byDist() {
      const B = this._bpO(); if (B.bd) return B.bd;
      const cars = this.cars, I = isortIx(B.bi, cars.length, (i, j) => cars[i].dist - cars[j].dist), bd = B.bd = B.bdA; bd.length = I.length;   // (the order of the last time sorted again: a few cars swapped)
      for (let k = 0; k < I.length; k++) bd[k] = cars[I[k]];
      return bd;
    }
    _bpO() { return this._bp || (this._bp = { x: [], p: [], tw: [], bd: null, bdA: [], bi: [], oi: [] }); }   // (the big field's lists in an object: the golden references digest only the plain fields)
    // the pairs of cars close enough to touch (carCollide's reach and a margin of 2.5 m for the pushes earlier in the same loop), as i << 10 | j
    // (i < j, indices in this.cars), in the order of the loop over all pairs: a sweep along x
    _pairs(ST) {   // (ST: LOD, who is worked out this step; a car between its steps is touched where it would be by now, _lodPair: its reach so much longer, ex;
      // NR: LOD, the cars of every pair within 1 m of each other's bumper or 0.6 m of its side, more by LOD.nrV s of their speed apart (where
      // they would be by now, as _lodPair), two between their steps too: marked for LOD.nrT steps from the next one on, away from the
      // player worked out on the steps common to all the marked cars, _lodPlan)
      const cars = this.cars, n = cars.length, B0 = this._bpO(), X = B0.x, P = B0.p, M = 2.5, L = ST ? this._lod : null, E = L ? L.ex : null, NR = L ? L.nr : null;
      X.length = 0; P.length = 0; let rM = 0; if (NR) for (let i = 0; i < n; i++) { if (NR[i]) NR[i]--; if (L.tc[i]) L.tc[i]--; }   // (the marks and the touches run down)
      for (let i = 0; i < n; i++) { const c = cars[i]; if (Number.isFinite(c.x) && Number.isFinite(c.z)) X.push(i); const r = c.circles[c.circles.length - 1] + c.rad + (E ? E[i] : 0); if (r > rM) rM = r; }
      X.sort((a, b) => cars[a].x - cars[b].x);
      for (let a = 0; a < X.length; a++) {
        const i = X[a], A = cars[i], rA = A.circles[A.circles.length - 1] + A.rad + (E ? E[i] : 0), lim = rA + rM + 0.1 + M;
        for (let b = a + 1; b < X.length; b++) {
          const j = X[b], B = cars[j], dx = B.x - A.x; if (dx > lim) break;
          const R = rA + B.circles[B.circles.length - 1] + B.rad + (E ? E[j] : 0) + 0.1 + M, dz = B.z - A.z;
          if (dx * dx + dz * dz > R * R) continue;
          if (NR) {
            const ta = L.ow[i] * L.h, tb = L.ow[j] * L.h, ex = dx + (B.vx * tb - A.vx * ta), ez = dz + (B.vz * tb - A.vz * ta), ch = Math.cos(A.h), sh = Math.sin(A.h), mv = Math.hypot(B.vx - A.vx, B.vz - A.vz) * LOD.nrV;
            if (Math.abs(ex * ch + ez * sh) < (A.m.len + B.m.len) * 0.5 + 1 + mv && Math.abs(ez * ch - ex * sh) < (A.m.wid + B.m.wid) * 0.5 + 0.6 + mv) { NR[i] = LOD.nrT; NR[j] = LOD.nrT; }   // (along A and across it)
            if (!ST[i] && !ST[j]) continue;
          }
          P.push(i < j ? (i << 10) | j : (j << 10) | i);
        }
      }
      return P.sort((a, b) => a - b);
    }
    // a stop's places (step, after the order; game.js pitSwingHUD: +2 MESTI, −1 MESTO, BREZ SPREMEMBE): the player's place PSW.pre m before
    // the way in on the lap of a stop (before braking for the lane; which cars were ahead of it then) against the one once the order has
    // settled after the stop, PSW.wait s out of the lane and every rival that was in the lane with it out again (PSW.cap s at most). d: the
    // places gained (negative: lost), counted by the cars racing at both moments (gain: those ahead then and behind now, lose: the other
    // way; one retired meanwhile is neither), so not a place won from a car that fell out; pos0, pos1: the places themselves. Only a stop
    // made (the crew's work done), not a run through the lane; none once the player is over the line. In this.psw (not a plain field: not
    // in the golden references' digest): n counts the results, res is the last one. Whatever the team radio's setting
    _pitSwing() {
      const P = this.player, T = this.track, D = T.def.pit;
      if (T.open || this.timeTrial || P.net || this.cars.length < 2 || !(this.state === 'racing' || this.state === 'done')) return;
      let S = this.psw;
      if (!S) { S = { n: 0, res: null, pre: null, at: null, dE: Infinity, lane: false, stop: false, mates: null, out: -1 }; Object.defineProperty(this, 'psw', { value: S }); }
      if (P.finished || dnf(P)) { S.lane = false; S.out = -1; return; }
      const snap = () => { const m = new Map(); for (const o of this.cars) if (o !== P && !dnf(o)) m.set(o, o.pos < P.pos); return { pos: P.pos, m, dist: P.dist }; };
      if (P.inPit) {
        if (!S.lane) { S.lane = true; S.stop = false; S.mates = new Set(); S.out = -1; S.at = S.pre && P.dist - S.pre.dist < T.len / 2 ? S.pre : snap(); S.pre = null; }   // (none taken in this run-up, e.g. put back on the road in it: the place now)
        if (P.pitDone) S.stop = true;
        for (const o of this.cars) if (o !== P && o.inPit) S.mates.add(o);
        return;
      }
      if (S.lane) { S.lane = false; if (S.stop) S.out = this.time; }   // (out of the lane after a stop: settling)
      const L = T.len, dE = (((D[1] - P.dist) % L) + L) % L;   // (to the way in, along the lap)
      if (dE <= PSW.pre && S.dE > PSW.pre) S.pre = snap();   // (the run-up to the way in starts: the place)
      S.dE = dE;
      if (S.out < 0) return;
      const t = this.time - S.out;
      if (t < PSW.wait) return;
      if (t < PSW.cap) for (const o of S.mates) if (o.inPit && !o.finished && !dnf(o)) return;   // (a rival in the lane with the player: out first)
      const gain = [], lose = [];
      for (const [o, was] of S.at.m) { if (dnf(o)) continue; const now = o.pos < P.pos; if (was && !now) gain.push(o); else if (!was && now) lose.push(o); }
      S.out = -1; S.res = { d: gain.length - lose.length, pos0: S.at.pos, pos1: P.pos, gain, lose, t: this.time }; S.n++;
    }
    _tow(dt) {   // (dt: the step; none, at once: the tests' look at the wake itself)
      const cars = this.cars, T = this.track, L = T.len, lv = T.cross.length > 0, racing = this.state === 'racing' || this.state === 'done';
      // (a big field: the cars that can give a tow sorted by q.s, each car looks only 3-TOW_RNG m ahead of it, over the line on a circuit)
      let W = null;
      if (cars.length > BIG_FIELD && racing) { W = this._bpO().tw; W.length = 0; for (const o of cars) if (!o.inPit && o.x !== 1e5 && !(o.speed < 10)) W.push(o); W.sort((a, b) => a.q.s - b.q.s); }
      const ST = this._lod && this._lod.on ? this._lod.st : null, SD = ST ? this._lod.dt : null;
      for (let ci = 0; ci < cars.length; ci++) {
        const c = cars[ci]; if (ST && !ST[ci]) continue;   // (LOD: a far car between its steps, its tow as it was)
        let f = 0;
        if (racing && !c.net && !c.inPit && !c.air && c.speed > 15) for (let k = 0, k0 = W ? distFromS(W, c.q.s + 2.5) : 0, nk = W ? W.length : cars.length; k < nk; k++) {
          let o;
          if (W) { const j = k0 + k; if (j >= nk && T.open) break; o = W[j < nk ? j : j - nk]; if ((j < nk ? 0 : L) + o.q.s - c.q.s > TOW_RNG + 0.5) break; } else o = cars[k];
          if (o === c || o.inPit || o.x === 1e5 || o.speed < 10) continue;
          let g = o.q.s - c.q.s; if (!T.open) g = ((g % L) + L) % L;
          if (g < 3 || g > TOW_RNG) continue;
          const lat = Math.abs(o.q.d - c.q.d); if (lat > TOW_LAT || (lv && Math.abs((o.y || 0) - (c.y || 0)) > 3)) continue;
          f = Math.max(f, (1 - (g - 3) / (TOW_RNG - 3)) * (1 - 0.6 * lat / TOW_LAT));
        }
        if (dt != null) { f = (c.tow || 0) + (f - (c.tow || 0)) * Math.min(1, (SD ? SD[ci] : dt) / TOW_T); if (f < 1e-4) f = 0; }   // (built up and died away over TOW_T s)
        c.tow = f;
      }
    }
    _drs(c, ds, dt) {
      const Z = this.track.drs, L = this.track.len, d1 = c.dist, d0 = d1 - ds, racing = this.state === 'racing' || this.state === 'done';
      if (c.drsA == null) { c.drsA = 0; c.drs = 0; }
      const flag = this.fl && (this.fl.sc || this.fl.red || (this.fl.yel.length && this._yelAt(c.q.s)));   // (flags: no DRS under a yellow, the safety car or the red flag)
      if (c.drs && (c.inBrk > 0.2 || c.inPit || c.finished || !racing || flag)) c.drs = 0;
      if (!(ds > 0) || !racing) return;
      for (let k = 0; k < Z.length; k++) {
        const z = Z[k], lapAt = (at) => Math.floor((d1 - at) / L), crossed = (at) => lapAt(at) > Math.floor((d0 - at) / L), bit = 1 << k;
        if (crossed(z.det)) {
          const t = this.time - dt * clamp((d1 - (z.det + lapAt(z.det) * L)) / ds, 0, 1), prev = this.drsLast[k];
          if (c.lap >= 2 && !c.finished && !c.inPit && prev && prev.car !== c && t - prev.t <= 1) c.drsA |= bit; else c.drsA &= ~bit;
          this.drsLast[k] = { car: c, t };
        }
        if ((c.drsA & bit) && crossed(z.act)) { c.drsA &= ~bit; if (!c.inPit && !c.finished && !flag) { c.drs = k + 1; if (c.isPlayer) c.drsEv = 'open'; } }
        if (c.drs === k + 1 && crossed(z.end)) c.drs = 0;
      }
    }
    // TV sectors (Track.sectors): every car's time through each third of the lap, as on the timing screens. A sector is purple ('p': the best
    // of the race so far), green ('g': the car's own best) or yellow ('y': slower). c.secN: the sectors done; c.secS: when the current one
    // began (the first at the start line, c.lapStart, as the lap: the three add up to the lap time); c.secT / c.secPB: the car's last and
    // best time in each; the player's c.secEv [sector, time, colour] for the HUD. (These fields appear only on a circuit with sectors.)
    _sectors(c, ds, dt) {
      const S = this.track.sectors, L = this.track.len;
      if (c.secN == null) { c.secN = 0; c.secS = 0; c.secT = [NaN, NaN, NaN]; c.secPB = [Infinity, Infinity, Infinity]; }
      if (!(ds > 0) || this.state === 'grid') return;
      if (c.secN === 0) c.secS = c.lapStart;
      const k = c.secN % 3, lap = Math.floor(c.secN / 3), at = (k === 2 ? L : S[k + 1]) + lap * L, d1 = c.dist;   // the line that ends sector k
      if (lap >= this.laps || d1 < at || d1 - ds >= at) return;
      const t = this.time - dt * clamp((d1 - at) / ds, 0, 1), st = t - c.secS, col = st < this.secBest[k] ? 'p' : st < c.secPB[k] ? 'g' : 'y';
      c.secS = t; c.secN++; c.secT[k] = st;
      if (st < c.secPB[k]) c.secPB[k] = st;
      if (st < this.secBest[k]) this.secBest[k] = st;
      if (c.isPlayer) c.secEv = [k, st, col];
    }
    repairCar(c) {   // good as new: body, panels, lamps, glass; the renderer rebuilds the car when repairN changes (shown bit by bit over the stop before it: REPAIR)
      c.dmg = 0; c.dz = [0, 0, 0, 0]; c.dents = []; c.cd = [0, 0, 0, 0]; c.lightOut = [0, 0, 0, 0]; c.lamp1 = 0; c.glassN = 0; c.lost = {}; c.detach = []; c.winOut = [0, 0, 0, 0]; c.roofDmg = 0;
      if (c.aeroK0 != null) c.aeroK = c.aeroK0;   // (new wings)
      if (c.wreck) wreck0(c.wreck);   // (a kit vehicle: its wheels back on, no wreck to shed; a retirement stays)
      if (c.flt) { c.flt.pw = -1; c.flt.pk = 0; }   // (failures: a new tyre for a cut one)
      c.repairN = (c.repairN || 0) + 1;
    }
    // a stop's repairs as the player asked for them (c.pitPlan.fix, game.js) when not all: 'need' (Nujno) the parts lost, the wings, the lamps,
    // the glass, the bodywork down to NEED_DMG (the zones and the corners in proportion; the renderer builds the car afresh, repairN, and dents
    // it again by what is left: a dent at the middle of each side still bent); 'none' (Brez) nothing of the body. Either way a cut tyre and a
    // kit vehicle's wheels knocked off are new (the tyre men's: keepTyres changes them anyway; W.fix, the renderer puts the wheels back on)
    _mend(c, need) {
      const W = c.wreck;
      if (c.flt && c.flt.pw >= 0) { c.flt.pw = -1; c.flt.pk = 0; }
      if (W && W.wl) { for (const n of WHEELS) delete c.lost[n]; W.wl = 0; W.nL = 0; W.lt = 0; W.fix++; if (W.rule) W.rule.burn = 0; }
      if (!need) return;
      const k = c.dmg > NEED_DMG ? NEED_DMG / c.dmg : 1, M = c.m, hl = M.len * 0.5, hw = M.wid * 0.5;
      c.dmg *= k; c.roofDmg *= k; for (let i = 0; i < 4; i++) { c.dz[i] *= k; c.cd[i] *= k; }
      c.lightOut = [0, 0, 0, 0]; c.lamp1 = 0; c.glassN = 0; c.winOut = [0, 0, 0, 0]; c.lost = {}; c.detach = [];
      if (c.aeroK0 != null) c.aeroK = c.aeroK0;   // (new wings)
      if (W) wreck0(W);
      c.dents = []; [[hl * 0.85, 0], [-hl * 0.85, 0], [0, -hw], [0, hw]].forEach(([lx, lz], i) => { if (c.dz[i] > 0.03) c.dents.push({ lx, lz, amt: Math.min(0.35, c.dz[i] / 1.7) }); });   // (applyDamage's zone takes 1.7 x a knock)
      c.repairN = (c.repairN || 0) + 1;
    }

    // open road: checkpoints (split times), the finish at T.finishS; in the menu demo (noPlayer) cars that reach the top start again at the bottom.
    // Crossing times are interpolated inside the step from the distance covered in it. The lines (the checkpoints', the finish's) are crossed
    // where the car is on the road (q.s, its gantry over the road at the same s), not by c.dist: the distance run is a metre or two off
    // the road's for every car in its own way (its grid slot snapped to the road's 2 m samples; the lookup jumping a few metres round the
    // inside of a sharp corner, more than a step's 3 m the distance may move: Killar's at 1.9 km), so by c.dist a car right behind
    // another at the line could finish before it (the user's report of 15. 11. 2026 at 4.01, Killar: »v dirki pa se lepo vidi da sem zmagal«)
    _progressOpen(c, q, ds, dt) {
      const T = this.track;
      if (this.state === 'grid' || c.finished || c.parkQ || dnf(c)) return;
      const tAt = (target) => this.time - dt * (ds > 1e-9 ? clamp((c.dist - target) / ds, 0, 1) : 0);
      const g = q.s - T.startS, tG = (target) => this.time - dt * (ds > 1e-9 ? clamp((g - target) / ds, 0, 1) : 0);   // (g: where the car is, metres from the start line)
      if (c.lap === 0 && c.dist >= 0) { c.lap = 1; if (c.dist - ds < 0) c.lapStart = tAt(0); }
      // (the distance run must agree - within 30 m - so a lookup snapped to another leg of the road can not trigger anything)
      while (c.cp < T.cpS.length && g >= T.cpDist[c.cp] && c.dist >= T.cpDist[c.cp] - 30) { c.splits.push(tG(T.cpDist[c.cp])); c.cp++; c.cpEv++; }
      const atFinish = c.cp >= T.cpS.length && g >= T.raceLen && c.dist >= T.raceLen - 30 && !(this.pol && c === this.player && this.pol.goal);   // (the run from the police ends in the building at the top, not at the line)
      if (this.opts.noPlayer) { if (atFinish || q.s >= T.finishS + 5) this._queueRespawn(c); return; }
      if (atFinish) {
        const ft = tG(T.raceLen);
        c.finished = true; c.finishTime = ft; c.lapTimes = [ft]; c.lap = this.laps + 1;
        this.finishOrder.push(c); c.finishPos = this.finishOrder.length;
        c.noReverse = true;   // (the UI holds the brake after the finish: the car must stop, not back down the hill)
        // a race up the road: past the line every car pulls up in a slot of its own at the side of the road (by its place, both sides
        // in turn, 9 m apart, from 70 m past the line), clear of the ones still coming up the middle (aiControl drives it there: c.parkS, c.parkD).
        // A short road past the line (Pikes Peak's summit, ~100 m): the slots closer together, from nearer the line, so the field still fits
        // (the slots for the whole field: 13 cars as ever, a bigger one closer together still, never past the end of the road). A big field
        // whose slots on a side come closer than its longest car (Pikes Peak's summit, 22 cars; a field of long vehicles sooner): two rows a
        // side, the outer one off the asphalt as far as the barrier lets it (a wide vehicle's side no farther out than a 1.9 m car's), filled
        // from the top down (the winner in the farthest slot: nobody then drives past a parked car or across the inner row to the outer one)
        if (!this.timeTrial) { const X = this._gTl, room = T.len - 20 - T.finishS, nP = X ? Math.max(1, this._gridN - 1) : Math.max(12, this._gridN - 1), st = Math.min(9, (room - 38) / nP), a0 = X ? Math.min(70, room - nP * st) : st < 9 ? room - nP * st : nP > 12 ? Math.min(70, room - nP * st) : 70;   // (semi-trailers, _gTl: the slots for its own field, the last within the road)
          let L = 0, W = 0; if (X) { L = X.nose + X.tail; W = X.wid; } else if (nP > 12) for (const o of this.cars) { L = Math.max(L, o.m.len || 4.4); W = Math.max(W, o.m.wid || 1.9); }   // (the field's longest and widest car; a rig: its tractor's nose to its trailer's tail)
          const two = (nP > 12 || !!X) && 2 * st < L + 0.8, k = two ? Math.max(0, nP - c.finishPos + 1) : c.finishPos - 1, sd = k % 2 ? -1 : 1;
          const pi = T.idx(c.parkS = Math.min(T.len - 20, T.finishS + a0 + st * k)), bar = sd > 0 ? T.br[pi] : T.bl[pi], xw = (w) => Math.max(0, w / 2 - 0.95);   // (xw: a car wider than 1.9 m that much further in, its outer side where a 1.9 m one's is)
          const out = (w) => T.def.barrier ? Math.min(T.wAt(pi) + 1.4 - xw(w), bar - 0.4 - w / 2) : Math.min(T.wAt(pi) + 1.4, bar - 1.3) - xw(w);   // (the outer row's slot of a car w wide; def.barrier: its side 0.4 m off the barrier)
          c.parkD = sd * (two ? ((k >> 1) % 2 ? out(c.m.wid || 1.9) : Math.min(T.wAt(pi) - 1.5, out(W) - W - 0.5)) : this.tf || T.def.barrier ? out(c.m.wid || 1.9) : T.wAt(pi) - 1.5); }   // (the open road, def.barrier's run-off: off the asphalt as far as the barrier lets it, clear of the traffic; the inner row clear of the outer one's widest)
      }
    }
    _queueRespawn(c) { c.parkQ = true; c.locked = true; c.inThr = 0; c.inBrk = 1; c.inSteer = 0; this._rq.push(c); }
    // put the first waiting car on the first free spot behind the start line (no car within 9 m of it; semi-trailers in the race: _tlFree)
    _serveRespawn() {
      const T = this.track, c = this._rq[0];
      for (let g = 1; g <= 4; g++) {
        const b = this._gridBack(g), i = T.idx(T.startS - b), lat = this._gTl ? this._gridLat(g, this._gridWide()) : (g % 2 === 1 ? -1 : 1) * this._gridRoad(i, c, g);
        const x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat;
        let free = true;
        if (this._gTl) free = this._tlFree(c, T.startS - b, lat);
        else for (const o of this.cars) if (o !== c && (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < 81) { free = false; break; }
        if (!free) continue;
        this._rq.shift();
        this._placeOnGrid(c, g);
        c.parkQ = false; c.locked = false; c.stuckT = 0; c.wrongT = 0; c.aiOff = 0; c.aiT = 0; c.steer = 0;
        return;
      }
    }

    // a field with semi-trailers: car c (its trailer along the road behind it) on the road at s, lat m across, clear of every other car and
    // trailer (points along them, every ~3 m: none nearer than 3 m to one along c from its nose to its tail)
    _tlFree(c, s, lat) {
      const T = this.track, P = [], put = (x, z, h, f, r) => { const n = Math.max(1, Math.ceil((f - r) / 3)); for (let k = 0; k <= n; k++) { const a = r + (f - r) * k / n; P.push(x + Math.cos(h) * a, z + Math.sin(h) * a); } };
      for (const o of this.cars) if (o !== c) { put(o.x, o.z, o.h, o.m.len / 2, -o.m.len / 2); const L = o.tl; if (L && !L.fall) put(L.x, L.z, L.h, L.m.len / 2, -L.m.len / 2); const L2 = L && L.next; if (L2 && !L2.fall) put(L2.x, L2.z, L2.h, L2.m.len / 2, -L2.m.len / 2); }
      const back = c.m.len / 2 + (c.tl ? c.tl.back : 0), n = Math.max(1, Math.ceil((back + c.m.len / 2) / 3));
      for (let k = 0; k <= n; k++) {
        const i = T.idx(s + c.m.len / 2 - (back + c.m.len / 2) * k / n), x = T.px[i] + T.nx[i] * lat, z = T.pz[i] + T.nz[i] * lat;
        for (let j = 0; j < P.length; j += 2) if ((P[j] - x) * (P[j] - x) + (P[j + 1] - z) * (P[j + 1] - z) < 9) return false;
      }
      return true;
    }
    // a car over the edge of a drop (wallCollide, Track.dropAt): it falls down the cliff, no grip and no steering, spinning as it went over; after
    // 1.6 s it is put back on the road where it went over (rescue), badly damaged (c.falls: how many times)
    // the semi-trailers (Car.tl, tlStep): each knocks the cars (and the other trailers: kCollide / carCollide, a car to them), then its walls
    // (wallCollide over the points along its sides: over a drop's edge it is torn off and falls on its own), then on the kingpin again
    // (tlJoin: a wall's or a car's push into the tractor too). Fallen for TLK.fallT s: the tractor put back with it, as from a fall of its
    // own (Race._fall). _tlA: the cars with one ({ n: the cars when counted, a: their indices }, an object: the golden digests skip it)
    _tlStep(dt, lv) {
      const cars = this.cars, T = this.track;
      if (!this._tlA || this._tlA.n !== cars.length) { const a = []; for (let i = 0; i < cars.length; i++) if (cars[i].tl) a.push(i); this._tlA = { n: cars.length, a }; }
      const A = this._tlA.a; if (!A.length) return;
      for (let k = 0; k < A.length; k++) {
        const c = cars[A[k]], R = c.tl; if (c.net || c.fall || R.fall) continue;
        for (let j = 0; j < cars.length; j++) {
          const o = cars[j]; if (o === c || o.fall || (o.pitG && !c.pitG) || (lv && Math.abs((R.y || 0) - (o.y || 0)) >= 3)) continue;
          carCollide(R, o);
          if (o.tl && j > A[k] && !o.tl.fall && !o.net) carCollide(R, o.tl);
          if (o.tl && o.tl.next && j > A[k] && !o.tl.next.fall && !o.net) carCollide(R, o.tl.next);   // (a road train's second tank, tlChain)
        }
        const R2 = R.next; if (!R2 || R2.fall) continue;   // (the road train's second tank: the cars, the other trailers)
        for (let j = 0; j < cars.length; j++) {
          const o = cars[j]; if (o === c || o.fall || (o.pitG && !c.pitG) || (lv && Math.abs((R2.y || 0) - (o.y || 0)) >= 3)) continue;
          carCollide(R2, o);
          const L = o.tl; if (L && j > A[k] && !o.net) { if (!L.fall) carCollide(R2, L); if (L.next && !L.next.fall) carCollide(R2, L.next); }
        }
      }
      for (let k = 0; k < A.length; k++) {
        const c = cars[A[k]], R = c.tl; if (c.net || c.fall || R.fall) continue;
        wallCollide(R, T, true, this, dt); if (R.rl) R.rl = null;
        if (R.fall) { R.torn = 1; R.vy = Math.max(0, R.vy || 0); if (c.dmgMode) applyDamage(c, 0.04, -c.m.len * 0.4, 0); if (R.next && !R.next.fall) { R.next.fall = { t: 0 }; R.next.vy = R.vy; } continue; }   // (over the edge: torn off the kingpin, a jerk at the tractor's tail; the second tank with it)
        tlJoin(c, R, dt);
        const R2 = R.next; if (!R2 || R2.fall) continue;   // (the second tank: back on the dolly where the first one is now, its walls, on the dolly again)
        tlSnap(R, R2);
        wallCollide(R2, T, true, this, dt); if (R2.rl) R2.rl = null;
        if (R2.fall) { R2.torn = 1; R2.vy = Math.max(0, R2.vy || 0); continue; }
        tlJoin(R, R2, dt);
      }
      for (let k = 0; k < A.length; k++) { const c = cars[A[k]], R = c.tl; if (R.fall && !c.fall && R.fall.t >= TLK.fallT) { c.falls = (c.falls || 0) + 1; applyDamage(c, 0.2); this.rescue(c); } else if (R.next && R.next.fall && !R.fall && !c.fall && R.next.fall.t >= TLK.fallT) { c.falls = (c.falls || 0) + 1; applyDamage(c, 0.2); this.rescue(c); } }
      for (let k = 0; k < A.length; k++) {   // its knocks the tractor's (the game's sounds and the renderer's sparks read the race's cars; the trailer's own cleared), its speed (the traffic)
        const c = cars[A[k]], R = c.tl; if (c.net) continue;
        if (R.hitWall > c.hitWall) c.hitWall = R.hitWall; if (R.hitCar > c.hitCar) c.hitCar = R.hitCar;
        if (R.fxWall > (c.fxWall || 0)) { c.fxWall = R.fxWall; c.wallX = R.wallX; c.wallZ = R.wallZ; }
        if (R.fxCar > (c.fxCar || 0)) { c.fxCar = R.fxCar; fxKFrom(c, R); c.contactX = R.contactX; c.contactZ = R.contactZ; if (R.fxQ) c.fxQ = R.fxQ; }
        R.hitWall = R.hitCar = R.fxWall = R.fxCar = R.fxQ = 0; _fxK.delete(R); R.speed = Math.hypot(R.vx, R.vz);
        const R2 = R.next; if (!R2) continue;   // (the second tank's knocks the tractor's too)
        if (R2.hitWall > c.hitWall) c.hitWall = R2.hitWall; if (R2.hitCar > c.hitCar) c.hitCar = R2.hitCar;
        if (R2.fxWall > (c.fxWall || 0)) { c.fxWall = R2.fxWall; c.wallX = R2.wallX; c.wallZ = R2.wallZ; }
        if (R2.fxCar > (c.fxCar || 0)) { c.fxCar = R2.fxCar; fxKFrom(c, R2); c.contactX = R2.contactX; c.contactZ = R2.contactZ; if (R2.fxQ) c.fxQ = R2.fxQ; }
        R2.hitWall = R2.hitCar = R2.fxWall = R2.fxCar = R2.fxQ = 0; _fxK.delete(R2); R2.speed = Math.hypot(R2.vx, R2.vz);
      }
    }
    _fall(c, dt) {
      const F = c.fall; F.t += dt;
      if (this.track.floor && !c.tl) { fallBody(this, c, F, dt); return; }   // (the ground beyond the edge is known: it tumbles down it as a body, FALL)
      c.px = c.x; c.pz = c.z; c.ph = c.h; c.py = c.y;
      c.vy -= JUMP_G * dt; c.y += c.vy * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.h += c.w * dt;
      const k = Math.max(0, 1 - 0.35 * dt); c.vx *= k; c.vz *= k; c.roadY = c.y;
      if (this.track.floor) this._land(c, F, dt);
      if (c.tl) { if (!c.tl.fall) { c.tl.fall = { t: 0 }; c.tl.vy = c.vy; } tlFly(c.tl, dt); const R2 = c.tl.next; if (R2) { if (!R2.fall) { R2.fall = { t: 0 }; R2.vy = c.vy; } tlFly(R2, dt); }   // (its semi-trailer falls with it; a road train's second tank too)
        if (this.track.floor) for (let L = c.tl; L; L = L.next) if (this.track.floorAt(L.x, L.z, _fl) && L.y < _fl.h) { const e = _fl.h - L.y; L.y += e; L.yA += e; L.yK += e; if (L.vy < 0) L.vy = 0; } }   // (on the slope with it, not under it)
      if (F.t >= 1.6) { c.fall = null; c.air = 0; c.vy = 0; c.falls = (c.falls || 0) + 1; applyDamage(c, 0.32); this.rescue(c); }
    }
    // a falling car on the drawn ground (Track.floor: Killar; the user's report of 9. 11. 2026 at ~23.48: over the edge the car fell into the slope and
    // was gone): a ball of FLOOR_R round its middle, FLOOR_R above its wheels, pushed out of the slope along its normal, its speed into the slope gone
    // and the rest rubbed off (it slides down the slope, drawn on it, as far as a steep one lets it); its first touch ends the fall FLOOR_T s later
    // at the latest (put back on the road where it went over, as ever). Where the floor has no cell, it falls free
    _land(c, F, dt) {
      const G = _fl; if (!this.track.floorAt(c.x, c.z, G)) return;
      const l = Math.hypot(G.gx, 1, G.gz), nx = -G.gx / l, ny = 1 / l, nz = -G.gz / l, d = (c.y + FLOOR_R - G.h) * ny;   // (d: the ball's middle from the slope's plane)
      if (d >= FLOOR_R) return;
      const p = FLOOR_R - d; c.x += nx * p; c.y += ny * p; c.z += nz * p; c.roadY = c.y;
      const vn = c.vx * nx + c.vy * ny + c.vz * nz; if (vn < 0) { c.vx -= vn * nx; c.vy -= vn * ny; c.vz -= vn * nz; }
      const r = Math.max(0, 1 - 2.5 * dt); c.vx *= r; c.vy *= r; c.vz *= r; c.w *= r;
      if (!F.land) { F.land = 1; F.t = Math.max(F.t, 1.6 - FLOOR_T); }
    }
    // a road with no barriers (def.unfenced, Track.unf = [reach, time]; wallCollide holds no car at the sides but at a fence's standing panels,
    // Track.fence), every step after the walls: a
    // car whose middle is past the edge of a drop or of a bridge's deck (Track.fallAt) goes over it, fast or at a crawl (Race._fall: it falls,
    // then it is put back on the road where it went over, damaged); one whose middle has been more than reach metres from the road's edge
    // (def.halfWidth; Killar: 10 m, the user's decision of 9. 11. 2026 between ~18.10 and ~18.20: the verge, the ditch, the slope and the trees
    // first; a steep cut's rock or a house's wall stops it before that, Track.rock) for time seconds is put back on the road where it is (rescue: on the line, its nose along the road, no damage); closer, stuck,
    // the player's own button puts it back (↺). A fence (Track.fence) holds it on its side (wallCollide) until it breaks. c.offT: how long
    // it has been out there; c.offN: how many times it was put back (game.js: the player's message)
    _offRoad(c, dt) {
      const T = this.track, q = T.query(c.x, c.z, c.q.i, _oq);
      if (!(q.i >= 0) || q.k >= 0) return;
      const sd = q.d > 0 ? 1 : -1, ex = sd > 0 ? q.d - q.br : -q.d - q.bl;
      if (ex > 0 && T.fallAt[sd > 0 ? 1 : 0][q.i]) { const nx = -sd * q.nx, nz = -sd * q.nz; overEdge(c, nx, nz, -(c.vx * nx + c.vz * nz)); c.offT = 0; return; }
      if (Math.abs(q.d) - T.w > T.unf[0]) { c.offT = (c.offT || 0) + dt; if (c.offT >= T.unf[1]) { c.offT = 0; c.offN = (c.offN || 0) + 1; this.rescue(c); } }
      else if (c.offT) c.offT = 0;
    }
    // when a car was last put somewhere else at once (rescue, the marshals' refit beside the road): the replay's recording marks it (game.js
    // recStep), so Orodje za napake does not take it for a jump. A Map, not a car's own number: the race's state as it was (tests/golden)
    putBack(c) { (this.putT || (this.putT = new Map())).set(c, this.time); }
    rescue(c) {
      const T = this.track; if (this._bp) this._bp.bd = null;
      if (c.ty && !c.isPlayer) c.pitWant = false;   // (an AI car in for tyres: it tries again from the next lap)
      if (c.fall) { c.fall = null; c.air = 0; c.vy = 0; }   // (put back while falling off a drop)
      if (c.rl) c.rl = undefined;   // (Razbijanje · nov način: put back while rolling over: on its wheels)
      const s = c.q.s, s0d = c.q.d || 0;
      let i = T.idx(s);
      if (T.open) i = clamp(i, 3, T.N - 4);   // not into the wall at an end of the road
      const off = T.rl[i] * 0.5;
      c.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) { c.y = c.py = T.hy[i]; if (T.open) c.roadY = c.y; }
      c.locked = false;
      c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s;
      if (T.open && Number.isFinite(s) && Number.isFinite(c.dist)) c.dist += c.q.s - s;   // open road: the distance follows the car back to the sample (checkpoints / finish stay exact)
      c.stuckT = 0; c.wrongT = 0; c.rescued = 1.2; this.putBack(c); c.inPit = false; c.pitState = null; c.pitDone = false; if (c.pitG) { c.pitG = false; c.pitGT = 0; }   // (back on the circuit, not in the pit lane)
      // a breakable vehicle on a track without pits: the marshals put its lost wheels back on, beside the road (off its side's edge, clear of
      // the barrier); it stands for the 6 s that takes (Race._wreckStep), then drives back on. W.fix counts the refits (a partial repair:
      // repairN stays, the renderer's and the commentator's lost-wheel latches follow W.fix)
      const W = c.wreck, fix = !!(W && W.wl && !W.dnf && !W.rule && (!T.def.pit || this.opts.noPlayer));   // (the demo: with pits too; the wheel rule's car: never)
      if (fix) {
        if (c.flt && c.flt.pw >= 0 && W.wl & (1 << c.flt.pw)) { c.flt.pw = -1; c.flt.pk = 0; }   // (failures: a cut tyre that came off with its wheel: a new one)
        for (const n of WHEELS) delete c.lost[n]; W.wl = 0; W.nL = 0; W.lt = 0; W.hold = 6; W.fix++;
        const sd = s0d >= 0 ? 1 : -1, room = (sd > 0 ? c.q.br : c.q.bl) - c.m.wid * 0.5 - 0.4, d = sd * clamp(T.w + 2, T.w * 0.6, Math.max(T.w * 0.6, room)) - off;
        c.x += T.nx[i] * d; c.z += T.nz[i] * d; c.px = c.x; c.pz = c.z; c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s;
      }
      const v = fix || (W && W.rule && W.nL) || (T.open && T.len - c.q.s < 25) ? 0 : 8;   // (near the top end of an open road: standing, not off into the end wall)
      c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v;
      if (c.tl) tlPlace(c, T);   // (its semi-trailer on the kingpin again, along the road behind it)
    }
    // a car out of the race (Odstop): an AI car that can not race on (see _wreckStep), or the player pressing Odstopi (game.js; any car).
    // It pulls off onto a run-off (_retireSide) and stops there (retireControl); it never finishes: behind every running car in the order,
    // a DNF at the end of the results (estimateResults: dnf); the flags see it as a stopped car for 30 s and until it stands where it may
    // (retiredOff; the marshals see to that, see _wreckStep)
    retire(c) {
      const W = c.wreck || (c.wreck = wreck0({}));
      if (W.dnf || c.finished || c.net) return;
      W.dnf = true; W.dnfT = this.time; W.side = this._retireSide(c); W.stop = false; W.hold = 0; W.cr = 0; W.fin = null;
      if (c.pitWant) c.pitWant = false;
    }
    // the run-off a retired car pulls onto, by the room over its next 150 m (along its nose; from where it can be over: 1.5 s at its speed,
    // 30 m at most): on each side the first spot where it could stand (standQ) and how well. Its own side (the one it is on, 1.5 m or more
    // from the middle) unless the other side's spot is better (clear of the asphalt where its own is at the barrier, or none on its own) or
    // as good and over 60 m nearer; from the middle of the road the better one (a tie: the side with more room here). Spa's Kemmel straight:
    // 1.5 m to the barrier on the right for 500 m, so a car retiring on the right crosses to the left
    _retireSide(c) {
      const T = this.track, q = c.q, hw = c.m.wid * 0.5;
      if (!q || !(q.i >= 0) || !Number.isFinite(q.s + q.d)) return 1;
      const dir = Math.cos(c.h) * q.tx + Math.sin(c.h) * q.tz < 0 ? -1 : 1, m0 = Math.min(30, Math.max(0, c.vl) * 1.5), L = T.len;
      const spot = (sd) => {   // [how well, how far]
        for (let x = m0; x <= 150; x += 3) {
          let s = q.s + dir * x; if (T.open) { if (s < 0 || s > L) break; } else s = ((s % L) + L) % L;
          const k = standQ(T, s, T.idx(s), sd, hw); if (k) return [k, x];
        }
        return [0, Infinity];
      };
      const R = spot(1), Lf = spot(-1), better = (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] < b[1] - 60);
      const own = Math.abs(q.d) > 1.5 ? Math.sign(q.d) : 0;
      if (own) return better(own > 0 ? Lf : R, own > 0 ? R : Lf) ? -own : own;
      return better(R, Lf) ? 1 : better(Lf, R) ? -1 : q.br >= q.bl ? 1 : -1;
    }
    isOut(c) { return c.finished || dnf(c); }   // (a race is over when every car is: finished or retired)
    // a breakable vehicle every step (before the cars move): a wreck sheds its next part every 0.4 s (wreckCheck); an AI car with two wheels
    // gone at once can not race on: it retires (not on its way into the pits or in the lane: the crew puts them back on), then pulls off
    // (retireControl). Destroyed at dmg 1 it limps on, as every car does (retiring each one the AI's contacts take to 100 % emptied a
    // one-make field: 3-8 cars a lap on the Nordschleife; tests/fleet.test.js keeps count). One waiting for the marshals stands (hold);
    // an AI car with a wheel off on a track without pits is rescued after 1.5 s (rescue: the marshals refit it; with pits and tyres it goes
    // in for a new one, see step). A retired car the marshals move (_parkRetired) when it has crawled 8 s short of the run-off, stood 8 s
    // where it may not (knocked back onto the asphalt, in the way into the pits; not where they put it for want of a better spot, wreck.fin,
    // unless knocked off it), or not got off the line 30 s after retiring. A race with no player (the title screen's demo, never over) has
    // no retirements: the marshals refit the wheels wherever it runs
    _wreckStep(c, dt) {
      const W = c.wreck, T = this.track;
      if (W.seq) {
        if (W.at == null) W.at = this.time;
        while (W.seq.length && c.lost[W.seq[0]]) W.seq.shift();   // (knocked off meanwhile)
        if ((W.st -= dt) <= 0 && W.seq.length) { const n = W.seq.shift(); detachPart(c, n); W.st = 0.4; }
      }
      if (W.nL) W.lt += dt;
      const Q = W.rule;   // the wheel rule (wheelRule): a wheel gone, the car stops at once (2.5 a second of its speed lost, as well as the
      // brakes and the hubs on the road), there it retires and the game is over
      if (Q && !W.dnf && !c.finished && W.nL && !c.rl && !c.fall) {   // (rolling over, Razbijanje, or falling off a drop: once it is back on the road)
        parkBrake(c); const k = Math.max(0, 1 - 2.5 * dt); c.vx *= k; c.vz *= k; c.w *= k;
        if (c.speed < 0.5) { c.vx = c.vz = c.w = 0; this.retire(c); W.stop = true; Q.over = true; }
      }
      const racing = this.state === 'racing';
      if (!W.dnf && !c.isPlayer && kitParts(c.m) && !c.finished && racing && W.nL >= 2 && !c.pitWant && !c.inPit && !this.opts.noPlayer) this.retire(c);
      if (W.dnf) {
        if (!W.stop) retireControl(c, this, dt);
        else {
          parkBrake(c); if (W.fin && Math.hypot(c.x - W.fin[0], c.z - W.fin[1]) > 1) W.fin = null;
          W.cr = W.fin || retiredOff(T, c, -0.2) ? 0 : W.cr + dt;
        }
        if (W.cr > 8 || (!W.stop && this.time - W.dnfT > 30)) this._parkRetired(c);
        return;
      }
      if (W.hold > 0) { W.hold -= dt; parkBrake(c); c.stuckT = 0; return; }
      if (W.nL && !c.isPlayer && (!T.def.pit || this.opts.noPlayer) && !c.finished && racing && W.lt > 1.5 && !(c.fall && c.fall.b)) this.rescue(c);   // (a body falling down a slope, fallBody: when it lies)
    }
    // the marshals put a retired car where it may stand (standQ; retiredOff holds there), as retireControl parks it (its centre T.w + hw +
    // 1.6 m out, or 0.4 m short of the barrier): the nearest spot from where it is, on along the road (3 m at a time, up to 1 km), on
    // either side, clear of the other retired cars on that side and of the way into the pits; its own side and clear of the asphalt
    // preferred (a spot on the other side counts as 100 m further, one at the barrier with some of the car on the asphalt as 150 m). No
    // such spot: the free one with the most room, and there it stays (wreck.fin: where they put it; not moved again unless knocked off
    // it). It stands there (wreck.stop) on the side used (wreck.side)
    _parkRetired(c) {
      const T = this.track, W = c.wreck, own = W.side || 1, hw = c.m.wid * 0.5, L = T.len;
      const gap = (a, b) => { let d = a - b; if (!T.open) { d = ((d % L) + L) % L; if (d > L / 2) d -= L; } return Math.abs(d); };
      const free = (s, sd) => { for (const o of this.cars) if (o !== c && dnf(o) && o.wreck.side === sd && gap(s, o.q.s) < (c.m.len + o.m.len) / 2 + 1.5) return false; return true; };
      let best = null, bestC = Infinity, fb = null, fbR = -Infinity;
      for (let k = 0; k <= 333 && 3 * k < bestC; k++) {
        let s = c.q.s + 3 * k; if (T.open) { if (s > T.len - 30) break; } else s = ((s % L) + L) % L;
        const i = T.idx(s);
        for (const sd of [own, -own]) {
          if (!free(s, sd)) continue;
          const g = standQ(T, s, i, sd, hw), cost = 3 * k + (sd === own ? 0 : 100) + (g === 2 ? 0 : 150), pz = sd > 0 && T.def.pit ? T.pitAt(s) : null;
          if (g && cost < bestC) { bestC = cost; best = [s, sd]; }
          else if (!g && !(pz && pz.gap) && (sd > 0 ? T.br[i] : T.bl[i]) > fbR) { fbR = sd > 0 ? T.br[i] : T.bl[i]; fb = [s, sd]; }
        }
      }
      const [s, sd] = best || fb || [c.q.s, own], i = T.idx(s), d = sd * Math.max(T.w * 0.4, Math.min(T.w + hw + 1.6, (sd > 0 ? T.br[i] : T.bl[i]) - hw - 0.4));
      W.side = sd;
      c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); if (T.hasElev) c.y = c.py = T.hy[i]; this.putBack(c);   // (put somewhere else at once, as by rescue: the replay's recording)
      c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s;
      W.stop = true; W.cr = 0; parkBrake(c);
      W.fin = retiredOff(T, c, -0.2) ? null : [c.x, c.z];
    }

    // estimated finish times for unfinished cars (for results)
    estimateResults() {
      const T = this.track, res = [];
      const done = this.finishOrder.slice();
      const rest = this.cars.filter(c => !c.finished && !dnf(c)).sort((a, b) => b.dist - a.dist);
      const pen = (c) => ((c.fl && c.fl.pen) || 0) + (c.tfPen || 0);   // (flags, the open road's duel: time penalties)
      for (const c of done) res.push({ car: c, time: c.finishTime + pen(c), est: false, pen: pen(c) });
      for (const c of rest) {
        const remain = Math.max(0, (T.open ? T.raceLen : this.laps * T.len) - c.dist);
        const avg = c.dist > 50 ? c.dist / Math.max(1, this.time) : 30;
        const t = this.time + remain / Math.max(15, avg) + pen(c);
        res.push({ car: c, time: t, est: true, pen: pen(c) });
      }
      res.sort((a, b) => a.time - b.time);
      for (const c of this.cars.filter(dnf).sort((a, b) => b.dist - a.dist)) res.push({ car: c, time: Infinity, est: true, pen: pen(c), dnf: true });   // (retired: Odstop, the furthest first)
      return res;
    }
  }

  /* ---------------------------------------------------------------------
     CHAMPIONSHIP (prvenstvo): a series of races on several circuits. Points by the finishing order (25, 18, 15, 12, 10, 8, 6, 4, 2, 1
     for the first ten, as in Formula 1); the standings by points, a tie by more wins, then more second places and so on. The
     AI drivers are the same in every round (aiDriver). A round = { track, order: [driver key, ...] (the winner first) }; the
     player's key is PLAYER_KEY, an AI driver's key its name. The game keeps the rounds driven so far (and the difficulty).
     --------------------------------------------------------------------- */
  const CHAMP_PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], PLAYER_KEY = 'TI';
  const CHAMPS = [
    { id: 'domaci', name: 'Domači pokal', desc: 'Tri kratke proge za začetek: jezero, mesto in makadam.', tracks: ['jezero', 'gora', 'riviera'],
      en: { name: 'Home Cup', desc: 'Three short tracks to begin with: a lake, a town and gravel.' } },
    { id: 'superstars', name: 'Kratke proge', desc: 'Kratke proge z boksi in Monako.', tracks: ['gozd', 'toskana', 'grom', 'monaco'],
      en: { name: 'Short tracks', desc: 'Short tracks with pits, and Monaco.' } },
    { id: 'legende', name: 'Legende', desc: 'Pet slavnih prog v pravem merilu: Bathurst, Spa, Štajerska, Suzuka in Nürburg.', tracks: ['bathurst', 'spa', 'rbring', 'suzuka', 'nring'],
      en: { name: 'Legends', desc: 'Five famous tracks at full scale: Bathurst, Spa, Styria, Suzuka and Nürburg.' } },
    { id: 'veliko', name: 'Veliko prvenstvo', desc: 'Vse krožne proge igre, ena za drugo.', tracks: TRACKS.filter(d => !d.timeTrial && !d.open).map(d => d.id),
      en: { name: 'Grand Championship', desc: 'All the circuits of the game, one after another.' } },
  ];
  const champPoints = (pos) => CHAMP_PTS[pos - 1] || 0;   // (pos 1 = the winner)
  // the standings after the given rounds: [{ key, pts, wins, places: [firsts, seconds, ...], last: the place in the latest round }], leader first
  function champTable(keys, rounds) {
    const n = keys.length, row = new Map(keys.map(k => [k, { key: k, pts: 0, wins: 0, places: new Array(n).fill(0), last: 0 }]));
    for (const r of rounds) r.order.forEach((k, i) => { const e = row.get(k); if (!e) return; e.pts += champPoints(i + 1); if (i === 0) e.wins++; if (i < n) e.places[i]++; e.last = i + 1; });
    const t = [...row.values()];
    t.sort((a, b) => { if (b.pts !== a.pts) return b.pts - a.pts; for (let i = 0; i < n; i++) if (b.places[i] !== a.places[i]) return b.places[i] - a.places[i]; return keys.indexOf(a.key) - keys.indexOf(b.key); });
    return t;
  }
  // every driver of a championship: the player first, then the AI drivers of a race with nAI of them (in grid order)
  const champKeys = (nAI) => [PLAYER_KEY].concat(Array.from({ length: nAI }, (_, k) => aiDriver(k).name));

  /* ---------------------------------------------------------------------
     CAREER (kariera): prize money from races buys cars and upgrades. Start with 10 000 coins and the PICO TURBO. The prices are real ones
     (1 coin = 1 EUR; the user's choice 3. 11. 2026, nacrti/odlocitve.md): a car what such a car costs new (a classic: one kept well; a
     vehicle not in the table: its def's price). The prize by the finishing place (the winner 15 000, the last of 13 750; in a bigger
     field the 13th and later 750), more for a longer race (by the distance: a 2 km race 0.6x, 8 km 1x, up to 2.5x) and a harder field
     (0.7x easy, 1.4x hard); the fastest lap of the race 1250 more, pole in qualifying 2500; the championship: 50 000 for the title,
     25 000 / 15 000 for second / third (x the difficulty); a time trial: a medal (gold 12 500, silver 7500, bronze 3750) or a personal
     best (5000), else 1250 for getting there. Every prize grows with the value of the car it is won in (careerCarK: x the root of its
     price / 50 000, 1x to 5x). Prices: the cars below, an upgrade level 4000, 7000 or 12 000 (the level after the one bought; the stock
     parts are free)
     --------------------------------------------------------------------- */
  const CAREER = {
    start: 10000, car0: 'pico',
    car: { pico: 48000, p206: 36000, kaze: 62000, muscle: 68000, strega: 95000, vortex: 78000, truck: 350000, rally: 400000, ev: 160000, formula: 650000, lm: 600000,
      miska: 35000, kolibri: 12000, raketa: 22000, levs: 36000, levk: 40000, lisica: 18000, sokol: 65000, panter: 125000, jelen: 280000, modras: 260000, perun: 500000,
      skorpijon: 1400000, jastreb: 130000, gad: 190000, blisk: 450000, lev: 800000, zmaj: 1200000, hrosc: 28000, medved: 190000, gozdar: 300000, pescenjak: 500000,
      mravlja: 7500, kozorog: 140000, strelica: 350000, tornado: 400000, bizon: 500000, tiger: 550000, titan: 500000, kamen: 800000, cisterna: 850000, zrcalni: 1000000, jezek: 35000, predsednik: 150000,
      goljat: 300000, superkombi: 450000 },
    upg: [0, 4000, 7000, 12000],
    place: [15000, 11250, 8750, 7000, 5750, 4750, 4000, 3250, 2750, 2250, 1750, 1250, 750],
    diff: [0.7, 1, 1.4, 1.8], champ: [50000, 25000, 15000], medal: { gold: 12500, silver: 7500, bronze: 3750 }, pb: 5000, finishTT: 1250, fastest: 1250, pole: 2500,
  };
  // a prize's factor for the car it is won in: the root of its price / 50 000, from 1x (a 50 000 car and cheaper) to 5x (1 250 000 and dearer)
  const careerCarK = (id) => clamp(Math.sqrt((CAREER.car[id] || 0) / 50000), 1, 5);
  // prize money for a race: pos (1 = the winner), n cars (up to 13: the places spread over the table, the last 750; more: the table by the
  // place, from the 13th on 750), the race distance in m, the difficulty (0..3: super težka pays most, the police run's hardest; a race
  // itself drives it as težka), the car it is won in (its id: careerCarK; none: 1x); rounded to 50
  function careerPrize(pos, n, dist, diff, car) {
    const k = clamp(dist / 8000, 0.6, 2.5) * (CAREER.diff[diff] || 1) * (car ? careerCarK(car) : 1), P = CAREER.place, i = n > P.length ? pos - 1 : Math.round((pos - 1) * (P.length - 1) / Math.max(1, n - 1));   // (a field of more than 13: by the place itself, the 13th and later the last)
    return Math.round(P[clamp(i, 0, P.length - 1)] * k / 50) * 50;
  }
  // the price of an upgrade from level `from` to level `to` (the levels in between too)
  const careerUpgPrice = (from, to) => { let p = 0; for (let l = from + 1; l <= to; l++) p += CAREER.upg[l] || 0; return p; };

  // the stat bars (1..10) a vehicle's physics give (every registered vehicle's own bars are these +-1: tests/fleet.test.js). Moč: the
  // engine, a little its power-to-weight; Oprijem: the tyres (amax), the wings' grip at ~120 km/h on top; Lahkost: the mass; Drift: the
  // drive-type layer's power rotation, less grip (bigger slides), the slides' time constant, the wheelspin. Fitted on the 11 models above:
  // each bar within 1 of the hand-made one, all but the rally car's drift (9 by design: the formula gives it 5)
  function statsOf(M) {
    const a = (ARC[M.id] || ARC.kaze).amax, P = CSP[M.id] || CSP.kaze, r = (v) => clamp(Math.round(v), 1, 10);
    return {
      power: r(-27.5 + 5 * Math.log(M.kw) + 1.25 * Math.log(M.kw * 1000 / M.mass)),
      grip: r(6.5 + 17 * (a * (1 + (M.aero || 0) * 1111) - 1.72)),
      weight: r(10 - 10.5 * Math.pow(Math.max(0, Math.log(M.mass / 760)), 1.7)),
      drift: r(2.75 + 38 * P.pwr + 11 * (1.9 - a) + 2 * ((P.tv || 1) - 1) + 0.25 * Math.log(M.spinK || 1)),
    };
  }

  // a total wreck at once, the same every time (tests, the renderer's checks): hits at the four corners, the nose, the tail and both sides
  // until the car is destroyed: dmg 1, every zone and corner at the top, every part of its table off (the wheels only with damage on,
  // dmgMode 2) and a kit vehicle's wreck sequence done. No random numbers; the parts go onto c.detach (Race.step makes them debris). A car
  // with damage off (dmgMode 0) stays whole
  function wreckCar(c) {
    const hl = c.m.len * 0.5, hw = c.m.wid * 0.5, pts = [[hl, -hw], [hl, hw], [-hl, -hw], [-hl, hw], [hl, 0], [-hl, 0], [0, -hw], [0, hw]];
    const W = c.wreck, PT = partsOf(c.m), Q = W && W.rule; if (Q) W.rule = null;   // (the wheel rule's random wheels: not here, the same every time)
    for (let n = 0; n < 16 && c.dmgMode && (c.dmg < 1 || Math.min(...c.dz, ...c.cd) < 1); n++) for (const [x, z] of pts) applyDamage(c, 0.25, x, z);
    if (W && W.seq) while (W.seq.length) { const n = W.seq.shift(); if (!c.lost[n] && PT[n]) detachPart(c, n, PT[n]); }
    if (Q) { W.rule = Q; if (W.nL) ruleFire(Q, 2); }   // (the wheel rule's car wrecked, its wheels gone: the whole car on fire at once, as a hard hit's)
    return c;
  }

  /* ---------------------------------------------------------------------
     VEHICLE REGISTRY: js/cars/<id>.js, one file per vehicle, loaded before this file (as the tracks: index.html lists them after the
     track files, in registration order). Each pushes one def onto VEHICLE_DEFS (the template: any of them): its physics, grip (ARC),
     drive-type layer (CSP), stat bars, career price, Pikes Peak class, AI field, sound preset, handling targets (expect: the fleet test),
     part table and render look. A valid def becomes a model appended to MODELS (kit: true; MODELS[0..10] never move, the registration
     order is append-only: a shipped vehicle is retired, never removed), with Tmax as the loop at the models computes it, its ARC and CSP
     entries, its career price and its expanded part table. An invalid one is skipped with a console warning and listed in DEFS_SKIPPED
     (the fleet test fails on any). A patch def ({ id, patch: true, ... }) attaches fields to a vehicle already registered, one of the 11
     included (its look, its part table, its field ...): cat, ord, desc, stats, price, pk, field, fieldN, fill, snd, expect, partNames, parts,
     glb, credit, retired, look, tank (the fuel it carries full, kg: fuelTank), mounts (where the garage's parts go on it, js/deli.js).
     --------------------------------------------------------------------- */
  const DEFS = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).slice(), DEFS_SKIPPED = [];
  const DRIVES = ['FR', 'FF', 'MR', 'AWD', 'RR'], PK_IDS = ['ta1', 'ppo', 'open', 'unl'];
  const BODY_KEYS = ['coupe', 'sedan', 'hatch', 'wedge', 'rally', 'formula', 'lm', 'muscle', 'ev', 'truck'];   // (the renderer's body names: no vehicle's id)
  const PHYS_REQ = ['mass', 'a', 'b', 'kI', 'kw', 'redline', 'idle', 'gears', 'final', 'rw', 'cDrag', 'len', 'wid', 'steerMax'];
  const PHYS_OPT = { tracK: [0.2, 3], brakeK: [0.2, 3], spinK: [0.02, 3], aero: [0, 0.0005], loose: [0.2, 2], looseDrag: [0.1, 2], landV: [3, 40], landK: [0, 2], ev: null, sway: [0, 4],
    dmgK: [0.3, 2], knockK: [0.1, 1], roof0: [0, 0.9], vLim: [20, 400], aiGap: [2, 10], aiPass: [2, 8], aiEdge: [0.5, 4], aiLat: [1, 8], aiFol: [1, 6], circ: [3, 9] };
  const DEF_REQ = ['id', 'name', 'cat', 'drive', 'desc', 'phys', 'arc', 'csp', 'stats', 'price', 'pk', 'snd', 'parts'];
  const DEF_OPT = ['ord', 'field', 'fieldN', 'fill', 'num', 'expect', 'partNames', 'glb', 'credit', 'retired', 'look', 'tank', 'mounts', 'trailer', 'traffic'];
  const PATCH_KEYS = ['cat', 'ord', 'desc', 'stats', 'price', 'pk', 'field', 'fieldN', 'fill', 'snd', 'expect', 'partNames', 'parts', 'glb', 'credit', 'retired', 'look', 'tank', 'mounts'];
  const isNum = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  // the checks of a def's fields ('' when fine); a patch def's fields get the same
  const DEF_CHECK = {
    name: (v) => typeof v === 'string' && v.length >= 1 && v.length <= 18 ? '' : 'name: 1-18 characters',
    cat: (v) => CATS.some(c => c.id === v) ? '' : 'cat not one of ' + CATS.map(c => c.id).join(' '),
    ord: (v) => isNum(v, -1e6, 1e6) ? '' : 'ord not a number',
    drive: (v) => DRIVES.indexOf(v) >= 0 ? '' : 'drive not one of ' + DRIVES.join(' '),
    desc: (v) => typeof v === 'string' && v.length >= 1 && v.length <= 90 && !/\d\s*(kW|KM|kg)\b/.test(v) ? '' : 'desc: 1-90 characters, no kW / KM / kg (the game adds them)',
    stats: (v) => isObj(v) && ['power', 'grip', 'weight', 'drift'].every(k => isNum(v[k], 0, 10)) && Object.keys(v).length === 4 ? '' : 'stats: { power, grip, weight, drift } 0..10',
    price: (v) => Number.isInteger(v) && v >= 0 && v <= 1e7 ? '' : 'price not a whole number of euros',
    pk: (v) => PK_IDS.indexOf(v) >= 0 ? '' : 'pk not one of ' + PK_IDS.join(' '),
    field: (v) => v === null || (Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every(x => typeof x === 'string')) ? '' : 'field: null or a list of 1-12 ids',
    fieldN: (v) => Number.isInteger(v) && v >= 1 && v <= 20 ? '' : 'fieldN not 1..20',
    fill: (v) => v === null || (Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every(x => typeof x === 'string')) ? '' : 'fill: null or a list of 1-12 ids',
    num: (v) => Number.isInteger(v) && v >= 1 && v <= 99 ? '' : 'num not 1..99',
    snd: (v) => isObj(v) && SND_KINDS.indexOf(v.kind) >= 0 && isNum(v.hz, 0.3, 3) && isNum(v.loud, 0.1, 3) && (v.turbo == null || isNum(v.turbo, 0, 1)) && Object.keys(v).every(k => ['kind', 'hz', 'loud', 'turbo'].indexOf(k) >= 0) ? '' : 'snd: { kind (SND_KINDS), hz 0.3..3, loud 0.1..3, turbo? 0..1 }',
    expect: (v) => isObj(v) && Object.keys(v).every(k => ['t100', 'vmax', 'latG', 'd100'].indexOf(k) >= 0 && Array.isArray(v[k]) && v[k].length === 2 && isNum(v[k][0], 0, 1e4) && isNum(v[k][1], v[k][0], 1e4)) ? '' : 'expect: { t100, vmax, latG, d100: [lo, hi] }',
    partNames: (v) => isObj(v) && Object.keys(v).every(k => typeof v[k] === 'string' && v[k].length >= 1 && v[k].length <= 24) ? '' : 'partNames: { id: English name, 1-24 characters }',
    glb: (v) => v === null || typeof v === 'string' ? '' : 'glb: null or a name',   // (a patch may take a glb skin away: null)
    credit: (v) => typeof v === 'string' ? '' : 'credit not a text',
    retired: (v) => typeof v === 'boolean' ? '' : 'retired not true / false',
    look: (v) => v === null || isObj(v) ? '' : 'look: null or an object',
    tank: (v) => isNum(v, 0, 1000) ? '' : 'tank: the fuel it carries full, 0..1000 kg (fuelTank: by its category and mass when it has none)',
    mounts: (v) => isObj(v) && Object.keys(v).every(k => /^[a-z_]{2,24}$/.test(k) && isObj(v[k])) ? '' : 'mounts: { element id (js/data/deli.js): { where its parts go } }',
    trailer: (v) => tlDefBad(v),   // (a semi-trailer on its fifth wheel: the TITAN CISTERNA's tank, Car.tl)
  };
  function physBad(P) {
    if (!isObj(P)) return 'phys missing';
    for (const k in P) if (PHYS_REQ.indexOf(k) < 0 && !(k in PHYS_OPT)) return 'phys: unknown key ' + k;
    for (const k of PHYS_REQ) {
      if (k === 'gears') { if (!Array.isArray(P.gears) || !P.gears.length || P.gears.length > 12 || !P.gears.every(g => isNum(g, 0.05, 20))) return 'phys.gears: 1-12 ratios > 0'; }
      else if (k === 'idle') { if (!isNum(P.idle, 0, 8000)) return 'phys.idle not 0..8000'; }
      else if (!isNum(P[k], 1e-6, 1e6)) return 'phys.' + k + ' not a number > 0';
    }
    if (P.len > 6.4 || P.wid > 3.2) return 'phys: longer than 6.4 m or wider than 3.2 m';
    if (!(P.a + P.b < P.len)) return 'phys: the wheelbase (a + b) as long as the vehicle';
    if (!(P.redline > P.idle) || P.redline > 25000) return 'phys.redline not above idle (and up to 25000)';
    if (P.rw > 1.1 || P.kI > 3 || P.cDrag > 3 || P.steerMax > 1.2) return 'phys: rw, kI, cDrag or steerMax out of range';
    for (const k in PHYS_OPT) { if (P[k] == null) continue; const R = PHYS_OPT[k]; if (R ? !isNum(P[k], R[0], R[1]) : typeof P[k] !== 'boolean') return 'phys.' + k + (R ? ' not ' + R[0] + '..' + R[1] : ' not true / false'); }
    if (P.circ != null && !Number.isInteger(P.circ)) return 'phys.circ not a whole number';
    return '';
  }
  // a full def's problems ('' when fine): every key known, the required ones there, each one sound
  function defBad(d) {
    if (!isObj(d)) return 'not an object';
    if (typeof d.id !== 'string' || !/^[a-z][a-z0-9]{1,15}$/.test(d.id)) return 'id: 2-16 lower-case letters / digits';
    for (const k in d) if (DEF_REQ.indexOf(k) < 0 && DEF_OPT.indexOf(k) < 0) return 'unknown key ' + k;
    for (const k of DEF_REQ) if (d[k] == null) return 'missing ' + k;
    for (const k in DEF_CHECK) if (d[k] !== undefined && !(k === 'field' && d[k] === null)) { const why = DEF_CHECK[k](d[k]); if (why) return why; }
    const pb = physBad(d.phys); if (pb) return pb;
    const A = d.arc; if (!isObj(A) || !isNum(A.amax, 0.8, 2.6) || !isNum(A.kv, 0.1, 10) || !isNum(A.rmin, 1, 20) || (A.bscale != null && !isNum(A.bscale, 0.3, 3)) || Object.keys(A).some(k => ['amax', 'kv', 'rmin', 'bscale'].indexOf(k) < 0)) return 'arc: { amax 0.8..2.6, kv 0.1..10, rmin 1..20, bscale? 0.3..3 }';
    const S = d.csp; if (!isObj(S) || !['bx', 'coast', 'thr', 'liftP', 'pwr'].every(k => isNum(S[k], -1, 1)) || !['out', 'turn', 'w'].every(k => isNum(S[k], 0.1, 3)) || (S.tv != null && !isNum(S.tv, 0.1, 3))
      || Object.keys(S).some(k => ['bx', 'coast', 'thr', 'liftP', 'pwr', 'out', 'turn', 'w', 'tv'].indexOf(k) < 0)) return 'csp: { bx, coast, thr, liftP, pwr -1..1; out, turn, w 0.1..3; tv? }';
    const pp = partsBad(d.parts); if (pp) return pp;
    let df = 0; const PT = expandParts(d.parts, d.phys); for (const k in PT) df += PT[k].df || 0;
    if (df > 1 + 1e-9) return 'parts: the downforce shares (df) add up to more than 1';
    return '';
  }
  function registerVehicles() {
    const skip = (d, why) => { DEFS_SKIPPED.push({ id: d && d.id, why }); if (typeof console !== 'undefined') console.warn('vehicle ' + (d && d.id) + ' skipped: ' + why); };
    // full defs: each sound, its id new (no model's, no body's, no earlier def's) ...
    const ok = [];
    for (const d of DEFS) {
      if (isObj(d) && d.patch) continue;
      const why = defBad(d) || (MODELS.some(m => m.id === d.id) || ok.some(o => o.id === d.id) ? 'id ' + d.id + ' taken' : BODY_KEYS.indexOf(d.id) >= 0 ? 'id ' + d.id + ' is a body name' : '');
      if (why) skip(d, why); else ok.push(d);
    }
    // ... and every id of its field a vehicle (dropping a def can take another's field with it: until nothing changes)
    for (let again = true; again;) {
      again = false;
      for (let i = ok.length - 1; i >= 0; i--) {
        const d = ok[i], miss = (d.field || []).find(id => !MODELS.some(m => m.id === id) && !ok.some(o => o.id === id));
        if (miss) { skip(d, 'field: no vehicle ' + miss); ok.splice(i, 1); again = true; }
      }
    }
    for (const d of ok) {
      const P = d.phys, M = Object.assign({}, P, {
        id: d.id, name: d.name, drive: d.drive, cat: d.cat, ord: d.ord != null ? d.ord : 0, kit: true, def: d, sndP: d.snd, stats: Object.assign({}, d.stats),
        body: d.id,   // (the renderer's body: its own, from its look (the render kit; a generic kit hatch while its look is null))
        parts: expandParts(d.parts, P), field: d.field ? d.field.slice() : null,
      });
      for (const k of ['fieldN', 'num', 'glb', 'credit', 'retired', 'tank']) if (d[k] != null) M[k] = d[k];
      if (d.fill) M.fill = d.fill.slice();
      if (d.trailer) M.trailer = d.trailer;   // (its semi-trailer: Car.tl)
      // the AI's room for a big vehicle (unless the def sets its own): the edge margin, the passing offset, the follow gap (centre to
      // centre), how far to its side a car counts as in its way and as one to follow (the hard-coded 3.2 / 2.1 for the others)
      if (P.aiEdge == null) M.aiEdge = Math.max(1.25, 0.43 * P.wid + 0.5);
      if (P.aiPass == null) M.aiPass = Math.max(3.3, P.wid + 1.5);
      if (P.aiGap == null) M.aiGap = Math.max(3, P.len - 0.2);
      if (P.aiLat == null) M.aiLat = Math.max(3.2, P.wid + 1.8);
      if (P.aiFol == null) M.aiFol = Math.max(2.1, P.wid + 0.1);
      const wr = M.redline * TAU / 60;   // (as the loop at the models)
      M.Tmax = M.kw * 1000 / (wr * tqShape(1.0));
      ARC[M.id] = { amax: d.arc.amax, kv: d.arc.kv, bscale: d.arc.bscale != null ? d.arc.bscale : 1, rmin: d.arc.rmin };
      CSP[M.id] = Object.assign({}, d.csp);
      if (CAREER.car[M.id] == null) CAREER.car[M.id] = d.price;   // (the table's real price first: CAREER)
      MODELS.push(M);
    }
    // patch defs, in order: onto a vehicle registered by now
    for (const d of DEFS) {
      if (!isObj(d) || !d.patch) continue;
      const M = MODELS.find(m => m.id === d.id);
      let why = !M ? 'patch: no vehicle ' + d.id : '';
      for (const k in d) if (!why && k !== 'id' && k !== 'patch' && PATCH_KEYS.indexOf(k) < 0) why = 'patch: unknown key ' + k;
      for (const k of PATCH_KEYS) if (!why && d[k] !== undefined && !(k === 'field' && d[k] === null)) why = k === 'parts' ? partsBad(d[k]) : DEF_CHECK[k](d[k]);
      if (!why && d.parts) { let df = 0; const PT = expandParts(d.parts, M); for (const k in PT) df += PT[k].df || 0; if (df > 1 + 1e-9) why = 'parts: the downforce shares (df) add up to more than 1'; }
      for (const k of ['field', 'fill']) if (!why && d[k]) { const miss = d[k].find(id => !MODELS.some(m => m.id === id)); if (miss) why = k + ': no vehicle ' + miss; }
      if (why) { skip(d, why); continue; }
      const D = M.def = Object.assign({}, M.def || { id: M.id, name: M.name });
      for (const k of PATCH_KEYS) if (d[k] !== undefined) D[k] = d[k];
      if (d.cat !== undefined) M.cat = d.cat; if (d.ord !== undefined) M.ord = d.ord; if (d.stats !== undefined) M.stats = Object.assign({}, d.stats);
      if (d.field !== undefined) M.field = d.field ? d.field.slice() : null; if (d.fieldN !== undefined) M.fieldN = d.fieldN; if (d.fill !== undefined) M.fill = d.fill ? d.fill.slice() : null;
      if (d.parts !== undefined) M.parts = expandParts(d.parts, M);
      if (d.snd !== undefined) M.sndP = d.snd; if (d.price !== undefined) CAREER.car[M.id] = d.price;
      for (const k of ['glb', 'credit', 'retired', 'tank']) if (d[k] !== undefined) M[k] = d[k];
    }
  }
  registerVehicles();

  // the drag race's straights (js/zabava/drag.js, docs/drag-dirka.md): per real track, where the start line is (s, m along the lap) and
  // how far each lane is from the centre line (lane, m: the player's car on the right, the rival's on the left); the lanes run along the
  // chord from there to past the finish (the samples' own headings wander a little). Montréal: the straight past the hairpin, 692 m
  // without a rise (402 m to the finish, ~250 m more to brake before the last chicane; the chord within 0.2 m of the centre line)
  const DRAG = { montreal: { s: 3440, lane: 2.4 } };
  // the quick entry (hitri vstop): an address ?proga=<id>&nacin=<way>&t=<s>&vreme=suho|dez&avto=<id> opens the game straight on a race
  // (game.js quickGo; for the tests and tools/shot.mjs). What it asks, checked against the tracks and the vehicles: { track, mode, t, weather,
  // car, bad } (null: not asked or not valid; bad: the parts that are not valid, as written, for the toast); null without proga
  const QUICK_MODE = { race: 'race', dirka: 'race', tt: 'tt', kronometer: 'tt', traffic: 'traffic', promet: 'traffic', police: 'police', policija: 'police', elim: 'elim', eliminacija: 'elim', lov: 'lov', pursuit: 'lov', endless: 'endless', neskoncno: 'endless', drag: 'drag' };   // (elim, lov, drag: the novelties' modes, js/zabava/; endless: the endless drive, js/neskoncna.js)
  const QUICK_WX = { suho: 'dry', dry: 'dry', dez: 'rain', 'dež': 'rain', rain: 'rain' };
  function quickArgs(search) {
    const P = new URLSearchParams(search || ''), id = P.get('proga');
    if (id == null) return null;
    const q = { track: null, mode: null, t: null, weather: null, car: null, seed: null, rivals: null, lod: null, steps: null, budget: null, sparse: null, bad: [] }, low = (k) => (P.get(k) || '').trim().toLowerCase();
    const d = TRACKS.find(x => x.id === id.trim().toLowerCase());
    if (d) q.track = d.id; else q.bad.push('proga=' + id);
    if (P.has('nacin')) {   // (a track with ways to drive it: one of them; else only its own: a race, or a time trial)
      const m = QUICK_MODE[low('nacin')], own = d && (d.modes || [d.timeTrial ? 'tt' : 'race']).concat(d && (d.modes || ['race']).indexOf('race') >= 0 && !(d.timeTrial && !d.modes) ? ['elim'] : [], d && d.modes && d.modes.indexOf('traffic') >= 0 ? ['lov'] : [], d && EN.tracks.indexOf(d.id) >= 0 ? ['endless'] : [], d && DRAG[d.id] ? ['drag'] : []);   // (the novelties' modes: the elimination race wherever a race is, the pursuit wherever the duel in the traffic is, the drag race on its straights; the endless drive on its circuits, EN.tracks)
      if (m && (!d || own.indexOf(m) >= 0)) q.mode = m; else q.bad.push('nacin=' + P.get('nacin'));
    }
    if (P.has('t')) { const t = Number(P.get('t').replace(',', '.')); if (P.get('t').trim() !== '' && t >= 0 && t <= 3600) q.t = t; else q.bad.push('t=' + P.get('t')); }   // (up to an hour of a race)
    if (P.has('vreme')) { const w = QUICK_WX[low('vreme')]; if (w) q.weather = w; else q.bad.push('vreme=' + P.get('vreme')); }
    if (P.has('seme')) { const v = P.get('seme').trim(); if (/^\d{1,10}$/.test(v) && +v >= 1 && +v <= 2147483647) q.seed = +v; else q.bad.push('seme=' + P.get('seme')); }   // (the test mode's seed: a whole number from 1)
    if (P.has('avto')) { const M = MODELS.find(m => m.id === low('avto')); if (M) q.car = heirOf(M).id; else q.bad.push('avto=' + P.get('avto')); }   // (a retired model's: its heir)
    if (P.has('tekmeci')) { const v = P.get('tekmeci').trim(); if (/^\d{1,2}$/.test(v)) q.rivals = +v; else q.bad.push('tekmeci=' + P.get('tekmeci')); }   // (the race's rivals, 0-99: the Nordschleife's 100 cars against 22 or 1 on the same road)
    if (P.has('lod')) { const v = low('lod'); if (v === '0' || v === '1') q.lod = +v; else q.bad.push('lod=' + P.get('lod')); }   // (0: a big field's cars all at the full rate, LOD off)
    if (P.has('koraki')) { const v = low('koraki'); if (/^\d{1,2}$/.test(v) && +v >= 4 && +v <= 10) q.steps = +v; else q.bad.push('koraki=' + P.get('koraki')); }   // (a big field: at most that many steps caught up a frame, 4-10; LOD.fs)
    if (P.has('proracun')) { const v = low('proracun'); if (/^\d{1,2}$/.test(v) && +v <= 40) q.budget = +v; else q.bad.push('proracun=' + P.get('proracun')); }   // (the ms of steps a frame after which no more are caught up past the cap, 0-40; 0: the cap alone; LOD.fb)
    if (P.has('redko')) { const v = low('redko'); if (v === '0' || v === '1') q.sparse = +v; else q.bad.push('redko=' + P.get('redko')); }   // (0: a big field's far cars close to another one all at the full rate, as till 29. 11.; LOD.kn)
    return q;
  }

  return { EN, Endless, setCrash, XR, setTest, TX, KV, KV_IDS, XROLL, crashCollide, CRASH, G, clamp, lerp, wrapPi, sstep, rng, LAUNCH, launchSev, PIT_LAUNCH, Track, BB, RUB, TCOLD, noteGrade, codrvSay, codrvCap, codrvRoad, CD_CAP, CD_EN, CD_MAX, CD_MAX2, TRACK_DEF, PIKES_DEF, TRACKS, MODELS, ASSISTS, Car, Race, wallCollide, carCollide, fxSrc, fxKOf, aiControl, stubDrive, stubPlace, DRIVER_NAMES, driverChar, UPG, upgMods, upgStats, applyDeli, dressOnly, lookWire, lookRead, CSK, CSP, CSASSIST, CSSURF, NVK, NVASSIST,
    aiDriver, CHAMPS, CHAMP_PTS, PLAYER_KEY, champPoints, champTable, champKeys, tyreFor, TYRE_GRIP, TYRE_BRK, WET, WET_BRK, COLD, TYRE_CMP, cmpFor, STRAT, TYRE_WORN, TYRE_CLIFF, TYRE_BURST, TYRE_WMAX, tyreCliff, tyreCliff4, tyreWear4, tyreW4, TW4, RAIN_STOP, CAREER, careerPrize, careerCarK, careerUpgPrice,
    DEFS, DEFS_SKIPPED, CATS, SND_KINDS, PARTS, PART_SETS, partsOf, SPARE, applyDamage, careerWear, detachPart, DEB, KT, ktGrip, ktWear, wreckCar, maskHeld, aiModel, fieldSize, statsOf, ARC, heirOf, fuelTank, REPAIR, repairU, BAY, RED, LOD, quickArgs, HAPTIC, CREW_U, Haptic, PIT_V, stopDur, stopJobs, keepTyres, NEED_DMG, TLK, tlPlace, tlPose, voznjaFaze, voznjaIzSloga, voznjaOdmik,
    MAN, manRev, DRAG, PWR_MULT };
})();



if (typeof module !== 'undefined') module.exports = Core;
