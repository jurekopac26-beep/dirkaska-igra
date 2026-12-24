// Where a garage part must stand on its vehicle (tests/deli-mesto.test.js): the rules, one per element, measured on the drawn vertices.
// Two references, so that a wrong drawing and a wrong mount are both seen:
//   the vehicle itself: the stock outer body's box and surface, its stock parts (headR, tailR, doorR, hood, ...), its axles;
//   the def's mount (mounts.<element>): the drawing at the place the def gives.
//   and between the two, since a wrong mount moves the drawing and the mount alike: the mount against the stock piece it stands for (parts:
//   mirrorR; rep: what leaves the stock body when the element is fitted, the stock exhaust, filler cap, air filter, turbo, battery, grille, flaps) and the axles.
//   vozilo(o)                 o: { id, a, b, mid, rw, hw, shell, parts: { name: vertices }, rep: { element: vertices }, tail, mounts } -> what the rules need
//   mesto(V, el, k, P, tail)  the faults (texts, [] when well placed) of option k of the element el, its vertices P (tail: the lit rear lamps')
//   kolo(h, el, g, still)     the same for a part on the wheel (its own axes: the hub 0, 0; h: { rr, zd } of DELI.build's helper)
// Metres; x forward, y up, z to the right (left < 0). P: three vertices per triangle.
'use strict';
const CELL = 0.05;
const box = (P, keep) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let o = 0; o < P.length; o += 9) {
    if (keep && !keep((P[o] + P[o + 3] + P[o + 6]) / 3, (P[o + 1] + P[o + 4] + P[o + 7]) / 3, (P[o + 2] + P[o + 5] + P[o + 8]) / 3)) continue;
    for (let v = o; v < o + 9; v++) { const j = (v - o) % 3; if (P[v] < b[j]) b[j] = P[v]; if (P[v] > b[j + 3]) b[j + 3] = P[v]; }
  }
  return b[0] <= b[3] ? b : null;
};
const mid = (b, j) => (b[j] + b[j + 3]) / 2;
const right = (x, y, z) => z > 0.02, left = (x, y, z) => z < -0.02;

// the cells (5 cm) the surface goes through, with their neighbours: a point in one of them is within 5 to 10 cm of the surface
const key = (i, j, k) => (i + 200) * 160000 + (j + 200) * 400 + k + 200;
function cells(P) {
  const own = new Set(), all = new Set();
  for (let o = 0; o < P.length; o += 9) {
    const e = Math.max(Math.hypot(P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]), Math.hypot(P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]),
      Math.hypot(P[o + 6] - P[o + 3], P[o + 7] - P[o + 4], P[o + 8] - P[o + 5])), n = Math.max(1, Math.ceil(e / CELL));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v;
      own.add(key(Math.floor((P[o] * w + P[o + 3] * u + P[o + 6] * v) / CELL), Math.floor((P[o + 1] * w + P[o + 4] * u + P[o + 7] * v) / CELL), Math.floor((P[o + 2] * w + P[o + 5] * u + P[o + 8] * v) / CELL))); }
  }
  for (const c of own) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) all.add(c + i * 160000 + j * 400 + k);
  return all;
}
// the height of the skin over each 5 cm of the ground plan (without the stock wing, whose place the garage's takes)
function heights(P) {
  const H = new Map();
  for (let o = 0; o < P.length; o += 9) {
    const e = Math.max(Math.hypot(P[o + 3] - P[o], P[o + 5] - P[o + 2]), Math.hypot(P[o + 6] - P[o], P[o + 8] - P[o + 2]), Math.hypot(P[o + 6] - P[o + 3], P[o + 8] - P[o + 5])), n = Math.max(1, Math.ceil(e / 0.04));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, y = P[o + 1] * w + P[o + 4] * u + P[o + 7] * v;
      const c = key(Math.floor((P[o] * w + P[o + 3] * u + P[o + 6] * v) / CELL), 0, Math.floor((P[o + 2] * w + P[o + 5] * u + P[o + 8] * v) / CELL)); if (!(H.get(c) >= y)) H.set(c, y); }
  }
  return H;
}
// the share of the part's vertices more than d under the skin
const under = (V, P, d) => { let n = 0; for (let o = 0; o < P.length; o += 3) if (V.top.get(key(Math.floor(P[o] / CELL), 0, Math.floor(P[o + 2] / CELL))) > P[o + 1] + d) n++; return n * 3 / P.length; };
const share = (V, P, orUnder) => { let n = 0; for (let o = 0; o < P.length; o += 3) if (orUnder && V.top.get(key(Math.floor(P[o] / CELL), 0, Math.floor(P[o + 2] / CELL))) > P[o + 1] || V.cells.has(key(Math.floor(P[o] / CELL), Math.floor(P[o + 1] / CELL), Math.floor(P[o + 2] / CELL)))) n++; return P.length ? n * 3 / P.length : 0; };

function vozilo(o) {
  const st = {}; for (const p in o.parts) st[p] = box(o.parts[p]);
  const rep = {}; for (const e in o.rep) if (o.rep[e].length) rep[e] = { P: o.rep[e], b: box(o.rep[e]) };
  return { id: o.id, rep, shell: o.shell, a: o.a, b: o.b, rw: o.rw, hw: o.hw, m: o.mounts, st, axles: [o.a, -o.b].concat(o.mid == null ? [] : [o.mid]), bb: box(o.shell), tailR: box(o.tail, right), cells: cells(o.shell), top: heights(o.skin || o.shell) };
}

// how far outside the stock body's box a part may reach (metres: front, rear, up, down, to a side); the rest 4 cm
const CEZ = {
  krilo: [0.04, 0.28, 0.95, 0.04, 0.05],            // (a wing stands behind and above the body)
  aero: [0.16, 0.06, 0.04, 0.08, 0.1],              // (lips and sills: ahead, below, beside)
  relijske_luci: [0.13, 0.04, 0.15, 0.04, 0.14],    // (lamp bars on the bumper and the roof)
  auspuh: [0.04, 0.07, 0.04, 0.14, 0.05],           // (the tips behind and under the bumper)
  vlecne_kljuke: [0.15, 0.15, 0.04, 0.07, 0.04],    // (hooks and straps at the ends)
  lovilci_blata: [0.04, 0.04, 0.04, 0.33, 0.06],    // (flaps hang near the ground)
  antena: [0.04, 0.04, 0.56, 0.04, 0.04],           // (a rod up)
  streha: [0.04, 0.04, 0.08, 0.04, 0.04],           // (a window tilted open)
  stresna_zajemalka: [0.04, 0.04, 0.15, 0.04, 0.04],
  ogledala: [0.04, 0.04, 0.04, 0.04, 0.23],         // (beside the body)
  prtljaznik: [0.04, 0.09, 0.04, 0.04, 0.04],
  vzmeti: [0.04, 0.04, 0.04, 0.14, 0.04], amortizerji: [0.04, 0.04, 0.04, 0.14, 0.04],   // (down to the wheel's hub)
  dim_gum: [0.04, 0.04, 0.04, Infinity, 0.04],      // (at the ground: its own rule)
  celjusti: [0.04, 0.04, 0.04, 0.04, Infinity],     // (in the wheels, which stand out of the body on some: against the half track, below)
};
// one of it, or its left and right of different shapes: no mirror image is asked for; its place comes from the mount
const ENOSTRANSKI = {
  auspuh: 'a tip on one side or two of different length', vlecne_kljuke: 'one hook at each end, on its own side', antena: 'one', zamasek: 'one filler cap',
  akumulator: 'one, under the bonnet', filter_zraka: 'one, under the bonnet', turbo: 'one, under the bonnet', cip: 'one, under the bonnet',
  crte: 'two options (5, 15) are off-centre', nalepke: 'the pictures of the two sides differ (up to 21 cm)',
};
// (the rest 5 cm) one vehicle's one option each, 'vehicle element option': its own limit, with the reason
const ZRCALNO = {
  // the exhaust fitted with it (2) has one tip, far out on one side: the rear lip on that side ends short of it
  'tur aero 2': 0.2, 'pterenec aero 2': 0.18, 'gozdar aero 2': 0.14,
  // the damper's reservoir stands ahead of it on both sides, half behind the arch's edge on one
  'srsen amortizerji 10': 0.11, 'srsen amortizerji 15': 0.11, 'srsen amortizerji 16': 0.11,
};
// at least so much of the part within 5 to 10 cm of the stock surface
const OB = { zarometi: 0.9, zmigavci: 0.9, zadnje_luci: 0.9, streha: 0.9, crte: 0.9, nalepke: 0.9, soncni_pas: 0.9, zamasek: 0.9, maska: 0.9, hauba: 0.5, prtljaznik: 0.7, aero: 0.3, stresna_zajemalka: 0.3, antena: 0.45, zaluzije: 0.3, vrata: 0.95 };
// (one vehicle's one option: what hangs in its window opening, the net or the sliding pane, is off the door's skin; no other vehicle's is)
const OB_EN = { 'goljat vrata 11': 0.6, 'goljat vrata 13': 0.5, 'goljat vrata 14': 0.5, 'goljat vrata 15': 0.5, 'goljat vrata 16': 0.6 };

// an element's own rules: r(name, value, lo, hi); b: the part's box, R: its right half's
const near = (r, what, b, s, x, y, z) => { r(what + ' x', mid(b, 0) - mid(s, 0), -x, x); r(what + ' y', mid(b, 1) - mid(s, 1), -y, y); r(what + ' z', mid(b, 2) - mid(s, 2), -z, z); };
const underHood = (x0, x1, y0, y1, z0, z1) => (V, m, b, R, r, P) => { r('share under the skin', under(V, P, 0), 0.85, 1); r('the mount x', mid(b, 0) - m.x, x0, x1); r('the mount y', mid(b, 1) - m.y, y0, y1); r('the mount z', mid(b, 2) - m.z, z0, z1); };
const atWheels = (x0, x1, y0, y1, z0, z1) => (V, m, b, R, r, P) => { for (const ax of V.axles) {
  const g = box(P, (x, y, z) => z > 0.02 && V.axles.every(o => Math.abs(x - ax) <= Math.abs(x - o)));
  const w = 'the axle ' + ax.toFixed(2); if (!g) { if (ax !== V.axles[2]) r(w + ': parts', 0, 1, 1); continue; }
  r(w + ' x', mid(g, 0) - ax, x0 * V.rw, x1 * V.rw); r(w + ' height', mid(g, 1), y0 * V.rw, y1 * V.rw); r(w + ' z', mid(g, 2), z0 * V.hw, z1 * V.hw); } };
const out = (v, a, b) => Math.max(0, a - v, v - b);   // (how far v is outside a to b)
const CENTRE = [12, 15], LEFT = [1, 2, 5, 6, 7, 8, 9];   // (auspuh: the options out in the middle; those with the tip on one side, across from the mount's z)
// zamasek: the garage's cap put elsewhere than the stock one on purpose, as the def says: BLISK's 9 cm back, clear of a lip on the deck,
// LISICA's on the rear quarter, the stock one on the deck
const KJE = { blisk: 0.1, lisica: 0.55 };
const POKROV = 'the mount from the stock filler cap', STRAN = 'on the side of the stock exhaust (1: yes)';
const ROOF = [9, 11, 12], COOLER = [8, 10, 15];        // (relijske_luci: the options on the roof; turbo: those with a bigger intercooler)
// filter_zraka, akumulator, turbo: how far outside the stock one's box the mount may be (x, y, z, metres, either way) ...
const OB_SERIJSKEM = { filter_zraka: [0.065, 0.15, 0.065], akumulator: [0.05, 0.1, 0.1], turbo: [0.05, 0.08, 0.1] };
// ... and where the def puts it elsewhere in the engine's bay: by how much (< 0: behind, below, to the left of the stock one), 4 cm either way,
// so that neither a further shift nor one back over the stock one passes
const DRUGJE = {
  filter_zraka: { jelen: { x: -0.41 }, ris: { x: -0.571 }, sakal: { x: -0.146 }, slonmt: { y: -0.228, z: 0.549 }, bizon: { z: -0.306 }, kamen: { z: -0.719 } },
  akumulator: { kamen: { z: 0.665 }, zrcalni: { z: -0.315 }, kozorog: { x: 0.13 }, pmestni: { x: -0.13 }, orel: { x: -1.65 }, merjasec: { y: -0.167 } },   // (OREL's stock one in the nose, the garage's by the engine)
  turbo: { sakal: { x: -0.16 }, levs: { z: 0.11 }, srsen: { x: 0.956, y: -0.216, z: 0.36 } },
};
const obSerijskem = (V, el, m, r) => { const s = V.rep[el]; if (!s) return; const d = (DRUGJE[el] || {})[V.id] || {};
  ['x', 'y', 'z'].forEach((c, j) => { const v = m[c] - Math.min(Math.max(m[c], s.b[j]), s.b[j + 3]), t = OB_SERIJSKEM[el][j];
    if (d[c] == null) r(`the mount ${c} outside the stock ${el}`, v, -t, t); else r(`the mount ${c} outside the stock ${el}, elsewhere on purpose`, v, d[c] - 0.04, d[c] + 0.04); }); };
// (the share of the lit lamps' corners within 10 cm of a triangle of the housing (of its box): the two are separate meshes, one alone can stray)
const beside = (P, T) => { let n = 0; const B = []; for (let o = 0; o < P.length; o += 9) B.push(box(P.slice(o, o + 9)));
  for (let o = 0; o < T.length; o += 3) if (B.some(b => Math.hypot(out(T[o], b[0], b[3]), out(T[o + 1], b[1], b[4]), out(T[o + 2], b[2], b[5])) < 0.1)) n++; return n * 3 / T.length; };
const PRAVILA = {
  zarometi: (V, m, b, R, r) => { r('from the front end', V.bb[3] - b[3], -0.04, 0.35); const s = V.st.headR; if (!s || !R) return;
    if (s[2] > 0.02) near(r, 'the stock headlamp', R, s, 0.18, 0.1, 0.07);
    else { r('the stock lamps\' band x', mid(R, 0) - mid(s, 0), -0.18, 0.18); r('the stock lamps\' band y', mid(R, 1) - mid(s, 1), -0.1, 0.1); r('its outer end from the stock lamps\' band\'s', R[5] - s[5], -0.07, 0.07); } },   // (a band of lamps right across the nose: each lamp at its outer end)
  zadnje_luci: (V, m, b, R, r, P, T) => { const t = box(T, right); if (!t) return r('lit lamps on the right', 0, 1, 1);
    r('from the rear end', t[0] - V.bb[0], -0.04, 0.55); if (P.length) r('share of the lit lamps by their housing', beside(P, T), 0.4, 1);
    if (V.tailR) r('the stock lamp y', mid(t, 1) - mid(V.tailR, 1), -0.15, 0.15); },
  ogledala: (V, m, b, R, r) => { const s = V.st.mirrorR; if (s) { r('the mount x outside the stock mirror', out(m.x, s[0], s[3]), 0, 0.03); r('the mount y outside the stock mirror', out(m.y, s[1], s[4]), 0, 0.03); }
    if (V.st.mirrorR && R) near(r, 'the stock mirror', R, V.st.mirrorR, 0.26, 0.2, 0.13); if (R) { r('the mount x', mid(R, 0) - m.x, -0.12, 0.15); r('the mount y', mid(R, 1) - m.y, -0.19, 0.05); } },
  vrata: (V, m, b, R, r) => { const d = V.st.doorR; r('ahead of the mount', b[3] - m.x[1], -Infinity, 0.03); r('behind the mount', m.x[0] - b[0], -Infinity, 0.15);
    if (d && R) { r('ahead of the door', R[3] - d[3], -Infinity, 0.03); r('behind the door', d[0] - R[0], -Infinity, 0.21); r('below the door', d[1] - R[1], -Infinity, 0.04); r('outside the door', R[5] - d[5], -0.1, 0.05); } },
  hauba: (V, m, b, R, r) => { const h = V.st.hood; r('ahead of the mount', b[3] - m.x1, -Infinity, 0.03); r('behind the mount', m.x0 - b[0], -Infinity, 0.07);
    if (h) { r('ahead of the bonnet', b[3] - h[3], -Infinity, 0.03); r('behind the bonnet', h[0] - b[0], -Infinity, 0.03); r('above the bonnet', b[4] - h[4], -0.25, 0.13); } },
  prtljaznik: (V, m, b, R, r) => { const l = /^(trunk|tailgate)$/.test(m.part) && V.st[m.part];
    r('the mount x', b[0] - Math.min(...[].concat(m.x)), -0.22, 0.06); r('its top / the height', b[4] / V.bb[4], 0.45, 1.02);
    if (l) { r('behind the stock lid', l[0] - b[0], -Infinity, 0.2); r('ahead of the stock lid', b[3] - l[3], -Infinity, 0.03); r('below the stock lid', l[1] - b[1], -Infinity, 0.1); r('above the stock lid', b[4] - l[4], -Infinity, 0.12); }   // (an engine's long lid: the piece may lie on its front half)
    if (!l || l[3] - l[0] < 1.2) r('from the rear end', b[0] - V.bb[0], -0.09, 0.35); },
  // (sunk: 1 and 2 are flat lips on the tail; BIZON's ends go into the rear wings' bulges)
  krilo: (V, m, b, R, r, P, T, k) => { const w = V.st.wing || V.st.spoiler; if (w) r('the mount x outside the stock wing', out(m.x, w[0], w[3]), 0, V.id === 'gozdar' ? 1.06 : 0.15); r('its rear edge from the mount', b[0] - m.x, -0.6, 0);   // (GOZDAR's on the cab's roof, as its def says, the stock one over the bed)
    r('its front edge from the mount', b[3] - m.x, 0.03, V.st.deflector ? 1.3 : 0.95); r('on the body (share of it)', share(V, P), 0.005, 1); r('its foot from the top', b[1] - V.bb[4], -0.84, 0.02); r('share sunk in the body', under(V, P, 0.1), 0, +k <= 2 ? 0.55 : 0.2); },
  aero: (V, m, b, R, r, P, T, k) => { if (![2, 4].includes(+k)) r('from the front end', V.bb[3] - b[3], -0.16, 0.2); if (![1, 2, 3, 5, 6, 13].includes(+k)) r('from the rear end', b[0] - V.bb[0], -0.06, 0.5);   // (2: sills; 1 and 3: no rear lip, 4: a rear one only)
    if (+k === 1 || +k === 4) { let f = 0; for (let o = 0; o < P.length; o += 3) if (P[o] > 0) f++; r('its share in front', f * 3 / P.length, +k === 1 ? 0.7 : 0, +k === 1 ? 1 : 0.25); }
    r('from an end or a sill', Math.min(V.bb[3] - b[3], b[0] - V.bb[0], m.sill ? Math.abs(b[3] - m.sill[1]) : Infinity, m.sill ? Math.abs(b[0] - m.sill[0]) : Infinity, Math.abs(b[3] - m.xf), Math.abs(b[0] - m.xr)), -0.16, 0.17); r('its foot from the mount\'s heights', Math.min(...[m.yf, m.yr, m.ys].filter(v => v != null).map(v => Math.abs(b[1] - v))), 0, 0.12); },
  maska: (V, m, b, R, r) => { r('from the front end', V.bb[3] - b[3], -0.04, 0.2); r('the mount x', mid(b, 0) - m.x, -0.04, 0.04); r('the mount y', mid(b, 1) - m.yc, -0.03, 0.03);
    const s = V.rep.maska; if (s) { r('the mount x from the stock grille', m.x - mid(s.b, 0), -0.03, 0.03); r('the mount y from the stock grille', m.yc - mid(s.b, 1), -0.07, 0.07); } },
  zmigavci: (V, m, b, R, r) => r('from the front end', V.bb[3] - b[3], -0.04, 0.25),
  relijske_luci: (V, m, b, R, r, P, T, k) => { const y = mid(b, 1);
    if (m.roof && ROOF.includes(+k)) { r('its front from the mount', b[3] - m.roof[0], -0.05, 0.1); r('its foot from the top', b[1] - V.bb[4], -0.5, 0.05); return; }
    r('from the front end', V.bb[3] - b[3], -0.13, 0.2); r('the mount\'s heights', Math.min(...[m.bumper, m.nose, m.intake, m.pod].filter(Boolean).map(q => Math.abs(y - q[1]))), 0, +k <= 4 ? 0.03 : +k <= 8 ? 0.17 : 0.26); },
  auspuh: (V, m, b, R, r, P, T, k) => { r('its rear end from the mount', b[0] - m.x, -0.05, 0.03); r('the mount y', mid(b, 1) - m.y, -0.13, 0.21); const z = Math.abs(m.z), c = mid(b, 2) * (Math.sign(m.z) || 1), one = LEFT.includes(+k);
    if (CENTRE.includes(+k)) { const C = -(m.mid || 0); r('its middle from the centre exits\'', mid(b, 2) - C, -0.08, 0.06); r('its outer edge from the centre exits\' middle', Math.max(b[5] - C, C - b[2]) - z, -0.45, 0.12); }   // (mid: the centre exits beside the number plate)
    else { r('its outer edge from the mount', Math.max(b[5], -b[2]) - z, 0, 0.18); if (one) r('its middle (a tip on one side)', c, -0.9 * z, -0.3 * z); else r('its middle (tips on both sides)', c, -0.05 - 0.05 * z, 0.08); }
    // the stock one's tip: the last 5 cm of what leaves the body; one out at the side, far ahead of the rear end, gives no place to compare
    const s = V.rep.auspuh, t = s && box(s.P, x => x < s.b[0] + 0.05); if (!t) return;
    if (s.b[0] - V.bb[0] < 0.35) { r('the mount x from the stock exhaust\'s end', m.x - s.b[0], -0.06, 0.08); r('the mount y outside the stock exhaust', out(m.y, s.b[1], s.b[4]), 0, 0.03); }
    if (one && (t[2] > 0 || t[5] < 0)) r(STRAN, Math.sign(mid(b, 2)) * Math.sign(mid(t, 2)), 1, 1); },
  vlecne_kljuke: (V, m, b, R, r, P) => { let any = false; r('the mount\'s height', Math.min(...[m.f, m.r].filter(Boolean).map(q => Math.abs(q[1] - mid(b, 1)))), 0, 0.15);
    for (const [w, q, f] of [['front', m.f, x => x > 0], ['rear', m.r, x => x <= 0]]) { const g = q && box(P, f); if (g) { any = true; r('the ' + w + ' hook x from the mount', out(q[0], g[0], g[3]), 0, 0.05); r('the ' + w + ' hook z from the mount', out(q[2], g[2], g[5]), 0, 0.17); } } if (!any) r('hooks at an end', 0, 1, 1);
    // (the body's end at the hook's height; the rear one of an open-wheeler sits under its tail, ahead of its end)
    const end = (q) => box(V.shell, (x, y) => Math.abs(y - q[1]) < 0.15) || V.bb; if (m.f) r('the front mount from the body\'s end', (V.endF = V.endF || end(m.f))[3] - m.f[0], -0.08, 0.2); if (m.r) r('the rear mount from the body\'s end', m.r[0] - (V.endR = V.endR || end(m.r))[0], -0.12, 0.42); },
  lovilci_blata: (V, m, b, R, r, P, T, k) => { const all = +k >= 11, g = all ? Math.min(...m.y, ...(m.yF || [])) : Math.min(...m.y), s = V.rep.lovilci_blata, F = s && box(s.P, x => x > (V.a - V.b) / 2);
    r('behind the rear axle / the wheel\'s radius', (b[0] + V.b) / V.rw, -1.72, -1); r('outside the body\'s side', b[5] - V.hw, 0.02, 0.26);   // (-1: just behind the tyre)
    r('its foot above the ground', b[1], 0, V.rw); r('its foot from the mount\'s', b[1] - g, -0.06, 0.02);   // (lower than the wheel's hub)
    for (const [w, x, ax] of [['front', m.x[0], V.a], ['rear', m.x[1], -V.b]]) r('the ' + w + ' mount behind its axle / the wheel\'s radius', (x - ax) / V.rw, -1.65, -1);
    if (F) r('the front mount x from the stock flap', m.x[0] - F[3], -0.06, 0.06); },
  zaluzije: (V, m, b, R, r) => { r('the mount\'s foot x', b[0] - m.x0, -0.16, 0.04); r('the mount\'s top x', b[3] - m.x1, -0.06, 0.03); r('the mount\'s foot y', b[1] - m.y0, -0.03, 0.04); r('the mount\'s top y', b[4] - m.y1, -0.06, 0.09); },
  streha: (V, m, b, R, r) => { r('ahead of the mount', b[3] - m.x1, -0.28, 0.05); r('behind the mount', Math.min(m.x0, m.back == null ? Infinity : m.back) - b[0], -Infinity, 0.13); r('its foot from the top', b[1] - V.bb[4], -0.52, 0.03); },
  stresna_zajemalka: (V, m, b, R, r) => { r('its front from the mount', b[3] - m.x, -0.24, 0.08); r('its foot from the top', b[1] - V.bb[4], -0.52, 0.02); },
  antena: (V, m, b, R, r, P, T, k) => { const g = box(P, (x, y) => y < b[1] + 0.05) || b, x = mid(g, 0), z = mid(g, 2), f = m.front || [0.02, 0.44];
    const rear = !m.rods && ![1, 2, 4].includes(+k), wx = rear && V.m.krilo && m.finW != null ? m.finW : m.fin && m.fin[0];   // (finW: a rear one's x with the garage's wing fitted)
    const q = m.rods || +k === 1 ? [m.x, m.z] : +k === 2 ? f : +k === 4 ? [m.whip || -0.6, f[1]] : [wx, m.fin[1]];   // (1 at the stock one's foot, 2 and 4 at the front, the rest the fin's on the roof's rear; rods: no roof, every one a rod at the stock one's foot)
    r('its foot x from the mount\'s', x - q[0], -0.05, rear ? 0.25 : 0.05); r('its foot z from the mount\'s', z - (q[1] || 0), -0.05, rear && +k === 16 ? 0.25 : 0.05); r('its foot from the top', b[1] - (m.rods ? m.y != null ? m.y : V.top.get(key(Math.floor(m.x / CELL), 0, Math.floor(m.z / CELL))) : V.bb[4]), m.rods ? -0.1 : -0.7, 0.02); r('share sunk in the body', under(V, P, 0.1), 0, 0.55); },
  soncni_pas: (V, m, b, R, r) => { r('the mount x0', b[0] - m.x[0], -0.03, 0.03); r('the mount x1', b[3] - m.x[1], -0.03, 0.03); },
  nalepke: (V, m, b, R, r, P, T, k) => { const xs = m.side.flat().concat(m.hood ? m.hood.x : [], m.roof ? m.roof.x : []); r('behind the mount', Math.min(...xs) - b[0], -Infinity, 0.3); r('ahead of the mount', b[3] - Math.max(...xs), -Infinity, 0.24);
    if (k >= 5 && k <= 8) { let n = 0; for (let o = 0; o < P.length; o += 3) { const x = P[o], y = P[o + 1];   // (words and numbers: whole in the fields; the others run over the edges, cut)
      if (m.side.some(s => out(x, Math.min(...s), Math.max(...s)) < 0.04) && out(y, ...m.y) < 0.06 && Math.abs(P[o + 2]) > 0.5 * V.hw || m.hood && out(x, ...m.hood.x) < 0.04 || m.roof && out(x, ...m.roof.x) < 0.04 && y > 0.6 * V.bb[4]) n++; }
      r('share in the mount\'s fields', n * 3 / P.length, 0.98, 1); } },
  crte: (V, m, b, R, r, P, T, k) => { const z = mid(b, 2); if (+k === 5) r('off-centre, on the left', z, -0.6, -0.05); else if (+k === 15) r('off-centre, on the right', z, 0.1, 0.3); else r('its middle', z, -0.03, 0.03);
    if (m.x && ![7, 8, 13, 16].includes(+k)) { const xs = m.x.flat(); r('ahead of the mount', b[3] - Math.max(...xs), -Infinity, 0.05); r('behind the mount', Math.min(...xs) - b[0], -Infinity, 0.05); } },   // (7, 8, 13, 16: along the sides)
  zamasek: (V, m, b, R, r) => { near(r, 'the mount', b, [m.x, m.y, m.z, m.x, m.y, m.z], 0.03, 0.03, 0.04);
    const s = V.rep.zamasek; if (s) r(POKROV, Math.hypot(m.x - mid(s.b, 0), m.y - mid(s.b, 1), m.z - mid(s.b, 2)), 0, KJE[V.id] || 0.04); },
  akumulator: (V, m, b, R, r, P) => { underHood(-0.03, 0.13, 0.02, 0.13, -0.07, 0.07)(V, m, b, R, r, P); obSerijskem(V, 'akumulator', m, r); },
  filter_zraka: (V, m, b, R, r, P) => { underHood(-0.03, 0.31, 0.01, 0.14, -0.24, 0.17)(V, m, b, R, r, P); obSerijskem(V, 'filter_zraka', m, r); },
  // the box round what the def gives: the snails (two from 13 on: twin), their pipe's end (to), the bigger intercooler (ic)
  turbo: (V, m, b, R, r, P, T, k) => { const { x, y, z } = m, w = m.twin || [-0.1, 0.12], Q = [m.to || [x - 0.15, y + 0.22, z - 0.2]]; if (COOLER.includes(+k)) { const c = m.ic || [x + 0.06, y - 0.05, z]; Q.push([c[0], c[1], c[2] - 0.21], [c[0], c[1] + 0.16, c[2] + 0.21]); }
    for (const d of +k >= 13 ? w : [0]) Q.push([x - 0.07, y, z + d - 0.05], [x + 0.07, y + 0.16, z + d + 0.05]);
    // (out: a bare engine's, in the outer shell: under the skin or at it)
    r(m.out ? 'share under the skin or at it' : 'share under the skin', m.out ? share(V, P, true) : under(V, P, 0), 0.85, 1);
    ['x', 'y', 'z'].forEach((c, j) => { r('its lower end from the mount\'s, ' + c, b[j] - Math.min(...Q.map(q => q[j])), -0.06, 0.06); r('its upper end from the mount\'s, ' + c, b[j + 3] - Math.max(...Q.map(q => q[j])), -0.06, 0.06); }); obSerijskem(V, 'turbo', m, r); },
  cip: underHood(-0.05, 0.11, -0.03, 0.07, -0.07, 0.02),
  celjusti: atWheels(-0.15, 0.04, 1.15, 1.5, 0.92, 1.42), vzmeti: atWheels(-0.05, 0.05, 0.85, 1.9, 0.03, 0.9), amortizerji: atWheels(-0.05, 0.1, 1.15, 1.9, 0.03, 0.9),
  stabilizatorji: (V, m, b, R, r, P) => { const fl = [].concat(m.floor == null ? [] : m.floor), at = m.at && m.at.map(q => q[0]), ax = [V.a, -V.b];
    for (const i of [0, 1]) { const g = box(P, x => Math.abs(x - ax[i]) < Math.abs(x - ax[1 - i])); if (!g) continue; const w = i ? 'the rear bar ' : 'the front bar ', x = mid(g, 0);
      if (at) r(w + 'from the mount', Math.min(...at.map(v => Math.abs(v - x))), 0, 0.1); else r(w + 'inwards of its axle / the wheel\'s radius', (i ? 1 : -1) * (x - ax[i]) / V.rw, 0.04, 0.32); }
    r('its foot from the body\'s', b[1] - V.bb[1], -0.03, 0.65); if (fl.length) r('the mount\'s floor', Math.min(...fl.map(v => Math.abs(b[1] - v))), 0, 0.05); },
  dim_gum: (V, m, b, R, r) => { r('the rear axle', mid(b, 0) + V.b, -0.03, 0.03); r('the wheel\'s height', mid(b, 1) - V.rw, -0.03, 0.03); if (R) r('its z / the half width', mid(R, 2) / V.hw, 0.55, 0.92); },
};

const merilo = (bad) => (what, v, lo, hi) => { if (!(v >= lo && v <= hi)) bad.push(`${what} ${v.toFixed(2)} (${lo === -Infinity ? 'up to' : lo.toFixed(2) + ' to'} ${hi.toFixed(2)})`); };
function mesto(V, el, k, P, tail) {
  const bad = [], r = merilo(bad), one = `${V.id} ${el} ${k}`;
  const lit = el === 'zadnje_luci' && tail ? tail : null; if (!P.length && !lit) return bad;
  const all = lit ? Float32Array.from([...P, ...lit]) : P, b = box(all), R = box(all, right), L = box(all, left), t = CEZ[el] || [0.04, 0.04, 0.04, 0.04, 0.04], B = V.bb;
  r('ahead of the body', b[3] - B[3], -Infinity, t[0]); r('behind the body', B[0] - b[0], -Infinity, t[1]); r('above the body', b[4] - B[4], -Infinity, t[2]);
  r('below the body', B[1] - b[1], -Infinity, t[3]); r('to the right of the body', b[5] - B[5], -Infinity, t[4]); r('to the left of the body', B[2] - b[2], -Infinity, t[4]);
  if (!ENOSTRANSKI[el]) { if (!R !== !L) bad.push('only on the ' + (R ? 'right' : 'left'));
    else if (R) r('the left and the right, mirrored', Math.max(...[0, 1, 3, 4].map(j => Math.abs(R[j] - L[j])), Math.abs(R[2] + L[5]), Math.abs(R[5] + L[2])), 0, ZRCALNO[one] || 0.05); }
  if (OB[el]) r('share at the body\'s surface', share(V, all), OB_EN[one] || OB[el], 1);
  PRAVILA[el](V, V.m[el], b, R, r, P, lit, k);
  return bad;
}

// a part on the wheel, in the wheel's own axes: g what turns with it (a brake's disc, the nuts), still what does not (the caliper); rr the
// rim's radius, zd the face's plane (the part stands just outside it, never behind)
function kolo(h, el, g, still) {
  const bad = [], r = merilo(bad);
  const disc = (P, what, rr, c, z) => { if (!P.length) return r(what, 0, 1, 1); const b = box(P); let far = 0; for (let o = 0; o < P.length; o += 3) far = Math.max(far, Math.hypot(P[o], P[o + 1]));
    r(what + ': its reach / the rim\'s radius', far / h.rr, ...rr); if (c) { r(what + ': its middle x / the rim\'s radius', mid(b, 0) / h.rr, -c, c); r(what + ': its middle y / the rim\'s radius', mid(b, 1) / h.rr, -c, c); }
    r(what + ': from the face\'s plane, inner', b[2] - h.zd, 0, z); r(what + ': from the face\'s plane, outer', b[5] - h.zd, 0, z + 0.03); return b; };
  if (el === 'matice') disc(g, 'the nuts', [0.12, 0.35], 0.04, 0.055);
  else { disc(g, 'the disc', [0.55, 0.95], 0.02, 0.01); const b = disc(still, 'the caliper', [0.6, 0.95], 0, 0.01); if (b) { r('the caliper x / the rim\'s radius', mid(b, 0) / h.rr, -0.65, -0.32); r('the caliper y / the rim\'s radius', mid(b, 1) / h.rr, 0.27, 0.55); } }
  return bad;
}
module.exports = { STRAN, POKROV, box, vozilo, mesto, kolo, PRAVILA, ENOSTRANSKI };
