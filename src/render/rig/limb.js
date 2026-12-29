// Two-bone inverse kinematics. Limb bones run down their own -Y axis.
import { Vector3 } from 'three';

const dir = new Vector3();
const bend = new Vector3();
const joint = new Vector3();
const reach = new Vector3();
const previous = new Vector3();
const cross = new Vector3();

/** Builds a bone matrix at `from`, pointing at `to`, with `front` roughly toward +Z. */
export function aimBone(out, from, to, front) {
  const e = out.elements;
  const yx = from.x - to.x;
  const yy = from.y - to.y;
  const yz = from.z - to.z;
  const yl = Math.hypot(yx, yy, yz);
  if (yl < 1e-9) return out.identity().setPosition(from);
  const ux = yx / yl;
  const uy = yy / yl;
  const uz = yz / yl;
  const along = front.x * ux + front.y * uy + front.z * uz;
  let zx = front.x - ux * along;
  let zy = front.y - uy * along;
  let zz = front.z - uz * along;
  let zl = Math.hypot(zx, zy, zz);
  if (zl < 1e-4) {
    // Pick a perpendicular even if the bone runs exactly along X.
    if (Math.abs(ux) < .8) { zx = 0; zy = -uz; zz = uy; }
    else { zx = -uy; zy = ux; zz = 0; }
    zl = Math.hypot(zx, zy, zz);
  }
  zx /= zl;
  zy /= zl;
  zz /= zl;
  e[0] = uy * zz - uz * zy;
  e[1] = uz * zx - ux * zz;
  e[2] = ux * zy - uy * zx;
  e[3] = 0;
  e[4] = ux;
  e[5] = uy;
  e[6] = uz;
  e[7] = 0;
  e[8] = zx;
  e[9] = zy;
  e[10] = zz;
  e[11] = 0;
  e[12] = from.x;
  e[13] = from.y;
  e[14] = from.z;
  e[15] = 1;
  return out;
}

/**
 * Places an upper and lower bone so the limb's end reaches `target`, bending toward `pole`.
 * `front` is +1 when the bones' +Z faces the pole (knees) and -1 when it faces away (elbows).
 * `target` moves to the reachable point when it is too far away.
 */
export function solveLimb(upper, lower, root, target, pole, lengthA, lengthB, front, prior = null, dt = 0) {
  dir.subVectors(target, root);
  let distance = dir.length();
  const longest = (lengthA + lengthB) * 0.996;
  const shortest = Math.abs(lengthA - lengthB) + 0.25;
  if (distance < 1e-4) dir.set(0, -1, 0);
  else dir.multiplyScalar(1 / distance);
  if (distance > longest || distance < shortest) {
    distance = distance > longest ? longest : shortest;
    target.copy(root).addScaledVector(dir, distance);
  }
  bend.copy(pole).addScaledVector(dir, -pole.dot(dir));
  // At a pole crossing the projected direction can reverse by 180 degrees
  // between frames. Carry the previous hinge plane onto the new reach axis,
  // then swivel toward the requested bend, preserving both link lengths.
  if (prior) previous.copy(prior).addScaledVector(dir, -prior.dot(dir));
  const tracked = prior && previous.lengthSq() > 1e-6;
  if (bend.lengthSq() < 1e-6) {
    if (tracked) bend.copy(previous);
    else {
      if (Math.abs(dir.z) < .8) bend.set(0, 0, 1);
      else bend.set(0, 1, 0);
      bend.addScaledVector(dir, -dir.dot(bend));
    }
  }
  bend.normalize();
  if (tracked) {
    previous.normalize();
    const angle = Math.atan2(cross.crossVectors(previous, bend).dot(dir), previous.dot(bend));
    const limit = 16 * dt;
    if (Math.abs(angle) > limit) bend.copy(previous).applyAxisAngle(dir, Math.sign(angle) * limit);
  }
  if (prior) prior.copy(bend);
  const along = (lengthA * lengthA - lengthB * lengthB + distance * distance) / (2 * distance);
  const out = Math.sqrt(Math.max(0, lengthA * lengthA - along * along));
  joint.copy(root).addScaledVector(dir, along).addScaledVector(bend, out);
  reach.copy(bend).multiplyScalar(front);
  aimBone(upper, root, joint, reach);
  aimBone(lower, joint, target, reach);
}
