/* Career Atlas, the window of a place's events (16. 12., the user's choice D of makete-p858: large cards): each event a card with its
   track's picture, the flag of its country, its length, the picture of the car it is driven with and its kind; a cup (more races) opens
   its own view in the same window: its races and, below, every car it can be driven with. A cup's shown name is geographic (by the
   continents of its tracks: »Mini African Cup«), made here, on the shown layer only: js/kariera.js keeps its own names and data.
   A car with no picture of its own (only six models have one) is shown by its class's picture (a drawn outline, until real ones).
   window.AtlasDogodki = { html(c, ev, sub, empty), cup(e, all, c), name(e, all), _CEL }; used by js/kariera-atlas-zemljevid.js */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const enName = (x) => (x && x.en && (x.en.name || (typeof x.en === 'string' ? x.en : ''))) || (x && x.name) || '';
  const core = () => (typeof Core !== 'undefined' ? Core : {});
  const track = (id) => (core().TRACKS || []).find(t => t.id === id) || null;
  const full = (id) => enName(track(id)) || id;
  const place = (id) => full(id).split(',')[0].trim();
  const land = (id) => { const p = full(id).split(','); return p.length > 1 ? p.pop().trim() : ''; };
  const flag = (c) => 'assets/flags/' + c.toLowerCase().replace(/\s+/g, '-') + '.svg';
  const lenOf = (id, e) => { const t = track(id), K = window.Kariera; let L = 0; try { L = t && K && K.km ? K.km(t) * Math.max(1, (e && e.laps) || t.laps || 1) : 0; } catch (x) { L = 0; } return Number.isFinite(L) ? L : 0; };   // a race's distance, as js/kariera.js counts a cup's km
  const OVINEK = ['spa', 'kotor', 'katu', 'hakone', 'trebevic'];   // tracks with a picture of a corner (camera by the track, nature behind); the others keep the menu picture until theirs is taken
  const img = (id) => 'assets/tracks/' + (OVINEK.includes(id) ? 'ovinek/' : '') + id + '.webp';
  const km = (n) => (Math.round(n * 10) / 10).toFixed(1) + ' km';

  /* ---- the continents (shown names only): E Europe, F Africa, A Asia, M the Americas, P the Pacific ---- */
  const CEL = {
    E: ['Albania', 'Andorra', 'Austria', 'Belgium', 'Bosnia and Herzegovina', 'Czechia', 'Denmark', 'Finland', 'France', 'Germany', 'Ireland', 'Italy', 'Latvia', 'Montenegro', 'Netherlands', 'Portugal', 'Romania', 'Russia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Wales'],
    F: ['Algeria', 'Angola', 'Cape Verde', 'Egypt', 'Kenya', 'Madagascar', 'Mauritius', 'South Africa', 'Tanzania', 'Tunisia', 'Uganda'],
    A: ['Armenia', 'Bahrain', 'Bhutan', 'China', 'Georgia', 'India', 'Indonesia', 'Japan', 'Kazakhstan', 'Malaysia', 'Philippines', 'Qatar', 'South Korea', 'Sri Lanka', 'Thailand', 'Turkey', 'Uzbekistan', 'Vietnam'],
    M: ['Argentina', 'Brazil', 'Canada', 'Chile', 'Costa Rica', 'El Salvador', 'Mexico', 'Panama', 'Peru', 'Saint Lucia', 'USA'],
    P: ['Australia', 'Fiji', 'Palau', 'Papua New Guinea', 'Samoa'],
  };
  const celOf = (c) => { for (const k in CEL) if (CEL[k].includes(c)) return k; return ''; };
  const ADJ = { E: 'European', F: 'African', A: 'Asian', M: 'American', P: 'Pacific' };
  const PAIR = { EF: 'Euro-African', AE: 'Eurasian', EM: 'Transatlantic', EP: 'Euro-Pacific', AF: 'Indian Ocean', FM: 'Atlantic', FP: 'Southern', AM: 'Trans-Pacific', AP: 'Asia-Pacific', MP: 'Pacific Rim' };
  const CLS = { mali: 'Small Car', sportni: 'Sports Car', super: 'Supercar', klasika: 'Classic', reli: 'Rally', teren: 'Off-Road', dirkalni: 'Racing', tovornjaki: 'Truck', elektricni: 'Electric', posebni: 'Special' };
  const KEEP = ['finale'];   // (the final keeps the game's own name)
  const SORT = (e) => (e.cat ? CLS[e.cat] || '' : /krog/.test(e.id) ? 'Circuit' : /cesta|dolge/.test(e.id) ? 'Road' : /tt/.test(e.id) ? 'Time Trial' : '');   // (a class cup its class, another its kind of track)
  const isCup = (e) => (e.tracks || []).length > 1;
  // the continent most of a cup's races are on (more than half), else the two or more it spans
  function cels(e) {
    const n = {}; (e.tracks || []).forEach(id => { const k = celOf(land(id)); if (k) n[k] = (n[k] | 0) + 1; });
    const ks = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1)), tot = (e.tracks || []).length;
    return { top: ks[0] || '', main: ks[0] && n[ks[0]] * 2 > tot ? ks[0] : '', ks };
  }
  function base(e) {
    const c = cels(e), geo = c.main ? ADJ[c.main] : c.ks.length === 2 ? PAIR[c.ks.slice().sort().join('')] : c.ks.length ? 'Intercontinental' : '';
    if (!geo) return '';
    return ((e.tracks || []).length <= 3 ? 'Mini ' : '') + geo + (SORT(e) ? ' ' + SORT(e) : '') + ' Cup';
  }
  const ROM = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII'];
  // an event's shown name; all: every event of the career in its order (two cups of one name: II, III by that order)
  function name(e, all) {
    if (!isCup(e) || KEEP.includes(e.kind) || KEEP.includes(e.vrsta) || /legende/.test(e.id)) return enName(e);
    const b = base(e); if (!b) return enName(e);
    let k = 0; for (const x of all || []) { if (x.id === e.id) break; if (isCup(x) && !KEEP.includes(x.kind) && !KEEP.includes(x.vrsta) && base(x) === b) k++; }
    return b + (ROM[k] != null ? ROM[k] : ' ' + (k + 1));
  }
  // a cup's picture: a track on the continent it is named after
  const heroOf = (e) => { const c = cels(e); const t = e.tracks || [], top = t.filter(id => celOf(land(id)) === c.top); return top.find(id => OVINEK.includes(id)) || t.find(id => OVINEK.includes(id)) || top[0] || t[0]; };

  /* ---- the cars: a model's own picture (six have one), else its class's ---- */
  const CI = { pico: 2, formula: 1, kaze: 3, strega: 0, rally: 4, vortex: 5 }, CATM = { mali: 'pico', dirkalni: 'formula', sportni: 'kaze', super: 'strega', reli: 'rally' };
  const wh = (x, r) => '<circle cx="' + x + '" cy="38" r="' + r + '" fill="#26324a"/><circle cx="' + x + '" cy="38" r="' + (r * .45).toFixed(1) + '" fill="#c9d4e6"/>';
  const sv = (f, d, w) => '<svg viewBox="0 0 120 50" aria-hidden="true"><path d="' + d + '" fill="' + f + '"/>' + w + '</svg>';
  const OUT = {
    klasika: sv('#d39a4a', 'M6 36q0-9 10-10l14-2q10-11 26-11h14q12 0 22 11l14 3q8 2 8 9v2z', wh(30, 9) + wh(92, 9)),
    teren: sv('#86ad5e', 'M8 37V26l8-2 6-14h52l12 14 16 3q6 1 6 7v3z', wh(32, 10.5) + wh(90, 10.5)),
    elektricni: sv('#55c6ea', 'M5 37q1-9 14-12 18-14 44-14 24 0 38 14 14 2 14 9v3z', wh(30, 8.5) + wh(92, 8.5)),
    tovornjaki: sv('#e3b744', 'M4 38V12h66v26zm70 0V20h18l12 10h8q4 0 4 4v4z', wh(20, 8) + wh(50, 8) + wh(96, 8)),
    posebni: sv('#b892e6', 'M10 37v-9q0-4 4-4h20l8-11h30l10 11h20q6 0 6 6v7z', wh(32, 8) + wh(90, 8)),
  };
  const model = (id) => (core().MODELS || []).find(m => m.id === id) || null;
  const pic = (m) => (m && CI[m.id] != null ? '<i class="ad-cr" style="background-image:url(assets/cars/img/' + m.id + '-' + CI[m.id] + '.webp)"></i>' : '<i class="ad-cr sv">' + (OUT[(m && m.cat) || 'posebni'] || OUT.posebni) + '</i>');
  const catPic = (cat) => (CATM[cat] ? pic(model(CATM[cat])) : '<i class="ad-cr sv">' + (OUT[cat] || OUT.posebni) + '</i>');
  const mine = () => { try { const j = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'), M = core().MODELS || []; return (j && Number.isInteger(j.car) && M[j.car]) || M[0] || null; } catch (_) { return (core().MODELS || [])[0] || null; } };
  const carOf = (e) => (e.cat ? catPic(e.cat) : pic(mine()));
  // every car an event can be driven with: a class cup its class's models, any other event every model (by class)
  function cars(e) {
    const M = (core().MODELS || []).filter(m => !m.retired), C = (core().CATS || []).map(c => c.id);
    return (e.cat ? M.filter(m => m.cat === e.cat) : M.slice().sort((a, b) => C.indexOf(a.cat) - C.indexOf(b.cat)));
  }

  /* ---- the kinds' signs (makete-p858, t3) ---- */
  const c1 = (x, y, f, o) => '<g transform="translate(' + x + ' ' + y + ')" opacity="' + (o || 1) + '"><rect width="9" height="18" rx="3.4" fill="' + f + '"/><rect x="1.6" y="4.2" width="5.8" height="3.6" rx="1.2" fill="#0d1a30" opacity=".75"/><rect x="1.8" y="12.2" width="5.4" height="2.6" rx="1" fill="#0d1a30" opacity=".6"/></g>';
  const KI = {
    dvoboj: '<svg viewBox="0 0 30 26" aria-hidden="true">' + c1(4, 2, '#ffd23c') + c1(17, 6, '#ff5a4a') + '</svg>',
    dirka: '<svg viewBox="0 0 30 26" aria-hidden="true"><g transform="scale(.62) translate(4 0)">' + c1(2, 0, '#ffd23c') + c1(16, 4, '#ff5a4a') + c1(30, 0, '#5ac8ff') + c1(2, 22, '#7be08a', .85) + c1(16, 26, '#e9eef7', .85) + c1(30, 22, '#ff9a3c', .85) + '</g></svg>',
    kronometer: '<svg viewBox="0 0 30 26" aria-hidden="true">' + c1(3, 4, '#ffd23c') + '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="21" cy="14.5" r="6.5"/><path d="M21 14.5V10.5M19 5.5h4M21 5.5v2.5"/></g></svg>',
    pokal: '<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M9 3h12v5a6 6 0 0 1-12 0zM9 5H5v2a4 4 0 0 0 4 4M21 5h4v2a4 4 0 0 1-4 4M15 14v5M10.5 22h9" fill="none" stroke="#ffd23c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  KI.razred = KI.finale = KI.pokal;
  const KIND = { pokal: 'Cup', finale: 'Final', razred: 'Class cup', dirka: 'Race', dvoboj: 'Duel', kronometer: 'Time trial' };
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10zm2 0h6V8a3 3 0 0 0-6 0z" fill="#fff"/></svg>';
  const stars = (e) => '<span class="ad-st">' + '★'.repeat(e.zvezdice | 0) + '<s>' + '★'.repeat(3 - Math.min(3, e.zvezdice | 0)) + '</s></span>';
  const flags = (e) => { const cs = []; (e.tracks || []).forEach(id => { const c = land(id); if (c && !cs.includes(c)) cs.push(c); }); return cs; };
  const total = (e) => Number(e.km) > 0 ? Number(e.km) : (e.tracks || []).reduce((a, id) => a + lenOf(id, e), 0);

  function card(e, all) {
    const lk = e.stanje === 'zaklenjen', cup = isCup(e), nm = name(e, all), fl = flags(e).slice(0, 3), n = (e.tracks || []).length;
    const pid = cup ? heroOf(e) : (e.tracks || [])[0], own = OVINEK.includes(pid);   // a corner picture already has a car in it: no car drawn over it
    return '<li class="ad-card' + (lk ? ' off' : '') + '"><div class="ad-im" style="background-image:url(' + img(pid) + ')"></div>' +
      '<div class="ad-fl">' + fl.map(c => '<i style="background-image:url(' + flag(c) + ')" title="' + esc(c) + '"></i>').join('') + '</div>' +
      '<span class="ad-km">' + km(total(e)) + (cup ? ' · ' + n + ' races' : '') + '</span><span class="ad-ki" title="' + esc(KIND[e.kind] || '') + '">' + (KI[e.kind] || KI.dirka) + '</span>' + (own ? '' : carOf(e)) +
      '<div class="ad-bt"><div><b>' + esc(nm) + '</b><small>' + esc(KIND[e.kind] || '') + ' · Stage ' + (e.stopnja | 0) + ' ' + stars(e) + '</small></div>' +
      (lk ? '<em>' + LOCK + '</em>' : cup ? '<button type="button" class="go gold" data-cup="' + esc(e.id) + '" aria-label="' + esc(nm) + ': races and cars">OPEN</button>' : '<button type="button" class="go gold" data-go="' + esc(e.id) + '">RACE</button>') + '</div></li>';
  }
  const head = (c, title, sub, back) => '<header>' + (back ? '<button type="button" class="ad-bk" data-cupback aria-label="Back to ' + esc(c.name) + '">‹</button>' : '<em style="background:' + c.c + '">' + (c.icon || '') + '</em>') +
    '<b>' + esc(title) + '</b><small>' + esc(sub) + '</small><button type="button" class="atl-x" data-x aria-label="Close">×</button></header>';
  // the window of a place: c { id, name, c (colour), icon (svg) }, ev its events, all every event, sub the line by its name, empty the line with no events
  function html(c, ev, all, sub, empty) {
    return '<div class="atl-list ad" role="dialog" aria-label="' + esc(c.name) + '">' + head(c, c.name, sub) + (ev.length ? '<ol>' + ev.map(e => card(e, all)).join('') + '</ol>' : '<p>' + esc(empty) + '</p>') + '</div>';
  }
  // a cup's own view (inside .atl-list): its races, the cars it can be driven with, RACE
  function cup(e, all, c) {
    const nm = name(e, all), cs = cars(e), n = (e.tracks || []).length, lk = e.stanje === 'zaklenjen';
    return head(c, nm, n + ' races · ' + km(total(e)), true) +
      '<div class="ad-cup"><div class="ad-hero" style="background-image:url(' + img(heroOf(e)) + ')"><span class="ad-ki">' + (KI[e.kind] || KI.pokal) + '</span><b>' + esc(nm) + '</b><small>' + esc(KIND[e.kind] || 'Cup') + ' · Stage ' + (e.stopnja | 0) + ' ' + stars(e) + '</small></div>' +
      '<ol class="ad-races">' + (e.tracks || []).map((id, i) => '<li><i class="ad-th" style="background-image:url(' + img(id) + ')"></i><i class="ad-f" style="background-image:url(' + flag(land(id)) + ')"></i><div><b>' + (i + 1) + '. ' + esc(place(id)) + '</b><small>' + esc(land(id)) + '</small></div><span>' + (lenOf(id, e) ? km(lenOf(id, e)) : '') + '</span></li>').join('') + '</ol>' +
      '<h4>' + (e.cat ? esc(CLS[e.cat] || '') + ' class: ' : 'Any class: ') + cs.length + (cs.length === 1 ? ' car' : ' cars') + '</h4>' +
      '<div class="ad-cars">' + cs.map(m => '<figure>' + pic(m) + '<figcaption>' + esc(enName(m)) + '</figcaption></figure>').join('') + '</div></div>' +
      '<footer>' + (lk ? '<em>' + LOCK + '</em>' : '<button type="button" class="go gold" data-go="' + esc(e.id) + '">RACE</button>') + '</footer>';
  }
  window.AtlasDogodki = { html, cup, name, _CEL: CEL };
})();
