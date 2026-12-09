/* Hiva: the race day beside the road (World.ext.hivaDan, called by buildHiva in js/world-hiva.js before the spectators and the trees).
   Research: docs/proge/hiva-dan-dirke.md (no footage of a race on these streets exists: what is sourced is the national flag, the yellow
   background of Uzbekistan's temporary road signs, the traffic police's dark-blue uniform and that city streets are closed for a sports event;
   the rest is the ordinary kit of a closed street, kept plain). Three options (Matej chooses, docs/vprasanja.md, dd-hiva):
     A modest: every side road closed where it meets the course (a row of plastic barriers, a yellow temporary sign, a police officer, at
       some a patrol car across it), a few marshals at the start;
     B medium: A and steel crowd fences behind the barriers at the gates, a few spectators behind them, white canopies, an ambulance and
       portable toilets by the start, the national flag on masts at the line;
     C full: B and camera scaffolds, red and white tape along the squares, light service vehicles, more fences and flags.
   Until the »ok« nothing shows on main (DAN_OK false); ?dan=A|B|C in the address shows an option (tools/shot.mjs --q dan=B).
   Everything is static scenery in the builder's chunks (no new material, no new draw call where a chunk is drawn already), at or beyond the
   barrier line or across a side road: out of the cars' reach, nothing collides; the driving does not change. The people go into the
   builder's instanced crowd as staff. Own random stream: the builder's is not drawn from. No lettering, no emblems but the flag's. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, nrGround, nrNear, parkedCar, rng } = API;
  const DAN_OK = false, PRIPOROCENO = 'B';   // (the recommended option: shown once Matej says »ok«; DAN_OK true then)
  const option = () => { let q = null; try { q = new URLSearchParams(location.search).get('dan'); } catch (e) { /* (no page) */ }
    if (q === 'A' || q === 'B' || q === 'C') return q; if (q === '0') return null; return DAN_OK ? PRIPOROCENO : null; };

  World.ext.hivaDanOption = option;
  World.ext.hivaDan = function (K) {
    const opt = option(); if (!opt) return null;
    const lvl = opt === 'A' ? 1 : opt === 'B' ? 2 : 3, R = rng(18501), { scen, CR, SC, L, sAt, dS, excluded, nearLandmark } = K, PI = Math.PI;
    const gy = (x, z) => nrGround(x, z), dd = (x, z) => nrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.14, 0.12], STEEL = [0.66, 0.68, 0.7], POLE = [0.52, 0.52, 0.54], YEL = [0.96, 0.8, 0.12];
    const HIY = [0.95, 0.85, 0.1], HIO = [1, 0.52, 0.1], POL = [0.16, 0.22, 0.38], MED = [0.92, 0.92, 0.9];
    const FANS = [[0.86, 0.84, 0.8], [0.55, 0.62, 0.72], [0.72, 0.36, 0.3], [0.84, 0.72, 0.5], [0.42, 0.52, 0.46], [0.78, 0.78, 0.82], [0.6, 0.48, 0.62]];
    const CARS = [[0.92, 0.92, 0.9], [0.78, 0.8, 0.82], [0.84, 0.82, 0.74]];   // light paint only
    const UZ = { grid: [[0, 1], [0, 0.32, 0.34, 0.66, 0.68, 1], [[[0.0, 0.55, 0.69]], [[0.87, 0.16, 0.11]], [[1, 1, 1]], [[0.87, 0.16, 0.11]], [[0.33, 0.74, 0.02]]]],
      sym: [['moon', [1, 1, 1], 0.3, 0.16, 0.11, 0.04, 0.095]].concat([[3, 0.07], [4, 0.16], [5, 0.25]].flatMap(([n, y]) => Array.from({ length: n }, (_, k) => ['star', [1, 1, 1], 0.8 - (n - 1 - k) * 0.085, y, 0.03, 0.012, 5, -PI / 2]))) };   // the national flag (1:2; docs/proge/hiva-dan-dirke.md)
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const S = (s) => ((s % L) + L) % L;
    // a point ex beyond the barrier on side at s (the lap wraps): position, ground, the road's heading and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(S(s)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s: S(s), side }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const hard = (x, z, r) => excluded(x, z) || nearLandmark(x, z, r || 1.5);
    // (the side roads' own exclusion circles cover their mouths: what stands across a mouth or beside it is kept off the houses' footprints
    // and the walls only, CR.blocks: the builder's houses)
    const inBld = (x, z, m) => CR.blocks.some(b => { const dx = x - b.x, dz = z - b.z, u = dx * b.c + dz * b.s, v = -dx * b.s + dz * b.c; return Math.abs(u) < b.hw + m && Math.abs(v) < b.hd + m; });
    const soft = (x, z, r) => nearLandmark(x, z, r || 1.5) || inBld(x, z, r || 0.5);
    const onSide = (x, z, r) => SC && SC.krogi.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < (k[2] + r) ** 2);   // (a side road's asphalt)
    const free = (p, r, d0) => dd(p.x, p.z) >= d0 && !hard(p.x, p.z, r + 1) && !taken(p.x, p.z, r) && !onSide(p.x, p.z, r);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); CR.avoid(p.x, p.z, r + 0.3); K.exclPush(p.x, p.z, r + 0.5); return p; };
    const spot = (sa, sb, side, exs, r, d0) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, d0)) return claim(p, r); } return null; };
    const G = (x, z) => scen.get(x, z);
    let nP = 0, nV = 0;

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col) => { if (dd(x, z) < 0.4 || soft(x, z, 0.5)) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1); if (ok) nP++; return ok; };
    const police = (p) => man(p.x, p.z, -p.ox, -p.oz, POL);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY);
    const fan = (x, z, fx, fz) => { if (soft(x, z, 0.5)) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col: pick(FANS), staff: true, pose: R() < 0.5 ? 0 : 4 }, 1); if (ok) nP++; return ok; };
    const plastic = (x, z, rot, k) => { const g = G(x, z), y = gy(x, z) - 0.03, c = k % 2 ? WHITE : RED;   // a water-filled plastic barrier, red and white in turn
      box(g, x, y, z, 1.6, 0.5, 0.5, rot, c, null, true); box(g, x, y + 0.5, z, 1.6, 0.3, 0.32, rot, c, lite(c, 1.05), true); };
    const sign = (x, z, rot) => { const g = G(x, z), y = gy(x, z);   // a temporary sign on a folding stand: yellow ground, a red rim, no lettering
      box(g, x, y - 0.02, z, 0.05, 1.5, 0.05, rot, POLE, null, true); box(g, x, y, z, 0.7, 0.05, 0.08, rot + PI / 2, POLE, null, true);
      cyl(g, x, y + 1.2, z, 0.36, 0.04, 12, RED, RED); cyl(g, x, y + 1.205, z, 0.3, 0.045, 12, YEL, YEL); };
    const trafficCone = (x, z) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, 0, HIO, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, HIO, HIO, 0); cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const steelFence = (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) box(g, p.x + c * d, y, p.z + s * d, 0.07, 1.1, 0.55, p.rot, STEEL, null, true);   // (the frame's ends with their feet in one)
      for (const d of [-0.6, 0, 0.6]) box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);   // (seven boxes a fence: the vertex budget)
      CR.avoid(p.x, p.z, 1.3);
    };
    const fenceRow = (sa, sb, side, ex) => { let n = 0; for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (dd(p.x, p.z) < 0.3 || hard(p.x, p.z, 1.3) || onSide(p.x, p.z, 1.3) || taken(p.x, p.z, 1.2)) continue; steelFence(p); n++; } return n; };
    const tape = (sa, sb, side, ex) => {   // red and white tape on thin posts at waist height
      let a = null;
      for (let s = sa, k = 0; s <= sb; s += 3, k++) { const p = pt(s, side, ex); if (dd(p.x, p.z) < 0.3 || hard(p.x, p.z, 0.5) || onSide(p.x, p.z, 0.4)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 1.05, 0.05, p.rot, POLE, null, true); CR.avoid(p.x, p.z, 0.4);
        if (a) { const mx = (a.x + p.x) / 2, mz = (a.z + p.z) / 2, len = Math.hypot(p.x - a.x, p.z - a.z), r = Math.atan2(p.z - a.z, p.x - a.x);
          box(g, mx, (a.y + p.y) / 2 + 0.88, mz, len, 0.07, 0.01, r, k % 2 ? RED : WHITE, null, true); }
        a = p; }
    };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15, 0.06, p.rot, POLE, null, true);
      box(g, p.x, y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.08), p.rot + PI / 4);
    };
    const toilet = (p) => { const g = G(p.x, p.z), y = p.y - 0.03, r = Math.atan2(-p.oz, -p.ox), col = [0.3, 0.52, 0.66];
      box(g, p.x, y, p.z, 1.15, 2.2, 1.15, r, col, null, true); box(g, p.x, y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); };
    const lightBar = (g, x, y, z, rot, c2) => box(g, x, y, z, 0.22, 0.12, 1.1, rot, [0.9, 0.9, 0.92], c2, true);
    const patrol = (x, z, rot) => { const g = G(x, z), y = gy(x, z) + 0.02; parkedCar(g, x, y, z, rot, [0.9, 0.91, 0.92], 0);   // white with a blue band and a light bar (the service's colour is blue)
      box(g, x, y + 0.5, z, 4.42, 0.16, 1.83, rot, [0.14, 0.36, 0.74], null, true); lightBar(g, x, y + 1.42, z, rot, [0.3, 0.45, 0.9]); nV++; };
    const ambulance = (p, rot) => { const g = G(p.x, p.z), y = p.y + 0.02; parkedCar(g, p.x, y, p.z, rot, MED, 4);   // a small white van, a red band, a light bar
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.93, rot, RED, null, true); lightBar(g, p.x, y + 1.84, p.z, rot, [0.3, 0.45, 0.9]); nV++; };
    const service = (p, rot) => { parkedCar(G(p.x, p.z), p.x, p.y + 0.02, p.z, rot, pick(CARS), R() < 0.6 ? 5 : 3); nV++; };
    const scaffold = (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.05, H = 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, POLE, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.4, 0.41, 0.44], null, true);
      if (crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1)) nP++;
    };
    const flag = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y, p.z, 0.06, 7, 5, [0.86, 0.86, 0.88]); CR.avoid(p.x, p.z, 0.45); API.flags.add(p.x, p.y + 6.6, p.z, p.rot, UZ, 1.8, 0.9); };
    const rows = (sa, sb, side, ex, nr, dens) => { for (let s = sa; s < sb; s += 1.1) for (let r = 0; r < nr; r++) { if (R() > dens - r * 0.12) continue;
      const p = pt(s + (R() - 0.5) * 0.4, side, ex + r * 1.05 + (R() - 0.5) * 0.3); if (!onSide(p.x, p.z, 0.4) && !taken(p.x, p.z, 0.3)) fan(p.x, p.z, -p.ox, -p.oz); } };

    /* ---- every side road closed where it meets the course: a row of plastic barriers across it ~5 m out, a yellow temporary sign before
       them, a police officer beside; at every third a patrol car across the road behind (SC.ustja: [s from, s to, side]) ---- */
    let nClosed = 0;
    if (SC) SC.ustja.forEach(([a, b, side], k) => {
      const sm = S((a + b) / 2), w = Math.max(3, b - a), m = pt(sm, side, 5.2); if (soft(m.x, m.z, 1)) return;
      const n = Math.ceil((w + 1.2) / 1.65);
      for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * 1.65, x = m.x + m.tx * u, z = m.z + m.tz * u; if (!soft(x, z, 0.4)) plastic(x, z, m.rot, q + k); }
      const sx = m.x - m.ox * 1.4, sz = m.z - m.oz * 1.4; sign(sx, sz, m.rot); mine.push([m.x, m.z, w / 2 + 1]);
      for (const sd of [1, -1]) { const u = sd * (w / 2 + 1.4), x = m.x + m.tx * u - m.ox * 0.6, z = m.z + m.tz * u - m.oz * 0.6; if (sd > 0 || lvl > 1) trafficCone(x, z); }
      for (const u of [w / 2 + 2.2, -(w / 2 + 2.2), w / 2 + 3.2]) { const p = { x: m.x + m.tx * u, z: m.z + m.tz * u, ox: m.ox, oz: m.oz }; if (police(p)) break; }
      if (k % 3 === 0) { const cx = m.x + m.ox * 4.2, cz = m.z + m.oz * 4.2; if (!soft(cx, cz, 2.5)) patrol(cx, cz, m.rot); }
      nClosed++;
    });

    /* ---- the start (the white walls and the catch fence by the line): marshals; from B a canopy, an ambulance, toilets and the flag ---- */
    const sS = K.sStart, side0 = (() => { let a = 0, b = 0; for (let d = -60; d <= 40; d += 10) { if (free(pt(sS + d, 1, 6), 2, 4)) a++; if (free(pt(sS + d, -1, 6), 2, 4)) b++; } return a >= b ? 1 : -1; })();
    for (let k = 0; k < (lvl > 1 ? 4 : 2); k++) marshal(pt(sS - 20 + k * 14, k % 2 ? side0 : -side0, 0.9), k);
    if (lvl > 1) {
      for (let k = 0; k < (lvl > 2 ? 3 : 2); k++) { const p = spot(sS - 70 + k * 12, sS - 30 + k * 12, side0, [5, 7, 9], 2.2, 3); if (p) canopy(p, k === 1 ? [0.2, 0.42, 0.72] : WHITE); }
      const am = spot(sS - 95, sS - 40, side0, [5.5, 8, 10.5], 2.6, 3); if (am) ambulance(am, am.rot);
      for (let k = 0, s = sS - 110; k < 2; k++, s += 1.4) { const p = spot(s, s + 20, side0, [3.2, 4.5], 0.7, 2.2); if (p) toilet(p); }
      for (const sd of [-1, 1]) for (const d of [-14, -8]) { const p = pt(sS + d, sd, 2.6); if (!hard(p.x, p.z, 0.5) && !onSide(p.x, p.z, 0.5)) flag(p); }
    }

    /* ---- the gates (the squares before them): crowd fences ~1.2 m behind the barrier, a few spectators behind; C adds tape, a scaffold ---- */
    if (lvl > 1) {
      const at = {}; for (const q of K.names || []) at[q.n] = q.d !== undefined ? q.d : null;
      const G3 = [['Zahodna vrata', 40, 1], ['Vzhodna vrata', 30, 2], ['Južna vrata', 30, 2]].concat(lvl > 2 ? [['Severna vrata', 26, 3], ['Zunanje mesto', 26, 3]] : []);
      for (const [nm, half, w] of G3) { const s0 = at[nm]; if (s0 == null) continue;
        for (const side of [-1, 1]) { const n = fenceRow(s0 - half, s0 + half, side, 1.2); if (n > 3 && (w === 1 || lvl > 2)) rows(s0 - half * 0.5, s0 + half * 0.5, side, 2.1, 1, 0.22); }
        if (lvl > 2) { tape(s0 - half - 40, s0 - half, 1, 0.8); tape(s0 + half, s0 + half + 40, -1, 0.8);
          const sc = spot(s0 - 20, s0 + 20, 1, [6, 8, 10], 1.6, 4) || spot(s0 - 20, s0 + 20, -1, [6, 8, 10], 1.6, 4); if (sc && w === 1) scaffold(sc);
          for (let k = 0; k < 2; k++) marshal(pt(s0 - half + 4 + k * (half * 2 - 8), k ? 1 : -1, 0.8), k); }
      }
    }
    if (lvl > 2) {   // the start, full: a scaffold over the line, light service vehicles, the flag along the south wall's end
      const sc = spot(sS + 20, sS + 60, side0, [6, 8, 10], 1.6, 4); if (sc) scaffold(sc);
      for (let k = 0, s = sS - 140; k < 3; k++) { const p = spot(s, s + 30, side0, [6, 8.5], 2.6, 3); if (p) { service(p, p.rot + (k % 2 ? PI : 0)); s = p.s + 6; } }
      for (let d = -96; d <= -30; d += 22) { const p = pt(sS + d, -side0, 2.6); if (!hard(p.x, p.z, 0.5) && !onSide(p.x, p.z, 0.5)) flag(p); }
    }
    return { option: opt, closed: nClosed, people: nP, vehicles: nV };
  };
})();
