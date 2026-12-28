import { allied as modeAllied } from '../modes/state.js';
// Alternating grid slots belong to the same crew. Scenery, civilians and event actors have no team.
export function allied(world, a, b) {
  if (!a || !b || a === b) return false;
  const ownerA = a.contestantOwner ?? a;
  const ownerB = b.contestantOwner ?? b;
  if (ownerA === ownerB) return true;
  if (world.bout?.mode) return modeAllied(ownerA, ownerB, world);
  if (world.show?.mode !== 'Team battle') return false;
  const i = world.fighters.indexOf(ownerA);
  const j = world.fighters.indexOf(ownerB);
  return i >= 0 && j >= 0 && i % 2 === j % 2;
}
