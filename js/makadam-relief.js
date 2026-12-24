// The gravel roads' relief across (the user, 24. 12. 2026: »Vse makedamkse ceste naj bodo nagubane 3d kot makedamksa proga v indiji«): what
// Killar's road has from its own generator (tools/killar-cesta.mjs, killarCross in js/tracks/killar.js; Killar itself stays as it is, its
// own numbers and its own drawing), for any gravel road from the track's own lists. Two halves:
//
//   MakadamRelief.cross(opts)  -> def.cross of a track (Core: Track.bankAt, Track.relief): (s, d, out) => out.dy, out.sl, the surface's
//     height over the road's profile at d m from its middle (+ right) and its slope across there. The cars' step, the marks, the traffic and
//     the debris read it as they read Killar's; js/core.js is as it was (no physics code changed: the road under the wheels is the
//     track's data). Made as the track is built, from the track alone (seeded: the same road every time):
//       - the tilt across (camber): stretches of 20-60 m, each tilted 2-3 % one way or the other about the road's middle (one half a
//         little lower, the other as much higher), banked into bends tighter than 150 m, toward a drop (def.drops) at most 0.9 %; level
//         within 10 m of a bend tighter than minR (24. 12. 2026: the tilt's low side, rising again to the road's edge along the inside
//         of a tight bend, sent the cars wide);
//       - bowls: a wide hollow along the inside of a bend of 35-150 m (none in a hairpin: Killar's def.noRuts, 21. 12. 2026, the cars lost
//         their grip in the banked hollow of a tight bend by the edge; none where a drop is on the inside);
//       - on the straighter road, by turns left and right: a hollow on one half, a ridge, a rut that crosses the road at a slant; a third
//         of the hollows with a ridge on the other half; none in a bend tighter than 60 m or an S; never a ridge on a drop's side;
//       - the limits: nowhere steeper across than 15 % where the cars drive, nowhere deeper than 0.36 m (a feature over them is lowered);
//       - quiet (level, eased in over 15 m): the start and its grid, the finish, the checkpoints, bridges, side roads' mouths and
//         crossings, passing places, opts.quiet, and every stretch that is not gravel (def.surf: the asphalt stays smooth, the relief
//         withdraws 15 m before the surfaces meet). The road's edges stay as they were: the relief fades to nothing over the last
//         0.4 of the half width, a rut by the edge is closed by a bank.
//     Sizes across scale with the road's half width over Killar's 4.5 m. opts: { K: strength (1.3 = Killar's; 0 none), seed, quiet:
//     [[from, to], ...] and noRuts: [[from, to], ...] (m after the start line), drops: as def.drops, bowls: false for none, minR: the tightest bend with a hollow, ridge or
//     crossing rut (60 m; a slow narrow road: less), esses: true for those in an S as well, afterFinish: true for the relief on the road
//     past the finish line too (a road whose gravel is there), soft: [[from, to, k], ...] (m after the start line; the
//     features there k times as high, 0 = none, eased over 15 m; laid after the others, so the rest of the road stays as it is) }.
//
//   MakadamRelief.finish(o, T, THREE) (the surface's own at.draw: World's finish calls T.bankAt.draw once the world is built, whatever the
//     track's own builder: on every device and in the pictures the same) -> the world drawn on that surface: every vertex lying on the
//     road (the road's own mesh, its decals, lines and wear) moves to the surface's height; the road's triangles wider than a metre
//     across (a road narrower than Killar's: as much less) are split first, those that end on the road's edge too (the outer strip
//     would be one flat face otherwise: the drawn road up to 10 cm over the one the wheels feel), until the drawn road is within
//     1.5 cm of the surface at an edge's middle. The road is shaded twice over (24. 12. 2026: the relief has to be seen in the dry, in
//     the rain and in the headlights): its normals lean with the surface (x NORMAL x at.gain: the light, the sun's and the
//     headlights', sees the slopes), and its vertex colours by its height r and its slopes along (r') and across (r_d, from the
//     sun's side sg), k x clamp(1 - 7 r' - 4.5 r_d sg + 0.7 r, 0.52, 1.4), the slopes x at.gain and the height x at.gainH (a wider road
//     or a weaker relief than Killar's: as much more, at most 2.5 times, so that a shallow hollow on a wide road reads as Killar's).
var MakadamRelief = (function () {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const W_REF = 4.5, K_REF = 1.3, SL_MAX = 0.15, DEEP = 0.36, EDGE = 0.6, NORMAL = 1.2;   // (EDGE: the road's outermost vertices wander this far past its half width at the most)

  // the relief of track T (being built: its line, widths, start, finish and checkpoints are there; its heights are not asked for)
  function build(T, o) {
    o = o || {};
    const def = T.def || {}, N = T.N, ds = T.ds, len = T.len, open = !!T.open, S0 = T.startS || 0, W = T.w, sc = W / W_REF, E0 = 0.6 * W;
    const kk = (o.K == null ? 1 : +o.K) / K_REF; if (!(kk > 0) || !(N > 20)) return null;
    const SEED = (o.seed | 0) || 7, idx = (s) => clamp(Math.round(s / ds), 0, N - 1), wrap = (s) => open ? s : ((s % len) + len) % len;
    // ---- where the road is gravel (as Core's def.surf: def.roadSurface, then the rows in their order) ----
    const grav = new Uint8Array(N).fill(def.roadSurface === 'makadam' ? 1 : 0);
    for (const [a, b, c] of def.surf || []) { const n = Math.max(0, Math.round((b - a) / ds)); for (let j = 0; j <= n; j++) { const s = S0 + a + j * ds; if (open && (s < 0 || s > len)) continue; grav[idx(wrap(s))] = c === 'makadam' ? 1 : 0; } }
    // ---- the quiet places (m along the road) ----
    const Q = [], quiet = (a, b) => { if (open) { Q.push([a, b]); return; } a = wrap(a); b = wrap(b); if (a <= b) Q.push([a, b]); else Q.push([a, len], [0, b]); };
    if (open) { Q.push([0, S0 + 45], [(T.finishS || len) - 20, o.afterFinish && T.finishS ? Math.min(len, T.finishS + 15) : len]); if (o.afterFinish) Q.push([len - 30, len]); } else { quiet(S0 - 70, S0 + 45); Q.push([0, 12], [len - 12, len]); }   // (a circuit: the grid behind the line; the lap's seam)
    for (const c of T.cpS || []) quiet(c - 8, c + 8);
    for (const r of def.bridges || []) quiet(S0 + r[0] - 10, S0 + r[1] + 10);
    for (const r of def.tunnels || []) if (Array.isArray(r) && r.length >= 2 && r[1] > r[0]) quiet(S0 + r[0] - 10, S0 + r[1] + 10);
    for (const d of def.pulls || []) if (typeof d === 'number') quiet(S0 + d - 22, S0 + d + 22);
    for (const L of [def.sideRoads, def.prehodi, def.odcepi]) for (const r of L || []) if (Array.isArray(r) && typeof r[0] === 'number') { const h = (+r[7] || 3) + 10; quiet(S0 + r[0] - h, S0 + r[0] + h); }
    for (const r of o.quiet || []) quiet(S0 + r[0], S0 + r[1]);
    for (let i = 0; i < N;) { if (grav[i]) { i++; continue; } let j = i; while (j < N && !grav[j]) j++; Q.push([i * ds - ds, (j - 1) * ds + ds]); i = j; }   // (not gravel)
    if (!grav.some(v => v)) return null;
    const QR = Q.slice(); for (const r of o.noRuts || []) { const a = wrap(S0 + r[0]), b = wrap(S0 + r[1]); if (a <= b) QR.push([a, b]); else QR.push([a, len], [0, b]); }
    const inZone = (Z, a, b, m) => Z.some(([x, y]) => b >= x - m && a <= y + m);
    const DR = (def.drops || []).concat(o.drops || []), dropIn = (a, b, sd) => DR.some(([x, y, q]) => q === sd && b >= S0 + x && a <= S0 + y);
    // ---- the bends (the line's curvature, + a right-hander, smoothed over 10 m) and the speed a car has there (for the features' lengths) ----
    const kH = new Float32Array(N); for (let i = 0; i < N; i++) { let t = 0, n = 0; for (let d = -2; d <= 2; d++) { const j = open ? i + d : (i + d + N) % N; if (j >= 0 && j < N) { t += T.k[j]; n++; } } kH[i] = t / n; }
    const kRange = (a, b) => { let lo = 0, hi = 0; for (let j = idx(Math.max(0, a)); j <= idx(Math.min(len, b)); j++) { lo = Math.min(lo, kH[j]); hi = Math.max(hi, kH[j]); } return [lo, hi]; };
    const v = new Float32Array(N); for (let i = 0; i < N; i++) v[i] = clamp(Math.sqrt(8 / Math.max(1e-4, Math.abs(kH[i]))), 8, 38);
    for (let i = N - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * 6 * ds));
    for (let i = 1; i < N; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * 3 * ds));
    // ---- the features: [s (m along the road), d0 (m from the middle, + right), height, half-length a, half-width b, level half-length p, skew q] ----
    // h exp(-u^2 - v^2), u = max(0, |x| - p) / a, v = (d - d0 - q x) / b (Killar's record, js/tracks/killar.js; here along the road, not after the line)
    const R = [];
    if (o.bowls !== false) for (let i = 0; i < N;) {   // the bowls
      const sg = kH[i] > 1 / 150 ? 1 : kH[i] < -1 / 150 ? -1 : 0; if (!sg) { i++; continue; }
      let j = i, km = 0; while (j < N && kH[j] * sg > 1 / 150) { km = Math.max(km, kH[j] * sg); j++; }
      const a0 = i * ds, b0 = Math.min(len, (j - 1) * ds + 10); i = j;
      if (km > 1 / (o.bowlR || 60) || dropIn(a0, b0, sg)) continue;
      const a = 8, m = 1.8 * a; let P = [[a0, b0]];
      for (const [x, y] of QR) P = [].concat(...P.map(([p, q]) => [[p, Math.min(q, x - m)], [Math.max(p, y + m), q]].filter(([u, w]) => w - u >= 10)));
      const h = -(0.2 + 0.12 * clamp((km - 1 / 150) / (1 / 40 - 1 / 150), 0, 1)) * kk;
      for (const [p, q] of P) R.push([(p + q) / 2, sg * 1.5 * sc, h, a, 3 * sc, (q - p) / 2, 0, 'B']);
    }
    const bowls = R.map(r => [r[0] - r[5] - 2.2 * r[3], r[0] + r[5] + 2.2 * r[3]]);
    const MINR = o.minR || 60;
    { const R2 = rng(SEED + 1000); let side = R2() < 0.5 ? -1 : 1;
      for (let s = 10 + 20 * R2(); s < len - 10;) {
        const u2 = R2(), u3 = R2(), u4 = R2(), u5 = R2(), u6 = R2(), u7 = R2(), vv = v[idx(s)], a = clamp(0.2 * vv, 6, 11) * (0.9 + 0.3 * R2());
        let p = u6 < 0.35 ? 8 + 14 * u5 : 0; const kind = u7 < 0.5 ? 'T' : u7 < 0.78 ? 'R' : 'X'; if (kind === 'X') p = 6 + 6 * u5;
        const ext = p + 2.2 * a, [klo, khi] = kRange(s - ext, s + ext), kx = Math.max(khi, -klo), [xlo, xhi] = kRange(s - ext - 30, s + ext + 10);   // (x: the way out of a tight bend, where a car runs wide)
        const step = (p + a) * (1.3 + 0.6 * R2());
        if (inZone(QR, s - ext, s + ext, 0) || inZone(bowls, s - ext, s + ext, 4) || kx > 1 / MINR || Math.max(xhi, -xlo) > 1 / MINR || (!o.esses && khi > 1 / 300 && klo < -1 / 300)) { s += Math.min(step, 12); continue; }
        const amp = clamp(1 - 0.6 * (kx - 1 / 300) / (1 / 60 - 1 / 300), 0.4, 1) * kk;
        const bend = khi > 1 / 300 ? 1 : klo < -1 / 300 ? -1 : 0, dl = dropIn(s - ext, s + ext, -1), dr = dropIn(s - ext, s + ext, 1);
        let sd = bend || side; side = -side;   // (in a bend the hollow along its inside; on a straight by turns)
        const put = (d0, h, b, q) => R.push([s, d0 * sc, h, a, b * sc, p, q ? q * sc : 0, kind]);
        if (kind === 'T') { put(sd * (1.9 + 0.7 * u3), -(0.18 + 0.14 * u2) * amp, 1.9 + 0.5 * u4);
          if (u5 < 0.3 && !bend && !(sd > 0 ? dl : dr)) put(-sd * (1.6 + 0.6 * u4), (0.1 + 0.08 * u3) * amp, 1.8 + 0.4 * u2); }
        else if (kind === 'R') { if (bend) sd = -bend; if (sd > 0 ? dr : dl) sd = -sd; if (!(sd > 0 ? dr : dl)) put(sd * (1.5 + 0.8 * u3), (0.12 + 0.1 * u2) * amp, 1.8 + 0.4 * u4); }
        else put(0, -(0.16 + 0.1 * u2) * amp, 2 + 0.4 * u4, -sd * 2.2 / (p + a));
        s += step;
      } }
    // opts.soft: [[from, to, k], ...] (m after the start line): the relief there k times as strong (0: none), eased in over 15 m; the features
    // are scaled after they are all laid, so the rest of the road stays as it was
    const SOFT = (o.soft || []).map(r => [S0 + r[0], S0 + r[1], r[2] == null ? 0.5 : +r[2]]);
    const softAt = (s) => { let f = 1; for (const [a, b, k] of SOFT) f = Math.min(f, k + (1 - k) * ease(s < a ? (a - s) / 15 : s > b ? (s - b) / 15 : 0)); return f; };
    if (SOFT.length) { for (const r of R) r[2] *= softAt(r[0]); for (let i = R.length - 1; i >= 0; i--) if (Math.abs(R[i][2]) < 0.02) R.splice(i, 1); }
    // ---- the tilt across, per sample (+ the right side higher: the left lower) ----
    const tilt = new Float32Array(N);
    { const R3 = rng(SEED + 2000), tl = new Float32Array(N);
      for (let s = 0; s < len;) {
        const b = Math.min(len, s + 20 + 40 * R3()), u = R3(), u2 = R3(), [klo, khi] = kRange(s - 40, b), dl = dropIn(s - 20, b + 20, -1), dr = dropIn(s - 20, b + 20, 1);
        const right = khi > 1 / 150 && khi >= -klo, into = right ? -1 : klo < -1 / 150 ? 1 : 0;
        let sd; if (dl !== dr) { const hill = dl ? -1 : 1; sd = into === hill || u < 2 / 3 ? hill : -hill; } else sd = into || (u < 0.5 ? -1 : 1);
        const c = sd * ((sd > 0 ? dl : dr) ? 0.005 + 0.004 * u2 : 0.02 + 0.01 * u2) * kk * K_REF / 1.3;
        for (let j = idx(s); j <= idx(b); j++) tl[j] = kH[j] > 1 / 150 ? -Math.abs(c) : kH[j] < -1 / 150 ? Math.abs(c) : c;   // (in a bend always into it: an S inside one stretch)
        s = b;
      }
      // a tight bend stays level across (24. 12. 2026): the tilt's low side has to rise again to the road's edge, and there, along the inside
      // of the bend where the cars cut it, that rise leans against the bend (8 % on a 7 m half width: the cars ran wide after it in the rain)
      { const n = Math.round(10 / ds), tight = new Uint8Array(N); for (let i = 0; i < N; i++) if (Math.abs(kH[i]) > 1 / MINR) for (let j = Math.max(0, i - n); j <= Math.min(N - 1, i + n); j++) tight[j] = 1;
        for (let i = 0; i < N; i++) if (tight[i]) tl[i] = 0; }
      const box = (a, r) => { const q = new Float32Array(N); for (let i = 0; i < N; i++) { let t = 0; for (let d = -r; d <= r; d++) t += a[clamp(i + d, 0, N - 1)]; q[i] = t / (2 * r + 1); } return q; };
      const rr = Math.max(1, Math.round(6 / ds)), sm = box(box(tl, rr), rr);
      for (let i = 0; i < N; i++) { const s = i * ds; let f = 1; for (const [a, b] of Q) f = Math.min(f, ease(s < a - 10 ? (a - 10 - s) / 15 : s > b + 10 ? (s - b - 10) / 15 : 0));
        let c = sm[i] * f * softAt(s); if (dropIn(s - 20, s + 20, -1)) c = Math.min(c, 0.009); if (dropIn(s - 20, s + 20, 1)) c = Math.max(c, -0.009); tilt[i] = c; }
    }
    const tiltAt = (s) => { const f = s / ds, j = Math.floor(f); return j >= 0 && j < N - 1 ? tilt[j] + (tilt[j + 1] - tilt[j]) * (f - j) : 0; };
    // ---- the surface (as killarCross) ----
    const BS = 2, nb = Math.ceil(len / BS) + 1; let near = [];
    const bucket = () => { near = []; R.forEach((r, k) => { const e = r[5] + 3 * r[3]; for (let i = Math.max(0, Math.floor((r[0] - e) / BS)); i <= Math.min(nb - 1, Math.floor((r[0] + e) / BS)); i++) (near[i] || (near[i] = [])).push(k); }); };
    const at = (s, d, out) => {
      out.dy = 0; out.sl = 0; const ad = Math.abs(d); if (!(ad < W)) return out;
      if (!open) { s %= len; if (s < 0) s += len; }
      // the tilt turns about the road's middle (24. 12. 2026; before about its high side's edge: the low side then lay twice as deep and its
      // way back up to the road's edge was a 9 % bank against a car that ran along it)
      const L = near[Math.floor(s / BS)], c = tiltAt(s);
      let y = c * d, sl = c;
      if (L) for (let n = 0; n < L.length; n++) { const r = R[L[n]], x = s - r[0], u = Math.max(0, Math.abs(x) - r[5]) / r[3], w = (d - r[1] - r[6] * x) / r[4], g = r[2] * Math.exp(-u * u - w * w); y += g; sl -= 2 * w / r[4] * g; }
      if (ad > E0) { const t = (ad - E0) / (W - E0), e = 0.5 + 0.5 * Math.cos(Math.PI * t); sl = sl * e - y * 0.5 * Math.PI / (W - E0) * Math.sin(Math.PI * t) * Math.sign(d); y *= e; }
      out.dy = y; out.sl = sl; return out;
    };
    // ---- the limits: no feature leaves the road steeper across than 15 % or deeper than 0.36 m where the cars drive ----
    { const o2 = { dy: 0, sl: 0 }, nd = 13;
      for (let pass = 0; pass < 4; pass++) { bucket(); let any = false;
        for (const r of R) { const e = r[5] + 2.2 * r[3]; let over = 1;
          for (let x = -e; x <= e; x += 2) for (let c = 0; c < nd; c++) { const d = -E0 + 2 * E0 * c / (nd - 1); at(r[0] + x, d, o2); over = Math.max(over, Math.abs(o2.sl) / SL_MAX, -o2.dy / DEEP); }
          if (over > 1.001) { r[2] = r[2] / over * 0.98; any = true; } }
        if (!any) break; }
      bucket(); }
    at.makadam = true; at.gain = clamp(sc / kk, 1, 2.5); at.gainH = clamp(1 / kk, 1, 2.5); at.draw = finish; at.tilt = tiltAt; at.features = R; at.quiet = Q; at.W = W; at.E0 = E0;
    return at;
  }
  const cross = (o) => (T) => build(T, o);

  // ---- the world on the surface ----
  // (x, y, z) -> the road's s, d and height there, by the nearest sample of the line at about that height (a hairpin's other leg, a road
  // under a bridge: not that one); false away from the road
  function locator(T, pad) {
    const N = T.N, ds = T.ds, px = T.px, pz = T.pz, nx = T.nx, nz = T.nz, hy = T.hy, CELL = 8, H = new Map(), key = (cx, cz) => cx * 65536 + cz, R2 = (T.w + pad + ds) * (T.w + pad + ds);
    for (let i = 0; i < N; i++) { const k = key(Math.floor(px[i] / CELL), Math.floor(pz[i] / CELL)); const a = H.get(k); if (a) a.push(i); else H.set(k, [i]); }
    const reach = Math.ceil((T.w + pad + ds) / CELL), open = !!T.open, L = { s: 0, d: 0, y: 0 };
    return (x, y, z) => {
      const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let bi = -1, bd = R2;
      for (let a = -reach; a <= reach; a++) for (let b = -reach; b <= reach; b++) { const A = H.get(key(cx + a, cz + b)); if (!A) continue;
        for (let n = 0; n < A.length; n++) { const i = A[n], dy = y - hy[i]; if (dy > 2.5 || dy < -2.5) continue; const dx = x - px[i], dz = z - pz[i], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } } }
      if (bi < 0) return null;
      const i = bi, tx = nz[i], tz = -nx[i];   // (the road's direction: its right is (nx, nz); the sign found below)
      const ip = open ? Math.min(N - 1, i + 1) : (i + 1) % N, im = open ? Math.max(0, i - 1) : (i + N - 1) % N;
      const fx = px[ip] - px[im], fz = pz[ip] - pz[im], sgn = fx * tx + fz * tz >= 0 ? 1 : -1, al = ((x - px[i]) * tx + (z - pz[i]) * tz) * sgn;
      const j = al >= 0 ? ip : im, f = clamp(Math.abs(al) / ds, 0, 1), bx = px[i] + (px[j] - px[i]) * f, bz = pz[i] + (pz[j] - pz[i]) * f;
      let mx = nx[i] + (nx[j] - nx[i]) * f, mz = nz[i] + (nz[j] - nz[i]) * f; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      L.s = i * ds + clamp(al, -ds, ds); L.d = (x - bx) * mx + (z - bz) * mz; L.y = hy[i] + (hy[j] - hy[i]) * f; L.i = i; L.mx = mx; L.mz = mz; L.tx = tx * sgn; L.tz = tz * sgn;
      return L;
    };
  }
  const isIdentity = (m) => { const e = m.elements; return e[0] === 1 && e[5] === 1 && e[10] === 1 && e[15] === 1 && !e[1] && !e[2] && !e[4] && !e[6] && !e[8] && !e[9] && !e[12] && !e[13] && !e[14] && !e[3] && !e[7] && !e[11]; };
  // a mesh's triangles on the road split until none is wider across the road than SPAN (an edge is split by its own two ends alone: the
  // same on both triangles that share it, no cracks); every attribute carried to the new points
  function split(THREE, g, onRoad, nearRoad, loc, SPAN, dyAt, TOL) {
    const names = Object.keys(g.attributes), A = names.map(n => g.attributes[n]), nv0 = A[0].count;
    if (g.groups && g.groups.length > 1) return false;
    const pos = g.attributes.position, P = Array.from(pos.array.subarray ? pos.array.subarray(0, nv0 * 3) : pos.array), D = new Array(nv0), ON = new Array(nv0), NR = new Array(nv0);
    const data = A.map(a => Array.from(a.array)), sz = A.map(a => a.itemSize), pi = names.indexOf('position');
    for (let i = 0; i < nv0; i++) { const l = loc(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); ON[i] = !!(l && onRoad(l)); NR[i] = !!(l && nearRoad(l)); D[i] = l ? l.d : 0; }
    let I = g.index ? Array.from(g.index.array) : Array.from({ length: nv0 }, (_, i) => i), changed = false;
    for (let pass = 0; pass < 4; pass++) {
      const mid = new Map(), out = []; let any = false;
      // an edge is cut where its ends lie more than SPAN apart across the road and the surface leaves the straight edge by more than TOL
      // (at its quarters and its middle): a flat or evenly cambered stretch keeps the triangles it had. An edge that ends on the road's
      // own edge (its outermost vertices, where the relief is nothing) is cut as any other: the outer strip follows the surface too
      const nd = new Map(), need = (a, b) => { if (!NR[a] || !NR[b] || !(ON[a] || ON[b]) || Math.abs(D[a] - D[b]) <= SPAN) return false;
        const k = a < b ? a * 4194304 + b : b * 4194304 + a; let r = nd.get(k); if (r != null) return r;
        const d = data[pi], ya = dyAt(d[a * 3], d[a * 3 + 1], d[a * 3 + 2]), yb = dyAt(d[b * 3], d[b * 3 + 1], d[b * 3 + 2]); r = false;
        for (let q = 1; q < 4 && !r; q++) { const t = q / 4, u = 1 - t; r = Math.abs(dyAt(d[a * 3] * u + d[b * 3] * t, d[a * 3 + 1] * u + d[b * 3 + 1] * t, d[a * 3 + 2] * u + d[b * 3 + 2] * t) - (ya * u + yb * t)) > TOL; }
        nd.set(k, r); return r; };
      const mp = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mid.get(k); if (m != null) return m;
        m = D.length; for (let q = 0; q < data.length; q++) { const n = sz[q], d = data[q]; for (let c = 0; c < n; c++) d.push((d[a * n + c] + d[b * n + c]) / 2); }
        const x = data[pi][m * 3], y = data[pi][m * 3 + 1], z = data[pi][m * 3 + 2], l = loc(x, y, z); ON.push(!!(l && onRoad(l))); NR.push(!!(l && nearRoad(l))); D.push(l ? l.d : (D[a] + D[b]) / 2); mid.set(k, m); return m; };
      for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], ab = need(a, b), bc = need(b, c), ca = need(c, a), n = ab + bc + ca;
        if (!n) { out.push(a, b, c); continue; } any = true;
        if (n === 3) { const x = mp(a, b), y = mp(b, c), z = mp(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
        else if (n === 1) { if (ab) { const x = mp(a, b); out.push(a, x, c, x, b, c); } else if (bc) { const x = mp(b, c); out.push(a, b, x, a, x, c); } else { const x = mp(c, a); out.push(a, b, x, x, b, c); } }
        else { const [p, q, r] = !ab ? [b, c, a] : !bc ? [c, a, b] : [a, b, c];   // (p-q and q-r split; r-p whole)
          const x = mp(p, q), y = mp(q, r); out.push(x, q, y, p, x, y, p, y, r); } }
      I = out; if (!any) break; changed = true;
    }
    if (!changed) return false;
    const nv = D.length;
    names.forEach((n, q) => { const a = A[q], C = a.array.constructor, na = new THREE.BufferAttribute(new C(data[q]), a.itemSize, a.normalized); g.setAttribute(n, na); });
    g.setIndex(nv > 65535 ? new THREE.BufferAttribute(new Uint32Array(I), 1) : new THREE.BufferAttribute(new Uint16Array(I), 1));
    g.clearGroups(); g.setDrawRange(0, Infinity);
    return true;
  }
  function finish(o, T, THREE) {
    const at = T && T.bankAt; if (!at || !at.makadam || !o || !o.root || !THREE) return null;
    const W = T.w, loc = locator(T, 0.5), o2 = { dy: 0, sl: 0 }, oa = { dy: 0, sl: 0 }, ob = { dy: 0, sl: 0 }, ds = T.ds, def = T.def || {};
    const su = (def.look && def.look.sunOff) || [0, 1, 0], sh = Math.hypot(su[0], su[2]) || 1;
    const onRoad = (l) => Math.abs(l.d) < W - 0.02 && l.yv - l.y > -0.06 && l.yv - l.y < 0.16, nearRoad = (l) => Math.abs(l.d) < W + EDGE && l.yv - l.y > -0.06 && l.yv - l.y < 0.16;
    const seen = new Set(), st = { meshes: 0, moved: 0, split: 0, shaded: 0, turned: 0 }, G = at.gain || 1, GH = at.gainH || 1, GN = NORMAL * G;
    o.root.updateMatrixWorld(true);
    o.root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) return;
      const g = m.geometry; if (seen.has(g)) return; seen.add(g);
      if (!isIdentity(m.matrixWorld)) return;
      let pos = g.attributes.position; if (pos.isInterleavedBufferAttribute || pos.itemSize !== 3 || (pos.usage && pos.usage !== THREE.StaticDrawUsage)) return;
      if (g.morphAttributes && Object.keys(g.morphAttributes).length) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      // which vertices lie on the road
      let n = pos.count, P = pos.array, on = 0;
      const yv = (l, y) => { l.yv = y; return l; };
      for (let i = 0; i < n; i++) { const l = loc(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (l && onRoad(yv(l, P[i * 3 + 1]))) on++; }
      if (!on) return;
      const col0 = g.attributes.color, road = on >= 0.3 * n && !!col0 && !col0.isInterleavedBufferAttribute;
      // (a mesh that multiplies what lies under it, a damp film or a shade: moved and split with the road, its shade is the road's own under it)
      const mul = !!m.material && m.material.blending === THREE.MultiplyBlending;
      if (road && n < 400000 && Object.keys(g.attributes).every(k => !g.attributes[k].isInterleavedBufferAttribute)) {
        const locY = (x, y, z) => { const l = loc(x, y, z); return l ? yv(l, y) : null; };
        const dyAt = (x, y, z) => { const l = loc(x, y, z); if (!l) return 0; at(l.s, l.d, o2); return o2.dy; };
        if (split(THREE, g, onRoad, nearRoad, locY, Math.min(1, W / W_REF), dyAt, 0.015)) { st.split++; pos = g.attributes.position; n = pos.count; P = pos.array; }
      }
      const col = g.attributes.color, C = col && !col.isInterleavedBufferAttribute && col.itemSize >= 3 ? col.array : null, cs = col ? col.itemSize : 3, cf = C && C.constructor.name === 'Float32Array' ? C : null;
      const nor = g.attributes.normal, NA = nor && !nor.isInterleavedBufferAttribute && nor.itemSize === 3 && nor.array.constructor.name === 'Float32Array' ? nor.array : null;
      let moved = 0, turned = 0;
      for (let i = 0; i < n; i++) {
        const y = P[i * 3 + 1], l = loc(P[i * 3], y, P[i * 3 + 2]); if (!l || !onRoad(yv(l, y))) continue;
        at(l.s, l.d, o2); if (!o2.dy && !o2.sl) continue;
        P[i * 3 + 1] = y + o2.dy; moved++;
        const up = NA && NA[i * 3 + 1] > 0.9, tone = cf && road && !mul; if (!up && !tone) continue;
        at(l.s - ds, l.d, oa); at(l.s + ds, l.d, ob); const rs = (ob.dy - oa.dy) / (2 * ds), rd = o2.sl;
        if (up) { const ax = -GN * (rs * l.tx + rd * l.mx), az = -GN * (rs * l.tz + rd * l.mz), q = 1 / Math.sqrt(1 + ax * ax + az * az); NA[i * 3] = ax * q; NA[i * 3 + 1] = q; NA[i * 3 + 2] = az * q; turned++; }
        if (tone) {
          const k = l.i, lit = (su[0] * T.nx[k] + su[2] * T.nz[k]) / sh, sg = lit < 0 ? Math.min(-0.5, lit) : Math.max(0.5, lit);
          const rk = clamp(1 - 7 * G * rs - 4.5 * G * rd * sg + 0.7 * GH * o2.dy, 0.52, 1.4);
          cf[i * cs] *= rk; cf[i * cs + 1] *= rk; cf[i * cs + 2] *= rk; st.shaded++; }
      }
      if (moved) { pos.needsUpdate = true; if (col) col.needsUpdate = true; if (turned) { nor.needsUpdate = true; st.turned += turned; } g.computeBoundingSphere(); if (g.boundingBox) g.computeBoundingBox(); st.meshes++; st.moved += moved; }
    });
    o.makadamRelief = st;
    return st;
  }
  return { cross, build, finish, locator };
})();
