/* Career Atlas, the map (docs/kariera-atlas.md, PR #1554; O-27-4): the world of js/kariera-atlas-svet.js (AtlasSvet) seen from above, the
   10 places as capsules (an icon on the left, the name, one line under it; the F1 style of 26. 11.), the head: the stars to the next stage
   and the coins. A drag moves the view inside the world's bounds; a tap on a capsule: its events (a category or a stage), or its own action
   (MenuAtlas.on(id, fn): the truck depot, P520), else »In development«. Opened by MenuDolina.open (js/kariera-dolina.js)
   with the same o; window.MenuAtlas = { open, close, back, isOpen, pokriva, root, _R, on, blizu, PRAGI, PRVENSTVA }. A tap on a place with a diorama: its
   close view behind the list (js/kariera-atlas-blizu.js, loaded at the first such tap; step 3). 13 draw calls, ~244 thousand
   vertices drawn (_R().verts, every instance), ~112 thousand in the geometries (_R().geo, each once); drawn only while something moves */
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
    cap: P('M12 4 1 9l11 5 9-4v6h2V9zM6 13v4c2 2 10 2 12 0v-4l-6 3z'), plane: P('M21 15v-2l-8-5V3a1 1 0 0 0-2 0v5l-8 5v2l8-2.5V18l-2 1.5V21l3-1 3 1v-1.5L13 18v-5.5z'),
    cal: P('M5 4h2V2h2v2h6V2h2v2h2v17H5zm2 6v9h10v-9z'), truck: P('M2 6h12v9h1V9h4l3 4v4h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H2z'), train: P('M7 2h10a3 3 0 0 1 3 3v10a3 3 0 0 1-2 3l2 3h-2l-2-2H8l-2 2H4l2-3a3 3 0 0 1-2-3V5a3 3 0 0 1 3-3zm-1 4v5h12V6zm2 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'),
    car: P('M5 11l2-5h10l2 5h2v6h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3v-6zm3-3-1 3h10l-1-3z'), home: P('M12 3l10 8h-3v10H5V11H2zm-2 12v4h4v-4z'), tag: P('M3 3h9l9 9-9 9-9-9zm4 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z'),
  };
  // the 9 capsules (the plan's picture): w: what it holds (a category of events, a stage, or its own place); c: the icon's colour
  const CAPS = [
    { id: 'openroads', name: 'OPEN ROADS', w: 'kat', i: 'road', c: '#2f9c5a' }, { id: 'circuit', name: 'CIRCUIT', w: 'kat', i: 'flag', c: '#d8343a' },
    { id: 'street', name: 'STREET RACE', w: 'kat', i: 'city', c: '#e07a1c' }, { id: 'rally', name: 'RALLY', w: 'kat', i: 'wheel', c: '#b88a2a' },
    { id: 'school', name: 'SCHOOL', i: 'cap', c: '#1e9e8e', sub: '★ 0/12' },
    { id: 'raceweek', name: 'RACE OF THE WEEK', i: 'cal', c: '#7a4fd0' }, { id: 'truck', name: 'TRUCK DEPOT', i: 'truck', c: '#c4562a', sub: '★ 0/18' },
    { id: 'garage', name: 'GARAGE', i: 'home', c: '#4a6a8a' }, { id: 'dealer', name: 'DEALER', i: 'tag', c: '#3a6fb0', g: 1 },
  ];   // (17. 12.: AIRFIELD, TROPHIES, TRAIN, GUEST CARS, CLUB, NATIONAL, ELITE, ATLAS CUP off; 30. 12.: POLICE off with its way; the stages' races stay in their categories)
  const acts = {};   // (MenuAtlas.on: a place's own action)

  let el = null, R = null, o = null, W = 1, H = 1;
  const PIN = { rally: 21, openroads: 62, circuit: 67, raceweek: 138, street: 16, school: 41, garage: 37, dealer: 61, truck: 27 };   // (the pins' lengths in the plan, px at 1080)

  const OFS = { openroads: [-25, 23] };   // (v21b: every pin on its own element; OPEN ROADS on the hut's roof)
  const DX = { rally: 9, openroads: -90, circuit: -74, raceweek: -75, street: -91, garage: 17, truck: -99, dealer: -18 };   // (the plan: this capsule's pin under its middle, clear of the head)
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
    const kk = cap.id === 'openroads' ? o.view.cesta : cap.id === 'circuit' ? o.view.krog : null;   // (K1641: the same stars as on the place's own sheet)
    if (kk && kk.zvezdice && kk.zvezdice.max) return '★ ' + (kk.zvezdice.done | 0) + '/' + kk.zvezdice.max;
    if (cap.w === 'kat') { const ev = evsOf(cap); return '★ ' + ev.reduce((a, e) => a + (e.zvezdice | 0), 0) + '/' + ev.length * 3; }
    const a = o.view.atlas || {};
    if (cap.id === 'garage') { const n = a.avti | 0; return n + (n === 1 ? ' car' : ' cars'); }
    if (cap.id === 'raceweek') { const d = (8 - new Date().getDay()) % 7 || 7; return 'Ends in ' + d + ' d'; }   // (the week ends on Sunday night)
    if (cap.id === 'truck') { const d = o.view.mesta && o.view.mesta.depo; if (d) return '★ ' + (d.zvezdice | 0) + '/' + (d.max | 0); }   // (#1573: the depot's stars, KarieraMesta.depoView)
    if (cap.id === 'school' && o.view.sola && typeof Sola !== 'undefined') return '★ ' + (solaOk() ? 1 : 0) + '/1';
    if (cap.id === 'school' && o.view.sola) return '★ ' + (o.view.sola.zvezdice | 0) + '/' + (o.view.sola.max | 0);
    if (cap.id === 'dealer') { const M = (typeof Core !== 'undefined' && (Core.MODELS || Core.CARS)) || window.CARS || [], n = M.filter(m => !m.retired).length; return n ? n + ' cars' : ''; }
    return cap.sub || '';
  }
  // the difficulty: a button by the stage's name, its list the four of Settings (o.tez: { zdaj(), set(i) }, js/menu.js dolina; without it only the name).
  // Only the setting changes, so the career's money, cars and stars stay; it holds from the next race (js/game.js karieraStart)
  // (in English in both languages, as the whole menu: Single race's names)
  const TEZ = ['Easy', 'Medium', 'Hard', 'Super hard'];
  const crte = (i) => '<span class="dsh d' + i + '" aria-hidden="true">' + TEZ.map((_, j) => '<i' + (j <= i ? ' class="on"' : '') + '></i>').join('') + '</span>';
  function tezHtml(st) {
    if (!o.tez) return '<small>' + st + '</small>';
    const i = o.tez.zdaj();
    return '<button type="button" class="atl-tez' + (st.length + TEZ[i].length > 15 ? ' v2' : '') + '" data-tez aria-haspopup="dialog" aria-expanded="false" aria-label="Difficulty: ' + TEZ[i] + '"><small>' + st + '</small><span>' + TEZ[i] + '</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }
  function tezOdpri() {
    shut(); const i = o.tez.zdaj(), d = document.createElement('div'); d.className = 'atl-over atl-tezo';
    d.innerHTML = '<div class="atl-list" role="dialog" aria-label="Difficulty"><header><b>DIFFICULTY</b><small></small><button type="button" class="atl-x" data-x aria-label="Close">×</button></header><div role="radiogroup" aria-label="Difficulty">' +
      TEZ.map((t, k) => '<button type="button" role="radio" aria-checked="' + (k === i) + '" data-tezi="' + k + '"><b>' + t + '</b>' + crte(k) + '</button>').join('') + '</div><p>From your next race; a cup you are already racing keeps its own. Progress, money and cars stay.</p></div>';
    el.querySelector('.atl-ui').appendChild(d); R.over = d; el.querySelector('.atl-tez').setAttribute('aria-expanded', 'true');
    d.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  }
  function tezIzberi(i) {
    if (i !== o.tez.zdaj()) o.tez.set(i);
    shut(); const b = el.querySelector('.atl-tez'), t = document.createElement('div');
    t.innerHTML = tezHtml(b.querySelector('small').innerHTML); b.replaceWith(t.firstChild); el.querySelector('.atl-tez').focus({ preventScroll: true });
  }
  function headHtml() {
    const v = o.view, a = v.atlas, z = a.zvezdice | 0, cur = stages()[(v.stopnja | 1) - 1];
    // (17. 12.: the next stage only when the map still has its place; CLUB and the rest are off it: then the stars alone, the bar of them all)
    const nxt = stages().find(s => !s.odprta && CAPS.some(c => c.w === 'st' && c.n === s.n));
    const need = nxt ? prag(nxt) : 0, w = nxt ? clamp(need ? z / need : 1, 0, 1) : clamp(a.max ? z / a.max : 0, 0, 1);
    return '<button type="button" class="back hback atl-back" data-close aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 7.5 12l7.5 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Back</b></button>' +   // (Single race's, js/menu.js hback: the same look, size and place, P3b)
      '<div class="atl-title"><b>CAREER</b>' + tezHtml(esc(enName(cur).toUpperCase())) + '</div>' +
      '<div class="atl-head"><div class="atl-z"><span>' + (nxt ? '<i>★ ' + z + '/' + need + '</i> <small>to</small> ' + esc(enName(nxt).toUpperCase()) : '<i>★ ' + z + (a.max ? '/' + a.max : '') + '</i>') + '</span>' +
      '<div class="atl-bar"><b style="width:' + Math.round(w * 100) + '%"></b></div></div><div class="atl-coins"><i></i>' + fmt(v.money) + '</div></div>';
  }
  // the NEXT capsule (yellow border): the first open goal, never a locked one: SCHOOL until it opens CIRCUIT (stage 1), then the first open
  // category with an event not yet won 3 ★ (OPEN ROADS only after SCHOOL's stage 2, SCHOOL itself before that); in the plan OPEN ROADS
  function NEXT() {
    const S = o.view.sola;
    if (S && !S.krog) return 'school';
    for (const id of ['openroads', 'circuit', 'school', 'street', 'rally']) {
      if (id === 'school') { if (S && !S.cesta) return id; continue; }
      if (id === 'openroads' && S && !S.cesta) continue;
      const ev = evsOf(CAPS.find(c => c.id === id)); if (ev.some(e => e.stanje !== 'zaklenjen' && (e.zvezdice | 0) < 3)) return id;
    }
    return 'openroads';   // (no events yet: the plan's NEXT)
  }
  function capHtml(c) {
    const lk = c.w === 'st' && !(stages()[c.n - 1] || {}).odprta;
    const nx = c.id === NEXT();
    return '<button type="button" class="atl-cap' + (lk ? ' lk' : '') + (nx ? ' nx' : '') + (c.g ? ' gr' : '') + '" style="--c:' + c.c + '" data-cap="' + c.id + '" aria-label="' + esc(c.name + ', ' + subOf(c)) + '"><em style="background:' + (lk ? '#5b6678' : c.c) + '">' + IC[lk ? 'lock' : c.i] + '</em>' +
      '<span><b>' + esc(c.name) + '</b><small>' + esc(subOf(c)) + '</small></span>' + (nx ? '<i class="atl-nx">NEXT</i>' : '') + '</button>';
  }
  const solaOk = () => !!(o.view.sola && o.view.sola.zvezdice === o.view.sola.max);   // (the drive passed gives all the old tasks: js/game.js solaKonec)
  // the map alone, without the menu (tools/atlas-posnetek.mjs --mesto): the place's name beside its close view; in the game every place opens
  // the menu's sheet with its events and pictures (js/menu.js atlasActs, krogSheet; 30. 12.)
  const napis = (c) => '<div class="atl-list" role="dialog" aria-label="' + esc(c.name) + '"><header><em style="background:' + c.c + '">' + IC[c.i] + '</em><b>' + esc(c.name) + '</b><small>' + esc(subOf(c)) + '</small>' +
    '<button type="button" class="atl-x" data-x aria-label="Close">×</button></header></div>';

  /* ---- the world, made ahead (1. 1. 2027, the career opens at once): one renderer and one scene, S, kept between the openings. While the
     menu rests it is made in short slices (the steps of js/kariera-atlas-svet.js, the ground's picture ready from js/kariera-atlas-slike.js);
     opened before it is done, the map shows its ready still picture and its capsules at once and the world goes over it when it is there ---- */
  let S = null, tikT = 0, tikI = 0, tikZ = 0, dotik = 0;
  const lowNow = () => !!(window.__game && window.__game.detailTier === 0);
  const slike = (narrow) => (window.AtlasSlike && window.AtlasSlike[narrow ? 'p' : 'l']) || null;
  function toni(T3) {   // the filmic tones: ACES, then the plan's deeper tones (the darks a little deeper, not more coloured; the middle's contrast and the colour ACES takes there given back)
    const SC = T3.ShaderChunk, K0 = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
    SC.tonemapping_pars_fragment = SC.tonemapping_pars_fragment.replace(K0, 'vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); c = mix( c, c * c * ( 3. - 2. * c ), .2 ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); return clamp( mix( vec3( l ), c, mix( .92, 1.2, smoothstep( .08, .32, l ) ) ), 0., 1. ); }');
  }
  // the ground's ready picture as a texture; no picture (an old browser, the network gone): null, and the world paints its ground itself
  function tlo(T3, url) {
    if (!url || typeof createImageBitmap !== 'function') return Promise.resolve(null);
    return fetch(url).then((q) => { if (!q.ok) throw new Error(url + ' ' + q.status); return q.blob(); })
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(b)))
      .then((bm) => { const t = new T3.Texture(bm); t.flipY = false; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t; })
      .catch((err) => { if (window.console) console.warn('[atlas] ground', err); return null; });
  }
  // the world's steps: a generator, a yield (true: waiting for the picture) after every short piece of work
  function* svet(T3, s, peci) {
    if (!peci) { const A = slike(s.narrow); let t; tlo(T3, A && A.tla).then((x) => { t = x; if (s.mrtev && x) x.dispose(); }); while (t === undefined) yield true; s.tla = t; }
    const cv = s.cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    // (no MSAA on a phone (a coarse pointer): there it cost a quarter of the map's frame and main's phone limit went red, 15. 12.; the computer keeps it)
    const fon = !peci && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    const r = s.r = new T3.WebGLRenderer({ canvas: cv, antialias: !fon, alpha: true });
    cv.addEventListener('webglcontextlost', () => { if (S !== s || s.mrtev) return; odvrzi(); if (R && R.s === s) { const oo = o; close(true, true); open(oo); } });   // (the graphics reset: the world again)
    r.setClearColor(0x000000, 0); toni(T3); r.toneMapping = T3.CustomToneMapping; r.toneMappingExposure = .95;
    yield;
    const scene = s.scene = new T3.Scene(); scene.fog = new T3.Fog(0x586a7c, 250, 640);
    scene.add(new T3.HemisphereLight(0xe6ecf4, 0x6c7566, .8));
    const sun = new T3.DirectionalLight(0xfff0dc, .68); sun.position.set(-78, 50, 37); scene.add(sun);
    const w = yield* window.AtlasSvet.steps(T3, scene, { narrow: s.narrow, low: s.low, tla: s.tla }); s.verts = w.verts; s.geo = w.geo; s.bounds = w.bounds;   // (17. 12., v17b: the portrait screen has its own layout)
    s.tops = {}; for (const c of CAPS) { const pl = window.AtlasSvet.at(c.id); if (pl) s.tops[c.id] = { x: pl.top.x, y: pl.top.y, z: pl.top.z }; }
    if (!peci) {   // (every mesh once on a tiny picture: its shaders, its buffers and the ground's texture on the graphics card ahead, one a step)
      yield; r.setPixelRatio(1); r.setSize(8, 8, false); const cam = kamera(T3), L = scene.children.filter((m) => m.isMesh), V = L.map((m) => [m.visible, m.frustumCulled]); pogled(cam, 0, 0, s.narrow, 1);
      for (const m of L) { L.forEach((q) => { q.visible = q === m; }); m.frustumCulled = false; r.render(scene, cam); yield; }
      L.forEach((m, i) => { m.visible = V[i][0]; m.frustumCulled = V[i][1]; });
      if (s.tla && s.tla.image && s.tla.image.close) s.tla.image.close();   // (it is on the card now: eight megabytes less)
    }
    s.g = null; s.done = true;
  }
  function odvrzi() {   // the kept world away: a race needs the memory, another layout comes
    const s = S; if (!s) return; S = null; s.mrtev = true; s.g = null;
    if (s.scene) s.scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
    if (s.tla) s.tla.dispose();
    if (s.r) { s.r.dispose(); s.r.forceContextLoss(); s.cv.width = s.cv.height = 1; s.cv.remove(); }
  }
  function zacni(narrow) {   // (the world for this screen: the kept one, or a new one begun)
    if (S && S.narrow === narrow && !S.err) return S;
    odvrzi(); S = { narrow, low: lowNow(), done: false, g: null, r: null, cv: null, scene: null, tla: null }; S.g = svet(window.THREE, S); return S;
  }
  // the menu rests: its title is up, nobody touches it, no battery saving
  function mirno() {
    const g = window.__game, m = window.Menu; if (!g || !m || !m.ready || document.hidden || g.saver) return false;
    return (g.screen === 'title' || g.screen === 'track') && !el && performance.now() - dotik > 400;
  }
  function tik(rok) {   // one slice of the world's making: short while the menu rests, longer when the open map waits for it
    tikT = tikI = 0; const s = S; if (!s || !s.g) return;
    const caka = !!(R && !R.s); if (!caka && !mirno()) return;   // (straza goes on with it)
    if (caka && !stoji()) return nadaljuj(40);   // (the still picture first, whole on the screen: a step of the world, its graphics context above all, can hold a slow machine for a second)
    const t0 = performance.now(), B = caka ? 20 : Math.max(Math.min(6, Math.max(2, rok && rok.timeRemaining ? rok.timeRemaining() : 4)), Math.min(25, (t0 - tikZ) * .1)); let q;   // (at rest a tenth of the time at least: a slow machine, whose menu draws seldom, gets there too)
    try { do { q = s.g.next(); } while (!q.done && !q.value && performance.now() - t0 < B); }
    catch (err) { if (window.console) console.warn('[atlas]', err); odvrzi(); S = { narrow: s.narrow, err: true }; return; }   // (no 3D: the open map stays with its still picture and its capsules)
    tikZ = performance.now(); if (s.done) { if (R && !R.s && R.narrow === s.narrow) pritrdi(s); return; }
    nadaljuj(q.value ? 30 : 0);
  }
  function nadaljuj(ms) {
    if (R && !R.s) { if (tikI) { cancelIdleCallback(tikI); tikI = 0; } if (!tikT) tikT = setTimeout(tik, ms || 0); return; }
    if (tikT || tikI) return;
    if (ms || !window.requestIdleCallback) tikT = setTimeout(tik, ms || 40); else tikI = requestIdleCallback(tik, { timeout: 300 });
  }
  // the open map's still picture stands whole on the screen, its fade done and a frame of it drawn: by the frames (R.cela, glej), not by the
  // clock alone, which on a slow machine ends the fade before its last frame (no picture: nothing to wait for; five seconds at most)
  const stoji = () => !R || !R.still || R.cela || (R.odprt > 0 && performance.now() - R.odprt > 5000);
  function glej(e, r) { if (el !== e || R !== r || r.cela) return; if (+getComputedStyle(e).opacity > .99) requestAnimationFrame(() => requestAnimationFrame(() => { r.cela = true; })); else requestAnimationFrame(() => glej(e, r)); }
  // the open map gets its world: under the still picture, which goes when the first frame is drawn
  function pritrdi(s) {
    R.s = s; R.r = s.r; R.cv = s.cv; R.scene = s.scene; R.verts = s.verts; R.geo = s.geo; R.bounds = s.bounds;
    // (the phone limit, 14. 12.: the map at the race's own resolution, Render's pixel ratio by the player's quality (Normalna 1×, Visoka the screen's up to 2×);
    // at 2× on a phone it drew 4× the race's pixels and took as long as the heaviest race frame, tests/browser/atlas-telefon.test.mjs)
    s.r.setPixelRatio(Math.min(2, (typeof Render !== 'undefined' && Render.pixelRatio) || window.devicePixelRatio || 1)); s.r.setSize(W, H, false);
    for (const m of R.marks) m.top = s.tops[m.c.id] || m.top;
    el.insertBefore(s.cv, el.firstChild); kick();
  }
  const kamera = (T3) => new T3.PerspectiveCamera(window.AtlasSvet.CAM.fov, 1, 1, 900);
  function pogled(c, cx, cz, narrow, aspect) {   // the camera over the land
    const C = window.AtlasSvet.CAM, th = (narrow ? 55 : C.pitch) * Math.PI / 180;   // (v17b: the portrait screen looks down steeper)
    c.fov = narrow ? 2 * Math.atan(Math.tan(C.fov / 2 * Math.PI / 180) * 1.5) * 180 / Math.PI : C.fov; c.aspect = aspect; c.updateProjectionMatrix();
    c.position.set(cx, C.dist * Math.sin(th), cz + C.dist * Math.cos(th)); c.rotation.set(-th, 0, 0); c.updateMatrixWorld();
  }
  // the still picture, loaded and decoded ahead, one for each layout
  const mirujoca = {};
  function slika(narrow) {
    const A = slike(narrow), k = narrow ? 'p' : 'l'; if (!A || !A.slika) return null; if (mirujoca[k]) return mirujoca[k];
    const i = new Image(); i.className = 'atl-still'; i.alt = ''; i.draggable = false; i.src = A.slika; if (i.decode) i.decode().catch(() => {}); i.onerror = () => { if (mirujoca[k] === i) delete mirujoca[k]; i.remove(); };
    return (mirujoca[k] = i);
  }

  function build(T3) {
    const e = el = document.createElement('div');
    e.className = 'dol atl'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Career: the map');
    e.innerHTML = '<div class="atl-caps">' + CAPS.map(capHtml).join('') + '</div><div class="atl-ui">' + headHtml() + '</div>';
    o.root.appendChild(e);
    W = Math.max(1, e.clientWidth); H = Math.max(1, e.clientHeight);
    R = { s: null, r: null, cv: null, still: null, cx: 0, cz: 0, vx: 0, vz: 0, drag: null, over: null, near: null, raf: 0, last: 0, frames: 0, verts: 0, geo: 0, v3: new T3.Vector3(), narrow: W < H };
    toni(T3); R.cam = kamera(T3); const A = slike(R.narrow);
    R.marks = CAPS.map(c => ({ c, top: A && A.tops[c.id], el: e.querySelector('[data-cap="' + c.id + '"]') })).filter(m => m.el);
    const s = zacni(R.narrow);
    R.still = slika(R.narrow); if (R.still) { R.still.classList.remove('off'); e.insertBefore(R.still, e.firstChild); }   // (the picture on the screen at once, until the world's first frame)
    if (s.done && !R.still) pritrdi(s); else if (!s.done) { kick(); if (s.g) setTimeout(() => nadaljuj(0), 30); }
    e.addEventListener('click', onClick);
    e.addEventListener('pointerdown', (ev) => { if (!R || !R.s || ev.target !== R.cv) return; R.drag = { x: ev.clientX, y: ev.clientY, cx: R.cx, cz: R.cz, t: performance.now(), px: ev.clientX, py: ev.clientY }; R.vx = R.vz = 0; });
    R.onMove = (ev) => {
      const d = R && R.drag; if (!d) return;
      const C = window.AtlasSvet.CAM, k = 2 * C.dist * Math.tan(C.fov / 2 * Math.PI / 180) / H, now = performance.now(), dt = Math.max(16, now - d.t);   // (a frame at least: pointer moves 1 ms apart gave thousands of units a second)
      R.vx = clamp(-(ev.clientX - d.px) * k / dt * 1000, -VMAX, VMAX); R.vz = clamp(-(ev.clientY - d.py) * k * 1.4 / dt * 1000, -VMAX, VMAX); d.px = ev.clientX; d.py = ev.clientY; d.t = now;
      setC(d.cx - (ev.clientX - d.x) * k, d.cz - (ev.clientY - d.y) * k * 1.4); kick();
    };
    R.onUp = () => { if (R && R.drag) { R.drag = null; if (calm()) R.vx = R.vz = 0; kick(); } };
    R.onSize = () => {
      if (!el || !R) return; W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight);
      if ((W < H) !== R.narrow) return turn();   // (a turn of the screen: the world again, in the other layout)
      if (R.r) R.r.setSize(W, H, false); kick();
    };
    R.onKey = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); back(); } };
    addEventListener('pointermove', R.onMove); addEventListener('pointerup', R.onUp); addEventListener('pointercancel', R.onUp); addEventListener('resize', R.onSize);
    document.addEventListener('keydown', R.onKey, true);
    void getComputedStyle(e).opacity; e.classList.add('on'); R.odprt = performance.now();   // (the fade begins with the first frame, not the second: on a slow machine a frame is a third of a second)
    requestAnimationFrame(() => {
      if (el !== e) return; glej(e, R);
      const pripni = () => { if (el !== e || !R || R.s || S !== s) return; if (stoji()) pritrdi(s); else setTimeout(pripni, 40); };
      if (s.done && !R.s) setTimeout(pripni, 260);   // (the world made ahead joins once the picture stands: its graphics context can hold a slow machine for a second)
    });
    kick();
  }
  function turn() {   // (the map built again after a turn of the screen; an open place's window closes with it)
    const e = el, r = R, T3 = window.THREE; el = null; R = null;
    teardown(e, r)();
    try { build(T3); } catch (err) { if (window.console) console.warn('[atlas]', err); const oo = o; if (el) { teardown(el, R)(); } el = null; R = null; o = null; if (oo && typeof oo.close === 'function') oo.close(); }
  }
  function setC(x, z) { const b = R.bounds; R.cx = clamp(x, b.x0, b.x1); R.cz = clamp(z, b.z0, b.z1); if (R.cx !== x) R.vx = 0; if (R.cz !== z) R.vz = 0; }   // (at the edge the glide stops)

  /* ---- the picture: the camera over the land, the capsules where their places are ---- */
  function kick() { if (R && !R.raf) { R.last = performance.now(); R.raf = requestAnimationFrame(frame); } }
  function frame(now) {
    if (!R) return;
    R.raf = 0;
    const dt = Math.min(.5, Math.max(0, (now - R.last) / 1000)); R.last = now;   // (the real time: on a slow machine the glide ends as soon, in fewer frames)
    let moving = false;
    if (!R.drag && (Math.abs(R.vx) > .05 || Math.abs(R.vz) > .05)) {
      const f = Math.exp(-dt * 4.5), g = (1 - f) / 4.5;   // (the exact way of a speed fading by e^-4.5t)
      setC(R.cx + R.vx * g, R.cz + R.vz * g); R.vx *= f; R.vz *= f; moving = Math.abs(R.vx) > .05 || Math.abs(R.vz) > .05;
      if (!moving) R.vx = R.vz = 0;
    }
    if (R.near) {   // (the close view instead of the map; k11, B: its frames averaged, a frame a tick until it has them all)
      if (R.near.draw) { if (R.near.draw(R.r, W, H, nearBox())) kick(); } else { R.near.fit(W, H, nearBox()); R.r.render(R.near.scene, R.near.cam); }
      R.frames++; return;
    }
    place();
    if (!R.s) return;   // (the still picture stands for the world)
    if (R.still && !(now - R.odprt > 150)) { kick(); return; }   // (the map whole on the screen first, with the picture; then the world's first frame, which a slow machine draws for long)
    R.r.render(R.scene, R.cam); R.frames++;
    if (R.still) { const i = R.still; R.still = null; i.classList.add('off'); setTimeout(() => { if (i.classList.contains('off')) i.remove(); }, calm() ? 0 : 260); }
    if (moving) kick();
  }
  function place() {
    const c = R.cam, narrow = W < H, sc = H / 1080; pogled(c, R.cx, R.cz, narrow, W / H);
    const v = R.v3, hd = el ? el.querySelector('.atl-head') : null, hx = hd ? hd.offsetLeft : 0, hy = hd ? hd.offsetTop + hd.offsetHeight : 0;
    for (const m of R.marks) {
      if (!m.top) { m.box = null; m.el.style.opacity = '0'; m.el.style.pointerEvents = 'none'; continue; }   // (no list of the places' points: with the world)
      v.set(m.top.x, m.top.y, m.top.z); v.project(c);
      const o = OFS[m.c.id], sx = (v.x + 1) * .5 * W + (o ? o[0] * sc : 0), sy = (1 - v.y) * .5 * H + (o ? o[1] * sc : 0), off = v.z > 1 || sx < -60 || sx > W + 60 || sy < 40 || sy > H + 200;
      const nx = m.el.classList.contains('nx'); let pin = clamp((PIN[m.c.id] || 24) * sc * (narrow ? .55 : 1), 10 * sc, Math.max(10 * sc, sy - (nx ? 86 : 64) * sc));   // (a capsule never over the picture's top edge: its pin shortens)
      m.el.style.setProperty('--pin', pin.toFixed(1) + 'px'); if (m.sc !== sc) { const e0 = m.el.querySelector('em'); m.sc = sc; m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; m.e2 = e0 ? e0.offsetWidth / 2 : 0; } 
      let dx = -(m.w - m.e2) / 2;   // (v21b: the capsule's middle over its pin)
      if (hd && !narrow && sy - pin - m.h < hy) dx -= clamp(sx + dx + m.w + 10 * sc - hx, 0, m.w * .4);   // (its name not under the stars and coins top right: a little to the left, its pin where it was)
      if (narrow) {   // (portrait: the whole capsule on the screen while its pin is, and not under the head: its pin shortens)
        if (sx >= 0 && sx <= W) dx = Math.max(6 + m.e2 - sx, Math.min(dx, W - 8 - m.w - sx));
        if (hd && sx + dx + m.w > hx) { const p = Math.max(10 * sc, Math.min(pin, sy - m.h - hy - (nx ? 20 : 3))); if (p !== pin) { pin = p; m.el.style.setProperty('--pin', pin.toFixed(1) + 'px'); } }
        m.box = off ? null : { l: sx + dx - m.e2, r: sx + dx + m.w, y: sy, pin, nx: nx ? 16 : 0 };
      }
      m.el.style.setProperty('--dx', dx.toFixed(1) + 'px');
      m.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
      m.el.style.opacity = off ? '0' : ''; m.el.style.pointerEvents = off ? 'none' : ''; m.el.style.zIndex = String(Math.round(sy));
    }
    if (narrow) {   // (portrait, a small phone: a capsule touching one below it goes up on a longer pin, from the lowest up)
      const L = R.marks.filter(m => m.box).sort((a, b) => (b.box.y - b.box.pin) - (a.box.y - a.box.pin));
      L.forEach((m, i) => { const a = m.box; for (let j = i - 1; j >= 0; j--) { const b = L[j].box, up = (a.y - a.pin) - (b.y - b.pin - L[j].h - b.nx) + 2;
        if (up > 0 && a.l < b.r && b.l < a.r) { a.pin += up; m.el.style.setProperty('--pin', a.pin.toFixed(1) + 'px'); } } });
    }
  }

  /* ---- a tap ---- */
  function shut() {
    if (R && R.mo) { R.mo.disconnect(); R.mo = null; }
    if (R && R.near) { R.near.dispose(); R.near = null; R.r.shadowMap.enabled = false; if (el) el.classList.remove('near'); kick(); }
    if (R && R.over) { R.over.remove(); R.over = null; const b = el && el.querySelector('.atl-tez'); if (b) b.setAttribute('aria-expanded', 'false'); }
    if (R) R.owner = null;
  }
  function tap(c) {
    shut(); const d = document.createElement('div'); d.className = 'atl-over'; d.innerHTML = napis(c);
    el.querySelector('.atl-ui').appendChild(d); R.over = d;
    return hasNear(c.id) ? near(c.id, d, '.atl-list') : Promise.resolve();
  }
  // a capsule: its action (MenuAtlas.on: the menu's sheet for every place, js/menu.js atlasActs); without the menu the name and the close view
  function openCap(c) {
    if (!acts[c.id]) return tap(c);   // (CIRCUIT and OPEN ROADS before SCHOOL: their sheet, locked, with TO SCHOOL)
    shut(); acts[c.id]({ close: () => close(true), root: el, view: o.view });
    const ws = el ? el.querySelectorAll('.km-ovoj') : [], w = ws[ws.length - 1];   // (outside the career no window: no close view either)
    return w && hasNear(c.id) ? near(c.id, w, '.km-okno') : Promise.resolve();
  }

  /* ---- the close view (step 3, 12. 12.): a place with a diorama as its picture; js/kariera-atlas-blizu.js loaded at the first tap ---- */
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
    R.owner = d; R.nearSel = sel; const r0 = R;
    return loadBlizu().then(() => new Promise((ok) => { const t = () => (R !== r0 || R.owner !== d || R.s || (S && S.err) ? ok() : setTimeout(t, 60)); t(); })).then(() => {   // (behind the window, when the world is there: the same renderer)
      if (!R || !R.s || R.owner !== d || !d.isConnected || !window.AtlasBlizu) return;   // (closed while it loaded)
      const n = window.AtlasBlizu.build(window.THREE, id); if (!n) return;
      R.near = n; R.vx = R.vz = 0; R.r.shadowMap.enabled = true;
      R.r.shadowMap.type = window.THREE.PCFShadowMap;   // (PCF reads the shadow's radius, js/kariera-atlas-blizu.js)
      el.classList.add('near'); d.classList.add('near'); kick();
      if (d !== R.over) { R.mo = new MutationObserver(() => { if (!d.isConnected) shut(); }); R.mo.observe(el, { childList: true }); }   // (the window closed: ✕, a tap beside it, a start)
    }).catch((err) => { if (window.console) console.warn('[atlas] close view', err); });
  }
  function nearBox() {   // (the free part of the screen: left of the list or the window, or above it on a narrow screen)
    const l = R.owner && R.owner.querySelector(R.nearSel || '.atl-list'), top = H * .11;
    if (!l) return { x0: 0, y0: top, x1: W, y1: H };
    const r = l.getBoundingClientRect(), o = el.getBoundingClientRect(), L = r.left - o.left, T = r.top - o.top;
    return L > W * .3 ? { x0: 0, y0: top, x1: L - 12, y1: H - 8 } : { x0: 0, y0: top, x1: W, y1: Math.max(top + 80, T - 8) };
  }
  function onClick(ev) {
    if (!R) return;
    const t = ev.target, q = (s) => (t && t.closest ? t.closest(s) : null);
    let b;
    if (q('[data-close]')) return close(false);
    if (q('[data-x]')) return shut();
    if (q('[data-tez]')) return tezOdpri();
    if ((b = q('[data-tezi]'))) return tezIzberi(+b.dataset.tezi);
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
    return () => {   // (the world stays, S: only the map's own things go)
      if (r && r.mo) r.mo.disconnect();
      if (r && r.near) { r.near.dispose(); if (!(R && R.near) && r.r) r.r.shadowMap.enabled = false; }
      if (r && r.cv && r.cv.parentNode === e) r.cv.remove();
      if (e) e.remove();
    };
  }
  function open(opts) {
    if (el) close(true);
    const T3 = window.THREE, v = opts && opts.view;
    if (!T3 || !window.AtlasSvet || !v || !v.atlas || !opts.root) return false;
    o = opts;
    try { build(T3); } catch (err) {
      if (window.console) console.warn('[atlas]', err);
      const end = teardown(el, R); el = null; R = null; o = null;
      try { end(); odvrzi(); } catch (_) { /* (the context already lost) */ }
      return false;
    }
    return true;
  }
  function close(now, tiho) {
    if (!el) return;
    const e = el, r = R, oo = o; el = null; R = null; o = null;
    const end = teardown(e, r);
    if (now || calm()) end(); else { e.classList.remove('on'); e.style.pointerEvents = 'none'; setTimeout(end, 230); }
    if (!tiho && oo && typeof oo.close === 'function') oo.close();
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
    pokriva: () => !!(el && W >= innerWidth - 1),   // (the whole screen under it unseen: js/game.js frame() does not draw it, nor while the map comes, which is there sooner; a tablet held upright has the menu in a column)
    root: () => el,
    on(id, fn) { if (typeof fn === 'function') acts[id] = fn; else delete acts[id]; },
    blizu(id) { const c = CAPS.find(x => x.id === id); if (!R || !c) return Promise.resolve(false); return Promise.resolve(openCap(c)).then(() => !!(R && R.near)); },   // (the close view as a tap opens it, behind its window if it has one: tools/atlas-posnetek.mjs --mesto, the tests)
    // (the phone test, tests/browser/atlas-telefon.test.mjs: the map drawn n times at each of the given camera spots, each frame waited for
    // (a pixel read back), the time a frame took and what it drew; the close view not)
    _mera(spots, n) {
      if (!R || !R.s || R.near) return null;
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
      if (!R || !R.s || R.near) return null;
      const gl = R.r.getContext(), px = new Uint8Array(4), ch = R.scene.children.filter(c => c.isMesh), vis = ch.map(c => c.visible), out = [];
      const t = (fn) => { fn(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const a = []; for (let k = 0; k < n; k++) { const t0 = performance.now(); R.r.render(R.scene, R.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t0); } a.sort((x, y) => x - y); return a[n >> 1]; };
      setC(0, 0); place();
      const all = t(() => ch.forEach((c, i) => { c.visible = vis[i]; })), none = t(() => ch.forEach(c => { c.visible = false; }));
      ch.forEach((c, i) => { if (vis[i]) out.push({ ime: (c.isInstancedMesh ? 'inst' : c.material.type.replace(/Mesh|Material/g, '')) + ':' + c.geometry.attributes.position.count + (c.isInstancedMesh ? 'x' + c.count : ''), ms: +(t(() => ch.forEach((d, j) => { d.visible = j === i; })) - none).toFixed(1) }); });
      ch.forEach((c, i) => { c.visible = vis[i]; }); kick();
      return { all: +all.toFixed(1), none: +none.toFixed(1), parts: out };
    },
    _R() {
      if (!R) return null;
      const i = R.s ? R.r.info.render : { calls: 0, triangles: 0 };   // (the still picture alone: nothing drawn, moving, as the world comes)
      return { calls: i.calls, tris: i.triangles, verts: R.verts, geo: R.geo, cx: R.cx, cz: R.cz, caps: R.marks.length, over: R.over ? 1 : 0, near: R.near ? R.near.verts : 0, moving: !!(R.raf || R.drag || !R.s), frames: R.frames, still: !!R.still };
    },
    // (the world made ahead: false none, 'teče' being made, true ready; the time-limit test, tests/browser/kariera-odziv.test.mjs)
    _svet: () => (!S ? false : S.err ? 'napaka' : S.done || 'teče'),
    // (tools/atlas-slike.mjs: the ground's picture (RGBA), the places' points and the still picture (a canvas) of a layout, all made at once)
    _peci(narrow, w, h) {
      if (el) close(true); odvrzi(); const T3 = window.THREE, s = { narrow, low: false }; window.AtlasSvet.teci(svet(T3, s, true));
      const cam = kamera(T3); let tla = null; s.scene.traverse((m) => { const t = m.material && (m.material.map || (m.material.uniforms && m.material.uniforms.map && m.material.uniforms.map.value)); if (t && t.image && t.image.data && (!tla || t.image.data.length > tla.data.length)) tla = t.image; });
      s.r.setPixelRatio(1); s.r.setSize(w, h, false); pogled(cam, 0, 0, narrow, w / h); s.r.render(s.scene, cam);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(s.cv, 0, 0); s.r.dispose(); s.r.forceContextLoss();
      return { tla, tops: s.tops, slika: c };
    },
  };

  /* ---- made ahead while the menu rests (1. 1. 2027) ---- */
  function straza() {   // once a second: a race has begun (the world away, its memory free), or the menu rests (the still picture, then the world)
    const g = window.__game; if (!g || el) return;
    if (g.screen === 'none') return odvrzi();
    if (!mirno() || !window.THREE || !window.AtlasSvet) return;
    const narrow = innerWidth < innerHeight; slika(narrow);
    if (S && S.narrow === narrow && (S.done ? S.low === lowNow() : true)) { if (S.g) nadaljuj(0); return; }
    if (S && S.done && S.narrow === narrow) odvrzi();   // (another level of detail chosen)
    zacni(narrow); nadaljuj(0);
  }
  if (typeof setInterval === 'function' && document.documentElement) {
    for (const t of ['pointerdown', 'touchmove', 'wheel', 'keydown']) addEventListener(t, () => { dotik = performance.now(); }, { passive: true, capture: true });
    setInterval(straza, 1000);
  }
})();
