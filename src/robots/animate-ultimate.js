// Final Round, from the winner's corner: fists up, twelve punches too fast to count, and the uppercut.
import { ULTIMATES } from '../config/ultimates.js';
import { clamp01, smooth } from '../core/maths.js';
import { AT, copyPose, mixPose } from './pose.js';

const { round } = ULTIMATES;
const FLURRY = ['jab', 'cross', 'hook', 'cross'];
const HELD = 0.55; // seconds the fist stays up afterwards

/** Knocks its fists together while the ring lights up. */
function windPose(out, s, f, { base: BASE }) {
  const u = clamp01(1 - f.super.wind / ULTIMATES.wind);
  const knock = Math.abs(Math.sin(u * Math.PI * 3));
  mixPose(out, BASE.GUARD, BASE.CROUCH, 0.45);
  for (const [hand, way] of [[AT.handL, 1], [AT.handR, -1]]) {
    out[hand] = way * (0.22 + knock * 0.75);
    out[hand + 1] = 0.35;
    out[hand + 2] = 1.15;
  }
  out[AT.chest] += 0.18;
  out[AT.head] -= 0.1;
  out[AT.jetL] = u * 1.4;
  out[AT.jetR] = u * 1.4;
  return 60;
}

export function roundPose(out, s, f, style) {
  const { step, time, wind, missed } = f.super;
  const { base: BASE, attacks } = style;
  if (wind > 0) return windPose(out, s, f, style);
  if (missed) {
    // Swings at where somebody was, and nearly goes over.
    mixPose(out, attacks.haymaker.hit, BASE.STUMBLE, smooth(clamp01(1 - time / round.miss)));
    out[AT.plant] = 0;
    return 50;
  }
  if (step < 0) {
    copyPose(out, BASE.DASH);
    out[AT.jetL] = 1.8;
    out[AT.jetR] = 1.8;
    return 90;
  }
  const u = clamp01(1 - time / round.jabTime);
  if (step >= round.punches - 1) {
    mixPose(out, attacks[FLURRY[step % 4]].hit, attacks.uppercut.wind, smooth(u));
  } else {
    const set = attacks[FLURRY[step % 4]];
    const next = attacks[FLURRY[(step + 1) % 4]];
    if (u < 0.4) copyPose(out, set.hit);
    else mixPose(out, set.hit, next.wind, (u - 0.4) / 0.6);
  }
  out[AT.jetL] = 1.6;
  out[AT.jetR] = 1.6;
  return 160;
}

/** Still going up, fist first. Returns 0 when there is nothing to hold. */
export function upperPose(out, s, f, { base: BASE, attacks }) {
  const since = s.now - f.super.uppedAt;
  if (since < 0 || since > HELD || f.attack.move || f.state !== 'ok') return 0;
  mixPose(out, attacks.uppercut.hit, BASE.STAR, smooth(clamp01((since - 0.3) / (HELD - 0.3))) * 0.5);
  out[AT.plant] = 0;
  out[AT.jetR] = 1.6 * (1 - since / HELD);
  return 90;
}
