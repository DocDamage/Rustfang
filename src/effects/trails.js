// What each machine leaves behind it: tyre marks, tyre smoke, sparks off the road, and black smoke once it is failing.
import { Vector3 } from 'three';
import { CITY } from '../config/city.js';
import { EFFECTS } from '../config/effects.js';
import { ROBOT } from '../config/robot.js';

const spot = new Vector3();
const EVERY = 0.035;
const FAILING = 0.45; // share of armor left when a machine starts to smoke

export function createTrails(kit, gore, skids, moveTrail) {
  const { rng, sparks, dust, jet, flame } = kit;
  const states = new Map();
  const stateOf = (view) => {
    if (!states.has(view)) states.set(view, { left: { on: false }, right: { on: false }, wait: 0 });
    return states.get(view);
  };

  /** Smoke, then sparks and oil, then thick red goo as the armor goes. */
  function fail(f, view) {
    const share = f.armor / f.def.armor;
    if (share > FAILING) return;
    view.spot(rng.range(-0.5, 0.5), f.flip.p > 0.5 ? 3.4 : 1.4, 0.4, spot);
    if (rng.next() < 1 - share) jet(spot.x, spot.y, spot.z, 0, 4, 0, 0.9, EFFECTS.soot, 0.7, -3);
    if (share > 0.25) return;
    if (rng.next() < 0.24) sparks(3, spot.x, spot.y - 0.6, spot.z, 0, 0.6, 0, 7, EFFECTS.spark, 0.2);
    if (rng.next() < 0.3) {
      gore.spill(1, spot.x, spot.y - 0.8, spot.z, 3, f.body.y, { oil: rng.next() < 0.5 });
    }
  }

  /** Welding sparks while the armor grows back. */
  function mend(view) {
    if (rng.next() > 0.3) return;
    view.spot(rng.range(-1, 1), rng.range(0.5, 2.4), rng.range(-1, 1), spot);
    sparks(2, spot.x, spot.y, spot.z, 0, 0.8, 0, 5, EFFECTS.mend, 0.2);
  }

  /** Foam where the hands and the wheels go in, and more of it the faster it swims. */
  function wake(f, x, z, sin, cos) {
    const speed = Math.hypot(f.body.vx, f.body.vz);
    if (speed < 2 && rng.next() > 0.12) return;
    const side = rng.range(-1.3, 1.3);
    const along = rng.range(-1.6, 1.8);
    jet(x + cos * side + sin * along, CITY.water + 0.1, z - sin * side + cos * along, rng.range(-1.5, 1.5),
      rng.range(1.5, 3) + speed * 0.25, rng.range(-1.5, 1.5), rng.range(0.5, 1) + speed * 0.03, EFFECTS.foam, 0.45, 14);
  }

  function burning(view) {
    view.spot(rng.range(-0.9, 0.9), rng.range(0.4, 3.2), rng.range(-0.8, 0.8), spot);
    flame(spot.x, spot.y, spot.z, 1.2, 0.5);
  }

  return (view, dt) => {
    const f = view.fighter;
    if (!f.alive || !view.group.visible) return;
    const state = stateOf(view);
    const { x, y, z, yaw } = view.motion;
    const { afloat } = f.body;
    const grounded = f.body.grounded && !afloat && f.flip.p < 0.3;
    const sliding = grounded && (f.car.drifting || Math.abs(f.car.slip) > 5);
    // Skid marks are drawn for level ground, so curved pieces only get the dust.
    const marking = sliding && !f.body.ride.on;
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    view.rear.forEach(([side, along], i) => {
      if (i > 1) return;
      skids.extend(i ? state.right : state.left, marking, x + cos * side + sin * along, y,
        z - sin * side + cos * along);
    });
    state.wait -= dt;
    if (state.wait > 0) return;
    state.wait = EVERY;
    moveTrail(view);
    fail(f, view);
    if (f.arms.burn > 0) burning(view);
    if (f.mending) mend(view);
    if (afloat) wake(f, x, z, sin, cos);
    if (sliding) {
      const [side, along] = rng.pick(view.rear);
      view.spot(side, 0, along, spot);
      dust(1, spot.x, spot.y, spot.z, 2.4, 1.3, 0xb7b2ac);
    }
    if (f.climb.active && f.climb.up < -8) {
      sparks(3, x - f.climb.nx * 0.9, y + 3.4, z - f.climb.nz * 0.9, f.climb.nx * 0.4, 0.6, f.climb.nz * 0.4, 9,
        EFFECTS.spark);
    }
    const skating = f.body.grounded && !afloat && f.flip.p > 0.7
      && Math.hypot(f.body.vx, f.body.vz) > ROBOT.runSpeed + 1.5;
    if (skating && !f.attack.move) sparks(2, x + sin * 0.8, y + 0.1, z + cos * 0.8, -sin, 0.4, -cos, 8, EFFECTS.spark);
  };
}
