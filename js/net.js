/* =========================================================================
   NET — a race with friends over the internet: up to four phones in a private room, up to 22 in a quick match
   ========================================================================= */
// The phones connect peer to peer (WebRTC, through the PeerJS library in js/vendor/). They find each other through the free
// public PeerJS server with a short room code; PeerJS also brings a relay (TURN) for networks where a direct connection is
// not possible. One reliable, ordered channel per friend carries small JSON messages. The phone that made the room (host)
// keeps the clock and is the hub: every friend is connected to it (a private room takes up to three, a quick match up to 21);
// the others measure the difference to its clock with pings, so that all can start the race at the same moment. The host
// passes on what the friends send each other (see game.js).
// Events for the game (onEvent(type, data, id)): 'code' (the host's room is ready; again when a lost server connection is back),
// 'wait' (quick match: a place is taken and others are waited for),
// 'open' (a friend is connected: its id), 'msg' (a message from a friend, its id), 'lost' (a friend's connection is gone: why, id),
// 'error' (no connection: a PeerJS error type or 'timeout'). The ids: the host is 'h' for its friends, they are 'g1'..'g3' for it
// ('g1'..'g21' in a quick match).
const Net = (function () {
  'use strict';
  const PREFIX = 'apex-racing-dirkaska-';   // (the public server is shared by everyone who uses PeerJS; the game's first name, kept)
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // room codes: 4 of these (no 0/O or 1/I to mix up)
  const SILENT = 10000;   // ms without a word from a friend (pings and answers every 2 s, also in the background; race states 20 times a second): gone
  const CUT = 6000;   // the same when the browser itself says that the line is down (ICE; a busy phone still answers there): sooner
  const DOWN = ['disconnected', 'failed', 'closed'];
  const SERVER_ERR = ['network', 'socket-closed', 'socket-error', 'server-error'];   // the connection to the PeerJS server (not to a friend) broke
  const ROOM = 4;   // a private room: the host and up to three friends
  const QROOM = 22;   // a quick match: the one who waits and up to 21 who come
  const qroom = () => Math.min(QROOM, Math.max(2, (window.__quickRoom | 0) || QROOM));   // (the tests: fewer)
  let peer = null, role = null, handler = null, code = '';
  const links = new Map();   // the connections: a friend's one to the host ('h'); the host's to its friends ('g1', 'g2', 'g3')
  let offset = 0, bestRtt = Infinity, synced = false, fixed = false, quietTill = 0, pongs = [], timers = [];
  let fails = 0, retryT = null, lastTry = -1e9;
  let quick = false, paired = false, waiting = false, waited = false, slot = 0, attempts = 0, qver = '', reopen = null;
  const QPLACES = 5;
  const RELOOK = 10000;   // ms alone on a place that is not the first: then the ones before it are asked again

  const opts = () => Object.assign({ debug: 0 }, window.__peerOpts || {});   // (the tests point it at their own server)
  const available = () => typeof window.Peer === 'function' && typeof window.RTCPeerConnection === 'function';
  const emit = (type, data, id) => { if (handler) { try { handler(type, data, id); } catch (e) { console.error(e); } } };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const now = () => performance.now() + offset;   // the host's clock, in ms
  const newCode = () => { let s = ''; for (let i = 0; i < 4; i++) s += ABC[(Math.random() * ABC.length) | 0]; return s; };
  const normCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const cap = () => (quick ? qroom() - 1 : ROOM - 1);   // the friends a host takes
  const openIds = () => [...links.values()].filter(L => L.opened && L.c.open).map(L => L.id);

  function sendTo(id, m) { const L = links.get(id); if (L && L.c.open) { try { L.c.send(m); } catch (_) { } } }
  function send(m) { for (const L of links.values()) if (L.opened && L.c.open) { try { L.c.send(m); } catch (_) { } } }   // (a friend: to the host; the host: to every friend)

  function attach(c, id) {
    const L = { id, c, opened: false, lastRx: 0, timers: [] }; links.set(id, L);
    const mine = () => links.get(id) === L;
    const lat = (fn, ms) => { L.timers.push(setTimeout(fn, ms)); }, ev = (fn, ms) => { L.timers.push(setInterval(fn, ms)); };
    c.on('open', () => {
      if (!mine()) return;   // (an older connection that was replaced)
      L.opened = true; L.lastRx = performance.now();
      if (quick && !paired && (role !== 'host' || openIds().length >= cap())) shut();   // (quick match: a full room gives its place up; the lines to the friends stay)
      emit('open', null, id);
      if (role === 'guest') {   // measure the host's clock: a burst now, then one ping every 2 s (it keeps the line alive too)
        for (let i = 0; i < 6; i++) lat(() => sendTo(id, { t: 'ping', a: performance.now() }), i * 120);
        ev(() => sendTo(id, { t: 'ping', a: performance.now() }), 2000);
      }
      // (the silence is counted on this phone's own ticks, one worth 2 s at most: a phone busy for 10 s itself, with a track's build or its first
      // frame, has the friend's words of that time still waiting to be read, and the tick can come before them: it hung up on a friend who was there)
      let was = performance.now(), mute = 0, rx = L.lastRx;
      ev(() => {
        const t = performance.now(); mute = L.lastRx === rx ? mute + Math.min(t - was, 2000) : 0; was = t; rx = L.lastRx;
        const pc = c.peerConnection, max = pc && DOWN.includes(pc.iceConnectionState) ? CUT : SILENT;
        if (mine() && c.open && t - L.lastRx > max && mute > max - 1500 && t > quietTill) lost(id, 'silent');
      }, 1000);
    });
    c.on('data', (m) => {
      if (!mine()) return;
      L.lastRx = performance.now();
      if (!m || typeof m !== 'object') return;
      if (m.t === 'full' && quick && role === 'guest') { const n = slot; unlink(id); paired = false; clearTimers(); scan(n + 1, 0); return; }   // (someone was quicker: the next place)
      if (m.t === 'ping') { if (typeof m.a === 'number') sendTo(id, { t: 'pong', a: m.a, h: performance.now() }); return; }
      if (m.t === 'pong') {   // the host's clock at the moment of the answer, half a round trip ago. Of the last 12 answers (~24 s) the one
        const t1 = performance.now(), rtt = t1 - m.a;   // with the shortest round trip counts: the least delayed (and the clocks may drift apart slowly)
        if (role !== 'guest' || typeof m.h !== 'number' || !(rtt >= 0 && rtt < 5000)) return;
        pongs.push({ rtt, off: m.h + rtt / 2 - t1 }); if (pongs.length > 12) pongs.shift();
        const best = pongs.reduce((a, b) => (b.rtt < a.rtt ? b : a));
        if (!fixed || !synced) offset = best.off;   // (during a race the clock stays as it was at the start)
        bestRtt = best.rtt; synced = true;
        return;
      }
      emit('msg', m, id);
    });
    const ended = (why) => {
      if (!mine()) return;
      if (quick && !L.opened) {   // (never connected: a waiting host just waits on; a guest tries the next place)
        unlink(id);
        if (role === 'guest') { clearTimers(); scan(slot + 1, 0); }
        return;
      }
      lost(id, why);
    };
    c.on('close', () => ended('close'));
    c.on('error', () => ended('error'));
  }
  function unlink(id) {
    const L = links.get(id); if (!L) return;
    links.delete(id); for (const t of L.timers) { clearTimeout(t); clearInterval(t); }
    try { L.c.close(); } catch (_) { }
  }
  // a friend's connection is gone (quiet: the game knows already, the friend said goodbye). The host's room stays open for someone new
  function lost(id, why, quiet) {
    unlink(id);
    if (!links.size) {
      clearTimers(); retryT = null;
      if (quick && role === 'host' && waiting && !paired && slot) { const p = peer; later(() => relook(p), RELOOK); }   // (alone again on a later place: the look back at the earlier ones went with the timers)
    }
    if (role === 'host' && !paired && peer && (peer.disconnected || peer.destroyed)) serverLost(peer, 'network');   // (its code back on the server)
    if (!quiet) emit('lost', why, id);
  }
  function clearTimers() { for (const t of timers) { clearTimeout(t); clearInterval(t); } timers = []; }

  // The host's connection to the PeerJS server broke (a network change, the app in the background, a server restart). The
  // room needs it only to be found, so while it is not full the host tries again with the same code (the server gives it
  // back to the same peer), at once when the network or the app is back, and gives up after about a minute. (PeerJS
  // reports the error first and then disconnects the peer, or destroys it if it never got in: then a new one, with a new code.)
  function serverLost(p, type) {
    if (peer !== p || role !== 'host' || retryT || paired || links.size >= cap()) return;
    if (performance.now() - lastTry > 30000) fails = 0;   // (a new outage, not the same one going on: count again)
    if (fails >= 7) { if (!openIds().length) later(() => emit('error', type), 0); return; }   // (not from inside the caller; with friends in the room it just stays as it is)
    retryT = later(() => retry(p), Math.min(10000, 800 * 2 ** fails));
  }
  function retry(p) {
    retryT = null; lastTry = performance.now();
    if (peer !== p || links.size >= cap()) return;
    fails++;
    if (p.destroyed) { if (!openIds().length) reopen(); }   // (a new peer is a new code: not with friends in the room)
    else if (p.disconnected) { try { p.reconnect(); } catch (_) { } later(() => { if (peer === p && serverUp(p)) fails = 0; }, 5000); }   // (back for a while: a later drop counts from the start)
  }
  const serverUp = (p) => !!(p.open || (p.socket && p.socket._socket && p.socket._socket.readyState === 1));   // (the server takes a known peer back without saying "open": its WebSocket is up)
  function kick() {   // the network or the app is back: try now
    if (role !== 'host' || paired || !peer || links.size >= cap() || !(peer.disconnected || peer.destroyed)) return;
    if (retryT) { clearTimeout(retryT); retryT = null; }
    retry(peer);
  }
  window.addEventListener('online', kick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  // make a room: a new code each time (another one if the code is taken)
  function host(onEvent) {
    close(); handler = onEvent; role = 'host'; offset = 0; synced = true; fixed = false; fails = 0; lastTry = -1e9; quick = false;
    reopen = () => openRoom(0);
    openRoom(0);
    later(() => { if (role === 'host' && !code) emit('error', 'network'); }, 30000);   // (no answer from the server at all)
  }
  function openRoom(tries) {
    const want = newCode();
    openHost(PREFIX + want, () => { code = want; emit('code', code); }, () => { if (tries < 5) openRoom(tries + 1); else emit('error', 'unavailable-id'); });
  }
  // register a peer under an id and wait for friends. taken: the id is in use by someone else (see the callers)
  function openHost(id, onOpen, taken) {
    const p = peer = new Peer(id, opts());
    p.on('open', () => { if (peer !== p) return; fails = 0; onOpen(); });
    p.on('connection', (c) => {
      if (peer !== p) return;
      for (const [k, L] of links) if (L.c.peer === c.peer) unlink(k);   // (a newer try of the same phone wins over one still connecting)
      if (quick && links.size >= cap()) for (const [k, L] of links) if (!L.opened) unlink(k);   // (quick match, the room full: a newer try wins over one still connecting)
      if (links.size >= cap() || (quick && paired)) { const full = () => { try { c.send({ t: 'full' }); } catch (_) { } }; c.on('open', () => { full(); setTimeout(() => c.close(), 15000); }); c.on('data', full); return; }   // (the room is full: told, then let go; it closes itself on the word. A busy phone may read it only seconds later: closed by the host only after 15 s, else it hears that the line broke. The word again to each of its hellos and pings: the first can be lost while the other side is still opening, as a hello can)
      let n = 1; while (links.has('g' + n)) n++;
      attach(c, 'g' + n);
      const L = links.get('g' + n); L.timers.push(setTimeout(() => { if (links.get(L.id) === L && !L.opened) unlink(L.id); }, 15000));   // (one that never opens does not keep a place)
    });
    p.on('disconnected', () => { if (peer === p) serverLost(p, 'network'); });
    p.on('error', (e) => {
      if (peer !== p) return;
      if (e.type === 'unavailable-id') { p.destroy(); taken(); return; }
      if (SERVER_ERR.includes(e.type)) { setTimeout(() => serverLost(p, e.type), 0); return; }   // (once PeerJS has disconnected or destroyed it)
      if (openIds().length) return;   // (the friends in the room do not need the server)
      if (e.type === 'peer-unavailable') return;   // (a friend who asked and is already gone: the room waits on; it sent the one who waits out with "there is no such room")
      emit('error', e.type);
    });
    return p;
  }

  // Quick match: no code, a room of up to 22. A few waiting places have fixed names on the public server (with the game's version
  // in them, so that different versions never meet). Whoever comes first takes the first free place and waits; whoever comes next
  // finds it taken (the server allows one peer per name) and connects to whoever is there. The place stays taken until the room is
  // full or its race starts (lock); then it is free again for the next room. A place whose owner is gone without a word does not
  // answer: after a few seconds the next place is tried. It may only have been busy, though (a slow phone building its menu), and then
  // each would wait in a room of its own for good: whoever is alone on a later place asks the earlier ones again every few seconds.
  function quickMatch(ver, onEvent) {
    close(); handler = onEvent; quick = true; paired = false; offset = 0; synced = true; fixed = false; fails = 0; lastTry = -1e9; attempts = 0; waited = false;
    qver = String(ver).replace(/[^A-Za-z0-9]/g, '');
    reopen = () => scan(0, 0);
    scan(0, 0);
    later(() => { if (quick && role === 'host' && !waiting && !waited) emit('error', 'network'); }, 30000);   // (no answer from the server at all)
  }
  const placeId = (n) => PREFIX + 'q' + qver + '-' + n;
  // (a try for the old peer goes with it: pending, it kept a server lost by the next one from being tried again, and the phone waited for good)
  function forget() { const p = peer; peer = null; for (const k of [...links.keys()]) unlink(k); waiting = false; if (retryT) { clearTimeout(retryT); retryT = null; } try { if (p) p.destroy(); } catch (_) { } }
  function scan(n, round) {   // try to take place n and wait there; if it is taken, go to its owner
    if (!quick) return;
    if (n >= QPLACES) { if (round < 1) scan(0, round + 1); else emit('error', 'busy'); return; }
    forget(); role = 'host'; slot = n; synced = true; offset = 0;
    const p = openHost(placeId(n), () => { if (!waiting) { waiting = waited = true; emit('wait'); if (n) later(() => relook(p), RELOOK); } }, () => meet(n, round));   // (once: the server says open again after a reconnect, with the room as it is)
  }
  function relook(p) {   // still alone on a later place: the earlier ones once more (with a friend here or on the way, or off the server: not now)
    if (!quick || paired || peer !== p) return;
    if (links.size || p.disconnected || p.destroyed) { later(() => relook(p), RELOOK); return; }
    attempts = 0; scan(0, 0);
  }
  function meet(n, round) {   // the place is taken: connect to the one who waits there
    if (!quick || ++attempts > 16) { if (quick) emit('error', 'busy'); return; }
    forget(); role = 'guest'; slot = n; bestRtt = Infinity; synced = false; pongs = [];
    const p = peer = new Peer(opts());
    const next = () => { if (peer === p && !openIds().length) scan(n + 1, round); };
    const answered = () => { const L = links.get('h'), pc = L && L.c.peerConnection; return !!(pc && pc.remoteDescription); };
    p.on('open', () => {   // (the 6 s are the owner's, not the server's. Whoever has answered is there: the line itself may take busy phones longer)
      if (peer !== p || links.size) return;
      attach(p.connect(placeId(n), { serialization: 'json', reliable: true }), 'h');
      later(() => { if (answered()) later(next, 12000); else next(); }, 6000);   // (nobody answers: the place is a leftover)
    });
    p.on('error', (e) => {
      if (peer !== p || openIds().length) return;
      if (e.type === 'peer-unavailable') { later(() => { if (peer === p) scan(n, round); }, 0); return; }   // (it just went: take the place)
      if (waited && SERVER_ERR.includes(e.type)) { later(() => { if (peer === p) scan(n, round); }, 0); return; }   // (the server is gone while asking again: wait on, as a host that lost it)
      emit('error', e.type);
    });
    later(() => { if (!links.size) next(); }, 15000);   // (no answer from the server)
  }
  // join a friend's room by its code
  function join(roomCode, onEvent) {
    close(); handler = onEvent; role = 'guest'; offset = 0; bestRtt = Infinity; synced = false; fixed = false; pongs = []; quick = false;
    code = normCode(roomCode);
    const p = peer = new Peer(opts());
    p.on('open', () => { if (peer === p && !links.size) attach(p.connect(PREFIX + code, { serialization: 'json', reliable: true }), 'h'); });   // (once: the server may say open again after a reconnect)
    p.on('error', (e) => { if (peer === p && !openIds().length) emit('error', e.type); });
    later(() => { if (peer === p && !openIds().length) emit('error', 'timeout'); }, 20000);
  }
  // leave: tell the friends, then close everything
  function close(bye) {
    if (bye) send({ t: 'bye' });
    const L = [...links.values()], p = peer;
    for (const x of L) for (const t of x.timers) { clearTimeout(t); clearInterval(t); }
    links.clear(); peer = null; role = null; handler = null; code = ''; quick = false; paired = false; waiting = false; clearTimers(); retryT = null;
    try { if (p && !p.disconnected) p.disconnect(); } catch (_) { }   // (the place / room code free on the server at once, even if this page is busy for seconds now; the friends' lines stay open for the 'bye')
    setTimeout(() => { for (const x of L) { try { x.c.close(); } catch (_) { } } try { if (p) p.destroy(); } catch (_) { } }, bye ? 300 : 0);
  }
  // quick match: the room takes nobody more (full, or its race starts); the place on the server is free for the next room
  function shut() {
    paired = true;
    if (role === 'host' && peer) { if (retryT) { clearTimeout(retryT); retryT = null; } try { peer.disconnect(); } catch (_) { } }
  }
  function lock() { if (quick && role === 'host' && !paired) shut(); }
  // a state that is soon old (a car's, 10-20 times a second): not sent to a friend whose line is behind (the next one is newer)
  function sendFresh(id, m) {
    const L = links.get(id); if (!L || !L.c.open) return false;
    const dc = L.c.dataChannel; if (L.c.bufferSize > 0 || (dc && dc.bufferedAmount > 96 * 1024)) return false;
    try { L.c.send(m); return true; } catch (_) { return false; }
  }
  // the host: let this friend go (they said goodbye), keep the room
  function drop(id) { if (id && links.has(id)) lost(id, 'bye', true); }
  // a long job ahead (loading a track: a phone may not answer for seconds): nobody counts as gone before ms have passed (0: as usual again)
  function hold(ms) { quietTill = performance.now() + ms; }
  // during a race the clock does not move (the best ping may change; the start and the finish must be on the same clock)
  function fixClock(on) { fixed = !!on; }

  return {
    available, host, quickMatch, join, close, drop, hold, fixClock, lock, send, sendTo, sendFresh, now, normCode,
    get role() { return role; }, get code() { return code; }, get open() { return openIds().length > 0; }, get ids() { return openIds(); },
    get synced() { return synced; }, get rtt() { return bestRtt; }, get room() { return quick ? qroom() : ROOM; }, get locked() { return quick && paired; },
  };
})();
