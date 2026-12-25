// Every part in the garage, six slots of four. A build names one part per slot, or none for what the fighter came with.
import armor from './parts/armor.js';
import engine from './parts/engine.js';
import front from './parts/front.js';
import guns from './parts/guns.js';
import junk from './parts/junk.js';
import wheels from './parts/wheels.js';

const BY_SLOT = { front, engine, wheels, armor, guns, junk };

export const SLOTS = Object.keys(BY_SLOT);
export const SLOT_NAMES = { front: 'Front and fists', engine: 'Engine and dash', wheels: 'Wheels and climbing',
  armor: 'Armor', guns: 'Guns', junk: 'Junk' };

export const PARTS = {};
for (const slot of SLOTS) {
  for (const [id, part] of Object.entries(BY_SLOT[slot])) PARTS[id] = { ...part, id, slot };
}

export const PART_IDS = Object.keys(PARTS);
export const partsIn = (slot) => Object.keys(BY_SLOT[slot]);

/** Two for every slot from the start. The rest come off other people. */
export const STARTERS = ['snowplow', 'ramskull', 'blownv8', 'diesel', 'slicks', 'monster', 'boilerplate', 'stripped',
  'twin', 'shotgun', 'clownhorn', 'hoodskull'];
