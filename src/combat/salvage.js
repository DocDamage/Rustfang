// Putting oneself back together with whatever is lying about.
import { putOn, refit } from '../build/dress.js';
import { LOSS } from '../config/loss.js';
import { PARTS } from '../config/parts.js';

const lies = (item, world) => item.spec.spare && (item.state === 'lying' || item.state === 'loose')
  && world.time - (item.bornAt ?? -100) > LOSS.settle;

/** What this fighter could mend with something: 'arm', 'wheel', the slot of a garage part it has lost, or ''. */
export function useFor(f, item) {
  const { part } = item.spec;
  if (part && f.lost[PARTS[part].slot]) return PARTS[part].slot;
  const { arm, wheel } = f.loss;
  if (item.kind === 'arm' && arm) return 'arm';
  if (wheel && (item.kind === 'wheel' || item.kind === 'axle' || !arm)) return 'wheel';
  return arm ? 'arm' : '';
}

function bolt(f, item, use, world) {
  const { rng } = world;
  if (item.spec.part && use === PARTS[item.spec.part].slot) putOn(f, item.spec.part);
  else {
    f.loss[use] = false;
    // It never quite fits.
    f.loss.spare[use] = { size: rng.pick(LOSS.sizes) * rng.range(0.95, 1.05),
      tint: item.tint ?? null, kind: item.kind };
    refit(f);
  }
  world.props.use(item);
  world.events.emit('fitted', { by: f, use, part: item.spec.part ?? null, item });
}

/** Uses a loose part for repairs, if it is good for any. */
export function salvage(f, item, world) {
  const use = item.spec.spare ? useFor(f, item) : '';
  if (!use) return false;
  bolt(f, item, use, world);
  return true;
}

/** A garage part in hand goes on when its holder flips, whatever was there before. */
export function boltOnHeld(f, world) {
  const { item } = f.grab;
  if (!item?.spec.part) return;
  f.grab.item = null;
  const old = putOn(f, item.spec.part);
  world.props.use(item);
  if (old) {
    const { x, y, z } = f.body;
    const fallen = world.props.spawn(old, x, y + 2, z, world.rng.range(-6, 6), 8, world.rng.range(-6, 6));
    if (fallen) Object.assign(fallen, { tint: null, from: f.def.id, bornAt: world.time });
  }
  world.events.emit('fitted', { by: f, use: PARTS[item.spec.part].slot, part: item.spec.part, item });
}

const needs = (f) => f.loss.arm || f.loss.wheel || Object.values(f.lost).some(Boolean);

/** Everybody who has lost something picks up what they drive or walk over. */
export function tickSalvage(world) {
  for (const f of world.fighters) {
    if (!f.alive || f.state !== 'ok' || f.gasp.on || f.tie.kind || !needs(f)) continue;
    const { x, y, z } = f.body;
    for (const item of world.props.awake) {
      if (!lies(item, world) || Math.abs(item.y - y) > LOSS.high) continue;
      if (Math.hypot(item.x - x, item.z - z) < LOSS.reach && salvage(f, item, world)) break;
    }
  }
}
