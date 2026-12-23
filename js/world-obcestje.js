/* =========================================================================
   WORLD — OBCESTJE, the shared roadside details (Matejeva odločitev 3. 12. 2026, točka 2; #1125): the kerbs, the delineator posts, the
   traffic signs (stop, give way, the pedestrian crossing's sign; their stripes on the asphalt are World.cesta.precne's), and the chevron
   panels in the tight bends. Only the look: no collider, the physics as it was. A builder hands dodaj(gr, i0, i1) a ribbon: Livorno and
   Hiva their barrier's own (no draw call more), Hakone and Koli one of its own for each 60-sample chunk (a draw call more for each
   chunk that has anything in it). By the sources only (OSM, ODbL, README »Zasluge«):
   - robniki (the kerbs): where the land cover is a settlement (a builder's lc(x, z), e.g. ESA WorldCover / OSM landuse) and the barrier is
     at least 0.8 m from the asphalt;
   - smerniki (the delineator posts): outside the settlements, every smerRed m, every smerGost m where the radius is under smerR (the
     country's look: SLOG);
   - znaki (the signs): OSM's nodes on the lap's own ways (onRoad: [s, kind, x]: kind 0 a marked crossing, 1 stop, 2 give way; x the lane);
   - puščice (the chevrons): bends tighter than puscR m turning puscKot deg or more, outside the settlements, a panel every puscKorak m.
   HOW ANOTHER TRACK TAKES IT (one PR per group of tracks, never test: true or pending: true, CLAUDE.md):
   1. its data: onRoad from OSM (tools/livorno/build.py on_road() shows how: highway=crossing, stop, give_way on the lap's ways);
   2. an entry in PROGE below (the country's look in slog; the thresholds only where the sources say otherwise);
   3. in its builder: const OB = World.obcestje.za(id) ? World.obcestje.gradi(T, { id, Pt, lc, onRoad, brez }) : null; and in each
      barrier-ribbon chunk OB && OB.dodaj(gr, c0, c1) (gr: a ribbon with row(points, colours), link(a, b, 0, n) and I, as js/world-livorno.js);
   4. tests/golden/perf.json stays under its limits (npm run golden:update after the check).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined') return;
  /* the tracks that take it and their own settings (over PRIVZETO): slog the country's look of the posts */
  const PROGE = { livorno: { slog: 'it' } };
  const PRIVZETO = { slog: 'it', nas: 0.5, nasMin: 40, smerRed: 25, smerGost: 10, smerR: 120, puscR: 45, puscKot: 45, puscKorak: 10 };
  /* the delineator posts by country (white post, its band, the reflector on the right and on the left of the lap's drivers) */
  const SLOG = {
    it: { pas: [0.09, 0.09, 0.1], desno: [0.95, 0.12, 0.08], levo: [1, 1, 0.96] },   // (Italy's codice della strada: a black band, red right, white left)
  };
  const ST = { robM: 0, smer: 0, znaki: 0, pusc: 0 };   // (what the last build drew: tests, the PR's numbers)
  const za = (id) => !!PROGE[id] && !API.izkl;   // (izkl: the »before« pictures turn it off)
  /* ---- a post: x, z, from y0 up to y1, w square (its faces turned to the road's direction tx, tz) ---- */
  function post(gr, x, z, y0, y1, w, tx, tz, col) {
    const a = w / 2, nx = -tz, nz = tx, Q = (u, v, y) => [x + tx * u + nx * v, y, z + tz * u + nz * v];
    const r0 = gr.row([Q(-a, -a, y0), Q(a, -a, y0), Q(a, a, y0), Q(-a, a, y0), Q(-a, -a, y0)], [col, col, col, col, col]);
    const r1 = gr.row([Q(-a, -a, y1), Q(a, -a, y1), Q(a, a, y1), Q(-a, a, y1), Q(-a, -a, y1)], [col, col, col, col, col]);
    gr.link(r0, r1, 0, 4);
  }
  const KERB = [0.7, 0.69, 0.66], KERBT = [0.82, 0.81, 0.78], BEL = [0.93, 0.93, 0.9], CRN = [0.09, 0.09, 0.1], RDE = [0.8, 0.1, 0.08], MOD = [0.1, 0.3, 0.68], SIV = [0.6, 0.62, 0.63];
  /* ---- gradi(T, o): o = { id, Pt(i, off, h), lc(x, z): the settlement's share of the land cover there, onRoad: [s, kind, x], brez(i):
     nothing at sample i (a bridge, the start), rez: World.cesta.stranske's openings [left, right] (the side roads' mouths: no kerb, no post and
     no sign in them), rezRob: their bit for the kerb (1 the barrier's opening, default; 2 the edge line's; the kerb keeps out of the edge line's
     opening either way, the side road's asphalt lies there) }; returns { dodaj(gr, i0, i1), nas, R, mesta } ---- */
  function gradi(T, o) {
    const N = T.N, ds = T.ds, det = API.det, Pt = o.Pt, P = Object.assign({}, PRIVZETO, PROGE[o.id] || {}), SL = SLOG[P.slog] || SLOG.it;
    for (const k in ST) ST[k] = 0;
    const nas = new Uint8Array(N), R = new Float32Array(N), smer = new Int8Array(N);
    for (let i = 0; i < N; i++) nas[i] = o.lc(T.px[i], T.pz[i]) >= P.nas ? 1 : 0;
    { const min = Math.round(P.nasMin / ds);   // (no settlement or gap in one shorter than 40 m)
      for (const v of [0, 1]) for (let i = 0; i < N; i++) if (nas[i] === v) { let e = 0; while (e < N && nas[(i + e) % N] === v) e++; if (e < min && e < N) for (let k = 0; k < e; k++) nas[(i + k) % N] = 1 - v; i += e - 1; } }
    for (let i = 0; i < N; i++) {   // the line's radius over 20 m and the side it turns to (1 right, -1 left)
      const a = ((i - 2) % N + N) % N, b = (i + 2) % N, cr = T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b], dt = Math.asin(Math.max(-1, Math.min(1, cr)));
      R[i] = Math.abs(dt) < 1e-4 ? 1e5 : 4 * ds / Math.abs(dt); smer[i] = (T.tx[b] - T.tx[a]) * T.nx[i] + (T.tz[b] - T.tz[a]) * T.nz[i] > 0 ? 1 : -1;
    }
    const gapAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]) - T.wAt(i);
    const rb = o.rezRob || 1, ustje = (i, side, bit) => !!(o.rez && o.rez[side > 0 ? 1 : 0][i] & (bit || 1 | rb));   // (a side road's mouth; on a slanted road the edge line's opening lies metres from the barrier's)
    /* never a kerb on the asphalt (#1537): on the inside of a bend tighter than the road's half-width the offset line folds back over the road
       (Livorno at 172–178 m and 17189–17195 m), so a row whose inner or outer foot lies within the asphalt of another sample up to 40 m along
       the line is left out (naAsf: [left, right]); a line that never folds, the other tracks' today, keeps every row. And none in the edge
       line's opening of a side road (rb | 2: Livorno's kerb ran over the mouths' asphalt where the barrier's opening lies elsewhere) */
    const naAsf = [new Uint8Array(N), new Uint8Array(N)], KA = Math.round(40 / ds);
    if (det >= 1) for (let i = 0; i < N; i++) { if (!nas[i]) continue; const w = T.wAt(i);
      for (const side of [-1, 1]) for (const off of [w + 0.03, w + 0.21]) { const x = T.px[i] + T.nx[i] * side * off, z = T.pz[i] + T.nz[i] * side * off;
        for (let k = -KA; k <= KA && !naAsf[side > 0 ? 1 : 0][i]; k++) { if (!k) continue; const j = ((i + k) % N + N) % N, dx = x - T.px[j], dz = z - T.pz[j];
          if (Math.abs(dx * T.tx[j] + dz * T.tz[j]) <= ds / 2 && Math.abs(dx * T.nx[j] + dz * T.nz[j]) < T.wAt(j)) naAsf[side > 0 ? 1 : 0][i] = 1; } } }
    const kerbAt = (i, side) => det >= 1 && nas[i] && !o.brez(i) && !ustje(i, side, rb | 2) && gapAt(i, side) >= 0.8 && !naAsf[side > 0 ? 1 : 0][i];
    /* the kerb's profile (P.robnik): 'a' (default, Livorno and the rest) 13 cm, a sharp edge, 4 points; 'b' (group B, the user's choice 11. 12. 2026)
       15 cm with a 4 cm chamfer on the road side, 5 points, and a run's last ~1.5 m sloping down to the ground (f); P.sneg (Koli): a dark face, a snowy top */
    const RB = P.robnik === 'b', SNC = [0.2, 0.2, 0.22], SNT = [0.93, 0.94, 0.97], RW = RB ? 4 : 3;
    const kerbRow = (gr, i, side, f = 1) => { const w = T.wAt(i); let p, c;
      if (RB) { const h = 0.15 * f, k = 0.04 * f; p = [Pt(i, side * (w + 0.03), -0.02), Pt(i, side * (w + 0.03), h - k), Pt(i, side * (w + 0.03 + k), h), Pt(i, side * (w + 0.21), h), Pt(i, side * (w + 0.21), -0.1)]; c = P.sneg ? [SNC, SNC, SNT, SNT, SNT] : [KERB, KERB, KERBT, KERBT, KERB]; }
      else { p = [Pt(i, side * (w + 0.03), -0.02), Pt(i, side * (w + 0.03), 0.13), Pt(i, side * (w + 0.21), 0.13), Pt(i, side * (w + 0.21), -0.1)]; c = [KERB, KERBT, KERBT, KERB]; }
      if (side < 0) { p = p.reverse(); c = c.reverse(); } return gr.row(p, c); };
    /* a flat convex shape in a sign's plane: centre c, u (to the viewer's right) and v (up) in metres, pushed d toward the viewer */
    const lik = (gr, F, pts, col, d) => { const r = gr.row(pts.map(([u, v]) => [F.x + F.ux * u - F.fx * d, F.y + v, F.z + F.uz * u - F.fz * d]), pts.map(() => col)); for (let k = 1; k + 1 < pts.length; k++) gr.I.push(r, r + k, r + k + 1); };
    const krog = (n, r, rot) => { const a = []; for (let k = 0; k < n; k++) { const t = rot + k * 2 * Math.PI / n; a.push([Math.sin(t) * r, Math.cos(t) * r]); } return a; };
    const prav = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    /* the frame of a sign at sample i: side (1 right, -1 left), offset from the centre line, its centre's height, dir (1: it faces the lap's drivers) */
    const okvir = (i, off, h, dir) => { const p = Pt(i, off, h); return { x: p[0], y: p[1], z: p[2], ux: T.nx[i] * dir, uz: T.nz[i] * dir, fx: T.tx[i] * dir, fz: T.tz[i] * dir }; };
    const drog = (gr, i, off, h) => { const p = Pt(i, off, 0); post(gr, p[0], p[2], p[1] - 0.8, p[1] + h, 0.06, T.tx[i], T.tz[i], SIV); };
    const STOP = [   // (the word of the stop sign in bars: [u0, v0, u1, v1] of a letter 0.09 wide and 0.16 tall, then its place)
      [[0, 0.13, 0.09, 0.16], [0, 0.065, 0.03, 0.16], [0, 0.065, 0.09, 0.095], [0.06, 0, 0.09, 0.095], [0, 0, 0.09, 0.03]],
      [[0, 0.13, 0.09, 0.16], [0.03, 0, 0.06, 0.16]],
      [[0, 0, 0.03, 0.16], [0.06, 0, 0.09, 0.16], [0, 0.13, 0.09, 0.16], [0, 0, 0.09, 0.03]],
      [[0, 0, 0.03, 0.16], [0, 0.13, 0.09, 0.16], [0.06, 0.065, 0.09, 0.16], [0, 0.065, 0.09, 0.095]]];
    const znak = (gr, i, side, kind, dir) => {
      for (let k = 0; k < 15 && ustje(i, side); k++) i = (i - dir + N) % N;   // (in a side road's mouth: before it, on its driver's side)
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar - w >= 1.3 ? w + 0.85 : bar + 0.55), F = okvir(i, off, 2.3, dir);
      drog(gr, i, off, 2.3);
      if (kind === 1) {   // stop: a red octagon with a white rim and the word
        lik(gr, F, krog(8, 0.325, Math.PI / 8), SIV, -0.02); lik(gr, F, krog(8, 0.325, Math.PI / 8), BEL, 0.02); lik(gr, F, krog(8, 0.3, Math.PI / 8), RDE, 0.035);
        STOP.forEach((bars, k) => { for (const [u0, v0, u1, v1] of bars) lik(gr, F, prav(-0.225 + k * 0.12 + u0, -0.08 + v0, -0.225 + k * 0.12 + u1, -0.08 + v1), BEL, 0.05); });
      } else if (kind === 2) {   // give way: a white triangle on its point with a red rim
        const t = (r) => [[-r * 0.866, r * 0.5], [r * 0.866, r * 0.5], [0, -r]];
        lik(gr, F, t(0.5), SIV, -0.02); lik(gr, F, t(0.5), RDE, 0.02); lik(gr, F, t(0.32), BEL, 0.035);
      } else {   // a pedestrian crossing, Europe's: a blue square, a white triangle, a walker in it
        lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), SIV, -0.02); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), MOD, 0.02); lik(gr, F, [[-0.24, -0.2], [0.24, -0.2], [0, 0.24]], BEL, 0.035);
        lik(gr, F, krog(6, 0.03, 0), CRN, 0.05); lik(gr, F, [[-0.025, 0.03], [0.03, 0.03], [0.045, -0.07], [-0.03, -0.07]], CRN, 0.05);
        lik(gr, F, [[-0.03, -0.07], [0, -0.07], [-0.06, -0.17], [-0.09, -0.17]], CRN, 0.05); lik(gr, F, [[0.01, -0.07], [0.045, -0.07], [0.09, -0.17], [0.06, -0.17]], CRN, 0.05);
      }
      ST.znaki++;
    };
    const smernik = (gr, i, side) => {   // a white post 1 m tall, its black band and reflector (red on the right, white on the left) to the lap's drivers
      const w = T.wAt(i), p = Pt(i, side * (w + 0.55), 0), b = (y0, y1, col) => { const nx = T.nx[i] * 0.06, nz = T.nz[i] * 0.06, tx = T.tx[i] * 0.03, tz = T.tz[i] * 0.03, ring = (y) => gr.row([[p[0] - nx - tx, y, p[2] - nz - tz], [p[0] + nx - tx, y, p[2] + nz - tz], [p[0] + nx + tx, y, p[2] + nz + tz], [p[0] - nx + tx, y, p[2] - nz + tz], [p[0] - nx - tx, y, p[2] - nz - tz]], [col, col, col, col, col]); gr.link(ring(y0), ring(y1), 0, 4); };
      b(p[1] - 0.3, p[1] + 0.72, BEL); b(p[1] + 0.72, p[1] + 0.92, SL.pas); b(p[1] + 0.92, p[1] + 1, BEL);
      lik(gr, { x: p[0], y: p[1] + 0.82, z: p[2], ux: T.nx[i], uz: T.nz[i], fx: T.tx[i], fz: T.tz[i] }, prav(-0.035, -0.06, 0.035, 0.06), side > 0 ? SL.desno : SL.levo, 0.04);
      ST.smer++;
    };
    const puscica = (gr, i, side, kam) => {   // a chevron panel behind the barrier on the outside of a tight bend: black, a white chevron toward the bend (kam: 1 right, -1 left)
      const bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar + 0.5), F = okvir(i, off, 1.45, 1), s = kam;
      drog(gr, i, off, 1.45); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), SIV, -0.02); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), CRN, 0.02);
      lik(gr, F, [[-0.16 * s, 0.24], [0.02 * s, 0.24], [0.2 * s, 0], [0.02 * s, 0]], BEL, 0.035); lik(gr, F, [[0.02 * s, 0], [0.2 * s, 0], [0.02 * s, -0.24], [-0.16 * s, -0.24]], BEL, 0.035);
      ST.pusc++;
    };
    const mesta = { znaki: [], pusc: [] };   // (where the signs and the chevrons stand, s of the samples: the tests, the pictures)
    const tocke = new Map(), add = (i, f) => { let L = tocke.get(i); if (!L) tocke.set(i, L = []); L.push(f); };
    if (det >= 1) for (const side of [-1, 1]) {   // the posts: every 25 m, every 10 m where the radius is under 120 m
      let od = 1e9;
      for (let i = 0; i < N; i++) { od += ds; if (nas[i] || o.brez(i) || ustje(i, side) || gapAt(i, side) < 1) continue; if (od >= (R[i] < P.smerR ? P.smerGost : P.smerRed) - 0.01) { add(i, (gr) => smernik(gr, i, side)); od = 0; } }
    }
    if (det >= 2) for (const [s, kind, x] of o.onRoad || []) {
      const i = T.idx(s); if (o.brez(i)) continue;
      mesta.znaki.push([i * ds, kind]);
      if (kind === 0) { add(i, (gr) => znak(gr, i, 1, 0, 1)); add(i, (gr) => znak(gr, i, -1, 0, -1)); }
      else add(i, (gr) => znak(gr, i, x < 0 ? -1 : 1, kind, x < 0 ? -1 : 1));
    }
    if (det >= 3) for (let i = 0; i < N; i++) {   // the chevrons: bends tighter than 45 m that turn 45 deg or more, outside the settlements, a panel every 10 m
      if (R[i] >= P.puscR || nas[i]) continue;
      let e = 0, kot = 0; while (e < N && R[(i + e) % N] < P.puscR && smer[(i + e) % N] === smer[i]) { kot += ds / R[(i + e) % N]; e++; }
      if (kot >= P.puscKot * Math.PI / 180) for (let k = 0; k < e; k += Math.max(1, Math.round(P.puscKorak / ds))) { const j = (i + k) % N, sd = -smer[i], km = smer[i]; if (!o.brez(j) && !nas[j]) { mesta.pusc.push(j * ds); add(j, (gr) => puscica(gr, j, sd, km)); } }
      i += e - 1;
    }
    const dodaj = (gr, i0, i1) => {
      for (const side of [-1, 1]) { let prev = -1;
        for (let ii = i0; ii <= i1; ii++) { const i = ii % N; if (!kerbAt(i, side)) { prev = -1; continue; } let f = 1; if (RB) { let d = 99; for (let k = 0; k <= 3; k++) if (!kerbAt((i + k) % N, side) || !kerbAt((i - k + N) % N, side)) { d = k - 1; break; } f = Math.min(1, d * ds / 1.5); }
          const r = kerbRow(gr, i, side, f); if (prev >= 0) { gr.link(prev, r, 0, RW); ST.robM += ds; } prev = r; } }
      for (let i = i0; i < i1; i++) { const L = tocke.get(i); if (L) for (const f of L) f(gr); }
    };
    return (API.zadnje = { dodaj, nas, R, mesta });
  }
  const API = { za, gradi, PROGE, PRIVZETO, SLOG, ST, izkl: false, det: 3, zadnje: null };   // (det 3: all of it, the decision of 3. 12.)
  World.obcestje = API;
})();
