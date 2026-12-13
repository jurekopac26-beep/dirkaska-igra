// ph/m25/fix41_25.js: copy of ph/m18/fix41m.js for message 25 (game_k25: the cabinet moved 0.5 m toward the camera, ?pcm=-0.5, and
// with ?c4=1 its top longer: half-angle 0.23 instead of 0.185). The centre and the half-angle come from window.__FIX41 = { cx, cz, b }
// (defaults: pcm -0.5 and c4: centre (-1.12274, -3.42952), |b| < 0.2295); the radii are unchanged (9.3635 .. 10.008).
// The drawers' mesh reaches under the shelf's top. At a high pixel ratio the game's 2-sample target lets the edge-on walls of the two open
// drawers show through the top as 1 px lines. __fix41() drops, in that mesh's shader only, the fragments that the shelf's top face hides
// from the main camera: the line of sight through the fragment crosses the top face. The mesh has nothing above the top (checked: its
// highest vertex is below 0.9715), so a fragment that claims to be above it is the same artefact (a position carried past the wall's edge).
// The game's own shader hook on that material is kept and called first; only the program's cache key gets a suffix.
window.__fix41 = function (idx) {
  const o = Garage3D.scene.children[idx || 41], m = o.material, P = Object.assign({ cx: -1.12274, cz: -3.42952, b: 0.2295 }, (window.__FIX41 || {}));
  if (m.userData.__fix41) return 'already';
  const obc = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    obc.call(this, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpFix;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWpFix = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWpFix;')
      .replace('void main() {', 'void main() {\n' +
        '  if (cameraPosition.y > 0.9715 && vWpFix.y < cameraPosition.y - 0.05) {\n' +
        '    float tFix = (0.9715 - cameraPosition.y) / (vWpFix.y - cameraPosition.y);\n' +
        '    vec2 qFix = (cameraPosition + (vWpFix - cameraPosition) * tFix).xz - vec2(' + P.cx.toFixed(6) + ', ' + P.cz.toFixed(6) + ');\n' +
        '    float rFix = length(qFix), bFix = atan(qFix.x, qFix.y) - 0.3;\n' +
        '    if (rFix > 9.3635 && rFix < 10.008 && abs(bFix) < ' + P.b.toFixed(6) + ') discard;\n' +
        '  }\n');
    if (!/vWpFix = /.test(sh.vertexShader) || !/rFix/.test(sh.fragmentShader)) console.log('fix41: patch did not apply');
  };
  m.customProgramCacheKey = function () { return key.call(this) + 'Fix41_' + P.cx.toFixed(4) + '_' + P.b.toFixed(4); };
  m.userData.__fix41 = true; m.needsUpdate = true; return key.call(m);
};
