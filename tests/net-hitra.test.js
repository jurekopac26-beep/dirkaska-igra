// Quick match (js/net.js) without a browser: a PeerJS server of our own in this file, a clock moved by hand, several phones.
// Two who tap at the same moment and one of them is busy for some seconds; a leftover place; nobody else there; the server gone for a while.
// A line that takes long after the owner has answered; one who asks and is gone before the answer.
//   node tests/net-hitra.test.js
'use strict';
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'net.js'), 'utf8');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the clock: timers in order, moved by run()
let clock = 0, seq = 0; const jobs = new Map();
const at = (fn, ms, every, ph) => { const id = ++seq; jobs.set(id, { fn, t: clock + Math.max(0, ms || 0), every, id, ph }); return id; };
const run = (ms) => {
  const end = clock + ms;
  for (;;) {
    let j = null; for (const x of jobs.values()) if (x.t <= end && (!j || x.t < j.t || (x.t === j.t && x.id < j.id))) j = x;
    if (!j) break;
    if (j.ph && j.ph.busy > j.t) { j.t = j.ph.busy; continue; }   // (a busy phone's own timers wait too, and come before the words that waited)
    clock = Math.max(clock, j.t); if (j.every) j.t = clock + j.every; else jobs.delete(j.id);
    j.fn();
  }
  clock = end;
};

// the server and the lines between the phones: 50 ms each way. phone.busy: until then its page does nothing (what comes waits)
function world() {
  const ids = new Map(), W = { ids, down: false };
  let anon = 0;
  class Em { constructor() { this.h = {}; } on(k, f) { (this.h[k] = this.h[k] || []).push(f); } fire(k, a) { for (const f of this.h[k] || []) f(a); } }
  const post = (ph, fn) => { const go = () => (clock < ph.busy ? at(go, ph.busy - clock + 1) : fn()); at(go, 50); };
  W.phone = (name) => {
    const ph = { name, busy: 0, line: 0, ev: [], role: null };
    class Conn extends Em {
      constructor(peer) { super(); this.peer = peer; this.peerConnection = { remoteDescription: null, iceConnectionState: 'connected' }; if (W.pcs) W.pcs.push(this.peerConnection); this.open = false; this.dead = false; }
      send(m) { const o = this.other; if (this.open && o && !W.cut) post(o.ph, () => { if (o.open) o.fire('data', JSON.parse(JSON.stringify(m))); }); }
      close() { if (this.dead) return; this.dead = true; this.open = false; const o = this.other; if (o) post(o.ph, () => { if (!o.dead) { o.dead = true; o.open = false; o.fire('close'); } }); }
    }
    class Peer extends Em {
      constructor(id) {
        super(); if (typeof id !== 'string') id = 'x' + ++anon;
        this.id = id; this.open = this.destroyed = this.disconnected = false; this.conns = []; this.ph = ph;
        post(ph, () => {
          if (this.destroyed) return;
          if (W.down) { this.destroy(); this.fire('error', { type: 'network' }); return; }
          if (ids.has(id)) { this.fire('error', { type: 'unavailable-id' }); return; }
          ids.set(id, this); this.open = true; this.fire('open', id);
        });
      }
      connect(id) {
        const c = new Conn(id); c.ph = ph; this.conns.push(c);
        const t = ids.get(id);
        if (!t) { post(ph, () => { if (!this.destroyed) this.fire('error', { type: 'peer-unavailable' }); }); return c; }
        if (t.leftover) return c;
        post(t.ph, () => {
          if (t.destroyed) return;
          if (c.dead) at(() => { if (!t.destroyed) t.fire('error', { type: 'peer-unavailable' }); }, 5000);   // (the answer to one who is gone: the server says so 5 s later)
          const d = new Conn(this.id); d.ph = t.ph; d.other = c; c.other = d; t.conns.push(d); t.fire('connection', d);
          post(ph, () => { c.peerConnection.remoteDescription = {}; });   // (the owner's answer; the line itself is there ph.line ms later)
          at(() => post(ph, () => { if (c.dead || d.dead) return; c.open = d.open = true; c.fire('open'); post(t.ph, () => { if (!d.dead) d.fire('open'); }); }), ph.line);
        });
        return c;
      }
      disconnect() { if (this.disconnected) return; this.disconnected = true; this.open = false; if (ids.get(this.id) === this) ids.delete(this.id); this.fire('disconnected'); }
      reconnect() {   // (as PeerJS: no server is an error and disconnected again; the name taken meanwhile is unavailable-id)
        this.disconnected = false;
        post(ph, () => {
          if (this.destroyed || this.disconnected) return;
          if (W.down) { this.fire('error', { type: 'network' }); this.disconnect(); return; }
          if (ids.has(this.id)) { this.fire('error', { type: 'unavailable-id' }); return; }
          this.open = true; ids.set(this.id, this); this.fire('open', this.id);
        });
      }
      destroy() { if (this.destroyed) return; this.destroyed = true; this.disconnect(); for (const c of this.conns) c.close(); }
    }
    const win = { Peer, RTCPeerConnection() { }, addEventListener() { } };
    ph.net = new Function('window', 'document', 'performance', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Peer', src + '\nreturn Net;')(
      win, { addEventListener() { }, hidden: false }, { now: () => clock }, (f, ms) => at(f, ms, 0, ph), (f, ms) => at(f, ms, ms, ph), (id) => jobs.delete(id), (id) => jobs.delete(id), Peer);
    ph.tap = () => ph.net.quickMatch('1', (t, d) => ph.ev.push(t === 'error' ? 'error ' + d : t));
    ph.room = () => ph.net.host((t, d) => ph.ev.push(t === 'error' ? 'error ' + d : t)); ph.join = (c) => ph.net.join(c, (t, d) => ph.ev.push(t === 'error' ? 'error ' + d : t));
    ph.is = () => `${ph.net.role} ${ph.net.ids.length} (${ph.ev.join(', ')})`;
    return ph;
  };
  W.leftover = (k) => ids.set('apex-racing-dirkaska-q1-' + k, { leftover: true });
  return W;
}
const met = (a, b) => a.net.ids.length === 1 && b.net.ids.length === 1 && a.net.role !== b.net.role;
const errs = (...p) => p.some(x => x.ev.some(e => /^error/.test(e)));
const fresh = () => { jobs.clear(); return world(); };

// 1. both tap at the same moment
{ const W = fresh(), A = W.phone('A'), B = W.phone('B'); A.tap(); B.tap(); run(2000);
  check('two who tap at the same moment meet', met(A, B) && !errs(A, B), `${A.is()} / ${B.is()}`); }

// 2. the first one has the place and is then busy for 9 s (a menu on a slow phone): the other gives up on it after 6 s and waits on
// the next place; they still meet
for (const busy of [5, 7, 9, 14, 25]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); A.tap(); run(60); A.busy = clock + busy * 1000; B.tap(); run(busy * 1000 + 18000);
  check(`the one who waits is busy for ${busy} s: the two still meet`, met(A, B) && !errs(A, B), `${A.is()} / ${B.is()}`);
}

// 3. a leftover on the first place: the two meet on the next one, and one who comes much later too, whenever it is
for (const late of [0.5, 3, 11, 14, 17, 19, 22, 40, 61]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); W.leftover(0); A.tap(); run(late * 1000); B.tap(); run(30000);
  check(`a leftover place, the other comes ${late} s later: they meet`, met(A, B) && !errs(A, B), `${A.is()} / ${B.is()}`);
}

// 4. alone for ten minutes, with and without a leftover: still waiting, no error
for (const k of [0, 1, 2]) {
  const W = fresh(), A = W.phone('A'); for (let i = 0; i < k; i++) W.leftover(i); A.tap(); run(600000);
  check(`alone for ten minutes, ${k} leftover places: still there, no error`, !errs(A) && A.ev.includes('wait'), `${A.net.role}, ${A.ev.length} events`);
}

// 5. the server goes away for 20 s whatever the phone is just doing (a leftover on the first place): it waits on, and the next one still finds it
for (const off of [15.5, 16.2, 16.5, 17, 21, 22.12, 22.2]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); W.leftover(0); A.tap(); run(off * 1000);
  W.down = true; for (const p of [...W.ids.values()]) if (!p.leftover) { p.fire('error', { type: 'network' }); p.disconnect(); }
  run(20000); W.down = false; run(12000); B.tap(); run(30000);
  check(`the server gone for 20 s after ${off} s alone: still there, the next one finds it`, met(A, B) && !errs(A, B), `${A.is()} / ${B.is()}`);
}

// 6. the owner answers at once, but the line takes a busy phone longer than the 6 s a leftover place gets: still the first place
for (const s of [5, 7, 11, 13]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); B.line = s * 1000; A.tap(); run(2000); B.tap(); run((s + 1) * 1000);
  check(`the line takes ${s} s after the answer: they meet on it`, met(A, B) && A.net.role === 'host' && !errs(A, B), `${A.is()} / ${B.is()}`);
}

// 7. somebody asks a busy phone and leaves before it answers: the one who waits stays in the room, and so does the host of a private room
{ const W = fresh(), A = W.phone('A'), B = W.phone('B'), C = W.phone('C'); A.tap(); run(2000); A.busy = clock + 4000; B.tap(); run(1000); B.net.close(); run(20000);
  check('one who asked is gone before the answer: the one who waits is still there, no error', !errs(A) && A.net.role === 'host', A.is());
  C.tap(); run(3000); check('... and the next one finds it', met(A, C) && !errs(A, C), `${A.is()} / ${C.is()}`); }
{ const W = fresh(), A = W.phone('A'), B = W.phone('B'); A.room(); run(2000); A.busy = clock + 4000; B.join(A.net.code); run(1000); B.net.close(); run(20000);
  check('the same in a private room: the host is still there, no error', !errs(A) && A.net.role === 'host' && !!A.net.code, A.is()); }

// 8. a friend is there and the phone itself is busy (a track's build; the other one waits for it: hold): after it its own tick comes before
// the words that waited. It does not hang up on the friend; one who is really gone is still let go
for (const [who, s] of [['host', 9], ['host', 12], ['host', 25], ['guest', 12]]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); A.tap(); run(2000); B.tap(); run(5000);
  const X = who === 'host' ? A : B, Y = X === A ? B : A, before = met(A, B);
  Y.net.hold((s + 5) * 1000); X.busy = clock + s * 1000; run((s + 20) * 1000);
  check(`the ${who} busy for ${s} s itself: the friend is still there`, before && met(A, B) && !A.ev.includes('lost') && !B.ev.includes('lost'), `${A.is()} / ${B.is()}`);
}
for (const s of [0, 12]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'); A.tap(); run(2000); B.tap(); run(5000);
  const before = met(A, B); B.busy = Infinity; A.busy = clock + s * 1000; run((s + 14) * 1000);
  check(`the friend gone without a word${s ? `, the host busy for ${s} s then` : ''}: let go within 14 s`, before && A.ev.includes('lost') && !A.net.ids.length, A.is());
}

// 8b. the line itself goes down without a word (no 'close'): the browser says so (ICE) after a few seconds, and the friend is let go
// sooner than after the 10 s; an outage that ends in time, a busy phone and the patience before a race (hold) stay as they are
{
  const down = (s, back, hold) => {   // -> s until A let B go (null: never)
    const W = fresh(), A = W.phone('A'), B = W.phone('B'), pcs = []; W.pcs = pcs; A.tap(); run(2000); B.tap(); run(5000);
    if (!met(A, B)) return 'not met';
    if (hold) { A.net.hold(hold * 1000); B.net.hold(hold * 1000); }
    W.cut = true; const t0 = clock; let gone = null;
    for (let i = 1; i <= s * 4; i++) {
      run(250);
      if (i === 16) for (const pc of pcs) pc.iceConnectionState = 'disconnected';
      if (back && i === back * 4) { W.cut = false; for (const pc of pcs) pc.iceConnectionState = 'connected'; }
      if (gone == null && A.ev.includes('lost')) gone = (clock - t0) / 1000;
    }
    return gone;
  };
  const a = down(20), b = down(30, 5), c = down(40, 0, 25);
  check('the line down, the browser says so: the friend let go within 8 s', a > 5 && a <= 8, a + ' s');
  check('the line down for 5 s only: the friend is still there', b === null, b + ' s');
  check('the line down while a long job is announced (hold 25 s): let go only after it', c >= 25 && c < 28, c + ' s');
}

// 9. one waits on the second place (a leftover on the first), a friend comes and goes, the leftover is gone: the next one, on the first
// place now, and the one who waits still meet
for (const gap of [1, 8, 30]) {
  const W = fresh(), A = W.phone('A'), B = W.phone('B'), C = W.phone('C'); W.leftover(0); A.tap(); run(8000); B.tap(); run(8000);
  const before = met(A, B); B.net.close(); run(gap * 1000); W.ids.delete('apex-racing-dirkaska-q1-0'); C.tap(); run(30000);
  check(`a friend came to the second place and left, the first is free ${gap} s later: the next one meets the one who waits`, before && met(A, C) && !errs(A, C), `${A.is()} / ${C.is()}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
