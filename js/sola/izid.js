/* Šola vožnje · izid (T12): the results at the end of the drive: each task's points (T6's ctx.state.vodenje.opravljene; without it every part's tasks, score(ctx) → { pts, max, txt }),
   the total, the grade (1..5, as at school: the share of the points), the drive's time, the knocked posts, and two buttons: Ponovi (the
   drive again: sola-go) and Nazaj (back to the »Šola vožnje« screen: to-school). Its own DOM (#sola-izid on body, css/sola.css).

   When: Sola.over() calls each part's end(ctx) once the drive is over; this part has holds: true, so Sola shows no message and does not
   leave to the title by itself after 2.6 s (js/sola.js over): the player leaves by one of the buttons. A task's name on the list:
   task.ime (else its score's txt, else its id). The texts: tr through Lang (del.en). */
(function (g) {
  if (!g.Sola) return;
  const L = (s, ...a) => (g.Lang ? g.Lang.tr(s, ...a) : s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const num = (v) => typeof v === 'number' && isFinite(v);
  const GRADE = ['', 'nezadostno', 'zadostno', 'dobro', 'prav dobro', 'odlično'];
  let box = null;

  // the rows: every part's tasks in the order the parts came (Sola.add), each task's score; a task whose score fails counts 0 of 0
  function rows(ctx) {
    const out = [];
    // T6 (js/sola/vodenje.js): the tasks done, in order, { st, id, ime, pts, max, txt } (its names' English through the themes' del.en)
    const V = ctx && ctx.state && ctx.state.vodenje, done = V && Array.isArray(V.opravljene) ? V.opravljene : null;
    if (done && done.length) {
      for (const o of done) if (o) out.push({ id: String(o.id || o.st), ime: o.ime ? L(String(o.ime)) : String(o.id || o.st), txt: o.txt ? String(o.txt) : '', pts: num(o.pts) ? o.pts : 0, max: num(o.max) ? o.max : 0 });
      return out;
    }
    // else (no T6, a trial): every part's tasks and their score(ctx)
    for (const p of g.Sola.parts) if (Array.isArray(p.tasks)) for (const t of p.tasks) {
      let r = null; try { r = typeof t.score === 'function' ? t.score(ctx) : null; } catch (e) { if (g.console) console.error('Sola izid (' + (t.id || p.id) + '):', e); }
      const pts = r && num(r.pts) ? r.pts : 0, max = r && num(r.max) ? r.max : 0;
      out.push({ id: t.id || p.id, ime: t.ime ? String(t.ime) : (r && r.txt ? String(r.txt) : String(t.id || p.id)), txt: t.ime && r && r.txt ? String(r.txt) : '', pts, max });
    }
    return out;
  }
  function grade(pts, max) { if (!max) return 0; const f = pts / max; return f >= 0.9 ? 5 : f >= 0.75 ? 4 : f >= 0.6 ? 3 : f >= 0.45 ? 2 : 1; }
  const DOT = () => (g.Lang && g.Lang.cur === 'en' ? '.' : ',');   // (the decimal mark by the language: 12,7 s / 12.7 s)
  const fmtT = (s) => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), r = s - m * 60; return (m ? m + ':' + (r < 10 ? '0' : '') + r.toFixed(1) : r.toFixed(1)).replace('.', DOT()) + ' s'; };
  const n1 = (v) => (Math.round(v * 10) / 10).toString().replace('.', DOT());

  function result(ctx) {
    const R = rows(ctx); let pts = 0, max = 0; for (const r of R) { pts += r.pts; max += r.max; }
    if (g.Sola.preprosto) {   // (js/sola/do-cilja.js: the last ring = the school passed; every ring is driven through)
      const V = (ctx.state || {}).vodenje || {}, vsi = ((ctx.parts || {})['do-cilja'] || { krogi: [] }).krogi.length, ok = Math.min(vsi, V.lokacija || 0);
      return { rows: [], pts: ok, max: vsi, grade: Math.max(2, grade(ok, vsi)) };
    }
    return { rows: R, pts, max, grade: grade(pts, max) };
  }

  function show(ctx) {
    hide();
    if (typeof document === 'undefined' || !document.body) return;
    const res = result(ctx), S = ctx.state || {}, ST = S.stebricki || {}, gr = res.grade;
    const list = res.rows.map((r) => '<li><span><b>' + esc(L(r.ime)) + '</b>' + (r.txt ? '<small>' + esc(L(r.txt)) + '</small>' : '') + '</span><em>' + n1(r.pts) + ' / ' + n1(r.max) + '</em></li>').join('');
    box = document.createElement('div'); box.id = 'sola-izid'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', L('Izid šole vožnje'));
    if (g.Sola.preprosto) box.innerHTML = '<div class="sola-iz"><h2>' + esc(L('Šola opravljena!')) + '</h2><div class="sola-grid">' +
      '<div><small>' + esc(L('Čas')) + '</small><b>' + fmtT(ctx.t) + '</b></div><div><small>' + esc(L('Krogi')) + '</small><b class="sola-sum">' + res.pts + ' / ' + res.max + '</b></div></div>' +
      '<div class="sola-btns"><button class="btn primary" data-act="sola-go">' + esc(L('Ponovi')) + '</button><button class="btn" data-act="to-school">' + esc(L('Nazaj')) + '</button></div></div>';
    else box.innerHTML = '<div class="sola-iz">' +
      '<div class="sola-k"><b>' + esc(L('ŠOLA VOŽNJE')) + '</b></div>' +
      '<h2>' + esc(gr >= 2 ? L('Šola opravljena') : res.max ? L('Šola ni opravljena') : L('Vožnja končana')) + '</h2>' +
      '<div class="sola-grid">' +
        '<div><small>' + esc(L('Čas')) + '</small><b>' + fmtT(ctx.t) + '</b></div>' +
        '<div><small>' + esc(L('Točke')) + '</small><b class="sola-sum">' + n1(res.pts) + ' / ' + n1(res.max) + '</b></div>' +
        '<div><small>' + esc(L('Ocena')) + '</small><b class="sola-gr">' + (gr ? gr + '<small>' + esc(L(GRADE[gr])) + '</small>' : '–') + '</b></div>' +
        (num(ST.zbiti) ? '<div><small>' + esc(L('Stebrički')) + '</small><b>' + ST.zbiti + '</b></div>' : '') +
      '</div>' +
      '<ol class="sola-rows">' + list + '</ol>' +
      '<div class="sola-btns"><button class="btn primary" data-act="sola-go">' + esc(L('Ponovi')) + '</button><button class="btn" data-act="to-school">' + esc(L('Nazaj')) + '</button></div>' +
      '</div>';
    document.body.appendChild(box);
    const b = box.querySelector('[data-act="sola-go"]'); if (b && b.focus) { try { b.focus({ preventScroll: true }); } catch (e) { /* (old browsers) */ } }
  }
  function hide() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

  g.Sola.add({
    id: 'izid',
    holds: true,   // (js/sola.js over: no message, no exit to the title by itself: the results wait for a button)
    made() { hide(); },
    end(ctx) { show(ctx); },
    stop() { hide(); },
    result,   // (for the tests: the rows, the total and the grade as the panel shows them)
    en: {
      'Izid šole vožnje': 'Driving school results', 'Šola opravljena': 'School passed', 'Šola ni opravljena': 'School not passed', 'Vožnja končana': 'Drive over',
      'Šola opravljena!': 'School completed!', 'Krogi': 'Rings',
      'Točke': 'Points', 'Ocena': 'Grade', 'Čas': 'Time', 'Ponovi': 'Retry', 'Nazaj': 'Back', 'ŠOLA VOŽNJE': 'DRIVING SCHOOL', 'Stebrički': 'Posts',
      'nezadostno': 'fail', 'zadostno': 'pass', 'dobro': 'good', 'prav dobro': 'very good', 'odlično': 'excellent',
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
