/* PREDLOG (garaza-brez-polic.html): meni. Današnji gumbi (popravi, avto/kamion, izbira avta, nazaj, Izberi) ostanejo, kot so in kjer so.
   Nad gumboma za avto je ena vrstica: levo namig ali »Kupi in namesti« s ceno, desno »Odpri meni« / »Zapri meni«.
   Deli se menjajo na dva načina: klik na del avta (majhna ploskev z možnostmi) ali meni po skupinah. Ploskev ni nikoli čez avto: kamera dobi prostor, ki ostane. */
const MENI = (P) => {
  const G = P.G, W = P.W, S = P.S, B = window.BREZPOLIC, K = B.K, n = P.nose, $ = (id) => document.getElementById(id);
  const SK = [
    ['kolesa', 'Kolesa', ['platisca', 'gume', 'celjusti', 'zavore', 'matice']],
    ['karoserija', 'Karoserija', ['hauba', 'vrata', 'aero', 'krilo', 'maska', 'ogledala', 'prtljaznik', 'streha', 'stresna_zajemalka', 'lovilci_blata']],
    ['luci', 'Luči', ['zarometi', 'zmigavci', 'zadnje_luci', 'relijske_luci', 'luc_pod_avtom']],
    ['stekla', 'Stekla', ['zatemnitev', 'soncni_pas', 'zaluzije']],
    ['barva', 'Barva', ['barva', 'crte', 'nalepke', 'antena', 'vlecne_kljuke', 'dim_gum']],
    ['motor', 'Motor', ['auspuh', 'filter_zraka', 'turbo', 'cip', 'akumulator', 'zamasek', 'vzmeti', 'amortizerji', 'stabilizatorji']]];
  const REZ = { zatemnitev: 'rez', gume: 'rez-s' };   // (slike, izrezane iz avta: rob se zabriše)
  const KJE = { hauba: 'hauba', crte: 'hauba', filter_zraka: 'hauba', turbo: 'hauba', cip: 'hauba', akumulator: 'hauba', zamasek: 'hauba', vrata: 'vrataD', nalepke: 'vrataD', barva: 'vrataD', ogledala: 'stekloD',
    zatemnitev: 'stekloD', soncni_pas: 'streha', zaluzije: 'prtljaznik', aero: 'spredaj', maska: 'spredaj', vlecne_kljuke: 'spredaj', relijske_luci: 'spredaj', zarometi: 'lucD', zmigavci: 'lucD',
    krilo: 'krilo', prtljaznik: 'prtljaznik', auspuh: 'zadaj', zadnje_luci: 'zadaj', streha: 'streha', stresna_zajemalka: 'streha', antena: 'streha', luc_pod_avtom: 'pragD' };
  // od kod se del najbolje vidi: kot kamere od nosa proti desnemu boku, višina, velikost prikazanega v metrih
  const POGLED = { kolo: [1.02, 0.12, 0.95], hauba: [0.5, 0.36, 1.05], vrataD: [1.3, 0.14, 1.15], stekloD: [1.1, 0.24, 1.0], streha: [0.8, 0.46, 1.05], spredaj: [0.42, 0.12, 1.0], lucD: [0.55, 0.14, 0.9], krilo: [2.5, 0.24, 1.05], prtljaznik: [2.5, 0.34, 1.05], zadaj: [2.62, 0.12, 1.0], pragD: [1.3, 0.1, 1.3] };
  const I = {
    servis: '<path d="M15.6 4a5.1 5.1 0 0 0-6.2 6.5L4 15.9a2.3 2.3 0 0 0 0 3.2l.9.9a2.3 2.3 0 0 0 3.2 0l5.4-5.4A5.1 5.1 0 0 0 20 8.4l-3 3-3.2-1.2L12.6 7z"/>',
    kolesa: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M12 9.6V4.2M14.3 11.3l5.1-1.7M13.4 13.9l3.2 4.4M10.6 13.9l-3.2 4.4M9.7 11.3 4.6 9.6"/>',
    karoserija: '<path d="M5 16H2.6v-3.2l3.2-1.2L8.4 8h6.3l3.5 3.6 3.2.9V16H19M14.8 16H9.2"/><circle cx="7.1" cy="16.2" r="2"/><circle cx="16.9" cy="16.2" r="2"/>',
    luci: '<path d="M10.5 5.5c5 0 8 2.8 8 6.5s-3 6.5-8 6.5c-1.3-4.300-1.300-8.700 0-13z"/><path d="M7 8 2.800 6.800M6.600 12H2.200M7 16l-4.200 1.200"/>',
    stekla: '<path d="M3.500 17.500 7.500 7H17l3.500 10.500z"/><path d="m9 14.500 3-4.600M13 14.500l1.700-2.600"/>',
    barva: '<path d="M12 3.200s6 6.400 6 10.600a6 6 0 0 1-12 0c0-4.200 6-10.600 6-10.600z"/><path d="M9 14.200a3 3 0 0 0 2.600 2.800"/>',
    motor: '<path d="M6 10h2.600l1.600-2.200h5L16.800 10H19v2.600h2v4.200h-2v2H9.800L7.200 16H6zM3 10.500v5M3 13h3M10.800 5h4.200M12.900 5v2.800"/>',
    meni: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', zapri: '<path d="M6 6l12 12M18 6 6 18"/>', levo: '<path d="M14.500 5 7.500 12l7 7"/>', desno: '<path d="m9.500 5 7 7-7 7"/>', kljukica: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    prst: '<path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0v5l5 1c1.300.3 2 1.200 1.900 2.500l-.4 3.600c-.2 1.900-1.500 3.200-3.400 3.200h-2.800c-1.300 0-2.300-.5-3.100-1.500l-4-5c-1.100-1.500.6-3.300 2.100-2.200z"/>' };
  const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';
  const st = { odprt: false, el: null, k: 0, sk: 0, kolo: 1 }, root = document.createElement('div'); root.id = 'bp-m'; document.body.append(root);
  root.innerHTML = '<div class="bp-list"><div class="bp-sk"></div><div class="bp-glava"><b></b><button data-a="zapri" aria-label="Zapri">' + ic('zapri') + '</button></div><div class="bp-cip"></div><div class="bp-moz"></div></div>' +
    '<div class="bp-st"></div><div class="bp-vr"><div class="bp-nam">' + ic('prst') + '<span>Klikni del na avtu</span></div><button class="bp-gl" data-a="kupi"></button><button class="bp-tog" data-a="meni"></button></div>';
  const q = (s) => root.querySelector(s), el = { list: q('.bp-list'), sk: q('.bp-sk'), glava: q('.bp-glava b'), cip: q('.bp-cip'), moz: q('.bp-moz'), st: q('.bp-st'), vr: q('.bp-vr'), gl: q('.bp-gl'), tog: q('.bp-tog') }, avti = document.querySelector('.g-cars2');
  const moji = () => SK.map(g => [g[0], g[1], g[2].filter(e => P.EL[e] && W.shows(e, S.car))]).filter(g => g[2].length).concat(P.car().own ? [['servis', 'Servis', ['servis']]] : []);   // (skupine z deli, ki jih ta avto ima; zadnja je servis)
  const imeDela = (e) => e === 'servis' ? 'Servis' : P.ime(e);
  // servis: stanje in cene iz današnjega servisnega lista (js/garage.js); prikaže jih ta meni, plačilo in potek ostaneta garažina
  const servis = () => {
    W.openMenu({ el: 'servis', sel: [0, 3] }); const m = $('g-menu'), t = (b, q) => b.querySelector(q).textContent, C = [...m.querySelectorAll('.g-tl')].map((b, k) => ({ k, ime: t(b, 'b'), stanje: k < 3 ? t(b, 'small') : 'Vse troje', svg: b.querySelector('svg').outerHTML, cena: +t(b, 'i').replace(/\D/g, '') || 0, ok: b.classList.contains('fit') || !/\d/.test(t(b, 'i')) }));
    C.stanje = t(m, '.g-mh span'); if (W.menu) W.closeMenu(); return C;
  };
  let SV = [];

  /* ---------------- prostor: kje je meni in koliko ostane avtu ---------------- */
  // polno: vrstica skupin, vrstica delov, možnosti · nizko (majhen telefon): deli in možnosti · ob: ob širokem oknu je ploskev desno od garaže
  // ležeč telefon: današnji gumbi so v eni vrsti spodaj, zato sta vrstica in ploskev desno pod preklopom avto/kamion, avto pa levo od njiju
  const viden = (id) => { const e = $(id); return !!e && !e.hidden; }, okvir = (id) => viden(id) ? $(id).getBoundingClientRect() : null;
  let nacin = '', lez = false; const velikost = () => {
    const a = avti.getBoundingClientRect(), r = G.renderer.domElement.getBoundingClientRect(), v = okvir('g-vrsta'), n = okvir('g-next'), f = document.querySelector('.g-foot').getBoundingClientRect(), d = innerWidth - r.right, s = root.style;
    lez = !a.width; const sir = Math.min(330, Math.round(r.width * 0.46)), c = lez ? { left: n.right - sir, width: sir, top: n.top } : a;
    nacin = d >= 236 ? 'ob' : !lez && c.top - v.bottom >= 476 ? 'polno' : 'nizko'; root.dataset.n = nacin; root.dataset.l = lez ? 1 : 0;
    s.left = c.left + 'px'; s.width = c.width + 'px'; s.bottom = innerHeight - c.top + (lez ? 6 : 9) + 'px';
    s.setProperty('--bo', s.bottom); s.setProperty('--x', r.right + 14 + 'px'); s.setProperty('--w', Math.min(348, d - 28) + 'px'); s.setProperty('--y', v.top + 'px'); s.setProperty('--b', innerHeight - f.bottom + 'px'); s.setProperty('--m', c.top - v.bottom - 58 + 'px');
  };
  // prosta slika za avto (piksli platna): med zgornjimi gumbi in vrstico oziroma ploskvijo, da nič ne prekriva avta
  B.OKNA = (ime, w, h) => {
    const r = G.renderer.domElement.getBoundingClientRect(), k = h / r.height, m = r.width * B.POGLED.rob, p = okvir('g-popravi'), v = okvir('g-vrsta'), t = okvir('g-track') || v, u = el.vr.getBoundingClientRect(), l = el.list.getBoundingClientRect();
    let x0 = r.left + m, x1 = r.right - m, y0 = Math.max(v.bottom, p ? p.bottom : 0) + 6, y1 = (ime === 'zaprt' && !lez ? el.st.getBoundingClientRect() : nacin === 'ob' || ime === 'zaprt' ? u : l).top - 10;
    if (lez && ime === 'zaprt') { x0 = p ? p.right + 8 : x0; x1 = v.left - 8; y0 = t.bottom + 6; }
    else if (lez) { x1 = u.left - 10; y0 = (p || t).bottom + 6; y1 = u.bottom; }
    return [(x0 - r.left) * k, (y0 - r.top) * k, (x1 - r.left) * k, (y1 - r.top) * k];
  };

  /* ---------------- kamera ---------------- */
  const tocka = (e) => { const p = P.points(), k = KJE[e]; return k && p[k] || p.kolesa[st.kolo] || p.kolesa[1] || p.kolesa[0]; };
  const kadar = (e) => {
    const g = POGLED[KJE[e] || 'kolo'] || POGLED.kolo, yaw = n - g[0]; if (e === 'barva' || e === 'servis') return {};
    if (B.DEL === 'mirno') return g[0] > 1.6 ? { yaw, pitch: Math.max(B.POGLED.pitch, g[1] * 0.7) } : {};              // kamera stoji; okrog gre samo do tistega, kar se od spredaj ne vidi
    if (B.DEL === 'okrog') return { yaw, pitch: Math.max(B.POGLED.pitch, g[1]) };                                      // cel avto, del je obrnjen k igralcu
    const kolo = !KJE[e], p = tocka(e).p.clone().lerp(P.carBox().getCenter(new THREE.Vector3()), kolo ? 0.08 : 0.2); p.y = Math.max(0.45, p.y);
    return { yaw, pitch: Math.max(kolo ? 0.16 : 0.2, g[1]), box: K.okrog(p, kolo ? 0.72 : g[2] * 0.95) };              // čisto blizu: del zapolni sliko
  };
  const kam = (s) => { const ime = st.odprt ? 'odprt' : st.el ? 'del' : 'zaprt'; K.glej(Object.assign({ ime, rect: K.rect(ime) }, st.el && !st.cel ? kadar(st.el) : null), s == null ? 0.6 : s); };   // cel: meni je pravkar odprt in kaže cel avto, kamera gre do dela šele, ko ga igralec izbere

  /* ---------------- risanje ---------------- */
  const kov = '<i class="bp-kov"></i>', cena = (e, k) => k === P.has(e) ? '<span class="vg">' + ic('kljukica') + 'Vgrajeno</span>' : e === 'barva' ? '<span class="im">Brezplačno</span>' : P.owns(e, k) ? '<span class="im">Imaš</span>' : '<span>' + P.num(P.price(e, k)) + kov + '</span>';
  const rob = (e) => { e.style.setProperty('--l', e.scrollLeft > 4 ? '30px' : '0px'); e.style.setProperty('--d', e.scrollLeft < e.scrollWidth - e.clientWidth - 4 ? '30px' : '0px'); };   // (vrstica, ki se nadaljuje, se na robu zabriše)
  for (const e of [el.sk, el.cip, el.moz]) e.addEventListener('scroll', () => rob(e), { passive: true });
  const vSredo = (l, b, skok) => { if (b) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (l.clientHeight - b.offsetHeight) / 2, behavior: skok ? 'auto' : 'smooth' }); };
  const izbrana = (skok) => { for (const b of el.moz.children) { const on = b.dataset.a === 'k:' + st.k; b.classList.toggle('on', on); if (on) vSredo(el.moz, b, skok); } };
  const risiMoz = () => {
    const e = st.el; el.moz.classList.toggle('bp-sv', e === 'servis'); if (e === 'servis') { SV = servis(); el.moz.innerHTML = SV.map(x => '<button data-a="k:' + x.k + '">' + x.svg + '<b>' + x.ime + '</b><em>' + x.stanje + '</em>' + (x.ok ? '<span class="vg">' + ic('kljukica') + 'V redu</span>' : '<span>' + P.num(x.cena) + kov + '</span>') + '</button>').join(''); izbrana(true); return; }
    const C = e ? P.options(e) : []; el.moz.innerHTML = C.map(x => '<button data-a="k:' + x.k + '">' + (x.barva ? '<i class="krog" style="background:' + x.barva + '"></i>' : '<img alt=""' + (REZ[e] || !x.k && KJE[e] ? ' class="' + (REZ[e] || 'rez') + '"' : '') + '>') + '<b>' + x.ime + '</b>' + cena(e, x.k) + '</button>').join('');
    [...el.moz.children].forEach((b, i) => { if (!C[i].barva) P.pic(e, C[i].k, (u) => { if (u) { b.firstChild.src = u; b.firstChild.classList.add('je'); } }); }); izbrana(true);
  };
  const gumb = () => {
    const e = st.el, c = P.car(); root.dataset.st = st.odprt ? 'odprt' : e ? 'del' : 'zaprt'; el.tog.innerHTML = ic(st.odprt ? 'zapri' : 'meni') + '<span>' + (st.odprt ? 'Zapri meni' : 'Odpri meni') + '</span>'; el.tog.setAttribute('aria-expanded', st.odprt); if (!e) { el.st.innerHTML = P.stevilke().map(x => '<span><b>' + P.num(x[0]) + '</b>' + x[1] + '</span>').join(''); return; }
    if (e === 'servis') {
      const x = SV[st.k] || { ok: true }, dela = G.busy, ne = x.ok || dela || x.cena > S.money; el.gl.className = 'bp-gl' + (x.ok ? ' je' : ''); el.gl.disabled = ne;
      el.gl.innerHTML = (x.ok ? ic('kljukica') : '') + '<span>' + (dela ? 'Servis poteka …' : x.ok ? 'V redu' : x.cena > S.money ? 'Premalo denarja' : 'Servisiraj') + '</span>' + (x.ok || dela ? '' : '<small>' + P.num(x.cena) + kov + '</small>'); return;
    }
    const p = P.price(e, st.k), je = st.k === P.has(e), t = je ? 'Vgrajeno' : !c.own ? 'Najprej kupi avto' : p > S.money ? 'Premalo denarja' : p ? 'Kupi in namesti' : e === 'barva' ? 'Prebarvaj' : 'Namesti';
    el.gl.className = 'bp-gl' + (je ? ' je' : ''); el.gl.disabled = je || !c.own || p > S.money; el.gl.innerHTML = (je ? ic('kljukica') : '') + '<span>' + t + '</span>' + (p && !je && c.own ? '<small>' + P.num(p) + kov + '</small>' : '');
  };
  const risi = (moz) => {
    const M = moji(), g = M[st.sk] || M[0], cip = (e) => '<button data-a="del:' + e + '"' + (e === st.el ? ' class="on"' : '') + '>' + imeDela(e) + '</button>'; if (st.el === 'servis' && moz !== false) risiMoz(); gumb();
    el.sk.innerHTML = M.map((x, i) => '<button data-a="sk:' + i + '"' + (i === st.sk ? ' class="on"' : '') + '>' + ic(x[0]) + '<span>' + x[1] + '</span></button>').join(''); el.glava.textContent = st.el ? imeDela(st.el) : '';
    el.cip.innerHTML = nacin === 'nizko' ? M.map(x => ic(x[0]) + x[2].map(cip).join('')).join('') : g[0] === 'servis' ? '<span>' + (SV.stanje || '') + '</span>' : g[2].map(cip).join(''); for (const e of [el.sk, el.cip]) vSredo(e, e.querySelector('.on'), true);
    if (moz !== false && st.el !== 'servis') risiMoz(); for (const e of [el.sk, el.cip, el.moz]) rob(e);
  };

  /* ---------------- kaj se zgodi ---------------- */
  // zaprt meni: izbrani del je obrobljen; odprt meni: rob za trenutek pokaže, kje na avtu je del, potem izgine, da se vidi menjava
  let rob1 = 0; const oznaci = (bezno) => { clearTimeout(rob1); const e = st.el && !st.cel && st.el !== 'barva' && st.el !== 'servis' && (!st.odprt || bezno) ? st.el : null; P.mark(e, !!e); if (e && st.odprt) rob1 = setTimeout(() => { if (st.odprt) P.mark(null, false); }, 1300); };
  const del = (e) => { if (st.el && st.el !== e) P.unpreview(); st.cel = false; st.el = e; st.k = e === 'servis' ? 3 : P.has(e); const i = moji().findIndex(g => g[2].includes(e)); if (i >= 0) st.sk = i; risi(); kam(); oznaci(true); };
  const zapri = () => { P.unpreview(); st.cel = false; st.el = null; st.odprt = false; risi(); kam(); oznaci(); };
  const meni = () => { if (st.odprt) return zapri(); st.odprt = true; if (!st.el) { st.cel = true; st.el = (moji()[st.sk] || moji()[0])[2][0]; st.k = P.has(st.el); } risi(); kam(); oznaci(); };
  const izberi = (k) => { st.k = k; izbrana(); gumb(); if (st.cel) { st.cel = false; kam(); } if (st.odprt) oznaci(); if (st.el === 'servis') return; P.preview(st.el, k, () => { if (!st.odprt) oznaci(); }); };
  const kupi = () => { if (st.el === 'servis') { W.openMenu({ el: 'servis', sel: [0, st.k] }); W.buyMenu(); if (W.menu) W.closeMenu(); risi(); return; } if (!P.buy(st.el, st.k)) return; risi(); if (!st.odprt) oznaci(); };
  const act = (a, v) => { if (a === 'meni') meni(); else if (a === 'zapri') zapri(); else if (a === 'sk') { st.sk = +v; del(moji()[st.sk][2][0]); } else if (a === 'del') del(v); else if (a === 'k') izberi(+v); else if (a === 'kupi') kupi(); };
  // (prst na avtu: telefon pošlje pozni klik temu, kar je medtem prišlo pod prst; velja samo pritisk, ki se je začel na istem gumbu)
  let dol = ''; document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('#bp-m [data-a]'); dol = b ? b.dataset.a : ''; }, true);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || (e.detail && dol !== b.dataset.a)) return; const [a, v] = b.dataset.a.split(':'); act(a, v); });
  // klik na avto: del pod prstom (tudi pri odprtem meniju); klik mimo avta zapre majhno ploskev
  let prst = [0, 0]; document.addEventListener('pointerdown', (e) => { prst = [e.clientX, e.clientY]; }, true);
  const katero = () => { let d = 1e9, b = 1; P.points().kolesa.forEach((w, i) => { if (w.n.dot(B.n.camera.position.clone().sub(w.p)) < 0) return; const q = P.toScreen(w.p), r = Math.hypot(q[0] - prst[0], q[1] - prst[1]); if (r < d) { d = r; b = i; } }); return b; };   // kolo, ki ga je igralec kliknil (samo z vidne strani)
  G.onTap = (x, y) => { const h = P.partAt(x, y); if (h) { if (!KJE[h.el]) st.kolo = katero(); del(h.el); } else if (st.el && !st.odprt) zapri(); };
  // današnji gumbi: preden naredijo svoje, avto dobi nazaj, kar ima v resnici; »nazaj« najprej zapre meni (kot danes)
  document.addEventListener('click', (e) => { if (!st.el || !e.target.closest) return; if (e.target.closest('.g-btn-back')) { e.preventDefault(); e.stopImmediatePropagation(); zapri(); } else if (e.target.closest('.g-cars2 button, .g-foot button, #g-vrsta, #g-popravi')) { P.unpreview(); P.mark(null, false); if (st.el !== 'servis') st.k = P.has(st.el); } }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.el) { e.preventDefault(); e.stopImmediatePropagation(); zapri(); } }, true);

  // drug avto na mizi, denar, popravilo: meni to takoj pokaže
  const stanje = () => { const b = $('g-popravi'); return S.money + '|' + P.car().own + '|' + (b ? b.hidden + b.textContent : '') + '|' + G.busy; };
  let zadnji = G.cur && G.cur.M.id, bilo = stanje(), pop = viden('g-popravi'); P.after.push(() => {
    if (viden('g-popravi') !== pop) { pop = !pop; kam(0.5); }                                                        // popravljen avto: več prostora
    const m = G.cur && G.cur.M.id; if (m && m !== zadnji) { zadnji = m; bilo = stanje(); P.cube(); vnaprej(); if (st.el) { const M = moji(); if (!M.some(g => g[2].includes(st.el))) { st.el = st.odprt ? (M[st.sk] || M[0])[2][0] : null; } if (st.el) st.k = st.el === 'servis' ? 3 : P.has(st.el); } risi(); kam(0.3); oznaci(); }
    else { const z = stanje(); if (z !== bilo) { bilo = z; risi(st.el === 'servis'); } }
  });
  // sličice vnaprej: ko garaža miruje, ena za drugo (najprej prvi del vsake skupine), da so ob odprtju menija že narisane
  let naprej = [], caka = 0, mir = 0; const vnaprej = () => { const M = moji().filter(g => g[0] !== 'servis' && g[0] !== 'barva'), v = []; for (let i = 0; i < 12; i++) for (const g of M) if (g[2][i]) v.push(g[2][i]); naprej = v.flatMap(e => P.options(e).map(o => [e, o.k])); caka = mir = 0; };
  P.after.push(() => { const t = performance.now(); if (!naprej.length || G.busy || P.moving()) { mir = t; return; } if (t - mir < 500 || (caka && t - caka < 6000)) return; const [e, k] = naprej.shift(); caka = t; P.pic(e, k, () => { caka = 0; }, 3); });
  const premeri = () => { const p = nacin; velikost(); if (nacin !== p) risi(); kam(0); }; addEventListener('resize', () => requestAnimationFrame(premeri)); new ResizeObserver(() => premeri()).observe(avti);
  const trak = $('g-demo'); if (trak) new MutationObserver(() => premeri()).observe(trak, { attributes: true, attributeFilter: ['class'] });   // (današnji trak na vrhu se zapre z ✕: gumbi pod njim gredo više)
  velikost(); risi(); kam(0); vnaprej(); return { st, el, root, del, zapri, meni, izberi, kupi, act, kam, risi, moji, get nacin() { return nacin; } };
};
