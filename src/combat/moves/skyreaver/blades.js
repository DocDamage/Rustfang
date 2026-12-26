// H L, and H H: a wing where an arm was expected, and an engine where a fist was.
import { COMBAT } from '../../../config/combat.js';

/** The whole wing, held out and swung round in front of him. Everybody there gets some of it. */
export const wingScythe = { id: 'wing_scythe', input: 'HL', label: 'Wing Scythe', kind: 'knock', startup: 0.17,
  active: 0.12, recovery: 0.26, chain: 0.28, damage: COMBAT.light + 5, reach: 2.4, radius: 3.1, knock: [13, 5],
  stop: 0.08, heavy: true };

/** Lands like an express train. Meets a shield, or nobody, and the train goes on without him. */
export const thrusterPunch = { id: 'thruster_punch', input: 'HH', label: 'Thruster Punch', kind: 'knock',
  startup: 0.24, active: 0.12, recovery: 0.46, chain: 0.52, damage: COMBAT.heavy, reach: 2.9, radius: 2.1,
  knock: [50, 9], stop: 0.17, heavy: true, open: 0.42,
  onActive(f, world) {
    const { attack: a, body: b } = f;
    if (a.landed || a.time < this.startup + this.active) return;
    Object.assign(b, { vx: a.dirX * 16, vz: a.dirZ * 16 });
    f.openUntil = world.time + this.open;
  } };
