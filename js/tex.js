/* =========================================================================
   TEXTURES — all procedural (canvas)
   ========================================================================= */
const Tex = (function () {
  'use strict';
  const R = Core.rng(99);
  let aniso = 4;
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mk(c, repeat, nearest) {
    const t = new THREE.CanvasTexture(c);
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    t.anisotropy = aniso;
    if (nearest) { t.magFilter = THREE.NearestFilter; }
    return t;
  }
  // tileable value noise on lattice P
  function makeNoise(P, seed) {
    const r = Core.rng(seed); const g = new Float32Array(P * P);
    for (let i = 0; i < g.length; i++) g[i] = r();
    return function (x, y) { // x,y in lattice units
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const a = g[((yi % P + P) % P) * P + ((xi % P + P) % P)], b = g[((yi % P + P) % P) * P + (((xi + 1) % P + P) % P)];
      const c = g[(((yi + 1) % P + P) % P) * P + ((xi % P + P) % P)], d = g[(((yi + 1) % P + P) % P) * P + (((xi + 1) % P + P) % P)];
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
    };
  }
  function pixels(w, h, fn) {
    const c = cv(w, h), x = c.getContext('2d'); const img = x.createImageData(w, h); const d = img.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4; const col = fn(i, j); d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = col[3] == null ? 255 : col[3]; }
    x.putImageData(img, 0, 0); return c;
  }
  const cl = (v) => v < 0 ? 0 : v > 255 ? 255 : v;

  function grass() {
    const n1 = makeNoise(8, 3), n2 = makeNoise(32, 4), n3 = makeNoise(64, 5), sum = [0, 0, 0];
    const c = pixels(256, 256, (i, j) => {
      const u = i / 256, v = j / 256;
      const n = n1(u * 8, v * 8) * 0.5 + n2(u * 32, v * 32) * 0.35 + n3(u * 64, v * 64) * 0.15;
      const stripe = j < 128 ? 1.035 : 0.965;
      const sp = R() < 0.08 ? (R() < 0.5 ? 0.86 : 1.12) : 1;
      const k = (0.84 + n * 0.3) * stripe * sp, col = [cl(88 * k), cl(146 * k), cl(58 * k)];
      sum[0] += col[0]; sum[1] += col[1]; sum[2] += col[2]; return col;
    });
    const x = c.getContext('2d');
    for (let k = 0; k < 900; k++) { // blades
      const px = R() * 256, py = R() * 256; const l = 2 + R() * 3;
      x.strokeStyle = R() < 0.5 ? 'rgba(40,86,30,0.45)' : 'rgba(150,196,90,0.35)';
      x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5) * 2, py - l); x.stroke();
    }
    const t = mk(c, true); t.avgCol = sum.map(v => v / 65536 / 255); return t;   // (its average colour, 0..1: the world's clumps of grass take it)
  }

  function asphalt() {
    const n1 = makeNoise(4, 11), n2 = makeNoise(16, 12);
    const c = pixels(256, 256, (i, j) => {
      const u = i / 256, v = j / 256;
      const n = n1(u * 4, v * 4) * 0.6 + n2(u * 16, v * 16) * 0.4;
      let k = 0.9 + n * 0.14 + (R() - 0.5) * 0.16;
      if (R() < 0.02) k += 0.25;
      return [cl(104 * k), cl(107 * k), cl(112 * k)];
    });
    const x = c.getContext('2d');
    // (the six faint seams it once had, drawn again in every 8 m tile: their draws only, so the textures after it stay the same)
    for (let k = 0; k < 6; k++) { R(); R(); for (let s = 0; s < 8; s++) { R(); R(); } }
    // the grain a phone shows from the chase camera (a pixel of the texture is 3 cm, the screen's 4-8 cm): the stones of the aggregate in
    // little clusters, lighter, and darker spots where the binder is rich; its own random stream
    const g = Core.rng(1311);
    for (let k = 0; k < 1500; k++) {
      const px = g() * 256, py = g() * 256, s = 1.5 + g() * 2.5, lite = g() < 0.62, a = (lite ? 0.1 + g() * 0.14 : 0.08 + g() * 0.1).toFixed(3);
      x.fillStyle = lite ? `rgba(196,196,192,${a})` : `rgba(36,36,40,${a})`;
      for (const [ox, oy] of [[0, 0], [-256, 0], [0, -256], [-256, -256]]) x.fillRect(px + ox, py + oy, s, s * (0.7 + g() * 0.6));   // (wrapped: the tile stays seamless)
    }
    return mk(c, true);
  }

  function curb() {
    const c = cv(32, 64), x = c.getContext('2d');
    x.fillStyle = '#d8342a'; x.fillRect(0, 0, 32, 32);
    x.fillStyle = '#f4f1ea'; x.fillRect(0, 32, 32, 32);
    // edge bevel shading
    const g = x.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.75, 'rgba(0,0,0,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 64);
    const t = mk(c, true); t.magFilter = THREE.NearestFilter; return t;
  }

  // red / white kerb with a blue block every third pair (the long kerb on the right leg of the forest circuit, as in the reference); 6 blocks per repeat
  function curbRWB() {
    const c = cv(32, 192), x = c.getContext('2d'), cols = ['#d8342a', '#f4f1ea', '#d8342a', '#f4f1ea', '#2f62c4', '#f4f1ea'];
    cols.forEach((col, k) => { x.fillStyle = col; x.fillRect(0, k * 32, 32, 32); });
    const g = x.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.75, 'rgba(0,0,0,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 192);
    const t = mk(c, true); t.magFilter = THREE.NearestFilter; return t;
  }

  function gravel() {
    // dried cracked earth (voronoi edges) in orange-tan
    const pts = []; for (let k = 0; k < 42; k++) pts.push([R() * 256, R() * 256]);
    const n2 = makeNoise(32, 21);
    const c = pixels(256, 256, (i, j) => {
      let d1 = 1e9, d2 = 1e9;
      for (const p of pts) {
        for (let ox = -256; ox <= 256; ox += 256) for (let oy = -256; oy <= 256; oy += 256) {
          const dx = i - p[0] - ox, dy = j - p[1] - oy; const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1);
      const n = n2(i / 8, j / 8);
      let k = 0.88 + n * 0.2 + (R() - 0.5) * 0.12;
      if (e < 1.6) k *= 0.62; else if (e < 3.2) k *= 0.86;
      return [cl(205 * k), cl(150 * k), cl(88 * k)];
    });
    return mk(c, true);
  }

  function water() {
    const n1 = makeNoise(8, 31), n2 = makeNoise(16, 32);
    const c = pixels(256, 256, (i, j) => {
      const u = i / 256, v = j / 256;
      const w1 = Math.sin((u * 3 + n1(u * 8, v * 8) * 0.8) * Math.PI * 2 + v * 20);
      const n = n2(u * 16, v * 16);
      let k = 0.9 + n * 0.16;
      let r = 44 * k, g = 128 * k, b = 190 * k;
      if (w1 > 0.93) { r += 70; g += 70; b += 50; }
      return [cl(r), cl(g), cl(b)];
    });
    return mk(c, true);
  }

  function crowd() {
    for (let row = 0; row < 16; row++) for (let k = 0; k < 64; k++) { if (R() < 0.12) continue; R(); R(); R(); }   // (the draws of the picture this one replaced: the textures made after it stay as they were)
    return crowdPic(['#e63b2e', '#f5d33a', '#2f7fe0', '#f2f2f2', '#39b54a', '#ff8a1c', '#e85aa8', '#7d4bd6', '#1a1b1f', '#1bbfd6'], 311);
  }
  // a seated crowd for the grandstand tiers, seen from the front and above: 8 rows of 32 people, 16 x 32 px each (a row for a tier of the
  // stands, 32 people across 12 m: the stands' shader maps each tier on a row, see crowdStands in World). A head with its hair, long hair
  // or a cap, a neck, a shirt catching the light on the shoulders, the arms along it with the hands on the lap, the legs; now and then an
  // empty seat, a pair of arms in the air, a scarf held up. cols: the shirts
  function crowdPic(cols, seed) {
    const W = 512, H = 256, c = cv(W, H), x = c.getContext('2d'), r = Core.rng(seed), pick = (L) => L[Math.floor(r() * L.length)], f = (col, X, Y, w, h) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
    const SKIN = ['#f1c7a1', '#e6b48e', '#c99169', '#9a6443', '#5e3b26'], HAIR = ['#1c1410', '#3b2518', '#6b4524', '#b58a4c', '#dccaa6', '#8a8580'], LEG = ['#2b3346', '#1c1d22', '#4a5570', '#6e604c', '#39414f'], SEAT = ['#2f5fb0', '#b8322c', '#d9d5cb', '#2a8a4c'];
    f('#3a3e47', 0, 0, W, H);
    for (let row = 0; row < 8; row++) {
      const y0 = row * 32;
      f('#23262d', 0, y0, W, 3); f('#4a4f59', 0, y0 + 27, W, 5);   // the step behind, the seat's front edge
      for (let k = 0; k < 32; k++) {
        const X = k * 16 + Math.round((r() - 0.5) * 2), t = r();
        if (t < 0.07) { const sc = pick(SEAT); f(sc, X + 2, y0 + 10, 12, 12); f(sc, X + 2, y0 + 22, 12, 5); f('rgba(0,0,0,0.3)', X + 2, y0 + 21, 12, 1); continue; }   // an empty seat
        const shirt = pick(cols), skin = SKIN[Math.floor(r() * r() * SKIN.length)], leg = pick(LEG), dy = Math.round(r() * 2), hr = r(), a = r(), sleeve = r() < 0.5 ? shirt : skin;   // (dy: some sit up taller)
        f(leg, X + 3, y0 + 23, 4, 7); f(leg, X + 9, y0 + 23, 4, 7); f('#1a1a1e', X + 3, y0 + 29, 4, 2); f('#1a1a1e', X + 9, y0 + 29, 4, 2);   // the legs, the shoes
        f(shirt, X + 3, y0 + 13 - dy, 10, 11 + dy); f(shirt, X + 2, y0 + 14 - dy, 12, 9 + dy);   // the shirt (rounded shoulders)
        f('rgba(255,255,255,0.22)', X + 3, y0 + 13 - dy, 10, 1); f('rgba(0,0,0,0.25)', X + 3, y0 + 22, 10, 2);
        if (a < 0.07) { f(skin, X + 1, y0 + 1 - dy, 2, 14); f(skin, X + 13, y0 + 1 - dy, 2, 14); }   // arms up
        else if (a < 0.1) { const sf = pick(cols); f(sf, X - 2, y0 + 1 - dy, 20, 3); f('rgba(255,255,255,0.35)', X - 2, y0 + 2 - dy, 20, 1); f(skin, X + 1, y0 + 4 - dy, 2, 11); f(skin, X + 13, y0 + 4 - dy, 2, 11); }   // a scarf held up
        else { f(sleeve, X + 1, y0 + 15 - dy, 2, 7 + dy); f(sleeve, X + 13, y0 + 15 - dy, 2, 7 + dy); f(skin, X + 4, y0 + 22, 3, 2); f(skin, X + 9, y0 + 22, 3, 2); }   // the arms down, the hands on the lap
        f(skin, X + 6, y0 + 11 - dy, 4, 3);   // the neck
        f(skin, X + 4, y0 + 4 - dy, 8, 8); f(skin, X + 5, y0 + 3 - dy, 6, 10);   // the head
        if (hr < 0.2) { const cc = pick(cols); f(cc, X + 4, y0 + 2 - dy, 8, 3); f(cc, X + 3, y0 + 5 - dy, 10, 1); }   // a cap
        else if (hr < 0.93) { const hc = pick(HAIR); f(hc, X + 4, y0 + 3 - dy, 8, 3); f(hc, X + 5, y0 + 2 - dy, 6, 1); if (hr > 0.72) { f(hc, X + 3, y0 + 5 - dy, 2, 8); f(hc, X + 11, y0 + 5 - dy, 2, 8); } }   // hair (some long)
        f('rgba(0,0,0,0.18)', X + 5, y0 + 11 - dy, 6, 1);   // (the chin's shadow)
      }
    }
    const t = mk(c, true); t.crowdPic = true; t.crowdArgs = [cols, seed]; return t;
  }
  // the seated crowd drawn finer (the real tracks: their stands the only people left, World's crowdStands): crowdPic's layout (8 rows of 32
  // people, the stands' shader maps a row on a tier) at twice the pixels, 32 x 64 a person: a face lit from above (the jaw in shade), hair, caps
  // with a brim, sun hats, sunglasses, shirts in two tones, stripes or a darker collar, a phone held up, a scarf, flags and arms in the air now
  // and then, the empty seats rarer; cols, seed: the stand's own palette (crowdPic's), so each stand keeps its colours
  const crowdHiC = new Map();
  function crowdHi(cols, seed) {
    const key = cols.join() + '|' + seed; if (crowdHiC.has(key)) return crowdHiC.get(key);
    const W = 1024, H = 512, c = cv(W, H), x = c.getContext('2d'), r = Core.rng(seed + 7), pick = (L) => L[Math.floor(r() * L.length)], f = (col, X, Y, w, h) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
    const SKIN = ['#f3cba6', '#e8b690', '#d29c74', '#b07a52', '#8a5a3a', '#5e3b26'], HAIR = ['#1c1410', '#2e1f16', '#4a2f1c', '#6b4524', '#a07a44', '#d8c29a', '#8a8580', '#b5462a'];
    const LEG = ['#2b3346', '#1c1d22', '#4a5570', '#6e604c', '#39414f', '#59616f', '#c9c2b0'], SEAT = ['#2f5fb0', '#b8322c', '#d9d5cb', '#2a8a4c'];
    const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), cl = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return 'rgb(' + cl(n >> 16) + ',' + cl((n >> 8) & 255) + ',' + cl(n & 255) + ')'; };
    f('#3a3e47', 0, 0, W, H);
    for (let row = 0; row < 8; row++) {
      const y0 = row * 64;
      f('#23262d', 0, y0, W, 6); f('#4a4f59', 0, y0 + 54, W, 10); f('#5a606b', 0, y0 + 54, W, 2);   // the step behind, the seat's front edge
      for (let k = 0; k < 32; k++) {
        const X = k * 32 + Math.round((r() - 0.5) * 4), t = r();
        if (t < 0.035) { const sc = pick(SEAT); f(sc, X + 4, y0 + 20, 24, 24); f(sc, X + 4, y0 + 44, 24, 10); f('rgba(0,0,0,0.3)', X + 4, y0 + 42, 24, 2); f('rgba(255,255,255,0.15)', X + 4, y0 + 20, 24, 2); continue; }
        const shirt = pick(cols), skin = SKIN[Math.floor(r() * r() * SKIN.length)], leg = pick(LEG), dy = Math.round(r() * 4), hr = r(), a = r(), st = r(), sleeve = r() < 0.55 ? shirt : skin, lean = Math.round((r() - 0.5) * 3);
        const sh = (k2) => shade(shirt, k2);
        f(leg, X + 6, y0 + 46, 8, 13); f(leg, X + 18, y0 + 46, 8, 13); f(shade(leg, 0.7), X + 6, y0 + 46, 20, 2); f('#17171b', X + 6, y0 + 58, 8, 4); f('#17171b', X + 18, y0 + 58, 8, 4);   // the legs, the shoes
        const ty = y0 + 26 - dy;
        f(shirt, X + 6 + lean, ty, 20, 22 + dy); f(shirt, X + 4 + lean, ty + 2, 24, 18 + dy);   // the shirt (rounded shoulders)
        f(sh(1.18), X + 6 + lean, ty, 20, 3); f(sh(0.78), X + 4 + lean, ty + 16 + dy, 24, 4);   // the light on the shoulders, the shade at the waist
        if (st < 0.18) { const s2 = pick(cols); for (let q = 0; q < 3; q++) f(s2, X + 4 + lean, ty + 5 + q * 6, 24, 2); }   // stripes
        else if (st < 0.34) { const s2 = pick(cols); f(s2, X + 4 + lean, ty + 2, 5, 14); f(s2, X + 23 + lean, ty + 2, 5, 14); }   // a jersey: the sleeves in another colour
        else if (st < 0.46) f(sh(0.6), X + 12 + lean, ty, 8, 3);   // a darker collar
        if (a < 0.06) { f(skin, X + 2 + lean, y0 + 2 - dy, 4, 28); f(skin, X + 26 + lean, y0 + 2 - dy, 4, 28); f(skin, X + 1 + lean, y0 - dy, 6, 4); f(skin, X + 25 + lean, y0 - dy, 6, 4); }   // arms up
        else if (a < 0.09) { const sf = pick(cols); f(sf, X - 4, y0 + 2 - dy, 40, 6); f('rgba(255,255,255,0.4)', X - 4, y0 + 4 - dy, 40, 2); f(skin, X + 2 + lean, y0 + 8 - dy, 4, 22); f(skin, X + 26 + lean, y0 + 8 - dy, 4, 22); }   // a scarf held up
        else if (a < 0.13) { f(sleeve, X + 2 + lean, ty + 4, 4, 14); f(skin, X + 24 + lean, ty - 6, 4, 14); f('#15171c', X + 22 + lean, ty - 14, 8, 10); f('#5d7fa8', X + 23 + lean, ty - 13, 6, 7); }   // a phone held up, filming
        else { f(sleeve, X + 2 + lean, ty + 4, 4, 14 + dy); f(sleeve, X + 26 + lean, ty + 4, 4, 14 + dy); f(skin, X + 8, y0 + 44, 6, 4); f(skin, X + 18, y0 + 44, 6, 4); }   // the arms down, the hands on the lap
        const hx = X + 8 + lean, hy = y0 + 6 - dy;
        f(skin, hx + 4, hy + 16, 8, 6);   // the neck
        f(skin, hx, hy, 16, 16); f(skin, hx + 2, hy - 2, 12, 20);   // the head
        f(shade(skin, 1.08), hx + 2, hy, 12, 5); f(shade(skin, 0.8), hx + 2, hy + 14, 12, 4);   // the forehead in the light, the jaw in shade
        if (r() < 0.16) f('#121317', hx + 2, hy + 7, 12, 3);   // sunglasses
        if (hr < 0.2) { const cc = pick(cols); f(cc, hx, hy - 4, 16, 7); f(shade(cc, 0.7), hx - 2, hy + 2, 20, 2); }   // a cap with its brim
        else if (hr < 0.27) { const cc = pick(['#e9e2cf', '#d8c9a3', '#f2f2ee']); f(cc, hx - 3, hy - 4, 22, 3); f(cc, hx + 1, hy - 8, 14, 5); }   // a sun hat
        else if (hr < 0.93) { const hc = pick(HAIR); f(hc, hx, hy - 2, 16, 6); f(hc, hx + 2, hy - 4, 12, 2); if (hr > 0.72) { f(hc, hx - 2, hy + 4, 4, 16); f(hc, hx + 14, hy + 4, 4, 16); } }   // hair (some long)
        f('rgba(0,0,0,0.2)', hx + 2, hy + 20, 12, 2);   // (the chin's shadow)
      }
    }
    const t = mk(c, true); t.crowdPic = true; t.crowdHi = true; crowdHiC.set(key, t); return t;
  }
  // the grandstand's empty seats (the user, 2. 11. 2026: »tribune bolj prazne in le nekaj gledalcev«: the few people on them are figures of
  // their own, js/world-ljudje.js): crowdHi's layout (8 rows of 32 seats, a row for a tier) with every seat empty, the backs and the seats in
  // the stand's colours (a colour of its own, now and then a block in a second one), lit from above
  const seatsC = new Map();
  function crowdSeats(seed, col) {   // (col [r, g, b]: a track's own seat colour, all of one colour; rbLook's seats)
    const key = col ? seed + '|' + col : seed; if (seatsC.has(key)) return seatsC.get(key);
    const W = 1024, H = 512, c = cv(W, H), x = c.getContext('2d'), r = Core.rng(seed + 13), f = (col, X, Y, w, h) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
    const SEAT = ['#2f5fb0', '#b8322c', '#d9d5cb', '#2a8a4c', '#e0b020', '#3a3e47'], own = col && '#' + col.map(v => Math.round(255 * Math.min(1, v)).toString(16).padStart(2, '0')).join(''), a = own || SEAT[Math.floor(r() * 4)], b = own || SEAT[Math.floor(r() * SEAT.length)];
    f('#3a3e47', 0, 0, W, H);
    for (let row = 0; row < 8; row++) {
      const y0 = row * 64; f('#23262d', 0, y0, W, 6); f('#4a4f59', 0, y0 + 54, W, 10); f('#5a606b', 0, y0 + 54, W, 2);   // the step behind, the seat's front edge
      for (let k = 0; k < 32; k++) {
        const X = k * 32, sc = (k % 16 < 3 && row % 4 < 2) ? b : a;   // (now and then a block in the second colour)
        f(sc, X + 5, y0 + 18, 22, 26); f('rgba(255,255,255,0.18)', X + 5, y0 + 18, 22, 3); f('rgba(0,0,0,0.22)', X + 5, y0 + 40, 22, 4);   // the back, lit at its top
        f(sc, X + 4, y0 + 44, 24, 10); f('rgba(0,0,0,0.3)', X + 4, y0 + 52, 24, 2);   // the seat
      }
    }
    const t = mk(c, true); t.crowdSeats = true; seatsC.set(key, t); return t;
  }

  // the grandstands' kit (the user, 2. 11. 2026: »naj bodo dobro narejene v dobri grafiki … čim bolj podobno kot v resnici«; js/world-ljudje.js
  // standBuild): one picture for every part of a stand, in bands from the top; red the light and shade, green where the seat's own colour
  // shows (1) or the stand's concrete (0), blue the yellow paint of the steps' edges. The seats across repeat (4 to the picture's width):
  // STAND_KIT the bands' rows (from the top), the shader in standBuild mixes the colours
  const STAND_KIT = { back: [0, 64], pan: [64, 96], tread: [96, 160], aisle: [160, 224], riser: [224, 256], scaf: [256, 384], plain: [384, 392], seat: [392, 400], skirt: [400, 464], rail: [464, 480], roof: [480, 512], bench: [512, 544], deck: [544, 608], pave: [608, 672], glyph: [672, 800], fascia: [800, 832], door: [832, 896], awning: [896, 928], shutter: [928, 960], clad: [960, 992], picto: [992, 1024], H: 1024 };
  let kitC = null;
  function standKit() {
    if (kitC) return kitC;
    const W = 256, K = STAND_KIT, n1 = makeNoise(16, 517), n2 = makeNoise(64, 518), r = Core.rng(519);
    const rr = (x0, y0, x1, y1, rad, x, y) => { const cx = Math.min(Math.max(x, x0 + rad), x1 - rad), cy = Math.min(Math.max(y, y0 + rad), y1 - rad); return Math.hypot(x - cx, y - cy) <= rad; };   // (inside a rounded rectangle)
    const sv = [0.97, 1.0, 0.94, 0.99].map(v => v + (r() - 0.5) * 0.04);   // (the four seats a little faded, each its own)
    const conc = (i, j, k) => 0.84 + (n1(i / 16, j / 16) - 0.5) * 0.1 + (n2(i / 4, j / 4) - 0.5) * 0.08 + (r() - 0.5) * 0.04 * k;
    const c = pixels(W, K.H, (i, j) => {
      const s = Math.floor(i / 64), x = i % 64, f = sv[s], q = (v) => cl(Math.round(v * 255));
      if (j < K.back[1]) {   // the seat's back, seen from the front: rounded at its top, lit at the top, round across
        const y = j; if (!rr(7, 3, 57, 64, 11, x, y)) return [q(0.3), 0, 0];
        const a = (x - 32) / 25, rim = y < 6 ? 0.06 : 0, k = (1 - 0.22 * a * a) * (1.02 - 0.2 * y / 64) + rim;
        return [q(k * f), 255, 0];
      }
      if (j < K.pan[1]) {   // the seat from above: its back edge in the back's shade, the front lip lit, dished in the middle
        const y = j - K.pan[0]; if (!rr(5, -8, 59, 30, 7, x, y)) return [q(0.42), 0, 0];
        const a = (x - 32) / 27, k = y < 4 ? 0.62 + y * 0.06 : y > 26 ? 1.04 : 0.93 - 0.08 * (1 - a * a) * Math.sin(Math.PI * y / 30);
        return [q(k * f), 255, 0];
      }
      if (j < K.tread[1] || j < K.aisle[1]) {   // the tread (the aisle's with the yellow edge): concrete, its front edge lit, a dark joint at the riser's foot
        const a = j < K.tread[1] ? K.tread[0] : K.aisle[0], y = j - a, edge = y < 3 ? 0.14 : y > 61 ? -0.3 : 0;
        return [q(conc(i, j, 1) + edge), 0, a === K.aisle[0] && y >= 2 && y < 9 ? 255 : 0];
      }
      if (j < K.riser[1]) { const y = j - K.riser[0]; return [q(conc(i, j, 1) - (y > 28 ? 0.12 : 0) + (y < 2 ? 0.1 : 0)), 0, 0]; }   // the riser and the walls: concrete, a lit top edge
      if (j < K.scaf[1]) {   // a temporary stand's scaffolding seen through (two bays of 1.25 m to the width, a lift of 1.25 m to the band): the dark inside, the tubes
        const x2 = i % 128, y = j - K.scaf[0], bay = Math.floor(i / 128), tube = (d) => d < 2.6 ? 1 - Math.abs(d - 1.3) / 2.6 : -1;
        let t = Math.max(tube(Math.min(x2, 128 - x2)), tube(Math.min(y, 128 - y)), tube(Math.abs((bay ? x2 : 128 - x2) - y) * 0.7071));
        if (t >= 0) return [q(0.5 + 0.45 * t), 0, 0];
        return [q(0.13 + (n1(i / 8, j / 8) - 0.5) * 0.06), 0, 0];
      }
      if (j < K.plain[1]) return [255, 0, 0];   // the concrete colour as it is (railings, flat parts)
      if (j < K.seat[1]) return [255, 255, 0];   // the seat colour as it is
      if (j < K.skirt[1]) { const y = j - K.skirt[0], w = Math.sin(i / 256 * Math.PI * 8) * 0.06; return [q(0.82 + w - (y > 58 ? 0.2 : 0) + (y < 4 ? 0.1 : 0)), 255, 0]; }   // a skirt of cloth in the seat colour (folds), its hem
      if (j < K.rail[1]) { const y = j - K.rail[0]; return [q(y < 3 ? 1.0 : y > 12 ? 0.62 : 0.86), 0, 0]; }   // a rail: lit on top, round
      if (j < K.roof[1]) { const x = i % 32, seam = i % 128 < 2;   // a roof's profiled sheets from above (4 m to the width): a rib every 0.5 m, lit on one side, a joint every 2 m
        return [q(seam ? 0.66 : x < 3 ? 1.0 : x < 6 ? 0.76 : 0.92 + (n1(i / 16, j / 4) - 0.5) * 0.04), 0, 0]; }
      if (j < K.bench[1]) { const y = j - K.bench[0], p = y >= 2 && y < 14 ? y - 2 : y >= 17 && y < 30 ? y - 17 : -1;   // a bench of two planks along the row (a bleacher's, timber or aluminium): the grain, a lit edge
        if (p < 0) return [q(0.34), 0, 0];
        return [q((p < 2 ? 1.04 : p > 10 ? 0.8 : 0.93) + (n2(i / 2, j * 3) - 0.5) * 0.12 + (n1(i / 32, j) - 0.5) * 0.06), 255, 0]; }
      if (j < K.deck[1]) { const y = j - K.deck[0], jt = y % 13 < 1;   // a deck of planks along the row (a timber or aluminium bleacher's tread): their joints
        return [q(jt ? 0.55 : 0.88 + (n2(i / 2, (j - y % 13) * 2) - 0.5) * 0.1 + (y % 13 === 1 ? 0.08 : 0)), 0, 0]; }
      if (j < K.pave[1]) { const y = j - K.pave[0], row = Math.floor(y / 16), x = (i + (row % 2) * 16) % 32, joint = x < 1 || y % 16 < 1;   // a paved way (4 m to the width): slabs in a running bond, the joints
        const tone = 0.9 + (n1(Math.floor((i + (row % 2) * 16) / 32) * 3.1, row * 2.3) - 0.5) * 0.12;
        return [q(joint ? 0.66 : tone + (n2(i / 3, j / 3) - 0.5) * 0.06), 0, 0]; }
      if (j < K.glyph[1]) { const x = i % 64, y = (j - K.glyph[0]) % 64, fr = x < 3 || x > 60 || y < 3 || y > 60;   // a sign's panel (its letter drawn below), a light frame
        return [q(fr ? 1.0 : 0.82), fr ? 255 : 0, 0]; }
      if (j < K.fascia[1]) { const y = j - K.fascia[0], x = i % 32, lamp = x >= 11 && x < 21 && y >= 21 && y < 27;   // a roof's front edge: a dark panel, its lit top, a floodlight every 0.5 m under it
        return lamp ? [255, 255, 0] : [q(y < 3 ? 1.0 : y > 28 ? 0.5 : 0.78), 0, 0]; }
      if (j < K.door[1]) { const y = j - K.door[0], x = i % 256, inn = x >= 96 && x < 160 && y >= 10, frame = !inn && x >= 90 && x < 166 && y >= 4;   // a stand's entrance at its back (one to the width): the dark way in, its frame, a lit lintel
        return [q(inn ? 0.1 + (y > 50 ? 0.06 : 0) : frame ? (y < 8 ? 1.0 : 0.9) : conc(i, j, 1)), frame ? 255 : 0, 0]; }
      if (j < K.awning[1]) { const y = j - K.awning[0], st = Math.floor(i / 16) % 2, sc = y > 24 - 4 * Math.abs(Math.sin(i / 16 * Math.PI));   // a striped awning (the concrete colour and the seat colour in turn), scalloped
        if (sc) return [q(0.25), 0, 0]; return [q(0.95 - y * 0.006), st ? 255 : 0, 0]; }
      if (j < K.shutter[1]) { const y = j - K.shutter[0], win = y < 18 && (i % 128) >= 12 && (i % 128) < 116;   // a kiosk's front: the open window (dark, a lit counter under it), the panel below
        return win ? [q(y > 15 ? 1.0 : 0.16), y > 15 ? 255 : 0, 0] : [q(0.88 - (y > 28 ? 0.1 : 0)), 0, 0]; }
      if (j < K.clad[1]) { const y = j - K.clad[0], x = i % 64, rib = x % 16;   // a stand's back wall clad in profiled sheets (2 m to a sheet, 8 m to the width): a rib every half metre, the sheets' joints, a darker foot
        return [q((x < 1 ? 0.6 : rib < 2 ? 1.0 : rib < 4 ? 0.8 : 0.9) - (y > 27 ? 0.12 : 0) + (n1(i / 32, j / 8) - 0.5) * 0.05), 0, 0]; }
      if (j < K.picto[1]) return [q(0.86), 255, 0];   // a kiosk's sign (its picture drawn below): the kiosk's colour
      return [q(0.8), 0, 0];
    });
    { const x = c.getContext('2d'), y0 = K.picto[0];   // the kiosks' signs: a drink, an ice cream, a hot dog, a burger (white: the concrete colour, lit)
      x.fillStyle = 'rgb(255,0,0)'; x.strokeStyle = 'rgb(255,0,0)'; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(22, y0 + 9); x.lineTo(42, y0 + 9); x.lineTo(39, y0 + 29); x.lineTo(25, y0 + 29); x.closePath(); x.fill();   // a cup, its lid and straw
      x.fillRect(20, y0 + 6, 24, 3); x.lineWidth = 2.5; x.beginPath(); x.moveTo(34, y0 + 7); x.lineTo(38, y0 + 1); x.stroke();
      x.beginPath(); x.moveTo(84, y0 + 14); x.lineTo(108, y0 + 14); x.lineTo(96, y0 + 31); x.closePath(); x.fill();   // an ice cream cone, two scoops
      x.beginPath(); x.arc(91, y0 + 11, 6.5, 0, Math.PI * 2); x.arc(101, y0 + 11, 6.5, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(96, y0 + 5.5, 5.5, 0, Math.PI * 2); x.fill();
      const rr2 = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fill(); };
      rr2(140, y0 + 9, 40, 9, 4.5); rr2(144, y0 + 17, 32, 9, 4.5); x.fillStyle = 'rgb(150,255,0)'; x.fillRect(146, y0 + 15.5, 28, 3);   // a hot dog: the sausage over the bun, a line between
      x.fillStyle = 'rgb(255,0,0)'; x.beginPath(); x.arc(224, y0 + 15, 13, Math.PI, 0); x.fill(); x.fillRect(210, y0 + 17, 28, 4); rr2(211, y0 + 23, 26, 6, 3);   // a burger: the bun's dome, the patty, the bottom
    }
    { const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 46px sans-serif'; x.fillStyle = 'rgb(255,255,0)';   // the signs' letters: lit (red) in the seat colour (green)
      'ABCDEFGH'.split('').forEach((ch, k) => x.fillText(ch, (k % 4) * 64 + 32, K.glyph[0] + Math.floor(k / 4) * 64 + 35)); }
    const t = mk(c, true); t.wrapT = THREE.ClampToEdgeWrapping; t.standKit = STAND_KIT; kitC = t; return t;
  }

  // the boards of the frozen tracks: all invented names (the other tracks: the places round them, KRAJI)
  const SPONSORS = [
    ['HITROLET', '#101418', '#ffd23f'], ['KAZE OIL', '#d8342a', '#fff'], ['GRIP+', '#1b4fd6', '#fff'], ['KOLOTEK TYRES', '#f5f5f0', '#111'],
    ['KRESILO', '#1a1a1a', '#6df26d'], ['RADIO JEZERO', '#2aa6e0', '#fff'], ['BENCINKO', '#ff8a1c', '#141414'], ['ŠUMKA COLA', '#b3122e', '#fff3c4'],
  ];
  function sponsors() {
    const c = cv(512, 256), x = c.getContext('2d');
    for (let k = 0; k < 8; k++) {
      const bx = (k % 2) * 256, by = Math.floor(k / 2) * 64;
      const [txt, bg, fg] = SPONSORS[k];
      x.fillStyle = bg; x.fillRect(bx, by, 256, 64);
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(bx, by, 256, 6);
      x.fillStyle = fg; x.font = 'italic 900 40px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.save(); x.translate(bx + 128, by + 34); x.scale(Math.min(1, 230 / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore();
      x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.strokeRect(bx + 1.5, by + 1.5, 253, 61);
    }
    return mk(c, false);
  }

  // tyre wall of whole painted tyres: red and white in pairs, two rows (as on the forest circuit in the reference video)
  // tyre wall of whole painted tyres (red and white in pairs): top half = seen from the front (two rows), bottom half = seen from above (rings)
  function tiresRW() {
    const c = cv(128, 128), x = c.getContext('2d');
    x.fillStyle = '#2a1a1c'; x.fillRect(0, 0, 128, 128);
    const cols = ['#e23a32', '#e23a32', '#f2efe9', '#f2efe9'];
    for (let s = 0; s < 4; s++) for (let r = 0; r < 2; r++) {   // front view
      const cx = s * 32 + 16, cy = 16 + r * 32, col = cols[(s + r * 2) % 4];
      x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, 15.5, 15, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.ellipse(cx, cy + 2, 15.5, 13, 0, 0, Math.PI); x.fill();
      x.fillStyle = '#16171a'; x.beginPath(); x.ellipse(cx, cy, 7, 6.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(cx - 10, cy - 13, 20, 2.5);
    }
    x.fillStyle = '#1b1c20'; x.fillRect(0, 64, 128, 64);
    for (let s = 0; s < 4; s++) for (let r = 0; r < 2; r++) {   // seen from above: rings with dark holes
      const cx = s * 32 + 16 + (r ? 8 : 0), cy = 80 + r * 32, col = cols[(s + (r ? 1 : 0)) % 4];
      x.fillStyle = col; x.beginPath(); x.arc(cx % 128, cy, 15, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.beginPath(); x.arc(cx % 128, cy, 11, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#121316'; x.beginPath(); x.arc(cx % 128, cy, 7, 0, Math.PI * 2); x.fill();
    }
    return mk(c, true);
  }
  function tires() {
    const c = cv(128, 64), x = c.getContext('2d');
    x.fillStyle = '#16171a'; x.fillRect(0, 0, 128, 64);
    const bands = [null, '#e8e8e8', null, '#d8342a'];
    for (let s = 0; s < 4; s++) {
      for (let t = 0; t < 3; t++) {
        const cx = s * 32 + 16, cy = 11 + t * 21;
        x.fillStyle = '#26282c'; x.beginPath(); x.ellipse(cx, cy, 15, 10, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#0d0e10'; x.beginPath(); x.ellipse(cx, cy, 8, 5, 0, 0, Math.PI * 2); x.fill();
        if (bands[s] && t === 1) { x.fillStyle = bands[s]; x.fillRect(cx - 15, cy - 3, 30, 6); }
        x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(cx - 12, cy - 9, 24, 2);
      }
    }
    return mk(c, true);
  }

  function fence() {
    const c = cv(64, 64), x = c.getContext('2d');
    x.clearRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(210,214,220,1)'; x.lineWidth = 2;
    for (let k = -64; k < 128; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 64, 64); x.stroke(); x.beginPath(); x.moveTo(k + 64, 0); x.lineTo(k, 64); x.stroke(); }
    const t = mk(c, true); return t;
  }

  function checker() {
    const c = cv(64, 16), x = c.getContext('2d');
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * 4, j * 4, 4, 4); }
    const t = mk(c, true); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
  }

  function blob() {
    const c = cv(64, 64), x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return mk(c, false);
  }

  function number(n, bg, fg) {
    const c = cv(64, 64), x = c.getContext('2d');
    x.fillStyle = bg || '#f4f4f0'; x.beginPath(); x.arc(32, 32, 29, 0, Math.PI * 2); x.fill();
    x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,0.5)'; x.stroke();
    const t = String(n); x.fillStyle = fg || '#111'; x.font = '900 ' + (t.length > 2 ? 24 : 34) + 'px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';   // (100: smaller, inside the disc)
    x.fillText(t, 32, t.length > 2 ? 34 : 35);
    return mk(c, false);
  }

  function sand() {
    const n = makeNoise(16, 41);
    const c = pixels(128, 128, (i, j) => { const k = 0.9 + n(i / 8, j / 8) * 0.15 + (R() - 0.5) * 0.1; return [cl(214 * k), cl(196 * k), cl(150 * k)]; });
    return mk(c, true);
  }

  // city paving: light stone slabs with dark joints (tiles every 2 m of world at 1/14 uv scale)
  function paving() {
    const n = makeNoise(16, 57);
    const c = pixels(128, 128, (i, j) => {
      const row = Math.floor(j / 16), off = (row % 2) * 12;
      const jx = (i + off) % 24, jy = j % 16;
      const joint = jx < 1 || jy < 1;
      const stone = (Math.floor((i + off) / 24) * 7 + row * 13) % 5;
      const k = (joint ? 0.62 : 0.92 + stone * 0.025) + n(i / 8, j / 8) * 0.07 + (R() - 0.5) * 0.05;
      return [cl(206 * k), cl(198 * k), cl(184 * k)];
    });
    return mk(c, true);
  }
  // building facade: white wall (tinted by vertex colour) with window grid; one tile = 1 window bay x 1 floor
  function facade() {
    const c = cv(64, 64), g = c.getContext('2d');
    g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 64, 1);
    g.fillStyle = '#6b7f96'; g.fillRect(18, 16, 28, 34);             // window glass
    g.fillStyle = '#9fb3c8'; g.fillRect(20, 18, 11, 14);             // sky reflection
    g.fillStyle = '#e8e2d4'; g.fillRect(16, 50, 32, 4);              // sill
    g.fillStyle = '#4d6b52'; g.fillRect(10, 16, 7, 34); g.fillRect(47, 16, 7, 34);   // green shutters
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(12, 20, 3, 26); g.fillRect(49, 20, 3, 26);
    return mk(c, true);
  }

  // makadam / gravel rally road: packed earth + scattered pebbles (with shadows/highlights),
  // plus a matching height map so the stones catch the sun (bump mapping). Tileable.
  function makadam() {
    const S = 256, n = makeNoise(16, 71), n2 = makeNoise(8, 72), n3 = makeNoise(32, 73);
    const c = pixels(S, S, (i, j) => {
      const k = 0.8 + n(i / 12, j / 12) * 0.2 + n2(i / 40, j / 40) * 0.14 + n3(i / 5, j / 5) * 0.08 + (R() - 0.5) * 0.16;
      return [cl(150 * k), cl(124 * k), cl(96 * k)];
    });
    const b = pixels(S, S, (i, j) => { const k = 112 + n3(i / 5, j / 5) * 44 + (R() - 0.5) * 34; return [cl(k), cl(k), cl(k)]; });
    const gc = c.getContext('2d'), gb = b.getContext('2d');
    for (let k = 0; k < 950; k++) {
      const x = R() * S, y = R() * S, r = 0.9 + R() * R() * 3.4, a = R() * Math.PI, t = R();
      const col = t < 0.48 ? [184 + R() * 28, 166 + R() * 22, 140 + R() * 22] : t < 0.8 ? [128 + R() * 20, 116 + R() * 16, 100 + R() * 14] : [150 + R() * 20, 104 + R() * 14, 76 + R() * 12];
      const fill = 'rgb(' + col.map(v => v | 0).join(',') + ')';
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {        // wrap copies keep the tile seamless
        const px = x + ox, py = y + oy;
        if (px < -8 || px > S + 8 || py < -8 || py > S + 8) continue;
        gc.fillStyle = 'rgba(38,28,18,0.38)'; gc.beginPath(); gc.ellipse(px + r * 0.35, py + r * 0.42, r, r * 0.72, a, 0, 6.2832); gc.fill();
        gc.fillStyle = fill; gc.beginPath(); gc.ellipse(px, py, r, r * 0.72, a, 0, 6.2832); gc.fill();
        gc.fillStyle = 'rgba(255,250,236,0.32)'; gc.beginPath(); gc.ellipse(px - r * 0.25, py - r * 0.24, r * 0.45, r * 0.3, a, 0, 6.2832); gc.fill();
        gb.fillStyle = 'rgba(240,240,240,0.92)'; gb.beginPath(); gb.ellipse(px, py, r, r * 0.72, a, 0, 6.2832); gb.fill();
      }
    }
    return { map: mk(c, true), bump: mk(b, true) };
  }

  // shattered glass decal: spider-web cracks from an impact point, broken rings, milky crazing (transparent)
  function cracks() {
    const S = 256, c = cv(S, S), g = c.getContext('2d');
    g.clearRect(0, 0, S, S);
    g.fillStyle = 'rgba(222,230,238,0.2)'; g.fillRect(0, 0, S, S);
    const cx = S * 0.46, cy = S * 0.42, nR = 17, rays = [];
    for (let k = 0; k < nR; k++) {
      let a = k / nR * Math.PI * 2 + (R() - 0.5) * 0.3, x = cx, y = cy; const pts = [[x, y]];
      for (let st = 0; st < 14; st++) { const L = 8 + R() * 16; a += (R() - 0.5) * 0.35; x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]); }
      rays.push(pts);
    }
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
    for (const r of rays) { line(r.map(p => [p[0] + 1.2, p[1] + 1.2]), 2.4, 'rgba(0,0,0,0.35)'); line(r, 1.6, 'rgba(242,246,250,0.95)'); }
    for (const ring of [2, 4, 6, 9, 12]) for (let k = 0; k < nR; k++) {
      if (R() < 0.3) continue;
      const A = rays[k], Bq = rays[(k + 1) % nR], a = A[Math.min(ring, A.length - 1)], b = Bq[Math.min(ring, Bq.length - 1)];
      line([a, [(a[0] + b[0]) / 2 + (R() - 0.5) * 7, (a[1] + b[1]) / 2 + (R() - 0.5) * 7], b], 1.2, 'rgba(236,241,248,0.85)');
    }
    g.fillStyle = 'rgba(246,249,252,0.8)'; g.beginPath(); g.arc(cx, cy, 10, 0, 6.2832); g.fill();
    return mk(c, false);
  }

  // boards for the forest circuit (same 2 x 4 slot layout): yellow with red lettering and white with blue, like the reference; our own names
  function sponsorsFO() {
    const c = cv(512, 256), x = c.getContext('2d');
    const slots = [['GROM', '#f5c332', '#c8261f'], ['DOBRI DNEVI', '#f3efe8', '#1f3f8c'], ['SMREKA', '#f5c332', '#c8261f'], ['BAKRENI GOZD', '#f5c332', '#b3201a'],
                   ['GOZD GP', '#c8261f', '#ffffff'], ['KAMEN', '#f3efe8', '#2b2b2b'], ['SMOLA', '#f5c332', '#c8261f'], ['MAH', '#1f3f8c', '#ffffff']];
    for (let k = 0; k < 8; k++) {
      const bx = (k % 2) * 256, by = Math.floor(k / 2) * 64, [txt, bg, fg] = slots[k];
      x.fillStyle = bg; x.fillRect(bx, by, 256, 64);
      x.fillStyle = fg; x.font = 'italic 900 40px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.save(); x.translate(bx + 128, by + 34); x.scale(Math.min(1, 228 / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore();
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(bx, by, 256, 6);
      x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 3; x.strokeRect(bx + 1.5, by + 1.5, 253, 61);
    }
    return mk(c, false);
  }
  // painted tyre (greyscale, tinted red / white by vertex or instance colour), as in the reference: fat rounded tyres with big dark holes.
  // upper half: the side of a column of three tyres (rounded shading, dark grooves between them); lower half: one tyre seen from above.
  function tyreTex() {
    const W = 64, H = 128, c = pixels(W, H, (i, j) => {
      if (j < 64) {   // side: 3 tyres over the column height
        const t = (j / 64) * 3, f = t - Math.floor(t), bulge = Math.sin(f * Math.PI);                  // 0 at the joints, 1 in the middle of a tyre
        const k = 0.34 + 0.72 * Math.pow(bulge, 0.55) + 0.06 * Math.sin(i * 0.7) * bulge;            // rounded shading, faint tread
        const hi = f > 0.18 && f < 0.3 ? 0.1 : 0;                                                     // highlight on the upper shoulder
        const v = Math.min(255, 255 * (k + hi)); return [v, v, v];
      }
      const u = (i + 0.5) / W - 0.5, v = (j - 64 + 0.5) / 64 - 0.5, r = Math.hypot(u, v) * 2;          // top: ring with a dark hole
      if (r > 0.98) return [120, 120, 120];
      if (r < 0.5) { const d = 18 + 22 * (r / 0.5); return [d, d, d]; }
      const ring = (r - 0.5) / 0.48, sh = 0.72 + 0.34 * Math.sin(ring * Math.PI) - 0.12 * (v > 0 ? v * 2 : 0), val = Math.min(255, 255 * sh); return [val, val, val];
    });
    return mk(c, true);
  }
  // four big trackside billboards for the forest circuit (2 x 2 slots, 256 x 128 each), our own names in the style of the reference:
  // a white board with a blue swoosh, a red/white/blue flag board, a cream board with rust letters, a red square sign with a white disc
  function boardsFO() {
    const c = cv(512, 256), x = c.getContext('2d'), F = (sz) => 'italic 900 ' + sz + 'px "Russo One", "Arial Black", Arial, sans-serif';
    const fit = (txt, cx, cy, maxW, sz, col) => { x.font = F(sz); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(cx, cy); x.scale(Math.min(1, maxW / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore(); };
    // 0: DOBRI DNEVI
    x.fillStyle = '#f3f0ea'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#1f3f8c'; x.lineWidth = 7; x.beginPath(); x.ellipse(128, 66, 112, 42, -0.08, 0, Math.PI * 2); x.stroke();
    fit('DOBRI DNEVI', 128, 66, 190, 40, '#1f3f8c'); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 124);
    // 1: NA ZDRAVJE (flag colours)
    x.fillStyle = '#c8261f'; x.fillRect(256, 0, 256, 34); x.fillStyle = '#f4f1ec'; x.fillRect(256, 34, 256, 62); x.fillStyle = '#1f3f8c'; x.fillRect(256, 96, 256, 32);
    fit('Na zdravje', 384, 66, 220, 44, '#c8261f'); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4; x.strokeRect(258, 2, 252, 124);
    // 2: GROM
    x.fillStyle = '#efe8dc'; x.fillRect(0, 128, 256, 128); x.strokeStyle = '#8a4a2c'; x.lineWidth = 6; x.strokeRect(8, 136, 240, 112); fit('GROM', 128, 194, 210, 70, '#7c3b22');
    // 3: OPRIJEM (red square sign with a white disc)
    x.fillStyle = '#c3231c'; x.fillRect(256, 128, 256, 128); x.fillStyle = '#f4f1ec'; x.beginPath(); x.ellipse(384, 192, 96, 54, 0, 0, Math.PI * 2); x.fill();
    fit('OPRIJEM', 384, 193, 160, 38, '#c3231c'); x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 5; x.strokeRect(262, 134, 244, 116);
    return mk(c, false);
  }
  // light, see-through chain-link for the forest circuit (drawn with blending so it fades to a pale haze at a distance, as in the reference)
  function fenceFO() {
    const c = cv(64, 64), x = c.getContext('2d');
    x.fillStyle = 'rgba(214,218,228,0.10)'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(226,229,236,0.95)'; x.lineWidth = 3;
    for (let k = -64; k < 128; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 64, 64); x.stroke(); x.beginPath(); x.moveTo(k + 64, 0); x.lineTo(k, 64); x.stroke(); }
    x.fillStyle = 'rgba(200,204,212,1)'; x.fillRect(0, 0, 64, 3);
    return mk(c, true);
  }

  // trackside boards for Monaco (same 2 x 4 slot layout): red-over-white flag colours, Monte-Carlo names, a few invented brands
  function sponsorsMC() {
    const c = cv(512, 256), x = c.getContext('2d');
    const slots = [['MONACO', '#ffffff', '#ce1126', 4], ['MONTE-CARLO', '#141414', '#fff', 0], ['PRINCIPAUTÉ', '#ce1126', '#fff', 0], ['CÔTE D\'AZUR', '#0b3a6e', '#fff', 0],
                   ['GRAND PRIX', '#141414', '#fff', 1], ['CASINO', '#1c1c1c', '#e8c15a', 0], ['MONACO', '#ce1126', '#fff', 4], ['RIVIERA', '#f4f1ea', '#0b3a6e', 0]];
    for (let k = 0; k < 8; k++) {
      const bx = (k % 2) * 256, by = Math.floor(k / 2) * 64, [txt, bg, fg, deco] = slots[k];
      x.fillStyle = bg; x.fillRect(bx, by, 256, 64);
      let tx = bx + 128, tw = 230;
      if (deco === 1) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#111'; x.fillRect(bx + 6 + i * 8, by + 16 + j * 8, 8, 8); } tx = bx + 150; tw = 180; }
      if (deco === 4) { x.fillStyle = '#ce1126'; x.fillRect(bx + 8, by + 14, 44, 18); x.fillStyle = '#fff'; x.fillRect(bx + 8, by + 32, 44, 18); x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 1.5; x.strokeRect(bx + 8, by + 14, 44, 36); tx = bx + 150; tw = 180; }
      x.fillStyle = fg; x.font = 'italic 900 36px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.save(); x.translate(tx, by + 34); x.scale(Math.min(1, tw / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore();
      x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(bx, by, 256, 5);
      x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.strokeRect(bx + 1.5, by + 1.5, 253, 61);
    }
    return mk(c, false);
  }

  // Riviera apartment facade: tall window + full-width balcony with a white railing on every bay (tinted by vertex colour)
  function facadeBal() {
    const c = cv(64, 64), g = c.getContext('2d');
    g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#5c7087'; g.fillRect(14, 8, 36, 36); g.fillStyle = '#95abc1'; g.fillRect(16, 10, 13, 12);
    g.fillStyle = 'rgba(40,60,90,0.35)'; g.fillRect(12, 3, 40, 5);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 46, 64, 7);
    g.fillStyle = '#ece9e1'; g.fillRect(0, 42, 64, 5);
    g.fillStyle = '#ffffff'; g.fillRect(0, 28, 64, 2.5); for (let x = 1; x < 64; x += 4.5) g.fillRect(x, 30, 1.4, 12);
    return mk(c, true);
  }

  // kerbs of the two newer circuits in the same style (a kerb quad runs u 0 at the asphalt .. 1 at its outer edge, v along the road, 3 m per repeat):
  // Toskana: long stripes, cream by the asphalt and red on the outside (the green stripe next to the asphalt is gone); Gromski rt: red and yellow blocks
  function curbIT() {
    const c = cv(32, 64), x = c.getContext('2d');
    x.fillStyle = '#9daf94'; x.fillRect(0, 0, 13, 64); x.fillStyle = '#97524a'; x.fillRect(13, 0, 19, 64);   // (toned for Toskana's strong light: coral and cream on screen)
    const g = x.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.75, 'rgba(0,0,0,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 64);
    const t = mk(c, true); t.magFilter = THREE.NearestFilter; return t;
  }
  function curbRY() {
    const c = cv(32, 64), x = c.getContext('2d');
    x.fillStyle = '#d8323a'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#f2bd3c'; x.fillRect(0, 32, 32, 32);
    const g = x.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.75, 'rgba(0,0,0,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 64);
    const t = mk(c, true); t.magFilter = THREE.NearestFilter; return t;
  }
  // stand and barrier boards (2 x 4 slots, as sponsorsFO): our own names in the spirit of the reference's (Motor, Thunder, Good days, Hornet, Fuel)
  function boards8(slots) {
    const c = cv(512, 256), x = c.getContext('2d');
    for (let k = 0; k < 8; k++) {
      const bx = (k % 2) * 256, by = Math.floor(k / 2) * 64, [txt, bg, fg] = slots[k];
      x.fillStyle = bg; x.fillRect(bx, by, 256, 64);
      x.fillStyle = fg; x.font = 'italic 900 40px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.save(); x.translate(bx + 128, by + 34); x.scale(Math.min(1, 228 / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore();
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(bx, by, 256, 6);
      x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 3; x.strokeRect(bx + 1.5, by + 1.5, 253, 61);
    }
    return mk(c, false);
  }
  const sponsorsIT = () => boards8([['MOTORE', '#f3efe8', '#c8261f'], ['TUONO', '#c8261f', '#ffffff'], ['MOTORE', '#f3efe8', '#c8261f'], ['TOSKANA GP', '#2f7a4a', '#ffffff'],
    ['BUONGIORNO', '#f3efe8', '#1f3f8c'], ['CALABRONE', '#f5c332', '#2b2b2b'], ['MOTORE', '#c8261f', '#ffffff'], ['CIPRESSO', '#f3efe8', '#2f7a4a']]);
  const sponsorsKP = () => boards8([['GORIVO', '#f3efe8', '#1f3f8c'], ['SRŠEN', '#f5c332', '#2b2b2b'], ['GROM', '#c8261f', '#ffffff'], ['GROMSKI RT', '#1f3f8c', '#ffffff'],
    ['DOBRI DNEVI', '#f3efe8', '#c8261f'], ['KAMP', '#2f7a4a', '#ffffff'], ['GORIVO', '#c8261f', '#ffffff'], ['BOR', '#f5c332', '#c8261f']]);
  // big billboards (2 x 2 slots, as boardsFO): Toskana - BUONGIORNO, TUONO, CALABRONE, MOTORE; Gromski rt - SRŠEN, GROM, DOBRI DNEVI, GORIVO
  function boards4(list) {
    const c = cv(512, 256), x = c.getContext('2d'), F = (sz) => 'italic 900 ' + sz + 'px "Russo One", "Arial Black", Arial, sans-serif';
    const fit = (txt, cx, cy, maxW, sz, col) => { x.font = F(sz); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(cx, cy); x.scale(Math.min(1, maxW / Math.max(1, x.measureText(txt).width)), 1); x.fillText(txt, 0, 0); x.restore(); };
    list.forEach(([txt, bg, fg, deco], k) => {
      const bx = (k % 2) * 256, by = Math.floor(k / 2) * 128;
      x.fillStyle = bg; x.fillRect(bx, by, 256, 128);
      if (deco === 'swoosh') { x.strokeStyle = fg; x.lineWidth = 7; x.beginPath(); x.ellipse(bx + 128, by + 66, 112, 42, -0.08, 0, Math.PI * 2); x.stroke(); }
      if (deco === 'bars') { x.fillStyle = fg; x.fillRect(bx, by, 256, 22); x.fillRect(bx, by + 106, 256, 22); }
      if (deco === 'frame') { x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(bx + 8, by + 8, 240, 112); }
      if (deco === 'disc') { x.fillStyle = '#f4f1ec'; x.beginPath(); x.ellipse(bx + 128, by + 64, 96, 54, 0, 0, Math.PI * 2); x.fill(); }
      fit(txt, bx + 128, by + 66, deco === 'disc' ? 160 : 200, deco === 'disc' ? 38 : 46, fg);
      x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4; x.strokeRect(bx + 2, by + 2, 252, 124);
    });
    return mk(c, false);
  }
  const boardsIT = () => boards4([['BUONGIORNO', '#f3efe8', '#1f3f8c', 'swoosh'], ['TUONO', '#f3efe8', '#c8261f', 'bars'], ['CALABRONE', '#f5c332', '#7c3b22', 'frame'], ['MOTORE', '#c3231c', '#c3231c', 'disc']]);
  const boardsKP = () => boards4([['SRŠEN', '#f5c332', '#7c3b22', 'frame'], ['GROM', '#f3efe8', '#c8261f', 'bars'], ['DOBRI DNEVI', '#f3efe8', '#1f3f8c', 'swoosh'], ['GORIVO', '#c3231c', '#c3231c', 'disc']]);
  // feather flag (a tall banner on a bent pole) with the word running up it: white with blue lettering, a blue stripe along the pole side
  function flagKP() {
    const c = cv(64, 256), x = c.getContext('2d');
    x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#1f3f8c'; x.fillRect(0, 0, 9, 256);
    x.save(); x.translate(36, 150); x.rotate(-Math.PI / 2); x.fillStyle = '#1f3f8c'; x.font = 'italic 900 34px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.scale(Math.min(1, 200 / Math.max(1, x.measureText('GORIVO').width)), 1); x.fillText('GORIVO', 0, 0); x.restore();
    return mk(c, false);
  }

  // the wear of a tarmac road (World's roadWear decals): two long sealed cracks, black tar bands (the top two strips, 512 x 64 px each), a
  // network of joined cracks and a short crack with branches (the next row, 256 x 128 each), a patch of newer asphalt with its sealed seam
  // round the edge (bottom left) and streaks along a tyre's track, the rubber laid in lines (bottom right, the same all the way down)
  function wear() {
    const W = 512, c = cv(W, W), x = c.getContext('2d'), r = Core.rng(77), img = x.createImageData(W, W), d = img.data, n1 = makeNoise(8, 61), n2 = makeNoise(32, 62);
    const col = []; for (let i = 0; i < 256; i++) col.push(0.62 + 0.38 * (0.6 * n1(i / 32, 0.5) + 0.4 * (r() < 0.15 ? r() * 0.4 : 0.6 + r() * 0.4)));   // (the streaks' columns)
    const edge = [0, 1, 2, 3].map(() => r() * 4);   // (the patch's sides a little off square)
    for (let j = 256; j < W; j++) for (let i = 0; i < W; i++) {
      const o = (j * W + i) * 4;
      if (i >= 256) { const k = col[i - 256] * 255; d[o] = d[o + 1] = d[o + 2] = k; d[o + 3] = 255; continue; }
      const u = i / 256, v = (j - 256) / 256;
      const k = (0.9 + (n1(u * 8, v * 8) * 0.6 + n2(u * 32, v * 32) * 0.4) * 0.14 + (r() - 0.5) * 0.16 + (r() < 0.02 ? 0.22 : 0)) * 0.97;   // (the road's own grain, finer)
      d[o] = cl(104 * k); d[o + 1] = cl(107 * k); d[o + 2] = cl(112 * k); d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    x.lineCap = x.lineJoin = 'round';
    // a sealed crack: the tar over it in a band, dusty dark grey rather than black, a faint overband round it and the crack's darker line down
    // its middle
    const band = (pts, wd) => { for (const [lw, a, k] of [[wd * 2.8, 0.1, 42], [wd * 1.5, 0.42, 37], [wd * 0.6, 0.5, 25]]) { x.strokeStyle = `rgba(${k},${k},${k + 2},${a})`; x.lineWidth = lw; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts) x.lineTo(p[0], p[1]); x.stroke(); } };
    const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
    // a crack across a box (x0, y0, x1, y1) from its left end to its right: a walk that keeps its heading, wandering a little
    const across = (x0, y0, x1, y1) => { const P = [], m = (y0 + y1) / 2, hh = (y1 - y0) / 2 - 8; let px = x0 + 6, py = m + (r() - 0.5) * hh, a = 0;
      while (px < x1 - 6) { P.push([px, py]); a = clamp(a + (r() - 0.5) * 0.7, -0.5, 0.5); if (Math.abs(py - m) > hh * 0.7) a -= Math.sign(py - m) * 0.3; px += Math.cos(a) * 7; py += Math.sin(a) * 7; }
      P.push([x1 - 6, py]); return P; };
    band(across(0, 0, 512, 64), 4.2); band(across(0, 64, 512, 128), 3.6);   // the two long ones
    for (let k = 0; k < 4; k++) { const hz = k < 2, t = 30 + (k % 2) * 56 + r() * 20;   // the network: two lines each way, meandering
      const P = []; let px = hz ? 8 : t, py = hz ? 128 + t : 136, a = hz ? 0 : Math.PI / 2;
      while (px > 6 && px < 250 && py > 134 && py < 250) { P.push([px, py]); a += (r() - 0.5) * 0.5; px += Math.cos(a) * 7; py += Math.sin(a) * 7; }
      if (P.length > 1) band(P, 3.4); }
    { const P = across(256, 128, 512, 256); band(P, 3.8);   // the short one with its branches
      for (let b = 0; b < 3; b++) { const q = P[2 + Math.floor(r() * (P.length - 4))], Q = [q]; let a = (r() < 0.5 ? 1 : -1) * (0.8 + r() * 0.8), px = q[0], py = q[1];
        for (let s = 0; s < 8; s++) { a += (r() - 0.5) * 0.6; px += Math.cos(a) * 7; py += Math.sin(a) * 7; if (py < 134 || py > 250 || px < 262 || px > 506) break; Q.push([px, py]); }
        if (Q.length > 1) band(Q, 2.6); } }
    // the patch's outline: a rounded box, its sides a little wavy (no ruler-straight edges), clear outside it; its seam sealed, a faint
    // darker band over the joint
    const pl = [], q0 = [12 + edge[0], 268 + edge[2], 244 - edge[1], 500 - edge[3]], cr = 18 + r() * 14;
    for (let k = 0; k < 48; k++) {
      const t = k / 48 * 4, e = Math.floor(t), f = t - e, cx = (q0[0] + q0[2]) / 2, cy = (q0[1] + q0[3]) / 2, hx = (q0[2] - q0[0]) / 2, hy = (q0[3] - q0[1]) / 2;
      const a = [[-1, -1], [1, -1], [1, 1], [-1, 1]][e], b = [[1, -1], [1, 1], [-1, 1], [-1, -1]][e];
      let px = cx + (a[0] + (b[0] - a[0]) * f) * hx, py = cy + (a[1] + (b[1] - a[1]) * f) * hy;
      const ix = clamp(px, q0[0] + cr, q0[2] - cr), iy = clamp(py, q0[1] + cr, q0[3] - cr), dx = px - ix, dy = py - iy, dl = Math.hypot(dx, dy);   // (round the corners off)
      if (dl > cr) { px = ix + dx / dl * cr; py = iy + dy / dl * cr; }
      pl.push([px + (r() - 0.5) * 5, py + (r() - 0.5) * 5]);
    }
    const path = () => { x.beginPath(); pl.forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };
    x.save(); x.beginPath(); x.rect(0, 256, 256, 256); x.clip(); x.globalCompositeOperation = 'destination-in'; path(); x.fill(); x.restore();
    path(); x.strokeStyle = 'rgba(34,34,37,0.16)'; x.lineWidth = 9; x.stroke(); x.strokeStyle = 'rgba(30,30,33,0.34)'; x.lineWidth = 3; x.stroke();
    return mk(c, false);
  }

  // the marbles (Render's band of them, a race with tyres): the bits of rubber the tyres shed, black specks of a pixel or three on a faint
  // dark film of rubber dust, the rest clear; tiles both ways (2 m of road). Made when a race first lays them, not with the others
  function marbles() {
    const S = 128, c = cv(S, S), x = c.getContext('2d'), r = Core.rng(83), n1 = makeNoise(8, 84), img = x.createImageData(S, S), d = img.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; d[o] = 26; d[o + 1] = 25; d[o + 2] = 24; d[o + 3] = 62 + 74 * n1(i / 16, j / 16); }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 850; k++) {
      const px = r() * S, py = r() * S, rad = 0.6 + r() * r() * 1.8, g = (8 + r() * 20) | 0;
      x.fillStyle = `rgba(${g},${g},${g + 2},${(0.75 + r() * 0.25).toFixed(2)})`;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = px + ox, Y = py + oy; if (X < -3 || X > S + 3 || Y < -3 || Y > S + 3) continue; x.beginPath(); x.arc(X, Y, rad, 0, Math.PI * 2); x.fill(); }   // (over the edges: the tile wraps)
    }
    return mk(c, true);
  }

  // the rubbered-in line (84, Render's layer of it, a race with tyres): light grey, streaked along the road (the tyres' tracks, a little
  // lighter and darker by the noise), the colour itself from the layer's vertices; tiles both ways (4 m across, 8 m along the road)
  function rubber() {
    const S = 128, c = cv(S, S), x = c.getContext('2d'), r = Core.rng(84), n1 = makeNoise(8, 85), img = x.createImageData(S, S), d = img.data, st = new Float32Array(S);
    for (let i = 0; i < S; i++) st[i] = r();
    for (let i = 0; i < S; i++) st[i] = (st[i] + st[(i + 1) % S] + st[(i + S - 1) % S]) / 3;   // (the streaks across: a few pixels wide)
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, v = Math.round(255 * (0.8 + 0.12 * st[i] + 0.08 * n1(i / 16, j / 16))); d[o] = d[o + 1] = d[o + 2] = Math.min(255, v); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    return mk(c, true);
  }

  // the boards along a track's walls and fences: the places round it (villages, corners, rivers, the region, the country; from the track's own
  // data and OSM), no brand and no person's name. Every track that is not frozen; the frozen ones (test, pending) keep the picture of
  // SPONSORS above. A track without a line here shows the two parts of its own name ("Kraj, Država")
  const KRAJI = {
    spa: 'STAVELOT|EAU ROUGE|RAIDILLON|LES COMBES|MALMEDY|BLANCHIMONT|LA SOURCE|FAGNES',
    nring: 'HATZENBACH|FLUGPLATZ|FUCHSRÖHRE|BREIDSCHEID|BERGWERK|HOHE ACHT|BRÜNNCHEN|PFLANZGARTEN',
    rbring: 'SPIELBERG|MURTAL|STEIERMARK|ÖSTERREICH|ZELTWEG|KNITTELFELD|FLATSCHACH|FOHNSDORF',
    harju: 'HARJU|JYVÄSKYLÄ|JYVÄSJÄRVI|TUOMIOJÄRVI|YLIOPISTONKATU|PITKÄKATU|HARJUN PUISTO|SUOMI',
    montreal: 'MONTRÉAL|QUÉBEC|ÎLE NOTRE-DAME|SAINT-LAURENT|CANADA|ÎLE SAINTE-HÉLÈNE|MONTRÉAL|QUÉBEC',
    bathurst: 'BATHURST|KELSO|RAGLAN|EGLINTON|DUNKELD|MOUNT RANKIN|LLANARTH|NEW SOUTH WALES',
    silkeborg: 'SILKEBORG|SKELLERUP|RESENBRO|HÅRUP|GUDENÅ|JYLLAND|DANMARK|SILKEBORG',
    pembrey: 'PEMBREY|PEN-BRE|BURRY PORT|LLANELLI|CARMARTHEN|SIR GÂR|WALES|CYMRU',
    bikernieki: 'BIĶERNIEKI|MEŽCIEMS|PURVCIEMS|LINEZERS|RĪGA|VIDZEME|LATVIJA|BIĶERNIEKI',
    sosnova: 'SOSNOVÁ|ČESKÁ LÍPA|DUBICE|PLOUČNICE|SEVERNÍ ČECHY|LIBEREC|ČESKO|SOSNOVÁ',
    kagerod: 'KÅGERÖD|SVALÖV|RÖSTÅNGA|VEGE Å|SÖDERÅSEN|SKÅNE|SVERIGE|KÅGERÖD',
    lombok: 'LOMBOK|KUTA|PRAYA|PUJUT|SEGER|SENGKOL|GERUPUK|RINJANI',
    kildare: 'KILDARE|CILL DARA|NAAS|CARAGH|LEINSTER|ÉIRE|IRELAND|KILDARE',
    riohondo: 'RÍO HONDO|LAS TERMAS|SANTIAGO|TUCUMÁN|LORETO|LA BANDA|GRAN CHACO|ARGENTINA',
    sepang: 'SEPANG|DENGKIL|SALAK TINGGI|BANTING|NILAI|SELANGOR|PUTRAJAYA|MALAYSIA',
    zandvoort: 'ZANDVOORT|BLOEMENDAAL|HAARLEM|KENNEMERLAND|NOORD-HOLLAND|NOORDZEE|NEDERLAND|ZANDVOORT',
    lusail: 'LUSAIL|DOHA|AL KHOR|AL DAAYEN|UMM SALAL|AL RAYYAN|AL WAKRAH|QATAR',
    tuzla: 'TUZLA|AKFIRAT|ORHANLI|İSTANBUL|KOCAELİ|MARMARA|ANADOLU|TÜRKİYE',
    sakhir: 'SAKHIR|AWALI|ZALLAQ|RIFFA|MANAMA|MUHARRAQ|BAHRAIN|SAKHIR',
    quezaltepeque: 'QUEZALTEPEQUE|NEJAPA|APOPA|OPICO|LOURDES|EL PLAYÓN|SAN SALVADOR|EL SALVADOR',
    buriram: 'BURIRAM|ISAN|NANG RONG|PHANOM RUNG|SATUEK|KRASANG|KHORAT|THAILAND',
    batangas: 'BATANGAS|LIPA|IBAAN|ROSARIO|TAYSAN|MALVAR|SAN JUAN|LUZON',
  };
  const KRAJI_BARVE = [['#f3efe8', '#1f3f8c'], ['#d8342a', '#ffffff'], ['#1b4fd6', '#ffffff'], ['#f5c332', '#2b2b2b'], ['#2f7a4a', '#ffffff'], ['#f3efe8', '#c8261f'], ['#2aa6e0', '#ffffff'], ['#ff8a1c', '#2b2b2b']];
  function krajiOf(def) {   // the eight boards of a track as [text, ground, ink], as SPONSORS
    if (!def || def.test || def.pending) return SPONSORS;
    const L = KRAJI[def.id] ? KRAJI[def.id].split('|') : String(def.name || def.id).toUpperCase().split(/,\s*/);
    return KRAJI_BARVE.map(([bg, fg], k) => [L[k % L.length], bg, fg]);
  }
  let krajiT = null;   // (the last track's picture: a world asks for it more than once; a new track draws its own)
  function krajiTex(def) {
    const L = krajiOf(def); if (L === SPONSORS) return all().sponsors;
    if (!krajiT || krajiT.id !== def.id) krajiT = { id: def.id, t: boards8(L) };
    return krajiT.t;
  }

  let cache = null;
  function all(maxAniso) {
    if (cache) return cache;
    aniso = Math.min(8, maxAniso || 4);
    cache = { grass: grass(), asphalt: asphalt(), curb: curb(), gravel: gravel(), water: water(), crowd: crowd(), sponsors: sponsors(), tires: tires(), fence: fence(), checker: checker(), blob: blob(), sand: sand(), paving: paving(), facade: facade(), makadam: null, makadamBump: null };
    { const m = makadam(); cache.makadam = m.map; cache.makadamBump = m.bump; }
    cache.cracks = cracks(); cache.tiresRW = tiresRW(); cache.facadeBal = facadeBal();
    cache.sponsorsFO = sponsorsFO(); cache.fenceFO = fenceFO(); cache.boardsFO = boardsFO(); cache.curbRWB = curbRWB(); cache.tyreTex = tyreTex(); cache.sponsorsMC = sponsorsMC();
    cache.curbIT = curbIT(); cache.curbRY = curbRY(); cache.sponsorsIT = sponsorsIT(); cache.sponsorsKP = sponsorsKP(); cache.boardsIT = boardsIT(); cache.boardsKP = boardsKP(); cache.flagKP = flagKP();
    cache.wear = wear();
    return cache;
  }
  return { all, number, crowdPic, crowdHi, crowdSeats, standKit, STAND_KIT, SPONSORS, KRAJI, krajiOf, krajiTex, marbles, rubber };
})();

