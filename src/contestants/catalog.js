import { ARMORIES } from './weapons.js';

const entry = (key, name, input, group, seconds = 2) => ({ key, name, input, group, seconds });
const moveKeys = [
  ['light', 'Light'], ['light2', 'Light ×2'], ['light3', 'Light ×3'], ['heavy', 'Heavy'],
  ['forward', 'Forward + Heavy'], ['back', 'Back + Heavy'], ['counter', 'Slip → Light'],
  ['dash', 'Dash → Light'], ['slide', 'Slide → Heavy'], ['air', 'Air + Light'], ['airHeavy', 'Air + Heavy'],
  ['grab', 'Grab'], ['finish', 'Finisher'], ['guardLight', 'Guard + Light'], ['guardHeavy', 'Guard + Heavy'],
  ['dashHeavy', 'Dash → Heavy'], ['joint', 'Grab robot → Light'], ['super', 'Super'], ['ultimate', 'Ultimate'],
];
export const travel = [
  ['guard', 'Guard', 'Guard'], ['sidestep', 'Slip / Sidestep', 'Direction + Guard'],
  ['sprint', 'Sprint', 'Move + Dash'],
  ['vault', 'Vault / Mantle', 'Dash toward a ledge'], ['wall', 'Wall climb and kick', 'Hold Jump at a wall → Jump'],
  ['bar', 'Swing and release', 'Grab a bar → Jump'], ['rail', 'Rail traverse', 'Grab at a rail'],
  ['zipline', 'Zipline', 'Grab at the line'], ['swim', 'Swim / Dive', 'Move in water → Guard'],
];
const pairMoves = [
  ['exit-car', 'Exit vehicle', 'Board / exit in vehicle mode'],
  ['enter-car', 'Board vehicle', 'Board beside the car'],
  ['exit-robot', 'Exit robot', 'Board / exit in robot mode'],
  ['enter-robot', 'Board robot', 'Board beside the robot'],
  ['recall', 'Recall matching machine', 'Recall → Board / exit'],
];

export function contestantLibrary(spec, paired) {
  const moves = moveKeys.filter(([key]) => spec.moves[key]).map(([key, input]) =>
    entry(key, spec.moves[key].name, input, ['super', 'ultimate'].includes(key) ? 'Specials' : 'Combat',
      key === 'ultimate' ? 4 : 2.3));
  moves.push(...Object.entries(ARMORIES[spec.id]).map(([key, move]) =>
    entry(key, move.name, 'Cycle weapon → Fire', 'Weapons', 2.0)));
  moves.push(...travel.map(([key, name, input]) => entry(key, name, input, 'Traversal', 2.45)));
  if (paired) {
    moves.unshift(entry('showcase', spec.id === 'mara' ? 'Read, Hook, Reboard' : 'Drift, Switch Kick, Reboard',
      'Showcase route', 'Showcase', 9.5));
    moves.push(...pairMoves.map(([key, name, input]) =>
      entry(key, name, input, 'Partnership', key === 'recall' ? 5 : 2.8)));
  }
  return moves;
}
