// NEW VERSION · TEST 1 (behind the title's NEUPORABNO, js/game.js nvStart, js/newmap.js): the first bar of NEUPORABNO's sheet (upright and on its side),
// a tap starts Toskana alone with the new map built over it (no rivals, no lights, no laps to count), the car at HOME (where a mission ends) driving freely past
// the road's barriers, on the new map's ground (the snow hill), up to the map's edge; the walls of fence the car pushes; the garages' menus on their coloured floors
// (js/nvmenu.js: the driving school's licences, four levels of three tasks, a task's START starts it (js/nvschool.js), the other garages twelve challenges in four levels of three that say V IZDELAVI, HOME's box Garaža v izdelavi);
// the small circuit's infield (the park with its solid volcano, the rescue base, the edges, road 2's fork) and the park's loose things the car knocks over
// (barrels, cones, stalls, crates, bins, benches, blocks, balloon stands, lamps), its bouncy castles the car bounces off, its people who run out of the
// car's way; the ground by the sea (the beach's sand, one meadow, the new shores, the meadow beyond the map's edges); back to the title the page loads again.
//   node tests/browser/newver.test.mjs
import { serve, launch, openGame, checker, tapNewVersion } from './lib.mjs';

const T = checker('newver');
const srv = await serve();
const browser = await launch();
const PAGE = srv.base + '/index.html';
try {
  const open = (vp) => openGame(browser, PAGE, { intro: 2, quali: 0 }, vp, { menu: true });
  const ready = (page) => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  const box = (page, sel) => page.evaluate((sel) => { const b = document.getElementById('menu-host').shadowRoot.querySelector(sel); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.x, y: q.y, r: q.right, b: q.bottom, W: innerWidth, H: innerHeight, txt: b.textContent }; }, sel);
  const inside = (b) => !!b && b.x >= -0.5 && b.y >= -0.5 && b.r <= b.W + 0.5 && b.b <= b.H + 0.5;

  // 1. the button: not on the title but behind NEUPORABNO (the title's tile; its sheet's first bar), inside the screen (a small phone upright and on its side)
  for (const vp of [{ width: 360, height: 640 }, { width: 640, height: 360 }]) {
    const { ctx, page, errors } = await open(vp);
    await ready(page); await page.waitForTimeout(400);
    const t0 = await box(page, '[data-act="newver"]'), nu = await box(page, '[data-act="nu"]');
    await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('[data-act="nu"]').click());
    await page.waitForFunction(() => { const e = document.getElementById('menu-host').shadowRoot.querySelector('.izb-nu [data-act="newver"]'), q = e && e.getBoundingClientRect();   // (the sheet in: on its side it slides in from the right)
      return !!q && q.left >= -0.5 && q.right <= innerWidth + 0.5 && q.top >= -0.5 && q.bottom <= innerHeight + 0.5; }, null, { timeout: 10000 }).catch(() => null);
    const b = await box(page, '.izb-nu [data-act="newver"]');
    T.check(`${vp.width}x${vp.height}: NEW VERSION · TEST 1 not on the title; NEUPORABNO's tile there, its sheet's first bar NEW VERSION · TEST 1, both inside the screen`, !t0 && inside(nu) && /NEUPORABNO/.test(nu.txt) && inside(b) && /NEW VERSION/.test(b.txt) && /TEST 1/.test(b.txt), JSON.stringify({ t0, nu, b }));
    T.check(`${vp.width}x${vp.height}: no errors on the title`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  // 2. a tap: Toskana alone, the new map, free driving from HOME
  {
    const { ctx, page, errors } = await open({ width: 412, height: 915 });
    await ready(page);
    await tapNewVersion(page);
    const t0 = Date.now();
    // the wait screen: the new map's picture behind it (not the track's view), a bar at the bottom that fills as the map is built
    const ws = await page.waitForFunction(() => { const b = document.getElementById('nv-load'), i = b && b.querySelector('#nv-bar'); if (!i) return null; const r = i.parentNode.getBoundingClientRect(); return { bg: b.style.backgroundImage, bottom: innerHeight - r.bottom, w: r.width, W: innerWidth, pct: (b.querySelector('#nv-pct') || {}).textContent }; }, null, { timeout: 300000, polling: 50 }).then(h => h.jsonValue());
    await page.waitForFunction(() => { const g = window.__game; return g && g.race && g.race.nv && !document.getElementById('nv-load') && g.phase === 'racing'; }, null, { timeout: 300000, polling: 500 });
    const st = await page.evaluate(() => (window.__nvT || []).map(t => t[0]));
    T.check('the wait screen: the new map\'s picture behind it, a bar at the bottom, filled step by step as the map is built (30 steps and more)', /newmap-load\.webp/.test(ws.bg) && ws.bottom >= 0 && ws.bottom < 80 && ws.w > ws.W * 0.5 && /%/.test(ws.pct) && st.length > 30 && st[st.length - 1] === 'bake', JSON.stringify({ ...ws, steps: st.length }));
    const o = await page.evaluate(() => { const g = window.__game, R = g.race, P = R.player, T = R.track; return { id: T.def.id, cars: R.cars.length, ground: typeof T.ground2 === 'function', free: !!T.free, mk: !!(window.MK && window.MK.hub4), x: P.x, z: P.z, hud: document.getElementById('hud').classList.contains('nv') }; });
    T.check('the tap starts Toskana alone (no rivals), the new map built (window.MK, the ground, no barriers), driving straight away (no lights)', o.id === 'toskana' && o.cars === 1 && o.ground && o.free && o.mk && o.hud, JSON.stringify(o) + ' in ' + (Date.now() - t0) + ' ms');
    const hm = await page.evaluate(() => { const H = window.__H3.home, P = window.__game.race.player; return { x: H.x, z: H.z, h: P.h }; });
    const car = await page.evaluate(() => { const m = window.__game.race.player.m; return { id: m.id, name: m.name }; });
    T.check('the new map starts in the MEDVED 4x4', car.id === 'medved', JSON.stringify(car));
    T.check('the car starts at HOME (on the dirt road south of the start straight, where a mission ends), facing the track', Math.hypot(o.x - hm.x, o.z - hm.z) < 1 && Math.abs(hm.x + 8) < 6 && hm.z > 185 && hm.z < 215 && Math.sin(hm.h) < -0.8, JSON.stringify({ ...o, home: hm }));
    // free driving: a few seconds of throttle move the car; off the road it is not stopped by the barriers
    const d = await page.evaluate(() => { const g = window.__game, P = g.race.player, x0 = P.x, z0 = P.z; g.sim(3, false); return Math.hypot(P.x - x0, P.z - z0); });
    T.check('throttle: the car drives off', d > 5, d.toFixed(1) + ' m');
    const f = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track; P.place(40, 20, 0); P.vx = P.vz = 0; g.sim(1.5, false); return { x: P.x, z: P.z, q: P.q.d, w: T.w }; });
    T.check('in the infield, far from the road, the car drives on (no barrier pulls it back)', Math.abs(f.q) > f.w + 20 && Math.hypot(f.x - 40, f.z - 20) > 2, JSON.stringify(f));
    // no sparks off the road: the renderer's rail sparks (js/render.js carFx) measured the gap to the track's barrier lines, and past them on
    // the new map (no barriers) the car showed a stream of sparks, as if it scraped along something unseen
    const sp = await page.evaluate(() => { const g = window.__game, P = g.race.player; P.place(40, 20, 0); P.vx = 15; P.vz = 0; const s0 = Render.fxStats().sparks; for (let k = 0; k < 20; k++) { g.sim(1 / 60, false); Render.frame(1 / 60, 1, P, 'chase', {}); } return { sparks: Render.fxStats().sparks - s0, d: Math.abs(P.q.d), br: P.q.br }; });
    T.check('driving past the track\'s (gone) barrier lines: no sparks, nothing scrapes', sp.sparks === 0 && sp.d > sp.br, JSON.stringify(sp));
    // the ring road (js/newmap.js nordRoad, the user's green line): paved as the Nordschleife, 11 m, the fans' paint on it; driven as asphalt
    // (track.surf2, js/core.js Car.stepCS), quicker off the line than the gravel beside it
    const rr = await page.evaluate(() => { const g = window.__game, P = g.race.player, H = window.__H3, R = H.roads.nord, run = (x, z, h) => { P.place(x, z, h); P.vx = P.vz = 0; g.sim(5, false, 0); return { v: Math.round(Math.hypot(P.vx, P.vz) * 3.6), ws: P.ws.join('') }; };
      return { style: R && R.style, wd: R && R.wd, L: R && Math.round(R.Lc), decals: H.nordDecals, on: (() => { const P2 = R.P2; let k = 0; for (let i = 0; i < P2.length; i++) if (Math.hypot(P2[i].x + 105, P2[i].z + 347) < Math.hypot(P2[k].x + 105, P2[k].z + 347)) k = i; const a = P2[k], b = P2[k + 2]; P.place(a.x, a.z, Math.atan2(b.z - a.z, b.x - a.x)); P.vx = P.vz = 0;
        for (let t = 0; t < 300; t++) { let bk = k, be = 1e18; for (let i = Math.max(0, k - 5); i < Math.min(P2.length - 3, k + 30); i++) { const e = (P2[i].x - P.x) ** 2 + (P2[i].z - P.z) ** 2; if (e < be) { be = e; bk = i; } } k = bk; const q = P2[k], q2 = P2[k + 3], hd = Math.atan2(q2.z - q.z, q2.x - q.x), lat = (P.x - q.x) * -Math.sin(hd) + (P.z - q.z) * Math.cos(hd); let he = hd - P.h; he = Math.atan2(Math.sin(he), Math.cos(he)); g.sim(1 / 60, false, Math.max(-1, Math.min(1, he * 2 - lat * 0.25)), 1); }
        return { v: Math.round(Math.hypot(P.vx, P.vz) * 3.6), ws: P.ws.join('') }; })(), off: run(-200, -300, 0) }; });   // (on: along its northern bend, kept on it; off: the open ground south of it)
    T.check('the ring road: paved as at Nürburg (11 m, about 2 km, paint on it), driven as asphalt and quicker than the gravel beside it', rr.style === 'nord' && rr.wd === 11 && rr.L > 1800 && rr.decals > 10 && /^0+$/.test(rr.on.ws) && /^5+$/.test(rr.off.ws) && rr.on.v > rr.off.v + 3, JSON.stringify(rr));
    // the ring road redrawn (the user: winding all the way, with Suzuka's bends, the run-offs and the rest a circuit has; up and down in the south; under the hill in
    // a tunnel as Monaco's; the long bend by the water banked as the Nürburgring's Karussell): its bends, its heights, the run-offs' and kerbs' surfaces
    const rs = await page.evaluate(() => { const H = window.__H3, R = H.roads.nord, P2 = R.P2, n = P2.length - 1, ds = R.Lc / n, k = Math.round(4.5 / ds), rad = [];
      for (let i = k; i <= n - k; i++) { const a = P2[i - k], b = P2[i], c = P2[i + k], t1 = Math.atan2(b.z - a.z, b.x - a.x), t2 = Math.atan2(c.z - b.z, c.x - b.x); let d = t2 - t1; d = Math.atan2(Math.sin(d), Math.cos(d)); rad.push(k * ds / Math.max(1e-6, Math.abs(d))); }
      let slow = 0; for (let i = 1; i < rad.length; i++) if (rad[i] < 25 && rad[i - 1] >= 25) slow++;
      const ys = P2.filter(p => p.z > 100).map(p => H.ground(p.x, p.z)), NS = H.nordSurf || [], cnt = [0, 0, 0, 0]; for (const e of NS) cnt[e[3]]++;
      // the run-offs as the car feels them: the surface all over their quads (gravel), and on the asphalt's edge beside them (asphalt)
      const T = window.__game.race.track, Q = H.roQ || [], nrm = R.nrm, at = (i, f, l) => { const A = P2[i], B = P2[i + 1], na = nrm[i], nb = nrm[i + 1]; return [A.x + (B.x - A.x) * f + (na[0] + (nb[0] - na[0]) * f) * l, A.z + (B.z - A.z) * f + (na[1] + (nb[1] - na[1]) * f) * l]; };
      let rg = 0, rn = 0, eg = 0, en = 0; const w0 = Math.min(...Q.map(q => q[3])); for (const [j, sg, i, e] of Q) { for (let f = 0.1; f < 1; f += 0.2) { for (let l = e + 0.5; l < e + 3; l += 0.5) { const [x, z] = at(i, f, sg * l); rn++; if (T.surf2(x, z, H.ground(x, z)) === 3) rg++; } if (Math.abs(e - w0) < 0.01) {   // (no kerb there)
           const [x, z] = at(i, f, sg * (e - 0.3)); en++; if (T.surf2(x, z, H.ground(x, z)) === 0) eg++; } } }
      return { slow, minR: Math.round(Math.min(...rad)), hi: +Math.max(...ys).toFixed(1), lo: +Math.min(...ys).toFixed(1), kart: +Math.max(...[[-100, 222], [0, 200], [60, 185], [-120, 180]].map(([x, z]) => Math.abs(H.ground(x, z)))).toFixed(2), kerb: cnt[1], trap: +(rg / Math.max(1, rn)).toFixed(3), edge: en ? +(eg / en).toFixed(3) : null, quads: Q.length, wedges: H.kerbWedges || 0, boards: H.ringBoards || 0 }; });
    T.check('the ring road: tight bends (a hairpin, chicanes: 4 and more under 25 m), up and down in the south (5 m up, under the old ground in the spoon), the kart track and the lots left flat; the run-offs gravel all over (as the gravel roads look, tyre tracks in them), the asphalt\'s edge beside them asphalt; kerbs (red and white wedges at their ends beside a run-off), braking boards', rs.slow >= 4 && rs.minR > 10 && rs.hi > 5 && rs.lo < -0.4 && rs.kart < 0.01 && rs.quads > 500 && rs.trap > 0.97 && (rs.edge == null || rs.edge > 0.97) && rs.wedges > 0 && rs.kerb > 200 && rs.boards >= 3, JSON.stringify(rs));
    // no grass between a run-off and the ring road's next stretch or a gravel way when they are near (the user): from each run-off's edge outward, the ground up to
    // the other stretch's kerb (or the gravel way) is sand for the car (or already the gravel way's own makadam: its soft edge reaches out past netGap's line)
    const gf = await page.evaluate(() => { const H = window.__H3, T = window.__game.race.track, R = H.roads.nord, P2 = R.P2, nrm = R.nrm, n = P2.length - 1, ds = R.Lc / n, w = 5.5, Q = H.roQ || [], NG = window.MK && window.MK.netGap;
      const other = (x, z, i) => { for (let k = 0; k <= n; k += 2) { if (Math.abs(k - i) * ds < 20) continue; const p = P2[k]; if ((p.x - x) ** 2 + (p.z - z) ** 2 < (w + 1.4) ** 2) return true; } return false; };
      let rays = 0, pts = 0, sand = 0, bad = []; for (let q = 0; q < Q.length; q += 3) { const [j, sg, i, e] = Q[q], p = P2[i], [nx, nz] = nrm[i]; let L = 0;
        for (let l = e + 2; l <= e + 42; l += 1) { const x = p.x + nx * sg * l, z = p.z + nz * sg * l; if (Math.abs(T.query(x, z).d) < T.w + 3 || H.ground(x, z) < -0.05 || x < -349 || x > 330 || z < -399 || z > 312) break;   // (the circuit, the water, the map's edge: not a gap to fill)
          if (other(x, z, i)) { L = l; break; } const g = NG ? NG(x, z, 'nord', 1) : null; if (g && g.who && g.who !== 'track' && (g.who.kind === 'dirt' || g.who.kind === 'forest') && g.d < 0.5) { L = l; break; } }
        if (!L) continue; rays++; for (let l = e + 1; l < L - 1.5; l += 1.5) { const x = p.x + nx * sg * l, z = p.z + nz * sg * l; pts++; const v = T.surf2(x, z, H.ground(x, z)); if (v === 3 || v === 5) sand++; else if (bad.length < 4) bad.push([+x.toFixed(1), +z.toFixed(1)]); } }
      return { rays, pts, sand: pts ? +(sand / pts).toFixed(3) : null, bad }; });
    T.check('the run-offs reach the ring road\'s next stretch or a gravel way when it is near: sand all the way, no grass between', gf.rays > 20 && gf.sand > 0.95, JSON.stringify(gf));
    // the player's tracks in the run-off sand (only the player's; no drawn ones): laid whenever the car rolls through it, faded away after 10 minutes
    const rt2 = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track, H = window.__H3, R = H.roads.nord, P2 = R.P2, nrm = R.nrm, Q = (H.roQ || []).filter(q => q[3] < 6); const best = Q[Math.floor(Q.length / 2)];
      if (!best) return null; const [j, sg, i, e] = best, p = P2[i], a = P2[Math.max(0, i - 1)], b = P2[Math.min(P2.length - 1, i + 1)], x = p.x + nrm[i][0] * sg * (e + 3), z = p.z + nrm[i][1] * sg * (e + 3), h = Math.atan2(b.z - a.z, b.x - a.x);
      P.place(x, z, h); P.vx = Math.cos(h) * 6; P.vz = Math.sin(h) * 6; P.y = P.py = P.roadY = T.ground2(x, z); const before = (Render.rutsInfo() || { used: 0 }).used; const ws = [];
      for (let k = 0; k < 60; k++) { g.sim(1 / 30, false, 0, 0.35); Render.frame(1 / 30, 1, P, 'iso', {}); ws.push(P.ws.join('')); }
      const r1 = Render.rutsInfo(), r2 = Render.rutsInfo(605); return { before, used: r1 && r1.used, fade: r1 && r1.fade, alive10min: r2 && r2.alive, sand: ws.filter(w => /3/.test(w)).length, drawn: H.roTracks || 0 }; });
    T.check('the player\'s own tracks in the run-off sand (no drawn tracks): laid as the car rolls through it, faded away after 10 minutes', !!rt2 && rt2.sand > 20 && rt2.used - rt2.before > 10 && rt2.fade === 600 && rt2.alive10min === 0 && rt2.drawn === 0, JSON.stringify(rt2));
    const rt = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track, H = window.__H3, TN = H.tun, out = {}; if (!TN) return null;
      const q = TN.S[Math.round((TN.t0 + TN.t1) / 2)], h = Math.atan2(q.tz, q.tx), at = (y) => { P.place(q.x, q.z, h); P.vx = P.vz = 0; P.y = P.py = P.roadY = y; g.sim(1, false, 0, 0); return { y: +P.y.toFixed(2), ws: P.ws.join(''), fade: !!Render.world.dyn.tunnel.test(P) }; };
      out.len = Math.round(TN.s1 - TN.s0); out.over = +H.ground(q.x, q.z).toFixed(1); out.two = +T.ground2(q.x, q.z).toFixed(1); out.low = at(0); out.high = at(H.ground(q.x, q.z));
      const a = TN.S[Math.max(0, TN.t0 - 45)]; P.place(a.x, a.z, Math.atan2(a.tz, a.tx)); P.y = P.py = P.roadY = H.ground(a.x, a.z); P.vx = a.tx * 25; P.vz = a.tz * 25; P.hitWall = 0; let air = 0, ym = 0, inT = 0, hit = 0;
      for (let k = 0; k < 300; k++) { const r0 = TN.near(P.x, P.z); g.sim(1 / 60, false, r0 ? Math.max(-1, Math.min(1, -r0.d * 0.15)) : 0, 0.6); if (P.air) air++; const r = TN.near(P.x, P.z); if (r && TN.roofed(r)) { inT++; ym = Math.max(ym, P.y); } hit = Math.max(hit, P.hitWall || 0); }
      out.through = { air, inT, ym: +ym.toFixed(2), hit: +hit.toFixed(1), past: TN.near(P.x, P.z) ? Math.round(TN.near(P.x, P.z).s - TN.s1) : null };
      P.place(q.x, q.z, h + Math.PI / 2); P.y = P.py = P.roadY = 0; P.vx = q.nx * 20; P.vz = q.nz * 20; P.hitWall = P.fxWall = 0; let md = 0, hw = 0; for (let k = 0; k < 60; k++) { g.sim(1 / 60, false, 0, 0); md = Math.max(md, Math.abs(TN.near(P.x, P.z).d)); hw = Math.max(hw, P.hitWall || 0, P.fxWall || 0); } out.wall = { md: +md.toFixed(1), hit: +hw.toFixed(1), y: +P.y.toFixed(2) };
      return out; });
    T.check('the tunnel under the hill: 80 m and more of it, the hill over it; a car in it stays down on its asphalt (the hill over it fades), on the hill over it stays up on the hill\'s ground (the 2-argument ground is the hill\'s); driven through at 90 km/h: on the ground, no wall; into its wall at 20 m/s: stopped by it, inside',
      !!rt && rt.len > 80 && rt.over > 8 && rt.two === rt.over && rt.low.y === 0 && /^0+$/.test(rt.low.ws) && rt.low.fade && rt.high.y > 8 && /^5+$/.test(rt.high.ws) && !rt.high.fade && rt.through.air === 0 && rt.through.inT > 60 && rt.through.ym < 0.05 && rt.through.hit === 0 && rt.through.past > 0 && rt.wall.hit > 5 && rt.wall.md < 6.6 && rt.wall.y === 0, JSON.stringify(rt));
    const rb = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track, H = window.__H3, B = H.bankR; if (!B || !T.bank2) return null; const k = B.S[Math.round(B.S.length / 2)], x = k[0], z = k[1], nx = k[2] * B.side, nz = k[3] * B.side;
      P.place(x, z, 0); P.vx = P.vz = 0; P.y = P.py = P.roadY = T.ground2(x, z); g.sim(0.3, false, 0, 0); const sl = P.bankSl, gIn = T.ground2(x + nx * 4, z + nz * 4), gOut = T.ground2(x - nx * 4, z - nz * 4), tr = (H.nordSurf || []).find(e => e[3] === 3);
      let trap = null; if (tr) { P.place(tr[0], tr[1], 0); P.vx = P.vz = 0; P.y = P.py = P.roadY = T.ground2(tr[0], tr[1]); g.sim(0.3, false, 0, 0); trap = P.ws.join(''); }
      return { sl: +(sl || 0).toFixed(2), drop: +(gOut - gIn).toFixed(2), apron: T.surf2(x + nx * (B.w + 3), z + nz * (B.w + 3), 0), trap }; });
    T.check('the bend by the water banked as the Karussell (0.28 across, the inside 2 m lower over 8 m, its concrete bowl paved); a car in a gravel trap: on gravel', !!rb && rb.sl > 0.2 && rb.drop > 1.8 && rb.apron === 0 && /3/.test(rb.trap || ''), JSON.stringify(rb));
    // the gravel ways as wide as the Mountain Rally's road (10-14 m; the mock-up's width only on the snowy hill top; the school's ways in the infield gone: the park)
    const gw = await page.evaluate(() => { const H = window.__H3, ws = H.net.filter(e => (e.kind === 'dirt' || e.kind === 'forest') && e.id !== 'mx').map(e => 2 * e.hw), pw = H.paths.filter(Boolean).map(p => p.wd).concat([H.roads.forest.wd, H.roads.over.wd, H.forest.wd]);
      return { n: ws.length, min: Math.min(...ws, ...pw), max: Math.max(...ws, ...pw), forest: H.roads.forest.wd }; });
    T.check('the gravel ways 10-14 m wide, as the Mountain Rally\'s road (the forest roads 13 m and more)', gw.n > 20 && gw.min >= 10 && gw.max <= 14 && gw.forest >= 13, JSON.stringify(gw));
    // the west's gravel as the user redrew it: the forest loop, the way to the track's south-west corner and the way down the hill's south-west side gone; a new way
    // from the ring road past its south-west hairpin up to the track's south-west corner, driven as gravel
    const nw = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track, H = window.__H3, ids = H.net.filter(e => e.P[0][0] > -5000).map(e => e.id), e = H.net.find(q => q.id === 'loopB'), N = H.net.find(q => q.id === 'nord');
      if (!e || !N) return { ids }; const dTo = (p, L) => Math.min(...L.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))), a = e.P[0], b = e.P[e.P.length - 1], m = e.P[Math.floor(e.P.length / 2)], tq = T.query(b[0], b[1]);
      P.place(m[0], m[1], 0); P.vx = P.vz = 0; P.y = P.py = P.roadY = T.ground2(m[0], m[1]); g.sim(0.3, false, 0, 0);
      return { loop: ids.includes('loop'), hill2: ids.includes('hill2'), ring: +dTo(a, N.P).toFixed(1), track: +Math.abs(tq.d).toFixed(1), w: T.w, mid: P.ws.join(''), a, b }; });
    T.check('the west\'s gravel: the forest loop and the way down the hill\'s south-west side gone; a new way from the ring road (south-west hairpin) to the track\'s south-west corner, driven as gravel', !nw.loop && !nw.hill2 && nw.ring < 3 && nw.track < nw.w + 1 && /^5+$/.test(nw.mid || ''), JSON.stringify(nw));
    // the track's own pit road under the new map does nothing: driving over its (endless) entry and exit on the ring road, the kart track and the field, no pit stop
    // and no autopilot (it took the car over there before, its old boxes were there)
    const pt = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track, out = [];
      for (const [x, z, h] of [[-128, 294, 0], [-125.2, 229.1, 0], [80, 287, Math.PI], [-140, 170, 0]]) { P.place(x, z, h); P.vx = 12 * Math.cos(h); P.vz = 12 * Math.sin(h); P.y = P.py = P.roadY = T.ground2(x, z); P.inPit = false; P.pitAP = false; P.pitG = false;
        let pit = 0; for (let k = 0; k < 120; k++) { g.sim(1 / 60, false, 0, 0.5); if (P.inPit || P.pitAP || P.pitG) pit++; } out.push(pit); }
      return { pit: !!T.def.pit, hits: out }; });
    T.check('the old pit road under the new map: no pit stop, no autopilot on the ring road, the kart track, the field', pt.pit && pt.hits.every(n => n === 0), JSON.stringify(pt));
    const h = await page.evaluate(() => { const g = window.__game, P = g.race.player, T = g.race.track; P.place(-205, -105, 0); P.vx = P.vz = 0; g.sim(0.5, false); return { y: P.y, ry: P.roadY, g: T.ground2(P.x, P.z) }; });
    T.check('on the snow hill the car stands on the new map\'s ground (its top 25 m and more above the track)', h.g > 20 && Math.abs(h.ry - h.g) < 0.5 && h.y > 20, JSON.stringify(h));
    const e = await page.evaluate(() => { const g = window.__game, P = g.race.player; P.place(405, 0, 0); P.vx = 30; P.vz = 0; g.sim(1, false); return { x: P.x, edge: g.race.track.free[1] }; });
    T.check('the map\'s edge (the buoys at sea) stops the car', e.x <= e.edge + 0.01, JSON.stringify(e));
    // the walls (js/newmap.js wallFlush, js/nvwalls.js): pieces of fence where the mock-up had tyres, red and white plastic, wooden by the
    // countryside's garages; the car pushes them: a plastic barrier slides away and turns, a wooden fence hit hard falls over
    // the still meshes merged for the phones (js/nvbake.js): thousands into some hundred, a few kept as they are
    const bk = await page.evaluate(() => NVBake.stats());
    T.check('the new map\'s still meshes merged (by material and cell): thousands into some hundred', bk && bk.merged > 3000 && bk.meshes < 2500 && bk.kept < 50, JSON.stringify(bk && { merged: bk.merged, instances: bk.instances, kept: bk.kept, meshes: bk.meshes, kverts: bk.kverts }));
    const wl = await page.evaluate(() => NVWalls.state());
    T.check('the walls: pieces of fence instead of the tyres, plastic and wooden', wl.plastic > 300 && wl.wood > 20 && !wl.moving, JSON.stringify(wl));
    const cr = await page.evaluate(() => {
      const g = __game, P = g.race.player, out = {};
      for (const [kind, v] of [['plastic', 12], ['wood', 8]]) {
        const ps = NVWalls.pieces().filter(p => p.kind === kind), p = ps[Math.floor(ps.length / 3)], x0 = p.x, z0 = p.z, a0 = p.ang;
        const nx = -Math.sin(p.ang), nz = Math.cos(p.ang), h = Math.atan2(-nz, -nx);   // (from the piece's side, heading at it)
        P.place(p.x + nx * 6, p.z + nz * 6, h); P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; g.sim(1.5, false, 0);
        out[kind] = { moved: +Math.hypot(p.x - x0, p.z - z0).toFixed(2), turned: +Math.abs((p.ang - a0) * 57.3).toFixed(1), tilt: Math.round(p.tilt * 57.3) };
      }
      return out;
    });
    T.check('a car into a plastic barrier at 12 m/s: the barrier slides away (metres) and turns; into a wooden fence at 8 m/s: it falls over', cr.plastic.moved > 2 && cr.plastic.tilt === 0 && cr.wood.tilt === 90 && cr.wood.moved > 0.5, JSON.stringify(cr));
    // the small circuit's infield as the user chose it in the pictures (js/nvpark.js, js/nvbase.js, js/nvedge.js): the park's three lanes, its
    // volcano (solid: a car driven at it stops at its foot) with the lava moving; the rescue base with its helicopter; the circuit's and the inner
    // roads' edges (kerbs, lines, the dashed mouths of the lanes). The car made whole first: the wall, the barrier and the fence above leave it bent,
    // and how it is bent (Trki M3) moves its last knock on the volcano a few tenths of a second either way of the moment it is looked at; then it
    // must stay where it stopped (after: its greatest speed in the next 2 s)
    const pk = await page.evaluate(() => { const H = window.__H3, B = NVPark.built, g = __game, P = g.race.player, V = NVPark.VC, a = 0.7, sx = V.x + Math.cos(a) * 45, sz = V.z + Math.sin(a) * 45, h = a + Math.PI;
      g.race.repairCar(P); P.place(sx, sz, h); P.vx = Math.cos(h) * 15; P.vz = Math.sin(h) * 15; P.y = P.py = P.roadY = H.ground(sx, sz); g.sim(4, false, 0, 1);
      const stop = { d: +Math.hypot(P.x - V.x, P.z - V.z).toFixed(1), v: +Math.hypot(P.vx, P.vz).toFixed(1), y: +P.y.toFixed(2), after: 0 }; for (let k = 0; k < 10; k++) { g.sim(0.2, false, 0, 1); stop.after = Math.max(stop.after, +Math.hypot(P.vx, P.vz).toFixed(1)); }
      return { lanes: B && B.LP.length, volc: !!(B && B.volc), heli: !!(NVBase.built && NVBase.built.heli), solids: NVWalls.state().solids, edge: H.edgeD, stop }; });
    T.check('the infield: the park (three lanes, the volcano solid: a car driven at it at 15 m/s stops at its foot and stays there), the rescue base with its helicopter, the edges (kerbs, lines, dashed mouths)', pk.lanes === 3 && pk.volc && pk.heli && pk.solids > 20 && pk.stop.d > 17 && pk.stop.v < 1 && pk.stop.after < 1 && pk.stop.y < 1 && pk.edge && pk.edge.kerb > 100 && pk.edge.line > 100 && pk.edge.mouth > 100, JSON.stringify(pk));
    // the big plaza's drift ring (the user, 30. 10.): its lawn a wide ring of asphalt on top of a small hill, banked inwards, the fountain the park's highest point
    const dr = await page.evaluate(() => { const H = window.__H3, [x, z] = NVPark.J.PL.F, h = NVPark.HILL.F, g = (r) => H.ground(x + r, z), T = __game.race.track, o = {}; T.bank2(x + (h.r0 + h.r1) / 2, z, o);
      const sf = T.surf2 ? [h.r0 + 1, (h.r0 + h.r1) / 2, h.r1 - 1].map(r => T.surf2(x + r, z, 0)) : []; let top = 0; for (let px = -20; px < 120; px += 4) for (let pz = -240; pz < 30; pz += 4) if (NVPark.inPark(px, pz) && Math.hypot(px - x, pz - z) > h.r0) top = Math.max(top, H.ground(px, pz));
      return { inner: +g(h.r0).toFixed(2), outer: +g(h.r1).toFixed(2), foot: +g(h.r1 + h.foot + 1).toFixed(2), sl: o.sl, n: [o.nx, o.nz], sf, top: +top.toFixed(2), fountain: +(h.H + 0.4 + 2.3).toFixed(2) }; });
    T.check('the big plaza: a wide ring of asphalt to drift round on top of a small hill (its outer edge 4 m up, the foot of the hill down), banked inwards (up outwards), the fountain the park\'s highest point', dr.outer - dr.inner > 1.5 && dr.outer - dr.foot > 3.5 && dr.sl > 0.1 && dr.n[0] > 0.99 && dr.fountain > dr.top, JSON.stringify(dr));
    // the park's loose things (js/nvwalls.js looseBuild): the barrels, the cones and the stalls (a counter, its roof, two posts) one mesh of their own; the car
    // into a barrel at 12 m/s: it flies off and lies tipped over, the car keeps 95 % of its speed and more; into a stall at 10 m/s: it falls apart, its roof
    // and posts down on the floor
    const ls = await page.evaluate(() => { const st = NVWalls.state(), m = Render.scene.getObjectByName('loose'); return { n: st.loose, kinds: st.looseKinds, moving: st.looseMoving, mesh: !!(m && m.parent), dyn: !!(m && m.userData.dyn) }; });
    T.check('the park\'s barrels, cones and stalls: loose, one mesh of their own (not merged with the still ones)', ls.n > 80 && ls.kinds.barrel > 10 && ls.kinds.cone > 10 && ls.kinds.counter > 5 && ls.kinds.roof === ls.kinds.counter && ls.kinds.post === 2 * ls.kinds.counter && !ls.moving && ls.mesh && ls.dyn, JSON.stringify(ls));
    const lk = await page.evaluate(() => { const g = __game, P = g.race.player, out = {};
      for (const [kind, v] of [['barrel', 12], ['counter', 10]]) {
        const ps = NVWalls.loose().filter(b => b.kind === kind && !b.knocked), b = ps[Math.floor(ps.length / 2)], x0 = b.x, z0 = b.z, gy0 = __H3.ground(b.x, b.z), h0 = b.grp ? b.grp.parts.map(p => p.y - p.fy) : null; let best = null;
        for (let k = 0; k < 16; k++) { const an = k / 16 * Math.PI * 2, sx = b.x - Math.cos(an) * 8, sz = b.z - Math.sin(an) * 8, d = Math.abs(__H3.ground(sx, sz) - gy0); if (!best || d < best.d) best = { an, sx, sz, d }; }
        P.place(best.sx, best.sz, best.an); P.vx = Math.cos(best.an) * v; P.vz = Math.sin(best.an) * v; P.y = P.py = P.roadY = __H3.ground(best.sx, best.sz);
        let vPre = v, vPost = v, hit = false; for (let k = 0; k < 240; k++) { const vb = Math.hypot(P.vx, P.vz); g.sim(1 / 60, false, 0, 0); if (!hit && Math.hypot(b.x - x0, b.z - z0) > 0.05) { hit = true; vPre = vb; vPost = Math.hypot(P.vx, P.vz); } }
        out[kind] = { moved: +Math.hypot(b.x - x0, b.z - z0).toFixed(1), up: +(1 - 2 * (b.qx * b.qx + b.qz * b.qz)).toFixed(2), keep: +(vPost / vPre).toFixed(3), parts: b.grp ? b.grp.parts.map(p => +(p.y - p.fy).toFixed(2)) : null, fell: h0 ? b.grp.parts.map((p, i) => +(h0[i] - (p.y - p.fy)).toFixed(2)) : null };
      }
      return out; });
    T.check('the car into a barrel at 12 m/s: it flies off (metres) and lies tipped over, the car keeps 95 % of its speed and more; into a stall at 10 m/s: it falls apart (its posts down on the floor, its roof off them: down on the floor or on what lies there)', lk.barrel.moved > 3 && Math.abs(lk.barrel.up) < 0.5 && lk.barrel.keep > 0.95 && lk.counter.moved > 2 && lk.counter.keep > 0.92 && !!lk.counter.parts && lk.counter.parts.slice(2).every(y => y < 0.5) && lk.counter.fell[1] > 0.8, JSON.stringify(lk));
    // the rest of the park's things loose too (the user's choice 2-3): crates, bins, benches, the low barriers' blocks, the balloon stands (a knocked one's
    // balloons float away), the lamps; the bouncy castles solid, the car bounces off; the people (choice 3-1) run off the car's way onto the grass, never
    // hit, and walk back once it has gone; no tree over a way; road 2's fork: the circuit's kerb runs round its corner into the road's own (4a-1)
    const q2 = await page.evaluate(() => { const g = __game, P = g.race.player, H = __H3, out = { kinds: NVWalls.state().looseKinds };
      const place = (x, z, h, v) => { P.place(x, z, h); P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.y = P.py = P.roadY = H.ground(x, z); };
      { const W = H.loose.walkers, LP = NVPark.built.LP[1], p0 = LP[4], p1 = LP[5], h = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); place(p0[0], p0[1], h, 11); let dmin = 1e9; const fled = new Set();
        for (let k = 0; k < 180; k++) { g.sim(1 / 60, false, 0, 0.6); const c = Math.cos(P.h), s = Math.sin(P.h); for (const b of W) { if (b.st) fled.add(b); for (const o of [1.3, 0, -1.3]) dmin = Math.min(dmin, Math.hypot(b.x - P.x - c * o, b.z - P.z - s * o)); } }
        const hm = H.home; place(hm.x, hm.z, hm.h, 0); for (let k = 0; k < 25 * 30; k++) g.sim(1 / 30, false, 0, 0);
        out.people = { n: W.length, fled: fled.size, dmin: +dmin.toFixed(2), back: [...fled].filter(b => b.st === 0 && Math.hypot(b.x - b.home.x, b.z - b.home.z) < 0.1).length }; }
      { const q = H.solids.filter(q => q.snd === 'bale')[1], an = 0.4; place(q.ax - Math.cos(an) * 14, q.az - Math.sin(an) * 14, an, 12); let dmin = 1e9;
        for (let k = 0; k < 90; k++) { g.sim(1 / 60, false, 0, 0); dmin = Math.min(dmin, Math.hypot(P.x - q.ax, P.z - q.az)); }
        const tx = q.ax - P.x, tz = q.az - P.z; out.castle = { dmin: +dmin.toFixed(2), away: +(-(P.vx * tx + P.vz * tz) / (Math.hypot(tx, tz) || 1)).toFixed(2) }; }
      { const bs = NVWalls.loose().filter(b => b.kind === 'bstand' && !b.knocked)[2], bl = NVWalls.loose().filter(b => b.kind === 'balloon' && b.grp && b.grp === bs.grp), y0 = Math.max(...bl.map(b => b.y)), gy0 = H.ground(bs.x, bs.z); let best = null;
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2, sx = bs.x - Math.cos(an) * 10, sz = bs.z - Math.sin(an) * 10, d = Math.abs(H.ground(sx, sz) - gy0); if (!best || d < best.d) best = { an, sx, sz, d }; }
        place(best.sx, best.sz, best.an, 10); for (let k = 0; k < 300; k++) g.sim(1 / 60, false, 0, 0);
        out.balloons = { n: bl.length, knocked: !!bs.knocked, up: +(Math.max(...bl.map(b => b.y)) - y0).toFixed(1) }; }
      const B = NVPark.built; out.trees = { n: B.trees.length, onWay: B.trees.filter(([x, z, s]) => B.wayGap(x, z, true) < s + 0.3).length }; out.fork = { joints: H.edgeD.joints, corner: H.edgeD.forkCorner };
      return out; });
    const qk = q2.kinds;
    T.check('the park\'s crates, bins, benches, barrier blocks, balloon stands (their balloons), lamps and people: loose too', ['crate', 'bin', 'bench', 'block', 'bstand', 'lamp'].every(k => qk[k] > 4) && qk.balloon > 5 * qk.bstand && qk.person > 100, JSON.stringify(qk));
    T.check('the car down a lane at 11 m/s: the people in its way run off (2.0 m and more from the car all the way), all of them back home once it has gone', q2.people.fled > 3 && q2.people.dmin > 2 && q2.people.back === q2.people.fled, JSON.stringify(q2.people));
    T.check('the car at a bouncy castle at 12 m/s: it bounces off (never into it, away at 6 m/s and more)', q2.castle.dmin > 3.5 && q2.castle.away > 6, JSON.stringify(q2.castle));
    T.check('a balloon stand knocked over: its balloons float up (metres in 5 s)', q2.balloons.n > 3 && q2.balloons.knocked && q2.balloons.up > 4, JSON.stringify(q2.balloons));
    T.check('no tree of the park over a way (its crown clear of every way\'s edge); road 2\'s fork: the circuit\'s kerb round its corner into the road\'s', q2.trees.n > 40 && !q2.trees.onWay && q2.fork.joints >= 1 && q2.fork.corner >= 1, JSON.stringify([q2.trees, q2.fork]));
    // the ground by the sea (sklop 2): the beach's warm sand, darker towards the water (beach 4); one meadow (the grass shader's own lighter, darker and
    // yellower patches off on all the World's grass); the new shores in the south-east and the north-east: the bed shallow by them, deeper out (no step
    // to the deep by the shore), the World's grass not under their water; the meadow on beyond the map's edges (no sky under the land's end)
    const q3 = await page.evaluate(() => { const H = __H3, W = H.water, out = {}, rc = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
      const mats = new Set(); Render.world.root.traverse(o => { const m = o.isMesh && !Array.isArray(o.material) ? o.material : null; if (m && m.userData.grassLook) mats.add(m); });
      out.patches = { n: mats.size, off: [...mats].filter(m => m.userData.uPat && m.userData.uPat.value === 0).length };
      out.sand = { dry: W.cS.toArray().map(v => +v.toFixed(3)), wet: W.cS2.toArray().map(v => +v.toFixed(3)) };
      const d = (x, z) => +(W.WL - W.bedAt(x, z).y).toFixed(2); out.bed = { se2: d(300, 243.7), se30: d(300, 215.7), ne2: d(62, -350), ne40: d(100, -350) };
      const worldAbove = (x, z) => { rc.set(new THREE.Vector3(x, 20, z), down); return rc.intersectObject(Render.world.root, true).filter(q => q.object.visible && q.object.isMesh && !q.object.isInstancedMesh && q.point.y > W.WL - 0.3).length; };
      out.grassUnder = worldAbove(300, 242.5) + worldAbove(304, 247) + worldAbove(63.5, -350) + worldAbove(63.5, -300);
      out.edges = [[0, -470], [-420, 0], [-100, 380], [420, 330]].map(([x, z]) => { rc.set(new THREE.Vector3(x, 30, z), down); return rc.intersectObject(Render.scene, true).filter(q => q.object.isMesh).length > 0; });   // (drawn or not: past the fog its cells are not drawn)
      out.landNE = H.landNE ? H.landNE.n : 0; return out; });
    T.check('the beach\'s sand: warm when dry (red over green over blue), darker by the water', q3.sand.dry[0] > q3.sand.dry[1] && q3.sand.dry[1] > q3.sand.dry[2] && q3.sand.dry[0] - q3.sand.dry[2] > 0.2 && q3.sand.wet.every((v, i) => v < q3.sand.dry[i]), JSON.stringify(q3.sand));
    T.check('one meadow: the grass shader\'s own patches off on all the World\'s grass', q3.patches.n > 0 && q3.patches.off === q3.patches.n, JSON.stringify(q3.patches));
    T.check('the new shores (south-east, north-east): 2 m out the water under a metre deep, 30-40 m out deeper; no grass of the World under their water', q3.bed.se2 > 0.1 && q3.bed.se2 < 1 && q3.bed.ne2 > 0.1 && q3.bed.ne2 < 1 && q3.bed.se30 > 1.2 && q3.bed.ne40 > 1.2 && !q3.grassUnder && q3.landNE > 0, JSON.stringify([q3.bed, q3.grassUnder, q3.landNE]));
    T.check('beyond the map\'s edges (north, west, south, south-east) the meadow on: ground under every one of them', q3.edges.every(Boolean), JSON.stringify(q3.edges));
    // the construction site in the south-west corner, the motocross and HOME's way's mouth (sklop 5+6: js/nvsite.js, mxTrack, mxJoinB, mxBoxWays, homeMouth):
    // the platform as high as the road and its ramp ground the cars drive on, the palisade solid along the road; the motocross's jumps ground too (flat at
    // its start by the road), its garage on the road's edge; gravel carried onto the road at HOME's way
    const q4 = await page.evaluate(() => { const H = __H3, out = {}; out.plat = +H.ground(-294, 305).toFixed(2); out.ramp = +H.ground(-264, 302.5).toFixed(2); out.palisade = (H.solids || []).filter(q => q.r === 0.12 && q.az > 228 && q.ax < -120).length;
      out.mx = { table: +H.mxLift(H.mx.Q[118].x, H.mx.Q[118].z).toFixed(2), start: +H.mxLift(H.mx.Q[2].x, H.mx.Q[2].z).toFixed(2) };
      const st = H.st.mx; let d = 1e9; for (const p of H.roads.nord.P2) d = Math.min(d, Math.hypot(p.x - st.ring.x, p.z - st.ring.z)); out.box = +(d - H.roads.nord.wd / 2).toFixed(2);
      out.site = !!H.siteSW && NVSite.inside(-256, 290) > 0 && NVSite.inside(-256, 225) < 0; out.mouth = !!H.homeMouth; return out; });
    T.check('the construction site: its platform as high as the road (5.4 m) and the ramp up to it ground for the cars, the palisade along the road solid; the motocross\'s jumps ground too, flat at its start; its garage on the road\'s edge; HOME\'s way\'s mouth', q4.plat > 5 && q4.plat < 5.8 && q4.ramp > 1 && q4.ramp < 4.5 && q4.palisade > 50 && q4.mx.table > 2 && q4.mx.start < 0.15 && q4.box > 2 && q4.box < 4.5 && q4.site && q4.mouth, JSON.stringify(q4));
    // the motocross's berms are ground as they are drawn (the user, 31. 10.: the car sank into a berm's bank and stuck): over each of the five turns the
    // cars' ground within 0.25 m of the sand across the bed (4 m each side of the line); a car driven through each on its banked outer line rides on the
    // sand (never 0.35 m under it) and comes out at the turn's end
    const q5 = await page.evaluate(() => { const g = __game, P = g.race.player, H = __H3, M = H.mx, N = M.Q.length, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), out = { fit: [], drive: [] };
      const near = (k0) => { let b = k0, bd = 1e9; for (let k = k0 - 15; k <= k0 + 15; k++) { const q = M.Q[(k + N) % N], d = Math.hypot(P.x - q.x, P.z - q.z); if (d < bd) { bd = d; b = (k + N) % N; } } const q = M.Q[b]; return [b, (P.x - q.x) * q.nx + (P.z - q.z) * q.nz]; };
      for (const [a, e] of M.turns) { let w = 0; for (let k = Math.ceil(a); k <= e; k++) { const q = M.Q[k]; for (let o = -4; o <= 4; o += 0.25) w = Math.max(w, M.yAt(k, o) - H.ground(q.x + q.nx * o, q.z + q.nz * o)); } out.fit.push(+w.toFixed(2)); }
      for (const [a, e] of M.turns) { const sd = -Math.sign(M.Q[Math.round((a + e) / 2)].kc), k0 = a - 10, q0 = M.Q[k0], q1 = M.Q[k0 + 1], o0 = 3 * sd;
        P.place(q0.x + q0.nx * o0, q0.z + q0.nz * o0, Math.atan2(q1.z - q0.z, q1.x - q0.x)); P.vx = Math.cos(P.h) * 11; P.vz = Math.sin(P.h) * 11;
        let k = k0, sink = 0;
        for (let t = 0; t < 10 && !(k > e && k < e + 100); t += 1 / 30) { const qt = M.Q[(k + 6) % N], d = wrap(Math.atan2(qt.z + qt.nz * o0 - P.z, qt.x + qt.nx * o0 - P.x) - P.h);
          g.sim(1 / 30, false, Math.max(-1, Math.min(1, d * 2.5)), Math.hypot(P.vx, P.vz) < 11 ? 0.7 : 0); const [kk, o] = near(k); k = kk; if (k >= a && k <= e && Math.abs(o) < 4.3) sink = Math.max(sink, M.yAt(k, o) - P.y); }
        out.drive.push({ turn: a, out: k > e, sink: +sink.toFixed(2) }); }
      P.vx = P.vz = 0; return out; });
    T.check('the motocross\'s five berms: the cars\' ground as drawn across the bed (within 0.25 m); a car on the banked outer line rides on the sand through each (never 0.35 m under it) and comes out at its end', q5.fit.length === 5 && q5.fit.every(w => w < 0.25) && q5.drive.every(d => d.out && d.sink < 0.35), JSON.stringify(q5));
    // the course for jet skis and boats where the go-kart track was (sklop 9: js/nvboat.js): no go-kart track, practice lot or big lot; its ground, water
    // and things built; HOME's wooden bridge 1.7 m over the water and the ring road's humped bridge over the canal are ground: a car driven along HOME's
    // way goes up over the bridge and down off it (never under its deck)
    const q6 = await page.evaluate(() => { const g = __game, P = g.race.player, H = __H3, C = H.boatC, B = H.waterCourse, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      const out = { c: C, kart: !!H.kart || (H.net || []).some(e => e.id === 'kart'), lots: (H.lot && H.lot.x0 === 62 && H.lot.z0 === 170) || !!H.bigLot, wet: B ? [B.dW(-108, 226), B.dW(140, 214), B.dW(-60, 160)].map(v => +Math.min(99, v).toFixed(1)) : null };
      if (B && B.ring) { let b = null; B.ring.L2.P.forEach((p, i) => { const d = Math.abs(B.ring.L2.A[i] - B.ring.sc); if (!b || d < b.d) b = { d, p }; }); out.ring = +H.ground(b.p[0], b.p[1]).toFixed(2); }
      if (B && B.home) { const S = B.home.S, at = (s) => S.P[Math.max(0, Math.min(S.P.length - 1, Math.round(s / S.L * (S.P.length - 1))))], m = at((B.home.sa + B.home.sb) / 2), e0 = at(B.home.sa - 2);
        out.home = [+H.ground(m[0], m[1]).toFixed(2), +H.ground(e0[0], e0[1]).toFixed(2)];
        const s0 = B.home.sa - 8, p0 = at(s0), p1 = at(s0 + 2); P.place(p0[0], p0[1], Math.atan2(p1[1] - p0[1], p1[0] - p0[0])); P.vx = P.vz = 0; let s = s0, top = -9, under = 0;
        for (let t = 0; t < 16 && s < B.home.sb + 4; t += 1 / 30) { const pt = at(s + 6), d = wrap(Math.atan2(pt[1] - P.z, pt[0] - P.x) - P.h); g.sim(1 / 30, false, Math.max(-1, Math.min(1, d * 2.5)), Math.hypot(P.vx, P.vz) < 9 ? 0.7 : 0);
          s = B.home.near(P.x, P.z).s; top = Math.max(top, P.y); under = Math.max(under, H.ground(P.x, P.z) - P.y); }
        out.drive = { across: s >= B.home.sb + 2, top: +top.toFixed(2), under: +under.toFixed(2) }; P.vx = P.vz = 0; }
      return out; });
    { const c = q6.c || {}, d = c.dress || {};
      T.check('the course for jet skis where the go-kart track was: no go-kart track, practice lot or big lot; its ground and water to the sea, the start, jet skis, buoys, three lines of floats, umbrellas, nets, cabins, rings; HOME\'s wooden bridge 1.7 m up with its pier (a car drives over it), the ring road 2.4 m up over the canal',
        !q6.kart && !q6.lots && c.floor && c.floor.verts > 10000 && c.water.verts > 1000 && d.floats > 500 && d.umbrellas >= 10 && d.nets >= 2 && d.cabins >= 2 && d.rings >= 10 && d.buoys >= 5 && c.home && c.home.pier &&
        q6.home && q6.home[0] > 1.6 && q6.home[0] < 1.8 && q6.home[1] < 0.4 && q6.drive.across && q6.drive.top > 1.5 && q6.drive.under < 0.35 && q6.ring > 2.2 && q6.ring < 2.9 && q6.wet[0] < -5 && q6.wet[1] < -2 && q6.wet[2] > 0,
        JSON.stringify({ kart: q6.kart, lots: q6.lots, floor: c.floor, water: c.water, dress: d, home: c.home, h: q6.home, drive: q6.drive, ring: q6.ring, wet: q6.wet })); }
    // the two bridges hold the car (js/nvboat.js solidAlong: HOME's rails and the ring road bridge's walls solid, js/nvwalls.js) and the step of
    // their edges never throws it up (js/core.js nvGround, NV_STEP; the user, 4. 11. 2026: »skoči tam, kjer smo naredili most«, before it 6-14 m
    // into the air): driven fast at a rail (60 km/h) or a wall (100 km/h), the car stays on the deck and is never much over the ground under it
    const q7 = await page.evaluate(() => { const g = __game, P = g.race.player, T = g.race.track, H = __H3, B = H.waterCourse, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      const at = (S, s) => { const A = S.A; let i = 0, j = A.length - 1; s = Math.max(A[0], Math.min(A[j], s)); while (j - i > 1) { const m = (i + j) >> 1; if (A[m] <= s) i = m; else j = m; } const u = (s - A[i]) / ((A[j] - A[i]) || 1), p = S.P[i], q = S.P[j]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
      const drive = (S, near, s0, s1, off, kmh, lo, hi) => { const v0 = kmh / 3.6, [x0, z0, h0] = at(S, s0); P.place(x0, z0, h0); P.y = P.py = P.roadY = T.ground2(x0, z0); P.vx = Math.cos(h0) * v0; P.vz = Math.sin(h0) * v0; let s = s0, side = 0, up = 0;
        for (let t = 0; t < 9 && s < s1; t += 1 / 30) { const [x, z, h] = at(S, s + 7), d = wrap(Math.atan2(z + Math.cos(h) * off - P.z, x - Math.sin(h) * off - P.x) - P.h), v = Math.hypot(P.vx, P.vz);
          g.sim(1 / 30, false, Math.max(-1, Math.min(1, d * 2.5)), v < v0 ? 1 : 0, 0); const q = near(P.x, P.z); s = q.s; if (s > lo && s < hi) side = Math.max(side, q.d); up = Math.max(up, P.y - T.ground2(P.x, P.z, P.y)); }
        return { across: s >= s1 - 1, side: +side.toFixed(2), up: +up.toFixed(2) }; };
      const C = H.boatC || {}, out = { rails: C.home && C.home.rails, walls: C.ring && C.ring.walls, home: [], ring: [] }, Hb = B && B.home, R = B && B.ring;
      if (Hb) for (const off of [3, -3]) out.home.push(drive(Hb.S, Hb.near, Hb.sa - 10, Hb.sb + 3, off, 60, Hb.sa + 1, Hb.sb - 1));
      if (R) for (const off of [5.5, -5.5]) out.ring.push(drive(R.L2, R.near, R.sc - 30, R.sc + 26, off, 100, R.sc - 8, R.sc + 8));
      P.vx = P.vz = 0; return out; });
    T.check('the bridges hold the car: HOME\'s rails and the ring road bridge\'s walls solid; driven at a rail at 60 km/h or at a wall at 100 km/h the car stays on the deck (its middle within 2.5 m of HOME\'s line, 6 m of the ring road\'s) and is never thrown up (0.5 m over HOME\'s deck at most, 1 m over the hump)',
      q7.rails >= 20 && q7.walls >= 44 && q7.home.length === 2 && q7.home.every(r => r.across && r.side <= 2.5 && r.up <= 0.5) && q7.ring.length === 2 && q7.ring.every(r => r.across && r.side <= 6 && r.up <= 1), JSON.stringify(q7));
    // the ring road's humped bridge, long and round (the user, 4. 11. 2026, Odločitve: »položnejši most«, 45 m each way, 2.4 m up): its deck
    // still about a metre up 30 m from the canal, down on the ground 45 m from it; a car held on a lane (the middle, 3 m and 5.5 m to each
    // side) over it both ways at 100, 140 and 180 km/h stays on the ground: never off it, its wheels never over the road (before, 16 m flat
    // on top and ramps of 22 m: 0.1, 0.9 and 3.2 m in the air, js/core.js: a crest throws the car up when v² × its bend is over 0.85 g)
    const q8 = await page.evaluate(() => { const g = __game, P = g.race.player, T = g.race.track, H = __H3, B = H.waterCourse, R = B && B.ring; if (!R) return null;
      const at = (s) => { const S = R.L2, A = S.A; let i = 0, j = A.length - 1; s = Math.max(A[0], Math.min(A[j], s)); while (j - i > 1) { const m = (i + j) >> 1; if (A[m] <= s) i = m; else j = m; } const u = (s - A[i]) / ((A[j] - A[i]) || 1), p = S.P[i], q = S.P[j]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
      const over = (u) => { const [x, z] = at(R.sc + u); B.off = true; const y0 = H.ground(x, z); B.off = false; return +(T.ground2(x, z) - y0).toFixed(2); };
      const out = { feet: [-45, -30, 30, 45].map(over), drives: [] };
      for (const kmh of [100, 140, 180]) for (const dir of [1, -1]) for (const off of [0, 3, -3, 5.5, -5.5]) { const v0 = kmh / 3.6; let u = -dir * 49; const [x0, z0, h0] = at(R.sc + u);
        P.place(x0 - Math.sin(h0) * off, z0 + Math.cos(h0) * off, dir > 0 ? h0 : h0 + Math.PI); P.y = P.py = P.roadY = T.ground2(P.x, P.z); P.vy = 0; P.air = 0; let fly = 0, air = 0, land = 0, lt = P.landT || 0;
        // (on the lane each step at the speed, its height its own: the physics' 1/120 s steps)
        while (dir > 0 ? u < 49 : u > -49) { const [x, z, h] = at(R.sc + u), hd = dir > 0 ? h : h + Math.PI; P.x = x - Math.sin(h) * off; P.z = z + Math.cos(h) * off; P.h = hd; P.vx = Math.cos(hd) * v0; P.vz = Math.sin(hd) * v0; P.w = 0;
          g.sim(1 / 120, false, 0, 0.3, 0); fly = Math.max(fly, P.y - P.roadY); if (P.air) air++; if ((P.landT || 0) > lt + 1e-6) land++; lt = P.landT || 0; u += dir * v0 / 120; }
        out.drives.push([kmh, off, dir, +fly.toFixed(3), air, land]); }
      P.vx = P.vz = 0; return out; });
    T.check('the ring road\'s humped bridge 45 m each way: its deck 0.8 m up or more 30 m from the canal, on the ground 45 m from it; a car held on a lane over it both ways at 100, 140 and 180 km/h never leaves the ground (its wheels never over the road)',
      q8 && q8.feet[1] > 0.8 && q8.feet[2] > 0.8 && Math.abs(q8.feet[0]) < 0.05 && Math.abs(q8.feet[3]) < 0.05 && q8.drives.length === 30 && q8.drives.every(d => d[3] < 0.005 && !d[4] && !d[5]), JSON.stringify(q8));
    // the garages' menus (js/nvmenu.js): on a coloured floor the garage's menu at the top; the driving school's to a task's START
    // (the waits below for the game's frames are 120 s, the one for the page's reload 180 s, not the 30 s and 60 s they were: in a browser without a GPU
    // a frame of the new map takes seconds and the reload some 30 s even alone on an idle machine, and more with other tests running beside it)
    const go = async (key) => { await page.evaluate((key) => { const f = NVMenu.floors().find(q => q.key === key), P = __game.race.player; P.place(f.x, f.z, f.h); P.vx = P.vz = 0; }, key); return page.waitForFunction((key) => { const s = NVMenu.state(); return s.at === key && s.open; }, key, { timeout: 120000 }).then(() => true, () => false); };
    const menu = () => page.evaluate(() => { const m = document.getElementById('nvm'), r = m && m.getBoundingClientRect(); return m ? { key: m.dataset.key, lvl: +m.dataset.lvl, title: m.querySelector('.hd b').textContent, rows: [...m.querySelectorAll('.row')].map(b => b.textContent.replace(/\s+/g, ' ').trim()), note: (m.querySelector('.note') || {}).textContent || '', go: !!m.querySelector('.go'), lv: +m.dataset.lv || 0, bar: (m.querySelector('.lv') || {}).textContent || '', next: !!m.querySelector('[data-a="lvn"]:not([disabled])'), wip: !!m.querySelector('.wip.on'), wipT: m.querySelector('.wip').textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right, W: innerWidth, H: innerHeight } : null; });
    // a tap on a button of the menu, made in the page (the click event itself: the menu's handler is a plain click listener on #nvm, js/nvmenu.js
    // onClick, and the menu has no animation). page.click waits first for the button to hold still over animation frames, then checks what is
    // under the pointer, and a frame of the new map in a browser without a GPU takes seconds: on GitHub it ran out its 30 s (run 1591). The
    // button is looked for on a timer, up to 120 s (the clock's, not a count of rounds: a round can wait for a frame), as page.click would wait for it
    const tap = (sel) => page.evaluate(async (sel) => {
      for (const t0 = Date.now(); Date.now() - t0 < 120000;) { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return; } await new Promise(r => setTimeout(r, 50)); }
      throw new Error('no button to tap: ' + sel); }, sel);
    const fl = await page.evaluate(() => NVMenu.floors().map(f => f.key));
    T.check('the garages with a menu: 12 by the road (the school, the licences, the races, the missions, multiplayer, motocross) and HOME\'s box', fl.length === 13 && ['school', 'car', 'truck', 'rally', 'circuit', 'street', 'cross', 'mx', 'multi', 'police', 'kamikaze', 'president', 'home'].every(k => fl.includes(k)), JSON.stringify(fl));
    const s0 = await go('school'), m0 = await menu();
    T.check('on the driving school\'s floor: its menu at the top, inside the screen, the three licences at level 1 with 0 / 12 tasks and their progress', s0 && m0 && m0.key === 'school' && m0.lvl === 0 && /DRIVING SCHOOL/i.test(m0.title) && m0.rows.length === 3 && /ROAD LICENCE/.test(m0.rows[0]) && /GRAVEL LICENCE/.test(m0.rows[1]) && /HILL LICENCE/.test(m0.rows[2]) && m0.rows.every(r => /level 1 · 0 \/ 12 tasks/.test(r) && /0 %/.test(r)) && m0.top >= 0 && m0.left >= 0 && m0.right <= m0.W && m0.bottom <= m0.H, JSON.stringify(m0));
    await page.waitForTimeout(3200);
    T.check('standing in the garage: no Na progo (the car is not stuck)', await page.evaluate(() => document.getElementById('btn-rescue').classList.contains('off')));
    await tap('#nvm [data-a="lic"][data-i="1"]'); const m1 = await menu();
    T.check('a tap on GRAVEL LICENCE: level 1, its three tasks (1-3 of 12), under them LEVEL 1 at 0 %, level 2 shut until 50 %', m1 && m1.lvl === 1 && m1.lv === 1 && /GRAVEL LICENCE/i.test(m1.title) && m1.rows.length === 3 && /Gravel lap/.test(m1.rows[0]) && /Gravel corner/.test(m1.rows[2]) && /LEVEL 1/.test(m1.bar) && /0 %/.test(m1.bar) && /at 50 % level 2 opens/.test(m1.bar) && !m1.next, JSON.stringify(m1 && { rows: m1.rows, bar: m1.bar, next: m1.next }));
    // (the tasks are not built yet: the places set from here) 1st 100 %, 2nd 75 %, 3rd 50 %, 4th 0 %: 2nd, 4th and one not driven: level 1 at 25 %, shut;
    // then 1st, 3rd and 4th: 50 %, level 2 open, its three new tasks
    await page.evaluate(() => { NVMenu.setPlace('m', 0, 2); NVMenu.setPlace('m', 1, 4); }); const m1a = await menu();
    await page.evaluate(() => { NVMenu.setPlace('m', 0, 1); NVMenu.setPlace('m', 1, 3); NVMenu.setPlace('m', 2, 4); }); const m1b = await menu();
    await tap('#nvm [data-a="lvn"]'); const m1c = await menu();
    T.check('the places: 2nd + 4th + one not driven = 25 %, level 2 still shut; 1st + 3rd + 4th = 50 %: level 2 opens; › shows its three tasks (4-6), the last level is the twelfth task, the exam', m1a && /25 %/.test(m1a.bar) && !m1a.next && /75 %/.test(m1a.rows[0]) && m1b && /50 %/.test(m1b.bar) && m1b.next && m1c && m1c.lv === 2 && m1c.rows.length === 3 && /Pole slalom/.test(m1c.rows[0]) && /LEVEL 2/.test(m1c.bar) && await page.evaluate(() => NVMenu.LIC.m.tasks.length === 12 && /Exam: gravel/.test(NVMenu.LIC.m.tasks[11][0])), JSON.stringify(m1c && { rows: m1c.rows, bar: m1c.bar }));
    await tap('#nvm [data-a="task"][data-i="4"]'); const m2 = await menu();
    T.check('a tap on a task: its card with START', m2 && m2.lvl === 2 && m2.go && m2.rows.length === 0, JSON.stringify(m2));
    // (the note shows 1.4 s: read at the tap itself, a frame of the new map in a browser without a GPU takes seconds)
    const tapWip = (sel) => page.evaluate((sel) => { document.querySelector(sel).click(); const w = document.querySelector('#nvm .wip'); return { wip: w.classList.contains('on'), t: w.textContent }; }, sel);
    const m3 = await page.evaluate(() => { document.querySelector('#nvm .go').click(); return new Promise(r => setTimeout(() => { const s = NVSchool.state(); NVSchool.stop(); r(s); }, 600)); });
    T.check('START: the task starts (GRAVEL LICENCE, task 5; js/nvschool.js, tests/browser/nvschool.test.mjs)', m3 && m3.l === 'm' && m3.i === 4, JSON.stringify(m3));
    await go('school'); await tap('#nvm [data-a="lic"][data-i="1"]'); const m4 = await menu(); await tap('#nvm [data-a="back"]'); const m5 = await menu();
    T.check('back: the level\'s tasks (level 2), then the licences (GRAVEL LICENCE at level 2 now)', m4 && m4.lvl === 1 && m4.lv === 2 && m5 && m5.lvl === 0 && /level 2 · 2 \/ 12 tasks/.test(m5.rows[1]), JSON.stringify([m4 && m4.lv, m5 && m5.rows[1]]));
    const s6 = await go('circuit'), m6 = await menu(), w6 = await tapWip('#nvm [data-a="wip"][data-i="2"]');
    T.check('another garage (circuit race): level 1 of its twelve races (1-3), LEVEL 1 at 0 %, level 2 shut until 50 %; a tap on one: V IZDELAVI', s6 && m6 && m6.key === 'circuit' && m6.lv === 1 && m6.rows.length === 3 && /^1 ?TUSCANY, ITALY/.test(m6.rows[0]) && /^3 ?STYRIA/.test(m6.rows[2]) && /LEVEL 1/.test(m6.bar) && /0 %/.test(m6.bar) && /at 50 % level 2 opens/.test(m6.bar) && !m6.next && w6.wip, JSON.stringify({ rows: m6 && m6.rows, bar: m6 && m6.bar, w6 }));
    // the levels of every other garage as the school's (uporabnik 3. 11.): twelve challenges, four levels of three, the next open at 50 % (places set from here)
    await page.evaluate(() => { NVMenu.setGarage('circuit', 0, 1); NVMenu.setGarage('circuit', 1, 3); }); const m6a = await menu();
    await tap('#nvm [data-a="lvn"]'); const m6b = await menu(), w6b = await tapWip('#nvm [data-a="wip"][data-i="4"]');
    const g12 = await page.evaluate(() => Object.entries(NVMenu.MENUS).filter(([k, M]) => M.items).map(([k, M]) => [k, M.items.length]));
    T.check('the garages\' levels: 1st + 3rd + one not driven = 50 %, level 2 opens; › its three races (4-6), a tap: V IZDELAVI; twelve challenges in every garage but multiplayer (three)', m6a && /50 %/.test(m6a.bar) && m6a.next && /100 %/.test(m6a.rows[0]) && m6b && m6b.lv === 2 && m6b.rows.length === 3 && /^4 ?SPA, BELGIUM/.test(m6b.rows[0]) && /LEVEL 2/.test(m6b.bar) && w6b.wip && g12.length === 11 && g12.every(([k, n]) => n === (k === 'multi' ? 3 : 12)), JSON.stringify({ a: m6a && m6a.bar, rows: m6b && m6b.rows, bar: m6b && m6b.bar, g12 }));
    const s7 = await go('home'), m7 = await menu();
    T.check('HOME\'s box: only Garaža v izdelavi (the new garage is made apart)', s7 && m7 && m7.key === 'home' && m7.rows.length === 0 && /Garaža v izdelavi/i.test(m7.note), JSON.stringify(m7));
    const vp = page.viewportSize(); await page.mouse.click(vp.width / 2, vp.height * 0.6); await page.waitForTimeout(300);
    const c0 = await page.evaluate(() => NVMenu.state());
    T.check('a tap anywhere else: the menu closes, and stays closed while the car stays on the floor', !c0.open && c0.at === 'home', JSON.stringify(c0));
    await page.evaluate(() => { const P = __game.race.player, h = window.__H3.home; P.place(h.x, h.z, h.h); P.vx = P.vz = 0; });   // (HOME, on the dirt road: no garage)
    await page.waitForFunction(() => !NVMenu.state().at, null, { timeout: 120000 });
    T.check('off the floor and back: the menu again', await go('home'));
    T.check('no errors on the way', !errors.length, errors.slice(0, 3).join(' | '));
    // back to the title: the page again (the new map changed the track's world)
    await Promise.all([page.waitForEvent('load', { timeout: 180000 }), page.evaluate(() => __game.onAction('to-title'))]);
    await ready(page);
    T.check('back to the title: the page loads again, the menu on show', await page.evaluate(() => !!document.getElementById('menu-host').shadowRoot.querySelector('#s-title')));
    await ctx.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
