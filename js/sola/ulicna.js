/* Šola vožnje · ulicna (T11): the town's last part (zone 'mesto', s 1170 → 1854): the street drive and the street race, the three rivals
   on the streets and a little traffic.

   One task in vodenje's sequence (SolaVodenje.naloga, slot 8: the circuit's two races, T10, take the slots 6 and 7), in two phases with
   100 points each (the mock-up's misija 7 and 8; ctx.state.ulicna.naloge holds both):
     voznja   ulična vožnja (task 7): from the circuit's end (s 1120) down the approach street, STOP at the line (z 189.75, s ≈ 1171),
              left at J0 into the town, on the right-hand lane (+1.65 m from the street's middle) to the race's grid; the rings (vodenje's):
              at the STOP line, past J0 (both spanning the right-hand lane and the driving line T.rl), the player's grid slot (back right, s 1289, +4.3 m). Points: stopped at the line 30 (crawled 15),
              3 rings × 15, the right-hand lane 25 × the share of the time on it (s 1176–1285), −5 for each touch of a traffic car.
              On its grid slot (or once past it) the player is put there, stopped and held (P.locked), and the race begins.
     dirka    ulična dirka (task 8): 500 m from the line at s 1300 to the finish at s 1800 (the street race of the mock-up, the junctions J1 R,
              J2 L, J3 L, J4 L in it). The grid (rows 9 m apart, the front row 2 m behind the line): front right +4.3, front left +1.2 the
              rivals in the order they arrive, back left +1.2 the third, back right +4.3 the player. Once the rivals are on it (or 12 s on:
              the late ones are put there), 2 s intro and 3 s red lights, then green (the rivals' reactions 0.2, 0.1, 0.25 s). One ring
              at the finish; the task is over when the player crosses it. Points: by place 70 / 50 / 35 / 20, clean driving 30 (−10 for
              each touch of a traffic car or a rival).
   The task's score (vodenje's line) is the sum of both (max 200), its txt both parts' points.

   Rivals: the same three cars as on the circuit (T10: Sola.ctx.parts['tekmeci-steza'].cars()); this part takes each one over (free(c),
   then c.ctl its own) once it is past the circuit's finish (s > 1122) while the task runs and T10's tasks are over (its st.phase 'done' or 'idle'). Without T10 (the tests) opts() asks for 3 AI
   cars and this part paints, names and holds them itself, and puts them on the approach (s 1135, 1145, 1155) when the task starts.
   Every move is c.ctl (Core.Race.step) with its own controller (del.vozi: pure pursuit along the path offset by a lane, a speed profile
   from the curvature of that line, k / (1 − k·d), a lateral 5.5 m/s² and 4 m/s² of braking ahead, and a gap to the car in front):
     calm     the approach and the first street at ≤ 12 m/s on +1.65 m, a stop at the STOP line (1 s), then on
     grid     from s 1240 its grid slot (≤ 9 m/s, a stop within 0.5 m), then held there on its brakes (wait)
     race     from green: ≤ 17 m/s × 0.94 / 0.97 / 1.0, on its race lane (the front right one +3.3 m, the left ones +1.3 m: ≥ 2.9 m from the
              parked cars and buildings all the way, SolaTelesa's bodies, which the AI does not know); with the player alongside
              (≤ 6.5 m) it eases up to 0.5 m off the player's line (kept 0.8–4.6 m) and to 97 % of its pace, so it gives room
     done     past the finish: brakes to a stop on its own lane (s 1846, 1838, 1830 by its place) and stays
   No new keys on a car (core.js keeps them to one order): only ctl, color, name, locked, relT, inThr/inBrk/inSteer/inHand and the 'stuck'
   timers (kept at nought while a rival is held or slowed on purpose: no Race.rescue).

   Traffic (TN cars, not race cars: kinematic, from this file): on the oncoming lane only (−1.65 m: the lanes at ±4.95 m are 1.3 m from the
   parked cars, too tight), driving the path backwards (towards the player) at ≤ 8.5 m/s, slower in the corners, stopping for whatever
   is ahead in its lane (7 m), turning right into the approach street at J0 (so it never crosses the player's line at a junction) and
   gone where the player does not see it (back at s 1850, out of sight, a few seconds later). Solid for the cars (del.wall, an oriented
   box each). Light colours only, no lettering; drawn with two InstancedMeshes (2 draw calls for all of them).

   HUD state (for T12):
     ctx.state.dirka   { mesto, vseh, odstevanje, doCilja, napredek, cas } (T10's format: the place now, 4, s to the green while the
                       lights are on, m to the finish, 0..1, the race's time) from the intro until 4 s after the player's finish
     ctx.state.ulicna  { faza: 'idle' | 'voznja' | 'zbor' | 'intro' | 'luci' | 'dirka' | 'konec', naloge: [{ id, ime, pts, max, txt }]
                       (task 7, then task 8, as each is done), kontakti: { voznja, dirka }, promet: [{ x, z, h }] (the traffic now, for the
                       map), tekmeci: the rivals' places once known }
   Interfaces for the tests: del.naloga (the task's def, for SolaVodenje.zaporedje), del.tasks (the same task in T10's form: start/step/done/score), del.vozi(c, dt, o) (the controller), del.nastavi
   ({ tekmeci, promet }) (off: no rivals / no traffic), del.cars(), del.promet() (the traffic's boxes).
   Not here: the town's geometry and bodies (T7, svet-mesto), the circuit's races (T10), the HUD (T12). */
(function (g) {
  'use strict';
  const S = g.Sola; if (!S) return;
  const ID = 'ulicna';
  const lt = (s, ...a) => (g.Lang && g.Lang.tr ? g.Lang.tr(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i]));
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const CSK = () => (typeof Core !== 'undefined' ? Core : g.Core).CSK;

  const TAKE = 1122, J0X = 1198, LINE = 1300, FIN = 1800;      // the path's s: rivals taken over, past J0, the race's line and finish
  const CALM = 1.65, GL = 1.2, GR = 4.3, ROW_F = 1298, ROW_B = 1289;
  const SLOTS = [{ s: ROW_F, d: GR, lane: 3.3 }, { s: ROW_F, d: GL, lane: 1.3 }, { s: ROW_B, d: GL, lane: 1.3 }];   // by arrival
  const ME = { s: ROW_B, d: GR };                              // the player's slot: back right
  const F = [0.94, 0.97, 1.0], REACT = [0.2, 0.1, 0.25], INTRO = 2, LIGHTS = 3, WAITMAX = 12;
  const PLACE = [70, 50, 35, 20];
  const COLS = [0xffc61a, 0x3cc45a, 0xff7a1a];                 // the rivals without T10 (T10's colours)
  const TL = -1.65, TN = 3, TV = 8.5, TLEN = 4.3, TWID = 1.8, TSPAWN = 1850;
  const TCOLS = [0x2ec4f0, 0xf05ab4, 0xf5f5f0, 0x9bd62f, 0xa55cf0, 0xffa24a, 0x1fc7a8, 0x8fd8ff];   // light (svet-mesto's palette)

  const cfg = { tekmeci: true, promet: true };
  let race = null, T = null, cx = null, V = null, cars = [], ctl = [], t10 = null;
  const mine = [false, false, false];
  const R = [0, 1, 2].map(() => ({ mode: 'off', slot: -1, stopT: 0, stopped: false, fin: -1, slow: false }));
  const U = { want: false, pPlace: 0, ph: 'idle', t: 0, phT: 0, sStop: 1171, next: 0, tg: 0, pT: 0, order: [], hits: [], respT: 0, pb: undefined };
  const voz = { vmin: Infinity, rings: [false, false, false], rT: 0, aT: 0, pts: 0, done: false };
  const st = { faza: 'idle', naloge: [], kontakti: { voznja: 0, dirka: 0 }, promet: [], tekmeci: [] };
  const dk = { mesto: 0, vseh: 4, odstevanje: 0, doCilja: 0, napredek: 0, cas: 0 };
  const TR = [];                                               // traffic: { on, s, v, col, x, z, h, y, hit }
  const _p = { x: 0, z: 0, i: 0 }, _q = { x: 0, z: 0, i: 0 };

  // ---- the path: a point at s, d off the middle (interpolated between the samples; +d right of travel)
  function at(s, d, o) {
    const f = clamp(s / T.ds, 0, T.N - 1.001), i = Math.floor(f), u = f - i, j = i + 1;
    const nx = T.nx[i] + (T.nx[j] - T.nx[i]) * u, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * u;
    o.x = T.px[i] + (T.px[j] - T.px[i]) * u + nx * d; o.z = T.pz[i] + (T.pz[j] - T.pz[i]) * u + nz * d; o.i = i;
    return o;
  }
  function speed(c) { return Math.hypot(c.vx || 0, c.vz || 0); }
  function hold(c) { c.inThr = 0; c.inBrk = speed(c) > 0.6 ? 1 : 0.1; c.inSteer = 0; c.inHand = 1; }
  function put(c, s, d) {
    const i = T.idx(s);
    c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]);
    if (T.hasElev) c.y = c.py = T.hy[i];
    c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s;
    c.vx = c.vz = 0; c.steer = 0; c.gear = 1; c.shiftT = 0; c.dist = c.q.s - T.startS;
  }
  // steer towards (tx, tz): the path rate the arc through it needs, as a share of the cap (Core's AI, aiDrive's last lines)
  function steerAt(c, tx, tz) {
    const v = Math.max(0, c.vl || 0), hA = c.speed > 3 ? Math.atan2(c.vz, c.vx) : c.h, ch = Math.cos(hA), sh = Math.sin(hA);
    const dx = tx - c.x, dz = tz - c.z, lx = dx * ch + dz * sh, ly = -dx * sh + dz * ch, dist = Math.max(3, Math.hypot(lx, ly));
    const kap = 2 * Math.sin(Math.atan2(ly, lx)) / dist, wNeed = v * kap;
    c.inSteer = clamp((wNeed + CSK().aiKw * (wNeed - (c.wPath || 0))) / Math.max(0.05, c.csWcap || 1), -1, 1);
  }
  // the pedals for a target speed (held at a standstill on a touch of brake and the handbrake: a held brake engages reverse)
  function pedal(c, v, vT) {
    c.inHand = 0;
    if (vT < 0.25) { if (v > 0.6) { c.inThr = 0; c.inBrk = 1; } else { c.inThr = 0; c.inBrk = 0.1; c.inHand = 1; } return; }
    if (v < vT - 0.2) { c.inThr = clamp(0.15 + (vT - v) * 0.3, 0, 1); c.inBrk = 0; }
    else if (v > vT + 0.4) { c.inThr = 0; c.inBrk = clamp((v - vT) / 3 + 0.25, 0, 1); }
    else { c.inThr = 0.1; c.inBrk = 0; }
    if (v < 0.6 && c.inThr < 0.1 && c.inBrk > 0.1) { c.inBrk = 0.1; c.inHand = 1; }
  }
  // the speed allowed behind the cars (and traffic) ahead in this lane
  function follow(c, s, lane, aB) {
    let vT = Infinity;
    const cs = race ? race.cars : [];
    for (const o of cs) {
      if (o === c || !o.q) continue;
      const ds = o.q.s - s; if (ds <= 0 || ds > 40) continue;
      if (Math.abs(o.q.d - lane(o.q.s)) > 2) continue;
      const ov = Math.max(0, o.vl || 0), gap = ds - 4.6;
      vT = Math.min(vT, ov + Math.sqrt(2 * aB * Math.max(0, gap - 3)));
    }
    for (const t of TR) {
      if (!t.on) continue;
      const ds = t.s - s; if (ds <= 0 || ds > 40) continue;
      if (Math.abs(TL - lane(t.s)) > 2) continue;
      vT = Math.min(vT, Math.sqrt(2 * aB * Math.max(0, ds - 7.6)));
    }
    return vT;
  }
  // the controller: o = { lane: number | fn(s), vmax, stopAt (s to stop at), aStop, Ld, aLat, aBrk, sam (no gap to the car ahead) };
  // returns the target speed
  function vozi(c, dt, o) {
    o = o || {};
    const s = c.q ? c.q.s : 0, v = Math.max(0, c.vl != null ? c.vl : speed(c));
    const L = o.lane, lane = typeof L === 'function' ? L : () => (L || 0);
    const Ld = o.Ld || Math.max(4, 3 + 0.45 * v);
    const sT = Math.min(s + Ld, T.len - 0.5);
    at(sT, lane(sT), _p); steerAt(c, _p.x, _p.z);
    const vmax = o.vmax || 12, aL = o.aLat || 5.5, aB = o.aBrk || 4;
    let vT = vmax;
    const look = Math.min(80, v * v / (2 * aB) + 12);
    for (let ds = 0; ds <= look; ds += 2) {
      const ss = s + ds; if (ss >= T.len) break;
      const k0 = T.k[T.idx(ss)], ke = Math.abs(k0 / (1 - k0 * lane(ss)));
      if (ke > 1e-4) { const vc = Math.min(vmax, Math.sqrt(aL / ke)); vT = Math.min(vT, Math.sqrt(vc * vc + 2 * aB * ds)); }
    }
    if (o.stopAt != null) vT = Math.min(vT, Math.sqrt(2 * (o.aStop || 2.5) * Math.max(0, o.stopAt - s)));
    if (!o.sam) vT = Math.min(vT, follow(c, s, lane, aB));
    pedal(c, v, vT);
    return vT;
  }

  // ---- the rivals
  function laneOf(k, s) {
    const r = R[k];
    if (r.mode === 'calm' || r.mode === 'grid' || r.mode === 'wait') {
      let d = CALM + (GL - CALM) * sstep(1240, 1260, s);
      if (r.slot === 0) d += (GR - GL) * sstep(1291, 1297.5, s);
      return d;
    }
    const sl = SLOTS[r.slot] || SLOTS[1];
    return sl.d + (sl.lane - sl.d) * sstep(sl.s + 2, sl.s + 30, s);
  }
  function rivalCtl(k) {
    const lane = (s) => laneOf(k, s);
    return (c, rc, dt) => {
      const r = R[k], v = Math.max(0, c.vl || 0), s = c.q.s;
      let vT;
      if (r.mode === 'calm') vT = vozi(c, dt, { lane, vmax: 12, stopAt: r.stopped ? null : U.sStop - 2.3 });
      else if (r.mode === 'grid') { const sl = SLOTS[r.slot]; vT = vozi(c, dt, { lane, vmax: Math.min(9, Math.sqrt(2 * 2.5 * Math.max(0, sl.s - s))), Ld: Math.max(3, 2 + 0.5 * v) }); }
      else if (r.mode === 'race') {
        // room for the player alongside: ease off their line (≤ 0.5 m, rate-limited, never under 0.8 m from the centre or over 4.6 m)
        const P = rc.player, q = P && P.q, base = lane(s);
        let want = 0;
        if (q && Math.abs(q.s - s) < 6.5) { const dd = base - q.d; if (Math.abs(dd) < 2.7) want = clamp(Math.sign(dd || 1) * (2.7 - Math.abs(dd)), -0.5, 0.5); }
        r.off = (r.off || 0) + clamp(want - (r.off || 0), -dt, dt);
        const ln = (ss) => clamp(lane(ss) + r.off, 0.8, 4.6);
        vT = vozi(c, dt, { lane: ln, vmax: 17 * F[k] * (want ? 0.97 : 1) });
      }
      else if (r.mode === 'done') vT = vozi(c, dt, { lane, vmax: 12, stopAt: 1846 - 8 * U.order.indexOf(k) });
      else { hold(c); vT = 0; }
      r.slow = vT < 1.5;
    };
  }
  function setMode(k, m) {
    const r = R[k], c = cars[k]; r.mode = m;
    if (m === 'off') { c.ctl = hold; c.locked = true; } else { c.ctl = ctl[k]; c.locked = false; }
  }
  // T10's tasks over (its st.phase 'done' or 'idle') before its cars are taken over
  function t10free() {
    const p = t10 && t10.st ? t10.st.phase : (cx && cx.state && cx.state['tekmeci-steza'] ? cx.state['tekmeci-steza'].phase : null);
    return !p || p === 'done' || p === 'idle';
  }
  function take(k) {
    const c = cars[k];
    if (t10 && typeof t10.free === 'function') t10.free(c);
    mine[k] = true; setMode(k, 'calm'); R[k].stopped = false; R[k].stopT = 0; R[k].slot = -1;
  }
  function rivals(dt) {
    for (let k = 0; k < cars.length; k++) {
      const c = cars[k], r = R[k], s = c.q.s, v = Math.max(0, c.vl || 0);
      if (!mine[k]) { if (U.ph !== 'idle' && s > TAKE && t10free()) take(k); else continue; }
      if (r.mode === 'calm') {
        if (!r.stopped) {
          if (v < 0.8 && s > U.sStop - 5.3) { r.stopT += dt; if (r.stopT > 1) r.stopped = true; }
          if (s > U.sStop + 1) r.stopped = true;
        }
        if (s >= 1240 && r.slot < 0) { r.slot = U.next++; r.mode = 'grid'; }
      } else if (r.mode === 'grid') {
        if (SLOTS[r.slot].s - s < 0.5 && v < 0.5) r.mode = 'wait';
      } else if (r.mode === 'wait') {
        if (U.ph === 'dirka' && U.t - U.tg >= REACT[k]) r.mode = 'race';
      } else if (r.mode === 'race') {
        if (s >= FIN) { r.fin = U.t - U.tg; U.order.push(k); r.mode = 'done'; }
      }
      if (r.mode === 'wait' || r.mode === 'off' || r.slow) { c.stuckT = 0; c.wrongT = 0; c.relT = 0; }
    }
  }
  function allWaiting() { for (let k = 0; k < cars.length; k++) if (R[k].mode !== 'wait') return false; return true; }
  function latecomers() {
    const used = new Set(R.filter((r, k) => k < cars.length && r.slot >= 0).map((r) => r.slot));
    for (let k = 0; k < cars.length; k++) {
      if (R[k].mode === 'wait') continue;
      if (!mine[k]) take(k);
      if (R[k].slot < 0) { let j = 0; while (used.has(j)) j++; R[k].slot = j; used.add(j); U.next = Math.max(U.next, j + 1); }
      const sl = SLOTS[R[k].slot]; put(cars[k], sl.s, sl.d); R[k].mode = 'wait';
    }
  }

  // ---- traffic
  function spawn(t, s) { t.on = true; t.s = s; t.v = TV; t.hit = false; pose(t); }
  function pose(t) {
    at(t.s, TL, _p); at(Math.max(0, t.s - 1), TL, _q);
    t.x = _p.x; t.z = _p.z; t.h = Math.atan2(_q.z - _p.z, _q.x - _p.x);
    t.y = T.hasElev ? T.hy[_p.i] : 0;
  }
  function traffic(dt) {
    const P = race.player, cs = race.cars;
    let n = 0;
    for (const t of TR) {
      if (!t.on) continue;
      let vT = TV;
      for (let ds = 0; ds <= 24; ds += 2) {
        const ss = t.s - ds; if (ss < 0) break;
        const k0 = T.k[T.idx(ss)], ke = Math.abs(k0 / (1 - k0 * TL));
        if (ke > 1e-4) { const vc = Math.max(4, Math.sqrt(2.5 / ke)); vT = Math.min(vT, Math.sqrt(vc * vc + 4 * ds)); }
      }
      for (const o of cs) {
        if (!o.q) continue;
        const ds = t.s - o.q.s; if (ds <= 0 || ds > 25) continue;
        const inLane = Math.abs(o.q.d - TL) < 2;
        const crossing = t.s < 1205 && o.q.s > 1110 && o.q.s < 1195 && o.q.d < 0.5;   // a rival crossing the approach street
        if (inLane || crossing) vT = Math.min(vT, Math.max(0, ds - 7) * 0.6);
      }
      for (const u of TR) { if (u === t || !u.on) continue; const ds = t.s - u.s; if (ds > 0 && ds < 25) vT = Math.min(vT, Math.max(0, ds - 7) * 0.6); }
      t.v = t.v < vT ? Math.min(vT, t.v + 1.5 * dt) : Math.max(vT, t.v - 4 * dt);
      t.s -= t.v * dt;
      const far = Math.hypot(P.x - t.x, P.z - t.z) > 60;
      if (t.s < 1125 || (t.s < 1195 && (far || P.q.s > t.s + 15))) { t.on = false; continue; }
      pose(t); n++;
    }
    // back at the far end of the streets once out of the player's sight
    U.respT += dt;
    if (n < TN && U.respT > 4) {
      at(TSPAWN, TL, _p);
      const clear = TR.every((t) => !t.on || Math.abs(t.s - TSPAWN) > 30) && cs.every((o) => !o.q || Math.abs(o.q.s - TSPAWN) > 12 || o.q.d > 0.5);
      if (clear && Math.hypot(P.x - _p.x, P.z - _p.z) > 90) { const t = TR.find((u) => !u.on); spawn(t, TSPAWN); U.respT = 0; }
    }
    st.promet.length = 0;
    for (const t of TR) if (t.on) st.promet.push({ x: t.x, z: t.z, h: t.h });
  }
  // »Na progo« in the streets: Race.rescue puts the player on the driving line, which lies in the oncoming lane in places, in front of the
  // same traffic car that stands there waiting for them, so neither ever moved and every tap put them back in the same spot. Here the
  // player goes on to a free place in the right-hand lane, and the traffic by them and on the next 30 m is gone (it comes back at the far end)
  function resen() {
    const P = race.player, s0 = P.q.s;
    if (P.locked || s0 < TAKE || s0 > T.len - 12) return;
    const free = (s, d) => { at(s, d, _p); const h = T.hd[_p.i]; return race.cars.every((c) => c === P || !touch(_p.x, _p.z, h, lenOf(P), widOf(P), c.x, c.z, c.h, lenOf(c), widOf(c), 0.3)); };
    let s = s0, d = CALM;
    find: for (const ds of [0, -3, -6, 3, 6]) for (const dd of [CALM, 3.3, 0.4]) if (free(s0 + ds, dd)) { s = s0 + ds; d = dd; break find; }
    at(s, d, _p);
    const i = _p.i, v = speed(P), h = T.hd[i];
    P.place(_p.x, _p.z, h); if (T.hasElev) P.y = P.py = T.hy[i];
    P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.dist += P.q.s - s0;
    for (const t of TR) if (t.on && t.s > s - 8 && t.s < s + 30) t.on = false;
    U.respT = 0;
  }
  // a car's box against a traffic car's (the four corners of each in the other, with a margin)
  function boxIn(bx, bz, bh, hx, hz, x, z, m) {
    const c = Math.cos(bh), s = Math.sin(bh), dx = x - bx, dz = z - bz;
    return Math.abs(dx * c + dz * s) < hx + m && Math.abs(-dx * s + dz * c) < hz + m;
  }
  function touch(ax, az, ah, al, aw, bx, bz, bh, bl, bw, m) {
    for (const [A, B] of [[[ax, az, ah, al, aw], [bx, bz, bh, bl, bw]], [[bx, bz, bh, bl, bw], [ax, az, ah, al, aw]]]) {
      const c = Math.cos(A[2]), s = Math.sin(A[2]);
      for (const u of [-1, 1]) for (const w of [-1, 1]) {
        const x = A[0] + c * u * A[3] / 2 - s * w * A[4] / 2, z = A[1] + s * u * A[3] / 2 + c * w * A[4] / 2;
        if (boxIn(B[0], B[1], B[2], B[3] / 2, B[4] / 2, x, z, m)) return true;
      }
    }
    return false;
  }
  const lenOf = (c) => (c.m && c.m.len) || 4.3, widOf = (c) => (c.m && c.m.wid) || 1.8;
  function contacts() {
    const P = race.player, ph = U.ph === 'voznja' ? 'voznja' : U.ph === 'dirka' && !U.pT ? 'dirka' : null;
    TR.forEach((t, j) => {
      const now = t.on && touch(P.x, P.z, P.h, lenOf(P), widOf(P), t.x, t.z, t.h, TLEN, TWID, 0.15);
      if (now && !t.hit && ph) st.kontakti[ph]++;
      t.hit = now;
    });
    if (ph) cars.forEach((c, k) => {
      const now = touch(P.x, P.z, P.h, lenOf(P), widOf(P), c.x, c.z, c.h, lenOf(c), widOf(c), 0.05);
      if (now && !U.hits[k]) st.kontakti[ph]++;
      U.hits[k] = now;
    });
  }

  // ---- the task
  function vozScore() {
    const stop = voz.vmin < 1.5 ? 30 : voz.vmin < 4 ? 15 : 0;
    const rings = voz.rings.filter(Boolean).length * 15, lane = voz.aT > 0 ? Math.round(25 * voz.rT / voz.aT) : 0;
    return clamp(stop + rings + lane - 5 * st.kontakti.voznja, 0, 100);
  }
  function dirScore() { return U.pT ? (PLACE[place() - 1] || 0) + Math.max(0, 30 - 10 * st.kontakti.dirka) : 0; }
  function place() {
    const P = race.player;
    if (U.pT) return U.pPlace;
    let a = U.order.length;
    for (let k = 0; k < cars.length; k++) if (R[k].fin < 0 && cars[k].q.s > P.q.s) a++;
    return Math.min(a + 1, 1 + cars.length);
  }
  // the drive's rings: one list (vodenje reads it when the task before ends, to light our first ring at once), filled anew in made();
  // the STOP's and the junction's rings span the right lane and the driving line (T.rl: the car cuts the left turn J0 on the left)
  const RINGS = [];
  function span(s) {
    const i = Math.max(0, Math.min(T.N - 1, Math.round(s / T.ds))), a = clamp(T.rl ? T.rl[i] : CALM, -4.6, 4.6), b = CALM;
    return { s, d: (a + b) / 2, r: Math.max(3.3, Math.abs(a - b) / 2 + 0.7) };
  }
  function rings() {
    if (T) RINGS.splice(0, RINGS.length, span(U.sStop - 3), span(J0X), { s: ME.s, d: ME.d, r: 2.5 });
    else if (!RINGS.length) RINGS.push({ s: 1168, d: CALM, r: 3.3 }, { s: J0X, d: CALM, r: 3.3 }, { s: ME.s, d: ME.d, r: 2.5 });
    return RINGS;
  }
  rings();
  function setPh(ph) { U.ph = ph; U.phT = 0; st.faza = ph; }
  function say(txt, ico) { if (V && V.navodilo) V.navodilo(txt, ico); }
  // vodenje starts the task (start) before this part's made() in a run whose first task it is (the tests), and the race's start
  // places the cars after it: the reset waits for this part's next step
  function start(ctx, v) { V = v || V; cx = ctx || cx; U.want = true; }
  function reset() {
    U.want = false;
    U.t = 0; U.next = 0; U.tg = 0; U.pT = 0; U.pPlace = 0; U.order = []; U.hits = []; U.respT = 0;
    Object.assign(voz, { vmin: Infinity, rings: [false, false, false], rT: 0, aT: 0, pts: 0, done: false });
    st.naloge = []; st.kontakti.voznja = 0; st.kontakti.dirka = 0; st.tekmeci = [];
    setPh('voznja');
    say('Ustavi pri črti STOP, nato zavij levo v mesto. Vozi po desnem pasu.', 'L');
    for (let k = 0; k < cars.length; k++) {
      const r = R[k]; r.fin = -1; r.slot = -1; r.stopped = false; r.stopT = 0; r.off = 0;
      if (t10) { mine[k] = false; r.mode = 'off'; }
      else { mine[k] = true; put(cars[k], 1155 - 10 * k, CALM); setMode(k, 'calm'); }
    }
    TR.length = 0;
    if (cfg.promet) for (let j = 0; j < TN; j++) { const t = { on: false, s: 0, v: 0, col: TCOLS[j % TCOLS.length], x: 0, z: 0, h: 0, y: 0, hit: false }; TR.push(t); spawn(t, [1450, 1650, 1840][j] || TSPAWN); }
  }
  function phase(dt) {
    const P = race.player, s = P.q.s, v = Math.max(0, P.vl || 0);
    U.t += dt; U.phT += dt;
    if (U.ph === 'voznja') {
      if (s > U.sStop - 13 && s < U.sStop + 3) voz.vmin = Math.min(voz.vmin, v);
      if (s > 1176 && s < 1285) { voz.aT += dt; if (P.q.d > 0) voz.rT += dt; }
      RINGS.forEach((r, i) => { at(r.s, r.d, _p); if (Math.hypot(P.x - _p.x, P.z - _p.z) < r.r + 0.5) voz.rings[i] = true; });
      if (s > 1200 && s < 1210) say('Vozi po desnem pasu. Pazi na avte, ki vozijo nasproti!', 'S');
      if (s > 1250 && s < 1260) say('Zapelji na startno mesto desno zadaj in ustavi.', 'R');
      if (V && V.napredek) V.napredek(0.5 * clamp((s - 1120) / (ME.s - 1120), 0, 1));
      at(ME.s, ME.d, _p);
      if ((Math.hypot(P.x - _p.x, P.z - _p.z) < 3 && v < 4) || s > ME.s + 4) {
        voz.pts = vozScore(); voz.done = true;
        st.naloge.push({ id: 'ulicna-voznja', ime: lt('Ulična vožnja'), pts: voz.pts, max: 100, txt: lt('{0} od {1} točk', voz.pts, 100) });
        put(P, ME.s, ME.d); P.locked = true;
        setPh('zbor'); say(lt('Ulična dirka: 500 m po zavitih ulicah, v križiščih zavij za puščicami.') + ' ' + lt('Čakamo tekmece …'));
      }
    } else if (U.ph === 'zbor') {
      P.locked = true;
      if (allWaiting() || U.phT > WAITMAX) { latecomers(); setPh('intro'); say('Pripravi se!'); }
    } else if (U.ph === 'intro') {
      P.locked = true; if (U.phT >= INTRO) setPh('luci');
    } else if (U.ph === 'luci') {
      P.locked = true;
      if (U.phT >= LIGHTS) { setPh('dirka'); U.tg = U.t; P.locked = false; say('Dirka do cilja! Pazi na avte, ki vozijo nasproti!'); if (V && V.krogi) V.krogi([{ s: FIN, d: 0, r: 5.5 }]); }
    } else if (U.ph === 'dirka') {
      if (V && V.napredek) V.napredek(0.5 + 0.5 * clamp((s - LINE) / (FIN - LINE), 0, 1));
      if (!U.pT && s >= FIN) {
        U.pT = U.t - U.tg; U.pPlace = U.order.length + 1;
        const pts = dirScore();
        st.naloge.push({ id: 'ulicna-dirka', ime: lt('Ulična dirka'), pts, max: 100,
          txt: U.pPlace === 1 ? lt('Zmaga v ulični dirki') : lt('{0}. mesto v ulični dirki', U.pPlace) });
        setPh('konec');
      }
    }
    st.tekmeci = U.order.map((k) => cars[k].name);
    dirka();
  }
  function dirka() {
    if (!cx || !cx.state) return;
    const live = U.ph === 'intro' || U.ph === 'luci' || U.ph === 'dirka' || (U.ph === 'konec' && U.t - U.tg - U.pT <= 4);
    if (!live) { if (cx.state.dirka === dk) cx.state.dirka = null; return; }
    const P = race.player, go = U.ph === 'dirka' || U.ph === 'konec';
    Object.assign(dk, { mesto: place(), vseh: 1 + cars.length, odstevanje: U.ph === 'luci' ? LIGHTS - U.phT : 0,
      doCilja: U.pT ? 0 : Math.max(0, FIN - P.q.s), napredek: U.pT ? 1 : clamp((P.q.s - LINE) / (FIN - LINE), 0, 1),
      cas: U.pT ? U.pT : go ? U.t - U.tg : 0 });
    cx.state.dirka = dk;
  }
  const naloga = {
    st: 8, id: 'ulicna', zone: 'mesto', ime: 'Ulična dirka', s1: FIN, puscice: 'ovinki',
    navodila: [{ s: 0, txt: 'Ustavi pri črti STOP, nato zavij levo v mesto. Vozi po desnem pasu.', ico: 'L' }],
    krogi: RINGS,
    start: (ctx, v) => start(ctx, v),
    step: (dt, P, ctx, v) => { V = v || V; },
    done: () => !!U.pT,
    score: () => {
      const a = voz.done ? voz.pts : vozScore(), b = dirScore();
      return { pts: a + b, max: 200, txt: lt('Vožnja {0}/100 · dirka {1}/100', a, b) };
    },
  };

  // ---- the drawing: two instanced meshes (bodies in their colours; glass, wheels and lights), 2 draw calls
  let vis = null;
  function boxes(list, colored) {
    const pos = [], nor = [], col = [];
    for (const b of list) {
      const geo = new THREE.BoxGeometry(b[0], b[1], b[2]).translate(b[3], b[4], b[5]).toNonIndexed();
      const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = new THREE.Color(b[6]);
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
      geo.dispose();
    }
    const g2 = new THREE.BufferGeometry();
    g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    if (colored) g2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g2;
  }
  function world(root) {
    if (typeof THREE === 'undefined' || !THREE.InstancedMesh) return null;
    const body = boxes([[TLEN, 0.6, 1.74, 0, 0.62, 0, 0xffffff]], false);
    const rest = boxes([
      [2.2, 0.5, 1.56, -0.2, 1.17, 0, 0xb3c4d0],
      [0.64, 0.64, 0.24, 1.35, 0.32, 0.8, 0x4a4e55], [0.64, 0.64, 0.24, 1.35, 0.32, -0.8, 0x4a4e55],
      [0.64, 0.64, 0.24, -1.35, 0.32, 0.8, 0x4a4e55], [0.64, 0.64, 0.24, -1.35, 0.32, -0.8, 0x4a4e55],
      [0.04, 0.14, 0.34, 2.16, 0.74, 0.6, 0xfff6d8], [0.04, 0.14, 0.34, 2.16, 0.74, -0.6, 0xfff6d8],
      [0.04, 0.14, 0.34, -2.16, 0.74, 0.6, 0xd23a2a], [0.04, 0.14, 0.34, -2.16, 0.74, -0.6, 0xd23a2a],
    ], true);
    const mb = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial({ color: 0xffffff }), TN);
    const mr = new THREE.InstancedMesh(rest, new THREE.MeshLambertMaterial({ vertexColors: true }), TN);
    for (const m of [mb, mr]) { m.frustumCulled = false; m.count = 0; m.name = 'ulicna-promet'; root.add(m); }
    vis = { mb, mr, m4: new THREE.Matrix4(), c: new THREE.Color(), cols: [] };
    return { props: 0, frame };
  }
  function frame() {
    if (!vis) return;
    let n = 0;
    for (const t of TR) {
      if (!t.on || n >= TN) continue;
      vis.m4.makeRotationY(-t.h); vis.m4.setPosition(t.x, t.y, t.z);
      vis.mb.setMatrixAt(n, vis.m4); vis.mr.setMatrixAt(n, vis.m4);
      if (vis.cols[n] !== t.col && vis.mb.setColorAt) { vis.mb.setColorAt(n, vis.c.setHex(t.col)); vis.cols[n] = t.col; if (vis.mb.instanceColor) vis.mb.instanceColor.needsUpdate = true; }
      n++;
    }
    vis.mb.count = vis.mr.count = n;
    if (n) { vis.mb.instanceMatrix.needsUpdate = true; vis.mr.instanceMatrix.needsUpdate = true; }
  }

  function reg() {
    const SV = g.SolaVodenje;
    if (!SV || typeof SV.naloga !== 'function') return false;
    if (!reg.ok) { reg.ok = true; SV.naloga(naloga); }
    return true;
  }

  const del = {
    id: ID,
    st,
    naloga,
    // the framework's interface (as T10's del.tasks): the same task, without vodenje
    tasks: [{
      id: naloga.id, zone: naloga.zone,
      start(ctx) { start(ctx); },
      step() {},
      done() { return naloga.done(); },
      score() { return naloga.score(); },
    }],
    opts(o) { reg(); if (cfg.tekmeci && o) { o.numAI = Math.max(o.numAI || 0, 3); o.numSet = true; } return o; },
    made(rc, ctx) {
      reg();
      race = rc; T = rc.track; cx = ctx; V = g.SolaVodenje || V;
      t10 = ctx && ctx.parts ? ctx.parts['tekmeci-steza'] || null : null;
      if (t10 && typeof t10.free !== 'function') t10 = null;
      ctx.state[ID] = st;
      Object.assign(st, { faza: 'idle', naloge: [], promet: [], tekmeci: [] }); st.kontakti.voznja = st.kontakti.dirka = 0;
      U.ph = 'idle'; U.pT = 0; U.pb = undefined; TR.length = 0;   // (U.want kept: vodenje may have started the task already)
      // the STOP line: where the approach street crosses z 189.75 (svet-mesto's junction J0)
      U.sStop = 1171;
      for (let s = 1150; s < 1180; s += 0.25) if (at(s, 0, _p).z >= 189.75) { U.sStop = s; break; }
      rings();
      cars = cfg.tekmeci ? (t10 ? t10.cars() : rc.cars.filter((c) => !c.isPlayer).slice(0, 3)) : [];
      if (cars.length < 3) cars = [];
      ctl = cars.map((c, k) => rivalCtl(k));
      cars.forEach((c, k) => {
        R[k].mode = 'off'; R[k].slot = -1; R[k].fin = -1; mine[k] = false;
        if (!t10) { c.color = COLS[k]; c.name = lt('TEKMEC') + ' ' + (k + 1); setMode(k, 'off'); }
      });
    },
    step(dt, P) {
      if (!race) return;
      if (U.want) reset();
      if (U.ph === 'idle') return;
      const pb = race.putT ? race.putT.get(P) : undefined;
      if (pb !== U.pb) { U.pb = pb; if (pb !== undefined) resen(); }
      if (cars.length) rivals(dt);
      if (TR.length) traffic(dt);
      contacts();
      phase(dt);
    },
    stop() {
      if (cx && cx.state && cx.state.dirka === dk) cx.state.dirka = null;
      if (race && race.player && U.ph !== 'idle') race.player.locked = false;
      U.ph = 'idle'; U.want = false; U.pT = 0; st.faza = 'idle'; TR.length = 0; frame();
      race = null; T = null; cars = []; ctl = []; t10 = null;
    },
    wall(x, z, y, out) {
      for (const t of TR) {
        if (!t.on) continue;
        const c = Math.cos(t.h), s = Math.sin(t.h), dx = x - t.x, dz = z - t.z, u = dx * c + dz * s, w = -dx * s + dz * c;
        const pu = TLEN / 2 - Math.abs(u), pw = TWID / 2 - Math.abs(w);
        if (pu <= 0 || pw <= 0) continue;
        if (pu < pw) { const k = u < 0 ? -1 : 1; out[0] = c * k; out[1] = s * k; out[2] = pu; }
        else { const k = w < 0 ? -1 : 1; out[0] = -s * k; out[1] = c * k; out[2] = pw; }
        return true;
      }
      return false;
    },
    world,
    // for the tests
    vozi,
    nastavi(o) { Object.assign(cfg, o || {}); return Object.assign({}, cfg); },
    cars() { return cars.slice(); },
    mode(k) { return R[k] ? R[k].mode : null; },
    promet() { return TR.filter((t) => t.on).map((t) => ({ s: t.s, x: t.x, z: t.z, h: t.h, len: TLEN, wid: TWID })); },
    sStop() { return U.sStop; },
    en: {
      'Ulična vožnja': 'Street driving', 'TEKMEC': 'RIVAL',
      'Ustavi pri črti STOP, nato zavij levo v mesto. Vozi po desnem pasu.': 'Stop at the STOP line, then turn left into town. Keep to the right-hand lane.',
      'Vozi po desnem pasu. Pazi na avte, ki vozijo nasproti!': 'Keep to the right-hand lane. Watch out for oncoming cars!',
      'Zapelji na startno mesto desno zadaj in ustavi.': 'Pull into the grid slot at the back right and stop.',
      'Ulična dirka: 500 m po zavitih ulicah, v križiščih zavij za puščicami.': 'Street race: 500 m through winding streets; turn at the junctions where the arrows point.',
      'Čakamo tekmece …': 'Waiting for the rivals …', 'Pripravi se!': 'Get ready!',
      'Dirka do cilja! Pazi na avte, ki vozijo nasproti!': 'Race to the finish! Watch out for oncoming cars!',
      'Zmaga v ulični dirki': 'Won the street race', '{0}. mesto v ulični dirki': 'Place {0} in the street race',
      '{0} od {1} točk': '{0} of {1} points', 'Vožnja {0}/100 · dirka {1}/100': 'Driving {0}/100 · race {1}/100',
    },
  };
  S.add(del);
  reg();
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})(typeof window !== 'undefined' ? window : globalThis);
