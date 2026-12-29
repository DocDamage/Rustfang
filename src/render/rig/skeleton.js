// Turns a pose and two foot targets into bone matrices in the robot's own space.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { AT } from '../../robots/pose.js';
import { solveLimb } from './limb.js';

export const BONES = ['pelvis', 'chest', 'head', 'upperArmL', 'upperArmR', 'foreArmL', 'foreArmR', 'handL', 'handR',
  'thighL', 'thighR', 'calfL', 'calfR', 'footL', 'footR', 'wristL', 'wristR'];

const ONE = new Vector3(1, 1, 1);
const euler = new Euler(0, 0, 0, 'YXZ');
const quat = new Quaternion();
const pos = new Vector3();
const local = new Matrix4();
const root = new Vector3();
const target = new Vector3();
const pole = new Vector3();
const swivel = new Matrix4();
const directions = new WeakMap();

function setLocal(x, y, z, pitch, yaw, roll) {
  euler.set(pitch, yaw, roll);
  return local.compose(pos.set(x, y, z), quat.setFromEuler(euler), ONE);
}

export function createSkeleton() {
  const bones = {};
  for (const name of [...BONES, 'grip']) bones[name] = new Matrix4();
  directions.set(bones, {
    upperArmL: new Vector3(), upperArmR: new Vector3(), thighL: new Vector3(), thighR: new Vector3(),
  });
  return bones;
}

function placeTorso(bones, p, rig) {
  const h = AT.hip;
  const r = AT.hipRot;
  const c = AT.chest;
  bones.pelvis.copy(setLocal(p[h], rig.hipHeight + p[h + 1], p[h + 2], p[r], p[r + 1], p[r + 2]));
  bones.chest.multiplyMatrices(bones.pelvis, setLocal(0, rig.waist, 0, p[c], p[c + 1], p[c + 2]));
  local.makeTranslation(0, rig.chestRise, 0);
  bones.chest.multiply(local);
  const steady = -rig.headSteady;
  const pitch = p[AT.head] + (p[r] + p[c]) * steady;
  const yaw = p[AT.head + 1] + (p[r + 1] + p[c + 1]) * steady;
  const roll = (p[r + 2] + p[c + 2]) * steady;
  bones.head.multiplyMatrices(bones.chest, setLocal(...rig.neck, pitch, yaw, roll));
}

function placeArm(bones, p, rig, name, side, handAt, elbowAt, history, dt) {
  const { chest } = bones;
  const arm = rig.arms[name];
  root.set(...arm.shoulder).applyMatrix4(chest);
  target.set(p[handAt], p[handAt + 1], p[handAt + 2]).applyMatrix4(chest);
  target.y = Math.max(target.y, rig.handFloor);
  pole.set(side * (0.5 + p[elbowAt]), -0.8, -0.55).transformDirection(chest);
  const lower = bones[`foreArm${name}`];
  solveLimb(bones[`upperArm${name}`], lower, root, target, pole, arm.upper, arm.fore, -1, history?.[`upperArm${name}`], dt);
  // The wrist carrier follows the forearm. Swivel the fist slightly toward
  // the chest's facing direction about its long axis. Neither the wrist nor
  // the palm socket on local -Y moves when the armour turns.
  const wrist = bones[`wrist${name}`].copy(lower).setPosition(target);
  const right = root.setFromMatrixColumn(wrist, 0);
  const facing = pole.setFromMatrixColumn(chest, 2);
  bones[`hand${name}`].multiplyMatrices(wrist, swivel.makeRotationY(.16 * right.dot(facing)));
}

/** `foot` is { x, y, z, yaw, pitch } in the robot's space, measured at the sole. */
function placeLeg(bones, rig, name, side, foot, history, dt) {
  root.set(rig.hipJoint[0] * side, rig.hipJoint[1], rig.hipJoint[2]).applyMatrix4(bones.pelvis);
  target.set(foot.x, foot.y + rig.ankle, foot.z);
  pole.set(side * 0.22 + Math.sin(foot.yaw) * 0.6, 0.1, 1);
  solveLimb(bones[`thigh${name}`], bones[`calf${name}`], root, target, pole, rig.thigh, rig.calf, 1, history?.[`thigh${name}`], dt);
  bones[`foot${name}`].copy(setLocal(target.x, target.y, target.z, foot.pitch, foot.yaw, 0));
}

const PALM = -0.24; // from the wrist to the middle of a fist
const along = new Vector3();
const across = new Vector3();
const out = new Vector3();

/** Whatever both hands are holding: halfway between them, upright from the left hand to the right one. */
function placeGrip({ chest, handL, handR, grip }) {
  root.set(0, PALM, 0).applyMatrix4(handL);
  target.set(0, PALM, 0).applyMatrix4(handR);
  along.subVectors(target, root);
  if (along.lengthSq() < 0.01) along.set(0, 1, 0).transformDirection(chest);
  along.normalize();
  out.set(0, 0, 1).transformDirection(chest);
  if (Math.abs(out.dot(along)) > 0.95) out.set(0, -1, 0).transformDirection(chest);
  across.crossVectors(along, out).normalize();
  out.crossVectors(across, along);
  grip.makeBasis(across, along, out).setPosition(root.lerp(target, 0.5));
}

export function solveSkeleton(bones, p, rig, footL, footR, dt) {
  // Offline poses are independent samples. Live animation owns its own
  // hinge history and resets on long stalls.
  const saved = directions.get(bones);
  const history = dt >= 0 && dt <= .125 ? saved : null;
  if (!history && saved) for (const v of Object.values(saved)) v.setScalar(0);
  placeTorso(bones, p, rig);
  placeArm(bones, p, rig, 'L', 1, AT.handL, AT.elbowL, history, dt);
  placeArm(bones, p, rig, 'R', -1, AT.handR, AT.elbowR, history, dt);
  placeGrip(bones);
  placeLeg(bones, rig, 'L', 1, footL, history, dt);
  placeLeg(bones, rig, 'R', -1, footR, history, dt);
}
