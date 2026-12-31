/* Boksi: pogled med postankom in napisi tekmecev (K1592, #2406; uporabnik je 31. 12. 2026 izbral različico C, brez bližnjega pogleda na
   ekipo). Ista kamera za avtom (chase), ki se od prevzema avtopilota počasi oddalji, dvigne in obrne proti progi, da ujame čim več
   tekmecev, do vrnitve avta (VOZIŠ TI!) pa se vrne na svoje mesto. Fizike se ne dotika: pogled gre skozi Render.setShot. Večji meni
   postanka je v css/style.css (#h-stop). V posnetku dirke isti pogled (posnetek), tudi čez TV kamere, brez napisov. */
const BoksiPogled = (() => {
  'use strict';
  // k: razdalja glede na običajno; pitch: naklon (rad); yaw: obrat proti progi (stopinje); tin, tout: s v pogled za bokse in nazaj
  const V = { k: 2.15, pitch: 0.90, yaw: 36, tin: 2.8, tout: 5.4 };
  // obrat [leže in na računalniku, pokonci], kjer bi streha boksov z običajnim obratom zakrila avto med postankom (izmerjeno na vseh progah z boksi, z odprtim in zaprtim menijem)
  const YAW = { buriram: [24, 36], lusail: [10, 36], montreal: [10, 10], rbring: [-5, 14], riohondo: [24, 36], sakhir: [20, 30] };
  let yawT = null, hs = 0, lag = 0;   // (hs: smer pogleda, sledi smeri avta kot pri kameri za avtom, a počasneje; lag: zaostanek za njo)
  let rp = null;   // (posnetek: { h: smer pogleda, d: odmik od običajne kamere ob prevzemu })
  let w = 0, mine = false, on = false, box = null, tags = [], from = null;
  const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // pogled za avtom z odmikom u (0: običajna kamera, 1: ves odmik)
  // (sw: počasno zibanje po elipsi, da pogled med postankom nikoli ne obstane; pokonci razdalja in Položaj avta kot v js/render.js chasePose)
  function pose(P, al, u, side, panel, t) {
    const sw = (t || 0) * 0.35;
    const C = Render.cam, up = Render.camera.aspect < 1, L = (a, b) => a + (b - a) * u;
    const x = P.px + (P.x - P.px) * al, z = P.pz + (P.z - P.pz) * al, h = P.ph + wrap(P.h - P.ph) * al + lag, y = C.gy != null ? C.gy : (P.roadY || 0);
    const D = (up ? 46 * 1.1 / 1.4 : 30) * C.userZoom * L(1, up ? 1 + (V.k - 1) * 0.6 : V.k), p0 = (up ? 0.98 : 0.9) * (1 - C.userTilt), p = L(p0, V.pitch + 0.02 * Math.cos(sw)), yaw = side * u * ((yawT ? yawT[up ? 1 : 0] : V.yaw) + 2.5 * Math.sin(sw)) * Math.PI / 180, fov = up ? 58 : 46;
    const a = h + yaw, f = [Math.cos(a), Math.sin(a)], a0 = up ? 13 : 8.5; let bk = C.userBack || 0;
    // (Položaj avta in polpriklopnik kot v chasePose: rep ostane v sliki)
    const tlB = P.tl ? P.tl.back : 0;
    if (bk > 0 || tlB > 0) { const D0 = D / L(1, up ? 1 + (V.k - 1) * 0.6 : V.k), room = D0 * Math.cos(p0) - D0 * Math.sin(p0) / Math.tan(p0 + Math.atan(0.94 * Math.tan(fov * Math.PI / 360))) - (P.m && P.m.len ? P.m.len / 2 : 2.2) - 0.4 - tlB - a0; if (tlB > 0 && room < 0) bk = room; else if (room < 20) bk *= Math.max(0, room) / 20; }
    const ah = a0 + bk;
    const sh = up ? 0 : D * 0.13 * u * panel;   // (telefon leže in računalnik: meni je desno, avto in proga zato malo bolj levo)
    const tx = x + f[0] * ah - f[1] * sh, tz = z + f[1] * ah + f[0] * sh;
    return { px: tx - f[0] * D * Math.cos(p), py: y + D * Math.sin(p), pz: tz - f[1] * D * Math.cos(p), tx, ty: y, tz, fov, near: 4 };
  }

  // off: konec pogleda (tudi, ko dirka med postankom izgine: nova dirka, meni, posnetek)
  function off() { if (mine) { Render.setShot(null); mine = false; } w = 0; on = false; from = null; rp = null; for (const t of tags) t.style.display = 'none'; }

  function show(race, s) {
    // (megla kot pri kameri za avtom s te razdalje, js/render.js updateCamera; brez fogD je NaN)
    const look = race.track.def.look, W = Render.world;
    s.fogD = Math.hypot(s.px - s.tx, s.py - s.ty, s.pz - s.tz) * ((look && look.fogK) || 1) * (W && W.fogAt ? W.fogAt(s.px, s.pz) : 1);
    Render.setShot(s); mine = true;
  }

  // pred vsakim Render.frame: vrne pogled za bokse, če je avto igralca v njih
  let pan = 1, was = null;   // (was: kje je bil avto ob prejšnji sliki; kamera ob prevzemu je še tam za njim)
  function before(race, dt, al, ok) {
    const P = race && race.player;
    const w0 = was; was = P ? { P, x: P.px + (P.x - P.px) * al, z: P.pz + (P.z - P.pz) * al } : null;
    on = !!P && P.inPit && P.pitApT != null && !P.finished;
    if (!ok || !P || (!on && !(mine && w > 0.02))) { if (mine || w) off(); return; }
    if (!mine) { const c = Render.camera.position, o = w0 && w0.P === P ? w0 : was; from = { x: c.x - o.x, y: c.y, z: c.z - o.z, t: 0 }; mine = true; w = 0; pan = 1; hs = Render.cam.hs; }
    // (do vrnitve avta; tudi, ko je avto zapeljal mimo boksa brez postanka, npr. dolg polpriklopnik)
    let left = 99; const bd = race._boxD(P), past = !P.pitDone && P.pitState === 'stop' && bd != null && race.track.boxX(P.q.s, bd) > 2;
    if (P.pitDone || past) { const e = race.pitETA(past ? Object.create(P, { pitDone: { value: true } }) : P); if (e) left = e.out; }
    from.t += dt; w = on ? Math.max(Math.min(1, from.t / V.tin, left / V.tout), w - dt * 1.25 / V.tout) : Math.max(0, w - dt / 1.5);   // (avtopilot končan predčasno, npr. cilj dirke v boksih: hitro nazaj, brez skoka; ocena časa do vrnitve lahko skoči, pogled ne)
    const onP = document.getElementById('h-stop').classList.contains('on') ? 1 : 0; pan += (onP - pan) * (1 - Math.exp(-dt * 2));
    yawT = YAW[race.track.def.id] || null;
    // (avto, ki ga ob uvozu zasuče ob zid, pogleda ne potegne sunkovito za sabo: največ 0,6 rad/s; do vrnitve avta zaostanek izgine)
    const h = P.ph + wrap(P.h - P.ph) * al, m = 0.6 * dt; hs += Math.max(-m, Math.min(m, wrap(h - hs) * (1 - Math.exp(-dt * 5)))); lag = wrap(hs - h) * (left < 99 || !on ? ss(w / 0.5) : 1);
    const side = race.track.def.pit[0] < 0 ? 1 : -1, s = pose(P, al, ss(w), side, pan, from.t);
    if (from.t < 1) {   // (brez skoka od tam, kjer je bila kamera; odmik od običajne kamere ob prevzemu, ne glede na klanec in zavoj)
      if (!from.d) { const b = pose(P, al, 0, side, 0); from.d = [from.x + was.x - b.px, from.y - b.py, from.z + was.z - b.pz]; }
      const q = 1 - ss(from.t); s.px += from.d[0] * q; s.py += from.d[1] * q; s.pz += from.d[2] * q;
    }
    show(race, s);
  }

  // posnetek dirke, pred vsakim Render.frame: isti pogled po uri posnetka (P.rpPit iz js/game.js rpPit: prevzem in vrnitev avta), zato je
  // tudi po skoku po časovnici in nazaj na istem mestu. P: avto, ki ga posnetek gleda; dt: korak posnetka; skok: čas je skočil
  function posnetek(race, P, dt, skok, tv) {
    const o = P && P.rpPit, tp = o && o.inPit && o.pitAP && o.pitApT != null ? o.tNow - o.pitApT : -1;
    if (tp < 0) { if (mine) off(); return; }
    const u = ss(Math.max(0, Math.min(1, tp / V.tin, o.pitEnd != null ? (o.pitEnd - o.tNow) / V.tout : 1)));
    w = u;
    const side = race.track.def.pit[0] < 0 ? 1 : -1, c = Render.camera.position, nov = !rp || skok;
    yawT = YAW[race.track.def.id] || null;
    if (nov) rp = { h: P.h, d: null, x: c.x, y: c.y, z: c.z, hs: !tv && !skok && tp < 0.5 };
    const m = 0.6 * dt; rp.h += Math.max(-m, Math.min(m, wrap(P.h - rp.h) * (1 - Math.exp(-dt * 5))));
    lag = wrap(rp.h - P.h) * ss(u / 0.5);
    const s = pose(P, 1, u, side, 0, tp);
    if (nov && rp.hs) { const b = pose(P, 1, 0, side, 0, 0); rp.d = [rp.x - b.px, rp.y - b.py, rp.z - b.pz]; }   // (kamera za avtom: brez skoka od tam, kjer je bila; TV kamera: rez)
    if (rp.d && tp < 1) { const q = 1 - ss(tp); s.px += rp.d[0] * q; s.py += rp.d[1] * q; s.pz += rp.d[2] * q; }
    show(race, s);
  }

  // po Render.frame: ime in mesto nad tekmeci, samo med postankom
  function after(race) {
    if (!mine) return;
    if (!on) { for (const t of tags) t.style.display = 'none'; return; }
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
  return { before, after, posnetek, off, get w() { return w; } };   // (w: utež pogleda, 0 običajna kamera, za teste)
})();
