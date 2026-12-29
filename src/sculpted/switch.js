// Drivers and transforming machines use sculpts by default. Crowd sculpts remain opt-in.
import { CROWD, MACHINES } from './ready.js';
import { ALL_IDS } from '../config/fighters.js';

const options = new URLSearchParams(globalThis.location?.search);
const setting = options.get('sculpt');

export const SCULPTED = {
  on: setting !== '0',
  extras: setting !== null && setting !== '0',
  people: ['rf330d', 'rf001a', 'rf035b'],
  crowd: CROWD,
  drivers: ALL_IDS.flatMap(id => [id, id + '-alt']),
  machines: MACHINES,
};

/** Whether `name` has a sculpt that is to be shown. */
export const isSculpted = (kind, name) => SCULPTED.on &&
  (kind === 'drivers' || kind === 'machines' || SCULPTED.extras) && SCULPTED[kind].includes(name);
