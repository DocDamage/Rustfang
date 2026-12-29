// Draws one fighter: the car, the robot, and every part's trip between them.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { ornament } from './ornament.js';
import { SLOTS } from '../config/parts.js';
import { clamp, damp, smooth, wrapAngle } from '../core/maths.js';
import { legScale } from '../robots/adapt.js';
import { settleBody, shiftForm } from '../robots/weight-poses.js';
import { animateRobot } from '../robots/animate.js';
import { fitKit } from '../garage/fit.js';
import { MOUNTS } from '../garage/mounts.js';
import { AT, copyPose, createPose, mixPose } from '../robots/pose.js';
import { heldCarMatrix } from './grip-view.js';
import { bumpCar, createCarMotion, updateCarMotion } from '../vehicles/car-motion.js';
import { createClearance } from './rig/clearance.js';
import { createFeet, updateFeet } from './rig/feet.js';
import { createHookLine } from './rig/hook-line.js';
import { createPlacer } from './rig/placer.js';
import { createSkeleton, solveSkeleton } from './rig/skeleton.js';
import { createUnfold } from './rig/unfold.js';
import { createTilt } from './tilt.js';
import { createMotion, updateMotion } from './view-motion.js';
import { createViewState, readViewState } from './view-state.js';
import { createWreck } from './wreck.js';
import { createFold } from './wrecks/folds.js';
import { createColliders } from '../physics/colliders.js';

const ONE = new Vector3(1, 1, 1);
const BUMPER = 0.35; // from a car's rearmost part to where it is held
const euler = new Euler(0, 0, 0, 'YXZ');
const quat = new Quaternion();
const shiftQuat = new Quaternion();
const point = new Vector3();
const shift = new Matrix4();
const SAG = [-0.05, -0.1]; // how far a car leans over a missing wheel, back and across

/** On a curve the feet walk on an endless flat floor, which the tilt then lays along the surface. */
const FLAT = { colliders: createColliders() };

const createFootTarget = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0 });

/** `mesh` is the finished machine and `look` its { model, style } from the roster. `first` is who is inside it. */
export function createFighterView(first, world, mesh, { model, style }, owner = first.def.id) {
  let f = first;
  const { parts } = model;
  const { rig } = style;
  const legs = legScale(rig);
  const placer = createPlacer(parts, mesh, rig, MOUNTS[owner].lostWheels);
  const { jets, habits } = placer;
  const bones = createSkeleton();
  const base = new Matrix4(); // where the whole machine stands
  const spin = new Matrix4(); // whole-body turns: flips, swings and rolls
  const crown = ornament(parts, mesh.group);
  const long = BUMPER - Math.min(...parts.map((part) => part.car.p[2])); // from its middle to its back bumper
  const hook = createHookLine(mesh, parts);
  const { cable } = hook;
  const folded = new Vector3(1, 1, 1);
  const fold = createFold(folded);
  const going = { car: null, shown: 0, gear: 0, loss: null, drawn: null, boosting: false };
  const feet = createFeet();
  const keepClear = createClearance(mesh.geometry, mesh.bones, mesh.outline);
  const wreck = createWreck(mesh.bones, world, parts.length);
  const motion = createMotion(f);
  const tilt = createTilt();
  const car = createCarMotion();
  const at = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, moved: 0, grounded: false };
  const s = createViewState();
  const now = createPose();
  const goal = createPose();
  const entry = createPose();
  const drawn = createPose();
  const unfold = createUnfold(style);
  Object.assign(going, { car, drawn, work: unfold.work });
  const footL = createFootTarget();
  const footR = createFootTarget();
  let lastMove = null;
  let lastAttackTime = 0;
  let lastLand = f.marks.land;
  let dip = 0;
  let dipSpeed = 0;
  let flash = 0;
  let gear = 0;
  let curved = false;
  let outward = 0;
  let sag = 0;
  let worn = null; // the parts and the paint it was last drawn with
  let painted = null;
  let forced = null; // the title screen shows either form without touching the simulation

  const rear = parts.filter((part) => part.axle === 'rear').map(({ car: { p } }) => [p[0], p[2]]);
  const view = { style, road: mesh.road, group: mesh.group, motion, jets, feet, rear, parts, cable, wreck,
    onHold: null, onShake: null, meet: null, champion: false,
    /** Rubble has just come down on it. */
    dust: () => { s.dusted = s.now; },
    setDetail: mesh.setDetail,
    setPlace: mesh.setPlace,
    marks: mesh.marks,
    bones: mesh.bones,
    get fighter() { return f; },
    /** Puts another fighter in the same machine. */
    seat(next) {
      f = next;
      lastLand = f.marks.land;
      motion.turned = f.body.ride.turned;
      wreck.clear();
      mesh.marks.clear();
    },
    showcase: (p) => { forced = p; },
    /** A world point from left, up and forward of the fighter, on whatever it is standing on. */
    spot: (left, up, ahead, out) => out.set(left, up, ahead).applyMatrix4(base),
    flash: (amount) => { flash = Math.max(flash, amount); },
    /** The middle of the first part whose name starts this way, or null. */
    partAt(name, out) {
      const i = parts.findIndex((part) => part.name.startsWith(name));
      return i < 0 ? null : out.setFromMatrixPosition(mesh.bones[i].matrixWorld);
    },
    /** Where one of the robot's bones is, and which way it is turned. Without a name, the whole machine. */
    frameOf: (name, out) => (name ? out.multiplyMatrices(base, spin).multiply(bones[name]) : out.copy(base)),
    handAt: (name, out) => out.setFromMatrixPosition(bones[name]).applyMatrix4(spin).applyMatrix4(base) };

  /** Bolts on whatever its fighter has on. */
  function wear() {
    const { fit, paint } = f;
    if (worn && painted === paint && SLOTS.every((slot) => worn[slot] === fit[slot])) return;
    worn = { ...fit };
    painted = paint;
    const kit = fitKit(f.def.id, parts, fit, paint.decal);
    placer.wear(kit);
    mesh.wear(kit);
    mesh.paint(paint);
  }

  /** The body gives a little under every landing. */
  function feelLanding() {
    if (f.marks.land === lastLand) return;
    lastLand = f.marks.land;
    bumpCar(car, f.marks.landSpeed);
    dipSpeed -= Math.min(1.1, f.marks.landSpeed * rig.landDip) * 13;
  }

  /** Counts handholds by distance and reports each fist as it lands. */
  function climbHolds(dt) {
    if (!f.climb.active || f.hitstop > 0) return;
    const before = s.holds;
    s.holds += (Math.hypot(f.climb.up, f.climb.side) * dt) / rig.climbStep;
    for (const [offset, side] of [[0, 'handL'], [0.5, 'handR']]) {
      if (Math.floor(before + offset) !== Math.floor(s.holds + offset)) view.onHold?.(f, side);
    }
  }

  function updatePose(dt) {
    const { move } = f.attack;
    if (move !== lastMove || (move && f.attack.time < lastAttackTime - 0.02)) copyPose(entry, now);
    lastMove = move;
    lastAttackTime = f.attack.time;
    if (!s.free) for (let i = 0; i < 3; i++) now[AT.spin + i] = wrapAngle(now[AT.spin + i]);
    const rate = animateRobot(goal, s, f, entry, style);
    settleBody(goal, f, s);
    mixPose(now, now, goal, damp(rate, dt));
    dipSpeed += (-dip * rig.springRate - dipSpeed * rig.springDamp) * dt;
    dip = clamp(dip + dipSpeed * dt, -0.85, 0.25);
    copyPose(drawn, now);
    drawn[AT.hip + 1] = clamp(drawn[AT.hip + 1] + dip * legs, -1.25 * legs, 0.3);
  }

  function placeFoot(out, foot, offset, planted) {
    const sin = Math.sin(motion.yaw);
    const cos = Math.cos(motion.yaw);
    const dx = foot.x - at.x;
    const dz = foot.z - at.z;
    const w = drawn[AT.plant] * planted;
    out.x = drawn[offset] + (dx * cos - dz * sin - drawn[offset]) * w;
    out.y = drawn[offset + 1] + (foot.y - at.y - drawn[offset + 1]) * w;
    out.z = drawn[offset + 2] + (dx * sin + dz * cos - drawn[offset + 2]) * w;
    out.yaw = wrapAngle(foot.yaw - motion.yaw) * w;
    out.pitch = drawn[offset + 3] + (foot.pitch - drawn[offset + 3]) * w;
  }

  function solveRobot(dt) {
    updatePose(dt);
    const planted = f.body.grounded && !f.body.afloat && !f.climb.active ? 1 : 0;
    const { vx, vz, ride } = f.body;
    if (ride.on !== curved) feet.fresh = true;
    curved = ride.on;
    at.x = curved ? at.x + vx * dt : motion.x;
    at.y = curved ? 0 : motion.y;
    at.z = curved ? at.z + vz * dt : motion.z;
    at.yaw = motion.yaw;
    at.vx = vx;
    at.vz = vz;
    at.moved = motion.moved;
    at.grounded = planted === 1 && drawn[AT.plant] > 0.35;
    updateFeet(feet, at, dt, curved ? FLAT : world, rig);
    s.stride = feet.phase;
    placeFoot(footL, feet.left, AT.footL, planted);
    placeFoot(footR, feet.right, AT.footR, planted);
    solveSkeleton(bones, drawn, rig, footL, footR, dt);
    euler.set(drawn[AT.spin], drawn[AT.spin + 1], drawn[AT.spin + 2]);
    spin.makeTranslation(0, rig.centre, 0).multiply(shift.makeRotationFromEuler(euler));
    spin.multiply(shift.makeTranslation(0, -rig.centre, 0));
  }

  /** Rears the whole machine up, or tumbles it, while it changes shape. */
  function tumble(shown) {
    shiftForm(base, shift, shown, f);
    const { tip, somersault } = rig.flip;
    const turn = tip * Math.sin(shown * Math.PI) ** 2 + somersault * smooth(shown) * Math.PI * 2;
    if (!turn || shown <= 0 || shown >= 1) return;
    const height = somersault ? 1.5 : 0.5;
    const along = somersault ? 0 : -1.2;
    base.multiply(shift.makeTranslation(0, height, along)).multiply(shift.makeRotationX(turn));
    base.multiply(shift.makeTranslation(0, -height, -along));
  }

  /** Interpolates between ticks. A held fighter follows its holder's view. */
  view.update = (alpha, dt, time, holder) => {
    if (!f.alive) {
      crown(base, false);
      if (!wreck.on) {
        placer.tidy();
        wreck.burst(f, motion, f.fate?.by ? view.meet?.(f.fate.by) : null);
      }
      for (const jet of jets) jet.power = 0;
      cable.on = false;
      wreck.update(dt);
      mesh.setFlash(0);
      return;
    }
    if (wreck.on) {
      wreck.clear();
      mesh.marks.clear();
    }
    wear();
    tilt.update(f, alpha, dt, updateMotion(motion, f, alpha, dt));
    readViewState(s, view, world, alpha, dt, time);
    feelLanding();
    climbHolds(dt);
    updateCarMotion(car, f, s.forward, alpha, dt, time, rig.carLean, rig.bike);
    mesh.solid.userData.induction.value = car.induction * (1 - f.flip.p);
    habits.update(s, f, dt, world.time, world);
    unfold.update(f, s, time, dt);
    gear += ((f.gear.on ? 1 : 0) - gear) * damp(16, dt);
    if (gear < 0.004) gear = 0;
    const shown = forced ?? f.prev.p + (f.flip.p - f.prev.p) * alpha;
    if (shown > 0 || f.flip.p > 0) solveRobot(dt);
    // Load the suspension, lift through the centre of the flip, then plant the new stance.
    const arc = shown > 0 && shown < 1 ? Math.sin(shown * Math.PI) : 0;
    const hop = f.body.grounded ? arc * arc * (1.28 * arc - 0.28) * rig.flip.hop : 0;
    outward += ((shown > 0.5 && f.climb.active ? s.outward : 0) - outward) * damp(14, dt);
    point.set(f.climb.nx * outward, hop, f.climb.nz * outward).applyQuaternion(tilt.q).add(motion);
    quat.setFromEuler(euler.set(0, motion.yaw, 0)).premultiply(tilt.q);
    if (f.swims && f.body.afloat) {
      const gain = 1 - .65 * shown;
      quat.premultiply(shiftQuat.setFromEuler(euler.set(-gain * (f.body.waterZ || 0), 0, gain * (f.body.waterX || 0))));
    }
    point.y -= f.body.sink || 0;
    base.compose(point, quat, ONE);
    tumble(shown);
    if(f.giant)base.scale(point.setScalar(2.1));
    if (fold.update(f, dt, world.time)) base.scale(folded);
    if (holder && !f.tie.drag) {
      const shake = Math.max(0, 1 - (time - f.tie.shook) * 6) * Math.sin(time * 130) * 0.2;
      heldCarMatrix(base, holder, long + shake);
    }
    sag += ((f.loss.wheel && f.body.grounded ? 1 - shown : 0) - sag) * damp(9, dt);
    if (sag > 0.01) {
      base.multiply(shift.makeRotationFromEuler(euler.set(SAG[0] * sag, 0, SAG[1] * sag * f.loss.side)));
    }
    going.shown = shown;
    going.gear = gear;
    going.loss = f.loss;
    going.boosting = f.car.boosting;
    placer.place(base, spin, bones, going);
    crown(base, f.badges?.crown && shown < 0.1);
    keepClear(base, motion.y, shown > 0.99 && f.body.grounded && !f.body.afloat && !curved
      && time - f.trick.at < f.trick.time, dt);
    if (hook.has) hook.update(f, style.reels, world.time, dt);
    mesh.marks.settle(dt, f.armor / f.def.armor, f.gasp.on || f.arms.burn > 0,
      Boolean(world.ruin?.hulls.roomAt(f.body.x, f.body.y, f.body.z)));
    flash *= 1 - damp(11, dt);
    mesh.setFlash(flash);
  };
  return view;
}
