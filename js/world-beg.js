/* Ljudje ob progi se avtu umaknejo (Beg): kdor stoji na poti avta, steče stran od nje in od ceste, na prosto mesto (ne v zid, vodo, prepad ali v
   drugega človeka); če nima kam ali je prepozno, izgine, še preden ga avto doseže. Avto se človeka nikoli ne dotakne: na nobeni progi, pri nobeni
   hitrosti, v dirki in v posnetku. Ko avto odpelje, se vrnejo in stojijo spet, kjer so stali.
   People by the road get out of a car's way. Only the picture: nothing here is read by Core (no physics, no random numbers), and with no car
   (the world test) everyone is where the world put them.

   One agent per figure: { x0, y0, z0, w0: its place as built; x, y, z, w: where it is now; st: 0 in its place, 1 running, 2 standing away, 3 walking
   back; hid: gone; put(a): draws it there }. The crowds' instances (js/world.js CrowdChunks) are found in the finished world; the scenes' people
   (js/world-ljudje.js) say where they are every time they are posed (clovek); a world's own figures come through out.dyn.beg (a list of
   { x, y, z, w, put }, made by Beg.kos for figures merged into a mesh, Beg.instanca for instances). */
'use strict';
const Beg = (() => {
  const CELL = 12, RUN = [3.5, 8], WALK = 1.7;
  const M_IN = 0.55, T_IN = 0.6, M_OUT = 1.0, T_OUT = 2;   // who runs: within M m of the car's straight path and under T s ahead of it; the car on the road (in the barriers) / off it
  const M_GO = 1.25, M_HIT = 0.5, T_HIT = 0.1;   // how far off the path they run; the last check: this close to the car's outline within T_HIT s: gone
  const PLANS = 14;   // the most plans made in a frame (a whole crowd at once: the most urgent first, the others in the next frames)
  const key = (a, b) => a * 65536 + b, cellOf = (v) => Math.floor(v / CELL) + 32768;
  let B = null, GEN = 0;

  /* ---- the figures ---- */
  function agent(x, y, z, w, put) { return { x0: x, y0: y, z0: z, w0: w, x, y, z, w, st: 0, hid: false, gx: 0, gz: 0, v: 0, d: 0, tw: 0, tp: 0, ta: 1e9, off: 0, put, k: 0, gen: 0 }; }
  function gridIn(b, a) { a.k = key(cellOf(a.x0), cellOf(a.z0)); let L = b.grid.get(a.k); if (!L) b.grid.set(a.k, L = []); L.push(a); }
  function gridOut(b, a) { const L = b.grid.get(a.k), i = L ? L.indexOf(a) : -1; if (i >= 0) { L[i] = L[L.length - 1]; L.pop(); } }
  // an instance of an InstancedMesh: its matrix turned and moved; pose: the crowds' attribute (js/world.js aCrowd: 8 running, 9 walking, 0 standing)
  function instanca(im, q, h) {
    const M = im.instanceMatrix.array, o = q * 16; if (!M[o] && !M[o + 2] && !M[o + 5]) return null;   // (taken away already)
    const e = im.matrixWorld.elements, at = im.geometry.getAttribute('aCrowd'); let m0 = null, p0 = 0;
    const a = agent(M[o + 12] + e[12], M[o + 13] + e[13], M[o + 14] + e[14], Math.atan2(M[o + 8], M[o + 10]), (a) => {
      if (a.st || a.hid) { if (!m0) { m0 = M.slice(o, o + 16); if (at) p0 = at.array[q * 2]; grow(im, 1); } } else if (!m0) return;
      if (!a.st && !a.hid) { M.set(m0, o); if (at) at.array[q * 2] = p0; m0 = null; grow(im, -1); }
      else if (a.hid) for (let i = 0; i < 12; i++) M[o + i] = 0;
      else {
        const t = a.w - a.w0, c = Math.cos(t), s = Math.sin(t);
        for (let i = 0; i < 12; i += 4) { const x = m0[i], z = m0[i + 2]; M[o + i] = x * c + z * s; M[o + i + 1] = m0[i + 1]; M[o + i + 2] = -x * s + z * c; M[o + i + 3] = 0; }
        M[o + 12] = a.x - e[12]; M[o + 13] = a.y - e[13]; M[o + 14] = a.z - e[14];
        if (at) at.array[q * 2] = (a.st === 1 ? 8 : a.st === 3 ? 9 : 0) + (p0 - Math.floor(p0));
      }
      const I = im.instanceMatrix, R = I.updateRange, lo = R.count < 0 ? o : Math.min(R.offset, o), hi = R.count < 0 ? o + 16 : Math.max(R.offset + R.count, o + 16);
      R.offset = lo; R.count = hi - lo; I.needsUpdate = true; if (at) at.needsUpdate = true;
    });
    a.h = h || 1.7; return a;
  }
  function grow(im, n) {   // a mesh with somebody away: seen from a little further round it (the culling's sphere and boxes)
    const u = im.userData, k = u.begN = (u.begN || 0) + n, s = im.geometry.boundingSphere, G = 9;
    if (k === 1 && n > 0) { if (s) s.radius += G; if (u.vb) { for (const b of u.vb) b.expandByScalar(G); u.vbw = null; } }
    else if (!k) { if (s) s.radius -= G; if (u.vb) { for (const b of u.vb) b.expandByScalar(-G); u.vbw = null; } }
  }
  // a figure merged into a mesh (the vertices of ranges R: [first, count, ...], in the mesh's own space = the world's)
  function kos(P, R, x, y, z, w) {
    let p0 = null; const a = agent(x, y, z, w || 0, (a) => {
      const A = P.array; if (!a.st && !a.hid && !p0) return;
      if (!p0) { p0 = []; for (let r = 0; r < R.length; r += 2) p0.push(A.slice(R[r] * 3, (R[r] + R[r + 1]) * 3)); }
      const t = a.w - a.w0, c = Math.cos(t), s = Math.sin(t), home = !a.st && !a.hid; let lo = Infinity, hi = 0;
      for (let r = 0; r < R.length; r += 2) { const S = p0[r / 2], o = R[r] * 3; lo = Math.min(lo, o); hi = Math.max(hi, o + S.length);
        if (home) { A.set(S, o); continue; } if (a.hid) { for (let i = 0; i < S.length; i += 3) { A[o + i] = x; A[o + i + 1] = y; A[o + i + 2] = z; } continue; }
        for (let i = 0; i < S.length; i += 3) { const u = S[i] - x, v = S[i + 2] - z; A[o + i] = a.x + u * c + v * s; A[o + i + 1] = S[i + 1] - y + a.y; A[o + i + 2] = a.z - u * s + v * c; } }
      if (home) p0 = null;
      const U = P.updateRange, l = U.count < 0 ? lo : Math.min(U.offset, lo), h = U.count < 0 ? hi : Math.max(U.offset + U.count, hi); U.offset = l; U.count = h - l; P.needsUpdate = true;
    });
    return a;
  }
  function stoji(x, y, z, show) { const a = agent(x, y, z, 0, (a) => show(a.hid)); a.off = 2; return a; }   // somebody with nowhere to run (the podium): only gone in time
  function dodaj(W, ime, a) {   // a figure that comes after the world (a race's own); ime: in the place of the one before it of that name
    const b = W.begi || start(W), M = b.ime = b.ime || {}, o = M[ime]; if (o) { b.act.delete(o); gridOut(b, o); b.all.splice(b.all.indexOf(o), 1); } M[ime] = a; if (a) { b.all.push(a); gridIn(b, a); } return a;
  }
  function start(W) {
    const b = W.begi = { W, grid: new Map(), all: [], act: new Set(), cars: new Map(), t: null, rp: null, n: 0, ran: 0, gone: 0 };
    const C = (W.dyn && W.dyn.begC) || []; b.C = C; b.gH = (C.find(c => c.gH) || {}).gH || W.groundH || (() => 0);
    W.root.updateMatrixWorld(true);
    W.root.traverse(m => {
      if (m.isInstancedMesh && (m.userData.beg || (m.name === 'crowd' && m.geometry.getAttribute('aCrowd')))) for (let q = 0; q < m.count; q++) { const a = instanca(m, q); if (a) b.all.push(a); }
      if (m.userData.stoji) b.all.push(stoji(...m.userData.stoji, (hid) => m.scale.setScalar(hid ? 0 : 1)));
      const L = m.isMesh && m.geometry.userData.beg; if (L) for (const [n0, n, x, y, z, w] of L) b.all.push(kos(m.geometry.attributes.position, [n0, n], x, y, z, w));
    });
    for (const a of (W.dyn && W.dyn.beg) || []) if (a) b.all.push(a);
    for (const a of b.all) gridIn(b, a);
    return b;
  }
  // a posed person (js/world-ljudje.js) is now at (x, y, z) facing w; returns its agent when it is out of its place (or gone), else null
  function clovek(W, p, x, y, z, w) {
    const b = W && W.begi; if (!b) return null;
    let a = p.beg; if (!a || a.b !== b) { a = p.beg = agent(x, y, z, w, null); a.b = b; b.all.push(a); gridIn(b, a);
      for (const k of b.near || []) if (level(k, y) && hit(k, x, z, M_HIT)) { stir(b, a); a.hid = true; a.st = 2; b.gone++; return a; }   // (seen for the first time with a car there already: a moment picked in the replay)
      return null; }
    a.x0 = x; a.y0 = y; a.z0 = z; a.w0 = w; if (key(cellOf(x), cellOf(z)) !== a.k) { gridOut(b, a); gridIn(b, a); }
    if (!a.st && !a.hid) { const far = Math.abs(x - a.x) > 0.3 || Math.abs(z - a.z) > 0.3; a.x = x; a.y = y; a.z = z; a.w = w;
      if (far) for (const k of b.near || []) if (level(k, y) && hit(k, x, z, M_HIT)) { stir(b, a); a.hid = true; a.st = 2; b.gone++; return a; }   // (its scene has put it somewhere else, where a car is: this picture already without it)
      return null; }
    return a;
  }

  /* ---- the cars ---- */
  function seen(b, c, dt) {   // the car as they see it: its place, its path (how fast and where to, from its last two places: the same in a race and in a replay), its outline
    let k = b.cars.get(c); const L = (c.m && c.m.len) || c.len || 4.5, D = (c.m && c.m.wid) || c.wid || 1.9;
    if (!k) { b.cars.set(c, k = { x: c.x, z: c.z, vx: 0, vz: 0, v: 0, ux: 1, uz: 0, out: false }); k.nov = true; }
    const dx = c.x - k.x, dz = c.z - k.z, d = Math.hypot(dx, dz); k.sx = dt > 1e-4 && d < 150 * dt ? d : 0;
    if (dt > 1e-4) { const v = d / dt; if (v > 150 || k.nov) { k.v = k.nov && v <= 150 ? Math.hypot(c.vx || 0, c.vz || 0) : 0; if (k.v > 0.5) { k.ux = c.vx / k.v; k.uz = c.vz / k.v; } } else { k.v = v; if (v > 0.5) { k.ux = dx / d; k.uz = dz / d; } } k.nov = false; }
    k.x = c.x; k.z = c.z; k.y = c.y != null && Number.isFinite(c.y) ? c.y : null; k.gen = GEN;
    const ch = Math.cos(c.h || 0), sh = Math.sin(c.h || 0); k.ch = ch; k.sh = sh; k.hl = L / 2; k.hw = D / 2; k.hr = c.rear || 0;
    const f = Math.abs(ch * k.ux + sh * k.uz), g = Math.abs(ch * k.uz - sh * k.ux); k.ea = f * k.hl + g * k.hw; k.el = g * k.hl + f * k.hw;
    return k;
  }
  const level = (k, y) => k.y == null || (k.y - y < 3.2 && y - k.y < 3.2);   // (a bridge, the other leg of a hairpin: no danger)
  function boxD(k, x, z) { const dx = x - k.x, dz = z - k.z, a = Math.abs(dx * k.ch + dz * k.sh) - k.hl, b = Math.abs(dz * k.ch - dx * k.sh) - k.hw; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); }   // (from the car's outline; negative: in it)
  function when(k, x, z, m) {   // how long till the car on its straight path comes to (x, z), m m round its outline; Infinity: it does not
    if (boxD(k, x, z) < m) return 0; if (k.v < 0.5) return Infinity;
    const dx = x - k.x, dz = z - k.z, al = dx * k.ux + dz * k.uz; if (al < 0 || Math.abs(dz * k.ux - dx * k.uz) > k.el + m) return Infinity;
    return Math.max(0, (al - k.ea - m) / k.v);
  }
  function hit(k, x, z, r) {   // touched between its last place and a moment ahead
    if (boxD(k, x, z) < r) return true; if (k.v < 0.5) return false;
    const dx = x - k.x, dz = z - k.z, al = dx * k.ux + dz * k.uz; return al > -k.sx - k.ea - r && al < k.v * T_HIT + 1.3 * k.sx + k.ea + r && Math.abs(dz * k.ux - dx * k.uz) < k.el + r;
  }

  /* ---- where to ---- */
  const clear = (x, z) => World.api.clearance(x, z);
  function free(b, a, x, z) {   // can it run there from where it is: over ground no steeper than it can run, not into a wall, water or over an edge, not onto the road
    const c1 = clear(x, z); if (c1 < 0.35 && c1 < clear(a.x, a.z) + 0.2) return false;
    const dx = x - a.x, dz = z - a.z, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L)); let h0 = b.gH(a.x, a.z);
    for (let i = 1; i <= n; i++) { const px = a.x + dx * i / n, pz = a.z + dz * i / n, h = b.gH(px, pz); if (!(Math.abs(h - h0) <= 0.75 * L / n + 0.08)) return false; h0 = h;
      for (const C of b.C) {
        for (const q of C.blocks) { const u = px - q.x, v = pz - q.z; if (Math.abs(u * q.c + v * q.s) < q.hw && Math.abs(-u * q.s + v * q.c) < q.hd) return false; }
        if (C.water && C.water(px, pz)) return false;
        for (const q of C.avoidL) if ((px - q[0]) ** 2 + (pz - q[1]) ** 2 < Math.min(1, q[2] * q[2])) return false; } }
    return true;
  }
  function crowded(b, a, x, z) {   // how many stand there or run there already
    let n = 0; const i0 = cellOf(x - 0.5), i1 = cellOf(x + 0.5), j0 = cellOf(z - 0.5), j1 = cellOf(z + 0.5);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = b.grid.get(key(i, j)); if (L) for (const o of L) if (o !== a && !o.st && !o.hid && (o.x0 - x) ** 2 + (o.z0 - z) ** 2 < 0.25) n++; }
    for (const o of b.act) if (o !== a && o.st === 1 && (o.gx - x) ** 2 + (o.gz - z) ** 2 < 0.25) n++;
    return n;
  }
  const ANG = [0, 0.6, -0.6, 1.1, -1.1, Math.PI, Math.PI - 0.6, Math.PI + 0.6];
  function plan(b, a, k, tau) {   // a place off the path of car k (there in tau s) and of every other
    if (a.off) return false;
    const dx = a.x - k.x, dz = a.z - k.z, lat = dz * k.ux - dx * k.uz, s = lat >= 0 ? 1 : -1, nx = -k.uz * s, nz = k.ux * s, slow = k.v < 0.5;
    const near = k.el + M_GO - Math.abs(lat), far = k.el + M_GO + Math.abs(lat), c0 = clear(a.x, a.z), T = [];
    for (let i = 0; i < ANG.length; i++) for (let e = 0; e < 2; e++) {
      const back = i > 4, cs = Math.abs(Math.cos(ANG[i])), L = Math.min(9, Math.max(1.1, (back ? far : near) / cs) + e * 1.7);
      const fx = nx * Math.cos(ANG[i]) + k.ux * Math.sin(ANG[i]), fz = nz * Math.cos(ANG[i]) + k.uz * Math.sin(ANG[i]), x = a.x + fx * L, z = a.z + fz * L;
      let q = L + (back && !slow ? 4 : 0) + (i > 0 ? 0.4 : 0) + e * 0.3 + 2.5 * crowded(b, a, x, z); const need = (back ? far : near) / cs / RUN[1]; if (need > tau) q += 6 * (need - tau) / Math.max(0.1, tau);
      const rd = clear(a.x + fx, a.z + fz) - c0; q -= 1.5 * rd;   // (rather away from the road)
      T.push([q, x, z, L]);
    }
    T.sort((p, q) => p[0] - q[0]);
    for (const [, x, z, L] of T) {
      let ok = true; for (const o of b.near) if (when(o, x, z, 0.9) < 1.5 && level(o, a.y)) { ok = false; break; }
      if (!ok || !free(b, a, x, z)) continue;
      a.gx = x; a.gz = z; a.v = Math.min(RUN[1], Math.max(RUN[0], L / Math.max(0.05, tau * 0.8))); return true;
    }
    return false;
  }

  /* ---- a frame ---- */
  function stir(b, a) {   // it has to go
    if (!a.st && !a.hid) { a.x = a.x0; a.y = a.y0; a.z = a.z0; a.w = a.w0; a.d = 0; const g = b.gH(a.x0, a.z0), dy = a.y0 - g; a.dy = Number.isFinite(dy) ? dy : 0; a.off = a.off === 2 ? 2 : !Number.isFinite(dy) || Math.abs(dy) > 0.8 ? 1 : 0; b.ran++; }   // (off: on a stand, a platform, a car's roof: nowhere to run)
    b.act.add(a);
  }
  function home(b, a) { a.st = 0; a.hid = false; a.hx = null; a.x = a.x0; a.y = a.y0; a.z = a.z0; a.w = a.w0; b.act.delete(a); if (a.put) a.put(a); }
  function reset(b) { for (const a of [...b.act]) home(b, a); b.cars.clear(); b.t = null; }
  const wrap = (w) => Math.atan2(Math.sin(w), Math.cos(w));
  function frame(b, cars, t, dt) {
    GEN++; const K = b.near = []; for (const c of cars) K.push(seen(b, c, dt));
    if (b.cars.size > K.length + 8) for (const [c, k] of b.cars) if (k.gen !== GEN) b.cars.delete(c);
    const want = [];   // who has to go now: [time left, agent, car]
    for (const k of K) {
      const co = clear(k.x, k.z); k.out = co > -0.2 && co < 900; const T = k.out ? T_OUT : T_IN, m = k.out ? M_OUT : M_IN, reach = k.v * T + k.ea + 1, n = Math.ceil(reach / CELL), seenC = new Set();
      for (let s = 0; s <= n; s++) { const u = reach * s / Math.max(1, n), i0 = cellOf(k.x + k.ux * u), j0 = cellOf(k.z + k.uz * u);
        for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const q = key(i, j); if (seenC.has(q)) continue; seenC.add(q); const L = b.grid.get(q); if (!L) continue;
          for (const a of L) { if (a.st || a.hid || !level(k, a.y0)) continue; const w = when(k, a.x0, a.z0, m); if (w < T) want.push([w, a, k]); } } }
    }
    for (const a of b.act) { if (a.hid) continue;   // (away already: in the way again, or its goal is)
      let w = Infinity, kk = null; for (const k of K) { if (!level(k, a.y)) continue; const e = when(k, a.x, a.z, k.out ? M_OUT : M_IN); if (e < (k.out ? T_OUT : T_IN) && e < w) { w = e; kk = k; } }
      a.ta = w; if (!kk) continue;
      if (a.st === 1) { let bad = false; for (const k of K) if (when(k, a.gx, a.gz, 0.7) < 1.2 && level(k, a.y)) { bad = true; break; } if (!bad || t - a.tp < 0.2) continue; }
      want.push([w, a, kk]); }
    want.sort((p, q) => p[0] - q[0]); let np = 0;
    for (const [w, a, k] of want) {
      if (a.hid || a.pl === GEN) continue; if (np >= PLANS) { stir(b, a); continue; }
      stir(b, a); a.pl = GEN; np++; if (plan(b, a, k, w)) { a.st = 1; a.tp = t; } else { if (!a.st) a.st = 2; a.gx = a.x; a.gz = a.z; } }
    for (const a of b.act) {
      if (!a.st && !a.hid) a.st = 2;
      if (a.hid) {   // gone: back in its place when every car is well away
        let ok = true; for (const k of K) if (level(k, a.y0) && ((k.x - a.x0) ** 2 + (k.z - a.z0) ** 2 < 900 || when(k, a.x0, a.z0, 2) < 3)) { ok = false; break; } if (ok) home(b, a); continue; }
      if (a.st === 1) step(b, a, a.gx, a.gz, a.v, dt) && (a.st = 2, a.tw = t);
      else if (a.st === 2) { a.w += wrap(a.w0 - a.w) * Math.min(1, dt * 4);
        let ok = true; for (const k of K) if (level(k, a.y0) && ((k.x - a.x0) ** 2 + (k.z - a.z0) ** 2 < 100 || when(k, a.x0, a.z0, 1.5) < 2.5)) { ok = false; break; }
        if (!ok) a.tw = t; else if (t - a.tw > 1.2) a.st = 3; }
      else if (a.st === 3) {
        const hv = dt > 1e-4 && a.hx != null ? Math.hypot(a.x0 - a.hx, a.z0 - a.hz) / dt : 0, q = (a.x0 - a.x) ** 2 + (a.z0 - a.z) ** 2, mv = a.mv = hv > 0 || (a.hx != null && a.mv), back = q < (mv ? 0.2 : 0.01) || (hv > 0 && q > 900); a.hx = a.x0; a.hz = a.z0;   // (hv: its place moves on, a skier on the trail: after it; too far behind: there)
        if (back || step(b, a, a.x0, a.z0, WALK + 1.6 * hv, dt)) { a.x = a.x0; a.y = a.y0; a.z = a.z0; const d = wrap(a.w0 - a.w); a.w += d * Math.min(1, dt * 6); if (Math.abs(d) < (mv ? 0.3 : 0.06)) { home(b, a); continue; } } }
      for (const k of K) if (level(k, a.y) && hit(k, a.x, a.z, M_HIT)) { a.hid = true; a.st = 2; b.gone++; break; }   // the last moment: gone before the car is there
      if (a.put) a.put(a);
    }
  }
  function step(b, a, gx, gz, v, dt) {   // towards (gx, gz); true: there
    const dx = gx - a.x, dz = gz - a.z, L = Math.hypot(dx, dz), s = v * dt; if (L < 1e-3) return true;
    a.w += wrap(Math.atan2(dx, dz) - a.w) * Math.min(1, dt * 14); const u = Math.min(1, s / L); a.x += dx * u; a.z += dz * u; a.d += L * u;
    if (!a.off) { const g = b.gH(a.x, a.z), q = Math.hypot(a.x - a.x0, a.z - a.z0); if (Number.isFinite(g)) a.y = g + (Math.abs(a.dy) < 0.12 || q < 0.1 ? a.dy : a.dy * Math.max(0, 1 - q / 0.8)); }   // (off its chair, its box: down on the ground in the first step)
    return u >= 1;
  }

  // every frame (World.update): t: the clock the people live on (a replay's own time); rp: the replay { t0, n, cars, atK(k, t, out) }
  const _L = [], _o = {};
  function step1(W, t, car, rp, race) {
    if (!W || !W.root) return; if (!car) { if (W.begi) reset(W.begi); return; }
    const b = B = W.begi || start(W), L = _L; L.length = 0;
    if (race && race.cars) for (const c of race.cars) L.push(c); if (!L.includes(car)) L.push(car);
    if (race && race.tf) for (const v of race.tf.veh) if (!v.off) L.push(v);
    if (race && race.fl && race.fl.sc && race.fl.sc.car) L.push(race.fl.sc.car);
    if (b.t == null || b.rp !== (rp || null) || t < b.t - 1e-3 || t > b.t + 0.6) { reset(b); b.rp = rp || null; if (rp && rp.atK) again(b, t, rp); if (b.t == null) b.t = t; }
    const dt = Math.max(0, Math.min(0.6, t - b.t)); b.t = t; frame(b, L, t, dt);
  }
  function again(b, t, rp) {   // the replay's time moved (back, or a moment picked): the last seconds lived again from the recording, so they are where they were then
    const t1 = Math.max(rp.t0 || 0, t - 6), C = rp.cars.map(c => ({ m: c.m, x: 0, z: 0, h: 0, y: null })); let u = t1;
    for (; u < t - 1e-3; u += 0.1) { C.forEach((c, k) => { rp.atK(k, u, _o); const q = b.cars.get(c); c.x = _o.x; c.z = _o.z; if (q && q.v > 0.5) c.h = Math.atan2(q.uz, q.ux); }); frame(b, C, u, u > t1 ? 0.1 : 0); b.t = u; }
    for (const [k, c] of rp.cars.entries()) { const q = b.cars.get(C[k]); if (q) { b.cars.delete(C[k]); b.cars.set(c, q); } }
  }
  return { step: step1, clovek, kos, instanca, stoji, dodaj, reset: (W) => { if (W && W.begi) reset(W.begi); }, get b() { return B; }, boxD: (c, x, z) => { const k = { x: c.x, z: c.z, ch: Math.cos(c.h), sh: Math.sin(c.h), hl: (c.m ? c.m.len : c.len) / 2, hw: (c.m ? c.m.wid : c.wid) / 2 }; return boxD(k, x, z); } };
})();
