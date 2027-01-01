/* Pikes Peak, the paved road only: the race day beside the road (World.ext.pikesDan, called by the builder in js/world-pikes.js after the forest).
   White ballast bags round the outside of the hairpins, orange mesh fence, steel crowd fences, cones, plastic barriers, one-colour canopies,
   feather flags, light pick-ups, a red rescue van, portable toilets, a motorhome, marshals in hi-vis, camera scaffolds, a blue padded
   barrier at the finish, spectators behind the fences and small camps on the slopes. No lettering, no emblems. Everything is static
   scenery in the builder's chunks (no new material, no new draw call) and stands at or beyond the barrier line: out of the cars' reach,
   nothing here collides. The people go into the builder's instanced crowd as staff (shown on every device, see crowdLayer in js/world.js).
   Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, gable, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.pikesDan = function (K, fn) {
    const R = rng(9777), { scen, sStart, sFin } = K, gy = fn.pkGround, near = fn.pkNear, slope = fn.pkSlope, CR = K.CR;
    const sMax = (K.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], BAG = [0.9, 0.9, 0.86], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23];
    const CONC = [0.66, 0.65, 0.62], BLUE = [0.14, 0.36, 0.82], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.2, 0.55, 0.36], [0.92, 0.74, 0.2]];   // canopies: one colour each
    const DOMES = [[0.36, 0.52, 0.4], [0.82, 0.5, 0.2], [0.3, 0.46, 0.66], [0.72, 0.7, 0.5], [0.62, 0.3, 0.28], [0.5, 0.56, 0.6]];   // small tents: muted
    const FLAGS = [[0.9, 0.16, 0.12], [0.96, 0.8, 0.14], [0.16, 0.42, 0.86], [0.95, 0.95, 0.95], [0.18, 0.62, 0.34], [1, 0.5, 0.1]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8], [0.7, 0.8, 0.7]];   // light paint only
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const NS = new Map(), G = (x, z) => { const g = K.noShadow(x, z); if (!NS.has(g)) { g.p11n0 = g.P.length; NS.set(g, g); } return g; }, GS = (x, z) => scen.get(x, z);   // small things cast no shadow; vehicles and canopies do
    const P11 = API.p11(scen, { map: NS }, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hill = (p) => K.out.pkHill(clamp(Math.round(p.s / T.ds), 0, T.N - 1), p.side);   // (the bank the car drives up into, docs/proge/pikes.md, »Ograje v teren«: nothing solid by the line, the fences and the people farther up)
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a landmark stands here
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free ground for a thing of radius r: off every leg of the road by dd, no landmark, none of ours, level enough
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); const e = { x: p.x, z: p.z, r: r + 1.6 }; K.excl.push(e); K.crSoft.add(e); return p; };   // (1.6: a boulder's own radius; soft: trees and boulders keep clear, the crowds stay as they are)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2.5) + (near(p.x, p.z).dd < ex * 0.6 ? 5 : 0); b += rough(q.x, q.z, 2.5) + (near(q.x, q.z).dd < ex * 0.6 ? 5 : 0); } return a <= b ? 1 : -1; };   // the leveller side

    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n, cols) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, cols); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, cols); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, yUp) => { if (near(x, z).dd < 0.5) return false; return crowdPut(CR, x, gy(x, z) + (yUp || 0), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const fan = (x, z, fx, fz, sit) => man(x, z, fx, fz, pick(K.fans), sit ? 6 : R() < 0.12 ? 3 : R() < 0.5 ? 0 : 4);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0);
    const bag = P11('trdno', (p, lying) => { const g = G(p.x, p.z), y = lowY(p, 0.5) - 0.04, r = p.rot + (R() - 0.5) * 0.5, hs = lying ? 0 : R(); if (hill(p)) return;   // a white bulk bag of ballast, about a cubic metre   // P11
      if (lying) box(g, p.x, y, p.z, 1.15, 0.62, 0.95, r, BAG, lite(BAG, 0.93), true); else box(g, p.x, y, p.z, 0.96, 0.92 + hs * 0.1, 0.96, r, BAG, WHITE, true); });   // P11
    const meshFence = (sa, sb, side, ex) => {   // orange plastic mesh on thin posts, 1.2 m
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 2.6) { let p = pt(s, side, ex); if (ex < 2.3 && hill(p)) p = pt(s, side, 2.3); if (near(p.x, p.z).dd < 0.4 || hard(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.35, 0.05, p.rot, POLE, null, true);   // P11
        if (a) dq(g, [a.x, a.y + 0.08, a.z], [p.x, p.y + 0.08, p.z], [p.x, p.y + 1.2, p.z], [a.x, a.y + 1.2, a.z], ORANGE, [p.ox, p.oz], [lite(ORANGE, 0.8), lite(ORANGE, 0.8), ORANGE, ORANGE]);
        });   // P11
        a = p; }
    };
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
    });   // P11
    const steelRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 2.56, side, ex); if (near(p.x, p.z).dd >= 0.3 && !hard(p.x, p.z) && !(ex < 1.5 && hill(p))) steelFence(p); } };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const clear = (p, dd) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z);   // not on another leg of the road, not in a landmark
    const plastic = P11('voda', (p, k) => { if (!clear(p, 0.4) || hill(p)) return; const g = G(p.x, p.z), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); });   // water-filled barrier, orange and white in turn   // P11
    const padded = P11('voda', (p) => { const g = G(p.x, p.z); box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 2.0, 1.0, 0.55, p.rot, BLUE, lite(BLUE, 1.15), true); });   // blue padded barrier   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = GS(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
    });   // P11
    const feather = P11('zastava_kul', (p, col) => {   // feather flag, ~4 m, one colour   // P11
      const g = G(p.x, p.z), y = p.y - 0.05, n = [p.ox, p.oz], P = (d, h) => [p.x + p.tx * d, y + h, p.z + p.tz * d];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      dq(g, P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), col, n); dq(g, P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), col, n);
    });   // P11
    const toilet = P11('wc_kul', (p, col) => {   // portable toilet, door towards the road   // P11
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true);
    });   // P11
    const car = (p, rot, col, kind) => parkedCar(GS(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const pickup = (p, rot) => car(p, rot, pick(CARS), R() < 0.75 ? 5 : 3);
    const rescue = (p, rot) => {   // the rescue van: red, a white band, a light bar
      const y = lowY(p, 1.2) + 0.02, g = GS(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.86, 0.1, 0.08], 4, undefined, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); box(g, p.x, y + 0.78, p.z, 4.5, 0.16, 1.93, rot, WHITE, null, true);
    };
    const motorhome = (p, rot) => {   // white motorhome with a muted band
      const g = GS(p.x, p.z), y = lowY(p, 2.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.1, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 0.8, 0.8, 2.34, rot, DARK, null, true); }
      { const [x, z] = at(-0.6); box(g, x, y + 0.5, z, 5.6, 2.45, 2.3, rot, WHITE, [0.97, 0.97, 0.95], true); box(g, x, y + 1.15, z, 5.63, 0.2, 2.33, rot, [0.34, 0.56, 0.6], null, true); box(g, x + c * 0.3, y + 1.75, z + s * 0.3, 3.2, 0.6, 2.34, rot, [0.24, 0.3, 0.36], null, true); }
      { const [x, z] = at(2.95); box(g, x, y + 0.5, z, 1.5, 1.55, 2.2, rot, WHITE, null, true); box(g, x + c * 0.3, y + 1.45, z + s * 0.3, 0.95, 0.55, 2.22, rot, [0.24, 0.3, 0.36], null, true); }
    };
    const scaffold = P11('trdno', (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 3 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, DARK, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    });   // P11
    const dome = P11('sotor', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 1.3) - 0.05, r = 1.1 + R() * 0.45;   // a small tent   // P11
      if (R() < 0.6) { cyl(g, p.x, y, p.z, r, r * 0.55, 6, col, lite(col, 1.08), r * 0.72); cone(g, p.x, y + r * 0.55, p.z, r * 0.72, r * 0.32, 6, lite(col, 1.08), lite(col, 1.18), 0); }
      else gable(g, p.x, y, p.z, 2.2, 1.9, 1.2, R() * TAU, col, lite(col, 0.85)); });   // P11
    const umbrella = P11('soncnik_kul', (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.15, 0.36, 8, col, lite(col, 1.12), 0); });   // P11
    const cooler = P11('sod_kul', (p) => { const g = G(p.x, p.z), c = pick([[0.2, 0.4, 0.75], [0.8, 0.2, 0.16], [0.9, 0.9, 0.9]]); box(g, p.x, p.y - 0.02, p.z, 0.62, 0.36, 0.38, R() * TAU, c, WHITE, true); });   // P11
    const block = P11('trdno', (p) => { if (!clear(p, 0.4)) return false; box(G(p.x, p.z), p.x, lowY(p, 0.8) - 0.05, p.z, 1.9, 0.82, 0.62, p.rot, CONC, lite(CONC, 1.06), true); return true; });   // P11

    /* ---- groups ---- */
    // spectators standing in rows behind a fence at 'ex', facing the road
    const rowsOf = (sa, sb, side, ex, rows, dens) => K.vrste(() => { let n = 0;   // (K.vrste: only small groups of them stay)
      for (let s = sa; s < sb; s += 1.05) for (let r = 0; r < rows; r++) { if (R() > dens - r * 0.12) continue;
        const p = pt(s + (R() - 0.5) * 0.4, side, ex + r * 1.05 + (R() - 0.5) * 0.3); if (hard(p.x, p.z) || taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.75) continue; if (fan(p.x, p.z, -p.ox, -p.oz, r === 0 && R() < 0.2)) n++; }
      return n; });
    // a camp on the slope: small tents, umbrellas, people sitting and standing in clusters, a cooler
    const camp = (sa, sb, side, tents, groups) => {
      for (let k = 0, t = 0; k < tents * 6 && t < tents; k++) { const p = pt(sa + R() * (sb - sa), side, 6.5 + R() * 11); if (!free(p, 1.6, 4, 1.5) || slope(p.x, p.z) > 0.8) continue; claim(p, 1.6); dome(p, pick(DOMES)); t++; }
      for (let k = 0, t = 0; k < groups * 6 && t < groups; k++) { const p = pt(sa + R() * (sb - sa), side, 3.6 + R() * 8); if (!free(p, 1.5, 2.6, 1.6) || slope(p.x, p.z) > 0.8) continue; claim(p, 1.2); t++;
        const n = 3 + Math.floor(R() * 4); for (let q = 0; q < n; q++) { const a = R() * TAU, d = 0.5 + R() * 1.1; fan(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, -p.ox, -p.oz, R() < 0.6); }
        if (R() < 0.45) umbrella(p, pick(FLAGS)); if (R() < 0.6) cooler({ x: p.x + p.tx * 0.9, z: p.z + p.tz * 0.9, y: gy(p.x + p.tx * 0.9, p.z + p.tz * 0.9) }); }
    };
    const flagsRow = (sa, sb, side, ex, step) => { for (let s = sa, k = 0; s <= sb; s += step, k++) { const p = pt(s, side, ex); if (near(p.x, p.z).dd >= 0.6 && !hard(p.x, p.z) && !taken(p.x, p.z, 0.3)) feather(p, FLAGS[(k + (side > 0 ? 0 : 3)) % FLAGS.length]); } };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (near(p.x, p.z).dd >= 0.3 && !hill(p)) trafficCone(p); } };
    // vehicles in a row parallel to the road (ang 0) or nose to the road at an angle (ang in rad)
    const vehicles = (sa, n, side, ex, ang, red) => { let m = 0;
      for (let s = sa, k = 0; k < n * 3 && m < n; k++, s += ang ? 3.6 : 6.2) { const p = pt(s, side, ex); if (!free(p, 2.3, 2.6, 0.95)) continue; claim(p, 2.3);
        const rot = ang ? Math.atan2(-p.oz * Math.cos(ang) + p.tz * Math.sin(ang), -p.ox * Math.cos(ang) + p.tx * Math.sin(ang)) : p.rot + (R() < 0.3 ? PI : 0);
        if (red === m) rescue(p, rot); else pickup(p, rot); m++; }
      return m; };
    const toilets = (sa, n, side, ex) => { const c = pick(WC); for (let k = 0; k < n; k++) { const p = pt(sa + k * 1.32, side, ex); if (free(p, 0.6, 1.5, 0.6)) { claim(p, 0.55); toilet(p, c); } } };

    /* ---- the start ---- */
    {
      const s0 = sStart;
      for (const side of [-1, 1]) { meshFence(s0 - 34, s0 + 96, side, 1.05); flagsRow(s0 + 66, s0 + 114, side, 1.7, 8); }
      rowsOf(s0 + 62, s0 + 94, 1, 2.3, 2, 0.4); rowsOf(s0 + 62, s0 + 90, -1, 2.3, 2, 0.34);   // (thin: the start already has its crowd)
      const sd = calmer(s0 - 44, s0 - 8, 6);
      for (let k = 0, s = s0 - 44; k < 4; k++) { const p = spot(s, s + 8, sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.6; } }
      steelRow(s0 - 44, 8, sd, 2.4); vehicles(s0 - 40, 3, -sd, 5, 0, 1); toilets(s0 - 56, 2, sd, 4.2);
      conesRow(s0 - 20, 5, 1, 0.35, 3.2); conesRow(s0 - 20, 5, -1, 0.35, 3.2);
      for (let k = 0; k < 4; k++) plastic(pt(s0 - 30 - k * 2.1, -sd, 0.5), k);
      const sc = spot(s0 + 26, s0 + 56, -sd, [7, 9, 11], 1.6, 3, 1.2); if (sc) scaffold(sc);
      for (let k = 0; k < 3; k++) marshal(pt(s0 - 6 + k * 5, sd, 1.9), k);
    }

    /* ---- the forest (about 600 m after the start): a fenced spectator point ---- */
    {
      const s0 = sStart + 612, sd = calmer(s0, s0 + 60, 5);
      meshFence(s0, s0 + 60, sd, 1.2); rowsOf(s0 + 2, s0 + 58, sd, 2.3, 2, 0.5); flagsRow(s0 + 4, s0 + 56, sd, 1.75, 13);
      const p = spot(s0 + 8, s0 + 50, sd, [6, 8], 2.3, 3.5, 0.9); if (p) canopy(p, TENTS[1]);
      vehicles(s0 + 20, 1, sd, 6.5, 0, -1); camp(s0, s0 + 60, sd, 2, 2);
      for (let k = 0; k < 3; k++) plastic(pt(s0 - 3 - k * 2.1, sd, 0.55), k);
      conesRow(s0 + 62, 3, sd, 0.4, 2.5); marshal(pt(s0 + 64, sd, 1.8), 0); marshal(pt(s0 + 66, sd, 2.2), 1);
    }

    /* ---- the hairpins: white bags round the outside, three at the inner apex; marshals; camps at some ---- */
    {
      const ds = T.ds, H = T.corners.filter(c => c.sev >= 3 && c.i0 * ds > sStart + 150 && c.i1 * ds < sFin - 90);
      let main = -1, best = 1e9; H.forEach((c, k) => { const d = Math.abs((c.i0 + c.i1) / 2 * ds - (sStart + 3165)); if (d < best) { best = d; main = k; } });
      H.forEach((c, k) => {
        const sa = c.i0 * ds, sb = c.i1 * ds, sm = (sa + sb) / 2, out = c.dir > 0 ? -1 : 1, big = k === main;
        for (let s = sa - 4; s <= sb + 4; s += 3.6) { const p = pt(s, out, 0.95); if (near(p.x, p.z).dd >= 0.5 && !hard(p.x, p.z)) bag(p, R() < 0.14); }
        for (let q = -1; q <= 1; q++) { const p = pt(sm + q * 1.5, -out, 0.9); if (near(p.x, p.z).dd >= 0.5 && !hard(p.x, p.z)) bag(p, false); }
        if (k % 2 === 0 || big) { marshal(pt(sb + 7, out, 2.2), 0); marshal(pt(sb + 8.5, out, 2.7), 1); conesRow(sb + 5, 3, out, 0.4, 2.2); }
        if (!(big || k % 3 === 1)) return;
        const ex = 2.3; meshFence(sa - 8, sb + 8, out, ex); rowsOf(sa - 6, sb + 6, out, ex + 1.1, big ? 3 : 2, big ? 0.55 : 0.36);
        camp(sa - 14, sb + 14, out, big ? 6 : 3, big ? 5 : 2); flagsRow(sa - 6, sb + 6, out, ex + 0.5, big ? 9 : 16);
        if (big) { const m = vehicles(sa - 46, 4, out, 4.6, 0, 3) || vehicles(sb + 14, 4, out, 4.6, 0, 3) || vehicles(sa - 46, 4, -out, 4.6, 0, 3); void m;
          toilets(sa - 54, 2, out, 2.6); const p = spot(sa - 30, sb + 30, out, [6, 8, 10], 2.3, 3.5, 0.9); if (p) canopy(p, TENTS[3]); }
      });
    }

    /* ---- above the trees (about 5.3 km): steel fences, vehicles nose to the road on a lay-by, a row of five toilets, a motorhome ---- */
    {
      const s0 = sStart + 5322, sd = calmer(s0, s0 + 70, 6);
      steelRow(s0, 12, sd, 0.6); rowsOf(s0 + 1, s0 + 29, sd, 1.7, 2, 0.46);
      vehicles(s0 + 34, 4, sd, 5.2, 0.5, -1); toilets(s0 + 52, 5, sd, 3.2);
      const p = spot(s0 + 60, s0 + 96, sd, [6.5, 8.5, 5], 3.4, 4, 1.1); if (p) motorhome(p, p.rot);
      steelRow(s0 + 8, 6, -sd, 0.6); rowsOf(s0 + 9, s0 + 22, -sd, 1.7, 1, 0.4); flagsRow(s0 + 2, s0 + 30, sd, 1.2, 14);
      marshal(pt(s0 + 32, sd, 1.6), 0); marshal(pt(s0 + 33.5, -sd, 1.6), 1); camp(s0, s0 + 40, sd, 2, 1);
    }

    /* ---- the finish: fences, feather flags, a marshal with the flag on concrete blocks, the blue padded barrier, marshals behind the line ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 44), 6);
      for (const side of [-1, 1]) { meshFence(s1 - 74, s1 - 32, side, 1.05); flagsRow(s1 - 72, s1 - 36, side, 1.7, 9); rowsOf(s1 - 72, s1 - 34, side, 2.3, 2, side > 0 ? 0.42 : 0.34); }
      const b = pt(s1 + 3, 1, 0.75), bOk = block(b); block(pt(s1 + 5, 1, 0.75)); if (bOk) crowdPut(CR, b.x, lowY(b, 0.8) + 0.77, b.z, -b.ox * 0.6 - b.tx * 0.8, -b.oz * 0.6 - b.tz * 0.8, { col: HIY, staff: true, pose: 5 }, 1);
      for (const side of [-1, 1]) for (let k = 0; k < 8; k++) { const s = s1 + 15 + k * 2.06; const p = s < sMax && pt(s, side, 0.45); if (p && !hill(p)) padded(p); }
      for (let k = 0; k < 7; k++) { const p = pt(Math.min(sMax, s1 + 16 + (k % 4) * 1.5), -sd, 1.7 + Math.floor(k / 4) * 1.2 + R() * 0.3); marshal(p, k); }
      const sc = spot(s1 - 24, s1 - 6, -sd, [5.5, 7.5, 9.5], 1.6, 3, 1.3); if (sc) scaffold(sc);
      for (let k = 0, s = s1 + 14; k < 2; k++) { const p = spot(s, Math.min(sMax, s + 14), sd, [5.5, 7.5], 2.3, 3, 0.9); if (p) { canopy(p, TENTS[k ? 0 : 2]); s = p.s + 4.6; } }
      vehicles(Math.min(sMax, s1 + 12), 2, -sd, 5.5, 0, 0); toilets(Math.min(sMax, s1 + 34), 2, sd, 4);
      conesRow(s1 + 8, 3, 1, 0.35, 2.4); conesRow(s1 + 8, 3, -1, 0.35, 2.4);
    }
  };
})();
