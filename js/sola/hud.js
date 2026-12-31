/* Šola vožnje · hud (T12): the drive's HUD, its own DOM (#sola-hud inside #hud, classes in css/sola.css): the task's panel (name,
   instruction, progress, the pips of all the tasks), the time, the points, the knocked posts, the place in the town's race and its
   countdown, and the mode's own map (a canvas: the path by zones, the player, the rivals, the target). While the drive is on, body has
   the class sola-voz: css/sola.css hides with it the parts of the game's HUD the school has no use for (the game's map: ours takes its
   place, the corner signs and the co-driver, the place 1/1) — the game's css and its HUD stay as they are.

   Looks (the URL: ?solahud=a|b|c): a (default) as the approved mock-up: dark panels, the mint accents, the race bar at the bottom;
   b compact: the task on one line, no instruction's icon, the game's own map size; c light: light panels, the race bar at the top.

   What it reads (each part writes its own; a missing field, or a missing part, is simply not shown):
     ctx.state.vodenje   (T6, js/sola/vodenje.js)  { naloga, n, ime, navodilo, ico, napredek, tocke, cas, cilj, razdalja, krog, krogov, lokacija, sporocilo }
       naloga: the task under way, 1-based · n: how many tasks (else vseh, else the count of every part's tasks, else 8) · ime: its name ·
       navodilo: what to do now · ico: the instruction's icon 'S' straight, 'L' left, 'R' right, 'U' turn back, 'P' park, 'F' finish
       (or znak) · napredek: 0..1 of the task under way (a bar) · tocke: the points so far · cas: the time shown (s; else ctx.t) ·
       cilj: the lit ring { x, z, r } (or [x, z], or a number: m along the path), on the map and as the marker over the 3D view (the
       12 dashes round it, the diamond with lokacija + 1, the metres) · razdalja: m along the path to it (the map's dashed route; shown under the bar) · krog, krogov: the lit ring's index of the
       task's rings (shown »Krog 2/3« when more than one) ·
       sporocilo: the toast, { txt, t } (t: ctx.t when set; shown 2.5 s from then) or a string (2.5 s each time it changes)
     ctx.state.stebricki (T8, the posts)         { zbiti, vseh }
     ctx.state.dirka     (T10, the town's race)  { mesto, vseh, odstevanje, doCilja, napredek, cas }
       mesto: the place now (1-based) · vseh: cars in the race · odstevanje: s left to its start (> 0: the big countdown) ·
       doCilja: m to its finish · napredek: 0..1 of the race (the bar's marker) · cas: the race's own time (s)
   The rivals on the map: race.cars other than the player (their colour). The texts: tr through Lang (del.en). */
(function (g) {
  if (!g.Sola) return;
  const L = (s, ...a) => (g.Lang ? g.Lang.tr(s, ...a) : s);
  let FONT = 'system-ui, sans-serif';
  const MINT = '#3dffd0', BLUE = '#4d9bff', RED = '#ff5a4d';
  const ZONE = { parkirisce: 'Parkirišče', steza: 'Steza', mesto: 'Mesto' };
  const ZCOL = { parkirisce: 'rgba(176,188,204,.95)', steza: 'rgba(232,238,248,.95)', mesto: 'rgba(255,214,150,.95)' };
  const ICO = {
    S: '<svg viewBox="0 0 48 48"><path d="M24 6 L38 22 H29 V42 H19 V22 H10 Z" fill="currentColor"/></svg>',
    L: '<svg viewBox="0 0 48 48"><path d="M6 20 L20 6 V15 H30 Q40 15 40 25 V42 H30 V27 Q30 25 28 25 H20 V34 Z" fill="currentColor"/></svg>',
    U: '<svg viewBox="0 0 48 48"><path d="M10 28 L20 16 V23 Q20 8 32 8 Q42 8 42 20 V42 H33 V20 Q33 17 31 17 Q28 17 28 20 V23 L30 23 L20 40 Z" fill="currentColor"/></svg>',
    F: '<svg viewBox="0 0 48 48"><path d="M10 6 H14 V42 H10 Z" fill="currentColor"/><path d="M14 8 H40 V28 H14 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 8h9v7h-9zM32 8h8v7h-8zM23 15h9v6h-9zM14 21h9v7h-9zM32 21h8v7h-8z" fill="currentColor"/></svg>',
    R: '<svg viewBox="0 0 48 48"><path d="M42 20 L28 6 V15 H18 Q8 15 8 25 V42 H18 V27 Q18 25 20 25 H28 V34 Z" fill="currentColor"/></svg>',
    P: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="24" r="6" fill="currentColor"/></svg>',
  };
  const POST = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="18" rx="2" fill="#ff7a1a"/><rect x="9" y="7" width="6" height="3" fill="#fff"/><rect x="9" y="13" width="6" height="3" fill="#fff"/></svg>';

  const num = (v) => typeof v === 'number' && isFinite(v);
  const DOT = () => (g.Lang && g.Lang.cur === 'en' ? '.' : ',');   // (the decimal mark by the language: 12,7 s / 12.7 s)
  const fmtT = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + ':' + (r < 10 ? '0' : '') + r.toFixed(1) : r.toFixed(1)).replace('.', DOT()) + ' s'; };
  const look = () => { let v = ''; try { v = (new URLSearchParams(g.location && g.location.search || '')).get('solahud') || ''; } catch (e) { /* (no URL) */ } return /^[abc]$/.test(v) ? v : 'a'; };

  let mk = null, mkDrawn = false, mkBox = null, V3 = null;
  let root = null, el = {}, last = {}, acc = 0, macc = 0, map = null, toastT = 0, toastMsg = '';
  const hasDoc = () => typeof document !== 'undefined' && document.body;

  function build(ctx) {
    drop();
    if (!hasDoc()) return;
    const host = document.getElementById('hud') || document.body, lk = look();
    root = document.createElement('div'); root.id = 'sola-hud'; root.className = 'sola-' + lk; root.setAttribute('aria-live', 'polite');
    root.innerHTML =
      '<div class="sola-left">' +
        '<div class="sola-task"><div class="sola-k"><b>' + L('ŠOLA VOŽNJE') + '</b><span class="sola-n"></span></div>' +
          '<div class="sola-name"></div><div class="sola-pips"></div>' +
          '<div class="sola-tip"><i class="sola-ico"></i><span class="sola-ins"></span></div><div class="sola-bar"><i></i></div><div class="sola-kr"></div></div>' +
        '<div class="sola-chips"><span class="sola-time"></span><span class="sola-pts"></span><span class="sola-posts">' + POST + '<b></b><small>' + L('Stebrički') + '</small></span></div>' +
        '<div class="sola-toast"></div>' +
      '</div>' +
      '<div class="sola-map"><canvas></canvas><span class="sola-maplab"></span></div>' +
      '<div class="sola-race"><div class="sola-rh"><b class="sola-rname">' + L('DIRKA PO MESTU') + '</b><span class="sola-place"></span><span class="sola-rt"></span></div>' +
        '<div class="sola-track"><i class="sola-me"></i></div><div class="sola-rl"><span>' + L('START') + '</span><span class="sola-left2"></span><span>' + L('CILJ') + '</span></div></div>' +
      '<div class="sola-count"><b></b><span>' + L('PRIPRAVI SE') + '</span></div>' +
      '<div class="sola-vrsta"><div class="sola-vrsta-n"></div><div class="sola-vrsta-b"><i></i></div><div class="sola-vrsta-h sola-off"></div></div>';   // (preprosto: the one row)
    host.appendChild(root);
    try { FONT = getComputedStyle(root).fontFamily || FONT; } catch (e) { /* (no style) */ }
    mk = document.createElement('canvas'); mk.id = 'sola-mark'; host.insertBefore(mk, host.firstChild);   // (the lit ring's marker: under every HUD part)
    const q = (s) => root.querySelector(s);
    el = { task: q('.sola-task'), n: q('.sola-n'), name: q('.sola-name'), pips: q('.sola-pips'), tip: q('.sola-tip'), ico: q('.sola-ico'),
      ins: q('.sola-ins'), kr: q('.sola-kr'), bar: q('.sola-bar'), barI: q('.sola-bar i'), time: q('.sola-time'), pts: q('.sola-pts'), posts: q('.sola-posts'), postsN: q('.sola-posts b'),
      toast: q('.sola-toast'), map: q('.sola-map'), cv: q('.sola-map canvas'), maplab: q('.sola-maplab'), race: q('.sola-race'), rname: q('.sola-rname'), place: q('.sola-place'),
      rt: q('.sola-rt'), me: q('.sola-me'), rleft: q('.sola-left2'), count: q('.sola-count'), countN: q('.sola-count b'),
      vN: q('.sola-vrsta-n'), vB: q('.sola-vrsta-b i'), vH: q('.sola-vrsta-h') };
    document.body.classList.add('sola-voz'); document.body.classList.toggle('sola-preprosto', !!g.Sola.preprosto);
    last = {}; acc = 0; macc = 0; toastT = 0; toastMsg = '';
    map = ctx && ctx.track ? mapBase(ctx.track) : null;
    update(ctx, 0, true);
  }
  function drop() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    if (mk && mk.parentNode) mk.parentNode.removeChild(mk);
    root = null; el = {}; map = null; mk = null; mkDrawn = false;
    if (hasDoc()) document.body.classList.remove('sola-voz', 'sola-preprosto');
  }

  // set a text / a class / the shown state only when it changed (the DOM is touched ~15 times a second at most)
  function put(k, node, txt) { if (node && last[k] !== txt) { last[k] = txt; node.textContent = txt; } }
  function show(k, node, on) { if (node && last['v' + k] !== on) { last['v' + k] = on; node.classList.toggle('sola-off', !on); } }

  function taskCount(ctx) {
    let n = 0; for (const id in ctx.parts) { const p = ctx.parts[id]; if (Array.isArray(p.tasks)) n += p.tasks.length; }
    return n;
  }

  // the race panel's title: the race's own name (ctx.state.dirka.ime), else by the task (6 the sprint, 7 the second race, both on the circuit;
  // 8 the street race in the town), else by the zone
  const RACES = [[/sprint/i, 'ŠPRINT'], [/500/, 'DIRKA 250 m'], [/ulicn/i, 'ULIČNA DIRKA']], BY_N = { 6: 'ŠPRINT', 7: 'DIRKA 250 m', 8: 'ULIČNA DIRKA' };
  function raceName(ctx, V, D) {
    if (D.ime) return String(D.ime);
    const id = String(V.id || '');
    for (const [re, t] of RACES) if (re.test(id)) return L(t);
    if (BY_N[V.naloga]) return L(BY_N[V.naloga]);
    return L((ctx.zone && ctx.zone.id) === 'steza' ? 'DIRKA NA STEZI' : 'DIRKA PO MESTU');
  }

  // a finished race's result stays on the race panel for a few seconds (tekmeci-steza: 4 s) while the guide has already moved on to the
  // next task: the task panel then holds the race's own task (its name, line, bar), so both panels show the same race. Each race part
  // keeps one ctx.state.dirka object, so the task is remembered by that object while the race runs.
  const OWN = typeof WeakMap !== 'undefined' ? new WeakMap() : null, KEEP = ['naloga', 'id', 'ime', 'navodilo', 'ico', 'znak', 'napredek', 'krog', 'krogov', 'razdalja'];
  function raceTask(V, D) {
    if (!OWN || !D || typeof D !== 'object') return V;
    const fin = (num(D.napredek) && D.napredek >= 0.999) || (num(D.doCilja) && D.doCilja <= 0 && num(D.cas) && D.cas > 0), was = OWN.get(D);
    if (fin && was && was.id != null && was.id !== V.id) return Object.assign({}, V, was);
    if (!fin || !was) { const k = {}; for (const f of KEEP) if (f in V) k[f] = V[f]; OWN.set(D, k); }
    return V;
  }

  // the simple drive (js/sola/do-cilja.js): one row, the rings done of all with a bar, and under it the hint back to a ring driven past
  function vrsta(ctx) {
    const V = (ctx.state || {}).vodenje || {}, D = (ctx.parts || {})['do-cilja'], n = num(V.krogov) && V.krogov ? V.krogov : D && D.krogi ? D.krogi.length : 0;
    const ok = V.konec ? n : Math.min(n, num(V.lokacija) ? V.lokacija : 0), w = (n ? ok / n * 100 : 0).toFixed(1) + '%', h = D && D.namig || '';
    put('vn', el.vN, L('Krogi {0} / {1}', ok, V.konec && D && D.krogi ? D.krogi.length : n));
    if (last.vb !== w) { last.vb = w; el.vB.style.width = V.konec ? '100%' : w; }
    if (h) put('vh', el.vH, L(h));
    show('vh', el.vH, !!h);
  }

  function update(ctx, dt, force) {
    if (!root || !ctx) return;
    if (g.Sola.preprosto) { vrsta(ctx); return; }
    const S = ctx.state || {}, ST = S.stebricki || {}, D = S.dirka || {}, V = raceTask(S.vodenje || {}, S.dirka);
    // the task's panel
    const all = num(V.n) ? V.n : num(V.vseh) ? V.vseh : taskCount(ctx) || 8, cur = num(V.naloga) ? V.naloga : 0;
    put('n', el.n, cur ? L('Naloga {0}/{1}', cur, all) : '');
    put('name', el.name, V.ime ? String(V.ime) : ''); show('name', el.name, !!V.ime);
    const pk = all + ':' + cur;
    if (last.pips !== pk) { last.pips = pk; let h = ''; for (let i = 1; i <= Math.min(all, 16); i++) h += '<i class="' + (i < cur ? 'ok' : i === cur ? 'now' : '') + '"></i>'; el.pips.innerHTML = h; }
    put('ins', el.ins, V.navodilo ? String(V.navodilo) : ''); show('tip', el.tip, !!V.navodilo);
    const zn = V.ico || V.znak, ic = zn && ICO[zn] ? zn : ''; if (last.ico !== ic) { last.ico = ic; el.ico.innerHTML = ic ? ICO[ic] : ''; el.ico.classList.toggle('sola-off', !ic); }
    show('bar', el.bar, num(V.napredek)); if (num(V.napredek)) { const w = Math.round(Math.max(0, Math.min(1, V.napredek)) * 100) + '%'; if (last.bw !== w) { last.bw = w; el.barI.style.width = w; } }
    // the rings of the task (krog: the lit one's index, krogov: how many) and the metres to the lit one
    const kr = [];
    if (num(V.krogov) && V.krogov > 1 && num(V.krog) && V.krog >= 0) kr.push(L('Krog {0}/{1}', V.krog + 1, V.krogov));
    if (num(V.razdalja) && V.razdalja >= 0) kr.push(Math.round(V.razdalja) + ' m');
    put('kr', el.kr, kr.join(' · ')); show('kr', el.kr, kr.length > 0);
    // the chips: time, points, posts
    put('time', el.time, fmtT(num(V.cas) ? V.cas : ctx.t || 0));
    put('pts', el.pts, num(V.tocke) ? L('{0} točk', Math.round(V.tocke)) : ''); show('pts', el.pts, num(V.tocke));
    put('posts', el.postsN, num(ST.zbiti) ? String(ST.zbiti) + (num(ST.vseh) ? '/' + ST.vseh : '') : ''); show('posts', el.posts, num(ST.zbiti));
    // the toast
    const sp = V.sporocilo, stx = sp && typeof sp === 'object' ? sp.txt : sp;
    if (stx && sp && typeof sp === 'object' && num(sp.t)) {   // (T6: { txt, t }, t the ctx.t when it was set: shown 2.5 s from then)
      put('toast', el.toast, String(stx)); show('toast', el.toast, (ctx.t || 0) - sp.t < 2.5);
    } else {
      if (stx && stx !== toastMsg) { toastMsg = stx; toastT = 2.5; put('toast', el.toast, String(stx)); }
      if (!stx) toastMsg = '';
      toastT = Math.max(0, toastT - dt); show('toast', el.toast, toastT > 0);
    }
    // the town's race
    const inRace = num(D.mesto) || num(D.doCilja) || num(D.napredek);
    show('race', el.race, inRace);
    if (inRace) {
      put('rname', el.rname, raceName(ctx, V, D));
      // the place, never over the count (a car more in the order than in the field, or the count not yet written: »Mesto 5/4« was seen)
      const vs = num(D.vseh) && D.vseh >= 1 ? Math.round(D.vseh) : (ctx.race && ctx.race.cars ? ctx.race.cars.length : 0);
      const ms = num(D.mesto) ? Math.max(1, Math.round(D.mesto)) : 0;
      put('place', el.place, ms ? L('Mesto {0}/{1}', vs ? Math.min(ms, vs) : ms, vs || ms) : '');
      put('rt', el.rt, num(D.cas) ? fmtT(D.cas) : '');
      put('rleft', el.rleft, num(D.doCilja) ? L('še {0} m', Math.max(0, Math.round(D.doCilja))) : '');
      const p = num(D.napredek) ? Math.round(Math.max(0, Math.min(1, D.napredek)) * 1000) / 10 + '%' : '';
      if (last.me !== p) { last.me = p; el.me.style.left = p || '0%'; el.me.classList.toggle('sola-off', !p); }
    }
    const cd = num(D.odstevanje) && D.odstevanje > 0 ? Math.ceil(D.odstevanje) : 0;
    put('count', el.countN, cd ? String(cd) : ''); show('count', el.count, !!cd);
    // the map (10 times a second)
    macc += dt; if (force || macc >= 0.1) { macc = 0; drawMap(ctx, S.vodenje || {}); }
  }

  // ---- the map: the path by zones once into a canvas of its own (the base), the moving things over it each time
  function mapBase(T) {
    if (!T || !T.px || !T.N || typeof document === 'undefined') return null;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const W = 300, H = 206, k = 2, pad = 10, s = Math.min((W - 2 * pad) / Math.max(1, x1 - x0), (H - 2 * pad) / Math.max(1, z1 - z0));
    const ox = (W - (x1 - x0) * s) / 2, oz = (H - (z1 - z0) * s) / 2;
    const X = (x) => ox + (x - x0) * s, Z = (z) => oz + (z - z0) * s;
    const base = document.createElement('canvas'); base.width = W * k; base.height = H * k;
    const c = base.getContext('2d'); if (!c) return null;
    c.scale(k, k);
    const zones = g.Sola.DEF.zones, idx = (f) => Math.max(0, Math.min(T.N - 1, Math.round(f * (T.N - 1))));
    const run = (i0, i1) => { c.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? c.moveTo(X(T.px[i]), Z(T.pz[i])) : c.lineTo(X(T.px[i]), Z(T.pz[i])); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    const lw = (z) => Math.max(3, Math.min(9, z.hw * 2 * s));
    // the parking lot's plate (as the world draws it: js/sola.js geom)
    try { const P = g.Sola.geom(T).plate; c.fillStyle = 'rgba(12,18,28,.55)'; c.fillRect(X(P[0]) - 1.5, Z(P[2]) - 1.5, (P[1] - P[0]) * s + 3, (P[3] - P[2]) * s + 3); c.fillStyle = 'rgba(150,162,178,.7)'; c.fillRect(X(P[0]), Z(P[2]), (P[1] - P[0]) * s, (P[3] - P[2]) * s); } catch (e) { /* (no plate) */ }
    for (const z of zones) { run(idx(z.from), idx(z.to)); c.lineWidth = lw(z) + 2.5; c.strokeStyle = 'rgba(12,18,28,.6)'; c.stroke(); }
    for (const z of zones) { run(idx(z.from), idx(z.to)); c.lineWidth = lw(z); c.strokeStyle = ZCOL[z.id] || 'rgba(232,238,248,.95)'; c.stroke(); }
    // start and finish
    const tick = (i, col) => { const j = Math.min(T.N - 1, i + 1), a = Math.atan2(T.pz[j] - T.pz[i], T.px[j] - T.px[i]); c.save(); c.translate(X(T.px[i]), Z(T.pz[i])); c.rotate(a); c.fillStyle = col; c.fillRect(-1.2, -6, 2.4, 12); c.restore(); };
    tick(0, MINT); tick(T.N - 2, '#10161f');
    return { base, W, H, k, X, Z, s, T };
  }
  const colHex = (v) => (typeof v === 'number' ? '#' + ('00000' + (v >>> 0).toString(16)).slice(-6) : typeof v === 'string' ? v : BLUE);
  function pathAt(T, sM) { const i = Math.max(0, Math.min(T.N - 1, Math.round(sM / Math.max(1, T.len) * (T.N - 1)))); return [T.px[i], T.pz[i], i]; }
  function drawMap(ctx, V) {
    if (!map || !el.cv) return;
    const cv = el.cv, M = map, T = M.T;
    if (cv.width !== M.W * M.k) { cv.width = M.W * M.k; cv.height = M.H * M.k; }
    const c = cv.getContext('2d'); if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(M.base, 0, 0); c.setTransform(M.k, 0, 0, M.k, 0, 0);
    const race = ctx.race, P = race && race.player;
    // the target and the route to it
    let tg = null; const cl = V && V.cilj;
    if (num(cl)) tg = pathAt(T, cl); else if (Array.isArray(cl) && num(cl[0])) tg = [cl[0], cl[1]]; else if (cl && num(cl.x)) tg = [cl.x, cl.z];
    const toS = num(cl) ? cl : (tg && P && P.q && num(V.razdalja) ? P.q.s + V.razdalja : null);   // (T6: razdalja, m along the path to the lit ring)
    if (tg && P && P.q && toS != null) {
      const i0 = pathAt(T, P.q.s)[2], i1 = pathAt(T, toS)[2];
      if (i1 > i0) { c.beginPath(); for (let i = i0; i <= i1; i += 2) i === i0 ? c.moveTo(M.X(T.px[i]), M.Z(T.pz[i])) : c.lineTo(M.X(T.px[i]), M.Z(T.pz[i])); c.lineWidth = 1.7; c.strokeStyle = 'rgba(61,255,208,.9)'; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]); }
    }
    if (tg) { const x = M.X(tg[0]), z = M.Z(tg[1]); c.beginPath(); c.arc(x, z, 8.5, 0, 7); c.fillStyle = 'rgba(61,255,208,.25)'; c.fill(); c.beginPath(); c.arc(x, z, 4.4, 0, 7); c.fillStyle = MINT; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#06261f'; c.stroke(); }
    // the rivals
    if (race && Array.isArray(race.cars)) for (const o of race.cars) {
      if (!o || o === P || !num(o.x)) continue;
      c.beginPath(); c.arc(M.X(o.x), M.Z(o.z), 3.6, 0, 7); c.fillStyle = colHex(o.color); c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#fff'; c.stroke();
    }
    // the player: a red arrow
    if (P && num(P.x)) {
      c.save(); c.translate(M.X(P.x), M.Z(P.z)); c.rotate(num(P.h) ? P.h : 0);
      c.beginPath(); c.moveTo(8, 0); c.lineTo(-5.5, 5.2); c.lineTo(-2.5, 0); c.lineTo(-5.5, -5.2); c.closePath();
      c.fillStyle = RED; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#fff'; c.stroke(); c.restore();
    }
    const zid = ctx.zone && ctx.zone.id; put('maplab', el.maplab, zid && ZONE[zid] ? L(ZONE[zid]) : '');
  }

  // ---- the lit ring's marker (the mock-up's: the 12 white dashes round the ring, the diamond with the location's number above it,
  // the metres to it above that): a 2D canvas over the 3D view, its points projected with the camera (frame(cam), after the camera is set;
  // no draw call of the 3D view's own). T6 (js/sola/vodenje.js) draws the ring itself, its glow, wall and beam.
  const groundAt = (x, z) => { const h = g.Sola.ground ? g.Sola.ground(x, z) : 0; return num(h) ? h : 0; };
  function mark(cam) {
    const cv = mk; if (!cv || !cam) return;
    if (!V3) { if (!g.THREE) return; V3 = new g.THREE.Vector3(); }
    const ctx = g.Sola.ctx, V = ctx && ctx.state && ctx.state.vodenje, cl = V && V.cilj;
    const on = !!(cl && num(cl.x) && num(cl.z) && !(g.Sola.cur && g.Sola.cur.done));
    if (!on && !mkDrawn) return;
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, g.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const c = cv.getContext('2d'); if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); mkDrawn = false;
    if (!on) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pr = (x, y, z) => { V3.set(x, y, z).project(cam); return V3.z > -1 && V3.z < 1 ? [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H] : null; };
    const gy = groundAt(cl.x, cl.z), p0 = pr(cl.x, gy, cl.z), p1 = pr(cl.x, gy + 1, cl.z); if (!p0 || !p1) return;
    const ppm = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);   // (screen px for a metre there)
    const P = ctx.race && ctx.race.player;
    const dist = num(V.razdalja) ? V.razdalja : P && num(P.x) ? Math.hypot(P.x - cl.x, P.z - cl.z) : 0;
    // the dashes, turning slowly
    const R = (num(cl.r) ? cl.r : 3.3) + 0.75, h = 0.45 / R, a0 = (ctx.t || 0) * 0.5;
    c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = Math.max(1.5, Math.min(6, 0.22 * ppm));
    c.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = a0 + k * Math.PI / 6, q0 = pr(cl.x + Math.cos(a - h) * R, gy + 0.06, cl.z + Math.sin(a - h) * R);
      const q1 = q0 && pr(cl.x + Math.cos(a + h) * R, gy + 0.06, cl.z + Math.sin(a + h) * R);
      if (q0 && q1) { c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); }
    }
    c.stroke(); mkDrawn = true;
    // the diamond with the number (the ring's place in the drive: the locations reached + 1, else the task)
    const far = dist > 60, pb = pr(cl.x, gy + (far ? 4.2 : 5.2), cl.z), pt = pr(cl.x, gy + (far ? 6.0 : 7.1), cl.z);
    const nr = num(V.lokacija) ? V.lokacija + 1 : num(V.naloga) ? V.naloga : '';
    // (the simple drive's row »Krogi 0 / 19« on top, with its hint: a ring close by has its number up there, on a phone right over the row.
    // The metres and under them the diamond then stop below the row; mkBox: the two's box and the row's bottom, for the test)
    const rowB = g.Sola.preprosto && el.vN ? el.vN.parentNode.getBoundingClientRect().bottom - cv.getBoundingClientRect().top + 4 : -1e9;
    mkBox = null;
    if (pb) {
      const sz = Math.max(30, Math.min(66, 3 * ppm)), r = sz / 2, mh = pt && dist > 0 ? Math.max(12, Math.min(18, 1.1 * ppm + 8)) * 1.3 : 0;   // (mh: the metres' height)
      pb[1] = Math.max(pb[1], rowB + mh + r); mkBox = { top: pb[1] - r - mh, row: rowB };
      c.save(); c.translate(pb[0], pb[1]);
      c.beginPath(); c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); c.closePath();
      c.lineJoin = 'round'; c.fillStyle = '#0f2e34'; c.strokeStyle = MINT; c.lineWidth = Math.max(2.5, sz * 0.08);
      c.shadowColor = 'rgba(61,255,208,.55)'; c.shadowBlur = sz * 0.3; c.fill(); c.shadowBlur = 0; c.stroke();
      if (nr !== '') { c.fillStyle = '#fff'; c.font = '900 ' + Math.round(sz * 0.44) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(nr), 0, sz * 0.03); }
      c.restore();
    }
    if (pt && dist > 0) {
      const fs = Math.max(12, Math.min(18, 1.1 * ppm + 8)), y = Math.max(rowB + fs * 0.6, pb ? Math.min(pt[1], pb[1] - Math.max(30, Math.min(66, 3 * ppm)) / 2 - fs * 0.7) : pt[1]);
      c.font = '800 ' + Math.round(fs) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3.5; c.strokeStyle = 'rgba(6,20,24,.85)'; c.lineJoin = 'round'; const tx = Math.round(dist) + ' m';
      c.strokeText(tx, pt[0], y); c.fillStyle = '#fff'; c.fillText(tx, pt[0], y);
    }
  }

  g.Sola.add({
    id: 'hud',
    made(race, ctx) { build(ctx); },
    begin(race, ctx) { if (!root) build(ctx); update(ctx, 0, true); },
    step(dt, P, ctx) { if (g.Sola.cur && g.Sola.cur.done) return; acc += dt; if (acc < 1 / 15) return; update(ctx, acc); acc = 0; },
    end(ctx) { if (g.Sola.preprosto) update(ctx, 0, true); },   // (step() is over by now: the last ring in the row, »Krogi 19 / 19«)
    stop() { drop(); },
    world() { return { frame: mark }; },
    // (for the tests: draw now, whatever the time since the last; the map's base)
    now(ctx) { update(ctx || g.Sola.ctx, 0, true); return !!root; },
    get map() { return map; },
    get mark() { return mkBox; },
    en: {
      'ŠOLA VOŽNJE': 'DRIVING SCHOOL', 'Stebrički': 'Posts', 'DIRKA PO MESTU': 'TOWN RACE', 'START': 'START', 'CILJ': 'FINISH', 'PRIPRAVI SE': 'GET READY',
      'Parkirišče': 'Parking lot', 'Steza': 'Circuit', 'Mesto': 'Town', 'Naloga {0}/{1}': 'Task {0}/{1}', 'Krog {0}/{1}': 'Ring {0}/{1}', 'Krogi {0} / {1}': 'Rings {0} / {1}', '{0} točk': '{0} pts',
      'Mesto {0}/{1}': 'Place {0}/{1}', 'še {0} m': '{0} m to go',
      'ŠPRINT': 'SPRINT', 'DIRKA 250 m': '250 m RACE', 'ULIČNA DIRKA': 'STREET RACE', 'DIRKA NA STEZI': 'CIRCUIT RACE',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
