# ph/m31/mk_wash31.py: ph/m31/wash31.js = ph/m30/wash30.js + the vacuum's exterior tools (message 31)
src = open('ph/m30/wash30.js').read()
def rep(old, new, cnt=1):
    global src
    assert src.count(old) == cnt, (src.count(old), old[:80])
    src = src.replace(old, new)

rep('// ph/m30/wash30.js: message 30 ("all devices directly on the floor, no plinth"), from ph/m29/wash29.js.',
    '// ph/m31/wash31.js: message 31 (three versions of the vacuum, each with a tool for cleaning the car from the outside beside the vacuuming),\n'
    '// from ph/m30/wash30.js, which is unchanged but for vacuum(G, M, o) taking opt.ext:\n'
    "//   ext 'a': a window squeegee (streak-free glass) in a cup holster; 'b': a spray gun with its lance in a holder, its hose into the drum;\n"
    "//   'c': a polisher with a foam pad (scratches) in a collar holder, its cable into the drum's socket. hA (degrees from the front toward the\n"
    '//   right) and hR (from the drum\'s axis, the plan\'s metres) move the holder; bladeL: the squeegee\'s blade. info() adds ext, extBbox, extTris.\n'
    '// m30\'s own words:\n'
    '// ph/m30/wash30.js: message 30 ("all devices directly on the floor, no plinth"), from ph/m29/wash29.js.')
rep("const st = { root: null, body: [], devMeshes: [], dev: null,", "const st = { root: null, body: [], devMeshes: [], extMeshes: [], dev: null,")
rep("Object.assign(st, { root: null, body: [], devMeshes: [], dev: null,", "Object.assign(st, { root: null, body: [], devMeshes: [], extMeshes: [], dev: null,")
rep("  function vacuum(G, M) {\n", "  function vacuum(G, M, o) {\n")
HOSE_END = "[-0.025, 0.2, 0.19], [0, 0.19, 0.172]]), 140, 0.0205, 16, { pitch: 0.011, amp: 0.1 }), RUB);\n  }\n"
rep(HOSE_END, HOSE_END[:-4] + "\n    if (o && o.ext && EXT[o.ext]) { const n0 = G.children.length; EXT[o.ext](G, M, o); st.extMeshes = []; G.children.slice(n0).forEach(c => c.traverse(m => { if (m.isMesh) st.extMeshes.push(m); })); }\n  }\n")

EXT = r'''
  // ---- m31: the vacuum's exterior tool, in a holder on the drum's right front: hA degrees from the front toward the right, its axis hR from
  // the drum's axis. EU: the plan's direction across the view (seen at full length); EF: toward the camera (its horizontal part).
  const EXTD = { a: { hA: 45, hR: 0.146 }, b: { hA: 40, hR: 0.146 }, c: { hA: 50, hR: 0.16 } };
  const EU = [0.902, 0, 0.432], EF = [-0.432, 0, 0.902], RU = -Math.atan2(EU[2], EU[0]);
  const extFrame = (o, k) => { const d = EXTD[k], a = (o.hA != null ? o.hA : d.hA) * Math.PI / 180, R = o.hR != null ? o.hR : d.hR, n = [Math.sin(a), 0, Math.cos(a)];
    return { a, R, n, hx: R * n[0], hz: R * n[2] }; };
  const pol = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];                       // a point r from the drum's axis, a radians right of the front
  const drumR = (y) => 0.114 + (Math.min(0.25, Math.max(0.066, y)) - 0.066) / 0.184 * 0.008;
  // a holder's bracket: a thin plate on the drum and an arm out to r1 (from the axis), ht high round y, w wide
  const bracket = (G, M, a, y, r1, ht = 0.012, w = 0.026) => { const r0 = drumR(y), L = r1 - r0 + 0.002, s = Math.sin(a), c = Math.cos(a), rp = r0 + 0.0022, rc = r0 - 0.001 + L / 2;
    add(G, rbox(w + 0.012, ht + 0.016, 0.006, 0.003, 0.002), M.GRA, rp * s, y - (ht + 0.016) / 2, rp * c, 0, a, 0);
    add(G, rbox(w, ht, L, 0.004, 0.003), M.GRA, rc * s, y - ht / 2, rc * c, 0, a, 0); };
  // an open cup (a holster) about the vertical through (x, z), from y0 to y1, outer radius ro
  const cup = (G, M, x, z, y0, y1, ro) => add(G, lathe([[0, y0], [ro - 0.003, y0], [ro, y0 + 0.003], [ro, y1 - 0.002], [ro - 0.002, y1], [ro - 0.004, y1 - 0.002], [ro - 0.004, y0 + 0.006], [0, y0 + 0.006]], 48, [1, 3, 5, 6]), M.GRA, x, 0, z);
  // a socket on the drum (where a hose or a cable goes in) at angle a, height y
  const socket = (G, M, a, y, r = 0.011) => { const r0 = drumR(y), s = Math.sin(a), c = Math.cos(a);
    add(G, rbox(0.03, 0.03, 0.008, 0.006, 0.002), M.GRA, (r0 + 0.002) * s, y - 0.015, (r0 + 0.002) * c, 0, a, 0);
    const m = add(G, new T.CylinderGeometry(r, r, 0.016, 24), M.GRA, (r0 + 0.012) * s, y, (r0 + 0.012) * c); m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(s, 0, c)); };
  const EXT = {
    // A: a window squeegee: the blue handle in the cup, the black grip, the clamp, the steel channel across the top with its rubber blade
    a(G, M, o) { const { a, R, hx, hz } = extFrame(o, 'a'), ro = 0.019, L = o.bladeL || 0.14;
      cup(G, M, hx, hz, 0.13, 0.25, ro);
      for (const y of [0.236, 0.16]) bracket(G, M, a, y, R - ro + 0.002, 0.012, 0.022);
      add(G, lathe([[0, 0.145], [0.0085, 0.145], [0.0095, 0.15], [0.0095, 0.378], [0, 0.378]], 32, [1, 3]), M.BLU, hx, 0, hz);                    // the handle
      add(G, lathe([[0.0094, 0.26], [0.0118, 0.263], [0.0123, 0.272], [0.0123, 0.345], [0.0118, 0.353], [0.0094, 0.356]], 32), M.RUB, hx, 0, hz);   // the grip
      add(G, rbox(0.034, 0.02, 0.018, 0.006, 0.004), M.GRA, hx, 0.373, hz, 0, RU, 0);                                                                // the clamp
      add(G, rbox(L, 0.014, 0.011, 0.003, 0.002), M.STE, hx, 0.39, hz, 0, RU, 0);                                                                    // the channel
      add(G, rbox(L - 0.004, 0.016, 0.0034, 0.0012, 0.001), M.RUB, hx, 0.398, hz, 0, RU, 0);                                                         // the blade
      for (const s of [-1, 1]) { const d = s * (L / 2 - 0.002); add(G, rbox(0.008, 0.022, 0.015, 0.003, 0.002), M.GRA, hx + d * EU[0], 0.386, hz + d * EU[2], 0, RU, 0); }   // the end clips
    },
    // B: a spray gun: the body on a shelf, the grip going out, the trigger, the lance up in a clip, the nozzle; its hose round into the drum
    b(G, M, o) { const { a, R, n, hx, hz } = extFrame(o, 'b');
      const GG = new T.Group(); GG.position.set(hx, 0, hz); GG.rotation.y = Math.atan2(-n[0], -n[2]); G.add(GG);
      add(GG, rbox(0.03, 0.085, 0.042, 0.012, 0.008), M.GRA, 0, 0.1, 0);                                     // the body
      { const m = add(GG, rbox(0.026, 0.03, 0.074, 0.011, 0.008), M.GRA, 0, 0.096, -0.044); m.rotation.x = -0.22; }   // the grip, going out
      add(GG, rbox(0.013, 0.013, 0.03, 0.004, 0.003), M.BLU, 0, 0.128, -0.03);                               // the trigger
      add(GG, rbox(0.006, 0.026, 0.05, 0.003, 0.002), M.GRA, 0, 0.096, -0.028);                              // the trigger guard
      cylAB(GG, M.STE, [0, 0.18, 0], [0, 0.44, 0], 0.0062);                                                   // the lance
      add(GG, new T.CylinderGeometry(0.0105, 0.0115, 0.03, 24), M.GRA, 0, 0.455, 0);                          // the nozzle
      add(GG, new T.CylinderGeometry(0.0105, 0.0105, 0.008, 24), M.BLU, 0, 0.474, 0);                         //   its tip
      bracket(G, M, a, 0.1, R + 0.012, 0.008, 0.032);                                                         // the shelf under the body
      bracket(G, M, a, 0.236, R - 0.004, 0.01, 0.018);                                                        // the lance's clip
      add(G, new T.TorusGeometry(0.0096, 0.0032, 10, 32), M.GRA, hx, 0.236, hz, Math.PI / 2, 0, 0);
      const dg = Math.PI / 180, ge = pol(R + 0.08, a, 0.103), h = o.hoseA != null ? o.hoseA * dg : 57 * dg;
      add(G, tube(crv([ge, pol(R + 0.094, a + 1.5 * dg, 0.094), pol(R + 0.09, a + 8 * dg, 0.078), pol(R + 0.07, a + 20 * dg, 0.068), pol(R + 0.035, a + 34 * dg, 0.07), pol(0.15, a + h - 6 * dg, 0.085), pol(0.132, a + h, 0.092)]), 90, 0.0072, 12), M.RUB);
      socket(G, M, a + h, 0.092);
    },
    // C: a polisher standing in a collar: the motor body, the blue grip band, the gear head on top, the foam pad toward the camera; the cable
    c(G, M, o) { const { a, R, hx, hz } = extFrame(o, 'c');
      const PG = new T.Group(); PG.position.set(hx, 0, hz); PG.rotation.y = Math.atan2(EF[0], EF[2]); G.add(PG);
      add(PG, lathe([[0, 0.16], [0.012, 0.16], [0.016, 0.165], [0.019, 0.19], [0.022, 0.215], [0.024, 0.3], [0.023, 0.322], [0, 0.322]], 48, [1, 6]), M.GRA);   // the motor body
      add(PG, lathe([[0.0222, 0.224], [0.0255, 0.228], [0.0255, 0.287], [0.0239, 0.291]], 48), M.BLU);                                                     // the grip band
      add(PG, lathe([[0.0055, 0.134], [0.0075, 0.136], [0.0095, 0.15], [0.0125, 0.162]], 24), M.RUB);                                                       // the tail's strain relief
      for (let k = 0; k < 4; k++) add(PG, rbox(0.003, 0.03, 0.009, 0.001, 0.001), M.RUB, (k - 1.5) * 0.008, 0.296, 0.0222);                                  // the vents
      add(PG, rbox(0.054, 0.046, 0.05, 0.016, 0.01), M.GRA, 0, 0.318, 0);                                                                                    // the gear head
      add(PG, new T.CylinderGeometry(0.012, 0.012, 0.012, 24), M.STE, 0, 0.341, 0.031, Math.PI / 2, 0, 0);                                                   // the spindle
      add(PG, new T.CylinderGeometry(0.038, 0.038, 0.007, 48), M.GRA, 0, 0.341, 0.0385, Math.PI / 2, 0, 0);                                                  // the backing plate
      add(PG, lathe([[0, 0], [0.04, 0], [0.046, 0.003], [0.048, 0.008], [0.047, 0.016], [0.043, 0.02], [0, 0.021]], 64), M.WHT, 0, 0.341, 0.042, Math.PI / 2, 0, 0);   // the foam pad
      bracket(G, M, a, 0.205, R - 0.0235, 0.012, 0.022); add(G, new T.TorusGeometry(0.0235, 0.0028, 10, 40), M.GRA, hx, 0.205, hz, Math.PI / 2, 0, 0);       // the collar
      const dg = Math.PI / 180, h = o.cableA != null ? o.cableA * dg : 40 * dg;
      add(G, tube(crv([[hx, 0.136, hz], pol(R + 0.004, a + 1 * dg, 0.105), pol(R + 0.012, a + 6 * dg, 0.078), pol(R + 0.004, a + 16 * dg, 0.066), pol(0.145, a + 28 * dg, 0.072), pol(0.13, a + h, 0.09)]), 80, 0.0045, 10), M.RUB);
      socket(G, M, a + h, 0.09, 0.008);
    },
  };

'''
rep("  // ---- v 3: the car-wash brush", EXT.lstrip('\n') + "  // ---- v 3: the car-wash brush")

# info(): the tool's own box and triangles
rep("      meshes: st.body.length, tris:",
    "      ext: st.opt.ext || null, extBbox: st.extMeshes.length ? box(meshPts(st.extMeshes)) : null, extMeshes: st.extMeshes.length,\n"
    "      extTris: st.extMeshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0),\n"
    "      meshes: st.body.length, tris:")
# probes: the tools' points
rep("  function probes() { if (!st.root) return null;",
    "  const PROBE_EXT = (o) => { const f = extFrame(o, o.ext), dg = Math.PI / 180, at = (r, da, y, du = 0, df = 0) => { const q = pol(r, f.a + da * dg, y); return [q[0] + du * EU[0] + df * EF[0], y, q[2] + du * EU[2] + df * EF[2]]; };\n"
    "    if (o.ext === 'a') return { x_blade: at(f.R, 0, 0.409, 0.03, 0.0017), x_channel: at(f.R, 0, 0.397, -0.03, 0.0055), x_clamp: at(f.R, 0, 0.384, 0, 0.009), x_grip: at(f.R, 0, 0.31, 0, 0.0123), x_handle: at(f.R, 0, 0.365, 0, 0.0095), x_cup: at(f.R, 0, 0.2, 0, 0.019) };\n"
    "    if (o.ext === 'b') return { x_lance: at(f.R, 0, 0.33, 0, 0.0062), x_nozzle: at(f.R, 0, 0.455, 0, 0.011), x_tip: at(f.R, 0, 0.474, 0, 0.0105), x_gun: at(f.R, 0, 0.15, 0, 0.01), x_trigger: at(f.R + 0.03, 0, 0.135), x_hose: at(f.R + 0.09, 8, 0.078) };\n"
    "    if (o.ext === 'c') return { x_pad_face: at(f.R, 0, 0.341, 0, 0.0635), x_pad_rim: at(f.R, 0, 0.386, 0, 0.055), x_head: at(f.R, 0, 0.36, -0.015, 0), x_band: at(f.R, 0, 0.26, 0, 0.0255), x_body: at(f.R, 0, 0.185, 0, 0.017), x_cable: at(f.R + 0.012, 6, 0.078) };\n"
    "    return {}; };\n"
    "  function probes() { if (!st.root) return null;")
rep("    for (const [k, p] of Object.entries(PROBE[st.opt.v])) o[k] =",
    "    const pr = Object.assign({}, PROBE[st.opt.v], st.opt.v === 2 && st.opt.ext ? PROBE_EXT(st.opt) : {});\n"
    "    for (const [k, p] of Object.entries(pr)) o[k] =")
open('ph/m31/wash31.js', 'w').write(src)
print('ok', len(src.splitlines()), 'lines')
