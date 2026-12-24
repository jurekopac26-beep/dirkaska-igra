// Začasno (samo veja slike/podvozje-od-spodaj-2412): slike treh predlogov »podvozje od spodaj« v sedanji garaži.
// Igre ne spreminja: osvetlitve, oznake in jašek se dodajo v odprto stran samo za posnetek.
//   node docs/slike/garaza-podvozje-od-spodaj/predlogi.mjs [avto] [mapa]
import path from 'node:path';
import url from 'node:url';
import { odpri } from './osnova.mjs';
const car = process.argv[2] || 'levs', out = process.argv[3] || path.dirname(url.fileURLToPath(import.meta.url));
const { p, konec } = await odpri(car);
await p.screenshot({ path: path.join(out, 'zdaj.png') });

await p.evaluate(() => {
  const G = Garage3D, T = THREE, V3 = T.Vector3, cv = G.cur, K = cv.kit, F = K.bottom, B = cv.v.bodyG;
  const IME = { auspuh: 'Izpuh', vzmeti: 'Vzmeti', amortizerji: 'Amortizerji', stabilizatorji: 'Stabilizatorji', zavore: 'Zavore', celjusti: 'Čeljusti' };
  const RED = Object.keys(IME), ORA = 0xff8a1e, MOD = 0x3d9bff;
  let scene = B; while (scene.parent) scene = scene.parent;
  // --- kje so deli (kot podOf v js/garage3d.js) ---
  const D = (cv.dno && cv.dno.geometry.userData.deli) || (cv.M.def && cv.M.def.look && cv.M.def.look.podDeli) || {};
  const ws = cv.wheels.filter(w => w.z), xm = (K.wfx + K.wrx) / 2, P = {}; for (const k of RED) P[k] = [];
  if (!cv.M.ev) { if (D.auspuh && D.auspuh.length) for (const l of D.auspuh) P.auspuh.push({ line: l }); else P.auspuh.push({ line: [[K.exX + 0.02, K.exY, 0.3], [K.exX + 0.55, F + 0.03, 0.3], [xm - 0.2, F + 0.03, 0.12], [K.wfx - 0.35, F + 0.05, 0.12]] }); }
  for (const w of ws) { const s = Math.sign(w.z), fr = w.x > xm, zi = w.z - s * (w.wd / 2 + 0.03), zs = w.z - s * Math.min(Math.abs(w.z) * 0.42, w.wd / 2 + 0.2);
    P[fr ? 'zavore' : 'celjusti'].push(fr ? { disc: [w.x, w.y, zi], r: w.r * 0.62 } : { box: [w.x - w.r * 0.42, w.y, zi - s * 0.03], s: [0.09, 0.15, 0.07] });
    P[fr ? 'vzmeti' : 'amortizerji'].push(fr ? { coil: [w.x, F + 0.02, zs], h: 0.26, r: 0.06 } : { line: [[w.x + 0.05, F + 0.01, zs], [w.x - 0.1, F + 0.3, zs + s * 0.05]], r: 0.032 }); }
  for (const l of D.stabilizatorji || [[[K.wfx - 0.21, F + 0.01, -K.hw * 0.62], [K.wfx - 0.21, F + 0.01, K.hw * 0.62]]]) P.stabilizatorji.push({ line: l, r: 0.016 });
  const meshOf = (q, grow) => { const g = new T.Group();
    const seg = (a, b, r) => { const A = new V3(...a), Bv = new V3(...b), d = Bv.clone().sub(A), m = new T.Mesh(new T.CylinderGeometry(r, r, d.length() + r, 10)); m.position.copy(A).add(Bv).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); g.add(m); };
    if (q.line) for (let i = 0; i < q.line.length - 1; i++) seg(q.line[i], q.line[i + 1], (q.r || 0.03) + grow);
    if (q.coil) { const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80, a = t * Math.PI * 2 * 5; pts.push(new V3(q.coil[0] + Math.cos(a) * q.r, q.coil[1] + t * q.h, q.coil[2] + Math.sin(a) * q.r)); } g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, 0.013 + grow, 6))); }
    if (q.disc) { const m = new T.Mesh(new T.CylinderGeometry(q.r + grow, q.r + grow, 0.02 + grow * 2, 24)); m.rotation.x = Math.PI / 2; m.position.set(...q.disc); g.add(m); }
    if (q.box) { const m = new T.Mesh(new T.BoxGeometry(q.s[0] + grow * 2, q.s[1] + grow * 2, q.s[2] + grow * 2)); m.position.set(...q.box); g.add(m); }
    return g; };
  const mat = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false, fog: false, depthTest: false, depthWrite: false }, o || {}));
  const paint = (g, m, ro) => { g.traverse(o => { if (o.isMesh) { o.material = m; o.renderOrder = ro; } }); return g; };
  let root = null, extra = null, dom = null;
  const clear = () => { for (const o of [root, extra]) if (o && o.parent) o.parent.remove(o); root = extra = null; if (dom) dom.remove(); dom = null; };
  // način: 'sij' (A: polna barva s sijem), 'obris' (B: temen del z barvnim obrisom), 'pika' (C: rahlo obarvan del, številke v oznakah)
  const deli = (izbran, nacin) => { root = new T.Group(); B.add(root);
    for (const k of RED) for (const q of P[k]) { const c = k === izbran ? ORA : MOD, on = k === izbran;
      if (nacin === 'sij') { root.add(paint(meshOf(q, 0), mat(c), 12)); root.add(paint(meshOf(q, on ? 0.035 : 0.018), mat(c, { transparent: true, opacity: on ? 0.34 : 0.2, blending: T.AdditiveBlending }), 11)); }
      else if (nacin === 'obris') { root.add(paint(meshOf(q, on ? 0.02 : 0.011), mat(on ? ORA : 0xdfeaff), 10)); root.add(paint(meshOf(q, 0), mat(on ? 0x3a2410 : 0x1b2430), 11)); }
      else { root.add(paint(meshOf(q, 0.004), mat(c, { transparent: true, opacity: on ? 0.95 : 0.55 }), 11)); } } };
  const sred = (k) => P[k].map(q => { const a = q.line ? q.line[Math.floor((q.line.length - 1) / 2)] : q.coil || q.disc || q.box, b = q.line ? q.line[Math.ceil((q.line.length - 1) / 2)] : a; return new V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); });
  const px = (v) => { const q = B.localToWorld(v.clone()).project(G.camera), r = G.renderer.domElement.getBoundingClientRect(); return [r.x + (q.x + 1) / 2 * r.width, r.y + (1 - q.y) / 2 * r.height]; };
  const el = (css, html) => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html || ''; dom.appendChild(e); return e; };
  const sloj = () => { dom = document.createElement('div'); dom.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:50;font:600 13px system-ui,sans-serif;color:#fff'; document.body.appendChild(dom); };
  const kam = (cam, at, fov) => { const b = G._dbg.carBox(), r = G._dbg.rig, cx = (b.x0 + b.x1) / 2, len = b.x1 - b.x0, ox = r.tx - (cx + len * 0.02), oz = r.tz;
    if (!kam.o) kam.o = [ox, oz]; const dx = cam[0] - at[0], dy = cam[1] - at[1], dz = cam[2] - at[2], d = Math.hypot(dx, dy, dz);
    Object.assign(r, { yaw: Math.atan2(dx, dz), pitch: Math.asin(dy / d), dist: d, tx: kam.o[0] + at[0], ty: at[1], tz: kam.o[1] + at[2], fov }); };
  const box = () => { const b = G._dbg.carBox(); return { cx: (b.x0 + b.x1) / 2, len: b.x1 - b.x0, bot: b.bot, hw: b.hw }; };
  window.__pred = {
    // 1. korak: kamera in deli (v 3D), potem en korak ure; 2. korak (oznake): DOM po projekciji
    A(izbran) { clear(); const b = box(); kam([b.cx - 0.02, 0.12, 0], [b.cx, b.bot, 0], 84); deli(izbran, 'sij'); },
    Ad(izbran) { sloj(); el('position:absolute;right:8px;top:250px;display:flex;flex-direction:column;gap:6px', RED.map(k => `<div style="padding:8px 11px;border-radius:12px;background:${k === izbran ? '#ff8a1e' : 'rgba(16,22,34,.86)'};border:2px solid ${k === izbran ? '#ffd9b0' : '#3d9bff'};color:${k === izbran ? '#1a1206' : '#dcecff'};box-shadow:0 2px 8px rgba(0,0,0,.5)">${IME[k]}</div>`).join(''));
      el('position:absolute;left:12px;top:148px;padding:6px 10px;border-radius:10px;background:rgba(16,22,34,.86);border:1px solid #ff8a1e;color:#ffb46a', 'Izbrano: ' + IME[izbran] + ' · tapni za zamenjavo'); },
    B(izbran) { clear(); const b = box(), w = ws.find(w => w.x < xm && w.z > 0) || ws[0]; kam([w.x - 0.75, 0.3, w.z + 0.5], [b.cx + 0.35, b.bot + 0.1, -0.1], 62); deli(izbran, 'obris'); },
    Bd(izbran) { sloj(); const c = sred(izbran).map(px).sort((a, b) => a[1] - b[1])[0];
      el(`position:absolute;left:${Math.max(8, Math.min(c[0] - 60, 280))}px;top:${Math.max(150, c[1] - 46)}px;padding:6px 12px;border-radius:10px;background:#ff8a1e;color:#1a1206;box-shadow:0 2px 8px rgba(0,0,0,.5)`, IME[izbran] + ' · zamenjaj'); },
    C(izbran) { clear(); const b = box(), h = 0.5, a = 0.5, c = 0.255, y0 = 0.14; kam([b.cx - 0.02, y0, 0], [b.cx, b.bot, 0], 84); deli(izbran, 'pika');
      // jašek: štiri betonske stene okoli kamere, jeklen okvir z rumeno črto, steklo zgoraj
      extra = new T.Group(); B.add(extra); const yl = y0 - cv.v.grp.position.y, lit = (c0, o) => new T.MeshBasicMaterial(Object.assign({ color: c0, toneMapped: false, fog: false, side: T.DoubleSide }, o || {}));
      const wall = (w2, x, z, ry, col) => { const m = new T.Mesh(new T.PlaneGeometry(w2, h + 0.4), lit(col)); m.position.set(b.cx + x, yl + h / 2 - 0.2, z); m.rotation.y = ry; extra.add(m); };
      wall(c * 2, a, 0, Math.PI / 2, 0x3b3f46); wall(c * 2, -a, 0, Math.PI / 2, 0x2c2f35); wall(a * 2, 0, c, 0, 0x33363c); wall(a * 2, 0, -c, 0, 0x45494f);
      const rim = (sx, sz, x, z, col, dy) => { const m = new T.Mesh(new T.BoxGeometry(sx, 0.02, sz), lit(col)); m.position.set(b.cx + x, yl + h + (dy || 0), z); extra.add(m); };
      const t = 0.035; rim(a * 2 + t * 2, t, 0, c + t / 2, 0xf2c230); rim(a * 2 + t * 2, t, 0, -c - t / 2, 0xf2c230); rim(t, c * 2, a + t / 2, 0, 0xf2c230); rim(t, c * 2, -a - t / 2, 0, 0xf2c230);
      rim(6, 3, 0, c + t + 1.5, 0x17181b, 0.001); rim(6, 3, 0, -c - t - 1.5, 0x17181b, 0.001); rim(3, c * 2 + t * 2, a + t + 1.5, 0, 0x17181b, 0.001); rim(3, c * 2 + t * 2, -a - t - 1.5, 0, 0x17181b, 0.001);
      const gl = new T.Mesh(new T.PlaneGeometry(a * 2, c * 2), lit(0x9fd4ff, { transparent: true, opacity: 0.1, depthWrite: false })); gl.rotation.x = Math.PI / 2; gl.position.set(b.cx, yl + h - 0.005, 0); extra.add(gl);
      for (const [dx, w2] of [[-0.2, 0.05], [0.12, 0.02]]) { const s = new T.Mesh(new T.PlaneGeometry(w2, c * 2.6), lit(0xffffff, { transparent: true, opacity: 0.1, depthWrite: false })); s.rotation.x = Math.PI / 2; s.rotation.z = 0.5; s.position.set(b.cx + dx, yl + h - 0.004, 0); extra.add(s); } },
    Cd(izbran) { sloj(); RED.forEach((k, i) => { for (const v of sred(k)) { const c = px(v), on = k === izbran; el(`position:absolute;left:${c[0] - 12}px;top:${c[1] - 12}px;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${on ? '#ff8a1e' : '#12233a'};border:2px solid ${on ? '#fff' : '#3d9bff'};color:${on ? '#1a1206' : '#dcecff'};font-size:13px;box-shadow:0 1px 6px rgba(0,0,0,.6)`, String(i + 1)); } });
      el('position:absolute;left:10px;right:10px;top:176px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center', RED.map((k, i) => `<div style="padding:5px 9px;border-radius:10px;font-size:12px;background:${k === izbran ? '#ff8a1e' : 'rgba(16,22,34,.88)'};border:1px solid ${k === izbran ? '#fff' : '#3d9bff'};color:${k === izbran ? '#1a1206' : '#dcecff'}">${i + 1} ${IME[k]}</div>`).join('')); },
    konec: clear,
  };
});
const korak = () => p.evaluate(() => { __garage.advance(0.05); const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const s = Garage3D._dbg.stats; return { klici: s.main + s.shadow + s.refl + s.post, trikotniki: s.tris }; });
for (const v of ['A', 'B', 'C']) for (const del of ['auspuh', 'vzmeti']) {
  await p.evaluate(([v, del]) => window.__pred[v](del), [v, del]); await korak(); const st = await korak();
  await p.evaluate(([v, del]) => window.__pred[v + 'd'](del), [v, del]);
  const f = `${v}-${del === 'auspuh' ? 'izpuh' : 'vzmeti'}.png`; await p.screenshot({ path: path.join(out, f) }); console.log(f, JSON.stringify(st));
}
console.log(JSON.stringify(await p.evaluate(() => { const cv = Garage3D.cur; return { dno: !!cv.dno, own: cv.ownUb, deli: cv.dno && Object.keys(cv.dno.geometry.userData.deli || {}), pod: Object.keys((cv.M.def.look || {}).podDeli || {}) }; })));
await konec(); process.exit(0);
