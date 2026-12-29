import { Matrix3, Quaternion, Vector3 } from 'three';
import { BodySpring } from '../render/body-spring.js';
import { SPRING_LIMITS } from './spring-limits.js';
import { DRIVERS } from './roster.js';

// Historical bios give dates rather than ages. Use the same identity for
// both appearances, including when the second bio only describes a fate.
const historical = new Set(['whistlestop', 'mayfly', 'dock-brawler', 'tall-order', 'blue-note',
  'vesper', 'prometheus', 'baker-street', 'whistlestop-ii', 'mayfly-ii']);
export function adultDriver(id) {
  const age = Number(DRIVERS[id]?.bio.split(' ·')[0]);
  return age >= 18 || historical.has(id);
}

const inverse = new Matrix3(), rotation = new Quaternion(), anchor = new Vector3(), local = new Vector3();
export function driverSpring(rig, now, reset) {
  const chest = rig.bones.chest;
  const state = rig.bodySpring ??= {
    spring: new BodySpring(true), rest: chest.position.clone(),
    children: chest.children.map(bone => [bone, bone.position.clone()]),
  };
  chest.position.copy(state.rest);
  for (const [bone, rest] of state.children) bone.position.copy(rest);
  if (rig.reducedMotion) {
    rig.bodySpring = null;
    return;
  }
  chest.updateWorldMatrix(true, false);
  if (reset) state.spring.time = NaN;
  anchor.set(0, .12, .06).applyMatrix4(chest.matrixWorld);
  const offset = state.spring.sample(anchor, now, chest.matrixWorld.getMaxScaleOnAxis());
  // Convert displacement, not position, to the chest parent's coordinates.
  inverse.setFromMatrix4(chest.parent.matrixWorld).invert();
  local.copy(offset).applyMatrix3(inverse).multiplyScalar(SPRING_LIMITS[rig.root?.userData.sculpt] ?? 1);
  chest.position.add(local);
  // Cancel the translation at each child so the neck, hands and gear
  // stay on their original animation even during an impact.
  local.applyQuaternion(rotation.copy(chest.quaternion).invert()).divide(chest.scale);
  for (const [bone] of state.children) bone.position.sub(local);
}
