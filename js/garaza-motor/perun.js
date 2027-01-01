/* PERUN V12: motor pod haubo (docs/motorji.md). */
(window.GarazaMotorji = window.GarazaMotorji || {})['perun'] = (M) => {
  // nizek klinast nos: ploščat V12 vzdolžno med kolesnima prostoroma, hladilnik nagnjen nazaj v nizkem sprednjem delu
  M.vzmeti({ x: 1.33, z: 0.46, y: 0.8, s: 1.15, nosilec: true });
  const h = M.hladilnik({ x: 1.93, vis: 0.24, sir: 1.3, nagib: 20 });
  M.motor('v12', { x: 1.37, raztegni: [1.1, 0.82, 1.1], barva: 'rdeca', sesalni: 'alu', okolica: 0.1 });
  M.turbo({ x: 1.72, z: 0.58, y: 0.7 });
  M.filter({ x: 1.72, z: -0.58, y: 0.9 });
  M.akumulator({ x: 1.0, z: -0.36, y: 1, vrti: 90 });
  M.cip({ x: 1.0, z: 0.4, y: 1, vrti: 90 });
  M.cev('temna', [[1.66, 0.52, 0.5], [1.74, 0.5, 0.2], [1.74, 0.5, -0.2], [1.72, 0.52, -0.48]], 0.024);
  M.cev('guma', [[1.79, 0.47, 0.3], [1.72, 0.47, 0.26], [1.66, 0.47, 0.16]], 0.018);
  M.cev('guma', [[1.79, 0.47, -0.3], [1.72, 0.47, -0.26], [1.66, 0.47, -0.16]], 0.018);
  M.cev('rdeca', [[1.03, 0.66, -0.32], [1.08, 0.68, -0.2], [1.14, 0.62, -0.08]], 0.008);
  M.cev('modra', [[1.03, 0.66, 0.36], [1.08, 0.68, 0.22], [1.14, 0.62, 0.08]], 0.008);
};
