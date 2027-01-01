/* HUDOURNIK 26: motor pod haubo (docs/motorji.md). */
(window.GarazaMotorji = window.GarazaMotorji || {})['hudournik'] = (M) => {
  // ozek prostor za voznikom: V8 nizko v sredini, nad njim zajem zraka, vzmeti ob menjalniku; hladilnika sta v bokih, zato ga tu ni
  M.akumulator({ x: -0.47, z: 0, y: 0, s: 0.85, vrti: 90 });
  M.motor('v8hi', { x: -0.98, y: 0, s: 0.8, raztegni: [1.15, 1, 0.85], barva: 'rdeca', sesalni: 'siva', okolica: 0.12 });
  M.filter({ x: -0.72, z: 0, y: 0.15, s: 0.8, okolica: 0.1 });
  M.turbo({ x: -1.32, z: 0, y: 0.3, okolica: 0.1 });
  M.cip({ x: -0.98, z: 0, y: 0.1, s: 0.75, okolica: 0.12 });
  M.vzmeti({ x: -1.5, z: 0.055, s: 0.6 });
};
