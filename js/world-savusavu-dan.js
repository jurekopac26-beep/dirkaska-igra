// WORLD — Savusavu, the race day (UKAZ 15.55; the research and its sources: docs/proge/savusavu-dan-dirke.md; the choice: docs/vprasanja.md, dd-savusavu)
// No pictures or reports of a race or of a closure on this road are public. So the day is drawn as such a day would look in Fiji, after the
// public descriptions of how roads there are closed for an event (the roads authority, the police and the town council approve it, the police
// take the traffic) and the region's practice for temporary traffic management (New Zealand's and Australia's codes): at both ends of the
// closed road a patrol car (white, the game's blue police band, a light bar), officers in dark blue, a round "no vehicles" sign (a white disc in
// a red ring, no lettering) and water-filled barriers in red and white; marshals in hi-vis yellow or orange; traffic cones; red and white tape on
// thin posts; single-colour pop-up canopies (white, blue, green); a rescue van (white, a red band, a light bar); light-coloured pick-ups.
// Three options (A modest, B medium, C full), shown only with the address's flag ?dandirke=A|B|C (1: the recommended one, PRIPOROCENO): main
// shows none of it until the »ok«; then NA_MAIN true and PRIPOROCENO the chosen option.
//   A: the two closures, cones at the start and the finish areas, a marshal there and at every checkpoint;
//   B: A and, after the start's and the finish's crowds, canopies and the rescue van, tape along both, a pick-up and cones at the checkpoints;
//   C: B and tape along the ridge's crest, the pitch's road side and the run to the finish, more canopies with woven mats, pick-ups, marshals.
// Where: beyond the road's barrier line only (nothing on the road, nothing the cars hit: no collision), out of the start's and the finish's
// crowds (the base world's ±70 m), out of the houses', the bus stop's and the pitch's room (excluded), not in the water, not on steep ground.
// Hooked by wrapping PL_LOOK.savusavu.pre (the things' room: no palm, tree or rock on them) and .extra (the drawing, and the people through
// the crowd's own put: k.CR), loaded after js/world-realizem15-savusavu.js. Drawn into the scenery chunks (scen.get): no new draw calls.
// The terrain, the road and the driving are untouched.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.savusavu) return;
  const PRIPOROCENO = 'B', NA_MAIN = false;   // (after the »ok«: NA_MAIN true, PRIPOROCENO the chosen option)
  let opt = NA_MAIN ? PRIPOROCENO : '';
  try { const q = (new URLSearchParams(location.search).get('dandirke') || '').toUpperCase(); if (q === '1') opt = PRIPOROCENO; else if (q === '0') opt = ''; else if (q === 'A' || q === 'B' || q === 'C') opt = q; } catch (e) { /* (no address: the default) */ }
  if (!opt) return;
  const N = ' ABC'.indexOf(opt);   // 1 A, 2 B, 3 C
  const API = World.api, L = API.PL_LOOK.savusavu;
  const { box, caGround, caH, cone, cyl, crowdPut, parkedCar, rng, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const WHITE = [0.93, 0.93, 0.91], RED = [0.82, 0.12, 0.1], BLUE = [0.11, 0.25, 0.54], ORANGE = [0.98, 0.42, 0.08], GREY = [0.62, 0.63, 0.64],
    HIY = [0.95, 0.85, 0.1], HIO = [1.0, 0.5, 0.08], OFFICER = [0.16, 0.22, 0.42], CANVAS = [[0.92, 0.92, 0.9], [0.2, 0.4, 0.72], [0.22, 0.52, 0.32]],
    PALE = [[0.9, 0.9, 0.88], [0.7, 0.72, 0.74], [0.62, 0.74, 0.86]], MAT = [0.74, 0.63, 0.43], CLOTH = [0.88, 0.88, 0.86];
  const dry = (x, z, P, r) => !(P.sea !== null && caH(x, z) < P.sea + 0.4) && vrWater(x, z).e <= -r;
  const at = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex);
    return { x: T.px[i] + T.nx[i] * o, z: T.pz[i] + T.nz[i] * o, i, tx: T.tx[i], tz: T.tz[i], nx: T.nx[i] * side, nz: T.nz[i] * side, rot: Math.atan2(T.tz[i], T.tx[i]) }; };
  const flat = (p, r, P) => { const h0 = caH(p.x, p.z); for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const x = p.x + p.tx * a + p.nx * b, z = p.z + p.tz * a + p.nz * b; if (Math.abs(caH(x, z) - h0) > 0.7 || !dry(x, z, P, 0.5)) return false; } return true; };

  // the plan: what stands where, by the option (s along the road, side -1 left, +1 right, ex metres beyond the barrier line, r its room)
  function plan() {
    const S0 = T.startS, SF = T.finishS, E = T.len, out = [];
    const add = (k, s, side, ex, r, o) => out.push(Object.assign({ k, s, side, ex, r }, o || {}));
    const tape = (s0, s1, side) => out.push({ k: 'tape', s0, s1, side });
    // the two closures (every option): below the start, by the base world's concrete barriers across the road's end, and after the finish, by the road's end
    for (const [s, f] of [[12, -1], [E - 18, 1]]) {
      add('police', s, -1, 2.4, 3, { f }); add('sign', s - f * 7, 1, 0.5, 0.6, { f }); add('water', s - f * 9, 1, 0.4, 1.4, { f, n: 3 }); add('water', s - f * 9, -1, 0.4, 1.4, { f, n: 2 });
      add('officer', s + f * 3, -1, 0.8, 0); add('officer', s - f * 5, 1, 1.4, 0);
    }
    // the start's area after its crowds (S0 + 70); the finish's past its board and car park (SF + 14 .. SF + 66)
    for (const [a, fin] of [[S0 + 74, 0], [SF + 70, 1]]) {
      for (let s = a; s <= a + 20; s += 5) for (const side of [-1, 1]) add('cone', s, side, 0.3, 0);
      add('marshal', a + 8, fin ? -1 : 1, 1.2, 0, { col: HIO });
      if (N >= 2) {
        add('canopy', a + 30, -1, 3.6, 3.2, { col: 0, alt: 1 }); add('van', a + 34, 1, 2.6, 3.2, { alt: 1 });
        if (!fin) add('canopy', a + 38, -1, 3.6, 3.2, { col: 1, alt: 1 }); else add('pickup', a + 46, 1, 2.6, 3.2, { alt: 1 });
        for (const side of [-1, 1]) tape(a - 2, a + 64, side);
        add('marshal', a + 26, 1, 1.4, 0, { col: HIY });
      }
      if (N >= 3) {
        add('canopy', a + 46, -1, 3.6, 3.2, { col: 2, alt: 1 }); add('pickup', a + 54, 1, 2.6, 3.2, { alt: 1 });
        if (!fin) add('pickup', a + 62, 1, 2.6, 3.2, { alt: 1 });
        add('marshal', a + 44, -1, 1.3, 0, { col: HIY }); add('marshal', a + 60, -1, 1.3, 0, { col: HIO });
      }
    }
    // the checkpoints: past their crowds (s0 + 20), on the side with fewer people
    for (const s0 of T.cpS) { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? -1 : 1;
      add('marshal', s0 + 25, side, 1.0, 0, { col: HIO });
      if (N >= 2) { add('pickup', s0 + 34, side, 2.8, 3.2, { alt: 1 }); for (let s = s0 + 23; s <= s0 + 29; s += 3) add('cone', s, side, 0.3, 0); } }
    if (N >= 3) {
      const crest = S0 + 1615, pitch = S0 + 1390, run = SF - 74;   // (the ridge's crest, the pitch: def.places and js/world-realizem15-savusavu.js)
      for (const side of [-1, 1]) { tape(crest - 40, crest + 40, side); tape(run - 80, run, side); }
      tape(pitch - 35, pitch + 35, -1);
      add('marshal', crest, -1, 1.2, 0, { col: HIY }); add('marshal', crest + 20, 1, 1.2, 0, { col: HIO }); add('marshal', pitch, -1, 1.2, 0, { col: HIY }); add('marshal', run - 40, 1, 1.2, 0, { col: HIY });
    }
    return out;
  }

  // before the terrain: where each thing stands (the other side when its own will not take it), its room
  function place({ P, exclPush }) {
    const list = plan(), own = [];
    for (const it of list) {
      if (it.k === 'tape') continue;
      const big = it.r >= 3;
      let p = null;
      for (const side of it.alt ? [it.side, -it.side] : [it.side]) { const q = at(it.s, side, it.ex); if (vrNear(q.x, q.z).dd < 0.2) continue; if (!dry(q.x, q.z, P, 1) || (big && !flat(q, 2.2, P))) continue; p = q; it.side = side; break; }
      if (!p) continue;
      it.p = p; if (it.r > 0) { it.room = exclPush(p.x, p.z, it.r); own.push(it.room); }
    }
    return { list, own, P };
  }

  // the pieces (front +x along rot, as box())
  const two = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]; g.quadO(a, b, c, d, col, [m[0] + n[0] * 0.1, m[1], m[2] + n[1] * 0.1]); g.quadO(a, b, c, d, col, [m[0] - n[0] * 0.1, m[1], m[2] - n[1] * 0.1]); };
  function marked(g, p, y, kind, col, band, rb) {   // a patrol car or the rescue van: the car, its band along the sides, the light bar on the roof
    parkedCar(g, p.x, y, p.z, p.rot, col, kind);
    const Lc = kind === 4 ? 4.6 : 4.4, top = kind === 4 ? 1.86 : 1.34;
    box(g, p.x, y + (kind === 4 ? 0.62 : 0.5), p.z, Lc - 0.7, 0.16, 1.86, p.rot, band, band, true);
    box(g, p.x - p.tx * 0.1, y + top, p.z - p.tz * 0.1, 0.26, 0.1, 1.1, p.rot, rb, [Math.min(1, rb[0] + 0.2), Math.min(1, rb[1] + 0.2), Math.min(1, rb[2] + 0.2)]);
  }
  function sign(g, p, y, f) {   // the round "no vehicles" sign facing out of the closed road: a white disc in a red ring, on a grey post
    cyl(g, p.x, y - 0.1, p.z, 0.035, 2.05, 6, GREY, GREY);
    const cx = p.x + p.tx * f * 0.05, cz = p.z + p.tz * f * 0.05, cy = y + 1.65, n = 14, ring = (r, a) => [cx - p.tz * r * Math.cos(a), cy + r * Math.sin(a), cz + p.tx * r * Math.cos(a)];
    for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, c = [cx, cy, cz];
      two(g, ring(0.3, a0), ring(0.3, a1), ring(0.24, a1), ring(0.24, a0), RED, [p.tx, p.tz]);
      g.triO(c, ring(0.24, a0), ring(0.24, a1), WHITE, [cx + p.tx * 0.1, cy, cz + p.tz * 0.1]); g.triO(c, ring(0.24, a1), ring(0.24, a0), WHITE, [cx - p.tx * 0.1, cy, cz - p.tz * 0.1]); }
  }
  function water(scen, p, n) {   // water-filled barriers in a row along the road, red and white in turn
    for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 2.0, x = p.x + p.tx * u, z = p.z + p.tz * u, y = caGround(x, z), g = scen.get(x, z), c = k % 2 ? WHITE : RED;
      box(g, x, y - 0.05, z, 1.9, 0.65, 0.5, p.rot, c, c, true); box(g, x, y + 0.6, z, 1.7, 0.22, 0.3, p.rot, c, c, true); }
  }
  function trafficCone(g, x, y, z) { box(g, x, y, z, 0.36, 0.04, 0.36, 0, ORANGE, ORANGE, true); cone(g, x, y + 0.04, z, 0.14, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.34, z, 0.095, 0.1, 6, WHITE, WHITE, 0.08); }
  function canopy(g, p, y, col, mat) {   // a pop-up canopy 3 x 3 m on four legs, its roof a low pyramid, a table under it (C: on a woven mat)
    const c = CANVAS[col], P = (u, v) => [p.x + p.tx * u + p.nx * v, p.z + p.tz * u + p.nz * v];
    if (mat) { const [mx, mz] = P(0, 0); box(g, mx, y + 0.01, mz, 3.0, 0.02, 3.0, p.rot, MAT, MAT, true); }
    for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) { const [lx, lz] = P(u, v); cyl(g, lx, caGround(lx, lz) - 0.1, lz, 0.025, y + 2.15 - caGround(lx, lz), 4, GREY, GREY); }
    box(g, p.x, y + 1.95, p.z, 3.0, 0.24, 3.0, p.rot, c, c);
    cone(g, p.x, y + 2.19, p.z, 2.12, 0.5, 4, c, c, p.rot + Math.PI / 4);
    { const [tx, tz] = P(0, 0.5); box(g, tx, y, tz, 1.8, 0.74, 0.7, p.rot, CLOTH, CLOTH, true); }
  }
  function tapeRun(scen, it, excluded) {   // red and white tape on thin posts 4 m apart, 0.8 m beyond the barrier line, 0.85 m up
    const STEP = 4, pts = [];
    for (let s = Math.max(it.s0, 2); s <= Math.min(it.s1, T.len - 2); s += STEP) { const p = at(s, it.side, 0.8); const v = vrNear(p.x, p.z); p.ok = v.dd >= 0.3 && !excluded(p.x, p.z) && vrWater(p.x, p.z).e <= -0.5; p.y = caGround(p.x, p.z); pts.push(p); }
    for (let k = 0; k < pts.length; k++) { const a = pts[k]; if (!a.ok) continue; const g = scen.get(a.x, a.z); cyl(g, a.x, a.y - 0.1, a.z, 0.02, 1.0, 4, WHITE, WHITE);
      const b = pts[k + 1]; if (!b || !b.ok || Math.hypot(b.x - a.x, b.z - a.z) > STEP * 1.6) continue;
      const n = [-(b.z - a.z), b.x - a.x], nl = Math.hypot(n[0], n[1]) || 1; n[0] /= nl; n[1] /= nl;
      for (let j = 0; j < 8; j++) { const t0 = j / 8, t1 = (j + 1) / 8, P = (t, h) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + h, a.z + (b.z - a.z) * t];
        two(g, P(t0, 0.82), P(t1, 0.82), P(t1, 0.9), P(t0, 0.9), j % 2 ? WHITE : RED, n); } }
  }

  const pre0 = L.pre, extra0 = L.extra; let cur = null;
  L.pre = function (k) { if (pre0) pre0.call(this, k); cur = place(k); };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!cur) return;
    const { list, own } = cur, done = L.danDirke = { opt, drawn: [], skipped: [] }, r0 = own.map(e => e.r), scen = k.scen, CR = k.CR, R = rng(L.seed + 1515); cur = null;
    for (const e of own) e.r = 0;   // (asked without the things' own room: what else holds the ground)
    const ok = (p) => p && !k.excluded(p.x, p.z);
    const person = (p, col, staff) => { if (!CR) return; const y = caGround(p.x, p.z); crowdPut(CR, p.x, y, p.z, -p.nx, -p.nz, { col, staff, pose: 0 }, 1); };
    for (const it of list) {
      if (it.k === 'tape') { tapeRun(scen, it, k.excluded); continue; }
      const p = it.p; if (!ok(p)) { done.skipped.push(it.k + '@' + Math.round(it.s) + (p ? ' excluded' : ' unplaced')); continue; }
      done.drawn.push(it.k + '@' + Math.round(it.s) + (it.side < 0 ? 'L' : 'R'));
      const g = scen.get(p.x, p.z), y = caGround(p.x, p.z);
      switch (it.k) {
        case 'police': marked(g, p, y, 0, WHITE, BLUE, [0.2, 0.38, 0.95]); break;
        case 'van': marked(g, p, y, 4, WHITE, RED, [0.95, 0.25, 0.15]); break;
        case 'pickup': parkedCar(g, p.x, y, p.z, p.rot + (R() < 0.5 ? 0 : Math.PI), PALE[Math.floor(R() * PALE.length)], 5); break;
        case 'sign': sign(g, p, y, it.f); break;
        case 'water': water(scen, p, it.n); break;
        case 'cone': trafficCone(g, p.x, y, p.z); break;
        case 'canopy': canopy(g, p, y, it.col, N >= 3); break;
        case 'marshal': person(p, it.col, true); break;
        case 'officer': person(p, OFFICER, true); break;
      }
    }
    own.forEach((e, i) => { e.r = r0[i]; });
  };
})();
