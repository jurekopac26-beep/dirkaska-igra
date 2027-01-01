/* MEDVED 4X4: motor pod haubo (docs/motorji.md). */
(window.GarazaMotorji = window.GarazaMotorji || {})['medved'] = (M) => {
  // visok in širok prostor: velik V8, hladilnik čez vso širino, dva akumulatorja na blatnikih, zavorni ojačevalnik ob steni
  M.vzmeti({ z: 0.76, s: 1.2 });
  M.hladilnik({ x: 2.12, vis: 0.5, sir: 1.3 });
  M.motor('v8', { x: 1.55, s: 1.45, barva: 'modra', sesalni: 'alu', okolica: 0.1 });
  M.turbo({ x: 1.95, z: 0.56, y: 0.55, s: 1.25 });
  M.filter({ x: 1.92, z: -0.56, y: 0.85, s: 1.3 });
  M.akumulator({ x: 1.2, z: -0.7, y: 0.9, s: 1.15 });
  M.cip({ x: 1.2, z: 0.68, y: 0.9, s: 1.2 });
  M.zavora({ x: 1.16, z: -0.36, y: 0.75, s: 1.2 });
  M.posoda({ x: 1.72, z: 0.8, y: 0.8 });
  M.varovalke({ x: 1.74, z: -0.78, y: 0.9 });
  M.cev('temna', [[1.92, 1.0, -0.42], [1.97, 1.06, 0], [1.95, 0.9, 0.42]], 0.034);
  M.cev('guma', [[2.06, 0.94, 0.3], [1.98, 0.9, 0.24], [1.88, 0.86, 0.16]], 0.024);
  M.cev('guma', [[2.06, 0.94, -0.3], [1.98, 0.9, -0.24], [1.88, 0.86, -0.16]], 0.024);
  M.cev('rdeca', [[1.25, 1.08, -0.64], [1.34, 1.1, -0.45], [1.42, 1.0, -0.2]], 0.011);
  M.cev('modra', [[1.25, 1.06, 0.62], [1.34, 1.08, 0.45], [1.42, 1.0, 0.2]], 0.011);
  M.obloga({ sirina: 0.1 });
};
