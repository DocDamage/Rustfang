// Keep the dash button down and the robot drops into a slide, low enough to go under things.
import { PARKOUR } from '../config/traversal.js';
import { ROBOT } from '../config/robot.js';
import { ACT, isHeld } from '../core/input/actions.js';
import { coveredBetween } from '../physics/queries.js';
import { turnToward, yawOf } from '../core/maths.js';
import { readWish } from '../robots/steering.js';

const blockedAbove = ({ body: b, driver }, world) => (
  coveredBetween(world.colliders, b.x, b.z, 0.6, b.y + 0.5, b.y + (driver?.height??ROBOT.height)));

export function endSlide(f) {
  f.slide.on = false;
  f.body.height = f.driver?.height??ROBOT.height;
}

/** Returns true while the slide owns movement. */
export function tickSlide(f, cmd, dt, world) {
  const b = f.body;
  const { slide } = f;
  const speed = Math.hypot(b.vx, b.vz);
  const held = isHeld(cmd, ACT.dash);
  if (!slide.on) {
    const justDashed = f.dash.time <= 0 && world.time - f.marks.dash < 0.5 && f.marks.dash > slide.from;
    if (!held || !justDashed || !b.grounded || f.attack.move || speed < PARKOUR.slideMin) return false;
    slide.on = true;
    slide.from = f.marks.dash;
    slide.speed = Math.max(speed, PARKOUR.slideStart);
    b.height = f.driver ? .94 : PARKOUR.slideHeight;
    world.events.emit('slide', f);
  }
  // Downhill keeps a slide going.
  slide.speed -= (PARKOUR.slideDecel + b.climbRate * 0.9) * dt;
  const stuck = blockedAbove(f, world);
  if ((!held || slide.speed < PARKOUR.slideMin || !b.grounded || f.attack.move) && !stuck) {
    endSlide(f);
    return false;
  }
  if (stuck) slide.speed = Math.max(slide.speed, PARKOUR.slideMin);
  const w = readWish(cmd);
  let yaw = speed > 1 ? yawOf(b.vx, b.vz) : f.yaw;
  if (w.size > 0.2) yaw = turnToward(yaw, yawOf(w.x, w.z), PARKOUR.slideSteer * dt);
  b.vx = Math.sin(yaw) * slide.speed;
  b.vz = Math.cos(yaw) * slide.speed;
  if (!b.grounded) b.vy -= ROBOT.gravity * dt;
  f.yaw = yaw;
  return true;
}
