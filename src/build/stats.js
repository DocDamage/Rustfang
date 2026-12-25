// What a build changes, as the garage shows it: each number beside what the fighter would have without any parts.
import { FIGHTERS } from '../config/fighters.js';
import { defWith, tuneOf } from './tune.js';

const share = (read) => (def, tune) => read(tune);

/** [name, value, how to write it]. More is always better. */
const STATS = [
  ['Armor', (def) => def.armor, (v) => String(Math.round(v))],
  ['Top speed', (def) => def.topSpeed, (v) => `${Math.round(v * 3.6)} km/h`],
  ['Running', share((t) => t.run)], ['Pull away', share((t) => t.accel)], ['Steering', share((t) => t.turn)],
  ['Grip', share((t) => t.grip)], ['Drifting', share((t) => t.drift)], ['Turbo refill', share((t) => t.refill)],
  ['Boost', share((t) => t.boost / t.drain)], ['Climbing', share((t) => t.climb)],
  ['Jumping', share((t) => t.jump * t.leap)], ['Ramming', share((t) => t.ram)],
    ['Throws people', share((t) => t.knock)],
  ['Stands firm', share((t) => 1 / t.give)], ['Blow speed', share((t) => 1 / t.pace)],
  ['Against missiles', share((t) => 1 / t.shots)],
];

export const STAT_NAMES = STATS.map(([name]) => name);

/** Fills `out` with { value, text, change } for each stat, `change` being the share gained or lost. */
export function statsOf(id, parts, out = []) {
  const tune = tuneOf(parts);
  const def = defWith(id, tune);
  const plain = [FIGHTERS[id], tuneOf({})];
  STATS.forEach(([, read, write], i) => {
    const value = read(def, tune);
    const change = value / read(...plain) - 1;
    const percent = Math.round(change * 100);
    out[i] = { value, change, text: write ? write(value) : percent ? `${percent > 0 ? '+' : ''}${percent}%` : '' };
  });
  return out;
}
