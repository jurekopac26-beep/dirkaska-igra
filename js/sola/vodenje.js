/* Šola vožnje · vodenje (T6): the instructor's guidance through the whole drive: the sequence of the 8 tasks (start, step, end, points,
   the next one along the path), the rings on the ground (targets) and the arrows on the ground. Registered once: Sola.add({ id: 'vodenje' }).

   THE RULES (the user's own): the car never stops for a ring. When the car drives into the lit ring, that ring goes out (a faint grey
   outline stays where it was) and the next one lights at once. Only ONE ring glows at a time; the rings further on are not lit yet.
   Arrows on the ground, every ~9 m along the path, always lead from the car all the way to the lit ring; on from that ring to the next one
   lead paler and smaller ones, so the way on is seen before the ring is reached (the user's wish, 31. 12.); they light up when it is. They
   keep their places on the road. A car past the lit ring (it cannot be missed, zgresi: false) sees them turned round, back to the ring.
   A ring the car drives past (more than 15 m along the path, it is not in it) is missed: it goes grey without points and the next lights.

   THE SEQUENCE: 8 slots (st 1..8), the mock-up's missions; each has a default task (a ring at its end on the path, the mock-up's texts):
     st 1  parkirisce  to the first lit ring                              ring at s  48 m
     st 2  parkirisce  turn left, then right into the corridor            ring at s  83 m
     st 3  parkirisce  between the cones, round the parked cars           ring at s 150 m      (T9: content)
     st 4  parkirisce  one more circle round to the exit                  ring at s 184 m      (T9)
     st 5  parkirisce  between the straw bales, through the gate          ring at s 244 m (the circuit's start)
     st 6  steza       the circuit to the rival                           ring at s 350 m      (T10)
     st 7  steza       the race on the circuit (~250 m)                   ring at s 600 m      (T10)
     st 8  mesto       into town and the street race to the finish        ring at s 983 m      (T11)
   A task starts the moment the one before it ends (no stop, no zone wait); the sequence runs st 1 → 8. A theme replaces a slot's default
   with its own task (Vodenje.naloga below). After st 8: state.konec = true and over() ends the drive.

   THE INTERFACE (for T9–T11: the tasks' content, T12: the HUD and the map, T13: the results). The API is the part itself:
     const V = Sola.parts.find(p => p.id === 'vodenje')   (or ctx.parts.vodenje, or the global SolaVodenje)
     V.naloga(def)        put a task into slot def.st (1..8), in place of the default; at load time (the part's own file), or later
                          (made()) for a slot not started yet. Returns true. V.odjavi(st) puts the default back.
       def = { st,                    the slot 1..8
               id,                    a unique name ('parkirisce-stozci', ...)
               ime,                   a short name (HUD, results); Slovenian, the English in the theme's own del.en
               navodilo,              the instruction (HUD); or navodila: [{ s, txt, ico? }] (from path s on, m; in order)
               ico?,                  the HUD's icon: 'S' straight, 'L' left, 'R' right, 'F' finish or gate, 'P' plain; none: from the path
               zone?,                 'parkirisce' | 'steza' | 'mesto' (for the record; the sequence does not wait for a zone)
               s1,                    where the task ends on the path (m): the default ring's place, the arrows' end
               krogi?,                the rings in order: [{ s, d?, r? } | { x, z, r? }] or (ctx, V) → that list. s: on the path (m),
                                      d: off the centreline to the right (m, + right of the travel), r: radius (m, 3.3);
                                      x, z: anywhere (its s: the nearest path point near the task's s1). None: [{ s: s1 }]
               puscice?,              'pot' (the default: along the path to the lit ring), 'ovinki' (only before a sharp turn),
                                      false (none), or (ctx, V) → [s, ...] (the arrows' places on the path, ≤ NARR are drawn)
               zgresi?,               false: a ring the car drives past is not missed (it stays lit until the car is in it)
               start?(ctx, V),        the task starts (its rings are set already; it may set others: V.krogi)
               step?(dt, P, ctx, V),  every physics step while it runs (after the ring test)
               done?(ctx, V) → bool,  true: the task is over (default: all its rings reached or missed)
               score?(ctx, V) → { pts, max, txt? } }   its points (default: 10 for each ring reached, of 10 × its rings)
     The helpers V gives the running task (all for the current task; P.q.s is the player's distance along the path):
       V.krog(x, z, r?)            a ring at (x, z) at the end of the current task's list; returns it
       V.krogi(list)               the current task's rings anew (the format of def.krogi); the first not reached lights
       V.cilj()                    the lit ring now ({ x, z, r, s, ok, miss }, the same object V.krog returned), or null; while a task
                                  with its own done() waits after its last ring, the next task's first ring (shown, not yet its own)
       V.poPoti(s0, s1, korak, d?, r?) → [{ s, d, r }]   a row of rings along the path from s0 to s1 (m), every korak m
       V.do(s, r?)                 'go to s': the current task's rings = one ring on the path at s
       V.cas()                     the current task's time (s, since it started)
       V.navodilo(txt, ico?)       the instruction now (until the next navodila entry or call)
       V.napredek(f)               the progress 0..1 for the HUD (default: rings reached / rings)
       V.konec()                   the current task is over now (its score is read, the next one starts)
       V.s()                       the player's distance along the path (m), unwrapped (no jump at the start line)
       V.zaporedje(list | null)    the whole sequence replaced (the tests' trial tasks); null: the 8 slots again

   THE STATE FOR THE HUD (T12) and the results (T13), new every step:
     ctx.state.vodenje = { naloga,     the slot running now (1..8; with a trial sequence: its place, from 1)
                           n,          how many tasks (8)
                           id, ime, navodilo, ico,   of the running task ('S' | 'L' | 'R' | 'F' | 'P')
                           napredek,   0..1 of the running task
                           tocke,      the points so far (the tasks done and the running one), max: of those tasks
                           cas,        the running task's time (s)
                           cilj,       { x, z, r } the lit ring, or null
                           razdalja,   the metres along the path to the lit ring (or straight, off the path), or null
                           krog, krogov,   the lit ring's index in the task and the task's rings
                           lokacija,   how many rings were reached in the whole drive
                           puscice,    how many arrows are on the ground now, the pale ones too (0..NARR)
                           opravljene, [{ st, id, ime, pts, max, txt }]: the tasks done, in order
                           sporocilo,  { txt, t } the last toast (»Lokacija 3 dosežena«, »Naloga 2 opravljena«); t: ctx.t when set
                           konec }     true once the last task is done
   The geometry: the world hook (its own root) and frame(cam): 6 draw calls at most (the lit ring: the plate, the glow, the wall with its
   beam; the grey outlines; the arrows; their glow), no textures. */
(function (g) {
  const S = g.Sola; if (!S) return;
  const MINT = 0x3dffd0, AMBER = 0xffb020, PALE = 0xffe3b0, GREY = 0xc3c8ce, R0 = 3.3;
  const NARR = 24, KORAK = 9, NGREY = 24, MISS = 15, HIT = 0.5, POP = 0.35;
  const tr = (s, ...a) => (g.Lang ? g.Lang.tr(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i]));
  // the guidance's own texts (their English in en below, through del.en → Lang; tests/lang.test.js reads only js/lang.js, so no literal in tr())
  const TXT = { krogi: 'Krogi: {0}/{1}', misija: 'Naloga {0} opravljena', lokacija: 'Lokacija {0} dosežena' };

  // the 8 slots: the mock-up's missions (maketa-sola/maketa.js), a ring at the end of each on the path
  const PRIVZETE = [
    { st: 1, id: 'm1', zone: 'parkirisce', ime: 'Prvi krog', s1: 47.5, navodila: [{ s: 0, txt: 'Zapelji do svetlečega kroga.', ico: 'S' }] },
    { st: 2, id: 'm2', zone: 'parkirisce', ime: 'Levo in desno', s1: 83, navodila: [{ s: 0, txt: 'Odlično! Zavij levo in zapelji do naslednjega kroga.', ico: 'L' }] },
    { st: 3, id: 'm3', zone: 'parkirisce', ime: 'Med stožci', s1: 149.7, navodila: [{ s: 0, txt: 'Zavij desno v širok koridor med stožci.', ico: 'R' }, { s: 122, txt: 'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', ico: 'L' }] },
    { st: 4, id: 'm4', zone: 'parkirisce', ime: 'Okoli kroga', s1: 184.4, navodila: [{ s: 0, txt: 'Še en krog: zapelji okoli njega do izhoda.', ico: 'L' }] },
    { st: 5, id: 'm5', zone: 'parkirisce', ime: 'Do vrat dirkališča', s1: 244.5, navodila: [{ s: 0, txt: 'Med kupoma slame do vrat dirkališča.', ico: 'S' }, { s: 222, txt: 'Skozi vrata na štartno črto dirkališča.', ico: 'F' }] },
    { st: 6, id: 'm6', zone: 'steza', ime: 'Po stezi', s1: 350, puscice: 'ovinki', navodila: [{ s: 0, txt: 'Steza je široka in ravna. Na koncu te čaka sotekmovalec.' }] },
    { st: 7, id: 'm7', zone: 'steza', ime: 'Dirka na stezi', s1: 600, puscice: 'ovinki', navodila: [{ s: 0, txt: 'Dirka naprej: 250 m po nadaljevanju steze. Premagaj sotekmovalca!' }] },
    { st: 8, id: 'm8', zone: 'mesto', ime: 'Ulična dirka', s1: 983.6, puscice: 'ovinki', navodila: [{ s: 0, txt: 'Konec dirkališča. Ustavi pri črti STOP in zavij levo v mesto.', ico: 'L' }, { s: 660, txt: 'Ulična dirka po zavitih ulicah, v križiščih zavij za puščicami. Pazi na avte, ki vozijo nasproti!' }] },
  ];
  const mine = {};          // st → a theme's task (V.naloga)
  let trial = null;         // a whole sequence in place of the slots (V.zaporedje: the tests)

  // the run's state
  let T = null, seq = [], k = -1, N = null, prog = 0, lastS = null, odkod = 0, loc = 0, done = [], toast = null, fin = false, turnA = null;
  const view = { ring: null, pop: 0, grey: [], arr: [], po: 0, nazaj: false, dirty: true };   // (arr from po on: past the lit ring; nazaj: back to it)
  // what frame() draws (set by step)
  let ctxRef = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const idx = (s) => clamp(Math.round(s / T.ds), 0, T.N - 1);
  function onPath(s, d) {   // (x, z) at s along the path, d to the right of the travel
    const f = clamp(s / T.ds, 0, T.N - 1), i = Math.min(T.N - 2, Math.floor(f)), u = f - i;
    const x = T.px[i] + (T.px[i + 1] - T.px[i]) * u, z = T.pz[i] + (T.pz[i + 1] - T.pz[i]) * u;
    return { x: x + (d || 0) * T.nx[i], z: z + (d || 0) * T.nz[i], hd: Math.atan2(T.pz[i + 1] - T.pz[i], T.px[i + 1] - T.px[i]) };
  }
  function sNear(x, z, sGuess) {   // the nearest path point to (x, z), near sGuess when given (the circuit's loop may pass close by)
    let i0 = 0, i1 = T.N - 1;
    if (sGuess != null && isFinite(sGuess)) { i0 = Math.max(0, idx(sGuess - 150)); i1 = Math.min(T.N - 1, idx(sGuess + 150)); }
    let b = 1e18, bi = i0;
    for (let i = i0; i <= i1; i++) { const dx = T.px[i] - x, dz = T.pz[i] - z, d = dx * dx + dz * dz; if (d < b) { b = d; bi = i; } }
    return bi * T.ds;
  }
  function ring(o, sGuess) {   // { s, d?, r? } | { x, z, r? } → a ring { x, z, r, s, ok, miss }
    if (!o) return null;
    const r = o.r > 0 ? o.r : R0;
    if (o.x != null && o.z != null) return { x: o.x, z: o.z, r, s: sNear(o.x, o.z, o.s != null ? o.s : sGuess), ok: false, miss: false };
    if (o.s == null || !isFinite(o.s)) return null;
    const p = onPath(o.s, o.d); return { x: p.x, z: p.z, r, s: o.s, ok: false, miss: false };
  }
  function rows(list, sGuess) { return (Array.isArray(list) ? list : []).map((o) => ring(o, sGuess)).filter(Boolean); }

  // the sequence: the 8 slots (a theme's task in place of the default), or the trial list
  function build() {
    const src = trial || PRIVZETE.map((d) => mine[d.st] || d);
    seq = src.map((d, i) => Object.assign({ st: i + 1 }, d));
  }

  function lit() { return N ? N.rings.find((r) => !r.ok && !r.miss) || null : null; }
  // the target shown (the HUD, the ring on the ground, the arrows): the lit ring; while a task with a done() of its own waits after its last
  // ring (T10: the finish ring is reached a few metres before the line, done() at the line), the next task's first ring lights at once
  function shown() {
    return lit() || (N ? prviNaslednje() : null);
  }
  // the ring after the lit one: the task's next, or the next task's first (null after the last)
  function po(r) {
    const i = N.rings.indexOf(r); if (i < 0) return null;
    for (let j = i + 1; j < N.rings.length; j++) if (!N.rings[j].ok && !N.rings[j].miss) return N.rings[j];
    return prviNaslednje();
  }
  function prviNaslednje() {
    if (N.next === undefined) {
      const d = seq[k + 1];
      N.next = d && typeof d.krogi !== 'function' ? rows(d.krogi || [{ s: d.s1 }], d.s1)[0] || null : null;
    }
    return N.next;
  }
  function instrAt(task, s) {
    if (N && N.say) return N.say;
    const L = task.navodila; let o = null;
    if (Array.isArray(L)) for (const e of L) if (s >= (e.s || 0)) o = e;
    if (o) return { txt: o.txt, ico: o.ico };
    return task.navodilo ? { txt: task.navodilo, ico: task.ico } : { txt: '', ico: task.ico };
  }
  function icoFromPath(target) {   // the turn between the car and the lit ring: L, R or S (F for the drive's last ring)
    if (!target) return 'P';
    if (k === seq.length - 1 && N.rings.indexOf(target) === N.rings.length - 1 && target.s - prog < 60) return 'F';
    const a0 = onPath(clamp(prog, 0, T.len), 0).hd, a1 = onPath(clamp(Math.min(target.s, prog + 40), 0, T.len), 0).hd;
    let a = a1 - a0; a = Math.atan2(Math.sin(a), Math.cos(a));
    return a > 0.45 ? 'R' : a < -0.45 ? 'L' : 'S';
  }

  function startTask(i, ctx) {
    k = i; view.dirty = true; if (N && N.rings.length) odkod = N.rings[N.rings.length - 1].s;   // (the arrows start at the ring before)
    if (i >= seq.length) { N = null; fin = true; return; }
    const t = seq[i];
    N = { t: 0, rings: [], say: null, prog: null, end: false };
    const L = typeof t.krogi === 'function' ? t.krogi(ctx, V) : t.krogi;
    N.rings = rows(L || [{ s: t.s1 }], t.s1);
    if (typeof t.start === 'function') t.start(ctx, V);
    view.pop = 1;
  }
  function score(task, ctx) {
    if (typeof task.score === 'function') { const o = task.score(ctx, V) || {}; return { pts: +o.pts || 0, max: +o.max || 0, txt: o.txt || '' }; }
    const n = N ? N.rings.length : 0, ok = N ? N.rings.filter((r) => r.ok).length : 0;
    return { pts: 10 * ok, max: 10 * n, txt: tr(TXT.krogi, ok, n) };
  }
  function endTask(ctx) {
    const t = seq[k], sc = score(t, ctx);
    done.push({ st: t.st, id: t.id, ime: t.ime, pts: sc.pts, max: sc.max, txt: sc.txt });
    toast = { txt: tr(TXT.misija, t.st), t: ctx.t };
    startTask(k + 1, ctx);
  }

  // the arrows' places along the path: { arr: [s, ...], po: the first one past the lit ring, nazaj }
  function turnAt(i) {   // the heading change over the next 24 m from sample i (rad, absolute)
    if (!turnA) {
      turnA = new Float32Array(T.N); const w = Math.max(1, Math.round(24 / T.ds));
      for (let j = 0; j < T.N; j++) { const a = T.hd[j], b = T.hd[Math.min(T.N - 1, j + w)]; turnA[j] = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); }
    }
    return turnA[clamp(i, 0, T.N - 1)];
  }
  function arrows(ctx, target) {
    const t = seq[k], mode = t.puscice === undefined ? 'pot' : t.puscice, out = [], R = { arr: out, po: 0, nazaj: false };
    if (!target || mode === false) return R;
    if (typeof mode === 'function') { const L = mode(ctx, V) || []; for (const s of L) if (s > prog + 2 && out.length < NARR) out.push(s); R.po = out.length; return R; }
    // evenly from a to b, the same places whoever asks: what was pale before the ring lights up where it is
    const put = (a, b, from, to) => {
      const n = Math.max(1, Math.round((b - a) / KORAK));
      for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; if (s >= from && s <= to && out.length < NARR && !(mode === 'ovinki' && turnAt(idx(s) + 2) < 0.5)) out.push(s); }
    };
    const pred = (r) => r.s - r.r - 1.5, i = N.rings.indexOf(target), a = i > 0 ? N.rings[i - 1].s : odkod;
    if (prog > target.s + target.r) { R.nazaj = true; put(target.s + target.r + 2, prog - 4, 0, prog); R.po = out.length; return R; }
    if (pred(target) > a) put(a, pred(target), prog + 5, T.len);
    R.po = out.length;
    const next = po(target); if (next && pred(next) > target.s) put(target.s, pred(next), prog + 5, T.len);
    return R;
  }

  // the HUD's state
  function publish(ctx) {
    const st = ctx.state.vodenje || (ctx.state.vodenje = {});
    const t = N ? seq[k] : null, r = shown(), sAll = done.reduce((a, d) => a + d.pts, 0), mAll = done.reduce((a, d) => a + d.max, 0);
    const cur = t ? score(t, ctx) : { pts: 0, max: 0 }, say = t ? instrAt(t, prog) : { txt: '' };
    let dist = null;
    if (r) { const p = ctxRef && ctxRef.race && ctxRef.race.player; const off = p ? Math.hypot(p.x - r.x, p.z - r.z) : 0; dist = Math.max(0, Math.round(Math.max(r.s - prog, off))); }
    const nr = N ? N.rings.length : 0, nok = N ? N.rings.filter((q) => q.ok || q.miss).length : 0;
    Object.assign(st, {
      naloga: t ? t.st : (seq.length ? seq[seq.length - 1].st : 0), n: seq.length,
      id: t ? t.id : null, ime: t ? tr(t.ime) : '', navodilo: say.txt ? tr(say.txt) : '', ico: say.ico || icoFromPath(r),
      napredek: N ? (N.prog != null ? clamp(N.prog, 0, 1) : nr ? nok / nr : 0) : (fin ? 1 : 0),
      tocke: sAll + cur.pts, max: mAll + cur.max, cas: N ? +N.t.toFixed(2) : 0,
      cilj: r ? { x: r.x, z: r.z, r: r.r } : null, razdalja: dist, krog: r ? N.rings.indexOf(r) : -1, krogov: nr,   // (krog −1: the next task's)
      lokacija: loc, puscice: view.arr.length, opravljene: done.slice(), sporocilo: toast, konec: fin,
    });
  }

  // the API the themes use (V: the part itself)
  const V = {
    id: 'vodenje',
    naloga(def) {
      if (!def || !(def.st >= 1 && def.st <= 8)) return false;
      mine[def.st] = def;
      if (T && !trial) {   // running: a slot not started yet takes it now (the running one only before it has done anything)
        const i = seq.findIndex((d) => d.st === def.st);
        if (i > k) seq[i] = Object.assign({}, def);
        else if (i === k && N && N.t === 0 && !N.rings.some((r) => r.ok || r.miss)) { seq[i] = Object.assign({}, def); startTask(i, ctxRef); }
      }
      return true;
    },
    odjavi(st) { delete mine[st]; if (T && !trial) { const i = seq.findIndex((d) => d.st === st); if (i > k) seq[i] = Object.assign({}, PRIVZETE[st - 1]); } return true; },
    zaporedje(list) { trial = Array.isArray(list) && list.length ? list.slice() : null; return true; },
    privzete() { return PRIVZETE.map((d) => Object.assign({}, d)); },
    krog(x, z, r) { if (!N) return null; const q = ring({ x, z, r }, seq[k].s1); N.rings.push(q); view.dirty = true; return q; },
    krogi(list) { if (!N) return false; N.rings = rows(list, seq[k].s1); view.dirty = true; view.pop = 1; return true; },
    poPoti(s0, s1, korak, d, r) { const out = [], st = Math.max(1, korak || 10); for (let s = s0; s <= s1 + 1e-6; s += st) out.push({ s, d: d || 0, r: r || R0 }); return out; },
    do(s, r) { return V.krogi([{ s, r }]); },
    cilj() { return shown(); },
    cas() { return N ? N.t : 0; },
    navodilo(txt, ico) { if (N) N.say = { txt, ico }; },
    napredek(f) { if (N) N.prog = f; },
    konec() { if (N) N.end = true; },
    s() { return prog; },
    _view() { return { lit: view.ring ? 1 : 0, arr: view.arr.slice(), po: view.po, nazaj: view.nazaj, grey: view.grey.length }; },   // (the tests)

    made(race, ctx) {
      T = race.track; ctxRef = ctx; turnA = null; build();
      done = []; loc = 0; odkod = 0; view.po = 0; view.nazaj = false; toast = null; fin = false; view.grey = []; view.arr = []; view.ring = null;
      const P = race.player; lastS = P && P.q ? P.q.s : 0; prog = lastS > T.len / 2 ? lastS - T.len : lastS;
      startTask(0, ctx); publish(ctx);
    },
    step(dt, P, ctx) {
      if (!T || !P) return;
      ctxRef = ctx;
      if (P.q && isFinite(P.q.s)) {   // the path distance unwrapped (the start line: no jump from 0 to the path's end)
        let d = P.q.s - lastS; if (d < -T.len / 2) d += T.len; else if (d > T.len / 2) d -= T.len;
        prog += d; lastS = P.q.s;
      }
      if (N) {
        N.t += dt;
        const t = seq[k];
        // the lit ring: in it → out, the next lights at once (no stop); driven past it → missed
        for (let guard = 0; guard < 8; guard++) {
          const r = lit(); if (!r) break;
          const dx = P.x - r.x, dz = P.z - r.z;
          if (dx * dx + dz * dz < (r.r + HIT) * (r.r + HIT)) { r.ok = true; loc++; toast = { txt: tr(TXT.lokacija, loc), t: ctx.t }; }
          else if (t.zgresi !== false && prog > r.s + MISS) r.miss = true;
          else break;
          view.grey.push({ x: r.x, z: r.z, r: r.r }); if (view.grey.length > NGREY) view.grey.shift();
          view.dirty = true; view.pop = 1;
        }
        if (typeof t.step === 'function') t.step(dt, P, ctx, V);
        const over = N.end || (typeof t.done === 'function' ? !!t.done(ctx, V) : !lit());
        if (over) endTask(ctx);
      }
      const r = shown(), nr = view.ring;
      if (r !== nr) { view.ring = r; view.dirty = true; }
      const A = N ? arrows(ctx, r) : { arr: [], po: 0, nazaj: false }, a = A.arr;
      if (A.po !== view.po || A.nazaj !== view.nazaj || a.length !== view.arr.length || a.some((s, i) => Math.abs(s - view.arr[i]) > 0.05)) { view.arr = a; view.po = A.po; view.nazaj = A.nazaj; view.dirty = true; }
      publish(ctx);
    },
    over() { return fin; },
    stop() { T = null; N = null; seq = []; k = -1; fin = false; view.ring = null; view.grey = []; view.arr = []; view.dirty = true; },

    // the geometry: the lit ring (3 meshes), the grey outlines (1), the arrows (1) and their glow (1); no textures
    world(root, tex, api) {
      if (typeof THREE === 'undefined' || !THREE.InstancedMesh) return null;
      const ground = (x, z) => { const h = S.ground ? S.ground(x, z) : 0; return isFinite(h) ? h : 0; };
      const flat = (geo) => { geo.rotateX(-Math.PI / 2); return geo; };
      const paint = (geo, fn) => {   // vertex colours from fn(x, y, z) → [r, g, b]
        const p = geo.attributes.position, c = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; }
        geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
      };
      const merge = (list) => {   // (non-indexed position + color)
        let n = 0; const L = list.map((q) => { const q2 = q.index ? q.toNonIndexed() : q; n += q2.attributes.position.count; return q2; });
        const P = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
        for (const q of L) { P.set(q.attributes.position.array, o * 3); C.set(q.attributes.color.array, o * 3); o += q.attributes.position.count; }
        const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); return m;
      };
      const col = (hex, f) => { const c = new THREE.Color(hex); return [c.r * f, c.g * f, c.b * f]; };
      const mint = col(MINT, 1), white = [1, 1, 1], black = [0, 0, 0];
      const mat = (o) => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o));
      const add = (m, ro) => { m.renderOrder = ro; m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return m; };

      // the lit ring (one group: the plate, the glow, the wall and the beam), unit radius R0; scaled to the ring's r
      const G = new THREE.Group(); G.name = 'vodenje-krog'; G.visible = false; root.add(G);
      const ticks = [];
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, q = flat(new THREE.PlaneGeometry(0.3, 0.14)); q.translate(R0 - 0.585, 0, 0); q.rotateY(-a);
        ticks.push(paint(q, () => white));
      }
      const plate = merge([paint(flat(new THREE.RingGeometry(R0 - 0.42, R0, 56)), () => mint), paint(flat(new THREE.RingGeometry(R0 - 0.95, R0 - 0.75, 56)), () => white)].concat(ticks));
      const mPlate = new THREE.Mesh(plate, mat({ vertexColors: true, opacity: 0.95 })); mPlate.position.y = 0.05; mPlate.renderOrder = 6; G.add(mPlate);
      const glow = merge([paint(flat(new THREE.CircleGeometry(R0 - 0.95, 40)), () => col(MINT, 0.2)),
        paint(flat(new THREE.RingGeometry(R0, R0 + 1.6, 56, 1)), (x, y, z) => { const d = Math.hypot(x, z); return col(MINT, d < R0 + 0.1 ? 0.45 : 0); })]);
      const mGlow = new THREE.Mesh(glow, mat({ vertexColors: true, blending: THREE.AdditiveBlending, opacity: 1 })); mGlow.position.y = 0.04; mGlow.renderOrder = 5; G.add(mGlow);
      const wallG = new THREE.CylinderGeometry(R0, R0, 4.4, 56, 1, true); wallG.translate(0, 2.2, 0);
      const beamG = new THREE.CylinderGeometry(0.14, 0.14, 30, 8, 1, true); beamG.translate(0, 15, 0);
      const wall = merge([paint(wallG, (x, y) => (y < 0.1 ? col(MINT, 0.6) : black)), paint(beamG, (x, y) => (y < 0.1 ? col(MINT, 0.7) : black))]);
      const mWall = new THREE.Mesh(wall, mat({ vertexColors: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: false })); mWall.renderOrder = 7; G.add(mWall);
      for (const m of [mPlate, mGlow, mWall]) { m.frustumCulled = false; m.name = 'vodenje-krog-' + m.renderOrder; }

      // the grey outlines of the rings passed (one instanced mesh)
      const greyM = add(new THREE.InstancedMesh(flat(new THREE.RingGeometry(R0 - 0.3, R0, 48)), mat({ color: GREY, opacity: 0.34 }), NGREY), 4); greyM.name = 'vodenje-sivi'; greyM.count = 0;
      // the arrows: chevrons (one instanced mesh) and their glow (one, additive, fading further on: instance colours)
      const sh = new THREE.Shape(); sh.moveTo(-0.95, -1.15); sh.lineTo(0.15, -1.15); sh.lineTo(1.15, 0); sh.lineTo(0.15, 1.15); sh.lineTo(-0.95, 1.15); sh.lineTo(0.05, 0); sh.closePath();
      const arrM = add(new THREE.InstancedMesh(flat(new THREE.ShapeGeometry(sh)), mat({ color: 0xffffff, opacity: 0.92, side: THREE.DoubleSide }), NARR), 5); arrM.name = 'vodenje-puscice';
      const gg = paint(flat(new THREE.CircleGeometry(2.6, 24)), (x, y, z) => (Math.hypot(x, z) < 0.1 ? col(AMBER, 0.42) : black));
      const arrG = add(new THREE.InstancedMesh(gg, mat({ vertexColors: true, blending: THREE.AdditiveBlending }), NARR), 4); arrG.name = 'vodenje-puscice-sij';
      for (let i = 0; i < NARR; i++) { arrG.setColorAt(i, new THREE.Color(1, 1, 1)); arrM.setColorAt(i, new THREE.Color(AMBER)); }
      arrM.count = arrG.count = 0;   // (after the colours: their store is made for count of them)

      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Pv = new THREE.Vector3(), Sv = new THREE.Vector3(), Cc = new THREE.Color();
      let tPrev = 0, popT = 1;
      function frame() {
        const now = (g.performance ? g.performance.now() : Date.now()) / 1000, dt = tPrev ? Math.min(0.1, now - tPrev) : 0; tPrev = now;
        if (view.pop) { popT = 0; view.pop = 0; }
        popT = Math.min(1, popT + dt / POP);
        const r = T ? view.ring : null;
        if (r) {   // the lit ring: a short pop as it lights (0.55 → 1), a slow breathing of its glow
          const e = 1 - Math.pow(1 - popT, 3), s = r.r / R0 * (0.55 + 0.45 * e);
          G.visible = true; G.position.set(r.x, ground(r.x, r.z), r.z); G.scale.set(s, 1, s);
          mGlow.material.opacity = 0.75 + 0.25 * Math.sin(now * 3.2);
        } else G.visible = false;
        if (!view.dirty) return;
        view.dirty = false;
        const gl = T ? view.grey : [];
        for (let i = 0; i < gl.length; i++) { const q = gl[i]; Pv.set(q.x, ground(q.x, q.z) + 0.03, q.z); Sv.set(q.r / R0, 1, q.r / R0); Q.identity(); M.compose(Pv, Q, Sv); greyM.setMatrixAt(i, M); }
        greyM.count = gl.length; greyM.instanceMatrix.needsUpdate = true;
        const al = T ? view.arr : [], sc0 = (T && ctxRef && ctxRef.zone && ctxRef.zone.id === 'parkirisce') ? 1.1 : 1.4;
        for (let i = 0; i < al.length; i++) {
          const p = onPath(al[i], 0), pale = i >= view.po, sc = pale ? sc0 * 0.78 : sc0; Pv.set(p.x, ground(p.x, p.z) + 0.035, p.z); Q.setFromAxisAngle(Y, -p.hd + (view.nazaj ? Math.PI : 0));
          Sv.set(sc, 1, sc); M.compose(Pv, Q, Sv); arrM.setMatrixAt(i, M);
          Sv.set(sc * 0.9, 1, sc * 0.9); Pv.y -= 0.005; M.compose(Pv, Q, Sv); arrG.setMatrixAt(i, M);
          const f = pale ? 0.12 : 1 - 0.42 * Math.min(1, i / 8); arrG.setColorAt(i, Cc.setRGB(f, f, f)); arrM.setColorAt(i, Cc.setHex(pale ? PALE : AMBER));
        }
        arrM.count = al.length; arrG.count = al.length; arrM.instanceMatrix.needsUpdate = true; arrG.instanceMatrix.needsUpdate = true;
        arrG.instanceColor.needsUpdate = true; arrM.instanceColor.needsUpdate = true;
      }
      return { frame };
    },

    en: {
      'Prvi krog': 'The first ring', 'Levo in desno': 'Left and right', 'Med stožci': 'Between the cones', 'Okoli kroga': 'Round the circle',
      'Do vrat dirkališča': 'To the circuit\u2019s gate', 'Po stezi': 'Along the circuit', 'Dirka na stezi': 'The race on the circuit', 'Ulična dirka': 'The street race',
      'Zapelji do svetlečega kroga.': 'Drive to the glowing ring.',
      'Odlično! Zavij levo in zapelji do naslednjega kroga.': 'Great! Turn left and drive to the next ring.',
      'Zavij desno v širok koridor med stožci.': 'Turn right into the wide corridor between the cones.',
      'Vozi po sredini med stožci do naslednjega kroga.': 'Drive down the middle between the cones to the next ring.',
      'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.': 'Drive round the cars parked in a circle. Stay between the cones.',
      'Še en krog: zapelji okoli njega do izhoda.': 'One more circle: drive round it to the exit.',
      'Med kupoma slame do vrat dirkališča.': 'Between the two straw piles to the circuit\u2019s gate.',
      'Skozi vrata na štartno črto dirkališča.': 'Through the gate onto the circuit\u2019s start line.',
      'Steza je široka in ravna. Na koncu te čaka sotekmovalec.': 'The circuit is wide and flat. A rival waits for you at its end.',
      'Dirka naprej: 250 m po nadaljevanju steze. Premagaj sotekmovalca!': 'Race on: 250 m along the rest of the circuit. Beat your rival!',
      'Konec dirkališča. Ustavi pri črti STOP in zavij levo v mesto.': 'The end of the circuit. Stop at the STOP line and turn left into town.',
      'Ulična dirka po zavitih ulicah, v križiščih zavij za puščicami. Pazi na avte, ki vozijo nasproti!': 'Street race through twisty streets; at the junctions follow the arrows. Watch out for oncoming cars!',
      'Lokacija {0} dosežena': 'Location {0} reached', 'Naloga {0} opravljena': 'Task {0} complete', 'Krogi: {0}/{1}': 'Rings: {0}/{1}',
    },
  };
  S.add(V);
  g.SolaVodenje = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
