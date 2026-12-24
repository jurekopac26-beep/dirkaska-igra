/* =========================================================================
   LJUDJE OB PROGI 4: večje skupine gledalcev z rekviziti (izbira uporabnika 17. in 18. 11. 2026,
   docs/ljudje-predlogi.md, »Skupine gledalcev in dejavnosti v ozadju v slikah«): iz prtljažnikov in kesonov,
   na hlodih, terasa na zabojnikih. Samo na štirih progah (odločitev uporabnika 24. 12. 2026; SITES spodaj,
   mesta iz tools/ljudje/mesta.mjs). Sledi gum od ceste do vozil, fotografi (osebje) na zabojnikih in ob ograji.
   Na World.peopleKit kot js/world-ljudje3.js; brez imen, napisov in znamk.
   ========================================================================= */
(function () {
  'use strict';
  const K = World.peopleKit; if (!K) return;
  const { S, L, ITEMX, POSEX, RATE, SITES, rnd, pick, box, cyl, grp, bar } = K;
  const site = (id, list) => { (SITES[id] || (SITES[id] = [])).push(...list); };
    const PI2 = Math.PI / 2, TYRE = 0x16171a;
    const MAT = new Map(), lamOf = (c) => { let m = MAT.get(c); if (!m) MAT.set(c, m = new THREE.MeshLambertMaterial({ color: c })); return m; };
    const shade = (c, f) => (Math.min(255, Math.round(((c >> 16) & 255) * f)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * f)) << 8) | Math.min(255, Math.round((c & 255) * f));
    const at = (g, x, y, z, ry) => { g.position.set(x || 0, y || 0, z || 0); if (ry) g.rotation.y = ry; return g; };
    const P_ = (base, extra) => Object.assign({}, base, extra);
    const SITB = { hy: 0.5, hp: [1.5, 1.5], kn: [1.5, 1.5] };
    // sitting and watching: a wave, both arms up, pointing, a flag waved, binoculars (on the head: at the eyes)
    POSEX.m_sitWave = (t, s) => P_(SITB, { lean: -0.05, shz: [0.12, 2.35 + 0.25 * s], shx: [0.35, 0.2], el: [0.9, 0.55] });
    POSEX.m_sitCheer = (t, s) => P_(SITB, { lean: -0.08, shz: [2.5 + 0.1 * s, 2.55 - 0.1 * s], shx: [0.25, 0.25], el: [0.3, 0.35] });
    POSEX.m_sitPoint = () => P_(SITB, { lean: 0.05, shz: [0.12, 0.3], shx: [0.35, 1.4], el: [0.9, 0.1] });
    POSEX.m_sitFlagWave = (t, s) => P_(SITB, { lean: -0.03, shz: [0.12, 2.0 + 0.4 * s], shx: [0.35, 0.6], el: [0.9, 0.45] });
    POSEX.m_sitDalj = () => P_(SITB, { lean: 0.02, shz: [0.3, 0.3], shx: [1.35, 1.35], el: [1.75, 1.75], shy: [-0.4, -0.4] });
    POSEX.m_dalj = () => ({ shz: [0.3, 0.3], shx: [1.35, 1.35], el: [1.75, 1.75], shy: [-0.4, -0.4] });
    ITEMX.m_dalj = () => grp(cyl(0.032, 0.036, 0.13, 6, 0x15171c, 0.036, -0.012, 0.03, { rx: PI2 }), cyl(0.032, 0.036, 0.13, 6, 0x15171c, -0.036, -0.012, 0.03, { rx: PI2 }), box(0.05, 0.03, 0.05, 0x2a2c31, 0, -0.012, 0));
    Object.assign(RATE, { m_sitWave: 7.5, m_sitCheer: 6.5, m_sitFlagWave: 6.5 });
    POSEX.m_sitNazdrav = (t, s) => P_(SITB, { lean: -0.04, shz: [0.12, 0.45], shx: [0.35, 2.25 + 0.12 * s], el: [0.9, 0.3] });
    Object.assign(RATE, { m_sitNazdrav: 5 });
    // flat shapes on the ground in the scene's frame (as js/world-ljudje3.js): a prop at a0, b0 whose child undoes its place
    const _M = new THREE.Matrix4(), _P = new THREE.Vector3(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S1 = new THREE.Vector3(1, 1, 1);
    function ground(C, F, a0, b0, parts) {
      const [x0, z0] = F.w(a0, b0), inner = grp(), g = grp(inner);
      _M.compose(_P.set(x0, F.y(a0, b0), z0), _Q.setFromEuler(_E.set(0, C.yawOf(null), 0)), _S1); inner.matrixAutoUpdate = false; inner.matrix.copy(_M).invert();
      const W = (a, b, h) => { const [x, z] = F.w(a, b); return [x, F.y(a, b) + (h || 0), z]; };
      for (const { col, tris } of parts) { const P = [];
        for (const t of tris) { const w = t.map(([a, b, dy]) => W(a, b, dy)), ux = w[1][0] - w[0][0], uz = w[1][2] - w[0][2], vx = w[2][0] - w[0][0], vz = w[2][2] - w[0][2];
          if (uz * vx - ux * vz < 0) { const q = w[1]; w[1] = w[2]; w[2] = q; } P.push(...w[0], ...w[1], ...w[2]); }
        if (!P.length) continue; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); inner.add(new THREE.Mesh(geo, lamOf(col))); }
      C.prop(g, a0, b0, null);
    }
    // the tyre tracks of the vehicles that drove in from the field's gate (ea, eb in the frame) to where they stand: each vehicle [a, b, dir (its +z,
    // null: to the road), the local z of its axle nearer the road, its half track, its wheelbase]; they came in nose or tail first along their axis
    // (the curve ends straight under the car, to its far axle); two shades of pressed earth, one mesh each
    const RUT = 0x5d5440, RUT2 = 0x6e6650;
    function ruts(C, F, ea, eb, list) {
      const t1 = [], t2 = [];
      list.forEach(([a, b, dir, zw, hw, wb], k) => {
        let ua = dir ? dir[0] : 0, ub = dir ? dir[1] : -1; const n = Math.hypot(ua, ub) || 1; ua /= n; ub /= n;
        const la = -ub, lb = ua, ta = a + ua * zw, tb = b + ub * zw;
        for (const s of [-hw, hw]) {
          const Wa = ta + la * s, Wb = tb + lb * s, d = Math.max(0.6, Wb - eb) * 0.8, P0 = [ea + s * 0.6 + (k % 3 - 1) * 0.35, eb + (k % 2) * 0.3], P1 = [Wa + ua * d, Wb + ub * d], P2 = [Wa - ua * (wb + 0.3), Wb - ub * (wb + 0.3)];
          const pt = (t) => { const u = 1 - t; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; };
          const N = 12, out = (k + (s > 0 ? 1 : 0)) % 2 ? t2 : t1; let prev = null;
          for (let i = 0; i <= N; i++) { const p = pt(i / N), q = pt(Math.min(1, i / N + 0.02)), r = pt(Math.max(0, i / N - 0.02)), ga = q[0] - r[0], gb = q[1] - r[1], gl = Math.hypot(ga, gb) || 1,
            w = 0.12 + 0.03 * Math.sin(i * 1.7 + k), na = -gb / gl * w, nb = ga / gl * w, Lp = [p[0] + na, p[1] + nb, 0.03], Rp = [p[0] - na, p[1] - nb, 0.03];
            if (prev) out.push([prev[0], prev[1], Rp], [prev[0], Rp, Lp]); prev = [Lp, Rp]; }
        }
      });
      ground(C, F, 0, 1, [{ col: RUT, tris: t1 }, { col: RUT2, tris: t2 }]);
    }
    const NEAR = { look: 'car' }, X = (...o) => Object.assign({}, ...o);
    const SH = [0xd23a2c, 0xf0c22e, 0x2f63c9, 0x2f9a48, 0xefefea, 0x8a3b8c, 0xf07a1c, 0x22848f, 0x262a33, 0xb8bcc4, 0xd8a8c8, 0x7c4a2e, 0x4a78b0, 0xe6d3a0, 0x2f5a3a];
    const PA = [0x2f3f63, 0x1d1f25, 0x47494f, 0x5b5040, 0x3a4a3a, 0x31406e, 0x8a3b3b, 0xcfc6ad];
    const HR = ['short', 'long', 'pony', 'short', 'bald', 'long', 'short', 'pony'];
    const HT = [null, ['cap', 0xefefea], null, ['straw', 0xd8c08a], null, ['cap', 0xd23a2c], ['flat', 0x6a6f78], null, ['bucket', 0xe6d3a0], null, ['cap', 0x2f63c9]];
    // a varied look by a number (the same number: the same look)
    const lk = (i, o) => { const h = HT[i % HT.length], kid = o && o.kid;
      return X({ shirt: SH[i % SH.length], pants: PA[(i * 3 + 1) % PA.length], hair: HR[(i * 5 + 2) % HR.length] }, h && { hat: h[0], hatCol: h[1] }, i % 4 === 2 && { long: true }, (i % 5 === 1 || (kid && i % 2)) && { shorts: true }, o); };
    // a standing watcher: o.act / o.fen poses, o.hold / o.fhold, o.to [a, b, y] (its place as the car passes), o.f (walks there), o.on (on a thing), o.yaw / o.fyaw, o.face / o.fface
    function st(C, i, a, b, o) {
      o = o || {}; const kid = !!o.kid, on = o.on ? { on: o.on } : null, to = o.to || [a, b, o.y];
      const act = X(on, { a, b, pose: o.act || 'relax' }, o.y != null && { y: o.y }, o.face && { face: o.face }, o.yaw != null && { yaw: o.yaw }, o.hold && { hold: o.hold }, o.head && { head: o.head }, o.look != null && { look: o.look });
      const fen = X(on, { a: to[0], b: to[1], pose: o.fen || 'cheer', look: 'car' }, to[2] != null && { y: to[2] }, (o.fhold || o.hold) && { hold: o.fhold || o.hold }, o.head && { head: o.head }, o.fyaw != null && { yaw: o.fyaw }, o.fface && { face: o.fface });
      return C.man(lk(i, X(kid && { kid: true }, o.lk)), X({ act, bliza: o.bl || NEAR, run: o.f ? { f: o.f } : false, fence: fen }, kid && { kid: true }));
    }
    // a seated watcher on a seat whose top is o.h above o.y0 (or its root at o.y): it waves from its seat, or stands up (o.up true: on its seat; [a, b, y]: there)
    function se(C, i, a, b, o) {
      o = o || {}; const kid = !!o.kid, on = o.on ? { on: o.on } : null, h = o.h == null ? 0.45 : o.h, y0 = o.y0 || 0, y = o.y != null ? o.y : y0 + h - (kid ? 0.28 : 0.45);
      const dir = X(o.face && { face: o.face }, o.yaw != null && { yaw: o.yaw }), fdir = o.fyaw != null ? { yaw: o.fyaw } : o.fface ? { face: o.fface } : null;
      const act = X(on, dir, { a, b, y, pose: o.act || 'sit' }, o.hold && { hold: o.hold }, o.head && { head: o.head }, o.look != null && { look: o.look });
      const fh = o.fhold || o.hold, u = o.up === true ? [a, b, o.y != null ? o.y + (kid ? 0.28 : 0.45) : y0 + h] : o.up;
      const fen = u ? X(on, fdir || (on ? dir : null), { a: u[0], b: u[1], y: u[2] || 0, pose: o.fen || 'cheer', look: 'car' }, fh && { hold: fh }, o.head && { head: o.head })
        : X(on, fdir || dir, { a, b, y, pose: o.fen || 'm_sitWave', look: 'car' }, fh && { hold: fh }, o.head && { head: o.head });
      return C.man(lk(i, X(kid && { kid: true }, o.lk)), X({ act, bliza: o.bl || NEAR, run: false, fence: fen }, kid && { kid: true }));
    }
    // the kinds of seated watchers (what they do before the car, what as it passes)
    const kinds = (fl) => ({
      flag: { act: 'sitFlag', hold: [['flag', 1, { cols: fl }]], up: true, fen: 'flagWave' },
      eat: { act: 'sitEat', hold: [['hotdog', 1]], up: true, fen: 'cheer', fhold: [] },
      burger: { act: 'sitEat', hold: [['burger', 1]], fen: 'm_sitCheer', fhold: [] },
      dalj: { act: 'm_sitDalj', head: [['m_dalj']], look: 0.45, fen: 'm_sitDalj' },
      can: { act: 'sitDrink', hold: [['can', 1]], up: true, fen: 'wave2' },
      cup: { act: 'sitDrink', hold: [['cup', 1]], fen: 'm_sitWave', fhold: [['cup', 0]] },
      toast: { act: 'sitDrink', hold: [['cup', 1]], fen: 'm_sitNazdrav' },
      phone: { act: 'sitPhone', hold: [['phone', 1]], fen: 'm_sitCheer', fhold: [] },
      film: { act: 'sitText', hold: [['phone', 1]], up: true, fen: 'phoneUp' },
      lean: { act: 'sitLean', fen: 'm_sitWave' },
      sit: { act: 'sit', fen: 'm_sitPoint' },
      cheer: { act: 'sit', up: true, fen: 'cheer' },
      sofa: { act: 'sofa', fen: 'm_sitWave' },
      kid: { kid: true, act: 'sit', up: true, fen: 'jump' },
      ice: { kid: true, act: 'sitEat', hold: [['icecream', 1]], up: true, fen: 'jump' },
      kflag: { kid: true, act: 'sit', hold: [['mflag', 1, { c: fl[1] }]], fen: 'm_sitFlagWave' },
    });
    // a folding camping chair (its seat's top 0.435), a high director's chair (0.655)
    const campChair = (col) => { const D = 0x3a3d42; return grp(box(0.5, 0.03, 0.46, col, 0, 0.42, 0.02), box(0.5, 0.42, 0.03, col, 0, 0.7, -0.24, { rx: -0.12 }),
      bar([-0.25, 0, 0.22], [-0.25, 0.9, -0.26], 0.025, D), bar([0.25, 0, 0.22], [0.25, 0.9, -0.26], 0.025, D), bar([-0.25, 0, -0.2], [-0.25, 0.44, 0.24], 0.025, D), bar([0.25, 0, -0.2], [0.25, 0.44, 0.24], 0.025, D),
      box(0.04, 0.02, 0.44, D, -0.27, 0.62, 0), box(0.04, 0.02, 0.44, D, 0.27, 0.62, 0)); };
    const dirChair = (col) => { const W = 0x8a6a45; return grp(box(0.5, 0.03, 0.42, col, 0, 0.64, 0), box(0.5, 0.26, 0.03, col, 0, 1.0, -0.22),
      bar([-0.27, 0, 0.2], [-0.27, 0.86, -0.2], 0.035, W), bar([0.27, 0, 0.2], [0.27, 0.86, -0.2], 0.035, W), bar([-0.27, 0, -0.2], [-0.27, 0.86, 0.2], 0.035, W), bar([0.27, 0, -0.2], [0.27, 0.86, 0.2], 0.035, W),
      box(0.045, 0.03, 0.46, W, -0.27, 0.87, 0), box(0.045, 0.03, 0.46, W, 0.27, 0.87, 0), box(0.5, 0.03, 0.1, W, 0, 0.26, 0.2), bar([-0.27, 0.86, -0.2], [-0.27, 1.14, -0.22], 0.03, W), bar([0.27, 0.86, -0.2], [0.27, 1.14, -0.22], 0.03, W)); };
    // a low seat (the knees up)
    POSEX.m_nizko = () => ({ hy: 0.5, hp: [1.85, 1.85], kn: [1.95, 1.95], lean: 0.1, shz: [0.15, 0.15], shx: [0.8, 0.8], el: [0.6, 0.6] });
    POSEX.m_nizkoMaha = (t, s) => ({ hy: 0.5, hp: [1.85, 1.85], kn: [1.95, 1.95], lean: 0, shz: [0.12, 2.35 + 0.25 * s], shx: [0.5, 0.2], el: [0.9, 0.55] });
    Object.assign(RATE, { m_nizkoMaha: 7.5 });
    const GL = 0x27313c, DKv = 0x1d1f25, ear = [['delavci_glusniki']], phone = [['phone', 1]];
    const cup = [['cup', 1]], can = [['can', 1]], WD = 0xa67c52, STEEL = 0x9aa0a8, DK = 0x3a3d42;

    /* ---------------- 11. IZ PRTLJAŽNIKOV IN KESONOV ---------------- */
    // generic boxy vehicles, their rear +z (to the road): no marks, plain colours
    function vBase(g, col, Lz, W, o) {   // the wheels, the lower body (its top o.top), the bumpers, the lights
      const r = o.r || 0.36, top = o.top, x0 = W / 2 - 0.1;
      for (const x of [-x0, x0]) for (const z of [-Lz / 2 + 0.85, Lz / 2 - 0.95]) { g.add(cyl(r, r, 0.24, 8, TYRE, x, r, z, { rz: PI2 })); g.add(cyl(r * 0.55, r * 0.55, 0.26, 6, 0xb9bec6, x, r, z, { rz: PI2 })); }
      g.add(box(W, top - 0.3, Lz, col, 0, (top + 0.3) / 2, 0));
      for (const s of [-1, 1]) g.add(box(W + 0.04, 0.14, 0.12, DKv, 0, 0.36, s * (Lz / 2 + 0.03)));
      for (const x of [-(W / 2 - 0.16), W / 2 - 0.16]) { g.add(box(0.24, 0.1, 0.03, 0xf6f2dc, x, top - 0.14, -Lz / 2 - 0.01, { basic: true })); g.add(box(0.14, 0.2, 0.03, 0xb01515, x, top - 0.16, Lz / 2 + 0.01)); }
    }
    function ute(col) {   // a pickup: the bed's floor 0.88, the tailgate down (its top 0.89, z 2.5..3.02)
      const g = grp(); vBase(g, col, 5.0, 1.8, { top: 0.87 });
      g.add(box(1.74, 0.26, 1.25, col, 0, 1.0, -1.85)); g.add(box(1.8, 0.26, 1.3, col, 0, 1.0, -0.65)); g.add(box(1.66, 0.5, 1.2, GL, 0, 1.38, -0.65)); g.add(box(1.72, 0.07, 1.3, col, 0, 1.665, -0.65));
      for (const x of [-0.82, 0.82]) for (const z of [-1.25, -0.05]) g.add(box(0.08, 0.5, 0.08, col, x, 1.38, z));
      for (const x of [-0.865, 0.865]) g.add(box(0.07, 0.42, 2.5, col, x, 1.08, 1.25)); g.add(box(1.8, 0.42, 0.07, col, 0, 1.08, 0.03));
      g.add(box(1.66, 0.06, 0.52, col, 0, 0.86, 2.76)); for (const x of [-0.83, 0.83]) g.add(bar([x, 1.29, 2.45], [x, 0.88, 3.0], 0.015, 0x9aa0a8));
      g.add(box(1.66, 0.012, 2.4, 0x2a2c31, 0, 0.876, 1.25));
      return g;
    }
    function estate(col, Lz) {   // an estate car, the boot open under its raised hatch (the boot's floor 0.75, its edge z Lz/2)
      Lz = Lz || 4.6; const g = grp(), W = 1.78, R = Lz / 2, zb = R - 1.2; vBase(g, col, Lz, W, { top: 0.75, r: 0.33 });
      g.add(box(1.72, 0.3, 1.2, col, 0, 0.9, -R + 0.6)); g.add(box(W, 0.34, Lz - 2.4, col, 0, 0.92, (-R + 1.2 + zb) / 2));
      g.add(box(1.64, 0.46, Lz - 2.5, GL, 0, 1.32, (-R + 1.25 + zb) / 2));
      for (const x of [-0.85, 0.85]) { g.add(box(0.08, 0.34, 1.2, col, x, 0.92, zb + 0.6)); g.add(box(0.03, 0.46, 1.1, GL, x * 0.976, 1.32, zb + 0.55)); g.add(box(0.08, 0.46, 0.08, col, x * 0.965, 1.32, R - 0.1)); g.add(box(0.08, 0.46, 0.08, col, x * 0.965, 1.32, zb)); }
      g.add(box(1.7, 0.06, Lz - 1.3, col, 0, 1.58, 0.55));
      g.add(box(1.6, 0.05, 1.05, col, 0, 1.58 + 0.5 * Math.sin(0.5), R - 0.1 + 0.5 * Math.cos(0.5), { rx: -0.5 })); g.add(box(1.4, 0.04, 0.5, GL, 0, 1.6 + 0.62 * Math.sin(0.5), R - 0.1 + 0.62 * Math.cos(0.5), { rx: -0.5 }));
      g.add(box(1.6, 0.012, 1.15, 0x3a3d42, 0, 0.757, zb + 0.6));
      return g;
    }
    function suv(col) {   // a boxy 4x4: a wooden deck on its roof (its top 2.01, z -0.45..2.05), a ladder and the spare wheel at the back
      const g = grp(), W = 1.85, Lz = 4.5, R = Lz / 2, WD = 0xa67c52; vBase(g, col, Lz, W, { top: 0.98, r: 0.41 });
      g.add(box(1.8, 0.27, 1.25, col, 0, 1.115, -R + 0.62)); g.add(box(W, 0.27, Lz - 1.25, col, 0, 1.115, 0.625));
      g.add(box(1.7, 0.55, Lz - 1.4, GL, 0, 1.525, 0.65)); g.add(box(1.78, 0.07, Lz - 1.3, col, 0, 1.835, 0.65));
      for (const x of [-0.86, 0.86]) for (const z of [-R + 1.3, 0.6, R - 0.06]) g.add(box(0.09, 0.55, 0.09, col, x, 1.525, z));
      g.add(cyl(0.36, 0.36, 0.2, 8, TYRE, 0.35, 1.2, R + 0.12, { rx: PI2 }));
      for (const x of [-0.7, 0.7]) for (const z of [-0.3, 1.9]) g.add(box(0.05, 0.1, 0.05, 0x2a2c31, x, 1.92, z));
      g.add(box(1.6, 0.05, 2.5, WD, 0, 1.985, 0.8)); for (const x of [-0.78, 0.78]) g.add(box(0.04, 0.2, 2.5, 0x2a2c31, x, 2.1, 0.8)); g.add(box(1.6, 0.2, 0.04, 0x2a2c31, 0, 2.1, -0.45));
      for (const x of [-0.75, -0.4]) g.add(bar([x, 0.3, R + 0.25], [x, 2.05, R + 0.06], 0.035, 0x9aa0a8)); for (let k = 1; k <= 5; k++) g.add(box(0.35, 0.03, 0.03, 0x9aa0a8, -0.575, 0.3 + k * 0.3, R + 0.25 - k * 0.032));
      return g;
    }
    function vanOpen(col, col2) {   // the kit's minibus turned its rear +z, its rear doors open (the sill to sit on 0.6, z 2.3)
      const v = L.van(col, col2); v.rotation.y = PI2;
      const g = grp(v, box(1.5, 1.45, 0.03, 0x15171c, 0, 1.3, 2.215), box(1.5, 0.05, 0.3, 0x3a3d42, 0, 0.58, 2.3));
      for (const x of [-0.95, 0.95]) g.add(box(0.05, 1.45, 0.8, col2 || col, x, 1.3, 2.6));
      return g;
    }
    S.m_prtljazniki = { seed: 941, r: 30, clear: [[-8, 5, 9], [0, 5, 9], [8, 5, 9]],
      build(C, F, K2) {
        const fl = K2.flag, KD = kinds(fl), flag = [['flag', 1, { cols: fl }]], A = [-8.25, -4.95, -1.65, 1.65, 4.95, 8.25];
        // a pickup, its tailgate down: two sit on it, a boy stands in the bed
        C.prop(ute(0xb5312a), A[0], 5.25, null, 'u1');
        se(C, 1, -0.4, 2.8, { on: 'u1', h: 0.89, act: 'sitDrink', hold: [['can', 1]], fen: 'm_sitNazdrav' }); se(C, 4, 0.4, 2.8, X(KD.burger, { on: 'u1', h: 0.89 }));
        st(C, 7, 0.1, 1.4, { on: 'u1', kid: true, y: 0.88, act: 'relax', hold: [['mflag', 1, { c: fl[1] }]], fen: 'flagWave' });
        // an estate car: a couple in the open boot
        C.prop(estate(0xb9bec6), A[1], 4.75, null, 'e1');
        se(C, 10, -0.38, 2.35, X(KD.cup, { on: 'e1', h: 0.75 })); se(C, 13, 0.38, 2.35, X(KD.phone, { on: 'e1', h: 0.75 }));
        // a second pickup: two camping chairs in the bed, the flag on a pole, one stands beside it
        C.prop(grp(ute(0xefefea), at(campChair(0x2f63c9), -0.42, 0.88, 1.35), at(campChair(0xd23a2c), 0.42, 0.88, 1.35), at(L.flagPole(fl, 3.4), 0.72, 0.88, 0.3)), A[2], 5.25, null, 'u2');
        se(C, 16, -0.42, 1.35, X(KD.flag, { on: 'u2', y0: 0.88, h: 0.435, up: [-0.42, 1.95, 0.88] })); se(C, 19, 0.42, 1.35, X(KD.dalj, { on: 'u2', y0: 0.88, h: 0.435 }));
        st(C, 22, 1.45, 2.4, { on: 'u2', y: 0, act: 'drink', hold: [['can', 1]], fen: 'wave2' });
        // a minibus, its rear doors open: one eats in the doorway, one on a chair beside it, one films
        C.prop(vanOpen(0x2f63c9, 0xf2f2ee), A[3], 5.2, null, 'v1'); C.prop(campChair(0xf0c22e), A[3] + 1.55, 2.6, [-0.2, -1]);
        se(C, 25, 0, 2.35, X(KD.eat, { on: 'v1', h: 0.605, up: [0, 3.0, 0] })); se(C, 28, A[3] + 1.55, 2.6, X(KD.lean, { h: 0.435, face: [-0.2, -1] }));
        st(C, 31, A[3] - 1.25, 1.2, { act: 'phone', hold: phone, fen: 'phoneUp' });
        // a 4x4 with a deck on its roof: two sit on its edge, one stands with binoculars
        C.prop(suv(0x5b6b3a), A[4], 4.7, null, 'j1');
        se(C, 34, -0.4, 1.95, { on: 'j1', h: 2.01, act: 'sit', fen: 'm_sitCheer' }); se(C, 37, 0.4, 1.95, { on: 'j1', h: 2.01, act: 'sitFlag', hold: flag, fen: 'm_sitFlagWave' });
        st(C, 40, 0, 0.5, { on: 'j1', y: 2.01, act: 'm_dalj', head: [['m_dalj']], fen: 'm_dalj' });
        // a small estate: two children in the boot, their mother with a cup
        C.prop(estate(0xf0c22e, 4.0), A[5], 4.45, null, 'e2');
        se(C, 43, -0.36, 2.05, X(KD.ice, { on: 'e2', h: 0.75, up: [-0.36, 2.75, 0] })); se(C, 46, 0.36, 2.05, X(KD.kflag, { on: 'e2', h: 0.75 }));
        st(C, 49, A[5] + 1.45, 2.3, { act: 'drink', hold: [['cup', 1]], fen: 'wave2', lk: { hair: 'long' } });
        // between the cars: coolers, a little table, two at the fence
        C.prop(L.cooler(0x2f63c9), A[0] + 1.6, 2.7, [0.2, -1]); C.prop(L.table(0.8, 0.6), A[1] + 1.65, 2.9, null); C.prop(L.cooler(0xd23a2c), A[4] + 1.6, 2.6, [-0.2, -1]);
        st(C, 52, A[0] + 1.75, 1.3, { act: 'talk', face: [-1, 0.3], fen: 'cheer' }); st(C, 55, A[1] + 1.7, 1.15, { kid: true, act: 'fence', fen: 'jump' });
        // their tracks from the gate at the right end: each backed in (the rear axle nearer the road)
        ruts(C, F, 14, 1.4, [[A[0], 5.25, null, 1.55, 0.8, 3.2], [A[1], 4.75, null, 1.35, 0.79, 2.8], [A[2], 5.25, null, 1.55, 0.8, 3.2], [A[3], 5.2, null, 1.45, 0.85, 2.9], [A[4], 4.7, null, 1.3, 0.825, 2.7], [A[5], 4.45, null, 1.05, 0.79, 2.2]]);
      } };

    /* ---------------- 13. NA HLODIH ---------------- */
    function logStack(Lx) {   // a stack of felled trunks along x, +z to the road: 5 + 4 + 3 (the top logs' top 1.2), their ends sawn unevenly (the bark, the pale
      // sapwood, the darker heart: the rings the camera sees), a few thinner ones and one longer, four stakes holding them
      const g = grp(), r = 0.22, BARK = [0x6b4a2e, 0x7a5636, 0x5e4128, 0x84694a], SAP = [0xd9b77e, 0xe2c590, 0xcfa86c], HEART = 0xa8763f, ROWS = [[-0.88, -0.44, 0, 0.44, 0.88], [-0.66, -0.22, 0.22, 0.66], [-0.44, 0, 0.44]];
      ROWS.forEach((zs, k) => zs.forEach((z, n) => { const rr = r * (n % 3 === 1 ? 0.88 : 1), l = Lx + (rnd() - 0.5) * 0.5 + (k === 0 && n === 2 ? 0.9 : 0), x = (rnd() - 0.5) * 0.3, y = rr + k * r * 1.732;
        g.add(cyl(rr, rr * 1.04, l, 8, pick(BARK), x, y, z, { rz: PI2 }));
        for (const e of [-1, 1]) { const xe = x + e * (l / 2 + 0.006); g.add(cyl(rr - 0.025, rr - 0.025, 0.014, 8, pick(SAP), xe, y, z, { rz: PI2 })); g.add(cyl(rr * 0.42, rr * 0.42, 0.02, 6, HEART, xe + e * 0.002, y, z, { rz: PI2 })); } }));
      for (const x of [-Lx / 2 + 0.7, Lx / 2 - 0.7]) for (const z of [-1.12, 1.12]) g.add(box(0.1, 1.2, 0.1, 0x5b4630, x, 0.6, z, { rz: z > 0 ? 0.04 : -0.04 }));
      return g;
    }
    ITEMX.m_sekira = () => grp(bar([0, 0.08, 0.03], [0, -0.72, 0.08], 0.035, 0x9a7546), box(0.035, 0.14, 0.2, 0x8f949b, 0, -0.7, 0.16));
    S.m_hlodi = { seed: 943, r: 30, clear: [[-7, 4, 8], [0, 4, 8], [7, 4, 8]],
      build(C, F, K2) {
        const fl = K2.flag, KD = kinds(fl), TOP = 1.2, A = [-6.6, 0, 6.6];
        const PLAN = [[[-1.6, 'can'], [-0.55, 'kid'], [0.5, 'eat'], [1.6, 'lean']], [[-1.65, 'dalj'], [-0.6, 'burger'], [0.55, 'phone'], [1.6, 'ice']], [[-1.5, 'cup'], [-0.4, 'cheer'], [0.7, 'kflag'], [1.65, 'sit']]];
        A.forEach((a0, m) => { C.prop(logStack(4.5), a0, 3.6, null, 'h' + m); PLAN[m].forEach(([x, kind], j) => se(C, 2 + m * 12 + j * 3, x, 0.3, X(KD[kind], { on: 'h' + m, h: TOP }))); });
        st(C, 40, 0.0, -0.22, { on: 'h1', y: TOP, act: 'flagHold', hold: [['flag', 1, { cols: fl }]], fen: 'flagWave' });
        // the woodcutter between the stacks, two hikers on a log, a dog
        C.prop(L.chopBlock(), -3.3, 3.3); C.prop(L.woodpile(1.4), -3.3, 4.7, [0.2, -1]);
        C.man({ shirt: 0xd23a2c, long: true, pants: 0x3a4a3a, hat: 'hard', hatCol: 0xf07a1c }, { act: { a: -3.3, b: 2.2, pose: 'relax', face: [0.3, -1], hold: [['m_sekira', 1]], head: ear }, bliza: NEAR, run: false,
          fence: { a: -3.3, b: 2.2, pose: 'wave2', hold: [['m_sekira', 1]], head: ear, look: 'car' } });
        C.prop(L.logBench(1.9), 3.3, 2.6, null); C.prop(L.bag(0x2f63c9), 2.25, 3.3, [0.3, -1]); C.prop(L.bag(0xd23a2c), 4.35, 3.3, [-0.3, -1]);
        se(C, 44, 2.9, 2.6, { y: -0.07, act: 'm_nizko', fen: 'm_nizkoMaha', lk: { hat: 'bucket', hatCol: 0xd8c08a, shorts: true } }); se(C, 47, 3.7, 2.6, { y: -0.07, act: 'm_nizko', fen: 'm_nizkoMaha', lk: { hair: 'pony', shorts: true } });
        C.pet(L.dog(0x8a6a45), { act: { a: 4.7, b: 2.1, face: [-1, -0.3] }, fence: { a: 4.5, b: 1.1, face: [-0.3, -1] }, run: { f: 1.0 } });
        C.prop(L.flagPole(fl, 5.5), -9.6, 4.2); C.prop(L.flagPole(fl, 5.5), 9.6, 4.2);
      } };

    /* ---------------- 18. TERASA NA ZABOJNIKIH ---------------- */
    const DECK = 2.65;
    function container(col, first, last) {   // a plain container along x (6.06 x 2.59 x 2.44), +z to the road: its corrugated side, the rails and corner castings,
      // the doors and their locking bars at the ends; a wooden deck (2.65) and a railing on it; no marks
      const g = grp(box(5.9, 2.4, 2.3, col, 0, 1.295, 0)), d = shade(col, 0.82), e = shade(col, 0.62), CC = 0x3a3d42;
      for (let k = 0; k < 23; k++) g.add(box(0.13, 2.38, 0.07, k % 2 ? d : col, -2.75 + k * 0.25, 1.295, 1.17));   // (the side's ribs, in and out)
      for (const y of [0.08, 2.51]) for (const z of [-1.17, 1.17]) g.add(box(6.06, 0.16, 0.1, e, 0, y, z));   // (the bottom and top rails)
      for (const x of [-2.97, 2.97]) { for (const z of [-1.15, 1.15]) g.add(box(0.12, 2.59, 0.14, e, x, 1.295, z));
        for (const y of [0.09, 2.5]) for (const z of [-1.13, 1.13]) g.add(box(0.18, 0.18, 0.18, CC, x * 1.005, y, z));   // (the corner castings)
        const xs = x * 1.012; g.add(box(0.02, 2.3, 2.2, d, xs, 1.295, 0)); g.add(box(0.03, 2.3, 0.03, CC, xs * 1.002, 1.295, 0));   // (the two doors, their seam)
        for (const z of [-0.75, -0.3, 0.3, 0.75]) { g.add(box(0.035, 2.36, 0.035, STEEL, xs * 1.004, 1.295, z)); g.add(box(0.05, 0.1, 0.07, CC, xs * 1.005, 1.1, z)); } }
      g.add(box(6.06, 0.06, 2.44, WD, 0, 2.62, 0));
      for (const x of [-2.9, -1.45, 0, 1.45, 2.9]) g.add(box(0.05, 1.0, 0.05, DK, x, 3.15, 1.17));
      g.add(box(6.06, 0.05, 0.05, DK, 0, 3.65, 1.17)); g.add(box(6.06, 0.04, 0.04, DK, 0, 3.2, 1.17));
      for (const x of [-2.9, 0, 2.9]) g.add(box(0.05, 1.0, 0.05, DK, x, 3.15, -1.17)); g.add(box(6.06, 0.05, 0.05, DK, 0, 3.65, -1.17));
      if (last) { g.add(box(0.05, 0.05, 2.34, DK, 3.0, 3.65, 0)); g.add(box(0.05, 0.04, 2.34, DK, 3.0, 3.2, 0)); }
      if (first) g.add(box(0.05, 0.05, 1.3, DK, -3.0, 3.65, -0.52));
      return g;
    }
    function stairs() {   // ten steps up along +x to the deck at x 0
      const g = grp(); for (let k = 1; k <= 10; k++) g.add(box(0.3, 0.04, 0.9, STEEL, -(10 - k) * 0.3 - 0.15, k * 0.265 - 0.02, 0));
      for (const z of [-0.47, 0.47]) { g.add(bar([-3.0, 0.2, z], [0, 2.6, z], 0.05, DK)); g.add(bar([-3.0, 1.25, z], [0, 3.65, z], 0.04, DK));
        for (const x of [-2.9, -1.5, -0.1]) g.add(box(0.04, 1.05, 0.04, DK, x, (x + 3.0) / 3.0 * 2.4 + 0.72, z)); }
      return g;
    }
    S.m_zabojniki = { seed: 953, r: 32, clear: [[-7, 5, 9], [1, 5, 9], [9, 5, 9]],
      build(C, F, K2) {
        const fl = K2.flag, KD = kinds(fl), A = [-4.56, 1.5, 7.56], B0 = 4.8, PH = { shirt: 0x2a2d33, pants: 0x1d1f25, hat: 'cap', hatCol: 0x15171c, long: true }, flag = [['flag', 1, { cols: fl }]];
        C.prop(grp(container(0x2c5fa8, true), at(stairs(), -3.03, 0, 0.65), at(L.parasol(0xf0c22e, 0xf2f2ee), 1.9, DECK, -0.35), at(dirChair(0xd23a2c), 1.45, DECK, 0.3), at(dirChair(0x2f63c9), 2.35, DECK, 0.3), at(L.flagPole(fl, 3.2), -2.8, DECK, -1.0)), A[0], B0, null, 'k0');
        C.prop(container(0xb5482a), A[1], B0, null, 'k1');
        C.prop(grp(container(0x3d7a4a, false, true), at(L.parasol(0xd23a2c, 0xf2f2ee), 1.7, DECK, -0.35), at(L.beanBag(0xf0c22e), 1.5, DECK, 0.1), at(L.flagPole(fl, 3.2), 2.8, DECK, -1.0)), A[2], B0, null, 'k2');
        const dk = (n, key, x, o) => st(C, n, x, 0.85, X({ on: key, y: DECK }, o));
        // on the deck: at the railing, under the sunshades
        dk(1, 'k0', -2.2, { act: 'fence', fen: 'fenceWave' }); dk(4, 'k0', -1.0, { act: 'm_dalj', head: [['m_dalj']], fen: 'm_dalj' }); dk(7, 'k0', 0.2, { act: 'flagHold', hold: flag, fen: 'flagWave' });
        se(C, 10, 1.45, 0.3, X(KD.cup, { on: 'k0', y0: DECK, h: 0.655 })); se(C, 13, 2.35, 0.3, X(KD.phone, { on: 'k0', y0: DECK, h: 0.655 }));
        dk(16, 'k1', -2.3, { act: 'fence', fen: 'cheer' }); dk(19, 'k1', -1.1, { kid: true, act: 'fence', fen: 'jump' }); dk(22, 'k1', 0.1, { act: 'phone', hold: phone, fen: 'phoneUp' });
        dk(25, 'k1', 1.3, { act: 'drink', hold: can, fen: 'wave2' }); dk(28, 'k1', 2.4, { act: 'arms', fen: 'thumbs' });
        dk(31, 'k2', -1.9, { act: 'fence', fen: 'fenceWave' }); dk(34, 'k2', -0.7, { act: 'talk', yaw: 0.9, fen: 'cheer' }); C.man(PH, { act: { on: 'k2', a: 0.4, b: 0.85, y: DECK, pose: 'cam', hold: [['camera', 1]] }, bliza: NEAR, run: false, fence: { on: 'k2', a: 0.4, b: 0.85, y: DECK, pose: 'cam', hold: [['camera', 1]], look: 'car' } });
        se(C, 40, 1.5, 0.18, { on: 'k2', y: DECK + 0.05, act: 'sofa', fen: 'm_sitWave' });
        // on the stairs, at the foot: the high tables, a bench, the big flag
        st(C, 43, -4.68, 0.65, { on: 'k0', y: 1.325, act: 'relax', yaw: PI2, fyaw: 0, fen: 'wave' });
        [[A[1] - 1.7, 2.35, 0xf2f2ee], [A[1] + 1.9, 2.3, 0xf0c22e]].forEach(([a, b, col], k) => { C.prop(L.highTable(col), a, b);
          st(C, 46 + k * 6, a - 0.62, b + 0.1, { act: k ? 'talk' : 'drink', hold: k ? null : cup, face: [1, -0.35], fen: k ? 'cheer' : 'wave2' });
          st(C, 49 + k * 6, a + 0.62, b + 0.05, { act: k ? 'drink' : 'talk', hold: k ? can : null, face: [-1, -0.35], fen: k ? 'wave2' : 'point' }); });
        C.prop(L.bench(0x8a6a45), A[2] + 0.4, 3.25, null);
        se(C, 58, A[2] + 0.0, 3.25, X(KD.lean, { h: 0.48 })); se(C, 61, A[2] + 0.8, 3.25, X(KD.kid, { h: 0.48 }));
        st(C, 64, A[0] - 4.4, 1.3, { act: 'flagHold', hold: flag, fen: 'flagWave' });
        // the photographers (the staff: they stay at their places; a plain dark shirt, no marks): the one on the green deck above, one crouching at the fence
        C.man(X(PH, { hat: 'beanie', hatCol: 0x31406e }), { act: { a: A[2] + 3.4, b: 0.9, pose: 'crouchCam', hold: [['camera', 1]], face: [-0.8, 1] }, bliza: NEAR, run: false, fence: { a: A[2] + 3.4, b: 0.9, pose: 'crouchCam', hold: [['camera', 1]], look: 'car' } });
        C.prop(L.cooler(0xd23a2c), A[0] + 1.5, 3.25, [0.2, -1]); C.prop(L.crates(2), A[0] + 2.6, 3.3, [-0.2, -1]);
      } };

  // their places: one group a track, on these four tracks only (the user, 24. 12. 2026), found with tools/ljudje/mesta.mjs (seen from the chase
  // camera, 250 m from the other groups, no buildings or other roads in the way, the ground falling at most 2.2 m across the place). The tool
  // doesn't see boulders and animals on the place: look at the pictures too (on the gravel Pikes Peak the stacks stand clear of both here, and
  // the tool's 36 rays there hit only the drifting mist above the place)
  site('pikes', [['m_prtljazniki', 2368, -1]]);
  site('pikesg', [['m_hlodi', 4428, -1]]);
  site('caracoles', [['m_zabojniki', 5664, 1]]);
  site('balea', [['m_hlodi', 1456, -1]]);
})();
