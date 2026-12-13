# message 25: patch game_k25/js/garage3d.js (a mockup copy of game_kn; never game_k / game_kd / game_km / game_kn).
#  (a) window.__PIN pins fitShift's SHIFT (the photo's camera, whatever the chest and the regal do)
#  (b) the chest frame's camera follows ?pcm (PC.cam[2] += PCMd); ?c4=1: the chest four columns wide (?bm= the inner stiles' angle,
#      ?be= the ends' angle), two open rows (0 and 3); ?dm=a: 2 | 4 | 2 (each element its own drawer), ?dm=b: the middle two columns
#      only, two elements a drawer (8 narrower cells), the outer columns shut
#  (c) ?rr= the regal's radius, ?rs= its scale (the bays' chord scaled with them; the normals renormalised)
#  (d) buildChest: the columns from a list, the elements from ELA, the foot left out with c4
# With none of the new queries it draws as game_kn, except PC.cam (the chest's own camera now moves with ?pcm). Idempotent.
import subprocess
import sys

p = sys.argv[1]
assert '/game_k25/' in p, p
s = open(p, encoding='utf-8').read()
if '(M25 MOCKUP)' in s:
    print('already')
    sys.exit(0)

E = []
# (a) the pin
E.append((r"SHIFT.short = Math.max(0, Math.round(Y(lo) - SHIFT.y - bottom)); fxScale();",
          r"SHIFT.short = Math.max(0, Math.round(Y(lo) - SHIFT.y - bottom)); if (window.__PIN) Object.assign(SHIFT, window.__PIN); fxScale();   /* (M25 MOCKUP) */"))
# (b) the chest frame's camera; the four columns' queries
E.append((r"MFC = M4(-Math.sin(0.3) * PCMd, 0, 0.2 - Math.cos(0.3) * PCMd, 0, 0.3, 0);   // (MOCKUP ONLY)",
          r"MFC = M4(-Math.sin(0.3) * PCMd, 0, 0.2 - Math.cos(0.3) * PCMd, 0, 0.3, 0);   // (MOCKUP ONLY)" "\n"
          r"  PC.cam[2] += PCMd; const PC4 = (() => { try { const q = new URLSearchParams(location.search); return { n: q.get('c4') ? 4 : 2, dm: q.get('dm') || 'a', bm: +(q.get('bm') || 0.115), be: +(q.get('be') || 0.23) }; } catch (e) { return { n: 2, dm: 'a', bm: 0.115, be: 0.23 }; } })(); if (PC4.n === 4) { PC.open = [0, 3]; PC.bE = PC4.be; }   // (M25 MOCKUP)"))
# (c) the regal: radius and scale
E.append((r"const { R, A, L } = RGL, out = [], arc = (a) => {",
          r"const { R: R0, A: A0, L } = RGL, out = [], Q = (() => { try { const q = new URLSearchParams(location.search); return [+(q.get('rr') || 0), +(q.get('rs') || 0)]; } catch (e) { return [0, 0]; } })(), "
          r"s = RGL.s = Q[1] || 1, R = Q[0] || R0, A = 2 * Math.asin(Math.min(1, s * R0 * Math.sin(A0 / 2) / R)), arc = (a) => {"))
E.append((r"out[1] = off(out[2], -(L + 0.065), -0.05, 0);",
          r"out[1] = off(out[2], -(L + 0.065) * s, -0.05 * s, 0);"))
E.append((r"return out.map((b, k) => Object.assign(b, { k, M: M4(b.x, 0, b.z, 0, b.ry, 0) }));",
          r"return out.map((b, k) => Object.assign(b, { k, M: M4(b.x, 0, b.z, 0, b.ry, 0, s) }));   // (M25 MOCKUP: ?rr= ?rs=)"))
E.append((r"placeGB(g, v0, b.M); placeGB(A, a0, b.M); placeGB(SH, s0, b.M);",
          r"placeGBR(g, v0, null, b.M); placeGBR(A, a0, null, b.M); placeGBR(SH, s0, null, b.M);"))
E.append((r"for (const b of RGL.bays) BLOBS.push([b.x, b.z, L + 0.3, D + 0.35, 0.7, b.ry, P]);",
          r"for (const b of RGL.bays) BLOBS.push([b.x, b.z, (L + 0.3) * (RGL.s || 1), (D + 0.35) * (RGL.s || 1), 0.7, b.ry, P]);"))
# (d) the chest, four columns
E.append((r"const D = DRW, R = PC.R, rB = PC.rB, H = PC.H, bE = PC.bE, et = 0.02 / R, sb = PC.st / R;",
          r"const D = DRW, R = PC.R, rB = PC.rB, H = PC.H, bE = PC.bE, et = 0.02 / R, sb = PC.st / R, bM = PC4.bm, n4 = PC4.n === 4;"))
E.append((r"    gl(SATIN); pcSlab(g, rB + 0.012, R, -sb, sb, PC.plinth, PC.y0, NV, 'olr');",
          r"    gl(SATIN); pcSlab(g, rB + 0.012, R, -sb, sb, PC.plinth, PC.y0, NV, 'olr');" "\n"
          r"    if (n4) { pcSlab(g, rB + 0.012, R, -bM - sb, -bM + sb, PC.plinth, PC.y0, NV, 'olr'); pcSlab(g, rB + 0.012, R, bM - sb, bM + sb, PC.plinth, PC.y0, NV, 'olr'); }   // (M25 MOCKUP: the two more stiles)"))
E.append((r"C2 = [0, 1].map(s => { const b0 = s ? sb : -bE + et, b1 = s ? bE - et : -sb, rb = rB + 0.02;",
          r"CL = n4 ? [[0, -bE + et, -bM - sb, 1], [0, -bM + sb, -sb, 0], [1, sb, bM - sb, 0], [1, bM + sb, bE - et, 1]] : [[0, -bE + et, -sb, 0], [1, sb, bE - et, 0]]," "\n"
          r"      ELA = PC4.dm === 'b' ? [null, [[0, 1], [4, 5]], [[2, 3], [6, 7]], null] : [[4, 5], [0, 1], [2, 3], [6, 7]]," "\n"
          r"      C2 = CL.map(([s, b0, b1, out], c) => { const rb = rB + 0.02;"))
E.append((r"return { s, xo0: R * Math.sin(b0),",
          r"return { s, c, out, bo: s ? b1 : b0, els: n4 ? ELA[c] : null, shut: n4 && !ELA[c], xo0: R * Math.sin(b0),"))
E.append((r"hold: s ? 0.8 : -0.8,",
          r"hold: n4 ? R * Math.sin((b0 + b1) / 2) : (s ? 0.8 : -0.8),"))
E.append((r"row = PC.open.indexOf(i),",
          r"row = C.shut ? -1 : PC.open.indexOf(i),"))
E.append((r"const zq = i === PC.N - 1 ? (x) =>",
          r"const zq = i === PC.N - 1 && !n4 ? (x) =>"))
E.append((r"const el = 2 * C.s + (row & 1) + (row >> 1) * 4, p = PCK ? (PCK.open[el] != null ? PCK.open[el] : 0) : PC.pulls[row],",
          r"const el = C.els ? C.els[row] : 2 * C.s + (row & 1) + (row >> 1) * 4, ELS = Array.isArray(el) ? el : [el], nC = 4 * ELS.length, p = PCK ? (PCK.open[ELS[0]] != null ? PCK.open[ELS[0]] : 0) : PC.pulls[row],"))
E.append((r"Math.tan(C.s ? bE - et : -bE + et)",
          r"Math.tan(C.bo)"))
E.append((r"sxa = C.s ? pcSx(uli, ytop, zm0) : -1 + 3 / 412, sxb = C.s ? 1 - 3 / 412 : pcSx(uri, ytop, zm0);",
          r"sxa = (C.s || C.out) ? pcSx(uli, ytop, zm0) : Math.max(-1 + 3 / 412, pcSx(uli, ytop, zm0)), sxb = (C.s && !C.out) ? Math.min(1 - 3 / 412, pcSx(uri, ytop, zm0)) : pcSx(uri, ytop, zm0);"))
E.append((r"cx = (j) => sxa + (sxb - sxa) * j / 4;",
          r"cx = (j) => sxa + (sxb - sxa) * j / nC;"))
E.append((r"glD(MATTE); for (let j = 1; j < 4; j++) {",
          r"glD(MATTE); for (let j = 1; j < nC; j++) {"))
E.append((r"y = ytop + 0.0006; gD.quadO([xa - 0.0025, y, zs[q]], [xa + 0.0025, y, zs[q]], [xb + 0.0025, y, zs[q + 1]], [xb - 0.0025, y, zs[q + 1]],",
          r"y = ytop + 0.0006, hw = (nC === 8 && j === 4) ? 0.006 : 0.0025; gD.quadO([xa - hw, y, zs[q]], [xa + hw, y, zs[q]], [xb + hw, y, zs[q + 1]], [xb - hw, y, zs[q + 1]],"))
E.append((r"const G = D.geo[el] = { col: C.s, row, t, b, p, ytop, sx: [sxa, sxb], parts: [], zf, zLo: (x) => zLo(x, t) };",
          r"const geos = ELS.map((e, h) => (D.geo[e] = { col: C.s, row, t, b, p, ytop, sx: [cx(4 * h), cx(4 * h + 4)], parts: [], zf, zLo: (x) => zLo(x, t) }));"))
E.append((r"const lay = D.els[el] === 'luc_pod_avtom' ? new THREE.Matrix4() : new THREE.Matrix4().makeRotationX(-Math.PI / 2), yT = ytop + 0.02, P4 = [];",
          r"const layOf = (e) => D.els[e] === 'luc_pod_avtom' ? new THREE.Matrix4() : new THREE.Matrix4().makeRotationX(-Math.PI / 2), yT = ytop + 0.02, P4 = [];"))
E.append((r"for (let k = 0; k < 4; k++) { const a = gD.P.length / 3, la = LD.P.length / 3; drwPart(gD, LD, glD, D.els[el], k);",
          r"for (let k = 0; k < nC; k++) { const lay = layOf(ELS[k >> 2]), a = gD.P.length / 3, la = LD.P.length / 3; drwPart(gD, LD, glD, D.els[ELS[k >> 2]], k & 3);"))
E.append((r"P4.push({ k, a, ae, la, le, bb, zh, zt0, zb0, zf0, cw, s }); }",
          r"P4.push({ k, a, ae, la, le, bb, zh, zt0, zb0, zf0, cw, s, lay }); }"))
E.append((r"const s = G.s = Math.max(0.3, Math.min(...P4.map(q => q.s)));",
          r"const s = Math.max(0.3, Math.min(...P4.map(q => q.s))); for (const G2 of geos) G2.s = s;"))
E.append((r"-(bb.min.z + bb.max.z) / 2)).multiply(lay);",
          r"-(bb.min.z + bb.max.z) / 2)).multiply(q.lay);"))
E.append((r"G.parts.push([x, ytop - 0.002 + fh * sy, zc]);",
          r"geos[q.k >> 2].parts.push([x, ytop - 0.002 + fh * sy, zc]);"))
E.append((r"FRA['G' + (el * 4 + q.k)]",
          r"FRA['G' + (ELS[q.k >> 2] * 4 + (q.k & 3))]"))
E.append((r"{ const xl = fix((sxa + sxb) / 2, (b + t) / 2, zf), lw = 0.6, lh = lw * 20 / 256, yl = (b + t - PC.pullH) / 2; bowQuad(TD, FRA['D' + el], xl - lw / 2, xl + lw / 2, yl - lh / 2, yl + lh / 2, zf, 6); G.lab = [xl, yl, zf(xl)]; }",
          r"geos.forEach((G2, h) => { const xl = fix((cx(4 * h) + cx(4 * h + 4)) / 2, (b + t) / 2, zf), lw = ELS.length > 1 ? 0.45 : 0.6, lh = lw * 20 / 256, yl = (b + t - PC.pullH) / 2; bowQuad(TD, FRA['D' + ELS[h]], xl - lw / 2, xl + lw / 2, yl - lh / 2, yl + lh / 2, zf, 6); G2.lab = [xl, yl, zf(xl)]; });"))
E.append((r"D.ranges[el] = [[r0[0], gD.P.length / 3], [r0[1], LD.P.length / 3], [r0[2], TD.P.length / 3]]; its.push([el, r0[0], gD.P.length / 3]);",
          r"for (const e of ELS) { D.ranges[e] = [[r0[0], gD.P.length / 3], [r0[1], LD.P.length / 3], [r0[2], TD.P.length / 3]]; its.push([e, r0[0], gD.P.length / 3]); }"))
E.append((r"    { const zq = (x) => zr(x) + (PCK ? PCK.foot : PC.pulls[3]), xo = R * Math.sin(bE)",
          r"    if (!n4) { const zq = (x) => zr(x) + (PCK ? PCK.foot : PC.pulls[3]), xo = R * Math.sin(bE)"))

for k, (old, new) in enumerate(E):
    n = s.count(old)
    assert n == 1, (k, n, old[:90])
    s = s.replace(old, new)
# no stray uses of the old names inside buildChest
b0 = s.index('  function buildChest(g, gl) {')
b1 = s.index('\n  }\n', b0)
body = s[b0:b1]
for bad in ('G.s', 'G.lab', 'G.parts', 'D.els[el]', "FRA['D' + el]", '.multiply(lay)'):
    assert bad not in body, bad
open(p, 'w', encoding='utf-8').write(s)
r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
print('edits', len(E), 'node --check', r.returncode, r.stderr[-400:])
