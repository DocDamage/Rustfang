import {poseCorrectives} from '../drivers/correctives.js';
// Turns a sports pose into joint rotations on a driver, sculpted (32 bones) or drawn (plain joints).
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { AT } from './pose.js';
import { clamp01, smooth } from '../core/maths.js';

const RAD = Math.PI / 180;
const v = () => new Vector3();
const q = () => new Quaternion();
const euler = new Euler();
const turn = (out, x, y, z, order = 'YXZ') => out.setFromEuler(euler.set(x * RAD, y * RAD, z * RAD, order));
const identity = q();

/** Lengths and rest positions, read once from the rig itself. */
export function measure(rig) {
  const { bones: b, hips, limbs } = rig;
  const stand = rig.stand ?? hips.position.y;
  const sides = limbs.map(({ arm, hand, leg, shin }, i) => {
    const wrist = b ? b['wrist' + i].position.clone() : v().set(0, -0.3, 0);
    const ankle = b ? b['foot' + i].position.clone() : v().set(0, -0.37 * rig.d.legs, 0);
    return {
      shoulder: b ? b['clavicle' + i].position.clone().add(b['arm' + i].position) : arm.position.clone(),
      clavicle: b ? b['clavicle' + i].position.clone() : v(),
      joint: b ? b['arm' + i].position.clone() : arm.position.clone(),
      upper: hand.position.length(), fore: wrist.length(),
      hip: leg.position.clone(), thigh: shin.position.length(), calf: ankle.length(),
      ankle: stand + leg.position.y + shin.position.y + ankle.y,
      at: v(), palm: v(), palmQ: q(), bend: v(),
    };
  });
  const [side] = sides, hip = Math.abs(side.hip.x), leg = side.thigh + side.calf;
  const top = b ? b.spine.position.y + b.chest.position.y : rig.chest.position.y, arm = side.upper + side.fore;
  return { stand, sides, girth: girthOf(rig, stand + top), main: 0,
    // Wide hips put the feet wider, a jump is not all in the legs, and lying down leaves the pelvis at half its depth.
    wider: Math.max(0, hip - 0.1 * leg), hop: 0.35 + 0.6 * leg, lying: 0.07 + 1.1 * hip,
    reach: stand + top + side.shoulder.y + arm, half: Math.abs(side.shoulder.x), arm, leg,
    spine: b ? b.spine.position.clone() : v(), chest: b ? b.chest.position.clone() : v(),
    // World-space frames filled in by every pose, for whatever is being held.
    chestAt: v(), chestQ: q(), grip: v(), aim: v() };
}

const SLICES = 14, SLICE = 0.07, LOW = -0.72;
/** How wide and how deep the trunk is at each height, from the chest down and up, so hands can stay outside it. */
function girthOf(rig, chestY) {
  const wide = new Float32Array(SLICES), deep = new Float32Array(SLICES), whole = { wide, deep };
  if (!rig.bones) return whole;
  const trunk = ['hips', 'spine', 'chest'].map((name) => rig.skeleton.bones.indexOf(rig.bones[name]));
  rig.root.traverse((part) => {
    if (!part.isSkinnedMesh) return;
    const { position, skinIndex, skinWeight } = part.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      let held = 0;
      for (let j = 0; j < 4; j++) {
        if (trunk.includes(skinIndex.getComponent(i, j))) held += skinWeight.getComponent(i, j);
      }
      const row = Math.round((position.getY(i) - chestY - LOW) / SLICE);
      if (held < 0.9 || row < 0 || row >= SLICES) continue;
      wide[row] = Math.max(wide[row], Math.abs(position.getX(i)));
      deep[row] = Math.max(deep[row], position.getZ(i));
    }
  });
  return whole;
}

/**
 * Brings a point in the chest's space forward to the front of the trunk when it is inside, plus `room`. It eases in
 * from behind the middle of the body and fades out over the shoulders, so nothing jumps on its way past.
 */
function outside(point, { wide, deep }, room) {
  const row = clamp01((point.y - LOW) / SLICE / (SLICES - 1)) * (SLICES - 1.001), i = Math.floor(row), k = row - i;
  const across = wide[i] + (wide[i + 1] - wide[i]) * k, ahead = deep[i] + (deep[i + 1] - deep[i]) * k;
  if (across < 0.05 || ahead < 0.05) return;
  const x = point.x / (across + room), front = (ahead + room) * Math.sqrt(Math.max(0, 1 - x * x));
  if (point.z >= front) return;
  const past = Math.max(LOW - point.y, point.y - LOW - SLICE * (SLICES - 1), 0);
  point.z += (front - point.z) * smooth(clamp01((point.z + 0.14) / 0.2)) * smooth(clamp01(1 - past / 0.2));
}

const CLOSE = 0.46, SOFTLY = 1.35;
/**
 * No hand gets to its own shoulder: a folded elbow is in the way. A point too close is pushed forward and round, as if
 * off a ball that sits just behind the joint, so that a bat or a ball carried past goes past in front.
 */
function clearOf(point, { shoulder, upper, fore }, side, room = CLOSE) {
  const r = room * (upper + fore), far = r * SOFTLY;
  const x = point.x - shoulder.x + side * 0.16 * r, y = point.y - shoulder.y, z = point.z - shoulder.z + 0.4 * r;
  const d = Math.hypot(x, y, z);
  if (d >= far || d < 1e-4) return;
  const k = (r + (far - r) * (d / far) ** (SOFTLY / (SOFTLY - 1))) / d - 1;
  point.x += x * k;
  point.y += y * k;
  point.z += z * k;
}

const u = v(), w = v(), s = v(), m1 = new Matrix4(), m2 = new Matrix4(), other = v();
/** The rotation that takes the limb's own `line` and `bend` onto `goal` and `pole`. */
function aimLimb(out, line, bend, goal, pole) {
  u.copy(line).normalize();
  w.copy(bend).addScaledVector(u, -bend.dot(u)).normalize();
  m1.makeBasis(u, w, s.crossVectors(u, w));
  u.copy(goal).normalize();
  w.copy(pole).addScaledVector(u, -pole.dot(u));
  if (w.lengthSq() < 1e-5) w.copy(other.set(0.3, 1, 0.2)).addScaledVector(u, -other.dot(u));
  w.normalize();
  m2.makeBasis(u, w, s.crossVectors(u, w));
  return out.setFromRotationMatrix(m2.multiply(m1.transpose()));
}

const line = v(), bend = v(), goal = v();
/** Two bones to a target. `way` is 1 for an elbow, which folds ahead, and -1 for a knee. Returns the fold. */
function solve(out, target, a, b, pole, way) {
  goal.copy(target);
  const far = (a + b) * 0.998, near = Math.abs(a - b) + 0.1 * a;
  const d = Math.min(far, Math.max(near, goal.length()));
  const fold = Math.PI - Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - d * d) / (2 * a * b))));
  line.set(0, -a - b * Math.cos(fold), way * b * Math.sin(fold));
  // The side of that line the joint is on, however far it is folded.
  aimLimb(out, line, bend.set(0, -way * line.z, way * line.y), goal, pole);
  return fold;
}

const was = v(), want = v(), across = v();
/**
 * Lets an elbow swing round the arm no faster than a real one. An arm that passes overhead points right at where its
 * elbow should go, and there the elbow would change sides from one frame to the next.
 */
function steady(part, pole, dt) {
  u.copy(offset).normalize();
  want.copy(pole).addScaledVector(u, -pole.dot(u));
  const sure = want.length() / pole.length();
  was.copy(part.bend).addScaledVector(u, -part.bend.dot(u));
  if (dt > 0 && was.lengthSq() > 0.01 && sure > 1e-4) {
    was.normalize();
    want.normalize();
    const angle = Math.atan2(across.crossVectors(was, want).dot(u), was.dot(want));
    const most = dt * (3 + 24 * smooth(clamp01(sure / 0.45)));
    if (Math.abs(angle) > most) {
      want.copy(was).applyAxisAngle(u, Math.sign(angle) * most);
      pole.copy(want).multiplyScalar(0.98).addScaledVector(u, 0.02);
    }
  }
  part.bend.copy(want).normalize();
}

const body = q(), pelvis = q(), chest = q(), local = q(), clav = q(), arm = q(), leg = q(), shin = q(), foot = q(),
  back = q(), spineQ = q(), chestB = q();
const base = v(), pelvisAt = v(), at = v(), pole = v(), offset = v();

function share(out, rest, whole, ratio) {
  out.copy(identity).slerp(whole, ratio);
  rest.copy(out).invert().multiply(whole);
}

/** Where a hand should be, in the chest's own space. */
function handGoal(out, size, p, i, held) {
  const c = i ? AT.L : AT.R, side = i ? 1 : -1, { half, arm: reach, sides } = size, { shoulder } = sides[i];
  const x = p[c], wide = Math.abs(x) > 1 ? Math.sign(x) * (half + (Math.abs(x) - 1) * reach) : x * half;
  out.set(side * wide, shoulder.y + p[c + 1] * reach, shoulder.z + p[c + 2] * reach);
  outside(out, size.girth, 0.03);
  clearOf(out, sides[i], side);
  const firm = p[AT.w];
  if (firm < 0.01) return out;
  const gx = p[AT.g], span = Math.abs(gx) > 1 ? Math.sign(gx) * (half + (Math.abs(gx) - 1) * reach) : gx * half;
  size.grip.set(span, shoulder.y + p[AT.g + 1] * reach, shoulder.z + p[AT.g + 2] * reach);
  outside(size.grip, size.girth, held.bat ? 0.07 : held.radius * 0.8);
  clearOf(size.grip, sides[0], -1);
  clearOf(size.grip, sides[1], 1);
  size.aim.set(p[AT.a], p[AT.a + 1], p[AT.a + 2]).normalize();
  const along = held.bat ? (i === held.top ? 0.115 : 0) : (i ? -1 : 1) * (held.radius + 0.035);
  offset.copy(size.grip).addScaledVector(size.aim, along);
  clearOf(offset, sides[i], side, 0.36);
  return out.lerp(offset, firm);
}

const HOLD = { bat: false, radius: 0.12, top: 0 };

/**
 * Poses the rig. `rig.root` already stands where the driver does; everything here is relative to it. `dt` is how long
 * ago it was posed last, or 0 when that was something else.
 */
export function applyPose(rig, p, held = HOLD, dt = 0) {
  const size = rig.athlete ??= measure(rig);
  const { bones: b, hips, chest: trunk, face, limbs } = rig;
  const { stand, leg: legLength } = size;
  turn(body, p[AT.tip], p[AT.turn], p[AT.roll]);
  const up = p[AT.rise];
  base.set(0, stand + (up > 0 ? up * size.hop : (up / 0.86) * (stand - size.lying)), 0);
  pelvisAt.set(p[AT.h], p[AT.h + 1], p[AT.h + 2]).multiplyScalar(legLength).applyQuaternion(body).add(base);
  turn(pelvis, p[AT.p], p[AT.p + 1], p[AT.p + 2]).premultiply(body);
  hips.position.copy(pelvisAt);
  hips.quaternion.copy(pelvis);
  turn(chest, p[AT.c], p[AT.c + 1], p[AT.c + 2]);
  trunk.quaternion.copy(chest);
  // The eyes stay on the play: the neck gives back most of what the trunk turns and leans.
  const lean = p[AT.p] + p[AT.c], yaw = p[AT.p + 1] + p[AT.c + 1], tilt = p[AT.p + 2] + p[AT.c + 2];
  turn(local, Math.max(-62, Math.min(48, p[AT.n] - lean * 0.72)),
    Math.max(-74, Math.min(74, p[AT.n + 1] - yaw * 0.86)), p[AT.n + 2] - tilt * 0.6);
  face.quaternion.copy(local);
  if (b) {
    b.hips.position.copy(pelvisAt);
    b.hips.quaternion.copy(pelvis);
    share(b.spine.quaternion, b.chest.quaternion, chest, 0.45);
    share(b.neck.quaternion, b.face.quaternion, local, 0.4);
    spineQ.copy(pelvis).multiply(b.spine.quaternion);
    chestB.copy(spineQ).multiply(b.chest.quaternion);
    at.copy(size.spine).applyQuaternion(pelvis).add(pelvisAt);
    size.chestAt.copy(size.chest).applyQuaternion(spineQ).add(at);
  } else {
    chestB.copy(pelvis).multiply(chest);
    size.chestAt.copy(trunk.position).applyQuaternion(pelvis).add(pelvisAt);
  }
  size.chestQ.copy(chestB);
  for (let i = 0; i < 2; i++) {
    armTo(rig, size, p, i, held, dt);
    legTo(rig, size, p, i);
  }
  size.grip.applyQuaternion(size.chestQ).add(size.chestAt);
  size.aim.applyQuaternion(size.chestQ);
  if (b && limbs.every(limb => limb.grip)) {
    // IK can stop short at full reach. Use the wrist that actually got drawn.
    for (let i = 0; i < 2; i++) readPalm(rig, i);
    if (held.bat) fitHandle(rig, held, p);
    poseCorrectives(rig);
  }
  for (const limb of limbs) limb.curl?.(held.bat ? 1 : Math.max(.08,1-held.radius*7));
  for (const limb of limbs) limb.items.forEach((item) => { item.visible = false; });
}

const localAxis = v(), shaft = v(), deltaQ = q(), inverseRoot = q();
function readPalm(rig, i) {
  const wrist = rig.bones['wrist' + i], part = rig.athlete.sides[i];
  wrist.localToWorld(part.palm.copy(rig.limbs[i].grip));
  rig.root.worldToLocal(part.palm);
  rig.root.getWorldQuaternion(inverseRoot).invert();
  wrist.getWorldQuaternion(part.palmQ).premultiply(inverseRoot);
}

// A cylindrical handle can enter the fist from either end. Choose the
// smaller wrist correction, then measure the new palm centres after rotation.
function fitHandle(rig, held, p) {
  const { top } = held;
  const { sides, main, chestQ } = rig.athlete;
  const firm = Math.min(1, Math.max(0, p[AT.w]));
  const bat = top === main;
  if (bat) shaft.set(0,0,1).applyQuaternion(sides[main].palmQ);
  else shaft.fromArray(p, AT.a).applyQuaternion(chestQ).normalize();
  if (shaft.lengthSq() < 1e-8) shaft.set(0,0,1).applyQuaternion(sides[main].palmQ);
  if (bat && firm > 0) {
    const intended = offset.fromArray(p, AT.a).applyQuaternion(chestQ).normalize();
    if (intended.lengthSq()>.9) {
      if (shaft.dot(intended)<0) shaft.negate();
      shaft.lerp(intended,firm).normalize();
    }
  }
  for (let i = 0; i < 2; i++) {
    const strength = i === main ? 1 : firm;
    if (!strength) continue;
    // The keyframe specifies the centre of the handle. Subtract the
    // oriented palm offset from that goal before solving the wrist again.
    // The end it enters from is chosen once, or the hand ends up beside the goal.
    let end = 0;
    for (let pass = 0; pass < (firm > .02 ? 3 : 1); pass++) {
      if (pass) {
        const adjust = localAxis.copy(rig.limbs[i].grip).applyQuaternion(sides[i].palmQ)
          .applyQuaternion(deltaQ.copy(chestQ).invert()).multiplyScalar(-firm);
        armTo(rig,rig.athlete,p,i,held,0,adjust);
        readPalm(rig,i);
      }
      localAxis.copy(shaft).applyQuaternion(deltaQ.copy(sides[i].palmQ).invert());
      end ||= localAxis.z < 0 ? -1 : 1;
      localAxis.multiplyScalar(end);
      deltaQ.setFromUnitVectors(offset.set(0,0,1),localAxis);
      rig.bones['wrist'+i].quaternion.multiply(deltaQ.slerp(identity,1-strength));
      readPalm(rig,i);
    }
  }
  // At full contact both measured palm centres define the handle line,
  // even for short forearms which stopped at the reach limit.
  const span = offset.subVectors(sides[top].palm, sides[1-top].palm);
  if (firm > .8 && span.lengthSq() > 1e-6) {
    if (span.dot(shaft)<0) span.negate();
    shaft.lerp(span.normalize(), Math.min(1,(firm-.8)*5)).normalize();
  }
  rig.athlete.aim.copy(shaft);
}

/** Undoes what only sports poses touch, so the fighting ones can take over. */
export function restBody({ hips, bones }) {
  hips.position.x = hips.position.z = 0;
  if (bones) for (const i of [0, 1]) bones['foot' + i].quaternion.identity();
}

function armTo(rig, size, p, i, held, dt, adjust) {
  const { bones: b, limbs } = rig, part = size.sides[i], side = i ? 1 : -1, c = i ? AT.L : AT.R;
  const out = p[c + 3] * RAD;
  handGoal(at, size, p, i, held);
  if (adjust) at.add(adjust);
  const target = part.at.copy(at);
  // An elbow hangs down and behind, and swings out and up as its angle grows.
  pole.set(side * (0.25 + Math.sin(out) * 1.3), -Math.cos(out), -0.55);
  offset.copy(target).sub(part.shoulder);
  // Fitting the hand to a handle moves it a little, and the elbow stays where it was.
  if (adjust) pole.copy(part.bend);
  else steady(part, pole, dt);
  let fold = solve(arm, offset, part.upper, part.fore, pole, 1);
  if (b) {
    clav.copy(identity).slerp(arm, 0.14);
    b['clavicle' + i].quaternion.copy(clav);
    back.copy(clav).invert();
    offset.copy(part.joint).applyQuaternion(clav).add(part.clavicle).negate().add(target).applyQuaternion(back);
    pole.applyQuaternion(back);
    fold = solve(arm, offset, part.upper, part.fore, pole, 1);
    b['arm' + i].quaternion.copy(arm);
    b['hand' + i].quaternion.setFromAxisAngle(offset.set(1, 0, 0), -fold);
    b['elbow' + i].quaternion.setFromAxisAngle(offset, -fold / 2);
    b['wrist' + i].quaternion.setFromAxisAngle(offset, -p[c + 4] * RAD);
    clav.multiply(arm);
  } else clav.copy(arm);
  limbs[i].arm.quaternion.copy(clav);
  limbs[i].hand.rotation.set(-fold, 0, 0);
  // Where the palm ended up, in the driver's space.
  local.setFromAxisAngle(offset.set(1, 0, 0), -fold - p[c + 4] * RAD);
  part.palmQ.copy(size.chestQ).multiply(clav).multiply(local);
  part.palm.set(0, -0.085, 0.012).applyQuaternion(part.palmQ).add(at.copy(target).applyQuaternion(size.chestQ))
    .add(size.chestAt);
}

function legTo(rig, size, p, i) {
  const { bones: b, limbs } = rig, part = size.sides[i], side = i ? 1 : -1, c = i ? AT.LF : AT.RF;
  const { leg: long } = size, splay = p[c + 4] * side;
  // A foot lifted by its toes raises the ankle with it.
  const toe = Math.max(0, p[c + 3]) * RAD, lifted = Math.sin(Math.min(1.2, toe)) * 0.13;
  at.set(side * (p[c] * long + size.wider), part.ankle + p[c + 1] * long + lifted - size.stand, p[c + 2] * long)
    .applyQuaternion(body).add(base);
  // Kneeling and lying bring the body down; the floor stays where it is.
  const flat = Math.max(0, Math.cos(p[AT.tip] * RAD) * Math.cos(p[AT.roll] * RAD));
  at.y = Math.max(at.y, 0.09 + (part.ankle - 0.09 + lifted) * flat);
  back.copy(pelvis).invert();
  offset.copy(part.hip).applyQuaternion(pelvis).add(pelvisAt);
  at.sub(offset).applyQuaternion(back);
  const swing = splay * RAD;
  pole.set(Math.sin(swing) + side * 0.1, 0.05, Math.cos(swing)).applyQuaternion(body).applyQuaternion(back);
  const fold = solve(leg, at, part.thigh, part.calf, pole, -1);
  limbs[i].leg.quaternion.copy(leg);
  limbs[i].shin.rotation.set(fold, 0, 0);
  if (!b) return;
  b['leg' + i].quaternion.copy(leg);
  shin.setFromAxisAngle(offset.set(1, 0, 0), fold);
  b['shin' + i].quaternion.copy(shin);
  b['knee' + i].quaternion.setFromAxisAngle(offset, fold / 2);
  turn(foot, p[c + 3], splay, 0).premultiply(body);
  b['foot' + i].quaternion.copy(pelvis).multiply(leg).multiply(shin).invert().multiply(foot);
}
