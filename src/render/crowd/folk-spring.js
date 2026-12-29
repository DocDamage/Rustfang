import { Vector3 } from 'three';
import { FOLK, roleOf } from '../../config/folk.js';
import { BodySpring } from '../body-spring.js';

// Use the source identity even when a scene selects or reorders the cast.
const adults = new Set(FOLK.filter((_, i) => roleOf(i).name !== 'High School Student'));
export const adultPedestrian = id => adults.has(id);

const anchor = new Vector3();
function component(data, j, x, y, z) {
  return data[j] * x + data[j+1] * y + data[j+2] * z + data[j+3];
}
function translate(data, i, shift) {
  data[i+3] += shift.x;
  data[i+7] += shift.y;
  data[i+11] += shift.z;
}

export function springChest(mood, data, row, rest, now, sling = false) {
  // World-space chest matrix, already blended. Only adjust the output
  // palette so the next pose, hand targets and planted feet are unaffected.
  const i = row + 12;
  const [x, y, z] = rest.joints[2];
  anchor.set(component(data, i, x, y, z), component(data, i+4, x, y, z), component(data, i+8, x, y, z));
  const scale = Math.hypot(data[i], data[i+1], data[i+2]);
  const shift = (mood.spring ??= new BodySpring()).sample(anchor, now, rest.size * scale);
  translate(data, i, shift);
  // supportPose binds this arm to the chest before palette blending.
  // Keep both halves in the sling when adding the final displacement.
  if (sling) {
    translate(data, row + 3 * 12, shift);
    translate(data, row + 4 * 12, shift);
  }
  return shift;
}


// Keep the collar, waist, sleeves and head from following the chest spring.
// A negative neck height denotes a supported arm that has to move with it.
export const SPRING_MASK = `
attribute vec4 torsoShift;
float torsoMotion(float y) {
  float neck = abs(torsoShift.w);
  return smoothstep(.62*neck, .75*neck, y) * (1. - smoothstep(neck-.14, neck-.02, y));
}
`;

export function writeTorsoShift(geometry, shift, rest, sling) {
  const height = rest.joints[2][1];
  geometry.attributes.torsoShift.setXYZW(geometry.instanceCount, shift?.x ?? 0, shift?.y ?? 0,
    shift?.z ?? 0, sling ? -height : height);
}
