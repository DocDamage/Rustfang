// Plays gestures over whatever pose is already there. On the move only the arms, chest and head take part.
import { GESTURES } from '../config/gestures.js';
import { clamp01, smooth } from '../core/maths.js';
import { AT, copyPose, createPose, mixPose, POSE_SIZE } from './pose.js';

const own = createPose();

/** 0 to 1 and back, over `time` seconds, with an `into` and an `out`. */
const swell = (t, time, into, out) => smooth(clamp01(t / into)) * smooth(clamp01((time - t) / out));
const isLegs = (i) => (i < AT.chest) || (i >= AT.footL && i < AT.jetL);

/** Blends `own` in; the legs keep running while there is any speed. */
function lay(out, amount, speed) {
  const still = 1 - clamp01((speed - 1) / 3);
  for (let i = 0; i < POSE_SIZE; i++) out[i] += (own[i] - out[i]) * amount * (isLegs(i) ? still : 1);
}

function roar(t, now, BASE) {
  if (t < 0.24) {
    mixPose(own, BASE.ROAR_WIND, BASE.ROAR, smooth(clamp01((t - 0.15) / 0.09)));
    return;
  }
  copyPose(own, BASE.ROAR);
  const rage = clamp01((GESTURES.roar - t) / 0.7);
  own[AT.head + 1] += Math.sin(now * 38) * 0.12 * rage;
  own[AT.chest + 2] += Math.sin(now * 33) * 0.05 * rage;
  own[AT.handL + 1] += Math.sin(now * 41) * 0.07 * rage;
  own[AT.handR + 1] += Math.sin(now * 43) * 0.07 * rage;
}

function taunt(t, BASE) {
  if (t < 0.5) {
    copyPose(own, BASE.TAUNT_OPEN);
    own[AT.head + 1] += Math.sin(t * 14) * 0.2;
  } else if (t < 1.15) {
    mixPose(own, BASE.TAUNT_OPEN, BASE.TAUNT_CALL, smooth(clamp01((t - 0.5) / 0.14)));
    const call = Math.max(0, Math.sin((t - 0.6) * 15));
    own[AT.handR + 1] += call * 0.5;
    own[AT.handR + 2] -= call * 0.55;
  } else {
    mixPose(own, BASE.TAUNT_CALL, BASE.TAUNT_POUND, smooth(clamp01((t - 1.15) / 0.1)));
    const beat = Math.abs(Math.cos((t - 1.25) * 17)) * 0.42;
    own[AT.handL] += beat;
    own[AT.handR] -= beat;
  }
}

function shakeOff(t, BASE) {
  copyPose(own, BASE.SHAKE);
  const fade = clamp01((GESTURES.shake - t) / GESTURES.shake);
  const wave = (lag) => Math.sin(t * 46 - lag) * fade;
  own[AT.hipRot + 1] += wave(0) * 0.3;
  own[AT.chest + 1] += wave(0.9) * 0.45;
  own[AT.chest + 2] += wave(1.3) * 0.12;
  own[AT.head + 1] += wave(1.9) * 0.65;
  own[AT.handL + 1] += wave(2.4) * 0.35;
  own[AT.handR + 1] -= wave(2.4) * 0.35;
}

/** Fists in the air for as long as anybody is watching. */
function celebrate(out, t, BASE) {
  const cycle = t % 4.4;
  const both = smooth(clamp01((cycle - 2) / 0.25)) * smooth(clamp01((4.4 - cycle) / 0.3));
  mixPose(out, BASE.CHAMP_ONE, BASE.CHAMP_BOTH, both);
  const pump = Math.max(0, Math.sin(t * 7.5)) * 0.3;
  out[AT.handR + 1] -= pump;
  out[AT.handL + 1] -= pump * both;
  out[AT.hip + 1] -= pump * 0.25;
  out[AT.hipRot + 1] += Math.sin(t * 0.9) * 0.25;
}

/** Returns how fast to blend, or 0 when there is nothing to show. */
export function gesturePose(out, s, f, { base: BASE }) {
  if (s.champion > 0) {
    celebrate(out, s.champion, BASE);
    return 14;
  }
  const { roar: roars, taunt: taunts, shake } = GESTURES;
  if (s.sinceHorn < roars) {
    roar(s.sinceHorn, s.now, BASE);
    lay(out, swell(s.sinceHorn, roars, 0.09, 0.25), s.speed);
    return 40;
  }
  if (s.sinceTaunt < taunts) {
    taunt(s.sinceTaunt, BASE);
    lay(out, swell(s.sinceTaunt, taunts, 0.14, 0.25), s.speed);
    return 34;
  }
  if (s.sinceShake < shake) {
    shakeOff(s.sinceShake, BASE);
    lay(out, swell(s.sinceShake, shake, 0.1, 0.2), s.speed);
    return 60;
  }
  return 0;
}
