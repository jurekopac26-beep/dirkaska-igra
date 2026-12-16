// Kariera Atlas: the truck depot hooked to the map (#1573 on #1572). The map (js/kariera-atlas-zemljevid.js, MenuAtlas) draws the place
// itself (AtlasSvet: the depot's hall and lorries); a tap on the capsule TRUCK DEPOT opens the window (js/kariera-mesta-ui.js) with the
// view the game's bridge gives (MenuBridge.kariera().mesta: depo, start). start: the depot's race in its lent truck (js/game.js depoStart).
// Outside the career (no views) a tap opens nothing; a file missing: the map's own list.
(function () {
  'use strict';
  const M = window.KarieraMesta, A = window.MenuAtlas;
  if (!M || !M.ui || !A || typeof A.on !== 'function') return;
  const sl = () => !!(window.Lang && window.Lang.cur === 'sl');
  let w = null;   // (one window at a time)
  // the map lives in the menu's shadow root (css/menu.css there): the windows' styles are linked into it once, the page's link does not reach it
  const css = (el) => {
    const r = el && el.getRootNode && el.getRootNode();
    if (!r || r === document || !r.querySelector || r.querySelector('#km-css')) return;
    const l = document.createElement('link'); l.id = 'km-css'; l.rel = 'stylesheet'; l.href = 'css/kariera-mesta.css';
    (r.firstChild ? r.insertBefore(l, r.firstChild) : r.appendChild(l));
  };
  const odpri = (fn) => (o) => {
    const m = o && o.view && o.view.mesta; if (!m) return;
    if (w) w.close();
    css(o.root);
    w = fn(o.root, m);
  };
  A.on('truck', odpri((root, m) => M.ui.depo(root, { view: m.depo, sl: sl(), start: (id) => !!(m.start && m.start(id)), close: () => { w = null; } })));
  M.priklop = { okno: () => w };
})();
