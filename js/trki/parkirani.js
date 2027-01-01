/* Parkirani avti ob progi (naloga P12 s table: »Parkirani avti ob progi = avti iz dirke. Namesto preprostih modelov naši avti; ob trku se
   premaknejo in poškodujejo enako kot tekmec na dirki (trk z istim izračunom, ne kot stena). … stoječ avto računa trke šele, ko se ga kdo
   dotakne. V šoli vožnje parkirani avti že reagirajo: uporabi isto rešitev.«). Naložena je pred js/core.js (index.html) kot druge
   datoteke js/trki/; stran brez nje ima ob progi preproste avte kot prej (varovalke typeof v js/render.js).

   Kako (ista rešitev kot js/sola/parkirani.js):
     - svet proge mest parkiranih avtov ne zgradi, ampak jih zapiše (js/world.js parkedCar, opts.parked → out.parked); riše jih
       js/render-parkirani.js kot avte iz igre (modeli iz prometa, kombi in poltovornjak), v barvi, ki jo je mesto imelo;
     - tukaj je fizika: vsako mesto je speč zapis v mreži. Avto dirke, ki bi se ga v naslednjem hipu dotaknil, ga zbudi: iz zapisa nastane
       Core.Car (zaklenjena kolesa), trk z njim računa Core.carCollide kot med tekmecema, škoda, vdrtine, stekla in odpadli deli so isti.
       Zbujen avto drsi na štirih zaklenjenih gumah, zadene druge parkirane in, če stoji znotraj ograje, ograjo (Core.wallCollide).
       Ko se ustavi in ni nikogar blizu, spet zaspi (ostane, kjer je obstal, poškodovan);
     - avto, ki stoji tam, kamor avto dirke ne more (za koncem odprte proge, na drugi višini, predaleč od ceste brez ograje), ni v
       mreži in ne računa nikoli.
   Avto prijatelja po spletu (net) parkiranega na tem telefonu ne premakne (kot v šoli); posnetek dirke parkiranih ne hrani. */
var TRKI_PARKIRANI = (function () {
  'use strict';
  // every track's parked cars are the race's own, but a frozen track's (test, pending: its world is not touched) and those named here
  // (a track kept with the simple ones: none now)
  const BREZ = {};
  const MU = 0.75, GR = 9.81;          // four locked tyres (the school's numbers)
  const LEAD = 0.12, MARGIN = 0.35;    // woken this many seconds and metres before the touch
  const BACK = 3, REST = 1;            // asleep again: still for REST s and no race car within BACK m more
  const ID0 = 2000;                    // their Car ids (the race's own: 0.., the school's 300.., the traffic's 500..)
  const CELL = 16, LEVEL = 3, OFF_Y = 2.5, END = 1.5, OUT = 4;
  // the old simple car's kind (js/world.js parkedCar: 0 saloon, 1 hatchback, 2 estate, 3 SUV, 4 van, 5 pick-up) → the game's models, the first that fits
  const VRSTE = [
    ['plimuzina', 'pkompaktni', 'pelektricni', 'pkupex', 'postri'],
    ['pmestni', 'pobli', 'pmalix', 'pokrogli', 'postri'],
    ['pdruzinski', 'pkompaktnix', 'pkompaktni'],
    ['pterenec', 'pkompaktnix'],
    ['superkombi'],
    ['gozdar'],
  ];
  const KRATKI = ['pmalix', 'pobli', 'pokrogli', 'pmestni'];   // where the kind's own do not fit beside a neighbour

  const velja = (id) => { const d = id && !BREZ[id] && typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS.find(x => x.id === id) : null; return !!d && !d.test && !d.pending; };
  const reach = (m) => Math.hypot(m.len, m.wid) / 2;
  const hex = (c) => typeof c === 'number' ? c : (Math.round(Math.min(1, Math.max(0, c[0])) * 255) << 16) | (Math.round(Math.min(1, Math.max(0, c[1])) * 255) << 8) | Math.round(Math.min(1, Math.max(0, c[2])) * 255);
  const hash = (x, z) => { let h = (Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };

  // two cars' boxes, a little apart (gap)? (separating axes)
  function boxes(ax, az, ah, al, aw, bx, bz, bh, bl, bw, gap) {
    const ca = Math.cos(ah), sa = Math.sin(ah), cb = Math.cos(bh), sb = Math.sin(bh), dx = bx - ax, dz = bz - az;
    const AX = [ca, sa, -sa, ca, cb, sb, -sb, cb], ha = [al / 2, aw / 2], hb = [bl / 2, bw / 2];
    for (let k = 0; k < 4; k++) {
      const ux = AX[k * 2], uz = AX[k * 2 + 1];
      const ra = ha[0] * Math.abs(ux * ca + uz * sa) + ha[1] * Math.abs(-ux * sa + uz * ca), rb = hb[0] * Math.abs(ux * cb + uz * sb) + hb[1] * Math.abs(-ux * sb + uz * cb);
      if (Math.abs(dx * ux + dz * uz) > ra + rb + gap) return false;
    }
    return true;
  }

  // places: out.parked of the track's world ([{ x, y, z, rot, col: [r, g, b], kind }]); race: the Race they stand beside
  function nova(race, places) {
    const C = typeof Core !== 'undefined' ? Core : null, T = race && race.track;
    if (!C || !T || !places || !places.length) return null;
    const M = new Map(); for (const m of C.MODELS) M.set(m.id, m);
    const list = [], act = [], hit = [], grid = new Map(), _q = { i: -1 };
    const key = (x, z) => (Math.floor(x / CELL) + 32768) * 65536 + (Math.floor(z / CELL) + 32768);
    const gAdd = (q) => { const k = q.key = key(q.x, q.z); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(q); };
    const gDel = (q) => { const a = grid.get(q.key), k = a ? a.indexOf(q) : -1; if (k >= 0) a.splice(k, 1); };
    const lvl = T.cross && T.cross.length > 0;
    let rs = 20261 + places.length; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;

    for (const p of places) {
      if (list.some(q => Math.abs(q.x - p.x) < 0.6 && Math.abs(q.z - p.z) < 0.6)) continue;   // (a place written down twice: one car)
      const ids = (VRSTE[p.kind] || VRSTE[0]).concat(KRATKI), h = hash(p.x, p.z), n = (VRSTE[p.kind] || VRSTE[0]).length; let m = null;
      for (const gap of [0.12, 0.02]) for (let k = 0; k < ids.length && !m; k++) {   // (a hand apart; where none fits so, a finger)
        const c = M.get(k < n ? ids[(h + k) % n] : ids[k]); if (!c) continue;
        if (!list.some(q => boxes(p.x, p.z, p.rot, c.len, c.wid, q.x, q.z, q.a, q.m.len, q.m.wid, gap))) m = c;
      }
      if (!m) continue;   // (one that fits beside its neighbours with no model: left out; the simple cars stood into one another there)
      const r = reach(m), g = T.query(p.x, p.z, -1, { i: -1 }), sl = g.s + (g.over || 0), ry = T.yAt(g), lim = g.d > 0 ? g.br : g.bl;
      const past = T.open ? (sl < 0.5 ? 0.5 - sl : sl > T.len - 0.5 ? sl - (T.len - 0.5) : 0) : 0;
      // where no car of the race comes: past the end of an open road, on another level, too far from a road without barriers (Race._offRoad)
      const never = !!p.far || past > r + END || Math.abs(p.y - ry) > OFF_Y || (T.unf ? Math.abs(g.d) - T.w - r > T.unf[0] + OUT : false);
      const q = { i: list.length, x: p.x, z: p.z, a: p.rot, y: p.y, x0: p.x, z0: p.z, a0: p.rot, ry, d: g.d, qi: g.i, m, col: hex(p.col), kind: p.kind, r,
        car: null, on: false, moved: false, still: 0, never, wall: !never && !past && Math.abs(g.d) + r < lim, key: 0 };
      list.push(q); if (!never) gAdd(q);
    }

    function wake(q) {
      gDel(q);
      if (!q.car) {
        const c = q.car = new C.Car(q.m, { id: ID0 + q.i, name: '', color: q.col, phys: race.opts && race.opts.phys });
        c.dmgMode = Math.max(1, race.opts && race.opts.damage != null ? race.opts.damage : 2);   // (as the school's: the parked ones take damage also where the player's own is off)
        c.locked = true; c.parked = true;
      }
      const c = q.car; c.x = c.px = q.x; c.z = c.pz = q.z; c.h = c.ph = q.a; c.vx = c.vz = c.w = 0; c.hitCar = c.hitWall = 0;
      T.query(c.x, c.z, c.q.i >= 0 ? c.q.i : q.qi, c.q); c.y = c.py = c.roadY = T.yAt(c.q);
      q.on = true; q.still = 0; act.push(q);
    }
    function sleep(q) {
      const k = act.indexOf(q); if (k >= 0) act.splice(k, 1); q.on = false;
      const c = q.car; q.x = c.x; q.z = c.z; q.a = c.h; gAdd(q);
    }
    // four locked tyres on the ground: each brakes its own way over it (js/sola/parkirani.js slide)
    function slide(c, dt) {
      const v = Math.hypot(c.vx, c.vz);
      if (v < 0.06 && Math.abs(c.w) < 0.05) { c.vx = c.vz = c.w = 0; return; }
      const ch = Math.cos(c.h), sh = Math.sin(c.h), u = c.m.len * 0.3, s = c.m.wid * 0.42, im = c.m.mass / c.I; let ax = 0, az = 0, aw = 0;
      for (let k = 0; k < 4; k++) {
        const a = k < 2 ? u : -u, b = k & 1 ? s : -s, rx = ch * a - sh * b, rz = sh * a + ch * b, px = c.vx - c.w * rz, pz = c.vz + c.w * rx, p = Math.hypot(px, pz), f = MU * GR / 4 / Math.max(p, 0.25);
        ax -= px * f; az -= pz * f; aw -= (rx * pz - rz * px) * f * im;
      }
      c.vx += ax * dt; c.vz += az * dt; c.w += aw * dt;
      c.x += c.vx * dt; c.z += c.vz * dt; c.h += c.w * dt;
    }
    const ok = (o) => !o.net && !o.fall && !(o.pitG && !o.pitS);   // (a friend's car over the net, one over the edge, a ghost in the pit lane: not theirs to touch)
    const level = (o, y) => !lvl || Math.abs((o.y || 0) - y) < LEVEL;   // (a road that crosses over itself: only the cars of the same level)
    // who may touch it in the next moment: the way the car goes in LEAD seconds passes within the two cars' reach
    function rouse(c, y) {
      const ex = c.x + c.vx * LEAD, ez = c.z + c.vz * LEAD, k = reach(c.m) + MARGIN, R = k + 3.2;
      const i0 = Math.floor((Math.min(c.x, ex) - R) / CELL), i1 = Math.floor((Math.max(c.x, ex) + R) / CELL), j0 = Math.floor((Math.min(c.z, ez) - R) / CELL), j1 = Math.floor((Math.max(c.z, ez) + R) / CELL);
      const dx = ex - c.x, dz = ez - c.z, L2 = dx * dx + dz * dz;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const a = grid.get((i + 32768) * 65536 + (j + 32768)); if (!a) continue;
        for (let n = a.length - 1; n >= 0; n--) {
          const q = a[n], qx = q.x - c.x, qz = q.z - c.z, t = L2 > 1e-9 ? Math.max(0, Math.min(1, (qx * dx + qz * dz) / L2)) : 0, ux = qx - dx * t, uz = qz - dz * t, d = q.r + k;
          if (ux * ux + uz * uz < d * d && (y == null ? level(c, q.ry) : Math.abs(q.ry - y) < LEVEL) && sweep(c, q)) wake(q);
        }
      }
    }
    // the two boxes, MARGIN apart, anywhere on the car's way of the next LEAD seconds (a car that only passes beside it wakes nobody)
    function sweep(c, q) {
      const n = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vz) * LEAD / 3));
      for (let k = 0; k <= n; k++) { const t = k / n * LEAD; if (boxes(c.x + c.vx * t, c.z + c.vz * t, c.h + c.w * t, c.m.len, c.m.wid, q.x, q.z, q.a, q.m.len, q.m.wid, MARGIN)) return true; }
      return false;
    }
    function closing(q, c, more) {
      const dx = c.x - q.x, dz = c.z - q.z, d = q.r + reach(c.m) + MARGIN + more + Math.hypot(c.vx, c.vz) * LEAD;
      return dx * dx + dz * dz < d * d;
    }

    function step(dt) {
      if (!(dt > 0) || !list.length) return;
      const cars = race.cars;
      for (let i = 0; i < cars.length; i++) if (ok(cars[i])) rouse(cars[i], null);
      for (let k = 0, n = act.length; k < n; k++) { const c = act[k].car; if (c.vx * c.vx + c.vz * c.vz > 0.01) rouse(c, c.y); }
      if (!act.length) return;
      for (const q of act) { const c = q.car; c.px = c.x; c.pz = c.z; c.ph = c.h; c.py = c.y; c.hitCar = c.hitWall = 0; if (c.vx || c.vz || c.w) slide(c, dt); }
      for (let i = 0; i < act.length; i++) {
        const c = act[i].car;
        for (let n = 0; n < cars.length; n++) { const o = cars[n]; if (ok(o) && level(o, c.y)) C.carCollide(o, c); }
        for (let j = i + 1; j < act.length; j++) { const o = act[j].car; if (Math.abs(c.vx) + Math.abs(c.vz) + Math.abs(c.w) + Math.abs(o.vx) + Math.abs(o.vz) + Math.abs(o.w) > 0) C.carCollide(c, o); }
      }
      for (let i = act.length - 1; i >= 0; i--) {
        const q = act[i], c = q.car, go = c.vx || c.vz || c.w;
        if (go || c.x !== q.x || c.z !== q.z) {
          T.query(c.x, c.z, c.q.i, c.q); c.y = c.roadY = T.yAt(c.q);
          // a barrier holds the one that stands inside it (or has come well inside); one from outside is not pulled in through it
          if (!q.wall) { const g = c.q, sl = g.s + (g.over || 0); if (Math.abs(g.d) + 1.2 < (g.d > 0 ? g.br : g.bl) && (!T.open || (sl > 2 && sl < T.len - 2))) q.wall = true; }
          if (go && q.wall) C.wallCollide(c, T, false, null, dt);
        }
        if (!q.moved && (go || c.x !== q.x || c.z !== q.z || c.dents.length || c.dmg > 0)) { q.moved = true; hit.push(q); }
        if (c.detach.length) { if (race.spawnDebris) for (const n of c.detach) race.spawnDebris(c, n, rnd); c.detach.length = 0; }
        q.x = c.x; q.z = c.z; q.a = c.h;
        if (c.vx || c.vz || c.w) q.still = 0;
        else {
          q.still += dt;
          if (q.still >= (q.moved ? REST : 0.1)) {
            let near = false;   // (one woken and not touched sleeps as soon as nobody is about to touch it)
            for (let n = 0; n < cars.length && !near; n++) if (ok(cars[n]) && (q.moved ? closing(q, cars[n], BACK) : sweep(cars[n], q))) near = true;
            for (let n = 0; n < act.length && !near; n++) { const o = act[n]; if (o !== q && (o.car.vx || o.car.vz) && closing(q, o.car, 0.5)) near = true; }
            if (!near) sleep(q);
          }
        }
      }
    }
    return { list, act, hit, step, ID0, track: T };
  }

  return { BREZ, VRSTE, ID0, velja, nova, reach, hex, boxes };
})();
