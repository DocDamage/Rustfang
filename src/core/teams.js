import { allied as modeAllied } from '../modes/state.js';
// Alternating grid slots belong to the same crew. Scenery, civilians and event actors have no team.
export function allied(world, a, b) {
  if (world.bout?.mode) return modeAllied(a, b, world);
  if (world.show?.mode !== 'Team battle' || a === b || !a || !b) return false;
  const i = world.fighters.indexOf(a);
  const j = world.fighters.indexOf(b);
  return i >= 0 && j >= 0 && i % 2 === j % 2;
}
