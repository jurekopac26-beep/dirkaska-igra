/* =========================================================================
   Real Roads Atlas — the menu: main menu, Single race (mode, track, car, weather), the intro before a race (the globe, the helicopter's
   flight, the country's music), the credits. It lives in a shadow root of its own (css/menu.css), so nothing of the game's page
   reaches it and it reaches nothing of the game's: the game talks to it through Menu.init(bridge) (js/game.js, "the menu's bridge")
   and Menu.show(screen), and the menu to the game through that bridge. The texts are in English (js/menu-data.js and here).
   Made from maketa-menija (the standalone mockup, kept as it was) and now part of the game: edit it here.
   ========================================================================= */
(function () {
  'use strict';
  const D = window.MENU;
  // the route maps, the flights and the globe's journey (js/routes.js, js/journey.js, js/intro-data.js: 0.14 MB gzip) come only with
  // the track step (I17, step 6: index.html <link data-lazy="karte-…">, js/leno.js); until then a track has no map, and the step is drawn again once
  // they are here. A race waits for them in beforeRace (its flight). js/geo.js stays at the start: the race's sound reads its climate.
  let RT = window.ROUTES || {}, XI = window.INTRO || {}, karteOk = !!window.ROUTES, karteAsk = false, karteFail = false;   // karteFail: they did not come, a race goes without them (no new try before every race)
  function karte(next) {
    if (karteOk || !G || !G.lazy) { if (next) next(); return; }
    const done = () => { karteOk = true; RT = window.ROUTES || {}; XI = window.INTRO || {}; };
    if (next) { G.lazy('karte', () => { done(); next(); }, () => { karteFail = true; next(); }); return; }
    if (karteAsk) return; karteAsk = true;
    G.lazy('karte', () => { done(); refresh(); }, () => { karteAsk = false; });
  }
  let G = null;                 // the game's bridge (Menu.init)
  let host = null, app = null;  // the element in the game's page, and the menu's own frame in its shadow root
  const $ = (s, el) => (el || app).querySelector(s);

  /* ---------------- small helpers ---------------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n) => Number(n).toLocaleString('en-US');
  const laps = (n) => n + (n === 1 ? ' lap' : ' laps');
  const clock = (s) => Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0');

  /* ---------------- a browser that darkens the page by force ----------------
     Samsung Internet's dark mode (by default) repaints every page as it is drawn and tells it the player prefers light, so the
     page's own color-scheme: dark (index.html, the CSS) cannot stop it: white turns black, gold brown, the kerb's white stripes dark
     (the 3D world, a WebGL canvas, is spared). No page can switch it off, so the title says where the player can (darkSheet). Found
     with Chrome's own probe: the system colour Canvas in a light element is white unless the browser forces dark. A browser that
     also reports prefers dark (Chrome's auto-dark) respects the game's color-scheme and leaves it as it is: nothing to say. The page
     temni-nacin.html shows the same probe and what each way of painting looks like in such a browser. */
  const isSamsung = () => /SamsungBrowser/i.test(navigator.userAgent);
  function forcedDark() {
    if (window.Sence && Sence.on) return false;   // (js/sence.js draws the colours past it: nothing to say)
    try {
      if (matchMedia('(prefers-color-scheme: dark)').matches) return false;
      const d = document.createElement('div'); d.style.cssText = 'display:none;background-color:canvas;color-scheme:light';
      document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove();
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(c);   // (a browser without the keyword: transparent, not dark)
      return !!m && (m[4] == null || +m[4] > 0.5) && (299 * m[1] + 587 * m[2] + 114 * m[3]) / 1000 < 128;
    } catch (_) { return false; }
  }
  const darkTipOff = () => { try { return localStorage.getItem('tdgp-darktip') === 'off'; } catch (_) { return false; } };
  // shown once a visit: the tab's session (the garage and the game's own reloads are the same visit; without storage: this page)
  let darkMem = false;
  const darkTold = () => { try { return darkMem || sessionStorage.getItem('tdgp-darktold') === '1'; } catch (_) { return darkMem; } };
  const setDarkTold = (v) => { darkMem = v; try { if (v) sessionStorage.setItem('tdgp-darktold', '1'); else sessionStorage.removeItem('tdgp-darktold'); } catch (_) { /* memory only */ } };
  // the game in Chrome on Android (an intent: Samsung Internet hands it to the system; without Chrome the same address again), with the
  // address it was opened with: game.js takes a friend's challenge or ghost from the hash and clears it as it starts (the garage's way
  // back, zaslon and avto, stays behind)
  const ARRIVED = (() => { try { const P = new URLSearchParams(location.search); P.delete('zaslon'); P.delete('avto'); const q = P.toString(); return (q ? '?' + q : '') + location.hash; } catch (_) { return ''; } })();
  const chromeUrl = () => { const u = location.origin + location.pathname + ARRIVED; return 'intent://' + u.replace(/^https?:\/\//, '') + '#Intent;scheme=' + location.protocol.slice(0, -1) + ';package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(u) + ';end'; };

  /* ---------------- icons ---------------- */
  const I = {
    wheel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#ffc629" stroke-width="2.6"/><circle cx="12" cy="12" r="2.4" fill="#ffc629"/><path d="M3.5 11h6M14.5 11h6M12 14.5v6" stroke="#ffc629" stroke-width="2.6"/></svg>',
    back: '<svg viewBox="0 0 22 22"><path d="M14 4 7 11l7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 18 18"><path d="m7 3 6 6-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bigcup: '<svg class="bigcup" viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 4.5h13v7.5a6.5 6.5 0 0 1-13 0z" fill="#ffc629" stroke="#8a6200" stroke-width=".8"/><path d="M9.6 7H5.8a4.2 4.2 0 0 0 4.6 5.8M22.4 7h3.8a4.2 4.2 0 0 1-4.6 5.8" fill="none" stroke="#ffc629" stroke-width="2" stroke-linecap="round"/><path d="M14.3 18h3.4v5h-3.4z" fill="#e0a40a"/><path d="M10.5 23.5h11v3.8h-11z" fill="#ffc629" stroke="#8a6200" stroke-width=".8"/><path d="M12 6.5h2.2v6.2a2 2 0 0 1-2.2-2z" fill="rgba(255,255,255,.55)"/></svg>',
    lock: (c) => '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="' + c + '"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="' + c + '" stroke-width="2.4"/></svg>',
    coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc629"/><circle cx="12" cy="12" r="7" fill="none" stroke="#b07d00" stroke-width="1.6"/><path d="M12 7.6l1.3 2.7 2.9.4-2.1 2 .5 2.9L12 14.3l-2.6 1.3.5-2.9-2.1-2 2.9-.4z" fill="#b07d00"/></svg>',   // (a gold coin with a star: the money)
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc629"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1b1b1b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bolt: '<svg width="20" height="24" viewBox="0 0 22 24"><path d="M13 1.5 3.5 14h6.5l-1.5 8.5L19 10h-6.8z" fill="#fff"/></svg>',
    weight: '<svg width="22" height="24" viewBox="0 0 22 24"><path d="M7.5 7a3.5 3.5 0 1 1 7 0" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M4.5 9h13l2.5 12.5H2z" fill="#fff"/><text x="11" y="19" text-anchor="middle" font-family="ApexMenu, Roboto, Arial" font-weight="900" font-size="7" fill="#0e1a2c">KG</text></svg>',
    drive: '<svg width="22" height="24" viewBox="0 0 22 24"><rect x="2" y="2.5" width="5" height="8" rx="1.5" fill="#fff"/><rect x="15" y="2.5" width="5" height="8" rx="1.5" fill="#fff"/><rect x="2" y="13.5" width="5" height="8" rx="1.5" fill="#fff"/><rect x="15" y="13.5" width="5" height="8" rx="1.5" fill="#fff"/><path d="M7 6.5h8M7 17.5h8M11 6.5v11" stroke="#fff" stroke-width="2"/></svg>',
    gears: '<svg width="21" height="24" viewBox="0 0 22 24"><path d="M4 4v16M11 4v16M18 4v8M4 12h14" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round"/><circle cx="18" cy="4" r="2.6" fill="#fff"/></svg>',
    globe: '<svg width="22" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="2"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="#fff" stroke-width="1.6"/></svg>',
    people: '<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4" fill="#fff"/><path d="M2.5 20c.6-4 3.2-6 6.5-6s5.9 2 6.5 6z" fill="#fff"/><circle cx="17" cy="9" r="2.6" fill="rgba(255,255,255,.7)"/><path d="M15.6 13.4c3 .1 5.2 2 5.9 5.6h-4.6" fill="rgba(255,255,255,.7)"/></svg>',
    motor: '<svg viewBox="0 0 24 24"><path d="M3 10h2.5V8H8V6h6v2h2.5l2 2H21v6h-2.5l-2 2.5H8.5L5.5 16H3z" fill="#fff"/></svg>',
    tyre: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="12" cy="12" r="3.4" fill="#fff"/></svg>',
    brake: '<svg viewBox="0 0 24 24"><circle cx="11" cy="13" r="8" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="11" cy="13" r="2.6" fill="#fff"/><path d="M15 3.5a9.5 9.5 0 0 1 6 6.5" fill="none" stroke="#ff5145" stroke-width="3.2" stroke-linecap="round"/></svg>',
    wing: '<svg viewBox="0 0 24 24"><path d="M2 7h20l-2.5 4H4.5z" fill="#fff"/><path d="M7 11v7M17 11v7" stroke="#fff" stroke-width="2.4"/><path d="M4 19h16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    cog: '<svg viewBox="0 0 24 24"><path d="M10.3 2h3.4l.5 2.6 1.8.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.8 2.6.5v3.4l-2.6.5-.8 1.8 1.5 2.2-2.4 2.4-2.2-1.5-1.8.8-.5 2.6h-3.4l-.5-2.6-1.8-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.8L2 13.7v-3.4l2.6-.5.8-1.8-1.5-2.2 2.4-2.4 2.2 1.5 1.8-.8z" fill="#fff"/><circle cx="12" cy="12" r="3.6" fill="#4a505c"/></svg>',
    podium: '<svg viewBox="0 0 26 26"><path d="M9 6h8v17H9zM1.5 12h7.5v11H1.5zM17 15h7.5v8H17z" fill="#fff"/><path d="M13 1.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="#ffc629"/></svg>',
    wifi: '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.4a9.3 9.3 0 0 1 12.4 0M9 15.7a4.6 4.6 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="19.3" r="1.7" fill="#fff"/></svg>',
    key: '<svg width="26" height="26" viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M12.5 12H21M18 12v3.5M21 12v2.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    bolt2: '<svg width="26" height="26" viewBox="0 0 22 24"><path d="M13 1.5 3.5 14h6.5l-1.5 8.5L19 10h-6.8z" fill="#fff"/></svg>',
    rain: '<svg width="22" height="24" viewBox="0 0 24 24"><path d="M6.5 15a4.5 4.5 0 0 1 .7-8.9A6 6 0 0 1 18.4 8 3.6 3.6 0 0 1 18 15z" fill="#fff"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="#3fd0ff" stroke-width="2" stroke-linecap="round"/></svg>',
    watch: '<svg width="22" height="24" viewBox="0 0 24 24"><circle cx="12" cy="14" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 14V9.4" stroke="#3fd0ff" stroke-width="2.2" stroke-linecap="round"/><path d="M9.4 2.6h5.2M12 2.6v3.2M18.6 6.4l1.6-1.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };
  Object.assign(I, {   // (the career's four cards, the title's small buttons)
    medalBig: '<svg class="bigcup" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 2h5l2 7h-5zM23 2h-5l-2 7h5z" fill="#3fd0ff"/><circle cx="16" cy="20" r="9" fill="#ffc629" stroke="#8a6200" stroke-width=".9"/><path d="M16 14.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#8a6200"/></svg>',
    wheelBig: '<svg class="bigcup" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="16" cy="16" r="3.4" fill="#ffc629"/><path d="M16 19.4V28M12.9 14.4 5 12M19.1 14.4 27 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    starBig: '<svg class="bigcup" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l3.6 7.5 8.2 1-6 5.6 1.6 8.1L16 21.2 8.6 25.2l1.6-8.1-6-5.6 8.2-1z" fill="#ffc629" stroke="#8a6200" stroke-width=".9"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shrink: '<svg class="shr" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flask: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3h7M10 3v6.2L4.8 18.4A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.4 15.2h9.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  });

  /* ---------------- the game's tracks as the menu shows them ---------------- */
  const MODES = D.modes.concat([{ id: 'duel', name: 'Traffic duel', sub: 'One rival, real traffic on the open road.', chip: '1 RIVAL · TRAFFIC', img: 'assets/menu/multiplayer.webp' },
    { id: 'elim', name: 'Elimination', sub: 'Every 30 s the last cars are out.', chip: 'LAST ONE LEFT', img: 'assets/menu/mode-race.webp' },
    { id: 'pursuit', name: 'Pursuit', sub: 'Drive the patrol car, catch the fugitive.', chip: 'CATCH IN 3:00', img: 'assets/menu/mode-chase.webp' },   // (Zabava: docs/zabava.md)
    { id: 'endless', name: 'Endless traffic', sub: 'Ever denser traffic. Overtakes add time.', chip: 'THREE HITS AND OUT', img: 'assets/menu/mode-endless.webp' },   // (docs/neskoncna-voznja.md)
    { id: 'drag', name: 'Drag race', sub: '402 m from a standstill, you shift the gears.', chip: '1 RIVAL · 402 M', img: 'assets/menu/mode-trial.webp' }]);   // (Zabava, the drag race: docs/drag-dirka.md)
  const GAME_MODE = { race: 'race', chase: 'police', trial: 'tt', duel: 'traffic', elim: 'elim', pursuit: 'lov', endless: 'endless', drag: 'drag' }, MENU_MODE = { race: 'race', police: 'chase', tt: 'trial', traffic: 'duel', elim: 'elim', lov: 'pursuit', endless: 'endless', drag: 'drag' };
  const W_SET = ['dry', 'rain', 'random', 'change'];   // (the rain over the picture: none, falling, coming and going; Changing the same, slower)
  // the first sentences of the game's description of a track (the card has room for about two lines)
  const shortDesc = (s) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= 130) return s; const m = /^(.{40,130}?[.!?])(\s|$)/.exec(s); if (m) return m[1]; const c = s.slice(0, 130).search(/[,;:][^,;:]*$/); return c > 50 ? s.slice(0, c) + '.' : s.slice(0, 127).replace(/\s+\S*$/, '') + '…'; };
  let TR = [];
  // every track in one list: the real ones from the shortest to the longest, then the ones awaiting the user's choice (pending: true, one of
  // them stays a real track, the others become test tracks; until then real ones in the game, only the menu shows them apart), then the
  // test tracks, each group the same way (equal lengths: by id). The lengths are the menu's table (MENU.lens, tools/menu-lens.js): building
  // every track to measure it would take seconds on a phone
  const lenOf = (d) => (D.lens || {})[d.id] || 0;
  function buildTracks() {
    const st = (d) => D.stanje(d), gr = (d) => st(d) === 'test' ? 'test' : (d.rally || d.descent && d.timeTrial) ? 'rally' : d.open ? 'road' : 'circuit';   // (a descent against the clock alone, Katu-Jaryk: a rally; one with a race and traffic, Sa Calobra, or with rivals, Ngorongoro: an open road)
    TR = G.defs().filter(d => !d.variantOf).map(d => {
      const en = d.en || {}, full = en.name || d.name, k = full.lastIndexOf(', ');
      const t = { id: d.id, def: d, name: k > 0 ? full.slice(0, k) : full, country: k > 0 ? full.slice(k + 2) : '', desc: shortDesc(en.desc || d.desc),
        modes: G.modesOf ? G.modesOf(d) : d.modes ? d.modes.slice() : d.timeTrial ? ['tt'] : ['race'], trial: !!d.timeTrial };
      Object.defineProperties(t, {
        test: { get() { return st(d) === 'test'; } }, pending: { get() { return st(d) === 'pending'; } }, group: { get() { return gr(d); } },   // (read as the menu makes a list, as pending: a test may make a test track real for a while)
        tag: { get() { return ({ circuit: 'CIRCUIT', road: 'OPEN ROAD', rally: 'RALLY', test: 'TEST' })[gr(d)]; } },
        km: { get() { if (lenOf(d)) return lenOf(d) / 1000; const T = G.track(d.id); return (d.open ? T.raceLen : T.len) / 1000; } },
        corners: { get() { const n = (D.ncorners || {})[d.id]; return n != null ? n : G.track(d.id).corners.length; } },   // (the real tracks': MENU.ncorners, tools/menu-lens.js)
        laps: { get() { return d.open ? 1 : G.lapsOf(d); } },
        rec: { get() { return G.record(d); } },
      });
      return t;
    });
    const rank = (t) => t.test ? 2 : t.pending ? 1 : 0;
    TR.sort((a, b) => (rank(a) - rank(b)) || (lenOf(a.def) - lenOf(b.def)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }
  const trackById = (id) => TR.find(t => t.id === id);
  /* NEUPORABNO (CLAUDE.md, »Pred izidom: NEUPORABNO«; the user's decisions of 9. 11. 2026): what does not go into version 1.0 waits behind the
     title's NEUPORABNO button (nuSheet): the test tracks and the ones awaiting the user's choice (pending), the missions, the two cups of test
     tracks and NEW VERSION · TEST 1. Everywhere else the menu shows the real tracks only (the title, the track step, the quick list, the Earth).
     A hidden track chosen there opens the track step of the hidden tracks (nuOn): its list, its quick list (NEUPORABNO again), its Earth */
  const hidden = (t) => !!t && (t.test || t.pending);   // (MENU.stanje, js/menu-data.js: the kept frozen tracks are real ones here, Giza and Harju hidden)
  let nuOn = false;
  // the track the game stands on; a hidden one only behind NEUPORABNO (else a new player's: js/game.js firstTrackId; where the mode
  // does not have it, the mode's first real one)
  const gameTrack = () => { const c = trackById(G.baseId(G.S.track)); if (c && (!hidden(c) || nuOn)) return c; const f = G.firstTrack && trackById(G.firstTrack()); return f && !hidden(f) && inMode(f) ? f : TR.find(t => !hidden(t) && inMode(t)) || TR.find(t => !hidden(t)) || TR[0]; };
  const carImg = (m, ci) => 'assets/cars/img/' + m.id + '-' + ci + '.webp';
  const HAS_CAR_IMG = ['kaze', 'vortex', 'pico', 'strega', 'rally', 'formula'];
  const shownId = (t) => t.id === 'pikes' && G.S.pkRoad === 'pikesg' ? 'pikesg' : t.id;
  const trackImg = (t, wet) => D.slika(shownId(t), wet);   // (MENU.slika, js/menu-data.js)
  const dio = (t) => '<div class="dio"><div class="isl" style="animation-delay:-' + Math.round(performance.now() % 5000) + 'ms">' +
    '<img src="' + trackImg(t) + '" alt="3D model of the ' + esc(t.name) + ' track"><img class="wet" src="' + trackImg(t, true) + '" alt=""></div></div>';
  const weatherIdx = () => { const w = G.S.weather; return w === 'rain' || w === 'storm' ? 1 : w === 'random' ? 2 : w === 'change' ? 3 : 0; };
  const modeOf = (id) => MODES.find(m => m.id === id) || MODES[0];
  const money = () => G.career() ? G.career().money : null;

  /* ---------------- view state ---------------- */
  let screen = 'title', shown = '', titleSub = null, panelH = 0, mode = 'race', trackIdx = 0, cam = 1, sheet = null, sheetOn = false;
  // the camera the track step opens with (the player's choice, stran Odločitve m5: 1 until then): 1 the map, 2 the flyover, 3 the corner;
  // 0 the one chosen last (the setting menuCam). Back from a race or the garage it shows the one it had
  const CAM_OPEN = 1;
  // the ordinary list (Circuit race's, outside NEUPORABNO) has the time trials too (def.timeTrial: Ouninpohja, Katu-Jaryk, Tapini, Pikes Peak; the
  // user, 24. 12. 2026), marked Time trial and driven as one: way(t), the mode a track is driven in, the list's own but there. hillRace: Pikes
  // Peak has a race too, a tap on the row's mode away (rowNext), kept as the player goes on to other tracks
  let hillRace = false;
  const inRace = (t) => mode === 'race' && !nuOn && t.trial;
  const way = (t) => t && inRace(t) && !(hillRace && t.modes.includes('race')) ? 'trial' : mode;
  const inMode = (t) => t.modes.includes(GAME_MODE[mode]) || inRace(t);
  const TRACKS = () => TR.filter(t => inMode(t) && hidden(t) === nuOn);   // (the mode's real tracks, behind NEUPORABNO its hidden ones; the list goes round: after the last track the first again)
  const curTrack = () => TRACKS()[trackIdx] || null;
  const wxMode = () => G.S.season === 'winter' && !nwT() ? (weatherIdx() ? 'snow' : 'dry') : W_SET[weatherIdx()];   // (winter: the rain falls as snow)

  /* ---------------- the weather on the track model: the wet model fades in and rain falls; Random swaps between the two, Changing too, slower;
     in winter snow falls (a cold, light veil, the model dry) ---------------- */
  const wx = (function () {
    const cv = document.createElement('canvas'); cv.className = 'rainfx'; cv.setAttribute('aria-hidden', 'true');
    const ctx = cv.getContext('2d'), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drops = [], flakes = [], raf = 0, a = 0, want = 0, last = 0, W = 0, H = 0, dpr = 1, timer = 0, wet = false, mode = '', snow = false;
    function fit() {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width || (r.width === W && r.height === H)) return;
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      drops = Array.from({ length: Math.round(W * H / 1000) }, () => ({ x: Math.random() * (W + 60) - 60, y: Math.random() * H, l: 14 + Math.random() * 18, v: 640 + Math.random() * 400, o: 0.35 + Math.random() * 0.45 }));
      flakes = Array.from({ length: Math.round(W * H / 1800) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2, v: 30 + Math.random() * 40, p: Math.random() * 6.3, w: 0.5 + Math.random() * 1.2 }));
    }
    function frame(t) {
      raf = 0; const el = last ? (t - last) / 1000 : 0.016, dt = Math.min(0.05, el); last = t;   // (the fade follows the clock, the drops a capped step)
      a = want > a ? Math.min(want, a + el / 0.5) : Math.max(want, a - el / 0.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (a > 0 && snow) {   // (the snow: a light veil, the flakes drifting down, the big ones nearer and faster)
        ctx.fillStyle = 'rgba(214, 226, 242, ' + (0.16 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff';
        for (const f of flakes) {
          f.y += f.v * (0.55 + f.r / 3.5) * dt; f.p += f.w * dt; f.x += Math.sin(f.p) * 16 * dt;
          if (f.y - f.r > H) { f.y = -f.r - Math.random() * 20; f.x = Math.random() * W; }
          ctx.globalAlpha = a * Math.min(1, 0.5 + f.r / 5); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (a > 0) {
        ctx.fillStyle = 'rgba(14, 22, 34, ' + (0.26 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);   // (the overcast: the streaks show on a light map too)
        ctx.lineWidth = 1.5; ctx.lineCap = 'round';
        for (const d of drops) {
          d.y += d.v * dt; d.x += d.v * dt * 0.22;
          if (d.y - d.l > H) { d.y = -Math.random() * 30; d.x = Math.random() * (W + 60) - 60; }
          ctx.strokeStyle = 'rgba(232, 240, 255, ' + (d.o * a).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.22, d.y - d.l); ctx.stroke();
        }
      }
      if (a > 0 || want > 0) raf = requestAnimationFrame(frame); else last = 0;
    }
    function show(on) {
      wet = on; want = on && !calm ? 1 : 0;
      if (cv.parentNode) { cv.parentNode.classList.toggle('rainy', on && !snow); cv.parentNode.classList.toggle('snowy', on && snow); }
      if (!raf && (want || a)) raf = requestAnimationFrame(frame);
    }
    return {
      // after a render of the track screen (mode 'dry' | 'rain' | 'random' | 'change' | 'snow'): the new stage starts in the weather shown
      // before, so a change fades over; on entering the screen it starts in its own weather
      attach(stage, m, entering) {
        snow = m === 'snow';
        if (entering) { wet = m === 'rain' || snow; a = wet && !calm ? 1 : 0; }
        stage.classList.toggle('rainy', wet && !snow); stage.classList.toggle('snowy', wet && snow);   // (before anything measures the new stage, so the weather already shown does not fade in again)
        const ds = stage.querySelectorAll('.dio'); (ds.length ? ds[ds.length - 1] : stage.querySelector('video')).after(cv); fit();   // (over the picture, under the names: the track screen's diorama or map (the one on top, while one fades in over another), the intro's video)
        if (m !== mode || entering) { clearInterval(timer); timer = 0; mode = m; if (m === 'random' || m === 'change') timer = setInterval(() => show(!wet), m === 'change' ? 4200 : 2600); }
        void stage.offsetWidth;
        show(m === 'rain' || snow ? true : m === 'dry' ? false : wet);
      },
      detach() { clearInterval(timer); timer = 0; mode = ''; want = 0; a = 0; wet = false; snow = false; cv.remove(); if (raf) { cancelAnimationFrame(raf); raf = 0; } last = 0; },
      resize() { if (cv.parentNode) { W = 0; fit(); } },
    };
  })();

  /* ---------------- rendering helpers ---------------- */
  const coins = (x) => num(x) + ' coins';   // (the money is coins: the coin in the pill, the word in a text; no €)
  const moneyPill = () => money() == null ? '' : '<div class="money">' + I.coin + '<span>' + num(money()) + '</span></div>';

  /* ---------------- main menu ---------------- */
  // Full screen: a blue icon in the screen's top right corner, a tap turns it on and off (the user, 14. 12. 2026); not where the browser
  // cannot do it (an iPhone: Add to Home Screen instead) nor in the installed game
  const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const fsCan = () => G.fsAvailable() && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function fsCorner() {
    if (!fsCan()) return '';
    const on = fsOn();
    return '<button class="fs-corner' + (on ? ' on' : '') + '" data-act="game:fullscreen" aria-pressed="' + on + '" aria-label="' + (on ? 'Leave full screen' : 'Full screen') + '">' + I.expand + I.shrink + '</button>';
  }
  function fsSync() {
    const b = $('.fs-corner', app); if (!b) return;
    const on = fsOn(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen');
  }
  function vTitle() {
    const t = gameTrack(), md = modeOf(t.trial && !hidden(t) && !(hillRace && t.modes.includes('race')) ? 'trial' : 'race');   // (Single race goes straight to Circuit race's tracks; the modes behind NEUPORABNO: the user, 14. 12. 2026)
    const best = t.rec[1] !== '—' ? t.rec[1] : '';
    let h = '<section class="scr" id="s-title" aria-label="Main menu"><div class="scrim"></div>';
    h += '<div class="t-top"><h1 class="logo small"><span class="l1">' + esc(D.game.l1) + '</span><span class="l2">' + esc(D.game.l2) + '</span></h1><div class="t-me">' + moneyPill() + '</div></div>';
    h += '<div class="t-menu title-panel' + (titleSub ? ' sub' : '') + '">';
    const subHead = (title, sub) => '<div class="t-subhead"><button class="sq" data-act="tsub:" aria-label="Back to the main menu">' + I.back + '</button><div><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div></div>';
    const card = (cls, act, cur, name, sub, chip, im) => '<button class="mode ' + cls + '" aria-current="' + cur + '" data-act="' + act + '"><span class="tx"><b>' + esc(name) + '</b><small>' + esc(sub) + '</small>' + (chip ? '<em class="chip">' + esc(chip) + '</em>' : '') + '</span><span class="im">' + im + '</span><i class="tick" aria-hidden="true">' + I.check + '</i></button>';
    if (titleSub === 'single') {
      h += subHead('Single race', 'Choose a mode') + '<div class="t-sub' + (MODES.length > 4 ? ' many' : '') + '">' + MODES.map(m => card('m-' + m.id, 'mode:' + m.id, mode === m.id, m.name, m.sub, m.chip, '<img src="' + m.img + '" alt="">')).join('') + '</div>';
    } else if (titleSub === 'career') {
      const c = G.career(), ch = G.champ();
      const four = [
        ['garage', 'career', c ? 'Career garage' : 'Career', c ? 'Prize money buys cars and upgrades. ' + coins(c.money) + ' to spend.' : 'Win prize money, buy cars and upgrades.', c ? c.cars + ' CARS' : 'NOT STARTED', I.bigcup],
        ['champ', 'champ', 'Championships', 'A series of races with points.', ch ? ch.chip : 'PICK A SERIES', I.medalBig],
        ['school', 'school', 'Driving school', 'Four lessons with medals.', G.schoolChip(), I.wheelBig],
        ['stats', 'stats', 'Achievements', 'Your numbers and what you have unlocked.', G.statsChip(), I.starBig],
      ];
      const kv = G.kariera && G.kariera();   // (the path of 1.0, js/kariera.js: its strip above the cards, the hub a tap away; no bridge, no strip)
      h += subHead('Career', 'Four ways to play') + '<div class="t-sub four">' + (kv ? kStrip(kv) + (kv.krog ? kkStrip(kv.krog) : '') : '') + four.map(f => card('cm-' + f[0], 'game:to-' + f[1], false, f[2], f[3], f[4], f[5])).join('') + '</div>';
    } else {
      h += '<button class="tile t-single" data-act="single"><span class="tx"><b>SINGLE RACE</b><small>' + esc(t.name + ' · ' + md.name) + '</small>' + (best ? '<em class="chip">BEST ' + esc(best) + '</em>' : '<em class="chip gold">NEW TRACKS INSIDE</em>') + '</span>' +
        '<span class="im"><img src="' + trackImg(t, weatherIdx() === 1) + '" alt=""></span></button>';
      h += '<button class="tile t-multi" data-act="game:to-online"><span class="tx"><b>MULTIPLAYER</b><small>Race friends online</small></span><span class="im"><img src="assets/menu/multiplayer.webp" alt=""></span></button>';
      h += '<button class="tile t-career" data-act="career"><span class="tx"><b>CAREER</b><small>' + (G.career() ? coins(G.career().money) + ' · ' : '') + 'Garage, championships, school</small></span><span class="im">' + I.bigcup + '<img src="assets/menu/career.webp" alt=""></span></button>';
      // the small buttons in one grid: NEUPORABNO (what does not go into version 1.0: nuSheet) the grid's width upright, on its side one cell
      // of it (no row more on a low screen); Settings, Leaderboard, then Install (Full screen: the blue icon in the top right corner, fsCorner)
      const ex = []; if (G.installAvailable()) ex.push('<button class="tsmall" data-act="game:install">' + I.plus + '<span>Install the game</span></button>');
      h += '<div class="t-row"><button class="tsmall t-nu" data-act="nu" aria-haspopup="dialog">' + I.flask + '<span>NEUPORABNO</span><small>Pending, test, missions, new version</small></button><button class="tsmall" data-act="game:to-settings">' + I.cog + '<span>Settings</span></button><button class="tsmall" data-act="game:to-board">' + I.podium + '<span>Leaderboard</span></button>' + ex.join('') + '</div>';
      if (G.chal()) h += '<button class="mbtn gold buy" data-act="game:to-chal"><span>Challenge from a friend</span><small>Beat their time on the same track</small></button>';
      h += forcedDark() ? '<div class="t-links"><button class="tlink" data-act="credits">Credits</button><button class="tlink" data-act="dark-tip">Colours too dark?</button></div>' : '<button class="tlink" data-act="credits">Credits</button>';
    }
    h += '</div>' + fsCorner() + '</section>';
    return h;
  }

  /* ---------------- the stage's three cameras (the buttons at its top left) ----------------
     1 the map from above (routes.js) to the stage's edges, nothing over the route but its flags; 2 the flyover video: the route drawn in
       the game's world behind the point running along it (green on the flat, red where it climbs steeply), only its start and finish
       named, the height graph across the stage's foot; 3 the corner camera: a still camera at the track's most interesting corner, the
       game's cars racing through it, a short video in a loop (tools/menu-corner.mjs: MENU.corners). A track without the camera's picture
       shows its model, the picture of its land (stran Odločitve, question 5). (The helicopter's flight over the track is the intro before
       the race: beforeRace) */
  const isRoute = (t) => !!t && !!RT[t.id];
  const pathD = (pts) => 'M' + pts.map(p => p[0] + ' ' + p[1]).join('L');
  // a height of the world as a real one: scaled between the real start and finish where they are known (routeMaps alt), else the height
  // at the start (routeMaps base) and the world's rise and fall from there
  const altOf = (R, M, h) => M.alt ? M.alt[0] + (h - R.prof[0]) * (M.alt[1] - M.alt[0]) / ((R.prof[R.prof.length - 1] - R.prof[0]) || 1) : M.base != null ? M.base + h - R.prof[0] : null;
  const flagSvg = (fin) => fin ? '<g class="fl fin"><path d="M0 0V-26" /><rect x="0" y="-26" width="16" height="11"/><path class="ck" d="M0-26h4v3.7h-4zM8-26h4v3.7h-4zM4-22.3h4v3.6h-4zM12-22.3h4v3.6h-4zM0-18.7h4v3.7h-4zM8-18.7h4v3.7h-4z"/></g>'
    : '<g class="fl"><path d="M0 0V-26"/><path class="fg" d="M0-26h16l-4 5.5 4 5.5H0z"/></g>';
  // the map's flag (Matej's choice 27. 11. 2026, option 1): black and white squares, 1.5 times the flyover's, at the start and at the finish alike
  const MAPFLAG = '<g class="fl fin big gw"><path d="M0 0V-39"/><rect x="0" y="-39" width="24" height="16.5"/><path class="ck" d="M0-39h6v5.5h-6zM12-39h6v5.5h-6zM6-33.5h6v5.5h-6zM18-33.5h6v5.5h-6zM0-28h6v5.5h-6zM12-28h6v5.5h-6z"/></g>';
  function mark(x, y, name, sub, fin, cls) {   // a flag on the map and its name (with a dark edge round the letters: readable on any land; no name: the flag alone)
    return '<g class="mk ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><circle r="6"/>' + MAPFLAG + (name ? '<text x="' + (fin ? -6 : 6) + '" y="-46" text-anchor="' + (fin ? 'end' : 'start') + '">' + esc(name) + (sub ? '<tspan class="sub" x="' + (fin ? -6 : 6) + '" dy="-20">' + esc(sub) + '</tspan>' : '') + '</text>' : '') + '</g>';
  }
  function marks(R, M, pts) {   // the start's flag alone, no name and no finish (Matej's comment 6. 12. 2026 on the card meni-chapman-0612: the boxes with the names go)
    return mark(pts[0][0], pts[0][1], '', '', false, 's');
  }
  function routeLines(id, pts, rally) {   // the route (whole from the start), its trail (mapTrail), then a glowing point running along it (mapDots moves it; its glow a gradient: cheap to move)
    const d = pathD(pts), c = rally ? ['#fff0dc', '#ffffff'] : ['#ffe07a', '#ffd23a'];
    return '<defs><radialGradient id="rg-' + id + '"><stop offset="0" stop-color="#fff8d0"/><stop offset=".35" stop-color="' + c[0] + '" stop-opacity=".75"/><stop offset="1" stop-color="' + c[1] + '" stop-opacity="0"/></radialGradient></defs>' +
      '<path class="rt-o" d="' + d + '"/><path class="rt" d="' + d + '" pathLength="1"/><g class="rt-tr"></g>' + (rally ? '<path class="rt-c" d="' + d + '"/>' : '') +
      '<g class="rt-dot" opacity="0"><g class="dz"><circle r="30" fill="url(#rg-' + id + ')"/><circle class="c" r="9"/></g></g>';
  }
  // a video of the track screen or of the flight before a race (assets/maps/: fly-, corner-, heli-<id>.webm). A pull request's preview on the
  // site (beta/<number>/, tools/predogled.mjs) has no copy of a video that is the same file as main's: MENU.mainVideos, written by that tool,
  // names those files and the way to the site's root, and main's own plays (tests/predogled.test.js)
  const vidSrc = (f) => { const V = D.mainVideos; return (V && V.files && V.files.indexOf(f) >= 0 ? V.root : '') + 'assets/maps/' + f; };
  const flySrc = (t) => vidSrc('fly-' + t.id + '.webm');   // (the flyover's address: the stage's and the neighbours' loading, flyPreload)
  function flyView(t, lockd) {
    return '<div class="dio fly' + (lockd ? ' lock' : '') + '" data-route="' + t.id + '"><video muted loop playsinline preload="auto" poster="assets/maps/fly-' + t.id + '.webp" src="' + flySrc(t) + '"></video><div class="flab" aria-hidden="true"></div></div>';
  }
  const hasCorner = (t) => !!t && (D.corners || []).includes(t.id);
  function cornerView(t, lockd) {
    return '<div class="dio corner' + (lockd ? ' lock' : '') + '" data-corner="' + t.id + '"><video muted loop playsinline preload="auto" poster="assets/maps/corner-' + t.id + '.webp" src="' + vidSrc('corner-' + t.id + '.webm') + '" aria-label="' + esc(D.cams[2].name) + ': ' + esc(t.name) + '"></video></div>';
  }
  // camera 3: its video plays from the start (the poster, its first frame, shows until it can)
  function cornerOn() {
    const v = app && $('#track-stage .dio.corner video', app); if (!v || v.__on) return;
    v.__on = 1;
    const go = () => { try { v.currentTime = 0; } catch (_) { /* not seekable yet */ } const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (v.readyState >= 2) go(); else v.addEventListener('loadeddata', go, { once: true });
  }
  // An open road is drawn running up the screen, its start at the bottom and its finish at the top. The routes are laid out lengthwise
  // (start left, finish right), so the map is turned by the quarter turn that puts the finish above the start (-90 for those).
  // A circuit or a rally stage is not turned (its start and finish are one place or a stage's own), nor a descent (Ngorongoro: its map stays
  // as drawn, as the menu's test has it; the user's answer »a«, 29. 11. 2026, card zemljevidi-1169-popravek).
  const upright = (t, R) => !!R && t.group === 'road' && !!R.open && !t.def.descent;
  // (on its side, camera 1, an open road's map is turned in the chosen card as upright, the card its size as it was: the user, 12. 11. 2026,
  // »vrni velikost okvirja in pozicije na isto kot je bila predno si obracal sliko, obrni samo sliko v okvirju«; fitMaps)
  const tallOf = (t) => cam === 1 && upright(t, RT[t.id]);
  const turnOf = (t, R) => {
    const p = R.top.route, a = p[0], b = p[p.length - 1];
    if (!upright(t, R)) return 0;
    const q = Math.round((-90 - Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) / 90) * 90;
    return ((q % 360) + 540) % 360 - 180;
  };
  // The map's layers. The game draws only a strip of detailed world (the "isle") round the road, on a made-up smooth land; where a track has
  // a wide map (D.wideMaps: the margin in the map's pixels) the isle is put, with a soft edge, over the real land painted from the real
  // heights and land cover (wide-<id>.webp, a margin all round the map), so the map goes on to every edge of the frame with the real land
  // (wide_map.py). Otherwise the map as it is, and the blurred copy of it behind.
  function mapLayers(t, T) {
    const E = (D.wideMaps || {})[t.id], id = t.id, W = T.W, H = T.H, A = 'assets/maps/';
    if (!E) return { bg: A + 'top-' + id + '.webp', html: '<image href="' + A + 'top-' + id + '.webp" width="' + W + '" height="' + H + '"/><image class="wet" href="' + A + 'top-' + id + '-rain.webp" width="' + W + '" height="' + H + '"/>' };
    const land = (wet) => '<image class="land' + (wet ? ' wet' : '') + '" href="' + A + 'wide-' + id + (wet ? '-rain' : '') + '.webp" x="' + -E + '" y="' + -E + '" width="' + (W + 2 * E) + '" height="' + (H + 2 * E) + '" preserveAspectRatio="none"/>';
    const isle = (wet) => '<image class="isle' + (wet ? ' wet' : '') + '" href="' + A + 'isle-' + id + (wet ? '-rain' : '') + '.webp" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>';
    return { bg: A + 'wide-' + id + '.webp', html: land(0) + land(1) + isle(0) + isle(1) };
  }
  // the camera 1's route in the colour the game draws each road in (its asphalt or gravel, measured in the game: the vertex colour times
  // the texture's mean; the user, 7. 12. 2026), with a light edge; a track not here (frozen or new) gets the usual asphalt's grey
  const ROADC = { aguascalientes: '616369', balea: '5c5e64', batangas: '63666b', bathurst: '5f6267', bikernieki: '62656a', buriram: '62656a', canaries: '5b5e63',
    caracoles: '5d6065', chapman: '5c5e61', cusco: '5b5d62', eljem: '5b5d62', ella: '5a5c5f', furka: '5c5f64', ghoufi: '5a5d62', gudauri: '5c5e63', hakone: '5d6065',
    harju: '64676d', isuna: '5b5e63', izoard: '5b5e63', kanaba: '5b5e63', katu: '9d896f', koli: '5b5d62', koror: '5c5e63', kotor: '5c5e63', livorno: '5d6064',
    llogara: '5c5e63', lombok: '63656b', luanda: '5b5e63', lusail: '62656a', mapileng: '606267', medeu: '5c5e63', mombasa: '5c5e63', montreal: '5d6065',
    ngorongoro: '736861', nring: '595b60', pembrey: '63666b', pikes: '5c5e63', portobelo: '5c5e63', portomoniz: '5c5e63', quezaltepeque: '63666b', rastro: '5c5e63',
    rbring: '62656a', spa: '5f6267', tianmen: '595c61' };
  function topView(t, R, M, lockd) {   // the whole map to the stage's edges (fitMaps: the route as big as fits)
    const T = R.top, pts = T.route, rally = t.group === 'rally', turn = turnOf(t, R), L = mapLayers(t, T);
    // a soft, blurred copy of the map fills the stage behind the fitted map (beyond even the wide map), so nothing is ever left empty;
    // everything on the map is in g.rot, which fitMaps turns (an open road) about the middle of the map
    return '<div class="dio topmap' + (rally ? ' rally' : '') + (lockd ? ' lock' : '') + '" data-map="' + t.id + '"' + (turn ? ' data-turn="' + turn + '"' : '') + ' style="--rc:#' + (ROADC[t.id] || '5c5e63') + '"><div class="mapbg" style="background-image:url(' + L.bg + ')"></div><svg class="mapsvg" viewBox="0 0 ' + T.W + ' ' + T.H + '" preserveAspectRatio="xMidYMid slice" aria-label="Map of ' + esc(t.name) + '"><g class="rot">' +
      L.html + routeLines(t.id, pts, rally) + marks(R, M, pts, rally) + '</g></svg><div class="mlab" aria-hidden="true"></div></div>';
  }
  // the cameras' icons (the mockup's, docs/meni-izbira-proge.md »Zadnje odločitve«): 1 a frame with a road in it, 2 a mountain's line and a
  // flag (the flyover), 3 a video camera, 4 two people (the friends' times)
  const CAM_ICON = [null,
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 17c2-3 1-6 4-8s4-1 5-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l7-6.5 3 3 4-4.5 6 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 3.5l9 3.8-9 3.8 2-3.8z" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="13" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 11l5-3v8l-5-3z" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.4" fill="currentColor"/><path d="M2.5 20c.6-4 3.2-6 6.5-6s5.9 2 6.5 6z" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor" opacity=".7"/><path d="M15.6 13.4c3 .1 5.2 2 5.9 5.6h-4.6" fill="currentColor" opacity=".7"/></svg>'];
  // (camera 4, Friends: only where the game has the friends' leaderboard, G.friends; vTrack's fr)
  const camButtons = () => '<div class="cams' + (fr ? ' four' : '') + '" role="group" aria-label="Camera">' + D.cams.filter(x => x.n !== 4 || fr).map(x => '<button aria-pressed="' + (cam === x.n) + '" data-act="cam:' + x.n + '" aria-label="' + esc(x.name) + '" title="' + esc(x.name) + '">' + CAM_ICON[x.n] + '</button>').join('') + '</div>';
  // the stage: the sky, the chosen camera's picture (or the model), the cameras (at its bottom right)
  function stageView(t, lockd) {
    const R = RT[t.id], M = D.routeMaps[t.id] || {};
    const pic = cam === 4 && fr ? friendsView(t) : cam === 1 && R ? topView(t, R, M, lockd) : cam === 2 && R && R.fly ? flyView(t, lockd) : cam === 3 && hasCorner(t) ? cornerView(t, lockd) : dio(t);
    return '<div class="sky" aria-hidden="true"><i class="sun"></i><i class="cloud"></i></div>' + pic + camButtons();
  }
  // camera 4, Friends (Lestvica prijateljev, docs/lestvica-prijateljev.md): the friends' times on the track in the way it is driven now
  // (G.friends: the place, the nickname, the car, the time, the gap; the player's row lit), Send my times under them; none yet: a line
  // that says so. It stays chosen while the tracks are leafed through (cam), track by track
  let fr = null;   // the friends' times of the track shown (vTrack: G.friends), null where the game has none
  // its World tab (Svetovna lestvica, docs/svetovna-lestvica.md): the world's top 5 (6 on its side) in the way the track is driven now and the
  // player's place (#123 of 4,567), a stale table with its time (as of 14.32), the server down in one line; not joined yet: what goes where
  // (the consent), Join / Not now and the privacy policy. Only where the game has a world leaderboard (G.world: its server's address set)
  let wd = null, fwTab = 'f';   // (the world's table of the track shown (G.world), null without it; the tab chosen: 'f' Friends, 'w' World)
  function worldView(t) {
    const W = wd;
    if (!W.on) return '<div class="fnone fjoin"><b>Join the world leaderboard</b><small>Your nickname, times and replays go to our server in the EU and show on a public world leaderboard. Use a nickname, not your real name. You can delete them in Settings. Under 15? Ask a parent first.</small>' +
      '<div class="fjb"><button class="fsend" data-act="world-join">Join</button><button class="flater" data-act="ftab:f">Not now</button></div><a class="fpol" href="privacy.html#svetovna-lestvica" target="_blank" rel="noopener">Privacy policy</a></div>';
    const tab = W.rows.length ? '<div class="ftab wtab"><table aria-label="World times on ' + esc(t.name) + '"><thead><tr><th>#</th><th>Driver</th><th>Car</th><th>Time</th></tr></thead><tbody>' +
      W.rows.map(r => '<tr' + (r.me ? ' class="me"' : '') + '><td>' + num(r.at) + '</td><td class="nm">' + esc(r.name) + '</td><td class="nm">' + esc(r.car || '–') + '</td><td>' + esc(r.time) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="fnone"><b>' + (W.wait ? 'Loading the world leaderboard…' : W.na ? 'World leaderboard is not available right now' : 'No world times on ' + esc(t.name) + ' yet') + '</b></div>';
    const line = (W.me ? '<b>#' + num(W.me.at) + ' of ' + num(W.me.n || W.n) + '</b>' : W.n ? '<b>' + num(W.n) + (W.n === 1 ? ' driver' : ' drivers') + '</b>' : '') + (W.old ? '<small>as of ' + esc(W.old) + '</small>' : '');
    return tab + (line ? '<p class="wline">' + line + '</p>' : '');
  }
  function friendsView(t) {
    const tabs = wd ? '<div class="ftabs" role="tablist"><button role="tab" aria-selected="' + (fwTab !== 'w') + '" data-act="ftab:f">Friends</button><button role="tab" aria-selected="' + (fwTab === 'w') + '" data-act="ftab:w">World</button></div>' : '';
    if (wd && fwTab === 'w') return '<div class="dio friends world" data-friends="' + t.id + '">' + tabs + worldView(t) + '</div>';
    const F = fr, rows = F.rows || [];
    const tab = F.n ? '<div class="ftab"><table aria-label="Friends\' times on ' + esc(t.name) + '"><thead><tr><th>#</th><th>Driver</th><th>Car</th><th>Time</th><th>Gap</th></tr></thead><tbody>' +
      rows.map(r => '<tr' + (r.me ? ' class="me"' : '') + '><td>' + r.at + '</td><td class="nm">' + esc(r.name) + '</td><td class="nm">' + esc(r.car || '–') + '</td><td>' + esc(r.time) + '</td><td>' + esc(r.gap) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="fnone"><b>No friends\' times on ' + esc(t.name) + ' yet</b>' + (F.friends ? '' : '<small>Send your times to friends. When they send theirs back, they show up here.</small>') + '</div>';
    return '<div class="dio friends" data-friends="' + t.id + '">' + tabs + tab + '<button class="fsend" data-act="send-times">Send my times</button></div>';
  }
  // the box (x0, y0, x1, y1) of a route in the map's pixels, with the map turned by a degrees about its middle (0: as drawn)
  function routeBox(T, a) {
    const key = a ? 'bb' + a : 'bb';
    if (!T[key]) {
      const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), mx = T.W / 2, my = T.H / 2;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of T.route) { const dx = p[0] - mx, dy = p[1] - my, x = mx + dx * c - dy * s, y = my + dx * s + dy * c; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      T[key] = [x0, y0, x1, y1];
    }
    return T[key];
  }
  // the route's points turned as routeBox turns them (no more than ~300: for a test of where it lies)
  function routeTurned(T, a) {
    const key = 'pt' + a;
    if (!T[key]) {
      const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), mx = T.W / 2, my = T.H / 2, n = Math.max(1, Math.ceil(T.route.length / 300));
      T[key] = T.route.filter((p, i) => i % n === 0 || i === T.route.length - 1).map(p => { const dx = p[0] - mx, dy = p[1] - my; return [mx + dx * c - dy * s, my + dx * s + dy * c]; });
    }
    return T[key];
  }
  // the map from above: the whole route (start to finish) as big as fits the frame (not blurred), the route's line, flag and point the same
  // size on the screen however far the map is zoomed. An open road is turned to run up the frame (start at the bottom, finish at the top)
  // when the frame is not much wider than it is tall; in a wide, short frame it would shrink to a sliver, so there it lies along the frame.
  // The route in the middle of the room between the picture's top row (upright: Back and the name; on its side: the graph and the weather)
  // and its bottom row (the counter, the country, the cameras), as big as fits there, the same margin over it, under it and at its sides:
  // an open road's start a little over the bottom row, its finish a little under the top row (the user, 13. 12. 2026, Cusco, Vaoala, Isalo)
  function fitMaps() {
    if (!app) return;   // (the old menu is on: the menu is not built, and a window that changes its size must not stumble on it)
    for (const box of app.querySelectorAll('.dio.topmap[data-map]')) {   // (the track screen's maps: the intro's is fitted by fitIntroMap)
      const T = RT[box.dataset.map].top, svg = $('svg', box), W = box.clientWidth, H = box.clientHeight;
      if (!W || !H) continue;
      const tall = isLand() && !!box.closest('#track-stage.tall'), turn = +box.dataset.turn || 0, rg = $('g.rot', svg), bg = $('.mapbg', box), K = keepOut(box), E = (D.wideMaps || {})[box.dataset.map] || 0;
      // (the rows: upright the head over the picture's top and the cameras' row at its foot (keepOut); on its side the graph and the weather
      // along the card's top)
      let top = K.top; const fb = box.getBoundingClientRect();
      if (isLand()) for (const e of box.parentNode.querySelectorAll(':scope > .hgraph, :scope > .wxv')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.top - fb.top < H / 2) top = Math.max(top, r.bottom - fb.top); }
      // (on its side the carousel's arrows at the card's sides: on a small screen they reach into the card, the route keeps 8 px clear of them)
      let side = K.right + 4;
      if (isLand()) for (const e of app.querySelectorAll('#s-track .rarw')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.bottom > fb.top && r.top < fb.bottom) side = Math.max(side, (r.left + r.right) / 2 < fb.left + W / 2 ? r.right - fb.left + 8 : fb.right - r.left + 8); }
      const m = isLand() ? Math.max(6, Math.round(H / 30)) : 14, bandT = top + m, bandB = H - K.bottom - m, mx = Math.max(m, side), bandW = Math.max(60, W - 2 * mx), bandH = Math.max(40, bandB - bandT);
      // (the land turned with the map: a quarter turn swaps its sides)
      const land = b => { const q = Math.abs(b) === 90; return [(q ? T.H : T.W) + 2 * E, (q ? T.W : T.H) + 2 * E]; };
      const turn0 = turn && (W / H < 1.3 || tall) ? turn : 0;
      // (on its side the land painted round the map fills the whole card, edge to edge, no blurred backdrop at its sides: the user, 6. 12. 2026)
      const O = tall ? obstacles(box) : [];
      const place = (a) => {
        // where the track has the real land painted round its map (D.wideMaps: E, the land's margin) it reaches every edge of the picture: the
        // map at least as big as that takes (sMin), the view kept inside the land (the route a little off the middle, or a little bigger, where
        // it must be); otherwise the blurred backdrop fills whatever falls outside the map tile, so nothing is cropped or left empty
        const [x0, y0, x1, y1] = routeBox(T, a), rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0), [LW, LH] = land(a);
        const sMin = E ? Math.max(W / LW, H / LH) : 0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, fit = Math.min(bandW / rw, bandH / rh);
        // the view at a scale s with the route's middle at (mx, my) of the frame, kept in the land
        const view = (s, mx, my) => {
          const vw = W / s, vh = H / s; let vx = cx - mx / s, vy = cy - my / s;
          // (a view wider or taller than the land, only a turned map on its side smaller than sMin: the land in it along that side, the blurred backdrop beyond)
          if (E) { const lx = T.W / 2 - LW / 2, ly = T.H / 2 - LH / 2; vx = vw > LW ? Math.min(Math.max(vx, lx + LW - vw), lx) : Math.min(Math.max(vx, lx), lx + LW - vw); vy = vh > LH ? Math.min(Math.max(vy, ly + LH - vh), ly) : Math.min(Math.max(vy, ly), ly + LH - vh); }
          return { vx, vy, vw, vh, s };
        };
        const s = Math.max(fit, sMin);
        let V = view(s, W / 2, (bandT + bandB) / 2), n = 0;
        // on its side an open road's map in the chosen card: the route clear of the graph, the cameras, the counter, the weather and the
        // carousel's arrows; where the land makes it bigger than the room between the rows (sMin), a little to a side or up or down, where it
        // lies under the fewest of them
        if (tall) {
          const P = routeTurned(T, a);
          const hits = (c, most) => { let n = 0; for (let i = 0; i < P.length; i++) { const X = (P[i][0] - c.vx) * c.s, Y = (P[i][1] - c.vy) * c.s, e = i ? 0 : 5; const o = X < e || X > W - e || Y < e || Y > H - e ? 100 : O.reduce((w, o) => X > o[0] && X < o[2] && Y > o[1] && Y < o[3] ? Math.max(w, o[4]) : w, X < 6 || X > W - 6 || Y < 6 || Y > H - 6 ? 1 : 0); if (o && (n += o) >= most) break; } return n; };   // (nor out over the card's edges, the start's flag 5 px in; close to an edge counts least, then under the weather's buttons, anything else the most)
          n = hits(V, Infinity);
          if (n) {
            const OFF = []; for (const oy of [0, -8, 8, -16, 16, -24, 24, -32, 32, -40, 40]) for (const ox of [0, -12, 12, -24, 24, -36, 36, -48, 48, -60, 60]) OFF.push([ox, oy]);
            OFF.sort((p, q) => Math.abs(p[0]) / 12 + Math.abs(p[1]) / 8 - Math.abs(q[0]) / 12 - Math.abs(q[1]) / 8);
            for (const [ox, oy] of OFF) { const c = view(s, W / 2 + ox, (bandT + bandB) / 2 + oy), k = hits(c, n); if (k < n) { n = k; V = c; if (!n) break; } }
          }
        }
        return { V, n, a };
      };
      let pl = place(turn0);
      // (on its side an open road turned or lying along the card, whichever keeps clear of the card's rows, then whichever is the bigger in the room between them)
      if (tall && turn0) { const ly = place(0); if (ly.n < pl.n || (ly.n === pl.n && ly.V.s > pl.V.s * 1.15)) pl = ly; }
      const { V, a } = pl;
      // (marked where the land, filling the card, leaves the route no place clear of the card's rows: it then passes under the fewest of them; the test reads it)
      if (pl.n) box.dataset.tight = '1'; else delete box.dataset.tight;
      if (rg) { if (a) rg.setAttribute('transform', 'rotate(' + a + ' ' + T.W / 2 + ' ' + T.H / 2 + ')'); else rg.removeAttribute('transform'); }
      if (bg) bg.style.transform = a ? 'rotate(' + a + 'deg) scale(' + (Math.max(W / H, H / W) * 1.06).toFixed(3) + ')' : '';   // (the blurred backdrop turns with the map)
      const { vx, vy, vw, vh, s } = V, k = 0.5 / s;
      svg.setAttribute('viewBox', vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1));
      svg.style.setProperty('--k', k.toFixed(3));
      const up = a ? ' rotate(' + (-a) + ')' : '';   // (the names stay upright on a turned map)
      for (const g of svg.querySelectorAll('.mk, .sp')) { if (!g.dataset.at) g.dataset.at = g.getAttribute('transform'); g.setAttribute('transform', g.dataset.at + up + ' scale(' + k.toFixed(3) + ')'); }
      for (const g of svg.querySelectorAll('.dz')) g.setAttribute('transform', 'scale(' + k.toFixed(3) + ')');
      mapLabels(box, svg);
    }
  }
  // on its side the things over a turned open road's card the route keeps clear of (px in the card, 8 px round each): the graph, the
  // cameras, the counter, the length, the weather's buttons and the carousel's arrows
  function obstacles(box) {
    const fb = box.getBoundingClientRect();
    return [...box.parentNode.querySelectorAll(':scope > .cams, :scope > .tcount, :scope > .tlen, :scope > .hgraph, :scope > .wxv > button'), ...app.querySelectorAll('#s-track .rarw')]
      .map(e => [e.getBoundingClientRect(), e.closest('.wxv') ? 2 : 100]).filter(([r]) => r.width > 0).map(([r, w]) => [r.left - fb.left - 8, r.top - fb.top - 8, r.right - fb.left + 8, r.bottom - fb.top + 8, w]);   // (a weight: under the weather's buttons rather than under anything else)
  }
  // what of the stage's picture the screen's own things cover (px in from its edges): the head over its top (upright: the screen's head lies
  // over the picture), the weather down its right side, the counter and the cameras at its foot
  function keepOut(box) {
    const b = box.getBoundingClientRect(), st = box.parentNode, hd = app && $('#s-track .thead', app), K = { top: 0, right: 0, bottom: 0 };
    const hit = (r) => !!r && r.width > 0 && r.bottom > b.top + 1 && r.top < b.bottom - 1 && r.right > b.left + 1 && r.left < b.right - 1;
    const hr = hd && hd.getBoundingClientRect(); if (hit(hr)) K.top = hr.bottom - b.top;
    const w = !isLand() && $(':scope > .wxv', st), wr = w && w.getBoundingClientRect(); if (hit(wr)) K.right = b.right - wr.left;   // (on its side: a row at the card's top, the route goes under it)
    for (const e of st.querySelectorAll(':scope > .cams, :scope > .tcount, :scope > .tlen')) { const r = e.getBoundingClientRect(); if (hit(r)) K.bottom = Math.max(K.bottom, b.bottom - r.top); }
    return K;
  }
  // the names of the map's flags as the flyover's: the name in a box (the finish's dark), its height in a small gold box under it at the
  // right (the player's choice, 2. 11.); over the flag, a start's from its pole to the right and a finish's to the left, the other way
  // where it would run out of the frame. Made from the flags' own names (mark), placed where the flags stand on the screen
  function mapLabels(box, svg) {
    const lab = $('.mlab', box); if (!lab) return;
    const mks = [...svg.querySelectorAll('.mk')].filter(g => $('text', g));   // (a closed track's one flag: no name)
    if (lab.children.length !== mks.length) lab.innerHTML = mks.map(g => { const t = $('text', g), sub = $('tspan', t), name = t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent;
      return '<div class="fl-s ' + (g.classList.contains('f') ? 'finish' : 'start') + '"><b>' + esc(name) + '</b>' + (sub ? '<small>' + esc(sub.textContent) + '</small>' : '') + '</div>'; }).join('');
    const fb = box.getBoundingClientRect(), W = fb.width;
    // the cameras' buttons, the weather, the height graph, the counter and (upright) the head lie over the picture: a name keeps out from under them
    const hd = $('#s-track .thead', app), over = [...box.parentNode.querySelectorAll(':scope > .cams, :scope > .wxv, :scope > .hgraph, :scope > .tcount, :scope > .tlen')].concat(hd ? [...hd.children] : []);
    const keep = over.map(e => { const r = e.getBoundingClientRect(); return [r.left - fb.left - 4, r.right - fb.left + 4, r.top - fb.top - 4, r.bottom - fb.top + 4]; }).filter(k => k[1] > k[0] + 8 && k[3] > 0);
    const M = mks.map((g, i) => { const el = lab.children[i], f = $('.fl', g).getBoundingClientRect(); return { el, f, x: f.left - fb.left, w0: el.offsetWidth, h0: el.offsetHeight, right: g.classList.contains('f') }; });
    // every clear place of a name, in the order it is wanted: over the flag from its pole (a start's to the right, a finish's to the left),
    // else the other way, else slid along to the nearest clear place; with no clear place over it (the head or the graph just over the flag)
    // beside the flag, its top at the flag's; with none there either (on its side the weather's row over the top of the card) under the
    // flag; where a long name has no clear place at all (a narrow picture: between the cameras' buttons and the weather) a little smaller
    const places = ({ f, x, w0, h0, right }, K) => {
      const out = [];
      for (const s of [1, 0.86, 0.74]) {
        const w = w0 * s, h = h0 * s, y0 = Math.max(h + 2, f.top - fb.top - 3), y1 = Math.max(h + 2, f.top - fb.top + h), y2 = f.bottom - fb.top + 6 + h;   // (its bottom: over the flag, never above the frame; beside it; under it, clear of its point)
        const at = (r) => r ? x + f.width + 3 - w : x - 3, want = at(right), near = (a, b) => Math.abs(a - want) - Math.abs(b - want);
        const by = [Math.max(4, Math.min(W - 4 - w, want))].concat(...K.map(k => [k[1], k[0] - w]));
        const add = (y, ls) => ls.forEach(l => { if (l >= 4 && l + w <= W - 4 && !K.some(k => l < k[1] && l + w > k[0] && y - h < k[3] && y > k[2])) out.push([s, l, y, w, h]); });
        add(y0, [want, at(!right)]); add(y0, by.sort(near)); add(y1, [x - 3 - w, x + f.width + 3].sort(near));
        if (y2 <= fb.height - 2) add(y2, [want, at(!right)].concat(by).sort(near));
      }
      // last, with none of those (the weather's row right over a finish flag low in a narrow card): just under what lies over its place
      for (const s of [1, 0.86, 0.74]) {
        const w = w0 * s, h = h0 * s, want = right ? x + f.width + 3 - w : x - 3, top = f.top - fb.top - 3;
        K.forEach(k => { const y = k[3] + h + 1; if (k[0] < want + w && k[1] > want && k[3] > top - h && y <= fb.height - 2)
          [want, right ? x - 3 : x + f.width + 3 - w].forEach(l => { if (l >= 4 && l + w <= W - 4 && !K.some(q => l < q[1] && l + w > q[0] && y - h < q[3] && y > q[2])) out.push([s, l, y, w, h]); }); });
      }
      return out;
    };
    const rect = (a, m) => [a[1] - m, a[1] + a[3] + m, a[2] - a[4] - m, a[2] + m];   // (a place's box, as keep's: left, right, top, bottom)
    // the names one by one, each clear of what lies over the picture and of the names before it; where that can't be (a small card on its
    // side, the flags close) the two places clear of what lies over the picture that cover each other least
    const K = keep.slice();
    let plan = M.map(m => { const p = places(m, K)[0]; if (p) K.push(rect(p, 3)); return p; });
    if (plan.some(p => !p)) {
      const C = M.map(m => places(m, keep)), cover = (a, b) => { const A = rect(a, 2), B = rect(b, 2); return Math.max(0, Math.min(A[1], B[1]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[2], B[2])); };
      plan = C.map(c => c[0]);
      if (C.length === 2 && C[0].length && C[1].length) {
        let best = Infinity;
        C[0].forEach((a, i) => C[1].forEach((b, j) => { const v = cover(a, b) * 1e3 + i + j; if (v < best) { best = v; plan = [a, b]; } }));
      }
    }
    M.forEach(({ el, f, x, w0, h0, right }, i) => {
      // (clear nowhere: the smallest, inside the frame, over the flag)
      const s = 0.74, w = w0 * s, h = h0 * s, at1 = plan[i] || [s, Math.max(4, Math.min(W - 4 - w, right ? x + f.width + 3 - w : x - 3)), Math.max(h + 2, f.top - fb.top - 3)];
      el.style.scale = at1[0] < 1 ? at1[0] : '';   // (about its bottom left corner: .mlab .fl-s)
      el.style.left = at1[1].toFixed(1) + 'px'; el.style.top = at1[2].toFixed(1) + 'px';
    });
  }
  window.addEventListener('resize', ringFit);   // (on its side: the carousel's scale first, the maps fitted to it after)
  window.addEventListener('resize', fitMaps);
  /* The point running along the route is one run, whichever of the two views shows it (camera 1 the map, 2 the flyover), as one shot seen from two
     cameras: a switch between them, or the stage drawn again (a sheet, the weather), goes on from the same moment of the run with the point at
     the same place, not from the start; another track, or the track screen entered anew, starts a new run. On a track with a flyover the run
     is the flyover's own (its video is the clock while it plays; R.fly.frames[k][0] is the point's place in frame k, metres along the run), so
     on the map the point runs as in the flyover: it speeds up from the start, waits at the finish while the flyover's camera rises over it,
     then goes round again; a flyover made as a loop (R.fly.loop, maketa-menija/orodja/flyover.mjs): at an even speed from its first frame to
     its last, on a circuit straight on over the start line into the next lap, with no wait and no dip of the picture there. A track with
     only its map: the run of a loop at the flyovers' own speed (RUN), so the point is as fast on every track: even all the way, at the
     finish straight on into a new lap (the user's choice 10. 11. 2026, »Da, povsod enako«; the old flyovers stay as they are). Behind the
     map's point its trail, coloured by the climb as the flyover's is (mapTrail). */
  const run = { id: '', t: 0, at: 0, on: false };   // the run's time t (s) at the moment at (performance.now()); on: going on from there, else held at t
  const runNow = () => run.t + (run.on ? (performance.now() - run.at) / 1000 : 0);
  function runSet(t, on) { run.t = t; run.at = performance.now(); run.on = on; }
  // the flyovers' speed (maketa-menija/orodja/flyover.mjs CAMERA.speed): 326 m/s, as a loop's: even from the start, no wait at the finish
  const RUN = { v: 326 };
  const runGo = (L) => L / RUN.v;   // (the seconds from the start to the finish of a run L m long, at that speed)
  const runDur = (id) => { const F = RT[id].fly; return F ? F.frames.length / F.fps : runGo(RT[id].len); };
  // a new run: the point sets off at once by the clock, on the map and on the flyover alike (the flyover's video, once it plays, is set to the
  // run's moment: flyLabels; it was held at its start until the video played, a light late by the video's loading, Kamere 14. 12. 2026)
  function runFresh(id) { run.id = id; runSet(0, true); run.fresh = true; }   // (fresh: until a view of the same track takes it over; a flyover then plays from its first frame at once)
  // where the point is at the run's time s, as a part of the run (0 the start, 1 the finish)
  function runAt(id, s) {
    const R = RT[id]; if (!R.fly) return paceAt(R.len, s);
    const Dr = runDur(id); s = ((s % Dr) + Dr) % Dr;
    // (a circuit's loop: after its last frame the point goes on to the start line, where its first frame has it)
    const F = R.fly.frames, ring = R.fly.loop && !R.open ? 1 : 0, x = Math.min(F.length - 1 + ring, s * R.fly.fps), k = Math.max(0, Math.min(F.length - 2 + ring, Math.floor(x)));
    return (F[k][0] + ((k + 1 < F.length ? F[k + 1][0] : R.len) - F[k][0]) * (x - k)) / R.len;
  }
  // where a run L m long at that speed is at its time s (0..1 of the way): at the finish straight on into a new lap
  function paceAt(L, s) { const go = runGo(L); return (((s % go) + go) % go) / go; }
  // that place on the map (its route's points lie evenly along the run, routes.py)
  function routePt(T, f) {
    const P = T.route, x = Math.max(0, Math.min(1, f)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), u = x - i;
    return [P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u];
  }
  // a view of the stage that waited for its picture (pend: the video playing at the run's moment, the map's pictures loaded) fades in over the
  // view shown before it, which then goes (only the views under it now: this one, sent away itself by a quick turn of the cameras, stays under
  // the next until that one shows)
  function reveal(box) {
    if (!box.classList.contains('pend')) return;
    box.classList.remove('pend');
    const st = box.parentNode, old = st ? [...st.querySelectorAll('.dio.away')] : [];
    setTimeout(() => { for (const o of old) if (o.classList.contains('away')) o.remove(); }, 350);
  }
  // the map's pictures loaded (or failed), or 1.5 s at most
  function mapLoaded(box, done) {
    const ims = [...box.querySelectorAll('image')]; let n = ims.length, fin = false;
    const end = () => { if (!fin) { fin = true; done(); } }, one = () => { if (--n <= 0) end(); };
    for (const im of ims) { im.addEventListener('load', one, { once: true }); im.addEventListener('error', one, { once: true }); }
    if (!n) end(); else setTimeout(end, 1500);
  }
  // the stage after a render (prev: the views it had before, the last one on top). The same view of the same track as before (a sheet opened,
  // the weather changed) is kept as it is: the flyover plays on, the map's point runs on. The other view of the same track (the cameras 1 and 2)
  // waits for its picture over the one shown, then fades in; the run goes on in it. Another track, or the screen entered anew: a new run.
  function stageViews(prev, entering) {
    const st = $('#track-stage', app), box = st && $('.dio', st), t = curTrack();
    const kind = (b) => b.classList.contains('topmap') ? 1 : b.classList.contains('fly') ? 2 : 0, key = (b) => kind(b) + ':' + (b.dataset.route || b.dataset.map);
    if (!box || !t || !kind(box)) { run.id = ''; runSet(0, false); return; }   // (a model of the land, or the corner's camera 3: nothing runs on it)
    prev = prev.filter(b => kind(b) && (b.dataset.route || b.dataset.map) === t.id);   // (this track's views)
    if (entering || run.id !== t.id || !prev.length) { runFresh(t.id); return; }
    run.fresh = false;
    const pend = prev.find(b => b.classList.contains('pend')), cur = prev.filter(b => b !== pend).pop();
    if (pend && key(pend) === key(box)) { box.replaceWith(pend); if (cur) { cur.classList.add('away'); pend.before(cur); } return; }   // (asked for again while still on its way)
    if (cur && key(cur) === key(box)) { box.replaceWith(cur); cur.classList.remove('away'); return; }   // the same view: kept as it is
    if (!cur) return;
    box.classList.add('pend'); cur.classList.add('away'); box.before(cur);
    if (kind(box) === 1) mapLoaded(box, () => reveal(box));   // (a flyover: flyLabels plays it from the run's moment, then reveals it)
  }
  // the map's point, each frame at the run's place (and a flyover still on the stage, going or coming: the run is its video's)
  let mapRaf = 0;
  function mapDots() {
    cancelAnimationFrame(mapRaf); mapRaf = 0;
    const step = () => {
      mapRaf = 0;
      const boxes = app.querySelectorAll('#track-stage .dio.topmap[data-map]'); if (!boxes.length) return;
      if (!run.on && !$('#track-stage .dio.fly', app)) runSet(run.t, true);   // (the map alone: the run goes on from where the flyover held it)
      const s = runNow();
      for (const box of boxes) {
        const id = box.dataset.map, dot = box.__dot || (box.__dot = $('.rt-dot', box));
        if (id !== run.id || !dot) continue;
        if (s < 0) { dot.setAttribute('opacity', '0'); continue; }
        const f = runAt(id, s), p = routePt(RT[id].top, f);
        dot.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')'); dot.setAttribute('opacity', '1');
        mapTrail(box, id, f, p);
      }
      mapRaf = requestAnimationFrame(step);
    };
    if (app) step();
  }
  // the trail behind the map's point (the user's wish 10. 11. 2026: the colours the flyover's point leaves behind it): the route behind the
  // point coloured by the climb (GRADE, as the height graph: climbs) over its gold line, which stays as it was ahead of the point. As the
  // track's flyover draws it: an old flyover (R.fly without loop) from the start up to the point; a loop, and a track with only its map, its
  // last TRAIL of the run (on a circuit round the start line: almost the whole lap behind the point, the user's wish 7. 12. 2026; it was the
  // flyovers' own 1.5 km), its far TAPER of it narrowing to nothing. A piece between each two of the route's points (the point's own one up
  // to the point), 7 px wide on the screen (over the route's grey 6, inside the dark edge's 11)
  const TRAIL = 0.9, TAPER = 0.25;   // (parts of the run)
  function mapTrail(box, id, f, p) {
    const R = RT[id], P = R.top.route, m = P.length;
    let Z = box.__tr;
    if (!Z) {
      const g = $('.rt-tr', box); if (!g) return;
      const v = climbs(R.prof, R.len), n = v.length, col = [];
      for (let j = 0; j < m - 1; j++) { const q = (j + 0.5) / (m - 1) * (n - 1), i = Math.min(n - 2, Math.floor(q)); col.push('rgb(' + gradeRgb(v[i] + (v[i + 1] - v[i]) * (q - i)).join(',') + ')'); }
      g.innerHTML = col.map((c, j) => '<path d="M' + P[j][0] + ' ' + P[j][1] + 'L' + P[j + 1][0] + ' ' + P[j + 1][1] + '" stroke="' + c + '" stroke-width="0"/>').join('') + '<path stroke-width="0"/>';
      Z = box.__tr = { el: [...g.children], w: [], col, hi: -1, svg: $('svg', box) };
    }
    f = Math.min(1, Math.max(0, f));
    const k = parseFloat(Z.svg.style.getPropertyValue('--k')) || 1, L = R.len, ds = L / (m - 1), d = f * L, i = Math.min(m - 2, Math.floor(f * (m - 1)));
    const whole = !!R.fly && !R.fly.loop, ring = !R.open && !whole, tl = whole ? Infinity : TRAIL * L, tt = TAPER * tl;
    const set = (j, w) => { const s = (7 * k * w).toFixed(2); if (Z.w[j] !== s) { Z.w[j] = s; Z.el[j].setAttribute('stroke-width', s); } };
    for (let j = 0; j < m - 1; j++) {
      const back = j < i ? d - (j + 0.5) * ds : j > i && ring ? d - (j + 0.5) * ds + L : -1;   // (from the point back to the piece's middle; the last lap's on a circuit)
      set(j, back < 0 || back >= tl ? 0 : back <= tl - tt ? 1 : Math.round((tl - back) / tt * 20) / 20);
    }
    const h = Z.el[m - 1];   // (the point's own piece, at the full width)
    if (Z.hi !== i) { Z.hi = i; h.setAttribute('stroke', Z.col[i]); }
    h.setAttribute('d', 'M' + P[i][0] + ' ' + P[i][1] + 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)); set(m - 1, 1);
  }
  // the flyover: the start's and the finish's names over it (each of its frames says where they are), a short dip at the loop (a circuit's
  // flyover made as a loop, R.fly.loop, goes straight on into its next lap: no dip, and the start line's one name stays over it either side)
  let flyRaf = 0;
  // the flyovers of the two neighbours (left and right, no more) loading while the camera 2 shows: the next track's video then plays at once
  // (flyLabels puts the loaded one in the stage's place); not on a connection that asks to save data
  const PRE = new Map();   // (track → its video loading, not in the page)
  // the stage's own video first: the neighbours start only once it plays (own: it does), so on a phone's slow connection they do not take
  // its share; one that is loading already goes on
  function flyPreload(own) {
    const L = TRACKS(), n = L.length, want = [], C = navigator.connection;
    if (screen === 'track' && cam === 2 && n > 1 && !(C && C.saveData)) for (const k of [1, -1]) {
      const u = L[((trackIdx + k) % n + n) % n]; if (u && RT[u.id] && RT[u.id].fly && want.indexOf(u.id) < 0) want.push(u.id);
    }
    for (const [id, v] of PRE) if (want.indexOf(id) < 0) { PRE.delete(id); v.removeAttribute('src'); try { v.load(); } catch (_) { /* nothing to stop */ } }
    if (own) for (const id of want) if (!PRE.has(id)) {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'auto';
      for (const a of ['muted', 'loop', 'playsinline']) v.setAttribute(a, '');
      v.setAttribute('preload', 'auto'); v.src = flySrc({ id }); PRE.set(id, v);
    }
  }
  function flyLabels() {
    cancelAnimationFrame(flyRaf); flyRaf = 0;
    const box = $('#track-stage .dio.fly', app), pv = box && PRE.get(box.dataset.route), v0 = box && $('video', box);
    // (the neighbour's video loaded beforehand takes the new one's place, as it is: the same file, its poster)
    if (pv && v0 && !v0.__fly) { PRE.delete(box.dataset.route); pv.setAttribute('poster', v0.getAttribute('poster') || ''); v0.replaceWith(pv); }
    flyPreload(!!(box && $('video', box).__live));
    if (!box) return;
    const id = box.dataset.route, R = RT[id], F = R.fly, v = $('video', box), lab = $('.flab', box), L = R.len;
    const K = keepOut(box), foot = K.bottom + 8, top = K.top + 46;   // (no name under the head over the picture, nor under the counter and the cameras at its foot)
    // the flyover plays from the run's moment: on a new run from its first frame (the point at the start), not wherever autoplay's clock
    // reached while the video loaded (it is played only once that frame is ready; the poster, with the point at the start, shows until then);
    // after the map from the map's moment (the video is held there until it plays, the map staying over it until then). From then on its time
    // is the run's
    if (v && !v.__fly) {
      v.__fly = 1;
      // (a video the stage has dropped meanwhile, or one a race or another screen stopped while it loaded, stays paused; under the quick list
      // or the Earth it waits for the screen to wake)
      const play = () => { if (!v.isConnected || v.__stop) return; if (rested) { v.__due = 1; return; } const p = v.play(); if (p && p.catch) p.catch(() => {}); };
      // (a new run: played at once from its first frame, without waiting for its data: a phone that loads only a video's head until it is
      // played would otherwise wait for good, and a seek into what is not loaded yet starts the loading again. The run's clock waits with it)
      const fresh = !!run.fresh && run.id === id;
      if (fresh) runSet(0, false);
      const start = () => {
        if (!v.isConnected) return;
        const s = Math.max(0, runNow()) % runDur(id);
        runSet(s, true);
        if (s > 0.05) { v.addEventListener('seeked', play, { once: true }); try { v.currentTime = s; } catch (_) { play(); } }
        else if (v.readyState >= 2) { try { v.currentTime = 0; } catch (_) { /* not seekable yet */ } play(); }
        else v.addEventListener('loadeddata', () => { try { v.currentTime = 0; } catch (_) { /* not seekable yet */ } play(); }, { once: true });
      };
      // (the run went on by the clock while the video loaded: playing at last, the video is set once to the run's moment, then is its clock)
      v.addEventListener('playing', () => {
        if (!v.isConnected) { v.pause(); return; }
        if (!fresh && !v.__live && !v.__sync && run.id === id) { const s = Math.max(0, runNow()) % runDur(id); v.__sync = 1; if (Math.abs(s - v.currentTime) > 0.12) try { v.currentTime = s; } catch (_) { /* not seekable */ } }
        v.__live = 1; reveal(box); flyPreload(true);
      });
      const fail = () => { if (!v.__live && box.classList.contains('pend')) reveal(box); };   // (no video, or none yet: its poster after all)
      v.addEventListener('error', fail, { once: true }); setTimeout(fail, 5000);
      // (a play the browser refused or broke off, a seek that never ended: tried again until it plays; an error of the file: loaded once more)
      let tries = 0, again = false;
      const kick = setInterval(() => {
        if (!v.isConnected || v.__stop || v.__live || ++tries > 40) { clearInterval(kick); return; }
        if (rested || document.hidden) return;
        if (v.error) { if (!again) { again = true; try { v.load(); } catch (_) { /* nothing to load */ } play(); } return; }
        if (v.paused && (fresh || tries > 3)) play();
      }, 500);
      if (fresh) { try { if (v.currentTime > 0) v.currentTime = 0; } catch (_) { /* not seekable yet */ } play(); }
      else if (v.readyState >= 1) start(); else v.addEventListener('loadedmetadata', start, { once: true });
    }
    const ring = !!F.loop && !R.open;
    // over the flyover only the start's grey-white chequered flag, no name, no box and no finish (Matej's choice 6. 12. 2026 on the card meni-chapman-0612)
    lab.innerHTML = '<div class="fl-s start"><svg viewBox="-2 -28 20 30" width="18" height="26">' + flagSvg(true).replace('fl fin', 'fl fin gw') + '</svg></div>';
    const els = [...lab.children];
    let last = 0, looped = false;
    const step = () => {
      if (!v.isConnected) return;
      // a short dip at the loop: the end fades out, the start fades back in (not the very first start: the poster shows there)
      const t = v.currentTime || 0, dur = v.duration; if (t < last - 1) looped = true; last = t;
      if (v.__live && run.id === id) runSet(t, !v.paused);   // (the video playing is the run's clock)
      const op = !ring && isFinite(dur) && dur > 3 && !v.paused ? Math.max(0, Math.min(1, (dur - t) / 0.45, looped ? t / 0.45 : 1)) : 1;
      v.style.opacity = lab.style.opacity = op < 1 ? op.toFixed(2) : '';
      const f = F.frames[Math.min(F.frames.length - 1, Math.floor(t * F.fps))], W = box.clientWidth, H = box.clientHeight, k = Math.max(W / F.W, H / F.H), ox = (W - F.W * k) / 2, oy = (H - F.H * k) / 2;
      const put = (el, P, on) => { const y = P ? oy + P[1] * k : 0, vis = on && P && P[2] && P[0] > -40 && P[0] < F.W + 40 && P[1] > 0 && y > top && y < H - foot; el.style.opacity = vis ? 1 : 0; if (vis) el.style.transform = 'translate(' + (ox + P[0] * k).toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
      const d = f[0];
      put(els[0], f[1], d < L * 0.12 || (ring && d > L * 0.8));
      flyRaf = requestAnimationFrame(step);
    };
    flyRaf = requestAnimationFrame(step);
  }

  /* ---------------- the height graph: the heights along the whole run, in a small frame under the back arrow, in every camera ----------------
     (docs/meni-izbira-proge.md »Zadnje odločitve« and »Vrstica podatkov, graf višine in ocena«: as wide as the arrow, 0.6 of it high.) The
     graph over the whole frame and nothing else (the length only at the bottom of the selected card, the user's choice of 26. 11., #1012).
     The part already driven (up to the glowing point) its line coloured by the steepness, up or down (BAND: green under 3 %, yellow 3–6 %,
     orange 6–9 %, red over 9 %), and under it the colours of the height above the sea (ALT: green low, yellow, orange, red high, as a map's
     layers; the same height the same colour on every track), strong; the rest of the run a thin white line over the same colours, faint. The
     graph as high as the track's difference in height, on one scale for every track (HG_SPAN: Pikes Peak high, the Nürburgring low). Every track: the heights of routes.js (R.prof; the real ones by
     routeMaps, else from the start's height in geo.js), else of the menu's table (MENU.profs, tools/menu-lens.js). The steepness is the
     game's own heights over its own distances (a shortened road, Pikes Peak, keeps its real gradients so). The point is the run's (run: the
     flyover's video, the map's running point), or (the model of the land, the corner's camera) along the run at the same pace (RUN) from when
     the graph came. (The flyover's trail keeps its finer GRADE below.) */
  const GRADE = [[0.01, [47, 191, 74]], [0.03, [154, 209, 58]], [0.05, [255, 210, 58]], [0.07, [255, 138, 42]], [0.09, [232, 52, 42]], [0.12, [158, 20, 32]]];
  function gradeRgb(v) {
    if (v <= GRADE[0][0]) return GRADE[0][1];
    for (let i = 1; i < GRADE.length; i++) if (v <= GRADE[i][0]) { const a = GRADE[i - 1], b = GRADE[i], k = (v - a[0]) / (b[0] - a[0]); return a[1].map((c, j) => Math.round(c + (b[1][j] - c) * k)); }
    return GRADE[GRADE.length - 1][1];
  }
  // the climb at each of the heights G along a run L m long (over about two of its steps, evened out a little): the graph's colours, the map's trail's
  function climbs(G, L) {
    const n = G.length, step = L / (n - 1), g = G.map((_, i) => { const a0 = Math.max(0, i - 1), b0 = Math.min(n - 1, i + 1); return (G[b0] - G[a0]) / ((b0 - a0) * step); });
    return g.map((_, i) => (g[Math.max(0, i - 1)] + 2 * g[i] + g[Math.min(n - 1, i + 1)]) / 4);
  }
  // a track's heights along its run: L (m), G the game's heights (its climb), H the heights shown (above the sea where known: real; where the
  // menu's data has none, from the start's height in geo.js)
  function heightsOf(t) {
    const R = RT[t.id], M = D.routeMaps[t.id] || {}, g = window.GEO && GEO.tracks[t.id], z0 = g && g.start && g.start[2] != null ? g.start[2] : null;
    if (R) { const H = R.prof.map(h => altOf(R, M, h)); return H[0] != null ? { L: R.len, G: R.prof, H, real: true } : { L: R.len, G: R.prof, H: R.prof.map(h => (z0 || 0) + h - R.prof[0]), real: z0 != null }; }
    const P = (D.profs || {})[t.id]; if (!P) return null;
    const b = P.base != null ? P.base : z0 != null ? z0 - P.prof[0] : null;
    return { L: P.len, G: P.prof, H: P.prof.map(h => (b || 0) + h), real: b != null };
  }
  const withGraph = (t) => cam !== 4 && !!heightsOf(t);   // (every camera but the friends' times)
  // the graph in a frame W × Hh px: its svg, and where on it a fraction f of the run is
  const BAND = [[0.03, [47, 191, 74]], [0.06, [255, 210, 58]], [0.09, [255, 138, 42]], [Infinity, [232, 52, 42]]];
  const bandRgb = (v) => BAND.find(b => Math.abs(v) < b[0])[1];
  // the height above the sea (m) as its colour, the fill under the graph's line
  const ALT = [[0, [47, 191, 74]], [400, [154, 209, 58]], [800, [255, 210, 58]], [1500, [255, 138, 42]], [2500, [232, 52, 42]], [3500, [158, 20, 32]]];
  function altRgb(h) {
    if (h <= ALT[0][0]) return ALT[0][1];
    for (let i = 1; i < ALT.length; i++) if (h <= ALT[i][0]) { const a = ALT[i - 1], b = ALT[i], k = (h - a[0]) / (b[0] - a[0]); return a[1].map((c, j) => Math.round(c + (b[1][j] - c) * k)); }
    return ALT[ALT.length - 1][1];
  }
  // the graph's one scale on every track (the user's choice 1 of 26. 11., #954): the full frame is the largest difference in height of all the
  // tracks (Pikes Peak, 1439 m), so a track's graph is as high as its own difference: Pikes Peak the whole frame, a flat circuit a low line
  const HG_SPAN = 1439;
  function graphOf(t, W, Hh) {
    const P = heightsOf(t); if (!P || W < 40 || Hh < 20) return null;
    const H = P.H, n = H.length, lo = Math.min(...H), hi = Math.max(...H), span = Math.max(hi - lo, HG_SPAN), yT = 3, yB = 3;
    const x = (f) => f * W, y = (h) => Hh - yB - (h - lo) / span * (Hh - yT - yB);
    const hAt = (f) => { const q = Math.min(n - 1, Math.max(0, f * (n - 1))), i = Math.min(n - 2, Math.floor(q)); return H[i] + (H[i + 1] - H[i]) * (q - i); };
    const line = 'M' + H.map((h, i) => x(i / (n - 1)).toFixed(1) + ' ' + y(h).toFixed(1)).join('L'), area = line + 'L' + W + ' ' + Hh + 'L0 ' + Hh + 'z';
    // the steepness at each height as its colour, a stop of the line's gradient
    const stops = climbs(P.G, P.L).map((v, i) => '<stop offset="' + (i / (n - 1)).toFixed(4) + '" stop-color="rgb(' + bandRgb(v).join(',') + ')"/>').join('');
    // the heights' colours top to bottom of the frame, a stop every tenth (the height at that row of pixels)
    const alt = (op) => Array.from({ length: 11 }, (_, k) => { const h = lo + (Hh - yB - k / 10 * Hh) / (Hh - yT - yB) * span;
      return '<stop offset="' + k / 10 + '" stop-color="rgb(' + altRgb(h).join(',') + ')" stop-opacity="' + op + '"/>'; }).join('');
    const svg = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="' + W + '" height="' + Hh + '" aria-hidden="true"><defs>' +
      '<linearGradient id="hgc" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + W + '" y2="0">' + stops + '</linearGradient>' +
      '<linearGradient id="hgs" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + Hh + '">' + alt(0.8) + '</linearGradient>' +
      '<linearGradient id="hgl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + Hh + '">' + alt(0.28) + '</linearGradient>' +
      '<clipPath id="hgk"><rect x="0" y="0" width="0" height="' + Hh + '"/></clipPath></defs>' +
      '<path d="' + area + '" fill="url(#hgl)"/><path class="ah" d="' + line + '"/><g clip-path="url(#hgk)"><path d="' + area + '" fill="url(#hgs)"/><path class="ln" stroke="url(#hgc)" d="' + line + '"/></g>' +
      '<g class="pt" transform="translate(0 ' + y(H[0]).toFixed(1) + ')"><circle class="halo" r="7.5"/><circle r="3.8"/></g></svg>';
    return { svg, at: (f) => [x(f), y(hAt(f))] };
  }
  let graphRaf = 0;
  function graphOn() {
    cancelAnimationFrame(graphRaf); graphRaf = 0;
    const box = app && $('#track-stage .hgraph', app); if (!box) return;
    const t = trackById(box.dataset.graph), W = box.clientWidth, Hh = box.clientHeight - (parseFloat(getComputedStyle(box).paddingTop) || 0); if (!t || !W) return;
    if (!box.__g || box.__g.W !== W || box.__g.H !== Hh) { const o = graphOf(t, W, Hh); if (!o) return; box.innerHTML = o.svg; box.__g = { W, H: Hh, at: o.at, t0: box.__g ? box.__g.t0 : performance.now(), L: heightsOf(t).L }; }
    const svg = $('svg', box), clip = $('#hgk rect', svg), pt = $('.pt', svg);
    let last = -1;
    const frame = () => {
      if (!box.isConnected) { graphRaf = 0; return; }
      // how far along the run: the run's place (the flyover's frame, the map's running point),
      // the model of the land and the corner's camera the same pace from when the graph came (at once, as a map's point sets off)
      const s = run.id === t.id ? runNow() : (performance.now() - box.__g.t0) / 1000;
      let f = s < 0 ? 0 : run.id === t.id ? runAt(t.id, s) : paceAt(box.__g.L, s);
      f = Math.min(1, Math.max(0, f));
      if (Math.abs(f - last) > 0.0005) { last = f; const p = box.__g.at(f); clip.setAttribute('width', p[0].toFixed(1)); pt.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')'); }
      graphRaf = requestAnimationFrame(frame);
    };
    frame();
  }
  // the track's length on the chosen card: at its foot, in the middle of the room between the counter and the cameras (the user's choice
  // of 26. 11., card meni-1012-izbrana-drzava: the length only, once on the card; #954 takes it out of the height graph's frame)
  function tlenOn() {
    const st = app && $('#track-stage', app), e = st && $(':scope > .tlen', st), a = st && $(':scope > .tcount', st), c = st && $(':scope > .cams', st); if (!e || !a || !c) return;
    const sr = st.getBoundingClientRect(), ar = a.getBoundingClientRect(), cr = c.getBoundingClientRect();
    // (one line: the flag, the country, the length; a long country in a smaller type, down to 9 px, then hidden)
    const room = cr.left - ar.right - 8; e.hidden = false; e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize);
    while (e.offsetWidth > room && f > 9) { f -= 0.5; e.style.fontSize = f + 'px'; }
    e.style.left = ((ar.right + cr.left) / 2 - sr.left) + 'px'; e.hidden = e.offsetWidth > room;
  }
  window.addEventListener('resize', () => { if (screen === 'track') { fitWhere(); tlenOn(); graphOn(); } });



  /* ---------------- single race, step 2: the track ----------------
     (docs/meni-izbira-proge.md »Zadnje odločitve«, the mockup maketa-menija/izbira-proge.) The picture of the track from the top of the screen
     down to the row (the map, the flyover, the corner's camera or the model); over it the head (the back arrow, the place, the globe), the
     height graph under the arrow, the weather down the right side under the globe, the track's place in the list at the bottom left and the
     cameras at the bottom right. Under the picture the dark room with its top corners rounded: the row of numbers (the country's flag, the
     best, the length, the climb or the corners, the opponents), the yard (the player's car before a blue road sign with the country), the
     two neighbouring tracks of the list (their flags) and Race!. On its side the picture at the left, the rest at the right. The list goes
     round (track:-1 / track:1: the buttons, LB and RB, the arrow keys, a swipe over the stage) */
  // the weather: Dry, Rain, Changing, Storm and Snow (the season winter, the rain falling as snow: js/render.js snowy), the mockup's icons
  const WX5 = [['dry', 'Dry'], ['rain', 'Rain'], ['change', 'Changing'], ['storm', 'Storm'], ['snow', 'Snow']];
  const WX_CLOUD = (y) => '<path d="M6.5 ' + (16 + y) + 'h11a3.6 3.6 0 0 0 0-7.2 5 5 0 0 0-9.6-1.2A3.9 3.9 0 0 0 6.5 ' + (16 + y) + 'z" fill="#fff"/>';
  const WX_DROPS = '<g stroke="#5fc8ff" stroke-width="1.8" stroke-linecap="round"><path d="M9 18l-1 3M12.5 18l-1 3M16 18l-1 3"/></g>';
  const wxIcon = (w) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ({
    dry: '<defs><radialGradient id="wx-sun" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff7c8"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#ff8f1a"/></radialGradient></defs>' +
      '<circle cx="12" cy="12" r="4.8" fill="url(#wx-sun)"/><g stroke="#ffbf2e" stroke-width="2.2" stroke-linecap="round"><path d="M19 12h3M16.95 16.95l2.12 2.12M12 19v3M7.05 16.95l-2.12 2.12M5 12H2M7.05 7.05 4.93 4.93M12 5V2M16.95 7.05l2.12-2.12"/></g>',
    rain: WX_CLOUD(0) + WX_DROPS,
    change: '<circle cx="8" cy="8" r="3.4" fill="#ffd23a"/>' + WX_CLOUD(1) + WX_DROPS,
    storm: WX_CLOUD(0) + '<path d="M12.5 16.5l-2.4 4h2.4l-1.2 3.5 4-5h-2.5l1.4-2.5z" fill="#ffd23a"/>',
    extreme: '<g stroke="#e4f3ff" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M3 8h10.5a2.6 2.6 0 1 0-2.6-2.6M3 12h15.5a2.8 2.8 0 1 1-2.8 2.8M3 16h7.5a2.4 2.4 0 1 1-2.4 2.4"/></g>',
    snow: '<g stroke="#e4f3ff" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.6 3.9L12 6l2.4-2.1M9.6 20.1L12 18l2.4 2.1M3.3 10.4l3.1-.7-1-3M20.7 13.6l-3.1.7 1 3M3.3 13.6l3.1.7-1 3M20.7 10.4l-3.1-.7 1-3"/></g>',
  })[w] + '</svg>';
  // the one shown chosen: Snow in winter, else the game's weather (Random, the options' own: none)
  // a track where it never snows (def.noWinter, docs/tropi-brez-zime.md): no Snow among its weathers and no Winter among its
  // seasons; the place after Storm is kept for the country's own extreme weather (def.extreme: { name }, no weather behind it yet: the
  // icon is shown but cannot be chosen). A winter chosen on another track: here the game's weather shows (the race is run out of winter: G.noWinter)
  const nwT = (t) => { t = t || curTrack(); return !!(t && t.def && G.noWinter && G.noWinter(t.def)); };
  const wxList = (t) => !nwT(t) ? WX5 : WX5.filter(w => w[0] !== 'snow').concat(t.def.extreme ? [['extreme', t.def.extreme.name || 'Extreme']] : []);
  const wxOn = () => G.S.season === 'winter' && !nwT() ? 'snow' : G.S.weather;
  // the weather over the whole track screen (js/menu-vreme.js, sklop 12): its look (Random as Changing), the stage's class for the first
  // picture (the wet model, the clouds), the tapped weather icon's place (its ring)
  const MV = () => window.MenuVreme || null;
  let wxTap = null;
  const wxLook = () => { const w = wxOn(); return w === 'random' ? 'change' : WX5.some(x => x[0] === w) ? w : 'dry'; };
  const wxCls = () => ({ rain: ' rainy', storm: ' rainy', change: ' damp', snow: ' snowy' })[wxLook()] || '';
  // Snow: the winter and the rain (falling as snow); another weather after it: the season it had before (summer if none)
  let preSeason = 'summer';
  function setWeather(w) {
    const S = G.S;
    if (w === 'extreme' || (w === 'snow' && nwT())) return;   // (no weather behind the place yet; no snow here)
    if (w === 'snow') { if (S.season !== 'winter') { preSeason = S.season; G.setOption('season', 'winter'); } G.setOption('weather', 'rain'); return; }
    if (S.season === 'winter') G.setOption('season', preSeason !== 'winter' ? preSeason : 'summer');
    G.setOption('weather', w);
  }
  // the back arrow (the head's, the mockup's)
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 7.5 12l7.5 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // the opponents' grid (the start's: two columns of cars, fading back)
  const GRID = '<svg class="grid" viewBox="0 0 18 17" aria-hidden="true">' + [[2, 1, 1], [11, 3.6, 1], [2, 6.2, .75], [11, 8.8, .75], [2, 11.4, .5], [11, 14, .5]].map(r => '<rect x="' + r[0] + '" y="' + r[1] + '" width="7" height="4" rx="1.6" fill="#9fb0c8" opacity="' + r[2] + '"/>').join('') + '</svg>';
  const DBL = (dir) => '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="' + (dir < 0 ? 'M13 3 6 10l7 7M22 3l-7 7 7 7' : 'M6 3l7 7-7 7M15 3l7 7-7 7') + '" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // the flags of the countries (assets/flags, drawn to their official rules); a track in another country has none
  const FLAG_FILES = [ 'slovenia', 'austria', 'germany', 'belgium', 'finland', 'england', 'france', 'italy', 'monaco', 'usa', 'canada', 'brazil', 'chile', 'australia', 'south-africa', 'morocco', 'algeria', 'japan', 'china', 'thailand', 'russia', 'romania', 'india', 'denmark', 'sweden', 'czechia', 'wales', 'ireland', 'spain', 'montenegro', 'latvia', 'netherlands', 'switzerland', 'cape-verde', 'georgia', 'tanzania', 'kazakhstan', 'sri-lanka', 'albania', 'portugal', 'south-korea', 'mexico', 'turkey', 'malaysia', 'indonesia', 'bahrain', 'qatar', 'argentina', 'angola', 'costa-rica', 'peru', 'kenya', 'madagascar', 'panama', 'tunisia', 'bhutan', 'uzbekistan', 'vietnam', 'philippines', 'el-salvador', 'uganda', 'papua-new-guinea', 'saint-lucia', 'fiji', 'palau', 'norway', 'jamaica', 'samoa', 'slovakia', 'andorra', 'united-arab-emirates', 'poland', 'armenia', 'mauritius', 'bosnia-and-herzegovina', 'hungary', 'senegal', 'ecuador', 'estonia', 'taiwan', 'colombia', 'new-zealand', 'jordan', 'guatemala', 'zambia', 'ghana', 'laos', 'nepal', 'oman', 'ethiopia', 'tajikistan', 'cuba', 'egypt', 'bulgaria' ];
  const flagUrl = (c) => { const f = String(c || '').toLowerCase().replace(/\s+/g, '-'); return FLAG_FILES.includes(f) ? 'assets/flags/' + f + '.svg' : ''; };
  // a neighbour's button: the whole flag at its hoist (its own proportions), its last column stretched to the button's far edge, so every
  // stripe keeps its share. The column is read once from the flag drawn on a canvas one pixel wide; the buttons get it when it is ready
  const flagEdge = {};
  // (where the game draws its colours anew, js/sence.js: no picture, which Samsung Internet darkens even read back from a canvas (the phone,
  // 12. 11. 2026: the right half grey), but the flag's own drawing inline, its last sliver stretched behind the flag, its shapes' colours
  // then by the page's filters as the flag's)
  let edgeN = 0;
  function flagSliver(url) {
    const key = 'svg:' + url;
    if (key in flagEdge) return flagEdge[key];
    flagEdge[key] = '';
    fetch(url).then((r) => (r.ok ? r.text() : '')).then((txt) => {
      const doc = new DOMParser().parseFromString(txt, 'image/svg+xml'), sv = doc.documentElement;
      if (!sv || sv.localName !== 'svg' || doc.querySelector('parsererror')) return;
      const vb = (sv.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const [x, y, w, h] = vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb : [0, 0, parseFloat(sv.getAttribute('width')), parseFloat(sv.getAttribute('height'))];
      if (!(w > 0 && h > 0)) return;
      for (const t of Array.from(sv.querySelectorAll('title,script,foreignObject'))) t.remove();
      // (its ids its own: the flag itself on the screen too)
      const pre = 'nbe' + (++edgeN) + '-', ids = new Set(Array.from(sv.querySelectorAll('[id]'), (e) => e.id));
      for (const e of Array.from(sv.querySelectorAll('*'))) for (const a of Array.from(e.attributes)) {
        if (a.name === 'id') e.id = pre + a.value;
        else if (/url\(#|^#/.test(a.value)) e.setAttribute(a.name, a.value.replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? 'url(#' + pre + i + ')' : m)).replace(/^#(.+)$/, (m, i) => (ids.has(i) ? '#' + pre + i : m)));
      }
      sv.setAttribute('viewBox', [x + w - w / 200, y, w / 200, h].join(' '));
      sv.setAttribute('preserveAspectRatio', 'none'); sv.removeAttribute('width'); sv.removeAttribute('height');
      sv.setAttribute('class', 'edge'); sv.setAttribute('aria-hidden', 'true');
      flagEdge[key] = new XMLSerializer().serializeToString(sv);
      if (app) for (const b of app.querySelectorAll('.nb[data-flag="' + url + '"]')) if (!b.querySelector('.edge')) b.insertAdjacentHTML('afterbegin', flagEdge[key]);
    }).catch(() => {});
    return '';
  }
  const senceOn = () => !!(window.Sence && window.Sence.on);
  function flagFill(url) {
    if (senceOn()) return '';
    if (url in flagEdge) return flagEdge[url];
    flagEdge[url] = '';
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement('canvas'); cv.width = 1; cv.height = 96; const c = cv.getContext('2d', { willReadFrequently: true });
        c.drawImage(im, -63, 0, 64, 96); flagEdge[url] = 'url(' + cv.toDataURL() + ')';
        if (app) for (const b of app.querySelectorAll('.nb[data-flag="' + url + '"]')) b.style.backgroundImage = flagEdge[url];
      } catch (_) { /* (a canvas that cannot be read: the button's own colour) */ }
    };
    im.src = url;
    return '';
  }
  /* the globe in the head: the Earth turned to the track's place (an orthographic globe of the Blue Marble, assets/geo/earth-s.webp), its
     country gold (its outline from GEO.outlines and MENU.globe.outlines: tools/menu-globe.mjs), a white ring round the place (GEO.tracks,
     else MENU.globe.places; a track without one: its country's middle, no ring), all of it in daylight; with the Earth's moon on
     (MenuZemlja.night()) its night side darker and bluer (where the Sun is overhead now: MenuZemlja.sun(); the country stays gold). Drawn
     once per track on a canvas of its own (again when the moon is switched, and after 10 minutes of the night: it moves on),
     which every new picture of the screen gets back (globe.on); until the Earth has loaded, the globe icon. Another track: the globe turns
     from the last one's place to its (along the great circle, under a second; drawn at half the size on the way). Its tap: the Earth
     (js/menu-zemlja.js). The look (LOOKS): 1 the whole Earth, 2 closer, 3 closer with the country glowing (the player's choice: 1 until then) */
  const LOOKS = [null, { zoom: 1 }, { zoom: 2.3 }, { zoom: 1.5, glow: true }], GLOBE_LOOK = 1;
  const globe = (function () {
    const R = Math.PI / 180, made = {}, GB = D.globe || { places: {}, outlines: {} };
    let px = null, TW = 0, TH = 0, wait = null, at0 = null, turnRaf = 0;   // (at0: the middle the globe shows now; a new track's globe turns from it)
    const calmQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    function earth() {   // the Earth's pixels (once)
      return wait || (wait = new Promise((res) => {
        const im = new Image();
        im.onload = () => { try { const c = document.createElement('canvas'); TW = c.width = im.naturalWidth; TH = c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); px = x.getImageData(0, 0, TW, TH).data; } catch (_) { px = null; } res(px); };
        im.onerror = () => { wait = null; res(null); };   // (not kept: the next screen asks again)
        im.src = 'assets/geo/earth-s.webp';
      }));
    }
    // where a track is and what is gold: its place [lat, lon] (or null) and its country's outline (rings of lon, lat, ...)
    function whereOf(t, c) {
      const g = window.GEO, gt = g && g.tracks[t.id], all = [].concat((g && g.outlines[c]) || [], GB.outlines[c] || []), rings = all.length ? all : null;   // (the menu's: a country geo.js has not, or its part it left out: Hawaii)
      const place = GB.places[t.id] || (gt && (!c || gt.names.country === c) ? [gt.lat0, gt.lon0] : null);
      const mid = !place && g && c ? g.countries.find(k => k[0] === c) : null;   // (Natural Earth's place for the country's name)
      return place || mid ? { lat: place ? place[0] : mid[2], lon: place ? place[1] : mid[1], ring: !!place, rings } : null;
    }
    // the globe of the place w (its middle: cen, on the way from another place) on a canvas S × S (cv: drawn again on that one)
    function draw(w, S, o, cen, cv) {
      if (!cv) cv = document.createElement('canvas');
      if (cv.width !== S) cv.width = cv.height = S;
      const g = cv.getContext('2d'), im = g.createImageData(S, S), d = im.data, r = S / 2 * o.zoom, c0 = S / 2, m = cen || [w.lat, w.lon];
      const sp = Math.sin(m[0] * R), cp = Math.cos(m[0] * R), l0 = m[1] * R, Lx = -0.47, Ly = 0.57, Lz = 0.67;   // (the light from the upper left)
      const sn = window.MenuZemlja && MenuZemlja.night() ? MenuZemlja.sun() : null, ss = sn ? Math.sin(sn[0] * R) : 0, cs = sn ? Math.cos(sn[0] * R) : 0, sl = sn ? sn[1] * R : 0, NIGHT = [0.2, 0.24, 0.38];
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const x = (i + 0.5 - c0) / r, y = (c0 - j - 0.5) / r, q = x * x + y * y, k = (j * S + i) * 4;
        if (q >= 1) continue;
        const z = Math.sqrt(1 - q), sla = Math.max(-1, Math.min(1, z * sp + y * cp)), la = Math.asin(sla), lo = l0 + Math.atan2(x, z * cp - y * sp);
        const u = ((lo / R + 180) / 360 % 1 + 1) % 1 * TW - 0.5, v = Math.max(0, Math.min(TH - 1.001, (90 - la / R) / 180 * TH - 0.5));
        const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0, a = (u0 + TW) % TW, b = (a + 1) % TW;
        const i00 = (v0 * TW + a) * 4, i10 = (v0 * TW + b) * 4, i01 = i00 + TW * 4, i11 = i10 + TW * 4, sh = (0.62 + 0.5 * Math.max(0, x * Lx + y * Ly + z * Lz)) * (0.75 + 0.25 * z);
        const day = sn ? smooth(-0.16, 0.1, sla * ss + Math.sqrt(1 - sla * sla) * cs * Math.cos(lo - sl)) : 1;   // (the night: darker and bluer, a soft edge)
        for (let ch = 0; ch < 3; ch++) d[k + ch] = ((px[i00 + ch] * (1 - fu) + px[i10 + ch] * fu) * (1 - fv) + (px[i01 + ch] * (1 - fu) + px[i11 + ch] * fu) * fv) * sh * (day + (1 - day) * NIGHT[ch]);
        d[k + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      // a point of the Earth on the globe (one behind it: onto its edge)
      const at = (la, lo) => { const f = la * R, dl = lo * R - l0, cf = Math.cos(f); let x = cf * Math.sin(dl), y = cp * Math.sin(f) - sp * cf * Math.cos(dl);
        const back = sp * Math.sin(f) + cp * cf * Math.cos(dl) < 0; if (back) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; } return [c0 + x * r, c0 - y * r, back]; };
      if (w.rings) {
        g.beginPath();
        for (const ring of w.rings) for (let n = 0; n < ring.length; n += 2) { const p = at(ring[n + 1], ring[n]); if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
        g.fillStyle = o.glow ? 'rgba(255, 210, 58, .9)' : 'rgba(255, 198, 41, .62)';
        if (o.glow) { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = S * 0.08; g.fill('evenodd'); g.restore(); }
        g.fill('evenodd'); g.lineWidth = Math.max(1, S / 90); g.lineJoin = 'round'; g.strokeStyle = '#ffd23a'; g.stroke();
      }
      const p = at(w.lat, w.lon);
      if (w.ring && !p[2]) { g.beginPath(); g.arc(p[0], p[1], S * 0.075, 0, 2 * Math.PI); g.lineWidth = S / 40; g.strokeStyle = 'rgba(0, 0, 0, .55)'; g.stroke(); g.lineWidth = S / 70; g.strokeStyle = '#fff'; g.stroke(); }
      const air = g.createRadialGradient(c0, c0, S * 0.38, c0, c0, S * 0.5); air.addColorStop(0, 'rgba(120, 180, 255, 0)'); air.addColorStop(1, 'rgba(150, 200, 255, .45)');   // (the air at the edge)
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = air; g.fillRect(0, 0, S, S);
      return cv;
    }
    // the head's globe of the track shown: its canvas, made now if the Earth is there (else once it is), turning to it from the last place
    function on() {
      const el = app && $('.globe[data-globe]', app); if (!el) return;
      const id = el.dataset.globe, t = trackById(id); if (!t) return;
      const nt = !!(window.MenuZemlja && MenuZemlja.night());
      if (!(id in made) || (made[id] && (made[id].__n !== nt || (nt && Date.now() - made[id].__t > 6e5)))) {
        if (!px) { earth().then(p => { if (p) on(); }); return; }
        const w = whereOf(t, countryOf(t)), S = Math.round(52 * Math.min(3, Math.max(2, window.devicePixelRatio || 1)));
        made[id] = w ? draw(w, S, LOOKS[GLOBE_LOOK]) : null;
        if (made[id]) { Object.assign(made[id].dataset, { country: countryOf(t), ring: w.ring ? 1 : 0 }); made[id].__w = w; made[id].__t = Date.now(); made[id].__n = nt; }
      }
      const cv = made[id]; if (!cv) return;
      cancelAnimationFrame(turnRaf); turnRaf = 0;
      const w = cv.__w, from = at0, to = [w.lat, w.lon]; at0 = to;
      const v3 = (p) => [Math.cos(p[0] * R) * Math.cos(p[1] * R), Math.cos(p[0] * R) * Math.sin(p[1] * R), Math.sin(p[0] * R)];
      const A = from && v3(from), B = v3(to), om = A ? Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) : 0;
      if ((calmQ && calmQ.matches) || om < 2 * R) { if (cv.parentNode !== el) el.replaceChildren(cv); return; }
      // the turn: along the great circle, eased, at half the size (the canvas grown to the slot); the screen gone: it stops where it was
      const tv = document.createElement('canvas'), s2 = Math.round(cv.width / 2), t0 = performance.now(), dur = 600 + 400 * om / Math.PI;
      Object.assign(tv.dataset, cv.dataset); el.replaceChildren(tv);
      const step = (now) => {
        turnRaf = 0;
        if (!tv.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        if (k >= 1) { at0 = to; tv.replaceWith(cv); return; }
        const s0 = Math.sin((1 - e) * om) / Math.sin(om), s1 = Math.sin(e * om) / Math.sin(om), q = [A[0] * s0 + B[0] * s1, A[1] * s0 + B[1] * s1, A[2] * s0 + B[2] * s1];
        at0 = [Math.asin(Math.max(-1, Math.min(1, q[2]))) / R, Math.atan2(q[1], q[0]) / R];
        draw(w, s2, LOOKS[GLOBE_LOOK], at0, tv);
        turnRaf = requestAnimationFrame(step);
      };
      draw(w, s2, LOOKS[GLOBE_LOOK], from, tv); turnRaf = requestAnimationFrame(step);
    }
    // another screen of the game came: its next globe shows its place at once
    function reset() { cancelAnimationFrame(turnRaf); turnRaf = 0; at0 = null; }
    return { on, reset, whereOf, state: () => ({ turning: !!turnRaf, at: at0 && at0.map(v => +v.toFixed(2)) }) };
  })();
  // the player's car in the yard: in 3D with the wind round it (js/menu-car.js), else (no WebGL for it) its picture (assets/cars/img), else
  // the game's own showroom drawn once per car and colour
  const car3d = (car) => window.MenuCar && MenuCar.supported() && car.hex != null ? { id: car.id, color: car.hex, num: car.num, deli: car.deli, stripe: car.stripe, skoda: car.skoda } : null;
  function carOn() {
    const y = screen === 'track' && $('#s-track .yard', app), c = y && car3d(G.car());
    if (!c) { if (window.MenuCar) MenuCar.detach(); return; }
    c.wx = wxMode(); MenuCar.watch(signOn);   // (its shadow for the weather; the sign's name again when the car covers more or less of it)
    MenuCar.attach(y, c, () => { if (screen === 'track' && app.isConnected && !$('.intro', app)) render(true); });   // (no WebGL for it after all: the picture)
  }
  const carPics = {};
  function carPicOf(car) {
    if (HAS_CAR_IMG.includes(car.id)) return carImg(car, car.color);
    const k = car.id + '-' + car.color + '-' + car.num + '-' + car.stripe + '-' + JSON.stringify(car.deli || 0) + '-' + JSON.stringify(car.skoda || 0);
    if (!(k in carPics)) { carPics[k] = ''; try { carPics[k] = G.carPic ? G.carPic(640, 360) || '' : ''; } catch (_) { /* (no showroom: the letter) */ } }
    return carPics[k];
  }
  /* the quick list (js/menu-izbor.js): the flag in the row or the country's sign opens it over the track step, with the mode's tracks; a
     track chosen there: the screen goes to it (Select) or its race starts (Race!) */
  const IZ = () => window.MenuIzbor || null;
  const izOpen = () => !!(IZ() && IZ().isOpen());
  function izbor() {
    const M = IZ(); if (!M || screen !== 'track' || !app) return;
    ringStop();   // (a turn of the carousel done at once: the list opens on the track it went to)
    if (zemOpen()) ZE().close(true);
    M.open(nuOn ? Object.assign(izOpts(), { nu: { top: nuTop() } }) : izOpts());   // (behind NEUPORABNO: its list again)
  }
  function izOpts(from) {   // (the mode's tracks (from: these) with their places, flags, pictures, shapes, heights and the progress; the quick list's and the Earth's)
    const cur = curTrack(), PL = (D.globe || {}).places || {}, NC = D.ncorners || {};
    return {
      root: app, cur: cur ? cur.id : '',
      list: (from || TRACKS()).map(t => {
        const c = countryOf(t), gt = window.GEO && GEO.tracks[t.id], pl = PL[t.id] || (gt ? [gt.lat0, gt.lon0] : null);
        return { id: t.id, name: t.name, country: c, flag: flagUrl(c), img: trackImg(t), img2: RT[t.id] && RT[t.id].fly ? 'assets/maps/fly-' + t.id + '.webp' : '', km: t.km, alt: t.def.open && t.def.alt || null, corners: NC[t.id] != null ? NC[t.id] : null,
          group: t.group, test: t.test, pending: t.pending, trial: mode === 'race' && way(t) === 'trial', open: !!t.def.open, ice: !!t.def.ice, lat: pl ? pl[0] : null, lon: pl ? pl[1] : null };   // (ice: a track on ice, the quick list's fourth category)
      }),
      shape: (id) => (D.shapes || {})[id] || null,
      heights: (id) => { const t = trackById(id); return t ? heightsOf(t) : null; },
      prog: (id) => { const t = trackById(id); return t && G.progress ? G.progress(t.def) : null; },
      pick: (id) => { izGo(id); },
      race: (id) => { if (izGo(id)) act('race-single'); },   // (in the tap: the intro's sounds may start, warmFor)
      buzz: () => { if (G.buzz) G.buzz(); },
      click: () => G.click(),
    };
  }
  /* NEUPORABNO (hidden above): the title's button opens the quick list's sheet with what does not go into version 1.0 (js/menu-izbor.js nuView):
     NEW VERSION · TEST 1, the missions and the cups of test tracks on top (the game's own screens), then the hidden tracks of every mode, the
     ones awaiting the user's choice (PENDING) first, then the test tracks (TEST); a track's card: Select (the track step of the hidden tracks,
     on it) and Race! */
  function nuSheet() {
    const M = IZ(); if (!M || !app) return;
    if (zemOpen()) ZE().close(true);
    M.open(Object.assign(izOpts(TR.filter(hidden)), { cur: '', nu: { top: nuTop() }, pick: (id) => { nuGo(id); }, race: (id) => { if (nuGo(id)) act('race-single'); } }));
  }
  function nuTop() {
    const cups = G.nuCups ? G.nuCups() : [];
    return '<div class="izb-nu"><button class="nu-nv" data-act="newver" aria-label="New version, test 1: drive the new map now"><i class="nv-st" aria-hidden="true"></i><em>NEW</em><b>NEW VERSION</b><strong>TEST 1</strong><small>' + I.wheel + 'DRIVE NOW</small></button>' +
      '<button class="nu-bar modes" data-act="modes">' + I.wheelBig + '<b>SINGLE RACE</b><small>Choose a mode · ' + MODES.length + ' modes</small></button>' +
      '<button class="nu-bar mis" data-act="game:to-missions">' + I.starBig + '<b>MISSIONS</b><small>Special missions in six garages</small></button>' +
      (cups.length ? '<button class="nu-bar cup" data-act="game:to-champ-nu">' + I.medalBig + '<b>CUPS</b><small>' + esc(cups.join(' · ')) + '</small></button>' : '') + '</div>';
  }
  function nuGo(id) {   // a hidden track chosen behind NEUPORABNO: the track step of the hidden tracks, on it (in a mode it is driven in)
    const t = trackById(id); if (!t || !hidden(t)) return false;
    nuOn = true;
    if (!inMode(t)) mode = MENU_MODE[G.modeOf(t.def)] || 'race';
    if (!inMode(t)) mode = MENU_MODE[t.modes[0]] || 'race';
    trackIdx = Math.max(0, TRACKS().indexOf(t)); select();
    titleSub = null; sheet = null; screen = 'track'; cam = CAM_OPEN || G.S.menuCam; render();
    return true;
  }
  /* the Earth (js/menu-zemlja.js): the globe in the head opens it over the track step, with the quick list's tracks and cards (no WebGL for
     it: the quick list instead). While it covers the screen, the screen rests: the weather, the flyover's names, the graph's point, the car
     and the videos stop, the screen is not drawn (.rested); they go on again as the Earth goes back into the globe (a track chosen on it:
     the new screen moves already) */
  const ZE = () => window.MenuZemlja || null;
  const zemOpen = () => !!(ZE() && ZE().isOpen());
  let rested = null;   // (the videos that were playing, while the screen rests)
  function zemlja() {
    const Z = ZE(); if (!Z || screen !== 'track' || !app) return;
    ringStop();
    if (izOpen()) IZ().close(true);
    Z.open(Object.assign(izOpts(), { from: () => $('#s-track .globe', app), rest, wake, fail: () => izbor() }));
  }
  function rest() {
    if (screen === 'track' && app && !rested) ringStop();   // (the carousel: a turn done at once, a finger's let go)
    const s = screen === 'track' && app && $('#s-track', app); if (!s || rested) return;
    rested = [...app.querySelectorAll('video')].filter(v => !v.paused);
    if (MV()) MV().rest(); cancelAnimationFrame(flyRaf); cancelAnimationFrame(mapRaf); mapRaf = 0; cancelAnimationFrame(graphRaf); graphRaf = 0; if (window.MenuCar) MenuCar.detach();
    if (run.on) runSet(runNow(), false);   // (the run held where it is: the map's point goes on from there, mapDots; a flyover's video is its clock again once it plays)
    for (const v of rested) v.pause();
    s.classList.add('rested');
  }
  function wake() {
    const vs = rested; if (!vs) return;
    rested = null;
    const s = screen === 'track' && shown === 'track' && app && $('#s-track', app); if (!s) return;
    s.classList.remove('rested');
    flyLabels(); mapDots(); tlenOn(); graphOn(); carOn(); globe.on(); if (MV()) MV().wake();   // (the globe drawn again if the night was switched on the Earth)
    for (const v of vs) if (v.isConnected) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    for (const v of s.querySelectorAll('video')) if (v.__due) { v.__due = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }   // (a flyover that was ready only while the screen rested)
  }
  /* the career's valley (js/kariera-dolina.js, MenuDolina: the Atlas career's stages and events in 3D, over the title): opened from the
     career's strip (kpot), and again after an event's race with its result (G.karieraIzid, showNow). One layer in the phone's Back
     (MenuIzbor.nazaj, 'dolina'): Back closes it, its own close takes the step out, an event started clears the history. No valley (its
     file, WebGL or the bridge's atlas missing): the path's hub, karieraSheet */
  const DO = () => window.MenuDolina || null;
  const dolOpen = () => !!(DO() && DO().isOpen());
  const NZ = () => window.MenuIzbor ? MenuIzbor.nazaj : null;
  let dolQuiet = false;   // (closed by the menu itself, hide/showNow: no new screen drawn under it)
  const dolShut = () => { dolQuiet = true; try { DO().close(true); } finally { dolQuiet = false; } };
  const dolCan = () => { const v = DO() && G.kariera && G.kariera(); return v && v.atlas ? v : null; };
  // the map's places with a menu of their own (17. 12.): CIRCUIT and OPEN ROADS their sheets, GARAGE the garage; the map closes, their ‹ opens it again
  function atlasActs() {
    const A = window.MenuAtlas; if (!A || !A.on) return;
    const sh = (a) => (c) => { c.close(); act(a, null); };
    A.on('circuit', sh('kkrog')); A.on('openroads', sh('kcesta')); A.on('garage', sh('garage'));
  }
  function dolina(izid) {
    const D = DO(), v = dolCan(); if (!D || !v || !app) return false;
    if (izOpen()) IZ().close(true);
    if (zemOpen()) ZE().close(true);
    sheet = null;
    let started = false;
    const ok = D.open({
      root: app, view: v, izid: izid || null, from: () => $('.k-strip', app),
      start: (id) => { if (!G.karieraStart(id)) return false; started = true; if (NZ()) NZ().clear(); return true; },   // (refused: the game's toast says why, the valley stays)
      sola: (i) => { if (!G.karieraSola || !G.karieraSola(i)) return false; started = true; if (NZ()) NZ().clear(); return true; },   // (a SCHOOL task: the new map's driving school, 17. 12.)
      diff: (d) => { if (G.karieraDiff) G.karieraDiff(d); },
      close: () => { if (!started && NZ()) NZ().drop('dolina'); if (!dolQuiet && app && app.isConnected && screen === 'title') render(true); },
    });
    if (ok === false) return false;
    atlasActs();
    if (izid && G.karieraIzid) G.karieraIzid(true);   // (shown once)
    if (NZ()) NZ().push('dolina', () => { if (dolOpen()) DO().close(true); });
    return true;
  }
  function izGo(id) {   // the screen to the quick list's track (false: none such in the mode's list)
    const L = TRACKS(), i = L.findIndex(t => t.id === id); if (i < 0) return false;
    if (i !== trackIdx) {
      // on its side the new track's card turns in from the side it lies on in the list (the shorter way round); not under the Earth
      const n = L.length, d = ((i - trackIdx) % n + n) % n, dir = d <= n / 2 ? 1 : -1;
      ringStop();
      if (ringOn() && !zemOpen()) { trackIdx = i; select(); render(true); ringIn(-dir); } else trackGo(dir, i);   // (the car stays where it stands)
    }
    return true;
  }
  /* ---------------- the track step on its side: the carousel ----------------
     (the user's choice 5.1 of 7. 11. 2026, docs/meni-izbira-proge.md point 9; the mockup maketa-menija/izbira-proge, RING and ringPlace.)
     The screen is drawn for 892 × 412 and scaled into the safe area (ringFit: --k, --ox, --oy; css/menu.css): the chosen camera's picture
     blurred over the whole screen, the chosen track's card (the stage: its camera's picture with the graph, the weather in a row, the counter
     and the cameras) in the middle, its neighbours at its sides (four each way, the far ones half out of the screen), the head over them,
     the row and Race! under the card, the car at the bottom left. A swipe, a tap on a neighbour or on an arrow (‹ ›), the keys and LB/RB
     turn it (~300 ms): the cards go to their new places, the chosen card's things fade and come back on the new one, the old screen fades
     over the new (ringLand). Upright: none of it (display: none) */
  const LANDQ = window.matchMedia ? matchMedia('(orientation: landscape)') : null, CALMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isLand = () => !!(LANDQ && LANDQ.matches);
  const ringOn = () => isLand() && !(CALMQ && CALMQ.matches) && screen === 'track';   // (reduced motion: the track changes at once)
  // a card's place k (0 the chosen card, ±1 the neighbours, ±2 the far ones half out of the screen, further on out of it; between: on the
  // way): [x, y, w, h, brightness, corner] in the drawing's px, the left side the right one's mirror
  const RING_S = [[254, 70, 384, 236, 1, 16], [656, 96, 184, 196, .78, 14], [854, 118, 150, 150, .45, 12]];
  const ringSlot = (j) => j <= 2 ? RING_S[j] : [854 + 190 * (j - 2), 118, 150, 150, .45, 12];
  function RING(k) {
    const a = Math.abs(k), j = Math.floor(a), f = a - j, p = ringSlot(j), q = ringSlot(j + 1), v = p.map((x, i) => x + (q[i] - x) * f);
    if (k < 0) v[0] = 892 - v[0] - v[2];
    return v;
  }
  const RING_N = 4;   // (the cards each way)
  let ringK = 1;   // (the drawing's scale now: ringFit)
  // the drawing as big as fits the safe area (the probe .rsafe: the notch, the rounded corners, the gesture bar), no bigger than 1.5 times,
  // in its middle
  function ringFit() {
    const s = app && screen === 'track' && $('#s-track', app), pr = s && $('.rsafe', s); if (!pr || !isLand()) return;
    const a = s.getBoundingClientRect(), r = pr.getBoundingClientRect(); if (!r.width || !r.height) return;   // (from the screen's own box: it may be sliding in)
    const k = Math.min(r.width / 892, r.height / 412, 1.5);
    ringK = k;
    app.style.setProperty('--k', k.toFixed(4));
    app.style.setProperty('--ox', (r.left - a.left + (r.width - 892 * k) / 2).toFixed(1) + 'px');
    app.style.setProperty('--oy', (r.top - a.top + (r.height - 412 * k) / 2).toFixed(1) + 'px');
  }
  // the still of the chosen camera's picture (the carousel's backdrop, blurred): the map, the flyover's or the corner's first frame, else
  // the track's model (as stageView chooses)
  // (a picture in a custom property: absolute, since the menu's sheet is a link to css/menu.css and a relative url in var() would be read from css/)
  function absUrl(u) { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } }
  function stillOf(t) {
    const R = RT[t.id];
    if (cam === 1 && R) return mapLayers(t, R.top).bg;
    if (cam === 2 && R && R.fly) return 'assets/maps/fly-' + t.id + '.webp';
    if (cam === 3 && hasCorner(t)) return 'assets/maps/corner-' + t.id + '.webp';
    return trackImg(t);
  }
  // a neighbour's card in the chosen camera, as a still (never a video: eight cards decoding at once would cost the phone its frames and its
  // battery; a still is one picture painted once, and the cards are rebuilt from cam on every turn, so the camera stays as the cards go by):
  // camera 1 a small map (the real land, the isle, the route; turned as the big map, the route as big as fits above the name), camera 2 the
  // flyover's first frame, camera 3 the corner's, else the model on the sky
  function cardPic(u) {
    const R = RT[u.id], c = cam === 4 ? 1 : cam;
    if (c === 1 && R && R.top) return { cam: 1, pic: mapLayers(u, R.top).bg, html: miniMap(u, R) };
    if (c === 2 && R && R.fly) return { cam: 2, pic: 'assets/maps/fly-' + u.id + '.webp', html: '' };
    if (c === 3 && hasCorner(u)) return { cam: 3, pic: 'assets/maps/corner-' + u.id + '.webp', html: '' };
    if (R && R.fly && c !== 3) return { cam: 2, pic: 'assets/maps/fly-' + u.id + '.webp', html: '' };
    return { cam: 0, pic: trackImg(u), html: '', mdl: true };
  }
  function miniMap(u, R) {
    const T = R.top, E = (D.wideMaps || {})[u.id], A = 'assets/maps/', W = T.W, H = T.H, turn = turnOf(u, R), a = turn * Math.PI / 180;
    const cx = W / 2, cy = H / 2, co = Math.cos(a), si = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of T.route) {
      const dx = p[0] - cx, dy = p[1] - cy, X = cx + dx * co - dy * si, Y = cy + dx * si + dy * co;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    // the card 184 × 196, its name over the lowest 30 %: the route in the upper 70 %, a margin of 10 % round it
    let w = (x1 - x0) * 1.2 || 1, h = (y1 - y0) * 1.2 || 1;
    const ar = 184 / (196 * 0.7);
    if (w / h > ar) h = w / ar; else w = h * ar;
    const vx = (x0 + x1) / 2 - w / 2, vy = (y0 + y1) / 2 - h / 2, vh = h / 0.7;
    const img = (f, x, y, iw, ih) => '<image href="' + A + f + '" x="' + x + '" y="' + y + '" width="' + iw + '" height="' + ih + '" preserveAspectRatio="none"/>';
    const land = E ? img('wide-' + u.id + '.webp', -E, -E, W + 2 * E, H + 2 * E) + img('isle-' + u.id + '.webp', 0, 0, W, H) : img('top-' + u.id + '.webp', 0, 0, W, H);
    return '<svg class="rmini" viewBox="' + [vx, vy, w, vh].map(v => v.toFixed(1)).join(' ') + '" preserveAspectRatio="xMidYMid slice"><g' + (turn ? ' transform="rotate(' + turn + ' ' + cx + ' ' + cy + ')"' : '') + '>' + land +
      '<path class="rmo" d="' + pathD(T.route) + '"/><path class="rmr" d="' + pathD(T.route) + '" style="stroke:#' + (ROADC[u.id] || '5c5e63') + '"/></g></svg>';
  }
  // the carousel's parts in the track screen (its backdrop, the neighbours' cards: the flyover's first frame, else the model on the sky; the
  // flag, the name, the country and the length under it, the arrows); a short list: as many cards as there are other tracks, more of them
  // the track's kind (js/menu-zemlja.js vrsta): the colour of the chosen card's frame (css/menu.css .v-*; the user's of 26. 11. 2026)
  const vrCls = (t) => window.MenuZemlja && MenuZemlja.vrsta && t && !t.test ? ' v-' + MenuZemlja.vrsta(t.id) : '';
  // at the right
  function ringView(list, t) {
    const n = list.length, m = Math.min(RING_N, Math.floor((n - 1) / 2)), mr = Math.min(RING_N, n - 1 - m);
    const at = (k) => list[((trackIdx + k) % n + n) % n];
    const card = (k) => {
      const u = at(k), c = countryOf(u), f = flagUrl(c), [x, y, w, hh, b, r] = RING(k), P = cardPic(u);
      return '<div class="rcard' + (P.mdl ? ' mdl' : '') + vrCls(u) + '" data-act="track:' + k + '" data-k="' + k + '" data-t="' + u.id + '" data-cam="' + P.cam + '" aria-hidden="true" style="--pic:url(' + absUrl(P.pic) + ');' + '--x:' + x + ';--y:' + y + ';--w:' + w + ';--h:' + hh + ';--b:' + b + ';--r:' + r + ';--g:0;--t:1;--lo:' + (Math.abs(k) === 1 ? 1 : 0) + '">' + P.html +
        '<div class="rlab">' + (f ? '<img src="' + f + '" alt="">' : '<span class="nf">' + esc((c || u.name).slice(0, 3).toUpperCase()) + '</span>') + '<span><b>' + esc(u.name) + '</b><small>' + esc((c ? c + ' · ' : '') + u.km.toFixed(2) + ' km') + '</small></span></div></div>';
    };
    const arw = (k) => {
      const u = at(k), c = countryOf(u);
      return '<button class="rarw ' + (k < 0 ? 'l' : 'r') + '" data-act="track:' + k + '" aria-label="' + (k < 0 ? 'Previous' : 'Next') + ' track: ' + esc(u.name + (c ? ', ' + c : '')) + '"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="' +
        (k < 0 ? 'M11 3.5L5.5 9l5.5 5.5' : 'M7 3.5L12.5 9 7 14.5') + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    };
    let h = '<i class="rsafe" aria-hidden="true"></i><div class="rbg" aria-hidden="true" style="--pic:url(' + absUrl(stillOf(t)) + ')"><i></i><b></b></div>';
    for (let k = -m; k <= mr; k++) if (k) h += card(k);
    return h + (m ? arw(-1) : '') + (mr ? arw(1) : '');
  }
  // the cards turning: each at its place less p (p from 0 to d: d places on), the chosen card's things fading as it leaves the middle, a
  // neighbour's name shown only beside the middle; the places as the card's own --x … (css/menu.css), so a turned phone keeps them
  let rg = null, ringGone = null, ringGoneT = 0;   // (rg: the carousel turning { d, p, raf, done } or held by a finger { drag, p }; the old screen fading)
  function ringPlace(e, k) {
    const [x, y, w, h, b, r] = RING(k), a = Math.abs(k), s = e.style;
    for (const [n, v] of [['--x', x], ['--y', y], ['--w', w], ['--h', h], ['--r', r], ['--g', Math.max(0, 1 - a)], ['--t', Math.min(1, a)], ['--lo', Math.max(0, 1 - Math.abs(a - 1))], ['--ui', Math.max(0, 1 - 3 * a)]]) s.setProperty(n, +v.toFixed(3));
    s.filter = b < .999 ? 'brightness(' + b.toFixed(3) + ')' : 'none';
    s.zIndex = a < .5 ? 4 : 3;
  }
  function ringEls() {
    const s = app && $('#s-track', app); if (!s) return [];
    const st = $('#track-stage', s), out = [...s.querySelectorAll('.rcard')].map(e => [e, +e.dataset.k]);
    if (st) out.push([st, 0]);
    return out;
  }
  function ringTo(p) { for (const [e, k] of ringEls()) ringPlace(e, k - p); if (MV()) MV().turn(p); }   // (the buttons' drops and snow fade as it turns)
  // from p0 (where a finger let go, or a picked track's side) to d, eased (the mockup's: 300 ms a place), then done()
  function ringTurn(d, p0, done) {
    if (rg && rg.raf) cancelAnimationFrame(rg.raf);
    const ms = 300 * (0.6 + 0.4 * Math.abs(d - p0)), me = { d, p: p0, raf: 0, done };
    rg = me;
    let t0 = 0;   // (from its first frame: a page held by a new screen's drawing (software WebGL) still shows the turn, not a jump to its end)
    const step = (now) => {
      if (rg !== me) return;
      if (!t0) t0 = now;
      const x = Math.min(1, (now - t0) / ms), p = p0 + (d - p0) * (1 - Math.pow(1 - x, 3));
      me.p = p; ringTo(p);
      if (x < 1) { me.raf = requestAnimationFrame(step); return; }
      rg = null; if (done) done();
    };
    me.raf = requestAnimationFrame(step);
  }
  // a turn by d tracks (from p0); none while one is turning (the mockup's: a second tap in it is lost, a held key does not pile up)
  function ringSpin(d, p0) {
    const n = TRACKS().length; if (!d || n < 2 || (rg && !rg.drag)) return;
    rg = null; ringTurn(d, p0 || 0, () => ringLand(d));
  }
  // the turn done: the new track, its screen drawn under the old one, which fades in 300 ms (the old one's ids stay for its style: it comes
  // after the new one, every query finds the new one first); an arrow that had the focus: the new one has it
  function ringLand(d) {
    const n = TRACKS().length, old = app && $('#s-track', app), fa = app && app.getRootNode().activeElement, arw = fa && fa.classList && fa.classList.contains('rarw') ? (fa.classList.contains('l') ? 'l' : 'r') : '';
    const snap = old && window.MenuCar ? MenuCar.snap() : null;   // (the car as it stands, in the old screen as it fades: the new one's is at the same place)
    trackIdx = ((trackIdx + d) % n + n) % n; select();
    if (ringGone) { clearTimeout(ringGoneT); ringGone.remove(); ringGone = null; }
    arriveDone();
    if (old) { old.remove(); for (const v of old.querySelectorAll('video')) v.pause(); }
    render(true);
    const now = $('#s-track', app);
    if (old && now) {
      old.classList.add('rgone'); old.setAttribute('aria-hidden', 'true'); old.inert = true; now.after(old); ringGone = old;
      ringGoneT = setTimeout(() => { old.remove(); if (ringGone === old) ringGone = null; }, 320);
      const oy = $('.yard', old); if (oy && snap) oy.insertBefore(snap, oy.firstChild);
    }
    if (arw) { const b = $('#s-track .rarw.' + arw, app); if (b) b.focus({ preventScroll: true }); }
  }
  // a track picked in the quick list (on its side): its screen turns in from the side (p0: -1 from the right, 1 from the left)
  function ringIn(p0) { if (!ringOn()) return; ringTo(p0); ringTurn(0, p0, null); }
  // the carousel at rest at once (another layer over the screen, a sheet, another action): a turn done, a finger's let go, the fade gone
  function ringStop() {
    if (rg) { const me = rg; rg = null; cancelAnimationFrame(me.raf); if (me.done) me.done(); else ringTo(0); }
    if (ringGone) { clearTimeout(ringGoneT); ringGone.remove(); ringGone = null; }
    arriveDone();
  }
  /* a new track's sign comes in from the side (docs/meni-izbira-proge.md, sklop 11; the mockup's change()); the car stays where it stands,
     still, with its name, shadow, snow and reflection (the user, 11. 11. 2026: only the sign that changes moves). Upright (the arrows, the
     flags' buttons, a swipe, the quick list; trackGo): the old screen fades over the new one (its car a picture of it at the same place:
     the car's canvas is the new yard's, MenuCar.snap) while its sign with its posts goes out to one side and the new one comes in from the
     other: out 250 of 412 px in 260 ms, in from the whole width in 540 ms after 140 ms. Lying (ringLand, the quick list's ringIn) the
     carousel turns, the car stays. At once on a device that asks for less motion and under the Earth; ringStop (another layer over the
     screen, a new change) ends them. */
  const calmNow = () => !!(CALMQ && CALMQ.matches);
  let arrive = [];
  const arriving = (a) => { arrive.push(a); a.addEventListener('finish', () => { const k = arrive.indexOf(a); if (k >= 0) arrive.splice(k, 1); }); return a; };   // (a finished one let go)
  function arriveDone() { const A = arrive; arrive = []; for (const a of A) try { a.finish(); } catch (_) { /* gone with its screen */ } }
  function slide(els, from, to, o) { for (const e of els) arriving(e.animate([{ transform: from ? 'translateX(' + from.toFixed(0) + 'px)' : 'none', opacity: from ? 0 : 1 }, { transform: to ? 'translateX(' + to.toFixed(0) + 'px)' : 'none', opacity: to ? 0 : 1 }], o)); }
  const OUT = { duration: 260, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' }, IN = { easing: 'cubic-bezier(.2, .8, .25, 1)', fill: 'backwards' };
  function trackGo(d, i) {
    trackIdx = i; select();
    const old = d && app && screen === 'track' && shown === 'track' && !calmNow() && !zemOpen() ? $('#s-track', app) : null;
    if (!old) { render(); return; }
    const snap = window.MenuCar ? MenuCar.snap() : null;
    old.remove(); for (const v of old.querySelectorAll('video')) v.pause();
    render(true);
    const now = $('#s-track', app); if (!now) return;
    old.classList.add('still', 'tgone'); old.setAttribute('aria-hidden', 'true'); old.inert = true; now.after(old); ringGone = old;   // (still: its own slide-in not again)
    const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, delay: 90, easing: 'ease-out', fill: 'forwards' });
    fade.onfinish = () => { old.remove(); if (ringGone === old) ringGone = null; };   // (gone when it has faded: its sign is out by then)
    arriving(fade);
    const oy = $('.yard', old), ny = $('.yard', now), W = (ny || now).getBoundingClientRect().width || 412;
    if (oy && snap) oy.insertBefore(snap, oy.firstChild);
    if (oy) slide(oy.querySelectorAll(':scope > .sign, :scope > .post, :scope > .wxsc'), 0, -d * W * 250 / 412, OUT);
    if (ny) slide(ny.querySelectorAll(':scope > .sign, :scope > .post, :scope > .wxsc'), d * W, 0, Object.assign({ duration: 540, delay: 140 }, IN));   // (.wxsc: the snow on the sign's top, js/menu-vreme.js)
  }
  // the weather's row on the card (on its side): the new choice slides to the first place, the others to theirs (the screen is drawn
  // again: each button from where it was)
  function wxRects() { const m = {}; for (const b of app.querySelectorAll('#track-stage .wxv > button')) m[b.dataset.act] = b.getBoundingClientRect(); return m; }
  function wxSlide(at) {
    const bs = [...app.querySelectorAll('#track-stage .wxv > button')].filter(b => {
      const o = at[b.dataset.act], r = b.getBoundingClientRect(); if (!o) return false;
      const dx = o.left - r.left, dy = o.top - r.top; if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return false;
      b.style.transition = 'none'; b.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)'; return true;
    });
    if (!bs.length) return;
    void app.offsetWidth;
    for (const b of bs) { b.style.transition = 'transform .3s cubic-bezier(.2, .8, .25, 1)'; b.style.transform = ''; b.addEventListener('transitionend', () => { b.style.transition = ''; }, { once: true }); }
  }
  function vTrack() {
    const list = TRACKS();
    let h = '<section class="scr" id="s-track" aria-label="Single race">';
    const head = (inner) => '<div class="thead"><button class="back hback" data-act="back" aria-label="Back">' + ARROW + '<b>Back</b></button>' + (inner || '') + '</div>';   // (the arrow and Back by it: the user, 11. 11. 2026)
    if (!list.length) return h + head() + '<div class="stage"><p class="empty">No tracks for this mode.</p></div></section>';
    trackIdx = Math.min(trackIdx, list.length - 1);
    const n = list.length, t = list[trackIdx], ctry = countryOf(t), fl = flagUrl(ctry);
    fr = G.friends ? G.friends(t.def, cam === 4) : null;   // (the friends' times: the Friends view builds the track for the check of its times, the place's badge waits for it)
    if (cam === 4 && !fr) cam = 1;   // (a game without the friends' leaderboard: the map)
    wd = fr && G.world ? G.world(t.def, 6) : null;   // (the world's: Svetovna lestvica; the top 6, upright the CSS shows 5: a turned phone keeps the table)
    h += ringView(list, t);   // (on its side: the carousel's backdrop, the neighbours' cards and the arrows)
    // the head: the back arrow (to the modes), the place (fitWhere: smaller where a long one would reach the globe; the country for the
    // readers), the globe (its country gold: globe.on)
    h += head('<h2 class="where" aria-label="' + esc(t.name + (ctry ? ', ' + ctry : '')) + '"><span class="w2">' + esc(t.name) + '</span></h2>' + (ZE() ? '<button class="globe" data-act="zemlja" data-globe="' + t.id + '" aria-haspopup="dialog" aria-label="The world: choose a track on the Earth">' + I.globe + '</button>'
      : '<div class="globe" aria-hidden="true" data-globe="' + t.id + '">' + I.globe + '</div>'));
    // the stage: the picture with the cameras (stageView), the graph, the track's place among the real tracks (a test track: TEST), the
    // weather (the chosen one bigger, in its colours, named) with the more options under it
    const real = list.filter(u => !u.test), at = t.test ? 'TEST' : (real.indexOf(t) + 1) + '\u2009/\u2009' + real.length, W = wxOn();
    // (on its side the weather is a row at the card's top: the chosen one first, the others after it in their order: --wx, the drawing's px)
    const WXL = wxList(t), wo = WXL.filter(w => w[0] !== W), wxX = (id) => id === W ? 0 : (wo.length < WXL.length ? 4 : -40) + 40 * (wo.findIndex(w => w[0] === id) + 1);
    h += '<div class="stage' + (isRoute(t) ? ' route' : '') + (tallOf(t) ? ' tall' : '') + vrCls(t) + ' cam' + cam + wxCls() + '" id="track-stage">' + stageView(t) + (withGraph(t) ? '<div class="hgraph" data-graph="' + t.id + '"></div>' : '') +
      '<div class="tcount" role="note" aria-label="' + (t.test ? 'Test track' : 'Track ' + at.replace(/\u2009\/\u2009/, ' of ')) + '">' + at + '</div>' + (t.test ? '' : '<div class="tlen" role="note" aria-label="' + esc((ctry ? ctry + ', ' : '') + 'length ' + t.km.toFixed(2) + ' km' + (inRace(t) && way(t) === 'trial' ? ', ' + modeOf('trial').name.toLowerCase() : '')) + '">' + (fl ? '<img src="' + fl + '" alt="">' : '') + '<span>' + esc(ctry ? ctry + ' \u00b7 ' : '') + t.km.toFixed(2) + ' km' + '</span></div>') +
      '<div class="wxv" role="group" aria-label="Weather">' + WXL.map(w => '<button class="w-' + w[0] + '" aria-pressed="' + (W === w[0]) + '" ' + (w[0] === 'extreme' ? 'disabled' : 'data-act="weather:' + w[0] + '"') + ' aria-label="' + esc(w[1]) + '" style="--wx:' + wxX(w[0]) + '">' + wxIcon(w[0]) + '<b>' + w[1] + '</b></button>').join('') +
      '<button class="wxmore" data-act="more-options" aria-label="More race options"><span class="dots3">···</span></button></div></div>';
    // the room under the picture: the row of numbers, the yard, the neighbours, Race!
    h += '<div class="room">';
    const rec = t.rec, my = rec[1] !== '—' ? rec[1] : '', d = t.def, pg = IZ() && G.progress ? G.progress(d) : null;
    const cell = (lbl, val, cls) => '<div class="' + (cls || '') + '"><small>' + esc(lbl) + '</small><b>' + esc(val) + '</b></div>';
    // the row of numbers (docs/meni-izbira-proge.md, the user's decisions of 12. 11. 2026): the flag, the best (NEW or the time), the rating,
    // the mode, the difficulty and the opponents. A tap on the best, the rating or the opponents: its window from the foot up to the row
    // (twSheet), the cell framed gold while it is open (twOn); on the mode or the difficulty: the next one, no window (the user, 16. 11. 2026)
    const twOn = (k) => sheet === twSheet && tw === k ? ' tw-on' : '';
    const twB = (k, lbl, inner) => '<button data-act="' + (k === 'riv' ? 'riv' : 'tw:' + k) + '" aria-haspopup="dialog" aria-label="' + esc(lbl) + '">' + inner + '</button>';
    // the last cell: the opponents' number by the grid (its name for the readers), a race's a button (its window: how many, 0..100);
    // a time trial's gold time, the police in a chase
    const oppN = (k) => '<small class="vh">Opponents</small><b>' + k + '</b>' + GRID;
    const mode = way(t); let last;   // (from here on the track's own way: a time trial in the ordinary list too)
    if (mode === 'chase') last = cell('Police', 'On you', 'pol');
    else if (mode === 'trial') { const gold = G.medals(d); last = gold ? cell('Gold time', clock(gold[0]), 'gt') : cell('Gold time', '—', 'gt'); }
    else if (mode === 'endless') { const E = typeof Core !== 'undefined' && Core.EN; last = cell('Clock', (E ? E.clock[Math.max(0, Math.min(3, G.S.difficulty | 0))] : 30) + ' s', 'clk'); }   // (the clock's start at the game's level, js/core.js EN.clock; the row's last cell, as the police's)
    else if (mode === 'race' && rivOf(d)) { const k = G.rivals(d); last = '<div class="opp' + twOn('riv') + '">' + twB('riv', 'Opponents: ' + k + '. Choose how many', oppN(k)) + '</div>'; }
    else last = '<div class="opp">' + oppN(mode === 'duel' || mode === 'pursuit' || mode === 'drag' ? 1 : mode === 'elim' ? Math.max(5, G.rivals ? G.rivals(d) : 21) : G.rivals ? G.rivals(d) : 21) + '</div>';   // (Elimination: at least 5, js/zabava/elim.js E.min)
    // the flag: the quick list (js/menu-izbor.js; a country without a flag: its first letters)
    const flagB = IZ() ? '<div class="flag"><button data-act="izbor" aria-haspopup="dialog" aria-label="' + esc((ctry ? 'Flag of ' + ctry + '. ' : '') + 'Choose a track by country') + '">' +
      (fl ? '<img src="' + fl + '" alt="">' : '<span class="nf">' + esc((ctry || t.name).slice(0, 3).toUpperCase()) + '</span>') + '</button></div>' : fl ? '<div class="flag"><img src="' + fl + '" alt="Flag of ' + esc(ctry) + '"></div>' : '';
    // the best: NEW on a track not driven yet, else the time big and slanted; a tap: the leaderboard of the track (bestSheet)
    const bestV = my ? '<b class="tm">' + esc(my) + '</b>' : '<b><i class="newb">NEW</i></b>';
    const best = '<div class="best' + twOn('best') + '">' + twB('best', rec[0] + ': ' + (my || 'none yet') + '. Best times', '<small>' + (pg && pg.done && my ? IZ().mark(pg) : '') + esc(rec[0]) + '</small>' + bestV) + '</div>';
    // Built: how finished the track is, in per cent (js/izdelava.js, the one source; the user, 14. 12. 2026), in the cell where the
    // player's rating stood; none yet: a dash. A tap still opens the rating's window (the player's stars: the user's choice B, 14. 12. 2026)
    const zp = window.Izdelava && !t.def.test && !t.def.pending ? Izdelava.of(t.id) : null;   // (a frozen track: a dash, not rated)
    const rate = '<div class="rate' + twOn('rate') + '">' + twB('rate', 'Built: ' + (zp != null ? zp + ' per cent' : 'none yet') + '. Rate the track', '<small>Built</small><b class="tm">' + (zp != null ? zp + ' %' : '—') + '</b>') + '</div>';
    // the difficulty: its name (two words on two lines) over 4 dashes, as many lit as the level, in the level's colour
    const nxt = (act, lbl, inner) => '<button data-act="' + act + '" aria-label="' + esc(lbl) + '">' + inner + '</button>';
    const dv = Math.max(0, Math.min(3, G.S.difficulty | 0)), dif = '<div class="dif">' + nxt('diff-next', 'Difficulty: ' + DIFFS[dv] + '. Change', '<b>' + two(DIFFS[dv]) + '</b>' + dashes(dv + 1, 'd' + dv)) + '</div>';
    // the mode: its full name on two lines, 4 grey dashes, the chosen mode's green (Classic race the first, Endless traffic the last)
    const mi = ROW_MODES.findIndex(m => m[0] === mode), mname = mi >= 0 ? ROW_MODES[mi][1] : modeOf(mode).name;
    const md = '<div class="md">' + nxt('rmode-next', 'Mode: ' + mname + '. Change', '<b>' + two(mname) + '</b>' + dashes(mi, 'm', true)) + '</div>';
    h += '<div class="trow">' + flagB + best + rate + md + dif + last + '</div>';   // (the mode before the difficulty: the user, 12. 11. 2026)
    // the yard: the car before the road sign with the country (a test track: its name and TEST; one awaiting the choice: PENDING); the car in 3D with the wind round it
    // (MenuCar: its canvas over the whole yard, put in after the drawing, carOn), else its picture; no name over it (the user, 12. 11. 2026:
    // its button says it to the readers); a tap: the garage
    const car = G.car(), c3 = car3d(car), pic = c3 ? '' : carPicOf(car), here = G.carHere();
    const on3 = !!c3 && MenuCar.live(c3);
    const cp = window.Izdelava && Izdelava.car ? Izdelava.car(car.id) : null;   // (how finished the car is, js/izdelava.js)
    h += '<div class="yard' + (on3 ? ' c3d-on' : c3 ? ' c3d-wait' : '') + '"' + (on3 ? MenuCar.placed() : '') + '><div class="sign' + (t.test ? ' test' : t.pending ? ' pending' : '') + '" data-country="' + esc(ctry) + '"' + (IZ() ? ' data-act="izbor"' : '') + '><b>' + esc(ctry || t.name) + '</b>' + (t.test ? '<i>TEST</i>' : t.pending ? '<i>PENDING</i>' : '') + '</div><i class="post a"></i><i class="post b"></i>' +
      '<button class="car" data-act="garage" aria-label="Your car: ' + esc(car.name) + (here ? '' : ', not in your garage') + (cp != null ? ', built ' + cp + ' per cent' : '') + '. Open the garage">' + (c3 ? '' : pic ? '<img src="' + pic + '" alt="">' : '<span class="mono">' + esc(car.name.charAt(0)) + '</span>') + (cp != null ? '<i class="izd" aria-hidden="true">' + cp + ' %</i>' : '') + '</button></div>';   // (no name over the car: the user, 12. 11. 2026; its per cent built in the lower left corner, the number alone: the user, 14. 12. 2026)
    // the neighbours of the list: their flags (a track without one: its name)
    const nb = (k) => {
      const u = list[(trackIdx + k + n) % n], c = countryOf(u), f = flagUrl(c), fill = f ? flagFill(f) : '';
      return '<button class="nb ' + (k < 0 ? 'l' : 'r') + (f ? '' : ' plain') + '" data-act="track:' + k + '"' + (f ? ' data-flag="' + f + '"' + (fill ? ' style="background-image:' + fill + '"' : '') : '') +
        ' aria-label="' + (k < 0 ? 'Previous' : 'Next') + ' track: ' + esc(u.name + (c ? ', ' + c : '')) + '">' + (f && senceOn() ? flagSliver(f) : '') + (f ? '<img src="' + f + '" alt="">' : '<span>' + esc(u.name) + '</span>') + '<i>' + DBL(k) + '</i></button>';
    };
    h += '<div class="nbrs">' + nb(-1) + nb(1) + '</div>';
    return h + '<div class="foot solo"><button class="go" data-act="race-single">Race!</button></div></div></section>';
  }
  // the road sign behind the car in its country's style (js/menu-tabla.js: colours, frame, the name in its middle, its wear; lying it is not
  // shown: drawn when the phone is turned upright)
  function signOn() {
    const s = screen === 'track' && app && $('#s-track .yard .sign', app);
    if (s && window.MenuTabla) MenuTabla.on(s, s.dataset.country || '', undefined, window.MenuCar && MenuCar.cover ? MenuCar.cover() : 0);   // (a truck over its left part: the name right of it)
  }
  // the place in the head as big as the mockup's (44 px), smaller where it would reach the arrow or the globe (down to 18 px, then cut short)
  function fitWhere() {
    const w = app && screen === 'track' && $('#s-track .where', app), s = w && $('.w2', w); if (!s) return;
    s.style.fontSize = '';
    const max = parseFloat(getComputedStyle(s).fontSize) || 44, room = w.clientWidth, wide = s.getBoundingClientRect().width;   // (the name's own width, its line not cut)
    if (!room || wide <= room) return;
    s.style.fontSize = Math.max(18, Math.floor(max * (room - 2) / wide * 10) / 10) + 'px';
  }

  /* ---------------- overlays: sheets ---------------- */
  /* ---------------- the career's path of 1.0 (js/kariera.js, part C): the strip in the Career panel, the hub in a sheet. Only through the
     bridge: G.kariera() its plain view, G.karieraStart(id) a cup (false: not now, the game's toast says why) ---------------- */
  let kStage = 0;   // (the hub's stage tab; 0: the highest open one)
  const kStName = (v, n) => { const s = v.stopnje[n - 1]; return s ? s.en.name : ''; };
  const kPct = (a, b) => b > 0 ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 100;
  function kNext(v) {   // what the bar under the stage means
    const p = v.napredek;   // (the Atlas career: the path's stars against the next stage's threshold)
    if (v.atlas) return p.need ? num(p.done) + ' / ' + num(p.need) + '★ · opens ' + kStName(v, v.stopnja + 1) : num(p.done) + ' / ' + num(v.atlas.max) + '★ · every stage is open';
    return p.need ? p.done + ' of ' + p.need + ' cups in the top three · opens ' + kStName(v, v.stopnja + 1) : 'Every stage is open';
  }
  function kStrip(v) {
    const p = v.napredek, a = v.atlas;   // (the Atlas career: its stars instead of the path's progress, the valley a tap away)
    const bar = kPct(p.done, p.need), chip = a ? '<em class="chip gold ks-st">★ ' + num(a.zvezdice) + ' / ' + num(a.max) + '</em>' : '<em class="chip gold">PATH</em>';
    return '<button class="k-strip' + (a ? ' atlas' : '') + '" data-act="kpot" aria-haspopup="dialog"><span class="ks-tx"><b>STAGE ' + v.stopnja + ' · ' + esc(kStName(v, v.stopnja).toUpperCase()) + '</b><small>' + esc(kNext(v)) + '</small></span>' +
      '<span class="bar"><b style="width:' + bar + '%"></b></span>' + chip + '</button>';
  }
  function kCupRow(c) {
    const names = c.tracks.map(id => { const t = trackById(id); return t ? t.name : id; });
    const chip = c.stanje === 'zaklenjen' ? '<em class="chip lk">' + I.lock('currentColor') + 'LOCKED</em>' : c.stanje === 'osvojen' ? '<em class="chip gold">BEST P' + c.best + '</em>' : c.best ? '<em class="chip">BEST P' + c.best + '</em>' : '<em class="chip">OPEN</em>';
    const meta = c.tracks.length + (c.tracks.length === 1 ? ' race' : ' races') + (c.km ? ' · ' + num(Math.round(c.km)) + ' km' : '') + (c.vrsta === 'tt' ? ' · time trials' : '');
    return '<button class="k-cup ' + c.stanje + '" data-act="kcup:' + esc(c.id) + '"' + (c.stanje === 'zaklenjen' ? ' aria-disabled="true"' : '') + '><span class="kc-tx"><b>' + esc(c.en.name) + '</b><small>' + esc(meta) + '</small><span class="kc-tr">' + esc(names.join(' · ')) + '</span></span>' + chip + '</button>';
  }
  // the class cup as a card (kariera-pokali-kartice-1612, option 2): the class's name big and faint, its cars in a row, the nature of its tracks' lands behind
  const KCLS_AVTI = { tovornjaki: ['titan', 'kamen', 'cisterna', 'zrcalni'], teren: ['medved', 'pescenjak', 'hrosc', 'truck'], klasika: ['muscle', 'jastreb', 'gad', 'blisk'],
    elektricni: ['ev', 'jezek', 'vidra'], posebni: ['goljat', 'predsednik', 'superkombi', 'vran'], reli: ['rally', 'lev', 'zmaj'], super: ['strega', 'perun', 'skorpijon'],
    dirkalni: ['formula', 'lm', 'kozorog'], sportni: ['kaze', 'vortex', 'sokol'], mali: ['pico', 'miska'] };
  function kClassRow(r) {
    const goals = r.cilji.map(g => '<span class="kg' + (g.done ? ' done' : '') + '">' + (g.done ? I.check : '') + (g.need > 1 && !g.done ? num(g.progress) + ' / ' : '') + esc(g.en) + '</span>').join('');
    const lk = r.stanje === 'zaklenjen', cls = String(r.en.name).replace(/^Class Cup · /, '');
    const tr = r.tracks.map(trackById).filter(Boolean), seen = new Set();
    const flags = tr.map(t => { const f = flagUrl(countryOf(t)); if (!f || seen.has(f)) return ''; seen.add(f); return '<img src="' + esc(f) + '" alt="">'; }).join('');
    // (the right: a corner of the cup's own tracks, else one copied from another track of the class's lands, fading into the dark left; kariera 19. 12.)
    const ct = tr.find(hasCorner) || TR.filter(hasCorner).find(t => tr.some(u => countryOf(u) === countryOf(t))) || TR.filter(hasCorner)[(r.stopnja | 0) % Math.max(1, TR.filter(hasCorner).length)];
    const bg = '<i style="background-image:url(' + esc(ct ? 'assets/maps/corner-' + ct.id + '.webp' : tr[0] ? trackImg(tr[0]) : '') + ')"></i>';
    const cars = (KCLS_AVTI[r.cat] || []).reduce((o, x, i, A) => i ? o : [0, 1, 2, 3].map(j => A[j % A.length]), []).map(id => '<span class="kcar"><img src="assets/menu/kariera/avti/' + id + '.webp" alt="" loading="lazy"></span>').join('');
    const zs = Math.min(3, r.zvezdice | 0), stars = [0, 1, 2].map(i => '<i' + (i < zs ? ' class="on"' : '') + '>★</i>').join('');
    const chip = lk ? '<em class="chip lk">' + I.lock('currentColor') + 'LOCKED</em>' : '<em class="chip gold">' + (r.best ? 'BEST P' + r.best : 'OPEN') + '</em>';
    return '<div class="k-cls"><button class="k-ccard ' + r.stanje + '" data-act="kcup:' + esc(r.id) + '"' + (lk ? ' aria-disabled="true"' : '') + '><span class="kcc-bg" aria-hidden="true">' + bg + '</span>' +
      '<span class="kcc-big" aria-hidden="true">' + esc(cls.toUpperCase()) + '</span><span class="kcc-cars" aria-hidden="true">' + cars + '</span><span class="kcc-avt">' + Lang.tr('izberi 4 avte') + '</span>' +
      '<span class="kcc-tx"><span class="kcc-fl">' + flags + '<small>' + (r.km ? num(Math.round(r.km)) + ' km · ' : '') + r.tracks.length + ' races</small></span><b>' + esc(cls) + '</b>' +
      '<small>Class cup · Stage ' + (r.stopnja | 0) + ' · <span class="kcc-st">' + stars + '</span></small></span>' + chip + '</button>' +
      '<div class="kg-row">' + (lk ? '<span class="kg lk">Buy a car of this class</span>' : goals) + '</div></div>';
  }
  function karieraSheet() {
    const v = G.kariera && G.kariera(); if (!v) return '';
    const n = Math.min(kStage || v.stopnja, v.stopnje.length), st = v.stopnje[n - 1], p = v.napredek;
    let h = '<div class="sheet-bg" data-act="close-sheet"><div class="sheet kpot" role="dialog" aria-label="Career path"><h2>Career path' + moneyPill() + '</h2>';
    h += '<div class="kp-prog"><b>STAGE ' + v.stopnja + ' OF ' + v.stopenj + ' · ' + esc(kStName(v, v.stopnja).toUpperCase()) + '</b><span class="bar"><b style="width:' + kPct(p.done, p.need) + '%"></b></span><small>' + esc(kNext(v)) + '</small></div>';
    h += '<div class="kp-tabs" role="tablist">' + v.stopnje.map(s => '<button role="tab" aria-selected="' + (s.n === n) + '" class="' + (s.odprta ? '' : 'lk') + '" data-act="kstage:' + s.n + '">' + (s.odprta ? '<i>' + s.n + '</i>' : I.lock('currentColor')) + '<span>' + esc(s.en.name) + '</span></button>').join('') + '</div>';
    h += '<div class="kp-list">' + (st.odprta ? '' : '<p class="kp-note">Finish ' + (p.need || 3) + ' cups of ' + esc(kStName(v, n - 1)) + ' in the top three to open this stage.</p>') + st.pokali.map(kCupRow).join('') + '</div>';
    h += '<h3>Class cups</h3><p class="kp-note">One cup for each class of car, in a car of that class.</p><div class="kp-leg"><span>' + (Lang.cur === 'en' ? 'Your cars:' : 'Tvoji avti:') + '</span><span>Time trial <b>' + Lang.tr('1 avto') + '</b></span><span>Single race <b>' + Lang.tr('izberi 2 avta') + '</b></span><span>Cup <b>' + Lang.tr('izberi 4 avte') + '</b></span></div><div class="kp-list">' + v.razredi.slice().sort((a, b) => (a.stopnja | 0) - (b.stopnja | 0)).map(kClassRow).join('') + '</div>';
    h += '<div class="row"><button class="go" data-act="close-sheet">Done</button></div></div></div>';
    return h;
  }
  /* ---------------- CIRCUIT (js/kariera.js krogView; maketa P862 v19l): its cards and cups in a list, an event's sheet with its tabs info and
     Tracks, the difficulty a cup asks before its start; the start through G.karieraStart(id, diff) ---------------- */
  let kkSel = null, kkTab = 'info', kkKat = 'krog';   // (difficulty: no choice here, picked once after SCHOOL, then in Nastavitve, 17. 12.)
     // (kkKat: 'krog' CIRCUIT, 'cesta' OPEN ROADS, 17. 12.)
  const kkV = () => { const v = G.kariera && G.kariera(); return v ? v[kkKat] : null; };   // (the event open, its tab, the difficulty picked: null the event's own)
  const kkTr = (id) => { const t = trackById(id); return { name: t ? t.name : id, country: t ? countryOf(t) : '' }; };
  const kkFlag = (c) => { const u = flagUrl(c); return u ? '<img class="kk-fl" src="' + u + '" alt="" aria-hidden="true">' : ''; };
  function kkShape(id) {   // the track's outline (menu-izbor.js card()): the lap's icon
    const S = (D.shapes || {})[id], n = S ? S.length : 0; if (n < 4) return '';
    let w = 1, h = 1, d = ''; for (let i = 0; i < n; i += 2) { w = Math.max(w, S[i]); h = Math.max(h, S[i + 1]); d += (i ? 'L' : 'M') + S[i] + ' ' + S[i + 1]; }
    return '<svg class="kk-sh" viewBox="-16 -16 ' + (w + 32) + ' ' + (h + 32) + '" aria-hidden="true"><path d="' + d + 'Z"/></svg>';
  }
  // a race's weather (17. 12.: in place of the pit stop's chips; fixed at the cup's start, a single race's when its card is opened): icon and text
  const kkWx = (v) => v === 'dez' || v === 'suho' ? '<em class="chip wx ' + v + '">' + wxIcon(v === 'dez' ? 'rain' : 'dry') + (v === 'dez' ? 'Rain' : 'Dry') + '</em>' : '';
  const kkWxN = (e) => { const r = e.dirke.filter(d => d.vreme === 'dez').length, s = e.dirke.filter(d => d.vreme === 'suho').length; return r + s ? [s ? s + ' dry' : '', r ? r + ' rain' : ''].filter(Boolean).join(' · ') : ''; };
  function kkStrip(k) {   // the Career panel's way in
    return '<button class="k-strip krog" data-act="kkrog" aria-haspopup="dialog"><span class="ks-tx"><b>CIRCUIT</b><small>' + k.pokali + ' cups · ' + k.proge + ' tracks · progress ' + k.zvezdice.procent + ' %</small></span>' +
      '<span class="bar"><b style="width:' + k.zvezdice.procent + '%"></b></span><em class="chip gold ks-st">★ ' + num(k.zvezdice.done) + ' / ' + num(k.zvezdice.max) + '</em></button>';
  }
  function kkBtn(e) {   // START · NADALJUJ · ZNOVA · locked (v19t: the gold button, Slovenian; a cup's locked: its cups done of those it needs)
    const g = e.gumb || {}, lk = e.stanje === 'zaklenjen';
    const t = lk ? (e.odklep ? e.odklep.done + '/' + e.odklep.of : e.prag ? e.prag + ' ★' : g.en || g.text || 'locked') : g.tip === 'nadaljuj' && e.dirke && e.dirke.length > 1 ? 'CONTINUE · RACE ' + Math.min(e.dirke.length, (g.done || 0) + 1) + '/' + e.dirke.length : g.en || g.text || 'START';
    return '<button class="go kk-go ' + esc(g.tip || '') + '" data-act="kkgo:' + esc(e.id) + '"' + (lk ? ' aria-disabled="true"' : '') + '>' + (lk ? I.lock('currentColor') : '') + esc(t) + '</button>';
  }
  // v19t's pieces: the countries' flags (n, then +the rest), the stars in rows, the weather's icons and word, the time (~2 km a minute)
  function kkFlags(ids, n) {
    const C = [...new Set(ids.map(id => kkTr(id).country).filter(Boolean))];
    return '<span class="kk-fls">' + C.slice(0, n).map(kkFlag).join('') + (C.length > n ? '<i>+' + (C.length - n) + '</i>' : '') + '</span>';
  }
  const kkStars = (z, m) => m > 11 ? '<span class="kk-st n" aria-label="' + z + ' / ' + m + ' ★"><i class="on">★</i>' + z + '/' + m + '</span>' : '<span class="kk-st" aria-label="' + z + ' / ' + m + ' ★">' + Array.from({ length: m }, (_, i) => '<i' + (i < z ? ' class="on"' : '') + '>★</i>').join('') + '</span>';
  const kkMin = (e) => Math.max(1, Math.round(e.km / 2)), kkKm = (x) => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
  function kkVr(e) {
    const v = [...new Set(e.dirke.map(d => d.vreme).filter(Boolean))];
    if (v.length === 1) return '<span class="kk-wx">' + wxIcon(v[0] === 'dez' ? 'rain' : 'dry') + (v[0] === 'dez' ? 'Rain' : 'Dry') + '</span>';
    return '<span class="kk-wx">' + ['dry', 'change', 'rain', 'snow'].map(wxIcon).join('') + 'Mixed weather</span>';
  }
  const kkNm = (e) => e.kind === 'pokal' ? e.name || e.en.name : kkTr(e.tracks[0]).name;
  // the OPEN ROADS altimeter (17. 12.): only the graph of the run's heights, no numbers or letters; ids in a row side by side
  // (each run on its own scale, its relative heights: every route has them; at least 120 m tall, so a flat road reads flat)
  function kkAlt(ids, W, Hh) {
    const L = ids.map(id => RT[id] && RT[id].prof).filter(P => P && P.length > 1); if (!L.length) return '';
    const g = L.length > 1 ? 1.5 : 0, sw = W / L.length;
    const seg = (P, j) => { const lo = Math.min(...P), hi = Math.max(...P), sp = Math.max(hi - lo, 120), a = (lo + hi) / 2 - sp / 2, x0 = j * sw, x1 = x0 + sw - g;
      return P.map((h, i) => [(x0 + i / (P.length - 1) * (x1 - x0)).toFixed(1), (Hh - 1.5 - (h - a) / sp * (Hh - 3)).toFixed(1)]); };
    const S = L.map(seg), d = S.map(q => q.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('')).join('');
    const ar = S.map(q => 'M' + q[0][0] + ' ' + Hh + q.map(p => 'L' + p[0] + ' ' + p[1]).join('') + 'L' + q[q.length - 1][0] + ' ' + Hh + 'z').join('');
    return '<svg class="kk-alt" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="' + ar + '"/><path class="ln" d="' + d + '"/></svg>';
  }
  const kkLen = (d) => kkKat === 'cesta' && d.laps === 1 ? (d.km).toFixed(2) + ' km' : d.laps + (d.laps === 1 ? ' lap' : ' laps') + ' × ' + (d.km / d.laps).toFixed(2) + ' km';   // (a road's one run: its length only, 17. 12.)
  function kkCard(e) {   // (v19t: the name with its flags, the count of races and its prize in one row (17. 12.: no row of its own above), the weather and time, the stars; a lock in a badge top right)
    const cup = e.kind === 'pokal', d0 = e.dirke[0], t = kkTr(d0.track), lk = e.stanje === 'zaklenjen', K = kkV() || { dogodki: [] };
    const top = '<span class="kk-tg">' + kkFlags(e.tracks, cup ? 2 : 1) + (cup ? '<em class="kk-nd">' + e.dirke.length + '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1h10v10H1z" fill="#fff"/><path d="M1 1h2.5v2.5H1zM6 1h2.5v2.5H6zM3.5 3.5H6V6H3.5zM8.5 3.5H11V6H8.5zM1 6h2.5v2.5H1zM6 6h2.5v2.5H6zM3.5 8.5H6V11H3.5zM8.5 8.5H11V11H8.5z" fill="#1b1b1b"/></svg></em>' : '') + '</span>';
    const name = cup ? I.bigcup + '<b>' + esc(kkNm(e)) + '</b>' : kkShape(d0.track) + '<b>' + esc(t.name) + (t.country ? ',' : '') + '</b><small>' + esc(t.country) + '</small>';
    const chips = kkVr(e) + '<em class="chip">' + (cup ? '~' + kkMin(e) + ' min' : kkKat === 'cesta' && d0.laps === 1 ? kkKm(d0.km) + ' km' : d0.laps + (d0.laps === 1 ? ' lap' : ' laps')) + '</em>';
    const why = lk && e.need ? 'Unlock: finish ' + e.need.map(id => { const x = K.dogodki.find(y => y.id === id) || {}; return (x.en && x.en.name) || x.name || id; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' (' + e.odklep.done + '/' + e.odklep.of + ')' : lk ? (e.gumb || {}).en || (e.gumb || {}).text || 'locked' : '';
    return '<div class="kk-card ' + e.stanje + (cup ? ' cup' : '') + '">' + (lk ? '<i class="kk-lkb" aria-label="locked">' + I.lock('currentColor') + '</i>' : '') + '<button class="kk-open" data-act="kkev:' + esc(e.id) + '">' +
      '<span class="kk-nm">' + name + top + '<em class="chip gold kk-prz">' + I.coin + num(e.nagrada) + '</em></span><span class="kk-ch">' + chips + '</span>' + kkStars(e.zvezdice, e.max) + (kkKat === 'cesta' ? kkAlt(e.dirke.map(d => d.track), 320, 30) : '') + '</button>' +
      (lk && !e.zs ? '<div class="kk-lk">' + esc(why) + '</div>' : '') + (e.zs ? '' : kkBtn(e)) + '</div>';
  }
  // an event's window (v19t): the championship (its field, points, prizes by place, the rules), the winner's prize, weather, distance; the cars
  const KK_TOC = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  function kkInfo(e) {
    const cup = e.kind === 'pokal', n = e.n + 1, N = e.dirke.length, g = e.gumb || {}, done = g.tip === 'nadaljuj' ? g.done || 0 : 0;
    let h = '<section class="kk-box kk-pv"><h4>' + (cup ? 'Championship' : 'Race') + ' · ' + n + ' drivers' + (cup ? '<small>race ' + Math.min(N, done + 1) + '/' + N + '</small>' : '') + '</h4>';
    if (cup) h += '<div class="kk-3"><span><b>' + (done && g.tocke || 0) + '</b> points total</span><span><b>' + (done && g.mesto || '—') + '</b> place / ' + n + '</span><span><b>' + done + '/' + N + '</b> races</span></div>';
    if (e.zv) { const z = e.zv, k = z.findIndex(x => !x), last = k < 0 ? z.length : k;
      h += '<p class="kk-l">' + (cup ? 'Prize for the overall standings:' : 'Stars by place:') + '</p><p class="kk-zv">' + z.slice(0, last).map((x, i) => '<span>' + (i + 1) + '. <b>' + x + '★</b></span>').join('') + (last < n ? '<span>' + (last + 1) + '.–' + n + '. <b>0★</b></span>' : '') + '</p>'; }
    if (cup) h += '<p class="kk-rl">The races run in order from the 1st, you do not pick the track. Points per race for places 1–10: ' + KK_TOC.join('-') + ', 11–' + n + ': 0. On equal points, wins decide, then second places.</p>';
    h += '</section><section class="kk-box kk-dl"><dl><dt>Winner’s prize</dt><dd class="gold">' + I.coin + num(e.nagrada) + '</dd><dt>Weather</dt><dd>' + kkVr(e) + '</dd><dt>Total</dt><dd>' + kkKm(e.km) + ' km · ~' + kkMin(e) + ' min</dd></dl></section>';
    if (kkKat === 'cesta') h += '<div class="kk-alts">' + e.tracks.map(id => kkAlt([id], 96, 26)).join('') + '</div>';
    return h + kkAvHtml();
  }
  /* the car picker (v19t; 17. 12.: every vehicle of all ten classes, any in every cup): the arrows, the car in 3D (the game's own model,
     Render.garageCar, drawn once to a picture), its name, seven colours; a car not bought: its price under a lock (the garage sells it) */
  let kkAv = -1;
  const KK_COL = [0, 1, 2, 3, 5, 6, 7], kkPic = {};
  const kkAvL = () => (G.karieraAvti && G.karieraAvti()) || [];
  function kkAvHtml() {
    const L = kkAvL(); if (!L.length) return '';
    if (!(kkAv >= 0 && kkAv < L.length)) kkAv = Math.max(0, L.findIndex(c => c.sel));
    const c = L[kkAv], P = (G.karieraBarve && G.karieraBarve()) || [], hex = (k) => '#' + ('00000' + (P[k] || 0).toString(16)).slice(-6);
    return '<section class="kk-box kk-avti"><h4>Cars: <em class="kk-rz">class: open</em><small>unlocked ' + L.filter(x => x.own).length + '/' + L.length + '</small></h4>' +
      '<div class="kk-av"><button class="kk-ar l" data-act="kkav:m" aria-label="Previous car">‹</button><span class="kk-avp"><img class="kk-avi" data-car="' + esc(c.id) + '" data-col="' + c.col + '" alt="' + esc(c.name) + '" src="' + (kkPic[c.id + ':' + c.col] || '') + '">' +
      (c.own ? '' : '<em class="kk-avc">' + I.lock('currentColor') + num(c.price) + '</em>') + '</span><button class="kk-ar r" data-act="kkav:p" aria-label="Next car">›</button></div>' +
      '<b class="kk-avn">' + esc(c.name.toUpperCase()) + '</b><small class="kk-avr">' + esc(c.cat) + ' · ' + (kkAv + 1) + '/' + L.length + '</small>' +
      '<div class="kk-cols" role="radiogroup" aria-label="Colour">' + KK_COL.map(k => '<button role="radio" aria-checked="' + (c.col === k) + '" style="background:' + hex(k) + '" data-act="kkcol:' + k + '" aria-label="colour ' + (k + 1) + '"></button>').join('') + '</div></section>';
  }
  let kkR = null;
  function kkAvPaint() {   // (the shown car's picture: drawn here once per car and colour, a small renderer of its own)
    const im = app && $('.kk-avi', app); if (!im || im.getAttribute('src')) return;
    const id = im.dataset.car, k = +im.dataset.col, key = id + ':' + k, T3 = window.THREE, M = typeof Core !== 'undefined' && Core.MODELS.find(m => m.id === id);
    if (!T3 || !M || typeof Render === 'undefined' || !Render.garageCar) return;
    try {
      if (!kkR) { kkR = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); kkR.setSize(520, 300, false); kkR.setClearColor(0, 0); }
      const P = (G.karieraBarve && G.karieraBarve()) || [], sc = new T3.Scene();
      sc.add(new T3.HemisphereLight(0xdfe9ff, 0x303848, 0.75)); const d1 = new T3.DirectionalLight(0xfff2dd, 0.9); d1.position.set(-6, 10, 7); sc.add(d1); const d2 = new T3.DirectionalLight(0x7fb8ff, 0.55); d2.position.set(6, 4, -8); sc.add(d2);
      const v = Render.garageCar(M, P[k] || 0xd81f2a, 0, false); v.grp.rotation.set(0, Math.PI + 0.75, 0); v.grp.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.transparent) o.visible = false; }); sc.add(v.grp); v.grp.updateMatrixWorld(true);
      const bb = new T3.Box3().setFromObject(v.grp), ce = bb.getCenter(new T3.Vector3()), sz = bb.getSize(new T3.Vector3()), cam = new T3.PerspectiveCamera(22, 520 / 300, 0.3, 400), dd = Math.max(sz.x, sz.z) * 2.3;
      cam.position.set(ce.x, ce.y + dd * 0.3, ce.z + dd); cam.lookAt(ce); kkR.render(sc, cam);
      kkPic[key] = kkR.domElement.toDataURL('image/png'); im.src = kkPic[key];
      if (Render.garageFree) Render.garageFree(v);
    } catch (_) { /* (no WebGL: the name alone) */ }
  }
  function kkAvSet(c, k) {   // (the picker drawn anew in place: the sheet's scroll and the rest stay)
    if (c && G.karieraAvto) G.karieraAvto(c.id, k);
    const s = app && $('.kk-avti', app); if (s) { s.outerHTML = kkAvHtml(); kkAvPaint(); }
  }
  function kkTracks(e) {
    const next = (e.gumb || {}).tip === 'nadaljuj' ? e.gumb.done : -1;   // (the race on turn)
    return '<ol class="kk-tr">' + e.dirke.map((d, i) => { const t = kkTr(d.track);
      return '<li class="' + (i === next ? 'next' : '') + '"><i>' + (i + 1) + '</i><img class="kk-cn" src="assets/maps/corner-' + esc(d.track) + '.webp" width="104" height="78" alt="" loading="lazy">' +
        '<span class="kk-tx">' + kkFlag(t.country) + '<b>' + esc(t.name) + (t.country ? ',' : '') + '<br>' + esc(t.country) + '</b><small>' + kkLen(d) + '</small>' + (kkKat === 'cesta' ? kkAlt([d.track], 120, 22) : '') +
        kkWx(d.vreme) + '</span>' + kkShape(d.track) + '</li>'; }).join('') + '</ol>';
  }
  /* lying (≤520 px high, 17. 12.; maketa makete-p858/vzor-lezeci): the events as the track step's carousel, the centre card big with its
     START, two each side smaller (a tap: that one to the middle), round arrows by the centre; behind them the place's diorama from the map
     (js/kariera-atlas-blizu.js: CIRCUIT the grandstands with the pits, OPEN ROADS the hut with its car park). Upright: the list as before */
  let kkIdx = 0;
  const kkLie = () => !!(window.matchMedia && matchMedia('(orientation: landscape) and (max-height: 520px)').matches);
  const KK_X = [0, 286, 462], KK_S = [1, .62, .5];
  function kkCarPos() {   // the cards to their places by kkIdx (no new render: the diorama stays)
    const c = app && $('.sheet.krog .kk-car', app); if (!c) return;
    const cs = [...c.querySelectorAll('.kk-cs')], n = cs.length; kkIdx = n ? ((kkIdx % n) + n) % n : 0;
    cs.forEach((el, i) => {
      let d = i - kkIdx; if (n > 2) { if (d > n / 2) d -= n; if (d <= -n / 2) d += n; }
      const a = Math.min(2, Math.abs(d)), far = Math.abs(d) > 2;
      el.dataset.p = far ? 'x' : String(d);
      el.style.transform = 'translate(calc(-50% + ' + (Math.sign(d) * (far ? 640 : KK_X[a])) + 'px), -50%) scale(' + (far ? .4 : KK_S[a]) + ')';
      el.setAttribute('aria-hidden', String(d !== 0)); el.inert = d !== 0;
    });
    const nm = $('.kk-car-n', c); if (nm) nm.textContent = n ? (kkIdx + 1) + ' / ' + n : '';
  }
  function kkCarHtml(k) {
    const L = k.dogodki; if (!L.length) return '';
    const i0 = L.findIndex(e => e.stanje !== 'zaklenjen' && (e.zvezdice | 0) < e.max);   // (the first open one not yet full: in the middle at the start)
    if (kkIdx >= L.length || kkIdx < 0) kkIdx = 0;
    if (!kkCarHtml.k || kkCarHtml.k !== kkKat) { kkCarHtml.k = kkKat; kkIdx = Math.max(0, i0); }
    return '<div class="kk-car" role="group" aria-label="Events">' + L.map((e, i) => '<div class="kk-cs">' + kkCard(e) + '<button class="kk-pick" data-act="kkcar:' + i + '" aria-label="' + esc(e.kind === 'pokal' ? e.en.name : kkTr(e.tracks[0]).name) + '"></button></div>').join('') +
      (L.length > 1 ? '<button class="kk-ar l" data-act="kkcar:m" aria-label="Previous">‹</button><button class="kk-ar r" data-act="kkcar:p" aria-label="Next">›</button>' : '') + '<span class="kk-car-n"></span></div>';
  }
  // the diorama behind it: its own renderer on one canvas kept across the renders (moved into each new sheet), gone with the sheet
  const KK3 = { cv: null, r: null, n: null, id: '', raf: 0, p: null };
  function kk3Off() {
    cancelAnimationFrame(KK3.raf); KK3.raf = 0;
    if (KK3.n) KK3.n.dispose();
    if (KK3.r) { KK3.r.dispose(); KK3.r.forceContextLoss(); }
    KK3.n = KK3.r = KK3.cv = null; KK3.id = '';
  }
  function kk3Load() {
    if (window.AtlasBlizu) return Promise.resolve();
    if (KK3.p) return KK3.p;
    const tag = document.querySelector('link[data-lazy="atlas-blizu"]');
    return (KK3.p = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = tag ? tag.getAttribute('href') : 'js/kariera-atlas-blizu.js'; sc.onload = ok; sc.onerror = () => { KK3.p = null; sc.remove(); no(new Error('atlas-blizu')); }; document.head.appendChild(sc); }));
  }
  function kk3Box(W, H) {   // (the free part over the cards)
    const c = $('.sheet.krog .kk-car', app), cv = KK3.cv; if (!c || !cv) return { x0: 0, y0: 0, x1: W, y1: H };
    const o = cv.getBoundingClientRect(), t = c.getBoundingClientRect().top - o.top + 110;   // (a little behind the cards' tops)
    return { x0: W * .2, y0: 40, x1: W * .8, y1: Math.max(140, Math.min(H, t)) };
  }
  function kk3Tick() {
    KK3.raf = 0; const r = KK3.r, cv = KK3.cv; if (!r || !KK3.n || !cv.isConnected) return;
    const W = Math.max(1, cv.clientWidth), H = Math.max(1, cv.clientHeight);
    if (cv.width !== Math.floor(W * r.getPixelRatio()) || cv.height !== Math.floor(H * r.getPixelRatio())) r.setSize(W, H, false);
    if (KK3.n.draw(r, W, H, kk3Box(W, H))) KK3.raf = requestAnimationFrame(kk3Tick);
  }
  function kk3On() {
    const ph = app && sheet === krogSheet && !kkSel && $('.sheet-bg .kk-3d', app), id = kkKat === 'cesta' ? 'openroads' : 'circuit', T3 = window.THREE;
    if (!ph || !kkLie() || !T3 || !window.AtlasElementi) { kk3Off(); return; }
    if (KK3.cv && KK3.id === id) { if (ph !== KK3.cv) ph.replaceWith(KK3.cv); if (!KK3.raf) KK3.raf = requestAnimationFrame(kk3Tick); return; }
    kk3Off();
    const cv = KK3.cv = document.createElement('canvas'); cv.className = 'kk-3d'; cv.setAttribute('aria-hidden', 'true'); KK3.id = id; ph.replaceWith(cv);
    kk3Load().then(() => {
      if (KK3.cv !== cv || !window.AtlasBlizu) return;
      const n = window.AtlasBlizu.build(T3, id, { hut: true }); if (!n) return;
      const fon = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches), r = new T3.WebGLRenderer({ canvas: cv, antialias: !fon, alpha: true });
      r.setPixelRatio(Math.min(2, (typeof Render !== 'undefined' && Render.pixelRatio) || window.devicePixelRatio || 1)); r.setClearColor(0x000000, 0);
      const pf = T3.ShaderChunk.tonemapping_pars_fragment || '';   // (the map's own tones once it has been opened, else ACES)
      r.toneMapping = pf.includes('vec3 CustomToneMapping( vec3 color ) { return color; }') ? T3.ACESFilmicToneMapping : T3.CustomToneMapping; r.toneMappingExposure = .95;
      r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFShadowMap;
      KK3.r = r; KK3.n = n; KK3.raf = requestAnimationFrame(kk3Tick);
    }).catch((err) => { if (window.console) console.warn('[krog] diorama', err); });
  }
  window.addEventListener('resize', () => { if (sheet === krogSheet) { kkCarPos(); kk3On(); } else if (KK3.cv) kk3Off(); });
  // CIRCUIT before SCHOOL's stage 1, OPEN ROADS before stages 1 and 2: the same sheet, every card locked, a banner with TO SCHOOL (v24, 17. 12.)
  const kkZap = () => { const S = (G.kariera() || {}).sola; return !!(S && !S[kkKat]); };
  const kkSt = () => kkKat === 'cesta' ? 'stages 1 and 2' : 'stage 1';
  const kkE = (e) => Object.assign({}, e, { stanje: 'zaklenjen', odklep: e.odklep || null, prag: e.prag || 0, need: null, zs: true, gumb: { tip: 'zaklenjen', en: 'LOCKED', text: 'LOCKED' } });   // (zs: no START, no line why, the lock only)
  const kkBan = () => '<div class="kk-ban" role="note"><span>' + I.lock('currentColor') + 'Opens after SCHOOL ' + kkSt() + '</span><button class="go gold" data-act="kksola">TO SCHOOL</button></div>';
  /* v25 (17. 12., the user: CIRCUIT as maketa P862 v19u, 08-circuit): upright, the 3D circuit on top, the bar (‹, Kariera · % · nadaljuj,
     coins), the gold flag with CIRCUIT and the plan's stars (a card 3, a cup 3, World 20: 98), tall cards with the track's picture and its car,
     blue races, turquoise time trials, gold cups, World last; locked: the lock and a grey button. Lying keeps v24.
     OPEN ROADS (17. 12., maketa »Kariera open roads«): the hut in 3D, the mountain road's icon, its six cups' pictures, World last */
  const KV_SLIKE = new Set('blisk cisterna ev formula gad goljat hrosc jastreb jezek kamen kaze kozorog lev lm medved miska muscle perun pescenjak pico predsednik rally skorpijon sokol strega superkombi titan truck vidra vortex vran zmaj zrcalni'.split(' '));   // (the cars with a picture in assets/menu/kariera/avti; the others in the picker: the name only, no 404)
  const KV = 'assets/menu/kariera/', KV_CUP = { 'k-asia': 'asia', 'k-america': 'america', 'k-europe': 'europe', 'k-world': 'world', 'k-electric': 'electric',
    'o-europe': 'o-europe', 'o-asia': 'o-asia', 'o-oceania': 'o-oceania', 'o-america': 'o-americas', 'o-africa': 'o-africa', 'o-world': 'o-world' };
  // the card's car (19. 12., the user: every card its own car): a class's event one of its class, the rest by the event's place in the list
  // over the menu's pictures (a class each in turn); two cards side by side never the same car, the same every time the sheet opens
  const kvAvti = (L) => { let p = ''; return L.map((e, i) => { const A = KCLS_AVTI[e.cat] || [], B = A.length ? A : KV_POOL;
    let c = B[i % B.length]; for (let j = 1; c === p; j++) { const D = A.length > j ? A : KV_POOL; c = D[(i + j) % D.length]; }
    return (p = c); }); }, KVA = new WeakMap();
  const kvMax = (e) => e.kind === 'pokal' ? (e.id === 'k-world' || e.id === 'o-world' ? 20 : 10) : 3;   // (19. 12., the user: a cup's 10 ★ to win, World 20, as KROG_ZV)
  const kvZv = (e) => Math.min(kvMax(e), Math.round((e.zvezdice || 0) / (e.max || 1) * kvMax(e)));
  const KVG = '<defs><linearGradient id="kvg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0a400"/></linearGradient></defs>';
  const KVI = {
    cup: '<svg viewBox="0 0 64 64" aria-hidden="true">' + KVG + '<g fill="none" stroke="url(#kvg)" stroke-width="5"><path d="M18 12H8c0 12 6 18 13 18M46 12h10c0 12-6 18-13 18"/></g><path d="M17 6h30v16c0 10-7 17-15 17S17 32 17 22z" fill="url(#kvg)"/><rect x="29" y="38" width="6" height="10" fill="url(#kvg)"/><rect x="20" y="48" width="24" height="8" rx="2" fill="url(#kvg)"/></svg>',
    flag: '<svg viewBox="0 0 64 64" aria-hidden="true">' + KVG + '<rect x="10" y="6" width="5" height="54" rx="2" fill="url(#kvg)"/><path d="M15 8h40v28H15z" fill="#fff"/><path d="M15 8h10v7H15zM35 8h10v7H35zM25 15h10v7H25zM45 15h10v7H45zM15 22h10v7H15zM35 22h10v7H35zM25 29h10v7H25zM45 29h10v7H45z" fill="url(#kvg)"/></svg>',
    stop: '<svg viewBox="0 0 64 64" aria-hidden="true">' + KVG + '<rect x="26" y="3" width="12" height="7" rx="2" fill="url(#kvg)"/><rect x="30" y="9" width="4" height="6" fill="url(#kvg)"/><path d="M48 14l5 5" stroke="url(#kvg)" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="37" r="22" fill="none" stroke="url(#kvg)" stroke-width="6"/><path d="M32 37V24" stroke="url(#kvg)" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="37" r="4" fill="url(#kvg)"/></svg>',
    lock: '<svg viewBox="0 0 16 18" aria-hidden="true"><rect x="1.5" y="7.5" width="13" height="9.5" rx="2.5" fill="#7f92ad"/><path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="#7f92ad" stroke-width="2.2"/></svg>',
    go: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="currentColor"><path d="M5 5h22l-3 20H2z" opacity=".25"/><path d="M5 5h5.5l-.75 5H4.25zM16 5h5.5l-.75 5h-5.5zM9.75 10h5.5l-.75 5H9zM20.75 10h5.5l-.75 5H20zM4.25 15h5.5L9 20H3.5zM15.25 15h5.5l-.75 5h-5.5zM9 20h5.5l-.75 5h-5.5zM20 20h5.5l-.75 5H19.25z"/></g></svg>',
    races: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M3.8 2h10v7.5h-10z" fill="#fff"/><path d="M6.3 2h2.5v2.5H6.3zM11.3 2h2.5v2.5h-2.5zM3.8 4.5h2.5V7H3.8zM8.8 4.5h2.5V7H8.8zM6.3 7h2.5v2.5H6.3zM11.3 7h2.5v2.5h-2.5z" fill="#0b1830"/></svg>',
    lap: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8.5a5 5 0 1 1-1.6-3.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12.6 1.6v3.4H9.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="#ffc928" stroke-width="3"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eo: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 27 11 9l5 8 4-5 10 15z" fill="#1a1300" opacity=".35"/><path d="M13 29c0-5 9-6 9-11s-6-5-6-9" fill="none" stroke="#1a1300" stroke-width="3.4" stroke-linecap="round"/><path d="M13 29c0-5 9-6 9-11s-6-5-6-9" fill="none" stroke="#ffe066" stroke-width="1" stroke-dasharray="2 2.4" stroke-linecap="round"/></svg>',
    ei: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#1a1300"><path d="M6 4h3v25H6z"/><path d="M9 5h18l-3 6 3 6H9z" opacity=".35"/><path d="M9 5h4.5v4H9zM18 5h4.5v4H18zM13.5 9H18v4h-4.5zM22.5 9H26l-1 4h-2.5zM9 13h4.5v4H9zM18 13h4.5v4H18z"/></g></svg>',
  };
  const KV_AVTI = ['muscle', 'kaze', 'pico', 'rally', 'sokol', 'vortex', 'jastreb', 'lev', 'ev', 'miska', 'blisk', 'zmaj'];
  const KV_POOL = [0, 1, 2, 3].flatMap(j => ['sportni', 'dirkalni', 'super', 'reli', 'klasika', 'mali', 'elektricni', 'teren', 'posebni', 'tovornjaki']
    .map(k => KCLS_AVTI[k][j]).filter(Boolean));   // (all 33 pictures, the classes interleaved, the racing ones first: 19. 12., the user)
  // (v25's words: Slovenian as the mock-up, in the English game by js/lang.js' dictionary)
  const tr = (t, ...a) => Lang.tr(t, ...a), kvKm = (x) => Lang.dec((Math.round(x * 100) / 100).toFixed(2).replace(/\.?0+$/, ''));
  function kvVr(e) {
    const v = [...new Set(e.dirke.map(d => d.vreme).filter(Boolean))];
    if (v.length === 1) return '<span class="kv-wx">' + wxIcon(v[0] === 'dez' ? 'rain' : 'dry') + tr(v[0] === 'dez' ? 'Dež' : 'Suho') + '</span>';
    return '<span class="kv-wx">' + ['dry', 'change', 'rain'].map(wxIcon).join('') + tr('mešano vreme') + '</span>';
  }
  // (19. 12., the user: a cup's stars are drawn too, won gold, the rest grey; World's 20 in two rows of 10)
  const kvSt = (z, m) => '<span class="kv-st' + (m > 3 ? ' m' + (m > 10 ? ' m2' : '') : '') + '">' + Array.from({ length: m }, (_, i) => '<i' + (i < z ? ' class="on"' : '') + '>★</i>').join('') + '</span>';
  function kvCard(e, i, L) {
    const cup = e.kind === 'pokal', tt = e.vrsta === 'tt', d0 = e.dirke[0], lk = e.stanje === 'zaklenjen', t = kkTr(d0.track), g = e.gumb || {};
    const C = [...new Set(e.tracks.map(id => kkTr(id).country).filter(Boolean))];
    const fl = C.slice(0, 5).map(c => { const u = flagUrl(c); return u ? '<i class="kv-fl"><img src="' + u + '" alt=""></i>' : ''; }).join('') + (C.length > 5 ? '<i class="kv-more">+' + (C.length - 5) + '</i>' : '');
    const art = KV + (cup ? 'pokali/' + (KV_CUP[e.id] || 'world') : 'proge/' + d0.track) + '.webp';
    // (19. 12., the user: option 1 for every card, maketa c1/r1: dark left with flags and a car, the corner fading in on the right, cars per event in a pill)
    const ct = e.tracks.map(trackById).find(hasCorner), bg = ct ? 'assets/maps/corner-' + ct.id + '.webp' : art;
    const car = L ? (KVA.get(L) || KVA.set(L, kvAvti(L)).get(L))[i] : '', cimg = car ? '<span class="kv-cars"><span class="kcar kv-own"><img src="' + KV + 'avti/' + car + '.webp" alt="" loading="lazy"></span></span>' : '';   // (19. 12.: every card its own car, kvAvti)
    const nav = cup ? 4 : tt ? 1 : 2, avt = '<span class="kv-avt">' + tr(nav === 1 ? '1 avto' : nav === 2 ? 'izberi 2 avta' : 'izberi 4 avte') + '</span>';
    const nm = cup ? esc(kkNm(e)) : esc(t.name) + (t.country ? ', ' + esc(t.country) : '');
    const lap = cup ? e.dirke.length + KVI.races : (tt ? 1 : d0.laps) + KVI.lap;
    const lab = g.tip === 'nadaljuj' ? tr('NADALJUJ') : g.tip === 'znova' ? tr('ZNOVA') : 'START';
    const btn = lk ? '<i class="kv-bigl">' + KVI.lock + '</i><div class="kv-go need" aria-disabled="true">' + KVI.lock + (e.odklep ? tr('{0}/{1} pokalov', e.odklep.done, e.odklep.of) : cup ? tr(kkKat === 'cesta' ? 'po ŠOLI · 1. in 2. stopnja' : 'po ŠOLI · 1. stopnja') : e.zs || e.prag ? tr('še {0} ★', ((m) => e.zs ? m : Math.max(1, m))(Math.max(0, (e.prag | 0) - (((kkV() || {}).zvezdice || {}).done | 0)))) : tr('ZAKLENJENO')) + '</div>'
      : '<button class="kv-go" data-act="kkgo:' + esc(e.id) + '">' + (cup ? KVI.cup : tt ? KVI.stop : KVI.go) + lab + ' <span class="dt">·</span> <span class="km">' + kvKm(e.km) + ' km</span></button>';
    return '<div class="kv-card n1 ' + (cup ? 'cup' : tt ? 'tt' : 'tr') + (lk ? ' lkd' : '') + (e.id === 'k-world' || e.id === 'o-world' ? ' world' : '') + (/^o-(oceania|africa)$/.test(e.id) ? ' hi' : '') + (cup || kkKat !== 'cesta' ? ' rw' : '') + '" data-id="' + esc(e.id) + '">' +
      '<i class="kv-art" style="background-image:url(' + bg + ')"></i><i class="kv-fade"></i>' + cimg +
      '<button class="kv-hit" data-act="kkev:' + esc(e.id) + '" aria-label="' + nm + '"></button>' +
      '<span class="kv-top">' + fl + '</span><span class="kv-tro">' + (cup ? KVI.cup : tt ? KVI.stop : KVI.flag) + '</span>' +
      avt + '<span class="kv-inf"><span class="kv-lap">' + lap + '</span><span class="kv-prz">' + KVI.coin + num(e.nagrada) + '</span><span class="kv-min">~' + kkMin(e) + ' min</span></span>' +   // (19. 12., the user: laps, coins and minutes under the badge, in one shared box)
      '<span class="kv-btm"><i class="ln"></i><span>' + (cup ? '' : '<small class="kv-vrs' + (tt ? ' tt' : '') + '">' + (tt ? 'TIME TRIAL' : 'SINGLE RACE') + '</small>') + '<b class="kv-nm' + (cup && kkNm(e).length > 9 ? ' dolg' : '') + '">' + nm + '</b><span class="kv-sb">' + kvVr(e) + kvSt(kvZv(e), kvMax(e)) + '</span></span></span>' + btn + '</div>';
  }
  function kvHead(k, zap) {
    const done = k.dogodki.reduce((a, e) => a + kvZv(e), 0), max = k.dogodki.reduce((a, e) => a + kvMax(e), 0), pc = max ? Math.round(done / max * 100) : 0;
    const nx = k.dogodki.find(e => e.stanje !== 'zaklenjen' && (e.zvezdice | 0) < e.max);
    const act = !pc ? 'kktest' : zap ? 'kksola' : nx ? 'kkgo:' + esc(nx.id) : 'kkatlas';   // (18. 12., the user: at 0 % the TEST career ~30 %, above it the next event)
    const o = kkKat === 'cesta';
    return '<div class="kv-hero"><img class="kv-3d" src="' + KV + (o ? 'openroads' : 'circuit') + '-3d.webp" alt=""><div class="kv-bar"><button class="kv-back" data-act="kkatlas" aria-label="' + tr('Nazaj na zemljevid kariere') + '">' + KVI.back + '</button>' +
      '<button class="kv-kar" data-act="' + act + '">' + tr('Kariera · {0} % · nadaljuj', pc) + '</button>' + moneyPill() + '</div></div>' +
      '<div class="kv-eh"><i class="kv-ei">' + (o ? KVI.eo : KVI.ei) + '</i><span class="kv-et"><b class="kv-en">' + (o ? 'OPEN ROADS' : 'CIRCUIT') + '</b><small class="kv-es">' + tr('{0} pokalov · {1} prog', k.pokali, k.proge) + '</small></span>' +
      '<span class="kv-est">★ <b>' + done + '/' + max + '</b></span><button class="kv-x" data-act="close-sheet" aria-label="' + tr('Zapri') + '">×</button></div>';
  }
  function krogSheet() {
    const k0 = kkV(); if (!k0) return '';
    const zap = kkZap(), k = zap ? Object.assign({}, k0, { dogodki: k0.dogodki.map(kkE) }) : k0;
    const e = kkSel && k.dogodki.find(x => x.id === kkSel), ttl = kkKat === 'cesta' ? 'OPEN ROADS' : 'CIRCUIT';
    const v25 = !e && (kkKat === 'krog' || kkKat === 'cesta');
    let h = '<div class="sheet-bg kk-bg' + (e ? '' : ' lie') + '" data-act="close-sheet">' + (e ? '' : '<i class="kk-3d" aria-hidden="true"></i>') + '<div class="sheet kpot krog' + (kkKat === 'cesta' ? ' cesta' : '') + (e ? '' : ' car') + (v25 ? ' v25' : '') + '" role="dialog" aria-label="' + ttl + '">';
    if (v25) h += '<div class="kv">' + kvHead(k, zap) + (zap ? kkBan() : '') + '<div class="kv-list">' + k.dogodki.map(kvCard).join('') + '</div></div>';
    if (!e) {   // (its ‹: back to the career's map, 17. 12.)
      h += '<h2><button class="kk-back" data-act="kkatlas" aria-label="Back to the map">‹</button>' + ttl + moneyPill() + '</h2><div class="kp-prog"><b>' + k.pokali + ' cups · ' + k.proge + ' tracks · ' + (kkKat === 'cesta' ? k.dirk + ' races' : 'progress ' + k.zvezdice.procent + ' %') + '</b><span class="bar"><b style="width:' + k.zvezdice.procent + '%"></b></span><small>★ ' + num(k.zvezdice.done) + ' / ' + num(k.zvezdice.max) + '</small></div>';
      if (zap) h += kkBan();   // (v25: shown lying only; upright its own in .kv)
      h += '<div class="kk-list">' + k.dogodki.map(kkCard).join('') + '</div>' + kkCarHtml(k) + '<div class="row"><button class="go" data-act="close-sheet">Done</button></div>';
    } else {
      const cup = e.kind === 'pokal', d0 = e.dirke[0];
      h += '<header class="kk-hd" style="background-image:url(assets/maps/corner-' + esc(d0.track) + '.webp)"><span class="kk-hb"><button class="kk-back" data-act="kkev:" aria-label="Back">‹</button>' + kkFlags(e.tracks, 6) + '<button class="kk-x" data-act="close-sheet" aria-label="Close">✕</button></span>' +
        '<h2>' + (cup ? I.bigcup : '') + esc(kkNm(e)) + '</h2><p class="kk-hm"><em>⛰ ' + kkKm(e.km) + ' km · 🏁 ' + e.dirke.length + (e.dirke.length === 1 ? ' race' : ' races') + '</em>' + (cup ? '<span>Cup</span>' : '') + kkStars(e.zvezdice, e.max) + '</p><p class="kk-hm"><em>~' + kkMin(e) + ' min total</em></p></header>';
      h += '<div class="kp-tabs kk-tabs" role="tablist">' + [['info', (cup ? I.bigcup : '') + esc(cup ? kkNm(e) : 'Race')], ['proge', '🏁 Tracks <small>' + e.dirke.length + '</small>']].map(t => '<button role="tab" aria-selected="' + (kkTab === t[0]) + '" data-act="kktab:' + t[0] + '"><span>' + t[1] + '</span></button>').join('') + '</div>';
      h += kkTab === 'proge' ? kkTracks(e) : kkInfo(e, k);
      h += zap ? kkBan() : '<div class="row">' + kkBtn(e) + '</div>';
    }
    return h + '</div></div>';
  }
  /* the player's cars for an event (19. 12., the user): time trial 1, single race 2, cup 4 different own cars; the races go by turns
     (1st race the 1st car, ...; a single race the 2nd car at a repeat); opponents stay as they are. A cup going on: no picker. */
  let kAv = null;
  const kAvL = (cat) => kkAvL().filter(c => c.own && (!cat || c.c === cat));
  function kAvOdpri(id, n, cat) {
    if (G.karieraTece && G.karieraTece(id)) return false;
    const L = kAvL(cat); if (!L.length) return false;
    const cur = L.find(c => c.sel); kAv = { id, n, cat, ret: sheet, sel: cur ? [cur.id] : [L[0].id] }; sheet = kAvSheet; render(true); return true;
  }
  function kAvSheet() {
    if (!kAv) return '';
    const n = kAv.n, S0 = kAv.sel, w = tr(n === 1 ? 'Izberi 1 avto' : n === 2 ? 'Izberi 2 avta' : 'Izberi 4 avte');
    return '<div class="sheet-bg" data-act="kav-x"><div class="sheet kav" role="dialog" aria-label="' + tr('Izberi avte') + '"><h2>' + w + '</h2>' +
      '<p class="kav-n">' + tr(n === 1 ? 'Vozil boš en avto.' : 'Dirke voziš po vrsti z izbranimi avti.') + ' <b>' + S0.length + ' / ' + n + '</b></p><div class="kav-list">' +
      kAvL(kAv.cat).map(c => { const i = S0.indexOf(c.id); return '<button class="kav-c' + (i >= 0 ? ' on' : '') + '" data-act="kav-t:' + esc(c.id) + '">' + (KV_SLIKE.has(c.id) ? '<img src="assets/menu/kariera/avti/' + esc(c.id) + '.webp" alt="" loading="lazy">' : '') + '<span>' + esc(c.name) + '</span>' + (i >= 0 ? '<b>' + (i + 1) + '</b>' : '') + '</button>'; }).join('') +
      '</div><div class="row"><button data-act="kav-x">' + tr('Nazaj') + '</button><button class="go" data-act="kav-go"' + (S0.length ? '' : ' disabled') + '>START</button></div></div></div>';
  }
  function creditsSheet() {   // where the menu's pictures of the Earth and its land come from, as their licences ask
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet credits" role="dialog" aria-label="Credits"><h2>Credits</h2><dl>' +
      D.credits.map(c => '<dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd>').join('') + '</dl><div class="row"><button class="go" data-act="close-sheet">Done</button></div></div></div>';
  }
  function darkSheet() {   // the browser darkens the page by force (forcedDark): where to switch that off (dark itself, so it reads right darkened too)
    const steps = isSamsung()
      ? '<ol><li>Samsung Internet: <b>Menu ≡ → Settings → Webpage view and scrolling → Dark mode</b>, turn off <b>Force Dark mode for web content</b>.</li><li>Older versions: <b>Settings → Labs</b>, turn on <b>Use website dark theme</b>.</li></ol>'
      : '<ol><li>In the browser\'s settings, turn off its dark mode for websites.</li></ol>';
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet dtip" role="dialog" aria-label="Colours too dark?"><h2>Colours too dark?</h2>' +
      '<p>Your browser\'s dark mode repaints the game: white turns black, gold turns brown. The game is dark already, so switch it off for websites:</p>' + steps +
      '<p class="fine">Or play in Chrome. Each browser keeps its own progress.</p><div class="row">' +
      (/Android/i.test(navigator.userAgent) ? '<button class="back wide" data-act="chrome">Open in Chrome</button>' : '') + '<button class="go" data-act="close-sheet">OK</button></div>' +
      '<button class="tlink" data-act="dark-never">Don\'t show this again</button></div></div>';
  }
  // the race's other choices (the weather column's ··· button), in a sheet of their own
  function optionsRows() {
    const t = curTrack() || TR[0], d = G.shown(t.def), S = G.S, su = G.setup(d.id), mode = way(t), circuit = !d.open && mode === 'race', pk = d.theme === 'pikes';
    const R = [
      ['weather', 'Weather', [['dry', 'Dry'], ['rain', 'Rain'], ['random', 'Random'], ['change', 'Changing'], ['storm', 'Storm']], S.weather, true],
      ['season', 'Season', [['summer', 'Summer'], ['autumn', 'Autumn'], ['winter', 'Winter']].filter(o => o[0] !== 'winter' || !nwT(t)), S.season === 'winter' && nwT(t) ? 'summer' : S.season, true],
      ['tod', 'Time of day', [['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Dusk'], ['night', 'Night']], S.tod, true],
      ['length', 'Race length', [['short', 'Short'], ['normal', 'Normal'], ['long', 'Long'], ['endurance', 'Endurance']], S.length, circuit],
      ['quali', 'Qualifying', [['1', 'On'], ['0', 'Off']], String(S.quali ? 1 : 0), circuit],
      ['fuel', 'Fuel', [['0', 'Off'], ['1', 'On']], String(S.fuel ? 1 : 0), circuit],
      ['cmp', 'Tyres', [['auto', 'Auto'], ['S', 'Soft'], ['M', 'Medium'], ['H', 'Hard']], S.cmp, circuit && !!d.pit],
      ['pkRoad', 'Road', [['pikes', 'Asphalt'], ['pikesg', 'Gravel']], S.pkRoad, pk],
      ['pkGhost', 'Ghost', [['best', 'My best'], ['legend', 'Legend'], ['off', 'None']], S.pkGhost, pk && mode === 'trial'],
      ['zbGold', 'Gold ghost', [['0', 'Off'], ['1', 'On']], String(S.zbGold ? 1 : 0), !pk && mode === 'trial' && !!(G.medals && G.medals(d))],   // (Zabava: the gold ghost, js/zabava/trener.js)
      ['zbDrag', 'Rival', [['0', 'Same car'], ['1', 'Truck']], String(+S.zbDrag === 1 ? 1 : 0), mode === 'drag'],   // (the drag race's rival, js/zabava/drag.js)
      ['wing', 'Wing', [['0', 'Small'], ['1', 'Medium'], ['2', 'Large']], String(su.wing), true],
      ['gear', 'Gears', [['0', 'Short'], ['1', 'Medium'], ['2', 'Long']], String(su.gear), true],
    ];
    return R.filter(r => r[4]);
  }
  function optionsSheet() {
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet opts" role="dialog" aria-label="Race options"><h2>Race options</h2><div class="orows">' +
      optionsRows().map(r => '<div class="orow"><span>' + r[1] + '</span><div class="oseg">' + r[2].map(o => '<button aria-pressed="' + (String(r[3]) === o[0]) + '" data-act="opt:' + r[0] + ':' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>').join('') +
      '</div><div class="row"><button class="go" data-act="close-sheet">Done</button></div></div></div>';
  }

  /* ---------------- the row's windows (docs/meni-izbira-proge.md, the user's decisions of 12. 11. 2026) ----------------
     A tap on a cell of the row: its window from the foot of the screen up to the row (on its side: from the head down to the row, as wide
     as it), all of them as big, Close in the middle at their foot; the row stays bright over the dim, its cell framed gold, and a tap on
     another of its cells is that one's window (twPlace: the dim with a hole where the row is). The best (the track's best times), the
     rating and the opponents */
  let tw = null, btab = 'friends';
  const TW = { best: bestSheet, rate: rateSheet, riv: rivSheet };
  const twSheet = () => tw && TW[tw] ? TW[tw]() : '';
  const twFrame = (cls, title, body) => '<div class="sheet-bg tw" data-act="close-sheet"><div class="sheet twin ' + cls + '" role="dialog" aria-label="' + esc(title) + '"><h2>' + title + '</h2><div class="twb">' + body + '</div>' +
    '<div class="row"><button class="go" data-act="close-sheet">Close</button></div></div></div>';
  // the window placed: under the row (upright), or over it (on its side, where the row is at the foot), the dim round the row
  function twPlace() {
    const bg = $('.sheet-bg.tw', app), r = $('#s-track .trow', app), sh = bg && $('.sheet', bg); if (!sh || !r) return;
    const A = app.getBoundingClientRect(), R = r.getBoundingClientRect(), px = (v) => Math.round(v) + 'px';
    const x1 = R.left - A.left - 3, y1 = R.top - A.top - 3, x2 = R.right - A.left + 3, y2 = R.bottom - A.top + 3;
    bg.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]].map(p => px(p[0]) + ' ' + px(p[1])).join(', ') + ')';
    const below = A.height - y2 >= 200, hd = $('#s-track .thead', app), hb = hd ? hd.getBoundingClientRect().bottom - A.top : 8;
    if (below) Object.assign(sh.style, { top: px(y2 + 3), bottom: '0px', left: '0px', right: '0px', width: 'auto' });
    else Object.assign(sh.style, { top: px(Math.max(8, Math.min(hb + 4, y1 - 260))), bottom: px(A.height - y1 + 3), left: px(x1 + 3), width: px(x2 - x1 - 6), right: 'auto' });
    bg.classList.toggle('up', !below);
    sh.classList.toggle('low', sh.getBoundingClientRect().height < 340);
  }
  window.addEventListener('resize', () => { if (sheet === twSheet) twPlace(); });
  // the dashes under a cell's name: 4, the first n lit (the difficulty, in its colour), or the one at n (the mode, green)
  const dashes = (n, cls, one) => '<span class="dsh ' + cls + '" aria-hidden="true">' + [0, 1, 2, 3].map(i => '<i' + ((one ? i === n : i < n) ? ' class="on"' : '') + '></i>').join('') + '</span>';
  // (in a span: the name's box two lines high whatever its words, so the dashes under Classic race and under Medium are as high: the user, 13. 11. 2026)
  const two = (s) => { const i = s.indexOf(' '); return '<span>' + (i < 0 ? esc(s) : esc(s.slice(0, i)) + '<br>' + esc(s.slice(i + 1))) + '</span>'; };

  // the difficulty: the game's own (Settings' Difficulty, S.difficulty 0..3); Super hard is the police's, a race takes it as Hard (game.js raceDiff)
  const DIFFS = ['Easy', 'Medium', 'Hard', 'Super hard'];
  // the mode: the four of the row (the game's race, traffic, police, endless), in the order its dashes show
  const ROW_MODES = [['race', 'Classic race'], ['duel', 'Street race'], ['chase', 'Police chase'], ['endless', 'Endless traffic']];
  // a tap on the row's mode: the next of the four the track has (after Endless traffic the first again; a time trial track's own way
  // before them: Pikes Peak goes between Time trial and Classic race); none other: as it was
  function rowNext() {
    const t = curTrack(); if (!t) return;
    const L = (t.trial && !nuOn ? ['trial'] : []).concat(ROW_MODES.map(m => m[0]).filter(m => t.modes.includes(GAME_MODE[m]))), m = L[(L.indexOf(way(t)) + 1) % L.length];
    if (m) rowMode(m);
  }
  // a mode of the row: the same track in it (its place in the new list), the game's mode with it
  function rowMode(m) {
    const t = curTrack(); if (!t || m === way(t) || !t.modes.includes(GAME_MODE[m])) return;
    if (t.trial && !nuOn) { hillRace = m === 'race'; if (m === 'trial') m = 'race'; }   // (its time trial is in the ordinary list)
    mode = m; const L = TRACKS(), i = L.indexOf(t); trackIdx = i >= 0 ? i : 0; select(); render(true);
  }

  // the rating: the player's own until the world's server (docs/svetovna-lestvica.md): stars once the track has been driven to its
  // finish, the average (the player's vote) and the weeks' averages, 8 of them (a week without a vote: the one before it)
  const RATE_KEY = 'tdgp-ocene';
  const rates = () => { try { return JSON.parse(localStorage.getItem(RATE_KEY)) || {}; } catch (_) { return {}; } };
  const rateOf = (id) => { const r = rates()[id]; return r && r.v ? r : null; };
  const weekNo = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  function rateSet(id, v) {
    const R = rates(), r = R[id] || { v: 0, w: {} }; r.v = v; r.w = r.w || {}; r.w[weekNo()] = v; R[id] = r;
    try { localStorage.setItem(RATE_KEY, JSON.stringify(R)); } catch (_) { /* private mode: the vote for this visit only */ }
  }
  function rateSheet() {
    const t = curTrack(); if (!t) return '';
    const r = rateOf(t.id), can = t.rec[1] !== '—', wk = weekNo(), W = [];
    let carry = null; if (r) { const ks = Object.keys(r.w).map(Number).filter(k => k < wk - 7); if (ks.length) carry = r.w[Math.max(...ks)]; }
    for (let k = wk - 7; k <= wk; k++) { if (r && r.w[k] != null) carry = r.w[k]; W.push(carry); }
    const bw = 100 / 8, bars = W.map((v, i) => v == null ? '' : '<rect x="' + (i * bw + 2).toFixed(1) + '" y="' + (30 - v * 5.6).toFixed(1) + '" width="' + (bw - 4).toFixed(1) + '" height="' + (v * 5.6).toFixed(1) + '" rx="1.4"' + (i === 7 ? ' class="now"' : '') + '/>').join('');
    const stars = [1, 2, 3, 4, 5].map(k => '<button data-act="rate:' + k + '" aria-label="' + k + (k === 1 ? ' star' : ' stars') + '" aria-pressed="' + (!!r && r.v === k) + '"' + (can ? '' : ' disabled') + '>' + STAR(!!r && k <= r.v) + '</button>').join('');
    return twFrame('rat', 'Rating · ' + esc(t.name.split(',')[0]),
      '<div class="ravg"><b>' + (r ? r.v.toFixed(1) : '—') + '</b><span>' + (r ? '1 vote · yours' : 'No votes yet') + '</span></div>' +
      '<div class="stars" role="group" aria-label="Your rating">' + stars + '</div>' +
      (can ? '' : '<p class="twnote">Finish this track once to rate it.</p>') +
      '<svg class="rgraph" viewBox="0 0 100 31" preserveAspectRatio="none" aria-label="Average rating over the last 8 weeks"><path d="M0 30.5h100" stroke="rgba(255,255,255,.18)" stroke-width=".6"/>' + bars + '</svg>' +
      '<div class="rends"><span>8 weeks ago</span><span>This week</span></div>' +
      '<p class="twnote">The world\'s votes come with the game\'s server.</p>');
  }
  const STAR = (on) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z" fill="' + (on ? '#ffc629' : 'none') + '" stroke="' + (on ? '#ffc629' : '#8a97ab') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  // the best times of the track (the way it is driven now): World, Friends, This week; the world's and the week's with the server (Soon).
  // Friends: the game's Lestvica prijateljev (G.friends): the first 4 (1 to 3 gold), · · · where the player is further down, the player's row
  // (framed) and the one after it; nicknames only
  function bestSheet() {
    const t = curTrack(); if (!t) return '';
    const tabs = '<div class="btabs" role="tablist">' + [['world', 'World'], ['friends', 'Friends'], ['week', 'This week']].map(([k, l]) =>
      '<button role="tab" data-act="btab:' + k + '" aria-selected="' + (btab === k) + '">' + l + (k === 'friends' ? '' : '<small>Soon</small>') + '</button>').join('') + '</div>';
    let body;
    if (btab !== 'friends') body = '<p class="twsoon">Soon</p><p class="twnote">' + (btab === 'world' ? 'The best times of the whole world' : 'This week\'s best times') + ' come with the game\'s server.</p>';
    else {
      const F = G.friends ? G.friends(t.def, true) : null, my = t.rec[1] !== '—' ? t.rec[1] : '';
      let rows = F && F.rows.length ? F.rows : my ? [{ at: 1, name: G.S.name || 'You', time: my, me: true }] : [];
      const me = rows.findIndex(r => r.me), row = (r) => '<li class="' + (r.me ? 'me' : '') + (r.at <= 3 ? ' podi' : '') + '"><b>' + r.at + '</b><span>' + esc(r.me ? (r.name || 'You') : r.name) + '</span><i>' + esc(r.time) + '</i></li>';
      let L;
      if (me < 0 || me <= 4) L = rows.slice(0, Math.max(4, me + 2)).map(row).join('');
      else L = rows.slice(0, 4).map(row).join('') + '<li class="dots" aria-hidden="true">· · ·</li>' + rows.slice(me, me + 2).map(row).join('');
      body = rows.length ? '<ol class="blist">' + L + '</ol>' + (F && !F.friends ? '<p class="twnote">Add friends to race their times.</p>' : '')
        : '<p class="twnote">No times yet. Drive the track to set the first.</p>';
    }
    return twFrame('bst', 'Best times · ' + esc(t.name.split(',')[0]), tabs + body);
  }

  // the race's opponents (the row's Opponents, a race of its own outside the career): the number big, the quick picks (0: Trial, alone
  // against the clock), a slider up to what the track takes (def.maxRivals: Pikes Peak's summit, the parking past the line of a few roads;
  // a big vehicle's field fewer) and Close. A pick is the game's setting at once (rivals: the next race; -1, the track's own field, until the
  // first pick); the slider moves the number as it goes and keeps it when let go, the screen behind it (the row) follows
  const RIV_QUICK = [[0, 'Trial'], [1], [5], [12], [21], [50], [100]];
  const rivOf = (d) => G.rivPick ? G.rivPick(d) : null;   // ({ max, car }: the most the track takes with this car, car: a big vehicle's field the limit; null: no choice here)
  const rivSub = (n) => n === 0 ? 'Trial · you alone against the clock' : n === 1 ? '1 rival · 2 cars' : n + ' rivals · ' + (n + 1) + ' cars';
  function rivSheet() {
    const t = curTrack(), p = t && rivOf(t.def); if (!p) return '';
    const n = G.rivals(t.def), max = p.max, road = !!t.def.open;
    return twFrame('riv', 'Opponents', '<div class="rnum" aria-live="polite"><b>' + n + '</b><span>' + rivSub(n) + '</span></div>' +
      '<div class="rquick">' + RIV_QUICK.map(([k, l]) => '<button data-act="riv-n:' + k + '" aria-pressed="' + (k === n) + '"' + (k > max ? ' disabled' : '') + '>' + k + (l ? '<small>' + l + '</small>' : '') + '</button>').join('') + '</div>' +
      '<input class="rslide" type="range" min="0" max="' + max + '" step="1" value="' + n + '" aria-label="Opponents, 0 to ' + max + '" style="--p:' + (n / Math.max(1, max) * 100).toFixed(2) + '%">' +
      '<div class="rends"><span>0</span><span>' + (max < 100 ? max + ' at most ' + (p.car ? 'with this car' : 'on this ' + (road ? 'road' : 'track')) : '100') + '</span></div>');
  }
  // the sheet's number, its picks and the slider at n, and the row behind it (no new drawing: the slider keeps its drag)
  function rivPaint(n) {
    const sh = $('.sheet.riv', app); if (!sh) return;
    $('.rnum b', sh).textContent = n; $('.rnum span', sh).textContent = rivSub(n);
    for (const b of sh.querySelectorAll('.rquick button')) b.setAttribute('aria-pressed', String(+b.dataset.act.slice(6) === n));
    const r = $('.rslide', sh); if (+r.value !== n) r.value = n; r.style.setProperty('--p', (n / Math.max(1, +r.max) * 100).toFixed(2) + '%');
    const o = $('#s-track .trow .opp button', app); if (o) { $('b', o).textContent = n; o.setAttribute('aria-label', 'Opponents: ' + n + '. Choose how many'); }
  }
  const rivSet = (n) => { if (n !== G.S.rivals) G.setOption('rivals', n); rivPaint(n); };

  /* ---------------- rendering ---------------- */
  const VIEWS = { title: vTitle, track: vTrack };
  let preT = 0;   // (the track shown: its land on the globe loaded after a moment)
  function render(keepScroll) {
    if (!app) return;
    const sc = $('.scroll', app), top = keepScroll && sc ? sc.scrollTop : 0, prev = [...app.querySelectorAll('#track-stage .dio')];   // (the stage's views: kept or faded over, stageViews)
    for (const n of [...app.children]) if (!n.classList.contains('toast') && !n.classList.contains('intro') && !n.classList.contains('izb') && !n.classList.contains('zem') && !n.classList.contains('wxl')) n.remove();   // (the intro, if there is one, stays over everything; the quick list and the Earth over the screen; the weather's canvases: js/menu-vreme.js)
    rested = null;
    app.classList.toggle('on-title', screen === 'title');
    app.insertAdjacentHTML('afterbegin', VIEWS[screen]());
    if (screen === 'track') stageViews(prev, shown !== 'track');
    if (keepScroll && shown === screen) $('.scr', app).classList.add('still');   // an update in place (a choice, a sheet): no slide-in again
    if (keepScroll) { const n = $('.scroll', app); if (n) n.scrollTop = top; }
    if (screen === 'title') { const pn = $('.title-panel', app); if (!titleSub) panelH = pn.offsetHeight; else if (panelH) pn.style.minHeight = panelH + 'px'; }   // (Single race and Career open in the same frame, as tall)
    if (!$('.intro', app)) wx.detach();   // (the old rain: the intro's only)
    if (screen === 'track' && shown !== 'track' && window.Journey) Journey.preload(G.S.lastTrack ? [G.S.lastTrack] : []);   // (the globe before a race: the Earth, and where it starts)
    if (screen === 'track') {   // (and the track shown: its helicopter's flight; its land on the globe once it has been looked at a moment)
      const tt = curTrack(); if (tt && RT[tt.id] && hasFlight(tt.id)) heliData(tt.id);
      clearTimeout(preT); if (tt && window.Journey && RT[tt.id]) preT = setTimeout(() => { if (screen === 'track') Journey.preload([tt.id]); }, 1200);
    }
    if (screen === 'track') ringFit();   // (on its side: the carousel's scale before anything measures the screen)
    fitWhere(); signOn(); flyLabels(); mapDots(); cornerOn(); fitMaps(); globe.on(); tlenOn(); graphOn(); carOn();
    const M = MV(), ts = M && screen === 'track' && $('#s-track', app);   // (the weather over the screen, after the car: its outline)
    if (ts) M.on(ts, wxLook(), { entering: shown !== 'track', tap: wxTap, app }); else if (M) M.off();
    wxTap = null;
    if (screen === 'track' && !karteOk) karte();
    shown = screen;
    if (sheet) { app.insertAdjacentHTML('beforeend', typeof sheet === 'function' ? sheet() : sheet); if (sheetOn) $('.sheet-bg', app).classList.add('still'); if (sheet === twSheet) twPlace(); }
    if (sheet === krogSheet) { kkCarPos(); kk3On(); kkAvPaint(); } else if (KK3.cv) kk3Off();
    sheetOn = !!sheet;
    const chip = $('.chips [aria-pressed="true"]', app); if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  /* ---------------- a race: the intro before it ----------------
     The intro (the Race intro setting: Full, Short or Off): on the stage where the track screen had its map or flyover, the globe from
     the last race's map to this track (Full, unless it is the same track again), then the helicopter's flight over the whole run (heli-<id>.webm:
     one shot, the places along it marked in 3D over the video), the country's own music under it all (and the helicopter's rotor under the
     flight). Over the stage the track, its country and flag, the music switch and Skip; under it what the race is and the track's numbers,
     its height along the run with the helicopter's point on it. The race is loaded under it (Menu -> bridge.launch): Skip, or the end of
     the flight, is the start. A track without a flight goes straight on. */
  let ixRaf = 0;
  // the settings the intro reads, as the mockup's lists had them: 0 is the first choice (Sound/Music: On; Race intro: Full)
  const setting = (id) => id === 'intro' ? (G.S.intro | 0) : id === 'music' ? (G.S.music ? 0 : 1) : id === 'sound' ? (G.S.sound ? 0 : 1) : 0;
  const heliCache = {}, hasFlight = (id) => !!XI[id] && XI[id].flight !== false;   // (only a track with its intro data has a helicopter flight; one leaving the game before its release has flight: false)
  const heliData = (id) => heliCache[id] || (heliCache[id] = fetch('assets/maps/heli-' + id + '.json').then(r => r.ok ? r.json() : null).catch(() => null).then(j => { if (!j) delete heliCache[id]; return j; }));   // (a failure is not kept: the next intro asks again)
  const MUSIC_DROP = 20.0, MUSIC_LEVEL = 4.5;   // (the music's drop is 20 s into its file; it falls where the helicopter levels out, 4.5 s into its video)
  // where the track screen's stage is (the intro's video goes exactly there), or where it would be
  function stageRect() {
    const A = app.getBoundingClientRect(), s = $('#track-stage', app), r = s && s.getBoundingClientRect();
    if (r && r.width > 100 && r.height > 100) return { x: r.left - A.left, y: r.top - A.top, w: r.width, h: r.height };
    const h = Math.round(Math.min(330, Math.max(190, A.height * 0.36)));
    return { x: 0, y: 104, w: A.width, h };
  }
  // where the track screen's card is (the intro's numbers go there, down to the foot of the screen), or under the stage
  function cardRect(st) {
    const A = app.getBoundingClientRect(), c = $('#s-track .trow', app), r = c && c.getBoundingClientRect();
    const ok = r && r.width > 100 && (r.top - A.top > st.y + st.h - 24 || r.left - A.left >= st.x + st.w - 2);   // (under the stage (the room a little over its foot: --ov), or beside it where the screen is on its side)
    return ok ? { x: r.left - A.left, y: r.top - A.top, w: r.width } : { x: 12, y: st.y + st.h + 16, w: A.width - 24 };
  }
  // the track's numbers: from the game's data (data.js) and its run (routes.js: the heights along it)
  function specsOf(t) {
    const R = RT[t.id], M = D.routeMaps[t.id] || {}, X = D.intro.specs, out = [];
    const H = R ? R.prof.map(h => altOf(R, M, h)) : null, n = H ? H.length : 0;
    const len = (km) => km.toFixed(2) + ' km';
    if (t.group === 'circuit') out.push([X.lap, len(t.km)]); else out.push([X.length, len(t.km)]);
    if (H && H[0] != null) {
      const hi = Math.max(...H), lo = Math.min(...H), step = R.len / Math.max(1, n - 1), w = Math.max(1, Math.round(100 / step));
      let grade = 0; for (let i = w; i < n; i++) grade = Math.max(grade, Math.abs(R.prof[i] - R.prof[i - w]) / (w * step) * 100);   // (the game's own heights over its own distances: a shortened road's real heights would steepen it)
      if (R.open && M.alt) { out.push([X.start, num(M.alt[0]) + ' m']); out.push([X.finish, num(M.alt[1]) + ' m']); out.push([X.climb, '+' + num(Math.round(M.alt[1] - M.alt[0])) + ' m']); }
      else { out.push([X.top, num(Math.round(hi)) + ' m']); out.push([X.rise, num(Math.round(hi - lo)) + ' m']); }
      if (grade >= 2) out.push([X.grade, Math.round(grade) + ' %']);
    }
    out.push([X.corners, String(t.corners)]);
    out.push([X.surface, M.surface || D.intro.surface]);
    out.push([X.record, t.rec[1]]);
    return out.slice(0, 8);
  }
  // the summit in the corner over the video: a road over a mountain (the race's top and its name), else a circuit's highest point
  function summitOf(id) {
    const t = trackById(id); if (!t) return null; const R = RT[id], M = D.routeMaps[id] || {}, nm = XI[id] && XI[id].summit;
    const H = R ? R.prof.map(h => altOf(R, M, h)) : null, top = M.alt ? Math.max(M.alt[0], M.alt[1]) : H && H[0] != null ? Math.max(...H) : null;
    if (top == null) return null;
    return { b: (nm || (R && R.open && M.alt) ? D.intro.summit : D.intro.top) + ' ' + num(Math.round(top)) + ' m', s: nm || '' };   // (a road over a mountain: its summit, named or not)
  }
  // the height profile in the card: the run's real heights (their scale at the right, the kilometres under it), a line down from each
  // place marked over the video, the helicopter's point. Returns { svg, at(f): the point a fraction f along the run }
  function profileOf(t, W, Hh) {
    const R = RT[t.id], M = D.routeMaps[t.id] || {}; if (!R || W < 120 || Hh < 40) return null;
    const H = R.prof.map(h => altOf(R, M, h)); if (H[0] == null) return null;
    const n = H.length, lo = Math.min(...H), hi = Math.max(...H), span = Math.max(hi - lo, t.group === 'circuit' ? 60 : 120), a = (lo + hi) / 2 - span / 2, b = a + span;
    const PX = W - 54, PT = 8, PB = Hh - 17, x = (f) => f * PX, y = (h) => PB - (h - a) / (b - a) * (PB - PT), hAt = (f) => { const i = Math.min(n - 1, Math.max(0, f * (n - 1))), i0 = Math.min(n - 2, Math.floor(i)); return H[i0] + (H[i0 + 1] - H[i0]) * (i - i0); };
    const line = H.map((h, i) => (i ? 'L' : 'M') + x(i / (n - 1)).toFixed(1) + ' ' + y(h).toFixed(1)).join('');
    const km = R.len / 1000, stp = [0.5, 1, 2, 2.5, 5, 10, 20].find(v => km / v <= 4.6) || 20, ticks = [];
    for (let d = 0; d <= km + 1e-6; d += stp) ticks.push(d);
    const axis = ticks.map((d, i) => { const xx = x(d / km); return '<text class="km" x="' + xx.toFixed(1) + '" y="' + (Hh - 3) + '" text-anchor="' + (i ? 'middle' : 'start') + '">' + (Math.round(d * 10) / 10) + (i === ticks.length - 1 ? ' km' : '') + '</text><path class="kt" d="M' + xx.toFixed(1) + ' ' + PB + 'v3"/>'; }).join('');
    const marks = ((XI[t.id] && XI[t.id].marks) || []).map(m => { const f = Math.min(1, Math.max(0, m[2] / R.len)), xx = x(f), yy = y(hAt(f)); return '<g class="lm" data-n="' + esc(m[0]) + '"><path d="M' + xx.toFixed(1) + ' ' + PB + 'V' + (yy + 2.5).toFixed(1) + '"/><circle cx="' + xx.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="2.6"/></g>'; }).join('');
    const near = y(lo) - y(hi) < 13, yl = (h, cls) => '<path class="gl" d="M0 ' + y(h).toFixed(1) + 'H' + PX + '"/><text class="' + cls + '" x="' + (W - 2) + '" y="' + (y(h) + (!near ? 3.4 : cls === 'hi' ? -2.5 : 9.5)).toFixed(1) + '" text-anchor="end">' + num(Math.round(h)) + ' m</text>';   // (the two heights close: one over its line, one under)
    const svg = '<svg class="ix-prof" viewBox="0 0 ' + W + ' ' + Hh + '" width="' + W + '" height="' + Hh + '" aria-hidden="true"><defs><linearGradient id="ixpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23a" stop-opacity=".34"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></linearGradient></defs>' +
      yl(hi, 'hi') + (hi - lo > 1 ? yl(lo, 'lo') : '') + '<path class="ar" d="' + line + 'L' + PX + ' ' + PB + 'L0 ' + PB + 'z" fill="url(#ixpg)"/><path class="base" d="M0 ' + PB + 'H' + PX + '"/>' + axis +
      '<clipPath id="ixpc"><rect class="clip" x="-4" y="-10" width="0" height="' + (Hh + 20) + '"/></clipPath><path class="ln" d="' + line + '"/><path class="done" d="' + line + '" clip-path="url(#ixpc)"/>' + marks +
      '<g class="pt" transform="translate(0 ' + y(H[0]).toFixed(1) + ')"><circle r="7.5" class="halo"/><circle r="3.8"/></g></svg>';
    return { svg, at: (f) => [x(f), y(hAt(f))] };
  }
  // the track's outline in the card: the route as on its map (its shape and turn), its start and finish, the places marked over the
  // video, the helicopter's point going round. Returns { svg, at(f) }
  function layoutOf(t, W, Hh) {
    const R = RT[t.id], T = R && R.top; if (!T || W < 120 || Hh < 70) return null;
    const P = T.route; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const pad = 16, sc = Math.min((W - 2 * pad) / Math.max(1, x1 - x0), (Hh - 2 * pad - 12) / Math.max(1, y1 - y0)), ox = (W - (x1 - x0) * sc) / 2, oy = (Hh - (y1 - y0) * sc) / 2 + 6;
    const Q = P.map(p => [ox + (p[0] - x0) * sc, oy + (p[1] - y0) * sc]), cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const L = cum[cum.length - 1] || 1, at = (f) => { const d = Math.min(1, Math.max(0, f)) * L; let i = 1; while (i < Q.length - 1 && cum[i] < d) i++; const u = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * u, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * u]; };
    const d = pathD(Q.map(q => [q[0].toFixed(1), q[1].toFixed(1)])), flag = (q, fin) => '<g class="mk" transform="translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') scale(.5)"><circle r="6"/>' + flagSvg(fin) + '</g>';
    const marks = ((XI[t.id] && XI[t.id].marks) || []).map(m => { const q = at(m[2] / R.len); return '<circle class="lm" data-n="' + esc(m[0]) + '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.2"/>'; }).join('');
    const svg = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="' + W + '" height="' + Hh + '" aria-hidden="true"><path class="o" d="' + d + '"/><path class="b" d="' + d + '"/><path class="done" d="' + d + '" pathLength="1" stroke-dasharray="0 1"/>' + marks +
      (R.open ? flag(Q[0], false) + flag(Q[Q.length - 1], true) : flag(Q[0], true)) + '<g class="pt" transform="translate(' + Q[0][0].toFixed(1) + ' ' + Q[0][1].toFixed(1) + ')"><circle r="8" class="halo"/><circle r="4"/></g></svg>';
    return { svg, at };
  }
  const countryOf = (t) => t.country || (window.GEO && GEO.tracks[t.id] ? GEO.tracks[t.id].names.country : '');
  // the country's flag over the intro and the weekend (assets/flags, in its own proportions); a track in another country has none
  const flagSvgOf = (c) => { const f = flagUrl(c); return f ? '<img class="ix-flag" src="' + f + '" alt="Flag of ' + esc(c) + '">' : ''; };
  const SPK = (on) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9h4l5-4v14l-5-4h-4z" fill="#fff"/>' + (on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.2 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>') + '</svg>';
  // the last race's map, as the menu's map shows it on a stage of this size (the globe's first picture): its route, its flags
  function introMap(id) {
    const t = trackById(id), R = RT[id], M = D.routeMaps[id] || {}; if (!t || !R || !R.top) return '';
    const T = R.top, rally = t.group === 'rally';
    return '<div class="ixmap topmap' + (rally ? ' rally' : '') + '" data-map="' + id + '"><svg class="mapsvg" viewBox="0 0 ' + T.W + ' ' + T.H + '" preserveAspectRatio="xMidYMid slice">' +
      '<image href="assets/maps/top-' + id + '.webp" width="' + T.W + '" height="' + T.H + '"/>' +
      '<path class="rt-o" d="' + pathD(T.route) + '"/><path class="rt" d="' + pathD(T.route) + '"/>' + (rally ? '<path class="rt-c" d="' + pathD(T.route) + '"/>' : '') + marks(R, M, T.route, rally) + '</svg></div>';
  }
  // fitted as fitMaps does (the route as big as fits, the flags their own size); returns the stage's view of it: its middle and height in
  // the map's pixels
  function fitIntroMap(box) {
    const T = RT[box.dataset.map].top, svg = $('svg', box), W = box.clientWidth, H = box.clientHeight;
    if (!T.bb) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of T.route) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } T.bb = [x0, y0, x1, y1]; }
    const [x0, y0, x1, y1] = T.bb, cover = Math.max(W / T.W, H / T.H), fit = Math.min((W - 40) / (x1 - x0), (H - 70) / (y1 - y0)), s = Math.max(cover, Math.min(fit, 0.72)), k = 0.5 / s;
    const vw = W / s, vh = H / s, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + 10 / s;
    const vx = Math.min(Math.max(0, cx - vw / 2), Math.max(0, T.W - vw)), vy = Math.min(Math.max(0, cy - vh / 2), Math.max(0, T.H - vh));
    svg.setAttribute('viewBox', vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1)); svg.style.setProperty('--k', k.toFixed(3));
    for (const g of svg.querySelectorAll('.mk')) { if (!g.dataset.at) g.dataset.at = g.getAttribute('transform'); g.setAttribute('transform', g.dataset.at + ' scale(' + k.toFixed(3) + ')'); }
    return { cx: vx + vw / 2, cy: vy + vh / 2, vh };
  }
  // a pixel of a track's map on the Earth (intro_data.py fitted the map's pixels to the world's metres; GEO places the world)
  function mapLL(id, px, py) {
    const f = XI[id] && XI[id].top && XI[id].top.fit, G = window.GEO && GEO.tracks[id]; if (!f || !G || !window.Journey) return null;
    const [A, B, tx, ty] = f, q = A * A + B * B, dx = px - tx, dy = py - ty, x = (A * dx + B * dy) / q, z = (-B * dx + A * dy) / q;
    return Journey.gameLL(G, x, z);
  }
  function mapStart(id, view) {   // the globe's first view: the stage's map from straight above (its middle, its up, its height in km)
    const f = XI[id].top.fit, G = GEO.tracks[id], [A, B] = f, q = A * A + B * B, c = mapLL(id, view.cx, view.cy); if (!c) return null;
    const dx = -B / q, dz = -A / q, r = G.rot * Math.PI / 180, east = dx * Math.cos(r) + dz * Math.sin(r), north = dx * Math.sin(r) - dz * Math.cos(r);
    return { lat: c.lat, lon: c.lon, h: ((G.start[2] + G.finish[2]) / 2) / 1000, heading: Math.atan2(east, north) * 180 / Math.PI, extent: view.vh / Math.sqrt(q) / 1000 };
  }
  // the places over the video: each frame, the helicopter's camera (its bank too) as the video's, then the video as it covers the stage
  const pinCam = window.THREE ? new THREE.PerspectiveCamera(50, 1.5, 5, 1e6) : null, pv3 = window.THREE ? new THREE.Vector3() : null;
  function heliCamAt(Hd, k) {
    const c = Hd.cam[Math.max(0, Math.min(Hd.cam.length - 1, k))], P = new THREE.Vector3(c[0], c[1], c[2]), T = new THREE.Vector3(c[3], c[4], c[5]);
    const f = T.clone().sub(P).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f), ph = c[6] || 0;
    pinCam.fov = Hd.fov || 50; pinCam.aspect = Hd.W / Hd.H; pinCam.position.copy(P); pinCam.up.copy(u.multiplyScalar(Math.cos(ph)).addScaledVector(r, Math.sin(ph))); pinCam.lookAt(T);
    pinCam.updateProjectionMatrix(); pinCam.updateMatrixWorld(); pinCam.matrixWorldInverse.copy(pinCam.matrixWorld).invert();
    return P.distanceTo(T);
  }
  /* ---------------- a circuit race: the race weekend, the intro before it ----------------
     In Circuit race on a circuit the intro is the weekend's calendar (Race intro Off: none, straight on): the track from afar behind it
     (the first frame of its helicopter's flight, coming slowly closer, the start · finish marked on it; a track without a flight: its model),
     Saturday's qualifying and Sunday's race on two pages, each with that day's weather (the race's own, wet or dry; the rest a picture of
     the day: the game drives no temperature or wind). Qualifying is off until it is switched on on Saturday's page (the game's setting
     S.quali: remembered): off, Race! starts the race from the back of the grid; on, the qualifying lap comes first. The track is loaded under
     it (Menu -> bridge.launch): the choice is the start; Back goes back to the track screen. */
  const weekendOn = (t, m) => m === 'race' && setting('intro') !== 2 && G.qualiCan(t.def);
  const WK_TIME = { dawn: '07:00', day: '14:00', dusk: '19:30', night: '22:00' };
  const wkMin = (sec) => sec >= 5400 ? '~' + Math.round(sec / 3600) + ' h' : '~' + Math.max(1, Math.round(sec / 60)) + ' min';
  // the two days' weather, [Saturday, Sunday], each { k: the sky (D.weekend.sky), t: °C, wind: km/h }: wet, both wet (qualifying is driven
  // in the race's weather); dry, one sunny and one mostly sunny (clear at night), a few degrees apart; the same each time for a track.
  // Changing: Sunday changeable, Saturday as the race starts (wet: the rain stops during it; G.rollWet)
  function weekendSky(t, wet) {
    const S = G.S, h = [...t.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), sat = h % 2;
    const t0 = ({ summer: 23, autumn: 13, winter: 2 }[S.season] ?? 20) + ({ dawn: -6, dusk: -3, night: -7 }[S.tod] || 0) + (h >>> 3) % 5 - 2, dT = 2 + (h >>> 9) % 4;
    const day = (i, k, dt) => ({ k, t: Math.round(t0 + dt), wind: 3 + (h >>> (5 + i * 4)) % 12 });
    const fine = S.tod === 'night' ? ['clear', 'clear'] : sat ? ['sun', 'part'] : ['part', 'sun'];
    if (S.weather === 'change') return [wet ? day(0, 'rain', -3) : day(0, fine[0], sat ? -dT : 0), day(1, 'change', wet ? -4 : sat ? 0 : -dT)];
    if (wet) { const k = S.weather === 'storm' ? 'storm' : 'rain'; return [day(0, k, -3), day(1, k, -4)]; }
    return [day(0, fine[0], sat ? -dT : 0), day(1, fine[1], sat ? 0 : -dT)];
  }
  // a day's weather drawn for the page (the paper is light: the sun gold, a cloud white, rain under a dark one)
  function skyIcon(k, w) {
    const sun = (tr) => '<g' + (tr ? ' transform="' + tr + '"' : '') + '><circle cx="12" cy="12" r="5" fill="#f0a020"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1" stroke="#f0a020" stroke-width="2" stroke-linecap="round"/></g>';
    const cloud = (f, c) => '<path d="M11 21.5a3.6 3.6 0 0 1 .5-7.2 4.6 4.6 0 0 1 8.7 1.2 3 3 0 0 1-.3 6z" fill="' + f + '" stroke="' + c + '" stroke-width="1.1"/>';
    const rain = '<path d="M6.5 15a4.5 4.5 0 0 1 .7-8.9A6 6 0 0 1 18.4 8 3.6 3.6 0 0 1 18 15z" fill="#3d4757"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="#1f78b4" stroke-width="2" stroke-linecap="round"/>';
    const g = k === 'sun' ? sun() : k === 'part' ? sun('translate(-2 -2.5)') + cloud('#fff', '#9aa6b8') : k === 'clear' ? '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 15.2A7 7 0 0 1 15.5 3.5z" fill="#d9b23c"/>'
      : k === 'change' ? sun('translate(-2 -2.5)') + cloud('#e9edf3', '#7d8798') + '<path d="M13.2 22.8l-.7 1.5M16.7 22.8l-.7 1.5" stroke="#1f78b4" stroke-width="1.6" stroke-linecap="round"/>'
      : rain + (k === 'storm' ? '<path d="M12.6 13l-2.2 4.2h2.6l-1.6 4.3" fill="none" stroke="#ffc629" stroke-width="1.7" stroke-linejoin="round"/>' : '');
    return '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" style="overflow:visible" aria-hidden="true">' + g + '</svg>';
  }
  const WK_WATCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="8" fill="none" stroke="#ffc629" stroke-width="2"/><path d="M12 14V9.4M9.4 2.6h5.2M12 2.6v3.2M18.6 6.4l1.6-1.6" stroke="#ffc629" stroke-width="2" stroke-linecap="round"/></svg>';
  // the frame of the race weekend and of the police chase's side: the track from afar behind (the first frame of its helicopter's flight, the
  // start · finish marked on it; else its model), the head (Back, the track's name), over it `inner` (the panel at the foot upright, at the
  // right on its side; the picture in the room it leaves). The track is loaded under it; close() takes it away
  function wkShell(t, wet, cls, label, inner) {
    const fly = !!RT[t.id] && hasFlight(t.id), country = countryOf(t);
    const el = document.createElement('div'); el.className = 'intro wk' + cls + (fly ? '' : ' model'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label);
    el.innerHTML = '<div class="wk-bg" aria-hidden="true"><div class="wk-pic"><img src="' + (fly ? 'assets/maps/heli-' + t.id + '.webp' : trackImg(t, wet)) + '" alt=""><div class="wk-pin"></div></div></div>' +
      '<div class="wk-head"><button class="sq" data-wk="back" aria-label="' + esc(D.weekend.back) + '">' + I.back + '</button><div class="ix-name">' + flagSvgOf(country) + '<h2>' + esc(t.name) + (country ? '<small>' + esc(country) + '</small>' : '') + '</h2></div></div>' + inner;
    app.appendChild(el);
    // the picture in the room the panel leaves (above it upright, left of it on its side): the helicopter's frame covers it, a model fits in it
    const pic = $('.wk-pic', el);
    const fit = () => {
      if (!el.isConnected) { removeEventListener('resize', fit); return; }
      const A = app.getBoundingClientRect(), P = $('.wk-pnl', el).getBoundingClientRect(), side = A.width > A.height;
      const w = side ? Math.max(120, P.left - A.left) : A.width, h = side ? A.height : Math.max(120, P.top - A.top + 24);
      const pw = fly ? Math.max(w, h * 1.5) : w, ph = fly ? pw / 1.5 : h;
      el.style.setProperty('--wk-y', Math.round(P.top - A.top) + 'px'); el.style.setProperty('--wk-x', Math.round(P.left - A.left) + 'px');   // (where the panel begins: the picture darkens into it)
      Object.assign(pic.style, { left: (w / 2 - pw / 2).toFixed(1) + 'px', top: (h / 2 - ph / 2 + (side || !fly ? 0 : 10)).toFixed(1) + 'px', width: pw.toFixed(1) + 'px', height: ph.toFixed(1) + 'px' });
    };
    fit(); addEventListener('resize', fit);
    // the start · finish on the helicopter's first frame (its camera from the flight's data, as the intro marks its places)
    if (fly && pinCam) heliData(t.id).then((H) => {
      const m = H && H.marks && H.marks.find(x => /^start/i.test(x[0])); if (!m || !el.isConnected) return;
      heliCamAt(H, 0); pv3.set(m[2], m[3], m[4]).project(pinCam);
      if (pv3.z > 1 || Math.abs(pv3.x) > 0.95 || Math.abs(pv3.y) > 0.9) return;
      const pin = $('.wk-pin', el); pin.style.left = ((pv3.x + 1) / 2 * 100).toFixed(2) + '%'; pin.style.top = ((1 - pv3.y) / 2 * 100).toFixed(2) + '%';
      pin.innerHTML = '<span><b>' + esc(m[0].toUpperCase()) + '</b></span><i></i>'; pin.classList.add('on');
    });
    return { el, close() { removeEventListener('resize', fit); el.remove(); } };
  }
  function weekend(R, go) {
    const t = R.track, X = D.weekend, W = G.weekend(t.def), sky = weekendSky(t, R.wet), S = G.S;
    const time = WK_TIME[S.tod] || '14:00', n = W.cars;
    const page = (k, d) => {
      const q = k === 'q';
      return '<div class="wk-pg wk-' + k + '"><div class="wk-hd">' + esc((q ? X.sat : X.sun).toUpperCase()) + '</div>' +
        '<div class="wk-dw"><div class="wk-row">' + skyIcon(d.k, 52) + '<span class="wk-tmp">' + d.t + '<sup>°</sup></span></div><span class="wk-wd"><em>' + esc(X.sky[d.k]) + '</em> · ' + d.wind + ' km/h</span></div>' +
        '<div class="wk-ses"><b class="wk-t">' + time + '</b><span class="wk-line"><span class="wk-sname">' + esc(q ? X.quali : X.race) + '</span> <span class="wk-sdet">' + wkMin(q ? W.quali : W.race) + '</span></span></div>' +
        (q ? '<div class="wk-ft"><button class="wk-sw" data-wk="q" role="switch" aria-checked="' + !!S.quali + '" aria-label="' + esc(X.switch) + '"><i></i></button></div><span class="wk-stamp" data-off>' + esc(X.skipped.toUpperCase()) + '</span>'
          : '<div class="wk-ft"><span class="wk-gl">' + esc(X.grid.toUpperCase()) + '</span><span class="wk-pos" data-off>P' + n + '<u>/' + n + '</u></span><span class="wk-pos" data-on>P1–' + n + '</span></div>') + '</div>';
    };
    const sun = sky[1], wet = (R.wet && sun.k !== 'change') || sun.k === 'storm';   // (Changing: its own sky, may change, wet at the start or not)
    const { el, close } = wkShell(t, R.wet, S.quali ? ' on' : '', X.kick, '<span class="wk-wx' + (wet ? ' wet' : '') + '">' + (wet ? I.rain : skyIcon(sun.k === 'change' ? 'part' : sun.k, 20)) + esc(X.sky[sun.k].toUpperCase()) + '<small>· ' + esc(wet ? X.track.wet : sun.k === 'change' ? X.track.change : X.track.dry) + '</small></span>' +
      '<div class="wk-pnl"><div class="wk-ttl"><p class="wk-kick">' + esc(X.kick) + '</p><h1>' + esc(X.title) + '</h1><p class="wk-what"><b>' + esc(X.mode) + '</b> · ' + esc(G.car().name) + ' · ' + laps(W.laps) + ' · ' + n + ' cars</p></div>' +
        '<div class="wk-cal">' + page('q', sky[0]) + page('r', sky[1]) + '</div>' +
        '<p class="wk-note" data-off>' + WK_WATCH + esc(X.hint) + '</p><p class="wk-note" data-on>' + esc(X.onNote) + '</p>' +
        '<button class="go wk-go" data-wk="go" data-off>' + esc(X.go) + '<small>' + esc(X.goSub.toUpperCase()) + '</small></button><button class="go gold wk-go" data-wk="go" data-on>' + esc(X.goQ) + '<small>' + esc(X.goQSub.toUpperCase()) + '</small></button></div>');
    const ctl = el.__wk = {
      back() { close(); render(); },
      go() { close(); go(); },
      quali() {
        const on = !G.S.quali; G.setOption('quali', on ? 1 : 0);
        el.classList.toggle('on', on); $('.wk-sw', el).setAttribute('aria-checked', String(on));
      },
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wk]'); if (!b) return;
      G.click(); ({ back: ctl.back, go: ctl.go, q: ctl.quali })[b.dataset.wk]();
    });
  }
  /* the police chase's side before the race (the user, 16. 11. 2026): the race weekend's frame, its two pages the sides, the one chosen
     upright and framed red, the other turned aside and grey; a tap on a page (the pad's LB and RB) chooses it, remembered for the next time.
     The getaway: the game's police mode (the police chase the player); the police: the game's pursuit (js/zabava/lov.js, the player's patrol
     car chases a getaway car). Race! goes on to the intro as ever; Back to the track screen */
  const SIDE_IC = {
    run: '<svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><path d="M7 31l4-10.5h22l5 10.5v6h-4.5v-3h-22v3H7z" fill="#d81f2a"/><path d="M13.4 22.6h17.8l2.6 6.2H11z" fill="#1b2230"/><circle cx="13.5" cy="33" r="2.6" fill="#1b2230"/><circle cx="30.5" cy="33" r="2.6" fill="#1b2230"/><path d="M2 24h4M1 29h4M3 34h3" stroke="#6b7384" stroke-width="2.4" stroke-linecap="round"/></svg>',
    cop: '<svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><path d="M7 31l4-10.5h26l4 10.5v6h-4.5v-3h-25v3H7z" fill="#1f4fa8"/><path d="M13.4 22.6h21.2l2.4 6.2H11z" fill="#1b2230"/><circle cx="14" cy="33" r="2.6" fill="#1b2230"/><circle cx="34" cy="33" r="2.6" fill="#1b2230"/><path d="M18 17h5.5v3.5H18z" fill="#d81f2a"/><path d="M24.5 17H30v3.5h-5.5z" fill="#3fa0ff"/></svg>',
  };
  let chSide = 'run';   // (the side chosen last, for the next time)
  function chaseSide(R, go) {
    const t = R.track, X = D.side, can = t.modes.includes('lov'), K = ['cop', 'run'];
    if (!can) chSide = 'run';
    const page = (k) => '<div class="wk-pg sd-' + k + '" data-wk="side" data-s="' + k + '" role="button" tabindex="0"' + (k === 'cop' && !can ? ' aria-disabled="true"' : '') + '><div class="wk-hd">' + esc(X[k].name.toUpperCase()) + '</div>' +
      '<div class="wk-dw">' + SIDE_IC[k] + '</div><div class="wk-ses"><span class="wk-line"><span class="wk-sname">' + esc(X[k].role) + '</span></span><span class="wk-sdet">' + esc(X[k].what) + '</span></div>' +
      '<div class="wk-ft"><span class="wk-gl">' + esc(X[k].goal.toUpperCase()) + '</span></div></div>';
    const { el, close } = wkShell(t, R.wet, ' sd', X.title,
      '<div class="wk-pnl"><div class="wk-ttl"><p class="wk-kick">' + esc(X.kick) + '</p><h1>' + esc(X.title) + '</h1><p class="wk-what"><b class="sd-name"></b> · ' + esc(G.car().name) + '</p></div>' +
        '<div class="wk-cal">' + K.map(page).join('') + '</div><p class="wk-note">' + esc(X.hint) + '</p>' +
        '<button class="go wk-go" data-wk="go">' + esc(X.go) + '<small class="sd-sub"></small></button></div>');
    // the side shown: its page upright and framed (as Sunday's), the other turned aside and grey (as Saturday's when qualifying is off)
    const show = () => {
      for (const k of K) { const p = $('.sd-' + k, el); p.classList.toggle('wk-r', k === chSide); p.classList.toggle('wk-q', k !== chSide); p.setAttribute('aria-pressed', k === chSide); }
      $('.sd-name', el).textContent = X[chSide].name; $('.sd-sub', el).textContent = X[chSide].goSub.toUpperCase();
    };
    show();
    const ctl = el.__wk = {
      back() { close(); render(); },
      // (the police: the same track in the pursuit; the track is the one loaded, the mode is read at the start)
      go() { close(); if (chSide === 'cop') G.select(t.id, 'lov'); go(); },
      side(k) { k = k || (chSide === 'cop' ? 'run' : 'cop'); if (k === 'cop' && !can) return; chSide = k; show(); },
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-wk]'); if (!b) return; G.click(); ctl[b.dataset.wk](b.dataset.s); });
    el.addEventListener('keydown', (e) => { const b = e.target.closest('[data-wk="side"]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ctl.side(b.dataset.s); } });
  }
  function beforeRace(R, go) {
    if (!karteOk && !karteFail) { karte(() => beforeRace(R, go)); return; }   // (the flight's map data first: here at once when the track step was up)
    cancelAnimationFrame(ixRaf); ixStop();
    const t = R.track, under = $('#track-stage .dio.fly video', app); if (under) { under.pause(); under.__stop = 1; } cancelAnimationFrame(flyRaf); cancelAnimationFrame(mapRaf); cancelAnimationFrame(graphRaf);
    if (window.MenuCar) MenuCar.rest();   // (the car's canvas: its buffers freed for the race)
    shown = '';   // (after the race the screen it was started from is entered afresh: its weather as it is, not faded in again)
    const off = setting('intro') === 2, rect = stageRect();
    wx.detach(); if (MV()) MV().off();
    if (R.kind === 'single' && weekendOn(t, R.mode)) { weekend(R, go); return; }   // (Circuit race: the race weekend's calendar is the intro)
    if (R.kind === 'single' && R.mode === 'chase' && !R.side) { chaseSide(R, () => beforeRace(Object.assign({}, R, { side: 'run' }), go)); return; }   // (Police chase: the side first)
    const el = document.createElement('div'); el.className = 'intro ix2'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Before the race');
    app.appendChild(el);
    const finishIntro = (e) => { if (e.isConnected) e.remove(); go(); };   // (the race is loaded: on to its start lights)
    if (off || !RT[t.id] || !hasFlight(t.id)) { finishIntro(el); return; }   // (Off, or a track without a flight: the lights at once)
    // Full: the globe from the last race (not the same track again: the short one then), with WebGL, for someone who did not ask for less motion
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, from = G.S.lastTrack && G.S.lastTrack !== t.id && XI[G.S.lastTrack] && XI[G.S.lastTrack].top && window.GEO && GEO.tracks[G.S.lastTrack] && trackById(G.S.lastTrack) ? G.S.lastTrack : null;   // (a last race geo.js has not, no place nor land of it: the globe from space, as without one)
    const globe = setting('intro') === 0 && G.S.lastTrack !== t.id && !calm && window.Journey && window.GEO && GEO.tracks[t.id] && Journey.supported();
    const country = countryOf(t), car = G.car();
    const what = [modeOf(R.mode).name, car && car.name, R.mode === 'race' && !t.def.open ? laps(t.laps) : null, G.S.weather === 'change' && !R.trial ? 'Changing' : R.wet ? 'Rain' : 'Dry'].filter(Boolean).join(' · ');
    // (on its side: the title and the buttons over the card, the stage the whole height at the left; upright with the stage from the screen's
    // top, as the track step has it: the title and the buttons over the picture's top, as the race weekend's head)
    const cr = cardRect(rect), side = cr.x >= rect.x + rect.w - 2, over = !side && rect.y < 60;
    el.innerHTML = '<div class="ix-head2' + (over ? ' over' : '') + '" style="' + (side ? 'left:' + Math.round(cr.x) + 'px;height:' + Math.round(cr.y) + 'px' : over ? '' : 'height:' + Math.round(rect.y) + 'px') + '"><div class="ix-name">' + flagSvgOf(country) + '<h2>' + esc(t.name) + (country ? '<small>' + esc(country) + '</small>' : '') + '</h2></div>' +
      '<div class="ix-ctl"><button class="ix-mus" data-ix="music" aria-pressed="' + (setting('music') === 0) + '" aria-label="' + esc(D.intro.music) + '">' + SPK(setting('music') === 0) + '</button><button class="ix-skip" data-ix="skip">' + esc(D.intro.skip) + I.chev + '</button></div></div>' +
      '<div class="ix-v ix-stage' + (globe ? ' jon' : '') + (over ? ' hd' : '') + '" style="left:' + rect.x + 'px;top:' + rect.y + 'px;width:' + rect.w + 'px;height:' + rect.h + 'px">' +
        '<video muted playsinline preload="auto" poster="assets/maps/heli-' + t.id + '.webp" src="' + vidSrc('heli-' + t.id + '.webm') + '"></video>' + (globe && from ? introMap(from) : '') +
        '<div class="ix-pins" aria-hidden="true"></div><div class="ix-summit" aria-live="polite"><b></b><small></small></div></div>' +
      '<div class="card ix-card" style="left:' + cr.x + 'px;top:' + cr.y + 'px;width:' + cr.w + 'px"><p class="ix-what">' + esc(what.toUpperCase()) + '</p><div class="ix-specs">' + specsOf(t).map(s => '<div><small>' + esc(s[0]) + '</small><b>' + esc(s[1]) + '</b></div>').join('') + '</div>' +
        '<div class="ix-lay"></div><div class="ix-pwrap"></div></div>';
    const v = $('video', el), box = $('.ix-stage', el), pins = $('.ix-pins', el), sumEl = $('.ix-summit', el), mapEl = $('.ixmap', el);
    // the outline and the profile in what room the card has: the outline as tall as its shape needs, the profile the rest (84 to 140 px);
    // no outline in a small card (the profile takes its room)
    const lay = $('.ix-lay', el), pw = $('.ix-pwrap', el), cw = pw.clientWidth, room = lay.clientHeight + pw.clientHeight, T0 = RT[t.id] && RT[t.id].top;
    let nat = 0; if (T0) { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of T0.route) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } nat = (y1 - y0) * (cw - 32) / Math.max(1, x1 - x0) + 44; }
    const big = room >= 200 && T0, ph = big ? Math.max(84, Math.min(140, room - Math.max(96, nat))) : Math.max(56, Math.min(180, room));
    const LO = big ? layoutOf(t, cw, room - ph) : null, PR = profileOf(t, cw, ph);
    if (LO) lay.innerHTML = LO.svg; else lay.remove();
    if (PR) pw.innerHTML = PR.svg; else pw.remove();
    const prof = $('.ix-prof', el), laySvg = LO && $('svg', lay), view0 = globe && from && mapEl ? fitIntroMap(mapEl) : null;   // (the last race's map fitted at once)
    const showSummit = (which) => {   // (the last race's summit while close over its map, this one's once close over this track)
      const s = which ? summitOf(which === 'from' ? from : t.id) : null;
      if (!s) { sumEl.classList.remove('on'); return; }
      $('b', sumEl).textContent = s.b; $('small', sumEl).textContent = s.s; sumEl.classList.add('on');
    };
    // the music: the country's own, its drop where the helicopter levels out; the rotor under the flight (the Sound and Music settings)
    const sound = setting('sound') === 0, mus = XI[t.id] && XI[t.id].music;
    const A = sound && mus ? voice('assets/music/' + mus + '.mp3') : null, Rt = sound ? voice('assets/music/rotor.mp3', true) : null;
    for (const k in pool) { pool[k].free(); delete pool[k]; }   // (made in a tap for an intro that did not use them: let go too)
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    for (const o of [A, Rt]) if (o) { const p = o.a.play(); if (p && p.then) p.then(() => { if (!o.a.__go) o.a.pause(); }).catch(() => {}); }   // (unlocked silent in the tap itself: later they may start on their own)
    { const p = v.play(); if (p && p.then) p.then(() => { if (!shots) v.pause(); }).catch(() => {}); }   // (the video too: some browsers start one later only so)
    const vol = { m: 0, r: 0, mt: 0, rt: 0 }, musicOn = () => setting('music') === 0;
    let mAt = -1;   // (when the music is to start, on the page's clock, and from where in its file)
    const startMusic = (fileT) => { if (!A) return; A.a.__go = true; try { A.a.currentTime = Math.max(0, fileT); } catch (_) { /* not loaded yet */ } const p = A.a.play(); if (p && p.catch) p.catch(() => {}); vol.mt = musicOn() ? 0.9 : 0; };
    let shots = false, done = false, J = null, Hd = null, pinsOn = !globe, globeRan = false, vErr = false;   // (the places over the video: once the globe has handed over)
    const quit = () => { done = true; cancelAnimationFrame(ixRaf); v.pause(); if (J) J.skip(); wx.detach(); };
    const end = (skip) => {
      if (done) return; quit();
      ixFade(A, skip ? 0.5 : 2.4); ixFade(Rt, skip ? 0.3 : 0.8);   // (at the end the music's last chord rings into the start)
      finishIntro(el);
    };
    const startShots = () => {   // the helicopter's video from its first frame (the globe hands over to it), the rain on it on a wet day
      if (done || shots) return; shots = true; box.classList.remove('jon');
      if (vErr) { end(true); return; }   // (no video: straight to the start, after the globe)
      if (R.wet) wx.attach(box, 'rain', true);
      try { v.currentTime = 0; } catch (_) { /* not loaded yet: it starts at 0 anyway */ }
      const pr = v.play(); if (pr && pr.catch) pr.catch((e) => { if (!done && e && e.name === 'NotAllowedError') end(true); });   // (a browser that will not play it: on to the start)
      if (Rt) { Rt.a.__go = true; const p = Rt.a.play(); if (p && p.catch) p.catch(() => {}); vol.rt = musicOn() ? 0.22 : 0; }
      if (!globeRan && A) startMusic(MUSIC_DROP - MUSIC_LEVEL);   // (the short intro, or no globe after all: the music from 4.5 s before its drop)
      if (!globeRan) showSummit('to');
    };
    v.addEventListener('ended', () => end(false));
    v.addEventListener('error', () => { vErr = true; if (!globe || shots) end(true); });   // (the full intro: its globe first, then the start)
    // (the video waiting for its data: the music waits with it, then goes on with it)
    v.addEventListener('waiting', () => { if (shots && A && A.a.__go && !A.a.paused) { A.a.pause(); A.a.__wait = true; } });
    v.addEventListener('playing', () => { if (A && A.a.__wait && !done) { A.a.__wait = false; try { A.a.currentTime = v.currentTime + MUSIC_DROP - MUSIC_LEVEL; } catch (_) { /* not ready */ } const p = A.a.play(); if (p && p.catch) p.catch(() => {}); } });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-ix="skip"]')) end(true);
      const mb = e.target.closest('[data-ix="music"]');
      if (mb) { const on = !musicOn(); G.setOption('music', on ? 1 : 0); mb.setAttribute('aria-pressed', String(on)); mb.innerHTML = SPK(on); vol.mt = on && A && A.a.__go ? 0.9 : 0; vol.rt = on && shots ? 0.22 : 0; }
    });
    // each frame: the volumes (eased), the music kept with the video, the places over the video, the profile's point
    const pinEls = [], STEM = [22, 50, 78];
    let lastPT = -1, lastD = -1;
    const layoutPins = () => {
      if (!Hd || !pinCam) return;
      const now = performance.now(), dt = lastPT < 0 ? 0 : Math.min(0.1, (now - lastPT) / 1000), kA = 1 - Math.exp(-dt / 0.11), kS = 1 - Math.exp(-dt / 0.16); lastPT = now;
      const k = Math.min(Hd.n - 1, Math.max(0, Math.round((v.currentTime || 0) * Hd.fps))), dist = heliCamAt(Hd, k), Wb = box.clientWidth, Hb = box.clientHeight, s = Math.max(Wb / Hd.W, Hb / Hd.H), ox = (Wb - Hd.W * s) / 2, oy = (Hb - Hd.H * s) / 2;
      const placed = [];
      if (sumEl.classList.contains('on')) { const r = sumEl.getBoundingClientRect(), b = box.getBoundingClientRect(); placed.push({ x0: r.left - b.left - 8, x1: r.right - b.left + 8, y0: r.top - b.top - 8, y1: r.bottom - b.top + 8 }); }   // (none under the summit's corner)
      const order = Hd.marks.map((m, i) => ({ m, i, d: pinCam.position.distanceTo(pv3.set(m[2], m[3], m[4])) })).sort((a, b) => a.d - b.d);
      const xv = Math.min(1, Wb / (Hd.W * s)), yv = Math.min(1, Hb / (Hd.H * s));   // (how much of the video the stage shows: it covers the stage)
      for (const { m, i, d } of order) {
        const e = pinEls[i]; let vis = shots && pinsOn && d < Math.max(2400, dist * 2.3), on = false, x = 0, y = 0, lv = e.__lv || 0;
        pv3.set(m[2], m[3], m[4]).project(pinCam);
        if (m[6] === 1) {   // (a place the flight never has in its picture, a mountain face beside the road: at the picture's edge, pointing to it, as it is passed)
          if (!e.__w) { const sp = e.firstChild; e.__w = sp.offsetWidth || 80; e.__h = sp.offsetHeight || 30; }
          const w = e.__w, h = e.__h, l = pv3.x < 0;
          on = pv3.z < 1 && Math.abs(pv3.x) < 3.2 && Math.abs(pv3.y) < 1.6;
          vis = vis && on && Math.abs(pv3.x) > xv * 0.9 && Math.abs(pv3.x) < 3 && Math.abs(pv3.y) < 1.4;
          if (on) { x = l ? 16 + w / 2 : Wb - 16 - w / 2; y = Math.min(Hb - h / 2 - 10, Math.max(h / 2 + 30, oy + (1 - pv3.y) / 2 * Hd.H * s)); e.classList.add('edge'); e.classList.toggle('l', l); e.classList.toggle('r', !l); }
          if (vis) { const r = { x0: x - w / 2 - 18, x1: x + w / 2 + 18, y0: y - h / 2 - 4, y1: y + h / 2 + 4 }; if (placed.some(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) vis = false; else placed.push(r); }
          e.__a = on ? (e.__a || 0) + ((vis ? 1 : 0) - (e.__a || 0)) * kA : 0;
          e.style.opacity = e.__a > 0.01 ? e.__a.toFixed(2) : '0';
          if (on && e.__a > 0.01) e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
          continue;
        }
        if (pv3.z < 1 && Math.abs(pv3.x) < 1.2 && Math.abs(pv3.y) < 1.2) { on = true; x = ox + (pv3.x + 1) / 2 * Hd.W * s; y = oy + (1 - pv3.y) / 2 * Hd.H * s; }
        if (!on) vis = false;
        if (vis) {   // (the shortest stem whose name is clear of the others and of the picture's edge: its own first, so it does not jump)
          if (!e.__w) { const sp = e.firstChild; e.__w = sp.offsetWidth || 80; e.__h = sp.offsetHeight || 30; }
          const w = e.__w, h = e.__h; let got = -1;
          if (x - w / 2 >= 4 && x + w / 2 <= Wb - 4 && y <= Hb - 6) for (const L of [lv, 0, 1, 2].filter((q, j, A) => A.indexOf(q) === j)) {
            const r = { x0: x - w / 2 - 4, x1: x + w / 2 + 4, y0: y - STEM[L] - h - 3, y1: y - STEM[L] + 3 };
            if (r.y0 < 4 || placed.some(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) continue;
            got = L; placed.push(r, { x0: x - 4, x1: x + 4, y0: y - STEM[L], y1: y + 4 }); break;
          }
          if (got < 0) vis = false; else lv = got;
        }
        e.__lv = lv; e.__s = e.__s == null ? STEM[lv] : e.__s + (STEM[lv] - e.__s) * kS;
        e.__a = on ? (e.__a || 0) + ((vis ? 1 : 0) - (e.__a || 0)) * kA : 0;
        e.style.opacity = e.__a > 0.01 ? e.__a.toFixed(2) : '0';
        if (on && e.__a > 0.01) { e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; e.style.setProperty('--s', e.__s.toFixed(1) + 'px'); }
      }
      // the profile's and the outline's points: where the helicopter looks along the run; the places reached turn gold
      if (Hd.d) {
        const Rr = RT[t.id], dNow = Hd.d[k], f = Math.min(1, Math.max(0, dNow / (Rr ? Rr.len : Hd.len)));
        for (const [o, sv] of [[PR, prof], [LO, laySvg]]) {
          if (!o || !sv) continue; const q = o.at(f), clip = sv.querySelector('.clip');
          sv.querySelector('.pt').setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')');
          if (clip) clip.setAttribute('width', (q[0] + 4).toFixed(1)); else sv.querySelector('.done').setAttribute('stroke-dasharray', f.toFixed(4) + ' 1');   // (the profile: up to the point's x; the outline: a share of its length, as its point goes)
        }
        if (dNow !== lastD) { lastD = dNow; for (const m of Hd.marks) for (const g of el.querySelectorAll('.lm[data-n="' + CSS.escape(m[0]) + '"]')) g.classList.toggle('on', dNow >= m[5] - 40); }
      }
    };
    const step = () => {
      if (done) return;
      if (!el.isConnected) { stopAll(); return; }   // (the intro taken away under it: everything stops)
      for (const [o, k1, k2] of [[A, 'm', 'mt'], [Rt, 'r', 'rt']]) if (o) { vol[k1] += (vol[k2] - vol[k1]) * 0.08; o.set(vol[k1]); }
      if (A && mAt > 0 && !A.a.__go && performance.now() >= mAt) startMusic(0);
      if (A && A.a.__go && !A.a.__wait && shots && !v.paused && v.readyState >= 3 && v.currentTime > 0.2) {   // (the music kept to the video: its drop where the helicopter levels out)
        const want = v.currentTime + MUSIC_DROP - MUSIC_LEVEL; if (Math.abs(A.a.currentTime - want) > 0.25 && want < A.a.duration - 0.1) try { A.a.currentTime = want; } catch (_) { /* seeking not ready */ }
      }
      layoutPins();
      ixRaf = requestAnimationFrame(step);
    };
    // the places' pins (the helicopter's camera comes with its flight's data)
    const begin = (H) => {
      if (done) return; Hd = H;
      if (Hd && Hd.marks) for (const m of Hd.marks) { const e = document.createElement('div'); e.className = 'ixpin'; e.innerHTML = '<span><b>' + esc(m[0]) + '</b>' + (m[1] ? '<small>' + esc(m[1]) + '</small>' : '') + '</span><i></i>'; pins.appendChild(e); pinEls.push(e); }
      if (globe) {
        const title = (id) => { const x = id && trackById(id); return x ? x.name : undefined; };
        let start = null, fromRoute = null, fromFlags = null;
        if (from && mapEl) {
          start = mapStart(from, view0 || fitIntroMap(mapEl));
          const Rf = RT[from], Mf = D.routeMaps[from] || {}, route = Rf.top.route; fromRoute = route.filter((p, i) => i % 2 === 0 || i === route.length - 1).map(p => { const c = mapLL(from, p[0], p[1]); return [c.lat, c.lon]; });
          const a = mapLL(from, route[0][0], route[0][1]), b = mapLL(from, route[route.length - 1][0], route[route.length - 1][1]), Al = Mf.alt, rf = trackById(from).group === 'rally';
          const own = (name, sub, fin, cls) => '<svg class="jmk" width="1" height="1" aria-hidden="true">' + mark(0, 0, name, sub, fin, cls).replace('translate(0 0)', 'scale(0.5)') + '</svg>';   // (as the map draws them: half size on the screen)
          fromFlags = Rf.open ? [{ lat: a.lat, lon: a.lon, html: own(Mf.start || 'Start', Al ? num(Al[0]) + ' m' : rf ? 'SS start' : '', false, 's') }, { lat: b.lat, lon: b.lon, html: own(Mf.finish || 'Finish', Al ? num(Al[1]) + ' m' : '', true, 'f'), fin: true }]
            : [{ lat: a.lat, lon: a.lon, html: own('Start · finish', '', false, 's') }];
        }
        J = Journey.play(box, { from, to: t.id, heli: Hd, video: v, start, fromRoute, fromFlags, mapEl, fromTitle: title(from), toTitle: t.name, credit: D.creditLine,
          onSummit: showSummit, onHandover: startShots, debug: window.__ixJDebug,
          onStart: (c) => { globeRan = true; const at = c.total + MUSIC_LEVEL - MUSIC_DROP; if (at <= 0) startMusic(-at); else mAt = performance.now() + at * 1000; } });
        J.done.then((why) => { pinsOn = true; if (why === 'nogl') { if (mapEl) mapEl.remove(); startShots(); } });
      } else startShots();
    };
    const stopAll = () => { if (!done) quit(); for (const o of [A, Rt]) if (o) { o.a.__held = false; o.free(); } if (ixLive && ixLive.stop === stopAll) ixLive = null; };
    heliData(t.id).then(begin);
    ixRaf = requestAnimationFrame(step);
    ixLive = { A, Rt, stop: stopAll }; window.__ixDebug = { A: A && A.a, Rt: Rt && Rt.a, v, get J() { return J; }, get Hd() { return Hd; } };   // (for the mockup's own checks)
    $('.ix-skip', el).focus({ preventScroll: true });
  }
  // the intro's sounds: each through Web Audio with its own gain (iPhones ignore an element's volume), else the element's volume; faded out
  // over sec seconds (Skip, the end: stopped by a timer too, so also in a hidden tab), stopped at once when another intro or the menu
  // takes over (ixStop: the whole intro, its video and globe too)
  let ixLive = null, actx = null;
  const pool = {};   // (sounds made in the tap itself, where a phone lets sound start: kept for the intro that follows the loading)
  function make(url, loop) {
    const a = new Audio(url); a.preload = 'auto'; a.loop = !!loop; let g = null, src = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { actx = actx || new AC(); src = actx.createMediaElementSource(a); g = actx.createGain(); g.gain.value = 0; src.connect(g); g.connect(actx.destination); }
    } catch (_) { g = null; src = null; }
    if (!g) a.volume = 0;
    // (free: once the intro's sound is over, its nodes off the context and the file let go; the context held each element and its
    // nodes for good before, two more each intro: the 22. 11. review)
    let gone = false;
    const free = () => { if (gone) return; gone = true; a.pause(); try { if (src) src.disconnect(); if (g) g.disconnect(); } catch (_) { /* already off */ }
      src = null; a.removeAttribute('src'); try { a.load(); } catch (_) { /* nothing loaded */ } };
    return { a, free, get gone() { return gone; }, set(v) { v = Math.max(0, Math.min(1, v)); if (gone) return; if (g) g.gain.value = v; else a.volume = v; }, get() { return gone ? 0 : g ? g.gain.value : a.volume; } };
  }
  function voice(url, loop) { const k = url + (loop ? '#l' : ''), o = pool[k]; if (o) { delete pool[k]; return o; } return make(url, loop); }
  function warm(url, loop) {   // in the tap: made, started silent and stopped at once
    const k = url + (loop ? '#l' : ''); if (pool[k]) return;
    const o = pool[k] = make(url, loop); if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    const p = o.a.play(); if (p && p.then) p.then(() => { if (!o.a.__go) o.a.pause(); }).catch(() => {});
  }
  function ixFade(o, sec) {
    if (!o) return; if (o.a.paused) { o.a.__held = false; o.free(); return; }   // (held in a hidden tab, or never started: it stays silent)
    const v0 = o.get(), t0 = performance.now(), stop = () => { o.a.__held = false; o.free(); };
    const f = () => { const k = (performance.now() - t0) / 1000 / sec; if (k >= 1 || o.a.paused) return; o.set(v0 * (1 - k)); requestAnimationFrame(f); };
    requestAnimationFrame(f); setTimeout(stop, sec * 1000 + 30);
  }
  function ixStop() { if (!ixLive) return; const L = ixLive; ixLive = null; L.stop(); }
  document.addEventListener('visibilitychange', () => {   // (a hidden tab: the intro's sounds wait, its frames being stopped)
    if (!ixLive) return;
    for (const o of [ixLive.A, ixLive.Rt]) if (o) { if (document.hidden) { if (!o.a.paused) { o.a.pause(); o.a.__held = true; } } else if (o.a.__held) { o.a.__held = false; const p = o.a.play(); if (p && p.catch) p.catch(() => {}); } }
  });


  /* ---------------- the choices: what the menu shows and the game's own settings are one thing ---------------- */
  // the track shown is the game's track too (S.track), and the mode its mode (S.mode) where the track has ways to be driven
  function select() {
    const t = curTrack(); if (!t) return;
    G.select(t.id, GAME_MODE[way(t)]);
  }
  // entering the track step in a mode: on the game's own track if it can be driven in it, else the first track there is
  function enterTrack() {
    if (nuOn && !TRACKS().length) nuOn = false;   // (no hidden track in the mode: the real ones)
    const cur = gameTrack();
    const L = TRACKS(), i = cur ? L.indexOf(cur) : -1;
    trackIdx = i >= 0 ? i : 0;
    select();
  }
  function warmFor(t) {   // the intro's sounds, started silent in the tap itself
    if (setting('intro') === 2 || !RT[t.id] || !hasFlight(t.id) || setting('sound') !== 0) return;
    const mus = XI[t.id] && XI[t.id].music; if (mus) warm('assets/music/' + mus + '.mp3'); warm('assets/music/rotor.mp3', true);
  }

  function back() {
    if (dolOpen()) { DO().back(); return; }
    if (zemOpen()) { ZE().back(); return; }
    if (izOpen()) { IZ().back(); return; }
    if (sheet) { sheet = null; render(true); return; }
    if (screen === 'track') { screen = 'title'; titleSub = null; nuOn = false; render(); return; }   // (back to the title: the modes are behind NEUPORABNO, the user, 14. 12. 2026)
    if (titleSub) { titleSub = null; render(true); }
  }
  function act(a, el) {
    const [k, v, w] = a.split(':');
    if (rg && k !== 'track') ringStop();   // (another action in a turn: on the track it was going to)
    switch (k) {
      case 'back': back(); break;
      case 'single': nuOn = false; mode = 'race'; enterTrack(); screen = 'track'; cam = CAM_OPEN || G.S.menuCam; render(); break;   // (Single race: straight to Circuit race's tracks, no modes' window; the user, 14. 12. 2026)
      case 'modes': if (izOpen()) { IZ().nazaj.clear(); IZ().close(true); } titleSub = 'single'; render(true); break;   // (behind NEUPORABNO: Single race's eight modes in the main menu's own frame, as before)
      case 'career': titleSub = 'career'; render(true); break;
      case 'tsub': titleSub = v || null; render(true); break;
      case 'mode': mode = v; enterTrack(); screen = 'track'; cam = CAM_OPEN || G.S.menuCam; render(); break;   // (a tap on a mode goes straight to its tracks)
      case 'cam': cam = +v; G.setOption('menuCam', cam); render(true); break;
      case 'ftab': fwTab = v === 'w' ? 'w' : 'f'; render(true); break;   // (the Friends view's tabs: Friends, World)
      case 'world-join': if (G.worldJoin && G.worldJoin(true)) render(true); break;   // (the consent given on the World tab: the game joins, asks for the nickname)
      case 'send-times': if (G.sendTimes) G.sendTimes(); break;   // (the Friends view: the player's times to friends as a link, the game's Lestvica prijateljev)
      case 'track': {   // (on its side the carousel turns, then the screen is the new track's: ringLand)
        const n = TRACKS().length; if (!n) break;
        if (ringOn()) { ringSpin(+v); break; }
        ringStop(); trackGo(Math.sign(+v), ((trackIdx + +v) % n + n) % n); break;
      }
      case 'weather': { const at = ringOn() ? wxRects() : null, ic = app.querySelector('#track-stage .wxv > [data-act="weather:' + v + '"] svg'); wxTap = ic ? ic.getBoundingClientRect() : null; setWeather(v); render(true); if (at) wxSlide(at); break; }   // (Snow: the winter, js/menu.js setWeather)
      case 'more-options': sheet = optionsSheet; render(true); break;
      case 'opt': {
        if (v === 'pkRoad') G.setPkRoad(w); else G.setOption(v, w);
        render(true); break;
      }
      case 'izbor': izbor(); break;
      case 'zemlja': zemlja(); break;   // (the globe in the head: the Earth, js/menu-zemlja.js)   // (the flag in the row, the country's sign: the quick list, js/menu-izbor.js)
      case 'garage': carFrom = true; G.act('menu-garage'); break;   // (the garage, garaza.html; its back and its Izberi progo: this step again, game.js garageBack)
      case 'credits': sheet = creditsSheet; render(true); break;
      case 'kpot': if (dolina()) break; kStage = 0; sheet = karieraSheet; render(true); break;   // (the career's path: the valley, else the hub, js/kariera.js)
      case 'kkrog': case 'kcesta': kkKat = k === 'kcesta' ? 'cesta' : 'krog'; kkSel = v || null; kkTab = 'info'; sheet = krogSheet; render(true); break;   // (CIRCUIT, OPEN ROADS)
      case 'kkatlas': kkSel = null; sheet = null; if (!dolina()) render(true); break;   // (‹ of CIRCUIT and OPEN ROADS: the career's map; without it the title)
      case 'kkev': kkSel = v || null; if (v && G.karieraVreme) G.karieraVreme(v); kkTab = 'info'; render(true); { const l = $('.sheet.krog', app); if (l) l.scrollTop = 0; } break;
      case 'kkcar': kkIdx = v === 'm' ? kkIdx - 1 : v === 'p' ? kkIdx + 1 : +v || 0; kkCarPos(); break;   // (the carousel lying: no new render)
      case 'kkav': { const L = kkAvL(); if (!L.length) break; kkAv = ((kkAv + (v === 'm' ? -1 : 1)) % L.length + L.length) % L.length; kkAvSet(L[kkAv]); break; }   // (the picker's arrows: the car chosen at once, its own colour)
      case 'kkcol': { const L = kkAvL(), c = L[kkAv]; if (c) kkAvSet(c, +v); break; }
      case 'kktab': kkTab = v === 'proge' ? 'proge' : 'info'; render(true); break;
      case 'kktest': if (G.karieraTest && G.karieraTest()) { kkSel = null; render(true); } break;   // (the capsule at 0 %: the TEST career, its own save; a reload brings the real one back)
      case 'kksola': kkSel = null; sheet = null; render(true); if (dolina() && window.MenuAtlas && MenuAtlas.blizu) MenuAtlas.blizu('school'); break;   // (the banner's TO SCHOOL: the map's SCHOOL list)
      case 'kkgo': { const kv = kkV(), e = kv && kv.dogodki.find(x => x.id === v); if (!e || kkZap()) break;   // (before SCHOOL: no race)
        if (e.stanje !== 'zaklenjen' && kAvOdpri(v, e.kind === 'pokal' ? 4 : e.vrsta === 'tt' ? 1 : 2, null)) break;
        if (G.karieraStart(v)) { sheet = null; render(true); } break; }
      case 'kav-t': { const S0 = kAv && kAv.sel; if (!S0) break; const i = S0.indexOf(v);   // (the picker: a tap picks or drops; one car: the tap swaps it)
        if (i >= 0) S0.splice(i, 1); else if (S0.length < kAv.n) S0.push(v); else if (kAv.n === 1) S0[0] = v; render(true); break; }
      case 'kav-go': if (kAv && kAv.sel.length && G.karieraStart(kAv.id, undefined, kAv.sel.slice())) { kAv = null; sheet = null; render(true); } break;
      case 'kav-x': if (kAv) { sheet = kAv.ret; kAv = null; render(true); } break;   // (locked: the game's toast says why)
      case 'kstage': kStage = +v || 0; render(true); { const l = $('.sheet.kpot', app); if (l) l.scrollTop = 0; } break;
      case 'kcup': if (el.getAttribute('aria-disabled') === 'true') { G.karieraStart(v); break; }
        { const kr = G.kariera && G.kariera(), r = kr && (kr.razredi || []).find(x => x.id === v); if (r && kAvOdpri(v, 4, r.cat)) break; }
        if (G.karieraStart(v)) { sheet = null; render(true); } break;   // (locked: the game's toast says why; started: the race)
      case 'riv': case 'tw': tw = k === 'riv' ? 'riv' : v; if (tw === 'riv' && !rivOf((curTrack() || {}).def || {})) break; sheet = twSheet; render(true); break;   // (the row's cells: their windows; Opponents: how many, 0..100)
      case 'diff-next': G.setOption('difficulty', ((G.S.difficulty | 0) + 1) % 4); render(true); break;
      case 'rmode-next': rowNext(); break;
      case 'rate': { const t = curTrack(); if (t && t.rec[1] !== '—') { rateSet(t.id, +v); render(true); } break; }
      case 'btab': btab = v; render(true); break;
      case 'riv-n': rivSet(+v); break;
      case 'dark-tip': sheet = darkSheet; render(true); break;
      case 'dark-never': try { localStorage.setItem('tdgp-darktip', 'off'); } catch (_) { /* private mode: it shows again next time */ } sheet = null; render(true); break;
      case 'chrome': location.href = chromeUrl(); break;
      case 'nu': nuSheet(); break;   // NEUPORABNO: what does not go into version 1.0 (nuSheet)
      case 'newver': if (izOpen()) { IZ().nazaj.clear(); IZ().close(true); } G.newVer(); break;   // NEW VERSION · TEST 1 (behind NEUPORABNO): straight to driving the new map (js/game.js nvStart), no menu after it
      case 'close-sheet': { const r = $('.sheet.riv .rslide', app); if (r && +r.value !== G.rivals((curTrack() || {}).def || {})) rivSet(+r.value); sheet = null; render(true); break; }   // (the opponents' slider not let go yet: its number kept)
      case 'game': if (izOpen()) { IZ().nazaj.clear(); IZ().close(true); } G.act(v, el); break;   // (a screen of the game itself: Settings, Leaderboard, Multiplayer, the career's; behind NEUPORABNO the missions, the cups)
      case 'race-single': {
        const t = curTrack(); if (!t) break;
        const mode = way(t); select(); const wet = G.rollWet(); if (!weekendOn(t, mode)) warmFor(t);
        G.launch((gameStart) => {   // (the track is loaded: the intro over it, then the game's own start)
          if (screen !== 'track' || !app.isConnected) { gameStart(); return; }
          beforeRace({ kind: 'single', mode, track: t, trial: mode === 'trial', wet }, () => { G.setLast(t.id); gameStart(); });
        });
        break;
      }
      default: break;
    }
  }
  // the game's gamepad on the menu (game.js padFrame: the highlight and A are the game's, over the buttons of this shadow root): where it looks
  // (the intro, else an open sheet, else the screen), and the keys that are the menu's own: B back, Start on, LB and RB the track; in the
  // intro any of A, B and Start skips it
  const padRoot = () => app ? $('.intro', app) || (dolOpen() && DO().root && DO().root()) || (zemOpen() && ZE().root()) || (izOpen() && IZ().sheet()) || $('.sheet-bg', app) || app : null;
  function padKey(k) {
    if (!app || !G || !G.visible()) return false;
    const wk = $('.intro.wk', app);   // (the race weekend: B back to the tracks, Start the button's choice, A the highlighted button)
    if (wk) { if (k === 'b' || k === 'start') { G.click(); wk.__wk[k === 'b' ? 'back' : 'go'](); return true; } if ((k === 'lb' || k === 'rb') && wk.__wk.side) { G.click(); wk.__wk.side(k === 'lb' ? 'cop' : 'run'); return true; } return false; }
    if ($('.intro', app)) { if (k === 'a' || k === 'b' || k === 'start') { const sk = $('.intro [data-ix="skip"]', app); if (sk) sk.click(); } return true; }
    if (k === 'b') { G.click(); back(); return true; }
    if (izOpen() || zemOpen() || dolOpen()) return k === 'lb' || k === 'rb' || k === 'start' || k === 'x' || k === 'y';   // (the quick list, the Earth: A and the d-pad in it)
    if (sheet) return false;
    if (screen === 'track' && (k === 'lb' || k === 'rb')) { G.click(); act('track:' + (k === 'lb' ? -1 : 1)); return true; }
    if (k === 'start') {
      const go = screen === 'track' ? 'race-single' : titleSub === 'single' ? 'mode:' + mode : titleSub ? '' : 'single';
      if (go) { G.click(); act(go); }
      return true;
    }
    return false;
  }
  function bind() {
    document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);   // (the corner icon: on / off)
    app.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
      if (performance.now() - noTap < 400) return;   // (the end of a swipe)
      if ($('.intro', app) && !el.closest('.intro')) return;   // (nothing under the intro: a key on a button behind it)
      if (el.classList.contains('sheet-bg') && e.target !== el) return;   // clicks inside the sheet do not close it
      if (!el.dataset.act.startsWith('game:')) G.click();   // (the game clicks for its own actions)
      act(el.dataset.act, el);
    });
    document.addEventListener('keydown', (e) => {
      if (!G || !G.visible()) return;
      const wk = $('.intro.wk', app); if (wk) { if (e.key === 'Escape') { e.preventDefault(); wk.__wk.back(); } return; }   // (Esc: the race weekend back to the tracks)
      if ($('.intro', app)) { if (e.key === 'Escape') { e.preventDefault(); const sk = $('.intro [data-ix="skip"]', app); if (sk) sk.click(); } return; }   // (Esc skips the intro)
      if (e.key === 'Escape') { if (dolOpen() || zemOpen() || izOpen() || sheet || screen === 'track' || titleSub) { e.preventDefault(); back(); } }
      if (screen === 'track' && !sheet && !izOpen() && !zemOpen() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) act('track:' + (e.key === 'ArrowLeft' ? -1 : 1));
    });
    window.addEventListener('resize', () => wx.resize());
    // the opponents' slider: the number follows it, the setting when it is let go (and on Done: rivSheet)
    app.addEventListener('input', (e) => { if (e.target.classList && e.target.classList.contains('rslide')) rivPaint(+e.target.value); });
    app.addEventListener('change', (e) => { if (e.target.classList && e.target.classList.contains('rslide')) rivSet(+e.target.value); });
    // its own keys (the arrows, Home, End, Page Up and Down) stay with it: the game takes the arrows on the window for driving (js/input.js),
    // where an element of this shadow root is not an input
    app.addEventListener('keydown', (e) => { if (e.target.classList && e.target.classList.contains('rslide') && /^(Arrow|Home$|End$|Page)/.test(e.key)) e.stopPropagation(); });
    // a finger across the picture changes the track: on its side the carousel's cards follow it (302 of the drawing's px a place) and a long
    // enough swipe turns it on from there, else they go back; upright the picture follows it a little (0.35 of the way) and a long enough
    // swipe goes to the next track, else it slides back (200 ms). The tap a swipe ends with is not a tap (400 ms)
    let sw = null;
    app.addEventListener('pointerdown', (e) => {
      if (sw || screen !== 'track' || sheet || e.button > 0 || $('.intro', app) || izOpen() || zemOpen() || rg) return;
      const land = isLand(), on = land ? e.target.closest('#s-track .rcard, #track-stage') : e.target.closest('#track-stage .dio');
      if (on && TRACKS().length > 1) sw = { x: e.clientX, y: e.clientY, id: e.pointerId, land, on, moved: false, p: 0 };
    });
    const swEnd = (e, up) => {
      if (!sw || e.pointerId !== sw.id) return;
      const s = sw, dx = e.clientX - s.x, dy = e.clientY - s.y, far = up && Math.abs(dx) > (s.land ? Math.max(40, 56 * ringK) : 56) && Math.abs(dx) > Math.abs(dy) * 1.4;
      sw = null; if (!s.moved) return;
      noTap = performance.now();
      if (s.land) { if (!rg || !rg.drag) return; if (far) ringSpin(dx < 0 ? 1 : -1, s.p); else ringTurn(0, s.p, null); return; }
      const d = s.on;
      if (far && d.isConnected) { act('track:' + (dx < 0 ? 1 : -1)); return; }
      d.style.transition = 'transform .2s ease-out'; d.style.transform = '';
      d.addEventListener('transitionend', () => { d.style.transition = ''; }, { once: true });
    };
    window.addEventListener('pointermove', (e) => {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (!sw.moved) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) sw = null; return; }   // (up or down: not a swipe)
        if (sw.land && rg) { sw = null; return; }
        sw.moved = true; if (sw.land) rg = { drag: true, p: 0, raf: 0 };
        try { sw.on.setPointerCapture(e.pointerId); } catch (_) { /* (the pointer gone already) */ }
      }
      if (sw.land) { if (!rg || !rg.drag) { sw = null; return; } sw.p = rg.p = Math.max(-1.2, Math.min(1.2, -dx / (302 * ringK))) || 1e-6; ringTo(sw.p); }
      else sw.on.style.transform = 'translateX(' + (dx * 0.35).toFixed(1) + 'px)';
    });
    window.addEventListener('pointerup', (e) => swEnd(e, true));
    window.addEventListener('pointercancel', (e) => swEnd(e, false));
  }
  let noTap = 0;   // (when a swipe let go: the click it ends with is not a tap)

  /* ---------------- the game's side ---------------- */
  let ready = false, want = null, carFrom = false;
  const flush = () => { if (!ready || !want) return; const n = want; want = null; show(n); };
  function show(name) { try { showNow(name); } catch (e) { fail(e); } }
  function showNow(name) {
    if (!ready) { want = name; return; }
    if (izOpen()) IZ().close(true);
    if (zemOpen()) ZE().close(true);
    if (dolOpen()) dolShut();
    const izid = G.karieraIzid ? G.karieraIzid() : null;   // (after an event's race: back in the valley with its result)
    if (izid && dolCan()) name = 'title';
    if (carFrom && name === 'title' && screen === 'track') name = 'track';   // (Back from the car screen: the step it was opened from)
    carFrom = false;
    if (name === 'title') {
      screen = 'title'; titleSub = null; sheet = null; nuOn = false;
      if (!darkTold() && forcedDark() && !darkTipOff()) { setDarkTold(true); sheet = darkSheet; }   // (once a visit, the first time the title is up)
    }
    else {
      const c0 = trackById(G.baseId(G.S.track)); nuOn = hidden(c0);   // (a race behind NEUPORABNO: back on its list)
      const cur = gameTrack();
      screen = 'track'; sheet = null;
      if (cur && TRACKS().includes(cur)) trackIdx = TRACKS().indexOf(cur); else enterTrack();
    }
    cam = G.S.menuCam || 1;   // (back on the track step: the camera it had)
    if (izid && name === 'title' && dolCan()) { titleSub = 'career'; sheet = null; }
    render();
    if (izid && name === 'title') dolina(izid);
  }
  function hide() {   // another screen of the game is up: the menu's moving things rest (a show still waiting for the style: dropped)
    want = null;
    if (!app) return;
    wx.detach(); if (MV()) MV().off(); cancelAnimationFrame(flyRaf); cancelAnimationFrame(mapRaf); cancelAnimationFrame(graphRaf); clearTimeout(preT); if (window.MenuCar) MenuCar.detach();
    if (rg) { cancelAnimationFrame(rg.raf); rg = null; } if (ringGone) { clearTimeout(ringGoneT); ringGone.remove(); ringGone = null; } arriveDone();   // (the carousel: drawn anew when the menu is up again)
    if (izOpen()) IZ().close(true);   // (the quick list and its steps in the history gone)
    if (zemOpen()) ZE().close(true);   // (the Earth too)
    if (dolOpen()) dolShut();   // (the career's valley too)
    rested = null; globe.reset();
    if (sheet === darkSheet) setDarkTold(false);   // (hidden at once, e.g. a friend's challenge over the title: told the next time the title is up)
    for (const v of app.querySelectorAll('video')) { v.pause(); v.__stop = 1; }   // (a flyover still loading: not played under the game later)
    shown = '';
  }
  // the menu could not start (its style did not load, or something in it failed): the game's old title and track screens take over, so there
  // is always a menu to play from
  function fail(e) {
    ready = false; want = null;
    try { console.error('the new menu failed, the old one takes over:', e && e.message ? e.message : e); } catch (_) { /* no console */ }
    if (G && G.fallback) G.fallback();
  }
  // the menu's CSS: index.html's own link (#menu-css: fetched with the page, never on) linked again in the shadow root, the same file
  // from the browser's memory, not fetched a second time (docs/hitro-nalaganje.md step 2; its rules copied as text, cssText, would lose
  // a font: shorthand with var() and a longhand after it); no link, or the file not given that way, fetched into a <style> as before
  async function menuCss(root) {
    const l = document.getElementById('menu-css');
    if (l) {
      const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = l.href;
      if (await new Promise(ok => { k.onload = () => ok(true); k.onerror = () => ok(false); root.insertBefore(k, app); })) return;
      k.remove();
    }
    const r = await fetch(l ? l.href : 'css/menu.css');
    if (!r.ok) throw new Error('css/menu.css: ' + r.status);
    const st = document.createElement('style'); st.textContent = await r.text(); root.insertBefore(st, app);
  }
  async function init(bridge) {
    G = bridge;
    try {
      mode = MENU_MODE[G.S.mode] || 'race'; hillRace = mode === 'race' && G.baseId(G.S.track) === 'pikes';   // (Pikes Peak left in its race)
      host = document.getElementById('menu-host'); const root = host.attachShadow({ mode: 'open' });
      app = document.createElement('div'); app.id = 'mn'; root.appendChild(app);
      buildTracks(); bind();
      await menuCss(root);
      if (window.Sence) Sence.root(root);   // (js/sence.js: the colours past Samsung's forced dark)
      ready = true; flush();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitWhere(); signOn(); });   // (the place's name and the sign's measured again in their own fonts)
    } catch (e) { fail(e); }
  }
  function refresh() { if (ready && G && G.visible() && app && !$('.intro', app) && !sheet && !izOpen() && !zemOpen()) render(true); }   // (a challenge arrived, the install offer came: the title shows it)
  // the menu hides the whole screen (game.js frame(): the demo behind it unseen, not drawn): the track step (its own background; the title
  // is see-through, the game's scene behind it, css/menu.css #s-title) on a phone either way up; a tablet held upright has the menu as a
  // column in the middle (#mn, 432 px), the game's demo seen at its sides
  const COLUMN = window.matchMedia ? matchMedia('(min-width: 640px) and (orientation: portrait)') : null;
  const covers = () => ready && !!app && shown === 'track' && !(COLUMN && COLUMN.matches);
  // fromTrack: the garage was opened from the track step (game.js garageOpen keeps it for the way back: garageBack, straight to this step)
  window.Menu = { init, show, hide, refresh, covers, padRoot, padKey, get ready() { return ready; }, beforeRace, get fromTrack() { return carFrom; }, debug: () => ({ screen, titleSub, mode, trackIdx, cam, nu: nuOn, tracks: TR.map(t => t.id), list: TRACKS().map(t => t.id), chrome: chromeUrl(), globe: globe.state(), ring: { on: isLand(), turning: !!(rg && !rg.drag), held: !!(rg && rg.drag), p: rg ? +rg.p.toFixed(3) : 0, k: +ringK.toFixed(4), fading: !!ringGone }, arrive: arrive.length, run: { id: run.id, t: runNow(), on: run.on } }) };
})();
