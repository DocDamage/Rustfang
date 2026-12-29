// Turns one pose into thirteen bones for one body. Joints and proportions are that person's own, and so is how far
// they have to reach: hands and feet can be sent to a place instead of being turned to it.
import { Matrix4, Quaternion, Vector3 } from 'three';

export const BONES = 13;
const REACH = 0.05; // how clear of the hips a hand hangs
const CLOSE = 0.42; // how much of the wide stance on the sheets is left
const SHOULDER = 1.36; // metres up, on somebody of the size poses are written for
const BELLY = 0.19; // how far forward theirs comes
const PALM = 0.9; // of the way down the arm to the fingertips
const [HIPS, CHEST, HEAD] = [0, 1, 2];
export const HEAD_BONE = HEAD;
const turn = new Matrix4();
const bones = Array.from({ length: BONES }, () => new Matrix4());
const placed = new Matrix4();
const ONE = new Vector3(1, 1, 1);
const [root, goal, line, bend, was, want, at, sole] = Array.from({ length: 8 }, () => new Vector3());
const [first, second, held] = Array.from({ length: 3 }, () => new Quaternion());

/** Shorter steps under ankle-length skirts and robes. */
export function strideScale({ coat, hem, joints }) {
  if (!coat || hem === undefined) return 1;
  // Very long garments limit the length of a step. Preserve normal
  // strides for coats and aprons that stop above the knee.
  return 1 - .34 * Math.max(0, Math.min(1, (joints[8][1] - hem) / .38));
}

/** How this person stands at ease, from the way they were drawn. */
export function restOf(info) {
  const { joints, hands, feet, wide, deep = BELLY, stanceWidth = CLOSE } = info;
  const lean = (from, to) => Math.atan2(Math.abs(to[0]) - Math.abs(from[0]), from[1] - to[1]);
  const arms = [joints[3], joints[5]].map((joint, i) => {
    const drawn = lean(joint, hands[i]);
    const long = Math.hypot(hands[i][0] - joint[0], hands[i][1] - joint[1]);
    const clear = Math.asin(Math.min(0.6, Math.max(0, (wide + REACH - Math.abs(joint[0])) / long)));
    const palm = info.gripPivots?.[i] ?? joint.map((v, axis) => v + (hands[i][axis] - v) * PALM);
    return { drawn, hang: Math.min(drawn, Math.max(0.05, clear)), palm };
  });
  const legs = [joints[7], joints[9]].map((joint, i) => {
    const drawn = lean(joint, feet[i]);
    const long = Math.hypot(feet[i][0] - joint[0], feet[i][1] - joint[1]);
    const stance = drawn * stanceWidth;
    const foot = [joint[0] + (i ? -1 : 1) * Math.sin(stance) * long, feet[i][1], feet[i][2]];
    return { drawn, stance, long, foot, ankle: feet[i] };
  });
  return { joints, arms, legs, stride: strideScale(info),
    size: (joints[3][1] + joints[5][1]) / 2 / SHOULDER, belly: Math.max(0, deep - BELLY) };
}

/** A place written for the usual size, on this body: further out in front of anybody with more in the way. */
export function fit(rest, x, y, z, out) {
  const { size, belly } = rest;
  const clear = z > 0 ? Math.min(1, z / 0.2) * (y > 1.42 ? 0.3 : 1) : 0;
  return out.set(x * size, y * size, z * size + belly * clear);
}

/** `out` = `parent`, turned about `joint` by `x`, then `y`, then `z`. */
function hinge(out, parent, [jx, jy, jz], x, y, z) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  const [a, b, c] = [cy * cz, -cy * sz, sy];
  const [d, e, f] = [cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy];
  const [g, h, i] = [sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy];
  turn.set(a, b, c, jx - a * jx - b * jy - c * jz, d, e, f, jy - d * jx - e * jy - f * jz,
    g, h, i, jz - g * jx - h * jy - i * jz, 0, 0, 0, 1);
  return out.multiplyMatrices(parent, turn);
}

/** Turns a bone from where it is drawn, `from` to `to`, so that it lies from `start` to `end`. Moves `quat` along. */
function lay(out, quat, from, to, start, end) {
  was.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize().applyQuaternion(quat);
  want.subVectors(end, start).normalize();
  quat.premultiply(second.setFromUnitVectors(was, want));
  at.set(...from).applyQuaternion(quat);
  out.compose(at.subVectors(start, at), quat, ONE);
}

/**
 * Two bones, `upper` and the one after it, that end at `target` or as near as they get. The joint between them goes
 * toward (`px`, `py`, `pz`). Leaves the place they reach in `target`.
 */
function reach(upper, parent, joint, middle, tip, target, px, py, pz) {
  const a = Math.hypot(middle[0] - joint[0], middle[1] - joint[1], middle[2] - joint[2]);
  const b = Math.hypot(tip[0] - middle[0], tip[1] - middle[1], tip[2] - middle[2]);
  first.setFromRotationMatrix(bones[parent]);
  root.set(...joint).applyMatrix4(bones[parent]);
  line.subVectors(target, root);
  const far = Math.min(a + b - 0.003, Math.max(Math.abs(a - b) + 0.03, line.length()));
  line.normalize();
  bend.set(px, py, pz);
  bend.addScaledVector(line, -bend.dot(line));
  if (bend.lengthSq() < 1e-5) bend.set(0, 0, 1).addScaledVector(line, -line.z);
  bend.normalize();
  const cos = (a * a + far * far - b * b) / (2 * a * far);
  const elbow = goal.copy(root).addScaledVector(line, a * cos)
    .addScaledVector(bend, a * Math.sqrt(Math.max(0, 1 - cos * cos)));
  target.copy(root).addScaledVector(line, far);
  lay(bones[upper], first, joint, middle, root, elbow);
  lay(bones[upper + 1], held.copy(first), middle, tip, elbow, target);
}

/** Works out the bones for `pose` about their own feet. `palms` gets where the two hands are. */
export function bendBones(rest, pose, palms, bareShoulders = false) {
  const { joints, arms, legs, size } = rest;
  const stride = pose.moving || !pose.mode ? rest.stride : 1;
  bones[HIPS].makeTranslation(0, -pose.drop * size * stride * stride, pose.shift * size);
  hinge(bones[CHEST], bones[HIPS], joints[CHEST], pose.lean, pose.twist, pose.sway);
  hinge(bones[HEAD], bones[CHEST], joints[HEAD], pose.nod, pose.look - pose.twist, pose.tilt);
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1;
    const [arm, leg] = [3 + i * 2, 7 + i * 2];
    const { drawn, hang, palm } = arms[i];
    const hand = pose.hands[i];
    if (hand.on) {
      fit(rest, hand.x, hand.y, hand.z, palms[i]);
      reach(arm, CHEST, joints[arm], joints[arm + 1], palm, palms[i], side * (0.45 + hand.out), -0.6 + hand.out, hand.poleZ ?? -0.5);
    } else {
      // A continuous shoulder mesh loses volume as the upper arm approaches
      // a half turn. Ease only the extreme overhead swing, never hand IK.
      let lift = i ? pose.armR : pose.armL;
      if (bareShoulders && lift > 1.95) lift = 1.95 + .49 * Math.tanh((lift - 1.95) / .49);
      hinge(bones[arm], bones[CHEST], joints[arm], -lift, 0, side * (hang + pose.out - drawn));
      hinge(bones[arm + 1], bones[arm], joints[arm + 1], -(i ? pose.elbowR : pose.elbowL), 0, 0);
      palms[i].set(...palm).applyMatrix4(bones[arm + 1]);
    }
    const foot = pose.feet[i];
    if (pose.plant) {
      const [x, y, z] = legs[i].foot;
      sole.set(x + foot.x * size, y + foot.y * size, z + foot.z * size);
      reach(leg, HIPS, joints[leg], joints[leg + 1], legs[i].ankle, sole, side * 0.12, 0.05, 1);
      continue;
    }
    const { stance, drawn: legBind } = legs[i];
    hinge(bones[leg], bones[HIPS], joints[leg], -stride * (i ? pose.legR : pose.legL), 0,
      side * (stance + pose.apart - legBind));
    hinge(bones[leg + 1], bones[leg], joints[leg + 1], stride * (i ? pose.kneeR : pose.kneeL), 0, 0);
  }
  // Keep the pivot on the posed shin, but let the sole level independently.
  // Ankle pitches are in character space. Positive pitch lifts the heel.
  for (let i=0;i<2;i++) {
    const shin=bones[8+2*i], foot=bones[11+i], pivot=legs[i].ankle;
    const pitch=i ? pose.ankleR : pose.ankleL;
    if (pitch == null && !pose.plant && !pose.moving) {
      foot.copy(shin);
      continue;
    }
    at.fromArray(pivot).applyMatrix4(shin);
    foot.makeRotationX(pitch ?? Math.max(0, stride*(i ? pose.kneeR-pose.legR : pose.kneeL-pose.legL))*.48);
    foot.setPosition(at.sub(sole.fromArray(pivot).applyMatrix4(foot)));
  }
  return bones;
}

// Keep grips in the authored frame. A wheel push starts behind the axle,
// travels along the rim, then lifts clear for the recovery stroke.
export function supportPose(rest, info, pose) {
  const { kind, variant } = info.equipment;
  if (kind === 'sling') {
    bones[3].copy(bones[CHEST]);
    bones[4].copy(bones[CHEST]);
    return;
  }
  if (kind === 'bag' || kind === 'torch') return;
  const { moving, beat } = pose;
  const seated = kind === 'chair' || kind === 'scooter';
  const frame = kind === 'walker' && (variant === 'B' || variant === 'D');
  bones[HEAD].premultiply(turn.copy(bones[CHEST]).invert());
  for (let i = 0; i < (seated ? BONES : 7); i++) {
    if (i !== HEAD && !(kind === 'cane' && (i === 3 || i === 4))) bones[i].identity();
  }
  for (let i = 0; i < 2; i++) {
    const arm = 3 + 2*i;
    if (kind === 'crutch' || frame) {
      const t = frame ? 2*beat : beat + i*Math.PI;
      const lift = Math.max(0, Math.cos(t)) ** 2;
      const dz = Math.sin(t)*moving*(frame ? .09 : .115);
      const dy = moving*lift*(frame ? .05 : .075);
      // Move an entire non-rolling frame as one piece. Blend the upper
      // arm halfway so the sleeve stays against the shoulder.
      bones[arm].makeTranslation(0,dy*.5,dz*.5);
      bones[arm+1].makeTranslation(0,dy,dz);
    } else if (kind === 'chair' && (variant === 'A' || variant === 'C')) {
      const [x,y,z] = info.hands[i];
      const arc = Math.sin(beat)*moving;
      const lift = Math.max(0,-Math.cos(beat))*moving;
      sole.set(x, y + .056*lift - .025*arc*arc, z + .124*arc);
      reach(arm, CHEST, rest.joints[arm], rest.joints[arm+1], info.hands[i], sole, i ? -.35 : .35, -.3, -1);
    }
  }
}

/**
 * Writes the bones into `data` from `from`, three rows of four to a bone. `base` has its origin at their feet. `last`
 * holds how they were in the frame before, and `fade` how much of the way from there to go, for a change of pose.
 */
export function writeBones(data, from, base, last, fade) {
  let to = from;
  for (let b = 0; b < BONES; b++) {
    const { elements: now } = bones[b];
    for (let i = 0; i < 16; i++) {
      const k = b * 16 + i;
      last[k] = now[i] = fade < 1 ? last[k] + (now[i] - last[k]) * fade : now[i];
    }
    const { elements: e } = placed.multiplyMatrices(base, bones[b]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[to++] = e[c * 4 + r];
  }
}
