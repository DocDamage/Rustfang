// What a robot has in its hands: something off the street, or somebody's car.
import { HEAVY, PROP } from '../config/props.js';

const NEVER = -100;

/** `safe` is when this fighter can next be grabbed, `item` what it holds and `at` since when. */
export const createGrab = () => ({ item: null, at: NEVER, safe: NEVER });

export const heldFoe = (f) => (f.tie.kind === 'grab' && f.tie.lead ? f.tie.with : null);
export const isHolding = (f) => Boolean(f.grab.item || heldFoe(f));

/** How it is carried: 'club' over the shoulder, or 'lift' overhead. */
export const holdOf = (f) => f.grab.item?.spec.hold ?? (heldFoe(f) ? 'club' : '');

/** Which move a button makes while the hands are full. */
export function heldMove(f, key) {
  if (key === 'H') return 'hurl';
  if (holdOf(f) === 'lift') return 'smash';
  return f.attack.move?.id === 'swing' ? 'swingBack' : 'swing';
}

/** Share of its running speed a robot keeps with whatever it carries. */
export function paceWith(f) {
  if (f.tie.drag) return Math.max(0.36, 0.86 - 0.28 * f.tie.with.def.mass / f.def.mass);
  const size = f.grab.item?.spec.size ?? (heldFoe(f) ? HEAVY - 1 : 0);
  return 1 - (PROP.slow * size) / f.def.mass;
}
