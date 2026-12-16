// P860 – maketa kartic pokalov razredov (samo slika; vbrizgano v odprto okno kariere).
// window.__V = 1|2|3; window.__CARS = { id: {src,w,h,pxm} } – izrezi obstoječih modelov v skupnem merilu.
(() => {
  const V = window.__V, CARS = window.__CARS;
  const root = document.getElementById('menu-host').shadowRoot, list = root.querySelector('.atl-list.ad'), ol = list.querySelector('ol');
  const P = innerWidth < innerHeight;
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // ---------- ilustrirana ozadja (SVG 520x300, brez napisov) ----------
  const sky = (a, b, c) => `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="520" height="300" fill="url(#s)"/>`;
  const sun = (x, y, c, R = 120) => `<defs><radialGradient id="u"><stop offset="0" stop-color="${c}"/><stop offset=".12" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${R}" fill="url(#u)"/>`;
  const clouds = (r, c, o = .85, n = 4) => { let s = ''; for (let i = 0; i < n; i++) { const x = 30 + r() * 460, y = 22 + r() * 70, k = .6 + r() * .9; s += `<g fill="${c}" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${34 * k}" ry="${9 * k}"/><ellipse cx="${x - 14 * k}" cy="${y - 6 * k}" rx="${16 * k}" ry="${9 * k}"/><ellipse cx="${x + 10 * k}" cy="${y - 9 * k}" rx="${20 * k}" ry="${12 * k}"/></g>`; } return s; };
  const peaks = (r, base, amp, c, snow) => { let d = `M-30,300 L-30,${base}`, caps = '', x = -30, i = 0; while (x < 560) { x += 24 + r() * 30; const hi = i++ % 2 === 0, y = hi ? base - amp * (.45 + .55 * r()) : base - amp * (.05 + .3 * r()); d += ` L${x.toFixed(0)},${y.toFixed(0)}`; if (hi && snow) caps += `<path d="M${x - 13},${y + 17} L${x},${y} L${x + 14},${y + 19} L${x + 6},${y + 13} L${x},${y + 20} L${x - 6},${y + 12}Z" fill="${snow}"/>`; } return `<path d="${d} L560,300Z" fill="${c}"/>${caps}`; };
  const hills = (r, base, amp, c) => { let x = -40, py = base - amp * r(), d = `M-40,300 L-40,${py}`; while (x < 560) { const nx = x + 60 + r() * 70, ny = base - amp * r(); d += ` Q${(x + nx) / 2},${Math.min(py, ny) - amp * .35 * r()} ${nx},${ny}`; x = nx; py = ny; } return `<path d="${d} L560,300Z" fill="${c}"/>`; };
  const mesa = (r, base, amp, c, c2) => { let x = -20, d = `M-20,300 L-20,${base}`, sh = ''; while (x < 540) { x += 18 + r() * 55; const top = base - amp * (.5 + .5 * r()), w = 38 + r() * 90, st = top + (base - top) * .45; d += ` L${x},${base} L${x + 5},${st} L${x + 12},${st - 2} L${x + 16},${top} L${x + w},${top} L${x + w + 4},${st} L${x + w + 13},${st + 3} L${x + w + 18},${base}`; if (c2) sh += `<path d="M${x + w * .55},${top} L${x + w},${top} L${x + w + 4},${st} L${x + w + 13},${st + 3} L${x + w + 18},${base} L${x + w * .7},${base}Z" fill="${c2}"/>`; x += w + 18; } return `<path d="${d} L560,${base} L560,300Z" fill="${c}"/>${sh}`; };
  const karst = (r, base, amp, c, n = 9) => { let s = `<rect y="${base}" width="520" height="${300 - base}" fill="${c}"/>`; for (let i = 0; i < n; i++) { const x = r() * 520, w = 22 + r() * 34, h = amp * (.45 + .55 * r()); s += `<path d="M${x - w},${base + 2} C${x - w * .8},${base - h * 1.25} ${x + w * .7},${base - h * 1.3} ${x + w},${base + 2}Z" fill="${c}"/>`; } return s; };
  const cone = (x, base, h, c, c2) => `<path d="M${x - h * 1.5},${base} L${x - h * .28},${base - h} Q${x},${base - h + 7} ${x + h * .3},${base - h} L${x + h * 1.7},${base}Z" fill="${c}"/>` + (c2 ? `<path d="M${x},${base - h + 4} Q${x + h * .1},${base - h + 2} ${x + h * .3},${base - h} L${x + h * 1.7},${base} L${x + h * .5},${base}Z" fill="${c2}"/>` : '');
  const pyr = (x, base, h, c, c2) => `<path d="M${x - h * .8},${base} L${x},${base - h} L${x + h * .8},${base}Z" fill="${c}"/><path d="M${x},${base - h} L${x + h * .8},${base} L${x + h * .22},${base}Z" fill="${c2}"/>`;
  const ground = (y, a, b) => `<defs><linearGradient id="g${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect y="${y}" width="520" height="${300 - y}" fill="url(#g${y})"/>`;
  const sea = (r, y, h, a, b) => { let s = `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect y="${y}" width="520" height="${h}" fill="url(#w)"/>`; for (let i = 0; i < 9; i++) { const x = r() * 500, yy = y + 4 + r() * (h - 6); s += `<rect x="${x}" y="${yy}" width="${14 + r() * 30}" height="1.2" fill="#fff" opacity=".45"/>`; } return s; };
  const road = (y, c, e) => `<rect y="${y}" width="520" height="${300 - y}" fill="${c}"/><rect y="${y}" width="520" height="2" fill="${e}" opacity=".7"/>`;
  const T = {
    acacia: (x, y, s, c) => `<path d="M${x},${y} l${-2 * s},${-20 * s} l${-9 * s},${-9 * s} M${x - 2 * s},${y - 20 * s} l${9 * s},${-10 * s}" stroke="#5a3d22" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/><ellipse cx="${x - 2 * s}" cy="${y - 33 * s}" rx="${27 * s}" ry="${6.5 * s}" fill="${c}"/><ellipse cx="${x - 12 * s}" cy="${y - 29 * s}" rx="${13 * s}" ry="${4.5 * s}" fill="${c}"/><ellipse cx="${x + 9 * s}" cy="${y - 37 * s}" rx="${13 * s}" ry="${4 * s}" fill="${c}"/>`,
    spruce: (x, y, s, c, sn) => [0, 1, 2].map(i => `<path d="M${x - (11 - i * 2.5) * s},${y - i * 11 * s} L${x},${y - (20 + i * 11) * s} L${x + (11 - i * 2.5) * s},${y - i * 11 * s}Z" fill="${c}"/>` + (sn ? `<path d="M${x - (5 - i) * s},${y - (9 + i * 11) * s} L${x},${y - (20 + i * 11) * s} L${x + (6 - i) * s},${y - (8 + i * 11) * s} L${x},${y - (12 + i * 11) * s}Z" fill="${sn}"/>` : '')).join(''),
    palm: (x, y, s, c) => { const tx = x + 7 * s, ty = y - 40 * s; let f = ''; for (const [dx, dy] of [[-20, 2], [-16, -9], [-5, -15], [8, -14], [18, -6], [20, 5]]) f += `<path d="M${tx},${ty} q${dx * s * .5},${(dy - 9) * s} ${dx * s},${dy * s}" stroke="${c}" stroke-width="${3.4 * s}" fill="none" stroke-linecap="round"/>`; return `<path d="M${x},${y} q${1 * s},${-24 * s} ${7 * s},${-40 * s}" stroke="#6b4a2a" stroke-width="${2.8 * s}" fill="none" stroke-linecap="round"/>${f}`; },
    cypress: (x, y, s, c) => `<ellipse cx="${x}" cy="${y - 19 * s}" rx="${4.2 * s}" ry="${20 * s}" fill="${c}"/>`,
    pine: (x, y, s, c) => `<path d="M${x},${y} l${1.5 * s},${-26 * s}" stroke="#5b4128" stroke-width="${2.4 * s}"/><ellipse cx="${x + 1 * s}" cy="${y - 30 * s}" rx="${17 * s}" ry="${8 * s}" fill="${c}"/><ellipse cx="${x - 8 * s}" cy="${y - 26 * s}" rx="${9 * s}" ry="${5 * s}" fill="${c}"/>`,
    leaf: (x, y, s, c) => `<path d="M${x},${y} l0,${-14 * s}" stroke="#4d3a24" stroke-width="${2.6 * s}"/><circle cx="${x}" cy="${y - 22 * s}" r="${11 * s}" fill="${c}"/><circle cx="${x - 8 * s}" cy="${y - 16 * s}" r="${7 * s}" fill="${c}"/><circle cx="${x + 8 * s}" cy="${y - 17 * s}" r="${7.5 * s}" fill="${c}"/>`,
    bush: (x, y, s, c) => `<ellipse cx="${x}" cy="${y - 3 * s}" rx="${10 * s}" ry="${5 * s}" fill="${c}"/>`
  };
  const trees = (r, t, n, y, c, k = 1, x) => { let s = ''; const xs = []; for (let i = 0; i < n; i++) xs.push((i + .15 + r() * .7) / n * 520); xs.sort((a, b) => a - b); for (const x of xs) s += T[t](x, y + r() * 8, k * (.75 + r() * .5), c, x); return s; };
  const haze = (y, h, c, o = .5) => `<defs><linearGradient id="h${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${o}"/></linearGradient></defs><rect y="${y}" width="520" height="${h}" fill="url(#h${y})"/>`;
  const BIO = {
    kanjon: r => sky('#4f9bd6', '#a8d2ea', '#fbe3bd') + sun(110, 80, '#fff4d0', 90) + clouds(r, '#ffffff', .8, 3) + mesa(r, 150, 78, '#d98a5c', '#bd6c43') + mesa(r, 172, 48, '#c26f44', '#a55732') + ground(168, '#e6c08a', '#c99658') + trees(r, 'palm', 6, 184, '#3d7a35', .95) + road(214, '#b98a58', '#f3d9a8'),
    obala: r => sky('#2e96de', '#8fd2f2', '#f6f1d2') + sun(400, 80, '#fff8dc', 100) + clouds(r, '#fff', .9, 4) + sea(r, 150, 40, '#25a6c8', '#58c8c0') + ground(186, '#f1dfae', '#d8bd80') + trees(r, 'palm', 7, 196, '#2f7d3a', 1.25) + road(214, '#8a7c6c', '#f6ebc8'),
    suhaobala: r => sky('#f09a44', '#f8cf8c', '#fdf0cc') + sun(120, 96, '#fff6d6') + clouds(r, '#fff2d6', .8, 3) + sea(r, 150, 34, '#3f9fc0', '#63b9bf') + hills(r, 186, 12, '#d9a860') + ground(184, '#e2b970', '#bd8c44') + trees(r, 'acacia', 2, 192, '#4c5a22', 1) + trees(r, 'palm', 3, 196, '#3f7a34', 1.05) + road(214, '#a87c4c', '#f4dca6'),
    tropi: r => sky('#3d9ad8', '#a6dcec', '#eaf6dc') + sun(110, 70, '#fff', 90) + clouds(r, '#fff', .95, 4) + hills(r, 140, 60, '#6fae88') + haze(100, 60, '#eaf6e6', .6) + hills(r, 164, 46, '#3f9a55') + hills(r, 182, 24, '#2f8444') + ground(186, '#4a9a48', '#2f7a36') + trees(r, 'palm', 6, 198, '#1f6a2e', 1.2) + road(214, '#6c6a64', '#d6dcc0'),
    kras: r => sky('#5aa2d2', '#b9dcea', '#eef4e0') + sun(400, 80, '#fff', 100) + clouds(r, '#fff', .9, 3) + karst(r, 170, 120, '#8fb7a2', 7) + haze(90, 80, '#eef6ee', .7) + karst(r, 178, 86, '#4f946a', 8) + hills(r, 188, 18, '#2f7f48') + ground(188, '#4a9648', '#2f7836') + trees(r, 'leaf', 5, 198, '#1f6630', .9) + road(214, '#6b6a66', '#d6dcc2')
  };
  // ---------- nova ozadja po državah prog (SVG 520x300, brez napisov) ----------
  const wall = (y, h, c, c2) => { let s = `<rect x="-5" y="${y - h}" width="530" height="${h}" fill="${c}"/>`; for (let x = -5; x < 525; x += 12) s += `<rect x="${x}" y="${y - h - 5}" width="7" height="6" fill="${c}"/>`; for (const x of [40, 150, 262, 372, 480]) s += `<path d="M${x - 15},${y} L${x - 11},${y - h - 12} L${x + 11},${y - h - 12} L${x + 15},${y}Z" fill="${c2}"/><rect x="${x - 12}" y="${y - h - 16}" width="5" height="5" fill="${c2}"/><rect x="${x - 2.5}" y="${y - h - 16}" width="5" height="5" fill="${c2}"/><rect x="${x + 7}" y="${y - h - 16}" width="5" height="5" fill="${c2}"/>`; return s; };
  const dome = (x, y, r, c) => `<rect x="${x - r}" y="${y - r * .5}" width="${2 * r}" height="${r * .5}" fill="#d9b382"/><path d="M${x - r},${y - r * .5} C${x - r * 1.15},${y - r * 1.9} ${x - r * .2},${y - r * 2} ${x},${y - r * 2.5} C${x + r * .2},${y - r * 2} ${x + r * 1.15},${y - r * 1.9} ${x + r},${y - r * .5}Z" fill="${c}"/><path d="M${x},${y - r * 2.5} C${x + r * .2},${y - r * 2} ${x + r * 1.15},${y - r * 1.9} ${x + r},${y - r * .5} L${x + r * .35},${y - r * .5} C${x + r * .5},${y - r * 1.6} ${x + r * .1},${y - r * 2} ${x},${y - r * 2.5}Z" fill="#0003"/>`;
  const minaret = (x, y, h, w) => { let s = `<path d="M${x - w},${y} L${x - w * .62},${y - h} L${x + w * .62},${y - h} L${x + w},${y}Z" fill="#d7a66e"/><path d="M${x + w * .1},${y - h} L${x + w * .62},${y - h} L${x + w},${y} L${x + w * .25},${y}Z" fill="#0002"/>`; for (let i = 1; i < 6; i++) { const yy = y - h * i / 6, ww = w * (1 - .38 * i / 6); s += `<rect x="${x - ww}" y="${yy - 3}" width="${2 * ww}" height="5" fill="${i % 2 ? '#2fb3b0' : '#2a6fb0'}"/>`; } return s + `<rect x="${x - w * .75}" y="${y - h - 5}" width="${w * 1.5}" height="6" fill="#2fb3b0"/>`; };
  const tea = (r, base, amp, c, c2) => { let s = hills(r, base, amp, c); for (let i = 0; i < 7; i++) s += `<path d="M-10,${base - amp * .2 + i * 7} Q130,${base - amp * .75 + i * 7} 260,${base - amp * .3 + i * 7} T530,${base - amp * .4 + i * 7}" stroke="${c2}" stroke-width="2.2" fill="none" opacity=".55"/>`; return s; };
  const paddy = (y, h) => { let s = ''; for (let i = 0; i < 5; i++) { const yy = y + h * i / 5; s += `<rect y="${yy}" width="520" height="${h / 5}" fill="${i % 2 ? '#7fc35a' : '#5fae4c'}"/><rect y="${yy}" width="520" height="1.2" fill="#d6efb0" opacity=".7"/>`; } for (let x = 30; x < 520; x += 74) s += `<path d="M${x},${y} L${x - 26},${y + h}" stroke="#d6efb0" stroke-width="1.2" opacity=".6"/>`; return s; };
  Object.assign(BIO, {
    hiva: r => sky('#f0a04a', '#f7d08c', '#fff0cc') + sun(404, 92, '#fff7d8', 110) + clouds(r, '#fff3d6', .7, 2) + hills(r, 168, 16, '#e3bb7c') + dome(196, 150, 15, '#2fb3b0') + dome(318, 150, 11, '#2a8fc0') + minaret(92, 172, 82, 13) + minaret(430, 172, 50, 8) + wall(182, 30, '#d4a56c', '#c08f56') + ground(182, '#ecc98c', '#d0a05a') + trees(r, 'bush', 5, 196, '#9a9450') + road(214, '#b98f5e', '#f6e2b4'),
    montreal: r => sky('#3f8fd4', '#a9d4ee', '#f4f1dc') + sun(110, 72, '#fff', 90) + clouds(r, '#fff', .9, 4) + hills(r, 152, 34, '#b6683a') + hills(r, 160, 20, '#d08a34') + sea(r, 160, 26, '#3f8fc0', '#5aa7cc') + ground(184, '#8aa04a', '#6c8438') + trees(r, 'leaf', 5, 196, '#d9541e', 1.1) + trees(r, 'leaf', 4, 198, '#f0a020', 1) + trees(r, 'leaf', 3, 199, '#c23a22', .9) + road(214, '#6c6e72', '#e0ddd0'),
    sepang: r => BIO.tropi(r),
    killar: r => sky('#2f78c8', '#8fc2ea', '#e6eef4') + sun(404, 62, '#fff', 80) + clouds(r, '#fff', .9, 2) + peaks(r, 160, 132, '#9aa6b8', '#ffffff') + peaks(r, 172, 84, '#7c8696', '#f2f6fa') + haze(90, 80, '#e6eef6', .45) + mesa(r, 182, 46, '#8a7460', '#6e5a4a') + hills(r, 190, 12, '#6d7a4c') + ground(188, '#8c8a60', '#6c6a46') + trees(r, 'spruce', 7, 196, '#27503a', 1.15) + road(214, '#77706c', '#d9d0c2'),
    mapileng: r => BIO.kras(r),
    ella: r => sky('#4a9cd8', '#b4dcec', '#eef6e0') + sun(110, 70, '#fff', 90) + clouds(r, '#fff', .95, 4) + hills(r, 132, 54, '#7fb69a') + haze(84, 70, '#eef7ee', .7) + tea(r, 160, 44, '#3f9a52', '#1f6a34') + tea(r, 184, 26, '#2f8644', '#17582a') + ground(190, '#3f9648', '#2a7434') + trees(r, 'leaf', 4, 198, '#1d5e2c', .9) + trees(r, 'palm', 2, 198, '#226a30', .9) + road(214, '#6a6a68', '#d6dcc4'),
    mombasa: r => BIO.obala(r),
    buriram: r => sky('#3f9ad8', '#a9dcee', '#f2f6d8') + sun(404, 76, '#fffbe4', 100) + clouds(r, '#fff', .95, 5) + hills(r, 150, 18, '#7fae8a') + cone(150, 152, 30, '#6f9a78') + haze(110, 50, '#eef6e0', .5) + paddy(152, 40) + ground(190, '#5aa648', '#3d8438') + trees(r, 'palm', 5, 198, '#1f6a2e', 1.15) + road(214, '#6e6c68', '#e0dcc2'),
    ghoufi: r => BIO.kanjon(r),
    luanda: r => BIO.suhaobala(r)
  });
  const svgbg = (b, seed, par = 'xMidYMax slice') => 'url(\'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" preserveAspectRatio="${par}">${BIO[b](rnd(seed))}</svg>`).replace(/'/g, '%27') + '\')';
  // ---------- podatki: pokali razredov iz igre (proge, km, stopnja), države po js/tracks/ ----------
  const DRZ = { hiva: 'uzbekistan', montreal: 'canada', sepang: 'malaysia', killar: 'india', mapileng: 'vietnam', ella: 'sri-lanka', mombasa: 'kenya', buriram: 'thailand', ghoufi: 'algeria', luanda: 'angola' };
  const A = window.__game.kariera().atlas, EVS = {}; A.stopnje.forEach(s => s.dogodki.forEach(e => EVS[e.id] = e));
  // cars: [id, x (m od levega roba), vrsta 0 = zadaj … 2 = spredaj]
  const CUPS = [
    { id: 'r-tovornjaki', t: 'TRUCK', st: 2, cars: [['zrcalni-w', .6, 0], ['cisterna-b', 10.2, 1], ['titan-y', .5, 2], ['kamen-o', 6.4, 2]] },
    { id: 'r-teren', t: 'OFF-ROAD', st: 1, cars: [['tur-w', 1.2, 0], ['medved-o', 9.2, 0], ['gozdar-r', 17, 0], ['truck-b', .3, 2], ['hrosc-g', 6.6, 2], ['pescenjak-y', 12.2, 2], ['medved-o', 99, 9]] },
    { id: 'r-klasika', t: 'CLASSIC', st: 3, cars: [['muscle-r', 1, 1], ['jastreb-b', 6.6, 1], ['gad-y', 12, 1], ['blisk-w', 17.6, 1]] },
    { id: 'r-mali', t: 'SMALL CARS', st: 0, cars: [['pico-b', 1.4, 1], ['p206-o', 6.8, 1], ['kolibri-g', 12, 1], ['miska-y', 17, 1]] }
  ];
  const ICO = { road: '<svg viewBox="0 0 16 16"><path d="M5.2 2h1.6L5.6 14H2.4zM9.2 2h1.6l2.8 12h-3.2zM7.5 3h1v2h-1zm0 4h1v2h-1zm0 4h1v2h-1z" fill="currentColor"/></svg>', flag: '<svg viewBox="0 0 16 16"><path d="M3 1.5h1.2v13H3z" fill="currentColor"/><path d="M4.6 2.5h8.4l-2 3 2 3H4.6z" fill="currentColor"/></svg>', cup: '<svg viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1 1.7V7zm12 0h-1v2.7A2 2 0 0 0 18 8z" fill="currentColor"/></svg>' };
  const W = P ? 346 : 256, PX = W / 24.2, ROW = [30, 17, 5].map(v => v * PX / 14.3);   // PX = skupno merilo (px/m) za VSE kartice
  const car = ([id, x, row]) => { if (row > 2) return ''; const c = CARS[id], w = c.w * PX / c.pxm; return `<div class="car" style="left:${(x * PX).toFixed(1)}px;width:${w.toFixed(1)}px;bottom:${ROW[row]}px;z-index:${row + 2}"><i class="gs"></i><img class="rf" src="${c.src}" alt=""><img src="${c.src}" alt=""></div>`; };
  const art = (tr, i) => {
    if (V === '1') return `<div class="bg" style="background-image:${svgbg(tr[0], 11 + i)}"></div>`;
    if (V === '2') return `<div class="bg tri">${tr.map((t, k) => `<i class="p${k}" style="background-image:${svgbg(t, 21 + i * 3 + k)}"></i>`).join('')}<u class="d1"></u><u class="d2"></u></div>`;
    return `<div class="bg trk" style="background-image:${svgbg(tr[0], 31 + i)}"><s></s>${tr.map((t, k) => `<i class="p${k}"><img src="assets/tracks/${t}.webp" alt=""></i>`).join('')}<b class="as"></b></div>`;
  };
  ol.innerHTML = CUPS.map((c, i) => { const e = EVS[c.id], tr = e.tracks, stars = [0, 1, 2].map(k => k < c.st ? '★' : '<s>★</s>').join('');
    return `<li class="k"><div class="art">${art(tr, i)}<div class="cars">${c.cars.map(car).join('')}</div><div class="ck"></div>
      <div class="top"><div class="lft"><span class="fl">${tr.map(t => `<i style="background-image:url('assets/flags/${DRZ[t]}.svg')"></i>`).join('')}</span><span class="bd">${ICO.road}${e.km} km<em></em>${ICO.flag}${tr.length} races</span></div><span class="tro${c.st === 3 ? ' gold' : ''}">${ICO.cup}</span></div></div>
      <div class="bt"><i class="bar"></i><div class="tx"><b>${c.t}</b><small>Class cup · Stage ${e.stopnja} <span class="st">${stars}</span></small></div><button class="yb">OPEN ›</button></div></li>`; }).join('');
  list.classList.add('p86', 'v' + V, P ? 'pt' : 'ls');
  const hd = list.querySelector('header'); hd.querySelector('b').textContent = 'CLASS CUPS'; const sm = hd.querySelector('small'); if (sm) sm.textContent = '★ 6/12';
  const AH = P ? 150 : 122;
  const css = document.createElement('style'); css.textContent = `
  .atl-list.ad.p86{background:linear-gradient(#0d1512f2,#070b0af7);border:1px solid #2c3a33;box-shadow:0 10px 40px #000a}
  .atl-list.ad.p86>header{position:relative;border-bottom:0;background:linear-gradient(#141f1a,#0b1210)}
  .atl-list.ad.p86>header::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#3ef06a,#8dff6a 40%,#3ef06a00);box-shadow:0 0 10px #3ef06acc}
  .p86 ol{display:grid!important;gap:10px!important;padding:10px!important;grid-template-columns:${P ? '1fr' : '1fr 1fr 1fr'}!important;align-content:start;justify-content:center;grid-auto-rows:max-content;overflow-y:auto}
  .atl-list.ad.p86{max-height:calc(100vh - ${P ? 64 : 14}px)!important;${P ? 'height:calc(100vh - 64px)!important;' : ''}${P ? '' : 'width:816px!important;max-width:calc(100vw - 20px)!important;'}}
  .atl-list.p86 li{list-style:none;margin:0;display:block;padding:0;gap:0;opacity:1;background:#0a100e;width:${W}px;justify-self:center}
  .atl-list.p86 li>div{flex:none;gap:0}
  .p86 .k{position:relative;overflow:hidden;border-radius:14px;border:1.5px solid #58f57c;box-shadow:0 0 0 1px #06260f,0 0 12px #3ef06a8c,inset 0 0 20px #3ef06a2e;color:#fff;isolation:isolate;box-sizing:content-box}
  .p86 .art{position:relative;height:${AH}px;overflow:hidden;display:block!important}
  .p86 .bg{position:absolute;inset:0;background-size:cover;background-position:center bottom}
  .p86 .bg.tri i{position:absolute;top:0;bottom:0;background-size:cover;background-position:center bottom}
  .p86 .tri .p0{left:0;width:40%;clip-path:polygon(0 0,100% 0,82% 100%,0 100%)}.p86 .tri .p1{left:32.8%;width:34.4%;clip-path:polygon(21% 0,100% 0,79% 100%,0 100%)}.p86 .tri .p2{left:60%;width:40%;clip-path:polygon(18% 0,100% 0,100% 100%,0 100%)}
  .p86 .tri u{position:absolute;top:-6px;bottom:-6px;width:3px;background:#fff;box-shadow:0 0 8px #3ef06a,0 0 2px #000;transform:skewX(-${(Math.atan(.072 * W / AH) * 180 / Math.PI).toFixed(1)}deg)}.p86 .tri .d1{left:36.4%}.p86 .tri .d2{left:63.6%}
  .p86 .trk s{position:absolute;inset:0;background:linear-gradient(#081420d9,#0c1c2acc 55%,#0a1410e6);backdrop-filter:saturate(.7)}
  .p86 .trk i{position:absolute;top:8%;height:62%;width:36%;display:flex;align-items:center;justify-content:center}.p86 .trk .p0{left:15%}.p86 .trk .p1{left:44%;top:2%}.p86 .trk .p2{left:66%;top:10%}
  .p86.pt .trk .p0{left:20%;top:16%}
  .p86 .trk i img{max-width:100%;max-height:100%;filter:drop-shadow(0 0 5px #3ef06a99) drop-shadow(0 3px 5px #000a)}
  .p86 .trk .as{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(#3b4148,#23272c);border-top:2px solid #e9edf0;box-shadow:0 -6px 16px #0008}
  .p86 .trk .as::after{content:"";position:absolute;left:0;right:0;top:46%;height:2px;background:repeating-linear-gradient(90deg,#fff 0 16px,#0000 16px 34px);opacity:.75}
  .p86 .cars{position:absolute;inset:0;display:block!important}
  .p86 .car{position:absolute}.p86 .car img{display:block;width:100%;position:relative;filter:drop-shadow(0 2px 2px #0007)}
  .p86 .car .rf{position:absolute;left:0;top:100%;transform:scaleY(-1);opacity:.22;-webkit-mask:linear-gradient(#0000 55%,#000);mask:linear-gradient(#0000 55%,#000);filter:blur(.6px);margin-top:-7%}
  .p86 .car .gs{position:absolute;left:4%;right:2%;bottom:-3px;height:9px;border-radius:50%;background:radial-gradient(closest-side,#000b,#0000)}
  .p86 .ck{position:absolute;left:0;right:0;bottom:0;height:26px;background:conic-gradient(#fff 25%,#0000 0 50%,#fff 0 75%,#0000 0) 0 0/13px 13px;opacity:.13;-webkit-mask:linear-gradient(#0000,#000);mask:linear-gradient(#0000,#000);z-index:9;display:block!important;pointer-events:none}
  .p86 .top{position:absolute;left:8px;right:8px;top:8px;display:flex!important;flex-direction:row!important;justify-content:space-between;align-items:flex-start;z-index:10}
  .p86 .lft{display:flex;flex-direction:column;gap:5px;align-items:flex-start}
  .p86 .fl{display:flex;gap:4px}.p86 .fl i{width:27px;height:19px;border-radius:5px;background-size:cover;background-position:center;box-shadow:0 0 0 1.5px #ffffffe6,0 1px 4px #0009}
  .p86 .bd{display:inline-flex;align-items:center;gap:5px;height:23px;padding:0 8px;border-radius:8px;background:#0a120fd9;border:1px solid #ffffff2e;font:700 11.5px/1 var(--f-ui);color:#fff;white-space:nowrap}.p86 .bd svg{width:13px;height:13px;color:#7dff8e}.p86 .bd em{width:1px;height:12px;background:#fff4}
  .p86 .tro{width:34px;height:34px;border-radius:10px;background:#0a120fd9;border:1px solid #ffffff2e;display:grid;place-items:center;color:#c9d2cc}.p86 .tro.gold{color:#ffd23a;border-color:#ffd23a99;box-shadow:0 0 10px #ffcf3a66}.p86 .tro svg{width:21px;height:21px}
  .p86 .bt{position:relative;display:flex!important;flex-direction:row!important;align-items:center;gap:9px!important;padding:8px 10px 9px;background:linear-gradient(#101a15,#0a100e);border-top:1px solid #58f57c66}
  .p86 .bar{flex:none;width:4px;height:32px;border-radius:2px;background:#3ef06a;box-shadow:0 0 8px #3ef06a}
  .p86 .tx{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}.p86 .tx b{font:900 17px/1 var(--f-ui);letter-spacing:.6px}.p86 .tx small{font:600 11.5px/1 var(--f-ui);color:#b9c7be}
  .p86 .st{color:#ffd23a;letter-spacing:1px;margin-left:3px}.p86 .st s{text-decoration:none;color:#ffffff40}
  .p86 .yb{flex:none;height:32px;padding:0 13px;border:0;border-radius:9px;background:linear-gradient(#ffe45c,#ffc21a 60%,#f2a900);color:#1b1500;font:900 13px/1 var(--f-ui);letter-spacing:.4px;box-shadow:0 2px 0 #a86f00,0 0 12px #ffcf3a66,inset 0 1px 0 #fff8}
  `; root.appendChild(css);
})();
