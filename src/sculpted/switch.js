// Drivers and transforming machines use sculpts by default. Crowd sculpts remain opt-in.
import { CROWD, MACHINES } from './ready.js';
import { ALL_IDS } from '../config/fighters.js';

const options = new URLSearchParams(globalThis.location?.search);
const setting = options.get('sculpt');

// These drivers have been rebuilt as realistic figures in assets/drivers, outfits and signature gear included.
export const REBUILT = ['hellblock', 'sawtooth', 'pallbearer', 'gallows', 'guttermaw', 'greasetrap', 'skidrift',
  'tombhaul', 'skyreaver', 'blacktop', 'warbringer', 'machwraith', 'railreaper', 'earthmover'];

export const SCULPTED = {
  on: setting !== '0',
  extras: setting !== null && setting !== '0',
  people: ['rf330d', 'rf001a', 'rf035b'],
  crowd: CROWD,
  drivers: ALL_IDS.filter(id => !REBUILT.includes(id)).flatMap(id => [id, id + '-alt']),
  machines: MACHINES,
};

/** Whether `name` has a sculpt that is to be shown. */
export const isSculpted = (kind, name) => SCULPTED.on &&
  (kind === 'drivers' || kind === 'machines' || SCULPTED.extras) && SCULPTED[kind].includes(name);
