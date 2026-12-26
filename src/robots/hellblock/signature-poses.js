// Horns, club and stance. The club goes through both fists, so where the hands are is where it is.
import { clamp01, smooth } from '../../core/maths.js';
import { AT, copyPose, mixPose, pose } from '../pose.js';

// Low and wide, one fist over the other: the way he waits for anything.
export const TWO_HANDED = pose({
  hip: [0, -0.3, -0.05], hipRot: [0.06, -0.3, 0], chest: [0.12, 0.12, 0], head: [0.06, 0.16],
  handL: [0.3, -0.12, 1.08], handR: [-0.12, 0.3, 1.24], elbowL: 0.7, elbowR: 0.85,
  footL: [0.72, 0, 0.5, 0], footR: [-0.74, 0, -0.42, 0], plant: 1,
});
const from = (fields) => pose(fields, TWO_HANDED);

export const TWO_HANDED_SHOW = from({
  hip: [0, -0.1, 0], hipRot: [0, 0, 0], chest: [-0.12, 0, 0], head: [-0.2, 0],
  handL: [0.26, 0.45, 1.1], handR: [-0.1, 1.02, 1.12], elbowL: 0.9, elbowR: 0.9,
});

const HORNS = {
  dip: from({ hip: [0, -0.55, -0.15], hipRot: [0.25, 0, 0], chest: [0.45, 0, 0], head: [0.5, 0],
    handL: [1.1, 0.15, 1.0], handR: [-1.1, 0.15, 1.0], elbowL: 0.5, elbowR: 0.5 }),
  catch: from({ hip: [0, -0.62, 0.3], hipRot: [0.3, 0, 0], chest: [0.5, 0, 0], head: [0.62, 0],
    handL: [0.75, 0.3, 1.5], handR: [-0.75, 0.3, 1.5], elbowL: 0.7, elbowR: 0.7 }),
  toss: from({ hip: [0, -0.1, 0.1], hipRot: [-0.2, 0.25, 0], chest: [-0.42, 0.5, 0.12], head: [-0.6, 0.3],
    handL: [1.35, 0.8, 0.5], handR: [-0.8, 1.35, 0.7], elbowL: 0.4, elbowR: 0.4 }),
  open: from({ hip: [0, -0.55, 0.5], hipRot: [0.3, 0.1, 0.05], chest: [0.68, 0.1, 0], head: [0.75, 0.2],
    handL: [1.1, -0.7, 0.5], handR: [-1.1, -0.7, 0.4], elbowL: 0.3, elbowR: 0.3 }),
};

/** Head down, horns out. Then somebody goes over his shoulder, or he looks at his own boots for a while. */
function oniKabuto(out, s, f) {
  const { phase, time, long, target, met } = f.sign;
  if (phase === 'wind') copyPose(out, HORNS.dip);
  else if (phase === 'go') {
    copyPose(out, HORNS.catch);
    if (target) mixPose(out, HORNS.catch, HORNS.dip, smooth(clamp01(1 - time / long)));
  } else mixPose(out, met ? HORNS.toss : HORNS.open, TWO_HANDED, smooth(clamp01(1 - (time / long) * 1.6)));
  return phase === 'rest' && met ? 70 : 42;
}

const CLUB = {
  up: from({ hip: [0, -0.15, -0.3], hipRot: [-0.1, -0.45, 0], chest: [-0.3, -0.4, 0], head: [0.1, 0.5],
    handL: [-0.3, 1.2, 0.5], handR: [-0.62, 1.5, 0.12], elbowL: 0.5, elbowR: 1.1 }),
  down: from({ hip: [0, -0.7, 0.45], hipRot: [0.3, 0.1, 0], chest: [0.55, 0.12, 0], head: [-0.1, 0],
    handL: [0.12, -0.1, 1.15], handR: [-0.06, -0.12, 1.66], elbowL: 0.5, elbowR: 0.4,
    footL: [0.6, 0, 1.0, 0], footR: [-0.7, 0, -0.7, 0.35], jetL: 0.6, jetR: 0.9 }),
  low: from({ hip: [0.1, -0.75, 0.1], hipRot: [0.2, 0.5, 0], chest: [0.4, 0.75, 0.1], head: [0, -0.6],
    handL: [0.55, -0.35, 0.95], handR: [0.72, -0.62, 0.55], elbowL: 0.6, elbowR: 0.3, jetR: 0.5 }),
  high: from({ hip: [0, 0, 0.4], hipRot: [-0.12, -0.2, 0], chest: [-0.35, -0.4, 0], head: [-0.2, 0.3],
    handL: [-0.05, 0.75, 1.3], handR: [-0.32, 1.28, 1.2], elbowL: 0.5, elbowR: 0.6,
    footL: [0.6, 0, 0.9, 0], footR: [-0.6, 0, -0.5, 0.4], jetL: 1, jetR: 1.3 }),
};

/** Over the right shoulder and down on whatever is there. Then from the left hip up again. */
function ironClub(out, s, f) {
  const { phase, time, long, step } = f.sign;
  const [wind, hit] = step ? [CLUB.low, CLUB.high] : [CLUB.up, CLUB.down];
  const u = clamp01(1 - time / long);
  if (phase === 'wind') {
    mixPose(out, step ? CLUB.down : TWO_HANDED, wind, smooth(clamp01(u * 1.5)));
    out[AT.hip] += Math.sin(s.now * 60) * 0.03 * u;
    return 30;
  }
  if (phase === 'go') {
    mixPose(out, wind, hit, clamp01(u * 1.7) ** 1.4);
    return 110;
  }
  mixPose(out, hit, TWO_HANDED, smooth(clamp01((u - 0.45) / 0.55)));
  return 40;
}

const STANCE = {
  squat: from({ hip: [0, -0.95, -0.1], hipRot: [0.18, 0, 0], chest: [0.16, 0, 0], head: [-0.1, 0],
    handL: [0.95, -0.42, 0.72], handR: [-0.95, -0.42, 0.72], elbowL: 1.4, elbowR: 1.4,
    footL: [1.08, 0, 0.1, 0], footR: [-1.08, 0, 0.1, 0], plant: 0 }),
  lift: from({ hip: [0, -0.2, 0], hipRot: [0, 0, 0], chest: [-0.25, 0, 0], head: [-0.2, 0],
    handL: [0.7, 1.4, 0.5], handR: [-0.7, 1.4, 0.5], elbowL: 0.7, elbowR: 0.7,
    footL: [1.0, 0, 0.1, 0], footR: [-0.95, 0.75, 0.3, 0.2], plant: 0 }),
  stamp: from({ hip: [0, -1.05, 0.05], hipRot: [0.35, 0, 0], chest: [0.55, 0, 0], head: [-0.4, 0],
    handL: [0.62, -0.6, 1.0], handR: [-0.62, -0.6, 1.0], elbowL: 0.8, elbowR: 0.8,
    footL: [1.12, 0, 0.1, 0], footR: [-1.12, 0, 0.1, 0], plant: 0, jetL: 1.2, jetR: 1.2 }),
};

/** Hands on his knees like a wrestler before the bell, and shaking more the more he has in him. */
function bullDojo(out, s, f) {
  const { phase, time, long, charge } = f.sign;
  const u = clamp01(1 - time / long);
  if (phase === 'wind') {
    mixPose(out, STANCE.lift, STANCE.squat, smooth(clamp01((u - 0.4) / 0.5)));
    return 40;
  }
  if (phase === 'go') {
    copyPose(out, STANCE.squat);
    out[AT.hip] += Math.sin(s.now * 58) * 0.05 * charge;
    out[AT.chest] += charge * 0.22;
    out[AT.hip + 1] -= charge * 0.1;
    return 26;
  }
  mixPose(out, STANCE.stamp, TWO_HANDED, smooth(clamp01((u - 0.4) / 0.6)));
  return 80;
}

export const SIGN_POSES = { oni_kabuto: oniKabuto, iron_club: ironClub, bull_dojo: bullDojo };

/** With the club chosen, he stands about with it in his hands. */
export function wieldClub(s, f, socket) {
  if (socket !== 'relic' || f.signed !== socket || f.flip.p < 1 || !f.body.grounded || s.speed > 1.5) return 0;
  const empty = f.state === 'ok' && !f.loss.arm && !f.hold.target && !f.hold.item && !f.sign.on;
  return empty && !f.attack.move && !f.super.on && !f.tie.kind && !f.jump.charging && s.idleTime > 0.35 ? 1 : 0;
}

/** Shakes whatever he is holding at whoever is looking. */
export function brandish(out, time, amount) {
  const beat = Math.sin(time * 9) * 0.22 * amount;
  out[AT.handL + 1] += beat;
  out[AT.handR + 1] += beat;
}
