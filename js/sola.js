/* Šola vožnje · vožnja skozi šolo (T1: ogrodje). One drive, no laps: the parking lot → the circuit → the town, on the hidden fictional
   track 'sola' (js/tracks/sola.js, SOLA_DEF). Started from its own card on the existing »Šola vožnje« screen (#school-list, after the four
   lessons); the exit (to-title) returns to the title screen and to the track that was there before.

   HIDDEN TRACK (def.hidden): SOLA_DEF is not in TRACK_DEFS, so it is on no list (menu, career, random choice, the tests' "all tracks", golden,
   the counts in docs). Sola.go puts it into Core.TRACKS for the drive only; Sola.drop takes it out again once the title's track is loaded back.
   The consumers that may read Core.TRACKS during the drive also skip a def with hidden: true: game.js nuTrack (the title's lists, the board, the cups),
   the quick track list and netTracks (game.js), menu.js TR, kariera.js prava, najboljse.js velja and its list, tests/lib/sim.js trackIds.

   Interfaces (for the later themes T2..T13; each lives in its own js/sola/<name>.js and registers itself once):

   Sola.add(del)   del = { id,                       a unique name ('stebricki', 'naloge-parkirisce', ...)
                           opts(o)?                  more Core.Race options for the drive (merged over the defaults; o: those so far)
                           made(race, ctx)?          the race was made (the track hooks are set): build state, place things
                           begin(race, ctx)?         the lights went out
                           step(dt, P, ctx)?         after each physics step (P: the player's car)
                           over(ctx)?                true: the drive ends now (the results: the part izid)
                           end(ctx)?                 the drive is over (once, right after over): the results show (izid)
                           holds?                    true: a part shows the end itself (izid's results): no message, no exit to the
                                                     title by itself; the player leaves by its buttons
                           stop(ctx)?                the drive was left (to-title): drop state
                           wall(x, z, y, out)?       a solid thing at (x, z): out[0], out[1] = its normal (unit, out of the thing toward the car),
                                                     out[2] = how deep the car's point is in it (m); returns true when it is in
                           surf(x, z, y)?            a surface code off the road (0 asphalt, 1 curb, 2 grass, 3 gravel, 5 makadam, 7 cobbles,
                                                     9 tall grass), or -1: not mine
                           bodies?                   solid bodies (below): turned into a wall() by Sola itself
                           tasks?                    tasks (below)
                           en?                       { 'Slovenian text': 'English' } for the part's own texts (Lang.add)
                         the world (js/world-sola.js builds it once per track load, before made()):
                           world(root, tex, api, ctx)?   build the part's own geometry into root (a THREE.Group of its own, named
                                                     'sola-<id>', already in the scene; tex: the world's textures, api: World's helpers,
                                                     api.T the track). May return { props?, frame?(cam) }: props go to world.props
                                                     (knockable things, Core: race.setProps), frame(cam) runs every frame after the
                                                     camera is set (world.dyn.afterCam), for culling by cells
                           replaces?                 ['parkirisce' | 'steza' | 'mesto']: the flat T1 asphalt of these zones is not drawn
                                                     (the part draws its own; 'parkirisce' also drops the lot's plate). The surface
                                                     the car feels stays Sola.paved unless the part has surf()
                           props?                    a list, or a function (ctx) → a list, of more props for world.props (the things
                                                     to pick up, T8): { kind, x, z, yaw?, col? } as World's props
                         heights and tilt (Sola.made collects them into track.ground2 and track.bank2; none: flat and level):
                           ground(x, z)?             the ground's height there (m), or NaN / null / undefined: not mine. The first
                                                     part with a number wins. The world uses the same (Sola.ground: groundH, camFloor)
                           bank(x, z, out)? }        a tilted surface there: set out.sl (rise per metre), out.nx, out.nz (the unit
                                                     direction it rises toward) and return true; false: not mine (js/core.js bank2)

   Solid bodies (del.bodies, or Sola.bodies(list) for any part): an array of
     { x, z, r }                    a round post or tree trunk, radius r (m)
     { x, z, hx, hz, a }            a box: centre, half sizes along its own axes (m), turned by a (rad, from +x toward +z)
   They are static (made() may fill the array; Sola.made reads it after every part's made()).

   Zones: SOLA_DEF.zones = [{ id: 'parkirisce' | 'steza' | 'mesto', from, to, hw }] — from, to: a share of the path's length (0..1),
   hw: the paved half width there (m). Sola.zone(s) → the zone at s (m along the path); ctx.zone: the player's zone now.

   Tasks (del.tasks): [{ id, zone, start(ctx), step(dt, P, ctx), done(ctx) → bool, score(ctx) → { pts, max, txt } }]
     start: when the player enters the task's zone; step: while in it, until done(); score: read by the results (izid).

   ctx = { race, track, def, zone, t (s since the lights), parts (by id), state (each part's own: ctx.state[del.id]) }

   Sola.info() → { calls, verts } of the last frame drawn (all its passes: draw calls, vertices as tests/golden/perf.json counts them:
     3 × triangles + 2 × lines + points), for the per-zone perf tests. The first call starts the count (it takes renderer.info off its
     own reset for the drive and puts it back at stop); { calls: 0, verts: 0 } until a frame has been drawn, and off a drive.

   Driving: the player drives the car (keyboard, controller, touch: Input, as in every race); nothing drives it for them. The autopilot
   is only the tests' (__game.sim(sec, true)).

   English: the texts of js/sola.js are in js/lang.js (EN); a part brings its own with del.en (Lang.add, at Sola.add time). */
(function (g) {
  const DEF = g.SOLA_DEF;
  const parts = [], byId = {};
  let B = null, cur = null, back = null, mask = null, rp = false;   // (rp: a recording of the drive is open, not the drive)
  const ctx = { race: null, track: null, def: DEF, zone: null, t: 0, parts: byId, state: {} };
  const tr = (s, ...a) => (g.Lang ? g.Lang.tr(s, ...a) : s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const each = (fn, ...a) => { for (const p of parts) if (typeof p[fn] === 'function') { try { p[fn](...a); } catch (e) { if (g.console) console.error('Sola.' + fn + ' (' + p.id + '):', e); } } };

  function add(del) {
    if (!del || !del.id || byId[del.id]) return false;
    parts.push(del); byId[del.id] = del; ctx.state[del.id] = ctx.state[del.id] || {};
    if (del.en && g.Lang && g.Lang.add) g.Lang.add(del.en);
    return true;
  }

  // the zone at s (m along the path)
  function zone(s, T) {
    const Z = DEF.zones, f = T && T.len ? s / T.len : 0;
    for (const z of Z) if (f < z.to) return z;
    return Z[Z.length - 1];
  }

  // the paved ground: a 1 m raster of the zones' ribbons along the path and the parking lot's plate (the same shapes js/world-sola.js draws)
  const MAR = 20;
  function plate(T) {   // the parking lot: the box round its part of the path, 6 m more on each side
    const n = Math.max(2, Math.round(T.N * DEF.zones[0].to)); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    return [x0 - 6, x1 + 6, z0 - 6, z1 + 6];
  }
  function bbox(T) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    return [Math.floor(x0 - MAR), Math.ceil(x1 + MAR), Math.floor(z0 - MAR), Math.ceil(z1 + MAR)];
  }
  function hwAt(T, i) { return zone(i / Math.max(1, T.N - 1) * T.len, T).hw; }
  function buildMask(T) {
    const bb = bbox(T), W = bb[1] - bb[0], H = bb[3] - bb[2], m = new Uint8Array(W * H), P = plate(T);
    const set = (x, z) => { const ix = Math.floor(x - bb[0]), iz = Math.floor(z - bb[2]); if (ix >= 0 && iz >= 0 && ix < W && iz < H) m[iz * W + ix] = 1; };
    for (let i = 0; i < T.N; i++) {
      const hw = hwAt(T, i), r = Math.ceil(hw);
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dz * dz <= hw * hw) set(T.px[i] + dx, T.pz[i] + dz);
    }
    for (let z = P[2]; z <= P[3]; z++) for (let x = P[0]; x <= P[1]; x++) set(x, z);
    return { bb, W, H, m, plate: P };
  }
  function paved(x, z) {
    if (!mask) return false;
    const ix = Math.floor(x - mask.bb[0]), iz = Math.floor(z - mask.bb[2]);
    return ix >= 0 && iz >= 0 && ix < mask.W && iz < mask.H && mask.m[iz * mask.W + ix] === 1;
  }

  // the solid bodies → one wall test (round posts and turned boxes)
  let bodies = [];
  function bodyWall(b, x, z, out) {
    if (b.r != null) {
      const dx = x - b.x, dz = z - b.z, d2 = dx * dx + dz * dz; if (d2 >= b.r * b.r) return false;
      const d = Math.sqrt(d2) || 1e-6; out[0] = dx / d; out[1] = dz / d; out[2] = b.r - d; return true;
    }
    const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c;
    const pu = b.hx - Math.abs(u), pv = b.hz - Math.abs(v); if (pu <= 0 || pv <= 0) return false;
    if (pu < pv) { const k = u < 0 ? -1 : 1; out[0] = c * k; out[1] = s * k; out[2] = pu; } else { const k = v < 0 ? -1 : 1; out[0] = -s * k; out[1] = c * k; out[2] = pv; }
    return true;
  }
  function wall(x, z, y, out) {
    for (const b of bodies) if (bodyWall(b, x, z, out)) return true;
    for (const p of parts) if (typeof p.wall === 'function' && p.wall(x, z, y, out)) return true;
    return false;
  }
  function surf(x, z, y) {
    for (const p of parts) if (typeof p.surf === 'function') { const v = p.surf(x, z, y); if (v >= 0) return v; }
    return paved(x, z) ? 0 : 2;
  }

  // heights and tilt from the parts (none: flat and level)
  function ground(x, z) {
    for (const p of parts) if (typeof p.ground === 'function') { const h = p.ground(x, z); if (h != null && isFinite(h)) return h; }
    return 0;
  }
  function bank(x, z, out) {
    for (const p of parts) if (typeof p.bank === 'function' && p.bank(x, z, out)) return out;
    out.sl = 0; out.nx = 0; out.nz = 0; return out;
  }

  // the parts' world (js/world-sola.js): their groups, props and per-frame hooks
  let frames = [], cnt = null;
  const last = { calls: 0, verts: 0 };
  function replaced() {
    const r = new Set();
    for (const p of parts) if (Array.isArray(p.replaces)) for (const id of p.replaces) r.add(id);
    return r;
  }
  function world(root, tex, wapi) {
    frames = []; const props = [];
    if (wapi && wapi.T) { ctx.track = ctx.track || wapi.T; }
    for (const p of parts) {
      if (typeof p.world === 'function' && typeof THREE !== 'undefined') {
        const grp = new THREE.Group(); grp.name = 'sola-' + p.id; root.add(grp);
        try {
          const o = p.world(grp, tex, wapi, ctx);
          if (o && Array.isArray(o.props)) for (const b of o.props) props.push(b);
          if (o && typeof o.frame === 'function') frames.push({ id: p.id, fn: o.frame });
        } catch (e) { if (g.console) console.error('Sola.world (' + p.id + '):', e); }
      }
      if (p.props) {
        try { const L = typeof p.props === 'function' ? p.props(ctx) : p.props; if (Array.isArray(L)) for (const b of L) props.push(b); }
        catch (e) { if (g.console) console.error('Sola.props (' + p.id + '):', e); }
      }
    }
    return { props, frames: frames.length };
  }
  function frame(cam) {
    if (cnt) {   // (Sola.info: what the frame before this one drew, all its passes)
      const R = cnt.I.render; last.calls = R.calls; last.verts = 3 * R.triangles + 2 * (R.lines || 0) + (R.points || 0); cnt.I.reset();
    }
    for (const f of frames) { try { f.fn(cam); } catch (e) { if (g.console) console.error('Sola.frame (' + f.id + '):', e); } }
  }
  function info() {
    if (!cnt && cur && typeof Render !== 'undefined' && Render.info) { const I = Render.info(); if (I) { cnt = { I, ar: I.autoReset }; I.autoReset = false; I.reset(); } }
    return { calls: last.calls, verts: last.verts };
  }
  function uncount() { if (cnt) { cnt.I.autoReset = cnt.ar; cnt = null; } last.calls = last.verts = 0; }

  // the game's side (js/game.js, once: next to Missions and Zabava)
  const api = {
    DEF, add, zone, paved, parts, ctx, ground, bank, replaced, world, frame, info,
    get cur() { return cur; },
    get mask() { if (!mask && cur && cur.track) mask = buildMask(cur.track); return mask; },
    geom(T) { return buildMask(T); },   // (js/world-sola.js: the plate and the raster for the world's asphalt, without a drive)
    bodies(list) { if (Array.isArray(list)) bodies = bodies.concat(list); return bodies; },
    init(bridge) { B = bridge; },
    card() {   // the card on the »Šola vožnje« screen (after the four lessons)
      return '<div class="sola-card"><img class="sola-pic" src="assets/tracks/sola.webp" alt="" loading="lazy" decoding="async"><div class="sola-h"><b>' + esc(tr('Vožnja skozi šolo')) + '</b></div>' +
        '<p>' + esc(tr('Ena vožnja brez krogov: parkirišče, dirkališče in mesto.')) + '</p>' +
        '<p class="sola-t">' + esc(tr('Parkirišče · steza · mesto')) + '</p>' +
        '<button class="btn mini primary" data-act="sola-go">' + esc(tr('Začni')) + '</button></div>';
    },
    go(prevId) {   // the card's button: the hidden track into Core.TRACKS for this drive, then the drive
      if (!B || !DEF || typeof Core === 'undefined') return false;
      if (!Core.TRACKS.some((d) => d.id === DEF.id)) Core.TRACKS.push(DEF);
      if (!cur && prevId && prevId !== DEF.id) back = prevId;
      cur = { track: null, race: null, done: false, t: 0 };
      rp = false; B.start(DEF.id);
      return true;
    },
    opts() { const o = {}; each('opts', o); return o; },
    // a recording of the drive opened (js/game.js rrpOpen: Zadnji posnetki, Odpri posnetek): the hidden track into Core.TRACKS while it is
    // open; prevId: the track to load back after it. The track's def, or null when id is another track. No drive: no tasks, no HUD
    posnetek(id, prevId) {
      if (!DEF || id !== DEF.id || cur || typeof Core === 'undefined') return null;
      if (!Core.TRACKS.some((d) => d.id === DEF.id)) Core.TRACKS.push(DEF);
      if (prevId && prevId !== DEF.id) back = prevId;
      rp = true; return DEF;
    },
    made(race) {
      if (!(cur || rp) || !race || !race.track || race.track.def.id !== DEF.id) return;
      const T = race.track; mask = null; bodies = [];
      if (cur) { cur.track = T; cur.race = race; cur.done = false; cur.t = 0; Object.assign(ctx, { race, track: T, zone: DEF.zones[0], t: 0 }); }
      const M = mask = buildMask(T);
      T.free = [M.bb[0], M.bb[1], M.bb[2], M.bb[3]];   // (the map's edge: the path's box and 20 m round it)
      const gp = parts.some((p) => typeof p.ground === 'function'), bp = parts.some((p) => typeof p.bank === 'function');
      T.ground2 = gp ? (x, z) => ground(x, z) : () => 0;   // (flat unless a part has ground())
      T.bank2 = bp ? bank : (x, z, out) => { out.sl = 0; out.nx = 0; out.nz = 0; return out; };   // (level unless a part has bank())
      T.surf2 = surf;
      T.wall2 = wall;
      if (!cur) return;   // (a recording: the ground and its surface only)
      each('made', race, ctx);
      for (const p of parts) if (Array.isArray(p.bodies)) bodies = bodies.concat(p.bodies);   // (after every part's made(): it may fill its list)
    },
    begin(race) { if (cur) { cur.t = 0; each('begin', race, ctx); } },
    step(dt, P) {
      if (!cur || !cur.race || !P) return;
      cur.t += dt; ctx.t = cur.t; ctx.zone = zone(P.q ? P.q.s : 0, cur.track);
      each('step', dt, P, ctx);
    },
    over() {   // true once: the drive is over (the player past the town's end, or a part says so); the exit to the title follows
      if (!cur || !cur.race || cur.done) return false;
      let end = !!(cur.race.player && cur.race.player.finished);
      for (const p of parts) if (typeof p.over === 'function' && p.over(ctx)) end = true;
      if (!end) return false;
      cur.done = true;
      each('end', ctx);
      if (parts.some((p) => p.holds)) return true;   // (a part shows the results and waits for its buttons)
      if (B && B.msg) B.msg(tr('Vožnja skozi šolo je končana.'), '', 2.5);
      setTimeout(() => { if (cur && cur.done && B) B.act('to-title'); }, 2600);
      return true;
    },
    stop() {   // (to-title) → the track to load back for the title, or null when neither the drive nor its recording was on
      if (!cur && !rp) return null;
      each('stop', ctx);
      const b = back; cur = null; rp = false; back = null; mask = null; bodies = []; frames = []; uncount();
      Object.assign(ctx, { race: null, track: null, zone: null, t: 0 });
      return b || (typeof Core !== 'undefined' && Core.TRACKS.find((d) => !d.hidden && !d.test && !d.pending) || {}).id || null;
    },
    drop() {   // the hidden track out of Core.TRACKS again (once the title's track is loaded back)
      if (typeof Core === 'undefined' || cur || rp) return;
      const i = Core.TRACKS.findIndex((d) => d.id === DEF.id); if (i >= 0) Core.TRACKS.splice(i, 1);
    },
  };
  g.Sola = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
