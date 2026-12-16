window.__V='B';
(() => {
const V = window.__V || 'A';
const root = document.getElementById('menu-host').shadowRoot;
const T = {}; (Core.TRACKS || []).forEach(t => T[t.id] = t);
const all = {}; window.__game.kariera().atlas.stopnje.forEach(s => s.dogodki.forEach(e => all[e.id] = e));
const flagOf = (id) => { const t = T[id] || {}, n = (t.en && t.en.name) || '', c = n.split(',').pop().trim(); return 'assets/flags/' + c.toLowerCase().replace(/\s+/g, '-') + '.svg'; };
const lenOf = (id) => { const t = T[id] || {}, m = /(\d+(?:\.\d+)?) km/.exec((t.en && t.en.desc) || ''); return m ? +m[1] : 0; };
const CARCAT = { mali: 'pico-2', dirkalni: 'formula-1', sportni: 'kaze-3', super: 'strega-0', reli: 'rally-4' };
const CATEN = { mali: 'Small car', dirkalni: 'Racing car', sportni: 'Sports car', super: 'Supercar', reli: 'Rally car' };
const car = (e) => 'assets/cars/img/' + (e.cat ? (CARCAT[e.cat] || 'pico-2') : 'pico-0') + '.webp';
const carN = (e) => e.cat ? (CATEN[e.cat] || e.cat) : 'Your car';
const c1 = (x, y, f, o) => '<g transform="translate(' + x + ' ' + y + ')" opacity="' + (o || 1) + '"><rect x="0" y="0" width="9" height="18" rx="3.4" fill="' + f + '"/><rect x="1.6" y="4.2" width="5.8" height="3.6" rx="1.2" fill="#0d1a30" opacity=".75"/><rect x="1.8" y="12.2" width="5.4" height="2.6" rx="1" fill="#0d1a30" opacity=".6"/></g>';
const KI = {
  dvoboj: '<svg viewBox="0 0 30 26">' + c1(4, 2, '#ffd23c') + c1(17, 6, '#ff5a4a') + '</svg>',
  dirka: '<svg viewBox="0 0 30 26"><g transform="scale(.62) translate(4 0)">' + c1(2, 0, '#ffd23c') + c1(16, 4, '#ff5a4a') + c1(30, 0, '#5ac8ff') + c1(2, 22, '#7be08a', .85) + c1(16, 26, '#e9eef7', .85) + c1(30, 22, '#ff9a3c', .85) + '</g></svg>',
  kronometer: '<svg viewBox="0 0 30 26">' + c1(3, 4, '#ffd23c') + '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="21" cy="14.5" r="6.5"/><path d="M21 14.5V10.5M19 5.5h4M21 5.5v2.5"/></g></svg>',
  razred: '<svg viewBox="0 0 30 26"><path d="M9 3h12v5a6 6 0 0 1-12 0zM9 5H5v2a4 4 0 0 0 4 4M21 5h4v2a4 4 0 0 1-4 4M15 14v5M10.5 22h9" fill="none" stroke="#ffd23c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
KI.pokal = KI.razred; KI.finale = KI.razred;
const KN = { pokal: 'Cup', finale: 'Final', razred: 'Class cup', dirka: 'Race', dvoboj: 'Duel', kronometer: 'Time trial' };
const css = document.createElement('style'); css.textContent = `
.m3 li { padding: 7px 8px !important; gap: 8px !important; }
.m3 .tk { position: relative; flex: 0 0 auto; width: 76px; height: 50px; border-radius: 7px; overflow: hidden; background: #0a1326 center/cover; box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
.m3 .tk i { position: absolute; right: 3px; bottom: 3px; font: 800 10px/1 var(--f-ui); font-style: normal; background: rgba(8,14,28,.8); padding: 2px 4px; border-radius: 4px; }
.m3 .fl { display: inline-block; width: 20px; height: 14px; border-radius: 2px; background: center/cover; box-shadow: 0 0 0 1px rgba(255,255,255,.35); vertical-align: -2px; flex: 0 0 auto; }
.m3 .ki { flex: 0 0 auto; width: 30px; height: 26px; }
.m3 .ki svg { width: 100%; height: 100%; display: block; }
.m3 .cr { flex: 0 0 auto; width: 62px; height: 36px; background: center/contain no-repeat; }
.m3 .ln { display: flex; align-items: center; gap: 6px; font: 700 11px/1 var(--f-ui); color: #c9d4e6; white-space: nowrap; }
.m3 .ln b { font: 800 11px/1 var(--f-ui); color: #fff; overflow: visible; }
.m3 .st { color: #ffd23c; }
.m3 .rt { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.m3 .rt small { font: 700 9px/1 var(--f-ui); color: #c9d4e6; }
.m3 .go { height: 30px !important; padding: 0 12px !important; font-size: 13px !important; }
/* B */
.m3.B li { display: block !important; padding: 0 !important; overflow: hidden; position: relative; height: 86px; flex: 0 0 auto; background: #0a1326 var(--im) center/cover !important; }
.m3.B li::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,14,28,.94) 0%, rgba(8,14,28,.78) 50%, rgba(8,14,28,.1) 100%); }
.m3.B .in { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 7px 10px 8px; }
.m3.B .in > b { font: 900 italic 16px/26px var(--f-ui); height: 26px; display: flex; align-items: center; gap: 7px; overflow: visible; }
.m3.B .in .cr { position: absolute; right: 8px; top: 2px; width: 96px; height: 50px; filter: drop-shadow(0 3px 4px rgba(0,0,0,.6)); }
.m3.B .in .bt { display: flex; align-items: flex-end; justify-content: space-between; }
.m3.B .in .bt > div { display: flex; flex-direction: column; gap: 5px; }
.m3.B.m3 .go { height: 28px !important; }
/* C */
.m3.C li { flex-wrap: wrap; row-gap: 6px !important; }
.m3.C li > .hd { flex: 1 1 60%; display: flex; align-items: center; gap: 8px; min-width: 0; }
.m3.C .ki { width: 38px; height: 32px; padding: 3px; border-radius: 8px; background: rgba(255,255,255,.1); box-sizing: content-box; }
.m3.C .chips { flex: 1 1 100%; display: flex; align-items: center; gap: 8px; }
.m3.C .tk { width: 58px; height: 34px; }
.m3.C .cr { width: 56px; height: 32px; }
`; root.appendChild(css);
const stars = (e) => '<span class="st">' + '★'.repeat(e.zvezdice | 0) + '<span style="opacity:.35">' + '★'.repeat(3 - (e.zvezdice | 0)) + '</span></span>';
function row(li, e) {
  const id = e.tracks[0], n = e.tracks.length, full = (e.en && e.en.name) || e.name, single = n === 1, nm = single ? full.split(' · ').pop() : full;
  const L = e.tracks.reduce((a, t) => a + lenOf(t), 0), km = (single ? lenOf(id) : L).toFixed(1) + ' km';
  const act = li.querySelector('button.go, em'); const actH = act ? act.outerHTML : '';
  const fl = e.tracks.slice(0, 4).map(t => '<span class="fl" style="background-image:url(' + flagOf(t) + ')"></span>').join('') + (n > 4 ? '<b>+' + (n - 4) + '</b>' : '');
  const tk = '<span class="tk" style="background-image:url(assets/tracks/' + id + '.webp)">' + (n > 1 ? '<i>' + n + ' tracks</i>' : '') + '</span>';
  const ki = '<span class="ki">' + KI[e.kind] + '</span>', cr = '<span class="cr" style="background-image:url(' + car(e) + ')"></span>';
  if (V === 'A') li.innerHTML = tk + '<div><b>' + nm + '</b><span class="ln">' + fl + '<b>' + km + '</b></span><span class="ln">' + ki.replace('class="ki"', 'class="ki" style="width:22px;height:19px"') + KN[e.kind] + ' · ' + stars(e) + '</span></div><span class="rt">' + cr + '<small>' + carN(e) + '</small></span>' + actH;
  else if (V === 'B') { li.style.setProperty('--im', 'url(assets/tracks/' + id + '.webp)'); li.innerHTML = '<div class="in"><b>' + ki + nm + '</b>' + cr + '<span class="bt"><div><span class="ln">' + fl + '<b>' + km + '</b>' + (n > 1 ? ' · ' + n + ' tracks' : '') + '</span><span class="ln">' + KN[e.kind] + ' · ' + carN(e) + ' · ' + stars(e) + '</span></div>' + actH + '</span></div>'; }
  else li.innerHTML = '<span class="hd">' + ki + '<div style="display:flex;flex-direction:column;gap:3px;min-width:0"><b>' + nm + '</b><span class="ln">' + KN[e.kind] + ' · ' + stars(e) + '</span></div></span>' + actH + '<span class="chips">' + tk + '<span class="ln">' + fl + '<b>' + km + '</b></span>' + '<span class="ln" style="margin-left:auto">' + carN(e) + '</span>' + cr + '</span>';
}
function fix() { const L = root.querySelector('.atl-list'); if (!L || L.dataset.m3) return; L.dataset.m3 = 1; L.classList.add('m3', V);
  const evs = Object.values(all); L.querySelectorAll('li').forEach(li => { const b = li.querySelector('[data-go]'); const nm = li.querySelector('b').textContent; const e = b ? all[b.dataset.go] : evs.find(x => ((x.en && x.en.name) || x.name) === nm); if (e) row(li, e); }); }
new MutationObserver(fix).observe(root, { childList: true, subtree: true }); fix();
})()
