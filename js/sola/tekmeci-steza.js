/* Šola vožnje · tekmeci-steza (T10): the three rivals on the circuit and its two races, the sprint and the 500 m race.

   One Core.Race for the whole drive: opts() asks it for 3 AI cars (numAI 3, numSet), made() paints them light (yellow, green, orange;
   never black or dark), names them TEKMEC 1–3 and parks them beside the circuit. The same three cars serve every race of the school
   (T11's street race takes them over, see "For the other themes" below). Every move they make goes through c.ctl (Core.Race.step):
     hold    parked: throttle 0, brakes and handbrake on, wheels straight (until their race, and after it)
     race    Core.aiControl along T.rl (the racing line), from the green light (plus each rival's own reaction, REACT) to the finish
     out     past the finish: Core.aiControl along a line of its own (c.uRl, c.uLim) over to a slot beside the road, OUT_GAP m apart
             from OUT_A m past the line (the first one home the furthest: nobody passes a parked rival), on the side of the road it is on (two side by side never cross), well off
             the asphalt (T.wAt + OUT_D m, a side clear of the path's other legs); its speed is capped (OUT_V) so that it brakes
             (OUT_DEC m/s²) to a stop in the slot, then holds there on its brakes (one slow for 3 s on its way parks where it is).
             The player's way past (the whole width of the road) stays clear.
   The rivals' keys are only the car's own (ctl, color, name, uRl, uLim, inThr/inBrk/inSteer/inHand): no new key on a car (core.js keeps
   the cars to one order of keys).

   Tasks (del.tasks, the framework's interface, zone 'steza'; the path's s = 326 + the mock-up's u along the circuit):
     sprint     start line s 334, finish s 620 (the end of the winding circuit, the mock-up's misija 6, GRID = u 294): 286 m
     dirka500   start line s 623 (u 297), finish s 1120 (u 794, under »CILJ · 500 m«): 500 m (the mock-up's misija 7)
   start(ctx)   places the rivals on the grid (c.place, stopped) and the player on its slot too (stopped, P.locked while the lights
                count): row 1 TEKMEC 1 on the right (+2.6 m) and TEKMEC 2 on the left, row 2 (7.5 m back) the player right, TEKMEC 3
                left (the player last, nobody behind it); the front row 3 m behind the line. Then 2 s intro and 3 s red lights (3, 2, 1), then green: the player is let
                go, the rivals follow after their reactions (0.20, 0.10, 0.25 s). Calling start again (a repeat) starts the task afresh.
   step()       nothing of its own: the whole race runs in del.step (every physics step, whether vodenje calls the task's step or not,
                so the rivals still on their way when the player is done keep being timed and get to their slots)
   done(ctx)    true once the player is past the finish (the rivals may still be racing: they finish and park by themselves)
   score(ctx)   { pts, max, txt }: points by the player's place among the four (PTS: 1st 100, 2nd 70, 3rd 40, 4th 10; not placed 0; max 100). The mock-up
                shows only the place and the gap (»zmaga +0,31 s«), no points: this table is ours.

   HUD state (for T12): ctx.state['tekmeci-steza'] (= Sola.ctx.parts['tekmeci-steza'].st)
     { task: 'sprint' | 'dirka500' | null,  phase: 'idle' | 'intro' | 'lights' | 'race' | 'done',
       title: 'ŠPRINT · 286 m' | 'DIRKA NAPREJ · 500 m',  txt: the task's line for the HUD,
       count: 3, 2, 1 while the lights count, 0 from green on (null before),  lights: red lights on (0..3),
       len: the race's length (m),  me: the player's metres from the start line (0..len),  him: [the rivals' metres],
       toGo: the player's metres to the finish,  pos: '2/4' (the player's place now: by finish order, then by distance),
       place: the player's final place (0 until it finishes),  t: seconds since green (the player's time once it finishes),
       gap: seconds to the car behind (+, a win) or to the winner (−) once known, else null,
       res: { sprint?, dirka500? }: each task's last result { place, n, pts, max, t, gap, order: ['TI', 'TEKMEC 2', ...] } }
     Texts (title, txt, order's names) are already translated (Lang.tr); numbers are raw (the HUD formats them: 8,06 s, +0,31 s).

   For the other themes:
     vodenje (T6)  owns the order of the tasks: when its global SolaVodenje is there, this file puts the two tasks into its slots
                   (SolaVodenje.naloga: šprint st 6, dirka 500 m st 7; one ring at the finish, never missed; start, done and score
                   ours, the progress to V.napredek). The sequence starts each the moment the one before ends: start(ctx) snaps the
                   player onto its grid slot, stopped. Without vodenje (the tests) the tasks work alone through del.tasks, in either
                   order, repeated. Between them the rivals wait parked.
     ulicna (T11)  takes the same three cars: Sola.ctx.parts['tekmeci-steza'].cars() → [car, car, car]; put(c, s, d) puts one at s, d
                   (stopped, on hold); hold(c), drive(c) (aiControl along T.rl), park(c, s, d) (drive to a slot at s, offset d, and
                   stay). Before it does, any task of this part should be over (st.phase 'done' or 'idle'); free(c) clears c.ctl.
     hud (T12)     reads the state above, and ctx.state.dirka = { mesto, vseh, odstevanje, doCilja, napredek, cas } (its race line:
                   the place, 4, s to the green while the lights are on, m to the finish, 0..1, the race's time) from start() until
                   4 s after the player's finish; the rivals on its map from race.cars.
   Not here: the circuit's geometry (T3), the street race (T11), the HUD (T12), solid bodies (T7). */
(function (g) {
  const S = g.Sola; if (!S) return;
  const ID = 'tekmeci-steza';
  const COLS = [0xffc61a, 0x3cc45a, 0xff7a1a];   // light: yellow, green, orange (the mock-up's rivals' colours)
  const REACT = [0.2, 0.1, 0.25];                 // the rivals' reactions at green (s; the mock-up: 0.1–0.25 s)
  const INTRO = 2, LIGHTS = 3;                    // the mock-up: 2 s intro, 3 s red lights
  const PTS = [100, 70, 40, 10];                  // points by place (ours: the mock-up has none)
  const points = (place) => PTS[place - 1] || 0;
  const LANE = 2.6, ROW = 7.5, BACK = 3;          // the grid: ±2.6 m, rows 7.5 m apart, the front row 3 m behind the line
  const OUT_A = 40, OUT_GAP = 9, OUT_D = 3.5, OUT_V = 11, OUT_DEC = 3;   // the slots past the finish: from 40 m on, 9 m apart, 3.5 m off the asphalt; at most 11 m/s there, braking 3 m/s²
  const RACES = {
    sprint: { line: 334, fin: 620, title: 'ŠPRINT', txt: 'Šprint do konca zavite steze. Premagaj tekmece!' },
    dirka500: { line: 623, fin: 1120, title: 'DIRKA NAPREJ', txt: 'Dirka naprej: 500 m po nadaljevanju steze. Premagaj tekmece!' },
  };
  // (its texts' English: del.en, added to the dictionary by Sola.add; tests/lang.test.js reads only the tr() calls whose texts are in js/lang.js)
  const lt = (s, ...a) => (g.Lang && g.Lang.tr ? g.Lang.tr(s, ...a) : s);
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // (Core: a top-level const in the page, js/core.js, not a property of window; in Node global.Core)
  const AI = (c, race, dt) => (typeof Core !== 'undefined' ? Core : g.Core).aiControl(c, race, dt);

  let race = null, T = null, cars = [], ctl = [];
  const SLOT = { sprint: 6, dirka500: 7 };   // the tasks' slots in vodenje's sequence (T6)
  const st = { task: null, phase: 'idle', title: '', txt: '', count: null, lights: 0, len: 0, me: 0, him: [0, 0, 0], toGo: 0, pos: '', place: 0, t: 0, gap: null, res: {} };
  // per rival (index k): its mode, where it parks past the line (s, d), its line there, finish time; per race: the finish order
  const R = [0, 1, 2].map(() => ({ mode: 'hold', ps: 0, pd: 0, parked: false, rl: null, lim: null, a: 0, b: 0, fin: -1, prev: 0, slow: 0 }));
  const dk = { mesto: 0, vseh: 4, odstevanje: 0, doCilja: 0, napredek: 0, cas: 0 };   // ctx.state.dirka (T12's race line), while a task runs and 4 s after
  let cx = null;
  let run = null;   // { id, def, t (since start()), go (green: true), order: [k | 'P'], pT (player's time), pPrev }

  // held: the brake while it rolls, stopped only a touch of it and the handbrake (a brake pedal held at a standstill engages reverse, Car.step)
  function hold(c) { c.inThr = 0; c.inBrk = speed(c) > 0.6 ? 1 : 0.1; c.inSteer = 0; c.inHand = 1; }
  function speed(c) { return Math.hypot(c.vx || 0, c.vz || 0); }

  // put car c at s along the path, d off the middle (along the path's normal T.nx, T.nz), stopped (as js/zabava/drag.js put())
  function put(c, s, d) {
    const i = T.idx(s);
    c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]);
    if (T.hasElev) c.y = c.py = T.hy[i];
    c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s;
    c.vx = c.vz = 0; c.steer = 0; c.gear = 1; c.shiftT = 0; c.dist = c.q.s - T.startS;
  }
  // a parking spot well off the path (at least 9 m from every point of it), near s0, on side sd
  function spot(s0, sd) {
    for (let s = s0; s < s0 + 300; s += 6) for (let d = 12; d <= 40; d += 2) {
      const i = T.idx(s), x = T.px[i] + T.nx[i] * d * sd, z = T.pz[i] + T.nz[i] * d * sd;
      let ok = true; for (let j = 0; j < T.N && ok; j++) if ((T.px[j] - x) ** 2 + (T.pz[j] - z) ** 2 < 81) ok = false;
      if (ok) return { x, z, h: T.hd[i] };
    }
    return null;
  }
  // a slot beside the road at s (side sd first, then the other): OUT_D m off the asphalt, clear of the path's other legs (a hairpin's
  // other side, the town's roads) by 6 m and more
  function slot(s, sd) {
    const i = T.idx(s), w = T.wAt(i) + OUT_D, far = 60 / T.ds;
    const clear = (d) => { const x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d;
      for (let j = 0; j < T.N; j++) if (Math.abs(j - i) > far && (T.px[j] - x) ** 2 + (T.pz[j] - z) ** 2 < (T.wAt(j) + 6) ** 2) return false;
      return true; };
    return { s, d: clear(sd * w) || !clear(-sd * w) ? sd * w : -sd * w };
  }
  function setMode(k, m) {
    const c = cars[k], r = R[k]; r.mode = m;
    if (m !== 'out') { c.uRl = null; c.uLim = null; c.parkS = c.parkD = undefined; if (c.parked) c.parked = undefined; r.parked = false; }
    c.ctl = ctl[k][m]; c.locked = m === 'hold'; c.relT = 0;
  }
  // a held rival (on its grid slot, by the road before the tasks) stays locked (Race.step: no control, no 'stuck' rescue onto the road
  // after 3.5 s; Race.start's staggered release off); one on its way to its slot past the finish, or parked there on its brakes (a
  // locked car has none and rolls on, Race.step), has its 'stuck' timers kept at nought (no rescue onto the road)
  function keep() {
    for (let k = 0; k < cars.length; k++) {
      const c = cars[k];
      if (R[k].mode === 'hold') { c.locked = true; c.relT = 0; } else if (R[k].mode === 'out') { c.locked = false; c.relT = 0; c.stuckT = 0; c.wrongT = 0; }
    }
  }
  // over to a slot at s, d past the line: a line of its own blending from the racing line at s0 to d 8 m before the slot
  function park(k, s, d, s0) {
    const r = R[k], N = T.N; r.ps = Math.min(s, T.len - 2); r.pd = d; r.parked = false; r.slow = 0;
    if (!r.rl) { r.rl = new Float32Array(N); r.lim = new Float32Array(N); }
    const a = r.a = s0 != null ? s0 : cars[k].q.s, b = r.b = Math.max(a + 10, r.ps - 12);
    for (let i = 0; i < N; i++) { const si = i * T.ds, w = sstep(a, b, si); r.rl[i] = T.rl[i] + (d - T.rl[i]) * w; r.lim[i] = w > 0 ? Math.abs(d) + 0.5 : 0; }
    setMode(k, 'out');
  }
  function outCtl(k) {
    return (c, rc, dt) => {
      const r = R[k]; if (r.parked) return hold(c);
      c.uRl = r.rl; c.uLim = r.lim; c.aiOff = 0;   // (again every step: a change of weather clears them, Race._voznja; no overtaking offset)
      // and aiControl's own slot past a finish (c.parkS, c.parkD: over to parkD from parkS - 90 to parkS - 30 at its look-ahead, past its
      // hold beside a car alongside, which kept two side by side on the road): parkS set so that its blend is this line's at the look-ahead
      const sT = c.q.s + 5.5 + 0.36 * speed(c), w = sstep(r.a, r.b, sT);
      c.parkS = sT + 90 - 60 * (0.5 - Math.sin(Math.asin(1 - 2 * w) / 3)); c.parkD = r.pd;   // (the inverse of the smoothstep)
      AI(c, rc, dt);
      const v = speed(c), togo = r.ps - c.q.s, vT = togo > 0 ? Math.min(OUT_V, Math.sqrt(2 * OUT_DEC * togo)) : 0;
      if (v > vT) { c.inThr = 0; c.inBrk = clamp((v - vT) / 3 + 0.25, 0, 1); } else if (v > vT - 2) c.inThr = Math.min(c.inThr, 0.3);
      if (v < 0.6 && c.inThr < 0.1 && c.inBrk > 0.1) { c.inBrk = 0.1; c.inHand = 1; }   // (no reverse at a standstill)
      r.slow = v < 0.6 ? r.slow + dt : 0;
      if ((togo < 1.5 && v < 0.6) || (togo < -6 && v < 0.6) || r.slow > 3) { r.parked = true; hold(c); }   // (in the slot, past it, or held up on the way)
    };
  }

  function start(id, ctx) {
    if (!race || cars.length < 3) return;
    const D = RACES[id], P = race.player;
    if (ctx) cx = ctx;
    run = { id, def: D, t: 0, go: false, order: [], pT: 0, pPrev: 0 };
    const row = D.line - BACK;
    const slots = [[row - ROW, LANE], [row, LANE], [row, -LANE], [row - ROW, -LANE]];   // the player starts last (back right, as in the mock-up's street race:
    // no rival waits behind a player who is slow off the line); TEKMEC 1, 2 the front row, 3 beside the player
    for (let k = 0; k < 3; k++) { setMode(k, 'hold'); put(cars[k], slots[k + 1][0], slots[k + 1][1]); R[k].fin = -1; R[k].prev = cars[k].q.s; }
    if (P) { put(P, slots[0][0], slots[0][1]); P.locked = true; run.pPrev = P.q.s; }
    Object.assign(st, { task: id, phase: 'intro', title: lt(D.title) + ' · ' + (D.fin - D.line) + ' m', txt: lt(D.txt), count: null, lights: 0,
      len: D.fin - D.line, me: 0, him: [0, 0, 0], toGo: D.fin - D.line, pos: '', place: 0, t: 0, gap: null });
    st.res[id] = null;
  }
  function name(e) { return e === 'P' ? lt('TI') : cars[e].name; }
  function result() {
    const D = run.def, ord = run.order, place = ord.indexOf('P') + 1, n = 4;
    if (!place) return null;
    let gap = null;
    if (place === 1 && ord.length > 1) gap = R[ord[1]].fin - run.pT;
    else if (place > 1) gap = -(run.pT - R[ord[0]].fin);
    return { place, n, pts: points(place), max: PTS[0], t: run.pT, gap, order: ord.map(name), len: D.fin - D.line };
  }
  function tick(dt, P) {
    if (!run) return;
    const D = run.def; run.t += dt;
    if (!run.go) {
      const tl = run.t - INTRO;
      if (tl < 0) { st.phase = 'intro'; st.count = null; st.lights = 0; }
      else if (tl < LIGHTS) { st.phase = 'lights'; st.count = LIGHTS - Math.floor(tl); st.lights = Math.floor(tl) + 1; }
      else {
        run.go = true; run.t0 = run.t; st.phase = 'race'; st.count = 0; st.lights = 0;
        if (P) P.locked = false;
      }
      if (!run.go) { dirka(); return; }
    }
    const t = run.t - run.t0;
    for (let k = 0; k < 3; k++) {
      const c = cars[k], r = R[k];
      if (r.mode === 'hold' && r.fin < 0 && t >= REACT[k]) setMode(k, 'race');
      const s = c.q.s;
      if (r.fin < 0 && r.mode === 'race' && r.prev < D.fin && s >= D.fin) {
        r.fin = t; run.order.push(k);
        const j = run.order.filter((e) => e !== 'P').length - 1, sl = slot(D.fin + OUT_A + OUT_GAP * (2 - j), Math.abs(c.q.d) > 0.5 ? Math.sign(c.q.d) : (j % 2 ? 1 : -1));   // (the side it is on: two side by side never cross)
        park(k, sl.s, sl.d, D.fin);
      }
      r.prev = s; st.him[k] = clamp(s - D.line, 0, st.len);
    }
    if (P && P.q) {
      const s = P.q.s;
      if (!run.pT && run.pPrev < D.fin && s >= D.fin) { run.pT = t; run.order.push('P'); st.res[run.id] = result(); st.place = st.res[run.id].place; st.phase = 'done'; }
      run.pPrev = s; st.me = clamp(s - D.line, 0, st.len); st.toGo = Math.max(0, D.fin - s);
    }
    if (!run.pT) st.t = t;
    else { st.t = run.pT; const res = result(); st.res[run.id] = res; st.gap = res.gap; }
    // the player's place now: those past the line first, then by distance
    if (!run.pT) { let ahead = run.order.length; for (let k = 0; k < 3; k++) if (R[k].fin < 0 && (P && P.q ? cars[k].q.s > P.q.s : st.him[k] > st.me)) ahead++; st.pos = (ahead + 1) + '/4'; }
    else st.pos = st.place + '/4';
    dirka();
  }
  // ctx.state.dirka in T12's format ({ mesto, vseh, odstevanje: s to the green while the lights are on, doCilja, napredek, cas }); taken
  // away 4 s after the player's finish (only if still ours: the street race, T11, writes its own)
  function dirka() {
    if (!cx || !cx.state) return;
    const tl = run.t - INTRO;
    Object.assign(dk, { mesto: run.pT ? st.place : (parseInt(st.pos, 10) || 4), vseh: 4, odstevanje: !run.go && tl >= 0 ? LIGHTS - tl : 0,
      doCilja: st.toGo, napredek: st.len ? st.me / st.len : 0, cas: st.t });
    if (run.pT && run.t - run.t0 - run.pT > 4) { if (cx.state.dirka === dk) cx.state.dirka = null; }
    else cx.state.dirka = dk;
  }

  const del = {
    id: ID,
    st,
    opts(o) { o.numAI = 3; o.numSet = true; },
    made(rc, ctx) {
      toV();
      race = rc; T = rc.track; run = null; cx = ctx; cars = rc.cars.filter((c) => !c.isPlayer).slice(0, 3);
      Object.assign(st, { task: null, phase: 'idle', count: null, lights: 0, place: 0, gap: null, res: {} });
      ctx.state[ID] = st;
      if (cars.length < 3) return;
      ctl = cars.map((c, k) => ({ hold, race: AI, out: outCtl(k) }));
      cars.forEach((c, k) => {
        c.color = COLS[k]; c.name = lt('TEKMEC') + ' ' + (k + 1);
        setMode(k, 'hold');
        // each on a spot of its own well off the path, beside the circuit's first stretch, stopped
        const a = spot(RACES.sprint.line + 20 + 10 * k, 1) || { x: T.px[0] + 6 * k, z: T.pz[0] + 30, h: 0 };
        c.place(a.x, a.z, a.h); c.q = T.query(c.x, c.z, -1, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; c.dist = c.q.s - T.startS;
      });
    },
    step(dt, P) { keep(); tick(dt, P); },
    stop() { if (cx && cx.state && cx.state.dirka === dk) cx.state.dirka = null; if (race && race.player) race.player.locked = false; race = null; T = null; cars = []; run = null; st.task = null; st.phase = 'idle'; },
    tasks: Object.keys(RACES).map((id) => ({
      id, zone: 'steza',
      start(ctx) { start(id, ctx); },
      step() {},
      done() { return !!(run && run.id === id && run.pT); },
      score() {
        const r = st.res[id];
        if (!r) return { pts: 0, max: PTS[0], txt: lt('ni uvrstitve') };
        const gs = r.gap == null ? '' : ' · ' + (r.gap >= 0 ? '+' : '−') + (g.Lang && g.Lang.dec ? g.Lang.dec(Math.abs(r.gap).toFixed(2)) : Math.abs(r.gap).toFixed(2).replace('.', ',')) + ' s';
        return { pts: r.pts, max: r.max, txt: lt('{0}. mesto od {1}', r.place, r.n) + gs };
      },
    })),
    points,   // (place) → its points
    // for T11 (the street race) and the tests
    cars() { return cars.slice(); },
    put(c, s, d) { const k = cars.indexOf(c); put(c, s, d); if (k >= 0) setMode(k, 'hold'); },
    hold(c) { const k = cars.indexOf(c); if (k >= 0) setMode(k, 'hold'); },
    drive(c) { const k = cars.indexOf(c); if (k >= 0) setMode(k, 'race'); },
    park(c, s, d) { const k = cars.indexOf(c); if (k >= 0) park(k, s, d); },
    free(c) { const k = cars.indexOf(c); if (k >= 0) { setMode(k, 'hold'); R[k].mode = 'free'; c.ctl = null; c.locked = false; } },
    en: {
      'ŠPRINT': 'SPRINT', 'DIRKA NAPREJ': 'FORWARD RACE', 'TEKMEC': 'RIVAL', 'TI': 'YOU', 'ni uvrstitve': 'not placed',
      'Šprint do konca zavite steze. Premagaj tekmece!': 'Sprint to the end of the winding circuit. Beat your rivals!',
      'Dirka naprej: 500 m po nadaljevanju steze. Premagaj tekmece!': 'Forward race: 500 m along the rest of the circuit. Beat your rivals!',
      '{0}. mesto od {1}': 'place {0} of {1}',
    },
  };
  S.add(del);
  // the drive's sequence (T6, vodenje): with it (the global SolaVodenje), the two tasks take its slots 6 and 7 (the mock-up's missions on the
  // circuit; the default ring at the finish, never missed, the end and the points ours); without it (the tests) they work as above
  function toV() {
    const V = g.SolaVodenje || (Array.isArray(S.parts) ? S.parts.find((p) => p && p.id === 'vodenje') : null);
    if (toV.ok || !V || typeof V.naloga !== 'function') return;
    toV.ok = true;
    del.tasks.forEach((tk) => {
      const D = RACES[tk.id];
      V.naloga({ st: SLOT[tk.id], id: ID + '-' + tk.id, zone: 'steza', ime: D.title, navodilo: D.txt, s1: D.fin, krogi: [{ s: D.fin, r: 5 }],
        zgresi: false, puscice: 'ovinki', start: (ctx) => tk.start(ctx), done: () => tk.done(), score: () => tk.score(),
        step: (dt, P, ctx, v) => { if (run && run.id === tk.id && v && v.napredek) v.napredek(st.len ? st.me / st.len : 0); } });
    });
  }
  toV();
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})(typeof window !== 'undefined' ? window : globalThis);
