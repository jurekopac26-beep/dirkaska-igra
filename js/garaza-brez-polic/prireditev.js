/* PREDLOG (garaza-brez-polic.html): današnja garaža prirejena v pomnilniku; js/garage3d.js na disku ostane tak, kot je.
   Vsaka zamenjava mora najti svoje mesto natanko enkrat, sicer se predlog ustavi z napako (garaža se je na main spremenila). */
window.BREZPOLIC = (() => {
  'use strict';
  const B = { v: '1', n: null };
  const zamenjaj = (src, kaj, s) => { const i = src.indexOf(kaj); if (i < 0 || src.indexOf(kaj, i + 1) >= 0) throw new Error('brez polic: ne najdem enega samega mesta: ' + kaj.slice(0, 60)); return src.slice(0, i) + s + src.slice(i + kaj.length); };
  B.garaza = (g, v) => {
    B.v = v; const z = (a, b) => { g = zamenjaj(g, a, b); };
    // police za avtom ni
    z('const RGL = { on: true, left:', 'const RGL = { on: ' + (B.regal ? 'true' : 'false') + ', left:');
    // nič na policah se ne klikne (police ni)
    z('const tapAll = () => (RGL.items || []).concat(FRONT.items)', 'const tapAll = () => []');
    // soba: svetloba, pohištvo, kamera iz predloga
    z("  function roomPatch(sh, mapFrag, call) {", "  function roomPatch(sh, mapFrag, call) { if (window.BREZPOLIC.svetloba) ROOMLIGHT_GLSL = window.BREZPOLIC.svetloba(ROOMLIGHT_GLSL);");
    z('  function finishPieces() {', '  function finishPieces() { if (window.BREZPOLIC.pohistvo) window.BREZPOLIC.pohistvo(pieces, WALLS, FREE, ROOM);');
    z('  function fitShift(top, bottom) {', '  window.BREZPOLIC.n = { roomLit, HOME, FIRST, WIDE, rig, user, CAM, SHIFT, ROOM, pieces, WALLS, FREE, tallFov, camAt, TTD, get HV() { return HV; }, get W() { return W; }, get H() { return H; }, get tt() { return tt; }, get camera() { return camera; }, get scene() { return scene; }, get renderer() { return renderer; }, get AHEAD() { return AHEAD; }, get POST() { return POST; }, get cur() { return cur; } };\n' +
      '  function fitShift(top, bottom) { if (window.BREZPOLIC.okvir) return window.BREZPOLIC.okvir(top, bottom);');
    z('  function placeCamera(dt) {', '  function placeCamera(dt) { if (window.BREZPOLIC.kamera && window.BREZPOLIC.kamera(dt, camera)) return;');
    z('  function overChest(mk, p0, b) {', '  function overChest(mk, p0, b) { return mk(p0);');
    return g;
  };
  B.stran = (t, g, v) => {
    const u = URL.createObjectURL(new Blob([g], { type: 'text/javascript' }));
    window.name = '';
    // (zbiralnik: kocka odsevov avta in materiali zadnjih prehodov, da ju predlog lahko nastavi)
    const zbir = '<script>(() => { const R = THREE.WebGLCubeRenderTarget; window.__kocke = []; THREE.WebGLCubeRenderTarget = class extends R { constructor(...a) { super(...a); window.__kocke.push(this); } }; const M = THREE.ShaderMaterial; window.__materiali = []; THREE.ShaderMaterial = class extends M { constructor(p) { super(p); if (window.__naMaterial) window.__naMaterial(this); else window.__materiali.push(this); } }; })();<\/script>';
    const zac = zbir + '<script>window.BREZPOLIC_V = "' + v + '";<\/script><script src="js/garaza-brez-polic/prireditev.js"><\/script><script src="js/garaza-brez-polic/pohistvo.js"><\/script><script src="js/garaza-brez-polic/soba.js"><\/script><script src="js/garaza-brez-polic/kamera.js"><\/script>';
    t = zamenjaj(t, '<html', '<html data-brezpolic="' + v + '"');
    t = zamenjaj(t, '</head>', '<link rel="stylesheet" href="css/garaza-brez-polic.css">\n</head>');
    t = zamenjaj(t, '<script src="js/garage3d.js"></script>', zac + '<script src="' + u + '"><\/script>');
    return zamenjaj(t, '</body>', ['risbe', 'meni', 'deli'].map(n => '<script src="js/garaza-brez-polic/' + n + '.js"><\/script>').join('\n') + '\n</body>');
  };
  B.v = window.BREZPOLIC_V || B.v;
  return B;
})();
