/* The Earth of the track step (js/menu.js: a tap on the globe in the head; the mockup's maketa-menija/izbira-proge/zemlja.js, ported).
   It grows out of the globe over the whole screen: the Earth in 3D (three.js r128, js/vendor/three.r128.min.js; the Blue Marble,
   assets/geo/earth.webp), turned to the track shown, all of it in daylight; the moon under the zoom shows the night where it is now
   (sun(): darker and bluer; the head's globe too; remembered: localStorage tdgp-zemlja-noc; the user's wish of 8. 11. 2026). Drag to
   turn it (north stays up, it glides on a little when let go), pinch, the wheel or + and − to come closer, the target to go back to the
   track shown; the arrow keys turn it too. The countries with tracks in the mode (the real ones and those awaiting the choice, as the quick list's flags;
   the test tracks are not on it) are in their tracks' kind's colour, VRSTE, with a white rim (their outlines: GEO.outlines, MENU.globe.outlines), each track a pin in the colour of the
   player's progress (gold, silver, bronze, a tick's green, NEW dark with a light rim), the track shown white and pulsing three times. The
   countries are named (flag, name, on the country's middle) from afar and close in; only the chosen country shows its tracks instead: their
   pins and names (place, length), none over another. A tap on a country or its name colours it and turns the Earth to it, closer; a tap on a
   place's name or pin goes straight to the track step with that track shown, no card on the Earth (the user's of 30. 12. 2026); a tap on the
   sea: no country chosen. Back (the phone's: the history, one with the quick list's; Esc; the pad's B): no country chosen, then the Earth closed.
   Five buttons at the top right, one per colour (GUMBI), choose which tracks are shown: all at first (each opening), one always stays on; a
   country without a track shown is neither coloured nor named nor tapped, the line under WORLD counts what is shown.
   The battery: it draws only while something moves (a flight, a drag, the glide, the zoom easing, a name fading), the
   screen under it rests while it covers it (o.rest, o.wake); a weak phone (navigator.deviceMemory <= 4 or a texture limit under 4096)
   gets the half-size picture (assets/geo/earth2k.webp); at most 2 pixels per point.
   MenuZemlja.open(o): as MenuIzbor.open (o.root, o.cur, o.list, o.prog, o.pick, o.buzz, o.click) and o.from
   (the globe's element, or a function giving it: the Earth grows out of it and goes back into it), o.rest() and o.wake() (the screen under it stops, then moves
   again), o.fail() (no WebGL for it: the quick list instead). close(now), back(), isOpen(), root() (the gamepad's part of the screen),
   depth() (its steps in the history), sun(t) (where the Sun is overhead: [lat, lon]; the head's globe too), night() (the night shown:
   the moon on), _R() (for the tests) */
window.MenuZemlja = (function () {
  'use strict';
  const D = Math.PI / 180, DMIN = 1.5, DMAX = 5.4, DFAR = 3.7;
  // the camera's angle: standing 60° (from afar the Earth as wide as the screen), lying narrower (from afar as high as nine tenths of it)
  const FOV_UP = 60, FOV_SIDE = 2 * Math.atan(0.5 / (0.45 * Math.sqrt(DFAR * DFAR - 1))) / (Math.PI / 180);
  // the kind of each track (the user's of 26. 11. 2026): the colour of its country here and of the chosen card's frame (css/menu.css .v-*); a new track goes to one of the five
  const VRSTE = {
    dirkalisce: 'aguascalientes batangas bathurst bikernieki buriram kagerod kildare lombok lusail montreal nring pembrey quezaltepeque rbring riohondo rio sakhir sepang silkeborg sosnova spa suzuka tuzla zandvoort jezero toskana monaco london zurich hiva livorno',
    sneg: 'koli medeu caracoles ouninpohja balea gudauri envalira',   // (envalira: a ring of ice in every season)
    mivka: 'hafit dades eljem ghoufi isalo',
    nevarne: 'killar mapileng tapini katu tianmen isuna',
    trava: 'vrsic izoard kotor sacalobra santoantao rastro llogara ella canaries portomoniz kanaba ngorongoro krasnahorka ujarras sogeri cusco savusavu chapman vaoala mombasa koror portobelo luanda pikes pikesg hakone seoul',
  }, VR = {};
  for (const k in VRSTE) for (const id of VRSTE[k].split(' ')) VR[id] = k;
  const vrsta = (id) => VR[id] || 'trava', VC = { dirkalisce: '30, 150, 255', sneg: '255, 255, 255', trava: '40, 200, 80', mivka: '255, 205, 40', nevarne: '8, 8, 8' };
  // a country's kind: most of its tracks' (a tie: dangerous, snow, sand, circuit, grass)
  const ORD = ['nevarne', 'sneg', 'mivka', 'dirkalisce', 'trava'];
  // the buttons at the top right (the user's of 31. 12. 2026): one per colour, which tracks the Earth shows; the fifth, of 1. 1. 2027 (P29):
  // the dark (dangerous) roads, until then with the green ones. [kind, its name for a screen reader and the mouse in English and in Slovenian, its tracks' kinds]
  const GUMBI = [['dirkalisce', 'Circuits', 'Dirkališča', ['dirkalisce']], ['trava', 'Grass', 'Trava', ['trava']], ['mivka', 'Sand', 'Mivka', ['mivka']], ['sneg', 'Snow', 'Sneg', ['sneg']], ['nevarne', 'Dark roads', 'Temne ceste', ['nevarne']]];
  function vrstaC(ids) { const n = {}; for (const id of ids) n[vrsta(id)] = (n[vrsta(id)] || 0) + 1; return ORD.reduce((a, k) => (n[k] || 0) > (n[a] || 0) ? k : a, ORD[0]); }
  const calmQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, calm = () => !!(calmQ && calmQ.matches);   // (asked each time: the setting may change)
  const I = {
    back: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    night: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    dirkalisce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 19a4 4 0 0 1-4-4V9a4 4 0 0 1 8 0v2a2.5 2.5 0 0 0 5 0V8.5a2.5 2.5 0 0 1 5 0V15a4 4 0 0 1-4 4Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    trava: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11M12 21C12 14 8.5 9.5 3.5 8.5 3.5 15 6.5 20 12 21ZM12 21c0-8 3.5-13.5 8.5-15C21 13.5 18 19.5 12 21Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    mivka: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="17" cy="6.5" r="2.6" fill="currentColor"/><path d="M2.5 19.5C6 12 9.5 10.5 12 13.5s5 3.5 9.5 6ZM12 13.5c-2 2-2 4-1 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    sneg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25l-16.4 9.5M9.5 4.2 12 6.5l2.5-2.3M9.5 19.8 12 17.5l2.5 2.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    nevarne: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21.5C7 16.5 18 17.5 18 13S6.5 12 6.5 8 12 5.5 15 2.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',   // (a winding mountain road)
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="12" r="2.2" fill="#ffc629"/><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // where the Sun is overhead now ([lat, lon]): its declination and the time of day in UTC with the equation of time (NOAA's approximation, ~0.5°)
  function sun(t) {
    t = t || new Date();
    const h = t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600, doy = (t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 | 0;
    const g = 2 * Math.PI / 365 * (doy + (h - 12) / 24), c1 = Math.cos(g), s1 = Math.sin(g), c2 = Math.cos(2 * g), s2 = Math.sin(2 * g);
    const dec = 0.006918 - 0.399912 * c1 + 0.070257 * s1 - 0.006758 * c2 + 0.000907 * s2 - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const eq = 229.18 * (0.000075 + 0.001868 * c1 - 0.032077 * s1 - 0.014615 * c2 - 0.040849 * s2);   // (minutes)
    return [dec / D, ((-15 * (h - 12 + eq / 60)) % 360 + 540) % 360 - 180];
  }

  let o = null, el = null, R = null, K = null, img = null, W = 412, H = 892, SIDE = false, FOV = FOV_UP, PX = 0, TOP = 80, UI = [], HINT = null;
  const IMGS = {};   // (the Earth's pictures, each loaded once a visit: the whole one, the half-size one for a weak phone, the small one if neither comes)
  // the night: off (all of it in daylight) until the moon is switched on; remembered (in memory too: a private window may refuse the storage)
  const NOC = 'tdgp-zemlja-noc'; let nightM = null;
  function night() { if (nightM == null) { try { nightM = localStorage.getItem(NOC) === 'on'; } catch (_) { nightM = false; } } return nightM; }
  function setNight(v) { nightM = !!v; try { if (v) localStorage.setItem(NOC, 'on'); else localStorage.removeItem(NOC); } catch (_) { /* kept in memory */ } }
  const NZ = () => window.MenuIzbor.nazaj;   // (the history of the layers: one with the quick list's)
  function picture(src) {
    if (!IMGS[src]) { const im = new Image(); im.decoding = 'async'; im.src = src; IMGS[src] = im.decode().then(() => im, () => { delete IMGS[src]; return null; }); }
    return IMGS[src];
  }
  // a place on the sphere (three's own sphere: u from 180° W, v from the north) and back
  const vec = (lat, lon) => { const p = (lon + 180) * D, t = (90 - lat) * D; return new THREE.Vector3(-Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)); };
  const ll = (v) => [Math.asin(clamp(v.y, -1, 1)) / D, wrap(Math.atan2(v.z, -v.x) / D - 180)];
  const byId = (id) => o.list.find(t => t.id === id);
  const countryOf = (id) => { const t = byId(id); return t.country || t.name; };
  const onEarth = (t) => !!t && t.lat != null && t.lon != null;   // (the test tracks leave the game before its release: not on the Earth)

  // the countries with tracks: their tracks, outlines and where the name stands (the middle of its tracks)
  function countries() {
    const by = new Map(), G = window.GEO || { outlines: {} }, M = (window.MENU && window.MENU.globe) || { outlines: {} };
    for (const t of o.list) {
      if (!onEarth(t)) continue;
      const k = t.country || t.name;
      if (!by.has(k)) by.set(k, { name: k, flag: t.flag, ids: [], all: [], rings: [].concat(G.outlines[k] || [], M.outlines[k] || []).map(unwrap) });
      by.get(k).ids.push(t.id); by.get(k).all.push(t.id);   // (all: its tracks; ids: those shown now, toggle())
    }
    // a country's name: on its middle (the largest outline's centroid, the user's of 26. 11. 2026)
    for (const c of by.values()) { let ba = 0; for (const r of c.rings) { let a = 0, x = 0, y = 0; for (let i = 0, n = r.length; i < n; i += 2) { const j = (i + 2) % n, f = r[i] * r[j + 1] - r[j] * r[i + 1]; a += f; x += (r[i] + r[j]) * f; y += (r[i + 1] + r[j + 1]) * f; } if (Math.abs(a) > ba) { ba = Math.abs(a); c.mid = [y / (3 * a), x / (3 * a)]; } } }
    for (const c of by.values()) { const v = new THREE.Vector3(); c.ids.forEach(id => { const t = byId(id); v.add(vec(t.lat, t.lon)); }); v.normalize(); c.at = v; [c.lat, c.lon] = ll(v); }
    return by;
  }
  // the kinds shown (R.on: the buttons on): each country's tracks of them; one with none of them is not there (no colour, no name, no tap)
  const isOn = (id) => GUMBI.some(g => R.on.has(g[0]) && g[3].includes(vrsta(id)));
  const shownC = () => [...R.C.values()].filter(c => c.ids.length);
  function count() { const C = shownC(); return K.tracks(C.reduce((n, c) => n + c.ids.length, 0)) + ' · ' + C.length + (C.length === 1 ? ' country' : ' countries'); }
  function toggle(k) {
    if (R.on.has(k)) { if (R.on.size === 1) return; R.on.delete(k); } else R.on.add(k);   // (the last one stays on)
    for (const c of R.C.values()) {
      c.ids = c.all.filter(isOn);
      if (!c.ids.length) continue;
      const v = new THREE.Vector3(); for (const id of c.ids) { const t = byId(id); v.add(vec(t.lat, t.lon)); } [c.lat, c.lon] = ll(v.normalize());
    }
    for (const m of R.els) if (m.c && R.C.get(m.c).ids.length) m.e.setAttribute('aria-label', m.c + ': ' + K.tracks(R.C.get(m.c).ids.length));
    for (const b of el.querySelectorAll('.zem-kind')) { const on = R.on.has(b.dataset.kind); b.setAttribute('aria-pressed', on); b.setAttribute('aria-disabled', on && R.on.size === 1); }
    el.querySelector('.zem-title small').textContent = count();
    if (R.sel && !R.C.get(R.sel).ids.length) select(null);
    paint(); kick();
  }
  // a ring of (lon, lat) with its longitudes made continuous (one across the 180th meridian goes on past it: Russia's east)
  function unwrap(ring) {
    const m = ring.length / 2, X = new Float64Array(m * 2); X[0] = ring[0]; X[1] = ring[1];
    for (let i = 1; i < m; i++) { let x = ring[i * 2]; while (x - X[i * 2 - 2] > 180) x -= 360; while (x - X[i * 2 - 2] < -180) x += 360; X[i * 2] = x; X[i * 2 + 1] = ring[i * 2 + 1]; }
    return X;
  }
  // the Earth's picture with the countries that have tracks gold, the chosen one brighter (drawn again when the choice changes)
  function paint() {
    const c = R.cv, g = c.getContext('2d'), w = c.width, h = c.height;
    if (img) g.drawImage(img, 0, 0, w, h); else { g.fillStyle = '#0d2747'; g.fillRect(0, 0, w, h); }   // (no picture came: the sea alone, the countries on it)
    const path = (rings) => {
      g.beginPath();
      for (const ring of rings) for (const off of [-w, 0, w]) {   // (a country past the picture's edge also on its other side)
        for (let n = 0; n < ring.length; n += 2) { const x = (ring[n] + 180) / 360 * w + off, y = (90 - ring[n + 1]) / 180 * h; if (n) g.lineTo(x, y); else g.moveTo(x, y); }
        g.closePath();
      }
    };
    g.lineJoin = 'round';
    for (const k of shownC()) {
      if (!k.rings.length) continue;
      const on = k.name === R.sel;
      path(k.rings);
      g.fillStyle = 'rgba(' + VC[vrstaC(k.ids)] + ', ' + (on ? .8 : .65) + ')'; g.fill('evenodd');   // (the kind's colour, the user's of 26. 11. 2026: ~65 %, a white rim)
      if (on) { g.save(); g.shadowColor = 'rgba(255, 255, 255, .9)'; g.shadowBlur = w / 700; g.lineWidth = w / 1500; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
      g.lineWidth = w / (on ? 1500 : 2200); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.stroke();
    }
    R.map.needsUpdate = true;
  }

  // the screen's size (each opening and each turn of the phone): lying (.side) the head and the columns are smaller
  function measure() {
    W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight); SIDE = W > H; FOV = SIDE ? FOV_SIDE : FOV_UP; PX = (H / 2) / Math.tan(FOV / 2 * D);
    el.classList.toggle('side', SIDE);
    const b = el.querySelector('.zem-back'), rb = b ? b.getBoundingClientRect() : null, re = el.getBoundingClientRect();
    TOP = rb && rb.height ? rb.bottom - re.top + 12 : 80;
    const box = (z) => { const r = z.getBoundingClientRect(); return [r.left - re.left, r.top - re.top, r.right - re.left, r.bottom - re.top]; };
    UI = [...el.querySelectorAll('.zem-zoom, .zem-kind')].map(box); HINT = box(el.querySelector('.zem-hint'));   // (no name under the zoom or the kinds, nor under the hint while it shows)
  }
  function build() {
    const T3 = THREE, cv = el.querySelector('canvas');
    const r = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H, false);
    const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(FOV, W / H, 0.01, 300);
    const weak = (navigator.deviceMemory || 8) <= 4 || r.capabilities.maxTextureSize < 4096, tc = document.createElement('canvas'); tc.width = weak ? 2048 : 4096; tc.height = tc.width / 2;
    const map = new T3.CanvasTexture(tc); map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); map.encoding = T3.sRGBEncoding;
    r.outputEncoding = T3.sRGBEncoding;
    const earth = new T3.Mesh(new T3.SphereGeometry(1, 128, 64), new T3.MeshPhongMaterial({ map, specular: new T3.Color(0x10161f), shininess: 30 }));
    // day and night (sun(): where the Sun is overhead now; nt: the moon on, 1): the night side darker and bluer, a soft edge between (in
    // linear light: after the sRGB output about the head's globe's 0.2, 0.24, 0.38)
    const U = { sunL: { value: new T3.Vector3(0, 0, 1) }, nt: { value: night() ? 1 : 0 } };
    earth.material.onBeforeCompile = (sh) => {
      sh.uniforms.sunL = U.sunL; sh.uniforms.nt = U.nt;
      sh.vertexShader = 'varying vec3 vLocalN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLocalN = position;');
      sh.fragmentShader = 'uniform vec3 sunL;\nuniform float nt;\nvarying vec3 vLocalN;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>',
        '{ float day = mix(1.0, smoothstep(-0.16, 0.1, dot(normalize(vLocalN), sunL)), nt); gl_FragColor.rgb *= mix(vec3(0.045, 0.06, 0.13), vec3(1.0), day); }\n#include <tonemapping_fragment>');
    };
    const group = new T3.Group(); group.add(earth); scene.add(group);
    // the air round it: brighter towards its edge, and a thin bright rim on the Earth's edge
    const RIM = 'varying vec3 n; varying vec3 v; void main(){ vec4 w = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-w.xyz); gl_Position = projectionMatrix * w; }';
    scene.add(new T3.Mesh(new T3.SphereGeometry(1.06, 96, 48), new T3.ShaderMaterial({ side: T3.BackSide, blending: T3.AdditiveBlending, transparent: true, depthWrite: false, vertexShader: RIM,
      fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f = pow(clamp(-dot(n, v) / 0.33, 0.0, 1.0), 2.2); gl_FragColor = vec4(0.38, 0.64, 1.0, 1.0) * f * 0.85; }' })));
    scene.add(new T3.Mesh(new T3.SphereGeometry(1.003, 96, 48), new T3.ShaderMaterial({ blending: T3.AdditiveBlending, transparent: true, depthWrite: false, vertexShader: RIM,
      fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0); gl_FragColor = vec4(0.45, 0.7, 1.0, 1.0) * f * 0.6; }' })));
    // the stars: three sizes, a little colour
    for (const [n, sz, a] of [[700, 1.1, 0.55], [220, 1.8, 0.75], [50, 2.6, 0.9]]) {
      const p = new Float32Array(n * 3), col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = Math.random() * 2 - 1, f = Math.random() * 2 * Math.PI, s = Math.sqrt(1 - u * u), q = 0.75 + Math.random() * 0.25, tint = Math.random();
        p.set([s * Math.cos(f) * 80, u * 80, s * Math.sin(f) * 80], i * 3); col.set([q * (tint < 0.2 ? 0.8 : 1), q * 0.92, q * (tint > 0.8 ? 0.82 : 1)], i * 3);
      }
      const gm = new T3.BufferGeometry(); gm.setAttribute('position', new T3.BufferAttribute(p, 3)); gm.setAttribute('color', new T3.BufferAttribute(col, 3));
      scene.add(new T3.Points(gm, new T3.PointsMaterial({ size: sz, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: a, depthWrite: false })));
    }
    scene.add(new T3.AmbientLight(0xffffff, 0.74));
    const light = new T3.DirectionalLight(0xffffff, 0.6); light.position.set(-1.2, 1.1, 1.6); scene.add(light);
    const h = home();
    R = { r, scene, cam, group, earth, map, U, cv: tc, C: null, sel: null, lat: h[0], lon: h[1], d: 7.5, dT: DFAR, ntT: U.nt.value, weak,
      vlat: 0, vlon: 0, fly: null, drag: null, pts: new Map(), last: performance.now(), hint: true, on: new Set(GUMBI.map(g => g[0])), raf: 0, n: 0, step: false, els: [], tex: '' };
    R.C = countries();
  }
  // the track shown: its place (a test track too, if it has one), else the middle of Europe (most of the tracks)
  function home() { const t = byId(o.cur); return t && t.lat != null && t.lon != null ? [t.lat, t.lon] : [47, 10]; }
  function start() { const h = home(); R.fly = { from: [R.lat, R.lon, 7.5], to: [h[0], h[1], DFAR], t0: performance.now(), dur: calm() ? 1 : 1100 }; kick(); }

  // the pins and the names (the names buttons: the gamepad and the keys reach them; a finger's tap is the pointer's, input())
  function marks() {
    const box = el.querySelector('.zem-pins'), cur = byId(o.cur), curC = onEarth(cur) ? cur.country || cur.name : '';
    let h = '';
    for (const t of o.list) {
      if (!onEarth(t)) continue;
      const k = K.kind(t.id), me = t.id === o.cur;
      h += '<div class="zp ' + k + (me ? ' cur' : '') + '" data-t="' + esc(t.id) + '" aria-hidden="true"><i></i></div>';   // (its progress: the pin's colour)
      h += '<button class="zl t off' + (me ? ' cur' : '') + '" data-t="' + esc(t.id) + '" aria-label="' + esc(t.name + ', ' + t.km.toFixed(1) + ' km') + '"><span>' + esc(t.name.split(',')[0] + ', ' + t.km.toFixed(1).replace('.', ',') + ' km') + '</span></button>';
    }
    for (const c of R.C.values()) h += '<button class="zl c off' + (c.name === curC ? ' cur' : '') + '" data-c="' + esc(c.name) + '" aria-label="' + esc(c.name + ': ' + K.tracks(c.ids.length)) + '">' + K.flag(c.flag, c.name) + '<span>' + esc(c.name) + '</span></button>';
    box.innerHTML = h;
    R.els = [...box.children].map(e => {
      const id = e.dataset.t, c = e.dataset.c, t = id ? byId(id) : null, p = t ? vec(t.lat, t.lon) : (R.C.get(c).mid ? vec(R.C.get(c).mid[0], R.C.get(c).mid[1]) : R.C.get(c).at.clone());
      return { e, p, pin: e.classList.contains('zp'), id, c, w: 0, h: 0, cur: id ? id === o.cur : c === curC };
    });
  }
  const tmp = () => new THREE.Vector3();
  function place(dt) {
    const w = tmp(), cz = R.d, boxes = R.hint && HINT ? [...UI, HINT] : UI.slice(), mine = (m) => !!R.sel && countryOf(m.id) === R.sel && isOn(m.id); let fading = false;   // (mine: a track of the chosen country, of a kind shown)
    // the names in order: the chosen country's tracks, the shown track's country, then the rest; one that would cover a name already placed waits
    const L = R.els.filter(m => !m.pin), P = R.els.filter(m => m.pin);
    const rank = (m) => (m.cur ? 0 : 1) + (m.id && mine(m) ? 0 : 2);
    L.sort((a, b) => rank(a) - rank(b));
    const at = (m) => {
      w.copy(m.p).applyMatrix4(R.group.matrixWorld);
      const vis = w.z - 1 / cz;   // (in front of the horizon)
      const s = w.clone().project(R.cam);
      return { x: (s.x + 1) / 2 * W, y: (1 - s.y) / 2 * H, a: clamp(vis / 0.08, 0, 1) };
    };
    for (const m of P) {
      const q = at(m); m.q = q;
      if (!mine(m)) q.a = 0;   // (a track's pin: only its country chosen)
      m.e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; m.e.style.opacity = q.a.toFixed(2); m.e.style.pointerEvents = q.a > 0.3 ? 'auto' : 'none';
      m.e.classList.toggle('sel', mine(m));
      if (q.a > 0.3) boxes.push([q.x - 7, q.y - 7, q.x + 7, q.y + 7, 1]);   // (no name over a pin: it stays to be tapped; the track shown's own aside)
    }
    for (const m of L) {
      const want = m.id ? mine(m) : m.c !== R.sel && R.C.get(m.c).ids.length > 0;   // (the chosen country's tracks; every other country by its name, from afar and close in)
      const q = at(m);
      if (!m.w) { m.w = m.e.offsetWidth; m.h = m.e.offsetHeight; }
      const cx = clamp(q.x - m.w / 2, 4, W - m.w - 4), on = want && q.a > 0.15 && q.x > 2 && q.x < W - 2;   // (a name at the screen's edge stays whole; only a name whose pin is on the screen)
      // a country's name on its middle; a place's over its pin, else under it, right or left of it (two tracks near each other: both named), first where it was
      const S = m.c ? [[cx, q.y - m.h / 2]] : [[cx, q.y - m.h - 12], [cx, q.y + 12], [q.x + 13, q.y - m.h / 2], [q.x - m.w - 13, q.y - m.h / 2]];
      const free = ([x, y]) => x >= 4 && x + m.w <= W - 4 && y > TOP - 6 && y + m.h < H - 4 &&
        !boxes.some(b => x < b[2] + 4 && x + m.w > b[0] - 4 && y < b[3] + 2 && y + m.h > b[1] - 2 && !(b[4] && m.id && m.cur));
      const was = m.side || 0, side = !on ? -1 : free(S[was]) ? was : S.findIndex(free), ok = side >= 0;
      if (ok) m.side = side;
      const [x, y] = S[m.side || 0];
      if (ok) boxes.push([x, y, x + m.w, y + m.h]);
      m.e.classList.toggle('off', !ok);
      const to = ok ? q.a : 0;   // (a name fades in and out in a sixth of a second)
      m.o = m.o == null ? to : Math.abs(to - m.o) < 0.02 ? to : m.o + (to - m.o) * Math.min(1, dt * 12);
      if (m.o !== to) fading = true;
      m.e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; m.e.style.opacity = m.o.toFixed(2); m.e.style.visibility = m.o > 0.01 ? '' : 'hidden';
    }
    return fading;
  }

  // one more frame (and the next ones while something moves); nothing moving: no frames at all
  function kick() { if (R && !R.raf) { R.last = performance.now(); R.raf = requestAnimationFrame(frame); } }
  function frame(now) {
    if (!el || !R) return;
    R.raf = 0;
    const dt = clamp((now - R.last) / 1000, 0, 0.05); R.last = Math.max(R.last, now);
    let busy = false;
    if (R.fly) {
      const f = R.fly, k = clamp((now - f.t0) / f.dur, 0, 1), e = ease(k);
      R.lat = f.from[0] + (f.to[0] - f.from[0]) * e; R.lon = wrap(f.from[1] + wrap(f.to[1] - f.from[1]) * e); R.d = f.from[2] + (f.to[2] - f.from[2]) * e; R.dT = R.d;
      if (k >= 1) R.fly = null; busy = true;
    } else {
      if (!R.drag) {   // (the glide, until it is too slow to see)
        R.lon = wrap(R.lon + R.vlon * dt); R.lat += R.vlat * dt; const k = Math.exp(-dt * 3.2); R.vlon *= k; R.vlat *= k;
        if (Math.abs(R.vlon) + Math.abs(R.vlat) < 0.03) R.vlon = R.vlat = 0; else busy = true;
      }
      if (calm() || Math.abs(R.dT - R.d) < 2e-4) R.d = R.dT; else { R.d += (R.dT - R.d) * (1 - Math.exp(-dt * 9)); busy = true; }
    }
    R.lat = clamp(R.lat, -72, 72);
    const nv = R.U.nt.value; if (calm() || Math.abs(R.ntT - nv) < 0.01) R.U.nt.value = R.ntT; else { R.U.nt.value = nv + (R.ntT - nv) * (1 - Math.exp(-dt * 7)); busy = true; }   // (the night comes and goes in half a second)
    R.group.rotation.set(R.lat * D, -Math.PI / 2 - R.lon * D, 0);
    R.cam.position.set(0, 0, R.d); R.cam.lookAt(0, 0, 0);
    // the Earth in the middle of the free part of the screen (under the head)
    const yc = (TOP + H) / 2;
    R.cam.setViewOffset(W, H, 0, -(yc - H / 2), W, H); R.cam.updateProjectionMatrix();
    R.group.updateMatrixWorld();
    R.U.sunL.value.copy(vec(...sun()));
    R.r.render(R.scene, R.cam); R.n++;
    if (place(dt)) busy = true;
    if (busy) R.raf = requestAnimationFrame(frame);
  }

  // a country chosen (null: none): coloured, the Earth turned to it (id: to that track of it), closer; one step in the history: Back chooses none
  function select(name, id) {
    const was = R.sel; R.sel = name || null;
    if (was !== R.sel) { paint(); kick(); }
    if (!R.sel) { if (R.step) { R.step = false; NZ().drop('zemlja', 1); } return; }
    if (!R.step) { R.step = true; NZ().push('zemlja', () => R && select(null)); }
    o.buzz();
    const c = R.C.get(R.sel), t = id ? byId(id) : null, to = t ? [t.lat, t.lon] : [c.lat, c.lon];
    // as close as the country's tracks all stay on the screen (round the place it turns to), never farther than now
    const mid = vec(to[0], to[1]); let spread = 0; for (const a of c.ids) { const u = byId(a); spread = Math.max(spread, mid.angleTo(vec(u.lat, u.lon))); }
    const d = clamp(Math.min(R.d, 1.15 + spread / 0.22), c.ids.length > 1 ? DMIN : 2.0, DFAR);   // (one track: its country round it, not only the place; more: closer, their pins apart)
    R.vlat = R.vlon = 0; R.fly = { from: [R.lat, R.lon, R.d], to: [to[0], to[1], d], t0: performance.now(), dur: calm() ? 1 : 750 };
    hideHint(); kick();
  }
  // a track chosen: the track step goes to it under the Earth going back into the globe (the user's of 30. 12. 2026: at once, no card)
  function go(id) { const oo = o; oo.buzz(); if (id !== oo.cur) oo.pick(id); close(); }
  function hideHint() { if (!R.hint) return; R.hint = false; const h = el.querySelector('.zem-hint'); if (h) h.classList.add('gone'); kick(); }
  // a name or a pin tapped (or a name pressed with a key or the pad): the country chosen, or the track gone to
  function pickMark(e) {
    if (e.dataset.t) go(e.dataset.t); else if (e.dataset.c) select(e.dataset.c);
  }
  // (a finger's tap ends in input()'s pointerup, its click comes after it: with the Earth closing, onto the track step under it. That one is dropped; a click elsewhere right after it is a new one)
  function dropClick() {
    const [x, y] = R.upAt, f = (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) return off(); e.preventDefault(); e.stopPropagation(); off(); }, off = () => { clearTimeout(t); document.removeEventListener('click', f, true); }, t = setTimeout(off, 350);
    document.addEventListener('click', f, true);
  }
  // the chosen country's pin nearest to the finger (two pins' targets may lie one over the other)
  function nearPin(x, y, bd) {
    let best = null;
    for (const m of R.els) if (m.pin && m.q && m.q.a > 0.3) { const d = Math.hypot(m.q.x - x, m.q.y - y); if (d < bd) { bd = d; best = m.e; } }
    return best;
  }
  // a tap on the Earth: another country under it (its outline); else the chosen one's pin nearest to it; the chosen country itself; the sea: none chosen
  function tapAt(x, y) {
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(x / W * 2 - 1, -(y / H * 2 - 1));
    ray.setFromCamera(ndc, R.cam);
    const hit = ray.intersectObject(R.earth)[0]; let at = null;
    if (hit) {
      const p = R.group.worldToLocal(hit.point.clone()).normalize(), [lat, lon] = ll(p);
      for (const c of shownC()) if (inside(c.rings, lat, lon)) { at = c.name; if (at !== R.sel) return select(at); break; }
    }
    const best = nearPin(x, y, 26);
    if (best) { dropClick(); return go(best.dataset.t); }
    if (hit) select(at);
  }
  function inside(rings, lat, lon) {   // (even-odd over all its rings; the place also a turn east and west: the rings run on past ±180°)
    for (const k of [0, 360, -360]) {
      let n = 0;
      for (const X of rings) {
        const m = X.length / 2;
        for (let i = 0, j = m - 1; i < m; j = i++) {
          const xi = X[i * 2], yi = X[i * 2 + 1], xj = X[j * 2], yj = X[j * 2 + 1];
          if ((yi > lat) !== (yj > lat) && lon + k < (xj - xi) * (lat - yi) / (yj - yi) + xi) n++;
        }
      }
      if (n % 2) return true;
    }
    return false;
  }
  const zoom = (k) => { R.fly = null; R.dT = clamp(R.dT * (k < 0 ? 1 / 1.45 : 1.45), DMIN, DMAX); hideHint(); kick(); };
  function turn(dlat, dlon) { R.vlat = R.vlon = 0; R.fly = { from: [R.lat, R.lon, R.d], to: [clamp(R.lat + dlat, -72, 72), R.lon + dlon, R.d], t0: performance.now(), dur: calm() ? 1 : 320 }; hideHint(); kick(); }
  function goHome() {   // the target: the track shown (its country chosen), a test track's place
    const t = byId(o.cur);
    if (onEarth(t) && R.C.has(countryOf(t.id)) && isOn(t.id)) return select(countryOf(t.id), t.id);   // (its kind not shown: only its place)
    if (R.sel) select(null);
    const h = home(); R.fly = { from: [R.lat, R.lon, R.d], to: [h[0], h[1], DFAR], t0: performance.now(), dur: calm() ? 1 : 750 }; hideHint(); kick();
  }

  // the finger: drag to turn, two to pinch; a short touch is a tap
  function input() {
    const pos = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    el.addEventListener('pointerdown', (e) => {
      if (!R || e.target.closest('.zem-sq')) return;
      const p = pos(e); R.pts.set(e.pointerId, p);
      if (R.pts.size === 1) R.drag = { x: p[0], y: p[1], t: e.timeStamp, moved: 0, target: e.target, last: performance.now() };
      if (R.pts.size === 2) { const [a, b] = [...R.pts.values()]; R.pinch = { d0: Math.hypot(a[0] - b[0], a[1] - b[1]), z0: R.d }; if (R.drag) R.drag.moved = 99; }
      R.fly = null; R.vlat = R.vlon = 0; hideHint();
    });
    addEventListener('pointermove', R.onMove = (e) => {
      if (!R || !R.pts.has(e.pointerId)) return;
      const p = pos(e), q = R.pts.get(e.pointerId); R.pts.set(e.pointerId, p);
      if (R.pts.size >= 2 && R.pinch) { const [a, b] = [...R.pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); R.d = R.dT = clamp(R.pinch.z0 * R.pinch.d0 / Math.max(20, d), DMIN, DMAX); kick(); return; }
      if (!R.drag) return;
      const dx = p[0] - q[0], dy = p[1] - q[1], k = (R.d - 1) / PX / D, now = performance.now(), dt = Math.max(1, now - R.drag.last) / 1000;
      R.drag.moved += Math.hypot(dx, dy); R.drag.last = now;
      const dl = -dx * k / Math.max(0.45, Math.cos(R.lat * D)), da = dy * k;
      R.lon = wrap(R.lon + dl); R.lat = clamp(R.lat + da, -72, 72);
      R.vlon = R.vlon * 0.6 + dl / dt * 0.4; R.vlat = R.vlat * 0.6 + da / dt * 0.4;
      kick();
    });
    const up = R.onUp = (e) => {
      if (!R || !R.pts.has(e.pointerId)) return;
      R.pts.delete(e.pointerId);
      if (R.pts.size < 2) R.pinch = null;
      if (R.pts.size === 0 && R.drag) {
        const g = R.drag; R.drag = null; R.upAt = [e.clientX, e.clientY];
        if (performance.now() - g.last > 80) R.vlat = R.vlon = 0;   // (held still before letting go: no glide)
        kick();
        if (e.type === 'pointerup' && g.moved < 8 && e.timeStamp - g.t < 400) {   // (by the finger's own times, not when a busy page came to them: on a slow phone a short tap was taken for a long hold and did nothing)
          R.vlat = R.vlon = 0;
          const m = g.target.closest && g.target.closest('[data-t], [data-c]');
          if (m) { o.click(); if (m.dataset.t) dropClick(); pickMark(m.classList.contains('zp') ? nearPin(g.x, g.y, 26) || m : m); } else tapAt(g.x, g.y);
        }
      }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { if (!R) return; e.preventDefault(); R.fly = null; R.dT = clamp(R.dT * Math.exp(e.deltaY * 0.0012), DMIN, DMAX); hideHint(); kick(); }, { passive: false });
    // the keys: the arrows turn it, + and − come closer and go farther
    document.addEventListener('keydown', R.onKey = (e) => {
      if (!R || !el || e.altKey || e.ctrlKey || e.metaKey) return;
      const a = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [15, 0], ArrowDown: [-15, 0] }[e.key];
      if (a) { e.preventDefault(); e.stopPropagation(); turn(a[0], a[1]); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoom(-1); } else if (e.key === '-') { e.preventDefault(); zoom(1); }
    }, true);
  }
  // where it grows from and goes back into: a circle from the middle of the globe in the head (o.from: its element, or a function giving the
  // one on the screen now: a track chosen on the Earth has a new screen under it), as big as the screen at the end
  function aim(e, oo) {
    const f = typeof oo.from === 'function' ? oo.from() : oo.from, rr = oo.root.getBoundingClientRect(), g = f && f.isConnected ? f.getBoundingClientRect() : null;
    if (g && g.width) { e.style.setProperty('--zx', (g.left + g.width / 2 - rr.left).toFixed(1) + 'px'); e.style.setProperty('--zy', (g.top + g.height / 2 - rr.top).toFixed(1) + 'px'); e.style.setProperty('--zr', (g.width / 2).toFixed(1) + 'px'); }
    e.style.setProperty('--zR', Math.ceil(Math.hypot(rr.width, rr.height) + 40) + 'px');
  }
  function resize() {
    if (!el || !R) return;
    aim(el, o); measure(); R.r.setSize(W, H, false); R.cam.aspect = W / H; R.cam.fov = FOV;
    for (const m of R.els) m.w = 0;   // (the names measured again)
    kick();
  }

  async function open(opts) {
    if (el) close(true);
    if (!window.THREE || !window.MenuIzbor) { if (opts.fail) opts.fail(); return; }
    o = opts; K = MenuIzbor.use(o);   // (the quick list closed: its flags, its counts and the tracks' progress are the Earth's too)
    el = document.createElement('div'); el.className = 'zem'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The world: choose a track');
    const n = o.list.filter(onEarth).length, coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    el.innerHTML = '<canvas></canvas><div class="zem-ui">' +
      '<button class="zem-sq zem-back" data-close aria-label="Back">' + I.back + '</button>' +
      '<div class="zem-title" aria-hidden="true"><b>WORLD</b><small>' + K.tracks(n) + '</small></div>' +
      '<button class="zem-sq zem-zoom zem-in" data-zoom="-1" aria-label="Closer">' + I.plus + '</button>' +
      '<button class="zem-sq zem-zoom zem-out" data-zoom="1" aria-label="Farther">' + I.minus + '</button>' +
      '<button class="zem-sq zem-zoom zem-home" data-home aria-label="The track shown">' + I.home + '</button>' +
      '<button class="zem-sq zem-zoom zem-night" data-night aria-pressed="' + night() + '" aria-label="Night: where it is night now" title="Night">' + I.night + '</button>' +
      GUMBI.map(([k, en, sl]) => [k, window.Lang && Lang.cur === 'sl' ? sl : en]).map(([k, name]) => '<button class="zem-sq zem-kind zem-k-' + k + '" data-kind="' + k + '" style="--vc: ' + VC[k] + '" aria-pressed="true" aria-label="' + name + '" title="' + name + '">' + I[k] + '</button>').join('') +
      '<div class="zem-hint" aria-hidden="true">' + (coarse ? 'Drag to turn · pinch to zoom · tap a country' : 'Drag to turn · scroll to zoom · click a country') + '</div></div>' +
      '<div class="zem-pins"></div><div class="zem-load" aria-hidden="true">Loading the Earth…</div>';
    aim(el, o); o.root.appendChild(el);
    NZ().push('zemlja', () => close());
    measure();
    const mine = el;
    // the screen under it rests once the Earth covers it (the circle grown: half a second)
    const covered = () => { if (el === mine && !el.__rest) { el.__rest = true; if (o.rest) o.rest(); } };
    el.addEventListener('transitionend', (e) => { if (e.target === el && el.classList.contains('on')) covered(); });
    setTimeout(covered, calm() ? 50 : 650);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (el === mine) el.classList.add('on'); }));
    try { build(); } catch (e) {   // (no WebGL for it: the quick list instead)
      try { console.error('the Earth:', e && e.message ? e.message : e); } catch (_) { /* no console */ }
      const f = o.fail; close(true); if (f) f(); return;
    }
    R.tex = R.weak ? 'assets/geo/earth2k.webp' : 'assets/geo/earth.webp';
    img = await picture(R.tex) || await picture('assets/geo/earth-s.webp');   // (not there, offline: the small one the head's globe has; neither: the sea)
    if (el !== mine) return;
    if (!img) R.tex = ''; else if (img.naturalWidth < 2048) R.tex = 'assets/geo/earth-s.webp';
    el.querySelector('.zem-load').remove();
    paint(); marks(); input();
    el.querySelector('.zem-title small').textContent = count();
    el.addEventListener('click', onClick);
    addEventListener('resize', R.onSize = () => { clearTimeout(R.sizeT); R.sizeT = setTimeout(resize, 120); });
    start();
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !R) return;
    if (b.hasAttribute('data-close')) { o.click(); return close(); }
    if (b.dataset.zoom) { o.click(); return zoom(+b.dataset.zoom); }
    if (b.hasAttribute('data-home')) { o.click(); return goHome(); }
    if (b.dataset.kind) { o.click(); return toggle(b.dataset.kind); }
    if (b.hasAttribute('data-night')) { o.click(); setNight(!night()); b.setAttribute('aria-pressed', night()); R.ntT = night() ? 1 : 0; return kick(); }
    if (b.classList.contains('zl') && !e.detail) { o.click(); pickMark(b); }   // (a key's or the pad's press; a finger's tap: input())
  }
  // closed (now: at once, without going back into the globe: another screen comes; the screen under it moves again on its own)
  function close(now) {
    if (!el) return;
    NZ().drop('zemlja');
    const e = el, r = R, oo = o; el = null; R = null;
    if (r) {
      cancelAnimationFrame(r.raf); clearTimeout(r.sizeT);
      removeEventListener('pointermove', r.onMove); removeEventListener('pointerup', r.onUp); removeEventListener('pointercancel', r.onUp); removeEventListener('resize', r.onSize);
      document.removeEventListener('keydown', r.onKey, true);
    }
    const end = () => {
      if (r) {
        r.scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
        r.map.dispose(); r.r.dispose(); r.r.forceContextLoss(); r.cv.width = r.cv.height = 1;
      }
      e.remove();
    };
    if (!now && e.__rest && oo && oo.wake) oo.wake();   // (the screen under it moves again as the Earth goes back into the globe)
    if (now || calm()) return end();
    aim(e, oo); e.classList.remove('on'); e.style.pointerEvents = 'none'; setTimeout(end, 520);
  }
  function back() {
    if (!el) return;
    if (R && R.step) return select(null);
    close();
  }
  return {
    open, close, back, sun, night, vrsta, isOpen: () => !!el, root: () => el, depth: () => window.MenuIzbor ? NZ().depth('zemlja') : 0,
    _R: () => R && { n: R.n, lat: R.lat, lon: R.lon, d: R.d, sel: R.sel, weak: R.weak, tex: R.tex, size: [R.cv.width, R.cv.height], moving: !!R.raf,
      countries: shownC().map(c => c.name), pins: R.els.filter(m => m.pin && isOn(m.id)).length, on: [...R.on], sun: R.U.sunL.value.toArray(), night: night(), nt: R.U.nt.value, W, H, SIDE, TOP },   // (for the tests)
  };
})();
