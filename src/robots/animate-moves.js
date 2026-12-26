// Poses for parkour, dodges and signature gear. These come before standing, running and falling.
import { PARRY } from '../config/evade.js';
import { TRAVERSAL } from '../config/traversal.js';
import { clamp, clamp01, smooth } from '../core/maths.js';
import { fightPose } from './animate-fight.js';
import { AT, copyPose, mixPose } from './pose.js';

const QUARTER = Math.PI / 2;

// Each flourish turns the whole body once about one axis: [axis, direction, pose held through it].
const TRICKS = {
  frontflip: [0, 1, 'TUCK'], backflip: [0, -1, 'TUCK'], roll: [0, 1, 'TUCK'], handspring: [0, -1, 'ARCH'],
  sideflip: [2, -1, 'TUCK'], cartwheel: [2, -1, 'STAR'], corkscrew: [1, 1, 'STAR'],
};
const LOW = { roll: -0.75, cartwheel: 0.1, handspring: 0.1 };

function trickPose(out, s, f, BASE) {
  const { name, at, time, way } = f.trick;
  const u = (s.now - at) / time;
  if (!TRICKS[name] || u < 0 || u >= 1) return 0;
  const [axis, sign, held] = TRICKS[name];
  mixPose(out, out, BASE[held], clamp01(Math.sin(u * Math.PI) * 2.2));
  out[AT.plant] = 0;
  out[AT.hip + 1] += (LOW[name] ?? 0) * Math.sin(u * Math.PI);
  // Quick through the middle, so it reads as a snap and not a slow turn.
  out[AT.spin + axis] = (u * 0.45 + smooth(u) * 0.55) * Math.PI * 2 * sign * way;
  return 70;
}

function swingPose(out, s, f, BASE) {
  const { swing } = f;
  if (swing.kind === 'rope') {
    copyPose(out, BASE.HANG_ROPE);
    const dx = f.body.x - swing.x;
    const dz = f.body.z - swing.z;
    const drop = swing.y - f.body.y - 2;
    const ahead = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw);
    const left = dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw);
    out[AT.spin] = -Math.atan2(ahead, drop);
    out[AT.spin + 2] = Math.atan2(left, drop);
    return 26;
  }
  const kick = clamp01(0.5 + Math.sin(swing.angle) * 0.7 * Math.sign(swing.turn));
  mixPose(out, BASE.HANG_BAR, BASE.KICK_THROUGH, kick);
  out[AT.spin] = -swing.angle;
  return 60;
}

function slidePose(out, s, f, BASE) {
  copyPose(out, BASE.SLIDE);
  out[AT.hip + 1] += Math.sin(s.now * 47) * 0.03;
  return 24;
}

function parryPose(out, s, f, BASE) {
  const since = s.now - f.evade.parryAt;
  if (f.evade.met && s.now - f.evade.countered < 0.4) {
    copyPose(out, BASE.SWAT);
    return 60;
  }
  if (f.evade.met || since < 0 || since > PARRY.window + 0.12) return 0;
  copyPose(out, BASE.BRACE);
  return 60;
}

/** Skating strokes: one leg glides while the other pushes out and back. */
function skatePose(out, s, f, BASE) {
  copyPose(out, BASE.SKATE);
  const pace = clamp01(Math.hypot(f.body.vx, f.body.vz, f.climb.active ? f.climb.up : 0) / 20);
  const beat = Math.sin(s.now * 7.5);
  const left = Math.max(0, beat) * pace;
  const right = Math.max(0, -beat) * pace;
  out[AT.footL] += left * 0.75;
  out[AT.footL + 2] -= left * 0.7;
  out[AT.footR] -= right * 0.75;
  out[AT.footR + 2] -= right * 0.7;
  out[AT.handL + 2] += beat * 0.9 * pace;
  out[AT.handR + 2] -= beat * 0.9 * pace;
  out[AT.hip] += beat * 0.2 * pace;
  out[AT.hipRot + 2] = -beat * 0.12 * pace;
  if (!f.climb.active) return 20;
  leanOffWall(out, s, f, QUARTER);
  return 22;
}

/** Feet toward the wall: `amount` of a quarter turn puts the body straight out from it. */
function leanOffWall(out, s, f, amount) {
  const { nx, nz, side, up } = f.climb;
  const sideways = nx * Math.cos(f.yaw) - nz * Math.sin(f.yaw);
  if (Math.abs(sideways) > 0.5 || f.climb.run > 0 || Math.abs(side) > Math.abs(up) + 1) {
    out[AT.spin + 2] = -amount * Math.sign(sideways);
  } else {
    out[AT.spin] = -amount;
  }
  s.outward = (amount / QUARTER) * 1.25;
}

function wallRunPose(out, s, f, BASE) {
  copyPose(out, BASE.RUN);
  const turn = s.now * 17;
  const swing = Math.sin(turn);
  out[AT.plant] = 0;
  out[AT.footL] = 0.28;
  out[AT.footR] = -0.28;
  out[AT.footL + 1] = 0.35 + Math.max(0, Math.cos(turn)) * 0.7;
  out[AT.footR + 1] = 0.35 + Math.max(0, -Math.cos(turn)) * 0.7;
  out[AT.footL + 2] = swing * 1.15;
  out[AT.footR + 2] = -swing * 1.15;
  out[AT.footL + 3] = -swing * 0.5;
  out[AT.footR + 3] = swing * 0.5;
  out[AT.handL + 2] -= swing * 0.9;
  out[AT.handR + 2] += swing * 0.9;
  leanOffWall(out, s, f, 0.75);
  return 26;
}

const GEAR_POSES = {
  rockets(out, s, f, BASE) {
    copyPose(out, BASE.ROCKETS);
    out[AT.spin] = clamp(s.forward * 0.022, -0.4, 0.7);
    out[AT.spin + 2] = clamp(-s.left * 0.02, -0.5, 0.5);
    for (let i = 0; i < 2; i++) out[AT.footL + i * 4 + 2] += Math.sin(s.now * 14 + i * 2) * 0.12;
    return 16;
  },
  wings(out, s, f, BASE) {
    copyPose(out, BASE.GLIDE);
    const turn = clamp(s.turning * 0.32, -0.95, 0.95);
    out[AT.spin] = clamp(1.32 - f.body.vy * 0.035, 0.7, 1.85);
    out[AT.spin + 2] = turn;
    const flap = Math.max(0, f.body.vy - 4) * 0.05 * Math.sin(s.now * 16);
    out[AT.handL + 2] += flap;
    out[AT.handR + 2] += flap;
    return 13;
  },
  hook(out, s, f, BASE) {
    copyPose(out, BASE.ON_HOOK);
    const dx = f.gear.x - f.body.x;
    const dz = f.gear.z - f.body.z;
    const rise = Math.max(2, f.gear.y - f.body.y - 3);
    const ahead = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw);
    const left = dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw);
    out[AT.spin] = clamp(Math.atan2(ahead, rise), -1.2, 1.2);
    out[AT.spin + 2] = -clamp(Math.atan2(left, rise), -1, 1);
    return 14;
  },
  skates: skatePose,
  vtol(out, s, f, BASE) {
    copyPose(out, BASE.HOVER);
    out[AT.hip + 1] += Math.sin(s.now * 6) * 0.1;
    out[AT.spin + 2] = clamp(-s.left * 0.022, -0.45, 0.45);
    return 12;
  },
  hover(out, s, f, BASE) {
    copyPose(out, BASE.HOVER);
    out[AT.hip + 1] += Math.sin(s.now * 9) * 0.07;
    out[AT.spin] = clamp(s.forward * 0.016, -0.4, 0.5);
    out[AT.spin + 2] = clamp(-s.left * 0.018, -0.45, 0.45);
    return 12;
  },
  meatball(out, s, f, BASE) {
    copyPose(out, BASE.CURL);
    out[AT.spin] = f.gear.time * 13;
    return 50;
  },
};

/**
 * Writes a pose for whatever unusual thing the robot is doing over the pose already in `out`. Returns how fast to
 * blend, or 0 when it is doing nothing special. `s.free` tells the view that whole-body turns are being driven here.
 */
export function movePose(out, s, f, style) {
  const BASE = style.base;
  s.outward = 0;
  s.free = true;
  if (f.swing.kind) return swingPose(out, s, f, BASE);
  const kind = TRAVERSAL[f.def.id].gear;
  if (f.gear.on && s.now - f.gear.at > 0.02) return GEAR_POSES[kind](out, s, f, BASE);
  const trick = trickPose(out, s, f, BASE);
  if (trick) return trick;
  if (f.climb.active && f.climb.run > 0) return wallRunPose(out, s, f, BASE);
  s.free = false;
  if (f.climb.active) return 0;
  const fight = fightPose(out, s, f, style);
  if (fight) return fight;
  if (f.slide.on) return slidePose(out, s, f, BASE);
  return parryPose(out, s, f, BASE);
}
