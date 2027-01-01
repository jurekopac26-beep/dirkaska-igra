/* =========================================================================
   NAPAKE — Orodje za napake (docs/orodje-za-napake.md): Označi in the replay, the picture to send, the flag in the race
   Only in Slovenian: it builds its own DOM and never uses tr() (tests/lang.test.js asks English of every tr() and of index.html).
   Označi stands the replay still; over the picture a pencil in 6 colours, undo and an eraser. A closed loop opens a bubble of its
   colour beside it to write in (one colour on a picture is one note: every red loop goes to the red note); a bubble moves by its top.
   Dodaj k zbirki keeps the moment (the picture, the marks, the notes, 3 more pictures of its motion) in memory and puts a flag on the
   timeline. The collection becomes a picture (the moments, the track's data and map, the text for the chat), kept in the game's
   Zgodovina napak (IndexedDB: the last 100, the newest 20 with their pictures; its state Neposlano, Poslano, Popravljeno, Zaprto) and
   offered at the end of the replay (Deli zdaj, Samo shrani sliko, Kopiraj besedilo) or by Deli at any time.
   The flag in the race (the button by the pause button, F, the pad's Select) keeps only the race's time; the replay's Zastavice goes
   through them. Its settings (Nastavitve · Orodje za napake) are its own (tdgp-napake). The game (js/game.js) gives its hooks with Napake.init.
   The log (Dnevnik napak: the page's errors, the promises let down, the hitches of the race; the last 50, kept in the game) goes with the
   report; Prikaz za razvijalca (O) shows the frame counter of the game with more lines. What a loop circles goes with its note (v_krogu);
   the recording itself flags what looks wrong (a car standing, a jump, under the road, a rival the wrong way; the log's hitches): grey on
   the timeline, Potrdi or Zavrzi. Zadnji posnetki: the last 10 races' recordings with their collections stay in the game (a race over the
   finish by itself, one left before it when the player says so), to be opened and marked again later.
   ========================================================================= */
const Napake = (function () {
  'use strict';
  const BARVE = [['rdeča', '#FF3B30'], ['oranžna', '#FF9500'], ['rumena', '#FFE14D'], ['modra', '#2AA8FF'], ['vijolična', '#C061FF'], ['bela', '#FFFFFF']];
  const SHOT = 1280;   // (px: the longer side of a kept moment's picture)
  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ICON = {
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z M13.8 6.8l3.4 3.4"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5L4 9.5 8.5 14 M4 9.5h10a5.5 5.5 0 0 1 0 11h-3.5"/></svg>',
    erase: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 20h11 M4.4 14.6l9.2-9.2a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 20H8.6z M9.2 9.8l5 5"/></svg>',
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4 M6 4.5h11l-2.6 4 2.6 4H6"/></svg>'
  };
  // the game's hooks: replay(), rec(), stop(), seek(t), span(), shot(maxSide), info(), toast(text, ms), ui() (the replay's buttons again),
  // where(t) (the player's car at a time: lap, s, x, z), meta() (version, track, mode, weather), map() (the track's line), shotAt(t, maxSide),
  // flag() (a flag in the race now: { t, n } or null), flags() (the race's flags: [{ t }]), inLoops(loops) (the names of what the loops circle),
  // track(), recW (the numbers a car in a sample of the recording), dev(on) (Prikaz za razvijalca), kje() (the race now: { t, track, rec, lap, s }),
  // carName(id) (a car model's name: the lists show the player's car)
  let G = null;
  let M = null;   // the marking under way: { strokes [{ c, p: [[u, v] ...] (0..1 of the screen), loop }], hist, notes {colour: the notebook's note in it}, tool, col, cur, t }
  const Z = { rec: null, items: [], id: '', d0: null, meta: null, map: null, out: null, done: '', st0: '' };   // the collection: the moments kept, for the recording they belong to (out: its picture as made, done: the version last shared or saved, st0: the version as kept with a recording of Zadnji posnetki)
  let cv = null, cx = null, W = 0, H = 0, ask = 0;

  function init(hooks) {
    G = hooks; const R = $('replay-ui'); if (!R || cv) return;
    document.addEventListener('click', (e) => {   // (a picture in a list or a record: larger; the panels stop the clicks, so this one listens first)
      const t = e.target && e.target.closest ? e.target.closest('[data-nk-vec]') : null; if (!t) return;
      e.preventDefault(); e.stopPropagation(); vec(t.dataset.nkVec, t.dataset.cap || '');
    }, true);
    cv = mk('canvas'); cv.id = 'nk-cv'; R.insertBefore(cv, R.firstChild); cx = cv.getContext('2d');
    // the notebook (Beležka): always open in Označi, bottom right over the picture, in the pencil's colour (belCol); the dots in its head: the
    // other colours written in (a tap: that colour)
    const note = mk('div', 'nk-note', '<div class="nk-note-h"><b>Beležka · <em class="nk-note-c">rdeča</em></b><span class="nk-dots"></span><span class="nk-note-s">napake · predlogi · vprašanja</span></div><textarea placeholder="Kaj je narobe? Predlog, vprašanje …" aria-label="Beležka"></textarea>');
    note.id = 'nk-note'; cv.after(note); pisi(note.querySelector('textarea'), (v) => { M.notes[M.col] = v; });
    note.querySelector('.nk-dots').addEventListener('click', (e) => { const i = e.target.closest('i[data-c]'); if (!i || !M) return; e.preventDefault(); e.stopPropagation(); M.col = +i.dataset.c; M.tool = 'pen'; tools(); belCol(); belFocus(); });
    // Označi in the replay's bar (before Foto); on a narrow screen the pencil alone, as ★
    const on = mk('button', 'nk-on', '&#9998;<span class="rp-wd"> Označi</span>'); on.id = 'nk-on'; on.setAttribute('aria-label', 'Označi');
    $('rp-photo').before(on); on.addEventListener('click', (e) => { e.preventDefault(); open(); });
    // the palette: on its side down the left edge, upright a row above the timeline (CSS)
    const pal = mk('div', 'nk-pal'); pal.id = 'nk-pal';
    pal.innerHTML = '<button data-nk="pen" aria-label="Svinčnik">' + ICON.pen + '</button>' +
      BARVE.map(([n, c], k) => '<button data-nk="col" data-c="' + k + '" aria-label="' + n + '" style="--c:' + c + '"><i></i></button>').join('') +
      '<button data-nk="undo" aria-label="Razveljavi">' + ICON.undo + '</button><button data-nk="erase" aria-label="Radirka">' + ICON.erase + '</button>';
    const bar = mk('div', 'nk-bar', '<button data-nk="add" class="nk-add">+ Dodaj k zbirki</button><button data-nk="zg" class="nk-zgb">Zgodovina</button><button data-nk="close" class="nk-close">Zapri</button>'); bar.id = 'nk-bar';
    const bot = R.querySelector('.rp-bot'); bot.insertBefore(pal, R.querySelector('.rp-line')); bot.appendChild(bar);
    for (const box of [pal, bar]) box.addEventListener('click', (e) => { const b = e.target.closest('[data-nk]'); if (!b) return; e.preventDefault(); act(b.dataset.nk, b); });
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => { if (M) { fit(); draw(); belPos(); } });
    window.addEventListener('keydown', (e) => {   // (a computer, Označi: a letter typed anywhere goes into the notebook, not to the game)
      const t = e.target; if (!M || coarse() || e.ctrlKey || e.metaKey || e.altKey || String(e.key || '').length !== 1 || (t && (/^(TEXTAREA|INPUT|SELECT)$/.test(t.tagName) || t.isContentEditable)) || document.querySelector('#nk-zg, #nk-dlg, #nk-set')) return;
      e.stopPropagation(); belFocus();
    }, true);
    // Deli (the collection, at any time) beside Zastavice's Prejšnja / Naslednja
    const deli = mk('button', 'nk-deli off', '&#8679; Deli'); deli.id = 'nk-deli'; deli.setAttribute('aria-label', 'Deli zbirko napak');
    const row2 = R.querySelector('.rp-row2'); if (row2) row2.appendChild(deli);
    deli.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); izbira(); });
    // Nastavitve: a row of its own (Slovenian only: not on the English page, css)
    const list = document.querySelector('#s-settings .set-list');
    if (list) { const row = mk('div', 'row nk-setrow', '<span class="rlbl">Orodje za napake</span><button class="btn mini" id="nk-set-open">Nastavitve orodja</button>'); list.appendChild(row);
      row.querySelector('button').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); nastavitve(); }); }
    nLoad(); naprava(); apply();
  }

  /* ---------------- marking ---------------- */
  function open() {
    const P = G && G.replay(); if (!P || M || !N.on || (P.hl && P.hl.auto)) return;
    G.stop();   // (the replay stands: the marks belong to this picture)
    M = { strokes: [], hist: [], notes: {}, tool: 'pen', col: 0, cur: null, t: P.t };
    ask = 0; $('replay-ui').classList.add('mark'); fit(); tools(); draw();
    belCol(); belPos(); belFocus();   // (a phone: its keyboard only at a tap on the notebook)
    G.toast((coarse() ? 'Zapis v beležko spodaj desno.' : 'Kar tipkaj: zapis gre v beležko.') + ' Obkroži, kar je narobe: beležka je v barvi svinčnika, vsaka barva ima svoj zapis.', 3200);
  }
  function close() {
    if (!M) return; M = null; ask = 0;
    $('replay-ui').classList.remove('mark'); if (cx) cx.clearRect(0, 0, cv.width, cv.height);
    const a = document.activeElement; if (a && a.tagName === 'TEXTAREA') a.blur();
    closeBtn();
  }
  function act(a, b) {
    if (!M) return;
    if (a === 'pen') M.tool = 'pen';
    else if (a === 'col') { M.col = +b.dataset.c; M.tool = 'pen'; belCol(); }   // (the notebook in that colour, with that colour's note)
    else if (a === 'erase') M.tool = 'erase';
    else if (a === 'undo') undo();
    else if (a === 'add') { add(); return; }
    else if (a === 'zg') { zgodovina(); return; }
    else if (a === 'close') {   // (marks on the picture: a second tap within 3 s throws them away)
      if ((M.strokes.length || noted()) && performance.now() - ask > 3000) { ask = performance.now(); closeBtn(); setTimeout(closeBtn, 3100); return; }
      close(); return;
    }
    tools(); belFocus();
  }
  function closeBtn() { const b = document.querySelector('#nk-bar .nk-close'); if (!b) return; const warn = !!M && performance.now() - ask < 3000; b.textContent = warn ? (M.strokes.length ? 'Zavrzi oznake?' : 'Zavrzi zapis?') : 'Zapri'; b.classList.toggle('warn', warn); }
  function tools() {
    const pal = $('nk-pal'); if (!pal || !M) return;
    for (const b of pal.querySelectorAll('[data-nk]')) {
      const a = b.dataset.nk; b.classList.toggle('sel', a === 'pen' ? M.tool === 'pen' : a === 'erase' ? M.tool === 'erase' : a === 'col' ? M.tool === 'pen' && +b.dataset.c === M.col : false);
    }
    pal.style.setProperty('--cur', BARVE[M.col][1]); cv.classList.toggle('rub', M.tool === 'erase');
    const u = pal.querySelector('[data-nk="undo"]'); u.disabled = !M.hist.length;
  }
  function fit() {
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    const pr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * pr); cv.height = Math.round(H * pr); cx.setTransform(pr, 0, 0, pr, 0, 0);
  }
  const lw = () => clamp(Math.min(W, H) * 0.011, 3.5, 7);   // (the pencil's width, px)
  function at(e) { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1), clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1)]; }
  function down(e) {
    if (!M || M.cur || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    const a = document.activeElement; if (a && a.tagName === 'TEXTAREA') a.blur();   // (writing done: the keyboard away)
    const p = at(e);
    if (M.tool === 'erase') { M.cur = { id: e.pointerId, gone: [] }; rub(p); }
    else { M.cur = { id: e.pointerId, s: { c: M.col, p: [p], loop: false } }; }
    draw();
  }
  function move(e) {
    const C = M && M.cur; if (!C || e.pointerId !== C.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    for (const ev of evs && evs.length ? evs : [e]) {
      const p = at(ev);
      if (C.gone) { rub(p); continue; }
      const q = C.s.p[C.s.p.length - 1]; if (Math.hypot((p[0] - q[0]) * W, (p[1] - q[1]) * H) >= 2) C.s.p.push(p);
    }
    draw();
  }
  function up(e) {
    const C = M && M.cur; if (!C || e.pointerId !== C.id) return;
    M.cur = null;
    if (C.gone) { if (C.gone.length) M.hist.push({ gone: C.gone }); }
    else {
      const s = C.s; s.loop = isLoop(s.p); M.strokes.push(s); M.hist.push({ add: s });
      if (s.loop) belPulse();   // (a loop goes with the notebook's note of its colour: the notebook flashes)
    }
    tools(); draw(); belFocus();
  }
  // a closed loop: its end back by its start (or past it), and big enough to circle something
  function isLoop(pts) {
    if (pts.length < 6) return false;
    const P = pts.map(p => [p[0] * W, p[1] * H]); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, len = 0;
    for (let i = 0; i < P.length; i++) { const [x, y] = P[i]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (i) len += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); }
    const size = Math.max(x1 - x0, y1 - y0); if (size < 16 || len < 2.2 * size) return false;
    const gap = Math.max(22, 0.25 * size), n = Math.max(2, Math.ceil(P.length * 0.2)), near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= gap;
    const A = P[0], B = P[P.length - 1];
    if (near(A, B)) return true;
    for (let i = 0; i < n; i++) if (near(B, P[i]) || near(A, P[P.length - 1 - i])) return true;   // (an overshoot: the end past the start)
    return false;
  }
  // the eraser: any stroke under the finger goes (whole)
  function rub(p) {
    const r = Math.max(12, 2.5 * lw()), x = p[0] * W, y = p[1] * H;
    for (let j = M.strokes.length - 1; j >= 0; j--) {
      const s = M.strokes[j]; let hit = false;
      for (let i = 0; i < s.p.length && !hit; i++) {
        const a = s.p[i], b = s.p[Math.min(i + 1, s.p.length - 1)], ax = a[0] * W, ay = a[1] * H, dx = b[0] * W - ax, dy = b[1] * H - ay, L = dx * dx + dy * dy;
        const u = L ? clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1) : 0; hit = Math.hypot(ax + u * dx - x, ay + u * dy - y) <= r;
      }
      if (hit) { M.cur.gone.push({ s, j }); M.strokes.splice(j, 1); }
    }
  }
  function undo() {
    const h = M.hist.pop(); if (!h) return;
    if (h.add) { const j = M.strokes.indexOf(h.add); if (j >= 0) M.strokes.splice(j, 1); }
    else for (const g of h.gone.slice().reverse()) M.strokes.splice(Math.min(g.j, M.strokes.length), 0, g.s);   // (back where each was)
    draw();
  }
  function draw() {
    if (!cx) return; cx.clearRect(0, 0, W, H); if (!M) return;
    const w = lw(), all = M.cur && M.cur.s ? M.strokes.concat([M.cur.s]) : M.strokes;
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const pass of [0, 1]) for (const s of all) {   // (a dark edge under every line first: a white or yellow line on a light road too)
      cx.strokeStyle = cx.fillStyle = pass ? BARVE[s.c][1] : 'rgba(0,0,0,.45)'; cx.lineWidth = pass ? w : w + 3;
      if (s.p.length < 2) { cx.beginPath(); cx.arc(s.p[0][0] * W, s.p[0][1] * H, (pass ? w : w + 3) / 2, 0, 2 * Math.PI); cx.fill(); continue; }
      cx.beginPath(); cx.moveTo(s.p[0][0] * W, s.p[0][1] * H); for (let i = 1; i < s.p.length; i++) cx.lineTo(s.p[i][0] * W, s.p[i][1] * H); cx.stroke();
    }
  }

  /* ---------------- the notebook (Beležka): one note a colour, in the pencil's colour (the user, 4. 11. 2026: »zbriši rdeči okvirček …
     ker ga ne potrebujemo več, imamo tukaj beležko; beležka naj bo rdeča, če uporabnik vzame rumeno barvo, se beležka obarva rumeno in
     posebej shrani, kaj je bilo okroženo z rumeno«): no bubble beside a loop any more. What is written while a colour is the pencil's is
     that colour's note and goes with that colour's loops (its own line in the report: barva »zapis« v_krogu=[…]); the other colours' notes
     are kept, their dots in its head. A computer's keyboard writes in it at once (and after drawing, a tool, a letter typed anywhere), a
     phone's only after a tap on it (its keyboard would cover the picture) ---------------- */
  function pisi(ta, set) {   // a note written: typing is not the game's keys (Escape: the cursor out)
    ta.addEventListener('input', () => { if (M) set(ta.value); });
    ta.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); ta.blur(); } });
    ta.addEventListener('keyup', (e) => e.stopPropagation());
  }
  const belTa = () => document.querySelector('#nk-note textarea');
  const noted = () => !!M && Object.keys(M.notes).some(c => (M.notes[c] || '').trim());   // (anything written, in any colour)
  function belCol() {   // the notebook in the pencil's colour, with that colour's note; the dots of the other colours written in
    const n = $('nk-note'); if (!n || !M) return;
    const [ime, hex] = BARVE[M.col]; n.style.setProperty('--c', hex); n.dataset.c = M.col; n.querySelector('.nk-note-c').textContent = ime;
    const ta = belTa(), v = M.notes[M.col] || ''; if (ta.value !== v) ta.value = v;
    n.querySelector('.nk-dots').innerHTML = BARVE.map(([im, hx], c) => c !== M.col && (M.notes[c] || '').trim() ? '<i data-c="' + c + '" title="' + im + '" style="--d:' + hx + '"></i>' : '').join('');
  }
  function belPulse() { const n = $('nk-note'); if (!n) return; n.classList.remove('pulse'); void n.offsetWidth; n.classList.add('pulse'); }
  function belPos() {   // its bottom clear of the timeline, its bar and ZDAJ over its end (its right edge, size: css)
    let top = H; for (const e of document.querySelectorAll('#replay-ui .rp-bot, #replay-ui .rp-zdaj')) { const r = e.getBoundingClientRect(); if (r.height) top = Math.min(top, r.top); }
    $('nk-note').style.bottom = Math.round(H - top + 8) + 'px';
  }
  function belFocus() {   // (not while another field is written in)
    const ta = belTa(), a = document.activeElement; if (!M || coarse() || (a && a !== ta && /^(TEXTAREA|INPUT)$/.test(a.tagName))) return;
    try { ta.focus({ preventScroll: true }); } catch (_) { }
  }

  /* ---------------- the collection ---------------- */
  function add() {
    const P = G.replay(); if (!P) return;
    const info = G.info() || {}, n = Z.items.length + 1;
    const txt = (c) => (M.notes[c] || '').trim(), loops = (c) => M.strokes.filter(s => s.loop && s.c === c).map(s => s.p);
    const cols = BARVE.map((_, c) => c).filter(c => txt(c) || loops(c).length);   // (each colour with a loop or a note: its own line)
    const vk = {}; for (const c of cols) { try { vk[c] = loops(c).length ? G.inLoops(loops(c)) : []; } catch (_) { vk[c] = []; } }   // (what each colour's loops circle: before the pictures, the camera as on the screen)
    let img = null; try { img = G.shot(SHOT); } catch (_) { }
    const gib = GIB.map(d => d ? small(G.shotAt(P.t + d, GIB_PX), GIB_PX) : null);   // (the motion: 0.6 s and 0.3 s before, 0.3 s after; the moment's own is its picture)
    const nr = $('nk-note').getBoundingClientRect(), belezka = cols.some(txt) ? { barvna: true, r: [nr.left / W, nr.top / H, nr.width / W, nr.height / H], fs: parseFloat(getComputedStyle(belTa()).fontSize) || 15 } : null;   // (the notebook's place for the sheet; its notes: zapisi, a colour each)
    if (!Z.items.length) { Z.d0 = new Date(); Z.id = 'nk-' + Z.d0.getTime(); Z.meta = G.meta(); Z.map = G.map(); }
    Z.items.push(Object.assign({ n, t: P.t, w: W, h: H, img, gib, belezka,
      strokes: M.strokes.map(s => ({ c: s.c, barva: BARVE[s.c][0], loop: s.loop, p: s.p.map(q => q.slice()) })),
      zapisi: cols.map(c => ({ c, barva: BARVE[c][0], text: txt(c), v: vk[c] || [] })) }, info, { t: P.t }));
    close(); G.ui();
    G.toast('Trenutek ' + n + ' je v zbirki (' + clock(P.t) + '). Zastavica je na časovnici.', 2600);
    setTimeout(() => { pripravi().catch(() => { }); }, 60);   // (the picture made and kept in the game meanwhile: Deli has it at once)
    pzZbirka();   // (a recording of Zadnji posnetki: the moment kept with it too)
  }
  const GIB = [-0.6, -0.3, 0, 0.3], GIB_PX = 400;
  function small(src, max) {   // a picture made smaller (the long side max px)
    if (!src) return null; const k = Math.min(1, max / Math.max(src.width, src.height)); if (k >= 1) return src;
    const c = mk('canvas'); c.width = Math.max(1, Math.round(src.width * k)); c.height = Math.max(1, Math.round(src.height * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c;
  }
  // a time: 00:41.3 (d 1) or 00:41.327 (d 3)
  const clock = (t, d = 1) => { const f = Math.pow(10, d), u = Math.max(0, Math.round(t * f)), m = Math.floor(u / (60 * f)); return String(m).padStart(2, '0') + ':' + ((u % (60 * f)) / f).toFixed(d).padStart(3 + d, '0'); };
  // the flags on the timeline: the moments kept (numbered, with their notes) and the race's own not yet marked (⚑); a tap: the replay there, standing, a moment's note shown
  function flags() {
    const line = $('rp-line'), sp = G && G.span(); if (!line) return;
    for (const f of line.querySelectorAll('.nk-flag, .nk-auto')) f.remove();
    if (!sp) return;
    for (const f of samodejne()) {   // (the tool's own: grey with !, confirmed white; a tap: the replay there and what it is, Potrdi / Zavrzi)
      const b = mk('b', 'nk-auto' + (f.st === 'ok' ? ' ok' : ''), '<span>!</span>');
      b.style.left = (100 * clamp((f.t - sp[0]) / Math.max(1e-3, sp[1] - sp[0]), 0, 1)).toFixed(2) + '%'; b.setAttribute('aria-label', 'Samodejna zastavica: ' + VRSTE[f.kind]);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!M) { G.seek(f.t); aPokazi(f); } });
      line.appendChild(b);
    }
    for (const p of tocke()) {
      if (p.kind === 'samo') continue;
      const race = p.kind === 'dirka', f = mk('b', 'nk-flag' + (race ? ' dirka' : ''), '<span>' + (race ? '&#9873;' : p.n) + '</span>');
      f.style.left = (100 * clamp((p.t - sp[0]) / Math.max(1e-3, sp[1] - sp[0]), 0, 1)).toFixed(2) + '%';
      f.setAttribute('aria-label', (race ? 'Zastavica ' : 'Trenutek ') + p.n + (p.txt ? ': ' + p.txt : '')); if (p.txt) f.title = p.txt;
      f.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (M) return; G.seek(p.t); if (p.txt) G.toast('Trenutek ' + p.n + ': ' + p.txt, 3600); });
      line.appendChild(f);
    }
  }
  const opomba = (it) => [it.belezka && it.belezka.text].concat(it.zapisi.map(z => z.text)).filter(Boolean).map(ena).join(' · ');   // (a moment's notes in one line)
  // the flags for Zastavice, by time: the moments kept and the race's flags not marked
  function tocke() {
    if (!G) return []; const rec = G.rec(), sp = G.span(), end = sp ? sp[1] + (rec && rec.file ? 0.25 : 1e-6) : Infinity, out = [], done = pokrite();   // (an opened file: its recording ends there, a flag just after its last sample is still its own)
    for (const it of Z.items) if (it.t <= end) out.push({ t: it.t, kind: 'zbirka', n: it.n, txt: opomba(it) });   // (the race so far: a moment kept later on is not yet there)
    G.flags().forEach((f, j) => { if (f.t <= end && !done.has(j)) out.push({ t: f.t, kind: 'dirka', n: j + 1 }); });
    potrjene().forEach((f, j) => { if (f.t <= end) out.push({ t: f.t, kind: 'samo', n: j + 1 }); });
    return out.sort((a, b) => a.t - b.t);
  }
  // the race's flags marked: each moment kept stands for the nearest flag it is from 2 s after to 1 s before (Zastavice plays a flag so)
  function pokrite() {
    const F = G ? G.flags() : [], done = new Set();
    for (const it of Z.items) { let best = -1; F.forEach((f, j) => { if (!done.has(j) && it.t >= f.t - 2 && it.t <= f.t + 1 && (best < 0 || Math.abs(f.t - it.t) < Math.abs(F[best].t - it.t))) best = j; }); if (best >= 0) done.add(best); }
    return done;
  }
  function sync() {   // the replay's buttons drawn again (js/game.js replayUI): a new recording starts a new collection (one of Zadnji posnetki: its own again)
    if (!G) return; const rec = G.rec();
    if (rec !== Z.rec) { Z.rec = rec; Z.items = []; Z.id = ''; Z.meta = Z.map = Z.out = null; Z.done = Z.st0 = ''; pzVrni(rec); }
    aIsci(); flags();
    const d = $('nk-deli'); if (d) { const n = Z.items.length; d.classList.toggle('off', !n || !N.on || !!(G.replay() && G.replay().hl && G.replay().hl.auto)); d.innerHTML = '&#8679; Deli (' + n + ')'; }
  }

  /* ---------------- the flag in the race: the button beside the pause button (with it, css), F, the pad's Select ---------------- */
  let dOn = false;   // (a race a flag may be put in: js/game.js showScreen; never with a friend)
  function dirka(on) { dOn = !!on; flBtn(); }
  function flBtn() {
    let b = $('nk-fl');
    if (!b) {
      const p = $('btn-pause'); if (!p) return;
      b = mk('button', 'nk-fl off', ICON.flag); b.id = 'nk-fl'; b.setAttribute('aria-label', 'Zastavica'); p.after(b);   // (right after the pause button: hidden with it, css)
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); flag('btn'); });   // (at the touch: not the touch controls' pointer)
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (e.detail === 0) flag('btn'); });   // (a key on the focused button)
    }
    b.classList.toggle('off', !(dOn && N.on && N.flag === 'btn'));
  }
  function flag(src) {   // only the race's time is kept: nothing else happens meanwhile
    if (!G || !N.on || N.flag === 'off' || (src === 'btn' && N.flag !== 'btn')) return;
    const r = G.flag(); if (!r) return;
    G.toast('⚑ Zastavica ' + r.n + ' · ' + clock(r.t) + ' – dirka teče naprej', 1800);
    const b = $('nk-fl'); if (b) { b.classList.remove('tap'); requestAnimationFrame(() => b.classList.add('tap')); }
  }

  /* ---------------- the log (Dnevnik napak): the page's errors, the promises let down, the hitches in the race (under 20 frames a second
     for over 1 s); the last 50, kept in the game (tdgp-napake-dnevnik: after a crash the next visit still has them, Nastavitve orodja) ---------------- */
  const LOG_KEY = 'tdgp-napake-dnevnik', LOG_MAX = 50, ZAT = { ms: 1000 / 20, dur: 1000, gap: 250 };   // (a hitch: frames over 50 ms apart for over 1 s; it ends 250 ms after its last slow frame)
  const REC = typeof Symbol === 'function' ? Symbol('rec') : '_rec';   // (the recording a note belongs to: in memory only, never in the saved log)
  const RID = new WeakMap(); let ridN = 0;   // (by its number: a note holding the recording itself kept all its frames, up to 50 races of them)
  const rid = (r) => { if (!r) return 0; if (!RID.has(r)) RID.set(r, ++ridN); return RID.get(r); };
  const D = { l: [], n: 0, run: null, last: 0, save: 0 };   // (l: [{ w (the clock, ms), kind (napaka, obljuba, zatik), msg, src, x (times), t, track, lap, s (the race then), ms, fps, worst (a hitch), old (an earlier visit's) }]; n: notes this visit)
  function dLoad() { try { const l = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); if (Array.isArray(l)) D.l = l.filter(e => e && typeof e === 'object' && typeof e.kind === 'string').slice(-LOG_MAX).map(e => Object.assign(e, { old: 1 })); } catch (_) { } }
  function dSave() { try { localStorage.setItem(LOG_KEY, JSON.stringify(D.l)); } catch (_) { } }
  function zapis(kind, msg, src, more) {
    msg = String(msg == null ? '' : msg).replace(/\s+/g, ' ').trim().slice(0, 240); src = String(src || '');
    const L = D.l[D.l.length - 1];
    if (L && !L.old && L.kind === kind && kind !== 'zatik' && L.msg === msg && L.src === src) { L.x = (L.x || 1) + 1; dLater(); return L; }   // (the same error every frame: once, counted)
    let k = null; try { k = G && G.kje ? G.kje() : null; } catch (_) { }
    const e = Object.assign({ w: Date.now(), kind, msg, src }, k ? { t: +k.t.toFixed(2), track: k.track, lap: k.lap, s: k.s } : {}, more || {});
    if (k) e[REC] = rid(k.rec);
    D.l.push(e); D.n++; if (D.l.length > LOG_MAX) D.l.splice(0, D.l.length - LOG_MAX);
    dSave(); return e;
  }
  function dLater() { if (!D.save) D.save = setTimeout(() => { D.save = 0; dSave(); }, 2000); }
  const kraj = (f) => { try { const u = new URL(f, location.href); return (u.origin === location.origin ? u.pathname.replace(/^.*?\/(js|css)\//, '$1/') : u.href).replace(/\?v=\w+/, ''); } catch (_) { return String(f || ''); } };   // (js/render.js, not the whole address)
  try {
    window.addEventListener('error', (e) => { if (!e || !e.message) return; zapis('napaka', e.message, e.filename ? kraj(e.filename) + ':' + (e.lineno || 0) + ':' + (e.colno || 0) : ''); });
    window.addEventListener('unhandledrejection', (e) => { const r = e && e.reason; zapis('obljuba', r && r.message ? (r.name ? r.name + ': ' : '') + r.message : String(r)); });
    document.addEventListener('visibilitychange', () => { D.last = 0; D.run = null; });   // (back to the page: the frames stood while it was hidden, no hitch)
  } catch (_) { }
  dLoad();
  // the hitches, from the game's frame times (js/game.js frame, beside the frame counter PH.tick): on, while the race is driven
  function okvir(now, on) {
    const dt = D.last ? now - D.last : 0; D.last = now;
    if (!on || !(dt > 0)) { zEnd(); return; }
    const R = D.run;
    if (dt > ZAT.ms) {
      if (!R) { let k = null; try { k = G && G.kje ? G.kje() : null; } catch (_) { } D.run = { t0: now - dt, t1: now, n: 1, nk: 1, worst: dt, k }; }
      else { R.n++; R.nk = R.n; R.t1 = now; R.worst = Math.max(R.worst, dt); }
    } else if (R) { R.n++; if (now - R.t1 > ZAT.gap) zEnd(); }
  }
  function zEnd() {
    const R = D.run; D.run = null; if (!R) return;
    const dur = R.t1 - R.t0, fps = R.nk * 1000 / Math.max(1, dur); if (dur < ZAT.dur || fps >= 1000 / ZAT.ms) return;
    const k = R.k, e = { w: Date.now(), kind: 'zatik', msg: '', src: '', ms: Math.round(dur), fps: +fps.toFixed(1), worst: Math.round(R.worst) };
    if (k) { Object.assign(e, { t: +k.t.toFixed(2), track: k.track, lap: k.lap, s: k.s }); e[REC] = rid(k.rec); }
    D.l.push(e); D.n++; if (D.l.length > LOG_MAX) D.l.splice(0, D.l.length - LOG_MAX); dSave();
  }
  // the log for a report: this race's notes (its hitches, its errors) and the errors of this visit elsewhere
  const dnevnik = () => ((Z.rec && Z.rec.file && Z.rec.file.dn) || []).concat(D.l.filter(e => (e[REC] && e[REC] === rid(Z.rec)) || (!e.old && e.kind !== 'zatik' && !(e[REC] && e[REC] !== rid(Z.rec)))));   // (an opened file: its race's notes first)
  const vejica = (x, d = 1) => x.toFixed(d).replace('.', ',');
  function dVrstica(e) {   // D 00:41.3 K2 s=1284m zatik 1,4 s · 8 sličic/s · najdaljša 420 ms   /   D ob 14:03:12 napaka »...« js/render.js:12:5 (×3)
    const d = new Date(e.w), kdaj = e.t != null ? clock(e.t) + (e.lap ? ' K' + e.lap : '') + (e.s != null ? ' s=' + e.s + 'm' : '') + (e.track && e.track !== (Z.meta && Z.meta.track) ? ' proga=' + e.track : '') : 'ob ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
    const kaj = e.kind === 'zatik' ? 'zatik ' + vejica(e.ms / 1000) + ' s · ' + vejica(e.fps) + ' sličic/s · najdaljša ' + e.worst + ' ms' : e.kind + ' »' + e.msg + '«' + (e.src ? ' ' + e.src : '') + (e.x > 1 ? ' (×' + e.x + ')' : '');
    return 'D ' + kdaj + ' ' + kaj + (e.old ? ' (prejšnji obisk)' : '');
  }

  /* ---------------- Prikaz za razvijalca (O, Nastavitve orodja): the game's frame counter (PH in js/game.js) with more lines ---------------- */
  function dev() {
    if (!G || !N.on) return;
    N.dev = N.dev ? 0 : 1; nSave(); G.toast('Prikaz za razvijalca: ' + (N.dev ? 'vklop' : 'izklop'), 1400);
  }

  /* ---------------- the tool's own flags (samodejne zastavice): what the recording tells (zaznaj), and the log's hitches. Grey with ! on
     the timeline; a tap shows what it is: Potrdi (into Zastavice, the report) or Zavrzi. Found after the race (or Posnetek do sem) in slices
     of a few ms, never in the race ---------------- */
  // the limits: a car standing (under v m/s) over stoji s, once it has moved (over gre m/s); a jump of more than its speed's way by preskok m
  // (across) or poskok m (up or down) in one sample; pod m under the road on it; a rival going the wrong way (over vnaz m/s) for over nazaj s;
  // the same of a car within spoj s: one; at most max
  const AZ = { stoji: 5, v: 0.8, gre: 3, preskok: 2.5, poskok: 2.5, pod: 1, podT: 0.2, nazaj: 2, vnaz: 3, spoj: 10, max: 40 };
  const VRSTE = { obtical: 'Avto stoji', preskok: 'Preskok', poskok: 'Skok gor ali dol', pod_cesto: 'Pod cesto', nazaj: 'Vozi v napačno smer', zatik: 'Zatikanje' };
  // a scan of recording R (frames, n, cars) on track T, W numbers a car, frames i0 .. i1; S its state (to go on from), out the flags found
  function zaznaj(R, T, W, S, out, i0, i1) {
    const F = R.frames, n = R.n, eo = {};
    if (!S.c) S.c = Array.from({ length: n }, () => ({ t: null, q: {}, qi: -1 }));
    const push = (kind, t, k, val, opis) => {
      const o = out.find(f => f.kind === kind && f.k === k && Math.abs(f.t - t) < AZ.spoj);
      if (o) { if (val > o.val) { o.val = val; o.opis = opis; } return; }
      if (out.length >= AZ.max) { S.vec = (S.vec || 0) + 1; return; }
      out.push({ id: S.id = (S.id || 0) + 1, kind, t, k, val, opis, st: 'nov' });
    };
    for (let i = i0; i < i1; i++) {
      const f = F[i], t = f[0];
      for (let k = 0; k < n; k++) {
        const c = S.c[k], o = 1 + k * W, x = f[o], y = f[o + 1], z = f[o + 2], v = Math.abs(f[o + 4]), bits = f[o + 6] % 8, off = bits & 4, res = bits & 2;   // (off: in the pit lane, finished, retired; res: put back on the road)
        if (!Number.isFinite(x + y + z)) continue;
        if (c.t == null) { c.t = t; c.x = x; c.y = y; c.z = z; c.v = v; c.q = T.query(x, z, -1, c.q); c.qi = c.q.i; continue; }
        const dt = Math.max(1e-3, t - c.t), d = Math.hypot(x - c.x, z - c.z);
        if (!res) {   // (put back on the road: a jump that is no bug)
          const lim = Math.max(v, c.v) * dt * 1.5 + AZ.preskok; if (d > lim) push('preskok', c.t, k, d, 'skok ' + vejica(d) + ' m v eni sličici');
          const dy = Math.abs(y - c.y); if (dy > AZ.poskok + Math.max(v, c.v) * dt * 0.5) push('poskok', c.t, k, dy, 'navpično ' + vejica(dy) + ' m v eni sličici');
        }
        if (v > AZ.gre) c.moved = true;
        if (c.moved && !off && !res && v < AZ.v) { if (c.s0 == null) c.s0 = t; } else if (c.s0 != null) { if (t - c.s0 > AZ.stoji) push('obtical', c.s0, k, t - c.s0, 'stoji ' + vejica(t - c.s0) + ' s'); c.s0 = null; }
        const q = c.q = T.query(x, z, c.qi, c.q); c.qi = q.i;
        const onRoad = !(q.k >= 0) && Math.abs(q.d) < T.wAt(q.a) - 0.5, ry = T.hasElev ? T.elevAt(q.s, eo).y : 0, bank = T.bank ? T.bank[q.a] * T.wAt(q.a) : 0;
        const under = onRoad && !res && y < ry - AZ.pod - bank;
        if (under) { if (c.u0 == null) { c.u0 = t; c.um = 0; } c.um = Math.max(c.um, ry - y); }
        else if (c.u0 != null) { if (t - c.u0 >= AZ.podT) push('pod_cesto', c.u0, k, c.um, vejica(c.um) + ' m pod cesto'); c.u0 = null; }
        const back = !R.cars[k].isPlayer && !off && !res && d / dt > AZ.vnaz && ((x - c.x) * q.tx + (z - c.z) * q.tz) / Math.max(1e-6, d) < -0.5;
        if (back) { if (c.b0 == null) c.b0 = c.t; } else if (c.b0 != null) { if (t - c.b0 > AZ.nazaj) push('nazaj', c.b0, k, t - c.b0, 'v napačno smer ' + vejica(t - c.b0) + ' s'); c.b0 = null; }
        c.t = t; c.x = x; c.y = y; c.z = z; c.v = v;
      }
    }
    if (i1 >= F.length && F.length) {   // (the recording's end so far: what is still going on counts as it is; later it is the same flag, longer)
      const t = F[F.length - 1][0];
      S.c.forEach((c, k) => {
        if (c.s0 != null && t - c.s0 > AZ.stoji) push('obtical', c.s0, k, t - c.s0, 'stoji ' + vejica(t - c.s0) + ' s');
        if (c.u0 != null && t - c.u0 >= AZ.podT) push('pod_cesto', c.u0, k, c.um, vejica(c.um) + ' m pod cesto');
        if (c.b0 != null && t - c.b0 > AZ.nazaj) push('nazaj', c.b0, k, t - c.b0, 'v napačno smer ' + vejica(t - c.b0) + ' s');
      });
    }
    return out;
  }
  const A = { rec: null, i: 0, S: null, l: [], zat: new Map(), job: 0, st: [] };   // (the recording scanned, the next frame, the scan's state, the flags found, the log's hitches as flags; st: those confirmed or thrown away when it was kept, Zadnji posnetki)
  function aIsci() {   // (sync: the replay's buttons drawn again; the scan goes on in slices while the replay is open)
    const rec = G && G.rec(); if (!rec) return;
    if (rec !== A.rec) { A.rec = rec; A.i = 0; A.S = { id: 0 }; A.l = []; A.zat = new Map(); A.st = []; if (A.job) clearTimeout(A.job); A.job = 0; aSkrij(); }
    if (!A.job && A.i < rec.frames.length && G.replay()) A.job = setTimeout(aKos, 30);
  }
  function aKos() {
    A.job = 0; const rec = G && G.rec(); if (!rec || rec !== A.rec || !G.replay()) return;
    const t0 = performance.now(), F = rec.frames, T = G.track(); let i = A.i;
    try { while (i < F.length && performance.now() - t0 < 6) { const j = Math.min(F.length, i + Math.max(4, Math.round(400 / rec.n))); zaznaj(rec, T, G.recW, A.S, A.l, i, j); i = j; } }
    catch (e) { i = F.length; zapis('napaka', 'zaznaj: ' + (e && e.message), ''); }
    A.i = i;
    if (i < F.length) A.job = setTimeout(aKos, 16); else { A.l.sort((a, b) => a.t - b.t); flags(); }
  }
  function samodejne() {   // the tool's own flags of this recording, by time (the scan's and the log's hitches), not thrown away
    if (!G || !A.rec || A.rec !== G.rec()) return [];
    const pk = Math.max(0, A.rec.cars.findIndex(c => c.isPlayer)), F = A.rec.frames, t1 = F.length ? F[F.length - 1][0] : 0;   // (t1: a hitch no later than the recording, one just before the pause)
    for (const e of D.l.filter(e => e[REC] === rid(A.rec)).concat((A.rec.file && A.rec.file.dn) || [])) if (e.kind === 'zatik' && e.t != null && !A.zat.has(e)) {
      const t = Math.min(e.t, t1), was = A.st.find(f => f.kind === 'zatik' && Math.abs(f.t - t) < 0.05);   // (confirmed or thrown away when the recording was kept: so again)
      A.zat.set(e, { id: 'z' + A.zat.size, kind: 'zatik', t, k: pk, val: e.ms, opis: vejica(e.ms / 1000) + ' s pod 20 sličic/s (' + vejica(e.fps) + ' sličic/s)', st: was ? was.st : 'nov' });
    }
    return A.l.concat([...A.zat.values()]).filter(f => f.st !== 'ne').sort((a, b) => a.t - b.t);
  }
  const potrjene = () => samodejne().filter(f => f.st === 'ok');
  const avIme = (f) => { const c = A.rec && A.rec.cars[f.k]; return !c ? '' : c.isPlayer ? 'ti' : 'tekmec#' + f.k; };
  // what a flag of the tool's own is, over the replay: Potrdi / Zavrzi
  function aPokazi(f) {
    let el = $('nk-auto'); if (!el) { el = mk('div', 'nk-auto-dlg'); el.id = 'nk-auto'; const bot = $('replay-ui').querySelector('.rp-bot'); bot.insertBefore(el, bot.querySelector('.rp-line')); }   // (above the timeline: the picture clear)
    const c = A.rec && A.rec.cars[f.k];
    el.innerHTML = '<b>! ' + VRSTE[f.kind] + '</b><span>' + clock(f.t) + (c ? ' · ' + (c.isPlayer ? 'ti' : 'tekmec#' + f.k + ' (' + String(c.name || '').replace(/[<>&"]/g, '') + ')') : '') + ' · ' + f.opis + '</span>' +
      '<div>' + (f.st === 'ok' ? '<em>potrjena</em>' : '<button data-a="ok">Potrdi</button>') + '<button data-a="ne">Zavrzi</button><button data-a="x" aria-label="Zapri">&#10005;</button></div>';
    el.dataset.id = f.id;
    el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.dataset.a;
      if (a === 'ok') { f.st = 'ok'; G.toast('Potrjena: ' + VRSTE[f.kind] + ' (' + clock(f.t) + '). Je v Zastavicah in v poročilu.', 2200); }
      else if (a === 'ne') f.st = 'ne';
      if (a !== 'x') pzZbirka();   // (a recording of Zadnji posnetki keeps it)
      aSkrij(); G.ui(); };
  }
  function aSkrij() { const el = $('nk-auto'); if (el) el.remove(); }

  /* ---------------- the report: the text for the chat and the picture ---------------- */
  // the device: the phone's model (Chrome gives it on Android: SM-A256B is a Galaxy A25), else the system; the browser
  const MODELI = [[/^SM-S938/i, 'Galaxy S25 Ultra'], [/^SM-S936/i, 'Galaxy S25+'], [/^SM-S93[01]/i, 'Galaxy S25'], [/^SM-A256/i, 'Galaxy A25'], [/^SM-A266/i, 'Galaxy A26'], [/^SM-A356/i, 'Galaxy A35'], [/^SM-A556/i, 'Galaxy A55'], [/^SM-S928/i, 'Galaxy S24 Ultra'], [/^SM-S92[01]/i, 'Galaxy S24']];
  const DEV = { model: '', os: '', br: '' };
  function naprava() {
    const ua = navigator.userAgent || '', D = navigator.userAgentData;
    DEV.os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
    const m = /Edg\/(\d+)/.exec(ua) || /SamsungBrowser\/(\d+)/.exec(ua) || /Firefox\/(\d+)/.exec(ua) || /Chrome\/(\d+)/.exec(ua) || /Version\/(\d+).*Safari/.exec(ua);
    DEV.br = m ? ({ Edg: 'Edge', SamsungBrowser: 'Samsung Internet', Firefox: 'Firefox', Chrome: 'Chrome' }[m[0].split('/')[0]] || 'Safari') + ' ' + m[1] : '';
    const am = /Android [\d.]+; ([^;)]+)[;)]/.exec(ua); if (am && am[1] !== 'K') DEV.model = am[1].trim();
    try { if (D && D.getHighEntropyValues) D.getHighEntropyValues(['model']).then(v => { if (v && v.model) DEV.model = v.model; }, () => { }); } catch (_) { }
  }
  function devIme() {   // "Galaxy A25 (SM-A256B) · Chrome 141", "Windows · Edge 141"
    const k = DEV.model, nm = k && (MODELI.find(([re]) => re.test(k)) || [])[1];
    return [k ? (nm ? nm + ' (' + k + ')' : k) : DEV.os, DEV.br].filter(Boolean).join(' · ') || '?';
  }
  const devKoda = () => { const k = DEV.model, nm = k && (MODELI.find(([re]) => re.test(k)) || [])[1]; return ((nm || k || DEV.os || '?') + (DEV.br ? '/' + DEV.br : '')).replace(/\s+/g, '-'); };   // (Galaxy-A25/Chrome-141: one word on the text's first line)
  const p2 = (x) => String(x).padStart(2, '0');
  const datum = (d) => d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  const trenutkov = (n) => n + ' ' + (n % 100 === 1 ? 'trenutek' : n % 100 === 2 ? 'trenutka' : n % 100 === 3 || n % 100 === 4 ? 'trenutki' : 'trenutkov');
  // the player's car and how it did, from a recording's header (js/game.js rrpOf: cars[k] { m, pl, fin, ft, bust }): car: its name ('' where the game does not
  // know the model), fin: it reached the finish (the police's arrest: not), time: its time there in seconds (a race: the finish time; a time trial: the run;
  // qualifying: the lap), 0 where the header has none
  function igralecH(H) {
    const c = H && Array.isArray(H.cars) ? H.cars.find(x => x && x.pl) : null;
    if (!c) return { car: '', fin: 0, time: 0 };
    let car = ''; try { car = (G && G.carName && G.carName(c.m)) || ''; } catch (_) { }
    const fin = c.fin && !c.bust ? 1 : 0;
    return { car, fin, time: fin && c.ft > 0 ? +(+c.ft).toFixed(3) : 0 };
  }
  const cas = (t) => { const u = Math.max(0, Math.round(t * 1000)); return Math.floor(u / 60000) + ':' + p2(Math.floor(u / 1000) % 60) + '.' + String(u % 1000).padStart(3, '0'); };   // (1:23.456, as the game's clock)
  const zvokV = () => { const F = Z.rec && Z.rec.file, z = F ? F.zvok : zvok(); return typeof z === 'string' && z ? ' zvok=' + ena(z) : ''; };   // (an opened file: how the sound stood where it was driven)
  // everything the report says: the moments, the race's flags not marked (where the player was), the race, the device, the text's lines
  const ena = (t) => String(t).replace(/\s*\n\s*/g, ' / ');   // (a note in one line of the text: its lines joined by " / ")
  // the race's sound, always (Sfx.health), so that a phone without it says why: on or off in the settings, the state of the sound's context, its
  // sample rate and clock (its time, and how fast it went in the race: 1 as it should), the gains during the race (all/race/under the commentator), the
  // loudest at the way out / the last one there, how many times it was built anew and why, the last refusal, the stamp of js/sfx.js the page asked
  // for. In the report's text and in the recording's header (.rrp). A report without zvok= comes from an old js/sfx.js
  function zvok() {
    let h = null; try { h = Sfx.health(); } catch (_) { }
    if (!h) return '';
    return (h.on ? 'vklop' : 'izklopljen') + ',' + h.state + ',' + h.hz + 'Hz,ura=' + h.time + 's×' + (h.rate < 0 ? '?' : h.rate) + ',jakost=' + (h.out || '?') + ',vrh=' + h.top + '/' + (h.peak < 0 || h.peak !== h.peak ? '?' : h.peak) + ',obnovljen=' + h.rebuilt + (h.why ? '/' + h.why : '') + (h.err ? ',napaka=' + h.err : '') + ',sfx=' + verIgre('sfx');
  }
  function porocilo() {
    if (!Z.meta && G) { Z.meta = G.meta(); Z.map = G.map(); }
    const items = Z.items, meta = Z.meta || {}, d0 = Z.d0 || new Date();
    const done = pokrite(), zast = G ? G.flags().map((f, j) => ({ t: f.t, n: j + 1 })).filter(f => !done.has(f.n - 1)).map(f => Object.assign(f, G.where(f.t) || {})) : [];
    const w = items.length ? items[0].w : window.innerWidth, h = items.length ? items[0].h : window.innerHeight;
    const glava = 'RRA-NAPAKE v=' + (meta.ver || '?') + ' proga=' + (meta.track || '?') + ' način=' + (meta.mode || '?') + '/' + (meta.wx || '?') + ' naprava=' + (meta.dev || devKoda()) + ' ' + w + 'x' + h + (meta.file ? ' posnetek=' + meta.file.replace(/\s+/g, '_') : '') + zvokV();   // (an opened file: the device it was driven on)
    const vrstice = items.map(it => {
      const pre = '#' + it.n + ' ' + clock(it.t, 3) + ' K' + it.lap + ' s=' + it.s + 'm', car = it.car && it.car !== 'ti' ? ' avto=' + it.car : '';
      const l = (it.belezka && it.belezka.text ? [pre + ' beležka »' + ena(it.belezka.text) + '«' + car] : []).concat(it.zapisi.map(z => pre + ' ' + z.barva + ' »' + ena(z.text) + '«' + car + ' v_krogu=[' + (z.v || []).join(', ') + ']'));
      return l.length ? l : [pre + ' (brez zapisa)' + car];   // (a colour's note with what its loops circle; a moment kept before 4. 11. 2026: its notebook's note first, then its bubbles')
    });
    const zv = zast.map(f => '⚑' + f.n + ' ' + clock(f.t, 3) + ' K' + (f.lap || '?') + ' s=' + (f.s != null ? f.s : '?') + 'm (zastavica med dirko, ni označena)');
    // the tool's own flags confirmed (Potrdi): where the car of it was; the log: this race's notes and the visit's errors
    const av = potrjene().map((f, j) => Object.assign({ n: j + 1, f }, G ? G.where(f.t, f.k >= 0 ? f.k : null) || {} : {}));
    const avv = av.map(a => '!' + a.n + ' ' + clock(a.f.t, 3) + ' K' + (a.lap || '?') + ' s=' + (a.s != null ? a.s : '?') + 'm ' + a.f.kind + ' ' + avIme(a.f) + ' »' + a.f.opis + '« (samodejna zastavica)');
    const dn = dnevnik().map(dVrstica);
    const stamp = d0.getFullYear() + p2(d0.getMonth() + 1) + p2(d0.getDate()) + '-' + p2(d0.getHours()) + p2(d0.getMinutes());
    const ig = (() => { try { const r = G && G.rrp && G.rrp(); if (!r) return null; const x = igralecH(r.H), st = PZ.get(G.rec()); if (st && st.fin) x.fin = 1; return x; } catch (_) { return null; } })();   // (the player's car and how it did: kept with the picture, shown in the lists; a recording kept at the finish: over it)
    return { items, meta, zast, av, glava, vrstice, zv, avv, dn, w, h, d0, ig, ime: 'napake_' + (meta.track || 'proga') + '_' + stamp,
      text: [glava].concat(...vrstice, zv, avv, dn).join('\n') };
  }

  // the picture of the report: per sheet up to 3 moments (on their side a 2 x 2 grid with the field of the data and the map; upright 3 side
  // by side, the data and the map below), the text under them; the long side at most N.size px (Nastavitve: 1600 or 2400)
  const FONT = '"Segoe UI", Roboto, Arial, sans-serif', MONO = 'ui-monospace, Consolas, Menlo, monospace';
  function sestavi(R) {
    const per = 3, sheets = []; for (let i = 0; i < R.items.length; i += per) sheets.push(R.items.slice(i, i + per));
    if (!sheets.length) sheets.push([]);   // (only the race's flags: the data, the map and the text)
    return sheets.map((its, j) => list(R, its, j, sheets.length));
  }
  function list(R, its, j, nj) {
    const S = N.size, u = S / 1600, pad = Math.round(16 * u), cap = Math.round(40 * u), g2 = Math.round(6 * u);
    const land = its.length ? its[0].w >= its[0].h : true, asp = (it) => it.h / it.w;
    const cellH = (it, cw) => cw * asp(it) + cap + ((cw - 3 * g2) / 4) * asp(it);
    const W = S, boxes = []; let y = pad, panel = null;
    if (land) {
      const cw = (W - 3 * pad) / 2, m = its.length;
      if (m === 0) { panel = [pad, y, W - 2 * pad, Math.round(W * 0.34)]; y += panel[3] + pad; }
      else {
        const h1 = Math.max(...its.slice(0, 2).map(it => cellH(it, cw)));
        boxes.push([its[0], pad, y, cw]); if (m >= 2) boxes.push([its[1], 2 * pad + cw, y, cw]); else panel = [2 * pad + cw, y, cw, h1];
        y += h1 + pad;
        if (m === 2) { panel = [pad, y, W - 2 * pad, Math.round(cw * 0.5)]; y += panel[3] + pad; }
        if (m === 3) { const h2 = cellH(its[2], cw); boxes.push([its[2], pad, y, cw]); panel = [2 * pad + cw, y, cw, h2]; y += h2 + pad; }
      }
    } else {
      const m = its.length, cols = Math.max(2, m), cw = (W - (cols + 1) * pad) / cols, h1 = Math.max(...its.map(it => cellH(it, cw)));
      its.forEach((it, k) => boxes.push([it, pad + k * (cw + pad), y, cw]));
      if (m === 1) panel = [2 * pad + cw, y, cw, h1];
      y += h1 + pad;
      if (m !== 1) { panel = [pad, y, W - 2 * pad, Math.round(W * 0.26)]; y += panel[3] + pad; }
    }
    // the text under it: the first line, this sheet's moments, on the last sheet the race's flags not marked
    const fs = Math.round(19 * u), lh = Math.round(fs * 1.4), meas = mk('canvas').getContext('2d'); meas.font = fs + 'px ' + MONO;
    const raw = [R.glava + (nj > 1 ? '  (slika ' + (j + 1) + '/' + nj + ')' : '')].concat(...its.map(it => R.vrstice[it.n - 1] || []), j === nj - 1 ? R.zv.concat(R.avv, R.dn) : []);
    const lines = []; for (const l of raw) lines.push(...wrap(meas, l, W - 2 * pad - 2 * g2, '   '));
    const tH = lines.length * lh + 2 * g2, H = y + tH + pad;
    const k = Math.min(1, S / Math.max(W, H)), cv = mk('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const x = cv.getContext('2d'); x.scale(k, k);
    x.fillStyle = '#12161d'; x.fillRect(0, 0, W, H);
    for (const [it, bx, by, cw] of boxes) moment(x, it, bx, by, cw, cap, g2, u);
    if (panel) polje(x, R, its, panel, u, j, nj);
    x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(pad, y, W - 2 * pad, tH);
    x.fillStyle = '#e8edf3'; x.font = fs + 'px ' + MONO; x.textBaseline = 'top';
    lines.forEach((l, i) => x.fillText(l, pad + g2, y + g2 + i * lh + Math.round((lh - fs) / 2)));
    return cv;
  }
  function wrap(x, text, w, ind = '') {   // a line broken into lines no wider than w (at spaces; a word too long cut); ind: before each line after the first
    const out = []; let cur = '';
    for (const word of String(text).split(' ')) {
      const t = cur ? cur + ' ' + word : word;
      if (x.measureText(t).width <= w || !cur) cur = t; else { out.push(cur); cur = ind + word; }
      while (x.measureText(cur).width > w && cur.length > ind.length + 1) { let n = cur.length - 1; while (n > ind.length + 1 && x.measureText(cur.slice(0, n)).width > w) n--; out.push(cur.slice(0, n)); cur = ind + cur.slice(n); }
    }
    if (cur) out.push(cur); return out;
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  // a moment: its picture with the marks and the bubbles, the line under it (#n · time · lap · metres from the start), its motion in 4 pictures
  function moment(x, it, bx, by, cw, cap, g2, u) {
    const ih = cw * it.h / it.w;
    if (it.img) x.drawImage(it.img, bx, by, cw, ih); else { x.fillStyle = '#2a313c'; x.fillRect(bx, by, cw, ih); }
    x.save(); x.beginPath(); x.rect(bx, by, cw, ih); x.clip(); marks(x, it, bx, by, cw, ih); x.restore();
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2 * u; x.strokeRect(bx, by, cw, ih);
    x.textBaseline = 'middle'; x.font = '700 ' + Math.round(22 * u) + 'px ' + FONT; x.fillStyle = '#FFE14D';
    const line = '#' + it.n + '  ' + clock(it.t, 3) + ' · krog ' + it.lap + (it.laps > 1 ? '/' + it.laps : '') + ' · ' + it.s + ' m od štarta' + (it.car && it.car !== 'ti' ? ' · ' + it.car : '');
    x.fillText(fitTxt(x, line, cw), bx, by + ih + cap / 2);
    const tw = (cw - 3 * g2) / 4, th = tw * it.h / it.w, ty = by + ih + cap;
    GIB.forEach((d, i) => {
      const src = d ? it.gib && it.gib[i] : it.img, tx = bx + i * (tw + g2);
      if (src) x.drawImage(src, tx, ty, tw, th); else { x.fillStyle = '#2a313c'; x.fillRect(tx, ty, tw, th); }
      x.strokeStyle = d ? 'rgba(255,255,255,.25)' : '#FFE14D'; x.lineWidth = 2 * u; x.strokeRect(tx, ty, tw, th);
      const lb = d ? (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1).replace('.', ',') + ' s' : '0 s';
      x.font = '700 ' + Math.round(15 * u) + 'px ' + FONT; const lw = x.measureText(lb).width + 10 * u;
      x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(tx, ty + th - 22 * u, lw, 22 * u); x.fillStyle = '#fff'; x.fillText(lb, tx + 5 * u, ty + th - 11 * u);
    });
  }
  const fitTxt = (x, s, w) => { if (x.measureText(s).width <= w) return s; while (s.length > 3 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
  function marks(x, it, bx, by, bw, bh) {   // the marks as on the screen, in the picture's size
    const k = bw / it.w, w = clamp(Math.min(it.w, it.h) * 0.011, 3.5, 7) * k;
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const pass of [0, 1]) for (const s of it.strokes) {
      x.strokeStyle = x.fillStyle = pass ? BARVE[s.c][1] : 'rgba(0,0,0,.45)'; x.lineWidth = pass ? w : w + 3 * k;
      if (s.p.length < 2) { x.beginPath(); x.arc(bx + s.p[0][0] * bw, by + s.p[0][1] * bh, x.lineWidth / 2, 0, 2 * Math.PI); x.fill(); continue; }
      x.beginPath(); x.moveTo(bx + s.p[0][0] * bw, by + s.p[0][1] * bh); for (let i = 1; i < s.p.length; i++) x.lineTo(bx + s.p[i][0] * bw, by + s.p[i][1] * bh); x.stroke();
    }
    for (const z of it.zapisi) if (z.pos) {   // a moment kept before 4. 11. 2026: its bubbles, the colour's name on top, the note under it (as long as it is)
      const bw2 = Math.min(220, it.w * 0.46) * k, fs = 15 * k, hh = 19 * k, padx = 8 * k;
      x.font = '600 ' + fs + 'px ' + FONT; const ls = wrap(x, z.text || '…', bw2 - 2 * padx).slice(0, 8), bh2 = hh + ls.length * fs * 1.3 + 12 * k;
      const ax = clamp(bx + z.pos[0] * bw, bx, bx + bw - bw2), ay = clamp(by + z.pos[1] * bh, by, Math.max(by, by + bh - bh2));
      rr(x, ax, ay, bw2, bh2, 9 * k); x.fillStyle = 'rgba(12,16,24,.9)'; x.fill(); x.lineWidth = 2 * k; x.strokeStyle = BARVE[z.c][1]; x.stroke();
      x.save(); rr(x, ax, ay, bw2, bh2, 9 * k); x.clip(); x.fillStyle = BARVE[z.c][1]; x.fillRect(ax, ay, bw2, hh); x.restore();
      x.textBaseline = 'middle'; x.fillStyle = '#14181f'; x.font = '700 ' + 12 * k + 'px ' + FONT; x.fillText(z.barva, ax + padx, ay + hh / 2);
      x.fillStyle = '#fff'; x.font = '600 ' + fs + 'px ' + FONT; x.textBaseline = 'top'; ls.forEach((l, i) => x.fillText(l, ax + padx, ay + hh + 6 * k + i * fs * 1.3));
    }
    const nb = it.belezka; if (!nb) return;   // the notebook: by its right and bottom edges as on the screen, as tall as its note (its letters readable on the sheet)
    const fs = Math.max(nb.fs * k, bw / 64), hh = 1.3 * fs, pd = 0.6 * fs, ww = Math.min(0.5 * bw, Math.max(nb.r[2] * bw, 20 * fs));
    // its notes: a moment kept before 4. 11. 2026 one, white (belezka.text); now one a colour written in, each in its colour, the first at the
    // notebook's place and the others over it
    const notes = nb.text ? [{ text: nb.text, c: -1 }] : it.zapisi.filter(z => z.text);
    let bot = by + (nb.r[1] + nb.r[3]) * bh;
    for (const z of notes) {
      const col = z.c >= 0 ? BARVE[z.c][1] : null;
      x.font = '600 ' + fs + 'px ' + FONT; const ls = [].concat(...z.text.split('\n').map(l => wrap(x, l || ' ', ww - 2 * pd))).slice(0, 9), h2 = hh + ls.length * 1.3 * fs + 1.2 * pd;
      const ax = clamp(bx + (nb.r[0] + nb.r[2]) * bw - ww, bx, bx + bw - ww), ay = clamp(bot - h2, by, Math.max(by, by + bh - h2));
      rr(x, ax, ay, ww, h2, 0.6 * fs); x.fillStyle = 'rgba(12,16,24,.9)'; x.fill(); x.lineWidth = Math.max(1.5, 2 * k); x.strokeStyle = col || 'rgba(255,255,255,.75)'; x.stroke();
      if (col) { x.save(); rr(x, ax, ay, ww, h2, 0.6 * fs); x.clip(); x.fillStyle = col; x.fillRect(ax, ay, ww, hh); x.restore(); }   // (its head in its colour, as on the screen)
      x.textBaseline = 'middle'; x.fillStyle = col ? '#14181f' : 'rgba(255,255,255,.65)'; x.font = '700 ' + 0.8 * fs + 'px ' + FONT; x.fillText(col ? 'beležka · ' + BARVE[z.c][0] : 'beležka', ax + pd, ay + hh / 2 + (col ? 0 : 0.2 * pd));
      x.fillStyle = '#fff'; x.font = '600 ' + fs + 'px ' + FONT; x.textBaseline = 'top'; ls.forEach((l, i) => x.fillText(l, ax + pd, ay + hh + (col ? 0.3 * pd : 0) + i * 1.3 * fs));
      bot = ay - 0.5 * fs;
    }
  }
  // the field of the data (B): the track, the way it was raced and the weather, the version, the device, the screen, the date; the map
  // with the moments numbered (this sheet's bright) and the race's flags not marked (orange)
  function polje(x, R, its, [px, py, pw, ph], u, j, nj) {
    rr(x, px, py, pw, ph, 12 * u); x.fillStyle = 'rgba(255,255,255,.06)'; x.fill();
    const side = pw > 1.3 * ph, dw = side ? pw * 0.48 : pw, dh = side ? ph : Math.min(ph * 0.5, 300 * u), m = R.meta, pd = 16 * u;
    let ty = py + pd; const row = (txt, f, col) => { x.font = f; x.fillStyle = col; x.textBaseline = 'top'; for (const l of wrap(x, txt, dw - 2 * pd).slice(0, 2)) { x.fillText(l, px + pd, ty); ty += parseFloat(f.split(' ')[1]) * 1.3; } };
    row('ORODJE ZA NAPAKE' + (nj > 1 ? ' · SLIKA ' + (j + 1) + '/' + nj : ''), '800 ' + Math.round(16 * u) + 'px ' + FONT, '#FFE14D');
    row(m.name || m.track || '?', '700 ' + Math.round(28 * u) + 'px ' + FONT, '#fff'); ty += 4 * u;
    const f = '600 ' + Math.round(18 * u) + 'px ' + FONT, c = '#cfd6df';
    row('Način: ' + (m.mode || '?') + ' · vreme: ' + String(m.wx || '?').replace('dez', 'dež'), f, c);
    row('Različica: ' + (m.ver || '?'), f, c);
    row('Naprava: ' + devIme(), f, c);
    row('Zaslon: ' + R.w + ' × ' + R.h + ' · ' + datum(R.d0), f, c);
    row(trenutkov(R.items.length) + ' · zastavic iz dirke: ' + (G ? G.flags().length : 0) + (R.av.length ? ' · samodejnih: ' + R.av.length : ''), f, c);
    const mb = side ? [px + dw, py + pd, pw - dw - pd, ph - 2 * pd] : [px + pd, py + dh, pw - 2 * pd, ph - dh - pd];
    if (Z.map && mb[2] > 40 && mb[3] > 40) zemljevid(x, Z.map, R, its, mb, u);
  }
  function zemljevid(x, map, R, its, [mx, my, mw, mh], u) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b] of map.pts) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); }
    const m = 18 * u, k = Math.min((mw - 2 * m) / Math.max(1, x1 - x0), (mh - 2 * m) / Math.max(1, z1 - z0)), ox = mx + (mw - (x1 - x0) * k) / 2, oz = my + (mh - (z1 - z0) * k) / 2;
    const P = (a, b) => [ox + (a - x0) * k, oz + (b - z0) * k];
    x.lineJoin = x.lineCap = 'round';
    for (const [col, lw] of [['rgba(0,0,0,.6)', 8 * u], ['#ffffff', 3.5 * u]]) {
      x.beginPath(); map.pts.forEach(([a, b], i) => { const [q, r] = P(a, b); if (i) x.lineTo(q, r); else x.moveTo(q, r); }); if (!map.open) x.closePath(); x.strokeStyle = col; x.lineWidth = lw; x.stroke();
    }
    const [sx, sz] = P(map.start[0], map.start[1]); x.fillStyle = '#e63b2e'; x.fillRect(sx - 5 * u, sz - 5 * u, 10 * u, 10 * u);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const a of R.av) if (a.x != null) { const [q, r] = P(a.x, a.z); x.fillStyle = '#b8c0ca'; x.beginPath(); x.moveTo(q, r - 9 * u); x.lineTo(q + 8 * u, r + 6 * u); x.lineTo(q - 8 * u, r + 6 * u); x.closePath(); x.fill(); }   // (the tool's own, confirmed: grey)
    for (const f of R.zast) if (f.x != null) { const [q, r] = P(f.x, f.z); x.fillStyle = '#FF9500'; x.beginPath(); x.moveTo(q, r - 9 * u); x.lineTo(q + 8 * u, r + 6 * u); x.lineTo(q - 8 * u, r + 6 * u); x.closePath(); x.fill(); }
    for (const it of R.items) if (it.x != null) {
      const [q, r] = P(it.x, it.z), on = its.includes(it), rad = 13 * u;
      x.globalAlpha = on ? 1 : 0.45; x.beginPath(); x.arc(q, r, rad, 0, 2 * Math.PI); x.fillStyle = '#FFE14D'; x.fill(); x.lineWidth = 2 * u; x.strokeStyle = '#14181f'; x.stroke();
      x.fillStyle = '#14181f'; x.font = '800 ' + Math.round(15 * u) + 'px ' + FONT; x.fillText(String(it.n), q, r + u);
    }
    x.globalAlpha = 1; x.textAlign = 'left';
  }
  const blob = (cv, type, q) => new Promise((res) => { try { cv.toBlob((b) => res(b), type || 'image/png', q); } catch (_) { res(null); } });
  // the picture made (once for each version of the collection) and kept in the game: { id, name, date, track, n, flags, text, status, files: [{ name, blob, w, h }], thumb,
  // car, fin, time (the player's car; whether it reached the finish; its time there: where the game knew them) }
  let making = null;
  const verOf = () => Z.id + ':' + Z.items.length + ':' + (G ? G.flags().length : 0) + ':' + N.size + ':' + potrjene().length + ':' + D.n;   // (the collection as it is now; D.n: the log's notes so far)
  function pripravi() {
    const ver = verOf();
    if (Z.out && Z.out.ver === ver) return Promise.resolve(Z.out.rec);
    if (making && making.ver === ver) return making.p;
    const R = porocilo(), cvs = sestavi(R);
    const p = Promise.all(cvs.map(c => blob(c))).then(async (bs) => {
      if (bs.some(b => !b)) throw new Error('slika');
      const files = bs.map((b, i) => ({ name: R.ime + (cvs.length > 1 ? '_' + (i + 1) : '') + '.png', blob: b, w: cvs[i].width, h: cvs[i].height }));
      const rec = { id: Z.id || 'nk-' + R.d0.getTime(), name: R.ime, date: R.d0.getTime(), track: R.meta.track || '', n: R.items.length, flags: R.zast.length, text: R.text, status: 'neposlano', tname: R.meta.name || '', files, thumb: await blob(small(cvs[0], 320), 'image/jpeg', 0.8) };
      if (R.ig && R.ig.car) Object.assign(rec, { car: R.ig.car, fin: R.ig.fin, time: R.ig.time });
      if (Z.st0 && Z.st0 === ver) { const old = (await dbAll().catch(() => [])).find(o => o.id === rec.id); if (old) rec.status = stOf(old); }   // (a collection of Zadnji posnetki as it was kept: its state stays)
      Z.out = { ver, rec }; making = null;
      await dbPut(rec).catch(() => { });
      return rec;
    });
    making = { ver, p }; p.catch(() => { making = null; });
    return p;
  }

  /* ---------------- kept in the game (IndexedDB rra-napake: Zgodovina napak, the last 100 collections; the newest 20 with their pictures,
     the older ones with the small picture and the text only: nf, the pictures it had) ---------------- */
  const DB_N = 'rra-napake', DB_S = 'slike', DB_MAX = 100, DB_FULL = 20;
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((res, rej) => { try { const r = indexedDB.open(DB_N, 1); r.onupgradeneeded = () => r.result.createObjectStore(DB_S, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
    dbP.catch(() => { dbP = null; }); return dbP;
  }
  const dbDo = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction(DB_S, mode), s = t.objectStore(DB_S), out = fn(s); t.oncomplete = () => res(out && 'result' in out ? out.result : undefined); t.onerror = () => rej(t.error); }));
  const dbAll = () => dbDo('readonly', s => s.getAll()).then(l => (l || []).sort((a, b) => b.date - a.date));
  const dbDel = (id) => dbDo('readwrite', s => s.delete(id));
  const lite = (o) => { if (o.files && o.files.length) { o.nf = o.files.length; o.files = []; } return o; };   // (the pictures out, the small one and the text kept)
  async function dbPut(rec) {
    await dbDo('readwrite', s => s.put(rec));
    const l = await dbAll();
    for (const o of l.slice(DB_FULL, DB_MAX)) if (o.files && o.files.length) await dbDo('readwrite', s => s.put(lite(o)));
    for (const o of l.slice(DB_MAX)) await dbDel(o.id);
  }
  async function dbSet(id, f) { const l = await dbAll(), o = l.find(r => r.id === id); if (!o) return null; Object.assign(o, typeof f === 'function' ? f(o) : f); await dbDo('readwrite', s => s.put(o)); return o; }
  const dbSetMany = (l) => dbDo('readwrite', s => { for (const [id, f] of l) { const rq = s.get(id); rq.onsuccess = () => { if (rq.result) s.put(Object.assign(rq.result, f)); }; } });   // (l: [[id, fields] ...], in one transaction)
  // shared or copied for the chat: Poslano (a later state, Popravljeno or Zaprto, stays)
  const dbMark = (id) => dbSet(id, o => (stOf(o) === 'neposlano' ? { status: 'poslano' } : {}));

  /* ---------------- sharing: Deli zdaj (the phone's share sheet), Kopiraj sliko (a computer: Ctrl + V), Samo shrani sliko, Kopiraj besedilo ---------------- */
  const coarse = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } };
  const fileOf = (f) => (typeof File === 'function' ? new File([f.blob], f.name, { type: f.blob.type || 'image/png' }) : null);
  function canShare(files) { try { return !!(navigator.share && navigator.canShare && files.every(Boolean) && navigator.canShare({ files })); } catch (_) { return false; } }
  async function deli(recs) {   // 'share', 'abort', or 'no' (no share sheet here)
    const files = [].concat(...recs.map(r => r.files.map(fileOf))), text = recs.map(r => r.text).join('\n\n');
    if (!canShare(files)) return 'no';
    try { await navigator.share({ files, text, title: 'Napake · ' + recs.map(r => r.track).join(', ') }); return 'share'; }
    catch (e) { return e && e.name === 'AbortError' ? 'abort' : 'no'; }
  }
  function prenesi(blob, name) { const url = URL.createObjectURL(blob), a = mk('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000); }
  function shrani(rec) {   // the pictures to the downloads
    for (const f of rec.files) prenesi(f.blob, f.name);
    if (window.__game) window.__game.lastNapake = { names: rec.files.map(f => f.name), how: 'file' };   // (the tests)
  }
  async function kopirajSliko(f) {
    if (!(navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem === 'function')) return false;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': f.blob })]); return true; } catch (_) { return false; }
  }
  async function kopirajBesedilo(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (_) { }
    try { const ta = mk('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (_) { return false; }
  }
  const KJE = 'Telefon: Moje datoteke → Prenosi; računalnik (Edge): mapa Prenosi.';
  // what was done with the collection: shared or copied for the chat is Poslano; it stays in Zgodovina napak, without Obdrži tudi slike v
  // igri as the small picture and the text (hist: from Zgodovina napak, as it is)
  async function done(rec, how, hist) {
    Z.done = Z.out && Z.out.rec === rec ? Z.out.ver : Z.done;
    if (how === 'poslano') { if (stOf(rec) === 'neposlano') rec.status = 'poslano'; await dbMark(rec.id).catch(() => { }); }
    if (!N.keep && !hist) await dbSet(rec.id, lite).catch(() => { });
  }
  async function dejanje(a, rec, i, hist) {   // the choice's buttons (and Zgodovina napak's: hist); true: the choice may close
    if (a === 'deli') {
      const how = await deli([rec]);
      if (how === 'share') { await done(rec, 'poslano', hist); G.toast('Slika napak je poslana v meni Deli.', 2600); return true; }
      if (how === 'abort') return false;
      shrani(rec); await done(rec, 'shranjeno', hist); G.toast('Deljenje tu ne gre: slika je v Prenosih (' + rec.files[0].name + '). ' + KJE, 4600); return true;
    }
    if (a === 'shrani') { shrani(rec); await done(rec, 'shranjeno', hist); G.toast('Shranjeno v Prenose: ' + rec.files.map(f => f.name).join(', ') + '. ' + KJE, 4600); return true; }
    if (a === 'slika') {
      if (await kopirajSliko(rec.files[i])) { await done(rec, 'poslano', hist); G.toast('Slika ' + (rec.files.length > 1 ? (i + 1) + '/' + rec.files.length + ' ' : '') + 'je kopirana: v pogovoru pritisni Ctrl + V.', 3200); return rec.files.length === 1; }
      G.toast('Slike ni bilo mogoče kopirati: shrani jo.', 2600); return false;
    }
    if (a === 'besedilo') { G.toast(await kopirajBesedilo(rec.text) ? 'Besedilo je kopirano.' : 'Besedila ni bilo mogoče kopirati.', 2400); return false; }
    if (a === 'rrp') { await rrpShrani(); return false; }
    return false;
  }

  /* ---------------- the recording as a file (posnetek_<proga>_<LLLLMMDD-UUMM>.rrp): the race's recording kept or sent with the report, opened
     again in the game (Nastavitve orodja · Odpri posnetek: the replay, Označi, the tool's own flags as ever) or by Claude (tools/posnetek.mjs).
     Gzip (CompressionStream) of: RRP1, the header's length (4 bytes, little-endian), the header (JSON: the track, the way, the weather, the
     version, the device, the date, the cars, the race's moments, flags and log: js/game.js rrpOf), then the samples' Float32 numbers by
     number (the time of every sample, then the first car's x of every sample ...), each as the second difference of its bits from the
     samples before it (zigzag: small either way), in 4 planes of their bytes: so a smooth motion packs to under half of the raw size and
     reads back to the last bit ---------------- */
  const RRP = { mag: 'RRP1', fmt: 1, min: 40 };   // (min: the samples the replay needs)
  const zig = (d) => { const s = d | 0; return ((s << 1) ^ (s >> 31)) >>> 0; }, unzig = (z) => (z >>> 1) ^ -(z & 1);
  function rrpPrip(H, F) {   // (the packing set up: RRP1, the header, room for the numbers; each sample's numbers as their bits)
    const L = F[0].length, NF = F.length, N = L * NF, head = new TextEncoder().encode(JSON.stringify(Object.assign({}, H, { fmt: RRP.fmt, L, NF })));
    const off = (8 + head.length + 3) & ~3, out = new Uint8Array(off + 4 * N), U = F.map(f => new Uint32Array(f.buffer, f.byteOffset, L));
    for (let i = 0; i < 4; i++) out[i] = RRP.mag.charCodeAt(i);
    new DataView(out.buffer).setUint32(4, head.length, true); out.set(head, 8);
    return { L, NF, N, off, out, U };
  }
  function rrpStolpec(P, j) {   // (number j of every sample: its second difference, zigzag, into the 4 planes)
    const NF = P.NF, N = P.N, out = P.out, U = P.U; let v = P.off + j * NF;
    for (let i = 0; i < NF; i++, v++) {
      const a = U[i][j], e = i >= 2 ? zig(a - 2 * U[i - 1][j] + U[i - 2][j]) : i ? zig(a - U[i - 1][j]) : a;
      out[v] = e & 255; out[v + N] = (e >>> 8) & 255; out[v + 2 * N] = (e >>> 16) & 255; out[v + 3 * N] = e >>> 24;
    }
  }
  function rrpPack(H, F) { const P = rrpPrip(H, F); for (let j = 0; j < P.L; j++) rrpStolpec(P, j); return P.out; }
  // the same packing in slices of about 8 ms between the frames, none while a race is driven or a replay plays (Zadnji posnetki: pzPisi)
  async function rrpPackKos(H, F) {
    const P = rrpPrip(H, F); let j = 0;
    while (j < P.L) { await pocakaj(); const t0 = performance.now(); while (j < P.L && performance.now() - t0 < 8) rrpStolpec(P, j++); }
    return P.out;
  }
  function rrpUnpack(u) {
    if (u.length < 8 || String.fromCharCode(u[0], u[1], u[2], u[3]) !== RRP.mag) throw new Error('to ni posnetek igre');
    const hl = new DataView(u.buffer, u.byteOffset, u.byteLength).getUint32(4, true); let H = null;
    try { H = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + hl))); } catch (_) { throw new Error('glava posnetka je poškodovana'); }
    const L = H && H.L, NF = H && H.NF, N = L * NF, off = (8 + hl + 3) & ~3;
    if (!H || H.fmt !== RRP.fmt) throw new Error('posnetek je iz novejše različice igre');
    if (!(NF >= RRP.min && H.n >= 1 && H.w >= 1 && L === 1 + (H.n + 1) * H.w && Array.isArray(H.cars) && H.cars.length === H.n && typeof H.track === 'string' && u.length >= off + 4 * N)) throw new Error('posnetek je poškodovan');
    const F = [], U = []; for (let i = 0; i < NF; i++) { const f = new Float32Array(L); F.push(f); U.push(new Uint32Array(f.buffer)); }
    let v = off;
    for (let j = 0; j < L; j++) for (let i = 0; i < NF; i++, v++) {
      const e = (u[v] | (u[v + N] << 8) | (u[v + 2 * N] << 16) | (u[v + 3 * N] << 24)) >>> 0;
      U[i][j] = i >= 2 ? unzig(e) + 2 * U[i - 1][j] - U[i - 2][j] : i ? unzig(e) + U[i - 1][j] : e;   // (Uint32Array: modulo 2^32, as written)
    }
    for (let i = 1; i < NF; i++) if (!(F[i][0] >= F[i - 1][0])) throw new Error('posnetek je poškodovan');   // (the times rise: the replay's search)
    return { H, frames: F };
  }
  const gzip = (u, back) => new Response(new Blob([u]).stream().pipeThrough(back ? new DecompressionStream('gzip') : new CompressionStream('gzip'))).arrayBuffer().then(b => new Uint8Array(b));
  // a file's header: the recording's (js/game.js rrpOf), the device it was driven on, its date (ms), the log of its race
  function rrpGlava(rec, H, date) {
    const F = rec.file, dn = ((F && F.dn) || []).concat(D.l.filter(e => e[REC] === rid(rec)).map(e => { const o = Object.assign({}, e); delete o.old; return o; }));   // (the log of this race)
    return Object.assign(H, { dev: F ? F.dev : devKoda(), devIme: F ? F.devIme : devIme(), date, dn, zvok: F ? F.zvok : zvok() });   // (zvok: how the race's sound stood)
  }
  const stampOf = (d) => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes());
  const rrpIme = (track, d) => 'posnetek_' + (track || 'proga') + '_' + stampOf(d) + '.rrp';
  // the recording of the race (or of the file opened) as a file: { name, blob, raw (bytes before packing) }, or null without one
  async function rrpPisi() {
    const r = G && G.rrp && G.rec() && G.rrp(); if (!r) return null;
    const rec = G.rec(), F = rec.file, d = new Date(F && F.date ? F.date : Date.now()), H = rrpGlava(rec, r.H, d.getTime()), zb = zbGlava(zbOd(rec));
    if (zb) H.zbirka = zb;   // (the moments marked go with the file)
    const raw = rrpPack(H, r.frames), z = typeof CompressionStream === 'function' ? await gzip(raw) : raw;
    return { name: rrpIme(H.track, d), blob: new Blob([z], { type: 'application/octet-stream' }), raw: raw.length };
  }
  async function rrpBeri(blob) {
    let u = new Uint8Array(await blob.arrayBuffer());
    if (u[0] === 0x1f && u[1] === 0x8b) { if (typeof DecompressionStream !== 'function') throw new Error('ta brskalnik posnetka ne zna razpakirati'); try { u = await gzip(u, true); } catch (_) { throw new Error('posnetek je poškodovan'); } }
    return rrpUnpack(u);
  }
  // only the header of a recording (not its samples): the file is unpacked as far as the header goes; null where it cannot be read
  async function rrpGlavaIz(blob) {
    let rd = null;
    try {
      const b2 = new Uint8Array(await blob.slice(0, 2).arrayBuffer()); let st = blob.stream();
      if (b2[0] === 0x1f && b2[1] === 0x8b) { if (typeof DecompressionStream !== 'function') return null; st = st.pipeThrough(new DecompressionStream('gzip')); }
      rd = st.getReader(); let u = new Uint8Array(0);
      for (; ;) {
        const { value, done } = await rd.read();
        if (value && value.length) { const w = new Uint8Array(u.length + value.length); w.set(u); w.set(value, u.length); u = w; }
        if (u.length >= 8) {
          if (String.fromCharCode(u[0], u[1], u[2], u[3]) !== RRP.mag) return null;
          const hl = new DataView(u.buffer, u.byteOffset, u.byteLength).getUint32(4, true); if (hl > ((typeof Vnos !== 'undefined' && Vnos.MAXH) || 16777216)) return null;   // (a header over 16 MB: not one of the game's; a full input record fits, js/vnos.js)
          if (u.length >= 8 + hl) return JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + hl)));
        }
        if (done) return null;
      }
    } catch (_) { return null; }
    finally { if (rd) try { rd.cancel().catch(() => { }); } catch (_) { } }
  }
  const mb = (n) => vejica(n / 1048576) + ' MB';
  const velikost = (n) => (n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : mb(n));   // (Zadnji posnetki: 131 KB, 1,2 MB)
  async function rrpShrani() {
    if (!G || !G.rec() || G.rec().frames.length < RRP.min) { G && G.toast('Posnetka ni.', 2000); return null; }
    G.toast('Shranjujem posnetek …', 1500);
    let f = null; try { f = await rrpPisi(); } catch (_) { }
    if (!f) { G.toast('Posnetka ni bilo mogoče shraniti.', 2600); return null; }
    prenesi(f.blob, f.name);
    if (window.__game) window.__game.lastRrp = { name: f.name, bytes: f.blob.size, raw: f.raw };   // (the tests)
    G.toast('Posnetek je v Prenosih: ' + f.name + ' (' + mb(f.blob.size) + '). ' + KJE, 4600);
    return f;
  }
  // a file opened: its race's replay ('' once it is under way, else why not)
  async function rrpOdpri(blob, name) {
    if (!G || !G.open) return 'ni igre';
    let r = null; try { r = await rrpBeri(blob); } catch (e) { const why = (e && e.message) || 'napaka'; G.toast('Posnetka ni bilo mogoče odpreti: ' + why + '.', 3600); return why; }
    r.H.ime = name || '';
    const zb = zbIzGlave(r.H.zbirka, r.frames[r.frames.length - 1][0]); r.H.zbirka = zb;   // (the moments marked in the file, back on the timeline: pzVrni)
    return rrpPokazi(r, zb && { zb: Object.assign({ id: zb.items.length ? 'nk-f' + Date.now() : '' }, zb), H: r.H });   // (an id of its own: the same race's report in Zgodovina napak, with its pictures, stays)
  }
  // a recording read, opened (w: the moments marked in a file, { zb, H }; or one of Zadnji posnetki, { o, zb }, its record and collection: back at the replay's first sync, pzVrni).
  // A race under way before its finish asks first whether to keep it (izhod). '' once under way (or the question is up), else why not
  function rrpPokazi(r, w) {
    const go = () => {
      nZapri(); zapri(); zgZapri(); pzZapri(); pzWait = w || null;
      const why = G.open(r.H, r.frames);
      if (why) { pzWait = null; G.toast('Posnetka ni bilo mogoče odpreti: ' + why + '.', 3600); }
      else if (r.H.ver && r.H.ver !== '?' && r.H.ver !== 'lokalno' && r.H.ver !== verIgre()) G.toast('Posnetek je iz druge različice igre (' + r.H.ver + '): svet je lahko malo drugačen.', 3200);
      return why;
    };
    return izhod(go) ? '' : go();
  }
  // the game's version: js/game.js's stamp, which the publish step puts on the page (tools/stamp.js); a page without stamps (the repository's,
  // e.g. on a local server): 'lokalno' (a recording of such a game is of no known version: no warning when it is opened)
  const verIgre = (f = 'game') => { const e = document.querySelector('script[src^="js/' + f + '.js"]'), m = e && /[?&]v=(\w+)/.exec(e.getAttribute('src')); return m ? m[1] : 'lokalno'; };

  /* ---------------- Zadnji posnetki: the recordings of the last 10 races kept in the game (IndexedDB rra-posnetki), each with the collection
     marked on it, so that a race is opened and marked again later, one after another. A race whose player reached the finish is kept by
     itself (at its results; again when it is left, if it went on meanwhile); one left before that only when the player says Da to the
     question at leaving (Želiš shraniti to igro za kasnejšo analizo? Ne by default). A tap in the list opens the recording as a file is
     opened (rrpOpen) with its collection: its moments on the timeline again, Dodaj k zbirki goes on from them, its record (and Zgodovina
     napak) follows. The header and the samples are taken at once (the race may be left the next moment), packed later in slices of a few
     ms, never while a race is driven or a replay plays ---------------- */
  const PZ_DB = 'rra-posnetki', PZ_S = 'posnetki', PZ_MAX = 10;
  const PZ = new WeakMap();   // (a recording of the game kept: { id, date, fin, blob, nF (the samples in blob), nQ (the samples of the last write asked), o (its record as last written) })
  const PZ_ASK = new WeakMap();   // (the question at leaving answered for a recording: 'da' / 'ne')
  let pzQ = Promise.resolve(), pzWait = null, pzT = 0;   // (pzQ: the writes, one after another; pzWait: a recording of the list being opened)
  // a store of records by their id in IndexedDB, opened at its first use: (mode, fn) runs fn(store) in one transaction, its request's result
  // once done (Zadnji posnetki; js/najboljse.js: Najboljše vožnje)
  function shramba(ime, st) {
    let p = null;
    const db = () => {
      if (!p) { p = new Promise((res, rej) => { try { const r = indexedDB.open(ime, 1); r.onupgradeneeded = () => r.result.createObjectStore(st, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); p.catch(() => { p = null; }); }
      return p;
    };
    return (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction(st, mode), out = fn(t.objectStore(st)); t.oncomplete = () => res(out && 'result' in out ? out.result : undefined); t.onerror = t.onabort = () => rej(t.error || new Error('shranjevanje ni uspelo')); }));
  }
  const pzDo = shramba(PZ_DB, PZ_S);
  const pzAll = () => pzDo('readonly', s => s.getAll()).then(l => (l || []).sort((a, b) => b.date - a.date));
  const pzGet = (id) => pzDo('readonly', s => s.get(id));
  const pzDel = (id) => pzDo('readwrite', s => s.delete(id));
  const pzSet = (id, f) => pzDo('readwrite', s => { const rq = s.get(id); rq.onsuccess = () => { if (rq.result) s.put(Object.assign(rq.result, f)); }; });   // (fields of a record changed, in one transaction)
  async function pzPut(o) {   // (the newest PZ_MAX stay; the disk full: the oldest out, then again)
    for (let k = 0; ; k++) {
      try { await pzDo('readwrite', s => s.put(o)); break; }
      catch (e) { const l = (await pzAll().catch(() => [])).filter(x => x.id !== o.id); if (!(e && e.name === 'QuotaExceededError') || !l.length || k >= PZ_MAX) throw e; await pzDel(l[l.length - 1].id); }
    }
    for (const x of (await pzAll()).slice(PZ_MAX)) await pzDel(x.id);
  }
  // a slice of the work waits while a race is driven or a replay plays (js/game.js zaseden), then for the page's next turn; the page hidden
  // (the phone on another app, which may close it): on at once, nothing on the screen to keep smooth
  const pocakaj = () => new Promise((res) => { const f = () => (document.hidden ? res() : G && G.zaseden && G.zaseden() ? setTimeout(f, 400) : setTimeout(res, 0)); f(); });
  // the collection of a recording as it is now (its moments, the tool's own flags confirmed or thrown away), to keep with it
  const ZB_KEYS = ['n', 't', 'w', 'h', 'track', 'lap', 'laps', 's', 'k', 'car', 'cam', 'here', 'x', 'z', 'strokes', 'zapisi', 'belezka'];
  function zbSnap(rec) {
    if (Z.rec !== rec) return null;
    return { id: Z.id, d0: Z.d0 ? Z.d0.getTime() : 0, items: Z.items.slice(),
      as: A.rec === rec ? A.l.concat([...A.zat.values()]).filter(f => f.st !== 'nov').map(f => ({ kind: f.kind, k: f.k, t: f.t, val: f.val, opis: f.opis, st: f.st })) : null };
  }
  // the collection in a file's header (H.zbirka; an older game leaves it be, an older file has none): { d0, items, as } as in Zadnji posnetki, the
  // moments without their pictures; null with nothing marked. zbOd: the collection of a recording for its file (the one under way; else as kept or as its file had it)
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  function zbOd(rec) {
    const z = zbSnap(rec), st = PZ.get(rec), old = (st && st.o && st.o.zb) || (rec.file && rec.file.zbirka) || null;
    return z ? Object.assign(z, { as: z.as || (old && old.as) || [] }) : old;
  }
  function zbGlava(z) {
    const items = (z && z.items) || [], as = (z && z.as) || []; if (!items.length && !as.length) return null;
    return { d0: z.d0 || 0, as, items: items.map(it => { const o = {}; for (const k of ZB_KEYS) if (it[k] != null) o[k] = it[k];
      o.strokes = (it.strokes || []).map(s => Object.assign({}, s, { p: s.p.map(q => [r4(q[0]), r4(q[1])]) })); return o; }) };
  }
  // the same read from a file: anything may stand there, so only what the tool knows, each of its kind; null where there is none of it
  function zbIzGlave(z, end) {   // (end: the recording's last second, a moment after it is not in it)
    if (!z || typeof z !== 'object') return null;
    const num = (v, d) => (Number.isFinite(v) ? v : d), str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''), obj = (a) => (Array.isArray(a) ? a.filter(o => o && typeof o === 'object') : []), ba = (o) => Number.isInteger(o.c) && !!BARVE[o.c];
    const items = obj(z.items).filter(it => Number.isFinite(it.t) && it.t >= 0 && it.t <= end + 0.05).slice(0, 500).map((it, i) => {
      const b = it.belezka && typeof it.belezka === 'object' ? it.belezka : null, o = { n: i + 1, t: it.t, w: clamp(num(it.w, 640), 100, 8000), h: clamp(num(it.h, 360), 100, 8000), img: null, gib: [], track: str(it.track, 80), car: str(it.car, 80), cam: str(it.cam, 40), here: !!it.here,
        strokes: obj(it.strokes).filter(ba).map(s => ({ c: s.c, barva: BARVE[s.c][0], loop: !!s.loop, p: (Array.isArray(s.p) ? s.p : []).filter(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1])).map(q => [q[0], q[1]]) })).filter(s => s.p.length > 1),
        zapisi: obj(it.zapisi).filter(ba).map(q => ({ c: q.c, barva: BARVE[q.c][0], text: str(q.text, 4000), v: (Array.isArray(q.v) ? q.v : []).filter(v => typeof v === 'string').map(v => v.slice(0, 200)) })) };
      for (const k of ['lap', 'laps', 's', 'k', 'x', 'z']) if (Number.isFinite(it[k])) o[k] = it[k];
      o.belezka = b && Array.isArray(b.r) && b.r.length === 4 && b.r.every(Number.isFinite) ? { barvna: !!b.barvna, r: b.r.slice(), fs: clamp(num(b.fs, 15), 6, 60) } : null;
      if (o.belezka && str(b.text, 4000)) o.belezka.text = str(b.text, 4000);   // (a moment kept before 4. 11. 2026)
      return o;
    });
    const as = obj(z.as).filter(f => Object.prototype.hasOwnProperty.call(VRSTE, f.kind) && Number.isFinite(f.t) && (f.st === 'ok' || f.st === 'ne')).slice(0, 500)
      .map(f => ({ kind: f.kind, k: Number.isInteger(f.k) ? f.k : -1, t: f.t, val: num(f.val, 0), opis: str(f.opis, 200).replace(/[<>&"]/g, ''), st: f.st }));
    return items.length || as.length ? { d0: num(z.d0, 0), items, as } : null;
  }
  // a file with more in its header, its samples' bytes as they are (one of Zadnji posnetki: pzPrenesi)
  async function rrpDodaj(f, add) {
    let u = new Uint8Array(await f.arrayBuffer()); const gz = u[0] === 0x1f && u[1] === 0x8b; if (gz) u = await gzip(u, true);
    const hl = new DataView(u.buffer, u.byteOffset, u.byteLength).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + hl)));
    const head = new TextEncoder().encode(JSON.stringify(Object.assign(H, add))), a = (8 + hl + 3) & ~3, off = (8 + head.length + 3) & ~3, out = new Uint8Array(off + u.length - a);
    out.set(u.subarray(0, 4)); new DataView(out.buffer).setUint32(4, head.length, true); out.set(head, 8); out.set(u.subarray(a), off);
    return new Blob([gz ? await gzip(out) : out], { type: 'application/octet-stream' });
  }
  async function zbZapis(z, old) {   // (each picture as JPEG once: the moment keeps its blob)
    const items = [];
    for (const it of z.items) {
      if (!it.imgB && it.img && it.img.getContext) it.imgB = await blob(it.img, 'image/jpeg', 0.85);
      if (!it.gibB) it.gibB = await Promise.all((it.gib || []).map(g => (g && g.getContext ? blob(g, 'image/jpeg', 0.8) : null)));
      const o = { img: it.imgB || null, gib: it.gibB || [] }; for (const k of ZB_KEYS) if (it[k] !== undefined) o[k] = it[k];
      items.push(o);
    }
    return { id: z.id, d0: z.d0, items, as: z.as || (old && old.as) || [] };
  }
  const slikaIz = (b) => (b && typeof createImageBitmap === 'function' ? createImageBitmap(b).catch(() => null) : Promise.resolve(null));
  async function zbVrni(zb) {   // (a collection kept: its moments with their pictures again)
    if (!zb || !Array.isArray(zb.items)) return null;
    const items = await Promise.all(zb.items.map(async (o) => Object.assign({}, o, { img: await slikaIz(o.img), gib: await Promise.all((o.gib || []).map(slikaIz)), imgB: o.img || null, gibB: o.gib || [] })));
    return { id: zb.id || '', d0: zb.d0 || 0, items, as: Array.isArray(zb.as) ? zb.as : [] };
  }
  // a recording kept, or kept again (fin: its player reached the finish): its header, samples and collection taken now, written in turn
  function pzShrani(rec, fin) {
    const r = rec && G && G.rrp && G.rrp(); if (!r) return null;   // (js/game.js rrpOf: null under 40 samples)
    let st = PZ.get(rec); if (!st) { const d = Date.now(); st = { id: 'pz-' + d, date: d, fin: 0, blob: null, nF: 0, nQ: 0, o: null }; PZ.set(rec, st); }
    if (fin) st.fin = 1;
    const H = rrpGlava(rec, r.H, st.date), F = r.frames.slice(), z = zbSnap(rec); st.nQ = F.length;
    pzQ = pzQ.then(() => pzPisi(st, H, F, z)).catch((e) => { zapis('napaka', 'zadnji posnetki: ' + (e && e.message), ''); });
    return st;
  }
  function pzZbirka() {   // (the collection of a recording kept changed: a moment, a flag of the tool's own; its record follows a moment later)
    clearTimeout(pzT);
    pzT = setTimeout(() => { const rec = Z.rec, st = rec && PZ.get(rec); if (!st) return; const z = zbSnap(rec);
      pzQ = pzQ.then(() => pzPisi(st, null, null, z)).catch((e) => { zapis('napaka', 'zadnji posnetki: ' + (e && e.message), ''); }); }, 300);
  }
  async function pzPisi(st, H, F, z) {
    if (H && (!st.blob || st.nF !== F.length)) {   // (the samples packed again only when there are more of them)
      const raw = await rrpPackKos(H, F); await pocakaj();
      st.blob = new Blob([typeof CompressionStream === 'function' ? await gzip(raw) : raw], { type: 'application/octet-stream' }); st.nF = F.length;
    }
    if (H) { const pl = H.cars.findIndex(c => c.pl), ig = igralecH(H);
      st.o = Object.assign({}, st.o, { id: st.id, date: st.date, track: H.track, tname: H.name || H.track, mode: H.mode, wx: H.wx, laps: H.laps || 1, n: H.n, ver: H.ver, car: ig.car, time: ig.time,
        dur: +(F[F.length - 1][0] - F[0][0]).toFixed(2), pos: pl >= 0 && H.n > 1 && !H.tt ? (H.fin || []).indexOf(pl) + 1 : 0, name: rrpIme(H.track, new Date(st.date)) }); }
    if (!st.o || !st.blob) return;
    const zb = z ? await zbZapis(z, st.o.zb) : st.o.zb || null;
    st.o = Object.assign({}, st.o, { fin: st.fin, blob: st.blob, bytes: st.blob.size, zb });
    await pzPut(st.o);
    pzOsvezi();
  }
  // the lists show the player's car and time: a recording kept before they did gets both from its header (once; kept in its record)
  async function pzIgralec(o) {
    if (!o || o.car !== undefined || !o.blob) return o;
    const H = await rrpGlavaIz(o.blob), ig = H ? igralecH(H) : { car: '', fin: 0, time: 0 };
    o.car = ig.car; o.time = o.fin ? ig.time : 0;
    await pzSet(o.id, { car: o.car, time: o.time }).catch(() => { });
    return o;
  }
  const pzVsiI = async () => { const l = await pzAll(); await Promise.all(l.map(pzIgralec)); return l; };   // (all of Zadnji posnetki, newest first, each with its car and time)
  // the same for the lists of Zgodovina napak: null where the store does not answer in 3 s (the history's list never waits for it longer)
  function pzZaZg() {
    let t = 0;
    return Promise.race([pzVsiI().catch(() => null), new Promise((res) => { t = setTimeout(() => res(null), 3000); })]).then((l) => { clearTimeout(t); return l; });
  }
  const pzPoZbirki = (l, id) => (id && l.find(o => o.zb && o.zb.id === id)) || null;   // (the recording a collection was marked on, if it is still among them)
  // a collection's record: its player's car and result as kept, or (an older record) from its recording among Zadnji posnetki; null: nothing known
  function igZapisa(r, pz) {
    if (r.car !== undefined) return { car: r.car || '', fin: r.fin ? 1 : 0, time: r.fin ? r.time || 0 : 0 };
    const o = pzPoZbirki(pz || [], r.id);
    return o && o.car !== undefined ? { car: o.car || '', fin: o.fin ? 1 : 0, time: o.fin ? o.time || 0 : 0 } : null;
  }
  // js/game.js finishRace (a special mission over): the player reached the finish, the race's recording kept by itself
  function cilj() {
    const e = G && G.dirka && G.dirka(), rec = G && G.rec(); if (!N.on || !e || !e.fin || !rec) return;
    pzShrani(rec, 1);
  }
  // js/game.js toTitle, newRace: the race is left. Its recording kept is kept again if it went on since; one over the finish not yet kept: now
  function pusti() {
    const e = G && G.dirka && G.dirka(), rec = G && G.rec(); if (!e || !rec) return;
    const st = PZ.get(rec);
    if (st ? rec.frames.length !== st.nQ : e.fin && N.on) pzShrani(rec, e.fin);
  }
  // js/game.js: the player leaves a race (Glavni meni, Ponovi dirko, PONOVI IGRO … tapped; the pad). A race over the finish (a special
  // mission over) is left at once (pusti keeps it); one before its end asks first (Ne by default). true: the question is up, naprej() after
  // the answer (prej(): before it shows, the race paused)
  function izhod(naprej, prej) {
    if ($('nk-vpr')) return true;   // (asked already: that answer first)
    const e = G && G.dirka && G.dirka(), rec = G && G.rec();
    if (!N.on || !e || !rec || e.fin || PZ.get(rec) || PZ_ASK.get(rec) || rec.frames.length < RRP.min) return false;
    if (prej) prej();
    vprasaj(rec, naprej);
    return true;
  }
  function vprasaj(rec, naprej) {
    const el = mk('div', 'nk-dlg nk-vpr'); el.id = 'nk-vpr'; document.body.appendChild(el);
    el.innerHTML = '<div class="nk-box" role="alertdialog" aria-modal="true" aria-labelledby="nk-vpr-q"><h3 id="nk-vpr-q">Želiš shraniti to igro za kasnejšo analizo?</h3>' +
      '<p class="nk-hint">Igra ni prišla do cilja. Z Da gre med zadnjih ' + PZ_MAX + ' posnetkov (Nastavitve orodja → Zadnji posnetki): tam jo odpreš in označiš napake.</p>' +
      '<div class="nk-yn"><button data-v="da">Da</button><button data-v="ne">Ne</button></div></div>';
    const B = [...el.querySelectorAll('.nk-yn button')], da = () => B[0].classList.contains('sel');
    const izberi = (b) => { for (const x of B) x.classList.toggle('sel', x === b); try { b.focus({ preventScroll: true }); } catch (_) { } };
    const key = (e) => {   // (every key while it is up is its own, never the game's: P or Esc would let the race go on behind it)
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) odgovor(false); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) odgovor(da()); }
      else if (/^Arrow|^Tab$/.test(e.key)) { e.preventDefault(); izberi(da() ? B[1] : B[0]); }
    };
    const odgovor = (yes) => {
      if (!el.isConnected) return;
      el.remove(); window.removeEventListener('keydown', key, true);
      PZ_ASK.set(rec, yes ? 'da' : 'ne');
      const st = yes ? pzShrani(rec, 0) : null;   // (taken before the race is left)
      naprej();
      if (yes) G.toast(st ? 'Igra je shranjena med zadnje posnetke (Nastavitve orodja → Zadnji posnetki).' : 'Posnetka ni bilo mogoče shraniti.', 3200);
    };
    window.addEventListener('keydown', key, true);
    el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('.nk-yn button'); if (b) odgovor(b === B[0]); else izberi(da() ? B[0] : B[1]); });
    izberi(B[1]);   // (Ne marked by default)
  }
  function padKey(k) {   // js/game.js padFrame: the pad while the question is up (left / right choose, A or Start answer, B is Ne); true: taken
    const el = $('nk-vpr'); if (!el) return false;
    const B = [...el.querySelectorAll('.nk-yn button')], da = B[0].classList.contains('sel');
    if (k === 'a' || k === 'start') B[da ? 0 : 1].click();
    else if (k === 'b') B[1].click();
    else if (/^(left|right|up|down)$/.test(k)) { B[0].classList.toggle('sel', !da); B[1].classList.toggle('sel', da); B[da ? 1 : 0].focus(); }
    return true;
  }
  // the list: the newest first; a tap opens the recording, .rrp beside it to the downloads (for Claude), ✕ deletes it (a second tap in 3 s)
  const NACIN = { race: 'dirka', tt: 'kronometer', traffic: 'promet', police: 'policija', sola: 'šola' };
  const nacinOf = (m) => String(m || '?').split('+').map(w => NACIN[w] || w).join(' · ');
  const minSek = (t) => { const s = Math.max(0, Math.round(t || 0)); return Math.floor(s / 60) + ':' + p2(s % 60); };
  const krogov = (n) => n + ' ' + (n % 100 === 1 ? 'krog' : n % 100 === 2 ? 'kroga' : n % 100 === 3 || n % 100 === 4 ? 'krogi' : 'krogov');
  let pzUrls = [], pzDelId = '', pzDelT = 0, pzCilj = 0;   // (pzCilj: the list shows only the games that reached the finish; kept until the page is reloaded)
  // one entry of a list: the picture (a tap: larger), the text (a tap: opens the one), the state at the right. o: { a (the text's action), id, u (the picture),
  // big (the larger one, else u), cap (its caption), cls, lines [html], pill (html) }
  function vrstica(o) {
    const th = o.u ? '<button type="button" class="nk-th" data-nk-vec="' + esc(o.big || o.u) + '" data-cap="' + esc(o.cap || '') + '" aria-label="Večja slika"><img src="' + esc(o.u) + '" alt=""></button>' : '<span class="nk-th"><i></i></span>';
    return '<div class="nk-item' + (o.cls ? ' ' + o.cls : '') + '">' + th + '<button type="button" class="nk-bd" data-nk-d="' + o.a + '" data-id="' + esc(o.id) + '"><span class="nk-it">' + o.lines.join('') + '</span>' + (o.pill || '') + '</button></div>';
  }
  // the player's car and how it did, one line: KOLIBRI · 1:23.456 (over the finish: green), KOLIBRI · do cilja (its time not known), KOLIBRI · ni do cilja
  function avtoVrstica(car, fin, time) {
    return '<small class="nk-car">' + (car ? '<span>' + esc(car) + '</span> · ' : '') + '<span class="' + (fin ? 'nk-ok' : 'nk-no') + '">' + (fin ? (time > 0 ? cas(time) : 'do cilja') : 'ni do cilja') + '</span></small>';
  }
  // a picture larger, over the whole window: a tap on it, Esc, Enter or Zapri close it (every key while it is up is its own, never the game's or the panel's)
  function vec(src, cap) {
    vecZapri();
    const el = mk('div', 'nk-big'); el.id = 'nk-big'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Večja slika');
    el.innerHTML = '<img alt=""><div class="nk-big-c"></div><button type="button" class="nk-big-x">Zapri</button>';
    el.querySelector('img').src = src; el.querySelector('.nk-big-c').textContent = cap || '';
    el._prev = document.activeElement;
    el._key = (e) => { e.stopImmediatePropagation(); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) vecZapri(); } };
    window.addEventListener('keydown', el._key, true);
    el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); vecZapri(); });
    document.body.appendChild(el);
    try { el.querySelector('.nk-big-x').focus({ preventScroll: true }); } catch (_) { }
  }
  function vecZapri() {
    const el = $('nk-big'); if (!el) return;
    window.removeEventListener('keydown', el._key, true); el.remove();
    try { if (el._prev && el._prev.isConnected && el._prev.focus) el._prev.focus({ preventScroll: true }); } catch (_) { }   // (the key goes to the panel below again)
  }
  // a recording of the list to the downloads (for Claude: tools/posnetek.mjs)
  async function pzPrenesi(id) {
    const o = await pzGet(id).catch(() => null);
    if (!o || !o.blob) { G.toast('Tega posnetka ni več.', 2400); pzOsvezi(); return false; }
    const st = Z.rec && PZ.get(Z.rec), zb = zbGlava(st && st.id === id ? zbOd(Z.rec) : o.zb); let f = o.blob, brez = false;   // (the one open now: its collection as it is, the record follows a moment later)
    if (zb) try { f = await rrpDodaj(o.blob, { zbirka: zb }); } catch (_) { brez = true; }
    prenesi(f, o.name); if (window.__game) window.__game.lastRrp = { name: o.name, bytes: f.size };   // (the tests)
    G.toast('Posnetek je v Prenosih: ' + o.name + ' (' + mb(f.size) + ')' + (brez ? ', a brez označenih trenutkov. ' : '. ') + KJE, 4600);
    return true;
  }
  function zadnji() {   // the panel over everything: from the tool's settings, Zgodovina napak, after Končaj on one of its recordings
    pzZapri();
    const el = mk('div', 'nk-dlg nk-pz'); el.id = 'nk-pz'; document.body.appendChild(el);
    el.innerHTML = '<div class="nk-box"><h3>Zadnji posnetki</h3><p class="nk-sub">Tu so posnetki dirk za prenos (.rrp): zadnjih ' + PZ_MAX + ' iger. Dokončane (do cilja) se shranijo same, nedokončane, če ob izhodu izbereš Da. Dotik besedila odpre posnetek (Označi, Dodaj k zbirki, Deli), dotik slike jo poveča, .rrp shrani posnetek v Prenose.</p>' +
      '<div class="nk-pz-h"><span class="nk-pz-hn"></span><button type="button" class="nk-tgl' + (pzCilj ? ' sel' : '') + '" data-nk-d="cilj" aria-pressed="' + (pzCilj ? 'true' : 'false') + '">Samo do cilja</button></div>' +
      '<div class="nk-list"><span class="nk-hint">Nalagam …</span></div><div class="nk-end"><button data-nk-d="zg">Zgodovina napak</button><button data-nk-d="zapri">Zapri</button></div></div>';
    el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') pzZapri(); });
    el.addEventListener('click', async (e) => {
      e.stopPropagation(); if (e.target === el) { pzZapri(); return; }
      const b = e.target.closest('[data-nk-d]'); if (!b) return; e.preventDefault();
      const a = b.dataset.nkD, id = b.dataset.id || '';
      if (a === 'zapri') pzZapri();
      else if (a === 'zg') zgodovina();
      else if (a === 'cilj') { pzCilj = pzCilj ? 0 : 1; b.classList.toggle('sel', !!pzCilj); b.setAttribute('aria-pressed', pzCilj ? 'true' : 'false'); pzOsvezi(); }
      else if (a === 'odpri') await pzOdpri(id);
      else if (a === 'rrp') await pzPrenesi(id);
      else if (a === 'del') {
        if (pzDelId !== id || performance.now() - pzDelT > 3000) { pzDelId = id; pzDelT = performance.now(); b.textContent = 'Res?'; b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { b.innerHTML = '&#10005;'; b.classList.remove('warn'); } }, 3100); return; }
        pzDelId = ''; await pzDel(id).catch(() => { }); pzOsvezi();
      }
    });
    pzOsvezi();
  }
  async function pzOsvezi() {   // (the list, if open; the counts in the tool's settings, if open)
    const n = document.querySelector('#nk-set .nk-pz-n'), c = document.querySelector('#nk-set .nk-pz-c'), box = document.querySelector('#nk-pz .nk-list'); if (!n && !c && !box) return;
    let l = null; try { l = await pzVsiI(); } catch (_) { }
    const nc = l ? l.filter(o => o.fin).length : 0;
    if (n) n.textContent = l ? '(' + l.length + '/' + PZ_MAX + ')' : '';
    if (c) c.textContent = l && l.length ? 'do cilja: ' + nc : '';
    if (!box || !box.isConnected) return;
    for (const u of pzUrls) URL.revokeObjectURL(u); pzUrls = [];
    const hn = document.querySelector('#nk-pz .nk-pz-hn'); if (hn) hn.textContent = l && l.length ? 'Do cilja: ' + nc + ' od ' + l.length : '';
    if (!l) { box.innerHTML = '<span class="nk-hint">Shranjevanje v igri tu ne deluje.</span>'; return; }
    if (!l.length) { box.innerHTML = '<span class="nk-hint">Ni shranjenih posnetkov. Igra, ki pride do cilja, se shrani sama.</span>'; return; }
    const kaz = pzCilj ? l.filter(o => o.fin) : l;
    if (!kaz.length) { box.innerHTML = '<span class="nk-hint">Nobena shranjena igra ni prišla do cilja. Gumb Samo do cilja pokaže vse.</span>'; return; }
    box.innerHTML = kaz.map(o => {
      const its = (o.zb && o.zb.items) || [], b0 = its.length && its[0].img, u = b0 ? URL.createObjectURL(b0) : window.MENU && MENU.slika ? MENU.slika(encodeURIComponent(o.track), /dez/.test(o.wx || '')) : 'assets/tracks/' + encodeURIComponent(o.track) + (/dez/.test(o.wx || '') ? '-rain' : '') + '.webp';   // (the first moment's picture, else the track's of the menu)
      if (b0) pzUrls.push(u);
      const ime = o.tname || o.track, opis = datum(new Date(o.date)) + ' · ' + nacinOf(o.mode) + (o.laps > 1 ? ' · ' + krogov(o.laps) : '') + ' · ' + minSek(o.dur) + (o.pos ? ' · ' + o.pos + '. mesto' : '');
      return '<div class="nk-pzi">' + vrstica({ a: 'odpri', id: o.id, u, cap: ime + ' · ' + datum(new Date(o.date)) + (o.car ? ' · ' + o.car : '') + (o.fin ? (o.time > 0 ? ' · ' + cas(o.time) : ' · do cilja') : ' · ni do cilja'), cls: o.fin ? 'cilj' : '',
        lines: ['<b>' + esc(ime) + '</b>', avtoVrstica(o.car, o.fin, o.time), '<small>' + esc(opis) + '</small>', '<small>' + esc((its.length ? trenutkov(its.length) + ' · ' : '') + velikost(o.bytes || 0)) + '</small>'],
        pill: '<em class="nk-st ' + (o.fin ? 'st-cilj">Do cilja' : 'st-nedok">Nedokončana') + '</em>' }) +
        '<button type="button" class="nk-pzb" data-nk-d="rrp" data-id="' + esc(o.id) + '" aria-label="Shrani posnetek (.rrp)">.rrp</button><button type="button" class="nk-pzb nk-delb" data-nk-d="del" data-id="' + esc(o.id) + '" aria-label="Izbriši posnetek">&#10005;</button></div>';
    }).join('');
  }
  function pzZapri() { const el = $('nk-pz'); if (el) el.remove(); for (const u of pzUrls) URL.revokeObjectURL(u); pzUrls = []; }
  // a recording of the list opened: its replay, its collection back (pzVrni)
  async function pzOdpri(id) {
    if (!G || !G.open) return 'ni igre';
    const o = await pzGet(id).catch(() => null);
    if (!o || !o.blob) { G.toast('Tega posnetka ni več.', 2400); pzOsvezi(); return 'posnetka ni'; }
    let r = null; try { r = await rrpBeri(o.blob); } catch (e) { const why = (e && e.message) || 'napaka'; G.toast('Posnetka ni bilo mogoče odpreti: ' + why + '.', 3600); return why; }
    r.H.ime = o.name || ''; r.H.pz = o.id;
    return rrpPokazi(r, { o, zb: await zbVrni(o.zb).catch(() => null) });
  }
  // the replay of a recording of the list under way (sync: a new recording): kept again under its record, its collection as it was kept;
  // or of a file with moments marked in it: those, without their pictures
  function pzVrni(rec) {
    const w = pzWait; if (!w || !rec || !rec.file || (w.o ? rec.file.pz !== w.o.id : rec.file !== w.H)) return;
    pzWait = null;
    if (w.o) PZ.set(rec, { id: w.o.id, date: w.o.date, fin: w.o.fin ? 1 : 0, blob: w.o.blob, nF: rec.frames.length, nQ: rec.frames.length, o: Object.assign({}, w.o) });
    const z = w.zb; if (!z) return;
    Z.items = z.items; Z.id = z.id; Z.d0 = z.d0 ? new Date(z.d0) : null; Z.meta = G.meta(); Z.map = G.map();
    aIsci(); A.st = z.as;   // (the tool's own flags of it confirmed or thrown away: so again; the scan finds them as they were)
    z.as.forEach((f, i) => { if (f.kind !== 'zatik') A.l.push(Object.assign({}, f, { id: 'p' + (i + 1) })); });
    Z.st0 = Z.done = verOf();   // (as kept: Končaj does not offer it again unchanged, its state in Zgodovina napak stays)
  }

  /* ---------------- the choice: at the end of the replay (Nastavitve: Ob koncu) or with Deli in the replay ---------------- */
  function konec() {   // js/game.js replayEnd: the replay after the race is over
    if (!G) return;
    const rec = G.rec(); if (rec && rec.file && rec.file.pz) zadnji();   // (one of Zadnji posnetki: its list again, for the next one; the choice over it)
    if (!N.on) return;
    const R = Z.items.length || ((G.flags().length || potrjene().length) && Z.rec === G.rec()); if (!R) return;
    if (Z.done === verOf()) return;   // (as it was when last shared or saved: not again)
    if (N.end === 'ask') { izbira(); return; }
    pripravi().then(rec => dejanje(N.end === 'share' ? 'deli' : 'shrani', rec), () => G.toast('Slike napak ni bilo mogoče narediti.', 2600));
  }
  function izbira() {
    if (!G) return; zapri();
    if (!Z.items.length && !G.flags().length && !potrjene().length) return;
    const el = mk('div', 'nk-dlg'); el.id = 'nk-dlg'; document.body.appendChild(el);
    el.innerHTML = '<div class="nk-box"><h3>Zbirka napak</h3><p class="nk-sub"></p><div class="nk-prev"><span>Pripravljam sliko …</span></div><div class="nk-acts"></div>' +
      '<label class="nk-keep"><input type="checkbox"' + (N.keep ? ' checked' : '') + '> Obdrži tudi slike v igri</label><p class="nk-hint">Zapis ostane v Zgodovini napak; brez kljukice le z malo sliko in besedilom.</p>' +
      '<div class="nk-end"><button data-nk-d="zg">Zgodovina</button><button data-nk-d="zapri">Zapri</button></div></div>';
    const zast = Z.rec === G.rec() ? G.flags().length : 0;
    el.querySelector('.nk-sub').textContent = trenutkov(Z.items.length) + (zast ? ' · zastavic iz dirke: ' + zast : '');
    el.querySelector('.nk-keep input').addEventListener('change', (e) => { N.keep = e.target.checked ? 1 : 0; nSave(); });
    el.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === el) zapri(); });
    el.querySelector('[data-nk-d="zapri"]').addEventListener('click', (e) => { e.preventDefault(); zapri(); });
    el.querySelector('[data-nk-d="zg"]').addEventListener('click', (e) => { e.preventDefault(); zgodovina(); });
    el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') zapri(); });
    pripravi().then((rec) => {
      if (!el.isConnected) return;
      const url = URL.createObjectURL(rec.files[0].blob); el.dataset.url = url;
      el.querySelector('.nk-prev').innerHTML = '<img alt="Slika napak">'; el.querySelector('.nk-prev img').src = url;
      const B = [], nf = rec.files.length;
      if (!coarse()) rec.files.forEach((f, i) => B.push(['slika', 'Kopiraj sliko' + (nf > 1 ? ' ' + (i + 1) + '/' + nf : ''), i]));   // (a computer: the picture for Ctrl + V first)
      if (coarse() || canShare(rec.files.map(fileOf))) B.push(['deli', 'Deli zdaj', 0]);
      B.push(['shrani', 'Samo shrani sliko', 0], ['besedilo', 'Kopiraj besedilo', 0]);
      if (G.rec() && G.rec().frames.length >= RRP.min) B.push(['rrp', 'Shrani posnetek (.rrp)', 0]);   // (the race's recording beside the picture: for Claude, tools/posnetek.mjs)
      const acts = el.querySelector('.nk-acts');
      acts.innerHTML = B.map(([a, t, i], k) => '<button data-nk-d="' + a + '" data-i="' + i + '"' + (k ? '' : ' class="first"') + '>' + t + '</button>').join('');
      acts.addEventListener('click', async (e) => { const b = e.target.closest('[data-nk-d]'); if (!b) return; e.preventDefault(); if (await dejanje(b.dataset.nkD, rec, +b.dataset.i)) zapri(); });
    }, () => { if (el.isConnected) el.querySelector('.nk-prev').innerHTML = '<span>Slike ni bilo mogoče narediti.</span>'; });
  }
  function zapri() { const el = $('nk-dlg'); if (!el) return; if (el.dataset.url) URL.revokeObjectURL(el.dataset.url); el.remove(); }

  /* ---------------- Nastavitve · Orodje za napake (its own panel over the settings) ---------------- */
  const NK_KEY = 'tdgp-napake', NK_DEF = { on: 1, end: 'ask', flag: 'btn', size: 1600, keep: 1, dev: 0 };
  const N = Object.assign({}, NK_DEF);
  function nLoad() {
    try { const o = JSON.parse(localStorage.getItem(NK_KEY) || 'null'); if (!o || typeof o !== 'object') return;
      if (o.on === 0 || o.on === 1) N.on = o.on; if (o.keep === 0 || o.keep === 1) N.keep = o.keep; if (o.dev === 0 || o.dev === 1) N.dev = o.dev;
      if (['ask', 'share', 'save'].includes(o.end)) N.end = o.end; if (['btn', 'key', 'off'].includes(o.flag)) N.flag = o.flag; if (o.size === 1600 || o.size === 2400) N.size = o.size; } catch (_) { }
  }
  function nSave() { try { localStorage.setItem(NK_KEY, JSON.stringify(N)); } catch (_) { } apply(); }
  function apply() { const R = $('replay-ui'); if (R) R.classList.toggle('nk-off', !N.on); flBtn(); if (!N.on && M) close(); if (G && G.dev) G.dev(N.on && N.dev); if (G && G.replay()) G.ui(); }
  const NK_ROWS = [['on', 'Orodje', [[1, 'Vklop'], [0, 'Izklop']]], ['end', 'Ob koncu posnetka', [['ask', 'Vprašaj'], ['share', 'Deli'], ['save', 'Shrani']]],
    ['flag', 'Zastavica med dirko', [['btn', 'Gumb + tipka F'], ['key', 'Samo tipka'], ['off', 'Izklop']]], ['size', 'Velikost slike', [[1600, '1600 px'], [2400, '2400 px']]], ['dev', 'Prikaz za razvijalca', [[1, 'Vklop'], [0, 'Izklop']]]];
  let urls = [], rrpAsk = 0;
  const POVEZAVA = '<p class="nk-hint nk-pz-hint">Tu so slike napak z besedilom, ne posnetki dirk. Posnetke dirk za prenos (.rrp), tudi samo dokončane, najdeš v <button type="button" class="nk-lnk" data-nk-d="pz">Zadnjih posnetkih</button>.</p>';
  function nastavitve() {
    let el = $('nk-set'); if (el) el.remove();
    el = mk('div', 'nk-dlg nk-set'); el.id = 'nk-set'; document.body.appendChild(el);
    el.innerHTML = '<div class="nk-box"><h3>Orodje za napake</h3>' + NK_ROWS.map(([k, lbl, opts]) => '<div class="nk-row"><span>' + lbl + '</span><div class="nk-seg" data-k="' + k + '">' +
      opts.map(([v, t]) => '<button data-v="' + v + '"' + (N[k] === v ? ' class="sel"' : '') + '>' + t + '</button>').join('') + '</div></div>').join('') +
      '<p class="nk-hint">Zastavica med dirko: gumb ob pavzi, tipka F (Kontrole) ali Select na ploščku. V posnetku Označi, Dodaj k zbirki, nato Deli. Prikaz za razvijalca: tipka O.</p>' +
      '<div class="nk-row"><span>Dnevnik napak <small class="nk-dn-n"></small></span><span class="nk-dn-b"><button data-nk-d="dn-kop">Kopiraj</button><button data-nk-d="dn-del">Počisti</button></span></div><pre class="nk-dn"></pre>' +
      '<div class="nk-row"><span>Posnetek dirke <small>(.rrp)</small></span><span class="nk-dn-b"><button data-nk-d="rrp-shrani"' + (G && G.rec() && G.rec().frames.length >= RRP.min ? '' : ' disabled') + '>Shrani</button><button data-nk-d="rrp-odpri">Odpri …</button></span></div>' +
      '<input type="file" class="nk-rrp-in" hidden>' +   // (no accept: a phone's picker greys out a kind it does not know; rrpBeri checks the file)
      '<div class="nk-row"><span>Zadnji posnetki <small class="nk-pz-n"></small> <small class="nk-pz-c"></small></span><span class="nk-dn-b"><button data-nk-d="pz">Odpri</button></span></div>' +
      '<p class="nk-hint">Posnetki dirk za prenos (.rrp): zadnjih ' + PZ_MAX + ' iger; dokončane (do cilja) so zelene, z gumbom Samo do cilja ostanejo samo one.</p>' +
      '<div class="nk-row"><span>Zgodovina napak</span><span class="nk-dn-b"><button data-nk-d="vse">Deli vse neposlane</button><button data-nk-d="zg">Odpri</button></span></div>' + POVEZAVA +
      '<div class="nk-list"><span class="nk-hint">Nalagam …</span></div>' +
      '<div class="nk-end"><button data-nk-d="zapri">Zapri</button></div></div>';
    el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') nZapri(); });
    el.querySelector('.nk-rrp-in').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) rrpOdpri(f, f.name); });
    el.addEventListener('click', async (e) => {
      e.stopPropagation(); if (e.target === el) { nZapri(); return; }
      const sb = e.target.closest('.nk-seg button');
      if (sb) { e.preventDefault(); const k = sb.parentElement.dataset.k, v = k === 'on' || k === 'size' || k === 'dev' ? +sb.dataset.v : sb.dataset.v; N[k] = v; nSave(); for (const b of sb.parentElement.children) b.classList.toggle('sel', b === sb); return; }
      const b = e.target.closest('[data-nk-d]'); if (!b) return; e.preventDefault();
      const a = b.dataset.nkD; if (a === 'zapri') { nZapri(); return; }
      if (a === 'dn-kop') { G.toast(await kopirajBesedilo(D.l.map(dVrstica).join('\n') || '(dnevnik je prazen)') ? 'Dnevnik je kopiran.' : 'Dnevnika ni bilo mogoče kopirati.', 2200); return; }
      if (a === 'dn-del') { D.l = []; dSave(); dnPanel(); return; }
      if (a === 'rrp-shrani') { await rrpShrani(); return; }
      if (a === 'rrp-odpri') {   // (a race under way ends: a second tap within 3 s)
        if (G && G.kje() && !(G.rec() && G.rec().file) && performance.now() - rrpAsk > 3000) { rrpAsk = performance.now(); G.toast('Dirka se bo končala. Za odpiranje posnetka tapni še enkrat.', 3000); return; }
        rrpAsk = 0; el.querySelector('.nk-rrp-in').click(); return;
      }
      if (a === 'vse') { await vseNeposlane(); return; }
      if (a === 'pz') { zadnji(); return; }
      if (a === 'zg') zgodovina(b.dataset.id);
    });
    seznam(); dnPanel(); pzOsvezi();
  }
  function dnPanel() {   // (the log in the tool's settings: the newest first)
    const el = document.querySelector('#nk-set .nk-dn'), n = document.querySelector('#nk-set .nk-dn-n'); if (!el) return;
    n.textContent = '(' + D.l.length + ')'; el.textContent = D.l.length ? D.l.slice().reverse().map(dVrstica).join('\n') : 'Ni zapisov.';
  }
  function nZapri() { const el = $('nk-set'); if (el) el.remove(); for (const u of urls) URL.revokeObjectURL(u); urls = []; }
  // the list of Zgodovina napak (in the tool's settings and in its own panel): the newest first, a tap opens the one (data-nk-d="zg")
  const burl = (b, U) => { try { if (b && typeof b === 'object') { const u = URL.createObjectURL(b); U.push(u); return u; } } catch (_) { } return ''; };   // (a picture of a record as an address, kept to be let go of; '' where it is none)
  async function seznam(box, U) {
    box = box || document.querySelector('#nk-set .nk-list'); U = U || urls; if (!box) return [];
    let l = []; try { l = await dbAll(); } catch (_) { box.innerHTML = '<span class="nk-hint">Shranjevanje v igri tu ne deluje.</span>'; return []; }
    const pz = l.some(r => r.car === undefined) ? await pzZaZg() : null;   // (older records: their car and time from their recordings, where those are still kept)
    if (!box.isConnected) return l;
    for (const u of U) URL.revokeObjectURL(u); U.length = 0;
    if (!l.length) { box.innerHTML = '<span class="nk-hint">Ni shranjenih napak.</span>'; return l; }
    const mig = [];
    box.innerHTML = l.map(r => {
      const u = burl(r.thumb, U), big = burl(r.files && r.files[0] && r.files[0].blob, U) || u, ig = igZapisa(r, pz);
      if (ig && r.car === undefined) mig.push([r.id, { car: ig.car, fin: ig.fin, time: ig.time }]);   // (kept in the record too, in case its recording goes)
      return vrstica({ a: 'zg', id: r.id, u, big, cap: progaOf(r) + ' · ' + datum(new Date(r.date)), cls: ig && ig.fin ? 'cilj' : '',
        lines: ['<b>' + esc(progaOf(r)) + '</b>'].concat(ig ? [avtoVrstica(ig.car, ig.fin, ig.time)] : [], ['<small>' + opisOf(r) + '</small>']), pill: stPill(r) });
    }).join('');
    if (mig.length) dbSetMany(mig).catch(() => { });
    return l;
  }

  /* ---------------- Zgodovina napak: every collection kept (js: dbPut), its state; from the marking's bar, the choice and the tool's settings ---------------- */
  const STANJA = [['neposlano', 'Neposlano'], ['poslano', 'Poslano'], ['popravljeno', 'Popravljeno'], ['zaprto', 'Zaprto']];
  const stOf = (r) => (STANJA.some(s => s[0] === r.status) ? r.status : 'neposlano');
  const stPill = (r) => { const s = stOf(r); return '<em class="nk-st st-' + s + '">' + STANJA.find(x => x[0] === s)[1] + '</em>'; };
  const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const zastavic = (n) => n + ' ' + (n % 100 === 1 ? 'zastavica' : n % 100 === 2 ? 'zastavici' : n % 100 === 3 || n % 100 === 4 ? 'zastavice' : 'zastavic');
  const progaOf = (r) => r.tname || r.track || r.name;
  const nSlik = (r) => (r.files && r.files.length) || r.nf || 0;
  const opisOf = (r) => datum(new Date(r.date)) + ' · ' + trenutkov(r.n || 0) + ' · ' + zastavic(r.flags || 0) + (nSlik(r) > 1 ? ' · ' + nSlik(r) + ' slike' : '') + (r.files && r.files.length ? '' : ' · mala slika');
  // a record as the choice's buttons take it: its pictures, or (older, pictures out) the small one
  const zgRec = (r) => (r.files && r.files.length ? r : Object.assign({}, r, { files: r.thumb ? [{ name: r.name + '_mala.jpg', blob: r.thumb, w: 320, h: 0 }] : [] }));
  async function vseNeposlane() {
    const un = (await dbAll().catch(() => [])).filter(r => stOf(r) === 'neposlano').map(zgRec).filter(r => r.files.length);
    if (!un.length) { G.toast('Neposlanih napak ni.', 2000); return; }
    const how = await deli(un);
    if (how === 'share') { for (const r of un) await dbMark(r.id).catch(() => { }); G.toast('Poslano: ' + un.length + '.', 2200); }
    else if (how === 'no') { for (const r of un) shrani(r); G.toast('Deljenje tu ne gre: slike so v Prenosih. ' + KJE, 4200); }
    zgOsvezi();
  }
  const VSEPOS = 'Označi vse kot poslane';
  async function vsePoslane(b) {   // the unsent marked sent by hand (sent some other way: a screenshot pasted in the chat); asks first: a second tap within 3 s
    const un = (await dbAll().catch(() => [])).filter(r => stOf(r) === 'neposlano');
    if (!un.length) { G.toast('Neposlanih napak ni.', 2000); return; }
    if (performance.now() - zgVse > 3000) { zgVse = performance.now(); b.textContent = 'Res? Neposlanih: ' + un.length + ' → Poslano'; b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { b.textContent = VSEPOS; b.classList.remove('warn'); } }, 3100); return; }
    zgVse = 0; await dbDo('readwrite', st => { for (const o of un) { o.status = 'poslano'; st.put(o); } }).catch(() => { });
    G.toast('Označeno kot poslano: ' + un.length + '.', 2200); zgOsvezi();
  }
  let zgUrls = [], zgId = '', zgDel = 0, zgVse = 0;
  function zgodovina(id) {   // the panel over everything (the replay, the choice, the settings): the list, or the one record (id)
    zgZapri();
    const el = mk('div', 'nk-dlg nk-zg'); el.id = 'nk-zg'; document.body.appendChild(el);
    el.innerHTML = '<div class="nk-box"><h3>Zgodovina napak</h3><div class="nk-zg-in"><span class="nk-hint">Nalagam …</span></div><div class="nk-end"><button data-nk-d="pz">Zadnji posnetki</button><button data-nk-d="zapri">Zapri</button></div></div>';
    el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') zgZapri(); });
    el.addEventListener('click', async (e) => {
      e.stopPropagation(); if (e.target === el) { zgZapri(); return; }
      const b = e.target.closest('[data-nk-d]'); if (!b) return; e.preventDefault();
      const a = b.dataset.nkD;
      if (a === 'zapri') { zgZapri(); return; }
      if (a === 'pz') { zadnji(); return; }
      if (a === 'zg') { zgEna(b.dataset.id); return; }
      if (a === 'nazaj') { zgSeznam(); return; }
      if (a === 'vse') { await vseNeposlane(); return; }
      if (a === 'vsepos') { await vsePoslane(b); return; }
      if (a === 'pzodpri') { await pzOdpri(b.dataset.id); return; }
      if (a === 'pzrrp') { await pzPrenesi(b.dataset.id); return; }
      const r = (await dbAll().catch(() => [])).find(o => o.id === zgId); if (!r) { zgSeznam(); return; }
      if (a === 'st') { await dbSet(r.id, { status: b.dataset.v }).catch(() => { }); zgOsvezi(); return; }
      if (a === 'del') {   // (a second tap within 3 s)
        if (performance.now() - zgDel > 3000) { zgDel = performance.now(); b.textContent = 'Res izbriši?'; b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { b.textContent = 'Izbriši'; b.classList.remove('warn'); } }, 3100); return; }
        zgDel = 0; await dbDel(r.id).catch(() => { }); zgSeznam(); seznam(); return;
      }
      await dejanje(a, zgRec(r), +b.dataset.i || 0, true); zgOsvezi();
    });
    if (id) zgEna(id); else zgSeznam();
  }
  const zgIn = () => document.querySelector('#nk-zg .nk-zg-in');
  async function zgSeznam() {
    const box = zgIn(); if (!box) return; zgId = '';
    box.innerHTML = '<div class="nk-row"><span class="nk-zg-n">Shranjene zbirke</span><button data-nk-d="vse">Deli vse neposlane</button><button data-nk-d="vsepos" class="nk-delb">' + VSEPOS + '</button></div>' + POVEZAVA + '<div class="nk-list"><span class="nk-hint">Nalagam …</span></div>' +
      '<p class="nk-hint">Stanje: Neposlano → Poslano (samodejno ob Deli ali Kopiraj sliko; če si sliko poslal drugače, ročno v zapisu ali z »' + VSEPOS + '«) → Popravljeno (ko Claude javi popravek) → Zaprto (po preizkusu). Dotik odpre zapis.</p>';
    const l = await seznam(box.querySelector('.nk-list'), zgUrls), n = box.querySelector('.nk-zg-n');
    if (n) n.textContent = 'Shranjene zbirke (' + l.length + ')';
  }
  async function zgEna(id) {
    const box = zgIn(); if (!box) return;
    const r = (await dbAll().catch(() => [])).find(o => o.id === id); if (!r) { zgSeznam(); return; }
    if (!box.isConnected) return;
    zgId = r.id; zgDel = 0; for (const u of zgUrls) URL.revokeObjectURL(u); zgUrls = [];
    const R = zgRec(r), nf = Array.isArray(r.files) ? r.files.length : 0, u = burl(R.files[0] && R.files[0].blob, zgUrls), ig = igZapisa(r, null);   // (an older record may lack any of its parts: files, thumb, car)
    const B = [];
    if (!coarse() && nf) r.files.forEach((x, i) => B.push(['slika', 'Kopiraj sliko' + (nf > 1 ? ' ' + (i + 1) + '/' + nf : ''), i]));
    if (R.files.length && (coarse() || canShare(R.files.map(fileOf)))) B.push(['deli', 'Deli', 0]);
    if (R.files.length) B.push(['shrani', nf ? 'Shrani sliko' : 'Shrani malo sliko', 0]);
    B.push(['besedilo', 'Kopiraj besedilo', 0]);
    box.innerHTML = '<button data-nk-d="nazaj" class="nk-back">&#8592; Vse zbirke</button>' +
      '<p class="nk-sub"><b>' + esc(progaOf(r)) + '</b> · ' + opisOf(r) + '</p><div class="nk-car-l">' + (ig ? avtoVrstica(ig.car, ig.fin, ig.time) : '') + '</div>' +
      '<div class="nk-prev">' + (u ? '<button type="button" class="nk-prev-b" data-nk-vec="' + esc(u) + '" data-cap="' + esc(progaOf(r) + ' · ' + datum(new Date(r.date)) + (nf > 1 ? ' · slika 1/' + nf : nf ? '' : ' · mala slika')) + '" aria-label="Večja slika"><img alt="Slika napak" src="' + esc(u) + '"></button>' : '<span>Slike ni.</span>') + '</div>' +
      '<div class="nk-pzl"></div>' +
      '<div class="nk-sts">' + STANJA.map(([v, t]) => '<button data-nk-d="st" data-v="' + v + '" class="st-' + v + (stOf(r) === v ? ' sel' : '') + '">' + t + '</button>').join('') + '</div>' +
      '<pre class="nk-txt"></pre><div class="nk-acts">' + B.map(([a, t, i]) => '<button data-nk-d="' + a + '" data-i="' + i + '">' + t + '</button>').join('') + '<button data-nk-d="del" class="nk-delb">Izbriši</button></div>';
    box.querySelector('.nk-txt').textContent = r.text || '';
    // its recording, if it is still among Zadnji posnetki (the collection was marked on it): Odpri posnetek marks and edits it again, .rrp to the downloads
    pzZaZg().then((pz) => {
      const el = box.querySelector('.nk-pzl'); if (zgId !== r.id || !el || !el.isConnected) return;
      const po = pz && pzPoZbirki(pz, r.id), ig2 = pz && igZapisa(r, pz), car = box.querySelector('.nk-car-l');
      if (car && ig2 && !car.innerHTML) car.innerHTML = avtoVrstica(ig2.car, ig2.fin, ig2.time);   // (an older record: its car and time from its recording)
      if (pz && ig2 && r.car === undefined) dbSetMany([[r.id, { car: ig2.car, fin: ig2.fin, time: ig2.time }]]).catch(() => { });
      el.className = 'nk-pzl' + (po ? ' ima' : '');
      el.innerHTML = !pz ? '' : po ? '<span class="nk-pzl-t">Posnetek te dirke je med zadnjimi posnetki:</span><button type="button" data-nk-d="pzodpri" data-id="' + esc(po.id) + '">Odpri posnetek</button><button type="button" data-nk-d="pzrrp" data-id="' + esc(po.id) + '">Shrani .rrp</button>'
        : '<span class="nk-pzl-t">Posnetka te dirke ni (več) med zadnjimi posnetki.</span>';
    });
  }
  function zgOsvezi() { if (zgId) zgEna(zgId); else zgSeznam(); seznam(); }   // (and the settings' list, if open)
  function zgZapri() { const el = $('nk-zg'); if (el) el.remove(); for (const u of zgUrls) URL.revokeObjectURL(u); zgUrls = []; zgId = ''; }

  return { init, open, close, sync, dirka, flag, tocke, konec, izbira, nastavitve, pripravi, zgodovina, shranjene: () => dbAll(),
    okvir, dev, zaznaj, porocilo: () => porocilo().text, zg: { put: dbPut, MAX: DB_MAX, FULL: DB_FULL },   // (zg: the tests, Zgodovina napak's bounds)
    // Zadnji posnetki (js/game.js: cilj at the finish, pusti when a race is left, izhod before the player leaves one, padKey while it asks);
    // pz: the tests (vsi: the records, newest first; cakaj: the writes asked so far done; put: a record in, the newest MAX kept; igralec: the player's car and result of a
    // header; cas: a time as the lists show it)
    cilj, pusti, izhod, padKey, zadnji, pz: { vsi: () => pzAll(), odpri: pzOdpri, put: pzPut, MAX: PZ_MAX, cakaj: () => pzQ, igralec: igralecH, cas },
    // the recording as a file (the tests, tools/posnetek.mjs): write, read, open; pojdi: the replay to t (k the car followed, cam), slika: its picture
    // (js/najboljse.js, Najboljše vožnje: shramba, the store; packKos, the packing in slices; gzip (back: unpacked); pocakaj, a slice's wait;
    // prenesi, a file to the downloads; canShare, coarse, the share sheet; stamp, a date as in the files' names)
    shramba, pocakaj, prenesi, canShare, coarse,
    rrp: { pisi: rrpPisi, beri: rrpBeri, odpri: rrpOdpri, shrani: rrpShrani, pack: rrpPack, unpack: rrpUnpack, packKos: rrpPackKos, gzip, stamp: stampOf,
      pojdi: (t, k, cam) => { if (!G || !G.replay()) return false; G.view(k == null ? -1 : k, cam); G.seek(t); return true; },
      kje: (t, k) => (G ? G.where(t, k) : null),
      slika: (max) => { const c = G && G.replay() && G.shot(max || 1280); return c ? c.toDataURL('image/png') : null; } },
    get dnevnik() { return D.l.map(e => Object.assign({}, e, { tukaj: !!(e[REC] && G && e[REC] === rid(G.rec())) })); },   // (tukaj: of this race's recording)
    get samodejne() { return samodejne().map(f => ({ id: f.id, kind: f.kind, t: f.t, k: f.k, val: f.val, opis: f.opis, st: f.st })); },
    get iskanje() { return { i: A.i, n: A.rec ? A.rec.frames.length : 0, done: !!A.rec && A.i >= A.rec.frames.length }; },
    get on() { return !!M; },
    get zbirka() { return Z.items; },
    get nast() { return Object.assign({}, N); },
    get barve() { return BARVE.map(b => b.slice()); },
    get stanje() {   // (the tests)
      return { on: !!M, tool: M ? M.tool : null, col: M ? M.col : -1, strokes: M ? M.strokes.map(s => ({ c: s.c, loop: s.loop, n: s.p.length })) : [], hist: M ? M.hist.length : 0, notes: M ? Object.assign({}, M.notes) : {},
        belezka: (() => { const n = $('nk-note'), ta = belTa(); if (!n) return null; const r = n.getBoundingClientRect(), h = n.querySelector('.nk-note-h');
          return { text: ta.value, focus: document.activeElement === ta, vis: getComputedStyle(n).display !== 'none', x: r.left, y: r.top, w: r.width, h: r.height, fs: parseFloat(getComputedStyle(ta).fontSize),
            c: n.dataset.c != null ? +n.dataset.c : -1, barva: n.querySelector('.nk-note-c').textContent, rob: getComputedStyle(n).borderTopColor, glava: getComputedStyle(h).backgroundColor,
            pike: [...n.querySelectorAll('.nk-dots i')].map(i => +i.dataset.c) }; })(),
        bubbles: [...document.querySelectorAll('.nk-bub')].length,
        zbirka: Z.items.map(it => ({ n: it.n, t: it.t, lap: it.lap, s: it.s, img: it.img ? [it.img.width, it.img.height] : null, gib: (it.gib || []).map(g => g ? [g.width, g.height] : null), strokes: it.strokes.length, zapisi: it.zapisi.map(z => z.barva + ': ' + z.text), v: it.zapisi.map(z => z.v), bel: it.belezka && it.belezka.text || '', barvna: !!(it.belezka && it.belezka.barvna) })),
        tocke: tocke(), auto: $('nk-auto') ? $('nk-auto').innerText : null, slika: Z.out ? { files: Z.out.rec.files.map(f => ({ name: f.name, w: f.w, h: f.h, bytes: f.blob.size })), text: Z.out.rec.text, status: Z.out.rec.status } : null,
        dlg: (() => { const d = $('nk-dlg'); return d ? [...d.querySelectorAll('.nk-acts button')].map(b => b.textContent) : null; })(),
        zg: (() => { const d = $('nk-zg'); return d ? { id: zgId, items: [...d.querySelectorAll('.nk-item')].map(e => e.innerText.replace(/\s+/g, ' ').trim()), st: (d.querySelector('.nk-sts .sel') || {}).textContent || null,
          acts: [...d.querySelectorAll('.nk-acts button')].map(b => b.textContent), text: (d.querySelector('.nk-txt') || {}).textContent || null,
          car: (d.querySelector('.nk-car-l') || {}).innerText || null, pzl: [...d.querySelectorAll('.nk-pzl button')].map(b => b.textContent) } : null; })(),
        big: (() => { const d = $('nk-big'); return d ? { src: d.querySelector('img').src, cap: d.querySelector('.nk-big-c').textContent, w: d.getBoundingClientRect().width, h: d.getBoundingClientRect().height } : null; })(),
        vpr: (() => { const d = $('nk-vpr'); return d ? { q: d.querySelector('h3').textContent, b: [...d.querySelectorAll('.nk-yn button')].map(b => b.textContent + (b.classList.contains('sel') ? '*' : '')), fokus: d.contains(document.activeElement) ? document.activeElement.textContent : null } : null; })(),
        pz: (() => { const d = $('nk-pz'); return d ? [...d.querySelectorAll('.nk-pzi .nk-item')].map(e => e.innerText.replace(/\s+/g, ' ').trim()) : null; })() };
    } };
})();
