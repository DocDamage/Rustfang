// Heavy blows take things off people: an arm, a wheel, or something they brought from the garage.
import { takeOff, refit } from '../build/dress.js';
import { LOOSE, LOSS } from '../config/loss.js';
import { SLOTS } from '../config/parts.js';

/** Sends a part off along the blow that took it. */
function fling(f, kind, hit, world) {
  const { x, y, z } = f.body;
  const { rng } = world;
  const force = Math.hypot(hit?.vx ?? 0, hit?.vz ?? 0);
  const [along, up] = LOSS.fling;
  const [dx, dz] = force > 1 ? [hit.vx / force, hit.vz / force] : [Math.sin(f.yaw), Math.cos(f.yaw)];
  const item = world.props.spawn(kind, x, y + 2.4, z, dx * along + rng.range(-5, 5), up * rng.range(0.7, 1),
    dz * along + rng.range(-5, 5));
  if (item) Object.assign(item, { tint: f.def.signature, from: f.def.id, bornAt: world.time });
  return item;
}

/** Tears off 'arm' or 'wheel'. */
export function tear(f, what, hit, world) {
  const { loss } = f;
  loss[what] = true;
  loss[`${what}Torn`] = true;
  loss.spare[what] = null;
  loss.at = world.time;
  if (what === 'wheel') loss.side = world.rng.next() < 0.5 ? -1 : 1;
  refit(f);
  world.events.emit('torn', { target: f, by: hit?.from ?? null, what, item: fling(f, what, hit, world) });
}

/** Knocks the garage part out of a slot. */
export function loosen(f, slot, hit, world) {
  const part = takeOff(f, slot);
  f.loss.looseAt = world.time;
  world.events.emit('loosened', { target: f, by: hit?.from ?? null, part, item: fling(f, part, hit, world) });
}

/** What a heavy blow may do besides hurting. */
export function batter(f, hit, world) {
  const { loss } = f;
  const { rng, time } = world;
  const share = f.armor / f.def.armor;
  if (share < LOSS.below && time - loss.at > LOSS.apart) {
    const left = ['arm', 'wheel'].filter((what) => !loss[`${what}Torn`]);
    if (left.length && rng.next() < LOSS.tear) {
      tear(f, rng.pick(left), hit, world);
      return;
    }
  }
  if (share >= LOOSE.below || time - loss.looseAt < LOOSE.apart) return;
  const on = SLOTS.filter((slot) => f.fit[slot]);
  if (on.length && rng.next() < LOOSE.chance) loosen(f, rng.pick(on), hit, world);
}

/** Junk plating takes a missile for its owner, once. */
export function soakUp(f, hit, world) {
  if (hit.kind !== 'blast' || !f.tune.absorbs) return false;
  world.events.emit('soaked', { target: f, by: hit.from });
  loosen(f, 'armor', hit, world);
  return true;
}
