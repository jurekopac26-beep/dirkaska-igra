# Popravek kopije igre game_k33 (samo maketa, sporočilo 33 in naslednje):
#   ?zt=stopinje[,stopinje]  nagib vsake vrste zaprtih predalov nazaj okoli spodnjega sprednjega roba (0 ali brez = nič)
#   ?ztc=x,y,z               kamera v okvirju omare, po kateri se izračuna dolžina nagnjenega čela (privzeto PC.cam)
#   ?ra=stopinje[,stopinje]  zasuk krajnih regalov zadaj glede na soseda (0 = ravna vrsta; brez = lok kot prej)
# Brez teh parametrov je izris enak game_k28 do piksla.
import os
W = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
F = W + '/game_k33/js/garage3d.js'
s = open(F, encoding='utf-8').read()
assert 'ZT33' not in s, 'already patched'


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, old[:120])
    s = s.replace(old, new)


# --- regali zadaj: zasuk krajnih polj -------------------------------------------------------------------------------
A1 = "if (RGL.left === 'flat') { out[1] = off(out[2], -(L + 0.065) * s, -0.05 * s, 0); out[0] = off(out[1], -R * Math.sin(A), R * (1 - Math.cos(A)), A); }"
rep(A1, A1 + r"""
    { const QA = (() => { try { const q = new URLSearchParams(location.search); if (!q.has('ra')) return null; const a = q.get('ra').split(',').map((v) => +v * Math.PI / 180); return [a[0], a.length > 1 ? a[1] : a[0]]; } catch (e) { return null; } })();      // (ZT33 MOCKUP: ?ra= the turn of each end bay from its neighbour, degrees; 0 = one straight row)
      if (QA) { const c = 2 * R * Math.sin(A / 2), nx = (b, sg, a) => off(b, sg * c * Math.cos(a / 2), c * Math.sin(a / 2), -sg * a); out[0] = nx(out[1], -1, QA[0]); out[3] = nx(out[2], 1, QA[0]); out[4] = nx(out[3], 1, QA[1]); } }""")

# --- zaprti predali: nagib vrste ------------------------------------------------------------------------------------
A2 = "const zpBuild = () => {"
rep(A2, A2 + r"""
      const ZT = (() => { const v = ZQ.get('zt'); if (!v) return null; const a = v.split(',').map((d) => +d * Math.PI / 180); return [a[0], a.length > 1 ? a[1] : a[0]]; })();      // (ZT33 MOCKUP: ?zt= each row's fronts tilted back, degrees)
      const ZC = ZQ.get('ztc') ? ZQ.get('ztc').split(',').map(Number) : PC.cam;""")

A3 = "idQuad(ID, DNM(el), n0, n0 + wN, ym - V.hN / 2, ym + V.hN / 2, zf, 8, 0.0012, null, null, fix);"
rep(A3, "const zn0 = ID.P.length / 3; idQuad(ID, DNM(el), n0, n0 + wN, ym - V.hN / 2, ym + V.hN / 2, zf, 8, 0.0012, null, null, ZT && ZT[j] ? null : fix); const zn1 = ID.P.length / 3;")

A4 = "glD(SATIN); gAdd(gD, new THREE.TubeGeometry(path, 72, V.rt, 12, false), M, HA);"
rep(A4, "const zt0 = gD.P.length / 3; " + A4)

A5 = "M.clone().multiply(M4(0, 0, S)), HY);"
rep(A5, A5 + " const zt1 = gD.P.length / 3;")

A6 = "D.ranges[el] = [[r0[0], gD.P.length / 3]"
rep(A6, r"""if (ZT && ZT[j]) {      // (ZT33 MOCKUP: the front tilted back about its bottom front edge; its top stays on the sightline of the untilted top edge, flat content scaled along the face, the top band and the pull rigid)
          const t = ZT[j], ct = Math.cos(t), st = Math.sin(t), tt = st / ct, hf = tF - PC.pullH - bF;
          const Lx = (x) => { let a = 1, b = 2; for (let q = 0; q < 50; q++) { const v = (a + b) / 2, xe = ZC[0] + (x - ZC[0]) / v; if (ZC[2] + v * (zf(xe) - ZC[2]) - zf(x) + (ZC[1] + v * (tF - ZC[1]) - bF) * tt > 0) a = v; else b = v; } return (ZC[1] + a * (tF - ZC[1]) - bF) / ct; };
          const tp = (x, y, z) => { const L = Lx(x), zb = zf(x), sv = y - bF, rho = z - zb, s2 = sv > hf + 1e-7 ? L - PC.pullH + (sv - hf) : (L - PC.pullH) / hf * sv; return [bF + s2 * ct + rho * st, zb - s2 * st + rho * ct]; };
          const DP = (y, z) => (y - ZC[1]) * PC.fw[0] + (z - ZC[2]) * PC.fw[1], kH = (Lx(xH) - PC.pullH) / hf, zH = zf(xH), sH = yh - bF;
          [gD, LD, TD, ID].forEach((B, k) => { const P = B.P, N = B.N;
            for (let v = r0[k] * 3; v < P.length; v += 3) { const i = v / 3; let x = P[v], y, z;
              if (k === 0 && i >= zt0 && i < zt1) { const s2 = kH * sH + (P[v + 1] - bF - sH), rho = P[v + 2] - zH; y = bF + s2 * ct + rho * st; z = zH - s2 * st + rho * ct; }
              else if (k === 3 && i >= zn0 && i < zn1) { const dz = P[v + 2] - zf(x), m = tp(x, ym, zf(x) + dz), sm = (x - ZC[0]) / DP(m[0], m[1]); let xn = x, q = null; for (let it = 0; it < 5; it++) { q = tp(xn, P[v + 1], zf(xn) + dz); xn = ZC[0] + sm * DP(q[0], q[1]); } q = tp(xn, P[v + 1], zf(xn) + dz); x = xn; y = q[0]; z = q[1]; }
              else { const q = tp(x, P[v + 1], P[v + 2]); y = q[0]; z = q[1]; }
              P[v] = x; P[v + 1] = y; P[v + 2] = z;
              const ny = N[v + 1], nz = N[v + 2]; N[v + 1] = ny * ct + nz * st; N[v + 2] = -ny * st + nz * ct; } });
          G.zt = { t, ct, st, L: Lx, dir: null };
          dbg.rows[dbg.rows.length - 1].zt = { t, L0: Lx(x0), L1: Lx(x1), kH };
        }
        """ + A6)

A7 = "D.dir = new V3(Math.sin(F.ry), 0, Math.cos(F.ry));"
rep(A7, A7 + " for (const Gz of Object.values(D.geo)) if (Gz && Gz.zt) Gz.zt.dir = new V3(Math.sin(F.ry) * Gz.zt.ct, Gz.zt.st, Math.cos(F.ry) * Gz.zt.ct);      // (ZT33 MOCKUP: a tilted front opens along its own normal)")

A8 = "if (G.xF) { it.pts = []; for (let i = 0; i < 8; i++) { const x = i & 1 ? G.xF[1] : G.xF[0], y = i & 2 ? G.tF : G.bF,"
rep(A8, r"""if (G.zt) { const Z = G.zt; it.pts = []; for (let i = 0; i < 8; i++) { const x = i & 1 ? G.xF[1] : G.xF[0], L = i & 2 ? Z.L(x) : 0, o = i & 4 ? s + PC.pullD : 0; it.pts.push(new V3(x, G.bF + L * Z.ct + o * Z.st, G.zf(x) - L * Z.st + o * Z.ct).applyMatrix4(MFC)); } it.box.setFromPoints(it.pts); return; }   // (ZT33 MOCKUP)
    """ + A8)

rep("function drwPlace(i, s) { const D = DRW, dx = D.dir.x * s, dz = D.dir.z * s;",
    "function drwPlace(i, s) { const D = DRW, dv = (D.geo[i] && D.geo[i].zt && D.geo[i].zt.dir) || D.dir, dx = dv.x * s, dy = dv.y * s, dz = dv.z * s;      // (ZT33 MOCKUP: dy)")
rep("P[v] = B[v] + dx; P[v + 1] = B[v + 1]; P[v + 2] = B[v + 2] + dz; } sendRange(a, v0, v1); });",
    "P[v] = B[v] + dx; P[v + 1] = B[v + 1] + dy; P[v + 2] = B[v + 2] + dz; } sendRange(a, v0, v1); });")
rep("for (const o of TAPM.list) if (o.userData.drw === i) o.position.set(dx, 0, dz);",
    "for (const o of TAPM.list) if (o.userData.drw === i) o.position.set(dx, dy, dz);")
rep("o.position.set(DRW.dir.x * s, 0, DRW.dir.z * s); }",
    "const dv = (DRW.geo[i] && DRW.geo[i].zt && DRW.geo[i].zt.dir) || DRW.dir; o.position.set(dv.x * s, dv.y * s, dv.z * s); }      // (ZT33 MOCKUP)")

open(F, 'w', encoding='utf-8').write(s)
print('ok', len(s))
