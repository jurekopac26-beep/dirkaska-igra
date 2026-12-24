/* GARAŽA: VSA VRATA IN VSE ŠIPE (24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«). Samo garaža: dirka te datoteke ne naloži.
   Skupna pravila za vsa vozila, podatki na vozilo samo tam, kjer je treba (VOZ). Brez DOM in brez three.js: ista koda teče v
   tests/garage-odpiranje.test.js nad karoserijo iz Render.kitTry.

   VRATA: vsak razpon karoserije door* (doorL, doorR, door2L, door2R), trunk in tailgate se odpre na svojem tečaju (garage3d.js hinged);
   kar vozilo v resnici ima, pa ni svoj del modela, je v VOZ z razlogom (ne).
   ŠIPE (imena kot v popisu šip za trke, polje `sipe`: W, R, DL, DR, SL, SR):
     DL, DR (in D2L, D2R)   steklo v vratih: spust v vrata (garage3d.js winSet, ključ je ime razpona vrat)
     SL, SR, SL2 ...        bočno steklo zunaj vrat (zadnje bočno, steklo kabine): odklop, zadnji rob ~10 stopinj navzven
     TL, TR                 trikotna šipa pred vrati: odklop
     R                      zadnje steklo: v razponu trunk / tailgate gre z vrati; v lupini je vlepljeno in ostane zaprto
     W                      vetrobransko steklo: vlepljeno, ostane zaprto */
(function (root) {
  'use strict';
  // (steklo po barvi oglišča, kot render.js findGlass in garage3d.js isGl)
  const isGl = (c, i) => (Math.abs(c[i] - 0.1) < 0.02 && Math.abs(c[i + 1] - 0.13) < 0.02 && Math.abs(c[i + 2] - 0.19) < 0.02) || (Math.abs(c[i] - 0.04) < 0.02 && Math.abs(c[i + 1] - 0.05) < 0.02 && Math.abs(c[i + 2] - 0.08) < 0.02);
  const GLASS_IN = /^(body|door|quarter|fender|trunk|tailgate|screen|roof|cab)/;   // (razponi, ki nosijo šipe; ogledala, luči in brisalci ne)
  const LID = /^(trunk|tailgate)$/, POP = 10 * Math.PI / 180;
  const RAZLOG = {
    W: 'vetrobransko steklo je vlepljeno, v resnici se ne odpre',
    R: 'zadnje steklo je vlepljeno v karoserijo, v resnici se ne odpre',
    RV: 'zadnje steklo se odpre skupaj s prtljažnimi vrati',
    S: 'steklena streha je fiksna',
    T: 'ozek stekleni trak ob vetrobranskem stebričku je del okvirja, v resnici se ne odpre',
    D: 'odprto vozilo brez stranskih šip: steklo ob strani je bok vetrobrana, fiksno',
    razbita: 'razbita šipa se ne premika',
    lupina: 'zadnja stranska vrata so na modelu samo šiv na lupini, ne svoj del; rob se ne da čisto izrezati, za odpiranje jih je treba izrezati v modelu vozila (spremeni tudi dirko in golden)',
    skupaj: 'sprednja in zadnja stranska vrata so na modelu en del: odprejo se skupaj s sprednjimi (rob med njimi se ne da čisto izrezati)',
    drsna: 'drsna stranska vrata so na modelu samo šiv na lupini, ne svoj del',
    stara: 'stara karoserija iz enega kosa (brez delov): vrata in pokrovi niso svoj del',
    odprt: 'odprto vozilo brez vrat',
    brezSip: 'odprto vozilo brez stranskih šip',
  };
  /* Podatki na vozilo (samo kjer skupno pravilo ne zadošča; metri, x naprej):
       zadnja: [x0, x1]   zadnja stranska vrata, ki so na modelu šiv na lupini (četrt ali lupina): steklo v tem območju se spusti kot v
                          vratih; vrata se odprejo kot navidezna (virt), če se rob da čisto izrezati, sicer ostanejo zaprta z razlogom
       drsna: true        ta vrata so v resnici drsna (ostanejo zaprta, razlog)
       siv: x             sprednja in zadnja vrata sta en razpon door*: šiv med njimi; vsaka se odprejo posebej (virt)
       ne: { kaj: razlog } kar vozilo ima, a se ne odpre */
  const VOZ = {
    kozorog: { zadnja: [-0.868, -0.25] }, mrmot: { zadnja: [-0.82, -0.2] }, zlatica: { zadnja: [-0.97, -0.22] }, merjasec: { zadnja: [-1.06, -0.12] },
    superkombi: { zadnja: [-0.99, -0.06], drsna: true }, mrozdirka: { zadnja: [-0.74, -0.04] }, tur: { zadnja: [-0.68, 0.02] },
    nosorogmt: { zadnja: [-1.0, 0.2], drsna: true },
    los4x4: { siv: -0.16 }, medved: { siv: 0.01 }, vran: { siv: -0.12 },
    kamen: { ne: { 'vrata zaboja': 'vrata zaboja so na modelu samo narisana' } },
    // (vozila iz prometa: v garaži jih ni, popis in test jih pokrijeta)
    pmestni: { zadnja: [-1.153, -0.333] }, pobli: { zadnja: [-1.211, -0.311] }, pkompaktnix: { zadnja: [-1.174, -0.274] }, pdruzinski: { zadnja: [-1.061, -0.161], drsna: true },
    pkompaktni: { zadnja: [-1.146, -0.246] }, pmalix: { zadnja: [-1.161, -0.261] }, pkupex: { zadnja: [-1.179, -0.279] }, pterenec: { zadnja: [-1.179, -0.279] },
    pokrogli: { zadnja: [-1.165, -0.325] }, pelektricni: { zadnja: [-1.039, -0.139] }, plimuzina: { zadnja: [-1.046, -0.146] },
  };
  const E_VR = 0.045, POP_CM = 0.06;   // (rob navideznih vrat sme čez šiv toliko; zadnji rob odklopljene šipe gre toliko navzven)
  const sideOf = (k) => /L\d*$/.test(k) ? -1 : 1;
  const glassIx = (k) => sideOf(k) < 0 ? 2 : 3;   // (v.glassTris in car.winOut: 0 vetrobransko, 1 zadnje, 2 leva stran, 3 desna)
  const sipaId = (k) => k === 'doorL' ? 'DL' : k === 'doorR' ? 'DR' : /^door2/.test(k) ? 'D2' + k.slice(-1) : k;
  function rangeList(R) { const L = []; if (R) for (const n in R) { const r = R[n]; if (r.o && r.o[1] > r.o[0]) L.push([r.o[0], r.o[1], n]); if (r.i && r.i[1] > r.i[0]) L.push([r.i[0], r.i[1], n]); } return L; }
  const rangeAt = (L, i) => { for (const r of L) if (i >= r[0] && i < r[1]) return r[2]; return L.length ? null : 'body'; };
  const inX = (p, o, x0, x1) => { for (let q = 0; q < 9; q += 3) if (p[o + q] < x0 || p[o + q] > x1) return false; return true; };
  // (šipa: W.s[key] iz trikotnikov T; pop: stran (-1 leva, 1 desna) za odklop)
  function mk(W, key, T, p, pop) {
    const S = W.s[key] = { v: [], x: [], y: [], z: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], a: 0 };
    for (const t of T) { W.tri.set(t, key); for (let q = 0; q < 3; q++) { const i = t * 3 + q, B = S.box; S.v.push(i); S.x.push(p[i * 3]); S.y.push(p[i * 3 + 1]); S.z.push(p[i * 3 + 2]);
      for (let d = 0; d < 3; d++) { B[d * 2] = Math.min(B[d * 2], p[i * 3 + d]); B[d * 2 + 1] = Math.max(B[d * 2 + 1], p[i * 3 + d]); } } }
    if (pop) { S.pop = pop; S.th = Math.min(POP, POP_CM / Math.max(0.05, S.box[1] - S.box[0])); }
    return S;
  }
  /* Šipe zunaj vrat v W (garage3d.js winOf: tri, s, gl): bočne v gruče po x, vsaka svoja šipa z odklopom (S.pop: tečaj na sprednjem
     robu) ali, v območju zadnjih vrat (VOZ.zadnja, VOZ.siv), s spustom; W.fix: šipe, ki ostanejo zaprte, s številom trikotnikov.
     p, c: položaji in barve neindeksirane mreže; R: razponi kita (null: stara karoserija); id: vozilo */
  function panes(W, p, c, R, id) {
    const L = rangeList(R), V = VOZ[id] || {}, fix = { W: 0, R: 0, RV: 0, S: 0, T: 0, D: 0 }, side = { '-1': [], '1': [] }, rear = { '-1': [], '1': [] };
    let xa = 1e9, xb = -1e9, da = 1e9, db = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (const r of L) if (/^door[LR]$/.test(r[2])) for (let i = r[0]; i < r[1]; i++) { const x = p[i * 3]; if (x < da) da = x; if (x > db) db = x; }
    if (!(db > da)) { da = xa + 0.25 * (xb - xa); db = xa + 0.72 * (xb - xa); }
    const mid = (da + db) / 2, dg = !!(W.s.doorL || W.s.doorR);
    if (V.siv != null && R) for (const ch of ['L', 'R']) { const a = [], b = [], vr = virt(id, 'door2' + ch, p, R); if (!vr || !vr.ok) continue;   // (vrata se odprejo skupaj: tudi steklo ostane eno)
       for (const [t, k] of W.tri) if (k === 'door' + ch) ((p[t * 9] + p[t * 9 + 3] + p[t * 9 + 6]) / 3 < V.siv ? b : a).push(t);
      if (a.length && b.length) { mk(W, 'door' + ch, a, p); mk(W, 'door2' + ch, b, p); } }
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (W.tri.has(t) || !isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      const rn = rangeAt(L, t * 3); if (!rn || !GLASS_IN.test(rn)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, ny, nz) || 1;
      const cx = (p[o] + p[o + 3] + p[o + 6]) / 3, cz = (p[o + 2] + p[o + 5] + p[o + 8]) / 3;
      if (LID.test(rn)) { fix.RV++; continue; }
      if (Math.abs(ny / l) > 0.93 && cx > da && cx < db) { fix.S++; continue; }
      if (Math.abs(nz / l) < 0.45 || /^door/.test(rn)) { if (cx > mid) fix.W++; else fix.R++; continue; }
      const s = cz < 0 ? -1 : 1;
      if (V.zadnja && !W.s['door2' + (s < 0 ? 'L' : 'R')] && inX(p, o, V.zadnja[0] - E_VR, V.zadnja[1] + E_VR)) { rear[s].push(t); continue; }
      side[s].push([Math.min(p[o], p[o + 3], p[o + 6]), Math.max(p[o], p[o + 3], p[o + 6]), t]); }
    for (const s of [-1, 1]) { const T = side[s].sort((a, b) => b[1] - a[1]), ch = s < 0 ? 'L' : 'R', D = W.s['door' + ch]; let g = null, nS = 0; const G = [];
      if (rear[s].length) mk(W, 'door2' + ch, rear[s], p);
      for (const q of T) { if (g && q[1] >= g.x0 - 0.012) { g.t.push(q[2]); if (q[0] < g.x0) g.x0 = q[0]; } else G.push(g = { x0: q[0], x1: q[1], t: [q[2]] }); }
      for (const g2 of G) { let key;
        if (!dg && R) { fix.D += g2.t.length; continue; }
        if (g2.x0 >= (D ? D.box[1] : db) - 0.02) { if (g2.x1 - g2.x0 < 0.12 || W.s['T' + ch]) { fix.T += g2.t.length; continue; } key = 'T' + ch; }
        else { nS++; key = 'S' + ch + (nS > 1 ? nS : ''); }
        mk(W, key, g2.t, p, s); } }
    W.fix = fix; return W;
  }
  // (odklopljena šipa pri a (0 zaprta .. 1 odprta): okrog pokončnega tečaja na sprednjem robu, zadnji rob ~6 cm navzven)
  function pop(S, p, a) { const th = a * (S.th || POP), cs = Math.cos(th), sn = Math.sin(th), hx = S.box[1];
    for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, dx = S.x[j] - hx; p[i] = hx + dx * cs; p[i + 2] = S.z[j] - S.pop * dx * sn; } }
  /* NAVIDEZNA VRATA: vrata, ki na modelu niso svoj razpon (zadnja stranska kot šiv na četrti ali lupini; sprednja in zadnja v enem
     razponu), izbrana po trikotnikih, kot render.js xRearDoor za trke. Vrne razpon za garage3d.js hinged: { o (največji niz oglišč),
     x (ostali nizi), hinge (pokončen sprednji rob), src (del, ki jih nosi), keep (kateri pritrjeni deli gredo zraven), n, rez } ali
     null (takih vrat ni ali se rob ne da čisto izrezati: rez > 0). p: položaji; R: razponi kita */
  function virt(id, name, p, R) {
    const V = VOZ[id], m = /^door(2?)([LR])$/.exec(name || ''); if (!V || !m || !R || V.drsna) return null;
    const ch = m[2], s = ch === 'L' ? -1 : 1, D = R['door' + ch]; if (!D || !(D.o[1] > D.o[0])) return null;
    const B = [1e9, -1e9, 1e9, -1e9, 1e9]; for (let i = D.o[0]; i < D.o[1]; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = Math.abs(p[i * 3 + 2]); if (x < B[0]) B[0] = x; if (x > B[1]) B[1] = x; if (y < B[2]) B[2] = y; if (y > B[3]) B[3] = y; if (z < B[4]) B[4] = z; }
    const T = []; let rez = 0, src, x1, keep = null;
    if (V.siv != null) { src = 'door' + ch; x1 = m[1] ? V.siv : B[1]; keep = (Q) => (p[Q.o[0] * 3] < V.siv) === !!m[1];
      for (const r of [D.o, D.i]) if (r && r[1] > r[0]) for (let t = r[0] / 3; t < r[1] / 3; t++) { const o = t * 9, cx = (p[o] + p[o + 3] + p[o + 6]) / 3;
        if ((cx < V.siv) !== !!m[1]) continue; T.push(t); if (r === D.o && !inX(p, o, m[1] ? -1e9 : V.siv - E_VR, m[1] ? V.siv + E_VR : 1e9)) rez++; } }
    else if (V.zadnja && m[1] && !R[name]) { const [a, b] = V.zadnja; x1 = b; src = 'quarter' + ch;
      const onSide = (o) => { for (let q = 0; q < 9; q += 3) if (p[o + q + 2] * s < B[4] - 0.08 || p[o + q + 1] < B[2] - 0.02 || p[o + q + 1] > B[3] + 0.03) return false; return true; };
      for (const n of ['body', 'quarter' + ch]) { const Q = R[n]; if (Q) for (const r of [Q.o, Q.i]) if (r && r[1] > r[0]) for (let t = r[0] / 3; t < r[1] / 3; t++) { const o = t * 9; if (!onSide(o)) continue;
        if (inX(p, o, a - E_VR, b + E_VR)) { T.push(t); if (n === 'body') src = 'body'; }
        else if (r === Q.o) { const cx = (p[o] + p[o + 3] + p[o + 6]) / 3; if (cx > a && cx < b) rez++; } } } }
    else return null;
    if (!T.length || rez) return { n: T.length, rez: rez || 1, ok: false };
    T.sort((u, w) => u - w); const runs = []; let zo = 0, y0 = 1e9, y1 = -1e9;
    for (const t of T) { const q = runs[runs.length - 1]; if (q && q[1] === t * 3) q[1] += 3; else runs.push([t * 3, t * 3 + 3]);
      for (let k = 0; k < 9; k += 3) { const x = p[t * 9 + k], y = p[t * 9 + k + 1], z = p[t * 9 + k + 2] * s; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x > x1 - 0.1 && z > zo) zo = z; } }
    runs.sort((u, w) => (w[1] - w[0]) - (u[1] - u[0]));
    const hinge = V.siv != null && !m[1] && D.hinge ? D.hinge : [[x1, y0, s * zo], [x1, y1, s * zo]];
    return { o: runs[0], x: runs.slice(1), hinge, src, keep, on: V.siv != null ? 'door' + ch : name, n: T.length, rez: 0, ok: true };
  }
  // (navidezna vrata vozila, enkrat na geometrijo (U: userData): { ime: razpon }; vi: oglišče -> ime vrat ali null)
  function virtAll(id, U, p) {
    if (U.__vd) return U.__vd; const o = U.__vd = {}, V = VOZ[id]; if (!V || !U.ranges) return o;
    for (const n of V.siv != null ? ['doorL', 'doorR', 'door2L', 'door2R'] : ['door2L', 'door2R']) { const r = virt(id, n, p, U.ranges); if (r && r.ok) o[n] = r; }
    return o;
  }
  function virtAt(id, U, p, vi) { const A = virtAll(id, U, p);
    for (const n in A) { const r = A[n]; if (vi >= r.o[0] && vi < r.o[1]) return n; for (const q of r.x) if (vi >= q[0] && vi < q[1]) return n; } return null; }
  // (šipe mreže brez garaže: kot garage3d.js winOf, za test in tabelo)
  function sipeOf(p, c, R, id) {
    const W = { tri: new Map(), s: {}, gl: [] }, L = rangeList(R); let xa = 1e9, xb = -1e9; for (let i = 0; i < p.length; i += 3) { if (p[i] < xa) xa = p[i]; if (p[i] > xb) xb = p[i]; }
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (!isGl(c, o) || !isGl(c, o + 3) || !isGl(c, o + 6)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const nz = ax * by - ay * bx, l = Math.hypot(ay * bz - az * by, az * bx - ax * bz, nz) || 1; if (Math.abs(nz / l) < 0.45) continue;
      let sd = null; if (R) { const n = rangeAt(L, t * 3); if (n && /^door/.test(n)) sd = n; }
      else { const fx = ((p[o] + p[o + 3] + p[o + 6]) / 3 - xa) / Math.max(0.5, xb - xa); if (fx > 0.25 && fx < 0.72) sd = (p[o + 2] + p[o + 5] + p[o + 8]) / 3 < 0 ? 'doorL' : 'doorR'; }
      if (!sd) continue; W.tri.set(t, sd);
      const S = W.s[sd] || (W.s[sd] = { v: [], y: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], a: 0 });
      for (let q = 0; q < 3; q++) { const i = t * 3 + q, B = S.box; S.v.push(i); S.y.push(p[i * 3 + 1]); for (let d = 0; d < 3; d++) { B[d * 2] = Math.min(B[d * 2], p[i * 3 + d]); B[d * 2 + 1] = Math.max(B[d * 2 + 1], p[i * 3 + d]); } } }
    return panes(W, p, c, R, id);
  }
  /* Popis vozila: { vrata: [{ ime, odpre, virt?, razlog? }], sipe: [{ id, kljuc?, nacin: 'spust' | 'odklop' | 'z vrati' | null, razlog?, n }] }.
     p, c, R kot zgoraj (p null: stara karoserija brez mreže v testu); M: model (id) */
  function popis(p, c, R, M) {
    const id = M && M.id, V = VOZ[id] || {}, out = { vrata: [], sipe: [] }, has = (n) => !!R && !!R[n] && R[n].o && R[n].o[1] > R[n].o[0];
    for (const n of ['doorL', 'doorR', 'door2L', 'door2R', 'trunk', 'tailgate']) {
      if (has(n)) out.vrata.push({ ime: n, odpre: true });
      else if (/^door2/.test(n) && R && p && (V.zadnja || V.siv != null)) { const r = V.drsna ? null : virt(id, n, p, R);
        out.vrata.push(r && r.ok ? { ime: n, odpre: true, virt: true } : { ime: n, odpre: false, razlog: V.drsna ? RAZLOG.drsna : V.siv != null ? RAZLOG.skupaj : RAZLOG.lupina, skupaj: V.siv != null && !V.drsna }); } }
    if (!R) out.vrata.push({ ime: 'vsa', odpre: false, razlog: RAZLOG.stara });
    for (const k in V.ne || {}) out.vrata.push({ ime: k, odpre: false, razlog: V.ne[k] });
    if (R && !out.vrata.some(q => /^door/.test(q.ime))) out.vrata.push({ ime: 'stranska', odpre: false, razlog: RAZLOG.odprt });
    if (p) { const W = sipeOf(p, c, R, id), F = W.fix;
      for (const k in W.s) out.sipe.push({ id: sipaId(k), kljuc: k, nacin: W.s[k].pop ? 'odklop' : 'spust', n: W.s[k].v.length / 3 });
      if (F.W) out.sipe.push({ id: 'W', nacin: null, razlog: RAZLOG.W, n: F.W });
      if (F.RV) out.sipe.push({ id: 'R', nacin: 'z vrati', razlog: RAZLOG.RV, n: F.RV });
      if (F.R) out.sipe.push({ id: F.RV ? 'R2' : 'R', nacin: null, razlog: RAZLOG.R, n: F.R });
      if (F.S) out.sipe.push({ id: 'streha', nacin: null, razlog: RAZLOG.S, n: F.S });
      if (F.T) out.sipe.push({ id: 'T', nacin: null, razlog: RAZLOG.T, n: F.T });
      if (F.D) out.sipe.push({ id: 'bok', nacin: null, razlog: RAZLOG.D, n: F.D });
      if (!Object.keys(W.s).length && !F.D) out.sipe.push({ id: 'bočne', nacin: null, razlog: RAZLOG.brezSip, n: 0 }); }
    return out;
  }
  const api = { VOZ, RAZLOG, POP, isGl, panes, pop, virt, virtAll, virtAt, sipeOf, popis, sideOf, glassIx, sipaId };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GarOdp = api;
})(typeof window !== 'undefined' ? window : globalThis);
