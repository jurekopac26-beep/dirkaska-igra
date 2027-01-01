// Orodje za napake · the marked moments in the recording's file (js/napake.js zbGlava / zbIzGlave, the header's zbirka): Bathurst at 25 s by the
// quick entry, a flag in the race. A file saved with nothing marked has no such field. A moment kept in Posnetek do sem (a red loop and its
// note): Shrani while the race is under way, its file's header holds the flag and the moment (time, place, text). The race left with Da; a
// second moment kept in its recording of Zadnji posnetki, .rrp of the list at once (before the record's own delayed write): both moments in
// the file, the samples the same to the last bit. A fresh page (none of the game's own store): the file opened, both on the timeline with
// their notes, a tap shows the note, the report has them; a third kept and saved after the end again: three. Old files (no field) and ones
// with a broken field open as before, markup in a note stays text. tools/posnetek.mjs prints the moments and takes their pictures.
//   node tests/browser/napake-zapisi.test.mjs
// @run 240 s
// @run with ^js\/napake\.js$|^tools\/posnetek\.mjs$
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { serve, launch, openGame, checker, REPO } from './lib.mjs';

const T = checker('napake-zapisi');
const srv = await serve();
const browser = await launch();
const OUT = path.join(REPO, 'test-results', 'napake-zapisi'); fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const A = 'Avto skoči čez robnik', B = 'Skala lebdi nad cesto', C = 'Dodano iz datoteke';
const SUM = `(F) => { let h = 2166136261; for (const f of F) { const u = new Uint32Array(f.buffer, f.byteOffset, f.length); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); } return (h >>> 0).toString(16); }`;
// a moment kept: Označi, a loop in colour c with its note, Dodaj k zbirki
async function moment(Q, c, cx, cy, r, note) {
  await Q.click('#nk-on'); await Q.click(`#nk-pal [data-c="${c}"]`);
  await Q.mouse.move(cx + r, cy); await Q.mouse.down(); for (let a = 0.2; a <= 2 * Math.PI + 0.25; a += 0.2) await Q.mouse.move(cx + r * Math.cos(a), cy + 0.7 * r * Math.sin(a)); await Q.mouse.up();
  await Q.keyboard.type(note); await Q.click('#nk-bar .nk-add');
}
// what a click downloads, kept as name
async function download(Q, name, go) { const d = Q.waitForEvent('download', { timeout: 60000 }); await go(); const f = path.join(OUT, name); await (await d).saveAs(f); return f; }
// a file read in the page: its header's flags and moments, the digest of its samples
const read = (Q, file) => Q.evaluate(async ([b64, SUM]) => {
  const sum = eval(SUM), { H, frames } = await Napake.rrp.beri(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))])), z = H.zbirka;
  return { sum: sum(frames), n: frames.length, flags: H.flags.length, polje: 'zbirka' in H, fmt: H.fmt, items: ((z && z.items) || []).map(it => ({ n: it.n, t: it.t, lap: it.lap, s: it.s, xz: Number.isFinite(it.x) && Number.isFinite(it.z), img: 'img' in it || 'gib' in it, krog: it.strokes.length, zapisi: it.zapisi.map(q => q.barva + ': ' + q.text) })) };
}, [fs.readFileSync(file).toString('base64'), SUM]);
const line = (Q) => Q.evaluate(() => [...document.querySelectorAll('#rp-line .nk-flag')].map(f => ({ n: f.textContent, race: f.classList.contains('dirka'), txt: f.getAttribute('aria-label') })));
const close = (a, b) => Math.abs(a - b) < 1e-6;
try {
  const { page: Q, errors } = await openGame(browser, srv.base + '/index.html?proga=bathurst&t=25', { quality: 'normal', shadows: 0, camera: 'chase', laps: 2 }, { width: 640, height: 360 }, { context: { acceptDownloads: true } });
  await Q.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000, polling: 250 });
  await Q.evaluate(() => window.__game.resume()); await Q.waitForTimeout(300);
  await Q.keyboard.press('KeyF'); await Q.waitForTimeout(1200);
  await Q.evaluate(() => window.__game.pause());

  // 1. nothing marked: the file as it was before (no field)
  const shrani = (P, name) => download(P, name, async () => { await P.evaluate(() => Napake.nastavitve()); await P.click('#nk-set [data-nk-d="rrp-shrani"]'); });
  const f0 = await shrani(Q, 'brez.rrp'), r0 = await read(Q, f0);
  T.check('Shrani with nothing marked: the flag in the header, no field for moments, format 1', r0.flags === 1 && !r0.polje && r0.fmt === 1, JSON.stringify(r0));
  await Q.keyboard.press('Escape');

  // 2. a moment kept in Posnetek do sem, Shrani while the race is under way
  await Q.evaluate(() => { const e = document.getElementById('nk-set'); if (e) e.remove(); });
  await Q.click('#pause-rp'); await Q.waitForTimeout(300); await Q.evaluate(() => window.__game.onAction('rp-b5'));
  await moment(Q, 0, 250, 150, 40, A);
  const m1 = await Q.evaluate(() => { const it = Napake.zbirka[0]; return { t: it.t, s: it.s, lap: it.lap }; });
  await Q.evaluate(() => window.__game.onAction('rp-race')); await Q.evaluate(() => window.__game.pause());
  const r1 = await read(Q, await shrani(Q, 'med-dirko.rrp')), i1 = r1.items[0] || {};
  T.check('Shrani while the race is under way: the flag and the marked moment in the header (its time, lap, metres, place, the loop, the note), no pictures',
    r1.flags === 1 && r1.items.length === 1 && close(i1.t, m1.t) && i1.s === m1.s && i1.lap === m1.lap && i1.xz && !i1.img && i1.krog === 1 && i1.zapisi.join() === 'rdeča: ' + A, JSON.stringify({ r1, m1 }));
  await Q.evaluate(() => { const e = document.getElementById('nk-set'); if (e) e.remove(); });

  // 3. left with Da; its recording of Zadnji posnetki opened, a second moment kept, .rrp of the list at once
  await Q.click('#s-pause [data-act="to-title"]'); await Q.click('#nk-vpr [data-v="da"]'); await Q.waitForTimeout(300);
  await Q.evaluate(() => Napake.pz.cakaj());
  const k0 = await Q.evaluate(async () => { const o = (await Napake.pz.vsi())[0]; return { id: o.id, bytes: o.bytes }; });
  await Q.evaluate((id) => { Napake.pz.odpri(id); }, k0.id);
  await Q.waitForFunction(() => window.__game.replay && Napake.zbirka.length === 1, null, { timeout: 240000, polling: 250 }); await Q.waitForTimeout(400);
  await Q.evaluate(() => Napake.rrp.pojdi(6, null, 'chase')); await moment(Q, 1, 330, 170, 35, B);
  const f2 = await download(Q, 'zadnji.rrp', async () => { await Q.evaluate(() => { Napake.zadnji(); }); await Q.waitForSelector('#nk-pz [data-nk-d="rrp"]'); await Q.evaluate(() => document.querySelector('#nk-pz [data-nk-d="rrp"]').click()); });
  const r2 = await read(Q, f2), kb = await Q.evaluate(async () => { await new Promise(r => setTimeout(r, 450)); await Napake.pz.cakaj(); const o = (await Napake.pz.vsi())[0], { H } = await Napake.rrp.beri(o.blob); return { polje: 'zbirka' in H, zb: o.zb.items.length, bytes: o.bytes }; });
  T.check('.rrp of Zadnji posnetki with a moment added later: both moments with their notes, the flag, the samples to the last bit; the record kept in the game as it was',
    r2.items.length === 2 && r2.flags === 1 && r2.items.some(i => i.zapisi[0] === 'rdeča: ' + A) && r2.items.some(i => i.zapisi[0].endsWith(': ' + B) && close(i.t, 6)) && r2.sum === r1.sum && r2.n === r1.n && !kb.polje && kb.zb === 2 && kb.bytes === k0.bytes, JSON.stringify({ r1, r2, kb, k0 }));
  T.check('no errors on the page (the race)', errors.length === 0, errors.slice(0, 4).join(' | '));
  await Q.context().close();

  // 4. a fresh page with a store of its own: the file opened, the moments on the timeline with their notes
  const { page: P, errors: e2 } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase' }, { width: 640, height: 360 }, { context: { acceptDownloads: true } });
  await P.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 120000, polling: 250 });
  await P.evaluate(() => Napake.nastavitve()); await P.setInputFiles('#nk-set .nk-rrp-in', f2);
  await P.waitForFunction(() => window.__game.replay && window.__game.race, null, { timeout: 240000, polling: 250 }); await P.waitForTimeout(500);
  const l3 = await line(P), rep = await P.evaluate(() => Napake.porocilo());
  T.check('the file opened on a fresh page: both moments on the timeline with their notes, the notes in the report',
    l3.filter(f => !f.race).length === 2 && l3.some(f => f.n === '1' && f.txt.includes(A)) && l3.some(f => f.n === '2' && f.txt.includes(B)) && rep.includes('»' + A + '«') && rep.includes('»' + B + '«'), JSON.stringify({ l3, rep: rep.split('\n').slice(0, 5) }));
  await P.evaluate(() => [...document.querySelectorAll('#rp-line .nk-flag')].find(f => f.textContent === '2').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))); await P.waitForTimeout(200);
  const tap = await P.evaluate(() => ({ t: window.__game.replay.t, toast: document.getElementById('toast').textContent, on: document.getElementById('toast').classList.contains('show') }));
  T.check('a tap on the flag of a moment: the replay there, the note shown', close(tap.t, 6) && tap.on && tap.toast.includes(B), JSON.stringify(tap));
  await P.screenshot({ path: path.join(OUT, 'casovnica.png') });

  // 5. the opened file: a third moment kept, saved again: all three, the same samples
  await P.evaluate(() => Napake.rrp.pojdi(18, null, 'chase')); await moment(P, 2, 300, 160, 35, C);
  const r4 = await read(P, await shrani(P, 'znova.rrp'));
  T.check('the opened file with a third moment, saved again: all three, the flag, the same samples', r4.items.length === 3 && r4.items.map(i => i.n).join() === '1,2,3' && r4.items[2].zapisi[0].endsWith(': ' + C) && r4.flags === 1 && r4.sum === r1.sum, JSON.stringify(r4));
  await P.evaluate(() => { const e = document.getElementById('nk-set'); if (e) e.remove(); });

  // 6. an old file (no field), a broken field, markup in the note: each opens
  const odpri = async (zb) => { const why = await P.evaluate(async ([b64, zb]) => {
    const { H, frames } = await Napake.rrp.beri(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))])); delete H.zbirka; if (zb !== undefined) H.zbirka = zb;
    window.__x = 0; const was = window.__game.replay; const why = await Napake.rrp.odpri(new Blob([Napake.rrp.pack(H, frames)]), 'x.rrp'); for (let i = 0; i < 600 && (!window.__game.replay || window.__game.replay === was); i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 300)); return why; }, [fs.readFileSync(f2).toString('base64'), zb]);
    return { why, n: await P.evaluate(() => Napake.zbirka.length), x: await P.evaluate(() => window.__x), tags: await P.evaluate(() => document.querySelectorAll('#rp-line img').length), line: await line(P), rep: await P.evaluate(() => Napake.porocilo().split('\n').length) }; };
  const old = await odpri(undefined);
  T.check('an old file (no field): opened, its flag on the timeline, no moments', old.why === '' && old.n === 0 && old.line.length === 1 && old.line[0].race, JSON.stringify(old));
  const X = '<img src=x onerror="window.__x=1">', bad = [];
  for (const zb of ['x', 7, [], { items: 'x' }, { d0: 'x', items: [null, 5, { t: 'x' }, { t: 1e9 }, { t: 60 }, { t: null }], as: 'x' }, { items: [], as: [null, { kind: X, t: 3, st: 'ok' }, { kind: 'skok', t: 'x' }] }]) bad.push(await odpri(zb));
  T.check('a broken field (not a collection, moments without a time): the file opens without them', bad.every(b => b.why === '' && b.n === 0 && b.line.length === 1), JSON.stringify(bad));
  const mk = await odpri({ d0: 1, items: [{ n: X, t: 8, w: 'x', car: X, cam: 5, strokes: [{ c: 99, p: 'x' }, { c: 'length', p: [[0, 0], [1, 1]] }, { c: 0, loop: true, p: [[0.1, 0.1], ['a', 1]] }], zapisi: [{ c: 0, barva: X, text: X, v: [X, 5] }, 3], belezka: 'x' }], as: [{ kind: 'preskok', k: 0, t: 9, opis: X, st: 'ok' }] });
  await P.evaluate(() => Napake.pripravi()); await P.waitForTimeout(300);
  const x2 = await P.evaluate(() => ({ x: window.__x, n: Napake.zbirka[0].n }));
  T.check('markup in the file\'s moment stays text (nothing of it run or drawn as a tag), the picture of the report is made', mk.why === '' && mk.n === 1 && !mk.x && !x2.x && x2.n === 1 && mk.tags === 0 && mk.line.some(f => f.txt.includes('<img')), JSON.stringify({ mk, x2 }));
  T.check('no errors on the page (the files opened)', e2.length === 0, e2.slice(0, 4).join(' | '));
  await P.context().close();

  // 7. tools/posnetek.mjs: the moments printed, in its JSON, their pictures
  const tout = path.join(OUT, 'orodje');
  const res = await new Promise(r => execFile(process.execPath, [path.join(REPO, 'tools', 'posnetek.mjs'), f2, '--zastavice', '--out', tout], { cwd: REPO, timeout: 600000 }, (err, so, se) => r({ code: err ? err.code || 1 : 0, out: so + se })));
  const js = fs.existsSync(path.join(tout, 'povzetek.json')) ? JSON.parse(fs.readFileSync(path.join(tout, 'povzetek.json'), 'utf8')) : null, oz = (js && js.oznaceni) || [];
  T.check('tools/posnetek.mjs: označeni trenutki: 2, each with its time, lap, metres and note (povzetek.json too); --zastavice: a picture at each',
    res.code === 0 && /^označeni trenutki: 2$/m.test(res.out) && new RegExp('^  #2 00:06\\.000 K\\d+ s=\\d+m .*»' + B + '«', 'm').test(res.out) && new RegExp('^  #1 .*rdeča »' + A + '«', 'm').test(res.out) &&
    oz.length === 2 && oz.every(o => o.t >= 0 && o.zapisi.length === 1) && js.slike.some(s => s.startsWith('6.0s-')), JSON.stringify({ code: res.code, oz, slike: js && js.slike, out: res.out.split('\n').slice(0, 16) }));
} catch (e) {
  T.check('the test ran through', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
}
T.done();
await browser.close(); await srv.close();
