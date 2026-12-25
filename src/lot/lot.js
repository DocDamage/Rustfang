// The back lot as a place: a fence, a few things to drive at, and room for a turntable.
import { buildArena } from '../arena/build.js';
import { LOT } from '../config/lot.js';

export function lotPlan() {
  const plan = buildArena({ name: LOT.name, spawn: LOT.spawn, pieces: LOT.pieces }, LOT);
  plan.kind = 'lot';
  plan.pickups = LOT.pickups;
  plan.props = LOT.props.map(([kind, x, z, yaw]) => ({ kind, x, y: 0, z, yaw }));
  return plan;
}
