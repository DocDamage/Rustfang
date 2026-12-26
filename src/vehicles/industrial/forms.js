// Give each tool its own guard, recovery and five-beat finishing sequence.
import { AT, mixPose, pose } from '../../robots/pose.js';
import { strikes } from '../../robots/strikes.js';
import { createStyle } from '../../robots/styles/style.js';

export function serviceStyle(id, rig, config) {
  const { height, lean, yaw, left, right, walk, flourish, blows, sequence, pace, heavy } = config;
  const [l, r] = rig.stance.map(({ x, z }) => [x, 0, z, 0]);
  const guard = pose({
    hip: [0, height, 0], hipRot: [lean, yaw * 0.4, 0], chest: [lean / 2, yaw * 0.6, 0], head: [-lean, 0],
    handL: left, handR: right, elbowL: 0.6, elbowR: 0.7, footL: l, footR: r, plant: 1,
  });
  const attacks = strikes(guard, blows);
  const show = pose(flourish, guard);
  function finish(out, s, f, step, k) {
    const attack = attacks[sequence[step]];
    const before = step ? attacks[sequence[step - 1]].hit : guard;
    const pause = step === 4 ? 0.71 : 0.46;
    if (k < pause) mixPose(out, before, attack.wind, Math.min(1, k * 2.49));
    else mixPose(out, attack.wind, attack.hit, ((k - pause) / (1 - pause)) ** 1.54);
    if (step === 4) out[AT.hip + 1] += Math.sin(k * Math.PI) * heavy;
    return 95;
  }
  function fidget(out, t, amount) {
    out[AT.head + 1] += Math.sin(t * pace) * amount * 0.42;
    out[AT.handR + 1] += Math.sin(t * pace * 2) * amount * 0.14;
  }
  return createStyle(id, rig, {
    base: {
      GUARD: guard, SHOW_OFF: show, RUN: pose(walk, guard),
      DASH: pose({ ...walk, hip: [0, -0.61, 0.273], hipRot: [0.32, yaw, 0] }, guard),
      CROUCH: pose({ hip: [0, -0.938, -0.185], hipRot: [0.286, yaw, 0] }, guard),
      HARD_LANDING: attacks.fallingSlam.hit,
    },
    attacks, finish, climbBack: 0.46,
    gait: { bounce: heavy * 0.28, roll: heavy * 0.13, hips: lean, twist: 0.18, arms: 0.25, lift: 0.31 },
    idle: { pace, bob: heavy * 0.087, sway: 0.043, beat: fidget },
  });
}
