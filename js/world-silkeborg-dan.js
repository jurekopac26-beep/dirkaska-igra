/* Silkeborg, Danska: the race day round the circuit (World.ext.silkeborgDan, called by skExtra in js/world-silkeborg.js, the builder's
   LK.extra: before the crowds and the trees, which keep clear of what is placed here). What js/world-rbring.js does not place already:
   the flag points at the corners as FIA Appendix H has them (two marshals in orange overalls, not the flags' yellow or red;
   two 6 kg fire extinguishers, a broom and a shovel), and the club paddock past the pit building's (plain white canopies, a van and an
   open car trailer under each). Option B adds the intervention car (white, an amber beacon) across from the pit exit and a few people with folding
   chairs on the grass banks; option C only the flag points. B is the default (the user's choice 14. 12. on the Odločitve page, »Silkeborg: dan
   dirke«); ?skdan=A or ?skdan=C picks the others for the pictures (tools/shot.mjs --q). No lettering, no emblems, no names. Everything is
   static scenery in the builder's chunks (no new material, no new draw call) and stands beyond the barrier line (more than 2.5 m past it,
   never on the pit lane): out of the cars' reach, nothing here collides. Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;

  World.ext.silkeborgDan = function ({ scen, exclPush, excluded, CR }) {
    const { box, cyl, cone, parkedCar, crowdPut, nrGround, nrSlope, rng } = API, T = API.T, def = T.def, L = T.len, R = rng(7321);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    let V = 'B'; try { const q = new URLSearchParams(location.search).get('skdan'); if (/^[ABC]$/.test(q || '')) V = q; } catch (e) { /* no address: B */ }
    const st = { var: V, points: 0, marshals: 0, canopies: 0, rescue: 0, fans: 0, at: [] };   // (at: where each canopy and the car stand, metres along the track, for the pictures)
    const ORANGE = [0.98, 0.45, 0.08], RED = [0.78, 0.08, 0.07], DARK = [0.16, 0.16, 0.18], WOOD = [0.6, 0.47, 0.3], STEEL = [0.62, 0.64, 0.66], WHITE = [0.94, 0.94, 0.93];
    const AMBER = [1, 0.62, 0.1], CHAIRS = [[0.2, 0.32, 0.6], [0.3, 0.46, 0.3], [0.5, 0.5, 0.52], [0.6, 0.18, 0.16]];
    const PSD = def.pit && def.pit[0] < 0 ? -1 : 1, PB = def.pitBuilding || [-230, 70], s0 = T.startS || 0;
    const wrap = (s) => ((s % L) + L) % L, rel = (s) => { const d = wrap(s - s0); return d > L / 2 ? d - L : d; };
    const paddock = (s, side) => side === PSD && rel(s) > PB[0] - 45 && rel(s) < PB[1] + 75;   // (the builder's paddock, laid after this: keep out of it)

    // a point ex beyond the barrier line on side at s: position, ground, the road's heading, the outward unit vector
    const pt = (s, side, ex) => { const i = T.idx(wrap(s)), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: nrGround(x, z), i, s: wrap(s), side, rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side }; };
    // beyond every leg's barrier by m (the nearest point of the track), not on the pit lane
    const beyond = (x, z, m) => { const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(o) > (o > 0 ? T.br[i] : T.bl[i]) + m && !T.pitAt(i * T.ds); };
    const mine = [], taken = (x, z, r) => mine.some(([a, b, c]) => (x - a) ** 2 + (z - b) ** 2 < (r + c) ** 2);
    const free = (p, r, sl) => beyond(p.x, p.z, 2.5 + r) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && nrSlope(p.x, p.z) < (sl || 0.35);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1.5); return p; };
    const shut = (p, r) => CR.avoid(p.x, p.z, r + 0.5);   // (after its own people: the crowd keeps clear of the spot from then on)
    const at = (p, u, v) => { const x = p.x + p.tx * u + p.ox * v, z = p.z + p.tz * u + p.oz * v; return { x, z, y: nrGround(x, z) }; };

    /* ---- the pieces ---- */
    const man = (q, fx, fz, col, pose) => crowdPut(CR, q.x, q.y, q.z, fx, fz, { col, staff: true, pose }, 1);
    const extinguisher = P11('gasilnik_kul', (q) => { const g = scen.get(q.x, q.z); cyl(g, q.x, q.y, q.z, 0.09, 0.52, 6, RED, RED, 0.09); cyl(g, q.x, q.y + 0.52, q.z, 0.04, 0.1, 5, DARK, DARK, 0.03); });   // P11
    const tool = P11('trak', (q, rot, shovel) => { const g = scen.get(q.x, q.z); box(g, q.x, q.y, q.z, 0.035, 1.35, 0.035, rot, WOOD, null, true); box(g, q.x, q.y + (shovel ? 0 : 1.3), q.z, shovel ? 0.26 : 0.36, shovel ? 0.3 : 0.08, shovel ? 0.06 : 0.08, rot, shovel ? STEEL : DARK, null, true); });   // a shovel (blade at the foot) or a broom (stood head up)   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs, a gable roof   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot);
      let y = p.y; for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) y = Math.min(y, nrGround(p.x + u * c - v * s, p.z + u * s + v * c));
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y - 0.05, p.z + u * s + v * c, 0.05, 2.15 + p.y - y, 0.05, p.rot, STEEL, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.22, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.27, p.z, 2.14, 0.7, 4, col, col, p.rot + Math.PI / 4);
    });   // P11
    const trailer = (q, rot) => { const g = scen.get(q.x, q.z), c = Math.cos(rot), s = Math.sin(rot);   // an open car trailer: a grey deck on two wheels, its drawbar
      box(g, q.x, q.y + 0.45, q.z, 4.2, 0.14, 1.95, rot, STEEL, null, true); for (const sd of [-1, 1]) box(g, q.x - s * sd * 0.98, q.y, q.z + c * sd * 0.98, 0.62, 0.62, 0.2, rot, DARK, null, true);
      box(g, q.x + c * 2.6, q.y + 0.4, q.z + s * 2.6, 1.2, 0.08, 0.08, rot, STEEL, null, true); };

    /* ---- the flag points: outside each corner, past its middle ---- */
    for (const cn of T.corners || []) {
      const n = cn.i1 >= cn.i0 ? cn.i1 - cn.i0 : cn.i1 + T.N - cn.i0, side = cn.dir > 0 ? -1 : 1;
      let p = null; for (const d of [0.6, 0.45, 0.8, 0.3, 1]) { for (const ex of [3.2, 4.5, 6]) { const q = pt((cn.i0 + n * d) * T.ds, side, ex); if (free(q, 1.6) && !paddock(q.s, side)) { p = q; break; } } if (p) break; }
      if (!p) continue;
      claim(p, 1.8); st.points++; if (st.at.length < 1) st.at.push(Math.round(p.s));
      for (const u of [-0.9, 0.9]) { const q = at(p, u, 0.2); if (man(q, -p.ox, -p.oz, ORANGE, 0)) st.marshals++; }   // standing, facing the track
      shut(p, 1.8);
      extinguisher(at(p, -1.6, -0.4)); extinguisher(at(p, -1.6, 0.1)); tool(at(p, 1.6, 0.6), p.rot, 0); tool(at(p, 1.8, 0.6), p.rot + 0.5, 1);
    }
    if (V === 'C') return st;

    /* ---- the club paddock: white canopies, a van and its trailer by each, past the builder's paddock on the pit side ---- */
    { const nC = V === 'B' ? 6 : 4; let k = 0;
      for (const [d0, d1, side] of [[PB[1] + 80, PB[1] + 260, PSD], [PB[0] - 160, PB[0] - 50, PSD], [-80, 120, -PSD]]) {
        for (let d = d0; d < d1 && k < nC; d += 4) for (const ex of [14, 20, 26]) {
          const p = pt(s0 + d, side, ex); if (paddock(p.s, side) || !free(p, 5.5, 0.18)) continue;
          claim(p, 5.5); canopy(p, WHITE);
          const v = at(p, 0, 3.6); parkedCar(scen.get(v.x, v.z), v.x, v.y + 0.02, v.z, p.rot, k % 2 ? [0.9, 0.9, 0.9] : [0.74, 0.76, 0.78], 4);   // (light paint only)
          trailer(at(p, -0.4, -3.3), p.rot);
          const m = at(p, 1.2, 0.4); if (man(m, p.tx, p.tz, [0.2, 0.26, 0.42], 0)) st.fans++;   // a mechanic in navy overalls under it
          shut(p, 5.5);
          k++; st.canopies++; st.at.push(Math.round(p.s)); break;
        }
      }
    }
    if (V !== 'B') return st;

    /* ---- B: the intervention car at the pit exit, a few people with folding chairs on the banks ---- */
    for (let d = PB[1] + 20; d < PB[1] + 110; d += 3) { const p = pt(s0 + d, -PSD, 6); if (!free(p, 3)) continue;   // (across the track from the pit exit: the builder's paddock fills the pit side there)
      claim(p, 3); shut(p, 3); const g = scen.get(p.x, p.z); parkedCar(g, p.x, p.y + 0.02, p.z, p.rot, WHITE, 5, undefined, true); box(g, p.x, p.y + 1.62, p.z, 0.2, 0.12, 1.1, p.rot, AMBER, null, true); st.rescue++; st.at.push(Math.round(p.s)); break; }
    for (let k = 0, tries = 0; k < 5 && tries < 60; tries++) {
      const side = R() < 0.5 ? 1 : -1, p = pt(R() * L, side, 7 + R() * 8); if (paddock(p.s, side) || !free(p, 2.2, 0.5)) continue;
      claim(p, 2.2); k++;
      for (const u of [-1, 0, 1]) { const q = at(p, u * 0.9, 0), g = scen.get(q.x, q.z), c = CHAIRS[Math.floor(R() * CHAIRS.length)];
        box(g, q.x, q.y + 0.38, q.z, 0.5, 0.06, 0.5, p.rot, c, null, true); box(g, q.x + p.ox * 0.24, q.y + 0.38, q.z + p.oz * 0.24, 0.5, 0.5, 0.05, p.rot, c, null, true);
        if (man({ x: q.x, y: q.y + 0.05, z: q.z }, -p.ox, -p.oz, null, 6)) st.fans++; }   // sitting, facing the track
      shut(p, 2.2);
    }
    return st;
  };
})();
