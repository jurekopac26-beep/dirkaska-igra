/* MEDVED 4X4: motor pod haubo (docs/motorji.md). */
(window.GarazaMotorji = window.GarazaMotorji || {})['medved'] = (M) => {
  // visok in širok prostor: velik V8, hladilnik čez vso širino, dva akumulatorja na blatnikih, zavorni ojačevalnik ob steni
  M.vzmeti({ x: 1.64, z: 0.74, s: 1.2 });
  M.hladilnik({ x: 2.12, vis: 0.5, sir: 1.3 });
  M.motor('v8', { x: 1.54, raztegni: [1.3, 1.0, 1.35], barva: 'modra', sesalni: 'alu', okolica: 0.1 });
  M.turbo({ x: 1.95, z: 0.56, y: 0.55, s: 1.25 });
  M.filter({ x: 1.92, z: -0.56, y: 0.65, s: 1.3 });
  M.akumulator({ x: 1.2, z: -0.7, y: 0.45, s: 1.15 });
  M.cip({ x: 1.2, z: 0.68, y: 0.6, s: 1.2 });
  M.zavora({ x: 1.16, z: -0.36, y: 0.6, s: 1.2 });
  M.posoda({ x: 1.42, z: 0.8, y: 0.6 });
  M.varovalke({ x: 1.42, z: -0.78, y: 0.6 });
  M.cev('temna', [[1.92, 0.95, -0.42], [1.97, 1.02, 0], [1.95, 0.9, 0.42]], 0.034);
  M.cev('guma', [[2.06, 0.94, 0.3], [1.98, 0.9, 0.24], [1.88, 0.86, 0.16]], 0.024);
  M.cev('guma', [[2.06, 0.94, -0.3], [1.98, 0.9, -0.24], [1.88, 0.86, -0.16]], 0.024);
  M.cev('rdeca', [[1.25, 1.03, -0.64], [1.34, 1.06, -0.45], [1.42, 1.0, -0.2]], 0.011);
  M.cev('modra', [[1.25, 0.98, 0.62], [1.34, 1.03, 0.45], [1.42, 1.0, 0.2]], 0.011);
};
