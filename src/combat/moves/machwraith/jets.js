import { COMBAT } from '../../../config/combat.js';

export const jetFist = { id: 'jet_fist', input: 'HH', label: 'Jet Fist', kind: 'knock', heavy: true, still: true,
  startup: 0.22, active: 0.16, recovery: 0.36, chain: 0.44, damage: COMBAT.heavy + 4, reach: 2.6, radius: 1.75,
  knock: [38, 9], stop: 0.13 };

export const kick = { id: 'machwraith_kick', input: 'LLL', label: 'Machwraith Kick', kind: 'launch', heavy: true,
  startup: 0.15, active: 0.18, recovery: 0.25, chain: 0.36, damage: COMBAT.heavy, reach: 2.35, radius: 2.1,
  knock: [15, 21], stop: 0.12,
  onActive(f) {
    if (f.attack.hopped) return;
    f.attack.hopped = true;
    Object.assign(f.body, { grounded: false, vy: 9 });
  },
  onStart(f) { f.attack.hopped = false; },
};

export const exhaustSweep = { id: 'exhaust_sweep', input: 'LHL', label: 'Exhaust Sweep', kind: 'knock', heavy: true,
  startup: 0.18, active: 0.26, recovery: 0.5, chain: 0.79, damage: COMBAT.heavy, reach: 0, radius: 3.8,
  knock: [28, 8], stop: 0.11 };

export const sonicDash = { id: 'sonic_dash', input: 'DH', label: 'Sonic Dash', kind: 'knock', heavy: true,
  startup: 0.13, active: 0.25, recovery: 0.39, chain: 0.51, damage: COMBAT.heavy + 1, reach: 1.6, radius: 1.54,
  knock: [30, 11], stop: 0.12, still: true, speed: 47,
  onActive(f) {
    f.body.vx = f.attack.dirX * this.speed;
    f.body.vz = f.attack.dirZ * this.speed;
  },
};
