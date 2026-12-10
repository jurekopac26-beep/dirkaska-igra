/* Livorno, the race day beside the road (World.ext.livornoDan, called by the builder in js/world-livorno.js before its scenery chunks are made).
   How an Italian town closes its roads for a race, by the sources (README.md, »Zasluge«, Livorno, dan dirke): galvanised steel crowd barriers
   ("transenne", 2.5 m x 1.1 m) along the seafront start, at every closed side road a plank with red and white oblique stripes on two posts
   (the road code's barrier, DPR 495/1992 art. 32, fig. II.392: at least 20 cm high, its lower edge at least 80 cm up) with the round
   no-transit sign, marshals in yellow and orange hi-vis at the start, the junctions and the named places, plain white canopies and a white
   ambulance with an orange band behind the start, cones. Option C adds the white and red water-filled plastic barriers (100 x 40 x 60 cm, a
   public price list) along Antignano's seafront, red and white tape and the period's straw bales on the outside of the hairpins; option B
   keeps only the planks with tape at the side roads and the marshals at the start. No lettering, no emblems, no names. Everything is
   static scenery in the builder's chunks (no new material, no new draw call) at or beyond the barrier line, never on the sea, on the
   bridges or on the railway's track: out of the cars' reach, nothing here collides. The people go into the builder's instanced crowd as
   staff. Own random stream: the builder's is not drawn from. The option: window.LIVORNO_DAN or the address's dan= ('A' by default; for the options' pictures,
   docs/slike/livorno-dan-dirke/). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.livornoDan = function (K, fn) {
    const M = String((typeof window !== 'undefined' && (window.LIVORNO_DAN || new URLSearchParams(location.search).get('dan'))) || 'A').toUpperCase();
    const O = { trans: M !== 'B', tents: M !== 'B', sign: M !== 'B', tape: M !== 'A', jersey: M === 'C', bales: M === 'C', places: M !== 'B' };
    const R = rng(1923), { scen, CR, L, sAt, seaD, BR, BLD } = K, gy = fn.gH, near = fn.near, PI = Math.PI;
    const GALV = [0.7, 0.72, 0.74], WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], POLE = [0.56, 0.57, 0.6];
    const GREY = [0.62, 0.63, 0.65], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], STRAW = [0.86, 0.74, 0.46];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const n = { at: { planks: [], bales: [] }, trans: 0, planks: 0, signs: 0, tape: 0, cones: 0, jersey: 0, bales: 0, tents: 0, vans: 0, marshals: 0 };

    // the railway's track (not in its tunnels): no piece of ours within 4.5 m of it
    const RS = []; for (const [, tun, fl] of K.rail || []) { if (tun) continue; for (let k = 0; k + 3 < fl.length; k += 2) RS.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3]]); }
    const onRail = (x, z) => { for (const [ax, az, bx, bz] of RS) { if (Math.min(ax, bx) - 5 > x || Math.max(ax, bx) + 5 < x || Math.min(az, bz) - 5 > z || Math.max(az, bz) + 5 < z) continue;
      const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); if ((x - ax - vx * t) ** 2 + (z - az - vz * t) ** 2 < 4.5 * 4.5) return true; } return false; };
    const onBridge = (s) => { for (const [a, b] of BR) { const len = ((b - a) % L + L) % L, t = ((s - a + 8) % L + L) % L; if (t < len + 16) return true; } return false; };
    const inHouse = (x, z, m) => { for (const b of BLD) { const dx = x - b[0], dz = z - b[1]; if (Math.abs(dx * b[4] + dz * b[5]) < b[2] + m && Math.abs(dz * b[4] - dx * b[5]) < b[3] + m) return true; } return false; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { s = ((s % L) + L) % L; const q = crAt(s), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    // land a thing of radius r may stand on: dd metres off every leg of the road, not on the sea, a bridge, the railway or in a house
    // (side roads: 'any' lets the planks stand on them), none of ours there, level enough
    const ok = (p, r, dd, any) => near(p.x, p.z).dd >= dd && seaD(p.x, p.z) < -1.5 && !onBridge(p.s) && !onRail(p.x, p.z) && !inHouse(p.x, p.z, r * 0.6)
      && (any || !K.excluded(p.x, p.z)) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= 0.8;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (ok(p, r, dd)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += ok(p, 1, ex * 0.6) ? 0 : 1; b += ok(q, 1, ex * 0.6) ? 0 : 1; } return a <= b ? 1 : -1; };

    // a flat face seen from the side of 'out'; both faces of a flat quad (n: roughly its normal, horizontal)
    const face = (g, a, b, c, d, col, out) => g.quadO(a, b, c, d, col, out);
    const dq = (g, a, b, c, d, col, nn) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      face(g, a, b, c, d, col, [m[0] - nn[0], m[1], m[2] - nn[1]]); face(g, a, b, c, d, lite(col, 0.86), [m[0] + nn[0], m[1], m[2] + nn[1]]); };
    // a round disc standing upright at c (its plane along (ux, uz)), seen from the side of (nx, nz)
    const disc = (g, c, ux, uz, nx, nz, r, col) => { const S = 10, P = (k) => { const a = k / S * 2 * PI, u = Math.cos(a) * r, v = Math.sin(a) * r; return [c[0] + ux * u, c[1] + v, c[2] + uz * u]; };
      for (let k = 0; k < S; k++) face(g, c, P(k), P(k + 1), c, col, [c[0] + nx, c[1], c[2] + nz]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col) => { if (near(x, z).dd < 0.5 || seaD(x, z) > -1.5 || onRail(x, z)) return false; const k = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1); if (k) n.marshals++; return k; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY);
    const transenna = (p) => {   // galvanised tube, 2.5 m x 1.1 m, two rails, five bars, two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, GALV, null, true); box(g, p.x, y + 0.16, p.z, 2.5, 0.05, 0.05, p.rot, GALV, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, GALV, null, true); box(g, p.x + c * d * 0.82, y, p.z + s * d * 0.82, 0.06, 0.05, 0.62, p.rot, GALV, null, true); }
      for (let k = -2; k <= 2; k++) { const d = k * 0.4, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.18, z0], [x1, y + 0.18, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], GALV, [p.ox, p.oz]); }
      n.trans++;
    };
    const transRow = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (ok(p, 0.3, ex - 0.2)) { transenna(p); claim(p, 0.4); } } };
    // the plank across a closed road: red and white oblique stripes (red 1.2 times as wide as white) on both faces, 0.22 m high at 0.85 m,
    // on two grey posts; the round no-transit sign (a red ring on white, a grey back) on a post at its middle, towards the closed road
    const plank = (p, len) => {
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, len / 2) - 0.03, y0 = p.y + 0.85, y1 = y0 + 0.22, h = len / 2;
      for (const d of [-h + 0.15, h - 0.15]) { box(g, p.x + c * d, y, p.z + s * d, 0.07, y1 + 0.05 - y, 0.07, p.rot, POLE, null, true); box(g, p.x + c * d, y, p.z + s * d, 0.5, 0.06, 0.5, p.rot, GREY, null, true); }
      const P = (u, yy, e) => [p.x + c * u + p.ox * e, yy, p.z + s * u + p.oz * e];
      for (const e of [-1, 1]) {   // the two faces, 2 cm apart
        const out = [p.x + p.ox * e * 2, y0, p.z + p.oz * e * 2], E = e * 0.012, sh = 0.18;
        face(g, P(-h, y0, E), P(h, y0, E), P(h, y1, E), P(-h, y1, E), WHITE, out);
        for (let u = -h + 0.05, k = 0; u < h; k++) { const w = k % 2 ? 0.2 : 0.24, a = u, b = Math.min(h, u + w); if (!(k % 2)) {
          const a1 = Math.min(h, a + sh), b1 = Math.min(h, b + sh); if (a1 > a + 0.01) face(g, P(a, y0, E * 1.6), P(b, y0, E * 1.6), P(b1, y1, E * 1.6), P(a1, y1, E * 1.6), RED, out); }
          u += w; }
      }
      box(g, p.x, y0 - 0.005, p.z, len, 0.23, 0.02, p.rot, lite(WHITE, 0.9), null, true);   // (the plank's edges)
      n.planks++;
      if (!O.sign) return;
      const sx = p.x + p.ox * 0.1, sz = p.z + p.oz * 0.1, cy = y1 + 0.62;
      box(g, sx, y1, sz, 0.05, 0.36, 0.05, p.rot, POLE, null, true);
      const cc = [sx + p.ox * 0.03, cy, sz + p.oz * 0.03];
      disc(g, cc, c, s, p.ox, p.oz, 0.3, RED); disc(g, [cc[0] + p.ox * 0.006, cy, cc[2] + p.oz * 0.006], c, s, p.ox, p.oz, 0.24, WHITE);
      disc(g, [cc[0] - p.ox * 0.012, cy, cc[2] - p.oz * 0.012], c, s, -p.ox, -p.oz, 0.3, GREY);
      n.signs++;
    };
    const tapeRow = (sa, sb, side, ex) => {   // red and white plastic tape on thin posts, ~1 m up
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 2.2) { const p = pt(s, side, ex); if (seaD(p.x, p.z) > -1.5 || onRail(p.x, p.z) || onBridge(p.s)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, WHITE, null, true);
        if (a) { const sg = 8; for (let k = 0; k < sg; k++) { const t0 = k / sg, t1 = (k + 1) / sg, L0 = (t) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + 0.98, a.z + (p.z - a.z) * t];
          const q0 = L0(t0), q1 = L0(t1); dq(g, [q0[0], q0[1] - 0.04, q0[2]], [q1[0], q1[1] - 0.04, q1[2]], [q1[0], q1[1] + 0.03, q1[2]], [q0[0], q0[1] + 0.03, q0[2]], k % 2 ? WHITE : RED, [p.ox, p.oz]); } n.tape++; }
        a = p; }
    };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); n.cones++; };
    const conesRow = (sa, k0, side, ex, step) => { for (let k = 0; k < k0; k++) { const p = pt(sa + k * step, side, ex); if (ok(p, 0.2, 0.25, true)) trafficCone(p); } };
    const jersey = (p, k) => { const g = G(p.x, p.z), c = k % 2 ? RED : WHITE, y = lowY(p, 0.55) - 0.03;   // water-filled polyethylene barrier, 1 m x 0.4 m x 0.6 m
      box(g, p.x, y, p.z, 0.98, p.y - y + 0.36, 0.4, p.rot, c, lite(c, 1.04), true); box(g, p.x, p.y + 0.36, p.z, 0.98, 0.24, 0.2, p.rot, c, lite(c, 1.06), true); n.jersey++; };
    const bale = (p, two) => { const g = G(p.x, p.z), y = lowY(p, 0.7) - 0.04, r = p.rot + (R() - 0.5) * 0.12;   // straw bales, the period's padding
      box(g, p.x, y, p.z, 1.15, 0.5, 0.48, r, STRAW, lite(STRAW, 1.06), true); if (two) box(g, p.x + p.tx * (R() - 0.5) * 0.2, y + 0.5, p.z + p.tz * (R() - 0.5) * 0.2, 1.1, 0.48, 0.46, r + (R() - 0.5) * 0.15, lite(STRAW, 0.96), lite(STRAW, 1.04), true); n.bales++; };
    const canopy = (p) => {   // a plain white 3 m x 3 m canopy on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, WHITE, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, WHITE, lite(WHITE, 1.04), p.rot + PI / 4); n.tents++;
    };
    const ambulance = (p, rot) => {   // white, an orange band, a blue light bar; no lettering
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.91], 4);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.2, 1.93, rot, ORANGE, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); n.vans++;
    };

    /* ---- the start by the seafront terrace: transenne behind the wall on both sides (the land side only), the canopies, the ambulance
       and the marshals after the crowd (which stands from 300 m before the line to 120 m after it) ---- */
    {
      if (O.trans) for (const side of [-1, 1]) { transRow(sAt(-150), sAt(-150) + 140, side, 0.45); transRow(sAt(6), sAt(6) + 104, side, 0.45); }
      const sd = calmer(sAt(126), sAt(126) + 90, 6);
      if (O.tents) for (let k = 0, s = sAt(128); k < 2; k++) { const p = spot(s, s + 40, sd, [5.5, 7.5, 9.5], 2.3, 3); if (p) { canopy(p); s = p.s + 4.6; } }
      if (O.tents) { const p = spot(sAt(150), sAt(150) + 60, sd, [5, 6.5, 8], 2.4, 2.6) || spot(sAt(150), sAt(150) + 60, -sd, [5, 6.5, 8], 2.4, 2.6); if (p) ambulance(p, p.rot); }
      for (let k = 0; k < 4; k++) marshal(pt(sAt(124) + k * 4, k % 2 ? sd : -sd, 1.6), k);
      conesRow(sAt(122), 4, sd, 0.35, 2.6); conesRow(sAt(122), 4, -sd, 0.35, 2.6);
      if (O.tape) for (const side of [-1, 1]) tapeRow(sAt(124), sAt(124) + 40, side, 1.2);
    }

    /* ---- every closed side road: the plank 2.4 m inside its mouth (behind the orange posts on the fence line) and a marshal beside it
       (the Prefettura di Livorno's closure decrees: every junction staffed by the course's trained staff, README.md, »Zasluge«); tape
       across with option B and C ---- */
    {
      let k = 0;
      for (const [a, b, side] of K.ustja || []) {
        const w = b - a; if (w < 4.5 || w > 40) continue;
        const sm = (a + b) / 2, p = pt(sm, side, 2.4), len = clamp(w - 1.4, 3, 7);
        if (!ok(p, 0.5, 1.6, true) || near(p.x, p.z).dd < 1.6) continue;
        claim(p, len / 2); plank(p, len); n.at.planks.push(Math.round(p.s));
        if (O.tape) tapeRow(sm - len / 2, sm + len / 2, side, 1.1);
        if (O.places) for (const d of [1, -1]) { const q = pt(sm + d * (len / 2 + 1.0), side, 1.5); if (ok(q, 0.3, 1.0) && marshal(q, k)) { k++; break; } }
      }
    }

    /* ---- the named places along the lap: a short row of transenne where their crowd begins, two marshals with cones ---- */
    if (O.places) {
      const at = { 'Montenero': 1, 'Lasnice Savolano': 1, 'Castellaccio': 1, 'Vzhodna lasnica': 1, 'Romito': 1, 'Calafuria': 1, 'Grad Antignano': 1 };
      let j = 0;
      for (const q of T.names) { if (!at[q.n]) continue; const s0 = sAt(q.d - 52), sd = calmer(s0, s0 + 30, 2);
        if (O.trans) transRow(s0, s0 + 10, sd, 0.45);
        marshal(pt(s0 + 13, sd, 1.6), j++); marshal(pt(s0 + 15, -sd, 1.6), j++); conesRow(s0 + 11, 3, sd, 0.35, 2.4);
        if (q.n === 'Castellaccio' && O.tents) { const p = spot(s0 - 30, s0 + 60, sd, [4.5, 6, 7.5], 2.4, 2.6) || spot(s0 - 30, s0 + 60, -sd, [4.5, 6, 7.5], 2.4, 2.6); if (p) ambulance(p, p.rot); }
      }
    }

    /* ---- option C: the water-filled barriers along Antignano's seafront (the land side), the straw bales on the outside of the hairpins ---- */
    if (O.jersey) { const q = T.names.find(e => e.n === 'Antignano');
      if (q) for (const side of [-1, 1]) { let k = 0; for (let s = sAt(q.d - 40); s < sAt(q.d - 40) + 150; s += 1.02) { const p = pt(s, side, 0.3); if (ok(p, 0.3, 0.1)) { jersey(p, k++); claim(p, 0.3); } else k = 0; } } }
    if (O.bales) { const sv = T.names.filter(e => e.n === 'Lasnice Savolano' || e.n === 'Lasnici nad Romitom').map(e => [sAt(e.d - 40), e.n === 'Lasnice Savolano' ? 560 : 360]);
      for (const c of T.corners || []) { if (c.sev < 3) continue; const sa = c.i0 * T.ds, sb = c.i1 * T.ds, sm = (sa + sb) / 2;
        if (!sv.some(([a, l]) => ((sm - a) % L + L) % L < l)) continue; const out = c.dir > 0 ? -1 : 1;
        for (let s = sa - 3; s <= sb + 3; s += 1.2) { const p = pt(s, out, 0.4); if (ok(p, 0.55, 0.2)) { bale(p, R() < 0.5); claim(p, 0.5); n.at.bales.push(Math.round(p.s)); } } } }

    return n;
  };
})();
