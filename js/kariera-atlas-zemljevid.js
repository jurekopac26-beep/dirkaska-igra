/* Career Atlas, the map (docs/kariera-atlas.md, PR #1554; O-27-4): the world of js/kariera-atlas-svet.js (AtlasSvet) seen from above, the
   18 places as capsules (an icon on the left, the name, one line under it; the F1 style of 26. 11.), the head: the stars to the next stage
   and the coins. A drag moves the view inside the world's bounds; a tap on a capsule: its events (a category or a stage), or its own action
   (MenuAtlas.on(id, fn): the truck depot, P520), else »In development«. Opened by MenuDolina.open (js/kariera-dolina.js)
   with the same o; window.MenuAtlas = { open, close, back, isOpen, root, _R, on, blizu, PRAGI, PRVENSTVA }. A tap on a place with a diorama: its
   close view behind the list (js/kariera-atlas-blizu.js, loaded at the first such tap; step 3). 8 draw calls, ~210 thousand
   vertices drawn (_R().verts, every instance), ~45 thousand in the geometries (_R().geo, each once); drawn only while something moves */
(function () {
  'use strict';
  /* ---- the open choices (the coordination's page of questions): each one line ---- */
  const PRAGI = null;          // Matej 9. 12. ob 12.20: 9/20/33/46 (null = the game's own, js/kariera.js PRAG). the stages' stars on the map
  const PRVENSTVA = [5, 6, 7]; // Matej 5. 12. in 9. 12.: 5/6/7. the races of a stage's championships (step 3): [5, 6, 7] one more each, or [5] five in each

  const calmQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, calm = () => !!(calmQ && calmQ.matches);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const VMAX = 60;   // (the fastest glide after a drag: the map's width, 60 units, in a second)
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');
  const enName = (x) => (x && x.en && (x.en.name || (typeof x.en === 'string' ? x.en : ''))) || (x && x.name) || '';

  /* ---- the icons (white on the capsule's coloured circle) ---- */
  const P = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="#fff"/></svg>';
  const IC = {
    flag: P('M6 3h2v18H6zM9 4h10l-2.5 4L19 12H9z'), road: P('M10 3h4l5 18h-5l-.5-4h-3l-.5 4H5zm1 5v4h2V8z'), city: P('M3 21V9h5V4h7v7h6v10zm3-9v2h2v-2zm6-5v2h2V7zm0 4v2h2v-2zm5 2v2h2v-2z'),
    wheel: P('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'), lock: P('M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10zm2 0h6V8a3 3 0 0 0-6 0z'),
    star: P('M12 2l3 7 7 .6-5.3 4.7L18.3 22 12 18l-6.3 4 1.6-7.7L2 9.6 9 9z'), cup: P('M6 3h12v3h3v3a4 4 0 0 1-4 4 6 6 0 0 1-4 3v3h4v2H7v-2h4v-3a6 6 0 0 1-4-3 4 4 0 0 1-4-4V6h3zm12 5v3a2 2 0 0 0 1-2V8zM6 8H5v1a2 2 0 0 0 1 2z'),
    shield: P('M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z'), cap: P('M12 4 1 9l11 5 9-4v6h2V9zM6 13v4c2 2 10 2 12 0v-4l-6 3z'),
    cal: P('M5 4h2V2h2v2h6V2h2v2h2v17H5zm2 6v9h10v-9z'), truck: P('M2 6h12v9h1V9h4l3 4v4h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H2z'), train: P('M7 2h10a3 3 0 0 1 3 3v10a3 3 0 0 1-2 3l2 3h-2l-2-2H8l-2 2H4l2-3a3 3 0 0 1-2-3V5a3 3 0 0 1 3-3zm-1 4v5h12V6zm2 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'),
    car: P('M5 11l2-5h10l2 5h2v6h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3v-6zm3-3-1 3h10l-1-3z'), home: P('M12 3l10 8h-3v10H5V11H2zm-2 12v4h4v-4z'), tag: P('M3 3h9l9 9-9 9-9-9zm4 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'),
  };
  // the 18 capsules (the plan's picture): w: what it holds (a category of events, a stage, or its own place); c: the icon's colour
  const CAPS = [
    { id: 'openroads', name: 'OPEN ROADS', w: 'kat', i: 'road', c: '#2f9c5a' }, { id: 'circuit', name: 'CIRCUIT', w: 'kat', i: 'flag', c: '#d8343a' },
    { id: 'street', name: 'STREET RACE', w: 'kat', i: 'city', c: '#e07a1c' }, { id: 'rally', name: 'RALLY', w: 'kat', i: 'wheel', c: '#b88a2a' },
    { id: 'club', name: 'CLUB', w: 'st', n: 2, i: 'star', c: '#3d7fd6' }, { id: 'national', name: 'NATIONAL', w: 'st', n: 3, i: 'star', c: '#3d7fd6' },
    { id: 'elite', name: 'ELITE', w: 'st', n: 4, i: 'star', c: '#3d7fd6' }, { id: 'atlascup', name: 'ATLAS CUP', w: 'st', n: 5, i: 'cup', c: '#3d7fd6' },
    { id: 'police', name: 'POLICE', i: 'shield', c: '#2a5ad0', sub: '★ 0/24' }, { id: 'school', name: 'SCHOOL', i: 'cap', c: '#1e9e8e', sub: '★ 0/12' },
    { id: 'raceweek', name: 'RACE OF THE WEEK', i: 'cal', c: '#7a4fd0' },
    { id: 'trophies', name: 'TROPHIES', i: 'cup', c: '#c9a21e' }, { id: 'truck', name: 'TRUCK DEPOT', i: 'truck', c: '#c4562a', sub: '★ 0/18' },
    { id: 'train', name: 'TRAIN', i: 'train', c: '#1f8fb0', sub: 'In development' }, { id: 'guestcars', name: 'GUEST CARS', i: 'car', c: '#4a6a8a' },
    { id: 'garage', name: 'GARAGE', i: 'home', c: '#4a6a8a' }, { id: 'dealer', name: 'DEALER', i: 'tag', c: '#3a6fb0', g: 1 },
  ];
  const acts = {};   // (MenuAtlas.on: a place's own action)

  let el = null, R = null, o = null, W = 1, H = 1;
  const PK = ((v) => /^([abc]|n[23]?)$/.test(v) ? v : '')((/[?&]atlas-pokoncno=(\w+)/.exec(typeof location === 'object' && location.search || '') || [0, 'n3'])[1]);   // (the upright phone: n3 by default (16. 12.); the other proposals behind this URL parameter, =0 the earlier upright view; lying nothing changes)
  const PIN = { rally: 21, openroads: 62, trophies: 24, atlascup: 112, elite: 40, guestcars: 44, train: 16, circuit: 67, raceweek: 138, national: 11, street: 16, school: 41, garage: 37, police: 44, club: 187, dealer: 61, truck: 27 };   // (the pins' lengths in the plan, px at 1080)

  const OFS = { openroads: [-63, 71], street: [0, 21], truck: [0, -18] };   // (the plan: these two pins stand on the road by the building, not on its roof; the depot's on its roof's far edge, its capsule clear of the hall; px at 1080)
  const DX = { rally: 9, openroads: -90, elite: -67, guestcars: -86, circuit: -74, raceweek: -75, national: -103, street: -91, police: -65, garage: 17, truck: -99, dealer: -18 };   // (the plan: this capsule's pin under its middle, clear of the head)
  function stages() { return (o.view.atlas.stopnje || []); }
  function prag(s) { return PRAGI ? (PRAGI[s.n - 1] | 0) : (s.prag | 0); }
  function evsOf(cap) {
    const st = stages(), all = []; st.forEach(s => (s.dogodki || s.pokali || []).forEach(e => all.push(e)));
    if (cap.w === 'st') { const s = st[cap.n - 1]; return s ? (s.dogodki || s.pokali || []) : []; }
    if (cap.w !== 'kat') return [];
    const defs = (typeof Core !== 'undefined' && Core.TRACKS) || [];   // (Core: a script's const, not on window)
    return all.filter(e => window.AtlasSvet.kategorija(e, defs) === cap.id);
  }
  function subOf(cap) {
    if (cap.w === 'st') { const s = stages()[cap.n - 1]; if (!s) return ''; return s.odprta ? '★ ' + (s.zvezdice | 0) + '/' + (s.max | 0) : 'Opens at ' + prag(s) + ' ★'; }
    if (cap.w === 'kat') { const ev = evsOf(cap); return '★ ' + ev.reduce((a, e) => a + (e.zvezdice | 0), 0) + '/' + ev.length * 3; }
    const a = o.view.atlas || {};
    if (cap.id === 'garage') { const n = a.avti | 0; return n + (n === 1 ? ' car' : ' cars'); }
    if (cap.id === 'raceweek') { const d = (8 - new Date().getDay()) % 7 || 7; return 'Ends in ' + d + ' d'; }   // (the week ends on Sunday night)
    if (cap.id === 'truck') { const d = o.view.mesta && o.view.mesta.depo; if (d) return '★ ' + (d.zvezdice | 0) + '/' + (d.max | 0); }   // (#1573: the depot's stars, KarieraMesta.depoView)
    if (cap.id === 'trophies') return 'Grows at ' + (Math.floor((a.zvezdice | 0) / 20) + 1) * 20 + ' ★';
    if (cap.id === 'guestcars') { const s = stages()[1]; return s && !s.odprta ? 'Opens at ' + prag(s) + ' ★' : 'Open'; }   // (with the CLUB stage)
    if (cap.id === 'dealer') { const M = (typeof Core !== 'undefined' && (Core.MODELS || Core.CARS)) || window.CARS || [], n = M.filter(m => !m.retired).length; return n ? n + ' cars' : ''; }
    return cap.sub || '';
  }
  function headHtml() {
    const v = o.view, a = v.atlas, z = a.zvezdice | 0, nxt = stages().find(s => !s.odprta), cur = stages()[(v.stopnja | 1) - 1];
    const need = nxt ? prag(nxt) : 0, w = nxt ? clamp(need ? z / need : 1, 0, 1) : 1;
    return '<button type="button" class="zem-sq zem-back atl-back" data-close aria-label="Back"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div class="atl-title"><b>CAREER</b><small>' + esc(enName(cur).toUpperCase()) + '</small></div>' +
      '<div class="atl-head"><div class="atl-z"><span>' + (nxt ? '<i>★ ' + z + '/' + need + '</i> <small>to</small> ' + esc(enName(nxt).toUpperCase()) : '<i>★ ' + z + '</i> <small>· every stage open</small>') + '</span>' +
      '<div class="atl-bar"><b style="width:' + Math.round(w * 100) + '%"></b></div></div><div class="atl-coins"><i></i>' + fmt(v.money) + '</div></div>';
  }
  // the NEXT capsule (yellow border): the first category with an event not yet won 3 ★, else the next stage; in the plan OPEN ROADS
  function NEXT() {
    for (const id of ['openroads', 'circuit', 'street', 'rally']) { const ev = evsOf(CAPS.find(c => c.id === id)); if (ev.some(e => e.stanje !== 'zaklenjen' && (e.zvezdice | 0) < 3)) return id; }
    return 'openroads';   // (no events yet: the plan's NEXT)
  }
  function capHtml(c) {
    const lk = c.w === 'st' && !(stages()[c.n - 1] || {}).odprta;
    const nx = c.id === NEXT();
    return '<button type="button" class="atl-cap' + (lk ? ' lk' : '') + (nx ? ' nx' : '') + (c.g ? ' gr' : '') + '" style="--c:' + c.c + '" data-cap="' + c.id + '" aria-label="' + esc(c.name + ', ' + subOf(c)) + '"><em style="background:' + (lk ? '#5b6678' : c.c) + '">' + IC[lk ? 'lock' : c.i] + '</em>' +
      '<span><b>' + esc(c.name) + '</b><small>' + esc(subOf(c)) + '</small></span>' + (nx ? '<i class="atl-nx">NEXT</i>' : '') + '</button>';
  }
  // the window of a place's events: the cards, a cup's own view (js/kariera-atlas-dogodki.js; 16. 12.)
  const allEv = () => { const all = []; stages().forEach(s => (s.dogodki || s.pokali || []).forEach(e => all.push(e))); return all; };
  const capD = (c) => ({ id: c.id, name: c.name, c: c.c, icon: IC[c.i] });
  function listHtml(c) {
    return window.AtlasDogodki.html(capD(c), evsOf(c), allEv(), subOf(c), c.w === 'st' ? 'Opens at ' + prag(stages()[c.n - 1] || {}) + ' ★' : 'In development');
  }
  function cupView(id) {   // (a cup's card: its races and cars in the same window; back: the place's cards again)
    const l = R && R.over && R.over.querySelector('.atl-list'), c = R && R.cap, all = allEv(), e = all.find(x => x.id === id);
    if (!l || !c) return;
    if (e) { l.classList.add('cup'); l.innerHTML = window.AtlasDogodki.cup(e, all, capD(c)); l.scrollTop = 0; }
    else { const d = document.createElement('div'); d.innerHTML = listHtml(c); l.classList.remove('cup'); l.innerHTML = d.firstChild.innerHTML; }
  }

  function build(T3) {
    const e = el = document.createElement('div');
    e.className = 'dol atl'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Career: the map');
    e.innerHTML = '<canvas aria-hidden="true"></canvas><div class="atl-caps">' + CAPS.map(capHtml).join('') + '</div><div class="atl-ui">' + headHtml() + '</div>';
    o.root.appendChild(e);
    const pk = PK && innerWidth < innerHeight ? PK : '';
    if (pk) { e.classList.add('atl-pk-' + pk); if (pk === 'b') e.insertAdjacentHTML('beforeend', '<div class="atl-pkl">' + CAPS.map(c => '<button type="button" data-pk="' + c.id + '" style="--c:' + c.c + '"><b>' + c.name + '</b><span>' + (c.id === NEXT() ? 'NEXT' : '') + '</span></button>').join('') + '</div>'); }
    const cv = e.querySelector('canvas');
    R = { port: innerWidth < innerHeight, cv, cx: 0, cz: 0, vx: 0, vz: 0, drag: null, over: null, near: null, raf: 0, last: 0, frames: 0, verts: 0, v3: new T3.Vector3(), pk };
    // (no MSAA on a phone (a coarse pointer): there it cost a quarter of the map's frame and main's phone limit went red, 15. 12.; the computer keeps it)
    const fon = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    const r = R.r = new T3.WebGLRenderer({ canvas: cv, antialias: !fon, alpha: true });
    // (the phone limit, 14. 12.: the map at the race's own resolution, Render's pixel ratio by the player's quality (Normalna 1×, Visoka the screen's up to 2×);
    // at 2× on a phone it drew 4× the race's pixels and took as long as the heaviest race frame, tests/browser/atlas-telefon.test.mjs)
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));   // (the map is drawn on demand, some 15 calls: the screen's own pixels, to 2, whatever the race's resolution) r.setClearColor(0x000000, 0);
    {   // the filmic tones: ACES, then the plan's deeper tones (the darks a little deeper, not more coloured; the middle's contrast and the colour ACES takes there given back)
      const SC = T3.ShaderChunk, K0 = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
      SC.tonemapping_pars_fragment = SC.tonemapping_pars_fragment.replace(K0, 'vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); c = mix( c, c * c * ( 3. - 2. * c ), .2 ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); return clamp( mix( vec3( l ), c, mix( .92, 1.2, smoothstep( .08, .32, l ) ) ), 0., 1. ); }');
      r.toneMapping = T3.CustomToneMapping; r.toneMappingExposure = .95;
    }
    const scene = R.scene = new T3.Scene(); scene.fog = new T3.Fog(0x586a7c, 250, 640);
    scene.add(new T3.HemisphereLight(0xe6ecf4, 0x6c7566, .8));
    const sun = new T3.DirectionalLight(0xfff0dc, .68); sun.position.set(-78, 50, 37); scene.add(sun);
    const w = window.AtlasSvet.build(T3, scene); R.verts = w.verts + (w.sij ? w.sij(NEXT()) : 0); R.sij = w.sij; R.geo = w.geo; R.bounds = w.bounds; R.dio = w.dio; R.hAt = w.hAt; R.nt = 0; R.pose = null; R.leave = null; R.sun = [sun.position.x, sun.position.y, sun.position.z];
    if (pk === 'n') warpN(T3, scene, w);
    W = Math.max(1, e.clientWidth); H = Math.max(1, e.clientHeight * (pk === 'b' ? .5 : 1)); r.setSize(W, H, false);
    R.cam = new T3.PerspectiveCamera(window.AtlasSvet.CAM.fov, W / H, 1, 900);
    R.marks = CAPS.map(c => ({ c, pl: plOf(c.id), el: e.querySelector('[data-cap="' + c.id + '"]') })).filter(m => m.pl && m.el);
    if (pk === 'a') { const m = R.marks.find(m => m.c.id === NEXT()); if (m) setC(m.pl.top.x, m.pl.top.z + 8); }   // (proposal a: the view starts at NEXT)
    e.addEventListener('click', onClick);
    if (pk === 'n3') { scene.fog.near = 625; scene.fog.far = 1600; R.cam.far = 2000; }   /* (n3: the landscape camera on an upright screen sees deeper, the fog behind the whole valley) */
    if (pk === 'n' || pk === 'n2') { R.fitN = fitN(T3); const fg = pk === 'n2' ? [3, 6, 3] : [0, 0, 0]; scene.fog.near = R.fitN.d * (1 + fg[0]) + 40; scene.fog.far = R.fitN.d * (1 + fg[1]) + 420; R.cam.far = R.fitN.d * (1 + fg[2]) + 700;   /* (n2, shallow: the mountains at the back stay clear) */ if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (R && R.pk[0] === 'n') kick(); }); }   // (proposal n: the whole world turned on its side, every place in the picture; no dragging)
    cv.addEventListener('pointerdown', (ev) => { if (R.pk[0] === 'n' || R.near || R.leave || R.nt) return; R.drag = { x: ev.clientX, y: ev.clientY, cx: R.cx, cz: R.cz, t: performance.now(), px: ev.clientX, py: ev.clientY }; R.vx = R.vz = 0; });
    R.onMove = (ev) => {
      const d = R && R.drag; if (!d) return;
      const C = window.AtlasSvet.CAM, k = 2 * C.dist * Math.tan(C.fov / 2 * Math.PI / 180) / H, now = performance.now(), dt = Math.max(16, now - d.t);   // (a frame at least: pointer moves 1 ms apart gave thousands of units a second)
      R.vx = clamp(-(ev.clientX - d.px) * k / dt * 1000, -VMAX, VMAX); R.vz = clamp(-(ev.clientY - d.py) * k * 1.4 / dt * 1000, -VMAX, VMAX); d.px = ev.clientX; d.py = ev.clientY; d.t = now;
      setC(d.cx - (ev.clientX - d.x) * k, d.cz - (ev.clientY - d.y) * k * 1.4); kick();
    };
    R.onUp = () => { if (R && R.drag) { R.drag = null; if (calm()) R.vx = R.vz = 0; kick(); } };
    R.onSize = () => { if (!el || !R) return; W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight * (R.pk === 'b' ? .5 : 1)); R.r.setSize(W, H, false); if ((R.pk === 'n' || R.pk === 'n2')) R.fitN = fitN(window.THREE); kick(); if ((innerWidth < innerHeight) !== R.port) flip(); };
    R.onKey = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); back(); } };
    addEventListener('pointermove', R.onMove); addEventListener('pointerup', R.onUp); addEventListener('pointercancel', R.onUp); addEventListener('resize', R.onSize);
    document.addEventListener('keydown', R.onKey, true);
    requestAnimationFrame(() => { if (el === e) e.classList.add('on'); });
    kick();
  }
  function setC(x, z) { const b = R.bounds; R.cx = clamp(x, b.x0, b.x1); R.cz = clamp(z, b.z0, b.z1); if (R.cx !== x) R.vx = 0; if (R.cz !== z) R.vz = 0; }   // (at the edge the glide stops)

  /* ---- the picture: the camera over the land, the capsules where their places are ---- */
  function kick() { if (R && !R.raf) { R.last = performance.now(); R.raf = requestAnimationFrame(frame); } }
  function frame(now) {
    if (!R) return;
    R.raf = 0;
    const inf = R.r.info; inf.autoReset = false; inf.reset();   // (all a frame draws counted: the close view's frame is several renders)
    step(now);
    R.calls = inf.render.calls; R.tris = inf.render.triangles; inf.autoReset = true;
  }
  function step(now) {
    const dt = Math.min(.5, Math.max(0, (now - R.last) / 1000)); R.last = now;   // (the real time: on a slow machine the glide ends as soon, in fewer frames)
    let moving = false;
    if (!R.drag && !R.near && !R.nt && (Math.abs(R.vx) > .05 || Math.abs(R.vz) > .05)) {
      const f = Math.exp(-dt * 4.5), g = (1 - f) / 4.5;   // (the exact way of a speed fading by e^-4.5t)
      setC(R.cx + R.vx * g, R.cz + R.vz * g); R.vx *= f; R.vz *= f; moving = Math.abs(R.vx) > .05 || Math.abs(R.vz) > .05;
      if (!moving) R.vx = R.vz = 0;
    }
    /* the close view, on the map itself (P838, 16. 12.): the camera goes to the place (R.nt 0 → 1, R.pose), there the place's diorama
       (js/kariera-atlas-blizu.js, built at the tap) dissolves in over the map's own small element (n.f), averaged over its frames; at the close
       it dissolves out (R.leave), is gone, and the camera returns */
    const n = R.near, lv = R.leave, df = Math.min(dt, .05);
    if (lv) {
      lv.f -= df / .25;
      if (lv.f > 0) { lv.draw(R.r, W, H, lv.box, lv.under, ease(lv.f)); R.frames++; kick(); return; }
      dropLeave();
    }
    if (n && R.nt < 1) { n.fit(W, H, nearBox()); R.pose = poseOf(n); }   // (the list beside it may still be laid out: the goal each frame)
    const goal = n ? 1 : 0;
    if (R.nt !== goal) { R.nt = clamp(R.nt + (goal ? dt : -dt) / ZOOM, 0, 1); moving = true; }
    if (n && R.nt === 1) {
      n.f = Math.min(1, n.f + df / .35); n.box = nearBox(); n.shown = true;
      const more = n.draw(R.r, W, H, n.box, n.under, ease(n.f));
      R.frames++; if (more || n.f < 1) kick();
      return;
    }
    if (!n && R.nt === 0) R.pose = null;
    place();
    R.r.render(R.scene, R.cam); R.frames++;
    if (moving) kick();
  }
  const ZOOM = .7, ease = (t) => t * t * (3 - 2 * t);
  const poseOf = (n) => ({ pos: n.cam.position.clone(), quat: n.cam.quaternion.clone(), ox: n.cam.view ? n.cam.view.offsetX : 0, oy: n.cam.view ? n.cam.view.offsetY : 0, D: n.D });
  function dropLeave() { if (!R || !R.leave) return; hideDio(null, false); R.leave.dispose(); R.leave = null; if (!R.near) R.r.shadowMap.enabled = false; }
  /* the map's own element of a place out of the picture while its diorama stands there: the places are one mesh, each a run of its
     indices (js/kariera-atlas-elementi.js builds them in a row); the mesh drawn as the two runs round it */
  function hideDio(id, on) {
    const d = R.dio; if (!d || !d.mesh) return;
    const g = d.mesh.geometry;
    if (R.dioMat) { g.clearGroups(); d.mesh.material = R.dioMat; R.dioMat = null; }
    if (!on || !id || !d.info || !d.info[id]) return;
    let v0 = 0; for (const k in d.info) { if (k === id) break; v0 += d.info[k].verts; }
    const v1 = v0 + d.info[id].verts, I = g.index.array; let a = -1, b = -1, c = 0;
    for (let p = 0; p < I.length; p++) { const v = I[p]; if (v >= v0 && v < v1) { if (a < 0) a = p; b = p; c++; } }
    if (a < 0 || c !== b - a + 1) return;   // (not one run: it stays, under the diorama)
    R.dioMat = d.mesh.material; if (a > 0) g.addGroup(0, a, 0); if (b + 1 < I.length) g.addGroup(b + 1, I.length - b - 1, 0); d.mesh.material = [R.dioMat];
  }
  /* the first opening of the career (no star yet): the SCHOOL alone lit and the rest of the map dimmed, a sharp outline round the place's own
     element (its silhouette on the screen: the hull of its points), no glow and no lit ring round it; nothing is locked and NEXT stays; gone at
     the first tap (16. 12.) */
  const PRVIC = 'school';
  function prvicOff() { if (!R || R.prvOff) return; R.prvOff = true; if (R.prv) { R.prv.remove(); R.prv = null; } if (el) el.classList.remove('atl-prvic'); }
  function prvic() {
    if (!R || R.prvOff || !el || !R.cam) return;
    const d = R.dio, inf = d && d.info, caps = el.querySelector('.atl-caps');
    if (((o.view.atlas || {}).zvezdice | 0) > 0 || !d || !d.mesh || !inf || !inf[PRVIC] || !caps) { R.prvOff = true; return; }
    if (!R.prv) { caps.insertAdjacentHTML('beforebegin', '<svg class="atl-prv" aria-hidden="true"><path class="d" fill-rule="evenodd"/><path class="o"/></svg>'); R.prv = caps.previousSibling; el.classList.add('atl-prvic'); }
    let v0 = 0; for (const k in inf) { if (k === PRVIC) break; v0 += inf[k].verts; }
    const pos = d.mesh.geometry.attributes.position, v1 = Math.min(pos.count, v0 + inf[PRVIC].verts), v = R.v3, P = [];
    d.mesh.updateMatrixWorld();
    for (let i = v0; i < v1; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(d.mesh.matrixWorld).project(R.cam); if (v.z < 1) P.push([(v.x + 1) * .5 * W, (1 - v.y) * .5 * H]); }
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), lo = [], up = [];
    for (const q of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    const h = lo.slice(0, -1).concat(up.slice(0, -1)), path = h.length > 2 ? 'M' + h.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z' : '';
    R.prv.setAttribute('viewBox', '0 0 ' + W + ' ' + H); R.prv.style.height = H + 'px';
    R.prv.firstChild.setAttribute('d', 'M0 0H' + W + 'V' + H + 'H0Z' + path); R.prv.lastChild.setAttribute('d', path);
  }
  function place() {
    const c = R.cam, C = window.AtlasSvet.CAM, th = C.pitch * Math.PI / 180, narrow = W < H, sc = H / 1080;
    c.fov = narrow && !C.n3 ? 2 * Math.atan(Math.tan(C.fov / 2 * Math.PI / 180) * (R.pk === 'a' ? 1.05 : 1.5)) * 180 / Math.PI : C.fov; c.aspect = W / H; c.updateProjectionMatrix();
    c.position.set(R.cx, C.dist * Math.sin(th), R.cz + C.dist * Math.cos(th)); c.rotation.set(-th, 0, 0);
    if (R.fitN) { const f = R.fitN; c.fov = f.fov; c.updateProjectionMatrix(); c.position.copy(f.pos); c.quaternion.copy(f.quat); }
    if (R.nt > 0 && R.pose) {   // (towards the place: the distance falls evenly to the eye (by its ratio), the turn and the shift into the free part with it)
      const p = R.pose, e = ease(R.nt), q = clamp(p.D / C.dist, .01, .99), k = (1 - Math.pow(q, e)) / (1 - q);
      c.position.lerp(p.pos, k); c.quaternion.slerp(p.quat, e); c.setViewOffset(W, H, p.ox * e, p.oy * e, W, H);
    } else if (c.view && c.view.enabled) c.clearViewOffset();
    c.updateMatrixWorld();
    const v = R.v3;
    if (R.fitN && !(R.nt > 0)) { layN(c); return prvic(); }
    const n3L = [];
    for (const m of R.marks) {
      v.set(m.pl.top.x, m.pl.top.y, m.pl.top.z); v.project(c);
      const o = C.n3 ? null : OFS[m.c.id], sx = (v.x + 1) * .5 * W + (o ? o[0] * sc : 0), sy = (1 - v.y) * .5 * H + (o ? o[1] * sc : 0), off = v.z > 1 || sx < -60 || sx > W + 60 || sy < 40 || sy > H + 200;
      const nx = m.el.classList.contains('nx'), pin = clamp((C.n3 ? 16 : PIN[m.c.id] || 24) * sc, 10 * sc, Math.max(10 * sc, sy - (nx ? 86 : 64) * sc));   // (a capsule never over the picture's top edge: its pin shortens)
      m.el.style.setProperty('--pin', pin.toFixed(1) + 'px'); m.el.style.setProperty('--dx', (C.n3 ? clamp(0, 4 + 14 * sc - sx, W - 4 - m.el.offsetWidth - sx) : (DX[m.c.id] || 0) * sc).toFixed(1) + 'px');   /* (n3: a capsule at the screen's edge slides in, its pin stays) */
      m.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
      m.el.style.opacity = off ? '0' : ''; m.el.style.pointerEvents = off ? 'none' : ''; m.el.style.zIndex = String(Math.round(sy));
      if (C.n3 && !off) n3L.push({ m, sx, sy, pin });
    }
    if (n3L.length) {   // (n3: the larger capsules (16. 12.) must not cover each other: from the bottom up, a covering one's pin grows)
      for (const a of n3L) { const r = a.m.el.getBoundingClientRect(), b = el.getBoundingClientRect(); a.l = r.left - b.left; a.w = r.width; a.t = r.top - b.top + a.pin; a.h = r.height; }
      const box = (a) => ({ l: a.l, r: a.l + a.w, t: a.t - a.pin, b: a.t - a.pin + a.h });
      n3L.sort((a, b) => b.sy - a.sy);
      const done = [];
      for (const a of n3L) {
        const p0 = a.pin;
        for (let i = 0; i < 30; i++) { const B = box(a); if (!done.some(o => { const D = box(o); return B.l < D.r && D.l < B.r && B.t < D.b && D.t < B.b; })) break; a.pin += 4; }
        if (a.pin !== p0) a.m.el.style.setProperty('--pin', a.pin.toFixed(1) + 'px');
        done.push(a);
      }
    }
    prvic();
  }

  /* proposal n (?atlas-pokoncno=n, the upright phone): the same world as on the landscape screen (the mountains at the top, the coast at the
     bottom), steeper and farther, and drawn out in depth, so that the places fill the whole upright screen under the head; no dragging */
  const NPITCH = 62, NFOV = 60, NYAW = 0, NY0 = -.9, NY1 = .66, NS = 2.9, NR = 4, NM = 1, N2FOV = 50;   // (NS: how many times deeper the world is drawn; NR, NM: the soft edge and the margin of the unstretched land around a place)
  /* the world drawn out in depth (the places lie wider than deep, an upright screen is the other way round): every point's z grows NS times,
     but around each place the land only moves with it, unstretched, so the buildings and their yards keep their shape */
  const plOf = (id) => (R && R.npl && R.npl[id]) || window.AtlasSvet.at(id);
  function warpN(T3, scene, w) {
    const inf = (w.dio && w.dio.info) || {}, P = window.AtlasSvet.PLACES.filter(p => p.x != null).map(p => { const i = inf[p.id]; return i ? { p, x: i.x, z: i.z, hw: i.w / 2 + NM, hd: i.d / 2 + NM } : p.id === 'truck' ? { p, x: p.x, z: p.z + 7, hw: 15 + NM, hd: 9 + NM } : { p, x: p.x, z: p.z, hw: 5, hd: 5 }; });
    const sm = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
    const wz = (x, z) => { let s = 0, o = 0; for (const a of P) { const e = Math.max(Math.abs(x - a.x) - a.hw, Math.abs(z - a.z) - a.hd); if (e < NR) { const k = 1 - sm(e / NR); s += k; o += k * (z - a.z); } } return NS * z - (NS - 1) * o / Math.max(1, s); };
    const inv = (x, z) => { let lo = z / NS - 40, hi = z / NS + 40; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (wz(x, m) < z) lo = m; else hi = m; } return (lo + hi) / 2; };
    const seen = new WeakSet(), v = new T3.Vector3(), m4 = new T3.Matrix4(), im = new T3.Matrix4();
    const warp = () => scene.traverse(o => {
      if (seen.has(o) || !o.geometry) return; seen.add(o); o.updateMatrixWorld(true);
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); const dz = wz(v.x, v.z) - v.z; m4.elements[14] += dz; o.setMatrixAt(i, m4); }
        o.instanceMatrix.needsUpdate = true; return;
      }
      const g = o.geometry, A = g.attributes.position; if (!A || seen.has(g)) return; seen.add(g); im.copy(o.matrixWorld).invert();
      for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld); v.z = wz(v.x, v.z); v.applyMatrix4(im); A.setXYZ(i, v.x, v.y, v.z); }
      A.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
    });
    warp();
    R.npl = {}; for (const a of P) { const p = a.p, dz = wz(p.x, p.z) - p.z; R.npl[p.id] = Object.assign({}, p, { z: p.z + dz, top: p.top ? { x: p.top.x, y: p.top.y, z: p.top.z + dz } : p.top }); }
    R.hAt = (x, z) => w.hAt(x, inv(x, z));
    if (w.sij) R.sij = (id) => { const n = w.sij(id); warp(); return n; };
  }
  function fitN(T3) {
    const ps = R.marks.map(m => m.pl.top), cam = new T3.PerspectiveCamera(R.pk === 'n2' ? N2FOV : NFOV, W / H, 1, 1400), v = new T3.Vector3(), t = new T3.Vector3();
    const PIT = R.pk === 'n2' ? window.AtlasSvet.CAM.pitch : NPITCH, FOV = R.pk === 'n2' ? N2FOV : NFOV;   // (n2: from the landscape view's direction and angle, only farther)
    const q = new T3.Quaternion().setFromEuler(new T3.Euler(-PIT * Math.PI / 180, (R.pk === 'n2' ? 0 : NYAW) * Math.PI / 180, 0, 'YXZ')), fw = new T3.Vector3(0, 0, -1).applyQuaternion(q), rt = new T3.Vector3(1, 0, 0).applyQuaternion(q), gf = new T3.Vector3(fw.x, 0, fw.z).normalize(), tn = Math.tan(FOV / 2 * Math.PI / 180);
    const Y0 = NY0, Y1 = R.pk === 'n' ? NY1 : .62, X0 = -.87, X1 = .8;   // (n2: the places already lie deep, the capsules on short pins over them)   // (the room the anchors may take: the whole width; the capsules stand above them, spread up to the head by layN)
    const look = (d) => { cam.position.copy(t).addScaledVector(fw, -d); cam.quaternion.copy(q); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of ps) { v.set(p.x, p.y, p.z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1 }; };
    t.set(0, 0, 0); ps.forEach(p => { t.x += p.x / ps.length; t.z += p.z / ps.length; });
    for (let d = 80; d < 1200; d *= 1.015) {
      for (let it = 0, nI = R.pk === 'n2' ? 16 : 4, dm = R.pk === 'n2' ? .6 : 1; it < nI; it++) {   // (n2, shallower: more steps, damped)   // (the anchors' box: across the middle, its lowest anchor at the bottom)
        const b = look(d), ex = (b.x0 + b.x1 - X0 - X1) / 2, ey = b.y0 - Y0;   // (the lowest anchor near the bottom: below it the world ends)
        t.addScaledVector(rt, dm * ex * d * tn * W / H).addScaledVector(gf, dm * ey * d * tn / Math.sin(PIT * Math.PI / 180));
      }
      const b = look(d); if (b.x0 >= X0 && b.x1 <= X1 && b.y0 >= Y0 - .01 && b.y1 <= Y1) return { pos: cam.position.clone(), quat: q, fov: FOV, d };
    }
    return { pos: cam.position.clone(), quat: q, fov: FOV, d: 1200 };
  }
  function layN(c) {
    const v = R.v3, k = parseFloat(getComputedStyle(el).getPropertyValue('--k')) || W / 700, L = [];
    for (const m of R.marks) {
      v.set(m.pl.top.x, m.pl.top.y, m.pl.top.z); v.project(c);
      const w = m.el.offsetWidth, h = m.el.offsetHeight, ax = (v.x + 1) * .5 * W, ay = (1 - v.y) * .5 * H;
      L.push({ m, ax, ay, w, h, dx: 0, pin: 14 * k / .5 });
    }
    const hd = el.querySelector('.atl-head'), top = (hd ? hd.offsetTop + hd.offsetHeight : 86 * k / .5) + 10 * k / .5;   // (the world is drawn out in depth (warpN), so the anchors themselves fill the screen: each capsule just above its building, on a short pin)
    // (each capsule above its anchor, its circle over the pin; pushed up and sideways until it covers no other capsule, nor the head)
    const box = (a) => ({ l: a.ax + a.dx - 25 * k, r: a.ax + a.dx + a.w + 4, t: a.ay - a.pin - a.h - 3, b: a.ay - a.pin + 3 });
    L.sort((a, b) => b.ay - a.ay);
    const done = [];
    for (const a of L) {
      a.dx = clamp(0, 25 * k + 4 - a.ax, W - 5 - a.ax - a.w);
      let tries = 0;
      for (;;) {
        const B = box(a), hit = done.find(o => { const D = box(o); return B.l < D.r && D.l < B.r && B.t < D.b && D.t < B.b; });
        if (!hit && B.t >= top) break;
        if (++tries > 80) break;
        if (B.t < top) { a.pin = Math.max(8, a.pin - 6); const s = a.ax > W / 2 ? -1 : 1; a.dx = clamp(a.dx + s * 8, 25 * k + 4 - a.ax, W - 5 - a.ax - a.w); continue; }
        a.pin += 4;
      }
      done.push(a);
    }
    for (const a of L) {
      const s = a.m.el.style;
      s.setProperty('--pin', a.pin.toFixed(1) + 'px'); s.setProperty('--dx', a.dx.toFixed(1) + 'px');
      s.transform = 'translate3d(' + a.ax.toFixed(1) + 'px,' + a.ay.toFixed(1) + 'px,0)'; s.opacity = ''; s.pointerEvents = ''; s.zIndex = String(Math.round(a.ay));
    }
  }

  /* ---- a tap ---- */
  function go(id) { const oo = o; if (!oo || typeof oo.start !== 'function') return; if (oo.start(id) && el && o === oo) close(true); }
  function shut() {
    if (R && R.mo) { R.mo.disconnect(); R.mo = null; }
    if (R && R.near) {
      const n = R.near; R.near = null; if (el) el.classList.remove('near');
      dropLeave();
      if (n.shown) { R.pose = poseOf(n); R.leave = n; } else { n.dispose(); R.r.shadowMap.enabled = false; }   // (shown: it dissolves out first; else only the camera returns)
      kick();
    }
    if (R && R.over) { R.over.remove(); R.over = null; }
    if (R) R.owner = null;
  }
  function tap(c) {
    prvicOff(); shut(); const d = document.createElement('div'); d.className = 'atl-over'; d.innerHTML = c.w ? listHtml(c) : listHtml(Object.assign({}, c, { w: 'x' }));
    el.querySelector('.atl-ui').appendChild(d); R.over = d; R.cap = c;
    return hasNear(c.id) ? near(c.id, d, '.atl-list') : Promise.resolve();
  }
  // a capsule: its window if a PR hooked one (MenuAtlas.on: TRUCK DEPOT, #1573), the close view behind it; else the map's list
  function openCap(c) {
    if (!acts[c.id]) return tap(c);
    shut(); acts[c.id]({ close: () => close(true), root: el, view: o.view });
    const ws = el ? el.querySelectorAll('.km-ovoj') : [], w = ws[ws.length - 1];   // (outside the career no window: no close view either)
    return w && hasNear(c.id) ? near(c.id, w, '.km-okno') : Promise.resolve();
  }

  /* ---- the close view (step 3, 12. 12.; on the map itself, P838, 16. 12.): the camera at a place, its diorama over the map's element; js/kariera-atlas-blizu.js loaded at the first tap ---- */
  let blizuP = null;
  const hasNear = (id) => !!(window.AtlasElementi && (window.AtlasElementi.NEAR || []).includes(id));
  function loadBlizu() {
    if (window.AtlasBlizu) return Promise.resolve();
    if (blizuP) return blizuP;
    const tag = document.querySelector('link[data-lazy="atlas-blizu"]');
    return (blizuP = new Promise((ok, no) => {
      const sc = document.createElement('script'); sc.src = tag ? tag.getAttribute('href') : 'js/kariera-atlas-blizu.js';
      sc.onload = ok; sc.onerror = () => { blizuP = null; sc.remove(); no(new Error('atlas-blizu')); };   // (no file: the list alone, again at the next tap)
      document.head.appendChild(sc);
    }));
  }
  // d: what the close view sits behind (the map's list, .atl-over, or a place's window, .km-ovoj); sel: its panel, the close view beside it
  function near(id, d, sel) {
    R.owner = d; R.nearSel = sel;
    return loadBlizu().then(() => {
      if (!R || R.owner !== d || !d.isConnected || !window.AtlasBlizu) return;   // (closed while it loaded)
      const pl = plOf(id); if (!pl || !R.hAt) return;
      const n = window.AtlasBlizu.build(window.THREE, id, { x: pl.x, z: pl.z + (id === 'truck' ? 2.5 : 0), hAt: R.hAt, cam: R.cam, sun: R.sun }); if (!n) return;
      dropLeave(); R.nt = 0; R.pose = null;   // (TRUCK DEPOT: the world draws its own, 7 behind its capsule; an element's place is 4.5 behind)
      n.f = 0; n.under = { scene: R.scene, hide: (on) => hideDio(id, on) };
      R.near = n; R.vx = R.vz = 0; R.drag = null; R.r.shadowMap.enabled = true;
      R.r.shadowMap.type = window.THREE.PCFShadowMap;   // (PCF reads the shadow's radius, js/kariera-atlas-blizu.js)
      el.classList.add('near'); d.classList.add('near'); kick();
      if (d !== R.over) { R.mo = new MutationObserver(() => { if (!d.isConnected) shut(); }); R.mo.observe(el, { childList: true }); }   // (the window closed: ✕, a tap beside it, a start)
    }).catch((err) => { if (window.console) console.warn('[atlas] close view', err); });
  }
  function nearBox() {   // (the free part of the screen: left of the list or the window, or above it on a narrow screen)
    const l = R.owner && R.owner.querySelector(R.nearSel || '.atl-list'), top = H * .11;
    if (!l) return { x0: 0, y0: top, x1: W, y1: H };
    const r = l.getBoundingClientRect(), o = el.getBoundingClientRect(), L = r.left - o.left, T = r.top - o.top;
    if (L > W * .3) return { x0: 0, y0: top, x1: L - 12, y1: H - 8 };
    if (T - 8 - top < H * .3) return { x0: 0, y0: top, x1: W, y1: H };   // (a window over nearly all of it: the place behind it, in the middle, not a small one far off above it)
    return { x0: 0, y0: top, x1: W, y1: T - 8 };
  }
  function onClick(ev) {
    if (!R) return;
    const t = ev.target, q = (s) => (t && t.closest ? t.closest(s) : null);
    let b;
    if (q('[data-close]')) return close(false);
    if ((b = q('[data-go]'))) return go(b.dataset.go);
    if (q('[data-x]')) return shut();
    if ((b = q('[data-cup]'))) return cupView(b.dataset.cup);
    if (q('[data-cupback]')) return cupView(null);
    if ((b = q('[data-cap]'))) {
      const c = CAPS.find(x => x.id === b.dataset.cap); if (!c) return;
      openCap(c); return;
    }
    if (R.over && !q('.atl-list')) shut();
  }

  /* ---- opened, closed (the same o as MenuDolina.open) ---- */
  function teardown(e, r) {
    if (r) {
      cancelAnimationFrame(r.raf);
      removeEventListener('pointermove', r.onMove); removeEventListener('pointerup', r.onUp); removeEventListener('pointercancel', r.onUp); removeEventListener('resize', r.onSize);
      document.removeEventListener('keydown', r.onKey, true);
    }
    return () => {
      if (r && r.mo) r.mo.disconnect();
      if (r && r.near) r.near.dispose();
      if (r && r.leave) r.leave.dispose();
      if (r && r.scene) r.scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(x => x.dispose()); });
      if (r && r.r) { r.r.dispose(); r.r.forceContextLoss(); r.cv.width = r.cv.height = 1; }
      if (e) e.remove();
    };
  }
  function open(opts) {
    if (el) close(true);
    const T3 = window.THREE, v = opts && opts.view;
    if (!T3 || !window.AtlasSvet || !window.AtlasDogodki || !v || !v.atlas || !opts.root) return false;
    o = opts;
    try { build(T3); } catch (err) {
      if (window.console) console.warn('[atlas]', err);
      const end = teardown(el, R); el = null; R = null; o = null;
      try { end(); } catch (_) { /* (the context already lost) */ }
      return false;
    }
    return true;
  }
  /* the phone turned (upright ↔ lying, 16. 12.): the map built anew, the world (AtlasSvet.renew) and the view, for the screen as it is now;
     after the turn has settled, and not while a place is open (its window, its list, the close view): then when it is shut */
  let flipT = 0;
  function flip() {
    clearTimeout(flipT);
    flipT = setTimeout(() => {
      if (!el || !R || (innerWidth < innerHeight) === R.port) return;
      if (R.over || R.near || R.leave || R.nt || R.drag || el.querySelector('.km-ovoj')) return flip();
      const oo = o, e = el, r = R; el = null; R = null; o = null;
      try { teardown(e, r)(); } catch (_) { /* (the context already lost) */ }
      if (window.AtlasSvet.renew) window.AtlasSvet.renew();
      if (!open(oo) && oo && typeof oo.close === 'function') oo.close();
    }, 300);
  }
  function close(now) {
    if (!el) return;
    const e = el, r = R, oo = o; el = null; R = null; o = null;
    const end = teardown(e, r);
    if (now || calm()) end(); else { e.classList.remove('on'); e.style.pointerEvents = 'none'; setTimeout(end, 380); }
    if (oo && typeof oo.close === 'function') oo.close();
  }
  function back() {   // (Esc, the menu's back: first a place's window and the close view behind it, then the list, then the map)
    if (!el) return;
    const w = el.querySelector('.km-ovoj');
    if (w) { shut(); const x = w.querySelector('[data-km-x]'); if (x) x.click(); else w.remove(); return; }
    if (R && (R.over || R.near)) return shut();
    close(false);
  }

  window.MenuAtlas = {
    open, close, back, PRAGI, PRVENSTVA, CAPS,
    isOpen: () => !!el,
    root: () => el,
    on(id, fn) { if (typeof fn === 'function') acts[id] = fn; else delete acts[id]; },
    blizu(id) { const c = CAPS.find(x => x.id === id); if (!R || !c) return Promise.resolve(false); return Promise.resolve(openCap(c)).then(() => !!(R && R.near)); },   // (the close view as a tap opens it, behind its window if it has one: tools/atlas-posnetek.mjs --mesto, the tests)
    // (the phone test, tests/browser/atlas-telefon.test.mjs: the map drawn n times at each of the given camera spots, each frame waited for
    // (a pixel read back), the time a frame took and what it drew; the close view not)
    _mera(spots, n) {
      if (!R || R.near) return null;
      const gl = R.r.getContext(), px = new Uint8Array(4), cx = R.cx, cz = R.cz, out = [];
      for (const p of spots) {
        setC(p[0], p[1]); place(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const i = R.r.info.render, calls = i.calls, tris = i.triangles, t = [];   // (each frame timed, the median: a busy machine's spikes out)
        for (let k = 0; k < n; k++) { const t0 = performance.now(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - t0); }
        t.sort((a, b) => a - b);
        out.push({ x: R.cx, z: R.cz, ms: t[n >> 1], calls, tris });
      }
      setC(cx, cz); kick(); return { spots: out, bounds: R.bounds, verts: R.verts, w: R.r.domElement.width, h: R.r.domElement.height };
    },
    // (the same test's breakdown, printed beside the ratio: each of the map's meshes drawn alone at the map's centre, its median frame
    // less the empty frame's (the clear and the read back); where a slower machine (CI) spends the map's frame)
    _razcep(n) {
      if (!R || R.near) return null;
      const gl = R.r.getContext(), px = new Uint8Array(4), ch = R.scene.children.filter(c => c.isMesh), vis = ch.map(c => c.visible), out = [];
      const t = (fn) => { fn(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const a = []; for (let k = 0; k < n; k++) { const t0 = performance.now(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t0); } a.sort((x, y) => x - y); return a[n >> 1]; };
      setC(0, 0); place();
      const all = t(() => ch.forEach((c, i) => { c.visible = vis[i]; })), none = t(() => ch.forEach(c => { c.visible = false; }));
      ch.forEach((c, i) => { if (vis[i]) out.push({ ime: (c.isInstancedMesh ? 'inst' : c.material.type.replace(/Mesh|Material/g, '')) + ':' + c.geometry.attributes.position.count + (c.isInstancedMesh ? 'x' + c.count : ''), ms: +(t(() => ch.forEach((d, j) => { d.visible = j === i; })) - none).toFixed(1) }); });
      ch.forEach((c, i) => { c.visible = vis[i]; }); kick();
      return { all: +all.toFixed(1), none: +none.toFixed(1), parts: out };
    },
    _sij(id) { if (R && R.sij) { R.sij(id); kick(); } },   // (the NEXT glow at another place: tools/atlas-posnetek.mjs --sij)
    _R() {
      if (!R) return null;
      const i = R.r.info.render;
      return { calls: R.calls != null ? R.calls : i.calls, tris: R.tris != null ? R.tris : i.triangles, nt: R.nt, verts: R.verts, geo: R.geo, cx: R.cx, cz: R.cz, caps: R.marks.length, over: R.over ? 1 : 0, near: R.near ? R.near.verts : 0, fitd: R.fitN ? +R.fitN.d.toFixed(1) : 0, moving: !!(R.raf || R.drag), frames: R.frames, port: R.port };
    },
  };
})();
