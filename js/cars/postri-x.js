/* OSTRI (postri), the traffic's low sports coupe: its own details over mk()'s (js/cars/promet.js), so the generator stays as it is.
   After promet.js, before core.js: wraps the def's look.build. Outside: bonnet vents, a front splitter, day-running strips (they go
   with the head lamps), the fenders' vents, side skirts, the fuel flap, a diffuser and a second pipe. Inside (the inner block: seen
   once a door, the bonnet, a bumper or a pane goes): the dashboard (binnacle, dials, the radio, vents), the steering wheel, the
   console with the gear lever, pedals, bucket bolsters, door cards, the B-pillar posts; the bay (battery, air filter, strut tops);
   behind the bumpers the radiator's support, the radiator, the crash bars: a head-on hit tears off a bumper, not a hollow nose. */
(function () {
  'use strict';
  const d = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).find((v) => v.id === 'postri');
  if (!d) return;
  const b0 = d.look.build;
  d.look.budget = { outer: 1600, inner: 1500 };
  const N = d.phys.len / 2, T = -N, w = d.phys.wid / 2 - 0.02, a = d.phys.a;
  const [x0, xB] = d.look.body.door, hlY = d.look.body.lamps[0][1], hlZ = d.look.body.lamps[0][2];
  const clr = d.parts.y0, ybM = clr + 0.07, ybE = clr + 0.1, Bl = d.look.body.eye.y - 0.16, H = d.look.body.roofY;
  d.look.build = function (K) {
    b0.call(this, K);
    const P = K.paint, BL = K.black, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.42, 0.43, 0.46], ST = [0.15, 0.15, 0.16];
    const IN = { inner: true, part: 'body' }, inn = (o) => Object.assign({}, IN, o || {});
    // up-facing quad on the shell's top (x1 < x2, z1 < z2), lifted off the paint
    const topQuad = (x1, x2, z1, z2, col, o, lift) => { const y = (x, z) => K.topY(x, z) + (lift || 0.006);
      K.face([[x1, y(x1, z1), z1], [x1, y(x1, z2), z2], [x2, y(x2, z2), z2], [x2, y(x2, z1), z1]], col, o); };
    // ---- outside ----
    // the bonnet's two vents (dark, three slats across each)
    for (const sd of [-1, 1]) { const z1 = sd < 0 ? -0.42 : 0.24, z2 = z1 + 0.18;
      topQuad(1.18, 1.46, z1, z2, BL, { host: 'hood' });
      for (const x of [1.24, 1.32, 1.4]) topQuad(x, x + 0.018, z1 + 0.01, z2 - 0.01, K.shade(P, 0.55), { host: 'hood' }, 0.01); }
    // the splitter under the nose; the day-running strips under the head lamps (each with its lamp)
    K.box(N - 0.075, ybE - 0.06, 0, 0.21, 0.03, 1.4, 0, BL, BL, false, { part: 'bumperF' });
    for (const sd of [-1, 1]) K.rect(N + 0.006, hlY - 0.07, sd * 0.44, 0.22, 0.014, K.lampHead, { host: sd < 0 ? 'headL' : 'headR' });
    // the fenders' vents behind the front wheels, the side skirts, the fuel flap
    for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', host = sd < 0 ? 'fenderL' : 'fenderR', z = sd * (w + 0.018);
      K.rect(0.69, 0.55, z, 0.1, 0.15, BL, { dir: dz, host });
      for (const y of [0.51, 0.55, 0.59]) K.rect(0.69, y, z + sd * 0.002, 0.1, 0.012, K.shade(P, 0.6), { dir: dz, host });
      K.box(-0.12, ybM - 0.06, sd * (w - 0.02), 1.6, 0.06, 0.05, 0, BL, BL, true, { part: 'body' }); }
    K.rect(-0.86, 0.72, w + 0.012, 0.1, 0.1, K.shade(P, 0.7), { dir: 'z', host: 'quarterR' });
    K.rect(-0.86, 0.72, w + 0.014, 0.08, 0.08, K.shade(P, 0.92), { dir: 'z', host: 'quarterR' });
    // the diffuser with its fins, the second pipe (right)
    K.box(T + 0.13, ybE - 0.08, 0, 0.26, 0.04, 1.1, 0, BL, BL, false, { part: 'bumperR' });
    for (const z of [-0.33, -0.11, 0.11, 0.33]) K.endplate([[T + 0.01, ybE - 0.04], [T + 0.24, ybE - 0.04], [T + 0.01, ybE + 0.03]], z, 0.012, BL, { part: 'bumperR' });
    K.exhaust(T - 0.01, ybE - 0.02, w - 0.35, 0.03, 0.12, { dir: -1, part: 'bumperR' });
    // ---- inside ----
    const DZ = -0.37, xD = 0.298;   // (the driver: left; the dashboard's face at xD)
    K.box(0.34, 0.79, DZ, 0.12, 0.06, 0.36, 0, PL, PL, true, IN);   // (the binnacle)
    for (const dz of [-0.075, 0.075]) { const z = DZ + dz, r = 0.05, yc = 0.73;
      K.discX(xD, yc, z, r + 0.008, 10, PL3, -1, IN); K.discX(xD - 0.002, yc, z, r, 10, [0.03, 0.03, 0.035], -1, IN);
      K.face([[xD - 0.004, yc, z - 0.004], [xD - 0.004, yc, z + 0.004], [xD - 0.004, yc + 0.04, z + (dz < 0 ? 0.02 : -0.016)]], [0.9, 0.15, 0.08], IN); }
    K.rect(xD - 0.002, 0.66, 0, 0.2, 0.06, [0.03, 0.03, 0.035], inn({ dir: '-x' }));   // (the radio: its lit display, two knobs)
    K.rect(xD - 0.004, 0.665, -0.02, 0.1, 0.025, [0.95, 0.55, 0.12], inn({ dir: '-x' }));
    for (const dz of [-0.08, 0.08]) K.discX(xD - 0.003, 0.63, dz, 0.012, 6, PL3, -1, IN);
    for (const z of [-0.1, 0.1, 0.62, -0.68]) K.rect(xD - 0.002, 0.76, z, 0.12, 0.04, PL2, inn({ dir: '-x' }));   // (the vents)
    K.rect(xD - 0.002, 0.62, 0.38, 0.3, 0.08, PL2, inn({ dir: '-x' }));   // (the glovebox)
    // the steering wheel: a rim (a skin round the column's axis), three spokes, the hub, the column into the dashboard
    { const C = [0.13, 0.74, DZ], ax = [0.87, -0.5], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
      const at = (an, q, dd) => [C[0] + Math.sin(an) * e2[0] * q + ax[0] * dd, C[1] + Math.sin(an) * e2[1] * q + ax[1] * dd, C[2] + Math.cos(an) * q];
      const rings = []; for (let i = 0; i <= 10; i++) { const an = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, dd]) => at(an, q, dd))); }
      K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
      for (const an of [0, Math.PI, -Math.PI / 2]) K.bar(at(an, 0.04, 0), at(an, R - rr, 0), 0.011, PL2, inn({ n: 4 }));
      K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
      K.cyl(at(0, 0, 0.02), [0.31, 0.635, DZ], 0.028, PL, inn({ n: 6 })); }
    // the console between the seats, the gear lever, the hand brake; the pedals
    K.box(-0.03, clr + 0.05, 0, 0.66, 0.22, 0.2, 0, PL, PL2, true, IN);
    K.cyl([0.12, clr + 0.27, 0], [0.1, clr + 0.4, 0], 0.008, PL3, inn({ n: 4 }));
    K.cyl([0.1, clr + 0.4, 0], [0.1, clr + 0.44, 0], 0.022, PL, inn({ n: 6, capB: PL }));
    K.bar([-0.12, clr + 0.28, 0.0], [-0.3, clr + 0.33, 0.0], 0.014, PL2, inn({ n: 4 }));
    for (const dz of [-0.11, 0, 0.1]) K.box(0.52, clr + 0.08, DZ + dz, 0.03, 0.08, 0.06, 0, PL3, PL3, true, IN);
    // bolsters on the front seats (black), the belts
    for (const sd of [-1, 1]) { const z = sd * 0.37, xs = xB + 0.32;
      for (const s2 of [-1, 1]) { K.box(xs, clr + 0.27, z + s2 * 0.23, 0.42, 0.1, 0.06, 0, BL, PL2, true, IN);
        K.plate([[xs - 0.22, clr + 0.33, z + s2 * 0.24], [xs - 0.3, clr + 0.35, z + s2 * 0.24], [xs - 0.4, clr + 0.8, z + s2 * 0.22], [xs - 0.32, clr + 0.8, z + s2 * 0.22]], 0.05, BL, IN); }
      K.bar([xs - 0.35, clr + 0.85, z + sd * 0.17], [xs + 0.06, clr + 0.33, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
    // the door cards (each with its door): the panel, a stripe in the paint, the arm rest, the handle, the speaker
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * (w - 0.06), oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
      const xm = (x0 + xB) / 2, lw = (x0 - xB) - 0.12;
      K.rect(xm, 0.6, z, lw, 0.42, PL, Object.assign({ dir }, oo));
      K.rect(xm, 0.72, z - sd * 0.002, lw - 0.1, 0.035, K.shade(P, 0.85), Object.assign({ dir }, oo));
      K.box(xm - 0.05, 0.55, z - sd * 0.03, 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
      K.rect(x0 - 0.2, 0.68, z - sd * 0.003, 0.09, 0.03, PL3, Object.assign({ dir }, oo));
      K.rect(x0 - 0.22, 0.42, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); }
    // the B-pillar's posts (the roof stands on them once the shell is stripped)
    for (const sd of [-1, 1]) K.bar([xB - 0.05, Bl, sd * (w - 0.05)], [xB - 0.12, H - 0.06, sd * 0.53], 0.035, ST, { n: 4, inner: true, part: 'body' });
    // the bay: the battery, the air filter's drum, the strut tops, the coolant's tank
    K.box(0.98, clr + 0.25, 0.5, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);
    K.cyl([1.0, clr + 0.33, -0.45], [1.0, clr + 0.48, -0.45], 0.085, [0.1, 0.1, 0.11], inn({ n: 6, capA: null, capB: PL3 }));
    for (const sd of [-1, 1]) K.box(a, clr + 0.3, sd * 0.62, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, IN);
    K.box(1.72, clr + 0.45, 0.5, 0.1, 0.1, 0.1, 0, [0.9, 0.86, 0.7], [0.15, 0.15, 0.16], true, IN);
    // behind the front bumper: the support panel (the body's steel, darker), the radiator with its fins, the crash bar, the cross member
    K.rect(N - 0.22, 0.44, 0, 1.2, 0.34, K.shade(P, 0.62), inn({ dir: 'x' }));
    K.box(N - 0.17, 0.27, 0, 0.05, 0.34, 0.86, 0, [0.42, 0.44, 0.47], null, true, IN);
    for (const y of [0.33, 0.4, 0.47, 0.54]) K.rect(N - 0.144, y, 0, 0.82, 0.014, [0.12, 0.12, 0.13], inn({ dir: 'x' }));
    K.box(N - 0.1, 0.28, 0, 0.05, 0.1, 1.3, 0, ST, null, true, IN);
    K.rect(N - 0.13, 0.24, 0, 1.2, 0.05, ST, inn({ dir: 'x' }));
    for (const sd of [-1, 1]) K.rect(N - 0.13, 0.36, sd * 0.42, 0.08, 0.16, ST, inn({ dir: 'x' }));   // (the frame rails' ends)
    // behind the rear bumper: the rear panel, its crash bar
    K.rect(T + 0.12, 0.44, 0, 1.3, 0.3, K.shade(P, 0.62), inn({ dir: '-x' }));
    K.box(T + 0.09, 0.28, 0, 0.05, 0.1, 1.3, 0, ST, null, true, IN);
  };
})();
