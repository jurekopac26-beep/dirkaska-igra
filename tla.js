// Risana tla: THREE.Raycaster ne; lasten indeks trikotnikov VSEH mrež, ki so tla (teren groundH + tapini-breg + cesta), + kontrola z Raycasterjem
module.exports = (W) => {
  const CL = 3, M = new Map(); let n = 0;
  W.scene.updateMatrixWorld(true);
  W.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const m = [].concat(o.material)[0], K = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '';
    if (o.name !== 'tapini-breg' && !/\|cesta$/.test(K)) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, v = new W.THREE.Vector3(), g = (k) => { v.fromBufferAttribute(p, ix ? ix.getX(k) : k).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };
    for (let k = 0, c = ix ? ix.count : p.count; k + 2 < c; k += 3) { const t = [g(k), g(k + 1), g(k + 2)], X = t.map(a => a[0]), Z = t.map(a => a[2]); n++;
      for (let a = Math.floor(Math.min(...X) / CL); a <= Math.floor(Math.max(...X) / CL); a++) for (let b = Math.floor(Math.min(...Z) / CL); b <= Math.floor(Math.max(...Z) / CL); b++) { const q = a + '_' + b; (M.get(q) || M.set(q, []).get(q)).push(t); } } });
  const f = (x, z) => { let h = W.out.groundH(x, z); for (const [A, B, C] of M.get(Math.floor(x / CL) + '_' + Math.floor(z / CL)) || []) {
    const d = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-9) continue;
    const u = ((x - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (z - A[2])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) h = Math.max(h, A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1])); } return h; };
  f.n = n; return f; };
