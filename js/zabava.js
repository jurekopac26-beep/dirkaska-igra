/* =========================================================================
   ZABAVA — the novelties that make the game more interesting (docs/zabava.md): the elimination race, rivals who remember, the coach, the challenges by the road, the pursuit. Each one is a file of its own in js/zabava/
   (Zabava.add); the game has only short hooks (ZB in js/game.js, next to the special missions' MS).
   ========================================================================= */
const Zabava = (function () {
  'use strict';
  const F = [];   // the novelties, in the order they were added
  let G = null;   // the game's bridge (init: ZbBridge in js/game.js)
  let R = null, C = null;   // the race now and its context (newRace: md, on, tt, quali, chal, cr, school, nv, mis, career)
  const tr = (s, ...a) => (typeof Lang !== 'undefined' && Lang.tr ? Lang.tr(s, ...a) : String(s).replace(/\{(\d+)\}/g, (m, i) => (a[i] != null ? a[i] : m)));   // (no Lang: Node's tests, the Slovenian with its slots filled)
  const el = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);   // (an element of the page; none in Node's tests)
  const dec = (v) => (typeof Lang !== 'undefined' && Lang.dec ? Lang.dec(v) : String(v));   // (a decimal number: 0,42 / 0.42)
  const ord = (n) => (typeof Lang !== 'undefined' && Lang.ord ? Lang.ord(n) : n + '.');   // (a place: 3. / 3rd)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // a test may switch the novelties on: window.__zabava = true (all) or { izzivi: 1, ... } (those), or zabava=1 in the address
  function forced(key) {
    const w = typeof window !== 'undefined' ? window.__zabava : null;
    if (w === true || w === 1) return true;
    if (w && typeof w === 'object') return !!w[key];
    return typeof location !== 'undefined' && /[?&]zabava=1(&|$)/.test(location.search || '');
  }
  // automated tests (the quick entry's test mode, a browser driven by a tool) keep the game as the other tests know it: the races,
  // the pictures and the load they compare stay the same; the novelties' own tests switch them on (forced)
  function auto() {
    if (G && G.repro && G.repro()) return true;
    return typeof navigator !== 'undefined' && !!navigator.webdriver;
  }
  // a novelty on? key: its own name; set: the setting that switches it (Nastavitve: 1 on, 0 off)
  function on(key, set) {
    if (forced(key)) return true;
    if (auto()) return false;
    return !set || !G || !G.S || G.S[set] !== 0;
  }

  // the kept things: one entry in the browser (rra-zabava), a part per novelty
  let store = null;
  function load() {
    if (store) return store;
    try { const j = JSON.parse(localStorage.getItem('rra-zabava') || 'null'); store = j && typeof j === 'object' && !Array.isArray(j) ? j : {}; } catch (_) { store = {}; }
    return store;
  }
  function part(k) { const s = load(); if (!s[k] || typeof s[k] !== 'object') s[k] = {}; return s[k]; }
  function save() { try { localStorage.setItem('rra-zabava', JSON.stringify(load())); } catch (_) { } }

  // the results: one block under the head (#res-zb), filled by the novelties (resEnd), empty and hidden otherwise
  function resBox() {
    let el = document.getElementById('res-zb');
    if (!el) {
      const head = document.getElementById('res-head'); if (!head) return null;
      el = document.createElement('div'); el.id = 'res-zb'; el.className = 'zb-res off'; head.insertAdjacentElement('afterend', el);
    }
    return el;
  }
  function resClear() { const el = resBox(); if (el) { el.innerHTML = ''; el.classList.add('off'); } }
  function resAdd(html) { const el = resBox(); if (!el || !html) return; el.insertAdjacentHTML('beforeend', html); el.classList.remove('off'); }

  // the room online: one row Način, the race and the novelties' modes with a switch of their own (f.netMode: { label, fits(mp) }: the
  // elimination race, the pursuit). The host taps one (f.netSet; one at a time: netOne), a friend sees the host's while one is on (each
  // one's net.on, from its messages). A mode that does not fit the room (the pursuit: an open road with traffic, a private room) is not
  // offered; on the host's phone it goes off when the room changes so (another track, the championship)
  function modeRow(host, busy) {
    const mp = G && G.mp && G.mp(), ref = el('on-chrow'); if (!ref || !mp) return;
    const M = F.filter(f => f.netMode && f.net);
    if (host) for (const f of M) if (f.net.on && !f.netMode.fits(mp)) f.netSet(false);
    let row = el('zb-mode');
    if (!row) {
      row = document.createElement('div'); row.className = 'row'; row.id = 'zb-mode';
      row.innerHTML = '<span class="rlbl"></span><div class="seg"></div>';
      ref.insertAdjacentElement('afterend', row);
      row.addEventListener('click', (e) => {
        const b = e.target.closest('[data-zbm]'), P = G && G.mp(); if (!b || b.disabled || !P || P.role !== 'host') return;
        e.preventDefault(); e.stopPropagation();
        const L = F.filter(f => f.netMode && f.net), f = L.find(x => x.id === b.dataset.zbm);
        if (f) { if (!f.net.on) f.netSet(true); } else for (const x of L) if (x.net.on) x.netSet(false);
        api.room(true, !!P.setup);
      });
    }
    const cur = M.find(f => f.net.on), seg = row.querySelector('.seg'), O = [{ id: '', label: 'Dirka', ok: true }].concat(M.map(f => ({ id: f.id, label: f.netMode.label, ok: !!f.netMode.fits(mp) })));
    row.querySelector('.rlbl').textContent = tr('Način');
    const html = O.map(o => '<button type="button" data-zbm="' + o.id + '">' + esc(tr(o.label)) + '</button>').join('');
    if (seg.dataset.h !== html) { seg.innerHTML = html; seg.dataset.h = html; }
    for (const b of seg.querySelectorAll('[data-zbm]')) {
      const o = O.find(x => x.id === b.dataset.zbm) || O[0];
      b.classList.toggle('sel', o.id === (cur ? cur.id : '')); b.classList.toggle('off', !o.ok); b.disabled = !host || !!busy || !!mp.race;
    }
    row.classList.toggle('off', !host && !cur);
  }

  /* ---- the hooks the game calls (js/game.js) ---- */
  const each = (fn) => { for (const f of F) { try { fn(f); } catch (e) { if (typeof console !== 'undefined') console.error('zabava', f.id, e); } } };
  const api = {
    add(f) { F.push(f); if (G && f.init) f.init(G); return f; },
    init(bridge) { G = bridge; each(f => f.init && f.init(G)); },
    // the novelties' own modes a track has on top of its ways (L): the elimination race, the pursuit
    modes(d, L) { const out = []; each(f => { if (f.modes) for (const m of f.modes(d, L) || []) out.push(m); }); return out; },
    // the race's options over the game's own (a mode's field, laps, traffic ...); null: none
    opts(ctx) { let o = null; each(f => { const r = f.opts && f.opts(ctx); if (r) o = Object.assign(o || {}, r); }); return o; },
    made(race, ctx) { R = race; C = ctx || {}; each(f => f.made && f.made(race, C)); },
    begin(race, ctx) { R = race; C = ctx || C || {}; resClear(); each(f => f.begin && f.begin(race, C)); },
    step(dt) { if (R) each(f => f.step && f.step(R, dt)); },
    // the race over by a novelty's rule: { msg, cls, say } for the finish (the results after it, finishRace)
    over() { if (!R) return null; for (const f of F) { const o = f.over && f.over(R); if (o) return o; } return null; },
    // the timing tower: extra classes of a car's row; the word in place of a retired car's gap
    cls(c) { let s = ''; for (const f of F) if (f.cls) s += f.cls(c, R) || ''; return s; },
    rows(O) { const out = []; for (const f of F) if (f.rows) for (const i of f.rows(O, R) || []) out.push(i); return out; },
    outWord(c) { for (const f of F) { const w = f.outWord && f.outWord(c, R); if (w) return w; } return ''; },
    noPodium() { return F.some(f => f.noPodium && f.noPodium(R)); },
    // the results: a novelty that draws them itself (true), the head's words, the block under the head
    finish() { if (!R) return false; for (const f of F) if (f.finish && f.finish(R)) return true; return false; },
    resBase(info) { if (R) each(f => f.resBase && f.resBase(R, info)); },
    resEnd(kind, info) { if (R) each(f => { if (f.resEnd) resAdd(f.resEnd(R, kind, info || {})); }); },
    // online: a message of the novelties ({ t: 'zb', k }), the room (the row Način, then each novelty's own), the host's setup about to go to every phone
    net(m, from, host) { each(f => f.net && f.net(m, from, host, R)); },
    room(host, busy) { try { modeRow(host, busy); } catch (e) { if (typeof console !== 'undefined') console.error('zabava', 'room', e); } each(f => f.room && f.room(host, busy)); },
    netSetup(grid) { each(f => f.netSetup && f.netSetup(grid)); },   // (grid: the players of the race about to start, the host's order)
    // online: one novelty's mode in the room at a time: switching one on switches the others off
    netOne(f) { each(o => { if (o !== f && o.netOff) o.netOff(); }); },
    // online, the results: a mode with results of its own (the pursuit: the patrol, those who got away, those caught): { win, waiting, draw() }
    netRes() { if (!R) return null; for (const f of F) { const o = f.netRes && f.netRes(R); if (o) return o; } return null; },
    stop() { each(f => f.stop && f.stop(R)); R = null; },
    // for the novelties
    on, forced, auto, tr, ord, dec, esc, el, part, save, resAdd,
    get G() { return G; }, get race() { return R; }, get ctx() { return C; }, get list() { return F; },
  };
  return api;
})();
if (typeof window !== 'undefined') window.Zabava = Zabava;
if (typeof module !== 'undefined') module.exports = Zabava;
