# ph/m28/patch28.py: message 28 (»2 vrsti zaprtih predalov«), on game_k28 (a copy of game_k25, the m25 layout A: the long shelf 2 | 4 | 2).
#   ?zp=1 (with ?c4=1): the eight drawers shut, two rows a column, each its element's front in the m24 »2 Ikone« style (game_kd3_v2):
#   the pictogram behind glass in an aluminium bezel at the column's outer end, the name, the D pull with its yellow grip near its inner end.
#   ?zh= a row's height in pitches PC.P (2.5), ?zk= the bezel's and the pull's scale (1), ?zn= the name's height (m, 0.13 * zk),
#   ?zm= the bezel's distance from the column's outer end (m, 0.035), ?zi= the pull's centre from the column's inner end (m, 0.19 * zk).
# Image mock-up only (scratchpad copy; the repository is not touched).
import sys

W = '/tmp/claude-0/s/637089665412/scratchpad/garaza-slika'
F = W + '/game_k28/js/garage3d.js'
V2 = W + '/game_kd3_v2/js/garage3d.js'
s = open(F, encoding='utf-8').read()
v2 = open(V2, encoding='utf-8').read().split('\n')
assert 'ZP28' not in s, 'already patched'

def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, old[:120])
    s = s.replace(old, new)

# 1. the V2 drawers' atlas (drwTex: pictograms, names, the pull's shadow) and idQuad, verbatim from game_kd3_v2 (its lines 3991 .. 4075)
blk = v2[3990:4075]
assert blk[0].lstrip().startswith('// V2 »Ikone«: the drawers\' own atlas'), blk[0][:80]
assert blk[-1].rstrip().endswith('[[pa, v0], [pc, v0], [pc, v1], [pa, v1]]); } }'), blk[-1][-80:]
anchor = "  /* ---------------- the chest's drawers (sklop 6d;"
rep(anchor, '\n'.join(blk) + '\n' + anchor)

# 2. the builder: the ID geometry (the atlas' quads) and, with ?zp=1, the two rows of shut drawers instead of the twelve slots
old_gd = "    const gD = new World.GB(), LD = new World.GB(), TD = new World.GB(true), glsD = [], glD = (k) => glsD.push([gD.P.length / 3, k]), its = [];\n"
zp = r"""    // (ZP28 MOCKUP, ?zp=1: message 28: the eight drawers shut, two rows a column (row j of a column: its element C.els[j]), each its front
    // in the m24 »2 Ikone« style: its bezel and glass with the pictogram at the column's outer end, its name, its D pull near its inner end;
    // the face under the two rows navy, flush with the fronts)
    const ID = new World.GB(true), ZQ = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })(), ZP = n4 && ZQ.get('zp') === '1';
    const zpBuild = () => {
      const num = (k, d) => (ZQ.has(k) ? +ZQ.get(k) : d), K = num('zk', 1), KG = num('zg', K), RH = num('zh', 2.5) * PC.P, NR = 2, VY = num('zv', 0) * PC.P;   // (zg: the bezel's and glass's scale; zv: the band up from the row's middle, in rows)
      const HA = [0.55, 0.58, 0.625], HY = [0.57, 0.414, 0.055], HUE = [0x6fb8ff, 0x4f8fe8, 0xff2a1c, 0xff8a00, 0x9fb6d2, 0xff3a2a, 0xff7a10, 0xff7a1a];
      const V = { hg: 0.066 * KG, st: 0.007 * KG, bz: 0.004 * KG, hN: num('zn', 0.13 * K), dyH: 0.016 * K, leg: 0.098 * K, S: 0.028 * K, rb: 0.012 * K, rt: 0.0072 * K, rr: 0.0115 * K, mg: num('zm', 0.035), hi: num('zi', 0.19 * K) };
      const front = (G, x0, x1, zfn, b, t, col) => { const pr = [[b, -PC.fT], [b, -0.002], [b + 0.002, 0], [t, 0], [t, -PC.fT]], n = Math.ceil((x1 - x0) / 0.15), ym = (b + t) / 2;
        for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xc = x0 + (x1 - x0) * (i + 1) / n, xm = (xa + xc) / 2, za = zfn(xa), zc = zfn(xc), ins = [xm, ym, zfn(xm) - PC.fT / 2];
          for (let k = 0; k < pr.length - 1; k++) { const [y0, d0] = pr[k], [y1, d1] = pr[k + 1]; G.quadO([xa, y0, za + d0], [xc, y0, zc + d0], [xc, y1, zc + d1], [xa, y1, za + d1], col, ins); } }
        for (const [x, s] of [[x0, 1], [x1, -1]]) { const z = zfn(x), c = [x, ym, z - PC.fT / 2];
          for (let k = 0; k < pr.length; k++) { const [y0, d0] = pr[k], [y1, d1] = pr[(k + 1) % pr.length]; G.triO(c, [x, y0, z + d0], [x, y1, z + d1], col, [x + s, ym, z - PC.fT / 2]); } } };
      const vf = (y, z) => { const dy = y - PC.cam[1], dz = z - PC.cam[2], d = dy * PC.fw[0] + dz * PC.fw[1], u = -dy * PC.fw[1] + dz * PC.fw[0]; return (-PC.fw[1] * d - PC.fw[0] * u) / d; };
      const fix = (sx, y, zfn) => { let x = pcX(sx, y, zfn(0)); for (let q = 0; q < 4; q++) x = pcX(sx, y, zfn(x)); return x; };
      const dbg = window.__zp = { RH, K, V, NR, PC, MFC, pcZ, R, zr, rows: [],      // (proj: a point of the chest's frame on the screen, NDC)
        proj: (x, y, z) => { camera.updateMatrixWorld(); const v = new V3(x, y, z).applyMatrix4(MFC).project(camera); return [v.x, v.y]; } };   // (normalised device coordinates: in buildChest H is the chest's height)
      for (let j = 0; j < NR; j++) for (const C of C2) {
        if (!C.els) continue;
        const tF = PC.y0 - j * RH - 0.002, bF = PC.y0 - (j + 1) * RH + 0.002, x0 = C.xo0 + 0.003, x1 = C.xo1 - 0.003, el = C.els[j];
        const p = PCK && PCK.open[el] != null ? PCK.open[el] : 0, zf = (x) => zr(x) + p, zfi = (x) => zf(x) - PC.fT, ym = (bF + tF - PC.pullH) / 2 + VY;
        const r0 = [gD.P.length / 3, LD.P.length / 3, TD.P.length / 3, ID.P.length / 3];
        glD(SATIN); front(gD, x0, x1, zf, bF, tF - PC.pullH, NV); glD(METAL); pcBand(gD, x0, x1, zfi, (x) => zf(x) + PC.pullD, tF - PC.pullH, tF, AL, 'tbfle');
        const G = D.geo[el] = { col: C.s, row: j, t: tF, b: bF, p, ytop: tF - PC.under, sx: [pcSx(x0, ym, zf(x0)), pcSx(x1, ym, zf(x1))], parts: [], zf, zLo: (x) => zf(x) - PC.fT };
        const sg = C.s ? -1 : 1, xO = C.s ? x1 : x0, xI = C.s ? x0 : x1, xo = xO + sg * V.mg, wG = 4 * V.hg * vf(ym, zf(xo)), xi = xo + sg * (2 * V.st + wG);
        const xa = Math.min(xo, xi), xb = Math.max(xo, xi), g0 = ym - V.hg, g1 = ym + V.hg, zi = (x) => zf(x) - 0.001, zo = (x) => zf(x) + V.bz;
        glD(METAL); pcBand(gD, xa, xb, zi, zo, g1, g1 + V.st, AL, 'tbfle'); pcBand(gD, xa, xb, zi, zo, g0 - V.st, g0, AL, 'tbfle');
        pcBand(gD, xa, xa + V.st, zi, zo, g0, g1, AL, 'fle'); pcBand(gD, xb - V.st, xb, zi, zo, g0, g1, AL, 'fle');
        glD(MATTE); pcBand(gD, xa + V.st, xb - V.st, zi, (x) => zf(x) + 0.0008, g0, g1, CAV.map((v, k) => v * 0.72 + hexRgb(HUE[el])[k] * 0.28), 'f');
        idQuad(ID, DIC(el), xa + V.st, xb - V.st, g0, g1, zf, 3, 0.0015);
        const xH = xI - sg * V.hi, xq = xH - sg * (V.leg + V.rr), sc = (pcSx(xi, ym, zf(xi)) + pcSx(xq, ym, zf(xq))) / 2, xc = fix(sc, ym, zf), wN = 8 * V.hN * vf(ym, zf(xc)), n0 = xc - wN / 2;
        idQuad(ID, DNM(el), n0, n0 + wN, ym - V.hN / 2, ym + V.hN / 2, zf, 8, 0.0012, null, null, fix);
        const yh = ym + V.dyH, M = M4(xH, yh, zf(xH) - 0.0005, 0, Math.asin(xH / R), 0), L = V.leg, S = V.S, rb = V.rb, v3 = (x, z) => new V3(x, 0, z);
        idQuad(ID, DSH, xH - 0.15 * K, xH + 0.15 * K, yh + (0.016 - 0.11275) * K, yh + 0.016 * K, zf, 3, 0.0006);
        const path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(v3(-L, -0.002 * K), v3(-L, S - rb))); path.add(new THREE.QuadraticBezierCurve3(v3(-L, S - rb), v3(-L, S), v3(-L + rb, S)));
        path.add(new THREE.LineCurve3(v3(-L + rb, S), v3(L - rb, S))); path.add(new THREE.QuadraticBezierCurve3(v3(L - rb, S), v3(L, S), v3(L, S - rb))); path.add(new THREE.LineCurve3(v3(L, S - rb), v3(L, -0.002 * K)));
        glD(SATIN); gAdd(gD, new THREE.TubeGeometry(path, 72, V.rt, 12, false), M, HA);
        glD(SATIN); for (const e of [-1, 1]) gAdd(gD, new THREE.CylinderGeometry(V.rr, V.rr, 0.003 * K, 20).rotateX(Math.PI / 2), M.clone().multiply(M4(e * L, 0, 0.0015 * K)), ALD);
        const gp = [[0.0001, -0.056], [0.005, -0.0555], [0.0085, -0.0535], [0.0108, -0.05], [0.0118, -0.045], [0.012, -0.04], [0.012, 0.04], [0.0118, 0.045], [0.0108, 0.05], [0.0085, 0.0535], [0.005, 0.0555], [0.0001, 0.056]];
        glD(SATIN); gAdd(gD, new THREE.LatheGeometry(gp.map(([r, y]) => new THREE.Vector2(r * K, y * K)), 16).rotateZ(-Math.PI / 2), M.clone().multiply(M4(0, 0, S)), HY);
        const xl = (x0 + x1) / 2; G.lab = [xl, ym, zf(xl)]; G.tF = tF; G.bF = bF; G.xF = [x0, x1];
        dbg.rows.push({ el, col: C.c, j, x: [x0, x1], tF, bF, glass: [xa, xb, g0, g1], name: [n0, n0 + wN, ym - V.hN / 2, ym + V.hN / 2], gap: [Math.min(xi, xq), Math.max(xi, xq)], pull: [xH - L - V.rr, xH + L + V.rr] });
        D.ranges[el] = [[r0[0], gD.P.length / 3], [r0[1], LD.P.length / 3], [r0[2], TD.P.length / 3], [r0[3], ID.P.length / 3]]; its.push([el, r0[0], gD.P.length / 3]);
        C.occ.push({ z: zf, h: bF }, { z: (x) => zf(x) + PC.pullD, h: tF - PC.pullH });
      }
      if (PC.y0 - NR * RH - 0.002 > PC.yBot + 0.006) { gl(SATIN); for (const C of C2) front(g, C.xo0 + 0.003, C.xo1 - 0.003, (x) => zr(x) + (PCK ? PCK.foot : 0) + 0.002, PC.yBot + 0.002, PC.y0 - NR * RH - 0.002, NV); }   // (only if the rows leave any face)
    };
"""
rep(old_gd, old_gd + zp)
rep("    for (let i = 0; i < PC.N; i++) for (const C of C2) {\n      const t = PC.y0 - i * PC.P - 0.002,",
    "    if (ZP) zpBuild(); else for (let i = 0; i < PC.N; i++) for (const C of C2) {\n      const t = PC.y0 - i * PC.P - 0.002,")
rep("    return { gD, LD, TD, glsD, its };\n  }", "    return { gD, LD, TD, ID, glsD, its, ZP };\n  }")

# 3. buildDrawers: the ID geometry placed as the others, its mesh (the atlas FRONT.dcv) when ?zp=1
rep("    const D = DRW, F = FRONT, { gD, LD, TD, glsD, its } = parts;\n    for (const G of [gD, LD, TD]) placeGB(G, 0, MFC);",
    "    const D = DRW, F = FRONT, { gD, LD, TD, ID, glsD, its, ZP } = parts;\n    for (const G of [gD, LD, TD, ID]) placeGB(G, 0, MFC);")
tm = "const tm = mk(TD.geometry(), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), true); tm.renderOrder = 2;\n"
rep(tm, tm + """    if (ZP) { drwTex(); F.dtex = new THREE.CanvasTexture(F.dcv); F.dtex.anisotropy = 8;      // (ZP28 MOCKUP: the shut fronts' atlas)
      if (document.fonts && !F.dfo) { F.dfo = 1; document.fonts.addEventListener('loadingdone', () => drwTex()); }
      const im = mk(ID.geometry(), new THREE.MeshBasicMaterial({ map: F.dtex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), true); im.renderOrder = 2; }
""")

# 4. drwBox: a shut front's box (ZP28): its front from its bottom to its top, its ends x0 .. x1 (no clamp to the plan's screen: the outer
#    columns lie beyond it), from the front to s metres out
rep("  function drwBox(it, s) { const G = DRW.geo[it.drw], xm = G.lab[0],",
    "  function drwBox(it, s) { const G = DRW.geo[it.drw];\n"
    "    if (G.xF) { it.pts = []; for (let i = 0; i < 8; i++) { const x = i & 1 ? G.xF[1] : G.xF[0], y = i & 2 ? G.tF : G.bF, z = G.zf(x) + (i & 4 ? s + PC.pullD : 0); it.pts.push(new V3(x, y, z).applyMatrix4(MFC)); } it.box.setFromPoints(it.pts); return; }   // (ZP28)\n"
    "    const xm = G.lab[0],")

open(F, 'w', encoding='utf-8').write(s)
print('patched', F, len(s))
