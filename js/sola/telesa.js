/* Šola vožnje · trdna telesa (T7): the solid bodies of all parts and the cars' knocks on them. The whole school world is track.free with
   its own track.wall2 (js/sola.js: Sola.made); the world's themes (parking lot, circuit, town) only list their bodies (del.bodies), this
   part makes them solid. It registers itself as the part 'telesa' (Sola.add) and answers Sola's wall(x, z, y, out) for every body.

   INTERFACE (for T8 stebricki, T11 ulicna and the world's themes). The part is ctx.parts.telesa, and the global SolaTelesa (the same
   object; the helpers below are plain functions, usable before any drive is made, e.g. in another part's made()):

     bodies of a part      del.bodies = [...] or Sola.bodies(list), as js/sola.js says. This part takes them over into its grid (Sola's own
                           list is emptied by that: read the bodies with T.list(), not with Sola.bodies()).
       { x, z, r }                      a round post, trunk, bollard: radius r (m)
       { x, z, hx, hz, a, join? }       a box: centre, half sizes along its own axes (m), turned by a (rad, from +x toward +z);
                                        join: 1 its -u end, 2 its +u end, 3 both continue into a neighbour box (a fence's joint: that end
                                        face never gives the normal, so nothing catches on a joint)
     T.at(x, z, r = 0)     → the body at the point (or within r m of it), else null: "is there a body at (x, z)". The object returned is the
                           one that was given (del.bodies' own entry), so a part may keep its own fields on it (kind, id ...).
     T.near(x, z, r, out = [])  → all bodies within r m of the point (pushed to out)
     T.list()              → all bodies now (a new array)
     T.beyond()            → how many listed bodies were left out of the grid: a body that lies wholly more than OUT (5 m) outside
                           track.free is beyond every car's reach (core holds a car's centre inside track.free, the rim its corners 4 m
                           inside it), so it is never solid, never found by at / near / list and costs nothing (the far land's trees)
     T.add(body)           → body: one more body, also during the drive (solid from the next physics step). A body added on top of a
                           car: that car alone passes through it until it is clear of it, then it is solid for it too (no push, no jump).
     T.remove(body)        → true when it was there: no longer solid (the same object that was added or listed)
     T.rim(m)              the outer rim: a wall m metres inside track.free on all four sides (default 4 m: a car's corners meet it before
                           core holds the car's centre at the box itself); 0: none. Read: T.rim() → m
     the player's car held   T.step (Sola's step hook, after every physics step of the game) watches the player's car alone. When it
                           stands (under 0.5 m/s) with the throttle or the brake / reverse pressed for 2 s and has no room to move — it
                           overlaps a body, or a body or the rim is within 0.5 m both ahead of it and behind it — it is put onto the
                           middle of its lane (the town: 1.65 m right of the street's middle, elsewhere the path's middle) at the nearest
                           clear place to its own point of the path, along the path, standing. No knock, no damage, nothing counted.
                           Never: off the pedals (parked, at a STOP line, on the grid, standing by a wall), leaning on one wall
                           (there is room behind), locked, finished. T.saved() → how many times in this drive;
                           ctx.state.telesa = { reseni, t } after each (for a notice on the screen).
     helpers (→ bodies, not added: put them into del.bodies or give them to T.add):
       T.post(x, z, r)                 a round one
       T.box(x, z, hx, hz, a)          a box
       T.car(x, z, a, len = 4.3, wid = 1.8)   a parked car: a box of its size (a turned box, not two discs: no waist a corner gets into)
       T.fence(pts, w = 0.3, closed = false)  a long fence, wall or kerb line through pts [[x, z], ...] (straight or an arc), w thick: one box per
                                       span, mitred and joined at the points (no gap on the outside of a bend, no end face to catch on)
     Not here: things to pick up or knock over (T8: race props, World's props) — a body here never moves.

   HOW (the contract of track.wall2, js/core.js wallCollide: one question per corner of a car, four per car per step; the answer is one normal
   and one depth; core moves the car out by them at once and gives the knock at that corner):
   - the bodies lie in a grid of 16 m cells, each in every cell its box grown by PAD reaches: one cell is read per question. An empty cell:
     false at once, nothing computed, nothing kept — a car that touches nothing drives bit for bit as without bodies.
   - core gives a bare point, not the car. Near bodies the point is matched to a corner of a car of the race (ctx.race.cars, exact
     arithmetic as core's); then the whole car is tested, not the point alone:
       · its corner against boxes along the corner's path since the last step (Car.px, pz, ph): the face it came in through gives the
         normal, so a thin wall is not jumped and a deep hit is not pushed out the far side;
       · a round body's centre and a box's corners against the car's own box (the post between the front corners, a building's corner in
         the car's side, the end of a thin fence): the contact is given to the car's corner nearest to it, once.
     Several contacts at one corner (two walls of an inside corner) are answered as one push that clears them all.
   - a point of no car (a trailer, a probe of a test): the plain point test, as Sola's own.
   LIMITS of the contract (nothing here can change them; a change would be in core's wallCollide, theme Trki):
   - the knock always acts at a corner of the car: a post met with the middle of the nose is answered at the nearer front corner, so the
     car is also turned a little, as by a hit at that corner;
   - one question has one answer: several bodies at one corner are one combined push; core's knock is by the normal, not by the depth;
   - only the cars of race.cars are known as cars. Anything else core may ask for (a bare point) gets the plain point test, which a
     thin body does not stop at speed (a point moves up to 0.83 m a step at 100 m/s);
   - the rivals' driving (aiControl) knows nothing of the bodies: the world keeps the road and the grid clear of them. A rival that
     stands against a body is put back on the road by core (Race.rescue, after 3.5 s);
   - a car put into a body by place() (not by add) is pushed out through the nearest face;
   - the player's car held between bodies is not driven out (that would be core's driving): it is put back on its lane (above). A nose
     wedged with room behind is left to the reverse gear; a pocket of under 0.5 m ahead and behind counts as held although the wheel
     may free the car in time; a car held by other cars (not bodies) is not put back; where Sola.step is not called (a bare
     race.step of a test) nothing is watched;
   - a car driven fast into a gap narrower than itself (two parked cars 0.7 m apart at 30 m/s) is pushed by its two front corners in
     opposite directions: it stops in about 0.2 s and stands clear, but overlaps a body by up to 0.22 m on the way (measured against
     the 324 bodies of the parking lot; single bodies, corners and streets wider than the car stay under 0.04 m).
   y is not used (the school is flat). */
(function (g) {
  const S = g.Sola || null;
  const CELL = 16, PAD = 5, HOP = 6;   // (PAD: from a car's corner to the farthest contact given to it, half the longest car and a step's way; HOP: a longer way in one step is a put-back, not a drive)
  const OUT = 5;   // a body wholly more than this outside track.free is left out (no corner of a car gets there: a car's centre stays inside track.free, its corner is under 3 m from it)
  let cells = null, NX = 0, NZ = 0, GX = 0, GZ = 0;   // the grid over track.free (grown by a cell)
  let all = [], recOf = new Map();   // the records, and the given body → its record
  let taken = [];   // the bodies taken over from Sola's list (the parts' own; a drive made again lists them anew)
  let beyond = 0, FR = null;   // how many bodies were left out as beyond reach; track.free (the box they are measured against)
  let rimM = 4, rim = null;   // the rim's inset (m), its box [x0, x1, z0, z1]
  let race = null, last = null, lastK = -1, stamp = 0;

  // ---- records ---------------------------------------------------------------------------------------------------------------
  function rec(b) {
    const q = { b, x: +b.x, z: +b.z, r: -1, hx: 0, hz: 0, c: 1, s: 0, off: 0, R: 0, ex: 0, ez: 0, st: 0, pass: null };
    if (b.r != null) { q.r = Math.max(0, +b.r); q.R = q.r; q.ex = q.ez = q.r; }
    else {
      const a = +b.a || 0; q.c = Math.cos(a); q.s = Math.sin(a); q.hx = Math.max(0, +b.hx || 0); q.hz = Math.max(0, +b.hz || 0); q.off = (b.join | 0) & 3;
      q.R = Math.hypot(q.hx, q.hz); q.ex = Math.abs(q.hx * q.c) + Math.abs(q.hz * q.s); q.ez = Math.abs(q.hx * q.s) + Math.abs(q.hz * q.c);
    }
    return Number.isFinite(q.x + q.z + q.R) ? q : null;
  }
  const ci = (x) => { const i = Math.floor((x - GX) / CELL); return i < 0 ? 0 : i >= NX ? NX - 1 : i; };
  const cj = (z) => { const j = Math.floor((z - GZ) / CELL); return j < 0 ? 0 : j >= NZ ? NZ - 1 : j; };
  function span(q, fn) {
    const i0 = ci(q.x - q.ex - PAD), i1 = ci(q.x + q.ex + PAD), j0 = cj(q.z - q.ez - PAD), j1 = cj(q.z + q.ez + PAD);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * NX + i, q);
  }
  const cellIn = (k, q) => { (cells[k] || (cells[k] = [])).push(q); };
  const cellOut = (k, q) => { const L = cells[k], n = L ? L.indexOf(q) : -1; if (n >= 0) { L.splice(n, 1); if (!L.length) cells[k] = null; } };

  function reset(R) {
    extra = [];
    race = R || null; last = null; lastK = -1; jamT = 0; jamOff = 0; freed = 0; all = []; recOf = new Map(); taken = []; cells = null; rim = null; NX = NZ = 0; beyond = 0; FR = null;
    const F = R && R.track && R.track.free;
    if (!F || F.length !== 4) return;
    FR = [F[0], F[1], F[2], F[3]];
    GX = F[0] - CELL; GZ = F[2] - CELL; NX = Math.max(1, Math.ceil((F[1] - F[0]) / CELL) + 2); NZ = Math.max(1, Math.ceil((F[3] - F[2]) / CELL) + 2);
    cells = new Array(NX * NZ).fill(null); setRim(F);
  }
  function setRim(F) { rim = F && rimM > 0 && F[1] - F[0] > 4 * rimM && F[3] - F[2] > 4 * rimM ? [F[0] + rimM, F[1] - rimM, F[2] + rimM, F[3] - rimM] : null; }
  // (the drive this state belongs to: Sola.ctx.race. A part's made() may add bodies before this part's own made() runs)
  function sync() { const R = S && S.ctx ? S.ctx.race : null; if (R !== race) reset(R); return !!cells; }
  function take() { const L = S.bodies(); if (L.length) { for (let i = 0; i < L.length; i++) if (!recOf.has(L[i])) { put(L[i]); if (recOf.has(L[i])) taken.push(L[i]); } L.length = 0; } }   // (Sola's list → the grid; Sola's own loop over it has nothing left)
  function drop(b) { const q = recOf.get(b); if (!q) return false; recOf.delete(b); all.splice(all.indexOf(q), 1); span(q, cellOut); return true; }
  function put(b) {
    if (!b || recOf.has(b)) return b;
    const q = rec(b); if (!q) return b;
    if (q.x + q.ex < FR[0] - OUT || q.x - q.ex > FR[1] + OUT || q.z + q.ez < FR[2] - OUT || q.z - q.ez > FR[3] + OUT) { beyond++; return b; }   // (beyond every car's reach)
    all.push(q); recOf.set(b, q); span(q, cellIn);
    // a body put where a car is (added under it during the drive, a car's place on the grid): that car passes through it until it is clear of it
    const cars = race && race.cars;
    if (cars) for (let i = 0; i < cars.length; i++) if (over(cars[i], q)) (q.pass || (q.pass = [])).push(cars[i]);
    return b;
  }
  // do the car's box and the body overlap
  function over(c, q) {
    const cs = c.corners; if (!cs || cs.length !== 4 || !Number.isFinite(c.x + c.z + c.h)) return false;
    const hl = Math.abs(cs[0][0]), hw = Math.abs(cs[1][1]), dx = q.x - c.x, dz = q.z - c.z, rr = q.R + Math.hypot(hl, hw);
    if (dx * dx + dz * dz >= rr * rr) return false;
    const ch = Math.cos(c.h), sh = Math.sin(c.h), u = dx * ch + dz * sh, v = -dx * sh + dz * ch;
    if (q.r >= 0) { const eu = Math.max(0, Math.abs(u) - hl), ev = Math.max(0, Math.abs(v) - hw); return eu * eu + ev * ev < q.r * q.r; }
    // two turned boxes: a gap along one of the four axes parts them
    const c2 = ch * q.c + sh * q.s, s2 = Math.abs(-sh * q.c + ch * q.s), ac = Math.abs(c2);   // (the body's axes in the car's)
    if (Math.abs(u) >= hl + q.hx * ac + q.hz * s2 || Math.abs(v) >= hw + q.hx * s2 + q.hz * ac) return false;
    const bu = dx * q.c + dz * q.s, bv = -dx * q.s + dz * q.c;
    return Math.abs(bu) < q.hx + hl * ac + hw * s2 && Math.abs(bv) < q.hz + hl * s2 + hw * ac;
  }
  function passes(c, q) {
    const n = q.pass.indexOf(c); if (n < 0) return false;
    if (over(c, q)) return true;
    q.pass.splice(n, 1); if (!q.pass.length) q.pass = null;
    return false;
  }

  // ---- shapes ----------------------------------------------------------------------------------------------------------------
  // The box [-hx, hx] × [-hz, hz] and a point that went from (u0, v0) to (u1, v1) in the box's own axes: the face the point is to be pushed
  // out through (0 +u, 1 -u, 2 +v, 3 -v; -1: no contact), its depth behind that face in PEN. off: the joined ends (1 -u, 2 +u).
  // (mu, mv): the middle of the thing the point belongs to (the car's, for its corner; the body's, for a box's corner in the car). A point
  // that was in the box already (two bodies press the car from two sides and the last push left it in one of them) goes back out on the
  // side its middle is on, never through the far face of a thin wall; the middle in the box too: the face it was nearest to
  // A point that comes at one face along the plane of the next one (two boxes of one width nose to nose, in line: the car's front corners
  // on the planes of the parked car's sides) is in or out of that band by the rounding alone, and the face the rounding named was the
  // side, 0 deep: the car went on for a step, 0.49 m into the box at 100 m/s. Such a point (ahead of one face, within HAIR of the next
  // one's plane, its middle inside that band: the thing stands before the face) counts as in the band. A point left on a face by the last
  // push (already between the other two faces) is asked as ever
  let PEN = 0;
  const HAIR = 1e-9;
  function sweep(u0, v0, u1, v1, hx, hz, off, mu, mv) {
    let a0 = Math.abs(u0) - hx, b0 = Math.abs(v0) - hz, ju = 0, jv = 0;
    if (a0 > HAIR && b0 > -HAIR && b0 < HAIR && mv < hz && mv > -hz) { b0 = -HAIR; jv = HAIR; }
    else if (b0 > HAIR && a0 > -HAIR && a0 < HAIR && mu < hx && mu > -hx) { a0 = -HAIR; ju = HAIR; }
    const in1 = Math.abs(u1) < hx + ju && Math.abs(v1) < hz + jv;
    let su = u0 < 0 ? -1 : 1, sv = v0 < 0 ? -1 : 1;
    let ax = -1;   // 0: a u face, 1: a v face
    if (a0 < 0 && b0 < 0) {
      if (!in1) return -1;
      const ou = mu > hx ? 1 : mu < -hx ? -1 : 0, ov = mv > hz ? 1 : mv < -hz ? -1 : 0;
      if (ou !== 0 || ov !== 0) {
        const eu = ou !== 0 && !(off & (ou < 0 ? 1 : 2)) ? hx - ou * u0 : Infinity, ev = ov !== 0 ? hz - ov * v0 : Infinity;
        if (eu < ev) { ax = 0; su = ou; } else if (ev < Infinity) { ax = 1; sv = ov; } else ax = a0 > b0 ? 0 : 1;
      } else ax = a0 > b0 ? 0 : 1;
    }
    else {
      const du = u1 - u0, dv = v1 - v0;
      const tu = a0 < 0 ? -1 : du * su < 0 ? a0 / Math.abs(du) : Infinity, tv = b0 < 0 ? -1 : dv * sv < 0 ? b0 / Math.abs(dv) : Infinity;
      const t = tu > tv ? tu : tv;
      if (!(t <= 1)) return -1;   // (never reached it)
      ax = tu >= tv ? 0 : 1;
      if (ax === 0 ? Math.abs(v0 + dv * t) > hz + 1e-9 : Math.abs(u0 + du * t) > hx + 1e-9) return -1;   // (passed beside it)
      if (!in1) {   // (out again within the step: only straight through, out by the far face — a thin wall — counts; across the box's corner: that corner is in the car, below)
        const te = ax === 0 ? (a0 + 2 * hx) / Math.abs(du) : (b0 + 2 * hz) / Math.abs(dv);
        if (!(te <= 1) || (ax === 0 ? Math.abs(v0 + dv * te) > hz : Math.abs(u0 + du * te) > hx)) return -1;
      }
    }
    if (ax === 0 && off && (off & (su < 0 ? 1 : 2))) { if (!in1) return -1; ax = 1; }   // (through a joined end: the side it is on)
    if (ax === 0) { PEN = hx - su * u1; return PEN > 0 ? (su < 0 ? 1 : 0) : -1; }
    PEN = hz - sv * v1; return PEN > 0 ? (sv < 0 ? 3 : 2) : -1;
  }
  const FU = [1, -1, 0, 0], FV = [0, 0, 1, -1];   // the faces' normals
  // A thin wall (a fence: at most THIN thick, longer than the car's half) and a car that lies across it: its middle (mu, mv) before one
  // long face, its corner (u, v) behind that face's plane, the line between the two through the wall. Two bodies that press the car from
  // two sides can leave a corner in the wall or behind it; whatever its path says (f, sweep), it goes back out by the middle's face
  const THIN = 0.3, LONG = 1;
  function across(f, mu, mv, u, v, hx, hz, off) {
    if (hz <= THIN && hx >= LONG && (mv > hz || mv < -hz)) {
      const s = mv > 0 ? 1 : -1, e = s * (mv - v);
      if (s * v < hz && Math.abs(mu + (u - mu) * (s * mv - hz) / e) <= hx) {
        if (s * v > -hz ? Math.abs(u) < hx && (f < 0 || f === (s > 0 ? 3 : 2)) : Math.abs(mu + (u - mu) * (s * mv + hz) / e) <= hx) { PEN = hz - s * v; return s > 0 ? 2 : 3; }
      }
    } else if (hx <= THIN && hz >= LONG && !off && (mu > hx || mu < -hx)) {
      const s = mu > 0 ? 1 : -1, e = s * (mu - u);
      if (s * u < hx && Math.abs(mv + (v - mv) * (s * mu - hx) / e) <= hz) {
        if (s * u > -hx ? Math.abs(v) < hz && (f < 0 || f === (s > 0 ? 1 : 0)) : Math.abs(mv + (v - mv) * (s * mu + hx) / e) <= hz) { PEN = hx - s * u; return s > 0 ? 0 : 1; }
      }
    }
    return f;
  }

  // A corner in the box and the car's middle before one of the box's faces, within that face's length: the car lies across that face. The
  // corner may have come in round the box's own corner, a finger from it, through the next face (two cars of one length side by side, one
  // sliding into the other): out by that face would leave the box in the car. It goes out by the face the middle stands before
  function facing(f, mu, mv, u, v, hx, hz, off) {
    if (f < 0 || !(u < hx && u > -hx && v < hz && v > -hz)) return f;
    if (f < 2) { if (mu < hx && mu > -hx) { if (mv >= hz) { PEN = hz - v; return 2; } if (mv <= -hz) { PEN = hz + v; return 3; } } }
    else if (mv < hz && mv > -hz) { if (mu >= hx && !(off & 2)) { PEN = hx - u; return 0; } if (mu <= -hx && !(off & 1)) { PEN = hx + u; return 1; } }
    return f;
  }

  // the plain point test (no car): as Sola's bodyWall, a joined end left out
  function pointIn(q, x, z, out) {
    const dx = x - q.x, dz = z - q.z;
    if (q.r >= 0) {
      const d2 = dx * dx + dz * dz; if (d2 >= q.r * q.r) return false;
      const d = Math.sqrt(d2); out[0] = d > 0 ? dx / d : 1; out[1] = d > 0 ? dz / d : 0; out[2] = q.r - d; return true;   // (at the very middle: any side)
    }
    const u = dx * q.c + dz * q.s, v = -dx * q.s + dz * q.c, pu = q.hx - Math.abs(u), pv = q.hz - Math.abs(v);
    if (pu <= 0 || pv <= 0) return false;
    if (pu < pv && !(q.off & (u < 0 ? 1 : 2))) { const k = u < 0 ? -1 : 1; out[0] = q.c * k; out[1] = q.s * k; out[2] = pu; }
    else { const k = v < 0 ? -1 : 1; out[0] = -q.s * k; out[1] = q.c * k; out[2] = pv; }
    return true;
  }
  // how far the point is from the body (0: in it)
  function gap(q, x, z) {
    const dx = x - q.x, dz = z - q.z;
    if (q.r >= 0) return Math.max(0, Math.hypot(dx, dz) - q.r);
    const u = Math.abs(dx * q.c + dz * q.s) - q.hx, v = Math.abs(-dx * q.s + dz * q.c) - q.hz;
    return Math.hypot(u > 0 ? u : 0, v > 0 ? v : 0);
  }

  // ---- the car ---------------------------------------------------------------------------------------------------------------
  // which corner of the car is the point (core's own arithmetic: c.x + (rx·cos − rz·sin)); -1: none. The four corners as Car has them:
  // [+l, -w], [+l, +w], [-l, -w], [-l, +w]
  function cornerOf(c, x, z) {
    const cs = c.corners; if (!cs || cs.length !== 4) return -1;
    const dx = x - c.x, dz = z - c.z, l = cs[0][0], w = cs[1][1]; if (dx * dx + dz * dz > l * l + w * w + 0.01) return -1;   // (a corner is that far from the middle, whatever the length: the lot's 19 m one too)
    const ch = Math.cos(c.h), sh = Math.sin(c.h);
    for (let k = 0; k < 4; k++) {
      const rx = cs[k][0], rz = cs[k][1], ex = c.x + (rx * ch - rz * sh) - x, ez = c.z + (rx * sh + rz * ch) - z;
      if (ex < 1e-7 && ex > -1e-7 && ez < 1e-7 && ez > -1e-7) return cs[0][0] > 0 && cs[0][1] < 0 && cs[3][0] < 0 && cs[3][1] > 0 && cs[1][0] === cs[0][0] && cs[1][1] === cs[3][1] ? k : -1;
    }
    return -1;
  }
  let extra = [];   // (cars on the move that are not the race's: the lot's knocked ones, js/sola/parkirani.js, [{ car }])
  function who(x, z) {
    let k;
    if (last && (k = cornerOf(last, x, z)) >= 0) { lastK = k; return last; }
    const cars = race && race.cars; if (!cars) return null;
    for (let i = 0; i < cars.length; i++) { const c = cars[i]; if (c !== last && (k = cornerOf(c, x, z)) >= 0) { last = c; lastK = k; return c; } }
    for (let i = 0; i < extra.length; i++) { const c = extra[i].car; if (c !== last && (k = cornerOf(c, x, z)) >= 0) { last = c; lastK = k; return c; } }
    return null;
  }

  const CX = new Float64Array(24), CZ = new Float64Array(24), CP = new Float64Array(24); let CN = 0;
  const LEFT = 0.001;   // (what a push may leave of a contact, m)
  const hitAt = (nx, nz, pen) => { if (CN < 24 && pen > 0) { CX[CN] = nx; CZ[CN] = nz; CP[CN++] = pen; } };
  // a point of a body (a round one's centre with its radius r, a box's corner with 0) against the car's own box, for the car's corner k:
  // (u, v) now and (u0, v0) a step ago, in the car's axes
  function inCar(k, u, v, u0, v0, r, hl, hw, ch, sh, mu, mv) {
    const cu = u > hl ? hl : u < -hl ? -hl : u, cv = v > hw ? hw : v < -hw ? -hw : v;
    let nu, nv, pen, su = u < 0 ? -1 : 1, sv = v > 0 ? 1 : -1;
    if (cu !== u || cv !== v) {   // outside the car: a round body's rim reaches in
      const du = cu - u, dv = cv - v, d2 = du * du + dv * dv; if (d2 >= r * r) return;
      const d = Math.sqrt(d2); nu = du / d; nv = dv / d; pen = r - d;
    } else {
      const f = sweep(u0, v0, u, v, hl, hw, 0, mu, mv); if (f < 0) return;
      nu = -FU[f]; nv = -FV[f]; pen = PEN + r;
      if (f < 2) su = f === 0 ? 1 : -1; else sv = f === 2 ? 1 : -1;
    }
    // (the car's corner nearest to the contact answers, the others stay silent. A push earlier in this step — the rim's, another body's —
    //  can move the car so that the contact is nearer to a corner asked before it: the corner asked now answers for what is left of it)
    const n = (su < 0 ? 2 : 0) + (sv > 0 ? 1 : 0);
    if (n !== k && (n > k || pen < LEFT)) return;
    hitAt(nu * ch - nv * sh, nu * sh + nv * ch, pen);
  }
  // all contacts of the car c given to its corner k, among the bodies L → out
  function carHit(c, k, L, x, z, out) {
    const cs = c.corners, hl = cs[0][0], hw = cs[1][1], ch = Math.cos(c.h), sh = Math.sin(c.h);
    let x0 = c.px, z0 = c.pz, h0 = c.ph;
    if (!(Math.abs(x0 - c.x) + Math.abs(z0 - c.z) < HOP) || !Number.isFinite(h0)) { x0 = c.x; z0 = c.z; h0 = c.h; }   // (put back, placed: no path)
    const ch0 = Math.cos(h0), sh0 = Math.sin(h0), rx = cs[k][0], rz = cs[k][1];
    const kx0 = x0 + (rx * ch0 - rz * sh0), kz0 = z0 + (rx * sh0 + rz * ch0);
    const reach = Math.hypot(hl, hw) + Math.hypot(c.x - x0, c.z - z0) + 0.01;
    CN = 0;
    for (let i = 0; i < L.length; i++) {
      const q = L[i], dx = q.x - c.x, dz = q.z - c.z, rr = q.R + reach;
      if (dx * dx + dz * dz > rr * rr) continue;
      if (q.pass && passes(c, q)) continue;
      const dx0 = q.x - x0, dz0 = q.z - z0;
      const mu = dx * ch + dz * sh, mv = -dx * sh + dz * ch;   // (the body's middle in the car's axes)
      if (q.r >= 0) { inCar(k, mu, mv, dx0 * ch0 + dz0 * sh0, -dx0 * sh0 + dz0 * ch0, q.r, hl, hw, ch, sh, 0, 0); continue; }
      // the car's corner in the box, along its path
      const ax = x - q.x, az = z - q.z, bx = kx0 - q.x, bz = kz0 - q.z;
      const au = ax * q.c + az * q.s, av = -ax * q.s + az * q.c, cu = -(dx * q.c + dz * q.s), cv = dx * q.s - dz * q.c;   // (the corner and the car's middle in the box's axes)
      let f = sweep(bx * q.c + bz * q.s, -bx * q.s + bz * q.c, au, av, q.hx, q.hz, q.off, cu, cv);
      if (q.hz <= THIN || q.hx <= THIN) f = across(f, cu, cv, au, av, q.hx, q.hz, q.off);
      f = facing(f, cu, cv, au, av, q.hx, q.hz, q.off);
      if (f >= 0) hitAt(FU[f] * q.c - FV[f] * q.s, FU[f] * q.s + FV[f] * q.c, PEN);
      // the box's corners in the car
      for (let n = 0; n < 4; n++) {
        const lu = n & 1 ? q.hx : -q.hx, lv = n & 2 ? q.hz : -q.hz, ox = lu * q.c - lv * q.s, oz = lu * q.s + lv * q.c;
        const ex = dx + ox, ez = dz + oz, u = ex * ch + ez * sh, v = -ex * sh + ez * ch;
        if (u >= hl || u <= -hl || v >= hw || v <= -hw) continue;
        const fx = dx0 + ox, fz = dz0 + oz;
        inCar(k, u, v, fx * ch0 + fz * sh0, -fx * sh0 + fz * ch0, 0, hl, hw, ch, sh, mu, mv);
      }
    }
    return CN;
  }
  // the rim, for a point
  function rimHit(x, z) {
    if (x < rim[0]) hitAt(1, 0, rim[0] - x); else if (x > rim[1]) hitAt(-1, 0, x - rim[1]);
    if (z < rim[2]) hitAt(0, 1, rim[2] - z); else if (z > rim[3]) hitAt(0, -1, z - rim[3]);
  }
  // the contacts gathered → one push that clears them all
  function solve(out) {
    if (CN === 1) { out[0] = CX[0]; out[1] = CZ[0]; out[2] = CP[0]; return true; }
    let px = 0, pz = 0;
    for (let it = 0; it < 4; it++) for (let i = 0; i < CN; i++) { const m = CP[i] - (px * CX[i] + pz * CZ[i]); if (m > 0) { px += m * CX[i]; pz += m * CZ[i]; } }
    const d = Math.hypot(px, pz); if (!(d > 1e-12)) return false;
    out[0] = px / d; out[1] = pz / d; out[2] = d; return true;
  }

  // ---- Sola's wall -----------------------------------------------------------------------------------------------------------
  function wall(x, z, y, out) {
    if (S.ctx.race !== race) sync();
    if (!cells) return false;
    if (S.bodies().length) take();
    const far = rim !== null && (x < rim[0] || x > rim[1] || z < rim[2] || z > rim[3]);
    const i = Math.floor((x - GX) / CELL), j = Math.floor((z - GZ) / CELL);
    const L = i >= 0 && i < NX && j >= 0 && j < NZ ? cells[j * NX + i] : null;
    if (L === null && !far) return false;
    if (L !== null) {
      const c = who(x, z);
      if (c) { carHit(c, lastK, L, x, z, out); if (far) rimHit(x, z); return CN > 0 && solve(out); }
      if (!far) { for (let n = 0; n < L.length; n++) if (pointIn(L[n], x, z, out)) return true; return false; }
      for (let n = 0; n < L.length; n++) if (pointIn(L[n], x, z, out)) { CN = 0; hitAt(out[0], out[1], out[2]); rimHit(x, z); return solve(out); }
    }
    CN = 0; rimHit(x, z); return CN > 0 && solve(out);
  }

  // ---- questions -------------------------------------------------------------------------------------------------------------
  function near(x, z, r, out) {
    out = out || []; if (!sync()) return out; take();
    r = r > 0 ? +r : 0;
    const e = r > PAD ? r - PAD : 0, i0 = ci(x - e), i1 = ci(x + e), j0 = cj(z - e), j1 = cj(z + e); stamp++;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const L = cells[j * NX + i]; if (!L) continue;
      for (let n = 0; n < L.length; n++) { const q = L[n]; if (q.st !== stamp) { q.st = stamp; if (gap(q, x, z) <= r) out.push(q.b); } } }
    return out;
  }
  const one = [];
  function at(x, z, r) {
    if (!sync()) return null; take();
    if (!(r > PAD)) { const L = cells[cj(z) * NX + ci(x)]; if (L) for (let n = 0; n < L.length; n++) if (gap(L[n], x, z) <= (r > 0 ? r : 0)) return L[n].b; return null; }
    one.length = 0; near(x, z, r, one); return one.length ? one[0] : null;
  }

  // ---- helpers ---------------------------------------------------------------------------------------------------------------
  function fence(pts, w, closed) {
    const out = [], hz = (w > 0 ? +w : 0.3) / 2, n = pts ? pts.length : 0; if (n < 2) return out;
    const m = closed && n > 2 ? n : n - 1, dir = [];
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n]; dir.push(Math.atan2(b[1] - a[1], b[0] - a[0])); }
    const mit = (a0, a1) => { let t = a1 - a0; t -= 2 * Math.PI * Math.round(t / (2 * Math.PI)); return hz * Math.min(3, Math.abs(Math.tan(t / 2))); };   // (the mitre: both spans' outer edges reach the bend's outer corner)
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!(len > 1e-6)) continue;
      const j0 = closed && n > 2 ? true : i > 0, j1 = closed && n > 2 ? true : i < m - 1;
      const e0 = j0 ? mit(dir[(i - 1 + m) % m], dir[i]) : 0, e1 = j1 ? mit(dir[i], dir[(i + 1) % m]) : 0;
      const c = Math.cos(dir[i]), s = Math.sin(dir[i]), mid = (len + e1 - e0) / 2;
      out.push({ x: a[0] + c * mid, z: a[1] + s * mid, hx: (len + e0 + e1) / 2, hz, a: dir[i], join: (j0 ? 1 : 0) | (j1 ? 2 : 0) });
    }
    return out;
  }

  // ---- the player's car stuck between bodies ----------------------------------------------------------------------------------
  // (core puts back a rival that stands for 3.5 s, Race.rescue; the player never. Here: the player's car alone, and only a car that is
  //  held — a body, or the rim, in its way both ahead and behind — and is driven all the same)
  const JAM_T = 2, JAM_V = 0.5, JAM_D = 0.5, JAM_IN = 0.1, JAM_AWAY = 1, JAM_OFF = 0.5;   // s held; m/s; the room along the car that counts as none (m); the pedal; m moved: a new count; s off the pedals: a new count
  const JAM_SIDE = 0.03, JAM_DEEP = 0.05, LANE = 1.65, ROOM = 0.3, APART = 6, REACH = 30;   // (LANE: the town's right-hand lane from the street's middle; REACH: how far along the path a clear place is looked for, m)
  let jamT = 0, jamX = 0, jamZ = 0, jamOff = 0, freed = 0;
  const PROBE = { x: 0, z: 0, h: 0, corners: [[0, 0], [0, 0], [0, 0], [0, 0]] };
  // the car's box moved d m along its heading (to (x, z, h) with d null), its sides in by `side`, its ends by `end` (below zero: grown):
  // is a body, or the rim, in it. (A car's own side flat against a wall is not in its way: `side`)
  function held(c, d, side, end, x, z, h) {
    const cs = c.corners; if (!cs || cs.length !== 4) return false;
    const hl = Math.abs(cs[0][0]) - end, hw = Math.abs(cs[1][1]) - side, p = PROBE, q = p.corners;
    if (d === null) { p.x = x; p.z = z; p.h = h; } else { p.h = c.h; p.x = c.x + Math.cos(c.h) * d; p.z = c.z + Math.sin(c.h) * d; }
    if (!Number.isFinite(p.x + p.z + p.h)) return false;
    q[0][0] = q[1][0] = hl; q[2][0] = q[3][0] = -hl; q[0][1] = q[2][1] = -hw; q[1][1] = q[3][1] = hw;
    if (rim !== null) {
      const ch = Math.cos(p.h), sh = Math.sin(p.h), ex = Math.abs(hl * ch) + Math.abs(hw * sh), ez = Math.abs(hl * sh) + Math.abs(hw * ch);
      if (p.x - ex < rim[0] || p.x + ex > rim[1] || p.z - ez < rim[2] || p.z + ez > rim[3]) return true;
    }
    const L = cells[cj(p.z) * NX + ci(p.x)]; if (!L) return false;   // (every body within PAD of the box's middle is in that cell)
    for (let n = 0; n < L.length; n++) { const b = L[n]; if (b.pass !== null && b.pass.indexOf(c) >= 0) continue; if (over(p, b)) return true; }
    return false;
  }
  const stuck = (c) => held(c, 0, JAM_DEEP, JAM_DEEP) || (held(c, JAM_D, JAM_SIDE, 0) && held(c, -JAM_D, JAM_SIDE, 0));
  // onto the middle of the path's lane, the nearest clear place to the car's own point of the path (as core's Race.rescue: along the
  // path, standing; the way run follows the car). No knock, no damage, no points: nothing but the car's place
  function free(P) {
    const R = race, K = R.track, N = K && K.N, s = P.q ? P.q.s : NaN;
    if (!K || !K.px || !(N > 8) || !(K.ds > 0) || !Number.isFinite(s) || typeof P.place !== 'function') return false;
    const zone = S.zone ? S.zone(s, K) : null, d = zone && zone.id === 'mesto' ? LANE : 0, i0 = K.open ? Math.min(N - 4, Math.max(3, K.idx(s))) : K.idx(s);
    const cars = (R.cars || []).slice(), m = Math.ceil(REACH / K.ds);
    for (const id of ['ulicna', 'vozila']) { const U = S.ctx.parts[id]; if (U && typeof U.promet === 'function') { const L = U.promet(); if (Array.isArray(L)) for (let n = 0; n < L.length; n++) cars.push(L[n]); } }   // (the oncoming traffic: not cars of the race)
    for (let k = 0; k <= 2 * m; k++) {
      let i = i0 + (k & 1 ? (k + 1) >> 1 : -(k >> 1));   // (i0, then ahead and behind in turn)
      if (K.open) { if (i < 3 || i > N - 4) continue; } else i = ((i % N) + N) % N;
      const x = K.px[i] + K.nx[i] * d, z = K.pz[i] + K.nz[i] * d, h = K.hd[i];
      if (held(P, null, -ROOM, -ROOM, x, z, h)) continue;
      let near = false; for (let n = 0; n < cars.length && !near; n++) { const c = cars[n]; near = c !== P && (c.x - x) * (c.x - x) + (c.z - z) * (c.z - z) < APART * APART; }
      if (near) continue;
      P.place(x, z, h); if (K.hasElev && K.hy) { P.y = P.py = K.hy[i]; if (K.open) P.roadY = P.y; }
      if (typeof K.query === 'function') { P.q = K.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; if (K.open && Number.isFinite(P.dist)) P.dist += P.q.s - s; }
      P.stuckT = 0; P.wrongT = 0; if (typeof R.putBack === 'function') R.putBack(P);   // (the replay: a put-back, not a drive)
      freed++; if (S.ctx && S.ctx.state) S.ctx.state.telesa = { reseni: freed, t: R.time };
      return true;
    }
    return false;
  }
  // after every physics step (Sola.step): nothing is read but the pedals and the speed while the car drives
  function step(dt, P) {
    if (!P || cells === null) return;
    if (!(P.inThr > JAM_IN || P.inBrk > JAM_IN)) { if (jamT > 0 && (jamOff += dt) > JAM_OFF) jamT = 0; return; }   // (no pedal: parked, stopped at a line, waiting; it counts on the pedals alone)
    jamOff = 0;
    const slow = P.vx * P.vx + P.vz * P.vz < JAM_V * JAM_V;
    if (jamT === 0 && !slow) return;
    if (P.locked || P.finished || (P.wreck && P.wreck.dnf) || S.ctx.race !== race) { jamT = 0; return; }
    if (jamT > 0 && (P.x - jamX) * (P.x - jamX) + (P.z - jamZ) * (P.z - jamZ) > JAM_AWAY * JAM_AWAY) jamT = 0;   // (it got away from where it was held)
    if (S.bodies().length) take();
    if (!stuck(P)) { jamT = 0; return; }   // (room ahead or behind: an ordinary lean on a wall, the driver backs away)
    if (jamT === 0) { jamX = P.x; jamZ = P.z; }
    jamT += dt;   // (begun standing; a moment faster while it rocks in its hold goes on counting: it stays within JAM_AWAY of where it began)
    if (jamT >= JAM_T) { jamT = 0; free(P); }
  }

  const T = {
    id: 'telesa',
    // (the same drive made again: Sola lists the parts' bodies anew, some as new objects — the ones taken before go, the added ones stay)
    made(R) { if (R !== race) reset(R); else { for (let i = 0; i < taken.length; i++) drop(taken[i]); taken.length = 0; beyond = 0; if (R && R.track) setRim(R.track.free); } },
    begin() { if (sync()) { setRim(race.track.free); take(); } },
    stop() { reset(null); },
    wall, step,
    saved: () => freed,
    at, near,
    list() { if (sync()) take(); return all.map((q) => q.b); },
    moving(L) { extra = L || []; },   // [{ car }]: more cars whose whole box meets the bodies (the same array may be filled later)
    beyond() { if (sync()) take(); return beyond; },
    add(b) { if (sync()) { take(); put(b); } return b; },
    remove(b) { if (!sync()) return false; take(); return drop(b); },
    rim(m) { if (m != null && m >= 0 && m !== rimM) { rimM = +m; if (race && race.track) setRim(race.track.free); } return rimM; },
    post: (x, z, r) => ({ x, z, r }),
    box: (x, z, hx, hz, a) => ({ x, z, hx, hz, a: a || 0 }),
    car: (x, z, a, len, wid) => ({ x, z, hx: (len > 0 ? len : 4.3) / 2, hz: (wid > 0 ? wid : 1.8) / 2, a: a || 0, kind: 'car' }),
    fence,
    CELL, PAD, OUT,
  };
  g.SolaTelesa = T;
  if (S && S.add) S.add(T);
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
