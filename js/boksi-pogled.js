/* Boksi: pogled med postankom in napisi tekmecev (K1592, #2406; uporabnik je 31. 12. 2026 izbral različico C, brez bližnjega pogleda na
   ekipo). Ista kamera za avtom (chase), ki se od prevzema avtopilota počasi oddalji, dvigne in obrne proti progi, da ujame čim več
   tekmecev, do vrnitve avta (VOZIŠ TI!) pa se vrne na svoje mesto. Fizike se ne dotika: pogled gre skozi Render.setShot. Večji meni
   postanka je v css/style.css (#h-stop). Posnetek dirke ima še svojo kamero boksov (js/render.js pitCine). */
const BoksiPogled = (() => {
  'use strict';
  // k: razdalja glede na običajno; pitch: naklon (rad); yaw: obrat proti progi (stopinje); tin, tout: s v pogled za bokse in nazaj
  const V = { k: 2.15, pitch: 0.90, yaw: 36, tin: 2.8, tout: 5.4 };
  let w = 0, mine = false, box = null, tags = [], from = null;
  const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // pogled za avtom z odmikom u (0: običajna kamera, 1: ves odmik)
  // (sw: počasno zibanje po elipsi, da pogled med postankom nikoli ne obstane; pokonci razdalja in Položaj avta kot v js/render.js chasePose)
  function pose(P, al, u, side, panel, t) {
    const sw = (t || 0) * 0.35;
    const C = Render.cam, up = Render.camera.aspect < 1, L = (a, b) => a + (b - a) * u;
    const x = P.px + (P.x - P.px) * al, z = P.pz + (P.z - P.pz) * al, h = P.ph + wrap(P.h - P.ph) * al, y = C.gy != null ? C.gy : (P.roadY || 0);
    const D = (up ? 46 * 1.1 / 1.4 : 30) * C.userZoom * L(1, up ? 1 + (V.k - 1) * 0.6 : V.k), p0 = (up ? 0.98 : 0.9) * (1 - C.userTilt), p = L(p0, V.pitch + 0.02 * Math.cos(sw)), yaw = side * u * (V.yaw + 2.5 * Math.sin(sw)) * Math.PI / 180, fov = up ? 58 : 46;
    const a = h + yaw, f = [Math.cos(a), Math.sin(a)], a0 = up ? 13 : 8.5; let bk = C.userBack || 0;
    if (bk > 0) { const D0 = D / L(1, up ? 1 + (V.k - 1) * 0.6 : V.k), room = D0 * Math.cos(p0) - D0 * Math.sin(p0) / Math.tan(p0 + Math.atan(0.94 * Math.tan(fov * Math.PI / 360))) - (P.m && P.m.len ? P.m.len / 2 : 2.2) - 0.4 - a0; if (room < 20) bk *= Math.max(0, room) / 20; }
    const ah = a0 + bk;
    const sh = up ? 0 : D * 0.13 * u * panel;   // (telefon leže in računalnik: meni je desno, avto in proga zato malo bolj levo)
    const tx = x + f[0] * ah - f[1] * sh, tz = z + f[1] * ah + f[0] * sh;
    return { px: tx - f[0] * D * Math.cos(p), py: y + D * Math.sin(p), pz: tz - f[1] * D * Math.cos(p), tx, ty: y, tz, fov, near: 4 };
  }

  // off: konec pogleda (tudi, ko dirka med postankom izgine: nova dirka, meni, posnetek)
  function off() { if (mine) { Render.setShot(null); mine = false; } w = 0; from = null; for (const t of tags) t.style.display = 'none'; }

  // pred vsakim Render.frame: vrne pogled za bokse, če je avto igralca v njih
  let pan = 1;
  function before(race, dt, al, ok) {
    const P = race && race.player;
    if (!ok || !P || !P.inPit || P.pitApT == null) { if (mine || w) off(); return; }
    if (!mine) { const c = Render.camera.position; from = { x: c.x - P.x, y: c.y, z: c.z - P.z, t: 0 }; mine = true; w = 0; pan = 1; }
    let left = 99; if (P.pitDone) { const e = race.pitETA(P); if (e) left = e.out; }
    from.t += dt; w = Math.min(1, from.t / V.tin, left / V.tout);
    const onP = document.getElementById('h-stop').classList.contains('on') ? 1 : 0; pan += (onP - pan) * (1 - Math.exp(-dt * 2));
    const side = race.track.def.pit[0] < 0 ? 1 : -1, s = pose(P, al, ss(w), side, pan, from.t);
    if (from.t < 0.6) { const q = 1 - ss(from.t / 0.6), b = pose(P, al, 0, side, 0); s.px += (from.x + P.x - b.px) * q; s.py += (from.y - b.py) * q; s.pz += (from.z + P.z - b.pz) * q; }   // (brez skoka od tam, kjer je bila kamera)
    Render.setShot(s);
  }

  // po Render.frame: ime in mesto nad tekmeci, samo med postankom
  function after(race) {
    if (!mine) return;
    if (!box) { box = document.createElement('div'); box.id = 'h-imena'; document.getElementById('hud').prepend(box); }
    const C = Render.camera, W = innerWidth, H = innerHeight, v = new THREE.Vector3(), P = race.player, st = document.getElementById('h-stop'), r = st.classList.contains('on') ? st.getBoundingClientRect() : null, L = [];
    C.updateMatrixWorld();
    for (const c of race.cars) {
      if (c === P || c.isPlayer) continue;
      v.set(c.x, (c.y || 0) + 2.1, c.z).project(C); if (v.z > 1 || Math.abs(v.x) > 0.98 || v.y > 0.96 || v.y < -0.96) continue;
      L.push({ c, x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, d: Math.hypot(c.x - C.position.x, c.z - C.position.z) });
    }
    L.sort((a, b) => a.d - b.d);
    let n = 0; const used = [];
    for (const l of L) {   // (najbližji prvi; napis, ki bi prekril drugega ali meni, se dvigne nad njega, sicer počaka)
      if (l.d > 330 || n >= 14) break;
      let t = tags[n]; if (!t) { t = tags[n] = document.createElement('div'); t.innerHTML = '<b></b><span></span>'; box.appendChild(t); }
      t.style.display = ''; t.firstChild.textContent = l.c.pos + '.'; t.lastChild.textContent = l.c.name;
      const tw = t.offsetWidth, th = t.offsetHeight; let y = l.y, R = null;
      for (let k = 0; k < 3; k++, y -= th + 2) { R = [l.x - tw / 2, y - th - 5, l.x + tw / 2, y - 5]; if (!used.some(u => R[0] < u[2] + 2 && R[2] > u[0] - 2 && R[1] < u[3] + 1 && R[3] > u[1] - 1)) break; R = null; }
      if (!R || R[0] < 2 || R[2] > W - 2 || R[1] < 2 || (r && R[2] > r.left - 4 && R[0] < r.right && R[3] > r.top - 4)) { t.style.display = 'none'; continue; }
      used.push(R); t.style.transform = `translate(${R[0].toFixed(1)}px, ${R[1].toFixed(1)}px)`; n++;
    }
    for (; n < tags.length; n++) tags[n].style.display = 'none';
  }
  return { before, after, off };
})();
