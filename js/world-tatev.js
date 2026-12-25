/* =========================================================================
   WORLD — Tatev, Armenia (theme 'tatev'): the road's own world (docs/dodelava-prog.md; O-28-11, O-28-18), split off the shared world of the
   short roads outside Europe (js/world-kratke.js) to be made as it is there: docs/proge/tatev.md.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caH, caSlope, caTileOn, clamp, cone, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl,
    gable, ico, lerp, ouCutMat, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, valueNoise2, vary, vrDist, vrFar, vrGritTex, vrLC,
    vrLCf, vrNear, vrPrep, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* the power lines (def.power: [cables, x, z, x, z ...], OpenStreetMap's towers) for the looks that ask for them in their extras, SP = [height,
     half its foot, the arms' heights, the arms' lengths] for each line (an estimate from the line's voltage: the map tells of none): a lattice tower
     at each point as far as 650 m from the road, one that would stand on the road or its barrier moved to the nearest free ground (gap m beyond the
     barrier); its arms across the line, a wire to each arm's end and one over the peak, kept 7 m over the ground and the road */
  function krPower(c, SP, gap) {
    const rod = API.ouRod, G = API.VR.G, st = [0.6, 0.62, 0.63], ins = [0.5, 0.45, 0.4], wireC = [0.22, 0.22, 0.23], C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]], x1 = G.x0 + (G.nx - 3) * VRC, z1 = G.z0 + (G.nz - 3) * VRC; let n = 0;
    const gAt = (x, z) => { const v = vrNear(x, z); return v.i >= 0 && v.dd < 0.5 ? Math.max(caGround(x, z), T.hy[v.i]) : caGround(x, z); };
    const lines = (T.def.power || []).map((p, pi) => {
      const S = SP[pi]; if (!S) return null;
      const [H, b0, hs, len] = S, TW = []; for (let k = 1; k + 1 < p.length; k += 2) TW.push([p[k], p[k + 1]]);
      return { S, TW: TW.map(([x, z], t) => { const A = TW[Math.max(0, t - 1)], B = TW[Math.min(TW.length - 1, t + 1)], d = Math.atan2(B[1] - A[1], B[0] - A[0]), ux = Math.cos(d), uz = Math.sin(d), e = b0 + 0.57;
        const free = (x, z) => vrNear(x, z).dd >= gap && !c.excluded(x, z) && C4.every(([a, b]) => vrNear(x + (ux * a - uz * b) * e, z + (uz * a + ux * b) * e).dd >= 0.3);   // (its middle and the four footings, their outer corners too, beyond the barrier)
        const at = (x, z) => x > G.x0 + 3 * VRC && z > G.z0 + 3 * VRC && x < x1 && z < z1 && vrDist(x, z) < 650;
        if (!at(x, z)) return null; if (free(x, z)) return [x, z];
        for (let q = 1; q < 24; q++) for (let k = 0; k < 24; k++) { const X = x + Math.cos(k * TAU / 24) * q, Z = z + Math.sin(k * TAU / 24) * q; if (free(X, Z)) return [X, Z]; }
        return null; }) };
    });
    for (const L of lines) { if (!L) continue; const [H, b0, hs, len] = L.S, TW = L.TW, bw = b0 * 0.32, H0 = hs[0] - 1.4, half = (h) => h <= H0 ? lerp(b0, bw, h / H0) : lerp(bw, bw * 0.6, (h - H0) / (H - H0));
      const near = (k, e) => { for (let q = k + e; q >= 0 && q < TW.length; q += e) if (TW[q]) return TW[q]; return TW[k]; };
      const tips = TW.map((t, k) => { if (!t) return null; const [x, z] = t, A = near(k, -1), B = near(k, 1); if (A === B) return null;
        const d = Math.atan2(B[1] - A[1], B[0] - A[0]), ux = Math.cos(d), uz = Math.sin(d), foot = C4.map(([a, b]) => [x + (ux * a - uz * b) * b0, z + (uz * a + ux * b) * b0]), gs = foot.map(([a, b]) => caGround(a, b)), y0 = Math.max(...gs);
        const at = (u, v, h) => [x + ux * u - uz * v, y0 + h, z + uz * u + ux * v], g = c.scen.get(x, z), far = vrDist(x, z) > 250, tk = H / 25;
        C4.forEach(([a, b], q) => { const m = at(a * bw, b * bw, H0); rod(g, [foot[q][0], gs[q] - (vrDist(x, z) > 300 ? 6 : 0.6), foot[q][1]], m, 0.09 * tk, st, 3); rod(g, m, at(a * bw * 0.6, b * bw * 0.6, H), 0.065 * tk, st, 3); if (!far) box(g, foot[q][0], gs[q] - 0.7, foot[q][1], 0.8, 1, 0.8, d, [0.6, 0.59, 0.56]); });
        const HS = [0.08, 0.36, 0.68, 1].map(f => f * H0).concat(hs.slice(1), [H]);   // (the lattice: a ring at each level, the crossed braces between)
        HS.forEach((h, q) => { const hb = half(h); if (far && q % 2) return; for (let e = 0; e < 4; e++) { const [a, b] = C4[e], [a2, b2] = C4[(e + 1) % 4]; if (!far) rod(g, at(a * hb, b * hb, h), at(a2 * hb, b2 * hb, h), 0.04 * tk, st, 3);
          const pq = far ? q - 2 : q - 1; if (pq >= 0) { const h2 = HS[pq], w2 = half(h2); rod(g, at(a * w2, b * w2, h2), at(a2 * hb, b2 * hb, h), 0.035 * tk, st, 3); if (h <= H0 && !far) rod(g, at(a2 * w2, b2 * w2, h2), at(a * hb, b * hb, h), 0.035 * tk, st, 3); } } });
        const out = []; hs.forEach((h, q) => { const hb = half(h); for (const e of (len[q].length ? len[q] : [-len[q], len[q]])) { const sv = Math.sign(e), tip = at(0, sv * hb + e, h); if (!far) rod(g, at(-hb, sv * hb, h), tip, 0.045 * tk, st, 3); rod(g, at(hb, sv * hb, h), tip, 0.045 * tk, st, 3); rod(g, at(0, sv * hb, h + 1.4), tip, 0.035 * tk, st, 3);
          const il = 1.5 * tk; cyl(g, tip[0], tip[1] - il, tip[2], 0.09 * tk, il, far ? 3 : 6, ins, ins); out.push([tip[0], tip[1] - il, tip[2]]); } });
        const pk = at(0, 0, H + 2); for (const [a, b] of C4) rod(g, at(a * bw * 0.6, b * bw * 0.6, H), pk, 0.045 * tk, st, 3); out.push(pk);
        if (!far) { c.exclPush(x, z, b0 * 1.5 + 1); c.CR.block(x, z, b0 * 2 + 0.8, b0 * 2 + 0.8, d); } n++; return out; });
      for (let k = 0; k + 1 < TW.length; k++) { const P = tips[k], Q = tips[k + 1]; if (!P || !Q) continue; const span = Math.hypot(TW[k + 1][0] - TW[k][0], TW[k + 1][1] - TW[k][1]), m = Math.max(6, Math.round(span / 18)), S = [], g = [];
        for (let q = 0; q < m; q++) g.push(c.scen.get(lerp(TW[k][0], TW[k + 1][0], (q + 0.5) / m), lerp(TW[k][1], TW[k + 1][1], (q + 0.5) / m)));
        for (let v = 0; v < P.length; v++) { const a = P[v], b = Q[v]; let sag = span * 0.026; for (let q = 1; q < m; q++) { const f = q / m, y = lerp(a[1], b[1], f) - gAt(lerp(a[0], b[0], f), lerp(a[2], b[2], f)); S[q] = y; }
          for (let q = 1; q < m; q++) { const f = q / m; sag = Math.min(sag, (S[q] - 7) / (4 * f * (1 - f))); } sag = Math.max(0.5, sag);
          let pv = a; for (let q = 1; q <= m; q++) { const f = q / m, pt = [lerp(a[0], b[0], f), lerp(a[1], b[1], f) - sag * 4 * f * (1 - f), lerp(a[2], b[2], f)]; rod(g[q - 1], pv, pt, v === P.length - 1 ? 0.025 : 0.035, wireC, 3); pv = pt; } } } }
    return n;
  }

  /* ================= THE SHORT ROADS OUTSIDE EUROPE =================
     One builder (buildKratke) for the short roads of docs/nove-proge-1-0.md (Del 4), each with its own look (KR[theme]): the ground's colours
     (pal: krCol), the far land's (far), the plants (kinds: krTreeGeo, KS; mix: their share on each land cover), the stones and the rock (rocks;
     karst: the limestone showing through the grass), the road's lines (lines), the parapets' and the walls' colours (para), the boards' words
     (words, boards: krAtlas, krAtlas2), its houses (house) and its own signs and spectators (signs, fans). Only geographic names on the boards;
     the landmarks by the road (def.marks: a memorial, a shrine, a museum, a café) generic, no names or signs of their own. */
  const kam = (g, x, y, z, ...a) => { g.dUV = [9.2, Math.abs(x * 0.37 + z * 0.61) % 1]; rock(g, x, y, z, ...a); g.dUV = null; };   // the gorge's own stones with the rocks' texture (skaMat)
  const KR = {
    tatev: {
      seed: 7461, dust: [0.52, 0.47, 0.43],
      pal: { grass: [0.58, 0.56, 0.36], dry: [0.55, 0.5, 0.38], soil: [0.42, 0.36, 0.3], shrub: [0.33, 0.39, 0.22], tree: [0.25, 0.33, 0.18],
        field: [0.55, 0.56, 0.32], field2: [0.69, 0.62, 0.42], wall: [0.55, 0.52, 0.48], built: [0.49, 0.46, 0.45], bare: [0.56, 0.52, 0.47],
        rock: [0.52, 0.49, 0.45], rock2: [0.42, 0.4, 0.38], path: [0.62, 0.56, 0.46], verge: [0.58, 0.54, 0.45], karst: 0,
        patch: [0.47, 0.42, 0.36], patchK: 0.45, noise: 0.11,
        // the gorge's volcanic rock and its scree showing through the grass on the slopes from ~30° up, in patches (more on the map's bare ground,
        // less under the trees), in beds by height (krSkala); prod: the gravel by the asphalt, how much of it on the verge (the grass begins farther out)
        skala: { ny: [0.93, 0.76], cols: [[0.66, 0.62, 0.55], [0.56, 0.53, 0.48], [0.7, 0.66, 0.58], [0.6, 0.56, 0.5], [0.5, 0.48, 0.44]] },
        prod: { c: [0.54, 0.51, 0.47] } },   // (the darker stony ground in patches: the scree under the faces)
      far: (A, sl, q) => { const rk = Math.min(1, sstep(0.45, 0.9, sl) * 0.8), wood = sstep(0.18, 0.4, sl) * (1 - rk) * 0.45;
        let c = [0.6 + q * 0.05, 0.56 + q * 0.04, 0.38 + q * 0.03]; c = [lerp(c[0], 0.3, wood), lerp(c[1], 0.36, wood), lerp(c[2], 0.22, wood)];
        return [lerp(c[0], 0.5 + q * 0.05, rk), lerp(c[1], 0.46 + q * 0.04, rk), lerp(c[2], 0.42 + q * 0.03, rk)]; },
      lines: { centre: [0.92, 0.91, 0.86], dash: [3, 6] },
      para: { stone: [0.6, 0.57, 0.52], top: [0.68, 0.66, 0.61], hp: null, back: [0.54, 0.51, 0.46], wall: [0.52, 0.49, 0.45], cope: [0.68, 0.66, 0.62] },
      rocks: { main: [[0.49, 0.47, 0.46], [0.53, 0.5, 0.49], [0.45, 0.43, 0.42], [0.55, 0.52, 0.51]], alt: [[0.41, 0.39, 0.38], [0.45, 0.42, 0.41]], karst: 0, scree: 0.35, crag: 0.6, stene: true, izdanki: [0.5, 0.75], tok: true },   // (tok: each place's rocks from its own random numbers, a change by the road moves only the rocks there)
      bank: { ratio: 0.8, batter: 0.2, skala: 0.8, konec: 9 },   // (skala: the cuts between the hairpins' legs as rough rock, standing out up to 0.8 m; konec: their ends let down into the slope over 9 stations)
      gladekRob: true,   // (no ditch along the verge's outer edge: the verge runs out into the slope)
      kinds: ['broad', 'shrub', 'tuft', 'broadF'],   // (broadF: the trees and bushes over 48 m from the road, their crowns of fewer blobs)
      tint: { tuft: [1.18, 1.08, 1.0] },   // (the grass dry and straw-coloured in summer)
      obrob: [0.4, 0.12],   // (clumps of dry grass and low scrub along the verge's outer edge)
      mix: { 0: [0.07, [0.03, 0.4, 0.57]], 1: [0.38, [0.62, 0.38, 0]], 2: [0.3, [0.08, 0.77, 0.15]], 3: [0.04, [0.3, 0.5, 0.2]], 4: [0.01, [0, 0.7, 0.3]],
        5: [0, [0, 1, 0]], 6: [0.04, [0, 0.3, 0.7]] },
      house: { cols: [[0.62, 0.59, 0.54], [0.56, 0.54, 0.51], [0.7, 0.68, 0.63]], roof: [0.5, 0.48, 0.46], roofs: [[0.53, 0.5, 0.49], [0.43, 0.43, 0.47], [0.57, 0.57, 0.6], [0.46, 0.44, 0.44], [0.46, 0.41, 0.39]], flat: [0.54, 0.52, 0.5], gable: 0.8, tall: 0.15, okna: true },   // (okna: windows on the four walls and a door on the wall to the road, as Mombasa's houses have them)
      words: { start: 'ՄԵԿՆԱՐԿ · START', finish: 'ԱՎԱՐՏ · FINISH', fin: 'ՏԱԹԵՎ · TATEV', title: 'ՏԱԹԵՎ · TATEV', sub: 'ՈՐՈՏԱՆԻ ԿԻՐՃ · Հ-46',
        cp: ['#1f3f8a', '#f2a400'], finBg: '#1f3f8a', ban: ['#d90012', '#f2a400'] },
      boards: [['ՏԱԹԵՎ\nTATEV', '#1d4f9a'], ['ՀԱԼԻՁՈՐ\nHALIDZOR', '#1d4f9a'], ['ՍԱՏԱՆԱՅԻ ԿԱՄՈՒՐՋ\nDEVIL\'S BRIDGE', '#6b4a22'], ['ՈՐՈՏԱՆ\nVOROTAN', '#6b4a22'],
        ['ՎՏԱՆԳԱՎՈՐ ՈԼՈՐԱՆՆԵՐ\nDANGEROUS BENDS', '#f2f0ea'], ['ԴԱՆԴԱՂԵՑՐԵՔ\nSLOW DOWN', '#f2f0ea'], ['ԳՈՐԻՍ\nGORIS', '#1d4f9a'], ['Հ-46', '#1d4f9a']],
      // the signs (krAtlas2's boards by number): Halidzor and Goris behind the start for the cars going back, the road's number after the start,
      // the dangerous bends before the first curve, the rock bridge's board before it, the river's before the climb, slow before the first
      // hairpin of the climb, Tatev ahead past the finish
      signs: (c) => { c.signAt(c.sStart - 60, -1, 1); c.signAt(c.sStart - 115, -1, 6); c.signAt(c.sStart + 40, 1, 7);
        if (c.cv[0]) c.signAt(c.sStart + c.cv[0][0] - 110, 1, 4);
        const b = c.names.find(n => n.n.startsWith('Hudičev')); if (b) c.signAt(c.sStart + b.d - 120, 1, 2);
        const r = c.names.find(n => n.n.startsWith('Reka')); if (r) c.signAt(c.sStart + r.d - 80, 1, 3);
        const h = c.names.find(n => n.n.startsWith('Serpentina 1')); if (h) c.signAt(c.sStart + h.d - 90, 1, 5);
        c.signAt(c.sFin + 110, -c.sdP, 0); for (const v of c.views) c.signAt(v.i * c.ds - 45, v.sd || 1, 3);
        // the hairpins' numbers (def.hairpins): the descent's three counted from the top, the climb's sixteen from the river (as the HUD's names)
        let nd = 0, nu = 0; for (const [d, , turn, leg] of (T.def.hairpins || [])) c.numAt(c.sStart + d - 30, -turn, leg === 'dol' ? nd++ : nu++); },
      hpNum: 16,
      // the plants' shadows: the crowns' own round ones on SREDNJA and VISOKA, every track's simple ones on NIZKA (true: the coarser copies' on every
      // tier, for the vertices: the user's limit ~900k a frame)
      shLo: false,
      // the verge by a drop in the ground's own colours out to the wall, the concrete only in the wall's narrow crown (as the road's low walls
      // are; the whole verge was painted as coping: ~1.3 km of pale slabs), the walls' texture laid along the road and up the face
      vergeSoil: true,
      footSoil: true,   // (the shelf at the foot of a wall and the verge's outer edge in the terrain's own colour: they cross the 5 m grid, in a brown of their own they showed as torn teeth)
      rowOut: true,   // (the map's tree rows by the road, nearer to it than the drawn verge is wide: moved out to just behind it, not dropped)
      // a few spectators at the rock bridge (the bottom of the gorge)
      fans: (c) => { const q = c.names.find(n => n.n.startsWith('Hudičev')); if (q) c.run(c.sStart + q.d - 25, c.sStart + q.d + 10, -1, { rows: 1, dens: 0.3, clump: 0.9, label: 'KR bridge' }); },
      // the gorge at the rock bridge (OSM: the Vorotan's line and the natural bridge's cave under the road, docs/proge/tatev.md): the river up to
      // the cave's two mouths (its surface on the bed, never above the banks), the dark mouths in the travertine (cream and rust, the warm springs'
      // deposits) and the springs' little terraces by the water
      extras: (c) => {
        const UP = [[-602, -84.6], [-606.2, -64.8], [-614.5, -51.6], [-618.8, -40.3], [-621.2, -35.1], [-624.8, -25.9], [-631.8, -18.8], [-634.2, -12.7], [-634.5, -0.7],
          [-632, 5.8], [-632, 13.8], [-636.3, 31.6], [-638.4, 37.1]];
        const DN = [[-678.6, 68.1], [-688.5, 73.4], [-690.8, 81.1], [-689.5, 91.5], [-686.4, 106.7], [-681, 122.6], [-680.7, 148.6], [-676.5, 163.2], [-670.7, 177.7],
          [-663.3, 188.4], [-650.9, 199.1], [-644.2, 203.3], [-636.8, 212.5], [-632.9, 230.5], [-634.7, 248.9], [-634.7, 264.6], [-635.2, 275.2], [-637.3, 290.2],
          [-654.1, 325.9], [-663.8, 358.7], [-663.7, 381.6]];
        // the map's scree (def.scree, OSM's natural=scree): small stones close together inside its outlines, a few bigger ones among them
        for (const p of T.def.scree || []) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
          const In = (x, z) => { let q = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) q = !q; return q; };
          for (let z = z0; z < z1; z += 1.7) for (let x = x0; x < x1; x += 1.7) { const a = x + c.R() * 1.7, b = z + c.R() * 1.7, r = 0.22 + Math.pow(c.R(), 3) * 0.75, f = 0.85 + c.R() * 0.3; if (!In(a, b) || vrNear(a, b).dd < r + 0.6) continue;
            kam(c.scen.get(a, b), a, caGround(a, b) + r * 0.15, b, r * 1.4, r * 0.75, r, c.R() * 6.3, [0.54 * f, 0.5 * f, 0.45 * f], c.R, 0.35); } }
        const gw = new GB(true), gb = new GB(true), wc = [1, 1, 1], uv = (q) => [q[0] / 16, -q[2] / 16], P2 = API.VR; let n = 0;
        // (the line rounded, a section every ~4 m: one level across it, a little over the lowest ground of the bed; each side out to where the ground
        // rises over it, 6 m at the most, no nearer than 1 m to the barrier, by the cave as wide as its mouth; over a steep bed the water lies on it;
        // then the wet stones and the gravel of the bank, paler outwards into the ground's own colour)
        for (const L of [UP, DN]) { const C = [], mo = L === UP ? UP[UP.length - 1] : DN[0], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
          for (let k = 0; k + 1 < L.length; k++) { const a = L[Math.max(0, k - 1)], b = L[k], e = L[k + 1], d = L[Math.min(L.length - 1, k + 2)], m = Math.max(1, Math.round(Math.hypot(e[0] - b[0], e[1] - b[1]) / 4));
            for (let q = 0; q < m; q++) C.push([cr(a[0], b[0], e[0], d[0], q / m), cr(a[1], b[1], e[1], d[1], q / m)]); }
          C.push(L[L.length - 1]);
          const sec = C.map((p, k) => { const a = C[Math.max(0, k - 1)], b = C[Math.min(C.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; let lo = 1e9;
            for (let q = 0; q < 14; q++) { const o = (q & 1 ? -1 : 1) * ((q + 1) >> 1) * 0.5, t = [p[0] + nx * o, p[1] + nz * o]; if (vrNear(t[0], t[1]).dd > 2.8) { p = t; break; } }   // (its middle at least 2.8 m from the barrier)
            for (let o = -3; o <= 3; o += 1) lo = Math.min(lo, caGround(p[0] + nx * o, p[1] + nz * o)); return { p, nx, nz, lo }; });
          sec.forEach((S, k) => { const a = sec[Math.max(0, k - 1)].lo, b = sec[Math.min(sec.length - 1, k + 1)].lo; S.y = (a + 2 * S.lo + b) / 4 + 0.32; });
          for (const S of sec) { const at = (o) => [S.p[0] + S.nx * o, S.p[1] + S.nz * o], h = (o) => caGround(...at(o)); S.e = [-1, 1].map(sd => { let o = 1.6; const mx = Math.min(3.6 + 2.2 * P2.n2(S.p[0] * 0.6 + sd * 40, S.p[1] * 0.6), 2.2 + 0.4 * Math.hypot(S.p[0] - mo[0], S.p[1] - mo[1])); while (o < mx && h(sd * o) < S.y && vrNear(...at(sd * (o + 0.3))).dd > 1) o += 0.3; return sd * o; });
            S.W = [S.e[0], S.e[0] * 0.5, 0, S.e[1] * 0.5, S.e[1]].map((o, q) => { const [x, z] = at(o); return [x, q === 0 || q === 4 ? h(o) + 0.05 : Math.max(S.y, h(o) + 0.07), z]; });
            S.B = [0, 1].map(si => { const sd = si ? 1 : -1, w1 = 0.6 + 2.2 * P2.n2(S.p[0] * 0.9 - sd * 60, S.p[1] * 0.9); return [0, 0.35, 1].map((t, q) => { const o = S.e[si] + sd * (t * w1 - (q ? 0 : 0.5)), [x, z] = at(o), gc = krGCol(x, z), f = 0.9 + 0.2 * P2.n2(x * 2, z * 2); return { p: [x, h(o) + (q === 2 ? 0.02 : 0.07), z], c: q === 0 ? [0.3 * f, 0.29 * f, 0.25 * f] : q === 1 ? [lerp(gc[0], 0.5 * f, 0.6), lerp(gc[1], 0.48 * f, 0.6), lerp(gc[2], 0.42 * f, 0.6)] : gc }; }); });
            S.ok = vrNear(...at(S.e[0])).dd > 0.5 && vrNear(...at(S.e[1])).dd > 0.5; }
          for (let k = 0; k + 1 < sec.length; k++) { const A = sec[k], B = sec[k + 1]; if (!A.ok || !B.ok) continue;
            for (let q = 0; q < 4; q++) { const v = [A.W[q], A.W[q + 1], B.W[q + 1], B.W[q]]; gw.quadUp(v[0], v[1], v[2], v[3], [wc, wc, wc, wc], v.map(uv)); }
            for (let si = 0; si < 2; si++) { for (let q = 0; q < 2; q++) { const v = [A.B[si][q], A.B[si][q + 1], B.B[si][q + 1], B.B[si][q]]; gb.quadUp(v[0].p, v[1].p, v[2].p, v[3].p, v.map(t => t.c), v.map(t => [t.p[0] / 5, -t.p[2] / 5])); }
              if (c.R() < 0.55) { const [x, , z] = A.B[si][1].p, r = 0.2 + c.R() * 0.45, f = 0.85 + c.R() * 0.25; kam(c.scen.get(x, z), x, caGround(x, z) + r * 0.2, z, r * 1.3, r * 0.8, r, c.R() * 6.3, [0.47 * f, 0.45 * f, 0.41 * f], c.R, 0.3); } }
            if (k % 3 === 0) c.exclPush(A.p[0], A.p[1], 7); } }
        // (the rocks in the bed by the bridge: OSM's natural=rock, their size from their outlines)
        for (const [x, z, a, b, h, r] of [[-623.5, -35.5, 4.6, 1.6, 0.9, 1.1], [-621.8, -35.1, 0.8, 0.7, 0.6, 0], [-620, -34.6, 2, 1.9, 1.1, 0.4], [-621.9, -36.4, 0.55, 0.5, 0.5, 0]]) kam(c.scen.get(x, z), x, caGround(x, z) + h * 0.35, z, a, h, b, r, [0.46, 0.44, 0.4], c.R, 0.25);
        const wetM = new THREE.Mesh(gb.geometry(), new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true })); wetM.receiveShadow = true; wetM.matrixAutoUpdate = false; c.root.add(wetM);
        const wm = new THREE.Mesh(gw.geometry(), API.waterMat(c.tex, { plain: true, color: 0x4a5a48, len: 0.6, amp: 0.5, refl: 0.35, land: 0.9, shal: 0, lap: 0.45, surf: 0.1 }));
        wm.name = 'rapids'; wm.receiveShadow = true; wm.matrixAutoUpdate = false; c.root.add(wm);   // (the name: js/sfx-okolje.js hears a river, the Vorotan, not a brook)
        c.out.dyn.water = c.tex.water; n++;
        const tc = [[0.58, 0.53, 0.43], [0.52, 0.47, 0.38], [0.5, 0.43, 0.34], [0.62, 0.57, 0.47]], dark = [0.07, 0.065, 0.06];
        // (a lumpy skin of travertine over rows of points [x, y, z, colour], lit smoothly, with the rocks' texture; w: the rows are rings)
        const koza = (g, R, w) => { const nC = R[0].length, F = [], N = R.map(r => r.map(() => [0, 0, 0])), at = (q) => R[q[0]][q[1]]; let up = 0;
          for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < (w ? nC : nC - 1); j++) { const j2 = (j + 1) % nC; for (const t of [[[i, j], [i, j2], [i + 1, j2]], [[i, j], [i + 1, j2], [i + 1, j]]]) {
            const [a, b, e] = t.map(at), n = [(b[1] - a[1]) * (e[2] - a[2]) - (b[2] - a[2]) * (e[1] - a[1]), (b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]), (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0])];
            up += n[1]; F.push(t); for (const q of t) for (let k = 0; k < 3; k++) N[q[0]][q[1]][k] += n[k]; } }
          const s = up < 0 ? -1 : 1, nn = (q) => N[q[0]][q[1]]; for (const r of N) for (const n of r) { const l = (Math.hypot(n[0], n[1], n[2]) || 1) * s; n[0] /= l; n[1] /= l; n[2] /= l; }
          for (const t of F) { const [a, b, e] = s > 0 ? t : [t[0], t[2], t[1]], A = at(a); g.dUV = [9.2, Math.abs(A[0] * 0.05 + A[2] * 0.03) % 1]; g.triN(A, at(b), at(e), nn(a), nn(b), nn(e), A[3], at(b)[3], at(e)[3]); } g.dUV = null; };
        // the two mouths: a dark low arch in the bank, as high as the bank behind it lets it be, facing up and down the river, the travertine heaped
        // round it on the ground; nothing within 3 m of the barrier
        for (const [m, o] of [[UP[UP.length - 1], UP[UP.length - 2]], [DN[0], DN[1]]]) {
          const l = Math.hypot(o[0] - m[0], o[1] - m[1]), ux = (o[0] - m[0]) / l, uz = (o[1] - m[1]) / l, px = -uz, pz = ux, g = c.scen.get(m[0], m[1]);
          const y0 = caGround(m[0], m[1]) - 0.4, cx = m[0] - ux * 0.6, cz = m[1] - uz * 0.6; let hb = 0; for (let q = 2; q <= 8; q += 2) hb = Math.max(hb, caGround(cx - ux * q, cz - uz * q) - y0);
          const RH = clamp(hb + 0.2, 1.0, 2.8), RW = 2.8, ctr = [cx, y0, cz], arc = (a, e, f) => [cx + px * (RW + e) * Math.cos(a) - ux * f, y0 + (RH + e) * Math.sin(a), cz + pz * (RW + e) * Math.cos(a) - uz * f], ok = (x, z) => vrNear(x, z).dd > 3;
          { const O = [[-0.25, 0.35], [0.35, 0.95], [1.2, 0.3], [2, -1.6], [2.5, -4], [3, -6.2]], J = 18, R = O.map(([e0, f0], i) => { const r = []; for (let j = 0; j <= J; j++) { const an = Math.PI * j / J, w = P2.n2(m[0] + j * 0.83 + i * 7.1, m[1] + i * 0.77), w2 = P2.n2(m[1] + j * 1.9, m[0] + i * 1.3), sa = Math.sin(an), e = e0 * (0.5 + 0.5 * sa) + (i ? 1.5 * w - 0.6 : 0.2 * w), f = f0 * (f0 < 0 ? 0.45 + 0.55 * sa : 1) + (i ? 1.3 * w2 - 0.65 : 0);
              const [x, , z] = arc(an, e, -f), h = caGround(x, z); let y = y0 + (RH + e * 0.6) * Math.sin(an) + (i ? 0.35 * (w2 - 0.5) : 0); if (i > 2) y = Math.min(y, h + [0.55, 0.2, -0.3][i - 3]); if (j === 0 || j === J || !ok(x, z)) y = Math.min(y, h - 0.3);
              const t = P2.n2(m[0] + j * 0.6 + 30, i * 0.35), k = (i ? 0.72 + 0.16 * w : 0.34), A = tc[2], B = tc[3], G = krGCol(x, z), u = [0, 0, 0.1, 0.35, 0.7, 1][i]; r.push([x, y, z, [0, 1, 2].map(q => lerp(lerp(A[q], B[q], sstep(0.25, 0.75, t)) * k, G[q], u))]); } return r; });
            for (let j = 0; j < J; j++) { g.tri(ctr, R[0][j], R[0][j + 1], dark); g.tri(ctr, R[0][j + 1], R[0][j], dark); } koza(g, R, false); }
          for (let k = 0; k < 9; k++) { const e = (c.R() < 0.5 ? -1 : 1) * (2.6 + c.R() * 4.2), f = 1.2 + c.R() * 6, x = cx + px * e - ux * f, z = cz + pz * e - uz * f, r = 0.3 + c.R() * c.R() * 0.8; if (ok(x, z)) kam(g, x, caGround(x, z) + r * 0.1, z, r * 1.5, r * 0.75, r * 1.2, c.R() * 6.3, vary(tc[(k * 7) % 4].map(v => v * 0.8), c.R, 0.05), c.R, 0.32); }
          c.exclPush(m[0], m[1], 9); n++;
        }
        // the warm springs: their deposits in little rust and cream terraces, a film of water on each step (OSM's springs by the river)
        for (const [x, z] of [[-671, 32], [-666, 325]]) { const g = c.scen.get(x, z), y0 = caGround(x, z), film = [0.55, 0.55, 0.46];
          // (each ring's radius worn in and out, the treads wet, the lips rust and cream; the last ring in the ground)
          koza(g, [[0.15, 0.5, 0], [0.95, 0.47, 0], [1.15, 0.34, 1], [1.95, 0.31, 0], [2.2, 0.17, 1], [3, 0.13, 0], [3.5, -0.08, 1]].map(([r0, h, lip], i) => { const r = []; for (let j = 0; j < 18; j++) { const an = j / 18 * 2 * Math.PI, lv = (i + 1) >> 1, w = P2.n2(x + Math.cos(an) * 1.5 + lv * 5.3, z + Math.sin(an) * 1.5), rr = r0 * (0.66 + 0.68 * w), X = x + Math.cos(an) * rr, Z = z + Math.sin(an) * rr, t = Math.min(1, r0 / 3), k = 0.93 + 0.14 * P2.n2(X * 2, Z * 2), C = i === 6 ? krGCol(X, Z) : lip ? tc[(j >> 2) % 2 ? 2 : 1] : film;
            r.push([X, lerp(y0, caGround(X, Z), t) + h, Z, i === 6 ? C : C.map(v => v * k)]); } return r; }), true);
          c.exclPush(x, z, 4); n++; }
        // by the natural bridge and along the road, where OpenStreetMap has them: the gravelled car park (its outline; a few cars, no marked bays: the map tells of none),
        // the railing over the gorge, the toilet cabin, the drinking fountain, the footpath's guidepost (blank: no words)
        // (the ground, or the verge drawn over it as far as the asphalt)
        const topY = (x, z) => { const v = vrNear(x, z), g = caGround(x, z); if (v.i < 0 || v.dd > 2.2) return g; const t = (x - T.px[v.i]) * T.nx[v.i] + (z - T.pz[v.i]) * T.nz[v.i], d = Math.abs(t); return d < T.def.halfWidth ? T.hy[v.i] - 0.03 : Math.max(g, T.hy[v.i] + c.vergeAt(v.i, t >= 0 ? 1 : -1, d)); };
        { const P = [[-677.4, 32.9], [-643.1, 47.2], [-644.5, 60.4], [-644.2, 67.9], [-647.8, 68.9], [-652.4, 65.8], [-670.3, 51.4], [-679.4, 48.6], [-687, 47.7], [-684.6, 43.5]], a = Math.atan2(14.3, 34.3), cs = Math.cos(a), sn = Math.sin(a), gp = new GB(true), ga = new GB(true);
          const Q = P.map(([x, z]) => [x * cs + z * sn, -x * sn + z * cs]), u0 = Math.min(...Q.map(q => q[0])), u1 = Math.max(...Q.map(q => q[0])), nu = Math.ceil(u1 - u0), du = (u1 - u0) / nu, XZ = (u, v) => [u * cs - v * sn, u * sn + v * cs];
          const span = (u) => { u = clamp(u, u0 + 0.01, u1 - 0.01); let lo = 1e9, hi = -1e9; Q.forEach((p, k) => { const q = Q[(k + 1) % Q.length]; if ((p[0] - u) * (q[0] - u) > 0 || p[0] === q[0]) return; const v = p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); lo = Math.min(lo, v); hi = Math.max(hi, v); }); return [lo, hi]; };   // (the outline across at u)
          // (a column every metre: its longest stretch off the road and off the height model's steep banks, the ends evened out between the columns, the rim worn into the ground)
          let col = []; for (let k = 0; k <= nu; k++) { const u = u0 + k * du, [lo, hi] = span(u); let b = [0, -1], s0 = null; const okA = (v) => { const [x, z] = XZ(u, v), n1 = vrNear(x, z), h = topY(x, z); if (n1.dd < 0.4 && Math.abs((x - T.px[n1.i]) * T.nx[n1.i] + (z - T.pz[n1.i]) * T.nz[n1.i]) < T.def.halfWidth + 0.5) return false; const [x2, z2] = XZ(u, v + 1), [x3, z3] = XZ(u + 1, v); return Math.abs(topY(x2, z2) - h) < 0.55 && Math.abs(topY(x3, z3) - h) < 0.55; };
            for (let v = lo; v <= hi + 0.01; v += 0.5) { if (okA(v)) { if (s0 === null) s0 = v; if (v - s0 > b[1] - b[0]) b = [s0, v]; } else s0 = null; } col.push([u, b[0], b[1]]); }
          col = col.map((q, k) => { let l = 0, h = 0, w = 0; for (let e = -2; e <= 2; e++) { const t = col[k + e]; if (t && t[2] > t[1]) { l += t[1]; h += t[2]; w++; } } return q[2] > q[1] && w ? [q[0], Math.max(q[1], l / w), Math.min(q[2], h / w)] : q; });
          const vt = (k, f) => { const [u, l, h] = col[k], v = lerp(l, h, f), [x, z] = XZ(u, v), rim = Math.min(v - l, h - v, k * du, (nu - k) * du), e = 0.95 + 0.1 * P2.n2(x * 1.5, z * 1.5), t = sstep(0, 1, rim), gc = krGCol(x, z); return { p: [x, topY(x, z) + 0.02 + 0.06 * t, z], c: [lerp(gc[0], 0.55 * e, t), lerp(gc[1], 0.52 * e, t), lerp(gc[2], 0.46 * e, t)] }; };
          const FR = [0, 0.05]; for (let q = 1; q < 16; q++) FR.push(0.05 + 0.9 * q / 16); FR.push(0.95, 1);
          for (let k = 0; k < nu; k++) { if (col[k][2] - col[k][1] < 1.5 || col[k + 1][2] - col[k + 1][1] < 1.5) continue; for (let m = 0; m + 1 < FR.length; m++) { const v = [vt(k, FR[m]), vt(k, FR[m + 1]), vt(k + 1, FR[m + 1]), vt(k + 1, FR[m])]; gp.quadUp(v[0].p, v[1].p, v[2].p, v[3].p, v.map(t => t.c), v.map(t => [t.p[0] / 5, -t.p[2] / 5])); }
            if (k % 3 === 0) { const [u, l, h] = col[k], [x, z] = XZ(u, (l + h) / 2); c.exclPush(x, z, (h - l) / 2 + 1.5); } }
          // the asphalt drive through it (OSM: from the road and back to it), 3.5 m wide, on the verge up to the road's asphalt; the barrier stays
          { const D = [[-653.2, 78], [-649.6, 72.5], [-647.6, 68], [-648, 60], [-651, 53], [-658, 49], [-662, 47], [-669, 45], [-676, 48], [-682.5, 54.4]], C = [], cr = (a, b, e, d, t) => 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - d) * t * t + (3 * b - a - 3 * e + d) * t * t * t);
            for (let k = 0; k + 1 < D.length; k++) for (let q = 0; q < 8; q++) C.push([0, 1].map(e => cr(D[Math.max(0, k - 1)][e], D[k][e], D[k + 1][e], D[Math.min(D.length - 1, k + 2)][e], q / 8))); C.push(D[D.length - 1]);
            const row = C.map((p, k) => { const A = C[Math.max(0, k - 1)], B = C[Math.min(C.length - 1, k + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, nz = (B[0] - A[0]) / l; return [-1.75, -1.05, -0.35, 0.35, 1.05, 1.75].map(o => { const x = p[0] + nx * o, z = p[1] + nz * o, v = vrNear(x, z), on = Math.abs((x - T.px[v.i]) * T.nx[v.i] + (z - T.pz[v.i]) * T.nz[v.i]) < T.def.halfWidth; return { p: [x, topY(x, z) + (on ? 0 : 0.13), z], k: 0.8 + 0.08 * P2.n2(x, z) }; }); });
            for (let k = 0; k + 1 < row.length; k++) for (let q = 0; q < 5; q++) { const v = [row[k][q], row[k][q + 1], row[k + 1][q + 1], row[k + 1][q]]; if (Math.max(...v.map(t => t.p[1])) - Math.min(...v.map(t => t.p[1])) < 1.2) ga.quadUp(v[0].p, v[1].p, v[2].p, v[3].p, v.map(t => [t.k, t.k, t.k * 1.02]), v.map(t => [t.p[0] / 8, -t.p[2] / 8])); } }
          // (both are graded: lit by the ground's slope over a few metres, not by every triangle of the ground under them)
          for (const G of [gp, ga]) for (let k = 0; k < G.P.length; k += 3) { const x = G.P[k], z = G.P[k + 2], h = topY(x, z), d = (a, b) => clamp(topY(x + a, z + b) - h, -0.4, 0.4), dx = (d(-4, 0) - d(4, 0)) / 8, dz = (d(0, -4) - d(0, 4)) / 8, l = Math.hypot(dx, 1, dz); G.N[k] = dx / l; G.N[k + 1] = 1 / l; G.N[k + 2] = dz / l; }
          const over = (m, k) => { m = m.clone(); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -k; return m; }, m1 = new THREE.Mesh(gp.geometry(), over(wetM.material, 2)), m2 = new THREE.Mesh(ga.geometry(), over(c.out.asphaltMat, 6)); for (const m of [m1, m2]) { m.receiveShadow = true; m.matrixAutoUpdate = false; c.root.add(m); }
          const g = c.scen.get(-664, 50), cars = [[0.9, 0.9, 0.88], [0.62, 0.6, 0.56], [0.24, 0.36, 0.5]]; let nc = 0, last = -9;   // (three cars nose to the far rim)
          for (let k = 2; k < nu - 1 && nc < 3; k++) { const [u, l, h] = col[k]; if (h - l < 6 || k - last < 5) continue; const [x, z] = XZ(u, l + 3); if (vrNear(x, z).dd < 3.5) continue; const y = [-2, 2].flatMap(e => [-1, 1].map(f => topY(...XZ(u + f, l + 3 + e)))); if (Math.max(...y) - Math.min(...y) > 0.9) continue;
            parkOn(caCar, caGround, 4.4, g, x, caGround(x, z) + 0.05, z, a + Math.PI / 2, vary(cars[nc++], c.R, 0.05)); last = k; }
          n++; }
        { const F = [[-646.5, 15.8], [-647.1, 8.4], [-647.1, -1], [-635.7, -19.6], [-632.4, -20.9], [-628.2, -25.5], [-626.7, -29.7]], st = [0.46, 0.47, 0.48]; let last = null;   // the railing: a post every ~2 m, two rails
          for (let k = 0; k + 1 < F.length; k++) { const [ax, az] = F[k], dx = F[k + 1][0] - ax, dz = F[k + 1][1] - az, m = Math.max(1, Math.round(Math.hypot(dx, dz) / 2));
            for (let q = k ? 1 : 0; q <= m; q++) { const x = ax + dx * q / m, z = az + dz * q / m, y = caGround(x, z), g = c.scen.get(x, z); box(g, x, y - 0.3, z, 0.07, 1.4, 0.07, 0, st);
              if (last) for (const h of [0.55, 1.02]) { const [lx, ly, lz] = last, L = Math.hypot(x - lx, z - lz) || 1, ox = -(z - lz) / L * 0.03, oz = (x - lx) / L * 0.03;   // (a flat bar along the slope, both faces)
                const A = [lx + ox, ly + h, lz + oz], B = [x + ox, y + h, z + oz], C = [x + ox, y + h + 0.07, z + oz], D = [lx + ox, ly + h + 0.07, lz + oz]; g.tri(A, B, C, st); g.tri(A, C, D, st); g.tri(C, B, A, st); g.tri(D, C, A, st); }
              last = [x, y, z]; } }
          n++; }
        const by = (x, z, r) => { const v = vrNear(x, z), i = v.i, sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, b = Math.max(0, 2.6 + r - v.dd); x += T.nx[i] * sd * b; z += T.nz[i] * sd * b; c.exclPush(x, z, r + 0.8); c.CR.avoid(x, z, r + 0.3); n++; return [x, z, T.hd[i], sd, c.scen.get(x, z), i]; };   // (where the map has it, or out to 2.6 m beyond the barrier, clear of the verge's bank)
        { const [x, z, hd, sd, g, i] = by(-663.8, 101.5, 1.5), y = caGround(x, z), wl = [0.72, 0.7, 0.64];   // the toilet cabin
          box(g, x, y - 0.8, z, 2.5, 3.2, 2, hd, wl, wl); box(g, x, y + 2.4, z, 2.8, 0.14, 2.3, hd, [0.42, 0.42, 0.42]); box(g, x - T.nx[i] * sd * 1.01, y + 0.1, z - T.nz[i] * sd * 1.01, 0.85, 1.95, 0.05, hd, [0.34, 0.42, 0.36]); c.CR.block(x, z, 3, 2.6, hd); }
        { const [x, z, hd, sd, g, i] = by(-1051.4, 317.4, 0.5), y = caGround(x, z), st = [0.58, 0.54, 0.48];   // the drinking fountain: a stone pillar, its spout and its basin on the road's side
          box(g, x, y - 0.3, z, 0.55, 1.4, 0.45, hd, st, [0.66, 0.62, 0.55]); box(g, x - T.nx[i] * sd * 0.45, y - 0.3, z - T.nz[i] * sd * 0.45, 0.6, 0.65, 0.5, hd, st, [0.36, 0.42, 0.42]); box(g, x - T.nx[i] * sd * 0.3, y + 0.72, z - T.nz[i] * sd * 0.3, 0.05, 0.05, 0.2, hd, [0.6, 0.6, 0.6]); }
        { const [x, z, hd, , g] = by(-645.1, 161.3, 0.3), y = caGround(x, z), wd = [0.42, 0.31, 0.2];   // the guidepost: a pole and two blank arrows
          box(g, x, y - 0.3, z, 0.1, 2.6, 0.1, hd, wd); for (const [h, t] of [[1.95, 0.3], [1.68, 2.5]]) box(g, x + Math.cos(hd + t) * 0.36, y + h, z + Math.sin(hd + t) * 0.36, 0.75, 0.17, 0.04, hd + t, [0.8, 0.72, 0.5]); }
        c.marks.bridge = [(UP[UP.length - 1][0] + DN[0][0]) / 2, (UP[UP.length - 1][1] + DN[0][1]) / 2];
        // the gorge's power lines (OSM: 220 kV and 400 kV with two circuits, four of 110 kV with one, the last without its voltage: taken as 110 kV)
        { const one = [24, 2, [15.4, 18.6, 21.8], [[-3], [3.4], [-3]]]; n += krPower(c, [[34, 2.9, [20, 25, 30], [4.4, 6, 4.4]], [40, 3.5, [22.5, 29, 35.5], [6, 8, 6]], one, one, one, one, one], 3.5); }
        return n;
      },
      // the far landmarks, in the far land's own mesh (irFar: drawn with it beyond the near land, in its haze): the monastery on its spur (OSM: the
      // churches', the buildings' and the walls' outlines; the heights an estimate), the cable car over the gorge (OSM: its line, its two stations
      // and four pylons; the pylons' height, 40 m, an estimate), two cabins on the long span
      farX: (F) => {
        const D = T.def.farDem, NX = D.nx, NZ = D.nz, P0 = F.P0, gb = new GB();
        const gH = (x, z) => { const u = Math.min(NX - 1.001, Math.max(0, (x - D.x0) / D.cell)), v = Math.min(NZ - 1.001, Math.max(0, (z - D.z0) / D.cell)), i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j;
          const h = (a, b) => P0[((j + b) * NX + i + a) * 3 + 1];   // (the far mesh's own triangles: a c b / b c d)
          return fx + fz <= 1 ? h(0, 0) + (h(1, 0) - h(0, 0)) * fx + (h(0, 1) - h(0, 0)) * fz : h(1, 1) + (h(0, 1) - h(1, 1)) * (1 - fx) + (h(1, 0) - h(1, 1)) * (1 - fz); };
        const lowOf = (pp) => Math.min(...pp.map(p => gH(p[0], p[1]))) - 2;
        const prism = (pp, h, col, roof, y0) => { y0 = y0 == null ? lowOf(pp) : y0; const y1 = y0 + h + 2, ins = [pp.reduce((s, p) => s + p[0], 0) / pp.length, y0 + h / 2, pp.reduce((s, p) => s + p[1], 0) / pp.length];
          for (let k = 0; k < pp.length; k++) { const a = pp[k], b = pp[(k + 1) % pp.length]; gb.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, ins); }
          const tri = THREE.ShapeUtils.triangulateShape(pp.map(p => new THREE.Vector2(p[0], p[1])), []);
          for (const [a, b, d] of tri) gb.triUp([pp[a][0], y1, pp[a][1]], [pp[b][0], y1, pp[b][1]], [pp[d][0], y1, pp[d][1]], [roof, roof, roof]);
          return y1; };
        const stone = [0.6, 0.55, 0.49], stone2 = [0.55, 0.5, 0.45], roofC = [0.47, 0.44, 0.41];
        const ch = [[-1284.4, 1831.3], [-1275, 1853.7], [-1286.9, 1858.6], [-1288.3, 1855.4], [-1289.5, 1852.3], [-1303.7, 1858.2], [-1305.3, 1854.4], [-1312.5, 1857.4],
          [-1314.4, 1852.8], [-1316.1, 1848.7], [-1308.2, 1845.4], [-1309.7, 1841.9]];
        const yc = prism(ch, 14, stone, roofC); cyl(gb, -1292, yc - 0.5, 1845, 4.2, 7, 8, stone, roofC); cone(gb, -1292, yc + 6.5, 1845, 4.6, 5.5, 8, roofC, roofC, 0);
        const sc = [[-1312.3, 1795.7], [-1308.7, 1800.3], [-1314.9, 1805.2], [-1318.6, 1800.6]], ys = prism(sc, 7, stone, roofC); cone(gb, -1313.6, ys, 1800.4, 3.2, 3.5, 8, roofC, roofC, 0);
        for (const pp of [[[-1331.9, 1806.3], [-1326.6, 1813.8], [-1344.4, 1825.4], [-1342.9, 1839.9], [-1340.6, 1862.2], [-1354.9, 1862.3], [-1356.6, 1841.6], [-1358.3, 1828.5], [-1356, 1823], [-1335, 1808.5]],
          [[-1337.9, 1863.6], [-1338.3, 1868.8], [-1335.4, 1870.6], [-1324.3, 1872.8], [-1324, 1863.6]], [[-1324, 1863.6], [-1317, 1863.7], [-1312.7, 1873.4], [-1321.4, 1878.8], [-1324.3, 1872.8]]]) prism(pp, 6, stone2, roofC);
        for (const L of [[[-1321.4, 1878.8], [-1292.5, 1894], [-1265.1, 1856.4]], [[-1292.9, 1812.7], [-1305.2, 1802.5], [-1310.9, 1795.2], [-1315.6, 1794.5], [-1331.9, 1806.3], [-1356, 1823], [-1358.3, 1828.5],
          [-1356.6, 1841.6], [-1355.7, 1852], [-1354.9, 1862.3], [-1340.6, 1862.2]], [[-1340.6, 1862.2], [-1340.9, 1868.5], [-1335.4, 1870.6], [-1324.3, 1872.8], [-1321.4, 1878.8]]])
          for (let k = 0; k + 1 < L.length; k++) { const a = L[k], b = L[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;   // (the walls: 8 m, 2 m thick)
            prism([[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], 8, stone2, stone); }
        // the cable car: the line from the Halidzor station by its four pylons to the Tatev station (OSM), two track ropes 8 m apart with their sag
        const ST = [[-1393.9, 1668.4], [-1379.6, 1656.3], [-1368.6, 1669.3], [-1382.9, 1681.4]], stC = [0.82, 0.81, 0.78], stR = [0.5, 0.5, 0.52], pyC = [0.78, 0.78, 0.76];
        const LN = [[2781, -2361, 8], [2757, -2337, 40], [1987, -1576, 40], [757, -392, 40], [607, -244, 40], [-1378, 1665, 8]];
        prism(ST, 9, stC, stR);
        { const [x, z] = LN[0], a = Math.atan2(LN[0][1] - LN[1][1], LN[0][0] - LN[1][0]); box(gb, x, gH(x, z) - 2, z, 18, 11, 12, a, stC, stR); }
        const top = LN.map(([x, z, h]) => gH(x, z) + h);
        for (let k = 1; k <= 4; k++) { const [x, z] = LN[k], y = gH(x, z) - 2, a = Math.atan2(LN[k + 1][1] - LN[k - 1][1], LN[k + 1][0] - LN[k - 1][0]);
          cyl(gb, x, y, z, 3.2, top[k] - y, 4, pyC, pyC, 1.1); box(gb, x, top[k] - 1.2, z, 2, 1.6, 12, a, pyC, pyC); }
        const rope = [0.3, 0.3, 0.32], cab = [0.84, 0.84, 0.82], cabR = [0.56, 0.56, 0.58];
        for (let k = 0; k + 1 < LN.length; k++) { const a = LN[k], b = LN[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, px = -uz, pz = ux;
          const ns = Math.max(1, Math.ceil(len / 120)), sag = 0.035 * len, at = (t, o) => { const x = a[0] + (b[0] - a[0]) * t + px * o, z = a[1] + (b[1] - a[1]) * t + pz * o;
            return [x, Math.max(top[k] + (top[k + 1] - top[k]) * t - sag * 4 * t * (1 - t), gH(x, z) + 25), z]; };
          for (const o of [-4, 4]) for (let s = 0; s < ns; s++) { const A = at(s / ns, o), B = at((s + 1) / ns, o), r = 0.55;   // (a three-sided rope, thick enough to be seen from far)
            for (let f = 0; f < 3; f++) { const a0 = f * TAU / 3, a1 = a0 + TAU / 3, off = (an) => [px * Math.cos(an) * r, Math.sin(an) * r, pz * Math.cos(an) * r];
              const o0 = off(a0), o1 = off(a1), ins = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
              gb.quadO([A[0] + o0[0], A[1] + o0[1], A[2] + o0[2]], [B[0] + o0[0], B[1] + o0[1], B[2] + o0[2]], [B[0] + o1[0], B[1] + o1[1], B[2] + o1[2]], [A[0] + o1[0], A[1] + o1[1], A[2] + o1[2]], rope, ins); } }
          if (k === 4) for (const [t, o] of [[0.36, -4], [0.62, 4]]) { const p = at(t, o), ang = Math.atan2(uz, ux);   // (the two cabins on the long span, passing each other)
            cyl(gb, p[0], p[1] - 4, p[2], 0.25, 4, 4, rope); box(gb, p[0], p[1] - 7.2, p[2], 5.4, 3.2, 3.2, ang, cab, cabR); }
        }
        // into the far mesh: each triangle its own corners (flat-shaded), no haze of its own at first, no rim
        const g = F.mesh.geometry, nv0 = F.P0.length / 3, add = gb.P.length / 3, P = new Float32Array((nv0 + add) * 3), C = new Float32Array((nv0 + add) * 3);
        P.set(F.P0); P.set(gb.P, nv0 * 3); C.set(g.attributes.color.array); C.set(gb.C, nv0 * 3);
        const I = Array.from(g.index.array); for (let v = 0; v < add; v++) I.push(nv0 + v);
        g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
        g.setAttribute('aHz', new THREE.BufferAttribute(new Float32Array(nv0 + add).fill(0.5), 1)); g.setIndex(I); g.computeVertexNormals(); g.setIndex(dalRedko(D, P, nv0, I));
        const rim = new Float32Array(nv0 + add); rim.set(F.rim); F.rim = rim; F.P0 = Float32Array.from(P);
        return add;
      },
    },
  };
  // the plants' kinds (krTreeGeo): h [base, + random] height (m), w [width over height, + m, + random m], c the instance's tint [r, + random,
  // g, + random, b], near: only within so many metres of the road (LOD.radius), tree: a tree (on NIZKA only the trees cast shadows), shade:
  // casts a shadow on the higher tiers
  const KS = {
    broad: { h: [7, 7], w: [0.95, 0, 0], c: [0.94, 0.12, 0.95, 0.1, 0.94], tree: true },
    pine: { h: [9, 8], w: [0.5, 0, 0], c: [0.95, 0.1, 0.97, 0.06, 0.95], tree: true },
    broadF: { tree: true },   // (the ones far from the road: krTreeGeo; their size and tint are given with each)
    shrub: { h: [1.0, 1.2], w: [0, 1.0, 1.2], c: [0.92, 0.16, 0.95, 0.1, 0.9], shade: true },
    tuft: { h: [0.35, 0.35], w: [0, 0.6, 0.5], c: [0.92, 0.18, 0.95, 0.1, 0.9], near: 70 },
    maize: { h: [1.9, 0.6], w: [0.45, 0, 0.3], c: [0.94, 0.1, 0.96, 0.08, 0.92], near: 60, shade: true },
    acacia: { h: [3.4, 3.2], w: [1.35, 0, 0.8], c: [0.94, 0.12, 0.95, 0.1, 0.94], tree: true },
    rain: { h: [10, 10], w: [0.66, 0, 0.18], c: [0.9, 0.16, 0.94, 0.12, 0.9], tree: true },   // (the rainforest's trees)
    palm: { h: [8, 9], w: [0.5, 0, 0.25], c: [0.95, 0.1, 0.97, 0.06, 0.94], tree: true },   // (coconut palms)
    fern: { h: [2.4, 3.2], w: [0.95, 0, 0.6], c: [0.92, 0.14, 0.96, 0.08, 0.9], shade: true },   // (tree ferns)
    banana: { h: [2.6, 1.6], w: [0.95, 0, 0.5], c: [0.94, 0.12, 0.97, 0.08, 0.9], near: 110, shade: true },
    cypress: { h: [8, 9], w: [0.34, 0, 0.12], c: [0.94, 0.1, 0.96, 0.08, 0.95], tree: true },   // (the highlands' cypresses: tall narrow spires)
  };
  const SCOL = [0, 0, 0];
  let PA = null;   // the footpaths (def.paths, prepared at each build): { x, z: their points, H: a hash of their segments by PAC m cells }
  const PAC = 16;
  function pathD(x, z) {   // the distance to the nearest footpath within ~PAC m (or 1e9)
    if (!PA) return 1e9;
    const L = PA.H.get(Math.floor(x / PAC) * 65536 + Math.floor(z / PAC)); if (!L) return 1e9;
    let best = 1e9;
    for (let q = 0; q < L.length; q++) { const k = L[q], ax = PA.x[k], az = PA.z[k], ux = PA.x[k + 1] - ax, uz = PA.z[k + 1] - az, ll = ux * ux + uz * uz || 1;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / ll, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = dx * dx + dz * dz; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  let LK = null;   // the look of the road being built (KR[theme])
  function krBand(A, x, z) {   // the colour of the bed at altitude A (the look's strata: a colour of its own for each band, a little wavy; darker at its foot)
    const S = LK.pal.strata, P = API.VR, u = A / S.per + (P.c2(x * 0.5, z * 0.5) - 0.5) * S.wav, k = Math.floor(u), fr = u - k, n = S.cols.length;
    const ca = S.cols[Math.floor(rpHash(k, 17) * n)], cb = S.cols[Math.floor(rpHash(k + 1, 17) * n)], t = sstep(0.8, 1, fr), sh = 0.86 + 0.18 * sstep(0, 0.7, fr);
    BCOL[0] = lerp(ca[0], cb[0], t) * sh; BCOL[1] = lerp(ca[1], cb[1], t) * sh; BCOL[2] = lerp(ca[2], cb[2], t) * sh; return BCOL;
  }
  const BCOL = [0, 0, 0];
  // the map's gullies (def.gullies, OSM's natural=gully; prepared at each build): GU: { S: their segments [ax, az, bx, bz, metres along at a, the gully's
  // length], H: a hash of them by 40 m cells }; guAt: how deep in one (x, z) lies, 1 in its bed, 0 past its 9 m wide sides and at its ends
  let GU = null;
  function guPrep(def) { GU = null; if (!def.gullies) return; GU = { S: [], H: new Map() };
    for (const p of def.gullies) { let L = 0, t = 0; for (let k = 0; k + 3 < p.length; k += 2) L += Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]);
      for (let k = 0; k + 3 < p.length; k += 2) { const q = GU.S.length; GU.S.push([p[k], p[k + 1], p[k + 2], p[k + 3], t, L]); t += Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]);
        for (let a = Math.floor((Math.min(p[k], p[k + 2]) - 10) / 40); a <= Math.floor((Math.max(p[k], p[k + 2]) + 10) / 40); a++) for (let b = Math.floor((Math.min(p[k + 1], p[k + 3]) - 10) / 40); b <= Math.floor((Math.max(p[k + 1], p[k + 3]) + 10) / 40); b++) {
          const key = a * 65536 + b; let l = GU.H.get(key); if (!l) GU.H.set(key, l = []); l.push(q); } } } }
  function guAt(x, z) { const l = GU && GU.H.get(Math.floor(x / 40) * 65536 + Math.floor(z / 40)); if (!l) return 0; let m = 0;
    for (const q of l) { const [ax, az, bx, bz, t, L] = GU.S[q], dx = bx - ax, dz = bz - az, e = Math.hypot(dx, dz) || 1, u = clamp(((x - ax) * dx + (z - az) * dz) / (e * e), 0, 1), d = Math.hypot(x - ax - dx * u, z - az - dz * u);
      if (d < 9) { const s = t + u * e; m = Math.max(m, sstep(9, 1.5, d) * sstep(0, 14, Math.min(s, L - s) + 2)); } }
    return m; }
  /* ---- the far land (irFar's 300 m grid: 12 thousand triangles in every frame, wherever the camera looks) thinned out with the distance from the road:
     squares of 600 m from 2.5 km, of 1200 m from 7 km, each a fan round its middle through every node of its edge that a finer neighbour uses (no
     cracks); the squares with the landmarks (P's corners from nv0 on) stay as they are ---- */
  function dalRedko(D, P, nv0, I0) {
    const nx = D.nx, nz = D.nz, is = new Uint8Array(nx * nz), lm = new Uint8Array(nx * nz), used = new Uint8Array(nx * nz), sq = [], J = [];
    for (let k = 0; k < I0.length && I0[k] < nv0; k += 6) is[I0[k]] = 1;   // (a cell by its first corner)
    for (let v = nv0; v < P.length / 3; v++) { const i = Math.floor((P[v * 3] - D.x0) / D.cell), j = Math.floor((P[v * 3 + 2] - D.z0) / D.cell); if (i >= 0 && j >= 0 && i < nx && j < nz) lm[j * nx + i] = 1; }
    const far = (i, j, s) => { const x = D.x0 + (i + s / 2) * D.cell, z = D.z0 + (j + s / 2) * D.cell; let m = 1e18;
      for (let q = 0; q < T.N; q += 20) { const a = x - T.px[q], b = z - T.pz[q], d = a * a + b * b; if (d < m) m = d; } return Math.sqrt(m); };
    const whole = (i, j, s) => { if (i + s >= nx || j + s >= nz) return false; for (let b = j; b < j + s; b++) for (let a = i; a < i + s; a++) if (!is[b * nx + a] || lm[b * nx + a]) return false; return true; };
    const put = (i, j, s) => { sq.push([i, j, s]); for (const [a, b] of [[i, j], [i + s, j], [i, j + s], [i + s, j + s]]) used[b * nx + a] = 1; };
    const cut = (i, j, s) => {
      if (i >= nx - 1 || j >= nz - 1) return;
      if (s === 1) { if (is[j * nx + i]) put(i, j, 1); return; }
      if (whole(i, j, s) && far(i, j, s) > (s === 4 ? 7000 : 2500)) { put(i, j, s); return; }
      const h = s / 2; cut(i, j, h); cut(i + h, j, h); cut(i, j + h, h); cut(i + h, j + h, h); };
    for (let j = 0; j < nz - 1; j += 4) for (let i = 0; i < nx - 1; i += 4) cut(i, j, 4);
    for (const [i, j, s] of sq) { const at = (a, b) => (j + b) * nx + i + a;
      if (s === 1) { J.push(at(0, 0), at(0, 1), at(1, 0), at(1, 0), at(0, 1), at(1, 1)); continue; }
      const e = []; for (let k = 0; k < s; k++) e.push(at(0, k)); for (let k = 0; k < s; k++) e.push(at(k, s));
      for (let k = s; k > 0; k--) e.push(at(s, k)); for (let k = s; k > 0; k--) e.push(at(k, 0));
      const r = e.filter((v) => used[v]), m = at(s / 2, s / 2); for (let k = 0; k < r.length; k++) J.push(m, r[k], r[(k + 1) % r.length]); }
    for (let k = 0; k < I0.length; k++) if (I0[k] >= nv0) J.push(I0[k]);
    return J;
  }

  /* ---- the ground as the satellite and the map have it: def.videz (its colours, the bare strip by the asphalt), def.rocks, def.scree ---- */
  const vzI = new Int8Array(128).fill(-1); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, k) => { vzI[c.charCodeAt(0)] = k; });
  let VZ = null, PGR = null, SKA = null, TLA = null; const TL5 = [0, 0, 0, 0, 0];
  function vzTek(s, n) { const o = new Int8Array(n).fill(-1); let p = 0, v = -1;   // (the run code: '.' and c: c + 1 empty cells, '-' and c: the last value c + 1 times more)
    for (let k = 0; k < s.length; k++) { if (s[k] === '.') p += vzI[s.charCodeAt(++k)] + 1; else if (s[k] === '-') for (let r = vzI[s.charCodeAt(++k)] + 1; r > 0; r--) o[p++] = v; else o[p++] = v = vzI[s.charCodeAt(k)]; }
    return o; }
  function vzRast(V) { const s = V.rast, q = (p) => vzI[s.charCodeAt(p)], o = [];   // the single plants by the road: x, z, height (by tiles of 64 m: i, j, how many; each one's place in whole metres, its height in 0.4 m steps)
    for (let p = 0; p < s.length;) { const x = V.x0 + q(p) * 64, z = V.z0 + q(p + 1) * 64, n = q(p + 2) * 64 + q(p + 3); p += 4; for (let k = 0; k < n; k++, p += 3) o.push(x + q(p), z + q(p + 1), 1 + 0.4 * q(p + 2)); }
    return o; }
  function videzOdpri(V) {   // def.videz unpacked (once for each track): barva(x, z, o) the ground's colour into o[0..2] (a 10 m grid by the road, 40 m farther out), kros the canopy
    if (VZ && VZ.V === V) return; const pal = []; for (let k = 0; k < V.pal.length; k += 6) pal.push([0, 2, 4].map((r, q) => +V.pal.slice(k + r, k + r + 2) / 100 * (q < 2 ? 0.79 : 0.88)));   // (as bright as the satellite saw it once the day's sun, about 1.4 and warm, falls on it)
    const odpri = (s, n) => { const t = vzTek(s, n), c = new Float32Array(n * 3).fill(-1); for (let k = 0; k < n; k++) if (t[k] >= 0) c.set(pal[t[k]], k * 3); return c; };
    const med = (c, nx, nz, x0, z0, st) => (x, z, o) => { const u = clamp((x - x0) / st, 0, nx - 1.001), v = clamp((z - z0) / st, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = (j * nx + i) * 3, m = k + nx * 3;
      for (let r = 0; r < 3; r++) o[r] = (c[k + r] * (1 - a) + c[k + 3 + r] * a) * (1 - b) + (c[m + r] * (1 - a) + c[m + 3 + r] * a) * b; };
    const [nx, nz] = V.n, B = odpri(V.tla, nx * nz), dalj = med(odpri(V.dalj, V.dn[0] * V.dn[1]), V.dn[0], V.dn[1], V.dx, V.dz, V.ds), blizu = med(B, nx, nz, V.x0, V.z0, 10), o = [0, 0, 0];
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k += 3) if (B[k] < 0) { dalj(V.x0 + i * 10, V.z0 + j * 10, o); B.set(o, k); }   // (no seam: the empty nodes from the far grid)
    const x1 = V.x0 + (nx - 1) * 10, z1 = V.z0 + (nz - 1) * 10;
    VZ = { V, barva: (x, z, r) => (x > V.x0 && z > V.z0 && x < x1 && z < z1 ? blizu : dalj)(x, z, r), kros: vzTek(V.kros, V.kn[0] * V.kn[1]), rast: vzRast(V) }; }
  function skaPrep(def) { const H = new Map(), kl = (a, b) => a * 65536 + b;   // SKA(x, z): the map's bare rock (1) and scree (2), on a 5 m grid
    for (const [L, v] of [[def.rocks, 1], [def.scree, 2]]) for (const p of L || []) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
      for (let a = Math.floor(x0 / 5); a <= Math.ceil(x1 / 5); a++) for (let b = Math.floor(z0 / 5); b <= Math.ceil(z1 / 5); b++) { const x = a * 5, z = b * 5; let c = false;
        for (let k = 0, j = p.length - 2; k < p.length; j = k, k += 2) if ((p[k + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[k]) * (z - p[k + 1]) / (p[j + 1] - p[k + 1]) + p[k]) c = !c;
        if (c) H.set(kl(a, b), (H.get(kl(a, b)) || 0) | v); } }
    SKA = (x, z) => H.get(kl(Math.round(x / 5), Math.round(z / 5))) || 0; }
  function tlaTex() {   // the ground's texture, 512 px on 10 m, three drawings in its channels (each of the mean 0.8): r dry grass in tufts, g gravel, b cracked rock
    if (TLA) return TLA; const S = 512, W = S - 1, R = rng(4177), A = [0, 1, 2].map(() => new Float32Array(S * S)), [gr, pr, sk] = A, sm = (t) => t * t * (3 - 2 * t), o = [0, 0, 0];
    const sum = (n) => { const a = new Float32Array(n * n); for (let k = 0; k < a.length; k++) a[k] = R();
      return (x, y) => { const u = x * n / S, v = y * n / S, i = Math.floor(u), j = Math.floor(v), s = sm(u - i), t = sm(v - j), p = (i + 1) % n, k = j * n, r = ((j + 1) % n) * n; return lerp(lerp(a[k + i], a[k + p], s), lerp(a[r + i], a[r + p], s), t); }; };
    const celice = (nx, ny) => { const p = new Float32Array(nx * ny * 3); for (let k = 0; k < p.length; k++) p[k] = R();   // (cells: o = how far from the crack, the cell's tone, how high in the cell)
      return (x, y) => { const u = x * nx / S, v = y * ny / S, i = Math.floor(u), j = Math.floor(v); let d1 = 99, d2 = 99;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const r = (((j + b + ny) % ny) * nx + (i + a + nx) % nx) * 3, ex = i + a + 0.1 + 0.8 * p[r] - u, ey = j + b + 0.1 + 0.8 * p[r + 1] - v, d = ex * ex + ey * ey;
          if (d < d1) { d2 = d1; d1 = d; o[1] = p[r + 2]; o[2] = ey; } else if (d < d2) d2 = d; }
        o[0] = Math.sqrt(d2) - Math.sqrt(d1); }; };
    const n8 = sum(8), n16 = sum(16), n32 = sum(32), n128 = sum(128), n256 = sum(256), C3 = [[4, 6], [9, 14], [23, 33]].map((c) => celice(...c));
    for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k++) { const b = n32(x, y), c = n128(x, y), wx = x + 26 * (n8(x, y) - 0.5) + 14 * (n16(x, y) - 0.5) + 9 * (b - 0.5) + 6 * (c - 0.5), wy = y + 26 * (n8(y, x) - 0.5) + 14 * (n16(y, x) - 0.5) + 8 * (n32(y, x) - 0.5) + 6 * (n128(y, x) - 0.5);
      gr[k] = 0.32 + 0.16 * b + 0.2 * c; pr[k] = 0.44 + 0.14 * b + 0.28 * R();
      // the rock: blocks of three sizes, each one's face leaning its own way, the cracks between them only here and there (q), over it the grain
      let v = 0.74 + 0.2 * b + 0.2 * c + 0.18 * n256(x, y); for (let f = 0; f < 3; f++) { C3[f](wx, wy); const t = o[1] * TAU, q = f === 0 ? sstep(0.25, 0.6, n16((y + 90) & W, (x + 40) & W)) : f === 1 ? sstep(0.4, 0.7, n16((x + 200) & W, (y + 77) & W)) : sstep(0.45, 0.75, n32((x + 31) & W, (y + 170) & W));
        v *= ([0.9, 0.95, 0.97][f] + [0.42, 0.4, 0.3][f] * (Math.cos(t) * 0.5 + Math.sin(t)) * o[2]) * [0.86 + 0.26 * o[1], 0.88 + 0.2 * o[1], 1][f] * (1 - [0.55, 0.4, 0.25][f] * (1 - sstep(0, [0.045, 0.06, 0.1][f], o[0])) * q); }
      sk[k] = v < 0.72 ? v : 0.72 + 0.4 * Math.tanh((v - 0.72) / 0.4); }
    for (let t = 0; t < 1700; t++) { const cx = R() * S, cy = R() * S, tone = 0.72 + 0.4 * R(), L0 = 5 + 9 * R();   // the tufts: thin blades out of one foot, lighter towards their tips
      for (let b = 9 + Math.floor(R() * 9); b > 0; b--) { const a = R() * TAU, L = L0 * (0.5 + 0.6 * R()), dx = Math.cos(a), dy = Math.sin(a), kr = (R() - 0.5) * 0.36 * L;
        for (let r = 0; r < L; r += 0.8) { const u = r / L, k = (Math.floor(cy + dy * r + dx * kr * u * u) & W) * S + (Math.floor(cx + dx * r - dy * kr * u * u) & W), v = tone * (0.55 + 0.45 * u); if (v > gr[k]) gr[k] = v; } } }
    const kamen = (r, tone) => { const cx = R() * S, cy = R() * S, m = Math.ceil(r + 1);   // the stones: small domes with a dark rim
      for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const x = Math.floor(cx) + a, y = Math.floor(cy) + b, e = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.2) / r, k = (y & W) * S + (x & W); if (e < 1) pr[k] = tone * (0.72 + 0.34 * Math.sqrt(1 - e * e)); else if (e < 1 + 1.1 / r) pr[k] *= 0.72; } };
    for (let k = 0; k < 5200; k++) kamen(0.8 + 1.4 * R(), 0.62 + 0.36 * R()); for (let k = 0; k < 900; k++) kamen(2 + 2.6 * R(), 0.6 + 0.4 * R()); for (let k = 0; k < 60; k++) kamen(5 + 3.5 * R(), 0.6 + 0.36 * R());
    for (const a of A) for (let t = 0; t < 3; t++) { let m = 0; for (let k = 0; k < a.length; k++) m += a[k]; m = 0.8 * a.length / m; for (let k = 0; k < a.length; k++) a[k] = Math.min(1, a[k] * m); }
    const c = document.createElement('canvas'); c.width = c.height = S; const x2 = c.getContext('2d'), im = x2.createImageData(S, S); for (let k = 0; k < S * S; k++) { im.data[k * 4] = gr[k] * 255; im.data[k * 4 + 1] = pr[k] * 255; im.data[k * 4 + 2] = sk[k] * 255; im.data[k * 4 + 3] = 255; } x2.putImageData(im, 0, 0);
    TLA = new THREE.CanvasTexture(c); TLA.wrapS = TLA.wrapT = THREE.RepeatWrapping; TLA.anisotropy = 4; return TLA; }
  function tlaMat() {   // the ground's material: the vertex colour is its grass and soil; attribute aTla: x how far inside bare gravel (m), y the rock's share. The edges between the
    // three follow the texture (crisp, ragged), the steep rock is drawn from the side, the sun gives the grain its relief; snow (the bright vertex colours of the winter) covers all three
    const m = new THREE.MeshLambertMaterial({ map: tlaTex(), vertexColors: true }), v3 = (c) => ({ value: new THREE.Vector3(c[0], c[1], c[2]) }), U = { tlaP: v3(LK.pal.prod.c), tlaK: v3(LK.pal.rock), tlaK2: v3(LK.pal.rock2) };
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTla;\nvarying vec2 vTla;\nvarying vec3 vTp;\nvarying vec3 vTn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTla = aTla; vTp = position; vTn = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 tlaP;\nuniform vec3 tlaK;\nuniform vec3 tlaK2;\nvarying vec2 vTla;\nvarying vec3 vTp;\nvarying vec3 vTn;').replace('#include <color_fragment>', '')
        .replace('#include <map_fragment>', `
	vec3 tT = texture2D( map, vUv ).rgb, tM = texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) ).rgb, tN = normalize( vTn ), tQ = vTp * 0.16;
	float tSt = smoothstep( 0.86, 0.62, tN.y ), tX = tN.x * tN.x / max( tN.x * tN.x + tN.z * tN.z, 1e-4 ), tE = 0.0;
	float tB = mix( tT.b, mix( texture2D( map, vec2( tQ.x + 0.37, tQ.y ) ).b, texture2D( map, vec2( tQ.z, tQ.y ) ).b, smoothstep( 0.3, 0.7, tX ) ), tSt );
	float tG = smoothstep( -0.4, 0.4, vTla.x + ( tM.g - 0.8 ) * 3.0 + ( tT.g - 0.8 ) * 1.5 );
	float tR = vTla.y < 0.01 ? 0.0 : smoothstep( 0.32, 0.6, vTla.y + ( tM.b - 0.8 ) * 1.6 + ( tB - 0.8 ) * 0.6 );
	float tW = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );
	#if NUM_DIR_LIGHTS > 0
		vec3 tL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 tO = vec2( tL.x, - tL.z ); float tOl = length( tO );
		vec3 tD = tT - texture2D( map, vUv + tO / max( tOl, 1e-3 ) * 0.004 ).rgb;
		tE = ( ( tD.r * ( 1.0 - tG ) * 0.9 + tD.g * tG * 1.5 ) * ( 1.0 - tR ) + tD.b * tR * ( 1.0 - tSt ) * 1.2 ) * min( tOl / max( tL.y, 0.2 ), 2.0 ) * ( 1.0 - 0.7 * tW );
	#endif
	vec3 tC = mix( vColor * ( 0.12 + 0.85 * tT.r ) * ( 1.01 + 0.3 * tM.r ), mix( tlaP, vColor, tW ) * tT.g * ( 1.01 + 0.3 * tM.g ), tG );
	diffuseColor.rgb *= mix( tC, mix( mix( tlaK, tlaK2, smoothstep( 0.7, 0.9, tM.r ) ), vColor, tW * 0.85 ) * tB * ( 1.0 + 0.3125 * tM.b ), tR );`)
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + tE, 0.4, 1.7 );'); };
    m.customProgramCacheKey = () => 'tatevTla'; return m; }
  function skaMat(base) {   // the scenery's material: the base's, and on what is marked a rock (uv.x = 9, uv.y its own shift; 8: the soil and grass on its top) the ground's cracked rock (tlaTex's blue), laid on along the
    // face's strongest axis, the sun giving its cracks their relief (as tlaMat's steep rock); snow (the bright vertex colours of the winter) covers it
    const m = base.clone(), ob = base.onBeforeCompile, U = { skT: { value: tlaTex() } };
    m.onBeforeCompile = (sh, r) => { if (ob) ob.call(base, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSk;\nvarying vec3 vSp;\nvarying vec3 vSn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSk = uv; vSp = position; vSn = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skT;\nvarying vec2 vSk;\nvarying vec3 vSp;\nvarying vec3 vSn;')
        .replace('#include <color_fragment>', `#include <color_fragment>
	float sK = step( abs( vSk.x - 9.0 ), 0.25 ), sG = step( abs( vSk.x - 8.0 ), 0.25 ), sE = 0.0, sY = 0.72 * length( vSn ); vec3 sN = abs( vSn ), sQ = vSp * 0.21 * ( 1.0 + 8.0 * max( vSk.x - 9.0, 0.0 ) ) + vSk.y * vec3( 3.1, 5.7, 7.3 );
	vec2 sU = sG > 0.5 ? vec2( vSp.x, - vSp.z ) * 0.1 : ( sN.y > sY ? sQ.xz : ( sN.x > sN.z ? sQ.zy : sQ.xy ) );
	vec4 sA = texture2D( skT, sU ), sD = texture2D( skT, sU * 0.23 + 0.37 ); float sB = sA.b, sM = sD.b;
	#if NUM_DIR_LIGHTS > 0
		vec3 sL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 sO = sN.y > sY ? sL.xz : ( sN.x > sN.z ? sL.zy : sL.xy );
		sE = ( sB - texture2D( skT, sU + sO * 0.007 ).b ) * 1.3 * sK;
	#endif
	sK *= 1.0 - 0.7 * smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );
	diffuseColor.rgb *= mix( mix( 1.0, ( 0.12 + 0.85 * sA.r ) * ( 1.01 + 0.3 * sD.r ), sG ), sB * ( 1.0 + 0.3125 * sM ), sK );
	if ( vSk.x > 4.5 && vSk.x < 7.5 ) { vec2 hQ = vec2( vSk.y, vSp.y );   // a house (hisa): 7 its stone walls, 6 plaster, 5 a roof of sheet metal, ribbed along the slope, here and there rusty
		if ( vSk.x > 6.5 ) diffuseColor.rgb *= mix( 1.0, 1.25 * texture2D( skT, hQ * vec2( 0.3, 0.42 ) ).b, 0.9 );
		else if ( vSk.x > 5.5 ) diffuseColor.rgb *= mix( 1.0, 1.25 * texture2D( skT, hQ * 0.16 ).g, 0.3 );
		else { float hR = ( 0.5 + 0.5 * cos( vSk.y * 31.416 ) ) * ( 1.0 - smoothstep( 30.0, 95.0, 1.0 / gl_FragCoord.w ) ), hT = 1.25 * texture2D( skT, vSp.xz * 0.11 ).r;
			diffuseColor.rgb *= ( 1.0 - 0.3 * hR ) * ( 0.96 + 0.08 * fract( floor( vSk.y / 0.9 ) * 0.618 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.12, 0.84, 0.66 ), clamp( ( hT - 1.02 ) * 3.0, 0.0, 0.6 ) ); } }`)
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + sE, 0.4, 1.7 );'); };
    m.customProgramCacheKey = () => 'tatevSkala'; return m; }
  function krSkala(x, z) {   // the rock's colour at (x, z): the satellite's two tones of it (pal.rock, pal.rock2), as the ground's bare rock has them (tlaMat)
    const C = LK.pal, P = API.VR, t = sstep(0.45, 0.8, P.c2(x * 0.9 + 30, z * 0.9)), q = 0.92 + 0.16 * P.n4(x * 2.2, z * 2.2);
    return [lerp(C.rock[0], C.rock2[0], t) * q, lerp(C.rock[1], C.rock2[1], t) * q, lerp(C.rock[2], C.rock2[2], t) * q];
  }
  function tlaT(x, z, h, ny, dd) {   // the ground at (x, z), five numbers in one shared array: the colour of its grass and soil (the satellite's, with small patches of its own), the
    // rock's share (0 to 1), how far inside bare gravel it lies (m, negative outside); ny its normal's y, dd metres past the barrier. The rock and the gravel are the material's (tlaMat)
    const P = API.VR, C = LK.pal, S = C.skala, o = TL5, lc4 = vrLCf(x, z, 4); VZ.barva(x, z, o);
    const ze = clamp((o[1] - o[0] + 0.005) / 0.055, 0, 1), e = Math.max(0, o[1] - o[0]); o[0] += 0.5 * e; o[2] -= 0.1 * e; for (let r = 0; r < 3; r++) o[r] = lerp(o[r], C.dry[r] * 0.92, 0.25 * ze); o[0] *= 1 - 0.09 * ze; o[1] *= 1 - 0.02 * ze; o[2] *= 1 + 0.09 * ze;   // (ze: 0 the dry grassland, 1 the closed wood, whose ground between the crowns is drier than the satellite's mean of both)
    const t0 = 1 + (P.n4(x, z) - 0.5) * 0.24 + (P.c5(x * 1.3, z * 1.3) - 0.5) * 0.2, mix = (c, t) => { if (t > 0) for (let r = 0; r < 3; r++) o[r] = lerp(o[r], c[r], t); };
    for (let r = 0; r < 3; r++) o[r] *= t0; mix(C.dry, sstep(0.5, 0.85, P.c1(x, z)) * 0.16); mix(C.soil, sstep(0.66, 0.88, P.c2(x, z)) * 0.2); mix(C.built, vrLCf(x, z, 3) * 0.3);
    const up = sstep(S.ny[0], S.ny[1], ny), n = 0.5 * P.c5(x * 1.7 + 40, z * 1.7) + 0.32 * P.n4(x * 0.9, z * 0.9 + 60) + 0.18 * P.c2(x, z + 200), m = SKA(x, z);
    let K = Math.max(sstep(0.72 - 0.1 * ze, 0.5 - 0.06 * ze, ny), up * sstep(0.62 - 0.34 * up, 0.74 - 0.3 * up, n) * (0.35 + 0.65 * lc4) * (1 - 0.85 * ze)), V = -5;
    if (m & 1) K = Math.max(K, 0.3 + 0.7 * n); if (m & 2) V = Math.max(V, 0.6 + (n - 0.5) * 4);
    const g = GU ? guAt(x, z) * sstep(3, 9, dd) : 0; if (g > 0) { K = Math.max(K, sstep(0.15, 0.6, g + (n - 0.5) * 0.5) * 0.7); V = Math.max(V, (g - 0.72) * 6); }   // (the gullies: bare sides, gravel in the bed)
    const pd = pathD(x, z); if (pd < 4) V = Math.max(V, 0.7 - pd);
    if (dd < 12) { const r = vrNear(x, z); if (r && r.i >= 0) V = Math.max(V, PGR[r.lat > 0 ? 1 : 0][r.i] - Math.abs(r.lat)); }
    o[3] = K; o[4] = V; return o;
  }
  const tla3 = (c) => { const C = LK.pal, k = sstep(0.32, 0.6, c[3]), v = sstep(-0.4, 0.4, c[4]); return [0, 1, 2].map(r => lerp(lerp(c[r], C.prod.c[r], v), C.rock[r], k)); };   // (as the material shows it: for the small things that take the ground's colour)
  function krCol(x, z, h, ny, dd) { return tla3(tlaT(x, z, h, ny, dd)); }
  function tlaG(x, z) {   // the five at (x, z) as the terrain mesh has them, between its vertices (as caGCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), c = tlaT(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / Math.hypot(nx, 1, nz), G.dd[jj * G.nx + ii]);
      for (let k = 0; k < 5; k++) o[k] += c[k] * w; }
    return o;
  }
  function krGCol(x, z) { return tla3(tlaG(x, z)); }
  /* ---- the terrain's 100 m tiles, coloured by krCol: 5 m cells by the road (10 m in the outer ring, st 2); from 38 m off it the cells whose ground,
     colour and rock are nearly those of one flat square are joined to squares of 10 m and 20 m (the ground was the largest part of every frame):
     tlaPlosca one tile's vertices, tlaKvadrati its squares into LV (every cell's square's side, in cells), tlaGeo its mesh, each larger square a fan
     through the corners of its smaller neighbours (no cracks) ---- */
  function tlaPlosca(ti, tj, st) {
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), tl = new Float32Array(n * n * 2), dd = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      dd[k] = G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)];
      const c = tlaT(x, z, h, ny, dd[k]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; tl[k * 2] = c[4]; tl[k * 2 + 1] = c[3];
    }
    if (st === 1) {   // (no cracks against the outer ring's 10 m cells)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? caTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    return { st, m, n, i0, j0, pos, nor, col, uv, tl, dd };
  }
  function tlaKvadrati(t, LV, keep) {
    const { st, n, i0, j0, pos, col, tl, dd } = t, NX = API.VR.G.nx;
    const flat = (x, y, w) => {   // is the ground of the square of w cells at (x, y) nearly its two triangles'?
      const e = w / st, p = (y / st) * n + x / st, q = p + e, c = p + e * n, d = c + e; let near = 1e9;
      for (let v = 0; v <= e; v++) for (let u = 0; u <= e; u++) near = Math.min(near, dd[p + v * n + u]);
      if (near < 38) return false;
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) if (keep[(j0 + y + v) * NX + i0 + x + u]) return false;
      const eH = 0.004 * near, eC = near < 100 ? 0.05 : 0.08, eK = near < 100 ? 0.25 : 0.4;
      for (let v = 0; v <= e; v++) for (let u = 0; u <= e; u++) {
        const a = u / e, b = v / e, k = p + v * n + u, W = a + b <= 1 ? [1 - a - b, a, b, 0] : [0, 1 - b, 1 - a, a + b - 1], off = (A, s, r) => Math.abs(A[k * s + r] - W[0] * A[p * s + r] - W[1] * A[q * s + r] - W[2] * A[c * s + r] - W[3] * A[d * s + r]);
        if (off(pos, 3, 1) > eH || off(col, 3, 0) > eC || off(col, 3, 1) > eC || off(col, 3, 2) > eC || off(tl, 2, 0) > eK || off(tl, 2, 1) > eK) return false; }
      return true; };
    const put = (x, y, w) => { for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) LV[(j0 + y + v) * NX + i0 + x + u] = w; };
    for (let y = 0; y < VRT; y += 4) for (let x = 0; x < VRT; x += 4) {
      if (flat(x, y, 4)) { put(x, y, 4); continue; }
      for (const [u, v] of [[0, 0], [2, 0], [0, 2], [2, 2]]) put(x + u, y + v, 2);
      if (st === 1) for (const [u, v] of [[0, 0], [2, 0], [0, 2], [2, 2]]) if (!flat(x + u, y + v, 2)) for (let q = 0; q < 4; q++) put(x + u + (q & 1), y + v + (q >> 1), 1); }
  }
  function tlaGeo(t, LV) {
    const { st, n, i0, j0 } = t, G = API.VR.G, J = [], at = (x, y) => (y / st) * n + x / st;
    const cor = (i, j, r) => { if (i < 0 || j < 0 || i >= G.nx || j >= G.nz) return false; const w = LV[j * G.nx + i]; return w > 0 && r % w === 0; };   // (is the edge's node r a corner of the square with the cell (i, j)?)
    for (let y = 0; y < VRT; y += st) for (let x = 0; x < VRT; x += st) {
      const w = LV[(j0 + y) * G.nx + i0 + x], i = i0 + x, j = j0 + y; if (x % w || y % w) continue;
      const p = at(x, y), q = at(x + w, y), c = at(x, y + w), d = at(x + w, y + w), r = [p];
      const side = (hor, o, f, fw) => { for (let k = st; k < w; k += st) { const e = fw ? k : w - k, a = hor ? i + e : j + e; if (hor ? cor(a - 1, o, a) || cor(a, o, a) : cor(o, a - 1, a) || cor(o, a, a)) r.push(f(e)); } };
      if (w > st) side(false, i - 1, (e) => at(x, y + e), true); r.push(c);
      if (w > st) side(true, j + w, (e) => at(x + e, y + w), true); r.push(d);
      if (w > st) side(false, i + w, (e) => at(x + w, y + e), false); r.push(q);
      if (w > st) side(true, j - 1, (e) => at(x + e, y), false);
      if (r.length === 4) { J.push(p, c, q, q, c, d); continue; }
      const o = at(x + w / 2, y + w / 2); for (let k = 0; k < r.length; k++) J.push(o, r[k], r[(k + 1) % r.length]); }
    const mp = new Int32Array(n * n).fill(-1), old = []; for (let k = 0; k < J.length; k++) { const v = J[k]; if (mp[v] < 0) { mp[v] = old.length; old.push(v); } J[k] = mp[v]; }   // (only the vertices in use)
    const g = new THREE.BufferGeometry(), put = (nm, A, sz) => { const B = new Float32Array(old.length * sz); old.forEach((v, k) => { for (let r = 0; r < sz; r++) B[k * sz + r] = A[v * sz + r]; }); g.setAttribute(nm, new THREE.BufferAttribute(B, sz)); };
    put('position', t.pos, 3); put('normal', t.nor, 3); put('color', t.col, 3); put('uv', t.uv, 2); put('aTla', t.tl, 2); g.setIndex(new THREE.BufferAttribute(new Uint16Array(J), 1));
    g.computeBoundingSphere(); return g;
  }
  let kATex = null, kAKey = '', kA2Tex = null, kA2Key = '';   // (the board atlases, made once and reused while the same road is built again)
  function krAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): the start, the finish, CP1-CP4 with the altitude, the board at the finish, the race's banner
    const W = LK.words, key = LK.seed + '|' + cps.join('|') + '|' + finA; if (kATex && kAKey === key) return kATex;
    if (kATex) kATex.dispose(); kAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt(W.start, 512, 68, 96, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(232, 142, 560, 100); txt(W.finish, 512, 196, 88, '#111', 530);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = W.cp[0]; x.fillRect(0, y, 1024, 128); x.fillStyle = W.cp[1]; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, W.cp[1], 520); });
    x.fillStyle = W.finBg; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#eef0e6'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt(W.fin, 512, 812, 58, '#f2f4ea', 900); txt(finA, 512, 862, 46, '#f2f4ea', 900);
    x.fillStyle = W.ban[0]; x.fillRect(0, 896, 1024, 128); x.fillStyle = W.ban[1]; x.fillRect(0, 956, 1024, 8);
    txt(W.title, 512, 930, 52, '#fff', 980); txt(W.sub, 512, 994, 44, W.ban[1], 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (kATex = t);
  }
  function krAtlas2() {   // the small signs: cells 30-31 the chevrons (white on red, pointing the way the road turns), cells 28-29 the viewpoint's board (a
    // picture of the hills and the valley, no words); rows 4-7, the place boards (LK.boards, two a row, 512 x 128)
    if (kA2Tex && kA2Key === LK.seed) return kA2Tex;
    if (kA2Tex) kA2Tex.dispose(); kA2Key = LK.seed;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[30, 1], [31, -1]]) {
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#c8261c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); }
    }
    { const x0 = 512, y0 = 384, W = 256, H = 128;   // the viewpoint's board: the sky, the hills in green, the valley, the road's line in red
      x.fillStyle = '#6b4a22'; x.fillRect(x0, y0, W, H); x.fillStyle = '#dfe9ee'; x.fillRect(x0 + 8, y0 + 8, W - 16, H - 16);
      for (const [cx, hw, hh, col] of [[60, 70, 62, '#7d9a5a'], [150, 80, 78, '#5f7f46'], [222, 52, 50, '#6f8d50']]) { x.fillStyle = col; x.beginPath(); x.moveTo(x0 + cx - hw, y0 + 112); x.lineTo(x0 + cx, y0 + 112 - hh); x.lineTo(x0 + cx + hw, y0 + 112); x.closePath(); x.fill(); }
      x.fillStyle = '#8a7a5a'; x.fillRect(x0 + 8, y0 + 108, W - 16, 12);
      x.strokeStyle = '#c8261c'; x.lineWidth = 4; x.beginPath(); x.moveTo(x0 + 30, y0 + 104); x.lineTo(x0 + 70, y0 + 80); x.lineTo(x0 + 110, y0 + 92); x.lineTo(x0 + 150, y0 + 64); x.lineTo(x0 + 186, y0 + 76); x.lineTo(x0 + 230, y0 + 52); x.stroke();
      x.fillStyle = '#f7d116'; x.beginPath(); x.arc(x0 + 186, y0 + 76, 6, 0, TAU); x.fill(); }
    for (let k = 0; k < Math.min(28, LK.hpNum || 0); k++) { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128;   // (LK.hpNum: the hairpins' numbers, cells 0-27, white with a red edge)
      x.save(); x.translate(x0, y0); x.scale(1, 0.7); x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, 128, 183); x.strokeStyle = '#c8261c'; x.lineWidth = 5; x.strokeRect(5, 5, 118, 173); txt(String(k + 1), 64, 94, 118, '#16181c', 112); x.restore(); }   // (drawn squashed to 0.7 high: the cell is shown on a 1.4 x 2 m board)
    LK.boards.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2f0ea', L = n.split('\n');
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#c8261c' : '#f2f2ee'; x.lineWidth = warn ? 12 : 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      if (L.length > 1) { txt(L[0], x0 + 256, y0 + 46, 44, warn ? '#16181c' : '#f2f2ee', 460); txt(L[1], x0 + 256, y0 + 92, 36, warn ? '#16181c' : '#f2f2ee', 460); }   // (two lines: the local script over the Latin)
      else txt(n, x0 + 256, y0 + 66, 52, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (kA2Tex = t);
  }
  let kCTex = null;
  function krConcTex() {   // the concrete road (lines.concrete: Banaue's) in place of the asphalt: its slabs light grey, a fine grain, faint stains and a few
    // hairline cracks, a joint across it every 4 m (the road's uv: a repeat every 8 m along v); made once and kept, as the boards' atlases
    if (kCTex) return kCTex;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(8642);
    x.fillStyle = '#bebbb2'; x.fillRect(0, 0, S, S);
    for (let q = 0; q < 7000; q++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.07)'; x.fillRect(r() * S, r() * S, 1 + r() * 1.5, 1 + r() * 1.5); }
    for (let q = 0; q < 16; q++) { x.fillStyle = r() < 0.7 ? 'rgba(46,42,36,0.06)' : 'rgba(255,255,255,0.06)'; x.beginPath(); x.ellipse(r() * S, r() * S, 10 + r() * 34, 6 + r() * 20, r() * 3, 0, TAU); x.fill(); }
    x.strokeStyle = 'rgba(52,49,44,0.45)'; x.lineWidth = 1;
    for (let q = 0; q < 5; q++) { let px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 30; py += (r() - 0.3) * 14; x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = 'rgba(48,46,42,0.8)'; for (const v of [0, S / 2]) x.fillRect(0, v, S, 2);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (kCTex = t);
  }
  let LIS = null;
  function listTex() {   // the crowns' leaves, 256 px on 2.2 m: r their tone (the mean 0.75; the lower ones darker, dark gaps between them), g how high in the crown they lie (0 in the gaps)
    if (LIS) return LIS; const S = 256, W = S - 1, R = rng(911), r = new Float32Array(S * S).fill(0.3), g = new Float32Array(S * S), n = 2600;
    for (let t = 0; t < n; t++) { const cx = R() * S, cy = R() * S, a = R() * TAU, ca = Math.cos(a), sa = Math.sin(a), L = 3.4 + 4.4 * R(), B = L * (0.42 + 0.2 * R()), u = t / n, v = (0.48 + 0.5 * u) * (0.84 + 0.32 * R()), m = Math.ceil(L);
      for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const p = (x * ca + y * sa) / L, q = Math.abs(y * ca - x * sa) / B, e = p * p + q * q; if (e >= 1) continue; const k = (Math.floor(cy + y) & W) * S + (Math.floor(cx + x) & W); r[k] = v * (1.04 - 0.16 * q - (q < 0.14 ? 0.07 : 0)); g[k] = 0.25 + 0.75 * u; } }
    let m = 0; for (let k = 0; k < r.length; k++) m += r[k]; m = 0.75 * r.length / m;
    const c = document.createElement('canvas'); c.width = c.height = S; const x2 = c.getContext('2d'), im = x2.createImageData(S, S); for (let k = 0; k < S * S; k++) { im.data[k * 4] = Math.min(255, r[k] * m * 255); im.data[k * 4 + 1] = g[k] * 255; im.data[k * 4 + 3] = 255; } x2.putImageData(im, 0, 0);
    LIS = new THREE.CanvasTexture(c); LIS.wrapS = LIS.wrapT = THREE.RepeatWrapping; LIS.anisotropy = 2; return LIS; }
  function listMat(cut, deblo) {   // the crowns' material (ouCutMat's fade by the car kept): leaves over the soft balls, in the plant's own metres, the balls' edges ragged (the rim lets
    // through where the leaves are thin); deblo: the unit plant has a trunk (left plain)
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), f = m.onBeforeCompile, U = { lisT: { value: listTex() } };
    m.onBeforeCompile = (sh) => { f(sh); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying vec3 vLn;\nvarying vec2 vLf;').replace('#include <project_vertex>', `#include <project_vertex>
	vLf = vec2( dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) ), ${deblo ? '( length( position.xz ) < 0.07 && position.y < 0.5 ) ? 0.0 : 1.0' : '1.0'} );
	#ifdef USE_INSTANCING
		vLp = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; vLn = mat3( instanceMatrix ) * normal;
	#else
		vLp = position; vLn = normal;
	#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lisT;\nvarying vec3 vLp;\nvarying vec3 vLn;\nvarying vec2 vLf;').replace('#include <color_fragment>', `#include <color_fragment>
	vec3 lA = abs( vLn ); vec2 lT = texture2D( lisT, ( lA.y > max( lA.x, lA.z ) ? vLp.xz : ( lA.x > lA.z ? vLp.zy : vLp.xy ) ) * 0.45 ).rg;
	if ( vLf.y > 0.5 ) { if ( lT.g < ( 1.0 - smoothstep( 0.16, 0.7, vLf.x ) ) * 0.92 ) discard; diffuseColor.rgb *= ( 0.1 + 1.2 * lT.r ) * mix( 0.6, 1.0, smoothstep( -0.8, 0.45, normalize( vLn ).y ) ) * ( 0.64 + 0.48 * texture2D( lisT, vLp.xz * 0.11 + vLp.y * 0.07 ).r ); }`); };
    m.customProgramCacheKey = () => 'tatevList' + (deblo ? 1 : 0); return m; }
  const LSE = {};
  function listSenca(deblo) {   // the crowns' shadow: the same ragged rim towards the sun as listMat's towards the eye, else the few-sided balls lie on the road as polygons (the shadow
    // pass draws the back faces, its normalMatrix is the eye's: the normal is turned here)
    if (LSE[deblo]) return LSE[deblo]; const m = LSE[deblo] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), U = { lisT: { value: listTex() } };
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying vec3 vLn;\nvarying vec2 vLf;').replace('#include <project_vertex>', `#include <project_vertex>
	#ifdef USE_INSTANCING
		vLp = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; vLn = mat3( instanceMatrix ) * normal;
	#else
		vLp = position; vLn = normal;
	#endif
	vLf = vec2( abs( normalize( mat3( modelViewMatrix ) * vLn ).z ), ${deblo ? '( length( position.xz ) < 0.07 && position.y < 0.5 ) ? 0.0 : 1.0' : '1.0'} );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lisT;\nvarying vec3 vLp;\nvarying vec3 vLn;\nvarying vec2 vLf;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
	vec3 lA = abs( vLn ); if ( vLf.y > 0.5 && texture2D( lisT, ( lA.y > max( lA.x, lA.z ) ? vLp.xz : ( lA.x > lA.z ? vLp.zy : vLp.xy ) ) * 0.36 ).g < mix( 0.96, 0.5, smoothstep( 0.16, 0.9, vLf.x ) ) ) discard;`); };   // (never quite closed: flecks of sun under the crown)
    m.customProgramCacheKey = () => 'tatevListS' + (deblo ? 1 : 0); return m; }
  let TRV = null;
  function travTex() {   // a tuft of dry grass seen from the side, 256 x 128 px (0.9 x 0.45 m): some ninety blades from a dark foot, a dozen seed heads; the colour goes on under the clear pixels
    if (TRV) return TRV; const W = 256, H = 128, R = rng(317), D = new Uint8Array(W * H * 4); for (let k = 0; k < W * H; k++) { const v = 105 + 130 * Math.floor(k / W) / H; D[k * 4] = D[k * 4 + 1] = D[k * 4 + 2] = v; }
    const pika = (x, y, r, v) => { for (let b = Math.max(0, Math.floor(y - r)); b <= Math.min(H - 1, y + r); b++) for (let a = Math.max(0, Math.floor(x - r)); a <= Math.min(W - 1, x + r); a++) { const d = Math.hypot(a - x, b - y); if (d > r + 0.5) continue; const k = (b * W + a) * 4, al = clamp(r + 0.5 - d, 0, 1) * 255; if (al < D[k + 3] * 0.6) continue; D[k] = D[k + 1] = D[k + 2] = v * 255; D[k + 3] = Math.max(D[k + 3], al); } };
    for (let t = 0; t < 92; t++) { const q = (R() + R() + R()) / 1.5 - 1, x0 = W / 2 + q * 84, h = H * (0.5 + 0.46 * R()) * (1 - 0.4 * q * q), le = q * 46 + (R() - 0.5) * 46, w = 1 + 1.1 * R(), to = (0.74 + 0.26 * R()) * (0.7 + 0.3 * t / 92), n = Math.ceil(h * 1.5);
      for (let k = 0; k <= n; k++) { const u = k / n; pika(x0 + le * u * u, h * u * (1 - 0.12 * Math.abs(le) / 60 * u), w * (1 - 0.7 * u), to * (0.55 + 0.45 * Math.min(1, u * 1.5))); }
      if (t % 8 === 3) for (let k = 0; k < 9; k++) pika(x0 + le * (1 + k * 0.012), Math.min(H - 3, h * 0.95 + k), 1.9 - Math.abs(k - 4) * 0.25, 0.96 * to + 0.04); }
    TRV = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); TRV.generateMipmaps = true; TRV.minFilter = THREE.LinearMipmapLinearFilter; TRV.magFilter = THREE.LinearFilter; TRV.anisotropy = 2; TRV.needsUpdate = true; return TRV; }
  function travMat(cut) {   // the tufts' material: cards seen from both sides, both lit from above
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, map: travTex(), alphaTest: 0.34, side: THREE.DoubleSide }), cut), f = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => { f(sh); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront'); };
    m.customProgramCacheKey = () => 'tatevTrava'; return m; }
  function krTreeGeo(kind) {   // unit plants (height 1; the instances scale and tint them): broad a broadleaved tree (a short trunk, a round crown of
    // a few blobs), pine (a tall trunk, tiers of dark needles), shrub (a rounded mound), tuft (a tuft of grass, straw-tipped blades), maize (a
    // clump of four stalks with long drooping leaves and the tassels on top), cypress (a tall narrow spire)
    const g = new GB(kind === 'tuft'), R = rng(1980 + kind.length * 7 + kind.charCodeAt(0)), rs = API.ROCK_SMOOTH, frond = (cx, cy, cz, a, L, lift, droop, w, col, tip) => {
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz * w, pz = ux * w, m = [cx + ux * L * 0.55, cy + lift, cz + uz * L * 0.55], e = [cx + ux * L, cy + lift - droop, cz + uz * L];
      const b = [cx, cy, cz], l1 = [m[0] + px, m[1], m[2] + pz], r1 = [m[0] - px, m[1], m[2] - pz], up = [cx, cy + 1, cz], dn = [cx, cy - 1, cz];
      g.triO(b, l1, m, col, dn, col, col); g.triO(b, m, l1, col, up, col, col); g.triO(b, m, r1, col, dn, col, col); g.triO(b, r1, m, col, up, col, col);
      g.triO(l1, e, m, col, dn, tip, col); g.triO(l1, m, e, col, up, col, tip); g.triO(m, e, r1, col, dn, tip, col); g.triO(m, r1, e, col, up, col, tip); };
    if (kind === 'broad') {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.03, 0.42, 4, [0.27, 0.3, 0.19], null, 0.022);   // (the bark's colour allows for the crown's tint)
      const cs = [[0.26, 0.38, 0.18], [0.3, 0.42, 0.2], [0.24, 0.35, 0.17]];
      ico(g, 0, 0.62, 0, 0.3, 0.9, cs[0], R, 0.3); ico(g, 0.2, 0.52, 0.1, 0.22, 0.85, cs[1], R, 0.3); ico(g, -0.18, 0.55, -0.12, 0.22, 0.9, cs[2], R, 0.3); ico(g, 0.03, 0.8, 0.04, 0.18, 0.8, cs[1], R, 0.3);
    } else if (kind === 'broadF') {   // (a broadleaved tree far from the road: the same outline from two blobs; a bush there is its crown alone, the trunk in the ground)
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.03, 0.42, 3, [0.27, 0.3, 0.19], null, 0.022);
      ico(g, 0.07, 0.62, 0.04, 0.33, 0.9, [0.26, 0.38, 0.18], R, 0.34); ico(g, -0.17, 0.65, -0.1, 0.25, 0.95, [0.28, 0.4, 0.19], R, 0.34);
    } else if (kind === 'pine') {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.022, 0.4, 4, [0.38, 0.3, 0.24], null, 0.014);
      cone(g, 0, 0.22, 0, 0.26, 0.42, 6, [0.17, 0.27, 0.15], [0.2, 0.31, 0.17], 0); cone(g, 0, 0.45, 0, 0.2, 0.36, 6, [0.19, 0.3, 0.16], [0.22, 0.33, 0.18], 0); cone(g, 0, 0.66, 0, 0.13, 0.34, 6, [0.2, 0.32, 0.17], [0.24, 0.35, 0.19], 0);
    } else if (kind === 'shrub') {
      API.ROCK_SMOOTH = true; ico(g, 0, 0.42, 0, 0.52, 0.8, [0.3, 0.4, 0.2], R, 0.4); ico(g, 0.28, 0.32, 0.16, 0.32, 0.85, [0.35, 0.44, 0.22], R, 0.4); ico(g, -0.24, 0.3, -0.18, 0.3, 0.8, [0.27, 0.36, 0.19], R, 0.4);
    } else if (kind === 'tuft') {
      const n = [0, 1, 0], c0 = [0.6, 0.56, 0.41], c1 = [0.74, 0.68, 0.5];   // three crossed cards of the grass texture, their tops leaning out, lit as the ground under them
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI + 0.2, x = Math.cos(a) * 0.5, y = Math.sin(a) * 0.5, sg = k % 2 ? -1 : 1, lx = -y * 0.34 * sg, ly = x * 0.34 * sg, A = [-x, 0, -y], B = [x, 0, y], C = [x + lx, 1, y + ly], D = [-x + lx, 1, -y + ly];
        g.triN(A, B, C, n, n, n, c0, c0, c1, [0, 0], [1, 0], [1, 1]); g.triN(A, C, D, n, n, n, c0, c1, c1, [0, 0], [1, 1], [0, 1]); }
    } else if (kind === 'acacia') {   // (an umbrella thorn: a short trunk forking low into a few limbs, a wide flat crown of flattened blobs)
      API.ROCK_SMOOTH = true; const bk = [0.38, 0.32, 0.26], cs = [[0.36, 0.4, 0.22], [0.41, 0.44, 0.25], [0.33, 0.37, 0.2]];
      cyl(g, 0, -0.02, 0, 0.035, 0.34, 4, bk, null, 0.026);
      for (const [a, d] of [[0.3, 0.2], [2.4, 0.17], [4.3, 0.19]]) cyl(g, Math.cos(a) * d * 0.45, 0.28, Math.sin(a) * d * 0.45, 0.02, 0.48, 4, bk, null, 0.013);
      ico(g, 0, 0.8, 0, 0.44, 0.24, cs[0], R, 0.25); ico(g, 0.24, 0.76, 0.12, 0.25, 0.3, cs[1], R, 0.3); ico(g, -0.22, 0.77, -0.14, 0.27, 0.28, cs[2], R, 0.3); ico(g, 0.04, 0.87, -0.22, 0.21, 0.3, cs[1], R, 0.3);
    } else if (kind === 'maize') {
      const sc = [0.42, 0.52, 0.22], lc = [[0.36, 0.5, 0.2], [0.42, 0.55, 0.24]], tp = [0.62, 0.6, 0.34], ts = [0.78, 0.68, 0.4];
      for (let q = 0; q < 4; q++) { const a0 = q / 4 * TAU + R() * 0.8, r0 = 0.12 + R() * 0.16, cx = Math.cos(a0) * r0, cz = Math.sin(a0) * r0, h = 0.82 + R() * 0.18;
        cyl(g, cx, 0, cz, 0.012, h, 3, sc, null, 0.008);
        for (let k = 0; k < 3; k++) { const a = a0 + k * 2.3 + R() * 0.6; frond(cx, h * (0.32 + k * 0.17), cz, a, 0.28 + R() * 0.1, 0.06, 0.16, 0.03, lc[k % 2], tp); }
        frond(cx, h, cz, R() * TAU, 0.07, 0.1, -0.02, 0.012, ts, ts); }
    } else if (kind === 'rain') {   // (a rainforest tree: a tall straight pale trunk, two limbs, a broad flattened crown of a few blobs high up)
      API.ROCK_SMOOTH = true; const bk = [0.56, 0.53, 0.47], cs = [[0.2, 0.33, 0.14], [0.25, 0.38, 0.17], [0.18, 0.3, 0.13], [0.28, 0.41, 0.19]];
      cyl(g, 0, -0.02, 0, 0.026, 0.68, 5, bk, null, 0.016);
      cyl(g, 0.06, 0.5, 0.02, 0.012, 0.22, 4, bk, null, 0.008); cyl(g, -0.05, 0.52, -0.03, 0.012, 0.2, 4, bk, null, 0.008);
      ico(g, 0, 0.8, 0, 0.36, 0.42, cs[0], R, 0.3); ico(g, 0.24, 0.74, 0.08, 0.24, 0.5, cs[1], R, 0.3); ico(g, -0.22, 0.75, -0.1, 0.25, 0.48, cs[2], R, 0.3); ico(g, 0.06, 0.9, -0.2, 0.2, 0.5, cs[3], R, 0.3);
    } else if (kind === 'palm') {   // (a coconut palm: a slender trunk leaning a little and curving up, a crown of long arching fronds, its nuts)
      API.ROCK_SMOOTH = true; const bk = [0.55, 0.5, 0.42], fc = [[0.3, 0.45, 0.17], [0.35, 0.49, 0.2]], ft = [0.5, 0.52, 0.26];
      cyl(g, 0, -0.02, 0, 0.03, 0.34, 5, bk, null, 0.026); cyl(g, 0.05, 0.31, 0, 0.026, 0.32, 5, bk, null, 0.023); cyl(g, 0.12, 0.6, 0, 0.023, 0.33, 5, bk, null, 0.02);
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R() * 0.4; frond(0.16, 0.92, 0, a, 0.62 + R() * 0.14, 0.05, 0.16 + R() * 0.08, 0.06, fc[k % 2], ft); }
      ico(g, 0.16, 0.89, 0, 0.05, 1, [0.4, 0.34, 0.18], R, 0.2);
    } else if (kind === 'fern') {   // (a tree fern: a thin dark trunk, a rosette of long fronds arching out from its top)
      API.ROCK_SMOOTH = true; const bk = [0.3, 0.25, 0.19], fc = [[0.3, 0.5, 0.18], [0.36, 0.55, 0.21]], ft = [0.42, 0.56, 0.24];
      cyl(g, 0, -0.02, 0, 0.05, 0.62, 4, bk, null, 0.04);
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + R() * 0.3; frond(0, 0.6, 0, a, 0.5 + R() * 0.1, 0.16, 0.34, 0.08, fc[k % 2], ft); }
    } else if (kind === 'cypress') {   // (a cypress: a short trunk, a tall narrow spire of dark blue-green in two tiers, the upper a little turned)
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.022, 0.16, 4, [0.36, 0.29, 0.23], null, 0.016);
      cone(g, 0, 0.08, 0, 0.32, 0.6, 7, [0.17, 0.28, 0.19], [0.2, 0.31, 0.21], 0); cone(g, 0, 0.4, 0, 0.24, 0.6, 7, [0.18, 0.3, 0.2], [0.22, 0.34, 0.23], 0.45);
    } else if (kind === 'banana') {   // (a clump of bananas: three soft stems, each with a few long broad leaves arching out)
      const sc = [0.42, 0.5, 0.26], lc = [[0.36, 0.55, 0.2], [0.42, 0.58, 0.24]], tp = [0.5, 0.55, 0.28];
      for (let q = 0; q < 3; q++) { const a0 = q / 3 * TAU + R() * 0.8, r0 = 0.06 + R() * 0.1, cx = Math.cos(a0) * r0, cz = Math.sin(a0) * r0, h = 0.5 + R() * 0.2;
        cyl(g, cx, 0, cz, 0.04, h, 4, sc, null, 0.03);
        for (let k = 0; k < 4; k++) { const a = a0 + k * 1.6 + R() * 0.5; frond(cx, h, cz, a, 0.48 + R() * 0.1, 0.25, 0.32, 0.11, lc[k % 2], tp); } }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // the knockable roadside posts: white with a red top
  function krProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }

  function buildKratke(scene, tex, opts, look) {
    LK = look;
    const R = rng(LK.seed), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: LK.dust };
    vrPrep(); guPrep(def); skaPrep(def); videzOdpri(def.videz); if (GU) API.VR.hfix = (x, z, h, dd) => { const g = dd > 3.5 ? guAt(x, z) : 0; return g > 0 ? h - g * 5 * sstep(3.5, 15, dd) : h; };   // (the map's gullies, up to 5 m deep, only past the barrier)
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS;
    P.c1 = valueNoise2(921, 150); P.c2 = valueNoise2(922, 64); P.c3 = valueNoise2(923, 90); P.c4 = valueNoise2(924, 120); P.c5 = valueNoise2(925, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the footpaths (def.paths: [x, z, ...]): their points and a hash of their segments
    PA = null;
    { const xs = [], zs = [], H = new Map();
      for (const p of def.paths || []) { const n = p.length / 2; if (n < 2) continue; const k0 = xs.length;
        for (let k = 0; k < n; k++) { xs.push(p[2 * k]); zs.push(p[2 * k + 1]); }
        for (let k = k0; k < k0 + n - 1; k++) { const a0 = Math.floor((Math.min(xs[k], xs[k + 1]) - 2) / PAC), a1 = Math.floor((Math.max(xs[k], xs[k + 1]) + 2) / PAC), b0 = Math.floor((Math.min(zs[k], zs[k + 1]) - 2) / PAC), b1 = Math.floor((Math.max(zs[k], zs[k + 1]) + 2) / PAC);
          for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const kk = a * 65536 + b; let L = H.get(kk); if (!L) H.set(kk, L = []); L.push(k); } }
        xs.push(NaN); zs.push(NaN); }   // (a gap between two paths: the segment across it is never hashed)
      if (xs.length) PA = { x: Float32Array.from(xs), z: Float32Array.from(zs), H }; }
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees between the camera and the car fade out)
    PGR = [0, 1].map(si => { const q = def.videz.pas[si], a = new Float32Array(N);   // where the bare gravel by the asphalt ends on each side (m from the axis): as wide as the satellite has it, its edge uneven
      for (let i = 0; i < N; i++) { const f = clamp((i * T.ds - sStart) / 50, 0, q.length - 1.001), k = Math.floor(f); a[i] = Math.max(4.95, 4.9 + lerp(vzI[q.charCodeAt(k)], vzI[q.charCodeAt(k + 1)], f - k) / 4 + (P.n2(T.px[i] * 0.35 + si * 50, T.pz[i] * 0.35) - 0.5) * 0.7); }
      return a; });
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (crowds, plots, signs) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };

    /* ---- the retaining walls between the legs of the hairpins (as js/world-prelaz.js builds them): the game's road is wider than the real one
       (9 m against ~6 m), so where two legs lie close the lower one's barrier comes within a few metres of the upper one's and the climb between
       them falls in between: the terrain's 5 m grid could only draw that as a sheer face over jagged teeth. There a masonry wall stands under
       the upper verge's edge (bar + 0.42), battered 1 in 20, its foot on a level shelf at the lower leg's height; the terrain kept down to the
       shelf from under the upper verge out to the lower leg's barrier (API.caBank in caH). bk[si][i]: { p: [[offset, height above the road]
       top, foot], o1: where the shelf ends, hl: the lower leg's height } or null ---- */
    const BK = LK.bank || {}, bkReach = BK.reach || [1, 6, 12, 18], bkRatio = BK.ratio || 1.2, bkBatter = BK.batter || 0.05;   // (the look's own: Wadi Mujib's cuts in the rock)
    const BKC = 24, BKH = new Map(), bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && T.hy[n.i] < y - 4 ? n : null; };
        if (!bkReach.some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;
        let oL = -1, hl = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; break; } }
        const H = y - hl; if (oL < 0 || H / Math.max(0.5, oL - o0) < bkRatio) continue;
        const ob = Math.max(o0, Math.min(o0 + bkBatter * H, oL - 0.5)); a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, oL + 0.4), hl }; }
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;
      if (BK.konec) { const add = [];   // (the look's bank.konec: past each end of a cut the face leans back more and more until it lies in the slope between the legs, instead of ending as a step in the terrain's 5 m grid)
        for (let i = 1; i < N - 1; i++) if (a[i]) for (const d of [-1, 1]) if (!a[i + d]) for (let e = 1; e <= BK.konec; e++) { const j = i + d * e; if (j < 1 || j > N - 2 || a[j]) break;
          const bar = side > 0 ? T.br[j] : T.bl[j], o0 = bar + 0.42; let oL = -1, hl = 0;
          for (let o = o0 + 0.5; o < o0 + 26; o += 0.25) { const n = vrNear(T.px[j] + T.nx[j] * side * o, T.pz[j] + T.nz[j] * side * o); if (n.i >= 0 && Math.abs(n.i - j) * T.ds > 14 && n.dd < 0.5 && T.hy[n.i] < T.hy[j] - 0.6) { oL = o; hl = T.hy[n.i]; break; } }
          if (oL < 0) break; const H = T.hy[j] - hl, t = e / (BK.konec + 1), ob = Math.max(o0, lerp(Math.min(o0 + bkBatter * H, oL - 0.5), oL - 0.3, t));
          add.push([j, { p: [[o0, -0.08], [ob, -H - 0.45]], o1: Math.max(ob + 0.8, oL + 0.4), hl, ext: t }]); }
        for (const [j, b] of add) if (!a[j] || a[j].ext > b.ext) a[j] = b; }
      if (BK.skala) for (let i = 0; i < N; i++) if (a[i]) a[i].r = Math.min(BK.skala, Math.max(0, (a[i].o1 - 0.8 - a[i].p[1][0]) * 0.6)) * (1 - (a[i].ext || 0));   // (how far the rock may stand out of the face)
      for (let i = 0; i < N; i++) if (a[i]) { const o0 = a[i].p[0][0];
        for (const o of [o0 - 6, o0, a[i].o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    const saBank = (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC));
      if (Lq) for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (o < b.p[0][0] - (b.ext ? 1.5 : 6) || o > b.o1) continue;
        if (b.ext) { if (API.caBank.brez) continue; const y = b.hl - 0.35 + (T.hy[i] - b.hl) * clamp(1 - (o - b.p[0][0]) / Math.max(0.1, b.p[1][0] - b.p[0][0]), 0, 1); if (y < h) h = y; continue; }   // (past the end of a cut: the ground just under its leaning face)
        if (b.hl - 0.35 < h) h = b.hl - 0.35; }
      return h; };
    API.caBank = { T, f: saBank, brez: false, ext: (x, z) => { const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC)); return !!Lq && Lq.some(q => bk[q >= N ? 1 : 0][q % N].ext); } };   // (ext: an end of a cut let down into the slope near (x, z); brez: the ground read without them)

    /* ---- the level plots: the viewpoints (def.views, the look's viewAt: on the road itself in the map, so each one a terrace beside it, on the
       side the ground falls the more), the cars' park past the finish (on the side the ground lies nearer the road's height), the landmarks'
       (def.marks, below). One beside the road is tried where it is wanted, then 10, 20 and 30 m along the road either way, on the other side,
       then smaller, until the terrain can lie level all over it (padFit: caH with the plot in, the ground's ceiling under the road around and
       the banks between the legs of the hairpins never more than 0.2 m below its level, no leg of the road across it) ---- */
    const padFit = (p) => {   // how far the terrain falls short of the plot's level at most (its middle, 6 points half out, 12 round its rim); -1e9: a road across it
      P.pads.push(p); let mn = 1e9;
      for (let k = 0; k < 19; k++) { const a = k < 12 ? k * PI / 6 : k * PI / 3, f = k < 12 ? 0.97 : k < 18 ? 0.55 : 0, x = p.x + Math.cos(a) * p.r * f, z = p.z + Math.sin(a) * p.r * f;
        if (vrNear(x, z).dd < 0.3) { mn = -1e9; break; } mn = Math.min(mn, caH(x, z) - p.h); }
      P.pads.pop(); return mn; };
    const DS = [0, 10, -10, 20, -20, 30, -30];
    const plotBeside = (i0, pref, r, o0, hb, b, sideFirst, sLo, sHi) => {   // the first place that fits (sideFirst: every place on the preferred side before the other's), else the best
      let best = null;
      for (const f of [1, 0.75, 0.5]) for (let k = 0; k < 2 * DS.length; k++) {
        const d = DS[sideFirst ? k % DS.length : k >> 1], sd = (sideFirst ? k < DS.length : !(k & 1)) ? pref : -pref, s1 = i0 * T.ds + d; if (d && (s1 < sLo || s1 > sHi)) continue;
        const i = d ? T.idx(s1) : i0, rr = r * f, o = (sd > 0 ? T.br[i] : T.bl[i]) + rr + o0, p = { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r: rr, b, h: T.hy[i] - hb, i, sd }, q = padFit(p);
        if (q >= -0.2) return p; if (!best || q > best.q) best = { p, q }; }
      return best.p; };
    const views = [];
    { const VW = (def.views || []).concat((LK.viewAt || []).map(([d, r]) => { const i = T.idx(sStart + d); return [T.px[i], T.pz[i], r]; }));
      for (const [x, z, rv] of VW) { const n = vrNear(x, z); if (n.i < 0 || n.dd > (LK.viewR || 25)) continue; const i = n.i, s = i * T.ds; if (s < sStart + 20 || s > T.len - 30) continue;   // (and past the finish: Mã Pí Lèng's viewpoint)
        if (n.dd > w + 1.5 && !LK.viewR) { const pad = { x, z, r: 6, b: 8, h: T.hy[i] - 0.15, i }, q = padFit(pad); if (q < -0.2 && q > -1e8) pad.h += q; P.pads.push(pad); views.push(pad); continue; }   // (off the road: where the map has it, down to the ground's ceiling)
        const gd = (sd) => vrFar(T.px[i] + T.nx[i] * sd * 14, T.pz[i] + T.nz[i] * sd * 14) - T.hy[i];
        const pad = plotBeside(i, gd(1) < gd(-1) ? 1 : -1, rv || 5, 0.8, 0.15, 8, true, sStart + 20, T.len - 30); P.pads.push(pad); views.push(pad); } }
    const iF = T.idx(sFin + 60), gdF = (sd) => Math.abs(vrFar(T.px[iF] + T.nx[iF] * sd * 12, T.pz[iF] + T.nz[iF] * sd * 12) - T.hy[iF]);
    const padF = plotBeside(iF, gdF(1) < gdF(-1) ? 1 : -1, 12, 1, 0.25, 14, false, sFin + 25, T.len - 20); P.pads.push(padF);
    for (const p of views) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const hutAt = onSide(sStart - 5, -1, 3.2), banAt = onSide(sStart + 16, 1, 1.6), brdAt = onSide(sFin + 18, padF.sd, 3.2);   // (the timing hut, the race's banner, the board at the finish: drawn below, kept clear from here on)
    exclPush(hutAt[0], hutAt[1], 5); exclPush(banAt[0], banAt[1], 4.5); exclPush(brdAt[0], brdAt[1], 5);

    /* ---- the houses' places (def.bld [x, z, length, width, angle, height, kind]: OpenStreetMap's footprints within 450 m, generic: the game
       names none; drawn below): only where the terrain is drawn under them, at most 34 x 20 m (as the passes'); one reaching into the barrier's
       verge (the game's road is wider than the real one) pulled back from the road, up to 5 m and clear of the others, or else made shallower
       from the road's side; none with its middle on the road, nor on a slope falling more than 12 m under it; the plants, the rocks and the
       landmarks kept out of them ---- */
    const bPts = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), o = []; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) o.push([b.x + c * a * b.L / 2 - s * e * b.W / 2, b.z + s * a * b.L / 2 + c * e * b.W / 2]); return o; };   // (its corners, its edges' middles, its middle)
    const B = []; let nBldMoved = 0, nBldOut = 0;
    {
      const G = P.G, Lt = VRC * VRT;
      const clearOf = (b) => { let m = 1e9; for (const [px, pz] of bPts(b)) m = Math.min(m, vrNear(px, pz).dd); return m; };   // (the least distance beyond a barrier under it)
      const apart = (a, b) => { for (const t of [a.ang, a.ang + PI / 2, b.ang, b.ang + PI / 2]) { const ux = Math.cos(t), uz = Math.sin(t), pa = bPts(a).map(([px, pz]) => px * ux + pz * uz), pb = bPts(b).map(([px, pz]) => px * ux + pz * uz);
        if (Math.max(...pa) <= Math.min(...pb) + 0.05 || Math.max(...pb) <= Math.min(...pa) + 0.05) return true; } return false; };   // (an axis between the two footprints)
      for (const [x, z, L0, W0, ang, h0, kind, what] of def.bld || []) {   // (what 'obris': OpenStreetMap's outline of a site, tagged as a building, with its buildings mapped inside it: kept in the list, so the houses after it keep their random numbers, but not drawn)
        const ti = Math.floor((x - G.x0) / Lt), tj = Math.floor((z - G.z0) / Lt); if (ti < 0 || tj < 0 || ti >= G.ntx || tj >= G.ntz || !caTileOn(ti, tj)) continue;
        B.push({ x, z, L: Math.min(Math.max(4, L0), 34), W: Math.min(Math.max(3.5, W0), 20), ang, h0, kind: kind | 0, site: what === 'obris' }); }
      for (const b of B) {
        if (clearOf(b) >= 0.8) continue;
        const n = vrNear(b.x, b.z), i = n.i; if (i < 0) { b.out = true; continue; }
        const lat = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i], sd = lat >= 0 ? 1 : -1, ux = T.nx[i] * sd, uz = T.nz[i] * sd;
        if (Math.abs(lat) < w + 1) { b.out = true; continue; }
        let m = Object.assign({}, b), moved = 0;   // pulled back from the road
        for (let k = 0; k < 12 && moved < 5; k++) { const c0 = clearOf(m); if (c0 >= 1) break; const d = Math.min(5 - moved, Math.max(0.25, 1.1 - c0)); m.x += ux * d; m.z += uz * d; moved += d; }
        if (clearOf(m) >= 0.8 && B.every(o => o === b || o.out || apart(m, o))) { Object.assign(b, { x: m.x, z: m.z }); b.moved = true; continue; }
        const c = Math.cos(b.ang), s = Math.sin(b.ang), aL = c * ux + s * uz, aW = -s * ux + c * uz, byL = Math.abs(aL) >= Math.abs(aW), k0 = byL ? 'L' : 'W', mn = byL ? 4 : 3.5;
        const ax = byL ? [c, s] : [-s, c], sg = (byL ? aL : aW) > 0 ? 1 : -1;   // (shallower: its side across the road shortened from the road's end, the far end kept)
        m = Object.assign({}, b);
        while (clearOf(m) < 0.8 && m[k0] - 0.5 >= mn) { m[k0] -= 0.5; m.x += ax[0] * sg * 0.25; m.z += ax[1] * sg * 0.25; }
        if (clearOf(m) >= 0.8) { Object.assign(b, { x: m.x, z: m.z, L: m.L, W: m.W }); b.moved = true; } else b.out = true;
      }
      for (const b of B) {
        if (b.out) { nBldOut++; continue; }
        let lo = 1e9, hi = -1e9; for (const [px, pz] of bPts(b)) { const h = caH(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }   // (the ground's fall under it: caH, the terrain's grid not filled before the plots are all in)
        if (hi - lo > 12 || views.some(v => bPts(b).some(([px, pz]) => Math.hypot(px - v.x, pz - v.z) < v.r + 1.5))) { b.out = true; nBldOut++; continue; }   // (and none on a viewpoint's terrace)
        const { x, z, L, W, ang } = b, lw = Math.max(L, W), sw2 = Math.min(L, W), al = L >= W ? ang : ang + PI / 2, nc = Math.ceil(lw / sw2 - 1e-6);   // (circles along its long side: the plants, the rocks and the landmarks clear of it)
        for (let k = 0; k < nc; k++) { const t = nc > 1 ? -lw / 2 + sw2 / 2 + k * (lw - sw2) / (nc - 1) : 0; exclPush(x + Math.cos(al) * t, z + Math.sin(al) * t, 0.71 * sw2 + 1); }
        if (b.moved) nBldMoved++;
      }
    }

    // the landmarks' plots (def.marks, drawn below; set back to clear the barrier, the café's with its terrace on the far side): each level, a
    // little wider than the building, at the ground's height under its middle, lowered as far as the road's ceiling or a bank asks; its edge
    // blended into the slope over at most the gap to the plots before it (a later plot's edge would tilt theirs). A landmark is placed only
    // clear of all that stands before it (the plots, the gantries, the timing hut, the banner, the board at the finish, the houses, the
    // landmarks before it): none is left out once its plot is levelled
    const MK = { monument: [4.5, 5.4, 0], shrine: [2.5, 2.8, 0], museum: [7, 7.3, 0], cafe: [5.5, 6.4, 1.75], trail: [2.2, 2.6, 0] };   // [the clearance as ever, the plot's level radius, its middle that much farther out]
    const nearArch = (x, z) => [sStart, sFin].concat(T.cpS).some(s0 => { const i = T.idx(s0); return Math.hypot(x - T.px[i], z - T.pz[i]) < Math.max(T.bl[i], T.br[i]) + 6.9; });   // (the gantries' exclusions, pushed below)
    const marks = [];
    for (const [mx, mz, kind] of def.marks || []) {
      const K = MK[kind], n = vrNear(mx, mz); if (!K || n.i < 0) continue;   // (only the kinds drawn below)
      const i = n.i, sd = (mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i], r = K[0], d0 = Math.abs((mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i]);
      const o = Math.max(bar + r + 1.5, d0), x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      if (excluded(x, z) || nearArch(x, z) || marks.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 1.5)) continue;   // (the landmarks' own exclusions pushed as they are drawn)
      const cx = x + T.nx[i] * sd * K[2], cz = z + T.nz[i] * sd * K[2];
      let b = 6; for (const q of P.pads) b = Math.min(b, Math.hypot(cx - q.x, cz - q.z) - q.r - K[1] - 0.3);
      let pad = { x: cx, z: cz, r: K[1], b: Math.max(2, b), h: caH(cx, cz) }; const f = padFit(pad);
      if (f > -1e8) { if (f < -0.2) pad.h += f; P.pads.push(pad); } else pad = null;   // (a road across it: none, the building on the slope as it lies)
      marks.push({ x, z, i, sd, kind, r, pad });
    }
    out.marks = {}; if (views.length) out.marks.view = [views[0].x, views[0].z];   // (where the landmarks stand: the tests look for them)

    /* ---- terrain tiles ---- */
    let nFar = 0;
    const tMat = tlaMat();
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      const LV = new Uint8Array(G.nx * G.nz), keep = new Uint8Array(G.nx * G.nz), tiles = [];
      const line = (p) => { for (let k = 0; k + 3 < p.length; k += 2) { const l = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), q = Math.max(1, Math.ceil(l / 4));   // (under the side roads and lanes the 5 m cells they are laid on)
        for (let e = 0; e <= q; e++) { const i = Math.floor((p[k] + (p[k + 2] - p[k]) * e / q - G.x0) / VRC), j = Math.floor((p[k + 1] + (p[k + 3] - p[k + 1]) * e / q - G.z0) / VRC);
          for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (i + u >= 0 && j + v >= 0 && i + u < G.nx && j + v < G.nz) keep[(j + v) * G.nx + i + u] = 1; } } };
      for (const r of [...(def.stranske || []), ...(def.lanes || [])]) for (const p of [r, ...r]) if (Array.isArray(p) && p.length > 3 && p.every(Number.isFinite) && p !== r) line(p);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const t = tlaPlosca(ti, tj, on); tlaKvadrati(t, LV, keep); tiles.push(t);
      }
      for (const t of tiles) { const m = new THREE.Mesh(tlaGeo(t, LV), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); }
    }

    /* ---- the road: asphalt (tex.asphalt) with the look's lines (LK.lines: a dashed or solid centre line, double or single, the edge lines), a
       narrow gravel shoulder, then the verge out to a ditch past the barrier line; where the ground falls far below, the retaining wall that
       holds the road (its face out over the drop); by a leg below, the wall's coping, then the bank; on the bridges (def.bridges [from, to],
       metres after the start line: vrPrep digs the stream's gully under the longer ones) the deck out to its concrete parapets (120 m chunks,
       culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: LK.lines.concrete ? krConcTex() : tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    if (LK.lines.concrete) aMat.userData.wear = true;   // (the concrete: darker in the rain, the sun's glint on it, as the asphalt: Render applyRoad, asphaltLook)
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), gMat = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }), sMat = new THREE.MeshLambertMaterial({ map: tex.makadam, vertexColors: true });
    const addM = (g, mat, cast) => { if (g.empty) return null; const geo = g.geometry();
      if (mat === tMat) { const n = geo.attributes.position.count, a = new Float32Array(n * 2); if (g.tla) a.set(g.tla); else for (let k = 0; k < n; k++) a[k * 2] = 0.2; geo.setAttribute('aTla', new THREE.BufferAttribute(a, 2)); }   // (without its own: the side roads' shoulders, mostly gravel)
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.45, onBr = new Uint8Array(N), deck = [0.64, 0.63, 0.6];
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];   // (the deck out past its parapet, its edge beam)
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (bk[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below: the wall's coping, then the bank)
      if (gAt(bar + 0.45) < -2.6) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge)
      if (LK.gladekRob) return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.1), lift(bar + 0.45, -0.18), lift(bar + 1.15, -0.26), [bar + 1.9, gAt(bar + 1.9) + 0.03]];
      return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; };
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    // the side roads of the map (def.stranske, package E, docs/realizem/paket-e.md), for the look only, as js/world-prelaz.js lays them: the edge line opens at their
    // mouths, the wall and the posts open there, the plants and the rocks keep off their strips. drzava (from the track's name): the country whose rules for the lines
    // are known (World.cesta's CRTE); without it the mouths stay without paint. (A track without def.stranske: nothing of this, its world as it was.)
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i];   // (the drawn top: the verge, or the terrain where it lies above it)
      for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) { const o = side * d; return Math.max(lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)), caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]); }
      return -9; };
    const edgeTone = (i) => { let sd = 1; for (const u of SR.ustja) if (i * T.ds >= u[0] - T.ds && i * T.ds <= u[1] + T.ds) sd = u[2]; const o = sd * w, rl = T.rl[i];   // (the asphalt's tone at its edge on the mouth's side: shade below)
      return (0.84 - 0.07 * Math.exp(-((o - rl - 0.9) ** 2) / 0.6) - 0.07 * Math.exp(-((o - rl + 0.9) ** 2) / 0.6)) * (0.95 + 0.1 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5)); };
    const drzava = ((c) => World.cesta && World.cesta.CRTE && World.cesta.CRTE[c] ? c : null)(String(def.name || '').split(',').pop().trim());
    const SR = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: caGround, rob: vergeAt, ton: edgeTone, odprta: !!T.open, drzava: drzava || undefined, barva: drzava ? undefined : false }) : null;
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(a, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    let nStb = 0;
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SR.n; lMat.userData.crte = 1; }   // (their circles: no plant, no rock)
    let nWall = 0;
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8, kerbL = 6, LN = LK.lines;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.88 - 0.07 * Math.exp(-((o - rl - 0.9) * (o - rl - 0.9)) / 0.6) - 0.07 * Math.exp(-((o - rl + 0.9) * (o - rl + 0.9)) / 0.6); if (Math.abs(o) > w * 0.86) k -= 0.04;
        k *= 0.95 + 0.1 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5); return [k, k, k * 1.02]; };
      const wallC = LK.para.wall, copeC = LK.para.cope, dst = LK.dust;
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];   // (the ground at the verge's points: tlaT's five; by the asphalt with its dust)
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) return k < 3 ? deck : [0.52, 0.51, 0.49];
          const sl = k === 2 ? caSlope(x, z) : 0, c = k > 2 ? tlaG(x, z) : tlaT(x, z, T.hy[i] + y, 1 / Math.sqrt(1 + sl * sl), Math.max(0, o - bar)).slice();
          if (k < 2) { const t = (k ? 0.14 : 0.3) * (0.5 + P.n4(x * 2, z * 2)); for (let r = 0; r < 3; r++) c[r] = lerp(c[r], dst[r], t); c[3] = 0; }
          c[4] = k > 2 ? Math.max(c[4], PGR[si][i] - o) : PGR[si][i] - o; return c; })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      const tlaD = (g, n0, p, c) => { const a = g.tla || (g.tla = []); for (let k = n0; k < g.P.length; k += 3) { let r = 0; while (r < 3 && !(p[r][0] === g.P[k] && p[r][1] === g.P[k + 1] && p[r][2] === g.P[k + 2])) r++; a.push(c[r][4] || 0, c[r][3] || 0); } };   // (aTla: quadUp and quadO may turn a quad over, so each new vertex by the corner it came from)
      const tlaQ = (g, p, c) => { const n0 = g.P.length; g.quadUp(p[0], p[1], p[2], p[3], c, p.map(wuv)); tlaD(g, n0, p, c); };
      const fuvA = (q, p) => [q * T.ds / 5, p[1] / 5];   // (a wall's face, LK.vergeSoil: metres along the road and up the face)
      const mouth = (i, side) => !!SR && SR.ustja.some(u => u[2] === side && i * T.ds >= u[0] - 1 && i * T.ds <= u[1] + 1);
      const wallAt = (si, i) => !onBr[i] && (bk[si][i] || vp[si][i][2][1] < -2.6);
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gv = new GB(true), gw = new GB(true), gl = new GB(), gs = new GB(true);
        if (SR && LN.edge) { const cE = Math.min(c0 + 60, N - 1), ec = [LN.edge, LN.edge, LN.edge, LN.edge];   // (with side roads: the edge lines open at their mouths, then broken across them where the rules say so)
          for (const si of [0, 1]) { const o0 = si ? w - 0.45 : -(w - 0.3), o1 = si ? w - 0.3 : -(w - 0.45);
            for (const run of SR.tek(si, 2, c0, cE)) for (let k = 0; k + 1 < run.length; k++) gl.quadUp(PtF(run[k], o0, 0.036), PtF(run[k], o1, 0.036), PtF(run[k + 1], o1, 0.036), PtF(run[k + 1], o0, 0.036), ec); }
          if (drzava) for (const [f0, f1, sd] of SR.prekinjena(c0, Math.min(c0 + 60, N))) { const o0 = sd > 0 ? w - 0.45 : -(w - 0.3), o1 = sd > 0 ? w - 0.3 : -(w - 0.45);
            gl.quadUp(PtF(f0, o0, 0.036), PtF(f0, o1, 0.036), PtF(f1, o1, 0.036), PtF(f1, o0, 0.036), ec); } }
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / kerbL, s1 = j * T.ds / kerbL;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          const sm = (i + 0.5) * T.ds, pq = (a, b, col) => gl.quadUp(Pt(i, a, 0.036), Pt(i, b, 0.036), Pt(j, b, 0.036), Pt(j, a, 0.036), [col, col, col, col]);
          if (LN.edge && !SR) { pq(-(w - 0.3), -(w - 0.45), LN.edge); pq(w - 0.45, w - 0.3, LN.edge); }
          if (LN.centre && (!LN.dash || sm % (LN.dash[0] + LN.dash[1]) < LN.dash[0])) { if (LN.double) { pq(-0.21, -0.09, LN.centre); pq(0.09, 0.21, LN.centre); } else pq(-0.07, 0.07, LN.centre); }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            if (onBr[i]) gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [deck, deck, deck, deck], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);   // (the deck's own edge)
            else { const rb = (c, r) => [c[0], c[1], c[2], 0, PGR[si][r] - w]; tlaQ(gv, [Pt(i, side * w, 0.012), Pt(i, side * qi[0][0], qi[0][1]), Pt(j, side * qj[0][0], qj[0][1]), Pt(j, side * w, 0.012)], [rb(ci[0], i), ci[0], cj[0], rb(cj[0], j)]); }
            for (let k = 0; k < 4; k++) { const p = [Pt(i, side * qi[k][0], qi[k][1]), Pt(i, side * qi[k + 1][0], qi[k + 1][1]), Pt(j, side * qj[k + 1][0], qj[k + 1][1]), Pt(j, side * qj[k][0], qj[k][1])], c = [ci[k], ci[k + 1], cj[k + 1], cj[k]];
              if (onBr[i] || onBr[j]) gw.quadUp(p[0], p[1], p[2], p[3], c, p.map(wuv));
              else if (k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6) && !bk[si][i]) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si), wt = [wallC[0] * q, wallC[1] * q, wallC[2] * q], wb = [wt[0] * 0.86, wt[1] * 0.86, wt[2] * 0.86];   // (the wall's face: out, over the drop)
                gw.quadO(p[0], p[1], p[2], p[3], null, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5), [fuvA(i, p[0]), fuvA(i, p[1]), fuvA(j, p[2]), fuvA(j, p[3])], [wt, wb, wb, wt]); }
              else tlaQ(gv, p, c); }
            if (LK.vergeSoil && wallAt(si, i) && wallAt(si, j) && !mouth(i, side) && !mouth(j, side)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 61 + si), cc = [copeC[0] * q, copeC[1] * q, copeC[2] * q], o0 = qi[1][0] - 0.2, o1 = qi[1][0] + 0.13, p0 = qj[1][0] - 0.2, p1 = qj[1][0] + 0.13;   // (the wall's crown, a hand's breadth over the verge)
              gw.quadUp(Pt(i, side * o0, 0), Pt(i, side * o1, 0), Pt(j, side * p1, 0), Pt(j, side * p0, 0), [cc, cc, cc, cc], [[0, i * T.ds / 5], [0.07, i * T.ds / 5], [0.07, j * T.ds / 5], [0, j * T.ds / 5]]); }
            const bi = bk[si][i], bj = bk[si][j];   // the wall down to the leg below: its battered face from the coping to the shelf, the shelf out to the lower barrier
            if (bi && bj && !onBr[i] && !onBr[j]) { const top = (q, b2) => Pt(q, side * b2.p[0][0], b2.p[0][1]), foot = (q, b2) => Pt(q, side * b2.p[1][0], b2.p[1][1]), A = top(i, bi), B = top(j, bj), C = foot(j, bj), D = foot(i, bi);
              const q = LK.vergeSoil ? 0.95 + 0.06 * rpHash(i >> 4, 71 + si) : 0.9 + 0.14 * rpHash(i >> 1, 71 + si), wc2 = [wallC[0] * q, wallC[1] * q, wallC[2] * q], dk = [wallC[0] * 0.78 * q, wallC[1] * 0.78 * q, wallC[2] * 0.78 * q];
              if (BK.skala) {   // a rough cut in the rock (the look's bank.skala): rows 1.7 m apart, every vertex standing out of the face by its own bit (the same from both its segments), the colours of the beds, grass on the end that lies in the slope
                const inn = Pt(i, 0, -bi.p[1][1] * 0.2 - 1), hi = Math.max(A[1], B[1]), lo2 = Math.min(D[1], C[1]), lv = [1e9]; for (let y = Math.floor(hi / 1.7) * 1.7; y > lo2; y -= 1.7) if (y < hi) lv.push(y); lv.push(-1e9);
                const pt = (q2, b2, a2, d2, y) => { const t = y > 1e8 ? 0 : clamp((a2[1] - y) / Math.max(0.01, a2[1] - d2[1]), 0, 1), r = t <= 0 || t >= 1 ? 0 : b2.r * (0.55 * rpHash(q2, Math.round(y / 1.7) + 900) + 0.45 * rpHash(q2 >> 2, (Math.round(y / 1.7) >> 1) + 1700)) * sstep(0, 0.12, t) * sstep(1, 0.85, t), k = side * r;
                  return [a2[0] + (d2[0] - a2[0]) * t + T.nx[q2] * k, a2[1] + (d2[1] - a2[1]) * t, a2[2] + (d2[2] - a2[2]) * t + T.nz[q2] * k]; };
                const col = (p, q2, b2, vrh) => { const e = b2.ext ? sstep(0.3, 0.9, b2.ext) : 0, c = [0, 0, 0, (vrh ? 0.5 : 1) * (1 - e), -5]; VZ.barva(p[0], p[2], c); return c; };   // (the rock itself is the material's; the grass hangs over the upper edge)
                let u0 = pt(i, bi, A, D, 1e9), v0 = pt(j, bj, B, C, 1e9), cu = col(u0, i, bi, 1), cv = col(v0, j, bj, 1);
                for (let k = 1; k < lv.length; k++) { const u1 = pt(i, bi, A, D, lv[k]), v1 = pt(j, bj, B, C, lv[k]); if (u0[1] - u1[1] < 0.01 && v0[1] - v1[1] < 0.01) continue; const cu1 = col(u1, i, bi), cv1 = col(v1, j, bj);
                  { const p = [u0, v0, v1, u1], c = [cu, cv, cv1, cu1], n0 = gv.P.length; gv.quadO(u0, v0, v1, u1, null, inn, p.map(wuv), c); tlaD(gv, n0, p, c); } u0 = u1; v0 = v1; cu = cu1; cv = cv1; }
              } else if (BK.strata) {   // a cut in the layered rock (the look's bank.strata): the face in rows between levels 1.6 m apart, each vertex the colour of its bed
                const base = P.D.base, inn = Pt(i, 0, -bi.p[1][1] * 0.2 - 1), lv = [0], ya = A[1], yd = D[1], yb = B[1], yc = C[1], hi = Math.max(ya, yb), lo2 = Math.min(yd, yc);
                for (let y = Math.floor(hi / 1.6) * 1.6; y > lo2; y -= 1.6) if (y < hi) lv.push(y); lv.push(-1e9);
                const ptI = (y) => { const t = y < -1e8 ? 1 : clamp((ya - y) / Math.max(0.01, ya - yd), 0, 1); return [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t, A[2] + (D[2] - A[2]) * t]; };
                const ptJ = (y) => { const t = y < -1e8 ? 1 : clamp((yb - y) / Math.max(0.01, yb - yc), 0, 1); return [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t, B[2] + (C[2] - B[2]) * t]; };
                const col = (p) => krBand(p[1] + base, p[0], p[2]).map(v => v * q * 0.94), fuv = (p) => [(p[0] + p[2]) / 8, p[1] / 8];
                let pi0 = A, pj0 = B, ci0 = col(A), cj0 = col(B);
                for (let k = 1; k < lv.length; k++) { const pi1 = ptI(lv[k]), pj1 = ptJ(lv[k]), ci1 = col(pi1), cj1 = col(pj1);
                  gw.quadO(pi0, pj0, pj1, pi1, null, inn, [fuv(pi0), fuv(pj0), fuv(pj1), fuv(pi1)], [ci0, cj0, cj1, ci1]); pi0 = pi1; pj0 = pj1; ci0 = ci1; cj0 = cj1; }
              } else gw.quadO(A, B, C, D, null, Pt(i, 0, -bi.p[1][1] * 0.2 - 1), LK.vergeSoil ? [fuvA(i, A), fuvA(j, B), fuvA(j, C), fuvA(i, D)] : [wuv(A), wuv(B), [B[0] / 10, -(B[2]) / 10 + 0.4], [A[0] / 10, -(A[2]) / 10 + 0.4]], [wc2, wc2, dk, dk]);
              const E = Pt(i, side * bi.o1, -(T.hy[i] - bi.hl) - 0.32), F = Pt(j, side * bj.o1, -(T.hy[j] - bj.hl) - 0.32), c = [D, C, F, E].map(p => tlaG(p[0], p[2]));
              c[0][4] = Math.max(c[0][4], 0.3); c[1][4] = Math.max(c[1][4], 0.3); tlaQ(gv, [D, C, F, E], c); nWall++; }
          }
        }
        addM(gr, aMat); addM(gl, lMat); addM(gs, sMat); addM(gv, tMat); addM(gw, gMat);
        if (SR) { const gsr = new API.RB(true); SR.robovi(gsr, c0, Math.min(c0 + 60, N), krGCol); addM(gsr, tMat); }   // (the side roads' shoulders: the ground's colour and the verges' material)
      }
      if (SR) { const sM = aMat.clone(); for (const g of SR.asfalt(API.RB, krGCol)) { const m = addM(g, sM); if (m) m.userData.stranska = 1; } }   // (their strips: a clone of the asphalt's material)
      const gq = new GB(true), gw2 = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wht = [0.94, 0.93, 0.88];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw2.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw2, lMat);
    }

    /* ---- the village's lanes and drives (def.lanes [width, dirt, x, z, ...]: OpenStreetMap's, from the road out): a strip of concrete (dirt:
       of earth) on the ground every ~1.5 m from the asphalt's edge out to 70 m beyond the barrier: on the verge as it lies, over the ditch a
       slab from the verge's end to the ground beyond it, then on the ground (an edge that would lie on the asphalt drawn at the shoulder's
       edge instead: the mouth widens along the road); the plants, the rocks and the signs kept off the whole lane, the parapets and the posts
       open where it leaves the road (laneM: the mouths, below). One mesh, drawn over the ground (polygonOffset) ---- */
    const laneM = []; let nLane = 0;
    if ((def.lanes || []).length) {
      const gL = new GB(true), con = [0.56, 0.55, 0.52], dirtC = LK.pal.path, RL = rng(LK.seed + 80);
      const vAtQ = (q, o) => { for (let k = 0; k + 1 < q.length; k++) if (o <= q[k + 1][0]) { const t = clamp((o - q[k][0]) / Math.max(1e-3, q[k + 1][0] - q[k][0]), 0, 1); return q[k][1] + (q[k + 1][1] - q[k][1]) * t; } return q[q.length - 1][1]; };
      const edgeAt = (x, z) => {   // [x, y, z, on the road?, i, side] of one edge of the lane
        const n = vrNear(x, z), i = n.i, dd = n.dd; if (i < 0) return [x, caGround(x, z) + 0.05, z, false, -1, 0, 1e9];
        const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], o = Math.abs(lat), side = lat > 0 ? 1 : -1, q = vp[side > 0 ? 1 : 0][i], e0 = q[0][0], e1 = q[1][0], e4 = q[4][0];
        if (o < e0) { const ox = T.px[i] + T.nx[i] * side * e0, oz = T.pz[i] + T.nz[i] * side * e0; return [ox, T.hy[i] + q[0][1] + 0.05, oz, true, i, side, dd]; }
        if (o >= e4) return [x, caGround(x, z) + 0.05, z, false, i, side, dd];
        const t = clamp((o - e1) / Math.max(0.1, e4 - e1), 0, 1), slab = o > e1 ? q[1][1] + (q[4][1] - q[1][1]) * t : -1e9;
        return [x, T.hy[i] + Math.max(slab, vAtQ(q, o)) + 0.05, z, false, i, side, dd]; };
      for (const Ln of def.lanes) {
        const hw = Ln[0] / 2, c0 = Ln[1] ? dirtC : con, P0 = []; for (let k = 2; k + 1 < Ln.length; k += 2) P0.push([Ln[k], Ln[k + 1]]); if (P0.length < 2) continue;
        const S = []; for (let k = 0; k + 1 < P0.length; k++) { const [ax, az] = P0[k], [bx, bz] = P0[k + 1], d = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(d / 1.5)); for (let q = 0; q < m; q++) S.push([ax + (bx - ax) * q / m, az + (bz - az) * q / m]); }
        S.push(P0[P0.length - 1]);
        for (let k = 0; k < S.length; k += 2) exclPush(S[k][0], S[k][1], hw + 0.7);
        let prev = null;
        for (let k = 0; k < S.length; k++) {
          const [x, z] = S[k], a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, px = -(b[1] - a[1]) / dl * hw, pz = (b[0] - a[0]) / dl * hw;
          const A = edgeAt(x + px, z + pz), Bq = edgeAt(x - px, z - pz), road = A[3] && Bq[3], far = Math.min(A[6], Bq[6]) > 70;
          if (road || far) { prev = null; continue; }
          { const n = vrNear(x, z), i = n.i; if (i >= 0) { const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], si = lat > 0 ? 1 : 0;   // (across the parapets' line: a mouth)
            if (Math.abs(lat) < (si ? T.br[i] : T.bl[i]) + 2.5) laneM.push([si, i, hw]); } }
          const q = 0.93 + 0.1 * RL(), col = [c0[0] * q, c0[1] * q, c0[2] * q], cur = [A, Bq, col];
          if (prev) { const [pA, pB, pc] = prev; gL.quadUp([pA[0], pA[1], pA[2]], [pB[0], pB[1], pB[2]], [Bq[0], Bq[1], Bq[2]], [A[0], A[1], A[2]], [pc, pc, col, col], [[pA[0] / 4, -pA[2] / 4], [pB[0] / 4, -pB[2] / 4], [Bq[0] / 4, -Bq[2] / 4], [A[0] / 4, -A[2] / 4]]); nLane++; }
          prev = cur;
        }
      }
      if (!gL.empty) { const m = new THREE.Mesh(gL.geometry(), new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
        m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs; scen's UVs mark its rocks for skaMat)
    const fans = [[0.84, 0.16, 0.14], [0.95, 0.95, 0.94], [0.12, 0.26, 0.56], [0.97, 0.82, 0.1], [0.18, 0.46, 0.3], [0.5, 0.32, 0.2], [0.12, 0.14, 0.2], [0.86, 0.62, 0.42], [0.46, 0.66, 0.86], [0.7, 0.2, 0.36]];
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: () => false, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const signAt = (s, side, k, o) => { const [bx, bz, bi] = onSide(s, side, o || 1.4); if (excluded(bx, bz)) return;   // a place board on a post, facing the cars
      const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, v0, v1, u0, u1, ban2); exclPush(bx, bz, 2); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
      const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
      const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.9, 0.9, 0.88], [0.72, 0.12, 0.1], [0.62, 0.6, 0.56], [0.16, 0.16, 0.18], [0.82, 0.76, 0.62], [0.24, 0.36, 0.5], [0.95, 0.95, 0.94]];
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));

    /* ---- the houses (placed above): walls in the look's colours (LK.house), a tiled gable roof or a flat concrete one; by their kind (def.bld's
       last: 0 a house, 1 a temple, a shrine or a church, 2 a shop, a school or a hall, 3 a ruin) the temples whitewashed, taller, under a steeper gable,
       the halls a little taller under a flat roof. The walls from under the lowest ground to the highest; the people kept out of them (one
       mesh) ---- */
    let nBld = 0;
    {
      const RB = rng(LK.seed + 20), ghNone = new GB(true), HS = LK.house;
      // a house on its footprint: a stone base, plastered or bare stone walls with the eaves' shade, framed windows and a door towards the road, a low gable roof of sheet metal
      // (skaMat's uv.x: 7 stone, 6 plaster, 5 sheet metal, uv.y the metres along the wall or the ridge; 4 plain)
      const hisa = (g, x, z, L0, W0, ang0, lo, hi, H, col, kam0, str, dc, q0) => {
        const obr = W0 > L0, L = obr ? W0 : L0, W = obr ? L0 : W0, ang = ang0 + (obr ? Math.PI / 2 : 0), ca = Math.cos(ang), sa = Math.sin(ang), PW = (u, y, v) => [x + u * ca - v * sa, y, z + u * sa + v * ca];
        const inn = [x, hi + H / 2, z], sc = (c, f) => [c[0] * f, c[1] * f, c[2] * f], q = (k, m0, m1, a, b, c, d, cl) => g.quadO(a, b, c, d, cl, inn, [[k, m0], [k, m1], [k, m1], [k, m0]]);
        const gola = q0 < 0.6, K = gola ? 7 : 6, cz = gola ? sc(kam0, 1.06) : col, y1 = hi + H, r = L * W < 22 ? 0.35 : Math.min(W * 0.26, 1.9), e = 0.45, eg = 0.35, ye = y1 - r * e / (W / 2), yr = y1 + r;
        const nr = vrNear(x, z), dx = nr.i >= 0 ? T.px[nr.i] - x : 0, dz = nr.i >= 0 ? T.pz[nr.i] - z : 1, lu = dx * ca + dz * sa, lv = -dx * sa + dz * ca, dAx = Math.abs(lv) >= Math.abs(lu) ? 0 : 1, dQ = (dAx ? lu : lv) >= 0 ? 1 : -1;
        for (const [D, Hf, ax] of [[L, W / 2, 0], [W, L / 2, 1]]) for (const sd of [-1, 1]) {
          const V = (t, y, o) => (ax ? PW(sd * (Hf + o), y, t) : PW(t, y, sd * (Hf + o))), del = (k, t0, t1, a, b, o, cl) => q(k, t0, t1, V(t0, a, o), V(t1, a, o), V(t1, b, o), V(t0, b, o), cl), h = D / 2;
          del(7, -h, h, lo - 1.2, hi + 0.45, 0, kam0); del(K, -h, h, hi + 0.45, y1 - 0.35, 0, cz); del(K, -h, h, y1 - 0.35, y1, 0, sc(cz, ax ? 0.9 : 0.68));
          const fl = Math.max(1, Math.round(H / 3)), fh = H / fl, n = Math.max(1, Math.floor(D / 3.2)), sp = D / n, hw = Math.min(1.1, sp * 0.45) / 2;
          for (let f = 0; f < fl; f++) for (let k = 0; k < n; k++) { const t = -h + (k + 0.5) * sp, y = hi + f * fh + 0.95;
            if (!f && ax === dAx && sd === dQ && k === n >> 1) { del(4, t - 0.6, t + 0.6, hi, hi + 2.15, 0.03, sc(dc, 1.6)); del(4, t - 0.47, t + 0.47, hi, hi + 2.05, 0.05, dc); continue; }
            del(4, t - hw - 0.1, t + hw + 0.1, y - 0.12, y + 1.25, 0.03, [0.7, 0.68, 0.62]); del(4, t - hw, t - 0.04, y, y + 1.15, 0.05, [0.15, 0.18, 0.21]); del(4, t + 0.04, t + hw, y, y + 1.15, 0.05, [0.19, 0.22, 0.25]); }
        }
        for (const sd of [-1, 1]) { const u = L / 2 + eg, v = sd * (W / 2 + e), m = 2 * u;
          q(5, 0, m, PW(-u, ye, v), PW(u, ye, v), PW(u, yr, 0), PW(-u, yr, 0), str); q(4, 0, m, PW(-u, ye - 0.14, v), PW(u, ye - 0.14, v), PW(u, ye, v), PW(-u, ye, v), sc(str, 0.6));
          g.triO(PW(sd * L / 2, y1, -W / 2), PW(sd * L / 2, y1, W / 2), PW(sd * L / 2, yr, 0), cz, inn, cz, cz, [K, -W / 2], [K, W / 2], [K, 0]);
          for (const s2 of [-1, 1]) q(4, 0, 1, PW(sd * u, ye - 0.14, s2 * (W / 2 + e)), PW(sd * u, yr - 0.14, 0), PW(sd * u, yr, 0), PW(sd * u, ye, s2 * (W / 2 + e)), sc(str, 0.55)); }
        if (L * W > 40) { const [dimX, , dimZ] = PW(L * 0.5 * (q0 - 0.5), 0, W * 0.14); g.dUV = [9.2, q0]; box(g, dimX, yr - 0.9, dimZ, 0.55, 1.6, 0.55, ang, kam0, sc(kam0, 0.5)); g.dUV = null; }
      };
      for (const b of B) {
        if (b.out) continue;
        const gh = b.site ? ghNone : scen.get(b.x, b.z);   // (a site's outline: its random numbers drawn as a house's, its shape thrown away)
        let lo = 1e9, hi = -1e9; for (const [px, pz] of bPts(b)) { const h = caGround(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        const { x, z, L, W, ang, h0, kind } = b, tmpl = kind === 1, hall = kind === 2;
        if (kind === 3) { gh.dUV = [9.2, 0.3];   // a ruin: the footprint's broken walls of grey stone, each piece on its own ground, no roof, a doorway, fallen stones (its own random numbers: the houses' unchanged)
          const RU = rng(LK.seed + 70 + nBld), c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], th = 0.7, door = Math.floor(RU() * 2);
          [[L, 0, -1], [L, 0, 1], [W, 1, -1], [W, 1, 1]].forEach(([len, ac, sd], k) => { const n = Math.max(2, Math.round(len / 2)), d = len / n; let h = 1 + RU() * 1.2;
            for (let q = 0; q < n; q++) { h = clamp(h + (RU() - 0.5) * 1.3, 0.5, 2.5); if ((k === door && q === n >> 1) || RU() < 0.1) continue;
              const t = (q + 0.5) * d - len / 2, o = sd * ((ac ? L : W) - th) / 2, [px, pz] = ac ? at(o, t) : at(t, o), hh = q === 0 || q === n - 1 ? Math.max(h, 1.6) : h, col = vary([0.5, 0.47, 0.42], RU, 0.12);
              box(gh, px, caGround(px, pz) - 0.7, pz, d + 0.05, hh + 0.7, th, ang + (ac ? PI / 2 : 0), col, [col[0] * 1.12, col[1] * 1.12, col[2] * 1.08]); } });
          for (let q = 0; q < 6; q++) { const [px, pz] = at((RU() - 0.5) * (L + 2), (RU() - 0.5) * (W + 2)), m = 0.35 + RU() * 0.4; rock(gh, px, caGround(px, pz) + m * 0.2, pz, m, m * 0.7, m, RU() * 6.3, vary([0.52, 0.49, 0.44], RU, 0.1), RU, 0.3); }
          gh.dUV = null; CR.block(x, z, L + 1, W + 1, ang); nBld++; continue;
        }
        const col = tmpl ? vary([0.92, 0.9, 0.85], RB, 0.04) : vary(HS.cols[Math.floor(RB() * HS.cols.length)], RB, 0.05), H = h0 > 0 ? clamp(h0, 2.6, 12) : tmpl ? 5.6 : hall ? 4.2 : RB() < HS.tall && L * W > 75 && Math.min(L, W) > 6.5 ? 5.6 : 2.8;   // (two storeys only over a footprint that carries them)
        const hs = !tmpl && !hall; if (hs) hisa(gh, x, z, L, W, ang, lo, hi, H, col, vary([0.5, 0.47, 0.42], RB, 0.06), vary(HS.roofs ? HS.roofs[Math.floor(RB() * HS.roofs.length)] : HS.roof, RB, 0.05), [[0.24, 0.2, 0.17], [0.3, 0.32, 0.36], [0.36, 0.2, 0.15]][nBld % 3], Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1);
        else box(gh, x, lo - 1.2, z, L, hi - lo + H + 1.2, W, ang, col, col);
        if (!hs && HS.okna) {   // (the look's own switch: a window 1.2 x 1.3 m every ~3.5 m on each wall and floor, as World.ext.mombasaOkna lays them, and a door 1 x 2.1 m in the
          // middle of the wall that faces the road; its own random numbers for the door's colour: the houses' unchanged)
          const ca = Math.cos(ang), sa = Math.sin(ang), inn = [x, hi + H / 2, z], fl = Math.max(1, Math.round(H / 3)), fh = H / fl, PW = (u, y, v) => [x + u * ca - v * sa, y, z + u * sa + v * ca];
          const nr = vrNear(x, z), dx = nr.i >= 0 ? T.px[nr.i] - x : 0, dz = nr.i >= 0 ? T.pz[nr.i] - z : 1, lu = dx * ca + dz * sa, lv = -dx * sa + dz * ca, dAx = Math.abs(lv) >= Math.abs(lu) ? 0 : 1, dQ = (dAx ? lu : lv) >= 0 ? 1 : -1;
          const dc = [[0.24, 0.2, 0.17], [0.3, 0.32, 0.36], [0.42, 0.18, 0.14]][Math.floor(rng(LK.seed + 90 + nBld)() * 3)], glass = [0.2, 0.23, 0.27];
          for (const [D, Hf, ax] of [[L, W / 2 + 0.05, 0], [W, L / 2 + 0.05, 1]]) { const n = Math.max(1, Math.floor(D / 3.5)), sp = D / n, hw = Math.min(1.2, sp * 0.5) / 2;
            for (const q of [-1, 1]) for (let f = 0; f < fl; f++) for (let k = 0; k < n; k++) { const u = -D / 2 + (k + 0.5) * sp, V = (t, h) => (ax ? PW(q * Hf, h, t) : PW(t, h, q * Hf));
              if (!f && ax === dAx && q === dQ && k === n >> 1) { gh.quadO(V(u - 0.5, hi), V(u + 0.5, hi), V(u + 0.5, hi + 2.1), V(u - 0.5, hi + 2.1), dc, inn); continue; }
              const y = hi + f * fh + Math.min(1.0, fh - 1.7); gh.quadO(V(u - hw, y), V(u + hw, y), V(u + hw, y + 1.3), V(u - hw, y + 1.3), glass, inn); } }
        }
        if (hs) ; else if (tmpl) gable(gh, x, hi + H, z, L + 0.5, W + 0.5, tmpl ? Math.min(W * 0.6, 4) : Math.min(W * 0.42, 2.4), ang, vary(HS.roofs ? HS.roofs[Math.floor(RB() * HS.roofs.length)] : HS.roof, RB, 0.05), col);   // (the look's roofs: one of its colours each)
        else box(gh, x, hi + H, z, L + 0.3, 0.22, W + 0.3, ang, HS.flat, HS.flat);
        CR.block(x, z, L + 1, W + 1, ang); nBld++;
      }
    }

    /* ---- the start: gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
      const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
      out.dyn.lights = lights;
      const [hx, hz] = hutAt, hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut: plastered white, a flat roof (kept clear above)
      box(gh, hx, hy - 0.4, hz, 4.0, 3.1, 2.8, T.hd[i], [0.9, 0.89, 0.85], [0.58, 0.57, 0.54]); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.26, 0.3], null, true);
      CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = banAt, by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); }
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.12, 0.3, 0.56]));

    /* ---- the finish: chequered gantry, the board of the place, the cars' park with cars, people about; the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const sdP = padF.sd, [sx, sz, si] = brdAt, sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the board: on posts, leaning back (kept clear above)
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.3, 0.3, 0.3]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.3, 0.3, 0.3]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.38, 0.37, 0.35], [0.5, 0.49, 0.46]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), fq = Math.min(1, padF.r / 12);   // (two rows of four, a little towards the road: within the plot's level part, the 5 m mesh bending towards the slope round its last 3 m)
      for (let k = 0; k < 10; k++) { const a = ((k % 5) - 2) * 4.6 * fq, b = ((k < 5 ? -3.8 : 3.8) - 1) * fq * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 8; k++) { const px = padF.x + (R() - 0.5) * 22 * fq, pz = padF.z + (R() - 0.5) * 22 * fq; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }   // (people about, on the plot as it is)
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      out.marks.finish = [padF.x, padF.z];
    }

    /* ---- the viewpoints (def.views): a level terrace beside the road, a low stone wall round its outer half with a light top, a few people
       looking out; on the first a board with a picture of the hills (no words) ---- */
    {
      const st = [0.38, 0.37, 0.35], top = [0.88, 0.87, 0.83];
      views.forEach((v, kv) => {
        const g = scen.get(v.x, v.z), y = v.h, rx = v.x - T.px[v.i], rz = v.z - T.pz[v.i], rl = Math.hypot(rx, rz) || 1, oa = Math.atan2(rz / rl, rx / rl), rr = v.r;
        const at = (a, r, yy) => [v.x + Math.cos(a) * r, yy, v.z + Math.sin(a) * r];   // the wall: one curve of 16 pieces, its inner face, its outer face down onto the slope, its top
        { const fl = LK.pal.path, fe = [fl[0] * 0.9, fl[1] * 0.9, fl[2] * 0.9];   // the terrace's floor of gravel, level where the 5 m mesh bends down towards the drop round its rim, its edge down to the ground
          for (let k = 0; k < 16; k++) { const A = at(k / 16 * TAU, rr - 0.2, y + 0.04), B = at((k + 1) / 16 * TAU, rr - 0.2, y + 0.04);
            g.triO([v.x, y + 0.04, v.z], A, B, fl, [v.x, y - 5, v.z]);
            g.quadO(A, B, [B[0], Math.min(caGround(B[0], B[2]), y) - 0.3, B[2]], [A[0], Math.min(caGround(A[0], A[2]), y) - 0.3, A[2]], fe, [v.x, y + 0.04, v.z]); } }
        for (let k = 0; k < 16; k++) { const a = oa - 1.35 + 2.7 * k / 16, b = oa - 1.35 + 2.7 * (k + 1) / 16, am = (a + b) / 2, mx = v.x + Math.cos(am) * rr, mz = v.z + Math.sin(am) * rr; if (vrNear(mx, mz).dd < 1.2) continue;
          const q = 0.9 + 0.16 * rpHash(k, 91 + kv), fc = [st[0] * q, st[1] * q, st[2] * q], inn = at(am, rr, y + 0.1), lo = Math.min(caGround(mx, mz), y) - 1.2;
          g.quadO(at(a, rr - 0.25, y - 0.3), at(b, rr - 0.25, y - 0.3), at(b, rr - 0.25, y + 0.6), at(a, rr - 0.25, y + 0.6), fc, inn);
          g.quadO(at(a, rr + 0.25, lo), at(b, rr + 0.25, lo), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), fc, inn);
          g.quadO(at(a, rr - 0.25, y + 0.6), at(b, rr - 0.25, y + 0.6), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), top, inn); }
        for (let k = 0; k < 3; k++) { const a = oa + (R() - 0.5) * 1.6, d = rr - 1 - R(); const px = v.x + Math.cos(a) * d, pz = v.z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5) continue;
          crowdPut(CR, px, y + 0.05, pz, Math.cos(a), Math.sin(a), { col: fans[Math.floor(R() * fans.length)], staff: true }, 1); }   // (the view's own visitors, not the race's spectators: kept on a real road as its crew are, fewFans)
        if (kv === 0) {   // the board: on two posts at the terrace's edge by the road, facing it
          const fx = -rx / rl, fz = -rz / rl, bx = v.x + fx * (rr - 1.2), bz = v.z + fz * (rr - 1.2), ux = -fz, uz = fx;
          for (const o of [-0.75, 0.75]) box(g, bx + ux * o, y - 0.2, bz + uz * o, 0.1, 1.9, 0.1, -oa, [0.36, 0.26, 0.16]);
          bannerQ(bx, y + 0.75, bz, fx, fz, 1.8, 0.9, 1 - 4 / 8, 1 - 3 / 8, 4 / 8, 6 / 8, ban2, -0.15);
        }
      });
    }

    /* ---- the landmarks by the road (def.marks [x, z, kind]; all generic, no names or signs of their own): the memorial (a white obelisk on a
       stepped plinth of grey stone), the shrine (a small altar under a tiled roof, red pillars), the museum (a low hall with a tiled roof), the
       café (a small house with a flat roof and a terrace with a railing); each where the map has it, set back to clear the barrier ---- */
    let nMarks = 0, nBoards = 0, nKarst = 0, nLedge = 0, nX = 0, nGranite = 0;
    {
      const gm = new GB(), RM = rng(LK.seed + 40);
      for (const { x, z, i, sd, kind, r, pad } of marks) {   // (placed with their plots above, clear of all that stands before them)
        const hd = T.hd[i], c = Math.cos(hd), s = Math.sin(hd);
        const under = (L, W, v0) => { let lo = 1e9, hi = -1e9;   // the terrain mesh under a footprint (L along the road, W across, its middle v0 out): its corners, its edges' middles and its middle
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = a * L / 2, v = sd * v0 + b * W / 2, h = caGround(x + u * c - v * s, z + u * s + v * c); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          return [lo, hi]; };
        let y0 = pad ? pad.h : null;
        if (y0 == null) { let lo = 1e9, hi = -1e9; for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r], [0, 0]]) { const h = caGround(x + a * 0.7, z + b * 0.7); lo = Math.min(lo, h); hi = Math.max(hi, h); } y0 = Math.max(lo, hi - 1.6); }   // (no plot: cut into the slope, its outer edge on a footing)
        if (kind === 'monument') {   // (the plinth's top at least 0.15 m out of the ground all round, its foot under it)
          const st = [0.6, 0.6, 0.58], st2 = [0.7, 0.69, 0.66], wh = [0.92, 0.92, 0.9], [lo, hi] = under(7, 7, 0), y = Math.max(y0, hi - 0.25), yb = Math.min(y - 2.5, lo - 0.15);
          box(gm, x, yb, z, 7, y + 0.4 - yb, 7, hd, st, st2); box(gm, x, y + 0.4, z, 4.6, 0.6, 4.6, hd, st2, st2); box(gm, x, y + 1.0, z, 3, 0.6, 3, hd, st2, st2);
          box(gm, x, y + 1.6, z, 1.25, 8.4, 1.25, hd, wh, wh); cone(gm, x, y + 10.0, z, 0.9, 1.3, 4, wh, wh, hd + Math.PI / 4);
        } else if (kind === 'shrine') {
          const red = [0.66, 0.16, 0.12], roofC = [0.36, 0.3, 0.27], wall = [0.84, 0.8, 0.7], [lo, hi] = under(3.2, 3.2, 0), y = Math.max(y0, hi - 0.15), yb = Math.min(y - 2, lo - 0.15);
          box(gm, x, yb, z, 3.2, y + 0.3 - yb, 3.2, hd, [0.58, 0.58, 0.56], [0.62, 0.62, 0.6]); box(gm, x, y + 0.3, z, 1.8, 1.4, 1.4, hd, wall, wall);
          for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) box(gm, x + a * c - b * s, y + 0.3, z + a * s + b * c, 0.18, 2.0, 0.18, hd, red, red);
          gable(gm, x, y + 2.3, z, 3.4, 3.4, 1.0, hd, roofC, red);
        } else if (kind === 'trail') {   // the trailhead: the trails' map board under a little roof on two posts facing the road (generic: a blank panel, no words), stone
          // steps up from it into the forest
          const wd = [0.4, 0.28, 0.17], pn = [0.84, 0.82, 0.74], st = [0.56, 0.55, 0.52], [lo, hi] = under(2.4, 1.2, 0), y = Math.max(y0, hi - 0.2);
          for (const u of [-0.95, 0.95]) box(gm, x + u * c, lo - 0.3, z + u * s, 0.12, y - lo + 2.55, 0.12, hd, wd, wd);
          box(gm, x, y + 0.85, z, 1.95, 1.1, 0.08, hd, wd, wd); box(gm, x - T.nx[i] * sd * 0.05, y + 0.9, z - T.nz[i] * sd * 0.05, 1.75, 0.95, 0.02, hd, pn, pn);
          gable(gm, x, y + 2.2, z, 2.5, 0.95, 0.35, hd, [0.38, 0.24, 0.17], wd);
          for (let k = 0; k < 5; k++) { const v = 1.4 + k * 0.75, px = x + T.nx[i] * sd * v + c * 1.5, pz = z + T.nz[i] * sd * v + s * 1.5, gy = caGround(px, pz);
            box(gm, px, gy - 0.35, pz, 1.3, 0.47, 0.62, hd, st, [st[0] * 1.08, st[1] * 1.08, st[2] * 1.08]); }
        } else {   // the museum, the café
          const big = kind === 'museum', Lb = big ? 12 : 8, Wb = big ? 6.5 : 5.5, H = big ? 4.2 : 3.2, col = vary(big ? [0.86, 0.84, 0.78] : [0.9, 0.86, 0.72], RM, 0.04);
          const [lo, hi] = under(Lb, Wb, 0), vt = Wb / 2 + 1.8, [loT, hiT] = big ? [lo, hi] : under(Lb, 3.4, vt);
          const y = Math.max(y0, hi - 1.6, big ? -1e9 : hiT - 0.05), yb = Math.min(y - 2.2, lo - 0.15);   // (the walls' foot under the ground all round; the café's terrace out of it)
          box(gm, x, yb, z, Lb, y + H - yb, Wb, hd, col, col);
          if (big) gable(gm, x, y + H, z, Lb + 0.8, Wb + 0.8, 2.0, hd, [0.36, 0.33, 0.32], col);
          else { box(gm, x, y + H, z, Lb + 0.4, 0.25, Wb + 0.4, hd, [0.58, 0.56, 0.52], [0.58, 0.56, 0.52]);
            const tx = x + T.nx[i] * sd * vt, tz = z + T.nz[i] * sd * vt, dk = [0.5, 0.4, 0.3], tb = Math.min(y - 2.4, loT - 0.15);   // the terrace on the far side from the road, its railing
            box(gm, tx, tb, tz, Lb, y + 0.1 - tb, 3.4, hd, [0.6, 0.6, 0.58], dk);
            box(gm, tx + T.nx[i] * sd * 1.65, y + 0.1, tz + T.nz[i] * sd * 1.65, Lb, 0.95, 0.08, hd, dk, dk); }
          for (let k = 0; k < (big ? 3 : 4); k++) { const a = RM() * TAU, d = r + 1 + RM() * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5 || excluded(px, pz)) continue; person(px, pz, RM() * TAU); }
        }
        exclPush(x, z, r + 1.5); CR.block(x, z, 2 * r, 2 * r, hd); nMarks++;
      }
      for (const [mx, mz] of def.boards || []) {   // the information boards (def.boards): a blank panel in a wooden frame on two posts, facing the road (generic: no text, no names)
        const n = vrNear(mx, mz); if (n.i < 0) continue;
        const i = n.i, lat = (mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i], sd = lat >= 0 ? 1 : -1, back = Math.max(0, (sd > 0 ? T.br[i] : T.bl[i]) + 1.2 - Math.abs(lat));   // (where the map has it, or pushed out to 1.2 m beyond the barrier)
        const x = mx + T.nx[i] * sd * back, z = mz + T.nz[i] * sd * back; if (excluded(x, z) || vrNear(x, z).dd < 0.8) continue;   // (none in the verge of another leg)
        const hd = T.hd[i], g = scen.get(x, z), wd = [0.36, 0.26, 0.16], fc = [0.86, 0.84, 0.76], ends = [-0.62, 0.62].map(u => [x + T.tx[i] * u, z + T.tz[i] * u]), gy = ends.map(([px, pz]) => caGround(px, pz)), y = Math.max(gy[0], gy[1]);
        ends.forEach(([px, pz], k) => box(g, px, gy[k] - 0.25, pz, 0.08, y + 2.0 - gy[k], 0.08, hd, wd));   // (each post into the ground where it stands)
        box(g, x, y + 0.85, z, 1.4, 0.9, 0.07, hd, wd, wd); box(g, x - T.nx[i] * sd * 0.04, y + 0.9, z - T.nz[i] * sd * 0.04, 1.28, 0.8, 0.02, hd, fc, fc);   // (the frame, the panel on its face to the road)
        exclPush(x, z, 1.6); CR.avoid(x, z, 1.0); nBoards++;
      }
      addM(gm, lMat, true);
    }
    if (LK.extras) { const RX = rng(LK.seed + 60);   // (the look's own pieces: their own random numbers, the others' unchanged)
      nX = LK.extras({ vergeAt, scen, tex, out, R: RX, onSide, excluded, exclPush, CR, views, sStart, sFin, marks: out.marks, root, person: (x, z, ro, own, y) => crowdPut(CR, x, y == null ? caGround(x, z) : y, z, -Math.sin(ro), Math.cos(ro), { col: fans[Math.floor(RX() * fans.length)], staff: !!own }, 1) }); }   // (own: the place's own people, not spectators; y: on a floor)

    /* ---- the low parapets where the ground falls away and round the outside of the bends (LK.para: the face, the top, with hp its blocks round the
       hairpins in that colour, none here: no source names them; the ends of each run shut; its stones are the material's, skaMat), a concrete one on the bridges, a marker post every ~50 m where there is none
       (knockable where it fits: krProps); chevrons on the outside of each hairpin ---- */
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)], hp = new Uint8Array(N);
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) { need[sd][k] = 1; hp[k] = 1; } }
      // the drop is read on the ground without the map's gullies and the let-down ends of the cuts: what stands on the barrier line is also the physics'
      // answer (js/data/ograje.js), and a dressing of the slope does not change it
      const B = API.caBank, dod = (x, z) => guAt(x, z) > 0 || B.ext(x, z);
      const brez = (x, z) => { const f = API.VR.hfix; API.VR.hfix = null; B.brez = true; const h = API.caH(x, z); API.VR.hfix = f; B.brez = false; return h; };
      const ghB = (i, j) => { const h0 = API.caGH(i, j), G = API.VR.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const x = G.x0 + i * API.VRC, z = G.z0 + j * API.VRC; if (!dod(x, z)) return h0;   // (caGH first: it fills G.dd, which the rule reads)
        const h = brez(x, z); return T.def.prostDoOgraje ? API.vrClear(x, z, h) : h; }, hB = (x, z) => (dod(x, z) ? brez(x, z) : API.caH(x, z));
      const tla = GU || LK.bank && LK.bank.konec ? (x, z) => API.caGroundRail(x, z, ghB, hB) : API.caGroundRail;
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (tla(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), white = LK.para.hp, stone = LK.para.stone, back = LK.para.back;
      const mouth = [new Uint8Array(N), new Uint8Array(N)];   // the mouths of the plots beside the road (the viewpoints' terraces, the lay-bys, the cars' park): open, no post in them
      for (const p of P.pads) if (p.sd) { const si = p.sd > 0 ? 1 : 0, bar = p.sd > 0 ? T.br : T.bl, n = Math.ceil((p.r + 8) / T.ds);
        for (let j = Math.max(0, p.i - n); j <= Math.min(N - 1, p.i + n); j++) { const dx = p.x - T.px[j], dz = p.z - T.pz[j], al = dx * T.tx[j] + dz * T.tz[j], lat = (dx * T.nx[j] + dz * T.nz[j]) * p.sd;
          if (Math.abs(al) < p.r + 1 && lat > 0 && lat < bar[j] + p.r + 3) mouth[si][j] = 1; } }
      for (const [si, i, hw] of laneM) { const n = Math.ceil((hw + 1.5) / T.ds); for (let j = Math.max(0, i - n); j <= Math.min(N - 1, i + n); j++) mouth[si][j] = 1; }   // (and the lanes', def.lanes)
      if (SR) for (const si of [0, 1]) for (let i = 0; i < N; i++) if (SR.rez[si][i] & 1) mouth[si][i] = 1;   // (and the side roads', def.stranske)
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || (bk[si][i] && !bk[si][i].ext) || onBr[i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N; i++) if (mouth[si][i] || onBr[i]) nd[i] = 0;   // (once the gaps are filled: the mouths stay open, the bridges have their own)
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.15 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          if (onBr[i] && onBr[i + 1]) {   // the bridge: a concrete parapet (its face, its back, its top; its ends shut)
            const g = scen.get(T.px[i], T.pz[i]), a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            const uB = [[6, i * T.ds], [6, (i + 1) * T.ds], [6, (i + 1) * T.ds], [6, i * T.ds]]; g.quadO(a, b, c, d, [0.68, 0.67, 0.64], inn, uB); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn, uB); g.quadO(d, c, c2, d2, [0.76, 0.74, 0.7], inn);
            if (!onBr[i - 1]) g.quadO(a, a2, d2, d, [0.64, 0.63, 0.6], Q(i + 1, 0.4, 0.18)); if (!onBr[i + 2]) g.quadO(b, b2, c2, c, [0.64, 0.63, 0.6], inn);
          } else if (nd[i] && nd[i + 1]) {   // the parapet: its face to the road in stones of a shade each, its top in slabs (with LK.para.hp every other one in that colour round the hairpins), the back; the top's height a little uneven
            const g = scen.get(T.px[i], T.pz[i]), blk = Math.floor(i * T.ds / 2), q = 0.9 + 0.16 * rpHash(blk, 83 + si), fc = [stone[0] * q, stone[1] * q, stone[2] * q];
            const qt = 0.92 + 0.14 * rpHash(blk, 97 + si), tp = LK.para.top, tc = white && hp[i] && blk % 2 ? white : [tp[0] * qt, tp[1] * qt, tp[2] * qt], hv = (k, e) => 0.6 + 0.08 * (rpHash(k, (e ? 131 : 127) + si) - 0.5);
            const m0 = i * T.ds, m1 = m0 + T.ds, uS = [[7, m0], [7, m1], [7, m1], [7, m0]], uE = [[7, 0], [7, 0.5], [7, 0.5], [7, 0]], uT = [9.2, 0.4 + 0.2 * si];
            const a = Q(i, -0.2), b = Q(i + 1, -0.2), c = Q(i + 1, hv(i + 1)), d = Q(i, hv(i));
            const a2 = Q(i, -0.6, 0.5), b2 = Q(i + 1, -0.6, 0.5), c2 = Q(i + 1, hv(i + 1, 1), 0.5), d2 = Q(i, hv(i, 1), 0.5), inn = Q(i, 0.2, 0.25);
            g.quadO(a, b, c, d, fc, inn, uS); g.quadO(a2, b2, c2, d2, back, inn, uS); g.quadO(d, c, c2, d2, tc, inn, [uT, uT, uT, uT]);
            if (!nd[i - 1]) g.quadO(a, a2, d2, d, fc, Q(i + 1, 0.2, 0.25), uE); if (!nd[i + 2]) g.quadO(b, b2, c2, c, fc, inn, uE);   // (where the run starts and ends: its end shut, no hollow towards the cars)
          } else if (!nd[i] && !mouth[si][i] && !onBr[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !bk[si][i]) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => { const nd = need[side > 0 ? 1 : 0]; return onBr[i] || (nd[i] && (nd[i + 1] || nd[i - 1])) ? 1 : -1; };   // (Render: what stands on the barrier line at sample i: 1 the low parapet as drawn above, a bridge's concrete parapet, -1 nothing: the marker posts, the plots' and the lanes' mouths, the coping of a wall down to the leg below, open ground; the grit of a wall strike only off 1)
      if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
      const kp = krProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      if (SR) { nStb = SR.predmeti((x, z) => scen.get(x, z)); out.stebricki = SR.stebricki; }   // (the posts across each mouth on the wall's line; their paint only where the rules are known)
      const vAt = (q, o) => { for (let k = 0; k + 1 < q.length; k++) if (o <= q[k + 1][0]) { const t = clamp((o - q[k][0]) / Math.max(1e-3, q[k + 1][0] - q[k][0]), 0, 1); return q[k][1] + (q[k + 1][1] - q[k][1]) * t; } return q[q.length - 1][1]; };   // (the verge's height above the road at o, on its profile)
      for (const sp of mkPosts) { if (kp.has(sp)) continue;   // (its foot in the verge: down on the ditch's floor or the ground, whichever lies lower; on a retaining wall's coping, back from its edge)
        const [i, side] = sp, q = vp[side > 0 ? 1 : 0][i], wl = q[2][1] < -2.6, op = (side > 0 ? T.br[i] : T.bl[i]) + (wl ? 0.24 : 0.42), o = side * op, p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        const f = (wl ? vAt(q, op) : Math.min(vAt(q, op), caGround(p[0], p[2]) - T.hy[i])) - 0.08;
        box(g, p[0], p[1] + f, p[2], 0.13, 1.0 - f, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.76, 0.12, 0.1], null, true);
      }
      (def.curves || []).forEach(([d, , turn]) => {   // three chevrons on the outside of each hairpin, facing the cars
        const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
        const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
        for (const o of [-10, 0, 10]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.9); if (excluded(cx, cz)) continue;
          const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
          box(g, cx, cy - 0.2, cz, 0.08, 1.5, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
          bannerQ(cx, Math.max(cy, T.hy[ci]) + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
      });
      const numAt = (s, side, k) => { const [bx, bz, bi] = onSide(s, side, 1.4); if (excluded(bx, bz)) return;   // a hairpin's number (LK.hpNum's cell k) on a short post
      const by = caGround(bx, bz), v1 = 1 - Math.floor(k / 8) / 8, u0 = (k % 8) / 8; box(scen.get(bx, bz), bx, by - 0.2, bz, 0.08, 2.6, 0.08, T.hd[bi], [0.6, 0.61, 0.63]);
      bannerQ(bx, by + 0.4, bz, -T.tx[bi], -T.tz[bi], 1.4, 2.0, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); exclPush(bx, bz, 2); };
    if (LK.signs) LK.signs({ signAt, numAt, sStart, sFin, cv: def.curves || [], names: T.names, sdP: padF.sd, views, ds: T.ds });
    }

    /* ---- the buses' stops (def.stops [d, side, , shelter]: OpenStreetMap's, each on the side of the road of the buses it serves): the blue
       board with the white bus on a pole by the asphalt's edge and a bench by it (both knockable: Render.propGeometry 'bsign', 'bench'); where
       the map has a shelter and the barrier lies near the road, a shelter beyond it, out of the cars' way (a concrete back and sides under a
       flat roof, the bench inside), someone waiting in it (the place's own people, not spectators: kept as the crews are, fewFans) ---- */
    let nStops = 0;
    if ((def.stops || []).length) {
      const RS = rng(LK.seed + 90), wallC = [0.88, 0.86, 0.78], roofC = [0.42, 0.47, 0.5];
      const atW = (s, side, o) => { const i = T.idx(s), q = side * (w + o); return [T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q, i]; };
      for (const [d, side, , shelter] of def.stops) {
        const s0 = sStart + d; if (s0 < 10 || s0 > T.len - 10) continue;
        const [bx, bz, bi] = atW(s0 - 4, side, 1.0);
        if (!excluded(bx, bz)) { out.props.push({ kind: 'bsign', x: bx, z: bz, yaw: T.hd[bi], col: 0, i: bi }); exclPush(bx, bz, 1.2); CR.avoid(bx, bz, 0.6); }
        const i = T.idx(s0), bar = side > 0 ? T.br[i] : T.bl[i], hd = T.hd[i], nx = T.nx[i] * side, nz = T.nz[i] * side;
        if (shelter && bar < w + 8) {
          const [hx, hz] = onSide(s0, side, 1.7), gy = caGround(hx, hz), g = scen.get(hx, hz); let lo = gy, hi = gy;
          for (const [u, v] of [[-2, -1], [2, -1], [2, 1], [-2, 1]]) { const h = caGround(hx + T.tx[i] * u + nx * v, hz + T.tz[i] * u + nz * v); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          const y = hi + 0.05;
          box(g, hx, lo - 0.4, hz, 4.0, y - lo + 0.55, 2.0, hd, [0.6, 0.6, 0.58], [0.64, 0.64, 0.62]);   // (its floor, on a footing down to the ground)
          box(g, hx + nx * 0.85, y + 0.15, hz + nz * 0.85, 3.8, 2.2, 0.16, hd, wallC, wallC);   // (the back, away from the road)
          for (const u of [-1.85, 1.85]) box(g, hx + T.tx[i] * u + nx * 0.25, y + 0.15, hz + T.tz[i] * u + nz * 0.25, 0.16, 2.2, 1.3, hd, wallC, wallC);
          box(g, hx + nx * 0.15, y + 2.35, hz + nz * 0.15, 4.3, 0.14, 2.3, hd, roofC, roofC);
          const kx = hx + nx * 0.45, kz = hz + nz * 0.45; out.props.push({ kind: 'bench', x: kx, z: kz, yaw: hd, col: 0, i });
          const np = 1 + (RS() < 0.5 ? 1 : 0); for (let k = 0; k < np; k++) { const u = (k - 0.5) * 1.1 + (RS() - 0.5) * 0.4, px = hx + T.tx[i] * u - nx * 0.2, pz = hz + T.tz[i] * u - nz * 0.2;
            crowdPut(CR, px, y + 0.15, pz, -nx, -nz, { col: fans[Math.floor(RS() * fans.length)], staff: true }, 1); }
          exclPush(hx, hz, 2.8); CR.block(hx, hz, 4.4, 2.4, hd);
        } else { const [cx, cz, ci] = atW(s0 + 1, side, 1.5); if (!excluded(cx, cz)) { out.props.push({ kind: 'bench', x: cx, z: cz, yaw: T.hd[ci], col: 0, i: ci }); exclPush(cx, cz, 1.4); CR.avoid(cx, cz, 0.8); } }
        nStops++;
      }
    }

    /* ---- spectators, few (fewFans): the start and the finish, the checkpoints, the insides of two hairpins, the look's own (LK.fans) ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.1, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 40, sd, { rows: 2, dens: 0.45, label: 'KR start' }); run(sFin - 50, sFin + 14, sd, { rows: 2, dens: 0.45, label: 'KR finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 16, s0 + 14, side, { rows: 1, dens: 0.4, label: 'KR cp' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k !== 1 && k !== 4) return; const sm = sStart + d; run(sm - 14, sm + 14, turn, { rows: 1, dens: 0.4, label: 'KR hairpin ' + (k + 1) }); });
      if (LK.fans) LK.fans({ run, sStart, names: T.names });
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the rice terraces (LK.terr: Banaue's): on the fields (lc 6) beyond the verge the slope cut into level paddies along its contours,
       one every dh m of height. Built on the terrain's own 5 m mesh (the near tiles, each cell's two triangles as caGround reads them): the
       ground g at each vertex, each triangle cut along the levels m dh (the contours) into the pieces of its bands; each piece level at its
       band's top ((k + 1) dh: the paddy filled up to the height of its upper edge, never under the ground), at each contour the wall up to
       the next level (its face down the slope) and the dike along its top (a bevel back down onto the paddy above it). How much of that shows
       (tf: the fields' share of the land cover, beyond d0 m past the barrier, within the reach, not on the steep nor on the flat (flat: the
       wide floors of a gentle slope), not on a plot, a lane or under a house: the exclusions; sharpened, mostly 0 or 1: a narrow edge where
       the floors lean) blends the steps into the ground at each vertex (y = g + (level - g) tf) and the paddies' colours into the ground's
       (krCol). Each paddy's colour by its band and its patch (patch m): flooded (the sky's silver), muddy, the young rice, the rice grown,
       ripening; the walls grassy, the dikes lighter. Their own 110 m chunks just over the ground (polygonOffset) in the ground's own
       material (pkGroundMat: its grit, the walls' projected sideways by their 'steep'; the flooded paddies' grit 6 times wider, smoother), no
       shadow of their own; TG keeps tf at each vertex (tfG: the plants and the rocks keep off the paddies) ---- */
    let nTerr = 0, nTerrW = 0, TG = null;
    const tfG = (x, z) => { const G = P.G, gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz); if (i < 0 || j < 0 || i >= G.nx - 1 || j >= G.nz - 1) return 0;
      const u = gx - i, v = gz - j, k = j * G.nx + i; return TG[k] * (1 - u) * (1 - v) + TG[k + 1] * u * (1 - v) + TG[k + G.nx] * (1 - u) * v + TG[k + G.nx + 1] * u * v; };
    if (LK.terr) {
      const TR = LK.terr, G = P.G, NX = G.nx, dh = TR.dh, rA = LOD.radius(TR.reach), rB = rA + 25, terr = new Chunks(110, true);
      TG = new Float32Array(G.nx * G.nz); const CG = new Float32Array(G.nx * G.nz * 3), cDone = new Uint8Array(G.nx * G.nz);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {   // the weight at each vertex of the near tiles
        if (!G.on[tj * G.ntx + ti]) continue;
        for (let j = tj * VRT; j <= Math.min(G.nz - 1, (tj + 1) * VRT); j++) for (let i = ti * VRT; i <= Math.min(NX - 1, (ti + 1) * VRT); i++) {
          const k = j * NX + i, x = G.x0 + i * VRC, z = G.z0 + j * VRC; caGH(i, j); const d = vrDist(x, z); if (d > rB) continue;
          const lc = vrLCf(x, z, 6), dd = G.dd[k]; if (lc <= 0.3 || dd <= TR.d0 || excluded(x, z)) continue;
          const sl = Math.hypot(caGH(i + 1, j) - caGH(i - 1, j), caGH(i, j + 1) - caGH(i, j - 1)) / (2 * VRC);
          TG[k] = sstep(0.3, 0.7, sstep(0.3, 0.7, lc) * sstep(TR.d0, TR.d0 + 6, dd) * sstep(rB, rA, d) * sstep(TR.slope + 0.35, TR.slope, sl) * (TR.flat ? sstep(TR.flat, TR.flat * 2.5, sl) : 1)); }
      }
      const vert = (i, j) => {   // [x, g, z, tf, the ground's colour r, g, b] at the mesh's vertex (i, j)
        const k = j * NX + i, x = G.x0 + i * VRC, z = G.z0 + j * VRC, g = caGH(i, j);
        if (!cDone[k]) { cDone[k] = 1; const nx = -(caGH(i + 1, j) - caGH(i - 1, j)) / (2 * VRC), nz = -(caGH(i, j + 1) - caGH(i, j - 1)) / (2 * VRC), c = krCol(x, z, g, 1 / Math.hypot(nx, 1, nz), G.dd[k]);
          CG[k * 3] = c[0]; CG[k * 3 + 1] = c[1]; CG[k * 3 + 2] = c[2]; }
        return [x, g, z, TG[k], CG[k * 3], CG[k * 3 + 1], CG[k * 3 + 2]]; };
      const lv = (a, b, t) => { const o = new Array(7); for (let q = 0; q < 7; q++) o[q] = a[q] + (b[q] - a[q]) * t; return o; };
      const clip = (poly, L, up) => {   // the part of a convex polygon with its ground above the level L (up) or below it
        const o = [];
        for (let q = 0; q < poly.length; q++) { const a = poly[q], b = poly[(q + 1) % poly.length], ia = up ? a[1] >= L : a[1] <= L, ib = up ? b[1] >= L : b[1] <= L;
          if (ia) o.push(a); if (ia !== ib) o.push(lv(a, b, (L - a[1]) / (b[1] - a[1]))); }
        return o; };
      const PD = TR.paddy, pdSum = PD.reduce((s, p) => s + p[0], 0);
      const PS = TR.patch || 22, pCol = (k, x, z) => { const pu = Math.floor((x * 0.62 + z * 0.78) / PS), pv = Math.floor((x * 0.78 - z * 0.62) / PS); let h = rpHash(k * 131 + pu * 7 + pv * 977, 113) * pdSum, q = 0;
        while (q < PD.length - 1 && (h -= PD[q][0]) > 0) q++;
        const c = PD[q][1], e = 0.93 + 0.12 * rpHash(k * 31 + pu * 3 + pv * 5, 117); return [c[0] * e, c[1] * e, c[2] * e, q === 0 ? 60 : 10]; };
      const mixC = (v, c, f) => { const t = sstep(0.12, 0.4, f); return [lerp(v[4], c[0], t), lerp(v[5], c[1], t), lerp(v[6], c[2], t)]; };
      const uvT = (a, s) => [a[0] / s, -a[2] / s];   // (the ground's top-down UVs: the grit every 10 m; the flooded paddies' smoother, every 60 m)
      const triU = (g, a, b, c, ca, cb, cc, s = 10) => {   // a triangle facing up
        if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0) g.tri(a, b, c, ca, cb, cc, uvT(a, s), uvT(b, s), uvT(c, s)); else g.tri(a, c, b, ca, cc, cb, uvT(a, s), uvT(c, s), uvT(b, s)); };
      const triH = (g, a, b, c, ca, cb, cc, dx, dz) => {   // a triangle facing the horizontal (dx, dz)
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        if ((uy * vz - uz * vy) * dx + (ux * vy - uy * vx) * dz > 0) g.tri(a, b, c, ca, cb, cc, uvT(a, 10), uvT(b, 10), uvT(c, 10)); else g.tri(a, c, b, ca, cc, cb, uvT(a, 10), uvT(c, 10), uvT(b, 10)); };
      const piece = (g, tri) => {
        let lo = 1e9, hi = -1e9; for (const v of tri) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
        if (tri[0][3] + tri[1][3] + tri[2][3] <= 0) return;
        const x0 = tri[0][0], z0 = tri[0][2], ex = tri[1][0] - x0, ez = tri[1][2] - z0, fx = tri[2][0] - x0, fz = tri[2][2] - z0, eg = tri[1][1] - tri[0][1], fg = tri[2][1] - tri[0][1], det = ex * fz - fx * ez;
        let ux = (eg * fz - fg * ez) / det, uz = (ex * fg - fx * eg) / det; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;   // (uphill)
        for (let k = Math.floor(lo / dh); k * dh < hi; k++) {   // the paddies: the triangle's part in each band, level at its top
          const poly = clip(clip(tri, k * dh, true), (k + 1) * dh, false); if (poly.length < 3) continue;
          let cx = 0, cz = 0; for (const v of poly) { cx += v[0]; cz += v[2]; } const pc = pCol(k, cx / poly.length, cz / poly.length), yk = (k + 1) * dh;
          const P3 = poly.map(v => [v[0], v[1] + (yk - v[1]) * v[3], v[2]]), C3 = poly.map(v => mixC(v, pc, v[3]));
          for (let q = 1; q + 1 < poly.length; q++) triU(g, P3[0], P3[q], P3[q + 1], C3[0], C3[q], C3[q + 1], pc[3]);
          nTerr++;
        }
        for (let m = Math.floor(lo / dh) + 1; m * dh <= hi; m++) {   // the walls: along each contour across the triangle, from the paddy below up to the dike's top
          const L = m * dh, pts = [];
          for (let q = 0; q < 3; q++) { const a = tri[q], b = tri[(q + 1) % 3]; if ((a[1] < L) !== (b[1] < L)) pts.push(lv(a, b, (L - a[1]) / (b[1] - a[1]))); }
          if (pts.length !== 2 || pts[0][3] + pts[1][3] <= 0.02) continue;
          const [p, q] = pts, wc = TR.wall, e = 0.9 + 0.16 * rpHash(m * 17 + Math.floor(p[0] / 9) * 5 + Math.floor(p[2] / 9) * 101, 119), cw = [wc[0] * e, wc[1] * e, wc[2] * e];
          const pb = [p[0], L, p[2]], qb = [q[0], L, q[2]], pt = [p[0], L + (dh + TR.lip) * p[3], p[2]], qt = [q[0], L + (dh + TR.lip) * q[3], q[2]];
          const cp = mixC(p, cw, p[3]), cq = mixC(q, cw, q[3]), dp = mixC(p, TR.dike, p[3]), dq = mixC(q, TR.dike, q[3]);
          triH(g, pb, qb, qt, cp, cq, cq, -ux, -uz); triH(g, pb, qt, pt, cp, cq, cp, -ux, -uz);
          const pi = [p[0] + ux * TR.dikeW, L + dh * p[3] - 0.02, p[2] + uz * TR.dikeW], qi = [q[0] + ux * TR.dikeW, L + dh * q[3] - 0.02, q[2] + uz * TR.dikeW];   // (the dike: its top back onto the paddy above)
          triU(g, pt, qt, qi, dp, dq, dq); triU(g, pt, qi, pi, dp, dq, dp);
          nTerrW++;
        }
      };
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        for (let j = tj * VRT; j < Math.min(G.nz - 1, (tj + 1) * VRT); j++) for (let i = ti * VRT; i < Math.min(NX - 1, (ti + 1) * VRT); i++) {
          const k = j * NX + i; if (TG[k] + TG[k + 1] + TG[k + NX] + TG[k + NX + 1] <= 0) continue;
          const g = terr.get(G.x0 + (i + 0.5) * VRC, G.z0 + (j + 0.5) * VRC), a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1);
          piece(g, [a, c, b]); piece(g, [b, c, d]);   // (the mesh's two triangles: split on the cell's anti-diagonal, as tlaGeo's)
        }
      }
      const tMt = pkGroundMat(); Object.assign(tMt, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });   // (the ground's own material: its grit, the walls' projected sideways)
      for (const g of terr.map.values()) { if (g.empty) continue; const geo = g.geometry(), N = geo.attributes.normal.array, st = new Float32Array(N.length / 3);
        for (let q = 0; q < st.length; q++) st[q] = sstep(0.78, 0.5, N[q * 3 + 1]);
        geo.setAttribute('steep', new THREE.BufferAttribute(st, 1)); const m = new THREE.Mesh(geo, tMt); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    }

    /* ---- the plants (instanced per 96 m chunk). By the road (to 48 m past the barrier) each tree and bush where the canopy map has it (def.videz.rast), as high as measured;
       farther out by the map's cover and height on 24 m cells (kros); the map's tree rows (def.trees); the dry grass in tufts, thickest where the bare gravel by the asphalt ends ---- */
    const tMatT = travMat(cut);
    const KN = LK.kinds, tk = KN.map(k => new IChunks(krTreeGeo(k), k === 'tuft' ? tMatT : listMat(cut, k.startsWith('broad')), (k.endsWith('F') ? 144 : 96) * (LOD.tier === 1 ? 1.5 : 1)));   // (SREDNJA: fewer, larger groups, for its draw calls)
    let nTrees = 0, nShrubs = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(60000 * dens), RT = rng(LK.seed + 30), SP = 4 / Math.sqrt(dens), V = def.videz, RA = VZ.rast, nR = RA.length / 3, raba = new Uint8Array(nR), RH = new Map(), b3 = [0, 0, 0], HK = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 8, 11];
      const kb = KN.indexOf('broad'), ks = KN.indexOf('shrub'), kt = KN.indexOf('tuft'), kbF = KN.indexOf('broadF'), kl = (x, z) => Math.floor(x / 4) * 65536 + Math.floor(z / 4);
      for (let k = 0; k < nR; k++) { const q = kl(RA[k * 3], RA[k * 3 + 1]); if (!RH.has(q)) RH.set(q, []); RH.get(q).push(k); }
      const rsOkoli = (x, z, r, f) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const k of RH.get(kl(x + a * 4, z + b * 4)) || []) { const d = Math.hypot(RA[k * 3] - x, RA[k * 3 + 1] - z); if (d < r) f(k, d); } };   // (r to 4 m)
      const rsKro = (x, z) => { const a = Math.floor((x - V.kx) / V.ks), b = Math.floor((z - V.kz) / V.ks); return a < 0 || b < 0 || a >= V.kn[0] || b >= V.kn[1] ? -1 : VZ.kros[b * V.kn[0] + a]; };   // (the cover in sevenths x 8 + the height class; -1: nothing grows there)
      const rsZel = (x, z) => { VZ.barva(x, z, b3); return clamp((b3[1] - b3[0] + 0.005) / 0.055, 0, 1); };   // (0 the dry grassland, 1 the closed wood)
      const rsProsto = (x, z) => !excluded(x, z) && pathD(x, z) >= 1.2;
      const rsDrevo = (x, z, hg, h1, h2, h3, keep, F) => { const g = rsZel(x, z), t = 0.86 + 0.26 * h2; tk[F ? kbF : kb].add(x, caGround(x, z) - 0.1, z, h3 * 70, hg * (0.78 + 0.34 * h1), hg, [lerp(1.3, 1.13, g) * t * (0.93 + 0.14 * h3), lerp(1.01, 0.96, g) * t, lerp(1.34, 1.26, g) * t], keep); nTrees++; };
      const rsGrm = (x, z, hg, h1, h2, h3, F) => { const g = rsZel(x, z), t = 0.84 + 0.3 * h2; tk[F ? kbF : ks].add(x, caGround(x, z) - (F ? 0.6 * hg : 0.08), z, h3 * 70, hg * (F ? 1.4 : 1) * (1 + 0.55 * h1), F ? 1.7 * hg : hg, [lerp(1.24, 1.07, g) * t * (0.92 + 0.16 * h3), lerp(1.01, 0.96, g) * t, lerp(1.36, 1.26, g) * t]); nShrubs++; };
      const rsSop = (x, y, z, h1, h2, h3) => { const g = rsZel(x, z), he = h3 < 0.35, t = (0.86 + 0.28 * h2) * (he ? 0.68 : 1); tk[kt].add(x, y - 0.03, z, h3 * 70, (he ? 0.45 : 0.55) + 0.6 * h2, (he ? 0.16 : 0.24) + 0.34 * h1, [lerp(1, 0.72, g) * t * (he ? 0.84 : 1), lerp(0.98, 0.86, g) * t, lerp(0.96, 0.74, g) * t]); nShrubs++; };   // (two in three straw-dry grass, the rest low grey-green herbs)
      (def.trees || []).forEach(([x, z, row], q) => {   // the map's rows and lone trees (row: let nearer the road; 2: planted whatever the thinning by the road, IChunks.add), as high as the canopy map has them there
        if (row && LK.rowOut) { const v = vrNear(x, z), sd = (x - T.px[v.i]) * T.nx[v.i] + (z - T.pz[v.i]) * T.nz[v.i] < 0 ? -1 : 1; if (v.dd < 1.5) { x += sd * T.nx[v.i] * (1.5 - v.dd); z += sd * T.nz[v.i] * (1.5 - v.dd); } }
        if (row === 2) { const v = vrNear(x, z), i = v.i, lat = v.lat, need = (lat > 0 ? T.br[i] : T.bl[i]) + 1.5 - Math.abs(lat); if (v.dd < 1.5 && need > 0) { x += (lat < 0 ? -1 : 1) * T.nx[i] * need; z += (lat < 0 ? -1 : 1) * T.nz[i] * need; } }   // (one that stood inside the barrier line is moved out to 1.5 m behind it too)
        if (excluded(x, z) || vrNear(x, z).dd < (row ? 1 : 3)) return;
        let hg = 0, d0 = 4; rsOkoli(x, z, 4, (k, d) => { if (d < 2.6) raba[k] = 1; if (d < d0 && RA[k * 3 + 2] >= 3.2) { d0 = d; hg = RA[k * 3 + 2]; } });
        rsDrevo(x, z, hg || 4.6 + 2.4 * rpHash(q, 811), rpHash(q, 812), rpHash(q, 813), rpHash(q, 814), row === 2); });
      for (let k = 0; k < nR; k++) { if (raba[k]) continue;   // each tree and bush by the road; one that reaches over the barrier stands just behind it; the lone ones on open ground are all kept
        const h = (q) => rpHash(k, 820 + q), hg = RA[k * 3 + 2], od = hg >= 3.2 ? 1.6 : 1; let x = RA[k * 3] + h(0) * 0.9, z = RA[k * 3 + 1] + h(1) * 0.9;
        const v = vrNear(x, z); if (v.i >= 0 && v.dd < od) { const i = v.i, sd = v.lat < 0 ? -1 : 1, n = (sd > 0 ? T.br[i] : T.bl[i]) + od - Math.abs(v.lat); x += sd * T.nx[i] * n; z += sd * T.nz[i] * n; if (vrNear(x, z).dd < od - 0.2) continue; }
        if (!rsProsto(x, z) || caSlope(x, z) > 1.5) continue;
        if (hg >= 3.2) rsDrevo(x, z, hg, h(2), h(3), h(4), rsKro(x, z) < 24, LOD.tier === 0 && v.dd > 18); else rsGrm(x, z, hg, h(2), h(3), h(4)); }   // (NIZKA: the trees' simpler crowns already from 18 m)
      const rsVis = (q, o) => { let a = w, b = 0.012; for (let k = 0; k < 5; k++) { if (o <= q[k][0]) return lerp(b, q[k][1], (o - a) / Math.max(q[k][0] - a, 0.001)); a = q[k][0]; b = q[k][1]; } return b; }, nt = Math.max(3, Math.round(9 * dens));   // (the verge's own height o m from the axis)
      for (const side of [-1, 1]) for (let i = 0, si = side > 0 ? 1 : 0; i < N - 1; i++) { if (onBr[i]) continue; const bar = side > 0 ? T.br[i] : T.bl[i], q = vp[si][i], zid = q[2][1] < -2.6 && !bk[si][i];   // the grass where the bare gravel ends: thickest at its edge, a few tufts in it
        for (let t = 0; t < nt; t++) { const h = (k) => rpHash(i * 32 + t * 2 + si, 700 + k), u = h(0), o = h(1) < 0.12 ? lerp(4.9, PGR[si][i], u) : PGR[si][i] - 0.3 + 6 * u * u; if (o < 4.85 || Math.abs(o - bar) < 0.4 || (zid && o > bar)) continue;
          const al = (h(2) - 0.5) * T.ds, x = T.px[i] + T.nx[i] * side * o + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * al; if (P.c5(x * 1.6 + 90, z * 1.6) + 0.35 * h(3) < 0.5 || !rsProsto(x, z)) continue;
          const v = vrNear(x, z), na = o <= q[4][0]; if (v.i < 0 || Math.abs(v.lat) < 4.85 || (!na && (bk[si][i] || caSlope(x, z) > 1))) continue;
          rsSop(x, na ? T.hy[i] + rsVis(q, o) + (T.hy[i + 1] - T.hy[i]) / T.ds * al : caGround(x, z), z, h(4), h(5), h(6)); } }
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {   // tufts on the open ground near the road, farther out the wood by the canopy map's cells
        if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT(), hd = vrDist(x, z); if (hd > LOD.radius(240)) continue;
          const nn = vrNear(x, z), blizu = nn.i >= 0 && nn.dd < 48;
          if (blizu) { if (r1 > 0.45 || nn.dd < 0.6 || hd > LOD.radius(50) || caSlope(x, z) > 0.95 || !rsProsto(x, z) || (SKA(x, z) && r2 < 0.75)) continue; rsSop(x, caGround(x, z), z, r2, r3, r4); continue; }
          const c = rsKro(x, z); if (c < 8) continue; const hg = HK[c & 7] * (0.95 + 0.45 * r4); if (r1 > Math.min(0.02, -Math.log(1 - 0.128 * (c >> 3)) / (hg * hg)) * SP * SP) continue;   // (at most one plant on 50 m²)
          const sl = caSlope(x, z); if (sl > 1.4 || (sl > 0.9 && r2 < (sl - 0.9) * 2) || !rsProsto(x, z)) continue;
          if (hg >= 3.2) rsDrevo(x, z, hg, r2, r3, r4, false, true); else if (hd < LOD.radius(130)) rsGrm(x, z, hg, r2, r3, r4, true);
          if (nTrees + nShrubs >= maxT) break grid;
        }
      }
    }
    tk.forEach((t, k) => { const S = KS[KN[k]], n0 = root.children.length; t.addTo(root, S.tree || (LOD.tier > 0 && !!S.shade), LK.shLo || KN[k] === 'broadF');
      if (LOD.tier > 0) for (let q = n0; q < root.children.length; q++) { const m = root.children[q]; if (m.castShadow && m.material === t.mat && KN[k] !== 'tuft') m.customDepthMaterial = listSenca(KN[k].startsWith('broad') ? 1 : 0); } });   // (NIZKA: only the trees cast shadows; the ones far from the road from a coarser copy on every tier)

    /* ---- the stones and the rock: stones where the ground is bare, blocks at the foot of the cuts, crags where the slope rises steep beside the road, along the map's
       cliffs and on its bare rock (def.cliffs, def.rocks), scree over its outlines (def.scree); each place's from a generator of its own (rkS before its first draw), so
       a change by the road moves only the rocks there ---- */
    {
      let RW = rng(LK.seed + 50); const nRS = [], dark = LK.rocks.main, tuff = LK.rocks.alt, rkS = (loop) => { RW = rng(LK.seed + 50 + loop * 1000003 + (nRS[loop] = (nRS[loop] || 0) + 1) * 31); };
      const oZ = [0, 0, 0], zelen = (x, z) => { VZ.barva(x, z, oZ); return clamp((oZ[1] - oZ[0] + 0.005) / 0.055, 0, 1); };   // (the satellite's: 0 the dry grassland, 1 the closed wood)
      const rockC = () => (RW() < 0.9 ? dark[Math.floor(RW() * dark.length)] : tuff[Math.floor(RW() * tuff.length)]);
      const rockFit = (x, z, dy, rx, ry, rz, rot, jit, flat) => {   // where rockOn puts a rock's open foot and its top: [the foot (below the ground all round: on a slope deeper on the
        // downhill side; its ring 0.86 of the radii, up to jit / 2 more, its heights jit * 0.15 * ry either way), the top (dy + its top's share of ry over the ground under its middle)]
        const c = Math.cos(rot), s = Math.sin(rot), fr = 0.86 * (1 + jit / 2), fl = flat == null ? 0.6 : flat, g0 = caGround(x, z); let lo = g0;
        for (let k = 0; k < 12; k++) { const a = k * PI / 6, lx = Math.cos(a) * rx * fr, lz = Math.sin(a) * rz * fr; lo = Math.min(lo, caGround(x + lx * c - lz * s, z + lx * s + lz * c)); }
        return [Math.min(g0 + dy - 0.4 * ry, lo - 0.04 - 0.225 * jit * ry), g0 + dy + fl * ry]; };
      const kamen = (g, cx, cy, cz, rx, ry, rz, rot, col, r_, jit, flat) => {   // an angular block (35 faces, a small stone 15): the foot's ring as rock()'s (rockFit), a waist, a shoulder and a top off its
        // middle, every corner at its own height; marked a rock for the material (skaMat)
        const mal = Math.max(rx, rz) < 0.75, n = mal ? 5 : 7, c = Math.cos(rot), s = Math.sin(rot), yb = cy - 0.4 * ry, yt = cy + (flat == null ? 0.6 : flat) * ry, H = yt - yb, inn = [cx, yb + 0.45 * H, cz], down = [cx, yb - 5, cz];
        const ring = (t, f, jy) => { const out = []; for (let k = 0; k < n; k++) { const a = (k + (r_() - 0.5) * 0.6) / n * TAU, q = f * (1 + (r_() - 0.5) * jit), lx = Math.cos(a) * rx * q, lz = Math.sin(a) * rz * q; out.push([cx + lx * c - lz * s, yb + t * H + (r_() - 0.5) * jy, cz + lx * s + lz * c]); } return out; };
        const B = ring(0, 0.86, jit * 0.3 * ry), M = mal ? null : ring(0.44, 1, 0.3 * H), U = mal ? ring(0.62, 0.8, 0.3 * H) : ring(0.8, 0.7, 0.24 * H), tx = (r_() - 0.5) * 0.5 * rx, tz = (r_() - 0.5) * 0.5 * rz, top = [cx + tx * c - tz * s, yt + 0.05 * H, cz + tx * s + tz * c];
        const sh = (k) => { const f = k * (0.93 + 0.14 * r_()); return [col[0] * f, col[1] * f, col[2] * f]; };
        g.dUV = [9.2, r_()];
        for (let k = 0; k < n; k++) { const j = (k + 1) % n; if (M) { g.quadO(B[k], B[j], M[j], M[k], sh(0.88), inn); g.quadO(M[k], M[j], U[j], U[k], sh(0.98), inn); } else g.quadO(B[k], B[j], U[j], U[k], sh(0.92), inn); g.triO(U[k], U[j], top, sh(1.06), down); }
        g.dUV = null; };
      const rockOn = (g, x, z, dy, rx, ry, rz, rot, col, r_, jit, flat, cap) => {   // a rock from its foot (rockFit) up to its top, stretched to keep it, up to cap times its height (or half again)
        const fl = flat == null ? 0.6 : flat, [yb, yt] = rockFit(x, z, dy, rx, ry, rz, rot, jit, flat), ry2 = Math.min((cap || 1.5) * ry, (yt - yb) / (fl + 0.4));
        kamen(g, x, yb + 0.4 * ry2, z, rx, ry2, rz, rot, col, r_, jit, flat); };
      API.ROCK_SMOOTH = false;
      for (let s = 6; s < T.len - 6; s += 2.2) for (const side of [-1, 1]) {   // the scree: stones strewn over its outlines on the map, fewer on the other bare slopes
        rkS(4);
        const o = 2.5 + Math.pow(RW(), 1.4) * 45, [x, z] = onSide(s, side, o), mel = SKA(x, z) & 2, sz = 0.14 + Math.pow(RW(), 2) * 0.55;
        if (RW() > (mel ? 0.95 : 0.3 * (1 - zelen(x, z))) || vrNear(x, z).dd < sz + 0.6 || excluded(x, z) || vrLC(x, z) === 5 || caSlope(x, z) < 0.3) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.2, sz * 1.3, sz * 0.8, sz, RW() * TAU, vary(rockC(), RW, 0.07), RW, 0.35);
      }
      for (let s = 6; s < T.len - 6; s += 4.2) for (const side of [-1, 1]) {   // stones beside the road, where it is not green
        rkS(5);
        if (RW() > 0.4) continue; const o = 1.8 + Math.pow(RW(), 1.6) * 34, [x, z] = onSide(s, side, o), sz = 0.14 + Math.pow(RW(), 2) * 0.42;
        if (vrNear(x, z).dd < sz + 0.5 || excluded(x, z) || vrLC(x, z) === 6 || RW() < zelen(x, z) * 1.3 || (TG && tfG(x, z) > 0.2)) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.2, sz * 1.3, sz, sz, RW() * TAU, vary(rockC(), RW, 0.07), RW, 0.35);
      }
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // blocks at the foot of the cuts
        rkS(6);
        if (RW() > 0.32) continue;
        const o = 1.6 + Math.pow(RW(), 1.5) * 30, [x, z] = onSide(s, side, o), sz = 0.4 + Math.pow(RW(), 1.5) * 1.1; if (vrNear(x, z).dd < sz + 0.6 || excluded(x, z) || vrDist(x, z) > LOD.cap(90)) continue;
        if (caSlope(x, z) < 0.4 || RW() < zelen(x, z) * 1.2 || (TG && tfG(x, z) > 0.2)) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.25, sz * 1.2, sz * 0.85, sz, RW() * TAU, vary(rockC(), RW, 0.07), RW, 0.32);
      }
      const crag = (x, z, n, rMax) => { const g = scen.get(x, z), b0 = vary(rockC(), RW, 0.05);
        for (let q = 0; q < n; q++) { const r0 = 0.8 + RW() * rMax, qx = x + (RW() - 0.5) * 8, qz = z + (RW() - 0.5) * 8; if (vrNear(qx, qz).dd < r0 + 1 || excluded(qx, qz)) continue;
          rockOn(g, qx, qz, r0 * 0.2, r0 * (1 + 0.4 * RW()), r0 * (0.55 + RW() * 0.6), r0 * (0.7 + RW() * 0.4), RW() * TAU, vary(b0, RW, 0.05), RW, 0.35); } };
      for (let s = 16; s < T.len - 16; s += 12) for (const side of [-1, 1]) {   // crags where the slope is steep and bare
        rkS(7);
        if (RW() < 0.6) continue;
        const [x, z] = onSide(s, side, 12 + RW() * 120); if (excluded(x, z) || vrNear(x, z).dd < 10 || vrDist(x, z) > LOD.cap(110) || (TG && tfG(x, z) > 0.2)) continue;
        if (caSlope(x, z) < (LK.rocks.crag || 1.0) || (zelen(x, z) > 0.45 && !(SKA(x, z) & 1))) continue;
        crag(x, z, 1 + Math.floor(RW() * 3), 2.2);
      }
      // a face of rock along a line of points (its number in the hash ci): a rib, its height from the drop of the ground across it (h0 to h1 m), its crest running on smoothly with
      // small steps, u its depth's measure, let down into the ground at both ends; -> [the side it faces, the normals, which stations stand]
      const rebro = (pts, ci, h0, h1, far, u, kc) => { const M = pts.length; let dr = 0; const nr = pts.map((a, q) => { const b = pts[Math.max(0, q - 1)], c = pts[Math.min(M - 1, q + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1; return [-(c[1] - b[1]) / l, (c[0] - b[0]) / l]; });
        for (let q = 0; q < M; q++) dr += caGround(pts[q][0] - nr[q][0] * 5, pts[q][1] - nr[q][1] * 5) - caGround(pts[q][0] + nr[q][0] * 5, pts[q][1] + nr[q][1] * 5);
        const sd = dr >= 0 ? 1 : -1, hs = (q, k) => { const i = Math.floor(q / 5), f = q / 5 - i; return lerp(lerp(rpHash(i * 11 + k, 311 + ci), rpHash(i * 11 + 11 + k, 311 + ci), f * f * (3 - 2 * f)), rpHash(q * 11 + k, 911 + ci), 0.3); };
        const w = Math.min(1, u * 1.2), niz = pts.map((a, q) => u < 1 && hs(q - q % 2, 10) < 0.3), rob = (q) => { let e = Math.min(q, M - 1 - q); if (u < 1) for (let k = -3; k <= 3; k++) if (niz[q + k]) e = Math.min(e, Math.abs(k)); return e; };   // (the small ones broken into blocks: between them the rock goes under the grass)
        const rib = pts.map(([x, z], q) => { if (vrDist(x, z) > LOD.cap(far) || vrNear(x, z).dd < 7 || excluded(x, z)) return null;
          const nx = nr[q][0] * sd, nz = nr[q][1] * sd, h = (k) => hs(q, k), at = (o) => caGround(x + nx * o, z + nz * o), up = at(-1.8 * w), dn = at(2.4 * w), t = sstep(-0.6, u < 1 ? 1.7 : 3, rob(q));
          const H = clamp(at(-5) - at(5), h0, h1) * (0.5 + 0.5 * h(0)) * sstep(-0.6, u < 1 ? 3 : 6, Math.min(q, M - 1 - q)), top = lerp(at(0.3 * u), Math.max(up, at(0)) + 0.15 * u + 0.42 * H * (0.35 + 0.65 * h(1)), t), lo = Math.min(dn, at(1.2), at(3.4)) - 0.7;
          const V = [[u * (1.9 + h(2) * 0.9), lo], [u * (1.5 + h(3) * 0.9), lerp(lo, top, 0.4 + 0.1 * h(4))], [u * (0.9 + h(5) * 0.9), lerp(lo, top, 0.76 + 0.1 * h(6))], [u * (0.3 + h(7) * 0.7), top], [-u * (0.3 + h(8) * 0.7), Math.max(at(-u * 0.7) + 0.05, lerp(up, top, 0.8))], [-u * (2.6 + h(9) * 1.6), Math.min(at(-u * 2.6), at(-u * 4.2)) - 0.3]];
          const low = niz[q], jy = 0.4 * Math.min(1, H) * t;
          return V.map(([o, y], k) => { o += (rpHash(q * 6 + k, 53 + ci) - 0.5) * 0.45; return [x + nx * o, low ? at(o) - 0.35 : y + (k && k < 5 ? (rpHash(q * 6 + k, 59 + ci) - 0.5) * jy : 0), z + nz * o]; }); });
        for (let q = 0; q + 1 < M; q++) { const a = rib[q], b = rib[q + 1]; if (!a || !b) continue; const g = scen.get(pts[q][0], pts[q][1]), inn = [(a[3][0] + b[3][0]) / 2 - nr[q][0] * sd * 1.2, Math.min(a[0][1], b[0][1], a[5][1], b[5][1]) - 1, (a[3][2] + b[3][2]) / 2 - nr[q][1] * sd * 1.2];
          for (let k = 0; k < 5; k++) { const m = k > 3 ? 1 : kc * (0.9 + 0.2 * rpHash(q * 5 + k, 97 + ci)) * (k ? 1 : 0.9), c = k > 3 ? krGCol((a[4][0] + b[5][0]) / 2, (a[4][2] + b[5][2]) / 2) : krSkala(a[k][0], a[k][2]);
            g.dUV = [k > 3 ? 8 : 9, (ci * 0.37) % 1]; g.quadO(a[k], b[k], b[k + 1], a[k + 1], [c[0] * m, c[1] * m, c[2] * m], inn); }
          g.dUV = null; }
        return [sd, nr, rib]; };
      for (const [ci, p] of (def.cliffs || []).entries()) {   // the map's cliffs (their points closer together by the road)
        const mid = Math.floor(p.length / 4) * 2, kor = vrDist(p[mid], p[mid + 1]) < 70 ? 1.7 : 3.2, pts = [];
        for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k], az = p[k + 1], bx = p[k + 2], bz = p[k + 3], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(L / kor)); for (let q = k ? 1 : 0; q <= m; q++) pts.push([ax + (bx - ax) * q / m, az + (bz - az) * q / m]); }
        const [sd, nr, rib] = rebro(pts, ci, 1.5, 6.5, 130, 1, 1);
        rkS(8); for (let q = 6; q < pts.length; q += 15) { const x = pts[q][0] + nr[q][0] * sd * 4, z = pts[q][1] + nr[q][1] * sd * 4; if (rib[q] && vrNear(x, z).dd > 8) crag(x, z, 1, 1); } }   // (a few blocks fallen from it)
      // the outcrops on the gorge's slopes (rocks.izdanki: [the least slope, how many of the places]): short ribs along the contour, on a 15 m grid shaken by a hash, more
      // where it is steeper, few where the satellite shows green
      const IZ = LK.rocks.izdanki, G = P.G; if (IZ) for (let a = Math.ceil(G.x0 / 15) + 1; a * 15 < G.x0 + (G.nx - 3) * VRC; a++) for (let b = Math.ceil(G.z0 / 15) + 1; b * 15 < G.z0 + (G.nz - 3) * VRC; b++) {
        let x = (a + 0.8 * rpHash(a, b * 3 + 1)) * 15, z = (b + 0.8 * rpHash(a * 3 + 1, b)) * 15; if (vrDist(x, z) > Math.min(110, LOD.cap(75)) || vrNear(x, z).dd < 9) continue; const sl = caSlope(x, z), lc = vrLC(x, z);
        if (sl < IZ[0] || lc === 5 || lc === 3 || rpHash(a + 7, b + 13) > IZ[1] * sstep(IZ[0] - 0.12, IZ[0] + 0.45, sl) * (SKA(x, z) & 1 ? 1 : 1 - 0.85 * zelen(x, z))) continue;
        const n = 5 + Math.floor(6 * rpHash(a + 3, b + 5)), pts = []; for (let q = 0; q < n; q++) { pts.push([x, z]); const gx = caGround(x + 4, z) - caGround(x - 4, z), gz = caGround(x, z + 4) - caGround(x, z - 4), l = Math.hypot(gx, gz) || 1; x += gz / l * 1.9; z -= gx / l * 1.9; }
        rebro(pts, 1000 + ((a * 131 + b) & 1023), 0.8, 2.6, 85, 0.45 + 0.3 * rpHash(a + 11, b + 17), 1); }
      for (const p of def.rocks || []) {   // the map's bare rock: crags inside its outlines, on a 14 m grid
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
        const inside = (x, z) => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) { const ya = p[a + 1], yb = p[b + 1]; if ((ya > z) !== (yb > z) && x < (p[b] - p[a]) * (z - ya) / (yb - ya) + p[a]) c = !c; } return c; };
        for (let z = z0 + 7; z < z1; z += 14) for (let x = x0 + 7; x < x1; x += 14) { rkS(9); if (!inside(x, z) || RW() < 0.65 || vrDist(x, z) > LOD.cap(130) || vrNear(x, z).dd < 8) continue; crag(x, z, 1 + Math.floor(RW() * 2), 2.2); }
      }
    }

    /* ---- the view beyond the corridor (def.farDem: the hills and the valleys round; irFar, World.update moves it with the camera); finish
       the meshes ---- */
    const FAR = API.irFar ? API.irFar(LK.far, LK.farWet) : null; if (FAR) { FAR.th = 4; FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR; }
    if (FAR && LK.farX) FAR.nX = LK.farX(FAR);   // (a look's own far landmarks merged into the far mesh: Tatev's monastery and cable car)   // (hidden until the first World.update; th: moved on again once the camera is 4 m on, as Mount Baldy's, not every frame: the lines of sight to the hills hardly change)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    for (const g of scen.map.values()) if (g.U && g.U.length * 3 !== g.P.length * 2) g.U = null;   // (a part added without UVs: the chunk stays plain)
    scen.addTo(sceneryGroup, skaMat(matV), true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: krAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: krAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    out.stats = { trees: nTrees, shrubs: nShrubs, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), walls: nWall, views: views.length, marks: nMarks, boards: nBoards, karst: nKarst, far: !!FAR };   // (read by the tests)
    if (LK.rocks.ledges) out.stats.ledges = nLedge; if (LK.extras) out.stats.extras = nX; if (FAR && FAR.nX) out.stats.farX = FAR.nX; if ((def.bld || []).length) Object.assign(out.stats, { bldMoved: nBldMoved, bldOut: nBldOut });
    if (LK.terr) Object.assign(out.stats, { terr: nTerr, terrWalls: nTerrW });
    if (LK.rocks.boulders) out.stats.granite = nGranite; if ((def.lanes || []).length) out.stats.lanes = nLane; if ((def.stops || []).length) out.stats.stops = nStops;
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    return out;
  }

  World.keep('VR', 'tatev');
  World.ext.tatev = (scene, tex, opts) => buildKratke(scene, tex, opts, KR.tatev);
})();
