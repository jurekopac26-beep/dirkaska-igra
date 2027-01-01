/* Garaža brez polic (29. 12. 2026): klik ali dotik na del avta ga modro obrobi in odpre majhno ploskev z izbiro zanj; »Odpri meni« pokaže
   vse dele po skupinah, servis in barvo. Prej so bili deli na policah in v predalih. Cene, denar, vgradnjo in shranjevanje dela
   js/garage.js (W), sliko in kamero js/garage3d.js (Garage3D); tukaj so samo izbira, ploskev in prostor za avto.
   RISBE: drawn pictures of the parts the garage has no picture for, or only a few specks. P: the parts on the car (points, tap, outline,
   options, preview, buying). M: the row above the cars' buttons, the panel and the menu. */
window.GarageKlik = (() => {
  const tr = (s, ...a) => Lang.tr(s, ...a); let P = null, M = null;
  const RISBE = (() => {
    const D = '<defs><radialGradient id="s"><stop stop-opacity=".36"/><stop offset="1" stop-opacity="0"/></radialGradient><linearGradient id="k" x2="1" y2="1"><stop stop-color="#f1f3f6"/><stop offset=".5" stop-color="#aeb6c1"/><stop offset="1" stop-color="#717a88"/></linearGradient><linearGradient id="l" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".25"/></linearGradient><linearGradient id="m" x2="1"><stop stop-opacity=".3"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></linearGradient></defs>';
    const uri = (s) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" width="176" height="176">' + D + s + '</svg>');
    const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0'), tla = (y, r) => '<ellipse cx="44" cy="' + y + '" rx="' + r + '" ry="5" fill="url(#s)"/>';
    // (a piece of a ring between two angles, degrees from the right, clockwise)
    const lok = (x, y, r0, r1, a, b) => { const p = (r, t) => (x + r * Math.cos(t * Math.PI / 180)).toFixed(1) + ' ' + (y + r * Math.sin(t * Math.PI / 180)).toFixed(1); return 'M' + p(r0, a) + 'L' + p(r1, a) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + p(r1, b) + 'L' + p(r0, b) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + p(r0, a) + 'z'; };
    const krog = (x, y, r, f, o) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o || '') + '/>';
    const plosca = krog(42, 43, 32, 'url(#k)', ' stroke="#59616e" stroke-width="1.4"') + Array.from({ length: 12 }, (_, i) => krog((42 + 24 * Math.cos(i * 0.5236)).toFixed(1), (43 + 24 * Math.sin(i * 0.5236)).toFixed(1), 1.7, '#59616e')).join('') + krog(42, 43, 15.5, '#59616e') + krog(42, 43, 13, 'url(#k)')
      + Array.from({ length: 5 }, (_, i) => krog((42 + 7.6 * Math.cos(i * 1.2566 - 1.57)).toFixed(1), (43 + 7.6 * Math.sin(i * 1.2566 - 1.57)).toFixed(1), 1.6, '#3a414d')).join('');
    const AVTO = 'M7 55c-1-7 2-10 9-12l9-2 11-9c2-1 4-2 7-2h11c6 0 10 2 14 6l7 6c6 1 8 4 8 9v4z', VZM = ['#c3cad4', '#dc3126', '#c3cad4', '#c3cad4', '#f0b91e', '#f0b91e', '#dc3126', '#8a45d0', '#2f74e0', '#2f74e0', '#2f74e0', '#2fa653', '#dc3126', '#f07f1d', '#f0b91e', '#c99a35'];
    const AMO = ['#4b5361', '#f0b91e', '#f0b91e', '#dc3126', '#dc3126', '#2f74e0', '#2f74e0', '#c99a35', '#dc3126', '#2f74e0', '#f07f1d', '#2fa653', '#c99a35', '#f0b91e', '#2f74e0', '#dc3126'], STA = ['#2b303a', '#2b303a', '#dc3126', '#dc3126', '#2f74e0', '#2f74e0', '#f0b91e', '#f0b91e', '#dc3126', '#dc3126', '#2f74e0', '#2f74e0', '#c99a35', '#c99a35', '#c3cad4', '#f07f1d'];
    return {
      celjusti: (t, j, c) => { const b = [['#d8261d', '#f6bd1b', '#cc9a2c', hex(c)], ['#d8261d', '#f6bd1b', '#cc9a2c', hex(c)], ['#c4271f', '#e6b11d', '#bd8f2d', '#d8261d'], ['#e83a2f', '#2f7fe0', '#dcae3c', '#dfe3ea']][t][j], s = lok(42, 43, 17, 37, -62, 34);
        return uri(tla(81, 30) + plosca + '<path d="' + s + '" fill="' + b + '" stroke="' + b + '" stroke-width="4" stroke-linejoin="round"/>' + (t === 2 && j === 3 ? '<path d="' + lok(42, 43, 17, 37, -14, 34) + '" fill="#22262e" stroke="#22262e" stroke-width="4" stroke-linejoin="round"/>' : '') + '<path d="' + s + '" fill="url(#l)"/><path d="' + lok(42, 43, 24.5, 26.5, -50, 22) + '" fill="#fff" opacity=".55"/>'); },
      zmigavci: (t, j) => { const k = t * 4 + j + 1, krom = k === 4 || k === 8 || k === 16, b = ['#ffae2b', '#e9edf2', '#59616f', '#ffae2b', '#e9edf2', '#59616f', '#ffae2b', '#ffae2b', '#ffae2b', '#59616f', '#ffae2b', '#ffae2b', '#e9edf2', '#59616f', '#ffae2b', '#ffae2b'][k - 1], O = '#ff8a14';   // (each its own: what lights and how it runs)
        const okno = 'M13 36q0-5 5-5h48q9 0 8 9l-1.5 12q-.8 5-5.5 5H18q-6 0-6-6z', luc = '<path d="M8 34q1-8 9-8h50q15 0 13 15l-2 13q-1 8-9 8H16q-9 0-9-9z" fill="' + (krom ? 'url(#k)' : '#23272f') + '"/><path d="' + okno + '" fill="' + b + '"/><path d="' + okno + '" fill="url(#l)"/>';
        const puscice = (y, c, w, d) => [0, 1, 2, 3].map((i) => '<path d="M' + (21 + i * 12) + ' ' + (y - (d || 7)) + 'l' + (d || 7) + ' ' + (d || 7) + '-' + (d || 7) + ' ' + (d || 7) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (0.4 + i * 0.2) + '"/>').join('');
        const kocke = (n, h, c, o) => Array.from({ length: n }, (_, i) => { const w = 50 / n, v = h(i); return '<rect x="' + (18 + i * w).toFixed(1) + '" y="' + (44 - v / 2) + '" width="' + (w - 2.4).toFixed(1) + '" height="' + v + '" rx="1.5" fill="' + c + '" opacity="' + (o ? 0.3 + 0.7 * i / (n - 1) : 1).toFixed(2) + '"/>'; }).join('');
        const trak = (y) => '<rect x="17" y="' + y + '" width="52" height="4.5" rx="2.2" fill="#fff" stroke="#9fb4cc" stroke-width=".8"/>';
        if (k === 7) return uri(tla(74, 30) + '<path d="M14 30q2-10 14-11l28-2q17 0 19 17l1 11q0 11-11 11H26q-11 0-12-11z" fill="#2b303a"/><path d="M14 30q2-10 14-11l28-2q17 0 19 17l1 11q0 11-11 11H26q-11 0-12-11z" fill="url(#l)"/><path d="M36 56h16l4 14H40z" fill="#23272f"/>' + [0, 1, 2, 3, 4, 5].map((i) => krog(24 + i * 8.6, 41 - i * 0.6, 3.1, O)).join(''));
        if (k === 11) return uri(tla(80, 34) + [0, 36].map((y) => '<g transform="translate(6.5 ' + (y - 6) + ') scale(.85 .8)">' + luc + (y ? '<path d="' + okno + '" fill="#d8261d" opacity=".55"/>' : '') + puscice(44, '#fff6d6', 4.5) + '</g>').join(''));
        return uri(tla(70, 34) + luc + (t === 0 ? krog(43, 44, 6.5, O) + krog(43, 44, 3, '#fff0c0') : t === 1 ? [0, 1, 2, 3, 4, 5].map((i) => krog(21 + i * 9, 44, 2.9, O)).join('') : k === 9 ? puscice(44, '#fff6d6', 4) : k === 10 ? puscice(44, O, 4) : k === 12 ? kocke(7, (i) => 5 + i * 2.6, '#fff6d6', 1)
          : k === 13 ? kocke(3, () => 13, O) : k === 14 ? kocke(6, () => 15, O, 1) : k === 15 ? puscice(40, '#fff6d6', 3.6, 5.5) + trak(49) : trak(33) + puscice(44, O, 3.4, 4.5) + trak(50.5))); },
      luc_pod_avtom: (t, j, c) => { const R = '#ff4334', Y = '#ffc12e', Z = '#2fcf5f', M = '#3d9dff', V = '#a052ff', C = '#20d0ff', O = '#ff30c0', k = t * 4 + j + 1, obroc = k === 14 ? M : k === 16 ? Y : '';   // (each as js/deli/barve.js, GLOW, lights it: its colours, rings in the wheels, arrows where they run)
        const b = [[M], ['#22dccb'], [V], [R], [C, O], [R, C, O, R], [C, O, C], ['#4b2a80', V, '#4b2a80'], [R, Z, M], [R, Y, Z, M, V], [V, M, Z, Y, R], [Y, C, C, Y], ['#e4f3ff'], [M], [R, '#ff8a7a', R], [V, M, Z, Y, R]][k - 1], n = b.length, w = 76 / n;
        return uri('<filter id="f" x="-.3" y="-1" width="1.6" height="3"><feGaussianBlur stdDeviation="3.2"/></filter><g filter="url(#f)">' + b.map((q, i) => '<ellipse cx="' + (6 + w * (i + 0.5)) + '" cy="63" rx="' + w * 0.62 + '" ry="8.5" fill="' + q + '"/>').join('') + '</g>' + b.map((q, i) => '<rect x="' + (15 + 58 * i / n) + '" y="57.5" width="' + 58 / n + '" height="3" fill="' + q + '"/>').join('')
          + '<path d="' + AVTO + '" fill="' + hex(c) + '"/><path d="' + AVTO + '" fill="url(#l)"/><path d="M31 41l9-7q2-1 4-1h4v8zM51 33h4q6 0 10 4l4 4H51z" fill="#27303f"/>' + [22, 66].map((x) => krog(x, 55, 7.5, '#1d2026') + (obroc ? krog(x, 55, 6.2, obroc) + krog(x, 55, 4.6, '#1d2026') + krog(x, 55, 3, '#c3cad4') : krog(x, 55, 4, '#c3cad4'))).join('')
          + (k === 11 || k === 16 ? [30, 44, 58].map((x) => '<path d="M' + x + ' 69l6 5-6 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>').join('') : '')); },
      crte: (t, j, c) => { const b = j === 1 ? [[27, 12], [49, 12]] : j === 2 ? [[29, 9], [50, 9]] : j === 3 ? [[31, 9], [48, 9]] : [[33, 7], [48, 7]], s = 'M18 80q-6-30 2-60 2-9 10-10 14-3 28 0 8 1 10 10 8 30 2 60-26 6-52 0z', q = ['#f6f7f9', '#f6f7f9', '#e8ebf0', '#fdfbf4'][t];
        return uri('<clipPath id="c"><path d="' + s + '"/></clipPath>' + tla(83, 32) + '<g clip-path="url(#c)"><path d="' + s + '" fill="' + hex(c) + '"/>' + b.map((r, i) => (j === 2 ? '<rect x="' + (r[0] - 3) + '" y="0" width="1.6" height="88" fill="' + q + '"/><rect x="' + (r[0] + r[1] + 1.4) + '" y="0" width="1.6" height="88" fill="' + q + '"/>' : '') + '<rect x="' + r[0] + '" y="0" width="' + r[1] + '" height="88" fill="' + (j === 3 && i ? '#f6bd1b' : q) + '"/>').join('')
          + '<path d="' + s + '" fill="url(#' + (t > 1 ? 'm' : 'l') + ')"/></g><path d="' + s + '" fill="none" stroke="#10151e" stroke-opacity=".35" stroke-width="1.5"/>'); },
      vzmeti: (t, j) => { const b = VZM[t * 4 + j], z = [0, 1, 2, 3, 4], y = (i) => 20 + i * 10.5;
        return uri(tla(81, 24) + z.map((i) => '<path d="M27 ' + (y(i) + 7) + 'L61 ' + y(i) + '" stroke="#000" stroke-opacity=".42" stroke-width="7" stroke-linecap="round"/>').join('') + z.slice(0, 5).map((i) => '<path d="M27 ' + (y(i) + 7) + 'Q44 ' + (y(i) + 15) + ' 61 ' + (y(i) + 10.5) + '" fill="none" stroke="' + b + '" stroke-width="7.5" stroke-linecap="round"/><path d="M29 ' + (y(i) + 6) + 'Q44 ' + (y(i) + 13) + ' 59 ' + (y(i) + 9) + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>').join('')
          + '<rect x="22" y="13" width="44" height="7" rx="3" fill="#3a414d"/><rect x="22" y="76" width="44" height="6" rx="3" fill="#3a414d"/>'); },
      amortizerji: (t, j) => { const b = AMO[t * 4 + j], z = [0, 1, 2, 3], y = (i) => 24 + i * 8;
        return uri(tla(83, 18) + '<rect x="40" y="10" width="8" height="34" fill="url(#k)"/><rect x="34" y="42" width="20" height="36" rx="4" fill="' + b + '"/><rect x="34" y="42" width="20" height="36" rx="4" fill="url(#m)"/>' + (t ? z.map((i) => '<path d="M29 ' + (y(i) + 5) + 'Q44 ' + (y(i) + 11) + ' 59 ' + (y(i) + 6) + '" fill="none" stroke="#2b303a" stroke-width="4.5" stroke-linecap="round"/>').join('') + '<rect x="28" y="56" width="32" height="5" rx="2" fill="#2b303a"/>' : '')
          + (t > 1 ? '<rect x="60" y="44" width="11" height="28" rx="5" fill="' + b + '"/><rect x="60" y="44" width="11" height="28" rx="5" fill="url(#m)"/><path d="M54 50h7" stroke="#2b303a" stroke-width="4"/>' : '') + krog(44, 10, 6, '#3a414d') + krog(44, 10, 2.6, '#c3cad4') + krog(44, 79, 6, '#3a414d') + krog(44, 79, 2.6, '#c3cad4') + '<rect x="29" y="19" width="30" height="5" rx="2.5" fill="#3a414d"/>'); },
      stabilizatorji: (t, j) => { const b = STA[t * 4 + j], p = 'M12 24v18q0 12 12 12h40q12 0 12-12V24', w = 5 + t * 1.2;
        return uri(tla(74, 34) + '<path d="' + p + '" fill="none" stroke="' + b + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + p + '" transform="translate(0 -1.2)" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/>' + [28, 60].map((x) => '<rect x="' + (x - 6) + '" y="46" width="12" height="16" rx="3" fill="#3a414d"/>' + krog(x, 65.5, 2, '#c3cad4')).join('') + [12, 76].map((x) => krog(x, 22, 6, '#3a414d') + krog(x, 22, 2.6, '#c3cad4')).join('')); },
    };
  })();
  function deli(W) {
    const G = Garage3D, T = THREE, EL = GarageShop.EL, P = { G, W, T, EL };
    // (the garage's saved state is another object after a load: always asked for)
    const S = P.S = { get cars() { return W.S.cars; }, get car() { return W.S.car; }, get money() { return W.S.money; } }, car = () => S.cars[S.car], nm = (p) => p[Lang.cur === 'en' ? 1 : 0]; P.car = car; P.nm = nm;   // (nm: a [Slovenian, English] pair in the page's language)
    const _d = new T.Vector3(), scr = () => { const c = G.renderer.domElement; return [c.clientWidth, c.clientHeight]; };
    P.carBox = () => G.bodyBox(); P.moving = () => G.moving;
    const _v = new T.Vector3();
    P.scr = scr;
    P.toScreen = (p) => { const c = G.renderer.domElement; _v.copy(p).project(G.camera); return [(_v.x * 0.5 + 0.5) * c.clientWidth, (0.5 - _v.y * 0.5) * c.clientHeight, _v.z]; };

    // the wheels (the middle of the outer face, where it looks, the radius) and the tail of the car, in the room
    P.kolesa = () => { const cv = G.cur, g = cv.v.grp; cv.root.updateMatrixWorld(true);
      return cv.wheels.map(w => { const q = Math.sign(w.z) || 1; return { p: g.localToWorld(new T.Vector3(w.x, w.y, w.z + q * (w.wd || 0.2) / 2)), n: new T.Vector3(0, 0, q), r: w.r }; }); };
    // (P2f: the wheel under the finger by its outer face, as its mark is drawn: which one, and how far from its middle, x its radius; the rim ends at G.rimOf)
    P.kolo = (x, y) => { const c = G.renderer.domElement, o = G.camera.position, d = new T.Vector3(x / c.clientWidth * 2 - 1, 1 - y / c.clientHeight * 2, 0.5).unproject(G.camera).sub(o); let b = null;
      P.kolesa().forEach((k, i) => { if (P.faces(k) <= 0) return; const t = (k.p.z + k.n.z * 0.004 - o.z) / d.z, r = t > 0 ? Math.hypot(o.x + d.x * t - k.p.x, o.y + d.y * t - k.p.y) / k.r : 1e9; if (!b || r < b.r) b = { i, r, k }; }); return b; };
    P.zadaj = () => { const b = P.carBox(); return { p: new T.Vector3(b.min.x, b.max.y * 0.45, (b.min.z + b.max.z) / 2), n: new T.Vector3(-1, 0, 0) }; };
    // the car's rectangle on the screen [x0, y0, x1, y1]
    P.okvir = () => { const b = P.carBox(), o = [1e9, 1e9, -1e9, -1e9], q = new T.Vector3(); for (let i = 0; i < 8; i++) { const a = P.toScreen(q.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); o[0] = Math.min(o[0], a[0]); o[1] = Math.min(o[1], a[1]); o[2] = Math.max(o[2], a[0]); o[3] = Math.max(o[3], a[1]); } return o; };
    // is the point turned to the camera (and by how much)
    P.faces = (q) => _d.copy(G.camera.position).sub(q.p).normalize().dot(q.n);

    /* ---------------- the parts: names, options, prices, pictures ---------------- */
    const deli = (parts) => { const o = {}; for (const e in parts) o[e] = parts[e][0] * 4 + parts[e][1] + 1; return o; };
    const BARVE = W.COLORS, barva = (k) => '#' + BARVE[k][0].toString(16).padStart(6, '0');   // (the paint: the sixteen colours the game offers, free; its number is the colour's)
    // (P2l: the rear pair of side doors, 'vrata2': an element of this menu alone, bought, drawn and priced as the doors; until chosen on its own it is as the front pair)
    const osn = (el) => el === 'vrata2' ? 'vrata' : el, dvojna = P.dvojna = (id = S.car) => { const m = Core.MODELS.find(x => x.id === id), d = m && m.def && m.def.mounts && m.def.mounts.vrata; return !!(d && d.zadaj); }; P.osn = osn;
    const has = (el) => { if (el === 'barva') return car().color; const q = car().parts, v = q[el] || q[osn(el)]; return v ? v[0] * 4 + v[1] + 1 : 0; };   // (0: as it came from the factory)
    P.has = has; P.ime = (el) => el === 'vrata2' ? tr('Zadnja vrata') : el === 'vrata' && dvojna() ? tr('Sprednja vrata') : nm(EL[el].n); P.num = (n) => Lang.thou ? Lang.thou(n) : String(n);
    // številke avta (prej na zaslonih sprednje police): hitrost, oprijem, moč, masa
    P.stevilke = () => {
      const M = G.cur && G.cur.M; if (!M) return []; const A = Core.ARC && (Core.ARC[M.id] || Core.ARC.kaze), g = M.gears && M.gears.length ? Math.min(...M.gears) : 0;
      const v = g && M.final > 0 && M.redline > 0 && M.rw > 0 ? M.redline / (g * M.final) * Math.PI / 30 * M.rw * 3.6 : 0, o = A ? 10 * (6.5 + 17 * (A.amax * (1 + (M.aero || 0) * 1111) - 1.72)) : 50;
      return [[Math.round(v), 'km/h'], [Math.max(1, Math.min(100, Math.round(o))), tr('oprijem')], [Math.round(M.kw || 0), 'kW'], [Math.round(M.mass || 0), 'kg']];
    };
    // (W.zastonj: opened from Single race, js/garage.js: every part and the service free there)
    P.owns = (el, k) => k === 0 || W.zastonj() || el === 'barva' || !!(car().have && car().have[osn(el)] && car().have[osn(el)].includes(k)) || has(el) === k;
    // (P2i, 1. 1. 2027: a light too has sixteen: its own of the factory (its name in js/garage.js, D4) and fifteen of the game's list, without
    // the one that looks most like another (BREZ16: three are the factory's own look sold again, »Barvni, vodotesni« is the plain strips).
    // Who has bought that one keeps it, and the one it resembles (the second number) is left out instead: nothing bought is lost)
    const BREZ16 = { zarometi: [1, 2], zadnje_luci: [1, 9], zmigavci: [1, 2], luc_pod_avtom: [7, 5] };
    P.options = (el) => { if (el === 'barva') return W.offer(car().color).map((k) => ({ k, ime: tr(BARVE[k][1]), cena: 0, barva: barva(k) })); el = osn(el);
      const D = W.D4[el], B = BREZ16[el], v = has(el), ima = (car().have && car().have[el]) || [], b = D && ([...B, 3, 4, 6, 8].find(k => k !== v && !ima.includes(k)) || B.find(k => k !== v));
      if (D) { const o = [{ k: 0, ime: nm(D[0][0]), cena: 0 }]; EL[el].c.forEach((tab, t) => tab[1].forEach((x, j) => { const k = t * 4 + j + 1; if (k !== b) o.push({ k, t, j, ime: nm(x[0]), cena: W.price(el, t, j) }); })); return o; }
      const o = [{ k: 0, ime: tr('Serijsko'), cena: 0, serijsko: !!EL[el].s }]; EL[el].c.forEach((tab, t) => tab[1].forEach((x, j) => EL[el].s && !t && !j || GarageShop.ni(el, t, j) || o.push({ k: t * 4 + j + 1, t, j, vrsta: nm(tab[0]), ime: nm(x[0]), cena: W.price(el, t, j) }))); return o; };
    const pics = new Map();
    // (the car's own part: the garage draws it only for a car without a kit, from the whole car; a kit's stock part asked the same way)
    const serijski = (M) => { let x = 0; return new Proxy(M, { get: (t, p) => p === 'kit' && !x++ ? false : t[p] }); };
    // the part's picture, kept by car, part and colour: the garage's own drawer of pictures; the drawn ones (RISBE) where it has none; a
    // kit's stock wheel on its own rim (as the nuts' picture has it)
    const NA_KOLESU = ['platisca', 'celjusti', 'zavore', 'matice', 'dim_gum', 'vzmeti', 'amortizerji', 'stabilizatorji'];
    // (P2n: the film's picture shows the pane tapped (P.sipa; the left and the right one look the same), from the list the near door's; the
    // pictures begun for another pane and not yet done are let go)
    const sipa = (el) => el !== 'zatemnitev' ? '' : (P.sipa || 'doorR').replace(/L(?=\d*$)/, 'R');
    P.pic = (el, k, cb, vrsta) => { el = osn(el);
      if (k && RISBE[el]) { cb(RISBE[el]((k - 1) >> 2, (k - 1) & 3, G.cur.spec.color)); return; }
      if (!k && G.cur.M.kit && NA_KOLESU.includes(el)) { el = 'matice'; k = 1; }
      const cv = G.cur, ok = sipa(el), key = cv.M.id + '|' + el + '|' + k + '|' + cv.spec.color + (ok && '|' + ok), q = pics.get(key); if (q && (q.u || q.j && q.j.done)) { cb(q.u); return; }   // (done without a picture: nothing to draw, the icon at once, the second time too)
      if (q) { q.w.push(cb); if (q.j && q.j.rank > (vrsta || 1)) q.j.rank = vrsta || 1; return; }   // (one begun ahead, its part opened now: no longer the last in the queue)
      if (ok) for (const [x, y] of pics) if (!y.u && y.j && !y.j.done && x.startsWith(cv.M.id + '|' + el + '|') && !x.endsWith('|' + ok)) { y.j.stop(); pics.delete(x); }
      const it = { u: null, w: [cb] }; pics.set(key, it);
      try { it.j = G.work(G.partThumbG(k ? cv.M : serijski(cv.M), el, k, cv.spec.color, undefined, ok), vrsta || 1, (u) => { it.u = u; it.w.forEach(f => f(u)); it.w = []; }); } catch (e) { pics.delete(key); }
    };
    // (a part this car's model has no shape of its own for (a wing on an off-roader): the drawn icon, as the menu has it)
    P.ikona = (el, k) => { const s = W.ikona(osn(el), k); return s ? 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" ')) : null; };
    // another car on the table: pictures only of the last three cars; one still being drawn for a car that is gone is let go
    let imam = [];
    P.pozabi = () => {
      const id = G.cur.M.id; imam = [id].concat(imam.filter(c => c !== id)).slice(0, 3);
      for (const [key, q] of pics) { const c = key.slice(0, key.indexOf('|')); if (c !== id && !q.u && q.j) { q.j.stop(); pics.delete(key); } else if (!imam.includes(c)) pics.delete(key); }
    };

    /* ---------------- the preview on the car and the buying ---------------- */
    let shown = null;   // ({ el, k }: what the car wears now for show)
    P.shown = () => shown;
    P.preview = (el, k, then) => {
      const c = car(), sp = Object.assign({}, G.cur.spec), pr = Object.assign({}, c.parts); if (el === 'barva') sp.color = BARVE[k][0]; else if (osn(el) === 'vrata') W.parVrat(pr, el, k ? [(k - 1) >> 2, (k - 1) & 3] : null); else if (k) pr[el] = [(k - 1) >> 2, (k - 1) & 3]; else delete pr[el];
      sp.deli = deli(pr); sp.upg = W.levels(pr); shown = k === has(el) ? null : { el, k }; G.partsPreview(shown ? sp : null, osn(el), then); G.redraw();
    };
    P.unpreview = () => { if (!shown) return; shown = null; G.partsPreview(null); G.redraw(); };
    P.price = (el, k) => P.owns(el, k) ? 0 : W.price(osn(el), (k - 1) >> 2, (k - 1) & 3);
    // bought (or put on, if owned) through the garage's own menu: the money, the parts and what is saved are the game's
    // (nalepke: barva črt na paketu karoserije in številka avta, brezplačno in takoj; avto se na novo sestavi v ozadju)
    P.crte = () => { const c = car(), m = Core.MODELS.find(x => x.id === S.car); return m && m.kit ? { k: c.stripe === false ? 'off' : c.sc >= 0 ? c.sc : -1, barve: W.offer(c.sc).map((k) => ({ k, ime: tr(BARVE[k][1]), barva: barva(k) })) } : null; };
    P.crta = (v) => { shown = null; W.doStripe(v); G.redraw(); };
    P.buy = (el, k) => {
      const p = P.price(el, k); if (p > S.money) return false; shown = null;
      if (el === 'barva') { G.partsPreview(null); W.doPaint(k); return true; } const e = osn(el), par = e === 'vrata' && dvojna() ? el : null; if (!k) { W.fit(e, null, null, false, par); return true; }
      W.openMenu({ el: e, sel: [(k - 1) >> 2, (k - 1) & 3], par }); if (!W.menu) return false; W.buyMenu(); if (W.menu) { W.closeMenu(); return false; } return true;
    };

    /* ---------------- the tap on the car ---------------- */
    const PART = { 'car:win': 'zatemnitev', 'car:wheel': 'gume', 'car:hood': 'motor', 'car:door': 'vrata', 'car:trunk': 'prtljaznik' };
    // a tap opens the big thing under the finger: the whole wheel, the pane, the panel; the small things on it are the chips beside it
    const MALI = { gume: 1, celjusti: 1, zavore: 1, dim_gum: 1, matice: 1, amortizerji: 1, vzmeti: 1, nalepke: 1, zamasek: 1, luc_pod_avtom: 1, stabilizatorji: 1, auspuh: 1 }, zarek = new T.Raycaster();
    const steklo = (x, y) => {   // (the panes are part of the body's mesh: told by their dark vertex colour, above the belt line)
      const [w, h] = scr(), ms = []; zarek.setFromCamera(new T.Vector2(x / w * 2 - 1, 1 - y / h * 2), G.camera); G.cur.root.traverse((o) => { if (o.isMesh && o.visible && (o.layers.mask & 1) && o.renderOrder !== 1e6 && o.geometry.attributes.color) ms.push(o); });
      const q = zarek.intersectObjects(ms, false)[0]; if (!q || !q.face) return false; const c = q.object.geometry.attributes.color, i = q.face.a, b = P.carBox();
      return q.point.y > b.min.y + (b.max.y - b.min.y) * 0.58 && c.getX(i) * 0.3 + c.getY(i) * 0.6 + c.getZ(i) * 0.1 < 0.17; };
    const sipaOb = (x, y) => { for (const r of [5, 11]) for (let i = 0; i < 8; i++) { const h = G.pick(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4)); if (h && h.key === 'car:win' && h.part) return h; } return null; };
    // (a finger just beside the car: the nearest part within 24 px)
    // (P2f: on a phone the tyre is a band of a few px: the floor just under the wheel, up to 24 px, is the tyre's too)
    const obGumi = (x, y) => { for (const k of P.kolesa()) { if (P.faces(k) <= 0) continue; const a = P.toScreen(k.p), u = P.toScreen(k.p.clone().add(new T.Vector3(0, k.r, 0))), R = Math.hypot(a[0] - u[0], a[1] - u[1]); if (y > a[1] && Math.abs(x - a[0]) < R + 8 && Math.hypot(x - a[0], y - a[1]) < R + 24) return true; } return false; };
    const zadetek = (x, y) => { const o = P.okvir(), m = 40 + 0.12 * (o[2] - o[0]), blizu = x > o[0] - m && x < o[2] + m && y > o[1] - m && y < o[3] + m; for (const r of blizu ? [0, 12, 24] : [0]) for (let i = 0; i < (r ? 8 : 1); i++) { const a = x + r * Math.cos(i * Math.PI / 4), b = y + r * Math.sin(i * Math.PI / 4), h = G.pick(a, b); if (h && h.kind === 'car') return [h, a, b]; if (!r && obGumi(x, y)) return [{ key: 'car:wheel', kind: 'car' }, x, y]; } return null; };
    // (P2c: the garage's own things that are a part of the car too open that part's menu: the tyres on the racks and trolleys the tyres, the
    // rims on them the rims, the engine on its stand what the engine's menu has on this car, the wings on the wall, the springs and the
    // brake on the bench; the car under the finger or right beside it (12 px) before them, a thing with nothing to choose on this car is none)
    const jeEl = (e) => !!EL[e] && W.shows(e, S.car), MOTOR = ['filter_zraka', 'turbo'], zaEl = (b) => b === 'motor' ? MOTOR.find(jeEl) : jeEl(b) ? b : null;
    const OZADJE = { vzmeti: 'amortizerji', filter_zraka: 'motor', turbo: 'motor', cip: 'motor' };
    P.ozadje = (x, y) => { const b = G.pickBg(x, y), el = b && zaEl(b.el); return el ? { el, part: null, ozadje: b.el } : null; };
    // (the bonnet is not for choosing (the user, 1. 1.): a tap on it opens it and the camera goes over the engine, where a tap chooses the
    // engine's part (P.mot, meni: motor); what of it the shop sells for this car, in this order; and the one under the finger, 24 px round it)
    const VMOT = ['filter_zraka', 'turbo', 'cip', 'akumulator', 'vzmeti'], vMot = P.vMot = () => VMOT.filter(jeEl), naHavbi = (h) => h.key === 'car:hood' || h.el === 'hauba';
    P.delMotorja = (x, y) => { const V = vMot(); for (const r of [0, 6, 12, 18, 24]) for (let i = 0; i < (r ? 8 : 1); i++) { const h = G.pick(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4)); if (h && h.part === 'hood' && V.includes(h.el)) return h.el; } return G.bayAt(x, y) ? V[0] || 'motor' : null; };
    P.partAt = (x, y) => { const z = zadetek(x, y); if (!z || Math.hypot(z[1] - x, z[2] - y) > 12.5) { const b = P.ozadje(x, y); if (b) return b; } const kolo = z && !z[0].own ? P.kolo(x, y) : null; if (!z) return null; let h = z[0]; if (/^(RO|OM|PR|MOT)/.test(h.part || '')) return { el: 'barva', part: null, sam: h }; /* (a locker's shutter, a luggage hatch, the engine's lid: no glass, nothing to choose) */ if (naHavbi(h)) return { el: 'motor', part: 'hood' }; if (h.part === 'hood' && VMOT.includes(h.el) && jeEl(h.el)) return { el: h.el, part: 'hood' }; const pod = obGumi(x, y); x = z[1]; y = z[2]; let el = h.lamp != null && EL.zarometi ? 'zarometi' : h.el || PART[h.key]; const yes = (e) => EL[osn(e)] && W.shows(osn(e), S.car), par = (e, d) => e === 'vrata' && /^door2/.test(d || '') && dvojna() ? 'vrata2' : e;
      if (!el && steklo(x, y)) { const s = sipaOb(x, y); if (s) { h = s; el = 'zatemnitev'; } }   // (a pane's dark edge: that pane's; dark trim with no glass by it (TIGER's tail, a cab's back wall) is the body)
      // (P2f: the wheel's middle, to the rim's edge, is the rims'; the ring outside it the tyres'; as the two marks are drawn)
      const naKolesu = el === 'platisca' || h.key === 'car:wheel'; if (naKolesu && !h.own) el = kolo && kolo.r < G.rimOf(G.cur) ? 'platisca' : yes('gume') ? 'gume' : 'platisca';
      if (!naKolesu && MALI[el] && !h.own) {
        el = pod || (kolo && kolo.r < 1.35) ? (kolo && kolo.r < G.rimOf(G.cur)) || !yes('gume') ? 'platisca' : 'gume' : el === 'auspuh' && P.faces(P.zadaj()) > 0.1 ? el : el === 'stabilizatorji' || el === 'luc_pod_avtom' ? 'spojler_strani' : 'barva'; }
      return el && yes(el) ? { el: par(el, h.part), part: h.el === el || PART[h.key] === el ? h.part : null, lamp: h.lamp } : { el: 'barva', part: null, sam: h.part && h.key !== 'car:wheel' && PART[h.key] ? h : null }; };   // (sam: a lid, a door or a window the shop sells nothing for on this car)
    const KAZE = {}; for (const e of ['gume', 'zavore', 'celjusti', 'matice', 'dim_gum', 'vzmeti', 'amortizerji', 'stabilizatorji', 'lovilci_blata']) KAZE[e] = 'platisca'; for (const e of ['filter_zraka', 'turbo', 'cip', 'akumulator']) KAZE[e] = 'hauba';   // (what sits in the wheel or under the bonnet: the wheel, the bonnet is outlined)
    // (a wheel is outlined by its face, a round disc that itself draws nothing: the tyre's inner side, seen under the car's edge, put a step in the ring; its middle stands out, so the hub does not make a hole in it)
    const KROG = new T.CircleGeometry(1, 56); KROG.attributes.position.setZ(0, 0.36); const NIC = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), krogi = [];
    const OBROC = new Map(), obroc = (f) => { const k = f.toFixed(2); if (!OBROC.has(k)) OBROC.set(k, new T.RingGeometry(f, 1, 56)); return OBROC.get(k); };   // (platišča: samo platišče, gume: samo guma, drugo ob kolesu: celo kolo)
    const krog = (k, i, el) => { const m = krogi[i] || (krogi[i] = new T.Mesh(KROG, NIC)), r = G.cur.root, f = G.rimOf(G.cur), z = k.r * (el === 'platisca' ? f : 1); m.geometry = el === 'gume' ? obroc(f) : KROG; m.raycast = () => {}; m.visible = m.userData.on = true; m.scale.set(z, z, k.r * k.n.z); m.position.copy(r.worldToLocal(k.p.clone().addScaledVector(k.n, 0.004))); r.add(m); return m; };
    // (a disc whose face looks away from the camera is hidden; also while the player turns the camera)
    const v0 = new T.Vector3(), v1 = new T.Vector3(); const vidna = () => { let d = false; for (const m of krogi) if (m && m.userData.on) { m.updateWorldMatrix(true, false); v0.set(0, 0, 0).applyMatrix4(m.matrixWorld); v1.set(0, 0, 1).applyMatrix4(m.matrixWorld).sub(v0); const v = v1.dot(v0.multiplyScalar(-1).add(G.camera.position)) > 0; if (m.visible !== v) { m.visible = v; d = true; } } if (d) G.redraw(); };
    P.vidna = vidna;
    // (mud flaps on the car: they alone, not the wheels in front of them)
    const kaj = (el) => { if (P.mot && VMOT.includes(el)) return el; const v = el === 'lovilci_blata' && G.cur && G.cur.v, U = v && v.body && v.body.geometry.userData.deli, X = v && v.oldDeli; return (U && U[el]) || (X && X.tris[el]) ? el : KAZE[el] || el; };
    P.mark = (el, on, x) => { for (const m of krogi) if (m) m.visible = m.userData.on = false; if (!on) { G.markOff(); G.redraw(); return; } const keys = ['car:el:' + el], cv = G.cur, all = cv.wheels, kol = P.kolesa();
      // (the wheels on the car's far side, seen under it, are not outlined: vidna)
      if (all && kaj(el) === 'platisca') { cv.wheels = all.map((w, i) => Object.assign({}, w, { obj: krog(kol[i], i, el) })); vidna(); }
      G.mark('car:el', keys, true, Object.assign({ el: osn(kaj(el)), part: null, bg: OZADJE[el] || el }, P.mot && VMOT.includes(el) ? { part: 'hood' } : null, osn(el) === 'vrata' && dvojna() ? { par: el } : null, el === 'zatemnitev' ? { part: 'doorR', win: true } : null, x)); G.redraw(); cv.wheels = all; };   // (the panes: the door's own glass, on the side all the views show)
    return P;
  }
  function meni(P) {
    const { G, W, S } = P, $ = (id) => document.getElementById(id), ROB = 0.08;
    const SK = [
      ['kolesa', 'Kolesa', ['platisca', 'gume', 'celjusti', 'zavore', 'matice']],
      ['karoserija', 'Karoserija', ['vrata', 'spojler_spredaj', 'spojler_strani', 'krilo', 'spojler_zadaj', 'maska', 'ogledala', 'prtljaznik', 'streha', 'stresna_zajemalka', 'lovilci_blata']],
      ['luci', 'Luči', ['zarometi', 'zmigavci', 'zadnje_luci', 'relijske_luci', 'luc_pod_avtom']],
      ['stekla', 'Stekla', ['zatemnitev', 'soncni_pas', 'zaluzije']],
      ['barva', 'Barva', ['barva', 'crte', 'nalepke', 'antena', 'vlecne_kljuke', 'dim_gum']],
      ['motor', 'Motor', ['auspuh', 'filter_zraka', 'turbo', 'cip', 'akumulator', 'zamasek', 'vzmeti', 'amortizerji', 'stabilizatorji']]];
    const REZ = { zatemnitev: 'rez', gume: 'rez-s' };   // (slike, izrezane iz avta: rob se zabriše)
    const KJE = { hauba: 'hauba', crte: 'hauba', filter_zraka: 'hauba', turbo: 'hauba', cip: 'hauba', akumulator: 'hauba', zamasek: 'bokD', vrata: 'vrataD', vrata2: 'vrataD', nalepke: 'vrataD', barva: 'vrataD', ogledala: 'stekloD',
      zatemnitev: 'stekloD', soncni_pas: 'streha', zaluzije: 'prtljaznik', spojler_spredaj: 'spredaj', spojler_strani: 'pragD', spojler_zadaj: 'zadaj', maska: 'spredaj', vlecne_kljuke: 'spredaj', relijske_luci: 'spredaj', zarometi: 'lucD', zmigavci: 'lucD',
      krilo: 'krilo', prtljaznik: 'prtljaznik', auspuh: 'zadaj', zadnje_luci: 'zadaj', streha: 'streha', stresna_zajemalka: 'streha', antena: 'streha', luc_pod_avtom: 'pragD' };
    const I = {
      servis: '<path d="M15.6 4a5.1 5.1 0 0 0-6.2 6.5L4 15.9a2.3 2.3 0 0 0 0 3.2l.9.9a2.3 2.3 0 0 0 3.2 0l5.4-5.4A5.1 5.1 0 0 0 20 8.4l-3 3-3.2-1.2L12.6 7z"/>',
      kolesa: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M12 9.6V4.2M14.3 11.3l5.1-1.7M13.4 13.9l3.2 4.4M10.6 13.9l-3.2 4.4M9.7 11.3 4.6 9.6"/>',
      karoserija: '<path d="M5 16H2.6v-3.2l3.2-1.2L8.4 8h6.3l3.5 3.6 3.2.9V16H19M14.8 16H9.2"/><circle cx="7.1" cy="16.2" r="2"/><circle cx="16.9" cy="16.2" r="2"/>',
      luci: '<path d="M10.5 5.5c5 0 8 2.8 8 6.5s-3 6.5-8 6.5c-1.3-4.300-1.300-8.700 0-13z"/><path d="M7 8 2.800 6.800M6.600 12H2.200M7 16l-4.200 1.200"/>',
      stekla: '<path d="M3.500 17.500 7.500 7H17l3.500 10.500z"/><path d="m9 14.500 3-4.600M13 14.500l1.700-2.600"/>',
      barva: '<path d="M12 3.200s6 6.400 6 10.600a6 6 0 0 1-12 0c0-4.200 6-10.600 6-10.600z"/><path d="M9 14.200a3 3 0 0 0 2.600 2.800"/>',
      motor: '<path d="M6 10h2.600l1.600-2.200h5L16.800 10H19v2.600h2v4.200h-2v2H9.800L7.200 16H6zM3 10.500v5M3 13h3M10.800 5h4.200M12.900 5v2.800"/>',
      meni: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', zapri: '<path d="M6 6l12 12M18 6 6 18"/>', levo: '<path d="M14.500 5 7.500 12l7 7"/>', desno: '<path d="m9.500 5 7 7-7 7"/>', kljukica: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', kljuc: '<rect x="5.500" y="10.800" width="13" height="9.200" rx="2.200"/><path d="M8.500 10.800V8.200a3.500 3.500 0 0 1 7 0v2.600"/>',
      prst: '<path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0v5l5 1c1.300.3 2 1.200 1.900 2.500l-.4 3.600c-.2 1.900-1.500 3.200-3.400 3.200h-2.800c-1.300 0-2.300-.5-3.100-1.500l-4-5c-1.100-1.500.6-3.300 2.100-2.200z"/>' };
    const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';
    const st = { odprt: false, el: null, k: 0, sk: 0, kolo: 1 }, root = document.createElement('div'); root.id = 'g-klik'; $('g-app').insertBefore(root, $('g-guide'));   // (v isti plasti kakor ostala stran: vodnik in obvestila so nad menijem)
    root.innerHTML = '<div class="gk-list"><div class="gk-sk"></div><div class="gk-glava"><b></b><button data-a="zapri">' + ic('zapri') + '</button></div><div class="gk-cip"></div><div class="gk-moz"></div><div class="gk-vec"></div></div>' +
      '<div class="gk-st"></div><div class="gk-vr"><div class="gk-nam">' + ic('prst') + '<span></span></div><button class="gk-gl" data-a="kupi"></button><button class="gk-tog" data-a="meni"></button></div>';
    const q = (s) => root.querySelector(s), el = { list: q('.gk-list'), sk: q('.gk-sk'), glava: q('.gk-glava b'), zap: q('.gk-glava button'), cip: q('.gk-cip'), moz: q('.gk-moz'), vec: q('.gk-vec'), nam: q('.gk-nam span'), st: q('.gk-st'), vr: q('.gk-vr'), gl: q('.gk-gl'), tog: q('.gk-tog') }, avti = document.querySelector('.g-cars2');
    const moji = (id = S.car) => SK.map(g => [g[0], g[1], g[2].filter(e => P.EL[e] && W.shows(e, id)).flatMap(e => e === 'vrata' && P.dvojna(id) ? ['vrata', 'vrata2'] : [e])]).filter(g => g[2].length).concat(W.imam(S.cars[id]) ? [['servis', 'Servis', ['servis']]] : []);   // (skupine z deli, ki jih ta avto ima; zadnja je servis: za tvoj avto in za avto iz kariere)
    const imeDela = (e) => e === 'servis' ? tr('Servis') : P.ime(e);
    // servis: stanje in cene iz današnjega servisnega lista (js/garage.js); prikaže jih ta meni, plačilo in potek ostaneta garažina
    const servis = () => {
      W.openMenu({ el: 'servis', sel: [0, 3] }); const m = $('g-menu'), t = (b, q) => b.querySelector(q).textContent, C = [...m.querySelectorAll('.g-tl')].map((b, k) => ({ k, ime: t(b, 'b'), stanje: k < 3 ? t(b, 'small') : tr('Vse troje'), svg: b.querySelector('svg').outerHTML, cena: +t(b, 'i').replace(/\D/g, '') || 0, ok: b.classList.contains('fit') || !W.zastonj() && !/\d/.test(t(b, 'i')) }));
      C.stanje = t(m, '.g-mh span'); if (W.menu) W.closeMenu(); return C;
    };
    let SV = [];

    /* ---------------- prostor: kje je meni in koliko ostane avtu ---------------- */
    // polno: vrstica skupin, vrstica delov, možnosti · nizko (majhen telefon): deli in možnosti · ob: vse troje, prelomljeno v vrste (ob širokem pokončnem oknu desno od garaže)
    // ležeč telefon: današnji gumbi so v eni vrsti spodaj, zato sta vrstica in ploskev desno pod preklopom avto/kamion, avto pa levo od njiju; tako je tudi na tablici in računalniku (visok), kjer je prostora za vse troje
    const viden = (id) => { const e = $(id); return !!e && !e.hidden; }, okvir = (id) => viden(id) ? $(id).getBoundingClientRect() : null;
    const avto = (w, h) => Math.min(w, 2.05 * h);   // (kako širok je avto v prosti sliki w × h)
    const VISOK = matchMedia('(orientation: landscape) and (min-height: 560.02px)');   // (kot v css/garage.css)
    let nacin = '', lez = false, visok = false, stopnje = [0, 0], visina = [60, 60], raz = 4; const velikost = () => {
      const a = avti.getBoundingClientRect(), r = G.renderer.domElement.getBoundingClientRect(), v = okvir('g-vrsta') || { left: r.right, top: r.top + 8, bottom: r.top + 8 }, t = okvir('g-nazaj') || v, n = okvir('g-next'), f = document.querySelector('.g-foot').getBoundingClientRect(), d = innerWidth - r.right, s = root.style;
      lez = !a.width; visok = lez && VISOK.matches; const sir = Math.min(visok ? 460 : 330, Math.round(r.width * 0.46)), c = lez ? { left: n.right - sir, width: sir, top: n.top } : a;
      nacin = visok || d >= 236 ? 'ob' : !lez && c.top - v.bottom >= 476 ? 'polno' : 'nizko'; root.dataset.n = nacin; root.dataset.l = visok ? 2 : lez ? 1 : 0;
      s.left = c.left + 'px'; s.width = c.width + 'px'; s.setProperty('--bo', innerHeight - c.top + (lez && !visok ? 2 + Math.max(0, n.top - (okvir('g-go') || n).top) : 9) + 'px'); s.setProperty('--x', r.right + 14 + 'px'); s.setProperty('--w', Math.min(348, d - 28) + 'px'); s.setProperty('--y', v.top + 'px'); s.setProperty('--b', innerHeight - f.bottom + 'px');
      // (možnosti so mreža 4 × 4 brez pomikanja. Na telefonu sega odprta ploskev zato do spodnjega roba današnjih gumbov, ti se medtem umaknejo (preklop());
      // ploscica(): kako visoka je ena. Nizek ležeč zaslon: pod preklopom avto/kamion ni prostora zanje, zato se ob odprti ploskvi umakne
      // tudi preklop in ploskev dobi še njegovo višino. Gumba za nakup in meni stojita ležeče levo pod avtom, da sega mreža do dna)
      const dno = lez && !visok ? f.bottom : c.top - 73, m = dno - v.bottom, visoka = dno - v.top + 6; raz = nacin === 'ob' ? 6 : nacin === 'polno' ? 5 : 4;
      const ploscica = (x) => Math.max(36, Math.min(76, Math.floor((x - 3 * raz) / 4))), p0 = visok ? +(m < 380) : !lez || nacin === 'ob' || ploscica(m - 52) >= 46 ? 0 : ploscica(visoka - 52) >= 42 ? 1 : 3;
      // (pokonci velja isto za ploščice, preklop pa ostane: avto stoji pod njim ali levo od njega, gl. okno(); nižji meni samo, kjer je avto ozek in s tem
      // vsaj za sedmino širši; NIZ: kolikor od gumbov za menjavo avta navzgor vzamejo gumba, ploskev in razmiki, 40: še vrstica z dodatki)
      const sirina = (i, d) => { const y = c.top - NIZ[i] - (d ? 40 : 0); return Math.max(avto(r.width * (1 - 2 * ROB), y - v.bottom), avto(v.left - 8 - r.left - r.width * ROB, y - t.bottom)); };
      stopnje = [0, 1].map(d => { let p = p0; if (!lez && nacin === 'nizko') for (const i of [2, 3]) if (sirina(p, d) < 200 && sirina(i, d) > sirina(p, d) * 1.15) p = i; return p; }); const p = stopnje[st.el && el.vec.firstChild ? 1 : 0];   // (brez vrstice z dodatki, z njo)
      visina = stopnje.map(p => ploscica(lez ? (p ? visoka : m) - (p === 3 ? 40 : 52) : { 0: nacin === 'polno' ? 100 : 78, 2: 44, 3: 38 }[p] + f.bottom - c.top + 9)); s.setProperty('--r', raz + 'px'); if (nacin !== 'ob') s.setProperty('--t', visina[st.el && el.vec.firstChild ? 1 : 0] + 'px');   // (pokonci: vrh ploskve in s tem avto ostaneta, kjer sta bila ob eni vrsti ploščic)
      if (p) root.dataset.p = p; else delete root.dataset.p; s.setProperty('--m', (p ? visoka : m) + 'px'); s.setProperty('--c', c.left + 'px'); preklop(); if (st.el && nacin === 'ob') vrste();
    };
    const NIZ = { 0: 208, 2: 174, 3: 152 }, preklop = () => { const v = $('g-vrsta'); if (v) v.style.visibility = st.el && lez && root.dataset.p ? 'hidden' : ''; umik(!!st.el && nacin !== 'ob'); };
    // (ob zaprtju se današnji gumbi vrnejo pod prst, ki je ravnokar tapnil »Zapri meni«: za trenutek ga ne slišijo)
    let umT = 0; const umik = (da) => { const h = document.documentElement.classList; if (da === h.contains('gk-polno')) return; h.toggle('gk-polno', da); clearTimeout(umT); h.toggle('gk-mir', !da); if (!da) umT = setTimeout(() => h.remove('gk-mir'), 350); };
    // prosta slika za avto (piksli platna): med zgornjimi gumbi in vrstico oziroma ploskvijo, da nič ne prekriva avta
    // (gumb »Popravi« ima svoj prostor vedno, tudi ko ga ni: popravljen ali drug avto slike ne premakne)
    let POP = null; const popravi = () => { const b = document.createElement('b'); b.className = 'g-popravi'; b.style.visibility = 'hidden'; b.innerHTML = tr('Popravi') + '<small>9.999 €</small>'; $('g-popravi').after(b); POP = b.getBoundingClientRect(); b.remove(); };
    const okno = (ime, d = { st: el.st, vr: el.vr, list: el.list, vec: el.vec, p: root.dataset.p, odprt: st.odprt }) => {
      const r = G.renderer.domElement.getBoundingClientRect(), k = G.renderer.domElement.clientHeight / Math.max(1, r.height), m = r.width * ROB, p = POP, v = okvir('g-vrsta') || { left: r.right, top: r.top + 8, bottom: r.top + 8 }, t = okvir('g-nazaj') || v, u = d.vr.getBoundingClientRect(), l = d.list.getBoundingClientRect();
      let x0 = r.left + m, x1 = r.right - m, y0 = Math.max(v.bottom, p ? p.bottom : 0) + 6, y1 = (ime === 'zaprt' && !lez ? d.st.getBoundingClientRect() : nacin === 'ob' || ime === 'zaprt' ? u : l).top - 10;
      // (visok: avto je po višini slike tolikšen kot na ležečem telefonu, ne čez pol sobe; ob njem je še prostor za barvne kroge na tleh; zaprto stoji na sredini zaslona, z menijem na sredini prostega dela)
      if (visok) {
        const z = ime === 'zaprt', n = Math.max(440, 0.85 * r.height), q = r.left + r.width / 2; x0 = Math.max(r.left + m / 2, p ? p.right + 8 : 0); x1 = z ? v.left - 8 : u.left - 10; y0 = t.bottom + 6; y1 = u.top - 10;
        const s = z && 2 * Math.min(q - x0, x1 - q) >= n ? q : (x0 + x1) / 2, h = Math.min(n, 0.86 * (x1 - x0)) / 2; x0 = s - h; x1 = s + h;
      } else if (lez && ime === 'zaprt') { x0 = p ? p.right + 8 : x0; x1 = v.left - 8; y0 = t.bottom + 6; }
      else if (lez) { const w = d.vec.getBoundingClientRect(); x1 = l.left - 10; y0 = (p || t).bottom + 6; y1 = (d.odprt && d.p && w.height ? w : u).top - 10; }
      else if (nacin === 'nizko' && ime !== 'zaprt') { const x = v.left - 8, y = Math.max(t.bottom, p ? p.bottom : 0) + 6; if (avto(x - x0, y1 - y) > avto(x1 - x0, y1 - y0)) { x1 = x; y0 = y; } }
      return [(x0 - r.left) * k, (y0 - r.top) * k, (x1 - r.left) * k, (y1 - r.top) * k];
    };

    // prosta slika v vseh stanjih menija (zaprt, izbran del, odprt; brez vrstice z dodatki in z njo), da je razdalja do avta v vseh ista: izbira dela
    // ali odprt meni avta ne približa in ne oddalji. Izmerjena je na nevidnih posnetkih ploskve s po enim gumbom v vrsti (višina vrst je stalna)
    const okna = () => { popravi();
      const g = '<button><b>.</b><span>.</span></button>', S = [['zaprt', 0], ['del', 0], ['del', 1], ['odprt', 0], ['odprt', 1]], D = S.map(([ime, v]) => {
        const e = root.cloneNode(false), q = (x) => e.querySelector('.gk-' + x), p = ime === 'zaprt' ? 0 : stopnje[v]; e.style.visibility = 'hidden'; if (nacin !== 'ob') e.style.setProperty('--t', visina[v] + 'px'); e.dataset.st = ime; if (p) e.dataset.p = p; else delete e.dataset.p;
        e.innerHTML = '<div class="gk-list"><div class="gk-sk">' + g + '</div><div class="gk-glava">' + g + '</div><div class="gk-cip">' + g + '</div><div class="gk-moz">' + g + '</div><div class="gk-vec">' + (v ? '<div>' + g + '</div>' : '') + '</div></div>'; for (const x of [el.st, el.vr]) e.append(x.cloneNode(true));
        root.after(e); return { ime, e, d: { st: q('st'), vr: q('vr'), list: q('list'), vec: q('vec'), p, odprt: ime === 'odprt' } }; });
      const o = D.map(x => okno(x.ime, x.d)), c = G.renderer.domElement, r = c.getBoundingClientRect(); o.st = (D[0].d.st.getBoundingClientRect().top - r.top) * c.clientHeight / Math.max(1, r.height); for (const x of D) x.e.remove(); return o;
    };

    /* ---------------- kamera ---------------- */
    // prostor za avto je isti v vseh stanjih menija: kar ostane ob največji ploskvi, zato je ta nikoli ne prekrije in slika ob njej miruje
    const prostor = (S = okna()) => { const o = S[S.length - 1]; return [o[0], o[1], Math.min(...S.map(x => x[2])), Math.min(...S.map(x => x[3]))]; };
    // kamere ne premakne noben klik (del na avtu ali v meniju, krog, nakup, servis, drug avto): premika jo samo igralec s prstom ali miško (K1388,
    // 30. 12.); edina izjema je havba, ki pelje k motorju in nazaj (1. 1.); tu dobi samo prostor za avto ob novi velikosti zaslona. cel: meni je pravkar odprt, del še ni izbran
    const kam = (s) => { const S = okna(), o = prostor(S), c = G.renderer.domElement, r = c.getBoundingClientRect(), a = $('g-app'), k = r.height / c.clientHeight, px = (n, x) => a.style.setProperty(n, Math.round(x) + 'px');
      px('--gk-t', innerHeight - r.top - o[3] * k); px('--gk-x', r.left - a.getBoundingClientRect().left + (o[0] + o[2]) / 2 * k); px('--gk-w', (o[2] - o[0]) * k);   // (obvestilo stoji v prosti sliki, ne na meniju)
      const rob = 4 * c.clientHeight / Math.max(1, r.height);   // (tla: kje na tleh so barvni krogi: pod avtom, nad ploskvijo izbranega dela oziroma levo od nje; kjer je tam premalo višine, nad gumbom zaprtega menija; leže stojijo levo od gumbov, zato smejo do vrstice s številkami avta)
      G.look(Object.assign({ rect: o, rects: S.concat([o]), tla: [rob, 0, lez ? S[2][2] + 6 : c.clientWidth - rob, (lez ? Math.min(Math.max(S[0][3], S.st - 4), S[2][3]) : Math.min(S[1][3], S[2][3])) + 7].concat(lez ? [] : [S[1][3] + 7, S[0][3] + 7]) }), s == null ? 0.6 : s); if (st.mot) naMotor(); };

    // klik na kolo: v glavi ploskve izbira »Platišča | Gume« (samo če ima trgovina za ta avto oboje); zadnja izbira velja do odhoda iz garaže
    // (P2l: enako »Sprednja vrata | Zadnja vrata« pri avtu z dvema paroma bočnih vrat)
    const DVA = ['platisca', 'gume'], PARI = [DVA, ['vrata', 'vrata2']], dvoje = (e) => PARI.find(D => D.includes(e) && D.every(x => moji().some(g => g[2].includes(x)))) || null;

    /* ---------------- risanje ---------------- */
    const kov = '<i class="gk-kov"></i>', cena = (e, k) => k === P.has(e) ? '<span class="vg">' + ic('kljukica') + tr('Vgrajeno') + '</span>' : e === 'barva' || W.zastonj() ? '<span class="im">' + tr('Brezplačno') + '</span>' : P.owns(e, k) ? '<span class="im">' + tr('Imaš') + '</span>' : '<span>' + P.num(P.price(e, k)) + kov + '</span>';
    const rob = (e) => { e.style.setProperty('--l', e.scrollLeft > 4 ? '30px' : '0px'); e.style.setProperty('--d', e.scrollLeft < e.scrollWidth - e.clientWidth - 4 ? '30px' : '0px'); };   // (vrstica, ki se nadaljuje, se na robu zabriše)
    for (const e of [el.sk, el.cip, el.moz, el.vec]) e.addEventListener('scroll', () => rob(e), { passive: true });
    root.addEventListener('wheel', (e) => { const v = e.target.closest('.gk-sk, .gk-cip, .gk-moz, .gk-vec'); if (v && !e.deltaX && v.scrollWidth > v.clientWidth + 1 && v.scrollHeight <= v.clientHeight + 1) { v.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1); e.preventDefault(); } }, { passive: false });   // (miška: kolešček premakne vrstico, ki je daljša od ploskve)
    const vSredo = (l, b, skok) => { if (b) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (l.clientHeight - b.offsetHeight) / 2, behavior: skok ? 'auto' : 'smooth' }); };
    const izbrana = (skok) => { for (const b of el.moz.children) { const on = b.dataset.a === 'k:' + st.k; b.classList.toggle('on', on); if (on) vSredo(el.moz, b, skok); } };
    // (slike najprej za ploščice, ki se vidijo: ob vgrajenem delu, potem vse dlje od njega)
    const blizu = (e, C) => { const h = P.has(e); return C.map((o, i) => [o.k, i]).sort((a, b) => Math.abs(a[0] - h) - Math.abs(b[0] - h)); };
    const risiMoz = () => {
      const e = st.el; el.moz.classList.toggle('gk-sv', e === 'servis'); el.moz.classList.toggle('gk-4', e === 'servis' || !!e && P.options(e).length < 5); if (e === 'servis') { SV = servis(); el.moz.innerHTML = SV.map(x => '<button data-a="k:' + x.k + '">' + x.svg + '<b>' + x.ime + '</b><em>' + x.stanje + '</em>' + (x.ok ? '<span class="vg">' + ic('kljukica') + tr('V redu') + '</span>' : '<span>' + P.num(x.cena) + kov + '</span>') + '</button>').join(''); izbrana(true); return; }
      const C = e ? P.options(e) : []; el.moz.innerHTML = C.map(x => '<button data-a="k:' + x.k + '">' + (x.barva ? '<i class="krog" style="background:' + x.barva + '"></i>' : '<img alt=""' + (REZ[e] || !x.k && KJE[e] ? ' class="' + (REZ[e] || 'rez') + '"' : '') + '>') + '<b>' + x.ime + '</b>' + cena(e, x.k) + '</button>').join('');
      const B = [...el.moz.children]; blizu(e, C).forEach(([k, i]) => { const b = B[i]; if (!C[i].barva) P.pic(e, k, (u) => { const s = b.firstChild; if (!u) { u = P.ikona(e, k); s.className = 'iko'; } if (u) { s.src = u; s.classList.add('je'); } }); }); imena(); izbrana(true);
    };
    // (ime je vedno celo: kar ne gre v dve vrsti ali ima predolgo besedo, dobi za pol pike manjše črke, najmanj 9, na najnižji ploščici 8,5; najdaljša imena na ozkem zaslonu so v treh)
    const imena = () => {
      let B = [...el.moz.querySelectorAll('b')]; for (const b of B) b.style.fontSize = ''; if (!B.length || !B[0].clientWidth) return;
      const naj = root.dataset.p === '3' ? 8.5 : 9; for (let f = parseFloat(getComputedStyle(B[0]).fontSize); f > naj && (B = B.filter(b => { const c = getComputedStyle(b); return b.scrollWidth > b.clientWidth || b.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) > f * 2.6; })).length;) { f = Math.max(naj, f - 0.5); for (const b of B) b.style.fontSize = f + 'px'; }
    };
    // (ob nalepkah številka avta; ob nalepkah in črtah barva črt, če jih avto lahko ima)
    const vec = (e = st.el) => {
      const c = P.car(), nal = e === 'nalepke', C = c.own && (nal || e === 'crte') ? P.crte() : null; if (!C && !(nal && c.own)) { if (el.vec.firstChild) el.vec.innerHTML = ''; return; }
      const l = el.vec.scrollLeft, g = (a, t, on) => '<button data-a="' + a + '"' + (on ? ' class="on"' : '') + '>' + t + '</button>';
      el.vec.innerHTML = (nal ? '<div><span>' + tr('Številka') + '</span>' + g('stev:-1', '−') + '<b>' + W.numOf(S.car) + '</b>' + g('stev:1', '+') + '</div>' : '') + (C ? '<div><span>' + tr('Barva črt') + '</span>' + g('crta:-1', tr('Samodejno'), C.k === -1) +
        C.barve.map(x => '<button data-a="crta:' + x.k + '" class="br' + (x.k === C.k ? ' on' : '') + '" style="background:' + x.barva + '" aria-label="' + x.ime + '"></button>').join('') + g('crta:off', tr('Brez črt'), C.k === 'off') + '</div>' : ''); el.vec.scrollLeft = l; rob(el.vec);
    };
    // (visok: vse mora biti v ploskvi, sicer ploščice ležijo čez gumb za nakup. V prenizkem oknu gredo deli (data-v 1), po potrebi pa še dodatki (2) v eno vrstico,
    // ki se pomika vstran, in nazadnje ožji razmiki (3) in nižji gumbi (4); v skupini s črtami in nalepkami velja za vse dele enako, da se meni ob izbiri dela ne premakne)
    const vrste = () => {
      const l = el.vec.scrollLeft, M = moji(), D = visok && st.odprt ? (M[st.sk] || M[0])[2] : [], e = ['nalepke', 'crte'].find(x => D.includes(x)); delete root.dataset.v; vec(e);
      // (ploščice so tako visoke, da je mreža 4 × 4 cela v ploskvi)
      if (nacin === 'ob' && el.list.clientHeight) for (let i = 0; i < 5; i++) {
        if (i && !visok) break; if (i) root.dataset.v = i; const t = Math.floor((parseFloat(getComputedStyle(el.list).maxHeight) - el.moz.offsetTop - (el.vec.firstChild ? el.vec.offsetHeight + (i > 3 ? 4 : i > 2 ? 5 : 12) : 0) - (i > 3 ? 6 : i > 2 ? 8 : 12) - 3 * raz) / 4);
        root.style.setProperty('--t', Math.max(i > 3 ? 36 : 40, Math.min(84, t)) + 'px'); if (t >= (i > 1 ? 40 : 50)) break;
      }
      if (e && e !== st.el) vec(); el.vec.scrollLeft = l; for (const r of [el.sk, el.cip]) vSredo(r, r.querySelector('.on'), true); for (const r of [el.sk, el.cip, el.vec]) rob(r);
    };
    const gumb = () => {
      const e = st.el, c = P.car(); el.nam.textContent = tr(st.mot ? 'Klikni del motorja' : 'Klikni del na avtu'); root.dataset.st = st.odprt ? 'odprt' : e ? 'del' : 'zaprt'; preklop(); root.classList.toggle('je-del', !!e); root.classList.toggle('je-vse', !!st.odprt);   // (js/sence.js, a phone's forced dark: it looks at what has just come into sight again when a class changes, not at data-*)
      el.tog.innerHTML = ic(st.odprt ? 'zapri' : 'meni') + '<span>' + tr(st.odprt ? 'Zapri meni' : 'Odpri meni') + '</span>'; el.tog.setAttribute('aria-expanded', st.odprt); if (!e) { el.st.innerHTML = P.stevilke().map(x => '<span><b>' + P.num(x[0]) + '</b>' + x[1] + '</span>').join(''); return; }
      if (e === 'servis') {
        const x = SV[st.k] || { ok: true }, malo = x.cena > W.denarZa(c), ne = x.ok || malo; el.gl.className = 'gk-gl' + (x.ok ? ' je' : ''); el.gl.disabled = ne;
        el.gl.innerHTML = (x.ok ? ic('kljukica') : '') + '<span>' + tr(x.ok ? 'V redu' : malo ? 'Premalo denarja' : 'Servisiraj') + '</span>' + (x.ok || !x.cena ? '' : '<small>' + P.num(x.cena) + kov + '</small>'); return;
      }
      const p = P.price(e, st.k), je = st.k === P.has(e), ne = !c.own && e !== 'barva', t = tr(je ? 'Vgrajeno' : ne ? 'Najprej kupi avto' : p > S.money ? 'Premalo denarja' : p ? 'Kupi in namesti' : e === 'barva' ? 'Prebarvaj' : 'Namesti');
      el.gl.className = 'gk-gl' + (je ? ' je' : ''); el.gl.disabled = je || ne || p > S.money; el.gl.innerHTML = (je ? ic('kljukica') : '') + '<span>' + t + '</span>' + (p && !je && c.own ? '<small>' + P.num(p) + kov + '</small>' : '');
    };
    // (tipkovnica: ko se pritisnjeni gumb nariše na novo, skrije ali onemogoči, gre žarišče na isti gumb, sicer na izbrano možnost, sicer na »Odpri meni«)
    let tipke = false, zar = null; document.addEventListener('keydown', () => { tipke = true; }, true); document.addEventListener('pointerdown', () => { tipke = false; }, true);
    document.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('#g-klik [data-a]'); zar = b ? b.dataset.a : null; });
    const vrni = () => {
      if (!tipke || zar === null || G.busy) return;
      const da = (b) => !!b && b !== document.body && !b.disabled && b.getClientRects().length > 0; if (da(document.activeElement)) return;
      for (const a of [zar, 'k:' + st.k, 'meni']) { const b = root.querySelector('[data-a="' + a + '"]'); if (da(b)) { b.focus({ preventScroll: true }); return; } }
    };
    // (zaprta ploskev: samo številke avta in gumb; skupine, deli in možnosti se narišejo, ko se odpre: menjava avta ne čaka nanje)
    const risi = (moz) => {
      if (!st.el) { gumb(); vrni(); return; }
      const M = moji(), g = M[st.sk] || M[0], cip = (e) => '<button data-a="del:' + e + '"' + (e === st.el ? ' class="on"' : '') + '>' + imeDela(e) + '</button>'; if (st.el === 'servis' && moz !== false) risiMoz(); gumb();
      el.sk.innerHTML = M.map((x, i) => '<button data-a="sk:' + i + '"' + (i === st.sk ? ' class="on"' : '') + '>' + ic(x[0]) + '<span>' + tr(x[1]) + '</span></button>').join(''); el.glava.parentNode.classList.toggle('dva', !!dvoje(st.el)); if (dvoje(st.el)) el.glava.innerHTML = dvoje(st.el).map(e => '<button data-a="kolo:' + e + '"' + (e === st.el ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + imeDela(e) + '</button>').join(''); else el.glava.textContent = st.el ? imeDela(st.el) : ''; el.zap.setAttribute('aria-label', tr('Zapri'));
      el.cip.innerHTML = nacin === 'nizko' ? M.map(x => ic(x[0]) + x[2].map(cip).join('')).join('') : g[0] === 'servis' ? '<span>' + (SV.stanje || '') + '</span>' : g[2].map(cip).join('');
      const v = !!el.vec.firstChild; vrste(); if (moz !== false && st.el !== 'servis') risiMoz(); rob(el.moz);
      if (v !== !!el.vec.firstChild) { if (!lez) velikost(); }   // (na nizkem zaslonu dodatki vzamejo prostor avtu)
      vrni();
    };

    /* ---------------- kaj se zgodi ---------------- */
    // zaprt meni: izbrani del je obrobljen; odprt meni: rob za trenutek pokaže, kje na avtu je del, potem izgine, da se vidi menjava
    // (med prikazom nič: montaža teče na avtu brez roba in brez zatemnitve, tudi ko se predogled dela sestavi šele po nakupu)
    let rob1 = 0; const oznaci = (bezno) => { clearTimeout(rob1); const e = st.el && !G.busy && !st.cel && st.el !== 'barva' && st.el !== 'servis' && (!st.odprt || bezno) ? st.el : null; P.mark(e, !!e, e === 'zatemnitev' && st.sipa ? { part: st.sipa } : null); if (e && st.odprt) rob1 = setTimeout(() => { if (st.odprt) P.mark(null, false); }, 1300); };
    // klik na havbo (1. 1.): havba se odpre in kamera gre nad motor, tam klik izbere del motorja; klik kamorkoli drugam, »nazaj« in zaprt meni
    // vrnejo kamero na isto mesto in zaprejo havbo. Med prikazom je kamera kot vedno, po njem spet nad motorjem (drziMotor ob vsaki sliki)
    const naMotor = () => { const o = prostor(); G.bayFree(o[1], o[3], o[0], o[2]); };
    const drziMotor = () => { if (!st.mot || G.busy || G.bayCamOn || !G.cur || G.cur.M.id !== zadnji) return; if (!G.isOpen('hood')) G.openPart('hood', true); naMotor(); G.bayCam(true); };
    const izMotorja = () => { if (!st.mot) return; st.mot = P.mot = false; G.bayCam(false); G.openPart('hood', false); };
    // (avto, ki pod havbo nima ničesar za klik, dobi kar meni s prvim delom; havba, ki se ne odpre, je karoserija)
    const kMotorju = (e) => { if (!G.openPart('hood', true)) return del('barva'); if (st.el && !st.odprt) { P.unpreview(); st.el = null; } st.cel = false; st.mot = P.mot = true; drziMotor(); const V = P.vMot(), B = G.bayEls(); if (!e && (st.odprt || !V.some(x => B.has(x)))) e = V[0]; if (e) del(e); else { risi(); oznaci(); } };
    const del = (e, sipa) => { if (st.mot && !P.vMot().includes(e)) izMotorja(); st.sipa = P.sipa = sipa || null; if (st.el && st.el !== e) P.unpreview(); st.cel = false; st.el = e; st.k = e === 'servis' ? 3 : P.has(e); const i = moji().findIndex(g => g[2].includes(e)); if (i >= 0) st.sk = i; risi(); oznaci(true); };
    const zapri = () => { izMotorja(); P.unpreview(); st.cel = false; st.el = null; st.odprt = false; risi(); oznaci(); };
    const meni = () => { if (st.odprt) return zapri(); if (W.zaprt()) return; st.odprt = true; if (!st.el) { st.cel = true; const m = st.mot && P.vMot()[0]; if (m) st.sk = moji().findIndex(g => g[2].includes(m)); st.el = m || (moji()[st.sk] || moji()[0])[2][0]; st.k = P.has(st.el); } risi(); oznaci(); };
    const izberi = (k) => { st.k = k; izbrana(); gumb(); st.cel = false; if (st.odprt) oznaci(); if (st.el === 'servis') return; P.preview(st.el, k, () => { if (!st.odprt) oznaci(); }); };
    const kupi = () => { if (st.el === 'servis') { W.openMenu({ el: 'servis', sel: [0, st.k] }); W.buyMenu(); if (W.menu) W.closeMenu(); risi(); return; } if (!P.buy(st.el, st.k)) return; risi(); if (!st.odprt) oznaci(); };
    const act = (a, v) => { if (a === 'meni') meni(); else if (a === 'zapri') zapri(); else if (a === 'sk') { st.sk = +v; const D = moji()[st.sk][2]; del(st.mot && P.vMot().find(e => D.includes(e)) || D[0]); } else if (a === 'del') del(v); else if (a === 'kolo') del(v); else if (a === 'k') izberi(+v); else if (a === 'kupi') kupi(); else if (a === 'stev') { W.doNum(+v); vec(); } else if (a === 'crta') { P.crta(v === 'off' ? v : +v); st.k = P.has(st.el); gumb(); izbrana(); vec(); } vrni(); };
    // (prst na avtu: telefon pošlje pozni klik temu, kar je medtem prišlo pod prst; velja samo pritisk, ki se je začel na istem gumbu;
    // med prikazom gumbi ne delajo: prstu jih zapre slog, tipkovnici ta pogoj)
    let dol = ''; document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('#g-klik [data-a]'); dol = b ? b.dataset.a : ''; }, true);
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || root.classList.contains('dela') || (e.detail && dol !== b.dataset.a)) return; const [a, v] = b.dataset.a.split(':'); act(a, v); });
    // klik na avto: del pod prstom (tudi pri odprtem meniju); klik mimo avta zapre majhno ploskev
    let prst = [0, 0]; document.addEventListener('pointerdown', (e) => { prst = [e.clientX, e.clientY]; }, true);
    const katero = () => { let d = 1e9, b = 1; P.kolesa().forEach((w, i) => { if (w.n.dot(G.camera.position.clone().sub(w.p)) < 0) return; const q = P.toScreen(w.p), r = Math.hypot(q[0] - prst[0], q[1] - prst[1]); if (r < d) { d = r; b = i; } }); return b; };   // kolo, ki ga je igralec kliknil (samo z vidne strani)
    // vrata, pokrov, prtljažnik ali šipa se odpre že na prvi dotik (in je izbrana: rob in izbire), naslednji dotik iste jo zapre; vsaka zase,
    // kamera miruje (K1388, 30. 12.). Žarometa se prižgeta ali ugasneta na drugi dotik, kot prej
    const preklopi = (h) => { if (h.el === 'zatemnitev' || h.key === 'car:win') G.win(h.part); else W.pokrov(h.part); };
    const lucka = (h) => { if (h.lamp == null || !G.lamp) return false; const on = !G.lampT(h.lamp); for (const i of [0, 1]) G.lamp(i, on); return true; };
    // (h.sam: trgovina na tem avtu za to nima ničesar, izbir ni: samo odpre ali zapre)
    const odpri = (h) => { if (W.zaprt()) return; if (h.part === 'hood' && !h.sam) return kMotorju(h.el === 'motor' ? null : h.el); if (h.sam) return preklopi(h.sam); if (!KJE[h.el]) st.kolo = katero(); const isti = st.el === h.el && !st.cel;
      if (h.part && ['vrata', 'vrata2', 'prtljaznik', 'zatemnitev'].includes(h.el)) { const sipa = h.el === 'zatemnitev' ? h.part : null; if (!isti) del(h.el, sipa); else if (st.sipa !== sipa) { st.sipa = P.sipa = sipa; risiMoz(); oznaci(true); } return preklopi(h); }   // (P2m: the very pane under the finger is outlined, the one before it no more)
      if (!isti || !lucka(h)) del(h.el); };
    // barvni krog na tleh: avto se takoj prebarva v stekleni komori, brez menija (kot prej: garage.js doPaint); avto pred krogom ima prednost
    const krog = (c) => { if (st.el) zapri(); P.buy('barva', c.i); };
    // noben dotik se ne izgubi: med prikazom (montaža, servis, barvanje) se zapomni zadnji tapnjeni del in se odpre takoj po njem (karoserija
    // med prikazom samo pospeši, po »Vgrajeno« velja tudi ona)
    let pozneje = null; const tap = (x, y, busy, end) => { if (st.mot && !busy) { const e = P.delMotorja(x, y); if (!e) zapri(); else if (e !== 'motor' && (e !== st.el || st.cel)) del(e); return; } const q = busy ? null : G.pick(x, y), c = q && q.kind === 'col' ? q : null; if (c && !c.near) return krog(c); const h = P.partAt(x, y); if (busy) { if (h && (end || h.sam || h.el !== 'barva')) pozneje = h; return; } if (h) odpri(h); else if (c) krog(c); else if (st.el && !st.odprt) zapri(); };
    const zaseden = (d) => { root.classList.toggle('dela', d); if (d) { pozneje = null; clearTimeout(rob1); P.mark(null, false); return; } const h = pozneje; pozneje = null; if (!h && G.cur && G.cur.M.id !== zadnji) return; bilo = stanje(); if (st.mot) { if (!h || h.part === 'hood' && !h.sam) { risi(); oznaci(); if (h && h.el !== 'motor') del(h.el); return; } izMotorja(); } if (h && !h.sam) { st.cel = true; odpri(h); } else { risi(st.el === 'servis'); oznaci(); if (h) odpri(h); } };
    // današnji gumbi: preden naredijo svoje, avto dobi nazaj, kar ima v resnici; »nazaj« najprej zapre meni (kot danes)
    document.addEventListener('click', (e) => { if (!(st.el || st.mot) || !e.target.closest) return; if (e.target.closest('.g-btn-back')) { e.preventDefault(); e.stopImmediatePropagation(); zapri(); } else if (e.target.closest('.g-cars2 button, .g-foot button, #g-vrsta, #g-popravi')) { if (st.mot && !st.odprt) return zapri(); izMotorja(); P.unpreview(); P.mark(null, false); if (st.el !== 'servis') st.k = P.has(st.el); } }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (st.el || st.mot)) { e.preventDefault(); e.stopImmediatePropagation(); zapri(); } }, true);

    // drug avto na mizi, denar, popravilo: meni to takoj pokaže
    const stanje = () => { const b = $('g-popravi'); return S.money + '|' + P.car().own + '|' + (b ? b.hidden + b.textContent : '') + '|' + G.busy; };
    let zadnji = G.cur && G.cur.M.id, bilo = stanje(); const vsak = () => {
      if (G.busy) return;
      const m = G.cur && G.cur.M.id; if (m && m !== zadnji) { zadnji = m; bilo = stanje(); vnaprej(); izMotorja(); if (st.el) { const M = moji(); if (!M.some(g => g[2].includes(st.el))) { st.el = st.odprt ? (M[st.sk] || M[0])[2][0] : null; } if (st.el) st.k = st.el === 'servis' ? 3 : P.has(st.el); } risi(); oznaci(); }
      else { const z = stanje(); if (z !== bilo) { bilo = z; risi(st.el === 'servis'); } }
    };
    // sličice vnaprej: šele ko garaža nekaj časa res miruje (brez prsta, vrtenja in prikaza), ena za drugo: deli, ki jih igralec tapne
    // najprej, da so ob odprtju že narisane; vse druge nastanejo, ko se del odpre. Vsak dotik in vsako drugo delo po korakih (zvok, sličice
    // gumbov) začne štetje miru znova: začeta sličica se dokonča, naslednja počaka
    const MIR = 1500; let naprej = null, caka = 0, mir = 0, dotik = false; const vnaprej = () => { naprej = null; caka = 0; mir = performance.now(); P.pozabi(); }; document.addEventListener('pointerdown', () => { dotik = true; mir = performance.now(); }, true);
    const PRVI = ['platisca', 'krilo', 'zarometi', 'zatemnitev', 'auspuh'], vrsta = () => { const M = moji().flatMap(g => g[2]); return PRVI.filter(e => M.includes(e)); };
    const slicica = () => { const t = performance.now(); if (caka && t - caka > 6000) caka = 0;
      if (!G.calm || (caka ? dotik : !G.idle)) { mir = t; return; } dotik = false; if (caka || t - mir < MIR || (naprej && !naprej.length)) return;
      if (!naprej) naprej = vrsta(); if (typeof naprej[0] === 'string') { const e = naprej.shift(); naprej = blizu(e, P.options(e)).map(([k]) => [e, k]).concat(naprej); return; }   // (del za delom: tudi njegove možnosti šele zdaj)
      const [e, k] = naprej.shift(); caka = t; P.pic(e, k, () => { caka = 0; }, 3); };
    const premeri = () => { if (!G.renderer.domElement.clientHeight) return; const p = nacin; velikost(); if (nacin !== p) risi(); else { imena(); vrni(); } kam(0); }; addEventListener('resize', () => requestAnimationFrame(premeri)); new ResizeObserver(() => premeri()).observe(avti);
    const trak = $('g-demo'); if (trak) new MutationObserver(() => premeri()).observe(trak, { attributes: true, attributeFilter: ['class'] });   // (današnji trak na vrhu se zapre z ✕: gumbi pod njim gredo više)
    velikost(); risi(); kam(0); vnaprej();
    return { st, el, root, del, zapri, meni, izberi, kupi, act, kam, risi, moji, tap, zaseden, premeri, prostor: () => prostor(), okna, step() { P.vidna(); vsak(); drziMotor(); slicica(); }, get nacin() { return nacin; } };
  }
  function start(W) { if (M || !Garage3D.cur) return; P = deli(W); M = meni(P); document.documentElement.classList.add('gk-je'); if (Garage3D.busy) M.zaseden(true); }
  return { start, get on() { return !!M; }, get P() { return P; }, get M() { return M; }, step() { if (M) M.step(); }, tap(x, y, busy, end) { if (M) M.tap(x, y, busy, end); }, busy(d) { if (M) M.zaseden(!!d); },
    measure() { if (M) M.premeri(); }, draw() { if (M) M.risi(); }, open(el) { if (M) M.del(el); }, back() { if (!M || !(M.st.el || M.st.mot)) return false; M.zapri(); return true; } };
})();
