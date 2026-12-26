// Chooses a robot's pose from what the simulation is doing right now.
import { GESTURES } from '../config/gestures.js';
import { RIG } from '../config/rig.js';
import { ROBOT } from '../config/robot.js';
import { clamp, clamp01, lerp, smooth } from '../core/maths.js';
import { adaptPose } from './adapt.js';
import { carryArms } from './animate-hold.js';
import { movePose } from './animate-moves.js';
import { gesturePose } from './gestures.js';
import { climbPose } from './hellblock/climb-poses.js';
import { limp } from './maimed-poses.js';
import { AT, copyPose, createPose, mixPose } from './pose.js';
import { swimPose } from './swim-pose.js';

const FIDGET_EVERY = 6.5;
const scratch = createPose();
const climbing = createPose();

function idlePose(out, s, { base: BASE, idle }) {
  mixPose(out, BASE.GUARD, BASE.TIRED, s.tired); // nearly wrecked, and it shows
  const cycle = s.idleTime % FIDGET_EVERY;
  if (s.idleTime > FIDGET_EVERY && cycle < 1.3) {
    // Between rounds: a stretch of the neck, or whatever this fighter does to show off.
    const roll = Math.floor(s.idleTime / FIDGET_EVERY) % 2 === 0;
    const amount = smooth(clamp01(cycle / 0.25)) * smooth(clamp01((1.3 - cycle) / 0.3));
    mixPose(out, out, roll ? BASE.NECK_ROLL : BASE.SHOW_OFF, amount);
    if (roll) out[AT.head + 1] = Math.sin(cycle * 5) * 0.6 * amount;
    else idle.beat(out, cycle, amount);
  }
  const bob = Math.sin(s.now * idle.pace * (1 - s.tired * 0.45)) * (1 + s.tired * 1.2);
  const sway = Math.sin(s.now * idle.pace * 0.5);
  out[AT.hip] += sway * idle.sway;
  out[AT.hip + 1] += bob * idle.bob;
  out[AT.chest + 2] += sway * idle.sway * 0.6;
  out[AT.handL + 1] += bob * idle.bob;
  out[AT.handR + 1] -= bob * idle.bob;
}

/** Arms that reach the ground take turns to carry the weight. */
function knucklePose(out, s, gait) {
  const pace = clamp01(s.speed / ROBOT.runSpeed);
  for (const [at, lag] of [[AT.handL, 0.42], [AT.handR, 0.58]]) {
    const turn = (s.stride + lag) * Math.PI * 2;
    out[at + 1] += Math.max(0, Math.cos(turn)) * gait.lift * pace;
    out[at + 2] += Math.sin(turn) * gait.arms * pace;
  }
}

function runPose(out, s, { base: BASE, gait }) {
  const pace = clamp01(s.speed / ROBOT.runSpeed);
  mixPose(out, BASE.GUARD, BASE.RUN, smooth(clamp01(s.speed / 7)));
  const swing = Math.sin(s.stride * Math.PI * 2);
  const bounce = Math.abs(Math.sin((s.stride + 0.12) * Math.PI * 2));
  const forward = clamp(s.forward / ROBOT.runSpeed, -1, 1);
  const left = clamp(s.left / ROBOT.runSpeed, -1, 1);
  out[AT.hip + 1] += bounce * gait.bounce * pace - 0.05;
  out[AT.hipRot] = out[AT.hipRot] * (1 - pace) + (gait.hips + gait.lean * forward) * pace;
  const facing = left * 0.7 * (forward < -0.2 ? -1 : 1);
  out[AT.hipRot + 1] = lerp(out[AT.hipRot + 1], facing + swing * gait.twist * 0.5, pace);
  out[AT.hipRot + 2] = -left * 0.12 + swing * gait.roll * pace;
  out[AT.chest] *= forward < -0.2 ? 1 - pace * 0.8 : 1;
  out[AT.chest + 1] = -out[AT.hipRot + 1] - swing * gait.twist * pace;
  if (gait.knuckles) {
    knucklePose(out, s, gait);
    return;
  }
  out[AT.handL + 2] += -swing * gait.arms * pace;
  out[AT.handR + 2] += swing * gait.arms * pace;
  out[AT.handL + 1] += Math.max(0, -swing) * gait.lift * pace;
  out[AT.handR + 1] += Math.max(0, swing) * gait.lift * pace;
}

function groundPose(out, s, f, style) {
  const BASE = style.base;
  if (f.jump.charging && f.jump.time > ROBOT.tapWindow) {
    const depth = smooth(clamp01(f.jump.time / ROBOT.chargeTime));
    mixPose(out, BASE.GUARD, BASE.CROUCH, 0.55 + depth * 0.45);
    out[AT.hip] += Math.sin(s.now * 55) * 0.03 * depth;
    out[AT.jetL] = depth * 0.6;
    out[AT.jetR] = depth * 0.6;
    return;
  }
  if (f.dash.time > 0 || s.sinceDash < 0.2) {
    copyPose(out, BASE.DASH);
    return;
  }
  if (s.sinceLand < 0.26 && f.marks.landSpeed > ROBOT.hardLanding && s.speed < ROBOT.runSpeed + 2) {
    copyPose(out, BASE.HARD_LANDING);
    return;
  }
  if (s.sinceCrash < 0.32) {
    copyPose(out, s.sinceCrash < 0.09 ? BASE.WALL_HIT : BASE.STUMBLE);
    return;
  }
  if (s.sinceLand < GESTURES.landing && f.marks.landSpeed > 8 && s.speed < ROBOT.runSpeed + 2) {
    mixPose(out, BASE.GUARD, BASE.LANDING, clamp01(f.marks.landSpeed / 20) * (s.speed > 4 ? 0.5 : 1));
    return;
  }
  if (f.hold.target) copyPose(out, BASE.CARRY);
  else if (s.speed > ROBOT.runSpeed + 1.5) copyPose(out, BASE.SKID);
  else if (s.speed > 1.5) runPose(out, s, style);
  else idlePose(out, s, style);
  if (f.loss.wheel) limp(out, f.loss.side, s.stride, clamp01(s.speed / ROBOT.runSpeed), style.legs);
}

/** On a wall: squashed flat on arrival, and restless after hanging there for a while. */
function hangAbout(out, s) {
  const squash = clamp01(1 - s.sinceStick / GESTURES.stick);
  out[AT.hip + 1] -= squash * 0.35;
  out[AT.hip + 2] += squash * 0.32;
  out[AT.chest] += squash * 0.3;
  if (s.hanging <= 0) return;
  out[AT.hip] += Math.sin(s.now * 1.9) * 0.07;
  out[AT.chest + 2] += Math.sin(s.now * 1.9) * 0.05;
  out[AT.handR + 2] += Math.sin(s.now * 1.9 + 0.7) * 0.2;
  out[AT.head + 1] += (Math.sin(s.hanging * 0.8) > 0.2 ? 1.3 : 0) * smooth(clamp01(s.hanging - 1.5));
  const kick = Math.max(0, Math.sin(s.hanging * 2.6)) * clamp01(s.hanging - 3);
  out[AT.footR + 2] -= kick * 0.5;
}

function airPose(out, s, f, { base: BASE }) {
  if (s.sinceVault < 0.34) {
    copyPose(out, s.sinceVault < 0.12 ? BASE.MANTLE : BASE.VAULT); // up on both fists, then over
    return;
  }
  if (f.dash.time > 0) {
    copyPose(out, BASE.DASH);
    return;
  }
  const up = clamp01((f.body.vy + 10) / 20);
  const rising = f.marks.leap > 0.35 ? BASE.LEAP : BASE.RISE;
  mixPose(out, BASE.FALL, rising, smooth(up));
  if (f.body.vy < -22) {
    const flail = clamp01((-f.body.vy - 22) / 14);
    out[AT.handL + 1] += Math.sin(s.now * 17) * 0.5 * flail;
    out[AT.handR + 1] += Math.sin(s.now * 17 + 2) * 0.5 * flail;
    out[AT.footL + 2] += Math.sin(s.now * 13) * 0.35 * flail;
    out[AT.footR + 2] -= Math.sin(s.now * 13) * 0.35 * flail;
  }
}

// Weight shifts before contact. The shoulders catch up as the stance recovers.
function transferWeight(out, { move, phase }, time, hits) {
  const wind = clamp01(time / Math.max(0.01, move.startup));
  const after = clamp01((time - move.startup) / Math.max(0.01, move.active + move.recovery));
  const load = Math.sin(wind * Math.PI) ** 2;
  const drive = smooth(wind) * (1 - smooth(after));
  const weight = (move.heavy ? 1 : 0.55) * (1 + Math.min(hits, 4) * 0.06);
  const side = Math.sign(out[AT.chest + 1]);
  out[AT.hip + 1] -= weight * (0.12 * load + 0.06 * drive);
  out[AT.hip + 2] += weight * (0.15 * drive - 0.06 * load);
  out[AT.hipRot + 1] += weight * side * 0.08 * load;
  out[AT.chest] += weight * 0.09 * (drive - load);
  if (phase === 'recovery') out[AT.head] -= weight * Math.sin(after * Math.PI) * 0.06;
}

function attackPose(out, entry, rest, a, time, now, { attacks: ATTACKS, maimed }) {
  const { move } = a;
  const set = maimed[move.standIn] ?? ATTACKS[move.id];
  const wound = move.startup * 0.5;
  if (a.holding) {
    copyPose(out, set.wind);
    const deep = move.standIn ? maimed.shoulder.wind : ATTACKS.haymaker.wind;
    mixPose(out, out, deep, smooth(a.charge));
    out[AT.hip] += Math.sin(now * 60) * 0.035 * a.charge;
    out[AT.jetR] = 0.4 + a.charge * 1.2;
    return;
  }
  if (time < wound) {
    mixPose(out, entry, set.wind, 1 - (1 - time / wound) ** 2);
  } else if (time < move.startup) {
    const u = (time - wound) / (move.startup - wound);
    mixPose(out, set.wind, set.hit, smooth(u ** 1.25));
  } else if (a.phase !== 'recovery') {
    const u = clamp01((time - move.startup) / Math.min(move.active, 0.3));
    mixPose(out, set.hit, set.follow, set.through ? u : set.landing ? 0 : u * 0.2);
  } else {
    const u = clamp01((time - move.startup - move.active) / move.recovery);
    if (set.through) mixPose(out, set.follow, rest, smooth(u));
    else if (u < 0.4) {
      const follow = smooth(u / 0.4);
      mixPose(out, set.landing ?? set.hit, set.follow, set.landing ? follow : 0.2 + 0.8 * follow);
    }
    else mixPose(out, set.follow, rest, smooth((u - 0.4) / 0.6));
    if (set.through) for (let i = 0; i < 3; i++) out[AT.spin + i] = set.follow[AT.spin + i];
  }
}

/**
 * Writes the wanted pose into `out` and returns how fast to blend toward it.
 * `s` holds this frame's timing and motion, `entry` the pose the current attack started from, and `style` this
 * robot's own poses and habits.
 */
export function animateRobot(out, s, f, entry, style) {
  let rate = RIG.baseBlend;
  if (f.climb.active) {
    const loading = f.jump.charging && f.jump.time > ROBOT.tapWindow;
    if (style.climb) copyPose(scratch, style.climb(climbing, f.climb, s.holds, loading, s));
    else {
      adaptPose(climbPose(climbing, f.climb, s.holds, loading), style.rig, scratch);
      scratch[AT.hip + 2] -= style.climbBack;
    }
    hangAbout(scratch, s);
    rate = RIG.climbBlend;
  } else if (f.body.afloat && !f.hold.target && f.dash.time <= 0) {
    adaptPose(swimPose(climbing, s), style.rig, scratch);
    rate = RIG.climbBlend;
  } else if (f.body.grounded) {
    groundPose(scratch, s, f, style);
    if (s.sinceLand < 0.12 || s.sinceDash < 0.2) rate = 30;
  } else {
    airPose(scratch, s, f, style);
  }
  carryArms(scratch, s, f, style.base);
  s.free = Boolean(f.attack.move);
  if (!f.attack.move) {
    copyPose(out, scratch);
    const moving = movePose(out, s, f, style);
    if (moving || !f.body.grounded || f.body.afloat || f.state !== 'ok' || f.jump.charging
      || f.dash.time > 0) return moving || rate;
    return gesturePose(out, s, f, style) || rate;
  }
  attackPose(out, entry, scratch, f.attack, s.attackTime, s.now, style);
  if (f.body.grounded && !f.attack.holding) transferWeight(out, f.attack, s.attackTime, f.combo.hits);
  if (f.attack.move.standIn && !f.body.grounded) out[AT.plant] = 0;
  return RIG.attackBlend;
}
