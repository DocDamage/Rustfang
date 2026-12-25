// Everything in a place that can be picked up, as { kind, x, y, z, yaw }. The same place always gives the same list.
import { CLUTTER, YARD_MIX } from '../config/clutter.js';
import { createRng } from '../core/rng.js';
import { isClear, pickFrom, placeClutter } from './clutter.js';
import { PAVEMENT_HEIGHT } from './layout.js';

function cityProps({ city, plan }) {
  const big = [
    ...plan.dumpsters.map(([x0, z0, x1, z1]) => ({ kind: 'dumpster', x: (x0 + x1) / 2, y: PAVEMENT_HEIGHT,
      z: (z0 + z1) / 2, yaw: x1 - x0 > z1 - z0 ? Math.PI / 2 : 0 })),
    ...plan.buses.map(([x, z, yaw]) => ({ kind: 'bus', x, y: 0, z, yaw })),
  ];
  const near = ({ x, z }) => big.some((b) => Math.hypot(b.x - x, b.z - z) < 3.4);
  return [...big, ...placeClutter(city, plan.pavements).filter((item) => !near(item))];
}

/** Odds and ends about the stunt arena, wherever its owner left room. */
function yardProps({ colliders, spawn }) {
  const rng = createRng(CLUTTER.seed);
  const items = [];
  for (let i = 0; i < CLUTTER.yardTries && items.length < CLUTTER.yardMost; i++) {
    const [x, z] = [rng.range(-1, 1) * CLUTTER.yardReach, rng.range(-1, 1) * CLUTTER.yardReach];
    const kind = pickFrom(YARD_MIX, rng);
    const yaw = rng.range(0, Math.PI * 2);
    if (Math.hypot(x - spawn.x, z - spawn.z) < 14 || !isClear(colliders, x, 0, z, 3.5)) continue;
    items.push({ kind, x, y: 0, z, yaw });
  }
  return items;
}

export const placeProps = (place) => (place.city ? cityProps(place) : yardProps(place));
