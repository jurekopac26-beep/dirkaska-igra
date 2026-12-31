/* Šola vožnje · naloge-parkirisce (T9): the parking lot's tasks, slots 1–5 of the guidance (js/sola/vodenje.js, SolaVodenje.naloga).
   As in the mock-up (maketa-sola/steza.js LOC1–LOC5, maketa.js »igranje«): each task is one drive to one lit ring, no stopping in it
   (the ring goes out as the car passes and the next task lights its ring at once); the mock-up has no parking or stopping task, so
   none here. The rings at the mock-up's places, game (x, z) = mock-up (x, z) (js/tracks/sola.js), radius 3.3 m (the mock-up's R):

     st  id    name                  ring (x, z)          on the path s   the reference time (s)
     1   p1    Prvi krog             (12.8, 19)            47.5 m          7.2  (from the start)
     2   p2    Levo in desno         (47.2, 12.2)          83   m          5.2
     3   p3    Med stožci            (103.2, 33.3)        149.7 m         10.7
     4   p4    Okoli kroga           (110, 8.1)           184.4 m          5.7
     5   p5    Do vrat dirkališča    (84.5, -42.8)        244.5 m          8.9  (the gate: the circuit's start line)

   The reference time: a calm drive (20–35 km/h by the bend's radius, 2 m/s² up, 3 m/s² down)
   replayed on the game's path, from ring to ring.

   SCORING (the mock-up shows only the drive's time, its missions and the posts knocked; here per task, of 100):
     the ring reached           50   (missed: driven 15 m past it, the guidance's rule → the task gives 0 and ends)
     the time to the ring       30   full at the mock-up's time or less, falling evenly to 0 at twice it
     the posts                  20   less 5 for each post knocked during the task (0 at 4 or more)
   The 5 tasks: 500 at most. Before its ring is reached a running task shows 0 (of 100).

   THE POSTS (T8, js/sola/stebricki.js, not here): read from ctx.state.stebricki = { zbiti, vseh } when it is there:
     zbiti  the posts knocked so far in this drive (a number; a list is counted by its length), never falling
     vseh   how many posts there are
   A task counts the ones knocked between its start and its end. Without ctx.state.stebricki: 0 knocked.

   ctx.state['naloge-parkirisce'] = { naloge: [{ st, id, ref, cas, krog, zbiti, pts }] }: each task started so far (cas: its time to
   the ring, s, null until then; krog: true reached, false missed, null running), for the HUD and the results (T12, T13).
   Texts in Slovenian, their English in en (del.en → Lang). */
(function (g) {
  'use strict';
  const S = g.Sola; if (!S) return;
  const R = 3.3, HIT = 50, TIME = 30, POSTS = 20, PER_POST = 5;
  const tr = (s, ...a) => (g.Lang ? g.Lang.tr(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i]));
  const TXT = { ok: 'Krog: {0} s · stebrički: {1}', miss: 'Krog zgrešen' };
  const dec = (v) => (g.Lang && g.Lang.dec ? g.Lang.dec(v.toFixed(1)) : v.toFixed(1));

  // the tasks: the ring (the mock-up's place), the mock-up's time, the instructions along the path (s: from where on, m)
  const TASKS = [
    { st: 1, id: 'p1', ime: 'Prvi krog', x: 12.8, z: 19, s1: 47.5, ref: 7.2,
      navodila: [{ s: 0, txt: 'Zapelji do svetlečega kroga.', ico: 'S' }] },
    { st: 2, id: 'p2', ime: 'Levo in desno', x: 47.2, z: 12.2, s1: 83, ref: 5.2,
      navodila: [{ s: 0, txt: 'Odlično! Zavij levo in zapelji do naslednjega kroga.', ico: 'L' }] },
    { st: 3, id: 'p3', ime: 'Med stožci', x: 103.2, z: 33.3, s1: 149.7, ref: 10.7,
      navodila: [{ s: 0, txt: 'Zavij desno v širok koridor med stožci.', ico: 'R' }, { s: 122, txt: 'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', ico: 'L' }] },
    { st: 4, id: 'p4', ime: 'Okoli kroga', x: 110, z: 8.1, s1: 184.4, ref: 5.7,
      navodila: [{ s: 0, txt: 'Še en krog: zapelji okoli njega do izhoda.', ico: 'L' }] },
    { st: 5, id: 'p5', ime: 'Do vrat dirkališča', x: 84.5, z: -42.8, s1: 244.5, ref: 8.9,
      navodila: [{ s: 0, txt: 'Med kupoma slame do vrat dirkališča.', ico: 'S' }, { s: 222, txt: 'Skozi vrata na štartno črto dirkališča.', ico: 'F' }] },
  ];

  const run = {};   // st → { ring, ref, base, cas, krog, zbiti }: the running drive's tasks

  const knocked = (ctx) => {
    const o = ctx && ctx.state && ctx.state.stebricki; if (!o) return 0;
    const z = Array.isArray(o.zbiti) ? o.zbiti.length : +o.zbiti;
    return isFinite(z) && z > 0 ? z : 0;
  };
  function publish(ctx) {
    const st = ctx.state['naloge-parkirisce'] || (ctx.state['naloge-parkirisce'] = {});
    st.naloge = TASKS.filter((t) => run[t.st]).map((t) => { const r = run[t.st];
      return { st: t.st, id: t.id, ref: t.ref, cas: r.cas, krog: r.krog, zbiti: r.zbiti, pts: points(r).pts }; });
  }
  function points(r) {
    if (!r || !r.krog) return { pts: 0, time: 0, posts: 0 };
    const f = r.cas <= r.ref ? 1 : Math.max(0, 2 - r.cas / r.ref);
    const time = Math.round(TIME * f), posts = Math.max(0, POSTS - PER_POST * r.zbiti);
    return { pts: HIT + time + posts, time, posts };
  }

  function task(t) {
    return {
      st: t.st, id: t.id, zone: 'parkirisce', ime: t.ime, s1: t.s1, navodila: t.navodila, puscice: 'pot',
      start(ctx, V) {   // the one ring at the mock-up's place (its object kept: reached or missed, read in step)
        if (t.st === 1) for (const k of Object.keys(run)) delete run[k];   // (a new drive; made() runs after the guidance has started task 1)
        V.krogi([]);
        run[t.st] = { ring: V.krog(t.x, t.z, R), ref: t.ref, base: knocked(ctx), cas: null, krog: null, zbiti: 0 };
        publish(ctx);
      },
      step(dt, P, ctx, V) {
        const r = run[t.st]; if (!r || r.krog !== null) return;
        r.zbiti = Math.max(0, knocked(ctx) - r.base);
        if (r.ring && r.ring.ok) { r.krog = true; r.cas = V.cas(); }
        else if (!r.ring || r.ring.miss) r.krog = false;
        if (r.krog !== null) publish(ctx);
      },
      done(ctx) { const r = run[t.st]; return !r || r.krog !== null; },
      score(ctx) {
        const r = run[t.st]; if (!r) return { pts: 0, max: 100, txt: '' };
        const p = points(r);
        return { pts: p.pts, max: 100, txt: r.krog === false ? tr(TXT.miss) : r.krog ? tr(TXT.ok, dec(r.cas), r.zbiti) : '' };
      },
    };
  }

  const del = {
    id: 'naloge-parkirisce',
    tasks: TASKS.map((t) => Object.assign({}, t)),   // (the tests: the rings' places and the mock-up's times)
    made(race, ctx) { if (!run[1]) publish(ctx); },
    stop() { for (const k of Object.keys(run)) delete run[k]; },
    en: {
      'Krog: {0} s · stebrički: {1}': 'Ring: {0} s · posts: {1}',
      'Krog zgrešen': 'Ring missed',
    },
  };
  S.add(del);
  // the slots: now when the guidance is loaded (index.html: js/sola/vodenje.js before this file); otherwise at the drive's start
  const reg = () => { if (!g.SolaVodenje) return false; for (const t of TASKS) g.SolaVodenje.naloga(task(t)); return true; };
  if (!reg()) del.opts = () => { reg(); return {}; };
  g.SolaParkirisce = del;
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})(typeof globalThis !== 'undefined' ? globalThis : this);
