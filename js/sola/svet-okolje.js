/* Šola vožnje · svet-okolje: the land round the three zones (T5): fields, meadows, groves, the forest at the edge, hedges, orchards,
   hay bales, hayracks, a pond, sheds, fences, the trees round the parking lot, the town's street trees and back gardens, the hills on
   the horizon. Nothing on the paved ground, nothing in the circuit's run-off, nothing on the other parts' surfaces or bodies.
   - plan(T): pure data from the path and the other parts (no THREE; the test reads it): { items, flats, bodies, n };
   - made(): the solid things (trunks, sheds, hayracks, bales, rocks) → del.bodies (the town's street trees: 1.5 m from the asphalt,
     as T4 planned them; everything else ≥ 2.5 m);
   - world(): merged meshes in 100 m cells, each with a near and a far (simpler) mesh and a flat one (fields, beds, shadows), culled by
     the frustum and the distance each frame; the hills: one ring round the camera (unfogged, its colours already hazed).
   The look: low-poly, like the confirmed mock-up (maketa-sola/okolje.js, maketa-sola/slike/). Summer in Slovenia: beech, oak, lime,
   spruce, birch, poplar; wheat, maize, ploughed and mown strips; round bales; a kozolec (hayrack) without any text. */
(function (g) {
  'use strict';
  if (!g.Sola || !g.Sola.add) return;

  const ME = 'svet-okolje', CELL = 100, NEAR = 165, FAR = 400, FLAT = 330, SEED = 20261220;
  const TH = 0.32, OX = -10, OZ = 110;                    // the field grid: turned 0.32 rad round the middle of the path
  const RX = [-560, 560], RZ = [-470, 690];               // the land with things on it (the grass plane: 400 m round the path)
  const PI = Math.PI;

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // a hash of round and turned-box bodies: hit(x, z, r) → something solid within r
  function Occ(cs) { this.cs = cs; this.m = new Map(); }
  Occ.prototype.key = function (i, j) { return i * 73856 + j; };
  Occ.prototype.add = function (b) {
    const R = b.r != null ? b.r : Math.hypot(b.hx, b.hz), cs = this.cs;
    for (let i = Math.floor((b.x - R) / cs); i <= Math.floor((b.x + R) / cs); i++)
      for (let j = Math.floor((b.z - R) / cs); j <= Math.floor((b.z + R) / cs); j++) {
        const k = this.key(i, j); let L = this.m.get(k); if (!L) this.m.set(k, L = []); L.push(b);
      }
  };
  Occ.prototype.hit = function (x, z, r) {
    const cs = this.cs;
    for (let i = Math.floor((x - r) / cs); i <= Math.floor((x + r) / cs); i++)
      for (let j = Math.floor((z - r) / cs); j <= Math.floor((z + r) / cs); j++) {
        const L = this.m.get(this.key(i, j)); if (!L) continue;
        for (const b of L) {
          if (b.r != null) { if (Math.hypot(x - b.x, z - b.z) < r + b.r) return true; continue; }
          const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), dx = x - b.x, dz = z - b.z;
          const u = Math.abs(dx * c + dz * s) - b.hx, v = Math.abs(-dx * s + dz * c) - b.hz;
          if (Math.hypot(Math.max(u, 0), Math.max(v, 0)) < r) return true;
        }
      }
    return false;
  };

  // the path: the distance to the paved edge (m; 99 when farther than ~30 m) and to the middle line (coarse)
  function pathOf(T) {
    const S = g.Sola, N = T.N, cs = 16, m = new Map(), hw = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      hw[i] = S.zone(i / Math.max(1, N - 1) * T.len, T).hw;
      const k = Math.floor(T.px[i] / cs) * 73856 + Math.floor(T.pz[i] / cs); let L = m.get(k); if (!L) m.set(k, L = []); L.push(i);
    }
    const n = Math.max(2, Math.round(N * S.DEF.zones[0].to)); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const plate = [x0 - 6, x1 + 6, z0 - 6, z1 + 6];
    function edge(x, z) {
      let d = 99; const ci = Math.floor(x / cs), cj = Math.floor(z / cs);
      for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
        const L = m.get(i * 73856 + j); if (!L) continue;
        for (const k of L) { const e = Math.hypot(x - T.px[k], z - T.pz[k]) - hw[k]; if (e < d) d = e; }
      }
      const px = Math.max(plate[0] - x, 0, x - plate[1]), pz = Math.max(plate[2] - z, 0, z - plate[3]);
      return Math.min(d, Math.hypot(px, pz) || (px || pz ? 99 : -1));
    }
    function far(x, z) { let d = 1e9; for (let i = 0; i < N; i += 6) { const e = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (e < d) d = e; } return Math.sqrt(d); }
    return { edge, far, plate };
  }

  // the kinds: r = the solid trunk/foot (m, null: not solid), c = the crown (keeps the things apart), e = the least distance to the
  // paved edge, eg = … on the circuit's own grass (surf 2, beyond its run-off)
  const K = {
    oak: { r: 0.42, c: 3.4, e: 7, eg: 20 }, lime: { r: 0.36, c: 2.9, e: 6, eg: 19 }, beech: { r: 0.36, c: 3.0, e: 6, eg: 19 },
    birch: { r: 0.22, c: 1.8, e: 5, eg: 17 }, spruce: { r: 0.34, c: 2.2, e: 6, eg: 19 }, poplar: { r: 0.3, c: 1.6, e: 6, eg: 19 },
    fruit: { r: 0.2, c: 2.1, e: 5, eg: 19 }, street: { r: 0.28, c: 1.6, e: 1.2, eg: 99 },
    bush: { r: null, c: 1.3, e: 3.5, eg: 11 }, shrub: { r: null, c: 0.8, e: 3.5, eg: 10 },
    rock: { r: 0.7, c: 1.0, e: 5, eg: 14 }, bale: { r: 0.8, c: 0.9, e: 8, eg: 99 }, reed: { r: null, c: 0.5, e: 8, eg: 99 },
    kozolec: { r: null, c: 6.5, e: 12, eg: 99 }, shed: { r: null, c: 4.5, e: 10, eg: 99 }, tank: { r: 2.0, c: 2.4, e: 10, eg: 99 },
    bench: { r: null, c: 1.1, e: 6, eg: 99 }, post: { r: null, c: 0.2, e: 4, eg: 99 }, bed: { r: null, c: 1.6, e: 4, eg: 99 },
  };
  const TREES = ['oak', 'lime', 'beech', 'birch', 'spruce', 'poplar', 'fruit', 'street'];

  let memo = null;
  function plan(T) {
    if (memo && memo.T === T) return memo.P;
    const S = g.Sola, R = rng(SEED), rr = (a, b) => a + (b - a) * R(), pick = A => A[Math.floor(R() * A.length)];
    const others = S.parts.filter(p => p.id !== ME);
    const steza = others.find(p => p.id === 'svet-steza'), mesto = others.find(p => p.id === 'mesto');
    const park = others.find(p => p.id === 'svet-parkirisce');
    // the circuit's surface needs its chain (svet-steza builds it in world() and made(); before both: build it)
    if (steza && typeof steza.surf === 'function' && typeof steza.made === 'function') {
      const i = Math.round(T.N * 0.4); if (steza.surf(T.px[i], T.pz[i]) < 0) { try { steza.made({ track: T }, S.ctx); } catch (e) { /* (no circuit) */ } }
    }
    const surfs = others.filter(p => p !== steza && typeof p.surf === 'function');
    const occ = new Occ(8), mine = new Occ(6);
    for (const p of others) {
      let B = p.bodies && p.bodies.length ? p.bodies : null;
      if (!B && typeof p.layout === 'function' && typeof p.bodiesOf === 'function') { try { B = p.bodiesOf(p.layout(T)); } catch (e) { B = null; } }
      if (!B && p.id === 'svet-steza' && g.SolaSteza) { try { B = g.SolaSteza.bodiesFor(g.SolaSteza.chain(T)); } catch (e) { B = null; } }
      if (B) for (const b of B) occ.add(b);
    }
    const P = pathOf(T), LOT = park && park.LOT;
    const onOther = (x, z) => {
      if (LOT && x > LOT.x0 - 3 && x < LOT.x1 + 3 && z > LOT.z0 - 3 && z < LOT.z1 + 3) return true;
      for (const p of surfs) { let v = -1; try { v = p.surf(x, z); } catch (e) { v = -1; } if (v >= 0) return true; }
      return false;
    };
    // free(x, z, kind, scale): the kind fits here (its crown off the paved ground and the other parts, its foot off all bodies)
    function free(x, z, k, s) {
      const D = K[k], c = D.c * (s || 1), ed = P.edge(x, z);
      if (ed < D.e + (TREES.includes(k) ? c * 0.6 : 0)) return false;
      if (steza) { const v = steza.surf(x, z); if (v !== -1 && !(v === 2 && ed >= D.eg)) return false; }
      if (onOther(x, z)) return false;
      const q = c * 0.8;
      if (onOther(x + q, z) || onOther(x - q, z) || onOther(x, z + q) || onOther(x, z - q)) return false;
      if (occ.hit(x, z, (D.r || 0.3) + 1.2 + c * 0.4)) return false;
      if (mine.hit(x, z, c * 0.7)) return false;
      return true;
    }
    const items = [], flats = [];
    function put(k, x, z, o) {
      const it = Object.assign({ k, x: +x.toFixed(2), z: +z.toFixed(2), a: +(R() * 2 * PI).toFixed(3), s: +rr(0.85, 1.2).toFixed(3), v: +R().toFixed(3) }, o || {});
      items.push(it); mine.add({ x: it.x, z: it.z, r: K[k].c * (it.s || 1) * 0.7 }); return it;
    }
    const tryPut = (k, x, z, o) => { const s = (o && o.s) || rr(0.85, 1.2); return free(x, z, k, s) ? put(k, x, z, Object.assign({ s: +s.toFixed(3) }, o)) : null; };

    // 1. the town's street trees (T4: t = ±10.3 m, s = 11 + 14i; not at the junctions, the bus stop, the parked cars, the furniture)
    if (mesto && mesto._net && mesto._layout) {
      const N = mesto._net, L = mesto._layout, C = N.consts || {}, J0 = (C.PW || 15.2) - (C.HJ || 13.3) + 14.05;
      const stuff = new Occ(6);
      for (const a of [].concat(L.lamps || [], L.furn || [], L.signs || [], L.signals || [])) if (a && a.x != null) stuff.add({ x: a.x, z: a.z, r: a.type === 'hydrant' ? 0.4 : 0.5 });
      for (const c of L.cars || []) if (c && c.x != null) stuff.add({ x: c.x, z: c.z, r: 2.6 });
      for (const Rw of N.ALL || []) {
        const st = Rw.st; if (!st || typeof st.at !== 'function') continue;
        const s1 = Rw.arm ? st.len - 3 : st.len - J0;
        for (const k of [1, -1]) for (let s = 11; s <= s1; s += 14) {
          if (s < J0 && !Rw.arm) continue;
          if (st.name === 'b' && k > 0 && s > 26 && s < 64) continue;
          const p = st.at(s, k * 10.3); if (!p) continue;
          if (stuff.hit(p.x, p.z, 1.2) || occ.hit(p.x, p.z, 1.5) || P.edge(p.x, p.z) < 1.2) continue;
          let v = 1; try { v = mesto.surf(p.x, p.z); } catch (e) { v = 1; }
          if (v === 0) continue;
          put('street', p.x, p.z, { s: +rr(0.92, 1.08).toFixed(3) });
        }
      }
    }
    // 2. round the parking lot: a row of limes 7 m outside it (not at the gate, not on the path)
    if (LOT) {
      const ring = [[LOT.x0 - 7, LOT.z0 - 7], [LOT.x1 + 7, LOT.z0 - 7], [LOT.x1 + 7, LOT.z1 + 7], [LOT.x0 - 7, LOT.z1 + 7]];
      for (let i = 0; i < 4; i++) {
        const A = ring[i], B = ring[(i + 1) % 4], n = Math.floor(Math.hypot(B[0] - A[0], B[1] - A[1]) / 11);
        for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; tryPut(R() < 0.8 ? 'lime' : 'birch', A[0] + (B[0] - A[0]) * t + rr(-1, 1), A[1] + (B[1] - A[1]) * t + rr(-1, 1)); }
      }
    }
    // 3. the parcels: strips across the turned grid, cut into fields; a field wholly free gets a crop, the rest is meadow
    const ct = Math.cos(TH), sn = Math.sin(TH);
    const toW = (u, v) => [OX + u * ct - v * sn, OZ + u * sn + v * ct];
    const parcels = [];
    for (let u = -640; u < 640;) {
      const w = rr(42, 76);
      for (let v = -640; v < 640;) { const l = rr(80, 150); parcels.push({ u0: u, u1: u + w, v0: v, v1: v + l }); v += l; }
      u += w;
    }
    const inLand = (x, z) => x > RX[0] && x < RX[1] && z > RZ[0] && z < RZ[1];
    const meadow = [];   // free sample points outside the fields (for the scattered trees and bushes)
    for (const q of parcels) {
      const c = toW((q.u0 + q.u1) / 2, (q.v0 + q.v1) / 2); if (!inLand(c[0], c[1])) continue;
      const d = P.far(c[0], c[1]); q.d = d; q.x = c[0]; q.z = c[1];
      let all = true; const pts = [];
      for (let u = q.u0 + 4; u <= q.u1 - 3; u += 9) for (let v = q.v0 + 4; v <= q.v1 - 3; v += 9) {
        const p = toW(u + rr(-2, 2), v + rr(-2, 2)); if (!inLand(p[0], p[1])) { all = false; continue; }
        const ed = P.edge(p[0], p[1]);
        let ok = ed > 9 && !onOther(p[0], p[1]) && !occ.hit(p[0], p[1], 5), sf = -1;
        if (ok && steza) { sf = steza.surf(p[0], p[1]); ok = sf === -1 || sf === 2; }   // the circuit's own grass, too (the kinds keep their distance)
        if (ok) pts.push(p);
        if (!ok || sf !== -1 || ed <= 14) all = false;
      }
      q.full = all && pts.length > 8 && d > 40;
      if (!q.full) for (const p of pts) meadow.push(p);
    }
    const crop = d => {
      const r = R();
      if (d > 330) return r < 0.72 ? 'forest' : r < 0.82 ? 'meadow' : r < 0.92 ? 'wheat' : 'green';
      if (d > 230) return r < 0.4 ? 'forest' : r < 0.55 ? 'wheat' : r < 0.68 ? 'green' : r < 0.78 ? 'maize' : r < 0.88 ? 'meadow' : 'plough';
      return r < 0.22 ? 'wheat' : r < 0.36 ? 'plough' : r < 0.52 ? 'green' : r < 0.66 ? 'maize' : r < 0.8 ? 'meadow' : r < 0.9 ? 'orchard' : 'forest';
    };
    let koz = 0, sheds = 0, fences = 0;
    for (const q of parcels) {
      if (!q.full) continue;
      const t = q.t = crop(q.d), w = q.u1 - q.u0, l = q.v1 - q.v0, ins = 3;
      const F = { k: t, x: +q.x.toFixed(2), z: +q.z.toFixed(2), a: TH, hu: +(w / 2 - ins).toFixed(2), hv: +(l / 2 - ins).toFixed(2), v: +R().toFixed(3) };
      if (t !== 'forest' && t !== 'meadow') flats.push(F);
      if (t === 'forest') {
        for (let u = q.u0 + 3; u < q.u1 - 2; u += rr(6, 8)) for (let v = q.v0 + 3; v < q.v1 - 2; v += rr(6, 8)) {
          const p = toW(u + rr(-2, 2), v + rr(-2, 2)), r = R(), edgeRow = u < q.u0 + 8 || u > q.u1 - 9 || v < q.v0 + 8 || v > q.v1 - 9;
          const k = r < 0.5 ? 'spruce' : r < 0.82 ? 'beech' : r < 0.92 ? 'oak' : 'birch';
          if (tryPut(k, p[0], p[1], { s: +rr(0.95, 1.4).toFixed(3), wood: 1 }) && edgeRow && R() < 0.5) {
            const b = toW(u + rr(-3, 3), v + rr(-3, 3)); tryPut('bush', b[0], b[1]);
          }
        }
      } else if (t === 'orchard') {
        for (let u = q.u0 + 5; u < q.u1 - 4; u += 6.5) for (let v = q.v0 + 5; v < q.v1 - 4; v += 7) {
          const p = toW(u + rr(-0.4, 0.4), v + rr(-0.4, 0.4)); if (R() < 0.93) tryPut('fruit', p[0], p[1]);
        }
      } else if (t === 'meadow') {
        const n = 4 + Math.floor(R() * 9);
        for (let i = 0; i < n; i++) { const p = toW(rr(q.u0 + 6, q.u1 - 6), rr(q.v0 + 6, q.v1 - 6)); tryPut('bale', p[0], p[1], { s: 1 }); }
        if (fences < 3 && q.d < 260) {   // a pasture: posts and rails round it
          fences++; F.fence = 1; flats.push(Object.assign({}, F, { k: 'mown' }));
          const C = [[q.u0 + 2, q.v0 + 2], [q.u1 - 2, q.v0 + 2], [q.u1 - 2, q.v1 - 2], [q.u0 + 2, q.v1 - 2]];
          for (let i = 0; i < 4; i++) {
            const A = C[i], B = C[(i + 1) % 4], len = Math.hypot(B[0] - A[0], B[1] - A[1]), n2 = Math.floor(len / 3);
            for (let j = 0; j <= n2; j++) {
              if (i === 0 && Math.abs(j - n2 / 2) < 1.5) continue;   // the gate gap
              const p = toW(A[0] + (B[0] - A[0]) * j / n2, A[1] + (B[1] - A[1]) * j / n2);
              if (free(p[0], p[1], 'post')) items.push({ k: 'post', x: +p[0].toFixed(2), z: +p[1].toFixed(2), a: +(TH + (i % 2 ? 0 : PI / 2)).toFixed(3), s: 1, v: 0, rail: j < n2 && !(i === 0 && Math.abs(j + 1 - n2 / 2) < 1.5) ? +(len / n2).toFixed(2) : 0, ra: +(TH + [0, PI / 2, PI, -PI / 2][i]).toFixed(3) });
            }
          }
        }
      }
      // the edges: hedgerows and tree lines (with gaps), a hayrack, a shed
      const sides = [[q.u0, q.v0, q.u0, q.v1], [q.u0, q.v0, q.u1, q.v0]];
      for (const E of sides) {
        if (t === 'forest') continue;
        const r = R(), len = Math.hypot(E[2] - E[0], E[3] - E[1]);
        if (r < 0.3) {
          const gap = rr(0.2, 0.8);
          for (let s = 1; s < len - 1; s += rr(1.6, 2.4)) {
            if (Math.abs(s / len - gap) < 0.06) continue;
            const f = s / len, p = toW(E[0] + (E[2] - E[0]) * f + rr(-0.5, 0.5), E[1] + (E[3] - E[1]) * f + rr(-0.5, 0.5));
            tryPut(R() < 0.85 ? 'bush' : 'shrub', p[0], p[1], { s: +rr(0.9, 1.4).toFixed(3) });
            if (R() < 0.08) tryPut(pick(['oak', 'lime', 'fruit']), p[0] + rr(-1, 1), p[1] + rr(-1, 1));
          }
        } else if (r < 0.45) {
          const k = pick(['poplar', 'poplar', 'lime', 'oak', 'birch']), step = k === 'poplar' ? 7 : 10;
          for (let s = 4; s < len - 3; s += step) { const f = s / len, p = toW(E[0] + (E[2] - E[0]) * f, E[1] + (E[3] - E[1]) * f); tryPut(k, p[0], p[1], { s: +rr(0.9, 1.15).toFixed(3) }); }
        }
      }
      if (koz < 3 && q.d < 220 && (t === 'green' || t === 'meadow' || t === 'wheat')) {
        const p = toW(q.u0 + 9, (q.v0 + q.v1) / 2);
        if (tryPut('kozolec', p[0], p[1], { a: +(TH + PI / 2).toFixed(3), s: 1 })) koz++;
      }
      if (sheds < 3 && q.d < 250 && (t === 'orchard' || t === 'plough' || t === 'maize')) {
        const p = toW(q.u1 - 7, q.v0 + 8);
        if (tryPut('shed', p[0], p[1], { a: TH, s: 1 })) {
          sheds++; const p2 = toW(q.u1 - 7, q.v0 + 15.5); if (sheds === 2) tryPut('tank', p2[0], p2[1], { s: 1 });
        }
      }
    }
    // 4. the meadows: groves, single trees, bushes (thicker near the zones, fewer far away), a pond, rocks; in town: back gardens
    const town = (x, z) => z > 150 && z < 420 && x > -200 && x < 295;
    const groves = [[-270, -84], [-205, -126], [-64, -168], [122, -100], [-250, 14], [-196, -70], [-272, 150], [-60, 120], [200, 60], [180, -150]];
    for (const G of groves) {
      const n = 8 + Math.floor(R() * 8), k0 = pick(['oak', 'beech', 'lime']);
      for (let i = 0; i < n * 3 && n > 0; i++) {
        const a = R() * 2 * PI, r = Math.sqrt(R()) * 18, x = G[0] + Math.cos(a) * r, z = G[1] + Math.sin(a) * r;
        const k = R() < 0.2 ? 'spruce' : R() < 0.15 ? 'birch' : k0;
        if (tryPut(k, x, z, { s: +rr(0.9, 1.35).toFixed(3) }) && R() < 0.6) tryPut('bush', x + rr(-4, 4), z + rr(-4, 4));
      }
    }
    let pond = null;
    for (let i = 0; i < meadow.length && !pond; i++) {
      const p = meadow[Math.floor(R() * meadow.length)], d = P.far(p[0], p[1]);
      if (d < 70 || d > 170 || town(p[0], p[1])) continue;
      let ok = true; for (let a = 0; a < 8 && ok; a++) for (const r of [0, 6, 12, 16]) { if (!free(p[0] + Math.cos(a * PI / 4) * r, p[1] + Math.sin(a * PI / 4) * r, 'reed')) { ok = false; break; } }
      if (ok) pond = p;
    }
    if (pond) {
      flats.push({ k: 'pond', x: +pond[0].toFixed(2), z: +pond[1].toFixed(2), a: 0, r: 11, v: R() });
      mine.add({ x: pond[0], z: pond[1], r: 12.5 });
      for (let i = 0; i < 26; i++) { const a = R() * 2 * PI, r = rr(10.2, 12.3); const it = put('reed', pond[0] + Math.cos(a) * r, pond[1] + Math.sin(a) * r); it.s = +rr(0.8, 1.3).toFixed(3); }
      const a = R() * 2 * PI; tryPut('bench', pond[0] + Math.cos(a) * 15, pond[1] + Math.sin(a) * 15, { a: +(a + PI / 2).toFixed(3), s: 1 });
      for (let i = 0; i < 5; i++) { const b = R() * 2 * PI, r = rr(15, 20); tryPut(R() < 0.6 ? 'birch' : 'bush', pond[0] + Math.cos(b) * r, pond[1] + Math.sin(b) * r); }
    }
    for (const p of meadow) {
      const x = p[0] + rr(-4, 4), z = p[1] + rr(-4, 4), d = P.far(x, z), T2 = town(x, z);
      if (T2) {
        const r = R();
        if (r < 0.16) tryPut('fruit', x, z, { s: +rr(0.75, 1.0).toFixed(3) });
        else if (r < 0.34) tryPut(R() < 0.5 ? 'bush' : 'shrub', x, z);
        else if (r < 0.42) { const it = tryPut('bed', x, z, { a: +(TH + (R() < 0.5 ? 0 : PI / 2)).toFixed(3), s: +rr(0.8, 1.3).toFixed(3) }); if (it) flats.push({ k: 'bed', x: it.x, z: it.z, a: it.a, hu: 1.5 * it.s, hv: 3.2 * it.s, v: it.v }); }
        else if (r < 0.45) tryPut('spruce', x, z, { s: +rr(0.7, 0.9).toFixed(3) });
        continue;
      }
      const near = d < 60 ? 1.9 : d < 110 ? 1.3 : d < 220 ? 0.6 : 0.3, r = R();
      if (r < 0.06 * near) tryPut(pick(['oak', 'lime', 'beech', 'oak', 'birch', 'fruit']), x, z);
      else if (r < 0.18 * near) tryPut(R() < 0.7 ? 'bush' : 'shrub', x, z, { s: +rr(0.8, 1.5).toFixed(3) });
      else if (r < 0.195 * near) tryPut('rock', x, z, { s: +rr(0.5, 1.2).toFixed(3) });
    }

    const bodies = [];
    for (const it of items) {
      const D = K[it.k]; if (D.r) bodies.push({ x: it.x, z: it.z, r: +(D.r * Math.min(1.3, it.s || 1)).toFixed(2) });
      else if (it.k === 'kozolec') bodies.push({ x: it.x, z: it.z, hx: 5.4, hz: 0.9, a: it.a });
      else if (it.k === 'shed') bodies.push({ x: it.x, z: it.z, hx: 2.6, hz: 2.0, a: it.a });
    }
    const n = {}; for (const it of items) n[it.k] = (n[it.k] || 0) + 1; for (const f of flats) n['~' + f.k] = (n['~' + f.k] || 0) + 1;
    const out = { items, flats, bodies, n, pond };
    memo = { T, P: out };
    return out;
  }

  // ---- the look (THREE) ----
  const COL = {
    oak: [0x4b7431, 0x557d35, 0x5f8a3b, 0x456b2e], lime: [0x5c8a38, 0x669441, 0x527f33], beech: [0x4f7a2f, 0x5a8634, 0x46702c],
    birch: [0x7aa046, 0x86aa4e, 0x6f9840], spruce: [0x2e5230, 0x355b35, 0x2a4b2c], poplar: [0x527d34, 0x5c873a],
    fruit: [0x6b9a42, 0x77a34a, 0x628f3c], street: [0x5a8a3a, 0x64923f], bush: [0x4a7330, 0x557e36, 0x5f8a3c, 0x3f672b], shrub: [0x6a8f3e, 0x5d8436],
    trunk: 0x5a4632, birchT: 0xd8d4c8, rock: [0x8d8a82, 0x9a968c, 0x7e7b74], bale: 0xc9b46a, wrap: 0xe8ebe6, reed: [0x7d8f45, 0x8c9a50, 0xa59c5a],
    wood: 0x8a6a48, woodD: 0x6b5038, roof: 0x8e4a35, roofG: 0x6d6a66, tank: 0xb9bcbd, grate: 0x6f6a62, bench: 0x8b6a45, iron: 0x55575a,
    wheat: [0xd2b660, 0xc9ab55], plough: [0x7a5f43, 0x6c533a], green: [0x7fa64a, 0x6f9a40], maize: [0x6b5a40, 0x5f9a3a],
    mown: [0x86ad55, 0x7aa24c], bed: [0x6e5238, 0x5e8a3a], water: 0x5d7f86, mud: 0x6f6a4a, shadow: 0x3f5a2c,
  };
  function rgb(h, k) { k = k || 1; return [((h >> 16) & 255) / 255 * k, ((h >> 8) & 255) / 255 * k, (h & 255) / 255 * k]; }

  function tpl(geo) {   // a template: non-indexed positions and flat normals
    const G = geo.index ? geo.toNonIndexed() : geo; G.computeVertexNormals();
    return { p: G.attributes.position.array, n: G.attributes.normal.array };
  }
  function Bag() { this.p = []; this.n = []; this.c = []; }
  Bag.prototype.add = function (T, x, y, z, sx, sy, sz, a, col, shade) {
    const P = T.p, N = T.n, co = Math.cos(a), si = Math.sin(a), p = this.p, n = this.n, c = this.c;
    for (let i = 0; i < P.length; i += 3) {
      const lx = P[i] * sx, ly = P[i + 1] * sy, lz = P[i + 2] * sz;
      p.push(x + lx * co + lz * si, y + ly, z - lx * si + lz * co);
      let nx = N[i] / sx, ny = N[i + 1] / sy, nz = N[i + 2] / sz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      n.push(nx * co + nz * si, ny, -nx * si + nz * co);
      const k = shade ? 0.7 + 0.3 * (ny * 0.5 + 0.5) : 1;
      c.push(col[0] * k, col[1] * k, col[2] * k);
    }
  };
  Bag.prototype.quad = function (A, B, C, D, col) {   // flat, facing up (corners counter-clockwise seen from above)
    for (const q of [A, B, C, A, C, D]) { this.p.push(q[0], q[1], q[2]); this.n.push(0, 1, 0); this.c.push(col[0], col[1], col[2]); }
  };
  Bag.prototype.box = function (x, y, z, hx, hy, hz, a, col) { this.add(Bag.BOX, x, y + hy, z, hx, hy, hz, a, col, true); };
  Bag.prototype.mesh = function (mat, name) {
    if (!this.p.length) return null;
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    G.computeBoundingSphere(); G.computeBoundingBox();
    const m = new THREE.Mesh(G, mat); m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); return m;
  };

  function world(root, tex, wapi, ctx) {
    const T = (ctx && ctx.track) || (wapi && wapi.T); if (!T || !T.px || typeof THREE === 'undefined') return null;
    const S = g.Sola, Pn = plan(T), R = rng(SEED + 7), rr = (a, b) => a + (b - a) * R();
    const gy = (x, z) => { let y = 0; try { y = +S.ground(x, z) || 0; } catch (e) { y = 0; } return y; };
    Bag.BOX = tpl(new THREE.BoxGeometry(2, 2, 2));
    const ICO = tpl(new THREE.IcosahedronGeometry(1, 0)), ICO1 = tpl(new THREE.IcosahedronGeometry(1, 1));
    const DOD = tpl(new THREE.DodecahedronGeometry(1, 0));
    const CYL = tpl(new THREE.CylinderGeometry(0.75, 1, 1, 6, 1, true).translate(0, 0.5, 0));
    const CYL8 = tpl(new THREE.CylinderGeometry(1, 1, 1, 10, 1, false).translate(0, 0.5, 0));
    const CONE = tpl(new THREE.ConeGeometry(1, 1, 7, 1, true).translate(0, 0.5, 0)), CONE4 = tpl(new THREE.ConeGeometry(1, 1, 5, 1, true).translate(0, 0.5, 0));
    const BALE = tpl(new THREE.CylinderGeometry(1, 1, 1, 10, 1, false).rotateZ(PI / 2));
    const PRISM = (function () {   // a gable roof: x ±1, ridge at y 1, eaves at y 0, z ±1
      const v = [-1, 0, -1, 1, 0, -1, 1, 1, 0, -1, 0, -1, 1, 1, 0, -1, 1, 0, -1, 0, 1, -1, 1, 0, 1, 1, 0, -1, 0, 1, 1, 1, 0, 1, 0, 1,
        -1, 0, -1, -1, 1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, 1, 1, 0];
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return tpl(G);
    })();

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const matD = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const matF = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const cells = new Map();
    const cellOf = (x, z) => {
      const i = Math.floor(x / CELL), j = Math.floor(z / CELL), k = i + ':' + j; let c = cells.get(k);
      if (!c) cells.set(k, c = { i, j, near: new Bag(), far: new Bag(), flat: new Bag(), dbl: new Bag(), y1: 4 }); return c;
    };
    const jit = (hex, v, a) => rgb(hex, 1 + (v - 0.5) * (a || 0.18));
    const colOf = (k, v) => { const A = COL[k]; return Array.isArray(A) ? jit(A[Math.floor(v * A.length) % A.length], (v * 7.3) % 1) : jit(A, v); };

    // a tree into the near bag (full) and the far bag (one blob); its shadow into the flat bag
    function tree(c, it, y) {
      const s = it.s || 1, v = it.v || 0.5, a = it.a || 0, x = it.x, z = it.z, cc = colOf(it.k, v), N = c.near, F = c.far;
      const trunk = rgb(it.k === 'birch' ? COL.birchT : COL.trunk, 0.9 + v * 0.2), wood = !!it.wood;
      const sh = rgb(COL.shadow, 0.95 + v * 0.1);
      let top = 6;
      if (it.k === 'spruce') {
        const h = 11 * s, r = 2.4 * s; top = h;
        N.add(CYL, x, y, z, 0.22 * s, h * 0.3, 0.22 * s, a, trunk, true);
        for (let i = 0; i < 3; i++) N.add(CONE, x, y + h * (0.18 + i * 0.24), z, r * (1 - i * 0.26), h * (0.5 - i * 0.07), r * (1 - i * 0.26), a + i, rgb(COL.spruce[i % 3], 0.95 + v * 0.1), true);
        F.add(CONE4, x, y + h * 0.15, z, r * 0.95, h * 0.85, r * 0.95, a, cc, true);
        if (!wood) disc(c.flat, x + 0.8, z + 0.6, r * 0.9, y, sh);
      } else if (it.k === 'poplar') {
        const h = 13 * s; top = h;
        N.add(CYL, x, y, z, 0.2 * s, h * 0.3, 0.2 * s, a, trunk, true);
        N.add(ICO1, x, y + h * 0.58, z, 1.5 * s, h * 0.42, 1.5 * s, a, cc, true);
        F.add(ICO, x, y + h * 0.56, z, 1.5 * s, h * 0.44, 1.5 * s, a, cc, true);
        disc(c.flat, x + 0.8, z + 0.6, 1.6 * s, y, sh);
      } else if (it.k === 'birch') {
        const h = 9 * s; top = h;
        N.add(CYL, x, y, z, 0.13 * s, h * 0.65, 0.13 * s, a, trunk, true);
        N.add(ICO, x + 0.3, y + h * 0.62, z, 1.6 * s, 2.4 * s, 1.5 * s, a, cc, true);
        N.add(ICO, x - 0.4, y + h * 0.82, z + 0.2, 1.2 * s, 1.8 * s, 1.2 * s, a + 1, jit(COL.birch[1], v), true);
        F.add(ICO, x, y + h * 0.7, z, 1.6 * s, 2.8 * s, 1.6 * s, a, cc, true);
        if (!wood) disc(c.flat, x + 0.8, z + 0.6, 1.6 * s, y, sh);
      } else {   // round crowns: oak, lime, beech, fruit, street
        const big = { oak: 1.25, lime: 1.1, beech: 1.12, fruit: 0.62, street: 0.78 }[it.k] || 1;
        const r = 2.9 * s * big, h0 = it.k === 'fruit' ? 1.2 : it.k === 'street' ? 3.0 : 2.4 * s, h = h0 + r * 1.6; top = h + r * 0.4;
        N.add(CYL, x, y, z, 0.2 * s * big + 0.06, h0 + r * 0.5, 0.2 * s * big + 0.06, a, trunk, true);
        const ca = Math.cos(a), sa = Math.sin(a);
        const lobes = it.k === 'fruit' || it.k === 'street' ? [[0, 0, 0, 1]] : [[0, 0, 0, 0.82], [0.5, -0.15, 0.1, 0.62], [-0.45, 0.05, -0.35, 0.6], [0.05, 0.35, 0.45, 0.55]];
        for (let i = 0; i < lobes.length; i++) {
          const L = lobes[i], lx = L[0] * r, lz = L[2] * r, k = L[3] * r * (lobes.length === 1 ? 1 : 1.15);
          N.add(ICO, x + lx * ca + lz * sa, y + h0 + r * 0.8 + L[1] * r, z - lx * sa + lz * ca, k, k * 0.85, k, a + i * 1.3, jit(COL[it.k] ? COL[it.k][(Math.floor(v * 3) + i) % COL[it.k].length] : cc, (v * 5 + i * 0.3) % 1, 0.22), true);
        }
        F.add(ICO, x, y + h0 + r * 0.8, z, r * 0.95, r * 0.8, r * 0.95, a, cc, true);
        if (it.k === 'street') {   // the iron grate round its foot (a flat square)
          const g2 = rgb(COL.grate), e = 0.75, yy = y + 0.17, P = (u, w) => [x + u * ca + w * sa, yy, z - u * sa + w * ca];
          c.flat.quad(P(-e, e), P(e, e), P(e, -e), P(-e, -e), g2);
        } else if (!wood) disc(c.flat, x + 0.9, z + 0.7, r * 0.95, y, sh);
      }
      c.y1 = Math.max(c.y1, y + top);
    }
    function disc(B, x, z, r, y, col) {
      const n = 8, yy = y + 0.03;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI;
        B.p.push(x, yy, z, x + Math.cos(a1) * r, yy, z - Math.sin(a1) * r, x + Math.cos(a0) * r, yy, z - Math.sin(a0) * r);
        for (let k = 0; k < 3; k++) { B.n.push(0, 1, 0); B.c.push(col[0], col[1], col[2]); }
      }
    }

    for (const it of Pn.items) {
      const c = cellOf(it.x, it.z), y = gy(it.x, it.z), s = it.s || 1, v = it.v || 0.5, a = it.a || 0;
      if (TREES.includes(it.k)) { tree(c, it, y); continue; }
      switch (it.k) {
        case 'bush': case 'shrub': {
          const r = (it.k === 'bush' ? 1.3 : 0.8) * s, cc = colOf(it.k, v);
          c.near.add(ICO, it.x, y + r * 0.55, it.z, r, r * 0.75, r * 0.9, a, cc, true);
          if (it.k === 'bush') c.near.add(ICO, it.x + r * 0.6, y + r * 0.4, it.z + r * 0.2, r * 0.7, r * 0.55, r * 0.7, a + 1, jit(COL.bush[(Math.floor(v * 4) + 1) % 4], v), true);
          c.far.add(ICO, it.x, y + r * 0.5, it.z, r * 1.1, r * 0.7, r, a, cc, true);
          break;
        }
        case 'rock': {
          const r = 0.9 * s, cc = colOf('rock', v);
          c.near.add(DOD, it.x, y + r * 0.25, it.z, r * 1.2, r * 0.6, r, a, cc, true);
          c.far.add(ICO, it.x, y + r * 0.2, it.z, r * 1.1, r * 0.5, r, a, cc, true);
          break;
        }
        case 'bale': {
          const wrap = v < 0.25, cc = rgb(wrap ? COL.wrap : COL.bale, 0.92 + v * 0.16);
          if (v < 0.55) { c.near.add(BALE, it.x, y + 0.75, it.z, 0.75, 0.75, 0.75, a, cc, true); c.far.add(BALE, it.x, y + 0.75, it.z, 0.75, 0.75, 0.75, a, cc, true); }
          else { c.near.add(CYL8, it.x, y, it.z, 0.78, 1.25, 0.78, a, cc, true); c.far.add(CYL8, it.x, y, it.z, 0.78, 1.25, 0.78, a, cc, true); }
          disc(c.flat, it.x + 0.5, it.z + 0.4, 0.95, y, rgb(COL.shadow, 1.05));
          break;
        }
        case 'reed': {
          const cc = colOf('reed', v);
          for (let i = 0; i < 3; i++) c.near.add(CONE4, it.x + rr(-0.5, 0.5), y - 0.1, it.z + rr(-0.5, 0.5), 0.22, 1.4 * s + rr(-0.3, 0.4), 0.22, a + i, cc, true);
          c.far.add(CONE4, it.x, y - 0.1, it.z, 0.5, 1.4 * s, 0.5, a, cc, true);
          break;
        }
        case 'kozolec': kozolec(c, it, y); break;
        case 'shed': shed(c, it, y); break;
        case 'tank': {
          const cc = rgb(COL.tank, 0.95 + v * 0.1);
          c.near.add(CYL8, it.x, y, it.z, 2.0, 3.2, 2.0, a, cc, true); c.near.add(CONE, it.x, y + 3.2, it.z, 2.05, 0.6, 2.05, a, rgb(COL.roofG), true);
          c.near.box(it.x + 2.0, y, it.z, 0.05, 1.6, 0.25, a, rgb(COL.iron));
          c.far.add(CYL8, it.x, y, it.z, 2.0, 3.6, 2.0, a, cc, true); c.y1 = Math.max(c.y1, y + 4);
          break;
        }
        case 'bench': {
          const w = rgb(COL.bench), I = rgb(COL.iron), ca = Math.cos(a), sa = Math.sin(a), P = (u, w2) => [it.x + u * ca + w2 * sa, it.z - u * sa + w2 * ca];
          for (const u of [-0.75, 0.75]) { const q = P(u, 0); c.near.box(q[0], y, q[1], 0.04, 0.22, 0.24, a, I); }
          let q = P(0, 0); c.near.box(q[0], y + 0.42, q[1], 0.9, 0.03, 0.24, a, w);
          q = P(0, -0.22); c.near.box(q[0], y + 0.5, q[1], 0.9, 0.2, 0.03, a, w);
          break;
        }
        case 'post': {
          const cc = rgb(COL.woodD, 0.9 + v * 0.2);
          c.near.box(it.x, y, it.z, 0.07, 0.6, 0.07, a, cc);
          if (it.rail) {
            const L = it.rail, ca = Math.cos(it.ra), sa = Math.sin(it.ra), mx = it.x + ca * L / 2, mz = it.z - sa * L / 2;
            for (const hy of [0.45, 0.9]) c.near.box(mx, y + hy, mz, L / 2, 0.04, 0.03, it.ra, rgb(COL.wood, 0.95 + v * 0.1));
          }
          break;
        }
        default: break;
      }
    }
    function kozolec(c, it, y) {   // a single (stog) hayrack: 5 posts, slats, a gable roof of planks; 10.8 m long
      const a = it.a, ca = Math.cos(a), sa = Math.sin(a), P = u => [it.x + u * ca, it.z - u * sa], wd = rgb(COL.wood), wD = rgb(COL.woodD);
      for (let i = 0; i < 5; i++) { const q = P(-5.2 + i * 2.6); c.near.box(q[0], y, q[1], 0.14, 2.6, 0.14, a, wD); c.near.box(q[0], y, q[1], 0.14, 0.35, 0.9, a, wD); }
      for (let k = 0; k < 9; k++) c.near.box(it.x, y + 0.7 + k * 0.42, it.z, 5.3, 0.035, 0.05, a, rgb(COL.wood, 0.9 + (k % 3) * 0.06));
      c.near.box(it.x, y + 0.55, it.z, 5.0, 0.9, 0.12, a, rgb(COL.bale, 0.85));   // some hay on the lowest slats
      c.near.add(PRISM, it.x, y + 5.2, it.z, 6.0, 0.9, 1.25, a, rgb(COL.roof, 0.8), true);
      c.dbl.add(PRISM, it.x, y + 5.18, it.z, 6.0, 0.9, 1.25, a, rgb(COL.roof, 0.5), false);
      c.far.box(it.x, y, it.z, 5.3, 2.6, 0.25, a, wd); c.far.add(PRISM, it.x, y + 5.2, it.z, 6.0, 0.9, 1.25, a, rgb(COL.roof, 0.8), true);
      c.y1 = Math.max(c.y1, y + 6.2);
    }
    function shed(c, it, y) {   // a wooden tool shed with a tiled gable roof and a door
      const a = it.a, ca = Math.cos(a), sa = Math.sin(a), wd = rgb(COL.wood, 0.95), P = (u, w) => [it.x + u * ca + w * sa, it.z - u * sa + w * ca];
      c.near.box(it.x, y, it.z, 2.6, 1.3, 2.0, a, wd);
      c.near.add(PRISM, it.x, y + 2.6, it.z, 2.9, 1.3, 2.3, a + PI / 2 - PI / 2, rgb(COL.roof), true);
      c.dbl.add(PRISM, it.x, y + 2.58, it.z, 2.9, 1.3, 2.3, a, rgb(COL.roof, 0.6), false);
      const q = P(0.6, 2.02); c.near.box(q[0], y, q[1], 0.55, 1.0, 0.03, a, rgb(COL.woodD));
      c.far.box(it.x, y, it.z, 2.6, 1.3, 2.0, a, wd); c.far.add(PRISM, it.x, y + 2.6, it.z, 2.9, 1.3, 2.3, a, rgb(COL.roof), true);
      c.y1 = Math.max(c.y1, y + 4);
    }

    // the flat things: fields in strips, maize rows, the pond, the garden beds
    for (const f of Pn.flats) {
      const c = cellOf(f.x, f.z), ca = Math.cos(f.a), sa = Math.sin(f.a), y = 0.02;
      const W = (u, v, yy) => [f.x + u * ca - v * sa, yy == null ? y : yy, f.z + u * sa + v * ca];
      if (f.k === 'pond') {
        const n = 16, rim = rgb(COL.mud), wa = rgb(COL.water), rs = [];
        for (let i = 0; i < n; i++) rs.push(f.r * (0.85 + 0.25 * Math.sin(i * 2.1 + f.v * 6) * Math.cos(i * 0.7)));
        for (let i = 0; i < n; i++) {
          const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI, r0 = rs[i], r1 = rs[(i + 1) % n];
          const O = (a, r, yy) => [f.x + Math.cos(a) * r, yy, f.z - Math.sin(a) * r];
          c.flat.quad(O(a0, r0, 0.025), O(a0, r0 + 1.4, 0.025), O(a1, r1 + 1.4, 0.025), O(a1, r1, 0.025), rim);
          c.flat.p.push(f.x, 0.045, f.z); const A = O(a1, r1, 0.045), B = O(a0, r0, 0.045); c.flat.p.push(A[0], A[1], A[2], B[0], B[1], B[2]);
          for (let k = 0; k < 3; k++) { c.flat.n.push(0, 1, 0); c.flat.c.push(wa[0], wa[1], wa[2]); }
        }
        continue;
      }
      const A = COL[f.k] || COL.mown, c0 = rgb(A[0], 0.97 + f.v * 0.06), c1 = rgb(A[1], 0.97 + f.v * 0.06);
      const sw = { wheat: 4.5, plough: 1.6, green: 6, maize: 1.5, mown: 5, bed: 0.6 }[f.k] || 4;
      const along = f.v < 0.5;   // the strips along the long side or across
      const U = along ? f.hu : f.hv, V = along ? f.hv : f.hu;
      const M = (p, q) => along ? W(p, q) : W(q, p);
      let i = 0;
      for (let p = -U; p < U - 0.01; p += sw, i++) {
        const p1 = Math.min(U, p + sw), col = i % 2 ? c1 : c0;
        if (f.k === 'wheat' && i % 4 === 3) { c.flat.quad(M(p, -V), M(p + 0.35, -V), M(p + 0.35, V), M(p, V), rgb(A[1], 0.8)); c.flat.quad(M(p + 0.35, -V), M(p1, -V), M(p1, V), M(p + 0.35, V), col); }
        else c.flat.quad(M(p, -V), M(p1, -V), M(p1, V), M(p, V), f.k === 'maize' ? c0 : col);
        if (along === (f.k !== 'bed')) { /* (the winding: quads go counter-clockwise either way, see below) */ }
        if (f.k === 'maize' && i % 1 === 0) {   // a row of maize: a ridge 2.1 m high, cut into lengths (the near bag only)
          const pc = (p + p1) / 2, gc = rgb(0x5f9a3a, 0.92 + ((i * 37) % 10) * 0.016), tc = rgb(0x9caa52);
          for (let q = -V + 1; q < V - 1; q += 12) {
            const q1 = Math.min(V - 1, q + 11.4), mA = M(pc, (q + q1) / 2), len = (q1 - q) / 2;
            const ang = along ? f.a + PI / 2 : f.a;
            c.near.add(Bag.BOX, mA[0], 1.05, mA[2], len, 1.05, 0.32, -ang, gc, true);
            c.near.add(PRISM, mA[0], 2.1, mA[2], len, 0.25, 0.32, -ang, tc, true);
          }
          c.y1 = Math.max(c.y1, 2.5);
        }
      }
      if (f.k === 'maize') { const m = M(0, 0); c.far.add(Bag.BOX, m[0], 1.0, m[2], f.hu, 1.0, f.hv, -f.a, rgb(0x5a9038), true); }
      if (f.k === 'bed') { /* the vegetables: little green rows (already the strips) */ }
    }
    // the flat quads above are counter-clockwise only when the turned frame keeps the handedness: make every flat face point up
    for (const c of cells.values()) {
      const p = c.flat.p;
      for (let i = 0; i < p.length; i += 9) {
        const ux = p[i + 3] - p[i], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vz = p[i + 8] - p[i + 2];
        if (uz * vx - ux * vz < 0) { for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } }
      }
    }

    // the meshes per cell
    const list = [];
    for (const c of cells.values()) {
      const x0 = c.i * CELL, z0 = c.j * CELL;
      const box = new THREE.Box3(new THREE.Vector3(x0 - 8, -1, z0 - 8), new THREE.Vector3(x0 + CELL + 8, c.y1 + 2, z0 + CELL + 8));
      const e = { box, x0, z0, near: c.near.mesh(mat, 'okolje-near'), far: c.far.mesh(mat, 'okolje-far'), flat: c.flat.mesh(matF, 'okolje-flat'), dbl: c.dbl.mesh(matD, 'okolje-roof') };
      for (const k of ['near', 'far', 'flat', 'dbl']) if (e[k]) { e[k].visible = false; e[k].frustumCulled = false; if (k === 'flat') e[k].receiveShadow = true; root.add(e[k]); }
      list.push(e);
    }

    // the hills on the horizon: two rings round the camera (unfogged; colours already in the haze), the nearer one greener
    const hills = (function () {
      const p = [], cl = [], n = 120;
      const ring = (R, base, amp, seed, cTop, cLow) => {
        const H = a => base + amp * (0.5 + 0.28 * Math.sin(3 * a + seed) + 0.18 * Math.sin(7 * a + seed * 2.3) + 0.1 * Math.sin(13 * a + seed * 0.7) + 0.06 * Math.sin(29 * a + seed));
        for (let i = 0; i < n; i++) {
          const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI, h0 = H(a0), h1 = H(a1);
          const A = [Math.cos(a0) * R, -8, Math.sin(a0) * R], B = [Math.cos(a1) * R, -8, Math.sin(a1) * R];
          const C = [Math.cos(a1) * (R + 30), h1, Math.sin(a1) * (R + 30)], D = [Math.cos(a0) * (R + 30), h0, Math.sin(a0) * (R + 30)];
          for (const q of [A, B, C, A, C, D]) { p.push(q[0], q[1], q[2]); const t = q[1] < 0 ? cLow : cTop; cl.push(t[0], t[1], t[2]); }
        }
      };
      ring(640, 30, 75, 1.3, rgb(0x8ea6b4), rgb(0xb4c8d6));
      ring(560, 12, 42, 4.1, rgb(0x7e9886), rgb(0xa9c0c8));
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
      m.name = 'okolje-hills'; m.frustumCulled = false; m.renderOrder = -1; root.add(m); return m;
    })();

    const fr = new THREE.Frustum(), M4 = new THREE.Matrix4();
    function frame(cam) {
      if (!cam) return;
      cam.updateMatrixWorld(); M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(M4);
      const cx = cam.position.x, cz = cam.position.z;
      hills.position.set(cx, 0, cz); hills.updateMatrix();
      for (const e of list) {
        const dx = Math.max(e.x0 - cx, 0, cx - e.x0 - CELL), dz = Math.max(e.z0 - cz, 0, cz - e.z0 - CELL), d = Math.hypot(dx, dz);
        const vis = d < FAR && fr.intersectsBox(e.box), nr = vis && d < NEAR;
        if (e.near) e.near.visible = nr;
        if (e.dbl) e.dbl.visible = nr;
        if (e.far) e.far.visible = vis && (!nr || !e.near);
        if (e.flat) e.flat.visible = vis && d < FLAT;
      }
    }
    return { frame };
  }

  const del = {
    id: ME, bodies: [], en: {}, world,
    made(race, ctx) {
      const T = (race && race.track) || (ctx && ctx.track); if (!T || !T.px) return;
      const P = plan(T); del.bodies.length = 0; for (const b of P.bodies) del.bodies.push(b);
    },
  };
  g.Sola.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = { del, plan, K, CELL };
})(typeof window !== 'undefined' ? window : globalThis);
