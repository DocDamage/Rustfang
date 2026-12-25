// Two-bone inverse kinematics. Limb bones run down their own -Y axis.
import { Vector3 } from 'three';

const dir = new Vector3();
const bend = new Vector3();
const joint = new Vector3();
const reach = new Vector3();

/** Builds a bone matrix at `from`, pointing at `to`, with `front` roughly toward +Z. */
export function aimBone(out, from, to, front) {
  const e = out.elements;
  const yx = from.x - to.x;
  const yy = from.y - to.y;
  const yz = from.z - to.z;
  const yl = Math.hypot(yx, yy, yz) || 1;
  const ux = yx / yl;
  const uy = yy / yl;
  const uz = yz / yl;
  const along = front.x * ux + front.y * uy + front.z * uz;
  let zx = front.x - ux * along;
  let zy = front.y - uy * along;
  let zz = front.z - uz * along;
  const zl = Math.hypot(zx, zy, zz);
  if (zl < 1e-4) {
    zx = 0;
    zy = -uz;
    zz = uy;
  } else {
    zx /= zl;
    zy /= zl;
    zz /= zl;
  }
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
export function solveLimb(upper, lower, root, target, pole, lengthA, lengthB, front) {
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
  if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1);
  bend.normalize();
  const along = (lengthA * lengthA - lengthB * lengthB + distance * distance) / (2 * distance);
  const out = Math.sqrt(Math.max(0, lengthA * lengthA - along * along));
  joint.copy(root).addScaledVector(dir, along).addScaledVector(bend, out);
  reach.copy(bend).multiplyScalar(front);
  aimBone(upper, root, joint, reach);
  aimBone(lower, joint, target, reach);
}
