// Turns a car's speed into engine revs, through five gears.
import { GEARBOX } from '../config/sound.js';
import { clamp, clamp01, damp } from '../core/maths.js';

export const createGearbox = () => ({ gear: 0, revs: 0, load: 0, cut: 0 });

/**
 * `pace` is speed as a share of the car's top speed, `push` how far the throttle is down. Returns 'up' or 'down' when
 * it changes gear, or ''. `revs` ends up between 0 (idle) and 1 (redline).
 */
export function tickGearbox(box, pace, push, grounded, dt) {
  const { tops, up, down, shift, rise, fall } = GEARBOX;
  let changed = '';
  box.cut = Math.max(0, box.cut - dt);
  const share = pace / tops[box.gear];
  if (grounded && box.cut <= 0) {
    if (share > up && box.gear < tops.length - 1) {
      box.gear += 1;
      box.cut = shift;
      changed = 'up';
    } else if (box.gear > 0 && pace < tops[box.gear - 1] * (down + 0.25)) {
      box.gear -= 1;
      changed = 'down';
    }
  }
  const slipping = grounded ? clamp01(push * 0.42 - pace * 1.6) : 0; // wheels spinning up from a standstill
  const free = grounded ? 0 : push * 0.9; // nothing to push against in the air
  const goal = clamp(Math.max(pace / tops[box.gear], slipping, free), 0, 1.04) * (box.cut > 0 ? 0.72 : 1);
  box.revs += (goal - box.revs) * damp(goal > box.revs ? rise : fall, dt);
  box.load += ((box.cut > 0 ? 0 : push) - box.load) * damp(14, dt);
  return changed;
}

/** How loud each of the recordings is at these revs. `marks` are the revs they were made at, in order. */
export function blendRevs(marks, revs, out) {
  out.fill(0);
  if (revs <= marks[0]) out[0] = 1;
  else if (revs >= marks[marks.length - 1]) out[marks.length - 1] = 1;
  else {
    let i = 0;
    while (revs > marks[i + 1]) i += 1;
    const u = (revs - marks[i]) / (marks[i + 1] - marks[i]);
    out[i] = Math.cos((u * Math.PI) / 2);
    out[i + 1] = Math.sin((u * Math.PI) / 2);
  }
  return out;
}
