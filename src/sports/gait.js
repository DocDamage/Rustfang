// Running, shuffling, backpedalling and standing in a sports stance, for any direction and speed. A foot on the ground
// stays where it is while the body passes over it, so nobody skates.
import { clamp01, lerp, smooth } from '../core/maths.js';
import { AT, BASE, blendPose } from './pose.js';

const legs = [AT.RF, AT.LF], arms = [AT.R, AT.L], TURN = Math.PI * 2;
const RUN = 6.2; // metres a second where a jog has become a sprint

/**
 * How far one full stride carries a driver, in leg lengths. Short legs take more of them, and so does anybody going
 * sideways, whose feet may not cross.
 */
export const strideOf = (speed, sideways = 0) => lerp(0.75 + 0.75 * clamp01(speed / 1.5) + 2 * clamp01(speed / 8),
  0.62 + 0.36 * speed, sideways);
/** The part of a stride each foot spends on the ground: over half of it walking, a quarter sprinting. */
const standing = (speed) => 0.25 + 0.36 / (1 + (speed / 3) ** 3);

const step = { along: 0, up: 0, toe: 0 };
/** One foot at `u` (0 to 1) of its stride: planted and carried back, then picked up and swung through. */
function footAt(u, down, travel, lead, height, push) {
  const front = travel * lead, back = front - travel;
  if (u < down) {
    const v = u / down;
    step.along = front - travel * v;
    step.up = 0;
    step.toe = -13 * (1 - smooth(clamp01(v / 0.3))) + push * smooth(clamp01((v - 0.5) / 0.5));
    return step;
  }
  const v = (u - down) / (1 - down), w = 1 - v, drag = -0.55 * travel * ((1 - down) / down);
  // It leaves and meets the ground already moving with it.
  step.along = (1 + 2 * v) * w * w * back + v * v * (3 - 2 * v) * front + v * w * w * drag - v * v * w * drag;
  step.up = height * Math.sin(Math.PI * v ** 0.82) ** 2;
  step.toe = push * (1 - smooth(clamp01(v / 0.62))) - 13 * smooth(clamp01((v - 0.5) / 0.5));
  return step;
}

/**
 * Fills `out` with the pose for moving at (`ahead`, `left`) metres a second. `phase` counts strides, `style` is the
 * driver's own way of moving and `keep` names what the arms are busy with: '', 'dribble', 'tuck', 'ball' or 'guard'.
 * `lean` is how hard he is speeding up, [ahead, left] in metres a second each second, and `pivot` how fast he is
 * turning on the spot, in radians a second.
 */
export function gait(out, stance, ahead, left, phase, now, style, keep = '', lean = null, pivot = 0) {
  const speed = Math.hypot(ahead, left), go = smooth(clamp01(speed / 1.6)), run = smooth(clamp01((speed - 2.2) / RUN));
  const base = BASE[stance] ?? BASE.stand, moving = smooth(clamp01(speed / 0.7));
  // Upright while running, low while waiting or sliding sideways.
  const sideways = Math.abs(left) / Math.max(0.3, speed), forward = ahead / Math.max(0.3, speed);
  const rise = clamp01(run * (1 - sideways) * lerp(0.35, 1, smooth(clamp01(forward * 2 + 0.5))));
  blendPose(base, BASE.stand, rise * 0.8, out);
  for (const c of [AT.w, AT.g, AT.g + 1, AT.g + 2, AT.a, AT.a + 1, AT.a + 2]) out[c] = base[c];
  const breath = Math.sin(now * 2.1 + style.seed * 6);
  out[AT.h + 1] += breath * 0.004 * (1 - go);
  out[AT.c] += breath * 0.9 + style.lean * (1 - go);
  out[AT.h] += Math.sin(now * 0.9 + style.seed * 9) * 0.012 * (1 - go);

  const down = standing(speed), travel = Math.min(1.12, (down * strideOf(speed, sideways)) / style.cadence);
  const lead = lerp(0.5, 0.39, run * clamp01(forward)), high = lerp(0.075, 0.4 * style.knee, run) * (1 - 0.6 * sideways)
    * (forward < 0 ? 0.6 : 1);
  const push = lerp(20, 54, run) * clamp01(forward) + 10 * sideways;
  const shuffle = smooth(clamp01((Math.abs(pivot) - 0.7) / 2)) * (1 - moving);
  for (const [i, c] of legs.entries()) {
    const side = i ? 1 : -1, u = (((phase + i * 0.5) % 1) + 1) % 1;
    const { along, up, toe } = footAt(u, down, travel, lead, high, push);
    out[c + 2] = lerp(out[c + 2], along * forward, moving);
    // Sliding, the feet close up and spread without ever crossing.
    out[c] += (along * (left / Math.max(0.3, speed)) * side) * moving - rise * 0.055;
    out[c] = Math.max(0.03, out[c]);
    out[c + 1] += up * moving + shuffle * 0.05 * Math.max(0, Math.sin((phase + i * 0.5) * TURN)) ** 2;
    out[c + 3] += toe * moving * lerp(0.3, 1, Math.abs(forward));
    out[c + 4] *= 1 - 0.7 * go;
  }
  // From -1 to 1: the right foot ahead of the body. The arms and shoulders go the other way, as they do.
  const swing = Math.cos((phase + 0.05) * TURN), sway = Math.sin((phase + 0.05) * TURN);
  // Lowest over a planted foot when running and highest there when walking.
  const bob = -Math.cos((phase - down / 2) * TURN * 2) * lerp(-0.01, 0.034 * style.bounce, run);
  out[AT.h + 1] += go * (bob - 0.022 - 0.034 * run);
  out[AT.h] += go * (1 - sideways) * lerp(0.03, 0.012, run) * -sway;
  out[AT.p] += forward * lerp(1, 11, run) * go;
  out[AT.c] += forward * lerp(1, 6 + 9 * style.drive, run) * go;
  out[AT.p + 1] += swing * 8 * go * forward;
  out[AT.c + 1] -= swing * 17 * go * forward;
  out[AT.p + 2] += sway * 3.5 * go * (1 - sideways) - left * 0.7;
  out[AT.c + 2] -= sway * 2.5 * go - left * 0.4;
  if (lean) {
    out[AT.p] += Math.max(-13, Math.min(13, lean[0] * 0.75));
    out[AT.p + 2] -= Math.max(-12, Math.min(12, lean[1] * 0.7));
    out[AT.h] += Math.max(-0.07, Math.min(0.07, lean[1] * 0.0045));
    out[AT.h + 1] -= Math.min(0.06, Math.hypot(lean[0], lean[1]) * 0.0035);
  }
  pump(out, -swing, go, run, style, keep, forward);
  out[AT.f + 1] = Math.max(out[AT.f + 1], run * 0.4);
  out[AT.f] = Math.max(out[AT.f], run * 0.25 * (0.5 + 0.5 * Math.sin(now * 7)));
  return out;
}

/** Elbows drive back past the ribs and hands come up to the chin; a busy arm only gives a little. */
function pump(out, swing, go, run, style, keep, forward) {
  const busy = keep === 'ball' ? [1, 1] : keep === 'tuck' ? [1, 0] : keep === 'dribble' ? [0.8, 0.45]
    : keep === 'guard' ? [0.85, 0.85] : [0, 0];
  for (const [i, c] of arms.entries()) {
    const s = (i ? -swing : swing) * lerp(0.5, 1, clamp01(forward + 1)), free = go * (1 - busy[i]), up = (1 + s) / 2;
    out[c] = lerp(out[c], lerp(1.18, 1.02 + style.elbow, run) - 0.35 * up * up * run, free);
    out[c + 1] = lerp(out[c + 1], lerp(-0.9, -0.6, run) + s * lerp(0.05, 0.36, run), free);
    out[c + 2] = lerp(out[c + 2], lerp(0.12, 0.2, run) + s * lerp(0.26, 0.5, run), free);
    out[c + 3] = lerp(out[c + 3], 14 + style.elbow * 30, free);
    if (busy[i]) {
      out[c + 1] += swing * swing * 0.025 * go;
      out[c + 2] += s * 0.05 * go;
    }
  }
}
/** The hand that dribbles rides the ball: down with the push, up with the bounce. */
export function handOnBall(out, side, beat, low = 0) {
  const c = side === 'L' ? AT.L : AT.R, down = 0.5 - 0.5 * Math.cos(beat * Math.PI * 2);
  out[c + 1] -= down * 0.3 + low * 0.22;
  out[c + 4] = 10 + down * 30;
  return out;
}

/** What makes a driver's running and waiting their own, from the same numbers as their fighting style. */
export function styleOf(d) {
  let seed = 7;
  for (const letter of d.id + (d.alt ? 'alt' : '')) seed = (seed * 31 + letter.charCodeAt(0)) % 9973;
  const n = (k) => ((seed * k) % 101) / 101;
  return { seed: seed / 9973, bounce: 0.75 + n(3) * 0.6, knee: 0.8 + n(7) * 0.45 - Math.max(0, d.width - 1.2) * 0.3,
    drive: 0.7 + n(11) * 0.8, elbow: n(13) * 0.32 + Math.max(0, d.width - 1) * 0.18, lean: n(17) * 7 - 3,
    lefty: n(19) > 0.86, cadence: 0.9 + 0.2 * d.pace - 0.1 };
}
