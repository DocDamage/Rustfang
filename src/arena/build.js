// Builds a playable arena from a layout: { name, spawn: [x, z, degrees], pieces: [{ k, x, y, z, r, w, l, h }] }.
import { ARENA } from '../config/arena.js';
import { addBox, createColliders } from '../physics/colliders.js';
import { PIECES, tidyPiece } from './pieces.js';
import { createShaper } from './shaping.js';

function addWalls(colliders, { reach, wall, thick }) {
  const out = reach + thick;
  addBox(colliders, -out, 0, reach, out, wall, out);
  addBox(colliders, -out, 0, -out, out, wall, -reach);
  addBox(colliders, reach, 0, -reach, out, wall, reach);
  addBox(colliders, -out, 0, -reach, -reach, wall, reach);
}

/**
 * The same shape of plan as the city: colliders, perches, zones, dummy homes and a spawn point. `ground` says how far
 * it reaches and how high and thick the wall round it is.
 */
export function buildArena(layout, ground = ARENA) {
  const plan = {
    kind: 'arena', name: layout.name, colliders: createColliders(ground.reach + ground.thick - 1),
    perches: { bars: [], ropes: [] }, zones: [], homes: [], parts: [], spawn: { x: 0, z: 0, yaw: 0 },
  };
  addWalls(plan.colliders, ground);
  layout.pieces.forEach((raw, i) => {
    const piece = tidyPiece(raw, ground.reach);
    if (!piece) return;
    const shaper = createShaper(plan, piece, i);
    PIECES[piece.k].build(shaper, piece);
    plan.parts.push(shaper.part);
  });
  const [x, z, degrees] = layout.spawn;
  plan.spawn = { x, z, yaw: (degrees * Math.PI) / 180 };
  return plan;
}
