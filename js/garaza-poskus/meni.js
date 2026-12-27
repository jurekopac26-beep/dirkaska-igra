/* The garage's trial, three looks (27. 12.): what is on the screen over the car.
   One machine for all three (closed: a tap on the car; a part: its options; open: the menu), each look its own layout (css/garaza-poskus.css),
   its own marks on the car (a: dots, b: none, c: labels with lines) and its own camera. */
const MENI = (() => {
  // the groups: the same six whether the player taps the car or the menu
  const SK = [
    ['kolesa', 'Kolesa', ['platisca', 'gume', 'celjusti', 'zavore', 'matice']],
    ['karoserija', 'Karoserija', ['hauba', 'vrata', 'aero', 'krilo', 'maska', 'ogledala', 'prtljaznik', 'streha', 'stresna_zajemalka', 'lovilci_blata']],
    ['luci', 'Luči', ['zarometi', 'zmigavci', 'zadnje_luci', 'relijske_luci', 'luc_pod_avtom']],
    ['stekla', 'Stekla', ['zatemnitev', 'soncni_pas', 'zaluzije']],
    ['barva', 'Barva', ['barva', 'crte', 'nalepke', 'antena', 'vlecne_kljuke', 'dim_gum']],
    ['motor', 'Motor', ['auspuh', 'filter_zraka', 'turbo', 'cip', 'akumulator', 'zamasek', 'vzmeti', 'amortizerji', 'stabilizatorji']]];
  // where each part is on the car (P.points' names)
  const KJE = { hauba: 'hauba', crte: 'hauba', filter_zraka: 'hauba', turbo: 'hauba', cip: 'hauba', akumulator: 'hauba', zamasek: 'hauba', vrata: 'vrataD', nalepke: 'vrataD', barva: 'vrataD', ogledala: 'stekloD',
    zatemnitev: 'stekloD', soncni_pas: 'streha', zaluzije: 'prtljaznik', aero: 'spredaj', maska: 'spredaj', vlecne_kljuke: 'spredaj', relijske_luci: 'spredaj', zarometi: 'lucD', zmigavci: 'lucD',
    krilo: 'krilo', prtljaznik: 'prtljaznik', auspuh: 'zadaj', zadnje_luci: 'zadaj', streha: 'streha', stresna_zajemalka: 'streha', antena: 'streha', luc_pod_avtom: 'pragD' };
  // the side a part is best seen from: the camera's angle from the nose to the right side, its height, the size of what is shown (metres)
  const POGLED = { kolo: [1.02, 0.12, 0.95], hauba: [0.5, 0.36, 1.05], vrataD: [1.3, 0.14, 1.15], stekloD: [1.1, 0.24, 1.0], streha: [0.8, 0.46, 1.05], spredaj: [0.42, 0.12, 1.0], lucD: [0.55, 0.14, 0.9], krilo: [2.5, 0.24, 1.05], prtljaznik: [2.5, 0.34, 1.05], zadaj: [2.62, 0.12, 1.0], pragD: [1.3, 0.1, 1.3] };
  const I = {
    kolesa: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M12 9.6V4.2M14.3 11.3l5.1-1.7M13.4 13.9l3.2 4.4M10.6 13.9l-3.2 4.4M9.7 11.3 4.6 9.6"/>',
    karoserija: '<path d="M5 16H2.6v-3.2l3.2-1.2L8.4 8h6.3l3.5 3.6 3.2.9V16H19M14.8 16H9.2"/><circle cx="7.1" cy="16.2" r="2"/><circle cx="16.9" cy="16.2" r="2"/>',
    luci: '<path d="M10.5 5.5c5 0 8 2.8 8 6.5s-3 6.5-8 6.5c-1.3-4.300-1.300-8.700 0-13z"/><path d="M7 8 2.800 6.800M6.600 12H2.200M7 16l-4.200 1.200"/>',
    stekla: '<path d="M3.500 17.500 7.500 7H17l3.500 10.500z"/><path d="m9 14.500 3-4.600M13 14.500l1.700-2.600"/>',
    barva: '<path d="M12 3.200s6 6.400 6 10.600a6 6 0 0 1-12 0c0-4.200 6-10.600 6-10.600z"/><path d="M9 14.200a3 3 0 0 0 2.600 2.800"/>',
    motor: '<path d="M6 10h2.600l1.600-2.200h5L16.800 10H19v2.600h2v4.200h-2v2H9.800L7.200 16H6zM3 10.500v5M3 13h3M10.800 5h4.200M12.900 5v2.800"/>',
    meni: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', zapri: '<path d="M6 6l12 12M18 6 6 18"/>', levo: '<path d="M14.500 5 7.500 12l7 7"/>', desno: '<path d="m9.500 5 7 7-7 7"/>', kljukica: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    prst: '<path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0v5l5 1c1.300.3 2 1.200 1.900 2.500l-.4 3.600c-.2 1.900-1.500 3.200-3.400 3.200h-2.800c-1.300 0-2.300-.5-3.100-1.500l-4-5c-1.100-1.500.6-3.300 2.100-2.200z"/>' };
  const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';

  const make = (P, o) => {
    const G = P.G, W = P.W, S = P.S, st = { odprt: false, el: null, k: 0, sk: 0 }, root = document.createElement('div'), n = P.nose;
    root.id = 'pk'; root.className = 'pk pk-' + P.V; document.body.append(root);
    root.innerHTML = '<div class="pk-znaki"></div><div class="pk-top"><button class="pk-kr" data-a="nazaj" aria-label="Nazaj">' + ic('levo') + '</button><div class="pk-avto"><button class="pk-kr" data-a="avto:prev" aria-label="Prejšnji avto">' + ic('levo') + '</button><b></b><button class="pk-kr" data-a="avto:next" aria-label="Naslednji avto">' + ic('desno') + '</button></div><span class="pk-den"><i></i><b></b></span></div>' +
      '<div class="pk-nam">' + ic('prst') + '<span>Klikni del na avtu</span></div><div class="pk-list"><div class="pk-sk"></div><div class="pk-glava"><b></b><button class="pk-kr" data-a="zapri" aria-label="Zapri">' + ic('zapri') + '</button></div><div class="pk-cip"></div><div class="pk-moz"></div></div>' +
      '<div class="pk-dno"><button class="pk-tog" data-a="meni"></button><button class="pk-pop" data-a="popravi" hidden></button><button class="pk-gl"></button></div>';
    const q = (s) => root.querySelector(s), el = { znaki: q('.pk-znaki'), ime: q('.pk-avto b'), den: q('.pk-den b'), sk: q('.pk-sk'), glava: q('.pk-glava b'), cip: q('.pk-cip'), moz: q('.pk-moz'), tog: q('.pk-tog'), pop: q('.pk-pop'), gl: q('.pk-gl'), list: q('.pk-list') };
    const moji = () => SK.map(g => [g[0], g[1], g[2].filter(e => P.EL[e] && W.shows(e, S.car))]).filter(g => g[2].length);   // (the groups with the parts this car shows)
    const kol = () => { const w = P.points().kolesa; return w[1] || w[0]; };   // (the right front wheel)
    const tocka = (e) => { const p = P.points(), k = KJE[e]; return k ? p[k] : kol(); };
    // the camera on a part: from its best side, the part in the middle of the free piece of the screen
    const kadar = (e) => { const g = POGLED[KJE[e] || 'kolo'] || POGLED.kolo, t = tocka(e) || kol(), z = typeof o.blizu === 'function' ? o.blizu(KJE[e] || 'kolo') : o.blizu || 1, c = P.carBox(), m = c.getCenter(new THREE.Vector3()), p = t.p.clone(); p.lerp(m, o.sredina != null ? o.sredina : 0.35); p.y = Math.max(0.45, p.y);
      return Object.assign({ yaw: n - g[0], pitch: g[1], box: P.boxAt(p, g[2] * z) }, o.del ? o.del(e, st) : null); };
    const okvir = (r) => { const w = innerWidth, h = innerHeight; return [r[0] * w / 412, r[1] * h / 915, r[2] * w / 412, r[3] * h / 915]; };   // (said for 412 x 915)
    const kam = (s) => { const v = st.el ? kadar(st.el) : Object.assign({}, st.odprt && o.odprtPogled || {}); v.rect = okvir(v.rect || (st.odprt ? o.okvir.odprt : st.el ? o.okvir.del : o.okvir.zaprt)); P.look(v, s == null ? 0.65 : s); };
    const slika = (img, e, k) => P.pic(e, k, (u) => { if (u) { img.src = u; img.classList.add('je'); } });

    /* ---- drawing ---- */
    const cena = (e, k) => e === 'barva' && k !== P.has(e) ? '<span class="pk-im">Brezplačno</span>' : k === P.has(e) ? '<span class="pk-vg">' + ic('kljukica') + 'Vgrajeno</span>' : P.owns(e, k) ? '<span class="pk-im">Imaš</span>' : '<span class="pk-ce">' + P.num(P.price(e, k)) + '<i></i></span>';
    const risiMoz = () => {
      const e = st.el; el.moz.innerHTML = ''; if (!e) return;
      const C = P.options(e); el.moz.innerHTML = C.map(x => '<button class="pk-pl" data-a="k:' + x.k + '">' + (x.barva ? '<i class="pk-krog" style="background:' + x.barva + '"></i>' : '<img alt=""' + (!x.k && KJE[e] ? ' class="rez"' : '') + '>') + '<b>' + x.ime + '</b>' + cena(e, x.k) + '</button>').join('');
      [...el.moz.children].forEach((b, i) => { if (!C[i].barva) slika(b.firstChild, e, C[i].k); }); izbrana(true);
    };
    const izbrana = (skok) => { for (const b of el.moz.children) { const on = b.dataset.a === 'k:' + st.k; b.classList.toggle('on', on); if (on) { const l = el.moz, v = getComputedStyle(l).flexDirection === 'column'; if (v) l.scrollTo({ top: b.offsetTop - (l.clientHeight - b.offsetHeight) / 2, behavior: skok ? 'auto' : 'smooth' }); else l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: skok ? 'auto' : 'smooth' }); } } };
    const gumb = () => {
      const c = P.car(), e = st.el; let t = 'Izberi', p = 0, off = false, cls = 'izberi', a = 'izberi';
      if (e) { a = 'kupi'; cls = 'kupi'; p = P.price(e, st.k); if (st.k === P.has(e)) { t = 'Vgrajeno'; off = true; cls = 'vgrajeno'; } else if (!c.own) { t = 'Najprej kupi avto'; off = true; } else if (p > S.money) { t = 'Premalo denarja'; off = true; } else t = p ? 'Kupi in vgradi' : e === 'barva' ? 'Prebarvaj' : 'Vgradi'; }
      else if (!c.own) { p = Core.CAREER.car[S.car] || 0; off = p > S.money; t = off ? 'Premalo denarja' : 'Kupi avto'; a = 'avtokupi'; cls = 'kupi'; }
      el.gl.className = 'pk-gl ' + cls; el.gl.dataset.a = a; el.gl.disabled = off; el.gl.innerHTML = (cls === 'vgrajeno' ? ic('kljukica') : '') + '<span>' + t + '</span>' + (p ? '<small>' + P.num(p) + '<i></i></small>' : '');
    };
    const risi = (moz) => {
      const M = moji(), g = M[st.sk] || M[0], pb = document.getElementById('g-popravi');
      root.dataset.st = st.odprt ? 'odprt' : st.el ? 'del' : 'zaprt'; el.ime.textContent = G.cur ? G.cur.M.name : ''; el.den.textContent = P.num(S.money);
      el.tog.innerHTML = ic(st.odprt ? 'zapri' : 'meni') + '<span>' + (st.odprt ? 'Zapri meni' : 'Odpri meni') + '</span>'; el.tog.setAttribute('aria-expanded', st.odprt);
      el.pop.hidden = !!(st.el || st.odprt || !pb || pb.hidden); if (!el.pop.hidden) { const s = pb.querySelector('small'); el.pop.innerHTML = '<span>' + pb.firstChild.textContent + '</span>' + (s ? '<small>' + P.num(parseInt(s.textContent.replace(/\D/g, ''), 10)) + '<i></i></small>' : ''); }
      el.sk.innerHTML = M.map((x, i) => '<button data-a="sk:' + i + '"' + (i === st.sk ? ' class="on"' : '') + '>' + ic(x[0]) + '<span>' + x[1] + '</span></button>').join('');
      el.glava.textContent = st.el ? P.ime(st.el) : ''; el.cip.innerHTML = g[2].map(e => '<button data-a="del:' + e + '"' + (e === st.el ? ' class="on"' : '') + '>' + P.ime(e) + '</button>').join('');
      const on = el.cip.querySelector('.on'); if (on) el.cip.scrollLeft = on.offsetLeft - (el.cip.clientWidth - on.offsetWidth) / 2;
      if (moz !== false) risiMoz(); gumb(); if (o.risi) o.risi(st, el, api);
    };

    /* ---- what is done ---- */
    const oznaci = () => { if (st.el && !st.odprt && st.el !== 'barva') P.mark(st.el, true); else P.mark(null, false); };
    const del = (e) => { if (st.el && st.el !== e) P.unpreview(); st.el = e; st.k = P.has(e); const i = moji().findIndex(g => g[2].includes(e)); if (i >= 0) st.sk = i; root.classList.add('klik'); risi(); kam(); oznaci(); };
    const zapri = () => { P.unpreview(); st.el = null; st.odprt = false; risi(); kam(); oznaci(); };
    const meni = () => { if (st.odprt) { zapri(); return; } st.odprt = true; if (!st.el) st.el = moji()[st.sk][2][0], st.k = P.has(st.el); root.classList.add('klik'); risi(); kam(); oznaci(); };
    const izberi = (k) => { st.k = k; izbrana(); gumb(); if (o.risi) o.risi(st, el, api); P.preview(st.el, k, () => { if (!st.odprt) oznaci(); }); };
    const kupi = () => { const e = st.el, k = st.k; if (!P.buy(e, k)) return; risi(); if (!st.odprt) oznaci(); };
    const act = (a, v) => {
      if (a === 'nazaj') { if (st.el || st.odprt) zapri(); else W.onAct('back'); }
      else if (a === 'avto') { P.unpreview(); st.el = null; st.odprt = false; P.mark(null, false); W.onAct(v); risi(); kam(0.3); }
      else if (a === 'meni') meni(); else if (a === 'zapri') zapri(); else if (a === 'sk') { st.sk = +v; del(moji()[st.sk][2][0]); } else if (a === 'del') del(v); else if (a === 'k') izberi(+v); else if (a === 'kupi') kupi();
      else if (a === 'popravi') W.onAct('popravi'); else if (a === 'izberi') W.onAct('go'); else if (a === 'avtokupi') W.onAct('buy');
    };
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, v] = b.dataset.a.split(':'); act(a, v); });
    // the tap on the car itself (the open menu too: the menu goes to the tapped part)
    G.onTap = (x, y) => { const h = P.partAt(x, y); if (h) del(h.el); else if (st.el && !st.odprt) zapri(); };
    const api = { st, del, zapri, meni, izberi, kupi, act, kam, risi, root, el, tocka, slika, moji, ic, kol, KJE };
    // another car on the table: its name, its points, its reflections
    // (another car, the money, the repair: what the garage changes itself is seen in the menu at once)
    const stanje = () => { const b = document.getElementById('g-popravi'); return S.money + '|' + P.car().own + '|' + (b ? b.hidden + b.textContent : ''); };
    let zadnji = G.cur && G.cur.M.id, bilo = ''; P.after.push(() => { const m = G.cur && G.cur.M.id; if (m && m !== zadnji) { zadnji = m; bilo = stanje(); P.cube(); risi(); kam(0.3); } else { const z = stanje(); if (z !== bilo) { bilo = z; risi(false); } } if (o.sproti) o.sproti(st, el, api); });
    P.meni = api; if (o.zacni) o.zacni(api); risi(); kam(0); return api;
  };

  // the dots on the car (a): on the parts turned to the camera, never two under one finger
  const PIKE = [['kolo', 'platisca', 1], ['koloZ', 'platisca', 3], ['hauba', 'hauba'], ['vrataD', 'vrata'], ['lucD', 'zarometi'], ['stekloD', 'zatemnitev'], ['krilo', 'krilo'], ['streha', 'streha'], ['spredaj', 'aero'], ['zadaj', 'auspuh']];
  const pike = (P) => ({
    zacni: (m) => { m.el.znaki.innerHTML = PIKE.map(x => '<button data-a="del:' + x[1] + '" aria-label="' + P.ime(x[1]) + '"><i></i></button>').join(''); },
    sproti: (st, el, m) => {
      if (st.el || st.odprt || P.moving()) { el.znaki.classList.remove('je'); return; } const p = P.points(), dano = []; el.znaki.classList.add('je');
      PIKE.forEach((x, i) => { const b = el.znaki.children[i], t = x[2] != null ? p.kolesa[x[2]] : p[x[0]]; let ok = !!t && P.W.shows(x[1], P.S.car) && P.faces(t) > 0.12, s = ok && P.toScreen(t.p); if (ok && dano.some(d => d[2] === x[1] || Math.hypot(d[0] - s[0], d[1] - s[1]) < 46)) ok = false;
        b.style.display = ok ? '' : 'none'; if (ok) { dano.push([s[0], s[1], x[1]]); b.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px)'; } });
    } });

  return {
    // (a: the whole car always in the picture, it only turns so that the part faces the player)
    a: (P) => make(P, Object.assign({ okvir: { zaprt: [-12, 190, 424, 720], del: [-8, 110, 420, 556], odprt: [-8, 100, 420, 540] }, del: (e) => { const g = POGLED[KJE[e] || 'kolo'], bok = g[0] > 0.9 && g[0] < 2.2; return Object.assign({ box: undefined, fov: 34 }, !KJE[e] ? { yaw: P.nose - 0.74, pitch: 0.12 } : bok ? { rect: [14, 110, 398, 556] } : null); } }, pike(P))),
    // (b: the camera flies close to the part, its choices run down the right side; the open menu adds the rail of groups on the left)
    b: (P) => make(P, { blizu: (t) => ({ kolo: 0.5, lucD: 0.55, stekloD: 0.7 })[t] || 0.8, sredina: 0.14, okvir: { zaprt: [-10, 330, 422, 640], del: [2, 190, 266, 760], odprt: [66, 180, 278, 720] }, del: (e, st) => { const g = POGLED[KJE[e] || 'kolo']; return e === 'barva' ? { box: undefined, yaw: P.nose - 0.5, pitch: 0.14, fov: 30, rect: st.odprt ? [66, 290, 284, 640] : [2, 290, 274, 640] } : { fov: 30, pitch: g[1] * 0.75 }; } }),
    c: (P) => make(P, { okvir: { zaprt: [10, 170, 402, 720], del: [14, 120, 398, 548], odprt: [14, 120, 398, 470] } }) };
})();
