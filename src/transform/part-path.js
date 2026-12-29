// The route each part takes between its place on the car and its place on the robot.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { clamp01, smooth } from '../core/maths.js';

const ONE = new Vector3(1, 1, 1);
const posA = new Vector3();
const posB = new Vector3();
const quatA = new Quaternion();
const quatB = new Quaternion();
const twist = new Quaternion();
const axis = new Vector3();

/** This part's own progress: parts leave one after another, so the flip ripples along the body. */
export function partProgress(p, delay, stagger) {
  return clamp01((p - (delay * stagger) / 0.3) / (1 - stagger));
}

/**
 * Writes the part's matrix at progress `t`. Parts swing outward around the body and roll as they go;
 * nothing fades, scales or gets swapped. `look` is how this fighter changes shape.
 */
export function blendPart(out, carMatrix, botMatrix, t, index, look) {
  if (t <= 0) return out.copy(carMatrix);
  if (t >= 1) return out.copy(botMatrix);
  posA.setFromMatrixPosition(carMatrix);
  posB.setFromMatrixPosition(botMatrix);
  quatA.setFromRotationMatrix(carMatrix);
  quatB.setFromRotationMatrix(botMatrix);
  const k = smooth(t);
  // Ease the exit and arrival as well as the translation. The last panel settles before it locks.
  const lift = Math.sin(t * Math.PI);
  const arc = lift * lift;
  const latch = t > 0.68 ? Math.sin((t - 0.68) * (Math.PI / 0.32)) ** 2 : 0;
  posA.lerp(posB, k);
  // Fade the radial force through the central tunnel. Normalizing a near-zero
  // direction used to throw panels across the chassis when they crossed it.
  const reach = Math.hypot(posA.x, posA.z, 0.45);
  const spread = (arc - latch * 0.10) * look.bulge;
  // A machine that splits down the middle sends each half its own way.
  // The robot target can cross the centre line as its stance shifts mid-flip.
  const side = Math.tanh(posB.x * 5);
  posA.x += (posA.x / reach) * spread + side * arc * (look.split ?? 0);
  posA.z += (posA.z / reach) * spread * 0.7;
  posA.y += arc * look.lift * (0.4 + (index % 5) * 0.2);
  quatA.slerp(quatB, k);
  axis.set((index % 3) - 1, 0.4, (index % 2) * 2 - 1).normalize();
  quatA.multiply(twist.setFromAxisAngle(axis, arc * 0.7 - latch * 0.08));
  return out.compose(posA, quatA, ONE);
}

/** A plain blend between two places, for parts that shift without changing shape. */
export function glide(out, from, to, k) {
  posA.setFromMatrixPosition(from).lerp(posB.setFromMatrixPosition(to), k);
  quatA.setFromRotationMatrix(from).slerp(quatB.setFromRotationMatrix(to), k);
  return out.compose(posA, quatA, ONE);
}

export const createMatrices = (count) => Array.from({ length: count }, () => new Matrix4());
