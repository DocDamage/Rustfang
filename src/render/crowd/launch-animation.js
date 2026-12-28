// Launch poses are visual only. The flyer still uses the simulation's position and collision timing.
import { SIM } from '../../config/sim.js';
import { clamp01, lerp, smooth } from '../../core/maths.js';

const FLAT = Math.PI / 2;

// Offsets are relative to the flight direction. Crossing the pose into the hull keeps both at one moving center.
const PROFILES = {
  body: { time: 0.43, reveal: 0.33, wide: 0.73, tall: 1.36, pitch: -0.82, turn: 0.1, tuck: 0.2,
    pose: { armL: 0.3, armR: 0.2, legL: 0.04, legR: -0.04, elbow: 0.22, kneeL: 0.27, kneeR: 0.34 } },
  hellblock: { time: 0.36, reveal: 0.29, wide: 0.67, tall: 1.46, pitch: 0.45, turn: 0.78, tuck: 0.08,
    pose: { armL: 2.87, armR: 2.95, legL: 0.2, legR: -0.12, elbow: 0.11, kneeL: 0.1, kneeR: 0.18 } },
  guttermaw: { time: 0.35, reveal: 0.48, wide: 1.48, tall: 0.54, pitch: -0.96, turn: 0.2, tuck: 0.33,
    pose: { armL: 1.08, armR: 1.21, legL: 1.75, legR: 1.7, elbow: 1.78, kneeL: 1.87, kneeR: 1.92 } },
  gallows: { time: 0.46, reveal: 0.28, wide: 0.81, tall: 1.27, pitch: 0.35, turn: 4.35, tuck: 0.19,
    pose: { armL: 1.2, armR: 2.6, legL: 0.32, legR: -0.86, elbow: 0.6, kneeL: 1.23, kneeR: 0.25 } },
  sling: { time: 0.48, reveal: 0.38, wide: 0.82, tall: 0.94, pitch: -1.28, turn: 3.6, tuck: 0.26,
    pose: { armL: 2.55, armR: 1.3, legL: 1.45, legR: 0.48, elbow: 1.1, kneeL: 1.72, kneeR: 0.9 } },
  snack: { time: 0.54, reveal: 0.36, wide: 1.27, tall: 0.63, pitch: 2.8, turn: 0.94, tuck: 0.18,
    pose: { armL: 1.35, armR: 1.4, legL: 1.94, legR: 1.87, elbow: 1.3, kneeL: 1.96, kneeR: 1.92 } },
  tyre: { time: 0.47, reveal: 0.38, wide: 1.1, tall: 0.61, pitch: 1.42, turn: 0, tuck: 0.25,
    pose: { armL: 1.1, armR: 1.1, legL: 1.93, legR: 1.95, elbow: 1.61, kneeL: 2.12, kneeR: 2.15 } },
  roundtrip: { time: 0.49, reveal: 0.42, wide: 1.53, tall: 0.74, pitch: 0.48, turn: -1.8, tuck: 0.26,
    pose: { armL: 2.4, armR: 2.4, legL: -0.43, legR: -0.37, elbow: 0.15, kneeL: 0.22, kneeR: 0.18, out: 1.31 } },
  skydiver: { time: 0.5, reveal: 0.46, wide: 0.78, tall: 1.43, pitch: -FLAT, turn: 0.32, tuck: 0.21,
    pose: { armL: 2.84, armR: 2.83, legL: 0.1, legR: -0.1, elbow: 0.17, kneeL: 0.15, kneeR: 0.13, nod: 0.51 } },
  spitfire: { time: 0.38, reveal: 0.31, wide: 1.07, tall: 1.29, pitch: 1.15, turn: 1.29, tuck: 0.14,
    pose: { armL: 0.11, armR: 0.14, legL: -0.53, legR: -0.34, elbow: 0.1, kneeL: 0.47, kneeR: 0.56 } },
  nonstop: { time: 0.30, reveal: 0.21, wide: 0.47, tall: 1.78, pitch: 0.69, turn: 1.85, tuck: 0.14,
    pose: { armL: 2.96, armR: 2.96, legL: -0.1, legR: 0.1, elbow: 0.08, kneeL: 0.07, kneeR: 0.07 } },
  conscript: { time: 0.44, reveal: 0.48, wide: 1.22, tall: 0.71, pitch: -1.67, turn: -0.47, tuck: 0.22,
    pose: { armL: 1.38, armR: 1.37, legL: 1.7, legR: 1.75, elbow: 1.93, kneeL: 2.18, kneeR: 2.19, nod: 0.63 } },
  tomb: { time: 0.52, reveal: 0.46, wide: 0.84, tall: 0.92, pitch: 0.63, turn: -0.37, tuck: 0.23,
    pose: { armL: 0.94, armR: 1.01, legL: 0.11, legR: 0.14, elbow: 1.58, kneeL: 0.16, kneeR: 0.18 } },
};
// The three offset poses are anticipation, maximum strain, and recovery before the hull takes over.
const BEATS = {
  body: [
    { armL: 0.42, armR: -0.23, lean: -0.24 },
    { armL: -0.85, armR: -0.74, legL: -0.31, legR: -0.25, nod: 0.22 },
    { elbow: 0.24, nod: -0.31 },
  ],
  hellblock: [
    { armL: 0.7, armR: 0.65, nod: 0.44, kneeL: 0.29 },
    { elbow: 0.65, lean: -0.39, armL: 0.53, armR: 0.72 },
    { nod: -0.28, lean: 0.21 },
  ],
  guttermaw: [
    { armL: -0.4, armR: -0.36, out: 0.43, apart: 0.29 },
    { kneeL: 0.51, kneeR: 0.52, lean: 0.42, elbow: 0.26 },
    { armL: -0.53, armR: -0.49, elbow: -0.72, nod: -0.23 },
  ],
  gallows: [
    { armL: 0.62, armR: -0.83, out: 0.5, lean: -0.21 },
    { armL: -0.67, armR: 0.49, kneeL: 0.5, kneeR: -0.35, apart: 0.22 },
    { armR: -0.27, legL: -0.42, nod: 0.32 },
  ],
  sling: [
    { out: 0.7, armR: -0.4, legR: 0.48 },
    { lean: 0.51, elbow: 0.39, kneeR: 0.73, apart: -0.16 },
    { out: -0.25, kneeL: 0.35, armL: 0.34 },
  ],
  snack: [
    { armL: -0.38, armR: -0.39, legL: 0.39, legR: 0.35 },
    { lean: 0.63, nod: 0.53, elbow: 0.33, kneeL: 0.33, kneeR: 0.33 },
    { out: -0.18, apart: -0.15, nod: 0.44 },
  ],
  tyre: [
    { legL: 0.63, legR: 0.66, armL: -0.32, armR: -0.31 },
    { lean: 0.58, nod: 0.48, kneeL: 0.22, kneeR: 0.24 },
    { out: -0.11, elbow: 0.3, armL: 0.36, armR: 0.35 },
  ],
  roundtrip: [
    { out: 0.37, armR: -1.09, lean: -0.28 },
    { armL: 0.42, armR: 0.48, out: 0.44, apart: 0.31 },
    { out: -0.84, elbow: 0.28, kneeL: 0.47, kneeR: 0.37 },
  ],
  skydiver: [
    { out: 0.81, apart: 0.47, armL: -0.42, armR: -0.6 },
    { armL: 0.4, armR: 0.45, lean: 0.38, kneeR: 0.32 },
    { nod: -0.47, elbow: -0.12, out: -0.19 },
  ],
  spitfire: [
    { lean: -0.38, nod: -0.32, elbow: 0.24 },
    { lean: 0.56, armL: -0.48, armR: -0.44, legR: -0.32 },
    { lean: -0.2, nod: 0.31, kneeR: 0.37 },
  ],
  nonstop: [
    { armL: 0.42, armR: 0.48, nod: 0.38, apart: 0.2 },
    { armL: 0.81, armR: 0.72, kneeL: -0.33, kneeR: -0.34, lean: 0.19 },
    { nod: -0.16, out: -0.14 },
  ],
  conscript: [
    { legL: 0.41, legR: 0.54, armL: -0.27, armR: -0.38 },
    { elbow: 0.76, lean: 0.61, nod: 0.45, kneeL: 0.28, kneeR: 0.32 },
    { armL: 0.43, armR: 0.39, apart: -0.18 },
  ],
  tomb: [
    { out: 0.62, armL: 0.29, armR: -0.47, lean: -0.18 },
    { elbow: 0.6, out: -0.29, armL: 0.49, armR: 0.45 },
    { lean: -0.21, nod: -0.23, apart: -0.12 },
  ],
};
const BODY_LAUNCHERS = new Set(['hellblock', 'gallows', 'guttermaw']);
const FIXED_POSE = { out: 0.08, apart: 0.04, lean: 0, nod: 0 };
const MARKS = [0, 0.22, 0.46, 0.67, 1];
const phase = (value, from, to) => smooth(clamp01((value - from) / (to - from)));

function launchType(shot) {
  const fighter = shot.by?.def.id;
  return shot.kind === 'body' && BODY_LAUNCHERS.has(fighter) ? fighter : shot.kind;
}

function poseAt(pose, motion, beats, time, fold, calm) {
  const interval = time < MARKS[1] ? 0 : time < MARKS[2] ? 1 : time < MARKS[3] ? 2 : 3;
  const mix = phase(time, MARKS[interval], MARKS[interval + 1]);
  const from = beats[interval - 1];
  const to = beats[interval];
  for (const key of Object.keys(pose)) {
    const accent = calm ? 0 : lerp(from?.[key] ?? 0, to?.[key] ?? 0, mix);
    pose[key] = lerp(pose[key], motion.pose[key] ?? FIXED_POSE[key], fold) + accent;
  }
}

export function launchProgress(shot, alpha, calm = false) {
  const motion = PROFILES[launchType(shot)];
  if (shot.kind === 'skydiver' && !shot.bounces) return 0;
  const since = shot.age - (shot.kind === 'skydiver' ? shot.releasedAt ?? shot.age : 0);
  return clamp01((since - (1 - alpha) * SIM.tick) / (calm ? Math.min(motion.time, 0.13) : motion.time));
}

export function shapeLaunch(shot, t, pose, calm, state) {
  const type = launchType(shot);
  const motion = PROFILES[type];
  const lift = Math.sin(Math.PI * t);
  const fold = phase(t, motion.tuck, 0.73);
  const blend = phase(t, motion.reveal, 1);
  const align = phase(t, 0, 0.82);
  if (pose) poseAt(pose, motion, BEATS[type], t, fold, calm);
  const speed = Math.hypot(shot.vx, shot.vz);
  const flat = shot.kind === 'roundtrip' || shot.kind === 'tyre' || shot.kind === 'tomb';
  const pitch = flat ? 0 : Math.atan2(-shot.vy, speed);
  state.yaw = speed > 0.01 ? Math.atan2(shot.vx, shot.vz) : shot.yaw;
  state.pitch = pitch;
  state.humanPitch = shot.kind === 'skydiver' ? lerp(0, FLAT + pitch, align) : FLAT + align * pitch;
  state.humanPitch += calm || shot.kind === 'skydiver' ? 0 : motion.pitch * lift;
  state.spin = calm ? 0 : motion.turn * align;
  state.cross = blend;
  state.fins = calm ? blend : phase(t, Math.max(0.54, motion.reveal + 0.16), 0.97);
  state.human = 1 - phase(t, motion.reveal + 0.1, 0.93);
  state.width = calm ? 1 : lerp(1, motion.wide, lift);
  state.height = calm ? 1 : lerp(1, motion.tall, lift);
  state.coreWidth = lerp(0.4 * state.width, 1, blend);
  state.coreLength = lerp(0.34 * state.height, 1, blend);
  return state;
}
